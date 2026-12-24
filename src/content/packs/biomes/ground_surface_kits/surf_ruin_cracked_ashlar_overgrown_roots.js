import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_ruin_cracked_ashlar_overgrown_roots';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

const EMPTY_LIST = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Ancient Ruin Tilted Ashlar Slabs & Overgrown Mossy Cracks',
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
  subZone: 'ruin_paving',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'universal',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.62, 0.94]),
  wetnessZones: Object.freeze(['mossy_fissure', 'weathered_ashlar_slab']),
  grassAllowedMask: 'fissures_and_slab_joints',
  pbrBakeReady: true,
});

function hash2(a, b, seed = 313) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrap(n, m) {
  return ((n % m) + m) % m;
}

// Grid divides 80 cleanly: 4 columns x 5 rows -> 20x16 ashlar slabs (running bond)
const SLAB_W = 20;
const SLAB_D = 16;
const COLS = W / SLAB_W; // 4
const ROWS = D / SLAB_D; // 5

// Precompute per-slab deterministic tilt, height, fracture and tone
const SLABS = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const hBase = 6 + Math.floor(hash2(c, r, 8011) * 3); // 6, 7, or 8
    const tiltX = (hash2(c, r, 8111) - 0.5) * 0.14;
    const tiltZ = (hash2(c, r, 8219) - 0.5) * 0.14;
    const diagFracture = hash2(c, r, 8317) > 0.55;
    const fracOffset = (hash2(c, r, 8419) - 0.5) * 6;
    const fracAngle = hash2(c, r, 8521) * Math.PI;
    const fracPhase = hash2(c, r, 8597) * TWO_PI;
    const toneIdx = Math.floor(hash2(c, r, 8623) * 8);
    const hasRubble = hash2(c, r, 8731) > 0.48;
    SLABS.push({ hBase, tiltX, tiltZ, diagFracture, fracOffset, fracAngle, fracPhase, toneIdx, hasRubble });
  }
}

// Periodic creeping roots emerging through fissures and hugging slab tops
const ROOTS = [
  { x0: 0, z0: 15, x1: 22, z1: 20, amp: 2.2 },
  { x0: 38, z0: 31, x1: 63, z1: 42, amp: 2.6 },
  { x0: 57, z0: 62, x1: 79, z1: 71, amp: 1.9 },
  { x0: 14, z0: 47, x1: 31, z1: 63, amp: 2.4 },
  { x0: 68, z0: 10, x1: 79, z1: 24, amp: 1.8 },
];

// Rich quantized ruin palettes
const SUBSOIL_PAL = [0x312820, 0x3a3026, 0x28211b, 0x42362a];
const DIRT_PAL = [0x503f30, 0x5c4836, 0x453629, 0x67513d];
const ASHLAR_PAL = [
  0x8e887d, 0x9b9487, 0x807b71, 0xa69f90,
  0x76726a, 0x958f82, 0xb0a898, 0x878177,
];
const ASHLAR_EDGE_PAL = [0x67635b, 0x5c5851, 0x716c63];
const BRICK_RUBBLE_PAL = [0x8b4d38, 0x9c5a42, 0x77402e, 0xa8674c];
const MOSS_PAL = [
  0x2f5a2d, 0x3b6e35, 0x4a823c, 0x5a9644, 0x274c26, 0x67a34b,
];
const ROOT_PAL = [0x5c432c, 0x6b4e34, 0x4c3724, 0x78593c];

function fillGrid(g) {
  const heightMap = new Int16Array(W * D);
  const ashlarPaint = paint('ashlar', 0x928c80, { plane: 'xz', blockW: SLAB_W, blockD: SLAB_D, variance: 0.05 });

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const row = Math.floor(z / SLAB_D);
      const staggerX = (row & 1) * (SLAB_W / 2);
      const sx = wrap(x + staggerX, W);
      const col = Math.floor(sx / SLAB_W);
      const lx = sx - col * SLAB_W;
      const lz = z - row * SLAB_D;

      const slab = SLABS[row * COLS + col];

      // Joint gaps between ashlar slabs (1-2 voxels wide, slightly organic)
      const wobble = Math.sin((x / W) * TWO_PI * 4 + (z / D) * TWO_PI * 2) * 0.55;
      const edgeDistX = Math.min(lx, SLAB_W - 1 - lx);
      const edgeDistZ = Math.min(lz, SLAB_D - 1 - lz);
      const jointGap = (edgeDistX <= 0.7 + (wobble > 0.3 ? 0.5 : 0)) || (edgeDistZ <= 0.7 + (wobble < -0.3 ? 0.5 : 0));

      // Organic internal fracture crack on some slabs
      let inFracture = false;
      if (slab.diagFracture && !jointGap) {
        const fx = lx - SLAB_W * 0.5;
        const fz = lz - SLAB_D * 0.5;
        const ca = Math.cos(slab.fracAngle);
        const sa = Math.sin(slab.fracAngle);
        const along = fx * ca + fz * sa;
        const perp = -fx * sa + fz * ca;
        const jag = Math.sin(along * 0.55 + slab.fracPhase) * 1.15 + Math.cos(along * 1.25 - slab.fracPhase) * 0.45;
        const distLine = Math.abs(perp - slab.fracOffset - jag);
        inFracture = distLine < 0.78;
      }

      let topY = 5;
      let topCol = DIRT_PAL[0];
      let topMat = 'ruin_dirt';

      if (jointGap || inFracture) {
        // Deep fissures (y~4-5) bursting with emerald moss, dirt, and crumbled brick rubble
        const rHash = hash2(x, z, 9011);
        topY = rHash > 0.68 ? 5 : 4;
        if (rHash > 0.28) {
          topCol = MOSS_PAL[Math.floor(hash2(x, z, 9091) * MOSS_PAL.length)];
          topMat = 'moss';
          if (rHash > 0.82) topY = 6; // Lush moss tuft spilling out of crack
        } else if (slab.hasRubble && rHash < 0.14) {
          topCol = BRICK_RUBBLE_PAL[Math.floor(hash2(x, z, 9187) * BRICK_RUBBLE_PAL.length)];
          topMat = 'brick_rubble';
          topY = 5;
        } else {
          topCol = DIRT_PAL[Math.floor(hash2(x, z, 9277) * DIRT_PAL.length)];
          topMat = 'ruin_dirt';
        }
      } else {
        // Weathered tilted ashlar slab (y~6-9)
        const rawTilt = (lx - SLAB_W * 0.5) * slab.tiltX + (lz - SLAB_D * 0.5) * slab.tiltZ;
        topY = Math.max(6, Math.min(9, Math.round(slab.hBase + rawTilt)));
        const isEdge = edgeDistX <= 1 || edgeDistZ <= 1;
        const mHash = hash2(x, z, 9349);
        if (isEdge && mHash > 0.62) {
          topCol = MOSS_PAL[Math.floor(hash2(x, z, 9419) * MOSS_PAL.length)];
          topMat = 'moss';
        } else if (isEdge && mHash < 0.22) {
          topCol = ASHLAR_EDGE_PAL[Math.floor(hash2(x, z, 9491) * ASHLAR_EDGE_PAL.length)];
          topMat = 'ashlar_stone';
        } else {
          const base = ASHLAR_PAL[slab.toneIdx];
          const pHex = ashlarPaint(x, topY, z);
          topCol = mHash > 0.55 ? pHex : base;
          topMat = 'ashlar_stone';
        }
        // Occasional small crumbled terracotta brick chunk resting on slab corner
        if (slab.hasRubble && lx >= 2 && lx <= 4 && lz >= 2 && lz <= 3 && mHash > 0.72) {
          topCol = BRICK_RUBBLE_PAL[Math.floor(hash2(x, z, 9587) * BRICK_RUBBLE_PAL.length)];
          topMat = 'brick_rubble';
        }
      }

      heightMap[idx] = topY;

      // Solidly fill y = 0..topY (zero holes, zero hollow undersides)
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(x, y, z, topCol, topMat);
        } else if (y >= 4 && !jointGap && !inFracture) {
          g.set(x, y, z, ASHLAR_PAL[(slab.toneIdx + 4) % ASHLAR_PAL.length], 'ashlar_stone');
        } else if (y >= 2) {
          g.set(x, y, z, DIRT_PAL[Math.floor(hash2(x, y * 5 + z, 9677) * DIRT_PAL.length)], 'ruin_dirt');
        } else {
          g.set(x, y, z, SUBSOIL_PAL[Math.floor(hash2(x, y * 3 + z, 9767) * SUBSOIL_PAL.length)], 'subsoil');
        }
      }
    }
  }

  // Creeping woody roots anchored solidly across fissures and tilted slabs
  for (let i = 0; i < ROOTS.length; i++) {
    const rt = ROOTS[i];
    const steps = Math.max(Math.abs(rt.x1 - rt.x0), Math.abs(rt.z1 - rt.z0)) * 2;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const sway = Math.sin(t * Math.PI * 3 + i) * rt.amp;
      const rx = wrap(Math.round(rt.x0 + (rt.x1 - rt.x0) * t + sway * 0.4), W);
      const rz = wrap(Math.round(rt.z0 + (rt.z1 - rt.z0) * t + sway), D);
      const base = heightMap[rz * W + rx];
      const top = Math.min(10, Math.max(base, base + (k % 4 === 0 ? 1 : 0)));
      for (let y = base; y <= top; y++) {
        g.set(rx, y, rz, ROOT_PAL[(i + k) % ROOT_PAL.length], 'creeping_root');
      }
    }
  }

  // Moss tendril anchor connecting the first root seam
  strand(g, [[1, heightMap[15 * W + 1], 15], [2, heightMap[16 * W + 2], 16]], MOSS_PAL[1], 0, 'moss');
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_ruin_cracked_ashlar_overgrown_roots",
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
    "stairs",
    "natural"
  ],
  "grades": [],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "W18",
    "W18",
    "W18",
    "W18"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "soil",
    "tile",
    "timber"
  ],
  "heightRangeMm": [
    -100,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 18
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
