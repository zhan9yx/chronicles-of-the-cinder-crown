/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_simple_hat_coat_rack.js
 * COMMON-09 standalone furnishing: Simple Standing Coat Rack (落地十字木衣帽架).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_simple_hat_coat_rack';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 38;
const GRID_H = 110;
const GRID_D = 38;
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage', 'coat_rack']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'storage',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hang_front',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.56]),
      contactLocal: Object.freeze([0, 1.48, 0.22]),
      exitLocal: Object.freeze([0, 0, 0.56]),
    }),
  ]),
});

function hash3(x, y, z, seed = 563) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.90) << 8)
    | clampByte((base & 255) + d * 0.78);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[((cell >>> 24) & 0xff) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildCoatRackGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 18.5;
  const cz = 18.5;

  const woodLight = 0xb58654;
  const woodBase = 0x8f6237;
  const woodDark = 0x5d3c20;
  const endBase = 0xa97646;
  const endDark = 0x734a28;

  // 1. Central chamfered square/turned timber post (y = 3..107)
  for (let y = 3; y <= 107; y += 1) {
    const t = y / 107;
    const isRing = y === 19 || y === 20 || y === 68 || y === 90;
    const r = (2.6 - t * 0.8) + (isRing ? 0.55 : 0);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const wx = Math.round(cx + dx);
        const wz = Math.round(cz + dz);
        if (!g.inBounds(wx, y, wz)) continue;
        const n = hash3(wx, y, wz, 569);
        const col = isRing ? woodDark : (dx + dz > 0 ? woodLight : woodBase);
        g.set(wx, y, wz, jitterHex(col, (n - 0.5) * 18), 'timber');
      }
    }
  }
  // Turned top acorn finial in endgrain (y = 107..109)
  for (let y = 107; y <= 109; y += 1) {
    const r = y === 109 ? 1.2 : 2.1;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const wx = Math.round(cx + dx);
        const wz = Math.round(cz + dz);
        if (g.inBounds(wx, y, wz)) {
          g.set(wx, y, wz, jitterHex(y === 109 ? endBase : endDark, (hash3(wx, y, wz, 571) - 0.5) * 16), 'endgrain');
        }
      }
    }
  }

  // 2. Four splayed cross-foot legs with diagonal mortised ankle braces (minY === 0)
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let r = 0; r <= 17; r += 1) {
      const fx = Math.round(cx + dx * r);
      const fz = Math.round(cz + dz * r);
      const topY = r > 12 ? 3 : (r > 7 ? 4 : 5);
      const botY = r > 13 ? 0 : 1;
      for (let y = botY; y <= topY; y += 1) {
        for (let w = -1; w <= 1; w += 1) {
          const wx = fx + dz * w;
          const wz = fz + dx * w;
          if (!g.inBounds(wx, y, wz)) continue;
          const n = hash3(wx, y, wz, 577);
          const isEnd = r >= 16;
          g.set(wx, y, wz, jitterHex(isEnd ? endBase : (y === 0 ? woodDark : woodBase), (n - 0.5) * 16), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
    // Diagonal mortised ankle brace from foot (r=11, y=4) to post (r=2, y=19)
    for (let i = 0; i <= 30; i += 1) {
      const t = i / 30;
      const br = 11 - t * 9;
      const by = 4 + t * 15;
      const wx = Math.round(cx + dx * br);
      const wz = Math.round(cz + dz * br);
      const wy = Math.round(by);
      if (g.inBounds(wx, wy, wz)) {
        g.set(wx, wy, wz, jitterHex(woodBase, (hash3(wx, wy, wz, 587) - 0.5) * 14), 'timber');
      }
      if (g.inBounds(wx, wy + 1, wz)) {
        g.set(wx, wy + 1, wz, jitterHex(woodLight, (hash3(wx, wy + 1, wz, 587) - 0.5) * 14), 'timber');
      }
    }
  }

  // 3. Two staggered tiers of 4 angled coat & hat pegs with endgrain knob tips
  const pegTiers = [
    { baseY: 91, angles: [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5], reach: 10.5 },
    { baseY: 75, angles: [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75], reach: 9.5 },
  ];
  for (const tier of pegTiers) {
    for (const ang of tier.angles) {
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      for (let i = 0; i <= 40; i += 1) {
        const t = i / 40;
        const rr = 0.5 + t * tier.reach;
        const py = tier.baseY + t * 8.2;
        const wx = Math.round(cx + cosA * rr);
        const wz = Math.round(cz + sinA * rr);
        const wy = Math.round(py);
        if (!g.inBounds(wx, wy, wz)) continue;
        const isTip = t > 0.80;
        if (isTip) {
          for (let dy = -1; dy <= 1; dy += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              for (let dz = -1; dz <= 1; dz += 1) {
                if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
                const px = wx + dx, ppy = wy + dy, pz = wz + dz;
                if (!g.inBounds(px, ppy, pz)) continue;
                g.set(px, ppy, pz, jitterHex(endBase, (hash3(px, ppy, pz, 593) - 0.5) * 16), 'endgrain');
              }
            }
          }
        } else {
          // 6-connected solid 2x2 arm cross-section (guarantees diagonal pegs never break)
          for (const [ox, oy, oz] of [[0, 0, 0], [0, 1, 0], [0, -1, 0], [1, 0, 0], [0, 0, 1]]) {
            const px = wx + ox, ppy = wy + oy, pz = wz + oz;
            if (!g.inBounds(px, ppy, pz)) continue;
            if (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 1) continue;
            g.set(px, ppy, pz, jitterHex(oy > 0 ? woodLight : woodBase, (hash3(px, ppy, pz, 593) - 0.5) * 14), 'timber');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildCoatRackGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_common_humble_furniture',
  name: '落地十字木衣帽架',
  nameEn: 'Simple Standing Coat Rack',
  category: 'furnishing',
  subKind: 'storage',
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'storage', 'coat_rack']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
