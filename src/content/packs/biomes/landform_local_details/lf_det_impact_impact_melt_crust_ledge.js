/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_impact_impact_melt_crust_ledge.js
 * Wave BLD-LANDFORM-DETAIL-42 | Slice L02 | Impact Geology Local Detail 5/5
 * `lf_det_impact_impact_melt_crust_ledge` (星陨熔壳阶状岩台 / Impact Melt Crust Ledge)
 *
 * True-scale local impact-geology outcrop (5.00m x 2.50m x 3.50m at 0.0625m/voxel):
 * - Broad two-tier stepped ledge of pale-buff fractured basement rock grounded at y = 0.
 * - Draped by a thick, quenched dark impact-melt crust (`slate` / `glaze`) sculpted with
 *   ropy curved pahoehoe-like flow wrinkles, deeply etched polygonal cooling cracks
 *   exposing oxidized red-ochre substrate beneath, and subtle iron-nickel glint flecks.
 * - Solidified melt lobes frozen mid-cascade over the front lip down onto the lower apron,
 *   forming 100% connected solid geometry.
 * - Strictly dry-shell, zero water, zero emissive flames/smoke.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_impact_impact_melt_crust_ledge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625;
const DIM_X = 80; // 5.00m
const DIM_Y = 40; // 2.50m
const DIM_Z = 56; // 3.50m

const MATERIAL_KEYS = ['stone', 'slate', 'sandstone', 'glaze', 'iron', 'ash'];

function hash2(x, z, seed = 173) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 331) {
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

// Voronoi edge distance for polygonal cooling cracks across the melt crust
const CELL_PTS = [];
for (let i = 0; i < 28; i++) {
  CELL_PTS.push([
    6 + hash2(i, 1, 907) * 68,
    6 + hash2(i, 2, 907) * 44,
  ]);
}

function crackEdgeDist(x, z) {
  let d1 = 999, d2 = 999;
  for (let i = 0; i < CELL_PTS.length; i++) {
    const d = Math.hypot(x - CELL_PTS[i][0], z - CELL_PTS[i][1]);
    if (d < d1) {
      d2 = d1;
      d1 = d;
    } else if (d < d2) {
      d2 = d;
    }
  }
  return d2 - d1;
}

function basementColor(x, y, z) {
  const band = Math.floor((y + Math.sin(x * 0.16) * 1.1) / 3.2);
  const palette = [0x8f8576, 0x766d60, 0xa89d8c, 0x82786a];
  let col = palette[((band % palette.length) + palette.length) % palette.length];
  col = shade(col, 0.92 + hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3), 401) * 0.16);
  if (y <= 2) col = mixHex(col, 0x564e44, 0.35);
  return col;
}

export function build(opts = {}) {
  const g = createCanonicalGrid(DIM_X, DIM_Y, DIM_Z);

  // 1. Grounded lower fractured basement apron + outer rim (y = 0..6)
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 3; z < DIM_Z - 3; z++) {
      const dx = (x - 40) / 37;
      const dz = (z - 28) / 24;
      const dist = Math.hypot(dx, dz) + 0.06 * Math.sin(Math.atan2(dz, dx) * 5 + 0.4);
      if (dist > 1.01) continue;
      const h = Math.max(1, Math.round(2 + (1 - dist) * 4.2 + (hash2(x, z, 83) - 0.5) * 1.0));
      for (let y = 0; y <= h; y++) {
        setCell(g, x, y, z, basementColor(x, y, z), y === h && dist > 0.85 ? 'ash' : 'stone');
      }
    }
  }

  // 2. Stepped upper pale basement rock bench (rear-half plateau with overhanging lip)
  const benchLipZ = (x) => 27 + Math.sin(x * 0.12) * 3.8 + Math.cos(x * 0.27) * 1.8;

  for (let x = 6; x < DIM_X - 6; x++) {
    const lip = benchLipZ(x);
    const nx = (x - 40) / 33;
    const benchH = Math.round(20 + (1 - nx * nx) * 5.0 + Math.sin(x * 0.19) * 1.5);
    for (let z = 6; z <= Math.min(DIM_Z - 8, Math.ceil(lip + 2)); z++) {
      const nz = (z - 17) / 11;
      if (nx * nx * 0.92 + nz * nz * 0.88 > 1.02) continue;

      const isOverhangZone = z >= lip - 1;
      const yStart = isOverhangZone ? 10 : 1; // recessed notch underneath front lip
      for (let y = yStart; y <= benchH; y++) {
        let col = basementColor(x, y, z);
        if (y === benchH - 1 || y === benchH) {
          col = mixHex(col, 0x7e4a32, 0.32); // baked oxidized substrate under melt
        }
        setCell(g, x, y, z, col, y === benchH ? 'sandstone' : 'stone');
      }
      // Solid interior support column directly behind the lip so bench is deeply grounded
      if (z < lip - 1 && z > lip - 6) {
        for (let y = 1; y < 11; y++) {
          setCell(g, x, y, z, shade(basementColor(x, y, z), 0.78), 'stone');
        }
      }
    }
  }

  // 3. Quenched dark impact-melt crust draped over upper bench (ropy folds + cooling cracks)
  for (let x = 7; x < DIM_X - 7; x++) {
    const lip = benchLipZ(x);
    const nx = (x - 40) / 32;
    const benchH = Math.round(20 + (1 - nx * nx) * 5.0 + Math.sin(x * 0.19) * 1.5);

    for (let z = 6; z <= Math.min(DIM_Z - 7, Math.ceil(lip + 3)); z++) {
      const nz = (z - 17) / 11;
      if (nx * nx * 0.94 + nz * nz * 0.90 > 1.0) continue;

      // Ropy pahoehoe-like arc wrinkles radiating forward from (40, 10)
      const rad = Math.hypot((x - 40) * 0.75, z - 8);
      const rope = Math.sin(rad * 1.15);
      const crackD = crackEdgeDist(x, z);
      const isCrack = crackD < 1.15;

      const crustThick = isCrack ? 1 : (2 + (rope > 0.25 ? 2 : (rope > -0.35 ? 1 : 0)));
      const yTop = benchH + crustThick;

      for (let y = benchH + 1; y <= yTop; y++) {
        if (isCrack && y > benchH + 1) continue; // deep polygonal crack groove
        let col;
        let mat = 'slate';
        if (isCrack) {
          col = mixHex(0x7e4a32, 0x98623d, hash2(x, z, 223));
          mat = 'sandstone';
        } else if (rope > 0.45 && y === yTop) {
          // Lustrous glazed ridge crest along ropy flow folds
          col = mixHex(0x4e545e, 0x626e7c, hash2(Math.floor(x / 2), Math.floor(z / 2), 311));
          mat = 'glaze';
        } else {
          col = mixHex(0x2d3036, 0x3e434c, hash3(Math.floor(x / 2), y, Math.floor(z / 2), 457));
          mat = 'slate';
        }
        // Subtle metallic iron-nickel fleck glints
        if (!isCrack && y === yTop && hash3(x, y, z, 991) > 0.94) {
          col = 0x8e949c;
          mat = 'iron';
        }
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 4. Lower quenched impact-melt apron pool frozen across the front terrace
  for (let x = 10; x < DIM_X - 10; x++) {
    const lip = benchLipZ(x);
    for (let z = Math.floor(lip - 1); z < DIM_Z - 7; z++) {
      const dx = (x - 40) / 29;
      const dz = (z - 38) / 13;
      const d = Math.hypot(dx, dz) + 0.08 * Math.sin(x * 0.3);
      if (d > 1.0) continue;

      const rad = Math.hypot((x - 40) * 0.72, z - 24);
      const rope = Math.sin(rad * 1.05);
      const crackD = crackEdgeDist(x + 11, z + 7);
      const isCrack = crackD < 1.1;
      const baseY = 5;
      const thick = isCrack ? 1 : (2 + (rope > 0.35 ? 2 : 1));
      for (let y = baseY; y <= baseY + thick; y++) {
        let col = isCrack
          ? mixHex(0x7e4a32, 0x98623d, hash2(x, z, 557))
          : (rope > 0.45 && y === baseY + thick ? 0x56606e : 0x333740);
        const mat = isCrack ? 'sandstone' : (rope > 0.45 && y === baseY + thick ? 'glaze' : 'slate');
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 5. Frozen melt cascade lobes spilling over the front lip down to the lower apron
  const cascades = [
    { x: 20, width: 3 },
    { x: 32, width: 4 },
    { x: 45, width: 5 },
    { x: 58, width: 3 },
  ];
  for (const c of cascades) {
    const lip = benchLipZ(c.x);
    const nx = (c.x - 40) / 32;
    const topY = Math.round(21 + (1 - nx * nx) * 5.0 + Math.sin(c.x * 0.19) * 1.5);
    const pts = [
      [c.x, topY + 2, Math.round(lip - 2)],
      [c.x, topY + 1, Math.round(lip + 2)],
      [c.x + Math.round(Math.sin(c.x) * 1.5), Math.round(topY * 0.65), Math.round(lip + 4)],
      [c.x, Math.round(topY * 0.42), Math.round(lip + 5)],
      [c.x, 7, Math.round(lip + 7)],
      [c.x, 5, Math.round(lip + 9)],
    ];
    for (let dx = -Math.floor(c.width / 2); dx <= Math.floor(c.width / 2); dx++) {
      const shifted = pts.map(([px, py, pz]) => [px + dx, py, pz]);
      strand(g, shifted, (x, y) => {
        const cord = Math.sin(y * 0.9 + dx * 0.6);
        return cord > 0.4 ? 0x586270 : (cord > -0.3 ? 0x353a44 : 0x262930);
      }, 1, (dx === 0) ? 'glaze' : 'slate');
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
  name: 'Impact Melt Crust Ledge',
  nameZh: '星陨熔壳阶状岩台',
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
