// Small offline waveforms for the bedroom window. Render once, then vary
// the pitch and stereo position of each firework in the game's AudioContext.
const rate=32000, tau=2*Math.PI
function sample(ctx,seconds,render){
 const buffer=ctx.createBuffer(1,Math.ceil(seconds*rate),rate)
 const out=buffer.getChannelData(0)
 render(out)
 return buffer
}
function synthesize(ctx){
 const noise=()=>2*Math.random()-1
 const lift=sample(ctx,.49,out=>{
  let phase=0,air=0,slow=0
  for(let i=0;i<out.length;i++){
   const t=i/rate,u=i/out.length
   air+=.27*(noise()-air);slow+=.054*(air-slow)
   phase+=tau*(484+905*u+16*Math.sin(t*62)+air*62)/rate
   out[i]=Math.sin(u*Math.PI)**1.45*(.108*Math.sin(phase)+.42*(air-slow))
  }
 })
 const bloom=sample(ctx,1.14,out=>{
  let rumble=0,mid=0,phase=0
  for(let i=0;i<out.length;i++){
   const t=i/rate,n=noise()
   mid+=.19*(n-mid);rumble+=.029*(mid-rumble)
   phase+=tau*(59+133*Math.exp(-t*32))/rate
   const pop=.37*Math.sin(phase)*Math.exp(-t*13)+.94*mid*Math.exp(-t*27)+1.98*rumble*Math.exp(-t*5.9)
   out[i]=Math.min(1,t*550)*pop
  }
  // A loose cascade of bright, individually enveloped pops after the bloom.
  for(let j=0;j<34;j++){
   const start=Math.floor(rate*(.067+.717*Math.random()**1.39))
   const amount=(.135+.32*Math.random())*(1-start/rate)
   const decay=.005+.013*Math.random()
   let smooth=0
   for(let k=0;k<rate*.093;k++){
    smooth+=.49*(noise()-smooth)
    out[start+k]+=smooth*amount*Math.exp(-k/(rate*decay))*Math.min(1,k/14)
   }
  }
  for(let i=out.length-1;i>=0;i--){
   const echo=i>6240?.15*out[i-3520]+.08*out[i-6240]:0
   out[i]=Math.tanh(out[i]+echo)
  }
 })
 return {lift,bloom}
}
export function fireworkSounds(getContext){
 const live=new Set()
 let bank
 function play(which,x,index){
  const ctx=getContext()
  if(!ctx||ctx.state!=='running')return
  bank??=synthesize(ctx)
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=bank[which]
  src.playbackRate.value=which==='lift'?.962+Math.random()*.086:.86+Math.random()*.29
  const volume=which==='lift'?.152:.41
  gain.gain.value=volume*(index<8?1:.55)
  src.connect(gain)
  if(ctx.createStereoPanner){
   const pan=ctx.createStereoPanner()
   pan.pan.value=(x-.5)*1.43;gain.connect(pan);pan.connect(ctx.destination)
  }else gain.connect(ctx.destination)
  const voice={src,gain}
  live.add(voice)
  src.onended=()=>{live.delete(voice);src.disconnect();gain.disconnect()}
  src.start()
 }
 function stop(){
  for(const {src,gain} of live){
   const now=src.context.currentTime
   gain.gain.setTargetAtTime(0,now,.006)
   src.stop(now+.032)
  }
  live.clear()
 }
 return {play,stop}
}
