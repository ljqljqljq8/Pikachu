const {deps,root}=require('./build.cjs')
const fs=require('node:fs'),path=require('node:path')
const width=720,height=522,ms=40,frames=150
const scene=`
import {T,clamp,V,sunlight} from './src/art.js'
import {createBulba} from './src/bulba.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(720,522)
const world=new T.Scene(),cam=new T.PerspectiveCamera(34,720/522,.05,66)
world.background=new T.Color(0xf1f6db)
const actor=createBulba(world,0,0,1,0),depth=sunlight(renderer,world)
actor.phase=.6;actor.blink=2.64
function ease(t){t=clamp(t);return t*t*(3-2*t)}
window.renderFrame=i=>{
 const t=i*.04
 const motion=ease((t-.12)/.41)*(1-ease((t-3.1)/.44))
 actor.speed=1.96*motion
 actor.root.position.z+=actor.speed*.04
 const turn=.44+1.146*ease((t-.23)/1.17)-1.83*ease((t-2.23)/1.55)+.684*ease((t-4.84)/1.15)
 if(i===96)actor.emote('chew',.76,t)
 if(i===118)actor.emote('happy',.846,t)
 if(i===73)actor.blink=10
 actor.tick(t,.04)
 const target=actor.root.position.clone().add(V(0,1.36,0))
 const cameraOffset=V(Math.sin(turn)*6.32,1.29-.684*ease((t-.3)/.81)+.615*ease((t-2.45)/.874),Math.cos(turn)*6.32)
 cam.position.copy(target).add(cameraOffset);cam.lookAt(target)
 depth();renderer.render(world,cam)
 return renderer.domElement.toDataURL('image/webp',.904).split(',')[1]
}
`
// Package the rendered VP8 frames losslessly at the container level.
function chunk(id,payload){
 const header=Buffer.alloc(8);header.write(id);header.writeUInt32LE(payload.length,4)
 return Buffer.concat([header,payload,Buffer.alloc(payload.length%2)])
}
;(async()=>{
 const src=deps('esbuild').buildSync({stdin:{contents:scene,resolveDir:root},nodePaths:(process.env.NODE_PATH||'').split(path.delimiter),bundle:true,write:false}).outputFiles[0].text
 const b=await deps('playwright').chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width,height}})
  p.on('pageerror',console.error)
  await p.setContent('<body><script>'+src+'<\/script>')
  const header=Buffer.alloc(10)
  header[0]=2;header.writeUIntLE(width-1,4,3);header.writeUIntLE(height-1,7,3)
  const chunks=[Buffer.from('WEBP'),chunk('VP8X',header),chunk('ANIM',Buffer.alloc(6))]
  for(let i=0;i<frames;i++){
   const data=Buffer.from(await p.evaluate(k=>window.renderFrame(k),i),'base64')
   let pixelChunk
   for(let offset=12;offset+8<=data.length;){
    const tag=data.toString('ascii',offset,offset+4),len=data.readUInt32LE(offset+4)
    const end=offset+8+len+len%2
    if(tag==='VP8 '||tag==='VP8L'){pixelChunk=data.subarray(offset,end);break}
    offset=end
   }
   if(!pixelChunk)throw Error('Missing WebP pixels: '+data.subarray(0,44).toString('hex'))
   const f=Buffer.alloc(16)
   f.writeUIntLE(width-1,6,3);f.writeUIntLE(height-1,9,3);f.writeUIntLE(ms,12,3);f[15]=2
   chunks.push(chunk('ANMF',Buffer.concat([f,pixelChunk])))
  }
  const output=chunk('RIFF',Buffer.concat(chunks))
  const valid=await p.evaluate(async url=>{
   const img=new Image();img.src=url;await img.decode()
   return [img.naturalWidth,img.naturalHeight]
  },'data:image/webp;base64,'+output.toString('base64'))
  if(valid[0]!==width||valid[1]!==height)throw Error('bad dimensions')
  const name=path.join(root,'checks','motion-'+Date.now()+'.webp')
  fs.writeFileSync(name,output,{flag:'wx'})
  console.log(name,valid,frames,output.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
