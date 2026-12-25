import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

const ID = 'eco_can_volcanic_ash_charred_snag';
const NAME_ZH = '火山灰焦枯扭曲死木';
const NAME_EN = 'Volcanic Ash Charred Twisted Snag';
const SUB_GROUP = 'volcanic_flora';
const VOXEL_SIZE = 0.0625;

const DIM_X = 56; // 3.50 m
const DIM_Y = 76; // 4.75 m
const DIM_Z = 56; // 3.50 m
const CX = 28;
const CZ = 28;

// Charred bark, ash-weathered ridge, and toasted heartwood palettes
const CHAR_DEEP = [0x151416, 0x1a181b, 0x201d20];
const CHAR_MID = [0x262325, 0x2d292b, 0x353133, 0x3d383a];
const CHAR_ASH_RIDGE = [0x4c4849, 0x595556, 0x676263, 0x767070];
const HEARTWOOD_SCORCH = [0x4a3224, 0x5a3e2c, 0x3a261b];

const ASH_SOIL_DARK = [0x222023, 0x2a272a, 0x322f33];
const ASH_SOIL_MID = [0x3d3a3e, 0x474347, 0x524e52];
const ASH_DUST = [0x615d60, 0x6e6a6d];

const SCORIA_DARK = [0x1c1a1d, 0x242124, 0x2c282b];
const SCORIA_RUST = [0x3c2c27, 0x47342e, 0x332825];
const SCORIA_LIGHT = [0x484346, 0x544f52];

function hash3(x, y, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, h) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(h * arr.length)))];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function paintCharredBark(x, y, z, t = 0.5) {
  const h = hash3(x, y, z, 31);
  // Deep spiraling longitudinal bark fissures (alligator charring)
  const angle = Math.atan2(z - CZ, x - CX);
  const spiral = Math.sin(angle * 7.0 + y * 0.24) * 0.65 + Math.cos(y * 0.62 + angle * 2.0) * 0.35;
  const crack = Math.sin(y * 1.15 + x * 0.4 - z * 0.3);

  if (spiral < -0.45 || crack < -0.78) {
    return pick(CHAR_DEEP, h);
  }
  // Upper windward surfaces pick up pale volcanic ash patina
  if ((spiral > 0.48 && (x >= CX || t > 0.55)) || (t > 0.75 && h > 0.62)) {
    return pick(CHAR_ASH_RIDGE, h);
  }
  return pick(CHAR_MID, h);
}

function paintScoria(x, y, z, relY) {
  const h = hash3(x, y, z, 53);
  if (relY > 0.72 && h > 0.42) return pick(SCORIA_LIGHT, h);
  if (h > 0.78) return pick(SCORIA_RUST, h);
  return pick(SCORIA_DARK, h);
}

function buildAshScoriaMound(g) {
  for (let z = 4; z < DIM_Z - 4; z += 1) {
    for (let x = 4; x < DIM_X - 4; x += 1) {
      const dx = (x - CX) / 22.0;
      const dz = (z - CZ) / 21.0;
      const angle = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.16 * Math.sin(angle * 3.0 - 0.5) + 0.09 * Math.cos(angle * 5.0 + 1.1);
      const r = Math.hypot(dx, dz) / wobble;
      if (r > 1.0) continue;

      const peak = (1.0 - r * r) * 6.5;
      const ridge = 1.4 * Math.sin(x * 0.21 + z * 0.14);
      const hVal = Math.max(0, Math.round(peak + ridge * (1.0 - r)));
      for (let y = 0; y <= hVal; y += 1) {
        const h = hash3(x, y, z, 17);
        if (y === hVal && r > 0.25 && h > 0.72) {
          g.set(x, y, z, pick(ASH_DUST, h), 'soil');
        } else if (y >= hVal - 1 && r < 0.72 && hash3(x, y, z, 29) > 0.52) {
          g.set(x, y, z, paintScoria(x, y, z, y / Math.max(1, hVal)), 'stone');
        } else if (y <= 1) {
          g.set(x, y, z, pick(ASH_SOIL_DARK, h), 'soil');
        } else {
          g.set(x, y, z, pick(ASH_SOIL_MID, h), 'soil');
        }
      }
    }
  }

  // Jagged angular scoria boulders bracing the snag roots
  const boulders = [
    { x: 18, z: 34, rx: 5.5, ry: 4.5, rz: 4.5 },
    { x: 37, z: 21, rx: 5.0, ry: 4.2, rz: 4.2 },
    { x: 36, z: 36, rx: 3.8, ry: 3.2, rz: 3.6 },
    { x: 19, z: 20, rx: 4.0, ry: 3.4, rz: 3.4 },
    { x: 27, z: 40, rx: 3.4, ry: 2.5, rz: 3.0 },
  ];
  for (const b of boulders) {
    const cy = 2.0 + b.ry * 0.55;
    const x0 = Math.max(2, Math.floor(b.x - b.rx - 1));
    const x1 = Math.min(DIM_X - 3, Math.ceil(b.x + b.rx + 1));
    const y0 = 0;
    const y1 = Math.min(DIM_Y - 2, Math.ceil(cy + b.ry + 1));
    const z0 = Math.max(2, Math.floor(b.z - b.rz - 1));
    const z1 = Math.min(DIM_Z - 3, Math.ceil(b.z + b.rz + 1));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - b.x) / b.rx;
          const ny = (y - cy) / b.ry;
          const nz = (z - b.z) / b.rz;
          const crag = 0.22 * Math.sin(x * 0.85 - z * 0.65) + 0.16 * Math.cos(y * 0.9 + x * 0.5);
          if (nx * nx + ny * ny + nz * nz <= 0.95 + crag) {
            g.set(x, y, z, paintScoria(x, y, z, y / Math.max(1, y1)), 'stone');
          }
        }
      }
    }
  }
}

function getGroundY(g, x, z) {
  const ix = clamp(Math.round(x), 0, DIM_X - 1);
  const iz = clamp(Math.round(z), 0, DIM_Z - 1);
  for (let y = DIM_Y - 1; y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return 0;
}

function buildRootsAndButtresses(g) {
  const roots = [
    { a: 0.35, len: 14, r: 2.2 },
    { a: 1.55, len: 12, r: 1.9 },
    { a: 2.65, len: 15, r: 2.4 },
    { a: 3.95, len: 13, r: 2.0 },
    { a: 5.15, len: 12, r: 1.8 },
  ];
  for (const rt of roots) {
    const midR = rt.len * 0.52;
    const mx = CX + Math.cos(rt.a + 0.18) * midR;
    const mz = CZ + Math.sin(rt.a + 0.18) * midR;
    const ex = clamp(CX + Math.cos(rt.a - 0.1) * rt.len, 5, DIM_X - 6);
    const ez = clamp(CZ + Math.sin(rt.a - 0.1) * rt.len, 5, DIM_Z - 6);
    const ey = Math.max(0, getGroundY(g, ex, ez) - 1);

    g.sculptTaperedSpine([
      { x: CX, y: 12, z: CZ, rx: rt.r + 0.6, ry: rt.r + 0.8, rz: rt.r + 0.6 },
      { x: mx, y: Math.max(5, ey + 4), z: mz, rx: rt.r, ry: rt.r * 0.9, rz: rt.r },
      { x: ex, y: ey, z: ez, rx: 1.1, ry: 1.0, rz: 1.1 },
    ], {
      stepsPerSeg: 12,
      matKey: 'timber',
      colorFn: (x, y, z, t) => paintCharredBark(x, y, z, t * 0.4),
    });
  }
}

function buildTwistedTrunk(g) {
  const spine = [
    { x: CX, y: 1, z: CZ, rx: 5.6, ry: 2.5, rz: 5.2 },
    { x: CX + 1, y: 10, z: CZ - 1, rx: 4.5, ry: 2.4, rz: 4.2 },
    { x: CX + 3, y: 20, z: CZ - 3, rx: 3.8, ry: 2.2, rz: 3.5 },
    { x: CX + 1, y: 31, z: CZ - 2, rx: 3.3, ry: 2.0, rz: 3.0 },
    { x: CX - 2, y: 42, z: CZ + 1, rx: 2.7, ry: 1.8, rz: 2.4 },
    { x: CX - 1, y: 52, z: CZ + 3, rx: 2.0, ry: 1.6, rz: 1.8 },
    { x: CX + 2, y: 61, z: CZ + 2, rx: 1.3, ry: 1.4, rz: 1.2 },
    { x: CX + 4, y: 67, z: CZ + 1, rx: 0.75, ry: 1.1, rz: 0.75 },
  ];

  g.sculptTaperedSpine(spine, {
    stepsPerSeg: 14,
    matKey: 'timber',
    colorFn: (x, y, z, t) => paintCharredBark(x, y, z, t),
  });

  // Carve a deep lightning/fire-split hollow scar near the mid-lower trunk
  for (let y = 14; y <= 30; y += 1) {
    const t = (y - 14) / 16;
    const width = Math.sin(t * Math.PI) * 2.2;
    const cx = Math.round(CX + 1 + Math.sin(t * 2.4) * 1.4);
    const cz = Math.round(CZ - 2);
    for (let dx = -Math.ceil(width); dx <= Math.ceil(width); dx += 1) {
      if (Math.abs(dx) <= width * 0.6) {
        g.clear(cx + dx, y, cz + 2);
        g.clear(cx + dx, y, cz + 3);
        g.set(cx + dx, y, cz + 1, pick(HEARTWOOD_SCORCH, hash3(cx + dx, y, cz + 1, 77)), 'endgrain');
      }
    }
  }

  // Jagged splintered crown spikes at top of the snag (total height <= 4.4m)
  const spikes = [
    [[CX + 2, 60, CZ + 2], [CX + 4, 65, CZ + 1], [CX + 5, 68, CZ]],
    [[CX + 1, 58, CZ + 3], [CX, 63, CZ + 5], [CX - 1, 66, CZ + 5]],
    [[CX + 1, 59, CZ], [CX + 3, 63, CZ - 2]],
  ];
  for (const pts of spikes) {
    strand(g, pts, (x, y, z) => paintCharredBark(x, y, z, 0.9), 0, 'timber');
    const tip = pts[pts.length - 1];
    g.set(tip[0], tip[1], tip[2], pick(HEARTWOOD_SCORCH, 0.3), 'endgrain');
  }
}

function buildCharredLimb(g, pts, radii, splinterTip = true) {
  const nodes = pts.map((p, i) => ({
    x: p[0],
    y: p[1],
    z: p[2],
    rx: radii[i],
    ry: radii[i],
    rz: radii[i],
  }));
  g.sculptTaperedSpine(nodes, {
    stepsPerSeg: 10,
    matKey: 'timber',
    colorFn: (x, y, z, t) => paintCharredBark(x, y, z, 0.45 + t * 0.5),
  });
  if (splinterTip) {
    const end = pts[pts.length - 1];
    g.set(end[0], end[1], end[2], pick(HEARTWOOD_SCORCH, hash3(end[0], end[1], end[2], 89)), 'endgrain');
  }
}

function buildFallenBranch(g) {
  // Anchored broken charred limb resting diagonally on the scoria mound
  const p0 = [34, getGroundY(g, 34, 31) + 1, 31];
  const p1 = [40, getGroundY(g, 40, 35) + 1, 35];
  const p2 = [45, Math.max(1, getGroundY(g, 45, 38) + 1), 38];
  buildCharredLimb(g, [p0, p1, p2], [1.6, 1.3, 0.8], true);
  // Short angled twig fork hugging the slope
  strand(g, [p1, [44, p1[1] + 2, 33]], (x, y, z) => paintCharredBark(x, y, z, 0.7), 0, 'timber');
  g.set(44, p1[1] + 2, 33, pick(HEARTWOOD_SCORCH, 0.6), 'endgrain');
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildAshScoriaMound(g);
  buildRootsAndButtresses(g);
  buildTwistedTrunk(g);

  // Asymmetric claw-like fire-stripped deadwood limbs
  // Primary sweeping east-northeast limb
  buildCharredLimb(g, [
    [CX + 2, 32, CZ - 2],
    [CX + 9, 36, CZ - 6],
    [CX + 15, 42, CZ - 9],
    [CX + 19, 49, CZ - 10],
  ], [2.2, 1.6, 1.1, 0.65]);
  // Sub-fork upward from east limb
  buildCharredLimb(g, [
    [CX + 12, 39, CZ - 7],
    [CX + 14, 46, CZ - 4],
    [CX + 13, 52, CZ - 2],
  ], [1.1, 0.8, 0.55]);

  // Dramatic west-southwest gnarled limb
  buildCharredLimb(g, [
    [CX - 1, 38, CZ],
    [CX - 8, 41, CZ + 4],
    [CX - 14, 46, CZ + 7],
    [CX - 18, 53, CZ + 8],
  ], [2.0, 1.4, 0.95, 0.6]);
  // Sub-fork curving outward
  buildCharredLimb(g, [
    [CX - 10, 43, CZ + 5],
    [CX - 13, 47, CZ + 1],
    [CX - 16, 50, CZ - 2],
  ], [0.95, 0.7, 0.55]);

  // High north-west splintered arm
  buildCharredLimb(g, [
    [CX - 2, 49, CZ + 2],
    [CX - 7, 55, CZ - 3],
    [CX - 10, 61, CZ - 6],
  ], [1.5, 1.0, 0.6]);

  // Short broken stub lower on south side
  buildCharredLimb(g, [
    [CX + 2, 22, CZ - 1],
    [CX + 6, 24, CZ + 5],
    [CX + 8, 25, CZ + 9],
  ], [1.8, 1.3, 0.9]);

  // High thin east spike limb
  buildCharredLimb(g, [
    [CX, 55, CZ + 2],
    [CX + 6, 60, CZ + 6],
    [CX + 10, 65, CZ + 7],
  ], [1.2, 0.8, 0.55]);

  buildFallenBranch(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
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
  name: NAME_EN,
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
