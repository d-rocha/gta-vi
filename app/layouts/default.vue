<script setup lang="ts">
import { computed, watch } from 'vue'
const route = useRoute()
const { ui, closeSheet, openSheet } = useUi()
const theme = useTheme()
const TABS = [
  { tab: 'inicio', to: '/', icon: 'home', label: 'Início' },
  { tab: 'guia', to: '/guia', icon: 'target', label: 'Guia' },
  { tab: 'mapa', to: '/mapa', icon: 'map', label: 'Mapa' },
  { tab: 'trofeus', to: '/trofeus', icon: 'trophy', label: 'Troféus' },
  { tab: 'veiculos', to: '/veiculos', icon: 'car', label: 'Veículos' },
  { tab: 'mais', to: '/mais', icon: 'grid', label: 'Mais' }
]
const seg = computed(() => route.path.split('/')[1] || 'inicio')
const tab = computed(() => (['guia', 'missao', 'capitulo'].includes(seg.value) ? 'guia' : ['', 'inicio'].includes(seg.value) ? 'inicio' : ['mapa', 'trofeus', 'veiculos'].includes(seg.value) ? seg.value : 'mais'))
useHead({
  htmlAttrs: { 'data-theme': computed(() => (theme.isDark.value ? 'dark' : 'light')) },
  bodyAttrs: { 'data-route': seg },
  meta: [{ name: 'theme-color', content: computed(() => (theme.isDark.value ? '#140d2b' : '#fbf3e8')) }]
})
watch(() => route.fullPath, () => closeSheet())
watch(() => ui.sheet.open, (o) => document.body.classList.toggle('lock', o))
</script>

<template>
  <div class="shell">
    <a class="skip" href="#main">Pular para o conteúdo</a>
    <aside class="rail" aria-label="Navegação principal">
      <NuxtLink to="/" class="rail-brand" aria-label="Leonida, início"><span class="mark">VI</span></NuxtLink>
      <nav>
        <NuxtLink v-for="t in TABS" :key="t.tab" :to="t.to" :class="{ on: tab === t.tab }" :aria-current="tab === t.tab ? 'page' : undefined"><AppIcon :name="t.icon" /><span>{{ t.label }}</span></NuxtLink>
      </nav>
      <div class="rail-foot">
        <button class="ibtn" aria-label="Buscar" @click="openSheet('search')"><AppIcon name="search" /></button>
        <button class="ibtn" aria-label="Alternar tema" @click="theme.toggle()"><AppIcon :name="theme.isDark.value ? 'sun' : 'moon'" /></button>
      </div>
    </aside>

    <header class="topbar">
      <NuxtLink to="/" class="brand" aria-label="Leonida, início"><span class="mark">VI</span><span class="brand-t">Leonida<small>guia de campo</small></span></NuxtLink>
      <button class="ibtn" aria-label="Buscar" @click="openSheet('search')"><AppIcon name="search" /></button>
      <button class="ibtn" aria-label="Alternar tema" @click="theme.toggle()"><AppIcon :name="theme.isDark.value ? 'sun' : 'moon'" /></button>
    </header>

    <main id="main" tabindex="-1"><slot /></main>

    <nav class="tabs" aria-label="Navegação">
      <NuxtLink v-for="t in TABS" :key="t.tab" :to="t.to" :class="{ on: tab === t.tab }" :aria-current="tab === t.tab ? 'page' : undefined"><AppIcon :name="t.icon" /><span>{{ t.label }}</span></NuxtLink>
    </nav>

    <BottomSheet :open="ui.sheet.open" @close="closeSheet">
      <SheetSearch v-if="ui.sheet.kind === 'search'" />
      <SheetCharacter v-else-if="ui.sheet.kind === 'character'" :id="ui.sheet.payload" />
    </BottomSheet>
    <div class="toast" :class="{ show: ui.toast.show }" role="status" aria-live="polite">{{ ui.toast.msg }}</div>
  </div>
</template>
