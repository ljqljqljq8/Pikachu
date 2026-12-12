const {deps,root,dest,bundle}=require('./build.cjs')
const fs=require('node:fs'),path=require('node:path')
const name=process.argv[2]||'preview'
const width=Number(process.argv[3])||1360,height=Number(process.argv[4])||820
const preview=process.argv.includes('--model'),built=process.argv.includes('--built')
async function run(){
const execPath=process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>fs.existsSync(f))
const b=await deps('playwright').chromium.launch({executablePath:execPath || undefined,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
const p=await b.newPage({viewport:{width,height},acceptDownloads:false})
let errors=[]
p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());console.log(msg.text().slice(0,700))})
p.on('pageerror',e=>{errors.push(e.message);console.log(e)})
if(preview){
const data=deps('esbuild').buildSync({stdin:{contents:[
 "import {T} from './src/art.js';import {createBulba} from './src/bulba.js'",
 "const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,innerWidth/innerHeight,.05,90),r=new T.WebGLRenderer({antialias:true})",
 "document.body.style.margin=0;document.body.appendChild(r.domElement);r.setSize(innerWidth,innerHeight);r.setClearColor(0xfbeacb)",
 "cam.position.set(0,2.68,8.5);cam.lookAt(0,1.62,0)",
 "const a=createBulba(scene,0,0,1,-.36),b=createBulba(scene,-3.45,-2.35,.78,.58,'party'),c=createBulba(scene,3.55,-2.5,.79,-.68,'dj')",
 "b.emote('happy',10,0);b.tick(0,0);r.render(scene,cam)"
].join('\n'),resolveDir:root},nodePaths:(process.env.NODE_PATH||'').split(path.delimiter),bundle:true,write:false}).outputFiles[0].text
await p.setContent('<body><script>'+data+'<\/script>')
}else if(built)await p.goto(require('node:url').pathToFileURL(dest).href)
else {
 const body=bundle()
 await p.route('http://localhost/park',route=>route.fulfill({status:200,contentType:'text/html',body}))
 await p.goto('http://localhost/park')
}
async function shot(suffix=''){
 const buffer=await p.screenshot({timeout:30000})
 const base=path.join(root,'checks',name+suffix)
 fs.mkdirSync(path.dirname(base),{recursive:true})
 fs.writeFileSync(base+(fs.existsSync(base+'.png')?'-'+Date.now():'')+'.png',buffer,{flag:'wx'})
}
await p.waitForTimeout(550)
await shot()
if(process.argv.includes('--test'))await require('./play.cjs')(p,shot)
if(errors.length)throw Error(errors.join(' '))
}finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
