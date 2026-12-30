/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_copper_watering_can.js
 * COMMON-07 standalone Rule #9 hollow dry vessel: Plain Copper Watering Can (素铜长嘴浇水壶).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_copper_watering_can';
export const VOXEL_SIZE = 0.008;
export const DEFAULT_RECIPE = 'well_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

const GRID_W = 58;
const GRID_H = 40;
const GRID_D = 26;
const MATERIAL_KEYS = Object.freeze(['brass', 'iron']);
const PRIMARY_MAT = 'brass';

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'pitcher',
    capacity_ml: 4500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    rim_y: 0.208,
    min: Object.freeze([-0.072, 0.016, -0.072]),
    max: Object.freeze([0.072, 0.208, 0.072]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'farm_tool', 'watering_can', 'container']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
});

function hash3(x, y, z, seed = 223) {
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

function buildWateringCanGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 20.5;
  const cz = 12.5;

  // Warm hammered copper tones mapped under canonical 'brass'
  const copperBase = 0xc36c3e;
  const copperBright = 0xde8b5b;
  const copperDark = 0x8e4725;
  const ironDark = 0x3b4048;
  const ironEdge = 0x67707c;

  // 1. Hollow cylindrical/slightly tapered copper body (y = 0..25)
  for (let y = 0; y <= 25; y += 1) {
    const t = y / 25;
    const outerR = 10.6 - t * 1.1;
    const innerR = outerR - 1.55;
    const isIronHoop = y <= 1 || y >= 24;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > outerR) continue;
        // Genuine hollow dry interior cavity above floor (y >= 2)
        if (y >= 2 && d < innerR) continue;

        const n = hash3(x, y, z, 233);
        if (isIronHoop) {
          g.set(x, y, z, jitterHex(y === 25 ? ironEdge : ironDark, (n - 0.5) * 16), 'iron');
        } else {
          const hammer = Math.sin(x * 1.2 + y * 1.1) * Math.cos(z * 1.2 - y * 0.9);
          const col = hammer > 0.35 ? copperBright : (hammer < -0.35 ? copperDark : copperBase);
          g.set(x, y, z, jitterHex(col, (n - 0.5) * 18), 'brass');
        }
      }
    }
  }

  // Half-hooded splash guard over front half of mouth (y = 25, x >= cx)
  for (let z = 0; z < GRID_D; z += 1) {
    for (let x = Math.ceil(cx); x <= 31; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 9.6) {
        const n = hash3(x, 25, z, 241);
        g.set(x, 25, z, jitterHex(copperDark, (n - 0.5) * 16), 'brass');
      }
    }
  }

  // 2. Arched top iron carry handle (spanning x = 11..30, cresting at y = 37)
  for (let a = 0; a <= 100; a += 1) {
    const ang = (a / 100) * Math.PI;
    const hx = Math.round(cx + Math.cos(ang) * 9.2);
    const hy = Math.round(24.5 + Math.sin(ang) * 12.2);
    for (let dz = -1; dz <= 1; dz += 1) {
      const wz = Math.round(cz + dz * 0.7);
      if (!g.inBounds(hx, hy, wz)) continue;
      const n = hash3(hx, hy, wz, 251);
      g.set(hx, hy, wz, jitterHex(hy > 34 ? ironEdge : ironDark, (n - 0.5) * 16), 'iron');
      if (g.inBounds(hx, hy - 1, wz)) {
        g.set(hx, hy - 1, wz, jitterHex(ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 3. Rear D-shaped iron pouring handle (x = 3..11, y = 7..22)
  for (let a = 0; a <= 80; a += 1) {
    const ang = (a / 80) * Math.PI + Math.PI * 0.5;
    const hx = Math.round(10.5 + Math.cos(ang) * 7.2);
    const hy = Math.round(14.5 + Math.sin(ang) * 7.6);
    for (let dz = -1; dz <= 1; dz += 1) {
      const wz = Math.round(cz + dz * 0.6);
      if (!g.inBounds(hx, hy, wz)) continue;
      const n = hash3(hx, hy, wz, 257);
      g.set(hx, hy, wz, jitterHex(ironDark, (n - 0.5) * 16), 'iron');
      if (g.inBounds(hx + 1, hy, wz)) g.set(hx + 1, hy, wz, jitterHex(ironDark, (n - 0.5) * 14), 'iron');
    }
  }

  // 4. Long bottom-fed angled copper pouring spout (x=29..49, y=4..24)
  for (let i = 0; i <= 80; i += 1) {
    const t = i / 80;
    const sx = 29 + t * 20;
    const sy = 4.5 + t * 19.5;
    const r = 2.4 - t * 1.05;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) > r) continue;
        const wx = Math.round(sx);
        const wy = Math.round(sy + dy);
        const wz = Math.round(cz + dz);
        if (!g.inBounds(wx, wy, wz)) continue;
        const n = hash3(wx, wy, wz, 263);
        const col = dy > 0 ? copperBright : copperBase;
        g.set(wx, wy, wz, jitterHex(col, (n - 0.5) * 18), 'brass');
      }
    }
  }

  // Diagonal iron strut brace supporting the spout from body (x=28..44, y=22..18)
  for (let i = 0; i <= 48; i += 1) {
    const t = i / 48;
    const x = Math.round(28 + t * 16);
    const sy = Math.round(22 - t * 4);
    const wz0 = Math.floor(cz);
    const wz1 = Math.ceil(cz);
    for (const dy of [0, -1]) {
      for (const wz of [wz0, wz1]) {
        if (g.inBounds(x, sy + dy, wz)) {
          const n = hash3(x, sy + dy, wz, 269);
          g.set(x, sy + dy, wz, jitterHex(dy === 0 ? ironEdge : ironDark, (n - 0.5) * 14), 'iron');
        }
      }
    }
  }

  // 5. Flared perforated brass rose sprinkler head (x=49..55, y=20..28)
  for (let s = 0; s <= 6; s += 1) {
    const rx = 49 + s;
    const r = 1.6 + s * 0.58;
    const ry = 23.8 + s * 0.25;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) > r) continue;
        const wy = Math.round(ry + dy);
        const wz = Math.round(cz + dz);
        if (!g.inBounds(rx, wy, wz)) continue;
        const n = hash3(rx, wy, wz, 271);
        const isSprinklerFace = s === 6;
        const isHole = isSprinklerFace && (((wy + wz) & 1) === 0);
        const col = isHole ? ironDark : (isSprinklerFace ? copperBright : copperBase);
        g.set(rx, wy, wz, jitterHex(col, (n - 0.5) * 16), isHole ? 'iron' : 'brass');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildWateringCanGrid();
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
  packId: 'pack_weapons_common_everyday_tools',
  name: '素铜长嘴浇水壶',
  nameEn: 'Plain Copper Watering Can',
  category: 'prop',
  subKind: 'farm_tool',
  standardId: 'prop.small',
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
  worldTags: Object.freeze(['prop', 'common_everyday', 'farm_tool', 'watering_can', 'container']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
