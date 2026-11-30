import { cp, mkdir, writeFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  cwd: root, env: { ...process.env, NITRO_HOST: '127.0.0.1', NITRO_PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit']
})
let address = ''
let logs = ''
server.stdout.on('data', chunk => {
  logs += chunk.toString()
  address = logs.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0] || ''
})
try {
  for (let attempt = 0; attempt < 300 && !address && server.exitCode === null; attempt++) {
    await delay(100)
  }
  if (!address) throw new Error('O servidor de build não informou sua porta. ' + logs)
  const res = await fetch(address + '/map/leonida')
  if (!res.ok) throw new Error('HTTP ' + res.status)
  const html = await res.text()
  if (!html.includes('/_nuxt/') || !html.includes('__NUXT')) throw new Error('Página Nuxt inválida')
  const preview = new URL('../preview/', import.meta.url)
  await mkdir(preview, { recursive: true })
  await cp(new URL('../.output/public/_nuxt/', import.meta.url), new URL('_nuxt/', preview), { recursive: true })
  await writeFile(new URL('index.html', preview), html)
  console.log('Prévia compilada em preview/.')
} finally {
  server.kill()
}
