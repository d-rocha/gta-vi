<script setup lang="ts">
import { computed, ref } from 'vue'
const q = ref('')
const plat = computed({ get: () => (store.state.prefs.platform === 'xbox' ? 'xbox' : 'ps'), set: (v: any) => store.setPref('platform', v) })
const favOnly = ref(false)
const ARROW: Record<string, string> = { U: '↑', D: '↓', L: '←', R: '→' }
const cats = [...new Set(CHEATS.map((c: any) => c.cat))] as string[]
const list = computed(() => CHEATS.filter((c: any) => (!favOnly.value || store.isFav(c.id)) && (!q.value || norm(c.name + c.unlock).includes(norm(q.value)))))
useHead({ title: 'Códigos · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Truques" title="Códigos" :sub="CHEAT_NOTE" />
    <Note icon="pad" title="Como digitar">
      <p>Aperte <kbd>↑</kbd> no direcional para abrir o celular, segure <kbd>{{ plat === 'ps' ? 'L1 + R1' : 'LB + RB' }}</kbd> e digite a sequência. A sequência é a mesma no PS5 e no Xbox.</p>
      <div class="seg"><button :class="{ on: plat === 'ps' }" @click="plat = 'ps'">PlayStation</button><button :class="{ on: plat === 'xbox' }" @click="plat = 'xbox'">Xbox</button></div>
    </Note>
    <div class="tools"><Search v-model="q" placeholder="Buscar código…" /><div class="chips"><Toggle v-model="favOnly" label="Só favoritos" /></div></div>
    <template v-for="cat in cats" :key="cat">
      <section v-if="list.some((c: any) => c.cat === cat)" class="block">
        <div class="block-head"><h2 class="display xs">{{ cat }}</h2></div>
        <div class="cards">
          <article v-for="c in list.filter((x: any) => x.cat === cat)" :key="c.id" class="kcard">
            <header><b>{{ c.name }}</b><button class="ibtn fav" :class="{ on: store.isFav(c.id) }" :aria-pressed="store.isFav(c.id)" aria-label="Favoritar" @click="store.toggleFav(c.id)"><AppIcon name="star" /></button></header>
            <div class="seq"><kbd v-for="(k, i) in c.seq.split(' ')" :key="i">{{ ARROW[k] }}</kbd></div>
            <small v-if="c.unlock">Libera: {{ c.unlock }}</small>
          </article>
        </div>
      </section>
    </template>
    <p v-if="!list.length" class="empty">Nenhum código aqui. Marque alguns com a estrela.</p>
    <p class="source">Fontes: gta6-life.com e gtabase.com. A entrada do "Attack Force" diverge entre fontes.</p>
  </div>
</template>
