import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_residential_cobble_moss_lane';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  title: 'Residential Backstreet Patchy Cobble & Mossy Verge',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'residential_lane',
  seamlessMode: 'strip_z',
  zone: 'inner_city',
  biome: 'urban_capital',
  roadGrade: 'residential',
  datumY: 6,
  roughnessRange: Object.freeze([0.62, 0.94]),
  wetnessZones: Object.freeze(['mossy_joints', 'outer_verge_damp']),
  grassAllowedMask: 'outer_verges_and_joints',
  pbrBakeReady: true,
});

const COBBLE_PALETTE = [
  0x6b6861, 0x76726a, 0x807b72, 0x5f5d57,
  0x8a8378, 0x716c63, 0x7c766d, 0x67645d,
];
const WORN_COBBLE_PALETTE = [
  0x8b8479, 0x948d81, 0x7f796e, 0x9c9488,
  0x867f73, 0x90887b,
];
const BRICK_PALETTE = [
  0x9a5942, 0xa86449, 0x8a4d38, 0xb06e52,
  0x92543e, 0x7e4835,
];
const FOUNDATION_PALETTE = [
  0x7a766d, 0x858076, 0x6f6b63, 0x918b80,
  0x66625b,
];
const LOAM_PALETTE = [
  0x4b3b2b, 0x564331, 0x3f3124, 0x5e4a37,
];
const MOSS_PALETTE = [
  0x446032, 0x4f6d3a, 0x39522a, 0x5b7a43,
  0x4a6635,
];
const GRASS_PALETTE = [
  0x4e6e31, 0x5a7b39, 0x43602a, 0x658742,
  0x537334,
];
const SUBBASE_HEX = 0x3c3731;

function mod(n, m) {
  return ((n % m) + m) % m;
}

function hash2(a, b, seed = 101) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrapDeltaZ(z1, z2) {
  let d = z1 - z2;
  if (d > D * 0.5) d -= D;
  if (d < -D * 0.5) d += D;
  return d;
}

function buildCobbleSites() {
  const sites = [];
  const rows = 16; // 5 voxels tall average along Z, periodic modulo 80
  const rowStep = D / rows;
  for (let r = 0; r < rows; r++) {
    const zBase = r * rowStep;
    const cols = 16;
    const colStep = W / cols;
    const stagger = (r & 1) * (colStep * 0.5);
    for (let c = 0; c < cols; c++) {
      const cx = c * colStep + stagger + (hash2(c, r, 11) - 0.5) * 2.2;
      const cz = mod(zBase + (hash2(c, r, 17) - 0.5) * 1.9, D);
      const tone = hash2(c, r, 23);
      const isBrick = hash2(c, r, 31) < 0.22;
      const hJit = hash2(c, r, 37);
      sites.push({ cx, cz, tone, isBrick, hJit, id: r * 31 + c });
    }
  }
  return sites;
}

const SITES = buildCobbleSites();

function nearestTwoSites(x, z) {
  let d1 = 1e9;
  let d2 = 1e9;
  let s1 = SITES[0];
  for (let i = 0; i < SITES.length; i++) {
    const s = SITES[i];
    const dx = x - s.cx;
    if (dx > 12 || dx < -12) continue;
    const dz = wrapDeltaZ(z, s.cz);
    if (dz > 12 || dz < -12) continue;
    const d = Math.hypot(dx * 0.96, dz * 1.04);
    if (d < d1) {
      d2 = d1;
      d1 = d;
      s1 = s;
    } else if (d < d2) {
      d2 = d;
    }
  }
  return { d1, d2, s1 };
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_residential_cobble_moss_lane",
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
    "carriageway",
    "sidewalk"
  ],
  "grades": [
    "residential"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U8N",
    "U8E",
    "U8N",
    "U8W"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "soil",
    "stone",
    "tile"
  ],
  "heightRangeMm": [
    -100,
    200
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 8
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Subtle Z-periodic undulation for natural old-town lane wear
  const zWave = (z, k, phase = 0) => Math.sin((2 * Math.PI * k * z) / D + phase);

  const plasterPaint = paint('ashlar', 0x7b756b, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 });

  for (let z = 0; z < D; z++) {
    const leftEdge = 16 + Math.round(zWave(z, 2, 0.4) * 1.5 + zWave(z, 5, 1.1) * 0.6);
    const rightEdge = 63 + Math.round(zWave(z, 2, 2.2) * 1.5 + zWave(z, 5, 0.7) * 0.6);
    const laneCenter = 39.5 + zWave(z, 1, 0.2) * 1.2;

    for (let x = 0; x < W; x++) {
      const n = hash2(x, z, 53);
      const patchN = Math.sin((2 * Math.PI * 3 * z) / D + x * 0.19) * 0.5
        + Math.cos((2 * Math.PI * 2 * z) / D - x * 0.13) * 0.5;

      let topY = 6;
      let col = COBBLE_PALETTE[0];
      let mat = 'cobble';

      // Outer grassy verges and foundation edge stones (x=0..16, x=64..79)
      if (x <= leftEdge || x >= rightEdge) {
        const distOut = x <= leftEdge ? (leftEdge - x) : (x - rightEdge);
        const stoneRow = Math.floor(mod(z + (x <= leftEdge ? 0 : 4), 80) / 10);
        const inStoneBlock = distOut <= 4 && mod(z + (x <= leftEdge ? 0 : 4), 10) < 8;
        const outerStone = distOut >= 11 && mod(z + (x <= leftEdge ? 3 : 6), 12) < 9;

        if (inStoneBlock) {
          // Kerb / foundation edge stone bordering the lane
          const sTone = hash2(x <= leftEdge ? 1 : 2, stoneRow, 71);
          topY = 7 + (sTone > 0.65 ? 1 : 0);
          col = FOUNDATION_PALETTE[Math.min(FOUNDATION_PALETTE.length - 1, Math.floor(sTone * FOUNDATION_PALETTE.length))];
          if (mod(z + (x <= leftEdge ? 0 : 4), 10) === 7 || distOut === 4) {
            topY -= 1;
            col = MOSS_PALETTE[Math.floor(hash2(x, z, 79) * MOSS_PALETTE.length)];
            mat = 'moss';
          } else {
            mat = 'stone';
          }
        } else if (outerStone) {
          // Chipped foundation plinth stones along far outer wall line
          const bId = Math.floor(mod(z + (x <= leftEdge ? 3 : 6), 12) / 9) + stoneRow * 3;
          const bTone = hash2(bId, x <= leftEdge ? 3 : 4, 83);
          topY = 8 + (distOut >= 14 ? 1 : 0) + (bTone > 0.55 ? 1 : 0);
          col = FOUNDATION_PALETTE[Math.min(FOUNDATION_PALETTE.length - 1, Math.floor(bTone * FOUNDATION_PALETTE.length))];
          if (bTone < 0.28) col = plasterPaint(x, topY, z);
          mat = 'ashlar';
        } else {
          // Lush mossy grassy verge filling gaps around foundation stones
          const tuft = hash2(Math.floor(x / 2), Math.floor(mod(z, D) / 2), 97);
          const isMoss = patchN > 0.15 || distOut < 6;
          topY = 7 + (distOut > 9 ? 1 : 0) + (tuft > 0.72 ? 1 : 0);
          if (isMoss && n < 0.65) {
            col = MOSS_PALETTE[Math.floor(hash2(x, z, 103) * MOSS_PALETTE.length)];
            mat = 'moss';
          } else if (n < 0.16 && distOut < 8) {
            col = LOAM_PALETTE[Math.floor(hash2(x, z, 107) * LOAM_PALETTE.length)];
            mat = 'soil';
            topY = Math.max(6, topY - 1);
          } else {
            col = GRASS_PALETTE[Math.floor(hash2(x, z, 109) * GRASS_PALETTE.length)];
            mat = 'grass';
          }
        }
      } else {
        // Cobblestone lane interior (x=17..63)
        const distCenter = Math.abs(x - laneCenter);
        const onFootpath = x >= 24 && x <= 56;
        // Slight crown down center with subtle twin wear troughs around x=31 & x=48
        const wearDip = (Math.exp(-Math.pow((x - 31) / 4.2, 2)) + Math.exp(-Math.pow((x - 48) / 4.2, 2))) * 0.75;
        const crown = onFootpath ? (distCenter < 7 ? 0.5 : 0.15) : -0.35;

        // Patchy brick repair strip near middle/edges (Z-periodic)
        const brickZone = (patchN > 0.36 && x >= 20 && x <= 38) || (patchN < -0.42 && x >= 44 && x <= 60);

        if (brickZone) {
          // Chipped clay bricks in staggered running bond along Z
          const bRow = Math.floor(z / 4);
          const bx = x + (bRow & 1) * 3;
          const bCol = Math.floor(bx / 6);
          const inMortar = mod(z, 4) === 0 || mod(bx, 6) === 0;
          const bHash = hash2(bCol, bRow, 131);
          if (inMortar) {
            topY = Math.round(5.4 + crown - wearDip);
            const useMoss = bHash < 0.48 || !onFootpath;
            col = useMoss
              ? MOSS_PALETTE[Math.floor(hash2(x, z, 137) * MOSS_PALETTE.length)]
              : LOAM_PALETTE[Math.floor(hash2(x, z, 139) * LOAM_PALETTE.length)];
            mat = useMoss ? 'moss' : 'soil';
          } else {
            topY = Math.round(6.1 + crown - wearDip + (bHash > 0.78 ? 1 : 0));
            col = BRICK_PALETTE[Math.min(BRICK_PALETTE.length - 1, Math.floor(bHash * BRICK_PALETTE.length))];
            mat = 'brick';
          }
        } else {
          // Irregular hand-laid river cobbles with wide loam/moss joints
          const { d1, d2, s1 } = nearestTwoSites(x, z);
          const gap = d2 - d1;
          const jointWidth = onFootpath ? 0.72 : 1.08;
          if (gap < jointWidth) {
            // Wide loam/moss joint
            topY = Math.max(4, Math.round(5.1 + crown - wearDip));
            const mossChance = onFootpath ? 0.38 : 0.72;
            const useMoss = hash2(x, z, 149) < mossChance + (patchN * 0.15);
            col = useMoss
              ? MOSS_PALETTE[Math.floor(hash2(x, z, 151) * MOSS_PALETTE.length)]
              : LOAM_PALETTE[Math.floor(hash2(x, z, 157) * LOAM_PALETTE.length)];
            mat = useMoss ? 'moss' : 'soil';
          } else {
            // Cobble stone top with per-stone tonal variation
            const lift = s1.hJit > 0.8 ? 1 : 0;
            topY = Math.max(5, Math.min(8, Math.round(6.0 + crown - wearDip + lift * 0.6)));
            if (s1.isBrick && !onFootpath) {
              col = BRICK_PALETTE[Math.min(BRICK_PALETTE.length - 1, Math.floor(s1.tone * BRICK_PALETTE.length))];
              mat = 'brick';
            } else if (onFootpath && s1.tone > 0.3) {
              col = WORN_COBBLE_PALETTE[Math.min(WORN_COBBLE_PALETTE.length - 1, Math.floor(s1.tone * WORN_COBBLE_PALETTE.length))];
              mat = 'cobble';
            } else {
              col = COBBLE_PALETTE[Math.min(COBBLE_PALETTE.length - 1, Math.floor(s1.tone * COBBLE_PALETTE.length))];
              mat = 'cobble';
            }
          }
        }
      }

      // Clamp to relief contract [3..14]
      if (topY < 3) topY = 3;
      if (topY > 11) topY = 11;

      // Solid fill y=0..topY (zero holes, zero hollow undersides)
      for (let y = 0; y < topY; y++) {
        const subCol = y < 2 ? SUBBASE_HEX : (y === topY - 1 ? 0x4a4035 : 0x443b31);
        g.set(x, y, z, subCol, 'soil');
      }
      g.set(x, topY, z, col, mat);
    }
  }

  // Add subtle continuous worn rut highlights using strand (periodic along Z)
  for (let zOff of [0, 40]) {
    strand(g, [[31, 5, zOff], [31, 5, zOff + 19]], 0x7c7569, 0, 'cobble');
    strand(g, [[48, 5, zOff + 20], [48, 5, zOff + 39]], 0x7c7569, 0, 'cobble');
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
