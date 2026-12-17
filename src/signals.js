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

// Paint with local vector primitives. No device state or message content is used.
function tile(c,x,y,w,h,r,fill){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function appGlyph(c,p,air,t){
 const k=p.k,white='#fffef2',ink='#133e46'
 const dt=phonePulse?t-phonePulse:1e5
 const lit=dt<2200?Math.sin(dt*Math.PI/2200):0
 const colors=[['#87fed8','#10ae8b'],['#55dbff','#2860c9'],['#36747c','#18313e'],['#ffc56c','#f3674c'],
 ['#77a3ff','#6445bd'],['#8af0dc','#19949e'],['#ffe693','#ea9547'],['#ff99b4','#d44165']][k]
 const fill=c.createLinearGradient(0,-11,0,12)
 fill.addColorStop(0,colors[0]);fill.addColorStop(1,colors[1])
 if(lit){c.shadowBlur=lit*8;c.shadowColor='#96fff6'}
 tile(c,-11,-11,22,22,6,fill);c.shadowBlur=0;c.lineWidth=1;c.strokeStyle='#ffffff6b';c.stroke()
 if(k===0){
  tile(c,-7,-6,14,10,4,white)
  c.beginPath();c.moveTo(-4,2);c.lineTo(-5,7);c.lineTo(1,3);c.fill()
  for(let i=-1;i<2;i++)dot(c,i*3.6,-1,1,'#179e87')
 }else if(k===1){
  c.beginPath();c.moveTo(-7,-1);c.lineTo(7,-7);c.lineTo(1,7);c.lineTo(-1,1);c.closePath();c.fillStyle=white;c.fill()
 }else if(k===2){
  for(let i=0;i<4;i++){
   const h=4+3*i,bright=!lit||i<=Math.floor(dt/130)%5
   tile(c,-7+i*4,6-h,2.8,h,1,bright?'#9affea':'#43606b')
  }
 }else if(k===3){
  tile(c,-7,-5,14,11,3,white);tile(c,-3,-7,6,4,1,white)
  dot(c,0,.5,3.7,'#c04435');dot(c,0,.5,1.6,white)
 }else if(k===4){
  for(const r of [6,10]){c.strokeStyle=white;c.lineWidth=2.2;c.beginPath();c.arc(0,4,r,-2.35,-.79);c.stroke()}
  dot(c,0,4.5,1.85,white)
 }else if(k===5){
  tile(c,-8,-5,16,10,5,ink);dot(c,lit>0?3:-3,0,3.8,white)
 }else if(k===6){
  tile(c,-8,-4.5,14,9,2,ink);tile(c,6,-2,2,4,1,ink);tile(c,-6,-2.5,lit?10:7,5,1,white)
 }else{
  line(c,[[6,-1],[6,-6],[-3,-4],[-3,4]],white,2.4);dot(c,-5,4,2.9,white);dot(c,4,0,2.5,white)
 }
 if(!air&&p.slot===(appBadge*3)%pile.length){
  dot(c,8.5,-8.5,5.2,white);dot(c,8.5,-8.5,4.3,'#ff3f47');dot(c,8.5,-8.5,1.6,white)
 }
}
function screenLight(c,j,age,w,h){
 const seated=j===5,present=j===6||j===8
 const x=w*(seated?.49:j===8?.82:j===6?.17:.215),y=h*(seated?.52:j===8?.335:j===6?.33:.38)
 const phase=age%1160/1160,rad=Math.min(h*.165,x-1,w-x-1)
 const fill=c.createRadialGradient(x,y,0,x,y,rad)
 fill.addColorStop(0,'#83ffeb60');fill.addColorStop(1,'#71ffe800')
 dot(c,x,y,rad,fill)
 if(present){
  c.save();c.translate(x,y);c.rotate(j===6?-.18:.08)
  tile(c,-11,-14,22,28,3,'#078986')
  for(let i=0;i<4;i++){
   const height=5+i*4
   tile(c,-9+i*5,10-height,3.4,height,1.1,i<=(Math.floor(age/120)%5)?'#effffc':'#56c1b2')
  }
  c.restore()
 }else{
  const p=limit((phase-.36)/.47)
  const tx=x+h*.058,ty=y+h*(.045-.085*p)
  c.globalAlpha=.85*Math.sin(p*Math.PI)
  line(c,[[tx+2,ty+13],[tx,ty]],'#9ffff2',3)
  dot(c,tx,ty,4,'white');c.globalAlpha=1
 }
}
