/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_faction_emerald_mist_wardens.js
 * Standalone Wave S2W8D-AN06 faction monument module:
 * `c2_qf_faction_emerald_mist_wardens` (翡翠雾守卫 / Emerald Mist Wardens Standard).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c2_qf_faction_emerald_mist_wardens';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.016;
const DIM_X = 84; // 1.344m
const DIM_Y = 140; // 2.24m
const DIM_Z = 68; // 1.088m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '翡翠雾守卫林碑',
  nameZh: '翡翠雾守卫林碑',
  nameEn: 'Emerald Mist Wardens Standard',
  lore: '生满青苔的雕花灰石神龛柱，前设供奉石台，顶端冠以鹿角翡翠叶徽，旁垂林绿长幡。',
  category: 'prop',
  packId: 'pack_c2_quests_factions_contracts',
  variantId: 'emerald_mist_wardens',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.344,
  footprintD: 1.088,
  totalHeightM: 2.24,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['faction', 'wardens', 'emerald', 'shrine', 'banner', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wardens_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.54 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.58, z: 0.24 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'sock_wardens_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.62, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.66 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_offering_ledge',
      kind: 'display',
      socket: 'sock_wardens_display',
      at: Object.freeze([0.0, 0.58, 0.24]),
      accepts: Object.freeze(['offering', 'lantern']),
      clearanceM: Object.freeze([0.35, 0.35, 0.35]),
    }),
    Object.freeze({
      id: 'clue_antler_crest',
      kind: 'clue',
      socket: 'sock_wardens_clue',
      at: Object.freeze([0.0, 1.62, 0.08]),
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
    materialKeys: ['stone', 'ashlar', 'foliage', 'timber', 'fabric', 'silk'],
  });

  const stoneDark = 0x4e5552;
  const stoneMid = 0x6e7672;
  const stoneLight = 0x8d958f;
  const mossDark = 0x345e2e;
  const mossBright = 0x568c44;
  const emeraldLeaf = 0x269e62;
  const emeraldBright = 0x48cc84;
  const antlerWood = 0x7c6246;
  const antlerTip = 0xa89272;
  const bannerGreen = 0x1e5c3e;
  const bannerShade = 0x16422c;
  const silkGold = 0xd8b454;

  const cx = 42;
  const cz = 34;

  // 1. Moss-draped ashlar shrine pillar grounded at y = 0
  boxS(g, step, 22, 0, 14, 61, 10, 51, stoneDark, 'stone');
  boxS(g, step, 26, 11, 18, 57, 16, 47, stoneMid, 'ashlar');
  boxS(g, step, 29, 17, 21, 54, 92, 44, stoneMid, 'ashlar');
  // Recessed vertical panel grooves on pillar sides
  boxS(g, step, 33, 24, 21, 50, 84, 22, stoneDark, 'stone');
  boxS(g, step, 33, 24, 43, 50, 84, 44, stoneDark, 'stone');
  // Flared stone cap
  boxS(g, step, 25, 93, 18, 58, 99, 47, stoneLight, 'ashlar');

  // Carved stone offering ledge projecting forward (display port)
  boxS(g, step, 24, 28, 44, 59, 36, 57, stoneLight, 'ashlar');
  boxS(g, step, 28, 17, 44, 55, 27, 52, stoneDark, 'stone');

  // Trailing moss patches draped over pillar & ledge
  for (const [mx, my, mz, rx, ry, rz, col] of [
    [28, 96, 44, 6, 4, 4, mossBright],
    [54, 94, 22, 5, 5, 4, mossDark],
    [32, 62, 44, 5, 6, 2, mossDark],
    [52, 48, 44, 4, 7, 2, mossBright],
    [26, 36, 54, 5, 2, 3, mossBright],
    [56, 12, 46, 6, 4, 4, mossDark],
  ]) {
    ellipS(g, step, mx, my, mz, rx, ry, rz, col, 'foliage');
  }

  // 2. Antlered emerald-leaf crest crowning the shrine pillar (y = 100..136)
  ellipS(g, step, cx, 114, cz, 8, 12, 5, emeraldLeaf, 'foliage');
  ellipS(g, step, cx, 116, cz + 1, 5, 9, 4, emeraldBright, 'foliage');
  // Branching timber antlers flanking the emerald leaf
  for (const dir of [-1, 1]) {
    for (let i = 0; i <= 22; i += step) {
      const t = i / 22;
      const ax = Math.round(cx + dir * (6 + Math.sin(t * Math.PI * 0.65) * 16));
      const ay = Math.round(102 + t * 28);
      boxS(g, step, ax - 2, ay, cz - 1, ax + 2, ay + step - 1, cz + 1, t > 0.7 ? antlerTip : antlerWood, 'timber');
      // Secondary antler tines
      if (i === 10 || i === 16) {
        const tx = ax + dir * 4;
        const ty = ay + 6;
        boxS(g, step, ax, ay, cz - 1, tx, ty, cz + 1, antlerTip, 'timber');
      }
    }
  }

  // 3. Suspended forest-green pennant banner hanging on right crossbar
  boxS(g, step, 54, 86, cz - 1, 78, 89, cz + 1, antlerWood, 'timber');
  for (let y = 34; y <= 85; y += step) {
    const t = (85 - y) / 51;
    for (let x = 58; x <= 74; x += step) {
      const midDist = Math.abs(x - 66);
      if (t > 0.76 && midDist < (t - 0.76) * 28) continue;
      const swayZ = Math.round(Math.sin(t * Math.PI * 1.4) * 2.0);
      const isBorder = x <= 59 || x >= 73;
      const isEmblem = midDist <= 2 && y >= 50 && y <= 76;
      const col = isBorder || isEmblem ? silkGold : y % 8 < 4 ? bannerGreen : bannerShade;
      const mat = col === silkGold ? 'silk' : 'fabric';
      boxS(g, step, x, y, cz + swayZ - 1, x + step - 1, y + step - 1, cz + swayZ + 1, col, mat);
    }
  }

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
