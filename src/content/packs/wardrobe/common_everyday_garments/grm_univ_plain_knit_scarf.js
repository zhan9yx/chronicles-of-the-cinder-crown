import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_plain_knit_scarf';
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

function knitTone(baseRgb, x, y, z, ribPhase) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const rib = ribPhase ? 9 : -9;
  return shiftColor(baseRgb, n + rib);
}

function buildScarfVoxelList() {
  const voxels = [];
  const woolMain = 0x8b6c52;
  const woolLight = 0xa38266;
  const woolStripe = 0xc2b298;
  const woolDark = 0x674e3a;

  // Continuous 360-degree hollow ribbed-knit collar ring (~0.16m inner opening at 0.0125m pitch = ~6.4 voxels radius)
  // Collar sits at y = 18..26; two unequal fringed scarf tails drape down front chest (z > 0) to y = 0.
  const cyMin = 18;
  const cyMax = 26;
  for (let y = cyMin; y <= cyMax; y++) {
    const t = (y - cyMin) / (cyMax - cyMin);
    const bulge = Math.sin(t * Math.PI) * 0.9;
    const outerR = 9.0 + bulge;
    const innerR = 6.3 + bulge * 0.25;
    for (let z = -11; z <= 11; z++) {
      for (let x = -11; x <= 11; x++) {
        const dist = Math.hypot(x, z * 1.04);
        if (dist > outerR || dist < innerR) continue;
        // Subtle knit wrap overlap fold in front-right
        const angle = Math.atan2(z, x);
        const ribPhase = Math.round((angle + Math.PI) * 9) % 2 === 0;
        let base = woolMain;
        if (y === cyMin || y === cyMax) base = woolDark;
        else if (y === cyMin + 2 || y === cyMax - 2) base = woolStripe;
        else if (ribPhase) base = woolLight;
        voxels.push({
          x,
          y,
          z,
          rgb: knitTone(base, x, y, z, ribPhase),
          mat: 'fabric',
          bone: y >= 22 ? 'head' : 'neck',
        });
      }
    }
  }

  // Front knot / tuck bridge connecting collar down into both tails
  for (let y = 16; y <= 21; y++) {
    for (let x = -4; x <= 4; x++) {
      for (let z = 7; z <= 10; z++) {
        if (Math.abs(x) === 4 && z === 10) continue;
        const ribPhase = (x + 10) % 2 === 0;
        voxels.push({
          x,
          y,
          z,
          rgb: knitTone(z === 10 ? woolLight : woolDark, x, y, z, ribPhase),
          mat: 'fabric',
          bone: 'neck',
        });
      }
    }
  }

  // Left long fringed tail (x = -4..0, y = 0..17, gentle sway forward)
  for (let y = 2; y <= 17; y++) {
    const t = (17 - y) / 15;
    const swayZ = 9 + Math.round(Math.sin(t * Math.PI * 0.65) * 1.4);
    const swayX = -2 - Math.round(t * 1.1);
    const isStripe = y === 5 || y === 6 || y === 12;
    for (let w = -2; w <= 2; w++) {
      const px = swayX + w;
      const ribPhase = (w + 10) % 2 === 0;
      const base = isStripe ? woolStripe : (ribPhase ? woolLight : woolMain);
      for (let thick = 0; thick <= 1; thick++) {
        const pz = swayZ + thick;
        voxels.push({
          x: px,
          y,
          z: pz,
          rgb: knitTone(thick === 0 ? woolDark : base, px, y, pz, ribPhase),
          mat: 'fabric',
          bone: 'neck',
        });
      }
    }
  }
  // Left tail fringes grounded at y = 0..1
  for (let w = -2; w <= 2; w += 2) {
    const px = -3 + w;
    const pz = 10;
    voxels.push({ x: px, y: 1, z: pz, rgb: knitTone(woolStripe, px, 1, pz, true), mat: 'fabric', bone: 'neck' });
    voxels.push({ x: px, y: 0, z: pz, rgb: knitTone(woolDark, px, 0, pz, false), mat: 'fabric', bone: 'neck' });
  }

  // Right shorter fringed tail (x = 1..5, y = 4..17, slightly overlapping in front)
  for (let y = 6; y <= 17; y++) {
    const t = (17 - y) / 11;
    const swayZ = 9 + Math.round(Math.sin(t * Math.PI * 0.5) * 0.9);
    const swayX = 3 + Math.round(t * 1.0);
    const isStripe = y === 8 || y === 9;
    for (let w = -2; w <= 2; w++) {
      const px = swayX + w;
      const ribPhase = (w + 10) % 2 === 0;
      const base = isStripe ? woolStripe : (ribPhase ? woolLight : woolMain);
      for (let thick = 0; thick <= 1; thick++) {
        const pz = swayZ + thick + (y >= 14 ? 0 : 1);
        voxels.push({
          x: px,
          y,
          z: pz,
          rgb: knitTone(thick === 0 ? woolDark : base, px, y, pz, ribPhase),
          mat: 'fabric',
          bone: 'neck',
        });
      }
    }
  }
  // Right tail fringes at y = 4..5
  for (let w = -2; w <= 2; w += 2) {
    const px = 4 + w;
    const pz = 11;
    voxels.push({ x: px, y: 5, z: pz, rgb: knitTone(woolStripe, px, 5, pz, true), mat: 'fabric', bone: 'neck' });
    voxels.push({ x: px, y: 4, z: pz, rgb: knitTone(woolDark, px, 4, pz, false), mat: 'fabric', bone: 'neck' });
  }

  return voxels;
}

function populateGrid(lodLevel = 0) {
  const list = buildScarfVoxelList();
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
  displayNameZh: '素色手织长围巾',
  displayNameEn: 'Plain Knit Wool Scarf',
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
  footprint: [0.30, 0.30],
  height: 0.34,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['mask'],
    tags: ['garment', 'face_accessory', 'common_everyday', 'wool', 'scarf'],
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
  displayNameZh: '素色手织长围巾',
  displayNameEn: 'Plain Knit Wool Scarf',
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
  name: 'Plain Knit Wool Scarf',
  nameZh: '素色手织长围巾',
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
