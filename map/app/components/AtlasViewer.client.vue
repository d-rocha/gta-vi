<script setup lang="ts">
import {
  categories,
  symbols,
  filterPlaces,
  clusterPins,
  readSaved,
  type Pin,
  type Place,
  type Quality,
} from "../composables/useMapCoordinates";
type Mode = "2d" | "3d" | "cinema";
interface MapControls {
  changeZoom: (f: number) => void;
  focusPlace: (p: Place) => void;
  reset: () => void;
  north: () => void;
  pan: (dx: number, dy: number) => void;
}
const root = ref<HTMLElement>(),
  stage = ref<HTMLElement>(),
  paper = ref<MapControls>(),
  terrain = ref<MapControls>();
const mode = ref<Mode>("2d"),
  quality = ref<Quality>("media"),
  relief = ref(55),
  motion = ref(true),
  ortho = ref(false),
  showMarkers = ref(true);
const panel = ref(true),
  filters = ref(false),
  settings = ref(false),
  category = ref(""),
  query = ref(""),
  selected = ref<Place>(),
  places = ref<Place[]>([]),
  visited = ref<string[]>([]);
const projected = ref<Pin[]>([]),
  bearing = ref(0),
  size = reactive({ w: 0, h: 0 }),
  small = ref(false),
  warning = ref(""),
  loading = ref(false),
  indexError = ref(false),
  justVisited = ref(false);
let observer: ResizeObserver,
  mq: MediaQueryList,
  storageReady = false,
  glAvailable: boolean | undefined;
const filtered = computed(() =>
  filterPlaces(places.value, query.value, category.value).filter(
    (p) => !justVisited.value || visited.value.includes(p.id),
  ),
);
const grouped = computed(() =>
  clusterPins(
    projected.value.filter(
      (p) => p.x >= 12 && p.y >= 24 && p.x < size.w - 12 && p.y < size.h - 12,
    ),
    selected.value?.id || "",
  ),
);
const active = computed(() =>
  mode.value === "2d" ? paper.value : terrain.value,
);
const label = (p: Place) => categories[p.category] || p.category;
const modes = [
  { value: "2d", text: "2D" },
  { value: "3d", text: "3D" },
  { value: "cinema", text: "Cinema" },
] as const;
function projection(p: Pin[], b: number) {
  projected.value = p;
  bearing.value = b;
}
function responsive() {
  small.value = mq.matches;
  panel.value = !small.value;
}
async function loadIndex() {
  indexError.value = false;
  try {
    places.value = await $fetch("/maps/leonida/locations.json");
  } catch {
    indexError.value = true;
  }
}
onMounted(() => {
  mq = matchMedia("(max-width: 730px)");
  responsive();
  mq.addEventListener("change", responsive);
  observer = new ResizeObserver(() => {
    size.w = stage.value!.clientWidth;
    size.h = stage.value!.clientHeight;
  });
  observer.observe(stage.value!);
  quality.value = small.value ? "baixa" : "media";
  motion.value = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const s = readSaved(localStorage);
    visited.value = s.visited;
    quality.value = s.quality || quality.value;
    motion.value = s.motion ?? motion.value;
  } catch {}
  storageReady = true;
  loadIndex();
});
onBeforeUnmount(() => {
  observer?.disconnect();
  mq?.removeEventListener("change", responsive);
});
watch([visited, quality, motion], () => {
  if (storageReady)
    try {
      localStorage.setItem(
        "leonida.atlas.v1",
        JSON.stringify({
          visited: visited.value,
          quality: quality.value,
          motion: motion.value,
        }),
      );
    } catch {}
});
function fallback() {
  mode.value = "2d";
  loading.value = false;
  warning.value = "WebGL indisponível. Você pode continuar explorando em 2D.";
}
function setMode(m: Mode) {
  if (m === mode.value) return;
  if (m !== "2d" && glAvailable === undefined) {
    try {
      const c = document.createElement("canvas"),
        gl = c.getContext("webgl2");
      glAvailable = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      glAvailable = false;
    }
  }
  if (m !== "2d" && !glAvailable) {
    fallback();
    return;
  }
  const entering = mode.value === "2d" && m !== "2d";
  if (entering || m === "2d") projected.value = [];
  mode.value = m;
  warning.value = "";
  loading.value = entering;
  if (m === "2d" && selected.value)
    nextTick(() => paper.value?.focusPlace(selected.value!));
}
function selectPlace(p: Place) {
  selected.value = p;
  active.value?.focusPlace(p);
  if (small.value) panel.value = false;
  settings.value = false;
}
function toggleVisited() {
  if (!selected.value) return;
  const id = selected.value.id;
  visited.value = visited.value.includes(id)
    ? visited.value.filter((x) => x !== id)
    : [...visited.value, id];
}
function reset() {
  selected.value = undefined;
  active.value?.reset();
}
function loaded() {
  loading.value = false;
  if (selected.value) terrain.value?.focusPlace(selected.value);
}
function key(e: KeyboardEvent) {
  const dir: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const direction = dir[e.key];
  if (direction) {
    e.preventDefault();
    active.value?.pan(...direction);
  }
  if (e.key === "+" || e.key === "=") active.value?.changeZoom(1.45);
  if (e.key === "-") active.value?.changeZoom(1 / 1.45);
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await root.value!.requestFullscreen();
  } catch {
    warning.value = "Tela cheia indisponível neste navegador.";
  }
}
</script>
<template>
  <main ref="root" class="atlas">
    <header class="mast">
      <div class="brand">
        <span class="brand-symbol"><AtlasIcon name="map" /></span
        ><span>LEONIDA<span class="brand-light"> / ATLAS</span></span>
      </div>
      <span class="mast-context">GUIA DE BOLSO <i></i> GTA VI</span>
    </header>
    <div class="workspace">
      <aside
        :data-open="panel"
        class="index"
        :class="{ opened: panel }"
        aria-label="Índice de locais"
      >
        <div class="index-head">
          <div class="title-row">
            <h1>Explorar Leonida</h1>
            <button
              v-if="small"
              class="icon-btn"
              title="Fechar índice"
              aria-label="Fechar índice"
              @click="panel = false"
            >
              <AtlasIcon name="close" />
            </button>
          </div>
          <label class="search"
            ><AtlasIcon name="search" /><input
              v-model="query"
              data-testid="search"
              aria-label="Buscar local"
              placeholder="Buscar cidade ou local"
              type="search"
          /></label>
          <div class="filter-row">
            <button
              data-testid="filters"
              :aria-expanded="filters"
              @click="filters = !filters"
            >
              <AtlasIcon name="filter" />Filtros<span v-if="category">
                •</span
              ></button
            ><button
              :aria-pressed="justVisited"
              @click="justVisited = !justVisited"
            >
              <AtlasIcon name="check" />Visitados
            </button>
          </div>
          <div v-if="filters" class="filter-box">
            <label
              >Categoria<select v-model="category" data-testid="category">
                <option value="">Todas as categorias</option>
                <option
                  v-for="(name, code) in categories"
                  :key="code"
                  :value="code"
                >
                  {{ name }}
                </option>
              </select></label
            >
          </div>
        </div>
        <div class="index-label">
          <span>ÍNDICE DE LOCAIS</span
          ><span data-testid="count">{{ filtered.length }}</span>
        </div>
        <div class="results">
          <button
            v-for="p in filtered"
            :key="p.id"
            class="place"
            :class="{ chosen: p.id === selected?.id }"
            :data-testid="'place-' + p.id"
            @click="selectPlace(p)"
          >
            <span class="category-icon" :data-kind="p.category">{{
              symbols[p.category] || "◆"
            }}</span><span
              ><b>{{ p.name }}</b
              ><small>{{ label(p) }}</small></span
            ><AtlasIcon :name="visited.includes(p.id) ? 'check' : 'chevron'" />
          </button>
          <p v-if="indexError" role="alert">
            Falha ao carregar os locais.
            <button @click="loadIndex">Tentar novamente</button>
          </p>
          <p v-else-if="!filtered.length" class="empty">
            Nenhum local encontrado.
          </p>
        </div>
        <a
          class="original"
          href="/maps/leonida/original.jpg"
          target="_blank"
          rel="noopener"
          >Abrir cartografia original <AtlasIcon name="arrow"
        /></a>
      </aside>
      <section
        ref="stage"
        data-testid="map-stage"
        class="stage"
        tabindex="0"
        aria-label="Mapa interativo. Use setas para deslocar e mais ou menos para aproximar."
        @keydown.self="key"
      >
        <MapPaper
          v-if="mode === '2d'"
          ref="paper"
          :quality="quality"
          :places="filtered"
          @project="projection"
        />
        <LazyMapTerrain
          v-else
          ref="terrain"
          :places="filtered"
          :relief="relief"
          :quality="quality"
          :cinema="mode === 'cinema'"
          :motion="motion"
          :ortho="ortho"
          @project="projection"
          @error="fallback"
          @loaded="loaded"
        />
        <div v-if="showMarkers" class="pins">
          <button
            v-for="p in grouped"
            :key="p.place.id"
            :data-testid="'pin-' + p.place.id"
            class="pin"
            :class="{
              active: p.place.id === selected?.id,
              cluster: p.count > 1,
            }"
            :style="{ left: p.x + 'px', top: p.y + 'px' }"
            :title="
              p.count > 1
                ? p.count + ' locais próximos a ' + p.place.name
                : p.place.name
            "
            :aria-label="
              p.count > 1
                ? p.count + ' locais próximos a ' + p.place.name
                : p.place.name
            "
            @click="selectPlace(p.place)"
          >
            {{ p.count > 1 ? p.count : symbols[p.place.category] || "•" }}
          </button>
        </div>
        <div class="map-bar">
          <button
            data-testid="panel"
            class="tool toggle-index"
            :aria-expanded="panel"
            aria-label="Alternar índice de locais"
            title="Índice de locais"
            @click="
              panel = !panel;
              settings = false;
            "
          >
            <AtlasIcon name="panel" /><span v-if="small">Locais</span>
          </button>
          <div class="mode-group" aria-label="Visualização">
            <button
              v-for="m in modes"
              :key="m.value"
              :data-testid="'mode-' + m.value"
              :aria-pressed="mode === m.value"
              @click="setMode(m.value)"
            >
              {{ m.text }}
            </button>
          </div>
        </div>
        <div class="map-tools">
          <button
            data-testid="north"
            class="tool compass"
            title="Orientar para o norte"
            aria-label="Orientar para o norte"
            @click="active?.north()"
          >
            <b>N</b
            ><span :style="{ transform: 'rotate(' + bearing + 'deg)' }">▲</span>
          </button>
          <div class="tool-stack">
            <button
              data-testid="zoom-in"
              aria-label="Aproximar"
              title="Aproximar"
              @click="active?.changeZoom(1.45)"
            >
              <AtlasIcon name="plus" /></button
            ><button
              data-testid="zoom-out"
              aria-label="Afastar"
              title="Afastar"
              @click="active?.changeZoom(1 / 1.45)"
            >
              <AtlasIcon name="minus" /></button
            ><button
              data-testid="reset"
              aria-label="Redefinir câmera"
              title="Redefinir câmera"
              @click="reset"
            >
              <AtlasIcon name="reset" />
            </button>
          </div>
          <button
            class="tool"
            data-testid="markers"
            :aria-pressed="showMarkers"
            title="Mostrar ou ocultar marcadores"
            aria-label="Mostrar ou ocultar marcadores"
            @click="showMarkers = !showMarkers"
          >
            <AtlasIcon name="pin" /></button
          ><button
            class="tool"
            data-testid="settings"
            :aria-expanded="settings"
            title="Configurações do mapa"
            aria-label="Configurações do mapa"
            @click="
              settings = !settings;
              if (small) panel = false;
            "
          >
            <AtlasIcon name="settings" /></button
          ><button
            class="tool"
            title="Tela cheia"
            aria-label="Tela cheia"
            @click="full"
          >
            <AtlasIcon name="fullscreen" />
          </button>
        </div>
        <section
          v-if="settings"
          class="settings card"
          aria-label="Configurações"
        >
          <div class="title-row">
            <h2>Configurações</h2>
            <button
              class="icon-btn"
              aria-label="Fechar configurações"
              @click="settings = false"
            >
              <AtlasIcon name="close" />
            </button>
          </div>
          <label
            >Qualidade gráfica<select v-model="quality" data-testid="quality">
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select></label
          >
          <label
            >Intensidade do relevo <output>{{ relief }}%</output
            ><input
              v-model.number="relief"
              data-testid="relief"
              type="range"
              min="0"
              max="100"
              :disabled="mode === '2d'"
          /></label>
          <label class="check"
            ><input v-model="ortho" type="checkbox" :disabled="mode === '2d'" />
            Projeção ortográfica em 3D</label
          ><label class="check"
            ><input v-model="motion" type="checkbox" /> Animar a câmera</label
          >
          <a href="/maps/leonida/leonida-terrain.glb" download
            >Baixar modelo GLB <AtlasIcon name="arrow"
          /></a>
        </section>
        <div v-if="loading || warning" class="message" role="status">
          {{ loading ? "Carregando terreno…" : warning }}
        </div>
        <section v-if="selected && !settings" class="details card">
          <span class="index-label">{{ label(selected) }}</span><button
            data-testid="close-detail"
            class="icon-btn close"
            aria-label="Fechar detalhes"
            @click="selected = undefined"
          >
            <AtlasIcon name="close" />
          </button>
          <h2>{{ selected.name }}</h2>
          <p v-if="selected.description">{{ selected.description }}</p>
          <button
            data-testid="visited"
            class="visit"
            :aria-pressed="visited.includes(selected.id)"
            @click="toggleVisited"
          >
            <AtlasIcon name="check" />{{
              visited.includes(selected.id)
                ? "Visitado"
                : "Marcar como visitado"
            }}
          </button>
        </section>
        <footer class="map-foot">
          <span>{{
            mode === "2d" ? "Cartografia original" : "Relevo estimado"
          }}</span><span>LEONIDA</span>
        </footer>
      </section>
    </div>
  </main>
</template>
