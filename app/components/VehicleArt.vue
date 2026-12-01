<script setup lang="ts">
// Ilustração própria (silhueta lateral) por tipo de veículo; a cor vem da classe.
// Se houver foto em /veiculos/<modelo>.webp (lista em /veiculos/index.json), mostra a foto.
import { computed, ref } from 'vue'
const props = defineProps<{ v: { id: string; t: string; c: string; n: string }; photo?: boolean }>()
const failed = ref(false)

const kind = computed(() => {
  const { t, c } = props.v
  if (t === 'motos') return 'moto'
  if (t === 'bicicletas') return 'bike'
  if (t === 'avioes') return 'plane'
  if (t === 'helicopteros') return 'heli'
  if (t === 'barcos') return 'boat'
  if (t === 'outros') return c === 'Trens' ? 'train' : 'trailer'
  if (['Superesportivos', 'Hiperesportivos', 'Esportivos', 'Elétricos'].includes(c)) return 'sport'
  if (['Muscle', 'Cupês', 'Esportivos clássicos', 'Clássicos', 'Conversíveis', 'Customizados'].includes(c)) return 'coupe'
  if (['SUVs', 'Off-road', 'Picapes', 'Militares'].includes(c)) return 'suv'
  if (['Vans', 'Caminhões', 'Utilitários', 'Industriais', 'Ônibus'].includes(c)) return 'van'
  return 'sedan'
})
const COLOR: Record<string, string> = {
  Superesportivos: '#ff3d8b', Hiperesportivos: '#ff6a5c', Esportivos: '#ffb547', 'Esportivos clássicos': '#e9c46a', Muscle: '#d6336c',
  Cupês: '#c7a4ff', Sedãs: '#5cc8ff', Compactos: '#2ed3c6', SUVs: '#7bd389', 'Off-road': '#c9a66b', Picapes: '#e07a5f', Vans: '#a3a8c3',
  Caminhões: '#8d99ae', Utilitários: '#f4a259', Industriais: '#f2c14e', Ônibus: '#f6bd60', 'Polícia & emergência': '#4361ee', Militares: '#6b8f71',
  Clássicos: '#d4a373', Conversíveis: '#ff8fab', Luxo: '#b8a1ff', Elétricos: '#64dfdf', Customizados: '#f15bb5', 'Carrinhos de golfe': '#90be6d',
  'Edições especiais': '#ff70a6', Motos: '#ef476f', Quadriciclos: '#f78c6b', Bicicletas: '#06d6a0', Aviões: '#4cc9f0', Helicópteros: '#4895ef',
  Barcos: '#2ed3c6', Reboques: '#adb5bd', Trens: '#868e96', Drones: '#9d4edd'
}
const color = computed(() => COLOR[props.v.c] || '#a3a8c3')

// cada forma: corpo (preenchido com a cor), vidros, detalhes em traço e rodas [x, y, r]
const SHAPES: Record<string, { body: string; glass?: string; line?: string; wheels?: number[][]; hollow?: boolean }> = {
  sport: { body: 'M18 70 L24 60 Q56 46 90 41 L122 39 Q152 41 172 53 L184 63 L185 70 Z', glass: 'M70 47 Q90 40 112 40 L130 42 Q118 48 106 51 L72 52 Z', line: 'M40 62 L176 62', wheels: [[52, 71, 12], [152, 71, 12]] },
  coupe: { body: 'M15 70 L17 58 Q40 52 62 50 L80 38 L122 38 L140 50 Q170 52 183 58 L185 70 Z', glass: 'M85 42 L120 42 L132 50 L75 50 Z', line: 'M102 42 L102 50', wheels: [[50, 71, 13], [152, 71, 13]] },
  sedan: { body: 'M15 70 L17 57 Q36 52 56 50 L74 36 L128 36 L146 50 Q172 52 183 57 L185 70 Z', glass: 'M78 40 L126 40 L138 50 L68 50 Z', line: 'M102 40 L102 50 M60 58 L170 58', wheels: [[50, 71, 13], [152, 71, 13]] },
  suv: { body: 'M15 73 L15 50 L38 46 L58 27 L152 27 L170 46 L185 50 L185 73 Z', glass: 'M62 31 L100 31 L100 45 L48 45 Z M104 31 L148 31 L163 45 L104 45 Z', line: 'M15 58 L185 58', wheels: [[50, 73, 15], [150, 73, 15]] },
  van: { body: 'M12 73 L12 28 Q12 22 18 22 L150 22 L150 73 Z M150 38 L172 38 L187 56 L187 73 L150 73 Z', glass: 'M156 42 L170 42 L181 56 L156 56 Z', line: 'M30 30 L140 30', wheels: [[44, 73, 13], [160, 73, 13]] },
  moto: { body: 'M76 54 Q90 36 112 38 L134 44 L122 56 Z M60 60 L84 52 L100 62 L70 66 Z', line: 'M50 72 L82 52 L120 52 L150 72 M134 44 L148 28 L160 26 M108 62 L120 52', wheels: [[50, 72, 16], [150, 72, 16]], hollow: true },
  bike: { line: 'M48 70 L86 70 L118 44 L76 44 Z M86 70 L76 44 M118 44 L152 70 M118 44 L114 33 L126 31 M72 44 L68 37 L82 37', wheels: [[48, 70, 19], [152, 70, 19]], hollow: true },
  plane: { body: 'M10 57 Q18 46 40 46 L150 44 Q182 46 192 53 Q182 60 150 61 L40 61 Q18 61 10 57 Z M80 54 L122 54 L102 84 L86 84 Z M24 49 L14 25 L30 25 L46 47 Z', glass: 'M166 48 Q178 48 184 52 L166 53 Z', line: 'M60 52 L140 51' },
  heli: { body: 'M62 71 Q48 71 48 58 Q50 40 80 38 L120 38 Q136 40 138 56 L138 66 Q136 71 128 71 Z M136 52 L186 45 L186 52 L136 61 Z', glass: 'M58 57 Q60 45 80 43 L94 43 L94 57 Z', line: 'M26 33 L170 30 M96 33 L96 38 M56 82 L134 82 M70 71 L66 82 M118 71 L122 82', wheels: [[186, 44, 9]], hollow: true },
  boat: { body: 'M8 57 L192 53 L178 76 Q100 83 28 76 Z M78 53 L92 36 L140 36 L152 53 Z', glass: 'M96 40 L136 40 L144 51 L88 51 Z', line: 'M14 86 Q34 80 54 86 T94 86 T134 86 T174 86' },
  train: { body: 'M8 72 L8 32 Q8 24 16 24 L168 24 Q186 24 192 44 L192 72 Z', glass: 'M22 32 L44 32 L44 46 L22 46 Z M54 32 L76 32 L76 46 L54 46 Z M86 32 L108 32 L108 46 L86 46 Z M118 32 L140 32 L140 46 L118 46 Z M156 32 L176 32 L186 46 L156 46 Z', line: 'M8 60 L192 60', wheels: [[32, 76, 7], [52, 76, 7], [148, 76, 7], [168, 76, 7]] },
  trailer: { body: 'M14 24 L168 24 L168 68 L14 68 Z', line: 'M168 62 L190 62 M30 32 L152 32', wheels: [[118, 72, 10], [142, 72, 10]] }
}
const shape = computed(() => SHAPES[kind.value])
</script>

<template>
  <div class="vart" :style="{ '--vc': color }">
    <img v-if="photo && !failed" :src="`/veiculos/${v.id}.webp`" :alt="v.n" loading="lazy" @error="failed = true">
    <svg v-else viewBox="0 0 200 100" role="img" :aria-label="`Ilustração: ${v.n}`">
      <ellipse cx="100" cy="88" rx="84" ry="5" class="vart-shadow" />
      <path v-if="shape.body" :d="shape.body" class="vart-body" />
      <path v-if="shape.glass" :d="shape.glass" class="vart-glass" />
      <path v-if="shape.line" :d="shape.line" class="vart-line" />
      <g v-for="(w, i) in shape.wheels || []" :key="i">
        <circle :cx="w[0]" :cy="w[1]" :r="w[2]" :class="shape.hollow ? 'vart-tire-o' : 'vart-tire'" />
        <circle v-if="!shape.hollow" :cx="w[0]" :cy="w[1]" :r="w[2] * 0.45" class="vart-hub" />
      </g>
    </svg>
  </div>
</template>
