import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_sidewalk_curb_gutter_strip';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

const EMPTY = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Raised Sidewalk Flagstones, Curbstone & Iron-Grate Gutter',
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
  subZone: 'sidewalk_curb_gutter',
  seamlessMode: 'strip_z',
  zone: 'market',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: 6,
  roughnessRange: Object.freeze([0.38, 0.90]),
  wetnessZones: Object.freeze(['gutter_channel', 'iron_drain_grate', 'mossy_curb_crevice']),
  grassAllowedMask: 'curb_crevice_only',
  pbrBakeReady: true,
});

function mod(n, m) {
  return ((n % m) + m) % m;
}

function hash2(x, z, seed = 313) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hashPeriodicZ(x, z, periodZ, seed = 313) {
  return hash2(x, mod(z, periodZ), seed);
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k);
}

const COBBLE_PALETTE = [
  0x4c5056, 0x43474d, 0x575b61, 0x3b3f44, 0x625d56,
  0x6b645a,
];

const GUTTER_STONE = [
  0x3f4348, 0x363a3f, 0x494d52, 0x303438,
];

const IRON_GRATE = [
  0x2c3036, 0x24282d, 0x363b42, 0x3f362d,
];

const GRANITE_CURB = [
  0xa4a098, 0x99958d, 0xafa9a0, 0x8f8b83, 0xb6b1a8,
  0x9d988f,
];

const BRICK_PALETTE = [
  0x9e5e44, 0x8f533c, 0xaa694d, 0x844b35, 0xa36447,
  0x935840, 0xb07053,
];

const FLAGSTONE_PALETTE = [
  0xb9b0a1, 0xaea596, 0xc4bbb0, 0xa59c8d, 0xc0b7a8,
  0xb2a99a,
];

const MORTAR_PALETTE = [
  0x6e6659, 0x645c50, 0x797062, 0x5a5348,
];

const MOSS_PALETTE = [
  0x445a33, 0x3a4d2b, 0x4f683c, 0x587143,
];

const SUBSTRATE = [
  0x464038, 0x3d3831, 0x4f4940,
];

// Periodic classic herringbone brick sampler (2:1 bricks, period 8 divides D=80 evenly)
function sampleHerringbone(u, v) {
  const bx = u;
  const bz = mod(v, 80);
  // Tile period 8x8 -> divide by 2 for 2:1 brick sub-cells (4x4 macro grid)
  const gx = Math.floor(bx / 2);
  const gz = Math.floor(bz / 2);
  const lx = bx & 1;
  const lz = bz & 1;

  // Classic diagonal herringbone orientation: d = (gx + gz) mod 4
  const d = mod(gx + gz, 4);
  let brickIdX = 0;
  let brickIdZ = 0;
  let isMortar = false;

  if (d === 0 || d === 1) {
    // Horizontal brick (2 sub-cells along X = 4 voxels, 1 sub-cell along Z = 2 voxels)
    brickIdX = gx - d;
    brickIdZ = gz;
    isMortar = (d === 0 && lx === 0) || lz === 0;
  } else {
    // Vertical brick (1 sub-cell along X = 2 voxels, 2 sub-cells along Z = 4 voxels)
    brickIdX = gx;
    brickIdZ = gz - (d - 2);
    isMortar = lx === 0 || (d === 2 && lz === 0);
  }

  // Wrap brickIdZ cleanly modulo 40 sub-cells (80 voxels) so Z-seam hashes match identically
  const brickIdZWrap = mod(brickIdZ, 40);

  return {
    isMortar,
    hash: hash2(brickIdX * 13, brickIdZWrap * 17, 727),
  };
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_sidewalk_curb_gutter_strip",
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
    "sidewalk",
    "curb",
    "gutter"
  ],
  "grades": [
    "ceremonial",
    "commercial"
  ],
  "orientation": "road_sd",
  "seamlessMode": "strip_z",
  "edgeCodes": [
    "U13N",
    "U13E",
    "U13N",
    "U13W"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "iron",
    "metal",
    "soil",
    "stone",
    "tile"
  ],
  "heightRangeMm": [
    -150,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 13
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const bedPaint = paint('ashlar', 0x4b453d, { plane: 'xz', blockW: 12, blockD: 8, variance: 0.08 });

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const microH = hashPeriodicZ(x, z, D, 521);
      const mossH = hashPeriodicZ(x, z, D, 853);

      let topY = 6;
      let colHex = COBBLE_PALETTE[0];
      let mat = 'stone';

      if (x <= 18) {
        // Zone 1: Carriageway edge cobbles (-X, x=0..18, y~5..6)
        const row = Math.floor(z / 5);
        const sx = x + (row & 1) * 3;
        const col = Math.floor(sx / 6);
        const isJoint = mod(z, 5) === 0 || mod(sx, 6) === 0;
        const edgeDip = x >= 16 ? -1 : 0;

        if (isJoint) {
          topY = Math.max(4, 5 + edgeDip);
          colHex = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
          mat = 'earth';
        } else {
          const ch = hash2(col, mod(row, 16), 233);
          colHex = COBBLE_PALETTE[Math.floor(ch * COBBLE_PALETTE.length)];
          topY = ch > 0.62 && x < 16 ? 6 : 5;
          if (microH > 0.85) colHex = mixHex(colHex, 0x7c766d, 0.22);
          mat = ch < 0.72 ? 'basalt' : 'stone';
        }
        // Stray gutter-edge grit
        if (x >= 17 && microH > 0.68) {
          colHex = 0x756c5e;
          mat = 'gravel';
        }
      } else if (x <= 28) {
        // Zone 2: Recessed stone drainage gutter (x=19..28, y~4) with slotted dark-iron grates
        const zm40 = mod(z, 40);
        const inGrate = x >= 20 && x <= 27 && zm40 >= 12 && zm40 <= 27;
        const onGrateFrame = inGrate && (x === 20 || x === 27 || zm40 === 12 || zm40 === 27);
        const onGrateBar = inGrate && !onGrateFrame && (mod(zm40, 2) === 0 || x === 23 || x === 24);

        if (inGrate) {
          if (onGrateFrame) {
            topY = 4;
            colHex = IRON_GRATE[Math.floor(microH * 2)];
            mat = 'iron';
          } else if (onGrateBar) {
            topY = 4;
            colHex = IRON_GRATE[microH > 0.82 ? 3 : Math.floor(microH * 3)];
            mat = 'iron';
          } else {
            // Deep recessed dark slot inside grate (solid base filled y=0..3)
            topY = 3;
            colHex = 0x1d2024;
            mat = 'basalt';
          }
        } else {
          // Dished basalt gutter channel
          const joint = mod(z, 10) === 0;
          topY = (x === 19 || x === 28) && microH > 0.55 ? 5 : 4;
          if (joint) {
            topY = 4;
            colHex = 0x2c3035;
            mat = 'earth';
          } else {
            const gIdx = Math.floor(hash2(Math.floor(x / 3), mod(Math.floor(z / 10), 8), 379) * GUTTER_STONE.length);
            colHex = GUTTER_STONE[gIdx];
            if (microH > 0.84) colHex = mixHex(colHex, 0x565b61, 0.2);
            mat = 'basalt';
          }
        }
      } else if (x <= 34) {
        // Zone 3: 15cm (3-voxel) raised chamfered granite curbstone (x=29..34, y~8..9)
        const curbBlock = mod(Math.floor(z / 20), 4);
        const isCurbJoint = mod(z, 20) === 0;
        const ch = hash2(curbBlock, 5, 443);
        let cCol = GRANITE_CURB[Math.floor(ch * GRANITE_CURB.length)];

        if (x === 29) {
          // Chamfered outer step face rising from gutter (y=4) up to curb top
          topY = isCurbJoint ? 6 : 7;
          cCol = mixHex(cCol, 0x747068, 0.22);
          mat = 'ashlar';
        } else if (x === 34) {
          // Inner curb crevice with damp earth & moss tufts
          topY = 8;
          if (mossH > 0.42) {
            cCol = MOSS_PALETTE[Math.floor(microH * MOSS_PALETTE.length)];
            mat = 'moss';
          } else {
            cCol = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
            mat = 'earth';
          }
        } else {
          // Dressed granite curb crown
          topY = isCurbJoint ? 8 : (ch > 0.55 ? 9 : 8);
          if (isCurbJoint) {
            cCol = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
            mat = 'gravel';
          } else {
            if (microH > 0.85) cCol = mixHex(cCol, 0xc8c3ba, 0.18);
            if (microH < 0.12) cCol = mixHex(cCol, 0x7c7870, 0.18);
            mat = 'ashlar';
          }
        }
        colHex = cCol;
      } else if (x <= 55) {
        // Zone 4a: Warm herringbone brick pedestrian apron (x=35..55, y~8..9)
        const hb = sampleHerringbone(x - 35, z);
        if (x === 35 && mossH > 0.62) {
          topY = 8;
          colHex = MOSS_PALETTE[Math.floor(microH * MOSS_PALETTE.length)];
          mat = 'moss';
        } else if (hb.isMortar) {
          topY = 8;
          colHex = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
          mat = 'gravel';
        } else {
          topY = 9;
          colHex = BRICK_PALETTE[Math.floor(hb.hash * BRICK_PALETTE.length)];
          if (microH > 0.9) colHex = mixHex(colHex, 0xc48b6c, 0.14);
          else if (microH < 0.1) colHex = mixHex(colHex, 0x6b3f2d, 0.14);
          mat = 'brick';
        }
      } else if (x <= 58) {
        // Zone 4b: Dressed limestone divider header strip (x=56..58, y=8..9)
        const joint = mod(z, 10) === 0;
        const sh = hash2(3, mod(Math.floor(z / 10), 8), 619);
        if (joint) {
          topY = 8;
          colHex = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
          mat = 'gravel';
        } else {
          topY = 9;
          colHex = FLAGSTONE_PALETTE[Math.floor(sh * FLAGSTONE_PALETTE.length)];
          if (microH > 0.86) colHex = mixHex(colHex, 0xd4ccbf, 0.18);
          mat = 'ashlar';
        }
      } else {
        // Zone 4c: Large dressed warm flagstones (+X, x=59..79, y~8..9)
        const row = Math.floor(z / 10);
        const sx = (x - 59) + (row & 1) * 7;
        const col = Math.floor(sx / 14);
        const isJoint = mod(z, 10) === 0 || mod(sx, 14) === 0;
        const fh = hash2(col, mod(row, 8), 761);

        if (isJoint) {
          topY = 8;
          colHex = MORTAR_PALETTE[Math.floor(microH * MORTAR_PALETTE.length)];
          mat = 'gravel';
        } else {
          topY = fh > 0.58 ? 9 : 8;
          colHex = FLAGSTONE_PALETTE[Math.floor(fh * FLAGSTONE_PALETTE.length)];
          if (microH > 0.85) colHex = mixHex(colHex, 0xd6cfc2, 0.16);
          else if (microH < 0.12) colHex = mixHex(colHex, 0x8f8779, 0.16);
          mat = 'ashlar';
        }
      }

      // Solid fill y=0..topY-1 (zero holes, zero hollow undersides)
      for (let y = 0; y < topY; y++) {
        if (y <= 1) {
          const sCol = SUBSTRATE[Math.floor(hashPeriodicZ(x + y, z, D, 173) * SUBSTRATE.length)];
          g.set(x, y, z, sCol, 'earth');
        } else {
          g.set(x, y, z, bedPaint(x, y, z), 'stone');
        }
      }
      g.set(x, topY, z, colHex, mat);
    }
  }

  // Subtle bronze fastener rivets along the curb-side drain grate edges
  for (const zBase of [12, 52]) {
    strand(g, [[20, 4, zBase], [20, 4, zBase]], 0x9c7b45, 0, 'metal');
    strand(g, [[27, 4, zBase + 15], [27, 4, zBase + 15]], 0x9c7b45, 0, 'metal');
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
