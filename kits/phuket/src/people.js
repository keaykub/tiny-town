const pedestrians=(()=>{
 const palette=[0xffe7ad,0xc64c30,0x25897b,0x2c526b,0xe0a735,0xf5f2df,0x943f46,0x669fb7,0xa2b361,0x433d4f,0xde8c69,0x137370]
 const cloth=[0x2b3849,0x314a58,0x935e44,0xc4a577,0x33333c,0x345770,0x704b41]
 const skin=[0xd69363,0xbd754d,0xdba880,0x9b5d41,0xe6b28d,0xd5966a]
 const bags=[0xd1a369,0x3a716d,0x614835,0x414a56]
 const models=[]
 const sphere=new T.SphereGeometry(.5,10,8).toNonIndexed()
 const shirt=0xffffff,black=0x292428
 const peopleShader=shader(`
 varying float danger;
 varying vec3 outfit;
 void main(){
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float k=max(0.,dot(n,lightVector));
  vec3 base=outfit*(vec3(.6,.632,.673)+k*vec3(.55,.5,.407)+.113*n.y);
  base=shadeColor(base,shadeAt(p)*.69);
  vec2 lightUV=lampUV(p.xz);
  float light=texture2D(lampMap,lightUV).r;
  vec3 lit=grade(base)+night*outfit*(.13+light*.86*powerAt(p.xz))*vec3(1.1,.73,.39);
  if(danger>.5){
   float rim=pow(1.-abs(dot(n,normalize(cameraPosition-p))),2.);
   float stain=smoothstep(.24,.81,noise(p.xz*14100.+p.y*9211.));
   lit+=vec3(.27,.043,.009)*(.42+.49*stain+rim+night*.36);
  }
  gl_FragColor=vec4(lit,1.);
 }`,`
 attribute vec3 ink;
 attribute float skin;
 attribute vec3 skinTone,clothTone;
 varying float danger;
 varying vec3 outfit;
 void main(){
  danger=step(1.1,skinTone.r);
  outfit=ink;
  if(skin==1.)outfit*=instanceColor;
  if(skin==2.)outfit*=danger>.5?vec3(.51,.588,.44):skinTone;
  if(skin==3.)outfit*=clothTone;
  if(danger>.5&&skin==1.)outfit=mix(vec3(.43,.052,.033),vec3(.61,.186,.113),outfit.r);
  p=(instanceMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`)
 peopleShader.side=T.DoubleSide
 const upper=new T.Matrix4()
 const temp=new T.Object3D(),mat=new T.Matrix4(),base=new T.Matrix4()
 function matrix(x,y,z,rx,ry,rz,s=1){
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ')
  temp.scale.setScalar(s);temp.updateMatrix()
  return temp.matrix
 }
 function model(construct,double=false){
  const b=workshop()
  function oval(x,y,z,w,h,d,c,k=0,tilt=0){
   b.solid(sphere,x,y,z,w,h,d,c,k,new T.Quaternion().setFromEuler(new T.Euler(tilt,0,0)))
  }
  construct(b,oval)
  const g=b.finish(),max=640*(double?2:1)
  const o=new T.InstancedMesh(g,peopleShader,max)
  const tones=new T.InstancedBufferAttribute(new Float32Array(3*max),3)
  const pants=new T.InstancedBufferAttribute(new Float32Array(3*max),3)
  g.setAttribute('skinTone',tones);g.setAttribute('clothTone',pants)
  o.layers.enable(2);o.frustumCulled=false;o.count=0
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(o);models.push(o)
  return (p,transform=base,dye=p.top)=>{
   const id=o.count++
   o.setMatrixAt(id,transform);o.setColorAt(id,dye)
   tones.setXYZ(id,p.zed?2:p.skin.r,p.skin.g,p.skin.b)
   pants.setXYZ(id,p.jeans.r,p.jeans.g,p.jeans.b)
  }
 }
 const torso=model(({bar,block},oval)=>{
  oval(0,.846,0,.366,.268,.245,shirt,3)
  oval(0,1.13,0,.408,.664,.266,shirt,1)
  bar([0,.89,0],[0,1.25,0],.328,shirt,1)
  oval(0,1.322,0,.47,.19,.233,shirt,1)
  bar([0,1.336,0],[0,1.528,0],.123,shirt,2)
  oval(0,1.379,0,.186,.041,.17,0xe1ded2)
  for(let s of [-1,1])bar([s*.07,1.369,.068],[0,1.309,.108],.024,0xfff8e8)
  block(0,.928,0,.332,.034,.211,0x42362a)
 })
 const head=model(({bar},oval)=>{
  oval(0,.127,0,.238,.301,.244,shirt,2)
  oval(0,.063,.053,.19,.181,.168,shirt,2)
  oval(0,.098,.138,.049,.06,.049,shirt,2)
  oval(0,.215,-.014,.265,.174,.262,black)
  oval(0,.133,-.083,.232,.211,.128,black)
  bar([-.027,.049,.133],[.027,.049,.133],.01,0x964c38)
  for(let s of [-1,1]){
   oval(s*.115,.105,-.005,.049,.081,.044,shirt,2)
   oval(s*.048,.124,.113,.022,.022,.021,0x251911)
   bar([s*.021,.152,.113],[s*.075,.15,.097],.012,black)
  }
 })
 const hair=model((_,oval)=>{
  oval(0,.083,-.119,.255,.326,.134,black)
  oval(0,.156,-.188,.142,.157,.152,black)
 })
 const bobCut=model((_,oval)=>{
  oval(0,.085,-.108,.263,.342,.157,0x322627)
  for(const s of [-1,1])oval(.112*s,.079,-.001,.08,.267,.17,0x322627)
 })
 const hat=model((_,oval)=>{
  oval(0,.248,0,.33,.156,.323,0xd5a26a)
  oval(0,.211,.014,.472,.039,.44,0xecc997)
  oval(0,.237,0,.345,.046,.322,0x895333)
 })
 const pack=model(({bar,block},oval)=>{
  block(0,1.156,-.166,.299,.363,.152,0xccdbde,1)
  oval(0,1.286,-.17,.297,.21,.161,shirt,1)
  block(0,1.069,-.254,.254,.138,.061,shirt,1)
  for(let s of [-1,1])bar([s*.136,1.374,-.087],[s*.147,1.108,.082],.031,0x4b392c)
 })
 const sleeve=model(({bar},oval)=>{
  oval(0,-.087,0,.155,.274,.175,shirt,1)
  bar([0,-.167,0],[0,-.325,0],.099,shirt,2)
  oval(0,-.313,0,.109,.111,.11,shirt,2)
 },true)
 const arm=model(({bar},oval)=>{
  bar([0,0,0],[0,-.231,0],.092,shirt,2)
  oval(0,-.282,.009,.095,.154,.098,shirt,2)
 },true)
 const thigh=model(({bar},oval)=>{
  bar([0,.037,0],[0,-.367,0],.151,shirt,3)
  oval(0,-.05,0,.176,.284,.197,shirt,3)
  oval(0,-.368,0,.149,.15,.151,shirt,3)
 },true)
 const calf=model(({bar},oval)=>{
  bar([0,0,0],[0,-.36,0],.124,shirt,3)
  oval(0,-.134,-.01,.148,.258,.147,shirt,3)
  oval(0,-.391,.054,.159,.127,.293,0xc6bcae)
  oval(0,-.436,.054,.153,.047,.277,0x332c2a)
 },true)
 const tote=model(({bar,block})=>{
  for(let s of [-1,1])bar([0,0,0],[0,-.12,s*.078],.016,0xe3d6b7)
  block(0,-.23,0,.146,.241,.23,0xe2b877)
  block(0,-.225,.002,.152,.047,.234,0x476a50)
 })
 const rainShade=model(({bar,quad},oval)=>{
  bar([.258,1.071,.171],[.258,2.1,.171],.021,0x44464c)
  oval(.258,2.094,.171,.054,.071,.054,0x222931)
  const point=(i,r)=>[.258+Math.cos(i*Math.PI/6)*r,2.078-.56*r*r,.171+Math.sin(i*Math.PI/6)*r]
  for(let j=0;j<12;j++){
   const c=j%2?0xffffff:0xd6d4d5
   for(let k=0;k<3;k++){
    const r=.187*k
    quad(point(j,r),point(j+1,r),point(j+1,r+.187),point(j,r+.187),c,1)
   }
   bar(point(j,.553),point(j+1,.553),.014,0xf7ebcd)
  }
 })
 const proxy=model(({bar,block})=>{
  block(0,1.125,0,.391,.596,.272,shirt,1)
  block(0,1.577,0,.283,.32,.289,shirt,2)
  block(0,1.698,-.023,.314,.145,.319,black)
  for(const s of [-1,1])bar([.167*s,1.349,0],[s*.264,.793,.085],.104,shirt,2)
 })
 const trouser=model(({block})=>{
  block(0,-.423,0,.149,.809,.178,shirt,3)
  block(0,-.784,.052,.154,.123,.258,black)
 },true)
 const rainTop=model(({quad})=>{
  const rim=j=>[.258+Math.cos(j*Math.PI*.2)*.562,1.9,.171+Math.sin(j*Math.PI*.2)*.562]
  for(let j=0;j<10;j++)quad(rim(j),rim(j+1),[.258,2.103,.171],[.258,2.103,.171],j%2?0xffffff:0xd6d4d5,1)
 })
 const jacket=model(({block})=>{
  block(0,1.14,0,.46,.456,.41,0xf86019)
  block(0,1.062,0,.47,.064,.426,0x2d3232)
  for(const s of [-1,1]){
   block(s*.126,1.343,0,.174,.233,.39,0xff7818)
   block(s*.125,1.281,0,.089,.083,.423,0xfff7ce)
  }
 })
 const shadow=new T.InstancedMesh(new T.CircleGeometry(1,12).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x201d1b,transparent:true,opacity:.29,depthWrite:false}),640)
 shadow.frustumCulled=false;scene.add(shadow)
 function tone(hex){return new T.Color().setHex(hex,T.LinearSRGBColorSpace)}
 for(const p of residents){
  p.top=tone(palette[(p.id*7+Math.floor(p.id/9))%palette.length])
  p.skin=tone(skin[(p.id*13+p.role)%skin.length])
  p.jeans=tone(cloth[(p.id*23+p.role)%cloth.length])
  p.bag=tone(bags[p.id%bags.length])
  p.canopy=tone(palette[(p.id*5+2)%palette.length])
 }
 function draw(p,t,d){
  const sprint=p.alert&&!p.incubation,infected=p.zed
  const phase=p.walkPhase,bounce=p.walk*(sprint?.076:.033)*Math.abs(Math.cos(phase))
  const ease=T.MathUtils.smoothstep
  const strike=p.leap?outbreak.motion-p.leap.now:0
  const impact=p.hit?outbreak.motion-p.hit.now-.53:0
  const flight=clamp((strike-.18)/.44,0,1)
  const arc=4*flight*(1-flight)
  const reach=ease(strike,.1,.34)*(1-ease(strike,1.02,1.36))
  const brace=ease(strike,0,.16)*(1-ease(strike,.16,.28))
  const bite=ease(strike,.54,.91)*(1-ease(strike,1.09,1.31))
  const rise=p.hit&&infected?ease(outbreak.motion-p.turned,0,.63):0
  const slip=p.fall?p.episode-p.fall:0
  const prone=ease(slip,0,.33)*(1-ease(slip,p.helper?.55:1.13,p.helper?1.16:1.84))
  const pull=p.assist?ease(p.episode-p.assist.fall,.23,.57):0
  const flat=ease(impact,0,.4)*(1-rise)
  const flail=ease(impact,-.12,.12)*(1-ease(impact,.17,.8))
  const curl=4*rise*(1-rise)
  const crouch=.49*pull+.46*brace+.87*bite+.34*curl
  const tilt=pull?.81*pull:p.seated?.14:infected?(.34+.1*Math.sin(phase*.5+p.id))*(1-flat)+.58*reach+.39*bite+.51*curl:sprint?.19:0
  const look=sprint&&!infected&&!p.evac&&!p.fall&&!p.assist?ease(Math.sin(3*t+p.id),.37,.89)*(p.id%2?1:-1):0
  const twist=infected?.142*Math.sin(phase*.82+p.id):0
  const scale=.001*p.scale*(outbreak.active?1.13:1)*(1+.24*T.MathUtils.smoothstep(d,.49,2.5))
  const y=p.deckY??(ground(p.x,p.z)+(p.status==='cross'?.000031:.000124))
  p.elevation=y
  const yaw=Math.PI*.5-p.heading
  const sink=1.03*crouch*crouch*.58
  const height=bounce+.73*arc+.208*flat+.22*prone-sink-p.inside*1.86
  base.copy(matrix(p.x,y+height*scale,p.z,-1.545*flat+1.52*prone,yaw,.068*flat*Math.sin(p.id)+.47*Math.sin(Math.PI*prone)+(infected?prone*3.14*ease(slip,.34,1.1):0),scale))
  if(!p.evac&&(!(p.hit||p.leap)||d>.165)&&d>(outbreak.active?.048:.162)+.051*(p.id%11)/10){
   if(tilt)mat.copy(base).multiply(matrix(0,.061,-tilt*.72,tilt,0,twist))
   proxy(p,tilt?mat:base)
   if(p.parasol)rainTop(p,base,p.canopy)
   for(const side of [-1,1]){
    mat.copy(base).multiply(matrix(side*.092,.849,0,-side*Math.sin(phase)*p.walk*(sprint?.722:.358),0,0))
    trouser(p,mat)
   }
   return
  }
  if(!p.lifted&&!p.seated){
   const shift=.82*(flat-prone)*scale
   mat.makeRotationY(yaw).scale(temp.scale.set(.00034,1,.000248+Math.abs(shift))).setPosition(p.x-shift*Math.sin(yaw),y+.000025,p.z-shift*Math.cos(yaw))
   shadow.setMatrixAt(shadow.count++,mat)
  }
  const body=upper.copy(base)
  if(tilt)body.multiply(matrix(0,.84,0,tilt,0,twist)).multiply(matrix(0,-.84,0,0,0,0))
  if(look)body.multiply(matrix(0,0,0,0,look*.6,0))
  torso(p,body)
  if(p.evac==='sea'||p.lifted)jacket(p,body)
  const glance=p.hit||p.leap?0:look*1.15+.47*Math.sin(t*1.35+p.id)*(.96-.72*p.walk)
  mat.copy(body).multiply(matrix(0,1.444,0,.033+.038*Math.sin(t*1.56+p.id)-tilt*.78+.56*bite+.31*curl,glance,twist))
  head(p,mat)
  if(p.visitor&&p.id%2||p.merchant&&p.id%3)hat(p,mat)
  else if(p.id%3===0)hair(p,mat)
  else if(p.id%3===1)bobCut(p,mat)
  if(!p.seated&&!p.dropped&&(p.delivery||p.visitor||p.id%5===0))pack(p,body,p.bag)
  if(p.parasol)rainShade(p,base,p.canopy)
  for(let s of [-1,1]){
   const striding=s*Math.sin(phase)*p.walk
   mat.copy(base).multiply(matrix(.093*s,.839,0,p.seated?-1.37:-striding*(sprint?.925:.478)-crouch-arc*(.38+s*.78)-flail*(.3+.33*s)-flat*(s>0?.21:.06),0,s*flat*.145))
   thigh(p,mat)
   mat.multiply(matrix(0,-.373,0,p.seated?1.45:.052+1.84*crouch+.9*arc+.34*flail+(sprint?1.14:.633)*Math.max(0,-s*Math.cos(phase))*p.walk,0,0))
   calf(p,mat)
   const carry=s>0&&p.parasol
   const swing=pull?-.71:prone?-.12-.52*prone:p.waving?-2.56+.37*Math.cos(t*5+p.id+s):p.seated?-.52:infected?-.96+.37*striding+.17*s-1.28*reach+.39*brace+.41*flat:p.hit?-1.3*flail-.18*flat:carry?-.43:striding*(sprint?.81:.378)
   mat.copy(body).multiply(matrix(.211*s,1.34,0,swing,0,((p.waving?.43:infected?.225:.083)+.8*flail+.53*flat+.83*prone+.2*arc)*s))
   sleeve(p,mat)
   mat.multiply(matrix(0,-.315,0,infected?-.42+.29*reach:p.hit?-.29-.39*flail:carry?-1.32:sprint?-1.13:-.239-.137*p.walk,0,0))
   arm(p,mat)
   if(!p.alert&&s<0&&p.id%4===2)tote(p,mat.multiply(matrix(0,-.281,.02,.238-striding*.27,0,0)))
  }
 }
 return (x,z,d,t)=>{
  for(const m of models)m.count=0
  shadow.count=0
  if(d<4.6&&(outbreak.active||Math.abs(x-3.925)<3.7&&Math.abs(z-9.45)<3.7)){
   const radius=Math.max(.112,d*1.96)
   for(const p of outbreak.active?outbreak.agents:residents){
    if(p.inside>=.99||d>3.4+1.2*(p.id%13)/12)continue
    const dist=Math.hypot(p.x-x,p.z-z)
    if(dist<radius)draw(p,t,Math.max(d*.59,dist))
   }
  }
  shadow.visible=shadow.count>0
  if(shadow.visible)shadow.instanceMatrix.needsUpdate=true
  for(const m of models){
   m.visible=m.count>0
   if(!m.visible)continue
   m.instanceMatrix.needsUpdate=true
   m.instanceColor.needsUpdate=true
   m.geometry.attributes.skinTone.needsUpdate=true
   m.geometry.attributes.clothTone.needsUpdate=true
  }
 }
})()
