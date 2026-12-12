import {T,clamp,tint} from './art.js'

// The garment and the four shoes use the actor's own indexed surface. Cut
// distances live in the bind pose, before gait, lateral steps and landing.
export const fabrics=[
 [0x72dfc2,0xffffff,0x278d76],[0xe95361,0xfff2d1,0xaf304a],
 [0x3b79c4,0xfff9e9,0x233e78],[0xffbf39,0xfff8cf,0xd87520],
 [0xab77d4,0xfff4fa,0x754f99],[0x21967c,0xfff7dc,0x125c57],
 [0x16161e,0xfff8e8,0x0b0e16],[0x243858,0xffda82,0x0e1527],
 [0xbc1128,0xffdf87,0x8a0a25]
]
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const puff=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
function clothMaterial(source){
 const mat=source.clone()
 mat.uniforms={...source.uniforms}
 for(const key of ['shirt','shoe'])mat.uniforms[key]={value:0}
 for(const key of ['top','boot'])for(let j=0;j<3;j++)mat.uniforms[key+j]={value:tint(0xffffff)}
 mat.vertexShader='attribute vec2 seams;varying vec2 vSeam;\n'+source.vertexShader.replace('localP=restPoint;','vSeam=seams;localP=restPoint;')
 mat.fragmentShader=`
 varying vec2 vSeam;
 uniform float shirt,shoe;
 uniform vec3 top0,top1,top2,boot0,boot1,boot2;
 float band(float t,float ctr,float rad){
  float w=clamp(fwidth(t)*.65,.001,.016);
  return 1.-smoothstep(rad-w,rad+w,abs(t-ctr));
 }
 `+source.fragmentShader.replace('float light=dot(n,L);',`
 float hem=vSeam.x, cuff=vSeam.y;
 float aaHem=clamp(fwidth(hem)*.64,.001,.02);
 float aaCuff=clamp(fwidth(cuff)*.64,.001,.02);
 float stitch=.5+.5*sin(p.z*90.+p.x*73.);
 if(shirt>.5 && hem>-aaHem){
  vec3 dye=top0;
  if(shirt<1.5){
   float loop=.5+.5*sin(p.x*71.+p.z*66.+1.6*sin(p.y*68.));
   dye*=.97+.045*loop;
   dye=mix(dye,top1,.84*band(p.y,.667,.017));
   dye=mix(dye,top1,.84*band(p.y,.761,.014));
  }else if(shirt<2.5){
   dye=mix(top1,top0,band(fract(p.y*5.8),.5,.22));
   dye=mix(dye,top2,smoothstep(.882,.9,p.y));
  }else if(shirt<3.5){
   vec2 dots=vec2((p.z+p.x*.61)*4.6,p.y*4.6);
   dots.x+=.5*floor(dots.y);
   dye=mix(dye,top1,.79*(1.-smoothstep(.112,.15,length(fract(dots)-.5))));
  }else if(shirt<4.5){
   vec2 check=step(vec2(.5),fract(vec2(p.z+p.x*.72,p.y)*6.7));
   dye=mix(top0,top1,.34*(check.x+check.y));
  }else if(shirt<5.5){
   float arm=smoothstep(.20,.31,p.z)*smoothstep(.27,.36,p.x);
   dye=mix(dye,top1,arm);
   dye=mix(dye,top1,band(p.x,0.,.022)*step(.42,p.z));
  }else if(shirt<6.5){
   // Two racing stripes turn over the shoulders and travel down both sleeves.
   float path=p.z-.665+.88*(p.y-.65)+.35*max(.8-p.x,0.);
   float twins=band(abs(path),.091,.059)*smoothstep(.51,.57,p.x);
   float grain=.92+.08*sin(96.*p.z+sin(p.y*90.))*sin(122.*p.y+cos(p.x*104.));
   float glint=max(0.,dot(n,normalize(eye+L)));
   vec3 gloss=vec3(.37,.403,.46)*pow(glint,39.)+vec3(.20,.226,.26)*pow(abs(dot(n,normalize(eye+vec3(.72,.48,-.27)))),32.);
   dye=mix(top0*grain+gloss,top1,twins);
   float panel=band(p.z+.095-.16*p.y,.322,.006);
   dye+=.053*panel;
  }else{
   if(shirt>7.5){
    dye=mix(dye,vec3(1.,.974,.908),smoothstep(.36,.476,p.z));
    dye=mix(dye,top1,band(p.z,.445,.022));
   }
   float damask=sin(p.z*54.+2.2*sin(p.y*53.))*cos(p.y*52.+sin(p.z*65.));
   dye*=.965+.085*damask;
   float cuffBand=max(band(hem,.151,.013),band(hem,.199,.008));
   dye=mix(dye,top1,cuffBand);
  }
  dye=mix(dye,top2,1.-smoothstep(.098,.108,hem));
  if(shirt<5.5)dye=mix(dye,top1,band(hem,.046,.025));
  else if(shirt>6.5)dye=mix(dye,top1,max(band(hem,.028,.012),band(hem,.086,.009)));
  else dye=mix(dye,vec3(.19),band(hem,.074,.006));
  dye=mix(dye,top1,.59*band(hem,.124,.005)*stitch);
  c=mix(c,dye*mix(vTint,vec3(1.),.39),smoothstep(-aaHem,aaHem,hem));
 }
 if(shoe>.5 && cuff>-aaCuff){
  vec3 leather=boot0;
  float toe=smoothstep(.238,.274,z-.043*abs(x));
  if(shoe>1.5&&shoe<2.5||shoe>4.5&&shoe<5.5){
   leather=mix(leather,boot1,toe*(1.-smoothstep(.175,.211,p.y)));
   float wing=band(p.y-.35*z,.185,.025)*smoothstep(.16,.25,x);
   leather=mix(leather,boot1,wing);
  }
  if(shoe>5.5&&shoe<6.5){
   float pair=band(abs(z+.63*(p.y-.161)),.071,.027);
   leather=mix(leather,boot1,pair*smoothstep(.15,.22,x));
  }
  if(shoe>6.5)leather=mix(boot2,boot0,smoothstep(.12,.15,p.y));
  if(shoe>2.5&&shoe<3.5)leather=mix(leather,boot2,band(cuff,.086,.009));
  leather=mix(leather,boot2,1.-smoothstep(.04,.05,cuff));
  leather=mix(leather,boot1,band(cuff,.035,.014));
  leather=mix(leather,boot1,1.-smoothstep(.107,.118,p.y));
  leather=mix(leather,boot2,1.-smoothstep(.041,.055,p.y));
  c=mix(c,leather*mix(vTint,vec3(1.),.24),smoothstep(-aaCuff,aaCuff,cuff));
 }
 float light=dot(n,L);
 `)
 return mat
}
export function tailor(geom,source){
 const working=geom.clone(),pos=working.attributes.position,norm=geom.attributes.normal
 const cut=new T.BufferAttribute(new Float32Array(pos.count*2),2)
 const material=clothMaterial(source)
 function fit(shirt,shoe){
  const uniforms=material.uniforms
  uniforms.shirt.value=shirt;uniforms.shoe.value=shoe
  for(let j=0;j<3;j++){
   uniforms['top'+j].value.copy(tint(fabrics[shirt][j]))
   uniforms['boot'+j].value.copy(tint(fabrics[shoe][j]))
  }
  const original=geom.attributes.position
  for(let i=0;i<pos.count;i++){
   const x=original.getX(i),y=original.getY(i),z=original.getZ(i)
   const side=x<0?-1:1,front=z>-.085
   const cx=side*(front?.64:.678),cz=front?.69:-.856
   const dx=x-cx,dz=z-cz-.069*(1-smooth(y/.68))
   // The sleeve and belly share a gently scalloped cut. A distance
   // threshold around each leg can pinch into a folded ridge at the hip.
   const dist=Math.hypot(dx,dz),sideFit=smooth((Math.abs(x)-.041)/.257)
   const rise=smooth((Math.abs(z+.085)-.041)/.345)
   const hem=y-(.248+sideFit*(.119+rise*(.089+(shirt===2?.042:0)+.077*smooth((-z-.09)/.42))))
   const cuff=[0,.265,.25,.318,.26,.278,.252,.291,.26][shoe]-y-1.6*Math.max(0,dist-.39)
   cut.setXY(i,hem,cuff)
   const cloth=shirt?smooth((hem+.022)/.066)*(.033+.012*puff(hem,.052,.038)+.006*puff(hem,.106,.023)):0
   let X=x+cloth*norm.getX(i),Y=y+cloth*norm.getY(i),Z=z+cloth*norm.getZ(i)
   if(shoe&&cuff>-.03){
    const wear=smooth((cuff+.03)/.055)
    const radius=Math.hypot(dx/(front?.342:.364),dz/(front?.362:.374))
    const sole=1.047+.079*puff(cuff,.03,.031)+.084*puff(y,.093,.084)-.13*puff(y,.009,.036)
    const grow=wear*(sole/Math.max(radius,.765)-1)
    const toe=.062+.255*(1-smooth((y-.112)/.171))
    X+=dx*grow
    Z+=dz*(grow+toe*wear*smooth((dz+.06)/.34))
    Y-=wear*Math.min(.032,y*.38)
   }
   pos.setXYZ(i,X,Y,Z)
  }
  cut.needsUpdate=true
  working.computeVertexNormals()
  return {material,cut,base:pos.array,norm:working.attributes.normal.array}
 }
 return {fit}
}
