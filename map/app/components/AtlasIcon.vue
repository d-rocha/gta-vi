<script setup lang="ts">
defineProps<{ name: string }>();
const paths: Record<string, string> = {
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16",
  search: "M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  filter: "M3 6h18M6 12h12M9 18h6",
  panel: "M3 4h18v16H3z M9 4v16",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  reset: "M4 11a8 8 0 1 1 2 7 M4 5v6h6",
  settings: "M3 7h8m4 0h6M3 17h3m4 0h11 M11 4v6m-5 4v6",
  fullscreen: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  pin: "M12 21s7-7.3 7-12a7 7 0 1 0-14 0c0 4.7 7 12 7 12z M14 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  check: "M4 12l5 5L20 6",
  close: "M5 5l14 14M19 5L5 19",
  layers: "M2 8l10-5 10 5-10 5z M3 12l9 5 9-5M3 16l9 5 9-5",
  arrow: "M7 17L18 6M8 6h10v10",
  list: "M7 6h14M7 12h14M7 18h14M3 6h.1M3 12h.1M3 18h.1",
  compass: "M12 2l6 17-6-4-6 4z",
  chevron: "M9 5l7 7-7 7",
  film: "M3 5h18v14H3z M6 5v14m12-14v14",
};
</script>
<template>
  <svg
    class="icon"
    viewBox="0 0 24 24"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="paths[name]" />
  </svg>
</template>
