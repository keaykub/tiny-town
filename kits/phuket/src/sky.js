const flightSky=new T.Mesh(new T.SphereGeometry(155,40,26),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
 fragmentShader:`varying vec3 direction;
 uniform sampler2D grain;
 uniform float night,day,t;
 ${atmosphere}
 void main(){
  vec3 v=normalize(direction);
  float h=max(0.,v.y);
  vec3 horizon=mix(vec3(.983,.69,.494),vec3(.76,.88,.966),day);
  vec3 sky=mix(horizon,mix(vec3(.236,.407,.63),vec3(.082,.34,.67),day),1.-exp(-h*4.85));
  vec2 q=cameraPosition.xz+v.xz*max(1.8,5.1-cameraPosition.y)/(.115+h);
  float vapor=cloudField(q);
  float detail=texture2D(grain,(q*8.-windTravel*11.)/256.).x;
  float cotton=cloudOpacity(vapor+detail*.047-.02)*smoothstep(.0,.061,h);
  float back=cloudField(q+sunVector.xz*.46);
  vec3 sunColor=mix(vec3(1.,.71,.41),vec3(1.,.976,.929),day);
  vec3 cumulus=mix(vec3(.41,.47,.595),mix(vec3(1.,.851,.705),vec3(.985,.996,1.),day),clamp(.57+3.3*(vapor-back),0.,1.));
  float thick=smoothstep(.45,1.,cloudAmount);
  cumulus=mix(cumulus,vec3(.328,.386,.45)+.32*(1.-vapor)+.39*(vapor-back),thick);
  sky=mix(sky,cumulus,cotton*.97);
  float disc=length(sunVector-v);
  sky+=sunColor*(.35*exp(-disc*4.4)+.53*exp(-disc*21.)+1.35*(1.-smoothstep(.018,.021,disc)))*(1.-cotton*.86)*(1.-thick*.94);
  vec2 stars=v.xz/(.47+h)*413.;
  float pin=step(.994,texture2D(grain,(floor(stars)+.5)/256.).r)*(1.-smoothstep(.0,.32,length(fract(stars)-.5)));
  vec3 dark=mix(vec3(.105,.177,.282),vec3(.014,.032,.088),smoothstep(0.,.43,h));
  dark+=pin*.77*smoothstep(.02,.28,h)*(1.-cotton)+.043*cotton;
  float moon=length(v-moonVector);
  dark+=vec3(.75,.86,1.)*((1.-smoothstep(.016,.018,moon))+.19*exp(-moon*26.))*(1.-cotton*.93);
  gl_FragColor=vec4(mix(mix(sky,dark,night),vec3(.48,.565,.634)*(1.-night*.81),thick*(.28+.54*exp(-h*4.))),1.);
 }`
}))
flightSky.frustumCulled=false
scene.add(flightSky)
