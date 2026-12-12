import {T,V,pi,TAU,paint,canvasMap,mesh,group,ball,box,torus,curve,tube} from './art.js'

const velvet=0xbe142b,ink=0x101420,navy=0x1b2c4d,white=0xfff9e9
const gold=paint(0xffcf68,{shine:.38,flat:.21}),silver=paint(0xe1eafa,{shine:.47,flat:.32})
const ruby=paint(0xd40729,{shine:.42,rim:.08})
function jewel(p,x,y,z,r){
 ball(p,silver,x,y,z,r*1.19,r*1.35,r*.69,18)
 ball(p,ruby,x,y,z+r*.29,r,r*1.18,r*.74,10)
 ball(p,0xffd9cc,x-r*.42,y+r*.55,z+r*.9,r*.19,r*.22,r*.1,10)
}
export function crown(g){
 const liner=tube(g,velvet,0,-.018,0,.45,.392,.091,56)
 liner.scale.z=.82
 const base=tube(g,silver,0,.077,0,.478,.455,.171,56)
 base.scale.z=.82
 for(const y of [.024,.154]){
  const rim=torus(g,silver,0,y,0,.467,.023)
  rim.rotation.x=pi/2;rim.scale.y=.82
 }
 for(let k=0;k<24;k++){
  const a=TAU*k/24
  const tile=box(g,ruby,.474*Math.sin(a),.091,.391*Math.cos(a),.093,.069,.026)
  tile.rotation.y=a
 }
 for(let k=0;k<8;k++){
  const a=k*TAU/8,h=k===0?.539:.382+.038*Math.cos(2*a)
  const p=group(g,.47*Math.sin(a),0,.382*Math.cos(a))
  p.rotation.y=a
  for(const s of [-1,1]){
   curve(p,silver,[[s*.17,.16,-.022],[s*.11,.216,.006],[s*.093,h-.106,.04],[0,h,.051]],.021)
   curve(p,silver,[[s*.022,.162,.001],[s*.075,.242,.027],[s*.146,.25,-.003]],.013)
  }
  jewel(p,0,h+.01,.054,.029)
  if(!k)jewel(p,0,.317,.053,.11)
  else{
   curve(p,silver,[[0,.161,.004],[0,h,.051]],.019)
   jewel(p,0,h-.086,.039,.046)
  }
 }
}

function zipper(g){
 const p=group(g,.984,.789,-.092)
 p.rotation.y=pi/2
 p.rotation.z=.204
 ball(p,ink,0,0,0,.254,.06,.023)
 curve(p,silver,[[-.202,0,.015],[0,0,.027],[.202,0,.016]],.011)
 for(let i=-9;i<=9;i++)box(p,silver,i*.022,0,.027-i*i*.00013,.009,.03,.01)
 curve(p,silver,[[.117,0,.025],[.159,-.017,.03],[.168,-.094,.037],[.13,-.086,.032],[.117,0,.025]],.009)
}
function clasp(p,x,y,z,size){
 const medallion=group(p,x,y,z)
 medallion.scale.setScalar(size)
 ball(medallion,gold,0,0,0,.126,.126,.034)
 torus(medallion,white,0,0,.019,.099,.012)
 jewel(medallion,0,0,.046,.062)
}
export function formalCollar(p,id){
 const g=group(p,0,.465,.899)
 g.rotation.x=.48
 const leather=id===6,royal=id===8
 ball(g,royal?velvet:ink,0,0,-.059,.283,.154,.132)
 for(const s of [-1,1]){
  ball(g,leather?0x252637:white,.153*s,.064,.02,.192,.094,.078).rotation.z=s*.57
  if(leather)ball(g,silver,.2*s,.051,.092,.022)
 }
 if(leather){
  for(const s of [-1,1])curve(g,silver,[[0,-.131,.018],[.01*s,-.006,.085],[s*.155,.117,.102]],.01)
  box(g,silver,0,-.04,.088,.04,.083,.021)
 }else if(royal){
  for(const s of [-1,1]){
   ball(g,white,.117*s,-.018,.119,.127,.076,.042).rotation.z=.42*s
   ball(g,white,.066*s,-.092,.087,.051,.123,.03).rotation.z=.4*s
  }
  clasp(g,0,-.015,.166,.71)
 }else{
  ball(g,navy,0,-.079,.097,.06,.135,.025)
  ball(g,0x294977,0,.017,.118,.061,.048,.032)
  for(const s of [-1,1])for(let j=0;j<3;j++)
   ball(g,gold,s*(.124+j*.021),-.089+j*.067,.087,.021,.021,.014)
 }
}
function braid(g){
 const p=group(g,.992,.814,.076)
 p.rotation.y=1.43
 p.rotation.z=.115
 for(let k=0;k<3;k++){
  const y=.098-.098*k,w=.115-.012*k
  curve(p,gold,[[-w,y+.017,-.035],[0,y-.006,.018],[w,y+.017,.005]],.014)
  for(const s of [-1,1]){
   const end=s<0?-.022:.01
   torus(p,gold,s*w,y+.017,end,.036,.009)
   ball(p,silver,s*w,y+.017,end,.026,.026,.029)
  }
 }
}
const textiles=[]
function jacquard(royal){
 const k=+royal
 if(textiles[k])return textiles[k]
 const tex=canvasMap(1536,448,(c,w,h)=>{
  c.fillStyle=royal?'#c8162a':'#243956';c.fillRect(0,0,w,h)
  c.lineCap='round';c.lineJoin='round'
  function line(d,color,r){
   c.strokeStyle=color;c.lineWidth=r;c.stroke(new Path2D(d))
  }
  const braid='#ffd475',lace=royal?'#ffe3a1':'#deebff'
  for(let j=0;j<6;j++)for(let i=-1;i<16;i++){
   c.save();c.translate(i*110+j%2*55,j*82)
   line('M0 28 Q-48 -4 0 -36 Q48 -4 0 28 M0 4 Q-16 -4 0 -19 Q16 -4 0 4','#ffffff10',3.7)
   c.restore()
  }
  if(royal){
   c.fillStyle='#fff8e9';c.fillRect(0,393,w,55);c.fillRect(0,0,44,h)
  }
  const inset=royal?61:23
  c.strokeStyle=braid;c.lineWidth=9;c.strokeRect(inset,42,w-2*inset,h-42-inset)
  c.strokeStyle=lace;c.lineWidth=4;c.strokeRect(inset+13,55,w-2*inset-26,h-68-inset)
  for(let i=0;i<13;i++){
   c.save()
   c.translate(inset+51+i*(w-2*inset-102)/12,h-inset-46)
   line('M-55 15 Q-7 -15 47 12 M-35 7 Q-57 -33 -20 -46 Q8 -48 -11 -25',lace,5.4)
   c.fillStyle=lace
   for(let j=0;j<6;j++){
    c.rotate(pi/3);c.beginPath();c.ellipse(0,15,7,13,0,0,TAU);c.fill()
   }
   c.fillStyle=braid;c.beginPath();c.arc(0,0,9,0,TAU);c.fill()
   c.restore()
  }
  for(const x of [inset+38,w-inset-38])for(let y=93;y<h-inset-88;y+=46){
   c.save();c.translate(x,y);c.rotate(pi/4);c.fillStyle=lace;c.fillRect(-9,-9,18,18);c.restore()
  }
 })
 return textiles[k]=paint(0xffffff,{tex,shine:.066,rim:.056})
}
// The upper edge tucks beneath the bulb. Below it the hem widens beyond
// the hind legs' swing envelope, including lateral steps and shoe cuffs.
function tails(p,royal){
 const path=a=>new T.CatmullRomCurve3(a.map(([x,z])=>V(x,0,z)))
 const seam=path([[.905,.046],[.954,-.15],[.955,-.454],[.998,-.807],[.955,-1.065],[.756,-1.211],[.428,-1.322],[.004,-1.36]])
 const hem=path([[1.21,royal?.036:-.21],[1.303,-.5],[1.32,-.92],[1.26,-1.29],[1.082,-1.595],[.782,-1.708],[.423,-1.707],[royal?0:.071,-1.707]])
 function at(u,v){
  const pos=seam.getPoint(u).lerp(hem.getPoint(u),v+.186*Math.sin(pi*v))
  const wave=v*(.015*Math.sin(34*u)+.008*Math.sin(53*u))
  pos.x+=wave*Math.cos(pi*u/2)
  pos.z-=wave*Math.sin(pi*u/2)
  pos.y=1.017-v*((royal?.769:.712)-.116*Math.exp(-u*12)-.056*u+wave*.47)
  return pos.toArray()
 }
 const cloth=new T.PlaneGeometry(1,1,82,23),{position,uv}=cloth.attributes
 for(let j=0;j<position.count;j++)position.setXYZ(j,...at(uv.getX(j),1-uv.getY(j)))
 cloth.computeVertexNormals()
 mesh(p,cloth,jacquard(royal))
 for(const v of [.215,1])
  curve(p,v===1&&royal?white:gold,Array.from({length:52},(_,i)=>at(i/51,v)),royal?.022:.012,80)
 for(const u of [0,1])curve(p,gold,Array.from({length:15},(_,i)=>at(u,i/14)),.014,23)
}
function fur(p){
 const fluffy=paint(0xfff9ef,{flat:.34,rim:.133})
 const path=[[.76,.985,.867],[.96,.927,.576],[.974,.877,.282],[.997,.876,-.075],[1.046,.885,-.514],[1.044,.88,-.882],[.965,.852,-1.159],[.783,.85,-1.289],[.427,.844,-1.38],[0,.845,-1.424]]
 curve(p,fluffy,path,.146,62)
 const neckline=new T.CatmullRomCurve3(path.map(v=>V(...v)))
 for(let i=0;i<=30;i++){
  const point=neckline.getPoint(i/30)
  ball(p,fluffy,point.x,point.y-.024,point.z,.153,.157+.014*Math.cos(3*i),.159,14)
  if(i%3===1){
   const a=i/30*pi*.65-.41
   ball(p,ink,point.x+.145*Math.cos(a),point.y-.047,point.z-.145*Math.sin(a),.032,.043,.032,12).rotation.z=.65
  }
 }
 const badge=group(p,1.142,.861,.195);badge.rotation.y=pi/2
 clasp(badge,0,0,0,.82)
 curve(p,gold,[[1.136,.852,.195],[1.211,.697,-.05],[1.165,.775,-.45]],.013)
}
export function outerwear(p,id){
 // Reflect the left half after building the curved seams in body space.
 for(const sign of [-1,1]){
  const g=group(p)
  g.scale.x=sign
  if(id===6)zipper(g)
  else{
   tails(g,id===8)
   if(id===8)fur(g)
   else braid(g)
  }
 }
}
export function buckle(p,royal){
 ball(p,royal?velvet:navy,0,0,0,.132,.052,.026)
 torus(p,gold,0,0,.026,.041,.012)
 ball(p,royal?ruby:white,0,0,.028,.027,.027,.021)
}
