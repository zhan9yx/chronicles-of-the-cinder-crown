/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/standalone/w8_atomic_c11_trp_frost_mist_fissure_grate.js
 * Wave S2W8D-AN06 standalone atomic prop:
 * `c11_trp_frost_mist_fissure_grate` (寒雾地裂铁栅).
 *
 * Forged-iron dungeon floor grate spanning a recessed dark-slate stone fissure
 * rimmed with pale rime frost crystals and rune-etched corner locking bolts.
 * Uses pale frost/ice-white/slate tones (zero pure blue water slabs).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c11_trp_frost_mist_fissure_grate';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['stone', 'ashlar', 'forged_metal', 'iron', 'ice', 'snow', 'emissive_rune']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 88;
const DIM_Y = 38;
const DIM_Z = 88;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'grate_bolt_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0.48, z: 0.56 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 1.1 }) }),
  }),
  Object.freeze({
    id: 'fissure_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.46, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.1 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'grate_lock_control',
      kind: 'control',
      socket: 'grate_bolt_socket',
      at: Object.freeze([0.56, 0.48, 0.56]),
    }),
    Object.freeze({
      id: 'fissure_frost_clue',
      kind: 'clue',
      socket: 'fissure_clue_socket',
      at: Object.freeze([0, 0.46, 0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '寒雾地裂铁栅',
  nameEn: 'Frost Mist Fissure Grate',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['labyrinth', 'deepwell', 'trap', 'grate', 'frost', 'control', 'clue', 'atomic']),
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

function drawCrystalSpire(g, cx, cy, cz, h, rBase, colorMain, colorTip, mat) {
  for (let y = 0; y <= h; y += 1) {
    const t = y / Math.max(1, h);
    const r = Math.max(0, Math.round(rBase * (1 - t)));
    boxClamped(g, cx - r, cy + y, cz - r, cx + r, cy + y, cz + r, t > 0.65 ? colorTip : colorMain, mat);
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    slateDeep: 0x353b42,
    slateMid: 0x4f5761,
    slateRim: 0x6f7882,
    ashlarTrim: 0x848d96,
    ironDark: 0x262a2f,
    ironMid: 0x3d434b,
    forgedEdge: 0x57606b,
    rimeWhite: 0xedf2f5,
    frostPale: 0xd6e2e8,
    icePale: 0xc4d4de,
    runeFrost: 0xd8f3f8,
  };

  // 1. Thick recessed stone dungeon floor curb frame grounded at y = 0 (y = 0..20)
  boxClamped(g, 2, 0, 2, 85, 20, 85, P.slateDeep, 'stone');
  // Recessed ashlar border lip around the central grate opening
  boxClamped(g, 2, 18, 2, 85, 20, 14, P.ashlarTrim, 'ashlar');
  boxClamped(g, 2, 18, 73, 85, 20, 85, P.ashlarTrim, 'ashlar');
  boxClamped(g, 2, 18, 14, 14, 20, 73, P.ashlarTrim, 'ashlar');
  boxClamped(g, 73, 18, 14, 85, 20, 73, P.ashlarTrim, 'ashlar');

  // Carve deep open hollow fissure chasm cleanly inside the stone frame (zero blue water slabs!)
  g.clearBox(15, 3, 15, 72, 22, 72);
  // Jagged dark-slate diagonal fissure walls narrowing downward inside the pit
  for (let y = 3; y <= 18; y += 1) {
    const squeeze = Math.round((1 - y / 18) * 14);
    boxClamped(g, 15, y, 15, 15 + squeeze, y, 72, P.slateDeep, 'stone');
    boxClamped(g, 72 - squeeze, y, 15, 72, y, 72, P.slateMid, 'stone');
  }
  // Frost rime floor crust deep inside the fissure bottom
  boxClamped(g, 29, 3, 18, 58, 3, 69, P.frostPale, 'snow');

  // 2. Heavy forged-iron dungeon floor grate spanning the fissure opening (y = 19..22)
  boxClamped(g, 14, 19, 14, 73, 22, 17, P.ironDark, 'iron');
  boxClamped(g, 14, 19, 70, 73, 22, 73, P.ironDark, 'iron');
  boxClamped(g, 14, 19, 14, 17, 22, 73, P.ironDark, 'iron');
  boxClamped(g, 70, 19, 14, 73, 22, 73, P.ironDark, 'iron');

  // Criss-crossing heavy forged-iron bars leaving open gaps down into the fissure
  for (let x = 23; x <= 64; x += 10) {
    boxClamped(g, x, 19, 17, x + 2, 22, 70, P.ironMid, 'forged_metal');
    boxClamped(g, x + 1, 22, 17, x + 1, 22, 70, P.forgedEdge, 'forged_metal');
  }
  for (let z = 26; z <= 61; z += 17) {
    boxClamped(g, 17, 20, z, 70, 21, z + 2, P.ironDark, 'iron');
  }

  // 3. Four massive rune-etched locking corner bolts (y = 20..26)
  for (const [bx, bz] of [[15, 15], [72, 15], [15, 72], [72, 72]]) {
    boxClamped(g, bx - 4, 20, bz - 4, bx + 4, 24, bz + 4, P.ironDark, 'iron');
    boxClamped(g, bx - 2, 25, bz - 2, bx + 2, 26, bz + 2, P.runeFrost, 'emissive_rune');
  }

  // 4. Clustered pale rime frost crystal spires creeping up from the fissure lip
  drawCrystalSpire(g, 12, 20, 24, 13, 3, P.icePale, P.rimeWhite, 'ice');
  drawCrystalSpire(g, 18, 21, 18, 9, 2, P.frostPale, P.rimeWhite, 'snow');
  drawCrystalSpire(g, 75, 20, 60, 14, 3, P.icePale, P.rimeWhite, 'ice');
  drawCrystalSpire(g, 68, 21, 66, 10, 2, P.frostPale, P.rimeWhite, 'snow');
  drawCrystalSpire(g, 66, 20, 12, 11, 2, P.icePale, P.rimeWhite, 'ice');
  drawCrystalSpire(g, 20, 20, 74, 8, 2, P.frostPale, P.rimeWhite, 'snow');

  // Subtle pale rime dusting along iron curb edges
  for (let i = 18; i <= 68; i += 8) {
    boxClamped(g, i, 21, 12, i + 3, 21, 14, P.rimeWhite, 'snow');
    boxClamped(g, i, 21, 73, i + 3, 21, 75, P.frostPale, 'snow');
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
