import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_woven_straw_sun_hat';
export const VOXEL_SIZE = 0.0125;

const ALLOWED_MATERIALS = Object.freeze(['thatch', 'fabric']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin',
]);
const REQUIRED_BONES = Object.freeze(['head']);
const WORLD_TAGS = Object.freeze(['garment', 'common_everyday', 'headwear', 'hat']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hat', 'headwear_hat']),
    tags: WORLD_TAGS,
  }),
});

export const garmentMeta = Object.freeze({
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
  hostSlot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const furnishingMeta = Object.freeze({
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
  hostSlot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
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

function strawColor(x, y, z, ring) {
  const h = hash3(x, y, z, 37);
  const braid = Math.sin(ring * 2.2) * 0.5 + 0.5;
  const c = mixHex(0x9e7d3c, 0xd4b262, clamp(0.45 + braid * 0.35, 0, 1));
  return mixHex(c, 0xf0d78f, h * 0.38);
}

function ribbonColor(x, y, z) {
  const h = hash3(x, y, z, 79);
  return mixHex(mixHex(0x28323f, 0x3f4e61, h * 0.7), 0x586b82, h > 0.78 ? 0.4 : 0);
}

function sculpt(g) {
  const cx = 18;
  const cz = 18;
  const brimOuterR = 17.5; // 36 * 0.0125 = 0.45m wide sun hat brim
  const crownInnerRx = 8.4; // 21cm open skull cavity (fits 20cm x 21.25cm V7 head)
  const crownInnerRz = 9.0;

  // Wide gently-drooping woven golden straw brim with genuine hollow open center
  for (let z = 0; z < g.dimZ; z++) {
    for (let x = 0; x < g.dimX; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const innerNorm = Math.hypot(dx / crownInnerRx, dz / crownInnerRz);
      if (innerNorm < 1.0 || r > brimOuterR) continue;

      const tBrim = clamp((r - 8.5) / (brimOuterR - 8.5), 0, 1);
      // Slight downward droop at outer edge + subtle organic brim wave
      const wave = Math.sin(Math.atan2(dx, dz) * 3.0) * 0.45 * tBrim;
      const by = Math.round(3.0 - tBrim * 2.2 + wave);
      const yBase = Math.max(0, by);
      g.set(x, yBase, z, strawColor(x, yBase, z, r), 'thatch');
      if (tBrim < 0.7 || r > brimOuterR - 1.2) {
        g.set(x, yBase + 1, z, strawColor(x, yBase + 1, z, r + 0.5), 'thatch');
      }
    }
  }

  // Hollow open woven crown shell rising from y=3..11 (0.15m tall)
  for (let y = 3; y <= 11; y++) {
    const f = (y - 3) / 8; // 0 = base of crown, 1 = flat top dome
    const rx = (crownInnerRx + 1.1) - f * 1.1;
    const rz = (crownInnerRz + 1.1) - f * 1.1;
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const norm = Math.hypot(dx / rx, dz / rz);
        const isTop = y === 11;
        if (isTop) {
          if (norm <= 1.0) {
            g.set(x, y, z, strawColor(x, y, z, norm * 8), 'thatch');
          }
        } else {
          // Thin hollow shell wall (inner cavity stays 100% open!)
          if (norm >= 0.85 && norm <= 1.05) {
            const isRibbon = y >= 4 && y <= 5 && norm >= 0.92;
            if (isRibbon) {
              g.set(x, y, z, ribbonColor(x, y, z), 'fabric');
            } else {
              g.set(x, y, z, strawColor(x, y, z, y + norm * 3), 'thatch');
            }
          }
        }
      }
    }
  }

  // Small fabric ribbon knot on left side of crown band
  for (let dy = 0; dy <= 1; dy++) {
    g.set(cx - 10, 4 + dy, cz, ribbonColor(cx - 10, 4 + dy, cz), 'fabric');
    g.set(cx - 10, 4 + dy, cz + 1, ribbonColor(cx - 10, 4 + dy, cz + 1), 'fabric');
    g.set(cx - 10, 4 + dy, cz - 1, ribbonColor(cx - 10, 4 + dy, cz - 1), 'fabric');
  }
}

function buildWearablePayload(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  const voxels = [];
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const v = cells[x + y * _strideY + z * _strideZ];
        const slot = v >>> 24;
        if (!v || slot === 0) continue;
        voxels.push({ x, y, z, color: v & 0xffffff, material: g.materialKeys[slot - 1] });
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
    wearableParts: [{ bone: 'head', voxels }],
  };
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(37, 14, 37, VOXEL_SIZE);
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
    subKind: 'headwear',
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
  name: '编织宽檐草帽',
  nameEn: 'Woven Straw Sun Hat',
  category: 'garment',
  subKind: 'headwear',
  standardId: 'garment.headwear',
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
