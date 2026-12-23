/**
 * @file src/content/packs/wave25a_world_enrichment/sb3_mc_wild_wooden_watchtower_post.js
 * Wave-25A Pod SB-3 standalone pure-JS voxel module:
 * `mc_wild_wooden_watchtower_post` — elevated braced timber lookout tower with
 * 4 battered oak corner posts on dressed stone footing pads at y=0, X-braced tiers,
 * climbable timber ladder reaching an open trapdoor deck, waist-high parapet railing,
 * steep hipped overlapping tile/thatch roof, and hanging iron brazier hook.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_wooden_watchtower_post';

const VS = 0.05;
const SX = 76;
const SY = 148;
const SZ = 76;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'tile',
  'thatch',
  'iron',
  'fabric',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  entryId,
  category: 'prop',
  name: 'Wild Wooden Watchtower Post',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SX, SY, SZ]),
  materialKeys: MATERIAL_KEYS,
});

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const timberXY = paint('timber', 0x6f4d31, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.09 });
  const timberZY = paint('timber', 0x66452b, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.09 });
  const timberXZ = paint('timber', 0x775436, { plane: 'xz', plankW: 4, plankLen: 24, variance: 0.08 });
  const braceTimber = paint('timber', 0x523722, { plane: 'xy', plankW: 4, plankLen: 26, variance: 0.08 });
  const endFn = paint('endgrain', 0xbb9160, { variance: 0.09 });
  const stoneXZ = paint('ashlar', 0x807d76, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.1 });
  const ashlarXY = paint('ashlar', 0x8d8980, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 });
  const tileXZ = paint('tile', 0x534439, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.12 });
  const thatchXZ = paint('thatch', 0x9b8252, { plane: 'xz', courseH: 4, blockW: 5, variance: 0.11 });
  const ironFn = paint('metal', 0x454a52, { variance: 0.08 });
  const ropeCol = 0xae9466;
  const emberCore = 0xff9d38;
  const emberHot = 0xffe484;

  // Battered corner post coordinates: wider at y=4, narrower at deck y=78..108
  const baseCorners = [
    [13, 13], [62, 13], [13, 62], [62, 62],
  ];
  const deckCorners = [
    [19, 19], [56, 19], [19, 56], [56, 56],
  ];

  function postPosAtY(i, y) {
    const t = Math.max(0, Math.min(1, (y - 4) / (78 - 4)));
    return [
      Math.round(baseCorners[i][0] + (deckCorners[i][0] - baseCorners[i][0]) * t),
      Math.round(baseCorners[i][1] + (deckCorners[i][1] - baseCorners[i][1]) * t),
    ];
  }

  // Dressed stone/ashlar footing pads grounded solidly at y = 0..6
  for (const [bx, bz] of baseCorners) {
    g.box(bx - 5, 0, bz - 5, bx + 5, 2, bz + 5, stoneXZ, 'stone');
    g.box(bx - 4, 3, bz - 4, bx + 4, 5, bz + 4, ashlarXY, 'ashlar');
    g.box(bx - 3, 6, bz - 3, bx + 3, 6, bz + 3, stoneXZ, 'stone');
  }
  // Low stone ladder landing pad at y = 0..2
  g.box(21, 0, 56, 33, 2, 65, stoneXZ, 'stone');

  // 4 battered heavy oak corner posts (y = 5..78) + vertical upper roof posts (y = 78..110)
  for (let i = 0; i < 4; i += 1) {
    const [bx, bz] = baseCorners[i];
    const [dx, dz] = deckCorners[i];
    strand(g, [[bx, 5, bz], [dx, 78, dz]], timberXY, 2.3, 'timber');
    g.box(dx - 2, 78, dz - 2, dx + 2, 124, dz + 2, timberXY, 'timber');
    // Iron footing strap near pad top
    g.box(bx - 3, 7, bz - 3, bx + 3, 8, bz + 3, ironFn, 'iron');
  }

  // Two X-braced structural tiers below the lookout deck
  const tiers = [[10, 42], [44, 76]];
  const sides = [[0, 1], [1, 3], [3, 2], [2, 0]];
  for (const [y0, y1] of tiers) {
    for (const [a, b] of sides) {
      const p0a = postPosAtY(a, y0);
      const p0b = postPosAtY(b, y0);
      const p1a = postPosAtY(a, y1);
      const p1b = postPosAtY(b, y1);
      // Horizontal girth beams
      strand(g, [[p0a[0], y0, p0a[1]], [p0b[0], y0, p0b[1]]], braceTimber, 1.4, 'timber');
      strand(g, [[p1a[0], y1, p1a[1]], [p1b[0], y1, p1b[1]]], braceTimber, 1.4, 'timber');
      // Skip X-brace on lower front side to keep ladder approach clear
      if (!(y0 === 10 && a === 3 && b === 2)) {
        strand(g, [[p0a[0], y0 + 1, p0a[1]], [p1b[0], y1 - 1, p1b[1]]], braceTimber, 1.15, 'timber');
        strand(g, [[p0b[0], y0 + 1, p0b[1]], [p1a[0], y1 - 1, p1a[1]]], braceTimber, 1.15, 'timber');
        // Central iron tie bolt & rope wrap
        const mx = Math.round((p0a[0] + p0b[0] + p1a[0] + p1b[0]) / 4);
        const my = Math.round((y0 + y1) / 2);
        const mz = Math.round((p0a[1] + p0b[1] + p1a[1] + p1b[1]) / 4);
        g.box(mx - 1, my - 1, mz - 1, mx + 1, my + 1, mz + 1, ropeCol, 'fabric');
        g.set(mx, my, mz, ironFn(mx, my, mz), 'iron');
      }
    }
  }

  // Cantilevered lookout platform deck (x: 13..62, z: 13..62, y: 78..81)
  g.box(13, 78, 13, 62, 79, 62, braceTimber, 'timber');
  for (let z = 13; z <= 62; z += 4) {
    g.box(13, 80, z, 62, 81, Math.min(62, z + 2), timberXZ, 'timber');
  }
  // Rim fascia around deck perimeter
  g.box(12, 77, 12, 63, 81, 13, braceTimber, 'timber');
  g.box(12, 77, 62, 63, 81, 63, braceTimber, 'timber');
  g.box(12, 77, 12, 13, 81, 63, braceTimber, 'timber');
  g.box(62, 77, 12, 63, 81, 63, braceTimber, 'timber');
  // Diagonal knee braces under cantilevered deck
  for (const [dx, dz] of deckCorners) {
    const ox = dx < 38 ? -6 : 6;
    const oz = dz < 38 ? -6 : 6;
    strand(g, [[dx, 68, dz], [dx + ox, 77, dz]], braceTimber, 1.2, 'timber');
    strand(g, [[dx, 68, dz], [dx, 77, dz + oz]], braceTimber, 1.2, 'timber');
  }

  // Open trapdoor hatch in the lookout deck floor (x: 22..32, z: 45..55)
  g.clearBox(22, 77, 45, 32, 82, 55);
  // Open hinged trapdoor lid propped slightly open on left edge
  g.box(20, 82, 45, 22, 92, 55, timberZY, 'timber');
  g.box(22, 83, 46, 22, 84, 48, ironFn, 'iron');
  g.box(22, 83, 52, 22, 84, 54, ironFn, 'iron');

  // Climbable timber ladder ascending from landing pad (y=2, z=61) through trapdoor to y=84, z=48
  const ladX0 = 24;
  const ladX1 = 30;
  strand(g, [[ladX0, 2, 61], [ladX0, 84, 48]], braceTimber, 0.9, 'timber');
  strand(g, [[ladX1, 2, 61], [ladX1, 84, 48]], braceTimber, 0.9, 'timber');
  for (let y = 8; y <= 80; y += 6) {
    const t = (y - 2) / (84 - 2);
    const rz = Math.round(61 + (48 - 61) * t);
    g.box(ladX0 + 1, y, rz, ladX1 - 1, y + 1, rz, endFn, 'endgrain');
    g.set(ladX0 - 1, y, rz, ropeCol, 'fabric');
    g.set(ladX1 + 1, y, rz, ropeCol, 'fabric');
  }

  // Waist-high defensive parapet railing with vertical planks & spy gaps
  const parY0 = 82;
  const parY1 = 96;
  for (let x = 14; x <= 61; x += 3) {
    g.box(x, parY0, 14, x + 1, parY1, 15, timberXY, 'timber');
    g.box(x, parY0, 60, x + 1, parY1, 61, timberXY, 'timber');
  }
  for (let z = 14; z <= 61; z += 3) {
    g.box(14, parY0, z, 15, parY1, z + 1, timberZY, 'timber');
    g.box(60, parY0, z, 61, parY1, z + 1, timberZY, 'timber');
  }
  // Capped top handrail & lower toe board
  for (const ry of [82, 95]) {
    g.box(13, ry, 13, 62, ry + 1, 16, braceTimber, 'timber');
    g.box(13, ry, 59, 62, ry + 1, 62, braceTimber, 'timber');
    g.box(13, ry, 13, 16, ry + 1, 62, braceTimber, 'timber');
    g.box(59, ry, 13, 62, ry + 1, 62, braceTimber, 'timber');
  }

  // Upper eave tie beams connecting the 4 roof posts at y = 107..110
  g.box(16, 107, 17, 59, 110, 21, braceTimber, 'timber');
  g.box(16, 107, 54, 59, 110, 58, braceTimber, 'timber');
  g.box(17, 107, 16, 21, 110, 59, braceTimber, 'timber');
  g.box(54, 107, 16, 58, 110, 59, braceTimber, 'timber');

  // Angled hip rafters supporting the steep roof from corner posts up to the peak
  for (const [dx, dz] of deckCorners) {
    strand(g, [[dx, 109, dz], [37.5, 139, 37.5]], braceTimber, 1.4, 'timber');
  }
  // Eave tail rafters projecting beneath the flared skirt
  for (const rx of [19, 31, 44, 56]) {
    strand(g, [[rx, 108, 18], [rx, 106, 8]], braceTimber, 1.0, 'timber');
    strand(g, [[rx, 108, 57], [rx, 106, 67]], braceTimber, 1.0, 'timber');
  }
  for (const rz of [19, 31, 44, 56]) {
    strand(g, [[18, 108, rz], [8, 106, rz]], braceTimber, 1.0, 'timber');
    strand(g, [[57, 108, rz], [67, 106, rz]], braceTimber, 1.0, 'timber');
  }

  // Steep sculpted hipped overlapping tile/thatch roof (x: 6..69, z: 6..69, y: 105..143)
  const cx = 37.5;
  const cz = 37.5;
  const maxHalf = 31.5;
  for (let z = 6; z <= 69; z += 1) {
    for (let x = 6; x <= 69; x += 1) {
      const dx = Math.abs(x - cx) / maxHalf;
      const dz = Math.abs(z - cz) / maxHalf;
      const t = Math.max(dx, dz);
      // Slight concave swoop & flared eaves kick
      const h = 140 - Math.round(t * 34 - t * t * 5 + Math.pow(t, 4) * 3);
      const ring = Math.round(t * 31.5);
      const stepOver = (ring % 4 === 0) ? 1 : 0;
      const useThatch = t < 0.72 && (ring % 2 === 1);
      const col = useThatch ? thatchXZ(x, h, z) : tileXZ(x, h, z);
      const mat = useThatch ? 'thatch' : 'tile';
      g.box(x, h - 2, z, x, h + stepOver, z, col, mat);
    }
  }
  // Sculpted hip ridge caps & crown finial
  for (let i = 0; i <= 31; i += 1) {
    const t = i / 31;
    const h = 141 - Math.round(t * 34 - t * t * 5 + Math.pow(t, 4) * 3);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const rx = Math.round(cx + sx * i);
        const rz = Math.round(cz + sz * i);
        g.box(rx - 1, h, rz - 1, rx + 1, h + 1, rz + 1, braceTimber, 'timber');
      }
    }
  }
  // Peak timber finial cap
  g.box(35, 141, 35, 40, 143, 40, braceTimber, 'timber');
  g.box(36, 144, 36, 39, 146, 39, endFn, 'endgrain');

  // Projecting iron brazier hook & glowing ember basket on front-right parapet corner
  strand(g, [[58, 97, 60], [64, 97, 66]], ironFn, 0.85, 'iron');
  strand(g, [[58, 91, 60], [63, 97, 65]], ironFn, 0.7, 'iron');
  strand(g, [[64, 96, 66], [64, 90, 66]], ironFn, 0.6, 'iron');
  // Iron fire basket
  g.box(61, 86, 63, 67, 89, 69, ironFn, 'iron');
  g.clearBox(62, 87, 64, 66, 89, 68);
  // Glowing embers inside brazier
  g.box(62, 87, 64, 66, 88, 68, emberCore, 'emissive_rune');
  g.box(63, 88, 65, 65, 89, 67, emberHot, 'emissive_rune');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const g = buildGrid();
  const handle = finish(entryId, g, opts, { spec, materialKeys: g.materialKeys });
  return { ...handle, id: entryId, entryId, spec, materialKeys: g.materialKeys };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  entryId,
  spec,
  build,
  buildVisual,
});
