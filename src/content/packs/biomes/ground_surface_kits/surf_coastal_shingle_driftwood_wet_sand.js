import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

export const entryId = 'surf_coastal_shingle_driftwood_wet_sand';

export const spec = Object.freeze({
  id: entryId,
  title: 'Coastal Graded Shingle Pebbles, Ripple Sand & Driftwood',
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
  subZone: 'coastal_shore',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'coastal_harbor',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.42, 0.94]),
  wetnessZones: Object.freeze(['damp_sand_hollow', 'dry_sand']),
  grassAllowedMask: 'sparse_dune_edge',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2(ix, iz, seed = 211) {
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

// Strictly periodic smooth beach swale & wind-ripple field (period 80 on X and Z)
function swaleField(x, z) {
  const wx = x + 5.2 * pSin(x, z, 1, 1, 0.3) + 2.4 * pCos(x, z, -1, 2, 1.5);
  const wz = z + 4.9 * pCos(x, z, 1, -1, 0.8) + 2.1 * pSin(x, z, 2, 1, 2.0);
  let v = 0;
  v += 0.48 * pSin(wx, wz, 1, 0, 0.6);
  v += 0.42 * pCos(wx, wz, 0, 1, 1.9);
  v += 0.24 * pSin(wx, wz, 1, -1, 2.7);
  v += 0.14 * pCos(wx, wz, 2, 1, 0.4);
  return v;
}

function windRipple(x, z) {
  const warp = 3.2 * pSin(x, z, 1, 1, 1.2) + 1.4 * pCos(x, z, -2, 1, 0.5);
  const phase = (TWO_PI * (x * 2 + z * 6 + warp)) / W;
  // Asymmetric wind-ripple profile (gentle windward slope, sharper leeward crest)
  return Math.sin(phase) * 0.62 + Math.sin(phase * 2.0 + 0.5) * 0.22;
}

const WARM_SAND_PALETTE = [
  0xcfb88f, 0xd8c29a, 0xc7af86, 0xdfc9a2, 0xbfa67d,
  0xe4cfa9, 0xccb58d, 0xb89e75,
];
const DAMP_SAND_PALETTE = [
  0x5f5140, 0x6b5b47, 0x76654e, 0x56493a, 0x827057,
  0x655644, 0x71604b,
];
const TRANSITION_SAND_PALETTE = [
  0x9a8668, 0xa59071, 0x8f7c5f, 0xb09b7a, 0x867458,
];
const PEBBLE_PALETTES = [
  [0x59626a, 0x68727b, 0x4c545c, 0x778089], // cool sea slate
  [0x8f7a62, 0x9e886e, 0x7e6a54, 0xad967b], // warm ochre sandstone
  [0xc7c2b6, 0xd5d0c4, 0xb4afa3, 0xe0dbd0], // pale quartz
  [0x7c594d, 0x8d6759, 0x6c4c42, 0x9a7364], // terracotta granite
  [0x3c4146, 0x484d52, 0x33373c, 0x555b61], // sea-worn basalt
  [0x6e7164, 0x7c8071, 0x5e6256, 0x8a8e7e], // olive beach stone
];
const SHELL_GRIT_PALETTE = [
  0xe8e0d0, 0xded4c1, 0xf0e9dc, 0xd2c4b2, 0xe5d9c6,
];
const DRIFTWOOD_PALETTE = [
  0x9c9283, 0xada393, 0x8c8274, 0xbfb5a5, 0x7d7467, 0xb4aa9a,
];

const sandGrainPaint = paint('plaster', 0xd3bc94, { plane: 'xz', variance: 0.045 });


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_coastal_shingle_driftwood_wet_sand",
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
    "N5",
    "N5",
    "N5",
    "N5"
  ],
  "semanticMaterials": [
    "sand",
    "stone",
    "timber"
  ],
  "heightRangeMm": [
    -100,
    150
  ],
  "supportsWetness": true,
  "supportsSnow": false,
  "layerIndex": 5
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const topY = new Int16Array(W * D);
  const zoneMap = new Uint8Array(W * D); // 0=damp hollow, 1=transition, 2=warm ripple sand

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const sw = swaleField(x, z);
      const rip = windRipple(x, z);

      let hFloat;
      let zone;
      if (sw < -0.22) {
        // Damp dark littoral sand hollows (y~4-5, strictly dry darker sand, zero water plane)
        const depthT = Math.min(1, (-0.22 - sw) / 0.6);
        hFloat = 5.15 - depthT * 1.1 + rip * 0.25;
        zone = 0;
      } else if (sw < 0.08) {
        // Transition shingle/strandline band
        const t = (sw + 0.22) / 0.30;
        hFloat = 5.15 + t * 1.15 + rip * 0.45;
        zone = 1;
      } else {
        // Wind-rippled warm beach sand (y~6-8)
        const liftT = Math.min(1, (sw - 0.08) / 0.85);
        hFloat = 6.3 + liftT * 1.25 + rip * 0.68;
        zone = 2;
      }

      const yTop = Math.max(4, Math.min(8, Math.round(hFloat)));
      const idx = z * W + x;
      topY[idx] = yTop;
      zoneMap[idx] = zone;

      for (let y = 0; y <= yTop; y++) {
        let col;
        let mat;
        if (y < yTop - 1) {
          const bh = hash2(x ^ (y * 7), z ^ (y * 3), 307);
          col = bh < 0.5 ? 0x6b5d49 : 0x766750;
          mat = 'sand_base';
        } else if (zone === 0) {
          const dh = hash2(x, z, 419 + y);
          col = DAMP_SAND_PALETTE[Math.floor(dh * DAMP_SAND_PALETTE.length)];
          mat = 'damp_littoral_sand';
        } else if (zone === 1) {
          const th = hash2(x, z, 431 + y);
          col = th < 0.14
            ? SHELL_GRIT_PALETTE[Math.floor(hash2(x, z, 439) * SHELL_GRIT_PALETTE.length)]
            : TRANSITION_SAND_PALETTE[Math.floor(th * TRANSITION_SAND_PALETTE.length)];
          mat = th < 0.14 ? 'shell_grit' : 'damp_littoral_sand';
        } else {
          const base = sandGrainPaint(x, y, z);
          const wh = hash2(x, z, 449 + y);
          // Slight sunlit lift on ripple crests
          if (rip > 0.35 && wh < 0.75) {
            col = WARM_SAND_PALETTE[Math.min(WARM_SAND_PALETTE.length - 1, Math.floor(wh * 4) + 3)];
          } else if (wh < 0.07) {
            col = SHELL_GRIT_PALETTE[Math.floor(hash2(x, z, 457) * SHELL_GRIT_PALETTE.length)];
          } else {
            col = WARM_SAND_PALETTE[Math.floor(((base & 0xff) + Math.floor(wh * 8)) % WARM_SAND_PALETTE.length)];
          }
          mat = wh < 0.07 ? 'shell_grit' : 'warm_beach_sand';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Scatter multi-tone smooth graded shingle pebbles (wrapped strictly modulo W/D)
  // Higher density along transition ridges and outer hollow rims
  const numPebbles = 165;
  for (let i = 0; i < numPebbles; i++) {
    const cx = Math.floor(hash2(i, 1, 613) * W);
    const cz = Math.floor(hash2(i, 2, 617) * D);
    const cZone = zoneMap[cz * W + cx];
    // Skip many on high pure sand so wind ripples remain crisp and legible
    if (cZone === 2 && hash2(i, 3, 619) > 0.34) continue;

    const pal = PEBBLE_PALETTES[Math.floor(hash2(i, 4, 631) * PEBBLE_PALETTES.length)];
    const rx = hash2(i, 5, 641) < 0.25 ? 2 : 1;
    const rz = hash2(i, 6, 643) < 0.35 ? 2 : 1;
    const bump = (cZone === 1 && hash2(i, 7, 647) < 0.45) ? 1 : 0;

    for (let dz = -rz + 1; dz <= rz - 1; dz++) {
      for (let dx = -rx + 1; dx <= rx - 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && hash2(i + dx, dz, 653) < 0.5) continue;
        const px = wrap(cx + dx, W);
        const pz = wrap(cz + dz, D);
        const baseTop = topY[pz * W + px];
        const py = Math.min(9, baseTop + bump);
        const shade = (dx <= 0 && dz <= 0) ? pal[1] : (dx > 0 || dz > 0) ? pal[2] : pal[0];
        const finalCol = hash2(px, pz, 659) < 0.25 ? pal[3] : shade;
        for (let y = baseTop; y <= py; y++) {
          g.set(px, y, pz, finalCol, 'shingle_pebble');
        }
        topY[pz * W + px] = py;
      }
    }
  }

  // Shell grit clusters tucked in periodic pockets near strandline
  for (let i = 0; i < 42; i++) {
    const sx = Math.floor(hash2(i, 11, 727) * W);
    const sz = Math.floor(hash2(i, 12, 733) * D);
    if (zoneMap[sz * W + sx] === 0 && hash2(i, 13, 739) < 0.65) continue;
    const n = 2 + Math.floor(hash2(i, 14, 743) * 4);
    for (let k = 0; k < n; k++) {
      const px = wrap(sx + Math.round((hash2(i, k + 20, 751) - 0.5) * 4), W);
      const pz = wrap(sz + Math.round((hash2(i, k + 30, 757) - 0.5) * 4), D);
      const py = topY[pz * W + px];
      const col = SHELL_GRIT_PALETTE[Math.floor(hash2(px, pz, 761) * SHELL_GRIT_PALETTE.length)];
      g.set(px, py, pz, col, 'shell_grit');
    }
  }

  // Partially buried bleached driftwood splinters (wrapped seamlessly modulo 80)
  const driftPieces = [
    { x0: 14, z0: 22, len: 14, angle: 0.42 },
    { x0: 56, z0: 10, len: 11, angle: -0.68 },
    { x0: 36, z0: 62, len: 16, angle: 0.22 },
    { x0: 73, z0: 44, len: 13, angle: 0.58 }, // intentionally wraps across X seam
    { x0: 20, z0: 75, len: 12, angle: 1.12 }, // intentionally wraps across Z seam
  ];

  for (let dIdx = 0; dIdx < driftPieces.length; dIdx++) {
    const p = driftPieces[dIdx];
    const cosA = Math.cos(p.angle);
    const sinA = Math.sin(p.angle);
    for (let s = 0; s < p.len; s++) {
      const t = s / Math.max(1, p.len - 1);
      // Taper ends naturally and curve slightly
      const curve = Math.sin(t * Math.PI) * 1.15;
      const fx = p.x0 + cosA * s - sinA * curve;
      const fz = p.z0 + sinA * s + cosA * curve;
      const halfW = (t > 0.18 && t < 0.78) ? 1 : 0;

      for (let w = -halfW; w <= halfW; w++) {
        const px = wrap(Math.round(fx - sinA * w), W);
        const pz = wrap(Math.round(fz + cosA * w), D);
        const baseTop = topY[pz * W + px];
        // Partially buried middle, weathered lifted tips
        const archLift = (t > 0.12 && t < 0.88) ? 1 : 0;
        const wy = Math.min(10, baseTop + archLift);
        const grainIdx = (s + Math.abs(w) * 2 + dIdx) % DRIFTWOOD_PALETTE.length;
        const col = w === 0 ? DRIFTWOOD_PALETTE[grainIdx] : DRIFTWOOD_PALETTE[(grainIdx + 4) % DRIFTWOOD_PALETTE.length];
        for (let y = baseTop; y <= wy; y++) {
          g.set(px, y, pz, col, 'bleached_driftwood');
        }
        topY[pz * W + px] = wy;
      }
    }
    // Small detached driftwood splinter beside main piece
    const spX = wrap(Math.round(p.x0 + cosA * (p.len + 2)), W);
    const spZ = wrap(Math.round(p.z0 + sinA * (p.len + 2)), D);
    const spNextX = wrap(spX + 2, W);
    const spNextZ = wrap(spZ + (dIdx % 2 === 0 ? 1 : -1), D);
    if (Math.abs(spX - spNextX) <= 3 && Math.abs(spZ - spNextZ) <= 3) {
      strand(
        g,
        [
          [spX, topY[spZ * W + spX], spZ],
          [spNextX, topY[spNextZ * W + spNextX], spNextZ],
        ],
        DRIFTWOOD_PALETTE[dIdx % DRIFTWOOD_PALETTE.length],
        0,
        'bleached_driftwood'
      );
    }
  }

  // Solid-column safety pass (zero holes, zero hollow undersides)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      let ty = -1;
      for (let y = H - 1; y >= 0; y--) {
        if (g.get(x, y, z) !== 0) {
          if (ty === -1) ty = y;
        } else if (ty !== -1) {
          g.set(x, y, z, 0x625442, 'sand_base');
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
