import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const preview = fileURLToPath(new URL('./preview/', import.meta.url))
const assets = fileURLToPath(new URL('./public/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.png': 'image/png', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
}

// Only the bundled client and public map files are exposed on loopback.
const server = createServer(async (req, res) => {
  if (!['HEAD', 'GET'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  try {
    const route = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    let root = preview
    let path = route
    if (['/', '/map/leonida', '/map/leonida/'].includes(route)) path = '/index.html'
    else if (route.startsWith('/maps/leonida/')) root = assets
    else if (!route.startsWith('/_nuxt/')) throw new Error('Unknown route')
    if (path.includes('\\') || path.split('/').includes('..')) throw new Error('Invalid path')
    const file = resolve(root, '.' + path)
    if (!file.startsWith(resolve(root) + sep)) throw new Error('Outside root')
    const info = await stat(file)
    if (!info.isFile()) throw new Error('Not a file')
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': info.size, 'X-Content-Type-Options': 'nosniff'
    })
    if (req.method === 'HEAD') res.end()
    else createReadStream(file).on('error', () => res.destroy()).pipe(res)
  } catch {
    res.writeHead(404).end()
  }
})
const port = Number(process.env.PORT || 4310)
server.on('error', err => { console.error(err.message); process.exitCode = 1 })
server.listen(port, '127.0.0.1', () => {
  console.log('Atlas de Leonida: http://127.0.0.1:' + server.address().port + '/map/leonida')
  console.log('Para encerrar, pressione Ctrl+C.')
})
