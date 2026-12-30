/**
 * @file src/content/packs/props/common_camp_lighting_gear/prop_univ_hemp_rope_coil.js
 * COMMON-08 standalone prop: Coiled Hemp Rope (盘卷粗麻绳索).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_hemp_rope_coil';
export const VOXEL_SIZE = 0.008;
const SUB_KIND = 'camp_gear';
const STANDARD_ID = 'prop.small';
const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND, STANDARD_ID]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers: Object.freeze([]),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || primaryKey;
              const score = (mk !== primaryKey ? 3 : 1) + oy;
              if (score > bestScore) {
                bestScore = score;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function paintTorusRing(g, cx, cy, cz, majorR, minorR, seed, paintFn) {
  const x0 = Math.max(0, Math.floor(cx - majorR - minorR - 1));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + majorR + minorR + 1));
  const y0 = Math.max(0, Math.floor(cy - minorR - 1));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + minorR + 1));
  const z0 = Math.max(0, Math.floor(cz - majorR - minorR - 1));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + majorR + minorR + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const dTube = Math.hypot(r - majorR, y - cy);
        if (dTube > minorR) continue;
        const ang = Math.atan2(dz, dx);
        const [hex, mk] = paintFn(x, y, z, ang, dTube, seed);
        g.set(x, y, z, hex, mk);
      }
    }
  }
}

function buildHempRopeCoilGrid() {
  const W = 46;
  const H = 18;
  const D = 42;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const cx = 20.5;
  const cz = 20.5;
  const hempLight = 0xc9aa74;
  const hempMid = 0xad8c56;
  const hempDark = 0x826538;
  const bindLight = 0x735941;
  const bindDark = 0x4f3b29;

  const paintRope = (x, y, z, ang, _dTube, seed) => {
    const fine = (hash3(x, y, z, seed) - 0.5) * 14;
    const twist = Math.sin(ang * 22 + y * 1.6 + seed * 0.7);
    const base = twist > 0.25 ? hempLight : (twist < -0.25 ? hempDark : hempMid);
    return [jitterHex(base, fine, fine * 0.88, fine * 0.68), 'thatch'];
  };

  // 3-tier stacked coiled camp rope with wide hollow open center hole
  paintTorusRing(g, cx, 2.3, cz, 14.5, 2.45, 11, paintRope);
  paintTorusRing(g, cx, 6.2, cz, 13.6, 2.4, 23, paintRope);
  paintTorusRing(g, cx, 10.1, cz, 12.6, 2.35, 37, paintRope);
  paintTorusRing(g, cx, 13.7, cz, 11.6, 2.15, 51, paintRope);

  // Inner supporting coil turn (still leaving wide hollow center hole ~10 voxels dia)
  paintTorusRing(g, cx, 2.3, cz, 9.8, 2.25, 67, paintRope);

  // Two genuine +1v proud 3D fabric lashing straps wrapping continuously around the stacked coil at +X and -X
  const drawStrapPt = (x, y, z) => {
    const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    const fine = (hash3(ix, iy, iz, 91) - 0.5) * 10;
    const band = (ix + iy + iz) % 2 === 0;
    g.set(ix, iy, iz, jitterHex(band ? bindLight : bindDark, fine, fine * 0.85, fine * 0.65), 'fabric');
  };
  for (const side of [1, -1]) {
    for (let dz = -1; dz <= 1; dz++) {
      const sz = Math.round(cz + dz);
      // Outer proud strap climbing from bottom outer edge (r=17.5, y=0) to top outer edge (r=14.2, y=16)
      for (let y = 0; y <= 16; y++) {
        const f = y / 16;
        const rOut = 17.5 - f * 3.1;
        const sx = Math.round(cx + side * rOut);
        drawStrapPt(sx, y, sz);
        drawStrapPt(sx - side, y, sz);
      }
      // Top proud strap bridging over the top coil turn (y=16..17)
      for (let r = 9.0; r <= 14.5; r += 0.5) {
        drawStrapPt(cx + side * r, 16, sz);
        if (r >= 10.5 && r <= 12.8) drawStrapPt(cx + side * r, 17, sz);
      }
      // Inner proud strap descending down the inside wall of the coil (r=8.6..7.0, y=16..0)
      for (let y = 0; y <= 16; y++) {
        const f = y / 16;
        const rIn = 7.2 + f * 1.8;
        const sx = Math.round(cx + side * rIn);
        drawStrapPt(sx, y, sz);
        drawStrapPt(sx + side, y, sz);
      }
      // Bottom proud strap closing the loop under the stacked coil (y=0)
      for (let r = 7.0; r <= 17.5; r += 0.5) {
        drawStrapPt(cx + side * r, 0, sz);
      }
    }
    // Small top knot relief bump on each lashing strap
    const kx = Math.round(cx + side * 11.6);
    drawStrapPt(kx, 17, Math.round(cz - 1));
    drawStrapPt(kx, 17, Math.round(cz));
    drawStrapPt(kx, 17, Math.round(cz + 1));
  }

  // Draped bitter end tail emerging from base coil and resting cleanly on y = 0
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const tx = cx + 12.0 + t * 9.5;
    const tz = cz - 10.5 - Math.sin(t * 2.2) * 3.5;
    const ty = 1.6;
    const isCollar = i >= 10 && i <= 12;
    const rad = isCollar ? 2.55 : 1.9;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const x = Math.round(tx + dx);
          const y = Math.round(ty + dy);
          const z = Math.round(tz + dz);
          if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) continue;
          if (Math.hypot(dx, dy, dz) > rad) continue;
          const fine = (hash3(x, y, z, 83) - 0.5) * 12;
          if (isCollar) {
            g.set(x, y, z, jitterHex((x + y + z) % 2 === 0 ? bindLight : bindDark, fine, fine * 0.85, fine * 0.65), 'fabric');
          } else {
            const tw = (x + y + z) % 3 === 0;
            g.set(x, y, z, jitterHex(tw ? hempLight : hempMid, fine, fine * 0.88, fine * 0.68), 'thatch');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const isStr = typeof idOrOpts === 'string';
  const id = isStr ? idOrOpts : ITEM_ID;
  const opts = isStr ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = isStr ? (maybeCtx || opts) : opts;
  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildHempRopeCoilGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(targetGrid);

  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;
  return finish(id, targetGrid, finishCtx, {
    category: 'prop',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: STANDARD_ID,
    furnishingMeta,
    atomicSpec,
    fluidContainers: [],
    fluidSources: [],
  });
}

export function buildVisual(opts = {}) {
  return build(ITEM_ID, opts);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_camp_lighting_gear',
  name: '盘卷粗麻绳索',
  nameEn: 'Coiled Hemp Rope',
  category: 'prop',
  subKind: SUB_KIND,
  standardId: STANDARD_ID,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  furnishingMeta,
  atomicSpec,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND, STANDARD_ID]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
