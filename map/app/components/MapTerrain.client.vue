<script setup lang="ts">
import { TresCanvas, type TresContext } from "@tresjs/core";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  ASPECT,
  clamp,
  mapToWorld,
  sampleHeight,
  qualityProfiles,
  type Quality,
  type Place,
  type Pin,
} from "../composables/useMapCoordinates";
const props = defineProps<{
  places: Place[];
  relief: number;
  quality: Quality;
  cinema: boolean;
  motion: boolean;
  ortho: boolean;
}>();
const emit = defineEmits<{
  project: [pins: Pin[], bearing: number];
  error: [];
  loaded: [];
}>();
const frame = ref<HTMLElement>();
let ctx: TresContext | undefined,
  controls: OrbitControls | undefined,
  mesh: T.Mesh<T.PlaneGeometry, T.MeshLambertMaterial> | undefined,
  heights: ImageData | undefined,
  values: Float32Array | undefined;
const perspective = new T.PerspectiveCamera(39, 1, 0.002, 30),
  orthographic = new T.OrthographicCamera(-1, 1, 1, -1, 0.002, 30);
let camera: T.PerspectiveCamera | T.OrthographicCamera = perspective;
let observed: ResizeObserver,
  version = 0,
  destroyed = false,
  anim = 0,
  transition = 0,
  tex: T.Texture | undefined;
let lights: T.Light[] = [];
function project() {
  if (!ctx || !frame.value || !controls) return;
  const u = camera.position.x / ASPECT + 0.5,
    v = camera.position.z + 0.5;
  if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
    const clearance = ground(u, v) + 0.022;
    if (camera.position.y < clearance) {
      camera.position.y = clearance;
      camera.lookAt(controls.target);
    }
  }
  camera.updateMatrixWorld();
  const { clientWidth: w, clientHeight: h } = frame.value;
  const pins: Pin[] = [];
  for (const place of props.places) {
    const { u, v } = place.coordinates;
    const world = mapToWorld({ u, v }, ground(u, v));
    const p = new T.Vector3(world.x, world.y, world.z).project(camera);
    if (p.z >= -1 && p.z <= 1)
      pins.push({
        place,
        x: ((p.x + 1) * w) / 2,
        y: ((1 - p.y) * h) / 2,
        count: 1,
      });
  }
  emit("project", pins, (controls.getAzimuthalAngle() * 180) / Math.PI);
  ctx.renderer.invalidate();
}
function ground(u: number, v: number) {
  if (!mesh || !values) return 0;
  const n = mesh.geometry.parameters.widthSegments,
    x = clamp(u, 0, 1) * n,
    z = clamp(v, 0, 1) * n,
    i = Math.min(n - 1, Math.floor(x)),
    j = Math.min(n - 1, Math.floor(z)),
    a = x - i,
    b = z - j,
    idx = j * (n + 1) + i;
  const tl = values[idx]!,
    tr = values[idx + 1]!,
    bl = values[idx + n + 1]!,
    br = values[idx + n + 2]!;
  return (
    (a + b <= 1
      ? tl * (1 - a - b) + tr * a + bl * b
      : br * (a + b - 1) + tr * (1 - b) + bl * (1 - a)) *
    props.relief *
    0.001
  );
}
function applyRelief() {
  if (!mesh || !values) return;
  const pos = mesh.geometry.getAttribute("position");
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, values[i]! * props.relief * 0.001);
  pos.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
  mesh.geometry.computeBoundingSphere();
  project();
}
function geometry() {
  if (!mesh || !heights) return;
  const n = qualityProfiles[props.quality].n,
    g = new T.PlaneGeometry(ASPECT, 1, n, n).rotateX(-Math.PI / 2);
  const uv = g.getAttribute("uv");
  values = new Float32Array(uv.count);
  for (let i = 0; i < uv.count; i++)
    values[i] = sampleHeight(heights.data, heights.width, heights.height, {
      u: uv.getX(i),
      v: 1 - uv.getY(i),
    });
  mesh.geometry.dispose();
  mesh.geometry = g;
  applyRelief();
}
async function texture() {
  const ticket = ++version;
  const file =
    props.quality === "baixa" ? "texture-mobile.webp" : "texture.webp";
  const next = await new T.TextureLoader().loadAsync("/maps/leonida/" + file);
  if (destroyed || ticket !== version || !mesh) {
    next.dispose();
    return;
  }
  next.colorSpace = T.SRGBColorSpace;
  next.anisotropy = Math.min(
    8,
    (ctx!.renderer.instance as T.WebGLRenderer).capabilities.getMaxAnisotropy(),
  );
  tex?.dispose();
  tex = next;
  mesh.material.map = next;
  mesh.material.needsUpdate = true;
  project();
}
function size() {
  if (!frame.value) return;
  const aspect =
    frame.value.clientWidth / Math.max(1, frame.value.clientHeight);
  perspective.aspect = aspect;
  perspective.updateProjectionMatrix();
  orthographic.left = -0.56 * aspect;
  orthographic.right = 0.56 * aspect;
  orthographic.top = 0.56;
  orthographic.bottom = -0.56;
  orthographic.updateProjectionMatrix();
  project();
}
function configure() {
  if (!ctx || !frame.value) return;
  const target = controls?.target.clone() || new T.Vector3();
  const old = camera.position.clone(),
    had = !!controls;
  controls?.dispose();
  camera = props.ortho ? orthographic : perspective;
  ctx.camera.registerCamera(camera, true);
  ctx.camera.setActiveCamera(camera);
  controls = new OrbitControls(camera, ctx.renderer.instance.domElement);
  controls.target.copy(target);
  controls.minDistance = 0.075;
  controls.maxDistance = 3.5;
  controls.minZoom = 0.5;
  controls.maxZoom = 18;
  controls.maxPolarAngle = Math.PI * 0.41;
  controls.minPolarAngle = 0.015;
  controls.screenSpacePanning = false;
  controls.enableDamping = false;
  controls.addEventListener("change", project);
  if (had) {
    camera.position.copy(old);
    controls.update();
  } else reset();
  size();
  project();
}
function reset() {
  if (!controls) return;
  const aspect =
      (frame.value?.clientWidth || 1) / (frame.value?.clientHeight || 1),
    tilt = 0.615,
    halfFov = T.MathUtils.degToRad(perspective.fov / 2),
    margin = 0.9;
  // The southern corners are nearest the camera and set the tightest fit.
  const d =
    0.5 * Math.sin(tilt) +
    Math.max(0.5 * Math.cos(tilt), ASPECT / (2 * aspect)) /
      (Math.tan(halfFov) * margin);
  controls.target.set(0, 0, 0);
  camera.position.set(0, d * Math.cos(tilt), d * Math.sin(tilt));
  camera.zoom = camera === perspective ? 1 : Math.min(1, aspect / ASPECT);
  camera.updateProjectionMatrix();
  controls.update();
  project();
}
function focusPlace(place: Place) {
  cancelAnimationFrame(transition);
  if (!controls) return;
  const w = mapToWorld(
      place.coordinates,
      ground(place.coordinates.u, place.coordinates.v),
    ),
    offset = camera.position.clone().sub(controls.target).setLength(0.53);
  controls.target.set(w.x, w.y, w.z);
  camera.position.copy(controls.target).add(offset);
  if (camera === orthographic) {
    camera.zoom = 2.5;
    camera.updateProjectionMatrix();
  }
  controls.update();
  project();
}
function changeZoom(factor: number) {
  if (!controls) return;
  if (camera === orthographic) {
    camera.zoom = clamp(camera.zoom * factor, 0.5, 18);
    camera.updateProjectionMatrix();
  } else {
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(clamp(offset.length() / factor, 0.075, 3.5));
    camera.position.copy(controls.target).add(offset);
  }
  controls.update();
  project();
}
function north() {
  if (!controls) return;
  const d = camera.position.clone().sub(controls.target);
  camera.position.set(0, d.y, Math.hypot(d.x, d.z)).add(controls.target);
  controls.update();
  project();
}
function pan(dx: number, dy: number) {
  if (!controls) return;
  const d = new T.Vector3(dx * 0.04, 0, dy * 0.04);
  camera.position.add(d);
  controls.target.add(d);
  controls.update();
  project();
}
function cinematic() {
  cancelAnimationFrame(anim);
  let previous = 0;
  const tick = (now: number) => {
    if (!props.cinema || !props.motion || document.hidden || !controls) return;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.38;
    controls.update(previous ? Math.min(0.05, (now - previous) / 1000) : 0);
    controls.autoRotate = false;
    previous = now;
    anim = requestAnimationFrame(tick);
  };
  if (ctx && props.cinema && props.motion && !document.hidden)
    anim = requestAnimationFrame(tick);
}
function visibility() {
  if (!ctx) return;
  if (document.hidden) {
    ctx.renderer.loop.stop();
    cancelAnimationFrame(transition);
  } else {
    ctx.renderer.loop.start();
    project();
  }
  cinematic();
}
function lost(e: Event) {
  e.preventDefault();
  emit("error");
}
async function ready(context: TresContext) {
  ctx = context;
  try {
    ctx.renderer.instance.domElement.addEventListener("webglcontextlost", lost);
    lights = [
      new T.AmbientLight(0xffffff, 1.85),
      new T.DirectionalLight(0xfff8ed, 1.1),
    ];
    lights[1]!.position.set(-1, 2, -1);
    ctx.scene.value.add(...lights);
    mesh = new T.Mesh(
      new T.PlaneGeometry(),
      new T.MeshLambertMaterial({ color: 0xffffff }),
    );
    mesh.visible = false;
    ctx.scene.value.add(mesh);
    configure();
    observed = new ResizeObserver(size);
    observed.observe(frame.value!);
    const img = new Image();
    img.src = "/maps/leonida/heightmap-preview.png";
    await img.decode();
    if (destroyed) return;
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const painter = c.getContext("2d", { willReadFrequently: true })!;
    painter.drawImage(img, 0, 0);
    heights = painter.getImageData(0, 0, c.width, c.height);
    geometry();
    await texture();
    if (destroyed) return;
    mesh.visible = true;
    project();
    if (props.motion && camera === perspective && controls && !props.cinema) {
      const d = camera.position.length(),
        start = performance.now();
      const tilt = (now: number) => {
        if (destroyed || !controls) return;
        const t = clamp((now - start) / 340, 0, 1),
          angle = 0.615 * (1 - (1 - t) ** 3);
        camera.position
          .set(0, Math.cos(angle) * d, Math.sin(angle) * d)
          .add(controls.target);
        controls.update();
        if (t < 1) transition = requestAnimationFrame(tilt);
      };
      transition = requestAnimationFrame(tilt);
    }
    document.addEventListener("visibilitychange", visibility);
    cinematic();
    emit("loaded");
  } catch {
    if (!destroyed) emit("error");
  }
}
watch(() => props.places, project);
watch(() => props.relief, applyRelief);
watch(() => props.ortho, configure);
watch(() => [props.motion, props.cinema], cinematic);
watch(
  () => props.quality,
  () => {
    geometry();
    if (mesh) texture().catch(() => emit("error"));
  },
);
onBeforeUnmount(() => {
  destroyed = true;
  version++;
  cancelAnimationFrame(anim);
  cancelAnimationFrame(transition);
  document.removeEventListener("visibilitychange", visibility);
  observed?.disconnect();
  controls?.dispose();
  ctx?.renderer.instance.domElement.removeEventListener(
    "webglcontextlost",
    lost,
  );
  if (mesh) {
    ctx?.scene.value.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  tex?.dispose();
  ctx?.scene.value.remove(...lights);
});
defineExpose({ changeZoom, focusPlace, reset, north, pan });
</script>
<template>
  <div ref="frame" class="terrain">
    <TresCanvas
      :camera="perspective"
      render-mode="on-demand"
      :dpr="[1, qualityProfiles[quality].dpr]"
      :clear-color="cinema ? '#16343c' : '#237582'"
      :tone-mapping="T.NoToneMapping"
      @ready="ready"
      @error="emit('error')"
    />
  </div>
</template>
