/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w8_atomic_c10_cst_brine_timber_flume.js
 * Wave S2W8D-AN05 standalone atomic prop (A-DRY-WATER-SHELL):
 * `c10_cst_brine_timber_flume` (引卤木水槽).
 *
 * Elevated A-frame trestle-supported hollowed timber salt-brine flume trough with
 * iron strap collars, sliding wooden sluice gate & peg, and pale crystalline salt-crust
 * rim deposits. 100% DRY hollow channel with zero static blue water voxels.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c10_cst_brine_timber_flume';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'endgrain', 'iron', 'snow']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 112;
const DIM_Y = 58;
const DIM_Z = 36;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brine_flume',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 140,
    rimHeightM: 0.92,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.9, 0.65, -0.18]),
      max: Object.freeze([0.9, 0.88, 0.18]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'flume_water_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
  }),
  Object.freeze({
    id: 'sluice_peg_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.68 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0.98, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.82 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'flume_water',
      kind: 'water',
      socket: 'flume_water_socket',
      at: Object.freeze([0, 0.92, 0]),
    }),
    Object.freeze({
      id: 'sluice_peg_control',
      kind: 'control',
      socket: 'sluice_peg_socket',
      at: Object.freeze([0.48, 0.98, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '引卤木水槽',
  nameEn: 'Brine Timber Flume',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['maritime', 'coastal', 'saltmarsh', 'water', 'dry_shell', 'control', 'atomic']),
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
    woodDark: 0x4d3826,
    woodMid: 0x6e5238,
    woodWeathered: 0x8a7054,
    endgrain: 0x9c8264,
    ironDark: 0x33383e,
    ironRust: 0x5c3e2e,
    saltWhite: 0xebe8e0,
    saltPale: 0xd9d4c8,
  };

  // 1. Three splayed A-frame timber trestle bents grounded at y = 0
  for (const tx of [18, 56, 94]) {
    // Mudsill sleeper beam grounded at y = 0
    boxClamped(g, tx - 3, 0, 3, tx + 3, 3, 32, P.woodDark, 'timber');
    // Left & right angled trestle legs converging toward trough cradle
    for (let y = 3; y <= 32; y += 1) {
      const f = (y - 3) / 29;
      const zL = Math.round(5 + f * 3);
      const zR = Math.round(30 - f * 3);
      boxClamped(g, tx - 2, y, zL, tx + 2, y, zL + 2, P.woodMid, 'timber');
      boxClamped(g, tx - 2, y, zR - 2, tx + 2, y, zR, P.woodMid, 'timber');
    }
    // Cross-tie brace & upper cradle beam
    boxClamped(g, tx - 2, 16, 7, tx + 2, 19, 28, P.woodDark, 'timber');
    boxClamped(g, tx - 3, 30, 6, tx + 3, 33, 29, P.woodDark, 'timber');
    // Iron strap collars around cradle beam ends
    boxClamped(g, tx - 3, 30, 6, tx + 3, 33, 8, P.ironDark, 'iron');
    boxClamped(g, tx - 3, 30, 27, tx + 3, 33, 29, P.ironDark, 'iron');
  }

  // 2. Longitudinal elevated hollowed timber brine flume trough (y = 33..46, rim = 0.92m)
  // Solid plank floor (y = 33..35)
  boxClamped(g, 8, 33, 8, 104, 35, 27, P.woodMid, 'timber');
  // Thick side walls (z = 8..10 and z = 25..27)
  boxClamped(g, 8, 36, 8, 104, 46, 10, P.woodWeathered, 'timber');
  boxClamped(g, 8, 36, 25, 104, 46, 27, P.woodWeathered, 'timber');
  // End-grain board faces at west & east ends
  boxClamped(g, 8, 33, 8, 9, 46, 27, P.endgrain, 'endgrain');
  boxClamped(g, 103, 33, 8, 104, 46, 27, P.endgrain, 'endgrain');

  // Iron reinforcing hoops wrapping exterior of the flume trough
  for (const hx of [28, 46, 66, 98]) {
    boxClamped(g, hx, 32, 7, hx + 1, 46, 8, P.ironDark, 'iron');
    boxClamped(g, hx, 32, 27, hx + 1, 46, 28, P.ironDark, 'iron');
    boxClamped(g, hx, 32, 8, hx + 1, 33, 27, P.ironRust, 'iron');
  }

  // Explicitly assert 100% DRY hollow channel air (x = 10..102, y = 36..49, z = 11..24)
  g.clearBox(10, 36, 11, 102, 49, 24);

  // Subtle crystalline salt-crust rim deposits along top lip (mineral white, zero blue!)
  for (let x = 14; x <= 98; x += 4) {
    if ((x * 3) % 5 < 3) {
      boxClamped(g, x, 46, 8, x + 2, 47, 10, x % 8 === 0 ? P.saltWhite : P.saltPale, 'snow');
    }
    if ((x * 7) % 5 < 3) {
      boxClamped(g, x, 46, 25, x + 2, 47, 27, x % 8 === 2 ? P.saltWhite : P.saltPale, 'snow');
    }
  }

  // 3. Wooden sluice gate frame & sliding locking peg at x = 80
  const gx = 80;
  boxClamped(g, gx - 2, 36, 7, gx + 2, 54, 10, P.woodDark, 'timber');
  boxClamped(g, gx - 2, 36, 25, gx + 2, 54, 28, P.woodDark, 'timber');
  boxClamped(g, gx - 2, 51, 7, gx + 2, 54, 28, P.woodDark, 'timber');
  // Partially raised wooden gate leaf leaving open dry gap underneath
  boxClamped(g, gx - 1, 41, 11, gx + 1, 50, 24, P.woodMid, 'timber');
  // Vertical locking handle peg & iron pin
  boxClamped(g, gx - 1, 51, 16, gx + 1, 57, 19, P.endgrain, 'endgrain');
  boxClamped(g, gx - 2, 54, 15, gx + 2, 55, 20, P.ironDark, 'iron');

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
    fluidContainers,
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
  fluidContainers,
  build,
  buildVisual,
});
