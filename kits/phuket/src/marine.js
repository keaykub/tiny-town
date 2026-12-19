const detailFinish=shader(`
varying vec3 pigment,q;
varying float coating;
void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 vec3 V=normalize(cameraPosition-p),L=lightVector;
 float shadow=shadeAt(p);
 float light=max(0.,dot(n,L));
 vec3 base=pigment;
 float polish=.05;
 vec2 uv=vec2(q.z+.56*q.x,q.y+.74*q.x);
 float grainy=noise(uv*52.);
 vec3 emission=vec3(0.);
 if(coating<1.5&&coating>.5){
  vec3 wood=scan(uv.yx*vec2(.37,.25),14.);
  float worn=smoothstep(.66,.89,.36*grainy+.64*noise(uv*3.));
  base=mix(base*(.43+wood*1.45),wood,.13+.44*worn);
  polish=.16;
 }else if(coating>1.5&&coating<2.5){
  polish=.42;
  base*=.82+.22*grainy;
 }else if(coating>2.5&&coating<3.5){
  float fresnel=pow(1.-abs(dot(n,V)),2.);
  vec3 ray=reflect(-V,n);
  base=mix(base,vec3(.54,.74,.8),clamp(.17+.39*ray.y+.31*fresnel,0.,.76));
  emission=night*vec3(.74,.42,.17)*(.55+.2*noise(floor(q.yz*2.)));
  polish=.85;
 }else if(coating>3.5&&coating<4.5){
  emission=base*(.45+2.25*night);
 }else if(coating>4.5&&coating<5.5){
  base*=.76+.39*noise(uv*96.);
  polish=0.;
 }else if(coating>7.5){
  float pulse=.5+.5*sin(t*10.+(coating-8.)*3.14159);
  emission=base*(.32+3.4*pulse*pulse);
 }else if(coating>6.5&&coating<7.5){
  vec3 pavement=scan(q.xz*.139,2.);
  float lane=abs(q.z);
  float tread=1.-smoothstep(.28,.83,abs(abs(lane-2.91)-1.04));
  float slab=step(6.,lane);
  base*=mix(.42,.75,slab)+.33*pavement.r-.072*tread;
  base*=.935+.106*noise(q.xz*.716)+.04*noise(q.xz*11.);
  float dx=mod(q.x+736.,40.)-20.;
  float lamp=exp(-.02*dx*dx-.044*pow(abs(lane-5.62),2.));
  base*=1.-.15*wetness;
  emission=vec3(.64,.37,.115)*night*lamp*(.57+pavement.r+.12*wetness);
  polish=.065+.11*wetness;
 }else if(coating>5.5){
  base*=.78+.52*scan(uv*.28,8.).r;
 }
 vec3 c=base*(vec3(.49,.56,.65)+light*vec3(.75,.63,.49)+.12*n.y)*(.93+.14*grainy);
 c+=vec3(1.,.86,.65)*polish*pow(max(0.,dot(n,normalize(L+V))),36.);
 c=shadeColor(c,shadow);
 gl_FragColor=vec4(grade(c)+emission,1.);
}`,`
attribute vec3 ink;
attribute float skin;
varying vec3 pigment,q;
varying float coating;
void main(){
 q=position;coating=skin;pigment=ink;
 if(skin>4.5&&skin<5.5)q.x+=.087*sin(t*6.+q.z*4.3+q.y*2.);
 p=(modelMatrix*vec4(q,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
detailFinish.side=T.DoubleSide
const stock={
 block:new T.BoxGeometry().toNonIndexed(),
 tube:new T.CylinderGeometry(.5,.5,1,8).toNonIndexed(),
 hoop:new T.TorusGeometry(.39,.11,7,21).toNonIndexed(),
 bead:new T.SphereGeometry(.5,10,7).toNonIndexed()
}
function workshop(){
 const xyz=[],ink=[],skin=[]
 const mat=new T.Matrix4(),up=new T.Vector3(0,1,0),vec=new T.Vector3()
 function vertex(x,y,z,c,k){
  xyz.push(x,y,z);ink.push(c>>16,c>>8&255,c&255);skin.push(k)
 }
 function quad(a,b,c,d,col,k=0){
  for(const v of [a,b,c,a,c,d])vertex(v[0],v[1],v[2],col,k)
 }
 function solid(g,x,y,z,w,h,l,c,k=0,rot=new T.Quaternion()){
  mat.compose(new T.Vector3(x,y,z),rot,new T.Vector3(w,h,l))
  const buf=g.attributes.position
  for(let j=0;j<buf.count;j++){
   vec.fromBufferAttribute(buf,j).applyMatrix4(mat)
   vertex(vec.x,vec.y,vec.z,c,k)
  }
 }
 function bar(a,b,d,c,k=2){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),len=v.length()
  if(len<.0001)return
  solid(stock.tube,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,d,len,d,c,k,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function block(...args){solid(stock.block,...args)}
 function ring(x,y,z,d,c,tilt=0,roll=0){
  solid(stock.hoop,x,y,z,d,d,d,c,0,new T.Quaternion().setFromEuler(new T.Euler(tilt,roll,0)))
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('ink',new T.Uint8BufferAttribute(ink,3,true))
  g.setAttribute('skin',new T.Uint8BufferAttribute(skin,1))
  return g
 }
 return {bar,block,solid,quad,ring,finish}
}
function buildVessel(style,driver=false){
 const {bar,block,quad,ring,solid,finish}=workshop()
 const fishing=style===0,tail=style===1,yacht=style===2
 const white=0xf1ede0,steel=0xb2bbbc,iron=0x333c3f,line=0xd7c490,glass=0x0e2932
 const width=fishing?2.42:tail?1.18:2.05
 const length=tail?6.8:8.5
 const teak=0xaa6231,gunwale=tail?0xcf7726:fishing?0x166358:0xe5e6e0
 const heightAt=u=>tail?.64+1.05*Math.pow(Math.abs(u),4)+u*.44:1.17+.17*u+(fishing?.66:.41)*Math.pow(Math.max(u,0),3)
 const breadth=u=>width*(1-.19*u*u-.12*Math.pow(Math.max(-u,0),5)-.68*Math.pow(Math.max(u,0),2.65))
 function station(u,v,s){
  const d=1-v
  return [s*breadth(u)*(1-.14*d-.77*d*d*d),-1.08+(heightAt(u)+1.08)*v,u*length*(1-d*(u>0?.16:.045))]
 }
 const sides=[-1,1]
 for(let s of sides){
  const bands=tail?[0x4b3024,0x70261e,0x842b24,0xaa5c31,0x874124,0x984728,0xcb7927,0x0c7778,0xf7be3e,0x85401d]:fishing?[0x63231d,0x8e241e,0xab3524,0x9c3521,0x1a3233,0x137c7a,0x118881,0x29a092,0xe7d2a1,0x136164]:[0x4a3731,0x622925,0x713327,0x182935,0x234159,0x194057,0xf2efdc,0xebe8da,0x11374c,0xfefcf5]
  for(let j=0;j<32;j++){
   const u=j/16-1,v=u+.0625
   for(let k=0;k<10;k++){
    const a=station(u,k/10,s),b=station(v,k/10,s),c=station(v,(k+1)/10,s),d=station(u,(k+1)/10,s)
    quad(a,b,c,d,bands[k],yacht?2:1)
    if(k>4&&!yacht)bar(c,d,k===9?.115:.026,k===9?teak:0x543323,1)
   }
   const a=station(u,1,s),b=station(v,1,s)
   const deck=p=>[p[0]*.96,p[1]-(tail?.38:.31),p[2]]
   quad(a,b,deck(b),deck(a),gunwale,1)
   quad(deck(a),deck(b),[0,deck(b)[1],b[2]],[0,deck(a)[1],a[2]],teak,1)
   if(!tail){
    const lift=(p,h)=>[p[0],p[1]+h,p[2]]
    if(j%2===0||j===31)bar(a,lift(a,.74),.055,steel)
    for(let h of [.36,.74])bar(lift(a,h),lift(b,h),.047,steel)
   }
  }
 }
 for(let u of [-1,1])for(let j=0;j<10;j++)quad(station(u,j/10,-1),station(u,j/10,1),station(u,(j+1)/10,1),station(u,(j+1)/10,-1),j<5?0x772922:gunwale,1)
 for(let i=-4;i<=4;i++){
  const x=i*width*.165
  block(x,tail?.304:.94,0,width*.16,.086,length*1.17,i%2?0xb57b44:0xa96938,1)
 }
 if(tail){
  if(driver){
   const denim=0x263c4a,skin=0xb67b53
   block(0,.6,-4.92,1.45,.095,.36,teak,1)
   solid(stock.bead,-.15,1.13,-4.93,.53,.86,.42,0x137b94)
   solid(stock.bead,-.15,1.682,-4.9,.294,.37,.321,skin)
   bar([-.15,1.767,-4.9],[-.15,1.84,-4.9],.59,0xab7438,1)
   solid(stock.bead,-.15,1.85,-4.9,.387,.247,.39,0xd5b365)
   for(let s of sides){
    const x=-.15+s*.13
    bar([x,.752,-4.87],[x,.68,-4.412],.214,denim)
    bar([x,.68,-4.412],[x,.362,-4.36],.143,denim)
    bar([x,1.41,-4.93],[x+s*.17,1.09,-4.71],.161,0x145168)
    bar([x+s*.17,1.09,-4.71],[x+.04,1.227,-4.37],.097,skin)
    bar([x,1.41,-4.88],[x,.92,-4.75],.124,0xf67a1b)
   }
  }
  for(let j=-4;j<=4;j++)block(0,.54,j*1.05,1.78,.085,.245,teak,1)
  for(const s of sides)for(const z of [-3.5,-.35,2.8])bar([s*.975,.48,z],[s*.94,2.18,z],.057,steel)
  for(let j=0;j<16;j++){
   const z=-3.65+j*.42
   for(const s of sides){
    quad([0,2.41,z],[0,2.41,z+.42],[s*1.09,2.16,z+.42],[s*1.09,2.16,z],j%4===0?0x1f5b7c:0x287ca0)
    block(s*1.07,2.1,z+.21,.044,.17,.42,j%2?0xf0e0ba:0x155077)
   }
  }
  bar([0,1.,6.55],[0,2.99,7.19],.205,0x9d522a,1)
  for(let i=0;i<6;i++){
   const col=[0xd5271c,0xf1b100,0x27a655,0xff7988,0xffcf32,0xc93319][i]
   bar([0,1.92+i*.13,6.91+i*.04],[0,2.07+i*.13,6.96+i*.04],.34,col)
   quad([0,2.12+i*.13,6.92],[0,2.26+i*.13,6.88],[.19*i-.51,1.45+i*.14,5.23],[.19*i-.56,1.32+i*.14,5.3],col,5)
  }
  block(0,1.27,-6.3,.99,.82,1.27,iron,2)
  for(const s of sides){
   for(let i=0;i<4;i++)bar([s*.39,1.65,-6.7+.25*i],[s*.6,1.22,-6.83+.25*i],.124,steel)
   bar([s*.6,1.22,-6.1],[s*.6,1.22,-6.99],.141,0x574d3e)
   ring(s*.517,1.38,-6.26,.612,0x393a36,0,Math.PI/2)
   for(let j=-3;j<=2;j++)block(s*.74,.67,j*1.05,.064,.23,.16,0x573e25,1)
  }
  for(let i=0;i<6;i++)block(.16,1.75,-6.79+i*.18,.73,.16,.12,steel,2)
  bar([-.35,1.51,-6.48],[-.55,2.08,-7.46],.13,iron)
  bar([0,1.26,-6.41],[.37,-.37,-10.2],.116,iron)
  bar([0,1.26,-6.41],[0,1.53,-4.02],.08,steel)
  for(let i=0;i<5;i++)block(0,.78,-2.9+i*.61,.77,.27,.46,0xf16b1c)
  ring(0,.88,3.84,.77,0xe96019,Math.PI/2)
 }else{
  const z0=fishing?-2.6:-.52,w=fishing?1.81:1.61
  const tier=(y,w,d,h,paint)=>{
   block(0,y,z0,w*2,h,d,paint,1)
   for(const s of sides){
    for(let j=0;j<5;j++){
     const z=z0+d*((j+.5)/5-.5)
     block(s*(w+.025),y+.04,z,.08,h*.68,d*.161,glass,3)
     block(s*(w+.086),y-.33*h,z,.1,.068,d*.19,white)
    }
    for(let j=-1;j<2;j++)block(j*w*.61,y+.04,z0+s*(d/2+.021),w*.52,h*.69,.071,glass,3)
   }
   block(0,y+h/2+.065,z0,2*w+.43,.16,d+.54,white)
   for(let s of sides)block(s*(w+.221),y+h/2+.009,z0,.056,.19,d+.54,gunwale,1)
  }
  block(0,1.4,z0,2*w,.99,5.19,fishing?0x117978:white,1)
  tier(2.48,w,5.16,1.31,fishing?0xf0d19b:white)
  if(fishing)tier(3.96,1.37,3.33,1.33,0x0c7373)
  for(const s of sides){
   for(let i=0;i<5;i++){
    const z=-6+i*2.68,x=s*(breadth(z/length)+.115)
    const h=heightAt(z/length)
    bar([x-s*.17,h+.38,z-.19],[x,h-.09,z],.044,line)
    bar([x-s*.17,h+.38,z+.19],[x,h-.09,z],.044,line)
    if(fishing)ring(x,h-.25,z,.82,0x1b2124,0,1.57)
    else bar([x,h+.08,z],[x,h-.56,z],.25,white)
   }
   ring(s*(w+.118),1.69,z0-.66,.79,0xf16b1e,0,1.57)
   for(let z of [-7.8,6.6])bar([s*1.1,1.13,z],[s*1.1,1.56,z],.16,iron)
  }
  const mz=fishing?1.4:1.22,my=fishing?8.75:15.75
  bar([0,.91,mz],[0,my,mz],.16,fishing?0xb78041:steel)
  bar([0,my-.43,mz],[0,1.96,8.48],.034,line)
  for(const s of sides){
   bar([0,my-.5,mz],[s*1.69,1.4,-6.43],.031,line)
   bar([0,my-1.42,mz],[s*width*.91,1.29,1.15],.026,steel)
   bar([0,my*.71,mz],[s*2.08,my*.71,mz],.072,steel)
   bar([s*2.08,my*.71,mz],[0,my-.2,mz],.027,line)
   if(fishing){
    bar([s*1.47,1.04,.39],[s*3.68,5.96,2.82],.096,0xf0ad3d)
    bar([s*3.68,5.96,2.82],[0,8,mz],.042,line)
    bar([s*3.68,5.96,2.82],[s*2.25,1.86,4.9],.037,line)
    bar([s*1.81,3.44,-4.45],[s*1.81,5.48,-4.45],.062,steel)
    for(let j=0;j<7;j++)bar([s*1.46,3.34+j*.17,-3.71],[s*1.76,3.34+j*.17,-3.71],.036,steel)
   }
  }
  if(fishing){
   for(let j=0;j<10;j++){
    const x=j===9?0:j%3*1.12-1.13,z=j===9?5.23:Math.floor(j/3)*1.04+2.06
    block(x,1.37,z,.99,.62,.91,[0x106185,0xb89427,0x1d6960][j%3])
    block(x,1.7,z,1.05,.1,.97,0xd1ccb0)
    for(let s of sides)block(x+s*.31,1.768,z,.054,.02,.95,iron)
   }
   for(let j=0;j<8;j++)solid(stock.bead,-1.49+j*.425,1.59,-6.53,.39,.53,.39,j%2?0xf16315:0xf6be4b)
   for(let j=0;j<5;j++)ring(0,1.29+j*.079,6.43,.94,0xd5a15c,Math.PI/2)
   for(let i=0;i<5;i++)block(.57,4.786,-3.34+i*.294,1.14,.076,.274,0x163e53,2)
   for(let i=0;i<3;i++)block(-.01+i*.58,4.831,-2.75,.027,.037,1.49,steel,2)
   for(let i=0;i<6;i++)block(.57,4.831,-3.49+.294*i,1.14,.037,.026,steel,2)
   for(let s of sides){
    for(let j=0;j<4;j++)bar([s*1.35,4.684,-4.04+j*.95],[s*1.35,5.19,-4.04+j*.95],.049,steel)
    bar([s*1.35,5.19,-4.04],[s*1.35,5.19,-1.19],.053,steel)
    for(let j=0;j<5;j++)block(s*1.83,1.6,-4.78+j*.207,.089,.065,.129,0x153433)
    bar([s*2.12,6.17,mz],[s*2.12,5.91,mz],.069,steel)
    solid(stock.bead,s*2.12,5.91,mz,.235,.22,.23,0xfcd68b,4)
   }
   block(0,5.15,-2.45,1.62,.19,.271,white)
   bar([0,4.7,-2.45],[0,5.1,-2.45],.18,steel)
   for(let s of sides)bar([s*.73,4.73,-3.6],[s*.73,6.69,-3.85],.044,steel)
  }else{
   bar([0,4.22,mz],[0,4.2,-6.22],.158,white)
   for(let j=0;j<15;j++)block(0,4.4,-6+j*.46,.36,.36,.471,j%2?0x294562:0x15314d)
   bar([0,4.2,-6.22],[0,my-.21,mz],.026,line)
  }
  solid(stock.bead,0,my+.04,mz,.185,.21,.19,0xffdc96,4)
  for(const s of sides)solid(stock.bead,s*w,3.32,z0+2.32,.159,.177,.18,s<0?0xef291b:0x12df81,4)
  const pole=fishing?6.79:3.52
  bar([0,1.,-7.91],[0,pole,-7.91],.061,steel)
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const point=(a,b)=>[.16*Math.sin(a*1.13)*a/8,pole-.18*b-.036*a,-7.91-.234*a]
   quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),[0xb61b29,white,0x1b2d60,0x1b2d60,white,0xb61b29][j],5)
  }
 }
 return finish()
}
