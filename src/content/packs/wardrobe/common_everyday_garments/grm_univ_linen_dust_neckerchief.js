import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_linen_dust_neckerchief';
export const VOXEL_SIZE = 0.0125;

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

function linenTone(baseRgb, x, y, z, pleat) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const weave = ((x ^ z) & 1) === 0 ? 4 : -4;
  return shiftColor(baseRgb, n + weave + pleat);
}

function buildNeckerchiefVoxelList() {
  const voxels = [];
  const linenMain = 0xb8ad93;
  const linenLight = 0xd0c6ac;
  const linenDust = 0x9b8f77;
  const linenTrim = 0x6f5a46;

  // Continuous 360-degree hollow folded neck loop (y = 12..17)
  for (let y = 12; y <= 17; y++) {
    const t = (y - 12) / 5;
    // Slight forward slope at front (z > 0) for bandana collar drape
    const outerR = 8.4 - t * 0.45;
    const innerR = 6.2 - t * 0.2;
    for (let z = -10; z <= 10; z++) {
      for (let x = -10; x <= 10; x++) {
        const dist = Math.hypot(x, z * 1.05);
        if (dist > outerR || dist < innerR) continue;
        const isEdge = y === 12 || y === 17;
        const pleat = Math.round(Math.sin(x * 0.9 + y * 0.7) * 6);
        const base = isEdge ? linenTrim : (z > 0 ? linenLight : linenMain);
        voxels.push({
          x,
          y,
          z,
          rgb: linenTone(base, x, y, z, pleat),
          mat: 'fabric',
          bone: y >= 15 ? 'head' : 'neck',
        });
      }
    }
  }

  // Wide pleated triangular front bib drape (y = 0..13, z = 7..10) tapering down to point at y = 0
  for (let y = 0; y <= 13; y++) {
    const frac = y / 13;
    const halfW = Math.max(0, Math.round(frac * 7.2));
    // Gentle curved outward drape over chest
    const baseZ = 7 + Math.round(Math.sin(frac * Math.PI) * 1.6 + (1 - frac) * 1.2);
    for (let x = -halfW; x <= halfW; x++) {
      const wave = Math.sin(x * 1.15) * 0.55;
      const pz = baseZ + Math.round(wave);
      const isBorder = Math.abs(x) === halfW || y === 0 || y === 1;
      const pleat = Math.round(Math.cos(x * 1.15) * 10);
      const dustFade = y < 4 ? -12 * (1 - y / 4) : 0;
      const base = isBorder ? linenTrim : (Math.abs(x) < halfW * 0.5 ? linenLight : linenDust);
      voxels.push({
        x,
        y,
        z: pz,
        rgb: linenTone(base, x, y, pz, pleat + dustFade),
        mat: 'fabric',
        bone: 'neck',
      });
      // Slight double-layer thickness near the center collar fold
      if (y >= 9 && Math.abs(x) <= halfW - 1) {
        voxels.push({
          x,
          y,
          z: pz - 1,
          rgb: linenTone(linenDust, x, y, pz - 1, pleat - 8),
          mat: 'fabric',
          bone: 'neck',
        });
      }
    }
  }

  // Rear tie knot + two short flared tail ends (z < -7, y = 11..15)
  for (let y = 13; y <= 15; y++) {
    for (let x = -1; x <= 1; x++) {
      for (let z = -9; z <= -7; z++) {
        voxels.push({
          x,
          y,
          z,
          rgb: linenTone(linenTrim, x, y, z, -4),
          mat: 'fabric',
          bone: 'neck',
        });
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 4; i++) {
      const tx = side * (1 + i);
      const ty = 13 - Math.floor(i * 0.75);
      const tz = -9 - (i >= 2 ? 1 : 0);
      voxels.push({ x: tx, y: ty, z: tz, rgb: linenTone(linenMain, tx, ty, tz, 4), mat: 'fabric', bone: 'neck' });
      if (i <= 3) {
        voxels.push({ x: tx, y: ty - 1, z: tz, rgb: linenTone(i === 3 ? linenTrim : linenDust, tx, ty - 1, tz, -6), mat: 'fabric', bone: 'neck' });
      }
    }
  }

  return voxels;
}

function populateGrid(lodLevel = 0) {
  const list = buildNeckerchiefVoxelList();
  const map = new Map();
  let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (const v of list) {
    map.set(`${v.x},${v.y},${v.z}`, v);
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
    const scale = 2;
    const sx = Math.max(1, Math.ceil((maxX - minX + 1) / scale));
    const sy = Math.max(1, Math.ceil((maxY - minY + 1) / scale));
    const sz = Math.max(1, Math.ceil((maxZ - minZ + 1) / scale));
    const g = grid(sx + 2, sy + 1, sz + 2, VOXEL_SIZE * scale);
    const seen = new Set();
    for (const v of dedup) {
      const lx = Math.floor((v.x - minX) / scale) + 1;
      const ly = Math.floor((v.y - minY) / scale);
      const lz = Math.floor((v.z - minZ) / scale) + 1;
      const k = `${lx},${ly},${lz}`;
      if (seen.has(k)) continue;
      seen.add(k);
      g.set(lx, ly, lz, v.rgb, v.mat);
    }
    return { g, voxels: dedup };
  }

  const ox = minX - 1;
  const oy = minY;
  const oz = minZ - 1;
  const g = grid(maxX - minX + 3, maxY - minY + 2, maxZ - minZ + 3, VOXEL_SIZE);
  for (const v of dedup) {
    g.set(v.x - ox, v.y - oy, v.z - oz, v.rgb, v.mat);
  }
  return { g, voxels: dedup };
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
    mountSlot: 'mask',
    voxels: list,
  }));
  return {
    id: ITEM_ID,
    rigSchema: 'voxel_v3_wearable',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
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
  subKind: 'face_accessory',
  standardId: 'garment.face_accessory',
  displayNameZh: '粗麻防汗三角巾',
  displayNameEn: 'Linen Dust Neckerchief',
  voxelPitchM: VOXEL_SIZE,
  hostSlot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: ['mask'],
  layer: 2,
  canonicalMaterialKeys: [...MAT_KEYS],
  requiredBones: ['head', 'neck'],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const garmentMeta = {
  id: ITEM_ID,
  subKind: 'face_accessory',
  hostSlot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: ['mask'],
  layer: 2,
  expectedComponents: 1,
  canonicalMaterialKeys: [...MAT_KEYS],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const furnishingMeta = {
  category: 'garment',
  footprint: [0.28, 0.28],
  height: 0.23,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['mask'],
    tags: ['garment', 'face_accessory', 'common_everyday', 'linen', 'neckerchief'],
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
  subKind: 'face_accessory',
  standardId: 'garment.face_accessory',
  displayNameZh: '粗麻防汗三角巾',
  displayNameEn: 'Linen Dust Neckerchief',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: ['mask'],
  layer: 2,
  expectedComponents: 1,
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
  build,
  buildVisual,
  createInstance,
};

export const entry = {
  id: ITEM_ID,
  name: 'Linen Dust Neckerchief',
  nameZh: '粗麻防汗三角巾',
  category: 'garment',
  subKind: 'face_accessory',
  standardId: 'garment.face_accessory',
  voxelSize: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: ['mask'],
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
