// Animate the details on the hand-held props without shifting the actor's outline.
function deviceDetail(c,n,j,age){
 const t=age*.001,pulse=.5+.5*Math.sin(12*t)
 c.lineJoin='round';c.lineCap='round'
 if(n===6&&j===7){
  const d=(t-.52)%1
  c.shadowColor='#5afcfe';c.shadowBlur=8
  line(c,[[579,1140],[579+58*d,1140+Math.sin(9*d)*2]],'#7dfffc',3)
  star(c,579,1140,7+11*pulse,'#baffff')
 }else if(n===6){
  const d=limit((t-2.57)/1.28)
  c.shadowColor='#ff64d9';c.shadowBlur=7
  c.beginPath();c.arc(1011,1081,31,Math.PI*1.04,Math.PI*(1.04+.89*d))
  c.strokeStyle='#fff7c8';c.lineWidth=2.5;c.stroke()
  const path=[[929,1103],[961,1081],[979,1096],[993,1083],[1007,1097],[1018,1091],[1037,1106],[1058,1093],[1074,1110]]
  const f=d*(path.length-1),i=Math.min(Math.floor(f),path.length-2)
  const [x,y]=path[i].map((v,k)=>v+(path[i+1][k]-v)*(f-i))
  line(c,[...path.slice(0,i+1),[x,y]],'#ffcef9',2.8)
  star(c,x,y,7+5*pulse,'#fff')
 }else if(j===7){
  star(c,573,1105,7+12*pulse,'#ffebad')
  for(let i=0;i<4;i++){
   const d=(t*1.78+i*.25)%1
   c.globalAlpha=1-d
   dot(c,573+d*(i%2?34:-27),1105-39*Math.sin(d*2.5),2.8,'#fff498')
  }
 }else{
  for(const [x,y] of [[1009,1086],[1100,1085]]){
   c.save();c.translate(x,y)
   c.rotate((t-2.57)**2*4.5)
   for(let i=0;i<7;i++){
    c.rotate(tau/7)
    c.beginPath();c.moveTo(0,-12);c.quadraticCurveTo(4,-27,-6,-30)
    c.lineTo(10,-28);c.quadraticCurveTo(14,-20,5,-11)
    c.fillStyle=i%2?'#b4e958b0':'#e8fb9699';c.fill()
   }
   c.restore()
   ring(c,x,y,32,'#d4ff69')
  }
 }
}
// These small instruments live in the space between the title and the actor.
// For sky and landscape clicks, keep the whole effect on the clicked side of the prompt.
function consoleEffect(x,y,typing){
 const lower=!typing&&y>B.y+B.h
 const top=lower?B.y+B.h:0,bottom=lower?H:B.y
 const scale=Math.min(Math.max(.51,U),W/242,(bottom-top)/128)
 const type=theme===6?'relayWindows':'coolers'
 fx=fx.filter(item=>item.type!==type)
 if(!typing)burst(theme,x,y,7)
 if(scale<.24)return
 const tx=typing?B.x+B.w*.545:x,ty=typing?B.y-176*U:y
 add(type,limit(tx,118*scale,W-118*scale),limit(ty,top+62*scale,bottom-62*scale),
     typing?4040:2880,{scale,typing})
}
function drawConsole(c,o,s){
 const {x,y,scale,type,typing}=o
 const f=limit((s-(typing?.105:0))/(typing?.895:1))
 if(!f)return
 c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round'
 c.globalAlpha*=smooth(limit(f*9))*smooth(limit((1-f)*7))
 if(type==='relayWindows')windowStack(c,f)
 else coolingLoop(c,f)
}
function windowStack(c,f){
 // The packet leaves a trail through three depth planes before the front page resolves.
 const phase=limit(f*1.8),pop=smooth(phase)
 for(let i=0;i<3;i++){
  const u=limit((f-.095*i)/.23)
  if(!u)continue
  const color=['#fa79c8','#53f6fa','#ff94d1'][i],k=smooth(u)
  c.save()
  c.translate((i-1)*25*k,-14+14*i+17*(1-k)-4*Math.sin(8*f+i))
  c.scale(.44+.56*k,.44+.56*k)
  c.globalAlpha*=k
  c.lineWidth=1.9;c.strokeStyle=color
  c.shadowColor=color;c.shadowBlur=9*U
  c.beginPath();c.roundRect(-53,-31,106,62,7)
  c.fillStyle='#210f2e';c.fill();c.stroke();c.shadowBlur=0
  line(c,[[-53,-16],[53,-16]],color,1.4)
  for(let j=0;j<3;j++)dot(c,-44+j*7,-23,1.9,['#ff88b3','#ffbd6c','#58f5f1'][j])
  if(i===2){
   // Three advancing lines and a final check.
   for(let j=0;j<3;j++){
    const w=[46,29,36][j]*smooth(limit((f-.31-j*.058)*6))
    const row=-5+11*j
    if(w)line(c,[[-41,row],[w-41,row]],j===1?'#ef8fff':'#75f6fb',3)
   }
   const z=limit((f-.47)*5)
   if(z){
    c.beginPath();c.arc(29,7,13,-Math.PI*.5,tau*z-Math.PI*.5)
    c.strokeStyle='#69fff6';c.lineWidth=2;c.stroke()
    if(z>.62)line(c,[[23,7],[27,11],[35,3]],'#e6ffff',2.3)
   }
  }
  c.restore()
 }
 if(phase<1)star(c,88-120*pop,-36+72*pop,10,'#8ffefa')
 else if(f<.84)star(c,77,-12,10*Math.sin(Math.PI*(f-1/1.8)/(.84-1/1.8)),'#ffb1ef')
}
function coolingLoop(c,f){
 const k=smooth(limit(f*5)),rot=11*(1-Math.cos(f*Math.PI))
 const copper='#ffa961',acid='#d3fc74'
 c.scale(.52+.48*k,.52+.48*k)
 c.beginPath();c.roundRect(-97,-39,194,78,13)
 c.fillStyle='#111815ee';c.fill();c.strokeStyle=copper;c.lineWidth=2;c.stroke()
 for(const dir of [-1,1]){
  c.save();c.translate(dir*51,0)
  const color=dir>0?acid:copper
  ring(c,0,0,32,color);ring(c,0,0,29,'#668058')
  c.rotate(dir*rot)
  for(let blade=0;blade<7;blade++){
   c.rotate(tau/7)
   c.beginPath();c.moveTo(3,-7);c.quadraticCurveTo(8,-26,23,-13)
   c.lineTo(26,-4);c.quadraticCurveTo(15,-9,5,1)
   c.fillStyle=blade%2===0?color:'#f3f8dc';c.fill()
  }
  dot(c,0,0,7,'#111815');ring(c,0,0,5,color);c.restore()
 }
 const z=smooth(limit((f-.28)*4))
 if(!z)return
 c.save();c.scale(z,z)
 c.translate(0,-7*Math.sin(Math.PI*z))
 c.beginPath();c.moveTo(0,-25);c.lineTo(22,-16);c.quadraticCurveTo(22,16,0,26)
 c.quadraticCurveTo(-22,16,-22,-16);c.closePath()
 c.fillStyle='#113429';c.fill();c.strokeStyle=acid
 c.shadowBlur=12*U;c.shadowColor=acid;c.stroke();c.shadowBlur=0
 if(f>.47){
  const u=limit((f-.47)*7)
  line(c,[[-10,-1],[-4,6],[-4+15*u,6-15*u]],'#f0ffd8',3.5)
  if(u<1)star(c,-4+15*u,6-15*u,8,'white')
 }
 c.restore()
}
