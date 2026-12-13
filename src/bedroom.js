import {protectHold} from './hold.js'
import {T,V,clamp,lerp,env} from './art.js'
import {createBulba} from './bulba.js'
import {bedroomSet} from './bedroom-decor.js'
import {playArea,startRun,runVelocity} from './bedroom-route.mjs'
import {makeBug,whiteClip,poof} from './bedroom-cast.js'

const $=id=>document.getElementById(id)
const total=5
export function openBedroom(renderer,{audio,earn,icon,exit}){
 const el=$('bedroom')
 el.innerHTML='<div id="brField"></div><div id="brBrand">'+icon('bed')+'妙蛙卧室</div>'+
 '<button class="round" id="brExit" aria-label="离开卧室">'+icon('close')+'</button>'+
 '<div id="brScore" role="status" hidden></div>'+
 '<div id="brStick" hidden aria-label="拖动摇杆控制妙蛙方向"><i></i></div>'+
 '<div id="brTip" hidden>拖动摇杆或按方向键，靠近就能扑打</div>'+
 '<div id="brBottom"><div id="brWin" role="status" hidden><span>蛙蛙</span><i></i><i></i><span>是第一名</span><span>！！</span></div>'+
 '<button id="brStart"></button></div>'
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,6,-4,.1,65)
 scene.background=new T.Color(0xffdf87)
 const room=bedroomSet(scene,audio.fireworks)
 const hero=createBulba(scene,0,6,1.15,-.24)
 whiteClip(hero.head)
 const bugs=Array.from({length:total},(_,i)=>makeBug(scene,i)),fx=poof(scene)
 const h=hero.root.position,keys=new Set(),joy=$('brStick'),field=$('brField')
 const direction=new T.Vector2(),ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0)
 let t=0,phase='idle',score=0,zoom=0,hitAt=-9,aspect=1,compact=false,angle=0
 let ptr=null,anchor=null,destination=null,moved=false
 let area,rest,portraitH
 function scoreUI(){
  $('brScore').innerHTML='<span>已打中</span> <b>'+score+' / '+total+'</b>'
 }
 function controls(){
  const playing=phase==='playing'
  el.dataset.phase=phase
  $('brBrand').hidden=phase!=='idle'
  $('brScore').hidden=phase==='idle';joy.hidden=!playing
  $('brTip').hidden=!playing||moved
  $('brWin').hidden=phase!=='won'
  $('brBottom').hidden=playing
  $('brStart').textContent=phase==='won'?'再玩一次':'清洁房间'
  scoreUI()
 }
 function clear(){
  keys.clear();ptr=anchor=destination=null
  direction.set(0,0);joy.firstElementChild.style.transform=''
 }
 function resize(){
  aspect=innerWidth/innerHeight;compact=aspect<1.145
  portraitH=Math.max(15.46,8.94/aspect)
  rest=compact?Math.min(12.29,6.836+(portraitH-15.46)*.535):5.581
  room.layout(compact)
  if(phase==='playing'){
   measureFloor()
   area.bounds(h,h)
   for(const b of bugs)area.bounds(b.root.position,b.root.position)
  }else{h.set(0,.043,rest)}
  camera()
 }
 function camera(){
  const height=compact?portraitH+zoom*.676:Math.max(9.94+zoom*1.156,14.66/aspect)
  const top=compact?9.488+.285*(portraitH-15.46)-.74*zoom:5.657-.652*zoom+.224*Math.max(0,height-11.12)
  angle=(compact?.493:.416)+zoom*(compact?.126:.132)
  cam.left=-(cam.right=height*aspect*.5);cam.top=top;cam.bottom=top-height
  cam.position.set(0,25*Math.sin(angle),25*Math.cos(angle));cam.lookAt(0,0,0)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function measureFloor(){
  area=playArea(compact,aspect,portraitH,innerHeight,joy.getBoundingClientRect())
 }
 function stop(){
  audio.fireworks.stop();clear()
 }
 function reset(){
  stop();phase='idle';zoom=score=0;moved=false;hitAt=-10
  hero.pivot.rotation.y=hero.yaw=-.24;hero.speed=hero.walk=0;hero.hopTime=-7
  hero.emote('joy',.2,t);fx.reset()
  for(const b of bugs)b.root.visible=b.alive=false
  controls();resize()
 }
 function start(){
  if(phase==='playing')return
  stop();fx.reset();hitAt=-10;phase='playing';moved=false;score=0
  controls();measureFloor()
  hero.hopTime=-7;hero.emote('happy',.62,t);hero.speed=hero.walk=0
  h.set(0,.043,rest)
  const {half,near,far}=area
  const starts=[[-.73,.61],[-.08,.088],[.78,.428],[.59,.801],[-.322,.811]]
  bugs.forEach((b,i)=>{
   b.alive=b.root.visible=true
   b.root.position.set(half*starts[i][0],0,lerp(near,far,starts[i][1]))
   area.bounds(b.root.position,b.root.position)
   b.heading=[-.24,1.163,.592,-2.48,-.976][i]+Math.random()*.444
   startRun(b,t,i)
  })
  audio.note(2,.14);audio.note(4,.186,.13)
 }
 function win(){
  phase='won';clear();controls();earn('bed',5)
  audio.chime();audio.note(7,.54,.342)
 }
 function aim(e){
  if(ptr!==e.pointerId)return
  if(anchor){
   const u=(e.clientX-anchor.x)/anchor.r,v=(e.clientY-anchor.y)/anchor.r
   direction.set(u,v).clampLength(0,1)
   joy.firstElementChild.style.transform='translate('+direction.x*anchor.r+'px,'+direction.y*anchor.r+'px)'
  }else{
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
   destination=ray.ray.intersectPlane(floor,V())
  }
 }
 for(const g of [field,joy]){
  protectHold(g)
  g.onpointerdown=e=>{
   if(e.button!==0||ptr!==null)return
   if(phase!=='playing'){
    hero.emote(phase==='won'?'happy':'wink',1,t,true);audio.note(3);return
   }
   e.preventDefault();ptr=e.pointerId;g.setPointerCapture(ptr)
   if(g===joy){
    const r=g.getBoundingClientRect()
    anchor={x:r.left+r.width*.5,y:r.top+r.height*.5,r:r.width*.286}
   }
   aim(e)
  }
  g.onpointermove=aim
  g.onlostpointercapture=g.onpointerup=g.onpointercancel=e=>{
   if(ptr===e.pointerId){ptr=anchor=destination=null;direction.set(0,0);joy.firstElementChild.style.transform=''}
  }
 }
 function steer(dt){
  const pressed=(a,b)=>+(keys.has(a)||keys.has(b))
  let x=pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA')
  let z=pressed('ArrowDown','KeyS')-pressed('ArrowUp','KeyW')
  if(!x&&!z){
   x=direction.x;z=direction.y
   if(destination){x=destination.x-h.x;z=destination.z-h.z}
  }
  const norm=Math.hypot(x,z)
  hero.speed=0
  if(norm<.097)return false
  if(!moved){moved=true;$('brTip').hidden=true}
  const before=h.clone(),stride=destination?Math.min(dt*5.28,norm):dt*5.28*Math.min(1,norm*1.5)
  h.x+=x/norm*stride;h.z+=z/norm*stride
  area.bounds(h,before);hero.speed=h.distanceTo(before)/dt
  hero.yaw=Math.atan2(x,z)
  return hero.speed>.09
 }
 function hit(b){
  hitAt=t;b.alive=false;b.squash=t;score++
  fx.hit(b.root.position,t);hero.emote('happy',.571,t,true)
  audio.note(score+1,.184);audio.note(score+2,.19,.092)
  scoreUI()
  if(score===total)win()
 }
 function run(b,dt,attacking){
  const p=b.root.position,old=p.clone()
  const d=Math.hypot(p.x-h.x,p.z-h.z),hot=d<2.64
  const speed=runVelocity(b,t,dt,area,p,h,hot)
  p.x+=Math.cos(b.heading)*dt*speed;p.z+=Math.sin(b.heading)*dt*speed
  for(const other of bugs)if(other!==b&&other.alive){
   const q=other.root.position,dx=p.x-q.x,dz=p.z-q.z,len=Math.hypot(dx,dz)
   if(len<.89&&len>.001){
    const repel=Math.min(.5*(.89-len),dt*.921)/len
    p.x+=dx*repel;p.z+=dz*repel
   }
  }
  const tx=p.x,tz=p.z;area.bounds(p,old)
  if(tx!==p.x)b.heading=Math.PI-b.heading
  if(tz!==p.z)b.heading=-b.heading
  b.root.scale.setScalar(compact?.657:.706);b.tick(t,angle,hot)
  if(attacking&&t-hitAt>.501&&Math.hypot(p.x-h.x,p.z-h.z)<1.24)hit(b)
 }
 function tick(dt){
  t+=dt
  zoom=lerp(zoom,phase==='playing'?1:0,1-Math.exp(-dt*3.562))
  camera()
  const size=lerp(compact?1.254:1.188,compact?.646:.753,zoom)
  hero.root.scale.setScalar(size)
  if(phase==='playing'){
   const attacking=steer(dt)
   for(const b of bugs)if(b.alive)run(b,dt,attacking)
  }else if(phase==='won'){
   // Walk around the gifts when the last catch was in the side aisle.
   const side=h.x>=(compact?4.987:7.379)&&h.z<(compact?4.04:4.57)
   const delta=V(side?0:-h.x,0,rest-h.z),l=delta.length()
   if(l>.12){
    hero.yaw=Math.atan2(delta.x,delta.z);hero.speed=Math.min(5.672,l/dt)
    h.addScaledVector(delta,dt*hero.speed/l)
   }else{
    hero.speed=0;hero.yaw=-.166
    if(t-hero.hopTime>2.82)hero.emote('happy',1.352,t,true)
   }
  }else hero.yaw=-.24+Math.sin(t*.96)*.083
  for(const b of bugs)if(!b.alive&&b.root.visible){
   const u=clamp((t-b.squash)/.176)
   b.root.scale.set(.7+u*.19,.71*(1-u),.7+u*.19)
   if(u===1)b.root.visible=false
  }
  hero.tick(t,dt,false,.172,.05)
  fx.draw(t);room.animate(t,phase==='won')
  const fog=env.fog.value,shade=env.useShade.value
  env.fog.value=env.useShade.value=0
  try{renderer.render(scene,cam)}
  finally{env.fog.value=fog;env.useShade.value=shade}
 }
 $('brStart').onclick=start;$('brExit').onclick=exit
 return {actor:hero,open:reset,resize,stop,act:start,tick,clear,key(k,down){if(down)keys.add(k);else keys.delete(k)}}
}
