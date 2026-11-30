<script setup lang="ts">
withDefaults(defineProps<{ icon?: string; title: string; text?: string; tone?: string }>(), { icon: 'bulb', tone: 'mango' })
</script>

<template>
  <aside class="note" :class="`note-${tone}`"><AppIcon :name="icon" /><div><b>{{ title }}</b><p v-if="text">{{ text }}</p><slot /></div></aside>
</template>
