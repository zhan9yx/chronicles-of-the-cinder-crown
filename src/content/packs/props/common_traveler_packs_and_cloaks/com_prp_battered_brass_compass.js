/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_prp_battered_brass_compass.js
 * Wave COMMON-14 Slice 5: Battered Pocket Brass Compass (磕痕黄铜袖珍罗盘)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_prp_battered_brass_compass';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['brass', 'plaster', 'iron', 'glass']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '磕痕黄铜袖珍罗盘',
  nameEn: 'Battered Pocket Brass Compass',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['tabletop', 'floor']),
    tags: Object.freeze(['common_14', 'compass', 'prop', 'common_everyday']),
  }),
});

function shade(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(d * 0.94)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(d * 0.88)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, pitch) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, pitch);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let mat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  mat = src.materialKeys[(v >>> 24) - 1] || 'brass';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function buildGrid() {
  const W = 18;
  const H = 16;
  const D = 20;
  const g = grid(W, H, D, VOXEL_SIZE);

  const BRASS = 0xb9913d;
  const BRASS_TARNISH = 0x86682c;
  const DIAL_WHITE = 0xe3dccd;
  const DIAL_MARK = 0x6b6356;
  const NEEDLE_RED = 0xa83228;
  const IRON = 0x454b52;
  const GLASS_TINT = 0xa8c8d4;

  const cx = 8.5;
  const cz = 10.5;

  // 1) Battered octagonal brass pocket compass case (y=0..3)
  for (let y = 0; y <= 3; y += 1) {
    for (let z = 4; z <= 17; z += 1) {
      for (let x = 2; x <= 15; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        const oct = Math.max(adx, adz, (adx + adz) * 0.72);
        if (oct > 5.8) continue;
        // Hollow dial recess at y=2..3
        if (y >= 2 && oct < 4.5) continue;
        // Subtle battered patina variation
        const dent = ((x * 5 + z * 7 + y * 3) % 5) * 4 - 8;
        const isRim = y === 3 && oct >= 4.5;
        g.set(x, y, z, shade(isRim ? BRASS_TARNISH : BRASS, dent), 'brass');
      }
    }
  }

  // 2) White plaster compass rose dial face inside cavity (y=2)
  for (let z = 6; z <= 15; z += 1) {
    for (let x = 4; x <= 13; x += 1) {
      const adx = Math.abs(x - cx);
      const adz = Math.abs(z - cz);
      const oct = Math.max(adx, adz, (adx + adz) * 0.72);
      if (oct >= 4.5) continue;
      // Cardinal tick marks
      const isCardinal = (adx <= 0.6 && adz >= 2.6) || (adz <= 0.6 && adx >= 2.6);
      g.set(x, 2, z, shade(isCardinal ? DIAL_MARK : DIAL_WHITE, (x + z) % 3 * 3 - 3), 'plaster');
    }
  }

  // 3) Magnetized needle (iron south tip, red-painted north tip, brass pivot pin) at y=3
  g.set(8, 3, 10, shade(BRASS, 22), 'brass');
  g.set(9, 3, 10, shade(BRASS, 18), 'brass');
  for (const nz of [7, 8, 9]) {
    g.set(8, 3, nz, shade(NEEDLE_RED, (9 - nz) * 8), 'iron');
  }
  for (const sz of [11, 12, 13]) {
    g.set(9, 3, sz, shade(IRON, (sz - 11) * 6), 'iron');
  }

  // 4) Translucent glass bezel cover ring/pane (y=4)
  for (let z = 6; z <= 15; z += 1) {
    for (let x = 4; x <= 13; x += 1) {
      const adx = Math.abs(x - cx);
      const adz = Math.abs(z - cz);
      const oct = Math.max(adx, adz, (adx + adz) * 0.72);
      if (oct >= 4.6) continue;
      if ((x + z) % 2 === 0 || oct > 3.5) {
        g.set(x, 4, z, shade(GLASS_TINT, (x - z) * 2), 'glass');
      }
    }
  }

  // 5) Brass hinge at rear (-Z, z=4..5) and open hinged lid angled back ~110 deg (y=3..13)
  for (const hx of [6, 7, 8, 9, 10, 11]) {
    g.set(hx, 3, 4, shade(BRASS_TARNISH, 10), 'brass');
    g.set(hx, 4, 4, shade(BRASS, 14), 'brass');
    g.set(hx, 3, 5, shade(BRASS_TARNISH, 6), 'brass');
  }
  for (let s = 0; s <= 10; s += 1) {
    const ly = 4 + s;
    const lz = Math.max(0, 4 - Math.floor(s * 0.28));
    for (let x = 3; x <= 14; x += 1) {
      const adx = Math.abs(x - cx);
      const ads = Math.abs(s - 5.0);
      const oct = Math.max(adx, ads, (adx + ads) * 0.72);
      if (oct > 5.3) continue;
      const isOuter = oct > 4.2;
      const patina = ((x * 3 + s * 5) % 4) * 4 - 6;
      g.set(x, ly, lz, shade(isOuter ? BRASS_TARNISH : BRASS, patina), 'brass');
      // Overlap back-face bond so stepped lid tilts stay orthogonally connected
      if (s > 0 && lz + 1 < D && (isOuter || lz !== Math.max(0, 4 - Math.floor((s - 1) * 0.28)))) {
        g.set(x, ly, lz + 1, shade(BRASS, patina + 4), 'brass');
      }
    }
  }

  // 6) Top pocket bow ring attached to front (+Z) crown stem (z=17..19, y=1..3)
  g.set(8, 2, 17, shade(BRASS, 8), 'brass');
  g.set(9, 2, 17, shade(BRASS, 8), 'brass');
  g.set(7, 2, 18, shade(BRASS_TARNISH, 10), 'brass');
  g.set(10, 2, 18, shade(BRASS_TARNISH, 10), 'brass');
  g.set(8, 2, 19, shade(BRASS, 14), 'brass');
  g.set(9, 2, 19, shade(BRASS, 14), 'brass');

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...furnishingMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
