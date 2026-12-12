import {pressure,duration,zeroTime} from './ear-round.mjs'
const ink='#416966',teal='#07897e'
export function plot(canvas,steps=null){
 const c=canvas.getContext('2d')
 let w,h,l,r,top,base,small,gridWidth,gridPeak
 function size(){
  const width=canvas.clientWidth,height=canvas.clientHeight
  const ratio=Math.min(2.5,Math.max(devicePixelRatio,1.5))
  if(w===width&&h===height&&canvas.width===Math.floor(w*ratio))return
  w=width;h=height;gridWidth=undefined;small=w<505||h<158
  canvas.width=w*ratio;canvas.height=h*ratio
  c.setTransform(ratio,0,0,ratio,0,0);c.lineCap=c.lineJoin='round'
  l=small?38:53;r=w-(small?16:26);top=small?23:29;base=h-(small?21:28)
 }
 function label(str,x,y,align='center',color=ink,bold=600){
  c.font=bold+' '+(small?11:14)+'px "Trebuchet MS","Microsoft YaHei",sans-serif'
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
 }
 function line(x,y,a,b,color='#e1ece9',width=1){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function axes(unit,horiz,values,ticks,x,y){
  c.clearRect(0,0,w,h)
  label(unit,l,top*.45,'left');label(horiz,r,top*.45,'right')
  for(const a of values){
   line(l,y(a),r,y(a),a?'#d9e9e6':'#8bb6b1',a?1:1.45)
   label(a>10?'+'+a:a,l-6,y(a),'right')
  }
  for(const a of ticks){
   line(x(a),top,x(a),base,x(a)===l?'#8bb6b1':'#e1ece9')
   label(a===200?'+200':+a.toFixed(1),x(a),base+(h-base)*.58,a===ticks.at(-1)?'right':'center')
  }
 }
 function stroke(points,zero){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.strokeStyle=teal;c.lineWidth=small?2.8:3.8;c.stroke()
  c.lineTo(r,zero);c.lineTo(l,zero);c.closePath()
  const grad=c.createLinearGradient(0,top,0,base)
  grad.addColorStop(0,'#58d9ae75');grad.addColorStop(1,'#5ee0c31c')
  c.fillStyle=grad;c.fill()
 }
 function tymp(data){
  const {tpp,ymax,ecv,curve}=data
  const max=Math.max(2,Math.ceil(((ymax??ecv)+.15)*2)/2)
  const x=p=>l+(r-l)*(p+400)/600,y=v=>base-(base-top)*v/max
  const ticks=[]
  for(let a=0;a<=max;a+=max>3||base-top<95?1:.5)ticks.push(a)
  axes('声导纳 (mL)','气压 (daPa)',ticks,[-400,-200,0,200],x,y)
  stroke(curve.map(([p,a])=>[x(p),y(a)]),base)
  if(tpp!==null){
   const u=x(tpp),v=y(ymax)
   line(u,v+3,u,base,'#2f978a82',1.2)
   label('TPP',u,v-10,'center',teal,800)
  }
  const gap=y(ecv)-8
  label('ECV',r-3,gap,'right',ink,700)
 }
 // Live and replay use the same clock and the same pressure model.
 // Only draw samples through the current instant, including a failed seal.
 function wave(round,live=false){
  if(!w||!h)return
  const elapsed=round.time,m=round.motion,limit=round.limit
  if(canvas.dataset.limit!==String(limit))canvas.dataset.limit=String(limit)
  const end=duration
  const tight=h<79,orange='#db652b',blue='#187fc3'
  const left=live?(small?36:49):l,right=live?w-(small?12:18):r
  const yTop=live?(tight?5:8):top,yBottom=live?h-(tight?13:18):base
  const x=t=>left+(right-left)*t/end,y=p=>yTop+(yBottom-yTop)*(1-p/(limit*1.055))*.5,zero=y(0)
  if(live){
   // Phase boundaries share the plot's time scale, including its margins.
   const peakTime=m?.press??2.05
   if(steps&&(gridWidth!==w||gridPeak!==peakTime)){
    gridWidth=w;gridPeak=peakTime
    const first=x(peakTime),second=x(zeroTime)
    steps.style.gridTemplateColumns=first+'px '+(second-first)+'px minmax(0,1fr)'
   }
   c.clearRect(0,0,w,h)
   const step=Math.max(2,Math.ceil(end*39/(right-left)))
   for(let t=0;t<=end;t+=step){
    line(x(t),yTop,x(t),yBottom,'#e1eeeb')
    if(t||!tight)label(t+'s',x(t),h-(tight?5:7))
   }
   for(const v of [limit,0,-limit]){
    line(left,y(v),right,y(v),v?'#e1eeeb':'#9cbfbb',v?1:1.5)
    if(v||h>48)label(v>0?'+'+v:v,left-5,y(v),'right',v>0?orange:v<0?blue:ink)
   }
  }else{
   const ticks=[]
   for(let t=0;t<end-1.35;t+=2)ticks.push(t)
   ticks.push(end)
   axes('气压 (daPa)','时间 (s)',[limit,0,-limit],ticks,x,y)
  }
  if(m&&elapsed>=m.press){
   const apex=x(m.press)
   line(apex,yTop,apex,zero,'#d6764099',1.25)
   if(h>=72)label('正压峰值',apex,zero+(yBottom-zero)*.55,'center','#a34c20',800)
  }
  if(!elapsed)return
  const cursor=x(elapsed)
  const grad=c.createLinearGradient(0,yTop,0,yBottom)
  grad.addColorStop(0,'#ffae586b');grad.addColorStop(.5,'#ffd6a22d')
  grad.addColorStop(.5,'#69c5ff25');grad.addColorStop(1,'#56b4ff75')
  let inked=orange
  if(round.released<elapsed){
   const split=round.released/end
   inked=c.createLinearGradient(left,0,right,0)
   inked.addColorStop(split,orange);inked.addColorStop(split,blue)
  }
  c.beginPath();c.moveTo(left,zero)
  const n=Math.max(1,Math.ceil((cursor-left)*.7))
  for(let i=1;i<=n;i++){
   const t=elapsed*i/n
   c.lineTo(x(t),y(i===n?round.p:pressure(round,t)))
  }
  c.lineWidth=small?2.7:3.6;c.strokeStyle=inked;c.stroke()
  c.lineTo(cursor,zero);c.closePath();c.fillStyle=grad;c.fill()
  if(live)line(cursor,yTop,cursor,round.released<=elapsed?yBottom:zero,'#287f7880',1.5)
 }
 return {size,tymp,wave}
}
