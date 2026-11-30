<script setup lang="ts">
withDefaults(defineProps<{ placeholder?: string }>(), { placeholder: 'Buscar…' })
const q = defineModel<string>({ default: '' })
</script>

<template>
  <label class="searchbox"><AppIcon name="search" /><input v-model="q" type="search" :placeholder="placeholder" autocomplete="off" :aria-label="placeholder"></label>
</template>
