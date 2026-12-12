import {T,V,clamp,lerp,rnd,env,sunlight} from './art.js'
import {openCloset} from './closet.js'
import {dress,safeLook} from './garments.js'
import {createBulba} from './bulba.js'
import {meadow} from './meadow.js'
import {icon,logo} from './icons.js'
import {sounds} from './game-audio.js'
import {toys} from './toys.js'
import {kiosk,openKitchen} from './parlor.js'
import {openBedroom} from './bedroom.js'
import {earDoor} from './ear-room.js'
import {openEarHouse} from './earhouse.js'
import {challenges} from './challenges.js'
const $=id=>document.getElementById(id)
const actions={pet:'摸摸头',fruit:'喂树果',ball:'玩皮球',bubbles:'吹泡泡',party:'开派对',music:'音乐会'}
const record='bulba-park:meadow:1'
const state={heart:0,fruit:6,best:{},stamps:[],wear:'plain',sound:true}
try{Object.assign(state,JSON.parse(localStorage.getItem(record)||'{}'))}catch{}
const audio=sounds(state.sound,soundStatus)
function soundStatus(){
 const b=$('sound')
 if(!b)return
 const status=audio.ready?'playing':audio.active?'waiting':'muted'
 if(b.dataset.status===status)return
 b.dataset.status=status
 b.innerHTML=icon(audio.active?'sound':'mute')
 b.title=audio.ready?'关闭声音':audio.active?'点击试听并开启声音':'打开声音'
 b.setAttribute('aria-label',b.title)
 b.setAttribute('aria-pressed',String(audio.ready))
}
let storageOK=true,notice=0
function stats(){
 $('heart').innerHTML=icon('love')+state.heart
 $('apples').innerHTML=icon('fruit')+state.fruit
 soundStatus()
}
function save(){
 try{localStorage.setItem(record,JSON.stringify(state))}catch{storageOK=false}
 stats()
}
function earn(stamp,n=1){
 if(!state.stamps.includes(stamp))state.stamps.push(stamp)
 state.heart+=n;save()
}
function message(txt,ms=1900){
 clearTimeout(notice);$('message').innerHTML=txt;$('message').classList.add('on')
 notice=setTimeout(()=>$('message').classList.remove('on'),ms)
}
function show(title,body){
 $('infoTitle').textContent=title;$('content').innerHTML=body
 if(!$('info').open)$('info').showModal()
}
function button(where,id,k,title,fn){
 const b=document.createElement('button');b.id=id;b.className=where==='actions'?'tile':'round'
 b.title=title;b.setAttribute('aria-label',title)
 b.innerHTML=icon(k)+(where==='actions'?'<small>'+title+'</small>':'')
 b.onclick=fn;(where==='actions'?$('actions'):document.querySelector('.top')).append(b)
}
function help(){
 const data=[
  ['pet','点任意一只妙蛙种子摸摸它。点击草地，或用 WASD、方向键带主角散步，空格键跳跃。'],
  ['fruit','点树上的苹果直接采摘，点左上角的树果计数进入接树果挑战。'],
  ['ice','点冰淇淋屋选口味。按住摇杆或空格键，指针到达绿色区域时松手。每支甜筒能叠三球。'],
  ['dressUp','点「装扮屋」试穿衣帽、眼镜和鞋子，还能选择眼睛颜色。左右拖动妙蛙看背面，点「穿去乐园」保存。'],
  ['bed','点「妙蛙卧室」进入房间，点「清洁房间」，用摇杆、方向键或 WASD 控制妙蛙跑动，靠近小蟑螂会自动扑打。打满 5 只就能看窗外的烟花。'],
  ['ear','点小客人追上它。按住按钮，按箭头左右轻拖，让耳机稳在绿区。正压回零时松手，等鼓室图出现。也能按住空格键，轻点左或右方向键。'],
  ['ball','点「玩皮球」把球抛出去。落地前再点草地，可以改变投球方向。'],
  ['music','音乐会里记住亮起的琴键，按顺序点回去。也可以用数字键 1 到 4。'],
  ['camera','拖动环顾草地，滚轮或双指缩放。点击相机拍照，按 Esc 退出当前玩法。'],
  ['book','去手册看印章和装扮。试试转动风车、戳破泡泡，或在夜晚开派对。']
 ]
 show('怎么玩',data.map(([k,t])=>'<div class="rule">'+icon(k)+'<span>'+t+'</span></div>').join(''))
}
function main(){
 const canvas=$('world'),scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,110)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 let t=0,last=0,night=false,lookX=0,lookY=0,aspect=innerWidth/innerHeight,zoom=1,azimuth=0,elev=0,portrait=false,away=false
 const focus=V(),mouse=V(),plane=new T.Plane(V(0,1,0),0),ray=new T.Raycaster()
 const keys=new Set(),pointers=new Map()
 const land=meadow(scene),stall=kiosk(scene)
 const annex=earDoor(land.rotor.parent)
 let shop=null,inside=false,ears=null,inEar=false,bedroom=null,inBed=false
 let inCloset=false,closet=null
 function enterCloset(){
  if(inCloset||inside||inEar||inBed)return
  cancel();games.leave();keys.clear();pointers.clear()
  $('hud').hidden=$('effects').hidden=true;$('closet').hidden=false
  $('message').classList.remove('on');env.day.value=1
  if(!closet)closet=openCloset(renderer,{icon,audio,exit:leaveCloset})
  inCloset=true;closet.open(state.look)
 }
 function leaveCloset(look){
  inCloset=false;closet.stop()
  $('closet').hidden=true;$('hud').hidden=$('effects').hidden=false
  env.day.value=night?0:1;home()
  if(look){
   state.look=safeLook(look);hero.style=state.wear='plain'
   dress(hero,state.look);save();audio.chime()
   if(!storageOK)message('已换好，这次装扮只在当前页面生效')
  }
 }
 function enterBedroom(){
  if(inBed||inside||inEar)return
  cancel();games.leave();keys.clear();pointers.clear()
  $('hud').hidden=$('effects').hidden=true;$('bedroom').hidden=false
  $('message').classList.remove('on');env.day.value=1
  if(!bedroom)bedroom=openBedroom(renderer,{audio,earn,icon,exit:leaveBedroom})
  if(state.look)dress(bedroom.actor,state.look,true)
  inBed=true;bedroom.open()
 }
 function leaveBedroom(){
  inBed=false;bedroom.stop()
  $('bedroom').hidden=true;$('hud').hidden=$('effects').hidden=false
  env.day.value=night?0:1;home()
 }
 function enterEar(){
  if(inside||inEar)return
  cancel();games.leave();keys.clear();pointers.clear();inEar=true
  $('hud').hidden=$('effects').hidden=true;$('earhouse').hidden=false
  $('message').classList.remove('on');env.day.value=1
  if(!ears)ears=openEarHouse(renderer,{audio,earn,state,icon,exit:leaveEar})
  if(state.look)dress(ears.actor,state.look,true)
  ears.open()
 }
 function leaveEar(){
  ears.stop();inEar=false
  $('hud').hidden=$('effects').hidden=false;$('earhouse').hidden=true;env.day.value=night?0:1
  home()
 }
 function enterShop(){
  if(inside||inEar)return
  cancel();inside=true;games.leave()
  $('hud').hidden=true;$('kitchen').hidden=false;$('message').classList.remove('on');$('effects').hidden=true
  env.day.value=1
  if(!shop)shop=openKitchen(renderer,{audio,earn,show,save,state,icon,exit:leaveShop})
  if(state.look)dress(shop.actor,state.look,true)
  shop.reset()
 }
 function leaveShop(){
  inside=false;shop.stop();$('hud').hidden=false;$('kitchen').hidden=true;$('effects').hidden=false;env.day.value=night?0:1
  keys.clear();home()
 }
 land.rotor.rotation.z=.49
 const hero=createBulba(scene,0,0,1,-.37)
 hero.style=state.wear
 if(state.look)dress(hero,state.look)
 const friend=createBulba(scene,-3.55,-2.4,.755,.579,'party'),dj=createBulba(scene,3.62,-2.5,.765,-.661,'dj')
 const actors=[hero,friend,dj]
 friend.emote('party',5,0)
 const fx=toys(scene,camera),shadowPass=sunlight(renderer,scene)
 let thrown=null,feedStart=-8,start=V(),dest=V(),end=V(),poseIndex=0,lastPet=-10
 const games=challenges({hero,actors,fx,audio,progress:state,home,cancel,photo,save,earn,pose,show,time:()=>t,widthAtHero:()=>camera.position.distanceTo(focus)*Math.tan(camera.fov*Math.PI/360)*aspect})
 function resize(){
  aspect=innerWidth/innerHeight;portrait=aspect<.94
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65,Math.sqrt(3100000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=aspect;camera.fov=portrait?clamp(44+(1-aspect)*25,45,62):42
  camera.updateProjectionMatrix()
  const spread=portrait?Math.min(3.52,5.6*aspect):Math.min(3.66,aspect*2.56)
  const widthFactor=portrait?clamp(aspect/.94,.4,.94):clamp(aspect/1.54,.69,1)
  land.rotor.parent.position.x=-6.9*widthFactor
  land.rotor.parent.scale.setScalar(portrait?.765:widthFactor)
  stall.position.x=5.47*widthFactor;stall.scale.setScalar(portrait?.677:.926*widthFactor)
  for(const o of [friend,dj])o.root.position.y=0
  const back=portrait?-5.64:-2.39
  for(let i=1;i<=2;i++){
   const a=actors[i];a.home.set((i===1?-1:1)*spread,0,back-.14*(i-1))
   if(portrait&&i===2)a.home.y=.087
   a.root.position.copy(a.home)
   a.root.scale.setScalar(portrait?clamp(aspect*1.33,.51,.79):aspect<1.18?.65:.757)
  }
  land.helium.position.set(-spread-(portrait?.334:1.48),.031,back-.59)
  land.helium.scale.setScalar(portrait?.72:1)
  adjustCamera(1);if(inside)shop.resize();if(inEar)ears.resize();if(inBed)bedroom.resize();if(inCloset)closet.resize()
 }
 function adjustCamera(dt){
  const y=portrait?1.61:1.59
  focus.lerp(hero.root.position.clone().setY(y),1-Math.exp(-dt*7.6))
  const pitch=clamp((portrait?.392:.131)+elev,.025,.94)
  const distance=(portrait?Math.max(8.97,4.09/aspect):8.68)*zoom
  const r=distance*Math.cos(pitch)
  camera.position.set(focus.x+Math.sin(azimuth)*r,focus.y+Math.sin(pitch)*distance,focus.z+Math.cos(azimuth)*r)
  camera.lookAt(focus);camera.updateMatrixWorld();land.clearView(camera.position,focus,stall)
 }
 function cancel(){
  thrown=null;hero.target=null;hero.speed=0;fx.beach.visible=false;feedStart=-10;fx.feed.visible=false;keys.clear()
 }
 function home(){
  cancel();zoom=1;elev=0;azimuth=0;away=false
  for(const a of actors){a.root.position.copy(a.home);a.yaw=a.baseYaw;a.pivot.rotation.y=a.baseYaw}
  focus.set(0,1.59,0);adjustCamera(1);$('reset').hidden=true
 }
 function album(){
  const entries={ice:'做甜筒',ear:'稳住耳机',bed:'清洁房间',pet:'摸摸头',feed:'喂树果',ball:'接皮球',party:'开派对',camera:'拍合照',wind:'转风车',fruit:'接住 8 颗',bubbles:'戳破 10 个',music:'记住 4 轮'}
  const n=state.stamps.length
  const stamps=Object.entries(entries).map(([k,name])=>'<div class="stamp '+(state.stamps.includes(k)?'':'locked')+'">'+icon(({feed:'fruit',wind:'sun'})[k]||k)+name+'</div>').join('')
  const wear=[['plain',state.look?.[1]?'衣橱帽饰':'原样'],['party','派对帽'],['dj','耳机'],['flower','小花']].map(([k,name])=>'<button class="outfit '+(hero.style===k?'active':'')+'" data-wear="'+k+'">'+name+'</button>').join('')
  show('乐园手册　'+n+' / '+Object.keys(entries).length,'<div class="stamps">'+stamps+'</div><p>最好成绩　树果 '+(state.best.fruit||0)+'　泡泡 '+(state.best.bubbles||0)+'　音乐 '+(state.best.music||0)+' 轮　测耳朵 '+(state.earRounds||0)+' 次</p><div class="row">'+wear+'</div><p class="hint" id="wearHint">'+(n>=5?'已解锁小花，点选装扮就能穿上。':'集齐 5 枚印章，解锁小花装扮。')+(storageOK?'':' 此浏览器仅能临时保存进度。')+'</p>')
  for(const b of $('content').querySelectorAll('[data-wear]'))b.onclick=()=>{
   const key=b.dataset.wear
   if(key==='flower'&&n<5){$('wearHint').textContent='再收集 '+(5-n)+' 枚印章就能戴小花啦！';return}
   hero.style=state.wear=key;save();$('info').close();hero.emote('happy',1.45,t,true);audio.chime()
  }
 }
 function pose(){
  const moods=['happy','wink','focus','love','sleep','joy']
  const m=moods[poseIndex++%moods.length]
  for(let a of actors)a.emote(m,12,t)
  audio.note(3)
 }
 // Capture the light and camera views from the same pose. Even one stale
 // depth frame can put the old head silhouette across a falling character.
 function renderMeadow(){
  shadowPass()
  renderer.render(scene,camera)
 }
 function photo(){
  renderMeadow()
  const url=canvas.toDataURL('image/png')
  earn('camera',2);audio.chime()
  show('草地留影','<img alt="本次拍摄的乐园照片" id="photo"><div class="row"><button id="again" class="pill">继续拍</button><button id="download" class="pill primary">保存照片</button></div>')
  $('photo').src=url
  $('again').onclick=()=>$('info').close()
  $('download').onclick=()=>{
   const a=document.createElement('a');a.href=url;a.download='妙蛙种子乐园-'+Date.now()+'.png';a.click()
  }
 }
 function day(){
  night=!night;$('day').innerHTML=icon(night?'moon':'sun');$('day').title=night?'切换为白天':'切换为夜晚'
  audio.note(night?2:5,.61);message(night?'萤火虫出来啦':'又是晴朗的一天')
 }
 function pet(a=hero){
  const d=games.mode==='camera'
  a.emote(['happy','wink','love'][Math.floor(rnd(0,3))],d?5:1.74,t,true)
  fx.hearts(a);audio.chime()
  if(t-lastPet>.55){earn('pet');lastPet=t}
 }
 function feed(){
  if(t-feedStart<1.48)return
  if(state.fruit<1){games.begin('fruit');return}
  cancel();state.fruit--;earn('feed',2)
  hero.yaw=azimuth-.063;feedStart=t;hero.emote('bite',.85,t)
  fx.feed.visible=true
  audio.note(0,.25)
 }
 function walkTo(p){
  const x=clamp(p.x,-5.28,5.28),z=clamp(p.z,-3,3.32)
  return V(x,0,z)
 }
 function toss(point){
  cancel();const h=hero.root.position
  start.copy(h).add(V(0,1.31,1.45))
  if(point)dest.copy(walkTo(point))
  else{
   const side=h.x>1?-1:1
   dest.copy(walkTo(h.clone().add(V(Math.cos(azimuth)*side*2.74-.52,.01,Math.sin(azimuth)*-side*2.4-.47))))
  }
  if(dest.distanceTo(h)<1.3)dest.x=h.x>0?h.x-2:h.x+2
  for(const a of [friend,dj]){
   const delta=dest.clone().sub(a.root.position)
   if(delta.length()<1.94)dest.z=a.root.position.z+1.94
  }
  end.copy(h)
  thrown={at:t,phase:'out'};fx.beach.visible=true
  audio.note(2,.16);hero.emote('focus',1.23,t)
 }
 function foodAndBall(){
  const h=hero.root.position
  if(fx.feed.visible){
   const f=clamp((t-feedStart)/.74)
   const origin=V(3*Math.sin(azimuth),.37,3*Math.cos(azimuth)).add(h)
   fx.feed.position.lerpVectors(origin,hero.mouthPosition(),f)
   fx.feed.position.y+=f*(1-f)*3.36
   fx.feed.scale.setScalar(1.3*(1-Math.pow(f,9)));fx.feed.rotation.z=t*6
   if(f>=1){
    fx.feed.visible=false;hero.emote('chew',.95,t)
    audio.note(0);audio.note(3,.26,.17);fx.hearts(hero,3)
   }
  }
  if(!thrown)return
  const elapsed=t-thrown.at
  if(thrown.phase==='out'){
   const f=clamp(elapsed/1.05)
   fx.beach.position.lerpVectors(start,dest,f)
   fx.toy.position.y=f<.68?1.17*4*(f/.68)*(1-f/.68)+.357*f/.68:.357+.41*Math.abs(Math.sin((f-.68)*Math.PI/.32))
   if(elapsed>.49){hero.target=dest.clone();thrown.phase='chase'}
  }else if(thrown.phase==='chase'){
   const f=clamp(elapsed/1.05)
   fx.beach.position.lerpVectors(start,dest,f)
   fx.toy.position.y=.357+Math.abs(Math.sin(f*Math.PI*2))*1.06*(1-f)
   if(f>=1&&h.distanceTo(dest)<1.49){
    thrown.phase='return';thrown.at=t;hero.target=end.clone()
    audio.note(4);hero.emote('happy',1.2,t,true)
   }
  }else{
   const f=clamp(elapsed/.92)
   fx.beach.position.lerpVectors(dest,end,f)
   fx.toy.position.y=.359+4*f*(1-f)*.92
   fx.toy.scale.setScalar(.354*(1-f**6))
   if(f>=1){
    fx.beach.visible=false;thrown=null;earn('ball',2);fx.hearts(hero,3);audio.chime()
   }
  }
  if(thrown?.phase!=='return')fx.toy.scale.setScalar(.354)
  fx.toy.rotation.set(t*4,t*2,t);fx.shade.position.y=.014-fx.beach.position.y
 }
 function activate(k){
  switch(k){
   case 'pet':pet();break
   case 'fruit':feed();break
   case 'ball':toss();break
   default:games.begin(k)
  }
 }
 function movement(dt){
  const h=hero.root.position,fruit=games.mode==='fruit'
  hero.lateral=0
  let x=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))
  let z=+(keys.has('KeyS')||keys.has('ArrowDown'))- +(keys.has('KeyW')||keys.has('ArrowUp'))
  if(fruit)z=0
  let delta=V()
  if((x||z)&&(!games.mode||fruit)){
   if(thrown){thrown=null;fx.beach.visible=false}
   hero.target=null;delta.set(Math.cos(azimuth)*x+Math.sin(azimuth)*z,0,-Math.sin(azimuth)*x+Math.cos(azimuth)*z).normalize()
  }else if(hero.target)delta.subVectors(hero.target,h)
  let l=delta.length()
  hero.speed=0
  if(l>.028){
   const rate=fruit?7.2:thrown?5.46:3.5
   const p=walkTo(h.clone().addScaledVector(delta,Math.min(rate*dt,l)/l))
   if(fruit)p.x=clamp(p.x,-Math.min(4.7,camera.aspect*2.96),Math.min(4.7,camera.aspect*2.96))
   if(!fruit)for(let a of [friend,dj]){
    const axis=p.clone().sub(a.root.position)
    if(axis.length()<1.76)p.copy(a.root.position).addScaledVector(axis.normalize(),1.76)
   }
   hero.speed=p.distanceTo(h)/dt
   if(fruit)hero.lateral=Math.sign(p.x-h.x)
   hero.yaw=fruit?x*.22:Math.atan2(delta.x,delta.z)
   h.copy(p)
   if(hero.speed<.03)hero.target=null
  }else{
   hero.target=null
   if(!games.mode||fruit)hero.yaw=fruit?0:fx.feed.visible?azimuth-.063:hero.baseYaw
  }
  away=Math.abs(azimuth)>.01||Math.abs(zoom-1)>.01||Math.abs(elev)>.02||h.length()>.085
  $('reset').hidden=!away
 }
 function hit(x,y){
  mouse.set(x/innerWidth*2-1,1-y/innerHeight*2,0);ray.setFromCamera(mouse,camera)
  if(games.tap(x,y)||!games.free)return
  for(let a of actors){
   if(ray.intersectObject(a.rig,true).length){pet(a);return}
  }
  if(games.mode)return
  if(stall.visible&&ray.intersectObject(stall,true).length){enterShop();return}
  const fruit=land.fruit.find(g=>g.visible&&ray.intersectObject(g,true).length)
  if(fruit){
   fruit.visible=false;fruit.userData.ready=t+12;state.fruit++;save();audio.note(4);fx.pop(fruit.position,'fruit',40)
   message(icon('fruit')+'树果 +1',900);return
  }
  if(land.rotor.parent.visible&&ray.intersectObject(land.rotor,true).length){
   land.spin();earn('wind',2);fx.pop(V(-6.9,4,-10),'star',61);audio.chime();return
  }
  if(land.rotor.parent.visible&&ray.intersectObject(annex,true).length){enterEar();return}
  if(land.helium.visible&&ray.intersectObject(land.helium,true).length){games.begin('party');return}
  let p=ray.ray.intersectPlane(plane,V())
  if(p){
   if(thrown||ray.intersectObject(fx.toy).length&&fx.beach.visible){toss(p);return}
   hero.target=walkTo(p);fx.pop(hero.target,'star',27,.57,0,-26)
  }
 }
 function pointerDist(){const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,dist:0})
  if(pointers.size>1)for(const a of pointers.values())a.dist=90
  games.steer(e.clientX)
 })
 canvas.addEventListener('pointermove',e=>{
  const {clientX:x,clientY:y}=e
  lookX=x/innerWidth*2-1;lookY=y/innerHeight*2-1
  games.steer(x)
  const a=pointers.get(e.pointerId);if(!a||!games.free)return
  if(pointers.size===2){
   const dist=pointerDist();a.x=x;a.y=y;zoom=clamp(zoom*dist/Math.max(1,pointerDist()),.58,1.47);return
  }
  const dx=x-a.x,dy=y-a.y;a.dist+=Math.abs(dx)+Math.abs(dy);a.x=x;a.y=y
  if(a.dist>5){
   azimuth-=dx*.006;elev=clamp(elev+dy*.004,-.11,.61)
  }
 })
 canvas.addEventListener('pointerup',e=>{
  const a=pointers.get(e.pointerId)
  if(a&&a.dist<=5)hit(e.clientX,e.clientY)
  pointers.delete(e.pointerId)
 })
 canvas.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId))
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(games.free)zoom=clamp(zoom*Math.exp(e.deltaY*.00088),.58,1.47)},{passive:false})
 window.addEventListener('keydown',e=>{
  if($('info').open)return
  if(inCloset){closet.key(e);return}
  if(inBed){
   if(e.code==='Escape')leaveBedroom()
   else if(e.code==='Space'){e.preventDefault();if(!e.repeat)bedroom.act()}
   else if(/^(Key[WASD]|Arrow)/.test(e.code)){e.preventDefault();bedroom.key(e.code,true)}
   return
  }
  if(inEar){
   if(e.target.tagName==='SELECT')return
   if(e.code==='Escape')leaveEar()
   else if(e.code==='Space'){e.preventDefault();if(!e.repeat)ears.down('key')}
   else if(/^(Key[WASD]|Arrow)/.test(e.code)){e.preventDefault();ears.key(e.code,true,e.repeat)}
   return
  }
  if(inside){
   if(e.code==='Escape')leaveShop()
   else if(e.code==='Space'){e.preventDefault();if(!e.repeat)shop.start()}
   return
  }
  if(e.code==='Escape'){games.mode?games.leave():home();return}
  if(e.repeat)return
  if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||!e.target.matches(':focus-visible'))){
   e.preventDefault()
   if(games.free&&t-hero.hopTime>.53){hero.emote('jump',.72,t,true);audio.note(3)}
  }
  if(e.code.startsWith('Digit')&&+e.key>=1&&+e.key<=4)games.press(+e.key-1)
  keys.add(e.code)
 })
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(inBed)bedroom.key(e.code,false);if(inEar){if(e.code==='Space')ears.up('key');else ears.key(e.code,false)}if(inside&&e.code==='Space')shop.release()})
 window.addEventListener('blur',()=>{keys.clear();pointers.clear();if(inEar)ears.cancel();if(inBed)bedroom.clear()})
 window.addEventListener('resize',resize)
 document.querySelector('h1').innerHTML=logo
 $('dressUp').innerHTML=icon('dressUp')+'<span>装扮屋</span>'
 $('dressUp').onclick=enterCloset
 $('bed').innerHTML=icon('bed')+'<span>妙蛙卧室</span>'
 $('bed').onclick=enterBedroom
 $('ear').innerHTML=icon('ear')+'<span>听力妙妙屋</span>'
 $('ear').onclick=enterEar
 $('ice').innerHTML=icon('ice')+'<span>冰淇淋屋</span>'
 $('ice').onclick=enterShop;$('outShop').innerHTML=icon('close');$('outShop').onclick=leaveShop
 $('album').innerHTML=icon('book')+'<span>乐园手册</span>'
 $('album').onclick=$('heart').onclick=album
 $('apples').onclick=()=>games.begin('fruit')
 $('reset').innerHTML=icon('center');$('reset').onclick=home
 for(let [k,label] of Object.entries(actions))button('actions','do-'+k,k,label,()=>activate(k))
 button('top','day','sun','切换昼夜',day)
 button('top','sound','sound','声音',()=>{
  audio.set(!audio.ready)
  state.sound=audio.active;save()
  if(audio.active){
   audio.chime()
   setTimeout(()=>{
    if(audio.active&&!audio.ready&&!document.hidden)message('声音还没启动，请再点一下喇叭',3000)
   },1000)
  }
 })
 button('top','camera','camera','拍照模式',()=>games.begin('camera'))
 button('top','help','help','玩法说明',help)
 document.addEventListener('pointerup',e=>{
  if(e.target.closest('button')&&!$('info').open)document.activeElement?.blur()
 })
 $('leave').innerHTML=$('dismiss').innerHTML=icon('close')
 $('leave').onclick=games.leave;$('dismiss').onclick=()=>$('info').close()
 $('info').addEventListener('click',e=>{
  if(e.target!==$('info'))return
  const r=$('info').getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('info').close()
 })
 resize();stats()
 if(location.hash==='#earhouse')enterEar()
 if(location.hash==='#closet')enterCloset()
 if(location.hash==='#bedroom')enterBedroom()
 let musicAt=.32,nextParty=4.4
 function frame(now){
  const dt=clamp((now-last)*.001,.001,.08);last=now
  if(inCloset){closet.tick(dt);requestAnimationFrame(frame);return}
  if(inBed){bedroom.tick(dt);requestAnimationFrame(frame);return}
  if(inEar){ears.tick(dt);requestAnimationFrame(frame);return}
  if(inside&&!$('info').open){shop.tick(dt);requestAnimationFrame(frame);return}
  if(!$('info').open){
   t+=dt;env.time.value=t;env.day.value=lerp(env.day.value,night?0:1,1-Math.exp(-dt*3.5))
   const party=games.mode==='party',catching=games.mode==='fruit'
   movement(dt)
   if(!catching)adjustCamera(dt)
   games.tick(dt,camera)
   for(let a of actors)a.tick(t,dt,party||a===dj&&games.mode!=='camera'&&Math.sin(t*1.41)>.62,a===hero?lookX:0,a===hero?lookY:0)
   if(!games.mode){
    if(t>=musicAt){musicAt=t+1.92;fx.pop(dj.root.position.clone().add(V(.986,1.87,0)),'note',35,1.81,22,-66)}
    if(t>=nextParty){nextParty=t+6.6;friend.emote('happy',3.84,t,true)}
   }
   for(let a of land.fruit)if(a.userData.ready<t)delete a.userData.ready
   foodAndBall();land.tick(t,dt);fx.tick(t,dt,party,night)
   renderMeadow()
  }
  requestAnimationFrame(frame)
 }
 frame(performance.now());$('boot').hidden=true
}
$('sprout').innerHTML=icon('fruit')
try{main()}catch(e){
 $('boot').querySelector('b').textContent='无法启动 3D 场景。请使用支持 WebGL 2 的浏览器并开启硬件加速。'
 console.error(e)
}
