<script setup lang="ts">
useHead({ title: 'Atividades · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="O que fazer" title="Atividades" sub="Para o troféu Master of None, experimente pesca, caça, golfe, estande de tiro, sinuca, basquete, fliperama, vença uma corrida e faça uma acrobacia." />
    <section v-for="g in ACTIVITIES" :key="g.group" class="block">
      <div class="block-head"><h2 class="display xs">{{ g.group }}</h2></div>
      <ul class="pills">
        <li v-for="it in g.items" :key="it"><label class="pillcheck"><CheckBtn :id="`act:${slug(it)}`" :label="it" /><span>{{ it }}</span></label></li>
      </ul>
    </section>
    <p class="source">Fontes: gtabase.com (atividades) e gta6-life.com.</p>
  </div>
</template>
