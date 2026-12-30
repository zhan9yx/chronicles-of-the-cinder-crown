/**
 * @file src/content/packs/props/common_camp_lighting_gear/prop_univ_tin_candle_holder.js
 * COMMON-08 standalone prop: Plain Tin Saucer Candleholder (旧铁皮单耳烛台).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_tin_candle_holder';
export const VOXEL_SIZE = 0.00625;
const SUB_KIND = 'lighting';
const STANDARD_ID = 'prop.small';
const MATERIAL_KEYS = Object.freeze(['iron', 'plaster']);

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

function buildTinCandleHolderGrid() {
  const W = 30;
  const H = 24;
  const D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cx = 12.0;
  const cz = 12.5;
  const tinLight = 0x8f969e;
  const tinMid = 0x6e757d;
  const tinDark = 0x4b5158;
  const waxLight = 0xe7dcc1;
  const waxMid = 0xd2c29b;
  const waxDrip = 0xbda87c;
  const wickCharTop = 0x26221f;
  const wickCharBase = 0x3a342e;

  // 1. Stamped dished tin-plate chamberstick saucer with rolled rim
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 11.4) continue;
      const yBottom = r < 8.8 ? 0 : 1;
      const yTop = r < 9.6 ? 1 : (r < 10.6 ? 2 : 3);
      for (let y = yBottom; y <= yTop; y += 1) {
        const fine = (hash3(x, y, z, 23) - 0.5) * 14;
        const base = y === yTop && r >= 10.2 ? tinLight : (y === 0 ? tinDark : tinMid);
        g.set(x, y, z, jitterHex(base, fine, fine, fine), 'iron');
      }
    }
  }

  // 2. Side C-ring finger loop handle (+X side, closed & 6-connected into saucer rim at both ends)
  const loopPts = [
    [22, 2], [25, 2], [27, 3], [28, 5], [27, 7], [25, 8], [23, 7], [22, 5], [22, 3],
  ];
  for (let i = 0; i < loopPts.length - 1; i += 1) {
    const [x0, y0] = loopPts[i];
    const [x1, y1] = loopPts[i + 1];
    const steps = Math.max(1, Math.abs(x1 - x0) + Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s += 1) {
      const k = s / steps;
      const hx = Math.round(x0 + (x1 - x0) * k);
      const hy = Math.round(y0 + (y1 - y0) * k);
      for (let dz = -1; dz <= 1; dz += 1) {
        const hz = Math.round(cz + dz);
        if (hx >= 0 && hx < W && hy >= 1 && hy < H && hz >= 0 && hz < D) {
          const fine = (hash3(hx, hy, hz, 43) - 0.5) * 10;
          g.set(hx, hy, hz, jitterHex(hy >= 6 ? tinLight : (hy <= 2 ? tinDark : tinMid), fine, fine, fine), 'iron');
        }
      }
    }
  }
  // Solidly anchor lower & upper tangs into saucer rim
  for (let x = Math.round(cx + 10); x <= 23; x += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(x, 2, Math.round(cz + dz), tinMid, 'iron');
      g.set(x, 3, Math.round(cz + dz), tinDark, 'iron');
    }
  }

  // 3. Central tin candle cup socket (y = 2..6)
  for (let y = 2; y <= 6; y += 1) {
    const cupR = y === 6 ? 5.2 : 4.6;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > cupR || (y >= 4 && r < 3.4)) continue;
        const fine = (hash3(x, y, z, 59) - 0.5) * 12;
        g.set(x, y, z, jitterHex(y === 6 ? tinLight : tinMid, fine, fine, fine), 'iron');
      }
    }
  }

  // 4. Half-burned tallow candle seated inside cup socket (y = 4..19)
  for (let y = 4; y <= 19; y += 1) {
    const t = (y - 4) / 15;
    const baseR = 3.85 - t * 0.25;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        const ang = Math.atan2(z - cz, x - cx);
        const lump = 0.28 * Math.sin(ang * 3 + y * 0.5);
        if (r > baseR + lump) continue;
        if (y === 19 && r < 1.8) continue;
        if (y === 18 && r < 1.0) continue;
        const fine = (hash3(x, y, z, 71) - 0.5) * 10;
        g.set(x, y, z, jitterHex(y >= 17 ? waxLight : waxMid, fine, fine * 0.92, fine * 0.78), 'plaster');
      }
    }
  }

  // Wax drips cascading down side of candle and cup onto tin saucer
  for (const a of [0.8, 2.5, -1.3]) {
    for (let y = 3; y <= 16; y += 1) {
      const rr = y >= 7 ? 4.0 : 5.0;
      const x = Math.round(cx + Math.cos(a) * rr);
      const z = Math.round(cz + Math.sin(a) * rr);
      g.set(x, y, z, jitterHex(waxDrip, (hash3(x, y, z, 83) - 0.5) * 10, 4, 0), 'plaster');
    }
  }

  // 5. Slim 1-voxel unlit dry charred wick stub (zero emissive voxels)
  const wx = Math.round(cx);
  const wz = Math.round(cz);
  g.set(wx, 18, wz, wickCharBase, 'plaster');
  g.set(wx, 19, wz, wickCharBase, 'plaster');
  g.set(wx, 20, wz, wickCharTop, 'plaster');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const isStr = typeof idOrOpts === 'string';
  const id = isStr ? idOrOpts : ITEM_ID;
  const opts = isStr ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = isStr ? (maybeCtx || opts) : opts;
  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildTinCandleHolderGrid();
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
  name: '旧铁皮单耳烛台',
  nameEn: 'Plain Tin Saucer Candleholder',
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
