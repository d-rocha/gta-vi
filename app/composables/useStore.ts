// Progresso, favoritos e preferências salvos no aparelho (localStorage). Estado reativo global.
import { reactive } from 'vue'

const KEY = 'leonida:v1'

type Prefs = {
  theme: 'auto' | 'light' | 'dark'
  platform: 'ps' | 'xbox' | 'pc' | 'phone'
  hideDone: boolean
  charFilter: string
  mapCats: string[] | null
  mapHideFound: boolean
  mapStyle?: 'jogo' | 'atlas'
  vehType?: string
  eggTypes: string[] | null
  collectGroups: string[] | null
}
export type Pin = { id: string; name: string; cat: string; u: number; v: number; desc?: string; img?: string }
type State = {
  pins: Pin[]
  done: Record<string, number>
  counts: Record<string, number>
  fav: Record<string, number>
  prefs: Prefs
}

const DEFAULT = (): State => ({
  pins: [],
  done: {},
  counts: {},
  fav: {},
  prefs: { theme: 'auto', platform: 'ps', hideDone: false, charFilter: 'all', mapCats: null, mapHideFound: false, eggTypes: null, collectGroups: null }
})

function load(): State {
  if (typeof localStorage === 'undefined') return DEFAULT()
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT()
    const data = JSON.parse(raw)
    const d = DEFAULT()
    return { ...d, ...data, prefs: { ...d.prefs, ...(data.prefs || {}) } }
  } catch {
    return DEFAULT()
  }
}

const state = reactive<State>(load())

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
}

function replace(next: State) {
  state.pins = next.pins || []
  state.done = next.done
  state.counts = next.counts
  state.fav = next.fav
  state.prefs = next.prefs
  save()
}

export const store = {
  state,
  isDone: (id: string) => !!state.done[id],
  toggle(id: string, value?: boolean) {
    const v = value ?? !state.done[id]
    if (v) state.done[id] = Date.now()
    else delete state.done[id]
    save()
    return v
  },
  count: (id: string) => state.counts[id] || 0,
  setCount(id: string, n: number, max: number) {
    state.counts[id] = Math.max(0, Math.min(max, n))
    save()
  },
  isFav: (id: string) => !!state.fav[id],
  toggleFav(id: string) {
    if (state.fav[id]) delete state.fav[id]
    else state.fav[id] = 1
    save()
  },
  // pontos adicionados pelo usuário no mapa
  savePin(pin: Pin) {
    const i = state.pins.findIndex((p) => p.id === pin.id)
    if (i >= 0) state.pins[i] = pin
    else state.pins.push(pin)
    save()
  },
  removePin(id: string) {
    state.pins = state.pins.filter((p) => p.id !== id)
    delete state.done[id]
    save()
  },
  addPins(list: Pin[]) {
    for (const p of list) state.pins.push(p)
    save()
  },
  pref: <K extends keyof Prefs>(k: K): Prefs[K] => state.prefs[k],
  setPref<K extends keyof Prefs>(k: K, v: Prefs[K]) {
    state.prefs[k] = v
    save()
  },
  exportJson: () => JSON.stringify({ app: 'ls-life', version: 1, exportedAt: new Date().toISOString(), state }, null, 2),
  importJson(text: string) {
    const data = JSON.parse(text)
    const s = data.state || data
    if (typeof s !== 'object' || !s.done) throw new Error('Arquivo inválido')
    const d = DEFAULT()
    replace({ ...d, ...s, prefs: { ...d.prefs, ...(s.prefs || {}) } })
  },
  reset() {
    const prefs = state.prefs
    replace({ ...DEFAULT(), prefs })
  }
}

export const useStore = () => store
