function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function star(c,x,y,r,color){
 c.save();c.translate(x,y);c.fillStyle=color;c.shadowColor=color;c.shadowBlur=10;c.beginPath();c.moveTo(0,-r);for(let a=0;a<4;a++){c.quadraticCurveTo(0,0,r,0);c.rotate(Math.PI/2)}c.fill();c.restore()
}
function line(c,points,color,width=1){c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function drawSky(){
 let seed=199+theme,rand=()=>((seed=seed*16807%2147483647)/2147483647),c=back,col=themes[theme][4]
 c.clearRect(0,0,W,H)
 for(let i=0;i<W*H/3600;i++){let x=W*rand(),y=H*rand()*.82;c.globalAlpha=(.14+rand()*.68)*Math.min(1,(H*.82-y)/(.17*H));if(i%24)dot(c,x,y,rand()*.94+.25,col);else star(c,x,y,rand()*3+2,col)}
 c.globalAlpha=1
 let last=coords.at(-1),first=coords[0],cx=(last.x+first.x)/2,cy=B.y-(portrait?.12:theme?.14:.08)*sizeUnit
 c.save();c.translate(cx,cy);let size=sizeUnit*(theme?.177:.30)
 for(let j=0;j<2;j++){c.beginPath();c.ellipse(0,0,size*(1+j*.046),size*(theme?1:.585)*(1+j*.08),-.13,Math.PI*.92,Math.PI*2.08);c.strokeStyle=col+(j?'32':'52');c.lineWidth=.9;c.setLineDash(j?[1,6]:[]);c.stroke()}
 for(let a of [3.42,4.18,4.32,5.06,5.7,6.12]){
  let x=Math.cos(a)*size,y=Math.sin(a)*size*(theme?1:.585);star(c,x*.992+y*.13,y*.992-x*.13,(a===4.18||a===5.7?9:4)*U,col)
 }
 c.restore()
 if(!theme){let pts=coords.map((p,i)=>[p.x,p.y-U*[17,39,27,15][i]]);if(!portrait){line(c,pts,col+'70');pts.forEach(([x,y],i)=>{dot(c,x,y,3*U,tones[coords[i].n]);star(c,x,y,7*U,'white')})}}
}
function add(type,x,y,duration,opts={}){if(still||!alive)return;fx.push({type,x,y,duration,start:now(),...opts});if(fx.length>145)fx.shift();wake()}
function burst(n,x,y,amount=1){
 if(n===1)for(let j=0;j<amount;j++)add('leaf',x,y,1200+Math.random()*750,{vx:(Math.random()-.48)*180,vy:50+Math.random()*96,spin:Math.random()*6})
 if(n===2)add('coin',x,y,830,{vx:Math.random()*96-48,vy:85+Math.random()*55})
 if(n===3)add('chip',x,y,730,{vx:Math.random()>.5?1:-1,vy:30+Math.random()*58})
 if(n===4)add('radio',x,y,940)
 if(n===5)for(let j=0;j<amount;j++)add('spark',x,y,900+Math.random()*700,{vx:(Math.random()-.5)*70,vy:60+Math.random()*90})
 if(n===8)add("ripple",x,y,660)
 if(n===6||n===7)for(let j=0;j<amount;j++)add(n===6?'steam':'pixel',x,y,660+Math.random()*480,{vx:(Math.random()-.5)*92,vy:46+Math.random()*78})
}
function relayStart(reverse=false){
 relay={start:now(),reverse,last:-1};wake()
}
function action(x,y){
 if(still)return
 let p=coords[0];if(!p)return
 if(!theme&&!outing)relayStart(x>W*.62)
 if(theme===1){burst(1,x,y,17);burst(1,p.x-p.w*.25,p.y+p.h*.35,7)}
 if(theme===2)add('skip',p.x-p.w*.36,p.y+p.h*.38,1700,{tx:Math.min(W*.54,Math.max(W*.08,x)),ty:H-offset-landH*.087})
 if(theme===3)add('route',p.x+p.w*.35,p.y+p.h*.055,1600,{tx:x,ty:y})
 if(theme===4){add('radio',x,y,1200);add('signal',p.x+p.w*.4,p.y+p.h*.25,1450,{tx:x,ty:y})}
 if(theme===5){burst(5,W*.583,H-offset-landH*.2,16);burst(5,x,y,6)}
 if(theme===8)dispatch(now(),x,y,y>B.y+B.h+10)
 if(theme===6||theme===7)consoleEffect(x,y,false)
}
function move(e){
 if(still||prefs.level==='ambient'||e.pointerType==="touch")return
 let x=e.clientX-R.left,y=e.clientY-R.top,t=now()
 const target=track(x,y,t)
 if(target&&target.n!==hover){
  const {n,x:cx,y:cy,w,h}=target
  if(!theme&&!relay&&!outing)relayStart(cx>B.x+B.w*.75)
  if(n===1)add('glint',cx-w*.23,cy+h*.32,620,{vx:w*.34,vy:-h*.13})
  if(n===2)add('glint',cx-w*.23,cy+h*.24,620,{vx:w*.41,vy:h*.03})
  if(n===3)add('lens',cx-w*.04,cy+h*.31,800,{vx:w*.12})
  if(n===4)add('radio',cx+w*.412,cy+h*.29,960)
  if(n===5)add('glint',cx-w*.16,cy+h*.12,620,{vx:w*.12,vy:0})
  if(n===6)burst(n,cx-w*.24,cy+h*.55,4)
  if(n===8)add("glint",cx-w*.27,cy+h*.45,740,{vx:w*.52,vy:-h*.25})
  if(n===7)add('glint',cx-w*.32,cy+h*.57,700,{vx:w*.67,vy:-h*.08})
 }
 hover=target?.n||0
 if(!brush(x,y,t))return
 if(Math.abs(x-lastX)<6||t-since<24)return
 if(!theme){if(!relay&&!outing)relayStart(lastX<0?x>B.x+B.w*.71:x<lastX)}
 else if((theme===3||theme>=5) && t-since>85){burst(theme,x,B.y);since=t}
 if(theme===4)add('wave',x,B.y,580,{vy:10+Math.random()*34})
 lastX=x
}
function ring(c,x,y,r,stroke,squash=1){c.beginPath();c.ellipse(x,y,r,r*squash,0,0,tau);c.strokeStyle=stroke;c.lineWidth=1.7;c.stroke()}
function coin(c,x,y,t){
 c.save();c.translate(x,y);c.rotate(t*3);c.scale(Math.max(.1,Math.abs(Math.cos(t*14)))*U,U);dot(c,0,0,11,'#ec8518');dot(c,0,-1,10,'#ffce45');ring(c,0,-1,8,'#c8660f');star(c,0,-1,7,'#fffbcb');c.restore()
}
function paint(t){
 raf=0;const c=front;c.clearRect(0,0,W,H)
 if(still||!alive)return
 c.save();c.beginPath();c.rect(0,0,W,H);c.roundRect(B.x,B.y+1,B.w,B.h-1,15);c.clip('evenodd')
 let busy=drawPile(c,t)
 if(relay){
  let step=(t-relay.start)/438,i=Math.floor(step),f=step-i,seq=relay.reverse?[...coords].reverse():coords
  if(i>=4)relay=null
  else if(i>=0){
   let a=seq[i],b=seq[i+1]||{x:a.x+(relay.reverse?-1:1)*86*U,y:a.y+40*U}
   if(i!==relay.last){burst(a.n,a.x,a.y-6*U,7);relay.last=i}
   for(let j=17;j>=0;j--){let s=Math.max(0,f-j*.019),x=a.x+(b.x-a.x)*s,y=a.y+(b.y-a.y)*s-(9+54*Math.sin(Math.PI*s))*U
    c.globalAlpha=(1-j/18)*(i===3?1-f:1);if(j)dot(c,x,y,3*U,tones[a.n]);else{star(c,x,y,18*U,tones[a.n]);star(c,x,y,10*U,'white')}
   }c.globalAlpha=1
  }
 }
 fx=fx.filter(o=>t-o.start<o.duration)
 for(let o of fx){
  let {x,y,vx,vy,tx,ty,type}=o,s=Math.max(0,(t-o.start)/o.duration),q=1-s,a=Math.sin(s*Math.PI),col=themes[theme][4];c.save();c.globalAlpha=Math.min(1,q*4)
  if(type==='message'){
   const z=Math.max(.60,U)*Math.min(1,s*9)
   c.translate(x-12*z,y-(24+48*s)*z);c.scale(z,z)
   c.shadowColor='#35fff77a';c.shadowBlur=14
   tile(c,-23,-17,46,30,13,'#c6fff2')
   c.beginPath();c.moveTo(5,11);c.lineTo(15,20);c.lineTo(14,10);c.fill()
   c.shadowBlur=0
   for(let i=0;i<3;i++)dot(c,-10+10*i,-2-2.5*Math.sin(t*.009-i),3,'#0c5962')
   dot(c,20,-14,7,'#ff635a');dot(c,20,-14,2.3,'white')
  }else if(type==='ripple'){c.globalAlpha=q*.88;ring(c,x,y,90*s*U,col,.22);if(s>.22)ring(c,x,y,90*(s-.22)*U,col,.22)}else if(type==='glint'){
   const px=x+vx*s,py=y+vy*s;star(c,px,py,a*19*U,'#fff');line(c,[[px-a*34*U,py],[px+a*34*U,py]],'#fff9',1.1)
  }else if(type==='lens'){
   ring(c,x,y,vx*(.32+s*1.7),'#8efbff');dot(c,x,y,5*U*a,'#fff')
  }else if(type==='leaf'){
   c.translate(x+U*(vx*s+Math.sin(s*7+o.spin)*23),y+U*(-vy*a+s*33));c.rotate(o.spin+s*5);c.scale(U,U*Math.cos(s*4+o.spin));c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-3,-12,13,0);c.quadraticCurveTo(0,11,-13,0);c.fillStyle=o.spin>3?'#95fea8':'#25cd81';c.fill();line(c,[[-12,0],[8,0]],'#016140')
  }else if(type==='coin'){coin(c,x+vx*s*U,y-vy*a*U,s)}
  else if(type==='chip'){let h=vy*U*(1-q*q),xx=x+vx*h*.63;line(c,[[x,y],[x,y-h*.37],[xx,y-h],[xx+vx*h*.45,y-h]],tones[3],1.6);dot(c,xx+vx*h*.45,y-h,3.4,'white')}
  else if(type==='relayWindows'||type==='coolers')drawConsole(c,o,s)
  else if(type==='steam'){
   c.globalAlpha=.88*q
   const points=[]
   for(let j=0;j<12;j++){
    const f=s-j*.009
    if(f>=0)points.push([x+U*(vx*f+7*Math.sin(f*12+vx)),y-U*vy*f])
   }
   line(c,points,o.vx>0?'#ffb5e7':'#88fff7',2.4*U)
  }
  else if(type==='pixel'){
   const xx=x+U*vx*s,yy=y-U*vy*s
   line(c,[[xx,yy],[xx,yy+14*U*a]],'#c4ff6b88',1.5*U)
   c.fillStyle='#e3ff88';c.fillRect(xx-2*U,yy-2*U,4*U,4*U)
  }
  else if(type==='wave')line(c,[[x,y],[x,y-U*vy*q]],'#ffc892',2)
  else if(type==='spark'){const px=x+U*(vx*s+Math.sin(s*9+vx)*6),py=y-U*vy*s;dot(c,px,py,2.4*U,'#ff9a3c');dot(c,px,py,1.2*U,'#fff1b0')}
  else if(type==='radio'){for(let j=0;j<3;j++)if(s>.15*j){c.globalAlpha=q*.88;ring(c,x,y,(s-.15*j)*99*U,'#ffbe7c')}}
  else if(type==='skip'){let xx=x+(tx-x)*s,yy=y+(ty-y)*Math.min(1,s*1.8)-Math.sin(Math.min(1,s*1.8)*Math.PI)*145*U
   if(s>.556){yy=ty-Math.abs(Math.sin((s-.556)*Math.PI*4.5))*q*185*U;ring(c,x+(tx-x)*.556,ty,(s-.556)*215*U,col,.19)}
   if(s>.78)ring(c,x+(tx-x)*.78,ty,(s-.78)*185*U,col,.19);coin(c,xx,yy,s*2)
  }else if(type==='route'||type==='signal'){
   let end=type==='route'?[W*.654,H-offset-landH*.43]:[W*.256,H-offset-landH*.746],pts=type==='route'?[[x,y],[x,y-50*U],[tx,y-50*U],[tx,ty],[tx,end[1]],[...end]]:[[x,y],[tx,ty],end]
   let z=s*(pts.length-1),j=Math.floor(z),m=z-j,d=pts[j],b=pts[j+1],xx=d[0]+(b[0]-d[0])*m,yy=d[1]+(b[1]-d[1])*m
   if(type==='signal')c.setLineDash([3,6]);line(c,[...pts.slice(0,j+1),[xx,yy]],col,1.6);c.setLineDash([]);star(c,xx,yy,13*U,'white');if(s>.82){c.globalAlpha=Math.sin((s-.82)*Math.PI/.18);ring(c,...end,(s-.82)*270*U,col);star(c,...end,20*U,'#fff')}
  }
  c.restore()
 }
 c.restore();if(relay||fx.length||busy)wake();else armRefill(t)
}
