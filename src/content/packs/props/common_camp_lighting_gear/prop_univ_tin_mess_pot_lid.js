// Plain Tin Camp Mess Pot (prop_univ_tin_mess_pot_lid)
// Rule #9 hollow dry vessel: cylindrical stamped tin camp pot with wide-open empty cavity, wire bail handle, and leaning lid.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_tin_mess_pot_lid';
export const VOXEL_SIZE = 0.008;
export const DEFAULT_RECIPE = 'plain_oat_porridge';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;

const VS = VOXEL_SIZE;
const GX = 32;
const GY = 24;
const GZ = 24;
const CX = 12;
const CZ = 12;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 1600,
    rim_y: +(16 * VS).toFixed(4),
    min: Object.freeze([-0.064, +(2 * VS).toFixed(4), -0.064]),
    max: Object.freeze([0.064, +(16 * VS).toFixed(4), 0.064]),
    defaultRecipe: DEFAULT_RECIPE,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'camp_vessel', 'cookware']),
    mounts: Object.freeze(['surface', 'floor', 'hand_r']),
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

function h3(x, y, z, seed = 47) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 53) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.96)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.95)));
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
              const score = y === 0 ? 2 - oy : oy + 1;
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

function buildMessPotGrid() {
  const g = grid(GX, GY, GZ, VS);

  const tinBright = 0xa7b0b8;
  const tinMid = 0x868f98;
  const tinDark = 0x626970;
  const sootBase = 0x3b3d40;
  const sootRim = 0x4d4c49;

  // 1. Cylindrical stamped tin camp pot (y=0..16) with wide-open hollow empty cavity (0 porridge/liquid voxels).
  for (let y = 0; y <= 16; y += 1) {
    const outerR = y === 16 ? 9.1 : (y === 1 ? 8.8 : 8.5);
    const innerR = 6.7;
    const isFloor = y <= 1;
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        if (!isFloor && d < innerR) continue; // Genuine hollow dry cavity!

        let col = tinMid;
        if (y <= 3) {
          col = (h3(x, y, z, 19) > 0.35) ? sootBase : sootRim;
        } else if (y === 16 || y === 15) {
          col = tinBright;
        } else if (d < innerR + 0.8) {
          col = tinDark;
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 13, 59), 'iron');
      }
    }
  }

  // 2. Riveted side bail lugs + arched wire bail handle resting upright (y=13..22).
  for (const side of [-1, 1]) {
    for (let y = 13; y <= 16; y += 1) {
      g.set(CX, y, CZ + side * 8, rgbVar(tinDark, CX, y, CZ + side * 8, 10, 67), 'iron');
      g.set(CX, y, CZ + side * 9, rgbVar(tinDark, CX, y, CZ + side * 9, 10, 67), 'iron');
      g.set(CX - 1, y, CZ + side * 9, rgbVar(tinMid, CX - 1, y, CZ + side * 9, 9, 69), 'iron');
    }
  }
  let prevZ = CZ - 9;
  let prevY = 16;
  for (let i = -36; i <= 36; i += 1) {
    const t = i / 36;
    const pz = Math.round(CZ + t * 9.0);
    const py = Math.round(16 + Math.sqrt(Math.max(0, 1 - t * t)) * 6.5);
    if (pz >= 0 && pz < GZ && py >= 0 && py < GY) {
      const yLo = Math.min(prevY, py);
      const yHi = Math.max(prevY, py);
      for (let yy = yLo; yy <= yHi; yy += 1) {
        g.set(CX, yy, pz, rgbVar(tinBright, CX, yy, pz, 10, 71), 'iron');
        g.set(CX - 1, yy, pz, rgbVar(tinMid, CX - 1, yy, pz, 9, 73), 'iron');
      }
      const zLo = Math.min(prevZ, pz);
      const zHi = Math.max(prevZ, pz);
      for (let zz = zLo; zz <= zHi; zz += 1) {
        g.set(CX, py, zz, rgbVar(tinBright, CX, py, zz, 10, 71), 'iron');
        g.set(CX - 1, py, zz, rgbVar(tinMid, CX - 1, py, zz, 9, 73), 'iron');
      }
      prevZ = pz;
      prevY = py;
    }
  }

  // 3. Stepped circular tin lid with D-ring knob leaning propped against +X side of the pot (grounded at y=0).
  const lidBaseX = 27.0;
  for (let v = -8.4; v <= 8.4; v += 0.5) {
    for (let u = 0; u <= 16.5; u += 0.5) {
      const cu = u - 8.2;
      const d = Math.hypot(cu, v);
      if (d > 8.2) continue;
      // Tilt lid cleanly from (x=27, y=0) leaning inward to touch pot rim around (x=20.6, y=15)
      const tiltX = Math.round(lidBaseX - u * 0.39);
      const tiltY = Math.round(u * 0.92);
      const pz = Math.round(CZ + v);
      if (tiltX < 0 || tiltX >= GX || tiltY < 0 || tiltY >= GY || pz < 0 || pz >= GZ) continue;
      const isStep = d >= 6.8 && d <= 8.2;
      const col = isStep ? tinDark : (d < 2.2 ? tinBright : tinMid);
      g.set(tiltX, tiltY, pz, rgbVar(col, tiltX, tiltY, pz, 11, 83), 'iron');
      if (tiltX + 1 < GX && !isStep) {
        g.set(tiltX + 1, tiltY, pz, rgbVar(tinBright, tiltX + 1, tiltY, pz, 10, 89), 'iron');
      }
    }
  }
  // Small raised D-ring lid knob on the outer leaning lid face
  for (let dy = 0; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const kx = Math.min(GX - 1, Math.round(lidBaseX - 8.2 * 0.39) + 2);
      const ky = Math.round(8.2 * 0.92) + dy;
      const kz = CZ + dz;
      if (dy === 1 && dz === 0) continue;
      if (ky < GY && kz >= 0 && kz < GZ) {
        g.set(kx, ky, kz, rgbVar(tinBright, kx, ky, kz, 9, 97), 'iron');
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
  const g = buildMessPotGrid();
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
  name: '行旅铁皮焖锅',
  nameEn: 'Plain Tin Camp Mess Pot',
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
