import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_common_petticoat_skirt';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
];

const MAT_KEYS = ['fabric', 'soil'];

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

function buildSkirtVoxelList() {
  const voxels = [];
  const linenBase = 0x8e836e;
  const linenLight = 0xa69b84;
  const linenFold = 0x6f6654;
  const waistBand = 0x5c4f3f;
  const hemStripe = 0x6e5440;
  const mudColor = 0x5b4634;
  const mudLight = 0x705843;

  // Ankle-length (~0.76m tall -> 49 voxels at 0.015625m pitch: y = 0..48)
  // Hollow flared A-line pleated skirt with gathered waist yoke (pelvis) and side movement slits
  // notched open across lower 40% (y = 0..19).
  const totalH = 48;
  const slitTopY = 19;

  for (let y = 0; y <= totalH; y++) {
    const t = y / totalH; // 0 = hem, 1 = waist
    // Flared A-line curve: wide at hem (14x12), narrow at waist (9.5x7.2)
    const flare = Math.pow(1 - t, 1.18);
    const baseRx = 9.4 + flare * 5.2;
    const baseRz = 7.2 + flare * 4.4;
    const isWaist = y >= totalH - 4;

    const boundX = Math.ceil(baseRx + 2);
    const boundZ = Math.ceil(baseRz + 2);

    for (let z = -boundZ; z <= boundZ; z++) {
      for (let x = -boundX; x <= boundX; x++) {
        const ang = Math.atan2(z, x);
        // Genuine side movement slits across lower 40%
        if (y <= slitTopY) {
          const nearLeftSlit = Math.abs(x + baseRx) < 5.0 && Math.abs(z) <= 2;
          const nearRightSlit = Math.abs(x - baseRx) < 5.0 && Math.abs(z) <= 2;
          if (nearLeftSlit || nearRightSlit) continue;
        }

        // Vertical box pleats strongest below waist yoke
        const pleatAmp = isWaist ? 0.15 : (0.55 + (1 - t) * 0.65);
        const pleatWave = Math.sin(ang * 12);
        const rMod = pleatWave * pleatAmp;

        const rx = baseRx + rMod;
        const rz = baseRz + rMod * 0.85;
        const innerRx = Math.max(4.0, rx - 1.25);
        const innerRz = Math.max(3.0, rz - 1.22);

        const dOut = (x * x) / (rx * rx) + (z * z) / (rz * rz);
        const dIn = (x * x) / (innerRx * innerRx) + (z * z) / (innerRz * innerRz);
        if (dOut > 1.0 || dIn < 0.86) continue;

        const n = (hash3(x, y, z) - 0.5) * 16;
        const weave = ((x + y + z) & 1) === 0 ? 4 : -4;
        const foldShade = pleatWave * 14;

        let mat = 'fabric';
        let base = pleatWave > 0.2 ? linenLight : (pleatWave < -0.2 ? linenFold : linenBase);

        if (isWaist) {
          base = waistBand;
        } else if (y === 4 || y === 5 || y === 9) {
          base = hemStripe;
        } else if (y <= 3) {
          // Muddy soil-dusted bottom hem
          const splash = hash3(x * 7, y * 13, z * 11);
          if (y === 0 || splash > 0.35 + y * 0.14) {
            mat = 'soil';
            base = splash > 0.7 ? mudLight : mudColor;
          } else {
            base = linenFold;
          }
        }

        const bone = isWaist || y >= totalH - 9 ? 'pelvis' : (z >= 0 ? 'skirt_F' : 'skirt_B');
        voxels.push({
          x,
          y,
          z,
          rgb: shiftColor(base, n + weave + (isWaist ? 0 : foldShade)),
          mat,
          bone,
        });
      }
    }
  }

  // Front waist drawstring tie bow
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 5; i++) {
      const x = side * (i <= 1 ? 1 : 2);
      const y = totalH - 3 - i;
      const z = 8;
      voxels.push({
        x,
        y,
        z,
        rgb: shiftColor(linenLight, (hash3(x, y, z) - 0.5) * 14),
        mat: 'fabric',
        bone: 'pelvis',
      });
    }
  }

  return voxels;
}

function populateGrid(lodLevel = 0) {
  const list = buildSkirtVoxelList();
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
    mountSlot: 'skirt',
    voxels: list,
  }));
  return {
    id: ITEM_ID,
    rigSchema: 'voxel_v3_wearable',
    hostSlot: 'lower_outfit',
    mountSlot: 'skirt',
    mountSlots: ['skirt'],
    layer: 2,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    wearableParts,
    allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
    allowedSexes: [...ALLOWED_SEXES],
    allowedRaces: [...ALLOWED_RACES],
  };
}

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'lower_split',
  standardId: 'garment.lower.split',
  displayNameZh: '粗麻百褶长裙',
  displayNameEn: 'Coarse Linen Peasant Skirt',
  voxelPitchM: VOXEL_SIZE,
  hostSlot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: ['skirt'],
  layer: 2,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  canonicalMaterialKeys: [...MAT_KEYS],
  requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const garmentMeta = {
  id: ITEM_ID,
  subKind: 'lower_split',
  hostSlot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: ['skirt'],
  layer: 2,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  expectedComponents: 1,
  canonicalMaterialKeys: [...MAT_KEYS],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const furnishingMeta = {
  category: 'garment',
  footprint: [0.50, 0.40],
  height: 0.77,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['skirt'],
    tags: ['garment', 'lower_split', 'common_everyday', 'linen', 'skirt'],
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
  subKind: 'lower_split',
  standardId: 'garment.lower.split',
  displayNameZh: '粗麻百褶长裙',
  displayNameEn: 'Coarse Linen Peasant Skirt',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: ['skirt'],
  layer: 2,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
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
  name: 'Coarse Linen Peasant Skirt',
  nameZh: '粗麻百褶长裙',
  category: 'garment',
  subKind: 'lower_split',
  standardId: 'garment.lower.split',
  voxelSize: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: ['skirt'],
  layer: 2,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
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
