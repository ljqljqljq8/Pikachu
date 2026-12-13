import {T,V,pi,TAU,clamp,paint,decorMap,group,mesh,ball,box,tube,torus,stem,curve,bake,shadow} from './art.js'
import {round} from './parlor.js'
import {birthdayFlags,festiveScript} from './bedroom-greetings.js'
import {nightWindow} from './bedroom-night.js'

const cream=0xfff4cd,wood=0xba6235,birch=0xf3a64a,gold=0xffb629,red=0xe84544,green=0x167753
const lamp=paint(0xfff3a0,{flat:.83}),white=0xfff9ed
const quad=(p,tex,x,y,z,w,h,flat=.86,fallback=0xffdf87)=>mesh(p,new T.PlaneGeometry(w,h),paint(tex?0xffffff:fallback,{tex,flat}),x,y,z)
function star(ctx,x,y,r,col,tilt=0){
 ctx.fillStyle=col;ctx.beginPath()
 for(let k=0;k<10;k++){
  const a=k*pi/5+tilt,rr=r*(k%2?.497:1)
  ctx.lineTo(x+rr*Math.sin(a),y-rr*Math.cos(a))
 }
 ctx.closePath();ctx.fill()
}
function spark(p,x,y,z,r,c=lamp){
 const g=group(p,x,y,z)
 for(let i=0;i<5;i++){
  const a=TAU*i/5
  ball(g,c,.43*r*Math.sin(a),.43*r*Math.cos(a),0,.275*r,.59*r,.239*r,12).rotation.z=-a
 }
 ball(g,c,0,0,0,.48*r,.48*r,.274*r,14)
 return g
}
const haloMap=()=>decorMap(128,128,c=>{
 const fade=c.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#fff5aa');fade.addColorStop(.38,'#ffd45879');fade.addColorStop(1,'#ffc54900')
 c.fillStyle=fade;c.fillRect(0,0,128,128)
})
let halo
function gleam(p,x,y,z,s,opacity){
 if(halo===undefined)halo=haloMap()
 if(!halo)return
 const o=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity}))
 o.position.set(x,y,z);o.scale.set(s,s,1);p.add(o);return o
}
function bow(p,x,y,z,c=red,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 for(const side of [-1,1]){
  ball(g,c,side*.168,.039,0,.183,.127,.079).rotation.z=side*.46
  box(g,c,side*.117,-.154,0,.119,.371,.046).rotation.z=side*.59
 }
 ball(g,c,0,0,.064,.099)
}
function background(scene){
 const decor=group(scene)
 const paper=decorMap(1536,768,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#ffe29a');grad.addColorStop(.85,'#ffdf87');grad.addColorStop(1,'#fab768')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let i=0;i<48;i++){
   c.fillStyle='#fffae32d';c.fillRect(i*32,0,11,h)
   for(let j=0;j<12;j++)star(c,16+64*i,64*j+(i%2?0:32),5.6,'#fff6c391',.38)
  }
 })
 quad(decor,paper,0,7,-.36,32,16)
 for(const s of [-1,1])quad(decor,paper,32*s,7,-.36,32,16)
 box(decor,0xfbbc62,0,.59,-.254,84,1.21,.177)
 box(decor,cream,0,1.24,-.126,84,.128,.25)
 box(decor,wood,0,.103,-.101,84,.237,.28)
 box(decor,birch,0,.241,-.072,84,.12,.236)
 const planks=decorMap(2048,1024,(c,w,h)=>{
  for(let j=0;j<20;j++){
   const y=j*h/20
   for(let i=-1;i<9;i++){
    const x=i*294+((j*7)%9)*32
    c.fillStyle=['#e9a55d','#eaae65','#e8a254','#f5b671','#f1af60'][(j*2+i+6)%5]
    c.fillRect(x,y,295,54);c.fillStyle='#a0613942';c.fillRect(x,y,294,2);c.fillRect(x,y,1.7,53)
    c.fillStyle='#fff1bc6b';c.fillRect(x+1.5,y+2,292,1.5)
    c.strokeStyle='#ffdd971f';c.lineWidth=2.8
    for(let k=0;k<4;k++){
     const u=y+6+12*k
     c.beginPath();c.moveTo(x+10,u);c.bezierCurveTo(x+154,u-9,x+128,u+8,x+255,u);c.stroke()
    }
   }
  }
 })
 quad(decor,planks,0,-.032,9.8,43,21.5,.58,0xf1af60).rotation.x=-pi/2
 bake(decor)
 const carpet=decorMap(1152,1152,(c,w)=>{
  const circle=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(576,576,r,0,TAU);c.fill()}
  circle(576,'#b86232');circle(565,'#fff1b9');circle(535,'#eb8051');circle(527,'#f5a040')
  circle(439,'#ffe7a5');circle(420,'#ffde8b')
  for(let i=0;i<44;i++){
   const a=TAU*i/44
   star(c,576+482*Math.sin(a),576-482*Math.cos(a),i%2?12:24,'#fff6d8',a)
  }
  for(let i=0;i<8;i++){
   const a=i*pi/4
   c.beginPath();c.ellipse(576+134*Math.sin(a),576-134*Math.cos(a),70,128,a,0,TAU)
   c.fillStyle='#ffe6a6';c.fill()
  }
  circle(116,'#ffd678')
 })
 const rug=mesh(scene,new T.CircleGeometry(1,96),paint(carpet?white:0xffde8b,{tex:carpet,flat:.89}),0,.024,6.2)
 rug.rotation.x=-pi/2
 return rug
}
function wallClock(scene){
 const g=group(scene)
 const tex=decorMap(610,190,(c,w,h)=>{
  c.fillStyle='#613c39';c.fillRect(0,0,w,h)
  c.shadowBlur=14;c.shadowColor='#ffa345'
  c.fillStyle='#fff1a3';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 172px Consolas, "Courier New", monospace';c.fillText('23:22',w*.5,h*.54)
 })
 round(g,wood,0,0,0,2.47,.955,.26,.15)
 round(g,cream,0,0,.069,2.38,.875,.2,.094)
 round(g,0x693f3c,0,0,.176,2.2,.729,.11,.071)
 if(tex)quad(g,tex,0,0,.235,2.139,.67,1)
 return bake(g)
}
function windowFrame(scene,fireworks){
 const g=group(scene),r=group(g)
 round(r,wood,0,0,-.132,5.75,3.953,.24)
 round(r,cream,0,0,-.066,5.53,3.76,.159)
 for(const s of [-1,1]){
  box(r,cream,s*1.839,0,.079,.074,3.51,.092)
  const drape=group(r,s*2.64,0,.228)
  for(let j=0;j<4;j++){
   const x=s*(j-.83)*.185
   const color=j%2?0xdb4942:0xef5845
   ball(drape,color,x,.67,0,.241,1.368,.18).rotation.z=s*.182
   ball(drape,color,x,-1.132,0,.222,.836,.159).rotation.z=-s*.138
  }
  ball(drape,gold,0,-.456,.115,.535,.113,.156);bow(drape,-s*.167,-.44,.257,0xffc435,.81)
 }
 box(r,cream,0,1.207,.091,5.3,.072,.112)
 round(r,birch,0,-1.996,.263,6.042,.197,.766,.084)
 round(r,cream,0,-1.881,.266,6.12,.133,.832,.054)
 stem(r,wood,[-3.055,2.072,.278],[3.055,2.072,.278],.074)
 for(const s of [-1,1])ball(r,gold,s*3.055,2.072,.278,.156)
 for(let j=-6;j<=6;j++){
  const color=j%2?0xea5244:0xe3463b
  ball(r,color,.432*j,1.838,.276,.27,.254,.153)
  ball(r,cream,.432*j,1.736,.294,.265,.099,.135)
 }
 bake(r)
 try{return {g,animate:nightWindow(g,fireworks)}}
 catch(error){
  console.warn('Animated window unavailable',error)
  quad(g,null,0,0,.023,5.26,3.51,1,0x25396c)
  return {g,animate(){}}
 }
}
function partyBalloons(scene,s){
 const g=group(scene)
 const palette=s<0?[0xff7881,0xffb323,0x52cdb6]:[0x8a8dee,0xff6869,0xffbc24]
 for(let i=0;i<3;i++){
  const k=group(g,(i-1)*.389,.296-(i!==1?.38:0),i===1?-.15:.18)
  k.rotation.z=(1-i)*.285
  const glossy=paint(palette[i],{shine:.259,rim:.14})
  ball(k,glossy,0,0,0,.386,.497,.38,24)
  ball(k,white,-.143,.209,.28,.049,.093,.05).rotation.z=-.465
  tube(k,palette[i],0,-.51,0,.018,.078,.142)
  curve(g,0xe7ae6c,[[(i-1)*.31,-.19,.03],[(i-1)*.208,-.882,.115],[.012,-1.51,.109]],.013)
 }
 bow(g,0,-1.51,.127,0xf65557,.76)
 return bake(g)
}
function garland(scene){
 const g=group(scene)
 for(let j=-3;j<=3;j++){
  const y=k=>.436*(k/9)**2
  const x=k=>4.8*j+k*.2667
  curve(g,0x558344,Array.from({length:19},(_,i)=>[x(i-9),y(i-9),0]),.026,22)
  for(let i=-8;i<=8;i+=2){
   const h=i%4?.109:.228
   stem(g,wood,[x(i),y(i),0],[x(i),y(i)-h,0],.012)
   if(i%4)ball(g,i===-6?0xff5742:lamp,x(i),y(i)-h,0,.083,.115,.084,10)
   else {spark(g,x(i),y(i)-h,0,.138);gleam(g,x(i),y(i)-h,.14,.87,.514)}
  }
 }
 return bake(g)
}
function present(p,x,z,s,c,ribbon){
 const g=group(p,x,.024,z);g.scale.setScalar(s)
 round(g,c,0,.388,0,1,.771,.94,.058)
 round(g,c,0,.817,0,1.061,.183,1.015,.045)
 box(g,ribbon,0,.474,0,.174,.91,1.023)
 box(g,ribbon,0,.483,0,1.07,.895,.169)
 bow(g,0,1.007,0,ribbon,.938)
}
function tree(scene){
 const g=group(scene),p=group(g)
 tube(p,wood,0,.48,0,.31,.37,.96,20)
 for(let j=0;j<4;j++){
  const r=1.425-.242*j,y=.738+j*.697
  const c=[0x167254,0x188957,0x27a15b,0x42af64][j]
  tube(p,c,0,y+.677,0,.037,r,1.47,40)
  for(let i=0;i<22;i++){
   const a=i*TAU/22
   ball(p,c,.904*r*Math.cos(a),y,.904*r*Math.sin(a),.167*r,.129*r,.17*r,10)
  }
  const light=[]
  for(let i=0;i<=42;i++){
   const a=i*TAU/42+.76*j,h=.319+.114*Math.cos(3*a)
   const x=(r*(1-h/1.47)+.008)*Math.sin(a),z=(r*(1-h/1.47)+.008)*Math.cos(a)
   light.push([x,y+h,z])
   if(i%3===1)ball(p,lamp,x,y+h,z,.044, .044,.044,10)
   if(i%6===3){
    const ornaments=[0xff4743,0xffcf35,0xf4f9e1,0x54dddf]
    stem(p,gold,[x,y+h,z],[x*1.12,y+h-.099,z*1.12],.014)
    ball(p,paint(ornaments[(j+(i-3)/6)%4],{shine:.26,rim:.095}),x*1.16,y+h-.169,z*1.16,.113,.123,.113,16)
   }
  }
  curve(p,0xffc43c,light,.024,60)
 }
 const starFace=new T.Shape()
 for(let i=0;i<10;i++){
  const a=pi*i/5,r=i%2?.222:.47
  starFace[i===0?'moveTo':'lineTo'](r*Math.sin(a),r*Math.cos(a))
 }
 starFace.closePath()
 const topper=new T.ExtrudeGeometry(starFace,{depth:.082,bevelSegments:3,bevelThickness:.044,bevelSize:.04})
 topper.setIndex(Array.from({length:topper.attributes.position.count},(_,i)=>i))
 mesh(p,topper,paint(0xffc129,{flat:.46,shine:.22}),0,4.281,.031).rotation.x=-.259
 gleam(g,0,4.327,.297,1.56,.636)
 present(p,-1.162,1.017,.805,red,cream)
 present(p,.976,1.057,.935,0x51bdb0,gold)
 present(p,.211,1.617,.746,0xffbc3a,0xe64745)
 present(p,-.84,1.748,.477,0x6bb0d2,cream)
 bake(p)
 shadow(g,0,.6,4.59,4.58,.36,.019)
 return g
}
function bed(scene){
 const g=group(scene),p=group(g)
 const blanket=decorMap(600,560,c=>{
  c.fillStyle='#ffe498';c.fillRect(0,0,600,560)
  for(let k=0;k<7;k++){
   c.fillStyle='#ffa32465';c.fillRect(k*100,0,46,560);c.fillRect(0,k*100,600,46)
   c.fillStyle='#fff9d2c7';c.fillRect(k*100+66,0,8,560);c.fillRect(0,k*100+66,600,8)
  }
  for(let k=0;k<6;k++)for(let i=0;i<5;i++)star(c,k*100+31,i*100+37,17,'#fffdde',.27)
  c.fillStyle='#ffe8b3';c.fillRect(0,495,600,65);c.fillStyle='#ee883a';c.fillRect(0,521,600,8)
 })
 round(p,wood,0,1.496,.19,3.658,2.746,.354,.164)
 round(p,birch,0,1.57,.329,3.428,2.339,.34,.143)
 round(p,0xffcf76,0,1.733,.448,3.049,1.876,.21,.102)
 for(let s of [-1,1]){
  round(p,birch,1.693*s,1.446,.277,.287,2.895,.327,.142)
  ball(p,gold,1.693*s,2.964,.263,.201)
  round(p,wood,s*1.489,.32,4.566,.277,.619,.322)
  const pillow=round(p,white,s*.788,1.809,1.127,1.592,.576,1.249,.27)
  pillow.rotation.x=.387;pillow.rotation.y=s*.084
 }
 round(p,wood,0,.575,2.494,3.548,.411,4.732,.154)
 round(p,white,0,.956,2.501,3.465,.688,4.738,.218)
 round(p,paint(white,{tex:blanket,flat:.31}),0,1.298,3.404,3.616,.636,3.189,.246)
 round(p,cream,0,1.598,1.992,3.643,.313,.608,.152)
 round(p,birch,0,.76,4.86,3.734,.686,.277,.122)
 round(p,0xffc872,0,1.102,4.871,3.816,.162,.34,.079)
 spark(p,0,.75,5.058,.239,lamp)
 // A stuffed penguin tucked into the duvet.
 const toy=group(p,-.653,1.684,2.156),navy=0x294466,orange=0xff9924
 toy.rotation.x=-.121;toy.rotation.y=.317;toy.scale.setScalar(1.147)
 ball(toy,navy,0,.463,0,.465,.522,.388,24)
 ball(toy,white,0,.455,.161,.38,.426,.277,24)
 ball(toy,navy,0,.982,.009,.506,.48,.437,26)
 for(const s of [-1,1]){
  ball(toy,white,s*.157,.955,.306,.256,.287,.135,20)
  ball(toy,0x161525,s*.205,1.009,.436,.044,.062,.036)
  ball(toy,white,s*.205-.008,1.032,.467,.016)
  ball(toy,0xffaa93,s*.284,.904,.427,.064,.036,.021)
  ball(toy,navy,s*.451,.429,.031,.139,.316,.173,20).rotation.z=s*.439
  ball(toy,orange,s*.219,.081,.272,.177,.092,.214)
 }
 ball(toy,orange,0,.91,.455,.113,.064,.109)
 torus(toy,red,0,.684,0,.421,.083).rotation.x=pi/2
 round(toy,red,.198,.508,.427,.173,.437,.104,.044).rotation.z=.26
 round(toy,cream,.233,.383,.43,.18,.045,.113,.012).rotation.z=.26
 bake(p);shadow(g,0,2.594,5.174,7.76,.405,.018)
 return g
}
function bedside(scene){
 const g=group(scene),p=group(g)
 round(p,wood,0,.709,0,1.273,1.391,1.19)
 for(let i=0;i<2;i++){
  round(p,birch,0,.407+.581*i,.59,1.137,.529,.138,.068)
  ball(p,cream,0,.407+.581*i,.694,.087)
 }
 round(p,0xffca68,0,1.441,0,1.421,.171,1.289,.079)
 ball(p,red,0,1.621,0,.33,.117,.32)
 tube(p,wood,0,1.963,0,.041,.052,.72)
 tube(p,paint(0xffd657,{flat:.684}),0,2.376,0,.308,.552,.694,26)
 tube(p,lamp,0,2.05,0,.553,.562,.082,28)
 ball(p,lamp,0,2.756,0,.074)
 gleam(g,0,2.43,.645,2.824,.537)
 bake(p);shadow(g,0,0,2.15,2,.36)
 return g
}
function sockRack(scene){
 const g=group(scene)
 for(const s of [-1,1]){
  const b=group(g,s*.369,0,0);b.rotation.z=-.15
  round(b,red,0,0,0,.41,.801,.215)
  ball(b,red,-.121,-.349,.015,.326,.199,.132)
  ball(b,cream,-.333,-.35,.021,.146,.187,.139)
  round(b,cream,0,.394,.014,.514,.222,.286,.093)
  spark(b,0,.045,.121,.106)
  ball(b,gold,0,.538,-.071,.056)
 }
 return bake(g)
}
export function bedroomSet(scene,fireworks){
 const rug=background(scene),win=windowFrame(scene,fireworks),clock=wallClock(scene),birthday=birthdayFlags(scene),xmas=festiveScript(scene)
 const twinkle=garland(scene),gifts=tree(scene),sheets=bed(scene),light=bedside(scene),socks=sockRack(scene)
 const balloons=[partyBalloons(scene,-1),partyBalloons(scene,1)]
 function layout(compact){
  function place(g,x,y,z,s=1){g.position.set(x,y,z);g.scale.setScalar(s)}
  if(compact){
   place(win.g,0,4.024,.1,.928);place(clock,0,6.176,.431,.918)
   place(birthday.g,-2.116,7.789,.276,.91);place(xmas,2.104,7.823,.269,.966)
   place(twinkle,0,8.98,.324,1)
   place(sheets,-3.079,.007,.42,.71);place(gifts,2.942,0,1.23,.756)
   place(light,-1.352,0,1,.621);place(socks,.827,1.427,.33,.858)
   place(balloons[0],-3.463,4.697,.59,.86);place(balloons[1],3.481,4.96,.59,.833)
   rug.scale.set(3.94,4.84,1);rug.position.z=7.407
  }else{
   place(win.g,0,2.887,.11);place(clock,0,5.327,.474,.929)
   place(birthday.g,-5.236,4.105,.3,.936);birthday.g.scale.x=.842
   place(xmas,5.229,4.22,.269,.874)
   place(twinkle,0,5.263,.376,1.017)
   place(sheets,-5.038,.01,.299);place(gifts,5.195,0,1.858,.818)
   place(light,-2.38,0,1.481,.851);place(socks,3.244,1.745,.636,.964)
   place(balloons[0],-6.837,2.758,.944,.729);place(balloons[1],-3.39,2.742,.937,.73)
   rug.scale.set(5.207,3.865,1);rug.position.z=6.124
  }
 }
 return {layout,animate(t,won){
  win.animate(t,won);birthday.wave(t)
  balloons.forEach((g,i)=>{g.rotation.z=.036*Math.sin(t*1.6+i);g.rotation.y=.089*Math.cos(t*1.3+i)})
 }}
}
