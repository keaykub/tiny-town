const sandScale=72,sandWidth=1441,sandHeight=3313
const shoreData=await (async()=>{
 const packed=binary['beaches.bin']
 const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
})()
const beaches=new T.DataTexture(shoreData,sandWidth,sandHeight,T.RGFormat)
beaches.minFilter=beaches.magFilter=T.LinearFilter
beaches.needsUpdate=true
uniforms.beaches={value:beaches}
const beachTiles=new Map()
const sandIndex=(i,j)=>2*((23*sandScale-j)*sandWidth+i+10*sandScale)
for(let j=60;j<612;j++)for(let i=96;i<336;i++){
 const start=sandIndex((i-216)*6,(j-336)*6)
 let active=false
 for(let b=0;b<7&&!active;b++)for(let a=0;a<7;a++){
  if(shoreData[start+2*(a-b*sandWidth)+1]){active=true;break}
 }
 if(active)beachTiles.set(j*432+i,new Float32Array(49))
}
