const motorFinish=shader(`
varying vec3 paint;
varying float kind;
void main(){
 vec3 N=normalize(cross(dFdx(p),dFdy(p)));
 vec3 V=normalize(cameraPosition-p);
 float lit=max(0.,dot(N,lightVector));
 float glint=max(0.,dot(normalize(lightVector+V),N));
 float fresnel=pow(1.-clamp(dot(N,V),0.,1.),3.);
 vec3 env=reflect(-V,N);
 vec3 c=paint*(vec3(.49,.54,.6)+vec3(.67,.59,.46)*lit+.11*N.y);
 if(kind>.5&&kind<2.5){
  float glass=step(1.5,kind);
  vec3 skyshine=mix(vec3(.074,.119,.142),vec3(.56,.705,.776),smoothstep(.03,.58,env.y));
  float streak=smoothstep(.56,.88,noise(env.xz*6.7+p.xz*12.));
  c=mix(c,skyshine*(.649-.35*streak),.054+.22*fresnel+glass*.58);
  c+=vec3(.97,.862,.728)*(.44*pow(glint,62.)+.18*pow(glint,12.));
 }
 vec3 lamp=kind>2.5?paint*(.17+.89*night):vec3(0.);
 float bulbs=texture2D(lampMap,lampUV(p.xz)).r;
 c=grade(shadeColor(c,shadeAt(p+N*.000048)*.56));
 gl_FragColor=vec4(c+lamp+night*bulbs*powerAt(p.xz)*paint*vec3(.59,.35,.21),1.);
}`,`
attribute vec3 ink;
attribute float skin;
varying vec3 paint;
varying float kind;
void main(){
 p=(instanceMatrix*vec4(position,1.)).xyz;
 kind=skin;
 paint=skin==1.?ink*instanceColor:ink;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
motorFinish.side=T.DoubleSide
const roadModels=[
 ['sedan',4.54,1.81,1.49,.94,-1.68,1.31,-1.05,.56,.319],
 ['compact',3.73,1.69,1.52,.91,-1.72,1.19,-1.49,.44,.293],
 ['suv',4.73,1.91,1.79,1.08,-2.16,1.48,-1.91,.73,.372],
 ['pickup',5.21,1.88,1.77,1.042,-.95,1.49,-.91,.79,.372],
 ['van',5.18,1.93,2.27,1.079,-2.47,2.25,-2.36,1.59,.353],
 ['box',4.96,1.894,2.24,1.089,.51,2.235,.555,1.914,.363],
 ['taxi',4.48,1.8,1.49,.914,-1.68,1.36,-.99,.61,.315],
 ['minibus',3.746,1.594,1.973,.91,-1.775,1.762,-1.709,1.413,.294]
]
function bodywork(id,full){
 const [name,length,width,H,waist,a,b,c,d,r]=roadModels[id]
 const x=length/2,z=width/2
 const black=0x1d2428,rubber=0x151719,metal=0xc3c6bf,body=0xffffff,glass=0x112330
 const {quad,bar,block,solid,finish}=workshop()
 const large=id===4||id===5||id===7,pickup=id===3,box=id===5
 const low=waist,roof=H-.075
 const taper=large?.055:.155
 const glazing=z-.039
 const cap=glazing-taper
 function hull(profile,col,kind){
  let prev=null
  for(const [px,y0,y1,radius,bevel] of profile){
   const h=Math.min(bevel,(y1-y0)*.42)
   const ring=[[-radius+h,y0],[radius-h,y0],[radius,y0+h],[radius,y1-h],[radius-h,y1],[h-radius,y1],[-radius,y1-h],[-radius,y0+h]].map(([w,y])=>[px,y,w])
   if(prev)for(let i=0;i<8;i++)quad(prev[i],prev[(i+1)%8],ring[(i+1)%8],ring[i],col,kind)
   if(!prev||px===profile.at(-1)[0]){
    quad(ring[0],ring[1],ring[4],ring[5],col,kind)
    quad(ring[1],ring[2],ring[3],ring[4],col,kind)
    quad(ring[0],ring[7],ring[6],ring[5],col,kind)
   }
   prev=ring
  }
 }
 const y0=r*.78
 hull([[-x,y0+.065,low-.04,z-.067,.067],[-x+.186,y0,low,z,.052],[b-.18,y0,low,z,.06],[x-.175,y0+.024,low-(large?.025:.12),z-.035,.071],[x,y0+.078,low-(large?.087:.231),z-.108,.071]],body,1)
 const back=(u,s)=>[a+(c-a)*u,low+(roof-low)*u,s*(glazing-u*taper)]
 const front=(u,s)=>[b+(d-b)*u,low+(roof-low)*u,s*(glazing-u*taper)]
 for(const s of [-1,1]){
  quad(back(0,s),front(0,s),front(1,s),back(1,s),glass,2)
  const pillars=box?[0,1]:large?[0,.226,.47,.72,1]:pickup?[0,.405,1]:[0,.42,.85,1]
  for(const t of pillars){
   const w=t===0?.051:.036
   const p=(u,k)=>[back(u,s)[0]*(1-t)+front(u,s)[0]*t+k,low+(roof-low)*u,s*(glazing-u*taper+.005)]
   quad(p(0,-w),p(0,w),p(1,w),p(1,-w),body,1)
  }
  if(full){
   bar(back(0,s),back(1,s),.083,body,1)
   bar(front(0,s),front(1,s),.076,body,1)
   bar(back(.015,s),front(.015,s),.036,black,0)
   block(b-.24,low+.046,s*(z+.038),.18,.097,.187,body,1)
   block(b-.338,low+.044,s*(z+.071),.02,.078,.128,glass,2)
   block(.003,y0+.01,s*(z-.046),length*.653,.086,.11,black)
   for(const t of box?[.09]:[.086,.517]){
    const u=a+(b-a)*t
    block(u,low-.116,s*(z+.006),.162,.036,.026,metal)
    block(u-.14,(low+y0)*.5,s*(z+.001),.016,(low-y0)*.84,.011,0x373d42)
   }
  }
  if(id===2||id===4)block((d+c)*.5,H+.039,s*(cap-.11),d-c-.29,.069,.061,black)
  if(id===6)block(0,low-.155,s*z,length*.84,.189,.026,0xa43622)
  if(id===7)block(0,low-.136,s*z,length*.89,.091,.018,0xffc65a)
 }
 for(const panel of [back,front])quad(panel(0,-1),panel(0,1),panel(1,1),panel(1,-1),glass,2)
 hull([[c-.031,roof-.027,H-.031,cap,.024],[c+.141,roof-.012,H,cap+.019,.037],[d-.131,roof-.012,H,cap+.019,.037],[d+.047,roof-.025,H-.029,cap,.022]],body,1)
 if(full){
  const pane=(k,s)=>{
   const v=front(k,s)
   return [v[0]+.012,v[1]+.008,v[2]]
  }
  quad(pane(.865,-1),pane(.865,1),pane(.986,1),pane(.986,-1),0x253841)
  for(const side of [-1,1]){
   bar(pane(.051,.49*side-.315),pane(.105,.49*side+.275),.021,0x192125,0)
   block(x-.109,y0+.147,side*z*.737,.095,.072,.161,metal)
   block(-x+.052,low-.053,side*z*.796,.249,.063,.141,0xbe2a1c,4)
  }
 }
 if(pickup){
  const w=x+a-.06
  block(a-w*.5,low+.023,0,w,.052,width-.12,0x252a2a)
  for(const s of [-1,1])block(a-w*.5,low+.106,s*(z-.091),w,.212,.131,body,1)
  block(-x+.065,low+.087,0,.139,.199,width-.085,body,1)
  for(let k=-3;k<=3;k++)block(a-w*.5,low+.063,k*.186,w-.11,.033,.051,0x39403e)
 }
 if(box){
  block(-1.022,1.708,0,2.91,1.934,1.967,0xdadbd4)
  for(const s of [-1,1]){
   block(-1.022,1.225,s*.99,2.91,.27,.025,0x176673)
   block(-1.022,1.419,s*.992,2.91,.066,.027,0xe0a830)
   block(-2.491,1.704,s*.425,.032,1.777,.037,black)
  }
  block(-2.486,1.707,0,.032,1.915,.029,black)
 }
 if(id===6){
  block(-.14,H+.077,0,.237,.159,.58,0xfadd72,3)
  block(-.012,H+.077,0,.027,.089,.378,black)
 }
 if(id===4||id===7)for(let k=-3;k<=3;k++)block((d+c)*.5,H+.012,.174*k,d-c-.37,.023,.024,0xc1c3c0)
 const lampY=low-(large?.239:.355)
 block(x+.006,lampY-.039,0,.037,.221,z*.813,0x171d23)
 block(x+.03,y0+.112,0,.048,.146,.418,0xece6cd)
 block(-x-.015,low-.325,0,.028,.14,.426,id===6?0xffc12c:0xf7edd2)
 if(full)for(const j of [-1,0,1])block(x+.038,lampY+j*.053,0,.021,.017,z*.76,metal)
 for(const s of [-1,1]){
  block(x-.009,lampY,s*z*.675,.079,.127,z*.368,0xffdfab,3)
  block(-x+.012,low-.19,s*z*.72,.076,.167,z*.35,0xdf2517,4)
  if(full){
   block(x-.055,lampY-.019,s*z*.868,.133,.089,.06,0xf29031,3)
   block(-x-.028,low-.163,s*z*.7,.022,.043,z*.22,0xf1c7a5)
   block(-x+.043,y0+.063,s*z*.461,.152,.091,z*.88,0x323839)
  }
 }
 return finish()
}
const motorFleet=roadModels.map((_,i)=>[false,true].map(full=>{
 const m=fleet(motorFinish,bodywork(i,full))
 m.count=0
 return m
}))
const tires=fleet(new T.MeshStandardMaterial({color:0x13171a}),new T.CylinderGeometry(1,1,.568,12).rotateX(Math.PI/2),4)
const alloys=shader(`
varying vec2 radial;
void main(){
 float d=length(radial);
 float spoke=cos(7.*atan(radial.y,radial.x));
 float hole=smoothstep(.211,.396,d)*(1.-smoothstep(.753,.87,d))*(1.-smoothstep(-.163,.246,spoke));
 float edge=1.-smoothstep(.836,.978,d);
 vec3 metal=mix(vec3(.55,.584,.604),vec3(.875,.892,.87),edge*(.67+.33*radial.y));
 metal*=1.-.715*hole;
 gl_FragColor=vec4(grade(metal*.9),1.);
}`,`
varying vec2 radial;
void main(){
 radial=position.xy/.595;
 p=(instanceMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
const rims=fleet(alloys,new T.CylinderGeometry(.596,.596,.612,12).rotateX(Math.PI/2),4)
const motorShadow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5),shader(`
varying vec2 wheelUV;
void main(){
 vec2 q=abs(wheelUV*2.-1.);
 float edge=length(max(q-vec2(.57,.29),vec2(0.))*vec2(1.72,1.1));
 gl_FragColor=vec4(.017,.022,.025,.64*(1.-smoothstep(.26,.81,edge)));
}`,`
varying vec2 wheelUV;
void main(){
 wheelUV=uv;
 p=(instanceMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`),capacity)
motorShadow.frustumCulled=false
motorShadow.material.transparent=true
motorShadow.material.depthWrite=false
motorShadow.renderOrder=-2
scene.add(motorShadow)
const bodyPaint=[0xeae8e2,0xbabec4,0xabb3b3,0x6d777d,0x2e343d,0x253144,0x2f5a73,0x7a3636,0xb73827,0xcecebf,0x53736c,0x393841,0xcdb694,0xe4e6eb,0xf1ede1]
function motorIdentity(car,slot){
 const rng=localRandom(Math.imul(car.way.id,982451653)+Math.imul(slot+1,35983))
 const p=rng(),main=car.way.type>=3
 const id=p<.21?0:p<.395?1:p<.555?2:p<.734?3:p<.825?4:p<.875?5:p<.94?6:7
 car.style=!main&&id===5?1:id
 const color=car.style===6?0xffbd2d:car.style===7?0xd22b20:car.style===4||car.style===5?bodyPaint[Math.floor(rng()*4)]:bodyPaint[Math.floor(rng()*bodyPaint.length)]
 car.livery=new T.Color().setHex(color,T.LinearSRGBColorSpace)
 car.paint=new T.Color(color)
 car.size=car.model===1?5.64:car.model===2?1.79:roadModels[car.style][1]
 car.speed*=(.93+.14*rng())*(car.model===0&&[4,5,7].includes(car.style)?.87:1)
}
const wheelScale=new T.Vector3()
let axleCount=0
function beginMotors(){
 axleCount=0
 motorShadow.count=0
 for(const pair of motorFleet)for(const m of pair)m.count=0
}
function renderMotor(item,resolution){
 const full=resolution<.164+.049*item.start
 const m=motorFleet[item.style][full?1:0]
 const spec=roadModels[item.style],length=spec[1],width=spec[2],r=spec[9]
 pose.scale.setScalar(.001)
 pose.updateMatrix()
 m.setMatrixAt(m.count,pose.matrix)
 m.setColorAt(m.count++,item.livery)
 if(resolution<.84){
  const gap=length*([4,5,7].includes(item.style)?.346:.317)
  for(const along of [-gap,gap])for(const side of [-1,1]){
   trafficMatrix.makeRotationZ(-item.pos*1000/r).scale(wheelScale.setScalar(r)).setPosition(along,r-.031,side*(width*.5-.041)).premultiply(pose.matrix)
   tires.setMatrixAt(axleCount,trafficMatrix)
   rims.setMatrixAt(axleCount++,trafficMatrix)
  }
 }
 if(resolution<.64){
  trafficMatrix.makeScale(length*1.16,1,width*1.52).setPosition(0,-.046,0).premultiply(pose.matrix)
  motorShadow.setMatrixAt(motorShadow.count++,trafficMatrix)
 }
}
function updateMotors(){
 tires.count=rims.count=axleCount
 for(const m of [tires,rims,motorShadow,...motorFleet.flat()]){
  m.visible=m.count>0
  if(!m.visible)continue
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
 }
}
