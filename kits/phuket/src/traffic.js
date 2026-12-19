const capacity=900
const distantCars=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.MeshStandardMaterial({roughness:.64}),capacity)
distantCars.frustumCulled=false
distantCars.count=0
scene.add(distantCars)
const vanBlue=new T.Color(0x3576a5)
const trafficMatrix=new T.Matrix4()
const pose=new T.Object3D()
function fleet(material,geometry,multiple=1){
 material.side=T.DoubleSide
 const result=new T.InstancedMesh(geometry,material,capacity*multiple)
 result.frustumCulled=false
 result.instanceMatrix.setUsage(T.DynamicDrawUsage)
 if(multiple===1)result.layers.enable(2)
 scene.add(result)
 return result
}
@vehicles.js
function routeCar(car){
 let {way,dir,lane}=car
 const pieces=[],stops=[]
 let dist=0
 const visited=new Set()
 for(let step=0;step<4;step++){
  visited.add(way.id)
  const route=dir===1?way.track:[...way.track].reverse()
  const laneIndex=lane%(way.oneway?way.lanes:Math.max(1,Math.floor(way.lanes/2)))
  const offset=way.width*.5-(laneIndex+.5)*way.width/way.lanes
  for(let j=0;j<route.length;j++){
   const a=route[Math.max(j-1,0)],b=route[Math.min(j+1,route.length-1)]
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   const [x,z]=route[j],k=keyOf(x,z),node=junctions.get(k)
   const point=[x+Math.sin(angle)*offset,z-Math.cos(angle)*offset]
   if(pieces.length)dist+=Math.hypot(point[0]-pieces.at(-1)[0],point[1]-pieces.at(-1)[1])
   if(j>0&&node?.busy)stops.push({index:pieces.length,margin:node.radius+.00665,id:k+' '+way.id+' '+laneIndex+' '+dir,axis:Math.abs(Math.cos(angle))>.707?1:0})
   if(!pieces.length||dist>pieces.at(-1)[2]+.00001)pieces.push([...point,dist])
  }
  if(step===0)car.first=dist
  const [u,v]=route.at(-1)
  const options=(network.get(keyOf(u,v))||[]).filter(b=>!visited.has(b.way.id))
  if(!options.length||dist>.66)break
  const next=options[(lane+way.id+step)%options.length]
  way=next.way;dir=next.dir
 }
 const smooth=[],offsets=[0]
 let length=0
 function add(x,z){
  if(smooth.length){
   const d=Math.hypot(x-smooth.at(-1)[0],z-smooth.at(-1)[1])
   if(d<.000002)return
   length+=d
  }
  smooth.push([x,z,length])
 }
 add(pieces[0][0],pieces[0][1])
 for(let j=1;j<pieces.length-1;j++){
  const a=pieces[j-1],b=pieces[j],c=pieces[j+1],r=Math.min(.004,(b[2]-a[2])*.47,(c[2]-b[2])*.47)
  for(let m=0;m<=4;m++){
   const t=m*.25,A=(1-t)**2*r/(b[2]-a[2]),B=t*t*r/(c[2]-b[2])
   add(b[0]+(a[0]-b[0])*A+(c[0]-b[0])*B,b[1]+(a[1]-b[1])*A+(c[1]-b[1])*B)
   if(m===2)offsets[j]=length
  }
 }
 add(pieces.at(-1)[0],pieces.at(-1)[1])
 for(const stop of stops)stop.s=(offsets[stop.index]??length)-stop.margin
 car.track=smooth;car.stops=stops;car.length=length;car.pos=Math.min(car.first,length)*car.start
 for(const stop of stops)if(stop.s>0&&car.pos>=stop.s&&car.pos<stop.s+stop.margin)car.pos=Math.max(0,stop.s-.002)
}
const brakeLamps=fleet(new T.MeshBasicMaterial({color:0xff2516,toneMapped:false}),new T.BoxGeometry(.09,.175,.338),2)
const brakeSpill=fleet(new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;
 void main(){
 vec2 p=v*2.-1.;
 float glow=pow(max(0.,1.-dot(p,p)),2.4);
 gl_FragColor=vec4(1.,.04,.006,glow*.44);
 }`
}),new T.PlaneGeometry(2.55,1.38).rotateX(-Math.PI/2),2)
const hazards=fleet(new T.MeshBasicMaterial({color:0xff9d12,toneMapped:false}),new T.BoxGeometry(.134,.158,.181),4)
const wreckDoors=fleet(new T.MeshStandardMaterial({roughness:.53}),new T.BoxGeometry(.97,.78,.076))
const wreckGlass=fleet(new T.MeshStandardMaterial({color:0x213039,roughness:.29}),new T.BoxGeometry(.92,.42,.052))
const skidMarks=fleet(new T.MeshBasicMaterial({color:0x1e2024,transparent:true,opacity:.54,depthWrite:false}),new T.PlaneGeometry(1,.174).rotateX(-Math.PI*.5),2)
const wreckTransform=new T.Matrix4()
function showExitTraffic(h,x,z,d,occupied){
 let count=0
 for(const q of h.convoys){
  for(const car of q.cars){
   const {pos}=car
   const [u,v]=atDistance(q.a,pos)
   const [u1,v1]=atDistance(q.a,pos-.002),[u2,v2]=atDistance(q.a,pos+.002)
   const angle=Math.atan2(v2-v1,u2-u1)
   const X=u+Math.sin(angle)*q.offset,Z=v-Math.cos(angle)*q.offset
   const dist=Math.hypot(x-X,z-Z)
   if(dist>.52)continue
   const Y=ground(X,Z)
   const pitch=Math.atan2(ground(X+.002*Math.cos(angle),Z+.002*Math.sin(angle))-ground(X-.002*Math.cos(angle),Z-.002*Math.sin(angle)),.004)
   pose.position.set(X,Y+.00008,Z)
   const elapsed=h.age-(car.wreck??Infinity)
   const slide=car.wreck?T.MathUtils.smoothstep(elapsed,0,.35):0
   const skew=(car.slot%2?-.23:.19)*slide
   pose.rotation.set(0,-angle+skew,pitch-.054*Math.sin(slide*Math.PI),'YXZ')
   renderMotor(car,Math.max(d*.61,dist))
   count++
   occupied.set(Math.floor(X*166)*10000+Math.floor(Z*166),{x:X,z:Z,size:car.size,evac:true})
   if(car.skid!==undefined){
    const streak=Math.min(.0059,car.pos-car.skid)
    if(streak>.00029)for(const side of [-1,1]){
     trafficMatrix.makeScale(streak*1000,1,1).setPosition(-streak*500-1.35,.017,side*.718).premultiply(pose.matrix)
     skidMarks.setMatrixAt(skidMarks.count++,trafficMatrix)
    }
   }
   if(car.wreck){
    const [,length,width,,waist]=roadModels[car.style]
    const turn=T.MathUtils.smoothstep(elapsed-car.slot*.1,.12,.59)
    if(car.slot<4||car.slot%3===0){
     wreckTransform.makeTranslation(.97,0,width*.51).multiply(trafficMatrix.makeRotationY(turn*1.19)).premultiply(pose.matrix)
     trafficMatrix.makeTranslation(-.48,waist-.33,0).premultiply(wreckTransform)
     wreckDoors.setMatrixAt(wreckDoors.count,trafficMatrix);wreckDoors.setColorAt(wreckDoors.count++,car.paint)
     trafficMatrix.makeTranslation(-.48,waist+.245,0).premultiply(wreckTransform)
     wreckGlass.setMatrixAt(wreckGlass.count++,trafficMatrix)
    }
    if((elapsed+car.start)%.83<.41&&elapsed<95){
     for(const side of [-1,1])for(const end of [-1,1]){
      trafficMatrix.makeTranslation(end*length*.502,waist-.173,side*width*.411).premultiply(pose.matrix)
      hazards.setMatrixAt(hazards.count++,trafficMatrix)
     }
    }
   }
   if(car.braking){
    const [,length,width,,waist]=roadModels[car.style]
    for(const side of [-1,1]){
     trafficMatrix.makeTranslation(-length*.5-.033,waist-.19,width*.36*side).premultiply(pose.matrix)
     brakeLamps.setMatrixAt(brakeLamps.count++,trafficMatrix)
     trafficMatrix.makeTranslation(-length*.5-.56,.009,width*.33*side).premultiply(pose.matrix)
     brakeSpill.setMatrixAt(brakeSpill.count++,trafficMatrix)
    }
   }
  }
 }
 return count
}
let links=[],lastPosition=new T.Vector2(200,200)
function* prepareTraffic(x,z,d){
 if(d>=9.6||Math.hypot(lastPosition.x-x,lastPosition.y-z)<=.28)return
 const next=[],prior=pan.pending?new Map(links.map(car=>[car.key,car])):null
 for(const way of routes){
  if(!(way.id%1024))yield
  if(way.walk||way.type<2||way.east<x-1.4||way.west>x+1.4||way.north>z+1.4||way.south<z-1.4)continue
  const path=way.track
  const total=path.at(-1)[2]
  if(total<.014)continue
  const distance=Math.hypot(x-(way.east+way.west)/2,z-(way.north+way.south)/2)
  for(let j=0;j<Math.min(26,Math.ceil(total*(way.type>=4?44:way.type>=3?24:12)));j++){
   const s=(j+.32+.26*Math.sin(way.west*920.4+j*234.21))/Math.min(26,Math.ceil(total*(way.type>=4?44:way.type>=3?24:12)))
   const dir=way.oneway||j%2===0?1:-1
   const signature=(Math.imul(way.id,97)+j*29)%101
   const service=way.type>=3&&(signature<9||j===0&&total>.051)&&total>.043
   const model=service?1:signature>=77?2:0
   const vehicle={way,key:way.id*32+j,slot:j,dir,dist:distance+s*.024,start:s,lane:Math.floor(j/(way.oneway?1:2)),model,speed:(.0048+way.type*.00081)*(model===1?.79:model===2?1.13:1)}
   next.push(vehicle)
  }
 }
 next.sort((a,b)=>a.dist-b.dist)
 next.length=Math.min(capacity,next.length)
 for(let i=0;i<next.length;i++){
  const vehicle=next[i]
  const existing=prior?.get(vehicle.key)
  if(existing)next[i]=existing
  else{
   motorIdentity(vehicle,vehicle.slot)
   routeCar(vehicle)
  }
  if(i%24===23)yield
 }
 links=next.filter(c=>c.track.length>1)
 lastPosition.set(x,z)
}
function cityTraffic(x,z,d,t,dt){
 beginMotors()
 distantCars.count=0
 transit.reset()
 const taken=new Map(),occupied=new Map()
 hazards.count=wreckDoors.count=wreckGlass.count=skidMarks.count=brakeLamps.count=brakeSpill.count=0
 const h=outbreak.active&&outbreak.getView()
 const extra=h?showExitTraffic(h,x,z,d,occupied):0
 for(const m of [brakeLamps,brakeSpill,hazards,wreckDoors,wreckGlass,skidMarks]){
  m.visible=m.count>0
  if(m.visible)m.instanceMatrix.needsUpdate=true
  if(m.visible&&m.instanceColor)m.instanceColor.needsUpdate=true
 }
 if(d>=9.6){updateMotors();return}
 let budget=capacity-extra
 links.sort((a,b)=>b.pos-a.pos)
 for(const item of links){
  if(budget--<=0||outbreak.active&&outbreak.time>240)break
  let remain=item.speed*dt
  const {stops}=item
  for(const stop of stops){
   const gap=stop.s-item.pos
   if(gap<-.00045||gap>.057)continue
   const red=(t+stop.axis*9)%18>=7.5
   if(red||taken.has(stop.id)){
    const line=taken.get(stop.id)??stop.s
    if(item.pos<=line+.0004){
     const space=Math.max(0,line-item.pos)
     remain=Math.min(remain,space,dt*Math.sqrt(.012*space))
     if(line-item.pos<.008)taken.set(stop.id,item.pos-.00625)
    }
   }
  }
  remain=outbreak.active?outbreak.brake(item,remain):yieldToWalkers(item,remain)
  item.pos+=remain
  if(item.pos>=item.length)item.pos=0
  const [X,Z,angle]=atDistance(item,item.pos)
  if(h&&h.age>=0&&Math.hypot(X-h.x,Z-h.z)<(h.age>18?.18:.007))continue
  const Y=ground(X,Z)
  if(onSummit(X,Z)<.12||apron(X,Z,.018)||Y<.01)continue
  pose.position.set(X,Y+.00008,Z)
  const pitch=Math.atan2(ground(X+.002*Math.cos(angle),Z+.002*Math.sin(angle))-ground(X-.002*Math.cos(angle),Z-.002*Math.sin(angle)),.004)
  pose.rotation.set(0,-angle,pitch,'YXZ')
  const dist=Math.hypot(x-X,z-Z)
  if(dist<.52){
   const u=Math.floor(X*166),v=Math.floor(Z*166)
   let conflict=false
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const other=occupied.get((u+i)*10000+v+j)
    if(!other)continue
    const dx=other.x-X,dz=other.z-Z
    if(Math.abs(dx*Math.cos(angle)+dz*Math.sin(angle))<((item.size+other.size)*.0005+.00021)&&Math.abs(dx*Math.sin(angle)-dz*Math.cos(angle))<(other.evac?.00275:.00191))conflict=true
   }
   if(conflict)continue
   occupied.set(u*10000+v,{x:X,z:Z,size:item.size})
  }
  if(dist>Math.max(.42,d*1.92)||d>7.3+2.3*item.start)continue
  const resolution=Math.max(d*.61,dist)
  if(resolution<1.43&&transit.vehicle(item.model,X,Y,Z,angle,pitch,dist,item.size))continue
  if(item.model!==0&&resolution<2.95){
   pose.scale.setScalar(.001)
   pose.updateMatrix()
   transit.smallVehicle(item.model,pose.matrix)
   continue
  }
  if(resolution>1.14+.51*item.start){
   const i=distantCars.count++
   if(item.model===1)pose.scale.set(.00567,.00261,.00212)
   else if(item.model===2)pose.scale.set(.00182,.00148,.00056)
   else pose.scale.set(item.size*.001,roadModels[item.style][3]*.001,roadModels[item.style][2]*.001)
   pose.updateMatrix()
   distantCars.setMatrixAt(i,pose.matrix)
   distantCars.setColorAt(i,item.model===1?vanBlue:item.paint)
   continue
  }
  renderMotor(item,resolution)
 }
 updateMotors()
 distantCars.instanceMatrix.needsUpdate=true
 if(distantCars.instanceColor)distantCars.instanceColor.needsUpdate=true
}
