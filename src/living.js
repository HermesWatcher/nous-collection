// Positions are expressed in the chat surface's CSS pixels. A click follows the
// visible actor, even when the actor is walking or down by the water.
const tram=theme===8?new Image():null
if(tram)tram.src=art.tram
let tramStart=0,handoff=null,phonePulse=0,appBadge=0
function dispatch(t,x,y,street){
 handoff={t,x,y}
 if(street&&(t-tramStart)%29000>=6200)tramStart=t
}
const world=document.createElement('canvas'),g=world.getContext('2d')
world.className='nc-world';land.after(world)
const peak=document.createElement('div'),headline=scene.querySelector('.nc-headline')
peak.className='peak';peak.hidden=true;peak.textContent='Peak';scene.append(peak)
// Retain the original still for the main silhouette and as a decode fallback.
scene.append(front.canvas)
const troupe=Array.from(cast.children,(el,i)=>{
 const n=+el.dataset.n,img=new Image(),cv=document.createElement('canvas')
 cv.className='pose';cv.hidden=true;el.append(cv)
 img.src=art['poses-'+themes[n][0]]
 return {n,i,el,cv,img}
})
let pointer=null,outing=null,loop=0,stamp=0,born=0,lastTouch=0,encore=0,fanfare=0,lookAt=0,hoverStart=0,meteor=0
const limit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>v*v*(3-2*v)
const activePlay=()=>prefs.level==='alive'&&!portrait
function frame(a,j,age){
 const mobile=a.n===8&&(j===5||j===6||j===7||j===8)
 const moving=mobile||(a.n===6||a.n===7)&&j>=7
 if(a.n===8&&j!==5)delete a.el.dataset.swipe
 if(a.frame===j&&!moving)return
 if(j===-1||portrait){a.cv.hidden=true;delete a.el.dataset.pose;a.frame=-1;return}
 if(!a.img.naturalWidth)return
 const up=j===5&&mobile&&age%1160>705&&age%1160<1080
 if(mobile&&j===5)a.el.dataset.swipe=up?'up':'down'
 const [x,y,w,h]=frames[a.n][up?9:j],c=a.cv.getContext('2d')
 if(a.frame!==j){a.cv.width=w;a.cv.height=h}
 else c.clearRect(0,0,w,h)
 c.drawImage(a.img,x,y,w,h,0,0,w,h)
 if(mobile){
  screenLight(c,j,age,w,h)
  if(a.frame===j)return
 }else if(moving){
  // Device details are keyed in original sheet coordinates.
  c.save();c.translate(-x,-y);deviceDetail(c,a.n,j,age);c.restore()
  if(a.frame===j)return
 }
 a.cv.style.height='100%';a.cv.style.width='auto';a.cv.hidden=false
 a.el.dataset.pose=String(j);a.frame=j
}
function sleepScene(){
 phonePulse=appBadge=0
 tramStart=0;handoff=null;cancelAnimationFrame(loop);loop=0;outing=pointer=null;stamp=meteor=encore=fanfare=lookAt=hoverStart=0
 peak.hidden=true;headline.style.opacity=''
 for(let a of troupe){
  frame(a,-1);a.el.style.transform='';delete a.el.dataset.away
  Object.assign(a,{rect:null,since:0,until:0,wake:0})
 }
 g.clearRect(0,0,W||0,H||0)
}
function startScene(){
 delete scene.dataset.stroll
 if(still)return
 const scale=Math.min(1.3,devicePixelRatio||1)
 world.width=Math.round(W*scale);world.height=Math.round(H*scale)
 g.setTransform(scale,0,0,scale,0,0)
 born=lastTouch=now()
 tramStart=born-3000
 troupe.forEach(a=>a.rect=coords[a.i])
 loop=requestAnimationFrame(tick)
}
function targetAt(x,y){
 return troupe.filter(a=>a.rect&&Math.abs(x-a.rect.x)<a.rect.w*.54&&y>a.rect.y&&y<Math.min(a.rect.y+a.rect.h,a.el.hasAttribute('data-away')?H:B.y-12*U))
 .sort((a,b)=>Math.abs(a.rect.x-x)-Math.abs(b.rect.x-x))[0]
}
function track(x,y,t){
 const a=targetAt(x,y)
 pointer={x,y,t};lastTouch=t
 if(a?.n!==hover)hoverStart=t
 if(y>H-offset-landH*.21&&(!pointerWave||t-pointerWave>155)&&(theme===1||theme===2||theme===3)){
  pointerWave=t;add('ripple',x,y,1150)
 }
 return a?.rect
}
function signature(a,t){
 lastTouch=t;a.since=t;a.until=t+[0,5600,3550,4020,4140,4800,4500,4500,4500][a.n]
 const {x,y,h,w}=a.rect
 if(a.n===1){burst(1,x,y+h*.64,10)}
 if(a.n===2){add('glint',x-w*.21,y+h*.27,468,{vx:w*.41,vy:0})}
 if(a.n===3){burst(3,x-w*.24,y+h*.86);add('route',x-w*.24,y+h*.84,1950,{tx:W*.84,ty:H-offset-landH*.55})}
 if(a.n===4){add('radio',x+w*.33,y+h*.34,1320);add('signal',x+w*.33,y+h*.34,1620,{tx:W*.51,ty:H-offset-landH*.94})}
 if(a.n===5){add('glint',x-w*.16,y+h*.12,620,{vx:w*.12,vy:0});burst(5,W*.583,H-offset-landH*.2,12)}
 if(a.n===8){
  dispatch(t,x,y+h*.45,false)
  phonePulse=t
  add('message',x-h*.23,y+h*.24,1680)
 }
 if(a.n===6||a.n===7)consoleEffect(x,y,true)
 fanfare=t
}
function typing(e){
 if(still||prefs.level==='ambient'||!input?.contains(e.target))return
 const t=now();lastTouch=t
 if(t-lookAt<235)return
 lookAt=t
 if(theme===8){
  if(!phonePulse||t-phonePulse>2000)phonePulse=t
  wake()
  if(!outing&&!portrait&&troupe[0].until>t&&(!handoff||t-handoff.t>3150))dispatch(t,B.x+B.w*.75,B.y,false)
 }
 const a=troupe.find(a=>a.n===1||a.n===5||a.n===6||a.n===7||a.n===8)
 if(a&&!outing&&!portrait&&a.until<t)signature(a,t)
 else if(theme)burst(theme,B.x+B.w*.55+Math.sin(t*.003)*B.w*.28,B.y-9*U,2)
 else if(!relay&&!outing)relayStart()
}
function roam(x,t,down=false){
 if(!activePlay()||outing)return
 const room=H-B.y-B.h
 down=down&&room>Math.max(124,174*U)&&!offset&&W-B.x-B.w>88*U
 const cx=coords.reduce((sum,p)=>sum+p.x,0)/coords.length
 const scale=down?Math.min(theme?.56:.69,room*.58/coords[0].h):1
 const half=theme?coords[0].w*.63:Math.abs(coords.at(-1).x-coords[0].x)*.5+coords[0].w*.60
 const dest=limit(x,half*scale+6,W-half*scale-6)
 const edge=down?Math.min(W-half*scale-8,B.x+B.w+half*scale+9):cx
 let to=down?dest:limit(x,B.x+half+6,B.x+B.w-half-6)
 if(!down&&Math.abs(to-cx)<sizeUnit*.19)to=B.x+half+6
 const ms=limit(Math.abs(to-edge)/(U*scale*.44),870,2900)
 outing={t,down,cx,scale,to,edge,ms}
 for(const a of troupe){a.until=0;a.since=0}
 relay=null;peak.hidden=true
}
function touchScene(x,y){
 const t=now(),a=targetAt(x,y)
 lastTouch=t
 if(a&&!outing){signature(a,t);return}
 if(a){a.wake=t;burst(a.n,x,y,7);return}
 const low=y>B.y+B.h+10
 fanfare=t
 if(!theme){meteor=t;encore=t}
 action(x,y)
 if(low){if(theme<4)add('ripple',x,y,1440);roam(x,t,true)}
 else if(theme)roam(x,t)
}
function transit(a,p,t){
 const {down,cx,to,edge,ms,scale}=outing
 const delay=a.i*(down?0:15),u=Math.max(0,t-outing.t-delay)
 const hop=down?840:0,hold=down?1920:1040,end=2*hop+ms*2+hold
 const base=p.y+p.h,ground=theme>=6?H-Math.min(landH*.122,(H-B.y-B.h)*.32):H-27*U-8*a.i*U,dx=(p.x-cx)*scale
 let x=p.x,y=base,z=1,j=-1,flip=false,arc=0
 if(u>=end)return {x,y,z,j,flip,done:true}
 if(down&&(u<hop||u>end-hop)){
  const q=limit(Math.min(u,end-u)/hop)
  x=p.x+(edge+dx-p.x)*smooth(Math.min(1,q*2.9))
  y=base+(ground-base)*q*q-Math.sin(Math.PI*q)*p.h*.55
  z=1+(scale-1)*smooth(Math.min(1,q*2.9));flip=u<hop;j=4
 }else{
  const elapsed=u-hop,v=limit(Math.min(elapsed,ms*2+hold-elapsed)/ms)
  x=edge+dx+(to-edge)*v;y=down?ground:base;z=scale
  if(v<1){
   const s=elapsed/114
   flip=(to>edge)!==(elapsed>ms)
   j=[0,1,2,1][Math.floor(s)%4];y-=Math.sin(Math.PI*(s%1))*p.h*z*.042
  }else{
   const q=(elapsed-ms)/hold
   if(down)j=q<.16||q>.89?3:5
   else{arc=Math.sin(q*Math.PI);y-=p.h*.27*arc;j=q>.1&&q<.9?4:3}
  }
 }
 if(a.wake&&t-a.wake<640){j=4;y-=Math.sin(Math.PI*(t-a.wake)/640)*p.h*z*.33}
 return {x,y,z,j,flip}
}
function bubble(a,age,left){
 const {x,y,h,w}=a.rect,size=limit(h*.164,14,44),bw=size*4
 const px=limit(x-w*.31-bw*.88,4,W-bw-4),py=limit(y+h*(theme?.22:-.19)-size*2.18,5,B.y-size*2.2)
 const pop=limit(age/175),popScale=.62+.38*pop+.12*Math.sin(pop*Math.PI)
 peak.style.cssText='font-size:'+size+'px;left:'+px+'px;top:'+py+'px;opacity:'+limit(left/210)+';transform:rotate(-6deg) scale('+popScale+')'
 peak.hidden=false
}
function actor(a,t){
 const p=coords[a.i],n=p.n,age=t-a.since,near=hover===n,quiet=t-lastTouch
 let x=p.x,y=p.y+p.h,z=1,j=-1,flip=false,angle=0,done=false
 if(outing){
  ;({x,y,z,j,flip,done}=transit(a,p,t))
 }else if(a.until>t){
  if(n===1){
   j=age<460||age>5220?6:age%870<164?8:7
   if(j===8&&a.frame===7)star(g,x-p.h*.25,y-p.h*.23,10*U,'#acffd5')
  }else if(n===2){
   j=age<440?6:age<2500?7:8
   if(age>=440&&age<2730)bubble(a,age-440,2730-age)
   if(age>=2490)coin(g,x-p.w*.42,y-p.h*(.49+.48*Math.sin((age-2490)*Math.PI/1060)),age/600)
  }else if(n===3){
   j=age<560?6:7+(Math.floor(age/310)%2)
   if(j===8&&a.frame===7&&!portrait){burst(3,x-p.w*.3,y-14*U);burst(3,x-p.w*.3,y-14*U)}
  }else if(n===8){
   j=age<520||age>4160?6:age<2570?7:8
   if(j===8&&a.frame===7)star(g,x+p.w*.43,y-p.h*.68,14*U,tones[n])
  }else if(n===6||n===7){
   j=age<520||age>4160?6:age<2570?7:8
   if(j===8&&a.frame===7)star(g,x-p.w*.34,y-p.h*.52,13*U,tones[n])
  }else if(n===5){
   // Out comes the map, open under the headlamp, then a point at the route ahead.
   j=age<620||age>4300?6:age<3000?7:8
   if(j===8&&a.frame===7)star(g,x+p.w*.44,y-p.h*.62,10*U,'#ffd9a0')
  }else{
   j=age<970||age>3250?6:age%660<370?7:8
   if(j===7&&a.frame===8&&!portrait)add('radio',x+p.w*.4,y-p.h*.68,900)
  }
 }else if(!portrait){
  const beat=(t-born-460*a.i)%12500
  if(activePlay()&&quiet%28000>18000&&quiet%28000<24200)j=5
  else if(n===8&&activePlay()&&!near&&quiet%28000>6600&&quiet%28000<9700)j=7
  else if(!theme&&encore&&t-encore-a.i*250>0&&t-encore-a.i*250<720){
   j=4;y-=Math.sin((t-encore-a.i*250)*Math.PI/720)*p.h*.28
  }else if(near||activePlay()&&beat>3810&&beat<5150)j=3
  else if(pointer&&t-pointer.t<3400&&Math.abs(pointer.x-x)>p.w*.55)flip=(pointer.x>x)!==(n===4)
  if(pointer&&quiet<2500)angle=limit((pointer.x-x)/p.w,-1,1)*.031
 }
 if(!portrait){
  if(j===5)z*=theme?.79:.68
  if((n===1||n===6||n===7)&&j>=6)z*=.86
  if(n===8&&j===8)z*=.96
  if(!theme&&j>3&&j!==5)z*=.86
  if(j<0||j===3||j===5)y-=U*(1+Math.sin((t-born)*.0029+n))*1.8
  if(near&&j===3)y-=Math.sin(limit((t-hoverStart)/560)*Math.PI)*9*U
  a.el.toggleAttribute('data-away',!!outing)
  a.el.style.transform='translate('+(x-p.x)+'px,'+(y-p.y-p.h)+'px) rotate('+angle+'rad) scale('+(flip?-z:z)+','+z+')'
  frame(a,j,n===8&&(j===5||a.until<=t)?t-born:age)
 }
 a.rect={x,y:y-p.h*z,h:p.h*z,w:p.w*z,n}
 return done
}
function tick(t){
 if(still||!alive)return
 loop=requestAnimationFrame(tick)
 if(t-stamp<(prefs.level==='ambient'?78:32))return
 stamp=t
 if(theme===8&&prefs.level!=='ambient'){
  const badge=Math.floor((t-born)/3800)
  if(badge!==appBadge){appBadge=badge;wake()}
 }
 if(hover===2&&hoverStart&&t-hoverStart>465&&!outing){
  let a=troupe.find(a=>a.n===2)
  if(a&&pointer&&pointer.y<a.rect.y+a.rect.h*.46&&a.until<t){signature(a,t);hoverStart=0}
 }
 if(activePlay()&&!outing&&(t-lastTouch)%28000>11800&&(t-lastTouch)%28000<17700&&!troupe.some(a=>a.until>t)&&!scene.dataset.stroll){
  scene.dataset.stroll='1';roam(B.x+B.w*.31,t)
 }
 if((t-lastTouch)%28000<9600||(t-lastTouch)%28000>18500)delete scene.dataset.stroll
 g.clearRect(0,0,W,H);g.save()
 g.beginPath();g.rect(0,0,W,H);g.roundRect(B.x,B.y,B.w,B.h,14);g.clip('evenodd')
 landscape(t)
 peak.hidden=true
 let all=true
 for(let a of troupe)if(!actor(a,t))all=false
 if(all)outing=null
 if(outing){
  const {down,t:start,ms}=outing,finish=2*ms+(down?3600:1040)+(troupe.length-1)*(down?0:15)
  headline.style.opacity=down?'1':String(1-limit(Math.min(t-start,start+finish-t)/320))
 }else headline.style.opacity=''
 g.restore()
}
