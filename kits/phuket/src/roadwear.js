const roadWear=atlasOf(1536)
function* imprint(roads,junctions,x,z,span){
 const {pen,size}=roadWear
 const s=size/span
 pen.resetTransform()
 pen.globalCompositeOperation='source-over'
 pen.fillStyle='#000'
 pen.fillRect(0,0,size,size)
 pen.setTransform(s,0,0,s,size*.5-x*s,size*.5-z*s)
 pen.lineCap='round'
 pen.lineJoin='round'
 for(const w of roads)if(!w.walk)strokeRoad(pen,w,0,'#ff0000',w.width)
 if(span<1.4){
  pen.globalCompositeOperation='lighter'
  pen.lineCap='butt'
  let count=0
  for(const w of roads){
   if(!(++count%32))yield
   if(w.walk)continue
   const half=w.width*.5,lane=w.width/w.lanes
   for(const side of [-1,1]){
    strokeRoad(pen,w,side*(half-.00019),'#00ee00',.00039)
    strokeRoad(pen,w,side*(half-.00036),'#002b00',.00057)
    for(let k=0;k<w.lanes;k++){
     const center=(k+.5)*lane-half
     const slot=center+side*Math.min(.00078,lane*.218)
     strokeRoad(pen,w,slot,'#002300',.00092)
     strokeRoad(pen,w,slot,'#003000',.00055)
     strokeRoad(pen,w,slot,'#001200',.00029)
    }
   }
  }
  pen.globalCompositeOperation='source-over'
  pen.fillStyle='#ff0000'
  for(const n of junctions)if(n.arms.length>2){
   pen.beginPath()
   pen.arc(n.x,n.z,n.radius*.78,0,Math.PI*2)
   pen.fill()
  }
 }
 pen.setLineDash([])
 pen.globalCompositeOperation='lighter'
}
function reflectedLamp(x,z,strength,radius){
 const pen=roadWear.pen,r=radius<.008?.00126:.0016
 const g=pen.createRadialGradient(x,z,0,x,z,r)
 g.addColorStop(0,'rgba(0,0,255,'+strength+')')
 g.addColorStop(.49,'rgba(0,0,255,'+strength*.38+')')
 g.addColorStop(1,'rgba(0,0,255,0)')
 pen.fillStyle=g
 pen.fillRect(x-r,z-r,r*2,r*2)
}
function roadRepairs(pen,w,intersections){
 const half=w.width*.5
 const random=localRandom(20479+w.id*379)
 const point=(s,offset)=>{
  const p=atDistance(w,s),[x,z]=roadPoint(p,0,offset)
  if(intersections.some(n=>Math.abs(n.x-x)<n.radius+.006&&Math.abs(n.z-z)<n.radius+.006))return false
  pen.save()
  pen.translate(x,z);pen.rotate(p[2]);pen.scale(.001,.001)
  return true
 }
 const ring=(r,color)=>{
  pen.fillStyle=color
  pen.beginPath();pen.arc(0,0,r,0,2*Math.PI);pen.fill()
 }
 for(let d=.002+random()*.009;d<w.total-.002;d+=.012+random()*.012){
  const side=random()<.5?1:-1
  if(!point(d,side*(half-.00024)))continue
  pen.fillStyle='#333639';pen.fillRect(-.46,-.215,.92,.43)
  pen.fillStyle='#737372';pen.fillRect(-.42,-.18,.84,.36)
  pen.fillStyle='#212529'
  for(let i=0;i<7;i++)pen.fillRect(-.379+i*.116,-.139,.07,.278)
  pen.restore()
 }
 for(let d=.003+random()*.017;d<w.total-.003;d+=.018+random()*.025){
  const offset=(random()-.5)*w.width*.54
  const patch=random(),scale=.8+random()*.8
  if(!point(d,offset))continue
  if(patch<.55){
   ring(.444,'#444447')
   ring(.377,'#25292b')
   ring(.339,'#85807a')
   ring(.302,'#393b3d')
   ring(.263,'#54504d')
   pen.fillStyle='#292b2d'
   for(let i=-2;i<=2;i++)pen.fillRect(-.16,.083*i,.32,.039)
  }else{
   pen.scale(scale,1)
   pen.beginPath()
   pen.moveTo(-1.09,-.75);pen.lineTo(.68,-.69);pen.lineTo(.88,-.53)
   pen.lineTo(.9,.64);pen.lineTo(-.72,.69);pen.lineTo(-1.14,.59);pen.closePath()
   pen.lineWidth=.056;pen.strokeStyle='#373738';pen.stroke()
   pen.fillStyle=patch<.88?'#474a4c':'#646662';pen.fill()
  }
  pen.restore()
 }
 for(let d=.001+random()*.008;d<w.total-.002;d+=.007+random()*.017){
  const offset=(random()-.5)*w.width*.61
  const seed=Math.floor(random()*1e7)
  if(!point(d,offset))continue
  const jag=localRandom(seed)
  pen.rotate(jag()*2.5-1.25)
  pen.lineWidth=.026+.023*jag();pen.strokeStyle='#2a2928b5'
  pen.lineJoin='round'
  pen.beginPath()
  let a=-.91,b=0
  pen.moveTo(a,b)
  for(let k=0;k<11;k++){
   a+=.1+jag()*.23;b+=(jag()-.5)*.38
   pen.lineTo(a,b)
   if(k===5){
    pen.lineTo(a+.06,b-.23);pen.lineTo(a+.28,b-.34);pen.lineTo(a+.39,b-.62)
    pen.moveTo(a,b)
   }
  }
  pen.stroke();pen.restore()
 }
}
