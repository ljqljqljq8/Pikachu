import {T,V,clamp,rnd,lerp} from './art.js'
import {catchBall} from './catch-ball.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
export function challenges(ctx){
 const {hero,actors,fx,audio,progress,save,earn,home,pose,show,photo}=ctx
 const score=$('score'),controls=$('controls'),panel=$('mode')
 const match=catchBall(ctx,ctx.scene)
 let recital=0,playing=false,starting=false
 let mode='',elapsed=0,hits=0,items=[],next=0,step=0,sequence=[],listen=0,flash=0,wait=0,holding=false,gameover=false
 const labels={ball:'接皮球',fruit:'接树果',bubbles:'戳泡泡',music:'音乐记忆',party:'派对时间',camera:'拍照'}
 function chip(label,fn,id='',primary=false){
  const b=document.createElement('button');controls.append(b);b.className='pill'+(primary?' primary':'');b.innerHTML=label;b.id=id;b.onclick=fn;return b
 }
 function leave(){
  if(!mode)return
  if(mode==='ball')match.stop()
  recital++;playing=starting=false;delete panel.dataset.game
  score.hidden=false
  mode='';gameover=false;items=[];audio.stop()
  for(const a of actors){a.outfit=null;a.until=0}
  for(const m of [...fx.fruits,...fx.rising])m.visible=false
  $('hud').hidden=false;$('mode').hidden=true;controls.replaceChildren()
  if(holding){hero.target=null;holding=false}
  hero.speed=0
 }
 function finish(){
  const type=mode,n=hits,goal=type==='music'?4:type==='fruit'?8:10
  const ok=n>=goal
  const msg=type==='music'?'跟对了 '+n+' 轮':type==='fruit'?'接住了 '+n+' 颗树果':'戳破了 '+n+' 个泡泡'
  leave()
  if(type==='fruit')home()
  progress.best[type]=Math.max(progress.best[type]||0,n)
  if(ok){earn(type,5);audio.chime()}else save()
  show(ok?'挑战成功！':'再来一次吧', '<div id="resultArt">'+icon(ok?'star':type)+'</div><p>'+msg+(ok?'，亲密度 +5':'')+'</p><p class="hint">目标 '+goal+'　·　最好成绩 '+progress.best[type]+'</p><div class="row"><button class="pill" id="exitRound">回草地</button><button class="pill primary" id="retry">再玩一次</button></div>')
  $('exitRound').onclick=()=>$('info').close()
  $('retry').onclick=()=>{$('info').close();begin(type)}
 }
 function begin(type){
  leave()
  if(type!=='camera')home()
  ctx.cancel()
  panel.dataset.game=mode=type;elapsed=0;hits=0;next=0;items=[];step=0;wait=0;listen=0;holding=false;gameover=false
  $('hud').hidden=true;$('mode').hidden=false;$('message').classList.remove('on')
  score.innerHTML=icon(type)+labels[type]
  if(type==='ball')match.start(chip,leave)
  if(type==='party'){
   earn('party',3);audio.song()
   for(const a of actors)a.outfit='party'
   score.textContent='派对时间　·　点妙蛙种子一起跳！'
   chip(icon('camera')+' 拍合照',photo,'snap');chip('结束派对',leave,'stopParty',true)
  }
  if(type==='camera'){
   score.textContent='拖动旋转，滚轮或双指缩放'
   chip('换表情',pose,'pose');chip(icon('camera')+' 拍照',photo,'snap',true);chip('回正',home,'centre')
  }
  if(type==='music'){
   sequence=[Math.floor(rnd(0,4)),Math.floor(rnd(0,4)),Math.floor(rnd(0,4))]
   keyboard()
  }
  if(type==='fruit'){
   holding=true
   score.textContent='左右移动，接住 8 颗树果'
   chip('用鼠标、触屏或方向键移动',()=>{},'guide').style.pointerEvents='none'
   $('guide').disabled=true
  }
  if(type==='bubbles')score.textContent='20 秒内戳破 10 个泡泡'
 }
 function keyboard(){
  recital++;audio.stopIntro();playing=starting=false
  panel.dataset.game=mode='music';controls.replaceChildren()
  hero.outfit='dj'
  ;['Do','Re','Mi','Sol'].forEach((label,i)=>{
   const b=chip(label,()=>press(i),'key'+i)
   b.className='key';b.style.background=['#ffaaa2','#ffdb68','#86e4b2','#90d4ff'][i]
  })
  score.hidden=false
  wait=flash=0;gameover=false
  playSequence()
 }
 async function perform(){
  if(starting||mode!=='night')return
  const id=++recital,b=$('replayIntro')
  b.disabled=starting=true;b.hidden=true
  $('toConcert').hidden=true
  const ok=await audio.playIntro()
  if(id!==recital)return
  starting=false;playing=ok
  b.textContent='点击播放'
  b.disabled=b.hidden=ok
  $('toConcert').hidden=ok
 }
 function nightShow(){
  if(mode!=='music'||hits===4)return
  panel.dataset.game=mode='night'
  controls.replaceChildren()
  score.hidden=true
  chip('返回音乐会',keyboard,'toConcert')
  chip('播放前奏',()=>{
   if(!audio.active){audio.set(true);progress.sound=true;save()}
   perform()
  },'replayIntro',true)
  for(const a of actors)a.emote('happy',.64,ctx.time(),true)
  if(audio.active){
   const id=++recital
   $('replayIntro').hidden=$('toConcert').hidden=true
   // Let the meadow turn dark before the first notes arrive.
   setTimeout(()=>{if(recital===id&&mode==='night')perform()},460)
  }else $('replayIntro').textContent='开启声音'
 }
 function playSequence(){
  listen=1;step=0;next=elapsed+.89
  score.textContent='第 '+(hits+1)+' 轮　·　记住亮起的顺序'
 }
 function light(i){
  audio.note(i,.4)
  for(let b of controls.children)b.classList.remove('lit')
  $('key'+i).classList.add('lit');flash=elapsed+.383
  const a=actors[[1,0,2,0][i]];a.emote('happy',.51,ctx.time(),true)
  fx.pop(a.root.position.clone().add(V(0,2.1,0)),'note',43,.73,25,-65)
 }
 function press(i){
  if(mode!=='music'||listen||wait||gameover)return
  light(i)
  if(sequence[step]!==i){
   gameover=true;score.textContent='差一点！这一步是 '+['Do','Re','Mi','Sol'][sequence[step]];wait=elapsed+1.22;return
  }
  if(++step===sequence.length){
   hits++;wait=elapsed+1;score.textContent='全对啦！';gameover=hits>=4
  }else score.textContent='轮到你了　'+step+' / '+sequence.length
 }
 function tap(x,y){
  if(mode==='music'&&ctx.wings.hit(x,y)){nightShow();return true}
  if(mode!=='bubbles')return false
  let best=-1,dist=Infinity
  items.forEach((o,i)=>{
   const p=fx.project(o.m.position),d=Math.hypot(x-p.x,y-p.y)
   if(d<Math.max(28,o.pixelRadius*1.1)&&d<dist){best=i;dist=d}
  })
  if(best!==-1){
   const {m}=items.splice(best,1)[0];m.visible=false
   hits++;audio.note(3+hits%4,.134);fx.pop(m.position,'star',37,.53,0,-59)
   hero.emote('wink',.4,ctx.time(),hits%3===0)
  }
  return true
 }
 function range(){return Math.min(4.26,ctx.widthAtHero()*.77)}
 function steer(x){
  if(mode==='ball')match.steer(x)
  if(mode==='fruit'&&holding)hero.target=V(clamp(2*x/innerWidth-1,-1,1)*range()/.83,0,0)
 }
 function spawn(){
  const bubble=mode==='bubbles',m=(bubble?fx.rising:fx.fruits).find(o=>!o.visible)
  if(!m)return
  m.visible=true
  if(bubble){
   const radius=clamp(Math.min(innerWidth,innerHeight)*rnd(.038,.066),25,59)
   const x=rnd(.12,.88)
   items.push({m,start:elapsed,life:rnd(4.1,6.3),pixelRadius:radius,x})
  }else{
   const x=rnd(-range(),range())
   m.position.set(x,4.28,.65);m.scale.setScalar(1.25)
   items.push({m,start:elapsed,x,life:rnd(2.12,2.57)})
  }
 }
 function tick(dt,camera){
  if(!mode)return
  elapsed+=dt
  if(mode==='ball'){match.tick(dt,camera);return}
  if(mode==='night'&&playing){
   if(audio.introProgress>=1){
    playing=false
    $('toConcert').hidden=$('replayIntro').hidden=$('replayIntro').disabled=false
    $('replayIntro').textContent='再听一次'
    hero.emote('love',1.7,ctx.time(),true);fx.hearts(hero)
   }
  }
  if(mode==='music'){
   if(flash&&elapsed>flash){for(let b of controls.children)b.classList.remove('lit');flash=0}
   if(wait&&elapsed>=wait){
    wait=0
    if(gameover){finish();return}
    sequence.push(Math.floor(rnd(0,4)));playSequence()
   }
   if(listen&&elapsed>=next){
    if(step===sequence.length){listen=0;step=0;score.textContent='轮到你了　0 / '+sequence.length}
    else{light(sequence[step++]);next=elapsed+.69}
   }
  }
  if(mode==='bubbles'||mode==='fruit'){
   const bubble=mode==='bubbles',duration=bubble?20:24
   if(elapsed>=duration+.75){finish();return}
   if(elapsed>=next){next=elapsed+(bubble?.49:1.024);spawn()}
   if(elapsed>1.25)score.textContent=(bubble?'泡泡 ':'树果 ')+hits+' / '+(bubble?10:8)+'　·　'+Math.min(duration,Math.ceil(duration+.75-elapsed))+' 秒'
   const h=hero.root.position
   items=items.filter(o=>{
    const f=(elapsed-o.start)/o.life,m=o.m
    if(f>=1){m.visible=false;return false}
    if(bubble){
     const p=V((o.x+.058*Math.sin(f*6+o.start)) * 2-1,-1.19+f*2.33,.5).unproject(camera)
     const dist=5.9
     m.position.copy(p.sub(camera.position).normalize().multiplyScalar(dist).add(camera.position))
     m.scale.setScalar(o.pixelRadius*4*dist*Math.tan(camera.fov*Math.PI/360)/innerHeight)
    }else{
     m.position.y=4.28*(1-f*f);m.rotation.z=.22*Math.cos(4*elapsed)
     if(m.position.y<2.23&&m.position.y>.24&&Math.abs(o.x-h.x)<.91){
      hits++;progress.fruit++;save();m.visible=false;audio.note(1+hits%5)
      hero.emote('happy',.38,ctx.time());fx.pop(m.position,'love',36,.76,10,-90)
      return false
     }
    }
    return true
   })
  }
 }
 return {begin,leave,steer,tap,tick,press,blur:match.blur,afterPose(dt){if(mode==='ball')match.afterPose(dt)},get playing(){return playing},get mode(){return mode},get free(){return !mode||mode==='camera'||mode==='party'}}
}
