uniforms.seaFocus={value:new T.Vector2()}
const waveSet=Array.from({length:8},()=>new T.Vector4())
uniforms.waveSet={value:waveSet}
function driveWaves(dt){
 const w=uniforms.windDir.value
 for(let i=0;i<8;i++){
  const v=waveSet[i],a=i*.78539816
  const x=Math.cos(a),z=Math.sin(a)
  const k=.57+.25*(i%3)+.104*Math.sin(i*5)
  const weight=Math.pow(.5+.5*(x*w.x+z*w.y),6)
  const height=(.036+.092*uniforms.windPower.value)*(.058+.96*weight)
  v.set(x*k,z*k,(v.z+dt*Math.sqrt(9.81*k)*(.89+.022*air.speed))%(Math.PI*2),height)
 }
}
const swells=`
uniform vec2 seaFocus;
uniform vec4 waveSet[8];
vec3 swell(vec2 a,float d){
 vec3 f=vec3(0.);
 for(int i=0;i<8;i++){
  vec4 w=waveSet[i];
  float angle=dot(w.xy,a)-w.z+.43*sin(a.x*.42+float(i));
  f+=vec3(-w.xy*cos(angle),sin(angle))*w.w;
 }
 return f*smoothstep(-1.,3.,d);
}
`
const sea=shader(swells+`
uniform sampler2D shoreRock;
uniform vec4 traces[6];
float fb(vec2 q){
 return .52*noise(q)+.31*noise(q*2.13)+.17*noise(q*4.63);
}
void main(){
 vec2 a=p.xz;
 vec2 q=a*94.;
 vec2 velocity=windTravel*18.;
 float d=(128.-texture2D(field,coord(p)).r*255.)*2.54;
 vec2 beach=shoreAt(a);
 d=mix(d,-beach.x*78.,beach.y);
 float limit=min(18.-abs(a.x),28.-abs(a.y));
 d=mix(120.,d,smoothstep(-.35,.56,limit));
 vec3 surge=swell(q,d);
 float s=fb(q*.41);
 float fine=fb(q*4.);
 vec2 chop=texture2D(grain,(q*vec2(.42,1.1)+velocity)/256.).gb-.5;
 vec2 ripple=texture2D(grain,(q*vec2(2.8,7.1)-velocity*1.5)/256.).gb-.5;
 vec2 micro=texture2D(grain,(q*vec2(14.,27.)+velocity*2.)/256.).gb-.5;
 vec2 perturb=(chop*.139+ripple*.11+micro*.069)*(.48+.72*windPower)+surge.xy*.94;
 if(rainfall>.015){
  vec2 cell=a*164.;
  vec2 r=fract(cell)-.5;
  float age=fract(2.63*t+noise(floor(cell)*.5)*17.);
  perturb+=rainfall*r*exp(-39.*abs(length(r)-.48*age))*(1.-age)*.83;
 }
 vec3 eye=normalize(cameraPosition-p);
 vec3 normal=normalize(vec3(perturb.x,1.,perturb.y));
 float depth=max(.07,surge.z+d*.107+.32*(s-.5));
 vec2 bed=q+depth*(perturb-eye.xz*.54);
 float reef=fb(bed*.155)+.37*fb(bed*.89)+.22*fb(bed*3.);
 float coral=smoothstep(.75,.99,reef)*smoothstep(4.,20.,d);
 vec3 sand=scan(bed*.25,4.)*vec3(1.19,1.22,1.02);
 vec3 bottom=mix(sand,vec3(.046,.123,.082),coral*.98);
 vec2 bend=chop*.32+perturb*.16;
 float caustic=min(abs(fb(bed*1.62+bend+t*.19)-.5),abs(fb(bed.yx*1.9-bend-t*.133)-.493));
 bottom*=.71+.38*fine+.61*exp(-caustic*54.);
 vec3 trans=exp(-depth*vec3(1.42,.531,.58));
 vec3 aqua=mix(vec3(.005,.39,.34),vec3(.004,.048,.092),smoothstep(.7,9.4,depth));
 vec3 water=mix(aqua,bottom,trans)*(.72+.45*fb(q*.07));
 vec3 ray=reflect(-eye,normal);
 float sun=1.-shadeAt(p)*.72;
 water+=vec3(.4,.64,.90)*(.026+.57*pow(1.-max(.0,dot(eye,normal)),4.));
 float spec=max(0.,dot(ray,sunVector));
 water+=mix(vec3(1.,.67,.32),vec3(.85,.94,1.),day)*(2.7*pow(spec,710.)+.16*pow(spec,71.))*sun;
 float rim=d+(s-.5)*1.35+.69*sin(.19*q.x-2.13*t)+.26*sin(q.x*1.1-t)+.15*(fine-.5);
 float wave=d*.78+t*1.83+length(windTravel)*11.+.42*sin(.73*q.x)+1.2*(s-.5)+.66*(fine-.5);
 wave+=.67*sin(.32*q.x+.43*t)+.47*sin(q.y*.58+.57*t)+.37*surge.z;
 float phase=fract(wave/6.283)*6.283;
 float front=exp(-phase*1.12)+exp((phase-6.283)*5.);
 float curl=smoothstep(.22,.68,fb(vec2(q.x*.27,q.y*.16+t*.23)));
 vec2 bubbles=q+vec2(perturb.y,-perturb.x)*1.25-velocity*.58;
 float froth=fb(bubbles*2.9)+.24*noise(bubbles*19.)+.09*noise(q*63.);
 float wake=exp(-phase*.71)*smoothstep(.45,.78,froth);
 float white=smoothstep(.23,.85,front+froth-.71+.14*curl)*(1.-smoothstep(3.+5.*curl,13.+8.*curl,d));
 white=max(white,smoothstep(.46,.84,froth+.34*exp(-abs(rim-.32)*1.7))*(1.-smoothstep(.1,4.,rim)));
 white=max(white,wake*(1.-smoothstep(6.,16.,d)));
 float contact=texture2D(shoreRock,vec2(.5+a.x/20.,.5-a.y/46.)+perturb*.00088).a;
 contact*=1.-smoothstep(9.82,9.99,abs(a.x));
 contact*=1.-smoothstep(22.82,22.99,abs(a.y));
 white=max(white,smoothstep(.46,.99,froth+contact*.43+.24*surge.z)*smoothstep(.015,.41,contact));
 white*=.54+.37*smoothstep(.35,.81,froth);
 white*=1.-beach.y*.33*smoothstep(.28,1.8,d)*(1.-front);
 white=max(white,smoothstep(.105,.267,surge.z)*smoothstep(.63,.883,froth)*smoothstep(.51,1.56,windPower));
 white*=.81+.35*windPower;
 water*=1.-contact*.41;
 for(int i=0;i<6;i++){
  vec4 boat=traces[i];
  vec2 rel=a-boat.xy;
  if(dot(rel,rel)>.225)continue;
  float size=i==5?.001:i==4?.0046:(i==1?.0057:i==3?.0053:.006);
  float l=i==5?10.:i==4?6.8:8.5;
  float w=i==5?3.8:i==4?1.17:2.3;
  vec2 dir=boat.zw;
  float along=dot(rel,dir)/size;
  float x=abs(dot(rel,vec2(-dir.y,dir.x))/size);
  float u=l-along;
  float splash=smoothstep(-1.,1.5,u)*(1.-smoothstep(17.,68.,u));
  float plume=smoothstep(1.74*l,2.41*l,u)*exp(-x/(2.44+.076*max(u,0.)))*splash;
  float ridge=w*smoothstep(-.3,6.,u)+max(u-2.,0.)*.235;
  float curlWave=abs(x-ridge+(froth-.56)*(.83+.053*max(u,0.)));
  float trail=exp(-curlWave*1.45)*splash;
  float lace=smoothstep(.28,.84,froth+noise(a*2600.+t)*.24);
  float foam=clamp(trail*.75+plume*.86,0.,1.)*(.08+.71*lace)*(.57+.43*noise(a*1650.+t));
  white=max(white,foam);
  water*=1.-.64*(1.-smoothstep(.61,1.43,length(vec2(x/(w*1.6),along/(l*1.07)))));
 }
 water*=1.+.22*surge.z+.07*sin(wave);
 water=mix(water,vec3(.94,1.045,1.09),white);
 water*=mix(vec3(.32,.53,.61),vec3(1.),sun);
 float edge=min(18.-abs(a.x),28.-abs(a.y));
 water*=1.-.38*smoothstep(10.,22.,focusDistance)*(1.-smoothstep(0.,1.,edge));
 vec2 pier=a-vec2(${chalong.x-676*chalong.scale},${chalong.z+.01});
 float strip=smoothstep(-.04,.02,pier.x)*(1.-smoothstep(1.14,1.2,pier.x));
 float glow=exp(-30.*abs(pier.y))*strip*pow(max(0.,cos(pier.x*68.3+5.*perturb.x)),3.);
 vec3 streaks=vec3(1.,.63,.21)*(.4*exp(-max(d,0.)*.25)*smoothstep(.5,.76,s)+1.42*glow)*fine;
 vec3 outputSea=sqrt(max(water,vec3(0.)))*vec3(.96,.94,.97);
 float farWater=smoothstep(4.,55.,focusDistance)*smoothstep(8.,87.,d);
 outputSea=mix(outputSea,outputSea*vec3(.23,.58,.74)+vec3(.005,.012,.039)*fb(a*2.),farWater);
 float range=distance(cameraPosition,p);
 float closeSea=1.-smoothstep(8.,15.,focusDistance);
 float gold=pow(max(dot(normalize(-eye.xz+.0001),normalize(sunVector.xz)),0.),57.)*(1.-day)*(1.-night);
 float spark=gold*smoothstep(.53,.94,fine+.19*perturb.y)*smoothstep(.0,5.,range);
 vec3 color=grade(outputSea)+night*streaks;
 vec3 farColor=mix(vec3(.234,.43,.534),vec3(.187,.495,.655),day)*(1.-night*.84);
 farColor+=vec3(.37,.184,.061)*gold+(.032+gold*.21)*vec3(1.,.77,.45)*noise(a*vec2(18.,.53));
 color=mix(color,farColor,closeSea*smoothstep(1.8,17.8,range)*.85);
 color+=vec3(.83,.48,.156)*spark*closeSea;
 vec3 mist=mix(mix(vec3(.97,.717,.539),vec3(.774,.895,.962),day),vec3(.105,.177,.282),night);
 color=mix(color,mist,closeSea*(.44*smoothstep(18.,55.,range)+.56*smoothstep(50.,97.,range)));
 color=mix(color,vec3(.48,.565,.634)*(1.-night*.81),smoothstep(.46,1.,cloudAmount)*smoothstep(2.,42.,range)*closeSea*.88);
 gl_FragColor=vec4(color,1.);
}`,swells+`
void main(){
 vec2 m=position.xz/vec2(18.,28.);
 vec2 e=sign(m)*vec2(18.,28.)-seaFocus;
 vec2 k=min(vec2(.88),vec2(max(.76,focusDistance*.47))/max(abs(e),vec2(.1)));
 vec2 r=abs(m);
 p.xz=seaFocus+e*mix(r*r*r*r,r,k)+sign(m)*smoothstep(vec2(.926),vec2(1.),r)*91.*(1.-smoothstep(10.,15.,focusDistance));
 vec2 q=p.xz*94.;
 float d=(128.-textureLod(field,coord(p),0.).r*255.)*2.54;
 vec2 beach=shoreAt(p.xz);
 d=mix(d,-beach.x*78.,beach.y);
 float edge=beach.y*(1.-smoothstep(.001,.037,abs(beach.x)));
 float swash=.004*sin(p.z*22.+p.x*17.+t*1.34)+.002*sin(p.x*63.+p.z*51.-t*1.72);
 p.y=mix(swell(q,d).z*.012,swash*.082,edge)*(1.-smoothstep(3.,11.,focusDistance));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
sea.side=T.DoubleSide
