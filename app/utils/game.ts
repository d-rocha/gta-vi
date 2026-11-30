// Regras de progresso do guia de GTA VI.
import { CHAPTERS, MISSIONS, HEISTS, ENDINGS_NOTE } from '~/data/story.js'
import { TROPHIES, TROPHY_CATS, TIER_LABEL } from '~/data/trophies.js'
import { COMPLETION, COLLECTIBLES, WORLD_CATEGORIES } from '~/data/completion.js'
import { CHARACTERS, REGIONS, COUNTIES, CHEATS, CHEAT_NOTE, ACTIVITIES, SIDE_STORIES, SECRETS, SECRET_HINTS, TIPS, FACTS, EDITIONS } from '~/data/world.js'
import LOCATIONS from '~/data/locations.json'
import { shallowRef } from 'vue'
import { store } from '~/composables/useStore'

export const CHAR_NAME: Record<string, string> = { J: 'Jason', L: 'Lucia' }
export const pct = (d: number, t: number) => (t ? Math.round((d / t) * 100) : 0)
export const norm = (s: unknown) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
export const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---- história
export const MAIN = MISSIONS.filter((m: any) => !m.opt)
export const chapterMissions = (n: number) => MISSIONS.filter((m: any) => m.ch === n)
export const chapterDone = (n: number) => chapterMissions(n).filter((m: any) => !m.opt).every((m: any) => store.isDone(m.id))
export const nextMission = () => MAIN.find((m: any) => !store.isDone(m.id))
export const storyDone = () => MAIN.filter((m: any) => store.isDone(m.id)).length
export const missionById = (id: string) => MISSIONS.find((m: any) => m.id === id)
export const heistSetups = (hid: string) => MISSIONS.filter((m: any) => m.setup === hid)

// ---- 100%: história vale 50%, cada item do checklist vale seu peso proporcional ao progresso
export const cpCount = (id: string) => store.count(`cp:${id}`)
export function completionPct() {
  let p = 50 * (storyDone() / MAIN.length)
  for (const g of COMPLETION) for (const it of g.items) p += it.w * Math.min(1, cpCount(it.id) / it.need)
  return Math.floor(p * 10) / 10
}
export const cpItem = (id: string) => COMPLETION.flatMap((g: any) => g.items).find((i: any) => i.id === id)

// ---- troféus (marcados pelo progresso quando possível)
const TROPHY_NEED: Record<string, number> = { cards: 3, waink: 100, challenges: 50, vehicles: 100, meditation: 18, stunts: 250 }
export function trophyAuto(t: any): boolean {
  if (t.tier === 'platinum') return TROPHIES.filter((x: any) => x.tier !== 'platinum').every(trophyDone)
  if (t.mission) return store.isDone(t.mission)
  if (t.chapter) return chapterDone(t.chapter)
  if (t.id === 't-final') return store.isDone('the-end-of-the-road')
  if (t.id === 't-100') return completionPct() >= 100
  if (t.collect) return cpCount(t.collect) >= (TROPHY_NEED[t.collect] || Infinity)
  return false
}
export const trophyDone = (t: any): boolean => trophyAuto(t) || store.isDone(t.id)

// ---- extras
export const sideDone = () => SIDE_STORIES.filter((s: any) => store.isDone(`side:${s.id}`)).length
export const SECRET_LIST = Object.entries(SECRETS).flatMap(([group, names]: any) => names.map((n: string) => ({ id: `sec:${slug(n)}`, name: n, group, hint: (SECRET_HINTS as any)[n] })))
export const secretsDone = () => SECRET_LIST.filter((s) => store.isDone(s.id)).length

export function sections() {
  const trophies = TROPHIES.filter(trophyDone).length
  const cpTotal = COMPLETION.flatMap((g: any) => g.items)
  return [
    { key: 'historia', label: 'História', icon: 'target', to: '/guia', done: storyDone(), total: MAIN.length },
    { key: 'extras', label: 'Estranhos & extras', icon: 'users', to: '/estranhos', done: sideDone(), total: SIDE_STORIES.length },
    { key: 'checklist', label: 'Checklist 100%', icon: 'chart', to: '/progresso', done: cpTotal.filter((i: any) => cpCount(i.id) >= i.need).length, total: cpTotal.length },
    { key: 'trofeus', label: 'Troféus', icon: 'trophy', to: '/trofeus', done: trophies, total: TROPHIES.length },
    { key: 'segredos', label: 'Segredos', icon: 'eye', to: '/segredos', done: secretsDone(), total: SECRET_LIST.length }
  ]
}

// ---- mapa
// Categorias do mapa em três grupos. "Explorar" recebe os pontos que você adicionar ou importar.
export const LOC_CATS: Record<string, { label: string; color: string; glyph: string; group: string }> = {
  missions: { label: 'Missões', color: '#ff3d8b', glyph: 'target', group: 'Guia' },
  heists: { label: 'Golpes', color: '#ffb547', glyph: 'heist', group: 'Guia' },
  extras: { label: 'Estranhos & extras', color: '#c7a4ff', glyph: 'users', group: 'Guia' },
  city: { label: 'Cidades', color: '#f6e7d2', glyph: 'city', group: 'Lugares' },
  county: { label: 'Condados', color: '#9be7c4', glyph: 'flag', group: 'Lugares' },
  island: { label: 'Ilhas', color: '#2ed3c6', glyph: 'island', group: 'Lugares' },
  nature: { label: 'Natureza', color: '#7fd18b', glyph: 'mountain', group: 'Lugares' },
  airport: { label: 'Aeroportos', color: '#9ad0ff', glyph: 'plane', group: 'Lugares' },
  landmark: { label: 'Marcos', color: '#ff6a5c', glyph: 'star', group: 'Lugares' },
  highway: { label: 'Rodovias', color: '#d9cbb5', glyph: 'road', group: 'Lugares' },
  secrets: { label: 'Segredos', color: '#ffd166', glyph: 'sparkles', group: 'Explorar' },
  poi: { label: 'Pontos de interesse', color: '#f6e7d2', glyph: 'search', group: 'Explorar' },
  robberies: { label: 'Assaltos', color: '#7be495', glyph: 'heist', group: 'Explorar' },
  vehicles: { label: 'Veículos', color: '#ffffff', glyph: 'car', group: 'Explorar' },
  style: { label: 'Estilo', color: '#ffc6e0', glyph: 'hanger', group: 'Explorar' },
  food: { label: 'Comida & bebida', color: '#ffe3b0', glyph: 'fork', group: 'Explorar' },
  waink: { label: 'Fotos WAiNK', color: '#ffffff', glyph: 'camera', group: 'Explorar' },
  streetart: { label: 'Arte de rua', color: '#c7d8ff', glyph: 'spray', group: 'Explorar' },
  exploration: { label: 'Exploração', color: '#e9e2ff', glyph: 'compass', group: 'Explorar' },
  treasures: { label: 'Tesouros do Kenton', color: '#c7a4ff', glyph: 'gem', group: 'Explorar' },
  cards: { label: 'Collectible Cards', color: '#ffc94d', glyph: 'card', group: 'Explorar' },
  sports: { label: 'Esportes', color: '#ffffff', glyph: 'ball', group: 'Explorar' },
  activities: { label: 'Atividades', color: '#e9e2ff', glyph: 'flag', group: 'Explorar' },
  stunts: { label: 'Acrobacias', color: '#ffffff', glyph: 'ramp', group: 'Explorar' },
  racing: { label: 'Corridas', color: '#c7d8ff', glyph: 'checker', group: 'Explorar' },
  illegal: { label: 'Operações ilegais', color: '#ffd166', glyph: 'pill', group: 'Explorar' },
  encounters: { label: 'Encontros aleatórios', color: '#ff9f6b', glyph: 'dice', group: 'Explorar' }
}
export const CAT_GROUPS = ['Guia', 'Lugares', 'Explorar']
export const locById = (id: string) => (LOCATIONS as any[]).find((l) => l.id === id)

let _pts: any[] | null = null
export function mapPoints() {
  if (_pts) return _pts
  const base = (LOCATIONS as any[]).map((l) => ({ id: `loc:${l.id}`, name: l.name, cat: l.category, u: l.coordinates.u, v: l.coordinates.v, kind: 'loc', ref: l }))
  // agrupa missões e extras pelo local citado, espalhando ao redor do rótulo
  const around = (locId: string, i: number) => {
    const l = locById(locId)
    const a = i * 2.39996
    const r = 0.006 + 0.0022 * Math.sqrt(i)
    return { u: l.coordinates.u + Math.cos(a) * r * 0.72, v: l.coordinates.v + Math.sin(a) * r }
  }
  const counter: Record<string, number> = {}
  const next = (k: string) => (counter[k] = (counter[k] || 0) + 1)
  // missões comuns viram um marcador por local (com contagem); golpes ficam separados
  const byLoc: Record<string, any[]> = {}
  MISSIONS.filter((m: any) => m.loc && !m.heist).forEach((m: any) => (byLoc[m.loc] ||= []).push(m))
  const clusters = Object.entries(byLoc).map(([loc, list]) => ({ id: `ms:${loc}`, name: locById(loc).name, cat: 'missions', ...around(loc, next(loc)), kind: 'cluster', ref: { loc, list } }))
  const heists = MISSIONS.filter((m: any) => m.loc && m.heist).map((m: any) => ({ id: m.id, name: m.name, cat: 'heists', ...around(m.loc, next(m.loc)), kind: 'mission', ref: m }))
  const missions = [...clusters, ...heists]
  const extras = SIDE_STORIES.filter((s: any) => s.loc).map((s: any) => ({ id: `side:${s.id}`, name: s.name, cat: 'extras', ...around(s.loc, next(s.loc)), kind: 'side', ref: s }))
  _pts = [...base, ...missions, ...extras].map(decorate)
  return _pts
}
const decorate = (p: any) => ({ ...p, color: LOC_CATS[p.cat]?.color || '#fff', glyph: LOC_CATS[p.cat]?.glyph || 'pin' })
// pontos do guia + pontos adicionados pelo usuário (reativo ao progresso salvo)
export const allPoints = () => [...mapPoints(), ...(world.value || []), ...store.state.pins.map((p) => decorate({ ...p, kind: 'pin', ref: p }))]

// ---- pontos do mundo (~5 mil): dados do GTAVIMap, carregados sob demanda de /data/world.json
// formato compacto: types[{k,n,c,col,d?}] e points[[tipo, chave, nome|null, u, v, dica|null, nº]]
export const world = shallowRef<any[] | null>(null)
export const places = shallowRef<any[]>([])
let _world: Promise<void> | null = null
export function loadWorld() {
  return (_world ||= fetch('/data/world.json')
    .then((r) => r.json())
    .then((d) => {
      places.value = (d.places || []).map((p: any[]) => ({ name: p[0], u: p[1], v: p[2], major: !!p[3] }))
      world.value = d.points.map((p: any[]) => {
        const t = d.types[p[0]]
        return decorate({ id: `w:${p[1]}`, name: p[2] || `${t.n} nº ${p[6]}`, cat: t.c, u: p[3], v: p[4], desc: p[5] || t.d || '', type: t.n, col: t.col, kind: 'world' })
      })
    })
    .catch(() => { _world = null }))
}
export const pointDone = (p: any) => (p.kind === 'cluster' ? p.ref.list.every((m: any) => store.isDone(m.id)) : store.isDone(p.id))

export {
  CHAPTERS, MISSIONS, HEISTS, ENDINGS_NOTE, TROPHIES, TROPHY_CATS, TIER_LABEL, COMPLETION, COLLECTIBLES, WORLD_CATEGORIES,
  CHARACTERS, REGIONS, COUNTIES, CHEATS, CHEAT_NOTE, ACTIVITIES, SIDE_STORIES, SECRETS, TIPS, FACTS, EDITIONS, LOCATIONS
}
