const $=s=>document.querySelector(s), clamp=T.MathUtils.clamp
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.prepend(renderer.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.03,360)
@surface.js
const [land,field,cityMap,satellite]=maps
satellite.anisotropy=8
cityMap.anisotropy=8
land.anisotropy=field.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8)
let seed=505
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const grain=new T.DataTexture(Uint8Array.from({length:256*256*4},()=>rnd()*256),256,256)
grain.wrapS=grain.wrapT=T.RepeatWrapping
grain.magFilter=T.LinearFilter
grain.minFilter=T.LinearMipMapLinearFilter
grain.generateMipmaps=true
grain.needsUpdate=true
@streets.js
@pavements.js
const uniforms={lampOrigin:{value:lampAtlas.center},wearMap:{value:roadWear.map},lampMap:{value:lampAtlas.map},blockMap:{value:blocks.map},blockOrigin:{value:blocks.center},blockSpan:{value:1},surfaces:{value:materialStack},satellite:{value:satellite},focusDistance:{value:92},streetAtlas:{value:streetAtlas},center:{value:center},cityMap:{value:cityMap},land:{value:land},field:{value:field},grain:{value:grain},t:{value:0},night:{value:0},day:{value:0},scale:{value:1}}
@canopy.js
Object.assign(uniforms,{
 windDir:{value:new T.Vector2()},windTravel:{value:new T.Vector2()},windPower:{value:0},
 rainfall:{value:0},wetness:{value:0},cloudAmount:{value:.29},
 sunVector:{value:new T.Vector3()},moonVector:{value:new T.Vector3()},lightVector:{value:new T.Vector3()}
})
const networkPixels=new Uint8Array(512*768)
const networkMap=new T.DataTexture(networkPixels,512,768,T.RedFormat)
networkMap.minFilter=networkMap.magFilter=T.LinearFilter
networkMap.needsUpdate=true
uniforms.gridLoss={value:networkMap}
uniforms.crisis={value:0}
uniforms.stormFlash={value:0}
uniforms.shutCenter={value:new T.Vector3(100,100,0)}
uniforms.outage={value:0}
uniforms.faults={value:Array.from({length:8},()=>new T.Vector4(200,0,200,0))}
const atmosphere=`
uniform vec2 windDir,windTravel;
uniform float windPower,rainfall,wetness,cloudAmount;
uniform vec3 sunVector,moonVector,lightVector;
float cloudField(vec2 q){
 vec2 a=(q-windTravel)*.38;
 vec2 b=mat2(1.74,-1.29,1.29,1.74)*a+13.4;
 vec2 c=mat2(1.68,1.37,-1.37,1.68)*b+12.3;
 return .544*texture2D(grain,a/256.).r+.267*texture2D(grain,b/256.).r+.129*texture2D(grain,c/256.).r+.06*texture2D(grain,(c*2.27-windTravel*.66)/256.).r;
}
float cloudOpacity(float n){
 float k=.685-.53*cloudAmount;
 return smoothstep(k-.053,k+.233,n);
}
vec2 gustAt(vec2 root){
 float swell=sin(dot(root,vec2(96.,-59.))-t*1.76)+.38*sin(dot(root,vec2(-36.,78.))+t*4.);
 return windPower*(windDir*(.61+.295*swell)+vec2(-windDir.y,windDir.x)*.16*sin(root.y*47.+t*2.48));
}
`
const shared=`

uniform sampler2D foliage,beaches;
vec2 shoreAt(vec2 xz){
 vec2 uv=(xz*vec2(72.,-72.)+vec2(720.5,1656.5))/vec2(1441.,3313.);
 vec2 beach=textureLod(beaches,uv,0.).rg;
 return vec2((beach.r*255.-128.)/437.,smoothstep(0.,.86,beach.g));
}
vec4 leaves(vec2 uv,float id){
 float i=floor(id*16.);
 return texture2D(foliage,(uv+vec2(mod(i,4.),floor(i*.25)))/4.);
}
uniform vec2 center,blockOrigin,lampOrigin;
vec2 lampUV(vec2 q){return (q-lampOrigin)*vec2(1.,-1.)/${furnitureSpan}+.5;}
uniform sampler2D blockMap,lampMap,wearMap;
uniform float blockSpan;
uniform mat4 lightMatrix;
uniform float shadowRadius,shadowPixel;
uniform sampler2D shadowImage,satellite,streetAtlas,cityMap,land,field,grain;
uniform float focusDistance,t,night,day,scale;
uniform sampler2D gridLoss;
uniform float crisis,outage,stormFlash;
uniform vec3 shutCenter;
float powerAt(vec2 loc){
 if(crisis<.5)return 1.;
 vec2 block=floor(loc*33.);
 float cut=texture2D(gridLoss,(block+.5)/vec2(33.*32.,33.*48.)+.5).r;
 float phase=fract(dot(block,vec2(.657,.481)));
 float drop=smoothstep(.08+.43*phase,.24+.44*phase,cut);
 float flicker=step(.34,sin(t*22.+phase*18.))*4.*drop*(1.-drop);
 return (1.-drop)*(1.-.81*flicker)*(1.-outage);
}
${groundShaders}
${atmosphere}
varying vec3 p;
vec2 coord(vec3 v){return vec2(.5+v.x/36.,.5-v.z/56.);}
float noise(vec2 v){return texture2D(grain,v/256.).x;}
vec2 photoUV(vec3 q){return vec2(.5+q.x/21.,.5-q.z/46.6);}
float shadeAt(vec3 q){
 vec3 a=(lightMatrix*vec4(q,1.)).xyz*.5+.5;
 float edge=max(abs(a.x-.5),abs(a.y-.5));
 if(edge>=.5)return 0.;
 float bias=shadowRadius*shadowPixel*.023+.000001;
 float v=0.;
 for(int i=0;i<4;i++){
  vec2 offset=vec2(float(i%2)-.5,float(i/2)-.5)*shadowPixel*1.4;
  v+=step(textureLod(shadowImage,a.xy+offset,0.).r+bias,a.z);
 }
 return .25*v*(1.-smoothstep(.38,.5,edge))*(1.-night);
}
vec3 shadeColor(vec3 c,float k){
 return mix(c,c*vec3(.52,.62,.75)+vec3(.014,.024,.039),k);
}
vec3 grade(vec3 c){
 c=mix(c,c*vec3(.97,1.15,1.28)+vec3(.04,.05,.05),day);
 c=mix(c,c*vec3(.16,.29,.48)+vec3(.006,.023,.058),night);
 float haze=smoothstep(focusDistance*.97,focusDistance*1.85+2.8,distance(cameraPosition,p));
 vec3 mist=mix(vec3(.717,.704,.67),vec3(.621,.738,.795),day);
 c=mix(c,mist*(1.-night*.84),.39*haze);
 float pressure=smoothstep(.39,.96,cloudAmount);
 vec2 projected=p.xz+sunVector.xz*max(.5,5.1-p.y)/(.115+max(.0,sunVector.y));
 float cloud=cloudOpacity(cloudField(projected));
 c*=1.-(.195*cloud+.115*pressure)*(1.-night);
 c=mix(c,vec3(dot(c,vec3(.24,.61,.15)))*vec3(.837,.953,1.086),pressure*.47);
 float curtain=1.-exp(-.33*distance(cameraPosition,p)/max(.24,focusDistance*.73));
 c=mix(c,vec3(.48,.565,.634)*(1.-night*.81),rainfall*curtain*.615);
 c+=stormFlash*(c*vec3(.84,.93,1.12)+vec3(.104,.141,.168));
 return mix(c,vec3(.35,.48,.57)*(1.-night*.75),smoothstep(53.,132.,distance(cameraPosition,p))*.16);
}
`
const basic=`void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
function shader(f,v=basic){
 return new T.ShaderMaterial({uniforms,vertexShader:shared+v,fragmentShader:shared+f})
}
function mesh(g,m,parent=scene){
 const o=new T.Mesh(g,m)
 parent.add(o)
 if(m.isMeshStandardMaterial||g===terrain)o.layers.enable(2)
 return o
}
function plane(nx,nz){return new T.PlaneGeometry(36,56,nx,nz).rotateX(-Math.PI/2)}
const onSummit=(x,z)=>Math.hypot((x+3.704)*.81,z-15.28)
for(let iz=0;iz<673;iz++)for(let ix=0;ix<433;ix++){
 const r=onSummit(ix/12-18,iz/12-28)
 const i=iz*433+ix
 if(r<.32)height[i]=Math.round(T.MathUtils.lerp(7690,height[i],T.MathUtils.smoothstep(r,.159,.32)))
 const capeDist=Math.hypot(ix/12-18+4.34,iz/12-28-21.82)
 if(capeDist<.158)height[i]=Math.round(T.MathUtils.lerp(555,height[i],T.MathUtils.smoothstep(capeDist,.081,.158)))
}
const terrain=plane(432,672)
for(let i=0;i<height.length;i++)terrain.attributes.position.setY(i,height[i]/5000)
const landSurface=shader(`
uniform vec4 distress;
uniform vec3 burn;
void main(){
 vec2 uv=coord(p);
 vec3 c=texture2D(land,uv).rgb;
 vec3 N=normalize(cross(dFdx(p),dFdy(p)));
 float cameraRange=distance(cameraPosition,p);
 vec3 m=texture2D(field,uv).rgb;
 vec3 photo=texture2D(satellite,photoUV(p)).rgb;
 float lush=smoothstep(.01,.12,photo.g-photo.r);
 photo=mix(photo,c,smoothstep(.58,.91,photo.b)*(1.-m.g));
 vec3 basePhoto=photo*mix(vec3(1.07,.97,.81),vec3(.93,1.24,.79),lush);
 float lum=dot(c,vec3(.24,.65,.11));
 c=mix(c,basePhoto*(.73+lum*1.23),.63*smoothstep(.51,.56,m.r));
 float g=noise(p.xz*52.);
 c*=.85+g*.29;
 vec2 st=vec2(.5+p.x/20.,.5-p.z/46.);
 vec3 district=texture2D(cityMap,st).rgb;
 if(any(lessThan(st,vec2(0.)))||any(greaterThan(st,vec2(1.))))district=vec3(0.);
 vec2 local=(p.xz-center)*vec2(.15625,-.15625);
 float nearRoad=(1.-smoothstep(.38,.495,max(abs(local.x),abs(local.y))))*(1.-smoothstep(5.5,11.8,distance(cameraPosition,p)));
 vec4 roadPixel=texture2D(streetAtlas,local+.5);
 vec2 fineUv=(p.xz-blockOrigin)*vec2(1.,-1.)/blockSpan;
 float sharp=(1.-smoothstep(.39,.493,max(abs(fineUv.x),abs(fineUv.y))))*(1.-smoothstep(3.3,4.8,focusDistance));
 roadPixel=mix(roadPixel,texture2D(blockMap,fineUv+.5),sharp);
 vec3 roadDetail=roadPixel.rgb;
 float street=district.r*(1.-nearRoad);
 float cover=district.b;
 float shadow=district.g;
 vec3 roof=mix(vec3(.47,.23,.13),vec3(.78,.77,.70),smoothstep(.38,.91,cover));
 float grit=noise(p.xz*450.)-.5;
 float garden=noise(p.xz*80.)*.6+noise(p.xz*37.)*.4;
 float blend=noise(p.xz*8.)*.53+noise(p.xz*32.)*.47;
 mat2 rot=mat2(.8,-.6,.6,.8);
 vec3 turf=mix(scan(p.xz*4.1,0.),scan(rot*p.xz*9.7,0.),blend);
 vec3 paving=mix(scan(p.xz*19.,2.),scan(rot*p.xz*8.7,2.),blend);
 vec3 sand=scan((p.xz+noise(p.xz*11.)*.002)*27.,4.);
 float closeUp=1.-smoothstep(3.,19.,cameraRange);
 float built=smoothstep(.03,.55,m.g+district.g*.33);
 float steep=smoothstep(.22,.73,1.-abs(N.y));
 vec3 vegetation=mix(turf*vec3(.69,.87,.63),paving*vec3(1.14,1.08,1.01),built);
 vec3 cliff=stone(p,N);
 float highland=smoothstep(.137,.39,p.y)*(1.-smoothstep(.1,.43,m.g));
 float erosion=noise(rot*p.xz*48.)*.26+noise(p.xz*13.)*.43+noise(p.xz*4.8)*.31;
 float exposure=smoothstep(.14,.62,1.-abs(N.y)+.52*(erosion-.46));
 vec3 understory=mix(turf*vec3(.58,.72,.53),vec3(.069,.134,.074),.38+.4*m.b);
 vec3 mossy=mix(cliff*vec3(.83,.783,.676),understory,.49*m.b);
 vec3 slope=mix(understory,mossy,exposure);
 vec3 detailed=mix(mix(vegetation,cliff*.83,steep),slope,highland);
 detailed*=1.+highland*(.68*max(0.,dot(N,lightVector))-.34+grit*.21);
 float coastBand=1.-smoothstep(.51,.551,m.r+grit*.004+blend*.006);
 float shoreSlope=smoothstep(.865,.994,abs(N.y));
 float west=1.-smoothstep(-4.,-2.,p.x);
 float strands=max(shoreSlope,.87*west)*(1.-smoothstep(.12,.57,m.b));
 vec3 coastal=mix(stone(p,N)*vec3(.68,.65,.59),sand*vec3(1.37,1.23,1.07),strands);
 detailed=mix(detailed,coastal,coastBand*(1.-.94*built*smoothstep(.007,.03,p.y)));
 float wet=1.-smoothstep(.001,.018,p.y);
 detailed*=.86+.35*lum+.19*garden-.29*wet;
 c=mix(c,detailed,clamp(closeUp*(.64+.17*built)+.32*coastBand,0.,.97));
 c*=.91+garden*.13+grit*.08;
 c=mix(c,photo*(.74+.72*lum),m.g*.44*(1.-closeUp));
 float rockLine=smoothstep(.54,.89,exposure*.72+erosion*.47+grit*.24);
 vec3 escarpment=mix(vec3(.097,.17,.097),cliff*vec3(.589,.603,.537),rockLine);
 escarpment*=.76+.36*erosion+.28*grit+.18*(noise(p.xz*134.)-.5);
 c=mix(c,escarpment,highland*(.31+.44*exposure)*m.b);
 c*=1.+highland*(.46*dot(N,lightVector)-.196)*(.58+.42*erosion);
 c*=1.-shadow*.44;
 vec2 strand=shoreAt(p.xz);
 float back=strand.x+.008*(blend-.5)+.004*(garden-.5)+.002*grit;
 float sandWidth=mix(.052,.118,1.-smoothstep(-4.2,-2.6,p.x));
 float beach=strand.y*(1.-smoothstep(sandWidth-.021,sandWidth+.014,back));
 float fringe=strand.y*smoothstep(sandWidth-.029,sandWidth+.052,back+.038*(garden-.5));
 c=mix(c,turf*vec3(.59,.69,.43),fringe*(1.-built*.87)*.66);
 if(beach>.001){
  float tide=.004*sin(p.z*22.+p.x*17.+t*1.34)+.002*sin(p.x*63.+p.z*51.-t*1.72);
  float swash=mix(strand.x,p.y/.082,1.-smoothstep(.007,.024,abs(strand.x)))-tide;
  float damp=(1.-smoothstep(.006,.031,swash+.004*grit))*.84+.16*wetness;
  vec3 dunes=scan(rot*p.xz*6.2,4.);
  float sandGrain=dot(mix(dunes,sand,.54),vec3(.32,.57,.11));
  float ripples=sin(back*753.+noise(p.xz*112.)*4.7+blend*5.);
  vec3 grains=vec3(.98,.814,.60)*(.522+.57*sandGrain+.155*(garden-.5)+grit*.059+.019*ripples);
  grains=mix(grains,grains*vec3(.62,.664,.712)+vec3(.047,.064,.08),damp);
  float foam=1.-smoothstep(.0002,.0053,abs(swash+.0012*grit));
  grains=mix(grains,vec3(.95,1.,1.),foam*(.48+.35*grit));
  c=mix(c,grains,beach);
 }
 c=mix(c,roof*(.76+g*.42),smoothstep(.025,.52,cover)*smoothstep(4.,10.,distance(cameraPosition,p)));
 vec3 asphalt=mix(vec3(.32,.32,.30),vec3(.69,.64,.55),smoothstep(.53,.97,street));
 c=mix(c,asphalt*(.79+.26*g),smoothstep(.035,.59,street));
 vec3 surface=roadDetail*(.8+.44*paving.r)*(1.+(noise(p.xz*2700.)-.5)*.15);
 vec2 roadUV=fineUv+.5;
 vec3 track=texture2D(wearMap,roadUV).rgb;
 float matRoad=track.r*sharp;
 float drain=smoothstep(.62,.86,track.g);
 float tread=clamp(track.g*2.43,0.,1.)*(1.-drain);
 float tone=0.,stoneGrain=0.,paint=0.,patches=0.;
 if(matRoad>.001){
  vec2 at=p.xz*1000.;
  vec2 tile=at*.085+vec2(.073,.017)*noise(at*.12);
  vec2 tiny=rot*at*.283;
  vec3 grains=texture2D(grain,at*vec2(.075,.089)).rgb-.5;
  vec3 binder=texture(surfaces,vec3(tile,2.)).rgb;
  vec2 bump=texture(surfaces,vec3(tiny,3.)).rg-.5;
  float gritFine=texture(surfaces,vec3(tiny,2.)).g-.384;
  stoneGrain=grains.r*.29+grains.b*.13+dot(bump,vec2(.44,-.31))+gritFine*.88;
  patches=noise(at*.61)*.48+noise(at*1.57)*.31+noise(at*.177)*.21-.5;
  tone=clamp((dot(binder,vec3(.21,.66,.13))-.39)*1.28+stoneGrain+patches*.3,-.49,.43);
  float wheel=tread*(.086+.036*noise(at*1.9)+patches*.088);
  float dust=drain*(.09+.39*noise(at*3.67));
  float line=smoothstep(.45,.76,max(roadDetail.g,roadDetail.r));
  float chipped=smoothstep(.14,.38,-tone+grains.g*.24+patches*.33);
  paint=line*clamp(.93-.3*tread-.48*chipped+stoneGrain*.33,.14,1.);
  vec3 tar=mix(roadDetail,vec3(.318,.324,.33),line);
  tar*=vec3(1.065,1.024,.986)*(.961+tone-wheel-dust*.59);
  tar+=vec3(.054,.044,.024)*drain*noise(at*5.2);
  surface=mix(surface,mix(tar,roadDetail*(.946+tone*.55),paint),matRoad);
 }
 float summit=1.-smoothstep(.114,.181,length((p.xz-vec2(-3.695,15.28))*vec2(.75,1.)));
 c=mix(c,vegetation*.77,summit);
 c=mix(c,surface*(1.-shadow*.26),nearRoad*roadPixel.a*(1.-summit));
 float light=smoothstep(.65,.92,g)*m.g*.46+(street+nearRoad*roadDetail.g*roadPixel.a)*(.24+.44*noise(p.xz*105.));
 c=shadeColor(c,shadeAt(p)*.53);
 vec2 lampAt=lampUV(p.xz);
 float lampFade=1.-smoothstep(.39,.48,max(abs(lampAt.x-.5),abs(lampAt.y-.5)));
 vec3 streetMask=texture2D(lampMap,lampAt).rgb*lampFade;
 float pool=streetMask.r;
 float planted=streetMask.g*sharp*(1.-roadPixel.a);
 c=mix(c,turf*vec3(.56,.76,.41),smoothstep(.16,.78,planted+planted*grit*1.27)*.63);
 c*=1.-.63*streetMask.b*sharp;
 vec2 dx=p.xz-vec2(${stripCenter.x},${stripCenter.y});
 vec2 uvStrip=vec2(dot(dx,vec2(${stripAxis.x},${stripAxis.y})),dot(dx,vec2(${-stripAxis.y},${stripAxis.x})));
 float infield=(1.-smoothstep(.14,.212,abs(uvStrip.y-.034)))*(1.-smoothstep(${stripHalf+.01},${stripHalf+.054},abs(uvStrip.x)));
 vec3 sod=vec3(.306,.346,.189)*(.65+.52*garden+.25*grit+.061*sin(uvStrip.y*320.));
 sod=mix(sod,paving*.57,1.-smoothstep(.031,.032,abs(uvStrip.y)));
 c=mix(c,sod,infield);
 float road=sharp*nearRoad*roadPixel.a*(1.-summit)*(1.-infield);
 float film=wetness*road*mix(.22,1.,track.r);
 float puddle=0.,sparkle=0.;
 vec3 viewDir=normalize(cameraPosition-p);
 if(film>.001){
  vec2 at=p.xz*1000.;
  vec2 lands=rot*at+(texture2D(grain,at*.0044).yz-.5)*.59;
  float basin=noise(lands*.79)*.29+noise(rot*lands*1.65)*.19+noise(lands*.29)*.45+noise(at*4.16)*.07;
  basin+=.089*tread+.185*drain-.075*paint-.093*stoneGrain;
  float filled=smoothstep(.774-wetness*.293,.984-wetness*.293,basin);
  puddle=film*(.35+.64*filled);
  float fresnel=pow(1.-clamp(abs(viewDir.y),0.,1.),3.);
  vec2 rip=at*2.29;
  vec3 drop=textureLod(grain,(floor(rip)+.5)/256.,0.).rgb;
  float age=fract(t*1.82+drop.z);
  float ring=length(fract(rip)-(.26+drop.xy*.48))-age*.29;
  float rings=exp(-88.*abs(ring))*(1.-age)*rainfall*filled;
  c*=1.-film*(.203+.121*filled);
  c+=vec3(.256,.354,.433)*(film*.126+puddle*(.23+.87*fresnel+.18*rings))*(1.-.61*paint);
  if(night>.01&&blockSpan<1.4){
   vec2 axis=viewDir.xz*vec2(-1.,1.)/max(.36,viewDir.y);
   vec2 grainOffset=texture2D(grain,at*.041).rg-.5;
   vec2 q=roadUV+(grainOffset*(.00084-.0004*filled)+vec2(rings,-rings)*.00064)/blockSpan;
   vec2 stride=axis*(.00094/blockSpan);
   for(int k=1;k<=7;k++){
    float j=float(k);
    sparkle+=textureLod(wearMap,q+stride*j,0.).b*(1.-abs(j-3.7)*.21);
   }
   sparkle*=film*(.21+.38*filled)*(.97+1.74*stoneGrain+.64*rings);
  }
 }
 float rough=clamp(1.+tone*1.35+.09*paint-.12*tread,.41,1.55);
 float diffuse=pool*(.285+.75*dot(c,vec3(.28,.56,.16)))*mix(1.,rough,matRoad)*(1.+.17*puddle);
 float illum=mix(light*.72,.027*light+.022+diffuse,sharp*lampFade);
 vec3 artificial=vec3(1.32,.729,.323)*illum+vec3(1.63,.782,.259)*sparkle;
 artificial=artificial/(1.+artificial*.72);
 vec3 sheen=vec3(.036,.061,.09)*puddle*(1.32+.77*tone)*night;
 vec3 spill=vec3(0.);
 if(distress.x!=0.&&cameraRange<.65){
  vec2 r=(p.xz-distress.xy)*255.,s=(p.xz-distress.zw)*255.;
  vec2 wreck=(p.xz-burn.xy)*216.;
  spill=burn.z*vec3(1.,.28,.036)*(.74+.14*cos(t*19.))*exp(-dot(wreck,wreck))+vec3(1.,.084,.018)*(.35+.13*sin(t*7.)+.04*cos(t*17.))*exp(-dot(r,r))
    +vec3(.11,.39,1.)*(.34-.22*sin(t*7.))*exp(-dot(s,s));
 }
 gl_FragColor=vec4(grade(c)+sheen+artificial*powerAt(p.xz)*night*(1.-infield)+spill,1.-.67*puddle);
}`)
mesh(terrain,landSurface)
@coast.js
const ocean=mesh(plane(384,432),sea)
 ocean.frustumCulled=false
const base=mesh(new T.BoxGeometry(35.999,1.5,55.999),shader(`
void main(){float k=exp(p.y*2.6);gl_FragColor=vec4(grade(mix(vec3(.006,.02,.047),vec3(.015,.21,.263),k)*(.84+.22*noise(p.xz*7.))),1.);}`))
base.position.y=-.757
const sideIndices=Array.from(base.geometry.index.array)
sideIndices.splice(12,6)
base.geometry.setIndex(sideIndices)
function coarseHeight(x,z){
 let u=clamp((x+18)*12,0,431.999),v=clamp((z+28)*12,0,671.999),i=Math.floor(u)+Math.floor(v)*433
 u%=1;v%=1
 return (u+v<=1?height[i]*(1-u-v)+height[i+1]*u+height[i+433]*v:height[i+434]*(u+v-1)+height[i+1]*(1-v)+height[i+433]*(1-u))/5000
}
const ctx=document.createElement('canvas').getContext('2d')
ctx.canvas.width=1296;ctx.canvas.height=2016
ctx.drawImage(field.image,0,0)
const data=ctx.getImageData(0,0,1296,2016).data
function fieldAt(x,z){return 4*(Math.floor((z+28)*36)*1296+Math.floor((x+18)*36))}
const positions=[],colors=[],trees=[],params=[]
function tri(a,b,c,rgb,f){
 positions.push(...a,...b,...c)
 for(let i=0;i<3;i++)colors.push(rgb[0]*f,rgb[1]*f,rgb[2]*f)
}
@beachmap.js
@relief.js
@strand.js
@rocks.js
@district.js
@gardens.js
function palm(x,z,h){
 const y=ground(x,z)-.006
 const tip=[x+h*.14,y+h,z]
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,b=a+Math.PI/3
  tri([x+.00124*Math.cos(a),y,z+.00124*Math.sin(a)],[x+.00124*Math.cos(b),y,z+.00124*Math.sin(b)],tip,[.58,.36,.17],1)
 }
 for(let i=0;i<14;i++){
  const a=i*2.397,r=h*(.32+.22*rnd()),end=.15-rnd()*.55
  const leaf=(u,v)=>[tip[0]+r*(u*Math.cos(a)+v*Math.sin(a)),tip[1]+r*(u*end+Math.sin(u*Math.PI)*.23-Math.abs(v)*.28),tip[2]+r*(u*Math.sin(a)-v*Math.cos(a))]
  for(let j=0;j<7;j++){
   const t=j/7,b=(j+1)/7
   for(let s of [-1,1]){
    const color=[.36,.49,.13],f=.68+.68*rnd(),w=s*(.12-.07*t)
    tri(leaf(t,0),leaf(b,0),leaf(b,w),color,f)
    tri(leaf(t,0),leaf(b,w),leaf(t,w),color,f)
   }
  }
 }
}
for(let j=0;j<180;j++){
 const x=-5.1+rnd()*1.97,z=20.9+rnd()*1.07
 if(ground(x,z)>.095&&Math.hypot(x+4.34,z-21.82)>.24&&rnd()<.5)palm(x,z,.048+rnd()*.034)
}
const buildings=new T.BufferGeometry()
buildings.setAttribute('position',new T.Float32BufferAttribute(positions,3))
buildings.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
const walls=shader(`varying vec3 c;
void main(){
 float lit=step(.66,noise(floor(p.xz*24.)+floor(p.y*35.)));
 float windowLight=step(.49,fract(p.y*34.))*step(.44,fract((p.x+p.z)*35.))*lit;
 vec3 b=c*(1.-windowLight*.47)*(.64+.46*texture2D(land,coord(p)).g);
 gl_FragColor=vec4(grade(b)+powerAt(p.xz)*windowLight*vec3(1.,.56,.17)*(.13+night),1.);
}`,`attribute vec3 tint;varying vec3 c;void main(){p=position;if(tint.g>tint.r)p.xz+=gustAt(p.xz)*.0027;c=tint;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)
walls.side=T.DoubleSide
mesh(buildings,walls)
@forest.js

const sun=new T.DirectionalLight(0xffdfaf,2.3),sky=new T.HemisphereLight(0xfff9ec,0x4e6270,1.35)
sun.position.set(-10,7,2)
scene.add(sun,sky)
function group(x,y,z){
 const o=new T.Group()
 o.position.set(x,y,z);scene.add(o)
 return o
}
function part(parent,shape,color,x,y,z){
 const o=mesh(shape,new T.MeshStandardMaterial({color,roughness:.85}),parent)
 o.position.set(x,y,z)
 return o
}
function box(o,x,y,z,w,h,d,c){return part(o,new T.BoxGeometry(w,h,d),c,x,y,z)}
function round(o,x,y,z,w,h,d,c){
 const a=part(o,new T.SphereGeometry(1,16,12),c,x,y,z)
 a.scale.set(w,h,d)
 return a
}
const ivory=0xffefd1,gold=0xcf8335
@airliner.js
@marine.js
beachFurniture()
@nakkerd.js
@terrace.js
@harbour.js
@terminal.js
@architecture.js
const hulls=[0,1,2,3].map(k=>buildVessel(k===3?1:k,k===3))
const boats=[],moorings=[]
const traces=Array.from({length:6},()=>new T.Vector4(200,200,0,0))
uniforms.traces={value:traces}
const boatRoutes=[...plan.routes,[[-6.2,8.9],[-6.3,8.6],[-6.3,8.2],[-6.5,7.8],[-7,8],[-6.95,8.58],[-6.6,8.8]]]
for(const [index,route] of boatRoutes.entries()){
 const path=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,0,z)),true)
 const type=[2,0,0,2,3][index]
 const o=mesh(hulls[type],detailFinish)
 o.scale.setScalar([.006,.0057,.006,.0053,.0046][index])
 o.layers.enable(2)
 boats.push({path,o,length:path.getLength(),speed:[.048,.064,.071,.055,.075][index],offset:[.94,.31,.28,.6,.1][index],heading:0})
}
function moor(x,z,angle,size,type){
 const o=mesh(hulls[type],detailFinish)
 o.scale.setScalar(size);o.layers.enable(2)
 o.position.set(x,0,z)
 moorings.push({o,angle})
}
moor(.326,16.782,-.12,.0027,2)
moor(.367,16.794,-.07,.0029,0)
moor(.403,16.783,.14,.0029,1)
moor(.428,16.602,2.74,.0032,0)
moor(.389,16.616,3.13,.0034,2)
moor(.94,16.44,.6,.0041,2)
moor(.824,16.39,.42,.0034,0)
moor(.881,16.545,.53,.0037,1)
for(let j=0;j<100;j++){
 const x=.21+rnd()*2.5,z=15.2+rnd()*3.2
 if(data[fieldAt(x,z)]>102||x<.59&&Math.abs(z-16.7)<.42||x<1.85&&z<17.9)continue
 if(moorings.some(({o})=>Math.hypot(o.position.x-x,o.position.z-z)<.125))continue
 moor(x,z,.23+rnd()*.65,.0027+.0011*rnd(),j%5<3?2:j%2)
}
function seaLevel(x,z,t){
 let h=0
 for(let j=0;j<waveSet.length;j++){
  const w=waveSet[j]
  h+=Math.sin((w.x*x+w.y*z)*94-w.z+.43*Math.sin(x*39.48+j))*w.w*.012
 }
 return h
}
function floatHull(o,a,t,drive){
 const {x,z}=o.position
 const d=o.scale.x*5.6,u=Math.sin(a)*d,v=Math.cos(a)*d
 const fore=seaLevel(x+u,z+v,t),aft=seaLevel(x-u,z-v,t)
 const roll=seaLevel(x+v*.24,z-u*.24,t)-seaLevel(x-v*.24,z+u*.24,t)
 o.position.y=(fore+aft+seaLevel(x,z,t)*2)*.25
 o.rotation.set((aft-fore)/(2*d)-drive, a,clamp(roll/(.48*d),-.105,.105)*.68,'YXZ')
}
function moveFleet(t){
 for(const [i,b] of boats.entries()){
  const {path,o,length,speed,offset}=b
  const u=(offset+t*speed/length)%1
  o.position.copy(path.getPointAt(u))
  const tangent=path.getTangentAt(u)
  b.heading=Math.atan2(tangent.x,tangent.z)
  floatHull(o,b.heading,t,i===4?.026:.009)
  traces[i].set(o.position.x,o.position.z,tangent.x,tangent.z)
 }
 for(const {o,angle} of moorings)floatHull(o,angle+.044*Math.sin(.57*t+o.position.z*7.),t,0)
}
const {views}=plan
const select=$('#place'),tour=$('#tour'),canvas=renderer.domElement
views.forEach(([name],i)=>select.add(new Option(name,i)))
let panned=false,tracking=false,airTime=0,followBoat=null,anchored=false
let current=views[0].slice(1),goal=current.slice(),touring=false,elapsed=0,phase=1
const pan={last:-Infinity,moving:false,pending:false,job:null,height:null,distance:0}
function go(i){
 pan.last=-Infinity;pan.moving=pan.pending=false;pan.job=null;pan.height=null
 panned=false;select.value=i;goal=views[i].slice(1)
 document.querySelector('header p').textContent=Number(i)===0?'เกาะภูเก็ต　·　ทะเลอันดามัน':views[i][0]
 followBoat=Number(i)===18?1:Number(i)===19?4:null
 if(followBoat!==null){
  const b=boats[followBoat],p=b.o.position.lengthSq()>.01?b.o.position:b.path.getPointAt(b.offset)
  goal[0]=p.x;goal[2]=p.z
 }
 anchored=Number(i)===20
 tracking=Number(i)===8||Number(i)===11||Number(i)===36
 townUI.onView(Number(i))
 if(tracking||Number(i)===7)airTime=Number(i)===11?17.5:Number(i)===36?13:0
}
function stop(){
 touring=false;tour.textContent='▶　พาชม'
}
function toggleTour(){
 if(touring)return stop()
 touring=true;elapsed=0;go(37);tour.textContent='Ⅱ　พัก'
}
tour.onclick=toggleTour
select.onchange=()=>{stop();go(+select.value)}
$('#home').onclick=()=>{stop();go(0)}
$('#info').onclick=()=>$('dialog').showModal()
$('#hide').onclick=$('#show').onclick=()=>document.body.classList.toggle('clean')
@climate.js
function zoom(k){stop();if(outbreak.active&&['island','live','boat','heli','horde','ruins','down'].includes(outbreak.mode))outbreak.mode='free';goal[5]=clamp(goal[5]*k,townState.following?.006:tracking?.064:followBoat!==null||anchored?.052: .014,160)}
$('#plus').onclick=()=>zoom(.73)
$('#minus').onclick=()=>zoom(1.37)
onkeydown=e=>{if(e.target.tagName!=='INPUT'&&e.key.toLowerCase()==='h')$('#hide').click()}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-240,240)*.0015))}
const fingers=new Map()
canvas.onpointerdown=e=>{
 stop();canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>fingers.delete(e.pointerId)
canvas.onpointermove=e=>{
 let a=fingers.get(e.pointerId)
 if(!a)return
 const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY
 fingers.set(e.pointerId,e)
 if(fingers.size>1||e.buttons===2||e.shiftKey){
  if(!dx&&!dy)return
  if(!pan.moving){
   if(tracking||followBoat!==null||anchored||townState.following){
    goal[0]=current[0];goal[2]=current[2]
    if(followBoat!==null){
     current[3]+=boats[followBoat].heading
     goal[3]+=boats[followBoat].heading
    }
   }
   pan.moving=pan.pending=true
   pan.job=null
  }
  pan.last=performance.now()
  if(outbreak.active)outbreak.mode='free'
  panned=true
  tracking=false;followBoat=null;anchored=false
  const b=[...fingers.values()].find(v=>v.pointerId!==e.pointerId)
  if(b){
   const len=c=>Math.max(2,Math.hypot(c.clientX-b.clientX,c.clientY-b.clientY))
   zoom(len(a)/len(e))
  }
  const s=Math.sin(current[3]),c=Math.cos(current[3]),k=current[5]*.56/innerHeight/(b?2:1)
  goal[0]=clamp(goal[0]-(dx*c+dy*s)*k,-17,17)
  goal[2]=clamp(goal[2]+(dx*s-dy*c)*k,-27,27)
 }else{
  if(outbreak.active)outbreak.mode='free'
  goal[3]-=dx*.006
  goal[4]=clamp(goal[4]+dy*.005,.055,1.55)
 }
}
function resize(){
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(2950000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 uniforms.scale.value=canvas.height*1.74
}
onresize=resize;resize()
const initial=location.hash?Number(location.hash.slice(1)):37

@traffic.js
@lighting.js
@streetscape.js
@streetlife.js
@residents.js
@outbreak.js
@people.js
@stands.js
$('#lens').onclick=()=>$('#lens').classList.toggle('on')?optics.effect.value=1:optics.effect.value=0
scene.traverse(o=>{
 if(o.material?.isMeshStandardMaterial){
  o.material.onBeforeCompile=program=>{
   program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=pow(max(outgoingLight,vec3(.0)),vec3(.56));\n#include <opaque_fragment>')
  }
 }
})
const clock=new T.Clock()
@sky.js
@birds.js
@rain.js
@observer.js
@evacuation.js
@response.js
@flares.js
@surge.js
@collapse.js
@incident.js
@acoustics.js
@alarm.js
simulateTown(0,.001)
if(views[initial]){
 go(initial)
 current=goal.slice()
}
function frame(){
 const stepSeconds=Math.min(.5,clock.getDelta()),dt=Math.min(.11,stepSeconds)
 const simDt=outbreak.active?(outbreak.playing?dt*outbreak.speed:0):dt
 const t=uniforms.t.value+=simDt
 if(outbreak.active){alarm.step(dt);incident.sky()}
 advanceClimate(outbreak.active?simDt:stepSeconds)
 if(!outbreak.active)simulateTown(t,dt)
 driveWaves(simDt)
 moveFleet(t)
 if(followBoat!==null){
  const b=boats[followBoat]
  goal[0]=b.o.position.x;goal[2]=b.o.position.z
  if(Math.hypot(current[0]-goal[0],current[2]-goal[2])<.05&&current[5]<.35){
   current[0]=goal[0];current[2]=goal[2]
  }
 }
 flightSky.visible=tracking||current[5]<14.5
 if(outbreak.active)airTime=clamp(outbreak.time+34,26,45.6)
 else airTime+=simDt
 const airplane=fly(airTime)
 if(tracking){
  if(airTime>43){airTime=0;fly(0)}
  goal[0]=airplane.x;goal[1]=airplane.y;goal[2]=airplane.z
  if(Math.abs(current[0]-goal[0])<.35&&current[5]<.28){
   current[0]=goal[0];current[1]=goal[1];current[2]=goal[2]
  }
 }
 if(touring){
  elapsed+=dt
  if(elapsed>(tracking?13:8)){
   elapsed=0
   const order=[37,38,43,39,40,24,25,33,32,26,41,1,44,28,9,50,49,48,2,46,45,27,30,35,18,20,19,4,47,53,52,15,17,42,51,7,34,29,8,36,11,3,5,23,13,14,10,22,31,12,21,16,6,0]
   go(order[(order.indexOf(+select.value)+1)%order.length])
  }
  if(+select.value!==34&&+select.value!==36&&+select.value<37)goal[3]+=dt*([21,22,25,31,32,33,16].includes(+select.value)?.014:.048)
 }
 if(!pan.moving&&Math.hypot(current[0]-goal[0],current[2]-goal[2])>1.7&&goal[5]<1.4){
  current=goal.slice()
  current[5]*=1.14
 }
 if(!outbreak.active)townUI.target(dt)
 const ease=1-Math.exp(-dt*(townState.following?14:touring?1.34:6.5))
 const glidePan=pan.moving?clamp(1-Math.exp(-dt*66),.48,.9):ease
 current=current.map((v,i)=>v+(goal[i]-v)*(i===0||i===2?glidePan:ease))
 if(pan.moving&&performance.now()-pan.last>115&&Math.hypot(current[0]-goal[0],current[2]-goal[2])<current[5]*.00032){
  pan.moving=false
 }
 let [x,y,z,angle,pitch,d]=current
 if(touring){
  const flight=Math.hypot(x-goal[0],z-goal[2])
  d+=Math.min(13,flight*1.4)*Math.sin(Math.min(1,elapsed/3.6)*Math.PI)
 }
 const portrait=outbreak.active?0:clamp((1.25-camera.aspect)*1.5,0,1)*clamp((d-40)/40,0,1)
 angle+=portrait*.62
 uniforms.focusDistance.value=d
 uniforms.seaFocus.value.set(clamp(x,-17,17),clamp(z,-27,27))
 const shot=['live','heli'].includes(outbreak.mode)?outbreak.shot:outbreak.mode
 if(outbreak.active&&outbreak.playing&&['boat','heli'].includes(shot)&&!pan.moving)pan.pending=true
 updateArea(x,z,d)
 plantings.visible=d<26
 focusCity(x,z,d)
 camera.near=clamp(d*.011,.001,.48)
 const dist=outbreak.active&&d>12?d:d*(1+Math.max(0,1/camera.aspect-1)*(.72-.32*portrait))
 if(followBoat!==null)angle+=boats[followBoat].heading
 const fixedView=+select.value>=24&&+select.value!==31&&+select.value<37&&!panned
 const lift=townState.following||tracking||followBoat!==null||anchored||fixedView?0:clamp((5-d)/3,0,1)
 y+=lift*((panned?Math.max(0,ground(x,z)):ground(x,z))+Math.min(.025,d*.044)+([21,22,23].includes(Number(select.value))?.005:0)-y)
 if(outbreak.active&&['roof','boat','heli','blaze','down'].includes(shot))y=current[1]
 if(outbreak.active&&shot==='free'&&pan.height!==null&&!panned)y=pan.height
 if(panned&&pan.height!==null)y=T.MathUtils.lerp(pan.height,y,1-Math.exp(-dt*18))
 pan.height=y
 camera.position.set(x+dist*Math.sin(angle)*Math.cos(pitch),y+dist*Math.sin(pitch),z+dist*Math.cos(angle)*Math.cos(pitch))
 camera.position.y=Math.max(camera.position.y,ground(camera.position.x,camera.position.z)+(townState.following?.0016:tracking?.009:Math.min(.042,d*.098)))
 camera.lookAt(x,y,z)
 camera.setViewOffset(innerWidth,innerHeight,0,outbreak.active?0:innerHeight*.100*clamp((d-40)/45,0,1)*(1-portrait),innerWidth,innerHeight)
 const nightGlow=uniforms.night.value
 showers(t,d)
 animateCoast(t,nightGlow)
 glide(t,nightGlow,x,z,d)

 if(followBoat!==null||anchored)countdown=1

 townStands.visible=d<4.65&&Math.hypot(x-3.92,z-9.46)<3.25
 if(outbreak.active){outbreak.prepare(x,z,d);evacuation.update(x,z,d);response.update(d);surge.draw(x,z,d);collapse.draw(x,z,d);incident.draw(x,z,d);acoustics.update()}
 pedestrians(x,z,d,t)
 if(outbreak.active)signals.update(d)
 if(outbreak.active)outbreak.blocked=0
 cityTraffic(x,z,d,t,simDt)
 animateStreets(t,d)
 if(tracking||d<.23)countdown=1
 monument.geometry=camera.position.distanceTo(sanctuary.position)<.96?figures[0]:figures[1]
 castShadows(x,y,z,d)
 film(dist)
 if(outbreak.active)alarm.paint()
 else townUI.show(x,z,d,t)
}
$('#wait').hidden=true
const preset=@scenario
if(preset.zone!==null){
 $('#epicenter').value=String(preset.zone)
 outbreak.speed=preset.speed
}
if(location.search.includes('outbreak'))alarm.enter()
else if(location.search.includes('tour')||preset.tour)toggleTour()
else if(preset.zone!==null)alarm.enter()
if(location.search.includes('clean'))$('#hide').click()
renderer.setAnimationLoop(frame)
