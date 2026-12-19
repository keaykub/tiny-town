const laneData=new Int32Array(roadData.buffer),routes=[]
const [streetNames,streetFeatures]=@signs.json
const junctions=new Map()
function keyOf(x,z){return Math.round(x*10000)*1000000+Math.round(z*10000)}
const features=new Map(streetFeatures.map(([x,z,k])=>[x*1000000+z,k]))
for(let i=0;i<laneData.length;){
 const packet=laneData[i++],n=laneData[i++],name=streetNames[laneData[i++]]
 i++
 const type=packet&7,recorded=(packet>>3)&7,oneway=!!(packet&64),circle=!!(packet&128),walk=!!(packet&256)
 const lanes=recorded||(oneway?1:type>=5?4:type===1?1:2)
 const width=walk?.0036:Math.max(oneway?.004:.0034,lanes*[0,.0035,.00284,.00306,.00322,.00336][type])
 const verge=type>=3?.00194:type===2?.00138:.00056
 let west=100,north=100,east=-100,south=-100,total=0
 const path=new Path2D(),track=[]
 for(let j=0;j<n;j++){
  const x=laneData[i++]/10000,z=laneData[i++]/10000
  west=Math.min(x,west);east=Math.max(x,east);north=Math.min(z,north);south=Math.max(z,south)
  if(j){
   total+=Math.hypot(x-track[j-1][0],z-track[j-1][1])
   path.lineTo(x,z)
  }else path.moveTo(x,z)
  track.push([x,z,total])
 }
 const way={id:routes.length,path,track,type,west,east,north,south,lanes,oneway,circle,walk,width,verge,total,name}
 routes.push(way)
 if(type<2||circle)continue
 for(let j=0;j<n;j++){
  const [x,z]=track[j],key=keyOf(x,z)
  if(!junctions.has(key))junctions.set(key,{x,z,arms:[],feature:features.get(key)})
  const node=junctions.get(key)
  for(let dir of [-1,1]){
   if(!track[j+dir])continue
   const [u,v]=track[j+dir]
   node.arms.push({way,angle:Math.atan2(v-z,u-x),incoming:!oneway||dir<0})
  }
 }
}
const chalong={x:-.042,z:16.7,scale:.0011}
function pierAccess(){
 const {z}=chalong
 let edge=-Infinity,slope=0
 for(const way of routes){
  if(way.walk||way.type<2||way.north>z-.011||way.south<z+.011||way.west>-.8||way.east<-.9)continue
  for(let i=1;i<way.track.length;i++){
   const [a,b]=way.track[i-1],[c,d]=way.track[i]
   if(Math.min(b,d)>z-.011||Math.max(b,d)<z+.011)continue
   const k=(c-a)/(d-b),x=a+(z-b)*k
   if(x<-.9||x>-.8||x<=edge)continue
   edge=x+Math.hypot(1,k)*(way.width*.5-.00026)
   slope=k
  }
 }
 if(!Number.isFinite(edge))throw Error('Chalong approach road missing')
 return dz=>edge+slope*dz
}
const accessEdge=pierAccess()
const network=new Map()
for(const way of routes){
 if(way.walk||way.type<2)continue
 for(let dir of way.oneway?[1]:[1,-1]){
  const p=dir>0?way.track[0]:way.track.at(-1),k=keyOf(p[0],p[1])
  if(!network.has(k))network.set(k,[])
  network.get(k).push({way,dir})
 }
}
const nodes=[]
for(const [key,node] of junctions){
 if(node.arms.length<3&&node.feature!==2){junctions.delete(key);continue}
 node.radius=.0016+Math.max(...node.arms.map(a=>a.way.width))*.54
 node.busy=node.feature===1||node.arms.length>=4&&node.arms.some(a=>a.way.type>=3)
 nodes.push(node)
}
function atlasOf(size){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 return {pen:canvas.getContext('2d'),map,size,center:new T.Vector2(200,200)}
}
const farRoads=atlasOf(3072),blocks=atlasOf(3072),lampAtlas=atlasOf(2048)
@roadwear.js
const streetAtlas=farRoads.map,center=farRoads.center
const intersects=(r,x,z,h)=>r.east>x-h&&r.west<x+h&&r.north<z+h&&r.south>z-h
function atDistance(way,s){
 const pts=way.track
 let j=1
 while(j<pts.length-1&&pts[j][2]<s)j++
 const [x,z,d]=pts[j-1],[u,v,e]=pts[j]
 const k=clamp((s-d)/(e-d||1),0,1)
 return [x+(u-x)*k,z+(v-z)*k,Math.atan2(v-z,u-x)]
}
function roadPoint(p,along,across){
 const [x,z,a]=p
 return [x+along*Math.cos(a)-across*Math.sin(a),z+along*Math.sin(a)+across*Math.cos(a)]
}
function strokeRoad(pen,way,offset,color,width,dash=[]){
 pen.setLineDash(dash)
 pen.lineWidth=width
 pen.strokeStyle=color
 if(!offset){pen.stroke(way.path);return}
 pen.beginPath()
 for(let j=0;j<way.track.length;j++){
  const [x,z]=way.track[j],a=way.track[Math.max(0,j-1)],b=way.track[Math.min(way.track.length-1,j+1)]
  const t=Math.atan2(b[1]-a[1],b[0]-a[0])
  pen.lineTo(x-Math.sin(t)*offset,z+Math.cos(t)*offset)
 }
 pen.stroke()
}
function* drawDistrict(layer,x,z,span,detail){
 const {pen,map,size}=layer,h=span/2,s=size/span
 let drawn=0
 const local=routes.filter(r=>intersects(r,x,z,h+.025))
 const junction=nodes.filter(p=>Math.abs(p.x-x)<h+.032&&Math.abs(p.z-z)<h+.032)
 if(detail)yield* imprint(local,junction,x,z,span)
 pen.resetTransform()
 pen.clearRect(0,0,size,size)
 pen.setTransform(s,0,0,s,size/2-x*s,size/2-z*s)
 pen.lineCap='round';pen.lineJoin='round'
 for(let w of local)strokeRoad(pen,w,0,'#37322b',w.width+w.verge*2+.00046)
 for(let w of local)strokeRoad(pen,w,0,w.walk?'#b79374':'#c2b7a4',w.width+w.verge*2)
 if(detail)for(const w of local){
  for(let side of [-1,1])strokeRoad(pen,w,side*(w.width+w.verge)*.5,'#847969',w.verge,[.000056,.00113])
  strokeRoad(pen,w,0,'#e3ddc4',w.width+.00066)
  strokeRoad(pen,w,0,'#38383a',w.width+.00028)
 }
 for(const w of local)strokeRoad(pen,w,0,w.walk?'#b59b82':w.type>2?'#535658':'#646463',w.width)
 pen.lineCap='butt'
 for(const w of local){
  if(!(++drawn%16))yield
  if(w.walk)continue
  if(w.type===1){if(detail&&span<1.4)roadRepairs(pen,w,junction);continue}
  const half=w.width*.5,lane=w.width/w.lanes
  if(detail)for(let side of [-1,1]){
   strokeRoad(pen,w,side*(half-.00024),'#414240',.00045)
   if(w.type>=3)strokeRoad(pen,w,side*(half-.00049),'#efe9d6',.00014)
   if(span>=1.4&&w.type>=3)strokeRoad(pen,w,side*(half-.00020),'#2e3030',.00036,[.0008,.016])
  }
  if(detail&&span<1.4){pen.setLineDash([]);roadRepairs(pen,w,junction)}
  for(let j=1;j<w.lanes;j++){
   const mid=!w.oneway&&j===Math.floor(w.lanes/2)
   if(mid&&w.type>=4){
    for(let side of [-1,1])strokeRoad(pen,w,side*.00015,'#f7bb40',detail?.000145:.00028)
   }else strokeRoad(pen,w,lane*j-half,mid?'#efbd52':'#fff9df',detail?.00015:.00031,mid?[.0023,.0031]:[.0027,.0046])
  }
 }
 pen.setLineDash([])
 for(const node of junction){
  if(!(++drawn%20))yield
  const {x:X,z:Z,radius:r,busy}=node
  if(node.arms.length>2){
   pen.fillStyle='#535658'
   pen.beginPath();pen.arc(X,Z,r*.78,0,Math.PI*2);pen.fill()
  }
  if(!detail)continue
  for(const {way:w,angle,incoming} of node.arms){
   if(w.total<.003)continue
   const half=w.width*.5
   pen.save();pen.translate(X,Z);pen.rotate(angle)
   pen.fillStyle='#535658'
   pen.fillRect(0,-half,r+.004,w.width)
   if(busy||node.feature===2||townRoad(w.id)&&node.arms.length>=3){
    const start=node.arms.length===2?0:r
    pen.fillStyle='#f1ebd8'
    for(let m=-half+.00058;m<half-.00057;m+=.00083)pen.fillRect(start,m,.00255,.000435)
    pen.fillStyle='#c74937'
    for(let side of [-1,1])for(let i=0;i<5;i++)pen.fillRect(start+i*.00117,side*(half+.00013)-.000135,.0006,.00027)
   }
   if(incoming&&node.arms.length>=3){
    pen.fillStyle='#faf6e4'
    pen.fillRect(r+.00345,w.oneway?-half:0,.00032,w.oneway?w.width:half)
    if(w.type>=3&&w.total>.023){
     const l=w.width/w.lanes
     for(let j=0;j<(w.oneway?w.lanes:Math.floor(w.lanes/2));j++){
      const t=half-l*(j+.5)
      pen.fillRect(r+.007,t-.000125,.00258,.00025)
      pen.beginPath();pen.moveTo(r+.00565,t);pen.lineTo(r+.00738,t-.00061);pen.lineTo(r+.00738,t+.00061);pen.fill()
     }
    }
   }
   pen.restore()
  }
 }
 layer.center.set(x,z)
 map.needsUpdate=true
}
const furnitureSpan=.96
const streetLights=[],nextLights=[],nextOrigin=new T.Vector2()
function* roadsAt(x,z,d){
 if(d<12&&Math.hypot(x-center.x,z-center.y)>1.04)yield* drawDistrict(farRoads,x,z,6.4,false)
 if(d>=4.8)return
 const moved=Math.hypot(x-lampAtlas.center.x,z-lampAtlas.center.y)>.083
 if(moved){
  const u=Math.round(x*32)/32,v=Math.round(z*32)/32
  nextOrigin.set(u,v)
  nextLights.length=0
  const h=furnitureSpan*.5+.03
  const local=routes.filter(r=>intersects(r,u,v,h))
  const junction=nodes.filter(n=>Math.abs(n.x-u)<h&&Math.abs(n.z-v)<h)
  yield* streetscape(u,v,furnitureSpan,{local,junction})
  yield
 }
 const span=d<.133?.196:d<.385?.46:d<1.03?1.18:d<2.48?2.55:4.48
 if(moved||span!==blocks.span||Math.hypot(x-blocks.center.x,z-blocks.center.y)>Math.min(.205*span,.19)){
  yield* drawDistrict(blocks,x,z,span,true)
  blocks.span=uniforms.blockSpan.value=span
  if(span<1.4)for(const light of streetLights)reflectedLamp(...light)
  roadWear.map.needsUpdate=true
 }
}
function* prepareArea(x,z,d){
 yield* prepareTraffic(x,z,d)
 yield* architecture(x,z,d)
 yield* roadsAt(x,z,d)
}
function updateArea(x,z,d){
 streetGroup.visible=d<4.8
 facades.visible=d<1.12
 if(!pan.moving){
  if(pan.pending){
   if(!pan.job||Math.abs(d-pan.distance)>pan.distance*.15){
    pan.distance=d
    pan.job=prepareArea(x,z,d)
   }
   const until=performance.now()+8
   do{
    if(pan.job.next().done){pan.pending=false;pan.job=null;break}
   }while(performance.now()<until)
  }else{
   const job=prepareArea(x,z,d)
   while(!job.next().done){}
  }
 }
 if(streetGroup.visible)treeDistance(d)
}
