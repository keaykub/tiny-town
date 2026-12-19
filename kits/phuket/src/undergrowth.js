for(let type=0;type<3;type++){
 prototypeModel('bed'+type,(box,bar,tri)=>{
  const r=localRandom(701+type*13)
  const shades=[[0x244524,0x51722d,0x7d973b,0x3f6625],[0x15422d,0x21653d,0x327534,0x62852b],[0x38541f,0x718934,0x93a843,0x3e6432]][type]
  const count=[33,15,25][type]
  for(let i=0;i<count;i++){
   const a=i*2.39996+r()*.31,dx=Math.cos(a),dz=Math.sin(a),u=i/count
   const reach=(1.-.61*u)*(.72+r()*.53)
   const h=(.24+1.19*u)*(.57+r()*.55)*(type===1?1.42:1.)
   const width=(type===1?.188:type===2?.039:.092)*(.7+.57*r())
   const position=(f,k)=>[dx*reach*f-k*dz,.042+h*f+reach*.65*4*f*(1-f)*.73-Math.abs(k)*.5,dz*reach*f+k*dx]
   const color=shades[Math.floor(r()*4)]
   const slices=type===1?5:2
   for(let j=0;j<slices;j++){
    const from=j/slices,to=(j+1)/slices
    const l=position(from,0),m=position(to,0)
    for(const sign of [-1,1]){
     const edge=t=>position(t,sign*Math.sin(Math.PI*t)*width)
     if(j)tri(l,edge(from),m,color,1)
     if(j+1<slices)tri(edge(from),edge(to),m,color,1)
    }
   }
   if(type===1&&i>10){
    const x=dx*.19,z=dz*.19
    bar([x,0,z],[x,h+.16,z],.026,0x528432)
    for(let j=0;j<5;j++){
     const s=j%2?1:-1,y=h+.04+j*.052
     tri([x-.058,y,z-.046],[x+.056,y+.052,z+.046],[x+s*.127,y+.143,z-.06],j<3?0xd74819:0xfa9121,1)
    }
   }
  }
 })
}
function undergrowth(x,z,h,free,random){
 if(h<.3||Math.hypot(x-nextOrigin.x,z-nextOrigin.y)>.142||random()>.76)return
 const n=2+Math.floor(5*random()),phase=random()*6.28
 const special=random()<.25
 for(let i=0;i<n;i++){
  const a=phase+i*2.39996,d=.00059+random()*.00235
  const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d
  if(!free(u,v)||shelterSpace(u,v))continue
  const size=.46+.62*random(),edge=.00075*size
  if(!free(u-edge,v)||!free(u+edge,v)||!free(u,v-edge)||!free(u,v+edge))continue
  const level=ground(u,v)
  if(Math.abs(level-ground(u+edge,v+edge))>.00094)continue
  const pen=lampAtlas.pen,s=lampAtlas.size/furnitureSpan
  const px=lampAtlas.size/2+(u-nextOrigin.x)*s,py=lampAtlas.size/2+(v-nextOrigin.y)*s,rad=size*s*.00143
  const shadow=pen.createRadialGradient(px,py,0,px,py,rad)
  shadow.addColorStop(0,'#00fa96');shadow.addColorStop(.57,'#00aa35');shadow.addColorStop(1,'rgba(0,0,0,0)')
  pen.fillStyle=shadow;pen.fillRect(px-rad,py-rad,rad*2,rad*2)
  place('bed'+(special&&i===0?1:random()<.55?0:2),u,level-.000062,v,a,size,size*(.56+.57*random()),size,.74+.33*random())
 }
}
