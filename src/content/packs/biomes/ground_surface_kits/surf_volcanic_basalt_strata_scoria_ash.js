import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_volcanic_basalt_strata_scoria_ash';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const PERIOD = 80;

export const spec = Object.freeze({
  id: entryId,
  title: 'Volcanic Stepped Basalt Strata, Red Scoria & Ash Drift',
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
  subZone: 'volcanic_strata',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'volcanic_ash',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.82, 0.98]),
  wetnessZones: Object.freeze([]),
  grassAllowedMask: 'none',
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
    valueNoiseP(x, z, 4, seed + 17) * 0.28 +
    valueNoiseP(x, z, 8, seed + 43) * 0.18 +
    valueNoiseP(x, z, 16, seed + 79) * 0.12
  );
}

// Semi-hexagonal periodic Voronoi cells for columnar stepped basalt ledges
function basaltHexP(x, z, cells, seed) {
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
      const stag = (wrap(gz, 2) === 1) ? 0.5 : 0.0;
      const px = gx + 0.5 + stag * 0.45 + (hash2P(gx, gz, cells, seed) - 0.5) * 0.36;
      const pz = gz + 0.5 + (hash2P(gx, gz, cells, seed + 29) - 0.5) * 0.36;
      const dist = Math.hypot(px - u, pz - v);
      if (dist < bestD) {
        secondD = bestD;
        bestD = dist;
        bestId = hash2P(gx, gz, cells, seed + 61);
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

const BASALT_DARK = Object.freeze([0x242629, 0x2b2e32, 0x31353a, 0x1f2124, 0x383c41, 0x282b2f]);
const BASALT_MID = Object.freeze([0x3f4349, 0x474c52, 0x4f555c, 0x3b3f45, 0x565c64, 0x43484e]);
const BASALT_RIM = Object.freeze([0x5c5b59, 0x656360, 0x525150, 0x6d6a66, 0x4b4a49]);
const SCORIA_RUST = Object.freeze([0x7c3e2b, 0x8b4630, 0x6e3525, 0x995035, 0x612f22, 0xa2593b, 0x733b2a]);
const ASH_DRIFT = Object.freeze([0x8b8c8e, 0x979899, 0xa2a3a3, 0x7f8082, 0xacadac, 0x919190]);
const SULFUR_FLECK = Object.freeze([0x8e834f, 0x9c9056, 0x7a7144]);

const basaltStrataPaint = paint('ashlar', 0x34373c, { plane: 'xz', blockW: 10, blockD: 10, mortar: false, variance: 0.08 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_volcanic_basalt_strata_scoria_ash",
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
    "N3",
    "N3",
    "N3",
    "N3"
  ],
  "semanticMaterials": [
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    200
  ],
  "supportsWetness": true,
  "supportsSnow": false,
  "layerIndex": 3
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const topArr = new Int16Array(W * D);
  const kindArr = new Uint8Array(W * D);
  // 0 = basalt ledge, 1 = red scoria gravel band, 2 = pale dove-grey volcanic ash pocket

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const macro = fbmP(x, z, 301);
      const hex = basaltHexP(x, z, 8, 401);
      const scoriaBand = valueNoiseP(x, z, 2, 503) * 0.55 + valueNoiseP(x, z, 4, 547) * 0.45;
      const ashMask = valueNoiseP(x, z, 4, 607) * 0.65 + valueNoiseP(x, z, 8, 641) * 0.35;

      // Basalt columnar stepped terraces (y ~ 5..11)
      const colH = Math.round(5.4 + macro * 3.6 + hex.id * 2.0);

      if (ashMask < 0.31 && macro < 0.56) {
        // Pale dove-grey wind-drifted volcanic ash pockets in hollows (y ~ 4..5)
        topArr[idx] = Math.max(4, Math.min(5, Math.round(4.0 + ashMask * 3.0)));
        kindArr[idx] = 2;
      } else if (scoriaBand > 0.57 && hex.id < 0.72) {
        // Oxidized iron-red/rust scoria gravel bands (y ~ 5..8)
        topArr[idx] = Math.max(5, Math.min(8, Math.round(5.0 + macro * 2.8 + (hash2P(x, z, PERIOD, 701) - 0.5) * 0.6)));
        kindArr[idx] = 1;
      } else {
        // Sharp stepped hexagonal basalt ledges (y ~ 5..11)
        const crackDrop = hex.edge < 0.08 ? -1 : 0;
        topArr[idx] = Math.max(5, Math.min(11, colH + crackDrop));
        kindArr[idx] = 0;
      }
    }
  }

  // Periodic smoothing pass to cap abrupt vertical cliffs between adjacent cells at <= 2 voxels
  for (let pass = 0; pass < 2; pass++) {
    const next = new Int16Array(topArr);
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const idx = z * W + x;
        const h = topArr[idx];
        const minN = Math.min(
          topArr[z * W + wrap(x - 1, W)],
          topArr[z * W + wrap(x + 1, W)],
          topArr[wrap(z - 1, D) * W + x],
          topArr[wrap(z + 1, D) * W + x]
        );
        if (h - minN > 2) next[idx] = minN + 2;
      }
    }
    topArr.set(next);
  }

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const top = topArr[idx];
      const kind = kindArr[idx];

      const hL = topArr[z * W + wrap(x - 1, W)];
      const hR = topArr[z * W + wrap(x + 1, W)];
      const hU = topArr[wrap(z - 1, D) * W + x];
      const hD = topArr[wrap(z + 1, D) * W + x];
      const minN = Math.min(hL, hR, hU, hD);
      const isLedgeLip = top > minN;

      const hex = basaltHexP(x, z, 8, 401);
      const micro = hash2P(x, z, PERIOD, 809);
      const patchTone = valueNoiseP(x, z, 8, 853);
      const fineTone = valueNoiseP(x, z, 20, 887);

      // Solid filled base y = 0 .. top - 1
      for (let y = 0; y < top; y++) {
        if (y <= 1) {
          g.set(x, y, z, pick(BASALT_DARK, hash2P(x + y, z, PERIOD, 947)), 'bedrock');
        } else if (kind === 1 && y === top - 1) {
          g.set(x, y, z, pick(SCORIA_RUST, micro * 0.6 + patchTone * 0.4), 'scoria');
        } else if (y % 4 === 0 && kind === 0) {
          // Subtle oxidized rust strata seam inside basalt column faces
          g.set(x, y, z, pick(SCORIA_RUST, 0.1 + micro * 0.25), 'cinder');
        } else {
          const base = basaltStrataPaint(x, y, z);
          const tone = ((base & 0xff) / 255) * 0.4 + patchTone * 0.35 + (y / 12) * 0.25;
          g.set(x, y, z, pick(BASALT_DARK, tone), 'basalt');
        }
      }

      // Surface voxel
      if (kind === 2) {
        // Wind-drifted dove-grey volcanic ash
        const driftTone = patchTone * 0.55 + fineTone * 0.3 + micro * 0.15;
        g.set(x, top, z, pick(ASH_DRIFT, driftTone), 'ash');
      } else if (kind === 1) {
        // Oxidized iron-red/rust scoria gravel
        if (micro > 0.985) {
          g.set(x, top, z, pick(SULFUR_FLECK, micro), 'cinder');
        } else {
          g.set(x, top, z, pick(SCORIA_RUST, patchTone * 0.45 + micro * 0.55), 'scoria');
        }
      } else {
        // Dark charcoal hexagonal basalt ledge
        if (hex.edge < 0.08) {
          // Fractured dark cinder seam
          g.set(x, top, z, pick(BASALT_DARK, 0.05 + micro * 0.25), 'cinder');
        } else if (isLedgeLip) {
          // Sharp weathered graphite rim highlight
          g.set(x, top, z, pick(BASALT_RIM, hex.id * 0.5 + micro * 0.5), 'basalt');
        } else if (top >= 10 || (hex.id > 0.65 && patchTone > 0.48)) {
          g.set(x, top, z, pick(BASALT_MID, hex.id * 0.45 + patchTone * 0.35 + micro * 0.2), 'basalt');
        } else {
          g.set(x, top, z, pick(BASALT_DARK, hex.id * 0.4 + patchTone * 0.4 + micro * 0.2), 'basalt');
        }
      }
    }
  }

  // Light scattered ash dust specks along edges of basalt ledges neighboring ash hollows
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      if (kindArr[idx] !== 0) continue;
      const nAsh =
        kindArr[z * W + wrap(x - 1, W)] === 2 ||
        kindArr[z * W + wrap(x + 1, W)] === 2 ||
        kindArr[wrap(z - 1, D) * W + x] === 2 ||
        kindArr[wrap(z + 1, D) * W + x] === 2;
      if (nAsh && hash2P(x, z, PERIOD, 1187) > 0.84) {
        strand(g, [[x, topArr[idx], z]], pick(ASH_DRIFT, hash2P(x, z, PERIOD, 1213)), 0, 'ash');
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
