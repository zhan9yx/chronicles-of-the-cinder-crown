/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_staff_nimble_floor_clerk_pip.js
 * Standalone Wave S2W8D-AN07 staff prop module:
 * `c2_qf_staff_nimble_floor_clerk_pip` (机灵司务皮普推车案 / Clerk Pip Tally Lectern & Parcel Trolley).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c2_qf_staff_nimble_floor_clerk_pip';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.014;
const DIM_X = 104; // 1.456m
const DIM_Y = 88; // 1.232m
const DIM_Z = 64; // 0.896m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '机灵司务皮普推车案',
  nameZh: '机灵司务皮普推车案',
  nameEn: 'Clerk Pip Tally Lectern & Parcel Trolley',
  lore: '司务皮普的倾斜木质点货架，侧挂记录板与黄铜手摇铃，旁停载满丝带扎束包裹的木轮手推车。',
  category: 'prop',
  packId: 'pack_c2_quests_factions_contracts',
  variantId: 'staff_nimble_floor_clerk_pip',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.456,
  footprintD: 0.896,
  totalHeightM: 1.232,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['staff', 'clerk', 'lectern', 'trolley', 'parcel', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_pip_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0, z: 0.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0.92, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0, z: 0.64 }) }),
  }),
  Object.freeze({
    id: 'sock_pip_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0.42, z: 0.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.64 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'counter_tally_lectern',
      kind: 'counter',
      socket: 'sock_pip_counter',
      at: Object.freeze([-0.3, 0.92, 0.08]),
    }),
    Object.freeze({
      id: 'storage_parcel_trolley',
      kind: 'storage',
      socket: 'sock_pip_storage',
      at: Object.freeze([0.34, 0.42, 0.1]),
      accepts: Object.freeze(['parcel', 'ledger']),
      slots: 4,
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

function boxS(g, step, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function drawWheel(g, step, cx, cy, cz, r, woodCol, ironCol) {
  for (let y = cy - r; y <= cy + r; y += step) {
    for (let z = cz - r; z <= cz + r; z += step) {
      const d = Math.hypot(z - cz, y - cy);
      if (d > r) continue;
      if (d >= r - 2.2) {
        boxS(g, step, cx - 1, y, z, cx + 1, y + step - 1, z + step - 1, ironCol, 'iron');
      } else if (d <= 2.5 || Math.abs(y - cy) <= 1 || Math.abs(z - cz) <= 1) {
        boxS(g, step, cx - 1, y, z, cx + 1, y + step - 1, z + step - 1, woodCol, 'timber');
      }
    }
  }
}

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['timber', 'iron', 'brass', 'fabric', 'silk'],
  });

  const oakDark = 0x50351f;
  const oakMid = 0x7a5434;
  const oakLight = 0x9b7148;
  const ironDark = 0x2c323a;
  const brassCol = 0xd6a844;
  const paperCream = 0xeee4cc;
  const parcelTan = 0xb58e5a;
  const parcelPale = 0xcaa878;
  const ribbonRed = 0xb82c2a;
  const ribbonBlue = 0x2f5a8c;

  // 0. Thin chamfered merchant-hall oak duckboard floor runner grounding both lectern & parcel trolley (y = 0..1)
  boxS(g, step, 8, 0, 10, 98, 1, 52, oakDark, 'timber');
  boxS(g, step, 10, 1, 12, 96, 1, 50, oakMid, 'timber');

  // 1. Slanted timber tally lectern (left side: x = 8..44, z = 14..46) grounded cleanly on floor runner
  boxS(g, step, 10, 1, 14, 42, 4, 44, oakDark, 'timber');
  boxS(g, step, 14, 5, 18, 38, 60, 40, oakMid, 'timber');
  // Recessed storage cubby front
  boxS(g, step, 17, 16, 39, 35, 52, 40, oakDark, 'timber');
  // Slanted pedestal neck & carved side brackets rising continuously to meet the underside of the tilted desk
  for (let z = 18; z <= 40; z += step) {
    const t = (z - 14) / 32;
    const dy = Math.round(76 - t * 14);
    boxS(g, step, 14, 58, z, 38, dy - 2, z + step - 1, oakMid, 'timber');
    boxS(g, step, 12, Math.max(58, dy - 6), z, 40, dy - 2, z + step - 1, oakDark, 'timber');
  }
  // Slanted writing desk top (y = 60..76) seated flush on the sloped pedestal neck
  for (let z = 14; z <= 46; z += step) {
    const t = (z - 14) / 32;
    const dy = Math.round(76 - t * 14);
    boxS(g, step, 8, dy - 2, z, 44, dy, z + step - 1, oakLight, 'timber');
  }
  // Open tally sheet & brass handbell on lectern top
  for (let z = 20; z <= 38; z += step) {
    const t = (z - 14) / 32;
    const dy = Math.round(76 - t * 14) + 1;
    boxS(g, step, 13, dy, z, 31, dy, z + step - 1, paperCream, 'fabric');
  }
  // Brass handbell (right rear corner of lectern)
  boxS(g, step, 36, 73, 18, 41, 77, 23, brassCol, 'brass');
  boxS(g, step, 38, 78, 20, 39, 83, 21, oakDark, 'timber');

  // Hanging clipboards on left cheek of lectern
  boxS(g, step, 10, 34, 20, 13, 54, 34, oakDark, 'timber');
  boxS(g, step, 9, 36, 22, 10, 52, 32, paperCream, 'fabric');
  boxS(g, step, 9, 52, 24, 11, 55, 30, brassCol, 'brass');

  // 2. Rolling wooden parcel trolley (right side: x = 52..98, z = 12..50)
  // Two front/back iron-rimmed spoked wooden wheels grounded at y = 0 (radius 10, cy=10)
  drawWheel(g, step, 54, 10, 16, 10, oakMid, ironDark);
  drawWheel(g, step, 94, 10, 16, 10, oakMid, ironDark);
  drawWheel(g, step, 54, 10, 46, 10, oakMid, ironDark);
  drawWheel(g, step, 94, 10, 46, 10, oakMid, ironDark);
  // Axles
  boxS(g, step, 54, 9, 15, 94, 11, 17, ironDark, 'iron');
  boxS(g, step, 54, 9, 45, 94, 11, 47, ironDark, 'iron');
  // Trolley flatbed deck
  boxS(g, step, 52, 16, 14, 96, 20, 48, oakMid, 'timber');
  // Corner slatted posts & push handle rail
  for (const [px, pz] of [[53, 15], [94, 15], [53, 46], [94, 46]]) {
    boxS(g, step, px, 21, pz, px + 2, 46, pz + 2, oakDark, 'timber');
  }
  boxS(g, step, 94, 46, 15, 96, 56, 17, oakDark, 'timber');
  boxS(g, step, 94, 46, 46, 96, 56, 48, oakDark, 'timber');
  boxS(g, step, 93, 55, 15, 97, 58, 48, oakLight, 'timber'); // push handle

  // 3. Ribbon-tied parcel bundles stacked on trolley bed
  // Large base parcel 1
  boxS(g, step, 57, 21, 19, 77, 37, 37, parcelTan, 'fabric');
  boxS(g, step, 66, 21, 18, 68, 38, 38, ribbonRed, 'silk');
  boxS(g, step, 56, 21, 27, 78, 38, 29, ribbonRed, 'silk');
  // Tall parcel 2
  boxS(g, step, 79, 21, 22, 92, 42, 42, parcelPale, 'fabric');
  boxS(g, step, 85, 21, 21, 86, 43, 43, ribbonBlue, 'silk');
  // Small top parcel 3
  boxS(g, step, 61, 38, 22, 75, 49, 36, parcelPale, 'fabric');
  boxS(g, step, 67, 38, 21, 69, 50, 37, ribbonBlue, 'silk');

  opts?.inspectGrid?.(g, 'root');

  const h = finish(resolvedId, g, { ...opts, lodLevel: lod, lod, lodStep: step }, {
    spec,
    interactionSockets,
    atomicSpec: ATOMIC_SPEC,
    groundOffsetY: 0,
  });
  if (h && typeof h === 'object') {
    h.interactionSockets = interactionSockets;
    h.atomicSpec = ATOMIC_SPEC;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  ENTRY_ID,
  entryId,
  spec,
  interactionSockets,
  ATOMIC_SPEC,
  atomicSpec,
  build,
  buildVisual,
});
