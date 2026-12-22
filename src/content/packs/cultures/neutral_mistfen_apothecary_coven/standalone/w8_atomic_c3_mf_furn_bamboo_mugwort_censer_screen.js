/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/standalone/w8_atomic_c3_mf_furn_bamboo_mugwort_censer_screen.js
 * Wave S2W8D-AN02 standalone atomic furnishing (A-LIGHT-PORT):
 * `c3_mf_furn_bamboo_mugwort_censer_screen` (苦竹编织艾草驱瘴屏风灯架).
 *
 * Three-panel woven bitter-bamboo folding screen with brass hinges, dried mugwort herb
 * bundles, dangling brass incense censer, and an extending apothecary lantern arm.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c3_mf_furn_bamboo_mugwort_censer_screen';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'thatch', 'brass', 'iron', 'foliage', 'emissive_rune', 'fabric']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 88;
const DIM_Y = 88;
const DIM_Z = 44;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'screen_lantern_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 1.24, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.76 }) }),
  }),
  Object.freeze({
    id: 'censer_fuel_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 1.04, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 0.76 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'screen_lantern_light',
      kind: 'light',
      socket: 'screen_lantern_socket',
      at: Object.freeze([0.56, 1.24, 0.14]),
    }),
    Object.freeze({
      id: 'mugwort_censer_fuel',
      kind: 'fuel',
      socket: 'censer_fuel_socket',
      at: Object.freeze([-0.52, 1.04, 0.14]),
      accepts: Object.freeze(['herb', 'incense']),
      slots: 3,
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '苦竹编织艾草驱瘴屏风灯架',
  nameEn: 'Bamboo Mugwort Censer Screen',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'mistfen', 'screen', 'censer', 'light', 'fuel', 'atomic']),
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

function drawPanel(g, x0, z0, x1, z1, topY, P) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const isEdge = i <= 1 || i >= steps - 1;
    // Outer bitter-bamboo frame posts
    if (isEdge) {
      boxClamped(g, x - 1, 0, z - 1, x + 1, topY, z + 1, P.bambooDark, 'timber');
      for (let ny = 12; ny < topY; ny += 14) {
        boxClamped(g, x - 1, ny, z - 1, x + 1, ny + 1, z + 1, P.bambooNode, 'timber');
      }
    } else {
      // Bottom & top crossbars
      boxClamped(g, x, 6, z - 1, x, 9, z + 1, P.bambooDark, 'timber');
      boxClamped(g, x, topY - 3, z - 1, x, topY, z + 1, P.bambooDark, 'timber');
      boxClamped(g, x, Math.round(topY * 0.52), z - 1, x, Math.round(topY * 0.52) + 1, z + 1, P.bambooDark, 'timber');
      // Woven split-bamboo lattice
      for (let y = 10; y < topY - 3; y += 1) {
        const weave = ((i + y) % 4 === 0) || (i % 5 === 0) || (y % 6 === 0);
        if (weave) {
          boxClamped(g, x, y, z, x, y, z, ((i + y) % 2 === 0) ? P.weaveLight : P.weaveDark, 'thatch');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    bambooDark: 0x4b5134,
    bambooMid: 0x677046,
    bambooNode: 0x878f5d,
    weaveLight: 0xb6a473,
    weaveDark: 0x8d7d52,
    ironDark: 0x35393d,
    brassDark: 0x997834,
    brassBright: 0xd4b054,
    mugwortDark: 0x3d5c3e,
    mugwortMid: 0x5c8057,
    wardLinen: 0x5c6978,
    amberCore: 0xffd068,
    amberGlow: 0xf0a030,
  };

  // 1. Three-panel folding bitter-bamboo screen in shallow zig-zag
  drawPanel(g, 6, 28, 29, 14, 72, P);   // left wing
  drawPanel(g, 29, 14, 58, 14, 82, P);  // tall center panel
  drawPanel(g, 58, 14, 81, 28, 72, P);  // right wing

  // Grounded iron/bamboo trestle feet under panel corners (minY === 0)
  for (const [fx, fz] of [[6, 28], [29, 14], [58, 14], [81, 28]]) {
    boxClamped(g, fx - 3, 0, fz - 4, fx + 3, 3, fz + 4, P.ironDark, 'iron');
    boxClamped(g, fx - 2, 4, fz - 2, fx + 2, 7, fz + 2, P.bambooDark, 'timber');
  }

  // Brass folding hinges joining the 3 panels
  for (const hy of [22, 48, 66]) {
    boxClamped(g, 28, hy, 13, 30, hy + 2, 16, P.brassBright, 'brass');
    boxClamped(g, 57, hy, 13, 59, hy + 2, 16, P.brassBright, 'brass');
  }

  // 2. Hanging dried mugwort herb bundles & apothecary ward banner on center panel
  boxClamped(g, 41, 44, 15, 46, 70, 17, P.wardLinen, 'fabric');
  boxClamped(g, 42, 48, 17, 45, 66, 17, P.brassBright, 'brass');
  for (const hx of [34, 53]) {
    boxClamped(g, hx - 2, 54, 15, hx + 2, 66, 18, P.mugwortDark, 'foliage');
    boxClamped(g, hx - 1, 48, 16, hx + 1, 56, 18, P.mugwortMid, 'foliage');
    boxClamped(g, hx - 2, 64, 15, hx + 2, 65, 18, P.brassDark, 'brass');
  }

  // 3. Left-wing curved brass arm suspending perforated mugwort incense censer
  boxClamped(g, 16, 68, 22, 18, 76, 30, P.brassDark, 'brass');
  for (let y = 58; y <= 67; y += 2) {
    boxClamped(g, 17, y, 29, 17, y + 1, 29, P.ironDark, 'iron');
  }
  // Spherical brass incense censer body
  boxClamped(g, 13, 49, 25, 21, 56, 33, P.brassBright, 'brass');
  boxClamped(g, 14, 57, 26, 20, 58, 32, P.brassDark, 'brass');
  boxClamped(g, 15, 47, 27, 19, 48, 31, P.brassDark, 'brass');
  boxClamped(g, 16, 51, 28, 18, 54, 30, P.amberGlow, 'emissive_rune'); // smoldering ember glow inside

  // 4. Right-wing curved bamboo/brass apothecary lantern arm + glowing amber lantern
  boxClamped(g, 68, 70, 22, 72, 82, 32, P.bambooMid, 'timber');
  boxClamped(g, 69, 79, 24, 71, 83, 33, P.brassBright, 'brass');
  for (let y = 70; y <= 78; y += 1) {
    boxClamped(g, 70, y, 31, 70, y, 31, P.ironDark, 'iron');
  }
  // Apothecary lantern cap, glowing core (>= 4x8x4) & iron cage base
  boxClamped(g, 66, 68, 27, 74, 70, 35, P.ironDark, 'iron');
  boxClamped(g, 67, 56, 28, 73, 67, 34, P.amberCore, 'emissive_rune');
  boxClamped(g, 68, 58, 29, 72, 65, 33, P.amberGlow, 'emissive_rune');
  boxClamped(g, 66, 54, 27, 74, 56, 35, P.brassBright, 'brass');
  // Four corner lantern ribs
  for (const [rx, rz] of [[67, 28], [73, 28], [67, 34], [73, 34]]) {
    boxClamped(g, rx, 56, rz, rx, 68, rz, P.ironDark, 'iron');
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
