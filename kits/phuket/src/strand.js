function patchHeight(x,z){
 const u=(x+18)*12,v=(z+28)*12
 return uplands[Math.floor(u)+432*Math.floor(v)]?highlandHeight(x,z):coarseHeight(x,z)
}
function ground(x,z){
 if(x<=-10||x>=10||z<=-23||z>=23)return patchHeight(x,z)
 let u=(x+18)*12,v=(z+28)*12
 const a=beachTiles.get(Math.floor(u)+Math.floor(v)*432)
 if(!a)return patchHeight(x,z)
 u=(u%1)*6;v=(v%1)*6
 const k=Math.floor(v)*7+Math.floor(u)
 u%=1;v%=1
 return u+v<=1?a[k]*(1-u-v)+a[k+1]*u+a[k+7]*v:a[k+8]*(u+v-1)+a[k+1]*(1-v)+a[k+7]*(1-u)
}
function onBeach(x,z){
 if(Math.abs(x)>=10||Math.abs(z)>=23)return false
 const k=sandIndex(Math.round(x*sandScale),Math.round(z*sandScale))
 return shoreData[k+1]>104&&shoreData[k]<182
}
function palmBelt(x,z){
 if(x> -3.9||x< -9.6||Math.abs(z)>22||apron(x,z,.094))return false
 const k=sandIndex(Math.round(x*sandScale),Math.round(z*sandScale))
 return shoreData[k+1]>190&&shoreData[k]>=176&&shoreData[k]<=187
}
function refineCoast(){
 const ids=terrain.index.array
 for(let row=60;row<612;row+=24)for(let col=96;col<336;col+=24){
  const xyz=[],tris=[],grid=new Map()
  for(let j=row;j<row+24;j++)for(let i=col;i<col+24;i++){
   const start=sandIndex((i-216)*6,(j-336)*6)
   const id=j*432+i,heights=beachTiles.get(id)
   if(!heights)continue
   const index=new Int32Array(49)
   ids.fill(0,id*6,id*6+6)
   for(let b=0;b<7;b++)for(let a=0;a<7;a++){
    const k=start+2*(a-b*sandWidth)
    if(!grid.has(k)){
     const x=((i-216)*6+a)/sandScale,z=((j-336)*6+b)/sandScale
     const d=(shoreData[k]-128)/437
     const f=T.MathUtils.smoothstep(shoreData[k+1]/255,0,.86)
     const h=patchHeight(x,z)
     const ripple=.00022*Math.sin(81*z+29*x)+.00014*Math.cos(72*x-33*z)
     const y=d*(.081+.149*T.MathUtils.smoothstep(-d,.018,.072))+.0014*T.MathUtils.smoothstep(d,.081,.121)+ripple
     const beach=T.MathUtils.lerp(y,Math.max(.013,h),T.MathUtils.smoothstep(d,.115,.188))
     grid.set(k,xyz.length/3)
     xyz.push(x,T.MathUtils.lerp(h,beach,f),z)
    }
    const n=7*b+a
    index[n]=grid.get(k)
    heights[n]=xyz[3*index[n]+1]
    if(a&&b)tris.push(index[n-8],index[n-1],index[n-7],index[n-1],index[n],index[n-7])
   }
  }
  if(!tris.length)continue
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(tris)
  mesh(g,landSurface).layers.enable(2)
 }
}
refineCoast()
const beachGuests=[]
function beachFurniture(){
 const fabric=[0x176f80,0xbc4822,0xf6d78d,0xd28b2a,0x3d78a0]
 const bays=[
  [-6.41,-5.16,7.52,9.29,.049],
  [-6.36,-5.39,12.36,14.96,.067],
  [-5.94,-5.02,15.68,16.45,.038],
  [-5.4,-5.01,17.17,17.52,.05],
  [-7.19,-6.54,1.82,2.78,.063],
  [-7.52,-7.05,.17,.69,.052],
  [-6.62,-5.58,-4.22,-.86,.112],
  [-4.84,-4.21,20.27,20.56,.045],
  [-7.59,-7.02,-8.13,-7.49,.082]
 ]
 const shore=(x,z)=>shoreData[sandIndex(Math.round(x*sandScale),Math.round(z*sandScale))]
 for(const [left,right,north,south,gap] of bays){
  const {bar,quad,finish}=workshop()
  const mid=(north+south)*.5
  let key=Math.floor(3911*mid)
  const random=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296)
  for(let z=north;z<south;z+=gap*(.72+.64*random())){
   let x=left
   const target=.0046+random()*.0026
   while(x<right&&(!onBeach(x,z)||ground(x,z)<target))x+=.002
   if(x>=right||ground(x,z)>target+.001)continue
   const yaw=Math.atan2(shore(x,z+.016)-shore(x,z-.016),shore(x+.016,z)-shore(x-.016,z))
   const c=Math.cos(yaw),s=Math.sin(yaw)
   if(c<.16)continue
   const n=3+Math.floor(random()*4),rows=random()<.39?2:1
   const cloth=fabric[Math.floor(random()*fabric.length)]
   for(let row=0;row<rows;row++)for(let j=0;j<n;j++){
    if(random()<.126)continue
    const u=row*.007+random()*.00096,v=(j-n*.5)*.00536+row*.0021
    const X=x+u*c-v*s,Z=z+v*c+u*s
    const y=ground(X,Z)*1000
    if(y<3.7||y>9.6||!onBeach(X,Z))continue
    const pos=(a,b,h)=>[(X-left)*1000+a*c-b*s,y+h,(Z-mid)*1000+b*c+a*s]
    const radius=1.81+.24*random()
    bar(pos(0,0,-.4),pos(0,0,2.97),.091,0x9d794c)
    const rim=(k,r,h)=>pos(Math.cos(k*Math.PI/6)*r,Math.sin(k*Math.PI/6)*r,h)
    for(let k=0;k<12;k++){
     const color=k%2?0xe5dbc0:cloth
     const a=rim(k,radius,2.21),b=rim(k+1,radius,2.21),top=pos(0,0,2.91)
     quad(a,b,top,top,color)
     quad(a,b,rim(k+1,radius,2.055),rim(k,radius,2.055),color)
    }
    for(const t of [-1,1]){
     const chair=(a,b,h)=>pos(a,t*.78+b,h)
     quad(chair(-1.46,-.39,.31),chair(-1.46,.39,.31),chair(.41,.39,.48),chair(.41,-.39,.48),0xcbb598)
     quad(chair(.41,-.39,.48),chair(.41,.39,.48),chair(1.09,.39,1.12),chair(1.09,-.39,1.12),cloth)
     for(const a of [-1.13,.34])for(const b of [-.35,.35])bar(chair(a,b,-.25),chair(a,b,.47),.086,0x795637,1)
    }
   }
   const party=Math.floor(Math.abs(Math.sin(z*37))*4)
   for(let k=0;k<party;k++){
    const a=-.011-.008*Math.sin(z*39)**2+k*.0011,b=.007+.0017*Math.cos(4*k+z*37)
    const X=x+a*c-b*s,Z=z+a*s+b*c
    if(onBeach(X,Z)&&ground(X,Z)>.0016)beachGuests.push([X,Z,yaw+1.57+k*(Math.PI*.81),k])
   }
   if(random()<.26){
    const x0=x-.014*c,z0=z-.014*s
    for(let j=0;j<3;j++){
     const X=x0-s*j*.00176,Z=z0+c*j*.00176,h=ground(X,Z)*1000
     if(h<1.6||h>7)continue
     const pos=(a,b,v)=>[(X-left)*1000+a*c-b*s,h+v,(Z-mid)*1000+b*c+a*s]
     const rim=i=>pos(2.04*Math.cos(i*.392699),.47*Math.sin(i*.392699),.257+.16*Math.cos(i*.392699))
     for(let k=0;k<16;k++){
      quad(rim(k),rim(k+1),pos(0,0,.31),pos(0,0,.31),[0xd35d19,0x1c98a3,0xe9ae39][j])
      quad(rim(k),rim(k+1),pos(0,0,-.12),pos(0,0,-.12),0xf3e3b8)
     }
     bar(pos(-.67,0,.31),pos(.53,0,.31),.19,0x363c3d)
    }
   }
  }
  const o=mesh(finish(),detailFinish)
  o.scale.setScalar(.001)
  o.position.set(left,0,mid)
  o.layers.enable(2)
 }
}
