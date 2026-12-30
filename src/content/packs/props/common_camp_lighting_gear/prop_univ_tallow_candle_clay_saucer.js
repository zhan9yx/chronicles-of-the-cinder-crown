/**
 * @file src/content/packs/props/common_camp_lighting_gear/prop_univ_tallow_candle_clay_saucer.js
 * COMMON-08 standalone prop: Tallow Stub Candle in Clay Saucer (陶碟牛油残蜡烛).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_tallow_candle_clay_saucer';
export const VOXEL_SIZE = 0.00625;
const SUB_KIND = 'lighting';
const STANDARD_ID = 'prop.small';
const MATERIAL_KEYS = Object.freeze(['tile', 'plaster']);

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

function buildTallowCandleSaucerGrid() {
  const W = 28;
  const H = 22;
  const D = 26;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);

  const cx = 12.5;
  const cz = 12.5;
  const clayLight = 0xbe825b;
  const clayMid = 0xa66a44;
  const clayDark = 0x804e30;
  const waxLight = 0xe8ddc2;
  const waxMid = 0xd6c69e;
  const waxDrip = 0xc3af82;
  const wickCharTop = 0x26221f;
  const wickCharBase = 0x3a342e;

  // 1. Shallow wheel-thrown terracotta drip saucer with pinched pouring lip (+X)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const isLip = dx > 8.5 && Math.abs(dz) <= 2.4 && r <= 13.5;
      if (r > 11.8 && !isLip) continue;

      const yBottom = r < 7.2 ? 0 : (r < 9.8 ? 1 : 2);
      const yTop = r < 8.5 ? 2 : (r < 10.6 ? 3 : 4);
      for (let y = yBottom; y <= yTop; y += 1) {
        if (y === 0 && r < 4.5) continue;
        const fine = (hash3(x, y, z, 17) - 0.5) * 14;
        const base = y === 0 ? clayDark : (y === yTop && r >= 10.4 ? clayLight : clayMid);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.84, fine * 0.66), 'tile');
      }
    }
  }

  // 2. Lumpy half-melted tallow stub candle with asymmetrical wax drip rivulets (plaster)
  for (let y = 3; y <= 16; y += 1) {
    const t = (y - 3) / 13;
    const baseR = 4.65 - t * 0.35;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const lump = 0.35 * Math.sin(ang * 3 + y * 0.55) + 0.25 * Math.cos(ang * 5 - y * 0.4);
        if (r > baseR + lump) continue;

        // Shallow scooped-out melt pool at the very top
        if (y === 16 && r < 2.2) continue;
        if (y === 15 && r < 1.2) continue;

        const fine = (hash3(x, y, z, 37) - 0.5) * 10;
        const topMelt = y >= 14 ? waxLight : waxMid;
        g.set(x, y, z, jitterHex(topMelt, fine, fine * 0.92, fine * 0.78), 'plaster');
      }
    }
  }

  // Asymmetrical wax drip rivulets running down to the saucer floor
  const dripAngles = [0.4, 2.0, -1.7, 3.0];
  for (let i = 0; i < dripAngles.length; i += 1) {
    const a = dripAngles[i];
    const topY = 14 - (i % 2);
    for (let y = 3; y <= topY; y += 1) {
      const rr = 4.7 + (y < 6 ? (6 - y) * 0.45 : 0.2);
      const x = Math.round(cx + Math.cos(a) * rr);
      const z = Math.round(cz + Math.sin(a) * rr);
      g.set(x, y, z, jitterHex(waxDrip, (hash3(x, y, z, 61) - 0.5) * 10, 4, 0), 'plaster');
    }
  }

  // 3. Slim 1-voxel unlit dry charred wick stub (zero emissive voxels)
  const wx = Math.round(cx);
  const wz = Math.round(cz);
  g.set(wx, 15, wz, wickCharBase, 'plaster');
  g.set(wx, 16, wz, wickCharBase, 'plaster');
  g.set(wx, 17, wz, wickCharTop, 'plaster');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const isStr = typeof idOrOpts === 'string';
  const id = isStr ? idOrOpts : ITEM_ID;
  const opts = isStr ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = isStr ? (maybeCtx || opts) : opts;
  const isLod1 = (opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildTallowCandleSaucerGrid();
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
  name: '陶碟牛油残蜡烛',
  nameEn: 'Tallow Stub Candle in Clay Saucer',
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
