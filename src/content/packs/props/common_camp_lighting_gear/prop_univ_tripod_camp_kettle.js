// Camp Tripod Iron Kettle (prop_univ_tripod_camp_kettle)
// Rule #9 hollow dry vessel: three splayed forged_metal tripod legs with apex hook chain suspending an empty open iron kettle.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_tripod_camp_kettle';
export const VOXEL_SIZE = 0.0125;
export const DEFAULT_RECIPE = 'simmering_herb_stew';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;

const VS = VOXEL_SIZE;
const GX = 46;
const GY = 58;
const GZ = 44;
const CX = 23;
const CZ = 22;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cauldron',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 6500,
    rim_y: +(28 * VS).toFixed(4),
    min: Object.freeze([-0.1125, +(12 * VS).toFixed(4), -0.1125]),
    max: Object.freeze([0.1125, +(28 * VS).toFixed(4), 0.1125]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'camp_vessel', 'cookware']),
    mounts: Object.freeze(['surface', 'floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'camp_vessel',
  standardId: 'prop.small',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
});

function h3(x, y, z, seed = 29) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 31) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.96)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.94)));
  return (r << 16) | (g << 8) | b;
}

function downsample2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let pickHex = 0;
        let pickKey = 'iron';
        let best = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = y * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = z * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              if (sx >= src.dimX) continue;
              const c = src.get(sx, sy, sz);
              if (!c) continue;
              const slot = c >>> 24;
              if (slot === 0) continue;
              const hex = c & 0xffffff;
              const key = src.materialKeys[slot - 1] || 'iron';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'forged_metal' ? 2 : 0);
              if (score > best) {
                best = score;
                pickHex = hex;
                pickKey = key;
              }
            }
          }
        }
        if (pickHex) dg.set(x, y, z, pickHex, pickKey);
      }
    }
  }
  return dg;
}

function buildTripodKettleGrid() {
  const g = grid(GX, GY, GZ, VS);

  const forgedBase = 0x3b4046;
  const forgedHi = 0x565d66;
  const forgedDark = 0x262a2e;
  const ironBase = 0x4b5158;
  const ironBright = 0x6c747d;
  const ironSoot = 0x2c2f33;

  // 1. Three splayed forged_metal tripod legs grounded firmly at y=0, converging to apex collar (y=52..55).
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + 0.35;
    const fx = CX + Math.cos(ang) * 19.0;
    const fz = CZ + Math.sin(ang) * 18.0;
    for (let s = 0; s <= 110; s += 1) {
      const t = s / 110;
      const x = Math.round(fx * (1 - t) + CX * t);
      const z = Math.round(fz * (1 - t) + CZ * t);
      const y = Math.round(0 * (1 - t) + 53 * t);
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let dz = 0; dz <= 1; dz += 1) {
          for (let dx = 0; dx <= 1; dx += 1) {
            const px = Math.max(0, Math.min(GX - 1, x + dx));
            const py = Math.max(0, Math.min(GY - 1, y + dy));
            const pz = Math.max(0, Math.min(GZ - 1, z + dz));
            const col = py <= 2 ? forgedDark : ((dx + dy + dz) === 0 ? forgedHi : forgedBase);
            g.set(px, py, pz, rgbVar(col, px, py, pz, 11, 37 + i), 'forged_metal');
          }
        }
      }
    }
    // Wide iron spike-pad foot at y=0
    for (let dz = -1; dz <= 2; dz += 1) {
      for (let dx = -1; dx <= 2; dx += 1) {
        const px = Math.max(0, Math.min(GX - 1, Math.round(fx) + dx));
        const pz = Math.max(0, Math.min(GZ - 1, Math.round(fz) + dz));
        g.set(px, 0, pz, rgbVar(forgedDark, px, 0, pz, 9, 43), 'forged_metal');
      }
    }
  }

  // 2. Top apex forged collar ring binding the three legs (y=51..55).
  for (let y = 51; y <= 55; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 3.2 || (y === 55 && d > 1.8)) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        g.set(px, y, pz, rgbVar(y === 53 ? forgedHi : forgedBase, px, y, pz, 10, 53), 'forged_metal');
      }
    }
  }

  // 3. Continuous thick 2x2 vertical forged iron hook chain descending from apex (y=51) down to bail peak (y=36).
  for (let y = 36; y <= 51; y += 1) {
    const isAltLink = Math.floor(y / 2) % 2 === 0;
    for (let dy = 0; dy <= 0; dy += 1) {
      g.set(CX, y, CZ, rgbVar(forgedHi, CX, y, CZ, 10, 59), 'forged_metal');
      g.set(CX + (isAltLink ? 1 : 0), y, CZ + (isAltLink ? 0 : 1), rgbVar(forgedBase, CX, y, CZ, 10, 61), 'forged_metal');
    }
  }

  // 4. Arched forged_metal bail handle connecting hook (CX,37,CZ) cleanly down to kettle side lugs (CX+-10,27,CZ).
  for (let i = -32; i <= 32; i += 1) {
    const t = i / 32;
    const x = Math.round(CX + t * 10.6);
    const y = Math.round(26 + Math.sqrt(Math.max(0, 1 - t * t)) * 11.2);
    for (let dz = 0; dz <= 1; dz += 1) {
      for (let dy = -1; dy <= 0; dy += 1) {
        const px = Math.max(0, Math.min(GX - 1, x));
        const py = Math.max(0, Math.min(GY - 1, y + dy));
        const pz = CZ + dz;
        g.set(px, py, pz, rgbVar(forgedHi, px, py, pz, 9, 67), 'forged_metal');
      }
    }
  }

  // 5. Wide-open HOLLOW EMPTY bellied iron camp kettle (y=11..28), 0 liquid voxels & 0 fire voxels!
  for (let y = 11; y <= 28; y += 1) {
    const t = (y - 11) / 17;
    // Rounded cauldron belly peaking near t=0.45, gently flaring rolled lip at y=28
    const outerR = y === 28 ? 10.4 : (y >= 26 ? 9.4 : 6.2 + Math.sin(t * Math.PI * 0.92) * 4.9);
    const innerR = Math.max(0, outerR - 1.9);
    const isFloor = y <= 12;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        if (!isFloor && d < innerR) continue; // Genuine hollow dry interior cavity!
        const px = CX + dx;
        const pz = CZ + dz;
        const col = y <= 14 ? ironSoot : (y === 28 ? ironBright : ironBase);
        g.set(px, y, pz, rgbVar(col, px, y, pz, 12, 79), 'iron');
      }
    }
  }

  // Side bail-handle mounting lugs flanking the kettle rim at +X and -X.
  for (const side of [-1, 1]) {
    for (let y = 25; y <= 29; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const px = CX + side * 10;
        g.set(px, y, CZ + dz, rgbVar(forgedBase, px, y, CZ + dz, 9, 89), 'forged_metal');
        g.set(px + side, y, CZ + dz, rgbVar(forgedHi, px + side, y, CZ + dz, 9, 97), 'forged_metal');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(id = ITEM_ID, opts = {}, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = opts || {};
    opts = id;
    id = ITEM_ID;
  }
  const merged = { ...(ctx || {}), ...(opts || {}) };
  const isLod1 = (merged.lodLevel ?? merged.lod ?? 0) >= 1;
  const g = buildTripodKettleGrid();
  const target = isLod1 ? downsample2x(g) : g;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(target);
  if (typeof ctx?.inspectGrid === 'function' && ctx !== opts) ctx.inspectGrid(target);
  const finishCtx = isLod1 ? { ...merged, lodLevel: 0, lod: 0 } : merged;
  const handle = finish(id || ITEM_ID, target, finishCtx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
  });
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.grid = target;
  handle.groundOffsetY = 0;
  handle.dryShell = true;
  handle.dryShellOnly = true;
  handle.initialVolumeLiters = 0;
  handle.defaultRecipe = DEFAULT_RECIPE;
  handle.fluidContainers = fluidContainers;
  return handle;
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
  category: 'prop',
  subKind: 'camp_vessel',
  standardId: 'prop.small',
  name: '铁三角架吊空锅',
  nameEn: 'Camp Tripod Iron Kettle',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
  dispose: (v) => v?.dispose?.(),
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
