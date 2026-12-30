// Unglazed Clay Mug (prop_univ_clay_mug_unglazed)
// Rule #9 dry-shell open-top terracotta earthenware mug (0 static liquid voxels).
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_mug_unglazed';
export const VOXEL_SIZE = 0.00625;
export const defaultRecipe = 'well_water';

const VS = VOXEL_SIZE;
const GX = 32;
const GY = 26;
const GZ = 28;
const CX = 14;
const CZ = 14;

// Mug outer height = 20 voxels * 0.00625m = 0.125m (within 0.115m..0.135m).
// Outer rim diameter = 16 voxels * 0.00625m = 0.100m (within 0.090m..0.105m).
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'cylinder',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 360,
    rim_y: +(20 * VS).toFixed(4),
    min: Object.freeze([-0.0375, +(3 * VS).toFixed(4), -0.0375]),
    max: Object.freeze([0.0375, +(20 * VS).toFixed(4), 0.0375]),
    defaultRecipe,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'clay_tableware']),
    mounts: Object.freeze(['hand_r', 'surface', 'belt']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
  fluidContainers,
});

function h3(x, y, z, seed = 109) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 113) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.85)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.72)));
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
        let pickKey = 'tile';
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
              const hex = c & 0xffffff;
              if (!hex) continue;
              const key = src.materialKeys[c >>> 24] || 'tile';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'soil' ? 1 : 0);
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

function buildMugGrid() {
  const g = grid(GX, GY, GZ, VS);

  const clayMid = 0xb56d49;
  const clayWarm = 0xc97f57;
  const clayRim = 0x995638;
  const clayInner = 0x7c452d;
  const soilBase = 0x5c402c;
  const soilSpeck = 0x453020;

  // 1. Open-top wheel-thrown unglazed clay mug body (gy = 0..19 -> height 0.125m).
  for (let y = 0; y <= 19; y += 1) {
    // Subtle artisanal belly swell around y = 6..12; rim radius = 8.0 (diameter ~0.10m).
    let rOut = 7.4;
    if (y === 0) rOut = 6.9;
    else if (y === 1) rOut = 7.2;
    else if (y <= 10) rOut = 7.4 + Math.sin((y / 10) * Math.PI * 0.5) * 0.8;
    else if (y <= 18) rOut = 8.2 - ((y - 10) / 8) * 0.4;
    else rOut = 8.0;

    const rIn = y <= 2 ? 0 : (y >= 18 ? 6.2 : 5.95);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        if (y >= 3 && r < rIn) continue; // Deep dry open cavity (0 static liquid voxels)

        const x = CX + dx;
        const z = CZ + dz;
        const isFootStain = y <= 2 && r >= rOut - 1.5;
        const isSootSpeck = y <= 5 && h3(x, y, z, 127) > 0.78;
        if (isFootStain || isSootSpeck) {
          g.set(x, y, z, rgbVar(h3(x, y, z, 131) > 0.5 ? soilBase : soilSpeck, x, y, z, 12, 137), 'soil');
          continue;
        }

        const isInner = y >= 3 && r <= rIn + 0.9;
        const isRim = y >= 18;
        const wheelRib = y % 3 === 0;
        let col = clayMid;
        if (isInner) col = clayInner;
        else if (isRim) col = clayRim;
        else if (wheelRib) col = clayWarm;
        g.set(x, y, z, rgbVar(col, x, y, z, 13, 139), 'tile');
      }
    }
  }

  // 2. Sturdy pinched C-shaped clay ear handle (+X side, gy = 5..16).
  for (let i = 0; i <= 36; i += 1) {
    const t = i / 36;
    const ang = -Math.PI * 0.48 + t * Math.PI * 0.96;
    const hx = CX + 7.2 + Math.cos(ang) * 5.8;
    const hy = 10.6 + Math.sin(ang) * 5.4;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const x = Math.round(hx);
        const y = Math.round(hy + dy * 0.8);
        const z = CZ + dz;
        if (x < 0 || x >= GX || y < 1 || y >= GY || z < 0 || z >= GZ) continue;
        if (Math.hypot(dy, dz) > 1.3) continue;
        const isRidge = dz === 0 && dy >= 0;
        g.set(x, y, z, rgbVar(isRidge ? clayWarm : clayRim, x, y, z, 12, 149), 'tile');
      }
    }
  }
  // Anchor handle firmly into outer wall at top & bottom joints.
  for (const jy of [5, 6, 15, 16]) {
    for (let dx = 6; dx <= 8; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        g.set(CX + dx, jy, CZ + dz, rgbVar(clayMid, CX + dx, jy, CZ + dz, 11, 151), 'tile');
      }
    }
  }

  // Subtle dried soil dust ring on the very outer bottom rim (gy = 0).
  for (let z = CZ - 8; z <= CZ + 8; z += 1) {
    for (let x = CX - 8; x <= CX + 8; x += 1) {
      const r = Math.hypot(x - CX, z - CZ);
      if (r >= 5.6 && r <= 6.8 && h3(x, 0, z, 157) > 0.35) {
        g.set(x, 0, z, rgbVar(soilBase, x, 0, z, 11, 163), 'soil');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(id = ITEM_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ITEM_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = buildMugGrid();
  const target = isLod1 ? downsample2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;
  const handle = finish(id || ITEM_ID, target, finishCtx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe,
    fluidContainers,
  });
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.dryShell = true;
  handle.dryShellOnly = true;
  handle.initialVolumeLiters = 0;
  handle.defaultRecipe = defaultRecipe;
  handle.fluidContainers = fluidContainers;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_everyday_containers',
  category: 'prop',
  subKind: 'clay_tableware',
  name: '素烧无釉陶杯',
  nameEn: 'Unglazed Clay Mug',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe,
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
