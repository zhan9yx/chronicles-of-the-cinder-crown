import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_small_leather_satchel';
export const VOXEL_SIZE = 0.008;

const MAT_KEYS = ['fur', 'brass'];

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

function leatherTone(baseRgb, x, y, z, amp = 18) {
  const n = (hash3(x, y, z) - 0.5) * amp;
  const grain = Math.sin(x * 0.9 + y * 1.1) * 4;
  return shiftColor(baseRgb, n + grain);
}

function brassTone(baseRgb, x, y, z) {
  return shiftColor(baseRgb, (hash3(x * 5, y * 3, z * 7) - 0.5) * 16);
}

function buildSatchelVoxels() {
  const map = new Map();
  const put = (x, y, z, rgb, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, rgb, mat });
  };

  const leatherMain = 0x6e472b;
  const leatherLight = 0x855937;
  const leatherDark = 0x4d311d;
  const strapColor = 0x5c3a22;
  const stitchTan = 0x9b724a;
  const brassMain = 0xc59a3e;
  const brassBright = 0xdcb455;

  // Standing worn leather herb pouch (~0.28m wide x 0.22m tall x 0.16m deep)
  // Pouch body occupies x = -14..14, y = 0..23, z = -6..6 (hollowed slightly inside for light weight)
  for (let y = 0; y <= 23; y++) {
    const bulge = Math.sin((y / 23) * Math.PI) * 1.3;
    const halfW = y < 3 ? 13 : Math.round(14 + bulge * 0.4);
    const halfD = y < 2 ? 5 : Math.round(5.4 + bulge * 0.8);

    for (let z = -halfD; z <= halfD; z++) {
      for (let x = -halfW; x <= halfW; x++) {
        // Rounded bottom corners
        if (y <= 2 && Math.abs(x) >= halfW - 1 && Math.abs(z) >= halfD - 1) continue;
        // Hollow interior cavity so it is not a heavy solid brick
        const isShell = y <= 1 || y >= 22 || Math.abs(x) >= halfW - 1 || Math.abs(z) >= halfD - 1;
        if (!isShell) continue;

        const isGusset = Math.abs(x) === halfW;
        const isBottomWear = y <= 1;
        const isEdgePiping = (Math.abs(x) === halfW - 1 && Math.abs(z) === halfD) || y === 2;
        const base = isBottomWear ? leatherDark : (isGusset ? strapColor : (isEdgePiping ? stitchTan : leatherMain));
        put(x, y, z, leatherTone(base, x, y, z), 'fur');
      }
    }
  }

  // Brass corner studs flush against lower front & back corners
  for (const sx of [-11, 11]) {
    for (const sz of [-5, 5]) {
      put(sx, 2, sz, brassTone(brassBright, sx, 2, sz), 'brass');
      put(sx, 3, sz, brassTone(brassMain, sx, 3, sz), 'brass');
    }
  }

  // Rounded stitched front flap draping over the top & down the front (+z) face to y = 8
  for (let y = 8; y <= 25; y++) {
    const roundedTrim = y < 12 ? (12 - y) : 0;
    const maxX = 14 - roundedTrim;
    if (y === 24 || y === 25) {
      const zSpan = y === 25 ? 4 : 6;
      for (let x = -13; x <= 13; x++) {
        for (let z = -zSpan; z <= zSpan; z++) {
          const isEdge = Math.abs(x) === 13 || Math.abs(z) === zSpan;
          put(x, y, z, leatherTone(isEdge ? stitchTan : leatherLight, x, y, z), 'fur');
        }
      }
    } else {
      for (let x = -maxX; x <= maxX; x++) {
        const isBorder = y === 8 || Math.abs(x) === maxX;
        const zFace = y > 20 ? 7 : 8;
        const base = isBorder ? stitchTan : (y > 16 ? leatherLight : leatherMain);
        put(x, y, zFace, leatherTone(base, x, y, zFace), 'fur');
      }
    }
  }

  // Twin vertical leather flap straps & brass buckles on the front (+z = 8..9)
  for (const sx of [-7, 7]) {
    for (let y = 4; y <= 22; y++) {
      const sz = y >= 8 ? 9 : 8;
      put(sx, y, sz, leatherTone(strapColor, sx, y, sz), 'fur');
      put(sx + (sx < 0 ? 1 : -1), y, sz, leatherTone(leatherDark, sx + 1, y, sz), 'fur');
    }
    // Brass buckle frame at y = 7..10
    const bx0 = sx < 0 ? sx : sx - 1;
    for (let bx = bx0; bx <= bx0 + 1; bx++) {
      put(bx, 7, 10, brassTone(brassMain, bx, 7, 10), 'brass');
      put(bx, 8, 10, brassTone(brassBright, bx, 8, 10), 'brass');
      put(bx, 9, 10, brassTone(brassBright, bx, 9, 10), 'brass');
      put(bx, 10, 10, brassTone(brassMain, bx, 10, 10), 'brass');
    }
  }

  // Top rolled leather carry handle arch (y = 25..29)
  for (let x = -5; x <= 5; x++) {
    const archY = 25 + Math.round(Math.cos((x / 5.5) * Math.PI * 0.5) * 4);
    put(x, archY, 0, leatherTone(leatherDark, x, archY, 0), 'fur');
    put(x, archY, 1, leatherTone(strapColor, x, archY, 1), 'fur');
  }

  // Side brass D-rings attached cleanly to satchel gussets (x = +-15, y = 17..20)
  for (const side of [-1, 1]) {
    const rx = side * 15;
    for (let ry = 18; ry <= 20; ry++) {
      put(rx, ry, -1, brassTone(brassMain, rx, ry, -1), 'brass');
      put(rx, ry, 1, brassTone(brassBright, rx, ry, 1), 'brass');
    }
    put(rx, 20, 0, brassTone(brassBright, rx, 20, 0), 'brass');
    put(rx, 17, 0, brassTone(brassMain, rx, 17, 0), 'brass');
  }

  // Curled leather shoulder strap resting neatly on the ground behind/beside the base (densely sampled)
  const strapPts = 140;
  for (let i = 0; i <= strapPts; i++) {
    const t = i / strapPts;
    if (t < 0.25) {
      const u = t / 0.25;
      const sx = -15 - u * 1.5;
      const sy = 17 * (1 - u);
      const sz = -u * 5.0;
      put(sx, sy, sz, leatherTone(strapColor, sx, sy, sz), 'fur');
      put(sx, sy, sz - 1, leatherTone(leatherDark, sx, sy, sz - 1), 'fur');
    } else if (t < 0.75) {
      const u = (t - 0.25) / 0.5;
      const sx = -16.5 + u * 32.5;
      const sy = 0;
      const sz = -5.0 - Math.sin(u * Math.PI) * 5.5;
      put(sx, sy, sz, leatherTone(leatherMain, sx, sy, sz), 'fur');
      put(sx, sy + 1, sz, leatherTone(strapColor, sx, sy + 1, sz), 'fur');
    } else {
      const u = (t - 0.75) / 0.25;
      const sx = 16 - u * 1.0;
      const sy = u * 17;
      const sz = -5.0 * (1 - u);
      put(sx, sy, sz, leatherTone(strapColor, sx, sy, sz), 'fur');
      put(sx, sy, sz - 1, leatherTone(leatherDark, sx, sy, sz - 1), 'fur');
    }
  }

  return [...map.values()];
}

function populateGrid(lodLevel = 0) {
  const list = buildSatchelVoxels();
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
  footprint: [0.28, 0.18],
  height: 0.24,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'camp_gear', 'common_everyday', 'leather', 'satchel'],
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
  name: 'Small Worn Leather Satchel',
  nameZh: '旧皮单肩药草包',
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
