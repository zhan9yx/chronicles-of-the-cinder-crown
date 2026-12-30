import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_charcoal_brazier_pan';
export const VOXEL_SIZE = 0.0125;

const MAT_KEYS = ['iron', 'soil'];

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

function ironTone(baseRgb, x, y, z) {
  return shiftColor(baseRgb, (hash3(x, y, z) - 0.5) * 16);
}

function ashTone(baseRgb, x, y, z) {
  return shiftColor(baseRgb, (hash3(x * 3, y * 7, z * 5) - 0.5) * 22);
}

function buildBrazierVoxels() {
  const map = new Map();
  const put = (x, y, z, rgb, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, rgb, mat });
  };

  const ironDark = 0x3b3f44;
  const ironMid = 0x52575e;
  const ironRim = 0x676d75;
  const charcoal = 0x262423;
  const charcoalMid = 0x383533;
  const ashLight = 0x6a6764;

  // Low portable forged iron charcoal brazier pan (~0.42m x 0.22m x 0.40m at 0.0125m pitch)
  // Pan bowl sits on 3 splayed forged iron legs at y = 6..15.
  for (let y = 6; y <= 15; y++) {
    const t = (y - 6) / 9; // 0 = bottom, 1 = flared rim
    const outerR = 9.5 + Math.pow(t, 0.85) * 5.2;
    const innerR = y <= 7 ? 0 : outerR - 1.5;

    const bound = Math.ceil(outerR + 2);
    for (let z = -bound; z <= bound; z++) {
      for (let x = -bound; x <= bound; x++) {
        const dist = Math.hypot(x, z);
        if (dist > outerR) continue;
        if (y > 7 && dist < innerR) continue;

        // Pierced draft slots evenly spaced around the upper pan wall (y = 11..13)
        if (y >= 11 && y <= 13) {
          const ang = (Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2);
          const sector = (ang / (Math.PI * 2)) * 12;
          const frac = sector - Math.floor(sector);
          if (frac > 0.36 && frac < 0.64) continue;
        }

        const isRim = y === 15;
        const isLipEdge = y === 14 && dist > outerR - 1.1;
        const base = isRim ? ironRim : (isLipEdge || y === 6 ? ironDark : ironMid);
        put(x, y, z, ironTone(base, x, y, z), 'iron');
      }
    }
  }

  // Thick rolled top rim flare at y = 15
  for (let k = 0; k < 96; k++) {
    const ang = (k / 96) * Math.PI * 2;
    const rx = Math.round(Math.cos(ang) * 15.2);
    const rz = Math.round(Math.sin(ang) * 15.2);
    put(rx, 15, rz, ironTone(ironRim, rx, 15, rz), 'iron');
  }

  // 3 splayed forged iron tripod legs anchored cleanly into the bowl bottom (y = 8) down to y = 0
  for (let li = 0; li < 3; li++) {
    const ang = (li / 3) * Math.PI * 2 + 0.3;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    for (let y = 0; y <= 8; y++) {
      const t = (8 - y) / 8; // 0 = bowl socket, 1 = foot on ground
      const rad = 8.2 + t * 4.0;
      const lx = Math.round(cos * rad);
      const lz = Math.round(sin * rad);
      put(lx, y, lz, ironTone(ironDark, lx, y, lz), 'iron');
      // Foot pad widened at y = 0..1
      if (y <= 1) {
        put(lx + Math.round(cos), y, lz + Math.round(sin), ironTone(ironMid, lx + 1, y, lz), 'iron');
        put(lx - Math.round(sin), y, lz + Math.round(cos), ironTone(ironDark, lx, y, lz + 1), 'iron');
      } else {
        put(lx - Math.round(sin * 0.7), y, lz + Math.round(cos * 0.7), ironTone(ironMid, lx, y, lz), 'iron');
      }
    }
  }

  // Riveted side drop-ring handles on -x and +x faces (x = +-15..17)
  for (const side of [-1, 1]) {
    // Riveted mounting bracket plate
    for (let dz = -1; dz <= 1; dz++) {
      put(side * 15, 13, dz, ironTone(ironRim, side * 15, 13, dz), 'iron');
      put(side * 15, 12, dz, ironTone(ironDark, side * 15, 12, dz), 'iron');
    }
    // Drop ring hanging downward from bracket
    for (let ry = 9; ry <= 12; ry++) {
      put(side * 16, ry, -2, ironTone(ironMid, side * 16, ry, -2), 'iron');
      put(side * 16, ry, 2, ironTone(ironMid, side * 16, ry, 2), 'iron');
    }
    for (let dz = -1; dz <= 1; dz++) {
      put(side * 16, 9, dz, ironTone(ironDark, side * 16, 9, dz), 'iron');
    }
  }

  // Unlit lumpy charcoal & ash bed settled inside the shallow pan (y = 8..13, ZERO flame/emissive voxels)
  for (let z = -12; z <= 12; z++) {
    for (let x = -12; x <= 12; x++) {
      const dist = Math.hypot(x, z);
      if (dist > 11.4) continue;
      const dome = Math.max(0, 1 - (dist / 12.2) ** 2);
      const bump = (hash3(x * 2, 11, z * 2) - 0.35) * 2.6;
      const topY = Math.round(9.2 + dome * 3.1 + bump);
      for (let y = 8; y <= Math.min(13, topY); y++) {
        const n = hash3(x, y, z);
        const c = y === topY && n > 0.62 ? ashLight : (n > 0.3 ? charcoalMid : charcoal);
        put(x, y, z, ashTone(c, x, y, z), 'soil');
      }
    }
  }

  return [...map.values()];
}

function populateGrid(lodLevel = 0) {
  const list = buildBrazierVoxels();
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
  footprint: [0.42, 0.40],
  height: 0.22,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'lighting', 'common_everyday', 'iron', 'brazier'],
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
  name: 'Portable Iron Charcoal Pan',
  nameZh: '粗铁便携小炭盆',
  category: 'prop',
  subKind: 'lighting',
  standardId: 'prop.small',
  voxelSize: VOXEL_SIZE,
  materialKeys: [...MAT_KEYS],
  canonicalMaterialKeys: [...MAT_KEYS],
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];

export default entry;
