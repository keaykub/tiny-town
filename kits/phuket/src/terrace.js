function buildSanctuary(){
 const {block,quad,bar,solid,finish}=workshop()
 const tile=0xdbd6cc,white=0xfff5df,sand=0xc6b79d,rail=0xb89655,dark=0x403b34,bronze=0x926136,granite=0x958879
 const spin=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a)
 const polar=(r,a,h)=>[r*Math.sin(a),h,r*Math.cos(a)]
 function arc(r,y,h,tone,n=96){
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n
   quad(polar(r,a,y),polar(r,b,y),polar(r,b,y+h),polar(r,a,y+h),tone,6)
   quad(polar(r,a,y+h),polar(r,b,y+h),[0,y+h,0],[0,y+h,0],tone,6)
  }
 }
 arc(22.3,-21,20,granite)
 arc(22.75,-1.4,.98,tile)
 arc(16.77,-.43,.46,white)
 arc(14.83,0,3.45,dark)
 arc(17.6,3.3,.37,granite)
 arc(17.79,3.63,.24,tile)
 for(let i=0;i<52;i++){
  const a=i*Math.PI/26,b=(i+1)*Math.PI/26,rot=spin(a)
  block(...polar(15.92,a,1.77),.58,3.33,.71,sand,6,rot)
  for(let h of [.37,3.16])block(...polar(15.92,a,h),.81,.46,.96,white,6,rot)
  block(...polar(14.99,a+.06,1.58),1.17,2.89,.14,0x34251d,1,rot)
  for(let v=0;v<5;v++)bar(polar(15.28,a+.022+v*.019,.41),polar(15.28,a+.022+v*.019,2.89),.044,bronze)
  block(...polar(16.03,a+.061,3.14),1.46,.24,.55,rail,2,rot)
  if(i%2===0)solid(stock.bead,...polar(16.28,a,2.69),.23,.42,.23,0xf1b35d,4)
  if(Math.cos(a)>.945||Math.cos(b)>.945)continue
  for(let h of [-.29,.66])bar(polar(22.36,a,h),polar(22.36,b,h),.18,tile)
  for(let j=0;j<4;j++){
   const u=a+(b-a)*j/4
   bar(polar(22.36,u,-.35),polar(22.36,u,.65),j?.15:.27,tile)
   if(!j)solid(stock.bead,...polar(22.36,u,.8),.37,.45,.37,sand)
  }
  for(let y=-10.8;y<-2;y+=1.42)bar(polar(22.32,a,y),polar(22.32,b,y),.062,0x695f57)
  block(...polar(22.32,a,-6.34),.45,9.92,.41,sand,6,rot)
 }
 for(let j=0;j<40;j++){
  const y=-.44-j*.198,z=20.4+j*.411
  block(0,y-5.1,z,13.27,10.2,.43,j%5===0?0xd6c6ac:tile,6)
  block(0,y-.042,z+.211,13.31,.088,.051,granite)
  for(let s of [-1,1])block(s*6.51,y+.14,z,.63,.84,.421,white,6)
 }
 for(let x of [-6.49,-2.19,2.19,6.49]){
  const edge=Math.abs(x)>4
  for(let j=0;j<=10;j++)bar([x,-.45-j*.792,20.4+j*1.644],[x,.59-j*.792,20.4+j*1.644],edge?.19:.084,rail)
  bar([x,.62,20.39],[x,-7.3,36.84],edge?.24:.102,rail)
  if(edge){
   for(let j=0;j<12;j++){
    const a=j/12,b=(j+1)/12
    const naga=k=>[x,-7.71+Math.pow(k,2)*2.16,36.53+k*1.59]
    bar(naga(a),naga(b),.49+.34*a,bronze)
   }
   solid(stock.bead,x,-5.42,38.12,.69,.94,1.31,rail,2)
   bar([x,-5.28,38.2],[x,-4.4,37.69],.17,rail)
  }
 }
 block(0,-17.83,40,23,19.2,7.22,granite,6)
 for(let j=0;j<17;j++)block((j-8)*1.348,-8.21,40,1.327,.17,7.21,j%3?sand:tile,6)
 for(let s of [-1,1]){
  for(let j=0;j<10;j++)bar([s*11.33,-8.25,36.56+j*.752],[s*11.33,-7.18,36.56+j*.752],.138,white)
  bar([s*11.33,-7.18,36.56],[s*11.33,-7.18,43.45],.14,rail)
  for(let j=0;j<6;j++){
   const a=s*(.41+j*.395)
   const p=polar(21.3,a,-.3)
   bar(p,polar(21.3,a,2.39),.092,dark)
   solid(stock.bead,...polar(21.3,a,2.47),.39,.48,.39,0xffd59a,4)
   block(...polar(20.21,a+.065,-.109),2.08,.53,.67,0x865941,1,spin(a))
  }
 }
 const ornament=(px,py,pz,h=1)=>{
  bar([px,py,pz],[px,py+.87*h,pz],1.23*h,0x8a4925,1)
  bar([px,py+.72*h,pz],[px,py+.93*h,pz],1.43*h,0xcc8b53,1)
  for(let j=0;j<8;j++){
   const a=j*2.39
   solid(stock.bead,px+Math.cos(a)*.36*h,py+(1.47+.42*Math.sin(a*4))*h,pz+Math.sin(a)*.36*h,.76*h,1.32*h,.76*h,[0x415e29,0x668134,0x304d32][j%3])
   solid(stock.bead,px+Math.cos(a)*.58*h,py+1.97*h,pz+Math.sin(a)*.58*h,.28*h,.23*h,.26*h,j%2?0xe79d18:0xc7472d)
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<5;i++){
   const z=21.68+i*3.37,y=-1.09-i*1.628
   ornament(s*5.74,y,z,.66)
   bar([s*6.5,y+.1,z],[s*6.5,y+1.04,z],.196,rail)
   solid(stock.bead,s*6.5,y+1.29,z,.5,.57,.5,0xffdb94,4)
  }
  for(let j=0;j<7;j++){
   const a=s*(.47+j*.386)
   ornament(...polar(21.33,a+.084,-.39),.82)
   const [x,y,z]=polar(21.66,a-.1,-.37)
   bar([x,y,z],[x,4.14,z],.074,bronze)
   solid(stock.bead,x,4.18,z,.154,.22,.154,rail)
   const flag=[0xb62023,white,0x17356b,0x17356b,white,0xc02426]
   for(let m=0;m<6;m++){
    const v=4.03-m*.167
    quad([x,v,z],[x,v-.166,z],[x+1.49,v-.44,z-.56],[x+1.49,v-.274,z-.56],j%2?0xffba21:flag[m],5)
   }
  }
  const x=s*12.93
  block(x,-17.79,41,9.61,19.29,9.42,granite,6)
  block(x,-8.17,41,9.72,.38,9.58,tile,6)
  for(let i of [-1,1])for(let j of [-1,1]){
   const px=x+i*3.93,z=41+j*3.84
   bar([px,-8.04,z],[px,-3.29,z],.362,0x7e3923,1)
   bar([px,-4.03,z],[px,-3.42,z],.533,rail)
   bar([px,-7.98,z],[px,-7.3,z],.588,rail)
  }
  for(let i of [-1,1]){
   quad([x-5.62,-3.41,41+i*5.18],[x+5.62,-3.41,41+i*5.18],[x+4.32,-.152,41],[x-4.32,-.152,41],0x913625,1)
   bar([x-5.62,-3.41,41+i*5.18],[x+5.62,-3.41,41+i*5.18],.27,rail)
   quad([x+i*5.62,-3.41,35.82],[x+i*5.62,-3.41,46.18],[x+i*4.32,-.152,41],[x+i*4.32,-.152,41],0xb35a34,1)
   bar([x+i*4.32,-.152,41],[x+i*5.28,1.08,41],.24,rail)
   for(let j=-5;j<=5;j++)bar([x+j*1.08,-3.37,41+i*5.19],[x+j*.83,-.14,41],.093,0xd39b58)
  }
  bar([x-4.5,-.15,41],[x+4.5,-.15,41],.291,rail)
  ornament(s*6.92,-8.1,42.65)
  for(let i=0;i<5;i++){
   block(s*(12+i),-10.44,30,1.1,3.58,8.12,0x77883b)
   for(let j=0;j<4;j++)solid(stock.bead,s*(12+i),-9.17,27+j*1.97,3.22,2.8+1.04*Math.sin(j+i),3.27,j%2?0x4c702e:0x537334)
  }
 }
 for(let j=0;j<14;j++){
  block(0,-9.07-j*.079,43.76+j*.48,8.57,1.75,.511,sand,6)
  for(const s of [-1,1])block(s*4.15,-8.01-j*.079,43.76+j*.48,.36,1.15,.51,tile,6)
 }
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=s*(5.84+j*2.3)
   block(x,-10.33,46.81,2.32,2.21,1.23,granite,6)
   solid(stock.bead,x,-8.91,47.28,2.81,2.19,2.41,j%2?0x577938:0x366136)
   if(j%2===0)ornament(x,-8.67,47.38,.68)
  }
 }
 const g=mesh(finish(),detailFinish,sanctuary)
 g.layers.enable(2)
 const gilded=shader(`
 varying vec3 N;
 void main(){
  vec3 n=normalize(N);
  float k=.44+.54*max(dot(n,normalize(vec3(.81,.6,.25))),0.)+pow(1.-abs(dot(n,normalize(cameraPosition-p))),2.)*.31;
  gl_FragColor=vec4(grade(vec3(.98,.66,.21)*k)+night*vec3(.45,.24,.032),1.);
 }`,`varying vec3 N;void main(){p=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`)
 gilded.side=T.DoubleSide
 const small=new T.Group()
 sanctuary.add(small)
 for(const shape of [figures[1],lotus.geometry])mesh(shape,gilded,small).layers.enable(2)
 small.position.set(-18.66,-.96,2.36)
 small.scale.setScalar(.188)
 small.layers.enable(2)
}
buildSanctuary()
