function pelagicModels(){
 const {solid,quad,bar,finish}=workshop()
 const ivory=0xfaf9f4,ash=0x9caab6,ink=0x223245,ochre=0xf39b32
 solid(stock.bead,0,.31,-.045,.343,.304,.708,ivory)
 solid(stock.bead,0,.412,.186,.25,.31,.258,ivory)
 quad([-.083,.34,-.23],[.083,.34,-.23],[.172,.342,-.602],[-.172,.342,-.602],0xdde0df)
 for(const s of [-1,1]){
  bar([s*.074,.207,.01],[s*.071,.015,0],.028,ochre)
  bar([s*.071,.015,0],[s*.083,.013,.099],.028,ochre)
  solid(stock.bead,s*.119,.345,-.138,.179,.253,.617,ash)
  solid(stock.bead,s*.112,.365,-.393,.103,.086,.27,ink)
 }
 const body=finish()
 const head=workshop()
 head.solid(stock.bead,0,0,0,.249,.226,.267,ivory)
 for(const s of [-1,1]){
  head.solid(stock.bead,s*.104,.01,.059,.045,.045,.045,ink)
  head.solid(stock.bead,s*.119,.02,.067,.012,.012,.012,ivory)
 }
 head.bar([0,-.012,.105],[0,-.026,.232],.058,ochre)
 head.bar([0,-.026,.232],[0,-.042,.264],.036,0xc26520)
 const wings=[-1,1].map(s=>{
  const w=workshop()
  function row(i,back){
   const f=i/13
   return [s*f,.12*Math.sin(Math.PI*f)-.079*f,.118-.318*f*f-back*(.036+.32*Math.sqrt(1-f))]
  }
  for(let i=0;i<13;i++){
   w.quad(row(i,0),row(i+1,0),row(i+1,1),row(i,1),i>9?ink:ash)
   const a=row(i,1),b=row(i+1,1)
   w.quad(row(i,.52),row(i+1,.52),[b[0]+.056*s,b[1],b[2]-.054],[a[0]+.051*s,a[1],a[2]-.086],i>8?ink:0xe2e8ef)
  }
  return w.finish()
 })
 return {body,head:head.finish(),wings}
}
const gull=pelagicModels()
function createGull(size){
 const bird=group(0,0,0)
 bird.scale.setScalar(size)
 const body=mesh(gull.body,detailFinish,bird)
 const head=mesh(gull.head,detailFinish,bird)
 body.layers.enable(2);head.layers.enable(2)
 head.position.set(0,.534,.247)
 const wings=gull.wings.map(g=>{
  const wing=mesh(g,detailFinish,bird)
  wing.position.y=.394
  return wing
 })
 return {bird,wings,head}
}
function beat(g,phase,effort,spread){
 for(let i=0;i<2;i++){
  const wing=g.wings[i],k=i*2-1
  wing.visible=spread>.006
  wing.rotation.set(.16*Math.sin(phase-.67)*effort,k*(1-spread)*1.31,k*(.16+.876*Math.sin(phase)*effort),'YXZ')
  wing.scale.x=.38+.62*spread
 }
}
const roosts=[]
function roost(x,y,z,yaw,index,range){
 const gull=createGull(.00118+.00012*Math.sin(index*2.31))
 const path=[[0,0,0],[.011,.012,.012],[.048,.025,.041],[.09,.048,.089],[.032,.083,.161],[-.047,.053,.106],[-.039,.034,.045],[-.011,.009,.01],[0,0,0]]
 const curve=new T.CatmullRomCurve3(path.map(([a,b,c])=>new T.Vector3(x+range*(a*Math.cos(yaw)+c*Math.sin(yaw)),y+b*range,z+range*(c*Math.cos(yaw)-a*Math.sin(yaw)))))
 roosts.push({...gull,curve,x,y,z,yaw,delay:2.9+(index%5)*.43+Math.floor(index/5)*3.01,range,index})
}
for(let i=0;i<12;i++){
 const x=[.213,.2163,.22072,.224,.2259,.23,.235,.197,.183,.257,.268,.304][i]
 roost(x,15.984*.0011,16.7+8.19*.0011,0,i,.78+.14*(i%4))
}
for(let i=0;i<6;i++){
 const a=(i-1)*Math.PI/12
 roost(-4.34+Math.sin(a)*.021924,ground(-4.34,21.82)+.008+.0036*26.068,21.82+Math.cos(a)*.021924,a,i+12,.84)
}
const flyers=Array.from({length:12},(_,i)=>createGull(.00214+.00028*(i%4)))
const flocks=[[-3.72,15.28,1.68,.38],[-4.34,21.82,.239,.339],[.336,16.745,.116,.31],[-5.91,8.72,.11,.32],[-6.52,9.8,.13,.37]]
function glide(t,n,x,z,d){
 const ease=T.MathUtils.smoothstep
 for(const item of roosts){
  const {bird,head,curve,index,yaw,delay,range}=item
  const near=d<2.7&&Math.hypot(x-item.x,z-item.z)<2.1
  bird.visible=near
  if(!near)continue
  const u=(t+22-delay)%22
  if(item.prev===undefined||u<item.prev||u>10.6)item.tucked=n>.48||air.rain>.64
  item.prev=u
  const flight=index%5!==2&&!item.tucked&&u<10.6
  const f=flight?u/10.6:0
  const spread=ease(f,0,.021)*(1-ease(f,.964,1))
  bird.position.copy(curve.getPointAt(f))
  const dir=curve.getTangentAt(f)
  const bob=Math.sin(t*2.13+index*5.97)
  const align=ease(f,0,.012)*(1-ease(f,.976,1))
  const angle=Math.atan2(dir.x,dir.z)
  const looking=yaw+Math.sin(index*2.26)*1.16
  const turn=Math.atan2(Math.sin(angle-looking),Math.cos(angle-looking))
  bird.rotation.set(-Math.asin(dir.y)*align*.71,looking+turn*align,.34*Math.sin(f*6.28)*spread,'YXZ')
  head.rotation.y=(.49*bob+.44*Math.sin(t*.78+index))*(1-spread)
  head.rotation.x=(.12+.61*Math.pow(Math.max(0,bob),8))*(1-spread)
  beat(item,t*15+index,.41+.44*Math.cos(f*6.28)**2,spread)
 }
 const region=flocks.find(([cx,cz])=>Math.hypot(x-cx,z-cz)<2.6)
 for(let i=0;i<flyers.length;i++){
  const obj=flyers[i],o=obj.bird
  o.visible=!!region&&d>.062&&d<7.2&&n<.69&&air.rain<.73
  if(!o.visible)continue
  const [cx,cz,h,r]=region
  const a=t*.214-.086*(i%6)+(i>5?2.13:0),radius=r+(i%3)*.022+.016*Math.sin(1.2*t+i)
  const xx=cx+radius*Math.sin(a),zz=cz+.71*radius*Math.cos(a)
  o.position.set(xx,Math.max(ground(xx,zz)+.025,h+.025*Math.sin(a*2+i*.49)+.006*(i%4)),zz)
  o.rotation.set(.062*Math.cos(2*a),Math.atan2(Math.cos(a),-.71*Math.sin(a)),.22+.18*Math.sin(a*2),'YXZ')
  beat(obj,t*12.42+i,.09+.58*Math.max(0,Math.sin(t*.98+.8*i)),1)
 }
}
