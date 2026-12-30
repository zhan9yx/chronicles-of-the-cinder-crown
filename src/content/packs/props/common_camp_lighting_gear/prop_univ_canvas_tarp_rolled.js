// Rolled Canvas Tarp (prop_univ_canvas_tarp_rolled)
// Rolled heavy canvas shelter tarp with spiral end folds bound by three leather cinch straps and top carry handle.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_canvas_tarp_rolled';
export const VOXEL_SIZE = 0.0125;

const VS = VOXEL_SIZE;
const GX = 68;
const GY = 20;
const GZ = 22;
const CY = 8;
const CZ = 11;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'camp_gear', 'shelter']),
    mounts: Object.freeze(['surface', 'floor', 'back']),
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

function h3(x, y, z, seed = 61) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 67) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.92)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.82)));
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
        let pickKey = 'fabric';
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
              const key = src.materialKeys[slot - 1] || 'fabric';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'fur' ? 2 : 0);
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

function buildTarpRollGrid() {
  const g = grid(GX, GY, GZ, VS);

  const canvasLight = 0xbfb393;
  const canvasMid = 0xa39776;
  const canvasDark = 0x786e54;
  const canvasSeam = 0x5c543f;
  const leatherBase = 0x6e4324;
  const leatherWarm = 0x8a5630;
  const leatherDark = 0x452813;

  // 1. Tightly rolled heavy canvas shelter tarp cylinder (x=2..65, r ~ 7.5) with spiral end folds.
  for (let x = 2; x <= 65; x += 1) {
    const isEnd = x <= 3 || x >= 64;
    const rxBase = isEnd ? 7.3 : 7.6 + Math.sin(x * 0.25) * 0.18;
    for (let y = 0; y <= 16; y += 1) {
      for (let z = 0; z < GZ; z += 1) {
        const dy = y - CY;
        const dz = z - CZ;
        const d = Math.hypot(dy, dz);
        if (d > rxBase) continue;
        // Slight hollow spiral end indentation at very center of ends
        if (isEnd && d < 1.3 && (x === 2 || x === 65)) continue;
        let col = (x + y + z) % 2 === 0 ? canvasMid : canvasLight;
        if (isEnd) {
          const ang = Math.atan2(dz, dy);
          const spiral = ((d * 0.95 + (ang + Math.PI) / (Math.PI * 2)) % 1.0);
          col = spiral < 0.24 ? canvasSeam : (spiral < 0.55 ? canvasDark : canvasLight);
        } else if (y <= 1) {
          col = canvasDark;
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 11, 71), 'fabric');
      }
    }
  }

  // 2. Three raised buckled leather cinch straps binding the rolled tarp at x=13..15, 33..35, 52..54.
  for (const sx of [13, 33, 52]) {
    for (let x = sx; x <= sx + 2; x += 1) {
      for (let a = 0; a < 48; a += 1) {
        const ang = (a / 48) * Math.PI * 2;
        const py = Math.max(0, Math.min(GY - 1, Math.round(CY + Math.cos(ang) * 8.1)));
        const pz = Math.max(0, Math.min(GZ - 1, Math.round(CZ + Math.sin(ang) * 8.1)));
        const col = (x === sx || x === sx + 2) ? leatherDark : leatherBase;
        g.set(x, py, pz, rgbVar(col, x, py, pz, 10, 79), 'fur');
      }
    }
    // Raised leather keeper buckle on +Z front face of each strap
    for (let y = CY - 2; y <= CY + 2; y += 1) {
      const pz = Math.min(GZ - 1, CZ + 9);
      g.set(sx + 1, y, pz, rgbVar(leatherWarm, sx + 1, y, pz, 9, 83), 'fur');
    }
  }

  // 3. Connecting leather carry handle strap arching cleanly along the top between outer straps (x=14..53).
  for (let x = 14; x <= 53; x += 1) {
    const t = (x - 14) / 39;
    const arch = Math.sin(t * Math.PI) * 3.1;
    const py = Math.min(GY - 1, Math.round(CY + 8.1 + arch));
    for (let dz = -1; dz <= 1; dz += 1) {
      const pz = CZ + dz;
      const col = dz === 0 ? leatherWarm : leatherBase;
      g.set(x, py, pz, rgbVar(col, x, py, pz, 10, 89), 'fur');
      if (x === 14 || x === 53) {
        g.set(x, py - 1, pz, rgbVar(leatherDark, x, py - 1, pz, 9, 97), 'fur');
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
  const g = buildTarpRollGrid();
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
  name: '卷收粗帆布天幕',
  nameEn: 'Rolled Canvas Tarp',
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
