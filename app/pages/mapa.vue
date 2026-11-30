<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch, shallowRef, nextTick } from 'vue'
import META from '~/../public/tiles/leonida/meta.json'
import { P } from '~/utils/icons.js'

const route = useRoute()
const all = mapPoints()
const cats = Object.keys(LOC_CATS)
const PRESETS: [string, string, string, string[]][] = [
  ['tudo', 'Tudo', 'layers', cats],
  ['missoes', 'Missões', 'target', ['missions', 'heists']],
  ['extras', 'Extras', 'users', ['extras']],
  ['lugares', 'Lugares', 'city', ['city', 'island', 'airport', 'landmark']],
  ['natureza', 'Natureza', 'mountain', ['nature', 'county']],
  ['rodovias', 'Rodovias', 'road', ['highway']]
]
const active = ref(new Set<string>(store.pref('mapCats') || cats.filter((c) => c !== 'highway' && c !== 'county')))
const hideFound = computed({ get: () => store.state.prefs.mapHideFound, set: (v: boolean) => store.setPref('mapHideFound', v) })
const presetOf = computed(() => PRESETS.find(([, , , c]) => c.length === active.value.size && c.every((x) => active.value.has(x)))?.[0])
const visible = computed(() => all.filter((p: any) => active.value.has(p.cat) && (!hideFound.value || !pointDone(p))))
const found = computed(() => all.filter((p: any) => active.value.has(p.cat) && pointDone(p)).length)
const inCats = computed(() => all.filter((p: any) => active.value.has(p.cat)).length)
function setPreset(c: string[]) { active.value = new Set(c); store.setPref('mapCats', [...active.value]); sel.value = null }
function toggleCat(c: string) { const s = new Set(active.value); s.has(c) ? s.delete(c) : s.add(c); active.value = s; store.setPref('mapCats', [...s]) }

const el = ref<HTMLElement>()
const map = shallowRef<any>(null)
let L: any = null
let layer: any = null
const markers = new Map<string, any>()
const sel = ref<any>(null)
const MZ = META.maxNativeZoom
const ll = (u: number, v: number) => map.value.unproject([u * META.width, v * META.height], MZ)

function icon(p: any, i = 0) {
  const done = pointDone(p)
  return L.divIcon({
    className: '',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<span class="pin${done ? ' done' : ''}${sel.value?.id === p.id ? ' sel' : ''}${p.kind === 'cluster' ? ' cluster' : ''}" style="--c:${p.color};--d:${Math.min(i, 40) * 14}ms"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${(P as any)[p.glyph] || ''}</svg>${p.kind === 'cluster' ? `<em>${p.ref.list.filter((m: any) => !store.isDone(m.id)).length || '✓'}</em>` : done ? '<i></i>' : ''}</span>`
  })
}
// render incremental: só os novos entram animados
function render() {
  if (!map.value) return
  const keep = new Set(visible.value.map((p: any) => p.id))
  for (const [id, mk] of markers) if (!keep.has(id)) { layer.removeLayer(mk); markers.delete(id) }
  let i = 0
  for (const p of visible.value) {
    const mk = markers.get(p.id)
    if (mk) { mk.setIcon(icon(p, -1)); continue }
    const m = L.marker(ll(p.u, p.v), { icon: icon(p, i++), keyboard: true, title: p.name, riseOnHover: true })
    m.on('click', () => select(p))
    m.addTo(layer)
    markers.set(p.id, m)
  }
}
function select(p: any, fly = false) {
  const prev = sel.value
  sel.value = p
  if (prev && markers.get(prev.id)) markers.get(prev.id).setIcon(icon(prev, -1))
  if (p && markers.get(p.id)) markers.get(p.id).setIcon(icon(p, -1))
  if (p && fly) map.value.flyTo(ll(p.u, p.v), Math.max(map.value.getZoom(), 4), { duration: 0.9 })
}

onMounted(async () => {
  L = (await import('leaflet')).default
  const m = L.map(el.value, { crs: L.CRS.Simple, minZoom: 0, maxZoom: 7, zoomControl: false, attributionControl: false, zoomSnap: 0.25, wheelPxPerZoomLevel: 90, maxBoundsViscosity: 0.9 })
  map.value = m
  const sw = m.unproject([0, META.height], MZ)
  const ne = m.unproject([META.width, 0], MZ)
  const bounds = L.latLngBounds(sw, ne)
  L.tileLayer('/tiles/leonida/{z}/{x}/{y}.webp', { tileSize: 256, noWrap: true, bounds, maxNativeZoom: MZ, minNativeZoom: 0, keepBuffer: 4 }).addTo(m)
  m.setMaxBounds(bounds.pad(0.25))
  m.fitBounds(bounds, { padding: [10, 10] })
  m.setMinZoom(m.getZoom() - 0.5)
  layer = L.layerGroup().addTo(m)
  render()
  m.on('click', () => (sel.value = null))
  focusFromQuery()
})
onBeforeUnmount(() => map.value?.remove())
watch([visible, () => JSON.stringify(store.state.done)], render)
watch(sel, (p, old) => { if (!p && old && markers.get(old.id)) markers.get(old.id).setIcon(icon(old, -1)) })

function focusFromQuery() {
  const want = String(route.query.p || '')
  // missão comum: abre o marcador do local onde ela acontece
  const m = !want.includes(':') ? missionById(want) as any : null
  const p = all.find((x: any) => x.id === want) || (m?.loc ? all.find((x: any) => x.id === `ms:${m.loc}`) : null)
  if (!p) return
  if (!active.value.has(p.cat)) { active.value = new Set([...active.value, p.cat]); store.setPref('mapCats', [...active.value]) }
  nextTick(() => { render(); select(p, true) })
}
watch(() => route.query.p, focusFromQuery)

const q = ref('')
const results = computed(() => { const v = norm(q.value.trim()); return v ? all.filter((p: any) => norm(p.name).includes(v)).slice(0, 8) : [] })
function go(p: any) {
  if (!active.value.has(p.cat)) toggleCat(p.cat)
  q.value = ''
  ;(document.activeElement as HTMLElement)?.blur()
  nextTick(() => { render(); select(p, true) })
}
const layersOpen = ref(false)
const detailTo = computed(() => { const p = sel.value; return !p ? '' : p.kind === 'mission' ? `/missao/${p.id}` : p.kind === 'side' ? '/estranhos' : '' })
const missionsHere = computed(() => (sel.value?.kind === 'loc' ? MISSIONS.filter((m: any) => m.loc === sel.value.ref.id) : []))
useHead({ title: 'Mapa de Leonida · Leonida' })
</script>

<template>
  <section class="mapview">
    <div ref="el" class="leaf" />
    <div class="map-top">
      <Search v-model="q" placeholder="Buscar um lugar em Leonida…" />
      <button class="ibtn glass" aria-label="Camadas do mapa" @click="layersOpen = true"><AppIcon name="layers" /></button>
    </div>
    <div class="map-chips">
      <button v-for="[k, l, ic, c] in PRESETS" :key="k" class="chip glass" :class="{ on: presetOf === k }" @click="setPreset(c)"><AppIcon :name="ic" />{{ l }}</button>
    </div>
    <Transition name="fade">
      <ul v-if="q.trim()" class="map-results glass">
        <li v-for="p in results" :key="p.id"><button @click="go(p)"><span class="dot" :style="{ background: p.color }" /><b>{{ p.name }}</b><small>{{ LOC_CATS[p.cat].label }}</small></button></li>
        <li v-if="!results.length" class="empty">Nenhum lugar com esse nome.</li>
      </ul>
    </Transition>
    <div class="map-zoom glass">
      <button aria-label="Aproximar" @click="map?.zoomIn(1)"><AppIcon name="plus" /></button>
      <button aria-label="Afastar" @click="map?.zoomOut(1)"><AppIcon name="minus" /></button>
    </div>
    <div class="map-count glass mono">{{ found }}/{{ inCats }} visitados</div>
    <p class="map-credit">Mapa oficial de Leonida</p>

    <Transition name="pop">
      <div v-if="sel" :key="sel.id" class="map-card glass">
        <button class="ibtn x" aria-label="Fechar" @click="sel = null"><AppIcon name="x" /></button>
        <p class="kicker"><span class="dot" :style="{ background: sel.color }" />{{ LOC_CATS[sel.cat].label }}</p>
        <h2 class="display xs">{{ sel.kind === 'cluster' ? `${sel.ref.list.length} missões` : sel.name }}</h2>
        <p v-if="sel.kind === 'cluster'" class="kicker">Missões em {{ sel.name }}</p>
        <p v-else-if="sel.kind === 'mission'">Capítulo {{ sel.ref.ch }} · missão {{ sel.ref.n }}. {{ sel.ref.desc }}</p>
        <p v-else-if="sel.kind === 'side'">{{ sel.ref.desc }}</p>
        <p v-else-if="missionsHere.length" class="small">{{ missionsHere.length }} missões acontecem aqui.</p>
        <template v-if="sel.kind === 'cluster'">
          <p class="small">{{ sel.ref.list.filter((m: any) => store.isDone(m.id)).length }} de {{ sel.ref.list.length }} missões concluídas aqui.</p>
          <ol class="mlist compact card-list">
            <li v-for="mi in sel.ref.list" :key="mi.id" class="mrow" :class="{ done: store.isDone(mi.id) }"><CheckBtn :id="mi.id" /><NuxtLink :to="`/missao/${mi.id}`" class="mrow-main"><span class="mrow-top"><span class="mono n">{{ mi.n }}</span><Duo :chars="mi.chars" /></span><b>{{ mi.name }}</b></NuxtLink></li>
          </ol>
        </template>
        <label v-else class="pillcheck"><CheckBtn :id="sel.id" :label="sel.kind === 'loc' ? 'Visitado' : 'Concluída'" /><span>{{ sel.kind === 'loc' ? 'Visitado' : 'Concluída' }}</span></label>
        <NuxtLink v-if="detailTo" :to="detailTo" class="link">Abrir no guia <AppIcon name="chevron" /></NuxtLink>
      </div>
    </Transition>

    <BottomSheet :open="layersOpen" @close="layersOpen = false">
      <p class="kicker">Mapa de Leonida</p>
      <h2 class="display xs">Camadas</h2>
      <div class="chips"><Toggle v-model="hideFound" label="Ocultar visitados" /></div>
      <div class="layers">
        <button v-for="c in cats" :key="c" class="layer" :class="{ on: active.has(c) }" :style="{ '--c': LOC_CATS[c].color }" @click="toggleCat(c)">
          <span class="dot" /><b>{{ LOC_CATS[c].label }}</b><small class="mono">{{ all.filter((p: any) => p.cat === c).length }}</small>
        </button>
      </div>
      <p class="source">Os segredos e colecionáveis ainda não têm posições verificadas, por isso não aparecem como pinos.</p>
    </BottomSheet>
  </section>
</template>
