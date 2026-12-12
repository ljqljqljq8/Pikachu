const {deps,dest}=require('./build.cjs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
const baseline=process.argv.includes('--baseline')
const file=process.argv.find(s=>s.endsWith('.html'))
async function test(){
 const browser=await deps('playwright').chromium.launch({
  executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
 })
 try{
  const p=await browser.newPage({viewport:{width:1180,height:740}})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  await p.goto(pathToFileURL(file?path.resolve(file):dest).href+'#earhouse')
  await p.locator('#ehTarget').waitFor()
  await p.keyboard.press('Space')
  const pad=p.locator('#ehBud')
  await pad.waitFor()
  await p.waitForTimeout(650)
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Performance.enable')
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(({name,value})=>[name,value]))
  const startDrag=async()=>{
   const rect=await pad.boundingBox()
   await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
   await p.mouse.down()
  }
  const stage=id=>p.locator('#ehConsole[data-stage="'+id+'"]').waitFor({timeout:12500})
  const cursor=()=>pad.evaluate(b=>getComputedStyle(b).cursor)
  // Miss the green zone with the mouse still down, then retry on the same guest.
  await startDrag()
  await stage('hold')
  const holdCursor=await cursor()
  await stage('leak')
  const leakCursor=await cursor()
  await p.mouse.up()
  await stage('failed')
  console.log({holdCursor,leakCursor})
  await p.evaluate(()=>{
   const panel=document.querySelector('#ehConsole'),pad=document.querySelector('#ehBud')
   const stats=window.dragStats={events:0,draws:0,inputDraws:0,frames:0,gaps:[],cost:[],cursors:{},pulls:0,elapsed:0}
   const original=CanvasRenderingContext2D.prototype.clearRect
   let sending=false,start=0,x=0,id,y,prev=0,active=false
   CanvasRenderingContext2D.prototype.clearRect=function(...args){
    if(this.canvas.id==='ehLive'&&panel.dataset.stage==='hold'){
     stats.draws++
     if(sending)stats.inputDraws++
    }
    return original.apply(this,args)
   }
   pad.addEventListener('pointerdown',e=>{
    id=e.pointerId;x=e.clientX;y=e.clientY;start=performance.now()
   },{once:true})
   const burst=()=>{
    const t=performance.now(),s=panel.dataset.stage
    if(!(s in stats.cursors))stats.cursors[s]=getComputedStyle(pad).cursor
    if(s==='done'||s==='failed'&&start){
     stats.elapsed=t-start
     return
    }
    if(s==='hold'){
     stats.frames++
     if(prev)stats.gaps.push(t-prev)
     prev=t
     const offset=Number(pad.dataset.offset)
     const sign=Math.sign(offset)
     if(panel.dataset.aligned==='true')active=false
     const pull=Math.abs(offset)>26&&!active
     if(pull){active=true;stats.pulls++}
     // Stress the captured pointer path with eight moves in one frame.
     // Vertical movements between pulls should not push the bud sideways.
     const then=performance.now()
     sending=true
     for(let i=0;i<8;i++){
      if(pull)x-=sign*14
      pad.dispatchEvent(new PointerEvent('pointermove',{pointerId:id,pointerType:'mouse',buttons:1,clientX:x,clientY:y+(i%2?1:0),bubbles:true}))
      stats.events++
     }
     sending=false
     stats.cost.push(performance.now()-then)
    }
    requestAnimationFrame(burst)
   }
   requestAnimationFrame(burst)
  })
  await startDrag()
  await stage('hold')
  const before=await metrics()
  await p.waitForFunction(()=>['ready','leak','failed'].includes(document.querySelector('#ehConsole').dataset.stage),null,{timeout:8500})
  const after=await metrics()
  await p.mouse.up()
  const s=await p.evaluate(()=>window.dragStats)
  const percentile=(arr,q)=>Number(arr.sort((a,b)=>a-b)[Math.floor(arr.length*q)]?.toFixed(2))
  console.log({frames:s.frames,events:s.events,draws:s.draws,drawsFromPointer:s.inputDraws,pulls:s.pulls,
   medianFrameMs:percentile(s.gaps,.5),p95FrameMs:percentile(s.gaps,.95),p95BurstMs:percentile(s.cost,.95),
   layouts:after.LayoutCount-before.LayoutCount,styleRecalculations:after.RecalcStyleCount-before.RecalcStyleCount})
  assert.equal(await p.locator('#ehConsole').getAttribute('data-stage'),'waiting')
  await stage('done')
  await p.waitForFunction(()=>window.dragStats.elapsed>0)
  const {cursors,elapsed}=await p.evaluate(()=>window.dragStats)
  console.log({cursors,elapsed})
  assert.deepEqual(errors,[])
  if(!baseline){
   for(const c of [holdCursor,leakCursor,...Object.values(cursors)])assert(!/wait|progress/.test(c))
   assert.equal(s.inputDraws,0)
   assert(s.draws<=s.frames+2)
   assert(s.pulls>=2)
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
