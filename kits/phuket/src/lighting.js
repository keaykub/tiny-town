const lightSize=innerWidth<700?1536:3072
const sunlight=new T.OrthographicCamera(-1,1,1,-1,.1,125)
sunlight.layers.set(2)
const lightBuffer=new T.WebGLRenderTarget(lightSize,lightSize)
lightBuffer.depthTexture=new T.DepthTexture(lightSize,lightSize,T.UnsignedIntType)
const depthOnly=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
const lightMatrix=new T.Matrix4()
const lightCenter=new T.Vector3(0,1000,0)
const priorSun=new T.Vector3()
let shadowRadius=0,countdown=0,lastPhase=-1
Object.assign(uniforms,{shadowImage:{value:lightBuffer.depthTexture},lightMatrix:{value:lightMatrix},shadowRadius:{value:1},shadowPixel:{value:1/lightSize}})
function castShadows(x,y,z,d){
 const r=clamp(d*.71,.12,35)
 const target=new T.Vector3(x,y,z)
 const moved=priorSun.distanceToSquared(uniforms.lightVector.value)>.00017||target.distanceTo(lightCenter)>.16*r||Math.abs(shadowRadius-r)>r*.23
 if(!moved&&lastPhase===phase&&(pan.moving||countdown<=0))return
 if(!moved&&lastPhase===phase&&--countdown>0)return
 lastPhase=phase
 shadowRadius=r
 uniforms.shadowRadius.value=r
 lightCenter.copy(target)
 sunlight.left=sunlight.bottom=-r
 sunlight.right=sunlight.top=r
 priorSun.copy(uniforms.lightVector.value)
 sunlight.position.copy(priorSun).multiplyScalar(62).add(target)
 sunlight.lookAt(target)
 sunlight.updateProjectionMatrix()
 sunlight.updateMatrixWorld()
 lightMatrix.multiplyMatrices(sunlight.projectionMatrix,sunlight.matrixWorldInverse)
 scene.overrideMaterial=depthOnly
 renderer.setRenderTarget(lightBuffer)
 renderer.render(scene,sunlight)
 scene.overrideMaterial=null
 renderer.setRenderTarget(null)
}
const targetImage=new T.WebGLRenderTarget(1,1,{samples:renderer.capabilities.isWebGL2&&innerWidth>850?2:0})
targetImage.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const panImage=new T.WebGLRenderTarget(1,1)
panImage.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const display=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
const optics={worldAxes:{value:new T.Matrix3()},eyeOrigin:{value:camera.position},roadNoise:{value:grain},viewUp:{value:new T.Vector3()},projection:{value:new T.Vector2()},storm:uniforms.rainfall,time:uniforms.t,frameImage:{value:targetImage.texture},zImage:{value:targetImage.depthTexture},pixel:{value:new T.Vector2()},clip:{value:new T.Vector2()},focus:{value:1},evening:{value:1},dark:{value:0},effect:{value:1}}
const finish=new T.ShaderMaterial({uniforms:optics,vertexShader:`
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`,fragmentShader:`
uniform sampler2D frameImage,zImage,roadNoise;
uniform vec3 eyeOrigin;
uniform mat3 worldAxes;
uniform vec2 pixel,clip;
uniform float focus,evening,dark,effect,storm,time;
uniform vec3 viewUp;
uniform vec2 projection;
varying vec2 v;
float depthAt(vec2 q){
 float z=textureLod(zImage,q,0.).x;
 return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
}
void main(){
 vec4 original=texture2D(frameImage,v);
 if(original.a<.01){gl_FragColor=vec4(0.);return;}
 vec3 c=original.rgb;
 float z=depthAt(v);
 float blur=effect*smoothstep(.24,.89,abs(z/focus-1.))*mix(2.12,1.05,smoothstep(.28,1.9,focus));
 vec3 acc=c*2.,glow=vec3(0.);
 float total=2.,occ=0.;
 vec2 ray=vec2(.88,.47);
 for(int i=0;i<12;i++){
  float k=(float(i)+.5)/12.;
  ray=mat2(-.7374,.6755,-.6755,-.7374)*ray;
  vec2 q=ray*pixel;
  vec4 s=textureLod(frameImage,v+q*(.68+blur*sqrt(k)),0.);
  acc+=s.rgb*s.a;
  total+=s.a;
  vec3 halo=textureLod(frameImage,v+q*(2.+k*13.),0.).rgb;
  glow+=max(halo-vec3(.66,.54,.43),vec3(0.))*max(0.,halo.r-.4);
  float diff=(z-depthAt(v+q*(2.+k*10.)))/z;
  occ+=smoothstep(.001,.011,diff)*(1.-smoothstep(.02,.065,diff));
 }
 c=mix(c,acc/total,.29+.67*smoothstep(.1,1.7,blur));
 c*=1.-.037*occ;
 if(original.a<.988&&focus<2.){
  float wet=clamp((1.-original.a)*1.493,0.,1.);
  vec3 inc=normalize(vec3((v*2.-1.)/projection,-1.));
  vec3 rayDir=reflect(inc,viewUp);
  vec3 start=inc*(z/-inc.z);
  vec3 world=eyeOrigin+worldAxes*start;
  vec2 noiseA=texture2D(roadNoise,world.xz*32.3).xy-.5;
  vec2 noiseB=texture2D(roadNoise,world.xz*9.37+vec2(.024,-.016)*time).zw-.5;
  rayDir.xy+=noiseA*(.041-.029*wet)+noiseB*storm*.019;
  float stepSize=z*.008;
  vec3 spec=vec3(0.);
  float strength=0.;
  for(int j=1;j<=16;j++){
   float s=float(j);
   vec3 samplePoint=start+rayDir*stepSize*(s+.29*s*s);
   if(samplePoint.z>=-.0001)break;
   vec2 q=.5-projection*samplePoint.xy/(2.*samplePoint.z);
   if(min(q.x,q.y)<0.||max(q.x,q.y)>1.)break;
   float delta=-samplePoint.z-depthAt(q);
   if(delta>0.&&delta<z*(.016+.011*s)){
    vec4 hit=textureLod(frameImage,q,0.);
    if(hit.a<.985)continue;
    vec2 spread=pixel*(1.65-wet+.033*s);
    spec=hit.rgb*.4+.15*(textureLod(frameImage,q+spread,0.).rgb+textureLod(frameImage,q-spread,0.).rgb+textureLod(frameImage,q+vec2(-spread.x,spread.y),0.).rgb+textureLod(frameImage,q+vec2(spread.x,-spread.y),0.).rgb);
    strength=1.-smoothstep(8.,17.,s);break;
   }
  }
  c=mix(c,spec,wet*strength*(.196+.415*pow(1.-abs(dot(inc,viewUp)),2.)));
 }
 c+=glow*(.038+.15*dark);
 c+=vec3(.047,.029,.009)*evening*smoothstep(.14,1.,v.y);
 c=mix(c,(c-.32)*1.09+.325,.76);
 c*=vec3(1.026+.073*evening,1.036,1.-.012*evening);
 c+=vec3(.008,.025,.043)*(1.-smoothstep(.0,.35,c.g));
 c*=1.-.38*dot(v-.5,v-.5);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`})
display.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
function film(distance){
 const target=pan.moving?panImage:targetImage
 const scale=pan.moving?Math.min(.84,Math.sqrt(1250000/(canvas.width*canvas.height))):1
 const w=Math.max(1,Math.round(canvas.width*scale)),h=Math.max(1,Math.round(canvas.height*scale))
 if(w!==target.width||h!==target.height)target.setSize(w,h)
 uniforms.scale.value=h*1.74
 optics.frameImage.value=target.texture
 optics.zImage.value=target.depthTexture
 optics.pixel.value.set(1/w,1/h)
 optics.worldAxes.value.setFromMatrix4(camera.matrixWorld)
 optics.viewUp.value.set(0,1,0).applyQuaternion(camera.quaternion.clone().invert())
 optics.projection.value.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5])
 optics.focus.value=distance
 optics.clip.value.set(camera.near,camera.far)
 optics.evening.value=(1-uniforms.day.value-uniforms.night.value)*(1-air.cloud*.75)
 optics.dark.value=uniforms.night.value
 renderer.setRenderTarget(target)
 renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 renderer.render(display,lens)
}
