<script setup lang="ts">
const LINKS = [
  ['/colecionaveis', 'gem', 'Colecionáveis', 'Cartas, WAiNK, flamingos, tesouros e mais'],
  ['/estranhos', 'users', 'Estranhos & extras', 'Kirk, Kenton, Billy, Randy e outros'],
  ['/atividades', 'flag', 'Atividades', 'Esportes, corridas, vida noturna e crime'],
  ['/segredos', 'eye', 'Segredos', 'Mistérios, referências, armas e carros raros'],
  ['/codigos', 'pad', 'Códigos', 'Os 61 truques e como liberar cada um'],
  ['/mundo', 'palm', 'Mundo & curiosidades', 'Regiões, personagens, fatos e edições'],
  ['/progresso', 'chart', 'Progresso 100%', 'Checklist completo, backup e ajustes'],
  ['/creditos', 'star', 'Créditos e direitos', 'Fontes usadas e direitos de cada uma']
]
useHead({ title: 'Mais · Leonida' })
</script>

<template>
  <div class="wrap">
    <PageHead kicker="Leonida" title="Mais para explorar" />
    <div class="morelist">
      <NuxtLink v-for="[to, ic, t, s] in LINKS" :key="to" :to="to" class="morerow"><AppIcon :name="ic" /><span><b>{{ t }}</b><small>{{ s }}</small></span><AppIcon name="chevron" class="chev" /></NuxtLink>
    </div>
  </div>
</template>
