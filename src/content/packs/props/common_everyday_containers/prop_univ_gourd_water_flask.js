// Dried Gourd Water Flask (prop_univ_gourd_water_flask)
// Rule #9 dry-shell hollow double-bulb calabash container (0 static liquid voxels).
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_gourd_water_flask';
export const VOXEL_SIZE = 0.008;
export const defaultRecipe = 'well_water';

const VS = VOXEL_SIZE;
const GX = 30;
const GY = 36;
const GZ = 30;
const CX = 15;
const CZ = 15;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'gourd',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacity_ml: 850,
    rim_y: +(30 * VS).toFixed(4),
    min: Object.freeze([-0.068, 0.016, -0.068]),
    max: Object.freeze([0.068, +(28 * VS).toFixed(4), 0.068]),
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

function h3(x, y, z, seed = 41) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 43) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.7)));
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
        let pickKey = 'timber';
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
              const key = src.materialKeys[c >>> 24] || 'timber';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'endgrain' ? 2 : 0) + (key === 'fabric' ? 1 : 0);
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

function gourdRadiusAt(y) {
  if (y < 0 || y > 30) return 0;
  // Lower bulb (y = 0..17)
  if (y <= 17) {
    if (y === 0) return 6.0;
    const t = (y - 8.2) / 9.2;
    return Math.max(4.4, 9.6 * Math.sqrt(Math.max(0.18, 1 - t * t * 0.85)));
  }
  // Cinched waist (y = 18..19)
  if (y <= 19) return 4.3 + (y === 19 ? 0.5 : 0);
  // Upper bulb (y = 20..28)
  if (y <= 28) {
    const t = (y - 23.8) / 5.4;
    return Math.max(2.9, 6.2 * Math.sqrt(Math.max(0.22, 1 - t * t * 0.82)));
  }
  // Short tapered neck (y = 29..30)
  return y === 29 ? 3.2 : 3.4;
}

function buildGourdGrid() {
  const g = grid(GX, GY, GZ, VS);

  const gourdGold = 0xc59348;
  const gourdAmber = 0xa97432;
  const gourdDark = 0x7b5122;
  const gourdSpeck = 0x8f5f28;
  const corkLight = 0xc29e70;
  const corkDark = 0x8f6b44;
  const cordCrimson = 0x99362e;
  const cordCream = 0xd2c09e;

  // 1. Hollow double-bulb dried gourd shell (gy = 0..30).
  for (let y = 0; y <= 30; y += 1) {
    const rOut = gourdRadiusAt(y);
    const isFloor = y <= 1;
    const isNeck = y >= 29;
    const rIn = isFloor ? 0 : Math.max(1.2, rOut - 1.85);
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        if (!isFloor && !isNeck && r < rIn) continue; // True empty hollow interior cavity
        if (isNeck && r < 1.5) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);
        const rib = Math.sin(ang * 10) * 0.5 + 0.5;
        const speck = h3(x, y, z, 53);
        let col = gourdGold;
        if (y <= 2 || y >= 29) col = gourdDark;
        else if (speck > 0.86) col = gourdSpeck;
        else if (rib < 0.25) col = gourdAmber;
        g.set(x, y, z, rgbVar(col, x, y, z, 14, 61), 'timber');
      }
    }
  }

  // 2. Natural cork / end-grain wood stopper (endgrain, gy = 29..34).
  for (let y = 29; y <= 34; y += 1) {
    const r = y >= 33 ? 2.5 : (y === 29 ? 1.8 : 2.1 + (y - 30) * 0.14);
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRing = y === 34 && Math.abs(d - 1.3) < 0.5;
        const col = isRing ? corkDark : (y >= 33 ? corkLight : corkDark);
        g.set(x, y, z, rgbVar(col, x, y, z, 13, 67), 'endgrain');
      }
    }
  }

  // 3. Woven waist cord sling (fabric) wrapped tightly around y = 17..20 with side hanging knot.
  for (let y = 17; y <= 20; y += 1) {
    const rBand = gourdRadiusAt(y) + 0.9;
    const span = Math.ceil(rBand) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < rBand - 0.95 || d > rBand + 0.35) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const pat = ((Math.round((Math.atan2(dz, dx) + Math.PI) * 5) + y) % 2) === 0;
        const col = (y === 18 || y === 19) ? (pat ? cordCrimson : cordCream) : cordCrimson;
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 71), 'fabric');
      }
    }
  }

  // Knotted hanging tassel cords draping on +X side of the waist.
  for (let i = 0; i <= 9; i += 1) {
    const y = 17 - i;
    const x = CX + Math.min(12, Math.round(5.8 + i * 0.45));
    const z1 = CZ - 1;
    const z2 = CZ + 1;
    if (y >= 4) {
      g.set(x, y, z1, rgbVar(i >= 7 ? cordCream : cordCrimson, x, y, z1, 10, 73), 'fabric');
      g.set(x, y, z2, rgbVar(i >= 7 ? cordCrimson : cordCream, x, y, z2, 10, 79), 'fabric');
    }
  }

  // Small woven base strap loop around the waist front bow.
  for (let dx = -2; dx <= 2; dx += 1) {
    g.set(CX + dx, 18, CZ + 6, rgbVar(dx === 0 ? cordCream : cordCrimson, CX + dx, 18, CZ + 6, 10, 83), 'fabric');
  }
  g.set(CX - 1, 17, CZ + 6, rgbVar(cordCrimson, CX - 1, 17, CZ + 6, 10, 89), 'fabric');
  g.set(CX + 1, 17, CZ + 6, rgbVar(cordCrimson, CX + 1, 17, CZ + 6, 10, 97), 'fabric');

  g.pruneFloatingVoxels?.();
  return g;
}

export function build(id = ITEM_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ITEM_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = buildGourdGrid();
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
  name: '干葫芦塞水瓶',
  nameEn: 'Dried Gourd Water Flask',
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
