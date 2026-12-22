/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_river_gold_pan.js
 * Standalone Wave S2W8D-AN08 random encounter prop module:
 * `c6_enc_river_gold_pan` (淘金河盘 / River Gold Pan & Riffle Box).
 * Dry riverbank gravel/cobble mound with coarse sand and glinting brass gold nuggets (zero blue water slabs).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c6_enc_river_gold_pan';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.012;
const DIM_X = 96; // 1.152m
const DIM_Y = 56; // 0.672m
const DIM_Z = 76; // 0.912m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '淘金河盘',
  nameZh: '淘金河盘',
  nameEn: 'River Gold Pan & Riffle Box',
  lore: '河滩干砾卵石堆上搁着宽口锤打铁淘金盘，内盛粗河砂与闪烁金粒，旁置木制挡板溜槽箱与短柄铁镐。',
  category: 'prop',
  packId: 'pack_c6_random_encounters_and_copy_audit',
  variantId: 'river_gold_pan',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.152,
  footprintD: 0.912,
  totalHeightM: 0.672,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'gold_pan', 'prospector', 'sluice', 'dry_shell', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_goldpan_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0.16, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.2, y: 0, z: 0.62 }) }),
  }),
  Object.freeze({
    id: 'sock_goldpan_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.28, z: -0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0, z: 0.62 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'resource_gold_nuggets',
      kind: 'resource',
      socket: 'sock_goldpan_resource',
      at: Object.freeze([-0.2, 0.16, 0.08]),
    }),
    Object.freeze({
      id: 'station_riffle_sluice',
      kind: 'station',
      socket: 'sock_goldpan_station',
      at: Object.freeze([0.24, 0.28, -0.04]),
      domain: 'gold_panning',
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

function ellipS(g, step, cx, cy, cz, rx, ry, rz, color, mat) {
  g.ellipsoid(
    Math.round(cx / step),
    Math.round(cy / step),
    Math.round(cz / step),
    Math.max(1, rx / step),
    Math.max(1, ry / step),
    Math.max(1, rz / step),
    color,
    mat,
  );
}

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['soil', 'stone', 'sand', 'iron', 'forged_metal', 'brass', 'timber'],
  });

  const soilDark = 0x544535;
  const sandCoarse = 0xc2ab80;
  const sandDark = 0x9b8662;
  const cobbleDark = 0x55595e;
  const cobbleMid = 0x767b80;
  const cobbleLight = 0x95999c;
  const ironPan = 0x353b42;
  const ironRim = 0x58606a;
  const goldBright = 0xf0c23a;
  const goldDeep = 0xc99622;
  const woodDark = 0x523622;
  const woodMid = 0x7c5636;

  // 1. Dry riverbank gravel-and-cobble mound grounded at y = 0 (zero blue water!)
  ellipS(g, step, 48, 3, 38, 44, 6, 33, soilDark, 'soil');
  boxS(g, step, 6, 0, 8, 89, 2, 67, soilDark, 'soil');
  ellipS(g, step, 34, 6, 40, 26, 5, 22, sandCoarse, 'sand');
  ellipS(g, step, 62, 6, 34, 24, 6, 20, sandDark, 'sand');
  // Scattered dry river cobbles around the mound perimeter
  for (const [cx, cz, rx, col] of [
    [14, 22, 5, cobbleDark],
    [18, 56, 6, cobbleMid],
    [42, 62, 5, cobbleLight],
    [76, 54, 6, cobbleMid],
    [82, 24, 5, cobbleDark],
    [52, 14, 6, cobbleLight],
  ]) {
    ellipS(g, step, cx, 4, cz, rx, 4, rx - 1, col, 'stone');
  }

  // 2. Wide hammered-iron gold pan holding dry river sand & gold nuggets (cx=30, cz=42)
  const panCx = 30;
  const panCz = 42;
  for (let y = 8; y <= 17; y += step) {
    const t = (y - 8) / 9;
    const outerR = 11 + t * 7;
    const innerR = outerR - 2.2;
    for (let z = panCz - 19; z <= panCz + 19; z += step) {
      for (let x = panCx - 19; x <= panCx + 19; x += step) {
        const d = Math.hypot(x - panCx, z - panCz);
        if (d > outerR) continue;
        if (y <= 10 || d >= innerR) {
          const isLip = y >= 16;
          boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, isLip ? ironRim : ironPan, isLip ? 'forged_metal' : 'iron');
        } else if (y <= 12) {
          boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, d < 8 ? sandDark : sandCoarse, 'sand');
        }
      }
    }
  }
  // Glinting gold nuggets nestled in the dry sand bed
  for (const [gx, gz, col] of [
    [panCx - 4, panCz - 2, goldBright],
    [panCx + 2, panCz + 3, goldBright],
    [panCx - 1, panCz + 5, goldDeep],
    [panCx + 5, panCz - 4, goldBright],
    [panCx + 1, panCz - 1, goldDeep],
  ]) {
    boxS(g, step, gx - 1, 12, gz - 1, gx + 1, 14, gz + 1, col, 'brass');
  }

  // 3. Short tilted wooden sluice riffle box (right side: x = 52..86, z = 18..48)
  for (let z = 18; z <= 48; z += step) {
    const t = (z - 18) / 30;
    const baseY = Math.round(18 - t * 9);
    // Floor trough
    boxS(g, step, 54, baseY, z, 82, baseY + 2, z + step - 1, woodDark, 'timber');
    // Side cheek walls
    boxS(g, step, 52, baseY, z, 54, baseY + 8, z + step - 1, woodMid, 'timber');
    boxS(g, step, 82, baseY, z, 84, baseY + 8, z + step - 1, woodMid, 'timber');
    // Transverse riffle cleats inside trough
    if ((z - 18) % 6 < step) {
      boxS(g, step, 55, baseY + 3, z, 81, baseY + 5, z + 1, woodMid, 'timber');
    }
  }
  // Sluice wooden rear support legs
  boxS(g, step, 53, 4, 18, 56, 18, 21, woodDark, 'timber');
  boxS(g, step, 80, 4, 18, 83, 18, 21, woodDark, 'timber');
  // Small gold flecks caught behind riffle cleats
  boxS(g, step, 62, 18, 25, 64, 19, 27, goldBright, 'brass');
  boxS(g, step, 72, 15, 34, 74, 16, 36, goldDeep, 'brass');

  // 4. Iron hand-pick leaning against sluice box front-right
  for (let i = 0; i <= 24; i += step) {
    const t = i / 24;
    const hx = Math.round(62 + t * 18);
    const hy = Math.round(8 + t * 22);
    boxS(g, step, hx - 1, hy, 50, hx + 1, hy + 2, 52, woodMid, 'timber');
  }
  // Pickaxe forged iron head
  boxS(g, step, 72, 28, 44, 86, 32, 58, ironPan, 'forged_metal');
  boxS(g, step, 70, 29, 41, 74, 31, 45, ironRim, 'forged_metal');
  boxS(g, step, 84, 29, 57, 88, 31, 61, ironRim, 'forged_metal');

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
