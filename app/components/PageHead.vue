<script setup lang="ts">
defineProps<{ kicker?: string; title: string; sub?: string }>()
</script>

<template>
  <header class="phead">
    <p v-if="kicker" class="kicker">{{ kicker }}</p>
    <h1 class="display">{{ title }}</h1>
    <p v-if="sub" class="lede">{{ sub }}</p>
    <slot />
  </header>
</template>
