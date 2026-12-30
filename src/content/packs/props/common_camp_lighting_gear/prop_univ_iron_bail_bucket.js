/**
 * @file src/content/packs/props/common_camp_lighting_gear/prop_univ_iron_bail_bucket.js
 * COMMON-08 standalone Rule #9 dry hollow vessel: Iron-Bail Water Bucket (铁提梁厚木桶).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_iron_bail_bucket';
export const VOXEL_SIZE = 0.0125;
const SUB_KIND = 'camp_vessel';
const STANDARD_ID = 'prop.small';
const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal']);

export const DEFAULT_RECIPE = 'quench_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'bucket',
    capacity_ml: 12000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: +(21 * VOXEL_SIZE).toFixed(4),
    min: Object.freeze([-0.1, +(3 * VOXEL_SIZE).toFixed(4), -0.1]),
    max: Object.freeze([0.1, +(21 * VOXEL_SIZE).toFixed(4), 0.1]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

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
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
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

function drawLine3D(g, x0, y0, z0, x1, y1, z1, hexFn, matKey) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  let px = Math.round(x0);
  let py = Math.round(y0);
  let pz = Math.round(z0);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    // Bridge axis-by-axis so the arc is strictly 6-connected
    while (px !== x) {
      px += px < x ? 1 : -1;
      if (px >= 0 && px < g.dimX && py >= 0 && py < g.dimY && pz >= 0 && pz < g.dimZ) g.set(px, py, pz, hexFn(px, py, pz, i), matKey);
    }
    while (py !== y) {
      py += py < y ? 1 : -1;
      if (px >= 0 && px < g.dimX && py >= 0 && py < g.dimY && pz >= 0 && pz < g.dimZ) g.set(px, py, pz, hexFn(px, py, pz, i), matKey);
    }
    while (pz !== z) {
      pz += pz < z ? 1 : -1;
      if (px >= 0 && px < g.dimX && py >= 0 && py < g.dimY && pz >= 0 && pz < g.dimZ) g.set(px, py, pz, hexFn(px, py, pz, i), matKey);
    }
    if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
      g.set(x, y, z, hexFn(x, y, z, i), matKey);
    }
  }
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

function buildIronBailBucketGrid() {
  const W = 32;
  const H = 34;
  const D = 30;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 15.5;
  const cz = 14.5;
  const oakPalette = [0x6e4729, 0x5c3920, 0x7b5231, 0x4f301a];
  const oakSeam = 0x3b2210;
  const floorOak = 0x52341d;
  const forgedMid = 0x626a75;
  const forgedBright = 0x86909e;
  const forgedDark = 0x3e444e;

  // 1. Heavy thick-stave wooden well/forge bucket with deep hollow dry interior (y = 0..20)
  for (let y = 0; y <= 20; y += 1) {
    const t = y / 20;
    const outerR = 9.0 + t * 3.1;
    const innerR = outerR - 1.5;
    const isHoop = y === 3 || y === 4 || y === 15 || y === 16 || y === 20;

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR + (isHoop ? 0.55 : 0)) continue;

        if (y === 0 && r < innerR) continue;
        if (y >= 3 && r < innerR) continue;

        const fine = (hash3(x, y, z, 29) - 0.5) * 14;
        if ((y === 1 || y === 2) && r < innerR) {
          g.set(x, y, z, jitterHex(floorOak, fine, fine * 0.8, fine * 0.6), 'timber');
          continue;
        }

        const isSideStrap = Math.abs(dz) <= 1.2 && Math.abs(dx) >= outerR - 0.6 && y >= 3;
        if ((isHoop && r >= outerR - 0.7) || isSideStrap) {
          const isRivet = isSideStrap && (y === 4 || y === 10 || y === 16);
          const base = isRivet ? forgedBright : (y === 20 ? forgedMid : forgedDark);
          g.set(x, y, z, jitterHex(base, fine, fine, fine), 'forged_metal');
        } else {
          const ang = Math.atan2(dz, dx);
          const stavePos = ((ang + Math.PI) / (2 * Math.PI)) * 14;
          const staveIdx = Math.floor(stavePos);
          const isSeam = Math.abs(stavePos - Math.round(stavePos)) < 0.065;
          const base = isSeam ? oakSeam : oakPalette[staveIdx % oakPalette.length];
          g.set(x, y, z, jitterHex(base, fine, fine * 0.82, fine * 0.62), 'timber');
        }
      }
    }
  }

  // 2. Forged metal rim mounting lugs (-X and +X)
  for (const side of [-1, 1]) {
    const lx = Math.round(cx + side * 12.2);
    for (let y = 18; y <= 23; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        g.set(lx, y, Math.round(cz + dz), jitterHex(forgedMid, (hash3(lx, y, cz + dz, 53) - 0.5) * 10, 0, 0), 'forged_metal');
      }
    }
  }

  // 3. Upright arched forged-metal bail handle with thickened central grip
  const pts = [];
  const segs = 22;
  for (let i = 0; i <= segs; i += 1) {
    const u = i / segs;
    const theta = Math.PI * (1 - u);
    const hx = Math.round(cx + Math.cos(theta) * 12.2);
    const hy = Math.round(23 + Math.sin(theta) * 8.2);
    const hz = Math.round(cz);
    pts.push([hx, hy, hz]);
  }
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    drawLine3D(g, a[0], a[1], a[2], b[0], b[1], b[2], (x, y, z) => jitterHex(forgedMid, (hash3(x, y, z, 79) - 0.5) * 12, 0, 0), 'forged_metal');
  }
  // Thickened central hand grip at apex of bail arch
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(Math.round(cx + dx), 31, Math.round(cz + dz), jitterHex(forgedBright, (hash3(cx + dx, 31, cz + dz, 87) - 0.5) * 10, 0, 0), 'forged_metal');
      g.set(Math.round(cx + dx), 30, Math.round(cz + dz), jitterHex(forgedDark, (hash3(cx + dx, 30, cz + dz, 88) - 0.5) * 10, 0, 0), 'forged_metal');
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

  const fullGrid = buildIronBailBucketGrid();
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
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
    standardId: STANDARD_ID,
    furnishingMeta,
    atomicSpec,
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
  name: '铁提梁厚木桶',
  nameEn: 'Iron-Bail Water Bucket',
  category: 'prop',
  subKind: SUB_KIND,
  standardId: STANDARD_ID,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  materialKeys: MATERIAL_KEYS,
  furnishingMeta,
  atomicSpec,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND, STANDARD_ID]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
