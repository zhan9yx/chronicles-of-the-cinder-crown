import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_road_crosswalk_granite_strip';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '浅色花岗岩条石过街斑马带',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U07',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([3.2, 0.2, 1.6]),
  gridSize: Object.freeze([64, 4, 32]),
  zones: Object.freeze(['commercial', 'plaza', 'inner_city']),
  dryShell: true,
});

function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const GRANITE_LIGHT = [0xdcd5c9, 0xd1c9bc, 0xe4ddd2, 0xc7bfb2];
const GRANITE_WORN = [0xbeb6aa, 0xb3aba0, 0xc9c1b5];
const BASALT_DARK = [0x45484f, 0x4f525a, 0x3b3e44, 0x585c65];
const BASALT_WORN = [0x61656e, 0x6b6f78];
const SILT_PALETTE = [0x4c4034, 0x57493c, 0x41362b, 0x615244];
const MOSS_PALETTE = [0x4c6838, 0x587641, 0x3f572e];

const borderPaint = paint('ashlar', 0x6e6c68, { plane: 'xz', blockW: 8, blockD: 3, variance: 0.05 });

export function build(id = entryId, ctx = {}) {
  const W = 64;
  const H = 4;
  const D = 32;
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Solid continuous compacted bedding foundation at y = 0..1 (minY === 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 5);
      g.set(x, 0, z, SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)], 'soil');
      const subCol = (x % 4 === 0 || z % 4 === 0)
        ? SILT_PALETTE[Math.floor(hash2(x, z, 11) * SILT_PALETTE.length)]
        : BASALT_DARK[Math.floor(h * 3)];
      g.set(x, 1, z, subCol, (x % 4 === 0 || z % 4 === 0) ? 'soil' : 'stone');
    }
  }

  // 2. Crisp dark header border strips framing front (z = 0..2) and back (z = 29..31)
  for (let x = 0; x < W; x++) {
    for (const z of [0, 1, 2, 29, 30, 31]) {
      const isOuter = z === 0 || z === 31;
      const isJoint = x % 8 === 0;
      const h = hash2(x, z, 17);
      if (isJoint && !isOuter) {
        const moss = h > 0.65;
        g.set(x, 2, z, moss ? MOSS_PALETTE[0] : SILT_PALETTE[1], moss ? 'foliage' : 'soil');
        continue;
      }
      g.set(x, 2, z, borderPaint(x, 2, z), 'ashlar');
      // Raise edge kerbstones slightly at z = 1 and z = 30
      if ((z === 1 || z === 30) && !isJoint) {
        g.set(x, 3, z, borderPaint(x, 3, z), 'ashlar');
      } else if (isOuter && h > 0.78) {
        g.set(x, 2, z, MOSS_PALETTE[Math.floor(h * MOSS_PALETTE.length) % MOSS_PALETTE.length], 'foliage');
      }
    }
  }

  // 3. Alternating pale granite zebra flagstones & dark basalt cobble carriageway strips
  // X spans 0..63 (64 voxels):
  // Borders: 0..2 (3), 61..63 (3)
  // 4 pale granite zebra bands of width 9: [3..11], [19..27], [35..43], [51..59]
  // 3 dark basalt intermediate bands of width 7: [12..18], [28..34], [44..50]
  // Right transition margin: 60 (1)
  const isGraniteBand = (x) =>
    (x >= 3 && x <= 11) ||
    (x >= 19 && x <= 27) ||
    (x >= 35 && x <= 43) ||
    (x >= 51 && x <= 59);

  // Subtle cart-wheel rut zones along X crossing the stripes
  const wheelRutFactor = (z) => {
    const d1 = Math.abs(z - 9.5);
    const d2 = Math.abs(z - 21.5);
    return Math.min(d1, d2) <= 2.1;
  };

  for (let z = 3; z <= 28; z++) {
    const inRut = wheelRutFactor(z);
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 37);

      if (isGraniteBand(x)) {
        // Compute local position within the 9-voxel-wide granite strip
        const bandLocalX = x >= 51 ? x - 51 : x >= 35 ? x - 35 : x >= 19 ? x - 19 : x - 3;
        const blockRow = Math.floor((z - 3) / 6);
        const blockLocalZ = (z - 3) % 6;

        // Mortar / silt seams separating segmented granite flagstones
        const isSeamZ = blockLocalZ === 0 && z > 3;
        const isChamferX = bandLocalX === 0 || bandLocalX === 8;
        const isChamferCorner = isChamferX && (blockLocalZ === 0 || blockLocalZ === 5);

        if (isSeamZ) {
          g.set(x, 2, z, SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)], 'soil');
          continue;
        }

        const blockSeed = hash2(Math.floor(x / 16), blockRow, 61);
        const baseCol = inRut
          ? GRANITE_WORN[Math.floor((blockSeed + h * 0.25) * GRANITE_WORN.length) % GRANITE_WORN.length]
          : GRANITE_LIGHT[Math.floor((blockSeed + h * 0.2) * GRANITE_LIGHT.length) % GRANITE_LIGHT.length];

        // Fill y = 2 solid body
        g.set(x, 2, z, baseCol, 'ashlar');

        // Crisp chamfered top crown at y = 3 (recessed along wheel ruts and beveled edges)
        if (!isChamferCorner) {
          if (inRut && bandLocalX >= 1 && bandLocalX <= 7 && h < 0.35) {
            // Subtle worn depression spot inside wheel rut
            g.set(x, 2, z, GRANITE_WORN[1], 'stone');
          } else if (!isChamferX) {
            const topCol = inRut ? GRANITE_WORN[Math.floor(h * GRANITE_WORN.length)] : baseCol;
            g.set(x, 3, z, topCol, 'ashlar');
          } else if (z % 2 === 1 && h > 0.28) {
            // Beveled chamfer lip step
            g.set(x, 2, z, 0xbab2a6, 'stone');
          }
        }
      } else {
        // Dark basalt carriageway cobble strip with dirt/silt joints
        const row = Math.floor((z - 3) / 3);
        const off = (row & 1) * 2;
        const localX = (x + off) % 4;
        const localZ = (z - 3) % 3;
        const isJoint = localX === 0 || localZ === 0;

        if (isJoint) {
          const isEdgeMoss = (x <= 2 || x >= 61) && h > 0.7;
          g.set(
            x,
            2,
            z,
            isEdgeMoss ? MOSS_PALETTE[Math.floor(h * MOSS_PALETTE.length)] : SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)],
            isEdgeMoss ? 'foliage' : 'soil',
          );
        } else {
          const cobbleCol = inRut
            ? BASALT_WORN[Math.floor(h * BASALT_WORN.length)]
            : BASALT_DARK[Math.floor(h * BASALT_DARK.length)];
          g.set(x, 2, z, cobbleCol, 'stone');
          // Occasional slightly proud cobble crown outside deep wheel ruts
          if (!inRut && h > 0.42 && localX === 2 && localZ === 1) {
            g.set(x, 3, z, cobbleCol, 'stone');
          }
        }
      }
    }
  }

  // 4. Add weathered iron drainage survey pins / brass curb corner studs for urban detail
  g.set(1, 3, 1, 0x3b4047, 'iron');
  g.set(62, 3, 1, 0x3b4047, 'iron');
  g.set(1, 3, 30, 0x3b4047, 'iron');
  g.set(62, 3, 30, 0x3b4047, 'iron');
  g.set(3, 3, 1, 0xc29848, 'brass');
  g.set(59, 3, 30, 0xc29848, 'brass');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
