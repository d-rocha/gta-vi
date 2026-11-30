<script setup lang="ts">
// Indicador de protagonista: J (Jason) / L (Lucia)
defineProps<{ chars?: string[] }>()
</script>

<template>
  <span class="duo">
    <span v-for="c in chars || []" :key="c" class="duo-c" :class="`duo-${c}`" :title="CHAR_NAME[c]">{{ c }}</span>
  </span>
</template>
