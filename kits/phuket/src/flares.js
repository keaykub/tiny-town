const signals=(()=>{
 const geo=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(3*640),3)
 const colors=new T.BufferAttribute(new Float32Array(3*640),3)
 geo.setAttribute('position',positions)
 geo.setAttribute('status',colors)
 const material=shader(`
 varying vec3 hue;
 void main(){
  float r=length(gl_PointCoord*2.-1.);
  if(r>1.)discard;
  gl_FragColor=vec4(hue,(1.-smoothstep(.48,1.,r))*smoothstep(.17,.34,focusDistance));
 }`,`
 attribute vec3 status;
 varying vec3 hue;
 void main(){
  hue=status;p=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=(status.g<.4?5.8:3.6)*clamp(scale/1400.,.88,2.);
 }`)
 material.transparent=true
 material.depthWrite=material.depthTest=false
 const layer=new T.Points(geo,material)
 layer.visible=layer.frustumCulled=false
 layer.renderOrder=100
 layer.update=d=>{
  layer.visible=d>.17&&d<1.42&&outbreak.shot!=='ruins'
  if(!layer.visible)return
  let n=0
  for(const p of outbreak.agents){
   if(p.safe)continue
   positions.setXYZ(n,p.x,ground(p.x,p.z)+.002,p.z)
   if(p.zed)colors.setXYZ(n,1,.19,.09)
   else if(p.incubation)colors.setXYZ(n,1,.52,.12)
   else colors.setXYZ(n,1,.89,.67)
   n++
  }
  positions.needsUpdate=colors.needsUpdate=true
  geo.setDrawRange(0,n)
 }
 scene.add(layer)
 return layer
})()
