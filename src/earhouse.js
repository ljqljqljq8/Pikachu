import {protectHold} from './hold.js'
import {clinic} from './ear-room.js'
import {plot} from './ear-chart.js'
import {types,names,newRound,press,move,release,advance,result,duration,liftTime,tolerance} from './ear-round.mjs'
const $=id=>document.getElementById(id)
const write=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const attr=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value)}
const now=()=>performance.now()/1000
const phases=['按压','稳住','松手']
const bud='<svg viewBox="0 0 64 64" fill="#fffef7" stroke="#145964" stroke-width="3" stroke-linejoin="round"><path d="M27 23h16l-9 31c-2 8-15 5-13-3z"/><rect x="41" y="17" width="14" height="15" rx="5" fill="#84d6bd"/><path d="M45 13q7 9 0 21q-7 10-22 5C5 34 9 10 25 8q13-2 20 5z"/><ellipse cx="28" cy="23" rx="9" ry="8" fill="#56cabc"/><path d="M26 46l7 2"/></svg>'
function template(icon){
 return '<div id="ehBrand">'+icon('ear')+'<div>听力妙妙屋</div></div>'+
 '<button class="round" id="ehExit" aria-label="离开听力屋">'+icon('close')+'</button>'+
 '<div id="ehField"><button id="ehTarget">抓我呀！</button><div id="ehHunt"></div></div>'+
 '<div id="ehConsole" hidden>'+
 '<section class="ehPaper">'+
  '<div id="ehCoach">'+
   '<div id="ehSteps">'+phases.map((text,i)=>'<div><b>'+(i+1)+'</b>'+text+'</div>').join('')+'</div>'+
   '<canvas id="ehLive" role="img" aria-label="实时气压，正压为橙色，负压为蓝色，横轴为时间"></canvas>'+
   '<div id="ehBalance">'+
    '<div id="ehTrack"><i></i><div id="ehCenter"></div>'+
    '<button type="button" id="ehBud" aria-label="按住耳机加压" aria-keyshortcuts="Space" aria-describedby="ehInstruction ehPrompt">'+bud+'</button></div>'+
   '</div>'+
  '</div>'+
  '<div id="ehReport" hidden>'+
   '<div class="ehHeading"><strong id="ehTitle"></strong><button id="ehSwitch"></button></div>'+
   '<canvas id="ehPlot" role="img"></canvas>'+
   '<div id="ehFoot"><span id="ehNote"></span><button id="ehNext">再抓一只</button></div>'+
  '</div>'+
 '</section>'+
 '<section class="ehPanel">'+
  '<div id="ehControl"><div id="ehRead"><b id="ehValue">0</b> daPa</div>'+
  '<div id="ehHint"></div></div>'+
  '<div id="ehGuide"><strong id="ehInstruction" role="status"></strong>'+
   '<div id="ehPrompt"></div><div id="ehBar"><i></i></div></div>'+
  '<div id="ehStats" hidden></div>'+
  '<button id="ehAgain" hidden>再测一次</button>'+
  '<div id="ehOptions"><span id="ehSub"></span>'+
   '<select id="ehType" aria-label="模拟分型" title="默认随机，也可以指定练习分型"><option value="random">随机分型</option>'+
   types.map(k=>'<option value="'+k+'">'+k+' 型</option>').join('')+'</select></div>'+
 '</section></div>'
}
export function openEarHouse(renderer,{audio,earn,state,icon,exit}){
 const el=$('earhouse')
 el.innerHTML=template(icon)
 const room=clinic(renderer),game=room.game,chart=plot($('ehPlot'))
 const pad=$('ehBud'),panel=$('ehConsole'),field=$('ehField'),picker=$('ehType')
 const live=plot($('ehLive'),$('ehSteps'))
 $('ehCenter').style.width=(2*44*tolerance)+'%'
 const steps=[...$('ehSteps').children],fill=$('ehBar').firstElementChild
 let visitor=0,hunt=true,owner=null,moveId=null,previous=0,answer=null,tymp=true
 let model=newRound(),lastX=0,pointerX=0,scale=70,travel=0,selected='random',method=''
 const sound=n=>audio.note(n,.185)
 function resize(){
  if(hunt)game.resize()
  else{
   room.resize(Math.ceil(panel.getBoundingClientRect().top)+18)
   const width=$('ehBalance').clientWidth
   travel=width*.44;scale=Math.min(200,Math.max(77,width*.28))
   if(answer){
    chart.size()
    if(tymp)chart.tymp(answer)
    else chart.wave(model)
   }else{
    live.size();live.wave(model,true)
   }
  }
 }
 function open(){
  owner=moveId=null;hunt=true;answer=null;picker.value='random'
  panel.hidden=true;field.hidden=false
  write('ehHunt','点小客人追上它，也可以点地面或用方向键移动')
  room.reset(visitor);room.start(visitor);resize()
 }
 function testing(){
  hunt=false;moveId=null;field.hidden=true;panel.hidden=false
  room.seat();restart()
 }
 function restart(){
  owner=null;answer=null;model=newRound();method=''
  $('ehAgain').hidden=$('ehStats').hidden=$('ehReport').hidden=true
  $('ehGuide').hidden=$('ehControl').hidden=$('ehCoach').hidden=false
  panel.classList.remove('report')
  renderControls();resize()
 }
 function cancel(){
  game.clear();moveId=null
  if(!hunt&&owner!==null)restart()
 }
 function stop(){owner=moveId=null;game.clear()}
 function renderControls(){
  const {stage,p,time,motion,error,aligned}=model
  const side=error>0?'左':'右',arrow=error>0?'←':'→'
  const keyboard=method==='key'||method==='enter'
  let step=0,headline='',hint='',prompt='',sub='',progress=0
  let value=Math.round(p)
  if(stage==='hold'&&value===0&&time<motion.zero)value=1
  if(stage==='waiting'&&p<0&&value===0)value=-1
  write('ehValue',(value>0?'+':'')+value)
  attr($('ehRead'),'data-sign',value>0?'positive':value<0?'negative':'zero')
  switch(stage){
   case 'idle':
    headline='按住白色耳机';prompt='一直按住，看到箭头再拖动'
    hint='一轮 10 秒';sub='也可以按住空格键';break
   case 'press':
    headline='继续按住';hint='气压上升中'
    prompt=keyboard?'等箭头出现，再轻点方向键':'到峰值后，耳机会左右摆动'
    progress=time/motion.press;sub='先别移动，也别松手';break
   case 'hold':{
    step=1;progress=(time-motion.press)/motion.recovery
    hint=time<motion.zero?'正压回落中':'正压已回零'
    const correcting=model.pulled&&Math.abs(model.target)<=tolerance
    if(aligned){
     headline='稳住，别松手'
     prompt='偏了就再往中间拉一下'
     sub='看到「现在松手」再放开'
    }else if(correcting){
     headline='快到中间了';prompt='保持按住，让耳机慢慢回来';sub='不用猛拉'
    }else if(time-motion.press<.42){
     headline='准备抓耳机';hint='到达正压峰值'
     prompt=keyboard?'跟着箭头轻点方向键':'按住不放，跟着箭头慢慢拖'
     sub='让耳机留在绿区'
    }else{
     headline=arrow+' 往'+side+'一点'
     prompt=keyboard?'按住不放，轻点 '+arrow+' 方向键':'按住耳机，向'+side+'慢慢拖回绿区'
     sub='耳机会摆动，跟着它微调'
    }
    break
   }
   case 'ready':
    step=2;headline='现在松手';hint='正压已回零'
    prompt=keyboard?(method==='key'?'松开空格键':'松开回车键'):'抬起手指或松开鼠标'
    progress=1-(time-motion.zero)/liftTime;sub='还有 '+Math.max(.1,motion.zero+liftTime-time).toFixed(1)+' 秒可以松手';break
   case 'waiting':{
    const dt=time-model.released
    step=3;headline='松手成功';hint=dt<0?'正压回零中':dt<motion.pull?'负压形成中':'负压回零中'
    progress=dt/(motion.pull+motion.wait)
    prompt='等气压回零，就能看到鼓室图';sub='还有 '+Math.ceil(duration-time)+' 秒完成';break
   }
   case 'leak':case 'failed':{
    const [title,help]={
     early:['还没到正压峰值','按住耳机，看到箭头再拖动'],
     recovering:['正压还没回零','看到「现在松手」再放开'],
     unsteady:['耳机还没稳住','按住慢慢往回拖，偏了就再拉一下'],
     late:['错过了松手提示','看到「现在松手」就放开']
    }[model.failure]
    step=model.failedStage==='press'?0:model.failedStage==='ready'?2:1
    headline=title;prompt=help;hint=owner!==null?'先松开耳机':stage==='leak'?'气压回零中':'按住耳机重试'
    sub='不用重新抓小客人';break
   }
   case 'done':sub='虚拟数据，仅供游戏体验';break
  }
  if(stage!=='done'){
   live.wave(model,true)
   write('ehInstruction',headline);write('ehHint',hint);write('ehPrompt',prompt)
   for(const [i,item] of steps.entries()){
    const status=i<step?'passed':i===step?'active':'next'
    if(item.dataset.status!==status){
     item.dataset.status=status;item.firstElementChild.textContent=i<step?'✓':String(i+1)
    }
   }
   const offset=['idle','failed','leak'].includes(stage)?0:error
   pad.style.translate=(offset*travel).toFixed(2)+'px 0'
   attr(pad,'data-offset',String(Math.round(offset*100)))
   fill.style.transform='scaleX('+Math.max(0,Math.min(1,progress))+')'
   attr(panel,'data-aligned',String(aligned))
  }
  attr(panel,'data-stage',stage)
  write('ehSub',sub)
  const hidePicker=!(stage==='idle'||stage==='failed'&&owner===null)
  if(picker.hidden!==hidePicker)picker.hidden=hidePicker
  attr(pad,'aria-pressed',String(owner!==null))
  attr(pad,'aria-disabled',String(stage==='waiting'||stage==='leak'))
 }
 function report(showTymp){
  tymp=showTymp
  write('ehTitle',tymp?'模拟鼓室图':'本次气压波形')
  const {peak,low}=model.motion
  const note=answer.type==='B'?'平坦无明显峰，TPP 和 SC 不适用':'峰压为最高点对应的气压'
  write('ehNote',tymp?note:'峰值 +'+peak+' / '+low+' daPa')
  write('ehSwitch',tymp?'查看气压波形':'查看鼓室图')
  $('ehPlot').setAttribute('aria-label',tymp?answer.type+' 型模拟鼓室图，横轴为气压，纵轴为声导纳':'本轮气压随时间的变化')
  resize()
 }
 function complete(){
  if(answer)return
  answer=result(model,selected)
  if(!answer)return
  room.happy();audio.chime()
  state.earRounds=(state.earRounds||0)+1;earn('ear',2)
  $('ehGuide').hidden=$('ehControl').hidden=$('ehCoach').hidden=true
  $('ehAgain').hidden=$('ehStats').hidden=$('ehReport').hidden=false
  const {type,tpp,sc,ecv}=answer
  const rows=[['峰压 TPP',tpp,'daPa'],['静态声顺 SC',sc?.toFixed(2),'mL'],['等效耳道容积 ECV',ecv.toFixed(2),'mL']]
  $('ehStats').innerHTML='<strong>'+type+' 型 · '+names[type]+'</strong>'+rows.map(([label,val,unit])=>
    '<div><span>'+label+'</span><b>'+(val==null?'—':val+' <small>'+unit+'</small>')+'</b></div>').join('')
  panel.classList.add('report');renderControls();report(true)
 }
 function update(paint=true){
  const stamp=now(),before=model.stage,wasAligned=model.aligned
  if(!['idle','failed','done'].includes(before)){
   // Consume only the net horizontal motion since the last frame. Keep
   // fractions until they add up, so slow drags and touch still work.
   if(typeof owner==='number'){
    const dx=pointerX-lastX
    if(before!=='hold')lastX=pointerX
    else if(Math.abs(dx)>=.65){
     move(model,dx/scale)
     lastX=pointerX
    }
   }
   advance(model,stamp-previous)
   if(!wasAligned&&model.aligned)sound(4)
   if(before!==model.stage){
    if(model.stage==='done')complete()
    if(model.stage==='ready'){sound(5);audio.note(7,.22,.114)}
    if(model.stage==='hold')sound(2)
    if(model.stage==='leak')sound(0)
   }
   if(paint&&model.stage!=='done')renderControls()
  }
  previous=stamp
 }
 function down(id){
  if(hunt){game.follow();return}
  if(owner!==null)return
  update(false)
  if(model.stage==='done'){restart();return}
  if(model.stage!=='idle'&&model.stage!=='failed')return
  owner=id;method=id;selected=picker.value
  press(model);previous=now();sound(1);renderControls()
 }
 function up(id){
  if(hunt||owner!==id)return
  update(false);owner=null
  const before=model.stage
  release(model)
  if(model.stage!==before)sound(model.stage==='waiting'?3:0)
  renderControls()
 }
 function nudge(dx){
  if(hunt||owner===null||model.stage!=='hold')return
  const offset=model.target
  if(offset*dx<0)dx=-offset
  else if(model.aligned)return
  move(model,dx)
 }
 function tick(dt){
  if(hunt){
   const before=game.caught,joined=room.run(dt)
   if(!before&&game.caught){sound(4);audio.note(6,.14,.117)}
   if(game.caught)write('ehHunt','抓到啦！一起去坐垫上测耳朵')
   else if(game.dodging)write('ehHunt','嘿，躲开啦！再追一小段就抓到了')
   if(joined){audio.chime();testing()}
   return
  }
  update()
  const m=model
  room.draw(dt,m.depth,m.p,['press','hold','ready'].includes(m.stage)?m.error:0)
 }
 field.onpointerdown=e=>{
  if(e.button!==0||moveId!==null||e.target===$('ehTarget'))return
  moveId=e.pointerId;field.setPointerCapture(moveId);game.aimAt(e.clientX,e.clientY)
 }
 field.onpointermove=e=>{if(moveId===e.pointerId)game.aimAt(e.clientX,e.clientY)}
 field.onpointerup=field.onlostpointercapture=e=>{if(moveId===e.pointerId)moveId=null}
 $('ehTarget').onpointerdown=e=>{e.preventDefault();game.follow()}
 $('ehTarget').onclick=()=>game.follow()
 $('ehExit').onclick=exit
 $('ehNext').onclick=()=>{visitor++;open()}
 $('ehSwitch').onclick=()=>report(!tymp)
 picker.onchange=()=>picker.blur()
 $('ehAgain').onclick=restart
 protectHold($('ehCoach'))
 pad.onpointerdown=e=>{
  if(e.button!==0||owner!==null||!['idle','failed'].includes(model.stage))return
  e.preventDefault();pad.setPointerCapture(e.pointerId);lastX=pointerX=e.clientX;down(e.pointerId)
 }
 // Pointer events can arrive much faster than the display. Do not read
 // layout, draw a chart or change the DOM from this event handler.
 pad.onpointermove=e=>{if(owner===e.pointerId)pointerX=e.clientX}
 pad.onpointerup=e=>up(e.pointerId)
 pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===owner)cancel()}
 pad.onkeydown=e=>{if(e.code==='Enter'&&!e.repeat){e.preventDefault();down('enter')}}
 pad.onkeyup=e=>{if(e.code==='Enter')up('enter')}
 function key(k,pressed,repeat=false){
  if(hunt)game.key(k,pressed)
  else if(pressed&&!repeat&&owner!==null){
   if(k==='ArrowLeft'||k==='KeyA')nudge(-.55)
   if(k==='ArrowRight'||k==='KeyD')nudge(.55)
  }
 }
 return {actor:room.actor,open,resize,stop,down,up,cancel,tick,key}
}
