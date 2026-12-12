import {T,TAU,group,canvasMap,lerp,clamp} from './art.js'

// The two fore/hindwing pairs have opposite colours and fold about the body.
function wing(black){
 const map=canvasMap(256,320,c=>{
  const fill=c.createLinearGradient(0,160,238,75)
  fill.addColorStop(0,black?'#474060':'#cbc4fa')
  fill.addColorStop(.63,black?'#151329':'#fffdf2')
  fill.addColorStop(1,black?'#060616':'#fafaff')
  const edge=black?'#d3cbff':'#7060a4',ink=black?'#aca5d8':'#a594da'
  c.lineJoin='round'
  for(const d of [
   'M8 161 Q90 122 169 173 Q235 221 180 251 Q168 280 124 273 Q94 273 85 292 Q83 301 71 282 Q32 272 8 161Z',
   'M9 169 C23 105 133 20 224 13 Q260 54 213 105 Q209 144 170 162 Q117 181 9 169Z']){
   const path=new Path2D(d)
   c.fillStyle=fill;c.strokeStyle=edge;c.lineWidth=8;c.stroke(path);c.fill(path)
   c.save();c.clip(path);c.strokeStyle=ink;c.globalAlpha=.55;c.lineWidth=3
   for(const [x,y] of [[215,20],[222,76],[194,124],[162,158],[168,208],[138,252],[94,268]]){
    c.beginPath();c.moveTo(10,164);c.quadraticCurveTo(78,169+(y-164)*.24,x,y);c.stroke()
   }
   c.restore()
  }
  c.fillStyle=black?'#fffce6':'#8275b4'
  for(const [x,y,r] of [[213,44,8],[204,72,7],[189,97,6],[174,118,5],[165,225,10],[140,242,7],[113,249,5]]){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
  }
 })
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,alphaTest:.1,depthWrite:false,forceSinglePass:true})
}
export function nightWings(scene,camera,fx){
 const root=group(scene),dark=wing(true),light=wing(false)
 const shape=new T.PlaneGeometry(1,1.25,10,3).translate(.5,0,0)
 const pos=shape.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,.115*Math.sin(pos.getX(i)*3.14))
 const bodyMap=canvasMap(96,320,c=>{
  c.strokeStyle='#ffe2a4';c.lineWidth=6
  c.stroke(new Path2D('M46 123 Q44 78 9 60 M50 123 Q52 78 87 60'))
  c.fillStyle='#27203a';c.beginPath();c.ellipse(48,166,13,61,0,0,TAU);c.fill();c.stroke()
  c.fillStyle='#fff4c9';c.beginPath();c.arc(48,112,13,0,TAU);c.fill()
 })
 const center=new T.MeshBasicMaterial({map:bodyMap,transparent:true,depthWrite:false})
 const abdomen=new T.PlaneGeometry(.375,1.25)
 const halo=new T.SpriteMaterial({map:canvasMap(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fdf5ff');g.addColorStop(.48,'#cbbaff50');g.addColorStop(1,'#ac89ff00')
  c.fillStyle=g;c.fillRect(0,0,64,64)
 }),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.47})
 const flight=[[-.63,.29],[.62,.35]]
 const swarm=flight.map(([x,y],i)=>{
  const g=group(root),wings=[]
  for(const side of [-1,1]){
   const m=new T.Mesh(shape,side<0?dark:light)
   g.add(m);m.scale.x=side;wings.push(m);m.renderOrder=3
  }
  const body=new T.Mesh(abdomen,center);g.add(body);body.position.z=.055;body.renderOrder=4
  const glow=new T.Sprite(halo);g.add(glow);glow.scale.setScalar(3.4);glow.renderOrder=2
  return {g,wings,x,y,i,size:0}
 })
 root.visible=false
 let blend=0
 function tick(t,dt,night,stage,playing){
  root.visible=night
  if(!night){blend=0;return}
  blend=lerp(blend,stage?1:0,1-Math.exp(-dt*3))
  const spread=Math.tan(camera.fov*Math.PI/360)
  halo.opacity=.48*blend
  for(const b of swarm){
   const {g,wings,i}=b,phase=i*2.4
   const a=t*(playing?.87:.49)+TAU*i/swarm.length
   const x=lerp(b.x+.119*Math.sin(t*.79+phase),Math.cos(a)*(.61+.12*Math.cos(phase+t)),blend)
   const y=lerp(b.y+.11*Math.sin(1.34*t+phase)+.045*Math.cos(t*2.3+i),.082+.50*Math.sin(a)+.09*Math.cos(phase+t*2),blend)
   const depth=5.23+.63*Math.sin(.7*t+phase)
   g.position.set(x*camera.aspect*depth*spread,y*depth*spread,-depth).applyMatrix4(camera.matrixWorld)
   g.quaternion.copy(camera.quaternion)
   g.rotateZ(.41*Math.cos(t*1.36+i)+.14*Math.sin(phase))
   g.rotateX(.28*Math.sin(1.53*t+i))
   const size=clamp(Math.min(innerWidth,innerHeight)*.064,32,64)*(.95+.12*Math.cos(phase+t*.74))
   b.size=size*(1+blend*.39)
   g.scale.setScalar(b.size*depth*spread/innerHeight)
   const flap=.53+.53*Math.sin(t*(playing?13:8.6)+phase)
   wings[0].rotation.y=flap;wings[1].rotation.y=-flap
  }
 }
 function hit(x,y){
  return root.visible&&swarm.some(({g,size})=>{
   if(!g.visible)return false
   const p=fx.project(g.position)
   return Math.hypot(x-p.x,y-p.y)<Math.max(32,size*.64)
  })
 }
 return {tick,hit}
}
