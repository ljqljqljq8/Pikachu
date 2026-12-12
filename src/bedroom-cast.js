import {T,V,pi,TAU,paint,ball,box,torus,group,curve,bake,shadow,clamp} from './art.js'
import {round} from './parlor.js'

// The clip is mounted in the moving head's local coordinates, including on jumps.
export function whiteClip(head){
 const pin=group(head,-.564,.556,.503)
 pin.rotation.set(-.58,-.483,.359)
 const porcelain=paint(0xfffefa,{flat:.63,shine:.091})
 round(pin,0x688b8e,.011,-.018,0,.537,.156,.089,.07)
 round(pin,porcelain,.012,.006,.04,.54,.148,.096,.071)
 round(pin,0xc4d9df,-.005,.009,.092,.359,.033,.016,.01)
 for(let j=0;j<5;j++){
  const a=TAU*j/5
  ball(pin,porcelain,.155+.091*Math.sin(a),.091*Math.cos(a),.114,.076,.093,.047).rotation.z=-a
 }
 ball(pin,0xffce46,.155,0,.161,.068,.068,.036)
 bake(pin)
}
const ink=paint(0x211417,{flat:.78}),peach=0xeaab7e,blush=paint(0xff8470,{flat:.86})
export function makeBug(scene,i){
 const root=group(scene),axis=group(root),body=group(axis),shell=group(body)
 const shade=shadow(root,0,.061,1.22,.794,.37,.042)
 const eyes=Array.from({length:4},()=>group(body)),arms=[],legs=[],feelers=[]
 ball(shell,ink,0,.476,-.037,.411,.452,.263)
 ball(shell,0x74412a,0,.485,-.006,.38,.423,.253)
 ball(shell,ink,0,.541,.081,.32,.443,.255)
 ball(shell,0xac7150,0,.54,.117,.29,.402,.248)
 ball(shell,ink,0,1.012,.055,.487,.379,.291,28)
 ball(shell,peach,0,1.021,.093,.451,.346,.333,28)
 function stroke(g,pts,r=.021){return curve(g,ink,pts,r,12)}
 for(const s of [-1,1]){
  const x=.126*s
  ball(shell,blush,.21*s,1.019,.391,.054,.032,.026)
  // Smile, delighted squint, surprised face and a wink.
  for(const [k,g] of eyes.entries()){
   if(k===1||k===3&&s<0)stroke(g,[[x-.052,1.073,.42],[x,1.115,.421],[x+.052,1.073,.42]],.017)
   else ball(g,ink,x,1.082,.412,k===2?.041:.029,k===2?.052:.031,.028)
  }
  const antenna=group(body,.079*s,1.334,.022),h=s===-1?.462:.271
  stroke(antenna,[[0,0,0],[.011*s,h*.59,.004],[s*.121,h,.046]],.021)
  ball(antenna,ink,s*.121,h,.046,.023);bake(antenna);feelers.push(antenna)
  const hand=group(body,.272*s,.669,.317)
  stroke(hand,[[0,0,0],[.041*s,.142,.022],[-.014*s,.265,.083]],.025)
  ball(hand,ink,-.014*s,.255,.085,.045)
  for(let j=-1;j<=1;j++){
   const a=[-.014*s+.046*j,.304-.016*Math.abs(j),.087]
   stroke(hand,[[-.014*s,.248,.085],[-.014*s+.019*j,.281,.084],a],.014)
   ball(hand,ink,...a,.014)
  }
  bake(hand);arms.push(hand)
  const foot=group(body,.081*s,.189,.046)
  box(foot,ink,0,-.082,0,.044,.153,.059);ball(foot,ink,.022*s,-.149,.039,.071,.043,.084)
  bake(foot);legs.push(foot)
 }
 for(const k of [0,1,3]){
  const g=eyes[k]
  ball(g,ink,0,.876,.416,.095,k===1?.086:.066,.026)
  if(k!==1)round(g,0xfffaf4,0,.899,.442,.124,.026,.012,.006)
  ball(g,blush,0,.844,.439,.045,.019,.01)
 }
 ball(eyes[2],ink,0,.884,.411,.052,.071,.022)
 bake(shell);eyes.forEach(g=>bake(g))
 const bug={root,alive:true,heading:0,turn:0,hop:0,flash:0,phase:i*1.651,shade,
  tick(t,angle,hot){
   const r=this.stride,run=Math.sin(r),wave=Math.sin(r*.55)
   const mood=hot?2:(Math.floor(t*.95)+i)%4
   eyes.forEach((g,j)=>g.visible=j===mood)
   const jump=.307*Math.sin(pi*clamp(this.hop/.415))
   axis.position.y=.043+jump+.054*Math.abs(run)
   axis.rotation.set(-angle*.89,-.23*Math.cos(this.heading),.087*run-.113*Math.cos(this.heading))
   shade.material.opacity=.31-jump*.55
   body.scale.set(1+.025*run,1-.032*run,1)
   for(let j=0;j<2;j++){
    const s=j?1:-1
    arms[j].rotation.z=-s*(hot?.86+.69*wave:mood===1?.39+.35*run:.16+.266*wave)
    legs[j].rotation.x=s*run*.91;legs[j].rotation.z=s*wave*.395
    feelers[j].rotation.z=s*.155+wave*.233
   }
  }}
 return bug
}
export function poof(scene){
 const groupFX=group(scene);groupFX.visible=false
 const particles=Array.from({length:16},(_,i)=>{
  const g=group(groupFX)
  if(i%2){
   for(let j=0;j<5;j++){
    const a=j*TAU/5
    ball(g,paint(0xffc414,{flat:.86}),.071*Math.sin(a),.071*Math.cos(a),0,.044,.094,.051,9).rotation.z=-a
   }
  }else ball(g,0xfffadd,0,0,0,.168)
  return bake(g)
 })
 let start=-1
 return {hit(p,t){groupFX.position.copy(p);groupFX.position.y=.33;start=t},reset(){start=-1;groupFX.visible=false},
  draw(t){
   const u=clamp((t-start)/.56);groupFX.visible=u<1
   if(u>=1)return
   particles.forEach((g,i)=>{
    const a=TAU*i/16,d=Math.sqrt(u)*1.046
    g.position.set(Math.sin(a)*d,Math.sin(pi*u)*(.691+(i%3)*.157),Math.cos(a)*d)
    g.scale.setScalar(1.236*(1-u**2));g.rotation.z=5*u+a
   })
  }}
}
