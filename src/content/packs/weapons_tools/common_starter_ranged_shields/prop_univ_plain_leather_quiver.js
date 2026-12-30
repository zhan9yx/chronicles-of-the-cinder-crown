// Plain Leather Quiver (prop_univ_plain_leather_quiver)
// Stitched tapered leather back quiver with genuine hollow dry interior cavity, linen throat collar, shoulder strap, and brass buckle.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plain_leather_quiver';
export const VOXEL_SIZE = 0.008;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = VOXEL_SIZE;
const GX = 36;
const GY = 72;
const GZ = 32;
const CX = 15;
const CZ = 16;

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

function h3(x, y, z, seed = 41) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 43) {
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
              const slot = c >>> 24;
              if (slot === 0) continue;
              const hex = c & 0xffffff;
              const key = src.materialKeys[slot - 1] || 'fur';
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'brass' ? 3 : 0) + (key === 'fabric' ? 1 : 0);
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

function buildQuiverGrid() {
  const g = grid(GX, GY, GZ, VS);

  const leatherBase = 0x7b4c2b;
  const leatherWarm = 0x996038;
  const leatherDark = 0x4f2f19;
  const strapColor = 0x5c361c;
  const linenLight = 0xd6c7a8;
  const linenMid = 0xb8a682;
  const brassBright = 0xd6a844;
  const brassMid = 0xb0862e;

  // 1. Hollow tapered oval leather quiver body (y=0..69), open-topped dry cavity.
  for (let y = 0; y <= 69; y += 1) {
    const t = y / 69;
    const rx = 5.4 + t * 3.1 + (y <= 3 ? 0.6 : 0);
    const rz = 4.6 + t * 2.5 + (y <= 3 ? 0.5 : 0);
    const isFloor = y <= 3;
    const wallThick = y >= 62 ? 2.1 : 1.85;
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const dIn = Math.hypot(dx / Math.max(1.0, rx - wallThick), dz / Math.max(1.0, rz - wallThick));
        if (!isFloor && dIn < 1.0) continue; // Genuine hollow dry interior cavity

        const grain = Math.sin(y * 0.45 + dx * 0.5) * 0.5 + 0.5;
        let col = grain > 0.68 ? leatherWarm : (grain < 0.25 ? leatherDark : leatherBase);
        let key = 'fur';

        // Heavy reinforced bottom leather cup
        if (y <= 6) {
          col = y <= 2 ? leatherDark : strapColor;
        }
        // Decorative stitched linen throat collar at top mouth (y=63..69)
        if (y >= 63) {
          col = (y === 63 || y === 69) ? linenMid : linenLight;
          key = 'fabric';
        }
        // Front vertical seam stitch line (dx ~ 0, dz > 0)
        if (y >= 7 && y <= 62 && Math.abs(dx) <= 0.6 && dz > 0 && d > 0.8) {
          if (y % 3 === 0) {
            col = linenLight;
            key = 'fabric';
          } else {
            col = leatherDark;
          }
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 13, 19), key);
      }
    }
  }

  // 2. Leather reinforcement bands encircling lower and upper body.
  for (const by of [12, 13, 14, 53, 54, 55]) {
    const t = by / 69;
    const rx = 5.4 + t * 3.1 + 0.85;
    const rz = 4.6 + t * 2.5 + 0.85;
    for (let a = 0; a < 48; a += 1) {
      const ang = (a / 48) * Math.PI * 2;
      const px = Math.round(CX + Math.cos(ang) * rx);
      const pz = Math.round(CZ + Math.sin(ang) * rz);
      if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
      g.set(px, by, pz, rgbVar(strapColor, px, by, pz, 11, 53), 'fur');
    }
  }

  // 3. Arched diagonal leather shoulder strap on +X side connecting upper collar ring to lower band.
  for (let i = 0; i <= 52; i += 1) {
    const t = i / 52;
    const y = Math.round(54 * (1 - t) + 13 * t);
    const bodyT = y / 69;
    const bodyRx = 5.4 + bodyT * 3.1;
    const arch = Math.sin(t * Math.PI) * 6.5;
    const sx = Math.round(CX + bodyRx + 0.5 + arch);
    const sz = CZ;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 0; dx += 1) {
        const px = sx + dx;
        const pz = sz + dz;
        if (px < 0 || px >= GX || pyInRange(y) === false || pz < 0 || pz >= GZ) continue;
        g.set(px, y, pz, rgbVar(strapColor, px, y, pz, 11, 61), 'fur');
      }
    }
  }

  // 4. Brass D-ring mounts at strap anchors + crisp rectangular brass buckle mid-strap.
  for (const [ry, rSide] of [[54, 1], [13, 1]]) {
    const t = ry / 69;
    const bodyRx = 5.4 + t * 3.1;
    const rx = Math.round(CX + bodyRx + rSide * 1.1);
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const px = rx;
        const py = ry + dy;
        const pz = CZ + dz;
        if (px < 0 || px >= GX || py < 0 || py >= GY || pz < 0 || pz >= GZ) continue;
        g.set(px, py, pz, rgbVar(dy === 0 && dz === 0 ? brassMid : brassBright, px, py, pz, 10, 79), 'brass');
      }
    }
  }
  // Mid-strap brass buckle around y=32..36
  const bX = Math.round(CX + 5.4 + (34 / 69) * 3.1 + 6.9);
  for (let y = 31; y <= 36; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const isFrame = y === 31 || y === 36 || Math.abs(dz) === 2 || y === 33;
      if (!isFrame) continue;
      const px = Math.min(GX - 1, bX);
      const pz = CZ + dz;
      g.set(px, y, pz, rgbVar(y === 33 ? brassMid : brassBright, px, y, pz, 9, 89), 'brass');
      if (px - 1 >= 0) {
        g.set(px - 1, y, pz, rgbVar(brassMid, px - 1, y, pz, 9, 97), 'brass');
      }
    }
  }

  g.pruneFloatingVoxels?.();
  return g;
}

function pyInRange(y) {
  return y >= 0 && y < GY;
}

export function build(id = ITEM_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ITEM_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = buildQuiverGrid();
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
  name: '素缝背负皮箭囊',
  nameEn: 'Plain Leather Quiver',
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
