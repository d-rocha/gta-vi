<script setup lang="ts">
// Contador +/− salvo no aparelho
const props = defineProps<{ id: string; max: number }>()
const step = (d: number) => store.setCount(props.id, store.count(props.id) + d, props.max)
</script>

<template>
  <div class="counter">
    <button type="button" aria-label="Menos" @click="step(-1)"><AppIcon name="minus" /></button>
    <span class="mono"><b>{{ store.count(id) }}</b>/{{ max }}</span>
    <button type="button" aria-label="Mais" @click="step(1)"><AppIcon name="plus" /></button>
  </div>
</template>
