/**
 * @file src/content/packs/cultures/marches_ironthorn/standalone/w8_atomic_c3_it_furn_wolfpelt_bunk_alcove_bed.js
 * Wave S2W8D-AN02 standalone atomic furnishing:
 * `c3_it_furn_wolfpelt_bunk_alcove_bed` (狼皮厚毡双层防风暖榻).
 *
 * Heavy dark-pine windproof double-tier bunk alcove with forged-iron brackets, thick
 * draped grey wolf pelts, wool quilts, under-bunk storage chest, slanted overhang roof,
 * and timber-and-iron climb ladder.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c3_it_furn_wolfpelt_bunk_alcove_bed';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'iron', 'brass', 'fur', 'fabric', 'leather']);

const BASE_VOXEL_SIZE = 0.024;
const DIM_X = 72;
const DIM_Y = 96;
const DIM_Z = 88;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bunk_rest_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }) }),
  }),
  Object.freeze({
    id: 'underbunk_storage_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 1.24 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0.22, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.24, y: 0, z: 1.38 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bunk_rest',
      kind: 'rest',
      socket: 'bunk_rest_socket',
      at: Object.freeze([0, 0.56, 0.1]),
    }),
    Object.freeze({
      id: 'underbunk_storage',
      kind: 'storage',
      socket: 'underbunk_storage_socket',
      at: Object.freeze([-0.24, 0.22, 0.9]),
      accepts: Object.freeze(['cloak', 'blanket']),
      slots: 4,
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '狼皮厚毡双层防风暖榻',
  nameEn: 'Wolfpelt Bunk Alcove Bed',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'ironthorn', 'bunk_bed', 'storage', 'wolfpelt', 'atomic']),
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
    pineDark: 0x3b2a1e,
    pineMid: 0x563d2b,
    pineWarm: 0x6f5038,
    ironDark: 0x2f343c,
    ironMid: 0x454c56,
    brassRing: 0xc29842,
    peltGrey: 0x767a80,
    peltDark: 0x4d5157,
    peltLight: 0x9fa3a8,
    woolRust: 0x7d3a2d,
    woolCharcoal: 0x3e4044,
    woolOat: 0xc4b69c,
    leatherDark: 0x543120,
  };

  // 1. Heavy timber corner posts grounded at y = 0 with iron base shoes
  const posts = [
    [3, 4],
    [68, 4],
    [3, 74],
    [68, 74],
  ];
  for (const [px, pz] of posts) {
    boxClamped(g, px - 3, 0, pz - 3, px + 3, 5, pz + 3, P.ironDark, 'iron');
    boxClamped(g, px - 2, 6, pz - 2, px + 2, 86, pz + 2, P.pineDark, 'timber');
    // Iron strap collars at bunk tiers
    for (const ry of [18, 52, 80]) {
      boxClamped(g, px - 3, ry, pz - 3, px + 3, ry + 2, pz + 3, P.ironMid, 'iron');
    }
  }

  // 2. Enclosed three-sided windproof timber alcove walls (-Z, -X, +X)
  boxClamped(g, 3, 6, 3, 68, 84, 6, P.pineMid, 'timber');
  boxClamped(g, 2, 6, 4, 5, 84, 74, P.pineMid, 'timber');
  boxClamped(g, 66, 6, 4, 69, 84, 74, P.pineMid, 'timber');
  // Subtle horizontal plank grooves along back wall
  for (let y = 12; y <= 78; y += 8) {
    boxClamped(g, 6, y, 6, 65, y, 7, P.pineDark, 'timber');
  }
  // Slanted windproof alcove roof canopy overhang (y = 84..92)
  for (let z = 2; z <= 79; z += 1) {
    const ry = 85 + Math.round((1 - z / 80) * 6);
    boxClamped(g, 1, ry, z, 70, ry + 2, z, z % 6 === 0 ? P.pineDark : P.pineWarm, 'timber');
  }
  boxClamped(g, 1, 84, 78, 70, 86, 80, P.ironDark, 'iron');

  // 3. Under-bunk grounded storage chest & brass pull rings (y = 0..13)
  boxClamped(g, 6, 0, 8, 46, 13, 73, P.pineDark, 'timber');
  boxClamped(g, 8, 2, 73, 25, 11, 75, P.pineWarm, 'timber');
  boxClamped(g, 27, 2, 73, 44, 11, 75, P.pineWarm, 'timber');
  boxClamped(g, 15, 6, 75, 18, 8, 76, P.brassRing, 'brass');
  boxClamped(g, 34, 6, 75, 37, 8, 76, P.brassRing, 'brass');

  // 4. Lower bunk frame, wool quilt, leather bolster & draped grey wolf pelt (y = 14..29)
  boxClamped(g, 5, 14, 7, 66, 18, 74, P.pineDark, 'timber');
  boxClamped(g, 6, 19, 8, 65, 23, 71, P.woolOat, 'fabric'); // mattress
  boxClamped(g, 8, 24, 10, 22, 28, 32, P.leatherDark, 'leather'); // bolster
  boxClamped(g, 20, 24, 8, 65, 26, 71, P.woolRust, 'fabric'); // wool quilt
  // Draped thick wolf pelt spilling over front bunk rail
  for (let x = 16; x <= 50; x += 1) {
    const wave = Math.round(2 * Math.sin(x * 0.45));
    boxClamped(g, x, 24, 48, x, 28, 75, (x % 3 === 0) ? P.peltLight : (x % 2 === 0) ? P.peltGrey : P.peltDark, 'fur');
    boxClamped(g, x, 13 + wave, 74, x, 27, 76, (x % 4 === 0) ? P.peltDark : P.peltGrey, 'fur');
  }

  // 5. Upper bunk frame, wool quilt, bolster & wolf pelt throw (y = 48..63)
  boxClamped(g, 5, 48, 7, 66, 52, 74, P.pineDark, 'timber');
  boxClamped(g, 5, 53, 72, 48, 59, 75, P.pineWarm, 'timber'); // safety guard rail
  boxClamped(g, 6, 53, 8, 65, 57, 71, P.woolOat, 'fabric');
  boxClamped(g, 8, 58, 10, 22, 62, 32, P.leatherDark, 'leather');
  boxClamped(g, 20, 58, 8, 65, 60, 71, P.woolCharcoal, 'fabric');
  for (let x = 22; x <= 46; x += 1) {
    const wave = Math.round(1.8 * Math.cos(x * 0.5));
    boxClamped(g, x, 58, 50, x, 62, 75, (x % 3 === 0) ? P.peltLight : P.peltGrey, 'fur');
    boxClamped(g, x, 46 + wave, 75, x, 61, 77, (x % 3 === 0) ? P.peltDark : P.peltGrey, 'fur');
  }

  // 6. Heavy timber-and-iron climb ladder on front-right (+Z, x = 51..64)
  boxClamped(g, 51, 0, 77, 53, 60, 79, P.pineDark, 'timber');
  boxClamped(g, 62, 0, 77, 64, 60, 79, P.pineDark, 'timber');
  for (let ry = 10; ry <= 54; ry += 10) {
    boxClamped(g, 52, ry, 76, 63, ry + 2, 79, P.ironMid, 'iron');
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
