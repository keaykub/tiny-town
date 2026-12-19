const sheets=document.createElement('canvas')
sheets.width=sheets.height=2048
const brush=sheets.getContext('2d')
function paintCrown(i){
 const flip=localRandom(211+i*3197)
 const count=[18,24,14,31][i%4]
 const hue=[87,107,72,99,122,81,98,77,100,83,94,128,89,94,69,117][i]
 const aspect=.72+flip()*.25
 const groups=[]
 brush.save()
 brush.translate((i%4)*512+256,Math.floor(i/4)*512+256)
 brush.beginPath();brush.rect(-249,-249,498,498);brush.clip()
 for(let j=0;j<count;j++){
  const a=j*2.39996+i,r=190*Math.pow(j/count,.58)*(.79+flip()*.33)
  const x=r*Math.cos(a),y=r*Math.sin(a)*aspect
  const w=(45+flip()*40)*(1.13-r*.00171)
  const light=1.-r/454-y/429-x/998+flip()*.22
  for(let k=0;k<9;k++){
   const b=k*2.4+j,l=w*Math.sqrt(k/10)
   const u=x+l*Math.cos(b),v=y+l*Math.sin(b)
   groups.push([u,v,w*(.24+flip()*.37),light*(1.2-l/w*.56),hue+flip()*16-8])
  }
 }
 groups.sort((a,b)=>a[3]-b[3])
 for(const [x,y,r,k,h] of groups){
  brush.fillStyle='hsl('+h+' 43% '+clamp(8*k,5,21)+'%)'
  brush.beginPath();brush.ellipse(x,y+r*.23,r*.81,r*.84,0,0,Math.PI*2);brush.fill()
  for(let j=0;j<74;j++){
   const a=flip()*6.283,d=Math.sqrt(flip()),u=d*Math.cos(a),v=d*Math.sin(a)
   const light=clamp((23+flip()*12)*k*(1.24-d*.39-v*.49-u*.19),5,68)
   brush.fillStyle='hsl('+(h+flip()*8)+' '+(32+flip()*25)+'% '+light+'%)'
   brush.beginPath()
   brush.ellipse(x+r*u,y+r*v,r*(.104+.237*flip()),r*(.063+.101*flip()),a+.87*flip(),0,Math.PI*2)
   brush.fill()
  }
 }
 brush.restore()
}
for(let i=0;i<16;i++)paintCrown(i)
const foliage=new T.CanvasTexture(sheets)
foliage.flipY=false
uniforms.foliage={value:foliage}
