import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wooden_tent_pegs';
export const VOXEL_SIZE = 0.008;

const MAT_KEYS = ['timber', 'fabric'];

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

function woodTone(baseRgb, x, y, z, grainAxis) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const grain = Math.sin(grainAxis * 1.45 + y * 0.5) * 9;
  return shiftColor(baseRgb, n + grain);
}

function twineTone(baseRgb, x, y, z) {
  const n = (hash3(x * 3, y * 5, z * 7) - 0.5) * 16;
  const twist = ((x + y + z) & 1) === 0 ? 6 : -6;
  return shiftColor(baseRgb, n + twist);
}

function buildTentPegsVoxels() {
  const map = new Map();
  const put = (x, y, z, rgb, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, rgb, mat });
  };

  const woodPal = [0x8b6239, 0x7b5431, 0x996e43, 0x6f4a29, 0x8d6741, 0x76502d];
  const headDark = 0x5c3d22;
  const notchDark = 0x4b3119;
  const twineMain = 0xc5b28c;
  const twineDark = 0x9e8964;

  // 6 carved hardwood tent stakes bundled together horizontally (~0.30m long = ~37 voxels)
  // in a slightly crisscrossed camp bundle resting on y = 0.
  const stakes = [
    // bottom row of 3
    { cy: 2, cz: -5, yaw: 0.06, pitch: 0.0, len: 36, base: woodPal[0], flip: false },
    { cy: 2, cz: 0, yaw: -0.04, pitch: 0.0, len: 38, base: woodPal[1], flip: true },
    { cy: 2, cz: 5, yaw: 0.05, pitch: 0.0, len: 35, base: woodPal[2], flip: false },
    // middle row of 2 nestled in grooves
    { cy: 6, cz: -2.5, yaw: -0.07, pitch: 0.02, len: 37, base: woodPal[3], flip: true },
    { cy: 6, cz: 2.5, yaw: 0.08, pitch: -0.02, len: 36, base: woodPal[4], flip: false },
    // top stake resting on the saddle
    { cy: 10, cz: 0, yaw: -0.05, pitch: 0.01, len: 37, base: woodPal[5], flip: false },
  ];

  for (let si = 0; si < stakes.length; si++) {
    const st = stakes[si];
    const half = Math.floor(st.len / 2);
    for (let i = -half; i <= half; i++) {
      const s = st.flip ? -i : i; // s goes from -half (pointed tip) to +half (beveled head)
      const norm = (s + half) / st.len; // 0 = tip, 1 = head

      let rad = 2.0;
      let isHead = false;
      let isNotch = false;
      if (norm < 0.24) {
        // Tapered pointed ground stake tip
        rad = Math.max(0.7, (norm / 0.24) * 2.0);
      } else if (norm >= 0.72 && norm <= 0.80) {
        // Guy-line hook notch carved below head
        isNotch = true;
        rad = 1.6;
      } else if (norm > 0.80 && norm <= 0.94) {
        // Flared striking collar
        rad = 2.15;
        isHead = true;
      } else if (norm > 0.94) {
        // Beveled striking cap
        rad = 1.55;
        isHead = true;
      }

      const cx = i;
      const cy = st.cy + Math.sin(st.pitch) * i;
      const cz = st.cz + Math.sin(st.yaw) * i;

      const rCeil = Math.ceil(rad);
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          const dist = Math.hypot(dy, dz);
          if (dist > rad) continue;
          // Carve the notch specifically on the upper face
          if (isNotch && dy >= 1) continue;
          const x = Math.round(cx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const cBase = isNotch ? notchDark : (isHead && norm > 0.91 ? headDark : st.base);
          put(x, y, z, woodTone(cBase, x, y, z, z * 0.8 + y), 'timber');
        }
      }
    }
  }

  // Coiled hemp twine wraps tying the bundle cleanly into 1 connected component
  for (const bandX of [-8, 5]) {
    for (let dx = -1; dx <= 1; dx++) {
      const bx = bandX + dx;
      const isCenter = dx === 0;
      const turns = 48;
      for (let k = 0; k < turns; k++) {
        const ang = (k / turns) * Math.PI * 2;
        // Oval wrapping around the 6-stake pyramid cross-section
        const ry = 6.2 + (isCenter ? 0.35 : 0);
        const rz = 7.6 + (isCenter ? 0.35 : 0);
        const wy = Math.round(5.4 + Math.sin(ang) * ry);
        const wz = Math.round(Math.cos(ang) * rz);
        const c = (k + dx) % 2 === 0 ? twineMain : twineDark;
        put(bx, Math.max(0, wy), wz, twineTone(c, bx, Math.max(0, wy), wz), 'fabric');
        // Thicken slightly on inner side to guarantee solid contact with stakes
        const iy = Math.round(5.4 + Math.sin(ang) * (ry - 1.0));
        const iz = Math.round(Math.cos(ang) * (rz - 1.0));
        put(bx, Math.max(0, iy), iz, twineTone(twineDark, bx, Math.max(0, iy), iz), 'fabric');
      }
    }
  }

  // Tied knot & short loose twine tails atop the front band
  for (let kx = 4; kx <= 6; kx++) {
    put(kx, 12, 0, twineTone(twineMain, kx, 12, 0), 'fabric');
    put(kx, 13, 0, twineTone(twineDark, kx, 13, 0), 'fabric');
  }
  for (let t = 1; t <= 5; t++) {
    put(5 + t, Math.max(9, 13 - Math.floor(t * 0.6)), 1 + (t > 2 ? 1 : 0), twineTone(twineMain, 5 + t, 12, t), 'fabric');
    put(5 - t, Math.max(9, 13 - Math.floor(t * 0.5)), -1 - (t > 2 ? 1 : 0), twineTone(twineDark, 5 - t, 12, -t), 'fabric');
  }

  return [...map.values()];
}

function populateGrid(lodLevel = 0) {
  const list = buildTentPegsVoxels();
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
  footprint: [0.32, 0.18],
  height: 0.12,
  stackable: false,
  canPlaceOnSurface: true,
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['prop', 'camp_gear', 'common_everyday', 'timber', 'tent_pegs'],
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
  name: 'Bundle of Wooden Tent Pegs',
  nameZh: '麻绳捆木帐篷钉',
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
