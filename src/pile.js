// A settled object owns its spot until disturbed. Motion is time-based, with no idle frame loop.
let pile=[],previous=null,timer=0
function seedPile(){
 let seed=339+theme,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 pile=[];const start=now()
 if(theme===8){
  // Keep the icons evenly spaced and large enough to read in the gallery.
  const size=limit(B.w/26,14,29),pad=size*.82,slots=Math.max(6,Math.floor((B.w-pad*2)/(size*1.35)))
  for(let i=0;i<=slots;i++){
   const x=B.x+pad+(B.w-pad*2)*i/slots
   if(!portrait&&coords.some(p=>Math.abs(p.x-x)<p.w*.41+size*.54))continue
   pile.push({x,y:B.y-size*.59,n:8,k:pile.length%8,scale:size/24,angle:0,phase:rand()*tau,
    fly:0,fall:0,refill:0,drop:530+rand()*330,slot:pile.length})
  }
  return
 }
 const u=Math.min(1.25,Math.max(.58,U)),count=Math.max(12,Math.floor((B.w-40)/(u*(theme===4?23:17))))
 for(let i=0;i<count;i++){
  const x=B.x+22+(B.w-44)*(i+rand()*.45)/count
  if(!portrait&&coords.some(p=>Math.abs(p.x-x)<p.w*.34))continue
  const n=theme||order[Math.min(3,Math.floor(4*i/count))]
  const peak=.5+.5*Math.cos(i*.63+1.4)
  let depth=1+(n===4?0:Math.floor(peak*1.25+rand()*.58))
  if(n===2&&peak>.86)depth++
  for(let j=0;j<depth;j++){
   const k=Math.floor(rand()*3),scale=u*(.76+rand()*.38)
   let angle=(rand()-.5)*(n===3?1.44:1.18)
   const thick=n===1?6+6*Math.abs(angle):n===2?5:n===3||n===7||n===8?8:6
   const y=B.y-(thick+j*(n===2?6:8))*scale
   pile.push({x:x+j*3*u,y,n,k,scale,angle,phase:rand()*tau,delay:0,fall:0,fly:0,
     drop:500+rand()*530,refill:still||rand()<.56?0:start+rand()*2700+j*170})
  }
 }
}
function drawPiece(c,p,x,y,s,turn,air,t){
 const {n,k}=p
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(turn)
 c.lineJoin='round';c.lineCap='round'
 if(n===1){
  const cl=['#5ede84','#b5ec76','#46cbb1'][k]
  c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-3,-12,14,-2);c.quadraticCurveTo(4,9,-13,0);c.fillStyle=cl;c.fill()
  c.strokeStyle='#063c39';c.lineWidth=.9;c.stroke()
  line(c,[[-15,1],[7,-2]],'#14634a',1)
  line(c,[[-9,-2],[0,-4],[6,-4]],'#ffffbfaa',1.15)
 }else if(n===2){
  if(air){coin(c,0,0,air);c.restore();return}
  c.rotate(-turn*.78);c.fillStyle='#ad5015';c.beginPath();c.roundRect(-11,-2,22,7,2);c.fill()
  for(let j=-9;j<11;j+=3)line(c,[[j,0],[j,3]],'#ffb52d',1.6)
  c.beginPath();c.ellipse(0,-2,11,3.2,0,0,tau);c.fillStyle='#ffce44';c.fill();c.strokeStyle='#ffec9d';c.lineWidth=1;c.stroke()
  ring(c,0,-2,7,'#e99118',.3)
 }else if(n===3){
  if(k===0){
   c.beginPath();for(let a=0;a<6;a++)c.lineTo(9*Math.cos(a*tau/6),9*Math.sin(a*tau/6))
   c.closePath();c.fillStyle='#90b4cd';c.fill();c.strokeStyle='#e6ffff';c.lineWidth=1.2;c.stroke();dot(c,0,0,4.8,'#162d46');ring(c,0,0,4,'#426b8c')
  }else if(k===1){
   line(c,[[-9,1],[9,1]],'#6f8ca8',6);line(c,[[-9,-1],[9,-1]],'#d4ecfc',3)
   for(let j=-6;j<10;j+=3)line(c,[[j,-3],[j-2,3]],'#476983',1)
   line(c,[[-9,-5],[-9,5]],'#ffa52a',6);line(c,[[-11,-4],[-11,2]],'#ffe294',1.4)
  }else{
   line(c,[[-9,1],[9,1]],'#4f7594',6);line(c,[[-9,-1],[9,-1]],'#d2f1ff',4)
   ring(c,-10,0,4,'#d2f1ff');dot(c,-10,0,2.6,'#0c2541')
   c.beginPath();c.arc(10,0,6,.85,5.55);c.lineTo(9,0);c.closePath();c.fillStyle='#bde0f6';c.fill()
   line(c,[[2,0],[-4,0]],'#fe952a',2)
  }
 }else if(n===8){
  appGlyph(c,p,air,t)
 }else if(n===6){
  // Glossy beans under pink and cyan streetlights.
  const gloss=c.createLinearGradient(0,-6,0,6)
  gloss.addColorStop(0,'#ffbb94');gloss.addColorStop(.32,'#b96841');gloss.addColorStop(1,'#451932')
  c.beginPath();c.ellipse(0,0,9,5.8,0,0,tau);c.fillStyle=gloss;c.fill()
  c.lineWidth=1.1;c.strokeStyle=k?'#ff99c8':'#67f9f6';c.stroke()
  c.beginPath();c.moveTo(-8,1);c.bezierCurveTo(-3,-4,3,3,8,-1)
  c.strokeStyle='#461830';c.lineWidth=1.7;c.stroke()
  line(c,[[-5,-3],[-3,-4],[0,-4]],'#ffe0a9',1.3)
 }else if(n===7){
  // Ceramic packages, copper pins, exposed dies.
  for(let j=-4;j<=4;j+=4){
   line(c,[[j,-8],[j,8]],'#ffaf63',1.8)
   line(c,[[-9,j],[9,j]],'#ffaf63',1.8)
  }
  c.beginPath();c.roundRect(-7,-6,14,12,2);c.fillStyle='#171e20';c.fill()
  c.strokeStyle='#bcd79b';c.lineWidth=1;c.stroke()
  c.fillStyle=['#b1e64c','#ffc08a','#dcff8f'][k];c.fillRect(-4,-3,8,6)
  line(c,[[-4,1],[-1,-2]],'#faffdf',1.15)
 }else if(n===5){
  if(k<2){
   // Pine cone: overlapping scales on a dark core.
   c.fillStyle='#4a2a14';c.beginPath();c.ellipse(0,-1,10,5.4,0,0,tau);c.fill()
   for(let j=-7;j<=7;j+=3.5){c.beginPath();c.ellipse(j,-1,2.6,4.3,0,0,tau);c.fillStyle=k?'#9b6233':'#87512a';c.fill();line(c,[[j-1.5,-3],[j+1.5,-3]],'#cf9554',1)}
   line(c,[[10,-1],[14,-2]],'#3f2410',1.6)
  }else{
   // Snow clump with a cold glint.
   c.beginPath();c.ellipse(-4,0,7,4.4,0,0,tau);c.fillStyle='#c9d7f2';c.fill()
   c.beginPath();c.ellipse(3,-1.5,6.5,5,0,0,tau);c.fillStyle='#e6eeff';c.fill()
   c.beginPath();c.ellipse(-1,-4.5,4.6,3.6,0,0,tau);c.fillStyle='#f7faff';c.fill()
   dot(c,-2,-6,1.3,'#ffffff')
  }
 }else{
  const glow=c.createRadialGradient(0,0,0,0,0,19)
  glow.addColorStop(0,'#ffda52ee');glow.addColorStop(.33,'#ffad3877');glow.addColorStop(1,'#ff912500');c.fillStyle=glow;c.fillRect(-19,-19,38,38)
  let flutter=air?Math.sin(t*.034+p.phase):.55
  for(let side of [-1,1]){c.beginPath();c.ellipse(side*4,-4,2.9,5+flutter*2,side*.89,0,tau);c.fillStyle='#ffdfaccc';c.fill()}
  dot(c,0,-2,3,'#582c34');dot(c,0,1.5,4,'#ffbd37');dot(c,0,1.5,2.7,'#fffed3')
 }
 c.restore()
}
function brush(x,y,t){
 if(x<B.x-24||x>B.x+B.w+24||y<B.y-47||y>B.y+Math.min(22,B.h*.4)){previous=null;lastX=-100;return false}
 const old=previous&&t-previous.t<148?previous.x:x
 const speed=(x-old)/Math.max(7,t-(previous?.t??t))
 previous={x,t}
 const reach=Math.max(22,Math.min(45,B.w*.043))
 let hit=0
 for(const p of pile){
  if(p.fly||p.refill||p.x<Math.min(old,x)-reach||p.x>Math.max(old,x)+reach)continue
  p.fly=t;p.fall=0
  const dir=Math.abs(speed)>.08?Math.sign(speed):p.x<x?-1:1
  p.dx=dir*(44+Math.random()*74+Math.min(155,Math.abs(speed)*110))*p.scale
  p.dy=(64+Math.random()*52+Math.min(84,Math.abs(speed)*64))*p.scale
  p.spin=dir*(3+Math.random()*6);p.duration=[0,1410,830,990,1700,1250,1080,930,1160][p.n]+Math.random()*250
  hit++
 }
 if(hit){wake();if(theme===4&&t-since>180){add('radio',x,B.y,920);since=t}}
 return true
}
function armRefill(t){
 clearTimeout(timer)
 const next=Math.min(...pile.filter(p=>p.refill>0).map(p=>p.refill))
 if(Number.isFinite(next))timer=setTimeout(wake,Math.max(25,next-t))
}
function drawPile(c,t){
 let busy=theme===8&&phonePulse>0&&t-phonePulse<2270
 for(const p of pile){
  let {x,y,n,scale:s,angle:a}=p,air=0,alpha=1
  if(p.fly){
   let u=Math.max(0,(t-p.fly)/p.duration)
   if(n===8&&p.k===0&&u>.32){
    p.fly=0;p.refill=t+1600
    for(let i=0;i<6;i++){
     const a=i*tau/6
     add('glint',x+p.dx*.42,y-p.dy*.81,330,{vx:Math.cos(a)*21,vy:Math.sin(a)*21})
    }
    continue
   }
   if(u>=1){p.fly=0;p.refill=t+720+Math.random()*3550;continue}
   busy=true;air=u+.001
   const arc=4*u*(1-u),sway=Math.sin(u*11+p.phase)
   x+=p.dx*u*(1.45-.45*u);y-=arc*p.dy;a+=u*p.spin;alpha=Math.min(1,(1-u)*4)
   if(n===1){x+=arc*sway*35;y+=Math.sin(u*15)*17*arc;a+=sway*.65}
   if(n===3&&u>.72){y=p.y-Math.abs(Math.sin((u-.72)*Math.PI/.14))*p.dy*(1-u)*.95}
   else if(n===3)y=p.y-4*(u/.72)*(1-u/.72)*p.dy
   if(n===4){x+=arc*48*sway;y+=Math.cos(u*13)*19*arc;a=p.angle+Math.sin(u*7);s*=1+.28*arc}
  }else if(p.refill){
   if(t<p.refill)continue
   if(previous&&Math.abs(previous.x-x)<36&&t-previous.t<450){p.refill=t+520;continue}
   p.fall=p.refill;p.refill=0
  }
  if(p.fall){
   const u=Math.min(1,(t-p.fall)/p.drop)
   if(u>=1)p.fall=0
   else{
    busy=true;air=.01+u*.5;alpha=Math.min(1,u*4)
    if(n===1||n===4){x+=Math.sin(u*7+p.phase)*(1-u)*56;y-=(1-u)*(74+n*14);a+=(1-u)*Math.sin(u*8)}
    else{y-=u<.7?70*(1-(u/.7)**2):Math.sin((u-.7)/.3*Math.PI)*11;a+=(1-u)*1.7}
   }
  }
  c.globalAlpha=alpha;drawPiece(c,p,x,y,s,a,air,t)
 }
 c.globalAlpha=1
 return busy
}
