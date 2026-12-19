const hillNormals=[]
function crown(x,z,r,id){
 const y=ground(x,z)
 if(apron(x,z,.04)||y<.038)return
 const summit=onSummit(x,z)
 if(summit<.078||summit<.172&&x>-3.71&&Math.abs(z-15.28-(x+3.72)*.091)<(x>-3.586?.072:.037)||Math.hypot(x+4.34,z-21.82)<.102)return
 if(summit<.65||Math.hypot(x+4.34,z-21.82)<.35)r=Math.min(r,.021)
 const dx=(ground(x-.023,z)-ground(x+.023,z))/.046
 const dz=(ground(x,z-.023)-ground(x,z+.023))/.046
 const k=1/Math.sqrt(1+dx*dx+dz*dz)
 if(k<.205&&id>.75)return
 hillNormals.push(Math.round(dx*k*126),Math.round(dz*k*126))
 r*=1.04-.08*k
 trees.push(x,y+r*.241,z)
 params.push(r,id)
}
for(let j=0;j<1470000;j++){
 const x=rnd()*20-10,z=rnd()*45-22.5,i=fieldAt(x,z)
 if(data[i]<136||data[i+2]<rnd()*241||data[i+1]>82)continue
 const r=.019+rnd()**2*.043
 crown(x,z,r,rnd())
 if(data[i+2]>128)for(let u=0;u<2;u++)crown(x+(rnd()-.5)*.057,z+(rnd()-.5)*.057,.012+rnd()*.029,rnd())
}
for(const [cx,cz,r,n] of [[-3.72,15.28,.72,13300],[-4.34,21.82,.57,5800]]){
 for(let i=0;i<n;i++){
  const d=Math.sqrt(rnd())*r,a=rnd()*Math.PI*2
  const x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d
  if(data[fieldAt(x,z)+1]>86&&onSummit(x,z)>.34)continue
  crown(x,z,.011+rnd()*.015,rnd())
 }
}
const jungle=new T.BufferGeometry()
jungle.setAttribute('position',new T.Float32BufferAttribute(trees,3))
jungle.setAttribute('info',new T.Float32BufferAttribute(params,2))
jungle.setAttribute('slopeInfo',new T.Int8BufferAttribute(hillNormals,2,true))
scene.add(new T.Points(jungle,shader(`varying vec3 c;
varying float id,lit,screenRadius;
void main(){
 vec2 uv=gl_PointCoord;
 float angle=(fract(id*73.73)-.5)*1.47;
 vec2 st=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*(uv-.5)+.5;
 vec4 leaf=leaves(clamp(st,.006,.994),id);
 if(leaf.a<.38||max(abs(st.x-.5),abs(st.y-.5))>.496)discard;
 vec2 local=uv*2.-1.;
 float edge=dot(local,local);
 float dapple=dot(leaf.rgb,vec3(.26,.62,.12));
 float rim=1.04-.23*local.y-.19*edge;
 float detail=smoothstep(2.,19.,screenRadius);
 vec3 tint=leaf.rgb*vec3(.92,.72,.66);
 vec3 b=mix(c*(.59+dapple*.84),mix(tint,c*(.29+1.62*dapple),.64),.46+detail*.41);
 b*=rim*(.62+lit*.5);
 b=mix(b,vec3(dot(b,vec3(.29,.54,.17))),.119);
 b+=vec3(.078,.058,.017)*smoothstep(.39,.63,dapple)*lit;
 b+=vec3(.007,.026,.034)*max(0.,.45-dapple);
 gl_FragColor=vec4(grade(shadeColor(b,shadeAt(p)*.42)),1.);
}`,`attribute vec2 info,slopeInfo;
uniform vec3 responseCenter;
varying vec3 c;
varying float id,lit,screenRadius;
void main(){
 p=position;id=info.y;
 if(responseCenter.z>.5&&distance(p.xz,responseCenter.xy)<.057){
  gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
 }
 vec3 urban=texture2D(cityMap,vec2(.5+p.x/20.,.5-p.z/46.)).rgb;
 float dist=distance(cameraPosition,p);
 if(urban.r+urban.g>.1&&distance(p.xz,vec2(-3.72,15.28))>.39||dist<.093&&focusDistance<.38||dist>24.+id*24.&&id<.57){
  gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
 }
 vec3 normalHill=normalize(vec3(slopeInfo.x,sqrt(max(.009,1.-dot(slopeInfo,slopeInfo))),slopeInfo.y));
 lit=clamp(dot(lightVector,normalHill),0.,1.);
 vec3 forestColor=texture2D(land,coord(p)).rgb;
 vec2 grove=texture2D(grain,p.xz*.021).rg;
 float canopyBand=grove.r*.43+texture2D(grain,p.xz*.079).r*.29+id*.28;
 c=mix(vec3(.047,.146,.099),vec3(.273,.335,.111),smoothstep(.22,.82,canopyBand));
 c=mix(c,forestColor,.26)*(.76+.25*id+.125*grove.g);
 float diameter=info.x*mix(.93,1.23,grove.g);
 p.y+=diameter*(.046+.16*id);
 if(dist<6.)p.xz+=gustAt(p.xz)*diameter*(.024+.03*id);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 screenRadius=diameter*scale/gl_Position.w;
 gl_PointSize=clamp(1.32*screenRadius,1.,209.);
}`)))
