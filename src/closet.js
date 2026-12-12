import {T,TAU,env} from './art.js'
import {createBulba} from './bulba.js'
import {dress,safeLook,looks} from './garments.js'
import {dressingRoom} from './closet-decor.js'
import {symbol,swatch} from './closet-icons.js'

const tabs=['套装','衣服','帽子','眼镜','眼睛','鞋子']
const labels=[
 ['原来的我','草莓甜心','海风水手','小鸭出游','紫藤花语','森林棒球','双线骑手','星夜礼服','红宝石加冕'],
 ['不穿衣服','草莓针织衫','水手衫','波点雨衣','紫藤格纹衫','棒球外套','双白条皮衣','金边长礼服','白绒红披风'],
 ['摘下帽子','草莓贝雷帽','小水手帽','小鸭遮阳帽','紫藤蝴蝶结','嫩芽棒球帽','红宝石银冠'],
 ['摘下眼镜','金丝圆镜','黑框圆镜','蜜桃爱心镜','湖蓝方镜','琥珀方镜','深茶椭圆镜'],
 ['红宝石','蜂蜜金','海洋蓝','翡翠绿','葡萄紫','栗子棕'],
 ['光脚丫','小花皮鞋','蓝白球鞋','小黄雨靴','蝴蝶结鞋','森林跑鞋','黑白运动鞋','金扣礼靴','红宝石鞋']
]
const $=id=>document.getElementById(id)
export function openCloset(renderer,{icon,audio,exit}){
 const host=$('closet')
 host.innerHTML=`
  <div id="fitting" aria-label="试衣台，左右拖动或按方向键旋转妙蛙"></div>
  <div class="closet-sign">${icon('dressUp')}妙蛙装扮屋</div>
  <button class="round" id="outCloset" aria-label="不保存并离开装扮屋" title="不保存并离开">${icon('close')}</button>
  <div id="fitTools">
    <span>左右拖动妙蛙，看看背面</span>
    <div>
     <button id="fitSpin">${symbol('spin')}转一圈</button>
     <button id="fitWalk" aria-pressed="false">${symbol('walk')}<b>走一走</b></button>
     <button id="fitJump">${symbol('hop')}跳一下</button>
    </div>
  </div>
  <div id="wardrobe">
   <div class="ward-top"><strong>我的衣橱</strong>
    <button id="fitMix">${symbol('shuffle')}随机搭配</button>
   </div>
   <div class="ward-tabs" role="group" aria-label="选择装扮类别">${tabs.map((title,i)=>'<button data-tab="'+i+'">'+title+'</button>').join('')}</div>
   <div id="wardItems" role="group"></div>
   <div class="ward-bottom">
    <button id="fitClear">${symbol('reset')}还原</button>
    <button id="fitSave">${symbol('ok')}穿去乐园</button>
   </div>
  </div>`
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,50)
 scene.background=new T.Color(0xffe5d0)
 dressingRoom(scene)
 const actor=createBulba(scene,0,0,1,-.5),stage=$('fitting')
 let t=0,tab=0,draft,angle,drag,spin,walking,width
 function resize(){
  const rect=stage.getBoundingClientRect()
  width=rect.width
  const unit=Math.max(4.62/rect.height,4.4/width)
  const cx=rect.left+width/2,cy=rect.top+rect.height/2
  Object.assign(camera,{left:-cx*unit,right:(innerWidth-cx)*unit,top:cy*unit,bottom:(cy-innerHeight)*unit})
  camera.position.set(0,4.27,14);camera.lookAt(0,1.42,0);camera.updateProjectionMatrix()
 }
 function mark(){
  for(const b of host.querySelectorAll('[data-item]')){
   const id=+b.dataset.item
   const checked=tab?draft[tab-1]===id:looks[id].every((v,k)=>draft[k]===v)
   b.setAttribute('aria-pressed',String(checked))
  }
 }
 function category(index){
  tab=index
  for(const b of host.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(+b.dataset.tab===tab))
  $('wardItems').setAttribute('aria-label',tabs[tab])
  const count=labels[tab].length,order=count===9?[8,7,6,1,2,3,4,5,0]:count===7?[6,1,2,3,4,5,0]:[0,1,2,3,4,5]
  $('wardItems').dataset.count=count
  $('wardItems').innerHTML=order.map(i=>'<button data-item="'+i+'">'+swatch(tab,i)+'<span>'+labels[tab][i]+'</span><i>'+symbol('ok')+'</i></button>').join('')
  mark()
 }
 function choose(next){
  draft=safeLook(next)
  dress(actor,draft);mark();audio.note(4,.105)
 }
 host.querySelector('.ward-tabs').onclick=e=>{
  const b=e.target.closest('[data-tab]')
  if(b)category(+b.dataset.tab)
 }
 $('wardItems').onclick=e=>{
  const b=e.target.closest('[data-item]')
  if(!b)return
  const id=+b.dataset.item
  choose(tab?draft.map((v,i)=>i===tab-1?id:v):looks[id])
 }
 function walk(on){
  walking=on;actor.speed=on?1.76:0
  $('fitWalk').setAttribute('aria-pressed',String(on))
  $('fitWalk').querySelector('b').textContent=on?'停下来':'走一走'
 }
 function jump(){
  actor.emote('happy',.71,t,true);audio.note(6,.2)
 }
 $('fitWalk').onclick=()=>walk(!walking)
 $('fitSpin').onclick=()=>{spin={start:t,from:angle}}
 $('fitJump').onclick=jump
 $('fitMix').onclick=()=>choose(draft.map((_,i)=>{
  const start=i===2||i===3?0:1
  return start+Math.floor(Math.random()*(labels[i+1].length-start))
 }))
 $('fitClear').onclick=()=>{choose(looks[0]);category(0)}
 $('outCloset').onclick=()=>exit()
 $('fitSave').onclick=()=>exit(draft)
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  spin=null;stage.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,start:angle}
 }
 stage.onpointermove=e=>{
  if(drag?.id===e.pointerId)angle=drag.start+TAU*(e.clientX-drag.x)/width
 }
 stage.onlostpointercapture=()=>{drag=null}
 function key(e){
  if(e.code==='Escape')exit()
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault();spin=null;angle+=e.code==='ArrowLeft'?-.18:.18
  }
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)jump()
  }
 }
 function tick(dt){
  t+=dt
  if(spin){
   const u=Math.min((t-spin.start)/2.85,1)
   angle=spin.from+TAU*u*u*(3-2*u)
   if(u>=1)spin=null
  }
  actor.yaw=actor.pivot.rotation.y=angle
  actor.tick(t,dt)
  const shade=env.useShade.value,fog=env.fog.value
  env.useShade.value=0;env.fog.value=0
  renderer.render(scene,camera)
  env.useShade.value=shade;env.fog.value=fog
 }
 function open(look){
  draft=safeLook(look||looks[8]);angle=-.68
  actor.hopTime=t-2;actor.until=t-1;actor.walk=0
  walk(false);dress(actor,draft);category(0);resize()
 }
 function stop(){drag=null;spin=null}
 return {open,resize,stop,key,tick}
}
