import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'eco_can_juniper_low_rock_shrub';
const NAME = 'Low Rock Crevice Juniper Shrub';
const NAME_ZH = '岩缝低矮匍匐桧柏丛';
const SUB_GROUP = 'conifer';
const VOXEL_SIZE = 0.0625;

const DIM_X = 56;
const DIM_Y = 30;
const DIM_Z = 52;

const STONE_TONES = [
  0x4e5459, 0x5c6368, 0x6a7176, 0x788085, 0x878e93, 0x959ca1, 0xa3a9ae,
];
const SOIL_TONES = [
  0x3b3127, 0x483c2f, 0x564838, 0x645441,
];
const SAND_TONES = [
  0x84745c, 0x938268, 0xa19075,
];
const JUNIPER_BARK = [
  0x52453c, 0x615247, 0x716154, 0x827366, 0x6b4e3e, 0x7b5c49,
];
const ENGGRAIN = [
  0x8e6b4f, 0xa17d5e, 0x73543c,
];
// 15 distinct dusty blue-green feathery juniper needle tones
const FOLIAGE_TONES = [
  0x1b302c, 0x213a34, 0x28453d, 0x2f5046,
  0x375b4f, 0x406759, 0x497263, 0x537e6d,
  0x5d8978, 0x689583, 0x74a08e, 0x81ac9a,
  0x8eb7a6, 0x9cc2b2, 0xaacdbe,
];
// Dark indigo-blue juniper berry flecks (rendered under canonical 'foliage' key)
const BERRY_TONES = [
  0x253454, 0x2e4166, 0x394f78, 0x475e8a,
];

function hash3(x, y, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 3266489917)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pickTone(arr, t, x, y, z, seed = 13) {
  const jitter = (hash3(x, y, z, seed) - 0.5) * 0.2;
  const clamped = Math.max(0, Math.min(0.999, t + jitter));
  return arr[Math.floor(clamped * arr.length)];
}

function keepOnlyCanonicalKeys(g) {
  const allowed = new Set(['timber', 'endgrain', 'foliage', 'soil', 'stone', 'sand', 'snow']);
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const idxMap = new Map();
  const getId = (key) => {
    const k = allowed.has(key) ? key : 'stone';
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
    const key = oldKeys[oldId - 1] || 'stone';
    cells[i] = ((getId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function stampAngularRock(g, cx, cy, cz, rx, ry, rz, seed) {
  const x0 = Math.max(1, Math.floor(cx - rx - 2));
  const x1 = Math.min(DIM_X - 2, Math.ceil(cx + rx + 2));
  const y0 = 0;
  const y1 = Math.min(DIM_Y - 2, Math.ceil(cy + ry + 2));
  const z0 = Math.max(1, Math.floor(cz - rz - 2));
  const z1 = Math.min(DIM_Z - 2, Math.ceil(cz + rz + 2));

  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        // Slightly faceted limestone profile with flat strata shelves
        const facet = Math.abs(Math.sin(nx * 2.1 + seed) * Math.cos(nz * 1.9 - seed * 0.4)) * 0.18;
        const strata = Math.sin(y * 0.7 + nx * 1.2) * 0.08;
        const d = Math.pow(Math.abs(nx), 2.1) + Math.pow(Math.abs(ny), 1.9) + Math.pow(Math.abs(nz), 2.1) + facet + strata;
        if (d <= 1.02) {
          const topLight = Math.max(0, (ny + 0.5) * 0.55);
          const col = pickTone(STONE_TONES, 0.25 + topLight + strata * 1.2, x, y, z, seed + 5);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }
}

function stampStem(g, points, radii, seed = 31) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const r0 = radii[i];
    const r1 = radii[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2.0));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = p0[0] + (p1[0] - p0[0]) * t;
      const cy = p0[1] + (p1[1] - p0[1]) * t;
      const cz = p0[2] + (p1[2] - p0[2]) * t;
      const r = r0 + (r1 - r0) * t;
      const ir = Math.ceil(r);
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r) {
              const x = Math.round(cx + dx);
              const y = Math.round(cy + dy);
              const z = Math.round(cz + dz);
              if (g.inBounds(x, y, z)) {
                const strip = Math.sin((x + z) * 0.8 + y * 0.5) > 0.25 ? 0.16 : -0.08;
                g.set(x, y, z, pickTone(JUNIPER_BARK, 0.45 + strip, x, y, z, seed), 'timber');
              }
            }
          }
        }
      }
    }
  }
}

function stampJuniperPad(g, cx, cy, cz, rx, ry, rz, seed = 61) {
  const x0 = Math.max(1, Math.floor(cx - rx - 1));
  const x1 = Math.min(DIM_X - 2, Math.ceil(cx + rx + 1));
  const y0 = Math.max(1, Math.floor(cy - ry - 1));
  const y1 = Math.min(DIM_Y - 2, Math.ceil(cy + ry + 1));
  const z0 = Math.max(1, Math.floor(cz - rz - 1));
  const z1 = Math.min(DIM_Z - 2, Math.ceil(cz + rz + 1));

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - cy) / ry;
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) / rz;
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - cx) / rx;
        const d = nx * nx + ny * ny * 1.15 + nz * nz;
        const feather = (hash3(x, y, z, seed) - 0.5) * 0.24 + Math.cos(nx * 3.8 + nz * 3.2) * 0.1;
        if (d <= 0.96 + feather) {
          // Scattered dark blue juniper berries on upper/outer pad faces
          const hBerry = hash3(x, y, z, seed + 29);
          if (ny > -0.1 && d > 0.35 && hBerry > 0.955) {
            g.set(x, y, z, pickTone(BERRY_TONES, 0.4 + ny * 0.3, x, y, z, seed + 31), 'foliage');
          } else {
            const sun = (ny + 1) * 0.34 + (d * 0.12) + 0.12;
            g.set(x, y, z, pickTone(FOLIAGE_TONES, sun, x, y, z, seed + 7), 'foliage');
          }
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // 1. Grounded gravelly crevice bed at y = 0
  for (let z = 6; z <= DIM_Z - 7; z += 1) {
    for (let x = 6; x <= DIM_X - 7; x += 1) {
      const dx = (x - 28) / 21;
      const dz = (z - 26) / 19;
      const dist = Math.hypot(dx, dz);
      const jitter = (hash3(x, 0, z, 3) - 0.5) * 0.24;
      if (dist + jitter > 0.96) continue;
      const h = dist < 0.55 ? 2 : 1;
      for (let y = 0; y < h; y += 1) {
        if (dist > 0.7 && hash3(x, y, z, 11) > 0.48) {
          g.set(x, y, z, pickTone(SAND_TONES, 0.45, x, y, z, 13), 'sand');
        } else {
          g.set(x, y, z, pickTone(SOIL_TONES, 0.4 + y * 0.12, x, y, z, 17), 'soil');
        }
      }
    }
  }

  // 2. Weathered grey alpine boulders forming a central rock fissure
  stampAngularRock(g, 22, 4, 24, 11, 8.5, 10, 1.3);
  stampAngularRock(g, 35, 3, 27, 9.5, 7.0, 9.0, 2.7);
  stampAngularRock(g, 27, 2, 17, 7.5, 5.2, 6.5, 4.1);
  stampAngularRock(g, 16, 1, 31, 6.0, 3.8, 5.5, 5.2);

  // 3. Gnarled prostrate woody stems erupting out of the rock fissure and hugging the stone
  const stems = [
    {
      pts: [[28, 1, 24], [25, 7, 25], [21, 12, 23], [16, 13, 20], [11, 10, 17]],
      radii: [2.1, 1.7, 1.3, 1.0, 0.75],
      pads: [
        [20, 14, 23, 6.5, 2.6, 5.5, 101],
        [14, 14, 19, 6.0, 2.4, 5.2, 107],
        [10, 11, 16, 5.2, 2.2, 4.5, 113],
      ],
    },
    {
      pts: [[28, 2, 25], [26, 8, 27], [22, 13, 29], [16, 11, 34], [12, 6, 37]],
      radii: [1.9, 1.5, 1.2, 0.9, 0.65],
      pads: [
        [21, 14, 30, 6.2, 2.5, 5.8, 127],
        [15, 12, 34, 5.8, 2.3, 5.2, 131],
        [11, 7, 37, 5.0, 2.1, 4.5, 137],
      ],
    },
    {
      pts: [[29, 1, 25], [32, 6, 26], [36, 10, 27], [42, 8, 29], [46, 5, 31]],
      radii: [1.95, 1.55, 1.2, 0.9, 0.65],
      pads: [
        [35, 12, 26, 6.8, 2.5, 6.0, 139],
        [41, 10, 29, 6.0, 2.3, 5.2, 149],
        [46, 6, 31, 4.8, 2.0, 4.4, 151],
      ],
    },
    {
      pts: [[29, 2, 23], [32, 6, 20], [36, 7, 16], [42, 5, 14]],
      radii: [1.65, 1.25, 0.95, 0.7],
      pads: [
        [35, 9, 17, 6.0, 2.4, 5.5, 157],
        [41, 6, 14, 5.5, 2.2, 4.8, 163],
      ],
    },
    {
      pts: [[27, 2, 25], [27, 10, 24], [26, 17, 24], [24, 21, 25]],
      radii: [1.75, 1.4, 1.05, 0.8],
      pads: [
        [27, 18, 24, 6.4, 2.7, 5.8, 167],
        [23, 22, 25, 5.6, 2.6, 5.0, 173],
      ],
    },
    {
      pts: [[28, 1, 27], [28, 4, 33], [29, 4, 39], [31, 3, 42]],
      radii: [1.5, 1.15, 0.85, 0.6],
      pads: [
        [28, 6, 34, 5.6, 2.3, 5.0, 179],
        [30, 5, 40, 5.2, 2.1, 4.6, 181],
      ],
    },
    {
      pts: [[27, 1, 21], [23, 5, 15], [19, 4, 11]],
      radii: [1.45, 1.05, 0.72],
      pads: [
        [23, 6, 15, 5.5, 2.2, 4.8, 191],
        [18, 5, 11, 4.8, 2.0, 4.4, 193],
      ],
    },
  ];

  for (const s of stems) {
    stampStem(g, s.pts, s.radii, 41);
    for (const [px, py, pz, rx, ry, rz, seed] of s.pads) {
      const end = s.pts[s.pts.length - 1];
      strand(g, [end, [px, Math.max(1, py - 1), pz]], (x, y, z) => pickTone(JUNIPER_BARK, 0.5, x, y, z, seed), 0, 'timber');
      stampJuniperPad(g, px, py, pz, rx, ry, rz, seed);
    }
  }

  // Exposed gnarled deadwood leader stub with weathered endgrain tip
  stampStem(g, [[25, 13, 24], [28, 16, 21], [31, 18, 19]], [1.0, 0.75, 0.55], 53);
  g.set(31, 18, 19, ENGGRAIN[0], 'endgrain');
  g.set(31, 19, 19, ENGGRAIN[1], 'endgrain');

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
