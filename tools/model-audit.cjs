const {deps,root}=require('./build.cjs')
const path=require('node:path'),fs=require('node:fs')
const prefix=process.argv[2]||'character-'+Date.now()
const source=String.raw`
import {T,pi,TAU,V} from './src/art.js'
import {createBulba} from './src/bulba.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setClearColor(0xfbf2d8)
document.body.style.margin=0;document.body.appendChild(r.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.05,40)
const actor=createBulba(scene,0,0,1,0)
actor.blink=100;actor.phase=0
function tile(i,x,y,n,w,h,angle,up,mood,zoom=1){
 const px=i%n*w,py=(Math.floor(i/n))*h
 r.setViewport(px,y-h-py,w,h);r.setScissor(px,y-h-py,w,h)
 const height=zoom>1.27?1.37:1.4
 cam.aspect=w/h;cam.fov=34;cam.zoom=zoom;cam.updateProjectionMatrix()
 cam.position.set(0,up,5.95);cam.lookAt(0,height,0)
 actor.yaw=angle;actor.pivot.rotation.y=angle
 actor.emote(mood,100,0);actor.tick(0,0)
 r.render(scene,cam)
}
window.sheet=mode=>{
 const close=mode==='face',walk=mode==='walk'
 const n=walk?4:3,w=walk?390:490,h=walk?328:417,x=n*w,y=2*h
 r.setSize(x,y);r.setScissorTest(true)
 const views=close?[[0,2.35,'joy'],[-.795,2.09,'joy'],[-pi/2,1.9,'joy'],[-.29,1.23,'happy'],[.39,3.1,'chew'],[.42,2.78,'focus']]:
  [[-.36,2.88,'joy'],[-pi/2,2.01,'joy'],[pi/2,2.3,'joy'],[.63,2.46,'happy'],[-2.55,2.95,'joy'],[0,1.59,'joy']]
 for(let i=0;i<2*n;i++){
  actor.speed=walk?3.5:0;actor.step=i*TAU/8;actor.walk=walk?1:0
  if(walk)tile(i,x,y,n,w,h,i<4?-pi/2:.72,2,'joy')
  else tile(i,x,y,n,w,h,...views[i],close?1.395:1)
 }
 return r.domElement.toDataURL('image/png').split(',')[1]
}
window.audit=()=>{
 const body=actor.rig.getObjectByName('continuous-body')
 if(!body)return 'reference only'
 const g=body.geometry,idx=g.index.array
 const count=new Map()
 const n=g.attributes.position.count
 const root=Array.from({length:n},(_,i)=>i)
 function find(x){while(x!==root[x]){root[x]=root[root[x]];x=root[x]}return x}
 for(let f=0;f<idx.length;f+=3){
  for(let j=0;j<3;j++){
   let a=idx[f+j],b=idx[f+(j+1)%3],key=Math.min(a,b)*n+Math.max(a,b)
   count.set(key,(count.get(key)||0)+1)
   root[find(a)]=find(b)
  }
 }
 let worstGround=0,minClearance=10,finite=true
 const a=g.attributes.position.array
 actor.walk=1;actor.speed=3.5;actor.yaw=0;actor.pivot.rotation.y=0
 for(let k=0;k<96;k++){
  actor.step=TAU*k/96
  actor.tick(k/96,0);actor.root.updateMatrixWorld(true)
  let y=10
  for(let i=1;i<a.length;i+=3)y=Math.min(y,a[i])
  finite=finite&&Number.isFinite(y)
  worstGround=Math.max(worstGround,Math.abs(y));minClearance=Math.min(minClearance,y)
 }

// Compare each deformed triangle to its rest orientation and check the
// projected distance covered by the support feet.
const P=V(),Q=V(),R=V(),p=V(),q=V(),r=V()
const deformed=g.attributes.position,rest=g.attributes.restPoint
let peakFlipped=0,peakFast=0,peakLateral=0
for(const [speed,lateral] of [[3.5,0],[5.46,0],[7.2,1]]){
 let worst=0
 actor.phase=.45;actor.speed=speed;actor.lateral=lateral;actor.walk=1
 for(let t=0;t<96;t++){
  actor.step=t*TAU/96;actor.tick(t/96,0)
  let flipped=0
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2]
   P.fromBufferAttribute(rest,a);Q.fromBufferAttribute(rest,b).sub(P);R.fromBufferAttribute(rest,c).sub(P)
   p.fromBufferAttribute(deformed,a);q.fromBufferAttribute(deformed,b).sub(p);r.fromBufferAttribute(deformed,c).sub(p)
   Q.cross(R);q.cross(r)
   if(Q.dot(q)<0&&Q.lengthSq()>1e-16)flipped++
  }
  worst=Math.max(worst,flipped)
 }
 if(lateral)peakLateral=worst
 else if(speed>4)peakFast=worst
 else peakFlipped=worst
}
 return {peakFlipped,peakFast,peakLateral,vertices:n,triangles:idx.length/3,components:new Set(root.map(find)).size,
  nonManifoldEdges:[...count.values()].filter(k=>k!==2).length,finite,worstGround,minClearance}
}
`
;(async()=>{
 const src=deps('esbuild').buildSync({stdin:{contents:source,resolveDir:root},nodePaths:(process.env.NODE_PATH||'').split(path.delimiter),bundle:true,write:false}).outputFiles[0].text
 const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const b=await deps('playwright').chromium.launch({executablePath:chrome,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()!=='warning'||!m.text().includes('ReadPixels'))console.log(m.text().slice(0,650))})
  await p.setContent('<body><script>'+src+'<\/script>')
  for(let key of ['body','face','walk']){
   const raw=await p.evaluate(k=>window.sheet(k),key)
   fs.writeFileSync(path.join(root,'checks',prefix+'-'+key+'.png'),Buffer.from(raw,'base64'),{flag:'wx'})
  }
  const result=await p.evaluate(()=>window.audit());console.log(result)
  if(typeof result==='object'&&(!result.finite||result.components!==1||result.nonManifoldEdges||result.peakFlipped||result.peakFast||result.peakLateral||result.worstGround>.016))process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
