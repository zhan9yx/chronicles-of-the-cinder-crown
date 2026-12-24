import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_coastal_intertidal_barnacle_bench';
export const VOXEL_SIZE = 0.0625;
const DIM_X = 84;
const DIM_Y = 32;
const DIM_Z = 60;
const CANONICAL_MATS = Object.freeze(['stone', 'sand', 'foliage']);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(a, b, seed = 101) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 211) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise2(x, z, seed = 101) {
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

function fbm2(x, z, seed = 101) {
  return (
    vnoise2(x, z, seed) * 0.56 +
    vnoise2(x * 2.07 + 3.1, z * 2.03 - 1.7, seed + 17) * 0.29 +
    vnoise2(x * 4.13 - 2.3, z * 4.09 + 4.4, seed + 37) * 0.15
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

function buildGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const pBasalt = paint('ashlar', 0x3b4147, { courseH: 4, blockW: 12, blockD: 12, mortar: false, variance: 0.08 });
  const pSlate = paint('ashlar', 0x525a61, { courseH: 3, blockW: 10, blockD: 10, mortar: false, variance: 0.07 });
  const pSandstone = paint('ashlar', 0x7b7568, { courseH: 4, blockW: 11, blockD: 11, mortar: false, variance: 0.08 });
  const pSand = paint('plaster', 0xa69b84, { variance: 0.06 });

  const C = {
    wetDark: 0x262c30,
    intertidalMid: 0x3a4247,
    slateTop: 0x596268,
    sandstoneRim: 0x847b69,
    saltCrust: 0xbcb9ad,
    barnacleLight: 0xd6d2c5,
    barnacleShade: 0xa29e90,
    barnaclePore: 0x4b4a43,
    seaweedDark: 0x3d4d24,
    seaweedOlive: 0x556630,
    seaweedOchre: 0x6f7332,
    poolFloor: 0x2f383a,
    poolSand: 0x8f8772,
    pebbleLight: 0x7d807b,
    pebbleDark: 0x44494d,
  };

  // Two dry tide-pool depressions on the lower and middle wave-cut shelves
  const poolA = { cx: 29, cz: 38, rx: 11.5, rz: 7.5, depth: 3.6 };
  const poolB = { cx: 56, cz: 29, rx: 10.0, rz: 7.0, depth: 4.2 };

  const heightMap = new Int16Array(DIM_X * DIM_Z);
  const poolMask = new Uint8Array(DIM_X * DIM_Z);

  const cx = DIM_X * 0.5;
  const cz = DIM_Z * 0.5;

  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const idx = z * DIM_X + x;
      const nx = (x - cx) / (DIM_X * 0.48);
      const nz = (z - cz) / (DIM_Z * 0.47);
      const warp = (fbm2(x * 0.085, z * 0.085, 31) - 0.5) * 0.34;
      const radial = Math.hypot(nx * 0.96, nz * 1.04) + warp;
      if (radial > 1.02) {
        heightMap[idx] = 0;
        continue;
      }

      // Stepped intertidal bench rising toward the back (-z) and right (+x)
      const slope = clamp((1 - z / (DIM_Z - 1)) * 0.85 + (x / (DIM_X - 1)) * 0.25, 0, 1);
      const nFine = fbm2(x * 0.14, z * 0.14, 73);
      const nStrata = Math.sin(z * 0.17 + x * 0.06 + nFine * 2.4) * 0.6;

      let h = 4;
      if (slope > 0.72) {
        h = 19 + Math.round((nFine - 0.5) * 4.5 + nStrata);
      } else if (slope > 0.42) {
        h = 11 + Math.round((nFine - 0.5) * 3.5 + nStrata);
      } else {
        h = 5 + Math.round((nFine - 0.5) * 2.5 + nStrata * 0.6);
      }

      // Feather outer rock apron cleanly down to y=0
      if (radial > 0.78) {
        const t = clamp((radial - 0.78) / 0.24, 0, 1);
        h = Math.max(1, Math.round(h * (1 - t * t * 0.85)));
      }

      // Sculpt sharp bedding step edges
      if (slope > 0.39 && slope <= 0.45 && radial < 0.88) {
        h = Math.round(h + (slope - 0.42) * 38);
      }
      if (slope > 0.69 && slope <= 0.75 && radial < 0.86) {
        h = Math.round(h + (slope - 0.72) * 45);
      }

      // Carve strictly DRY tide-pool depressions
      const da = Math.hypot((x - poolA.cx) / poolA.rx, (z - poolA.cz) / poolA.rz) + (nFine - 0.5) * 0.22;
      const db = Math.hypot((x - poolB.cx) / poolB.rx, (z - poolB.cz) / poolB.rz) + (nFine - 0.5) * 0.22;
      if (da < 0.96 && h >= 5) {
        const carve = Math.round(poolA.depth * (1 - da * da));
        h = Math.max(2, h - carve);
        poolMask[idx] = da < 0.78 ? 1 : 2;
      } else if (db < 0.96 && h >= 8) {
        const carve = Math.round(poolB.depth * (1 - db * db));
        h = Math.max(5, h - carve);
        poolMask[idx] = db < 0.78 ? 1 : 2;
      }

      heightMap[idx] = clamp(h, 1, DIM_Y - 5);
    }
  }

  // Fill solid rock bench with horizontal strata & subtle seaward undercut
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const idx = z * DIM_X + x;
      const top = heightMap[idx];
      if (top <= 0) continue;

      const isPool = poolMask[idx];
      const nLoc = fbm2(x * 0.16, z * 0.16, 149);

      for (let y = 0; y < top; y++) {
        // Subtle wave-cut undercut on mid-height seaward vertical faces
        if (y >= 2 && y <= 4 && top >= 10 && z > 22 && nLoc > 0.52) {
          const zAhead = z + 1 < DIM_Z ? heightMap[(z + 1) * DIM_X + x] : 0;
          if (zAhead < 3) continue;
        }

        const seam = ((y + Math.round(Math.sin(x * 0.11 + z * 0.09) * 1.1)) % 5) === 0;
        let col;
        let mat = 'stone';

        if (y < 4) {
          col = mixHex(C.wetDark, pBasalt(x, y, z), 0.45);
        } else if (y < 9) {
          col = seam ? C.wetDark : mixHex(C.intertidalMid, pBasalt(x, y, z), 0.65);
        } else if (y < 15) {
          col = seam ? C.intertidalMid : mixHex(pSlate(x, y, z), C.slateTop, 0.35);
        } else {
          col = seam ? C.intertidalMid : mixHex(pSandstone(x, y, z), C.sandstoneRim, 0.35);
        }

        // Top surface dressing
        if (y === top - 1) {
          if (isPool === 1) {
            if (hash2(x, z, 311) > 0.48) {
              col = mixHex(C.poolSand, pSand(x, y, z), 0.55);
              mat = 'sand';
            } else {
              col = mixHex(C.poolFloor, C.wetDark, 0.35);
            }
          } else if (isPool === 2) {
            col = mixHex(col, C.saltCrust, 0.42);
          } else if (top >= 17 && nLoc > 0.55) {
            col = mixHex(col, C.saltCrust, 0.32);
          } else if (top <= 7 && nLoc > 0.62) {
            col = mixHex(col, C.wetDark, 0.25);
          }
        }

        g.set(x, y, z, col, mat);
      }
    }
  }

  // Scattered embedded dry pebbles inside the tide-pool depressions
  const pebbles = [
    [25, 37, 1.8, 1.0, 1.4, C.pebbleLight],
    [32, 40, 2.0, 1.1, 1.6, C.pebbleDark],
    [29, 34, 1.4, 0.9, 1.3, C.sandstoneRim],
    [35, 36, 1.5, 0.9, 1.2, C.pebbleLight],
    [53, 28, 1.7, 1.0, 1.5, C.pebbleDark],
    [58, 31, 1.9, 1.1, 1.4, C.pebbleLight],
    [55, 25, 1.4, 0.9, 1.2, C.sandstoneRim],
  ];
  for (const [px, pz, rx, ry, rz, col] of pebbles) {
    const py = heightMap[pz * DIM_X + px];
    if (py > 1) {
      g.ellipsoid(px, py, pz, rx, ry, rz, col, 'stone');
    }
  }

  // Chalky barnacle crust clusters clinging along shelf rims and lower intertidal steps
  const barnacleZones = [
    { cx: 19, cz: 41, r: 7 },
    { cx: 39, cz: 45, r: 6 },
    { cx: 47, cz: 36, r: 7 },
    { cx: 65, cz: 34, r: 6 },
    { cx: 24, cz: 25, r: 6 },
    { cx: 44, cz: 22, r: 6 },
    { cx: 62, cz: 19, r: 5 },
    { cx: 32, cz: 16, r: 5 },
  ];
  for (const bz of barnacleZones) {
    for (let dz = -bz.r; dz <= bz.r; dz++) {
      for (let dx = -bz.r; dx <= bz.r; dx++) {
        const x = bz.cx + dx;
        const z = bz.cz + dz;
        if (x < 1 || x >= DIM_X - 1 || z < 1 || z >= DIM_Z - 1) continue;
        const dist = Math.hypot(dx, dz);
        if (dist > bz.r) continue;
        const idx = z * DIM_X + x;
        const top = heightMap[idx];
        if (top <= 1 || poolMask[idx] === 1) continue;
        const prob = (1 - dist / bz.r) * 0.78;
        if (hash2(x, z, 503) < prob) {
          const isPore = hash3(x, top, z, 607) > 0.74;
          const col = isPore
            ? C.barnaclePore
            : hash2(x, z, 709) > 0.45
              ? C.barnacleLight
              : C.barnacleShade;
          g.set(x, top, z, col, 'stone');
          if (!isPore && dist < bz.r * 0.55 && hash2(x, z, 811) > 0.72) {
            g.set(x, top + 1, z, C.barnacleLight, 'stone');
          }
        }
      }
    }
  }

  // Olive seaweed / rockweed strips draped over shelf steps and into dry pool rims
  const seaweedRibbons = [
    [[21, 30], [23, 33], [26, 36]],
    [[37, 32], [35, 36], [33, 39]],
    [[48, 25], [50, 28], [52, 31]],
    [[61, 22], [60, 25], [58, 28]],
    [[16, 34], [17, 38], [18, 43]],
    [[43, 39], [44, 42], [42, 46]],
    [[28, 20], [29, 24], [31, 27]],
    [[54, 17], [55, 20], [57, 23]],
    [[68, 26], [69, 30], [67, 34]],
  ];
  for (let i = 0; i < seaweedRibbons.length; i++) {
    const ribbon = seaweedRibbons[i];
    const pts3d = [];
    for (const [rx, rz] of ribbon) {
      const h = heightMap[clamp(rz, 0, DIM_Z - 1) * DIM_X + clamp(rx, 0, DIM_X - 1)];
      if (h > 0) pts3d.push([rx, h, rz]);
    }
    if (pts3d.length < 2) continue;
    strand(
      g,
      pts3d,
      (x, y, z) => {
        const t = hash3(x, y, z, 919 + i);
        return t > 0.66 ? C.seaweedOchre : t > 0.32 ? C.seaweedOlive : C.seaweedDark;
      },
      0,
      'foliage'
    );
    // Widen seaweed mats slightly where they hug the stone
    for (const [px, py, pz] of pts3d) {
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1]]) {
        const nx = px + ox;
        const nz = pz + oz;
        if (nx >= 0 && nx < DIM_X && nz >= 0 && nz < DIM_Z) {
          const nh = heightMap[nz * DIM_X + nx];
          if (nh > 0 && Math.abs(nh - py) <= 2 && hash2(nx, nz, 971) > 0.38) {
            g.set(nx, nh, nz, hash2(nx, nz, 991) > 0.5 ? C.seaweedOlive : C.seaweedDark, 'foliage');
          }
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
  name: 'Intertidal Barnacle Bench',
  nameZh: '潮间带藤壶阶梯岩台',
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
