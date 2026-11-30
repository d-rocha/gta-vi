<script setup lang="ts">
const { openSheet } = useUi()
useHead({ title: 'Mundo · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="O estado de Leonida" title="Mundo & curiosidades" sub="Inspirado na Flórida: cinco condados, seis destinos oficiais e a maior metrópole da série." />
    <section class="block">
      <div class="block-head"><h2 class="display xs">Destinos</h2></div>
      <div class="cards">
        <NuxtLink v-for="r in REGIONS" :key="r.id" :to="`/mapa?p=loc:${r.id}`" class="xcard link-card"><b class="display xs">{{ r.name }}</b><p>{{ r.desc }}</p><span class="link small"><AppIcon name="pin" /> Ver no mapa</span></NuxtLink>
      </div>
      <p class="lede small">Condados: {{ COUNTIES.join(' · ') }}.</p>
    </section>
    <section class="block">
      <div class="block-head"><h2 class="display xs">Personagens</h2></div>
      <div class="people">
        <button v-for="c in CHARACTERS" :key="c.id" class="person" :style="{ '--c': c.color }" @click="openSheet('character', c.id)"><Portrait :id="c.id" :name="c.name" /><span><b>{{ c.name }}</b><small>{{ c.role }}</small></span></button>
      </div>
    </section>
    <section class="block">
      <div class="block-head"><h2 class="display xs">Ficha técnica</h2></div>
      <dl class="facts">
        <div v-for="[k, v] in FACTS" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
      </dl>
    </section>
    <section class="block">
      <div class="block-head"><h2 class="display xs">Edições</h2></div>
      <div class="cards">
        <article v-for="e in EDITIONS" :key="e.name" class="xcard"><small class="kicker">{{ e.price }}</small><b class="display xs">{{ e.name }}</b><p>{{ e.desc }}</p></article>
      </div>
    </section>
    <section class="block">
      <div class="block-head"><h2 class="display xs">Dicas de campo</h2></div>
      <ul class="tips"><li v-for="t in TIPS" :key="t">{{ t }}</li></ul>
    </section>
    <p class="source">Fontes: gta6-life.com, gtabase.com e leonidaverse.com. Guia de fãs, sem afiliação com a Rockstar Games ou a Take-Two.</p>
  </div>
</template>
