import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root=fileURLToPath(new URL('../../',import.meta.url))
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
try {
  const page=await browser.newPage({viewport:{width:960,height:800}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('http://viewer.test/**',async route=>{
    const url=new URL(route.request().url())
    if(url.pathname==='/') return route.fulfill({contentType:'text/html',body:`
      <html lang="pt-BR"><meta charset="utf-8"><title>GLB | Leonida</title>
      <style>body{margin:0;background:#112a2c}canvas{display:block}</style>
      <script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
      </html>`})
    if(url.pathname==='/terrain.glb') return route.fulfill({
      path:resolve(root,'public/maps/leonida/leonida-terrain.glb'),contentType:'model/gltf-binary'})
    const three=resolve(root,'node_modules/three')
    if(url.pathname.startsWith('/three/') && url.pathname.endsWith('.js')) {
      const file=resolve(three,url.pathname.slice(7))
      if(file.startsWith(three+sep)) return route.fulfill({path:file,contentType:'text/javascript'})
    }
    return route.fulfill({status:404,body:''})
  })
  await page.goto('http://viewer.test/')
  const summary=await page.evaluate(async()=>{
    const T=await import('three')
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
    const {scene:model}=await new GLTFLoader().loadAsync('/terrain.glb')
    const mesh=model.getObjectByProperty('isMesh',true)
    const box=new T.Box3().setFromObject(mesh)
    const scene=new T.Scene()
    scene.background=new T.Color('#102528')
    scene.add(model,new T.AmbientLight(0xffffff,2.1))
    const sun=new T.DirectionalLight(0xfff8e4,1.25)
    sun.position.set(-1,2,-.5)
    scene.add(sun)
    const renderer=new T.WebGLRenderer({antialias:true})
    renderer.setSize(innerWidth,innerHeight)
    document.body.appendChild(renderer.domElement)
    const camera=new T.PerspectiveCamera(36,innerWidth/innerHeight,.001,20)
    camera.position.set(.36,1.23,1.08)
    camera.lookAt(0,0,0)
    renderer.render(scene,camera)
    return { vertices:mesh.geometry.attributes.position.count,
      indices:mesh.geometry.index.count,
      normals:mesh.geometry.attributes.normal.count,
      uvs:mesh.geometry.attributes.uv.count,
      texture:[mesh.material.map.image.width,mesh.material.map.image.height],
      height:box.max.y-box.min.y, draw_calls:renderer.info.render.calls }
  })
  assert.equal(summary.vertices,summary.normals)
  assert.equal(summary.vertices,summary.uvs)
  assert.ok(summary.draw_calls>0 && summary.texture[0]>1000 && summary.height>0)
  assert.deepEqual(errors,[])
  await page.screenshot({path:resolve(root,'docs/qa/glb.jpg'),quality:90,type:'jpeg'})
  await writeFile(resolve(root,'docs/qa/glb.json'),JSON.stringify(summary,null,2))
  console.log(summary)
} finally { await browser.close() }
