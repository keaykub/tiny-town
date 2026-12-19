@roofs.js
const districtMaterial=shader(`
uniform vec3 roofOrigin;
varying float scorch,ignition;
varying vec3 tint;
varying vec2 face;
void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float diffuse=max(0.,dot(n,lightVector));
 float cityShade=texture2D(land,coord(p)).g;
 vec3 c=tint*(vec3(.58,.61,.68)+diffuse*vec3(.69,.56,.34))*(.78+.53*cityShade);
 float grit=noise(p.xz*670.+p.y*670.);
 vec3 lights=vec3(0.);
 if(face.y<-3.){
  vec2 tileUV=vec2(face.x,face.y+50.)*vec2(218.,187.);
  float tiled=step(tint.b*1.36,tint.r);
  vec3 clay=scan(tileUV,10.);
  vec3 tin=scan(tileUV*1.37,12.);
  vec3 roof=mix(tin*2.1,clay*vec3(1.71,2.68,3.81),tiled);
  float rust=noise(p.xz*277.)*.31+noise(p.xz*83.)*.69;
  float seams=1.-smoothstep(.000025,.00014,mod(face.x,.0045));
  c*=mix(vec3(1.),roof,.81)*(.73+.15*grit+.32*rust-.22*seams);
  c+=vec3(.19,.15,.11)*pow(max(0.,dot(n,normalize(normalize(cameraPosition-p)+lightVector))),24.)*(1.-tiled);
 }else if(face.y<-.995){
  c*=.78+.15*grit+.19*noise(p.xz*105.);
  float seam=smoothstep(.12,.23,abs(fract(face.x*1870.)-.5));
  c*=.91+.12*seam;
 }else{
  float kind=fract(tint.g*15.);
  vec2 wallUV=vec2(face.x*183.,face.y*.72);
  vec3 lime=scan(wallUV,8.);
  float stains=noise(vec2(face.x*671.,face.y*.74))*.6+noise(wallUV*3.1)*.4;
  c*=.47+.93*lime.r+.13*(stains-.5);
  c=mix(c,c*vec3(.53,.59,.52),(.22+.49*stains)*(1.-smoothstep(-.1,.36,face.y)));
  c*=1.-.23*smoothstep(.71,.99,fract(face.y))*stains;
  vec2 grid=face*vec2(mix(212.,386.,kind),1.);
  vec2 s=fract(grid);
  float pane=step(.23,s.x)*step(s.x,.76)*step(.23,s.y)*step(s.y,.73)*step(0.,face.y);
  float shop=(1.-step(1.,face.y))*step(.005,face.y);
  float storefront=step(.12,s.x)*step(s.x,.88)*step(.04,s.y)*step(s.y,.77);
  float arch=step(.0,s.y)*step(s.y,.52+sqrt(max(0.,.15-(s.x-.5)*(s.x-.5)))*.63)*step(.105,s.x)*step(s.x,.895);
  pane=mix(pane,mix(storefront,arch,step(.55,kind)),shop);
  float frame=step(abs(s.x-.5),.025)+step(abs(s.y-.54),.027);
  pane*=1.-clamp(frame*.62,0.,1.);
  float farWall=smoothstep(.96,3.4,distance(cameraPosition,p));
  pane=mix(pane,.33,farWall);
  float trim=step(.936,s.y)+.34*step(.865,s.y);
  float lamp=step(.55,noise(floor(grid)+floor(p.xz*48.)));
  float shade=step(.71,s.y)*step(s.y,.88)*shop;
  vec3 glass=mix(vec3(.09,.13,.14),vec3(.27,.33,.36),lamp);
  float shutter=step(.12,s.x)*step(s.x,.88)*step(.2,s.y)*step(s.y,.76)*(1.-shop);
  float slat=sin(s.y*137.)*(1.-smoothstep(.01,.03,fwidth(face.y)));
  vec3 wood=mix(vec3(.08,.21,.18),vec3(.31,.16,.085),step(.45,kind))*(.84+.21*slat);
  c=mix(c,wood,.82*shutter);
  vec3 ray=reflect(normalize(p-cameraPosition),n);
  float exterior=pow(1.-abs(dot(normalize(p-cameraPosition),n)),2.);
  glass=mix(glass,vec3(.62,.76,.84),clamp(.025+ray.y*.37+exterior*.5,0.,.58));
  glass*=.69+.34*step(.2,fract(s.x*4.));
  c=mix(c,glass,pane*.83)*(1.-trim*.25);
  c*=.87+.13*smoothstep(.0,.08,abs(s.y-.77));
  c+=vec3(.21,.18,.14)*step(.167,s.y)*step(s.y,.208)*(1.-shop)*step(.09,s.x)*step(s.x,.91);
  c=mix(c,mix(vec3(.16,.32,.28),vec3(.53,.2,.08),kind),shade*.88);
  float column=step(.91,fract(grid.x*.5));
  float segment=floor(grid.x*.5);
  float paintId=noise(vec2(segment*7.9,tint.r*522.));
  vec3 wash=mix(vec3(.53,.83,.89),vec3(1.11,.72,.56),smoothstep(.05,.83,paintId));
  wash=mix(wash,vec3(1.,1.,.96),smoothstep(.78,.94,paintId));
  c*=mix(wash,vec3(1.),.26+pane*.69)*(.81+.27*paintId);
  float room=noise(floor(grid)*vec2(5.,13.)+tint.gb*84.);
  float curtain=step(.48,room)*step(.17+room*.66,s.y+.5*(1.-abs(2.*s.x-1.)));
  c=mix(c,vec3(.61,.48,.34)*(.46+.42*diffuse),curtain*pane*.75);
  c+=vec3(.15,.085,.023)*powerAt(p.xz)*pane*smoothstep(.68,.95,room)*(1.-day);
  c=mix(c,vec3(.92,.86,.71),column*.47);
  c*=.71+.24*smoothstep(0.,.79,face.y)+grit*.08;
  float closure=crisis*shop*storefront*step(distance(p.xz,shutCenter.xy),.17)*smoothstep(.0,.05,s.y-.8*(1.-shutCenter.z));
  c=mix(c,vec3(.187,.221,.248)*(.76+.19*cos(s.y*139.)+.12*grit),closure);
  lights=(1.-closure)*pane*lamp*vec3(1.,.61,.24)*(.03+night*.78)*(.78+.19*noise(grid*vec2(4.,2.)));
 }
 float ash=smoothstep(.18,.71,scorch+.25*(grit-.5));
 c=mix(c,c*.14+vec3(.035,.024,.017)*grit,ash);
 lights*=powerAt(p.xz)*(1.-ash);
 float ember=ignition*smoothstep(.39,.89,grit+.31*sin(t*6.+p.y*670.));
 lights+=vec3(1.29,.294,.028)*ignition*(.41+.88*ember);
 c=shadeColor(c,shadeAt(p)*.79);
 float heat=1.-smoothstep(.002,.017,distance(p,roofOrigin));
 gl_FragColor=vec4(grade(c)+lights+heat*vec3(.93,.26,.033)*(.6+.27*sin(t*9.+p.x*500.)+.15*cos(t*17.)),1.);
}`,`attribute vec3 colorB;attribute vec2 detail;
uniform vec4 faults[8];varying float scorch,ignition;
varying vec3 tint;varying vec2 face;
void main(){
 p=position;face=detail;tint=colorB;
 scorch=0.;ignition=0.;
 if(crisis>.5){
  for(int i=0;i<8;i++){
   vec4 q=faults[i];
   float amount=(1.-smoothstep(.004,.023,distance(q.xyz,p)))*abs(q.w);
   scorch=max(scorch,amount);
   if(q.w>0.)ignition=max(ignition,amount);
  }
  if(detail.y< -3.||detail.y>1.)p.y-=scorch*scorch*.0046;
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
districtMaterial.side=T.DoubleSide
const cells=new Map(),raw=new Int16Array(blockData.buffer)
for(let i=0;i<raw.length;){
 const count=raw[i]&255
 const u=Math.floor(raw[i+1]/1250),v=Math.floor(raw[i+2]/1250),key=u*100+v
 if(!cells.has(key))cells.set(key,{x:(u+.5)*1.25,z:(v+.5)*1.25,ids:[]})
 cells.get(key).ids.push(i)
 i+=1+count*2
}
const roofs=[0x934529,0xa55637,0x803a25,0x904023,0xb16542,0xb1987c,0x937861,0x786452,0x6b6964,0x55585a,0x68848b,0x9caaa9,0xd1c8b9,0xcfbe9f]
const plasters=[0xf0dfbf,0xc7b491,0xb4c5bf,0xa49382,0xb69b7b,0x97b0b0,0xd89c7a,0xd1c9af,0xb4a796,0xdcc391]
function hasGables(x,z,floors,seed,paint){
 const core=Math.abs(x-3.95)<.69&&Math.abs(z-9.51)<.62
 const patong=Math.abs(x+5.55)<.64&&Math.abs(z-8.52)<.86
 return (core||patong||floors<3&&seed%4!==0&&Math.abs(x-3)<2.7&&Math.abs(z-10)<3.2)&&((paint>>16)>(paint&255)*1.36||floors<5&&seed%6!==0)
}
function district(cell){
 const points=[],paint=[],details=[],indices=[]
 function vertex(p,y,color,u,v){
  points.push(p.x,y,p.y)
  paint.push(color>>16,(color>>8)&255,color&255)
  details.push(u,v)
  return points.length/3-1
 }
 for(const id of cell.ids){
  const count=raw[id]&255,floors=raw[id]>>8
  const poly=[]
  let floor=0,low=100
  for(let j=0;j<count;j++){
   const x=raw[id+2*j+1]/1000,z=raw[id+2*j+2]/1000,y=ground(x,z)
   poly.push(new T.Vector2(x,z))
   floor=Math.max(floor,y)
   low=Math.min(low,y)
  }
  if(apron(poly[0].x,poly[0].y,.036)||onSummit(poly[0].x,poly[0].y)<.135||low<.005||floor-low>.061)continue
  const seedB=(id*1664525+1013904223)>>>0
  const a=roofs[(seedB>>>6)%roofs.length],b=plasters[(seedB>>8&255)%plasters.length]
  const top=floor+.00375*floors+.00083
  const length=poly[0].distanceTo(poly[1]),width=poly[1].distanceTo(poly[2])
  const pitched=count===4&&width*length<.00093&&floors<4&&seedB%11!==1
  if(pitched&&width>length)poly.push(poly.shift())
  for(let j=0;j<count;j++){
   const l=poly[j],r=poly[(j+1)%count],w=l.distanceTo(r)
   const base=Math.max(-.98,floors-(top-low+.002)/.00375)
   const o=vertex(l,low-.002,b,0,base)
   vertex(r,low-.002,b,w,base)
   vertex(r,top,b,w,floors)
   vertex(l,top,b,0,floors)
   indices.push(o,o+1,o+2,o,o+2,o+3)
  }
  if(Math.abs(poly[0].x-3.95)<.59&&Math.abs(poly[0].y-9.51)<.5||Math.abs(poly[0].x+5.55)<.48&&Math.abs(poly[0].y-8.52)<.73){
   const side=T.ShapeUtils.isClockWise(poly)?1:-1
   for(let j=0;j<count;j++){
    const l=poly[j],r=poly[(j+1)%count],length=l.distanceTo(r)
    if(length<.004)continue
    const normal=new T.Vector2(l.y-r.y,r.x-l.x).normalize().multiplyScalar(side)
    const cornice=(level,out,hue,drop)=>{
     const outerL=l.clone().addScaledVector(normal,out),outerR=r.clone().addScaledVector(normal,out)
     const k=vertex(l,level,hue,0,-1)
     vertex(r,level,hue,length,-1)
     vertex(outerR,level-drop,hue,length,-1)
     vertex(outerL,level-drop,hue,0,-1)
     vertex(outerL,level-drop-.00031,hue,0,-1)
     vertex(outerR,level-drop-.00031,hue,length,-1)
     indices.push(k,k+1,k+2,k,k+2,k+3,k+2,k+3,k+4,k+2,k+4,k+5)
    }
    cornice(top-.00012,.00047,0xe3d6be,0)
    if(floors>1&&length>.006){
     const bays=Math.max(1,Math.round(length/.0052))
     const cloth=[0x356055,0xa34029,0xd4af6e,0x35536a,0xe1d6b8]
     for(let m=0;m<bays;m++){
      const tone=cloth[(seedB+j+Math.floor(m*.51))%cloth.length]
      const a=l.clone().lerp(r,(m+.032)/bays),b=l.clone().lerp(r,(m+.968)/bays)
      const k=vertex(a,floor+.00361,tone,0,-1)
      vertex(b,floor+.00361,tone,.0047,-1)
      a.addScaledVector(normal,.00138);b.addScaledVector(normal,.00138)
      vertex(b,floor+.00303,tone,.0047,-1)
      vertex(a,floor+.00303,tone,0,-1)
      vertex(a,floor+.00282,tone,0,-1)
      vertex(b,floor+.00282,tone,.0047,-1)
      indices.push(k,k+1,k+2,k,k+2,k+3,k+2,k+3,k+4,k+2,k+4,k+5)
     }
    }
    if(floors>2)cornice(top-.0037,.00064,0xe8d9be,0)
   }
  }
  const first=points.length/3
  for(let j=0;j<count;j++)vertex(poly[j],top,a,poly[j].x,-50+poly[j].y)
  if(pitched){
   const [p0,p1,p2,p3]=poly
   const l=p0.clone().lerp(p3,.5),r=p1.clone().lerp(p2,.5)
   const hip=(seedB%3===0)?.024:.19
   const peak=top+Math.min(.004,Math.min(width,length)*.28)
   const m=vertex(l.clone().lerp(r,hip),peak,a,l.x,-50+l.y)
   const n=vertex(r.clone().lerp(l,hip),peak,a,r.x,-50+r.y)
   const k=first
   indices.push(k,k+1,n,k,n,m,k+1,k+2,n,k+2,k+3,m,k+2,m,n,k+3,k,m)
  }else{
   const faces=T.ShapeUtils.triangulateShape(poly,[])
   for(const face of faces)indices.push(first+face[0],first+face[1],first+face[2])
   const rowHouse=hasGables(poly[0].x,poly[0].y,floors,seedB,a)
   if(rowHouse)gables(poly,faces,top,a,vertex,indices)
   if(!rowHouse&&seedB%4!==0&&faces.length&&floors>=2){
    const face=faces.reduce((best,f)=>Math.abs(T.ShapeUtils.area(f.map(i=>poly[i])))>Math.abs(T.ShapeUtils.area(best.map(i=>poly[i])))?f:best)
    const p=poly[face[0]].clone().add(poly[face[1]]).add(poly[face[2]]).multiplyScalar(1/3)
    const r=Math.min(.0022,...face.map(j=>p.distanceTo(poly[j])*.27))
    if(r>.00057){
     const u=poly[1].clone().sub(poly[0]).normalize().multiplyScalar(r)
     const v=new T.Vector2(-u.y*.63,u.x*.63)
     const k=points.length/3
     for(let layer of [0,1])for(let [x,z] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
      vertex(p.clone().addScaledVector(u,x).addScaledVector(v,z),top+layer*.0017,layer?0xdedacc:0x777266,0,-1)
     }
     for(let i=0;i<4;i++){
      const j=k+i,l=k+(i+1)%4
      indices.push(j,l,j+4,l,l+4,j+4)
     }
     indices.push(k+4,k+5,k+6,k+4,k+6,k+7)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('colorB',new T.Uint8BufferAttribute(paint,3,true))
 g.setAttribute('detail',new T.Float32BufferAttribute(details,2))
 g.setIndex(indices)
 const block=mesh(g,districtMaterial)
 block.layers.enable(2)
 countdown=2
 return block
}
@skyline.js
