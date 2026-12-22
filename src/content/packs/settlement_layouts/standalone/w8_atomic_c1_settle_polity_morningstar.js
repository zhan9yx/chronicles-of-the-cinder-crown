/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_morningstar.js
 * Standalone Wave S2W8D-AN04 polity prop module:
 * `c1_settle_polity_morningstar` (晨星王冠领 / Morningstar Crown Royal Milestone).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_polity_morningstar';

const VOXEL_SIZE = 0.016;
const DIM_X = 68; // 1.088m
const DIM_Y = 140; // 2.24m
const DIM_Z = 68; // 1.088m

export const spec = Object.freeze({
  id: entryId,
  name: '晨星王冠领',
  nameZh: '晨星王冠领',
  nameEn: 'Morningstar Crown Royal Milestone',
  lore: '乳白槽纹大理石皇家界碑，碑身镌刻铭文，顶端加冕镀金八角晨星王冠尖饰，旁垂绯红丝绒纹章长旗。',
  category: 'prop',
  familyId: 'settlement_polities',
  variantId: 'morningstar',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.088,
  footprintD: 1.088,
  totalHeightM: 2.24,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['polity', 'morningstar', 'milestone', 'royal', 'marble', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_morningstar_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.56 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.68, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.72 }) }),
  }),
  Object.freeze({
    id: 'sock_morningstar_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.96, z: 0.22 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.68 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clue_morningstar_crown',
      kind: 'clue',
      socket: 'sock_morningstar_clue',
      at: Object.freeze([0.0, 1.68, 0.14]),
    }),
    Object.freeze({
      id: 'text_milestone_inscription',
      kind: 'text',
      socket: 'sock_morningstar_text',
      at: Object.freeze([0.0, 0.96, 0.22]),
    }),
  ]),
});

function boxS(g, step, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.min(x0, x1) / step)));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1) / step)));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.min(y0, y1) / step)));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1) / step)));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.min(z0, z1) / step)));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1) / step)));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function ellipS(g, step, cx, cy, cz, rx, ry, rz, color, mat) {
  g.ellipsoid(
    Math.round(cx / step),
    Math.round(cy / step),
    Math.round(cz / step),
    Math.max(1, rx / step),
    Math.max(1, ry / step),
    Math.max(1, rz / step),
    color,
    mat,
  );
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['stone', 'ashlar', 'brass', 'fabric', 'silk'],
  });

  const marbleDark = 0xc8c2b6;
  const marbleMid = 0xe2dcd0;
  const marbleBright = 0xf4f0e6;
  const goldBright = 0xe8c04e;
  const goldDeep = 0xb88c28;
  const velvetRed = 0x8f1c28;
  const velvetBright = 0xb82836;
  const inkGold = 0xd6ae40;

  const cx = 34;
  const cz = 34;

  // 1. Octagonal stepped cream-marble base grounded at y = 0
  for (let y = 0; y <= 14; y += step) {
    const r = y <= 5 ? 20 : y <= 10 ? 16 : 13;
    const col = y <= 5 ? marbleDark : marbleMid;
    for (let z = cz - r; z <= cz + r; z += step) {
      for (let x = cx - r; x <= cx + r; x += step) {
        if (Math.abs(x - cx) + Math.abs(z - cz) <= r * 1.42) {
          boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, col, 'stone');
        }
      }
    }
  }

  // 2. Fluted cream-marble cylindrical milestone shaft (y = 15..94)
  for (let y = 15; y <= 94; y += step) {
    const r = 10 - (y - 15) * 0.015;
    for (let z = cz - 12; z <= cz + 12; z += step) {
      for (let x = cx - 12; x <= cx + 12; x += step) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Fluting channels every 45 deg
        const flute = Math.sin(Math.atan2(dz, dx) * 8) > 0.45 && d > r - 1.4;
        const col = flute ? marbleDark : d > r - 1.2 ? marbleBright : marbleMid;
        boxS(g, step, x, y, z, x + step - 1, y + step - 1, z + step - 1, col, 'ashlar');
      }
    }
  }

  // Inscription bronze plaque embedded on front face
  boxS(g, step, cx - 6, 48, cz + 8, cx + 6, 72, cz + 11, marbleBright, 'ashlar');
  boxS(g, step, cx - 5, 50, cz + 10, cx + 5, 70, cz + 12, goldDeep, 'brass');
  for (const ry of [54, 58, 62, 66]) {
    boxS(g, step, cx - 4, ry, cz + 12, cx + 4, ry + 1, cz + 12, goldBright, 'brass');
  }

  // 3. Flared marble capital & gilded crown collar (y = 95..106)
  boxS(g, step, cx - 12, 95, cz - 12, cx + 12, 99, cz + 12, marbleBright, 'ashlar');
  boxS(g, step, cx - 13, 100, cz - 13, cx + 13, 104, cz + 13, goldDeep, 'brass');
  boxS(g, step, cx - 11, 105, cz - 11, cx + 11, 108, cz + 11, goldBright, 'brass');

  // 4. Gilded eight-point morningstar crown finial (y = 109..136)
  ellipS(g, step, cx, 118, cz, 7, 7, 7, goldBright, 'brass');
  // 8 cardinal & diagonal spikes
  const dirs = [
    [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0],
    [0, 0, 1], [0, 0, -1], [0.7, 0.7, 0], [-0.7, 0.7, 0],
  ];
  for (const [dx, dy, dz] of dirs) {
    for (let i = 1; i <= 11; i += step) {
      const px = Math.round(cx + dx * i * 1.4);
      const py = Math.round(118 + dy * i * 1.4);
      const pz = Math.round(cz + dz * i * 1.4);
      const w = i < 6 ? 2 : 1;
      boxS(g, step, px - w, py - w, pz - w, px + w, py + w, pz + w, i > 7 ? goldBright : goldDeep, 'brass');
    }
  }

  // 5. Crimson velvet heraldic pennant extending from right brass crossbar
  boxS(g, step, cx + 8, 86, cz - 1, cx + 29, 89, cz + 1, goldBright, 'brass');
  for (let y = 32; y <= 85; y += step) {
    const t = (85 - y) / 53;
    // Swallowtail notch at bottom
    const leftX = cx + 11;
    const rightX = cx + 27;
    for (let x = leftX; x <= rightX; x += step) {
      const midDist = Math.abs(x - (leftX + rightX) * 0.5);
      if (t > 0.78 && midDist < (t - 0.78) * 32) continue;
      const swayZ = Math.round(Math.sin(t * Math.PI * 1.6) * 2.2);
      const isEdge = x <= leftX + 1 || x >= rightX - 1;
      const isStripe = Math.abs(x - (leftX + rightX) * 0.5) < 2 && y >= 48 && y <= 76;
      const col = isEdge || isStripe ? inkGold : y % 8 < 4 ? velvetRed : velvetBright;
      const mat = col === inkGold ? 'silk' : 'fabric';
      boxS(g, step, x, y, cz + swayZ - 1, x + step - 1, y + step - 1, cz + swayZ + 1, col, mat);
    }
  }

  opts?.inspectGrid?.(g, 'root');

  const h = finish(resolvedId, g, { ...opts, lodLevel: lod, lod, lodStep: step }, {
    spec,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  if (h && typeof h === 'object') {
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
