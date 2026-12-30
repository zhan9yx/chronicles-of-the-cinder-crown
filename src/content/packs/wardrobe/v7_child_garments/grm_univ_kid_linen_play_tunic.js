import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_linen_play_tunic';
export const VOXEL_SIZE = 0.03125;
const CATEGORY = 'garment';
const SLOT = 'torso';
const PACK_ID = 'pack_wardrobe_v7_child_garments';
const TARGET_STANDARD = 'teardown_v7_option3';
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber']);

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

const FIT_SPEC = Object.freeze({
  proportionClass: 'child_short_torso',
  cuffStyle: 'rolled_sleeve',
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
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['torso_upper', 'torso_lower', 'upper_arm_l', 'upper_arm_r']),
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

function setAir(g, x, y, z) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.cells[x + y * g._strideY + z * g._strideZ] = 0;
}

function linenColor(x, y, z, cx, hemAccent = false) {
  const weave = ((x + y) & 1) ? 4 : -3;
  const fold = Math.sin((x - cx) * 0.72 + y * 0.14) * 9;
  const shade = ((y / 17) - 0.5) * 14 + ((z - 6) * 1.4);
  if (hemAccent) {
    return rgb(164 + weave + fold * 0.6 + shade * 0.7, 134 + weave + fold * 0.5 + shade * 0.6, 102 + weave + fold * 0.4 + shade * 0.5);
  }
  return rgb(210 + weave + fold + shade, 192 + weave + fold * 0.88 + shade * 0.9, 158 + weave + fold * 0.72 + shade * 0.78);
}

function cuffColor(x, y, z) {
  const rib = (y & 1) ? 6 : -5;
  const v = ((x + z) & 1) ? 3 : -2;
  return rgb(174 + rib + v, 146 + rib + v, 112 + rib + v);
}

function woodToggleColor(x, y, z) {
  const grain = ((x + y * 2) & 1) ? 7 : -6;
  return rgb(126 + grain + (z & 1) * 4, 84 + grain * 0.8, 52 + grain * 0.6);
}

function buildGrid() {
  const W = 22;
  const H = 19;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 10.5;
  const cz = 6.5;

  // Hollow tunic torso shell grounded at y=0 (open bottom hem, open neck at top)
  for (let y = 0; y <= 16; y += 1) {
    const t = y / 16;
    const flare = y < 4 ? (4 - y) * 0.35 : 0;
    const rx = 5.4 + flare - t * 0.55;
    const rz = 4.0 + flare * 0.45 - t * 0.45;
    for (let x = 0; x < W; x += 1) {
      for (let z = 0; z < D; z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const dist = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dz), 2.1);
        if (dist <= 1.0 && dist >= 0.46) {
          const isHem = y === 0 || y === 1;
          g.set(x, y, z, linenColor(x, y, z, cx, isHem), 'fabric');
        }
      }
    }
  }

  // Proud +1v bottom stitched hem trim
  for (let x = 4; x <= 17; x += 1) {
    for (let z = 2; z <= 11; z += 1) {
      const dx = (x - cx) / 7.2;
      const dz = (z - cz) / 4.8;
      const dist = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dz), 2.1);
      if (dist <= 1.0 && dist >= 0.72) {
        g.set(x, 0, z, cuffColor(x, 0, z), 'fabric');
      }
    }
  }

  // Short shoulder cap & hollow sleeves with +1v proud rolled cuffs
  for (const dir of [-1, 1]) {
    for (let s = 0; s <= 5; s += 1) {
      const sx = dir === -1 ? 5 - s : 16 + s;
      if (sx < 0 || sx >= W) continue;
      const yc = 13.4 - s * 0.42;
      const r = 2.45 - s * 0.14;
      const isRolledCuff = s >= 4;
      for (let y = Math.floor(yc - r - 1); y <= Math.ceil(yc + r + 1); y += 1) {
        for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z += 1) {
          const dy = (y - yc) / (isRolledCuff ? r + 0.5 : r);
          const dz = (z - cz) / (isRolledCuff ? r + 0.5 : r);
          const d2 = dy * dy + dz * dz;
          if (d2 <= 1.0 && d2 >= 0.28) {
            g.set(sx, y, z, isRolledCuff ? cuffColor(sx, y, z) : linenColor(sx, y, z, cx), 'fabric');
          }
        }
      }
    }
  }

  // Carve clean open hollow neck opening at top (never g.set(..., 0, mat)!)
  for (let y = 14; y <= 18; y += 1) {
    for (let x = 8; x <= 13; x += 1) {
      for (let z = 4; z <= 9; z += 1) {
        const dx = (x - cx) / 2.6;
        const dz = (z - cz) / 2.3;
        if (dx * dx + dz * dz <= 1.05) {
          setAir(g, x, y, z);
        }
      }
    }
  }

  // Soft shoulder cap closure around the neck ring
  for (let x = 6; x <= 15; x += 1) {
    for (let z = 3; z <= 10; z += 1) {
      const dx = (x - cx) / 5.1;
      const dz = (z - cz) / 3.6;
      const d = dx * dx + dz * dz;
      const hole = ((x - cx) / 2.4) ** 2 + ((z - cz) / 2.1) ** 2;
      if (d <= 1.0 && hole >= 0.92) {
        g.set(x, 16, z, cuffColor(x, 16, z), 'fabric');
        if (hole <= 1.55) g.set(x, 17, z, cuffColor(x, 17, z), 'fabric');
      }
    }
  }

  // Front (+Z) keyhole placket with proud +1v linen strip & wooden neck toggles
  for (let y = 11; y <= 15; y += 1) {
    g.set(10, y, 10, cuffColor(10, y, 10), 'fabric');
    g.set(11, y, 10, cuffColor(11, y, 10), 'fabric');
  }
  // Upper wooden neck toggle bar on +Z front
  for (let x = 9; x <= 12; x += 1) {
    g.set(x, 14, 11, woodToggleColor(x, 14, 11), 'timber');
  }
  // Lower wooden button toggle on +Z front
  g.set(10, 12, 11, woodToggleColor(10, 12, 11), 'timber');
  g.set(11, 12, 11, woodToggleColor(11, 12, 11), 'timber');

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
        let bestMat = 'fabric';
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
              const mk = src.materialKeys[(v >>> 24) - 1] || 'fabric';
              const prio = mk === 'timber' ? 5 : 2;
              if (prio + oy > bestScore) {
                bestScore = prio + oy;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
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
  name: '童装麻布日常短袍',
  nameEn: 'Child Linen Play Tunic',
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
