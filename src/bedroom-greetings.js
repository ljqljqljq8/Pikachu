import {T,TAU,decorMap,group,curve,ball,bake} from './art.js'

// Cut-out cloth and lettering keep their silhouettes against the wallpaper.
function cutout(parent,map,w,h,x,y,z){
 if(!map)return
 map.colorSpace=T.SRGBColorSpace
 const m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 const q=new T.Mesh(new T.PlaneGeometry(w,h),m)
 q.position.set(x,y,z);parent.add(q);return q
}
const cloth=[
 ['#fa7163','#cd3445'],['#53cdb2','#0a907f'],['#ffb744','#f17920'],
 ['#ab87ec','#8551ba'],['#ff89ab','#d84272'],['#73bcf5','#367cc6']
]
function pennant(ch,index){
 return decorMap(220,312,(c,w,h)=>{
  const grad=c.createLinearGradient(0,8,50,292)
  const [a,b]=cloth[index]
  grad.addColorStop(0,b);grad.addColorStop(.11,a);grad.addColorStop(1,b)
  c.lineJoin='round'
  const flag=new Path2D('M11 10 Q110 17 209 10 L204 281 Q203 289 195 285 L110 246 L25 285 Q17 289 16 281 Z')
  c.shadowColor='#9d511b75';c.shadowBlur=7;c.shadowOffsetY=11
  c.fillStyle=grad;c.fill(flag)
  c.shadowColor='transparent'
  c.lineWidth=4;c.strokeStyle='#fff3c9';c.stroke(flag)
  c.setLineDash([5,6]);c.strokeStyle='#fff2bfac';c.lineWidth=3
  c.stroke(new Path2D('M27 24 Q110 30 193 24 L188 260 L110 226 L32 260 Z'))
  c.setLineDash([])
  c.fillStyle='#ffffff36';c.fillRect(15,15,190,17)
  c.font='900 178px "Arial Rounded MT Bold","Arial Black","Trebuchet MS",sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.lineWidth=3
  c.fillStyle='#752c4069';c.fillText(ch,110,151,154)
  c.fillStyle=c.strokeStyle='#ffffef';c.strokeText(ch,110,141,154);c.fillText(ch,110,141,154)
 })
}
export function birthdayFlags(scene){
 const g=group(scene),trim=group(g),flags=[]
 function row(text,colors,span,step,top,sag,width){
  const f=x=>top+sag*((x/span)**2-1)
  curve(trim,0xb36b38,Array.from({length:17},(_,j)=>{
   const x=(j-8)*span/8;return [x,f(x),0]
  }),.022,34)
  for(const s of [-1,1]){
   const p=group(trim,s*span,top,.048)
   ball(p,0xffb722,0,0,0,.072,.072,.043)
   ball(p,0xfff8c3,-.015,.02,.031,.028)
  }
  Array.from(text).forEach((ch,j)=>{
   const x=(j-(text.length-1)*.5)*step
   const hanger=group(g,x,f(x),.052)
   hanger.rotation.z=Math.atan(2*sag*x/(span*span))+.023*Math.sin(j*4)
   const h=width*1.419
   cutout(hanger,pennant(ch,colors[j]),width,h,0,-.445*h,0)
   flags.push(hanger)
  })
 }
 row('HAPPY',[0,1,2,3,4],1.93,.652,.975,.302,.654)
 row('BIRTHDAY',[5,4,2,1,0,3,2,1],2.23,.528,.043,.287,.572)
 bake(trim)
 return {g,wave(t){flags.forEach((o,i)=>{o.rotation.x=.082+.084*Math.sin(t*1.68+i*.87)})}}
}
function xmasArt(c){
 const path=(d,col,line=0)=>{
  const p=new Path2D(d)
  if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}
 }
 const circle=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
 const leaf=(x,y,a,s)=>{
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
  const d='M0 0 Q-2 -44 -33 -48 Q-9 -69 -29 -94 Q-3 -100 0 -140 Q13 -109 42 -102 Q22 -77 48 -55 Q15 -43 0 0'
  path(d,'#fff6d3',10);path(d,'#177448')
  path('M0 0 Q-2 -44 -33 -48 Q-9 -69 -29 -94 Q-3 -100 0 -140Z','#289e61')
  path('M0 -12 Q9 -71 1 -114','#95c863',4);c.restore()
 }
 const holly=(x,y,a)=>{
  c.save();c.translate(x,y);c.rotate(a)
  for(const s of [-1,1]){
   for(let j=0;j<9;j++){
    const v=-16-j*15
    path('M0 '+v+'l'+s*(41-j*2.8)+' -33','#136046',5)
   }
  }
  path('M0 4 L0 -158','#1f7545',6)
  leaf(0,0,-.97,.86);leaf(0,0,.67,.88)
  for(let [dx,dy] of [[-19,-21],[19,-24],[3,8]]){
   circle(dx,dy,24,'#fff1ce');circle(dx,dy,20,'#cf263a');circle(dx-4,dy-5,14,'#fb4c44');circle(dx-8,dy-8,5,'#fff7cc')
  }
  c.restore()
 }
 const twinkle=(x,y,r)=>{
  c.save();c.translate(x,y);c.scale(r,r)
  const d='M0 -1 Q.12 -.08 .87 0 Q.1 .11 0 1 Q-.12 .12 -.87 0 Q-.09 -.08 0 -1'
  path(d,'#fff6d7',.2);path(d,'#ee8b20');c.restore()
 }
 c.lineJoin=c.lineCap='round'
 // Fit actual ink bounds so different installed cursive fonts keep the same spacing.
 function word(str,x,y,w,h,a,b){
  c.save()
  c.font='300px "Brush Script MT","Snell Roundhand","Segoe Script","Apple Chancery",cursive'
  // Some browsers expose only the advance width, or hide font metrics.
  let m
  try{m=c.measureText(str)}catch{}
  const mw=m?.actualBoundingBoxLeft+m?.actualBoundingBoxRight
  const mh=m?.actualBoundingBoxAscent+m?.actualBoundingBoxDescent
  const ink=Number.isFinite(mw)&&mw>0&&Number.isFinite(mh)&&mh>0
  const width=ink?mw:Number.isFinite(m?.width)&&m.width>0?m.width:165*str.length
  const height=ink?mh:300
  const tx=ink?m.actualBoundingBoxLeft:width/2,ty=ink?m.actualBoundingBoxAscent:height/2
  if(!ink){c.textAlign='center';c.textBaseline='middle'}
  c.translate(x,y);c.scale(w/width,h/height)
  const fill=c.createLinearGradient(0,0,0,height)
  fill.addColorStop(0,a);fill.addColorStop(1,b)
  c.shadowColor='#8f411983';c.shadowOffsetY=11;c.shadowBlur=5
  c.strokeStyle='#fff9da';c.lineWidth=28;c.strokeText(str,tx,ty)
  c.shadowColor='transparent'
  c.fillStyle=fill;c.fillText(str,tx,ty);c.strokeStyle=fill;c.lineWidth=3;c.strokeText(str,tx,ty)
  c.restore()
 }
 c.save();c.translate(540,288);c.rotate(-.063);c.translate(-540,-288)
 word('Merry',222,54,617,249,'#f74243','#b5122d')
 word('Christmas',51,272,957,208,'#158553','#095738')
 holly(154,220,-.33);holly(925,227,.45)
 c.save();c.translate(939,236);c.rotate(.115)
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  const loop='M3 0 Q72 -59 74 -14 Q83 36 4 10 Q47 29 61 51 L43 47 L42 65 Q12 43 3 0'
  path(loop,'#fff1cf',8);path(loop,'#d62b30')
  path('M25 0 Q51 -26 66 -22 Q69 -3 25 0','#fc6751')
  c.restore()
 }
 circle(0,5,18,'#ff5848');c.restore()
 const swash='M189 529 C392 487 752 481 921 536 Q741 513 566 525 Q305 553 189 529'
 path(swash,'#fff7d6',12);path(swash,'#de3435')
 twinkle(115,514,39);twinkle(956,485,27);twinkle(73,94,20);twinkle(1022,231,29)
 c.restore()
}
export function festiveScript(scene){
 const g=group(scene)
 cutout(g,decorMap(1080,606,xmasArt),4.426,2.484,0,0,0)
 return g
}
