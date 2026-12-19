const response=(()=>{
 const root=new T.Group()
 scene.add(root)
 const black=0x1e2426,steel=0x566265,white=0xe4e7dd,navy=0x1c2c44,olive=0x566042,glass=0x14242d,red=0xff361e,blue=0x197dff,yellow=0xffbc39,orange=0xf34c17
 const smoothShell=new T.SphereGeometry(.5,30,19).toNonIndexed()
 function kit(draw){
  const b=workshop()
  const ball=(x,y,z,w,h,d,c,k=0)=>b.solid(w>2?smoothShell:stock.bead,x,y,z,w,h,d,c,k)
  draw(b.block,b.bar,ball,b.quad,b.ring)
  return b.finish()
 }
 function part(geo,parent=root){
  const obj=mesh(geo,detailFinish,parent)
  obj.layers.enable(2)
  return obj
 }
 function vehicle(military,wreck){
  return kit((box,bar,ball,quad,ring)=>{
   const body=wreck?0x85402c:military?olive:navy
   const length=military?6:4.6
   const d=military?1.17:.92,high=military?.83:.58
   box(0,high*.83,0,1.72,.37,length-.12,black)
   box(0,high+.21,0,d*2,.64,length,body,2)
   box(0,high+.41,1.2,d*2+.04,.28,1.82,body,2)
   if(military){
    box(0,1.92,1.16,2.26,1.45,1.58,olive)
    box(0,2.13,1.96,2.02,.68,.04,glass,3)
    box(0,2.17,2,.09,.77,.06,olive)
    box(0,2.66,1.2,2.35,.16,1.71,olive)
    box(0,1.67,-1.27,2.43,.76,3.31,0x474e37)
    box(0,2.26,-1.27,2.36,.9,3.27,0x707453)
    for(let i=-2.82;i<.5;i+=.53)box(0,2.39,i,2.42,.72,.049,0x373d2d)
    box(0,2.19,-2.94,1.96,.87,.05,black)
    for(let s of [-1,1])box(s*1.143,2.16,1.15,.037,.59,1.13,glass,3)
    bar([-.95,2.69,.44],[-.99,4.2,.36],.033,black)
    ball(.79,2.84,.83,.34,.28,.34,yellow,8)
   }else{
    box(0,1.29,-.24,1.66,.68,1.91,glass,3)
    box(0,1.65,-.22,1.72,.095,1.9,body,2)
    for(let s of [-1,1]){
     bar([.81*s,1.65,.64],[.88*s,1.02,1.24],.095,body)
     bar([.81*s,1.65,-1.15],[.89*s,1.02,-1.6],.15,body)
     box(s*.845,1.37,-.28,.051,.57,.096,black)
     box(s*.93,.84,-.11,.035,.58,2.31,wreck?steel:white)
     box(s*.951,1.02,-.05,.017,.079,2.74,wreck?black:0xcb2322)
     box(s*.956,.82,.41,.028,.19,.18,wreck?black:yellow)
     box(s*1.015,1.25,.8,.26,.135,.21,body)
     if(!wreck)box(s*.378,1.788,0,.74,.17,.31,s<0?red:blue,s<0?8:9)
    }
    quad([-.81,1.63,.66],[.81,1.63,.66],[.88,1.09,1.23],[-.88,1.09,1.23],glass,3)
    quad([-.81,1.64,-1.14],[.81,1.64,-1.14],[.89,1.04,-1.61],[-.89,1.04,-1.61],glass,3)
   }
   box(0,high+.1,length*.5,1.03,.37,.072,black)
   for(let i=0;i<4;i++)box(0,high-.025+i*.08,length*.5+.044,.98,.026,.04,steel)
   box(0,high-.09,length*.5,2*d,.17,.14,steel)
   for(let s of [-1,1]){
    box(s*(d-.21),high+.22,length*.5,.38,.22,.09,wreck?black:0xffe8aa,4)
    box(s*(d-.245),high+.23,-length*.5,.4,.19,.065,red,4)
    const r=military?.52:.356
    for(const z of military?[-2.01,-.77,1.81]:[-1.48,1.41]){
     bar([s*(d-.29),r,z],[s*(d+.081),r,z],2*r,black)
     bar([s*d,r,z],[s*(d+.1),r,z],1.11*r,steel)
     ring(s*(d+.105),r,z,r*.95,black,0,Math.PI*.5)
    }
   }
  })
 }
 function unit(soldier){
  return kit((box,bar,ball)=>{
   const top=soldier?olive:navy,vest=soldier?0x756f4c:0xc2c94a
   for(const s of [-1,1]){
    const z=s*.135
    box(s*.158,.088,z,.184,.17,.32,black)
    bar([s*.158,.145,z],[s*.1,.88,0],.19,top)
    bar([s*.226,1.37,0],[s*.339,1.08,.144],.143,top)
    bar([s*.339,1.08,.144],[s*.145,1.29,.37],.13,top)
    ball(s*.145,1.29,.36,.14,.14,.14,0xb88965)
   }
   box(0,1.114,0,.45,.6,.317,top)
   box(0,1.21,0,.467,.42,.35,vest)
   box(0,1.18,0,.476,.074,.36,soldier?0x384131:white,2)
   box(0,.92,0,.476,.12,.36,black)
   box(0,1.31,-.19,.25,.31,.13,top)
   ball(0,1.57,.015,.324,.39,.336,0xae825e)
   ball(0,1.72,0,.4,.29,.416,top)
   box(0,1.65,.125,.34,.05,.3,top)
   box(0,1.585,.16,.29,.076,.061,black,3)
   if(soldier){
    bar([-.175,1.24,.2],[.31,1.47,.73],.089,black)
    box(.04,1.304,.36,.113,.21,.166,black)
   }else box(-.14,1.42,.203,.074,.21,.053,black)
  })
 }
 const fence=kit((box,bar,ball)=>{
  for(let s of [-1,1]){
   box(s*.92,.126,0,.27,.25,.72,steel)
   box(s*.92,.56,0,.104,.95,.12,white)
   ball(s*.92,1.105,0,.158,.182,.158,orange,8)
  }
  for(let j=0;j<8;j++)box((j-3.5)*.31,.74,0,.31,.46,.145,j%2?white:red)
  box(0,.384,0,2.39,.094,.116,white)
 })
 const cone=kit((box,bar)=>{
  box(0,.046,0,.46,.087,.46,black)
  for(let i=0;i<7;i++)bar([0,.08+i*.089,0],[0,.17+i*.089,0],.347-i*.043,i===3||i===4?white:orange)
 })
 const cop=unit(false),soldier=unit(true),truck=vehicle(true,false),patrol=vehicle(false,false),wreck=vehicle(false,true)
 const fuselage=kit((box,bar,ball,quad,ring)=>{
  ball(0,.1,.54,3.12,2.74,6.73,white,2)
  ball(0,.25,2.33,2.96,2.43,3.58,glass,3)
  ball(0,-.512,2.64,2.85,1.24,2.97,orange,2)
  ball(0,1.26,-.56,2.22,1.33,3.8,orange,2)
  box(0,.24,-.062,3.03,2.07,3.19,white)
  for(let j=0;j<10;j++){
   const u=1.47*j/10,v=1.47*(j+1)/10
   bar([0,.25+1.23*Math.sin(u),2.33+1.81*Math.cos(u)],[0,.25+1.23*Math.sin(v),2.33+1.81*Math.cos(v)],.092,steel)
  }
  for(let s of [-1,1]){
   bar([s*1.46,.08,2.52],[s*.92,1.31,2.68],.094,black)
   bar([s*.92,1.31,2.68],[s*.68,1.39,1.57],.098,steel)
   box(s*1.554,-.56,-.62,.051,.066,1.01,steel)
   box(s*1.589,.015,.074,.042,.053,.24,black)
   for(let j=0;j<7;j++)box(s*1.02,1.36,-.14-j*.193,.074,.35,.092,black)
   ball(s*1.09,-.871,1.69,.24,.16,.24,0xffeac1,4)
  }
  bar([0,1.6,0],[0,2.54,0],.27,steel)
  for(let s of [-1,1]){
   bar([s*1.19,1.084,1.84],[s*1.43,-.26,2.29],.122,white)
   box(s*1.531,-.324,0,.055,.403,3.22,orange)
   box(s*1.545,.596,.945,.09,.963,.97,glass,3)
   box(s*1.545,.596,-.527,.09,.963,1.43,glass,3)
   box(s*1.56,.31,.272,.065,1.78,.084,steel)
   bar([s*.62,1.37,.32],[s*.62,1.37,-2.29],.865,steel)
   bar([s*.62,1.37,-2.27],[s*.62,1.37,-2.39],.566,black)
   for(const z of [-1.14,1.34])bar([s*.86,-.72,z],[s*1.43,-1.739,z],.117,black)
   bar([s*1.43,-1.739,-2.27],[s*1.43,-1.739,2.12],.144,black)
   bar([s*1.43,-1.739,2.12],[s*1.43,-1.42,2.769],.144,black)
   ball(s*1.54,-.41,-1.62,.23,.23,.23,s<0?red:0x77ffba,4)
  }
  for(let i=0;i<13;i++)bar([0,.25+i*.092,-1.93-i*.55],[0,.342+i*.092,-2.53-i*.55],1.44-i*.088,i>9?orange:white)
  bar([0,1.21,-8.91],[0,3.26,-9.63],.41,orange)
  box(0,1.2,-7.16,3.74,.129,.59,orange)
  ball(0,3.31,-9.62,.18,.2,.21,red,8)
  ball(.69,-1.06,2.21,.46,.34,.49,0xffebbb,4)
 })
 const blades=kit((box,bar,ball)=>{
  ball(0,0,0,.75,.33,.75,steel)
  for(let i=0;i<4;i++){
   const x=Math.cos(i*Math.PI*.5),z=Math.sin(i*Math.PI*.5)
   box(x*3.51,0,z*3.51,i%2?.31:6.87,.063,i%2?6.87:.31,black)
   box(x*6.9,0,z*6.9,i%2?.31:.38,.065,i%2?.38:.31,yellow)
  }
 })
 const heli=part(fuselage),rotor=part(blades,heli),tail=part(blades,heli)
 rotor.position.y=2.5
 tail.position.set(.36,1.88,-9.19);tail.scale.setScalar(.196)
 const disc=new T.Mesh(new T.RingGeometry(1.8,7,60),new T.MeshBasicMaterial({color:0x33312d,side:T.DoubleSide,transparent:true,opacity:.127,depthWrite:false}))
 disc.rotation.x=-Math.PI*.5;disc.position.y=2.51;heli.add(disc)
 const lost=heli.clone()
 root.add(lost)
 const line=part(kit((box,bar)=>bar([0,0,0],[0,-1,0],.048,black)),heli)
 const sling=part(kit((box,bar)=>{
  box(0,-.02,0,1.18,.11,2.18,yellow)
  for(const s of [-1,1]){
   bar([.57*s,.64,1.06],[.57*s,.64,-1.06],.047,steel)
   for(const q of [-1,1]){
    bar([.57*s,0,q*1.06],[.57*s,.71,q*1.06],.042,steel)
    bar([.57*s,.71,q*1.06],[0,1.87,0],.025,black)
   }
  }
 }))
 const searchBeam=new T.Mesh(new T.ConeGeometry(3.96,1,32,1,true),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 pt;void main(){pt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 pt;void main(){gl_FragColor=vec4(.98,.85,.67,.026+.095*pow(pt.y,4.));}`
 }))
 root.add(searchBeam)
 const pool=new T.Mesh(new T.PlaneGeometry(.009,.009).rotateX(-Math.PI*.5),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 pt;void main(){pt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 pt;void main(){float k=1.-smoothstep(.22,.5,length(pt-.5));gl_FragColor=vec4(1.,.89,.65,.29*k);}`
 }))
 root.add(pool)
 const teams=Array.from({length:4},()=>({
  patrol:part(patrol),truck:part(truck),fence:[part(fence),part(fence)],cones:Array.from({length:5},()=>part(cone)),crew:[part(cop),part(cop),part(soldier),part(soldier),part(soldier),part(soldier)]
 }))
 const wreckage=kit((box,bar,ball)=>{
  const rng=localRandom(12345)
  for(let j=0;j<83;j++){
   const x=(rng()-.5)*5.1,z=(rng()-.5)*11.4
   const w=.04+Math.pow(rng(),3)*.36
   const color=[0xafa38f,0x151716,0x393738,0x5d4131,0x676c70,0x182327,0x993621][j%7]
   box(x,.036+w*.11,z,w,.024+w*.22,w*(.43+rng()),color,0,new T.Quaternion().setFromEuler(new T.Euler(.36*rng(),rng()*6,.18*rng())))
  }
  bar([-1.9,.088,-3],[1.1,.134,.27],.1,steel)
  bar([-1.9,.088,-3],[-1.9,.12,-.83],.083,steel)
  box(-1.64,.161,-.82,.92,.16,.51,navy)
  ball(-1.64,.23,-.81,.21,.06,.25,red)
 })
 const collisions=teams.map(()=>({car:part(wreck),fragments:part(wreckage)}))
 const crash=part(wreck),second=part(wreck)
 const fire=new T.Group()
 root.add(fire)
 const plume=shader(`
 varying vec2 age;
 void main(){
  vec2 uv=gl_PointCoord*2.-1.;
  float a=age.x;
  float n=noise(uv*3.+age.y*93.7+a*8.)*.7+noise(uv*7.+a*12.)*.3;
  float r=length(uv)+.61*(n-.45);
  float edge=1.-smoothstep(.12,.96,r);
  if(edge<.005)discard;
  vec3 flame=mix(vec3(1.8,.23,.012),vec3(2.,1.27,.31),smoothstep(.2,.86,n));
  vec3 smoke=vec3(.122,.136,.143)+vec3(.231,.226,.224)*n;
  float flicker=smoothstep(.092,.23,a+n*.077);
  vec3 c=mix(flame,smoke,flicker);
  c+=vec3(.5,.106,.008)*exp(-a*8.)*n;
  gl_FragColor=vec4(c,edge*(1.-a)*(.64+.36*step(a,.19)));
 }`,`
 varying vec2 age;
 void main(){
  float i=float(gl_VertexID);
  float a=fract(i/62.+t*.214+modelMatrix[3].x*63.);
  age=vec2(a,i);
  p=(modelMatrix*vec4(.015*a*a+sin(i*894.12+5.*a)*(.001+.002*a),a*.041,.005*a+cos(6.*a+i*86.35)*(.0012+.002*a),1.)).xyz;
  p.xz+=windDir*(.004+.038*windPower)*a*a;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp((.0025+.016*a)*scale/gl_Position.w,1.,390.);
 }`)
 plume.transparent=true;plume.depthWrite=false
 const ember=shader(`
 varying float fade;
 void main(){
  float d=length(2.*gl_PointCoord-1.);
  if(d>=1.)discard;
  gl_FragColor=vec4(1.7,.48+.44*fade,.05,(1.-d)*fade);
 }`,`
 varying float fade;
 void main(){
  float i=float(gl_VertexID);
  float a=fract(i*.651+t*(.47+.28*fract(i*.464)));
  float k=fract(i*.374);
  p=(modelMatrix*vec4(sin(97.3*i+4.*a)*(.0018+.003*a),a*(.009+.017*k),cos(37.*i+a*8.)*.0026,1.)).xyz;
  p.xz+=windDir*(.008+windPower*.013)*a*a;
  fade=1.-a;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(.00021*scale/gl_Position.w,1.,8.);
 }`)
 ember.transparent=true;ember.depthWrite=false;ember.blending=T.AdditiveBlending
 const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(288),3)),ember)
 sparks.frustumCulled=false
 fire.add(sparks)
 const mist=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(62*3),3)),plume)
 mist.frustumCulled=false;fire.add(mist)
 const crashFire=fire.clone()
 root.add(crashFire)
 const spots=new T.Vector4(),burn=new T.Vector3()
 const responseCenter=new T.Vector3(),roofOrigin=new T.Vector3(200,200,200)
 uniforms.responseCenter={value:responseCenter}
 uniforms.roofOrigin={value:roofOrigin}
 const flames=[mist.clone(),mist.clone(),mist.clone()]
 for(const q of flames){root.add(q);q.add(sparks.clone())}
 function building(h){
  if(h.roof)return h.roof
  const a=h.arms[0]
  const [X,Z]=atDistance(a,a.gate-.009)
  let best=.06,roof=new T.Vector3(200,200,200)
  for(const cell of cells.values()){
   if(Math.abs(cell.x-X)>.95||Math.abs(cell.z-Z)>.95)continue
   for(const id of cell.ids){
    if(Math.abs(raw[id+1]*.001-X)>.114||Math.abs(raw[id+2]*.001-Z)>.114)continue
    if(id===h.pad.id)continue
    const n=raw[id]&255,floors=raw[id]>>8
    if(n<3||floors>5)continue
    let x=0,z=0,y=0
    for(let i=0;i<n;i++){
     const u=raw[id+2*i+1]*.001,v=raw[id+2*i+2]*.001
     x+=u;z+=v;y=Math.max(y,ground(u,v))
    }
    x/=n;z/=n
    const r=Math.hypot(x-X,z-Z)
    if(Math.hypot(x-h.pad.x,z-h.pad.z)<.013||r>best||apron(x,z,.02))continue
    best=r;roof.set(x,y+.00375*floors+.00449,z)
   }
  }
  return h.roof=roof
 }
 uniforms.distress={value:spots};uniforms.burn={value:burn}
 function place(obj,a,s,lateral,angle=0,scale=1){
  const [x,z,r]=atDistance(a,s),[u,v]=roadPoint([x,z,r],0,lateral)
  obj.position.set(u,ground(u,v)+.000055,v)
  obj.rotation.set(0,Math.PI*.5-r+angle,0)
  obj.scale.setScalar(.001*scale)
 }
 function update(d){
  const h=outbreak.getView()
  root.visible=!!h&&(h.age>=2||h.help)&&outbreak.active&&d<1.8
  responseCenter.set(current[0],current[2],outbreak.active&&d<.29?1:0)
  roofOrigin.set(200,200,200)
  if(!root.visible){spots.set(0,0,0,0);burn.set(0,0,0);return}
  const t=outbreak.time,age=h.age
  teams.forEach((team,i)=>{
   const a=h.arms[i]
   const g=a?.gate,w=Math.min(.0031,(a?.width||.005)*.27)
   const damage=collisions[i]
   damage.car.visible=damage.fragments.visible=!!a&&!a.open
   if(!a){
    for(const q of Object.values(team).flat())q.visible=false
    return
   }
   const delay=a.open?0:t-a.broken
   if(!a.open){
    const roll=T.MathUtils.smoothstep(delay,.1,1.24)
    place(damage.car,a,g+.012+.023*(1-roll),a.width*.21,.38+roll*.26)
    damage.car.rotateZ(-roll*1.71)
    damage.car.position.y+=.00091*roll+.00054*Math.sin(Math.PI*roll)
    place(damage.fragments,a,g+.012,a.width*.12,.35,Math.min(1,delay))
   }
   const retreat=a.open?0:Math.min(.074,delay*.0067)
   const rescue=a===h.exit
   const departure=rescue?Math.max(0,age-12.8):0
   team.patrol.visible=age>=2||h.help
   team.truck.visible=(age>=5||h.help)&&departure<9
   place(team.patrol,a,g+.0048+(h.help?0:Math.max(0,3.5-age)*.018),-w,.254)
   place(team.truck,a,Math.min(a.length-.004,g+.0113+w*2+(rescue?Math.min(.153,.006*departure*departure,.017*departure):retreat)+(h.help?0:Math.max(0,7-age)*.015)),w,rescue?0:Math.PI)
   for(const [j,q] of team.fence.entries()){
    q.visible=(age>=3.5||h.help)&&(j===0||a.width>.005)
    place(q,a,g,j===0?-w*.69:w*.69)
    if(!a.open){
     const k=T.MathUtils.smoothstep(delay,0,.53)
     q.rotateX(-1.51*k);q.rotateZ(.79*j*k)
     q.translateZ(.0017*k);q.position.y+=.00041*Math.sin(Math.PI*k)
    }
   }
   for(const [j,q] of team.cones.entries()){
    q.visible=age>=3.5||h.help
    place(q,a,g-.0025-.0011*j,(j%2?-1:1)*w*1.32)
   }
   for(const [j,q] of team.crew.entries()){
    q.visible=(h.help||j<2&&age>=3.5||j<4&&age>=7)&&delay<14
    const shift=retreat+(delay?.00035*Math.sin(t*19.+j):0)
    place(q,a,g+.0014+(j>>1)*.003+shift,(j%2?1:-1)*w*(j<2?.54:j%2?.87:.22),a.open?Math.PI+.26*Math.sin(j+t*1.7):0,1.09)
   }
  })
  const a=h.arms[0],g=a.gate
  const lamp=teams[0].patrol.position
  if(age<43)spots.set(lamp.x-.001,lamp.z,lamp.x+.001,lamp.z)
  else spots.set(0,0,0,0)
  const incoming=Math.max(0,7-age)
  crash.visible=second.visible=age>=4
  fire.visible=age>=7&&age<38
  place(crash,h.arms[1],Math.max(0,incoming*.007-.0034),.0012,Math.PI)
  if(incoming<.48)place(crash,a,.0034-incoming*.007,-.0012,.89*(1-incoming/.48))
  place(second,a,.007+incoming*.005,.0014,-Math.PI+.47*Math.max(0,1-incoming/.39))
  if(age>15&&age<68)roofOrigin.copy(building(h))
  for(let j=0;j<flames.length;j++){
   const q=flames[j]
   q.visible=roofOrigin.x<100
   if(q.visible){
    q.position.copy(roofOrigin);q.position.x+=(j-1)*.002;q.position.z+=.001*(j%2)
    q.rotation.y=.17*j;q.scale.setScalar((1.11+j*.16)*(.24+.76*T.MathUtils.smoothstep(age,15,18))*(1-.84*T.MathUtils.smoothstep(age,50,68)))
   }
  }
  fire.position.copy(crash.position);fire.position.y+=.00096
  burn.set(crash.position.x,crash.position.z,fire.visible?1:0)
  heli.visible=age>=5&&age<38
  const f=evacuation.flight(h)
  heli.position.set(f.x,f.y,f.z)
  heli.scale.setScalar(.001)
  heli.rotation.set(.019*Math.sin(t*1.78),f.angle,.019*Math.cos(t*2.52),'YXZ')
  rotor.rotation.y=t*24
  tail.rotation.set(t*31,0,Math.PI*.5)
  line.visible=sling.visible=age>=12&&age<30
  pool.visible=searchBeam.visible=age>=10&&age<31
  const sweep=1-T.MathUtils.smoothstep(age,9,12)
  pool.position.set(f.u+sweep*.014*Math.sin(t*1.85),h.pad.y+.000106,f.v+sweep*.009*Math.cos(t))
  const accident=incident.flight(h)
  lost.visible=accident.visible
  crashFire.visible=accident.visible&&age>=35&&age<80
  if(lost.visible){
   const {x,y,z,yaw,roll}=accident
   lost.position.set(x,y,z)
   lost.rotation.set(-.08-roll*.12,yaw,roll,'YXZ')
   lost.scale.setScalar(.001)
   lost.children[0].rotation.y=Math.min(35.25,age)*24
   lost.children[1].rotation.set(Math.min(35,age)*31,0,Math.PI*.5)
   lost.children[2].visible=age<35
   crashFire.position.copy(lost.position)
   crashFire.scale.setScalar(1.35+1.4*(1-T.MathUtils.smoothstep(age,35,36.7)))
  }
  const aim=new T.Vector3(.69,-1.06,2.21).multiplyScalar(.001).applyQuaternion(heli.quaternion).add(heli.position)
  searchBeam.position.lerpVectors(pool.position,aim,.5)
  searchBeam.scale.set(.001,aim.distanceTo(pool.position),.001)
  searchBeam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),aim.sub(pool.position).normalize())
  const drop=(f.y-h.pad.y-.0018)*f.hoist
  line.scale.y=Math.max(.1,drop*1000)
  line.position.set(1.57,0,.42)
  sling.position.set(f.u,f.y-.0018-drop,f.v)
  sling.rotation.y=-h.pad.angle
  sling.scale.setScalar(.001)
 }
 function hide(){root.visible=false;responseCenter.z=0;roofOrigin.set(200,200,200);burn.set(0,0,0);spots.set(0,0,0,0)}
 hide()
 return {update,hide,heli,building,teams,lost}
})()
