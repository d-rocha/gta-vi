<script setup lang="ts">
// Faixa de pôr do sol: a assinatura visual do app, usada como barra de progresso.
defineProps<{ done: number; total: number; thin?: boolean }>()
</script>

<template>
  <div class="sunset" :class="{ thin }" role="progressbar" aria-valuemin="0" :aria-valuemax="total" :aria-valuenow="done">
    <span :style="{ transform: `scaleX(${total ? Math.min(1, done / total) : 0})` }" />
  </div>
</template>
