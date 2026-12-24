import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_highland_scree_lichen_boulder_bed';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const PERIOD = 80;

export const spec = Object.freeze({
  id: entryId,
  title: 'Highland Layered Slate Scree & Golden-Lichen Rockbed',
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
  subZone: 'highland_scree',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'highland_alpine',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.78, 0.96]),
  wetnessZones: Object.freeze(['crevice_shade']),
  grassAllowedMask: 'crevice_tussock',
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
    valueNoiseP(x, z, 2, seed) * 0.40 +
    valueNoiseP(x, z, 4, seed + 23) * 0.30 +
    valueNoiseP(x, z, 8, seed + 53) * 0.18 +
    valueNoiseP(x, z, 16, seed + 89) * 0.12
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
      const px = gx + 0.12 + hash2P(gx, gz, cells, seed) * 0.76;
      const pz = gz + 0.12 + hash2P(gx, gz, cells, seed + 37) * 0.76;
      const dist = Math.hypot(px - u, pz - v);
      if (dist < bestD) {
        secondD = bestD;
        bestD = dist;
        bestId = hash2P(gx, gz, cells, seed + 71);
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

const SLATE_DARK = Object.freeze([0x39434d, 0x414c57, 0x485460, 0x353f48, 0x4e5a67, 0x3d4852]);
const SLATE_MID = Object.freeze([0x576370, 0x606d7a, 0x697684, 0x525e6b, 0x717f8d, 0x64707d, 0x788592]);
const GRANITE_LIGHT = Object.freeze([0x848d94, 0x90999f, 0x9ca4a8, 0x7d858b, 0xa5acb0, 0x8a9297]);
const LICHEN_GOLD = Object.freeze([0xb8963e, 0xc9a749, 0xa38231, 0xd4b558, 0x95772e]);
const LICHEN_SAGE = Object.freeze([0x7a8d6e, 0x899c7b, 0x6d7f63, 0x96a887]);
const TUSSOCK_DRY = Object.freeze([0x7d7a47, 0x8f884c, 0x6c6a3e, 0x9d9452, 0x5e6239]);
const GRIT_SHADOW = Object.freeze([0x3f4347, 0x484d52, 0x373a3e, 0x51565b]);

const slateLayerPaint = paint('ashlar', 0x596572, { plane: 'xz', blockW: 8, blockD: 8, mortar: false, variance: 0.09 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_highland_scree_lichen_boulder_bed",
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
    "N2",
    "N2",
    "N2",
    "N2"
  ],
  "semanticMaterials": [
    "foliage",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 2
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const topArr = new Int16Array(W * D);
  const kindArr = new Uint8Array(W * D);
  // 0 = bedrock slate rib, 1 = scree chip, 2 = golden lichen, 3 = sage lichen, 4 = crevice tussock

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const macro = fbmP(x, z, 201);
      // Periodic diagonal bedrock rib wave (exact integer cycles over PERIOD=80)
      const ribWave = Math.sin(((x + z) / PERIOD) * Math.PI * 2 * 2 + macro * 2.2) * 0.5 + 0.5;
      const ribWave2 = Math.cos(((x - 2 * z) / PERIOD) * Math.PI * 2 * 1 + macro * 1.6) * 0.5 + 0.5;

      const screeCell = voronoiP(x, z, 10, 311);
      const boulderCell = voronoiP(x, z, 5, 409);

      // Stepped bedrock ribs (y ~ 4..11)
      let rawH = 4.2 + macro * 3.4 + ribWave * 2.5 + (ribWave2 - 0.5) * 1.2;
      if (ribWave > 0.62) {
        // Layered slate ledge step
        rawH = Math.round(rawH * 0.7) / 0.7 + 0.6;
      }

      // Angular scree chips cascading on lower slopes
      let h = Math.round(rawH);
      const isRib = ribWave > 0.58 || boulderCell.id > 0.68;
      if (!isRib) {
        const chipHeight = screeCell.edge < 0.11 ? -1 : (screeCell.id > 0.58 ? 1 : 0);
        h = Math.max(4, Math.min(9, h + chipHeight));
        kindArr[idx] = 1;
      } else {
        // Stepped bedrock / boulder rib
        h = Math.max(6, Math.min(11, h + (boulderCell.edge < 0.08 ? -1 : 0)));
        kindArr[idx] = 0;
      }

      topArr[idx] = Math.max(4, Math.min(11, h));
    }
  }

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const top = topArr[idx];
      const baseKind = kindArr[idx];

      const hL = topArr[z * W + wrap(x - 1, W)];
      const hR = topArr[z * W + wrap(x + 1, W)];
      const hU = topArr[wrap(z - 1, D) * W + x];
      const hD = topArr[wrap(z + 1, D) * W + x];
      const minN = Math.min(hL, hR, hU, hD);
      const maxN = Math.max(hL, hR, hU, hD);
      const isCrevice = maxN - top >= 2;

      const screeCell = voronoiP(x, z, 10, 311);
      const boulderCell = voronoiP(x, z, 5, 409);
      const micro = hash2P(x, z, PERIOD, 521);
      const lichenNoise = valueNoiseP(x, z, 8, 617) * 0.6 + valueNoiseP(x, z, 16, 653) * 0.4;
      const patchTone = valueNoiseP(x, z, 8, 709);

      // Solid filled base y = 0 .. top - 1
      for (let y = 0; y < top; y++) {
        if (y <= 2) {
          g.set(x, y, z, pick(SLATE_DARK, hash2P(x, z + y, PERIOD, 811)), 'bedrock');
        } else {
          const stratum = (y % 3 === 0) ? 0.15 : 0.55;
          const base = slateLayerPaint(x, y, z);
          const tone = ((base & 0xff) / 255) * 0.35 + stratum * 0.35 + patchTone * 0.3;
          g.set(x, y, z, pick(y === top - 1 && top > minN ? SLATE_DARK : SLATE_MID, tone), 'slate');
        }
      }

      // Surface voxel classification & painting
      if (isCrevice && top <= 7 && hash2P(x, z, PERIOD, 919) > 0.72) {
        // Sparse dry alpine tussock grass in crevices
        g.set(x, top, z, pick(TUSSOCK_DRY, micro), 'tussock');
        kindArr[idx] = 4;
      } else if (baseKind === 0 && top >= 8 && lichenNoise > 0.67) {
        // Crustose golden-ochre lichen clinging to elevated rock faces
        g.set(x, top, z, pick(LICHEN_GOLD, (lichenNoise - 0.67) * 3.0 + micro * 0.2), 'lichen');
        kindArr[idx] = 2;
      } else if (baseKind === 0 && top >= 7 && lichenNoise < 0.27) {
        // Pale sage lichen patches
        g.set(x, top, z, pick(LICHEN_SAGE, micro * 0.6 + patchTone * 0.4), 'lichen');
        kindArr[idx] = 3;
      } else if (baseKind === 0) {
        // Bedrock rib: layered slate & pale granite highlights on crests
        if (boulderCell.edge < 0.07) {
          g.set(x, top, z, pick(GRIT_SHADOW, micro), 'gravel');
        } else if (top >= 9 || (boulderCell.id > 0.62 && patchTone > 0.5)) {
          g.set(x, top, z, pick(GRANITE_LIGHT, boulderCell.id * 0.5 + micro * 0.25 + patchTone * 0.25), 'granite');
        } else {
          g.set(x, top, z, pick(SLATE_MID, boulderCell.id * 0.45 + patchTone * 0.35 + micro * 0.2), 'slate');
        }
      } else {
        // Angular fractured scree chips
        if (screeCell.edge < 0.09) {
          g.set(x, top, z, pick(GRIT_SHADOW, micro), 'gravel');
        } else if (screeCell.id > 0.74) {
          g.set(x, top, z, pick(GRANITE_LIGHT, screeCell.id * 0.5 + micro * 0.5), 'scree');
        } else if (screeCell.id < 0.32) {
          g.set(x, top, z, pick(SLATE_DARK, screeCell.id * 2.0 + micro * 0.3), 'scree');
        } else {
          g.set(x, top, z, pick(SLATE_MID, screeCell.id * 0.6 + micro * 0.4), 'scree');
        }
      }
    }
  }

  // Occasional dry tussock flecks right along crevice edges
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      if (kindArr[idx] === 1 && topArr[idx] <= 6 && hash2P(x, z, PERIOD, 1021) > 0.965) {
        strand(g, [[x, topArr[idx], z]], pick(TUSSOCK_DRY, hash2P(x, z, PERIOD, 1049)), 0, 'tussock');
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
