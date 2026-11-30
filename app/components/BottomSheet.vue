<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && props.open) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="sheet-root" :class="{ open }">
    <div class="sheet-backdrop" @click="emit('close')" />
    <div class="sheet-panel" role="dialog" aria-modal="true" tabindex="-1">
      <div class="sheet-grip" />
      <button class="icon-btn sheet-x" aria-label="Fechar" @click="emit('close')"><AppIcon name="x" /></button>
      <slot v-if="open" />
    </div>
  </div>
</template>
