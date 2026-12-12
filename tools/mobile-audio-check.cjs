// Mobile touch and audio tests. Use --built to check both distributable files,
// --webkit for the additional WebKit event-order / interruption simulation.
const {root,bundle,dest,deps}=require('./build.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,webkit,devices}=deps('playwright')
const html=bundle()
if(process.argv.includes('--built')){
 assert(fs.readFileSync(dest,'utf8')===html,'offline HTML differs from source')
 assert(fs.readFileSync(path.join(root,'docs/index.html'),'utf8')===html,'site differs from source')
}

async function open(browser,init,wechat=false){
 const iphone=devices['iPhone 13']
 const p=await browser.newPage({...iphone,deviceScaleFactor:1,
  userAgent:iphone.userAgent+(wechat?' MicroMessenger/8.0':'')})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(15000)
 await p.addInitScript(init)
 await p.route('https://localhost/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}))
 await p.goto('https://localhost/park')
 const state=async status=>p.locator('#sound[data-status="'+status+'"]').waitFor({state:'attached'})
 await state('waiting')
 return {p,state,tap:id=>p.locator('#'+id).tap(),finish:async()=>{await p.close();assert.deepEqual(errors,[])}}
}

// A real Web Audio analyser connected in parallel to the game's destination.
// Read game samples only, without using the microphone or the system mixer.
function meter(){
 const connect=AudioNode.prototype.connect
 const m=window.meter={tones:0,peak:0,contexts:0}
 // Route this test through the legacy iPhone media-element path.
 Object.defineProperty(navigator,'audioSession',{value:undefined})
 const play=HTMLMediaElement.prototype.play
 HTMLMediaElement.prototype.play=function(...args){
  m.media=this
  this.addEventListener('playing',()=>m.played=true,{once:true})
  return play.apply(this,args)
 }
 AudioNode.prototype.connect=function(out,...args){
  if(out===this.context.destination&&this instanceof GainNode){
   m.tones++
   if(m.ctx!==this.context){
    m.contexts++
    m.ctx=this.context
    m.analyser=this.context.createAnalyser()
    m.analyser.fftSize=32768
   }
   connect.call(this,m.analyser)
  }
  return connect.call(this,out,...args)
 }
 const data=new Float32Array(32768)
 setInterval(()=>{
  if(!m.analyser)return
  m.analyser.getFloatTimeDomainData(data)
  for(const v of data)m.peak=Math.max(m.peak,Math.abs(v))
 },80)
}
async function chromiumChecks(browser){
 const {p,state,tap,finish}=await open(browser,meter)
 const tones=()=>p.evaluate(()=>meter.tones)
 const heard=()=>p.waitForFunction(()=>meter.ctx?.state==='running'&&meter.peak>.002)
 await tap('do-pet')
 await state('playing');await heard()
 await p.waitForFunction(()=>meter.played)
 assert.equal(await p.evaluate(()=>meter.media.duration),1)
 await p.waitForFunction(()=>meter.media.paused)
 console.log('Legacy media route started and released after effects')
 console.log('First pet tap, measured peak',await p.evaluate(()=>meter.peak))
 await tap('day');await p.waitForFunction(()=>!meter.media.paused)
 await tap('sound');await state('muted')
 assert(await p.evaluate(()=>meter.media.paused))
 const stopped=await tones()
 await tap('day')
 assert.equal(await tones(),stopped)
 await p.reload();await state('muted')
 await tap('do-pet');assert.equal(await tones(),0)
 await tap('sound');await state('playing');await heard()
 console.log('Restored mute, then enabled with a tap, peak',await p.evaluate(()=>meter.peak))
 await p.evaluate(()=>meter.ctx.suspend())
 await state('waiting')
 await tap('day');await state('playing')
 await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
 await p.waitForFunction(()=>meter.ctx.state==='suspended')
 await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
 await state('playing')
 const count=await tones()
 await tap('do-party')
 await p.waitForFunction(n=>meter.tones>n+10,count)
 await tap('stopParty')
 assert.equal(await p.evaluate(()=>meter.contexts),1)
 console.log('Page return, suspended audio, party and single context OK')
 await p.reload();await state('waiting')
 await tap('sound');await state('playing');await heard()
 assert.equal(await tones(),6)
 await finish()
}

// Playwright's Windows WebKit build lacks Web Audio. Exercise the actual
// touch dispatch and game with a strict, controllable substitute for iOS.
function strictSession(){
 const s=window.sim={calls:[],tones:0,contexts:0,mode:'touchend'}
 Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}})
 // Read the dispatching native event synchronously. A microtask runs
 // between capture listeners in WebKit and would clear an event marker.
 Object.defineProperty(s,'event',{get:()=>window.event?.type})
 const node=()=>({connect(){},disconnect(){},start(){},stop(){}})
 window.AudioContext=class{
  constructor(){s.contexts++;s.ctx=this;this.state='suspended';this.currentTime=0;this.sampleRate=44100}
  resume(){
   s.calls.push(s.event||'return')
   if(s.mode==='touchend'&&s.event==='pointerup')return new Promise(()=>{})
   if(s.mode!=='allow'&&s.event!==s.mode)return Promise.reject(new Error('requires gesture'))
   this.state='running';this.onstatechange();return Promise.resolve()
  }
  suspend(){this.state='suspended';this.onstatechange();return Promise.resolve()}
  createOscillator(){return {...node(),frequency:{},start(){s.tones++}}}
  createGain(){return {...node(),gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}}}
  createBufferSource(){return node()}
  createBuffer(){return {}}
 }
}
async function sessionChecks(browser){
 const {p,state,tap,finish}=await open(browser,strictSession,true)
 await tap('do-pet');await state('playing')
 const results=await p.evaluate(()=>[sim.calls,sim.tones,navigator.audioSession.type])
 console.log('Delayed activation after touch',results)
 assert(results[0].includes('touchend'));assert(results[1]>=6);assert.equal(results[2],'playback')
 await p.evaluate(()=>{
  sim.mode='deny';sim.ctx.state='interrupted';sim.ctx.onstatechange()
 })
 await state('waiting')
 await tap('sound');await state('waiting')
 await p.waitForTimeout(1050)
 assert.match(await p.locator('#message').textContent(),/再点/)
 const old=await p.evaluate(()=>sim.tones)
 await p.evaluate(()=>sim.mode='click')
 await tap('sound');await state('playing')
 assert.equal(await p.evaluate(()=>sim.tones),old+6,'no stale chimes after retry')
 await p.evaluate(()=>{
  Object.defineProperty(document,'hidden',{value:true,configurable:true})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 assert.equal(await p.evaluate(()=>navigator.audioSession.type),'auto')
 await p.evaluate(()=>{
  sim.mode='allow';Object.defineProperty(document,'hidden',{value:false})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await state('playing')
 await tap('sound');await state('muted')
 await p.evaluate(()=>{window.dispatchEvent(new Event('pageshow'));document.dispatchEvent(new Event('WeixinJSBridgeReady'))})
 await tap('day')
 assert.deepEqual(await p.evaluate(()=>[sim.contexts,sim.ctx.state,navigator.audioSession.type]),[1,'suspended','auto'])
 console.log('Interrupted, blocked, retry, hidden and persistent mute OK')
 await finish()
}

async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']})
 try{
  await chromiumChecks(browser)
  if(!process.argv.includes('--webkit'))await sessionChecks(browser)
 }finally{await browser.close()}
 if(process.argv.includes('--webkit')){
  const wk=await webkit.launch()
  try{await sessionChecks(wk)}finally{await wk.close()}
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
