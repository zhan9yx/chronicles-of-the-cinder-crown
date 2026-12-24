import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_ceremonial_flagstone_inlay';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

const EMPTY = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Ceremonial Avenue Flagstone & Bronze-Basalt Inlay',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: EMPTY,
  fluidSources: EMPTY,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'ceremonial_avenue',
  seamlessMode: 'tile_xz',
  zone: 'citadel',
  biome: 'urban_capital',
  roadGrade: 'ceremonial',
  datumY: 6,
  roughnessRange: Object.freeze([0.34, 0.72]),
  wetnessZones: Object.freeze(['drainage_inlay_seam']),
  grassAllowedMask: 'none',
  pbrBakeReady: true,
});

function mod(n, m) {
  return ((n % m) + m) % m;
}

function hash2(x, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hashPeriodic(x, z, periodX, periodZ, seed = 101) {
  return hash2(mod(x, periodX), mod(z, periodZ), seed);
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k);
}

const LIMESTONE_PALETTE = [
  0xbab2a4, 0xb2aa9c, 0xc3bbb0, 0xa8a092, 0xc8c0b3,
  0x9f9789, 0xb6aea0, 0xccc5b8, 0xa39b8e, 0xbeb6a8,
];

const SIDE_STONE_PALETTE = [
  0x98948b, 0x8e8a82, 0xa19d94, 0x86827a, 0x938f86,
  0x9c988f, 0x89857d,
];

const BASALT_PALETTE = [
  0x3d4248, 0x35393f, 0x454b52, 0x2f3338, 0x4a5058,
  0x393d43,
];

const BRONZE_PALETTE = [
  0x9c7b45, 0x8e6f3d, 0xa8864e, 0x7e6236, 0x6f7458,
  0x84693b, 0xb08f56,
];

const MORTAR_PALETTE = [
  0x766e60, 0x6d6558, 0x7f7668, 0x645c50, 0x857c6e,
];

const SUBSTRATE_PALETTE = [
  0x4f4940, 0x454038, 0x575046, 0x3f3a33,
];

const MOSS_PALETTE = [
  0x4f5f3c, 0x465535, 0x596943,
];


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_ceremonial_flagstone_inlay",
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
    "plaza"
  ],
  "grades": [
    "ceremonial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "U6",
    "U6",
    "U6",
    "U6"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "iron",
    "metal",
    "stone"
  ],
  "heightRangeMm": [
    -50,
    50
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 6
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Subtle ashlar painter fallback for subsurface bedding variety
  const subPaint = paint('ashlar', 0x504a42, { plane: 'xz', blockW: 16, blockD: 10, variance: 0.08 });

  // First pass: evaluate exact height/color/material per column mod 80
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Longitudinal basalt-bronze guide strips along Z (symmetric in X)
      const isBasaltX = (x >= 10 && x <= 11) || (x >= 14 && x <= 15)
        || (x >= 64 && x <= 65) || (x >= 68 && x <= 69);
      const isBronzeX = (x === 12 || x === 13) || (x === 66 || x === 67);

      // Transverse drainage/inlay strips along X (periodic mod 40 in Z)
      const zm = mod(z, 40);
      const isBasaltZ = (zm === 18 || zm === 21);
      const isBronzeZ = (zm === 19 || zm === 20);

      // Intersection plates where guide strips cross transverse drains
      const isCrossBasalt = (isBasaltX || isBronzeX) && (isBasaltZ || isBronzeZ);
      const isCenterMedallionBorder = (x >= 36 && x <= 43) && (zm === 38 || zm === 39 || zm === 0 || zm === 1);
      const isCenterMedallionCore = (x >= 38 && x <= 41) && (zm === 39 || zm === 0);

      // Large dressed running-bond flagstones (16x10 divides 80 evenly on both axes)
      const row = Math.floor(z / 10);
      const stagger = (row & 1) * 8;
      const sx = mod(x + stagger, W);
      const col = Math.floor(sx / 16);
      const localX = mod(sx, 16);
      const localZ = mod(z, 10);

      const isMortarX = (localX === 0);
      const isMortarZ = (localZ === 0);
      const isMortar = isMortarX || isMortarZ;

      const blockH = hash2(col, row, 311);
      const microH = hashPeriodic(x, z, W, D, 577);
      const wearH = hashPeriodic(x, z, W, D, 733);

      // Center avenue worn polish factor (strongest around x = 32..47)
      const distFromCenter = Math.abs(x - 39.5) / 24;
      const wearFactor = Math.max(0, 1 - distFromCenter * distFromCenter);

      let topY = 6;
      let colHex = LIMESTONE_PALETTE[0];
      let mat = 'ashlar';

      if (isCenterMedallionCore) {
        topY = 6;
        const patina = microH < 0.16 ? 4 : Math.floor(microH * 4);
        colHex = BRONZE_PALETTE[patina];
        if ((x === 39 || x === 40) && (zm === 39 || zm === 0) && hashPeriodic(x, z, W, D, 907) < 0.5) {
          topY = 7;
          colHex = 0xb08f56;
        }
        mat = 'metal';
      } else if (isCenterMedallionBorder) {
        topY = 6;
        colHex = BASALT_PALETTE[Math.floor(hashPeriodic(x, z, W, D, 613) * BASALT_PALETTE.length)];
        mat = 'basalt';
      } else if (isCrossBasalt) {
        // Slotted bronze drain plate inset in dark basalt frame
        const slotZ = mod(z, 2) === 0;
        if (isBronzeX && isBronzeZ && slotZ) {
          topY = 5;
          colHex = 0x262a2f;
          mat = 'iron';
        } else if (isBronzeX && isBronzeZ) {
          topY = 6;
          colHex = BRONZE_PALETTE[Math.floor(microH * 3)];
          mat = 'metal';
        } else {
          topY = 6;
          colHex = BASALT_PALETTE[Math.floor(microH * BASALT_PALETTE.length)];
          mat = 'basalt';
        }
      } else if (isBronzeX || isBronzeZ) {
        // Aged bronze guide strip with recessed joints & rivet bosses
        const stepPos = isBronzeX ? mod(z, 10) : mod(x, 10);
        if (stepPos === 0) {
          topY = 5;
          colHex = 0x5c4a2e;
          mat = 'metal';
        } else if (stepPos === 5 && ((isBronzeX && x === 12) || (isBronzeX && x === 66) || (isBronzeZ && zm === 19))) {
          topY = 7;
          colHex = 0xb69458;
          mat = 'metal';
        } else {
          topY = 6;
          // Subtle verdigris patina near strip edges
          const isVerdigris = microH > 0.87;
          colHex = isVerdigris ? 0x6f7458 : BRONZE_PALETTE[Math.floor(microH * 4)];
          if (wearFactor > 0.4 && wearH > 0.6) {
            colHex = mixHex(colHex, 0xb8965c, 0.25);
          }
          mat = 'metal';
        }
      } else if (isBasaltX || isBasaltZ) {
        // Dressed dark basalt framing curb along bronze guide strip
        const joint = isBasaltX ? mod(z, 8) === 0 : mod(x, 8) === 0;
        if (joint) {
          topY = 5;
          colHex = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
          mat = 'gravel';
        } else {
          const bIdx = Math.floor(hash2(Math.floor(x / 4), Math.floor(z / 4), 419) * BASALT_PALETTE.length);
          colHex = BASALT_PALETTE[bIdx];
          if (microH > 0.82) colHex = mixHex(colHex, 0x585f68, 0.3);
          topY = 6;
          mat = 'basalt';
        }
      } else if (isMortar) {
        // Fine recessed sandy mortar seam
        topY = 5;
        const mIdx = Math.floor(microH * MORTAR_PALETTE.length);
        colHex = MORTAR_PALETTE[mIdx];
        mat = 'gravel';
        // Rare tiny moss speck strictly on outer ceremonial walkways
        if ((x < 9 || x > 70) && microH > 0.92) {
          colHex = MOSS_PALETTE[Math.floor(wearH * MOSS_PALETTE.length)];
          mat = 'moss';
        }
      } else {
        // Dressed limestone flagstone slab
        const isSideWalkway = x < 10 || x > 69;
        const pal = isSideWalkway ? SIDE_STONE_PALETTE : LIMESTONE_PALETTE;
        const baseIdx = Math.floor(blockH * pal.length);
        colHex = pal[baseIdx];

        // Stepped chisel micro-relief on outer/unworn slabs
        const isEdge = localX === 1 || localX === 15 || localZ === 1 || localZ === 9;
        if (blockH > 0.68 && !isEdge && wearFactor < 0.55) {
          topY = 7;
        } else if (wearFactor > 0.62 && wearH > 0.72) {
          topY = 6;
          // Worn polish highlight along central processional lane
          colHex = mixHex(colHex, 0xd4cdc0, 0.22);
        } else {
          topY = 6;
        }

        // Subtle beveled edge shading and chisel marks
        if (isEdge) {
          colHex = mixHex(colHex, 0x867f73, 0.22);
        } else if (microH > 0.86) {
          colHex = mixHex(colHex, 0xd1cabd, 0.16);
        } else if (microH < 0.12) {
          colHex = mixHex(colHex, 0x8f877b, 0.15);
        }

        mat = isSideWalkway ? 'stone' : 'ashlar';
      }

      // Fill solid base from y=0 to topY (zero hollow undersides, zero holes)
      for (let y = 0; y < topY; y++) {
        if (y <= 2) {
          const sCol = SUBSTRATE_PALETTE[Math.floor(hashPeriodic(x + y, z, W, D, 137) * SUBSTRATE_PALETTE.length)];
          g.set(x, y, z, sCol, 'earth');
        } else {
          g.set(x, y, z, subPaint(x, y, z), 'stone');
        }
      }
      g.set(x, topY, z, colHex, mat);
    }
  }

  // Subtle decorative bronze threshold ticks connecting guide strips cleanly along Z
  for (let z = 0; z < D; z += 20) {
    strand(g, [[12, 6, z + 10], [13, 6, z + 10]], 0xb29054, 0, 'metal');
    strand(g, [[66, 6, z + 10], [67, 6, z + 10]], 0xb29054, 0, 'metal');
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: EMPTY,
    fluidSources: EMPTY,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
