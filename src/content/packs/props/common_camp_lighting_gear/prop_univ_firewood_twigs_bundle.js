// Tied Kindling Twigs Bundle (prop_univ_firewood_twigs_bundle)
// Rustic bundle of 11 crooked dry kindling sticks and forked twigs cinched by two knotted hemp fabric cords.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_firewood_twigs_bundle';
export const VOXEL_SIZE = 0.0125;

const VS = VOXEL_SIZE;
const GX = 50;
const GY = 20;
const GZ = 24;
const CX = 25;
const CZ = 12;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'camp_gear', 'kindling']),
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

function h3(x, y, z, seed = 41) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 43) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.9)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.78)));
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
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'fabric' ? 2 : 0);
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

function buildTwigsBundleGrid() {
  const g = grid(GX, GY, GZ, VS);

  const barkDark = 0x5c422a;
  const barkMid = 0x7d5a38;
  const barkPale = 0x9c764e;
  const cordLight = 0xcbb793;
  const cordDark = 0x96805c;

  // 1. Eleven staggered crooked dry kindling sticks & forked twigs lying along X axis.
  const sticks = [
    { x0: 2, x1: 47, y: 1, z: 9, r: 1.5, curve: 0.8, col: barkDark },
    { x0: 4, x1: 45, y: 1, z: 14, r: 1.4, curve: -0.9, col: barkMid },
    { x0: 1, x1: 48, y: 2, z: 12, r: 1.6, curve: 0.5, col: barkPale },
    { x0: 5, x1: 44, y: 5, z: 7, r: 1.35, curve: -1.1, col: barkMid },
    { x0: 3, x1: 46, y: 5, z: 11, r: 1.55, curve: 0.7, col: barkDark },
    { x0: 6, x1: 48, y: 5, z: 16, r: 1.4, curve: 1.0, col: barkPale },
    { x0: 2, x1: 43, y: 8, z: 9, r: 1.45, curve: 0.9, col: barkMid },
    { x0: 5, x1: 47, y: 8, z: 14, r: 1.5, curve: -0.8, col: barkDark },
    { x0: 7, x1: 44, y: 11, z: 11, r: 1.35, curve: -0.6, col: barkPale },
    { x0: 4, x1: 46, y: 11, z: 14, r: 1.3, curve: 0.8, col: barkMid },
    { x0: 8, x1: 42, y: 14, z: 12, r: 1.4, curve: 0.6, col: barkDark },
  ];

  for (let si = 0; si < sticks.length; si += 1) {
    const s = sticks[si];
    const len = s.x1 - s.x0;
    for (let x = s.x0; x <= s.x1; x += 1) {
      const t = (x - s.x0) / len;
      const spread = Math.abs(t - 0.5) * 2.0; // Flared ends, pinched waist
      const cz = Math.round(s.z + Math.sin(t * Math.PI * 2 + si) * s.curve * spread);
      const cy = Math.round(s.y + (spread > 0.6 ? (s.y > 7 ? 1 : 0) : 0));
      const rInt = Math.ceil(s.r);
      for (let dy = -rInt; dy <= rInt; dy += 1) {
        for (let dz = -rInt; dz <= rInt; dz += 1) {
          if (Math.hypot(dy, dz) > s.r) continue;
          const py = Math.max(0, Math.min(GY - 1, cy + dy));
          const pz = Math.max(0, Math.min(GZ - 1, cz + dz));
          const isCutEnd = x === s.x0 || x === s.x1;
          const col = isCutEnd ? barkPale : s.col;
          g.set(x, py, pz, rgbVar(col, x, py, pz, 13, 53 + si), 'timber');
        }
      }
      // Small forked side twig near the flared ends on every 3rd stick
      if (si % 3 === 0 && (x === s.x0 + 6 || x === s.x1 - 7)) {
        for (let f = 1; f <= 3; f += 1) {
          const fx = Math.min(GX - 1, Math.max(0, x + (x < CX ? -f : f)));
          const fy = Math.min(GY - 1, cy + f);
          const fz = Math.min(GZ - 1, Math.max(0, cz + (si % 2 === 0 ? 1 : -1)));
          g.set(fx, fy, fz, rgbVar(barkDark, fx, fy, fz, 11, 71), 'timber');
        }
      }
    }
  }

  // 2. Twin knotted hemp fabric binding cords cinching the bundle firmly at x=16..18 and x=32..34.
  for (const xBase of [16, 32]) {
    for (let x = xBase; x <= xBase + 2; x += 1) {
      for (let y = 0; y <= 16; y += 1) {
        for (let z = 5; z <= 19; z += 1) {
          const dy = (y - 8) / 8.0;
          const dz = (z - CZ) / 6.7;
          const d = Math.hypot(dy, dz);
          if (d < 0.78 || d > 1.08) continue;
          const col = (x + y + z) % 2 === 0 ? cordLight : cordDark;
          g.set(x, y, z, rgbVar(col, x, y, z, 11, 89), 'fabric');
        }
      }
    }
    // Small top knot loop
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(xBase + 1 + dx, 17, CZ, rgbVar(cordLight, xBase + 1 + dx, 17, CZ, 9, 97), 'fabric');
      g.set(xBase + 1, 18, CZ + dx, rgbVar(cordDark, xBase + 1, 18, CZ + dx, 9, 101), 'fabric');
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
  const g = buildTwigsBundleGrid();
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
  name: '绑绳干枯引火枝',
  nameEn: 'Tied Kindling Twigs Bundle',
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
