// Bark-Tube Hunting Quiver (prop_univ_bark_tube_quiver)
// Rustic birch/ash bark cylindrical tube quiver with genuine hollow dry interior cavity, seam lacing, wooden base plug, and rawhide strap.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_bark_tube_quiver';
export const VOXEL_SIZE = 0.008;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = VOXEL_SIZE;
const GX = 34;
const GY = 66;
const GZ = 30;
const CX = 14;
const CZ = 15;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'quiver', 'ranged_gear']),
    mounts: Object.freeze(['back', 'surface', 'belt']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'quiver',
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

function h3(x, y, z, seed = 47) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 53) {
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

function buildBarkQuiverGrid() {
  const g = grid(GX, GY, GZ, VS);

  const barkPale = 0xc9beab;
  const barkMid = 0xa8977d;
  const barkWarm = 0x8f6b49;
  const barkLenticel = 0x4f3e2d;
  const woodPlug = 0x7a5634;
  const woodPlugRim = 0x5c3f24;
  const rawhideBase = 0x8c5c32;
  const rawhideDark = 0x5d3b1e;

  // 1. Hollow rustic cylindrical bark tube (y=0..64) with wooden base plug (y=0..4).
  for (let y = 0; y <= 64; y += 1) {
    const rBase = 6.6 + Math.sin(y * 0.14) * 0.28 + (y >= 60 ? 0.35 : 0);
    const isPlug = y <= 4;
    const wallThick = 1.9;
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx, dz);
        if (d > rBase) continue;
        if (!isPlug && d < rBase - wallThick) continue; // True empty hollow dry interior cavity

        let col = barkMid;
        let key = 'timber';
        if (isPlug) {
          col = d > rBase - 1.5 ? woodPlugRim : woodPlug;
        } else {
          // Horizontal birch/ash lenticel striations
          const band = Math.sin(y * 1.15 + h3(0, y, 0, 17) * 2.4);
          const streak = h3(Math.floor((Math.atan2(dz, dx) + Math.PI) * 3.5), y, 0, 29);
          if (streak > 0.84) {
            col = barkLenticel;
          } else if (band > 0.32) {
            col = barkPale;
          } else if (band < -0.45) {
            col = barkWarm;
          }
          // Vertical seam lacing along +Z face
          if (dz > 4.5 && Math.abs(dx) <= 0.7) {
            if (y % 4 === 0 && y >= 6 && y <= 58) {
              col = rawhideBase;
              key = 'fur';
            } else {
              col = barkLenticel;
            }
          }
          // Darkened raw wood lip at top rim
          if (y === 64) {
            col = barkWarm;
          }
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 13, 37), key);
      }
    }
  }

  // 2. Twin stitched rawhide lacing hoops wrapping the cylinder (y=8..11 and y=51..54).
  for (const [y0, y1] of [[8, 11], [51, 54]]) {
    for (let y = y0; y <= y1; y += 1) {
      const rHoop = 7.25 + (y === y0 || y === y1 ? 0 : 0.25);
      for (let a = 0; a < 48; a += 1) {
        const ang = (a / 48) * Math.PI * 2;
        const px = Math.round(CX + Math.cos(ang) * rHoop);
        const pz = Math.round(CZ + Math.sin(ang) * rHoop);
        if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
        const col = (y === y0 || y === y1) ? rawhideDark : rawhideBase;
        g.set(px, y, pz, rgbVar(col, px, y, pz, 11, 59), 'fur');
      }
    }
  }

  // 3. Cross-laced rawhide whip-stitches flanking the vertical front bark seam.
  for (let y = 14; y <= 48; y += 5) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const px = CX + dx;
      const pz = Math.round(CZ + 7.1);
      if (px >= 0 && px < GX && pz >= 0 && pz < GZ) {
        g.set(px, y, pz, rgbVar(rawhideBase, px, y, pz, 10, 71), 'fur');
        g.set(px, y + 1, pz, rgbVar(rawhideDark, px, y + 1, pz, 10, 73), 'fur');
      }
    }
  }

  // 4. Draped rawhide carry strap arching on the +X side between the two hoops.
  for (let i = 0; i <= 50; i += 1) {
    const t = i / 50;
    const y = Math.round(52 * (1 - t) + 10 * t);
    const arch = Math.sin(t * Math.PI) * 5.8;
    const sx = Math.round(CX + 7.1 + arch);
    for (let dz = -1; dz <= 1; dz += 1) {
      const pz = CZ + dz;
      if (sx >= 0 && sx < GX && y >= 0 && y < GY && pz >= 0 && pz < GZ) {
        g.set(sx, y, pz, rgbVar(rawhideBase, sx, y, pz, 11, 83), 'fur');
        if (sx - 1 >= 0 && dz === 0) {
          g.set(sx - 1, y, pz, rgbVar(rawhideDark, sx - 1, y, pz, 10, 89), 'fur');
        }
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
  const g = buildBarkQuiverGrid();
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
  subKind: 'quiver',
  standardId: 'prop.small',
  name: '绑带树皮筒箭袋',
  nameEn: 'Bark-Tube Hunting Quiver',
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
