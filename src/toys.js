import {fireworkSounds} from './firework-sound.js'
import {T,pi,TAU,V,lerp,rnd,pick,env,group,paint,mesh,ball,shadow,surface,tint,canvasMap} from './art.js'
import {apple} from './meadow.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
export function sounds(){
 let ctx=null,on=true,track=0
 const fireworks=fireworkSounds(()=>on?ctx:null)
 const notes=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5]
 function unlock(){
  try{
   if(!ctx&&on)ctx=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx?.state==='suspended'&&on)ctx.resume()
  }catch{}
 }
 function note(n,len=.24,offset=0,vol=.11,octave=1){
  if(!on||!ctx)return
  const t=ctx.currentTime+offset
  for(let k of [1,2.002]){
   const osc=ctx.createOscillator(),g=ctx.createGain()
   osc.frequency.value=notes[n%8]*octave*k
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k===1?vol:vol*.19,t+.013)
   g.gain.exponentialRampToValueAtTime(.0001,t+len+.04)
   osc.connect(g);g.connect(ctx.destination);osc.start(t);osc.stop(t+len+.08)
  }
 }
 function chime(){[2,4,5].forEach((v,i)=>note(v,.31,i*.085))}
 function song(){
  const mel=[0,2,3,2,4,3,5,-1,4,3,2,1,0,1,3,-1,2,2,4,5,6,5,4,2,1,2,3,4,3,1,0,-1]
  let i=0
  function pulse(){
   if(mel[i]>=0)note(mel[i],.25,0,.061)
   if(i%2===0)note([0,2,3,1,4,0,1,3][i/4|0],.41,0,.1,.25)
   i=(i+1)%mel.length
  }
  clearInterval(track);pulse();track=setInterval(pulse,190)
 }
 return {unlock,note,chime,song,fireworks,stop(){clearInterval(track)},get active(){return on},set(v){on=v;if(!on){fireworks.stop();ctx?.suspend().catch(()=>{})}else unlock()}}
}
export function toys(scene,camera){
 const pops=[],burst=[],fruits=[],rising=[]
 const overlay=$('effects')
 const beach=group(scene)
 const globe=surface(72,28,(u,v)=>{
  const a=TAU*u,b=pi*(v-.5)
  return [Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]
 },(x,y,z,i)=>tint(Math.abs(y)>.951?0xfff4cd:[0xff5765,0xfff9da,0x4caffd,0xfffbd6,0xffcd37,0xfffaf2][Math.floor((i%73)/12)%6]))
 const toy=mesh(beach,globe,paint(0xffffff,{shine:.28,rim:.1}))
 toy.scale.setScalar(.354);const shade=shadow(beach,0,0,1.07,.87,.34)
 beach.visible=false
 const feed=apple(group(scene));feed.visible=false
 const confetti=group(scene)
 const colors=[0xff595c,0xffdc34,0xff88db,0x79c9ff,0xff8234,0xffffe6,0x8b67fb]
 const paper=new T.BoxGeometry(.034,.102,.012)
 for(let c of colors){
  const m=new T.InstancedMesh(paper,new T.MeshBasicMaterial({color:c}),45)
  m.frustumCulled=false;confetti.add(m)
  const list=[]
  for(let i=0;i<m.count;i++)list.push([rnd(-5.1,5.1),rnd(0,6),rnd(-3,3.3),rnd(1,2.4),rnd(-1,1)])
  burst.push({m,list})
 }
 confetti.visible=false
 const dummy=new T.Object3D()
 let bubbleTex=canvasMap(256,256,c=>{
  const rad=c.createRadialGradient(124,130,10,128,128,122)
  for(let [k,v] of [[0,'#c7f8ff34'],[.65,'#9bdfff62'],[.88,'#ffbdf8b6'],[.97,'#f9fdffe6'],[1,'#fffc']])rad.addColorStop(k,v)
  c.fillStyle=rad;c.beginPath();c.arc(128,128,122,0,TAU);c.fill()
  c.lineCap='round'
  for(let [col,x,y,r,d,e] of [['#fff',125,130,91,3.74,4.45],['#a2fffa',124,123,106,1.62,2.72],['#ffdc71',128,128,105,.46,1.42],['#fff',130,125,100,.2,.55]]){
   c.beginPath();c.arc(x,y,r,d,e);c.lineWidth=13;c.strokeStyle=col;c.stroke()
  }
  c.fillStyle='white';c.beginPath();c.arc(138,38,8,0,TAU);c.fill()
 })
 for(let i=0;i<12;i++){
  const g=apple(group(scene));g.visible=false;fruits.push(g)
  const m=new T.Sprite(new T.SpriteMaterial({map:bubbleTex,transparent:true,depthWrite:false,depthTest:false}))
  m.visible=false;m.renderOrder=200;scene.add(m);rising.push(m)
 }
 function project(p){
  const q=p.clone().project(camera)
  return {x:(q.x+1)*innerWidth*.5,y:(1-q.y)*innerHeight*.5,z:q.z}
 }
 function pop(p,type,size=36,duration=1.1,dx=0,dy=-90){
  const el=document.createElement('span');overlay.append(el)
  const note=type==='note'
  el.innerHTML=note?'♫':icon(type)
  el.style.cssText='width:'+size+'px;height:'+size+'px;color:#a776ed;font-size:'+size+'px;-webkit-text-stroke:1.5px white'
  pops.push({p:p.clone(),el,life:0,dx,dy,duration,turn:rnd(-24,24)})
 }
 function hearts(a,n=4){
  const p=a.root.position.clone();p.y=2.44*a.root.scale.x
  for(let i=0;i<n;i++)pop(p,'love',rnd(24,46),rnd(.76,1.41),rnd(-106,105),rnd(-123,-64))
 }
 function tick(t,dt,party,night){
  for(let i=pops.length-1;i>=0;i--){
   const o=pops[i],f=(o.life+=dt)/o.duration,{x,y}=project(o.p)
   o.el.style.left=x+o.dx*f+'px';o.el.style.top=y+o.dy*f+'px'
   o.el.style.transform='translate(-50%,-50%) rotate('+o.turn*f+'deg) scale('+Math.min(1,.48+f*5)+')'
   o.el.style.opacity=Math.min(1,(1-f)*4)
   if(f>=1){o.el.remove();pops.splice(i,1)}
  }
  confetti.visible=party||night
  if(confetti.visible)for(let j=0;j<burst.length;j++){
   const {m,list}=burst[j]
   m.visible=party||j===1||j===5
   if(!m.visible)continue
   list.forEach(([x,y,z,s,u],i)=>{
    if(party){
     dummy.position.set(x+.78*Math.sin(t*s+u),6-(y+t*s)%6,z+Math.cos(t+u))
     dummy.rotation.set(4*t+u,y*t,i+t*s);dummy.scale.set(1.85,1.24,1)
    }else{
     dummy.position.set(x*1.6+.55*Math.sin(u+t),.68+y*.36+.365*Math.cos(t*s),z*2+Math.cos(t*.42+u))
     dummy.rotation.set(0,0,0);dummy.scale.setScalar(.45+.42*Math.sin(t*3+y*4));dummy.scale.y*=.32
    }
    dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)
   });m.instanceMatrix.needsUpdate=true
  }
 }
 return {beach,toy,shade,feed,fruits,rising,pop,hearts,tick,project}
}
