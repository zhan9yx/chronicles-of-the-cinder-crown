import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_striped_knit_shirt';
export const VOXEL_SIZE = 0.03125;
const CATEGORY = 'garment';
const SLOT = 'torso';
const PACK_ID = 'pack_wardrobe_v7_child_garments';
const TARGET_STANDARD = 'teardown_v7_option3';
const MATERIAL_KEYS = Object.freeze(['fabric']);

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

const FIT_SPEC = Object.freeze({
  proportionClass: 'child_short_torso',
  collarStyle: 'round_rib',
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

function stripeColor(x, y, z, cx) {
  const rib = (x & 1) ? 5 : -4;
  const stitch = (y & 1) ? 2 : -2;
  const fold = Math.sin((x - cx) * 0.65) * 7 + (z - 6) * 1.1;
  const band = Math.floor(y / 2) % 4;
  if (band === 0) {
    // Muted denim-blue knit stripe
    return rgb(84 + rib + stitch + fold * 0.7, 118 + rib + stitch + fold * 0.8, 152 + rib + stitch + fold);
  }
  if (band === 2) {
    // Warm ochre-coral accent stripe
    return rgb(192 + rib + stitch + fold, 116 + rib + stitch + fold * 0.6, 86 + rib + stitch + fold * 0.5);
  }
  // Soft cream knit base stripe
  return rgb(224 + rib + stitch + fold * 0.8, 214 + rib + stitch + fold * 0.7, 194 + rib + stitch + fold * 0.6);
}

function ribTrimColor(x, y, z) {
  const rib = ((x + z) & 1) ? 8 : -7;
  return rgb(68 + rib, 98 + rib, 128 + rib);
}

function buildGrid() {
  const W = 22;
  const H = 18;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 10.5;
  const cz = 6.5;

  // Hollow striped knit shirt shell grounded at y=0
  for (let y = 0; y <= 15; y += 1) {
    const t = y / 15;
    const rx = 5.3 - t * 0.35;
    const rz = 3.9 - t * 0.25;
    for (let x = 0; x < W; x += 1) {
      for (let z = 0; z < D; z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const dist = Math.pow(Math.abs(dx), 2.15) + Math.pow(Math.abs(dz), 2.05);
        if (dist <= 1.0 && dist >= 0.44) {
          const isHem = y === 0;
          g.set(x, y, z, isHem ? ribTrimColor(x, y, z) : stripeColor(x, y, z, cx), 'fabric');
        }
      }
    }
  }

  // Proud +1v ribbed waistband hem at y=0..1
  for (let x = 4; x <= 17; x += 1) {
    for (let z = 2; z <= 11; z += 1) {
      const dx = (x - cx) / 5.75;
      const dz = (z - cz) / 4.35;
      const dist = Math.pow(Math.abs(dx), 2.15) + Math.pow(Math.abs(dz), 2.05);
      if (dist <= 1.0 && dist >= 0.72) {
        g.set(x, 0, z, ribTrimColor(x, 0, z), 'fabric');
      }
    }
  }

  // Short knit sleeves with hollow openings & closed +1v ribbed cuffs
  for (const dir of [-1, 1]) {
    for (let s = 0; s <= 5; s += 1) {
      const sx = dir === -1 ? 5 - s : 16 + s;
      if (sx < 0 || sx >= W) continue;
      const yc = 12.4 - s * 0.3;
      const r = isNaN(s) ? 2.3 : 2.4 - s * 0.08;
      const isCuff = s === 5;
      const rOut = isCuff ? 2.65 : r;
      for (let y = Math.max(0, Math.floor(yc - rOut - 1)); y <= Math.min(H - 1, Math.ceil(yc + rOut + 1)); y += 1) {
        for (let z = Math.max(0, Math.floor(cz - rOut - 1)); z <= Math.min(D - 1, Math.ceil(cz + rOut + 1)); z += 1) {
          const dy = (y - yc) / rOut;
          const dz = (z - cz) / rOut;
          const d2 = dy * dy + dz * dz;
          if (d2 <= 1.0 && d2 >= 0.28) {
            g.set(sx, y, z, isCuff ? ribTrimColor(sx, y, z) : stripeColor(sx, y + Math.floor(s / 2), z, cx), 'fabric');
          }
        }
      }
      if (isCuff) {
        // Guarantee closed top (>=12) and bottom (<=9) cuff arcs around hollow opening
        for (const czOff of [-1, 0, 1]) {
          const gz = Math.round(cz) + czOff;
          g.set(sx, 9, gz, ribTrimColor(sx, 9, gz), 'fabric');
          g.set(sx, 13, gz, ribTrimColor(sx, 13, gz), 'fabric');
        }
        for (const cyOff of [10, 11, 12]) {
          g.set(sx, cyOff, Math.round(cz) - 2, ribTrimColor(sx, cyOff, Math.round(cz) - 2), 'fabric');
          g.set(sx, cyOff, Math.round(cz) + 2, ribTrimColor(sx, cyOff, Math.round(cz) + 2), 'fabric');
        }
      }
    }
  }

  // Hollow shoulder slope
  for (let x = 6; x <= 15; x += 1) {
    for (let z = 3; z <= 10; z += 1) {
      const dx = (x - cx) / 5.0;
      const dz = (z - cz) / 3.6;
      const d = dx * dx + dz * dz;
      const hole = ((x - cx) / 2.45) ** 2 + ((z - cz) / 2.1) ** 2;
      if (d <= 1.0 && hole >= 0.9) {
        g.set(x, 15, z, stripeColor(x, 15, z, cx), 'fabric');
      }
    }
  }

  // Carve open neck cavity cleanly
  for (let y = 13; y <= 17; y += 1) {
    for (let x = 8; x <= 13; x += 1) {
      for (let z = 4; z <= 9; z += 1) {
        const dx = (x - cx) / 2.4;
        const dz = (z - cz) / 2.05;
        if (dx * dx + dz * dz <= 1.0) {
          setAir(g, x, y, z);
        }
      }
    }
  }

  // Continuous closed 6-connected oval crew-collar ring at y=16 (and seated onto y=15)
  const collarRing = [
    [9, 4], [10, 4], [11, 4], [12, 4],
    [13, 4], [13, 5], [14, 5], [14, 6], [14, 7], [14, 8], [13, 8], [13, 9],
    [12, 9], [11, 9], [10, 9], [9, 9],
    [8, 9], [8, 8], [7, 8], [7, 7], [7, 6], [7, 5], [8, 5], [8, 4],
  ];
  for (const [rx, rz] of collarRing) {
    g.set(rx, 15, rz, ribTrimColor(rx, 15, rz), 'fabric');
    g.set(rx, 16, rz, ribTrimColor(rx, 16, rz), 'fabric');
  }

  // Small +Z front chest patch pocket
  for (let x = 12; x <= 14; x += 1) {
    for (let y = 8; y <= 10; y += 1) {
      g.set(x, y, 10, ribTrimColor(x, y, 10), 'fabric');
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
  name: '童装条纹针织衫',
  nameEn: 'Child Striped Knit Shirt',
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
