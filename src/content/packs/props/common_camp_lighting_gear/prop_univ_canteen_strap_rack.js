import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_canteen_strap_rack';
export const VOXEL_SIZE = 0.0125;

const MAT_KEYS = ['timber', 'iron'];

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

function woodTone(baseRgb, x, y, z, axis) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const grain = Math.sin(axis * 1.15) * 8;
  return shiftColor(baseRgb, n + grain);
}

function ironTone(baseRgb, x, y, z) {
  return shiftColor(baseRgb, (hash3(x * 3, y * 5, z * 7) - 0.5) * 16);
}

function buildStrapRackVoxels() {
  const map = new Map();
  const put = (x, y, z, rgb, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, rgb, mat });
  };

  const timberMain = 0x875f39;
  const timberLight = 0x9c7249;
  const timberDark = 0x674627;
  const ironDark = 0x43484f;
  const ironMid = 0x5c626a;

  // Freestanding portable wooden camp gear-peg stand (~0.55m wide x 0.35m tall x 0.28m deep at 0.0125m pitch)
  // Left & right mortised trestle feet grounded at y = 0 (x = +-18, z = -10..10)
  for (const sx of [-18, 18]) {
    for (let z = -10; z <= 10; z++) {
      const h = Math.abs(z) <= 5 ? 3 : 2;
      for (let y = 0; y < h; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          const isEdge = y === 0 || Math.abs(z) === 10;
          put(sx + dx, y, z, woodTone(isEdge ? timberDark : timberMain, sx + dx, y, z, z), 'timber');
        }
      }
    }

    // Upright posts rising from mortised base feet (y = 3..26)
    for (let y = 3; y <= 26; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const isCorner = Math.abs(dx) === 1 && Math.abs(dz) === 1;
          if (isCorner && y === 26) continue; // chamfered top
          const c = y === 26 ? timberLight : (y < 6 ? timberDark : timberMain);
          put(sx + dx, y, dz, woodTone(c, sx + dx, y, dz, y), 'timber');
        }
      }
    }

    // Diagonal gusset knee braces connecting trestle feet to uprights
    for (const sDir of [-1, 1]) {
      for (let i = 1; i <= 4; i++) {
        put(sx, 2 + i, sDir * (5 - i), woodTone(timberDark, sx, 2 + i, sDir * (5 - i), i), 'timber');
      }
    }

    // Forged iron corner strap collar reinforcing mortise joint at y = 21..22
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) < 2 && Math.abs(dz) < 2) continue;
        put(sx + dx, 21, dz, ironTone(ironDark, sx + dx, 21, dz), 'iron');
      }
    }
  }

  // Lower stretcher rail connecting the two upright frames (y = 5..6, x = -17..17)
  for (let x = -17; x <= 17; x++) {
    for (let y = 5; y <= 6; y++) {
      put(x, y, 0, woodTone(timberDark, x, y, 0, x), 'timber');
      put(x, y, -1, woodTone(timberMain, x, y, -1, x), 'timber');
    }
  }

  // Main upper horizontal peg crossbar (x = -21..21, y = 20..24, z = -1..1)
  for (let x = -21; x <= 21; x++) {
    const isEndCap = Math.abs(x) >= 20;
    for (let y = 20; y <= 24; y++) {
      for (let z = -1; z <= 1; z++) {
        if (isEndCap && (y === 20 || y === 24)) continue;
        const c = y === 24 ? timberLight : (y === 20 ? timberDark : timberMain);
        put(x, y, z, woodTone(c, x, y, z, x), 'timber');
      }
    }
  }

  // 4 turned wooden pegs protruding forward (+z = 2..7) with slightly flared tips
  const pegXs = [-12, -4, 4, 12];
  for (const px of pegXs) {
    for (let z = 2; z <= 7; z++) {
      const tipY = z >= 6 ? 23 : 22;
      put(px, 22, z, woodTone(z === 7 ? timberLight : timberMain, px, 22, z, z), 'timber');
      if (z === 2 || z >= 6) {
        put(px, tipY, z, woodTone(timberLight, px, tipY, z, z), 'timber');
      }
    }

    // Forged iron hanging hook & strap ring suspended under each peg (y = 16..19, z = 1..3)
    put(px, 19, 1, ironTone(ironDark, px, 19, 1), 'iron');
    put(px, 18, 2, ironTone(ironMid, px, 18, 2), 'iron');
    put(px, 17, 2, ironTone(ironMid, px, 17, 2), 'iron');
    put(px, 16, 3, ironTone(ironDark, px, 16, 3), 'iron');
    put(px, 17, 4, ironTone(ironMid, px, 17, 4), 'iron');
  }

  // Two forged iron end-mounted strap rings on the left & right upright caps
  for (const side of [-1, 1]) {
    const rx = side * 20;
    put(rx, 25, 0, ironTone(ironMid, rx, 25, 0), 'iron');
    put(rx + side, 24, 0, ironTone(ironDark, rx + side, 24, 0), 'iron');
    put(rx + side, 23, 0, ironTone(ironMid, rx + side, 23, 0), 'iron');
    put(rx + side, 22, 0, ironTone(ironDark, rx + side, 22, 0), 'iron');
  }

  return [...map.values()];
}

function populateGrid(lodLevel = 0) {
  const list = buildStrapRackVoxels();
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
  footprint: [0.55, 0.28],
  height: 0.35,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'camp_gear', 'common_everyday', 'timber', 'rack'],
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
  name: 'Portable Wooden Gear Peg',
  nameZh: '木钩挂式行囊架',
  category: 'prop',
  subKind: 'camp_gear',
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
