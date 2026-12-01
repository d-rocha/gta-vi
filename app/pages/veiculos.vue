<script setup lang="ts">
// Catálogo de veículos do GTA VI: busca por nome, filtro por tipo e classe, e onde cada um aparece no mapa.
// Dados: GTAVIMap (arquivos do jogo) + GTA Wiki (tipo e fotos), gerados por scripts/vehicles.py.
import { computed, onMounted, ref, shallowRef, watch } from 'vue'

const all = shallowRef<any[]>([])
const photos = ref(new Set<string>())
const loading = ref(true)
onMounted(async () => {
  try {
    all.value = await (await fetch('/data/vehicles.json')).json()
    photos.value = new Set(await (await fetch('/veiculos/index.json')).json().catch(() => []))
  } finally { loading.value = false }
})

const TYPES: [string, string, string][] = [
  ['todos', 'Todos', 'layers'], ['carros', 'Carros', 'car'], ['motos', 'Motos', 'bike'], ['barcos', 'Barcos', 'boat'],
  ['avioes', 'Aviões', 'plane'], ['helicopteros', 'Helicópteros', 'heli'], ['bicicletas', 'Bicicletas', 'cycle'], ['outros', 'Reboques & trens', 'train']
]
const tipo = computed({ get: () => store.state.prefs.vehType || 'todos', set: (v: string) => { store.setPref('vehType', v); classe.value = '' } })
const classe = ref('')
const q = ref('')
const soMapa = ref(false)
const ordem = ref<'nome' | 'comum'>('nome')

const byType = computed(() => (tipo.value === 'todos' ? all.value : all.value.filter((v) => v.t === tipo.value)))
const count = (t: string) => (t === 'todos' ? all.value.length : all.value.filter((v) => v.t === t).length)
const classes = computed(() => {
  const c: Record<string, number> = {}
  byType.value.forEach((v) => (c[v.c] = (c[v.c] || 0) + 1))
  return Object.entries(c).sort((a, b) => b[1] - a[1])
})
const list = computed(() => {
  const s = norm(q.value.trim())
  const l = byType.value.filter((v) => (!classe.value || v.c === classe.value) && (!soMapa.value || v.loc.length) && (!s || norm(`${v.n} ${v.en || ''} ${v.f} ${v.wiki || ''}`).includes(s)))
  return ordem.value === 'comum' ? [...l].sort((a, b) => b.sp - a.sp) : l
})
const limit = ref(48)
watch([tipo, classe, q, soMapa, ordem], () => (limit.value = 48))
const shown = computed(() => list.value.slice(0, limit.value))

const sel = ref<any>(null)
const mapTo = (v: any, i = 0) => `/mapa?u=${v.loc[i][0]}&v=${v.loc[i][1]}&n=${encodeURIComponent(v.n)}`
const wiki = (v: any) => (v.wiki ? `https://gta.wiki/w/${encodeURIComponent(v.wiki.replace(/ /g, '_'))}` : `https://gta.wiki/index.php?search=${encodeURIComponent(v.en || v.n)}`)
const freq = (n: number) => (n >= 40 ? 'Muito comum' : n >= 10 ? 'Comum' : n >= 2 ? 'Pouco comum' : n === 1 ? 'Raro' : 'Fora do mapa')
useHead({ title: 'Veículos · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Garagem de Leonida" title="Veículos" :sub="`${all.length || '…'} veículos do GTA VI: carros, motos, barcos, aviões, helicópteros e mais, com os lugares onde aparecem no mapa.`" />
    <div class="tools">
      <div class="chips veh-types">
        <button v-for="[k, l, ic] in TYPES" :key="k" class="chip" :class="{ on: tipo === k }" :aria-pressed="tipo === k" @click="tipo = k"><AppIcon :name="ic" />{{ l }}<small class="mono">{{ count(k) }}</small></button>
      </div>
      <Search v-model="q" placeholder="Buscar por nome ou fabricante…" />
      <div class="chips">
        <select v-model="classe" class="veh-select" aria-label="Classe">
          <option value="">Todas as classes</option>
          <option v-for="[c, n] in classes" :key="c" :value="c">{{ c }} ({{ n }})</option>
        </select>
        <select v-model="ordem" class="veh-select" aria-label="Ordenar"><option value="nome">Ordem alfabética</option><option value="comum">Mais comuns nas ruas</option></select>
        <Toggle v-model="soMapa" label="Só com local no mapa" />
      </div>
    </div>

    <p v-if="loading" class="empty">Carregando a garagem…</p>
    <template v-else>
      <p class="mono small veh-count">{{ list.length }} {{ list.length === 1 ? 'veículo' : 'veículos' }}</p>
      <div class="veh-grid">
        <button v-for="v in shown" :key="v.id" class="veh" @click="sel = v">
          <VehicleArt :v="v" :photo="photos.has(v.id)" />
          <span class="veh-body">
            <small class="veh-mf">{{ v.f || ' ' }}</small>
            <b>{{ v.n }}<template v-if="v.y"> <span class="veh-year mono">{{ v.y }}</span></template></b>
            <span class="veh-tags"><span class="tag">{{ v.c }}</span><span v-if="v.sp" class="tag gold"><AppIcon name="pin" />{{ v.sp }}</span></span>
          </span>
        </button>
      </div>
      <p v-if="!list.length" class="empty">Nenhum veículo com esse filtro.</p>
      <button v-if="list.length > limit" class="btn ghost veh-more" @click="limit += 48">Mostrar mais ({{ list.length - limit }} restantes)</button>
      <p class="source">Dados: GTAVIMap (arquivos do jogo) e GTA Wiki (tipo e fotos). Ilustrações para os veículos sem foto feitas para o Leonida. Itens marcados como vazados na wiki ficam de fora.</p>
    </template>

    <Teleport to="body">
      <BottomSheet :open="!!sel" @close="sel = null">
        <div v-if="sel" class="veh-detail">
          <VehicleArt :v="sel" :photo="photos.has(sel.id)" />
          <p class="kicker">{{ sel.f || 'Sem fabricante' }} · {{ sel.c }}</p>
          <h2 class="display xs">{{ sel.n }}</h2>
          <p v-if="sel.en" class="small veh-en">Nome em inglês: {{ sel.en }}</p>
          <dl class="veh-stats">
            <div><dt>Ano</dt><dd>{{ sel.y || '—' }}</dd></div>
            <div><dt>Nas ruas</dt><dd>{{ freq(sel.sp) }}</dd></div>
            <div><dt>Pontos no mapa</dt><dd>{{ sel.sp || '—' }}</dd></div>
            <div><dt>Tipo</dt><dd>{{ sel.c }}</dd></div>
          </dl>
          <div v-if="sel.loc.length" class="veh-locs">
            <p class="kicker">Onde encontrar</p>
            <NuxtLink v-for="(l, i) in sel.loc" :key="i" class="link" :to="mapTo(sel, i)" @click="sel = null"><AppIcon name="pin" /> Local {{ i + 1 }} no mapa <AppIcon name="chevron" /></NuxtLink>
          </div>
          <a class="link" :href="wiki(sel)" target="_blank" rel="noopener"><AppIcon name="eye" /> Ver na GTA Wiki <AppIcon name="chevron" /></a>
        </div>
      </BottomSheet>
    </Teleport>
  </div>
</template>
