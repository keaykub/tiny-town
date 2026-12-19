function roadsideStands(){
 const group=new T.Group()
 scene.add(group)
 const palette=[0x14695d,0xa73c28,0xe8a438,0x306080,0xba6643,0x47663e]
 for(let j=0;j<6;j++){
  const {quad,bar,block,solid,finish}=workshop()
  const color=palette[j],cream=0xf2e5c6
  for(let i=-6;i<6;i++){
   const x=.306*i,c=i%3===0?cream:color
   quad([x,2.53,-.91],[x+.306,2.53,-.91],[x+.306,2.994,.9],[x,2.994,.9],c)
   block(x+.153,2.456,-.91,.306,.168,.036,c)
  }
  for(let s of [-1,1]){
   const x=s*1.716
   bar([x,-.07,.666],[x,2.96,.666],.064,0x38443f)
   bar([x,2.967,.805],[x,2.522,-.923],.069,0x465852)
   bar([x,2.036,.66],[x,2.644,-.55],.047,0x404b49)
  }
  block(0,2.523,-.899,3.68,.07,.057,cream)
  block(0,2.671,-.21,3.43,.052,.079,0xffd49a,4)
  for(const x of [-1.315,0,1.315]){
   bar([x,2.62,-.53],[x,2.28,-.53],.023,0x332827)
   solid(stock.bead,x,2.265,-.53,.122,.159,.122,0xffb96b,4)
  }
  if(j%3!==0){
   block(.89,.411,.42,1.295,.804,.616,0x805135,1)
   block(.89,.833,.42,1.371,.076,.671,0xc88351,1)
   for(let k=0;k<3;k++){
    const x=.477+k*.409
    block(x,.921,.4,.366,.105,.509,0x533a29)
    for(let i=0;i<6;i++)solid(stock.bead,x+.147*(i%2-.5),1.01,.397+(Math.floor(i/2)-1)*.145,.154,.151,.154,[0xf0b126,0x74a340,0xd54324][(k+j)%3])
   }
  }
  const geo=finish()
  const booths=walkingNetwork.shelters.filter((p,k)=>k%6===j)
  for(const p of booths){
   const o=mesh(geo,detailFinish,group)
   o.layers.enable(2)
   o.position.set(p.x,ground(p.x,p.z)+.000118,p.z)
   o.rotation.y=-p.heading
   o.scale.setScalar(.001)
  }
 }
 return group
}
const townStands=roadsideStands()
