<script setup lang="ts">
useHead({ title: 'Colecionáveis · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Coleções" title="Colecionáveis" sub="Conte o que já encontrou. Os números alimentam o checklist de 100% e os troféus de coleção." />
    <div class="cards">
      <article v-for="c in COLLECTIBLES" :key="c.id" class="ccard" :style="{ '--c': c.color }" :class="{ done: cpCount(c.id) >= cpItem(c.id).need }">
        <header><span class="ccard-dot" /><span class="mono small">meta 100%: {{ cpItem(c.id).need }}</span></header>
        <b class="display xs">{{ c.name }}</b>
        <small class="kicker">{{ c.total }} {{ c.unit }}</small>
        <p>{{ c.tip }}</p>
        <Counter :id="`cp:${c.id}`" :max="cpItem(c.id).total" />
        <SunsetBar :done="cpCount(c.id)" :total="cpItem(c.id).need" thin />
      </article>
    </div>
    <section class="block">
      <div class="block-head"><h2 class="display xs">No mapa de referência</h2></div>
      <p class="lede small">O mapa interativo do gta6-life soma 4.294 locais em 17 categorias:</p>
      <ul class="pills static">
        <li v-for="[n, c] in WORLD_CATEGORIES" :key="n"><span>{{ n }}</span><b class="mono">{{ c }}</b></li>
      </ul>
    </section>
    <p class="source">Fontes: gta6-life.com (guia de colecionáveis e checklist de 100%).</p>
  </div>
</template>
