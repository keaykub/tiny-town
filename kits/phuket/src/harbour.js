function wharf(){
 const {block,bar,quad,ring,solid,finish}=workshop()
 const grey=0x969490,shell=0xe4d9c2,dark=0x363e41,steel=0xa6b0ad,deck=0xb5a692,red=0xb43a29
 const column=(x,z)=>{
  bar([x,-9,z],[x,13,z],2.59,grey,6)
  bar([x,-2,z],[x,2,z],2.63,0x53605a,6)
  block(x,11.56,z,4.09,1.21,3.67,grey,6)
 }
 const lamp=(x,z,s)=>{
  bar([x,13.9,z],[x,21,z],.196,dark)
  bar([x,20.72,z],[x,21.91,z+s*1.72],.129,dark)
  block(x,21.91,z+s*1.95,.61,.22,1.36,dark)
  block(x,21.78,z+s*1.95,.53,.16,1.25,0xffb456,4)
 }
 const {scale,x:origin,z:axis}=chalong
 const start=-726,end=-586,level=14.275
 for(let i=-4;i<52;i++){
  const x=i*20-636
  block(x,12.65,0,20,2.31,16.94,grey,6)
  block(x,14,0,i===-4?20:19.96,.55,16.69,deck,7)
  if(i!==-3&&i%5!==1)block(x,14.29,0,6.8,.053,.17,0xf9d167)
  for(const s of [-1,1]){
   column(x,s*6)
   block(x,14.42,7.31*s,19.995,.46,2.48,0x978d81,7)
   block(x,14.29,5.82*s,20,.05,.128,whitePaint)
   for(let j=0;j<6;j++){
    const px=x-8.32+j*3.333
    block(px,15.26,8.19*s,.185,1.49,.19,steel,2)
    block(px,14.57,6.13*s,1.68,.24,.32,j%2?red:shell)
   }
   for(const h of [15.19,15.91])block(x,h,8.19*s,20,.148,.153,steel,2)
   if(i%2===0)lamp(x,7.57*s,-s)
  }
  if(i===-3||i%5===1)for(let j=-4;j<=4;j++)block(x+j*.57,14.32,0,.27,.051,10.6,shell)
 }
 for(let j=0;j<2;j++){
  const x=start+10+j*20
  block(x,.8,0,20,21.5,16.48,grey,6)
  for(const s of [-1,1]){
   block(x,10.7,s*8.25,20,1.32,.47,shell,6)
   for(let k=-2;k<=2;k++)block(x+k*4,4.1,s*8.21,.64,12,.52,grey,6)
  }
 }
 for(const s of [-1,1]){
  block(start+2,15.32,s*8.16,.81,1.82,.77,shell,6)
  block(start+2,16.31,s*8.16,.96,.19,.91,dark,2)
  block(start+2,16.52,s*8.16,.75,.29,.69,0xffc67b,4)
 }
 block(364,12.65,0,116,3.22,84,grey,6)
 for(let j=0;j<29;j++)block(308+j*4,14.23,0,3.98,.37,84,j%4?deck:shell,6)
 for(const s of [-1,1]){
  for(let j=0;j<10;j++){
   const x=310+j*12
   column(x,s*39)
   bar([x,14.32,41*s],[x,15.53,41*s],.79,dark)
   ring(x,11,42.56*s,3.37,0x1b2326)
   if(j%2)lamp(x,39*s,-s)
   if(j%3===0)ring(x,15.49,40.22*s,1.27,0xef671f)
  }
  for(let i=0;i<3;i++){
   const x=324+i*40
   block(x,5.47,57*s,8.7,1.16,21,deck,1)
   for(let j=0;j<14;j++)block(x,6.1,(46.7+j*1.5)*s,8.65,.19,.091,dark)
   for(const t of [-1,1]){
    column(x+3*t,66*s)
    for(let j=0;j<4;j++)bar([x+4*t,6,(47+j*6)*s],[x+4*t,7.25,(47+j*6)*s],.122,steel)
    bar([x+4*t,7.25,47*s],[x+4*t,7.25,65*s],.11,steel)
   }
   for(let j=0;j<15;j++)block(x,14.11-j*.55,(41.56+j*.421)*s,7.88,.58,.55,shell,6)
  }
 }
 function roof(x,z,h,w,l,paint){
  for(const s of [-1,1]){
   for(let j=0;j<=12;j++){
    const u=x-w/2+j*w/13,v=u+w/13
    quad([u,h,z],[v,h,z],[v,h-l*.37,z+s*l],[u,h-l*.37,z+s*l],j%3===1?0x29737c:paint,2)
    bar([u,h+.08,z],[u,h-l*.37+.08,z+s*l],.19,0x86b7b6)
   }
   block(x,h-l*.37,z+s*l,w,.51,.38,shell)
   for(let j=-2;j<=2;j++)bar([x+j*w*.21,14,z+s*l*.74],[x+j*w*.21,h-.22*l,z+s*l*.74],.6,shell,6)
  }
  bar([x-w*.52,h+.16,z],[x+w*.52,h+.16,z],.56,0x6aa8a6)
 }
 for(let s of [-1,1]){
  roof(365,s*22,26,81,8,0x1b5a6c)
  for(let i=0;i<7;i++){
   block(333+i*10,15.43,22*s,6,.47,1.06,0x754128,1)
   block(333+i*10,16.03,22*s,6,1.04,.2,0x985735,1)
   for(let u of [-2,2])bar([333+i*10+u,14.2,22*s],[333+i*10+u,15.42,22*s],.17,dark)
  }
  for(let i=0;i<4;i++){
   const x=328+i*24
   block(x,16.79,6*s,4.31,4.61,3.8,0xd9c68f)
   block(x,17.42,4.07*s,3.58,1.68,.11,0x103847,3)
   block(x,19.34,6*s,5.41,.45,4.95,0x1d5965)
   block(x,18.81,4*s,4.68,.23,.19,0xffbe63,4)
  }
 }
 roof(413,0,29,18,12,0x24515f)
 const geometry=finish(),points=geometry.attributes.position
 const edge=z=>(accessEdge(z*scale)-origin)/scale
 const rise=z=>(ground(accessEdge(z*scale),axis+z*scale)+.000065)/scale-level
 const centerRise=rise(0)
 const profile=x=>centerRise*(1-T.MathUtils.smoothstep(x,start-30,end))/(1-T.MathUtils.smoothstep(start,start-30,end))
 for(let i=0;i<points.count;i++){
  const x=points.getX(i)
  if(x>=end)continue
  const y=points.getY(i),z=points.getZ(i)
  const taper=Math.max(0,1-(x-start)/20)
  const bay=Math.floor((x-start)/20)*20+start
  const dy=T.MathUtils.lerp(profile(bay),profile(bay+20),(x-bay)/20)
  const lift=dy+(taper?(rise(z)-centerRise)*taper:0)
  points.setXYZ(i,x+(edge(z)-start)*taper,y+(y<0?0:lift),z)
 }
 const wharf=mesh(geometry,detailFinish)
 wharf.scale.setScalar(scale)
 wharf.position.set(origin,0,axis)
 wharf.layers.enable(2)
}
const whitePaint=0xf4f1df
wharf()
function lighthouse(){
 const {block,bar,quad,solid,finish}=workshop()
 const shell=0xf7ead2,sand=0xcaac79,iron=0x354146,brass=0xa57232,glass=0x1a4353
 const at=(r,a,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
 const rot=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const wall=(r,b,y,h,c,k=6)=>{
  for(let j=0;j<36;j++){
   const a=j*Math.PI/18,d=(j+1)*Math.PI/18
   quad(at(r,a,y),at(r,d,y),at(b,d,y+h),at(b,a,y+h),c,k)
   quad(at(b,a,y+h),at(b,d,y+h),[0,y+h,0],[0,y+h,0],c,k)
  }
 }
 wall(21,19,-25,25,sand);wall(19.3,19.3,0,.35,shell)
 wall(12.5,12.1,.35,5.4,shell);wall(13.1,10.6,5.75,2.4,0xb68453,1)
 wall(10.74,10.74,8.15,.65,shell);wall(8.26,5.1,8.79,13.85,sand)
 wall(5.1,6.3,22.64,1.54,shell);wall(6.4,6.4,24.18,.58,iron,2)
 wall(3.97,3.97,24.76,4.63,glass,3)
 wall(4.72,4.72,29.39,.41,iron,2);wall(4.71,.45,29.8,3.78,brass,2)
 bar([0,33.22,0],[0,36.45,0],.283,iron)
 solid(stock.bead,0,34.03,0,1.18,1.69,1.18,brass,2)
 for(let j=0;j<24;j++){
  const a=j*Math.PI/12,b=a+Math.PI/12
  for(const [y,r] of [[.38,18.6],[8.78,10.38],[24.72,6.09]]){
   bar(at(r,a,y),at(r,a,y+1.29),.135,iron)
   for(let h of [.58,1.28])bar(at(r,a,y+h),at(r,b,y+h),.118,iron)
  }
  if(j%2)continue
  bar(at(19.67,a,-5.5),at(19.04,a,.02),.47,shell,6)
  block(...at(12.35,a,3.02),2.61,3.49,.22,glass,3,rot(a))
  block(...at(12.59,a,4.98),3.16,.32,.64,sand,6,rot(a))
  block(...at(12.57,a,3.06),.096,3.53,.09,shell,2,rot(a))
  bar(at(4.03,a,24.71),at(4.03,a,29.68),.243,iron)
  bar(at(4.09,a,26.94),at(4.09,b+Math.PI/12,26.94),.124,iron)
  bar(at(8.18,a,8.8),at(5.14,a,22.73),.28,shell)
  block(...at(7.56,a,12.57),1.21,2.69,.51,glass,3,rot(a))
  block(...at(6.06,a,19.27),.91,1.89,.42,glass,3,rot(a))
 }
 for(let j=0;j<11;j++)block(0,.43+j*.765,18-j*.55,4.3,.94,.66,shell)
 const tower=mesh(finish(),detailFinish)
 tower.scale.setScalar(.0036)
 tower.position.set(-4.34,ground(-4.34,21.82)+.008,21.82)
 tower.layers.enable(2)
 const lens=mesh(new T.SphereGeometry(.91,20,14),new T.MeshBasicMaterial({color:0xffd978}),tower)
 lens.position.set(0,27,4)
 const cone=mesh(new T.ConeGeometry(16,186,24,1,true).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffdd99,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false}),lens)
 cone.position.set(0,0,93)
 return (t,n)=>{
  const a=t*.76
  lens.position.set(4.12*Math.sin(a),27,4.12*Math.cos(a))
  lens.rotation.y=a
  cone.visible=n>.05
  cone.material.opacity=n*.054
  lens.material.color.setRGB(1+n*3,.74+n*1.54,.27+n*.55)
 }
}
const animateCoast=lighthouse()
