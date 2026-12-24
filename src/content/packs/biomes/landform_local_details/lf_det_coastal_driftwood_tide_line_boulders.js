import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_coastal_driftwood_tide_line_boulders';
export const VOXEL_SIZE = 0.0625;
const DIM_X = 88;
const DIM_Y = 40;
const DIM_Z = 62;
const CANONICAL_MATS = Object.freeze(['stone', 'sand', 'timber', 'endgrain', 'foliage']);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(a, b, seed = 191) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 383) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise2(x, z, seed = 191) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x, z, seed = 191) {
  return (
    vnoise2(x, z, seed) * 0.56 +
    vnoise2(x * 2.07 + 1.4, z * 2.03 - 2.1, seed + 17) * 0.28 +
    vnoise2(x * 4.13 - 2.8, z * 4.11 + 1.9, seed + 39) * 0.16
  );
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

function stampBoulder(g, cx, cy, cz, rx, ry, rz, seed, pRock, C) {
  const x0 = Math.max(1, Math.floor(cx - rx - 4));
  const x1 = Math.min(DIM_X - 2, Math.ceil(cx + rx + 4));
  const y0 = Math.max(0, Math.floor(cy - ry - 2));
  const y1 = Math.min(DIM_Y - 2, Math.ceil(cy + ry + 3));
  const z0 = Math.max(1, Math.floor(cz - rz - 4));
  const z1 = Math.min(DIM_Z - 2, Math.ceil(cz + rz + 4));

  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        // Flat-faceted coastal basalt silhouette instead of smooth spheres
        const n = fbm2(x * 0.14 + seed, z * 0.14 - seed, 100 + seed);
        const facet = Math.abs(Math.sin(Math.atan2(dz, dx) * 3 + seed)) * 0.16;
        const topFlat = dy > 0.48 ? (dy - 0.48) * 1.4 : 0;
        const d = Math.hypot(dx, dy, dz) + (n - 0.5) * 0.34 + facet + topFlat;
        if (d > 1.0) continue;

        let col = pRock(x, y, z);
        if (y < 6) {
          col = mixHex(col, C.wetDark, 0.42);
        } else if (dy > 0.38) {
          col = mixHex(col, C.saltTop, 0.36);
        }
        g.set(x, y, z, col, 'stone');
      }
    }
  }
}

function buildGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const pRock = paint('ashlar', 0x3b4249, { courseH: 4, blockW: 11, blockD: 11, mortar: false, variance: 0.08 });
  const pSand = paint('plaster', 0xb6a485, { variance: 0.06 });
  const pDrift = paint('timber', 0xbcb4a4, { plankW: 3, plankLen: 16, mortar: false, variance: 0.07 });
  const pEnd = paint('endgrain', 0x948c7d, { variance: 0.07 });

  const C = {
    wetDark: 0x252a2f,
    saltTop: 0x8e928d,
    sandWet: 0x928369,
    sandDry: 0xc8b89a,
    wrackDark: 0x3e4b25,
    wrackOlive: 0x5c6630,
    wrackDry: 0x777138,
    barnacle: 0xd1cdc0,
  };

  const heightMap = new Int16Array(DIM_X * DIM_Z);
  const cx = DIM_X * 0.5;
  const cz = DIM_Z * 0.5;

  // Sandy tide-line base mound with subtle wave ripples
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const idx = z * DIM_X + x;
      const nx = (x - cx) / (DIM_X * 0.48);
      const nz = (z - cz) / (DIM_Z * 0.47);
      const warp = (fbm2(x * 0.08, z * 0.08, 61) - 0.5) * 0.24;
      const foot = Math.hypot(nx * 0.94, nz * 1.06) + warp;
      if (foot > 1.0) {
        heightMap[idx] = 0;
        continue;
      }

      const ripple = Math.sin(z * 0.48 + x * 0.08) * 0.65;
      const backRise = clamp((1 - z / (DIM_Z - 1)) * 3.5, 0, 3.5);
      const taper = foot > 0.78 ? clamp((1 - foot) / 0.22, 0, 1) : 1.0;
      const h = Math.max(1, Math.round((3.0 + backRise + ripple) * (0.35 + 0.65 * taper)));
      heightMap[idx] = h;

      for (let y = 0; y < h; y++) {
        const isWetFront = z > cz + 10 && y === h - 1;
        const col = isWetFront
          ? mixHex(C.sandWet, pSand(x, y, z), 0.55)
          : mixHex(pSand(x, y, z), C.sandDry, y === h - 1 ? 0.35 : 0.0);
        g.set(x, y, z, col, 'sand');
      }
    }
  }

  // Cluster of dark coastal angular anchor boulders forming a crescent that wedges the driftwood
  const boulders = [
    { x: 24, y: 10, z: 23, rx: 12.0, ry: 11.5, rz: 9.5, seed: 11 },
    { x: 43, y: 14, z: 19, rx: 14.0, ry: 15.0, rz: 10.5, seed: 23 },
    { x: 63, y: 9, z: 25, rx: 11.5, ry: 10.5, rz: 9.0, seed: 37 },
    { x: 17, y: 6, z: 33, rx: 8.0, ry: 6.5, rz: 6.0, seed: 53 },
    { x: 56, y: 7, z: 37, rx: 7.5, ry: 6.5, rz: 6.5, seed: 71 },
    { x: 72, y: 6, z: 34, rx: 7.0, ry: 5.5, rz: 6.0, seed: 89 },
  ];
  for (const b of boulders) {
    stampBoulder(g, b.x, b.y, b.z, b.rx, b.ry, b.rz, b.seed, pRock, C);
  }

  const sandY = (x, z) => {
    const ix = clamp(Math.round(x), 0, DIM_X - 1);
    const iz = clamp(Math.round(z), 0, DIM_Z - 1);
    return Math.max(1, heightMap[iz * DIM_X + ix]);
  };

  // Main thick sun-bleached driftwood trunk lying solidly along the sand, wedged against front boulder bases
  const mainLog = [
    [13, sandY(13, 39) + 1, 39],
    [22, sandY(22, 37) + 2, 37],
    [32, sandY(32, 34) + 3, 34],
    [43, sandY(43, 31) + 4, 31],
    [54, sandY(54, 33) + 3, 33],
    [65, sandY(65, 36) + 2, 36],
    [74, sandY(74, 38) + 1, 38],
  ];
  strand(g, mainLog, pDrift, 2, 'timber');
  // Root flare / broken butt end resting solidly on the left tide-line sand
  g.ellipsoid(13, sandY(13, 39) + 1, 39, 2.8, 2.1, 2.5, pDrift, 'timber');
  g.ellipsoid(12, sandY(12, 39) + 1, 39, 1.8, 1.6, 1.8, pEnd, 'endgrain');
  g.ellipsoid(74, sandY(74, 38) + 1, 38, 2.0, 1.6, 2.0, pEnd, 'endgrain');

  // Grounded forked stub branching naturally off the main log onto the front sand
  const branchA = [
    [32, sandY(32, 34) + 3, 34],
    [36, sandY(36, 39) + 2, 39],
    [41, sandY(41, 44) + 1, 44],
  ];
  strand(g, branchA, pDrift, 1, 'timber');
  g.ellipsoid(41, sandY(41, 44) + 1, 44, 1.4, 1.1, 1.4, pEnd, 'endgrain');

  // Secondary weathered timber spar wedged low against the right-front boulder pocket
  const branchB = [
    [52, sandY(52, 34) + 3, 34],
    [57, sandY(57, 40) + 2, 40],
    [64, sandY(64, 43) + 1, 43],
  ];
  strand(g, branchB, pDrift, 1, 'timber');
  g.ellipsoid(64, sandY(64, 43) + 1, 43, 1.3, 1.1, 1.3, pEnd, 'endgrain');

  // Fill small sand/pebble fillets beneath any slight log overhangs so trunks sit solidly grounded
  for (const pts of [mainLog, branchA, branchB]) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[2] - a[2]), 1);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const lx = Math.round(a[0] + (b[0] - a[0]) * t);
        const ly = Math.round(a[1] + (b[1] - a[1]) * t);
        const lz = Math.round(a[2] + (b[2] - a[2]) * t);
        const ground = sandY(lx, lz);
        if (ly - ground > 1) {
          for (let y = ground; y < ly - 1; y++) {
            for (let dz = -1; dz <= 1; dz++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx * dx + dz * dz <= 1 && !g.isSolid(lx + dx, y, lz + dz)) {
                  g.set(lx + dx, y, lz + dz, mixHex(C.sandWet, pSand(lx + dx, y, lz + dz), 0.55), 'sand');
                }
              }
            }
          }
        }
      }
    }
  }

  // Dried wrack / kelp ribbons draped along the sandy tide line and tucked against boulders
  const wracks = [
    [[14, 43], [22, 44], [31, 41], [39, 43], [48, 42]],
    [[54, 43], [61, 44], [68, 42], [75, 40]],
    [[26, 37], [34, 36], [42, 38]],
  ];
  for (const w of wracks) {
    const pts = [];
    for (const [wx, wz] of w) {
      const h = heightMap[wz * DIM_X + wx];
      if (h > 0) pts.push([wx, h, wz]);
    }
    if (pts.length >= 2) {
      strand(
        g,
        pts,
        (x, y, z) => {
          const r = hash2(x, z, 829);
          return r > 0.65 ? C.wrackDry : r > 0.32 ? C.wrackOlive : C.wrackDark;
        },
        0,
        'foliage'
      );
    }
  }

  // Drape a couple of kelp strands over the low boulder shoulders
  strand(g, [[22, 16, 33], [24, 12, 36], [26, 7, 38]], C.wrackOlive, 0, 'foliage');
  strand(g, [[51, 13, 33], [52, 9, 36], [53, 5, 39]], C.wrackDark, 0, 'foliage');

  // Barnacle flecks on the lowest dark boulder skirts
  for (let y = 2; y <= 7; y++) {
    for (let z = 14; z < DIM_Z - 12; z++) {
      for (let x = 10; x < DIM_X - 10; x++) {
        if (!g.isSolid(x, y, z)) continue;
        const exposed =
          !g.isSolid(x + 1, y, z) ||
          !g.isSolid(x - 1, y, z) ||
          !g.isSolid(x, y, z + 1) ||
          !g.isSolid(x, y, z - 1);
        if (!exposed) continue;
        if (hash3(x, y, z, 947) > 0.90) {
          g.set(x, y, z, C.barnacle, 'stone');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  return finish(ITEM_ID, buildGrid(), opts, {
    subGroup: 'coastal',
    landformFamily: 'coastal',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Driftwood Tide-Line Boulders',
  nameZh: '高潮线浮木与海礁堆',
  category: 'biome_wonder',
  subGroup: 'coastal',
  landformFamily: 'coastal',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
