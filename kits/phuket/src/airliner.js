const airport=group(stripCenter.x,fieldLevel,stripCenter.y)
airport.rotation.y=stripYaw
const runwayMarkings=document.createElement('canvas')
runwayMarkings.width=4096
runwayMarkings.height=128
const marking=runwayMarkings.getContext('2d')
marking.fillStyle='#fff'
for(const side of [-1,1]){
 marking.save()
 marking.translate(2048,64)
 if(side===1)marking.rotate(Math.PI)
 for(let j=-5;j<=5;j++)if(j!==0)marking.fillRect(-2010,j*9-3,62,6)
 marking.fillRect(-2048,-57,2048,2)
 marking.fillRect(-2048,55,2048,2)
 for(let x=-1800;x<0;x+=100)marking.fillRect(x,-1.2,51,2.4)
 for(let s of [-1,1]){
  marking.fillRect(-1570,32*s-6,83,12)
  for(let k=0;k<6;k++)if(k!==1)for(let i=0;i<3-Math.floor(k/2);i++)marking.fillRect(-1770+k*205,(29+i*7)*s-1.7,36,3.4)
 }
 marking.translate(-1884,0);marking.rotate(Math.PI/2)
 marking.font='bold 47px Arial';marking.textAlign='center'
 marking.fillText(side<0?'09':'27',0,15)
 marking.restore()
}
uniforms.runwayPaint={value:new T.CanvasTexture(runwayMarkings)}
uniforms.runwayPaint.value.anisotropy=8
const stripMat=shader(`
uniform sampler2D runwayPaint;
varying vec2 st;
void main(){
 vec3 road=scan(p.xz*31.,2.)*.62;
 float rubber=(1.-smoothstep(.02,.15,abs(st.y-.5)))*(1.-smoothstep(.12,.26,min(st.x,1.-st.x)));
 float lanes=sin(st.y*129.3)*.021;
 road*=(.98+lanes-.31*rubber)*(1.-wetness*.32);
 road+=wetness*vec3(.152,.197,.248)*pow(1.-abs(normalize(cameraPosition-p).y),2.);
 float paint=texture2D(runwayPaint,st).a;
 road=mix(road,vec3(.88,.86,.79),paint*.87);
 gl_FragColor=vec4(grade(shadeColor(road,shadeAt(p))),1.);
}`,`varying vec2 st;void main(){st=uv;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)
mesh(new T.PlaneGeometry(stripHalf*2,.054).rotateX(-Math.PI/2),stripMat,airport)
const runwayLights=new T.InstancedMesh(new T.SphereGeometry(.00034,8,5),new T.MeshBasicMaterial({color:0xfff1be}),150)
for(let i=0;i<150;i++)runwayLights.setMatrixAt(i,new T.Matrix4().makeTranslation((Math.floor(i/2)-37)*(stripHalf-.014)/37,.00024,i%2?.027:-.027))
airport.add(runwayLights)
const glowAtlas=document.createElement('canvas')
glowAtlas.width=glowAtlas.height=64
const glowCtx=glowAtlas.getContext('2d'),falloff=glowCtx.createRadialGradient(32,32,0,32,32,32)
for(const [a,k] of [[0,1],[.17,.93],[.38,.28],[1,0]])falloff.addColorStop(a,'rgba(255,255,255,'+k+')')
glowCtx.fillStyle=falloff;glowCtx.fillRect(0,0,64,64)
const edgeLights=new T.InstancedMesh(new T.SphereGeometry(.00041,7,5),new T.MeshBasicMaterial(),94)
let lampCount=0
function stripLamp(x,z,color){
 edgeLights.setMatrixAt(lampCount,new T.Matrix4().makeTranslation(x,.00024,z))
 edgeLights.setColorAt(lampCount++,new T.Color(color))
}
for(const s of [-1,1]){
 for(let j=-6;j<=6;j++)stripLamp(s*(stripHalf-.002),j*.004,0x49ffaa)
 for(let i=0;i<4;i++)stripLamp(s*(stripHalf-.26),s*(.038+i*.006),i<2?0xff3721:0xffefd6)
 for(let j=1;j<25;j++)stripLamp(s*(stripHalf-.04)*j/25,0,0xfff7dd)
}
edgeLights.count=lampCount
airport.add(edgeLights)
const lampPoints=new T.BufferGeometry(),beads=[],lampTint=[]
for(const series of [runwayLights,edgeLights]){
 const mat=new T.Matrix4(),c=new T.Color(0xffedc4)
 for(let i=0;i<series.count;i++){
  series.getMatrixAt(i,mat)
  if(series.instanceColor)series.getColorAt(i,c)
  beads.push(mat.elements[12],.00061,mat.elements[14])
  lampTint.push(c.r,c.g,c.b)
 }
}
lampPoints.setAttribute('position',new T.Float32BufferAttribute(beads,3))
lampPoints.setAttribute('color',new T.Float32BufferAttribute(lampTint,3))
const lineGlow=new T.PointsMaterial({map:new T.CanvasTexture(glowAtlas),vertexColors:true,transparent:true,depthWrite:false,sizeAttenuation:false,blending:T.AdditiveBlending})
airport.add(new T.Points(lampPoints,lineGlow))
const jet=group(0,0,0)
jet.scale.setScalar(.00152)
const pearl=0xf5f4ef,navy=0x07384c,turquoise=0x05888d,brass=0xe1a43e,windowBlue=0x112a39,rubber=0x171b1f,alloy=0xa6b2b7
const fanRows=[],navLights=[]
const labelCanvas=document.createElement('canvas')
labelCanvas.width=1024;labelCanvas.height=128
const labelCtx=labelCanvas.getContext('2d')
labelCtx.font='italic 700 100px Georgia'
labelCtx.fillStyle='#093c55'
labelCtx.textAlign='center'
labelCtx.fillText('A N D A M A N',512,104)
const livery=new T.CanvasTexture(labelCanvas)
livery.anisotropy=8
function shell(parent,stations,color){
 const geo=new T.BufferGeometry(),xyz=[],faces=[]
 const n=48
 for(let j=0;j<stations.length;j++){
  const [x,r,y=0,vertical=1]=stations[j]
  for(let k=0;k<n;k++){
   const th=k*2*Math.PI/n
   xyz.push(x,y+vertical*r*Math.cos(th),r*Math.sin(th))
   if(j){
    const a=(j-1)*n+k,b=(j-1)*n+(k+1)%n
    faces.push(a,b,a+n,b,b+n,a+n)
   }
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(faces)
 geo.computeVertexNormals()
 const o=part(parent,geo,color,0,0,0)
 o.material.side=T.DoubleSide;o.material.roughness=.36
 return o
}
function panel(parent,points,depth,paint){
 const geom=new T.BufferGeometry()
 const vertices=[],indices=[],n=points.length
 for(let face of [-1,1])for(const a of points)vertices.push(a[0]+face*depth[0],a[1]+face*depth[1],a[2]+face*depth[2])
 for(let j=0;j<n;j++){
  const k=(j+1)%n
  if(j>0&&j<n-1)indices.push(0,j,j+1,n,n+j+1,n+j)
  indices.push(j,k,j+n,k,k+n,j+n)
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setIndex(indices)
 const flat=geom.toNonIndexed()
 flat.computeVertexNormals()
 const o=part(parent,flat,paint,0,0,0)
 o.material.side=T.DoubleSide
 return o
}
shell(jet,[[-18.8,.06,1.11],[-18.3,.34,1.05],[-16.3,.87,.79],[-14,1.35,.45],[-11.6,1.79,.16],[-9,1.98,0],[12.45,1.98,0],[13.6,1.93,-.03],[14.8,1.82,-.12],[15.8,1.63,-.28],[16.9,1.31,-.54],[17.45,.97,-.66],[17.91,.52,-.73],[18.06,.04,-.76],[18.06,0,-.76]],pearl)
shell(jet,[[-18.85,0,1.11],[-18.3,.36,1.05],[-16.3,.9,.79],[-14,1.38,.45],[-11.6,1.825,.16],[-10.9,1.88,.12]],navy)
panel(jet,[[-17.9,1,0],[-18.6,7.94,0],[-16.9,7.94,0],[-12.9,3.02,0],[-9.9,1.5,0]],[0,0,.115],navy)
for(const sign of [-1,1]){
 const side=(x,y,z)=>[x,y,z*sign]
 panel(jet,[side(-18.36,5.7,.13),side(-16.26,7.12,.13),side(-15.15,5.74,.13),side(-17.8,2.1,.13)],[0,0,.014],turquoise)
 panel(jet,[side(-18.2,4.4,.151),side(-15.1,5.6,.151),side(-14.95,5.37,.151),side(-18.15,3.72,.151)],[0,0,.008],brass)
 panel(jet,[side(-17.9,1.3,.38),side(-18.88,1.8,6.14),side(-17.59,1.85,6.23),side(-12.85,1.22,.45)],[0,.087,0],0xc2cace)
 panel(jet,[side(3.6,-.66,1.4),side(-4.48,.85,16.9),side(-5.84,.86,16.9),side(-4.45,-.48,6.2),side(-4.94,-.87,1.41)],[0,.118,0],0xd2dbe0)
 panel(jet,[side(3.68,-.58,1.49),side(-4.45,.98,16.9),side(-4.71,.95,16.9),side(3.07,-.56,1.52)],[0,.062,0],alloy)
 panel(jet,[side(-4.44,.79,16.84),side(-5.46,3.05,17.59),side(-6.1,3.04,17.59),side(-5.93,.81,16.84)],[0,0,.047],turquoise)
 for(let j=0;j<4;j++){
  const a=2.1+3.42*j,b=a+3.28
  const flap=(z,d)=>side(-4.36-Math.max(0,z-6)*.14-d,-.98+z*.112-d*.29,z)
  panel(jet,[flap(a,0),flap(b,0),flap(b,.83),flap(a,.83)],[0,.055,0],j%2?0xa6b2b8:0xbfc9cd)
  round(jet,-4.87-.12*Math.max(a-6,0),-.99+a*.109,sign*a,1.1,.135,.128,alloy)
 }
 const navigation=round(jet,-4.59,.95,sign*16.95,.13,.115,.12,sign>0?0x19e496:0xff3434)
 navigation.material.emissive.copy(navigation.material.color)
 navLights.push(navigation)
 const pod=new T.Group()
 pod.position.set(1.89,-1.74,sign*5.63);jet.add(pod)
 panel(pod,[[-2.8,1.46,0],[1.2,1.3,0],[.76,.66,0],[-2.15,.34,0]],[0,0,.13],alloy)
 shell(pod,[[-1.88,.7],[-1.18,1.02],[.6,1.16],[1.27,1.16]],turquoise)
 shell(pod,[[1.27,1.161],[1.43,1.125],[1.51,1.05],[1.46,.973],[1.26,.951]],0xdbe0e0)
 shell(pod,[[-2.43,.48],[-1.44,.86]],0x424c52)
 shell(pod,[[.74,.93],[1.36,.978]],rubber)
 const fan=new T.Group()
 pod.add(fan);fan.position.x=1.16
 const blades=new T.InstancedMesh(new T.BoxGeometry(.08,.72,.1),new T.MeshStandardMaterial({color:0x38404a}),22)
 for(let j=0;j<22;j++){
  const a=j*2*Math.PI/22
  blades.setMatrixAt(j,new T.Matrix4().makeRotationX(a).multiply(new T.Matrix4().makeTranslation(0,.59,0)).multiply(new T.Matrix4().makeRotationY(.65)))
 }
 fan.add(blades)
 round(fan,0,0,0,.31,.26,.26,0xa5acae)
 fanRows.push(fan)
 const lettering=mesh(new T.PlaneGeometry(8.4,.94,32,8),new T.MeshBasicMaterial({map:livery,transparent:true,depthWrite:false}),jet)
 const labelPosition=lettering.geometry.attributes.position
 for(let i=0;i<labelPosition.count;i++){
  const h=1.119+labelPosition.getY(i)
  labelPosition.setXYZ(i,labelPosition.getX(i)*sign+6.2,h,sign*(Math.sqrt(1.98**2-h*h)+.009))
 }
 lettering.material.side=T.DoubleSide
 const band=box(jet,1.68,-.42,sign*1.947,22.75,.14,.055,turquoise)
 box(jet,1.7,-.56,sign*1.91,22.38,.055,.05,brass)
 const windows=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({color:windowBlue,roughness:.17}),37)
 let idx=0
 for(let j=0;j<37;j++){
  const x=-9.7+j*.618
  if(Math.abs(x)<.68)continue
  windows.setMatrixAt(idx++,new T.Matrix4().makeScale(.155,.216,.04).setPosition(x,.35,sign*1.955))
 }
 windows.count=idx;jet.add(windows)
 for(let x of [-8.92,0,12.44]){
  box(jet,x,.07,sign*1.955,.77,1.51,.048,0x93a4a8)
  box(jet,x,.07,sign*1.986,.68,1.43,.024,pearl)
  round(jet,x,.39,sign*2.009,.125,.153,.03,windowBlue)
 }
 panel(jet,[side(14.67,.5,1.72),side(14.9,1.075,1.41),side(15.7,1.008,1.13),side(16.38,.42,1.26)],[.05,.04,.055],windowBlue)
 panel(jet,[side(16.53,.4,1.19),side(15.82,1.02,1.05),side(16.07,1.16,.09),side(16.91,.64,.08)],[.09,.065,.02],windowBlue)
}
const gear=new T.Group()
jet.add(gear)
for(const [x,z,r] of [[-1.86,-3.11,.52],[-1.86,3.11,.52],[13.26,0,.37]]){
 const baseY=-3.89+r
 part(gear,new T.CylinderGeometry(.085,.11,2.42,12),alloy,x,baseY+1.2,z)
 for(let dir of [-1,1]){
  const zz=z+dir*r*.54
  const tire=part(gear,new T.CylinderGeometry(r,r,r*.64,24),rubber,x,baseY,zz)
  tire.rotation.x=Math.PI/2
  part(gear,new T.CylinderGeometry(r*.54,r*.54,r*.71,16),alloy,x,baseY,zz).rotation.x=Math.PI/2
 }
}
const beaconJet=round(jet,1,2.01,0,.12,.084,.12,0xff260c)
beaconJet.material.emissive.set(0xff1800)
function fly(seconds){
 lineGlow.size=clamp(6.4/Math.sqrt(uniforms.focusDistance.value),3,9)
 lineGlow.opacity=Math.max(uniforms.night.value,air.rain*.52)*Math.min(1,4/uniforms.focusDistance.value)
 const shutdown=outbreak.active&&outbreak.time>=13
 if(shutdown)lineGlow.opacity=0
 const local=seconds%46
 const roll=Math.max(0,local-20)
 const along=-stripHalf+.312+.083*(local-20)-.000945*roll*roll
 const distance=Math.max(0,20-local)*.083
 const pitch=.043*(1-T.MathUtils.smoothstep(local,20,23.8))
 const lift=.089*distance*distance/(distance+.028)
 const axle=(3.89*Math.cos(pitch)+1.86*Math.sin(pitch))*jet.scale.x
 jet.position.set(stripCenter.x+stripAxis.x*along,fieldLevel+axle+lift,stripCenter.y+stripAxis.y*along)
 jet.rotation.set(0,stripYaw,pitch,'YXZ')
 for(const f of fanRows)f.rotation.x=seconds*31
 for(const light of navLights)light.material.emissiveIntensity=shutdown?0:1+3*Math.pow(Math.max(0,Math.cos(seconds*5)),24)
 beaconJet.material.emissiveIntensity=shutdown?0:5*Math.pow(Math.max(0,Math.cos(seconds*7)),16)
 return jet.position
}
