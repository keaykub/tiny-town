const showerMesh=(()=>{
 const g=new T.InstancedBufferGeometry()
 const quad=new T.PlaneGeometry(1,1)
 g.index=quad.index
 g.setAttribute('position',quad.attributes.position)
 const random=localRandom(193)
 const drops=new Float32Array(6200*4)
 for(let j=0;j<drops.length;j++)drops[j]=random()
 g.setAttribute('seedRain',new T.InstancedBufferAttribute(drops,4))
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
 vertexShader:`
 attribute vec4 seedRain;
 uniform vec2 windDir,windTravel;
 uniform float focusDistance,t,windPower,night,rainfall;
 varying float fade;
 varying vec2 dropUv;
 void main(){
  float span=clamp(focusDistance*1.25,.02,1.8);
  vec3 stream=vec3(windDir.x*windPower*.41,-1.,windDir.y*windPower*.41);
  float speed=(.57+seedRain.w*.41)*(.48+.49*(1.-smoothstep(.08,.56,span)));
  vec3 motion=vec3(windTravel.x*5.85,-t,windTravel.y*5.85);
  vec3 delta=fract(seedRain.xyz+motion*speed-cameraPosition/span)-.5;
  vec3 pos=cameraPosition+span*delta;
  vec3 across=normalize(cross(stream,delta)+vec3(1.e-7));
  vec3 tail=stream*position.y*speed*.028+across*position.x*.00074;
  float dist=length(delta);
  fade=(1.-smoothstep(.36,.51,dist))*smoothstep(.06,.16,dist)*(.11+.24*seedRain.w)*(.76+.24*rainfall);
  fade*=1.-smoothstep(3.4,7.6,focusDistance);
  dropUv=position.xy;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos+tail*span,1.);
 }`,
 fragmentShader:`
 varying float fade;
 varying vec2 dropUv;
 uniform float night;
 void main(){
  float a=(1.-abs(dropUv.y)*1.9)*(1.-abs(dropUv.x)*1.23);
  gl_FragColor=vec4(mix(vec3(.84,.934,1.),vec3(.53,.69,.89),night),fade*a);
 }`})
 const o=mesh(g,m)
 o.frustumCulled=false;o.renderOrder=11
 return o
})()
function showers(t,d){
 showerMesh.visible=air.rain>.012&&d<7.6
 showerMesh.geometry.instanceCount=Math.round(6200*air.rain)
}
