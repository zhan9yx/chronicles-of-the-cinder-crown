// Traveller Cloth Bindle (prop_univ_bindle_cloth_stick)
// Checkered cloth bundle knotted in four rabbit-ear corners around a gnarled wooden shoulder stick.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_bindle_cloth_stick';
export const VOXEL_SIZE = 0.0125;

const VS = VOXEL_SIZE;
const GX = 70;
const GY = 24;
const GZ = 26;
const CZ = 13;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'camp_gear', 'travel']),
    mounts: Object.freeze(['surface', 'hand_r', 'back']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'camp_gear',
  standardId: 'prop.small',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
});

function h3(x, y, z, seed = 17) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 23) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.8)));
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
              const slot = c >>> 24;
              if (slot === 0) continue;
              const hex = c & 0xffffff;
              const key = src.materialKeys[slot - 1] || 'timber';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'fabric' ? 1 : 0);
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

function buildBindleGrid() {
  const g = grid(GX, GY, GZ, VS);

  const woodLight = 0x9e7144;
  const woodMid = 0x7a532d;
  const woodDark = 0x54371c;
  const clothRed = 0xb54b3e;
  const clothCream = 0xdfd3bc;
  const clothDark = 0x8a3329;
  const clothPatch = 0x5d7282;

  // 1. Plump checkered/patched cloth bundle resting on y=0..16, centered at x=25, z=13.
  const bx = 25;
  const by = 7.2;
  for (let y = 0; y <= 16; y += 1) {
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 12; x <= 38; x += 1) {
        const dx = (x - bx) / 11.2;
        const dy = (y - by) / 8.2;
        const dz = (z - CZ) / 9.4;
        const d = Math.hypot(dx, dy, dz);
        const crease = Math.sin(x * 0.45 + y * 0.55) * 0.05;
        if (d > 1.0 + crease) continue;

        const checker = ((Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) % 2 === 0);
        let col = checker ? clothRed : clothCream;
        if (y <= 1) col = clothDark;
        // Contrasting indigo-slate sewn patch on one side
        if (x >= 28 && x <= 33 && y >= 5 && y <= 10 && z >= CZ + 5) {
          col = clothPatch;
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 12, 31), 'fabric');
      }
    }
  }

  // 2. Gnarled slightly curved wooden shoulder stick passing cleanly through the top gather (x=1..68).
  for (let x = 1; x <= 68; x += 1) {
    const t = x / 68;
    const cy = Math.round(16.5 - Math.sin(t * Math.PI) * 1.1 + Math.sin(t * Math.PI * 2.2) * 0.65);
    const cz = Math.round(CZ + Math.sin(t * Math.PI * 1.8) * 0.9);
    const rad = x < 8 ? 1.8 : 1.45 + (h3(x, 0, 0, 71) > 0.85 ? 0.35 : 0);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dy, dz) > rad) continue;
        const py = cy + dy;
        const pz = cz + dz;
        if (py < 0 || py >= GY || pz < 0 || pz >= GZ) continue;
        const col = dy > 0 ? woodLight : (dy < -1 ? woodDark : woodMid);
        g.set(x, py, pz, rgbVar(col, x, py, pz, 12, 41), 'timber');
      }
    }
  }

  // 3. Gathered cloth knot collar hugging the stick around x=22..28, y=15..19.
  for (let y = 14; y <= 19; y += 1) {
    for (let z = CZ - 4; z <= CZ + 4; z += 1) {
      for (let x = 21; x <= 29; x += 1) {
        const d = Math.hypot((x - bx) / 3.8, (y - 16.5) / 2.6, (z - CZ) / 3.8);
        if (d > 1.0) continue;
        const col = (x + y + z) % 2 === 0 ? clothRed : clothCream;
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 53), 'fabric');
      }
    }
  }

  // 4. Four knotted rabbit-ear cloth corners fanning up and out around the stick tie (y=18..22).
  for (const [sx, sz, hTip] of [[-1, -1, 22], [-1, 1, 21], [1, -1, 21], [1, 1, 22]]) {
    for (let i = 0; i <= 4; i += 1) {
      const px = bx + sx * (1 + i);
      const pz = CZ + sz * (1 + Math.round(i * 0.7));
      const py = Math.min(hTip, 18 + i);
      if (px < 0 || px >= GX || py < 0 || py >= GY || pz < 0 || pz >= GZ) continue;
      const col = i % 2 === 0 ? clothCream : clothRed;
      g.set(px, py, pz, rgbVar(col, px, py, pz, 10, 61), 'fabric');
      if (py - 1 >= 0) {
        g.set(px, py - 1, pz, rgbVar(clothDark, px, py - 1, pz, 10, 67), 'fabric');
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
  const g = buildBindleGrid();
  const target = isLod1 ? downsample2x(g) : g;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(target);
  if (typeof ctx?.inspectGrid === 'function' && ctx !== opts) ctx.inspectGrid(target);
  const finishCtx = isLod1 ? { ...merged, lodLevel: 0, lod: 0 } : merged;
  const handle = finish(id || ITEM_ID, target, finishCtx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.grid = target;
  handle.groundOffsetY = 0;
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
  subKind: 'camp_gear',
  standardId: 'prop.small',
  name: '挑担花布行囊棒',
  nameEn: 'Traveller Cloth Bindle',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
  dispose: (v) => v?.dispose?.(),
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
