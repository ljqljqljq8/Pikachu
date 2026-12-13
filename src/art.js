import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {T}
export const pi=Math.PI, TAU=pi*2, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t
let seed=20847
export const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const pick=a=>a[Math.floor(rnd(0,a.length))]
export const tint=c=>new T.Color(c).convertLinearToSRGB()
export const env={day:{value:1},time:{value:0},fog:{value:1},sunMatrix:{value:new T.Matrix4()},sunDepth:{value:null},useShade:{value:0}}
const pool=new Map()
export function paint(hex,opts={}) {
 if(hex?.isMaterial)return hex
 const id=[hex,opts.tex?.uuid,opts.shine,opts.flat,opts.grass,opts.rim,opts.wind,opts.glow,opts.foliage].join(',')
 if(pool.has(id))return pool.get(id)
 const m=new T.ShaderMaterial({
  side:T.DoubleSide, uniforms:{...env,base:{value:tint(hex)},tex:{value:opts.tex||null},
   flatness:{value:opts.flat||0},shine:{value:opts.shine||0},rim:{value:opts.rim||0},glow:{value:opts.glow||0}},
  defines:{...(opts.tex?{TEXTURED:1}:{}),...(opts.grass?{MEADOW:1}:{}),...(opts.wind?{WIND:1}:{}),...(opts.foliage?{FOLIAGE:1}:{})},
  vertexShader:`
    uniform float time;
    varying vec3 vNormal,vWorld,vTint;
    varying vec2 vUv;
    attribute vec3 pigment;
    void main(){
      vUv=uv;
      vec4 w=modelMatrix*vec4(position,1.);
      #ifdef WIND
       w.x+=uv.y*(.035*sin(time*1.9+w.x*1.5+w.z*.5)+.018*sin(time*3.+w.x*2.5));
      #endif
      vNormal=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
      vWorld=w.xyz;vTint=pigment;
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,
  fragmentShader:`
    uniform vec3 base;
    uniform float time, day, shine, flatness, rim, glow, fog;
    uniform sampler2D tex;
    uniform sampler2D sunDepth;
    uniform mat4 sunMatrix;
    uniform float useShade;
    float shadowAt(vec3 wp,vec3 n){
      if(useShade<.5)return 0.;
      vec3 sc=(sunMatrix*vec4(wp+n*.014,1.)).xyz*.5+.5;
      if(max(abs(sc.x-.5),abs(sc.y-.5))>.494)return 0.;
      float occlusion=0.;
      vec2 d=vec2(.27,.05);
      for(int i=0;i<13;i++){
        float dep=textureLod(sunDepth,sc.xy+d*.00152,0.).r;
        occlusion+=smoothstep(.00017,.00095,sc.z-dep);
        d=mat2(-.73737,.67549,-.67549,-.73737)*d*(1.+.43/(float(i)+1.));
      }
      return occlusion/13.;
    }
    varying vec3 vNormal,vWorld,vTint;
    varying vec2 vUv;
    void main(){
     vec3 n=normalize(vNormal);
     vec3 L=normalize(vec3(-.56,.82,.46));
     vec3 eye=normalize(cameraPosition-vWorld);
     vec3 c=base*vTint;
     #ifdef TEXTURED
       c*=texture2D(tex,vUv).rgb;
     #endif
     float light=dot(n,L);
     float soft=smoothstep(-.66,.95,light);
     vec3 lit=mix(vec3(.56,.73,.8),vec3(1.12,1.08,1.01),soft);
     lit+=vec3(.08,.085,.012)*pow(max(0.,-n.y),2.);
     float edge=pow(clamp(1.-dot(n,eye),0.,1.),2.8);
     vec3 col=c*lit;
     col+=vec3(.1,.12,.13)*max(n.y*.88-light,0.)*.66;
     col+=vec3(1.,.96,.79)*shine*pow(max(0.,dot(n,normalize(L+eye))),24.);
     col+=rim*edge*(.38+.62*max(n.y,light))*vec3(1.,1.,.89);
     #ifdef FOLIAGE
      col+=vec3(.09,.06,.01)*max(0.,n.y);
     #endif
     #ifdef MEADOW
      float x=vWorld.x,z=vWorld.z;
      float a=sin(z*1.15+x*.32)+sin(z*2.82-x*.73)+.65*cos(x*4.7+z*4.5);
      float dapple=sin(x*1.7+z)*sin(z*1.7+x*.44)+.36*sin(z*3.7+x*4.8);
      col+=a*vec3(.014,.011,.008)+smoothstep(.23,.87,dapple)*vec3(.076,.042,.025);
      col*=1.-.12*smoothstep(7.,13.,length(vWorld.xz));
     #endif
     col=mix(col,c,flatness);
     float distanceToEye=length(vWorld-cameraPosition);
     if(distanceToEye<24. && light>-.11 && flatness<.7){
       float shadow=shadowAt(vWorld,n)*smoothstep(-.11,.48,light);
       col*=1.-vec3(.31,.215,.134)*shadow;
     }
     col=col*vec3(1.026,1.,1.016)-.012;
     vec3 night=col*vec3(.28,.41,.63)+vec3(.035,.037,.13)*(.48+.52*max(n.y,0.));
     night+=col*vec3(.235,.216,.098)*(1.-smoothstep(2.,9.,length(vWorld.xz)))*(.48+.52*max(0.,n.y));
     night+=vec3(.22,.22,.36)*edge*max(0.,n.y)*rim*3.;
     col=mix(night+glow*c,col,day);
     float dist=length(cameraPosition-vWorld);
     float mist=smoothstep(9.,48.,dist)*.74+smoothstep(6.,23.,dist)*.09;
     vec3 haze=mix(vec3(.14,.24,.44),vec3(.79,.935,1.),day);
     gl_FragColor=vec4(mix(col,haze,mist*fog),1.);
    }`
 })
 pool.set(id,m);return m
}
export function canvasMap(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h; draw(cv.getContext('2d'),w,h)
 const map=new T.CanvasTexture(cv);map.anisotropy=4;return map
}
// Static decorations can use a smaller backing store or a plain material.
// Keep the drawing coordinates unchanged on the smaller canvas.
export function decorMap(w,h,draw){
 for(const scale of [1,.5]){
  try{
   return canvasMap(w*scale,h*scale,c=>{
    if(!c)throw new Error('Canvas 2D unavailable')
    c.scale(scale,scale)
    draw(c,w,h)
   })
  }catch(error){
   if(scale===.5)console.warn('Decoration unavailable',w,h,error)
  }
 }
 return null
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
const cache=new Map()
function pigment(g,fn){
 const pos=g.attributes.position, arr=new Float32Array(pos.count*3);
 if(!fn)arr.fill(1)
 else for(let i=0;i<pos.count;i++){const c=fn(pos.getX(i),pos.getY(i),pos.getZ(i),i); if(typeof c==='number')arr.fill(c,i*3,i*3+3);else c.toArray(arr,i*3)}
 g.setAttribute('pigment',new T.BufferAttribute(arr,3));return g
}
export function geo(id,make,fn){
 if(!cache.has(id))cache.set(id,pigment(make(),fn));return cache.get(id)
}
export function mesh(parent,g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1){
 if(!g.attributes.pigment)pigment(g)
 const m=new T.Mesh(g,paint(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz)
 if(parent)parent.add(m);return m
}
export const ball=(p,c,x,y,z,a,b=a,d=a,n=18)=>mesh(p,geo('s'+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*.65|0))),c,x,y,z,a,b,d)
export const box=(p,c,x,y,z,w,h,d)=>mesh(p,geo('box',()=>new T.BoxGeometry(1,1,1)),c,x,y,z,w,h,d)
export const tube=(p,c,x,y,z,rt,rb,h,n=16)=>mesh(p,geo(['t',rt,rb,n].join(),()=>new T.CylinderGeometry(rt,rb,1,n)),c,x,y,z,1,h,1)
export const torus=(p,c,x,y,z,r,s)=>mesh(p,geo(['o',r,s].join(),()=>new T.TorusGeometry(r,s,9,36)),c,x,y,z)
export function stem(p,c,from,to,r,tip=r,n=9){
 const a=V(...from),b=V(...to),d=b.clone().sub(a)
 const m=tube(p,c,...a.lerp(b,.5).toArray(),tip,r,d.length(),n)
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m
}
export function curve(p,c,pts,r,steps=16){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),steps,r,7),c)
}
// Parametric closed latitudes. The first and final meridians share normals.
export function surface(nx,ny,fn,color){
 const a=[],uv=[],ix=[],w=nx+1
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny, [x,y,z,s=u,t=v]=fn(u,v)
  a.push(x,y,z);uv.push(s,t)
  const k=j*w+i;if(i<nx&&j<ny)ix.push(k,k+1,k+w,k+1,k+1+w,k+w)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 const n=g.attributes.normal
 for(let j=0;j<=ny;j++){
   const k=j*w,l=k+nx,v=V().fromBufferAttribute(n,k).add(V().fromBufferAttribute(n,l)).normalize()
   n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(l,v.x,v.y,v.z)
 }
 return pigment(g,color)
}
// Flatten static parts into batches with vertex colours.
export function bake(p){
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert(), batches=new Map(),old=[]
 p.traverse(o=>{
  if(!o.isMesh||!o.material.isShaderMaterial||!o.material.uniforms?.base)return
  const mat=o.material,g=o.geometry.clone()
  g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
  const dst=mat.uniforms.tex.value?mat:paint(0xffffff,{flat:mat.uniforms.flatness.value,rim:mat.uniforms.rim.value,shine:mat.uniforms.shine.value,glow:mat.uniforms.glow.value,foliage:mat.defines.FOLIAGE,wind:mat.defines.WIND,grass:mat.defines.MEADOW})
  if(!mat.uniforms.tex.value){const c=mat.uniforms.base.value,arr=g.attributes.pigment.array; for(let i=0;i<arr.length;i+=3){arr[i]*=c.r;arr[i+1]*=c.g;arr[i+2]*=c.b}}
  if(!batches.has(dst))batches.set(dst,[])
  batches.get(dst).push(g);old.push(o)
 })
 old.forEach(o=>o.removeFromParent())
 for(const [mat,gs] of batches){
   const g=mergeGeometries(gs);mesh(p,g,mat);gs.forEach(g=>g.dispose())
 }
 return p
}
export function sunlight(renderer,scene){
 const lightCam=new T.OrthographicCamera(-11.5,11.5,11.5,-11.5,.25,50)
 lightCam.position.set(-11.2,16.4,6.9);lightCam.lookAt(0,0,-2.3);lightCam.updateMatrixWorld()
 env.sunMatrix.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
 const dim=1536
 const rt=new T.WebGLRenderTarget(dim,dim,{depthTexture:new T.DepthTexture(dim,dim)})
 rt.depthTexture.type=T.UnsignedIntType
 const mat=new T.MeshDepthMaterial({side:T.DoubleSide})
 env.sunDepth.value=rt.depthTexture;env.useShade.value=1
 const skip=[]
 scene.traverse(o=>{
  if(o.isMesh&&(o.isInstancedMesh||o.material.transparent||o.material.defines?.WIND||o.material.side===T.BackSide||o.geometry.attributes.position.count>120000||o.material.defines?.MEADOW))skip.push(o)
 })
 return ()=>{
  const restore=skip.filter(o=>o.visible)
  for(const obj of restore)obj.visible=false
  scene.overrideMaterial=mat;renderer.setRenderTarget(rt)
  renderer.render(scene,lightCam)
  scene.overrideMaterial=null;renderer.setRenderTarget(null)
  for(const obj of restore)obj.visible=true
 }
}
let shadeTex
export function shadow(p,x,z,w,d,opacity=.32,y=.013){
 if(!shadeTex)shadeTex=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,2,64,64,64)
  for(const [a,b] of [[0,1],[.42,.9],[.68,.5],[.86,.14],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const mat=new T.MeshBasicMaterial({map:shadeTex,color:0x214a40,transparent:true,opacity,depthWrite:false})
 const o=new T.Mesh(geo('plane',()=>new T.PlaneGeometry(1,1)),mat);o.rotation.x=-pi/2;o.position.set(x,y,z);o.scale.set(w,d,1);p.add(o);return o
}
