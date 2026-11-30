<script setup lang="ts">
// Formulário para criar ou editar um ponto próprio no mapa (com foto opcional, reduzida no aparelho).
import { ref } from 'vue'
const props = defineProps<{ pin: { id?: string; name?: string; cat?: string; u: number; v: number; desc?: string; img?: string } }>()
const emit = defineEmits<{ done: [id: string]; cancel: [] }>()
const name = ref(props.pin.name || '')
const cat = ref(props.pin.cat || 'secrets')
const desc = ref(props.pin.desc || '')
const img = ref(props.pin.img || '')
const error = ref('')
const exploreCats = Object.keys(LOC_CATS).filter((c) => LOC_CATS[c].group === 'Explorar')

async function pick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  const bmp = await createImageBitmap(f)
  const scale = Math.min(1, 640 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  img.value = c.toDataURL('image/jpeg', 0.72)
}
function save() {
  if (!name.value.trim()) { error.value = 'Dê um nome ao ponto para salvar.'; return }
  const id = props.pin.id || `pin:${Date.now().toString(36)}`
  store.savePin({ id, name: name.value.trim(), cat: cat.value, u: props.pin.u, v: props.pin.v, desc: desc.value.trim() || undefined, img: img.value || undefined })
  emit('done', id)
}
</script>

<template>
  <form class="pinform" @submit.prevent="save">
    <p class="kicker">{{ pin.id ? 'Editar ponto' : 'Novo ponto' }}</p>
    <h2 class="display xs">{{ pin.id ? 'Editar ponto' : 'Adicionar ao mapa' }}</h2>
    <label class="field"><span>Nome</span><input v-model="name" type="text" maxlength="80" placeholder="Ex.: Salto do Kelly River" :aria-invalid="!!error" @input="error = ''"></label>
    <p v-if="error" class="field-error" role="alert">{{ error }}</p>
    <label class="field"><span>Categoria</span>
      <select v-model="cat"><option v-for="c in exploreCats" :key="c" :value="c">{{ LOC_CATS[c].label }}</option><option value="missions">Missões</option><option value="extras">Estranhos & extras</option></select>
    </label>
    <label class="field"><span>Descrição <small>(opcional)</small></span><textarea v-model="desc" rows="3" maxlength="400" placeholder="Como chegar, o que fazer, desafio…" /></label>
    <div class="field"><span>Foto <small>(opcional, fica só no aparelho)</small></span><label class="btn sm ghost photo-btn"><AppIcon name="camera" /> {{ img ? 'Trocar foto' : 'Escolher foto' }}<input type="file" accept="image/*" hidden @change="pick"></label></div>
    <img v-if="img" :src="img" alt="Prévia da foto" class="pinform-img">
    <p class="mono small">Posição: u {{ pin.u.toFixed(4) }} · v {{ pin.v.toFixed(4) }}</p>
    <div class="btns"><button type="submit" class="btn">Salvar ponto</button><button type="button" class="btn ghost" @click="emit('cancel')">Cancelar</button></div>
  </form>
</template>
