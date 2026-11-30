<script setup lang="ts">
import { computed, ref } from 'vue'
const q = ref('')
const who = computed({ get: () => store.state.prefs.charFilter, set: (v: string) => store.setPref('charFilter', v) })
const hide = computed({ get: () => store.state.prefs.hideDone, set: (v: boolean) => store.setPref('hideDone', v) })
const showSpoilers = computed({ get: () => !!store.state.counts['pref:spoil'], set: (v: boolean) => store.setCount('pref:spoil', v ? 1 : 0, 1) })
const chapters = computed(() => CHAPTERS.map((c: any) => {
  const all = chapterMissions(c.n)
  const list = all.filter((m: any) => (!q.value || norm(`${m.name} ${m.desc}`).includes(norm(q.value))) && (who.value === 'all' || m.chars.includes(who.value)) && (!hide.value || !store.isDone(m.id)))
  return { c, all, list, done: all.filter((m: any) => !m.opt && store.isDone(m.id)).length, main: all.filter((m: any) => !m.opt).length }
}))
const next = computed(() => nextMission() as any)
useHead({ title: 'Missões · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Guia" title="A história" :sub="`${MISSIONS.length} missões em ${CHAPTERS.length} capítulos, com os golpes e os pontos sem volta marcados.`" />
    <div class="tools">
      <Search v-model="q" placeholder="Buscar missão…" />
      <div class="chips">
        <button v-for="[v, l] in [['all', 'Todos'], ['J', 'Jason'], ['L', 'Lucia']]" :key="v" class="chip" :class="{ on: who === v }" @click="who = v">{{ l }}</button>
        <Toggle v-model="hide" label="Ocultar feitas" />
        <Toggle v-model="showSpoilers" label="Mostrar capítulos 4–5" />
      </div>
    </div>
    <NuxtLink v-if="next" class="resume slim" :to="`/missao/${next.id}`"><span class="kicker">Próxima</span><b>{{ next.name }}</b><AppIcon name="chevron" /></NuxtLink>

    <section v-for="x in chapters" :key="x.c.n" class="chapter">
      <header class="chapter-head">
        <span class="chapter-n mono">{{ String(x.c.n).padStart(2, '0') }}</span>
        <div><h2 class="display xs">{{ x.c.name }}</h2><p>{{ x.c.blurb }}</p></div>
        <span class="mono small">{{ x.done }}/{{ x.main }}</span>
      </header>
      <SunsetBar :done="x.done" :total="x.main" thin />
      <div v-if="x.c.spoiler && !showSpoilers" class="spoiler-gate">
        <p>Este capítulo tem spoilers.</p>
        <button class="btn ghost" @click="showSpoilers = true">Mostrar capítulos 4–5</button>
      </div>
      <TransitionGroup v-else tag="ol" name="list" class="mlist">
        <li v-for="mi in x.list" :key="mi.id" class="mrow" :class="{ done: store.isDone(mi.id) }">
          <CheckBtn :id="mi.id" />
          <NuxtLink :to="`/missao/${mi.id}`" class="mrow-main">
            <span class="mrow-top"><span class="mono n">{{ mi.n }}</span><Duo :chars="mi.chars" /><span v-if="mi.heist" class="tag gold">Golpe</span><span v-if="mi.setup" class="tag">Preparação</span><span v-if="mi.pnr" class="tag warn">Sem volta</span><span v-if="mi.opt" class="tag muted">Opcional</span></span>
            <b>{{ mi.name }}</b>
            <small>{{ mi.desc }}</small>
          </NuxtLink>
        </li>
      </TransitionGroup>
      <p v-if="!(x.c.spoiler && !showSpoilers) && !x.list.length" class="empty">Nenhuma missão com esses filtros.</p>
    </section>

    <section class="block">
      <div class="block-head"><h2 class="display xs">Os golpes</h2></div>
      <div class="heists">
        <NuxtLink v-for="h in HEISTS" :key="h.id" :to="`/missao/${h.id}`" class="heist" :class="{ done: store.isDone(h.id) }">
          <span class="kicker">Capítulo {{ h.ch }} · {{ h.place }}</span><b class="display xs">{{ h.name }}</b><p>{{ h.desc }}</p>
          <small class="mono">{{ heistSetups(h.id).filter((m: any) => store.isDone(m.id)).length }}/{{ heistSetups(h.id).length }} preparações</small>
        </NuxtLink>
      </div>
    </section>
    <Note icon="eye" title="Finais (spoiler)" tone="flamingo"><details><summary>Mostrar como os finais são decididos</summary><p>{{ ENDINGS_NOTE }}</p></details></Note>
  </div>
</template>
