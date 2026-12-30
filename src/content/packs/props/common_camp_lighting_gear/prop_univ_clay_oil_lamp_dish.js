import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_clay_oil_lamp_dish';
export const VOXEL_SIZE = 0.00625;
export const DEFAULT_RECIPE = 'lamp_oil';
export const defaultRecipe = 'lamp_oil';
export const dryShell = true;
export const dryShellOnly = true;

const MAT_KEYS = ['tile', 'fabric'];

export const fluidContainers = [
  {
    id: 'primary_cavity',
    shape: 'hemisphere',
    capacity_ml: 180,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: 'lamp_oil',
    rim_y: +(10 * VOXEL_SIZE).toFixed(5),
    min: [-0.045, 0.0125, -0.045],
    max: [0.045, 0.0625, 0.045],
  },
];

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

function clayTone(baseRgb, x, y, z) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const wheelRing = Math.sin(y * 2.1) * 5;
  return shiftColor(baseRgb, n + wheelRing);
}

function buildOilLampVoxels() {
  const map = new Map();
  const put = (x, y, z, rgb, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, rgb, mat });
  };

  const clayMain = 0xb56d49;
  const clayLight = 0xc9825c;
  const clayDark = 0x8e5134;
  const sootRim = 0x4b3b33;
  const wickCloth = 0xd2c3a4;
  const wickChar = 0x3b302a;

  // Wheel-thrown terracotta double-spout saucer oil lamp (~0.18m x 0.085m x 0.15m at 0.00625m pitch)
  // Ring foot (y = 0..1)
  for (let y = 0; y <= 1; y++) {
    for (let z = -7; z <= 7; z++) {
      for (let x = -7; x <= 7; x++) {
        const d = Math.hypot(x, z);
        if (d <= 6.2 && d >= 4.2) {
          put(x, y, z, clayTone(clayDark, x, y, z), 'tile');
        }
      }
    }
  }

  // Hollow dry hemispherical saucer bowl (y = 2..10, 0 liquid oil voxels!)
  for (let y = 2; y <= 10; y++) {
    const t = (y - 2) / 8;
    const outerR = 6.5 + Math.sin(t * Math.PI * 0.56) * 4.2;
    const innerR = y <= 2 ? 0 : Math.max(2.0, outerR - 1.65);

    const bound = Math.ceil(outerR + 2);
    for (let z = -bound; z <= bound; z++) {
      for (let x = -bound; x <= bound; x++) {
        const d = Math.hypot(x, z);
        if (d > outerR) continue;
        if (y > 2 && d < innerR) continue;
        const isRim = y === 10;
        const base = isRim ? clayLight : (y <= 3 ? clayDark : clayMain);
        put(x, y, z, clayTone(base, x, y, z), 'tile');
      }
    }
  }

  // Slightly rolled inward lip around rim (y = 10) for authentic oil lamp bowl
  for (let k = 0; k < 64; k++) {
    const ang = (k / 64) * Math.PI * 2;
    // Skip gaps where the two pinched spouts extend
    if (Math.abs(Math.sin(ang)) < 0.25 && Math.cos(ang) > 0.7) continue;
    if (Math.abs(Math.sin(ang)) < 0.22 && Math.cos(ang) < -0.7 && Math.abs(Math.sin(ang)) > 0.1) continue;
    const rx = Math.round(Math.cos(ang) * 9.8);
    const rz = Math.round(Math.sin(ang) * 9.8);
    put(rx, 10, rz, clayTone(clayLight, rx, 10, rz), 'tile');
  }

  // Primary pinched wick spout (+x = 9..15, y = 7..11) + secondary opposite resting spout (-x = -9..-14, y = 7..10)
  for (const dir of [1, -1]) {
    const spoutLen = dir > 0 ? 6 : 5;
    for (let s = 0; s <= spoutLen; s++) {
      const px = dir * (9 + s);
      const halfZ = Math.max(1, 3 - Math.floor(s * 0.45));
      const baseY = 7 + Math.floor(s * 0.55);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Channel floor
        put(px, baseY, dz, clayTone(dir > 0 && s >= 4 ? sootRim : clayMain, px, baseY, dz), 'tile');
        // Raised pinched channel sidewalls
        if (Math.abs(dz) === halfZ) {
          put(px, baseY + 1, dz, clayTone(dir > 0 && s >= 4 ? sootRim : clayLight, px, baseY + 1, dz), 'tile');
          if (s <= 3) {
            put(px, baseY + 2, dz, clayTone(clayLight, px, baseY + 2, dz), 'tile');
          }
        }
      }
    }
  }

  // Rear curved finger loop handle on +z side, closed and solidly anchored (6-connected) at both ends into rim & bowl wall
  const handlePts = [
    [9, 10], [10, 10], [12, 10], [14, 9], [14, 7], [14, 5], [12, 4], [10, 4], [8, 4],
  ];
  for (let i = 0; i < handlePts.length - 1; i++) {
    const [z0, y0] = handlePts[i];
    const [z1, y1] = handlePts[i + 1];
    const steps = Math.max(1, Math.abs(z1 - z0) + Math.abs(y1 - y0));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const hz = Math.round(z0 + (z1 - z0) * k);
      const hy = Math.round(y0 + (y1 - y0) * k);
      put(0, hy, hz, clayTone(clayMain, 0, hy, hz), 'tile');
      put(1, hy, hz, clayTone(clayLight, 1, hy, hz), 'tile');
    }
  }

  // Braided cotton wick curving from dry empty bowl floor (x = 3, y = 3) up the primary spout (+x = 14, y = 11)
  const wickPts = [
    [3, 3, 0], [4, 3, 0], [5, 3, 0], [6, 4, 0], [7, 5, 0], [8, 6, 0],
    [9, 7, 0], [10, 8, 0], [11, 9, 0], [12, 9, 0], [13, 10, 0], [14, 11, 0],
  ];
  for (let i = 0; i < wickPts.length; i++) {
    const [wx, wy, wz] = wickPts[i];
    const isCharred = i >= wickPts.length - 2;
    put(wx, wy, wz, shiftColor(isCharred ? wickChar : wickCloth, (hash3(wx, wy, wz) - 0.5) * 14), 'fabric');
    if (i < 6) {
      put(wx, wy, wz + 1, shiftColor(wickCloth, (hash3(wx, wy, wz + 1) - 0.5) * 12), 'fabric');
    }
  }
  // Unlit dry charred wick tip stub (zero emissive voxels)
  put(14, 12, 0, shiftColor(wickChar, -8), 'fabric');

  return [...map.values()];
}

function populateGrid(lodLevel = 0) {
  const list = buildOilLampVoxels();
  let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (const v of list) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  if (lodLevel >= 1) {
    const scale = 2;
    const sx = Math.max(12, Math.ceil((maxX - minX + 1) / scale) + 2);
    const sy = Math.max(6, Math.ceil((maxY - minY + 1) / scale) + 1);
    const sz = Math.max(10, Math.ceil((maxZ - minZ + 1) / scale) + 2);
    const g = grid(sx, sy, sz, VOXEL_SIZE * scale);
    const seen = new Set();
    for (const v of list) {
      const lx = Math.floor((v.x - minX) / scale) + 1;
      const ly = Math.floor((v.y - minY) / scale);
      const lz = Math.floor((v.z - minZ) / scale) + 1;
      const k = `${lx},${ly},${lz}`;
      if (seen.has(k)) continue;
      seen.add(k);
      g.set(lx, ly, lz, v.rgb, v.mat);
    }
    return g;
  }

  const dimX = Math.max(24, maxX - minX + 3);
  const dimY = Math.max(12, maxY - minY + 2);
  const dimZ = Math.max(20, maxZ - minZ + 3);
  const ox = minX - Math.floor((dimX - (maxX - minX + 1)) / 2);
  const oy = minY;
  const oz = minZ - Math.floor((dimZ - (maxZ - minZ + 1)) / 2);
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);
  for (const v of list) {
    g.set(v.x - ox, v.y - oy, v.z - oz, v.rgb, v.mat);
  }
  return g;
}

export const furnishingMeta = {
  category: 'prop',
  standardId: 'prop.small',
  footprint: [0.19, 0.16],
  height: 0.09,
  stackable: false,
  canPlaceOnSurface: true,
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: 'lamp_oil',
  fluidContainers,
};

export const atomicSpec = {
  item: {
    mounts: ['ground', 'table'],
    tags: ['prop', 'lighting', 'common_everyday', 'clay', 'oil_lamp', 'dry_shell'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const lodLevel = opts.lodLevel ?? 0;
  const g = populateGrid(lodLevel);
  if (typeof opts.inspectGrid === 'function') {
    opts.inspectGrid(g);
  }
  const handle = finish(ITEM_ID, g, opts);
  handle.grid = g;
  return handle;
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = {
  id: ITEM_ID,
  name: 'Plain Clay Wick Oil Lamp',
  nameZh: '双嘴素陶豆油灯',
  category: 'prop',
  subKind: 'lighting',
  standardId: 'prop.small',
  voxelSize: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  dryShell: true,
  dryShellOnly: true,
  defaultRecipe: 'lamp_oil',
  fluidContainers,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];

export default entry;
