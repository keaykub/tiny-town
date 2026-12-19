const townUI=(()=>{
 const life=$('#life'),picker=$('#townPanel'),card=$('#person'),marker=$('#trackingDot'),schedule=$('#dayList'),counter=$('#liveCount')
 const list=$('#citizens'),query=$('#findPerson')
 const title=p=>p.name+' · '+p.job
 const number=p=>'#'+String(p.id+1).padStart(3,'0')
 const timing=value=>[Math.floor(value),Math.floor(value*60)%60].map(x=>String(x).padStart(2,'0')).join(':')
 const where=p=>p.inside>.55?'อยู่ในอาคาร · '+p.street:p.street+' · '+(p.cover?'จุดหลบฝน':p.goal===p.home?(p.visitor?'ที่พัก':'บ้าน'):p.goal===p.base&&!p.visitor?p.shop:p.goal.label)
 const live=p=>p.inside<.28&&p.status!=='arrived'
 let returnView=37,chosen=null,manual=false,cameraYaw=0,press=null,lastEntry=null
 const screen=new T.Vector3()
 function pin(p){
  screen.set(p.x,ground(p.x,p.z)+(p.inside>.75?.0045:p.parasol?.00257:.00213),p.z).project(camera)
  return screen
 }
 function updateDay(p){
  schedule.replaceChildren()
  const entry=(key,value,active=false)=>{
   const line=document.createElement('div')
   line.textContent=key+'　'+value
   line.classList.toggle('active',active)
   schedule.append(line)
  }
  entry(p.visitor?'ที่พัก':'บ้าน',p.home.way.name)
  for(const ev of p.shifts)entry(timing(ev.hour),ev.name+' · '+ev.place.way.name,p.current===ev)
  lastEntry=p.current
 }
 function fill(){
  const q=query.value.trim().toLowerCase()
  const matches=residents.filter(p=>[title(p),p.street,number(p),p.shop].join(' ').toLowerCase().includes(q))
  const dist=p=>Math.hypot(p.x-current[0],p.z-current[2])+(p.inside>.6?1:0)
  matches.sort((a,b)=>dist(a)-dist(b))
  list.replaceChildren()
  for(const p of matches){
   const btn=document.createElement('button'),meta=document.createElement('span')
   btn.textContent=number(p)+'　'+title(p)
   meta.textContent=personActivity(p)+' · '+p.street
   btn.append(meta)
   btn.onclick=()=>follow(p)
   list.append(btn)
  }
  if(!matches.length)list.textContent='ไม่พบคนที่ค้นหา'
  list.scrollTop=0
 }
 function panel(show){
  picker.hidden=!show
  $('#peopleCount').setAttribute('aria-expanded',String(show))
  if(show){toggleClimate(false);query.value='';fill()}
 }
 function pickNext(){
  const last=townState.selected
  const nearby=residents.filter(p=>live(p)&&p!==last&&!p.from.shelter)
  const candidates=nearby.length?nearby:residents.filter(p=>p!==last)
  const dist=p=>Math.hypot(p.x-current[0],p.z-current[2])
  candidates.sort((a,b)=>dist(a)-dist(b))
  return candidates[last?Math.min(candidates.length-1,2+last.id%7):0]
 }
 function follow(p){
  stop()
  if(+select.value!==40)returnView=+select.value
  chosen=p;go(40)
 }
 function onView(view){
  panel(false)
  townState.following=view===40
  marker.hidden=true;card.hidden=!townState.following
  schedule.hidden=true;$('#routine').textContent='กิจวัตร'
  manual=false
  if(!townState.following){townState.selected=null;return}
  const p=chosen||pickNext()
  chosen=null
  townState.selected=p
  $('#personNo').textContent=number(p)
  $('#personName').textContent=title(p)
  $('header p').textContent='ตามติดชีวิตชาวเมือง'
  $('#action').textContent=personActivity(p)
  $('#where').textContent=where(p)
  cameraYaw=Math.PI-p.from.face+.31
  goal=[p.x,ground(p.x,p.z)+.00125,p.z,cameraYaw,.421,.0117]
  current=goal.slice()
  updateDay(p)
 }
 function target(dt){
  const p=townState.selected
  if(!townState.following||!p)return
  goal[0]=p.x;goal[2]=p.z;goal[1]=ground(p.x,p.z)+.00117+.00142*p.inside
  if(!manual){
   const ideal=Math.PI-p.from.face+.29
   const diff=Math.atan2(Math.sin(ideal-cameraYaw),Math.cos(ideal-cameraYaw))
   cameraYaw+=diff*(1-Math.exp(-dt*4.3))
   goal[3]=cameraYaw
   goal[4]=.426+.28*p.inside
  }
  if(Math.hypot(p.x-current[0],p.z-current[2])>.009)current=goal.slice()
 }
 function show(x,z,d,t){
  const p=townState.selected
  life.hidden=!townState.following&&!(d<3.6&&x>3.38&&x<4.52&&z>9.09&&z<9.85)
  if(t-townState.lastUpdate>.36||t<townState.lastUpdate){
   townState.lastUpdate=t
   counter.textContent=townState.outside+' คนนอกอาคาร'
   $('#overview').textContent='ทั้งหมด '+residents.length+' คน · กำลังเดิน '+townState.moving+' · รอข้าม '+townState.waiting+' · หลบฝน '+townState.underRoof
   if(p){
    $('#action').textContent=personActivity(p)+(p.parasol?' · กางร่ม':'')
    $('#where').textContent=where(p)
    if(lastEntry!==p.current)updateDay(p)
   }
  }
  if(!p)return
  const q=pin(p)
  marker.hidden=p.inside>.7||q.z<0||q.z>1
  marker.style.left=(1+q.x)*50+'%'
  marker.style.top=(1-q.y)*50+'%'
 }
 $('#peopleCount').onclick=()=>panel(picker.hidden)
 $('#dismissList').onclick=()=>panel(false)
 $('#someone').onclick=()=>follow(pickNext())
 $('#routine').onclick=()=>{
  schedule.hidden=!schedule.hidden
  $('#routine').textContent=schedule.hidden?'กิจวัตร':'ซ่อนกิจวัตร'
 }
 function leave(){stop();go(returnView===40?37:returnView)}
 $('#leave').onclick=leave
 query.oninput=fill
 document.addEventListener('pointerdown',e=>{if(!life.contains(e.target))panel(false)})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!picker.hidden)panel(false)
  else if(e.key==='Escape'&&townState.following&&climateUI.hidden)leave()
 })
 canvas.addEventListener('pointerdown',e=>{press=e.button===0&&e.isPrimary?[e.clientX,e.clientY]:null})
 canvas.addEventListener('pointermove',e=>{
  if(!e.buttons)return
  if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>5)press=null
  if(townState.following&&!press){
   manual=true
   if(panned){townState.following=false;townState.selected=null;card.hidden=marker.hidden=true}
  }
 })
 canvas.addEventListener('pointerup',e=>{
  if(outbreak.active)return
  if(!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>5||current[5]>1.68||life.hidden)return
  press=null
  let best=null,radius=e.pointerType==='touch'?29:18
  for(const p of residents){
   if(p.inside>.45||Math.hypot(p.x-current[0],p.z-current[2])>current[5]*1.7)continue
   const top=pin(p),u=(1+top.x)*innerWidth/2,v=(1-top.y)*innerHeight/2
   if(top.z<=0||top.z>=1)continue
   screen.set(p.x,ground(p.x,p.z)+.00013,p.z).project(camera)
   const diff=Math.hypot(e.clientX-u,e.clientY-clamp(e.clientY,v,(1-screen.y)*innerHeight/2))
   if(diff<radius){radius=diff;best=p}
  }
  if(best)follow(best)
 })
 return {onView,target,show}
})()
