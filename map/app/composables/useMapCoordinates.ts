export interface UV {
  u: number;
  v: number;
}
export interface Place {
  id: string;
  name: string;
  category: string;
  coordinates: UV;
  description: string | null;
  source: string;
  verificationStatus: string;
  visited: boolean;
}
export interface Pin {
  place: Place;
  x: number;
  y: number;
  count: number;
}
export const WIDTH = 11738,
  HEIGHT = 16384,
  ASPECT = WIDTH / HEIGHT;
export const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
export const pixelsToMap = (x: number, y: number): UV => ({
  u: clamp(x / (WIDTH - 1), 0, 1),
  v: clamp(y / (HEIGHT - 1), 0, 1),
});
export const mapToPixels = ({ u, v }: UV) => ({
  x: u * (WIDTH - 1),
  y: v * (HEIGHT - 1),
});
export const mapToTexture = ({ u, v }: UV) => ({ u, v: 1 - v });
export const mapToWorld = ({ u, v }: UV, height = 0) => ({
  x: (u - 0.5) * ASPECT,
  y: height,
  z: v - 0.5,
});
export const worldToMap = (x: number, z: number): UV => ({
  u: x / ASPECT + 0.5,
  v: z + 0.5,
});
export function sampleHeight(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  point: UV,
) {
  const x = clamp(point.u, 0, 1) * (w - 1),
    y = clamp(point.v, 0, 1) * (h - 1),
    ix = Math.floor(x),
    iy = Math.floor(y);
  const at = (i: number, j: number) =>
    data[4 * (Math.min(j, h - 1) * w + Math.min(i, w - 1))]! / 255;
  return (
    (at(ix, iy) * (1 - x + ix) + at(ix + 1, iy) * (x - ix)) * (1 - y + iy) +
    (at(ix, iy + 1) * (1 - x + ix) + at(ix + 1, iy + 1) * (x - ix)) * (y - iy)
  );
}
export const qualityProfiles = {
  baixa: { n: 96, dpr: 1 },
  media: { n: 192, dpr: 1.5 },
  alta: { n: 320, dpr: 2 },
};
export type Quality = keyof typeof qualityProfiles;
export const categories: Record<string, string> = {
  city: "Cidades",
  county: "Condados",
  airport: "Aeroportos",
  highway: "Rodovias",
  island: "Ilhas",
  nature: "Regiões naturais",
  landmark: "Pontos turísticos",
  mission: "Missões",
  collectible: "Colecionáveis",
  property: "Propriedades",
  custom: "Personalizados",
};
export const symbols: Record<string, string> = {
  city: "●",
  county: "◇",
  airport: "✈",
  highway: "═",
  island: "◈",
  nature: "▲",
  landmark: "★",
};
export function filterPlaces(places: Place[], query: string, category: string) {
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  return places.filter(
    (p) =>
      (!category || p.category === category) &&
      fold(p.name).includes(fold(query.trim())),
  );
}
export function clusterPins(pins: Pin[], selected: string, limit = 35) {
  const result: Pin[] = [];
  for (const pin of pins) {
    if (pin.place.id === selected) {
      result.push({ ...pin });
      continue;
    }
    const near = result.find(
      (p) =>
        p.place.id !== selected && Math.hypot(p.x - pin.x, p.y - pin.y) < limit,
    );
    if (near) near.count++;
    else result.push({ ...pin });
  }
  return result;
}
export function readSaved(storage: Pick<Storage, "getItem">) {
  try {
    const s = JSON.parse(storage.getItem("leonida.atlas.v1") || "{}");
    return {
      visited: Array.isArray(s.visited)
        ? s.visited.filter((x: unknown) => typeof x === "string")
        : [],
      quality: Object.hasOwn(qualityProfiles, s.quality)
        ? (s.quality as Quality)
        : null,
      motion: typeof s.motion === "boolean" ? s.motion : null,
    };
  } catch {
    return { visited: [], quality: null, motion: null };
  }
}
