import {T,TAU,canvasMap,mesh,paint} from './art.js'

// The animated texture is behind the window frame. The curtains and sill
// occlude the sky, the snow and the fireworks together.
export function nightWindow(parent,sound){
 const W=960,H=660
 let seed=2322
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function circle(c,x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()
 }
 function glow(c,x,y,r,col){
  const wash=c.createRadialGradient(x,y,0,x,y,r);wash.addColorStop(0,col);wash.addColorStop(1,'transparent')
  circle(c,x,y,r,wash)
 }
 const sky=document.createElement('canvas');sky.width=W;sky.height=H
 const c=sky.getContext('2d'),bg=c.createLinearGradient(0,0,0,H)
 bg.addColorStop(0,'#13245a');bg.addColorStop(.52,'#41579d');bg.addColorStop(.89,'#bb94cd')
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 for(let i=0;i<149;i++){
  const x=rand()*W,y=rand()*.77*H,s=rand()*2+.3
  circle(c,x,y,s,'#fffbdd')
  if(i%12===0){
   glow(c,x,y,22,'#ffdf9570');c.fillStyle='#ffebaf'
   c.fillRect(x-1,y-8,2,16);c.fillRect(x-7,y-1,14,2)
  }
 }
 glow(c,709,196,151,'#ffe49978')
 c.fillStyle='#fff3bf';c.beginPath()
 c.arc(709,196,64,-.37,4.43);c.bezierCurveTo(673,201,730,220,768,174);c.fill()
 for(let i=0;i<3;i++){
  c.fillStyle=['#655994','#444888','#35396a'][i];c.beginPath();c.moveTo(0,H)
  for(let x=0;x<=W;x+=5)c.lineTo(x,456+i*56+41*Math.cos(.009*x+i*2)+21*Math.sin(.017*x+i))
  c.lineTo(W,H);c.fill()
 }
 function fir(x,y,h,col){
  for(let i=0;i<3;i++){
   const w=h*(.134+.043*i),t=y-h+i*h*.222
   for(let j=0;j<2;j++){
    const a=w*(j?.77:1)
    c.fillStyle=j?'#adc6ee':col;c.beginPath();c.moveTo(x,t);c.lineTo(x+a,t+h*(j?.338:.475))
    c.lineTo(x,t+h*(j?.289:.439));c.lineTo(x-a,t+h*(j?.338:.475));c.fill()
   }
  }
 }
 for(let i=0;i<31;i++)fir(rand()*W,538+rand()*67,66+rand()*120,'#2b4576')
 for(let j=0;j<7;j++){
  const x=j*151+rand()*59,y=505+rand()*77,w=80+rand()*46
  c.fillStyle='#373868';c.fillRect(x,y,w,122)
  c.beginPath();c.moveTo(x-8,y+4);c.lineTo(x+w/2,y-54);c.lineTo(x+w+8,y+4)
  c.fillStyle='#753b66';c.fill();c.strokeStyle='#fff3fc';c.lineJoin='round';c.lineWidth=11;c.stroke()
  for(let i=0;i<3;i++){const u=x+10+i*w*.314
   c.fillStyle='#ffd680';c.fillRect(u,y+16,14,21);glow(c,u+8,y+26,31,'#ff934b70')}
 }
 for(let i=0;i<8;i++)fir(rand()*W,725,136+rand()*127,'#1b3756')
 for(let i=0;i<6;i++)circle(c,165*i,H+247+rand()*46,305,'#b8cfed')
 const snow=Array.from({length:68},()=>[rand()*W,rand()*H,1+rand()*3,19+rand()*36])
 const tex=canvasMap(W,H,ctx=>ctx.drawImage(sky,0,0))
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 mesh(parent,new T.PlaneGeometry(5.26,3.51),paint(0xffffff,{tex,flat:1}),0,0,.023)
 const ctx=tex.image.getContext('2d')
 const bursts=[]
 const colors=[['#ff658f','#fff1ad'],['#ffce57','#fffcdb'],['#5affd6','#fffceb'],['#ba8bff','#ffadd9'],['#ffe969','#ff9077']]
 let frame=-1,cycle=0,next=0
 function spawn(t){
  const x=[319,654,452,252,704][cycle%5]+rand()*50-25,y=201+rand()*119
  const colorset=colors[cycle++%colors.length]
  const dots=[]
  for(let i=0;i<78;i++){
   const a=TAU*(i%39)/39+rand()*.043,v=(i>=39?.59:1)*(149+rand()*67)
   dots.push([Math.cos(a)*v,Math.sin(a)*v,colorset[i%2],1.06+rand()*.434])
  }
  sound.play('lift',x/W,cycle)
  bursts.push({x,y,t,dots,index:cycle,sounded:false})
 }
 function fireworks(t){
  if(t>=next){spawn(t);next=t+.433+rand()*.17}
  while(bursts.length&&t-bursts[0].t>2.1)bursts.shift()
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.lineCap='round'
  for(const burst of bursts){
   const {x,y,dots}=burst,age=t-burst.t-.48
   if(age<0){
    const u=age/-.48,dy=y+u*u*(H-y)
    ctx.lineWidth=3;ctx.strokeStyle='#ffe49f';ctx.beginPath();ctx.moveTo(x,dy);ctx.lineTo(x-3,dy+52);ctx.stroke()
    circle(ctx,x,dy,6,'#ffe370');glow(ctx,x,dy,23,'#ff985c')
    continue
   }
   if(!burst.sounded){
    sound.play('bloom',x/W,burst.index)
    burst.sounded=true
   }
   if(age<.26)glow(ctx,x,y,83*(1-age/.26),'#ffc375')
   const travel=a=>1.11*(1-Math.exp(-a*2.56))
   const shift=travel(age),prior=Math.max(0,age-.131)
   for(const [vx,vy,col,life] of dots){
    if(age>life)continue
    const px=x+vx*shift,py=y+vy*shift+84*age*age
    ctx.globalAlpha=Math.min(1,(life-age)*1.81)
    ctx.beginPath();ctx.moveTo(x+vx*travel(prior),y+vy*travel(prior)+84*prior*prior)
    ctx.lineTo(px,py);ctx.lineWidth=4.1;ctx.strokeStyle=col;ctx.stroke()
    circle(ctx,px,py,4.8,col);circle(ctx,px,py,2.512,'#ffffde')
   }
   ctx.globalAlpha=1
  }
  ctx.restore()
 }
 return (time,celebrating)=>{
  const id=Math.floor(time*(celebrating?30:18))
  if(frame===id)return
  frame=id;ctx.drawImage(sky,0,0)
  if(!celebrating){bursts.length=0;next=time;cycle=0}
  else fireworks(time)
  for(const [x,y,r,v] of snow)circle(ctx,x+Math.sin(v+time)*14,(y+time*v)%H,r,'#ffffffd9')
  tex.needsUpdate=true
 }
}
