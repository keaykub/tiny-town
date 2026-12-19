const ridgeData=await (async()=>{
 const zipped=binary['relief.bin']
 const stream=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Int8Array(await new Response(stream).arrayBuffer())
})()
const ridges=new Float32Array(1297*2017)
const uplands=new Uint8Array(432*672)
function reliefPoint(i,j){
 const k=j*1297+i
 if(ridges[k])return ridges[k]
 const x=i/36-18,z=j/36-28,h=coarseHeight(x,z)
 let y=h
 if(h>.178&&!apron(x,z,.093)&&!(x>=-7&&x<=-5&&z>=7&&z<=10)){
  const f=fieldAt(x,z),forest=data[f+2]/255
  const preserve=T.MathUtils.smoothstep(onSummit(x,z),.178,.365)*T.MathUtils.smoothstep(Math.hypot(x+4.34,z-21.82),.165,.36)
  const influence=T.MathUtils.smoothstep(h,.178,.48)*preserve*(1-data[f+1]/255)*(.29+.71*forest)
  y+=clamp(ridgeData[k]*.00123,-.089,.089)*influence
 }
 ridges[k]=y
 return y
}
function refineHighlands(){
 const ids=terrain.index.array
 for(let row=0;row<672;row+=24)for(let col=0;col<432;col+=24){
  const xyz=[],tris=[],grid=new Map()
  const add=(i,j)=>{
   const k=j*1297+i
   if(grid.has(k))return grid.get(k)
   const id=xyz.length/3
   xyz.push(i/36-18,reliefPoint(i,j),j/36-28)
   grid.set(k,id)
   return id
  }
  for(let j=row;j<row+24;j++)for(let i=col;i<col+24;i++){
   const a=i+j*433,k=i+j*432
   if(Math.max(height[a],height[a+1],height[a+433],height[a+434])<=890)continue
   uplands[k]=1
   ids.fill(0,6*k,6*k+6)
   for(let v=j*3;v<j*3+3;v++)for(let u=i*3;u<i*3+3;u++){
    const p=add(u,v),q=add(u+1,v),r=add(u,v+1),s=add(u+1,v+1)
    if(!beachTiles.has(k))tris.push(p,r,q,r,s,q)
   }
  }
  if(!tris.length)continue
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(tris)
  mesh(g,landSurface).layers.enable(2)
 }
}
refineHighlands()
function highlandHeight(x,z){
 let u=(x+18)*36,v=(z+28)*36
 const k=Math.floor(u)+Math.floor(v)*1297
 u%=1;v%=1
 return u+v<=1?ridges[k]*(1-u-v)+ridges[k+1]*u+ridges[k+1297]*v:ridges[k+1298]*(u+v-1)+ridges[k+1]*(1-v)+ridges[k+1297]*(1-u)
}
