import {protectHold} from './hold.js'
import {T,V,clamp,lerp,TAU} from './art.js'

const R=.354,groundZ=1.73
const crownIcon='<svg viewBox="0 0 36 30" aria-hidden="true"><path d="M4 9l8 6 6-11 6 11 8-6-4 16H8Z" fill="currentColor" stroke="#bd772f" stroke-width="2" stroke-linejoin="round"/><g fill="currentColor" stroke="#bd772f" stroke-width="1.3"><circle cx="4" cy="8" r="2.5"/><circle cx="18" cy="4" r="2.5"/><circle cx="32" cy="8" r="2.5"/></g><path d="M9 21h18" stroke="#fff7b9" stroke-width="2"/></svg>'
export function catchBall({hero,fx,audio,earn,time,progress,keys},scene){
 const {beach,toy,shade}=fx,score=document.getElementById('score')
 const ring=new T.Mesh(new T.RingGeometry(.56,.64,52),new T.MeshBasicMaterial({color:0xffd336,transparent:true,depthWrite:false,side:T.DoubleSide}))
 const rim=new T.Mesh(new T.RingGeometry(.67,.69,52),new T.MeshBasicMaterial({color:0xfffee2,transparent:true,depthWrite:false,side:T.DoubleSide}))
 ring.add(rim);ring.rotation.x=-Math.PI/2;scene.add(ring);ring.visible=false
 const point=V(),local=V(),first=V(),normal=V(),up=V(0,1,0)
 const from=V(),to=V(),last=V(),ray=new T.Raycaster(),aim=new T.Plane(V(0,0,1),-groundZ)
 // Head in its own animated coordinates, expanded by one ball radius.
 const radii=V(1.105+R,.84+R,.99+R)
 let phase='',age=0,hits=0,attempt=0,lane=0,limit=0,duration=0,held=0,target=null,cam,chip,leave,tip
 function label(text){
  score.innerHTML='<span>接皮球</span><span class="catchCount">'+hits+' / 3</span>'+Array.from({length:3},(_,i)=>'<i class="'+(i<hits?'won':'')+'">'+crownIcon+'</i>').join('')
  tip.textContent=text
 }
 function start(add,exit){
  chip=add;leave=exit;age=hits=attempt=held=0;target=null;keys.clear()
  hero.root.position.set(0,0,0);hero.yaw=hero.pivot.rotation.y=0;hero.target=null;hero.hopTime=-10
  hero.outfit='keeper'
  phase='ready';beach.visible=false;ring.visible=false
  const panel=document.getElementById('controls')
  panel.replaceChildren()
  const arrow=dir=>{
   const b=chip(dir<0?'‹':'›',()=>{},dir<0?'goLeft':'goRight')
   b.setAttribute('aria-label',dir<0?'向左移动':'向右移动')
   protectHold(b)
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held=dir;target=null}
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{if(held===dir)held=0}
   b.onclick=e=>{if(!e.detail)target=hero.root.position.x+dir*1.2}
  }
  arrow(-1);tip=document.createElement('span');tip.id='catchHint';panel.append(tip);arrow(1)
  label('点金圈或左右滑动接球')
 }
 function stop(){
  phase='';beach.visible=ring.visible=false;hero.lateral=hero.speed=held=0
  keys.clear();hero.target=null;hero.root.position.copy(hero.home)
 }
 function serve(){
  attempt++;age=0;phase='flight'
  duration=Math.max(1.85,2.55-.23*hits)+Math.min(.52,.13*(attempt-hits-1))
  const x=hero.root.position.x,side=Math.abs(x)>.42?-Math.sign(x):Math.random()<.5?-1:1
  lane=side*limit*(.67+.29*Math.random())
  from.set(-lane*.43,1.14,4.08);to.set(lane,R,groundZ)
  ring.position.set(lane,.059,groundZ);ring.visible=beach.visible=true
  hero.emote('focus',duration,time())
  label('对准金圈，接住皮球')
  audio.note(2,.14,0,.075)
 }
 function steer(x){
  if(!cam||phase==='won')return
  ray.setFromCamera({x:2*x/innerWidth-1,y:0},cam)
  if(ray.ray.intersectPlane(aim,point))target=clamp(point.x,-limit,limit)
 }
 function setCamera(camera){
  cam=camera
  const tan=Math.tan(camera.fov*Math.PI/360)
  const distance=Math.max(3.86/tan,3.1/(camera.aspect*tan))
  const pitch=camera.aspect<1?.39:.278
  cam.position.set(0,1.57+distance*Math.sin(pitch),distance*Math.cos(pitch))
  cam.lookAt(0,1.57,0);cam.updateMatrixWorld()
  const half=tan*camera.aspect
  const safe=Math.min(3.72,distance*half-1.1,(distance-groundZ*Math.cos(pitch)+1.57*Math.sin(pitch))*half-.88)
  if(phase==='flight'&&Math.abs(lane)>safe){
   to.x=ring.position.x=lane=clamp(lane,-safe,safe)
  }
  limit=safe
 }
 function tick(dt,camera){
  setCamera(camera)
  age+=dt
  if(phase==='ready'&&age>.38)serve()
  const h=hero.root.position
  h.x=clamp(h.x,-limit,limit)
  hero.speed=hero.lateral=0;hero.yaw=0
  if(phase==='flight'||phase==='ready'){
   const dir=held||Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
   if(dir)target=null
   const speed=6*dt,dx=dir?dir*speed:target==null?0:clamp(target-h.x,-speed,speed)
   const x=clamp(h.x+dx,-limit,limit)
   hero.lateral=Math.sign(x-h.x);hero.speed=Math.abs(x-h.x)/dt;h.x=x
  }
  if((phase==='caught'||phase==='missed')&&age>1.35){
   if(hits<3){serve();return}
   phase='won';beach.visible=false
   document.getElementById('controls').replaceChildren()
   score.innerHTML='<i class="won">'+crownIcon+'</i> 接球小冠军　3 / 3'
   chip('再玩一次',()=>start(chip,leave),'anotherBall')
   chip('戴皇冠回草地',leave,'wearPrize',true)
   hero.emote('love',2,time(),true);fx.hearts(hero)
  }
 }
 function draw(p){
  // Keep the parent on the grass. Elevation belongs only to the ball.
  beach.position.set(p.x,0,p.z)
  toy.position.set(0,p.y,0);toy.scale.setScalar(R)
  shade.position.y=.045;shade.material.opacity=.42/(1+.83*(p.y-R))
  shade.scale.set(1.08+p.y*.1,.91+p.y*.09,1)
 }
 function catchIt(){
  phase='caught';age=0;hits++;ring.visible=false;target=null
  first.copy(local).normalize()
  hero.outfit=hero.style=progress.wear='champion'
  hero.emote('happy',1.26,time(),true)
  earn('ball',2);audio.chime()
  label('接住啦！戴上小皇冠')
  for(const dx of [-76,0,76])fx.pop(hero.root.position.clone().setY(2.53),'star',41,.84,dx,-82)
 }
 function afterPose(dt){
  if(!beach.visible)return
  if(phase==='flight'){
   const f=clamp(age/duration)
   point.lerpVectors(from,to,f)
   point.y+=9.1*f*(1-f)
   const pulse=1+.09*Math.cos(age*7);ring.scale.setScalar(pulse)
   ring.material.opacity=.82+.17*Math.sin(age*6)
   toy.rotation.set(-age*3.4,age*1.1,-age*Math.sign(lane)*2.45)
   // Sample the swept arc even on slow frames, in the current head pose.
   if(f>.5){
    for(let k=1;k<=5;k++){
     local.lerpVectors(last,point,k/5)
     hero.head.worldToLocal(local).divide(radii)
     if(local.lengthSq()<=1){catchIt();break}
    }
   }
   last.copy(point)
   if(f===1&&phase==='flight'){
    phase='missed';age=0;ring.visible=false;target=null
    label('差一点，再来一球！');audio.note(0,.2,0,.075,.5)
   }
  }
  if(phase==='caught'){
   const f=clamp(age/.25)
   normal.copy(first).lerp(point.set(0,-.49,1),f*f*(3-2*f)).normalize()
   point.copy(normal).multiply(radii)
   hero.head.localToWorld(point)
   toy.rotateOnWorldAxis(up,dt*.82)
  }
  if(phase==='missed'){
   const a=age<.62?age/.62:clamp((age-.62)/.36)
   point.copy(to)
   point.x+=(to.x-from.x)*age/duration*.36
   point.z+=(to.z-from.z)*age/duration*.56
   point.y+=4*a*(1-a)*(age<.62?.52:.15)
   toy.rotation.z-=dt*Math.sign(lane)*3.4
  }
  draw(point)
  // Ease the hand-off between throws without shifting the ball's centre.
  const fade=phase==='flight'?clamp(age/.16):clamp((1.29-age)/.23)
  toy.scale.setScalar(R*fade);shade.material.opacity*=fade
 }
 return {start,stop,steer,tick,afterPose,blur(){held=0}}
}
