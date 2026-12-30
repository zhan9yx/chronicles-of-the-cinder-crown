/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_sailor_collar_top.js
 * Wave V7-PRESET-03 Slice 3 — Child Harbor Collar Tunic (hollow short tunic, +Z neckerchief)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_sailor_collar_top';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_child_garments';
export const CATEGORY = 'garment';
export const SLOT = 'torso';

const DISPLAY_NAME_ZH = '童装方领短上衣';
const DISPLAY_NAME_EN = 'Child Harbor Collar Tunic';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);

export const fitSpec = Object.freeze({
  proportionClass: 'child_short_torso',
  tieScarf: true,
});

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  fitSpec,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['torso_front', 'torso_back', 'shoulders']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze([SLOT]),
  }),
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function creamTunic(x, y, z) {
  const fold = Math.sin(x * 0.65 + y * 0.2) * 8;
  const hi = (z - 5) * 1.4 + (y / 14) * 6;
  return rgb(228 + fold + hi, 224 + fold + hi, 210 + fold * 0.9 + hi * 0.8);
}

function navyCollar(x, y, z, stripe = false) {
  if (stripe) return rgb(232, 236, 240);
  const sheen = Math.sin(x * 0.5 + y * 0.4) * 8;
  return rgb(38 + sheen, 62 + sheen * 1.2, 108 + sheen * 1.4);
}

function redSilk(x, y, z) {
  const sheen = Math.sin(x * 0.8 + y * 0.9 + z * 0.7) * 14;
  return rgb(186 + sheen, 48 + sheen * 0.6, 52 + sheen * 0.55);
}

function buildGrid() {
  const W = 21, H = 16, D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 10, cz = 5;

  // Hollow short tunic torso (open neck collar & open bottom hem)
  for (let y = 0; y <= 14; y += 1) {
    const rx = 5.6;
    const rz = 4.0;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const m = Math.max(Math.abs(dx), Math.abs(dz)) * 0.5 + Math.hypot(dx, dz) * 0.5;
        if (m > 1.02 || m < 0.66) continue;
        // Open neck opening at top
        if (y >= 13 && Math.abs(x - cx) <= 2.3) continue;
        if (y >= 11 && z > cz + 1.2 && Math.abs(x - cx) <= 1.8) continue;
        // Open sleeve armhole side openings inside torso
        if (y >= 9 && y <= 12 && Math.abs(x - cx) >= 4.0 && Math.abs(z - cz) <= 1.5) continue;
        g.set(x, y, z, creamTunic(x, y, z), 'fabric');
      }
    }
  }

  // Hollow short sleeves extending Left & Right
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? 1 : 15;
    const xEnd = side < 0 ? 5 : 19;
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let y = 8; y <= 13; y += 1) {
        for (let z = 3; z <= 7; z += 1) {
          const d = Math.hypot((y - 10.5) / 2.6, (z - cz) / 2.2);
          if (d > 1.05 || d < 0.58) continue;
          const isCuff = (side < 0 && x === 1) || (side > 0 && x === 19);
          g.set(x, y, z, isCuff ? navyCollar(x, y, z, false) : creamTunic(x, y, z), 'fabric');
        }
      }
    }
  }

  // Wide +1-voxel square harbor flap collar seated directly against rear torso wall (z = 1 touching z = 2)
  for (let y = 8; y <= 14; y += 1) {
    for (let x = 5; x <= 15; x += 1) {
      const isBorder = y === 9 || x === 6 || x === 14;
      g.set(x, y, 1, navyCollar(x, y, 1, isBorder), 'fabric');
      if (y >= 13 || x === 5 || x === 15) {
        g.set(x, y, 2, navyCollar(x, y, 2, false), 'fabric');
      }
    }
  }
  // Collar flaps draping over shoulders to front V-neck (+Z), continuous 2-voxel-wide navy/white-stripe borders
  for (let y = 11; y <= 14; y += 1) {
    const xOff = Math.max(0, 14 - y);
    const lx = cx - 4 + Math.min(2, xOff);
    const rx = cx + 4 - Math.min(2, xOff);
    for (let dx = 0; dx <= 1; dx += 1) {
      g.set(lx + dx, y, 8, navyCollar(lx + dx, y, 8, dx === 0 && y === 12), 'fabric');
      g.set(rx - dx, y, 8, navyCollar(rx - dx, y, 8, dx === 0 && y === 12), 'fabric');
      g.set(lx + dx, y, 9, navyCollar(lx + dx, y, 9, dx === 0), 'fabric');
      g.set(rx - dx, y, 9, navyCollar(rx - dx, y, 9, dx === 0), 'fabric');
    }
  }
  // Connect front collar shoulders solidly back to rear square flap at y=14
  for (let z = 1; z <= 9; z += 1) {
    g.set(cx - 4, 14, z, navyCollar(cx - 4, 14, z, false), 'fabric');
    g.set(cx - 3, 14, z, navyCollar(cx - 3, 14, z, false), 'fabric');
    g.set(cx + 3, 14, z, navyCollar(cx + 3, 14, z, false), 'fabric');
    g.set(cx + 4, 14, z, navyCollar(cx + 4, 14, z, false), 'fabric');
  }

  // Knotted red silk front neckerchief tie on +Z
  for (let x = cx - 1; x <= cx + 1; x += 1) {
    g.set(x, 10, 9, redSilk(x, 10, 9), 'silk');
    g.set(x, 10, 10, redSilk(x, 10, 10), 'silk');
  }
  g.set(cx - 1, 9, 10, redSilk(cx - 1, 9, 10), 'silk');
  g.set(cx + 1, 9, 10, redSilk(cx + 1, 9, 10), 'silk');
  g.set(cx - 1, 8, 10, redSilk(cx - 1, 8, 10), 'silk');
  g.set(cx + 1, 8, 10, redSilk(cx + 1, 8, 10), 'silk');
  g.set(cx - 2, 11, 9, redSilk(cx - 2, 11, 9), 'silk');
  g.set(cx + 2, 11, 9, redSilk(cx + 2, 11, 9), 'silk');

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let picked = 0, matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  picked = v & 0xffffff;
                  matKey = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                }
              }
            }
          }
        }
        if (picked && matKey) g1.set(x, y, z, picked, matKey);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
