const labels=atlasOf(1024)
const signShader=shader(`
uniform sampler2D namesMap;
varying vec2 tex;
void main(){
 vec2 q=tex;
 if(!gl_FrontFacing)q.x=1.-q.x;
 vec3 c=texture2D(namesMap,q).rgb;
 gl_FragColor=vec4(mix(grade(c),c,.34*night),1.);
}`,`
varying vec2 tex;
void main(){
 tex=uv;
 p=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`)
signShader.side=T.DoubleSide
uniforms.namesMap={value:labels.map}
const plates=new T.Mesh(new T.BufferGeometry(),signShader)
streetGroup.add(plates)
prototypeModel('pillar',(box,bar)=>{
 bar([0,-.36,0],[0,3.,0],.105,0x334a49)
 bar([0,-.1,0],[0,.41,0],.23,0x303b3a)
 bar([0,2.94,0],[0,3.1,0],.16,0xdbb362)
})
function signs(crossings,x,z,free,span){
 const ctx=labels.pen,pts=[],tex=[]
 ctx.fillStyle='#154844'
 ctx.fillRect(0,0,1024,1024)
 let count=0
 const dist=n=>Math.hypot(n.x-x,n.z-z)
 const ordered=crossings.filter(n=>dist(n)<.36&&n.arms.length>2).sort((a,b)=>dist(a)-dist(b))
 for(const n of ordered){
  const done=new Set()
  for(const arm of n.arms){
   const {name,width}=arm.way
   if(!name||count>=16||done.has(name))continue
   const point=[n.x,n.z,arm.angle]
   const [u,v]=roadPoint(point,n.radius+.0052,width*.5+.00083)
   if(!free(u,v))continue
   done.add(name)
   const y=ground(u,v)
   place('pillar',u,y,v)
   const top=count*64
   ctx.save()
   ctx.scale(3,1)
   ctx.strokeStyle='#ecd9a0';ctx.lineWidth=2
   ctx.strokeRect(2,top+3,337,58)
   ctx.fillStyle='#fff7db'
   ctx.font='bold 37px Tahoma, sans-serif'
   ctx.textAlign='center'
   ctx.textBaseline='middle'
   ctx.fillText(name,170,top+34,315)
   ctx.restore()
   for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const k=(a-.5)*.00294
    pts.push(u+k*Math.cos(arm.angle),y+.00238+.00059*b,v+k*Math.sin(arm.angle))
    tex.push(a,1-(count+1-b)/16)
   }
   count++
  }
 }
 labels.map.needsUpdate=true
 plates.geometry.dispose()
 const g=plates.geometry=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 plates.visible=count>0
}
for(const [idx,hue] of [0xc74126,0x316d80,0xe0d3ad].entries()){
 prototypeModel('scooter'+idx,(box,bar,tri,draw)=>{
  for(const x of [-.58,.58]){
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI*.5)
   draw(unitPost,x,.29,0,.58,.12,.58,0x252522,0,q)
   draw(unitPost,x,.29,0,.32,.135,.32,0xa5a5a0,0,q)
  }
  box(-.38,.59,0,.87,.38,.41,hue)
  box(-.36,.82,0,.88,.14,.42,0x272528)
  box(-.82,.66,0,.04,.1,.21,0xff4322)
  bar([.59,.27,0],[.44,1.08,0],.11,0x616360)
  box(.19,.35,0,.53,.13,.36,0x353830)
  box(.47,.77,0,.17,.51,.38,hue)
  bar([.4,1.07,-.36],[.4,1.07,.36],.059,0x303335)
  box(.53,1.06,0,.19,.14,.29,0xffebbb)
 })
 prototypeModel('person'+idx,(box,bar)=>{
  for(let s of [-1,1]){
   bar([s*.087,.04,s*.11],[0,.86,s*.093],.131,0x313b44)
   bar([0,1.34,s*.2],[-s*.14,.86,s*.26],.09,0xb98056)
   box(s*.087+.05,.055,s*.11,.225,.113,.119,0x322b28)
  }
  bar([0,.77,0],[0,1.42,0],.402,hue)
  bar([0,1.37,0],[0,1.69,0],.247,0xb68056)
  bar([-.021,1.59,0],[-.021,1.733,0],.277,0x28201b)
 })
}
