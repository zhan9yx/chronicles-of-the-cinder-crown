import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

export const entryId = 'surf_alpine_frost_slate_snowdrift_verge';

export const spec = Object.freeze({
  id: entryId,
  title: 'Alpine Wind-Scoured Crag Slate & Stepped Snowdrift',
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
  subZone: 'alpine_snow_rock',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'highland_alpine',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.22, 0.88]),
  wetnessZones: Object.freeze(['frozen_ice_crevice', 'dry_frost']),
  grassAllowedMask: 'none',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2(ix, iz, seed = 313) {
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

function buildPeriodicCells(count, seed) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push([
      hash2(i, 1, seed) * W,
      hash2(i, 2, seed + 19) * D,
      hash2(i, 3, seed + 47),
    ]);
  }
  return pts;
}

function voronoiTorus(x, z, pts) {
  let d1 = 1e9;
  let d2 = 1e9;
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
      tag = pts[i][2];
    } else if (d < d2) {
      d2 = d;
    }
  }
  return { d1, d2, edge: d2 - d1, tag };
}

function periodicDriftField(x, z) {
  const wx = x + 5.0 * pSin(x, z, 1, -1, 0.5) + 2.2 * pCos(x, z, 2, 1, 1.7);
  const wz = z + 4.4 * pCos(x, z, 1, 1, 1.1) + 2.0 * pSin(x, z, -1, 2, 0.3);
  let v = 0;
  v += 0.46 * pSin(wx, wz, 1, 1, 0.2);
  v += 0.34 * pCos(wx, wz, 1, -1, 1.8);
  v += 0.22 * pSin(wx, wz, 2, 0, 2.4);
  v += 0.14 * pCos(wx, wz, 0, 2, 0.9);
  return v;
}

function sastrugiWave(x, z) {
  const warp = 2.6 * pSin(x, z, 1, 1, 0.7);
  const phase = (TWO_PI * (x * 4 - z * 2 + warp)) / W;
  return Math.sin(phase) * 0.55 + Math.cos(phase * 2.0) * 0.25;
}

const SLATE_PALETTE = [
  0x2c3442, 0x353e4e, 0x3e4859, 0x485365, 0x525e72,
  0x262d38, 0x3a4352, 0x444e60, 0x5c687c,
];
const SLATE_EDGE_PALETTE = [
  0x627084, 0x707f95, 0x546175, 0x7d8ca2,
];
const SNOW_PALETTE = [
  0xe4ebf2, 0xdce6f0, 0xeef3f8, 0xd1dfed, 0xf3f6fa,
  0xc8d9ea, 0xe8eef5,
];
const SASTRUGI_CRUST_PALETTE = [
  0xc2d4e6, 0xb6cbe0, 0xcfdfee, 0xd7e4f2,
];
const ICE_CREVICE_PALETTE = [
  0x5f82a3, 0x6c90b2, 0x4f7191, 0x7a9ec0, 0x466684,
  0x84a8c8,
];
const RIME_FROST_PALETTE = [
  0xbcd0e2, 0xcadbed, 0xd5e4f2, 0xaec4d9,
];

const slatePaint = paint('ashlar', 0x3b4556, { plane: 'xz', blockW: 12, blockD: 6, mortar: false, variance: 0.07 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_alpine_frost_slate_snowdrift_verge",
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
    "N4",
    "N4",
    "N4",
    "N4"
  ],
  "semanticMaterials": [
    "ice",
    "snow",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    250
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 4
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const cragCells = buildPeriodicCells(12, 811);
  const topY = new Int16Array(W * D);
  const coverMap = new Uint8Array(W * D); // 0=slate, 1=frost rim slate, 2=snowdrift, 3=icy crevice

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const wx = wrap(x + 3.2 * pSin(x, z, 1, 2, 0.4), W);
      const wz = wrap(z + 3.0 * pCos(x, z, -2, 1, 1.3), D);
      const vc = voronoiTorus(wx, wz, cragCells);
      const df = periodicDriftField(x, z);
      const sast = sastrugiWave(x, z);

      // Rock ledge height: frost-shattered stepped blue-slate plates (y~5-11)
      const plateStep = Math.floor((vc.tag * 4.5 + Math.max(0, 1 - vc.d1 / 16) * 2.4)) * 0.9;
      const slateH = 5.4 + plateStep + 1.2 * df + 0.55 * pSin(x, z, 3, -2, 0.6);

      // Snowdrift height: wind-sculpted stepped crisp off-white/pale-blue drifts (y~6-10)
      const rawSnow = 6.6 + df * 2.4 + sast * 0.95;
      // Quantize gently into stepped wind-carved drift terraces
      const snowH = Math.round(rawSnow * 1.4) / 1.4;

      let yTop;
      let cover;

      // Narrow icy blue shadow crevices along deep seams between crag plates & drifts
      const isCrevice = vc.edge < 1.65 && df < 0.25;
      if (isCrevice) {
        yTop = Math.max(4, Math.min(5, Math.round(4.1 + vc.edge * 0.65)));
        cover = 3;
      } else if (df > 0.16 && snowH >= slateH - 0.55) {
        // Interlocking wind-sculpted snowdrift
        yTop = Math.max(6, Math.min(10, Math.round(snowH)));
        cover = 2;
      } else if (slateH > 7.6) {
        // Exposed dark blue-slate crag ledge
        yTop = Math.max(5, Math.min(11, Math.round(slateH)));
        cover = (hash2(x, z, 541) < 0.22 && df > -0.15) ? 1 : 0;
      } else if (df > -0.14) {
        // Thin wind-blown snowdrift mantle over lower slate
        yTop = Math.max(6, Math.min(9, Math.round((snowH + slateH) * 0.5)));
        cover = 2;
      } else {
        // Low frost-scoured slate ledge
        yTop = Math.max(5, Math.min(8, Math.round(slateH)));
        cover = hash2(x, z, 557) < 0.34 ? 1 : 0;
      }

      const idx = z * W + x;
      topY[idx] = yTop;
      coverMap[idx] = cover;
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
        // Feather 2 voxels inward to prevent secondary ridges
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
    // X seam (left edge x=0 vs right edge x=W-1)
    smoothSeamStep(
      (z, side) => z * W + (side === 0 ? 0 : W - 1),
      (z, side, d) => z * W + (side === 0 ? d : W - 1 - d),
      D
    );
    // Z seam (north edge z=0 vs south edge z=D-1)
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
      const cover = coverMap[idx];
      const wx = wrap(x + 3.2 * pSin(x, z, 1, 2, 0.4), W);
      const wz = wrap(z + 3.0 * pCos(x, z, -2, 1, 1.3), D);
      const vc = voronoiTorus(wx, wz, cragCells);
      const sast = sastrugiWave(x, z);

      for (let y = 0; y <= yTop; y++) {
        let col;
        let mat;

        if (y < yTop - 1) {
          // Solid dark slate bedrock base
          const bh = hash2(x ^ (y * 5), z ^ (y * 3), 601);
          col = bh < 0.5 ? 0x232934 : 0x2a313e;
          mat = 'slate_bedrock';
        } else if (cover === 3) {
          // Icy blue shadow crevice
          const ih = hash2(x, z, 643 + y);
          col = ICE_CREVICE_PALETTE[Math.floor(ih * ICE_CREVICE_PALETTE.length)];
          mat = 'glacial_crevice';
        } else if (cover === 2) {
          // Snowdrift with crisp sastrugi wind-crust shading
          const sh = hash2(x, z, 661 + y);
          if (y === yTop && sast > 0.28 && sh < 0.68) {
            col = SASTRUGI_CRUST_PALETTE[Math.floor(sh * SASTRUGI_CRUST_PALETTE.length * 1.4) % SASTRUGI_CRUST_PALETTE.length];
            mat = 'sastrugi_crust';
          } else {
            col = SNOW_PALETTE[Math.floor(sh * SNOW_PALETTE.length)];
            mat = 'snowdrift';
          }
        } else if (cover === 1) {
          // Rime frost dusting on windward slate ledges
          const rh = hash2(x, z, 677 + y);
          col = RIME_FROST_PALETTE[Math.floor(rh * RIME_FROST_PALETTE.length)];
          mat = 'rime_frost';
        } else {
          // Laminated frost-shattered dark blue-slate
          const sBase = slatePaint(x, y, z);
          const eh = hash2(x, z, 691 + y);
          const isEdge = vc.edge < 2.6 || yTop >= 10;
          if (isEdge && eh < 0.45) {
            col = SLATE_EDGE_PALETTE[Math.floor(eh * 8) % SLATE_EDGE_PALETTE.length];
            mat = 'frost_shattered_edge';
          } else {
            col = SLATE_PALETTE[Math.floor(((sBase & 0xff) + Math.floor(eh * 5)) % SLATE_PALETTE.length)];
            mat = 'crag_slate';
          }
        }

        g.set(x, y, z, col, mat);
      }
    }
  }

  // Highlight vertical cliff faces between elevated slate/snow and lower crevices with crisp strata & ice
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const yTop = topY[idx];
      const yMinN = Math.min(
        topY[z * W + wrap(x - 1, W)],
        topY[z * W + wrap(x + 1, W)],
        topY[wrap(z - 1, D) * W + x],
        topY[wrap(z + 1, D) * W + x]
      );
      if (yTop - yMinN >= 2) {
        if (coverMap[idx] === 2) {
          // Pale blue shaded vertical snowdrift face
          for (let y = Math.max(1, yMinN + 1); y < yTop; y++) {
            const ic = SASTRUGI_CRUST_PALETTE[(x + y + z) % SASTRUGI_CRUST_PALETTE.length];
            g.set(x, y, z, ic, 'sastrugi_crust');
          }
        } else if (coverMap[idx] === 0 || coverMap[idx] === 1) {
          // Frost-shattered slate vertical step face
          for (let y = Math.max(1, yMinN + 1); y < yTop; y++) {
            const sc = (y % 2 === 0)
              ? SLATE_EDGE_PALETTE[(x + z) % SLATE_EDGE_PALETTE.length]
              : SLATE_PALETTE[(x + y) % SLATE_PALETTE.length];
            g.set(x, y, z, sc, 'frost_shattered_edge');
          }
        }
      }
    }
  }

  // Subtle frost-fracture ridges across exposed high slate plates
  for (let i = 0; i < 5; i++) {
    const sx = Math.floor(hash2(i, 4, 907) * W);
    const sz = Math.floor(hash2(i, 5, 911) * D);
    if (coverMap[sz * W + sx] !== 0) continue;
    const ex = wrap(sx + 4, W);
    const ez = wrap(sz + (i % 2 === 0 ? 2 : -2), D);
    if (Math.abs(sx - ex) > 5 || Math.abs(sz - ez) > 5) continue;
    strand(
      g,
      [
        [sx, topY[sz * W + sx], sz],
        [ex, topY[ez * W + ex], ez],
      ],
      SLATE_EDGE_PALETTE[i % SLATE_EDGE_PALETTE.length],
      0,
      'frost_shattered_edge'
    );
  }

  // Solid-column safety pass (zero holes, zero hollow undersides)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      let ty = -1;
      for (let y = H - 1; y >= 0; y--) {
        if (g.get(x, y, z) !== 0) {
          if (ty === -1) ty = y;
        } else if (ty !== -1) {
          g.set(x, y, z, 0x262d38, 'slate_bedrock');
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
