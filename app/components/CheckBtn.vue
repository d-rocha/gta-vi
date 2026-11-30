<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<{ id: string; label?: string; big?: boolean; readonly?: boolean; on?: boolean }>(), { label: 'Concluída' })
const done = computed(() => (props.readonly ? !!props.on : store.isDone(props.id)))
function click(e: Event) {
  e.preventDefault()
  e.stopPropagation()
  if (props.readonly) return
  const v = store.toggle(props.id)
  if (v && navigator.vibrate) navigator.vibrate(10)
}
</script>

<template>
  <button type="button" class="check" :class="{ on: done, big, ro: readonly }" :aria-pressed="done" :aria-label="label" @click="click">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
  </button>
</template>
