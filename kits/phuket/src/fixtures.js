prototypeModel('streetLamp',(box,bar)=>{
 bar([0,-.35,0],[0,6.8,0],.129,0x374447)
 bar([0,0,0],[0,.85,0],.245,0x27363b)
 bar([0,6.6,0],[0,7.32,-1.25],.082,0x687070)
 box(0,7.28,-1.52,.34,.146,.89,0x394849)
 box(0,7.17,-1.55,.268,.09,.735,0xffc070,2)
})
for(let i=0;i<2;i++)prototypeModel('signal'+i,(box,bar)=>{
 bar([0,-.28,0],[0,4.83,0],.132,0x333f42)
 for(let j=0;j<5;j++)bar([0,j*.29,0],[0,j*.29+.15,0],.156,0xf8ba39)
 box(0,3.89,0,.39,1.56,.57,0x212827)
 box(0,4.71,0,.49,.095,.66,0x262c2c)
 for(let j=0;j<3;j++){
  const y=4.37-j*.48
  bar([.18,y,0],[.266,y,0],.37,[0xf52d0f,0xffb500,0x1ce85d][j],3+3*i+j)
  box(.31,y+.206,0,.32,.049,.45,0x212323)
 }
})
prototypeModel('bench',(box,bar)=>{
 for(let j=0;j<4;j++)box(0,.5,j*.139-.21,1.8,.07,.122,0x96562c)
 for(let j=0;j<3;j++)box(0,.74+j*.12,.24,1.8,.1,.067,0x995e32)
 for(let j of [-1,1]){
  for(let k of [-1,1])bar([j*.66,-.15,k*.18],[j*.66,.49,k*.18],.095,0x34363a)
  bar([j*.66,.46,.24],[j*.66,1.04,.24],.078,0x34363a)
 }
})
prototypeModel('pot',(box,bar)=>{
 bar([0,-.08,0],[0,.61,0],.84,0x9e5b3d)
 bar([0,.59,0],[0,.7,0],.98,0xcc8957)
 bar([0,.61,0],[0,1.19,0],1.02,0x4b762d)
 bar([0,1.18,0],[0,1.34,0],.74,0x789434)
})
for(const [key,color] of Object.entries({concrete:0xb8b09c,red:0xc64532,white:0xe2dac5,shadow:0x414343,hedge:0x48662a})){
 prototypeModel(key,box=>box(0,.19,0,1,.38,1,color,['concrete','white','red'].includes(key)?9:0))
}
prototypeModel('bollard',(box,bar)=>{
 bar([0,-.25,0],[0,.76,0],.14,0x313635)
 bar([0,.53,0],[0,.66,0],.145,0xefc15e)
})
prototypeModel('shelter',(box,bar)=>{
 for(const x of [-1.58,1.58]){
  bar([x,-.4,.51],[x,2.7,.51],.1,0x263335)
  bar([x,2.44,.51],[x,2.7,-.67],.063,0x435351)
 }
 box(0,2.78,0,3.69,.19,1.6,0x1b615e)
 box(0,2.71,-.81,3.68,.16,.06,0xf7bf5d,2)
 box(0,.53,.18,3.2,.13,.46,0x946141)
 box(0,1.76,.54,2.96,1.26,.08,0xd7c5a0)
 box(0,1.76,.46,2.78,1.09,.05,0x35726c)
})
function* furnish(roads,crossings,x,z,radius,span,free,tree){
 const clearOfCorner=(px,pz,buffer)=>!crossings.some(n=>Math.abs(px-n.x)<n.radius+buffer&&Math.abs(pz-n.z)<n.radius+buffer&&Math.hypot(px-n.x,pz-n.z)<n.radius+buffer)
 const isNear=(px,pz)=>Math.abs(px-x)<radius&&Math.abs(pz-z)<radius
 const lamps=[]
 const pen=lampAtlas.pen
 const scale=lampAtlas.size/span
 pen.globalCompositeOperation='source-over'
 pen.fillStyle='#000'
 pen.fillRect(0,0,lampAtlas.size,lampAtlas.size)
 pen.globalCompositeOperation='lighter'
 function beam(u,v,strength,radius=.0135){
  nextLights.push([u,v,strength,radius])
  const px=(u-x)*scale+lampAtlas.size*.5,pz=(v-z)*scale+lampAtlas.size*.5,r=scale*radius
  const grad=pen.createRadialGradient(px,pz,0,px,pz,r)
  for(const [k,a] of [[0,.91],[.2,.69],[.48,.31],[.76,.078],[1,0]])grad.addColorStop(k,'rgba(255,0,0,'+a*strength+')')
  pen.fillStyle=grad
  pen.fillRect(px-r,pz-r,2*r,2*r)
 }

 for(const n of crossings){
  if(!isNear(n.x,n.z)||!n.busy||n.arms.length<3)continue
  for(const arm of n.arms){
   const {way,angle,incoming}=arm
   if(!incoming)continue
   const p=[n.x,n.z,angle]
   const edge=way.width*.5
   const [u,v]=roadPoint(p,n.radius+.0031,edge+.00059)
   if(ground(u,v)<.02)continue
   beam(...roadPoint(p,n.radius+.002,edge-.0018),.66)
   place('signal'+(Math.abs(Math.cos(angle))>.707?1:0),u,ground(u,v),v,angle)
   for(let side of [-1,1])for(let j=0;j<7;j++){
    const [a,b]=roadPoint(p,n.radius+j*.00055,side*(edge+.000125))
    place(j%2?'white':'red',a,ground(a,b)-.00018,b,angle,.549,.87,.27)
   }
  }
 }
 for(const w of roads){
  if(w.walk||w.type<2||!intersects(w,x,z,radius))continue
  yield
  const promenade=townRoad(w.id)
  const start=localRandom(w.id+518)
  const half=w.width*.5
  for(let side of [-1,1]){
   const spacing=w.name==='ถนนทวีวงศ์'?.009:w.type>=3?.015:.021
   for(let dist=.003+start()*.007;dist<w.total;dist+=spacing){
    const rng=localRandom(Math.imul(w.id+518,32353)+Math.round(dist*1000000)+side*483937)
    const base=atDistance(w,dist)
    const [px,pz]=roadPoint(base,0,side*(half+w.verge*(promenade?.941:.61)))
    if(!isNear(px,pz)||!clearOfCorner(px,pz,.004)||!free(px,pz)||shelterSpace(px,pz))continue
    const heading=base[2]+(side<0?Math.PI:0)
    if(lamps.every(([u,v])=>Math.hypot(px-u,pz-v)>.022)&&w.type>=3){
     place('streetLamp',px,ground(px,pz),pz,heading)
     beam(...roadPoint(base,0,side*(half-.0014)),.92)
     lamps.push([px,pz])
    }
    if(rng()<.83||w.name==='ถนนทวีวงศ์'){
     const [a,b]=roadPoint(base,.0031,side*(half+w.verge*(promenade?1.25:.58)))
     tree(a,b,4.9+rng()*4.6,w.name==='ถนนทวีวงศ์'||rng()<.48)
    }
    if(!promenade&&Math.hypot(px-x,pz-z)<.31){
     const [u,v]=roadPoint(base,-.00265,side*(half+.00085))
     if(free(u,v)){
      const pick=rng()
      if(pick<.31)place(rng()<.56?'pot':'bench',u,ground(u,v),v,heading)
      else if(pick<.65){
       for(let j=0;j<2;j++){
        const [a,b]=roadPoint(base,-.00265-j*.00123,side*(half+.00084))
        if(free(a,b)&&clearOfCorner(a,b,.004))place('scooter'+Math.floor(rng()*3),a,ground(a,b)+.00013,b,heading+.6)
       }
      }else place('person'+Math.floor(rng()*3),u,ground(u,v)+.00013,v,heading+(rng()>.5?3.14:0),.9+rng()*.19)
     }
    }
   }
   if(!intersects(w,x,z,.26))continue
   for(let dist=.00076;dist<w.total;dist+=.00152){
    const rng=localRandom(Math.imul(w.id+774,1777)+Math.round(dist*1000000)+side*15993)
    const base=atDistance(w,dist)
    const [px,pz]=roadPoint(base,0,side*(half+.00019))
    if(Math.hypot(px-x,pz-z)>.249||!clearOfCorner(px,pz,promenade?.0002:.0038)||!promenade&&!free(px,pz))continue
    const level=ground(px,pz)
    const [ax,az]=roadPoint(base,.00071,side*(half+.00019))
    if(Math.abs(ground(ax,az)-level)>.00028)continue
    place('concrete',px,level-.00024,pz,base[2],1.497,.99,.26,.86+rng()*.23)
    const [sx,sz]=roadPoint(base,0,side*(half+w.verge*.62))
    if(promenade||free(sx,sz))place('white',sx,ground(sx,sz)-.00027,sz,base[2],1.516,1.,w.verge*749,.71+rng()*.09)
    if(!promenade&&w.type>2&&rng()<.12)place('bollard',px,level,pz,base[2])
   }
  }
 }
 for(const spot of walkingNetwork.shelters){
  if(!isNear(spot.x,spot.z))continue
  const shift=spot.way.verge*.49+.00011
  const variation=.745+.25*Math.sin(spot.id*7.37)
  beam(spot.x-Math.cos(spot.face)*shift,spot.z-Math.sin(spot.face)*shift,variation*(spot.stall?.98:.68),.0055)
 }
 for(const [u,v,k] of streetFeatures){
  if(k!==3||!isNear(u/1e4,v/1e4))continue
  let best=.015,point=null
  for(const w of roads){
   if(!intersects(w,u/1e4,v/1e4,.02))continue
   for(let s=.001;s<w.total;s+=.004){
    const [a,b,angle]=atDistance(w,s),dist=Math.hypot(a-u/1e4,b-v/1e4)
    if(dist<best){best=dist;point=[a,b,angle,w.width]}
   }
  }
  if(!point)continue
  const [a,b,ang,width]=point
  const sign=(v/1e4-b)*Math.cos(ang)-(u/1e4-a)*Math.sin(ang)>0?1:-1
  const [px,pz]=roadPoint(point,0,sign*(width*.5+.0012))
  if(free(px,pz))place('shelter',px,ground(px,pz),pz,ang+(sign<0?Math.PI:0))
 }
}
