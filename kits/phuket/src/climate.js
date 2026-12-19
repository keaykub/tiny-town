const air={
 hour:17.1,playing:true,target:null,mode:0,windAuto:true,azimuth:225,speed:4,
 water:0,rain:0,cloud:.29,elapsed:0,gust:0
}
const conditions=[[.29,0,4,225],[.135,0,3.2,233],[.69,0,6.5,200],[.84,.52,8.3,230],[.985,1,13,259]]
const climateUI=$('#climate')
function toggleClimate(open){
 climateUI.hidden=!open
 $('#forecast').setAttribute('aria-expanded',String(open))
}
$('#forecast').onclick=()=>toggleClimate(climateUI.hidden)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#weather'))toggleClimate(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key.toLowerCase()==='h')toggleClimate(false)})
function playDay(active){
 air.playing=active
 $('#playDay').textContent=active?'พักเวลา':'เดินเวลา'
 $('#playDay').setAttribute('aria-pressed',String(active))
}
$('#playDay').onclick=()=>{air.target=null;playDay(!air.playing)}
$('#hour').oninput=e=>{air.target=null;air.hour=+e.target.value/60;air.seek=true;playDay(false)}
document.querySelectorAll('aside button').forEach((b,i)=>b.onclick=()=>{
 air.target=[12,17.5,21][i]
 playDay(false)
})
function chooseWeather(id){
 air.mode=id
 document.querySelectorAll('#conditions button').forEach((e,i)=>e.classList.toggle('on',i===id))
}
$('#conditions').onclick=e=>{if(e.target.matches('button'))chooseWeather(+e.target.dataset.id)}
function windMode(auto){
 air.windAuto=auto
 $('#windAuto').classList.toggle('on',auto)
 $('#windAuto').setAttribute('aria-pressed',String(auto))
}
$('#breeze').oninput=()=>windMode(false)
$('#bearing').onchange=()=>windMode(false)
$('#windAuto').onclick=()=>windMode(!air.windAuto)
function forecast(t){
 if(air.emergency)return incident.weather()
 if(air.mode)return conditions[air.mode]
 const stages=[[0,0],[19,0],[38,2],[58,3],[73,4],[83,3],[98,2],[119,1],[136,0]]
 const u=t%136
 const i=stages.findIndex(([a])=>a>u)
 const [a,l]=stages[i-1],[b,r]=stages[i]
 return conditions[l].map((k,j)=>T.MathUtils.lerp(k,conditions[r][j],T.MathUtils.smoothstep(u,a,b)))
}
function advanceClimate(dt){
 const s=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
 air.elapsed+=dt
 if(air.playing)air.hour=(air.hour+dt*24/Number($('#rate').value))%24
 if(air.target!==null){
  const delta=(air.target-air.hour+36)%24-12
  air.hour=(air.hour+delta*(1-Math.exp(-dt*5))+24)%24
  if(Math.abs(delta)<.012){air.hour=air.target;air.target=null;air.seek=true}
 }
 const [cover,rainfall,speed,dir]=forecast(air.elapsed)
 const gain=1-Math.exp(-dt*1.19)
 const desired=air.windAuto?speed:+$('#breeze').value
 const bearing=air.windAuto?dir+9*Math.sin(.071*air.elapsed):+$('#bearing').value
 air.azimuth+=((bearing-air.azimuth+540)%360-180)*gain*.62
 air.speed+=(desired-air.speed)*gain
 air.rain+=(rainfall-air.rain)*gain
 air.cloud+=(cover-air.cloud)*gain
 if(air.rain<.001&&rainfall===0)air.rain=0
 const t=air.elapsed
 air.gust=air.speed*(1+.16*Math.sin(1.45*t)+.09*Math.sin(3.1*t+.32)+.11*Math.sin(.571*t))
 const theta=air.azimuth*Math.PI/180
 const u=uniforms
 u.windDir.value.set(-Math.sin(theta),Math.cos(theta))
 u.windPower.value=air.gust/10
 u.windTravel.value.addScaledVector(u.windDir.value,air.gust*dt*.007)
 u.rainfall.value=air.rain
 u.cloudAmount.value=air.cloud
 air.water=clamp(air.water+dt*(air.rain*.41-(.008+.027*u.day.value+.0016*air.speed)*(1-air.rain)),0,1)
 u.wetness.value=air.water
 const angle=(air.hour-6)*Math.PI/12
 const alt=Math.sin(angle)
 const day=s(0.055,.59,alt),night=1-s(-.265,.052,alt)
 u.day.value=day;u.night.value=night
 u.sunVector.value.set(Math.cos(angle),alt,-.425+.16*alt).normalize()
 u.moonVector.value.set(-Math.cos(angle+.57),-Math.sin(angle+.57),-.29).normalize()
 u.lightVector.value.set(Math.cos(angle),.46+1.27*Math.max(0,alt),-.41+.18*alt).normalize()
 u.lightVector.value.lerp(new T.Vector3(-.72,.67,-.28),night).normalize()
 phase=night>.5?2:day>.55?0:1
 sun.position.copy(u.lightVector.value).multiplyScalar(14)
 sun.intensity=(2.36-night*1.99)*(1-.73*s(.4,.9,air.cloud))
 sky.intensity=1.35-night*.88
 const minutes=Math.floor(air.hour*60)
 if(air.lastMinute!==minutes||air.lastPaint==null||t-air.lastPaint>.19){
  air.lastPaint=t;air.lastMinute=minutes
  $('#watch').textContent=[Math.floor(minutes/60),minutes%60].map(v=>String(v).padStart(2,'0')).join(':')
  $('#hour').value=minutes
  const weatherName=air.rain>.74?'ฝนหนัก':air.rain>.075?'ฝนตก':air.cloud>.49?'เมฆมาก':air.cloud>.20?'เมฆบาง':'ฟ้าใส'
  $('#summary').textContent=weatherName
  $('#windSpeed').textContent=air.gust.toFixed(1)+' ม./วิ.'
  $('#precip').textContent='เมฆ '+Math.round(air.cloud*100)+'%'
  if(air.windAuto){
   $('#breeze').value=air.speed
   $('#bearing').value=String((Math.round(air.azimuth/45)*45+360)%360)
  }
  document.querySelectorAll('aside button').forEach((b,i)=>b.classList.toggle('on',i===phase))
 }
}
if(new URLSearchParams(location.search).has('rainy-night')){
 air.hour=20.4
 air.water=1
 chooseWeather(3)
 const [cloud,rain,speed,azimuth]=conditions[3]
 Object.assign(air,{cloud,rain,speed,azimuth})
 playDay(false)
}
advanceClimate(0)
