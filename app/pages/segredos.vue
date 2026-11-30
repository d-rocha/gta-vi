<script setup lang="ts">
import { computed, ref } from 'vue'
const q = ref('')
const group = ref('todos')
const groups = Object.keys(SECRETS)
const list = computed(() => SECRET_LIST.filter((s) => (group.value === 'todos' || s.group === group.value) && (!q.value || norm(s.name).includes(norm(q.value)))))
useHead({ title: 'Segredos · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Easter eggs" title="Segredos de Leonida" :sub="`${SECRET_LIST.length} mistérios, referências, armas raras e veículos escondidos. Encontrar um evento estranho libera o troféu The Truth Is Out There.`" />
    <SunsetBar :done="secretsDone()" :total="SECRET_LIST.length" />
    <div class="tools">
      <Search v-model="q" placeholder="Buscar segredo…" />
      <div class="chips">
        <button class="chip" :class="{ on: group === 'todos' }" @click="group = 'todos'">Todos</button>
        <button v-for="g in groups" :key="g" class="chip" :class="{ on: group === g }" @click="group = g">{{ g }} <small class="mono">{{ (SECRETS as any)[g].length }}</small></button>
      </div>
    </div>
    <TransitionGroup tag="ul" name="list" class="slist">
      <li v-for="s in list" :key="s.id" class="srow" :class="{ done: store.isDone(s.id) }">
        <CheckBtn :id="s.id" label="Encontrado" />
        <span><b>{{ s.name }}</b><small>{{ s.hint || s.group }}</small></span>
      </li>
    </TransitionGroup>
    <p v-if="!list.length" class="empty">Nenhum segredo com esse nome.</p>
    <p class="source">Lista: gta6-life.com (118 segredos). As localizações exatas ainda não foram verificadas, então eles não aparecem no mapa.</p>
  </div>
</template>
