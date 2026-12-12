const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {bundle,dest,deps,root}=require('./build.cjs')
const prefix=process.argv[2],built=process.argv.includes('--built'),quick=process.argv.includes('--quick')
assert.match(prefix,/^[a-z0-9-]+$/i)
const html=bundle()
if(built)assert.equal(fs.readFileSync(dest,'utf8')===html,true,'Different build')
const file=name=>path.join(root,'checks',prefix+'-'+name+'.png')
;(async()=>{
 const browser=await deps('playwright').chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']})
 try{
  const p=await browser.newPage({viewport:{width:1160,height:742}})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',e=>{if(['error','warning'].includes(e.type())&&!/GPU stall|favicon.ico|ReadPixels/.test(e.text())){console.log(e.text().slice(0,1500));if(e.type()==='error')errors.push(e.text())}})
  const url=built?pathToFileURL(dest).href:'http://localhost/park'
  if(!built)await p.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:html}))
  const draw=async()=>{await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));assert.deepEqual(errors,[])}
  const click=sel=>p.locator(sel).click()
  const screenshot=async(name,crop)=>{
   await draw()
   const clip=crop?{x:80,y:90,width:520,height:480}:undefined
   fs.writeFileSync(file(name),await p.screenshot({clip}),{flag:'wx'});console.log(name)
  }
  const tab=i=>click('[data-tab="'+i+'"]'),item=i=>click('[data-item="'+i+'"]')
  const rotate=async turn=>{
   const {width}=await p.locator('#fitting').boundingBox()
   await p.mouse.move(width*.5,275);await p.mouse.down()
   await p.mouse.move(width*(.5+turn),275,{steps:3});await p.mouse.up()
  }
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('bulba-park:meadow:1')||'{}').look)
  await p.goto(url+(quick?'#closet':''))
  await draw()
  if(!quick)await click('#dressUp')
  await screenshot('boutique')
  await rotate((.68-Math.PI/2)/(Math.PI*2))
  await screenshot('side',true)
  if(built){
   await click('#fitWalk');await screenshot('cape-step',true)
   await rotate(-.22);await screenshot('cape-back',true)
   await rotate(.22);await click('#fitWalk')
  }
  await item(7);await screenshot('navy-side',true)
  if(built){await item(6);await screenshot('leather-side',true);await item(7)}
  await rotate(.138);await screenshot('navy',true)
  await item(6);await screenshot('jacket',true)
  await rotate(.112);await screenshot('oval',true)
  await tab(0);await item(4)
  await screenshot('front',true)
  if(quick)return
  await item(5);await click('#fitWalk');await rotate(.34)
  await screenshot('walk',true)
  await rotate(.16);await item(3)
  await screenshot('back',true)
  await click('#fitWalk')
  if(built){
   await item(7);await rotate(.32);await click('#fitJump')
   await screenshot('navy-hop',true)
  }
  await click('#fitSpin')
  await click('#fitMix');await click('#fitClear')
  assert.equal(await p.locator('[data-item="0"]').getAttribute('aria-pressed'),'true')
  await p.keyboard.press('Escape')
  assert.equal(await saved(),undefined)
  await click('#dressUp')
  await item(2)
  await screenshot('sailor',true)
  await p.evaluate(()=>{
   const button=s=>document.querySelector(s).click()
   for(let i=1;i<6;i++){
    button('[data-tab="'+i+'"]')
    for(let j=0;j<document.querySelectorAll('[data-item]').length;j++)button('[data-item="'+j+'"]')
   }
  })
  const choice=[7,6,6,3,7]
  for(let i=1;i<=5;i++){await tab(i);await item(choice[i-1])}
  await screenshot('mix')
  await click('#fitSave')
  assert.deepEqual(await saved(),choice)
  await p.reload()
  await screenshot('park')
  await click('#dressUp')
  for(let i=1;i<=5;i++){
   await tab(i);assert.equal(await p.locator('[data-item][aria-pressed=true]').getAttribute('data-item'),''+choice[i-1])
  }
  await p.setViewportSize({width:390,height:844});await tab(0);await item(8)
  await screenshot('mobile')
  if(built){
   await tab(2);await item(6);await screenshot('hats')
   await tab(3);await item(6);await tab(0)
  }
  await p.setViewportSize({width:844,height:390});await tab(4)
  await screenshot('landscape')
  await click('#outCloset')
  assert.deepEqual(await saved(),choice)
  await p.setViewportSize({width:980,height:650})
  for(const room of ['bed','ice','ear']){
   await click('#'+room);await draw()
   if(built)await screenshot(room)
   await p.keyboard.press('Escape');await draw()
  }
  await click('#dressUp');await click('#fitClear');await click('#fitSave');await draw()
  assert.deepEqual(await saved(),[0,0,0,0,0])
  console.log('PASS',built?'standalone':'source')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
