import {T,V,pi,clamp,env,paint,canvasMap,group,mesh,ball,tube,torus,box,stem,curve,bake,shadow} from './art.js'
import {createBulba} from './bulba.js'
import {vines} from './vines.js'
import {chase} from './ear-chase.js'
import {round} from './parlor.js'
const teal=0x239e9c,foam=0x88d9c6,white=0xfffdf1,ink=0x215669,apricot=0xffb952,wood=0xe9a365
function leaf(p,x,y,z,angle,size=1){
 const g=group(p,x,y,z);g.rotation.z=angle;g.scale.setScalar(size)
 ball(g,0x56ae50,0,.17,0,.105,.22,.061).rotation.y=.25
 stem(g,0xacda61,[0,0,.04],[0,.3,.047],.017,.001)
}
function cross(g,x,y,z,s){
 round(g,0xff7661,x,y,z,s,.33*s,.09)
 round(g,0xff7661,x,y,z+.004,.33*s,s,.09)
}
// The little annex shares the windmill's day/night and camera-occlusion rules.
export function earDoor(mill){
 const g=group(mill,2.04,0,1.03)
 round(g,0xfff1cf,0,1.22,0,2.36,2.42,1.85,.18)
 round(g,teal,0,1.03,.89,1.52,2.06,.28,.2)
 round(g,0x88dedc,0,1,.98,1.33,1.95,.22)
 box(g,white,0,1,1.11,.054,1.8,.05)
 for(const s of [-1,1]){
  ball(g,apricot,s*.14,.87,1.16,.077)
  tube(g,wood,s*.96,.21,1,.23,.15,.42)
  for(let j=-1;j<=1;j++)leaf(g,s*.96,.38,1,-j*.56,1.24)
 }
 round(g,teal,0,2.36,0,2.64,.41,2.36,.2)
 for(let i=-3;i<=3;i++){
  const c=i%2?foam:white
  round(g,c,i*.363,2.17,1.23,.37,.21,.7,.08).rotation.x=.45
  ball(g,c,i*.363,1.998,1.5,.183,.18,.121)
 }
 const sign=canvasMap(640,162,c=>{
  c.fillStyle='#fffbed';c.fillRect(0,0,640,162)
  c.font='900 117px Microsoft YaHei, sans-serif';c.textAlign='center';c.fillStyle='#0e736e';c.fillText('听力妙妙屋',320,121,605)
 })
 round(g,teal,0,2.7,1.09,2.41,.7,.16)
 mesh(g,new T.PlaneGeometry(2.29,.575),paint(white,{tex:sign,flat:.65,glow:.73}),0,2.7,1.18)
 ball(g,white,0,3.24,.88,.425,.425,.203);cross(g,0,3.26,1.09,.53)
 return bake(g)
}
function plant(g,x,y,z,s=1){
 const p=group(g,x,y,z);p.scale.setScalar(s)
 tube(p,0xe48b5c,0,.25,0,.35,.249,.5,26)
 tube(p,0xffc776,0,.49,0,.38,.38,.117,26)
 for(let j=-2;j<=2;j++)leaf(p,j*.05,.52,-.06*Math.abs(j),j*.5,(j===0?2.66:2.14))
}
function room(scene){
 const r=group(scene)
 box(r,0xffdfa6,0,-.17,0,45,.31,54)
 for(let i=-24;i<=24;i++)box(r,0xf6c389,i*1.08,-.012,0,.019,.012,54)
 box(r,0xfff0d1,0,13,-3.7,44,28,.1)
 for(let i=-29;i<=29;i++)round(r,i%2?0x81cdbb:0x89d7bf,i*.74,.58,-3.52,.735,1.41,.22,.059)
 round(r,teal,0,1.35,-3.49,42,.13,.35)
 // Recessed skylight with hills, clouds, wooden framing and a striped valance.
 for(let i=-2;i<=2;i++){
  const win=group(r,9.8*i,0,-3.21)
  round(win,wood,0,2.9,0,5.96,3.41,.26,.18)
  round(win,white,0,2.9,.11,5.81,3.29,.2,.18)
  const sky=canvasMap(768,400,(ctx,w,h)=>{
   const fill=ctx.createLinearGradient(0,0,0,h)
   fill.addColorStop(0,'#80d9f8');fill.addColorStop(1,'#eefff5');ctx.fillStyle=fill;ctx.fillRect(0,0,w,h)
   function dot(x,y,a,b,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,pi*2);ctx.fill()}
   for(let [x,y] of [[140,130],[530,94],[704,191]])for(let k=-2;k<=2;k++)dot(x+34*k,y+7*Math.abs(k),46,42-14*Math.abs(k),'#fffef5')
   for(let k=0;k<5;k++)dot(k*188,399,260,139+45*Math.cos(k*2.1),'#9bdbb2')
   for(let k=0;k<12;k++)dot(k*73,377,76,85+34*Math.sin(k*1.2),'#aace66')
  })
  mesh(win,new T.PlaneGeometry(5.53,3.03),paint(white,{tex:sky,flat:.98}),0,2.89,.226)
  for(const x of [-1.51,1.51])box(win,white,x,2.9,.26,.104,3.14,.09)
  box(win,white,0,3.5,.27,5.6,.085,.098)
  round(win,wood,0,1.31,.28,6.17,.145,.62)
  for(let j=-6;j<=6;j++){
   const c=j%2?apricot:white
   ball(win,c,j*.457,4.08,.39,.231,.26,.11)
   box(win,c,j*.457,4.34,.39,.457,.54,.22)
  }
 }
 for(const side of [-1,1]){
  const x=4.68*side
  round(r,0xfff6d3,x,.68,-2,2.96,1.37,1.28)
  round(r,wood,x,1.39,-2,3.16,.14,1.42,.085)
  for(let i=0;i<3;i++){
   round(r,0xffe1a9,x,.274+i*.397,-1.32,2.78,.356,.09,.045)
   for(const d of [-1,1])ball(r,teal,x+d*.86,.27+i*.397,-1.219,.074)
  }
  plant(r,x+side*.86,1.46,-1.8,.87)
  round(r,wood,x,2.74,-3.27,2.88,.126,.68)
  for(let j=0;j<6;j++){
   const z=-3.16,xx=x+.37*(j-2.4),h=.39+j%3*.082
   tube(r,[0xed988a,0x6fc6bf,apricot][j%3],xx,2.81+h*.5,z,.145,.145,h)
   tube(r,white,xx,2.81+h,z,.127,.127,.12)
   tube(r,white,xx,2.8+h*.5,z,.148,.148,h*.39)
  }
 }
 // Equipment on the worktop, with a heart sign and a first aid case.
 round(r,white,3.96,1.99,-1.8,1.55,1.07,.65)
 round(r,ink,3.96,2.063,-1.455,1.35,.72,.105,.084)
 const heart=Array.from({length:49},(_,i)=>{
  const a=i*pi/24
  return [3.96+.297*Math.sin(a)**3,2.098+.016*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),-1.389]
 })
 curve(r,0x6cf7cf,heart,.026,64)
 round(r,teal,3.96,1.59,-1.445,.39,.062,.063,.026)
 round(r,teal,-3.94,2.31,-1.88,.6,.41,.16)
 round(r,white,-3.94,1.917,-1.88,1.45,.92,.69,.16)
 cross(r,-3.94,1.94,-1.51,.635)
 for(const x of [-6.01,6.01])plant(r,x,0,.93,.75)
 ball(r,0xe1a66e,0,-.034,0,3.56,.087,1.881,48)
 ball(r,0xffe5b0,0,-.02,0,3.42,.087,1.746,48)
 ball(r,foam,0,-.012,0,3.344,.087,1.663,48)
 const seat=group(r,1.96,.07,0)
 tube(seat,teal,0,.138,0,1.27,1.24,.236,52)
 tube(seat,white,0,.247,0,1.288,1.288,.091,56)
 ball(seat,apricot,0,.353,0,1.317,.167,1.311,56)
 bake(r)
 shadow(scene,1.96,0,3.51,3.63,.35,.09)
 for(const x of [-6.01,6.01])shadow(scene,x,.94,1,.91)
}
function doctorBand(head){
 const g=group(head)
 curve(g,teal,[[-.86,.48,.21],[-.53,.617,.502],[0,.677,.59],[.53,.617,.502],[.86,.48,.21]],.071)
 ball(g,ink,0,.726,.618,.293,.299,.089)
 ball(g,white,0,.733,.66,.268,.272,.109)
 torus(g,0x78bfca,0,.73,.717,.213,.027)
 ball(g,0x87d6e1,0,.732,.736,.197,.2,.039)
 ball(g,ink,0,.731,.779,.057,.057,.012)
 ball(g,white,-.088,.818,.785,.045,.057,.01)
 return bake(g)
}
function earbud(scene){
 const g=group(scene)
 stem(g,0xdbece3,[.09,.02,0],[.32,.047,-.04],.131,.092,22)
 ball(g,0x69c7ba,.275,.045,-.04,.092,.128,.114)
 const gloss=paint(white,{rim:.08,shine:.18})
 stem(g,gloss,[0,0,0],[-.087,-.452,.035],.122,.092,24)
 ball(g,gloss,-.087,-.45,.035,.092)
 stem(g,teal,[-.082,-.422,.035],[-.09,-.475,.035],.096,.094,22)
 ball(g,gloss,0,0,0,.236,.243,.203,32)
 ball(g,ink,.01,.029,.188,.09,.071,.026)
 torus(g,teal,.01,.029,.197,.074,.017)
 ball(g,teal,-.059,-.315,.146,.022)
 bake(g)
 return g
}
export function clinic(renderer){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,3,-3,.1,42)
 scene.background=new T.Color(0xffedca)
 room(scene)
 const doc=createBulba(scene,-1.61,0,1.069,.277),guest=createBulba(scene,1.96,0,.829,-.36)
 doc.root.position.y=.082;guest.root.position.y=.575
 const mirror=doctorBand(doc.head),game=chase(scene,doc,guest)
 const bud=earbud(scene),pair=vines(scene,doc,bud)
 const plus=group(bud,.015,.003,.053),minus=group(bud,.015,.003,.053)
 for(const g of [plus,minus])for(let j=0;j<2;j++){
  const c=g===plus?0xff9938:0x37a8f9
  const path=Array.from({length:12},(_,i)=>{const a=pi*(.81+.36*i/11),r=.433+j*.14;return [r*Math.cos(a),r*Math.sin(a),.09]})
  curve(g,paint(c,{flat:.85}),path,.028)
 }
 let t=0,arrival=0,view=0,w=0,h=0
 function resize(height){
  w=innerWidth;h=innerHeight;view=height
  const aspect=w/view,vertical=Math.max(4.49,7.98/aspect),y=1.809+Math.max(0,vertical-4.49)*.288
  const pan=-.446
  cam.position.set(pan,y+3.1,16);cam.lookAt(pan,y,0)
  cam.left=-(cam.right=vertical*aspect*.5);cam.bottom=-(cam.top=vertical*.5);cam.updateProjectionMatrix()
 }
 function mode(free){
  mirror.visible=!free;plus.visible=minus.visible=false
  bud.scale.setScalar(free?.985:1)
  bud.rotation.set(0,0,0)
 }
 return {actor:doc,game,resize,start(i){mode(true);game.start(i)},seat(){mode(false);game.stop();arrival=t},
  run(dt){
   t+=dt
   const joined=game.tick(dt,t),shade=env.useShade.value,fog=env.fog.value
   pair.moving(t,game.lasso,game.grab)
   env.useShade.value=0;env.fog.value=0;renderer.render(scene,game.cam);env.useShade.value=shade;env.fog.value=fog
   return joined
  },reset(i){arrival=t;guest.style=['plain','flower','plain'][i%3];guest.emote('joy',.8,t);doc.emote('joy',.8,t)},
  happy(){guest.emote('happy',2,t);doc.emote('wink',1.5,t)},
  draw(dt,depth,p,offset){
   t+=dt
   doc.tick(t,dt,false,.28,0);guest.tick(t,dt,false,-.36,0)
   const anchor=guest.head.localToWorld(V(-.884,.693,.202))
   const ease=1-Math.sin(clamp((t-arrival)/.78)*pi/2)
   bud.position.copy(anchor).add(V(-.273-.37*ease+.074*depth,.025+.32*ease,.124))
   // The marker and the earbud lean together until the player steadies the grip.
   bud.position.y+=Math.abs(offset)*.115
   bud.position.x+=offset*.105
   bud.rotation.z=.016-.13*depth-.474*offset
   pair.seated(t,depth,w/view)
   plus.visible=p>1;minus.visible=p<-.45
   plus.scale.setScalar(.94+.088*Math.sin(t*11))
   minus.scale.setScalar(1+.066*Math.sin(t*13))
   const shade=env.useShade.value,fog=env.fog.value
   env.useShade.value=0;env.fog.value=.02
   renderer.setViewport(0,h-view,w,view);renderer.render(scene,cam)
   renderer.setViewport(0,0,w,h);env.useShade.value=shade;env.fog.value=fog
  }}
}
