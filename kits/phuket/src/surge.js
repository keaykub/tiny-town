const surge=(()=>{
 const max=3840
 const stream=new T.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(T.DynamicDrawUsage)
 const traits=new T.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(T.DynamicDrawUsage)
 const pathSeed=localRandom(77019)
 const seeds=Array.from({length:max},()=>[pathSeed(),pathSeed(),pathSeed(),pathSeed()])
 function rig(detail){
  const vertices=[],index=[],parts=[]
  function shape(kind,joint,x,z,levels,n=detail?7:4){
   let base=vertices.length/3
   for(let k=0;k<levels.length;k++){
    const [y,w,d,offset=0]=levels[k]
    for(let j=0;j<n;j++){
     const a=(j+.5)*Math.PI*2/n
     vertices.push(x+w*Math.cos(a),y,z+d*Math.sin(a)+offset)
     parts.push(kind,joint)
     if(k){
      const u=base+k*n+j,v=base+k*n+(j+1)%n
      index.push(u-n,u,v,v,v-n,u-n)
     }
    }
   }
   const end=base+(levels.length-1)*n
   for(let i=1;i<n-1;i++)index.push(base,base+i,base+i+1,end,end+i+1,end+i)
  }
  shape(1,0,0,0,detail?[[.74,.16,.132],[1,.184,.14],[1.29,.246,.148],[1.4,.167,.121]]:[[.73,.21,.153],[1.4,.25,.17]])
  shape(2,0,0,.047,detail?[[1.374,.085,.091],[1.5,.13,.14,.025],[1.65,.134,.139],[1.736,.076,.095]]:[[1.39,.145,.15],[1.7,.157,.165]])
  if(detail)shape(4,0,0,.013,[[1.601,.134,.136],[1.703,.14,.154],[1.761,.089,.107]])
  for(const s of [-1,1]){
   shape(3,s,.095*s,0,[[.41,.082,.088],[.839,.102,.119]],detail?5:3)
   shape(3,2*s,.095*s,0,[[.065,.063,.064],[.44,.081,.081]],detail?5:3)
   if(detail)shape(4,2*s,.095*s,0,[[.005,.085,.159,.06],[.125,.08,.112,.029]],4)
   shape(1,3*s,.223*s,0,[[1.014,.068,.073],[1.359,.082,.089]],detail?5:3)
   shape(2,4*s,.234*s,0,[[.658,.05,.06],[1.046,.065,.07]],detail?5:3)
   if(detail)shape(2,4*s,.234*s,0,[[.571,.051,.039],[.696,.056,.062]],4)
  }
  const g=new T.InstancedBufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('part',new T.Float32BufferAttribute(parts,2))
  g.setAttribute('route',stream);g.setAttribute('agentData',traits)
  g.instanceCount=0
  return g
 }
 const material=shader(`
 varying vec3 pigment;
 varying float edge;
 void main(){
  vec3 N=normalize(cross(dFdx(p),dFdy(p)));
  float rim=pow(1.-abs(dot(N,normalize(cameraPosition-p))),2.);
  float light=.59+.44*max(0.,dot(N,lightVector))+.14*N.y;
  vec3 c=pigment*light*mix(vec3(1.),vec3(.44,.48,.62),night);
  c+=vec3(.43,.066,.013)*(.12+.65*rim+.23*night)*edge;
  gl_FragColor=vec4(c,1.);
 }`,`
 attribute vec2 part;
 attribute vec4 route,agentData;
 varying vec3 pigment;
 varying float edge;
 vec2 bend(vec2 pt,float hinge,float a){
  vec2 delta=pt-vec2(hinge,0.);
  return vec2(hinge,0.)+mat2(cos(a),sin(a),-sin(a),cos(a))*delta;
 }
 void main(){
  float k=agentData.x;
  float spin=agentData.y;
  float phase=t*(13.+k*5.)+spin*71.;
  float reach=sin(phase);
  float side=sign(part.y);
  float joint=abs(part.y);
  float jam=agentData.z;
  vec3 q=position;
  float drive=1.-.66*jam;
  if(joint>0.&&joint<2.5){
   if(joint>1.5)q.yz=bend(q.yz,.433,.15+1.18*max(0.,side*cos(phase))*drive);
   q.yz=bend(q.yz,.82,side*reach*.91*drive-.21-.32*jam);
  }else{
   if(joint>2.5){
    if(joint>3.5)q.yz=bend(q.yz,1.03,-.49-.32*spin);
    q.yz=bend(q.yz,1.32,-1.16+side*(reach*.52-.24)+.32*sin(phase*.53));
    q.x+=side*max(0.,q.z)*(.15+.24*k);
   }
   q.yz=bend(q.yz,.83,.31+.23*k+.12*reach+.34*jam);
   q.x+=.085*sin(phase*.49)*max(0.,q.y-.82);
  }
  q.y+=.079*abs(cos(phase))-.048-.21*jam;
  float yaw=route.w;
  q.xz=mat2(sin(yaw),-cos(yaw),cos(yaw),sin(yaw))*q.xz;
  p=route.xyz+q*(.00095+.00022*k);
  vec3 top=mix(vec3(.18,.072,.039),vec3(.79,.164,.059),spin);
  if(k<.18)top=vec3(.106,.129,.142);
  else if(k<.33)top=vec3(.163,.275,.288);
  else if(k<.44)top=vec3(.48,.443,.371);
  if(k>.87)top=vec3(.55,.371,.201);
  pigment=part.x<1.5?top:part.x<2.5?mix(vec3(.257,.239,.171),vec3(.68,.568,.43),k):part.x<3.5?vec3(.085,.103,.125)*(.7+spin):vec3(.041,.037,.035);
  edge=part.x<2.5?.6+k*.4:.12;
  pigment+=vec3(.89,.24,.047)*agentData.w;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`)
 material.side=T.DoubleSide
 const meshes=[false,true].map(detail=>{
  const m=mesh(rig(detail),material)
  m.visible=m.frustumCulled=false
  return m
 })
 function front(a,t=outbreak.motion){
  const age=t-a.surge,breach=t-a.broken
  return Math.min(a.gate-.001,Math.max(0,age*.0096))+.0114*Math.max(0,breach)
 }
 function hide(){for(const m of meshes)m.visible=false}
 function climb(gap,w,h){return Math.max(0,Math.min(1,(w+.00082-Math.abs(gap))/.00123))*h}
 function draw(x,z,d){
  hide()
  const h=outbreak.getView()
  if(!h||!h.crowd||d>1.28)return
  const g=meshes[d<.145?1:0]
  const clock=outbreak.motion
  let count=0,offset=0
  for(const a of h.arms){
   const head=front(a)
   const lure=h.siren*(a===h.sourceArm?1:-.23)
   const drift=clamp((h.age-40)/54,0,1)
   const breach=clock-a.broken
   const width=Math.max(.0036,a.width-.0007)
   const across=Math.max(5,Math.floor(width/.00067))
   const squeeze=1-T.MathUtils.smoothstep(breach,0,3.2)
   const depth=.00126-.00057*squeeze
   const dispersed=T.MathUtils.smoothstep(breach,5,19)
   const length=Math.min(.186,a.length-.006)
   const queues=h.convoys.filter(q=>q.a===a)
   const patrol=a.gate+.0048
   const lane=Math.min(.0031,a.width*.27)
   const departure=Math.max(0,h.age-12.8)
   const army=a.gate+.0113+lane*2+(a===h.exit?Math.min(.153,.006*departure*departure,.017*departure):clamp(breach*.0067,0,.074))
   const roll=T.MathUtils.smoothstep(breach,.1,1.24)
   const collision=a.gate+.012+.023*(1-roll)
   for(let i=0;i<a.column;i++){
    const [u,v,k,b]=seeds[offset+i]
    if(k<drift*.946)continue
    const row=Math.floor(i/across)
    const side=((i%across)+.15+.7*u)/across-.5
    const jostle=.00013*Math.sin(clock*6+k*42)
    const wave=.00133*Math.sin(side*8+clock*2.7+a.index)+.00073*Math.sin(clock*4+side*16)
    const flank=Math.abs(side)*2
    const lag=flank*flank*(.0043+.0045*b)+Math.pow(row*.022,1.35)*.006*(k+.52)
    const pace=1+dispersed*(.24*k-.093)
    let s=head*pace-(row+v)*depth+wave*(1-squeeze*.66)+jostle-lag
    s-=Math.min(.027,Math.max(0,breach)*.0021)*b*.81
    if(i%11===0)s-=v*.023
    if(a.open)s=Math.min(s,a.gate-.00071-b*.00061)
    if(s<.0007)continue
    if(s>length)s=.001+(s-length)%(length-.001)
    const attract=lure*(1-Math.min(1,Math.abs(s-h.noise)*24))
    const off=side*width*(1-.27*attract)-.14*width*attract+jostle+.00032*Math.sin(clock*2.7+k*23+s*247)
    const [X,Z,r]=atDistance(a,s)
    const U=X-Math.sin(r)*off,V=Z+Math.cos(r)*off
    if(Math.abs(U-x)>Math.max(.079,d*1.25)||Math.abs(V-z)>Math.max(.079,d*1.25))continue
    const heap=squeeze*clamp(1-(a.gate-s)/.009,0,1)*clamp((a.column-60)/240,0,1)
    let y=heap*heap*(.0018+.0031*b)*(.63+.4*Math.sin(10*side+clock*1.6))
    if(Math.abs(off+lane)<.00105)y+=climb(s-patrol,.0024,.00155)
    if(off<0)for(const q of queues){
     if(Math.abs(q.offset+off)>.00102)continue
     for(const car of q.cars){
      if(Math.abs(car.pos-s)>.004)continue
      y=Math.max(y,climb(s-car.pos,.0005*car.size,.001*roadModels[car.style][3]))
     }
    }
    if(!a.open&&Math.abs(off-a.width*.21)<.00117)y=Math.max(y,climb(s-collision,.00274,.00184))
    if(Math.abs(off-lane)<.00126)y=Math.max(y,climb(s-army,.003,.00274))
    if(a===h.arms[0]&&h.age>=7){
     if(Math.abs(off+.0012)<.00178)y=Math.max(y,climb(s-.0034,.0023,.00157))
     if(Math.abs(off-.0014)<.00168)y=Math.max(y,climb(s-.007,.0024,.00157))
    }
    const heat=a===h.arms[0]&&h.age<38?Math.max(0,1-Math.abs(s-.005)*98)*(.4+.23*Math.sin(clock*11+i)):0
    stream.setXYZW(count,U,ground(U,V)+.000074+y,V,r-.54*attract+.32*(u-.5)+(.18+.85*drift)*Math.sin((4-3*drift)*clock+i))
    traits.setXYZW(count,k,b,Math.max(heap,squeeze*.21),heat)
    count++
   }
   offset+=a.population
  }
  stream.needsUpdate=traits.needsUpdate=true
  g.geometry.instanceCount=count;g.visible=count>0
 }
 return {draw,hide,front}
})()
