/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_impact_terraced_ejecta_boulder.js
 * Wave BLD-LANDFORM-DETAIL-42 | Slice L02 | Impact Geology Local Detail 4/5
 * `lf_det_impact_terraced_ejecta_boulder` (阶梯溅射带巨砾组 / Terraced Ejecta Boulder)
 *
 * True-scale local impact-geology outcrop (4.625m x 3.00m x 3.75m at 0.0625m/voxel):
 * - Grounded U-shaped upturned impact berm / rim-collar and compacted regolith apron at y = 0.
 * - Massive asymmetric terraced ejecta boulder embedded deep inside the berm, sculpted
 *   with crisp horizontal shock-cleavage ledges, fractured vertical faces, shock-bleached
 *   caprock, and iron-oxide joint staining.
 * - Two smaller satellite ejecta boulders wedged solidly into the flanking berm arms.
 * - Strictly dry-shell, zero water, zero emissive flames/smoke, 100% connected solid.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_impact_terraced_ejecta_boulder';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625;
const DIM_X = 74; // 4.625m
const DIM_Y = 48; // 3.00m
const DIM_Z = 60; // 3.75m

const MATERIAL_KEYS = ['stone', 'slate', 'sandstone', 'soil', 'ash', 'glaze'];

function hash2(x, z, seed = 191) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return ((Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k));
}

function shade(hex, f) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function createCanonicalGrid(w, h, d) {
  const g = grid(w, h, d, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function setCell(g, x, y, z, color, matKey = 'stone') {
  const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, matKey);
}

function boulderColor(x, y, z, topY) {
  const band = Math.floor((y + x * 0.04) / 5);
  const palette = [0x54504d, 0x6c6660, 0x474442, 0x7b7369, 0x5f5b58];
  let col = palette[((band % palette.length) + palette.length) % palette.length];
  const n = hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3), 521);
  col = shade(col, 0.90 + n * 0.20);
  // Subtle dark impact-melt speckles
  if (hash3(x, y, z, 619) > 0.93) {
    return { col: 0x32343a, mat: 'glaze' };
  }
  // Iron-oxide joint stain along terrace breaks
  if ((y % 7 === 0 || y % 7 === 1) && n > 0.35) {
    col = mixHex(col, 0x8d5b3c, 0.42);
  }
  // Shock-bleached dusty cap on terrace tops
  if (y >= topY - 1.5) {
    col = mixHex(col, 0x9b8870, 0.38);
    return { col, mat: 'sandstone' };
  }
  return { col, mat: (band & 1) ? 'slate' : 'stone' };
}

export function build(opts = {}) {
  const g = createCanonicalGrid(DIM_X, DIM_Y, DIM_Z);
  const cx = 37;
  const cz = 30;

  // 1. Grounded upturned ejecta berm & radial regolith collar (y = 0..10)
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      const dx = (x - cx) / 33;
      const dz = (z - cz) / 26;
      const dist = Math.hypot(dx, dz);
      const angle = Math.atan2(dz, dx);
      if (dist > 1.0 + 0.06 * Math.sin(angle * 5)) continue;

      // Annular berm ridge strongest around back/sides (U-shape opening slightly to front)
      const bermMask = Math.exp(-Math.pow((dist - 0.68) / 0.22, 2));
      const arcWeight = 0.55 + 0.45 * (1 - Math.max(0, Math.sin(angle))); // higher in back/sides
      const floorH = 2.0 + (1 - dist) * 2.0;
      const bermH = floorH + bermMask * arcWeight * 6.8 + (hash2(x, z, 71) - 0.5) * 1.1;
      const h = Math.max(1, Math.round(bermH));

      for (let y = 0; y <= h; y++) {
        const s = hash2(Math.floor(x / 2), Math.floor(z / 2), 181);
        let col = mixHex(0x635547, 0x82725e, s);
        let mat = 'soil';
        if (y === h && bermMask > 0.35) {
          col = mixHex(col, 0x9b8b72, 0.35);
          mat = 'ash';
        } else if (y <= 1) {
          col = mixHex(0x4a433c, 0x5c5349, s);
          mat = 'stone';
        }
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Hero terraced ejecta boulder (stepped cantilevered shock-cleavage slabs)
  const tiers = [
    // bottom base anchor embedded into the berm
    { cx: 36, cz: 30, y0: 2, y1: 14, rx: 19, rz: 15, skewX: 0.0, colShift: 0.90 },
    // mid-lower broad terrace
    { cx: 34, cz: 29, y0: 14, y1: 24, rx: 16.5, rz: 13, skewX: -0.04, colShift: 0.96 },
    // mid-upper cantilevered terrace
    { cx: 37, cz: 28, y0: 24, y1: 34, rx: 13.5, rz: 10.5, skewX: 0.06, colShift: 1.02 },
    // upper fractured caprock plateau
    { cx: 35, cz: 27, y0: 34, y1: 42, rx: 9.2, rz: 7.4, skewX: -0.05, colShift: 1.06 },
  ];

  for (const t of tiers) {
    for (let y = t.y0; y <= t.y1; y++) {
      const yt = (y - t.y0) / Math.max(1, t.y1 - t.y0);
      // Slight inward bevel at top lip of each terrace for sharp stepped readability
      const bevel = yt > 0.85 ? (1 - (yt - 0.85) * 0.65) : 1.0;
      const rx = t.rx * bevel;
      const rz = t.rz * bevel;
      const cxT = t.cx + (y - t.y0) * t.skewX;

      for (let x = Math.floor(cxT - rx - 2); x <= Math.ceil(cxT + rx + 2); x++) {
        for (let z = Math.floor(t.cz - rz - 2); z <= Math.ceil(t.cz + rz + 2); z++) {
          const dx = (x - cxT) / rx;
          const dz = (z - t.cz) / rz;
          const ang = Math.atan2(dz, dx);
          // Crisp angular blockiness rather than smooth oval
          const facet = 0.09 * Math.cos(ang * 4 + 0.5) + 0.06 * Math.sin(ang * 7 - y * 0.15);
          const dist = Math.hypot(dx, dz) + facet;
          if (dist > 1.0) continue;

          const { col, mat } = boulderColor(x, y, z, t.y1);
          setCell(g, x, y, z, shade(col, t.colShift), mat);
        }
      }
    }
  }

  // 3. Satellite ejecta boulders wedged solidly into the flanking berm arms
  const satellites = [
    { cx: 18, cz: 36, y0: 2, y1: 16, rx: 8.5, rz: 7.2 },
    { cx: 54, cz: 35, y0: 2, y1: 19, rx: 9.0, rz: 7.6 },
    { cx: 52, cz: 20, y0: 2, y1: 14, rx: 7.2, rz: 6.2 },
  ];
  for (const s of satellites) {
    const midY = (s.y0 + s.y1) * 0.5;
    for (let y = s.y0; y <= s.y1; y++) {
      const yt = (y - s.y0) / Math.max(1, s.y1 - s.y0);
      const stepScale = yt > 0.55 ? 0.78 : 1.0; // mini terrace step on satellite boulders
      const rx = s.rx * stepScale * (0.92 + 0.08 * Math.sin(yt * Math.PI));
      const rz = s.rz * stepScale * (0.92 + 0.08 * Math.sin(yt * Math.PI));
      for (let x = Math.floor(s.cx - rx - 1); x <= Math.ceil(s.cx + rx + 1); x++) {
        for (let z = Math.floor(s.cz - rz - 1); z <= Math.ceil(s.cz + rz + 1); z++) {
          const dx = (x - s.cx) / rx;
          const dz = (z - s.cz) / rz;
          const d = Math.hypot(dx, dz) + 0.1 * Math.sin(x * 0.7 + y * 0.3 - z * 0.6);
          if (d > 1.0) continue;
          const { col, mat } = boulderColor(x + 12, y + (y > midY ? 2 : 0), z, s.y1);
          setCell(g, x, y, z, shade(col, 0.94), mat);
        }
      }
    }
  }

  return finish(ITEM_ID, g, opts, {
    category: 'biome_wonder',
    subGroup: 'impact',
    landformFamily: 'impact',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Terraced Ejecta Boulder Cluster',
  nameZh: '阶梯溅射带巨砾组',
  category: 'biome_wonder',
  subGroup: 'impact',
  landformFamily: 'impact',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual: build,
});

export default entry;
