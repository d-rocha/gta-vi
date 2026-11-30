<script setup lang="ts">
defineProps<{ label: string }>()
const v = defineModel<boolean>({ default: false })
</script>

<template>
  <label class="toggle"><input v-model="v" type="checkbox"><span class="track" /><span>{{ label }}</span></label>
</template>
