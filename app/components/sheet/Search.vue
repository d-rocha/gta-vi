<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
const q = ref('')
const input = ref<HTMLInputElement>()
onMounted(() => setTimeout(() => input.value?.focus(), 80))
const index = [
  ...MISSIONS.map((m: any) => ({ t: m.name, s: `Missão ${m.n} · Capítulo ${m.ch}`, to: `/missao/${m.id}` })),
  ...SIDE_STORIES.map((x: any) => ({ t: x.name, s: `Estranhos & extras · ${x.who}`, to: '/estranhos' })),
  ...TROPHIES.map((t: any) => ({ t: t.name, s: `Troféu ${(TIER_LABEL as any)[t.tier]} · ${t.desc}`, to: t.mission ? `/missao/${t.mission}` : '/trofeus' })),
  ...CHEATS.map((c: any) => ({ t: c.name, s: `Código · ${c.cat}`, to: '/codigos' })),
  ...SECRET_LIST.map((x) => ({ t: x.name, s: `Segredo · ${x.group}`, to: '/segredos' })),
  ...(LOCATIONS as any[]).map((l) => ({ t: l.name, s: `Local no mapa · ${(LOC_CATS as any)[l.category]?.label || ''}`, to: `/mapa?p=loc:${l.id}` })),
  ...COMPLETION.flatMap((g: any) => g.items).map((i: any) => ({ t: i.name, s: 'Checklist 100%', to: '/progresso' })),
  ...CHARACTERS.map((c: any) => ({ t: c.name, s: c.role, char: c.id }))
]
const results = computed(() => {
  const v = norm(q.value.trim())
  if (v.length < 2) return []
  return index.filter((x: any) => norm(`${x.t} ${x.s}`).includes(v)).slice(0, 30)
})
const { openSheet, closeSheet } = useUi()
function go(x: any) {
  if (x.char) return openSheet('character', x.char)
  closeSheet()
  navigateTo(x.to)
}
</script>

<template>
  <div>
    <p class="kicker">Buscar no guia</p>
    <label class="searchbox big"><AppIcon name="search" /><input ref="input" v-model="q" type="search" placeholder="Missão, local, troféu, código…" autocomplete="off" aria-label="Buscar no guia"></label>
    <ul class="results">
      <li v-for="(x, i) in results" :key="i"><button @click="go(x)"><b>{{ x.t }}</b><small>{{ x.s }}</small></button></li>
      <li v-if="q.trim().length >= 2 && !results.length" class="empty">Nada encontrado para "{{ q }}".</li>
    </ul>
  </div>
</template>
