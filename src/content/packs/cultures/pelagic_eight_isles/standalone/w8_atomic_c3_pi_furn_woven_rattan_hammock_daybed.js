/**
 * @file src/content/packs/cultures/pelagic_eight_isles/standalone/w8_atomic_c3_pi_furn_woven_rattan_hammock_daybed.js
 * Wave-26D HARD_REJECT_REBUILD:
 * `c3_pi_furn_woven_rattan_hammock_daybed` (海风藤编椰木凉席歇脚榻)
 * - Upgraded from 0.028m -> 0.018m (<= 0.020m furnishing bar)
 * - Replaced floating disconnected cradle with stout twin palm-wood A-frame end posts,
 *   continuous floor skids, longitudinal spine rail, diagonal knee braces, taut suspension
 *   ropes, hardwood spreader bars, curved woven rattan bed, bolster pillow, and draped throw.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c3_pi_furn_woven_rattan_hammock_daybed';
export const ASSET_ID = entryId;

const VOXEL_SIZE_M = 0.018;
const DIM_X = 124;
const DIM_Y = 64;
const DIM_Z = 60;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'fabric',
  'endgrain',
  'leather',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'hammock_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.44, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'hammock_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0.41, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.92 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hammock_rest',
      kind: 'rest',
      socket: 'hammock_rest',
      at: Object.freeze([-0.08, 0.44, 0]),
    }),
    Object.freeze({
      id: 'hammock_seat',
      kind: 'seat',
      socket: 'hammock_seat',
      at: Object.freeze([0.34, 0.41, 0.2]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '海风藤编椰木凉席歇脚榻',
  nameEn: 'Woven Rattan Palm-Wood Hammock Daybed',
  voxelSizeMeters: VOXEL_SIZE_M,
  voxelSizeM: VOXEL_SIZE_M,
  materials: MATERIAL_KEYS,
  atomicSpec,
});

function setLine(g, x0, y0, z0, x1, y1, z1, r, colorFn, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r + (r > 0 ? 0.5 : 0)) {
            const x = cx + dx;
            const y = cy + dy;
            const z = cz + dz;
            if (x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z) {
              g.set(x, y, z, colorFn(x, y, z), mat);
            }
          }
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const PALM_DARK = (x, y, z) => ((x + y * 3 + z) % 7 === 0 ? 0x452c1b : 0x5c3b24);
  const PALM_MID = (x, y, z) => ((x + z) % 5 === 0 ? 0x6e482b : 0x7e5534);
  const RATTAN = (x, y, z) => (((x + z) % 4 < 2) ^ ((y + z) % 2 === 0) ? 0xd9b980 : 0xb89254);
  const RATTAN_RIM = () => 0x8d6535;
  const ROPE = (x, y, z) => ((x + y + z) % 2 === 0 ? 0xdfcaa0 : 0xc1a470);
  const TEAL_CLOTH = (x, y, z) => ((x + z) % 5 === 0 ? 0x267584 : 0x3596a6);
  const CORAL_STRIPE = () => 0xd9694c;
  const CREAM_STRIPE = () => 0xf2e8d4;
  const LEATHER = () => 0x4a3020;

  const midZ = 30;
  // 1. Wide flat palm-wood floor skids flush at Y = 0..3
  for (const sx of [16, 107]) {
    g.box(sx - 4, 0, 8, sx + 4, 3, 52, PALM_DARK, 'timber');
    g.box(sx - 3, 4, 10, sx + 3, 4, 50, PALM_MID, 'timber');
  }
  // 2. Central heavy longitudinal floor spine beam connecting both skids (Y = 0..4)
  g.box(16, 0, midZ - 3, 107, 4, midZ + 3, PALM_DARK, 'timber');
  g.box(18, 5, midZ - 2, 105, 5, midZ + 2, PALM_MID, 'timber');

  // 3. Twin solid angled palm-wood A-frame end masts & diagonal braces rising directly from skids
  for (const side of [-1, 1]) {
    const baseX = side < 0 ? 16 : 107;
    const topX = side < 0 ? 9 : 114;
    // Left & right A-frame legs converging into an upper crossbar yoke
    setLine(g, baseX, 3, 12, topX, 50, midZ - 5, 2, PALM_MID, 'timber');
    setLine(g, baseX, 3, 48, topX, 50, midZ + 5, 2, PALM_MID, 'timber');
    // Leather lashing wraps at top junction & mid height
    g.box(topX - 3, 44, midZ - 8, topX + 3, 52, midZ + 8, PALM_DARK, 'timber');
    g.box(topX - 4, 46, midZ - 9, topX + 4, 48, midZ + 9, LEATHER, 'leather');
    // Angled knee braces anchoring mast back to central floor spine
    setLine(g, baseX + (side < 0 ? 2 : -2), 4, midZ, baseX + (side < 0 ? -3 : 3), 26, midZ, 2, PALM_DARK, 'timber');
    // Low horizontal tie rail joining A-frame legs
    g.box(baseX - 2, 14, 17, baseX + 2, 17, 43, PALM_DARK, 'timber');
    // Hook peg & hardwood spreader bar
    const spX = side < 0 ? 26 : 97;
    g.box(spX - 1, 35, 16, spX + 1, 38, 44, PALM_MID, 'timber');
    // Continuous braided suspension ropes from mast yoke to spreader bar
    for (let rz = 17; rz <= 43; rz += 6) {
      setLine(g, topX + (side < 0 ? 3 : -3), 46, midZ, spX, 36, rz, 0, ROPE, 'fabric');
    }
    // Rope wraps on spreader bar
    for (let rz = 17; rz <= 43; rz += 6) {
      g.box(spX - 1, 34, rz - 1, spX + 1, 39, rz + 1, ROPE, 'fabric');
    }
  }

  // 4. Curved support cradle ribs underneath hammock bed (ties directly into spreader bars)
  for (const rz of [17, 43]) {
    let prevX = 26, prevY = 35;
    for (let x = 28; x <= 97; x += 3) {
      const u = (x - 61.5) / 35.5;
      const y = Math.round(19 + 16 * u * u);
      setLine(g, prevX, prevY, rz, x, y, rz, 1, RATTAN_RIM, 'endgrain');
      prevX = x;
      prevY = y;
    }
  }

  // 5. Curved woven rattan hammock bed deck spanning between spreader bars (x = 26..97, z = 17..43)
  for (let x = 26; x <= 97; x += 1) {
    const u = (x - 61.5) / 35.5;
    const baseY = 19 + 16 * u * u;
    for (let z = 17; z <= 43; z += 1) {
      const v = (z - midZ) / 13.0;
      const y = Math.round(baseY + 2.2 * v * v);
      const isEdge = z <= 18 || z >= 42 || x <= 28 || x >= 95;
      g.set(x, y, z, isEdge ? RATTAN_RIM(x, y, z) : RATTAN(x, y, z), isEdge ? 'endgrain' : 'timber');
      g.set(x, y - 1, z, PALM_DARK(x, y - 1, z), 'timber');
    }
  }

  // 6. Draped teal coastal throw blanket across the foot end
  for (let x = 66; x <= 83; x += 1) {
    const u = (x - 61.5) / 35.5;
    const baseY = 19 + 16 * u * u;
    for (let z = 18; z <= 42; z += 1) {
      const v = (z - midZ) / 13.0;
      const y = Math.round(baseY + 2.2 * v * v) + 1;
      const stripe = x >= 79 && x <= 81 ? CORAL_STRIPE : (x === 77 ? CREAM_STRIPE : TEAL_CLOTH);
      g.set(x, y, z, stripe(x, y, z), 'fabric');
    }
  }

  // 7. Striped coastal bolster pillow at the head end
  for (let z = 20; z <= 40; z += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dy = 0; dy <= 5; dy += 1) {
        if ((dx * dx) / 16 + ((dy - 2.5) * (dy - 2.5)) / 7 <= 1.0) {
          const x = 39 + dx;
          const y = 26 + dy;
          const stripe = (z % 6 < 2) ? CORAL_STRIPE : ((z % 6 < 4) ? CREAM_STRIPE : TEAL_CLOTH);
          g.set(x, y, z, stripe(x, y, z), 'fabric');
        }
      }
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const grid = buildGrid();
  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const build = buildVisual;
export const buildAsset = buildVisual;
export const entry = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  voxelSizeMeters: VOXEL_SIZE_M,
  voxelSizeM: VOXEL_SIZE_M,
  craftTier: 'mastercraft',
  interactionSockets,
  atomicSpec,
  buildVisual,
  build: buildVisual,
});
export default entry;
