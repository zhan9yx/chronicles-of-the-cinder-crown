import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

export const entryId = 'surf_volcanic_caldera_obsidian_fissure';

export const spec = Object.freeze({
  id: entryId,
  title: 'Caldera Rim Thick Basalt Wall, Rope-Lava & Sulfur Fissure',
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
  subZone: 'volcanic_caldera',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'volcanic_ash',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.28, 0.92]),
  wetnessZones: Object.freeze(['dry']),
  grassAllowedMask: 'none',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2(ix, iz, seed = 101) {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pSin(x, z, fx, fz, phase = 0) {
  return Math.sin((TWO_PI * (fx * x + fz * z)) / W + phase);
}

function pCos(x, z, fx, fz, phase = 0) {
  return Math.cos((TWO_PI * (fx * x + fz * z)) / W + phase);
}

// Strictly periodic 2D warped harmonic field (period 80 on both X and Z)
function periodicFbm(x, z) {
  const wx = x + 4.8 * pSin(x, z, 1, 1, 0.4) + 2.4 * pCos(x, z, 2, -1, 1.3);
  const wz = z + 4.6 * pCos(x, z, 1, -1, 0.9) + 2.3 * pSin(x, z, -1, 2, 2.1);
  let v = 0;
  v += 0.38 * pSin(wx, wz, 1, 0, 0.2);
  v += 0.34 * pCos(wx, wz, 0, 1, 1.1);
  v += 0.22 * pSin(wx, wz, 2, 1, 2.5);
  v += 0.18 * pCos(wx, wz, -1, 2, 0.7);
  v += 0.11 * pSin(wx, wz, 3, -2, 1.8);
  v += 0.08 * pCos(wx, wz, 4, 3, 2.9);
  return v;
}

// Periodic Voronoi distance (toroidal wrap modulo W x D)
function buildPeriodicCells(count, seed) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push([
      hash2(i, 1, seed) * W,
      hash2(i, 2, seed + 17) * D,
      hash2(i, 3, seed + 53),
    ]);
  }
  return pts;
}

function voronoiTorus(x, z, pts) {
  let d1 = 1e9;
  let d2 = 1e9;
  let id = 0;
  let tag = 0;
  for (let i = 0; i < pts.length; i++) {
    let dx = Math.abs(x - pts[i][0]);
    let dz = Math.abs(z - pts[i][1]);
    if (dx > W * 0.5) dx = W - dx;
    if (dz > D * 0.5) dz = D - dz;
    const d = Math.hypot(dx, dz);
    if (d < d1) {
      d2 = d1;
      d1 = d;
      id = i;
      tag = pts[i][2];
    } else if (d < d2) {
      d2 = d;
    }
  }
  return { d1, d2, edge: d2 - d1, id, tag };
}

const OBSIDIAN_PALETTE = [
  0x18191e, 0x1e2027, 0x242730, 0x2b2f3a, 0x333845,
  0x3c414f, 0x222328, 0x2c2d33, 0x37383f, 0x454750,
];
const BASALT_WARM_PALETTE = [
  0x2b2829, 0x363131, 0x403937, 0x4b413e, 0x564843,
  0x322d2c, 0x3d3533, 0x493f3b,
];
const SULFUR_PALETTE = [
  0xdfd06a, 0xe8da7a, 0xd1bf54, 0xc4ae46, 0xefe395,
  0xbca23f, 0xf2e8a8, 0xcab85b,
];
const SIENNA_CRUST_PALETTE = [
  0x6b3e28, 0x7c482e, 0x8a5335, 0x5d3523, 0x945d3c,
  0x6e4430, 0x7f4f36,
];
const ASH_PALETTE = [
  0x2a292b, 0x343235, 0x3e3b3e, 0x494548, 0x534e51,
];

const basaltPaint = paint('ashlar', 0x2b2e36, { plane: 'xz', blockW: 10, blockD: 8, mortar: false, variance: 0.08 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_volcanic_caldera_obsidian_fissure",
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
    "gutter",
    "natural"
  ],
  "grades": [],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "W11",
    "W11",
    "W11",
    "W11"
  ],
  "semanticMaterials": [
    "glaze",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -150,
    350
  ],
  "supportsWetness": true,
  "supportsSnow": false,
  "layerIndex": 11
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const crackCells = buildPeriodicCells(14, 701);
  const subCells = buildPeriodicCells(32, 919);

  const topY = new Int16Array(W * D);
  const fissureFlag = new Uint8Array(W * D);

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Domain warp strictly periodic so Voronoi crack network tiles seamlessly
      const wx = wrap(x + 2.2 * pSin(x, z, 2, 1, 0.5) + 1.1 * pCos(x, z, -1, 3, 1.4), W);
      const wz = wrap(z + 2.1 * pCos(x, z, 1, -2, 0.8) + 1.1 * pSin(x, z, 3, 1, 2.2), D);

      const vc = voronoiTorus(wx, wz, crackCells);
      const vs = voronoiTorus(wx, wz, subCells);
      const fbm = periodicFbm(x, z);

      // Broad thick basalt dome per Voronoi plate (fade cell bias at borders for continuous seams)
      const dome = Math.min(1, vc.edge / 8.5);
      const lobeBias = (vc.tag - 0.5) * 2.2 * dome;
      const flowAngle = vc.tag * TWO_PI * dome + 0.65 * fbm;
      const distNorm = vc.d1;
      const ropePhase = (TWO_PI * (x * 2 + z * 1)) / W + distNorm * 1.45 + 1.3 * Math.sin(flowAngle);
      const ropeWave = Math.sin(ropePhase * 1.0) * 0.55 + Math.cos(ropePhase * 2.0) * 0.25;

      let hFloat = 7.4 + dome * 3.5 + lobeBias * 0.85 + fbm * 1.55 + ropeWave * 0.85;

      // Secondary hairline cooling fractures on plate interiors
      if (vs.edge < 1.35 && vc.edge > 4.2) {
        hFloat -= (1.35 - vs.edge) * 1.2;
      }

      // Deeply recessed main sulfur cooling fissures with smooth basalt wall transition
      let fissureKind = 0; // 0=basalt, 1=rim crust, 2=sulfur wall, 3=deep sulfur floor
      if (vc.edge < 6.8) {
        const t = vc.edge / 6.8;
        const s = Math.pow(t, 0.85);
        const floorY = 3.2 + 0.35 * Math.abs(pSin(x, z, 4, -3, 0.7));
        hFloat = floorY + (hFloat - floorY) * s;
        if (vc.edge < 1.1) fissureKind = 3;
        else if (vc.edge < 2.3) fissureKind = 2;
        else fissureKind = 1;
      } else if (vc.edge < 7.6 && fbm > -0.25) {
        if (hash2(x, z, 311) < 0.55) fissureKind = 1;
      }

      // Clamp strictly inside [3..13]
      const yTop = Math.max(3, Math.min(13, Math.round(hFloat)));
      const idx = z * W + x;
      topY[idx] = yTop;
      fissureFlag[idx] = fissureKind;
    }
  }

  // Smooth abrupt height jumps across toroidal X (0 vs W-1) and Z (0 vs D-1) seams
  const smoothSeamStep = (getIdx, getInIdx, len) => {
    for (let k = 0; k < len; k++) {
      const i0 = getIdx(k, 0);
      const i1 = getIdx(k, 1);
      const h0 = topY[i0];
      const h1 = topY[i1];
      if (Math.abs(h0 - h1) > 1) {
        const mid = Math.round((h0 + h1) * 0.5);
        topY[i0] = mid;
        topY[i1] = mid;
        const a1 = getInIdx(k, 0, 1);
        const a2 = getInIdx(k, 0, 2);
        const b1 = getInIdx(k, 1, 1);
        const b2 = getInIdx(k, 1, 2);
        topY[a1] = Math.round((mid * 2 + topY[a1]) / 3);
        topY[b1] = Math.round((mid * 2 + topY[b1]) / 3);
        topY[a2] = Math.round((topY[a1] + topY[a2]) * 0.5);
        topY[b2] = Math.round((topY[b1] + topY[b2]) * 0.5);
      }
    }
  };
  for (let pass = 0; pass < 2; pass++) {
    smoothSeamStep(
      (z, side) => z * W + (side === 0 ? 0 : W - 1),
      (z, side, d) => z * W + (side === 0 ? d : W - 1 - d),
      D
    );
    smoothSeamStep(
      (x, side) => (side === 0 ? 0 : D - 1) * W + x,
      (x, side, d) => (side === 0 ? d : D - 1 - d) * W + x,
      W
    );
  }

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const yTop = topY[idx];
      const fissureKind = fissureFlag[idx];
      const wx = wrap(x + 2.2 * pSin(x, z, 2, 1, 0.5) + 1.1 * pCos(x, z, -1, 3, 1.4), W);
      const wz = wrap(z + 2.1 * pCos(x, z, 1, -2, 0.8) + 1.1 * pSin(x, z, 3, 1, 2.2), D);
      const vc = voronoiTorus(wx, wz, crackCells);
      const fbm = periodicFbm(x, z);
      const dome = Math.min(1, vc.edge / 8.5);
      const flowAngle = vc.tag * TWO_PI * dome + 0.65 * fbm;
      const ropePhase = (TWO_PI * (x * 2 + z * 1)) / W + vc.d1 * 1.45 + 1.3 * Math.sin(flowAngle);
      const ropeWave = Math.sin(ropePhase * 1.0) * 0.55 + Math.cos(ropePhase * 2.0) * 0.25;

      // Solid fill y = 0..yTop (zero holes, zero hollow undersides)
      for (let y = 0; y <= yTop; y++) {
        let col;
        let mat = 'basalt_bedrock';

        if (y < yTop - 1) {
          // Subsurface solid dark basalt core
          const bh = hash2(x ^ (y * 3), z ^ (y * 5), 409);
          col = bh < 0.5 ? 0x16171b : 0x1d1f24;
          mat = 'basalt_bedrock';
        } else if (fissureKind === 3) {
          // Deep fissure floor: pale yellow sulfur frost crust
          const sh = hash2(x, z, 513 + y);
          col = sh < 0.72
            ? SULFUR_PALETTE[Math.floor(hash2(x >> 0, z, 521) * SULFUR_PALETTE.length)]
            : 0x3a3228;
          mat = sh < 0.72 ? 'sulfur_frost' : 'volcanic_ash';
        } else if (fissureKind === 2) {
          // Inner fissure walls: sulfur frosting bleeding into dark basalt & sienna
          const sh = hash2(x, z, 607 + y);
          if (y === yTop && sh < 0.58) {
            col = SULFUR_PALETTE[Math.floor(sh * 13) % SULFUR_PALETTE.length];
            mat = 'sulfur_frost';
          } else if (sh < 0.82) {
            col = SIENNA_CRUST_PALETTE[Math.floor(hash2(x, z, 619) * SIENNA_CRUST_PALETTE.length)];
            mat = 'mineral_crust';
          } else {
            col = BASALT_WARM_PALETTE[Math.floor(hash2(x, z, 631) * BASALT_WARM_PALETTE.length)];
            mat = 'obsidian_pahoehoe';
          }
        } else if (fissureKind === 1) {
          // Outer lip: burnt-sienna mineral crust & faint sulfur flecks
          const mh = hash2(x, z, 733);
          if (mh < 0.52) {
            col = SIENNA_CRUST_PALETTE[Math.floor(hash2(x, z, 739) * SIENNA_CRUST_PALETTE.length)];
            mat = 'mineral_crust';
          } else if (mh < 0.64) {
            col = SULFUR_PALETTE[Math.floor(hash2(x, z, 751) * 4)];
            mat = 'sulfur_frost';
          } else {
            col = BASALT_WARM_PALETTE[Math.floor(hash2(x, z, 761) * BASALT_WARM_PALETTE.length)];
            mat = 'obsidian_pahoehoe';
          }
        } else {
          // Ropy obsidian-basalt pahoehoe folds
          const crest = yTop >= 11 || ropeWave > 0.32;
          const ashPocket = yTop <= 6 && hash2(x, z, 821) < 0.38;
          if (ashPocket) {
            col = ASH_PALETTE[Math.floor(hash2(x, z, 827) * ASH_PALETTE.length)];
            mat = 'volcanic_ash';
          } else if (crest) {
            const pIdx = Math.min(OBSIDIAN_PALETTE.length - 1, Math.floor(hash2(Math.floor(x / 2), Math.floor(z / 2), 853) * 6) + 3);
            col = OBSIDIAN_PALETTE[pIdx];
            mat = 'ropy_lava';
          } else {
            const bBase = basaltPaint(x, y, z);
            const warm = hash2(x, z, 877) < 0.36;
            col = warm
              ? BASALT_WARM_PALETTE[Math.floor(hash2(x, z, 881) * BASALT_WARM_PALETTE.length)]
              : OBSIDIAN_PALETTE[Math.floor(((bBase & 0xff) % 5) + 1) % OBSIDIAN_PALETTE.length];
            mat = 'obsidian_pahoehoe';
          }
        }

        g.set(x, y, z, col, mat);
      }
    }
  }

  // Add subtle crystalline sulfur nodules tucked strictly inside deep fissure seams (preserving solid base)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      if (fissureFlag[idx] !== 3) continue;
      if (hash2(x, z, 971) < 0.14) {
        const yTop = topY[idx];
        const ny = Math.min(5, yTop + 1);
        if (ny > yTop) {
          const sCol = SULFUR_PALETTE[Math.floor(hash2(x, z, 977) * SULFUR_PALETTE.length)];
          g.set(x, ny, z, sCol, 'sulfur_frost');
        }
      }
    }
  }

  // Crisp periodic mineral-ridge highlights along high obsidian folds
  for (let i = 0; i < 6; i++) {
    const sx = Math.floor(hash2(i, 10, 1103) * W);
    const sz = Math.floor(hash2(i, 20, 1109) * D);
    const pts = [];
    for (let s = 0; s < 5; s++) {
      const px = wrap(sx + s * 2, W);
      const pz = wrap(sz + Math.round(Math.sin(s * 1.1 + i) * 1.5), D);
      const py = Math.min(13, topY[pz * W + px]);
      pts.push([px, py, pz]);
    }
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      if (Math.abs(a[0] - b[0]) > 4 || Math.abs(a[2] - b[2]) > 4) continue;
      strand(g, [a, b], 0x454a5a, 0, 'ropy_lava');
    }
  }

  // Final solid-column safety pass: ensure zero gaps below top voxel on every column
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      let ty = -1;
      for (let y = H - 1; y >= 0; y--) {
        if (g.get(x, y, z) !== 0) {
          if (ty === -1) ty = y;
        } else if (ty !== -1) {
          g.set(x, y, z, 0x1a1c22, 'basalt_bedrock');
        }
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
