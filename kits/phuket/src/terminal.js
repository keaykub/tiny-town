function terminalScene(){
 const {block,quad,bar,solid,finish}=workshop()
 const tarmac=0x6e7271,white=0xece9db,silver=0xaeb9b9,steel=0x606c72,window=0x184253,yellow=0xf9bf43
 block(-180,-.69,282,878,1.25,322,tarmac,6)
 block(0,-.74,122,2570,1.24,37,0x51575a,6)
 block(0,-.073,122,2570,.12,.63,yellow)
 for(const x of [-1260,-864,-432,-96,416,790,1250]){
  block(x,-.71,75,36,1.21,99,0x484d50,6)
  block(x,-.044,74,.61,.071,94,yellow)
  for(let j=0;j<5;j++)block(x-12+j*6,.06,68,3.41,.12,.89,yellow)
 }
 for(let i=0;i<49;i++){
  const x=i*18-615
  block(x,.012,276,.158,.048,275,steel)
  if(i%3===0)block(x,.026,166,11.5,.092,.44,white)
 }
 for(let s of [-1,1])for(let i=0;i<54;i++){
  const x=-1200+i*45
  block(x,-.007,s*52,4,.22,.17,white)
  solid(stock.bead,x,.38,122+s*17.6,.84,.81,.84,0x2974f7,4)
 }
 function skylight(x,z,w,l,y){
  block(x,y*.49,z,w,y,l,window,3)
  for(let s of [-1,1]){
   for(let j=0;j<=12;j++)block(x-w*.5+j*w/12,y*.52,z+s*l*.507,.37,y,.69,silver,2)
   for(let f=1;f<4;f++)block(x,y*.25*f,z+s*l*.514,w,.337,.56,white,2)
  }
  for(let j=0;j<14;j++){
   const arc=i=>[x+w*1.12*(i/14-.5),y+1.1+Math.sin(Math.PI*i/14)*6.21]
   const [a,b]=arc(j),[c,d]=arc(j+1),v=z-l*.59,u=z+l*.59
   quad([a,b,v],[c,d,v],[c,d,u],[a,b,u],j===6||j===7?0x4a8291:0xc1caca,2)
   bar([a,b+.09,v],[a,b+.09,u],.19,white)
   for(let k of [u,v])bar([a,b,k],[c,d,k],.73,white)
  }
 }
 for(let i=0;i<8;i++){
  const x=-516+i*86
  skylight(x,373,85,93,21)
  block(x,7.9,315,7.82,6.13,45,white,2)
  block(x,8.61,316,7.95,2.62,43,window,3)
  for(let j=0;j<11;j++)block(x,8.23,295+j*4,8.26,6.6,.23,steel)
  block(x,6,289,12,12.27,13,0x707d82)
  for(const s of [-1,1]){
   block(x+s*32,.056,239,.517,.08,94,white)
   if(i%2===0)continue
   const px=x+s*31
   bar([px,0,293],[px,29.6,293],.64,silver)
   for(let r=0;r<4;r++)block(px-2.4+r*1.63,29.2,293,1.38,1.02,1.42,0xffda93,4)
  }
  block(x,.071,211,.63,.095,129,yellow)
  for(let j=0;j<4;j++)block(x,.076,261+4*j,5.83,.15,.59,yellow)
  if([0,2,3,5,7].includes(i)){
   const parked=jet.clone()
   parked.scale.setScalar(.00136)
   parked.position.set((x+3)*.001,.0054,.253)
   parked.rotation.set(0,-Math.PI*.5,0)
   airport.add(parked)
   for(let j=0;j<4;j++){
    block(x+18,1.2,260+j*4.65,2.2,2,3.7,j%2?yellow:white,2)
    block(x+18,.45,260+j*4.65,2.31,.72,3.8,0x212a31)
   }
  }
 }
 const x=168,z=305
 bar([x,0,z],[x,44,z],13,silver,6)
 for(let i=0;i<6;i++)bar([x,42+i,z],[x,43+i,z],14+i*2.6,0x6f7774)
 bar([x,48,z],[x,56,z],26,window,3)
 bar([x,56,z],[x,57,z],29,white)
 bar([x,57,z],[x,61,z],14,steel)
 bar([x,61,z],[x,74,z],.46,white)
 solid(stock.bead,x,74,z,1,1,1,0xef311a,4)
 for(let j=0;j<16;j++){
  const a=Math.PI*j/8
  block(x+12.59*Math.cos(a),52,z+12.59*Math.sin(a),.58,8,.64,silver,2)
 }
 const o=mesh(finish(),detailFinish,airport)
 o.scale.setScalar(.001);o.layers.enable(2)
}
terminalScene()
