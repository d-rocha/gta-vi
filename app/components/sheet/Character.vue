<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ id: string }>()
const c = computed(() => CHARACTERS.find((x: any) => x.id === props.id) as any)
const count = computed(() => MISSIONS.filter((m: any) => m.chars.includes(props.id)).length)
</script>

<template>
  <div v-if="c" class="charsheet" :style="{ '--c': c.color }">
    <Portrait :id="c.id" :name="c.name" />
    <p class="kicker">{{ c.role }}</p>
    <h2 class="display sm">{{ c.name }}</h2>
    <p class="lede">{{ c.bio }}</p>
    <p v-if="c.id.length === 1" class="mono small">{{ count }} missões jogáveis</p>
  </div>
</template>
