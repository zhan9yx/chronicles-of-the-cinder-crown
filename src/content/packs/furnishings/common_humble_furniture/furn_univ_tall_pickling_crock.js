/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_tall_pickling_crock.js
 * COMMON-09 standalone Rule #9 hollow dry vessel: Tall Clay Pickling Crock (粗陶带盖腌菜坛).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_tall_pickling_crock';
export const VOXEL_SIZE = 0.015625;
export const DEFAULT_RECIPE = 'brine_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const GRID_W = 42;
const GRID_H = 42;
const GRID_D = 36;
const MATERIAL_KEYS = Object.freeze(['tile', 'glaze']);
const PRIMARY_MAT = 'tile';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    capacity_ml: 16000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.609375,
    min: Object.freeze([-0.17, 0.046875, -0.17]),
    max: Object.freeze([0.17, 0.609375, 0.17]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage_vessel', 'crock', 'container']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'storage_vessel',
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'access_front',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.72]),
      contactLocal: Object.freeze([0, 0.56, 0.18]),
      exitLocal: Object.freeze([0, 0, 0.72]),
    }),
  ]),
});

function hash3(x, y, z, seed = 401) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.92) << 8)
    | clampByte((base & 255) + d * 0.80);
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

function buildPicklingCrockGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 15.5;
  const cz = 17.5;

  const clayBase = 0xb89670;
  const clayRib = 0xc9a882;
  const clayDark = 0x8f7150;
  const glazeBase = 0x7b431f;
  const glazeHigh = 0x9e5e2e;
  const glazeDark = 0x522a11;

  // 1. Tall hollow cylindrical stoneware crock (y = 0..39)
  for (let y = 0; y <= 39; y += 1) {
    const t = y / 39;
    let outerR = 11.4 + Math.sin(t * Math.PI * 0.92) * 1.4;
    if (y <= 1) outerR = 11.0;
    if (y >= 33 && y <= 39) outerR = 12.2;
    const innerR = y >= 33 ? 9.6 : outerR - 2.25;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        // Water-seal flanged outer collar trough at y = 34..39
        const inOuterCollar = (y >= 34 && y <= 39) && (d >= 12.8 && d <= 14.0);
        const inCollarFloor = (y === 34) && (d >= 11.4 && d <= 14.0);
        const inBody = (d <= outerR) && (y < 3 || d >= innerR);
        if (!inBody && !inOuterCollar && !inCollarFloor) continue;

        const ang = Math.atan2(z - cz, x - cx);
        const dripWave = Math.sin(ang * 5.0) * 1.4 + Math.cos(ang * 3.0) * 0.8;
        const isGlazed = y >= 19 + dripWave || inOuterCollar || inCollarFloor;
        const n = hash3(x, y, z, 409);

        if (isGlazed) {
          const isRim = y >= 38;
          const col = isRim ? glazeHigh : (n > 0.72 ? glazeHigh : (n < 0.25 ? glazeDark : glazeBase));
          g.set(x, y, z, jitterHex(col, (n - 0.5) * 20), 'glaze');
        } else {
          const rib = (y % 4 === 0) ? clayRib : (y <= 2 ? clayDark : clayBase);
          g.set(x, y, z, jitterHex(rib, (n - 0.5) * 18), 'tile');
        }
      }
    }
  }

  // 2. Twin curved ear handles on +Z and -Z shoulders (y = 24..31)
  for (const sgn of [-1, 1]) {
    for (let a = 0; a <= 40; a += 1) {
      const ang = (a / 40) * Math.PI;
      const hy = Math.round(27.5 + Math.cos(ang) * 3.6);
      const hz = Math.round(cz + sgn * (11.6 + Math.sin(ang) * 2.6));
      for (let dx = -2; dx <= 2; dx += 1) {
        const hx = Math.round(cx + dx);
        if (!g.inBounds(hx, hy, hz)) continue;
        const n = hash3(hx, hy, hz, 419);
        g.set(hx, hy, hz, jitterHex(dx === 0 ? glazeHigh : glazeBase, (n - 0.5) * 16), 'glaze');
        if (g.inBounds(hx, hy, hz - sgn)) {
          g.set(hx, hy, hz - sgn, jitterHex(glazeDark, (n - 0.5) * 14), 'glaze');
        }
      }
    }
  }

  // 3. Knobbed glazed lid leaning propped against +X base (fused as 1 connected component)
  const lidBaseX = 33.5;
  const lidBaseY = 0.0;
  const tilt = -0.34; // leans left toward crock wall
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const lidR = 9.2;
  for (let u = -10; u <= 10; u += 1) {
    for (let v = -10; v <= 10; v += 1) {
      const rr = Math.hypot(u, v);
      if (rr > lidR) continue;
      for (let w = -1; w <= 1; w += 1) {
        if (w === 1 && rr > 6.5) continue;
        const lx = Math.round(lidBaseX + (u + lidR) * sinT + w * cosT);
        const ly = Math.round(lidBaseY + (u + lidR) * cosT - w * sinT);
        const lz = Math.round(cz + v);
        if (!g.inBounds(lx, ly, lz)) continue;
        const n = hash3(lx, ly, lz, 431);
        const col = (w === 1 || rr > 8.0) ? glazeHigh : glazeBase;
        g.set(lx, ly, lz, jitterHex(col, (n - 0.5) * 18), 'glaze');
      }
    }
  }
  // Central round knob on leaning lid
  for (let u = -2; u <= 2; u += 1) {
    for (let v = -2; v <= 2; v += 1) {
      if (Math.hypot(u, v) > 2.2) continue;
      for (let w = 2; w <= 4; w += 1) {
        const lx = Math.round(lidBaseX + (u + lidR) * sinT + w * cosT);
        const ly = Math.round(lidBaseY + (u + lidR) * cosT - w * sinT);
        const lz = Math.round(cz + v);
        if (g.inBounds(lx, ly, lz)) {
          g.set(lx, ly, lz, jitterHex(w === 4 ? glazeHigh : glazeDark, (hash3(lx, ly, lz, 439) - 0.5) * 16), 'glaze');
        }
      }
    }
  }
  // Ensure clean floor contact under bottom edge of leaning lid (y = 0)
  for (let z = Math.round(cz - 4); z <= Math.round(cz + 4); z += 1) {
    g.set(32, 0, z, glazeDark, 'glaze');
    g.set(33, 0, z, glazeDark, 'glaze');
    g.set(31, 1, z, glazeBase, 'glaze');
  }
  // Ensure clean contact bridge from leaning lid rim to crock wall
  for (let dx = 26; dx <= 30; dx += 1) {
    g.set(dx, 17, Math.round(cz), glazeBase, 'glaze');
    g.set(dx, 16, Math.round(cz), glazeDark, 'glaze');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildPicklingCrockGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
    dryShell: true,
    dryShellOnly: true,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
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
  name: '粗陶带盖腌菜坛',
  nameEn: 'Tall Clay Pickling Crock',
  category: 'furnishing',
  subKind: 'storage_vessel',
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers,
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'storage_vessel', 'crock', 'container']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
