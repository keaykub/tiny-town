const stoneGeo=new T.IcosahedronGeometry(1,2)
const stonePos=stoneGeo.attributes.position
for(let i=0;i<stonePos.count;i++){
 const v=new T.Vector3().fromBufferAttribute(stonePos,i)
 const r=.94+Math.sin(v.x*14.+v.z*8.)*.116+Math.cos(v.y*7.8)*.083
 v.multiplyScalar(r)
 v.y=Math.min(.76,v.y)
 stonePos.setXYZ(i,v.x,v.y,v.z)
}
stoneGeo.computeVertexNormals()
const rockNormals=stoneGeo.attributes.normal
for(let i=0;i<rockNormals.count;i++){
 const dir=new T.Vector3().fromBufferAttribute(stonePos,i).normalize()
 dir.lerp(new T.Vector3().fromBufferAttribute(rockNormals,i),.39).normalize()
 rockNormals.setXYZ(i,dir.x,dir.y,dir.z)
}
const basalt=shader(`
varying vec3 norm;
varying vec3 tone;
void main(){
 vec3 n=normalize(norm);
 float light=max(0.,dot(n,lightVector));
 float grainy=noise(p.xz*265.+p.y*110.)*.46+noise(p.xz*84.)*.54;
 float stratum=sin((p.y+.32*p.x-.21*p.z)*602.+grainy*4.);
 float wet=smoothstep(.002,.036,p.y);
 vec3 albedo=mix(stone(p,n),vec3(.52,.49,.46),.39)*(.81+.74*tone)*(.81+.32*grainy+.075*stratum);
 vec3 rock=albedo*(vec3(.29,.35,.41)+light*vec3(1.07,.83,.62))*(.66+.34*wet);
 float splash=(1.-smoothstep(.0,.009,p.y))*(.3+.7*noise(p.xz*71.+t*.85));
 gl_FragColor=vec4(grade(mix(shadeColor(rock,shadeAt(p)*.7),vec3(.77,.84,.82),splash)),1.);
}`,`
varying vec3 norm;varying vec3 tone;
void main(){
 p=(instanceMatrix*vec4(position,1.)).xyz;
 norm=transpose(inverse(mat3(instanceMatrix)))*normal;
 tone=instanceColor;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
const rocks=new T.InstancedMesh(stoneGeo,basalt,18500)
const contact=document.createElement('canvas')
contact.width=2048;contact.height=4096
const hits=contact.getContext('2d')
const rockPose=new T.Object3D()
let rockCount=0
for(let v=54;v<1900;v+=2)for(let u=210;u<1100;u+=2){
 if(data[(v*1296+u)*4]!==128||rockCount>18480)continue
 const x=u/36-18,z=v/36-28
 const capeArea=z>20&&x<-.5
 const rise=Math.max(ground(x+.11,z),ground(x-.11,z),ground(x,z-.11),ground(x,z+.11))
 if(!capeArea&&(rise<.084||rnd()>.53))continue
 for(let k=0;k<(capeArea?12:5);k++){
  const xx=x+(rnd()-.5)*.105,zz=z+(rnd()-.5)*.105
  const y=ground(xx,zz),size=.004+rnd()**3*(capeArea&&z<20.85?.013:.045)
  if(y<-.086||y>.19||onBeach(xx,zz))continue
  rockPose.position.set(xx,Math.max(y*.58,-size*.34),zz)
  rockPose.scale.set(size,size*(.5+rnd()*.68),size*(.55+rnd()))
  rockPose.rotation.set(.27*rnd(),1.5*rnd(),rnd()*.53)
  rockPose.updateMatrix()
  rocks.setMatrixAt(rockCount,rockPose.matrix)
  if(y<.048){
   const px=1024+xx*102.4,py=2048+zz*(4096/46)
   const glow=hits.createRadialGradient(px,py,size*46.,px,py,size*145.+2.)
   glow.addColorStop(0,'white');glow.addColorStop(1,'transparent')
   hits.fillStyle=glow
   hits.fillRect(px-13,py-13,26,26)
  }
  const shade=.32+rnd()*.25
  rocks.setColorAt(rockCount++,new T.Color(shade,shade*.84,shade*.72))
 }
}
uniforms.shoreRock={value:new T.CanvasTexture(contact)}
rocks.count=rockCount
rocks.layers.enable(2)
scene.add(rocks)
