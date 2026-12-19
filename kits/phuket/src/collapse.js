const collapse=(()=>{
 const faults=uniforms.faults.value
 let previous=-1
 function grid(){
  const tick=Math.floor(outbreak.time*7)
  if(tick===previous)return
  previous=tick
  networkPixels.fill(0)
  for(const h of outbreak.zones){
   const time=outbreak.time-h.blackout
   if(time< -1.8)continue
   const radius=Math.min(1.48,.04+.089*time)*16
   const cx=h.x*16+255.5,cy=h.z*16+383.5
   const extent=Math.ceil(radius+4)
   for(let j=Math.max(0,Math.floor(cy-extent));j<=Math.min(767,cy+extent);j++){
    for(let i=Math.max(0,Math.floor(cx-extent));i<=Math.min(511,cx+extent);i++){
     const loss=clamp(.48+(radius-Math.sqrt((cx-i)**2+(cy-j)**2))*.24,0,1)
     const id=j*512+i
     networkPixels[id]=Math.max(networkPixels[id],loss*255)
    }
   }
  }
  networkMap.needsUpdate=true
 }
 function rooftops(h){
  if(h.blocks)return h.blocks
  const result=[]
  const first=response.building(h)
  if(first.x<100)result.push(first)
  const candidates=[]
  for(const cell of cells.values()){
   if(Math.abs(cell.x-h.x)>1.27||Math.abs(cell.z-h.z)>1.27)continue
   for(const id of cell.ids){
    if(id===h.pad.id||Math.abs(raw[id+1]*.001-h.x)>.56||Math.abs(raw[id+2]*.001-h.z)>.56)continue
    const n=raw[id]&255,f=raw[id]>>8
    if(n<3||f>9)continue
    let x=0,z=0
    for(let i=0;i<n;i++){x+=raw[id+2*i+1];z+=raw[id+2*i+2]}
    x*=.001/n;z*=.001/n
    if(Math.hypot(x-h.pad.x,z-h.pad.z)<.034||apron(x,z,.04)||onSummit(x,z)<.16)continue
    const y=ground(x,z)
    if(y>.005)candidates.push(new T.Vector3(x,y+.00375*f+.002,z))
   }
  }
  for(let j=0;j<10&&result.length<8;j++){
   const angle=2.4*j+h.id*.7,r=.043+j*.041
   const x=h.x+Math.cos(angle)*r,z=h.z+Math.sin(angle)*r
   let best=.23,choice
   for(const p of candidates){
    const d=Math.abs(p.x-x)+Math.abs(p.z-z)
    if(d>=best||result.some(q=>q.distanceToSquared(p)<.0016))continue
    choice=p;best=d
   }
   if(choice)result.push(choice)
  }
  return h.blocks=result
 }
 const capacity=32*8*60
 const geo=new T.BufferGeometry()
 const loc=new T.BufferAttribute(new Float32Array(capacity*3),3)
 const params=new T.BufferAttribute(new Float32Array(capacity*3),3)
 geo.setAttribute('position',loc);geo.setAttribute('data',params)
 const plume=shader(`
 varying vec3 v;
 void main(){
  vec2 uv=2.*gl_PointCoord-1.;
  float a=v.x;
  float cloud=.52*noise(uv*2.8+v.y*25.+a*6.)+.32*noise(uv*7.7+v.y*67.+a*8.)+.16*noise(uv*19.+a*7.);
  float edge=1.-smoothstep(.17,1.,length(uv)+.69*(cloud-.49));
  if(edge<.01)discard;
  float billow=clamp(.5-.41*uv.y-.27*uv.x+.57*(cloud-.5),0.,1.);
  vec3 smoke=mix(vec3(.034,.035,.046),vec3(.32,.323,.34)*(1.-night*.43),billow);
  smoke+=vec3(.54,.098,.023)*exp(-a*7.9)*v.z;
  vec3 flame=mix(vec3(1.21,.119,.006),vec3(2.8,1.44,.36),smoothstep(.24,.79,cloud));
  vec3 c=mix(smoke,flame,(1.-smoothstep(.037,.093,a))*v.z);
  gl_FragColor=vec4(c,edge*(1.-smoothstep(.39,1.,a))*(.62-.23*a));
 }`,`
 attribute vec3 data;
 varying vec3 v;
 void main(){
  float seed=data.x;
  float a=data.y;
  float k=fract(seed*17.3);
  float size=.75+.54*k;
  p=position;
  p.y+=a*size*.217;
  p.xz+=windDir*(.059+.196*windPower)*a*a+vec2(cos(seed*21.22+5.*a),sin(seed*81.26+a*5.))*(.0033+.012*a);
  p.xz+=vec2(.008,.004)*sin(a*12.+position.z*5.+t*.54)*a;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp((.008+.084*a)*size*scale/gl_Position.w,1.6,358.);
  v=vec3(a,seed,data.z);
 }`)
 plume.depthWrite=false;plume.transparent=true
 const smoke=new T.Points(geo,plume)
 smoke.visible=smoke.frustumCulled=false;smoke.renderOrder=4;scene.add(smoke)
 const heatGeo=new T.BufferGeometry()
 const at=new T.BufferAttribute(new Float32Array(3*256),3)
 const energy=new T.BufferAttribute(new Float32Array(256),1)
 heatGeo.setAttribute('position',at);heatGeo.setAttribute('energy',energy)
 const halo=shader(`
 varying float brightness;
 void main(){
  vec2 pt=gl_PointCoord*2.-1.;
  float r=dot(pt,pt);
  float glow=.49*exp(-r*4.8)+.86*exp(-r*48.);
  gl_FragColor=vec4(1.,.223,.031,brightness*glow);
 }`,`
 attribute float energy;
 varying float brightness;
 void main(){
  p=position;
  brightness=energy*(.8+.15*cos(t*9.+p.x*71.)+.05*cos(t*14.));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(.12*scale/gl_Position.w,6.,222.);
 }`)
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 const glows=new T.Points(heatGeo,halo)
 glows.visible=glows.frustumCulled=false;glows.renderOrder=6;scene.add(glows)
 function draw(x,z,d){
  uniforms.crisis.value=1
  grid()
  for(const q of faults)q.set(200,0,200,0)
  let num=0,lights=0
  const nearest=outbreak.getView()
  for(const h of outbreak.zones){
   const time=outbreak.time-h.breach
   if(time<0||Math.hypot(x-h.x,z-h.z)>Math.max(.95,d*1.8))continue
   const pts=rooftops(h)
   for(let j=0;j<pts.length;j++){
    const p=pts[j]
    const age=time-(j===0?1:3.3+j*2.15)
    if(age<0)break
    const strength=T.MathUtils.smoothstep(age,0,3)
    const active=1-T.MathUtils.smoothstep(age,43+j*3,70+j*5)
    if(nearest===h)faults[j].set(p.x,p.y,p.z,active>.08?strength:-1)
    if(age>142&&j!==0||Math.hypot(x-p.x,z-p.z)>Math.max(.145,d*1.29))continue
    if(d>.18&&active>.01){
     at.setXYZ(lights,p.x,p.y+.012,p.z)
     energy.setX(lights++,active*strength*T.MathUtils.smoothstep(d,.18,.57))
    }
    if(!j&&age<40&&d<.155)continue
    const n=d<4?60:d<18?32:14
    for(let i=n-1;i>=0;i--){
     const a=((age*.113+i/n)%1)
     if(a>age*.113||j>0&&a<(age-130)*.113||j===0&&age>130&&a>.51)continue
     loc.setXYZ(num,p.x,p.y-.003*strength,p.z)
     params.setXYZ(num,j*391+h.id*29+i*1.728,a,active*strength)
     num++
    }
   }
  }
  heatGeo.setDrawRange(0,lights)
  glows.visible=lights>0
  at.needsUpdate=energy.needsUpdate=true
  geo.setDrawRange(0,num)
  loc.needsUpdate=params.needsUpdate=true
  smoke.visible=num>0
 }
 function hide(){glows.visible=smoke.visible=false;uniforms.crisis.value=0;previous=-1}
 return {draw,hide}
})()
