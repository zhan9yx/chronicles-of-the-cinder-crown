import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_highland_scree_lichen_boulder_bed';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const PERIOD = 80;

const EMPTY = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Highland Layered Slate Scree & Golden-Lichen Rockbed',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  dryShell: true,
  fluidContainers: EMPTY,
  fluidSources: EMPTY,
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
    valueNoiseP(x, z, 2, seed) * 0.42 +
    valueNoiseP(x, z, 4, seed + 23) * 0.30 +
    valueNoiseP(x, z, 8, seed + 53) * 0.18 +
    valueNoiseP(x, z, 16, seed + 89) * 0.10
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
      const pz = gz + 0.15 + hash2P(gx, gz, cells, seed + 37) * 0.7;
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

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16)
    | (Math.round(ag + (bg - ag) * k) << 8)
    | Math.round(ab + (bb - ab) * k);
}

function pick(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

// Natural highland slate, granite, lichen, and dry alpine tussock palettes
const SLATE_DARK = Object.freeze([0x3b444e, 0x424c57, 0x495460, 0x363f48, 0x4f5a66]);
const SLATE_MID = Object.freeze([0x57626e, 0x606c79, 0x697582, 0x525d69, 0x707d8a]);
const GRANITE_LIGHT = Object.freeze([0x828a91, 0x8d959b, 0x979fa4, 0x7b838a, 0xa0a7ab]);
const LICHEN_GOLD = Object.freeze([0xb49440, 0xc4a34b, 0xa18234, 0xcfb059]);
const LICHEN_SAGE = Object.freeze([0x7a8c6e, 0x889a7b, 0x6e7f63, 0x94a686]);
const TUSSOCK_DRY = Object.freeze([0x737043, 0x837d4b, 0x63623a, 0x8f8850]);
const TALUS_GRIT = Object.freeze([0x4c4d4a, 0x565753, 0x424340, 0x5e5f5a]);
const CREVICE_SOIL = Object.freeze([0x3d3a34, 0x34312c, 0x47433c]);

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const topArr = new Int16Array(W * D);
  const kindArr = new Uint8Array(W * D);
  const boulderIdArr = new Float32Array(W * D);
  const screeEdgeArr = new Float32Array(W * D);
  const macroArr = new Float32Array(W * D);
  // 0 = bedrock outcrop / boulder, 1 = fractured scree slope

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;

      // Domain-warped periodic coordinates to eliminate straight Voronoi & sine-wave banding
      const warpX = (fbmP(x, z, 101) - 0.5) * 14.0;
      const warpZ = (fbmP(x, z, 157) - 0.5) * 14.0;
      const wx = wrap(x + warpX, PERIOD);
      const wz = wrap(z + warpZ, PERIOD);

      const macro = fbmP(x, z, 201);
      const ridgeNoise = valueNoiseP(wx, wz, 4, 241) * 0.6 + valueNoiseP(wx, wz, 8, 277) * 0.4;

      const boulderCell = voronoiP(wx, wz, 4, 409);
      const screeCell = voronoiP(wx, wz, 9, 311);

      // Natural undulating highland profile
      let rawH = 4.2 + macro * 3.8 + (ridgeNoise - 0.5) * 2.6;

      // Rounded boulder mounds rising organically out of the scree bed
      const isBoulder = boulderCell.id > 0.58 && boulderCell.dist < 0.46;
      if (isBoulder) {
        const dome = Math.max(0, 1 - (boulderCell.dist / 0.46));
        rawH += dome * dome * 3.4 + (boulderCell.id - 0.58) * 2.2;
        kindArr[idx] = 0;
      } else {
        // Gentle layered slate strata steps in scree zones
        const screeBump = (screeCell.id - 0.5) * 1.1;
        rawH += screeBump;
        kindArr[idx] = 1;
      }

      // Soften height slightly along boulder borders so they sit nested in scree
      if (boulderCell.edge < 0.06) {
        rawH -= 0.45;
      }

      topArr[idx] = Math.max(4, Math.min(12, Math.round(rawH)));
      boulderIdArr[idx] = boulderCell.id;
      screeEdgeArr[idx] = screeCell.edge;
      macroArr[idx] = macro;
    }
  }

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const top = topArr[idx];
      const baseKind = kindArr[idx];
      const bId = boulderIdArr[idx];
      const sEdge = screeEdgeArr[idx];
      const macro = macroArr[idx];

      const hL = topArr[z * W + wrap(x - 1, W)];
      const hR = topArr[z * W + wrap(x + 1, W)];
      const hU = topArr[wrap(z - 1, D) * W + x];
      const hD = topArr[wrap(z + 1, D) * W + x];
      const minN = Math.min(hL, hR, hU, hD);
      const maxN = Math.max(hL, hR, hU, hD);
      const slope = maxN - minN;
      const isHollow = maxN - top >= 2;

      const micro = hash2P(x, z, PERIOD, 521);
      // Clustered crustose lichen colonies (periodic, organic patches instead of noise pixels)
      const lichenPatch = valueNoiseP(x, z, 4, 617) * 0.55 + valueNoiseP(x, z, 8, 653) * 0.30 + valueNoiseP(x, z, 16, 683) * 0.15;
      const patchTone = valueNoiseP(x, z, 8, 709);
      const tussockPatch = valueNoiseP(x, z, 8, 919) * 0.65 + valueNoiseP(x, z, 16, 947) * 0.35;

      // Solid grounded fill y = 0 .. top - 1 with organic undulating slate strata
      for (let y = 0; y < top; y++) {
        if (y <= 1) {
          g.set(x, y, z, pick(SLATE_DARK, hash2P(x, z + y, PERIOD, 811)), 'stone');
        } else {
          const stratumWave = Math.sin((y + macro * 2.2) * 1.15) * 0.5 + 0.5;
          const t = stratumWave * 0.5 + patchTone * 0.35 + hash2P(x, z + y, PERIOD, 829) * 0.15;
          const sideDark = (y === top - 1 && top > minN) ? SLATE_DARK : SLATE_MID;
          g.set(x, y, z, pick(sideDark, t), 'stone');
        }
      }

      // Surface classification using canonical semantic materials ONLY
      if ((isHollow || (top <= 5 && slope >= 1)) && tussockPatch > 0.66) {
        // Clustered dry alpine tussock grass in damp crevices
        g.set(x, top, z, pick(TUSSOCK_DRY, micro * 0.5 + patchTone * 0.5), 'foliage');
      } else if (baseKind === 0 && top >= 7 && lichenPatch > 0.64) {
        // Coherent golden-ochre crustose lichen colonies on elevated rock faces
        const lt = (lichenPatch - 0.64) * 2.6 + micro * 0.18;
        g.set(x, top, z, pick(LICHEN_GOLD, lt), 'foliage');
      } else if (baseKind === 0 && top >= 6 && lichenPatch < 0.30) {
        // Pale sage crustose lichen patches on cooler shoulders
        g.set(x, top, z, pick(LICHEN_SAGE, micro * 0.45 + patchTone * 0.55), 'foliage');
      } else if (baseKind === 0) {
        // Rounded boulder / slate outcrop with weathered granite crests
        if (top >= 9 || (bId > 0.72 && patchTone > 0.46)) {
          const col = mixHex(pick(GRANITE_LIGHT, patchTone * 0.7 + micro * 0.3), 0x6c747c, slope >= 2 ? 0.25 : 0);
          g.set(x, top, z, col, 'stone');
        } else {
          const col = mixHex(pick(SLATE_MID, bId * 0.5 + patchTone * 0.35 + micro * 0.15), 0x3b444e, slope >= 2 ? 0.2 : 0);
          g.set(x, top, z, col, 'stone');
        }
      } else {
        // Fractured scree slope: mix of talus grit, soil hollows, and slate chips (NO harsh black ditches)
        if (isHollow && micro > 0.45) {
          g.set(x, top, z, pick(CREVICE_SOIL, micro), 'soil');
        } else if (sEdge < 0.08) {
          g.set(x, top, z, pick(TALUS_GRIT, micro * 0.6 + patchTone * 0.4), 'sand');
        } else if (macro > 0.6 && micro > 0.55) {
          g.set(x, top, z, pick(GRANITE_LIGHT, patchTone * 0.6 + micro * 0.4), 'stone');
        } else if (patchTone < 0.34) {
          g.set(x, top, z, pick(SLATE_DARK, patchTone * 2.0 + micro * 0.25), 'stone');
        } else {
          g.set(x, top, z, pick(SLATE_MID, patchTone * 0.65 + micro * 0.35), 'stone');
        }
      }
    }
  }

  // Grounded low alpine tussock tufts nestled strictly in sheltered crevices
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const top = topArr[idx];
      if (kindArr[idx] === 1 && top <= 6 && top + 1 < H) {
        const tuftNoise = valueNoiseP(x, z, 8, 1021);
        if (tuftNoise > 0.78 && hash2P(x, z, PERIOD, 1049) > 0.72) {
          g.set(x, top + 1, z, pick(TUSSOCK_DRY, hash2P(x, z, PERIOD, 1061)), 'foliage');
        }
      }
    }
  }

  g.pruneFloatingVoxels();

  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    dryShell: true,
    fluidContainers: EMPTY,
    fluidSources: EMPTY,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
