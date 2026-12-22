/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_saga_node_4_campfire_mandrake_stew_memory.js
 * Wave S2W8D-AN07 standalone atomic prop (A-LIGHT-PORT):
 * `c2_qf_saga_node_4_campfire_mandrake_stew_memory` (营火曼德拉草炖锅回忆点).
 *
 * Stone-ringed hearth campfire with glowing orange embers (`emissive_rune`), forged-iron
 * tripod & chain suspending a simmering stew pot, wooden ladle, mandrake root bundles,
 * and a grounded carved log bench.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c2_qf_saga_node_4_campfire_mandrake_stew_memory';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'timber', 'iron', 'forged_metal', 'emissive_rune', 'foliage', 'glaze']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 96;
const DIM_Y = 84;
const DIM_Z = 88;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'campfire_light_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0.32, z: -0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0, z: 0.88 }) }),
  }),
  Object.freeze({
    id: 'stew_station_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: 0, z: 0.24 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.16, y: 0.68, z: -0.04 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.34 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'campfire_light',
      kind: 'light',
      socket: 'campfire_light_socket',
      at: Object.freeze([-0.16, 0.32, -0.04]),
    }),
    Object.freeze({
      id: 'stew_cooking_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'stew_station_socket',
      at: Object.freeze([-0.16, 0.68, -0.04]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '营火曼德拉草炖锅回忆点',
  nameEn: 'Campfire Mandrake Stew Memory',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['quests', 'saga', 'campfire', 'light', 'station', 'atomic']),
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
    stoneDark: 0x4b4f54,
    stoneMid: 0x6c7278,
    ashGrey: 0x5d6064,
    logDark: 0x4d3420,
    logBark: 0x66462c,
    logSeat: 0x8f6b47,
    ironDark: 0x26292e,
    ironMid: 0x3e444d,
    emberDeep: 0xff4508,
    flameOrange: 0xff7a18,
    flameGold: 0xffbe38,
    stewGreen: 0x5c7538,
    stewBright: 0x7b9648,
    ladleWood: 0xb08a58,
    leafDeep: 0x3c6638,
    leafBright: 0x5e8f52,
    rootTan: 0xc2ab82,
  };

  const cx = 40;
  const cz = 40;

  // 1. Grounded stone-ringed hearth pit (y = 0..7)
  boxClamped(g, cx - 14, 0, cz - 14, cx + 14, 2, cz + 14, P.ashGrey, 'stone');
  for (let deg = 0; deg < 360; deg += 24) {
    const a = (deg * Math.PI) / 180;
    const sx = Math.round(cx + Math.cos(a) * 16);
    const sz = Math.round(cz + Math.sin(a) * 16);
    const sh = 6 + (deg % 48 === 0 ? 2 : 0);
    boxClamped(g, sx - 3, 0, sz - 3, sx + 3, sh, sz + 3, deg % 48 === 0 ? P.stoneMid : P.stoneDark, 'stone');
  }

  // Crossed firewood logs inside stone ring
  boxClamped(g, cx - 11, 3, cz - 2, cx + 11, 6, cz + 2, P.logDark, 'timber');
  boxClamped(g, cx - 2, 3, cz - 11, cx + 2, 6, cz + 11, P.logBark, 'timber');

  // 2. Glowing orange embers & sculpted campfire flame core (`emissive_rune`, >= 4x4x4)
  boxClamped(g, cx - 8, 3, cz - 8, cx + 8, 5, cz + 8, P.emberDeep, 'emissive_rune');
  boxClamped(g, cx - 6, 6, cz - 6, cx + 6, 11, cz + 6, P.flameOrange, 'emissive_rune');
  boxClamped(g, cx - 4, 12, cz - 4, cx + 4, 17, cz + 4, P.flameGold, 'emissive_rune');
  boxClamped(g, cx - 2, 18, cz - 2, cx + 2, 21, cz + 2, P.flameOrange, 'emissive_rune');

  // 3. Forged-iron tripod legs converging at apex (y = 0..76)
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const bx = cx + Math.cos(a) * 24;
    const bz = cz + Math.sin(a) * 24;
    for (let y = 0; y <= 76; y += 1) {
      const f = y / 76;
      const lx = bx + (cx - bx) * f;
      const lz = bz + (cz - bz) * f;
      boxClamped(g, lx - 1, y, lz - 1, lx + 1, y, lz + 1, i === 0 ? P.ironMid : P.ironDark, 'forged_metal');
    }
  }
  boxClamped(g, cx - 3, 73, cz - 3, cx + 3, 77, cz + 3, P.ironDark, 'iron');
  // Hanging iron chain down to pot handle
  for (let y = 46; y <= 72; y += 2) {
    boxClamped(g, cx, y, cz, cx, y + 1, cz, P.ironMid, 'iron');
  }

  // 4. Suspended cast-iron stew pot (y = 26..40) with bubbling green mandrake broth
  for (let y = 26; y <= 40; y += 1) {
    const t = (y - 26) / 14;
    const r = Math.round(7 + 3.2 * Math.sin(t * Math.PI * 0.9));
    for (let z = cz - r; z <= cz + r; z += 1) {
      for (let x = cx - r; x <= cx + r; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          g.set(x, y, z, y >= 39 ? P.ironMid : P.ironDark, 'forged_metal');
        }
      }
    }
  }
  // Stew broth surface + bubbles
  for (let z = cz - 7; z <= cz + 7; z += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 7.2) {
        g.set(x, 40, z, (x + z) % 5 === 0 ? P.stewBright : P.stewGreen, 'glaze');
      }
    }
  }
  // Pot bail arch handle
  boxClamped(g, cx - 9, 40, cz, cx - 9, 46, cz, P.ironMid, 'iron');
  boxClamped(g, cx + 9, 40, cz, cx + 9, 46, cz, P.ironMid, 'iron');
  boxClamped(g, cx - 9, 46, cz, cx + 9, 47, cz, P.ironMid, 'iron');
  // Wooden ladle sticking out of stew pot
  for (let i = 0; i <= 14; i += 1) {
    boxClamped(g, cx + 3 + Math.round(i * 0.65), 40 + i, cz + 2, cx + 4 + Math.round(i * 0.65), 41 + i, cz + 3, P.ladleWood, 'timber');
  }

  // 5. Grounded carved log bench (+Z, x = 18..64, z = 68..80)
  boxClamped(g, 20, 0, 70, 26, 10, 78, P.logDark, 'timber');
  boxClamped(g, 56, 0, 70, 62, 10, 78, P.logDark, 'timber');
  boxClamped(g, 16, 11, 68, 66, 16, 80, P.logBark, 'timber');
  boxClamped(g, 16, 16, 69, 66, 17, 79, P.logSeat, 'timber');

  // 6. Mandrake root bundles beside the hearth (+X, x = 68..86, z = 34..50)
  boxClamped(g, 70, 0, 36, 84, 5, 48, P.rootTan, 'timber');
  boxClamped(g, 72, 5, 38, 82, 11, 46, P.leafDeep, 'foliage');
  boxClamped(g, 74, 11, 40, 80, 14, 44, P.leafBright, 'foliage');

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
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    stats,
    atomicSpec: ATOMIC_SPEC,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ENTRY_ID,
  ITEM_ID,
  entryId,
  spec,
  ATOMIC_SPEC,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
