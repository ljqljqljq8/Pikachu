// Mobile long-press regression. Add --webkit for a WebKit touch dispatch check.
const {deps,bundle,root}=require('./build.cjs')
const {chromium,webkit,devices}=deps('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const html=bundle()
if(process.argv.includes('--built'))assert(fs.readFileSync(path.join(root,'docs','index.html'),'utf8')===html)
async function test(engine){
 const browser=await engine.launch(engine===webkit?{}:{
  executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--enable-unsafe-swiftshader']
 })
 try{
  const p=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(18000)
  await p.route('https://localhost/**',route=>route.fulfill({contentType:'text/html',body:html}))
  await p.goto('https://localhost/park#earhouse')
  const el=id=>p.locator('#'+id),tap=id=>el(id).tap()
  const stage=name=>p.locator('#ehConsole[data-stage="'+name+'"]').waitFor()
  await el('ehTarget').waitFor()
  await p.keyboard.press('Space')
  await stage('idle')
  await el('ehType').selectOption('B')
  const guarded=async selector=>{
   const result=await p.locator(selector).first().evaluate(n=>{
    const style=getComputedStyle(n)
    return [style.webkitUserSelect||style.userSelect,...['contextmenu','selectstart','dragstart'].map(type=>
     !n.dispatchEvent(new Event(type,{bubbles:true,cancelable:true})))]
   })
   assert.deepEqual(result,['none',true,true,true],selector)
  }
  for(const selector of ['#ehSteps b','#ehLive','#ehTrack','#ehBud svg path'])await guarded(selector)
  await p.evaluate(()=>{
   window.holds=[]
   document.addEventListener('touchstart',e=>{
    if(e.target.closest('.hold-surface'))holds.push({blocked:e.defaultPrevented,real:e.isTrusted})
   },{passive:true})
  })
  if(engine===webkit){
   // WebKit supports native taps here, but its iOS text loupe is OS UI.
   await tap('ehBud')
   await stage('failed')
  }else{
   const cdp=await p.context().newCDPSession(p)
   async function contact(id){
    const r=await el(id).boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
    const send=(type,dx=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]})
    await send('touchStart')
    return {move:dx=>send('touchMove',dx),end:()=>send('touchEnd')}
   }
   const hold=await contact('ehBud')
   await stage('hold')
   await p.waitForFunction(()=>Math.abs(+document.querySelector('#ehBud').dataset.offset)>28)
   const dir=-Math.sign(Number(await el('ehBud').getAttribute('data-offset')))
   await hold.move(dir*48)
   await p.waitForFunction(s=>s*Number(document.querySelector('#ehBud').dataset.offset)>23,dir)
   await hold.move(dir*10)
   await stage('ready')
   assert.equal(await el('ehBud').getAttribute('aria-pressed'),'true')
   assert(await p.evaluate(()=>getSelection().isCollapsed))
   await hold.end();await stage('waiting');await stage('done')
   assert.match(await el('ehStats').innerText(),/B 型/)
   await tap('ehExit');await tap('ice')
   await el('lever').waitFor()
   await guarded('#lever strong')
   const lever=await contact('lever')
   await p.waitForTimeout(1030);await lever.end()
   await p.waitForFunction(()=>document.querySelector('#layers').textContent.startsWith('1 /'))
   await tap('outShop');await tap('bed');await tap('brStart')
   await el('brStick').waitFor();await guarded('#brStick i')
   const stick=await contact('brStick')
   await p.waitForTimeout(760);await stick.move(26);await p.waitForTimeout(120)
   assert(await el('brStick').locator('i').evaluate(i=>!!i.style.transform))
   await stick.end();await tap('brExit');await tap('do-ball')
   await guarded('#goLeft');await guarded('#goRight')
   const right=await contact('goRight')
   await p.waitForTimeout(720);await right.end();await tap('leave')
  }
  const touches=await p.evaluate(()=>holds)
  assert(touches.length>=(engine===webkit?1:4))
  assert(touches.every(t=>t.blocked&&t.real))
  assert.deepEqual(errors,[])
  console.log(engine.name(),'hold checks passed, protected touch starts:',touches.length)
 }finally{await browser.close()}
}
async function main(){
 await test(chromium)
 if(process.argv.includes('--webkit'))await test(webkit)
}
main().catch(e=>{console.error(e);process.exitCode=1})
