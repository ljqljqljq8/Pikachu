// All four walls are derived from the visible floor at the chase camera angle.
// Furniture dimensions include a margin for the body of the running character.
export function playArea(compact,aspect,portraitH,pixels,stick){
 const height=compact?portraitH+.676:Math.max(11.096,14.66/aspect)
 const top=compact?8.748+.285*(portraitH-15.46):5.005+.224*Math.max(0,height-11.12)
 const pitch=compact?.619:.548
 const half=Math.min(10.9,height*aspect*.5-(compact?.79:.873))
 const near=compact?1.03:1.164
 const far=Math.min(18.05,(height-top)/Math.sin(pitch)-.95)
 const stickX=(stick.right/pixels-aspect*.5)*height+.55
 const stickZ=(stick.top/pixels*height-top)/Math.sin(pitch)-.36
 const bed=compact?4.86:6.13,bedEdge=compact?-1.246:-2.563
 const lampEdge=compact?-.379:-1.09,lamp=compact?2.12:2.844
 const tree=compact?3.82:4.27,treeEdge=compact?1.145:3.022
 const outer=compact?4.987:7.379
 function back(x){
  if(x<bedEdge)return bed
  if(x<lampEdge)return lamp
  if(x>treeEdge&&(half-outer<1.14||x<outer))return tree
  return near
 }
 function front(x){return x<stickX?Math.min(stickZ,far):far}
 // Slide along furniture edges. When rotating the screen or starting a round
 // the same function can project an existing position back onto the new floor.
 function bounds(p,old){
  let x=Math.max(-half,Math.min(half,p.x))
  if(front(x)-back(x)<.64)x=Math.max(x,Math.min(stickX,bedEdge))
  if(p!==old){
   if(p.z<back(x)&&old.z>=back(old.x)&&back(x)>back(old.x)){
    if(x<bedEdge)x=bedEdge
    else if(x<lampEdge)x=lampEdge
    else x=old.x>=outer?outer:treeEdge
   }
   if(x<stickX&&p.z>front(x)&&old.x>=stickX)x=stickX
  }
  p.x=x;p.z=Math.min(front(x),Math.max(back(x),p.z))
 }
 return {half,near,far,back,front,bounds}
}
export function startRun(b,t,index){
 b.pace=1.86+.21*index
 b.stride=index*1.628
 b.dash=false;b.switchAt=t+.29+index*.187
 b.flash=t+.66+.173*index;b.hop=0
 b.turn=t+.38+index*.23
}
// Each bug has its own cadence. Longer sprints carry them out of the corners,
// and a short sideways dodge lets the player cut across their path.
export function runVelocity(b,t,dt,area,p,hero,hot,random=Math.random){
 b.hop=Math.max(0,b.hop-dt)
 if(t>=b.switchAt){
  b.dash=!b.dash
  b.switchAt=t+(b.dash?.59+random()*.85:.53+random()*1.23)
  if(b.dash&&!hot){
   const x=-Math.sign(p.x||1)*area.half*(.39+.53*random())
   const z=area.back(x)+random()*(area.front(x)-area.back(x))
   b.heading=Math.atan2(z-p.z,x-p.x)+.68*(random()-.5)
   b.turn=t+.53
  }
 }
 if(t>=b.turn){
  b.heading+=1.39*(random()-.5)
  b.turn=t+.41+random()*.99
  if(random()<.263)b.hop=.415
 }
 if(hot&&t>=b.flash){
  b.hop=.415;b.flash=t+1.56+.68*random()
  b.heading=Math.atan2(p.z-hero.z,p.x-hero.x)+1.86*(random()-.5)
  b.dash=true;b.switchAt=t+.44+.37*random()
 }
 const ripple=Math.sin(t*3.6+b.phase)*.32+Math.cos(t*1.83+b.phase)*.19
 const speed=(b.dash?3.91:2.13)+(hot?.31:0)+ripple
 b.pace+=(speed-b.pace)*(1-Math.exp(-dt*7.2))
 b.stride+=dt*(6.8+3.45*b.pace)
 b.heading+=dt*.805*Math.cos(t*3.47+b.phase)
 return b.pace
}
