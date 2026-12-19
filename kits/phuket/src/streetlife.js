function serviceVehicles(){
const bkit=workshop()
{
 const {bar,block,solid,quad}=bkit
 const blue=0x155381,paint=0x2876a3,white=0xe5dfcb,glass=0x132a38,black=0x222326,chrome=0xb1bbc1,teak=0x874827
 block(0,.56,0,1.87,.28,5.32,black)
 block(0,.91,0,2.01,.58,5.29,blue,2)
 block(0,1.21,1.92,2.03,.76,1.52,paint,2)
 block(0,1.98,1.93,1.95,.81,1.42,glass,3)
 block(0,2.42,1.95,2.06,.11,1.52,white)
 block(0,2.62,-.69,2.17,.13,4.19,blue)
 block(0,2.697,-.69,2.12,.06,4.14,white)
 for(let k=-4;k<=4;k++)block(k*.223,2.732,-.69,.034,.04,3.92,0xc8c6b6)
 block(0,1.,2.67,1.03,.48,.098,0x182529)
 block(0,1.94,2.657,.053,.79,.06,chrome,2)
 block(0,.58,2.74,2.06,.18,.18,chrome,2)
 block(0,.67,2.84,.51,.19,.047,0xeab139)
 for(let j=0;j<5;j++)block(0,.81+j*.086,2.732,1.02,.036,.035,chrome,2)
 block(0,.57,-2.89,2.05,.075,.39,chrome,2)
 block(0,2.44,2.66,1.47,.29,.061,blue)
 for(const s of [-1,1]){
  block(s*.785,1.04,2.7,.38,.2,.07,0xffe2a7,4)
  block(s*.865,1.28,2.69,.21,.078,.056,0xe68530)
  block(s*.907,1.01,-2.68,.162,.33,.065,0xb1271c)
  block(s*.997,1.99,2.6,.09,.85,.11,paint,2)
  bar([s*.98,1.66,2.37],[s*1.26,1.88,2.43],.038,black)
  block(s*1.24,1.96,2.43,.12,.26,.096,black)
  block(s*.81,1.25,-.77,.36,.105,3.49,teak,1)
  for(let i=0;i<4;i++)block(s*1.008,1.16+i*.128,-.74,.072,.098,3.84,paint,1)
  block(s*1.03,1.115,0,.04,.115,5.22,0xe0ac43)
  for(let j=0;j<5;j++)bar([s*1.009,1.,-2.61+j*.94],[s*1.009,2.6,-2.61+j*.94],.054,chrome)
  for(let j=0;j<3;j++)bar([s*1.016,1.69+j*.305,-2.61],[s*1.016,1.69+j*.305,1.19],.032,chrome)
  block(s*1.04,2.47,-.725,.06,.23,3.85,paint,2)
  for(let j=0;j<3;j++)solid(stock.bead,s*.72,1.21+j*.12,-.32,.46,.47,.63,teak)
  bar([s*.94,.59,-2.94],[s*.94,2.54,-2.63],.05,chrome)
  for(const z of [-1.67,1.79]){
   bar([s*.83,.434,z],[s*1.071,.434,z],.847,black,0)
   bar([s*1.071,.434,z],[s*1.1,.434,z],.48,chrome,2)
   bar([s*1.1,.434,z],[s*1.116,.434,z],.208,black,2)
  }
 }
}
const bus=mesh(bkit.finish(),detailFinish)
bus.layers.enable(2)
bus.scale.setScalar(.001)
const panelTag=document.createElement('canvas')
panelTag.width=512;panelTag.height=112
const ctxTag=panelTag.getContext('2d')
ctxTag.fillStyle='#143d62';ctxTag.fillRect(0,0,512,112)
ctxTag.font='bold 68px Tahoma';ctxTag.textAlign='center'
ctxTag.fillStyle='#fff2d4';ctxTag.fillText('ภูเก็ต  –  ป่าตอง',256,81,479)
const panelMap=new T.CanvasTexture(panelTag)
panelMap.colorSpace=T.SRGBColorSpace
const board=mesh(new T.PlaneGeometry(1.46,.296),new T.MeshBasicMaterial({map:panelMap}),bus)
board.position.set(0,2.445,2.697)

 prototypeModel('commuter',(box,bar)=>{
  box(0,.815,0,5.3,1.127,2.04,0x19547d)
  box(1.94,1.886,0,1.42,1.06,1.94,0x27383c)
  box(1.94,2.44,0,1.5,.115,2.02,0xeee6ce)
  box(-.704,2.637,0,4.18,.162,2.197,0xa2b0b6)
  for(const s of [-1,1]){
   box(-.643,1.44,s*.956,3.86,.406,.146,0x3375a2)
   for(let i=0;i<4;i++)box(-2.51+1.222*i,2.086,s*.984,.072,1.081,.072,0xadb3b0)
   box(2.68,.884,s*.77,.08,.269,.369,0xffb76b,2)
   for(const x of [-1.72,1.8])bar([x,.43,.837*s],[x,.43,1.097*s],.84,0x222125)
  }
 })
 prototypeModel('rider',(box,bar)=>{
  box(0,.658,0,1.57,.61,.395,0x37434f)
  box(.478,.858,0,.211,.53,.382,0x83939a)
  box(-.163,1.192,0,.457,.756,.458,0xae8757)
  box(-.096,1.751,0,.367,.385,.357,0x252830)
  for(const s of [-1,1])bar([.584*s,.291,-.067],[.584*s,.291,.067],.58,0x262222)
 })
 const midRange=['commuter','rider'].map(key=>{
  const m=new T.InstancedMesh(streetAssets[key].g,nearShader,capacity)
  m.setColorAt(0,new T.Color(1,1,1))
  m.instanceColor.array.fill(1)
  m.count=0;m.frustumCulled=false
  scene.add(m)
  return m
 })
 function smallVehicle(model,matrix){
  const m=midRange[model-1]
  m.setMatrixAt(m.count++,matrix)
  m.instanceMatrix.needsUpdate=true
 }
 const minibuses=[bus]
 for(let j=1;j<14;j++){
  const o=bus.clone()
  scene.add(o);minibuses.push(o)
 }
 const rider=workshop()
 rider.solid(stock.bead,-.14,1.17,0,.46,.84,.42,0xd9c6a2)
 rider.solid(stock.bead,-.092,1.726,0,.353,.39,.366,0x253239,2)
 rider.block(.057,1.729,0,.092,.12,.273,0x517079,3)
 for(let s of [-1,1]){
  rider.bar([-.083,1.39,s*.138],[.383,1.079,s*.274],.117,0xc2a577,0)
  rider.bar([-.118,.916,s*.128],[.225,.736,s*.212],.153,0x253441,0)
  rider.bar([.225,.736,s*.212],[.142,.416,s*.221],.144,0x253441,0)
 }
 const riderGeo=rider.finish()
 const bikes=Array.from({length:28},(_,i)=>{
  const o=new T.InstancedMesh(streetAssets['scooter'+i%3].g,nearShader,1)
  o.setMatrixAt(0,new T.Matrix4().makeScale(.001,.001,.001));o.setColorAt(0,new T.Color(1,1,1))
  const driver=mesh(riderGeo,detailFinish)
  driver.scale.setScalar(.001);driver.layers.enable(2)
  scene.add(o)
  o.layers.enable(2)
  return {o,driver}
 })
 const pool=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shader(`
 varying vec2 st;
 varying float tail;
 void main(){
  float s=st.x;
  float width=.123+s*.376;
  float lampOffset=.134*(1.-smoothstep(.05,.98,s));
  float u=abs(st.y-.5);
  float cone=exp(-2.61*pow(abs(u-lampOffset)/width,2.));
  float radial=1.-smoothstep(.33,.5,u);
  float fall=smoothstep(.045,.23,s)*(1.-smoothstep(.24,1.,s));
  float fleck=noise(p.xz*13900.)-.5;
  float rock=texture(surfaces,vec3(p.xz*131.,2.)).g-.384;
  float grit=clamp(1.+fleck*.64+rock*1.86,.43,1.5);
  vec2 local=(p.xz-blockOrigin)*vec2(1.,-1.)/blockSpan+.5;
  vec3 marks=texture2D(blockMap,local).rgb;
  float brightness=(.58+marks.g)*(.95+.19*wetness);
  float rear=exp(-2.5*pow(abs(u-.196)/(.107+s*.161),2.));
  float tint=night*radial*fall*brightness*grit;
  vec3 bulb=mix(vec3(1.,.817,.557),vec3(1.,.092,.028),tail);
  gl_FragColor=vec4(bulb,tint*mix(cone*.421,rear*(.061+.257*wetness),tail));
 }`,`
 varying vec2 st;
 varying float tail;
 void main(){
  tail=1.-step(.005,length(instanceMatrix[0].xyz));
  st=uv;
  p=(instanceMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`),640)
 scene.add(pool)
 pool.material.transparent=true
 pool.material.depthWrite=false
 pool.material.blending=T.CustomBlending
 pool.material.blendSrc=T.SrcAlphaFactor
 pool.material.blendDst=T.OneFactor
 pool.material.blendSrcAlpha=T.ZeroFactor
 pool.material.blendDstAlpha=T.OneFactor
 pool.frustumCulled=false
 let nav=0,scooters=0,light=0
 const lamp=new T.Object3D()
 function reset(){
  nav=0;scooters=0;light=0
  for(const m of midRange)m.count=0
  for(const o of minibuses)o.visible=false
  for(const {o,driver} of bikes)o.visible=driver.visible=false
  pool.count=0
 }
 function vehicle(model,X,Y,Z,angle,pitch,dist,length){
  if(dist<.62&&uniforms.night.value>.03&&light<639){
   const offset=model===2?.00335:.00363+length*.0005
   const u=X+Math.cos(angle)*offset,v=Z+Math.sin(angle)*offset
   lamp.position.set(u,ground(u,v)+.000184,v)
   lamp.rotation.set(0,-angle,pitch,'YXZ')
   lamp.scale.set(.008,1,model===2?.0023:.0044)
   lamp.updateMatrix()
   pool.setMatrixAt(light++,lamp.matrix)
   if(model!==2&&dist<.44){
    const behind=.00126+length*.0005
    const a=X-Math.cos(angle)*behind,b=Z-Math.sin(angle)*behind
    lamp.position.set(a,ground(a,b)+.000128,b)
    lamp.rotation.set(0,Math.PI-angle,-pitch,'YXZ')
    lamp.scale.set(.00319,1,.00341)
    lamp.updateMatrix()
    pool.setMatrixAt(light++,lamp.matrix)
   }
   pool.count=light
   pool.instanceMatrix.needsUpdate=true
  }
  if(dist<.44&&model===1&&nav<(dist<.12?minibuses.length:dist<.25?8:4)){
   const o=minibuses[nav++]
   o.position.set(X,Y+.000053,Z);o.rotation.set(-pitch,Math.PI/2-angle,0,'YXZ')
   o.visible=true
   return true
  }
  if(dist<.39&&model===2&&scooters<(dist<.12?bikes.length:dist<.25?17:9)){
   const {o,driver}=bikes[scooters++]
   driver.position.set(X,Y+.000042,Z);driver.rotation.set(0,-angle,pitch,'YXZ')
   driver.updateMatrix();o.setMatrixAt(0,driver.matrix);o.instanceMatrix.needsUpdate=true;o.frustumCulled=false
   o.visible=driver.visible=true
   return true
  }
  return false
 }
 return {reset,vehicle,smallVehicle}
}
const transit=serviceVehicles()
