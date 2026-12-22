import { THEMES_AREA, PALETTE_AREA, requestTheme, host as sdkHost } from '@hermes/plugin-sdk'
// HermesWatcher · Nous collection 2.3.1. No chat content or network requests.
// @ART
// @THEMES
const palettes=themes.map(([key,label,name,icon,light,bg,mid,hint])=>{
 const [side,card,muted,dim,border]=[
 ['#080d20','#0f1833','#20305a','#b3c3df','#293a63'],
 ['#061618','#092225','#103c39','#aecfca','#20504a'],
 ['#180d16','#2c1420','#522331','#e2b6b4','#643340'],
 ['#061326','#0c2036','#183859','#a7cde9','#23496e'],
 ['#160f23','#241834','#3f2c52','#d6bfdc','#543c61'],
 ['#050916','#0c1630','#1d2d50','#cdc6ba','#283a60'],
 ['#14081a','#291128','#47203b','#e9c0d5','#693352'],
 ['#0c110f','#1d211d','#343629','#d2d7bc','#5e523b'],
 ['#06181b','#102b30','#264044','#d9d3b8','#4f6963']][themes.findIndex(v=>v[0]===key)]
 const fg='#f6f8ff',colors={background:bg,foreground:fg,sidebarBackground:side,sidebarBorder:border,card,cardForeground:fg,muted,mutedForeground:dim,popover:card,popoverForeground:fg,primary:light,primaryForeground:bg,secondary:muted,secondaryForeground:fg,accent:muted,accentForeground:fg,border,input:border,ring:light,midground:light,composerRing:light,destructive:'#ff8998',destructiveForeground:bg,userBubble:muted,userBubbleBorder:border}
 return {name:'hw-nous-'+label.toLowerCase().replaceAll(' ','-'),label,description:name+' · '+hint,colors,darkColors:{...colors}}
})
function mount(host,theme,prefs) {
 const scene=document.createElement('div'),[id,label,name,icon,light,base,mid]=themes[theme]
 const portrait=prefs.portrait
 scene.className='hw-nc'+(portrait?' portrait':'')+(theme?'':' group')
 scene.setAttribute('aria-hidden','true')
 for(const [k,v] of Object.entries({light,base,mid}))scene.style.setProperty('--'+k,v)
 host.style.setProperty('--nc-base',base);host.style.setProperty('--nc-light',light)
 host.setAttribute('data-nc-host',id)
 scene.innerHTML='<img alt="" class="land"><canvas></canvas><div class="nc-stage"><div class="nc-headline"><div class="nc-title">'+icon+label+'</div><div class="nc-name">'+name+'</div><div class="nc-rule"><i class="nc-diamond"></i></div></div><div class="nc-cast"></div></div><canvas></canvas>'
 const land=scene.firstChild,stage=scene.querySelector('.nc-stage'),cast=scene.querySelector('.nc-cast')
 land.src=art[id]
 cast.innerHTML=(theme?[theme]:order).map(n=>'<div class="person" data-n="'+n+'" style="--pos:'+(pos[order.indexOf(n)]??50)+'%"><div class="figure"></div></div>').join('')
 const front=scene.lastChild.getContext('2d'),back=land.nextSibling.getContext('2d'),tau=2*Math.PI,now=()=>performance.now()
 // Without a 2D context keep the theme colors and leave the empty chat alone.
 if(!front||!back){
  host.removeAttribute('data-nc-host');for(const k of ['--nc-light','--nc-base'])host.style.removeProperty(k)
  return {refresh(){},dispose(){}}
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let hover=0,landH=0,still=true,fx=[],raf=0,coords=[],W,H,R,B,U,since=0,lastX=-100,relay=null,offset=0,sizeUnit=0
 let alive=true,visible=true,input=null,layoutKey='',ticket=0,settle=0
 const wake=()=>{if(alive&&!still&&!raf)raf=requestAnimationFrame(paint)}
 // @PILE
 // @LIVING
 // @SKY
 function stop(){
  sleepScene()
  cancelAnimationFrame(raf);raf=0;clearTimeout(timer);timer=0
  fx=[];relay=null;hover=0;lastX=-100;previous=null
 }
 function measure(){
  if(!alive)return
  const thread=host.querySelector('[data-slot="aui_thread-content"]')
  const empty=thread&&!thread.querySelector(':scope > :not([data-approval-stack],[aria-hidden="true"],.grid.flex-1:empty,.grid.flex-1:has(> [data-chat-empty-host])),[data-stack-count]:not([data-stack-count="0"])')
  const next=host.querySelector('[data-slot="composer-root"]:not([data-popped-out])')
  if(next!==input){if(input)resize.unobserve(input);input=next;if(input)resize.observe(input)}
  const r=input?.getBoundingClientRect()
  const open=!!(r?.width&&r?.height&&visible&&!document.hidden&&!host.closest('[data-pane-hidden]')&&!host.hasAttribute('data-chat-empty-owned')&&(host.dataset.chatLanding==='true'||empty))
  host.toggleAttribute('data-nc-open',open)
  if(!open){still=true;stop();layoutKey='';scene.remove();return}
  if(scene.parentElement!==host){host.prepend(scene);layoutKey=''}
  R=scene.getBoundingClientRect();W=R.width;H=R.height
  B={x:r.left-R.left,y:r.top-R.top,w:r.width,h:r.height}
  sizeUnit=Math.min(B.w,Math.max(0,B.y-12)/(portrait?.415:.36),H*1.16)
  still=prefs.paused||reduced.matches||B.y<70||sizeUnit<160
  const d=Math.min(devicePixelRatio||1,1.65)
  const key=[W,H,B.x,B.y,B.w,B.h,d,still].join('/')
  if(key===layoutKey)return
  layoutKey=key;stop()
  offset=B.y>H*.72?Math.max(0,Math.min(H*.25,H-B.y+8)):0
  scene.classList.toggle('dock',!!offset)
  U=sizeUnit/860
  stage.style.cssText='left:'+(B.x+(B.w-sizeUnit)/2)+'px;top:'+B.y+'px;width:'+sizeUnit+'px;--scale:'+sizeUnit/100+'px'
  stage.hidden=sizeUnit<160
  land.style.setProperty('--offset',offset+'px')
  landH=land.getBoundingClientRect().height
  for(const c of [front,back]){
   c.canvas.width=Math.round(W*d);c.canvas.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0)
  }
  if(stage.hidden){still=true;return}
  coords=Array.from(cast.children,e=>{const r=e.getBoundingClientRect();return {x:r.left-R.left+r.width/2,y:r.top-R.top,h:r.height,w:r.width,n:+e.dataset.n}})
  drawSky();seedPile();startScene();if(still)drawPile(front,now());else wake()
 }
 function schedule(){
  if(!ticket)ticket=requestAnimationFrame(()=>{ticket=0;measure()})
  clearTimeout(settle)
  settle=setTimeout(()=>{
   if(!alive||!scene.isConnected)return
   const box=scene.getBoundingClientRect(),anchor=cast.getBoundingClientRect()
   if(coords.length&&Math.abs(anchor.right-box.left-(coords.at(-1).x+coords.at(-1).w/2))>1)layoutKey=''
   measure()
  },480)
 }
 function leave(){pointer=null;hover=0;lastX=-100;previous=null}
 function click(e){if(still||e.button!==0||e.target.closest('button,a,textarea,input,select,[role="button"],[role="menu"],[data-slot="composer-root"],[contenteditable]'))return
  if(prefs.level!=='ambient')touchScene(e.clientX-R.left,e.clientY-R.top)
 }
 const resize=new ResizeObserver(schedule);resize.observe(host)
 const visibleObserver=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});visibleObserver.observe(host)
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.target===host&&r.type==='attributes'||r.target.matches?.('[data-slot="aui_thread-content"],[data-slot="aui_thread-content"] > .grid.flex-1,[data-approval-stack],[data-stack-count]')){schedule();return}
   for(const el of [...r.addedNodes,...r.removedNodes])if(el.nodeType===1&&(el.matches('[data-slot="composer-root"],[data-slot="aui_thread-content"]')||el.querySelector('[data-slot="composer-root"],[data-slot="aui_thread-content"]'))){schedule();return}
   if(r.attributeName==='data-popped-out'||r.attributeName==='data-stack-count')schedule()
  }
 })
 observer.observe(host,{attributes:true,attributeFilter:['data-chat-landing','data-chat-empty-owned','data-stack-count','data-popped-out'],childList:true,subtree:true})
 const events=[[host,'input',typing],[host,'pointermove',move],[host,'pointerdown',click],[host,'pointerleave',leave],[window,'resize',schedule],[host,'transitionend',schedule],[document,'visibilitychange',measure],[reduced,'change',measure]]
 for(const [e,n,f] of events)e.addEventListener(n,f,{passive:true})
 measure()
 return {refresh:measure,dispose(){alive=false;still=true;stop();clearTimeout(settle);cancelAnimationFrame(ticket);resize.disconnect();observer.disconnect();visibleObserver.disconnect()
  for(const [e,n,f] of events)e.removeEventListener(n,f)
  scene.remove();host.removeAttribute('data-nc-open');host.removeAttribute('data-nc-host')
  for(const k of ['--nc-light','--nc-base'])host.style.removeProperty(k)
 }}
}
export default {
 id:'hermeswatcher-nous',name:'HermesWatcher · Nous Collection',
 register(ctx){
  const html=document.documentElement,prefs={level:ctx.storage.get('level','alive'),paused:ctx.storage.get('paused',false)===true,portrait:ctx.storage.get('portrait',false)===true}
  const style=document.createElement('style'),mounted=new Map()
  let active=-1,task=0
  let offBusy,tail=0
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),rewire=()=>{if(active!==-1){quiet();listen()}}
  function listen(){
   const busy=sdkHost?.state?.busy
   if(!busy?.subscribe||prefs.paused||motion.matches)return
   let prev=false
   offBusy=busy.subscribe(on=>{
    clearTimeout(tail)
    if(on)html.dataset.ncStatus='working'
    else if(prev){html.dataset.ncStatus='settled';tail=setTimeout(()=>delete html.dataset.ncStatus,1050)}
    prev=on
   })
  }
  function sync(){
   task=0
   for(const [host,scene] of mounted)if(!host.isConnected||!host.matches('[data-chat-surface]')){scene.dispose();mounted.delete(host)}
   if(active!==-1)for(const host of document.querySelectorAll('[data-chat-surface]'))if(!mounted.has(host))mounted.set(host,mount(host,active,prefs))
  }
  const observer=new MutationObserver(records=>{
   // Desktop keeps inactive tabs mounted. Stop drawing while a scene is behind one.
   if(records.some(r=>r.attributeName==='data-pane-hidden'))for(const scene of mounted.values())scene.refresh()
   if(task)return
   for(const r of records){
    if(r.attributeName==='data-chat-surface'){task=requestAnimationFrame(sync);return}
    for(const n of [...r.addedNodes,...r.removedNodes])if(n.nodeType===1&&(n.matches('[data-chat-surface]')||n.querySelector('[data-chat-surface]'))){task=requestAnimationFrame(sync);return}
   }
  })
  function quiet(){offBusy?.();offBusy=null;clearTimeout(tail);delete html.dataset.ncStatus}
  function clear(){quiet();observer.disconnect();cancelAnimationFrame(task);task=0;for(const scene of mounted.values())scene.dispose();mounted.clear()}
  function choose(force=false){
   const s=html.dataset.hermesTheme||''
   const i=palettes.findIndex(p=>s===p.name||s.startsWith(p.name+'-accent-'))
   if(active===i&&!force)return
   clear();active=i
   if(i<0){style.remove();return}
   if(!style.isConnected){
    style.textContent=css.replaceAll('__ATLAS__',art.cast)
      .replace(/__(CALVIN|BEAR|MARK|FLORIAN)__/g,(_,key)=>art['cast-'+key.toLowerCase()]||'')
    document.head.append(style)
   }
   listen()
   observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-chat-surface','data-pane-hidden']});sync()
  }
  const gate=new MutationObserver(()=>choose())
  function command(id,label,run,detail,keywords=[]){ctx.register({area:PALETTE_AREA,id,data:{id:'hermeswatcher-nous.'+id,label:'Nous · '+label,keywords:['nous','theme',label,...keywords],run,detail}})}
  for(const [i,data] of palettes.entries()){
   ctx.register({area:THEMES_AREA,id:data.name,data})
   command('show-'+data.name,data.label,()=>requestTheme(data.name),()=>active===i?'Active':themes[i][2],[themes[i][2]])
  }
  function toggle(k){prefs[k]=!prefs[k];ctx.storage.set(k,prefs[k]);choose(true)}
  command('portrait','Toggle silhouette',()=>toggle('portrait'),()=>prefs.portrait?'Portrait':'Full body')
  command('motion','Toggle motion',()=>toggle('paused'),()=>prefs.paused?'Paused':'On')
  for(const level of ['ambient','interactive','alive']){
   command('nc'+level,level[0].toUpperCase()+level.slice(1),()=>{
    prefs.level=level;prefs.paused=false;ctx.storage.set('level',level);ctx.storage.set('paused',false);choose(true)
   },()=>prefs.level===level&&!prefs.paused?'Active':({ambient:'Gentle scenery',interactive:'Pointer reactions',alive:'Walks and adventures'})[level],['nc'+level])
  }
  ctx.onDispose(()=>{gate.disconnect();motion.removeEventListener('change',rewire);clear();style.remove()})
  motion.addEventListener('change',rewire)
  gate.observe(html,{attributes:true,attributeFilter:['data-hermes-theme']});choose()
 }
}
