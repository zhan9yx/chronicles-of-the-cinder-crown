/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/standalone/w8_atomic_c6_mhe_track_jadescale_waterbeast.js
 * Wave S2W8D-AN08 standalone atomic ecology track (A-DRY-WATER-SHELL):
 * `c6_mhe_track_jadescale_waterbeast` (碧鳞水兽爪印泥潭).
 *
 * Recessed riverbank mud-and-riverstone depression bearing deep three-toed webbed claw
 * tracks and shed jade-green scales (`scale` material). 100% DRY watertight footprint
 * basin shell with ZERO static blue/cyan water voxels.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_mhe_track_jadescale_waterbeast';
export const ITEM_ID = ENTRY_ID;
export const entryId = ENTRY_ID;

const CANONICAL_MATERIALS = Object.freeze(['soil', 'stone', 'scale', 'foliage']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 76;
const DIM_Y = 26;
const DIM_Z = 76;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'track_puddle_basin',
    closedShell: true,
    initialMass: 0,
    capacityKg: 12,
    fluidType: 'water',
    boundsLocal: Object.freeze({
      min: Object.freeze([-0.45, 0.04, -0.45]),
      max: Object.freeze([0.45, 0.14, 0.45]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'track_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.16, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
  }),
  Object.freeze({
    id: 'track_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.14, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.74, y: 0, z: 0.68 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'track_clue',
      kind: 'clue',
      socket: 'track_clue_socket',
      at: Object.freeze([0, 0.16, 0]),
    }),
    Object.freeze({
      id: 'track_puddle_water',
      kind: 'water',
      socket: 'track_water_socket',
      at: Object.freeze([0, 0.14, 0]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '碧鳞水兽爪印泥潭',
  nameEn: 'Jadescale Waterbeast Track Basin',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['monster_ecology', 'track', 'dry_shell', 'water', 'clue', 'atomic']),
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
    mudDeep: 0x3b3126,
    mudMid: 0x574837,
    mudRim: 0x73604a,
    stoneDark: 0x51575c,
    stoneMid: 0x70777d,
    stonePale: 0x8d959c,
    scaleDeep: 0x26664e,
    scaleJade: 0x3d9973,
    scaleBright: 0x62bf96,
    mossDeep: 0x3c6138,
    reedGreen: 0x5e8a4e,
  };

  const cx = 38;
  const cz = 38;

  // 1. Watertight dry mud & riverstone riverbank depression grounded at y = 0 (zero blue/cyan water voxels!)
  for (let z = 4; z <= 71; z += 1) {
    for (let x = 4; x <= 71; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 33) {
        const wave = Math.sin(x * 0.35) * 1.2 + Math.cos(z * 0.35) * 1.2;
        if (d <= 22) {
          // Solid watertight dry mud basin floor (y = 0..5)
          boxClamped(g, x, 0, z, x, 5, z, P.mudDeep, 'soil');
        } else {
          // Raised muddy riverbank lip forming closed containment shell (y = 0..11)
          const rimH = Math.round(9 + wave * 0.8 + (d < 29 ? 2 : -1));
          boxClamped(g, x, 0, z, x, rimH, z, d > 29 ? P.mudMid : P.mudRim, 'soil');
        }
      }
    }
  }

  // 2. Deep three-toed webbed claw track pressed cleanly into the dry mud floor
  // Heel pad impression
  boxClamped(g, cx - 7, 3, cz + 4, cx + 7, 6, cz + 14, P.mudMid, 'soil');
  g.clearBox(cx - 5, 4, cz + 6, cx + 5, 10, cz + 12);
  // Three radiating webbed toe trenches pointing toward -Z
  const toes = [
    { dx: -0.58, dz: -0.82, len: 16 },
    { dx: 0.0, dz: -1.0, len: 19 },
    { dx: 0.58, dz: -0.82, len: 16 },
  ];
  for (const toe of toes) {
    for (let i = 0; i <= toe.len; i += 1) {
      const tx = Math.round(cx + toe.dx * i);
      const tz = Math.round(cz + 4 + toe.dz * i);
      const w = i > toe.len - 4 ? 1 : 2;
      g.clearBox(tx - w, 4, tz - w, tx + w, 12, tz + w);
    }
  }

  // 3. Rounded riverstones lining the watertight rim
  const rocks = [
    [16, 20, 4, 13], [24, 12, 5, 14], [52, 14, 5, 13],
    [60, 28, 4, 14], [56, 56, 5, 13], [20, 58, 5, 14], [12, 40, 4, 12],
  ];
  for (const [rx, rz, rr, rh] of rocks) {
    boxClamped(g, rx - rr, 6, rz - rr, rx + rr, rh, rz + rr, rh % 2 === 0 ? P.stoneMid : P.stoneDark, 'stone');
    boxClamped(g, rx - rr + 1, rh + 1, rz - rr + 1, rx + rr - 1, rh + 1, rz + rr - 1, P.stonePale, 'stone');
  }

  // 4. Shed jade-green scales resting on the dry mud rim and edge of the footprint
  const scales = [
    [cx - 14, 10, cz - 10], [cx + 15, 10, cz - 6], [cx + 10, 6, cz + 14],
    [cx - 10, 6, cz + 16], [cx + 18, 11, cz + 8], [cx - 18, 10, cz + 6],
  ];
  for (let i = 0; i < scales.length; i += 1) {
    const [sx, sy, sz] = scales[i];
    boxClamped(g, sx - 2, sy, sz - 2, sx + 2, sy + 1, sz + 2, i % 2 === 0 ? P.scaleJade : P.scaleDeep, 'scale');
    g.set(sx, sy + 1, sz, P.scaleBright, 'scale');
  }

  // 5. Bank-edge moss cushions & short reed tufts framing outer corners
  const tufts = [[13, 18, 12], [61, 16, 15], [62, 58, 11], [15, 62, 13]];
  for (const [tx, tz, th] of tufts) {
    boxClamped(g, tx - 3, 8, tz - 3, tx + 3, 11, tz + 3, P.mossDeep, 'foliage');
    boxClamped(g, tx - 1, 11, tz - 1, tx, 11 + th, tz, P.reedGreen, 'foliage');
    boxClamped(g, tx + 1, 11, tz + 1, tx + 2, 11 + Math.max(4, th - 4), tz + 2, P.reedGreen, 'foliage');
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
    fluidContainers,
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
  fluidContainers,
  build,
  buildVisual,
});
