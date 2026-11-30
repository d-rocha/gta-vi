<script setup lang="ts">
import { computed } from 'vue'
const route = useRoute()
const mi = computed(() => missionById(String(route.params.id)) as any)
if (!mi.value) navigateTo('/guia')
const idx = computed(() => MISSIONS.indexOf(mi.value))
const prev = computed(() => MISSIONS[idx.value - 1] as any)
const nxt = computed(() => MISSIONS[idx.value + 1] as any)
const chap = computed(() => CHAPTERS.find((c: any) => c.n === mi.value.ch) as any)
const loc = computed(() => (mi.value.loc ? locById(mi.value.loc) : null))
const trophy = computed(() => TROPHIES.find((t: any) => t.mission === mi.value.id) as any)
const heist = computed(() => (mi.value.heist ? HEISTS.find((h: any) => h.id === mi.value.id) : mi.value.setup ? HEISTS.find((h: any) => h.id === mi.value.setup) : null) as any)
const setups = computed(() => (heist.value ? heistSetups(heist.value.id) : []))
const done = computed(() => store.isDone(mi.value.id))
const { toast } = useUi()
function finish() {
  store.toggle(mi.value.id, true)
  toast(trophy.value ? `Troféu: ${trophy.value.name}` : 'Missão concluída')
}
useHead(() => ({ title: mi.value ? `${mi.value.name} · Leonida` : 'Leonida' }))
</script>

<template>
  <article v-if="mi" :key="mi.id" class="mission">
    <header class="mhero">
      <div class="mhero-map" aria-hidden="true"><img src="/tiles/leonida/overview.webp" alt="" :style="loc ? { objectPosition: `${loc.coordinates.u * 100}% ${loc.coordinates.v * 100}%` } : {}"></div>
      <div class="hero-veil" />
      <NuxtLink to="/guia" class="ibtn glass back" aria-label="Voltar para o guia"><AppIcon name="back" /></NuxtLink>
      <div class="mhero-copy">
        <p class="kicker">Capítulo {{ mi.ch }} · {{ chap.name }} · missão {{ mi.n }}</p>
        <h1 class="display">{{ mi.name }}</h1>
        <div class="mhero-tags"><Duo :chars="mi.chars" /><span v-if="mi.heist" class="tag gold">Golpe</span><span v-if="mi.setup" class="tag">Preparação</span><span v-if="mi.pnr" class="tag warn">Ponto sem volta</span><span v-if="mi.opt" class="tag muted">Opcional</span></div>
      </div>
    </header>
    <div class="wrap mbody">
      <p class="lede">{{ mi.desc }}</p>
      <Note v-if="mi.pnr" icon="flag" tone="flamingo" title="Ponto sem volta" text="Depois desta missão o capítulo avança. Termine o que quiser fazer antes." />
      <dl class="facts">
        <div><dt>Protagonista</dt><dd>{{ mi.chars.map((c: string) => CHAR_NAME[c]).join(' e ') }}</dd></div>
        <div v-if="loc"><dt>Local</dt><dd>{{ loc.name }} <NuxtLink class="link" :to="`/mapa?p=${mi.id}`">ver no mapa <AppIcon name="chevron" /></NuxtLink></dd></div>
        <div v-if="heist"><dt>Golpe</dt><dd><NuxtLink class="link" :to="`/missao/${heist.id}`">{{ heist.name }}</NuxtLink></dd></div>
      </dl>
      <section v-if="setups.length" class="block">
        <div class="block-head"><h2 class="display xs">Preparação do golpe</h2><span class="mono small">{{ setups.filter((s: any) => store.isDone(s.id)).length }}/{{ setups.length }}</span></div>
        <ol class="mlist compact">
          <li v-for="s in setups" :key="s.id" class="mrow" :class="{ done: store.isDone(s.id) }"><CheckBtn :id="s.id" /><NuxtLink :to="`/missao/${s.id}`" class="mrow-main"><b>{{ s.name }}</b><small>{{ s.desc }}</small></NuxtLink></li>
        </ol>
      </section>

      <Transition name="fade" mode="out-in">
        <div v-if="done" key="d" class="finish done">
          <span class="finish-badge"><AppIcon name="check" /></span>
          <div><b class="display xs">Missão concluída</b><small class="mono">{{ storyDone() }}/{{ MAIN.length }} da história</small></div>
          <button class="link" @click="store.toggle(mi.id, false)">Desfazer</button>
        </div>
        <button v-else key="p" class="finish-btn" @click="finish"><AppIcon name="check" /> Terminei esta missão</button>
      </Transition>

      <NuxtLink v-if="trophy" to="/trofeus" class="trophy-link" :class="`tier-${trophy.tier}`">
        <AppIcon name="trophy" /><span><small class="kicker">Troféu da missão</small><b>{{ trophy.name }}</b><small>{{ trophyDone(trophy) ? 'Obtido com esta missão' : 'Marcado sozinho ao concluir' }}</small></span>
        <CheckBtn :id="trophy.id" readonly :on="trophyDone(trophy)" label="Troféu" />
      </NuxtLink>

      <nav class="pager">
        <NuxtLink v-if="prev" :to="`/missao/${prev.id}`" class="pager-btn"><AppIcon name="back" /><span><small>Anterior</small><b>{{ prev.name }}</b></span></NuxtLink><span v-else />
        <NuxtLink v-if="nxt" :to="`/missao/${nxt.id}`" class="pager-btn right"><span><small>Próxima</small><b>{{ nxt.name }}</b></span><AppIcon name="chevron" /></NuxtLink>
      </nav>
      <p class="source">Ordem e resumos: gtabase.com, gta6-life.com e ldshop.gg.</p>
    </div>
  </article>
</template>
