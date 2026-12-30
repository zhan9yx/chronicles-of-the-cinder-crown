// Blunt Practice Arrow Bundle (prop_univ_blunt_practice_arrows)
// Bound sheaf of 6 wooden practice arrows with linen-wrapped blunt bulb tips, cord binding, and tri-vane fletching.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_blunt_practice_arrows';
export const VOXEL_SIZE = 0.00625;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = VOXEL_SIZE;
const GX = 32;
const GY = 110;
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

function h3(x, y, z, seed = 13) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 19) {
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
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'feather' ? 2 : 0) + (key === 'fabric' ? 1 : 0);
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

function buildArrowsGrid() {
  const g = grid(GX, GY, GZ, VS);

  const shaftLight = 0xb88f5a;
  const shaftMid = 0x9b7343;
  const shaftDark = 0x76542e;
  const linenLight = 0xd9ccb2;
  const linenMid = 0xbeae8e;
  const cordColor = 0x8f7451;
  const cordDark = 0x6b5338;
  const featherWhite = 0xebe6d8;
  const featherRusset = 0xb8533d;
  const featherSlate = 0x70808c;

  // 6 practice arrows arranged in a bound sheaf resting on padded blunt bulb tips (y=0..10),
  // gathered tightly at cord waist (y=42..56), fanning up to tri-vane feather fletchings (y=78..105).
  const arrows = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.18;
    const hOffset = (i % 2 === 0) ? 0 : 2;
    const featherCol = i % 3 === 0 ? featherRusset : (i % 3 === 1 ? featherWhite : featherSlate);
    arrows.push({ ang, hOffset, featherCol, idx: i });
  }

  // Helper: shaft center at height y
  function arrowCenter(arrow, y) {
    // Wide base on blunt bulbs, narrowest at waist binding (y=48), gently flared top
    const dist =
      y < 48
        ? 2.6 + (48 - y) * 0.068
        : 2.6 + (y - 48) * 0.11;
    const x = CX + Math.cos(arrow.ang) * dist;
    const z = CZ + Math.sin(arrow.ang) * dist;
    return { x, z };
  }

  for (const a of arrows) {
    const maxY = 104 - a.hOffset;

    // 1. Padded linen-wrapped blunt bulb tip resting cleanly on ground y=0..10.
    for (let y = 0; y <= 10; y += 1) {
      const { x: cx, z: cz } = arrowCenter(a, Math.min(10, y + 1));
      const t = y / 10;
      // Bulbous rounded sack tip profile
      const rad = y === 0 ? 2.4 : (y <= 6 ? 2.9 + Math.sin(t * Math.PI) * 0.5 : 2.9 - (y - 6) * 0.45);
      const rInt = Math.ceil(rad);
      for (let dz = -rInt; dz <= rInt; dz += 1) {
        for (let dx = -rInt; dx <= rInt; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const px = Math.round(cx + dx);
          const pz = Math.round(cz + dz);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          const isWrap = y >= 8;
          const col = isWrap ? cordColor : ((y % 2 === 0 || (dx + dz) % 2 === 0) ? linenLight : linenMid);
          g.set(px, y, pz, rgbVar(col, px, y, pz, 12, 23 + a.idx), 'fabric');
        }
      }
    }

    // 2. Smooth wooden shaft rising from bulb socket (y=9) up to nock (maxY).
    for (let y = 9; y <= maxY; y += 1) {
      const { x: cx, z: cz } = arrowCenter(a, y);
      const baseWood = (y + a.idx * 3) % 7 < 2 ? shaftDark : ((y + a.idx) % 4 === 0 ? shaftLight : shaftMid);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 1) continue;
          const px = Math.round(cx + dx);
          const pz = Math.round(cz + dz);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          g.set(px, y, pz, rgbVar(baseWood, px, y, pz, 14, 37 + a.idx), 'timber');
        }
      }
    }

    // 3. Linen whipping thread collars holding fletchings (y=77..79 and maxY-3..maxY-2).
    for (const wy of [78 - a.hOffset, 79 - a.hOffset, maxY - 3, maxY - 2]) {
      const { x: cx, z: cz } = arrowCenter(a, wy);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const px = Math.round(cx + dx);
          const pz = Math.round(cz + dz);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          g.set(px, wy, pz, rgbVar(cordColor, px, wy, pz, 10, 53), 'fabric');
        }
      }
    }

    // 4. Tri-vane feather fletchings (y=79..maxY-4).
    const fStart = 79 - a.hOffset;
    const fEnd = maxY - 4;
    for (let y = fStart; y <= fEnd; y += 1) {
      const { x: cx, z: cz } = arrowCenter(a, y);
      const t = (y - fStart) / Math.max(1, fEnd - fStart);
      // Tapered parabolic shield fletching profile
      const vaneLen = t < 0.15 ? 2.2 + t * 14 : (t < 0.78 ? 4.3 : 4.3 - (t - 0.78) * 10);
      for (let v = 0; v < 3; v += 1) {
        const vang = a.ang + v * ((Math.PI * 2) / 3);
        const steps = Math.ceil(vaneLen);
        for (let s = 1; s <= steps; s += 1) {
          const px = Math.round(cx + Math.cos(vang) * s);
          const pz = Math.round(cz + Math.sin(vang) * s);
          if (px < 0 || px >= GX || pz < 0 || pz >= GZ) continue;
          const isStripe = (y === fStart + 2 || y === fStart + 3) && a.featherCol !== featherWhite;
          const col = isStripe ? featherWhite : a.featherCol;
          g.set(px, y, pz, rgbVar(col, px, y, pz, 12, 71 + v * 11), 'feather');
        }
      }
    }
  }

  // 5. Twin tightly wrapped linen cord waist bindings uniting all 6 arrows into one solid sheaf.
  for (const [y0, y1, rOuter] of [[44, 49, 4.7], [52, 55, 4.5], [16, 18, 6.2]]) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = 0; z < GZ; z += 1) {
        for (let x = 0; x < GX; x += 1) {
          const d = Math.hypot(x - CX, z - CZ);
          if (d > rOuter || d < rOuter - 2.1) continue;
          const col = (y + x + z) % 2 === 0 ? cordColor : cordDark;
          g.set(x, y, z, rgbVar(col, x, y, z, 11, 89), 'fabric');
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
  const g = buildArrowsGrid();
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
  name: '圆头练箭一束',
  nameEn: 'Blunt Practice Arrow Bundle',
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
