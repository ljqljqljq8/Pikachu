import {T,pi,TAU,V,lerp,rnd,pick,env,group,paint,mesh,ball,shadow,surface,tint,canvasMap} from './art.js'
import {apple} from './meadow.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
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
 // Pinpoint cores with a wide, soft halo. One instanced draw for the grove.
 const shine=canvasMap(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  for(const [at,color] of [[0,'#fffdeaff'],[.09,'#ffffbaff'],[.135,'#faff50e8'],[.21,'#e8ff3f70'],[.43,'#cbff4031'],[.77,'#b0fa1f0b'],[1,'#a8ff1200']])g.addColorStop(at,color)
  c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const motes=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:shine,transparent:true,blending:T.AdditiveBlending,depthWrite:false
 }),230)
 motes.frustumCulled=false;motes.visible=false;motes.renderOrder=1;scene.add(motes)
 const seeds=Array.from({length:motes.count},(_,i)=>{
  const phase=i*2.39996
  const close=i>=174,r=close?Math.sqrt((i-173.5)/56):Math.sqrt((i+.5)/174)
  return [(close?3.6:10.8)*Math.cos(phase)*r,.23+(close?4.8:3.1)*((i*.7549)%1)**1.6,
   (close?4.1:6.7)*Math.sin(phase)*r,1.6+(i*.714%1)*1.7,phase]
 })
 function fireflies(t,night){
  motes.visible=night||env.day.value<.98
  if(!motes.visible)return
  motes.count=camera.aspect<1?seeds.length:174
  motes.material.opacity=1-env.day.value
  dummy.quaternion.copy(camera.quaternion)
  seeds.forEach(([x,y,z,s,u],i)=>{
   if(i>=motes.count)return
   const pulse=(.5+.5*Math.sin(t*s+u))**1.64
   dummy.position.set(x+.46*Math.sin(t*.49+u),y+.22*Math.sin(t*s*.43+u)+.13*Math.cos(t+u),z+.32*Math.cos(t*.56+u))
   dummy.scale.setScalar((.044+.39*pulse)*(.84+.19*Math.sin(u)))
   dummy.updateMatrix();motes.setMatrixAt(i,dummy.matrix)
  })
  motes.instanceMatrix.needsUpdate=true
 }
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
  fireflies(t,night)
  confetti.visible=party
  if(party)for(const {m,list} of burst){
   list.forEach(([x,y,z,s,u],i)=>{
    dummy.position.set(x+.78*Math.sin(t*s+u),6-(y+t*s)%6,z+Math.cos(t+u))
    dummy.rotation.set(4*t+u,y*t,i+t*s);dummy.scale.set(1.85,1.24,1)
    dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)
   })
   m.instanceMatrix.needsUpdate=true
  }
 }
 return {beach,toy,shade,feed,fruits,rising,pop,hearts,tick,project}
}
