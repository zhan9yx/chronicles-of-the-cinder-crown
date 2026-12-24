import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_coastal_salt_pitted_honeycomb_rock';
export const VOXEL_SIZE = 0.0625;
const DIM_X = 60;
const DIM_Y = 54;
const DIM_Z = 52;
const CANONICAL_MATS = Object.freeze(['stone', 'sand']);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(a, b, seed = 179) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 313) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise3(x, y, z, seed = 313) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);
  const x00 = n000 + (n100 - n000) * ux;
  const x10 = n010 + (n110 - n010) * ux;
  const x01 = n001 + (n101 - n001) * ux;
  const x11 = n011 + (n111 - n011) * ux;
  const y0 = x00 + (x10 - x00) * uy;
  const y1 = x01 + (x11 - x01) * uy;
  return y0 + (y1 - y0) * uz;
}

// 3D Voronoi cell distance metric for tafoni / honeycomb alveoli cavities
function worley3(x, y, z, seed = 521) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  let f1 = 999;
  let f2 = 999;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = ix + dx;
        const cy = iy + dy;
        const cz = iz + dz;
        const px = cx + 0.15 + hash3(cx, cy, cz, seed) * 0.7;
        const py = cy + 0.15 + hash3(cx, cy, cz, seed + 19) * 0.7;
        const pz = cz + 0.15 + hash3(cx, cy, cz, seed + 37) * 0.7;
        const d = Math.hypot(x - px, y - py, z - pz);
        if (d < f1) {
          f2 = f1;
          f1 = d;
        } else if (d < f2) {
          f2 = d;
        }
      }
    }
  }
  return { f1, f2, edge: f2 - f1 };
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

  const pSandstone = paint('ashlar', 0xb69569, { courseH: 5, blockW: 11, blockD: 11, mortar: false, variance: 0.08 });
  const pSand = paint('plaster', 0xc2b08b, { variance: 0.06 });

  const C = {
    ribRim: 0xd9c7a4,
    saltCrust: 0xe3dfd2,
    honeyMid: 0xb9915d,
    alveoliMid: 0x7b5638,
    alveoliDeep: 0x4b3322,
    skirtDark: 0x3b4045,
    skirtMid: 0x585c5d,
  };

  const cx = DIM_X * 0.5;
  const cy = 20.0;
  const cz = DIM_Z * 0.5;

  // Grounded irregular coastal rock apron fused naturally into the boulder skirt
  for (let z = 0; z < DIM_Z; z++) {
    for (let x = 0; x < DIM_X; x++) {
      const nx = (x - cx) / 27.0;
      const nz = (z - cz) / 23.0;
      const warp = (vnoise3(x * 0.11, 0.5, z * 0.11, 71) - 0.5) * 0.30;
      const d = Math.hypot(nx, nz) + warp;
      if (d > 1.0) continue;

      const h = Math.max(1, Math.round(9 * Math.pow(clamp(1 - d, 0, 1), 0.92)));
      for (let y = 0; y < h; y++) {
        const isSand = y === h - 1 && d > 0.72 && hash2(x, z, 199) > 0.42;
        if (isSand) {
          g.set(x, y, z, pSand(x, y, z), 'sand');
        } else {
          g.set(x, y, z, y < 3 ? C.skirtDark : C.skirtMid, 'stone');
        }
      }
    }
  }

  // Sculpt main coastal sandstone boulder with flared base & deep tafoni/honeycomb salt-weathering pits
  for (let y = 0; y < DIM_Y - 2; y++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      for (let x = 2; x < DIM_X - 2; x++) {
        const ny = (y - cy) / 26.5;
        // Flared wide base tapering smoothly upward to an asymmetric flat-ish wind-planed crown
        const flare = Math.pow(clamp(1 - y / 30, 0, 1), 1.35) * 6.5;
        const rxEff = 20.0 + flare;
        const rzEff = 16.5 + flare * 0.85;
        const nx = (x - cx) / rxEff;
        const nz = (z - cz) / rzEff;

        const tiltX = nx - ny * 0.14;
        const macroNoise = vnoise3(x * 0.085, y * 0.075, z * 0.085, 229);
        const ridgeFacet = Math.sin(Math.atan2(z - cz, x - cx) * 4 + y * 0.05) * 0.08;
        const rawDist = Math.hypot(tiltX, Math.max(0, ny * 1.15), nz * 1.04) + (macroNoise - 0.5) * 0.28 + ridgeFacet;

        if (rawDist > 1.02) continue;

        // Honeycomb weathering strongest on vertical and overhanging windward sides (y=8..44)
        const sideFactor = clamp(1 - Math.abs(ny) * 0.88, 0.25, 1.0);
        const cell = worley3(x * 0.17, y * 0.19, z * 0.17, 521);
        const isPit = cell.f1 < 0.43 && cell.edge > 0.075;

        // Carve alveoli pockets into the outer shell while preserving a solid core
        const pitDepth = isPit && rawDist > 0.68 && y >= 7 && y <= DIM_Y - 7
          ? (0.43 - cell.f1) * 0.60 * sideFactor
          : 0;

        const effectiveDist = rawDist + pitDepth;
        if (effectiveDist > 0.98) continue;

        // Color & strata mapping
        let col;
        if (y < 9) {
          col = mixHex(C.skirtDark, C.skirtMid, clamp((y - 2) / 7, 0, 1));
          if (y >= 7 && hash3(x, y, z, 617) > 0.62) {
            col = mixHex(col, C.saltCrust, 0.42);
          }
        } else {
          const strata = (Math.sin(y * 0.44 + macroNoise * 2.5) + 1) * 0.5;
          const ribT = clamp(1 - cell.edge * 5.2, 0, 1);

          if (cell.f1 < 0.38 && rawDist > 0.66) {
            // Darkened recessed alveoli cavities
            col = mixHex(C.alveoliDeep, C.alveoliMid, clamp(cell.f1 / 0.38, 0, 1));
          } else if (ribT > 0.58) {
            // Wind-carved protruding ribs with pale salt-crust highlights
            col = mixHex(C.ribRim, C.saltCrust, (ribT - 0.58) * 1.45);
          } else {
            col = mixHex(pSandstone(x, y, z), C.honeyMid, strata * 0.48);
          }
        }

        g.set(x, y, z, col, 'stone');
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
  name: 'Salt-Pitted Honeycomb Rock',
  nameZh: '盐风化蜂窝海蚀岩',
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
