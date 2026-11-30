<script setup lang="ts">
import { CREDITS, CREDITS_NOTE } from '~/data/credits.js'
useHead({ title: 'Créditos e direitos · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Leonida" title="Créditos e direitos" />
    <p class="credits-note">{{ CREDITS_NOTE }}</p>
    <section v-for="g in CREDITS" :key="g.group" class="credits-group">
      <p class="kicker">{{ g.group }}</p>
      <article v-for="i in g.items" :key="i.name" class="credit">
        <h3><a v-if="i.url" :href="i.url" target="_blank" rel="noopener">{{ i.name }}</a><template v-else>{{ i.name }}</template></h3>
        <small>{{ i.by }}</small>
        <p><b>Uso:</b> {{ i.use }}</p>
        <p><b>Direitos:</b> {{ i.rights }}</p>
      </article>
    </section>
  </div>
</template>
