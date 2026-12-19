const assert=require('node:assert/strict')
function run(range){
 const population=Array.from({length:30},(_,i)=>({i,x:2+i*3,state:'walk'}))
 const horde=[0]
 const dt=.05
 for(let tick=0;tick<900;tick++){
  const front=Math.max(...horde)
  const extra=[]
  for(const p of population){
   if(p.state==='safe'||p.state==='turned')continue
   if(p.state==='down'){
    if(tick>=p.rise){p.state='turned';extra.push(p.x)}
    continue
   }
   if(p.x-front<=.8){p.state='down';p.rise=tick+40;continue}
   if(p.state==='walk'&&p.x-front<=range){p.state='wait';p.go=tick+8*(1+p.i%6)}
   if(p.state==='wait'&&tick>=p.go)p.state='run'
   if(p.state==='run')p.x+=4.1*dt
   if(p.state==='walk')p.x-=1.4*dt
   if(p.x>=100)p.state='safe'
  }
  for(let j=0;j<horde.length;j++)horde[j]+=3.4*dt
  horde.push(...extra)
  assert.equal(population.filter(p=>p.state==='turned').length,horde.length-1)
 }
 const saved=population.filter(p=>p.state==='safe').length
 assert.equal(saved+horde.length-1,30)
 return saved
}
for(const range of [3,6,12])console.log(range,run(range))