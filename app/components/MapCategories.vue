<script setup lang="ts">
// Grade de categorias do mapa: toque isola a categoria; os toques seguintes somam outras.
import { computed } from 'vue'
import { P } from '~/utils/icons.js'
const props = defineProps<{ active: Set<string>; points: any[] }>()
const emit = defineEmits<{ toggle: [cat: string]; all: [] }>()
const hideFound = computed({ get: () => store.state.prefs.mapHideFound, set: (v: boolean) => store.setPref('mapHideFound', v) })
const atlas = computed({ get: () => store.state.prefs.mapStyle === 'atlas', set: (v: boolean) => store.setPref('mapStyle', v ? 'atlas' : 'jogo') })
const count = (c: string) => {
  const list = props.points.filter((p) => p.cat === c)
  return { done: list.filter(pointDone).length, total: list.length }
}
const groups = computed(() => CAT_GROUPS.map((g) => ({ g, cats: Object.keys(LOC_CATS).filter((c) => LOC_CATS[c].group === g) })))
</script>

<template>
  <div class="mcats">
    <div class="mcats-head">
      <div><h2 class="display xs">Categorias</h2><p>Toque numa categoria para ver só ela; toque em outras para somar.</p></div>
      <button class="chip on" @click="emit('all')">Mostrar tudo</button>
    </div>
    <section v-for="x in groups" :key="x.g">
      <p class="kicker">{{ x.g }}</p>
      <div class="mcats-grid">
        <button v-for="c in x.cats" :key="c" class="mcat" :class="{ on: active.has(c), empty: !count(c).total }" :style="{ '--c': LOC_CATS[c].color }" :aria-pressed="active.has(c)" @click="emit('toggle', c)">
          <span class="mcat-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" v-html="(P as any)[LOC_CATS[c].glyph]" /></span>
          <b>{{ LOC_CATS[c].label }}</b>
          <small class="mono">{{ count(c).done }}/{{ count(c).total }}</small>
        </button>
      </div>
    </section>
    <Toggle v-model="hideFound" label="Ocultar encontrados" />
    <Toggle v-model="atlas" label="Mapa ilustrado (com nomes impressos)" />
  </div>
</template>
