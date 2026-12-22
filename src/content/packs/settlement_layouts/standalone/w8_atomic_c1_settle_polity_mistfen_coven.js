/**
 * @file src/content/packs/settlement_layouts/standalone/w8_atomic_c1_settle_polity_mistfen_coven.js
 * Standalone Wave S2W8D-AN04 polity prop module:
 * `c1_settle_polity_mistfen_coven` (雾沼百草药师结社 / Mistfen Herbalist Coven Shrine).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_settle_polity_mistfen_coven';

const VOXEL_SIZE = 0.016;
const DIM_X = 80; // 1.28m
const DIM_Y = 128; // 2.048m
const DIM_Z = 80; // 1.28m

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼百草药师结社',
  nameZh: '雾沼百草药师结社',
  nameEn: 'Mistfen Herbalist Coven Shrine',
  lore: '雾沼药师结社以三根青竹绑扎成锥形路标神龛，悬吊青釉药臼木杵与风干百草束，一盏碧玉药灯在雾气中透出温润微光。',
  category: 'prop',
  familyId: 'settlement_polities',
  variantId: 'mistfen_coven',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: 1.28,
  footprintD: 1.28,
  totalHeightM: 2.048,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['polity', 'mistfen', 'herbalist', 'bamboo', 'shrine', 'A-ATOMIC-V1', 'A-SEMANTIC-MAT', 'A-DUAL-SIG']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_mistfen_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.88, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.76 }) }),
  }),
  Object.freeze({
    id: 'sock_mistfen_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0, z: 0.54 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.14, y: 1.18, z: 0.14 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0.68 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clue_mistfen_mortar',
      kind: 'clue',
      socket: 'sock_mistfen_clue',
      at: Object.freeze([0.0, 0.88, 0.0]),
    }),
    Object.freeze({
      id: 'text_mistfen_plaque',
      kind: 'text',
      socket: 'sock_mistfen_text',
      at: Object.freeze([0.14, 1.18, 0.14]),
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

function lineS(g, step, p0, p1, radius, color, mat) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / step));
  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t);
    const z = Math.round(p0[2] + dz * t);
    boxS(g, step, x - radius, y - radius, z - radius, x + radius, y + radius, z + radius, color, mat);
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
    materialKeys: ['timber', 'glaze', 'foliage', 'fabric', 'glass', 'emissive_rune'],
  });

  const bambooDark = 0x5c6b36;
  const bambooMid = 0x7b8f48;
  const bambooNode = 0x465228;
  const ropeCol = 0x9b7e4c;
  const ceramicGlaze = 0x4d8c80;
  const ceramicDark = 0x326259;
  const pestleWood = 0x8a5e36;
  const herbDark = 0x355c32;
  const herbSage = 0x628c54;
  const herbFlower = 0xc9a0dc;
  const jadeGlow = 0x4ef2b0;
  const jadeGlass = 0x9ef7d4;
  const plaqueWood = 0x4e3722;

  const cx = 40;
  const cz = 40;
  const apex = [cx, 108, cz];

  // 1. Three lashed bamboo tripod poles grounded directly at y = 0 (zero boxy plinth!)
  const feet = [
    [cx, 0, 12],
    [16, 0, 62],
    [64, 0, 62],
  ];
  for (const foot of feet) {
    // Foot root binding sleeve at y = 0..4
    boxS(g, step, foot[0] - 3, 0, foot[2] - 3, foot[0] + 3, 4, foot[2] + 3, ropeCol, 'fabric');
    const top = [apex[0] + (apex[0] - foot[0]) * 0.14, 120, apex[2] + (apex[2] - foot[2]) * 0.14];
    lineS(g, step, foot, top, 2, bambooMid, 'timber');
    // Bamboo joint nodes along pole
    for (const frac of [0.22, 0.45, 0.68, 0.9]) {
      const nx = Math.round(foot[0] + (apex[0] - foot[0]) * frac);
      const ny = Math.round(foot[1] + (apex[1] - foot[1]) * frac);
      const nz = Math.round(foot[2] + (apex[2] - foot[2]) * frac);
      boxS(g, step, nx - 2, ny - 1, nz - 2, nx + 2, ny + 1, nz + 2, bambooNode, 'timber');
    }
  }

  // Lashed hemp rope collar at tripod apex
  ellipS(g, step, cx, 104, cz, 7, 5, 7, ropeCol, 'fabric');

  // Horizontal triangular cross-tie poles mid-height (y = 66)
  for (let i = 0; i < 3; i++) {
    const a = feet[i];
    const b = feet[(i + 1) % 3];
    const p0 = [Math.round(a[0] + (apex[0] - a[0]) * 0.61), 66, Math.round(a[2] + (apex[2] - a[2]) * 0.61)];
    const p1 = [Math.round(b[0] + (apex[0] - b[0]) * 0.61), 66, Math.round(b[2] + (apex[2] - b[2]) * 0.61)];
    lineS(g, step, p0, p1, 1.5, bambooDark, 'timber');
  }

  // 2. Hanging ceramic herb-pestle mortar suspended from apex
  lineS(g, step, [cx, 100, cz], [cx, 56, cz], 0.8, ropeCol, 'fabric');
  ellipS(g, step, cx, 48, cz, 9, 6, 9, ceramicGlaze, 'glaze');
  boxS(g, step, cx - 10, 52, cz - 10, cx + 10, 55, cz + 10, ceramicDark, 'glaze');
  // Pestle tilted inside mortar
  lineS(g, step, [cx - 2, 50, cz], [cx + 8, 66, cz + 4], 1.5, pestleWood, 'timber');

  // 3. Dried medicinal herb bundles hanging off cross-ties
  const bundles = [
    [28, 64, 44, herbDark],
    [52, 64, 44, herbSage],
    [40, 64, 28, herbDark],
    [34, 62, 52, herbSage],
  ];
  for (const [bx, by, bz, col] of bundles) {
    boxS(g, step, bx - 1, by - 2, bz - 1, bx + 1, by + 1, bz + 1, ropeCol, 'fabric');
    ellipS(g, step, bx, by - 8, bz, 3.2, 7, 3.2, col, 'foliage');
    boxS(g, step, bx - 2, by - 14, bz - 1, bx + 2, by - 11, bz + 1, herbFlower, 'foliage');
  }

  // 4. Jade-green apothecary lantern hanging from front pole
  boxS(g, step, cx + 7, 74, cz + 7, cx + 9, 84, cz + 9, ropeCol, 'fabric');
  boxS(g, step, cx + 4, 72, cz + 4, cx + 12, 75, cz + 12, ceramicDark, 'glaze');
  boxS(g, step, cx + 5, 62, cz + 5, cx + 11, 71, cz + 11, jadeGlass, 'glass');
  boxS(g, step, cx + 6, 63, cz + 6, cx + 10, 70, cz + 10, jadeGlow, 'emissive_rune');
  boxS(g, step, cx + 4, 59, cz + 4, cx + 12, 61, cz + 12, ceramicDark, 'glaze');

  // 5. Small carved coven glyph plaque on right-front strut
  boxS(g, step, 50, 70, 50, 56, 82, 52, plaqueWood, 'timber');
  boxS(g, step, 52, 73, 52, 54, 79, 53, jadeGlow, 'emissive_rune');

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
