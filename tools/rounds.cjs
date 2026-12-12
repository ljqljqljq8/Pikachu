const {deps,root}=require('./build.cjs')
const path=require('node:path')
const assert=require('node:assert/strict')
const logic=deps('esbuild').buildSync({
 stdin:{contents:"import {challenges} from './src/challenges.js';import {T,V} from './src/art.js';window.createGame=challenges;window.T=T;window.V=V",resolveDir:root},
 bundle:true,write:false,nodePaths:(process.env.NODE_PATH||'').split(path.delimiter)
}).outputFiles[0].text
;(async()=>{
const b=await deps('playwright').chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
 const p=await b.newPage()
 await p.setContent('<div id="hud"></div><div id="mode"><span id="score"></span><div id="controls"></div></div><div id="message"></div><dialog id="info"></dialog>')
 await p.addScriptTag({content:logic})
 const result=await p.evaluate(()=>{
  const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.05,110)
  camera.position.set(0,2.72,8.58);camera.lookAt(0,1.59,0);camera.updateMatrixWorld()
  const actors=Array.from({length:3},()=>({root:new T.Group(),emote(){}})),hero=actors[0]
  const noop=()=>{},set=()=>Array.from({length:12},()=>Object.assign(new T.Group(),{visible:false}))
  const fx={fruits:set(),rising:set(),pop:noop,project(p){let q=p.clone().project(camera);return{x:(1+q.x)*innerWidth/2,y:(1-q.y)*innerHeight/2}}}
  const score=document.getElementById('score'),progress={fruit:0,best:{},stamps:[]},notes=[]
  const g=createGame({actors,hero,fx,progress,time:()=>1,save:noop,home:noop,cancel:noop,widthAtHero:()=>5.5,earn:k=>progress.stamps.push(k),
   audio:{note:i=>{if(score.textContent.includes('记住'))notes.push(i)},chime:noop,stop:noop},show:(title,body)=>{document.getElementById('info').innerHTML=body}})
  for(const m of ['bubbles','fruit','music']){
   g.begin(m)
   for(let i=0;i<3600&&g.mode;i++){
    g.tick(1/60,camera)
    if(m==='bubbles')for(let o of fx.rising.filter(o=>o.visible)){
     const {x,y}=fx.project(o.position)
     if(y>0&&y<innerHeight*.65)g.tap(x,y)
    }
    if(m==='fruit'){
     let target=fx.fruits.filter(o=>o.visible).sort((a,b)=>a.position.y-b.position.y)[0]
     if(target){
      g.steer(innerWidth*(.5+target.position.x*.415/4.235))
      let h=hero.root.position;h.x+=Math.min(.12,Math.max(-.12,hero.target.x-h.x))
     }
    }
    if(m==='music'&&score.textContent.includes('轮到你')&&notes.length&&i%12===0)g.press(notes.shift())
   }
   if(g.mode)throw Error('not completed: '+g.mode)
  }
  return progress
 })
 console.log(result)
 assert.deepEqual(result.stamps,['bubbles','fruit','music'])
 assert.equal(result.best.music,4)
 assert.equal(result.best.fruit,result.fruit)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
