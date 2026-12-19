const facades=new T.Group()
scene.add(facades)
const oldTownLabels=atlasOf(2048)
const nameBoard=shader(`
uniform sampler2D shops;
varying vec2 st;
void main(){
 vec3 ink=texture2D(shops,st).rgb;
 gl_FragColor=vec4(mix(grade(shadeColor(ink,shadeAt(p)*.5)),ink,.59*night),1.);
}`,`
varying vec2 st;
void main(){
 st=uv;p=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
nameBoard.side=T.DoubleSide
uniforms.shops={value:oldTownLabels.map}
const traders=[['ศรีภูเก็ต','SRI PHUKET · GENERAL STORE'],['โกปี๊','KOPI • ROASTERY'],['บ้านขนม','BAAN KHANOM'],['อันดามันเภสัช','ANDAMAN PHARMACY'],['ฮกเกี้ยน','HOKKIEN NOODLES'],['โรงแรมสินธู','SINDHU HOTEL'],['ท่าเรือ','HARBOUR SUPPLY'],['ดีบุก','DIBUK HOUSE'],['บาติก','LOCAL BATIK'],['สยาม','SIAM GUESTHOUSE'],['ตรอกศิลป์','ART GALLERY'],['ชาลี','CHARLIE CYCLE'],['ดอกไม้','FLOWER SHOP'],['ร้านหนังสือ','BOOKSHOP'],['ครัวใต้','SOUTHERN CUISINE'],['นครา','NAKHARA']]
for(const [j,[title,caption]] of traders.entries()){
 const pen=oldTownLabels.pen
 pen.save()
 pen.translate((j%4)*512,(j>>2)*512);pen.scale(1,4)
 pen.fillStyle=['#19403b','#84382c','#252f37','#22514c','#814127','#263b50'][j%6]
 pen.fillRect(0,0,512,128)
 pen.lineWidth=3;pen.strokeStyle='#d0ab70';pen.strokeRect(6,6,500,116)
 pen.textAlign='center';pen.fillStyle='#fff2cd'
 pen.font='bold 54px Tahoma, sans-serif'
 pen.fillText(title,256,69,465)
 pen.font='bold 22px Georgia, serif'
 pen.fillText(caption,256,103,466)
 pen.restore()
}
oldTownLabels.map.needsUpdate=true
const facadeCenter=new T.Vector2(999,999)
let facadeQuality=0
function* architecture(X,Z,dist){
 const quality=dist<.24?2:dist<1.12?1:0
 facades.visible=quality>0
 if(!quality||quality===facadeQuality&&Math.hypot(facadeCenter.x-X,facadeCenter.y-Z)<(quality===2?.042:.073))return
 const parts=workshop(),labelPts=[],labelUV=[]
 const radius=quality===2?.152:.324
 const buildings=[]
 for(const cell of cells.values()){
  if(Math.abs(cell.x-X)>radius+.75||Math.abs(cell.z-Z)>radius+.75)continue
  for(const id of cell.ids){
   const count=raw[id]&255,floors=raw[id]>>8
   if(Math.hypot(raw[id+1]*.001-X,raw[id+2]*.001-Z)>radius+.16)continue
   const polygon=[]
   let level=0,low=100,near=1e3
   for(let j=0;j<count;j++){
    const x=raw[id+2*j+1]*.001,z=raw[id+2*j+2]*.001,y=ground(x,z)
    polygon.push(new T.Vector2((x-X)*1000,(z-Z)*1000))
    near=Math.min(near,Math.hypot(x-X,z-Z))
    level=Math.max(level,y);low=Math.min(low,y)
   }
   if(apron(X+polygon[0].x*.001,Z+polygon[0].y*.001,.036)||onSummit(X+polygon[0].x*.001,Z+polygon[0].y*.001)<.135||near>radius||low<.005||level-low>.061)continue
   buildings.push({id,polygon,level:level*1000,floors,near})
  }
 }
 buildings.sort((a,b)=>a.near-b.near)
 let allowance=quality===2?11200:9200
 for(const {id,polygon,level,floors,near} of buildings){
  if(allowance<=0)break
  yield
  const seedB=(id*1664525+1013904223)>>>0
  const plaster=plasters[(seedB>>8&255)%plasters.length]
  const rate=212+174*((((plaster>>8)&255)/255*15)%1)
  const side=T.ShapeUtils.isClockWise(polygon)?1:-1
  const top=level+3.75*floors+.83
  const elaborate=quality===2&&near<.088
  const detail=elaborate||near<.135
  const frame=[0x274a42,0x533329,0x2e4d5e,0x234945,0x894d31][seedB%5]
  const trim=0xe2d7bc,stone=0xbcb49e,brass=0xb78b4b,coal=0x252e2c
  const rng=localRandom(seedB)
  const faces=polygon.map((a,j)=>{
   const b=polygon[(j+1)%polygon.length],len=a.distanceTo(b)
   const n=new T.Vector2(a.y-b.y,b.x-a.x).normalize().multiplyScalar(side)
   const mid=a.clone().lerp(b,.5)
   return {a,b,len,n,j,facing:mid.dot(n),distance:mid.length()}
  }).filter(f=>f.len>2.5).sort((a,b)=>a.distance-b.distance)
  for(const {a,b,len,n,j,facing,distance} of faces){
   if(allowance<=0||distance>radius*1310)break
   if(facing>12&&distance>42)continue
   const dx=(b.x-a.x)/len,dz=(b.y-a.y)/len
   const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(dz,dx))
   const point=(u,y,v)=>[a.x+u*dx+v*n.x,level+y,a.y+u*dz+v*n.y]
   function unit(u,y,v,w,h,l,col,k=6){
    parts.block(...point(u,y,v),w,h,l,col,k,rot)
    allowance--
   }
   function rail(a,b,d,c,k=2){
    parts.bar(point(...a),point(...b),d,c,k);allowance-=2
   }
   const bays=Math.floor(len*rate*.001+.001),bay=1000/rate
   const H=top-level
   unit(len*.5,H-.12,.19,len,.24,.49,trim)
   unit(len*.5,H-.39,.11,len,.12,.32,stone)
   if(!detail&&len<5)continue
   unit(len*.5,.35,.09,len,.49,.23,stone)
   if(detail){
    rail([.16,.13,.29],[.16,H-.38,.29],.136,0x5b645c)
    rail([.16,H-.38,.29],[.54,H-.21,.44],.127,0x5b645c)
    for(let f=1;f<floors;f++){
     unit(len*.5,.78+3.75*f,.16,len,.22,.38,trim)
     unit(len*.5,.58+3.75*f,.11,len,.068,.29,stone)
    }
   }
   for(let m=0;m<bays&&allowance>0;m++){
    const center=(m+.5)*bay
    const x=point(center,0,0)
    if(Math.hypot(x[0],x[2])>radius*1090)continue
    const width=bay*.571
    if(m%2===0){
     const column=m*bay+.18
     unit(column,H/2,.114,.32,H,.32,trim)
     unit(column,.72,.23,.47,1.44,.38,stone)
     unit(column,3.05,.21,.56,.29,.42,trim)
     if(detail&&m+1<bays){
      const row=(seedB+Math.floor(m/2)+7*j)%traders.length
      const u=center+.38*bay
      const size=Math.min(4.2,bay*1.39)
      unit(u,2.19,.18,size+.13,.91,.31,coal,1)
      for(const [r,s] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
       labelPts.push(...point(u+(r-.5)*side*size,2.19+(s-.5)*.83,.351))
       labelUV.push(((row%4)+r)/4,1-((row>>2)+1-s)/4)
      }
     }
    }
    if(elaborate){
     unit(center,1.02,.057,bay*.8,1.84,.136,0x132527,3)
     unit(center,.13,.32,bay*.92,.21,.71,stone)
     for(let s of [-1,0,1])unit(center+s*bay*.384,1.03,.16,.096,1.98,.092,frame,1)
     unit(center,1.57,.13,bay*.81,.084,.097,frame,1)
     unit(center+.14,.99,.25,.042,.38,.056,brass,2)
    }
    for(let f=1;f<Math.min(floors,7);f++){
     const y=f*3.75+.83
     const balcony=(m%3===1&&f===1||m%5===3&&f===2)&&floors>2&&detail
     unit(center,y+.79,.16,width+.49,.19,.42,trim)
     if(!detail)continue
     unit(center,y+2.89,.13,width+.46,.19,.35,trim)
     for(let s of [-1,1]){
      unit(center+s*(width/2+.08),y+1.83,.115,.16,2.05,.23,trim)
      if(elaborate)unit(center+s*(width/2+.27),y+1.77,.191,.23,1.83,.12,frame,1)
     }
     if(elaborate){
      unit(center,y+1.8,.089,.072,1.97,.134,frame,1)
      unit(center,y+2.24,.083,width,.073,.128,frame,1)
      for(let r=0;r<7;r++){
       const u=width*(r/7-.5),v=width*((r+1)/7-.5)
       const arch=h=>y+2.76+.38*Math.sqrt(Math.max(0,1-4*h*h/(width*width)))
       parts.quad(point(u+center,arch(u),.25),point(v+center,arch(v),.25),point(v+center,arch(v)+.149,.25),point(u+center,arch(u)+.149,.25),trim,6)
      }
     }
     if(elaborate&&rng()<.21){
      for(let s of [-1,1]){
       const u=center+s*width*.252
       unit(u,y+1.81,.195,width*.492,1.83,.065,frame,1)
       for(let l=0;l<9;l++)unit(u,y+1.09+l*.179,.247,width*.423,.07,.059,0x151f1b,1)
      }
     }
     if(balcony){
      const half=bay*.47
      if(elaborate){
       unit(center+.36,y+.46,.72,.76,.54,.54,0x984c2c,1)
       for(let i=0;i<14;i++){
        const u=center+.36+rng()*.8-.4,v=.71+rng()*.38-.19
        const k=point(u,y+.66,v),l=point(u+.63*rng()-.31,y+1.04+rng()*.52,v+.43*rng()-.21)
        parts.quad(k,[k[0]+.14,k[1]+.26,k[2]-.04],l,[k[0]-.12,k[1]+.36,k[2]+.04],i%3?0x3a692d:0x6f8e3b)
       }
      }
      unit(center,y+.12,.58,2*half,.17,1.25,stone)
      for(let h of [.33,1.18])unit(center,y+h,1.12,half*2,.064,.07,coal,2)
      for(let s of [-1,1])unit(center+s*half,y+1.18,.58,.074,.082,1.18,coal,2)
      for(let r=0;r<=10;r++)unit(center+(r/5-1)*half,y+.697,1.12,.042,1.02,.042,coal,2)
     }else if(elaborate&&rng()<.16){
      unit(center,y+.43,.29,.85,.56,.52,0xc2bdab)
      unit(center,y+.43,.56,.73,.42,.047,0x444c48,2)
      for(let i=-3;i<=3;i++)unit(center,y+.43+i*.054,.593,.75,.022,.028,0xabae9e,2)
     }
    }
   }
  }
  if(!detail||!faces.length||floors<2)continue
  const triangles=T.ShapeUtils.triangulateShape(polygon,[])
  if(!triangles.length)continue
  const triangle=triangles.map(f=>f.map(i=>polygon[i])).sort((a,b)=>Math.abs(T.ShapeUtils.area(b))-Math.abs(T.ShapeUtils.area(a)))[0]
  const center=triangle[0].clone().add(triangle[1]).add(triangle[2]).multiplyScalar(1/3)
  let extent=Infinity
  for(let k=0;k<3;k++){
   const a=triangle[k],v=triangle[(k+1)%3].clone().sub(a).normalize()
   extent=Math.min(extent,Math.abs(center.clone().sub(a).cross(v)))
  }
  if(extent<1.12)continue
  const x=center.x,z=center.y
  const size=faces.reduce((b,a)=>a.len>b.len?a:b)
  let rise=0
  if(polygon.length===4&&polygon[0].distanceTo(polygon[1])*polygon[1].distanceTo(polygon[2])<930&&floors<4&&seedB%11!==1)rise=4
  else if(hasGables(X+polygon[0].x*.001,Z+polygon[0].y*.001,floors,seedB,roofs[(seedB>>>6)%roofs.length]))rise=4
  if(rise===0&&extent>2.03){
   const cy=top+1.74
   parts.block(x,cy,z,2.35,.18,2.35,0x565e5e,2)
   for(const s of [-1,1])for(const u of [-1,1])parts.bar([x+s,top,z+u],[x+s,cy,z+u],.11,0x434848)
   if(seedB%2===0){
    parts.bar([x,cy,z],[x,cy+1.98,z],1.72,0xa5b0ad)
    for(let l=0;l<6;l++)parts.ring(x,cy+.19+l*.34,z,1.81,0x697776,1.57)
    parts.bar([x,cy+2,z],[x,cy+2.14,z],.64,0x434a4c)
   }else{
    parts.block(x,cy+.52,z,1.92,1.02,1.68,0xb6b4a5)
    parts.bar([x,cy+1.01,z],[x,cy+1.09,z],1.17,0x333d3d)
    for(let i=-4;i<=4;i++)parts.block(x+i*.13,cy+1.108,z,.039,.039,1.16,0x8a9491,2)
   }
  }
  if(seedB%3!==0){
   const u=x+size.n.x*.76,v=z+size.n.y*.76,h=top+rise+3.5
   parts.bar([u,top,v],[u,h,v],.067,0x494d48)
   parts.bar([u-1,h,v],[u+1,h,v],.048,0x8d9894)
   for(let i=0;i<6;i++)parts.bar([u-.9+.35*i,h,v-.64+.059*i],[u-.9+.35*i,h,v+.64-.059*i],.046,0x757e7b)
  }
 }
 facadeQuality=quality
 facadeCenter.set(X,Z)
 for(const child of facades.children)child.geometry.dispose()
 facades.clear()
 facades.position.set(X,0,Z)
 facades.scale.setScalar(.001)
 const model=mesh(parts.finish(),detailFinish,facades)
 model.layers.enable(2)
 if(labelPts.length){
  const labelMesh=new T.BufferGeometry()
  labelMesh.setAttribute('position',new T.Float32BufferAttribute(labelPts,3))
  labelMesh.setAttribute('uv',new T.Float32BufferAttribute(labelUV,2))
  mesh(labelMesh,nameBoard,facades)
 }
 countdown=1
}
