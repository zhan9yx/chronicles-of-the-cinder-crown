import { grid, paint, strand, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_arcade_plinth_gutter_apron';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '拱廊柱础与排水石槽衔接台',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U07',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.4, 0.55, 1.4]),
  gridSize: Object.freeze([48, 11, 28]),
  zones: Object.freeze(['commercial', 'plaza', 'inner_city']),
  dryShell: true,
});

function hash2(x, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const APRON_PALETTE = [0xc2b8a3, 0xb8ae99, 0xccc2ad, 0xada38f];
const PLINTH_PALETTE = [0xd8cfbc, 0xcec4b0, 0xe0d8c7, 0xc2b8a2];
const GUTTER_DARK = [0x3c3f45, 0x454950, 0x33363c, 0x4f535b];
const COBBLE_PALETTE = [0x50535a, 0x5a5e66, 0x45484f];
const SILT_PALETTE = [0x4a3e32, 0x56483b, 0x3d3228];
const MOSS_PALETTE = [0x4c6838, 0x5b7a44, 0x3f582f];

const apronPaint = paint('ashlar', 0xc2b8a3, { plane: 'xz', blockW: 8, blockD: 5, variance: 0.05 });
const plinthPaint = paint('ashlar', 0xd6ccba, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.04 });
const ironPaint = paint('metal', 0x31363d, { variance: 0.06 });

export function build(id = entryId, ctx = {}) {
  const W = 48;
  const H = 11;
  const D = 28;
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Solid grounded foundation at y = 0 across the entire footprint (minY === 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 3);
      g.set(x, 0, z, SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)], 'soil');
    }
  }

  // 2. Rear arcade apron platform (z = 0..11, y = 1..4)
  for (let z = 0; z <= 11; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 1; y <= 3; y++) {
        g.set(x, y, z, apronPaint(x, y, z), 'ashlar');
      }
      const isJoint = (x % 8 === 0) || (z % 5 === 0 && z > 0);
      const colTop = isJoint ? 0x6f675b : apronPaint(x, 4, z);
      g.set(x, 4, z, colTop, isJoint ? 'soil' : 'ashlar');
    }
  }

  // 3. Sloped flagstone apron transition (z = 12..19) stepping down y = 4 -> 3 -> 2
  for (let z = 12; z <= 19; z++) {
    const targetTopY = z <= 14 ? 3 : 2;
    for (let x = 0; x < W; x++) {
      for (let y = 1; y < targetTopY; y++) {
        g.set(x, y, z, GUTTER_DARK[Math.floor(hash2(x, z, y * 7) * GUTTER_DARK.length)], 'stone');
      }
      const isJoint = (x % 8 === 0) || (z === 15);
      const h = hash2(x, z, 23);
      if (isJoint) {
        const useMoss = z >= 15 && h > 0.58;
        g.set(x, targetTopY, z, useMoss ? MOSS_PALETTE[0] : 0x5c5347, useMoss ? 'foliage' : 'soil');
      } else {
        const col = z === 19 ? APRON_PALETTE[3] : apronPaint(x, targetTopY, z);
        g.set(x, targetTopY, z, col, 'ashlar');
      }
    }
  }
  // Crisp chamfered lip along z = 12 (transition step y = 4 -> 3)
  for (let x = 0; x < W; x++) {
    if (x % 8 !== 0) {
      g.set(x, 3, 12, PLINTH_PALETTE[3], 'ashlar');
    }
  }

  // 4. Recessed dry drainage gutter channel (z = 20..24, x = 0..47) — strictly dry-shell!
  for (let z = 20; z <= 24; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 37);
      // Channel floor at y = 1: dark damp basalt & occasional silt sediment (NO water)
      const isSilt = (z === 22 && h > 0.45) || ((z === 21 || z === 23) && h > 0.72);
      g.set(
        x,
        1,
        z,
        isSilt ? SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)] : GUTTER_DARK[Math.floor(h * GUTTER_DARK.length)],
        isSilt ? 'soil' : 'stone',
      );
      // Side bevel curb slopes inside gutter at z = 20 and z = 24
      if ((z === 20 || z === 24) && h > 0.3) {
        g.set(x, 1, z, GUTTER_DARK[2], 'stone');
      }
    }
  }

  // 5. Iron corner drainage grating spanning x = 33..45, z = 20..24 at y = 2
  const gx0 = 33;
  const gx1 = 45;
  for (let x = gx0; x <= gx1; x++) {
    g.set(x, 2, 20, ironPaint(x, 2, 20), 'iron');
    g.set(x, 2, 24, ironPaint(x, 2, 24), 'iron');
  }
  for (let z = 20; z <= 24; z++) {
    g.set(gx0, 2, z, ironPaint(gx0, 2, z), 'iron');
    g.set(gx1, 2, z, ironPaint(gx1, 2, z), 'iron');
  }
  // Parallel forged-iron slotted grate bars across the dry channel
  for (let x = gx0 + 2; x < gx1; x += 2) {
    strand(g, [[x, 2, 20], [x, 2, 24]], 0x2a2e34, 0, 'forged_metal');
  }
  // Brass corner anchor studs locking the grating frame
  g.set(gx0, 2, 20, 0xc29848, 'brass');
  g.set(gx1, 2, 20, 0xc29848, 'brass');
  g.set(gx0, 2, 24, 0xc29848, 'brass');
  g.set(gx1, 2, 24, 0xc29848, 'brass');

  // 6. Front outer carriageway kerb edge (z = 25..27)
  for (let z = 25; z <= 27; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 53);
      g.set(x, 1, z, COBBLE_PALETTE[Math.floor(h * COBBLE_PALETTE.length)], 'stone');
      const isJoint = x % 6 === 0 && z === 26;
      if (!isJoint && z <= 26) {
        g.set(x, 2, z, z === 25 ? PLINTH_PALETTE[3] : COBBLE_PALETTE[Math.floor(h * 2)], z === 25 ? 'ashlar' : 'stone');
      } else if (z === 27 && h > 0.35) {
        g.set(x, 1, z, COBBLE_PALETTE[0], 'stone');
      }
    }
  }

  // 7. Two-tier molded stone arcade column plinth base (centered on rear platform x = 16..31, z = 1..13)
  // Tier 1: lower chamfered socle (x = 15..32, z = 1..12, y = 4..6)
  for (let y = 4; y <= 6; y++) {
    for (let z = 1; z <= 12; z++) {
      for (let x = 15; x <= 32; x++) {
        const isCorner = (x === 15 || x === 32) && (z === 1 || z === 12);
        if (y === 6 && isCorner) continue;
        const onRim = x === 15 || x === 32 || z === 1 || z === 12;
        const col = onRim && y === 6 ? PLINTH_PALETTE[2] : plinthPaint(x, y, z);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Stepped bevel molding rim between Tier 1 and Tier 2 (y = 7)
  for (let z = 2; z <= 11; z++) {
    for (let x = 16; x <= 31; x++) {
      const isCorner = (x === 16 || x === 31) && (z === 2 || z === 11);
      if (isCorner) continue;
      g.set(x, 7, z, PLINTH_PALETTE[Math.floor(hash2(x, z, 67) * 3)], 'ashlar');
    }
  }
  // Tier 2: upper molded die block (x = 17..30, z = 3..10, y = 8..9)
  for (let y = 8; y <= 9; y++) {
    for (let z = 3; z <= 10; z++) {
      for (let x = 17; x <= 30; x++) {
        const isCorner = (x === 17 || x === 30) && (z === 3 || z === 10);
        if (isCorner) continue;
        g.set(x, y, z, plinthPaint(x, y, z), 'ashlar');
      }
    }
  }
  // Carved torus/scotia circular column seating ring (y = 10)
  lathe(g, 23.5, 6.5, [[10, 4.6]], 0xded6c5, 'ashlar');
  // Slight recessed center seating socket on y = 10
  for (let z = 5; z <= 8; z++) {
    for (let x = 22; x <= 25; x++) {
      g.set(x, 10, z, 0xa89f8d, 'stone');
    }
  }
  // Forged iron dowels / cramps set into the column seating bed
  g.set(23, 10, 6, 0x3b4047, 'iron');
  g.set(24, 10, 7, 0x3b4047, 'iron');

  // 8. Corner iron bumper guards on the lower plinth corners & damp moss crevices
  g.box(15, 4, 12, 16, 5, 12, 0x31363d, 'forged_metal');
  g.box(31, 4, 12, 32, 5, 12, 0x31363d, 'forged_metal');

  const mossCoords = [
    [14, 5, 11], [15, 5, 13], [33, 5, 10], [32, 5, 13],
    [14, 5, 2], [33, 5, 2], [4, 3, 19], [5, 3, 19],
    [22, 3, 19], [23, 3, 19], [31, 2, 20], [46, 2, 20],
    [12, 2, 24], [13, 2, 24], [2, 2, 25], [47, 2, 25],
  ];
  for (let i = 0; i < mossCoords.length; i++) {
    const [mx, my, mz] = mossCoords[i];
    g.set(mx, my, mz, MOSS_PALETTE[i % MOSS_PALETTE.length], 'foliage');
  }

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
