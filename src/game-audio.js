import intro from './assets/night-intro.mp3'
import {fireworkSounds} from './firework-sound.js'

// On iPhones Web Audio effects can be routed as ringer sounds. Request the
// media route for game playback, and release it on mute or when leaving.
function iphoneOutput(){
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 let session,previous,carrier,idle
 function pause(){
  clearTimeout(idle);idle=0
  carrier?.pause()
  if(session){
   try{session.type=previous}catch{}
   session=null
  }
 }
 function play(){
  if(!ios||session)return
  try{
   const api=navigator.audioSession
   if(api){
    previous=api.type
    api.type='playback'
    if(api.type==='playback'){session=api;return}
   }
  }catch{}
  // Older iOS WebViews need a media element while effects play. Use one
  // second of unsigned PCM silence, locally, only for a short active burst.
  try{
   if(!carrier){
    const wav=new Uint8Array(8044).fill(128)
    wav.set([82,73,70,70,100,31,0,0,87,65,86,69,102,109,116,32,16,0,0,0,
     1,0,1,0,64,31,0,0,64,31,0,0,1,0,8,0,100,97,116,97,64,31,0,0])
    carrier=new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode(...wav)))
    carrier.loop=true
   }
   if(carrier.paused)carrier.play()?.catch(()=>{})
   clearTimeout(idle)
   idle=setTimeout(pause,2400)
  }catch{}
 }
 return {play,pause,retry(){if(carrier?.paused&&idle)play()}}
}

export function sounds(enabled,changed){
 let ctx=null,on=enabled,track=0,queued=[],pageAway=false,welcomed=false
 const output=iphoneOutput(),voices=new Set()
 let decoded,clip,request=0
 function stopIntro(){
  request++
  if(clip){
   clip.source.onended=null
   clip.source.stop()
   clip.source.disconnect()
   clearInterval(clip.keepAlive)
   clip=null
  }
 }
 async function playIntro(){
  stopIntro()
  unlock()
  if(!ctx||!on)return false
  for(const osc of voices)osc.stop()
  const id=request,device=ctx
  // A cached buffer can resolve before a muted iPhone context wakes up.
  // Give the resume started by this tap a bounded window to settle.
  if(!ready()){
   await new Promise(resolve=>{
    const done=()=>{
     clearTimeout(timeout)
     device.removeEventListener('statechange',check)
     resolve()
    }
    const check=()=>{if(ready()||id!==request)done()}
    const timeout=setTimeout(done,1300)
    device.addEventListener('statechange',check)
    check()
   })
  }
  if(id!==request||!ready())return false
  try{
   decoded??=device.decodeAudioData(intro.slice().buffer)
   const buffer=await decoded
   if(id!==request||!ready()||ctx!==device)return false
   const source=device.createBufferSource(),level=device.createGain(),start=device.currentTime
   // Start after the MP3 bit reservoir has filled, then fade before the cheers.
   const duration=Math.min(5.15,buffer.duration-.08)
   source.buffer=buffer
   level.gain.setValueAtTime(0,start)
   level.gain.linearRampToValueAtTime(.6,start+.12)
   level.gain.setValueAtTime(.6,start+duration-.34)
   level.gain.linearRampToValueAtTime(0,start+duration)
   source.connect(level);level.connect(device.destination)
   source.onended=()=>{if(clip?.source===source)stopIntro()}
   source.start(start,.064,duration)
   output.play()
   clip={source,start,duration,keepAlive:setInterval(()=>{if(ready())output.play()},1500)}
   return true
  }catch{
   decoded=null
   return false
  }
 }
 const visible=()=>!pageAway&&!document.hidden
 const ready=()=>on&&visible()&&ctx?.state==='running'
 const fireworks=fireworkSounds(()=>{
  if(!ready())return null
  output.play()
  return ctx
 })
 const notes=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5]
 function sync(){
  if(ready()&&queued.length){
   const now=performance.now()
   for(const cue of queued.splice(0))if(now-cue.at<750)tone(...cue.args)
  }
  changed()
 }
 function unlock(){
  if(!on||!visible())return
  if(ready()){output.retry();return}
  output.play()
  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    ctx.onstatechange=sync
   }
   // An earlier resume may still be pending. Retry synchronously inside
   // the next gesture, including when WebKit reports "interrupted".
   if(ctx.state!=='running')ctx.resume().then(sync,sync)
   const pulse=ctx.createBufferSource()
   pulse.buffer=ctx.createBuffer(1,1,ctx.sampleRate)
   pulse.connect(ctx.destination);pulse.start()
  }catch{}
  sync()
 }
 function pause(){
  if(!on)stopIntro()
  queued.length=0
  for(const osc of voices)osc.stop()
  voices.clear()
  fireworks.stop()
  if(ctx&&ctx.state!=='closed')ctx.suspend().then(()=>{
   if(on&&visible()&&!ready())unlock()
  },()=>{})
  output.pause()
  changed()
 }
 function restore(){
  if(!visible())pause()
  else if(ctx&&on){
   if(ready()){output.play();sync()}
   else unlock()
  }
 }
 // A touch is a qualifying interaction on release. Keep the sound button
 // out of these handlers so a first tap there enables sound exactly once.
 function gesture(e){
  if(e.target.closest?.('#sound')||e.repeat)return
  if(e.type==='pointerdown'&&e.pointerType!=='mouse')return
  unlock()
  if(on&&!welcomed&&(e.type==='touchend'||e.pointerType==='touch')){
   welcomed=true
   // Confirm the first tap unless the game already supplied its own sound.
   setTimeout(()=>{if(ready()&&!voices.size&&!queued.length)note(3,.22,0,.07)},100)
  }
 }
 for(const type of ['pointerdown','pointerup','touchend','click','keydown']){
  document.addEventListener(type,gesture,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',restore)
 document.addEventListener('WeixinJSBridgeReady',()=>{if(ctx&&!ready())unlock()})
 window.addEventListener('pagehide',()=>{pageAway=true;pause()})
 window.addEventListener('pageshow',()=>{pageAway=false;restore()})
 function note(n,len=.24,offset=0,vol=.11,octave=1){
  if(!on||!visible())return
  const args=[n,len,offset,vol,octave]
  if(ready())tone(...args)
  else{
   // Protect the first tap while the device wakes, never replay an old song.
   if(queued.length>=6)queued.shift()
   queued.push({at:performance.now(),args})
  }
 }
 function tone(n,len,offset,vol,octave){
  output.play()
  const t=ctx.currentTime+offset
  for(let k of [1,2.002]){
   const osc=ctx.createOscillator(),g=ctx.createGain()
   osc.frequency.value=notes[n%8]*octave*k
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k===1?vol:vol*.19,t+.013)
   g.gain.exponentialRampToValueAtTime(.0001,t+len+.04)
   voices.add(osc)
   osc.onended=()=>{voices.delete(osc);osc.disconnect();g.disconnect()}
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
 return {
  unlock,note,chime,song,fireworks,playIntro,stopIntro,
  get introProgress(){return clip?Math.min(1,(ctx.currentTime-clip.start)/clip.duration):1},
  stop(){clearInterval(track);stopIntro()},
  get active(){return on},
  get ready(){return ready()},
  set(value){
   on=value
   welcomed=true
   if(on)unlock()
   else pause()
  }
 }
}
