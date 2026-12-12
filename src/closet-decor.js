import {pi,TAU,group,box,ball,tube,torus,curve,paint,bake,shadow} from './art.js'
import {round} from './parlor.js'

export function dressingRoom(scene){
 const room=group(scene), ivory=0xfff1ce, coral=0xf17a74, rose=0xe15d69, gold=0xfbb94e
 const glow=paint(0xfffbe4,{flat:.91}),matte=c=>paint(c,{flat:.5})
 box(room,matte(0xffebcf),0,4,-3.72,46,10,.18)
 for(let i=-15;i<=15;i++)
  box(room,matte(0xffdac6),i*.76,4,-3.6,.39,10,.018)
 for(let i=0;i<18;i++)
  box(room,matte([0xffcd9f,0xffd4a2,0xffd6aa][i%3]),0,-.4,-3.34+i*.67,46,.23,.661)
 for(const [y,h,c] of [[.12,.86,coral],[.57,.12,ivory],[-.13,.24,0xd66258]])
  box(room,c,0,y,-3.42,40,h,.23)

 // Three nested arches around a polished pastel glass panel.
 function arch(r,c,z){
  tube(room,matte(c),0,2.11,z,r,r,.13,72).rotation.x=pi/2
  box(room,matte(c),0,1,z,2*r,2.23,.13)
 }
 arch(2.16,0xc55b51,-3.08);arch(2.11,gold,-2.93);arch(2.04,ivory,-2.78)
 arch(1.81,0xfbb358,-2.63);arch(1.756,0xade6e2,-2.47)
 for(const [x,y,w,h] of [[-1.04,2.68,.18,1.38],[-.83,2.63,.067,1.81],[1.03,1.2,.13,1.84],[1.21,1.12,.065,1.96]])
  round(room,matte(0xcdf7ed),x,y,-2.39,w,h,.024,.012).rotation.z=-.57
 for(let i=0;i<=14;i++){
  const a=i*pi/14
  ball(room,glow,1.93*Math.cos(a),2.11+1.93*Math.sin(a),-2.654,.093,.093,.075)
 }
 for(const s of [-1,1]){
  for(let j=1;j<5;j++)ball(room,glow,1.93*s,2.11-j*.435,-2.65,.092)
  for(let i=0;i<6;i++){
   const x=(2.53+i*.36)*s
   curve(room,matte(i%2?0xff9894:0xf98286),[[x-.1*s,-.15,-2.37],[x+.21*s,1.46,-2.46],[x,2.71,-2.52],[x-.55*s,4.54,-2.49],[x-.8*s,6,-2.49]],.273,32)
  }
  for(let i=0;i<2;i++)
   curve(room,i?gold:ivory,[[s*2.52,1.65+i*.077,-2.51],[s*2.91,1.48+i*.08,-2.08],[s*4.75,1.33+i*.08,-2.16]],.047)
  ball(room,gold,s*2.66,1.56,-2.11,.13)
  for(const [x,y,r] of [[1.37,2.39,.12],[1.19,2.68,.063],[1.5,1.23,.071]]){
   ball(room,glow,s*x,y,-2.32,r*.29,r*1.37,.021)
   ball(room,glow,s*x,y,-2.32,r,r*.29,.021)
  }
 }
 // Round hat boxes and ribbons beside the stage.
 function parcel(x,y,z,r,h,c,band){
  tube(room,c,x,y+h/2,z,r,r,h,40)
  tube(room,c,x,y+h-.06,z,r+.035,r+.035,.138,40)
  tube(room,band,x,y+.056,z,r+.004,r+.004,.035,40)
  box(room,band,x,y+h/2,z+r,.125,h,.085)
  box(room,band,x,y+h,z,.125,.034,r*2)
  for(const s of [-1,1])torus(room,band,x+s*.123,y+h+.073,z,.105,.039).scale.y=.72
  ball(room,band,x,y+h+.04,z,.084)
 }
 parcel(2.63,-.28,-1,.61,.69,0x85cebe,ivory)
 parcel(2.57,.41,-1,.443,.51,0xffba46,rose)
 parcel(-2.93,-.28,-1.5,.54,.46,0xffacbe,ivory)
 const pot=group(room,-2.41,-.28,-.61)
 tube(pot,0xffbd61,0,.26,0,.363,.254,.52,36)
 tube(pot,ivory,0,.499,0,.399,.399,.103,36)
 for(let i=0;i<10;i++){
  const branch=group(pot,0,.49,0)
  branch.rotation.y=i*TAU/5+(i>4?.53:0)
  const leaf=group(branch);leaf.rotation.z=i>4?.965:.43
  const l=.43+.055*Math.sin(i*1.94)
  ball(leaf,[0x30926b,0x68b753,0x82ce80][i%3],0,l,0,.15,l,.083)
 }
 for(const [r,y,h,c] of [[2.11,-.174,.209,rose],[2.128,-.067,.072,gold],[2.079,-.035,.062,ivory],[1.86,-.004,.008,0xffdbc3]])
  tube(room,c,0,y,0,r,r,h,96)
 for(let i=0;i<42;i++)ball(room,glow,1.966*Math.cos(i*TAU/42),-.002,1.966*Math.sin(i*TAU/42),.054,.012,.054)
 bake(room)
 shadow(scene,0,0,6.57,6.49,.4,-.277)
 for(const x of [-2.5,2.63])shadow(scene,x,-.94,2.26,2.12,.35,-.275)
}
