import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'eco_can_scots_pine_windswept_crown';
const NAME = 'Windswept Scots Pine';
const NAME_ZH = '迎风斜冠赤松古木';
const SUB_GROUP = 'conifer';
const VOXEL_SIZE = 0.0625;

const DIM_X = 88;
const DIM_Y = 92;
const DIM_Z = 76;

const LOWER_BARK = [
  0x2c221d, 0x352922, 0x3f3028, 0x49382e, 0x544034, 0x5d473a,
];
const UPPER_BARK = [
  0x8b4426, 0x9c4e2a, 0xae592e, 0xbd6634, 0xcc743b, 0xd88346, 0xe29252,
];
const DEADWOOD = [
  0x7c7469, 0x8e8579, 0x9e9588, 0xb0a799,
];
const ENGGRAIN = [
  0x9a6d49, 0xad7f56, 0xbe9063, 0x7a5436,
];
const SOIL_TONES = [
  0x3d3024, 0x4a392a, 0x574331, 0x654e39, 0x735941,
];
const SAND_TONES = [
  0x8c7253, 0x9b805e, 0xa88d6a,
];
const STONE_TONES = [
  0x595e61, 0x676d70, 0x757b7e, 0x83898c, 0x92989a,
];
// 16 distinct blue-green Scots pine needle tones (deep shade to sunlit tips)
const NEEDLE_TONES = [
  0x182c27, 0x1e362f, 0x244037, 0x2a4a3f,
  0x305447, 0x375f50, 0x3f6958, 0x477360,
  0x507d68, 0x5a8771, 0x64917a, 0x6f9b83,
  0x7aa58c, 0x86af95, 0x93b99f, 0xa1c3aa,
];
const CONE_TONES = [0x6e472b, 0x805332, 0x5c3a22];

function hash3(x, y, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 3266489917)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pickTone(arr, t, x, y, z, seed = 13) {
  const jitter = (hash3(x, y, z, seed) - 0.5) * 0.22;
  const clamped = Math.max(0, Math.min(0.999, t + jitter));
  return arr[Math.floor(clamped * arr.length)];
}

function barkColorAt(x, y, z, baseY, angleHint = 0) {
  const fissure = Math.sin(angleHint * 7.0 + y * 0.25 + hash3(Math.floor(x / 2), Math.floor(y / 3), Math.floor(z / 2), 19) * 2.4);
  const darkPatch = fissure < -0.35 ? -0.22 : fissure > 0.45 ? 0.14 : 0;
  const transition = Math.max(0, Math.min(1, (y - 24) / 14));
  const noise = hash3(x, y, z, 29);
  if (noise > transition + 0.08) {
    return pickTone(LOWER_BARK, 0.48 + darkPatch, x, y, z, 31);
  }
  return pickTone(UPPER_BARK, 0.42 + transition * 0.25 + darkPatch, x, y, z, 37);
}

function keepOnlyCanonicalKeys(g) {
  const allowed = new Set(['timber', 'endgrain', 'foliage', 'soil', 'stone', 'sand', 'snow']);
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const idxMap = new Map();
  const getId = (key) => {
    const k = allowed.has(key) ? key : 'timber';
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
    const key = oldKeys[oldId - 1] || 'timber';
    cells[i] = ((getId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['timber'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function stampTaperedCurve(g, points, radii, colorFn, mat = 'timber') {
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const r0 = radii[i];
    const r1 = radii[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2.1));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = p0[0] + (p1[0] - p0[0]) * t;
      const cy = p0[1] + (p1[1] - p0[1]) * t;
      const cz = p0[2] + (p1[2] - p0[2]) * t;
      const r = r0 + (r1 - r0) * t;
      const ry = Math.max(0.75, r * 0.92);
      const ir = Math.ceil(r);
      const iry = Math.ceil(ry);
      for (let dy = -iry; dy <= iry; dy += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            const d2 = (dx * dx) / (r * r) + (dy * dy) / (ry * ry) + (dz * dz) / (r * r);
            if (d2 <= 1.0) {
              const x = Math.round(cx + dx);
              const y = Math.round(cy + dy);
              const z = Math.round(cz + dz);
              if (g.inBounds(x, y, z)) {
                const ang = Math.atan2(dz, dx);
                g.set(x, y, z, colorFn(x, y, z, cy, ang, i + t), mat);
              }
            }
          }
        }
      }
    }
  }
}

function stampNeedleCloud(g, cx, cy, cz, rx, ry, rz, windSkew = 0.25, seed = 41) {
  const x0 = Math.max(1, Math.floor(cx - rx - Math.abs(windSkew * rx) - 2));
  const x1 = Math.min(DIM_X - 2, Math.ceil(cx + rx + Math.abs(windSkew * rx) + 2));
  const y0 = Math.max(2, Math.floor(cy - ry - 1));
  const y1 = Math.min(DIM_Y - 2, Math.ceil(cy + ry + 2));
  const z0 = Math.max(1, Math.floor(cz - rz - 2));
  const z1 = Math.min(DIM_Z - 2, Math.ceil(cz + rz + 2));

  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - cy) / ry;
    // Flat-topped Scots pine cloud silhouette: gently compressed top, slightly fuller underside
    const topSquash = ny > 0 ? Math.pow(ny, 1.55) : Math.pow(-ny, 1.15);
    const layerSlice = 1.0 - topSquash;
    if (layerSlice <= 0) continue;

    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) / rz;
      for (let x = x0; x <= x1; x += 1) {
        const skewShift = ny * windSkew * rx;
        const nx = (x - cx - skewShift) / rx;
        const radial = nx * nx + nz * nz;
        const ruffle = (hash3(x, y, z, seed) - 0.5) * 0.22 + Math.sin(x * 0.55 + z * 0.45) * 0.08;
        const limit = layerSlice + ruffle;
        if (radial <= limit) {
          // Slight lacy edge cutout on the outermost skirt only
          if (radial > limit - 0.14 && hash3(x, y, z, seed + 17) < 0.26 && ny <= 0.15) continue;
          const sunFactor = (ny + 1) * 0.48 + (nx * -0.14 + 0.08) + (radial * 0.14);
          const col = pickTone(NEEDLE_TONES, 0.05 + sunFactor * 0.85, x, y, z, seed + 3);
          g.set(x, y, z, col, 'foliage');
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const baseX = 28;
  const baseZ = 38;

  // 1. Grounded highland rocky-soil mound at y = 0
  for (let z = baseZ - 14; z <= baseZ + 14; z += 1) {
    for (let x = baseX - 14; x <= baseX + 16; x += 1) {
      const dx = (x - baseX) / 14;
      const dz = (z - baseZ) / 13;
      const dist = Math.hypot(dx, dz);
      const edgeNoise = (hash3(x, 0, z, 7) - 0.5) * 0.22;
      if (dist + edgeNoise > 1.0) continue;
      const h = Math.max(1, Math.round(4.6 * Math.pow(Math.max(0, 1 - dist), 1.35) + (hash3(x, 1, z, 11) - 0.4) * 1.1));
      for (let y = 0; y < h; y += 1) {
        const isEdge = dist > 0.68;
        const r = hash3(x, y, z, 13);
        if (isEdge && r > 0.52) {
          g.set(x, y, z, pickTone(SAND_TONES, 0.45 + y * 0.1, x, y, z, 17), 'sand');
        } else {
          g.set(x, y, z, pickTone(SOIL_TONES, 0.35 + y * 0.15, x, y, z, 19), 'soil');
        }
      }
    }
  }

  // Scattered granite anchor rocks tucked around the root base
  const boulders = [
    [baseX - 8, 1, baseZ + 6, 4.2, 3.0, 3.5],
    [baseX + 7, 1, baseZ - 7, 3.8, 2.5, 3.4],
    [baseX - 6, 0, baseZ - 8, 3.2, 2.2, 2.8],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    for (let y = 0; y <= Math.ceil(by + ry); y += 1) {
      for (let z = Math.floor(bz - rz); z <= Math.ceil(bz + rz); z += 1) {
        for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x += 1) {
          const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 + ((z - bz) / rz) ** 2;
          if (d <= 1.0 + (hash3(x, y, z, 53) - 0.5) * 0.28) {
            g.set(x, y, z, pickTone(STONE_TONES, 0.35 + (y / (ry + 1)) * 0.45, x, y, z, 59), 'stone');
          }
        }
      }
    }
  }

  // 2. Five flared buttress roots gripping the mound solidly to y = 0
  const roots = [
    [[baseX, 8, baseZ], [baseX - 5, 4, baseZ + 2], [baseX - 10, 1, baseZ + 4]],
    [[baseX, 9, baseZ], [baseX - 4, 4, baseZ - 4], [baseX - 9, 1, baseZ - 8]],
    [[baseX, 8, baseZ], [baseX + 4, 4, baseZ + 5], [baseX + 9, 1, baseZ + 8]],
    [[baseX, 9, baseZ], [baseX + 5, 4, baseZ - 3], [baseX + 10, 1, baseZ - 6]],
    [[baseX, 7, baseZ], [baseX + 1, 3, baseZ - 6], [baseX + 2, 0, baseZ - 11]],
  ];
  for (const pts of roots) {
    stampTaperedCurve(g, pts, [2.8, 2.0, 1.15], barkColorAt, 'timber');
  }

  // 3. Leaning windswept main trunk with S-curve sweep toward +X
  const trunkPts = [
    [baseX, 1, baseZ],
    [baseX + 1, 10, baseZ - 1],
    [baseX + 4, 20, baseZ - 2],
    [baseX + 9, 30, baseZ],
    [baseX + 14, 41, baseZ + 2],
    [baseX + 18, 52, baseZ + 1],
    [baseX + 22, 62, baseZ - 1],
    [baseX + 26, 70, baseZ],
    [baseX + 30, 76, baseZ + 1],
  ];
  const trunkRadii = [4.4, 3.8, 3.3, 2.9, 2.5, 2.1, 1.7, 1.35, 0.95];
  stampTaperedCurve(g, trunkPts, trunkRadii, barkColorAt, 'timber');

  // 4. Upwind gnarled deadwood snag & pruned branch stub with endgrain cut
  const deadSnag = [
    [baseX + 6, 26, baseZ - 1],
    [baseX + 1, 30, baseZ - 4],
    [baseX - 5, 34, baseZ - 6],
    [baseX - 9, 39, baseZ - 7],
  ];
  stampTaperedCurve(g, deadSnag, [1.6, 1.15, 0.85, 0.6], (x, y, z) => pickTone(DEADWOOD, 0.45 + (y - 26) * 0.03, x, y, z, 71), 'timber');
  // Small broken endgrain cap
  g.set(baseX - 9, 39, baseZ - 7, ENGGRAIN[0], 'endgrain');
  g.set(baseX - 9, 40, baseZ - 7, ENGGRAIN[1], 'endgrain');

  const lowerStub = [
    [baseX + 3, 18, baseZ + 2],
    [baseX - 1, 20, baseZ + 5],
    [baseX - 4, 21, baseZ + 7],
  ];
  stampTaperedCurve(g, lowerStub, [1.3, 1.0, 0.8], barkColorAt, 'timber');
  g.set(baseX - 4, 21, baseZ + 7, ENGGRAIN[2], 'endgrain');
  g.set(baseX - 4, 22, baseZ + 7, ENGGRAIN[3], 'endgrain');

  // 5. Swept primary boughs and flat-topped windswept needle cloud pads
  const boughs = [
    {
      pts: [[baseX + 13, 39, baseZ + 2], [baseX + 22, 41, baseZ + 9], [baseX + 31, 44, baseZ + 14], [baseX + 37, 46, baseZ + 16]],
      radii: [1.85, 1.4, 1.05, 0.75],
      clouds: [
        [baseX + 31, 46, baseZ + 14, 10, 3.8, 9, 0.25, 101],
        [baseX + 38, 48, baseZ + 17, 11, 3.6, 8.5, 0.35, 107],
      ],
    },
    {
      pts: [[baseX + 15, 45, baseZ + 1], [baseX + 24, 46, baseZ - 8], [baseX + 33, 49, baseZ - 13], [baseX + 39, 51, baseZ - 14]],
      radii: [1.8, 1.35, 1.0, 0.72],
      clouds: [
        [baseX + 31, 50, baseZ - 12, 9.5, 3.6, 8.5, 0.28, 113],
        [baseX + 40, 52, baseZ - 15, 10.5, 3.5, 8, 0.36, 127],
      ],
    },
    {
      pts: [[baseX + 18, 52, baseZ + 1], [baseX + 28, 55, baseZ + 4], [baseX + 38, 57, baseZ + 6], [baseX + 44, 59, baseZ + 7]],
      radii: [1.65, 1.3, 0.95, 0.7],
      clouds: [
        [baseX + 34, 58, baseZ + 5, 11, 4.0, 9.5, 0.3, 131],
        [baseX + 44, 60, baseZ + 8, 10, 3.5, 8.5, 0.4, 137],
      ],
    },
    {
      pts: [[baseX + 21, 59, baseZ - 1], [baseX + 18, 63, baseZ - 10], [baseX + 21, 66, baseZ - 14]],
      radii: [1.45, 1.05, 0.72],
      clouds: [
        [baseX + 21, 67, baseZ - 13, 9.5, 3.4, 8, 0.22, 139],
      ],
    },
    {
      pts: [[baseX + 23, 63, baseZ], [baseX + 28, 66, baseZ + 10], [baseX + 34, 69, baseZ + 13]],
      radii: [1.35, 1.0, 0.7],
      clouds: [
        [baseX + 33, 70, baseZ + 12, 9.5, 3.5, 8.5, 0.3, 149],
      ],
    },
    {
      pts: [[baseX + 26, 69, baseZ], [baseX + 35, 72, baseZ - 5], [baseX + 41, 74, baseZ - 6]],
      radii: [1.2, 0.9, 0.65],
      clouds: [
        [baseX + 39, 75, baseZ - 5, 10, 3.4, 8.5, 0.35, 151],
      ],
    },
  ];

  for (const b of boughs) {
    stampTaperedCurve(g, b.pts, b.radii, barkColorAt, 'timber');
    for (const [cx, cy, cz, rx, ry, rz, skew, seed] of b.clouds) {
      // Connect sub-twig directly into pad core
      const anchor = b.pts[b.pts.length - 1];
      strand(g, [anchor, [cx, cy - 1, cz]], (x, y, z) => pickTone(UPPER_BARK, 0.55, x, y, z, seed), 0, 'timber');
      stampNeedleCloud(g, cx, cy, cz, rx, ry, rz, skew, seed);
    }
  }

  // Crown apex windswept flat-topped cloud
  stampNeedleCloud(g, baseX + 30, 77, baseZ + 1, 12.5, 4.2, 11.0, 0.42, 163);
  stampNeedleCloud(g, baseX + 36, 79, baseZ + 2, 9.5, 3.4, 8.5, 0.48, 173);
  stampNeedleCloud(g, baseX + 22, 74, baseZ - 2, 8.0, 3.0, 7.5, 0.25, 179);

  // Subtle russet pinecone flecks on shaded undersides of lower boughs
  for (const b of boughs.slice(0, 3)) {
    const [ax, ay, az] = b.pts[2];
    for (let i = 0; i < 4; i += 1) {
      const ox = Math.round(ax + (i - 1.5) * 2);
      const oy = Math.round(ay + 1);
      const oz = Math.round(az + (i % 2 === 0 ? 1 : -1));
      if (g.isSolid(ox, oy, oz) && !g.isSolid(ox, oy - 1, oz)) {
        g.set(ox, oy - 1, oz, pickTone(CONE_TONES, 0.5, ox, oy - 1, oz, 191), 'timber');
      }
    }
  }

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
