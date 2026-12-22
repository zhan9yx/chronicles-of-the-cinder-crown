/**
 * @file src/content/packs/quests_factions/standalone/w8_atomic_c2_qf_saga_node_5_overworld_belfry_resonance.js
 * Wave S2W8D-AN07 standalone atomic prop:
 * `c2_qf_saga_node_5_overworld_belfry_resonance` (共鸣钟楼微型祭坛).
 *
 * Miniature stone-and-timber resonant belfry shrine on a stepped ashlar acoustic base,
 * housing a suspended cast-bronze bell with a carved glowing rune band, iron yoke,
 * and braided pull-rope.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c2_qf_saga_node_5_overworld_belfry_resonance';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['ashlar', 'stone', 'timber', 'brass', 'iron', 'emissive_rune', 'fabric']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 80;
const DIM_Y = 104;
const DIM_Z = 80;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'belfry_rope_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 0.88, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.46, y: 0, z: 0.92 }) }),
  }),
  Object.freeze({
    id: 'belfry_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.96, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'belfry_rope_control',
      kind: 'control',
      socket: 'belfry_rope_socket',
      at: Object.freeze([0.46, 0.88, 0.34]),
    }),
    Object.freeze({
      id: 'belfry_resonance_clue',
      kind: 'clue',
      socket: 'belfry_clue_socket',
      at: Object.freeze([0, 0.96, 0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '共鸣钟楼微型祭坛',
  nameEn: 'Overworld Belfry Resonance Shrine',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['quests', 'saga', 'belfry', 'bell', 'control', 'clue', 'atomic']),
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
    ashlarDark: 0x525961,
    ashlarMid: 0x737b84,
    ashlarPale: 0x939ba3,
    stoneDeep: 0x3b4147,
    timberDark: 0x453020,
    timberMid: 0x694a30,
    roofSlate: 0x3d4854,
    bronzeDark: 0x876228,
    bronzeMid: 0xbd8f3e,
    bronzeBright: 0xe3ba5f,
    ironDark: 0x2c3036,
    ropeTan: 0xc2aa7c,
    ropeDark: 0x947e56,
    runeGlow: 0x9ee8ff,
  };

  const cx = 40;
  const cz = 40;

  // 1. Stepped ashlar acoustic base grounded at y = 0 (y = 0..16)
  boxClamped(g, 8, 0, 8, 71, 6, 71, P.ashlarDark, 'ashlar');
  boxClamped(g, 14, 7, 14, 65, 13, 65, P.ashlarMid, 'ashlar');
  boxClamped(g, 18, 14, 18, 61, 16, 61, P.ashlarPale, 'ashlar');
  // Recessed acoustic sound pit directly beneath the bell
  g.clearBox(30, 12, 30, 49, 17, 49);
  boxClamped(g, 30, 11, 30, 49, 11, 49, P.stoneDeep, 'stone');

  // 2. Four corner stone-and-timber belfry pillars (y = 17..74)
  for (const [px, pz] of [[20, 20], [59, 20], [20, 59], [59, 59]]) {
    boxClamped(g, px - 4, 17, pz - 4, px + 4, 28, pz + 4, P.ashlarMid, 'stone');
    boxClamped(g, px - 3, 29, pz - 3, px + 3, 72, pz + 3, P.timberDark, 'timber');
    boxClamped(g, px - 4, 68, pz - 4, px + 4, 72, pz + 4, P.timberMid, 'timber');
    boxClamped(g, px - 4, 30, pz - 4, px + 4, 32, pz + 4, P.ironDark, 'iron');
  }
  // Upper tie beams & heavy headstock bell beam
  boxClamped(g, 18, 70, 18, 61, 74, 23, P.timberDark, 'timber');
  boxClamped(g, 18, 70, 56, 61, 74, 61, P.timberDark, 'timber');
  boxClamped(g, 18, 70, 18, 23, 74, 61, P.timberDark, 'timber');
  boxClamped(g, 56, 70, 18, 61, 74, 61, P.timberDark, 'timber');
  // Central oak headstock beam & iron yoke
  boxClamped(g, 20, 65, 37, 59, 71, 43, P.timberMid, 'timber');
  boxClamped(g, 35, 62, 35, 44, 66, 44, P.ironDark, 'iron');

  // 3. Pitched belfry shrine roof (y = 75..98) with brass ridge crest
  for (let step = 0; step < 18; step += 1) {
    const pad = Math.round(step * 1.6);
    const y = 75 + step;
    const col = step % 3 === 0 ? P.ashlarDark : P.roofSlate;
    boxClamped(g, 10 + pad, y, 10 + pad, 69 - pad, y, 69 - pad, col, 'stone');
  }
  // Brass spire finial crowning the belfry roof
  boxClamped(g, cx - 3, 93, cz - 3, cx + 3, 96, cz + 3, P.bronzeMid, 'brass');
  boxClamped(g, cx - 1, 97, cz - 1, cx + 1, 102, cz + 1, P.bronzeBright, 'brass');

  // 4. Suspended cast-bronze bell (y = 33..61) with carved glowing rune band
  for (let y = 33; y <= 61; y += 1) {
    const t = (y - 33) / 28; // 0 = flared mouth rim, 1 = crown
    const outerR = Math.round(14 - 8 * Math.pow(t, 0.72));
    const innerR = Math.max(0, outerR - 2.4);
    const isRuneBand = y === 41 || y === 42;
    const isRim = y <= 35;
    for (let z = cz - outerR; z <= cz + outerR; z += 1) {
      for (let x = cx - outerR; x <= cx + outerR; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= outerR && d >= innerR) {
          if (isRuneBand && d >= outerR - 1.3) {
            g.set(x, y, z, P.runeGlow, 'emissive_rune');
          } else {
            g.set(x, y, z, isRim ? P.bronzeBright : (y % 5 === 0 ? P.bronzeDark : P.bronzeMid), 'brass');
          }
        }
      }
    }
  }
  // Inner bronze clapper dangling below mouth
  boxClamped(g, cx - 1, 29, cz - 1, cx + 1, 40, cz + 1, P.ironDark, 'iron');
  boxClamped(g, cx - 2, 27, cz - 2, cx + 2, 30, cz + 2, P.bronzeBright, 'brass');

  // 5. Braided bell pull-rope descending along front-right pillar (+X, +Z)
  boxClamped(g, 48, 63, 44, 62, 65, 57, P.timberMid, 'timber'); // lever arm
  for (let y = 26; y <= 63; y += 1) {
    boxClamped(g, 61, y, 56, 62, y, 57, y % 3 === 0 ? P.ropeDark : P.ropeTan, 'fabric');
  }
  boxClamped(g, 60, 23, 55, 63, 26, 58, P.timberDark, 'timber'); // wooden pull grip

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
