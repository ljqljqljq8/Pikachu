import {T,pi,TAU,clamp,lerp,V,surface,mesh,paint,tint} from './art.js'

// The two lip loops are rows in the head itself. Every part of the oral
// cavity uses the same boundary samples, even while the jaw is moving.
const NX=208, SIDE=22, A=SIDE*TAU/NX, H=.836
const sq=x=>x*x
function fade(x){x=clamp(x);return x*x*(3-2*x)}
const bell=x=>Math.exp(-x*x)
function lips(a,open){
 const q=Math.min(1,Math.abs(a)/A)
 const top=-.185+.052*q*q-.026*bell(q/.134)
 const width=Math.pow(1-q*q,.74)
 return [top,lerp(top-.024*width,-.187+.054*q*q-.44*width,open)]
}
function width(y){
 const h=y/H
 return 1.14*Math.pow(Math.max(0,1-h*h),.44)*(1-h*.105)
}
function shell(a,y,open){
 const sn=Math.sin(a),cs=Math.cos(a),t=clamp(y/H,-1,1),b=Math.asin(t)
 const r=Math.sqrt(Math.max(0,1-t*t))
 const q=Math.sqrt(sq(Math.abs(a)-1.16)*.68+sq(b-.818)+.016)
 const ear=.627*Math.pow(Math.max(0,1-(q-.105)/.567),1.9)
 const x=width(y)*sn+Math.sign(a)*ear*.31
 let z=cs*Math.pow(r,.86)*.87*(1-.14*t)-ear*.24
 if(cs>0){
  const abs=Math.abs(x),[up,lo]=lips(a,open)
  const muzzle=.114*bell((y+.131)/.227)*bell(x/.61)
  const cheek=.096*bell((abs-.652)/.302)*bell((y+.168)/.24)
  const rim=fade((A+.143-Math.abs(a))/.28)
  const lip= .041*bell((y-up-.029)/.059)+.053*bell((y-lo+.037)/.066)
  const chin=(.052+.053*open)*bell((y-lo+.109)/.183)
  const dimple=.032*bell((Math.abs(a)-A)/.058)*bell((y-up)/.068)
  const socket=.035*bell((abs-.579)/.202)*bell((y-.179)/.176)
  const nostril=.022*bell((abs-.108)/.032)*bell((y+.034)/.041)
  z+=cs*cs*(muzzle+cheek+rim*(lip+chin)-dimple-socket-nostril)
 }
 return [x,y+ear,z]
}
function skin(open){
 const lower=41,upper=lower+1,rows=upper+61
 const g=surface(NX,rows,(u,v)=>{
  const a=(u-.5)*TAU,[up,lo]=lips(a,open),j=Math.round(v*rows)
  const b=j<upper?lerp(-pi/2,Math.asin(lo/H),1-Math.pow(1-j/lower,1.28)):
    lerp(Math.asin(up/H),pi/2,Math.pow((j-upper)/(rows-upper),1.18))
  const [x,y,z]=shell(a,Math.sin(b)*H,open)
  // Both side meridians extend into blank borders of the atlas. Neither
  // cheek interpolates through facial features onto the rear hemisphere.
  const s=Math.abs(a)<pi/2?.5+x*.4:a>0?.999:.001
  return [x,y,z,s,.4+y*.4]
 },(x,y,z,i)=>{
  const row=Math.floor(i/(NX+1)),u=i%(NX+1)
  const line=Math.min(Math.abs(row-upper),Math.abs(row-lower))
  const crease=.165*bell(line/1.32)*fade((SIDE+2-Math.abs(u-NX/2))/4)
  return (.996-.04*clamp(-z)-.179*clamp((-y-.48)*3.3))*(1-crease)
 })
 const index=g.index.array
 const cut=lower*NX*6
 g.setIndex(new T.BufferAttribute(new index.constructor([...index.subarray(0,cut),...index.subarray(cut+NX*6)]),1))
 g.computeVertexNormals()
 const n=g.attributes.normal,w=NX+1
 function weld(l,r){
  const avg=V().fromBufferAttribute(n,l).add(V().fromBufferAttribute(n,r)).normalize()
  n.setXYZ(l,avg.x,avg.y,avg.z);n.setXYZ(r,avg.x,avg.y,avg.z)
 }
 for(let i=0;i<=NX;i++)if(Math.abs(i-NX/2)>=SIDE)weld(lower*w+i,upper*w+i)
 for(let j=0;j<=rows;j++)weld(j*w,j*w+NX)
 return g
}
// Non-wrapping grids for the inside of the mouth and the corneal caps.
function patch(nx,ny,evalPoint){
 const pos=[],uv=[],shades=[],idx=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,[x,y,z,c=1,s=u,t=v]=evalPoint(u,v),k=j*(nx+1)+i
  pos.push(x,y,z);uv.push(s,t)
  if(typeof c==='number')shades.push(c,c,c);else shades.push(c.r,c.g,c.b)
  if(i<nx&&j<ny)idx.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)
 }
 const g=new T.BufferGeometry()
 for(let [key,arr,size] of [['position',pos,3],['pigment',shades,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
function mouth(open){
 const inner=tint(0x48172b),floor=tint(0x8d3546)
 return patch(SIDE*2,22,(u,v)=>{
  const a=(2*u-1)*A,[up,lo]=lips(a,open)
  const bottom=shell(a,lo,open),top=shell(a,up,open)
  const depth=(.118+open*.245)*Math.pow(Math.max(0,Math.sin(pi*v)*Math.sin(pi*u)),.57)
  return [lerp(bottom[0],top[0],v),lerp(lo,up,v),lerp(bottom[2],top[2],v)-depth,
   inner.clone().lerp(floor,(1-v)**2*.83)]
 })
}
function tongue(open){
 // A rounded tongue rolls back into the throat. Both its crown and depth
 // follow the lower jaw, so the back edge vanishes behind the mouth floor.
 const pink=tint(0xff9094),base=tint(0xbb3f57)
 return surface(36,56,(u,v)=>{
  const k=2*v-1,a=k*A*.842,[up,lo]=lips(a,open)
  const b=shell(a,lo,open),s=shell(a,up,open)
  const r=Math.sqrt(Math.max(0,1-k*k)),angle=-u*TAU
  const f=.138+.387*r*Math.sin(angle)-.028*bell(k/.124)-.112*k*k
  const z=lerp(b[2],s[2],f)-.194+r*.139*Math.cos(angle)
  return [lerp(b[0],s[0],f),lerp(lo,up,f),z]
 },(x,y,z,i)=>{
  const angle=-(i%37)*TAU/36
  const brightness=.34+.36*Math.sin(angle)+.38*Math.cos(angle)-.16*sq(x)
  return base.clone().lerp(pink,clamp(brightness))
 })
}
function tooth(side){
 const a=side*A*.626,up=lips(a,1)[0],[x,y,z]=shell(a,up,1)
 return surface(22,14,(u,v)=>{
  const angle=TAU*u,rad=.067*Math.pow(v,.633)*(1-.086*v)
  const px=rad*Math.sin(angle),pz=.71*rad*Math.cos(angle)
  return [x+px-side*.018*(1-v),y-.108+.14*v,z-.083+pz-.52*px*side+.014*(1-v)]
 },(x,y,z)=>.98-.3*fade((y-up+.06)/.073))
}
// The outline is sampled using the same cubic control points as the ink.
// Each lens meets the cheek at the edge and rises toward the centre.
export function faceDepth(x,y){
 let h=y,a=Math.asin(clamp(x/width(h),-1,1))
 for(let j=0;j<7;j++){
  const [px,py]=shell(a,h,0)
  h+=(y-py)*.54
  a+=(x-px)*.61
 }
 return shell(a,h,0)[2]
}
function eyeCap(side,focus){
 const p=new T.Path()
 if(focus){
  p.moveTo(172,597);p.bezierCurveTo(171,507,207,445,247,443)
  p.bezierCurveTo(306,441,343,520,341,600)
 }else{
  p.moveTo(174,597);p.bezierCurveTo(171,505,214,424,253,423)
  p.bezierCurveTo(303,422,343,516,341,600)
 }
 p.quadraticCurveTo(340,610,332,612);p.quadraticCurveTo(250,632,181,607)
 p.quadraticCurveTo(focus?172:174,605,focus?172:174,597)
 const pts=p.getSpacedPoints(100)
 const g=patch(100,14,(u,v)=>{
  const edge=pts[Math.round(100*u)],k=1.058*(1-v)
  const x=side*(500-lerp(260,edge.x,k))/400
  const y=(600-lerp(535,edge.y,k))/400
  // Invert the deformed skin at each sample, including the base of the ear.
  const z=faceDepth(x,y)+.007+.065*(1-k*k)
  return [x,y,z,1,.5+x*.4,.4+y*.4]
 })
 const n=g.attributes.normal
 for(let i=0;i<n.count;i++){
  const v=V().fromBufferAttribute(n,i)
  if(v.z<0)v.negate()
  if(v.lengthSq()<.01)v.set(side*.35,.18,.9).normalize()
  n.setXYZ(i,v.x,v.y,v.z)
 }
 return g
}
let library
function prototype(){
 if(library)return library
 const poses=[skin,mouth,tongue].map(fn=>[fn(0),fn(1)])
 const eyes=[-1,1].map(side=>[eyeCap(side,false),eyeCap(side,true)])
 library={poses,eyes,teeth:[tooth(-1),tooth(1)]}
 return library
}
function blend(dest,poses,t){
 for(const name of ['position','normal']){
  const d=dest.attributes[name],a=poses[0].attributes[name].array,b=poses[1].attributes[name].array
  for(let i=0;i<d.array.length;i++)d.array[i]=a[i]+t*(b[i]-a[i])
  d.needsUpdate=true
 }
}
export function portrait(head,face){
 const {poses,eyes,teeth}=prototype()
 const parts=poses.map(([rest],i)=>{
  const g=rest.clone(),mat=[face('joy'),paint(0xffffff,{flat:.73}),paint(0xffffff,{flat:.338,shine:.068})][i]
  const obj=mesh(head,g,mat)
  obj.name=['cheeks','mouth-interior','tongue'][i]
  obj.frustumCulled=false
  return obj
 })
 const fangs=teeth.map(g=>mesh(head,g,paint(0xfff6dc,{flat:.39,shine:.085})))
 const caps=eyes.map(([g])=>mesh(head,g,face('joy',true)))
 let amount=.705,prev=-1
 return (mood,t,dt,iris)=>{
  const joyful=['happy','party','dance','love'].includes(mood)
  const target=mood==='sleep'||mood==='focus'?0:mood==='chew'?.123+.122*Math.cos(16*t):joyful||mood==='jump'||mood==='bite'?1:.705
  amount=dt?lerp(amount,target,1-Math.exp(-dt*23)):target
  if(Math.abs(target-amount)<.001)amount=target
  if(amount!==prev){
   for(let i=0;i<3;i++)blend(parts[i].geometry,poses[i],amount)
   parts[2].visible=amount>.262
   for(const o of fangs){
    const scale=fade((amount-.13)/.48)
    o.visible=scale>.015;o.scale.y=scale;o.position.y=-.16*(1-scale)
   }
   prev=amount
  }
  parts[0].material=face(mood)
  for(let i=0;i<2;i++){
   const o=caps[i]
   o.visible=!joyful&&mood!=='blink'&&mood!=='sleep'&&!(mood==='wink'&&i===0)
   if(o.visible){o.geometry=eyes[i][+(mood==='focus')];o.material=face(mood==='focus'?'focus':'joy',true,iris)}
  }
 }
}
