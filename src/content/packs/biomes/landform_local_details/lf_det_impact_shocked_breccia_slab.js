/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_impact_shocked_breccia_slab.js
 * Wave BLD-LANDFORM-DETAIL-42 | Slice L02 | Impact Geology Local Detail 2/5
 * `lf_det_impact_shocked_breccia_slab` (冲击角砾大块岩板 / Shocked Breccia Slab)
 *
 * True-scale local impact-geology outcrop (4.375m x 2.875m x 3.125m at 0.0625m/voxel):
 * - Massive tilted slab of polymict impact breccia resting solidly inside a grounded
 *   rubble and shocked-regolith apron at y = 0.
 * - Broad front fracture plane cleanly exposes sharply angular multi-colored clasts
 *   (pale quartz-feldspar granite, charcoal basalt, ochre sandstone, terracotta ironstone,
 *   blue-grey slate) cemented inside a fine-grained grey-taupe shocked matrix, plus dark
 *   vitreous impact-melt blebs (`glaze`).
 * - Crisp diagonal tectonic/shock fault cracks slice across the slab with minor vertical
 *   step offset, braced by a secondary wedged breccia block fused solidly at the base.
 * - Strictly dry-shell, zero water, zero emissive flames/smoke, 100% connected solid.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_impact_shocked_breccia_slab';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625;
const DIM_X = 70; // 4.375m
const DIM_Y = 46; // 2.875m
const DIM_Z = 50; // 3.125m

const MATERIAL_KEYS = ['stone', 'slate', 'sandstone', 'glaze', 'ash', 'soil'];

function hash2(x, z, seed = 131) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 263) {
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

// Deterministic polymict angular clast centers distributed throughout the slab volume
function generateClasts() {
  const clasts = [];
  const types = [
    { col: 0xd5cebe, mat: 'ash', weight: 0.24 },       // pale shocked granite/quartz
    { col: 0xb48853, mat: 'sandstone', weight: 0.22 }, // ochre sandstone
    { col: 0x98543d, mat: 'sandstone', weight: 0.16 }, // terracotta ironstone
    { col: 0x3b3e44, mat: 'slate', weight: 0.18 },     // charcoal basalt clast
    { col: 0x596672, mat: 'slate', weight: 0.11 },     // blue-grey meta-slate
    { col: 0x262b33, mat: 'glaze', weight: 0.09 },     // quenched impact-melt bleb
  ];
  const pickType = (r) => {
    let acc = 0;
    for (const tp of types) {
      acc += tp.weight;
      if (r <= acc) return tp;
    }
    return types[0];
  };

  for (let i = 0; i < 64; i++) {
    const cx = 10 + hash2(i, 1, 701) * 48;
    const cy = 5 + hash2(i, 2, 701) * 33;
    const cz = 14 + hash2(i, 3, 701) * 24;
    const size = 2.0 + Math.pow(hash2(i, 4, 701), 1.4) * 4.4;
    const tp = pickType(hash2(i, 5, 701));
    // Random orientation normals for sharp angular Manhattan/octahedral facet clipping
    const ax = hash2(i, 6, 701) * 0.7 + 0.6;
    const ay = hash2(i, 7, 701) * 0.7 + 0.6;
    const az = hash2(i, 8, 701) * 0.7 + 0.6;
    clasts.push({
      x: cx, y: cy, z: cz, r: size,
      ax, ay, az,
      col: tp.col, mat: tp.mat,
      meltRim: tp.mat === 'glaze',
      rot: hash2(i, 9, 701) * Math.PI,
    });
  }
  return clasts;
}

const CLASTS = generateClasts();

function sampleBreccia(x, y, z) {
  // Check fault offset plane crossing diagonally
  const faultVal = (x - 36) * 0.72 + (y - 20) * 0.68 - 2.0;
  const sx = faultVal > 0 ? x : x + 1.5;
  const sy = faultVal > 0 ? y : y - 2.0;

  // Fine-grained shocked matrix base
  const mNoise = hash3(Math.floor(sx / 2), Math.floor(sy / 2), Math.floor(z / 2), 911);
  let col = mixHex(0x5c5955, 0x7a756f, mNoise);
  let mat = 'stone';

  // Dark planar fault gouge seam
  if (Math.abs(faultVal) < 0.85) {
    return { col: 0x383430, mat: 'slate', isFault: true };
  }

  // Test angular clasts (using rotated L-inf / L1 blend for sharp breccia facets)
  let bestScore = 999;
  let hit = null;
  for (let i = 0; i < CLASTS.length; i++) {
    const c = CLASTS[i];
    const dx = sx - c.x;
    const dy = sy - c.y;
    const dz = z - c.z;
    if (Math.abs(dx) > c.r * 1.4 || Math.abs(dy) > c.r * 1.4 || Math.abs(dz) > c.r * 1.4) continue;
    const cos = Math.cos(c.rot);
    const sin = Math.sin(c.rot);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    const l1 = Math.abs(rx) * c.ax + Math.abs(ry) * c.ay + Math.abs(dz) * c.az;
    const linf = Math.max(Math.abs(rx) * c.ax, Math.abs(ry) * c.ay, Math.abs(dz) * c.az);
    const dist = (l1 * 0.42 + linf * 0.58) / c.r;
    if (dist <= 1.0 && dist < bestScore) {
      bestScore = dist;
      hit = c;
    }
  }

  if (hit) {
    const inner = bestScore < 0.72;
    col = inner ? hit.col : mixHex(hit.col, 0x3d3935, 0.28);
    if (hit.meltRim && inner) {
      col = mixHex(hit.col, 0x4b5c66, 0.25);
    }
    mat = hit.mat;
  } else {
    // Minor pale quartz dust specking inside matrix
    if (hash3(x, y, z, 443) > 0.90) {
      col = mixHex(col, 0xa8a092, 0.35);
    }
  }

  return { col, mat, isFault: false };
}

export function build(opts = {}) {
  const g = createCanonicalGrid(DIM_X, DIM_Y, DIM_Z);
  const cx = 35;
  const cz = 25;

  // 1. Grounded rubble and shocked-regolith apron at y = 0..5
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      const dx = (x - cx) / 31;
      const dz = (z - cz) / 22;
      const angle = Math.atan2(dz, dx);
      const dist = Math.hypot(dx, dz) + 0.08 * Math.sin(angle * 4 - 0.5);
      if (dist > 1.0) continue;
      const h = Math.max(1, Math.round(1 + (1 - dist) * 4.5 + (hash2(x, z, 51) - 0.5) * 1.4));
      for (let y = 0; y <= h; y++) {
        const s = hash2(Math.floor(x / 2), Math.floor(z / 2), 97);
        const col = y === h ? mixHex(0x746b5e, 0x928776, s) : mixHex(0x524c44, 0x6b6358, s);
        const mat = dist > 0.78 ? 'ash' : (y === 0 ? 'slate' : 'soil');
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Massive tilted faulted polymict breccia slab (sloping backward toward -z)
  for (let x = 7; x < DIM_X - 9; x++) {
    for (let y = 1; y < DIM_Y - 3; y++) {
      const nx = (x - 32) / 25;
      // Asymmetric jagged slab top profile with fault step near x=36
      const faultStep = x > 36 ? -4 : 0;
      const topY = 39 + faultStep - Math.pow(Math.max(0, Math.abs(nx) - 0.25), 1.4) * 28
        + Math.sin(x * 0.26) * 2.2 + Math.cos(x * 0.58) * 1.2;
      if (y > topY) continue;

      // Taper slightly left and right so slab has a bold fractured monolithic outline
      const sideMargin = 0.92 + 0.10 * Math.sin(y * 0.25) - (y > 26 ? (y - 26) * 0.018 : 0);
      if (Math.abs(nx) > sideMargin) continue;

      // Tilt the slab back as y rises: base front around z=35, top front around z=22
      const zTilt = 32 - (y - 4) * 0.30;
      const halfThick = 7.8 + Math.sin(x * 0.22 + y * 0.15) * 1.4 - (y > 30 ? (y - 30) * 0.25 : 0);
      const zMin = Math.max(6, Math.floor(zTilt - halfThick));
      const zMax = Math.min(DIM_Z - 5, Math.ceil(zTilt + halfThick));

      for (let z = zMin; z <= zMax; z++) {
        // Carve a crisp recessed diagonal fault line across the front face
        const faultDist = Math.abs((x - 36) * 0.72 + (y - 20) * 0.68 - 2.0);
        if (z >= zMax - 1 && faultDist < 0.95) continue;

        const sample = sampleBreccia(x, y, z);
        let col = sample.col;
        if (y <= 3) col = mixHex(col, 0x47413b, (4 - y) * 0.14);
        // Subtle sun-bleached dust on the upper edge of the slab
        if (y >= topY - 1.5 && !sample.isFault) col = mixHex(col, 0xc0b5a0, 0.24);
        setCell(g, x, y, z, col, sample.mat);
      }
    }
  }

  // 3. Secondary wedged breccia support block fused to the right-front base
  for (let x = 44; x < 62; x++) {
    for (let z = 25; z < 41; z++) {
      const dx = (x - 53) / 9;
      const dz = (z - 33) / 8;
      if (dx * dx + dz * dz > 1.05) continue;
      const topY = Math.round(16 - dx * 3.5 + (1 - Math.hypot(dx, dz)) * 5.0 + Math.sin(x * 0.5) * 1.2);
      for (let y = 1; y <= topY; y++) {
        const sample = sampleBreccia(x - 16, y + 6, z - 4);
        setCell(g, x, y, z, shade(sample.col, 0.95), sample.mat);
      }
    }
  }

  // 4. Low angular left-front buttress boulder grounding the slab
  for (let x = 8; x < 24; x++) {
    for (let z = 28; z < 43; z++) {
      const dx = (x - 16) / 8;
      const dz = (z - 35.5) / 7.5;
      if (dx * dx + dz * dz > 1.02) continue;
      const topY = Math.round(10 + (1 - Math.hypot(dx, dz)) * 4.5 + Math.cos(z * 0.6) * 1.2);
      for (let y = 1; y <= topY; y++) {
        const sample = sampleBreccia(x + 8, y + 2, z - 6);
        setCell(g, x, y, z, shade(sample.col, 0.92), sample.mat);
      }
    }
  }

  // 5. Rear bedrock shoulder bracing the slab from behind (solid silhouette from all 360 angles)
  for (let x = 14; x < 48; x++) {
    for (let z = 7; z < 23; z++) {
      const dx = (x - 30) / 17;
      const dz = (z - 15) / 8.5;
      const d = dx * dx + dz * dz;
      if (d > 1.05) continue;
      const topY = Math.round((1 - d) * 20 + 6 + Math.sin(x * 0.35 + z * 0.4) * 1.5);
      for (let y = 1; y <= topY; y++) {
        const band = Math.floor((y + x * 0.1) / 3.5);
        const col = shade((band & 1) ? 0x5c5854 : 0x6e6860, 0.90 + hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 823) * 0.18);
        setCell(g, x, y, z, col, (band & 1) ? 'slate' : 'stone');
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
  name: 'Shocked Impact Breccia Slab',
  nameZh: '冲击角砾大块岩板',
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
