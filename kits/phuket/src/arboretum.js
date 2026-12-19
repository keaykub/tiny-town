function crownModel(name,seed,palette,shape){
 prototypeModel(name,(box,bar,tri,draw,spray)=>{
  const flip=localRandom(seed)
  const bark=0x66513d
  const base=[0,-.5,0],fork=[.13,2.7,-.18]
  bar(base,fork,.48,bark)
  bar(fork,[-.19,4.49,.27],.36,0x786148)
  for(let i=0;i<4;i++){
   const a=i*1.57
   bar([Math.sin(a)*.48,.025,Math.cos(a)*.48],[0,1.2,0],.21,bark)
  }
  const twig=(x,y,z,r)=>{
   const color=palette[Math.floor(flip()*palette.length)]
   const top=[x,y+r*.81,z],bottom=[x,y-r*.64,z]
   for(let j=0;j<11;j++){
    const a=j*2.39996,b=.16+.89*Math.sqrt(j/11),dx=Math.cos(a),dz=Math.sin(a)
    const px=x+r*b*dx,py=y+r*(.99-b*.73+flip()*.31),pz=z+r*b*dz
    const w=r*(.47+.28*flip()),tilt=.14+.91*flip()
    const leaf=(u,v)=>[px+w*(u*dz-v*dx*Math.cos(tilt)),py+w*v*Math.sin(tilt),pz-w*(u*dx+v*dz*Math.cos(tilt))]
    spray(leaf(-1,-1),leaf(1,-1),leaf(1,1),leaf(-1,1),palette[Math.floor(flip()*palette.length)],Math.floor(flip()*16))
   }
   const ring=[]
   for(let i=0;i<8;i++){
    const a=i*.785398
    const d=r*(.57+.31*flip())
    ring.push([x+d*Math.sin(a),y+r*(flip()-.53)*.53,z+d*Math.cos(a)])
   }
   for(let i=0;i<8;i++){
    const l=ring[i],q=ring[(i+1)%8]
    tri(l,q,top,color,1)
    tri(q,l,bottom,palette[0],1)
    const tip=[l[0]+(l[0]-x)*.25,l[1]+(.22-flip()*.54)*r,l[2]+(l[2]-z)*.25]
    tri(l,tip,[(q[0]+l[0])*.5,l[1]+.23*r,(q[2]+l[2])*.5],palette[Math.floor(flip()*palette.length)],1)
   }
  }
  for(let j=0;j<9;j++){
   const a=j*2.3999,h=4.67+flip()*1.85+j*.185,r=(3.6-j*.29)*shape
   const x=Math.cos(a)*r,z=Math.sin(a)*r
   const branch=[x*.64,h-1.63,z*.64]
   bar(j<5?fork:[-.19,4.49,.27],branch,.166,bark)
   bar(branch,[x,h,z],.102,bark)
   for(let k=0;k<4;k++){
    const b=k*1.57+flip()
    twig(x+Math.cos(b)*.87,h+flip()*.81,z+Math.sin(b)*.92,.86+flip()*.84)
   }
  }
 })
}
crownModel('rainTree',416,[0x234125,0x517334,0x405f29,0x708d3b,0x8a9f43],1.17)
crownModel('tamarind',72,[0x143923,0x365426,0x2c6030,0x547530,0x698935],.67)
crownModel('flowers',873,[0x295828,0x57742e,0x709142,0xb7432b,0xe37943],.89)
prototypeModel('palm',(box,bar,tri)=>{
 let trunk=[0,-.6,0]
 for(let i=1;i<=9;i++){
  const end=[.79*Math.sin(i*.21),i*.91,Math.pow(i/9,2)*.57]
  bar(trunk,end,.36-.014*i,i%2?0x826846:0x73573d)
  trunk=end
 }
 const random=localRandom(106)
 for(let i=0;i<17;i++){
  const a=i*2.399,pitch=i/17,r=3.88-1.41*pitch+.35*random()
  const shade=[0x355e24,0x779338,0x3c6a29,0x698832,0x516723]
  const tip=(u,v=0)=>[trunk[0]+Math.cos(a)*u*r-Math.sin(a)*v,8.17+(3.66+2.46*pitch)*u-(5.49-2.51*pitch)*u*u-Math.abs(v)*.83,trunk[2]+Math.sin(a)*u*r+Math.cos(a)*v]
  for(let j=0;j<22;j++){
   const u=j/22,v=(j+1)/22
   const w=(.06+Math.sin(Math.PI*(.02+u*.97))*.57)*(1.-.29*pitch)
   const l=tip(u),q=tip(v)
   const color=shade[(i+j%2)%5]
   tri(tip(u,-.033),tip(u,.033),q,0xa6a043,1)
   for(const s of [-1,1]){
    const span=w*s*(.78+.36*random()),sweep=Math.abs(span)*.19
    const toe=tip(v+sweep+.021,span),heel=tip(u+sweep+.044,span*.72)
    tri(l,q,toe,color,1);tri(toe,l,heel,shade[i%5],1)
   }
  }
 }
})
