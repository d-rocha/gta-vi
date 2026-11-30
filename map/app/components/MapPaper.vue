<script setup lang="ts">
import {
  ASPECT,
  clamp,
  type Pin,
  type Place,
} from "../composables/useMapCoordinates";
const props = defineProps<{ places: Place[]; quality: string }>();
const emit = defineEmits<{ project: [pins: Pin[], bearing: number] }>();
const frame = ref<HTMLElement>(),
  width = ref(0),
  height = ref(0),
  zoom = ref(1),
  cx = ref(0.5),
  cy = ref(0.5);
const sheetHeight = computed(
  () =>
    Math.min(height.value * 0.96, (width.value * 0.96) / ASPECT) * zoom.value,
);
const sheetWidth = computed(() => sheetHeight.value * ASPECT);
const left = computed(() => width.value / 2 - cx.value * sheetWidth.value);
const top = computed(() => height.value / 2 - cy.value * sheetHeight.value);
watchEffect(() =>
  emit(
    "project",
    props.places.map((place) => ({
      place,
      x: left.value + place.coordinates.u * sheetWidth.value,
      y: top.value + place.coordinates.v * sheetHeight.value,
      count: 1,
    })),
    0,
  ),
);
let ro: ResizeObserver;
onMounted(() => {
  ro = new ResizeObserver(() => {
    if (frame.value) {
      width.value = frame.value.clientWidth;
      height.value = frame.value.clientHeight;
    }
  });
  ro.observe(frame.value!);
});
onBeforeUnmount(() => ro?.disconnect());
function changeZoom(factor: number, x = width.value / 2, y = height.value / 2) {
  if (!sheetWidth.value) return;
  const u = (x - left.value) / sheetWidth.value,
    v = (y - top.value) / sheetHeight.value;
  zoom.value = clamp(zoom.value * factor, 0.6, 18);
  cx.value = clamp(u - (x - width.value / 2) / sheetWidth.value, 0, 1);
  cy.value = clamp(v - (y - height.value / 2) / sheetHeight.value, 0, 1);
}
function wheel(e: WheelEvent) {
  const r = frame.value!.getBoundingClientRect();
  changeZoom(
    Math.exp(-clamp(e.deltaY, -180, 180) * 0.002),
    e.clientX - r.left,
    e.clientY - r.top,
  );
}
const pointers = new Map<number, { x: number; y: number }>();
function down(e: PointerEvent) {
  if (e.button !== 0) return;
  frame.value!.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
}
function move(e: PointerEvent) {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
  const weight = other ? 0.5 : 1;
  cx.value = clamp(
    cx.value - ((e.clientX - prev.x) * weight) / sheetWidth.value,
    0,
    1,
  );
  cy.value = clamp(
    cy.value - ((e.clientY - prev.y) * weight) / sheetHeight.value,
    0,
    1,
  );
  if (other) {
    const old = Math.hypot(other.x - prev.x, other.y - prev.y),
      next = Math.hypot(other.x - e.clientX, other.y - e.clientY);
    const r = frame.value!.getBoundingClientRect();
    if (old > 1 && next > 1)
      changeZoom(
        next / old,
        (other.x + e.clientX) / 2 - r.left,
        (other.y + e.clientY) / 2 - r.top,
      );
  }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
}
function reset() {
  zoom.value = 1;
  cx.value = 0.5;
  cy.value = 0.5;
}
function focusPlace(p: Place) {
  zoom.value = Math.max(zoom.value, 3);
  cx.value = p.coordinates.u;
  cy.value = p.coordinates.v;
}
defineExpose({
  changeZoom,
  reset,
  focusPlace,
  north: () => {},
  pan: (dx: number, dy: number) => {
    cx.value = clamp(cx.value + (dx * 0.1) / zoom.value, 0, 1);
    cy.value = clamp(cy.value + (dy * 0.1) / zoom.value, 0, 1);
  },
});
</script>
<template>
  <div
    ref="frame"
    class="paper"
    @wheel.prevent="wheel"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="pointers.delete($event.pointerId)"
    @pointercancel="pointers.delete($event.pointerId)"
    @lostpointercapture="pointers.delete($event.pointerId)"
  >
    <img
      class="sheet"
      alt="Mapa cartográfico completo de Leonida"
      draggable="false"
      :src="
        '/maps/leonida/' +
        (quality === 'baixa' ? 'texture-mobile.webp' : 'texture.webp')
      "
      :style="{
        left: left + 'px',
        top: top + 'px',
        width: sheetWidth + 'px',
        height: sheetHeight + 'px',
      }"
    />
  </div>
</template>
