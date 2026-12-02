<script setup lang="ts">
// Foto em public/personagens/<arquivo>.webp; sem ela, monograma.
import { ref, computed } from 'vue'
const props = defineProps<{ id: string; name: string }>()
const FILE: Record<string, string> = { J: 'jason', L: 'lucia', cal: 'cal', brian: 'brian', dreq: 'dreq', raul: 'raul', boobie: 'boobie', mia: 'mia', moses: 'moses', kenton: 'kenton', abe: 'abe', vicki: 'vicki' }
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
