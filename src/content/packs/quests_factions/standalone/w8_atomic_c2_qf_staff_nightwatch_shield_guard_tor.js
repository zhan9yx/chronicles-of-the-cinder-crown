/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_staff_nightwatch_shield_guard_tor.js
 * Standalone Wave S2W8D-AN07 staff prop module:
 * `c2_qf_staff_nightwatch_shield_guard_tor` (守夜盾卫托尔哨位 / Guard Tor Nightwatch Sentry Post).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c2_qf_staff_nightwatch_shield_guard_tor';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.016;
const DIM_X = 96; // 1.536m
const DIM_Y = 136; // 2.176m
const DIM_Z = 72; // 1.152m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '守夜盾卫托尔哨位',
  nameZh: '守夜盾卫托尔哨位',
  nameEn: 'Guard Tor Nightwatch Sentry Post',
  lore: '守夜人托尔的重型木铁兵器架，斜倚铆接鸢盾与长戟，旁竖铁罩风灯木柱与披着厚呢斗篷的值守圆凳。',
  category: 'prop',
  packId: 'pack_c2_quests_factions_contracts',
  variantId: 'staff_nightwatch_shield_guard_tor',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.536,
  footprintD: 1.152,
  totalHeightM: 2.176,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['staff', 'nightwatch', 'shield', 'halberd', 'lantern', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_tor_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0.46, z: 0.16 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.7 }) }),
  }),
  Object.freeze({
    id: 'sock_tor_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0, z: 0.54 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0.78, z: 0.06 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.26, y: 0, z: 0.68 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_nightwatch_post',
      kind: 'station',
      socket: 'sock_tor_station',
      at: Object.freeze([0.34, 0.46, 0.16]),
      domain: 'guard_watch',
    }),
    Object.freeze({
      id: 'display_weapon_rack',
      kind: 'display',
      socket: 'sock_tor_display',
      at: Object.freeze([-0.26, 0.78, 0.06]),
      accepts: Object.freeze(['shield', 'weapon']),
      clearanceM: Object.freeze([0.5, 0.9, 0.3]),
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

export function build(idOrOpts = ENTRY_ID, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : ENTRY_ID;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['timber', 'iron', 'forged_metal', 'brass', 'fabric', 'glass', 'emissive_rune', 'stone'],
  });

  const oakDark = 0x4b3320;
  const oakMid = 0x6e4a2d;
  const ironDark = 0x262b32;
  const ironSteel = 0x5d6670;
  const brassCol = 0xc99c44;
  const shieldBlue = 0x284366;
  const cloakWool = 0x3b424c;
  const cloakTrim = 0x7c6848;
  const lampGlow = 0xffb84a;
  const glassTint = 0xe8f2d8;
  const flagstoneDark = 0x565c63;
  const flagstoneMid = 0x6f767e;

  // 0. Chamfered weathered flagstone sentry-post pad grounding weapon rack, lantern post, and guard stool (y = 0..2)
  boxS(g, step, 8, 0, 16, 82, 1, 62, flagstoneDark, 'stone');
  boxS(g, step, 10, 1, 18, 80, 2, 60, flagstoneMid, 'stone');

  // 1. Heavy timber-and-iron weapon rack (left half: x = 10..52, z = 20..44) grounded at y = 0
  for (const fx of [12, 48]) {
    boxS(g, step, fx - 2, 0, 18, fx + 2, 4, 46, oakDark, 'timber');
    boxS(g, step, fx - 2, 5, 22, fx + 2, 82, 26, oakMid, 'timber');
    boxS(g, step, fx - 2, 5, 22, fx + 2, 8, 26, ironDark, 'iron');
    boxS(g, step, fx - 2, 74, 22, fx + 2, 78, 26, ironDark, 'iron');
  }
  // Crossbars & notch rail
  boxS(g, step, 10, 14, 22, 50, 18, 26, oakDark, 'timber');
  boxS(g, step, 10, 62, 22, 50, 66, 26, oakDark, 'timber');
  boxS(g, step, 10, 63, 27, 50, 65, 30, ironDark, 'forged_metal');

  // 2. Tall riveted heater shield resting on the rack (cx = 26, y = 16..68, z = 28..33)
  for (let y = 16; y <= 68; y += step) {
    const t = (y - 16) / 52;
    const halfW = t > 0.55 ? 11 : Math.max(2, Math.round(2 + (t / 0.55) * 9));
    for (let x = 26 - halfW; x <= 26 + halfW; x += step) {
      const isBorder = Math.abs(x - 26) >= halfW - 1 || y >= 66 || y <= 18;
      const isCross = Math.abs(x - 26) <= 1 || (y >= 46 && y <= 49);
      const col = isBorder ? ironSteel : isCross ? brassCol : shieldBlue;
      const mat = isBorder ? 'forged_metal' : isCross ? 'brass' : 'iron';
      boxS(g, step, x, y, 28, x + step - 1, y + step - 1, 31, col, mat);
    }
  }
  // Center brass boss
  boxS(g, step, 24, 45, 32, 28, 50, 33, brassCol, 'brass');

  // 3. Tall halberd leaning upright beside the shield (x = 43, y = 2..124), clamped cleanly into the rack collar
  boxS(g, step, 42, 2, 30, 44, 100, 32, oakDark, 'timber');
  boxS(g, step, 41, 2, 29, 45, 7, 33, ironDark, 'iron'); // butt cap resting firmly on flagstone pad
  boxS(g, step, 41, 62, 26, 45, 66, 33, ironDark, 'forged_metal'); // rack retaining collar around halberd shaft
  // Steel halberd socket ferrule, spear point & axe blade (continuous zero-gap shaft-to-blade join)
  boxS(g, step, 41, 95, 29, 45, 100, 33, ironDark, 'forged_metal');
  boxS(g, step, 42, 98, 30, 44, 124, 32, ironSteel, 'forged_metal');
  boxS(g, step, 34, 96, 30, 42, 110, 31, ironSteel, 'forged_metal');
  boxS(g, step, 44, 100, 30, 50, 105, 31, ironDark, 'iron');

  // 4. Hooded iron watch-lantern on tall timber post (x = 68, z = 24, y = 0..132)
  boxS(g, step, 62, 0, 18, 74, 6, 30, ironDark, 'iron');
  boxS(g, step, 65, 7, 21, 71, 124, 27, oakDark, 'timber');
  // Iron bracket arm extending forward
  boxS(g, step, 66, 114, 24, 70, 118, 44, ironDark, 'forged_metal');
  boxS(g, step, 67, 104, 41, 69, 114, 43, ironDark, 'iron');
  // Lantern hood + glass pane + emissive core
  boxS(g, step, 63, 100, 37, 73, 104, 47, ironDark, 'forged_metal');
  boxS(g, step, 64, 88, 38, 72, 99, 46, glassTint, 'glass');
  boxS(g, step, 66, 90, 40, 70, 97, 44, lampGlow, 'emissive_rune');
  boxS(g, step, 63, 85, 37, 73, 87, 47, ironDark, 'forged_metal');

  // 5. Cloaked guard stool (right front: cx = 70, cz = 50, y = 0..32)
  for (const [lx, lz] of [[63, 43], [77, 43], [63, 57], [77, 57]]) {
    boxS(g, step, lx - 2, 0, lz - 2, lx + 2, 26, lz + 2, oakDark, 'timber');
  }
  boxS(g, step, 60, 27, 40, 80, 30, 60, oakMid, 'timber');
  // Draped wool watchman cloak folded across stool seat
  boxS(g, step, 62, 31, 42, 78, 33, 58, cloakWool, 'fabric');
  boxS(g, step, 62, 18, 57, 78, 32, 60, cloakWool, 'fabric');
  boxS(g, step, 62, 16, 57, 78, 18, 60, cloakTrim, 'fabric');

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
