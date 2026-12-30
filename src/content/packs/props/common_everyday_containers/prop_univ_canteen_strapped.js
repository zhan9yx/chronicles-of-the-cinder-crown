// Strapped Travel Canteen (prop_univ_canteen_strapped)
// Rule #9 dry-shell hollow flattened-drum iron flask container (0 static liquid voxels).
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_canteen_strapped';
export const VOXEL_SIZE = 0.008;
export const defaultRecipe = 'well_water';

const VS = VOXEL_SIZE;
const GX = 34;
const GY = 34;
const GZ = 28;
const CX = 17;
const CY = 13;
const CZ = 14;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'flask',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 900,
    rim_y: +(27 * VS).toFixed(4),
    min: Object.freeze([-0.088, 0.024, -0.048]),
    max: Object.freeze([0.088, +(23 * VS).toFixed(4), 0.048]),
    defaultRecipe,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'travel_water_gear']),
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

function h3(x, y, z, seed = 23) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 31) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + n));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 1.05)));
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
              const hex = c & 0xffffff;
              if (!hex) continue;
              const key = src.materialKeys[c >>> 24] || 'iron';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'timber' ? 2 : 0) + (key === 'fur' ? 1 : 0);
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

function buildCanteenGrid() {
  const g = grid(GX, GY, GZ, VS);

  const ironBody = 0x5c646d;
  const ironDark = 0x3b4148;
  const ironLight = 0x7b858f;
  const ironRim = 0x4b525a;
  const leatherDark = 0x52311b;
  const leatherMid = 0x784828;
  const leatherLight = 0x945c36;
  const woodMid = 0x9e7144;
  const woodDark = 0x6e4b2a;

  // 1. Hollow flattened-drum iron canteen body (lenticular circular profile, gy = 1..24).
  const R_OUT = 11.6;
  const R_IN = 9.4;
  for (let y = 1; y <= 24; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dy = y - CY;
        const dz = z - CZ;
        const r = Math.hypot(dx, dy);
        if (r > R_OUT) continue;

        // Convex drum thickness: thicker in center, beveling toward the rolled seam rim.
        const edgeRatio = r / R_OUT;
        const halfZ = 3.6 + 3.2 * Math.sqrt(Math.max(0, 1 - edgeRatio * edgeRatio * 0.72));
        if (Math.abs(dz) > halfZ) continue;

        const halfZIn = Math.max(0, halfZ - 1.9);
        if (r < R_IN && Math.abs(dz) < halfZIn) {
          continue; // True empty hollow interior cavity (0 static liquid voxels)
        }

        const isRim = r >= R_OUT - 1.1;
        const isRing = Math.abs(r - 6.8) < 0.55 || Math.abs(r - 3.6) < 0.5;
        let col = ironBody;
        if (isRim) col = ironRim;
        else if (isRing && Math.abs(dz) >= halfZ - 0.9) col = ironLight;
        else if (Math.abs(dz) < 1.2 && r >= R_OUT - 1.5) col = ironDark;
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 13), 'iron');
      }
    }
  }

  // Grounded flat base saddle cradle (gy = 0..1) so canteen stands firmly with minY === 0.
  for (let z = CZ - 5; z <= CZ + 5; z += 1) {
    for (let x = CX - 6; x <= CX + 6; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      if (Math.hypot(dx / 6.2, dz / 5.0) > 1.0) continue;
      g.set(x, 0, z, rgbVar(ironDark, x, 0, z, 8, 17), 'iron');
      if (Math.abs(dx) <= 5 && Math.abs(dz) <= 4) {
        g.set(x, 1, z, rgbVar(ironRim, x, 1, z, 9, 19), 'iron');
      }
    }
  }

  // 2. Crossed riveted leather harness straps (fur) wrapping vertical + horizontal axes.
  for (let y = 0; y <= 25; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dy = y - CY;
        const dz = z - CZ;
        const r = Math.hypot(dx, dy);
        if (r > R_OUT + 1.05 || r < R_OUT - 9.2) continue;

        const edgeRatio = Math.min(1, r / R_OUT);
        const halfZ = 3.6 + 3.2 * Math.sqrt(Math.max(0, 1 - edgeRatio * edgeRatio * 0.72));
        const onVerticalStrap = Math.abs(dx) <= 1.5 && Math.abs(dz) <= halfZ + 0.9 && (Math.abs(dz) >= halfZ - 0.1 || r >= R_OUT - 0.2);
        const onHorizStrap = Math.abs(dy) <= 1.5 && Math.abs(dz) <= halfZ + 0.9 && (Math.abs(dz) >= halfZ - 0.1 || r >= R_OUT - 0.2);

        if (onVerticalStrap || onHorizStrap) {
          const isEdge = (onVerticalStrap && Math.abs(dx) >= 1.2) || (onHorizStrap && Math.abs(dy) >= 1.2);
          const col = isEdge ? leatherDark : ((onVerticalStrap && onHorizStrap) ? leatherLight : leatherMid);
          g.set(x, y, z, rgbVar(col, x, y, z, 11, 29), 'fur');
        }
      }
    }
  }

  // Front iron buckle at strap intersection (+Z and -Z).
  for (const side of [-1, 1]) {
    const bz = CZ + side * 8;
    for (let y = CY - 2; y <= CY + 2; y += 1) {
      for (let x = CX - 2; x <= CX + 2; x += 1) {
        const isFrame = Math.abs(x - CX) === 2 || Math.abs(y - CY) === 2;
        if (!isFrame && x !== CX) continue;
        if (bz >= 0 && bz < GZ) {
          g.set(x, y, bz, rgbVar(ironLight, x, y, bz, 10, 37), 'iron');
        }
      }
    }
  }

  // Side iron strap D-ring loops.
  for (const side of [-1, 1]) {
    for (let y = CY - 2; y <= CY + 2; y += 1) {
      const rx = CX + side * 13;
      g.set(rx, y, CZ - 1, rgbVar(ironLight, rx, y, CZ - 1, 9, 41), 'iron');
      g.set(rx, y, CZ + 1, rgbVar(ironLight, rx, y, CZ + 1, 9, 43), 'iron');
    }
    g.set(CX + side * 14, CY, CZ, rgbVar(ironRim, CX + side * 14, CY, CZ, 9, 47), 'iron');
  }

  // 3. Stepped iron pouring neck (gy = 24..27) and turned wood stopper plug (timber, gy = 27..31).
  for (let y = 24; y <= 27; y += 1) {
    const r = y === 27 ? 3.2 : 2.7;
    for (let z = CZ - 4; z <= CZ + 4; z += 1) {
      for (let x = CX - 4; x <= CX + 4; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d > r || (y <= 26 && d < 1.2)) continue;
        g.set(x, y, z, rgbVar(y === 27 ? ironLight : ironDark, x, y, z, 10, 53), 'iron');
      }
    }
  }
  for (let y = 27; y <= 31; y += 1) {
    const r = y >= 30 ? 2.1 : 1.7 + (y - 27) * 0.14;
    for (let z = CZ - 3; z <= CZ + 3; z += 1) {
      for (let x = CX - 3; x <= CX + 3; x += 1) {
        if (Math.hypot(x - CX, z - CZ) > r) continue;
        g.set(x, y, z, rgbVar(y === 31 ? 0xb48454 : (y === 27 ? woodDark : woodMid), x, y, z, 12, 59), 'timber');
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
  const g = buildCanteenGrid();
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
  subKind: 'travel_water_gear',
  name: '绑带扁形行军壶',
  nameEn: 'Strapped Travel Canteen',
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
