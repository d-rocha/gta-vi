<script setup lang="ts">
import { computed } from 'vue'
const { $pwa } = useNuxtApp() as any
const isIOS = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
const standalone = typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone)
const canPrompt = computed(() => !!$pwa?.showInstallPrompt)
const show = computed(() => !standalone && (canPrompt.value || isIOS))
</script>

<template>
  <div v-if="show" class="install">
    <AppIcon name="install" />
    <div><b>Leve Leonida no bolso</b><p>{{ isIOS && !canPrompt ? 'No Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".' : 'Instale o app: abre em tela cheia e funciona offline.' }}</p></div>
    <button v-if="canPrompt" class="btn" @click="$pwa.install()">Instalar</button>
  </div>
</template>
