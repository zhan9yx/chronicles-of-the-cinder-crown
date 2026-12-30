import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_embroidered_pinafore';
export const VOXEL_SIZE = 0.03125;
const CATEGORY = 'garment';
const SLOT = 'outfit';
const PACK_ID = 'pack_wardrobe_v7_child_garments';
const TARGET_STANDARD = 'teardown_v7_option3';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['female']);
export const allowedRaces = Object.freeze(['human']);

const FIT_SPEC = Object.freeze({
  proportionClass: 'child_skirt_knee',
  bibStrap: true,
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

function skirtFabricColor(x, y, z, cx, angle) {
  const pleat = Math.sin(angle * 8) * 14;
  const weave = ((x + y) & 1) ? 3 : -2;
  const lift = (y / 22) * 12;
  return rgb(124 + pleat + weave + lift * 0.7, 150 + pleat * 0.85 + weave + lift * 0.8, 128 + pleat * 0.75 + weave + lift * 0.7);
}

function silkTrimColor(x, y, z, kind = 'cream') {
  const sheen = ((x + z) & 1) ? 6 : -4;
  if (kind === 'rose') return rgb(212 + sheen, 122 + sheen * 0.7, 134 + sheen * 0.8);
  if (kind === 'gold') return rgb(224 + sheen, 188 + sheen * 0.8, 92 + sheen * 0.6);
  return rgb(236 + sheen, 228 + sheen, 210 + sheen);
}

function buildGrid() {
  const W = 20;
  const H = 24;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 9.5;
  const cz = 7.5;

  // Flared pleated knee-length skirt grounded at y=0 (hollow interior)
  for (let y = 0; y <= 13; y += 1) {
    const t = y / 13;
    const rx = 7.4 - t * 2.3;
    const rz = 5.9 - t * 1.9;
    for (let x = 0; x < W; x += 1) {
      for (let z = 0; z < D; z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const angle = Math.atan2(dz, dx);
        const pleatR = 1.0 + Math.sin(angle * 8) * 0.06 * (1 - t * 0.5);
        const dist = Math.sqrt(dx * dx + dz * dz) / pleatR;
        if (dist <= 1.0 && dist >= 0.68) {
          g.set(x, y, z, skirtFabricColor(x, y, z, cx, angle), 'fabric');
        }
      }
    }
  }

  // Proud +1v silk embroidered border along lower skirt hem
  for (let x = 1; x < W - 1; x += 1) {
    for (let z = 1; z < D - 1; z += 1) {
      const dx = (x - cx) / 7.55;
      const dz = (z - cz) / 6.05;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 1.0 && dist >= 0.85) {
        const isFlower = ((x + z) % 3 === 0);
        g.set(x, 1, z, silkTrimColor(x, 1, z, isFlower ? 'rose' : 'cream'), 'silk');
      }
    }
  }

  // Gathered waistband at y=13..14 (hollow ring)
  for (let y = 13; y <= 14; y += 1) {
    for (let x = 4; x <= 15; x += 1) {
      for (let z = 3; z <= 12; z += 1) {
        const dx = (x - cx) / 5.1;
        const dz = (z - cz) / 4.0;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= 1.0 && d >= 0.62) {
          g.set(x, y, z, skirtFabricColor(x, y, z, cx, Math.atan2(dz, dx)), 'fabric');
        }
      }
    }
  }

  // Front (+Z) silk ribbon bow centered at waist
  for (let x = 8; x <= 11; x += 1) {
    g.set(x, 14, 12, silkTrimColor(x, 14, 12, 'rose'), 'silk');
  }
  g.set(9, 13, 12, silkTrimColor(9, 13, 12, 'rose'), 'silk');
  g.set(10, 13, 12, silkTrimColor(10, 13, 12, 'rose'), 'silk');

  // Front (+Z) pinafore bib panel rising from y=14..20
  for (let y = 14; y <= 20; y += 1) {
    for (let x = 6; x <= 13; x += 1) {
      g.set(x, y, 11, skirtFabricColor(x, y, 11, cx, 0), 'fabric');
    }
  }
  // Proud +1v silk floral embroidery on front bib (+Z, z=12)
  for (const [fx, fy, kind] of [
    [9, 18, 'gold'], [10, 18, 'gold'],
    [9, 19, 'rose'], [10, 17, 'rose'], [8, 18, 'rose'], [11, 18, 'rose'],
    [7, 16, 'cream'], [12, 16, 'cream'],
  ]) {
    g.set(fx, fy, 12, silkTrimColor(fx, fy, 12, kind), 'silk');
  }

  // Rear (-Z) low waistband back panel for strap anchoring
  for (let y = 14; y <= 17; y += 1) {
    for (let x = 6; x <= 13; x += 1) {
      g.set(x, y, 4, skirtFabricColor(x, y, 4, cx, Math.PI), 'fabric');
    }
  }

  // Two 6-connected shoulder bib straps arching from front bib (z=11) over y=22 to back panel (z=4)
  for (const sx of [6, 13]) {
    // Front vertical rise
    for (let y = 20; y <= 22; y += 1) {
      g.set(sx, y, 11, skirtFabricColor(sx, y, 11, cx, 0), 'fabric');
      g.set(sx + (sx === 6 ? 1 : -1), y, 11, skirtFabricColor(sx, y, 11, cx, 0), 'fabric');
    }
    // Top arch along z=11..4 at y=22
    for (let z = 4; z <= 11; z += 1) {
      g.set(sx, 22, z, silkTrimColor(sx, 22, z, 'cream'), 'silk');
      g.set(sx + (sx === 6 ? 1 : -1), 22, z, skirtFabricColor(sx, 22, z, cx, 0), 'fabric');
    }
    // Rear vertical drop to back panel
    for (let y = 17; y <= 22; y += 1) {
      g.set(sx, y, 4, skirtFabricColor(sx, y, 4, cx, Math.PI), 'fabric');
      g.set(sx + (sx === 6 ? 1 : -1), y, 4, skirtFabricColor(sx, y, 4, cx, Math.PI), 'fabric');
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
              const prio = mk === 'silk' ? 5 : 2;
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
  name: '童装刺绣围裙连衣裙',
  nameEn: 'Child Embroidered Pinafore Dress',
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
