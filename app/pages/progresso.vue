<script setup lang="ts">
import { computed } from 'vue'
const p = computed(() => completionPct())
const S = computed(() => sections())
const theme = useTheme()
const { toast } = useUi()
function exp() {
  const blob = new Blob([store.exportJson()], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `leonida-progresso-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  toast('Backup exportado')
}
async function imp(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  try { store.importJson(await f.text()); toast('Progresso importado') } catch { toast('Arquivo inválido: escolha um backup exportado pelo app') }
}
function rst() { if (confirm('Apagar todo o progresso deste aparelho? Isso não pode ser desfeito.')) { store.reset(); toast('Progresso apagado') } }
const gPct = (g: any) => Math.round(g.items.reduce((a: number, i: any) => a + i.w * Math.min(1, cpCount(i.id) / i.need), 0) * 10) / 10
useHead({ title: 'Progresso 100% · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Seu progresso" title="Rumo aos 100%" sub="A história vale 50%. O restante vem de 34 requisitos do checklist, que só aparece no jogo depois das 91 missões principais." />
    <div class="big100"><span class="mono">{{ p }}<small>%</small></span><SunsetBar :done="p" :total="100" /></div>
    <div class="cards three">
      <NuxtLink v-for="x in S" :key="x.key" :to="x.to" class="mini"><AppIcon :name="x.icon" /><b>{{ x.label }}</b><span class="mono">{{ x.done }}/{{ x.total }}</span></NuxtLink>
    </div>

    <section class="block">
      <div class="block-head"><h2 class="display xs">História</h2><span class="mono small">50% · {{ storyDone() }}/{{ MAIN.length }}</span></div>
      <SunsetBar :done="storyDone()" :total="MAIN.length" thin />
    </section>
    <section v-for="g in COMPLETION" :key="g.group" class="block">
      <div class="block-head"><h2 class="display xs">{{ g.group }}</h2><span class="mono small">{{ gPct(g) }} de {{ g.weight }}%</span></div>
      <ul class="cplist">
        <li v-for="it in g.items" :key="it.id" class="cprow" :class="{ done: cpCount(it.id) >= it.need }">
          <div class="cprow-main"><b>{{ it.name }}</b><small class="mono">meta {{ it.need }}{{ it.total !== it.need ? ` de ${it.total}` : '' }} · vale {{ it.w }}%</small><SunsetBar :done="cpCount(it.id)" :total="it.need" thin /></div>
          <Counter :id="`cp:${it.id}`" :max="it.total" />
        </li>
      </ul>
    </section>

    <section class="block">
      <div class="block-head"><h2 class="display xs">Ajustes</h2></div>
      <div class="settings">
        <div class="set"><span><b>Tema</b><small>Escuro, claro ou o do sistema</small></span><div class="seg"><button v-for="[v, l] in [['auto', 'Sistema'], ['dark', 'Escuro'], ['light', 'Claro']]" :key="v" :class="{ on: store.state.prefs.theme === v }" @click="theme.set(v as any)">{{ l }}</button></div></div>
        <div class="set"><span><b>Backup</b><small>Leve seu progresso para outro aparelho</small></span><div class="btns"><button class="btn sm" @click="exp"><AppIcon name="download" /> Exportar</button><label class="btn sm ghost"><AppIcon name="upload" /> Importar<input type="file" accept="application/json,.json" hidden @change="imp"></label></div></div>
        <div class="set"><span><b>Apagar progresso</b><small>Desmarca tudo neste aparelho</small></span><button class="btn sm danger" @click="rst"><AppIcon name="trash" /> Apagar</button></div>
      </div>
    </section>
    <InstallCard />
    <p class="source">Checklist: gta6-life.com (via Rock Paper Shotgun). Mapa: imagem oficial de Leonida. Guia de fãs, sem afiliação com a Rockstar Games ou a Take-Two.</p>
  </div>
</template>
