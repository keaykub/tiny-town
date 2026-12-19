const gardens=new T.BufferGeometry()
const greenery=[],sizeGarden=[]
for(let n=0;n<1650000;n++){
 const x=rnd()*17-8.5,z=rnd()*40-19,i=fieldAt(x,z)
 if(data[i]<131||data[i+1]<16&&data[i+2]>164)continue
 const y=ground(x,z)
 if(apron(x,z,.028)||y<.035||y>.41)continue
 const r=.005+rnd()**2*.011
 greenery.push(x,y+r*.40,z)
 sizeGarden.push(r,rnd())
}
for(let i=0;i<raw.length;){
 const n=raw[i]&255
 for(let j=0;j<5;j++){
  const u=i+1+2*Math.floor(rnd()*n),x=raw[u]/1000+(rnd()-.5)*.054,z=raw[u+1]/1000+(rnd()-.5)*.054
  const y=ground(x,z),r=.004+rnd()**2*.009
  if(!apron(x,z,.028)&&y>.025){
   greenery.push(x,y+r*.37,z)
   sizeGarden.push(r,rnd())
  }
 }
 i+=1+n*2
}
gardens.setAttribute('position',new T.Float32BufferAttribute(greenery,3))
gardens.setAttribute('info',new T.Float32BufferAttribute(sizeGarden,2))
const plantings=new T.Points(gardens,shader(`
varying vec3 green;
varying float randomId;
void main(){
 vec2 a=gl_PointCoord*2.-1.;
 float n=noise(a*5.+randomId*164.)*.63+noise(a*13.+randomId*65.)*.37;
 vec4 leaf=leaves(gl_PointCoord,randomId);
 if(leaf.a<.4)discard;
 float k=.64-.37*a.x-.42*a.y+n*.68;
 gl_FragColor=vec4(grade(shadeColor(mix(green*k,leaf.rgb*vec3(.88,.71,.66),.73),shadeAt(p))),1.);
}`,`
attribute vec2 info;
varying vec3 green;
varying float randomId;
void main(){
 p=position;
 randomId=info.y;
 vec3 m=texture2D(cityMap,vec2(.5+p.x/20.,.5-p.z/46.)).rgb;
 if(length((p.xz-vec2(-3.694,15.28))*vec2(.74,1.))<.117||(focusDistance<4.8&&distance(p.xz,lampOrigin)<.32+.093*info.y)||m.r>.14||m.g>.29||m.b>.1||distance(cameraPosition,position)>15.+info.y*11.){
  gl_Position=vec4(2.,2.,2.,1.);
  gl_PointSize=1.;
  return;
 }
 green=mix(vec3(.072,.153,.107),vec3(.37,.405,.149),info.y*.92);
 if(focusDistance<4.)p.xz+=gustAt(p.xz)*info.x*.13;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=info.x*1.25*scale/gl_Position.w;
}`))
scene.add(plantings)
