let pointerWave=0,rotorAngle=0,lastRotor=0
function glow(x,y,r,color,alpha=1){
 if(r<.5)return
 const fill=g.createRadialGradient(x,y,0,x,y,r)
 fill.addColorStop(0,color);fill.addColorStop(1,color+'00')
 const a=g.globalAlpha;g.globalAlpha*=alpha;dot(g,x,y,r,fill);g.globalAlpha=a
}
function streak(x,y,dx,dy,r,color){
 const grad=g.createLinearGradient(x,y,x+dx,y+dy)
 grad.addColorStop(0,color);grad.addColorStop(1,color+'00')
 line(g,[[x,y],[x+dx,y+dy]],grad,r);star(g,x,y,r*4,'#fff')
}
function boat(x,y,k){
 g.save();g.translate(x,y);g.scale(k,k)
 for(let i=0;i<8;i++){
  const len=(i+1)*13
  line(g,[[16,0],[-32-len,i*.88+2],[-43-len,i*.88+2]],'#ffd49055',1.4)
 }
 g.fillStyle='#151427';g.beginPath();g.moveTo(-44,-8);g.lineTo(48,-10);g.lineTo(32,1);g.lineTo(-30,1);g.fill()
 g.fillRect(-21,-21,36,15);g.fillRect(-17,-28,24,8);g.fillRect(-10,-39,2,18)
 line(g,[[-46,-9],[48,-11]],'#dc9250',2)
 for(let i=-3;i<=1;i++){g.fillStyle='#ffcd74';g.fillRect(i*7+4,-18,4,5)}
 glow(-9,-39,11,'#ffb962');dot(g,-9,-39,1.8,'white')
 g.restore()
}
function landscape(t){
 const s=(t-born)/1000,bottom=H-offset,L=landH,Y=f=>bottom-L*f,X=f=>W*f
 const phase=(f)=>f-Math.floor(f),go=fanfare?limit(1-(t-fanfare)/3900):0
 const heat=go*Math.sin(Math.PI*go),p=pointer,pi=Math.PI
 g.save()
 for(let i=0;i<28;i++){
  const a=Math.sin(i*123+s*.85)
  g.globalAlpha=.3+.3*a;star(g,W*phase(i*.33715+.043),H*(.04+phase(i*.237)*.63),(3+3*a)*U,light)
 }
 g.globalAlpha=1
 if(theme===1||theme===4){
  // A loose swarm, attracted to the pointer below the composer.
  for(let i=0;i<42;i++){
   const fire=theme===4,flt=p?limit(1-(t-p.t)/2800)*limit((p.y-B.y-B.h)/70):0
   let x=W*phase(i*.613+s*.013)+Math.sin(i+s*.86)*39
   let y=Y(.13+.57*phase(i*.224))+Math.sin(s*1.18+i*11)*24
   const k=.6+.4*Math.cos(i*1.3+s*1.88),color=fire?'#ffb863':'#92ffc7'
   if(p&&i<10){
    const f=flt*(.86+.14*Math.sin(s+i))
    x+=(p.x-x+Math.cos(i+s)*78)*f;y+=(p.y-y+Math.sin(3*i+s)*50)*f
   }
   glow(x,y,(7+6*k)*U,color,.55*k);dot(g,x,y,2*k*U,fire?'#ffefb2':'#edffe3')
  }
 }
 if(theme===1){
  // Stream, reflected lanterns and falling water at the two cascades.
  for(const [cx,cy,w] of [[.23,.105,.044],[.415,.098,.033]]){
   for(let i=0;i<23;i++){
    const a=phase(i*.633+s*1.7),x=X(cx+w*(phase(i*.35)-.5)+a*.014),y=Y(cy-a*.063)
    g.globalAlpha=.32*Math.sin(a*pi);line(g,[[x,y],[x+W*.002,y+L*.019]],'#b2fff1',1.7*U)
   }
   g.globalAlpha=.36;ring(g,X(cx+.012),Y(cy-.067),W*.045*phase(s*.65),'#89f6d2',.112)
  }
  for(const [x,y] of [[.798,.32],[.893,.412],[.932,.478],[.748,.425]]){
   g.globalAlpha=.58+Math.sin(s*2.1+x*30)*.13
   glow(X(x),Y(y),(21+90*heat)*U,'#ffc667');dot(g,X(x),Y(y),2.8*U,'#fff1a6')
  }
  g.globalAlpha=1
  for(let i=0;i<14;i++){
   let u=phase(.618*i+s*.095),x=X(phase(i*.21+u*.16))+Math.cos(i+s*1.6)*34,y=Y((1-u)*.86)
   g.save();g.translate(x,y);g.rotate(2*s+i);g.globalAlpha=Math.sin(u*pi)*.85
   g.fillStyle=i%2?'#68d697':'#b2ed77';g.beginPath();g.ellipse(0,0,8*U,(1+2*Math.abs(Math.sin(i+s)))*U,0,0,tau);g.fill();g.restore()
  }
 }
 if(theme===2||theme===3){
  const harbor=theme===3
  boat(X(.05+.56*phase(s*.022+.25)),Y(harbor?.063:.049)+Math.sin(s*2)*1.6,U*.92)
  g.save();g.translate(X(.62-.50*phase(s*.016+.22)),0);g.scale(-1,1);boat(0,Y(harbor?.16:.139),U*.58);g.restore()
  for(let i=0;i<48;i++){
   const x=phase(i*.615),v=phase(i*.145+s*.47),yy=Y(.012+phase(.317*i)*.11)
   g.globalAlpha=.45*Math.sin(v*pi)
   line(g,[[X(x),yy],[X(x)+U*(6+22*v),yy]],i%4===0?light:'#ffe38a',1.45*U)
  }
  g.globalAlpha=1
  if(harbor){
   const anchor=X(.654),top=Y(.424),hook=top+L*(.065+.091*(.5+.5*Math.sin(s*.91))+heat*.06)
   line(g,[[anchor,top],[anchor,hook],[anchor+4*U,hook],[anchor+4*U,top]],'#0c1728',1.8)
   g.fillStyle='#ffac3d';g.fillRect(anchor-5*U,hook,14*U,9*U)
   for(let i=0;i<16;i++){
    const q=phase(i*.163+s*.19)
    glow(X(.06+q*.1),Y(.345+q*.21+Math.sin(i)*.018),(13+q*38)*U,'#e3edff',.24*(1-q))
   }
   for(let i=0;i<15;i++){
    const x=X(.253+i*.041),y=Y(.207+Math.sin(i*3.7)*.032)
    glow(x,y,(7+40*heat)*U,'#5df4ff',.58+.35*Math.sin(i-s*4))
   }
   if(heat>.1){g.globalAlpha=heat;line(g,[[X(.15),Y(.212)],[X(.54),Y(.212)],[X(.59),Y(.29)],[anchor,Y(.29)],[anchor,hook]],'#83fbff',2*U);star(g,anchor,hook,21*U,'white')}
  }else{
   for(let i=0;i<26;i++){
    const x=i<9?.011+i*.017:.733+(i%17)*.014
    glow(X(x),Y(.248+(i%5)*.023),(10+heat*39)*U,'#ffad38',.57+.27*Math.sin(i*4+s))
   }
   glow(X(.813),Y(.632),(22+heat*97)*U,'#ffba58',.54)
  }
 }
 if(theme===4){
  const tx=X(.256),ty=Y(.746)
  for(let i=0;i<3;i++){
   let q=phase(s*.38+i/3);g.globalAlpha=(1-q)*(.42+heat)
   ring(g,tx,ty,q*U*(116+heat*172),'#ffc584')
  }
  g.globalAlpha=1;glow(tx,ty,(13+8*Math.sin(s*3))*U,'#ff6146');star(g,tx,ty,5*U,'#ffe7bf')
  for(let i=0;i<8;i++){
   const x=W*(phase(s*.036+.24)-i*.024),y=Y(.64+.07*Math.sin(i*.94+s*.52)),wing=Math.sin(i+s*6)*5*U
   line(g,[[x-10*U,y-wing],[x,y+2*U],[x+9*U,y-wing]],'#211634',2.1*U)
  }
  for(let i=0;i<8;i++)glow(X(.12+.027*i),Y(.38+Math.sin(i)*.031),U*(11+heat*39),'#ffbc57',.68)
 }
 if(!theme){
  const tx=X(.812),ty=Y(.456),dishX=X(.928),dishY=Y(.575)
  const dx=W*(.48+.27*Math.sin(s*.36)),dy=Y(1.03)
  const cone=g.createLinearGradient(tx,ty,dx,dy)
  cone.addColorStop(0,'#d7eaff82');cone.addColorStop(1,'#7acaff00')
  g.beginPath();g.moveTo(tx,ty);g.lineTo(dx-W*.085,dy);g.lineTo(dx+W*.085,dy);g.fillStyle=cone;g.fill()
  glow(tx,ty,36*U,'#bbdaff',.58)
  for(let i=0;i<75;i++){
   const x=X(.08+.8*phase(i*.5341)),y=Y(.04+.14*phase(i*.341))
   glow(x,y,U*(5+heat*6),i%3?'#ffc785':'#c2dbff',.45+.4*Math.sin(s*1.6+i))
  }
  if(go){
   g.globalAlpha=go;ring(g,dishX,dishY,175*U*(1-go),'#bdd5ff')
   const q=limit((t-meteor)/1720)
   if(q>0&&q<1){
    g.globalAlpha=Math.sin(q*pi)
    streak(X(.06+.862*q),H*.055+q*(dishY-H*.055),-W*.172,-dishY*.178,4*U,'#ecf3ff')
   }
   g.globalAlpha=1
  }
 }
 if(theme===5){
  // Base Camp: firelight that flares with a fanfare, sparks rising, and the tent's lantern.
  const fireX=X(.583),fireY=Y(.2)
  glow(fireX,fireY,(62+20*Math.sin(s*7.3)+8*Math.sin(s*13.1)+150*heat)*U,'#ff9a3c',.5)
  glow(fireX,fireY-8*U,(20+6*Math.sin(s*11))*U,'#ffd27a',.8)
  for(let i=0;i<22;i++){
   const u=phase(i*.383+s*(.33+.05*(i%3))),x=fireX+Math.sin(i*2.3+s*1.7+u*5)*(10+u*26)*U,y=fireY-u*L*(.32+.3*heat+.1*(i%2))
   g.globalAlpha=Math.sin(u*pi)*.9;dot(g,x,y,(1.3+(i%3)*.5)*U,i%4?'#ffb04a':'#fff1b0')
  }
  g.globalAlpha=1
  glow(X(.166),Y(.31),(70+4*Math.sin(s*2.1))*U,'#ffb25a',.32)
 }
 if(theme===6){
  g.save()
  g.translate(0,bottom-L);g.scale(W/2172,L/724)
  glow(989,453,153+149*heat,'#ff906c',.31+.075*Math.sin(s*1.5))
  glow(1947,186,128+80*heat,'#ff2d9e',.23+.15*Math.sin(s*3))
  for(const [x,y] of [[301,559],[446,552]]){
   glow(x,y,37+94*heat,'#ffb772',.41+heat)
   if(heat>.1)star(g,x,y,34*heat,'#fff2c0')
  }
  for(let i=0;i<19;i++){
   const q=phase(i*.335+s*.43)
   const x=979+Math.sin(i*5+s*.6)*54,y=480+phase(i*.724)*36
   g.globalAlpha=.62*Math.sin(pi*q)
   line(g,[[x,y],[x+12+27*q,y]],'#ffebb6',2.6)
  }
  g.restore()
  // Fine rain and horizontal strips of reflected pink and blue on the pavement.
  for(let i=0;i<54;i++){
   const v=phase(i*.317+s*(.48+.035*(i%3)))
   const x=X(phase(i*.669-v*.033)),y=Y((1-v)*.98)
   g.globalAlpha=.45*Math.sin(v*pi)
   line(g,[[x,y],[x-2*U,y+10*U]],i%3?'#fdbce8':'#9efbff',1.2*U)
  }
  for(let i=0;i<34;i++){
   const q=phase(i*.277+s*.64),x=X(phase(i*.715)),y=Y(.014+phase(i*.371)*.16)
   const color=i%2?'#ff85db':'#85faff'
   g.globalAlpha=(.33+heat)*Math.sin(q*pi)
   line(g,[[x,y],[x+(8+27*q)*U,y]],color,1.8*U)
  }
  if(p&&p.y>Y(.26)){
   const q=limit((t-p.t)/1100)
   g.globalAlpha=.87*(1-q)
   ring(g,p.x,p.y,66*U*q,'#87fff7',.25)
  }
 }
 if(theme===7){
  // Work in artwork coordinates so both rotors stay centered on their bearings.
  g.save()
  g.translate(0,bottom-L);g.scale(W/2172,L/724)
  rotorAngle=(rotorAngle+limit(t-lastRotor,0,100)*(.0011+.0075*heat))%tau
  lastRotor=t
  for(const [x,y,rx,ry] of [[1819,442,45,54],[1955,437,52,58]]){
   g.save();g.translate(x,y);g.scale(rx,ry)
   g.rotate(rotorAngle)
   g.globalAlpha=.34+heat*.6
   for(let j=0;j<9;j++){
    g.rotate(tau/9)
    g.beginPath();g.moveTo(0,-.35);g.quadraticCurveTo(.32,-.77,.04,-.98)
    g.lineTo(.43,-.88);g.quadraticCurveTo(.43,-.57,.12,-.35)
    g.fillStyle='#b7d863';g.fill()
   }
   g.restore()
   glow(x,y,62+83*heat,'#dfff6e',.08+.35*heat)
  }
  const signal=phase(s*.69)
  glow(388+70*signal,530+14*Math.sin(signal*tau*2.5),11+12*heat,'#e7ff81',.85)
  glow(1995,261,111+30*heat,'#ffac4b',.31+.07*Math.sin(s*1.7))
  g.restore()
  // Heat rises from the racks. A nearby pointer catches the embers.
  const pull=p?limit(1-(t-p.t)/1650)*limit((p.y-B.y-B.h)/82):0
  for(let i=0;i<48;i++){
   const q=phase(i*.325+s*(.108+.022*(i%5)))
   let x=X(phase(i*.613))+Math.sin(q*9+i)*17*U,y=Y(q*(.63+heat*.52))
   if(p&&i<12){
    const a=s*2.2+i*.85,r=(29+3*i)*U
    x+=(p.x+r*Math.cos(a)-x)*pull;y+=(p.y+r*Math.sin(a)-y)*pull
   }
   const color=i%3?'#ffaf6e':'#dcff81'
   g.globalAlpha=Math.sin(q*pi)*.92
   glow(x,y,U*(8+heat*17),color,.54)
   g.fillStyle=color;g.fillRect(x-1.6*U,y-1.6*U,3.2*U,3.2*U)
  }
 }
 if(theme===4||theme===5||!theme){
  let q=phase(s*.093+.73)*6
  if(q<1)streak(X(.7-.57*q),H*(.04+.22*q),W*.14,-H*.054,2.6*U,'#ffead6')
 }
 g.restore()
}
