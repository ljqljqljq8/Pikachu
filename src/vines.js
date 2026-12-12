import {T,V,pi,clamp,paint,mesh,ball} from './art.js'

// Both vines start in the moving shoulder under the bulb. Reuse the vertex
// buffers and transport each tube's frame along its centreline as the tip moves.
const green=paint(0x13743e,{rim:.045,shine:.085})
function tendril(scene){
 const pts=Array.from({length:8},(_,i)=>V(i,0,0))
 const path=new T.CatmullRomCurve3(pts),steps=52,sides=12
 const tube=mesh(scene,new T.TubeGeometry(path,steps,.083,sides),green)
 tube.frustumCulled=false
 const tip=ball(scene,green,0,0,0,.105,.105,.167,22)
 const dir=V(),n=V(),b=V(),p=V(),off=V(),axis=V(0,0,1)
 const {position,normal}=tube.geometry.attributes
 return function shape(knots,scale){
  for(let i=0;i<pts.length;i++)pts[i].copy(knots[i])
  n.set(0,1,0)
  for(let i=0;i<=steps;i++){
   const u=i/steps,r=(.098-.045*u+.015*clamp((u-.91)/.09))*scale
   path.getPoint(u,p);path.getTangent(u,dir)
   if(i===0&&Math.abs(n.dot(dir))>.9)n.set(1,0,0)
   b.crossVectors(dir,n).normalize();n.crossVectors(b,dir)
   for(let j=0;j<=sides;j++){
    const a=2*pi*j/sides,k=i*(sides+1)+j
    off.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a))
    normal.setXYZ(k,off.x,off.y,off.z);off.multiplyScalar(r).add(p)
    position.setXYZ(k,off.x,off.y,off.z)
   }
  }
  normal.needsUpdate=position.needsUpdate=true
  tip.position.copy(p);tip.quaternion.setFromUnitVectors(axis,dir)
  tip.scale.set(.092*scale,.092*scale,.139*scale)
 }
}
export function vines(scene,doc,bud){
 const left=tendril(scene),right=tendril(scene)
 const local=(x,y,z)=>V(x,y,z).applyMatrix4(doc.rig.matrixWorld)
 const onBud=(x,y,z)=>V(x,y,z).applyMatrix4(bud.matrixWorld)
 const root=side=>[local(.61*side,1.37,-.52),local(1.036*side,1.395,-.493)]
 function grasp(){return [onBud(-.193,-.226,-.006),onBud(-.15,-.251,.097),onBud(-.018,-.238,.157)]}
 function prepare(){
  doc.rig.updateWorldMatrix(true,false);bud.updateWorldMatrix(true,false)
 }
 function seated(t,depth,aspect){
  prepare()
  const wave=Math.sin(t*2.76),rise=Math.sin(t*2.76-.82)
  const spread=clamp((aspect-1.76)*1.45,.6,1)
  const open=(d,y,z)=>local(-1.18-d*spread,y,z+(1-spread)*d)
  left([...root(-1),open(.219,1.467,.06),open(.59,1.91+.085*wave,.24),
   open(.95,2.06+.118*wave,.35),open(1.27,1.55+.183*rise,.53),
   open(1.618,1.078+.21*rise,.72),open(1.867,.961+.22*rise,.854)],1.1)
  right([...root(1),local(1.398,1.574+.031*wave,-.17),
   local(1.698,1.131+.072*depth,.166),onBud(-.437,-.464-.063*depth,-.167),...grasp()],1.06)
 }
 function moving(t,lasso,progress){
  doc.rig.updateWorldMatrix(true,false)
  const swing=Math.sin(5*t)*.11
  bud.position.copy(local(1.839,1.514+swing,.92))
  bud.quaternion.copy(doc.pivot.quaternion);bud.rotateZ(-.24);bud.updateWorldMatrix(true,false)
  right([...root(1),local(1.42,1.83+swing,-.33),local(1.767,1.98+swing,.01),
   local(1.566,1.42+swing,.563),...grasp()],.94)
  const idle=[local(-1.37,1.42,-.22),local(-1.63,1.96-swing,.02),
   local(-1.95,2.12-swing,.17),local(-2.19,1.59-swing,.37),
   local(-2.04,1.12-swing,.78),local(-1.802,1.13-swing,1.025)]
  if(progress>0){
   const start=idle[0].clone(),target=lasso.position.clone()
   const d=V(start.x-target.x,0,start.z-target.z).normalize()
   target.addScaledVector(d,.96*lasso.scale.x)
   for(let i=1;i<idle.length;i++){
    const u=i/5,pt=start.clone().lerp(target,u)
    pt.y+=.69*Math.sin(u*pi)
    idle[i].lerp(pt,progress)
   }
  }
  left([...root(-1),...idle],.91)
 }
 return {seated,moving}
}
