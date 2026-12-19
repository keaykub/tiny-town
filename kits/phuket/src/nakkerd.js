const shrineOrigin={x:-3.72,z:15.28,y:1.574}
const sanctuary=group(shrineOrigin.x,shrineOrigin.y,shrineOrigin.z)
sanctuary.rotation.y=1.48
sanctuary.scale.setScalar(.0038)
const marble=shader(`
varying vec3 wn,q,baseHue,localNormal;
vec2 courses(vec2 uv){
 float row=floor(uv.y);
 uv.x+=.31*noise(vec2(41.,row));
 vec2 f=abs(fract(uv)-.5);
 vec2 w=max(fwidth(uv),vec2(.001));
 vec2 line=(1.-smoothstep(vec2(.029)-w*.48,vec2(.029)+w*.48,.5-f))*(1.-smoothstep(vec2(.1),vec2(.54),w));
 return vec2(max(line.x,line.y),(noise(floor(uv)+37.)-.5)*(1.-smoothstep(.34,1.,max(w.x,w.y))));
}
void main(){
 vec3 N=normalize(wn);
 vec3 v=normalize(cameraPosition-p);
 vec3 sunDir=lightVector;
 vec3 sideDir=normalize(vec3(.62,.85,.84));
 vec3 mask=pow(abs(localNormal),vec3(5.));
 mask/=max(.001,mask.x+mask.y+mask.z);
 vec3 xyz=q*vec3(3.24,3.76,3.24);
 vec2 panel=courses(xyz.xy)*mask.z+courses(xyz.zy)*mask.x+courses(xyz.xz)*mask.y;
 vec2 uv=vec2(q.x+.33*q.z,q.y-.48*q.z);
 float drift=noise(uv*.68)*.55+noise(uv*2.1)*.31+noise(uv*7.1)*.14;
 float vein=1.-smoothstep(.006,.074,abs(noise(uv*vec2(.44,1.32)+drift)-.51));
 float fleck=(noise(uv*38.)-.5)*.021;
 float grit=.956+.072*drift-.035*vein-.045*panel.x+.09*panel.y+fleck;
 float sky=N.y*.5+.5;
 float vis=1.-shadeAt(p+N*.00017)*.83;
 float key=max(dot(N,sunDir),0.)*vis;
 float side=max(0.,(dot(N,sideDir)+.12)/1.12);
 float facing=clamp(dot(N,v),0.,1.);
 float glint=pow(max(dot(N,normalize(v+sunDir)),0.),29.);
 float scatter=pow(1.-facing,3.);
 vec3 shade=mix(vec3(.363,.361,.375),vec3(.576,.656,.756),sky);
 shade+=vec3(.319,.28,.258)*side+vec3(.439,.334,.219)*key;
 shade+=vec3(.119,.088,.063)*glint*vis+scatter*(.049+.138*key);
 vec3 stone=baseHue*(grit*(1.-.15*exp(-abs(q.y-10.28)*3.)));
 vec3 hue=shade*stone;
 hue-=max(hue-.775,0.)*.42;
 hue*=mix(vec3(1.),vec3(.946,.847,.792),day);
 float spots=.22+.59*max(dot(N,normalize(vec3(.66,-.69,.52))),0.)+.53*max(dot(N,normalize(vec3(-.65,-.7,.12))),0.);
 gl_FragColor=vec4(grade(hue)+stone*spots*vec3(.86,.59,.31)*night,1.);
}`,`
attribute vec3 paint;
varying vec3 wn,q,baseHue,localNormal;
void main(){
 q=position;
 wn=normalize(mat3(modelMatrix)*normal);
 localNormal=normal;
 baseHue=paint;
 p=(modelMatrix*vec4(q,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
marble.side=T.DoubleSide
function sculpt(){
 const points=[],tints=[],normals=[],faces=[]
 const ivory=0xeeeae2,linen=0xe5e1d9,deep=0xb6afa5,grey=0x91897d,pearl=0xf5f1ec
 const pi=Math.PI
 function add(g,hue,transform){
  if(transform)g.applyMatrix4(transform)
  if(!g.attributes.normal)g.computeVertexNormals()
  const start=points.length/3
  const {position,normal}=g.attributes
  for(let i=0;i<position.count;i++){
   points.push(position.getX(i),position.getY(i),position.getZ(i))
   normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
   tints.push(hue>>16,hue>>8&255,hue&255)
  }
  if(g.index)for(const k of g.index.array)faces.push(start+k)
  else for(let i=0;i<position.count;i++)faces.push(start+i)
 }
 function surface(cols,rows,fn,tint,closed=false,reverse=false){
  const pos=[],idx=[],n=closed?cols:cols+1
  for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
   pos.push(...fn(i/cols,j/rows))
   if(j===rows||!closed&&i===cols)continue
   const a=j*n+i,b=j*n+(i+1)%n
   if(reverse)idx.push(a,a+n,b,b,a+n,b+n)
   else idx.push(a,b,a+n,b,b+n,a+n)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
  add(g,tint)
 }
 function ring(y,r,b,c=ivory){
  add(new T.TorusGeometry(r,b,10,112).rotateX(pi/2).translate(0,y,0),c)
 }
 function drum(y,r1,r2,h,c=ivory){
  add(new T.CylinderGeometry(r1,r2,h,104).translate(0,y,0),c)
 }
 drum(4.1,15.3,16.5,1.1,deep)
 drum(5.51,13.85,15.26,2.2)
 for(const [y,r,b,c] of [[3.67,16.42,.23,grey],[4.32,15.87,.29,linen],[4.92,15.36,.24,pearl],[6.38,14.47,.33,deep],[6.86,14.18,.25,pearl],[8.95,13.3,.33,deep],[9.38,13.02,.22,ivory],[9.94,12.89,.33,pearl]])ring(y,r,b,c)
 drum(8.25,12.96,14.16,3.51,linen)
 for(const [row,num,h,rad] of [[0,58,4.67,15.77],[1,48,6.81,14.07],[2,48,6.87,14.19]]){
  for(let k=0;k<num;k++){
   const ang=(k+.49*row)*pi*2/num
   surface(12,12,(u,v)=>{
    const x=2*u-1
    const f=row===0?1-v:v
    const a=ang+x*(.971+.128*Math.sin(f*pi))*Math.sqrt(Math.max(.0001,1-f*f*f))*pi/num
    const edge=Math.abs(x)
    const crown=.24*(1-x*x)+.104*Math.exp(-edge*12)+.098*Math.exp(-Math.pow((edge-.808)*11,2))
    const r=rad-v*(row===0?1.29:1.01)+Math.sin(pi*v)*(.16+crown)-.32*Math.pow(x,10)
    return [r*Math.sin(a),h+v*(row===0?1.84:row===1?2.05:2.13),r*Math.cos(a)]
   },row===1?0xd6d1c6:pearl)
  }
 }
 drum(10.03,12.72,12.88,.51,linen)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('paint',new T.Uint8BufferAttribute(tints,3,true))
 g.setIndex(faces)
 return g
}
const lotus=mesh(sculpt(),marble,sanctuary)
lotus.layers.enable(2)
const figures=await (async()=>{
 const stream=new Blob([binary['carving.bin']]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=await new Response(stream).arrayBuffer()
 let offset=0
 function read(Type,count){
  const a=offset%Type.BYTES_PER_ELEMENT?new Type(data.slice(offset,offset+count*Type.BYTES_PER_ELEMENT)):new Type(data,offset,count)
  offset+=count*Type.BYTES_PER_ELEMENT
  return a
 }
 function decode(){
  const [n,count]=read(Uint32Array,2)
  const pos=read(Uint16Array,n*3),norm=read(Int8Array,n*3),ao=read(Uint8Array,n),index=read(Int32Array,count)
  const xyz=new Float32Array(3*n),paint=new Uint8Array(3*n)
  for(let i=0;i<3*n;i++){
   xyz[i]=pos[i]/1350-(i%3===1?0:16)
   paint[i]=Math.min(255,(.124+.875*ao[Math.floor(i/3)]/255)*(i%3===0?251:i%3===1?248:244))
  }
  for(let j=1;j<count;j++)index[j]+=index[j-1]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.BufferAttribute(norm,3,true))
  g.setAttribute('paint',new T.BufferAttribute(paint,3,true))
  g.setIndex(new T.BufferAttribute(new Uint32Array(index.buffer,index.byteOffset,count),1))
  return g
 }
 return [decode(),decode()]
})()
const monument=mesh(figures[0],marble,sanctuary)
monument.layers.enable(2)
