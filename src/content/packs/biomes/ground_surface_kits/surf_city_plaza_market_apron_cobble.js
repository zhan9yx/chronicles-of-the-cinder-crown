import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_city_plaza_market_apron_cobble';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  title: 'Market Plaza Stall Apron Cobble & Stake Sockets',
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
  subZone: 'plaza_market_apron',
  seamlessMode: 'tile_xz',
  zone: 'market',
  biome: 'urban_capital',
  roadGrade: 'commercial',
  datumY: 6,
  roughnessRange: Object.freeze([0.62, 0.94]),
  wetnessZones: Object.freeze(['spill_stain_aprons', 'socket_drain_rims', 'compacted_joints']),
  grassAllowedMask: 'none_except_corner_grit',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2(x, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, h) {
  return arr[Math.min(arr.length - 1, Math.floor(h * arr.length))];
}

function darkenHex(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * factor)));
  const gr = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * factor)));
  return (r << 16) | (gr << 8) | b;
}

const COBBLE_OCHRE = [0xc2a278, 0xb8966b, 0xcca97d, 0xae8d64, 0xd4b389];
const COBBLE_BUFF = [0xc7b99e, 0xbdae93, 0xd0c3a9, 0xb2a389];
const COBBLE_SLATE = [0x6e7379, 0x787e84, 0x646970, 0x82878d, 0x5c6167];
const COBBLE_WARM_RED = [0xa88068, 0x9b745d, 0xb58d74];
const DIRT_JOINT = [0x594e3f, 0x4e4437, 0x645847, 0x463d31];
const SOCKET_COLLAR = [0x9c968b, 0xa8a196, 0x8f897e, 0xb2aba0];
const IRON_RING = [0x2a2e33, 0x33383f, 0x22252a];
const IRON_RUST = [0x684531, 0x583a29, 0x744d37];
const STRAW_WISPS = [0xc9ab61, 0xb89a52, 0xd4b86e];
const PEBBLE_GRIT = [0x8c8478, 0x7b7469, 0x9c9386];
const SUBBASE_STONE = [0x4c4842, 0x544f48, 0x433f3a];

const cobbleBasePaint = paint('ashlar', 0xb8a388, { plane: 'xz', blockW: 10, blockD: 8, variance: 0.07 });

// Periodic market awning-pole socket centers (exact 40x40 grid inside 80x80 tile)
const SOCKET_CENTERS = [
  [20, 20],
  [60, 20],
  [20, 60],
  [60, 60],
];

// Faint dry damp-spill patch centers (periodic wrapped distance mod 80)
const SPILL_PATCHES = [
  { x: 10, z: 36, rx: 9.5, rz: 7.0, strength: 0.24 },
  { x: 52, z: 44, rx: 11.0, rz: 8.0, strength: 0.22 },
  { x: 38, z: 12, rx: 7.5, rz: 6.0, strength: 0.19 },
  { x: 74, z: 72, rx: 8.5, rz: 6.5, strength: 0.20 },
];

function periodicDist(a, b, period) {
  const d = Math.abs(a - b);
  return Math.min(d, period - d);
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_city_plaza_market_apron_cobble",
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
    "curb",
    "plaza",
    "frontage"
  ],
  "grades": [
    "commercial"
  ],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "U12",
    "U12",
    "U12",
    "U12"
  ],
  "semanticMaterials": [
    "ashlar",
    "iron",
    "soil",
    "stone",
    "thatch"
  ],
  "heightRangeMm": [
    -150,
    50
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 12
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Staggered market cobble grid: row height 8 (10 rows/tile), block width 10 (8 cols/tile)
  const courseD = 8;
  const blockW = 10;

  for (let z = 0; z < D; z++) {
    const wz = wrap(z, D);
    const row = Math.floor(wz / courseD);
    const localZ = wz % courseD;
    const shiftX = (row & 1) * 5;

    for (let x = 0; x < W; x++) {
      const wx = wrap(x, W);
      const sx = wrap(wx + shiftX, W);
      const col = Math.floor(sx / blockW);
      const localX = sx % blockW;

      const hFine = hash2(wx, wz, 131);
      const hStone = hash2(col, row, 251);
      const hAlt = hash2(col * 3 + 1, row * 5 + 2, 379);

      // Compute damp dark spill factor (purely dry darker stone coloration, no water plane)
      let damp = 0;
      for (let i = 0; i < SPILL_PATCHES.length; i++) {
        const sp = SPILL_PATCHES[i];
        const dx = periodicDist(wx, sp.x, W) / sp.rx;
        const dz = periodicDist(wz, sp.z, D) / sp.rz;
        const distSq = dx * dx + dz * dz;
        if (distSq < 1.0) {
          const val = (1.0 - distSq) * sp.strength;
          if (val > damp) damp = val;
        }
      }

      // Check embedded awning-pole socket stones
      let inSocket = false;
      let topY = 6;
      let topCol = COBBLE_BUFF[0];
      let topMat = 'cobble';

      for (let i = 0; i < SOCKET_CENTERS.length; i++) {
        const [scx, scz] = SOCKET_CENTERS[i];
        const dx = periodicDist(wx, scx, W);
        const dz = periodicDist(wz, scz, D);
        const cheb = Math.max(dx, dz);

        if (cheb <= 4) {
          inSocket = true;
          if (cheb === 0) {
            // Deep recessed pole socket seat (solid column beneath, never empty)
            topY = 3;
            topCol = pick(IRON_RING, 0.1);
            topMat = 'iron';
          } else if (cheb === 1) {
            // Inner iron socket lip
            topY = 4;
            topCol = hFine > 0.72 ? pick(IRON_RUST, hFine) : pick(IRON_RING, hFine);
            topMat = 'iron';
          } else if (cheb === 2) {
            // Forged iron awning-pole collar ring
            topY = 7;
            topCol = hFine > 0.76 ? pick(IRON_RUST, hFine) : pick(IRON_RING, hFine);
            topMat = 'iron';
          } else if (cheb === 3) {
            // Dressed limestone socket surround stone
            topY = 7;
            topCol = pick(SOCKET_COLLAR, hFine * 0.6 + hAlt * 0.4);
            topMat = 'limestone';
          } else {
            // Recessed mortar perimeter ring around socket stone
            topY = 5;
            topCol = pick(DIRT_JOINT, hFine);
            topMat = 'mortar';
          }
          break;
        }
      }

      if (!inSocket) {
        const isJoint = localZ === 0 || localX === 0;
        if (isJoint) {
          topY = 5;
          topCol = pick(DIRT_JOINT, hFine);
          topMat = 'dirt';
          // Scattered dry straw wisps and micro-pebbles tucked in joints
          if (damp < 0.08 && hFine > 0.91) {
            topY = 6;
            topCol = pick(STRAW_WISPS, hAlt);
            topMat = 'straw';
          } else if (hFine > 0.84 && hFine <= 0.91) {
            topCol = pick(PEBBLE_GRIT, hAlt);
            topMat = 'pebble';
          }
        } else {
          // Select stone palette per staggered cobble
          if (hStone < 0.34) {
            topCol = pick(COBBLE_OCHRE, hAlt * 0.65 + hFine * 0.35);
          } else if (hStone < 0.64) {
            topCol = pick(COBBLE_BUFF, hAlt * 0.65 + hFine * 0.35);
          } else if (hStone < 0.88) {
            topCol = pick(COBBLE_SLATE, hAlt * 0.65 + hFine * 0.35);
          } else {
            topCol = pick(COBBLE_WARM_RED, hAlt * 0.65 + hFine * 0.35);
          }

          // Subtle bevel/wear relief across cobble crown
          const onEdge = localZ === 1 || localZ === courseD - 1 || localX === 1 || localX === blockW - 1;
          topY = onEdge ? 6 : (hStone > 0.45 ? 7 : 6);
          topMat = 'cobble';

          // Occasional micro-straw speck resting along stone edge
          if (damp < 0.06 && onEdge && hFine > 0.955) {
            topCol = pick(STRAW_WISPS, hAlt);
            topMat = 'straw';
          }
        }
      }

      // Apply faint dark dry-stone spill darkening (quantized steps)
      if (damp > 0 && topMat !== 'iron') {
        const tier = damp > 0.16 ? 0.72 : (damp > 0.09 ? 0.82 : 0.90);
        topCol = darkenHex(topCol, tier);
      }

      // Solid base fill y = 0..topY
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(wx, y, wz, topCol, topMat);
        } else if (y === topY - 1 && topY >= 6) {
          g.set(wx, y, wz, cobbleBasePaint(wx, y, wz), 'stone');
        } else {
          g.set(wx, y, wz, pick(SUBBASE_STONE, hash2(wx, wz + y * 3, 947)), 'stone');
        }
      }
    }
  }

  // Highlight crisp straw clusters near one side of stall apron edge (periodic interior)
  strand(g, [[8, 6, 48], [11, 6, 49]], STRAW_WISPS[0], 0, 'straw');
  strand(g, [[66, 6, 15], [68, 6, 16]], STRAW_WISPS[1], 0, 'straw');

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
