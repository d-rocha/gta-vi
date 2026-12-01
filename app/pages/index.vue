<script setup lang="ts">
import { computed } from 'vue'
const next = computed(() => nextMission() as any)
const S = computed(() => sections())
const tip = TIPS[new Date().getDate() % TIPS.length]
const { openSheet } = useUi()
const pct100 = computed(() => completionPct())
const story = computed(() => pct(storyDone(), MAIN.length))
const trophies = computed(() => TROPHIES.filter(trophyDone).length)
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-map" aria-hidden="true"><img src="/tiles/leonida/overview.webp" alt=""></div>
      <div class="hero-veil" />
      <div class="hero-copy">
        <p class="kicker">Guia de campo · GTA VI</p>
        <h1 class="hero-title">Leonida</h1>
        <p class="hero-sub">Do pântano de Grassrivers às luzes de Vice City: missões, mapa, troféus e cada segredo do estado, num só lugar. Seu progresso fica salvo no aparelho.</p>
      </div>
    </section>

    <div class="wrap">
      <NuxtLink v-if="next" class="resume" :to="`/missao/${next.id}`">
        <div class="resume-top"><span class="kicker">Continue de onde parou</span><span class="mono small">Capítulo {{ next.ch }} · missão {{ next.n }}</span></div>
        <h2 class="display sm">{{ next.name }}</h2>
        <p>{{ next.desc }}</p>
        <div class="resume-foot"><Duo :chars="next.chars" /><span class="go">Abrir missão <AppIcon name="chevron" /></span></div>
      </NuxtLink>
      <div v-else class="resume done"><span class="kicker">História concluída</span><h2 class="display sm">Leonida é sua.</h2><p>Agora é hora dos 100%.</p></div>

      <div class="stats">
        <NuxtLink to="/guia" class="stat"><span class="mono">{{ story }}%</span><small>história</small></NuxtLink>
        <NuxtLink to="/progresso" class="stat"><span class="mono">{{ pct100 }}%</span><small>conclusão</small></NuxtLink>
        <NuxtLink to="/trofeus" class="stat"><span class="mono">{{ trophies }}/{{ TROPHIES.length }}</span><small>troféus</small></NuxtLink>
      </div>
      <SunsetBar :done="pct100" :total="100" />

      <section class="block">
        <div class="block-head"><h2 class="display xs">Explore</h2></div>
        <div class="hub">
          <NuxtLink to="/mapa" class="hub-card hub-map"><AppIcon name="map" /><b>Mapa de Leonida</b><small>Mais de 5 mil pontos · zoom até as ruas</small></NuxtLink>
          <NuxtLink to="/guia" class="hub-card"><AppIcon name="target" /><b>Missões</b><small>{{ MISSIONS.length }} em {{ CHAPTERS.length }} capítulos</small></NuxtLink>
          <NuxtLink to="/colecionaveis" class="hub-card"><AppIcon name="gem" /><b>Colecionáveis</b><small>Cartas, WAiNK, flamingos…</small></NuxtLink>
          <NuxtLink to="/segredos" class="hub-card"><AppIcon name="eye" /><b>Segredos</b><small>{{ SECRET_LIST.length }} mistérios e easter eggs</small></NuxtLink>
          <NuxtLink to="/veiculos" class="hub-card"><AppIcon name="car" /><b>Veículos</b><small>Carros, motos, barcos e aviões</small></NuxtLink>
          <NuxtLink to="/codigos" class="hub-card"><AppIcon name="pad" /><b>Códigos</b><small>{{ CHEATS.length }} truques</small></NuxtLink>
          <NuxtLink to="/estranhos" class="hub-card"><AppIcon name="users" /><b>Estranhos & extras</b><small>{{ SIDE_STORIES.length }} linhas de missões</small></NuxtLink>
        </div>
      </section>

      <section class="block">
        <div class="block-head"><h2 class="display xs">A dupla</h2></div>
        <div class="duo-cards">
          <button v-for="c in CHARACTERS.slice(0, 2)" :key="c.id" class="duo-card" :style="{ '--c': c.color }" @click="openSheet('character', c.id)">
            <Portrait :id="c.id" :name="c.name" />
            <span><b>{{ c.name }}</b><small>{{ c.bio }}</small></span>
          </button>
        </div>
      </section>

      <section class="block">
        <div class="block-head"><h2 class="display xs">Seis destinos</h2><NuxtLink to="/mundo" class="more">Mundo <AppIcon name="chevron" /></NuxtLink></div>
        <div class="regions">
          <NuxtLink v-for="r in REGIONS" :key="r.id" :to="`/mapa?p=loc:${r.id}`" class="region"><b>{{ r.name }}</b><small>{{ r.desc }}</small></NuxtLink>
        </div>
      </section>

      <Note title="Dica de campo" :text="tip" />
      <InstallCard />
    </div>
  </div>
</template>
