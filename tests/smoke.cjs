// Run the JS extracted from the actual ZIPs in an offline, simulated Desktop surface.
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const path = require('node:path')
const {chromium} = require(process.env.HW_PLAYWRIGHT || 'playwright')
const scenes = ['After Hours','Evergreen','Gold Rush','Blueprint','Shortwave','Base Camp','Neon Relay','Overclock','Night Tram']
const keys = ['crew','tek','witch','emo','dill','calvin','bear','mark','florian']
const slug = name => name.toLowerCase().replaceAll(' ', '-')
const theme = name => 'hw-nous-' + slug(name)
const plugin = name => 'hermeswatcher-nous' + (name === 'Collection' ? '' : '-' + slug(name))
const version = /^VERSION = '([\d.]+)'/m.exec(require('node:fs').readFileSync(path.join(__dirname, '..', 'build.py'), 'utf8'))[1]
const archive = name => path.join(__dirname, '..', 'dist', 'Nous-' + name.replaceAll(' ', '-') + '-v' + version + '.zip')

function extract(name) {
  const bytes = execFileSync(process.env.PYTHON || 'python', ['-m','zipfile','-l',archive(name)])
  assert.ok(bytes.toString().includes(plugin(name) + '/plugin.js'))
  const source = execFileSync(process.env.PYTHON || 'python', ['-c',
    'import sys,zipfile;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))',
    archive(name), plugin(name) + '/plugin.js'], {maxBuffer: 16e6, encoding:'utf8'})
  execFileSync(process.execPath, ['--input-type=module','--check'], {input: source})
  return source.replace(/^import .*?\n/, 'const {THEMES_AREA,PALETTE_AREA,requestTheme,sdkHost}=window.sdk;\n')
    .replace('export default {','window.loaded = {')
}

async function exercise(browser, pack) {
  const page = await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  const issues = []
  page.on('pageerror', e => issues.push(e.message))
  page.on('request', req => { if (/^https?:/.test(req.url())) issues.push('network request') })
  await page.setContent('<style>body{margin:0}main{position:relative;height:100vh}'+
    'section{position:absolute;top:46%;left:20%;width:60%;height:90px}</style>'+
    '<main data-chat-surface data-chat-landing="true"><section data-slot="composer-root"><textarea></textarea></section></main>')
  await page.evaluate(() => {
    window.sdk = {THEMES_AREA:'themes',PALETTE_AREA:'commands',sdkHost:{},
      requestTheme: s => document.documentElement.dataset.hermesTheme = s}
    window.registered = []
    window.disposeAll = []
    window.invoke = (owner, suffix) => {
      const item = registered.find(x => x.owner === owner && x.data.id === owner + '.' + suffix)
      if (!item) throw Error('Missing ' + suffix)
      item.data.run()
    }
  })
  for (const name of pack ? ['Collection'] : scenes) {
    await page.addScriptTag({content: '(()=>{\n' + extract(name) + '\n})()'})
    const id = await page.evaluate(() => {
      const owner = loaded.id
      const values = new Map()
      loaded.register({
        register: entry => registered.push({...entry, owner}),
        storage:{get:(k,v)=>values.get(k) ?? v, set:(k,v)=>values.set(k,v)},
        onDispose: f=>disposeAll.push(f)
      })
      return owner
    })
    assert.equal(id,plugin(name))
  }
  const meta = await page.evaluate(()=>registered.map(x=>[x.area,x.id,x.data.id,x.owner]))
  assert.equal(new Set(meta.map(([area,id])=>area+':'+id)).size,meta.length)
  const commands = meta.filter(row=>row[0]==='commands')
  assert.equal(new Set(commands.map(row=>row[2])).size,pack ? scenes.length+5 : scenes.length*6)
  assert.deepEqual(meta.filter(row=>row[0]==='themes').map(row=>row[1]),scenes.map(theme))
  const choose = async i => {
    const owner = plugin(pack ? 'Collection' : scenes[i])
    const run = suffix => page.evaluate(([o,s])=>invoke(o,s), [owner,suffix])
    await run('show-' + theme(scenes[i]))
    await page.waitForFunction(key => {
      const el = document.querySelector('.hw-nc')
      return el && el.parentNode.dataset.ncHost === key && el.querySelector('img').naturalWidth > 0 &&
        el.querySelectorAll('.person').length === (key==='crew'?4:1)
    }, keys[i], {timeout:4000})
    assert.equal(await page.locator('.hw-nc').count(),1)
    return run
  }
  for (const [i, name] of scenes.entries()) {
    const run = await choose(i)
    await page.waitForTimeout(300)
    const actor = page.locator('.person[data-n="' + (i || 2) + '"]')
    const box = await actor.boundingBox()
    if (i === 1) await page.locator('textarea').fill('draft')
    else await page.mouse.click(box.x + box.width/2,box.y + box.height*.35)
    await page.waitForFunction(n => +document.querySelector('.person[data-n="' + n + '"]').dataset.pose >= 6, i || 2,{timeout:3500})
    if (i === 2 || !i) await page.locator('.peak:visible').filter({hasText:'Peak'}).waitFor({timeout:3000})
    await page.mouse.click(780,755)
    await page.locator('.person[data-away]').first().waitFor({timeout:2500})
    await run('portrait')
    await page.locator('.hw-nc.portrait').waitFor()
    await run('portrait')
    await run('motion')
    await page.locator('.hw-nc:not(.portrait)').waitFor()
    assert.equal(await page.locator('.person[data-pose]').count(),0)
    for (const level of ['ambient','interactive','alive']) await run('nc' + level)
    await page.evaluate(()=>document.querySelector('main').dataset.chatLanding='false')
    await page.locator('.hw-nc').waitFor({state:'detached'})
    await page.evaluate(()=>document.querySelector('main').dataset.chatLanding='true')
    await page.locator('.hw-nc').waitFor()
    console.log(pack ? 'Pack' : 'Standalone', name, 'passed')
  }
  {
    const run=await choose(8)
    const actor=page.locator('.person')
    const pose=(n,timeout=4700)=>page.locator('.person[data-pose="'+n+'"]').waitFor({timeout})
    const shot=async name=>{if(process.env.NIGHT_PROOF)await page.screenshot({path:path.join(process.env.NIGHT_PROOF,(pack?'all-':'single-')+name+'.png')})}
    await page.waitForTimeout(450)
    await shot('idle')
    const box=await actor.boundingBox()
    await page.mouse.move(box.x+box.width/2,box.y+box.height*.4)
    await pose(3)
    await page.mouse.move(9,9)
    await page.locator('textarea').fill('Local unsent draft')
    await pose(6);await pose(7)
    await page.waitForTimeout(820)
    const world=page.locator('.nc-world')
    const stops=async()=>world.evaluate(c=>{
      const d=c.getContext('2d').getImageData(0,0,c.width,180).data
      let k=0
      for(let i=3;i<d.length;i+=4)if(d[i]>170&&d[i-2]>160)k++
      return k
    })
    assert.ok(await stops()>380,'phone did not light the stops')
    await shot('phone')
    await pose(8);await shot('signal')
    await page.locator('textarea').fill('')
    await page.mouse.move(325,410);await page.mouse.move(840,410,{steps:18})
    await page.waitForTimeout(150)
    assert.ok(await page.locator('.hw-nc > canvas:last-child').evaluate(c=>c.getContext('2d').getImageData(320,200,570,180).data.some((x,i)=>i%4===3&&x>140)),'app icons did not lift')
    await page.mouse.click(485,759)
    await pose(4)
    await page.waitForTimeout(2160)
    assert.ok(await world.evaluate(c=>{
      const d=c.getContext('2d').getImageData(0,605,1440,250).data
      let k=0
      for(let i=0;i<d.length;i+=4)if(d[i]>95&&d[i+1]<56&&d[i+2]<40&&d[i+3]>150)k++
      return k>1000
    }),'tram missing on painted rails')
    await shot('tram')
    await pose(5);await shot('rest')
    const firstSwipe=await actor.getAttribute('data-swipe')
    assert.ok(['up','down'].includes(firstSwipe),'seated phone missing')
    await page.waitForFunction(s=>{
      const a=document.querySelector('.person')
      return a.dataset.pose==='5'&&a.dataset.swipe&&a.dataset.swipe!==s
    },firstSwipe,{timeout:1600})
    await shot('swipe')
    await page.locator('.person:not([data-away])').waitFor({timeout:7200})
    await run('ncinteractive')
    await page.waitForFunction(()=>document.querySelector('.nc-world')?.width>=1440)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
    await page.mouse.click(430,210)
    await page.waitForTimeout(1340)
    assert.ok(await stops()>350,'sky stops missing')
    assert.equal(await page.locator('.person[data-away]').count(),0)
    await run('portrait')
    await page.locator('.hw-nc.portrait').waitFor()
    assert.ok(await actor.evaluate(el=>getComputedStyle(el).maskImage.includes('data:image/webp')))
    await run('portrait')
    await run('ncambient')
    await page.locator('textarea').fill('ambient')
    await page.waitForTimeout(600)
    assert.equal(await page.locator('.person[data-pose]').count(),0)
    await run('ncalive')
    assert.deepEqual(issues,[])
    console.log('Night Tram phone, linked stops, app icons, crossing, jump, sit, return, portrait and modes passed')
  }

  for (const i of [6,7]) {
    // Opening a fresh theme in a collapsed split view must keep its hidden stage
    // asleep when the layout is measured again without a size change.
    await page.locator('section').evaluate(el => el.style.width='145px')
    const run = await choose(i)
    await page.waitForFunction(()=>document.querySelector('.nc-stage')?.hidden)
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
    await page.locator('textarea').fill('collapsed view '+i)
    await page.mouse.click(710,730)
    assert.deepEqual(issues,[])
    await page.locator('section').evaluate(el => el.style.removeProperty('width'))
    await page.waitForFunction(()=>document.querySelector('.nc-stage')?.hidden===false)
    const actor = page.locator('.person')
    await page.waitForTimeout(330)
    const box = await actor.boundingBox()
    // Arrival includes the 840 ms hop, up to 2900 ms walking and the standing beat.
    const pose = n => page.locator('.person[data-pose="' + n + '"]').waitFor({timeout:n===5?5600:3400})
    const checkDevice = async n => {
      const draw = await actor.evaluate(async (el,n) => {
        const cv = el.querySelector('canvas')
        const first = cv.toDataURL()
        await new Promise(r=>setTimeout(r,180))
        return el.dataset.pose===String(n)&&first!==cv.toDataURL()
      },n)
      assert.ok(draw,'Missing device animation '+keys[i]+' pose '+n)
    }
    await page.mouse.move(box.x+box.width/2,box.y+box.height*.32)
    await pose(3)
    await page.mouse.move(230,135)
    await page.locator('textarea').fill('draft for ' + keys[i])
    await pose(6)
    await pose(7)
    await checkDevice(7)
    await page.waitForTimeout(670)
    // The top canvas contains only interactive effects and the settled prompt objects.
    // Sample away from the actor and the prompt. A missing window stack or fan fails.
    const pixels = async (x,y) => page.evaluate(([x,y]) => {
      const canvas = document.querySelector('.hw-nc > canvas:last-child')
      const data = canvas.getContext('2d').getImageData(x,y,144,84).data
      let visible=0
      for(let j=3;j<data.length;j+=4) if(data[j]>45)visible++
      return visible
    },[x,y])
    assert.ok(await pixels(687,195)>2500,'Missing typing effect for '+keys[i])
    await pose(8)
    await checkDevice(8)
    await run('ncinteractive')
    await page.locator('.person:not([data-pose])').waitFor()
    await page.mouse.click(570,93)
    await page.waitForTimeout(1130)
    assert.ok(await pixels(498,51)>2500,'Missing click effect for '+keys[i])
    assert.equal(await page.locator('.person[data-away]').count(),0)
    await page.mouse.move(300,409)
    await page.mouse.move(850,409,{steps:16})
    assert.ok(await pixels(529,305)>0,'No sweep response for '+keys[i])
    await run('portrait')
    await page.locator('.hw-nc.portrait').waitFor()
    assert.ok(await actor.evaluate(el => getComputedStyle(el).maskImage.includes('data:image/webp')))
    await run('portrait')
    await run('ncambient')
    await page.mouse.click(570,93)
    await page.locator('textarea').fill('quiet mode')
    await page.waitForTimeout(1000)
    assert.equal(await pixels(498,51),0)
    assert.equal(await pixels(687,195),0)
    assert.equal(await page.locator('.person[data-pose],.person[data-away]').count(),0)
    await run('ncalive')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width:400,height:630})
    await page.mouse.click(135,507)
    await page.waitForTimeout(480)
    assert.equal(await page.locator('.person[data-pose],.person[data-away]').count(),0)
    const portrait=await actor.boundingBox()
    assert.ok(portrait.x>=0&&portrait.y>=0&&portrait.x+portrait.width<=400)
    await page.setViewportSize({width:1440,height:900})
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.waitForTimeout(340)
    await page.mouse.click(730,790)
    await pose(4)
    await pose(5)
    await page.waitForFunction(()=>!document.querySelector('.person[data-away]'),null,{timeout:6900})
    assert.deepEqual(issues,[])
    console.log(scenes[i], 'hover, typing, animated props, effect, sweep, modes, resize, jump, sit and return passed')
  }
  const runBase = await choose(5)
  const calvin = page.locator('.person[data-n="5"]')
  assert.equal(await calvin.evaluate(el => el.style.getPropertyValue('--pos')), '50%')
  await page.locator('textarea').fill('offline animation test')
  for (const pose of [6,7,8]) {
    await page.locator('.person[data-pose="' + pose + '"]').waitFor({timeout:3000})
  }
  await runBase('portrait')
  await page.locator('.hw-nc.portrait').waitFor()
  assert.ok(await calvin.evaluate(el => getComputedStyle(el).maskImage.includes('data:image/webp')))
  await runBase('portrait')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.locator('.hw-nc:not(.portrait)').waitFor()
  await page.locator('textarea').fill('reduced motion test')
  await page.waitForTimeout(450)
  assert.equal(await page.locator('.person[data-pose]').count(),0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  console.log('Base Camp map sequence, silhouette and reduced motion passed')
  // Switch in the opposite registration order and check accent selection.
  for (const i of [8,7,6,5,4,3,2,1,0]) await choose(i)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(()=>sdk.requestTheme('hw-nous-gold-rush-accent-blue'))
  await page.locator('[data-nc-host="witch"] .hw-nc').waitFor()
  const box = await page.locator('.person').boundingBox()
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
  await page.waitForTimeout(700)
  assert.equal(await page.locator('.person[data-pose],.peak:visible').count(),0)
  await page.evaluate(()=>disposeAll.forEach(f=>f()))
  assert.equal(await page.locator('.hw-nc,[data-nc-host],[data-nc-open]').count(),0)
  assert.deepEqual(issues,[])
  await page.close()
}

;(async()=>{
  const browser = await chromium.launch({executablePath:process.env.HW_CHROME || undefined})
  try {
    // Run "pack" and "singles" in two terminals to finish in about half the time.
    const part = process.argv[2]
    assert.ok([undefined,'pack','singles'].includes(part),'Use pack, singles or no argument')
    if (part !== 'singles') await exercise(browser,true)
    if (part !== 'pack') await exercise(browser,false)
    console.log((part || 'All packages') + ' passed, including reverse switching, reduced motion and disposal.')
  } finally {await browser.close()}
})().catch(e=>{console.error(e); process.exitCode=1})
