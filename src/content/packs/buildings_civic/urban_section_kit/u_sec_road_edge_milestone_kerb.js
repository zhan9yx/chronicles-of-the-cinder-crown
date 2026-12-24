import { grid, paint, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_road_edge_milestone_kerb';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '石砌路肩刻字里碑护墩',
  waveId: 'BLD-URBAN-SECTION-32',
  sliceId: 'U07',
  subGroup: 'road_transition',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([1.2, 1.15, 0.9]),
  gridSize: Object.freeze([24, 23, 18]),
  zones: Object.freeze(['post_road', 'village', 'commercial']),
  dryShell: true,
});

function hash2(x, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const KERB_PALETTE = [0x8e897f, 0x9b958a, 0x807b72, 0xa8a196, 0x76726a];
const COBBLE_PALETTE = [0x505258, 0x5c5e64, 0x45474c, 0x676a70, 0x3b3d42];
const LIME_PALETTE = [0xd4c9b2, 0xded4be, 0xc9bda5, 0xe5dcc8, 0xbcb098];
const MOSS_PALETTE = [0x4c6838, 0x5a7942, 0x3e562d, 0x66844c];
const SOIL_PALETTE = [0x4a3e31, 0x58493a, 0x3e3328, 0x635342];

const limePaint = paint('ashlar', 0xd4c9b2, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.05 });
const kerbPaint = paint('ashlar', 0x928c81, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.06 });
const ironPaint = paint('metal', 0x363b42, { variance: 0.06 });

export function build(id = entryId, ctx = {}) {
  const W = 24;
  const H = 23;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);

  // 1. Solid grounded sub-base at y = 0..1 across full footprint (dark compacted soil & rubble stone)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const h = hash2(x, z, 3);
      const isEdge = x === 0 || x === W - 1 || z === 0 || z === D - 1;
      const baseCol = isEdge ? SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)] : COBBLE_PALETTE[Math.floor(h * COBBLE_PALETTE.length)];
      g.set(x, 0, z, baseCol, isEdge ? 'soil' : 'stone');
      if (z < 15 || x < 2 || x > 21) {
        g.set(x, 1, z, COBBLE_PALETTE[Math.floor(hash2(x, z, 7) * COBBLE_PALETTE.length)], 'stone');
      }
    }
  }

  // 2. Front mossy carriageway cobble apron (z = 14..17)
  for (let z = 14; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const joint = (x % 4 === 0) || (z % 2 === 0);
      const h = hash2(x, z, 19);
      if (joint && h < 0.7) {
        g.set(x, 1, z, SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)], 'soil');
      } else {
        const mossNearKerb = z <= 15 && h > 0.72;
        if (mossNearKerb) {
          g.set(x, 1, z, MOSS_PALETTE[Math.floor(hash2(x, z, 23) * MOSS_PALETTE.length)], 'foliage');
        } else {
          g.set(x, 1, z, COBBLE_PALETTE[Math.floor(h * COBBLE_PALETTE.length)], 'stone');
        }
      }
      // Occasional proud cobble crowns along road edge transition
      if (z === 14 && (x % 4 === 1 || x % 4 === 2) && h > 0.32) {
        const col = h > 0.84 ? MOSS_PALETTE[1] : COBBLE_PALETTE[Math.floor(h * 3)];
        g.set(x, 1, z, col, h > 0.84 ? 'foliage' : 'stone');
      }
    }
  }

  // 3. Stepped roadside curb plinth (x = 1..22, z = 1..14, y = 1..4)
  for (let z = 1; z <= 14; z++) {
    for (let x = 1; x <= 22; x++) {
      const h = hash2(x, z, 31);
      // Lower course y = 1..2 extends to z = 14, x = 1..22
      const lowerCol = z === 14 || x === 1 || x === 22
        ? KERB_PALETTE[Math.floor(h * KERB_PALETTE.length)]
        : kerbPaint(x, 2, z);
      g.set(x, 1, z, lowerCol, 'ashlar');
      g.set(x, 2, z, lowerCol, 'ashlar');
    }
  }

  // Upper stepped kerb block (x = 3..20, z = 2..13, y = 3..4) with front chamfer at y=4, z=13
  for (let z = 2; z <= 13; z++) {
    for (let x = 3; x <= 20; x++) {
      const col3 = kerbPaint(x, 3, z);
      g.set(x, 3, z, col3, 'ashlar');
      // Chamfer outer top edge
      const onOuterCorner = (x === 3 || x === 20) && (z === 2 || z === 13);
      if (!onOuterCorner && z <= 12) {
        const h = hash2(x, z, 41);
        const col4 = (x === 3 || x === 20 || z === 2 || z === 12)
          ? LIME_PALETTE[Math.floor(h * 3)]
          : kerbPaint(x, 4, z);
        g.set(x, 4, z, col4, 'ashlar');
      } else if (z === 13 && x > 4 && x < 19) {
        // Subtle front nose bevel
        g.set(x, 3, z, KERB_PALETTE[2], 'stone');
      }
    }
  }

  // Corner wheel-guard kerb spurs flanking the milestone plinth
  for (const sx of [2, 21]) {
    for (let z = 3; z <= 12; z++) {
      const col = KERB_PALETTE[Math.floor(hash2(sx, z, 47) * KERB_PALETTE.length)];
      g.set(sx, 3, z, col, 'stone');
    }
    g.box(sx, 3, 5, sx + (sx === 2 ? 1 : -1), 5, 10, 0x807b72, 'stone');
    g.set(sx, 6, 7, 0x9b958a, 'stone');
    g.set(sx, 6, 8, 0xa8a196, 'stone');
  }

  // 4. Moss & silt tufts tucked into stepped curb joints
  const mossSpots = [
    [3, 3, 13], [4, 3, 13], [19, 3, 13], [20, 3, 13],
    [2, 2, 14], [3, 2, 14], [20, 2, 14], [1, 2, 12],
    [22, 2, 11], [6, 5, 12], [17, 5, 12], [5, 5, 5],
    [18, 5, 4], [12, 2, 14], [13, 2, 14], [8, 2, 14],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PALETTE[i % MOSS_PALETTE.length], 'foliage');
  }

  // 5. Milestone pedestal collar (y = 5..6, x = 6..17, z = 4..12)
  for (let z = 4; z <= 12; z++) {
    for (let x = 6; x <= 17; x++) {
      const corner = (x === 6 || x === 17) && (z === 4 || z === 12);
      if (!corner) {
        const col = (x === 6 || x === 17 || z === 4 || z === 12)
          ? LIME_PALETTE[2]
          : LIME_PALETTE[Math.floor(hash2(x, z, 53) * 3)];
        g.set(x, 5, z, col, 'ashlar');
      }
      if (x >= 7 && x <= 16 && z >= 5 && z <= 11) {
        g.set(x, 6, z, limePaint(x, 6, z), 'ashlar');
      }
    }
  }

  // 6. Arched-top dressed limestone milestone shaft (x = 7..16, z = 5..11, y = 7..22)
  const cx = 11.5;
  for (let y = 7; y <= 22; y++) {
    for (let z = 5; z <= 11; z++) {
      for (let x = 7; x <= 16; x++) {
        // Taper & arch profile above y = 16
        if (y >= 17) {
          const dx = x - cx;
          const dy = y - 16.5;
          const normDist = (dx / 4.8) * (dx / 4.8) + (dy / 5.7) * (dy / 5.7);
          if (normDist > 1.0) continue;
          // Chamfer front/back edge on very top arch rim
          if (normDist > 0.78 && (z === 5 || z === 11)) continue;
        } else {
          // Crisp chamfer on vertical stone edges
          const isCorner = (x === 7 || x === 16) && (z === 5 || z === 11);
          if (isCorner && y % 6 !== 0) continue;
        }

        // Weathering gradient: darker near base, brighter bleached limestone near crown
        let col = limePaint(x, y, z);
        if (y <= 8) {
          col = hash2(x, z, y * 13) > 0.72 ? MOSS_PALETTE[0] : 0xa69b86;
        } else if (y >= 19) {
          col = hash2(x, z, y * 7) > 0.5 ? 0xe6decb : 0xded4be;
        }
        const mat = (y <= 8 && col === MOSS_PALETTE[0]) ? 'foliage' : 'ashlar';
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 7. Recessed chiseled front inscription panel (z = 11 carved back to z = 10)
  for (let y = 8; y <= 17; y++) {
    for (let x = 9; x <= 14; x++) {
      g.clear(x, y, 11);
      g.set(x, y, 10, 0xbab09a, 'stone');
    }
  }
  // Subtle crisp recessed border frame around inscription (explicit ashlar, no default mat=1)
  for (let i = 0; i < 2; i++) {
    strand(g, [
      [8 + i, 7 + i, 10 + i],
      [15 - i, 7 + i, 10 + i],
      [15 - i, 18 - i, 10 + i],
      [8 + i, 18 - i, 10 + i],
      [8 + i, 7 + i, 10 + i],
    ], 0xc9bda5, 0, 'ashlar');
  }
  // Chiseled numeral "III" in dark recessed stone on z = 10 (y = 12..15)
  const chiselCol = 0x45464a;
  for (const nx of [9, 11, 13]) {
    g.set(nx, 12, 10, chiselCol, 'stone');
    g.set(nx, 13, 10, chiselCol, 'stone');
    g.set(nx, 14, 10, chiselCol, 'stone');
  }
  // Top & bottom serif bars for Roman numeral
  for (let x = 9; x <= 14; x++) {
    g.set(x, 11, 10, 0x5c5c5e, 'stone');
    g.set(x, 15, 10, 0x5c5c5e, 'stone');
  }
  // Chiseled directional arrow "->" below numeral (y = 9..10)
  g.set(9, 9, 10, chiselCol, 'stone');
  g.set(10, 9, 10, chiselCol, 'stone');
  g.set(11, 9, 10, chiselCol, 'stone');
  g.set(12, 9, 10, chiselCol, 'stone');
  g.set(13, 9, 10, chiselCol, 'stone');
  g.set(12, 10, 10, chiselCol, 'stone');
  g.set(12, 8, 10, chiselCol, 'stone');

  // 8. Wrought iron distance band wrapping the milestone at y = 16 (and rivet plates on sides)
  for (let x = 7; x <= 16; x++) {
    g.set(x, 16, 5, ironPaint(x, 16, 5), 'iron');
    g.set(x, 16, 11, ironPaint(x, 16, 11), 'iron');
  }
  for (let z = 5; z <= 11; z++) {
    g.set(7, 16, z, ironPaint(7, 16, z), 'iron');
    g.set(16, 16, z, ironPaint(16, 16, z), 'iron');
  }
  // Brass fastening pins/rivets on iron band
  g.set(8, 16, 11, 0xc29848, 'brass');
  g.set(15, 16, 11, 0xc29848, 'brass');
  g.set(11, 16, 5, 0xc29848, 'brass');
  g.set(12, 16, 5, 0xc29848, 'brass');
  // Flush forged-iron side clamp lugs on the distance band
  g.set(7, 16, 8, 0x2c3036, 'forged_metal');
  g.set(16, 16, 8, 0x2c3036, 'forged_metal');

  // 9. Rear chiseled vertical weathering & small brass survey marker disc on top back face
  for (let y = 7; y <= 14; y += 2) {
    g.set(9, y, 5, 0x9e9583, 'stone');
    g.set(14, y, 5, 0x988e7d, 'stone');
  }
  g.set(11, 19, 10, 0xc29848, 'brass');
  g.set(12, 19, 10, 0xd4aa58, 'brass');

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
