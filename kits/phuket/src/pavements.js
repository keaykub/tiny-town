const quarter=plan.life
const walkingNetwork=(()=>{
 const all=[],doors=[],hubs=new Map(),gates=[],shelters=[],blocksById=new Map()
 function node(x,z,face,way){
  const pt={id:all.length,x,z,face,way,links:[],shelter:false}
  all.push(pt)
  return pt
 }
 function join(a,b,gate=null){
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  if(len<.000001)return
  a.links.push({to:b,len,gate});b.links.push({to:a,len,gate})
 }
 function endpoint(w,n,dir,a,side){
  const [x,z]=w.track[n],key=keyOf(x,z),j=junctions.get(key)
  const trim=j?j.radius+.00129:0
  const angle=a+(dir<0?Math.PI:0)
  const offset=w.width*.5+w.verge*.49
  const [u,v]=roadPoint([x,z,angle],trim,side*dir*offset)
  const pt=node(u,v,a+side*Math.PI*.5,w)
  if(!hubs.has(key))hubs.set(key,{j,x,z,arms:new Map()})
  const arms=hubs.get(key).arms,armId=w.id+'_'+dir
  if(!arms.has(armId))arms.set(armId,{angle,w})
  arms.get(armId)[side*dir>0?'plus':'minus']=pt
  return pt
 }
 function sidewalk(w,start,end,side){
  const tr=w.track,first=tr[start],last=tr[end]
  const p=endpoint(w,start,1,atDistance(w,first[2]+.00001)[2],side)
  const q=endpoint(w,end,-1,atDistance(w,last[2]-.00001)[2],side)
  const s=first[2]+Math.hypot(first[0]-p.x,first[1]-p.z)
  const finish=last[2]-Math.hypot(last[0]-q.x,last[1]-q.z)
  const k=Math.max(1,Math.ceil((finish-s)/.0057))
  let lastPt=p
  for(let i=1;i<k;i++){
   const base=atDistance(w,s+(finish-s)*i/k)
   const [x,z]=roadPoint(base,0,side*(w.width*.5+w.verge*.49))
   const v=node(x,z,base[2]+side*Math.PI*.5,w)
   v.door=true
   v.side=side
   v.heading=base[2]+(side<0?Math.PI:0)
   v.label=quarter.stores[(w.id+i*7+(side+1)*3)%quarter.stores.length]
   if(i%4===2&&finish-s>.012){
    v.shelter=true
    v.stall=shelters.length%3!==0
    shelters.push(v)
   }
   doors.push(v)
   join(lastPt,v);lastPt=v
  }
  join(lastPt,q)
 }
 for(const [id,from,to] of quarter.ways){
  const way=routes[id]
  if(!way||!way.name||!way.track[to])throw Error('Invalid town segment '+id)
  blocksById.set(id,way)
  let start=from
  for(let i=from+1;i<=to;i++){
   const [x,z]=way.track[i],j=junctions.get(keyOf(x,z))
   if(i!==to&&(!j||j.arms.length<3))continue
   for(const s of [-1,1])sidewalk(way,start,i,s)
   start=i
  }
 }
 for(const {j,x,z,arms} of hubs.values()){
  const list=Array.from(arms.values()).sort((a,b)=>a.angle-b.angle)
  if(list.length<2)continue
  for(let i=0;i<list.length;i++){
   const a=list[i],b=list[(i+1)%list.length]
   const u=a.plus,v=b.minus
   const gap=(b.angle-a.angle+2*Math.PI)%(2*Math.PI)
   if(gap<2.66){
    const mid=node((u.x+v.x)*.5,(u.z+v.z)*.5,u.face,a.w)
    join(u,mid);join(mid,v)
   }else if(gap<3.57)join(u,v)
   if(!j)continue
   const gate={x:(a.plus.x+a.minus.x)/2,z:(a.plus.z+a.minus.z)/2,axis:Math.abs(Math.cos(a.angle))>.707?1:0,angle:a.angle,busy:j.busy,width:a.w.width,held:false}
   gates.push(gate)
   join(u,a.minus,gate)
  }
 }
 const cache=new Map()
 function directions(dest){
  if(cache.has(dest.id))return cache.get(dest.id)
  const dist=new Float64Array(all.length).fill(Infinity),next=[]
  dist[dest.id]=0
  const open=[dest]
  while(open.length){
   let i=0
   for(let k=1;k<open.length;k++)if(dist[open[k].id]<dist[open[i].id])i=k
   const pt=open.splice(i,1)[0]
   for(const e of pt.links){
    const cost=dist[pt.id]+e.len+(e.gate?.busy?.007:e.gate?.002:0)
    if(cost>=dist[e.to.id])continue
    dist[e.to.id]=cost
    next[e.to.id]=e.to.links.find(q=>q.to===pt)
    if(!open.includes(e.to))open.push(e.to)
   }
  }
  const result={dist,next}
  cache.set(dest.id,result)
  return result
 }
 for(const pt of all){
  let best=Infinity
  for(const h of shelters){
   const d=directions(h).dist[pt.id]
   if(d<best){best=d;pt.cover=h}
  }
  if(!pt.cover)throw Error('Unreachable shelter '+pt.id)
 }
 function nearby(pt,seed,from,to,mode){
  const {dist}=directions(pt)
  const set=mode==='market'?shelters.filter(v=>v.stall):doors
  const choices=set.filter(a=>dist[a.id]>=from&&dist[a.id]<to)
  if(!choices.length)return doors.filter(a=>a!==pt&&isFinite(dist[a.id])).sort((a,b)=>dist[a.id]-dist[b.id])[0]
  return choices[Math.floor(seed*choices.length)%choices.length]
 }
 return {all,doors,shelters,gates,blocksById,directions,nearby}
})()
function inQuarter(x,z){return x>3.729&&x<4.114&&z>9.353&&z<9.575}
function townRoad(id){return walkingNetwork.blocksById.has(id)}
function shelterSpace(x,z){
 return inQuarter(x,z)&&walkingNetwork.shelters.some(v=>Math.abs(v.x-x)<.0032&&Math.abs(v.z-z)<.0032)
}
const heldGates=[]
function yieldToWalkers(item,remain){
 if(!heldGates.length||remain===0)return remain
 const [x,z,angle]=atDistance(item,item.pos)
 if(!inQuarter(x,z))return remain
 const ca=Math.cos(angle),sa=Math.sin(angle)
 for(const gate of heldGates){
  const dx=gate.x-x,dz=gate.z-z
  if(Math.abs(dx)>.024||Math.abs(dz)>.024)continue
  if(Math.abs(Math.cos(angle-gate.angle))<.68||Math.abs(dx*sa-dz*ca)>gate.width*.5+.0007)continue
  const gap=dx*ca+dz*sa
  if(gap>.0017)remain=Math.min(remain,Math.max(0,gap-(item.model===1?.00495:.00395)))
 }
 return remain
}
