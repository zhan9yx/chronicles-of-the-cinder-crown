import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_cloth_hand_wraps';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
];

const MAT_KEYS = ['fabric'];

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgbHex(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function shiftColor(baseRgb, delta) {
  return rgbHex(
    ((baseRgb >>> 16) & 255) + delta,
    ((baseRgb >>> 8) & 255) + delta,
    (baseRgb & 255) + delta,
  );
}

function weaveTone(baseRgb, x, y, z, bandPhase) {
  const n = hash3(x, y, z) - 0.5;
  const warp = ((x + z) & 1) === 0 ? 5 : -5;
  const seam = bandPhase < 0.14 || bandPhase > 0.88 ? -16 : 0;
  const stain = y < 5 ? -6 * (1 - y / 5) : 0;
  return shiftColor(baseRgb, n * 16 + warp + seam + stain);
}

function buildHandWrapVoxelList() {
  const voxels = [];
  const rawCotton = 0xd2c3a4;
  const warmLinen = 0xc3b18f;
  const shadowCord = 0x9b896a;
  const sweatDark = 0xa99574;

  // Two symmetrical forearm-to-knuckle spiral cloth wraps centered at wx = -8 and wx = +8.
  for (const side of [-1, 1]) {
    const boneHand = side < 0 ? 'hand.L' : 'hand.R';
    const boneForearm = side < 0 ? 'forearm.L' : 'forearm.R';
    const cx = side * 8;
    const cz = 0;

    // 1. Hollow spiral bandage tube from wrist cuff (y = 0) to knuckles (y = 14)
    for (let y = 0; y <= 14; y++) {
      const t = y / 14;
      // Slightly wider oval at upper forearm (y=0..4) and knuckle wrap (y=10..14), narrower at wrist
      const wristDip = Math.exp(-Math.pow((t - 0.42) / 0.22, 2)) * 0.45;
      const rx = 3.2 - wristDip + (t > 0.7 ? 0.35 : 0);
      const rz = 2.6 - wristDip * 0.6 + (t > 0.72 ? 0.25 : 0);
      const innerRx = Math.max(1.5, rx - 1.15);
      const innerRz = Math.max(1.15, rz - 1.12);
      const bone = y <= 6 ? boneForearm : boneHand;

      for (let dz = -4; dz <= 4; dz++) {
        for (let dx = -5; dx <= 5; dx++) {
          const dOut = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          const dIn = (dx * dx) / (innerRx * innerRx) + (dz * dz) / (innerRz * innerRz);
          if (dOut <= 1.0 && dIn >= 0.88) {
            const ang = Math.atan2(dz, dx);
            const spiral = ((y * 0.42 + (ang / Math.PI) * 1.15 * side) % 1 + 1) % 1;
            // Subtle overlapping ridge on spiral turns
            const isRidge = spiral > 0.42 && spiral < 0.78;
            let base = isRidge ? rawCotton : warmLinen;
            if (y <= 1) base = sweatDark;
            if (y === 0 && (Math.abs(dx) + Math.abs(dz)) % 2 === 0) base = shadowCord;
            // Small open gap between knuckles on the top edge (y = 14) for breathable finger wrap look
            if (y === 14 && dz > 0 && Math.abs(dx) < 2 && ((dx + 2) % 2 === 0)) continue;
            voxels.push({
              x: cx + dx,
              y,
              z: cz + dz,
              rgb: weaveTone(base, cx + dx, y, cz + dz, spiral),
              mat: 'fabric',
              bone,
            });
          }
        }
      }
    }

    // 2. Spiral cross-strap over the back of the hand (y = 7..13, z > 0)
    for (let y = 7; y <= 13; y++) {
      const dx = Math.round(((y - 10) * 0.55) * side);
      for (let w = -1; w <= 1; w++) {
        const px = cx + dx + w;
        const pz = 3;
        voxels.push({
          x: px,
          y,
          z: pz,
          rgb: weaveTone(rawCotton, px, y, pz, (y * 0.27) % 1),
          mat: 'fabric',
          bone: boneHand,
        });
      }
    }

    // 3. Separate thumb-loop wrap protruding medially (facing inward toward center)
    const txDir = -side;
    for (let i = 0; i <= 3; i++) {
      const ty = 8 + i;
      const tx = cx + txDir * (3 + (i >= 2 ? 1 : 0));
      for (let dz = -1; dz <= 1; dz++) {
        const isRingEdge = i === 0 || i === 3 || Math.abs(dz) === 1;
        if (!isRingEdge && i === 2 && dz === 0) continue; // open thumb hole
        voxels.push({
          x: tx,
          y: ty,
          z: cz + dz + 1,
          rgb: weaveTone(i === 3 ? shadowCord : warmLinen, tx, ty, cz + dz + 1, (i * 0.35) % 1),
          mat: 'fabric',
          bone: boneHand,
        });
      }
    }

    // 4. Tucked wrist tie knot + short hanging linen end at outer wrist (y = 1..3)
    const kx = cx + side * 3;
    for (let ky = 1; ky <= 3; ky++) {
      voxels.push({
        x: kx,
        y: ky,
        z: 1,
        rgb: weaveTone(shadowCord, kx, ky, 1, 0.25),
        mat: 'fabric',
        bone: boneForearm,
      });
    }
    voxels.push({ x: kx + side, y: 2, z: 1, rgb: weaveTone(rawCotton, kx + side, 2, 1, 0.5), mat: 'fabric', bone: boneForearm });
    voxels.push({ x: kx + side, y: 1, z: 1, rgb: weaveTone(warmLinen, kx + side, 1, 1, 0.3), mat: 'fabric', bone: boneForearm });
  }

  return voxels;
}

function populateGrid(lodLevel = 0) {
  const list = buildHandWrapVoxelList();
  // Deduplicate keeping last write (mirrors voxel stamping semantics)
  const map = new Map();
  let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (const v of list) {
    const key = `${v.x},${v.y},${v.z}`;
    map.set(key, v);
  }
  const dedup = [...map.values()];
  for (const v of dedup) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  if (lodLevel >= 1) {
    const ox = minX;
    const oy = minY;
    const oz = minZ;
    const scale = 2;
    const sx = Math.max(1, Math.ceil((maxX - minX + 1) / scale));
    const sy = Math.max(1, Math.ceil((maxY - minY + 1) / scale));
    const sz = Math.max(1, Math.ceil((maxZ - minZ + 1) / scale));
    const g = grid(sx + 2, sy + 1, sz + 2, VOXEL_SIZE * scale);
    const seen = new Set();
    for (const v of dedup) {
      const lx = Math.floor((v.x - ox) / scale) + 1;
      const ly = Math.floor((v.y - oy) / scale);
      const lz = Math.floor((v.z - oz) / scale) + 1;
      const k = `${lx},${ly},${lz}`;
      if (seen.has(k)) continue;
      seen.add(k);
      g.set(lx, ly, lz, v.rgb, v.mat);
    }
    return { g, voxels: dedup, ox, oy, oz };
  }

  const ox = minX - 1;
  const oy = minY;
  const oz = minZ - 1;
  const dimX = maxX - minX + 3;
  const dimY = maxY - minY + 2;
  const dimZ = maxZ - minZ + 3;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);
  for (const v of dedup) {
    g.set(v.x - ox, v.y - oy, v.z - oz, v.rgb, v.mat);
  }
  return { g, voxels: dedup, ox, oy, oz };
}

function buildWearableObject() {
  const { voxels } = populateGrid(0);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push({ x: v.x, y: v.y, z: v.z, color: v.rgb, matKey: v.mat });
  }
  const wearableParts = [...byBone.entries()].map(([bone, list]) => ({
    bone,
    mountSlot: bone.endsWith('.L') ? 'glove.L' : 'glove.R',
    voxels: list,
  }));
  return {
    id: ITEM_ID,
    rigSchema: 'voxel_v3_wearable',
    hostSlot: 'gloves',
    mountSlot: 'glove.L',
    mountSlots: ['glove.L', 'glove.R'],
    layer: 2,
    wearableParts,
    allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
    allowedSexes: [...ALLOWED_SEXES],
    allowedRaces: [...ALLOWED_RACES],
  };
}

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'gloves',
  standardId: 'garment.gloves',
  displayNameZh: '粗棉绑手护布',
  displayNameEn: 'Cloth Hand Wraps',
  voxelPitchM: VOXEL_SIZE,
  hostSlot: 'gloves',
  mountSlot: 'glove.L',
  mountSlots: ['glove.L', 'glove.R'],
  layer: 2,
  canonicalMaterialKeys: [...MAT_KEYS],
  requiredBones: ['forearm.L', 'hand.L', 'forearm.R', 'hand.R'],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const garmentMeta = {
  id: ITEM_ID,
  subKind: 'gloves',
  hostSlot: 'gloves',
  mountSlot: 'glove.L',
  mountSlots: ['glove.L', 'glove.R'],
  layer: 2,
  expectedComponents: 2,
  canonicalMaterialKeys: [...MAT_KEYS],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const furnishingMeta = {
  category: 'garment',
  footprint: [0.4, 0.2],
  height: 0.24,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['glove.L', 'glove.R'],
    tags: ['garment', 'gloves', 'common_everyday', 'cloth', 'wraps'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const lodLevel = opts.lodLevel ?? 0;
  const { g } = populateGrid(lodLevel);
  if (typeof opts.inspectGrid === 'function') {
    opts.inspectGrid(g);
  }
  const handle = finish(ITEM_ID, g, opts);
  handle.grid = g;
  return handle;
}

export function buildVisual(opts = {}) {
  if (opts && opts.mode === 'wearable') {
    return buildWearableObject();
  }
  return build(opts);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'gloves',
  standardId: 'garment.gloves',
  displayNameZh: '粗棉绑手护布',
  displayNameEn: 'Cloth Hand Wraps',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'gloves',
  mountSlot: 'glove.L',
  mountSlots: ['glove.L', 'glove.R'],
  layer: 2,
  expectedComponents: 2,
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
  build,
  buildVisual,
  createInstance,
};

export const entry = {
  id: ITEM_ID,
  name: 'Cloth Hand Wraps',
  nameZh: '粗棉绑手护布',
  category: 'garment',
  subKind: 'gloves',
  standardId: 'garment.gloves',
  voxelSize: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'gloves',
  mountSlot: 'glove.L',
  mountSlots: ['glove.L', 'glove.R'],
  layer: 2,
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  descriptor: GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];

export default entry;
