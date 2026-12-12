import {T,pi,TAU,clamp,V,rnd,pick,lerp,tint,env,paint,canvasMap,mesh,group,ball,box,stem,tube,curve,torus,shadow,surface,bake} from './art.js'
import {daisy} from './bulba.js'
const leaf=c=>paint(c,{foliage:true,rim:.13})
const bark=0x9d623e,rail=0xf6c587
const pond=[5.18,-6.4,4.18,2.99]
const wet=(x,z)=>Math.hypot((x-pond[0])/pond[2],(z-pond[1])/pond[3])
function sky(scene){
 const dome=new T.Mesh(new T.SphereGeometry(64,44,24),new T.ShaderMaterial({
  side:T.BackSide,uniforms:env,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 dir;uniform float day; void main(){vec3 v=normalize(dir);float y=smoothstep(-.06,.37,v.y); vec3 c=mix(vec3(1.,.987,.794),vec3(.28,.751,.987),pow(y,.59));c+=vec3(.14,.07,.036)*pow(max(0.,dot(v,normalize(vec3(-.54,.28,-1.)))),10.);gl_FragColor=vec4(mix(mix(vec3(.36,.412,.685),vec3(.066,.113,.284),pow(y,.57)),c,day),1.);}'
 }));scene.add(dome)
 const clouds=group(scene)
 const milk=paint(0xfffefe,{flat:.76})
 for(let i=0;i<23;i++){
  const a=TAU*i/23-.042,c=group(clouds,25*Math.sin(a),rnd(3.3,8),-25*Math.cos(a));c.rotation.y=-a
  const s=rnd(.59,1.38);c.scale.set(s,s*.8,s)
  ball(c,milk,0,0,0,3.45,.45,.86)
  for(let j=-2;j<=2;j++)ball(c,milk,j*.925,rnd(0,.42),rnd(-.4,.4),rnd(1,1.4),rnd(.62,1.03)*(2.18-Math.abs(j)*.6),1.23,14)
 }
 bake(clouds)
 const stars=group(scene)
 for(let i=0;i<270;i++){
  const a=rnd(0,TAU);ball(stars,paint(0xfffbae,{glow:1,flat:1}),23*Math.sin(a),rnd(2,14),23*Math.cos(a),rnd(.015,.069),.065,.04,6)
 }
 bake(stars)
 const dirigible=group(scene,5.9,5.28,-17.4)
 const canopy=surface(84,36,(u,v)=>{
  const a=u*TAU,r=Math.pow(Math.sin(v*pi),.58)*(.74+.58*v)*(.997+.031*Math.cos(12*a))
  return [r*Math.sin(a),v*2.68,r*Math.cos(a)]
 },(x,y,z,i)=>tint((i%85/7|0)%2===0?0xff8464:0xfff7bd))
 mesh(dirigible,canopy,0xffffff)
 tube(dirigible,bark,0,-.48,0,.27,.193,.36,8)
 for(let i of [-1,1])stem(dirigible,bark,[i*.21,-.33,0],[i*.32,.24,0],.016)
 bake(dirigible)
 return t=>{clouds.rotation.y=Math.sin(t*.025)*.12;stars.visible=env.day.value<.52;dirigible.position.y=5.45+.22*Math.sin(t*.64);dirigible.position.x=2.41+Math.sin(t*.099)*1.3}
}
function ground(scene){
 const hills=group(scene)
 for(let i=0;i<30;i++){
  const a=i*TAU/30,d=rnd(26,32)
  ball(hills,pick([0x76c890,0x53b498,0x5aaa91,0x7ac893,0x77c395]),d*Math.sin(a),-.8,d*Math.cos(a),rnd(5,10),rnd(3.4,6.95),rnd(3.6,6.3),20)
 }
 for(let i=0;i<15;i++){
  const a=i*TAU/15,d=rnd(20.5,24.5)
  ball(hills,pick([0x99d761,0x9ed968,0x86cd63]),d*Math.sin(a),-.91,d*Math.cos(a),rnd(5,8),rnd(2,3.54),rnd(3,6))
 }
 bake(hills)
 const terrain=new T.PlaneGeometry(70,70,120,120).rotateX(-pi/2)
 const pts=terrain.attributes.position
 for(let i=0;i<pts.count;i++){
  const x=pts.getX(i),z=pts.getZ(i),f=clamp((Math.hypot(x,z)-7.75)/8)
  pts.setY(i,f*(.48+.4*Math.sin(.62*x+.4*z)+.23*Math.sin(.6*z)))
 }
 terrain.computeVertexNormals()
 mesh(scene,terrain,paint(0x94d35c,{grass:true}))
}
// Low bent blades in mixed clumps with a lighter tip. A single draw call for the whole field.
function grass(scene){
 const p=[],ns=[],uv=[],color=[],ix=[]
 const swatch=[0x84c842,0xa4d844,0x6ab742,0x85ca45,0xc4e75c,0x68b94c,0x94d347]
 for(let i=0;i<11000;i++){
  const x=rnd(-10,10),z=rnd(-9,8)
  if(wet(x,z)<1.02)continue
  const hero=Math.hypot(x,z*.83),len=rnd(.038,.139)*(hero<2.2?.38:1),c=tint(pick(swatch))
  const scale=.95+.057*Math.sin(x*3.1+z*1.5)+.032*Math.sin(z*4.6)
  for(let k=0;k<3;k++){
   const px=x+rnd(-.11,.11),pz=z+rnd(-.081,.081),a=rnd(0,TAU),w=rnd(.013,.033),h=len*rnd(.45,1.14)
   const dx=w*Math.cos(a),dz=w*Math.sin(a),l=h*rnd(.18,.91)
   const u=l*Math.sin(a),v=-l*Math.cos(a)
   const n=p.length/3
   p.push(px-dx,-.018,pz-dz,px+dx,-.018,pz+dz,px-dx*.71+u*.3,h*.59,pz-dz*.71+v*.3,px+dx*.71+u*.3,h*.59,pz+dz*.71+v*.3,px+u,h,pz+v)
   for(let j=0;j<5;j++){
    const s=scale*[.85,.85,1,1,1.07][j];color.push(s*c.r,s*c.g,s*c.b)
    ns.push(0,.92,.33);uv.push(0,j<2?0:j<4?.33:1)
   }
   ix.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,list,count] of [['position',p,3],['normal',ns,3],['pigment',color,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(list,count))
 g.setIndex(ix);mesh(scene,g,paint(0xffffff,{wind:true,flat:.55}))
}
function flowers(scene){
 const garden=group(scene)
 const bloom=[0xfffceb,0xfffce8,0xffda49,0xff889b,0xfff8fc]
 // Reuse single flower meshes while scattering tiny patches around the field.
 const patterns=bloom.map(c=>{
  const t=group()
  stem(t,0x62aa3c,[0,0,0],[0,.34,0],.013,.01,5)
  daisy(t,0,.35,0,.118,c).rotation.x=-.68
  ball(t,0x73bc3c,.055,.13,0,.091,.032,.043,7).rotation.z=.57
  ball(t,0x579d40,-.057,.097,.025,.08,.03,.045,7).rotation.z=-.51
  return bake(t).children.find(o=>o.isMesh)
 })
 function patch(x,z,n,s,c){
  for(let j=0;j<n;j++){
   const dx=x+rnd(-.53,.53),dz=z+rnd(-.38,.38)
   if(wet(dx,dz)<1)continue
   const flower=patterns[c??Math.floor(rnd(0,bloom.length))].clone()
   flower.position.set(dx,0,dz);flower.rotation.set(0,rnd(-1.13,1.13),rnd(-.41,.41));flower.scale.setScalar(rnd(.52,1.08)*s);garden.add(flower)
  }
 }
 for(let i=0;i<87;i++){
  const x=rnd(-8,8),z=rnd(-7.6,6)
  if((Math.abs(x)<2.05&&z>-3&&z<3.8)||Math.hypot(Math.abs(x)-3.5,z+2.24)<1.45)continue
  patch(x,z,4,rnd(.48,.99))
 }
 for(const a of [[-2.65,1.71,8,1.11,1],[2.25,1.65,5,1,2],[3.81,1.89,9,1.2,0],[-4.3,1,7,1.26,3],[1.79,-.62,5,.8,0],[-1.73,-.41,4,.72,2],[-5.5,-2.9,9,1.3,2]])patch(...a)
 bake(garden)
}
function trees(scene){
 const lush=group(scene),fruit=[],near=[]
 function tree(x,z,s,kind){
  const close=Math.hypot(x,z)<14
  const g=group(close?scene:lush,x,0,z);g.scale.setScalar(s)
  if(close)near.push({g,x,z,r:2.47*s,parts:[]})
  const green=leaf(pick([0x64b74e,0x58b950,0x89c537,0x6aba47]))
  tube(g,bark,0,1.2,0,.22,.375,2.63,10)
  for(let i=0;kind!==0&&i<4;i++){
   const a=i*1.57+.45;stem(g,bark,[0,1.38,0],[1.24*Math.sin(a),2.98,1.16*Math.cos(a)],.179,.096)
   stem(g,bark,[0,.58,0],[.59*Math.sin(a),.01,.59*Math.cos(a)],.22,.075)
  }
  if(kind===0){
   for(let i=0;i<3;i++){
    tube(g,leaf([0x329c64,0x52af5f,0x73c257][i]),0,2.39+i*.78,0,.086,1.23-i*.21,2.16-i*.114,9)
    ball(g,green,0,1.45+i*.79,0,1.22-i*.21,.24,1.22-i*.21,10)
   }
  }else{
   for(let j=0;j<8;j++){
    const a=j*2.4,rad=j>4?.66:1.05
    ball(g,j>4?leaf(0x89c942):green,Math.sin(a)*rad,2.81+(j>4?.94:0)+rnd(-.28,.26),Math.cos(a)*rad,1.24,rnd(1.09,1.46),1.22,14)
   }
   for(let j=0;j<(kind===2?44:11);j++){
    const a=rnd(0,TAU),b=rnd(-.6,1.29),rad=1.94*Math.cos(b)
    ball(g,leaf(pick([0x8bd147,0x7cc540,0x9bda4a,0x60b84a])),rad*Math.sin(a),3.2+Math.sin(b)*1.56,rad*Math.cos(a),.44,.41,.45,9)
   }
  }
  if(kind===2){
   for(let j=0;j<12;j++){
    const a=j*2.39,r=2.12,k=group(scene,x+s*r*Math.sin(a),s*(2.45+.63*Math.cos(j*4.4)),z+s*r*Math.cos(a))
    k.scale.setScalar(s*.7);apple(k);fruit.push(k);if(close)near.at(-1).parts.push(k)
   }
  }
  if(close)bake(g)
  if(Math.hypot(x,z)<16)shadow(scene,x+.73,z,5*s,4.7*s,.3,.026)
 }
 for(let i=0;i<43;i++){
  const a=i*TAU/43,d=rnd(15,19.2)
  tree(Math.sin(a)*d,Math.cos(a)*d,rnd(.39,.983),i%3===1?0:1)
 }
 tree(7.72,-3.68,1.42,2);tree(-8.2,-4.69,1.28,2)
 tree(10.15,3.5,1.4,1);tree(-9,4.52,1.14,1)
 tree(5.57,12.01,1.17,2);tree(-6.33,9.7,1,0)
 tree(8.01,-13.44,.87,0)
 tree(-10.6,-11.7,.89,0)
 for(let i=0;i<74;i++){
  const a=TAU*i/74,r=rnd(9.68,12.9),x=Math.sin(a)*r,z=Math.cos(a)*r
  if(z<0&&Math.abs(x)<6.5)continue
  for(let j=0;j<4;j++)ball(lush,leaf(pick([0x48b367,0x64c34a,0x6aa535,0x7ec944])),x+rnd(-.8,.8),.38,z+rnd(-.5,.5),.88,rnd(.58,1.24),.81,9)
 }
 bake(lush);return {fruit,near}
}
export function apple(g){
 const yum=paint(0xff4a46,{shine:.24,rim:.085})
 ball(g,yum,-.046,0,0,.151,.18,.167);ball(g,yum,.046,0,0,.155,.18,.167)
 stem(g,0x945631,[0,.12,0],[.061,.291,0],.023)
 ball(g,0x73bc4b,-.073,.243,0,.135,.058,.061).rotation.z=-.36
 return bake(g)
}
function windmill(scene){
 const house=group(scene,-6.9,0,-11.8);house.rotation.y=.26
 const p=group(house),stucco=0xffeca8,plank=0xab5631,red=0xe74b30,white=0xfff6db
 tube(p,stucco,0,2.055,0,1.03,1.42,4.1,28)
 tube(p,plank,0,.174,0,1.447,1.48,.35,28)
 for(let j=0;j<3;j++)tube(p,[0xb93f25,red,0xf96037][j],0,4.297+j*.46,0,1.01-.484*j,1.59-.49*j,.69,28)
 ball(p,plank,0,5.627,0,.113);stem(p,plank,[0,5.5,0],[0,6.23,0],.045)
 box(p,red,.384,6.04,0,.771,.39,.064)
 const glass=paint(0x4e747a,{glow:.81})
 for(let a of [0,-1.38,1.38]){
  const g=group(p);g.rotation.y=a
  for(let h of [1.196,2.869]){
   const door=!a&&h<2,z=h<2?1.356:1.163
   box(g,plank,0,h-(door?.38:0),z,door?.767:.593,door?1.61:.758,.144)
   if(door){ball(g,0xffcb56,.226,h-.38,z+.12,.08);continue}
   box(g,glass,0,h,z+.089,.44,.579,.05)
   box(g,white,0,h,z+.138,.052,.61,.033);box(g,white,0,h,z+.137,.46,.054,.035)
   box(g,plank,0,h-.386,z+.083,.736,.092,.27)
  }
 }
 const rotor=group(house,3.8e-2,3.98,1.63)
 for(let i=0;i<4;i++){
  const k=group(rotor);k.rotation.z=i*pi/2
  box(k,plank,0,1.294,0,.096,2.81,.12)
  box(k,white,.272,1.742,-.039,.516,1.784,.066)
  for(let j=0;j<6;j++)box(k,0xd88c54,.255,.86+.35*j,.004,.53,.045,.038)
  box(k,0xc57143,.526,1.75,.024,.063,1.84,.063)
 }
 ball(rotor,plank,0,0,.061,.327,.327,.24);ball(rotor,0xffc551,0,0,.291,.188)
 bake(rotor);bake(p);shadow(scene,-6,-11.7,6,4)
 return rotor
}
function fence(scene){
 const g=group(scene)
 for(const [x,z,n,ang] of [[-12,-8.9,11,-.034],[3.26,-10.28,7,.18],[-8.5,7.89,7,.099],[4.34,8.66,6,-.35]]){
  const row=group(g,x,0,z);row.rotation.y=-ang
  for(let j=0;j<n;j++){
   const k=group(row,j*1.33,0,0);k.rotation.z=rnd(-.033,.033)
   box(k,rail,0,.56,0,.178,1.18,.184);tube(k,0xdf995a,0,1.22,0,.035,.16,.144,4).rotation.y=.785
   if(j<n-1)for(let y of [.438,.87])box(k,rail,.665,y,-.061,1.36,.149,.097)
  }
 }
 bake(g)
}
function lake(scene){
 const [x,z,w,d]=pond,p=group(scene,x,0,z)
 const water=paint(0x62dbea,{shine:.12,flat:.54})
 ball(p,0xf5db92,0,.005,0,w+.14,.038,d+.14,64)
 ball(p,water,0,.04,0,w,.033,d,64)
 for(let j=0;j<44;j++){
  const a=rnd(0,TAU),s=rnd(.083,.398)
  ball(p,pick([0xc7cabc,0x95b2a9,0xeee4c5]),w*Math.sin(a),.071,d*Math.cos(a),s,s*.6,s*.81,10)
 }
 for(let j=0;j<10;j++){
  const a=j*2.399,r=rnd(.6,.87),k=group(p,w*Math.cos(a)*r,.103,d*Math.sin(a)*r)
  ball(k,0x62b762,0,0,0,.32,.032,.284,13)
  if(j%2)daisy(k,0,.096,0,.178,0xff9ac7).rotation.x=-1.337
 }
 bake(p)
 const ripples=group(scene,x,.088,z)
 for(let j=0;j<34;j++){
  const a=rnd(0,TAU),r=rnd(.22,.91)
  ball(ripples,paint(0xdffefa,{flat:.9}),w*Math.cos(a)*r,0,d*Math.sin(a)*r,rnd(.09,.4),.0055,.026,7)
 }
 bake(ripples)
 return ripples
}
function pennants(scene){
 const p=group(scene)
 for(let i of [-1,1])stem(p,bark,[-4.6+i*2.59,0,8.33],[-4.6+i*2.59,2.668,8.33],.082)
 curve(p,0xffefa3,[[-7.19,2.61,8.33],[-4.6,2.01,8.33],[-2.01,2.61,8.33]],.022)
 for(let i=-5;i<=5;i++)tube(p,[0xff7169,0xffdb51,0x5ccbea][(i+5)%3],-4.6+i*.44,1.82+.017*i*i,8.33,.208,0,.438,4)
 const blanket=group(p,-4,.021,5.84)
 for(let i=0;i<8;i++)for(let j=0;j<6;j++)box(blanket,(i+j)%2?0xff7670:0xfffaf3,i*.38,.009,j*.38,.382,.03,.382)
 box(blanket,0xca8541,.51,.319,.51,.81,.6,.72);torus(blanket,bark,.51,.66,.51,.296,.05)
 bake(p)
}
export function balloon(parent,x,y,z,c){
 const g=group(parent,x,y,z)
 const m=paint(c,{rim:.21,shine:.33})
 ball(g,m,0,0,0,.357,.455,.352,26)
 tube(g,m,0,-.452,0,.027,.069,.112)
 curve(g,0xfffee7,[[0,-.45,0],[.042,-1,0],[-x*.51,-1.42,0],[-x,-y,0]],.009)
 return bake(g)
}
function bunch(scene){
 const g=group(scene,-4.88,.027,-2.93)
 balloon(g,-.38,2.63,-.15,0xff6270);balloon(g,.085,2.989,-.2,0xffc735);balloon(g,.383,2.346,.092,0x5ab4fe)
 box(g,bark,0,.116,0,.22,.232,.22)
 return g
}
function butterflies(scene){
 const daylight=group(scene),flies=[]
 for(let i=0;i<13;i++){
  const g=group(daylight),w=[],b=pick([0xffad32,0xff849a,0xffdd53,0x67befa])
  const x=i===0?-1.72:(i%2?1:-1)*rnd(4.35,7.5),y=i===0?2.135:rnd(.33,1.56),z=i===0?.386:rnd(-6,-2.85)
  ball(g,0x683d37,0,0,0,.015,.088,.016,8).rotation.x=-.5
  for(let j of [-1,1]){
   const k=group(g);w.push(k)
   ball(k,b,j*.075,.047,0,.074,.107,.022,9).rotation.z=j*-.55
   ball(k,b,j*.045,-.04,0,.064,.05,.023,9)
   ball(k,0xfff9df,j*.1,.075,.017,.02,.032,.009,7)
   bake(k)
  }
  flies.push(t=>{
   const f=t*(i===0?.76:1)+i*23
   g.position.set(x+.26*Math.sin(f*1.3),y+.123*Math.sin(f*2.27)+.061*Math.cos(f*3),z+.31*Math.cos(f))
   g.rotation.set(-.29,.72*Math.sin(f*.97),.35*Math.cos(f*1.83))
   w[0].rotation.y=1.22*Math.sin(t*18+i);w[1].rotation.y=-w[0].rotation.y
  })
 }
 return (t,concert)=>{
  daylight.visible=!concert&&env.day.value>.5
  if(daylight.visible)flies.forEach(fn=>fn(t))
 }
}
export function meadow(scene){
 const air=sky(scene);ground(scene);grass(scene);flowers(scene)
 const {fruit,near}=trees(scene),rotor=windmill(scene),ripples=lake(scene),helium=bunch(scene),wings=butterflies(scene)
 fence(scene);pennants(scene)
 let boost=0
 return {fruit,rotor,helium,clearView(cam,to,stall){
  const dx=cam.x-to.x,dz=cam.z-to.z
  function blocks(x,z,r){
   const f=clamp(((x-to.x)*dx+(z-to.z)*dz)/(dx*dx+dz*dz))
   return f>.15&&Math.hypot(x-to.x-f*dx,z-to.z-f*dz)<r
  }
  for(const {x,z,g,r,parts} of near){
   g.visible=!blocks(x,z,r)
   for(const o of parts)o.visible=g.visible&&o.userData.ready===undefined
  }
  for(let g of [rotor.parent,stall,helium])g.visible=!blocks(g.position.x,g.position.z,g===helium?1.085:2.51)
 },spin(){boost=6},tick(t,dt,concert){
  air(t);wings(t,concert)
  rotor.rotation.z+=dt*(.245+boost);boost*=Math.exp(-dt*1.05)
  ripples.position.x=5.18+.13*Math.sin(t*1.9)
  helium.rotation.z=.05*Math.sin(1.37*t)
 }}
}
