const incident=(()=>{
 const b=outbreak,ease=T.MathUtils.smoothstep
 const group=new T.Group()
 scene.add(group);group.visible=false
 const stages=[[-8,8,'เช้าวันปกติ'],[0,9.5,'พบผู้ติดเชื้อรายแรก'],[3.5,11,'ตำรวจปิดถนน'],[8,14,'ทหารเข้ารับผู้รอดชีวิต'],[13,17,'สนามบินระงับเที่ยวบิน'],[18,19,'ไฟฟ้าดับเป็นวงกว้าง'],[36,20.45,'ไฟดับทั่วเกาะ'],[75,23,'ประกาศฉุกเฉินทั่วเกาะ'],[210,27,'รอการช่วยเหลือ'],[300,30,'รุ่งเช้าวันถัดมา'],[326,31.5,'สำรวจความเสียหาย']]
 function story(){
  let i=0
  while(i<stages.length-1&&stages[i+1][0]<=b.time)i++
  const [time,hour,label]=stages[i],[end,value]=stages[i+1]||[500,35]
  const now=hour+clamp((b.time-time)/(end-time),0,1)*(value-hour)
  const clock=[Math.floor(now)%24,Math.floor(now*60)%60].map(x=>String(x).padStart(2,'0')).join(':')
  return {label,hour:now%24,clock,day:now>=24?2:1}
 }
 function weather(){
  const t=b.time
  const rain=ease(t,6,18)*(1-ease(t,129,199))*(.66+.32*Math.cos(.167*t+2))
  const cloud=.23+.71*ease(t,2,13)*(1-ease(t,139,225))
  return [cloud,rain,3+9*rain,226+25*Math.sin(t*.043)]
 }
 function sky(){
  air.hour=story().hour
  const t=b.time,k=(t-16.8)%14.3
  uniforms.outage.value=ease(t,19,36)
  uniforms.stormFlash.value=t>=16.8&&t<149?.82*Math.exp(-k*6.5):0
 }
 function flight(h){
  const age=h.age
  const visible=(h.id===b.site||h.id%8===3)&&age>=29
  const u=clamp((age-31)/4,0,1)
  const a=h.exit
  const s=Math.min(.108,a.length-.018)
  const [X,Z,r]=atDistance(a,s)
  const v=1-u
  const spin=age<31?.22*(age-31):u*u*7.6
  const x=X-v*(.027*Math.cos(r)+.009*Math.sin(spin)),z=Z-v*(.027*Math.sin(r)+.009*Math.cos(spin))
  const y=ground(X,Z)+.0021+.036*(1-u*u)+.0018*Math.sin(spin*2)*v
  return {x,y,z,yaw:Math.PI*.5-r+spin-1.3,roll:.18+.54*u+.69*u*u,visible}
 }
 const factory=workshop()
 factory.bar([0,0,0],[0,6.4,0],.19,0x697276)
 factory.bar([-1,5.57,0],[1,5.57,0],.112,0x585d5d)
 factory.bar([0,6.4,0],[.33,6.7,1.66],.09,0x75787c)
 factory.block(.33,6.7,1.66,.45,.18,.72,0xe5d8ac)
 for(const s of [-1,1]){
  factory.bar([s*.79,5.54,0],[s*.79,5.93,0],.125,0x29242b)
  for(let i=0;i<8;i++){
   const end=k=>[s*.79+.17*Math.sin(k),5.93-.66*k,.052*k*k]
   factory.bar(end(i),end(i+1),.036,0x181b21)
  }
 }
 const pole=mesh(factory.finish(),detailFinish,group)
 pole.scale.setScalar(.001)
 function pool(g,m,n){
  const o=new T.InstancedMesh(g,m,n)
  o.frustumCulled=false;o.count=0;group.add(o);return o
 }
 const bags=pool(new T.BoxGeometry(.00037,.00021,.00047),new T.MeshStandardMaterial({roughness:.93}),64)
 const color=new T.Color(),dummy=new T.Object3D()
 const tracers=pool(new T.BoxGeometry(.000046,.000041,1),new T.MeshBasicMaterial({color:0xffbc59}),32)
 const flashes=pool(new T.IcosahedronGeometry(.00029),new T.MeshBasicMaterial({color:0xffefad}),32)
 const flashAt=new T.Vector3()
 const beam=new T.Vector3()
 const geo=new T.BufferGeometry()
 const verts=new T.BufferAttribute(new Float32Array(3*480),3)
 const fx=new T.BufferAttribute(new Float32Array(2*480),2)
 geo.setAttribute('position',verts);geo.setAttribute('life',fx)
 const glow=shader(`
 varying vec2 v;
 void main(){
  float r=length(gl_PointCoord*2.-1.);
  if(r>=1.)discard;
  vec3 ink=v.x<.5?vec3(.43,.42,.39):v.x<1.5?vec3(1.8,.91,.26):vec3(.358,.374,.393);
  float opacity=v.x>1.5?.21:.93;
  gl_FragColor=vec4(ink,(1.-r*r)*v.y*opacity);
 }`,`
 attribute vec2 life;
 varying vec2 v;
 void main(){
  p=position;v=life;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  float w=life.x<.5?.000085:life.x<1.5?.00023:.0009+.0033*(1.-life.y);
  gl_PointSize=clamp(w*scale/gl_Position.w,1.,137.);
 }`)
 glow.transparent=true;glow.depthWrite=false
 const particles=new T.Points(geo,glow)
 particles.frustumCulled=false;group.add(particles)
 const pigment=[0x966143,0xb05235,0x1d353b,0x3e5657,0x846444]
 function draw(x,z,d){
  const h=b.getView()
  uniforms.shutCenter.value.set(h?.x??200,h?.z??200,h?ease(h.age,5.7,8.1):0)
  group.visible=!!h&&h.age>=1.2&&d<1.35
  if(!group.visible)return
  let n=0
  function dot(x,y,z,k,v){verts.setXYZ(n,x,y,z);fx.setXY(n++,k,v)}
  const age=h.age,t=b.motion
  const a=h.exit
  const [u,v,r]=atDistance(a,a.gate+.015)
  const [X,Z]=roadPoint([u,v,r],0,a.width*.47)
  const Y=ground(X,Z)
  pole.position.set(X,Y,Z)
  const tilt=ease(age,14.32,15.47)
  pole.rotation.set(.18*tilt,Math.PI*.5-r,-1.49*tilt,'YXZ')
  const k=age-15.2
  if(k>=0&&k<4){
   const [m,p]=roadPoint([u,v,r],.001,a.width*.47-.0053)
   for(let j=0;j<54;j++){
    const f=(k*2.3+j*.171)%1
    dot(m+.0018*f*Math.cos(j*46),Y+.00047+.0027*f*(1-f)*3,p+.0021*f*Math.sin(j*14),1,1-f)
   }
  }
  if(age>7&&age<120)for(let i=0;i<232;i++){
   const s=(t*.151+i*.739)%1
   const range=Math.min(.21,Math.max(d,.035))
   dot(x+range*((i*.17362+t*.03)%1-.5),ground(x,z)+s*range*.48,z+range*((i*.618+t*.034)%1-.5),0,.41+.31*Math.sin(i+t*4))
  }
  for(const car of h.incident.cars){
   if(!car.wreck||car.slot>3||age-car.wreck>42)continue
   const [x,z,yaw]=atDistance(a,car.pos+.0017)
   const [m,p]=roadPoint([x,z,yaw],0,-h.incident.offset)
   for(let i=0;i<27;i++){
    const s=(t*.53+i/27)%1
    dot(m+s*s*.003+.0004*Math.sin(i*6.6+t),ground(m,p)+.001+s*.008,p+.00074*Math.cos(i*8.4+t*.94),2,1-s)
   }
  }
  geo.setDrawRange(0,n);verts.needsUpdate=fx.needsUpdate=true
  bags.count=tracers.count=flashes.count=0
  dummy.scale.setScalar(1)
  for(const bag of h.bags){
   if(bags.count>=64)break
   const f=clamp((age-bag.at)/.51,0,1)
   dummy.rotation.set(3*f,bag.id+f*2,.17)
   dummy.position.set(bag.x+.00053*f*Math.sin(bag.id),ground(bag.x,bag.z)+.000155+.001*(1-f*f),bag.z)
   dummy.updateMatrix()
   bags.setMatrixAt(bags.count,dummy.matrix)
   bags.setColorAt(bags.count++,color.setHex(pigment[bag.id%5]))
  }
  if(age>=7.4&&age<=25)for(const [i,team] of response.teams.entries()){
   const arm=h.arms[i]
   if(!arm||arm.column<25||t>arm.broken+1.12)continue
   for(let j=2;j<team.crew.length;j++){
    const q=team.crew[j]
    if(!q.visible)continue
    const cycle=(age+i*.31+j*.147)%1.19
    if(cycle>.56||cycle%.18>.084)continue
    q.updateMatrix()
    flashAt.set(.31,1.46,.73).applyMatrix4(q.matrix)
    dummy.position.copy(flashAt);dummy.scale.setScalar(1);dummy.updateMatrix()
    flashes.setMatrixAt(flashes.count++,dummy.matrix)
    const [x,z,r]=atDistance(arm,arm.gate-.0024)
    const [X,Z]=roadPoint([x,z,r],0,.002*Math.sin(age*7+j))
    beam.set(X,ground(X,Z)+.00124,Z)
    dummy.lookAt(beam)
    dummy.scale.z=flashAt.distanceTo(beam)*.41
    dummy.position.lerp(beam,.24+.54*(cycle%.18)/.084);dummy.updateMatrix()
    tracers.setMatrixAt(tracers.count++,dummy.matrix)
   }
  }
  for(const m of [bags,tracers,flashes]){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 function hide(){
  group.visible=false;air.emergency=false
  uniforms.outage.value=uniforms.stormFlash.value=0
  uniforms.shutCenter.value.set(200,200,0)
 }
 return {story,sky,weather,flight,draw,hide}
})()
