import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_harbor_wet_basalt_quay_flags';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const DATUM_Y = 6;

const FLUID_CONTAINERS = Object.freeze([]);
const FLUID_SOURCES = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Harbor Wet Basalt Quay Slabs & Salt-Frost Joints',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: FLUID_CONTAINERS,
  fluidSources: FLUID_SOURCES,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'urban_zoning',
  subZone: 'harbor_quay',
  seamlessMode: 'tile_xz',
  zone: 'harbor',
  biome: 'coastal_harbor',
  roadGrade: 'commercial',
  datumY: DATUM_Y,
  roughnessRange: Object.freeze([0.28, 0.88]),
  wetnessZones: Object.freeze([
    Object.freeze({ kind: 'tide_damp_depression', cx: 24, cz: 54, radius: 11, dampness: 0.78 }),
    Object.freeze({ kind: 'tide_damp_depression', cx: 60, cz: 22, radius: 9, dampness: 0.72 }),
  ]),
  grassAllowedMask: 'none_salt_zone',
  pbrBakeReady: true,
});

function hash2(a, b, seed = 201) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function wrapDist(a, b, m) {
  const d = Math.abs(wrap(a, m) - wrap(b, m));
  return Math.min(d, m - d);
}

const BASALT_DRY_PAL = Object.freeze([
  0x454c56, 0x4d5560, 0x3d434c, 0x565e69,
  0x363c44, 0x4a525c, 0x5e6670, 0x414852,
]);

const BASALT_DAMP_PAL = Object.freeze([
  0x2c323a, 0x333a44, 0x252a31, 0x3a424c,
  0x20252b, 0x303740,
]);

const BASALT_WET_PAL = Object.freeze([
  0x1d2228, 0x232930, 0x181c21, 0x2a313a, 0x14181c,
]);

const SALT_CRUST_PAL = Object.freeze([
  0xc8c2b4, 0xd4cec0, 0xbab3a4, 0xded9cc, 0xafa899,
]);

const MORTAR_PAL = Object.freeze([
  0x303338, 0x383b40, 0x282a2e, 0x45433f,
]);

const MOORING_STONE_PAL = Object.freeze([
  0x666c73, 0x70767d, 0x5b6168, 0x7a8087,
]);

const IRON_RING_PAL = Object.freeze([
  0x2b2f35, 0x353a42, 0x23262b, 0x4c372a, 0x5a4030,
]);

const CORE_BASALT = 0x2b2f35;


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_harbor_wet_basalt_quay_flags",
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
    "quay"
  ],
  "grades": [
    "commercial"
  ],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "U16",
    "U16",
    "U16",
    "U16"
  ],
  "semanticMaterials": [
    "iron",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    100
  ],
  "supportsWetness": true,
  "supportsSnow": false,
  "layerIndex": 16
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const paintBasalt = paint('ashlar', 0x454c56, { plane: 'xz', blockW: 16, blockD: 10, mortar: false, variance: 0.05 });

  // Tide-damp dry hollow depression centers (wrapped periodically modulo 80)
  const hollows = [
    { cx: 24, cz: 54, rx: 11.5, rz: 9.0 },
    { cx: 60, cz: 22, rx: 9.5, rz: 8.5 },
  ];

  // Mooring-ring stone anchor blocks (strictly interior so X/Z seams wrap cleanly)
  const mooringBlocks = [
    { cx: 20, cz: 20 },
    { cx: 60, cz: 60 },
  ];

  const topY = new Int16Array(W * D);
  const topCol = new Uint32Array(W * D);
  const topMat = new Array(W * D);

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;

      // Exact periodic staggered basalt slab grid in BOTH X and Z modulo 80:
      // 8 rows of height 10. Even rows: 5 slabs of width 16. Odd rows: 4 slabs of width 20 (shifted by 10).
      const rowZ = Math.floor(z / 10);
      const isOddRow = (rowZ & 1) === 1;
      const slabW = isOddRow ? 20 : 16;
      const sx = isOddRow ? wrap(x + 10, W) : x;
      const colX = Math.floor(sx / slabW);

      const inJointZ = (z % 10) === 0;
      const inJointX = (sx % slabW) === 0;
      const nearJoint = !inJointZ && !inJointX && ((z % 10) === 1 || (sx % slabW) === 1);
      const slabHash = hash2(colX, rowZ, 211);
      const microHash = hash2(x, z, 223);

      // Compute hollow depression depth factor (wrapped in X and Z)
      let wetFactor = 0;
      let saltRing = false;
      for (const hl of hollows) {
        const dx = wrapDist(x, hl.cx, W) / hl.rx;
        const dz = wrapDist(z, hl.cz, D) / hl.rz;
        const wobble = (Math.sin(x * 0.23 + z * 0.17) + Math.cos(z * 0.19 - x * 0.13)) * 0.08;
        const d = Math.hypot(dx, dz) + wobble;
        if (d < 1.0) {
          wetFactor = Math.max(wetFactor, 1.0 - d);
        } else if (d < 1.24 && microHash > 0.35) {
          saltRing = true;
        }
      }

      let h = DATUM_Y;
      let col = BASALT_DRY_PAL[0];
      let mat = 'basalt';

      if (inJointZ || inJointX) {
        // Recessed mortar crack with salt-frost crust
        h = wetFactor > 0.35 ? 4 : 5;
        if (wetFactor > 0.25) {
          col = MORTAR_PAL[Math.min(2, Math.floor(microHash * 3))];
          mat = 'mortar';
        } else if (microHash > 0.34) {
          // White-tan salt crust in recessed mortar cracks
          col = SALT_CRUST_PAL[Math.min(SALT_CRUST_PAL.length - 1, Math.floor(microHash * SALT_CRUST_PAL.length))];
          mat = 'salt_crust';
        } else {
          col = MORTAR_PAL[Math.min(MORTAR_PAL.length - 1, Math.floor(microHash * MORTAR_PAL.length))];
          mat = 'mortar';
        }
      } else if (wetFactor > 0.58) {
        // Deepest dry hollow recess at y=4 (ZERO static water planes)
        h = 4;
        col = BASALT_WET_PAL[Math.min(BASALT_WET_PAL.length - 1, Math.floor(microHash * BASALT_WET_PAL.length))];
        mat = 'wet_basalt';
      } else if (wetFactor > 0.22) {
        // Outer damp hollow bowl at y=5
        h = 5;
        col = BASALT_DAMP_PAL[Math.min(BASALT_DAMP_PAL.length - 1, Math.floor(microHash * BASALT_DAMP_PAL.length))];
        mat = 'damp_basalt';
      } else {
        // Standard heavy harbor basalt slab top at y=6 (occasional proud slab y=7)
        h = slabHash > 0.84 ? 7 : 6;
        // Occasional micro edge bevel next to joint
        if (nearJoint && microHash > 0.72) {
          col = saltRing
            ? SALT_CRUST_PAL[Math.min(SALT_CRUST_PAL.length - 1, Math.floor(microHash * SALT_CRUST_PAL.length))]
            : BASALT_DRY_PAL[4];
          mat = saltRing ? 'salt_crust' : 'basalt';
        } else if (saltRing && microHash > 0.66) {
          col = SALT_CRUST_PAL[Math.min(SALT_CRUST_PAL.length - 1, Math.floor(microHash * 3) + 1)];
          mat = 'salt_crust';
        } else if (wetFactor > 0.0) {
          col = BASALT_DAMP_PAL[Math.min(BASALT_DAMP_PAL.length - 1, Math.floor(slabHash * BASALT_DAMP_PAL.length))];
          mat = 'damp_basalt';
        } else {
          col = microHash > 0.58
            ? paintBasalt(x, h, z)
            : BASALT_DRY_PAL[Math.min(BASALT_DRY_PAL.length - 1, Math.floor(slabHash * BASALT_DRY_PAL.length))];
          mat = 'basalt';
        }
      }

      topY[idx] = h;
      topCol[idx] = col;
      topMat[idx] = mat;
    }
  }

  // Stamp embedded dressed granite/basalt mooring-ring anchor blocks
  for (const mb of mooringBlocks) {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = wrap(mb.cx + dx, W);
        const z = wrap(mb.cz + dz, D);
        const idx = z * W + x;
        const cheb = Math.max(Math.abs(dx), Math.abs(dz));
        const mh = hash2(x, z, 277);
        if (cheb === 4) {
          // Recessed perimeter groove with faint salt crust
          topY[idx] = 6;
          topCol[idx] = mh > 0.55 ? SALT_CRUST_PAL[2] : MORTAR_PAL[1];
          topMat[idx] = mh > 0.55 ? 'salt_crust' : 'mortar';
        } else if (cheb >= 2) {
          topY[idx] = 7;
          topCol[idx] = MOORING_STONE_PAL[Math.min(MOORING_STONE_PAL.length - 1, Math.floor(mh * MOORING_STONE_PAL.length))];
          topMat[idx] = 'granite';
        } else {
          // Central recessed iron anchor plate seated in stone block
          topY[idx] = 7;
          topCol[idx] = IRON_RING_PAL[Math.min(3, Math.floor(mh * 3))];
          topMat[idx] = 'iron';
        }
      }
    }
  }

  // Fill solid base y=0..topY(x,z) for ALL 80x80 columns
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;
      const h = topY[idx];
      const col = topCol[idx];
      const mat = topMat[idx];
      for (let y = 0; y < h; y++) {
        if (y === h - 1) {
          g.set(x, y, z, col, mat === 'salt_crust' ? 'mortar' : mat);
        } else {
          g.set(x, y, z, CORE_BASALT, 'basalt');
        }
      }
      g.set(x, h, z, col, mat);
    }
  }

  // Forged iron mooring rings resting flat at y=8 atop the solid y=0..7 stone anchor blocks
  for (const mb of mooringBlocks) {
    const cx = mb.cx;
    const cz = mb.cz;
    // Staple eye pin at center
    g.set(cx, 8, cz, IRON_RING_PAL[1], 'iron');
    // Heavy octagonal forged iron ring via strand
    strand(g, [
      [cx - 2, 8, cz - 1],
      [cx - 1, 8, cz - 2],
      [cx + 1, 8, cz - 2],
      [cx + 2, 8, cz - 1],
      [cx + 2, 8, cz + 1],
      [cx + 1, 8, cz + 2],
      [cx - 1, 8, cz + 2],
      [cx - 2, 8, cz + 1],
      [cx - 2, 8, cz - 1],
    ], IRON_RING_PAL[0], 0, 'iron');
    // Rust patina accent ticks on ring edge
    g.set(cx + 2, 8, cz, IRON_RING_PAL[3], 'iron');
    g.set(cx - 1, 8, cz + 2, IRON_RING_PAL[4], 'iron');
  }

  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: FLUID_CONTAINERS,
    fluidSources: FLUID_SOURCES,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
