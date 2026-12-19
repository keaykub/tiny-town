const acoustics=(()=>{
 const b=outbreak,button=$('#audioToggle')
 let ctx,mix,noise,enabled=true,loops=[],prev=-9,lastSite=-1,lastThunder=-1,gate
 const forward=new T.Vector3(),up=new T.Vector3()
 function tone(type,hz,span,level,place,filter,slide){
  const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
  if(type==='noise'){source.buffer=noise;source.loop=true}
  else{source.type=type;source.frequency.value=hz}
  const amp=ctx.createGain(),pan=ctx.createPanner()
  pan.panningModel='equalpower';pan.distanceModel='inverse'
  pan.refDistance=28;pan.rolloffFactor=1.27
  let out=source
  if(filter){
   const f=ctx.createBiquadFilter()
   f.type=filter<0?'lowpass':'bandpass';f.frequency.value=Math.abs(filter)
   f.Q.value=filter<0?.75:2.6
   source.connect(f);out=f
  }
  out.connect(amp);amp.connect(pan);pan.connect(mix)
  function position(v){
   pan.positionX.value=v.x*1000;pan.positionY.value=v.y*1000;pan.positionZ.value=v.z*1000
  }
  const t=ctx.currentTime
  amp.gain.value=0
  if(span){
   position(place)
   amp.gain.linearRampToValueAtTime(level,t+.013)
   amp.gain.exponentialRampToValueAtTime(.0001,t+span)
   if(slide)source.frequency.exponentialRampToValueAtTime(slide,t+span)

   source.onended=()=>{source.disconnect();amp.disconnect();pan.disconnect()}
  }
  source.start(t)
  if(span)source.stop(t+span+.03)
  return {source,amp,position}
 }
 function start(){
  if(!enabled||!b.playing)return
  try{
   if(!ctx){
    ctx=new AudioContext()
    mix=ctx.createGain();mix.gain.value=0
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-17;limiter.ratio.value=6
    mix.connect(limiter);limiter.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0),rng=localRandom(300)
    for(let i=0;i<data.length;i++)data[i]=rng()*2-1
    loops=[tone('triangle',635),tone('noise',0,0,0,null,-189),tone('sawtooth',49,0,0,null,-110),tone('noise',0,0,0,null,777),tone('noise',0,0,0,null,-3700),tone('noise',0,0,0,null,207)]
    const lfo=ctx.createOscillator(),flutter=ctx.createGain()
    lfo.frequency.value=17;flutter.gain.value=.65
    const band=ctx.createGain()
    band.gain.value=.85
    lfo.connect(flutter);flutter.connect(band.gain);lfo.start()
    loops[1].source.disconnect();loops[1].source.connect(band)
    const low=ctx.createBiquadFilter()
    low.frequency.value=205;band.connect(low);low.connect(loops[1].amp)
   }
   ctx.resume()
  }catch{enabled=false;button.disabled=true;button.textContent='ไม่มีเสียง'}
 }
 function silence(){
  if(!ctx)return
  mix.gain.cancelScheduledValues(ctx.currentTime)
  mix.gain.setTargetAtTime(0,ctx.currentTime,.011)
  gate=false
 }
 function reset(){silence();prev=-9;lastSite=-1;lastThunder=-1}
 function leave(){
  reset()
  if(ctx){
   const old=ctx
   ctx=null;loops=[];noise=null
   setTimeout(()=>old.close(),120)
  }
 }
 function refresh(){
  button.setAttribute('aria-pressed',String(enabled))
  button.textContent=enabled?'เสียง 3D':'ปิดเสียงอยู่'
  if(enabled&&b.playing)start()
  else silence()
 }
 button.onclick=()=>{enabled=!enabled;refresh()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 function update(){
  if(!ctx||!enabled)return
  if(!b.playing||document.hidden){if(gate)silence();return}
  const now=ctx.currentTime
  const h=b.getView(),d=current[5],time=b.time
  if(!gate){mix.gain.setTargetAtTime(.45,now,.06);gate=true}
  const L=ctx.listener
  forward.set(0,0,-1).applyQuaternion(camera.quaternion)
  up.set(0,1,0).applyQuaternion(camera.quaternion)
  for(const axis of ['x','y','z']){
   const c=axis.toUpperCase()
   L['position'+c].value=camera.position[axis]*1000
   L['forward'+c].value=forward[axis]
   L['up'+c].value=up[axis]
  }
  function run(i,pos,gain,pitch){
   const layer=loops[i]
   layer.position(pos)
   layer.amp.gain.setTargetAtTime(gain,now,.072)
   if(pitch)layer.source.frequency.setTargetAtTime(pitch,now,.045)
  }
  run(4,camera.position,.163*air.rain*clamp(1-d/4,0,1))
  if(!h){
   for(const i of [0,1,2,3,5])run(i,camera.position,0)
   prev=time;lastSite=-1;return
  }
  const a=h.age
  const pt=(s,arm=h.exit)=>{
   const [x,z]=atDistance(arm,s)
   return {x,y:ground(x,z)+.001,z}
  }
  const cross=pt(.002),barricade=pt(h.exit.gate+.004)
  const accident=incident.flight(h)
  const airship=accident.visible&&a<35?accident:evacuation.flight(h)
  const rotor=a>=5&&a<(accident.visible?35:38)
  run(0,barricade,a>2.3&&a<33?.063:0,675+237*Math.sin(time*4.75))
  run(1,airship,rotor?1.56:0)
  run(2,airship,rotor?.157:0,49+2.1*Math.sin(time*3))
  run(3,cross,a>1&&a<48?.38:0)
  run(5,cross,a<58?.24:0)
  if(h.id===lastSite&&time>prev&&time-prev<1.3){
   const was=prev-h.start
   const crossBeat=n=>Math.floor(a/n)>Math.floor(was/n)
   if(a>3&&a<19&&crossBeat(1.28)){
    const horn=pt(.074+.019*Math.sin(time))
    for(const hz of [362,441])tone('triangle',hz,.87,.117,horn)
   }
   if(a>.35&&a<22&&crossBeat(1.71)){
    const loc=pt(.008+Math.abs(Math.cos(a))*.018)
    tone('triangle',603+113*Math.sin(a),.49,.048,loc,null,291)
    tone('noise',0,.7,.18,loc,1246)
   }
   if(a>=8&&a<17&&crossBeat(.32)){
    tone('noise',0,.19,.52,barricade,-2381)
    tone('sine',122,.24,.23,barricade,null,43)
   }
   const crash=h.incident.cars.find(c=>c.wreck&&c.wreck>was)
   if(crash||a>=7&&was<7||accident.visible&&a>=35&&was<35){
    const loc=crash?pt(crash.pos):a>=35?accident:cross
    tone('noise',0,1.11,.94,loc,-650)
    tone('sine',146,.8,.31,loc,null,35)
    for(let j=0;j<7;j++)tone('sine',2113+j*503,.32+j*.042,.032,loc,null,1712+j*422)
   }
   const storm=Math.floor((time-17.8)/14.3)
   if(storm>=0&&time<150&&storm>lastThunder){
    lastThunder=storm;tone('noise',0,3.37,1.77,camera.position,-130)
   }
  }
  prev=time;lastSite=h.id
 }
 refresh()
 return {update,start,silence,reset,leave}
})()
