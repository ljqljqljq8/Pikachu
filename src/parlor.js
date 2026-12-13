import {protectHold} from './hold.js'
import {T,pi,TAU,V,lerp,clamp,rnd,pick,env,paint,canvasMap,group,mesh,ball,tube,torus,box,stem,curve,surface,shadow,bake} from './art.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {createBulba} from './bulba.js'
const cream=0xfff6dc,red=0xf86378,wood=0xc67e50,teal=0x49b9ae,gold=0xffbe4a
const flavors=[
 ['草莓',0xff94ac,0xe34c63],['芒果',0xffc442,0xff9833],['香草',0xffecbf,0xc99b6c],
 ['抹茶',0xadd66a,0x71923c],['蓝莓',0xada0ed,0x7561ac],['巧克力',0xad634a,0x613329],
 ['蜜桃',0xffb28f,0xf87868],['海盐',0x79dff9,0xf6fff2],['薄荷',0x71e4bd,0x614137],
 ['黑芝麻',0x9c94a3,0x413249],['紫薯',0xce8ded,0x9861aa],['柠檬',0xffe663,0xf9b940],
 ['椰子',0xfff4e2,0xbc9066],['提拉米苏',0xe5b480,0x703723],['牛奶',0xf7fcff,0xe4edf4],['豆乳',0xf8d89b,0xb58242]
]
const css=v=>'#'+v.toString(16).padStart(6,'0')
const $=id=>document.getElementById(id)
export function round(p,c,x,y,z,w,h,d,r=.12){
 const g=new RoundedBoxGeometry(w,h,d,3,r)
 // RoundedBoxGeometry is non-indexed while the rest of the scene is indexed.
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 return mesh(p,g,c,x,y,z)
}
function awning(p,x,y,z,n,w,depth){
 const row=group(p,x,y,z)
 for(let i=0;i<n;i++){
  let c=i%2?cream:red,dx=(i-(n-1)*.5)*w
  box(row,c,dx,.15,-depth*.48,w+.003,.102,depth).rotation.x=.32
  box(row,c,dx,-.113,0,w+.003,.237,.112)
  ball(row,c,dx,-.218,0,w*.5,w*.38,.061,18)
 }
 return row
}
function waffle(g){
 tube(g,0xe49545,0,.843,0,.538,.02,1.685,42)
 for(let i=0;i<10;i++)for(let dir of [-1,1]){
  let pts=[]
  for(let j=0;j<=12;j++){
   const h=.13+j*.128,r=.024+.307*h,a=i*TAU/10+dir*Math.log(h+.1)*2.18
   pts.push([Math.sin(a)*r,h,Math.cos(a)*r])
  }
  curve(g,0xffc068,pts,.013,22)
 }
 for(let h of [1.54,1.669])torus(g,0xffc36a,0,h,0,h*.318,.04).rotation.x=pi/2
 tube(g,0xb75e37,0,1.634,0,.559,.538,.119,36)
 return g
}
export function kiosk(scene){
 const g=group(scene,5.88,.19,-10.76)
 g.rotation.y=-.36;g.scale.setScalar(.92)
 round(g,0xffddb1,0,1.53,0,4.32,3.08,2.44,.18)
 round(g,teal,0,1.59,1.227,3.74,2.28,.206)
 round(g,0xa65943,0,1.67,1.363,3.41,1.89,.11)
 for(let i=0;i<8;i++)ball(g,flavors[i][1],(i-3.5)*.411,1.283,1.57,.231)
 round(g,cream,0,1.15,1.5,4,.218,.88)
 round(g,teal,0,.59,1.366,3.71,.99,.373)
 for(let i=-3;i<=3;i++)ball(g,cream,i*.46,.6,1.58,.092)
 round(g,red,0,3.134,0,4.66,.457,2.6,.186)
 awning(g,0,2.768,2.248,11,.423,1.01)
 const sign=canvasMap(768,190,c=>{
  c.fillStyle='#fff8d6';c.fillRect(0,0,768,190);c.font='900 141px "Microsoft Yahei",sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=c.strokeStyle='#97412b';c.lineWidth=5
  c.strokeText('冰淇淋屋',384,101);c.fillText('冰淇淋屋',384,101)
 })
 round(g,wood,0,3.594,1.37,3.36,.995,.274)
 mesh(g,new T.PlaneGeometry(3.13,.78),paint(0xffffff,{tex:sign,flat:.76,glow:.8}),0,3.6,1.52)
 const signCone=group(g,0,3.858,.85);signCone.rotation.z=-.25
 tube(signCone,0xffb552,0,.45,0,.407,.042,.926)
 ball(signCone,0xff90ad,0,1.167,0,.549,.486,.536)
 ball(signCone,0x7bdcc3,.112,1.742,0,.43,.41,.42)
 ball(signCone,red,.142,2.181,0,.136)
 shadow(scene,5.87,-10.22,6,2,.24,.18)
 return bake(g)
}
function makeScoop(id){
 const [name,c,chips]=flavors[id],g=group()
 const milky=name==='牛奶',dust=name==='豆乳'||name==='抹茶',coffee=name==='提拉米苏'
 const bowl=surface(54,30,(u,v)=>{
  const a=TAU*u,b=(v-.5)*pi,h=Math.sin(b),r=Math.cos(b)
  const ripple=.018*Math.sin(a*8+3*h)+.013*Math.cos(a*14-h*7)+.008*Math.sin(a*19+h*18)
  const radius=.61*r*(1+ripple)
  return [radius*Math.sin(a),.555*h,radius*Math.cos(a)]
 },(x,y,z)=>.975+.049*Math.sin(49*y+9*Math.sin(x*8+z*7))*.34-.09*clamp(-y*2))
 mesh(g,bowl,paint(c,{rim:.12,shine:milky?.125:.033}))
 if(coffee){
  // A band of coffee sponge with a dusted mascarpone cap.
  mesh(g,surface(52,9,(u,v)=>{
   const a=TAU*u,b=.04+.19*v+.038*Math.sin(3*a),r=.625*Math.cos(b)
   return [r*Math.sin(a),.55*Math.sin(b),r*Math.cos(a)]
  }),0x9d5536)
  ball(g,0xffdfaf,0,.312,0,.532,.26,.53,30)
  ball(g,0x874127,0,.443,0,.427,.134,.427,30)
 }
 if(name==='椰子'){
  for(let j=0;j<24;j++){
   const a=j*2.4,b=rnd(-.31,1.38),r=.619*Math.cos(b)
   const flake=group(g,r*Math.sin(a),.564*Math.sin(b),r*Math.cos(a));flake.rotation.set(-b,a,rnd(-1,1),'YXZ')
   curve(flake,0xfffffd,[[-.069,.024,.004],[0,.002,.008],[.065,.014,.002]],.012,5)
  }
 }
 for(let j=0;j<17;j++){
  const a=j*TAU/17
  ball(g,c,.48*Math.cos(a),rnd(-.24,-.186),.48*Math.sin(a),rnd(.11,.148),rnd(.116,.16),.129,10)
 }
 const count=milky?0:dust?186:coffee?118:name==='椰子'?15:53
 for(let j=0;j<count;j++){
  const a=rnd(0,TAU),b=rnd(coffee?.45:-.44,1.48),r=(coffee?.625:.61)*Math.cos(b),s=dust||coffee?rnd(.006,.018):rnd(.012,.033)
  ball(g,chips,r*Math.sin(a),(coffee?.584:.555)*Math.sin(b),r*Math.cos(a),s,s*.68,s*.89,7)
 }
 return bake(g)
}
function sprinkles(group,kind){
 const g=group
 const chocolate=paint(0x853b2b,{shine:.194})
 if(kind===0){
  for(let i=0;i<48;i++){
   const a=rnd(0,TAU),b=rnd(.25,1.46),r=.621*Math.cos(b)
   const m=ball(g,pick([red,cream,teal,gold,0xb06ae9]),Math.sin(a)*r,.568*Math.sin(b),Math.cos(a)*r,.023,.073,.024,8)
   m.rotation.set(a,b,rnd(-pi,pi))
  }
 }else if(kind===1){
  ball(g,chocolate,0,.367,0,.524,.23,.524,32)
  for(let j=0;j<13;j++){
   const a=j*TAU/13
   const k=groupAt(g,a)
   curve(k,chocolate,[[0,.461,.3],[.035,.37,.466],[.02,.26,.546],[.014,rnd(.053,.226),.587]],rnd(.055,.093))
  }
 }else if(kind===2){
  for(const d of [-1,1]){
   ball(g,paint(0xf0364d,{shine:.42}),d*.155,.669,0,.161)
   curve(g,0x744129,[[d*.155,.771,0],[d*.112,.928,0],[0,1.04,0]],.018)
  }
  ball(g,0x72bb42,.128,1.021,0,.178,.065,.087).rotation.z=-.287
 }else if(kind===3){
  for(let i of [-1,1]){
   const k=groupAt(g,0);k.rotation.z=i*.4
   tube(k,0xf2bd76,0,.718,0,.092,.091,1,16)
   for(let j=0;j<5;j++)tube(k,0x974e38,0,.47+j*.172,0,.095,.095,.071,14).rotation.z=.27
  }
 }
 return bake(g)
}
function groupAt(g,a){const h=group(g);h.rotation.y=a;return h}
function room(scene){
 const cabin=group(scene)
 box(cabin,0xffe9b8,0,3,-4,27,16,.4)
 for(let i=-13;i<=13;i++)box(cabin,i%2?0xffebc7:0xffdfbd,i*.82,3,-3.726,.824,16,.1)
 for(let i=-1;i<=1;i++){
  const win=group(cabin,i*6,0,-3.41)
  round(win,0xdc8153,0,2.5,0,4.56,5.24,.43,.16)
  round(win,0x9de6f9,0,2.5,.124,4.267,5,.34)
  for(let j=-1;j<=1;j++){
   ball(win,0xf8fff5,-.61+j*.552,3.64,.327,.76,j===0?.495:.222,.065)
   ball(win,0x9bdc78,j*1.27,1.793,.321,.97,.81-.258*j,.083)
  }
  box(win,cream,0,2.43,.444,.159,5,.127);box(win,cream,0,3.45,.444,4.21,.16,.127)
  box(win,0xa4543e,0,1.626,.469,4.818,.176,.526)
 }
 for(const s of [-1,1])for(let k=0;k<2;k++){
  const shelf=group(cabin,s*3.032,1.981+k*1.47,-2.556)
  round(shelf,wood,0,0,0,1.797,.129,.565)
  for(let j=-1;j<2;j++){
   const mat=flavors[(s+1)*3+k*3+j+1][1]
   round(shelf,mat,j*.512,.422,0,.432,.728,.46,.122);tube(shelf,cream,j*.512,.824,0,.194,.194,.112)
   ball(shelf,cream,j*.512,.44,.229,.131,.142,.016)
  }
 }
 // Wide striped shop canopy, wooden counter and porcelain stand.
 awning(cabin,0,5.37,-1.3,37,.612,1.88)
 box(cabin,0xffd08d,0,-.265,1.36,27,.515,6.14)
 for(let j=-13;j<=13;j++)box(cabin,j%2?0xffce90:0xffd99e,j*.845,-.036,1.36,.838,.09,6.14)
 box(cabin,teal,0,-1.15,3.678,27,1.93,1)
 box(cabin,0xf3905d,0,-.15,4.332,27,.26,.25)
 tube(cabin,0xf1f7ff,0,.049,0,.913,.923,.096,54)
 tube(cabin,0x90cbd2,0,.127,0,.583,.853,.092,54)
 tube(cabin,0x65c1d3,0,.398,0,.349,.292,.581,30)
 torus(cabin,0xf3fbff,0,.702,0,.328,.049).rotation.x=pi/2
 shadow(scene,0,.086,2.83,1.35,.28,.014)
 bake(cabin)
}
export function openKitchen(renderer,context){
 const {audio,earn,show,state,exit,save}=context
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,4,-4,.1,60)
 scene.background=new T.Color(0xffebc8)
 const chef=createBulba(scene,-2.58,.0,1.07,.32)
 const bonnet=group(chef.head,0,.86,.014)
 tube(bonnet,cream,0,.102,0,.467,.459,.326,36)
 for(let i=0;i<7;i++){
  const a=i*TAU/7;ball(bonnet,0xfffdf6,.391*Math.sin(a),.407,.386*Math.cos(a),.284,.326,.27)
 }
 ball(bonnet,0xfffdf6,0,.483,0,.506,.325,.466)
 const bow=group(chef.rig,0,.582,1.072)
 for(let s of [-1,1])ball(bow,red,s*.184,0,0,.18,.142,.096).rotation.z=s*.26
 ball(bow,0xffaf59,0,0,.106,.098)
 bake(bonnet);bake(bow)
 room(scene)
 const holder=group(scene,0,.1,0),cone=bake(waffle(group(holder)))
 const tub=group(scene,2.66,0,-.13),metal=paint(0xe1ebf2,{shine:.244,rim:.13})
 round(tub,0x5ea7ae,0,.406,0,2.28,.778,1.659,.231)
 round(tub,metal,0,.773,0,2.431,.234,1.782,.12)
 round(tub,0x7c585a,0,.801,0,2.25,.208,1.61,.12)
 round(tub,cream,0,.388,.841,1.441,.407,.064)
 bake(tub)
 shadow(tub,0,.13,3.57,2.38,.31,.023)
 const filling=group(tub,0,.904,0),heights=Array.from({length:15},()=>rnd(-.14,0))
 for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)
  ball(filling,0xffffff,i*.405,heights[5*(j+1)+i+2],j*.445,.312,.259,.339)
 bake(filling)
 const trayBits=flavors.map(([name,col,bits])=>{
  const g=group(tub)
  for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
   if(name==='牛奶')continue
   for(let k=0;k<4;k++){
    const a=rnd(-.14,.14),b=rnd(-.14,.14)
    ball(g,name==='椰子'?0xffffff:bits,i*.405+a,.904+heights[5*(j+1)+i+2]+.258*Math.sqrt(1-(a/.312)**2-(b/.339)**2),j*.445+b,name==='椰子'?.072:.025,.019,.023,7).rotation.y=rnd(-1,1)
   }
  }
  g.visible=false;return bake(g)
 })
 const label=canvasMap(440,120,()=>{})
 mesh(tub,new T.PlaneGeometry(1.301,.348),paint(0xffffff,{tex:label,flat:.79}),0,.394,.886)
 const scoop=group(scene)
 const shell=new T.SphereGeometry(.617,36,14,0,TAU,0,pi*.431)
 mesh(scoop,shell,metal,0,.054,0)
 torus(scoop,0xb6bddd,0,.182,0,.596,.043).rotation.x=pi/2
 stem(scoop,metal,[.43,.34,0],[1.146,.896,0],.104)
 stem(scoop,red,[.836,.674,0],[1.646,1.267,0],.162,.159)
 ball(scoop,red,1.646,1.267,0,.16)
 bake(scoop)
 const samples=flavors.map((_,i)=>makeScoop(i)),extras=['彩糖','巧克力酱','樱桃','饼干棒'].map((_,i)=>sprinkles(group(),i))
 let current,selection=0,t=0,phase='idle',heldAt=0,phaseAt=0,stack=[],perfect=0,topping=null,selected=-1,play=true,ratio=1,small=false,pressId=null
 const from=V(),to=V()
 const dock=$('counter'),tip=$('iceTip')
 const resting=()=>V(tub.position.x,1.94,tub.position.z+.06)
 const stage=()=>2.044+stack.length*.758
 function resize(){
  const aspect=innerWidth/innerHeight;small=aspect<1.03
  const w=small?7.46:Math.max(9.61,7*aspect),h=w/aspect
  cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2
  const y=small?2.35-h*.043:1.878
  cam.position.set(0,y+4,16);cam.lookAt(0,y,0);cam.updateProjectionMatrix()
  chef.root.position.set(small?-2.245:-2.738,.023,small?-.94:-.253)
  chef.root.scale.setScalar(small?.86:1.076)
  tub.position.set(small?2.19:2.69,.024,small?-.425:0);tub.scale.setScalar(small?.898:1)
  if(phase==='idle')scoop.position.copy(resting())
 }
 function setPhase(q){phase=q;phaseAt=t}
 function say(s){tip.textContent=s}
 function choose(i){
  if(phase!=='idle')return
  selection=i;audio.note(1+i%5,.119)
  for(const b of dock.querySelectorAll('[data-f]')){
   b.classList.toggle('active',+b.dataset.f===i);b.setAttribute('aria-pressed',String(+b.dataset.f===i))
  }
  const [name,color]=flavors[i]
  trayBits.forEach((g,j)=>g.visible=i===j)
  filling.children.find(c=>c.isMesh).material=paint(color,{shine:.028,rim:.072})
  const c=label.image.getContext('2d');c.fillStyle='#fff6dc';c.fillRect(0,0,440,120);c.font='900 83px "Microsoft Yahei"';c.fillStyle='#8d4531';c.textAlign='center';c.textBaseline='middle';c.fillText(name,220,66);label.needsUpdate=true
 }
 function start(){
  if(phase!=='idle'||stack.length===3||!play)return
  audio.unlock();audio.note(0,.13);heldAt=performance.now()
  current=samples[selection].clone();scene.add(current);current.scale.setScalar(.02)
  current.position.copy(resting());current.visible=false
  setPhase('dig');$('lever').classList.add('held')
  say('在绿色区域松手！')
 }
 function power(){return (performance.now()-heldAt)/(1930-stack.length*196)}
 function release(){
  if(phase!=='dig')return
  const f=clamp(power());$('lever').classList.remove('held')
  if(f<.375){
   say('还没挖满，再按久一点点');current.removeFromParent();current=null;setPhase('reset');audio.note(0,.24,0,.12,.5)
  }else if(f>=.795){
   say('哎呀，冰淇淋滑掉啦！');setPhase('drop')
   current.visible=true;current.scale.setScalar(1.03)
   from.copy(scoop.position);chef.emote('focus',1.26,t);audio.note(1,.31,0,.084,.51);audio.note(0,.34,.17,.094,.45)
  }else{
   ratio=.932+(f-.375)*.22
   current.visible=true;current.scale.setScalar(ratio)
   if(f>.505&&f<.662){perfect++;say('完美一球！')}else say('稳稳接住！')
   from.copy(scoop.position);to.set(0,stage(),0)
   setPhase('carry');audio.note(4,.34);audio.note(5,.266,.16)
  }
 }
 function clearPress(){pressId=null;release()}
 function buildPanel(){
  dock.innerHTML='<div class="flavors">'+flavors.map(([name,c,chips],i)=>'<button data-f="'+i+'" style="--ice:'+css(c)+';--bits:'+css(chips)+'"><i></i>'+name+'</button>').join('')+'</div><div id="dig"><div class="meter"><div id="pointer"></div></div><div class="work"><button id="lever" aria-label="按住摇杆挖球"><span class="stick"><i></i></span><strong>按住挖球</strong></button><button class="serve" id="decorate" disabled>加配料</button></div></div>'
  for(let b of dock.querySelectorAll('[data-f]'))b.onclick=()=>choose(+b.dataset.f)
  $('decorate').onclick=decorate
  const lever=$('lever')
  protectHold(lever)
  lever.onpointerdown=e=>{
   if(phase!=='idle'||e.button!==0)return
   e.preventDefault();lever.setPointerCapture(e.pointerId);pressId=e.pointerId;start()
  }
  lever.onpointerup=lever.onpointercancel=lever.onlostpointercapture=e=>{if(e.pointerId===pressId)clearPress()}
  lever.onclick=e=>{if(e.detail===0&&phase==='idle'){start();setTimeout(release,970)}}
  choose(selection)
 }
 function updateCounter(){
  $('layers').textContent=stack.length+' / 3 球'
  if($('decorate'))$('decorate').disabled=!stack.length||phase!=='idle'
 }
 function decorate(){
  if(!stack.length||(phase!=='idle'&&phase!=='top'))return
  setPhase('top');scoop.visible=false
  say('挑一份配料，给妙蛙种子尝尝吧')
  dock.innerHTML='<div class="toppings"><div class="mix">'+stack.map(o=>'<span><i style="background:'+css(flavors[o.id][1])+'"></i>'+flavors[o.id][0]+'</span>').join('')+'</div><div class="row">'+['彩糖','巧克力酱','樱桃','饼干棒','原味'].map((n,i)=>'<button class="outfit" data-t="'+i+'">'+n+'</button>').join('')+'</div><div class="work">'+(stack.length<3?'<button class="undo" id="more">继续挖球</button>':'')+'<button class="serve" id="serve">开吃！</button></div>'
  const top=i=>{
   selected=i
   if(topping)topping.removeFromParent()
   topping=i===4?null:extras[i]
   if(topping)stack.at(-1).mesh.add(topping)
   for(const b of dock.querySelectorAll('[data-t]'))b.classList.toggle('active',+b.dataset.t===i)
   audio.note(2+i,.187)
  }
  for(const b of dock.querySelectorAll('[data-t]'))b.onclick=()=>top(+b.dataset.t)
  top(0)
  if($('more'))$('more').onclick=()=>{
   top(4);setPhase('idle');buildPanel();updateCounter();scoop.visible=true;say('再选个口味，按住摇杆挖球')
  }
  $('serve').onclick=()=>{
   if(phase!=='top')return
   dock.hidden=true;setPhase('eat');say('啊呜！');audio.chime()
   chef.emote('love',1.1,t)
  }
 }
 function finish(){
  setPhase('done')
  const cnt=stack.length,points=cnt*2+perfect
  state.cones=(state.cones||0)+1
  earn('ice',points);audio.chime()
  show('甜筒做好啦！','<div id="resultArt">'+context.icon('ice')+'</div><p><b>'+stack.map(o=>flavors[o.id][0]).join(' ＋ ')+'</b><br>'+['彩糖','巧克力酱','樱桃','饼干棒','无配料'][selected]+'　·　完美挖球 '+perfect+' 次</p><p>亲密度 +'+points+'　·　做过 '+state.cones+' 支甜筒</p><div class="row"><button class="pill" id="out">回草地</button><button class="pill primary" id="nextCone">再做一支</button></div>')
  $('out').onclick=()=>{$('info').close();exit()}
  $('nextCone').onclick=()=>{$('info').close();reset()}
 }
 function reset(){
  if(topping)topping.removeFromParent()
  for(let o of stack)o.mesh.removeFromParent()
  if(current)current.removeFromParent()
  current=null;stack=[];perfect=0;pressId=null;topping=null;selected=-1;play=true
  setPhase('idle');scoop.visible=true;scoop.rotation.z=0;holder.position.set(0,.1,0);holder.scale.setScalar(1);holder.rotation.z=0
  document.getElementById('counter').hidden=false;buildPanel();updateCounter();resize()
  say('选口味，按住摇杆，在绿色区域松手')
 }
 function tick(dt){
  t+=dt
  const elapsed=t-phaseAt
  chef.tick(t,dt,false,.5,-.36)
  if(phase==='done'&&!$('info').open)reset()
  if(phase==='dig'){
   const f=clamp(power())
   $('pointer').style.left=f*100+'%'
   $('pointer').parentNode.classList.toggle('good',f>=.375&&f<.795)
   const dip=Math.sin(Math.min(1,f/.46)*pi)
   scoop.position.copy(resting()).add(V(.36*Math.sin(f*TAU)-f*.61,-1.048*dip+.25*f,0))
   scoop.rotation.z=-dip*.32+Math.max(0,f-.58)*2.3
   current.visible=f>.16;current.position.copy(scoop.position)
   current.scale.setScalar(.18+.86*clamp(f/.58))
   if(f>=.795)release()
  }else if(phase==='carry'){
   const f=clamp(elapsed/.884),q=f*f*(3-2*f)
   current.position.lerpVectors(from,to,q);current.position.y+=Math.sin(f*pi)*1.585
   scoop.position.copy(current.position);scoop.rotation.z=.3*Math.sin(f*pi)
   if(f>=1){
    holder.add(current);current.position.copy(to);current.position.y-=.1
    stack.push({id:selection,mesh:current});current=null;setPhase('reset');updateCounter()
    audio.note(5,.17);chef.emote('happy',1.317,t,true)
   }
  }else if(phase==='drop'){
   const f=clamp(elapsed/.834)
   current.position.copy(from).add(V(-1.15*f,.67*f-3*f*f,.55*f))
   current.rotation.z=f*5.2;current.scale.set(1,1-clamp(f-.7)*2.92,1)
   if(f>=1){current.removeFromParent();current=null;setPhase('reset')}
  }else if(phase==='reset'){
   scoop.position.lerp(resting(),1-Math.exp(-dt*10));scoop.rotation.z*=Math.exp(-dt*12)
   $('pointer').style.left='0%'
   $('pointer').parentNode.classList.remove('good')
   if(elapsed>.441){
    setPhase('idle');updateCounter()
    if(stack.length===3)decorate()
    else if(stack.length)say('换个口味继续叠，或点「加配料」')
   }
  }else if(phase==='eat'){
   const f=clamp(elapsed/1.118)
   // Guide the top scoop into the moving jaw, even when the chef nods.
   const reach=stack.at(-1).mesh.position.y,angle=1.042*f
   const scale=(1-f*f)/(1+f*(.8+.4*stack.length))
   const bite=chef.mouthPosition().add(V(reach*scale*Math.sin(angle),-reach*scale*Math.cos(angle),0))
   holder.position.lerpVectors(V(0,.1,0),bite,f)
   holder.rotation.z=angle;holder.scale.setScalar(scale);holder.position.y+=Math.sin(pi*f)*.351
   if(elapsed>1.08&&elapsed<1.24)chef.emote('chew',.524,t)
   if(elapsed>1.92)finish()
  }
  env.useShade.value=0;renderer.render(scene,cam);env.useShade.value=1
 }
 return {actor:chef,tick,resize,reset,start,release,stop(){play=false;pressId=null}}
}
