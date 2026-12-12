import {T,pi,TAU,mesh,surface,group,ball,tube,torus,curve,paint,bake} from './art.js'
import {faceDepth} from './portrait.js'

import {formalCollar,outerwear,crown,buckle} from './formalwear.js'

export const slots=['shirt','hat','glasses','iris','shoe']
export const looks=[
 [0,0,0,0,0],[1,1,1,0,1],[2,2,0,2,2],[3,3,4,1,3],[4,4,3,4,4],[5,5,2,3,5],
 [6,0,6,5,6],[7,0,0,2,7],[8,6,0,0,8]
]
export const safeLook=value=>slots.map((k,i)=>{
 const id=value?.[i]
 return Number.isInteger(id)&&id>=0&&id<=[8,6,6,5,8][i]?id:0
})
const cream=0xfff7dc,gold=0xffba35,navy=0x243e66
const shiny=paint(0xffca56,{shine:.28,flat:.18})
function bow(p,x,y,z,size,color,knot=gold){
 const g=group(p,x,y,z)
 g.scale.setScalar(size)
 for(const s of [-1,1]){
  ball(g,color,.16*s,.015,0,.164,.147,.088,24).rotation.z=.23*s
  ball(g,color,.103*s,-.116,-.02,.067,.137,.051,22).rotation.z=.51*s
  ball(g,paint(0xffffff,{flat:.26}),.232*s,.09,.066,.043,.019,.016).rotation.z=s*.51
 }
 ball(g,knot,0,0,.049,.094,.095,.082)
 return g
}
function rosette(p,x,y,z,r,petals=cream){
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  ball(p,petals,x+.59*r*Math.sin(a),y+.59*r*Math.cos(a),z,r*.36,r*.53,r*.24,14).rotation.z=-a
 }
 ball(p,gold,x,y,z+.14*r,r*.46,r*.46,r*.25)
}
function band(g,c,r,y,h,depth=.81){
 const b=tube(g,c,0,y,0,r,r,h,64)
 b.scale.z=depth
 return b
}
function piping(g,c,r,y,thick,depth=.81){
 const rim=torus(g,c,0,y,0,r,thick)
 rim.rotation.x=pi/2;rim.scale.y=depth;return rim
}
function makeHat(p,id){
 const g=group(p,0,.743,.162)
 g.scale.x=.94
 g.rotation.x=.16
 if(id===6){
  g.position.y=.724
  crown(g)
 }else if(id===1){
  g.rotation.z=-.145
  band(g,0xa32d49,.422,.056,.146)
  piping(g,0xffb482,.416,.017,.021)
  ball(g,0xed4d58,-.032,.205,0,.572,.243,.454,48)
  for(const s of [-1,1])ball(g,0x4da35b,s*.108,.43,0,.158,.051,.078).rotation.z=s*.25
  curve(g,0x378a4a,[[0,.416,0],[0,.5,0],[.061,.552,.021]],.027)
  for(let i=-2;i<=2;i++){
   const a=i*.44
   ball(g,0xffebaf,-.032+.56*Math.sin(a),.236+.048*(i%2),.45*Math.cos(a),.021,.04,.02,12)
  }
 }else if(id===2){
  band(g,navy,.446,.079,.157)
  ball(g,cream,0,.195,0,.519,.214,.417,40)
  const rim=tube(g,0xfff9e9,0,.26,0,.56,.466,.215,52)
  rim.scale.z=.81
  piping(g,navy,.552,.359,.022)
  piping(g,cream,.56,.384,.027)
  const pin=group(g,0,.26,.433)
  ball(pin,navy,0,0,0,.135,.13,.036,24)
  torus(pin,gold,0,.057,.038,.029,.013)
  curve(pin,gold,[[0,.04,.042],[0,-.086,.042]],.014)
  curve(pin,gold,[[-.077,-.018,.041],[0,-.075,.045],[.077,-.018,.041]],.014)
  curve(pin,gold,[[-.055,.011,.041],[.055,.011,.041]],.012)
 }else if(id===3){
  ball(g,0xffbe2c,0,.051,0,.655,.081,.537,48)
  ball(g,0xffd34a,0,.133,0,.464,.372,.393,48)
  piping(g,0xe98e23,.461,.115,.026,.85)
  for(const s of [-1,1]){
   ball(g,0x502d23,.139*s,.294,.331,.034,.042,.032)
   ball(g,0xff8871,.206*s,.233,.31,.047,.025,.03)
  }
  ball(g,0xff8428,0,.235,.382,.09,.047,.06)
  for(const s of [-1,1])ball(g,0xffb134,s*.039,.52,0,.04,.089,.04).rotation.z=-s*.57
 }else if(id===4){
  g.position.set(-.111,.775,.167);g.rotation.z=.13
  bow(g,0,.155,.035,1.52,0xb075df,0xffd06c)
  rosette(g,0,.157,.34,.098)
  for(const s of [-1,1])for(let j=0;j<3;j++)
   ball(g,0xffd9f4,.325*s,.01+.115*j,.14,.025,.024,.018)
 }else{
  ball(g,0x248569,0,.07,0,.461,.319,.388,48)
  band(g,0x196550,.46,.045,.091,.84)
  ball(g,0x2da682,0,.038,.389,.481,.05,.293,40).rotation.x=.087
  ball(g,gold,0,.393,0,.074,.048,.074)
  for(const s of [-1,1]){
   curve(g,0x64bd8e,Array.from({length:9},(_,i)=>{
    const a=i*pi/16;return [.31*s*Math.cos(a),.069+.321*Math.sin(a),.287*Math.cos(a)]
   }),.009)
   ball(g,0xfff0be,s*.043,.234,.34,.032,.074,.018).rotation.z=-s*.63
  }
 }
}
function lens(g,s,rim){
 const geo=surface(68,12,(u,v)=>{
  const r=1-v,[ex,ey]=rim[Math.round(u*68)]
  const x=ex*r+s*.6*v,y=ey*r+.203*v
  return [x,y,faceDepth(x,y)+.066+.058*(1-r*r),(x-s*.6)/.735+.5,(y-.203)/.533+.5]
 })
 // Translucent reflection, with the iris and the blinking eyelid underneath.
 const glass=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:'varying vec2 lensUV; void main(){lensUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 lensUV;
   void main(){
    vec2 q=lensUV;
    float shine=exp(-pow(abs(q.y-.79-.085*q.x)*12.,2.))*smoothstep(.25,.97,1.-q.x);
    float fleck=exp(-length((q-vec2(.22,.68))*vec2(27.,62.)));
    gl_FragColor=vec4(mix(vec3(.36,.59,1.),vec3(1.),fleck),.067+.4*shine+.9*fleck);
   }`
 })
 glass.forceSinglePass=true
 mesh(g,geo,glass)
}
function makeSpecs(g,id){
 const c=paint([0,0xb7732a,0x383443,0xf2567a,0x137f96,0x873e34,0x432525][id],{shine:.18,flat:.16})
 for(const s of [-1,1]){
  const rim=[]
  for(let j=0;j<=68;j++){
   const a=TAU*j/68
   let u=Math.sin(a),v=Math.cos(a)
   if(id===3){
    u*=.96+.16*v
    v=v*.82-.166*Math.cos(2*a)+.055
   }
   if(id===4||id===5){
    u=Math.sign(u)*Math.abs(u)**.68;v=Math.sign(v)*Math.abs(v)**.72
   }
   const x=s*(.601+u*(id===6?.359:.314)),y=id===6?.203+v*.265+.029*u:.206+v*(id===2?.29:.298)
   rim.push([x,y,faceDepth(x,y)+(id===6?.068:.059)])
  }
  curve(g,c,rim,id===1?.024:.033,88)
  if(id===6){
   lens(g,s,rim)
   curve(g,c,rim.slice(0,16),.042,19)
   curve(g,c,rim.slice(54),.042,18)
  }
  if(id===5)curve(g,c,rim.slice(0,14),.045,16)
  const edge=rim.reduce((a,b)=>a[0]*s>b[0]*s?a:b)
  const [x,y,z]=edge
  curve(g,c,[edge,[x+.093*s,y,z-.031],[s*1.109,.221,.254],[s*1.103,.231,.013],[s*1.048,.166,-.115]],.022)
  ball(g,shiny,x+.043*s,y,z-.008,.037,.037,.034)
 }
 const span=id===6?.242:id===3?.296:.287
 const bridge=Array.from({length:13},(_,j)=>{
  const x=(j-6)*span/6,y=.211+.067*(1-(x/span)**2)
  return [x,y,faceDepth(x,y)+.06]
 })
 curve(g,c,bridge,id===6?.048:.025,18)
}
// Stitched emblems sit on the middle of each flank, clear of the leg bends.
function badge(parent,id,s){
 const g=group(parent,.972*s,.784,-.094)
 g.rotation.y=s*pi/2
 g.rotation.x=.084
 ball(g,cream,0,0,0,.168,.168,.021,32)
 torus(g,[0,0xf05865,navy,0xff9c22,0xaa70cb,0x209570][id],0,0,.014,.141,.009)
 if(id===1){
  ball(g,0xf14c53,0,-.007,.023,.081,.088,.023)
  for(const side of [-1,1])ball(g,0x439c59,side*.037,.069,.049,.051,.022,.017).rotation.z=.49*side
  for(let i=-1;i<2;i++)ball(g,cream,i*.036,i===0?-.036:.004,.049,.008,.012,.006)
 }else if(id===2){
  torus(g,navy,0,.066,.029,.026,.012)
  curve(g,navy,[[0,.047,.03],[0,-.084,.03]],.016)
  curve(g,navy,[[-.087,-.017,.029],[0,-.082,.029],[.087,-.017,.029]],.015)
  curve(g,navy,[[-.059,.01,.03],[.059,.01,.03]],.014)
 }else if(id===3){
  ball(g,gold,0,0,.027,.096,.09,.026)
  for(const side of [-1,1])ball(g,0x603723,side*.042,.014,.054,.012,.016,.011)
  ball(g,0xff8023,0,-.022,.052,.037,.019,.014)
 }else if(id===4)rosette(g,0,0,.024,.104,0xca84eb)
 else for(const side of [-1,1])
  ball(g,0x27966c,side*.042,.003,.028,.032,.081,.02).rotation.z=-.55*side
}
function chest(g,id){
 if(id>=6)return formalCollar(g,id)
 const neck=group(g,0,.473,.916)
 neck.rotation.x=.48
 ball(neck,id===2?navy:id===3?gold:id===5?0x165c48:cream,0,.04,-.052,.165,.102,.106)
 if(id===2){
  for(const s of [-1,1]){
   ball(neck,navy,.18*s,.039,-.034,.218,.085,.073).rotation.z=.475*s
   ball(neck,0xf55248,.054*s,-.095,-.009,.044,.133,.041).rotation.z=s*.236
  }
  ball(neck,0xf34a46,0,0,.044,.084)
 }else if(id===1||id===4){
  for(const s of [-1,1])ball(neck,cream,.142*s,.029,-.003,.185,.113,.068).rotation.z=.37*s
  if(id===1)bow(neck,0,-.02,.074,.62,0x9c253e,shiny)
  else rosette(neck,0,-.024,.096,.115)
 }else if(id===3){
  for(const s of [-1,1])curve(neck,cream,[[s*.162,.101,0],[s*.13,0,.032],[s*.141,-.091,.025]],.017)
  for(const s of [-1,1])ball(neck,0xcd6731,s*.14,-.096,.03,.033)
  ball(neck,shiny,0,-.049,.036,.056)
 }else{
  bow(neck,0,-.021,.023,.74,0x175441,cream)
 }
}
function shoeTrim(trim,id){
 if(id>=7)buckle(trim,id===8)
 else if(id===4)bow(trim,0,0,0,.34,0xe9c0ff,shiny)
 else if(id===1)rosette(trim,0,.005,.001,.064)
 else if(id===3)ball(trim,0xff8831,0,.009,0,.055,.032,.025)
 else for(let j=0;j<2;j++){
  const y=j*.042-.01
  curve(trim,cream,[[-.092,y,-.009],[0,y,.013],[.092,y,-.009]],.012,9)
 }
}
// Share only immutable accessories. Skin buffers and fit parameters belong
// to each actor so trying a garment cannot change the other visitors.
const collection=new Map()
function attach(parent,key,draw){
 if(!collection.has(key)){
  const g=group(null);draw(g);collection.set(key,bake(g))
 }
 const obj=collection.get(key).clone()
 obj.name=key;parent.add(obj);return obj
}
export function dress(a,look,uniform=false){
 const [shirt,hat,glasses,iris,shoe]=safeLook(look)
 const signature=[shirt,hat,glasses,iris,shoe,+uniform].join()
 if(signature===a.lookSignature)return
 a.lookSignature=signature
 a.iris=iris
 const old=a.accessories||[]
 for(const part of old)part.removeFromParent()
 const parts=a.accessories=[]
 const wear=(parent,key,make)=>{const part=attach(parent,key,make);parts.push(part);return part}
 if(a.fitted!==shirt+shoe*10){
  a.animateLegs.fit(shirt,shoe);a.fitted=shirt+shoe*10
 }
 a.customHat=!uniform&&hat?wear(a.head,'hat-'+hat,g=>makeHat(g,hat)):null
 if(glasses)wear(a.head,'specs-'+glasses,g=>makeSpecs(g,glasses))
 if(shirt){
  if(shirt>=6)wear(a.body,'formal-'+shirt,g=>outerwear(g,shirt))
  else wear(a.body,'badge-'+shirt,g=>{for(const s of [-1,1])badge(g,shirt,s)})
  if(!uniform)wear(a.body,'collar-'+shirt,g=>chest(g,shirt))
 }
 if(shoe)for(const foot of a.animateLegs.feet)
  wear(foot.shoeAnchor,'shoe-'+shoe,g=>shoeTrim(g,shoe))
}
