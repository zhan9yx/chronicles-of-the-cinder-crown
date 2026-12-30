import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_worn_canvas_mitts';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
];

const MAT_KEYS = ['fabric', 'fur'];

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

function canvasTone(baseRgb, x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const twill = ((x + y + z) & 1) === 0 ? 5 : -5;
  const wear = y > 13 ? 8 : y < 2 ? -10 : 0;
  return shiftColor(baseRgb, n + twill + wear);
}

function leatherTone(baseRgb, x, y, z) {
  const n = (hash3(x * 3 + 7, y * 5, z * 11) - 0.5) * 20;
  const grain = Math.sin(y * 1.1 + x * 0.7) * 5;
  return shiftColor(baseRgb, n + grain);
}

function buildWorkMittsVoxelList() {
  const voxels = [];
  const canvasMain = 0x9b8d72;
  const canvasLight = 0xb2a488;
  const canvasCuff = 0x7b6f58;
  const stitchDark = 0x5c503f;
  const palmLeather = 0x6b4b32;
  const palmScuffed = 0x7d5a3e;

  // Pair of heavy canvas work mittens with reinforced leather palm pads, separate thumb pockets,
  // and hollow open flared wrist cuffs.
  for (const side of [-1, 1]) {
    const boneHand = side < 0 ? 'hand.L' : 'hand.R';
    const boneForearm = side < 0 ? 'forearm.L' : 'forearm.R';
    const cx = side * 9;
    const cz = 0;

    // 1. Hollow flared wrist cuff (y = 0..5) + mitten palm chamber (y = 6..15) + rounded closed tip (y = 16..18)
    for (let y = 0; y <= 18; y++) {
      let rx = 3.5;
      let rz = 2.6;
      if (y <= 5) {
        // Flared cuff
        const flare = (5 - y) * 0.16;
        rx = 3.3 + flare;
        rz = 2.5 + flare * 0.7;
      } else if (y >= 15) {
        // Rounded closed mitten dome
        const t = (y - 14) / 4.4;
        const cap = Math.sqrt(Math.max(0.08, 1 - t * t));
        rx = 3.5 * cap;
        rz = 2.6 * cap;
      }
      const isHollow = y <= 15;
      const innerRx = Math.max(1.4, rx - 1.18);
      const innerRz = Math.max(1.1, rz - 1.12);
      const bone = y <= 5 ? boneForearm : boneHand;

      for (let dz = -4; dz <= 4; dz++) {
        for (let dx = -5; dx <= 5; dx++) {
          const dOut = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (dOut > 1.0) continue;
          if (isHollow) {
            const dIn = (dx * dx) / (innerRx * innerRx) + (dz * dz) / (innerRz * innerRz);
            if (dIn < 0.85) continue;
          }

          // Reinforced leather palm patch on the front face (z >= 1) from y = 6..15
          const isPalmPatch = dz >= 1 && y >= 6 && y <= 15 && Math.abs(dx) <= 2;
          // Heavy leather binding around wrist edge (y = 5)
          const isWristStrap = y === 5 && dz >= -2;

          let rgb;
          let mat = 'fabric';
          if (isPalmPatch) {
            mat = 'fur';
            const scuffed = (y >= 10 && y <= 13 && Math.abs(dx) <= 1);
            rgb = leatherTone(scuffed ? palmScuffed : palmLeather, cx + dx, y, cz + dz);
          } else if (isWristStrap) {
            mat = 'fur';
            rgb = leatherTone(palmLeather, cx + dx, y, cz + dz);
          } else if (y <= 1) {
            rgb = canvasTone(canvasCuff, cx + dx, y, cz + dz);
          } else if (y === 6 || y === 15) {
            rgb = canvasTone(stitchDark, cx + dx, y, cz + dz);
          } else {
            rgb = canvasTone(y > 11 && dz < 0 ? canvasLight : canvasMain, cx + dx, y, cz + dz);
          }
          voxels.push({ x: cx + dx, y, z: cz + dz, rgb, mat, bone });
        }
      }
    }

    // 2. Articulated separate thumb pocket protruding medially (y = 7..13)
    const tDir = -side;
    for (let i = 0; i <= 6; i++) {
      const ty = 7 + i;
      const offset = i < 3 ? 3 : 4;
      const tx = cx + tDir * offset;
      const tz = 1;
      const isCap = i === 6;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dz) > 2) continue;
          // Leave inner thumb core hollow for lower rows
          if (!isCap && dx === 0 && dz === 0 && i >= 1 && i <= 4) continue;
          const isInnerLeather = dz >= 1 || dx === tDir;
          const mat = isInnerLeather && i >= 2 ? 'fur' : 'fabric';
          const rgb = mat === 'fur'
            ? leatherTone(i >= 4 ? palmScuffed : palmLeather, tx + dx, ty, tz + dz)
            : canvasTone(i === 0 ? stitchDark : canvasMain, tx + dx, ty, tz + dz);
          voxels.push({ x: tx + dx, y: ty, z: tz + dz, rgb, mat, bone: boneHand });
        }
      }
    }
  }

  return voxels;
}

function populateGrid(lodLevel = 0) {
  const list = buildWorkMittsVoxelList();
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
  displayNameZh: '耐磨帆布劳作套',
  displayNameEn: 'Worn Canvas Work Mitts',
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
  footprint: [0.46, 0.22],
  height: 0.30,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['glove.L', 'glove.R'],
    tags: ['garment', 'gloves', 'common_everyday', 'canvas', 'work_mitts'],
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
  displayNameZh: '耐磨帆布劳作套',
  displayNameEn: 'Worn Canvas Work Mitts',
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
  name: 'Worn Canvas Work Mitts',
  nameZh: '耐磨帆布劳作套',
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
