const streetGroup=new T.Group()
scene.add(streetGroup)
const nearShader=shader(`
varying vec3 dye;
varying vec3 normalW;
varying float mode;
varying vec2 leafUV;
void main(){
 vec3 N=normalize(normalW);
 float fall=max(0.,dot(N,lightVector));
 float micro=noise(p.xz*3800.+p.y*1900.);
 vec3 c=dye*(vec3(.48,.55,.63)+fall*vec3(.76,.62,.43))*(.89+micro*.2);
 if(mode>9.5){
  vec4 spray=leaves(leafUV,(mode-9.5)/16.);
  if(spray.a<.41)discard;
  float lightness=.52+.59*abs(dot(N,lightVector))+.19*micro;
  c=(dye*(.29+1.16*spray.g)+spray.rgb*.198)*lightness;
  c+=vec3(.075,.071,.009)*smoothstep(.51,.86,spray.g)*lightness;
 }else if(mode>.5&&mode<1.5){
  float branches=noise(p.xz*1830.+p.y*1360.);
  float fleck=noise(p.xz*5830.-p.y*3390.);
  float leaf=clamp(.18+branches*.38+micro*.86+fleck*.47,0.,1.7);
  c=mix(c,dye*vec3(.77,.84,.65),.34)*leaf;
  c*=.79+.13*abs(N.y)+.24*max(0.,dot(-N,lightVector));
  c+=vec3(.17,.16,.047)*smoothstep(.57,.93,micro)*fall;
 }
 c=shadeColor(c,shadeAt(p));
 vec3 glow=vec3(0.);
 if(mode>1.5&&mode<2.5)glow=dye*night*2.3;
 if(mode>8.5&&mode<9.5){
  vec2 lightUV=lampUV(p.xz);
  float bulb=texture2D(lampMap,lightUV).r;
  float fleck=texture(surfaces,vec3(p.xz*241.,2.)).g-.384;
  float slab=.96+fleck*.81+(noise(p.xz*16440.)-.5)*.132;
  c*=slab*(1.-wetness*.225);
  glow=night*bulb*slab*(.24+.31*dye.r)*vec3(1.19,.688,.312);
 }else if(mode>2.5&&mode<8.5){
  float k=mod(t+floor((mode-3.)/3.)*9.,18.);
  float id=mod(mode-3.,3.);
  float on=id<.5?step(9.,k):id<1.5?step(7.5,k)*(1.-step(9.,k)):1.-step(7.5,k);
  c*=.13;glow=dye*on*1.36;
 }
 gl_FragColor=vec4(grade(c)+powerAt(p.xz)*glow,1.);
}`,`
attribute vec3 paint;
attribute float kind;
varying vec3 dye;varying vec3 normalW;varying float mode;
varying vec2 leafUV;
void main(){
 vec3 local=position;
 p=(instanceMatrix*vec4(local,1.)).xyz;
 leafUV=uv;
 if(kind>.5&&kind<1.5||kind>9.5){
  vec2 bend=gustAt(instanceMatrix[3].xz);
  float leverage=length(instanceMatrix[1].xyz)*max(local.y-.28,0.);
  float tip=length(local.xz-vec2(.5,.3));
  float flutter=sin(dot(p.xz,vec2(724.,1031.))+t*5.3+local.y*.53);
  p.xz+=bend*leverage*(.087+.017*tip+.016*flutter);
  p.y+=windPower*leverage*tip*(.014*flutter-.008);
 }
 normalW=normalize(mat3(instanceMatrix)*(normal/max(vec3(.0000001),vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))));
 dye=paint*instanceColor;
 mode=kind;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
nearShader.side=T.DoubleSide
const unitBox=new T.BoxGeometry(1,1,1).toNonIndexed(),unitPost=new T.CylinderGeometry(.5,.5,1,7).toNonIndexed()
const streetAssets={}
function prototypeModel(key,design){
 const XYZ=[],colors=[],modes=[]
 const v=new T.Vector3()
 function paint(hex,mode=0){
  colors.push(hex>>16,(hex>>8)&255,hex&255)
  modes.push(mode)
 }
 function tri(a,b,c,color,mode=0){
  XYZ.push(...a,...b,...c)
  paint(color,mode);paint(color,mode);paint(color,mode)
 }
 function draw(g,x,y,z,w,h,l,col,mode=0,rot=new T.Quaternion()){
  const positions=g.attributes.position
  for(let j=0;j<positions.count;j++){
   v.fromBufferAttribute(positions,j)
   v.set(v.x*w,v.y*h,v.z*l).applyQuaternion(rot)
   XYZ.push(v.x+x,v.y+y,v.z+z)
   paint(col,mode)
  }
 }
 function bar(a,b,w,color,mode=0){
  const delta=new T.Vector3(...b).sub(new T.Vector3(...a))
  const h=delta.length()
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
  draw(unitPost,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,w,color,mode,q)
 }
 const textureCoords=[]
 function spray(a,b,c,d,color,variant){
  const i=XYZ.length/3
  tri(a,b,c,color,10+variant);tri(a,c,d,color,10+variant)
  textureCoords.push(i)
 }
 design((...args)=>draw(unitBox,...args),bar,tri,draw,spray)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(XYZ,3))
 g.setAttribute('paint',new T.Uint8BufferAttribute(colors,3,true))
 g.setAttribute('kind',new T.Float32BufferAttribute(modes,1))
 if(textureCoords.length){
  const coords=new Float32Array(2*modes.length)
  for(const i of textureCoords)coords.set([0,0,1,0,1,1,0,0,1,1,0,1],i*2)
  g.setAttribute('uv',new T.BufferAttribute(coords,2))
 }
 g.computeVertexNormals()
 streetAssets[key]={g,transforms:[],mesh:null}
}
const streetPose=new T.Object3D()
function place(key,x,y,z,heading=0,w=1,h=w,l=w,brightness=1){
 const list=streetAssets[key].next
 streetPose.position.set(x,y,z)
 streetPose.rotation.set(0,-heading,0)
 streetPose.scale.set(w*.001,h*.001,l*.001)
 streetPose.updateMatrix()
 list.push([streetPose.matrix.clone(),brightness])
}
@avenue.js
function showStreets(){
 for(const [key,model] of Object.entries(streetAssets)){
  if(avenueTrees.has(key))treeSprites(key,model)
  const n=model.transforms.length
  if(!model.mesh||model.mesh.instanceMatrix.count<n){
   if(model.mesh){streetGroup.remove(model.mesh);model.mesh.dispose()}
   const o=new T.InstancedMesh(model.g,nearShader,Math.ceil(n*1.3)+4)
   o.layers.enable(2)
   model.mesh=o
   streetGroup.add(o)
  }
  const o=model.mesh
  o.count=n;o.visible=n>0
  for(let j=0;j<n;j++){
   const [matrix,c]=model.transforms[j]
   o.setMatrixAt(j,matrix)
   o.setColorAt(j,new T.Color(c,c,c))
  }
  o.instanceMatrix.needsUpdate=true
  if(o.instanceColor)o.instanceColor.needsUpdate=true
  o.computeBoundingSphere()
 }
 countdown=1
}
function localRandom(seed){
 let n=seed|0
 return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
}
@arboretum.js
@undergrowth.js
@fixtures.js
@shopfronts.js
const occupancy=document.createElement('canvas')
occupancy.width=occupancy.height=2048
const zoning=occupancy.getContext('2d',{willReadFrequently:true})
function* streetscape(X,Z,span,{local,junction}){
 for(const model of Object.values(streetAssets))model.next=[]
 const radius=Math.min(.48,span*.485),density=1024/radius
 const grass=lampAtlas.pen
 zoning.resetTransform()
 zoning.clearRect(0,0,2048,2048)
 zoning.setTransform(density,0,0,density,1024-X*density,1024-Z*density)
 zoning.lineCap='round';zoning.lineJoin='round'
 zoning.fillStyle='#ff0000'
 for(const cell of cells.values()){
  if(Math.abs(cell.x-X)>radius+.75||Math.abs(cell.z-Z)>radius+.75)continue
  for(const i of cell.ids){
   const n=raw[i]&255
   if(Math.abs(raw[i+1]/1000-X)>radius+.09||Math.abs(raw[i+2]/1000-Z)>radius+.09)continue
   zoning.beginPath()
   for(let j=0;j<n;j++)zoning.lineTo(raw[i+1+2*j]/1000,raw[i+2+2*j]/1000)
   zoning.closePath();zoning.fill()
  }
 }
 for(const w of local)strokeRoad(zoning,w,0,'#00ff00',w.width+.00024)
 yield
 const occupied=zoning.getImageData(0,0,2048,2048).data
 function free(x,z,shorePalm=false){
  if(Math.abs(z-chalong.z)<.012&&x>accessEdge(z-chalong.z)-.001&&x<-.76)return false
  const i=Math.floor(1024+(x-X)*density),j=Math.floor(1024+(z-Z)*density)
  if(!shorePalm&&onBeach(x,z)||apron(x,z,.026)||onSummit(x,z)<.104||i<2||j<2||i>=2046||j>=2046||ground(x,z)<(shorePalm?.008:.018))return false

  return occupied[(i+2048*j)*4+3]<96
 }
 const cap=5100
 let total=0
 const used=new Set()
 function tree(x,z,h,palm=false,shorePalm=false){
  if(outbreak.active){
   for(const zone of outbreak.zones){
    if(Math.abs(zone.x-x)>.102||Math.abs(zone.z-z)>.102)continue
    for(const arm of zone.arms){
     for(let k=1;k<arm.track.length&&arm.track[k-1][2]<.1;k++){
      const [u,v,s]=arm.track[k-1],[a,b,t]=arm.track[k]
      const weight=clamp(((x-u)*(a-u)+(z-v)*(b-v))/((t-s)**2||1),0,1)
      if(Math.hypot(u+(a-u)*weight-x,v+(b-v)*weight-z)<arm.width*.54+.005+h*.00022)return
     }
    }
   }
  }
  const key=Math.round(x*237)*100000+Math.round(z*237)
  if(!free(x,z,shorePalm)||used.has(key)||total>=cap||shelterSpace(x,z))return
  used.add(key)
  const rand=localRandom(Math.imul(Math.round(x*100000),129593)+Math.imul(Math.round(z*100000),7819))
  const scale=h*.113
  const u=(.5+(x-X)/span)*lampAtlas.size,v=(.5+(z-Z)/span)*lampAtlas.size
  const r=(palm?.0034:.0053)*scale*lampAtlas.size/span
  const root=grass.createRadialGradient(u,v,0,u,v,r)
  root.addColorStop(0,'#00ffd8')
  root.addColorStop(.35,'#00ae29')
  root.addColorStop(1,'rgba(0,100,0,0)')
  grass.fillStyle=root
  grass.fillRect(u-r,v-r,2*r,2*r)
  place(palm?'palm':rand()<.15?'flowers':rand()<.49?'tamarind':'rainTree',x,ground(x,z)-.00027,z,rand()*6.28,scale,scale,scale,.75+rand()*.38)
  undergrowth(x,z,scale,free,rand)
  total++
 }
 yield* furnish(local,junction,X,Z,radius,span,free,tree)
 for(const [x,z,angle,k] of beachGuests){
  if(Math.abs(x-X)<radius&&Math.abs(z-Z)<radius)place('person'+(k%3),x,ground(x,z)+.00004,z,angle,.98)
 }
 const candidates=[]
 const spacing=.006


 for(let j=Math.floor((X-radius)/spacing);j*spacing<X+radius;j++){
  yield
  for(let k=Math.floor((Z-radius)/spacing);k*spacing<Z+radius;k++){
   const sample=localRandom(Math.imul(j,489917)+Math.imul(k,13381931))
   const x=(j+sample())*spacing,z=(k+sample())*spacing
   const i=fieldAt(x,z)
   if(palmBelt(x,z)){
    const cluster=Math.sin(x*63+z*48)+.48*Math.sin(z*71-x*36)
    if(sample()<.16+.16*cluster)tree(x,z,8.1+sample()*6.7,true,true)
    continue
   }
   if(data[i]<130||!free(x,z))continue
   const forest=data[i+2]/255
   const dist=Math.hypot(x-X,z-Z)
   if(dist>.248&&sample()<.55)continue
   const strand=Math.abs(x+5.52)<.7&&Math.abs(z-8.6)<.85
   if(forest<.2&&sample()<(strand?.58:.75))continue
   if(Math.abs(ground(x+.003,z)-ground(x-.003,z))>.008)continue
   candidates.push([dist*(.48+sample()),x,z,4.1+sample()*5+forest*5,sample()<(strand?.65:.19)])
  }
 }
 candidates.sort((a,b)=>a[0]-b[0])
 let count=0
 for(const [,x,z,h,palm] of candidates){
  if(!(++count%80))yield
  if(total>=cap)break
  tree(x,z,h,palm)
 }
 yield
 signs(junction,X,Z,free,span)
 grass.globalCompositeOperation='source-over'
 for(const model of Object.values(streetAssets)){
  model.transforms=model.next
  model.next=null
 }
 streetLights.length=0
 streetLights.push(...nextLights)
 lampAtlas.center.copy(nextOrigin)
 lampAtlas.map.needsUpdate=true
 showStreets()
}
function animateStreets(t,d){
 if(d<.52&&Math.floor(t*5)!==Math.floor((t-.017)*5))countdown=1
}
