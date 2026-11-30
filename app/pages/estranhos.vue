<script setup lang="ts">
useHead({ title: 'Estranhos & extras · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Missões secundárias" title="Estranhos & extras" sub="Linhas de missões com personagens de Leonida. Kirk, Kyle, Yago e Pete contam para o troféu Strangers & Freaks." />
    <SunsetBar :done="sideDone()" :total="SIDE_STORIES.length" />
    <div class="cards">
      <article v-for="s in SIDE_STORIES" :key="s.id" class="xcard" :class="{ done: store.isDone(`side:${s.id}`) }">
        <header><Duo :chars="s.chars" /><CheckBtn :id="`side:${s.id}`" /></header>
        <b class="display xs">{{ s.name }}</b>
        <small class="kicker">{{ s.who }} · {{ s.where }}</small>
        <p>{{ s.desc }}</p>
        <NuxtLink v-if="s.loc" :to="`/mapa?p=side:${s.id}`" class="link small"><AppIcon name="pin" /> Ver no mapa</NuxtLink>
      </article>
    </div>
    <p class="source">Fontes: gta6-life.com (missões secundárias, via IGN) e gtabase.com.</p>
  </div>
</template>
