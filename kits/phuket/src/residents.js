const residents=(()=>{
 const {doors,nearby,directions,shelters}=walkingNetwork
 const rnd=localRandom(quarter.seed)
 const names='มะลิ ภูมิ โก้ ไข่มุก นนท์ โอ๋ ฟ้า หนึ่ง จูน ปาล์ม แพร อาร์ม หมิว ต้น แป้ง อ๊อฟ ใหม่ ภพ อิง วิน เจน ก้อง ผิง บาส ออม มีน เล็ก นัท บีม วาวา ภัทร เมย์ กานต์ ปุย มิน กอล์ฟ แก้ว ณัฐ อันดา นาวา ส้ม แดน ข้าวหอม วี ป่าน ริน ตาล เคน'.split(' ')
 const market=shelters.filter(p=>p.stall)
 const sides=doors.filter(p=>p.way.id===10538&&p.x>3.989)
 const split=doors.filter(p=>Math.hypot(p.x-4.0541,p.z-9.4057)<.042)
 const romanee=doors.filter(p=>p.way.id===6925)
 const at=(a)=>a[Math.floor(rnd()*a.length)]
 const list=[]
 for(let i=0;i<quarter.population;i++){
  const pick=i%12
  const role=pick===0?9:pick===1||pick===5||pick===10?8:pick===3?6:pick===7?7:pick===11&&i%5===1?10:Math.floor(rnd()*6)
  const [job,shop,start,end]=quarter.jobs[role]
  const visitor=role===8,delivery=role===9,merchant=role===6||role===7
  const origin=i%7<2?at(sides):i%7===2?at(split):i%7===3?at(romanee):at(doors)
  const base=merchant?market[(list.filter(p=>p.merchant).length*17+9)%market.length]:origin
  const home=nearby(base,rnd(),.015,.062)
  const cafe=nearby(base,rnd(),.008,.034)
  const supper=nearby(home,rnd(),.014,.056,'market')
  const startAt=start+rnd()*.88-.44
  const duration=(end-start+24)%24
  const shifts=[]
  function event(offset,place,name,show=false,kind='visit'){
   shifts.push({hour:(startAt+offset+24)%24,place,name,show,kind})
  }
  event(0,base,visitor?'เดินชมเมือง':shop,true,visitor||delivery?'wander':'work')
  if(visitor||delivery){
   for(let j=1;j<duration/1.5;j++){
    const dest=nearby(base,rnd(),.018,.061,j%3===0?'market':'door')
    event(j*1.5,dest,dest.label,true,'wander')
   }
  }else if(role!==10){
   event(duration*.45,cafe,'พักกินข้าว',true,'lunch')
   event(duration*.45+1.26,base,shop,merchant,'work')
   if(i%3!==2)event(duration-.21,supper,supper.label,true,'shopping')
  }
  event(duration+(visitor||delivery||role===10||i%3===2?0:1.22),home,visitor?'ที่พัก':'บ้าน',false,'home')
  shifts.sort((a,b)=>a.hour-b.hour)
  const p={id:i,name:names[(i*17)%names.length],job,role,base,home,shop,shifts,visitor,delivery,merchant,
   umbrella:i%5>1,pace:.0012+.00051*rnd()+(delivery?.00032:0),scale:.929+.115*rnd(),
   walkPhase:rnd()*Math.PI*2,heading:rnd()*6.28,walk:0,dwell:0,edge:null,from:home,street:home.way.name,
   x:home.x,z:home.z,current:null,step:0,goal:null,cover:null,inside:0,wetLimit:.18+.47*rnd(),lane:(rnd()-.5)*.00022}
  list.push(p)
 }
 return list
})()
const townState={lastHour:null,selected:null,following:false,outside:0,moving:0,waiting:0,crossing:0,underRoof:0,lastUpdate:-1,selectedView:-1}
function dutyAt(p,h){
 let j=p.shifts.length-1
 while(j>0&&p.shifts[j].hour>h)j--
 return p.shifts[j].hour<=h?j:p.shifts.length-1
}
function resetDay(p,h){
 const s=dutyAt(p,h),events=p.shifts
 const next=events[s],prev=events[(s+events.length-1)%events.length]
 p.current=next;p.goal=next.place;p.from=prev.place
 p.edge=null;p.cover=null;p.dwell=0;p.step=0;p.inside=0;p.walk=0
 const age=(24+h-next.hour)%24
 const route=walkingNetwork.directions(p.goal)
 const reach=route.dist[p.from.id]
 let left=age*15*p.pace
 if(next.kind==='home'&&age>2.65)left=Infinity
 if(next.kind==='wander')left=Math.min(left,reach*(.17+(p.id%19)*.039))
 while(p.from!==p.goal){
  const e=route.next[p.from.id]
  if(!e)break
  if(left<e.len){if(!e.gate){p.edge=e;p.step=left}break}
  p.from=e.to;left-=e.len
 }
 if(p.from===p.goal){
  p.dwell=Math.min(60,left/p.pace)
  if(next.kind==='home'||next.kind==='work'&&!p.merchant||p.dwell>5&&next.kind==='lunch')p.inside=1
 }
 p.x=p.from.x;p.z=p.from.z
}
function streetOpen(gate,t,p,delta){
 if(!gate.busy)return true
 const tick=(t+gate.axis*9)%18
 return tick>=9.22&&tick+delta<17.86
}
function personActivity(p){
 if(p.status==='shelter')return 'หลบฝนใต้กันสาด'
 if(p.status==='cover')return 'เดินไปหลบฝน'
 if(p.status==='wait')return 'รอข้ามถนน'
 if(p.status==='cross')return 'กำลังข้ามถนน'
 if(p.status==='walk')return p.delivery?'กำลังไปส่งของ':p.visitor?'เดินเที่ยวเมืองเก่า':'กำลังเดินทาง'
 if(p.current.kind==='home')return p.visitor?'พักที่โรงแรม':'พักอยู่บ้าน'
 if(p.current.kind==='work')return p.merchant?'ขายของหน้าร้าน':'เข้าทำงาน'
 if(p.current.kind==='lunch')return 'พักกินข้าว'
 return p.delivery?'ส่งของหน้าร้าน':'แวะชมร้านค้า'
}
function updateResident(p,h,t,dt,speed){
 const ev=p.shifts[dutyAt(p,h)]
 if(ev!==p.current){
  p.current=ev;p.goal=ev.place;p.dwell=0
 }
 const active=p.from!==p.goal||p.edge||ev.kind==='wander'||ev.kind==='shopping'
 if(!p.cover&&air.rain>p.wetLimit&&!p.umbrella&&active&&p.inside<.6){
  p.cover=(p.edge?.to||p.from).cover
 }
 if(p.cover&&air.rain<p.wetLimit*.61)p.cover=null
 let dest=p.cover||p.goal
 if(p.from===dest&&!p.edge){
  p.dwell+=dt
  if(!p.cover&&ev.kind==='wander'&&p.dwell>2.73+.72*(p.id%7)){
   p.stepCount=(p.stepCount||0)+1
   p.goal=walkingNetwork.nearby(p.base,((p.id*19+p.stepCount*37)%97)/97,.014,.053)
   p.dwell=0;dest=p.goal
  }
 }else p.dwell=0
 let moving=false,waiting=false,cross=false
 let time=dt
 for(let pass=0;time>0&&pass<6;pass++){
  if(!p.edge){
   if(p.from===dest)break
   const e=walkingNetwork.directions(dest).next[p.from.id]
   if(e.gate&&!streetOpen(e.gate,t,p,e.len/.00242)){
    waiting=true;break
   }
   p.edge=e;p.step=0
  }
  const e=p.edge
  const rate=e.gate?Math.max(.00242,p.pace*speed):p.pace*speed*(p.cover?1.31:1)*(1-.087*air.rain)
  const delta=Math.min(e.len-p.step,time*rate)
  p.walkPhase+=delta*4740
  p.step+=delta;time-=delta/rate
  moving=true
  if(e.gate){
   cross=true
   if(!e.gate.held){heldGates.push(e.gate);e.gate.held=true}
  }
  if(p.step+1e-8<e.len)break
  p.from=e.to;p.edge=null;p.step=0
 }
 const a=p.from,b=p.edge?.to||a
 const u=p.edge?p.step/p.edge.len:0
 const heading=p.edge?Math.atan2(b.z-a.z,b.x-a.x):waiting?p.heading:a.face+(p.merchant||p.cover?Math.PI:0)
 const mixAngle=Math.atan2(Math.sin(heading-p.heading),Math.cos(heading-p.heading))
 p.heading+=mixAngle*(1-Math.exp(-dt*13))
 const shade=!!p.cover&&p.from===p.cover&&!p.edge
 const interior=!p.cover&&p.from===dest&&!p.edge&&(ev.kind==='home'||ev.kind==='work'&&!p.merchant||ev.kind==='lunch'&&p.dwell>4||ev.kind==='shopping'&&p.dwell>7)
 p.inside=clamp(p.inside+dt*(interior?1.65:-3.8),0,1)
 const offset=p.edge?(p.lane+.000165)*Math.sin(Math.PI*u):0
 const queue=waiting?Math.floor(p.id%5)*.00059:0
 const stand=p.inside*.00043+(p.merchant&&!moving&&!waiting?.00035:0)
 p.x=a.x+(b.x-a.x)*u-Math.sin(heading)*offset+Math.cos(a.face)*stand-Math.cos(p.heading)*queue
 p.z=a.z+(b.z-a.z)*u+Math.cos(heading)*offset+Math.sin(a.face)*stand-Math.sin(p.heading)*queue
 p.walk+=((moving?1:0)-p.walk)*(1-Math.exp(-dt*15))
 p.status=waiting?'wait':cross?'cross':shade?'shelter':p.cover?'cover':moving?'walk':'arrived'
 p.street=a.way.name
 p.parasol=p.umbrella&&air.rain>.13&&p.inside<.25&&!shade&&(!a.shelter||moving)
 if(p.inside<.99)townState.outside++
 if(moving)townState.moving++
 if(shade)townState.underRoof++
 if(waiting)townState.waiting++
 if(cross)townState.crossing++
}
function simulateTown(t,dt){
 const h=air.hour
 const reset=!!air.seek||townState.lastHour===null||Math.abs((h-townState.lastHour+36)%24-12)>.23
 townState.lastHour=h;air.seek=false
 for(const gate of heldGates)gate.held=false
 heldGates.length=0
 townState.outside=townState.moving=townState.waiting=townState.crossing=townState.underRoof=0
 const speed=air.playing?Math.pow(360/Number($('#rate').value),.67):1
 for(const p of residents){
  if(reset)resetDay(p,h)
  updateResident(p,h,t,dt,speed)
 }
 const near=new Map()
 for(const p of residents){
  if(p.inside>.92)continue
  const cx=Math.floor(p.x*1000),cz=Math.floor(p.z*1000)
  const dx=Math.cos(p.from.face),dz=Math.sin(p.from.face)
  let du=0,dv=0
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   const bucket=near.get((cx+x)*100000+cz+z)
   if(!bucket)continue
   for(const q of bucket){
    const a=p.x-q.x,b=p.z-q.z,d=Math.hypot(a,b)
    const space=p.parasol||q.parasol?.00095:.00057
    if(d>=space)continue
    const k=space-d
    const side=a*dx+b*dz,tangent=b*dx-a*dz
    if(Math.abs(tangent)>.0002&&p.status==='walk')du+=(side>0?1:-1)*k
    else dv+=(tangent>0?1:-1)*k
   }
  }
  const u=clamp(du,-.00021,.00021),v=clamp(dv,-.00132,.00132)
  p.x+=dx*u-dz*v;p.z+=dz*u+dx*v
  const key=cx*100000+cz
  if(!near.has(key))near.set(key,[])
  near.get(key).push(p)
 }
}
