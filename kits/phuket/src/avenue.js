const avenueTrees=new Set(['palm','rainTree','tamarind','flowers'])
const avenueMaterial=shader(`
varying float shapeId;
varying float brightness;
void main(){
 vec4 leaf=leaves(gl_PointCoord,shapeId);
 if(leaf.a<.49)discard;
 vec3 c=leaf.rgb*brightness*vec3(.88,.68,.61);
 gl_FragColor=vec4(grade(shadeColor(c,shadeAt(p)*.73)),1.);
}`,`
attribute vec3 treeInfo;
varying float shapeId;
varying float brightness;
void main(){
 p=position;
 shapeId=treeInfo.y;
 brightness=treeInfo.z;
 p.xz+=gustAt(position.xz)*treeInfo.x*.027;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=clamp(treeInfo.x*scale/max(.001,gl_Position.w),1.,166.);
}`)
function treeSprites(key,model){
 const palm=key==='palm'
 for(const a of model.transforms){
  const e=a[0].elements
  const dist=Math.hypot(e[12]-lampAtlas.center.x,e[14]-lampAtlas.center.y)
  const r=Math.abs(Math.sin(e[12]*5732+e[14]*8437))
  a[2]=dist*(.84+.25*r)
 }
 model.transforms.sort((a,b)=>a[2]-b[2])
 if(!model.crowns){
  model.crowns=new T.Points(new T.BufferGeometry(),avenueMaterial)
  streetGroup.add(model.crowns)
 }
 const pos=[],info=[]
 for(const [m,c] of model.transforms){
  const e=m.elements,h=e[5],index=Math.abs(Math.sin(e[12]*421+e[14]*716))*.999
  pos.push(e[12],e[13]+h*(palm?8.16:6.22),e[14])
  info.push(h*(palm?7.64:key==='tamarind'?9.38:11.88),index,c*1.03)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('treeInfo',new T.Float32BufferAttribute(info,3))
 model.crowns.geometry.dispose()
 model.crowns.geometry=g
}
function treeDistance(d){
 for(let i=0;i<3;i++){
  const shrub=streetAssets['bed'+i]
  shrub.mesh.visible=shrub.mesh.count>0&&d<1.07+.21*i
 }
 for(const key of avenueTrees){
  const model=streetAssets[key],list=model.transforms
  if(!model.crowns)continue
  let n=0
  const limit=key==='palm'?131:97
  const radius=(key==='palm'?.213:.161)*(1-T.MathUtils.smoothstep(d,.37,1.42))
  while(n<list.length&&list[n][2]<radius&&n<limit)n++
  if(model.mesh.count!==n)countdown=1
  model.mesh.count=n
  model.mesh.visible=n>0
  model.crowns.visible=list.length>n
  model.crowns.geometry.setDrawRange(n,list.length-n)
 }
}
