import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_swamp_peat_moss_stepping_stones';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

const EMPTY_LIST = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Mistfen Dark Peat Humus, Moss Hummocks & Wet Stepping Stones',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: EMPTY_LIST,
  fluidSources: EMPTY_LIST,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'swamp_peat',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'emerald_forest',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.38, 0.92]),
  wetnessZones: Object.freeze(['peat_silt_trough', 'wet_stepping_slab', 'damp_sphagnum_hummock']),
  grassAllowedMask: 'moss_hummocks_only',
  pbrBakeReady: true,
});

function hash2(a, b, seed = 211) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function toroidalDelta(a, b, m) {
  let d = a - b;
  const half = m * 0.5;
  if (d > half) d -= m;
  else if (d < -half) d += m;
  return d;
}

function periodicHummockField(x, z) {
  const tx = (x / W) * TWO_PI;
  const tz = (z / D) * TWO_PI;
  const a = Math.sin(tx * 2 + 0.4) * Math.cos(tz * 2 + 0.9);
  const b = Math.cos(tx * 3 - tz * 2 + 1.5) * 0.55;
  const c = Math.sin(tx * 1 + tz * 3 - 1.1) * 0.45;
  const d = Math.cos(tx * 5 + tz * 4 + 0.2) * 0.2;
  return a + b + c + d;
}

// Flat mossy stepping slabs winding periodically across the bog (y~6-7)
const STEPPING_STONES = [
  { x: 10, z: 7, rx: 4.8, rz: 3.9, rot: 0.2, h: 6 },
  { x: 24, z: 16, rx: 4.4, rz: 3.6, rot: -0.3, h: 7 },
  { x: 39, z: 27, rx: 5.2, rz: 4.1, rot: 0.5, h: 6 },
  { x: 54, z: 38, rx: 4.5, rz: 3.8, rot: -0.15, h: 7 },
  { x: 68, z: 51, rx: 4.9, rz: 3.7, rot: 0.35, h: 6 },
  { x: 78, z: 66, rx: 4.3, rz: 4.0, rot: -0.4, h: 6 },
  { x: 18, z: 56, rx: 4.6, rz: 3.5, rot: 0.1, h: 6 },
  { x: 46, z: 66, rx: 4.2, rz: 3.4, rot: -0.25, h: 7 },
  { x: 61, z: 16, rx: 4.0, rz: 3.3, rot: 0.4, h: 6 },
];

// Rotted bog-wood fragments nestled in peat troughs and hummock edges
const BOG_WOOD = [
  { x0: 14, z0: 31, x1: 23, z1: 36 },
  { x0: 47, z0: 14, x1: 54, z1: 20 },
  { x0: 32, z0: 68, x1: 40, z1: 73 },
  { x0: 64, z0: 34, x1: 71, z1: 39 },
  { x0: 6, z0: 46, x1: 12, z1: 51 },
];

// Rich quantized swamp palettes
const SUBSOIL_PAL = [0x1c1510, 0x221913, 0x271d16, 0x18120e];
const PEAT_PAL = [
  0x2d2118, 0x35271c, 0x261c14, 0x3d2d20, 0x31241a, 0x453425,
];
const PEAT_SILT_SHEEN = [
  0x3b3126, 0x463a2d, 0x2f2922,
];
const MOSS_DEEP_PAL = [
  0x2f4d27, 0x37592d, 0x294422, 0x3f6432,
];
const MOSS_EMERALD_PAL = [
  0x487236, 0x52803c, 0x3e6630, 0x5c8d42,
];
const MOSS_CHARTREUSE_PAL = [
  0x769f40, 0x86ad46, 0x6b923a, 0x95ba4e, 0x648836,
];
const BOG_WOOD_PAL = [
  0x4f3a28, 0x5d4530, 0x423021, 0x6b5038,
];
const STONE_PAL = [
  0x575d5e, 0x636a6b, 0x4b5152, 0x6f7574, 0x5d6460, 0x797f7c,
];

function fillGrid(g) {
  const heightMap = new Int16Array(W * D);
  const stonePainter = paint('ashlar', 0x5f6666, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.05 });

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const hf = periodicHummockField(x, z);
      const jitter = hash2(x, z, 6011);

      let topY = 5;
      let topCol = PEAT_PAL[0];
      let topMat = 'peat_silt';

      if (hf < -0.18) {
        // Dark soggy espresso-brown peat silt trough (y~3-4, strictly dry-shell)
        topY = hf < -0.68 ? 3 : 4;
        if (jitter > 0.78) {
          topCol = PEAT_SILT_SHEEN[Math.floor(hash2(x, z, 6079) * PEAT_SILT_SHEEN.length)];
        } else {
          topCol = PEAT_PAL[Math.floor(hash2(x, z, 6133) * PEAT_PAL.length)];
        }
        topMat = 'peat_silt';
      } else if (hf < 0.22) {
        // Damp peat-moss transition bank (y~5-6)
        topY = hf < 0.02 ? 5 : 6;
        if (jitter > 0.42) {
          topCol = MOSS_DEEP_PAL[Math.floor(hash2(x, z, 6217) * MOSS_DEEP_PAL.length)];
          topMat = 'sphagnum_moss';
        } else {
          topCol = PEAT_PAL[Math.floor(hash2(x, z, 6299) * PEAT_PAL.length)];
          topMat = 'peat_silt';
        }
      } else {
        // Raised chartreuse/emerald sphagnum moss hummock (y~6-9)
        if (hf > 1.15) topY = 9;
        else if (hf > 0.80) topY = 8;
        else if (hf > 0.48) topY = 7;
        else topY = 6;

        if (topY >= 8) {
          topCol = jitter > 0.35
            ? MOSS_CHARTREUSE_PAL[Math.floor(hash2(x, z, 6373) * MOSS_CHARTREUSE_PAL.length)]
            : MOSS_EMERALD_PAL[Math.floor(hash2(x, z, 6449) * MOSS_EMERALD_PAL.length)];
          topMat = 'moss_hummock';
        } else if (topY === 7) {
          topCol = jitter > 0.68
            ? MOSS_CHARTREUSE_PAL[Math.floor(hash2(x, z, 6521) * MOSS_CHARTREUSE_PAL.length)]
            : MOSS_EMERALD_PAL[Math.floor(hash2(x, z, 6599) * MOSS_EMERALD_PAL.length)];
          topMat = 'sphagnum_moss';
        } else {
          topCol = MOSS_DEEP_PAL[Math.floor(hash2(x, z, 6679) * MOSS_DEEP_PAL.length)];
          topMat = 'sphagnum_moss';
        }
      }

      // Flat mossy stepping slabs (y~6-7)
      for (let s = 0; s < STEPPING_STONES.length; s++) {
        const st = STEPPING_STONES[s];
        const dx = toroidalDelta(x, st.x, W);
        const dz = toroidalDelta(z, st.z, D);
        const cosR = Math.cos(st.rot);
        const sinR = Math.sin(st.rot);
        const lx = dx * cosR - dz * sinR;
        const lz = dx * sinR + dz * cosR;
        const e = (lx * lx) / (st.rx * st.rx) + (lz * lz) / (st.rz * st.rz);
        if (e <= 1.0) {
          topY = st.h;
          const rimMoss = e > 0.72 && hash2(x, z, 7001 + s) > 0.42;
          if (rimMoss) {
            topCol = MOSS_EMERALD_PAL[Math.floor(hash2(x, z, 7109) * MOSS_EMERALD_PAL.length)];
            topMat = 'sphagnum_moss';
          } else {
            topCol = hash2(x, z, 7207) > 0.5
              ? STONE_PAL[Math.floor(hash2(Math.floor(x / 2), Math.floor(z / 2), 7309) * STONE_PAL.length)]
              : stonePainter(x, topY, z);
            topMat = 'wet_stone';
          }
          break;
        }
      }

      heightMap[idx] = topY;

      // Solidly fill y = 0..topY (zero holes, zero hollow undersides)
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(x, y, z, topCol, topMat);
        } else if (y === topY - 1 && topMat === 'wet_stone') {
          g.set(x, y, z, STONE_PAL[2], 'wet_stone');
        } else if (y === topY - 1 && (topMat === 'moss_hummock' || topMat === 'sphagnum_moss')) {
          g.set(x, y, z, MOSS_DEEP_PAL[Math.floor(hash2(x, z, 7411) * MOSS_DEEP_PAL.length)], 'sphagnum_moss');
        } else if (y >= 2) {
          g.set(x, y, z, PEAT_PAL[Math.floor(hash2(x, y * 5 + z, 7517) * PEAT_PAL.length)], 'peat_silt');
        } else {
          g.set(x, y, z, SUBSOIL_PAL[Math.floor(hash2(x, y * 3 + z, 7603) * SUBSOIL_PAL.length)], 'subsoil');
        }
      }
    }
  }

  // Rotted bog-wood fragments anchored firmly onto the surface (zero floating)
  for (let i = 0; i < BOG_WOOD.length; i++) {
    const bw = BOG_WOOD[i];
    const steps = Math.max(Math.abs(bw.x1 - bw.x0), Math.abs(bw.z1 - bw.z0)) * 2;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const wx = wrap(Math.round(bw.x0 + (bw.x1 - bw.x0) * t), W);
      const wz = wrap(Math.round(bw.z0 + (bw.z1 - bw.z0) * t), D);
      const base = heightMap[wz * W + wx];
      const top = Math.min(9, Math.max(5, base + (k % 3 === 0 ? 1 : 0)));
      for (let y = base; y <= top; y++) {
        g.set(wx, y, wz, BOG_WOOD_PAL[(i + k) % BOG_WOOD_PAL.length], 'bog_wood');
      }
      // 1-voxel wide wet bark shoulder
      const sx = wrap(wx + 1, W);
      const sBase = heightMap[wz * W + sx];
      if (sBase <= top && top - sBase <= 2) {
        for (let y = sBase; y <= Math.min(top, sBase + 1); y++) {
          g.set(sx, y, wz, BOG_WOOD_PAL[(i + k + 2) % BOG_WOOD_PAL.length], 'bog_wood');
        }
      }
    }
  }

  // Subtle moss crest accent connecting adjacent chartreuse cushion peaks
  strand(g, [[4, Math.min(9, heightMap[4 * W + 4]), 4], [5, Math.min(9, heightMap[5 * W + 5]), 5]], MOSS_CHARTREUSE_PAL[0], 0, 'moss_hummock');
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_swamp_peat_moss_stepping_stones",
  "sizeM": [
    4,
    4
  ],
  "grid": [
    80,
    80
  ],
  "voxelSizeM": 0.05,
  "zones": [
    "natural"
  ],
  "grades": [],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "N1",
    "N1",
    "N1",
    "N1"
  ],
  "semanticMaterials": [
    "foliage",
    "soil",
    "stone",
    "timber"
  ],
  "heightRangeMm": [
    -150,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 1
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  fillGrid(g);
  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: EMPTY_LIST,
    fluidSources: EMPTY_LIST,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
