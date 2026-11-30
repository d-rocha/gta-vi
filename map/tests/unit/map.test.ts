import test from "node:test";
import assert from "node:assert/strict";
import {
  pixelsToMap,
  mapToPixels,
  mapToWorld,
  worldToMap,
  mapToTexture,
  filterPlaces,
  sampleHeight,
  clusterPins,
  qualityProfiles,
  readSaved,
} from "../../app/composables/useMapCoordinates.ts";
const point = { u: 0.5, v: 0.25 };
test("coordenadas e limites", () => {
  const p = mapToPixels(point);
  assert.deepEqual(pixelsToMap(p.x, p.y), point);
  assert.deepEqual(pixelsToMap(-1, 99999), { u: 0, v: 1 });
  assert.deepEqual(mapToTexture(point), { u: 0.5, v: 0.75 });
  const pos = mapToWorld(point, 2);
  assert.deepEqual(worldToMap(pos.x, pos.z), point);
  assert.equal(pos.y, 2);
});
test("altura bilinear e bordas", () => {
  const a = new Uint8ClampedArray(16);
  a[4] = a[12] = 255;
  assert.equal(sampleHeight(a, 2, 2, point), 0.5);
  assert.equal(sampleHeight(a, 2, 2, { u: 2, v: 1 }), 1);
});
test("busca, categoria e agrupamento", () => {
  const p = {
    id: "a",
    category: "city",
    name: "São Paulo",
    coordinates: point,
    source: "map",
    description: null,
    verificationStatus: "checked",
    visited: false,
  };
  assert.equal(filterPlaces([p], "sao", "city").length, 1);
  assert.equal(filterPlaces([p], "sao", "county").length, 0);
  const pin = { place: p, x: 10, y: 10, count: 1 };
  assert.equal(clusterPins([pin, pin], "")[0].count, 2);
  assert.equal(clusterPins([pin, pin], "a").length, 2);
});
test("qualidade e preferências", () => {
  assert.ok(qualityProfiles.alta.n > qualityProfiles.baixa.n);
  assert.deepEqual(readSaved({ getItem: () => "{" }).visited, []);
  assert.equal(
    readSaved({
      getItem: () => '{"quality":"media","visited":["a",5],"motion":false}',
    }).motion,
    false,
  );
});
