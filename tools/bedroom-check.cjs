const {root,bundle,dest,deps}=require('./build.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const name=process.argv[2]||'room-'+Date.now(),built=process.argv.includes('--built')
async function desktopEntry(browser,html){
 const p=await browser.newPage({viewport:{width:1664,height:922},deviceScaleFactor:1.5})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(15000)
 try{
  await p.route('https://localhost/**',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.addInitScript(()=>{
   localStorage.setItem('bulba-park:meadow:1',JSON.stringify({wear:'champion',stamps:['ball'],look:[0,0,0,0,0]}))
   // Width-only text metrics and limited backing stores used to abort entry.
   const canvas=HTMLCanvasElement.prototype,context=canvas.getContext
   const pen=CanvasRenderingContext2D.prototype,measure=pen.measureText
   canvas.getContext=function(type,...args){
    if(type==='2d'&&this.width>=1500&&this.height>=768)return null
    return context.call(this,type,...args)
   }
   pen.measureText=function(str){return {width:measure.call(this,str).width}}
  })
  await p.goto('https://localhost/park')
  const click=id=>p.locator('#'+id).click()
  const ready=async()=>{
   await p.locator('#bedroom[data-phase="idle"] #brStart').waitFor()
   assert.equal(await p.locator('#brStart').textContent(),'清洁房间')
   await click('brStart')
   await p.locator('#bedroom[data-phase="playing"] #brStick').waitFor()
   await click('brExit')
   await p.locator('#bed').waitFor()
  }
  await click('bed');await ready()
  // Interrupt control setup on re-entry, then retry without a reload.
  await p.evaluate(()=>{
   const find=document.getElementById
   document.getElementById=function(id){
    if(id==='brStart'){
     document.getElementById=find
     throw new Error('Simulated interruption')
    }
    return find.call(this,id)
   }
  })
  await click('bed')
  await p.locator('#message.on').waitFor()
  assert.equal(await p.locator('#bedroom').isVisible(),false)
  await click('bed');await ready()
  await p.goto('https://localhost/direct#bedroom');await ready()
  assert.deepEqual(errors,[])
  console.log('Desktop entry, retry and direct link passed')
 }finally{await p.close()}
}
async function main(){
 const browser=await deps('playwright').chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 try{
  const p=await browser.newPage({viewport:{width:1180,height:740},hasTouch:true})
  const errors=[]
  // Inspect the game's own Web Audio output only. No microphone or system audio.
  await p.addInitScript(()=>{
   const meter=window.burstMeter={played:[],active:0,peak:0}
   const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
   AudioBufferSourceNode.prototype.start=function(...args){
    meter.played.push(this.buffer.duration)
    meter.active++
    this.addEventListener('ended',()=>meter.active--,{once:true})
    return start.apply(this,args)
   }
   AudioNode.prototype.connect=function(output,...rest){
    if(output===this.context.destination&&this instanceof StereoPannerNode){
     const meterNode=this.context.createAnalyser()
     meterNode.fftSize=2048
     const data=new Float32Array(meterNode.fftSize)
     connect.call(this,meterNode)
     let frames=0
     function sample(){
      meterNode.getFloatTimeDomainData(data)
      for(const value of data)meter.peak=Math.max(meter.peak,Math.abs(value))
      if(++frames<75)requestAnimationFrame(sample)
     }
     requestAnimationFrame(sample)
    }
    return connect.call(this,output,...rest)
   }
  })
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  const html=bundle()
  if(built)assert(html===fs.readFileSync(dest,'utf8'))
  else await p.route('http://localhost/park',r=>r.fulfill({contentType:'text/html',body:html}))
  p.setDefaultTimeout(13000)
  const snap=async label=>{
   await p.waitForTimeout(236)
   const data=await p.screenshot()
   fs.writeFileSync(path.join(root,'checks',name+'-'+label+'.png'),data,{flag:'wx'})
   console.log('saved',label)
  }
  const size=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(359)}
  const click=id=>p.locator('#'+id).click()
  const phase=()=>p.locator('#bedroom').getAttribute('data-phase')
  const score=()=>p.locator('#brScore').textContent()
  await p.goto(built?pathToFileURL(dest).href:'http://localhost/park')
  await p.locator('#bed').waitFor()
  await snap('park');await click('bed')
  assert.equal(await phase(),'idle')
  await snap('room')
  await click('brStart')
  await p.waitForTimeout(1330)
  await snap('run')
  assert.match(await score(),/0 \/ 5/)
  assert.equal(await phase(),'playing')
  // Move through the playfield with keyboard input only. Sweep left and right
  // across the rug, then around the edges, until the five moving targets are hit.
  const progress=await p.evaluate(async()=>{
   const fired=[],tick=()=>new Promise(requestAnimationFrame)
   const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))
   const play=()=>document.querySelector('#bedroom').dataset.phase==='playing'
   const steps=[['KeyS',.85],['ArrowLeft',1.47],['ArrowUp',.415],['ArrowRight',2.75],['ArrowUp',.63],
    ['KeyA',1.26],['KeyW',.47],['KeyS',.94],['ArrowLeft',1.74],['KeyS',.64],['ArrowRight',2.713],['ArrowUp',.794],
    ['ArrowLeft',2.68],['ArrowDown',.405],['ArrowRight',1.334],['ArrowUp',.81],['ArrowLeft',.65],['ArrowDown',1.3]]
   let now=await tick()
   for(let i=0;i<steps.length*3&&play();i++){
    const [code,len]=steps[i%steps.length]
    key('keydown',code)
    let elapsed=0
    while(elapsed<len&&play()){
     const stamp=await tick()
     elapsed+=Math.min(.08,(stamp-now)/1000);now=stamp
    }
    key('keyup',code)
    const current=document.querySelector('#brScore b').textContent
    if(fired.at(-1)!==current)fired.push(current)
   }
   return fired
  })
  console.log('progress',progress)
  assert.equal(await phase(),'won')
  assert.match(await score(),/5 \/ 5/)
  assert.equal(await p.locator('#brWin').textContent(),'蛙蛙是第一名！！')
  await p.waitForTimeout(2500);await snap('fireworks')
  const meter=await p.evaluate(()=>window.burstMeter)
  console.log('Fireworks audio',meter)
  assert(meter.played.includes(.49)&&meter.played.includes(1.14))
  assert(meter.peak>.002&&meter.peak<1)
  await size(390,844);await snap('portrait-win')
  await p.locator('#brStart').tap();await p.waitForTimeout(1100)
  assert.equal(await p.evaluate(()=>window.burstMeter.active),0)
  assert.equal(await p.locator('#brWin').isVisible(),false)
  assert.match(await score(),/0 \/ 5/)
  const touch=await p.context().newCDPSession(p)
  const stick=await p.locator('#brStick').boundingBox()
  const drag=async(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:stick.x+stick.width*x,y:stick.y+stick.height*y}]})
  await drag('touchStart',.5,.5);await drag('touchMove',.894,.44);await p.waitForTimeout(439)
  await snap('joystick');await drag('touchEnd')
  await p.keyboard.press('Escape');await p.locator('#hud').waitFor()
  await p.locator('#bed').tap();await snap('portrait')
  await size(844,390);await snap('landscape')
  await click('brExit');await click('album')
  assert.match(await p.locator('#infoTitle').textContent(),/1 \/ 12/)
  assert.equal(await p.locator('.stamp:not(.locked)').textContent(),'清洁房间')
  await click('dismiss');await click('ear');await click('ehExit');await click('ice');await click('outShop')
  assert.deepEqual(errors,[])
  await p.close()
  await desktopEntry(browser,html)
  console.log('Bedroom checks passed')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
