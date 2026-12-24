/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_impact_vitreous_tektite_ridge.js
 * Wave BLD-LANDFORM-DETAIL-42 | Slice L02 | Impact Geology Local Detail 3/5
 * `lf_det_impact_vitreous_tektite_ridge` (熔融玻璃陨石脊 / Vitreous Tektite Ridge)
 *
 * True-scale local impact-geology outcrop (4.75m x 3.25m x 2.875m at 0.0625m/voxel):
 * - Jagged, asymmetric razorback ridge of dark shock-metamorphosed basaltic host rock
 *   grounded solidly at y = 0 on a scorched dust and rock apron.
 * - Lustrous dark green-obsidian vitreous tektite glass veins (`glass` / `glaze`)
 *   fused along the sharp spine and flowing down the steep flanks as solidified
 *   quenched ribs and teardrop nodules, framed by amber-bronze devitrified borders.
 * - Strictly dry-shell, zero water, zero emissive flames/smoke, 100% connected solid.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_impact_vitreous_tektite_ridge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625;
const DIM_X = 76; // 4.75m
const DIM_Y = 52; // 3.25m
const DIM_Z = 46; // 2.875m

const MATERIAL_KEYS = ['slate', 'stone', 'glaze', 'glass', 'sandstone', 'ash'];

function hash2(x, z, seed = 157) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 293) {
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

function setCell(g, x, y, z, color, matKey = 'slate') {
  const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, matKey);
}

// Compute the sinuous spine Z position and jagged ridge crest height for a given X
function ridgeSpine(x) {
  const u = (x - 38) / 34; // -1..1
  const zSpine = 23 + Math.sin(u * 2.5 + 0.3) * 4.5 + Math.cos(u * 4.1) * 1.4;
  // Three jagged peaks along the ridge
  const p1 = Math.exp(-Math.pow((x - 24) / 9.5, 2)) * 22;
  const p2 = Math.exp(-Math.pow((x - 40) / 11.0, 2)) * 31;
  const p3 = Math.exp(-Math.pow((x - 56) / 8.5, 2)) * 18;
  const baseEnv = Math.max(0, 1 - u * u * 1.05);
  const h = Math.round((10 + Math.max(p1, p2, p3) + (p1 + p2 + p3) * 0.18) * Math.pow(baseEnv, 0.38));
  return { zSpine, h: Math.min(DIM_Y - 5, h) };
}

export function build(opts = {}) {
  const g = createCanonicalGrid(DIM_X, DIM_Y, DIM_Z);

  // 1. Grounded scorched rock apron (y = 0..4)
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 3; z < DIM_Z - 3; z++) {
      const dx = (x - 38) / 35;
      const dz = (z - 23) / 19;
      const dist = Math.hypot(dx, dz) + 0.08 * Math.sin(Math.atan2(dz, dx) * 4 + 0.8);
      if (dist > 1.02) continue;
      const h = Math.max(1, Math.round(1 + (1 - dist) * 3.8 + (hash2(x, z, 67) - 0.5) * 1.2));
      for (let y = 0; y <= h; y++) {
        const s = hash2(Math.floor(x / 2), Math.floor(z / 2), 149);
        const col = y === h
          ? mixHex(0x524c47, 0x6e6258, s)
          : mixHex(0x363433, 0x4b4846, s);
        setCell(g, x, y, z, col, dist > 0.82 ? 'ash' : 'stone');
      }
    }
  }

  // 2. Jagged asymmetric dark basaltic host ridge
  for (let x = 5; x < DIM_X - 5; x++) {
    const { zSpine, h } = ridgeSpine(x);
    if (h < 3) continue;

    for (let y = 1; y <= h; y++) {
      const yt = y / Math.max(1, h);
      // Steep front flank, slightly broader buttressed rear slope
      const frontW = Math.max(1.8, (1 - Math.pow(yt, 0.85)) * 12.5 + 1.8);
      const backW = Math.max(2.0, (1 - Math.pow(yt, 0.72)) * 14.8 + 2.0);
      const zMin = Math.max(3, Math.floor(zSpine - backW));
      const zMax = Math.min(DIM_Z - 4, Math.ceil(zSpine + frontW));

      for (let z = zMin; z <= zMax; z++) {
        const distFromSpine = Math.abs(z - zSpine);
        const edgeDist = z < zSpine ? (backW - distFromSpine) : (frontW - distFromSpine);
        // Faceted rock rib texture along the flanks
        const flute = Math.sin(x * 0.42 + y * 0.12) * 0.8;
        if (edgeDist + flute < 0) continue;

        const blockN = hash3(Math.floor(x / 2), Math.floor(y / 3), Math.floor(z / 2), 409);
        let col = mixHex(0x383635, 0x56514d, blockN);
        let mat = 'slate';

        // Warm scorched-dust striations near lower flanks
        if (yt < 0.30) {
          col = mixHex(col, 0x6d6258, (0.30 - yt) * 1.4);
          mat = 'stone';
        }
        // Subtle vitreous crust along the razor crest
        if (yt > 0.82 && distFromSpine < 2.2) {
          col = mixHex(0x1f332c, 0x3a5d4f, blockN);
          mat = 'glaze';
        }
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 3. Thick fused vitreous tektite glass vein running along the entire razor crest
  const spinePoints = [];
  for (let x = 10; x <= DIM_X - 10; x += 2) {
    const { zSpine, h } = ridgeSpine(x);
    if (h > 4) spinePoints.push([x, h, Math.round(zSpine)]);
  }
  for (let i = 0; i < spinePoints.length - 1; i++) {
    const [x0, y0, z0] = spinePoints[i];
    const [x1, y1, z1] = spinePoints[i + 1];
    // Core dark obsidian-emerald glass ridge bead
    strand(g, [[x0, y0, z0], [x1, y1, z1]], (x, y, z) => {
      const sheen = Math.sin(x * 0.55 + y * 0.4 + z * 0.3);
      return sheen > 0.35 ? 0x3e6656 : (sheen > -0.25 ? 0x26443a : 0x1a2b26);
    }, 1, 'glass');
    // Flanking amber-bronze devitrified melt rim directly bonded to host rock
    strand(g, [[x0, y0 - 2, z0 + 1], [x1, y1 - 2, z1 + 1]], 0x7b5d36, 0, 'sandstone');
    strand(g, [[x0, y0 - 2, z0 - 1], [x1, y1 - 2, z1 - 1]], 0x6f5432, 0, 'sandstone');
  }

  // 4. Cascading quenched tektite glass ribs dripping down front & back flanks (100% solid)
  const veinCols = [18, 25, 34, 41, 49, 57];
  for (let vi = 0; vi < veinCols.length; vi++) {
    const vx = veinCols[vi];
    const { zSpine, h } = ridgeSpine(vx);
    const side = (vi % 2 === 0) ? 1 : 1; // emphasize front showcase face
    const pts = [];
    const steps = 10;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const y = Math.max(2, Math.round(h - t * (h - 2)));
      const frontW = Math.max(1.8, (1 - Math.pow(y / Math.max(1, h), 0.85)) * 12.5 + 1.8);
      const x = Math.round(vx + Math.sin(t * 5.0 + vi * 1.4) * 2.2);
      const z = Math.round(zSpine + side * (frontW * 0.85 + 0.6));
      pts.push([x, y, z]);
    }
    strand(g, pts, (x, y, z) => {
      const glint = Math.sin(y * 0.7 + vi);
      return glint > 0.45 ? 0x3b6454 : (glint > -0.3 ? 0x223c34 : 0x162220);
    }, 1, 'glaze');

    // Rear glass rib on alternating columns for 360 silhouette richness
    if (vi % 2 === 1) {
      const bPts = [];
      for (let s = 0; s <= 8; s++) {
        const t = s / 8;
        const y = Math.max(2, Math.round(h - t * (h - 3)));
        const backW = Math.max(2.0, (1 - Math.pow(y / Math.max(1, h), 0.72)) * 14.8 + 2.0);
        bPts.push([Math.round(vx - Math.cos(t * 4.0 + vi) * 1.8), y, Math.round(zSpine - backW * 0.84)]);
      }
      strand(g, bPts, (x, y) => (y % 4 === 0 ? 0x34594a : 0x1f362e), 1, 'glaze');
    }
  }

  // 5. Fused teardrop/dumbbell tektite nodules embedded on the lower apron (grounded)
  const nodules = [
    { x: 22, y: 4, z: 34, rx: 3.5, ry: 2.5, rz: 3.0 },
    { x: 38, y: 5, z: 36, rx: 4.5, ry: 3.0, rz: 3.5 },
    { x: 52, y: 4, z: 33, rx: 3.2, ry: 2.2, rz: 2.8 },
    { x: 30, y: 4, z: 12, rx: 3.8, ry: 2.6, rz: 3.2 },
    { x: 47, y: 4, z: 13, rx: 3.6, ry: 2.4, rz: 2.8 },
  ];
  for (const n of nodules) {
    for (let x = Math.floor(n.x - n.rx); x <= Math.ceil(n.x + n.rx); x++) {
      for (let z = Math.floor(n.z - n.rz); z <= Math.ceil(n.z + n.rz); z++) {
        for (let y = 1; y <= Math.ceil(n.y + n.ry); y++) {
          const d = Math.hypot((x - n.x) / n.rx, (y - n.y * 0.5) / n.ry, (z - n.z) / n.rz);
          if (d <= 1.0) {
            const col = d > 0.72 ? shade(0x3a6152, 0.92 + hash3(x, y, z, 77) * 0.16) : 0x1c2e28;
            setCell(g, x, y, z, col, d > 0.78 ? 'glass' : 'glaze');
          }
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
  name: 'Vitreous Tektite Melt Ridge',
  nameZh: '熔融玻璃陨石脊',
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
