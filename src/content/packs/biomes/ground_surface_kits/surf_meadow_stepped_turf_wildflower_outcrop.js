import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_meadow_stepped_turf_wildflower_outcrop';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const PERIOD = 80;

export const spec = Object.freeze({
  id: entryId,
  title: 'Stepped Meadow Turf, Limestone Outcrop & Wildflower Clumps',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'meadow_turf',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'emerald_forest',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.72, 0.94]),
  wetnessZones: Object.freeze(['loam_hollow']),
  grassAllowedMask: 'turf_top',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2P(ix, iz, freq, seed) {
  const x = wrap(ix, freq);
  const z = wrap(iz, freq);
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoiseP(x, z, freq, seed) {
  const u = (x / PERIOD) * freq;
  const v = (z / PERIOD) * freq;
  const x0 = Math.floor(u);
  const z0 = Math.floor(v);
  const fx = u - x0;
  const fz = v - z0;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const n00 = hash2P(x0, z0, freq, seed);
  const n10 = hash2P(x0 + 1, z0, freq, seed);
  const n01 = hash2P(x0, z0 + 1, freq, seed);
  const n11 = hash2P(x0 + 1, z0 + 1, freq, seed);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sz;
}

function fbmP(x, z, seed) {
  return (
    valueNoiseP(x, z, 2, seed) * 0.42 +
    valueNoiseP(x, z, 4, seed + 19) * 0.28 +
    valueNoiseP(x, z, 8, seed + 47) * 0.18 +
    valueNoiseP(x, z, 16, seed + 83) * 0.12
  );
}

function voronoiP(x, z, cells, seed) {
  const u = (x / PERIOD) * cells;
  const v = (z / PERIOD) * cells;
  const cx = Math.floor(u);
  const cz = Math.floor(v);
  let bestD = 999;
  let secondD = 999;
  let bestId = 0;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const gx = cx + dx;
      const gz = cz + dz;
      const px = gx + 0.15 + hash2P(gx, gz, cells, seed) * 0.7;
      const pz = gz + 0.15 + hash2P(gx, gz, cells, seed + 31) * 0.7;
      const dist = Math.hypot(px - u, pz - v);
      if (dist < bestD) {
        secondD = bestD;
        bestD = dist;
        bestId = hash2P(gx, gz, cells, seed + 97);
      } else if (dist < secondD) {
        secondD = dist;
      }
    }
  }
  return { dist: bestD, edge: secondD - bestD, id: bestId };
}

function pick(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

const GRASS_DEEP = Object.freeze([0x2d4b24, 0x335427, 0x3a5d2a, 0x2f4e2b, 0x37582e, 0x40642f]);
const GRASS_MID = Object.freeze([0x476f31, 0x4f7833, 0x558038, 0x4a732f, 0x5b8639, 0x517a3c, 0x628c3b]);
const GRASS_SUN = Object.freeze([0x6d993e, 0x76a241, 0x7eab44, 0x68923a, 0x84b04a, 0x719b47]);
const LIMESTONE = Object.freeze([0x9fa39f, 0xadb1ac, 0xb8bcb6, 0x929690, 0xc3c6bf, 0xa5a89e, 0x888c85]);
const LOAM = Object.freeze([0x463626, 0x523e2c, 0x3d2f21, 0x5c4631, 0x4c3a28]);
const CLOVER = Object.freeze([0x3c6f46, 0x467a4c, 0x35623d, 0x4f8454]);
const FLOWER_GOLD = Object.freeze([0xe8c443, 0xf2d45a, 0xd9ad2e]);
const FLOWER_WHITE = Object.freeze([0xeeeae0, 0xf7f5ee, 0xdad7cc]);
const FLOWER_LAVENDER = Object.freeze([0xb398cf, 0xc4abdd, 0x9f83bd]);
const SUBSOIL = Object.freeze([0x5a4c3c, 0x4e4235, 0x665846]);
const BEDROCK = Object.freeze([0x686b68, 0x5d605d, 0x747772]);

const stoneShade = paint('ashlar', 0x7c807a, { plane: 'xz', blockW: 10, blockD: 10, mortar: false, variance: 0.08 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_meadow_stepped_turf_wildflower_outcrop",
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
    "natural",
    "greenbelt"
  ],
  "grades": [],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "N0",
    "N0",
    "N0",
    "N0"
  ],
  "semanticMaterials": [
    "ashlar",
    "foliage",
    "soil"
  ],
  "heightRangeMm": [
    -100,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 0
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Precompute top height & biome classification per (x, z) column
  const topArr = new Int16Array(W * D);
  const kindArr = new Uint8Array(W * D);
  // 0 = grass, 1 = limestone, 2 = loam hollow, 3 = clover patch

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const macro = fbmP(x, z, 101);
      const ridge = valueNoiseP(x, z, 4, 211);
      const detail = valueNoiseP(x, z, 16, 307);
      const cell = voronoiP(x, z, 5, 419);

      // Stepped meadow terraces (y ~ 5..9)
      const rawH = 5.0 + macro * 3.8 + (ridge - 0.5) * 1.4 + (detail - 0.5) * 0.65;
      let h = Math.round(rawH);

      // Terraced rounding for crisp micro-voxel steps
      if (macro > 0.66 && ridge > 0.45) h = Math.max(h, 8);
      if (macro > 0.76) h = Math.max(h, 9);

      // Exposed pale-grey weathered limestone shelf patches
      const rockMask = valueNoiseP(x, z, 2, 509) * 0.55 + valueNoiseP(x, z, 4, 541) * 0.45;
      const isLimestone = (rockMask > 0.66 && cell.edge > 0.07) || (rockMask > 0.72);

      // Tiny loam hollows
      const hollowMask = valueNoiseP(x, z, 4, 613) * 0.6 + valueNoiseP(x, z, 8, 647) * 0.4;
      const isLoam = !isLimestone && hollowMask < 0.28;

      if (isLimestone) {
        // Flattened weathered limestone shelves
        h = Math.max(6, Math.min(8, Math.round(6.2 + (cell.id - 0.5) * 1.6 + (detail - 0.5) * 0.4)));
        kindArr[idx] = 1;
      } else if (isLoam) {
        h = Math.max(4, Math.min(5, h - 1));
        kindArr[idx] = 2;
      } else {
        const cloverMask = valueNoiseP(x, z, 8, 733);
        if (cloverMask > 0.72) {
          kindArr[idx] = 3;
        } else {
          kindArr[idx] = 0;
        }
      }

      // Slight periodic raised tuft on wildflower sites
      const tuftHash = hash2P(x, z, PERIOD, 823);
      if (kindArr[idx] === 0 && h >= 6 && h <= 8 && tuftHash > 0.968) {
        h = Math.min(10, h + 1);
      }

      topArr[idx] = Math.max(4, Math.min(10, h));
    }
  }

  // Fill every column solidly y = 0 .. top(x, z)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const top = topArr[idx];
      const kind = kindArr[idx];

      // Neighbor height check for terrace edge shadowing and exposed soil risers
      const hL = topArr[z * W + wrap(x - 1, W)];
      const hR = topArr[z * W + wrap(x + 1, W)];
      const hU = topArr[wrap(z - 1, D) * W + x];
      const hD = topArr[wrap(z + 1, D) * W + x];
      const minN = Math.min(hL, hR, hU, hD);
      const maxN = Math.max(hL, hR, hU, hD);
      const isStepEdge = top > minN;
      const isPocket = top < maxN;

      const micro = hash2P(x, z, PERIOD, 907);
      const patchTone = valueNoiseP(x, z, 8, 941);
      const fineTone = valueNoiseP(x, z, 20, 977);

      // Subsurface solid layers
      for (let y = 0; y < top; y++) {
        if (y <= 1) {
          g.set(x, y, z, pick(BEDROCK, hash2P(x + y, z, PERIOD, 1103)), 'stone');
        } else if (kind === 1 && y >= top - 3) {
          const rockCol = pick(LIMESTONE, (stoneShade(x, y, z) & 0xff) / 255 * 0.4 + patchTone * 0.6);
          g.set(x, y, z, rockCol, 'limestone');
        } else if (y === top - 1 && kind === 0 && isStepEdge) {
          // Loam riser face under overhanging turf lip
          g.set(x, y, z, pick(LOAM, micro * 0.6 + patchTone * 0.4), 'soil');
        } else {
          g.set(x, y, z, pick(SUBSOIL, hash2P(x, z + y, PERIOD, 1201)), 'soil');
        }
      }

      // Top visible surface voxel
      if (kind === 1) {
        // Weathered pale-grey limestone shelf
        const cell = voronoiP(x, z, 5, 419);
        let col = pick(LIMESTONE, cell.id * 0.45 + patchTone * 0.35 + fineTone * 0.2);
        let mat = 'limestone';
        if (cell.edge < 0.09) {
          // Mossy hairline fracture in limestone
          col = pick(GRASS_DEEP, micro);
          mat = 'moss';
        } else if (isPocket && micro < 0.35) {
          col = pick(LIMESTONE, 0.08 + micro * 0.2);
        }
        g.set(x, top, z, col, mat);
      } else if (kind === 2) {
        // Damp dark loam hollow
        const col = pick(LOAM, patchTone * 0.55 + fineTone * 0.45);
        g.set(x, top, z, col, 'soil');
      } else if (kind === 3) {
        // Clover patch
        const col = pick(CLOVER, patchTone * 0.5 + micro * 0.5);
        g.set(x, top, z, col, 'clover');
      } else {
        // Rich stepped meadow turf
        const flowerRoll = hash2P(x, z, PERIOD, 823);
        const flowerKind = hash2P(x, z, PERIOD, 1327);
        if (top >= 7 && flowerRoll > 0.968) {
          let fCol;
          if (flowerKind < 0.42) fCol = pick(FLOWER_GOLD, micro);
          else if (flowerKind < 0.76) fCol = pick(FLOWER_WHITE, micro);
          else fCol = pick(FLOWER_LAVENDER, micro);
          g.set(x, top, z, fCol, 'wildflower');
        } else if (isPocket || top <= 5) {
          const col = pick(GRASS_DEEP, patchTone * 0.6 + micro * 0.4);
          g.set(x, top, z, col, 'turf');
        } else if (top >= 8 || (top === 7 && patchTone > 0.55)) {
          const col = pick(GRASS_SUN, patchTone * 0.5 + fineTone * 0.3 + micro * 0.2);
          g.set(x, top, z, col, 'grass');
        } else {
          const col = pick(GRASS_MID, patchTone * 0.5 + fineTone * 0.3 + micro * 0.2);
          g.set(x, top, z, col, 'turf');
        }
      }
    }
  }

  // Subtle decorative edge tufts along limestone-to-turf borders using strand helper (single voxel safe)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      if (kindArr[idx] !== 1) continue;
      const top = topArr[idx];
      const nGrass =
        kindArr[z * W + wrap(x - 1, W)] === 0 ||
        kindArr[z * W + wrap(x + 1, W)] === 0 ||
        kindArr[wrap(z - 1, D) * W + x] === 0 ||
        kindArr[wrap(z + 1, D) * W + x] === 0;
      if (nGrass && hash2P(x, z, PERIOD, 1511) > 0.86) {
        strand(g, [[x, top, z]], pick(GRASS_DEEP, hash2P(x, z, PERIOD, 1543)), 0, 'moss');
      }
    }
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
