const outbreak=(()=>{
 const [places,paths]=@fronts.json
 function line(points){
  let length=0
  const track=points.map(([x,z],i)=>{
   if(i)length+=Math.hypot(x-points[i-1][0],z-points[i-1][1])
   return [x,z,length]
  })
  return {track,length}
 }
 places.find(([name])=>name==='อ่าวปอ')[3].reverse()
 const zones=places.map(([name,x,z,arms],id)=>({id,name,x,z,arms:arms.map(([width,path],index)=>({...line(path),width,index})),links:[]}))
 const lanes=paths.map(([a,b,path])=>{
  const r={a:zones[a],b:zones[b],...line(path)}
  r.a.links.push(r);r.b.links.push(r)
  return r
 })
 const sailings=[]
 const size=256,neighborhood=3840
 const state={active:false,playing:false,done:false,time:0,speed:1,site:0,mode:'island',count:(size+neighborhood)*zones.length,sailings,zones,lanes,agents:[],blocked:0}
 let elapsed,tick,view
 const stopped=new Map()
 const streetExtras=[],visible=[]
 let streetX=200,streetZ=200
 function streets(x,z){
  if(Math.hypot(x-streetX,z-streetZ)<.069)return
  streetX=x;streetZ=z
  streetExtras.length=0
  const local=[]
  for(const w of routes){
   if(w.type<2||w.walk||w.total<.006||w.east<x-.21||w.west>x+.21||w.south<z-.21||w.north>z+.21)continue
   for(let i=1;i<w.track.length;i++){
    const [u,v,s]=w.track[i-1],[a,b,t]=w.track[i]
    if(Math.min(u,a)>x+.2||Math.max(u,a)<x-.2||Math.min(v,b)>z+.2||Math.max(v,b)<z-.2)continue
    const k=clamp(((x-u)*(a-u)+(z-v)*(b-v))/((t-s)**2||1),0,1)
    const d=Math.hypot(u+k*(a-u)-x,v+k*(b-v)-z)
    if(d<.21)local.push({w,s,t,d,i})
   }
  }
  local.sort((a,b)=>a.d-b.d)
  for(const {w,s,t,i} of local){
   const rand=localRandom(13411+w.id*37+i*173)
   const n=Math.min(36,Math.ceil((t-s)*(w.type>=3?250:122)))
   for(let j=0;j<n;j++){
    const id=(w.id*47+i*23+j*11)%residents.length
    const r=residents[id]
    const pos=s+(t-s)*rand()
    const [u,v]=atDistance(w,pos)
    let best=Infinity,home
    for(const h of zones){
     const d=Math.hypot(h.x-u,h.z-v)
     if(d<best){best=d;home=h}
    }
    if(best<.091)continue
    const delay=best*5+rand()*6
    streetExtras.push({id,home,delay,arm:w,origin:pos,side:(j%2?1:-1)*(.54+rand()*.46),pace:.78+rand()*.38,
     dir:j%2?1:-1,scale:r.scale,skin:r.skin,top:r.top,jeans:r.jeans,visitor:r.visitor,bag:r.bag,
     walk:1,inside:0,status:'cross',parasol:false,fate:rand()})
    if(streetExtras.length>=280)return
   }
  }
 }
 function ambient(x,z,d){
  if(d>.85)return
  streets(x,z)
  for(const p of streetExtras){
   const age=state.time-p.home.breach-p.delay
   if(age>80&&p.fate>.06)continue
   p.alert=age>=0;p.zed=age>2+p.fate*6&&p.fate<.79
   const travel=p.pace*(state.time*.00096+Math.max(0,age)*.0032+(p.zed?Math.max(0,age-2-p.fate*6)*.0037:0))
   const u=(p.origin+travel)%(2*p.arm.total)
   p.dir=u<p.arm.total?1:-1
   p.s=p.dir>0?u:2*p.arm.total-u
   p.walkPhase=p.id+travel*2390;position(p)
   if(Math.hypot(x-p.x,z-p.z)<.155)visible.push(p)
  }
 }
 function position(p){
  const [x,z,a]=atDistance(p.arm,p.s)
  const w=p.arm.width*(p.alert?.41:.52)
  let off=p.side*w*Math.min(1,p.s*420)
  if(p.evac!=='driver'&&p.arm.outbound&&p.s>p.arm.gate+.006&&off<0){
   const sidewalk=-p.arm.width*.5-.00032+.00035*p.side
   off+=(sidewalk-off)*clamp((p.s-p.arm.gate-.006)*125,0,1)
  }
  p.x=x-Math.sin(a)*off;p.z=z+Math.cos(a)*off
  p.heading=a+(p.dir<0?Math.PI:0)
 }
 function seed(h){
  const random=localRandom(32622+h.id*7361)
  Object.assign(h,{start:Infinity,age:-1,source:null,entry:0,roofQueue:[],seaQueue:[],waterSafe:0,assigned:false,breach:Infinity,dead:0,safe:0,airlift:0,help:false,finished:false,people:[],turning:0})
  for(const a of h.arms)Object.assign(a,{gate:.022+random()*.006,pressure:0,open:true,next:0,furthest:-1,targets:[],outbound:false})
  h.crowd=0;h.escaped=0;h.blackout=Infinity
  const lanes=h.arms.length
  for(const a of h.arms){
   a.population=Math.floor(neighborhood/lanes)+(a.index<neighborhood%lanes?1:0)
   a.flow=0;a.column=0;a.evacuated=0;a.broken=Infinity;a.surge=Infinity
  }
  h.jammed=h.exited=0;h.cleared=false
  h.exit=h.arms.reduce((a,b)=>a.width>=b.width?a:b)
  h.convoys=[];h.bags=[];h.aided=0;h.trucked=0;h.cover=0;h.wrecks=0;h.crashAt=null;h.drivers=[]
  h.siren=0;h.sourceArm=null;h.noise=0
  for(const a of h.arms){
   if(a.width<.005&&a!==h.exit)continue
   const n=a.width>=.012?2:1
   for(let i=0;i<n;i++){
    const offset=(i+.5)*a.width/(2*n)
    h.convoys.push({a,offset,way:{id:500000+h.id*100+a.index*2+i,type:3},cars:[],issued:0,
     limit:Math.min(a.length-.019,.109)-i*.005,next:1.6+a.index*.29+i*.54,green:12.3+i*2.55+a.index*.37})
   }
  }
  h.incident=h.convoys.find(q=>q.a===h.exit)
  for(let i=0;i<size;i++){
   const arm=h.arms[i%h.arms.length],r=residents[(i+h.id*7)%residents.length]
   const side=random()*2-1
   const p={id:i,scale:r.scale,skin:r.skin,top:r.top,jeans:r.jeans,visitor:r.visitor,bag:r.bag,delivery:r.delivery,merchant:r.merchant,arm,s:i<3?.00075:i<18?.001+random()*.004:i<164?.004+random()*.017:.022+random()*.049,
    side,dir:random()<.6?1:-1,status:'cross',sprint:random(),siren:.3+random()*4.2,parasol:false,
    walk:1,inside:0,walkPhase:random()*6.28,safe:false,zed:false,alert:false,incubation:0,turned:-10}
   if(i<h.arms.length){p.s=.0013+i*.00015;p.side*=.5}
   else if(p.s<.005)p.s+=.0039
   p.origin=p.s;p.initialDir=p.dir
   position(p)
   h.people.push(p)
  }
 }
 function turn(h,p){
  p.zed=p.alert=true;p.dir=1;p.incubation=0;p.turned=state.time;h.dead++
 }
 function idle(p,t){
  const range=p.id<5?.00035:.009
  const cycle=t*(.00089+.00036*p.sprint)/(range*2)
  const phase=(cycle+(p.initialDir>0?.25:.75)+100)%1
  p.s=Math.max(.0002,p.origin+range*(.5-2*Math.abs(phase-.5)))
  p.dir=phase<.5?1:-1
  p.walkPhase=p.id+t*(4+p.sprint)
 }
 function ignite(h,via=null){
  if(h.age>=0)return
  h.start=state.time;h.age=0
  state.hit++;state.latest=h
  if(via){
   h.source=via.a===h?via.b:via.a
   const [u,v]=via.track[via.a===h?1:via.track.length-2]
   const heading=Math.atan2(v-h.z,u-h.x)
   const score=a=>Math.cos(atDistance(a,.002)[2]-heading)
   h.entry=h.arms.reduce((a,b)=>score(a)>score(b)?a:b).index
   for(const p of h.people)idle(p,state.time)
  }
  const first=h.people[h.entry]
  if(h.pad){
   const direction=Math.atan2(h.pad.z-h.z,h.pad.x-h.x)
   const proximity=a=>Math.cos(atDistance(a,.01)[2]-direction)
   h.airRoad=h.arms.reduce((p,q)=>proximity(p)>proximity(q)?p:q)
  }else h.airRoad=h.arms[h.entry]
  first.s=.00035;first.side=0
  const lead=h.people[h.entry+h.arms.length]
  lead.s=.00285;lead.side=0;lead.dir=-1
  for(const p of h.people){
   if(p===first||p===lead)continue
   if(p.id<h.arms.length){p.s=.0021;p.dir=-1}
   else if(p.s<.005)p.s+=.0045
  }
  turn(h,first)
 }
 function counts(){
  let outages=0,safe=0,dead=0,airlift=0,fallen=0,finished=0,waterSafe=0,waiting=0
  for(const h of zones){
   safe+=h.safe+h.escaped;dead+=h.dead+h.crowd;airlift+=h.airlift
   if(state.time>=h.blackout||state.time>=36)outages++
   waterSafe+=h.waterSafe;waiting+=h.roofQueue.length-h.airlift
   if(isFinite(h.breach))fallen++
   if(h.finished)finished++
  }
  Object.assign(state,{outages,safe,infected:dead,left:state.count-safe-dead,airlift,fallen,waterSafe,waiting})
  if(finished===zones.length&&state.time>=326){state.done=true;state.playing=false}
 }
 function reset(id,morning=false){
  tick=morning?-160:0;elapsed=0;stopped.clear();sailings.length=0
  Object.assign(state,{site:id,done:false,playing:false,time:tick*.05,motion:tick*.05,latest:zones[id],hit:0,reserve:5,blocked:0,focus:zones[id],agents:[]})
  for(const h of zones)seed(h)
  for(const lane of lanes){lane.launch=lane.arrive=Infinity;lane.dest=null}
  if(!morning)ignite(zones[id])
  view=null;counts()
 }
 function deploy(){
  const h=state.focus
  if(h.help||!state.reserve||isFinite(h.breach))return
  state.reserve--;h.help=true
 }
 function breakout(h){
  h.breach=state.time
  h.blackout=h.breach+3.8
  for(const r of h.links){
   if(r.launch!==Infinity)continue
   const dest=r.a===h?r.b:r.a
   if(dest.age>=0)continue
   r.launch=state.time+1.2*(h.links.indexOf(r));r.dest=dest
   r.arrive=r.launch+2.4+r.length*2.6
  }
 }
 function rescue(h,p,air){
  p.safe=true;p.inside=1;h.safe++
  if(air)h.airlift++
 }
 function transfer(h){
  h.assigned=true
  const pool=h.people.filter(p=>!p.safe&&!p.alert&&!p.incubation&&!p.zed&&p.s>.012)
  pool.sort((a,b)=>Math.abs(a.s-.026)-Math.abs(b.s-.026))
  const capacity=h.help?18:12
  for(const p of pool.splice(0,capacity)){
   p.evac='roof';p.slot=h.roofQueue.length;p.alert=true
   p.pickup=12+3*Math.floor(p.slot/(capacity/6))
   h.roofQueue.push(p)
  }
  for(const [i,p] of pool.splice(0,h.help?9:6).entries()){
   p.evac='truck';p.alert=true;p.slot=i;p.arm=h.exit
   p.pickup=8.1+i*.47
  }
  for(const [i,p] of pool.splice(0,4).entries()){
   p.evac='driver';p.alert=true;p.slot=i;p.arm=h.exit
   h.drivers.push(p)
  }
  for(const [i,p] of pool.splice(0,6).entries()){
   p.evac='shop';p.alert=true;p.slot=i;p.dir=1;p.door=p.s+.0026+i*.00036
  }
  const eta=state.time+2+Math.hypot(h.x+.8,h.z-16.58)*.8
  for(const p of pool.slice(0,8)){
   let voyage=sailings.find(q=>q.castOff>=eta+15&&q.passengers.length<24)
   if(!voyage){
    voyage={castOff:Math.max(eta+15,(sailings.at(-1)?.castOff??-100)+25),passengers:[],number:sailings.length+1}
    sailings.push(voyage)
   }
   p.evac='sea';p.slot=voyage.passengers.length;p.alert=true
   p.sailing=voyage.castOff
   voyage.passengers.push(p);h.seaQueue.push(p)
  }
 }
 function exodus(h,dt){
  const age=state.time-h.start
  h.jammed=0
  if(age<1.6||h.cleared)return
  h.cleared=true
  for(const q of h.convoys){
   const {a,cars,limit}=q
   if(q.closed||q.issued===25&&!cars.length)continue
   h.cleared=false
   a.outbound=true
   const entry=a.gate+.0155
   const tail=cars.at(-1)
   const demand=Math.min(25,Math.floor(2+age*1.3+(h.dead+h.turning)*.17))
   if(q.issued<demand&&age>=q.next&&(!tail||tail.pos-entry>.0068)){
    const slot=q.issued++
    const car={slot,way:q.way,model:0,pos:entry,start:(slot*17%19)/19,speed:.0135,v:.009,braking:false}
    motorIdentity(car,slot)
    cars.push(car)
    q.next=age+.47+car.start*.19
   }
   let lead=null
   for(const car of cars){
    if(car.wreck){
     car.v=0;car.braking=false
     h.jammed++;lead=car
     continue
    }
    const pile=q===h.incident&&car.slot<4
    const stop=!car.passed&&age<q.green
    const space=lead?lead.pos-(lead.size+car.size)*.0005-.00083-car.start*.0004-car.pos:1
    const free=Math.max(0,Math.min(space,stop?limit-car.pos:1))
    const target=Math.min(car.speed,Math.sqrt(.018*free),free*2.7)
    let v=clamp(target,Math.max(0,car.v-dt*.011),car.v+dt*.0046)
    if(pile&&car.slot===0&&car.pos>=limit-.010){
     car.skid??=car.pos
     v=Math.max(0,car.v-dt*.024)
    }
    if(pile&&lead&&lead.skid!==undefined){
     car.skid??=car.pos
     v=Math.max(.0022,car.v-dt*.0037)
     const gap=lead.pos-car.pos-(lead.size+car.size)*.0005
     if(gap<=v*dt+.00016){
      car.pos+=Math.max(0,gap-.00012)
      car.wreck=age
      lead.wreck??=age
      car.v=lead.v=0;lead.braking=car.braking=false
      h.wrecks++
      h.crashAt??=age
      lead=car;continue
     }
     car.pos+=v*dt;car.v=v;car.braking=true;lead=car;continue
    }
    car.braking=v<car.v-.00003||v<.0016
    car.v=Math.min(v,free/dt)
    if(car.v<.0016)h.jammed++
    const prev=car.pos
    car.pos+=car.v*dt
    if(prev<=limit&&car.pos>=limit&&age>=q.green&&!car.passed){
     car.passed=true
     q.green=age+(age<33?(h.help?1.6:2.96):.65)
     h.exited++
    }
    lead=car
   }
   if(q===h.incident&&h.wrecks>=3&&age>=19){
    q.closed=true
    for(const car of cars){car.wreck??=age;car.v=0;car.braking=false}
   }
   while(cars.length&&cars[0].pos>Math.min(.222,a.length-.004))cars.shift()
  }
 }
 function escape(h,p,age){
  const a=p.arm
  if(p.evac==='truck'){
   const t=age-p.pickup
   p.s=a.gate+.0113+Math.min(.0031,a.width*.27)*2-.0033+clamp(t,-2,0)*.0036
   p.side=.64+.15*Math.sin(p.id)
   if(t>.22)p.inside=1
   if(age>=14.5){h.trucked++;rescue(h,p,false)}
  }else if(p.evac==='shop'){
   const t=age-4.5-p.slot*.19
   p.s=p.door-.003*clamp(1-t/1.35,0,1)
   p.side=(p.slot%2?-1:1)*(.22+1.21*clamp(t/1.35,0,1))
   if(t>1.36){h.cover++;rescue(h,p,false)}
  }else{
   const q=h.incident,car=q.cars[p.slot]
   if(!car?.wreck){if(age>18){p.evac=null;p.dir=1}return}
   const t=age-car.wreck-.38-.1*p.slot
   if(t<=0)return
   p.out=true
   const shift=clamp(t/.49,0,1)
   p.s=car.pos+.00038+Math.max(0,t-.5)*.0042
   p.side=(-q.offset+.00164*shift+.0026*clamp((t-.5)/1.25,0,1))/(a.width*.41)
   if(t>1.9){p.evac=null;p.dir=1;p.side=.62}
  }
  p.walk=1;p.walkPhase=age*16+p.id
 }
 function trip(h,p,age){
  if(p.fall){
   const dt=age-p.fall
   if(dt<(p.helper?1.16:1.84)){
    p.walk=0;return true
   }
   if(p.helper){h.aided++;p.helper.assist=null}
   p.fall=null;p.helper=null
  }
  if(p.assist){
   if(p.assist.fall&&!p.assist.hit){
    const target=p.assist
    const gap=target.s-p.s
    const distance=Math.hypot(gap,(p.side-target.side)*p.arm.width*.41)
    const approach=distance>.00062?Math.min(1-.00062/distance,.00026/distance):0
    p.s+=gap*approach
    p.side+=(target.side-p.side)*approach
    p.walk=approach>0?.68:0
    p.walkPhase+=p.walk*.77
    return true
   }
   p.assist=null
  }
  if(!p.alert||p.s<.006||p.stumbled||age<2.8+p.sprint*2||p.id%(p.zed?7:11)!==0)return false
  p.stumbled=true;p.fall=age;p.walk=0
  if(!p.zed){
   let distance=.0032
   for(const q of h.people){
    if(q===p||q.arm!==p.arm||q.safe||q.zed||q.evac||q.hit||q.assist||q.fall)continue
    const gap=Math.abs(p.s-q.s)+Math.abs(p.side-q.side)*q.arm.width*.41
    if(gap<distance){distance=gap;p.helper=q}
   }
   if(p.helper){p.helper.assist=p;p.helper.alert=true;p.helper.dir=1}
  }
  if(!p.dropped&&(p.visitor||p.delivery||p.id%5===0)){
   position(p);h.bags.push({x:p.x,z:p.z,at:age,id:p.id});p.dropped=true
  }
  return true
 }
 function attack(h,z,p){
  if(p.helper)p.helper.assist=null
  if(p.assist)p.assist.helper=null
  p.fall=p.assist=p.helper=null
  const now=state.time
  p.side*=p.alert?1:.52/.41
  p.alert=true;p.walk=z.walk=0
  p.incubation=now+2.14+p.sprint*.55
  p.dir=1
  const angle=Math.atan2(p.z-z.z,p.x-z.x)
  p.hit={now,angle}
  z.leap={now,angle,x:z.x,z:z.z,distance:Math.hypot(p.x-z.x,p.z-z.z)}
  z.leap.returning=z.arm!==p.arm||z.id===h.entry&&h.age<4
  if(!z.leap.returning){
   z.s=p.s;z.side=p.side
  }
 }
 function hunt(h){
  if(h.dead+h.safe+h.turning>=size)return
  const opening=h.age<.9
  for(const a of h.arms)a.targets.length=0
  for(const p of h.people){
   if(p.zed||p.evac||p.safe||p.hit||p.s>p.arm.furthest+.003&&p.s>.003)continue
   position(p)
   p.arm.targets.push(p)
  }
  for(const z of h.people){
   if(!z.zed||z.leap||z.hit||z.fall||!z.arm.targets.length&&z.s>.003)continue
   position(z)
   let best=.00285**2,prey
   for(const a of h.arms){
    if(a!==z.arm&&z.s>.003)continue
    for(const p of a.targets){
     if(p.hit||Math.abs(p.s-z.s)>.003||opening&&p.id!==h.entry+h.arms.length)continue
     const d=(p.x-z.x)**2+(p.z-z.z)**2
     if(d<best){best=d;prey=p}
    }
   }
   if(prey){attack(h,z,prey);h.turning++}
  }
 }
 function action(p){
  const leap=p.leap,hit=p.hit
  if(!leap&&!hit)return
  const {now,angle}=leap||hit
  const t=state.motion-now
  let offset
  if(leap){
   const u=clamp((t-.18)/.44,0,1)
   const back=clamp((t-1.14)/.41,0,1)
   const reach=1-back
   const sink=clamp((t-.58)/.36,0,1)
   const stride=Math.max(0,leap.distance-.00093)
   p.x=leap.x*reach+p.x*(1-reach)
   p.z=leap.z*reach+p.z*(1-reach)
   offset=(stride*u+.00152*sink)*reach
   const pivot=clamp((t-1.07)/.25,0,1)
   p.heading=angle
   if(pivot>0&&leap.returning){
    p.heading+=Math.PI*pivot
    p.walk=Math.sin(back*Math.PI)
    p.walkPhase=back*8
   }
  }else{
   offset=.00048*clamp((t-.56)/.29,0,1)*(1-clamp((state.motion-p.turned)/.58,0,1)*(p.zed?1:0))
   p.heading=angle+Math.PI
  }
  p.x+=Math.cos(angle)*offset;p.z+=Math.sin(angle)*offset
 }
 function districts(h,dt){
  const age=h.age
  if(age<4.5||h.escaped+h.crowd>=neighborhood)return
  for(const a of h.arms){
   const left=a.population-a.column-a.evacuated
   if(!left)continue
   if(a.surge===Infinity&&(h.dead>=3||age>=8))a.surge=state.time+1.15+.38*a.index
   const rush=state.time-a.surge
   const escape=Math.min(left,Math.max(0,Math.floor((age-4.5)*(h.help?39:24)*(a.width>=.009?1.23:1))-a.evacuated))
   if(a.open&&escape>0){
    a.evacuated+=escape;h.escaped+=escape
   }
   if(rush<0)continue
   const strength=clamp(.7+h.dead/72+a.pressure/48,.7,1.28)
   const flow=(a.open?(h.help?36:72):129)*strength
   a.flow=(a.flow||0)+dt*flow*clamp(rush*.55,.04,1)
   const n=Math.min(a.population-a.column-a.evacuated,Math.floor(a.flow))
   a.flow-=n;a.column+=n;h.crowd+=n
  }
 }
 function update(h,dt){
  const age=h.age=state.time-h.start
  if(!h.assigned&&age>=4.5)transfer(h)
  const patrol=age>=3&&age<16
  const aircraft=age>=16&&age<31
  h.sourceArm=patrol?h.exit:aircraft?h.airRoad:null
  h.noise=patrol?h.exit.gate+.0048:aircraft?.048+.025*Math.sin(age*.68):0
  h.siren=patrol?.91:aircraft?.74:0
  const buildup=clamp((age-2)/6,0,1)
  for(const a of h.arms){a.furthest=-1;a.pressure=0}
  for(const p of h.people){
   if(!p.zed)continue
   const a=p.arm
   a.furthest=Math.max(a.furthest,p.s)
   if(p.s>=a.gate-.008)a.pressure++
  }
  h.turning=0
  for(const p of h.people){
   if(p.safe)continue
   if(p.evac==='roof'){
    if(age>=p.pickup+2.9)rescue(h,p,true)
    continue
   }
   if(p.evac==='sea'){
    if(state.time>=p.sailing+7){rescue(h,p,false);h.waterSafe++}
    continue
   }
   if(p.evac){escape(h,p,age);continue}
   const a=p.arm
   if(p.incubation&&state.time>=p.incubation)turn(h,p)
   if(p.hit&&p.zed&&state.time>=p.turned+.64)p.hit=null
   if(p.leap&&state.time>=p.leap.now+1.55)p.leap=null
   if(p.hit||p.leap){
    if(!p.zed)h.turning++
    continue
   }
   if((age<.95&&p.id<2*h.arms.length)||(age<3.5&&p.id<h.arms.length&&!p.zed))continue
   if(!p.alert&&(age>3+p.siren+p.s*140||a.furthest>p.s-.0028)){p.alert=true;p.dir=1}
   if(trip(h,p,age))continue
   if(p.alert&&!p.zed&&!p.dropped&&p.id%5===0&&age>3+p.sprint*2){
    position(p);h.bags.push({x:p.x,z:p.z,at:age,id:p.id});p.dropped=true
   }
   let react=1
   if(p.zed&&age>4){
    if(h.sourceArm===a&&Math.abs(h.noise-p.s)>.002&&p.id%3===1){
     p.dir=h.noise>p.s?1:-1
     react=1.14
    }else if(p.id%6===0){
     const roam=Math.sin(age*1.43+p.id)
     react=.31+.28*Math.abs(roam)
     p.dir=roam<-.63?-1:1
    }
   }
   const v=p.zed?react*(.13+.87*buildup)*((h.help&&a.open?.0052:.0082)+p.sprint*.0028):p.alert?.0018+buildup*(.0014+p.sprint*.0023):.00093
   const old=p.s
   p.s+=v*dt*p.dir
   if(p.s<.0002){p.dir=1;p.s=.0002}
   if(p.zed&&a.open&&p.s>a.gate-.0012)p.s=a.gate-.0012-.006*p.sprint
   if(!p.zed&&!p.incubation&&p.alert){
    if(age>=3.5&&a.open&&p.s>=a.gate&&p.s<a.gate+.004){
     if(age>=a.next){
      rescue(h,p,false);a.next=age+(h.help?.19:.41)
     }else p.s=a.gate-.0002*(1+p.sprint)
    }else if(p.s>.101)rescue(h,p,false)
   }
   if(p.zed&&p.s>.089){p.s=.089;p.dir=-1}
   if(p.zed&&p.s<.00041)p.dir=1
   p.walkPhase+=Math.abs(p.s-old)*(p.alert?2100:4600)
   p.walk=Math.abs(p.s-old)>.00004?1:.2
  }
  hunt(h)
  districts(h,dt)
  for(const a of h.arms){
   if(a.open&&age>(h.help?21:14)+a.index*.68&&(a.pressure>0||a.column>235)){
    a.open=false;a.broken=state.time
    if(!isFinite(h.breach))breakout(h)
   }
  }
  if(age>25&&h.crowd+h.escaped===neighborhood&&h.dead+h.safe===size&&isFinite(h.breach)){h.finished=true;h.endedAt=age}
 }
 function advance(dt){
  if(!state.playing)return
  elapsed+=dt*state.speed
  while(elapsed>=.05&&!state.done){
   elapsed-=.05;state.time=++tick*.05
   if(!state.hit&&tick>=0)ignite(zones[state.site])
   for(const r of lanes)if(r.arrive<=state.time&&r.dest.age<0)ignite(r.dest,r)
   for(const h of zones)if(h.age>=0){
    if(!h.finished)update(h,.05)
    else h.age=state.time-h.start
    exodus(h,.05)
   }
   counts()
  }
 }
 function prepare(x,z,d){
  state.motion=state.time+elapsed
  if(d>2.2){visible.length=0;state.agents=[];view=null;return}
  let closest=null,best=.65
  for(const h of zones){
   const r=Math.hypot(x-h.x,z-h.z)
   if(r<best){closest=h;best=r}
  }
  view=closest
  visible.length=0
  if(view)for(const p of view.people){
   if(p.safe)continue
   if(p.evac==='driver'&&!p.out||p.evac==='roof'||p.evac==='sea')continue
   if(view.age<0){
    idle(p,state.time)
    if(view.id===state.site&&state.time<0&&p.id<view.arms.length*2){
     const dt=clamp(-state.time,0,8)
     if(p.id===0){p.s=.00035+dt*.00091;p.side=0;p.dir=-1}
     else if(p.id===view.arms.length){p.s=.00285+dt*.00114;p.side=0;p.dir=-1}
     else if(p.id<view.arms.length){p.s=.0021+dt*.001;p.dir=-1}
    }
   }
   p.episode=view.age
   if(view.finished&&p.zed){
    if(view.age>85&&p.id%8)continue
    p.hit=p.leap=null
    const span=.086
    const u=(p.s+Math.max(0,view.age-view.endedAt)*.0016*p.sprint)%(span*2)
    const prior=p.s
    p.s=u>span?span*2-u:u;p.dir=u>span?-1:1;p.walkPhase=state.time*4+p.id
    position(p);p.s=prior
   }else{
    position(p)
    action(p)
    if(p.evac==='driver'&&p.out)p.heading+=1.25
    if(p.evac==='shop')p.heading+=Math.sign(p.side)*1.11
    if(p.assist){const q=p.assist;position(q);p.heading=Math.atan2(q.z-p.z,q.x-p.x)}
   }
   visible.push(p)
  }
  ambient(x,z,d)
  state.agents=visible
 }
 function brake(item,remain){
  if(!view&&!visible.length)return remain
  if(stopped.get(item.key)>state.time){state.blocked++;return 0}
  if(!remain)return remain
  const [x,z,a]=atDistance(item,item.pos)
  if(Math.abs(x-streetX)>.29||Math.abs(z-streetZ)>.29)return remain
  const dx=Math.cos(a),dz=Math.sin(a)
  if(view&&view.age>=0){
   const rx=view.x-x,rz=view.z-z
   if(rx*dx+rz*dz>0&&Math.hypot(rx,rz)<.01){state.blocked++;return 0}
  }
  if(view&&(view.age>=3.5||view.help))for(const arm of view.arms){
   const [u,v]=atDistance(arm,arm.gate)
   if(Math.hypot(x-u,z-v)<.011){state.blocked++;return 0}
  }
  for(const p of visible){
   if(p.safe||p.evac||!p.alert)continue
   const A=p.x-x,B=p.z-z,gap=A*dx+B*dz
   if(gap>=0&&gap<.006&&Math.abs(A*dz-B*dx)<.0017){
    stopped.set(item.key,state.time+1.55);state.blocked++;return 0
   }
  }
  return remain
 }
 return Object.assign(state,{advance,reset,prepare,brake,deploy,getView:()=>view})
})()
