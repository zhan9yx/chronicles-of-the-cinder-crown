/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/standalone/w8_atomic_c9_exh_vine_trellis_photo_arch.js
 * Wave S2W8D-AN02 Standalone Mastercraft Furnishing:
 * `c9_exh_vine_trellis_photo_arch` - Vine Trellis Photo Arch.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../../core/VoxelCraftKernel.js';

export const entryId = 'c9_exh_vine_trellis_photo_arch';

const VS = 0.02;
const DIM_X = 128; // 2.56m wide
const DIM_Y = 148; // 2.96m tall (<= 256)
const DIM_Z = 56;  // 1.12m deep

const CX = Math.floor(DIM_X / 2);
const CZ = Math.floor(DIM_Z / 2);

export const spec = Object.freeze({
  id: entryId,
  name: '藤蔓留影架',
  nameEn: 'Vine Trellis Photo Arch',
  lore: '雕花尖拱木制留影花架，基座设双侧歇脚短凳，藤蔓玫瑰与常春藤盘绕拱梁，檐下悬挂节庆纸灯笼。',
  category: 'furnishing',
  domain: 'hub_exhibits',
  functionalSlotType: 'photo_arch',
  voxelSizeMeters: VS,
  widthM: Number((DIM_X * VS).toFixed(3)),
  heightM: Number((DIM_Y * VS).toFixed(3)),
  depthM: Number((DIM_Z * VS).toFixed(3)),
  tags: Object.freeze(['c9', 'exhibit', 'photo_arch', 'trellis', 'lanterns', 'w8', 'atomic']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'arch_plaque_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.92, y: 1.16, z: 0.24 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'arch_bench_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.72 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.84, y: 0.44, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.84 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'arch_inspect_crest',
      kind: 'clue',
      socket: 'arch_plaque_inspect',
      at: Object.freeze([-0.92, 1.16, 0.22]),
    }),
    Object.freeze({
      id: 'arch_side_seat',
      kind: 'seat',
      socket: 'arch_bench_seat',
      at: Object.freeze([0.84, 0.44, 0.0]),
    }),
  ]),
});

const PALETTE = Object.freeze({
  stoneDark: 0x6f6c66,
  stoneLight: 0xa8a49c,
  timberDark: 0x54361f,
  timberMid: 0x7b5230,
  timberLight: 0xa47449,
  brass: 0xc99c3e,
  iron: 0x31363d,
  leafDark: 0x2b622b,
  leafMid: 0x438a3b,
  leafBright: 0x63ae50,
  roseRed: 0xc93b50,
  rosePink: 0xe68da0,
  roseWhite: 0xf4ecee,
  lanternPaper: 0xf0cf85,
  lanternGlow: 0xffe296,
  lanternCord: 0x9c2f2a,
});

function drawLantern(g, lx, topY, lz, hi) {
  // Hanging cord
  g.box(lx, topY - 4, lz, lx, topY, lz, PALETTE.lanternCord, 'silk');
  // Top & bottom brass caps
  g.box(lx - 2, topY - 6, lz - 2, lx + 2, topY - 5, lz + 2, PALETTE.brass, 'brass');
  g.box(lx - 2, topY - 16, lz - 2, lx + 2, topY - 15, lz + 2, PALETTE.brass, 'brass');
  // Glowing festival paper body
  g.box(lx - 3, topY - 14, lz - 3, lx + 3, topY - 7, lz + 3, PALETTE.lanternPaper, 'fabric');
  g.box(lx - 2, topY - 13, lz - 2, lx + 2, topY - 8, lz + 2, PALETTE.lanternGlow, 'emissive_rune');
  if (hi) {
    // Decorative tassel
    g.box(lx, topY - 21, lz, lx, topY - 17, lz, PALETTE.lanternCord, 'silk');
  }
}

function buildGrid(lodLevel) {
  const hi = lodLevel === 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: ['stone', 'timber', 'brass', 'iron', 'foliage', 'fabric', 'silk', 'emissive_rune'],
  });

  // 1. Grounded stone plinth pads under both arch legs (y = 0..7)
  for (const px of [18, DIM_X - 19]) {
    g.box(px - 10, 0, CZ - 16, px + 10, 3, CZ + 16, PALETTE.stoneDark, 'stone');
    g.box(px - 8, 4, CZ - 13, px + 8, 7, CZ + 13, PALETTE.stoneLight, 'stone');
  }

  // 2. Twin carved timber side pillars & cross-lattice side panels (y = 7..86)
  for (const px of [18, DIM_X - 19]) {
    g.box(px - 4, 7, CZ - 10, px + 4, 86, CZ - 6, PALETTE.timberDark, 'timber');
    g.box(px - 4, 7, CZ + 6, px + 4, 86, CZ + 10, PALETTE.timberDark, 'timber');
    // Capital molding
    g.box(px - 6, 84, CZ - 12, px + 6, 88, CZ + 12, PALETTE.timberLight, 'timber');
    g.box(px - 5, 81, CZ - 11, px + 5, 83, CZ + 11, PALETTE.brass, 'brass');
    // Horizontal trellis slats connecting front and back legs
    for (let ly = 16; ly <= 78; ly += (hi ? 10 : 14)) {
      g.box(px - 1, ly, CZ - 6, px + 1, ly + 1, CZ + 6, PALETTE.timberMid, 'timber');
    }
    // Iron base anchor brackets
    g.box(px - 5, 7, CZ - 11, px + 5, 11, CZ - 5, PALETTE.iron, 'iron');
    g.box(px - 5, 7, CZ + 5, px + 5, 11, CZ + 11, PALETTE.iron, 'iron');
  }

  // 3. Built-in side timber benches facing inward (y = 0..22, legs grounded flush at y = 0)
  g.box(22, 19, CZ - 10, 38, 22, CZ + 10, PALETTE.timberLight, 'timber');
  g.box(34, 4, CZ - 8, 37, 18, CZ + 8, PALETTE.timberDark, 'timber');
  g.box(33, 0, CZ - 9, 38, 3, CZ + 9, PALETTE.stoneDark, 'stone');
  g.box(DIM_X - 39, 19, CZ - 10, DIM_X - 23, 22, CZ + 10, PALETTE.timberLight, 'timber');
  g.box(DIM_X - 38, 4, CZ - 8, DIM_X - 35, 18, CZ + 8, PALETTE.timberDark, 'timber');
  g.box(DIM_X - 39, 0, CZ - 9, DIM_X - 34, 3, CZ + 9, PALETTE.stoneDark, 'stone');

  // 4. Ornate pointed-arch crown frame (y = 86..144)
  const archBaseY = 86;
  const spanHalf = 46;
  for (let i = 0; i <= 92; i += 1) {
    const t = i / 92;
    const x = Math.round(CX - spanHalf + t * spanHalf * 2);
    const dist = Math.abs(t - 0.5) * 2; // 0 at apex, 1 at sides
    const archY = Math.round(archBaseY + Math.pow(1 - dist, 0.72) * 52);
    g.box(x - 2, archY - 3, CZ - 10, x + 2, archY + 2, CZ - 6, PALETTE.timberDark, 'timber');
    g.box(x - 2, archY - 3, CZ + 6, x + 2, archY + 2, CZ + 10, PALETTE.timberDark, 'timber');
    if (i % (hi ? 5 : 8) === 0) {
      g.box(x - 1, archY - 2, CZ - 6, x + 1, archY + 1, CZ + 6, PALETTE.timberLight, 'timber');
    }
  }
  // Carved apex brass crest medallion
  g.box(CX - 5, 134, CZ - 11, CX + 5, 144, CZ + 11, PALETTE.brass, 'brass');
  g.box(CX - 2, 144, CZ - 2, CX + 2, 147, CZ + 2, PALETTE.brass, 'brass');

  // 5. Organic curling vine stems, irregular leaf clusters, and sculpted multi-petal blossoms
  const drawLeafCluster = (lx, ly, lz, dirZ, seed) => {
    const offsets = [
      [0, 0, 0, PALETTE.leafDark],
      [seed % 2 === 0 ? 2 : -2, 1, dirZ, PALETTE.leafMid],
      [seed % 2 === 0 ? -2 : 2, -1, 0, PALETTE.leafDark],
      [1, 3, dirZ, PALETTE.leafBright],
      [-1, 2, 0, PALETTE.leafMid],
      [seed % 3 === 0 ? 3 : -3, 0, 0, PALETTE.leafBright],
    ];
    const count = hi ? offsets.length : 4;
    for (let k = 0; k < count; k += 1) {
      const [ox, oy, oz, col] = offsets[k];
      g.box(lx + ox, ly + oy, lz + oz, lx + ox + 1, ly + oy + 1, lz + oz, col, 'foliage');
    }
  };

  const drawMultiPetalBlossom = (bx, by, bz, dirZ, variant) => {
    const outerCol = variant === 0 ? PALETTE.roseRed : (variant === 1 ? PALETTE.rosePink : PALETTE.roseWhite);
    const innerCol = variant === 0 ? PALETTE.rosePink : PALETTE.roseWhite;
    const centerCol = variant === 2 ? PALETTE.brass : PALETTE.lanternPaper;
    // Calyx green base seated against stem/foliage so zero voxels float
    g.box(bx - 1, by - 1, bz, bx + 1, by + 1, bz, PALETTE.leafDark, 'foliage');
    const pz = bz + dirZ;
    // Staggered 4 cardinal outer petals + 2 offset diagonal bud petals (non-square silhouette)
    g.box(bx - 1, by + 2, pz, bx + 1, by + 2, pz, outerCol, 'fabric'); // top petal
    g.box(bx - 1, by - 2, pz, bx + 1, by - 2, pz, outerCol, 'fabric'); // bottom petal
    g.box(bx - 2, by - 1, pz, bx - 2, by + 1, pz, outerCol, 'fabric'); // left petal
    g.box(bx + 2, by - 1, pz, bx + 2, by + 1, pz, outerCol, 'fabric'); // right petal
    // Inner raised cup petals
    g.box(bx - 1, by - 1, pz, bx + 1, by + 1, pz, innerCol, 'fabric');
    if (hi) {
      // Sculpted forward-protruding petal tips & stamen heart
      const pz2 = pz + dirZ;
      g.box(bx - 1, by + 1, pz2, bx - 1, by + 1, pz2, innerCol, 'fabric');
      g.box(bx + 1, by + 1, pz2, bx + 1, by + 1, pz2, innerCol, 'fabric');
      g.box(bx - 1, by - 1, pz2, bx - 1, by - 1, pz2, innerCol, 'fabric');
      g.box(bx + 1, by - 1, pz2, bx + 1, by - 1, pz2, innerCol, 'fabric');
      g.box(bx, by, pz2, bx, by, pz2, centerCol, 'brass');
    } else {
      g.box(bx, by, pz, bx, by, pz, centerCol, 'brass');
    }
  };

  // Continuous helical vines climbing both pillars (y = 10..86)
  for (const [px, sideSign] of [[18, 1], [DIM_X - 19, -1]]) {
    const steps = hi ? 64 : 40;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const vy = Math.round(10 + t * 76);
      const wave = Math.sin(t * Math.PI * 4.5 + (sideSign > 0 ? 0 : 1.1));
      const vx = Math.round(px + wave * 4.8);
      const vz = Math.round(CZ + Math.cos(t * Math.PI * 4.5) * 10.6);
      g.box(vx, vy, vz, vx + 1, vy + 1, vz, PALETTE.leafDark, 'foliage');
      // Add organic side leaf sprigs every few steps
      if (s % (hi ? 6 : 9) === 0 && vy < 82) {
        const dirZ = vz >= CZ ? 1 : -1;
        drawLeafCluster(vx, vy, vz, dirZ, s);
      }
      // Sculpted multi-petal blossoms positioned organically along the curling vine
      if (s === 12 || s === 28 || s === 44 || s === 56) {
        const dirZ = vz >= CZ ? 1 : -1;
        drawMultiPetalBlossom(vx, vy, vz, dirZ, (s + (sideSign > 0 ? 0 : 1)) % 3);
      }
    }
  }

  // Trailing organic vine runners & sculpted blossoms weaving over the pointed arch crown
  for (const faceZ of [CZ + 11, CZ - 11]) {
    const dirZ = faceZ >= CZ ? 1 : -1;
    const archSteps = hi ? 72 : 44;
    for (let i = 0; i <= archSteps; i += 1) {
      const t = i / archSteps;
      const x = Math.round(CX - spanHalf + t * spanHalf * 2);
      const dist = Math.abs(t - 0.5) * 2;
      const baseArchY = archBaseY + Math.pow(1 - dist, 0.72) * 52;
      const vy = Math.round(baseArchY + Math.sin(t * Math.PI * 6.0 + (dirZ > 0 ? 0 : 1.4)) * 2.6);
      g.box(x, vy, faceZ, x + 1, vy + 1, faceZ, PALETTE.leafDark, 'foliage');
      if (i % (hi ? 5 : 8) === 0) {
        drawLeafCluster(x, vy, faceZ, dirZ, i + (dirZ > 0 ? 0 : 3));
      }
    }
    // Delicate hanging vine tendrils beneath the arch curve
    if (hi) {
      for (const tx of [28, 44, 84, 100]) {
        const dist = Math.abs((tx - (CX - spanHalf)) / (spanHalf * 2) - 0.5) * 2;
        const startY = Math.round(archBaseY + Math.pow(1 - dist, 0.72) * 52) - 2;
        const len = tx === 44 || tx === 84 ? 8 : 6;
        for (let k = 0; k < len; k += 1) {
          const sway = Math.round(Math.sin(k * 0.8) * 0.8);
          g.box(tx + sway, startY - k, faceZ, tx + sway, startY - k, faceZ, k % 2 === 0 ? PALETTE.leafMid : PALETTE.leafDark, 'foliage');
        }
        g.box(tx, startY - len, faceZ, tx, startY - len, faceZ, PALETTE.leafBright, 'foliage');
      }
    }
    // Sculpted blossoms along front & back arch curves
    const bloomTs = dirZ > 0 ? [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92] : [0.16, 0.34, 0.5, 0.66, 0.84];
    for (let bi = 0; bi < bloomTs.length; bi += 1) {
      const bt = bloomTs[bi];
      const bx = Math.round(CX - spanHalf + bt * spanHalf * 2);
      const dist = Math.abs(bt - 0.5) * 2;
      const by = Math.round(archBaseY + Math.pow(1 - dist, 0.72) * 52 + (bi % 2 === 0 ? 1 : -1));
      drawMultiPetalBlossom(bx, by, faceZ, dirZ, (bi + (dirZ > 0 ? 0 : 1)) % 3);
    }
  }

  // 6. Hanging festival paper lanterns inside the arch opening
  drawLantern(g, 38, 110, CZ, hi);
  drawLantern(g, DIM_X - 39, 110, CZ, hi);
  if (hi) {
    drawLantern(g, CX, 132, CZ, true);
    // Brass inspection crest plaque on left pillar
    g.box(13, 54, CZ + 10, 23, 62, CZ + 11, PALETTE.brass, 'brass');
  }

  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const lodLevel = Number(safeCtx.lodLevel ?? safeCtx.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGrid(lodLevel);
  safeCtx.inspectGrid?.(g, 'root');
  const handle = buildCraftAssetHandle(resolvedId, g, { lodLevel });
  handle.spec = spec;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  return handle;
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
