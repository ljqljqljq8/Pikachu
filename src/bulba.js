import {T,pi,TAU,clamp,lerp,paint,canvasMap,mesh,group,ball,tube,torus,curve,shadow,surface,bake,rnd} from './art.js'
import {portrait} from './portrait.js'
import {makeBody} from './anatomy.js'
const ink='#203d3a',white='#fffdf3'
const faces=new Map()
export const irises=[
 ['#902639','#be3743','#e96752','#f4745d'],['#76340e','#bc6618','#f8b641','#ffce60'],
 ['#203c82','#2779be','#48c8eb','#73dbf6'],['#11544f','#078a76','#49c88b','#9ee87a'],
 ['#542c8c','#8850be','#b483ec','#d1acff'],['#512e21','#7e4328','#b87738','#dd994f']
]
function face(mood,cornea=false,irisId=0){
 if(mood==='chew'||mood==='jump'||mood==='bite')mood='joy'
 if(mood==='party'||mood==='dance')mood='happy'
 if(mood==='sleep')mood='blink'
 const key=cornea?'lens-'+irisId+'-'+mood:mood
 if(faces.has(key))return faces.get(key)
 const map=canvasMap(1024,1024,(c)=>{
  c.scale(1.024,1.024);c.fillStyle='#72dfc2';c.fillRect(0,0,1000,1000)
  c.lineCap=c.lineJoin='round'
  function path(d,f,l,w=8){
   const p=new Path2D(d)
   if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}return p
  }
  function dot(x,y,w,h,f,a=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()}
  path('M 424 346 Q 454 315 531 296 Q 554 291 579 334 Q 586 349 566 361 L 477 405 Q 459 414 440 389 Q 410 360 424 346Z','#278d76')
  path('M 468 456 Q 455 445 469 436 L 505 415 Q 528 404 525 425 L 517 465 Q 514 484 496 474 Z','#268a75')
  dot(401,415,13,21,'#288e76',-.68)
  const laugh=mood==='happy'
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(1000,0);c.scale(-1,1)}
   const blush=c.createRadialGradient(231,657,8,231,657,75)
   blush.addColorStop(0,'rgba(255,142,138,.75)');blush.addColorStop(1,'rgba(255,159,136,0)')
   c.save();c.translate(0,328.5);c.scale(1,.5);dot(231,657,78,76,blush);c.restore()
   if(mood==='blink'||(mood==='wink'&&i===0)){
    path('M172 565 Q250 626 347 563',null,ink,14)
   }else if(mood==='love'){
    path('M260 630 C223 599 144 547 186 501 Q219 475 260 521 Q298 471 335 505 C370 555 286 604 260 630Z','#ff5d78','#943545',6)
    dot(218,519,12,8,white,-.55)
   }else if(laugh){
    path('M157 595 Q229 443 348 577 Q356 589 345 590 Q233 499 169 599 Q155 613 157 595Z',ink)
    path('M365 511 L331 454 Q328 441 340 451 Q368 489 369 509Z','#236b5a')
   }else{
    // A tall arc and a level lower lid keep the gaze open after projection on the head.
    const focus=mood==='focus'
    if(cornea){
    const d=focus
     ?'M172 597 C171 507 207 445 247 443 C306 441 343 520 341 600 Q340 610 332 612 Q249 632 179 607 Q172 605 172 597Z'
     :'M174 597 C171 505 214 424 253 423 C303 422 343 516 341 600 Q340 610 332 612 Q250 632 181 607 Q174 605 174 597Z'
    c.save();c.clip(path(d,'#fffdf8'))
    const red=c.createLinearGradient(0,430,0,624)
    const palette=irises[irisId]
    red.addColorStop(0,palette[0]);red.addColorStop(.54,palette[1]);red.addColorStop(1,palette[2])
    const iris=path('M265 412 C229 438 200 542 223 629 L363 643 L365 419 Z',red,'#49272d',5)
    c.clip(iris)
    path('M206 591 C230 547 249 560 274 572 S309 565 342 554 L356 641 L209 643Z',palette[3])
    const hx=focus?286:283,hy=focus?522:506
    dot(hx,hy,25,49,'#602630',-.085)
    dot(hx,hy,21,45,'#fffefa',-.085)
    c.restore()
    path(d,null,'#35292d',6)
    }
    path(focus?'M225 440 Q240 439 254 444':'M237 414 Q244 420 253 423',null,'#35292d',5)
    path(focus?'M338 461 Q346 475 352 479':'M336 451 Q343 462 352 471',null,'#265147',5)
   }
   dot(457,613,6,12,'#205148',-.42)
   c.restore()
  }
 })
 const m=paint(0xffffff,cornea?{tex:map,shine:.155,rim:.036,flat:.21}:{tex:map,shine:.045,rim:.15})
 faces.set(key,m);return m
}
let bulb
function shapes(){
 if(bulb)return
 const profile=new T.CatmullRomCurve3([[.001,1],[.63,1.07],[1,1.32],[1.128,1.74],[1.046,2.12],[.814,2.411],[.457,2.59],[.264,2.724],[.247,2.84],[.181,2.846],[.151,2.763],[.001,2.687]].map(([r,y])=>new T.Vector3(r,y,0)))
 bulb=surface(144,66,(u,v)=>{
  const a=(u-.5)*TAU,seg=a*6+.57*v-.38, g=Math.pow(.5+.5*Math.cos(seg),.34)
  const {x,y}=profile.getPoint(v),tip=clamp((v-.5)*4),r=x*(.896+.13*g)+tip*.027*g
  return [Math.sin(a)*r,y+.078*tip*(g-.5)+.039*tip*Math.sin(a*3),Math.cos(a)*r-.595-.32*v]
 },(x,y,z,i)=>{
  const v=Math.floor(i/145)/66,u=(i%145)/144,a=(u-.5)*TAU
  const groove=1-Math.pow(.5+.5*Math.cos(a*6+.57*v-.38),.34)
  return (.65+.34*clamp(v*2.6))*(1-.25*groove)*(1-.44*clamp((v-.782)*9))*(1-.18*clamp((z+.38)*2))
 })
}
function partyHat(p){
 const g=group(p,0,.75,-.03);g.rotation.z=-.12;g.rotation.x=-.09
 tube(g,0xff4e56,0,.462,0,.016,.398,.935,40)
 for(let i=0;i<3;i++)for(let j=0;j<8-i*2;j++){
  const a=j*TAU/(8-i*2)+i*.55,h=.216+i*.205,r=.398-h*.409
  const k=group(g,r*Math.sin(a),h,r*Math.cos(a));k.rotation.y=a
  ball(k,0xffeb87,0,0,0,.057,.06,.012,12).rotation.x=-.39
 }
 torus(g,0xfff6dc,0,.045,0,.38,.054).rotation.x=pi/2
 ball(g,0xffcd44,0,.964,0,.105)
 for(let i=0;i<5;i++){
  let k=group(g,0,.95,0);k.rotation.y=i*TAU/5
  curve(k,[0x43bff9,0xff96ae,0xfff681][i%3],[[0,0,0],[.1,.135,0],[.204,.12,0]],.022,7)
 }
 return bake(g)
}
function headset(p){
 const g=group(p,0,0,-.03)
 const dark=0x343443,violet=0xa287fa
 let pts=[]
 for(let i=0;i<21;i++){let a=i*pi/20;pts.push([1.122*Math.cos(a),.02+1.226*Math.sin(a),0])}
 curve(g,dark,pts,.103,36);curve(g,violet,pts.map(([x,y])=>[1.06*x,y*1.065,0]),.052,36)
 for(let i of [-1,1]){
  const k=group(g,i*1.094,.02,0);k.rotation.z=-i*pi/2
  ball(k,0x332f41,0,0,0,.392,.21,.39,22)
  tube(k,violet,0,.14,0,.3,.32,.16,28)
  ball(k,0x66559d,0,.226,0,.245,.055,.245)
  torus(k,0xffd06a,0,.254,0,.176,.02).rotation.x=pi/2
  ball(k,0xffda62,0,.284,0,.085,.027,.085)
 }
 return bake(g)
}
export function daisy(p,x,y,z,s,petal=0xfff8e3){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 for(let i=0;i<7;i++){const a=i*TAU/7;ball(g,petal,.58*Math.sin(a),.58*Math.cos(a),0,.33,.49,.21,9).rotation.z=-a}
 ball(g,0xffbb36,0,0,.15,.45,.45,.31,10);return g
}
export function createBulba(scene,x,z,s,yaw,style='plain'){
 shapes()
 const root=group(scene,x,0,z);root.scale.setScalar(s)
 const pivot=group(root);pivot.rotation.y=yaw
 const rig=group(pivot),body=group(rig)
 const shade=shadow(root,.18,-.08,3.55,3.6,.39), contact=shadow(root,0,0,2.59,3,.48,.018)
 const animateLegs=makeBody(rig,pivot)
 const onion=group(body,0,1.2,-.65)
 mesh(onion,bulb,paint(0x81c966,{rim:.155,shine:.037}),0,-1.2,.65)

 const head=group(body,0,1.315,.672)
 const expression=portrait(head,face)
 const hat=partyHat(head), phones=headset(head)
 const flower=daisy(head,-.57,.68,.453,.211);flower.rotation.set(-.32,-.35,.25);bake(flower)
 const a={root,pivot,head,rig,body,animateLegs,iris:0,shade,contact,hat,phones,flower,style,home:V0(x,z),yaw,baseYaw:yaw,
  mood:'joy',until:0,hopTime:-10,step:0,walk:0,phase:rnd(0,6.2),speed:0,target:null,blink:rnd(1.5,4),outfit:null,
  mouthPosition(){return head.localToWorld(new T.Vector3(0,-.346,.872))},
  emote(m,d,t,jump=false){this.mood=m;this.until=t+d;if(jump)this.hopTime=t},
  tick(t,dt,dance=false,focusX=0,focusY=0){
   if(t>this.blink+.146)this.blink=t+rnd(2.5,6.4)
   const moving=this.speed>.05
   this.walk=lerp(this.walk,moving?1:0,1-Math.exp(-dt*12))
   const w=this.walk
   const stride=1.16+.14*clamp((this.speed-3.5)/2.7)
   this.step=(this.step+dt*Math.min(this.speed,7.25)*TAU/stride)%TAU
   const beat=Math.sin(t*8.5+this.phase),breathe=Math.sin(t*2.67+this.phase)
   const mood=t<this.until?this.mood:dance?'dance':'joy'
   expression(t>this.blink&&mood==='joy'?'blink':mood,t,dt,this.iris)
   const wear=this.outfit||this.style;hat.visible=wear==='party';phones.visible=wear==='dj';flower.visible=wear==='flower'
   if(this.customHat)this.customHat.visible=!this.outfit&&wear==='plain'
   if(this.rewards)for(const k in this.rewards)this.rewards[k].visible=wear===k
   const j=clamp((t-this.hopTime)/.635),h=j*(1-j)*3.3
   const bounce=(dance?.19*(.5+.5*beat):0)+h
   rig.position.y=bounce
   rig.scale.y=1+Math.sin(2*pi*j)*.073+(dance?beat*.051:0)-.065*Math.sin(pi*clamp((t-this.hopTime-.635)/.18))
   shade.material.opacity=.39-bounce*.23;contact.material.opacity=Math.max(0,.48-bounce*.7)
   pivot.rotation.y+=Math.atan2(Math.sin(this.yaw-pivot.rotation.y),Math.cos(this.yaw-pivot.rotation.y))*(1-Math.exp(-dt*9))
   body.position.y=breathe*.014+w*.031*(.5-.5*Math.cos(2*this.step))
   body.rotation.z=(dance?.087*beat:0)+w*Math.cos(this.step)*.025
   onion.rotation.x=.023*breathe-.041*w*Math.sin(this.step*2-.36)
   head.rotation.set(-.119+.022*breathe+focusY*.09+(mood==='chew'?.146*Math.sin(16*t):0)+.04*w*Math.sin(this.step*2+.41)-h*.105,
     focusX*.17+.055*Math.sin(t*1.28+this.phase), (mood==='wink'?.187:0)+.034*Math.sin(t*1.65+this.phase)+beat*(dance?.13:0))
   const side=this.lateral||0
   this.sideBlend=dt?lerp(this.sideBlend||0,side,1-Math.exp(-dt*24)):side
   animateLegs(body.rotation.z,body.position.y,this.step,w*(1-h),h,bounce,stride,this.sideBlend)
  }}
 a.tick(0,0)
 return a
}
function V0(x,z){return new T.Vector3(x,0,z)}
