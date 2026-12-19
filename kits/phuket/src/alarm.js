const alarm=(()=>{
 const b=outbreak,site=$('#epicenter'),sector=$('#sector'),panel=$('#alarm'),play=$('#outbreakPlay'),pace=$('#pace'),help=$('#reinforce')
 const map=$('#dispatchMap'),overlay=$('#islandOverlay'),ctx=map.getContext('2d'),pen=overlay.getContext('2d')
 const cameras=['island','district','horde','ruins','jam','roof','heli','boat','live'],speeds=[1,2,4,8,.5]
 let prior,last=0,nextCut=0,press,labels=[],lastMode,lastDone
 for(const h of b.zones){
  site.add(new Option(h.name,h.id))
  sector.add(new Option(h.name,h.id))
 }
 function followEntry(h){
  const a=h.arms[h.entry]
  if(b.time<0){
   const [x,z,r]=atDistance(a,.0022)
   const k=T.MathUtils.smoothstep(b.time,-8,-.3)
   goal=[x,.1,z,Math.PI*1.5-r+.11+1.23*k,1.12-.55*k,.084-.069*k]
   return
  }
  const u=T.MathUtils.smoothstep(h.age,2.65,9)
  const [x,z,r]=atDistance(a,.0022+u*(a.gate-.006))
  goal=[x,.1,z,Math.PI*1.5-r+1.34-1.22*Math.sqrt(u),.57+Math.sqrt(u)*.31,.015+.068*u]
 }
 function rescueView(h,mode){
  const p=h.pad
  if(mode==='horde'){
   const a=h.exit
   const run=b.time-a.broken
   const s=clamp(surge.front(a,b.time)-.002-Math.max(0,run)*.0012,.014,.137)
   const [x,z,r]=atDistance(a,s)
   return [x,.1,z,Math.PI*.5-r+.092,.666+.23*T.MathUtils.smoothstep(run,2,8),.048+.021*T.MathUtils.smoothstep(run,2,10)]
  }
  if(mode==='ruins'){
   const angle=.39+Math.min(.64,Math.max(0,b.time-h.breach)*.013)
   return [h.x,.1,h.z,angle,.47,1.13]
  }
  if(mode==='down'){
   const f=incident.flight(h)
   const r=atDistance(h.exit,.101)[2]
   return [f.x,f.y,f.z,Math.PI*.5-r+.25,.68,.061]
  }
  if(mode==='jam'){
   const [x,z,r]=atDistance(h.exit,h.incident.limit-.013)
   return [x,.1,z,Math.PI*1.5-r+.12,.77,.048]
  }
  if(mode==='blaze'){
   const q=response.building(h)
   return [q.x,q.y+.004,q.z,Math.atan2(h.x-q.x,h.z-q.z)+.5,.611,.069]
  }
  if(mode==='boat'){
   const v=evacuation.trip(),k=T.MathUtils.smoothstep(v.t,0,4)
   return [v.x-.003*(1-k),.005,v.z,1.75+k*1.2,.741-.19*k,.056+.011*k]
  }
  if(mode==='heli'&&h.age>=5&&h.age<38){
   const f=evacuation.flight(h)
   return [f.x,f.y-.004,f.z,-p.angle+1.62,.57,.04]
  }
  return [p.x,p.y+.0038,p.z,-p.angle+.98,.693,.046]
 }
 function focus(h,mode='district'){
  b.focus=h;sector.value=h.id
  b.mode=mode
  b.shot=mode
  panned=false;pan.height=null;pan.job=null;pan.moving=pan.pending=false
  if(mode==='island'){
   goal=[0,0,1.55,0,1.54,103]
   if(innerWidth<600)goal=[0,0,-7.4,0,1.54,150]
  }else if(mode==='live')followEntry(h)
  else if(['boat','roof','heli','jam','horde','ruins'].includes(mode))goal=rescueView(h,mode)
  else{
   const a=h.arms[0]
   const [x,z,r]=atDistance(a,a.gate-.005)
   goal=[x,.1,z,Math.PI*.5-r+Math.PI+.146,.815,.081]
  }
  current=goal.slice();nextCut=b.time+9;last=0
  buttons()
 }
 function buttons(){
  lastMode=b.mode;lastDone=b.done
  play.textContent=b.done?'▶ เล่นอีกครั้ง':b.playing?'Ⅱ  พัก':b.time> -8?'▶ เล่นต่อ':'▶ เริ่มระบาด'
  pace.textContent=b.speed+'×'
  for(const mode of cameras)$('#'+mode+'Cam').classList.toggle('active',mode===b.mode)
  panel.classList.toggle('overview',b.mode==='island')
 }
 function begin(){
  acoustics.reset();air.emergency=true
  b.reset(+site.value,true)
  go(43)
  focus(b.focus,'live')
  lastPosition.set(200,200)
  uniforms.t.value=0
  air.hour=8;air.target=null;air.water=.57;air.rain=0;air.elapsed=0;air.cloud=.27;air.lastPaint=null
  playDay(false);chooseWeather(1)
 }
 function enter(){
  if(b.active)return
  prior={view:+select.value,camera:current.slice(),air:{...air},airTime,time:uniforms.t.value}
  toggleClimate(false);stop()
  b.active=true;panel.hidden=false
  document.body.classList.add('emergency')
  begin()
 }
 function leave(){
  acoustics.leave();incident.hide();surge.hide();collapse.hide();response.hide();evacuation.hide();signals.visible=false
  b.active=b.playing=false;panel.hidden=true
  document.body.classList.remove('emergency')
  Object.assign(air,prior.air,{seek:true,lastPaint:null})
  chooseWeather(air.mode);playDay(air.playing)
  airTime=prior.airTime;uniforms.t.value=prior.time;lastPosition.set(200,200)
  go(prior.view)
  if(!tracking&&followBoat===null&&!townState.following)goal=prior.camera.slice()
  current=goal.slice()
 }
 function toggle(){
  if(b.done)begin()
  b.playing=!b.playing;last=0;buttons()
  if(b.playing)acoustics.start();else acoustics.silence()
 }
 $('#outbreakLaunch').onclick=enter
 $('#backToCity').onclick=leave
 $('#restart').onclick=begin
 play.onclick=toggle
 pace.onclick=()=>{b.speed=speeds[(speeds.indexOf(b.speed)+1)%speeds.length];buttons()}
 site.onchange=begin
 sector.onchange=()=>focus(b.zones[+sector.value],['jam','horde','ruins'].includes(b.mode)?b.mode:'district')
 help.onclick=()=>{b.deploy();last=0}
 for(const mode of cameras)$('#'+mode+'Cam').onclick=()=>focus(mode==='live'?b.latest:b.focus,mode)
 const mx=x=>168+x*8.84,mz=z=>233+z*9.54
 map.onclick=e=>{
  const r=map.getBoundingClientRect()
  const x=(e.clientX-r.left)*map.width/r.width,z=(e.clientY-r.top)*map.height/r.height
  const diff=h=>Math.hypot(mx(h.x)-x,mz(h.z)-z)
  focus(b.zones.reduce((a,h)=>diff(h)<diff(a)?h:a))
 }
 canvas.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]})
 canvas.addEventListener('pointerup',e=>{
  if(!b.active||!press||current[5]<=10||Math.hypot(press[0]-e.clientX,press[1]-e.clientY)>5)return
  let pick=null,best=innerWidth<600?17:13
  for(const [h,x,y,w] of labels){
   const d=Math.hypot(Math.max(Math.abs(e.clientX-x)-w,0),e.clientY-y)
   if(d<best){best=d;pick=h}
  }
  if(pick)focus(pick)
 })
 document.addEventListener('keydown',e=>{
  if(!b.active||e.repeat||e.target.closest('input,select'))return
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(e.key==='Escape')leave()
 })
 function step(dt){
  b.advance(dt)
  if(b.mode==='live'&&b.playing){
   const h=b.focus,first=b.sailings[0]
   const film=first&&b.time>=Math.max(23,first.castOff-5)&&b.time<first.castOff+4.5
   const breach=b.time-h.breach
   let shot='live'
   if(b.time>=30.8&&b.time<37.9&&h.id===b.site)shot='down'
   else if(b.time>=300){
    if(h.id!==b.site){focus(b.zones[b.site],'live');return}
    shot=b.time>=314&&b.time<324?'jam':'ruins'
   }
   else if(film)shot='boat'
   else if(first&&b.time>=first.castOff+4.5&&b.time<first.castOff+11)shot='ruins'
   else if(h.age>=7.1&&h.age<11.45)shot='jam'
   else if(h.age>=11.45&&h.age<13.53)shot='roof'
   else if(h.age>=13.53&&breach<4.7)shot='horde'
   else if(breach>=4.7&&breach<7.3&&response.building(h).x<100)shot='blaze'
   else if(breach>=4.7&&breach<13.7)shot='ruins'
   if(shot!==b.shot){
    if(shot==='live'){
     focus(b.shot==='boat'||b.shot==='blaze'||b.shot==='ruins'?b.latest:h,'live')
     nextCut=b.time+3.1
    }else{
     goal=rescueView(h,shot)
     current=goal.slice()
     b.shot=shot
    }
   }
   if(shot==='live'){
    if(b.time>=nextCut&&h!==b.latest)focus(b.latest,'live')
    if(b.focus.age<9.2)followEntry(b.focus)
   }
  }
  if(b.playing&&['horde','ruins','live'].includes(b.mode)&&['horde','ruins'].includes(b.shot)){
   const target=rescueView(b.focus,b.shot)
   target[3]=goal[3]+Math.atan2(Math.sin(target[3]-goal[3]),Math.cos(target[3]-goal[3]))
   goal=target
  }
  if(b.mode==='live'&&b.shot==='down'){
   goal=rescueView(b.focus,'down')
   for(const i of [0,1,2])current[i]=goal[i]
  }
  if(b.mode==='heli'&&b.focus.age>=31&&incident.flight(b.focus).visible){
   b.shot='down'
   goal=rescueView(b.focus,'down')
   current=goal.slice()
   return
  }
  if(b.mode==='heli'&&b.focus.age>=38)focus(b.focus,'roof')
  if(b.mode==='heli'||b.mode==='boat'||b.mode==='live'&&b.shot==='boat'){
   const target=rescueView(b.focus,b.shot)
   const jump=Math.hypot(target[0]-goal[0],target[2]-goal[2])>.055
   goal=target
   if(jump)current=goal.slice()
   else for(const j of [0,1,2])current[j]=goal[j]
  }
 }
 const dotColor=h=>isFinite(h.breach)?'#ff533a':h.age>=0?'#ffc266':h.help?'#8fcaff':'#74efca'
 function drawRoads(c,project,large){
  const size=large?1:1.3
  c.lineCap='round';c.lineJoin='round'
  for(const lane of b.lanes){
   const moving=lane.launch<=b.time,reverse=lane.dest===lane.a
   const last=lane.track.length-1
   const progress=moving?Math.min(1,(b.time-lane.launch)/(lane.arrive-lane.launch)):0
   let end
   c.beginPath()
   for(let i=0;i<=last;i++){
    const [x,z]=lane.track[i],p=project(x,z)
    if(i===0)c.moveTo(...p);else c.lineTo(...p)
   }
   c.lineWidth=2.7*size;c.strokeStyle='#041018ab';c.stroke()
   c.lineWidth=1.2*size;c.strokeStyle=large?'#b0d3ceb0':'#537082';c.stroke()
   if(!moving)continue
   c.beginPath()
   for(let i=0;i<=last;i++){
    const [x,z,s]=lane.track[reverse?last-i:i]
    if((reverse?lane.length-s:s)>progress*lane.length)break
    end=project(x,z)
    if(i===0)c.moveTo(...end);else c.lineTo(...end)
   }
   if(!end)continue
   c.lineWidth=2.6*size;c.strokeStyle='#ff663c';c.stroke()
   if(progress<1){
    c.fillStyle='#ffe197';c.beginPath();c.arc(...end,4*size,0,Math.PI*2);c.fill()
   }
  }
 }
 function blips(c,project,large){
  for(const h of b.zones){
   const [x,y]=project(h.x,h.z)
   const r=large?innerWidth<600?3.2:4.3:5.8
   const hue=dotColor(h)
   if(large)labels.push([h,x,y,0])
   c.fillStyle=hue+'40'
   if(h.age>=0){
    c.beginPath();c.arc(x,y,r*(2.7+.39*Math.sin(3*b.time+h.id)),0,Math.PI*2);c.fill()
   }
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=hue;c.fill()
   c.lineWidth=large?1.6:2.3;c.strokeStyle='#0d1e22';c.stroke()
   if((b.time>=h.blackout||b.time>=36)){
    c.beginPath();c.arc(x,y,r*.56,0,Math.PI*2);c.fillStyle='#0a0f16';c.fill()
   }
   if(h===b.focus||h.help){
    c.beginPath();c.arc(x,y,r+4,0,Math.PI*2)
    c.strokeStyle=h.help?'#90caff':'#fff6de';c.stroke()
   }
  }
 }
 const vec=new T.Vector3()
 function project(x,z){
  vec.set(x,0,z).project(camera)
  return [(1+vec.x)*innerWidth*.5,(1-vec.y)*innerHeight*.5]
 }
 function island(){
  const w=innerWidth,h=innerHeight,small=w<700,ratio=Math.min(2,devicePixelRatio)
  if(overlay.width!==Math.floor(w*ratio)||overlay.height!==Math.floor(h*ratio)){
   overlay.width=Math.floor(w*ratio);overlay.height=Math.floor(h*ratio)
  }
  pen.setTransform(ratio,0,0,ratio,0,0);pen.clearRect(0,0,w,h)
  labels=[]
  if(b.mode==='island'){
   const center=project(0,0),dx=project(18,0)[0]-center[0],dy=project(0,28)[1]-center[1]
   for(const dir of [-1,1]){
    for(const vertical of [true,false]){
     const pos=vertical?center[1]:center[0],end=pos+dir*(vertical?dy:dx)*.94
     const start=end-dir*dx*.26
     const grad=vertical?pen.createLinearGradient(0,start,0,end):pen.createLinearGradient(start,0,end,0)
     grad.addColorStop(0,'#06172500');grad.addColorStop(1,'#061725')
     pen.fillStyle=grad;pen.fillRect(0,0,w,h)
    }
   }
  }
  drawRoads(pen,project,true)
  blips(pen,project,true)
  const ids=small?[0,1,2,3,15,17,30]:[0,1,2,3,4,6,8,10,12,14,15,16,17,18,20,21,25,26,27,30]
  if(!ids.includes(b.focus.id))ids.push(b.focus.id)
  const points=ids.map(id=>{const a=b.zones[id];return [a,...project(a.x,a.z)]}).sort((a,b)=>a[2]-b[2])
  pen.font='600 '+(small?11:13)+'px "Leelawadee UI",Tahoma,sans-serif';pen.textAlign='center';pen.textBaseline='middle'
  for(const dir of [-1,1]){
   let lastY=small?225:23
   const side=points.filter(([a])=>([1,2,6,8,10,12,15,21,30].includes(a.id)?-1:1)===dir)
   const gap=small?24:30
   for(const [i,[a,x,y]] of side.entries()){
    const width=pen.measureText(a.name).width+22
    const cy=Math.min(h-(small?76:30)-(side.length-i-1)*gap,Math.max(lastY,y))
    lastY=cy+gap
    const cx=clamp(w*.5+dir*(small?w*(dir>0?.307:.35):Math.min(w*.208,h*.314)),width*.5+3,w-width*.5-3)
    if(x<0||x>w||y<0||y>h)continue
    const color=dotColor(a)
    pen.beginPath();pen.moveTo(x+dir*6,y);pen.lineTo(cx-dir*(width*.5+9),cy);pen.lineTo(cx,cy)
    pen.strokeStyle=color+'a8';pen.lineWidth=1;pen.stroke()
    pen.beginPath();pen.roundRect(cx-width*.5,cy-gap*.41,width,gap*.82,6)
    pen.fillStyle=a===b.focus?'#ffe5aa':'#06151fe6';pen.fill()
    pen.fillStyle=a===b.focus?'#15202b':a.age>=0?'#ffc4a2':'#e2efee'
    pen.fillText(a.name,cx,cy+1)
    labels.push([a,cx,cy,width*.5])
   }
  }
 }
 function paint(){
  const now=performance.now(),h=b.focus
  const wide=current[5]>10
  const intro=b.time>=0&&b.mode==='live'&&b.shot==='live'&&h.age>=0&&h.age<.5
  overlay.hidden=!wide&&!intro
  if(intro){
   const p=h.people[h.entry]
   const ratio=Math.min(2,devicePixelRatio)
   if(overlay.width!==Math.floor(innerWidth*ratio)||overlay.height!==Math.floor(innerHeight*ratio)){
    overlay.width=Math.floor(innerWidth*ratio);overlay.height=Math.floor(innerHeight*ratio)
   }
   pen.setTransform(ratio,0,0,ratio,0,0);pen.clearRect(0,0,innerWidth,innerHeight)
   vec.set(p.x,ground(p.x,p.z)+.00187,p.z).project(camera)
   const x=(vec.x+1)*innerWidth*.5,y=(1-vec.y)*innerHeight*.5-7
   pen.globalAlpha=Math.min(1,(.5-h.age)*4)
   const title=h.source?'มาจาก'+h.source.name:'ซอมบี้ตัวแรก'
   pen.font='bold 13px "Leelawadee UI",Tahoma,sans-serif'
   const width=pen.measureText(title).width+24
   pen.beginPath();pen.roundRect(x-width/2,y-55,width,28,9)
   pen.fillStyle='#201719ef';pen.fill()
   pen.textBaseline='middle';pen.textAlign='center';pen.fillStyle='#ff9e80';pen.fillText(title,x,y-41)
   pen.strokeStyle='#ff8968';pen.lineWidth=2
   pen.beginPath();pen.moveTo(x,y-27);pen.lineTo(x,y-6);pen.stroke()
   pen.beginPath();pen.arc(x,y-4,3.3,0,Math.PI*2);pen.fill();pen.globalAlpha=1
  }
  if(lastMode!==b.mode||lastDone!==b.done){buttons();last=0}
  if(wide&&(pan.moving||b.mode==='free'||now-last>=80||!last))island()
  if(last&&now-last<90)return
  last=now
  $('#infected').textContent=b.infected.toLocaleString('en')
  $('#remaining').textContent=b.left.toLocaleString('en')
  $('#rescued').textContent=b.safe.toLocaleString('en')
  const stage=incident.story()
  $('#elapsed').textContent=stage.clock
  $('#chapter').textContent='วันที่ '+stage.day+' · '+stage.label
  $('#redline').style.width=b.infected/b.count*100+'%'
  $('#safeline').style.width=b.safe/b.count*100+'%'
  $('#dispatchText').textContent=b.done?'จบรอบ · รอด '+Math.round(b.safe/b.count*100)+'% จาก 131,072 คน':'ระบาด '+b.hit+' / '+b.zones.length+' จุด · ด่านแตก '+b.fallen+' · ไฟดับ '+b.outages
  $('#airCount').textContent='ฮอ '+b.airlift+' · เรือ '+b.waterSafe+' · รถทหาร '+b.zones.reduce((n,q)=>n+q.trucked,0)
  const v=evacuation.trip()
  $('#evacText').textContent=b.mode!=='free'&&['horde','ruins'].includes(b.shot)?'ฝูงในย่าน '+(h.crowd+h.dead).toLocaleString('en')+' ตัว · '+((b.time>=h.blackout||b.time>=36)?'ไฟดับ':isFinite(h.breach)?'ระบบไฟขัดข้อง':'ยังมีไฟฟ้า'):b.shot==='jam'&&['live','jam'].includes(b.mode)?'ขาออก · รถติด '+h.jammed+' คัน · ผ่านแล้ว '+h.exited+' คัน':(b.mode==='boat'||b.mode==='live'&&b.shot==='boat')?v.q?'ท่าฉลอง · เที่ยว '+v.q.number+' · '+(v.t>=0?'ออกจากท่าแล้ว':v.t< -16?'รอผู้โดยสาร':'กำลังขึ้นเรือ')+' '+v.q.passengers.length+' คน':'ท่าฉลอง · รอเที่ยวอพยพ':h.age>=0?'รอฮอบนดาดฟ้า '+(h.roofQueue.length-h.airlift)+' คน · อพยพทางทะเล '+h.waterSafe:'ยังไม่มีเหตุในพื้นที่'
  if(b.time>=300)$('#evacText').textContent='เช้าวันถัดมา · หยุดเดินรถในเมือง'
  else if(b.time<0)$('#evacText').textContent='อีก '+Math.ceil(-b.time)+' วินาทีก่อนพบผู้ติดเชื้อ'
  else if(b.shot==='down'&&['live','heli'].includes(b.mode))$('#evacText').textContent=h.age>=35?'ฮอลาดตระเวนตก':'ฮอลาดตระเวนเสียการควบคุม'
  else if(b.shot==='jam'&&b.mode!=='free'&&h.incident.closed)$('#evacText').textContent='รถถูกทิ้ง '+h.incident.cars.length+' คัน · ช่องทางปิด'
  else if(b.shot==='jam'&&b.mode!=='free'&&h.wrecks)$('#evacText').textContent='ชนต่อท้าย '+(h.wrecks+1)+' คัน · รถติด '+h.jammed+' คัน'
  else if(b.mode==='district'&&h.age>=0)$('#evacText').textContent='ช่วยพยุง '+h.aided+' คน · เข้าที่หลบภัย '+h.cover+' คน'
  $('#report').textContent=h.age<0?(h.help?'กำลังเสริมเข้าพื้นที่':'สถานการณ์ปกติ'):!b.time?'พบซอมบี้ตัวแรกที่'+h.name:h.source&&h.age<5?'ลามจาก'+h.source.name+' → '+h.name:(h.finished?'จบเหตุ':isFinite(h.breach)?'ด่านแตก':h.age>=12?'กำลังอพยพ':h.age<3.5?'พบซอมบี้':'สกัดฝูง')+' · รอด '+(h.safe+h.escaped).toLocaleString('en')+' / 4,096'
  help.disabled=h.help||isFinite(h.breach)||!b.reserve
  help.textContent=h.help?'กำลังเสริมประจำด่าน':isFinite(h.breach)?'ด่านแตกแล้ว':'ส่งกำลังเสริม  ·  เหลือ '+b.reserve+' ชุด'
  if(b.mode!=='island'){
   ctx.fillStyle='#09151b';ctx.fillRect(0,0,map.width,map.height)
   const mini=(x,z)=>[mx(x),mz(z)]
   drawRoads(ctx,mini,false);blips(ctx,mini,false)
  }
 }
 window.addEventListener('resize',()=>{if(b.active&&b.mode==='island')focus(b.focus,'island')})
 return {enter,step,paint,focus}
})()
