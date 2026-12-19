const layerNames=['aerial_grass_rock','aerial_asphalt_01','coast_sand_01','rocky_terrain_02','worn_cracked_plaster','clay_roof_tiles_02','worn_corrugated_iron','wood_planks_dirt']
const layerPixels=new Uint8Array(1024*1024*4*surfaces.length)
const tileCanvas=document.createElement('canvas')
tileCanvas.width=tileCanvas.height=1024
const tileCtx=tileCanvas.getContext('2d',{willReadFrequently:true})
for(let j=0;j<surfaces.length;j++){
 const source=new Image()
 source.src=surfaces[j]
 await source.decode()
 tileCtx.drawImage(source,0,0,1024,1024)
 layerPixels.set(tileCtx.getImageData(0,0,1024,1024).data,j*4194304)
}
const materialStack=new T.DataArrayTexture(layerPixels,1024,1024,surfaces.length)
materialStack.wrapS=materialStack.wrapT=T.RepeatWrapping
materialStack.magFilter=T.LinearFilter
materialStack.minFilter=T.LinearMipMapLinearFilter
materialStack.generateMipmaps=true
materialStack.anisotropy=4
materialStack.needsUpdate=true
const groundShaders=`
uniform highp sampler2DArray surfaces;
vec3 scan(vec2 uv,float layer){
 vec3 color=texture(surfaces,vec3(uv,layer)).rgb;
 vec3 n=texture(surfaces,vec3(uv,layer+1.)).xyz*2.-1.;
 float detail=dot(n.xy,vec2(-.53,.28));
 return color*(1.+detail*(1.-.55*day));
}
vec3 stone(vec3 w,vec3 normal){
 vec3 a=pow(abs(normal),vec3(4.));
 a/=max(.00001,a.x+a.y+a.z);
 return scan(w.zy*32.,6.)*a.x+scan(w.xz*32.,6.)*a.y+scan(w.xy*32.,6.)*a.z;
}
`
const [westEnd,eastEnd]=plan.thresholds.map(([lat,lon])=>new T.Vector2((lon-98.35)*100,(7.98-lat)*100))
const stripCenter=westEnd.clone().lerp(eastEnd,.5)
const stripHalf=eastEnd.distanceTo(westEnd)*.5
const stripAxis=eastEnd.clone().sub(westEnd).normalize()
const stripYaw=Math.atan2(-stripAxis.y,stripAxis.x)
const fieldLevel=.0983
function stripUV(x,z){
 const dx=x-stripCenter.x,dz=z-stripCenter.y
 return [dx*stripAxis.x+dz*stripAxis.y,dz*stripAxis.x-dx*stripAxis.y]
}
function apron(x,z,slack=0){
 if(Math.abs(x-stripCenter.x)>1.55+slack||Math.abs(z-stripCenter.y)>.75+slack)return false
 const [u,v]=stripUV(x,z)
 return Math.abs(u+.18)<.47+slack&&v>.052-slack&&v<.452+slack||Math.abs(u)<stripHalf+.064+slack&&v>-.112-slack&&v<.186+slack
}
for(let iz=0;iz<673;iz++)for(let ix=0;ix<433;ix++){
 const x=ix/12-18,z=iz/12-28
 const [u,v]=stripUV(x,z)
 const margin=Math.min(Math.max(Math.abs(u)-stripHalf-.018,Math.abs(v-.037)-.15),Math.max(Math.abs(u+.18)-.44,Math.abs(v-.28)-.169))
 const fade=1-T.MathUtils.smoothstep(margin,.089,.208)
 const i=iz*433+ix
 if(fade)height[i]=Math.round(height[i]*(1-fade)+485*fade)
}
