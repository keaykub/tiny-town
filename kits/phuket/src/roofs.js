function gables(polygon,triangles,level,material,vertex,indices){
 let longest=0,axis
 for(let i=0;i<polygon.length;i++){
  const edge=polygon[i].clone().sub(polygon[(i+1)%polygon.length])
  if(edge.lengthSq()>longest){axis=edge;longest=edge.lengthSq()}
 }
 if(!axis)return
 axis.normalize()
 const across=new T.Vector2(-axis.y,axis.x)
 const projected=polygon.map(p=>p.dot(across))
 const min=Math.min(...projected),max=Math.max(...projected)
 const span=max-min
 if(span<.002||span>.163)return
 const bays=Math.max(1,Math.round(span/.0115)),half=span/(2*bays),h=Math.min(.004,half*.61)
 function cut(input,k,dir){
  const out=[]
  for(let i=0;i<input.length;i++){
   const l=input[i],r=input[(i+1)%input.length],a=dir*(l.dot(across)-k),b=dir*(r.dot(across)-k)
   if(a>=0)out.push(l)
   if((a<0)!==(b<0))out.push(l.clone().lerp(r,a/(a-b)))
  }
  return out
 }
 for(let step=0;step<2*bays;step++){
  const k=min+step*half,edge=k+half
  const rise=p=>level+.00018+h*clamp((step%2?edge-p.dot(across):p.dot(across)-k)/half,0,1)
  for(const face of triangles){
   const patch=cut(cut(face.map(j=>polygon[j]),k,1),edge,-1)
   if(patch.length<3)continue
   if(step%2===0){
    const ridge=patch.filter(p=>Math.abs(p.dot(across)-edge)<.00000001)
    if(ridge.length===2){
     const [a,b]=ridge
     for(const side of [-1,1]){
      const u=a.clone().addScaledVector(across,side*.00021),v=b.clone().addScaledVector(across,side*.00021)
      const col=material>>16>(material&255)*1.36?0x873d22:0x615e57
      const t=vertex(a,level+h+.00037,col,0,-1)
      vertex(b,level+h+.00037,col,0,-1)
      vertex(v,level+h+.00009,col,0,-1)
      vertex(u,level+h+.00009,col,0,-1)
      indices.push(t,t+1,t+2,t,t+2,t+3)
     }
    }
   }
   const v=patch.map(p=>vertex(p,rise(p),material,p.dot(axis),-50+p.dot(across)))
   for(let j=1;j<v.length-1;j++)indices.push(v[0],v[j],v[j+1])
  }
  for(let i=0;i<polygon.length;i++){
   const l=polygon[i],r=polygon[(i+1)%polygon.length],a=l.dot(across),b=r.dot(across)
   if(Math.abs(b-a)<.00000001)continue
   const m=clamp((k-a)/(b-a),0,1),n=clamp((edge-a)/(b-a),0,1)
   if(Math.abs(m-n)<.0001)continue
   const left=l.clone().lerp(r,m),right=l.clone().lerp(r,n)
   const start=vertex(left,level,0xcdb693,0,-1)
   vertex(right,level,0xcdb693,0,-1)
   vertex(right,rise(right),0xe3d4b9,0,-1)
   vertex(left,rise(left),0xe3d4b9,0,-1)
   indices.push(start,start+1,start+2,start,start+2,start+3)
  }
 }
}
