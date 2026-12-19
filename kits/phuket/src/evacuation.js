const evacuation=(()=>{
 const steel=0x54606b,rail=0xe1e4db,dark=0x202b36,white=0xf6f3e8,sun=0xffb632,red=0xf34727,navy=0x144465
 const hall=new T.Group()
 scene.add(hall)
 function model(draw,parent=hall){
  const builder=workshop()
  draw(builder.block,builder.bar,builder.quad,builder.ring,builder.solid)
  const obj=mesh(builder.finish(),detailFinish,parent)
  obj.layers.enable(2)
  return obj
 }
 const platform=model((box,bar,quad,ring)=>{
  box(0,-.32,0,16,.64,10,steel,2)
  for(let j=0;j<16;j++)box(j-7.5,-.04,0,.98,.088,9.95,0x70797a,7)
  box(0,-2.41,0,14.8,4.25,8.62,0x818483,6)
  for(const s of [-1,1]){
   for(let i=-7;i<=7;i+=3.5)box(i,-2.34,s*4.26,.35,4.49,.35,steel)
   box(0,-.71,s*4.22,15.93,.42,.29,steel)
   for(let i=-8;i<=8;i+=2)bar([i,0,s*4.96],[i,1.06,s*4.96],.063,rail)
   for(let i=-4;i<=4;i+=2)bar([s*7.96,0,i],[s*7.96,1.06,i],.067,rail)
   for(const y of [.48,1.05]){
    bar([-8,y,s*4.96],[8,y,s*4.96],.065,rail)
    bar([s*7.96,y,-5],[s*7.96,y,5],.065,rail)
   }
   for(const k of [-1,1]){
    box(s*7.8,.65,k*4.8,.25,1.31,.25,dark)
    box(s*7.8,1.44,k*4.8,.19,.25,.19,red,8)
   }
   box(0,.025,s*4.5,15,.04,.115,sun)
   box(2.27+s*.76,.035,0,.34,.04,2.62,white)
  }
  box(2.27,.035,0,1.5,.04,.33,white)
  for(let i=0;i<44;i++){
   const a=i*Math.PI/22
   bar([2.27+3.01*Math.cos(a),.056,3.01*Math.sin(a)],[2.27+3.01*Math.cos(a+.1428),.056,3.01*Math.sin(a+.1428)],.134,sun)
  }
  box(-6.63,1.43,-2.55,2.37,2.86,3.41,0xabb3ad,6)
  box(-6.63,2.94,-2.55,2.56,.17,3.61,rail)
  box(-5.432,1.095,-2.31,.048,2.19,1.42,dark)
  box(-5.405,2.42,-2.31,.065,.231,.81,0x57efbb,4)
  box(-6.42,.6,3.2,2.06,1.2,1.57,0xa6acaa)
  for(let j=0;j<9;j++)box(-5.38,.18+.106*j,3.2,.04,.068,1.27,steel)
  for(const j of [0,1])box(-6.7+j*.86,1.241,3.2,.78,.06,1.08,steel)
  for(const k of [-1,1])box(-4.96,1.08,-2.31+k*.85,.91,2.16,.075,navy)
 })
 const sites=@refuges.json
 for(const h of outbreak.zones){
  const [id,x,z,angle,scale]=sites[h.id]
  let high=-100
  for(let k=0;k<(raw[id]&255);k++)high=Math.max(high,ground(raw[id+1+k*2]*.001,raw[id+2+k*2]*.001))
  const y=high+(raw[id]>>8)*.00375+.00566
  h.pad={id,x,z,y,angle,scale}
 }
 const world=(p,u,v)=>[p.x+.001*p.scale*(u*Math.cos(p.angle)-v*Math.sin(p.angle)),p.z+.001*p.scale*(v*Math.cos(p.angle)+u*Math.sin(p.angle))]
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 function flight(h){
  const p=h.pad,age=h.age
  const away=Math.max(0,11.4-age,age-30)
  const fly=Math.min(.104,away*away*.0012)
  const [u,v]=world(p,2.27,0)
  const angle=-p.angle+.48
  const x=u-Math.cos(angle)*.00157+Math.sin(angle)*(fly-.00042)
  const z=v+Math.sin(angle)*.00157+Math.cos(angle)*(fly-.00042)
  const y=Math.max(ground(x,z)+.012,p.y+.0108)+.0036*away+.00023*Math.sin(age*2.7)
  const phase=(Math.max(0,age-12)%3)/3
  const hoist=smooth(phase,.05,.31)-smooth(phase,.44,.96)
  return {x,y,z,angle,hoist,u,v,away}
 }
 function refugees(h){
  const p=h.pad,f=flight(h)
  platform.position.set(p.x,p.y,p.z)
  platform.rotation.y=-p.angle
  platform.scale.set(.001*p.scale,.001,.001*p.scale)
  for(const a of h.roofQueue){
   const t=h.age-5.6-a.slot*.25
   if(a.safe||t<0)continue
   const group=h.roofQueue.length/6
   const shift=smooth((h.age+.1)%3,0,.85)
   const rank=a.slot-h.airlift
   const prior=h.airlift?rank+group:rank
   const row=T.MathUtils.lerp(Math.floor(prior/3),Math.floor(rank/3),shift)
   const lane=T.MathUtils.lerp(prior%3,rank%3,shift)
   const queued=smooth(t,0,1.63)
   const approach=smooth(h.age,a.pickup-.02,a.pickup+1.06)
   const px=-5.29+(3.93-row*.78)*queued
   const pz=-2.31+(2.31+(lane-1)*1.18)*queued
   const offset=a.slot%Math.round(h.roofQueue.length/6)-(Math.round(h.roofQueue.length/6)-1)/2
   const [x,z]=world(p,T.MathUtils.lerp(px,2.27,approach),T.MathUtils.lerp(pz,.69*offset,approach))
   a.x=x;a.z=z;a.deckY=p.y+.000075
   a.lifted=h.age>a.pickup+1.3
   if(a.lifted)a.deckY+=(f.y-p.y-.0018)*(1-f.hoist)
   a.walk=t<1.63||approach>0&&approach<1||h.airlift&&shift<1?1:0
   a.heading=p.angle+(a.walk?0:Math.sin(a.slot*43+h.age)*.45)
   a.waving=!a.walk&&!a.lifted&&Math.sin(t*1.8+a.slot)>.04
   a.walkPhase=t*12
   outbreak.agents.push(a)
  }
 }
 const port=model((box,bar,quad,ring)=>{
  box(4.3,2.83,0,4.8,.71,18.4,steel,2)
  for(let j=0;j<40;j++)box(4.3,3.23,j*.45-8.8,4.75,.12,.427,0xbb9674,1)
  for(let s of [-1,1]){
   for(let i=-8;i<=8;i+=4)bar([4.3+s*1.88,-4,i],[4.3+s*1.88,3.36,i],.378,steel)
   for(let j=0;j<4;j++)ring(6.69,2.58,-7.5+j*4.8,1.13,dark,0,Math.PI*.5)
  }
  box(1,15.54,8.57,3.4,.62,2.3,0xc8c0ad,6)
  for(let i=0;i<36;i++){
   const y=15.71-i*.345,z=7.36-i*.408
   box(2.14,y,z,2.64,.29,.435,0xd1d1c9)
   box(2.14,y+.16,z-.17,2.64,.045,.086,sun)
   if(!(i%3))for(let s of [-1,1])bar([2.14+s*1.31,y,z],[2.14+s*1.31,y+1.02,z],.067,steel)
  }
  for(let s of [-1,1]){
   bar([2.14+s*1.31,16.8,7.36],[2.14+s*1.31,4.46,-7.4],.086,rail)
   bar([2.14+s*1.18,15.46,7.46],[2.14+s*1.18,2.89,-7.4],.344,steel)
   bar([5.9,-3,s*8.62],[5.9,6.133,s*8.62],.21,steel)
   box(5.9,6.17,s*8.62,.28,.36,.28,0xffb34c,4)
  }
  box(6.71,3.2,-6.22,1.05,.15,2.3,white)
  for(let j=0;j<4;j++)box(4.91,.7,j*3-4,3,.81,2.58,dark)
 })
 port.scale.setScalar(.001);port.position.set(.4222,0,16.724)
 const ferry=model((box,bar,quad,ring)=>{
  for(let s of [-1,1]){
   const hull=(j,i)=>{
    const v=j/16
    return [s*(3.96-.19*(3-i))*(1-.85*Math.pow(v,8)),-1.04+i*1.39+Math.pow(v,7)*1.03,-10+21*v]
   }
   for(let j=0;j<16;j++)for(let i=0;i<3;i++)quad(hull(j,i),hull(j+1,i),hull(j+1,i+1),hull(j,i+1),[dark,navy,red][i],2)
   for(let j=0;j<16;j++){
    const a=hull(j,3),b=hull(j+1,3)
    quad(a,b,[0,b[1],b[2]],[0,a[1],a[2]],0xc8c4ab,7)
    bar(a,b,.177,white)
    if(s<0&&(j===2||j===3))continue
    bar(a,[a[0],a[1]+1,a[2]],.067,rail)
    bar([a[0],a[1]+1,a[2]],[b[0],b[1]+1,b[2]],.073,rail)
   }
   box(s*2.52,3.76,5.82,.11,2.26,3.38,white)
   box(s*2.59,4.73,5.85,.058,1.1,2.81,navy,3)
   box(s*2.59,3.79,5.65,.07,.37,3.16,red)
   box(s*2.3,5.79,5.5,.28,.26,.36,s>0?0x3bef98:red,4)
   bar([s*1.5,5.61,4.71],[s*.69,7.23,4.56],.086,steel)
   ring(3.98*s,2.29,.96,1.29,0xf55820,0,Math.PI*.5)
   for(const j of [-8.6,-4.46,.33,3.57])ring(3.93*s,2.4,j,1.38,dark,0,Math.PI*.5)
   for(let j=0;j<6;j++){
    box(s*1.87,3.48,-4.25+j*1.29,2.15,.218,.71,navy)
    box(s*1.87,3.82,-4.59+j*1.29,2.14,.72,.123,navy)
   }
   box(s*1.19,2.86,-10.46,1,1.38,1.23,steel)
   box(s*1.19,3.52,-10.48,1,.12,1.19,red)
   box(s*2.64,3.64,-8.32,1.1,.87,1.67,white)
  }
  for(let j=0;j<3;j++)box(0,.69+1.39*j,11,1.18,1.4,.16,j===2?red:navy)
  for(const s of [-1,1]){
   bar([s*.56,4.22,11],[0,4.33,11.3],.165,white)
   bar([s*.56,5.22,11],[0,5.22,11.23],.086,rail)
   bar([s*2.46,5.5,7.43],[s*2.46,3.71,7.52],.126,white)
   for(let j=0;j<4;j++){
    box(s*2.632,4.71,4.4+j*.924,.04,1.19,.062,white)
    box(s*2.638,3.86,5+j*.351,.05,.16,.213,sun)
   }
   for(let j=0;j<11;j++){
    const z=j*1.28-8.8
    box(s*3.952,2.7,z,.104,.095,.673,j%3===0?white:red)
   }
   for(let j=0;j<3;j++)box(s*(.4+j*.65),4.8,7.483,.062,1.29,.099,white)
   bar([s*2.4,5.8,5.8],[s*2.12,7.27,5.45],.064,steel)
   box(s*1.19,3.42,-10.47,.93,.07,1.21,white)
  }
  box(0,1.26,-9.98,7.86,3.9,.23,navy)
  box(0,4.01,5.76,5,1.7,3.45,white)
  box(0,4.84,7.34,4.85,1.16,.13,navy,3)
  box(0,4.78,7.43,.133,1.38,.15,white)
  box(0,5.54,5.57,5.73,.27,4.46,red)
  box(0,7.19,4.61,2.28,.177,.26,white)
  bar([0,5.5,5.14],[0,8.11,5.13],.114,dark)
  box(0,8.24,5.13,.18,.24,.18,white,4)
  for(let i=-2;i<=2;i++)box(i*.77,3.22,-8.18,.59,.058,1.39,sun)
 })
 ferry.scale.setScalar(.001)
 const seat=new T.Vector3()
 function trip(){
  const b=outbreak
  const q=b.sailings.find(a=>b.time<a.castOff+8.2)
  const t=q?b.time-q.castOff:-25
  const v=Math.max(0,t)
  const run=.024*v*v/(1+v*.43)
  const a=1.11*smooth(v,.32,3.95)
  const x=.43342+Math.max(0,run-.009)*Math.sin(a*.95)+.006*smooth(v,0,1.9)
  const z=16.724+run*(1-.53*smooth(v,1.25,7))
  return {x,z,a,t,q}
 }
 function onboard(v){
  const {x,z,a,t,q}=v
  ferry.position.set(x,0,z)
  floatHull(ferry,a,outbreak.time,.026*smooth(t,0,2))
  ferry.updateMatrixWorld(true)
  if(t>.45)traces[5].set(x,z,Math.sin(a),Math.cos(a))
  if(!q)return
  for(const p of q.passengers){
   const j=p.slot,dt=t+16-j*.417
   if(dt<0)continue
   const row=Math.floor(j/4),col=j%4
   const pos=[-2.38,-1.32,1.32,2.38][col],along=2.27-([2,3,1,4,0,5][row])*1.29
   const stair=clamp((dt-.62)/2.36,0,1),cross=clamp((dt-2.98)/1.21,0,1)
   const inside=clamp((dt-4.19)/1.12,0,1),sit=clamp((dt-5.31)/.58,0,1)
   const y=T.MathUtils.lerp(.01591,.00329,stair)
   const board=clamp((cross-.57)/.14,0,1)
   seat.set(pos*sit,3.175-.405*sit,-6.22+(along+6.22)*inside).applyMatrix4(ferry.matrixWorld)
   const px=.42434-.0042*(1-Math.min(1,dt/.62))
   p.x=px+(seat.x-px)*cross;p.z=T.MathUtils.lerp(16.732- .01422*stair,seat.z,cross)
   p.deckY=T.MathUtils.lerp(y,seat.y,board)
   p.seated=sit>.45;p.lifted=false
   p.heading=dt<.62?0:dt<2.98?-Math.PI*.5:dt<4.19?0:Math.PI*.5-a
   p.walk=sit>0?0:1;p.walkPhase=dt*16
   if(p.safe)p.inside=0
   outbreak.agents.push(p)
  }
 }
 function update(x,z,d){
  const h=outbreak.getView()
  platform.visible=!!h&&h.age>=0&&d<1.7
  if(platform.visible)refugees(h)
  traces[5].set(200,200,0,0)
  const v=trip()
  port.visible=d<4&&Math.hypot(x-.43,z-16.724)<3
  ferry.visible=d<4&&Math.hypot(x-v.x,z-v.z)<3
  if(ferry.visible)onboard(v)
  hall.visible=platform.visible||port.visible||ferry.visible
 }
 function hide(){hall.visible=false;traces[5].set(200,200,0,0)}
 hide()
 return {trip,flight,update,hide}
})()
