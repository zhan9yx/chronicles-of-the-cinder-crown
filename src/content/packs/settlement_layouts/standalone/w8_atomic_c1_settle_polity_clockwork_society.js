/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_clockwork_society.js
 * Wave S2W8D-AN04 standalone atomic polity monument:
 * `c1_settle_polity_clockwork_society` (发条遗迹考工学会).
 *
 * Open riveted iron-and-copper gear archway framing two interlocking vertical brass
 * cogwheels, a prominent circular steam-gauge dial with glass bezel, and twin exhaust
 * pipes.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c1_settle_polity_clockwork_society';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['iron', 'brass', 'metal', 'glass', 'stone']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 76;
const DIM_Y = 92;
const DIM_Z = 56;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'clockwork_control_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0.72, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.32, y: 0, z: 0.86 }) }),
  }),
  Object.freeze({
    id: 'clockwork_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.96, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clockwork_control',
      kind: 'control',
      socket: 'clockwork_control_socket',
      at: Object.freeze([0.32, 0.72, 0.22]),
    }),
    Object.freeze({
      id: 'clockwork_clue',
      kind: 'clue',
      socket: 'clockwork_clue_socket',
      at: Object.freeze([0, 0.96, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '发条遗迹考工学会',
  nameEn: 'Clockwork Society Gear Arch Monument',
  category: 'prop',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['settlement', 'polity', 'clockwork_society', 'control', 'clue', 'atomic']),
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

function drawCogwheel(g, cx, cy, cz, rOuter, rInner, teeth, thickness, colorMain, colorRim, mat) {
  const halfT = Math.floor(thickness / 2);
  for (let dy = -rOuter - 3; dy <= rOuter + 3; dy += 1) {
    for (let dx = -rOuter - 3; dx <= rOuter + 3; dx += 1) {
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const toothWave = Math.sin(a * teeth);
      const isTooth = toothWave > 0.25 && d > rOuter - 1 && d <= rOuter + 2.8;
      const isRim = d <= rOuter && d >= rOuter - 3.6;
      const isHub = d <= rInner;
      const isSpoke = d > rInner && d < rOuter - 3 && (Math.abs(Math.sin(a * 3)) < 0.22);
      if (isTooth || isRim || isHub || isSpoke) {
        boxClamped(g, cx + dx, cy + dy, cz - halfT, cx + dx, cy + dy, cz + halfT, isTooth || isHub ? colorRim : colorMain, mat);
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
    ironDark: 0x2c3138,
    ironMid: 0x454c56,
    copperDark: 0x8f4d2e,
    copperMid: 0xb86b42,
    brassDark: 0x997832,
    brassBright: 0xd9b355,
    steelLight: 0x8d96a1,
    dialWhite: 0xeae5d8,
    dialRed: 0xb83832,
    glassFace: 0xd8eef5,
    basaltBase: 0x484c52,
  };

  const cz = 28;

  // 1. Twin riveted iron foundation piers grounded at y = 0 (open central span!)
  boxClamped(g, 4, 0, 14, 22, 6, 42, P.basaltBase, 'stone');
  boxClamped(g, 54, 0, 14, 72, 6, 42, P.basaltBase, 'stone');
  // Low stone bridge threshold connecting the piers
  boxClamped(g, 22, 0, 20, 54, 3, 36, P.ironDark, 'iron');

  // Vertical iron archway piers rising to arch springline (y = 7..52)
  boxClamped(g, 7, 7, 20, 19, 52, 36, P.ironMid, 'iron');
  boxClamped(g, 57, 7, 20, 69, 52, 36, P.ironMid, 'iron');
  // Brass rivet bands along piers
  for (const ry of [16, 30, 44]) {
    boxClamped(g, 6, ry, 19, 20, ry + 2, 37, P.brassDark, 'brass');
    boxClamped(g, 56, ry, 19, 70, ry + 2, 37, P.brassDark, 'brass');
  }

  // 2. Curved copper gear-archway crown spanning across the top (center x = 38, y = 52)
  for (let deg = 0; deg <= 180; deg += 3) {
    const a = (deg * Math.PI) / 180;
    const ax = Math.round(38 + Math.cos(a) * 26);
    const ay = Math.round(52 + Math.sin(a) * 28);
    boxClamped(g, ax - 3, ay - 3, 21, ax + 3, ay + 3, 35, deg % 15 === 0 ? P.brassBright : P.copperMid, deg % 15 === 0 ? 'brass' : 'metal');
  }
  // Keystone brass finial atop arch
  boxClamped(g, 34, 80, 22, 42, 87, 34, P.brassBright, 'brass');
  boxClamped(g, 36, 88, 25, 40, 90, 31, P.copperDark, 'metal');

  // 3. Interlocking vertical brass cogwheels inside the archway frame
  // Primary large cogwheel (left-center)
  drawCogwheel(g, 30, 42, cz, 16, 4, 12, 4, P.brassDark, P.brassBright, 'brass');
  boxClamped(g, 28, 40, 17, 32, 44, 39, P.ironDark, 'iron'); // axle shaft

  // Secondary meshing cogwheel (upper-right)
  drawCogwheel(g, 49, 51, cz + 2, 10, 3, 8, 4, P.copperDark, P.brassBright, 'brass');
  boxClamped(g, 47, 49, 18, 51, 53, 38, P.ironDark, 'iron'); // axle shaft

  // 4. Prominent circular steam-gauge dial on right pier (+Z face, x = 54, y = 36, z = 37)
  const gx = 54;
  const gy = 36;
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 8.2 && d >= 6.4) {
        boxClamped(g, gx + dx, gy + dy, 37, gx + dx, gy + dy, 40, P.brassBright, 'brass');
      } else if (d < 6.4) {
        g.set(gx + dx, gy + dy, 38, P.dialWhite, 'stone');
        g.set(gx + dx, gy + dy, 39, P.glassFace, 'glass');
      }
    }
  }
  // Red gauge needle diagonal
  for (let t = 0; t <= 5; t += 1) {
    g.set(gx + t, gy + t, 39, P.dialRed, 'metal');
  }

  // 5. Twin copper exhaust steam pipes flanking outer piers
  for (const px of [3, 72]) {
    boxClamped(g, px - 1, 8, 25, px + 2, 66, 31, P.copperMid, 'metal');
    boxClamped(g, px - 2, 64, 24, px + 3, 68, 32, P.brassDark, 'brass');
    boxClamped(g, px - 1, 69, 25, px + 2, 74, 31, P.ironDark, 'iron');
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
