/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_faction_deepforge_artificer_consortium.js
 * Standalone Wave S2W8D-AN06 faction monument module:
 * `c2_qf_faction_deepforge_artificer_consortium` (深炉工匠联会 / Deepforge Artificer Consortium Monument).
 * Note: Repo uses src/core/VoxelCraftKernel.js (VoxelCraftGrid); src/core/voxel/VoxelGrid.js does not exist.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ENTRY_ID = 'c2_qf_faction_deepforge_artificer_consortium';
export const entryId = ENTRY_ID;

const VOXEL_SIZE = 0.016;
const DIM_X = 88; // 1.408m
const DIM_Y = 128; // 2.048m
const DIM_Z = 72; // 1.152m

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '深炉工匠联会徽碑',
  nameZh: '深炉工匠联会徽碑',
  nameEn: 'Deepforge Artificer Consortium Monument',
  lore: '暗黑玄武岩铁砧基座承托咬合黄铜齿轮拱架，中央炭火炉盆燃起赤橙锻炉余烬，前嵌铆接工匠联会铭牌。',
  category: 'prop',
  packId: 'pack_c2_quests_factions_contracts',
  variantId: 'deepforge_artificer_consortium',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.408,
  footprintD: 1.152,
  totalHeightM: 2.048,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['faction', 'deepforge', 'artificer', 'gear', 'brazier', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG', 'A-LIGHT-PORT']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_deepforge_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.02, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.72 }) }),
  }),
  Object.freeze({
    id: 'sock_deepforge_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.58 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.42, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.74 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'light_deepforge_brazier',
      kind: 'light',
      socket: 'sock_deepforge_light',
      at: Object.freeze([0.0, 1.02, 0.0]),
    }),
    Object.freeze({
      id: 'clue_guild_plaque',
      kind: 'clue',
      socket: 'sock_deepforge_clue',
      at: Object.freeze([0.0, 0.42, 0.28]),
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

function drawGear(g, step, cx, cy, cz, rOuter, rInner, teeth, color, mat) {
  for (let y = cy - rOuter - 3; y <= cy + rOuter + 3; y += step) {
    for (let x = cx - rOuter - 3; x <= cx + rOuter + 3; x += step) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const toothWave = Math.cos(ang * teeth) > 0.2 ? 3 : 0;
      if (d <= rOuter + toothWave && d >= rInner) {
        boxS(g, step, x, y, cz - 2, x + step - 1, y + step - 1, cz + 2, color, mat);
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
    materialKeys: ['stone', 'iron', 'brass', 'forged_metal', 'emissive_rune'],
  });

  const basaltDark = 0x2b2e33;
  const basaltMid = 0x42464d;
  const ironDark = 0x262a30;
  const ironBright = 0x525a64;
  const brassBright = 0xdba942;
  const brassDeep = 0x9e7426;
  const emberDeep = 0xff440a;
  const emberHot = 0xff7c1a;
  const emberGold = 0xffba33;

  const cx = 44;
  const cz = 36;

  // 1. Dark basalt anvil plinth grounded at y = 0
  boxS(g, step, 10, 0, 12, 77, 10, 59, basaltDark, 'stone');
  boxS(g, step, 16, 11, 18, 71, 20, 53, basaltMid, 'stone');
  // Narrow anvil waist + flared anvil horn shoulders
  boxS(g, step, 24, 21, 22, 63, 36, 49, ironDark, 'forged_metal');
  boxS(g, step, 14, 37, 20, 73, 46, 51, ironBright, 'forged_metal');
  boxS(g, step, 6, 39, 25, 14, 44, 46, ironDark, 'iron'); // left anvil horn
  boxS(g, step, 73, 39, 25, 81, 44, 46, ironDark, 'iron'); // right anvil heel

  // Riveted brass guild plaque on front basalt base
  boxS(g, step, 28, 13, 53, 59, 31, 56, brassDeep, 'brass');
  boxS(g, step, 30, 15, 55, 57, 29, 57, ironDark, 'iron');
  for (const [rx, ry] of [[31, 16], [56, 16], [31, 28], [56, 28]]) {
    boxS(g, step, rx, ry, 57, rx + 1, ry + 1, 58, brassBright, 'brass');
  }
  // Plaque anvil-hammer glyph
  boxS(g, step, 38, 19, 57, 49, 23, 58, brassBright, 'brass');
  boxS(g, step, 42, 23, 57, 45, 27, 58, brassBright, 'brass');

  // 2. Interlocking brass gearwheel arch rising behind the brazier (y = 46..122)
  drawGear(g, step, cx, 82, cz - 14, 28, 21, 14, brassDeep, 'brass');
  drawGear(g, step, cx - 22, 66, cz - 11, 14, 9, 8, brassBright, 'brass');
  drawGear(g, step, cx + 22, 66, cz - 11, 14, 9, 8, brassBright, 'brass');
  // Twin vertical forged-iron support pilasters framing the arch
  for (const px of [18, 66]) {
    boxS(g, step, px, 46, cz - 12, px + 4, 86, cz - 8, ironDark, 'forged_metal');
    boxS(g, step, px - 1, 60, cz - 13, px + 5, 63, cz - 7, brassBright, 'brass');
  }
  // Arch keystone crest
  boxS(g, step, cx - 6, 108, cz - 17, cx + 6, 120, cz - 11, brassBright, 'brass');
  boxS(g, step, cx - 3, 111, cz - 16, cx + 3, 117, cz - 10, emberHot, 'emissive_rune');

  // 3. Central glowing forge-ember brazier resting atop the anvil plinth
  boxS(g, step, cx - 12, 47, cz - 6, cx + 12, 54, cz + 12, ironDark, 'forged_metal');
  boxS(g, step, cx - 15, 55, cz - 9, cx + 15, 63, cz + 15, ironBright, 'iron');
  boxS(g, step, cx - 16, 62, cz - 10, cx + 16, 64, cz + 16, brassDeep, 'brass');
  // Glowing emissive_rune ember mound & central flame core
  boxS(g, step, cx - 11, 62, cz - 5, cx + 11, 67, cz + 11, emberDeep, 'emissive_rune');
  boxS(g, step, cx - 7, 66, cz - 2, cx + 7, 72, cz + 8, emberHot, 'emissive_rune');
  boxS(g, step, cx - 4, 71, cz + 1, cx + 4, 78, cz + 5, emberGold, 'emissive_rune');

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
