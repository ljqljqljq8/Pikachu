// Run after prepare-site.cjs. This test taps the compiled game in a 390x844
// mobile viewport. No hooks in the game, microphone access or real user storage.
const fs=require('fs'),assert=require('node:assert/strict'),{deps,bundle,root}=require('./build.cjs')
const pageBody=fs.readFileSync(require('path').join(root,'docs/index.html'),'utf8')
assert(pageBody===bundle(),'stale build')
async function main(){
const b=await deps('playwright').chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']})
try{
 const p=await b.newPage({...deps('playwright').devices['iPhone 13'],deviceScaleFactor:1,viewport:{width:390,height:844}})
 await p.addInitScript(()=>{
  const start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
  window.clips=[]
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer.duration>4){
    const rec={duration:this.buffer.duration,len:args[2],offset:args[1],peak:0,ended:false}
    clips.push(rec)
    this.addEventListener('ended',()=>rec.ended=true)
    const analyser=this.context.createAnalyser(),data=new Float32Array(4096)
    analyser.fftSize=4096
    connect.call(this,analyser)
    const timer=setInterval(()=>{
     analyser.getFloatTimeDomainData(data)
     for(const s of data)rec.peak=Math.max(Math.abs(s),rec.peak)
     if(rec.ended)clearInterval(timer)
    },60)
   }
   return start.apply(this,args)
  }
 })
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 p.setDefaultTimeout(11000)
 await p.route('https://localhost/**',r=>r.fulfill({contentType:'text/html',body:pageBody}))
 await p.goto('https://localhost/game')
 const tap=id=>p.locator('#'+id).tap(),wait=ms=>p.waitForTimeout(ms)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('bulba-park:meadow:1')))
 const sleepUntil=(fn,arg)=>p.waitForFunction(fn,arg)
 const touch=(x,y)=>p.touchscreen.tap(x,y)
 const visit=async()=>{await tap('album');await tap('visitRoses');await wait(2120)}
 await visit();await touch(359,425);await wait(1310)
 assert.deepEqual((await state()).ribbons,['whiteBow'])
 await visit();await touch(297,435);await wait(1300)
 assert.equal((await state()).wear,'redBow')
 await p.reload();await tap('album')
 await tap('dismiss');await tap('do-music')
 assert.equal(await p.locator('#nightHint').count(),0)
 const findWing=async()=>{
   assert.equal(await p.locator('#nightHint').count(),0)
   assert(!((await p.locator('body').innerText()).includes('夜蝶')))
   await touch(190,424)
   assert.equal(await p.locator('#mode').getAttribute('data-game'),'music')
   // Follow the small area of sky through which the left butterfly flies.
   for(let k=0;k<12;k++){
    await touch(72,[301,260,340][k%3])
    if((await p.locator('#mode').getAttribute('data-game'))==='night')return
   }
   throw Error('Unable to hit butterfly')
 }
 await tap('leave');await tap('day');await wait(800);await tap('do-music');await wait(650);await findWing()
 await sleepUntil(()=>window.clips.length)
 await sleepUntil(()=>clips[0].ended)
 let record=await p.evaluate(()=>clips[0]);console.log('music',record)
 assert(record.peak>.1&&record.len>=5&&record.len<=6)
 await tap('replayIntro');await sleepUntil(()=>clips.length===2)
 await tap('toConcert');await sleepUntil(()=>clips[1].ended)
 assert(await p.locator('#key0').isVisible())
 await tap('leave');await tap('day');await tap('sound');await tap('day')
 await tap('do-music');await wait(550);await findWing();await wait(480)
 assert.equal(await p.evaluate(()=>clips.length),2);await tap('replayIntro');await sleepUntil(()=>clips.length===3)
 await tap('leave');await sleepUntil(()=>clips[2].ended)
 console.log('Both bows, daytime music, night replay, interruption, mute and re-enable OK')
 await tap('do-ball')
 await sleepUntil(()=>document.querySelector('#catchHint').innerText.includes('差一点'))
 assert.equal(await p.locator('.catchCount').textContent(),'0 / 3')
 assert.equal((await state()).wear,'redBow')
 console.log('Miss does not get a crown')
 for(let i=1;i<=3;i++){
  await sleepUntil(()=>document.querySelector('#catchHint').innerText.includes('对准'))
  // Use visible pixels from the golden landing ring to position each tap.
  const shot=await p.screenshot({clip:{x:0,y:525,width:390,height:87}})
  const x=await p.evaluate(async encoded=>{
   const img=new Image()
   img.src='data:image/png;base64,'+encoded;await img.decode()
   const c=document.createElement('canvas');c.width=390;c.height=87
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
   const a=ctx.getImageData(0,0,390,87).data,x=[]
   for(let j=0;j<a.length;j+=4)if(a[j]>190&&a[j+1]>155&&a[j+2]<116&&a[j]>a[j+2]*2)x.push((j/4)%390)
   return (Math.min(...x)+Math.max(...x))/2
  },shot.toString('base64'))
  console.log('Gold target X',x)
  assert(Number.isFinite(x))
  await touch(x,566)
  await sleepUntil(n=>document.querySelector('.catchCount')?.innerText.startsWith(n),String(i))
  assert.equal((await state()).wear,'champion')
 }
 await tap('wearPrize')
 await tap('album')
 assert(await p.locator('[data-wear=champion]').isVisible())
 await p.locator('[data-wear=whiteBow]').tap()
 assert.equal((await state()).wear,'whiteBow')
 console.log('All three touch inputs caught the ball, crown and switching back to the bow OK')
 assert.deepEqual(errors,[])
}finally{await b.close()}}
main().catch(e=>{console.error(e);process.exitCode=1})
