import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_canvas_shoulder_satchel';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_AGE_COHORTS = ['young_adult', 'adult', 'middle_aged', 'elder'];
const ALLOWED_SEXES = ['male', 'female', 'unisex'];
const ALLOWED_RACES = [
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
];

const MAT_KEYS = ['fabric', 'fur', 'iron'];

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

function matTone(baseRgb, x, y, z, amp = 16) {
  return shiftColor(baseRgb, (hash3(x, y, z) - 0.5) * amp);
}

function buildSatchelVoxelList() {
  const voxels = [];
  const canvasMain = 0x8f8266;
  const canvasFlap = 0x9f9174;
  const canvasTrim = 0x6c614b;
  const leatherMain = 0x64452d;
  const leatherLight = 0x7b563a;
  const ironDark = 0x505459;
  const ironBright = 0x7b8087;

  // 1. Gusseted canvas messenger satchel resting on right hip (x = 8..14, y = 0..11, z = -6..6)
  // Hollow inside with overlapping front/top flap and leather strap closure.
  for (let y = 0; y <= 11; y++) {
    for (let z = -6; z <= 6; z++) {
      for (let x = 8; x <= 14; x++) {
        const isWall = x === 8 || x === 14 || z === -6 || z === 6 || y === 0 || y === 11;
        if (!isWall) continue;
        // Rounded bottom corners
        if (y === 0 && (Math.abs(z) === 6 || x === 14)) continue;
        if (y === 11 && x === 14 && Math.abs(z) === 6) continue;

        const isBottomReinforce = y <= 1;
        const isPiping = (y === 11 || Math.abs(z) === 6) && (x === 8 || x === 14);
        const mat = isBottomReinforce ? 'fur' : 'fabric';
        const base = isBottomReinforce ? leatherMain : (isPiping ? canvasTrim : canvasMain);
        voxels.push({
          x,
          y,
          z,
          rgb: matTone(base, x, y, z, 18),
          mat,
          bone: 'pelvis',
        });
      }
    }
  }

  // Overlapping canvas flap draped over outer (+x) face of the satchel (y = 5..12)
  for (let y = 5; y <= 12; y++) {
    for (let z = -6; z <= 6; z++) {
      if (y === 5 && Math.abs(z) >= 5) continue;
      if (y === 12) {
        // Curved top lip connecting back wall to outer flap
        for (let x = 8; x <= 14; x++) {
          voxels.push({
            x,
            y,
            z,
            rgb: matTone(Math.abs(z) === 6 ? canvasTrim : canvasFlap, x, y, z, 14),
            mat: 'fabric',
            bone: 'pelvis',
          });
        }
      } else {
        const isEdge = y === 5 || Math.abs(z) === 6;
        voxels.push({
          x: 15,
          y,
          z,
          rgb: matTone(isEdge ? canvasTrim : canvasFlap, 15, y, z, 16),
          mat: 'fabric',
          bone: 'pelvis',
        });
      }
    }
  }

  // Leather flap closure straps + iron buckle on outer face (+x = 15..16)
  for (const sz of [-3, 3]) {
    for (let y = 3; y <= 10; y++) {
      voxels.push({
        x: 15,
        y,
        z: sz,
        rgb: matTone(leatherLight, 15, y, sz, 16),
        mat: 'fur',
        bone: 'pelvis',
      });
    }
    // Iron buckle at y = 5..6
    voxels.push({ x: 16, y: 5, z: sz, rgb: matTone(ironDark, 16, 5, sz, 12), mat: 'iron', bone: 'pelvis' });
    voxels.push({ x: 16, y: 6, z: sz, rgb: matTone(ironBright, 16, 6, sz, 12), mat: 'iron', bone: 'pelvis' });
  }

  // 2. Continuous closed hollow diagonal crossbody leather shoulder strap loop
  // From left shoulder (-8, 34, 0) down across front chest (+z) and back (-z) to satchel top rings (11, 11, +-5)
  const sampleStrap = (t, sideZ) => {
    // t = 0 at left shoulder peak, t = 1 at satchel attachment ring
    const x = -8 + t * 19;
    const y = 34 - Math.pow(t, 1.08) * 23;
    const archZ = Math.sin(t * Math.PI) * 9.5 + (1 - t) * 1.0 + t * 5.0;
    const z = sideZ * archZ;
    return [x, y, z];
  };

  for (const sideZ of [-1, 1]) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [fx, fy, fz] = sampleStrap(t, sideZ);
      const px = Math.round(fx);
      const py = Math.round(fy);
      const pz = Math.round(fz);
      const bone = py >= 23 ? 'chest' : (py >= 14 ? 'spine' : 'pelvis');

      // Strap width (2 voxels wide)
      for (let w = 0; w <= 1; w++) {
        const sy = py + (t < 0.15 ? 0 : w);
        const sx = px + (t < 0.15 ? w : 0);
        // Iron adjustment buckle on front chest strap around t = 0.45..0.52
        const isBuckle = sideZ === 1 && t >= 0.44 && t <= 0.51;
        const mat = isBuckle ? 'iron' : 'fur';
        const base = isBuckle ? (w === 0 ? ironDark : ironBright) : (w === 0 ? leatherMain : leatherLight);
        voxels.push({
          x: sx,
          y: sy,
          z: pz,
          rgb: matTone(base, sx, sy, pz, 14),
          mat,
          bone,
        });
      }
    }
  }

  // Iron attachment D-rings connecting strap ends cleanly into satchel sides (y = 11, z = +-5..6)
  for (const sz of [-6, 6]) {
    voxels.push({ x: 11, y: 12, z: sz, rgb: matTone(ironBright, 11, 12, sz, 10), mat: 'iron', bone: 'pelvis' });
    voxels.push({ x: 11, y: 11, z: sz, rgb: matTone(ironDark, 11, 11, sz, 10), mat: 'iron', bone: 'pelvis' });
  }

  // Ensure left shoulder strap top smoothly bridges front & back arcs
  for (let z = -2; z <= 2; z++) {
    voxels.push({ x: -8, y: 34, z, rgb: matTone(leatherMain, -8, 34, z, 12), mat: 'fur', bone: 'chest' });
    voxels.push({ x: -7, y: 34, z, rgb: matTone(leatherLight, -7, 34, z, 12), mat: 'fur', bone: 'chest' });
  }

  return voxels;
}

function populateGrid(lodLevel = 0) {
  const list = buildSatchelVoxelList();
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
    mountSlot: 'back_accessory',
    voxels: list,
  }));
  return {
    id: ITEM_ID,
    rigSchema: 'voxel_v3_wearable',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'back_accessory',
    mountSlots: ['back_accessory'],
    layer: 3,
    wearableParts,
    allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
    allowedSexes: [...ALLOWED_SEXES],
    allowedRaces: [...ALLOWED_RACES],
  };
}

export const GARMENT_DESCRIPTOR = {
  id: ITEM_ID,
  category: 'garment',
  subKind: 'back_accessory',
  standardId: 'garment.cloak',
  displayNameZh: '斜挎旧帆布邮包',
  displayNameEn: 'Canvas Crossbody Satchel',
  voxelPitchM: VOXEL_SIZE,
  hostSlot: 'cloak_backpiece',
  mountSlot: 'back_accessory',
  mountSlots: ['back_accessory'],
  layer: 3,
  canonicalMaterialKeys: [...MAT_KEYS],
  requiredBones: ['chest', 'spine', 'pelvis'],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const garmentMeta = {
  id: ITEM_ID,
  subKind: 'back_accessory',
  hostSlot: 'cloak_backpiece',
  mountSlot: 'back_accessory',
  mountSlots: ['back_accessory'],
  layer: 3,
  expectedComponents: 1,
  canonicalMaterialKeys: [...MAT_KEYS],
  allowedAgeCohorts: [...ALLOWED_AGE_COHORTS],
  allowedSexes: [...ALLOWED_SEXES],
  allowedRaces: [...ALLOWED_RACES],
};

export const furnishingMeta = {
  category: 'garment',
  footprint: [0.40, 0.36],
  height: 0.56,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['back_accessory'],
    tags: ['garment', 'back_accessory', 'common_everyday', 'canvas', 'satchel'],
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
  subKind: 'back_accessory',
  standardId: 'garment.cloak',
  displayNameZh: '斜挎旧帆布邮包',
  displayNameEn: 'Canvas Crossbody Satchel',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'cloak_backpiece',
  mountSlot: 'back_accessory',
  mountSlots: ['back_accessory'],
  layer: 3,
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
  name: 'Canvas Crossbody Satchel',
  nameZh: '斜挎旧帆布邮包',
  category: 'garment',
  subKind: 'back_accessory',
  standardId: 'garment.cloak',
  voxelSize: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  hostSlot: 'cloak_backpiece',
  mountSlot: 'back_accessory',
  mountSlots: ['back_accessory'],
  layer: 3,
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
