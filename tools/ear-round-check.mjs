import assert from 'node:assert/strict'
import {types,newRound,press,move,advance,release,result,pressure,liftTime,duration,tolerance} from '../src/ear-round.mjs'
let seed=7124
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function start(){
 const r=newRound(rand),before=r.limit
 press(r,rand);assert.equal(r.limit,before)
 return r
}
assert.equal(newRound(()=>0).limit,80)
assert.equal(newRound(()=>.999999).limit,150)
const limits=new Set()
function center(r){
 const m=r.motion
 advance(r,m.press)
 assert.equal(r.stage,'hold')
 assert.equal(r.p,m.peak)
 advance(r,.8)
 assert(r.p<m.peak&&r.p>m.peak*.75)
 const first=r.error
 assert(Math.abs(first)>tolerance)
 move(r,-Math.sign(first)*.6)
 assert.equal(r.error,first)
 advance(r,.1)
 assert(Math.abs(r.error-first)<=.087)
 advance(r,.55)
 assert(r.aligned)
 advance(r,.85)
 assert(!r.aligned&&r.error*first<0)
 move(r,Math.sign(first)*.5)
 advance(r,.53)
 assert(r.aligned)
 assert(Number.isFinite(r.depth))
 assert(m.press>=1.96&&m.press<=2.14)
 assert.equal(m.zero,5.2)
 assert(Number.isInteger(r.limit)&&r.limit>=80&&r.limit<=150)
 assert(m.peak<=r.limit&&m.peak>=80)
 assert(m.low>=-r.limit&&m.low<=-80)
 limits.add(r.limit)
 assert(Math.abs(m.low+m.peak)<=9)
 let prev=m.peak
 for(let i=1;i<=48;i++){
  const v=pressure(r,m.press+m.recovery*i/48)
  assert(v<prev&&v>=0)
  prev=v
 }
 advance(r,m.zero-r.time+.2)
 assert.equal(r.stage,'ready')
 assert.equal(r.p,0)
}
const early=start();advance(early,.33);release(early)
const atLeak=early.p
advance(early,.27)
assert(early.p>0&&early.p<atLeak)
assert.equal(early.p,pressure(early,early.time))
advance(early,1.05)
assert.equal(pressure(early,early.time),0)
assert.equal(early.failure,'early')
const unsteady=start();advance(unsteady,6)
assert(!unsteady.aligned)
assert.equal(unsteady.failure,'unsteady')
assert.equal(unsteady.failedStage,'hold')
const missed=start();advance(missed,missed.motion.press+1);release(missed)
assert.equal(missed.failure,'unsteady')
assert.equal(missed.failedStage,'hold')
function settle(){
 const r=start()
 advance(r,r.motion.press+.8)
 move(r,-r.target);advance(r,.6)
 assert(r.aligned)
 return r
}
const escaped=settle();advance(escaped,3)
assert.equal(escaped.failure,'unsteady')
const falling=settle();release(falling)
assert.equal(falling.failure,'recovering')
assert.equal(falling.failedStage,'hold')
const edge=settle()
advance(edge,1.05);move(edge,-edge.target)
advance(edge,edge.motion.zero-edge.time-.05)
assert(edge.p>0&&edge.p<=5);release(edge);assert.equal(edge.stage,'waiting')
assert.equal(duration,10)
for(const delay of [.05,.56,1.8]){
 const r=start();center(r)
 advance(r,delay-.2>0?delay-.2:0)
 release(r)
 advance(r,duration-r.time-.01);assert.equal(r.stage,'waiting')
 advance(r,.011);assert.equal(r.stage,'done')
 assert.equal(r.time,10);assert.equal(r.p,0)
}
const late=start();center(late);advance(late,liftTime+1);assert.equal(late.failure,'late')
for(const r of [early,unsteady,late,missed,falling,escaped])assert.equal(result(r),null)
// Slow continuous mouse drags, including a second pull if the bud escapes.
for(const length of [.35,.62,.9,1.05]){
 for(const fps of [12,30,60,120]){
  for(const seed of [0,.25,.5,.9999]){
   const fixed=()=>seed,r=newRound(fixed)
   press(r,fixed)
   const pull=()=>{
    const sign=-Math.sign(r.error),frames=Math.round(length*fps)
    for(let j=0;j<frames;j++){
     const before=r.error
     move(r,sign*.59/frames)
     advance(r,length/frames)
     assert(Math.abs(r.error-before)<=.86*length/frames+1e-6)
    }
   }
   advance(r,r.motion.press+.8);pull()
   advance(r,r.motion.press+2.25-r.time)
   while(r.aligned&&r.time<4.85)advance(r,1/fps)
   if(!r.aligned)pull()
   advance(r,5.8-r.time)
   assert.equal(r.stage,'ready')
   release(r);advance(r,4.2)
   assert.equal(r.stage,'done');assert.equal(r.time,10)
  }
 }
}
const counts={},ranges={},variants={}
for(let i=0;i<10000;i++){
 const r=start()
 center(r);release(r);assert.equal(r.stage,'waiting')
 press(r);advance(r,1.2);assert(r.p<0);assert.equal(result(r),null)
 advance(r,9);assert.equal(r.stage,'done');assert.equal(r.p,0);assert.equal(r.time,10)
 assert.equal(pressure(r,r.motion.press),r.motion.peak)
 assert.equal(pressure(r,r.released+r.motion.pull),r.motion.low)
 assert.equal(pressure(r,r.motion.zero),0)
 const a=result(r,'random',rand)
 assert.equal(result(r),a)
 const {type,curve,sc,tpp,ecv,ymax}=a
 counts[type]=(counts[type]||0)+1
 assert.equal(curve.length,121);assert.equal(curve.at(-1)[0],200)
 assert.equal(curve.at(-1)[1],ecv)
 assert(ecv>=.75&&ecv<=1.65)
 assert(curve.every(([p,v],i)=>v>0&&p===-400+5*i))
 const ys=curve.map(q=>q[1])
 const peak=Math.max(...ys)
 if(type==='B'){
  assert.equal(sc,null);assert.equal(tpp,null)
  assert(peak-Math.min(...ys)<.045)
 }else{
  assert.equal(peak,ymax);assert.equal(curve[ys.indexOf(peak)][0],tpp)
  assert(Math.abs((peak-ecv)-sc)<1e-6)
  if(type==='C')assert(tpp< -100)
  else assert(Math.abs(tpp)<=100)
  if(type==='As')assert(sc<.3)
  if(type==='Ad')assert(sc>1.6)
  if(type==='A')assert(sc>.3&&sc<1.6)
 }
 const v=variants[type]??=new Set()
 v.add(ys[15].toFixed(5)+'/'+ys[71].toFixed(5)+'/'+ecv)
 const b=ranges[type]??=[100,-400,10,0]
 if(tpp!==null){b[0]=Math.min(b[0],tpp);b[1]=Math.max(b[1],tpp);b[2]=Math.min(b[2],sc);b[3]=Math.max(b[3],sc)}
}
assert.equal(limits.size,71)
console.log('Pressure scales tested:',limits.size,Math.min(...limits),Math.max(...limits))
for(const k of types){
 assert(counts[k]>1650&&variants[k].size>700)
 const r=start();center(r);release(r);advance(r,10)
 assert.equal(result(r,k,rand).type,k)
 console.log(k,counts[k],k==='B'?'flat':ranges[k],variants[k].size,'distinct profiles')
}
