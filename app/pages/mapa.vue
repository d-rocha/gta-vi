<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch, shallowRef, nextTick } from 'vue'
import GEO from '~/../public/data/geo.json'
import { P } from '~/utils/icons.js'

const route = useRoute()
const { toast } = useUi()
// ponto temporário vindo do catálogo de veículos (/mapa?u=…&v=…&n=…)
const extra = ref<any>(null)
const all = computed(() => (extra.value ? [...allPoints(), extra.value] : allPoints()))
const cats = Object.keys(LOC_CATS)
const DEFAULT_CATS = cats.filter((c) => c !== 'highway' && c !== 'county')
const active = ref(new Set<string>(store.pref('mapCats') || DEFAULT_CATS))
const hideFound = computed(() => store.state.prefs.mapHideFound)
const visible = computed(() => all.value.filter((p: any) => active.value.has(p.cat) && (!hideFound.value || !pointDone(p))))
const inCats = computed(() => all.value.filter((p: any) => active.value.has(p.cat)))
const found = computed(() => inCats.value.filter(pointDone).length)
const persist = () => store.setPref('mapCats', [...active.value])
// primeiro toque isola a categoria; os seguintes somam ou removem
function toggleCat(c: string) {
  const isAll = active.value.size >= DEFAULT_CATS.length
  let s = new Set(active.value)
  if (isAll) s = new Set([c])
  else if (s.has(c)) { s.delete(c); if (!s.size) s = new Set(DEFAULT_CATS) }
  else s.add(c)
  active.value = s
  persist()
  sel.value = null
}
function showAll() { active.value = new Set(cats); persist() }

// ---- Leaflet
const el = ref<HTMLElement>()
const map = shallowRef<any>(null)
let L: any = null
let layer: any = null
const markers = new Map<string, any>()
const sel = ref<any>(null)
const far = ref(true)
// u/v (posição no atlas, 0–1) <-> pixel global do nível GEO.z do mapa do jogo (Web Mercator), ver scripts/map_jogo.py
const [F, T] = [GEO.fromUV, GEO.toUV]
const ll = (u: number, v: number) => map.value.unproject([F[0][0] * u + F[0][1] * v + F[0][2], F[1][0] * u + F[1][1] * v + F[1][2]], GEO.z)
const uv = (latlng: any) => { const p = map.value.project(latlng, GEO.z); return { u: T[0][0] * p.x + T[0][1] * p.y + T[0][2], v: T[1][0] * p.x + T[1][1] * p.y + T[1][2] } }
// limiares de zoom (níveis do mapa do jogo)
const FAR_Z = 11.3
const FLY_Z = 12.5
const MAJOR_Z = 10.4
const MINOR_Z = 11.8

function icon(p: any, i = -1) {
  const done = pointDone(p)
  const cls = ['pin', `k-${p.kind}`, done ? 'done' : '', sel.value?.id === p.id ? 'sel' : ''].join(' ')
  const badge = p.kind === 'cluster' ? `<em>${p.ref.list.filter((m: any) => !store.isDone(m.id)).length || '✓'}</em>` : done ? '<i></i>' : ''
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `<span class="${cls}" style="--c:${p.color};--d:${i < 0 ? 0 : Math.min(i, 60) * 8}ms"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(P as any)[p.glyph] || ''}</svg>${badge}</span>`
  })
}
// longe: pontos do mundo viram bolinhas num canvas; perto: ícones só do que está na tela
const DOT_Z = 12.8
const MAX_DOM = 700
let dots: any = null
let renderer: any = null
const dotMarkers = new Map<string, any>()
const sig = new Map<string, string>()
function viewBox() {
  const b = map.value.getBounds().pad(0.2)
  const a = uv(b.getNorthWest())
  const c = uv(b.getSouthEast())
  return { u0: Math.min(a.u, c.u), u1: Math.max(a.u, c.u), v0: Math.min(a.v, c.v), v1: Math.max(a.v, c.v) }
}
function onPin(p: any, e: any) {
  L.DomEvent.stopPropagation(e)
  // no modo de adicionar, tocar num pino também posiciona o ponto novo ali
  if (addMode.value) { draft.value = uv(e.latlng); addMode.value = false; return }
  select(p)
}
// render incremental: novos marcadores entram animados; os existentes só mudam se o estado mudou
function render() {
  if (!map.value) return
  const dotMode = map.value.getZoom() < DOT_Z
  const box = viewBox()
  const selId = sel.value?.id
  const dom: any[] = []
  const dotList: any[] = []
  for (const p of visible.value) {
    if (p.kind !== 'world' || p.id === selId) dom.push(p)
    else if (dotMode) dotList.push(p)
    else if (p.u >= box.u0 && p.u <= box.u1 && p.v >= box.v0 && p.v <= box.v1 && dom.length < MAX_DOM) dom.push(p)
  }
  const keep = new Set(dom.map((p: any) => p.id))
  for (const [id, mk] of markers) if (!keep.has(id)) { layer.removeLayer(mk); markers.delete(id); sig.delete(id) }
  let i = 0
  for (const p of dom) {
    const s = `${pointDone(p)}|${p.id === selId}|${p.kind === 'cluster' ? p.ref.list.filter((m: any) => !store.isDone(m.id)).length : ''}`
    const mk = markers.get(p.id)
    if (mk) { if (sig.get(p.id) !== s) { mk.setIcon(icon(p)); sig.set(p.id, s) } continue }
    const m = L.marker(ll(p.u, p.v), { icon: icon(p, i++), keyboard: true, title: p.name, riseOnHover: true })
    m.on('click', (e: any) => onPin(p, e))
    m.addTo(layer)
    markers.set(p.id, m)
    sig.set(p.id, s)
  }
  const keepDots = new Set(dotList.map((p: any) => p.id))
  for (const [id, d] of dotMarkers) if (!keepDots.has(id)) { dots.removeLayer(d); dotMarkers.delete(id) }
  for (const p of dotList) {
    const done = pointDone(p)
    const d = dotMarkers.get(p.id)
    const style = { radius: p.col ? 4.5 : 3.6, fillColor: p.color, fillOpacity: done ? 0.3 : 0.95, color: '#140d2b', opacity: done ? 0.3 : 0.9, weight: 1.2 }
    if (d) { d.setStyle(style); continue }
    const c = L.circleMarker(ll(p.u, p.v), { ...style, renderer, bubblingMouseEvents: false })
    c.on('click', (e: any) => onPin(p, e))
    c.addTo(dots)
    dotMarkers.set(p.id, c)
  }
  placeCard()
}
function select(p: any, fly = false) {
  panned = false
  const prev = sel.value
  sel.value = p
  if (prev) { markers.get(prev.id)?.setIcon(icon(prev)); sig.delete(prev.id) }
  if (p) markers.get(p.id)?.setIcon(icon(p))
  if (prev?.kind === 'world' || p?.kind === 'world') render()
  if (p && fly) map.value.flyTo(ll(p.u, p.v), Math.max(map.value.getZoom(), FLY_Z), { duration: 0.9 })
  nextTick(placeCard)
}

// ---- card preso ao pino (acima dele; abaixo se não couber)
const card = ref<HTMLElement>()
const cardPos = ref({ x: 0, y: 0, below: false, arrow: 0 })
let panned = false
function placeCard() {
  if (!sel.value || !map.value || !card.value) return
  const pt = map.value.latLngToContainerPoint(ll(sel.value.u, sel.value.v))
  const W = el.value!.clientWidth
  const w = card.value.offsetWidth
  const h = card.value.offsetHeight
  const H = el.value!.clientHeight
  const x = Math.min(Math.max(pt.x - w / 2, 12), W - w - 12)
  const top = 116
  const bottom = H - (W >= 1024 ? 24 : 150)
  const fitsAbove = pt.y - h - 26 >= top
  const fitsBelow = pt.y + 28 + h <= bottom
  if (!fitsAbove && !fitsBelow && !panned) {
    // desliza o mapa (uma vez por seleção) para o pino descer e o card caber acima dele
    panned = true
    map.value.panBy([0, -(top + h + 26 - pt.y)], { animate: true, duration: 0.35 })
    return
  }
  const below = !fitsAbove
  cardPos.value = { x, y: below ? pt.y + 28 : pt.y - h - 26, below, arrow: Math.min(Math.max(pt.x - x, 20), w - 20) }
}

// ---- adicionar ponto
const addMode = ref(false)
const draft = ref<any>(null)
function startAdd() { addMode.value = !addMode.value; sel.value = null; if (addMode.value) toast('Toque no mapa onde fica o ponto') }

onMounted(async () => {
  L = (await import('leaflet')).default
  const m = L.map(el.value, { minZoom: 8, maxZoom: 16, zoomControl: false, attributionControl: false, zoomSnap: 0.25, wheelPxPerZoomLevel: 90, maxBoundsViscosity: 0.9, worldCopyJump: false })
  map.value = m
  const bounds = L.latLngBounds(ll(0, 1), ll(1, 0))
  const tiles = (url: string, cfg: any) => L.tileLayer(url, { tileSize: 256, noWrap: true, bounds: bounds.pad(0.05), minNativeZoom: cfg.minZoom, maxNativeZoom: cfg.maxNativeZoom, keepBuffer: 4, errorTileUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' })
  // mapa do jogo (sem nomes) e atlas ilustrado (com nomes), no mesmo grid
  gameTiles = tiles('/tiles/jogo/{z}/{x}/{y}.jpg', GEO.game)
  atlasTiles = tiles('/tiles/atlas/{z}/{x}/{y}.webp', GEO.atlas)
  labels = L.layerGroup()
  m.setMaxBounds(bounds.pad(0.25))
  m.fitBounds(bounds, { padding: [10, 10] })
  m.setMinZoom(m.getZoom() - 0.5)
  applyStyle()
  renderer = L.canvas({ padding: 0.3, tolerance: 6 })
  dots = L.layerGroup().addTo(m)
  layer = L.layerGroup().addTo(m)
  // pontos pequenos de longe, ícones de perto
  const zoomClass = () => { far.value = m.getZoom() < FAR_Z; minor.value = m.getZoom() >= MINOR_Z; major.value = m.getZoom() >= MAJOR_Z }
  zoomClass()
  m.on('zoomend', zoomClass)
  m.on('move zoom', placeCard)
  m.on('moveend zoomend', render)
  m.on('click', (e: any) => {
    if (addMode.value) { draft.value = uv(e.latlng); addMode.value = false; return }
    sel.value = null
  })
  render()
  focusFromQuery()
  loadWorld().then(() => { buildLabels(); nextTick(focusFromQuery) })
})

// ---- estilo: mapa do jogo (sem nomes, com etiquetas próprias) ou atlas ilustrado (nomes impressos)
let gameTiles: any = null
let atlasTiles: any = null
let labels: any = null
const minor = ref(false)
const major = ref(false)
const style = computed(() => (store.state.prefs.mapStyle === 'atlas' ? 'atlas' : 'jogo'))
function buildLabels() {
  labels.clearLayers()
  for (const p of places.value) {
    L.marker(ll(p.u, p.v), { interactive: false, keyboard: false, zIndexOffset: -1000, icon: L.divIcon({ className: 'place-lbl' + (p.major ? ' major' : ''), html: `<span>${p.name}</span>`, iconSize: [0, 0] }) }).addTo(labels)
  }
}
function applyStyle() {
  const m = map.value
  if (!m || !gameTiles) return
  const game = style.value === 'jogo'
  const [on, off] = game ? [gameTiles, atlasTiles] : [atlasTiles, gameTiles]
  if (m.hasLayer(off)) m.removeLayer(off)
  if (!m.hasLayer(on)) on.addTo(m)
  if (game) m.addLayer(labels)
  else m.removeLayer(labels)
}
watch(style, applyStyle)
onBeforeUnmount(() => map.value?.remove())
watch([visible, () => JSON.stringify(store.state.done)], render)
watch(sel, (p, old) => { if (!p && old) { markers.get(old.id)?.setIcon(icon(old)); sig.delete(old.id); if (old.kind === 'world') render() } })

function focusFromQuery() {
  const u = Number(route.query.u), v = Number(route.query.v)
  if (route.query.u && u >= 0 && u <= 1 && v >= 0 && v <= 1) {
    const name = String(route.query.n || 'Veículo')
    extra.value = { id: `veh:${u},${v}`, name, cat: 'vehicles', u, v, kind: 'world', type: 'Onde encontrar', desc: `Um dos lugares onde o ${name} aparece.`, color: LOC_CATS.vehicles.color, glyph: LOC_CATS.vehicles.glyph }
    if (!active.value.has('vehicles')) { active.value = new Set([...active.value, 'vehicles']); persist() }
    nextTick(() => { render(); select(extra.value, true) })
    return
  }
  const want = String(route.query.p || '')
  const mi = !want.includes(':') ? (missionById(want) as any) : null
  const p = all.value.find((x: any) => x.id === want) || (mi?.loc ? all.value.find((x: any) => x.id === `ms:${mi.loc}`) : null)
  if (!p) return
  if (!active.value.has(p.cat)) { active.value = new Set([...active.value, p.cat]); persist() }
  nextTick(() => { render(); select(p, true) })
}
watch(() => [route.query.p, route.query.u, route.query.v], focusFromQuery)

// ---- busca
const q = ref('')
const results = computed(() => { const v = norm(q.value.trim()); return v ? all.value.filter((p: any) => norm(`${p.name} ${p.type || ''} ${p.desc || ''}`).includes(v)).slice(0, 8) : [] })
function go(p: any) {
  if (!active.value.has(p.cat)) { active.value = new Set([...active.value, p.cat]); persist() }
  q.value = ''
  ;(document.activeElement as HTMLElement)?.blur()
  nextTick(() => { render(); select(p, true) })
}

// ---- card: detalhes, compartilhar, editar
const catOf = (p: any) => LOC_CATS[p.cat]
const catCount = computed(() => { const s = sel.value; if (!s || s.id.startsWith('veh:')) return ''; const l = all.value.filter((x: any) => (s.kind === 'world' ? x.type === s.type : x.cat === s.cat)); return `${l.filter(pointDone).length}/${l.length}` })
const detailTo = computed(() => { const p = sel.value; return !p ? '' : p.kind === 'mission' ? `/missao/${p.id}` : p.kind === 'side' ? '/estranhos' : '' })
const missionsHere = computed(() => (sel.value?.kind === 'loc' ? MISSIONS.filter((m: any) => m.loc === sel.value.ref.id).length : 0))
const editing = ref<any>(null)
async function share() {
  const url = `${location.origin}/mapa?p=${encodeURIComponent(sel.value.id)}`
  try {
    if (navigator.share) await navigator.share({ title: sel.value.name, text: `${sel.value.name} · Leonida`, url })
    else { await navigator.clipboard.writeText(url); toast('Link copiado') }
  } catch { /* compartilhamento cancelado */ }
}
function removePin() {
  if (!confirm(`Apagar o ponto "${sel.value.name}"?`)) return
  store.removePin(sel.value.id)
  sel.value = null
  toast('Ponto apagado')
}
function afterSave(id: string) {
  draft.value = null
  editing.value = null
  toast('Ponto salvo')
  nextTick(() => { const p = all.value.find((x: any) => x.id === id); if (p) { if (!active.value.has(p.cat)) { active.value = new Set([...active.value, p.cat]); persist() } nextTick(() => { render(); select(p) }) } })
}

// ---- importar / exportar seus pontos (JSON)
function exportPins() {
  const blob = new Blob([JSON.stringify(store.state.pins.map(({ img, ...p }) => p), null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'leonida-pontos.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
async function importPins(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  try {
    const raw = JSON.parse(await f.text())
    const list = (Array.isArray(raw) ? raw : raw.pins || []).map((p: any, i: number) => ({
      id: p.id && String(p.id).startsWith('pin:') ? p.id : `pin:imp-${Date.now().toString(36)}-${i}`,
      name: String(p.name || 'Sem nome').slice(0, 80),
      cat: LOC_CATS[p.cat] ? p.cat : 'poi',
      // aceita u/v normalizados ou x/y em pixels do mapa original (11738 × 16384)
      u: p.u ?? (p.x != null ? p.x / 11738 : NaN),
      v: p.v ?? (p.y != null ? p.y / 16384 : NaN),
      desc: p.desc ? String(p.desc).slice(0, 400) : undefined
    })).filter((p: any) => p.u >= 0 && p.u <= 1 && p.v >= 0 && p.v <= 1)
    const known = new Set(store.state.pins.map((p) => p.id))
    store.addPins(list.filter((p: any) => !known.has(p.id)))
    toast(`${list.length} pontos importados`)
  } catch {
    toast('Arquivo inválido: use um JSON com name, cat e u/v (ou x/y)')
  }
  ;(e.target as HTMLInputElement).value = ''
}
const panelOpen = ref(false)
useHead({ title: 'Mapa de Leonida · Leonida' })
</script>

<template>
  <section class="mapview" :class="{ adding: addMode }">
    <aside class="map-panel">
      <Search v-model="q" placeholder="Buscar um lugar…" />
      <MapCategories :active="active" :points="all" @toggle="toggleCat" @all="showAll" />
      <div class="pin-io">
        <p class="kicker">Seus pontos · {{ store.state.pins.length }}</p>
        <div class="btns"><button class="btn sm ghost" @click="exportPins"><AppIcon name="download" /> Exportar</button><label class="btn sm ghost"><AppIcon name="upload" /> Importar JSON<input type="file" accept="application/json,.json" hidden @change="importPins"></label></div>
      </div>
      <p class="data-credit">Locais do mundo: dados do <a href="https://jeanropke.github.io/GTAVIMap/" target="_blank" rel="noopener">GTAVIMap</a>.</p>
    </aside>

    <!-- a classe de zoom fica no pai: o Leaflet controla as classes do próprio elemento do mapa -->
    <div class="map-stage" :class="[{ far, minor, major }, `st-${style}`]">
      <div ref="el" class="leaf" />
      <div class="map-top">
        <Search v-model="q" placeholder="Buscar um lugar em Leonida…" />
        <button class="ibtn glass" aria-label="Categorias e camadas" @click="panelOpen = true"><AppIcon name="layers" /></button>
      </div>
      <Transition name="fade">
        <ul v-if="q.trim()" class="map-results glass">
          <li v-for="p in results" :key="p.id"><button @click="go(p)"><span class="dot" :style="{ background: p.color }" /><b>{{ p.name }}</b><small>{{ catOf(p).label }}</small></button></li>
          <li v-if="!results.length" class="empty">Nenhum lugar com esse nome.</li>
        </ul>
      </Transition>
      <div class="map-zoom glass">
        <button aria-label="Aproximar" @click="map?.zoomIn(1)"><AppIcon name="plus" /></button>
        <button aria-label="Afastar" @click="map?.zoomOut(1)"><AppIcon name="minus" /></button>
      </div>
      <button class="map-add glass" :class="{ on: addMode }" :aria-pressed="addMode" @click="startAdd"><AppIcon :name="addMode ? 'x' : 'pin'" /><span>{{ addMode ? 'Cancelar' : 'Adicionar ponto' }}</span></button>
      <div class="map-count glass"><span class="ring-ic" /><b class="mono">{{ found }} / {{ inCats.length }}</b> encontrados</div>

      <Transition name="pop">
        <div v-if="sel" :key="sel.id" ref="card" class="pincard" :class="{ below: cardPos.below }" :style="{ left: cardPos.x + 'px', top: cardPos.y + 'px', '--ax': cardPos.arrow + 'px' }" @click.stop>
          <header>
            <span class="pincard-ic" :style="{ '--c': sel.color }"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="(P as any)[sel.glyph]" /></span>
            <p class="kicker" :title="sel.kind === 'world' ? sel.type : catOf(sel).label"><span class="pc-cat">{{ sel.kind === 'world' ? sel.type : catOf(sel).label }}</span><span class="mono pc-count">{{ catCount }}</span></p>
            <button class="ibtn sm" aria-label="Compartilhar" @click="share"><AppIcon name="share" /></button>
            <button class="ibtn sm" aria-label="Fechar" @click="sel = null"><AppIcon name="x" /></button>
          </header>
          <h2 class="display xs">{{ sel.kind === 'cluster' ? `${sel.ref.list.length} missões em ${sel.name}` : sel.name }}</h2>
          <img v-if="sel.img" :src="sel.img" :alt="sel.name" class="pincard-img">
          <p v-if="sel.kind === 'mission'">Capítulo {{ sel.ref.ch }} · missão {{ sel.ref.n }}. {{ sel.ref.desc }}</p>
          <p v-else-if="sel.kind === 'side'">{{ sel.ref.desc }}</p>
          <p v-else-if="sel.kind === 'pin' && sel.desc">{{ sel.desc }}</p>
          <p v-else-if="sel.kind === 'world' && sel.desc">{{ sel.desc }}</p>
          <p v-else-if="missionsHere">{{ missionsHere }} missões acontecem aqui.</p>
          <ol v-if="sel.kind === 'cluster'" class="mlist compact card-list">
            <li v-for="mi in sel.ref.list" :key="mi.id" class="mrow" :class="{ done: store.isDone(mi.id) }"><CheckBtn :id="mi.id" /><NuxtLink :to="`/missao/${mi.id}`" class="mrow-main"><span class="mrow-top"><span class="mono n">{{ mi.n }}</span><Duo :chars="mi.chars" /></span><b>{{ mi.name }}</b></NuxtLink></li>
          </ol>
          <label v-else class="found"><CheckBtn :id="sel.id" label="Encontrado" /><span>{{ sel.kind === 'mission' ? 'Concluída' : 'Encontrado' }}</span></label>
          <footer v-if="detailTo || sel.kind === 'pin'">
            <NuxtLink v-if="detailTo" :to="detailTo" class="link">Abrir no guia <AppIcon name="chevron" /></NuxtLink>
            <template v-if="sel.kind === 'pin'"><button class="link" @click="editing = sel.ref"><AppIcon name="edit" /> Editar</button><button class="link danger" @click="removePin"><AppIcon name="trash" /> Apagar</button></template>
          </footer>
        </div>
      </Transition>
    </div>

    <!-- os painéis ficam no body: o mapa cria uma camada própria que os esconderia sob as abas -->
    <Teleport to="body">
    <BottomSheet :open="panelOpen" @close="panelOpen = false">
      <MapCategories :active="active" :points="all" @toggle="toggleCat" @all="showAll" />
      <div class="pin-io">
        <p class="kicker">Seus pontos · {{ store.state.pins.length }}</p>
        <div class="btns"><button class="btn sm ghost" @click="exportPins"><AppIcon name="download" /> Exportar</button><label class="btn sm ghost"><AppIcon name="upload" /> Importar JSON<input type="file" accept="application/json,.json" hidden @change="importPins"></label></div>
      </div>
      <p class="data-credit">Locais do mundo: dados do <a href="https://jeanropke.github.io/GTAVIMap/" target="_blank" rel="noopener">GTAVIMap</a>.</p>
    </BottomSheet>
    <BottomSheet :open="!!draft || !!editing" @close="draft = null; editing = null">
      <PinForm v-if="draft || editing" :key="editing?.id || 'new'" :pin="editing || draft" @done="afterSave" @cancel="draft = null; editing = null" />
    </BottomSheet>
    </Teleport>
  </section>
</template>
