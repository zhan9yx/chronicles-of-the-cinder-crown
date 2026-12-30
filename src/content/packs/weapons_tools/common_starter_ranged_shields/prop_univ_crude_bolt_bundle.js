// Crude Crossbow Bolt Bundle (prop_univ_crude_bolt_bundle)
// Compact tied bundle of 7 stocky crossbow quarrels with pyramidal iron bolt heads, thick timber shafts, and dual feather vanes.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_crude_bolt_bundle';
export const VOXEL_SIZE = 0.00625;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = VOXEL_SIZE;
const GX = 32;
const GY = 66;
const GZ = 32;
const CX = 16;
const CZ = 16;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'ammo', 'ranged_gear']),
    mounts: Object.freeze(['surface', 'quiver', 'hand_r']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'ammo',
  standardId: 'prop.small',
  placement: 'floor',
  footprintM: Object.freeze([+(GX * VS).toFixed(4), +(GZ * VS).toFixed(4)]),
  heightM: +(GY * VS).toFixed(4),
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  fluidSources,
});

function h3(x, y, z, seed = 29) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 31) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.94)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.9)));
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
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'iron' ? 2 : 0) + (key === 'feather' ? 1 : 0);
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

function buildBoltBundleGrid() {
  const g = grid(GX, GY, GZ, VS);

  const woodBase = 0x8e643b;
  const woodDark = 0x624224;
  const woodLight = 0xa97b4c;
  const ironBase = 0x5c6269;
  const ironBright = 0x7e8790;
  const ironDark = 0x3b4046;
  const featherBuff = 0xd9ccb2;
  const featherGray = 0x9aa2a8;
  const featherOchre = 0xb5864c;

  // 7 stocky bolts: 1 central + 6 outer ring in compact hexagonal packing.
  const bolts = [{ ox: 0, oz: 0, hOff: 2, ang: 0.4, fCol: featherBuff, idx: 0 }];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const rad = 5.4;
    bolts.push({
      ox: Math.cos(ang) * rad,
      oz: Math.sin(ang) * rad,
      hOff: i % 2 === 0 ? 0 : 1,
      ang,
      fCol: i % 3 === 0 ? featherGray : (i % 3 === 1 ? featherOchre : featherBuff),
      idx: i + 1,
    });
  }

  for (const b of bolts) {
    const bx = CX + b.ox;
    const bz = CZ + b.oz;
    const topY = 59 + b.hOff;

    // 1. Thick stout timber shaft (y=0..43).
    for (let y = 0; y <= 43; y += 1) {
      const r = y <= 1 ? 1.8 : 1.75;
      const woodCol = y <= 2 ? woodDark : ((y + b.idx * 2) % 5 === 0 ? woodLight : woodBase);
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > r) continue;
          const px = Math.round(bx + dx);
          const pz = Math.round(bz + dz);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          g.set(px, y, pz, rgbVar(woodCol, px, y, pz, 13, 17 + b.idx), 'timber');
        }
      }
    }

    // 2. Dual rigid feather vanes radiating near the butt (y=3..20).
    for (let y = 3; y <= 20; y += 1) {
      const t = (y - 3) / 17;
      const vaneLen = t < 0.2 ? 2.4 + t * 8 : (t < 0.8 ? 4.0 : 4.0 - (t - 0.8) * 9);
      for (let side = 0; side < 2; side += 1) {
        const vang = b.ang + side * Math.PI + 0.35;
        for (let s = 2; s <= Math.ceil(vaneLen); s += 1) {
          const px = Math.round(bx + Math.cos(vang) * s);
          const pz = Math.round(bz + Math.sin(vang) * s);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          g.set(px, y, pz, rgbVar(b.fCol, px, y, pz, 12, 43 + side * 7 + b.idx), 'feather');
        }
      }
    }

    // 3. Socketed heavy pyramidal iron bolt head (y=41..topY).
    for (let y = 41; y <= 46; y += 1) {
      const sr = y <= 43 ? 2.1 : 2.35;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) > sr) continue;
          const px = Math.round(bx + dx);
          const pz = Math.round(bz + dz);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          const ic = y === 46 ? ironBright : ironDark;
          g.set(px, y, pz, rgbVar(ic, px, y, pz, 11, 59 + b.idx), 'iron');
        }
      }
    }
    const pStart = 47;
    const pSpan = topY - pStart;
    for (let y = pStart; y <= topY; y += 1) {
      const t = (y - pStart) / Math.max(1, pSpan);
      // Sharp four-sided pyramidal bodkin quarrel head
      const half = Math.max(0.45, 2.55 * (1 - t));
      const hInt = Math.ceil(half);
      for (let dz = -hInt; dz <= hInt; dz += 1) {
        for (let dx = -hInt; dx <= hInt; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > half * 1.18) continue;
          const px = Math.round(bx + dx);
          const pz = Math.round(bz + dz);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          const edge = Math.abs(dx) === Math.abs(dz) || Math.abs(dx) + Math.abs(dz) >= half;
          const ic = t > 0.72 || edge ? ironBright : ironBase;
          g.set(px, y, pz, rgbVar(ic, px, y, pz, 13, 73 + b.idx), 'iron');
        }
      }
    }
  }

  // 4. Twin iron strap bands binding the 7 quarrels tightly together (y=24..28 and y=35..38).
  for (const [y0, y1] of [[24, 28], [35, 38]]) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = 0; z < GZ; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          const d = Math.hypot(x - CX, z - CZ);
          if (d > 8.1 || d < 5.0) continue;
          const ic = (y === y0 || y === y1) ? ironDark : ironBase;
          g.set(x, y, z, rgbVar(ic, x, y, z, 11, 97), 'iron');
        }
      }
    }
  }
  // Small iron tie clasp on the front of the upper strap band
  for (let y = 34; y <= 39; y += 1) {
    for (let x = CX - 2; x <= CX + 2; x += 1) {
      g.set(x, y, CZ + 8, rgbVar(ironBright, x, y, CZ + 8, 9, 107), 'iron');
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
  const g = buildBoltBundleGrid();
  const target = isLod1 ? downsample2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;
  const handle = finish(id || ITEM_ID, target, finishCtx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    dryShell: true,
    dryShellOnly: true,
    fluidContainers,
    fluidSources,
  });
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.dryShell = true;
  handle.dryShellOnly = true;
  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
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
  packId: 'pack_weapons_tools_common_starter_ranged_shields',
  category: 'prop',
  subKind: 'ammo',
  standardId: 'prop.small',
  name: '短铁簇弩箭捆',
  nameEn: 'Crude Crossbow Bolt Bundle',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers,
  fluidSources,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
  dispose: (v) => v?.dispose?.(),
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
