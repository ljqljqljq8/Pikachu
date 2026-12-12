import {T,pi,TAU,group,ball,curve,torus,tube,mesh,paint,surface,bake,shadow} from './art.js'

function crown(parent){
 const g=group(parent,0,.747,.186)
 g.rotation.set(.17,0,-.085)
 const gold=paint(0xffbd27,{glow:.53,shine:.3}),lemon=paint(0xffeb76,{glow:.45})
 tube(g,gold,0,.09,0,.397,.354,.18,42)
 for(const h of [.035,.151])torus(g,lemon,0,h,0,.35+h*.28,.026).rotation.x=pi/2
 const tips=surface(120,5,(u,v)=>{
  const a=u*TAU,f=(.5+.5*Math.cos(6*a))**1.65
  const h=.155+v*(.07+.226*f),r=.387+.31*(h-.155)
  return [r*Math.sin(a),h,r*Math.cos(a)]
 })
 mesh(g,tips,gold)
 for(let i=0;i<6;i++){
  const k=group(g);k.rotation.y=TAU*i/6
  ball(k,lemon,0,.46,.48,.052)
  ball(k,0xffefb2,0,.168,.397,.081,.107,.044)
  ball(k,paint(i%2?0x55cfff:0xff4562,{glow:.25,shine:.33}),0,.17,.425,.062,.079,.04)
 }
 return bake(g)
}

function rose(scene,x,z,red){
 const plant=group(scene,x,0,z),stem=group(plant)
 shadow(plant,0,0,1.27,.94,.31,.043)
 curve(stem,0x28784a,[[0,0,0],[-.033,.36,0],[.05,.68,.02],[0,.94,0]],.031)
 for(let i=0;i<6;i++){
  const s=i%2?1:-1,y=.13+i*.088
  const leaf=group(stem,0,y,0);leaf.rotation.y=i*.47-.9;leaf.rotation.z=s*.51
  ball(leaf,i%3?0x318f58:0x72c643,s*.19,0,0,.219,.097,.074,14)
  curve(leaf,0xa4d76b,[[0,0,.025],[s*.18,0,.078],[s*.37,0,.026]],.009,6)
 }
 const top=group(stem,0,.95,.014);top.rotation.set(1.04,-.32,red?-.19:.16)
 const palette=red?[0x96082b,0xc60937,0xef0b2a,0xff4352]:[0xe19278,0xffc4a6,0xffe6d0,0xfffefa]
 ball(top,palette[0],0,0,0,.16)
 // Nested, cupped petals with the outer rims curling away from the heart.
 for(let layer=0;layer<4;layer++){
  const count=3+layer
  for(let k=0;k<count;k++){
   const turn=TAU*k/count+1.24*layer,r=.082+.081*layer
   const petal=surface(20,9,(u,v)=>{
    const a=(u-.5)*2.62+v*.53
    const d=r*(.39+.52*Math.sin(v*pi*.65)+.26*v**6)*(.69+.31*Math.sin(u*pi))
    return [Math.sin(a+turn)*d,(.16-.043*layer)*v+.148*Math.sin(u*pi)*v-.123*(1-v),Math.cos(a+turn)*d]
   })
   const mat=paint(palette[layer],{rim:.15,glow:.19,flat:.1})
   mesh(top,petal,mat)
   const flip=petal.clone(),idx=flip.index.array
   for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]
   flip.computeVertexNormals();mesh(top,flip,mat)
  }
 }
 bake(stem)
 return {plant,stem,key:red?'redBow':'whiteBow',label:red?'红色蝴蝶结':'白色蝴蝶结',inside:false}
}

export function gardenRewards(scene,hero){
 const buds=[rose(scene,5.24,-1.02,true),rose(scene,6.48,-1.53,false)]
 function ribbon(color,knot){
  const r=group(hero.head,-.405,.787,.485)
  r.rotation.set(-.32,-.2,.155)
  const satin=paint(color,{rim:.12,shine:.12,glow:.22})
  for(const side of [-1,1]){
   // Loops fan out from the knot, then curl back toward the head.
   const loop=surface(36,22,(u,v)=>{
    const angle=side*TAU*u,flute=Math.sin(3*angle)*.17*(1-v)
    const width=.063+.174*Math.sin(v*pi*.68)
    const x=.045+.43*v-.036*v**5*(1-Math.cos(angle*2))
    return [side*x,width*Math.cos(angle)+.048*v,
     .108*Math.sin(angle)*(1+flute)+.054*Math.sin(v*pi)-.035*v]
   })
   mesh(r,loop,satin)
   const lip=group(r,side*.46,.047,-.035)
   ball(lip,satin,0,0,0,.042,.204,.11,24)
   const tail=group(r,side*.112,-.13,.005);tail.rotation.z=side*.48
   ball(tail,satin,0,0,0,.092,.19,.052,26)
   curve(r,color===0xfffdf4?0xe6b4be:0xcb1645,[[side*.077,0,.117],[side*.151,.008,.156],[side*.255,.035,.15]],.012)
   ball(r,0xfff2ee,side*.392,.164,.063,.051,.021,.014)
  }
  ball(r,knot,0,0,.093,.118,.129,.116,28)
  ball(r,0xffffed,-.038,.052,.192,.028)
  return bake(r)
 }
 hero.rewards={champion:crown(hero.head),redBow:ribbon(0xf52751,0xffc841),whiteBow:ribbon(0xfffdf4,0xff91ab)}
 for(const m of Object.values(hero.rewards))m.visible=false
 return {
  pick(ray){
   const result=buds.find(({stem})=>ray.intersectObject(stem,true).length)
   if(result)result.inside=false
   return result
  },
  tick(t,free,wear){
   for(const b of buds){
    b.stem.rotation.z=.046*Math.sin(t*1.78+b.plant.position.x)
    if(!free)continue
    const d=b.plant.position.distanceTo(hero.root.position)
    if(d>1.11)b.inside=false
    if(d<1.07&&!b.inside){
     b.inside=true
     if(hero.target?.rose&&hero.target.rose!==b.key)continue
     if(hero.style!==b.key)wear(b)
    }
   }
  }
 }
}
