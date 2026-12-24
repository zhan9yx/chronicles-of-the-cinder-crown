import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_alley_threshold_step_drain';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '窄巷入口石门槛与横截水沟',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U07',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([2.2, 0.4, 1.2]),
  gridSize: Object.freeze([44, 8, 24]),
  zones: Object.freeze(['residential', 'artisan', 'commercial']),
  dryShell: true,
});

function hash2(x, z, seed = 59) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const GRANITE_PALETTE = [0xc9c3b8, 0xbeb8ad, 0xd4cec4, 0xb3ada2];
const GRANITE_WORN = [0x9f9a91, 0xaba59b];
const CHEEK_PALETTE = [0x938d82, 0x888278, 0x9f998e, 0x7c766d];
const COBBLE_PALETTE = [0x4c4f56, 0x565a62, 0x41444a, 0x60646c];
const TRENCH_DARK = [0x33363c, 0x3c3f46, 0x2b2d32];
const SILT_PALETTE = [0x4a3d30, 0x564839, 0x3d3227];
const MOSS_PALETTE = [0x4a6636, 0x597842, 0x3d542d];

const cheekPaint = paint('ashlar', 0x918b80, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.06 });
const ironPaint = paint('metal', 0x2f343b, { variance: 0.06 });

export function build(id = entryId, ctx = {}) {
  const W = 44;
  const H = 8;
  const D = 24;
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Solid grounded compacted earth & stone bed at y = 0 (minY === 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 11);
      g.set(x, 0, z, SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)], 'soil');
    }
  }

  // 2. Rear alley interior cobble paving (z = 0..6, y = 1..2)
  for (let z = 0; z <= 6; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 17);
      const isJoint = x % 4 === 0 || z % 3 === 0;
      g.set(x, 1, z, COBBLE_PALETTE[Math.floor(h * COBBLE_PALETTE.length)], 'stone');
      if (!isJoint) {
        g.set(x, 2, z, COBBLE_PALETTE[Math.floor(h * 3)], 'stone');
      } else {
        g.set(x, 2, z, SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)], 'soil');
      }
    }
  }

  // 3. Worn single-step dressed granite alley threshold (x = 6..37, z = 7..12, y = 1..4)
  for (let z = 7; z <= 12; z++) {
    for (let x = 6; x <= 37; x++) {
      const h = hash2(x, z, 29);
      // Solid lower body y = 1..3
      for (let y = 1; y <= 3; y++) {
        g.set(x, y, z, GRANITE_PALETTE[Math.floor(hash2(x, z, y * 13) * 3)], 'ashlar');
      }
      // Three dressed stone slab seams at x = 16 and x = 27
      const isSlabSeam = x === 16 || x === 27;
      // Central pedestrian wear hollow around x = 17..26, z = 11..12
      const inWear = x >= 17 && x <= 26 && z >= 11;
      const isFrontNosing = z === 12;

      if (isSlabSeam) {
        g.set(x, 3, z, SILT_PALETTE[0], 'soil');
      } else if (isFrontNosing && inWear) {
        // Worn down center front step lip
        g.set(x, 3, z, GRANITE_WORN[0], 'stone');
      } else if (isFrontNosing) {
        // Slightly beveled nosing along edge
        g.set(x, 3, z, GRANITE_PALETTE[3], 'ashlar');
        if (h > 0.35) g.set(x, 4, z, GRANITE_PALETTE[1], 'ashlar');
      } else {
        const colTop = inWear ? GRANITE_WORN[Math.floor(h * GRANITE_WORN.length)] : GRANITE_PALETTE[Math.floor(h * GRANITE_PALETTE.length)];
        g.set(x, 4, z, colTop, 'ashlar');
      }
    }
  }

  // 4. Low flanking side cheek blocks (x = 0..5 and x = 38..43, z = 2..13, y = 1..7)
  for (const [x0, x1, innerX] of [[0, 5, 5], [38, 43, 38]]) {
    for (let z = 2; z <= 13; z++) {
      // Stepped height sloping down from alley side (y=7) toward street trench (y=4)
      const maxH = z <= 6 ? 7 : z <= 10 ? 6 : z <= 12 ? 5 : 4;
      for (let x = x0; x <= x1; x++) {
        for (let y = 1; y <= maxH; y++) {
          const isTopOuterCorner = y === maxH && (x === x0 || x === x1) && (z === 2 || z === 13);
          if (isTopOuterCorner) continue;
          const col = y === maxH ? CHEEK_PALETTE[2] : cheekPaint(x, y, z);
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
    // Wrought-iron wheel-guard corner bumper strap mounted on inner cheek corner facing street
    g.box(innerX, 3, 12, innerX, 5, 13, 0x2f343b, 'forged_metal');
    g.set(innerX, 4, 13, 0xc29848, 'brass');
  }

  // 5. Threshold landing stone lip ahead of drain trench (z = 13, x = 0..43)
  for (let x = 0; x < W; x++) {
    const h = hash2(x, 13, 41);
    if (x >= 6 && x <= 37) {
      g.set(x, 1, 13, TRENCH_DARK[1], 'stone');
      g.set(x, 2, 13, h > 0.8 ? MOSS_PALETTE[0] : GRANITE_PALETTE[3], h > 0.8 ? 'foliage' : 'ashlar');
    }
  }

  // 6. Transverse recessed dry stone drain trench (z = 14..18, x = 0..43) — strictly dry-shell!
  for (let z = 14; z <= 18; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 53);
      const isSilt = (z === 16 && h > 0.42) || ((z === 15 || z === 17) && h > 0.7);
      g.set(
        x,
        1,
        z,
        isSilt ? SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)] : TRENCH_DARK[Math.floor(h * TRENCH_DARK.length)],
        isSilt ? 'soil' : 'stone',
      );
    }
  }

  // 7. Narrow slotted cast-iron grating bridging the center of the dry trench (x = 9..34, z = 14..18, y = 2)
  const gx0 = 9;
  const gx1 = 34;
  for (let x = gx0; x <= gx1; x++) {
    g.set(x, 2, 14, ironPaint(x, 2, 14), 'iron');
    g.set(x, 2, 18, ironPaint(x, 2, 18), 'iron');
  }
  for (let z = 14; z <= 18; z++) {
    g.set(gx0, 2, z, ironPaint(gx0, 2, z), 'iron');
    g.set(gx1, 2, z, ironPaint(gx1, 2, z), 'iron');
  }
  // Crisp slotted crossbars across the drain trench
  for (let x = gx0 + 2; x < gx1; x += 2) {
    strand(g, [[x, 2, 14], [x, 2, 18]], 0x292d33, 0, 'forged_metal');
  }
  // Center longitudinal stiffening rib bar
  strand(g, [[gx0, 2, 16], [gx1, 2, 16]], 0x363c44, 0, 'iron');
  // Brass corner tie pins locking grate frame
  g.set(gx0, 2, 14, 0xc29848, 'brass');
  g.set(gx1, 2, 14, 0xc29848, 'brass');
  g.set(gx0, 2, 18, 0xc29848, 'brass');
  g.set(gx1, 2, 18, 0xc29848, 'brass');

  // 8. Front carriageway cobble apron (z = 19..23, y = 1..2)
  for (let z = 19; z <= 23; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 71);
      g.set(x, 1, z, COBBLE_PALETTE[Math.floor(h * COBBLE_PALETTE.length)], 'stone');
      const isJoint = x % 4 === 0 || z === 21;
      if (!isJoint) {
        g.set(x, 2, z, z === 19 ? CHEEK_PALETTE[3] : COBBLE_PALETTE[Math.floor(h * 3)], z === 19 ? 'ashlar' : 'stone');
      } else if (z === 19 && h > 0.5) {
        g.set(x, 2, z, MOSS_PALETTE[1], 'foliage');
      } else {
        g.set(x, 2, z, SILT_PALETTE[Math.floor(h * SILT_PALETTE.length)], 'soil');
      }
    }
  }

  // 9. Moss tufts tucked around cheek blocks & open drain trench corners
  const mossSpots = [
    [6, 3, 7], [6, 3, 12], [37, 3, 7], [37, 3, 12],
    [1, 5, 13], [42, 5, 13], [3, 2, 14], [40, 2, 14],
    [7, 2, 18], [36, 2, 18], [2, 2, 19], [41, 2, 19],
    [5, 6, 4], [38, 6, 4],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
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
