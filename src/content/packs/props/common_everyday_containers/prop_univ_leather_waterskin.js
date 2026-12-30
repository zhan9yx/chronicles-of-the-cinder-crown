// Stitched Leather Waterskin (prop_univ_leather_waterskin)
// Rule #9 dry-shell hollow pouch container (0 static liquid voxels).
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_leather_waterskin';
export const VOXEL_SIZE = 0.008;
export const defaultRecipe = 'well_water';

const VS = VOXEL_SIZE;
const GX = 32;
const GY = 34;
const GZ = 28;
const CX = 16;
const CZ = 14;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'pouch',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 1200,
    rim_y: +(28 * VS).toFixed(4),
    min: Object.freeze([-0.08, 0.016, -0.056]),
    max: Object.freeze([0.08, +(26 * VS).toFixed(4), 0.056]),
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

function h3(x, y, z, seed = 11) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 17) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.88)));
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
        let pickKey = 'fur';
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
              const key = src.materialKeys[c >>> 24] || 'fur';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'timber' ? 2 : 0) + (key === 'fabric' ? 1 : 0);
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

function pouchHalfExtents(y) {
  if (y < 0 || y > 24) return null;
  const t = y / 24;
  // Teardrop pear silhouette: wide plump belly near t=0.35, tapered shoulder toward neck.
  const profileX = Math.sin(Math.pow(t, 0.72) * Math.PI);
  const rx = 3.2 + 7.8 * profileX + (y <= 1 ? 1.8 : 0);
  const rz = 2.4 + 4.8 * profileX + (y <= 1 ? 1.0 : 0);
  return { rx, rz };
}

function buildWaterskinGrid() {
  const g = grid(GX, GY, GZ, VS);

  const leatherBase = 0x8b5a34;
  const leatherDark = 0x5c381f;
  const leatherWarm = 0xa86f42;
  const leatherSeam = 0x6b4125;
  const cordLight = 0xcbb793;
  const cordMid = 0xa8926d;
  const woodMid = 0x9c7144;
  const woodDark = 0x684828;

  // 1. Hollow teardrop leather pouch (gy = 0..24) with thick 2-voxel wall.
  for (let y = 0; y <= 24; y += 1) {
    const ext = pouchHalfExtents(y);
    if (!ext) continue;
    const { rx, rz } = ext;
    const isFloor = y <= 1;
    const isTopClose = y >= 23;
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;

        const dIn = Math.hypot(dx / Math.max(0.5, rx - 2.1), dz / Math.max(0.5, rz - 1.9));
        if (!isFloor && !isTopClose && dIn < 1.0) {
          continue; // True empty hollow interior cavity (0 static water voxels)
        }

        const crease = Math.sin(y * 0.65 + dx * 0.35) * 0.5 + 0.5;
        let col = crease > 0.62 ? leatherWarm : (crease < 0.25 ? leatherDark : leatherBase);
        if (d > 0.88 && Math.abs(dz) <= 1.2) {
          col = leatherSeam;
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 14, 19), 'fur');
      }
    }
  }

  // 2. Welted outer side seams & cross-stitching (fabric) + bottom leather strap loops (fur).
  for (let y = 2; y <= 22; y += 1) {
    const ext = pouchHalfExtents(y);
    if (!ext) continue;
    for (const side of [-1, 1]) {
      const sx = Math.round(CX + side * (ext.rx + 0.4));
      if (sx < 1 || sx >= GX - 1) continue;
      g.set(sx, y, CZ, rgbVar(leatherSeam, sx, y, CZ, 12, 23), 'fur');
      if (y % 2 === 0) {
        g.set(sx, y, CZ - 1, rgbVar(cordLight, sx, y, CZ - 1, 10, 29), 'fabric');
        g.set(sx, y, CZ + 1, rgbVar(cordLight, sx, y, CZ + 1, 10, 31), 'fabric');
      }
    }
  }

  // Stitched belt-loop tabs flanking the lower base for stability & visual detail.
  for (const side of [-1, 1]) {
    for (let y = 0; y <= 4; y += 1) {
      const lx = CX + side * (y <= 1 ? 10 : 11);
      g.set(lx, y, CZ, rgbVar(leatherDark, lx, y, CZ, 10, 37), 'fur');
      g.set(lx, y, CZ - 1, rgbVar(leatherSeam, lx, y, CZ - 1, 10, 41), 'fur');
      g.set(lx, y, CZ + 1, rgbVar(leatherSeam, lx, y, CZ + 1, 10, 43), 'fur');
    }
  }

  // 3. Turned wooden neck collar & tapered stopper plug (timber, gy = 23..31).
  for (let y = 23; y <= 27; y += 1) {
    const r = y === 27 ? 3.5 : 3.0;
    for (let z = CZ - 4; z <= CZ + 4; z += 1) {
      for (let x = CX - 4; x <= CX + 4; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d > r || (y <= 25 && d < 1.2)) continue;
        const col = y === 27 ? woodMid : woodDark;
        g.set(x, y, z, rgbVar(col, x, y, z, 12, 47), 'timber');
      }
    }
  }
  for (let y = 27; y <= 31; y += 1) {
    const r = y >= 30 ? 2.1 : 1.7 + (y - 27) * 0.16;
    for (let z = CZ - 3; z <= CZ + 3; z += 1) {
      for (let x = CX - 3; x <= CX + 3; x += 1) {
        if (Math.hypot(x - CX, z - CZ) > r) continue;
        g.set(x, y, z, rgbVar(y === 31 ? 0xb58654 : woodMid, x, y, z, 13, 53), 'timber');
      }
    }
  }

  // 4. Braided hemp cord wrapping the neck & sweeping down both sides as a carry strap.
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const x = Math.round(CX + Math.cos(ang) * 3.4);
    const z = Math.round(CZ + Math.sin(ang) * 3.4);
    g.set(x, 24, z, rgbVar(cordLight, x, 24, z, 12, 59), 'fabric');
    g.set(x, 25, z, rgbVar(cordMid, x, 25, z, 12, 61), 'fabric');
  }
  // Draped side carry cord connecting neck collar down to side base tabs.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 20; i += 1) {
      const t = i / 20;
      const y = Math.round(24 * (1 - t) + 4 * t);
      const ext = pouchHalfExtents(Math.max(4, Math.min(22, y)));
      const x = Math.round(CX + side * (ext.rx + 1.0 + Math.sin(t * Math.PI) * 1.4));
      const z = Math.round(CZ + Math.sin(t * Math.PI) * 2.5 * side);
      if (x >= 0 && x < GX && y >= 0 && y < GY && z >= 0 && z < GZ) {
        g.set(x, y, z, rgbVar(i % 2 === 0 ? cordLight : cordMid, x, y, z, 10, 67), 'fabric');
      }
    }
  }

  // Small brass-toned wooden toggle bead on front face cord.
  g.set(CX, 24, CZ + 4, rgbVar(woodMid, CX, 24, CZ + 4, 9, 71), 'timber');
  g.set(CX - 1, 24, CZ + 4, rgbVar(cordLight, CX - 1, 24, CZ + 4, 9, 73), 'fabric');
  g.set(CX + 1, 24, CZ + 4, rgbVar(cordLight, CX + 1, 24, CZ + 4, 9, 79), 'fabric');

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(id = ITEM_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ITEM_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = buildWaterskinGrid();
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
  name: '缝边皮革水袋',
  nameEn: 'Stitched Leather Waterskin',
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
