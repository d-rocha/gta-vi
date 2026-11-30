<script setup lang="ts">
// Foto opcional em public/personagens/<jason|lucia>.webp; sem ela, monograma.
import { ref, computed } from 'vue'
const props = defineProps<{ id: string; name: string }>()
const FILE: Record<string, string> = { J: 'jason', L: 'lucia' }
const ok = ref(true)
const src = computed(() => (FILE[props.id] ? `/personagens/${FILE[props.id]}.webp` : ''))
const initials = computed(() => props.name.split(' ').map((w) => w[0]).slice(0, 2).join(''))
</script>

<template>
  <div class="portrait">
    <img v-if="src && ok" :src="src" :alt="name" @error="ok = false">
    <span v-else>{{ initials }}</span>
  </div>
</template>
