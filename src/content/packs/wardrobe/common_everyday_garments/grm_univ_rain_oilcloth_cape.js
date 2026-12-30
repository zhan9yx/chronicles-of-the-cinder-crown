import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_rain_oilcloth_cape';
export const VOXEL_SIZE = 0.015625;

// Remap oilcloth waterproof coating to canonical 'glaze' (never 'oil') paired with matte 'fabric'
const ALLOWED_MATERIALS = Object.freeze(['fabric', 'glaze']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
]);
const REQUIRED_BONES = Object.freeze(['chest', 'shoulder.L', 'shoulder.R']);
const WORLD_TAGS = Object.freeze(['garment', 'common_everyday', 'cape', 'rain_cape']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['cape', 'cloak_backpiece']),
    tags: WORLD_TAGS,
  }),
});

export const garmentMeta = Object.freeze({
  category: 'garment',
  subKind: 'cape',
  standardId: 'garment.cloak',
  hostSlot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const furnishingMeta = Object.freeze({
  category: 'garment',
  subKind: 'cape',
  standardId: 'garment.cloak',
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  category: 'garment',
  subKind: 'cape',
  standardId: 'garment.cloak',
  hostSlot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  const primary = ALLOWED_MATERIALS[0];
  g.materialKeys = [primary];
  g._matIndexByKey = new Map([[primary, 1]]);
  return g;
}

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY > 0 && minY < dimY) {
    const ng = createCleanGrid(dimX, dimY, dimZ, g.voxelSizeMeters);
    for (let y = minY; y < dimY; y++) {
      for (let z = 0; z < dimZ; z++) {
        for (let x = 0; x < dimX; x++) {
          const v = cells[x + y * _strideY + z * _strideZ];
          const slot = v >>> 24;
          if (!v || slot === 0) continue;
          ng.set(x, y - minY, z, v & 0xffffff, g.materialKeys[slot - 1]);
        }
      }
    }
    return ng;
  }
  return g;
}

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = createCleanGrid(nw, nh, nd, src.voxelSizeMeters * 2);
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        let pickRgb = 0, pickMat = null, bestCount = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy++) {
          const sy = y * 2 + oy;
          if (sy >= dimY) continue;
          for (let oz = 0; oz < 2; oz++) {
            const sz = z * 2 + oz;
            if (sz >= dimZ) continue;
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              if (sx >= dimX) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              const slot = v >>> 24;
              if (!v || slot === 0) continue;
              const mk = src.materialKeys[slot - 1];
              const c = (counts.get(mk) || 0) + 1;
              counts.set(mk, c);
              if (c > bestCount) {
                bestCount = c;
                pickMat = mk;
                pickRgb = v & 0xffffff;
              }
            }
          }
        }
        if (pickMat) dst.set(x, y, z, pickRgb, pickMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function waxedColor(x, y, z, isUpperTier, wave) {
  const h = hash3(x, y, z, 43);
  const sheen = Math.sin(x * 0.4 + y * 0.5) * 0.5 + 0.5;
  const dark = isUpperTier ? 0x2b312d : 0x383226;
  const mid = isUpperTier ? 0x454f47 : 0x5c4a32;
  const hi = isUpperTier ? 0x67756a : 0x876b44;
  let c = mixHex(dark, mid, clamp(0.45 + wave * 0.35 + sheen * 0.2, 0, 1));
  return mixHex(c, hi, h * 0.38);
}

function fabricTrimColor(x, y, z, isTie) {
  const h = hash3(x, y, z, 83);
  const a = isTie ? 0x4d3a27 : 0x34312d;
  const b = isTie ? 0x7c6244 : 0x544e47;
  return mixHex(a, b, clamp(0.4 + h * 0.5, 0, 1));
}

function sculpt(g) {
  const cx = 20;
  const cz = 18;
  const height = 34; // 34 * 0.015625 = 0.531m elbow-length flared capelet

  // Main lower flared rain cape body (y=0..29)
  for (let y = 0; y <= 29; y++) {
    const f = y / 29;
    const rx = 17.2 - f * 8.2;
    const rz = 12.2 - f * 5.2;
    const frontGap = f > 0.8 ? 0.42 : 0.48 + (0.8 - f) * 0.35;
    const isHem = y <= 1;

    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dx, dz);
        if (Math.abs(ang) < frontGap) continue;
        const ripple = Math.sin(ang * 6.0) * (1.0 - f * 0.6) * 1.1;
        const norm = Math.hypot(dx / (rx + ripple), dz / (rz + ripple * 0.7));
        if (norm >= 0.80 && norm <= 1.04) {
          const isOuter = norm >= 0.90;
          const wave = Math.sin(ang * 6.0) * 0.5 + 0.5;
          if (isHem || !isOuter) {
            g.set(x, y, z, fabricTrimColor(x, y, z, false), 'fabric');
          } else {
            g.set(x, y, z, waxedColor(x, y, z, false, wave), 'glaze');
          }
        }
      }
    }
  }

  // Overlapping rain-shedding upper shoulder tier (y=17..33)
  for (let y = 17; y <= 33; y++) {
    const f = (y - 17) / 16;
    const rx = 15.6 - f * 8.8;
    const rz = 11.4 - f * 5.8;
    const frontGap = f > 0.78 ? 0.36 : 0.44 + (0.78 - f) * 0.25;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dx, dz);
        if (Math.abs(ang) < frontGap) continue;
        const norm = Math.hypot(dx / rx, dz / rz);
        if (norm >= 0.83 && norm <= 1.06) {
          const wave = Math.sin(ang * 5.0) * 0.5 + 0.5;
          const isEdge = y === 17;
          if (isEdge) {
            g.set(x, y, z, fabricTrimColor(x, y, z, false), 'fabric');
          } else {
            g.set(x, y, z, waxedColor(x, y, z, true, wave), 'glaze');
          }
        }
      }
    }
  }

  // Matte fabric throat collar tie across front gap (y=28..31)
  const tieZ = cz + 6;
  for (let x = cx - 4; x <= cx + 4; x++) {
    g.set(x, 29, tieZ, fabricTrimColor(x, 29, tieZ, true), 'fabric');
    g.set(x, 30, tieZ, fabricTrimColor(x, 30, tieZ, true), 'fabric');
  }
  // Hanging knot tie cords
  for (let y = 24; y <= 29; y++) {
    g.set(cx - 1, y, tieZ + 1, fabricTrimColor(cx - 1, y, tieZ + 1, true), 'fabric');
    g.set(cx + 1, y, tieZ + 1, fabricTrimColor(cx + 1, y, tieZ + 1, true), 'fabric');
  }
  g.set(cx, 29, tieZ + 1, fabricTrimColor(cx, 29, tieZ + 1, true), 'fabric');
}

function buildWearablePayload(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  const buckets = {
    chest: [],
    'shoulder.L': [],
    'shoulder.R': [],
  };
  const cx = dimX / 2;
  for (let y = 0; y < dimY; y++) {
    const f = y / Math.max(1, dimY - 1);
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const v = cells[x + y * _strideY + z * _strideZ];
        const slot = v >>> 24;
        if (!v || slot === 0) continue;
        const entryVox = { x, y, z, color: v & 0xffffff, material: g.materialKeys[slot - 1] };
        if (f >= 0.55 && x < cx - 5) {
          buckets['shoulder.L'].push(entryVox);
        } else if (f >= 0.55 && x > cx + 5) {
          buckets['shoulder.R'].push(entryVox);
        } else {
          buckets.chest.push(entryVox);
        }
      }
    }
  }
  return {
    id: ITEM_ID,
    rigSchema: 'voxel_v3_wearable',
    hostSlot: garmentMeta.hostSlot,
    mountSlot: garmentMeta.mountSlot,
    mountSlots: garmentMeta.mountSlots,
    layer: garmentMeta.layer,
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: ALLOWED_MATERIALS,
    allowedAgeCohorts: ALLOWED_AGE_COHORTS,
    allowedSexes: ALLOWED_SEXES,
    allowedRaces: ALLOWED_RACES,
    wearableParts: REQUIRED_BONES.map((bone) => ({ bone, voxels: buckets[bone] })),
  };
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(41, 36, 32, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  if (typeof opts.inspectGrid === 'function') {
    opts.inspectGrid(g);
  }
  return finish(id, g, opts, {
    category: 'garment',
    subKind: 'cape',
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
    garmentMeta,
    furnishingMeta,
  });
}

export function buildVisual(ctx = {}) {
  if (ctx && ctx.mode === 'wearable') {
    let g = null;
    build(ITEM_ID, { lodLevel: 0, inspectGrid: (gr) => { g = gr; } }, ctx);
    return buildWearablePayload(g);
  }
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_garments',
  name: '油布防雨短披肩',
  nameEn: 'Oilcloth Rain Shoulder Cape',
  category: 'garment',
  subKind: 'cape',
  standardId: 'garment.cloak',
  hostSlot: garmentMeta.hostSlot,
  mountSlot: garmentMeta.mountSlot,
  mountSlots: garmentMeta.mountSlots,
  layer: garmentMeta.layer,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  worldTags: WORLD_TAGS,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
