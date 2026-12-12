// Virtual pressure in daPa, time in seconds. A manoeuvre has one continuous
// stroke and one release. No second press, probe microphone or measured data.
export const types=['A','As','Ad','B','C']
export const names={A:'常峰',As:'浅峰',Ad:'高峰',B:'平坦',C:'负压峰'}
export const duration=10,zeroTime=5.2,liftTime=1.9,tolerance=.205
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
const smooth=x=>(1-Math.cos(Math.PI*clamp(x)))/2
function profile(rand,limit){
 const press=1.96+rand()*.18
 const peak=Math.max(80,limit-Math.floor(rand()*(limit*.055+1)))
 return {
  press,zero:zeroTime,recovery:zeroTime-press,
  peak,low:-Math.max(80,peak-Math.floor(rand()*(limit*.055+1))),
  pullShare:.39+rand()*.035,
  drift:(rand()<.5?-1:1)*(.52+.072*rand()),swing:.365+.05*rand()
 }
}
export function pressure(r,t){
 const m=r.motion
 if(!m)return 0
 if(r.failure&&t>=r.lostAt)return r.lostPressure*(1-smooth((t-r.lostAt)/1.15))
 if(t<m.press)return m.peak*smooth(t/m.press)
 if(t<m.zero)return m.peak*(1-smooth((t-m.press)/m.recovery))
 if(t<=r.released||t>=duration)return 0
 const dt=t-r.released
 if(dt<m.pull)return m.low*smooth(dt/m.pull)
 return m.low*(1-smooth((dt-m.pull)/m.wait))
}
export function newRound(rand=Math.random){
 return {limit:80+Math.floor(rand()*71),stage:'idle',time:0,released:Infinity,motion:null,error:0,target:0,
  dragAt:-Infinity,pulled:false,depth:0,p:0,failure:'',lostAt:0,aligned:false}
}
export function press(r,rand=Math.random){
 if(!['idle','failed'].includes(r.stage))return
 if(r.stage==='failed')Object.assign(r,newRound(rand))
 r.motion=profile(rand,r.limit);r.stage='press'
}
function fail(r,why){
 r.failedStage=r.stage;r.failure=why;r.lostAt=r.time;r.lostPressure=r.p;r.lostDepth=r.depth;r.stage='leak'
}
export function release(r){
 if(r.stage==='press')return fail(r,'early')
 if(r.stage==='hold'){
  if(!r.aligned)return fail(r,'unsteady')
  // Within the zero line's thickness, finish the last fraction of a second.
  if(r.p>5)return fail(r,'recovering')
  r.stage='ready'
 }
 if(r.stage!=='ready')return
 // The negative stroke uses the remaining time. The full trace always
 // finishes ten seconds after the first press, including reaction time.
 r.released=Math.max(r.motion.zero,r.time);r.stage='waiting'
 const left=duration-r.released
 r.motion.pull=left*r.motion.pullShare
 r.motion.wait=left-r.motion.pull
}
export function move(r,dx){
 if(r.stage!=='hold'||!dx)return
 // Integrate pointer displacement even when it arrives in many small events.
 // A quick pull cannot throw the bud past the far side of the target.
 const before=r.target
 const inward=dx*before<0||dx*r.error<0
 if(inward&&Math.max(Math.abs(before),Math.abs(r.error))>.05)r.pulled=true
 if(inward)r.dragAt=r.time
 if(Math.abs(before)<.06&&r.time-r.dragAt<.22&&!inward)return
 const next=clamp(before+dx,-.66,.66)
 r.target=inward&&before*next<=0?0:next
}
function trackEarbud(r,step){
 const m=r.motion,age=r.time-m.press
 // Two gentle pushes. The second still acts after a successful first pull.
 const delta=(start,length)=>smooth((age-start)/length)-smooth((age-step-start)/length)
 const side=Math.sign(m.drift)
 const outward=m.drift*delta(0,1.04)
 const across=side*m.swing*delta(1.32,1.13)*(r.target*side>0?2.5:1)
 const resistance=.08+.92*smooth((r.time-r.dragAt-.18)/.27)
 r.target=clamp(r.target+(outward-across)*resistance,-.66,.66)
 // Follow the hand smoothly, with a real speed cap instead of a snap.
 const response=(r.target-r.error)*(1-Math.exp(-step*8))
 r.error+=clamp(response,-.86*step,.86*step)
 r.aligned=r.pulled&&Math.abs(r.error)<=tolerance
}
export function advance(r,dt){
 // Substeps keep input and stability timing consistent across frame rates.
 let remaining=Math.min(20,dt)
 while(remaining>1e-8&&!['idle','failed','done'].includes(r.stage)){
  const step=Math.min(remaining,1/90)
  remaining-=step;r.time+=step
  const m=r.motion,t=r.time
  if(r.stage==='leak'){
   const f=1-smooth((t-r.lostAt)/1.15)
   r.depth=r.lostDepth*f;r.p=pressure(r,t)
   if(f<=0)r.stage='failed'
   continue
  }
  if(r.stage==='press'&&t>=m.press-1e-9)r.stage='hold'
  if(r.stage==='hold')trackEarbud(r,step)
  r.p=pressure(r,t);r.depth=t<=r.released?smooth(t/m.press):1-smooth((t-r.released)/m.pull)
  if(r.stage==='hold'){
   if(t>=m.zero-1e-9){
    r.p=0
    if(r.aligned)r.stage='ready'
    else if(t>=m.zero+.62)fail(r,'unsteady')
   }
  }else if(r.stage==='ready'&&t>m.zero+liftTime)fail(r,'late')
  else if(r.stage==='waiting'){
   r.error*=Math.exp(-step*6)
   if(t>=duration-1e-9){
    r.time=duration;r.p=0;r.depth=0;r.stage='done'
   }
  }
 }
}
// EarTymp classification, with conservative demonstration subsets. Choose the
// morphology first, then the virtual ear. Timing never assigns a clinical type.
const ranges={
 A:[-55,35,.42,1.42,39,65],As:[-50,30,.12,.27,45,70],
 Ad:[-55,35,1.73,2.84,31,52],C:[-235,-120,.37,1.26,44,72]
}
export function result(r,choice='random',rand=Math.random){
 if(r.stage!=='done')return null
 if(r.report)return r.report
 const type=types.includes(choice)?choice:types[Math.floor(rand()*types.length)]
 const uniform=(a,b)=>a+(b-a)*rand()
 const ecv=+uniform(.75,1.65).toFixed(2),curve=[]
 let tpp=null,sc=null,ymax=null
 if(type==='B'){
  // Nearly flat, gentle monotonic drift. No meaningful TPP or SC.
  const slope=uniform(.009,.041)*(rand()<.5?-1:1),bend=uniform(-.36,.36)
  for(let p=-400;p<=200;p+=5){
   const u=(200-p)/600
   curve.push([p,ecv+slope*(u+bend*u*(1-u))])
  }
 }else{
  const [lo,hi,low,high,narrow,wide]=ranges[type]
  tpp=5*Math.round(uniform(lo,hi)/5)||0;sc=+uniform(low,high).toFixed(2)
  const width=uniform(narrow,wide),skew=uniform(.89,1.12),shape=uniform(1.8,2.26)
  const peak=p=>Math.exp(-.5*Math.pow(Math.abs(p-tpp)/(p<tpp?width:width*skew),shape))
  // Normalize the tail so Y(+200) is exactly ECV and Y(TPP)-ECV is SC.
  const tail=peak(200)
  for(let p=-400;p<=200;p+=5)curve.push([p,ecv+sc*((peak(p)-tail)/(1-tail))])
  ymax=ecv+sc
 }
 return r.report={type,curve,tpp,sc,ecv,ymax}
}
