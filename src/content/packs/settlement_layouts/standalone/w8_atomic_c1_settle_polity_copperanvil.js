/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_copperanvil.js
 * Wave S2W8D-AN04 standalone atomic polity monument:
 * `c1_settle_polity_copperanvil` (铜砧矮人山岳联邦).
 *
 * Broad trapezoidal dwarven granite forge-cairn with recessed glowing rune channels,
 * crowned with a ceremonial bronze anvil, twin crossed warhammers behind it, and a
 * bronze-framed runic tablet set into the front face.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c1_settle_polity_copperanvil';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'ashlar', 'brass', 'forged_metal', 'iron', 'emissive_rune']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 76;
const DIM_Y = 84;
const DIM_Z = 68;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'copperanvil_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.54, z: 0.48 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }) }),
  }),
  Object.freeze({
    id: 'copperanvil_station_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.86, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.04, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0, z: 0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'copperanvil_clue',
      kind: 'clue',
      socket: 'copperanvil_clue_socket',
      at: Object.freeze([0, 0.54, 0.48]),
    }),
    Object.freeze({
      id: 'copperanvil_station',
      kind: 'station',
      domain: 'blacksmithing',
      socket: 'copperanvil_station_socket',
      at: Object.freeze([0, 1.04, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '铜砧矮人山岳联邦',
  nameEn: 'Copperanvil Dwarven Forge Cairn',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['settlement', 'polity', 'copperanvil', 'dwarven', 'clue', 'station', 'atomic']),
});

function boxClamped(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    graniteDeep: 0x3b3f45,
    graniteMid: 0x565c63,
    graniteLight: 0x737a82,
    ashlarTrim: 0x899098,
    bronzeDark: 0x7d4c24,
    bronzeMid: 0xb37238,
    bronzeBright: 0xd99652,
    ironDark: 0x2c3036,
    ironMid: 0x454b54,
    runeAmber: 0xffa630,
    runeHot: 0xffd268,
  };

  const cx = 38;
  const cz = 34;

  // 1. Broad trapezoidal battered dwarven granite forge-cairn grounded at y = 0 (y = 0..38)
  for (let y = 0; y <= 38; y += 1) {
    const t = y / 38;
    const hw = Math.round(33 - t * 11);
    const hd = Math.round(28 - t * 9);
    const isBand = y === 0 || y === 1 || y === 18 || y === 19 || y >= 36;
    const col = isBand ? P.ashlarTrim : (y % 6 === 0 ? P.graniteDeep : P.graniteMid);
    boxClamped(g, cx - hw, y, cz - hd, cx + hw, y, cz + hd, col, isBand ? 'ashlar' : 'stone');
    // Corner bronze buttress studs
    if (y % 8 === 0 && y < 36) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          boxClamped(g, cx + sx * (hw - 1), y, cz + sz * (hd - 1), cx + sx * hw, y + 3, cz + sz * hd, P.bronzeMid, 'brass');
        }
      }
    }
  }

  // Glowing horizontal dwarven forge-rune channel around mid-cairn
  boxClamped(g, cx - 24, 18, cz + 21, cx + 24, 20, cz + 22, P.runeAmber, 'emissive_rune');
  boxClamped(g, cx - 24, 18, cz - 22, cx + 24, 20, cz - 21, P.runeAmber, 'emissive_rune');

  // 2. Ceremonial bronze-framed runic tablet inset into the front battered face (+Z)
  boxClamped(g, cx - 12, 10, cz + 20, cx + 12, 30, cz + 26, P.bronzeDark, 'brass');
  boxClamped(g, cx - 9, 13, cz + 25, cx + 9, 27, cz + 27, P.ironDark, 'iron');
  // Runic glyphs etched in glowing amber
  boxClamped(g, cx - 1, 15, cz + 27, cx + 1, 25, cz + 27, P.runeHot, 'emissive_rune');
  boxClamped(g, cx - 5, 22, cz + 27, cx + 5, 24, cz + 27, P.runeAmber, 'emissive_rune');
  boxClamped(g, cx - 4, 17, cz + 27, cx + 4, 19, cz + 27, P.runeAmber, 'emissive_rune');

  // 3. Massive ceremonial flared bronze horn anvil crowning the cairn (y = 39..60)
  // Anvil base feet
  boxClamped(g, cx - 13, 39, cz - 9, cx + 13, 43, cz + 9, P.bronzeDark, 'brass');
  // Tapered forged waist
  boxClamped(g, cx - 8, 44, cz - 6, cx + 8, 51, cz + 6, P.bronzeMid, 'brass');
  // Broad flat anvil face
  boxClamped(g, cx - 16, 52, cz - 8, cx + 16, 59, cz + 8, P.bronzeBright, 'brass');
  boxClamped(g, cx - 16, 58, cz - 8, cx + 16, 60, cz + 8, P.forgedHighlight ?? P.ironMid, 'forged_metal');
  // Left tapered conical horn
  for (let i = 0; i < 12; i += 1) {
    const r = Math.max(1, Math.round(4.5 - i * 0.34));
    boxClamped(g, cx - 17 - i, 55 - r, cz - r, cx - 17 - i, 55 + r, cz + r, i > 7 ? P.bronzeBright : P.bronzeMid, 'brass');
  }
  // Right square heel with hardy hole
  boxClamped(g, cx + 17, 54, cz - 7, cx + 25, 59, cz + 7, P.bronzeMid, 'brass');
  g.clearBox(cx + 20, 56, cz - 1, cx + 22, 60, cz + 1);

  // 4. Twin crossed ceremonial warhammers rising diagonally behind the anvil (-Z)
  for (const dir of [-1, 1]) {
    for (let i = -24; i <= 26; i += 1) {
      const hx = cx + Math.round(i * 0.72 * dir);
      const hy = 52 + Math.round(i * 0.85);
      if (hy >= 26 && hy <= 78) {
        boxClamped(g, hx - 1, hy - 1, cz - 14, hx + 1, hy + 1, cz - 11, P.ironDark, 'iron');
      }
    }
    // Heavy iron-and-bronze warhammer head at upper end
    const headX = cx + Math.round(18 * dir);
    const headY = 74;
    boxClamped(g, headX - 6, headY - 4, cz - 17, headX + 6, headY + 4, cz - 8, P.ironMid, 'forged_metal');
    boxClamped(g, headX - 7, headY - 3, cz - 16, headX - 6, headY + 3, cz - 9, P.bronzeBright, 'brass');
    boxClamped(g, headX + 6, headY - 3, cz - 16, headX + 7, headY + 3, cz - 9, P.bronzeBright, 'brass');
  }

  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lodLevel = Math.max(0, Number(opts.lodLevel ?? opts.lod ?? 0) || 0);
  const g = buildGrid();
  opts.inspectGrid?.(g, 'root');
  const meshed = g.meshWithBakedAO({ lodStep: lodLevel >= 1 ? 2 : 1 });
  const stats = {
    ...meshed.stats,
    vertexCount: meshed.stats?.vertexCount ?? 0,
    solidVoxels: meshed.stats?.solidVoxels ?? g.countSolid(),
    voxelSizeMeters: meshed.stats?.voxelSizeMeters ?? (BASE_VOXEL_SIZE * (lodLevel >= 1 ? 2 : 1)),
    drawCalls: meshed.stats?.drawCalls ?? Math.max(1, meshed.buffers?.length ?? 1),
    distinctColorCount: meshed.stats?.distinctColorCount ?? 0,
  };
  return {
    ...meshed,
    id: ITEM_ID,
    entryId: ITEM_ID,
    stats,
    atomicSpec,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
