const {root, deps, bundle, dest}=require('./build.cjs')
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const args=process.argv.slice(2),before=args.includes('--before'),dressed=args.includes('--dressed')
const width=640,height=408,prefix=args[0]
assert.match(prefix,/^[a-z0-9-]+$/i)
const html=bundle()
if(args.includes('--built'))assert.ok(fs.readFileSync(dest,'utf8')===html,'Rebuild the standalone game')
function configure({look,rate}){
 // Drive real game frames in fixed time. Observe when its shadow map is drawn,
 // without changing the game, materials, lighting or the walking animation.
 let pending=[],now=80
 window.requestAnimationFrame=cb=>pending.push(cb)
 performance.now=()=>now
 window.advance=()=>{
  now+=1000/rate
  const batch=pending;pending=[]
  batch.forEach(cb=>cb(now))
 }
 const api=WebGL2RenderingContext.prototype,bind=api.bindFramebuffer
 window.depthPasses=0
 api.bindFramebuffer=function(target,fb){
  if(fb&&target===this.FRAMEBUFFER)window.depthPasses++
  return bind.apply(this,arguments)
 }
 localStorage.setItem('bulba-park:meadow:1',JSON.stringify({sound:false,look}))
}
function sample(){
 const game=document.getElementById('world'),cache=document.createElement('canvas')
 const w=264,h=248,x=game.width/2-w/2,y=game.height/2-h/2-19
 cache.width=w;cache.height=h
 const c=cache.getContext('2d',{willReadFrequently:true})
 const strip=document.createElement('canvas')
 strip.width=5*w;strip.height=2*h
 const sheet=strip.getContext('2d')
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
 function series(name,code,warm,frames,line,start){
  key(code,true)
  for(let i=0;i<warm;i++)advance()
  const values=[],passes=[]
  for(let i=0;i<frames;i++){
   window.depthPasses=0
   advance()
   passes.push(+(window.depthPasses>0))
   c.drawImage(game,x,y,w,h,0,0,w,h)
   if(i>=start&&i<start+5)sheet.drawImage(cache,(i-start)*w,line*h)
   const px=c.getImageData(0,0,w,h).data
   let total=0,n=0
   // Cyan cheek / head pixels. Exclude white highlights and green grass.
   for(let j=4*w*42;j<px.length-4*w*32;j+=4){
    const r=px[j],g=px[j+1],b=px[j+2]
    if(g>86&&g-r>55&&b-r>44&&g-b<52&&g-b>-8){
     n++;total+=.2126*r+.7152*g+.0722*b
    }
   }
   if(n<750)throw Error('Lost the character '+name+' '+i)
   values.push(+(total/n).toFixed(2))
  }
  key(code,false)
  const changes=values.slice(1).map((v,i)=>Math.abs(v-values[i]))
  return {name,shadows:passes.join(''),luma:values,peakStep:+Math.max(...changes).toFixed(2)}
 }
 const jump=series('jump','Space',26,15,0,6)
 for(let i=0;i<5;i++)advance()
 const walk=series('walk','KeyD',16,12,1,0)
 const reverse=series('walk-left','KeyA',22,12,1,99)
 return {rows:[jump,walk,reverse],data:strip.toDataURL().split(',')[1]}
}
;(async()=>{
 const browser=await deps('playwright').chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']})
 try{
  const p=await browser.newPage({viewport:{width,height}})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await p.addInitScript(configure,{look:dressed?[8,6,6,0,8]:null,rate:60})
  if(args.includes('--built'))await p.goto(require('node:url').pathToFileURL(dest).href)
  else{
   await p.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:html}))
   await p.goto('http://localhost/meadow')
  }
  assert.deepEqual(errors,[])
  const {rows,data}=await p.evaluate(sample)
  console.log(JSON.stringify(rows))
  assert.deepEqual(errors,[])
  if(!args.includes('--metrics'))fs.writeFileSync(path.join(root,'checks',prefix+'.png'),Buffer.from(data,'base64'),{flag:'wx'})
  if(!before)for(const row of rows){
   assert.ok(!row.shadows.includes('0'),'Skipped shadow update during '+row.name)
   assert.ok(row.peakStep<6,'Flicker in '+row.name)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
