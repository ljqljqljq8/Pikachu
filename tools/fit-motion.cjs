const {deps,root}=require('./build.cjs')
const assert=require('node:assert/strict')
// Run against the real bind mesh, skinned vertices and accessory geometry.
// No rendered screenshots or generated assets are required by this check.
function probe(){
 const a=createBulba(new T.Scene(),0,0,1,0)
 const body=a.rig.getObjectByName('continuous-body')
 const point=new T.Vector3(),inv=new T.Matrix4()
 let shoes=0,poses=0,samples=0
 const failures=[]
 for(let shirt=0;shirt<9;shirt++)for(let shoe=0;shoe<9;shoe++){
  dress(a,[shirt,0,0,0,shoe])
  a.animateLegs(0,0,0,0,0,0,1.16,0)
  const pos=body.geometry.attributes.position
  for(const foot of a.animateLegs.feet){
   if(foot.claws.visible!==!shoe)throw Error('claw')
   if(!shoe)continue
   const q=foot.shoeAnchor.position
   if(!(Math.abs(q.y-.126)<.001&&Math.abs(q.x-foot.x)<.001&&q.z-foot.z>.44))throw Error(JSON.stringify({shirt,shoe,x:foot.x,z:foot.z,q}))
  }
  for(let i=0;i<pos.count;i++)if(!Number.isFinite(pos.getY(i)))throw Error('invalid bind pose')
  shoes++
 }
 for(const shirt of [7,8]){
  dress(a,[shirt,6,6,2,3])
  const panel=a.body.getObjectByName('formal-'+shirt).children.find(o=>o.material?.uniforms?.tex?.value)
  const vertices=panel.geometry.attributes.position, cols=83
  // Intersect a horizontal ray with the two hem panels at the actual
  // height of each skin vertex. Ignore the tucked seam at the very top.
  const table=[]
  for(let k=0;k<330;k++){
   const row=[],y=k/340
   for(let j=0;j<cols;j++){
    const v=(vertices.getY(j)-y)/(vertices.getY(j)-vertices.getY(j+23*cols))*23
    if(v>23)continue
    const r=Math.floor(v),t=v-r,i=r*cols+j
    const x=Math.abs(vertices.getX(i)*(1-t)+vertices.getX(i+cols)*t)
    const z=vertices.getZ(i)*(1-t)+vertices.getZ(i+cols)*t
    row.push([Math.atan2(-z-.53,x),Math.hypot(x,z+.53)])
   }
   table.push(row)
  }
  for(let mode of ['run','left','right','jump']){
   let worst=0,at,count=0
   for(let k=0;k<16;k++){
    const phase=k*Math.PI/8,w=mode==='jump'?0:1,h=w?0:.825*Math.sin(phase*.5)
    const roll=w*Math.cos(phase)*.025,bob=.014+.0155*w*(1-Math.cos(phase*2))
    a.animateLegs(roll,bob,phase,w,h,h,1.3,mode==='left'?-1:mode==='right'?1:0)
    a.body.rotation.z=roll;a.body.position.y=bob;a.body.updateMatrix()
    inv.copy(a.body.matrix).invert()
    const pos=body.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
     const q=point.fromBufferAttribute(pos,i).applyMatrix4(inv)
     if(q.z>.19||q.y<.19||q.y>.95)continue
     const row=table[Math.round(q.y*340)],x=Math.abs(q.x),z=-q.z-.53
     const r=Math.hypot(x,z)
     if(r<.88||row.length<2)continue
     const t=Math.atan2(z,x)
     let l=0,m=row.length-1
     if(t<row[l][0]||t>row[m][0])continue
     while(m-l>1){const mid=l+m>>1;if(row[mid][0]<t)l=mid;else m=mid}
     const u=(t-row[l][0])/(row[m][0]-row[l][0])
     samples++
     const delta=r-row[l][1]*(1-u)-row[m][1]*u
     if(delta>.004)count++
     if(delta>worst){worst=delta;at=[q.x,q.y,q.z,k].map(v=>+v.toFixed(3))}
    }
    poses++
   }
   if(count)failures.push({shirt,mode,worst:+worst.toFixed(4),at,count})
  }
 }
 return {shoes,poses,samples,failures}
}
;(async()=>{
 const code=deps('esbuild').buildSync({stdin:{resolveDir:root,contents:"import {T} from './src/art.js';import {createBulba} from './src/bulba.js';import {dress} from './src/garments.js';window.probe="+probe.toString()},write:false,bundle:true,format:'iife',nodePaths:process.env.NODE_PATH.split(require('node:path').delimiter)}).outputFiles[0].text
 const b=await deps('playwright').chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
  const p=await b.newPage();await p.addScriptTag({content:code})
  const result=await p.evaluate(()=>window.probe())
  console.log(JSON.stringify(result))
  assert.ok(result.samples>100000);assert.equal(result.failures.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
