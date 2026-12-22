/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/standalone/w8_atomic_c8_str_wallbase_planter_steps.js
 * Standalone Wave S2W8D-AN02 furnishing module:
 * `c8_str_wallbase_planter_steps` (墙根花盆阶 / Sunny Wall-Base Brick Planter Steps).
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_wallbase_planter_steps';

const VOXEL_SIZE = 0.014;
const DIM_X = 96; // 1.344m
const DIM_Y = 82; // 1.148m
const DIM_Z = 58; // 0.812m

export const spec = Object.freeze({
  id: entryId,
  name: '墙根花盆阶',
  nameZh: '墙根花盆阶',
  nameEn: 'Sunny Wall-Base Brick Planter Steps',
  lore: '向阳墙根用旧青砖与厚木板垒起三层错落花阶，粗陶盆里挤满薄荷、天竺葵与垂藤常春藤，角落搁着一把长嘴黄铜洒水壶。',
  category: 'furnishing',
  familyId: 'living_town_streets_and_squares',
  variantId: 'wallbase_planter_steps',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.344,
  footprintD: 0.812,
  totalHeightM: 1.148,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['street', 'alley', 'planter', 'herbs', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_steps_surface',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.46, z: 0.08 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.6 }) }),
  }),
  Object.freeze({
    id: 'sock_steps_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.48 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.78, z: -0.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'surface_planter_shelf',
      kind: 'surface',
      socket: 'sock_steps_surface',
      at: Object.freeze([0.25, 0.46, 0.08]),
      accepts: Object.freeze(['pot', 'herb']),
      clearanceM: Object.freeze([0.35, 0.35, 0.35]),
    }),
    Object.freeze({
      id: 'resource_planter_herbs',
      kind: 'resource',
      socket: 'sock_steps_resource',
      at: Object.freeze([-0.25, 0.78, -0.1]),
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

function drawTerracottaPot(g, step, cx, yBase, cz, radius, height, potCol, rimCol, plantCol, bloomCol) {
  for (let dy = 0; dy <= height; dy += step) {
    const t = dy / height;
    const r = radius * (0.72 + t * 0.28);
    const isRim = dy >= height - 2;
    const col = isRim ? rimCol : potCol;
    boxS(g, step, cx - r, yBase + dy, cz - r, cx + r, yBase + dy + step - 1, cz + r, col, 'tile');
  }
  // Dark potting soil top
  boxS(g, step, cx - radius + 1, yBase + height - 1, cz - radius + 1, cx + radius - 1, yBase + height, cz + radius - 1, 0x3f2c1f, 'soil');
  // Lush herb foliage mound
  ellipS(g, step, cx, yBase + height + 5, cz, radius * 1.15, 6, radius * 1.15, plantCol, 'foliage');
  if (bloomCol) {
    for (const [ox, oy, oz] of [[-2, 9, 2], [2, 10, -1], [0, 11, 2]]) {
      boxS(g, step, cx + ox - 1, yBase + height + oy, cz + oz - 1, cx + ox + 1, yBase + height + oy + 2, cz + oz + 1, bloomCol, 'foliage');
    }
  }
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const resolvedId = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const opts = (typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : maybeOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const step = lod >= 1 ? 2 : 1;
  const vs = VOXEL_SIZE * step;
  const g = new VoxelCraftGrid(Math.ceil(DIM_X / step), Math.ceil(DIM_Y / step), Math.ceil(DIM_Z / step), {
    voxelSizeMeters: vs,
    materialKeys: ['stone', 'timber', 'tile', 'soil', 'foliage', 'brass'],
  });

  const stoneDark = 0x555b62;
  const stoneMid = 0x767c82;
  const stoneCap = 0x9aa0a6;
  const timberDark = 0x593a22;
  const timberMid = 0x825934;
  const terraA = 0xb85e3a;
  const terraARim = 0xd27850;
  const terraB = 0x9c4b30;
  const terraBRim = 0xbc6444;
  const terraC = 0xc97b4c;
  const terraCRim = 0xde9668;
  const leafDark = 0x2c5e2b;
  const leafMint = 0x4da05a;
  const leafBright = 0x67b54a;
  const ivyCol = 0x3b7838;
  const bloomRed = 0xd63a3a;
  const bloomGold = 0xf0be38;
  const bloomPink = 0xe87b9a;
  const brassCol = 0xc29240;

  // 1. Three-tier staggered stone & timber alley wall shelf grounded at y = 0
  // Tier 1 (front low step)
  boxS(g, step, 6, 0, 34, 89, 14, 52, stoneDark, 'stone');
  boxS(g, step, 4, 15, 33, 91, 17, 53, timberMid, 'timber');
  // Tier 2 (middle step)
  boxS(g, step, 6, 0, 19, 89, 31, 35, stoneMid, 'stone');
  boxS(g, step, 4, 32, 18, 91, 34, 36, timberMid, 'timber');
  // Tier 3 (back high step)
  boxS(g, step, 6, 0, 4, 89, 48, 20, stoneDark, 'stone');
  boxS(g, step, 4, 49, 3, 91, 51, 21, stoneCap, 'stone');
  // Side timber upright cheeks
  for (const sx of [6, 87]) {
    boxS(g, step, sx, 0, 4, sx + 2, 54, 12, timberDark, 'timber');
  }

  // 2. Mismatched terracotta flowerpots across all 3 tiers
  // Tier 3 (top, yBase = 52)
  drawTerracottaPot(g, step, 20, 52, 12, 7, 13, terraA, terraARim, leafDark, bloomRed);
  drawTerracottaPot(g, step, 45, 52, 12, 8, 15, terraB, terraBRim, leafMint, bloomGold);
  drawTerracottaPot(g, step, 72, 52, 12, 6, 11, terraC, terraCRim, leafBright, bloomPink);

  // Tier 2 (middle, yBase = 35)
  drawTerracottaPot(g, step, 22, 35, 27, 7, 12, terraC, terraCRim, leafMint, bloomPink);
  drawTerracottaPot(g, step, 50, 35, 27, 6, 11, terraA, terraARim, leafDark, bloomRed);

  // Tier 1 (front, yBase = 18)
  drawTerracottaPot(g, step, 18, 18, 43, 6, 10, terraB, terraBRim, leafBright, bloomGold);
  drawTerracottaPot(g, step, 42, 18, 43, 7, 12, terraA, terraARim, leafMint, bloomRed);

  // 3. Long-spout brass watering can sitting on Tier 1 right corner
  boxS(g, step, 70, 18, 39, 80, 29, 48, brassCol, 'brass');
  boxS(g, step, 68, 22, 43, 70, 28, 44, brassCol, 'brass'); // handle back
  boxS(g, step, 80, 20, 43, 86, 28, 44, brassCol, 'brass'); // spout
  boxS(g, step, 85, 27, 42, 87, 30, 45, brassCol, 'brass'); // rose nozzle

  // 4. Trailing ivy cascading down left & right shelf edges
  for (const [ix, iz, len] of [[10, 52, 14], [32, 35, 12], [62, 20, 15], [84, 52, 11]]) {
    for (let dy = 0; dy < len; dy += step) {
      const sway = Math.round(Math.sin(dy * 0.4) * 1.4);
      const yTop = iz === 52 ? 17 : iz === 35 ? 34 : 51;
      boxS(g, step, ix + sway - 1, yTop - dy, iz, ix + sway + 1, yTop - dy + step - 1, iz + 1, ivyCol, 'foliage');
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
