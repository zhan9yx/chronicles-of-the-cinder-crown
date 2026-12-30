// Canvas Sling-Stone Pouch (prop_univ_canvas_sling_pouch)
// Cinch-top coarse canvas belt ammo pouch resting open-mouthed with rounded gray stone sling bullets nestled visibly at the collar.
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_canvas_sling_pouch';
export const VOXEL_SIZE = 0.00625;
export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

const VS = VOXEL_SIZE;
const GX = 32;
const GY = 32;
const GZ = 28;
const CX = 16;
const CZ = 14;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'ammo', 'ranged_gear']),
    mounts: Object.freeze(['belt', 'surface', 'hand_r']),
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

function h3(x, y, z, seed = 61) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgbVar(base, x, y, z, spread, seed = 67) {
  const n = Math.round((h3(x, y, z, seed) - 0.5) * 2 * spread);
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + n));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + Math.round(n * 0.92)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(n * 0.85)));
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
              const score = (y === 0 ? 2 - oy : oy + 1) + (key === 'stone' ? 3 : 0);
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

function buildSlingPouchGrid() {
  const g = grid(GX, GY, GZ, VS);

  const canvasLight = 0xcbbba0;
  const canvasMid = 0xb09d7e;
  const canvasDark = 0x8a785c;
  const cordCol = 0x705d43;
  const stoneLight = 0x9aa0a6;
  const stoneMid = 0x7c8288;
  const stoneDark = 0x5c6166;

  // 1. Plump open-mouthed cinch-top coarse canvas pouch (y=0..25).
  for (let y = 0; y <= 25; y += 1) {
    const t = y / 25;
    // Bulging belly around y=8..14, cinched neck around y=19..21, flared pleated mouth at y=22..25
    let r = 8.4;
    if (y <= 15) {
      r = 8.0 + Math.sin((y / 15) * Math.PI) * 2.5;
    } else if (y <= 21) {
      r = 8.0 - ((y - 15) / 6) * 1.4;
    } else {
      r = 6.6 + ((y - 21) / 4) * 1.7;
    }
    const isFloor = y <= 13; // Thick resting base bed inside so nestled stones stay connected as 1 component
    for (let z = 0; z < GZ; z += 1) {
      for (let x = 0; x < GX; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        // Subtle gathered cloth pleats increasing toward neck and flared rim
        const pleatAmp = y >= 15 ? 0.55 : 0.25;
        const rLocal = r + Math.cos(ang * 8) * pleatAmp;
        const d = Math.hypot(dx, dz * 1.06);
        if (d > rLocal) continue;
        if (!isFloor && d < rLocal - 1.9) continue;

        let col = (x + z + y) % 2 === 0 ? canvasMid : canvasLight;
        if (y <= 2 || d < rLocal - 1.2) col = canvasDark;
        // Hemmed thick mouth lip
        if (y >= 24) col = canvasLight;
        // Drawstring cinch cord channel around neck (y=19..20)
        if (y === 19 || y === 20) {
          col = cordCol;
        }
        g.set(x, y, z, rgbVar(col, x, y, z, 12, 17), 'fabric');
      }
    }
  }

  // 2. Trailing front drawstring tails draped down the front of the pouch.
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 10; i += 1) {
      const y = 19 - i;
      const x = CX + side * (1 + Math.round(i * 0.35));
      const z = Math.round(CZ + 7.2 + Math.sin(i * 0.3) * 1.2);
      if (x >= 0 && x < GX && y >= 0 && y < GY && z >= 0 && z < GZ) {
        g.set(x, y, z, rgbVar(cordCol, x, y, z, 10, 31), 'fabric');
        if (i === 10) {
          g.set(x, y, z, rgbVar(canvasDark, x, y, z, 9, 37), 'fabric');
          if (z + 1 < GZ) g.set(x, y, z + 1, rgbVar(canvasDark, x, y, z + 1, 9, 41), 'fabric');
        }
      }
    }
  }

  // 3. Stitched rear belt-loop tab (-Z side).
  for (let y = 11; y <= 21; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const zOff = (y === 11 || y === 21) ? 0 : 2;
      const pz = CZ - 9 - zOff;
      if (pz >= 0 && pz < GZ) {
        g.set(CX + dx, y, pz, rgbVar(canvasDark, CX + dx, y, pz, 11, 47), 'fabric');
        if (zOff === 2 && y === 12) {
          g.set(CX + dx, y, pz + 1, rgbVar(canvasDark, CX + dx, y, pz + 1, 10, 53), 'fabric');
        }
        if (zOff === 2 && y === 20) {
          g.set(CX + dx, y, pz + 1, rgbVar(canvasDark, CX + dx, y, pz + 1, 10, 59), 'fabric');
        }
      }
    }
  }

  // 4. Smooth rounded gray stone sling bullets nestled visibly at the dry open mouth collar (all touching base/each other).
  const stones = [
    { x: CX - 2.3, y: 17.5, z: CZ + 0.8, rx: 3.1, ry: 2.8, rz: 2.9 },
    { x: CX + 2.4, y: 18.2, z: CZ + 0.6, rx: 3.0, ry: 2.7, rz: 2.8 },
    { x: CX - 0.1, y: 17.2, z: CZ - 2.4, rx: 3.2, ry: 2.9, rz: 2.9 },
    { x: CX - 0.2, y: 21.8, z: CZ + 0.2, rx: 3.1, ry: 2.8, rz: 3.0 },
    { x: CX + 2.6, y: 22.8, z: CZ - 1.5, rx: 2.7, ry: 2.5, rz: 2.6 },
    { x: CX - 2.4, y: 22.4, z: CZ - 1.2, rx: 2.6, ry: 2.4, rz: 2.6 },
  ];

  for (let si = 0; si < stones.length; si += 1) {
    const s = stones[si];
    for (let y = Math.floor(s.y - s.ry); y <= Math.ceil(s.y + s.ry); y += 1) {
      for (let z = Math.floor(s.z - s.rz); z <= Math.ceil(s.z + s.rz); z += 1) {
        for (let x = Math.floor(s.x - s.rx); x <= Math.ceil(s.x + s.rx); x += 1) {
          if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) continue;
          const d = Math.hypot((x - s.x) / s.rx, (y - s.y) / s.ry, (z - s.z) / s.rz);
          if (d > 1.0) continue;
          const col = y > s.y + 0.7 ? stoneLight : (y < s.y - 0.8 ? stoneDark : stoneMid);
          g.set(x, y, z, rgbVar(col, x, y, z, 14, 71 + si * 13), 'stone');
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
  const g = buildSlingPouchGrid();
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
  name: '帆布圆石弹丸袋',
  nameEn: 'Canvas Sling-Stone Pouch',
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
