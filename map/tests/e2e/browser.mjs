import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve, join } from 'node:path'
import { performance } from 'node:perf_hooks'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright')
const root = fileURLToPath(new URL('../../', import.meta.url))
const out = join(root, 'docs/qa')
const photos = join(out, 'capturas')
await mkdir(photos, { recursive: true })
const url = process.env.MAP_URL || 'http://127.0.0.1:3000/map/leonida'
const software = process.env.SOFTWARE_GL === '1'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []
})
const results = {
  browser: browser.version(), software_gl_requested: software,
  viewports: [], passed: [], screenshots: [], console_errors: [], page_errors: [], checks: []
}
const viewports = [[1920,1080], [1440,900], [1280,720], [768,1024], [390,844], [360,800]]
const capture = async (page, key, view) => {
  const name = view.join('x') + '-' + key + '.jpg'
  await page.screenshot({ path: join(photos, name), type:'jpeg', quality:85, animations:'disabled' })
  results.screenshots.push(name)
}
async function open(view, fallback = false) {
  const page = await browser.newPage({ viewport:{ width:view[0],height:view[1] },
    hasTouch: view[0] <= 768, deviceScaleFactor:1, reducedMotion:'reduce' })
  page.setDefaultTimeout(12000)
  page.on('pageerror', e => results.page_errors.push(e.message))
  page.on('console', m => {
    if (m.type()==='error' || /hydration.*mismatch/i.test(m.text()))
      results.console_errors.push({ fallback, text:m.text() })
  })
  if (fallback) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (/webgl/i.test(type)) return null
      return getContext.call(this, type, ...args)
    }
  })
  const start = performance.now()
  const res = await page.goto(url, { waitUntil:'domcontentloaded' })
  assert.equal(res?.status(),200)
  await page.getByTestId('mode-2d').waitFor()
  await page.locator('.paper img, img.paper').first().waitFor({ state:'visible' })
  await page.waitForFunction(() => [...document.images].some(i => i.complete && i.naturalWidth > 100))
  results.viewports.push({ size:view, fallback, first_map_ms: Math.round(performance.now()-start) })
  return page
}
const id = (page, name) => page.getByTestId(name)
const frame = page => page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
async function uiChecks(page) {
  const sheet=page.locator('.paper img')
  await frame(page)
  const initial=await sheet.boundingBox()
  await id(page,'zoom-in').click()
  await page.waitForFunction(width=>document.querySelector('.sheet').getBoundingClientRect().width>width*1.05,initial.width,{timeout:2500}).catch(async e=>{
    throw Error('Zoom: expected increase from '+initial.width+'; current '+JSON.stringify(await sheet.boundingBox())+'; '+e.message)
  })
  await id(page,'zoom-out').click()
  await id(page,'reset').click()
  await frame(page)
  assert.ok(Math.abs((await sheet.boundingBox()).width-initial.width)<1)
  const stage=await id(page,'map-stage').boundingBox()
  const x=stage.x+stage.width*.12, y=stage.y+stage.height*.38
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+60,y+30,{steps:5})
  await page.mouse.up()
  await frame(page)
  await page.waitForFunction(x=>Math.abs(document.querySelector('.sheet').getBoundingClientRect().x-x)>20,initial.x,{timeout:2500})
  await id(page,'reset').click()
  await id(page,'search').fill('Vice City')
  await id(page,'place-vice-city').waitFor({state:'visible'})
  assert.ok(!await id(page,'place-bonanza').isVisible())
  await id(page,'place-vice-city').click()
  await id(page,'visited').click()
  await id(page,'close-detail').click()
  await page.reload()
  await id(page,'search').fill('Vice City')
  await id(page,'place-vice-city').click()
  const visited=await page.evaluate(()=>JSON.parse(localStorage.getItem('leonida.atlas.v1')).visited)
  assert.ok(visited.includes('vice-city'))
  await id(page,'close-detail').click()
  await id(page,'search').fill('')
  await id(page,'reset').click()
  await id(page,'filters').click()
  await id(page,'category').selectOption('airport')
  assert.equal(await page.locator('[data-testid^="place-"]').count(),2)
  await id(page,'category').selectOption('mission')
  assert.equal(await page.locator('[data-testid^="place-"]').count(),0)
  await id(page,'category').selectOption('')
  await id(page,'filters').click()
  const pins=page.locator('[data-testid^="pin-"]')
  await pins.first().waitFor({state:'visible'})
  await id(page,'markers').click()
  await pins.first().waitFor({state:'hidden'})
  await id(page,'markers').click()
  await pins.first().waitFor({state:'visible'})
  await page.getByTestId('search').fill('Bonanza')
  await id(page,'pin-bonanza').click()
  await id(page,'visited').waitFor({state:'visible'})
  await id(page,'close-detail').click()
  await id(page,'search').fill('')
  await id(page,'reset').click()
  results.passed.push('Zoom, arrasto 2D, reset, busca, categorias preenchida e vazia, seleção em lista e pin, visitados persistidos, exibição de marcadores')
  await mode3d(page)
  await id(page,'search').fill('Bonanza')
  await id(page,'place-bonanza').click()
  await id(page,'pin-bonanza').waitFor()
  await frame(page)
  const pin=id(page,'pin-bonanza')
  const coords=()=>pin.evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.top)])
  const [px,py]=await coords()
  assert.ok(Math.abs(px-stage.width/2)<2 && Math.abs(py-stage.height/2)<2, 'Selected 3D marker must project to camera target')
  await page.mouse.move(stage.x+stage.width*.24,stage.y+stage.height*.47)
  await page.mouse.down()
  await page.mouse.move(stage.x+stage.width*.37,stage.y+stage.height*.5,{steps:8})
  await page.mouse.up()
  const angle=()=>id(page,'north').locator('span').evaluate(el=>Number(el.style.transform.match(/-?[\d.]+/)[0]))
  assert.ok(Math.abs(await angle())>1,'Orbit must change azimuth')
  const [qx,qy]=await coords()
  assert.ok(Math.hypot(qx-px,qy-py)<2,'Selected 3D marker drift after orbit')
  await id(page,'north').click()
  assert.ok(Math.abs(await angle())<.01)
  await id(page,'map-stage').focus()
  await page.keyboard.press('ArrowRight')
  await frame(page)
  assert.ok(Math.abs((await coords())[0]-px)>5)
  await id(page,'settings').click()
  const ortho=page.getByRole('checkbox',{name:'Projeção ortográfica em 3D'})
  await ortho.check()
  await frame(page)
  assert.ok(await ortho.isChecked())
  await ortho.uncheck()
  await id(page,'settings').click()
  await id(page,'mode-cinema').click()
  assert.equal(await id(page,'mode-cinema').getAttribute('aria-pressed'),'true')
  await id(page,'mode-2d').click()
  await id(page,'pin-bonanza').waitFor()
  const [rx,ry]=await coords()
  assert.ok(Math.abs(rx-stage.width/2)<2 && Math.abs(ry-stage.height/2)<2)
  await page.getByRole('button',{name:'Tela cheia'}).click()
  assert.ok(await page.evaluate(()=>!!document.fullscreenElement))
  await page.getByRole('button',{name:'Tela cheia'}).click()
  results.passed.push('Órbita 3D, pin no alvo antes e depois de girar, norte, pan por teclado, ortográfica, cinema, retorno 2D e tela cheia')
  await mode3d(page)
  await page.locator('.terrain canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.locator('.paper img').waitFor({state:'visible'})
  assert.match(await page.getByRole('status').innerText(),/2D/)
  results.passed.push('Perda real de contexto WebGL e recuperação no modo 2D')
}
async function mode3d(page) {
  await id(page,'mode-3d').click()
  await page.locator('.terrain canvas, canvas.terrain').first().waitFor({state:'visible'})
  await page.waitForFunction(() => [...document.querySelectorAll('canvas')].some(c => c.width>100 && c.height>100))
  await page.getByText('Carregando terreno…',{exact:true}).waitFor({state:'hidden'})
  assert.equal(await id(page,'mode-3d').getAttribute('aria-pressed'),'true')
  await frame(page)
  const hardware = await page.locator('.terrain canvas, canvas.terrain').first().evaluate(canvas => {
    const gl=canvas.getContext('webgl2')
    const info=gl?.getExtension('WEBGL_debug_renderer_info')
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'indisponível'
  })
  results.renderer = hardware
}

// Count animation intervals in which the real scene submits an indexed draw.
// The render counts describe submissions, not GPU completion or presentation.
async function orbitSample(page) {
  const canvas = page.locator('.terrain canvas, canvas.terrain').first()
  const box = await canvas.boundingBox()
  const x=box.x + box.width * .34, y=box.y + box.height * .55
  await id(page,'markers').click()
  await page.mouse.move(x,y)
  await page.mouse.down()
  const sample = await canvas.evaluate((canvas,{x,y}) => new Promise(resolve => {
    const gl=canvas.getContext('webgl2')
    const draw=gl.drawElements
    let draws=0, last=0, rendered=0, start=0, previous=0
    gl.drawElements=function(...args){draws++;return draw.apply(this,args)}
    const intervals=[]
    const tick = now => {
      if(!start) start=now
      if(previous && now > previous) intervals.push(now - previous)
      previous=now
      if(draws>last) rendered++
      last=draws
      if(now-start < 1800) {
        const progress=(now-start)/1800
        canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,pointerType:'mouse',
          buttons:1,clientX:x+90*Math.sin(progress*Math.PI*1.5),clientY:y+24*progress,bubbles:true}))
        requestAnimationFrame(tick)
      }
      else {
        gl.drawElements=draw
        const ordered=intervals.slice().sort((a,b)=>a-b)
        resolve({ duration_ms:Math.round(now-start), intervals:intervals.length,
          mean_raf_hz:Math.round(10000*intervals.length/(now-start))/10,
          rendered_intervals:rendered, submitted_fps:Math.round(10000*rendered/(now-start))/10,
          p95_interval_ms:Math.round(ordered[Math.floor(.95*ordered.length)]*10)/10 })
      }
    }
    requestAnimationFrame(tick)
  }), {x,y})
  await page.mouse.up()
  assert.ok(sample.rendered_intervals>10,'Benchmark requires submitted WebGL draws')
  return sample
}

// Interaction and capture helpers use the same controls available to visitors.
async function captureView(page, view) {
  await capture(page,'2d',view)
  if (await page.locator('aside').getAttribute('data-open')==='false') await id(page,'panel').click()
  await id(page,'filters').click()
  await capture(page,'filtros',view)
  await id(page,'filters').click()
  await id(page,'search').fill('Bonanza')
  await id(page,'place-bonanza').click()
  await capture(page,'marcadores',view)
  await id(page,'close-detail').click()
  if(view[0] <= 730) await id(page,'panel').click()
  await id(page,'search').fill('')
  if(view[0] <= 730) await page.getByRole('button',{name:'Fechar índice'}).click()
  await id(page,'reset').click()
  await mode3d(page)
  await capture(page,'3d',view)
  for(const [key, fraction] of [['minimo',0],['medio',.5],['maximo',1]]) {
    await id(page,'settings').click()
    const slider = id(page,'relief')
    await slider.evaluate((el,f) => {
      el.value=String(Number(el.min)+(Number(el.max)-Number(el.min))*f)
      el.dispatchEvent(new Event('input',{bubbles:true}))
      el.dispatchEvent(new Event('change',{bubbles:true}))
    }, fraction)
    await id(page,'settings').click()
    await frame(page)
    await capture(page,'relevo-'+key,view)
  }
}
try {
  const interactions=await open([1440,900])
  try { await uiChecks(interactions) } finally { await interactions.close() }
  for(const view of viewports) {
    const page = await open(view)
    try {
      await captureView(page,view)
      const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
      assert.ok(noOverflow, 'Horizontal overflow at '+view.join('x'))
      if ([1440,390].includes(view[0])) {
        results.viewports.at(-1).orbit = await orbitSample(page)
      }
      results.passed.push('2D, 3D e layout '+view.join('x'))
    } finally { await page.close() }
  }
  const fallback=await open([390,844],true)
  try {
    if(await id(fallback,'mode-3d').isEnabled()) await id(fallback,'mode-3d').click()
    await fallback.locator('.paper img').waitFor({state:'visible'})
    await id(fallback,'zoom-in').click()
    await frame(fallback)
    const client=await fallback.context().newCDPSession(fallback)
    const sheet=fallback.locator('.paper img')
    const before=await sheet.boundingBox()
    const touch=(type,delta)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
      {x:120-delta,y:560,id:1},{x:210+delta,y:560,id:2}]})
    await touch('touchStart',0)
    await touch('touchMove',20)
    await touch('touchMove',40)
    await touch('touchEnd',0)
    await frame(fallback)
    assert.ok((await sheet.boundingBox()).width>before.width*1.2,'Pinch zoom')
    await capture(fallback,'fallback', [390,844])
    results.passed.push('Fallback com WebGL indisponível e gesto de pinça emulado no mapa 2D')
  } finally { await fallback.close() }
  assert.deepEqual(results.page_errors,[])
  assert.deepEqual(results.console_errors.filter(e=>!e.fallback),[])
} catch (error) {
  results.checks.push({failed:error.message})
  process.exitCode=1
} finally {
  await writeFile(join(out,'browser.json'),JSON.stringify(results,null,2))
  await browser.close()
}
console.log(JSON.stringify(results))
