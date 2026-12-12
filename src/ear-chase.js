import {T,V,clamp,pi,group,paint,torus,ball,bake} from './art.js'

export function chase(scene,doc,guest){
 const cam=new T.OrthographicCamera(-6,6,5,-5,.1,55)
 const floor=new T.Plane(V(0,1,0),-.09),ray=new T.Raycaster(),keys=new Set()
 const pupil=guest.root.position,hero=doc.root.position
 const seat=V(1.96,.09,0),bedside=V(-1.61,.09,0)
 const ring=torus(scene,paint(0xffca42,{flat:.97}),0,0,0,1,.043)
 ring.rotation.x=pi/2
 const aim=torus(scene,0x299795,0,.117,0,.27,.049);aim.rotation.x=pi/2
 const lasso=group(scene)
 torus(lasso,0x208548,0,0,0,.957,.072).rotation.x=pi/2
 for(let i=0;i<9;i++){
  const a=2*pi*i/9
  ball(lasso,i%3?0xaed958:0xffda52,.953*Math.cos(a),.05,.953*Math.sin(a),.136,.066,.09).rotation.y=-a
 }
 bake(lasso)
 const tag=document.getElementById('ehTarget')
 let limit=4,docLimit=4,goal,following=false,caught=false,path=0,since=0,runTime=0,joined=false
 let dodged=false,dashUntil=0,awayPoint=V(),front=1,far=4.5
 function resize(){
  const aspect=innerWidth/innerHeight
  const h=Math.max(9.36,8.32/aspect),w=h*aspect
  cam.position.set(0,13.5,12.15);cam.lookAt(0,.65,1.45)
  cam.left=-(cam.right=w*.5);cam.bottom=-(cam.top=h*.5)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  limit=Math.min(w*.5-1.56,4.75)
  docLimit=Math.min(w*.5-2.16,limit)
  far=clamp(4.45+(h-9.36)*.4,4.45,7.48)
  hero.x=clamp(hero.x,-docLimit,docLimit);pupil.x=clamp(pupil.x,-limit,limit)
  if(goal)goal.x=clamp(goal.x,-limit,limit)
 }
 function clear(){
  keys.clear();goal=null;following=false;aim.visible=false
 }
 function start(index){
  clear();resize()
  dodged=caught=joined=false;path=index*3;since=runTime=dashUntil=0
  lasso.visible=false;ring.visible=true;tag.hidden=false
  hero.set(-limit*.56,.09,far*.765);pupil.set(limit*.67,.09,.73)
  doc.root.scale.setScalar(.86);guest.root.scale.setScalar(.68)
  doc.style='dj';doc.pivot.rotation.y=doc.yaw=.38;guest.pivot.rotation.y=guest.yaw=-.55
  doc.speed=guest.speed=0
  doc.hopTime=guest.hopTime=-10
  doc.emote('joy',0,0);guest.emote('joy',0,0)
 }
 function stop(){
  clear();lasso.visible=ring.visible=false;tag.hidden=true
  doc.root.scale.setScalar(1.069);guest.root.scale.setScalar(.829)
  hero.copy(bedside);pupil.copy(seat);pupil.y=.575
  doc.style='plain'
  for(const a of [doc,guest]){
   a.yaw=a.pivot.rotation.y=a.baseYaw;a.speed=a.walk=0;a.hopTime=-10
  }
 }
 function aimAt(x,y){
  if(caught)return
  ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
  if(ray.intersectObject(guest.rig,true).length){follow();return}
  const pt=ray.ray.intersectPlane(floor,V());if(!pt)return
  pt.x=clamp(pt.x,-limit,limit);pt.z=clamp(pt.z,-.52,far)
  if(pt.distanceTo(pupil)<.87){follow();return}
  goal=pt;aim.visible=true;aim.position.set(pt.x,.115,pt.z)
  following=false
 }
 function follow(){if(!caught){following=true;goal=null;aim.visible=false}}
 function key(k,down){
  if(down){keys.add(k);following=false;goal=null;aim.visible=false}else keys.delete(k)
 }
 function step(a,pt,speed,dt){
  const d=pt.clone().sub(a.root.position);d.y=0
  const len=d.length(),pace=Math.min(len/dt,speed)
  a.speed=len<.04?0:pace
  if(a.speed){
   a.yaw=Math.atan2(d.x,d.z)
   a.root.position.addScaledVector(d,dt*pace/len)
  }
  return len<.095
 }
 function tick(dt,t){
  runTime+=dt
  if(!caught){
   const x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
   const z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
   const dest=x||z?hero.clone().add(V(x,0,z)):following?pupil:goal
   if(dest){
    if(step(doc,dest,3.85,dt)){goal=null;aim.visible=false}
    hero.x=clamp(hero.x,-docLimit,docLimit);hero.z=clamp(hero.z,-.52,far)
   }else doc.speed=0
   const route=[[-.48,-.47],[-.95,far*.61],[.68,far*.96],[.9,.48],[.09,far*.82],[-.69,1.35],[.8,-.43]]
   const [dx,dz]=route[path%route.length]
   if(!dodged&&hero.distanceTo(pupil)<2.35){
    dodged=true;dashUntil=runTime+.71
    const to=V(pupil.x>0?-limit:limit,.09,pupil.z>far*.45?-.34:far)
    const away=V().subVectors(pupil,hero);away.y=0;away.normalize()
    if(to.clone().sub(pupil).normalize().dot(away)<-.22){
     to.x=clamp(pupil.x+away.z*4,-limit,limit);to.z=clamp(pupil.z-away.x*4,-.44,far)
     if(to.distanceTo(pupil)<2){to.x=clamp(pupil.x-away.z*4,-limit,limit);to.z=clamp(pupil.z+away.x*4,-.44,far)}
    }
    awayPoint=to;guest.emote('happy',.79,t,true)
   }
   if(runTime<dashUntil)step(guest,awayPoint,5.4,dt)
   else if(runTime>.72&&step(guest,V(dx*limit,.09,dz),1.79+.31*Math.sin(t*1.8),dt))path++
   const pos=pupil.clone().add(V(0,2.25,0)).project(cam)
   tag.style.left=((pos.x+1)*50)+'%';tag.style.top=((1-pos.y)*50)+'%'
   ring.position.set(pupil.x,pupil.y+.036,pupil.z)
   ring.scale.setScalar(.87+.062*Math.sin(5*t))
   if(dodged&&runTime>dashUntil&&hero.distanceTo(pupil)<2.21){
    front=hero.z>pupil.z?1:-1
    caught=true;clear();tag.hidden=true;ring.visible=false
    lasso.visible=true;since=0;guest.emote('happy',1.3,t,true)
    doc.yaw=Math.atan2(pupil.x-hero.x,pupil.z-hero.z)
    doc.emote('wink',.82,t)
   }
  }
  if(caught){
   since+=dt
   doc.speed=guest.speed=0
   if(since>1.05){
    const seated=step(guest,seat,3.02,dt),ready=step(doc,bedside,3.03,dt)
    if(seated&&ready){joined=true;guest.yaw=guest.baseYaw;doc.yaw=doc.baseYaw}
   }
   lasso.position.copy(pupil);lasso.position.y+=.58+.09*Math.sin(t*6)+guest.rig.position.y*.68
   lasso.visible=since>.25
   lasso.scale.setScalar(1.29-.44*clamp((since-.25)*2.5))
   lasso.rotation.y=t*2.65
  }
  // Keep the actors side by side when their paths back to the cushion cross.
  const dx=hero.x-pupil.x,dz=hero.z-pupil.z,d=Math.hypot(dx,dz)
  if(d<2.09){
   const gap=(2.09-d)*.5,axis=V(dx,0,dz)
   if(caught&&dx>0)axis.z+=front*.83
   axis.normalize()
   hero.addScaledVector(axis,gap);pupil.addScaledVector(axis,-gap)
  }
  for(const a of [doc,guest]){
   const pos=a.root.position
   const edge=a===doc?docLimit:limit
   pos.x=clamp(pos.x,-edge,edge);pos.z=clamp(pos.z,-.52,far)
   const d=Math.hypot(pos.x-seat.x,pos.z-seat.z)
   a.root.position.y=.09+.48*clamp((1.63-d)/.68)
   a.tick(t,dt)
  }
  return joined
 }
 return {cam,start,stop,tick,resize,key,clear,follow,aimAt,lasso,
  get grab(){return caught?clamp(since*3.2):0},
  get caught(){return caught},get dodging(){return dodged&&!caught}}
}
