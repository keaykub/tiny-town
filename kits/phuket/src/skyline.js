const skylineMaterial=shader(`
varying vec3 paint;
varying float high;
void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float top=smoothstep(.6,.92,abs(n.y));
 float light=max(0.,dot(n,lightVector));
 vec3 wall=mix(vec3(.359,.366,.354),vec3(.584,.56,.495),high);
 vec3 c=mix(wall,paint,top)*(.641+.43*light);
 vec3 windows=vec3(1.,.601,.243)*night*high*.175*(1.-top);
 gl_FragColor=vec4(grade(c)+powerAt(p.xz)*windows,1.);
}`,`
attribute vec3 hue;
attribute float level;
varying vec3 paint;
varying float high;
void main(){
 p=position;paint=hue;high=level;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
skylineMaterial.side=T.DoubleSide
function skyline(cell){
 const pos=[],tints=[],level=[],ix=[],walls=[]
 for(const id of cell.ids){
  const n=raw[id]&255,floors=raw[id]>>8
  const x=raw[id+1]*.001,z=raw[id+2]*.001
  if(n<3||apron(x,z,.036)||onSummit(x,z)<.135)continue
  let base=100,high=0
  for(let j=0;j<n;j++){
   const y=ground(raw[id+1+j*2]*.001,raw[id+2+j*2]*.001)
   base=Math.min(base,y);high=Math.max(high,y)
  }
  if(base<.005||high-base>.061)continue
  const seedB=(id*1664525+1013904223)>>>0
  const rgb=roofs[(seedB>>>6)%roofs.length]
  const top=high+floors*.00375+.00083+(floors<4?.00145:0)
  const offset=pos.length/3
  const points=n>4?[]:null
  for(let j=0;j<n;j++){
   const u=raw[id+1+j*2]*.001,v=raw[id+2+j*2]*.001
   if(points)points.push(new T.Vector2(u,v))
   pos.push(u,base-.002,v,u,top,v)
   for(let k=0;k<2;k++)tints.push(rgb>>16,rgb>>8&255,rgb&255)
   level.push(0,255)
   const a=offset+2*j,b=offset+2*((j+1)%n)
   walls.push(a,b,a+1,a+1,b,b+1)
  }
  const start=offset+1
  if(points){
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(points,[]))ix.push(start+a*2,start+b*2,start+c*2)
  }else{
   ix.push(start,start+2,start+4)
   if(n===4)ix.push(start,start+4,start+6)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('hue',new T.Uint8BufferAttribute(tints,3,true))
 g.setAttribute('level',new T.Uint8BufferAttribute(level,1,true))
 g.userData.roofCount=ix.length
 g.setIndex(ix.concat(walls))
 g.computeBoundingSphere()
 return mesh(g,skylineMaterial)
}
let islandRoofs
function overviewRoofs(){
 let count=0,length=0
 for(const cell of cells.values()){
  if(!cell.horizon)cell.horizon=skyline(cell)
  const g=cell.horizon.geometry
  count+=g.attributes.position.count/2
  length+=g.userData.roofCount
 }
 const pos=new Float32Array(count*3),tint=new Uint8Array(count*3),index=new Uint32Array(length)
 let start=0,k=0
 for(const cell of cells.values()){
  const g=cell.horizon.geometry
  for(let j=0;j<g.userData.roofCount;j++)index[k++]=start+(g.index.array[j]>>1)
  const p=g.attributes.position.array,c=g.attributes.hue.array
  for(let j=3;j<p.length;j+=6){
   const i=start++*3
   pos[i]=p[j];pos[i+1]=p[j+1];pos[i+2]=p[j+2]
   tint[i]=c[j];tint[i+1]=c[j+1];tint[i+2]=c[j+2]
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('hue',new T.BufferAttribute(tint,3,true))
 g.setAttribute('level',new T.BufferAttribute(new Uint8Array(count).fill(255),1,true))
 g.setIndex(new T.BufferAttribute(index,1))
 return mesh(g,skylineMaterial)
}
function focusCity(x,z,d){
 const overview=d>=35
 if(overview&&!islandRoofs)islandRoofs=overviewRoofs()
 if(islandRoofs)islandRoofs.visible=overview
 const nearby=[],missing=[]
 const width=Math.max(1,camera.aspect)
 const radius=Math.min(66,Math.max(2.8,d*(1.69+.3*width)+1.6))
 for(const cell of cells.values()){
  const dist=Math.hypot(x-cell.x,z-cell.z)
  const limit=6.65+Math.sin(cell.x*8.3+cell.z*13.1)*.7
  const want=dist<limit&&d<12.8+limit
  const visible=!overview&&dist<radius
  if(cell.obj){
   cell.obj.visible=want&&visible
   if(!pan.moving&&dist>8.75){
    scene.remove(cell.obj)
    cell.obj.geometry.dispose()
    cell.obj=null
   }
  }
  if(!pan.moving&&want&&!cell.obj)nearby.push([dist,cell])
  const coarse=visible&&!cell.obj?.visible
  if(coarse&&!cell.horizon){
   if(pan.moving)missing.push([dist,cell])
   else cell.horizon=skyline(cell)
  }
  if(cell.horizon){
   cell.horizon.visible=coarse
   if(coarse){
    const g=cell.horizon.geometry
    const fraction=1-T.MathUtils.smoothstep(d,22,35)
    g.setDrawRange(0,g.userData.roofCount+6*Math.round((g.index.count-g.userData.roofCount)*fraction/6))
   }
  }
 }
 if(missing.length){
  missing.sort((a,b)=>a[0]-b[0])
  const until=performance.now()+2
  for(const [,cell] of missing){
   cell.horizon=skyline(cell)
   if(performance.now()>=until)break
  }
 }
 nearby.sort((a,b)=>a[0]-b[0])
 let budget=performance.now()-pan.last<950?1:d<1?2:4
 for(const [dist,cell] of nearby){
  if(budget<=0||dist>radius+.91)break
  cell.obj=district(cell)
  cell.obj.visible=dist<radius
  if(cell.horizon)cell.horizon.visible=false
  budget--
 }
}
