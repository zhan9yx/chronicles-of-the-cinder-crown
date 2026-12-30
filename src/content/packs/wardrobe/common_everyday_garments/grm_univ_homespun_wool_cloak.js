import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_homespun_wool_cloak';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_MATERIALS = Object.freeze(['fabric', 'iron']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
]);
const REQUIRED_BONES = Object.freeze(['chest', 'shoulder.L', 'shoulder.R']);
const WORLD_TAGS = Object.freeze(['garment', 'common_everyday', 'cape', 'cloak']);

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

function woolColor(x, y, z, isYoke, isHem, pleatWave) {
  const h = hash3(x, y, z, 31);
  const weave = ((x + y) % 2 === 0 ? 0.08 : -0.05) + ((z + y) % 3 === 0 ? 0.04 : 0);
  const baseDark = isYoke ? 0x3b3e42 : 0x4b4e53;
  const baseMid = isYoke ? 0x575b61 : 0x6b6f76;
  const baseLight = isYoke ? 0x72777e : 0x8c9096;
  let c = mixHex(baseDark, baseMid, clamp(0.45 + pleatWave * 0.4 + weave, 0, 1));
  c = mixHex(c, baseLight, clamp(h * 0.35 + (isHem ? 0.14 : 0), 0, 1));
  if (isHem) c = mixHex(c, 0x323438, 0.35);
  return c;
}

function ironColor(x, y, z) {
  const h = hash3(x, y, z, 73);
  return mixHex(mixHex(0x3a3f47, 0x6d747e, h * 0.72), 0xa8b0ba, h > 0.78 ? 0.55 : 0.12);
}

function sculpt(g) {
  const cx = 20;
  const cz = 18;
  const height = 63; // 63 * 0.015625 = 0.984m calf-length cloak

  for (let y = 0; y < height; y++) {
    const f = y / (height - 1); // 0 = hem, 1 = neck/collar
    // Gently flares toward hem, pulls in toward shoulders, tightens at collar
    const rx = f < 0.78
      ? 16.5 - f * 5.2
      : 12.4 - ((f - 0.78) / 0.22) * 5.2;
    const rz = f < 0.78
      ? 11.2 - f * 2.8
      : 9.0 - ((f - 0.78) / 0.22) * 3.2;

    // Front opening angle widens below the chest clasp
    const frontGapHalf = f > 0.85 ? 0.52 : f > 0.76 ? 0.58 : 0.65 + (0.76 - f) * 0.85;
    const isYoke = f >= 0.77;
    const isHem = y <= 2;

    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dx, dz); // 0 = +Z front, +-PI = -Z back
        if (Math.abs(ang) < frontGapHalf) continue;

        // Vertical sculpted back pleats (stronger toward hem)
        const backWeight = clamp((Math.abs(ang) - 1.1) / 2.0, 0, 1);
        const pleat = Math.sin(ang * 5.0) * (1.0 - f * 0.65) * 1.45 * backWeight;
        const asymHem = y === 0 ? Math.round(Math.sin(ang * 4.0) * 0.6) : 0;
        if (y + asymHem < 0) continue;

        const norm = Math.hypot(dx / (rx + pleat), dz / (rz + pleat * 0.7));
        const shellThick = isYoke ? 0.19 : 0.15;
        if (norm >= 1.0 - shellThick && norm <= 1.04) {
          const pleatWave = Math.sin(ang * 5.0) * 0.5 + 0.5;
          g.set(x, y, z, woolColor(x, y, z, isYoke, isHem, pleatWave), 'fabric');
        }
      }
    }
  }

  // Thick folded collar roll around neck/upper shoulders
  for (let y = 55; y <= 62; y++) {
    const f = (y - 55) / 7;
    const rx = 9.0 - f * 1.8;
    const rz = 7.2 - f * 1.4;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dx, dz);
        if (Math.abs(ang) < 0.48 && y >= 57) continue;
        const norm = Math.hypot(dx / rx, dz / rz);
        if (norm >= 0.76 && norm <= 1.08) {
          g.set(x, y, z, woolColor(x, y, z, true, false, 0.35), 'fabric');
        }
      }
    }
  }

  // Front iron penannular ring-brooch pin clasp closing the collar gap at y=53..57
  const claspY = 55;
  const claspZ = cz + 7;
  // Horizontal wool tab behind brooch so ring connects cleanly to both front edges
  for (let x = cx - 6; x <= cx + 6; x++) {
    for (let y = claspY - 1; y <= claspY + 1; y++) {
      g.set(x, y, claspZ - 1, woolColor(x, y, claspZ - 1, true, false, 0.6), 'fabric');
      g.set(x, y, claspZ, woolColor(x, y, claspZ, true, false, 0.5), 'fabric');
    }
  }
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d >= 1.1 && d <= 2.35) {
        g.set(cx + dx, claspY + dy, claspZ + 1, ironColor(cx + dx, claspY + dy, claspZ + 1), 'iron');
      }
    }
  }
  // Diagonal iron pin across the ring brooch
  for (let i = -3; i <= 3; i++) {
    g.set(cx + i, claspY + Math.round(i * 0.5), claspZ + 1, ironColor(cx + i, claspY, claspZ + 1), 'iron');
  }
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
        if (f >= 0.72 && x < cx - 5) {
          buckets['shoulder.L'].push(entryVox);
        } else if (f >= 0.72 && x > cx + 5) {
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

  let g = createCleanGrid(41, 64, 34, VOXEL_SIZE);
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
  name: '手织灰毛粗斗篷',
  nameEn: 'Homespun Wool Cloak',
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
