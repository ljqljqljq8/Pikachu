import {tailor} from './tailoring.js'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import {T,TAU,pi,clamp,group,paint,mesh,surface,shadow,bake} from './art.js'

const paws=[-1,1].flatMap(side=>[true,false].map(front=>({
 side,front,x:side*(front?.64:.678),z:front?.69:-.856
})))
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const slope=x=>x<=0||x>=1?0:6*x*(1-x)
const union=(a,b,k)=>{const t=Math.max(0,k-Math.abs(a-b));return Math.min(a,b)-.25*t*t/k}
function limb(x,y,z,front){
 const center=front?.64:.678
 const h=(y-.53)/.524
 const rx=(x-center)/(front?.342:.364)
 const rz=(z-(front?.69:-.856)-.069*(1-smooth(y/.68)))/(front?.362:.374)
 const yy=h<0?h**6:h*h*h*h
 return (Math.sqrt(rx*rx+rz*rz+yy)-1)*.35
}
function field(x,y,z){
 const torso=(Math.sqrt((x/.953)**2+((y-.843)/.683)**2+((z+.18)/1.195)**2)-1)*.78
 const shoulder=limb(x,y,z,z>-.08)
 return union(torso,shoulder,.159)
}
// A single smooth implicit surface includes chest, belly, shoulders and feet.
// Extract it once at startup, sharing both the topology and bind pose.
function buildBody(){
 const res=74,iso=new MarchingCubes(res,paint(0xffffff),false,false,70000)
 const sx=1.23,sy=.913,sz=1.478
 iso.isolation=0
 for(let k=0;k<res;k++)for(let j=0;j<res;j++)for(let i=0;i<res;i++){
  const x=Math.abs((2*i/res-1)*sx),y=(2*j/res-1)*sy+.804,z=(2*k/res-1)*sz-.115
  iso.field[i+res*(j+res*k)]=-field(x,y,z)
 }
 iso.update()
 const xyz=[],norm=[],idx=[],pigment=[],weld=new Map()
 const p=iso.positionArray,n=iso.normalArray
 for(let i=0;i<iso.count*3;i+=3){
  const x=p[i]*sx,y=p[i+1]*sy+.804,z=p[i+2]*sz-.115
  const key=p[i]+','+p[i+1]+','+p[i+2]
  let index=weld.get(key)
  if(index===undefined){
   index=xyz.length/3;weld.set(key,index)
   xyz.push(x,y,z)
   const a=n[i]/sx,b=n[i+1]/sy,c=n[i+2]/sz,length=Math.hypot(a,b,c)||1
   norm.push(a/length,b/length,c/length)
   const occlusion=1-.233*smooth((y-.27)/.64)-.073*smooth((.137-y)/.12)-.076*smooth((.49-Math.abs(x))/.46)
   pigment.push(occlusion,occlusion,occlusion)
  }
  idx.push(index)
 }
 iso.geometry.dispose()
 // Even out very short edges around grid corners before bending the skin.
 // Only move vertices along their local tangent planes.
 const sums=new Float64Array(xyz.length),degree=new Uint16Array(xyz.length/3)
 for(let pass=0;pass<3;pass++){
  sums.fill(0);degree.fill(0)
  for(let t=0;t<idx.length;t+=3)for(let j=0;j<3;j++){
   const q=idx[t+j],r=3*idx[t+(j+1)%3];degree[q]++
   for(let k=0;k<3;k++)sums[q*3+k]+=xyz[r+k]
  }
  for(let i=0;i<xyz.length;i+=3){
   const d=degree[i/3]
   let proj=0
   for(let k=0;k<3;k++)proj+=norm[i+k]*(sums[i+k]/d-xyz[i+k])
   for(let k=0;k<3;k++)xyz[i+k]+=.43*(sums[i+k]/d-xyz[i+k]-proj*norm[i+k])
  }
 }

 const g=new T.BufferGeometry()
 g.setIndex(idx)
 for(const [key,data] of [['position',xyz],['normal',norm],['pigment',pigment],['restPoint',xyz]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(xyz.length/3*2),2))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.78,0),2.22)
 const weights=new Float32Array(xyz.length/3*5)
 for(let i=0,w=0;i<xyz.length;i+=3,w+=5){
  const x=xyz[i],y=xyz[i+1],z=xyz[i+2]+.085
  const X=(Math.abs(x)-.102)/.387,Y=(.975-y)/.764,Z=Math.abs(z)/.556
  const a=smooth(X),b=smooth(Y),c=smooth(Z)
  weights[w]=(x<0?0:2)+(z>=0?0:1)
  weights[w+1]=a*b*c
  weights[w+2]=slope(X)*Math.sign(x)*b*c/.387
  weights[w+3]=-a*slope(Y)*c/.764
  weights[w+4]=a*b*slope(Z)*Math.sign(z)/.556
 }
 return {g,weights}
}
// Colour patches are defined in rest space. They stretch with the skin and
// cannot hover in front of a foot or disappear inside a moving shoulder.
function coat(){
 const m=paint(0x72dfc2,{shine:.038,rim:.164})
 m.vertexShader='attribute vec3 restPoint; varying vec3 localP;\n'+m.vertexShader.replace('vUv=uv;','localP=restPoint;vUv=uv;')
 m.fragmentShader=`
 varying vec3 localP;
 float marking(vec2 d,vec2 size,float turn){
  vec2 p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*d/size;
  float r=length(p);
  float tri=1.+.105*sin(3.*atan(p.y,p.x)+.24);
  float dist=r-tri;
  float aa=clamp(fwidth(dist),.028,.17);
  return 1.-smoothstep(-aa,aa,dist);
 }
 `+m.fragmentShader.replace('vec3 c=base*vTint;',`
 vec3 p=localP; p.x=abs(p.x);
 bool fore=p.z>-.085;
 float x=p.x-(fore?.64:.678);
 float z=p.z-(fore?.69:-.856);
 float lobe=dot(vec2(x,z),vec2(.69,-.72));
 float legPatch=marking(vec2(lobe-.017,p.y-.416),vec2(.112,.092),.38)
              +marking(vec2(lobe-.211,p.y-.245),vec2(.063,.056),-.32);
 legPatch*=smoothstep(.13,.28,x+z);
 float flank=marking(vec2(p.z+.168,p.y-.851),vec2(.134,.111),-.46)
            +marking(vec2(p.z+.413,p.y-.733),vec2(.067,.071),.38);
 vec3 c=mix(base,vec3(.133,.526,.457),min(1.,legPatch+flank))*vTint;
 `)
 return m
}
let bind,material,claw
function pawParts(parent){
 const g=group(parent)
 if(!claw)claw=surface(18,12,(u,v)=>{
  const a=-TAU*u,r=.069*Math.pow(Math.max(0,1-v),.411)*(1+.168*Math.sin(pi*v))
  return [r*Math.sin(a),.149-.088*v+.765*r*Math.cos(a),.315+.147*v+.435*r*Math.cos(a)]
 })
 for(let j=-1;j<=1;j++){
  const tooth=mesh(g,claw,paint(0xfff8df,{shine:.048,flat:.09}),.144*j,0,-.036*j*j)
  tooth.rotation.y=.164*j;tooth.position.x-=.054*j
 }
 return bake(g)
}
// Find the triangle on the toe directly under a lace or flower. The
// back paws flex into the belly, so a rigid offset from the ankle would
// leave the decoration floating at one end of a long step.
function pinToe(foot,base,indices){
 const x=foot.x,y=.126
 let best=-Infinity,points
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
  if(Math.abs(base[a]-x)>.15||Math.abs(base[a+1]-y)>.1||Math.abs(base[a+2]-foot.z)>.65)continue
  const ax=base[a],ay=base[a+1],dx=x-ax,dy=y-ay
  const bx=base[b]-ax,by=base[b+1]-ay,cx=base[c]-ax,cy=base[c+1]-ay
  const area=bx*cy-by*cx
  if(Math.abs(area)<1e-10)continue
  const v=(dx*cy-dy*cx)/area,w=(bx*dy-by*dx)/area,u=1-v-w
  if(Math.min(u,v,w)<-1e-6)continue
  const z=u*base[a+2]+v*base[b+2]+w*base[c+2]
  if(z>best){points=[[a,u],[b,v],[c,w]];best=z}
 }
 if(!points)throw Error('Shoe surface missing')
 const axis=new T.Vector3(0,0,1),normal=new T.Vector3()
 return (p,n)=>{
  const g=foot.shoeAnchor
  g.position.setScalar(0);normal.setScalar(0)
  for(const [a,r] of points){
   g.position.x+=r*p[a];g.position.y+=r*p[a+1];g.position.z+=r*p[a+2]
   normal.x+=r*n[a];normal.y+=r*n[a+1];normal.z+=r*n[a+2]
  }
  g.quaternion.setFromUnitVectors(axis,normal.normalize())
 }
}
export function makeBody(rig,pivot){
 bind??=buildBody();material??=coat()
 const geom=bind.g.clone(),body=mesh(rig,geom,material)
 body.name='continuous-body'
 const weights=bind.weights
 let base=bind.g.attributes.position.array,norm=bind.g.attributes.normal.array,cutter
 const pos=geom.attributes.position,normal=geom.attributes.normal
 pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 const feet=paws.map(({x,z,front,side})=>({
  x,z,front,side,claws:pawParts(rig),shoeAnchor:group(rig),shade:shadow(pivot,x,z,.98,.93,.33,.021)
 }))
 // Stance covers half a stride. Its linear backward travel cancels forward
 // motion. On the return stroke the foot clears the ground before advancing.
 function pose(roll,bob,phase,w,jump,lift,stride,lateral=0){
  const ca=Math.cos(roll),sa=Math.sin(roll)
  for(let foot of feet){
   const {x,z,front,side,claws,shade}=foot
   const cycle=(phase/TAU+(side>0?.5:0)+(front?0:.565))%1
   const swing=cycle>.5,u=swing?(cycle-.5)*2:cycle*2
   const up=swing?Math.sin(pi*u)**2:0
   const shift=(swing?smooth(u)-.5:.5-u)*stride*.5*w
   const angle=up*Math.cos(pi*u)*.37*w+jump*(front?-.214:.127)
   const dx=shift*.54*lateral+.029*side*up*w
   const dz=shift*(1-Math.abs(lateral))+jump*(front?.085:-.052)
   const dy=up*(front?.168:.155)*w+.11*jump
   Object.assign(foot,{dx,dy,dz,s:Math.sin(angle),c:Math.cos(angle)})
   claws.position.set(x+dx,dy,z+dz);claws.rotation.x=angle
   shade.position.set(x+dx,.021,z+dz+.048)
   shade.material.opacity=.33*clamp(1-(dy+lift)*3.3)
  }
  const p=pos.array,n=normal.array
  for(let i=0,j=0;i<p.length;i+=3,j+=5){
   const x=base[i],y=base[i+1],z=base[i+2],a=norm[i],b=norm[i+1],c=norm[i+2]
   const X=ca*x-sa*y,Y=sa*x+ca*y+bob
   const k=weights[j+1],foot=feet[weights[j]]
   const dx=x+foot.dx-X,dy=y*foot.c-(z-foot.z)*foot.s+foot.dy-Y
   const dz=(z-foot.z)*(foot.c-1)+y*foot.s+foot.dz
   p[i]=X+k*dx;p[i+1]=Y+k*dy;p[i+2]=z+k*dz
   // Include the weight gradient in the inverse-transpose for the bend.
   const nx=(ca*a-sa*b)*(1-k)+k*a
   const ny=(sa*a+ca*b)*(1-k)+k*(foot.c*b-foot.s*c)
   const nz=c*(1-k)+k*(foot.s*b+foot.c*c)
   const gx=weights[j+2],gy=weights[j+3],gz=weights[j+4]
   const bend=(nx*dx+ny*dy+nz*dz)/Math.max(.32,1+gx*dx+gy*dy+gz*dz)
   n[i]=nx-gx*bend;n[i+1]=ny-gy*bend;n[i+2]=nz-gz*bend
  }
  for(const foot of feet)foot.pin?.(p,n)
  pos.needsUpdate=normal.needsUpdate=true
 }
 pose.feet=feet
 pose.fit=(shirt,shoe)=>{
  if(!shirt&&!shoe){
   body.material=material;base=bind.g.attributes.position.array;norm=bind.g.attributes.normal.array
  }else{
   cutter??=tailor(bind.g,material)
   const cloth=cutter.fit(shirt,shoe)
   geom.setAttribute('seams',cloth.cut);body.material=cloth.material;base=cloth.base;norm=cloth.norm
  }
  for(const foot of feet){
   foot.claws.visible=!shoe
   if(foot.shoe!==shoe)foot.pin=shoe?pinToe(foot,base,geom.index.array):null
   foot.shoe=shoe
  }
 }
 return pose
}
