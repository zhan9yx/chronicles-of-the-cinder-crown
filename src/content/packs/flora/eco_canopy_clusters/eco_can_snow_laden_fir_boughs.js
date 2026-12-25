import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'eco_can_snow_laden_fir_boughs';
const NAME = 'Snow-Laden Fir Boughs';
const NAME_ZH = '覆雪冷杉垂枝针叶树';
const SUB_GROUP = 'snow_canopy';
const VOXEL_SIZE = 0.0625;

const DIM_X = 76;
const DIM_Y = 96;
const DIM_Z = 76;
const CX = 38;
const CZ = 38;

const BARK_TONES = [
  0x2c2421, 0x362d29, 0x423732, 0x4e423b, 0x5a4c44,
];
const SOIL_TONES = [
  0x3b332c, 0x473e35, 0x54493e,
];
const STONE_TONES = [
  0x596066, 0x676f76, 0x777f86, 0x868e95,
];
// 14 distinct alpine fir evergreen needle tones (deep shaded blue-green to sunlit frost-tinted sage)
const FIR_NEEDLES = [
  0x132620, 0x183029, 0x1e3a31, 0x24453a,
  0x2b5043, 0x325c4d, 0x3a6757, 0x437361,
  0x4c7f6c, 0x568b77, 0x629783, 0x6fa38f,
  0x7eb09c, 0x8ebcaa,
];
// Sculpted fresh alpine snow tones (cool ice-blue shadow to bright fresh white)
const SNOW_TONES = [
  0xb9cbdc, 0xc7d7e6, 0xd4e2ef, 0xe1ecf5, 0xecf3f9, 0xf4f8fc, 0xfbfdff,
];

function hash3(x, y, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 3266489917)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pickTone(arr, t, x, y, z, seed = 13) {
  const jitter = (hash3(x, y, z, seed) - 0.5) * 0.18;
  const clamped = Math.max(0, Math.min(0.999, t + jitter));
  return arr[Math.floor(clamped * arr.length)];
}

function keepOnlyCanonicalKeys(g) {
  const allowed = new Set(['timber', 'endgrain', 'foliage', 'soil', 'stone', 'sand', 'snow']);
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const idxMap = new Map();
  const getId = (key) => {
    const k = allowed.has(key) ? key : 'foliage';
    let id = idxMap.get(k);
    if (!id) {
      newKeys.push(k);
      id = newKeys.length;
      idxMap.set(k, id);
    }
    return id;
  };
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    const key = oldKeys[oldId - 1] || 'foliage';
    cells[i] = ((getId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['foliage'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function stampBoughAndSnow(g, startX, startY, startZ, angle, len, droop, widthBase, snowDepth, seed) {
  const dirX = Math.cos(angle);
  const dirZ = Math.sin(angle);
  const perpX = -dirZ;
  const perpZ = dirX;
  const steps = Math.max(4, Math.ceil(len * 2.2));
  const topMap = new Map(); // "x,z" -> highest foliage y placed by this bough

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const bx = startX + dirX * len * t;
    const bz = startZ + dirZ * len * t;
    // Heavy downward arch weighted by snow
    const by = startY - droop * Math.pow(t, 1.38) + Math.sin(t * Math.PI) * 0.6;

    // Inner woody branch spine
    const ix = Math.round(bx);
    const iy = Math.round(by);
    const iz = Math.round(bz);
    if (t < 0.85 && g.inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, pickTone(BARK_TONES, 0.45, ix, iy, iz, seed), 'timber');
    }

    // Broad drooping evergreen needle frond width tapering toward tip
    const halfW = Math.max(1.2, widthBase * (1 - 0.68 * Math.pow(t, 1.3)) + Math.sin(t * Math.PI * 2.2) * 0.55);
    const thick = Math.max(1.1, 2.2 * (1 - 0.45 * t));
    const iw = Math.ceil(halfW);
    const it = Math.ceil(thick);

    for (let w = -iw; w <= iw; w += 1) {
      const wn = w / halfW;
      if (Math.abs(wn) > 1.05) continue;
      // Lateral droop for fir feathering
      const sideSag = Math.abs(wn) * Math.abs(wn) * 1.45;
      for (let dy = -it; dy <= 1; dy += 1) {
        const px = Math.round(bx + perpX * w);
        const py = Math.round(by + dy - sideSag);
        const pz = Math.round(bz + perpZ * w);
        if (!g.inBounds(px, py, pz) || py < 1) continue;
        // Lacy feathery underside cutout only at far outer edges
        if (Math.abs(wn) > 0.85 && dy < 0 && hash3(px, py, pz, seed + 17) < 0.35) continue;
        const shade = 0.06 + ((dy + it) / (it + 1.5)) * 0.62 + t * 0.28 + (Math.abs(wn) * 0.08);
        g.set(px, py, pz, pickTone(FIR_NEEDLES, shade, px, py, pz, seed + 3), 'foliage');
        const key = `${px},${pz}`;
        const prev = topMap.get(key);
        if (prev === undefined || py > prev) topMap.set(key, py);
      }
    }
  }

  // Sculpted pillows of fresh snow resting directly atop every solid needle column
  for (const [key, topY] of topMap.entries()) {
    const [xs, zs] = key.split(',');
    const px = Number(xs);
    const pz = Number(zs);
    if (!g.isSolid(px, topY, pz)) continue;
    const distFromBase = Math.hypot(px - startX, pz - startZ) / Math.max(1, len);
    const pillowWave = 0.55 + 0.45 * Math.sin(distFromBase * 5.2 + seed * 0.7);
    const hNoise = (hash3(px, topY, pz, seed + 29) - 0.3) * 0.8;
    const colSnow = Math.max(1, Math.round(snowDepth * pillowWave * (1 - 0.28 * distFromBase) + hNoise));
    for (let s = 1; s <= colSnow; s += 1) {
      const sy = topY + s;
      if (!g.inBounds(px, sy, pz)) break;
      const frac = s / colSnow;
      g.set(px, sy, pz, pickTone(SNOW_TONES, 0.22 + frac * 0.72, px, sy, pz, seed + 41), 'snow');
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // 1. Snow-drifted alpine soil mound grounded solidly at y = 0
  for (let z = CZ - 16; z <= CZ + 16; z += 1) {
    for (let x = CX - 16; x <= CX + 16; x += 1) {
      const dist = Math.hypot((x - CX) / 15.5, (z - CZ) / 15.5);
      const jitter = (hash3(x, 0, z, 5) - 0.5) * 0.2;
      if (dist + jitter > 1.0) continue;
      const baseH = Math.max(1, Math.round(3.8 * Math.pow(Math.max(0, 1 - dist), 1.3)));
      for (let y = 0; y < baseH; y += 1) {
        g.set(x, y, z, pickTone(SOIL_TONES, 0.4 + y * 0.12, x, y, z, 11), 'soil');
      }
      // Fresh snow blanket resting solidly atop soil mound
      const snowCap = Math.max(1, Math.round(2.4 * (1 - dist * 0.55) + (hash3(x, baseH, z, 13) - 0.4) * 0.8));
      for (let s = 0; s < snowCap; s += 1) {
        const sy = baseH + s;
        g.set(x, sy, z, pickTone(SNOW_TONES, 0.35 + (s / Math.max(1, snowCap)) * 0.6, x, sy, z, 17), 'snow');
      }
    }
  }

  // Two small frosted granite stones tucked solidly into the base drift
  const stones = [
    [CX - 8, 1, CZ + 6, 3.6, 2.8, 3.2],
    [CX + 9, 1, CZ - 5, 3.2, 2.4, 2.9],
  ];
  for (const [bx, by, bz, rx, ry, rz] of stones) {
    for (let y = 0; y <= Math.ceil(by + ry); y += 1) {
      for (let z = Math.floor(bz - rz); z <= Math.ceil(bz + rz); z += 1) {
        for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x += 1) {
          const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 + ((z - bz) / rz) ** 2;
          if (d <= 1.0) {
            g.set(x, y, z, pickTone(STONE_TONES, 0.35 + (y / (ry + 1)) * 0.45, x, y, z, 23), 'stone');
            if (d > 0.72 && y >= by + 1 && hash3(x, y + 1, z, 29) > 0.28 && !g.isSolid(x, y + 1, z)) {
              g.set(x, y + 1, z, pickTone(SNOW_TONES, 0.78, x, y + 1, z, 31), 'snow');
            }
          }
        }
      }
    }
  }

  // 2. Sturdy tapering alpine fir trunk with 5 flared root buttresses
  for (let i = 0; i < 5; i += 1) {
    const ang = (i * Math.PI * 2) / 5 + 0.3;
    const ex = Math.round(CX + Math.cos(ang) * 7.5);
    const ez = Math.round(CZ + Math.sin(ang) * 7.5);
    strand(g, [[CX, 9, CZ], [Math.round(CX + Math.cos(ang) * 4), 4, Math.round(CZ + Math.sin(ang) * 4)], [ex, 1, ez]],
      (x, y, z) => pickTone(BARK_TONES, 0.4, x, y, z, 37), 1, 'timber');
  }

  for (let y = 0; y <= 88; y += 1) {
    const t = y / 88;
    const r = Math.max(0.7, 3.6 * Math.pow(1 - t, 0.88) + (y < 6 ? (6 - y) * 0.2 : 0));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const ridge = Math.sin(Math.atan2(dz, dx) * 8 + y * 0.3) > 0.35 ? 0.16 : -0.06;
          g.set(CX + dx, y, CZ + dz, pickTone(BARK_TONES, 0.45 + ridge, CX + dx, y, CZ + dz, 41), 'timber');
        }
      }
    }
  }

  // 3. Nine staggered whorls of drooping fir boughs heavily hooded with snow pillows
  const tiers = [
    { y: 18, count: 7, len: 27, droop: 7.2, width: 5.6, snow: 2.9, rot: 0.1 },
    { y: 27, count: 7, len: 24, droop: 6.4, width: 5.2, snow: 2.8, rot: 0.55 },
    { y: 36, count: 6, len: 21, droop: 5.6, width: 4.8, snow: 2.7, rot: 0.2 },
    { y: 45, count: 6, len: 18, droop: 4.8, width: 4.3, snow: 2.6, rot: 0.72 },
    { y: 54, count: 5, len: 15, droop: 4.0, width: 3.9, snow: 2.5, rot: 0.35 },
    { y: 63, count: 5, len: 12, droop: 3.2, width: 3.4, snow: 2.3, rot: 0.9 },
    { y: 71, count: 4, len: 9.5, droop: 2.5, width: 2.9, snow: 2.1, rot: 0.45 },
    { y: 78, count: 4, len: 7.0, droop: 1.9, width: 2.5, snow: 1.9, rot: 1.05 },
    { y: 84, count: 3, len: 4.8, droop: 1.3, width: 2.1, snow: 1.7, rot: 0.2 },
  ];

  tiers.forEach((tier, ti) => {
    for (let i = 0; i < tier.count; i += 1) {
      const angle = tier.rot + (i * Math.PI * 2) / tier.count + (hash3(ti, i, 1, 71) - 0.5) * 0.22;
      const len = tier.len * (0.88 + hash3(ti, i, 2, 73) * 0.24);
      const droop = tier.droop * (0.9 + hash3(ti, i, 3, 79) * 0.2);
      const yOff = Math.round((hash3(ti, i, 4, 83) - 0.5) * 2.0);
      stampBoughAndSnow(
        g,
        CX,
        tier.y + yOff,
        CZ,
        angle,
        len,
        droop,
        tier.width,
        tier.snow,
        100 + ti * 23 + i * 7
      );
    }
  });

  // 4. Snow-hooded alpine fir spire crown
  for (let y = 85; y <= 92; y += 1) {
    const t = (y - 85) / 7;
    const r = Math.max(0.8, 3.2 * (1 - t));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isTop = y >= 90 || (dx * dx + dz * dz > (r - 1.1) ** 2 && y >= 87);
          if (isTop) {
            g.set(CX + dx, y, CZ + dz, pickTone(SNOW_TONES, 0.72 + t * 0.25, CX + dx, y, CZ + dz, 211), 'snow');
          } else {
            g.set(CX + dx, y, CZ + dz, pickTone(FIR_NEEDLES, 0.55 + t * 0.25, CX + dx, y, CZ + dz, 223), 'foliage');
          }
        }
      }
    }
  }
  g.set(CX, 93, CZ, SNOW_TONES[6], 'snow');

  keepOnlyCanonicalKeys(g);
  g.pruneFloatingVoxels();

  return finish(ID, g, opts, {
    category: 'flora',
    subGroup: SUB_GROUP,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ID,
  name: NAME,
  nameZh: NAME_ZH,
  category: 'flora',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
