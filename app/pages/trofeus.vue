<script setup lang="ts">
import { computed, ref } from 'vue'
const cat = ref('todos')
const q = ref('')
const hide = computed({ get: () => store.state.prefs.hideDone, set: (v: boolean) => store.setPref('hideDone', v) })
const showHidden = ref(false)
const list = TROPHIES.filter((t: any) => t.tier !== 'platinum')
const plat = TROPHIES.find((t: any) => t.tier === 'platinum') as any
const got = computed(() => list.filter(trophyDone).length)
const tier = (t: string) => `${list.filter((x: any) => x.tier === t && trophyDone(x)).length}/${list.filter((x: any) => x.tier === t).length}`
const groups = computed(() => Object.keys(TROPHY_CATS).filter((c) => cat.value === 'todos' || c === cat.value).map((c) => ({
  c, items: list.filter((t: any) => t.cat === c && (!q.value || norm(t.name + t.desc).includes(norm(q.value))) && (!hide.value || !trophyDone(t)))
})).filter((g) => g.items.length))
const ref_ = (t: any) => t.mission ? `/missao/${t.mission}` : t.chapter ? '/guia' : t.collect ? '/colecionaveis' : t.link
useHead({ title: 'Troféus · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="PS5 · Xbox Series" title="Troféus" sub="Os de história e de coleção se marcam sozinhos conforme você avança. Os outros, é só tocar." />
    <div class="plat">
      <AppIcon name="trophy" />
      <div><small class="kicker">Rumo à platina</small><b class="display xs">{{ plat.name }}</b></div>
      <span class="mono big">{{ got }}<small>/{{ list.length }}</small></span>
    </div>
    <SunsetBar :done="got" :total="list.length" />
    <div class="tiers mono"><span class="tier-gold">● ouro {{ tier('gold') }}</span><span class="tier-silver">● prata {{ tier('silver') }}</span><span class="tier-bronze">● bronze {{ tier('bronze') }}</span></div>
    <div class="tools">
      <Search v-model="q" placeholder="Buscar troféu…" />
      <div class="chips">
        <button class="chip" :class="{ on: cat === 'todos' }" @click="cat = 'todos'">Todos</button>
        <button v-for="(l, k) in TROPHY_CATS" :key="k" class="chip" :class="{ on: cat === k }" @click="cat = String(k)">{{ l }}</button>
        <Toggle v-model="hide" label="Ocultar obtidos" />
        <Toggle v-model="showHidden" label="Revelar ocultos" />
      </div>
    </div>
    <section v-for="g in groups" :key="g.c" class="block">
      <div class="block-head"><h2 class="display xs">{{ (TROPHY_CATS as any)[g.c] }}</h2></div>
      <TransitionGroup tag="ul" name="list" class="tlist">
        <li v-for="t in g.items" :key="t.id" class="trow" :class="[`tier-${t.tier}`, { done: trophyDone(t) }]">
          <CheckBtn v-if="trophyAuto(t)" :id="t.id" readonly :on="true" label="Obtido pelo progresso" />
          <CheckBtn v-else :id="t.id" label="Obtido" />
          <div class="trow-main">
            <b>{{ t.hidden && !showHidden && !trophyDone(t) ? 'Troféu oculto' : t.name }}</b>
            <small>{{ t.hidden && !showHidden && !trophyDone(t) ? 'Toque em "Revelar ocultos" para ver.' : t.desc }}</small>
            <NuxtLink v-if="ref_(t) && !(t.hidden && !showHidden)" :to="ref_(t)" class="link small">Ver no guia <AppIcon name="chevron" /></NuxtLink>
          </div>
          <span class="tier-dot" :title="(TIER_LABEL as any)[t.tier]">{{ (TIER_LABEL as any)[t.tier] }}</span>
        </li>
      </TransitionGroup>
    </section>
    <p class="source">Lista: gta6-life.com e gtabase.com. Usar códigos desativa os troféus até sair do jogo.</p>
  </div>
</template>
