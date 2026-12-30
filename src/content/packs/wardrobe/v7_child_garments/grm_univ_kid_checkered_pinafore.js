import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_checkered_pinafore';
export const VOXEL_SIZE = 0.03125;
const CATEGORY = 'garment';
const SLOT = 'outfit';
const PACK_ID = 'pack_wardrobe_v7_child_garments';
const TARGET_STANDARD = 'teardown_v7_option3';
const MATERIAL_KEYS = Object.freeze(['fabric']);

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['female']);
export const allowedRaces = Object.freeze(['human']);

const FIT_SPEC = Object.freeze({
  proportionClass: 'child_skirt_knee',
  sidePocket: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', TARGET_STANDARD]),
    mounts: Object.freeze([SLOT]),
  }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: TARGET_STANDARD,
  fitSpec: FIT_SPEC,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'thigh_l', 'thigh_r']),
  bodyMask: Object.freeze(['torso_lower', 'pelvis', 'thigh_l', 'thigh_r']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({
    primary: 0.014,
    trim: 0.016,
  }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function ginghamColor(x, y, z) {
  const gx = Math.floor(x / 2) & 1;
  const gy = Math.floor(y / 2) & 1;
  const weave = ((x + y + z) & 1) ? 5 : -4;
  const shade = (y / 22) * 10;
  if (gx && gy) {
    // Deep terracotta-red intersection square
    return rgb(156 + weave + shade * 0.5, 76 + weave + shade * 0.4, 68 + weave + shade * 0.4);
  }
  if (gx || gy) {
    // Warm mid-tone gingham bar
    return rgb(198 + weave + shade * 0.6, 134 + weave + shade * 0.5, 118 + weave + shade * 0.5);
  }
  // Cream linen base square
  return rgb(232 + weave + shade * 0.6, 222 + weave + shade * 0.5, 200 + weave + shade * 0.5);
}

function trimColor(x, y, z) {
  const v = ((x + y) & 1) ? 5 : -5;
  return rgb(138 + v, 64 + v, 56 + v);
}

function buildGrid() {
  const W = 20;
  const H = 23;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 9.5;
  const cz = 7.5;

  // Hollow A-line checkered pinafore skirt grounded at y=0
  for (let y = 0; y <= 12; y += 1) {
    const t = y / 12;
    const rx = 6.9 - t * 1.9;
    const rz = 5.4 - t * 1.5;
    for (let x = 0; x < W; x += 1) {
      for (let z = 0; z < D; z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const dist = Math.pow(Math.abs(dx), 2.35) + Math.pow(Math.abs(dz), 2.15);
        if (dist <= 1.0 && dist >= 0.46) {
          const isHem = y === 0;
          g.set(x, y, z, isHem ? trimColor(x, y, z) : ginghamColor(x, y, z), 'fabric');
        }
      }
    }
  }

  // Proud +1v waist sash band at y=12..13
  for (let x = 4; x <= 15; x += 1) {
    for (let z = 3; z <= 12; z += 1) {
      const dx = (x - cx) / 5.4;
      const dz = (z - cz) / 4.25;
      const dist = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dz), 2.1);
      if (dist <= 1.0 && dist >= 0.62) {
        g.set(x, 12, z, trimColor(x, 12, z), 'fabric');
        g.set(x, 13, z, ginghamColor(x, 13, z), 'fabric');
      }
    }
  }

  // Proud +1v side patch pockets on front (+Z) hips
  for (const [px0, px1] of [[5, 7], [12, 14]]) {
    for (let x = px0; x <= px1; x += 1) {
      for (let y = 6; y <= 9; y += 1) {
        const z = 12;
        g.set(x, y, z - 1, ginghamColor(x, y, z - 1), 'fabric');
        g.set(x, y, z, y === 9 ? trimColor(x, y, z) : ginghamColor(x, y, z), 'fabric');
      }
    }
  }

  // Front (+Z) square bib rising y=13..19
  for (let y = 13; y <= 19; y += 1) {
    for (let x = 6; x <= 13; x += 1) {
      const isBorder = y === 19 || x === 6 || x === 13;
      g.set(x, y, 11, isBorder ? trimColor(x, y, 11) : ginghamColor(x, y, 11), 'fabric');
    }
  }

  // Rear (-Z) bib panel rising y=13..16
  for (let y = 13; y <= 16; y += 1) {
    for (let x = 6; x <= 13; x += 1) {
      g.set(x, y, 4, ginghamColor(x, y, 4), 'fabric');
    }
  }

  // Two 6-connected shoulder straps arching over y=21
  for (const sx of [6, 13]) {
    for (let y = 19; y <= 21; y += 1) {
      g.set(sx, y, 11, trimColor(sx, y, 11), 'fabric');
    }
    for (let z = 4; z <= 11; z += 1) {
      g.set(sx, 21, z, ginghamColor(sx, 21, z), 'fabric');
      g.set(sx + (sx === 6 ? 1 : -1), 21, z, trimColor(sx, 21, z), 'fabric');
    }
    for (let y = 16; y <= 21; y += 1) {
      g.set(sx, y, 4, trimColor(sx, y, 4), 'fabric');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(src, pitch) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, pitch);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const score = oy + oz;
              if (score > bestScore) {
                bestScore = score;
                bestHex = v & 0xffffff;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, 'fabric');
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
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
  return { ...handle, grid: g, garmentMeta, GARMENT_DESCRIPTOR };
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
  packId: PACK_ID,
  name: '童装格纹背带裙',
  nameEn: 'Child Checkered Pinafore',
  category: CATEGORY,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: TARGET_STANDARD,
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec: FIT_SPEC,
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
