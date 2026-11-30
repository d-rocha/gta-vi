<script setup lang="ts">
import { P } from '~/utils/icons.js'
defineProps<{ name: string }>()
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="(P as any)[name] || ''" />
</template>
