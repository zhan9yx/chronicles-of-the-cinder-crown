import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_vent_grille_masonry_skirt';
export const entryId = id;
export const nameZh = '地基石砌铸铁通风窗段';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  nameEn: 'Masonry Foundation Skirt with Cast-Iron Vent Grille',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'commercial', 'inner_city', 'industrial']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.8, 1.0, 0.9]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 36;
const H = 20;
const D = 18;

const STONE_LIGHT = [0x7e7d77, 0x87857f, 0x74736d, 0x8e8c85];
const STONE_MID = [0x5b5a54, 0x63625b, 0x6b6a63, 0x53524d];
const STONE_DARK = [0x3b3b37, 0x43433e, 0x4a4a44];
const VOID_DARK = 0x1a1c1e;
const MORTAR = 0x262623;
const IRON_PAL = [0x262a2f, 0x30353c, 0x3a4048, 0x454c56];
const RUST_PAL = [0x5c3724, 0x6d412b];
const BRASS_PAL = [0xa88642, 0xc09b4b];
const SILT_PAL = [0x363029, 0x403830, 0x2c2721];
const MOSS_PAL = [0x3a522d, 0x476337, 0x2f4324];

function hash2(a, b, seed = 61) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(itemId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarWall = paint('ashlar', 0x63625b, {
    plane: 'xy',
    blockW: 7,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });

  // 1. Solid grounded base apron at y=0 across full footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const inWell = x >= 8 && x <= 27 && z >= 9 && z <= 14;
      if (inWell) {
        const h = hash2(x, z, 17);
        if (h < 0.25) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 19) * MOSS_PAL.length)], 'foliage');
        } else {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 23) * SILT_PAL.length)], 'soil');
        }
      } else {
        const row = Math.floor(z / 4);
        const sx = x + ((row & 1) * 2);
        const joint = (sx % 5 === 0) || (z % 4 === 0);
        g.set(x, 0, z, joint ? SILT_PAL[0] : STONE_DARK[Math.floor(hash2(sx >> 2, row, 29) * STONE_DARK.length)], joint ? 'soil' : 'stone');
      }
    }
  }

  // 2. Main masonry foundation skirt wall (z=0..8, full width, y=1..19)
  for (let z = 0; z <= 8; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 1; y < H; y++) {
        // Leave recessed cellar vent cavity (x=9..26, y=5..13, z=2..8)
        const inOpening = x >= 9 && x <= 26 && y >= 5 && y <= 13 && z >= 2;
        if (inOpening) {
          if (z === 2) {
            // Deep shadowy stone cellar backing inside the opening
            g.set(x, y, z, VOID_DARK, 'stone');
          }
          continue;
        }
        // Subtle chamfer on upper water-table cap edge
        if (y === 19 && z === 8) continue;

        let col = ashlarWall(x, y, z);
        if (y <= 3) {
          // Darker ground-dampened ashlar plinth
          col = STONE_DARK[Math.floor(hash2(x >> 2, y, 31) * STONE_DARK.length)];
        } else if (y >= 17) {
          // Dressed water-table stone coping course
          const j = (x % 8 === 0) && x > 0 && x < W - 1;
          col = j ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 3, y, 37) * STONE_LIGHT.length)];
        }
        g.set(x, y, z, col, y <= 3 ? 'stone' : 'ashlar');
      }
    }
  }

  // 3. Projecting plinth base flare (z=9, y=1..2 on flanks) and water-table drip edge (z=9, y=17..18)
  for (let x = 0; x < W; x++) {
    for (let y = 17; y <= 18; y++) {
      if (y === 18 && (x === 0 || x === W - 1)) continue;
      const j = (x % 7 === 0) && x > 0 && x < W - 1;
      g.set(x, y, 9, j ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 2, y, 41) * STONE_LIGHT.length)], j ? 'stone' : 'ashlar');
    }
    if (x <= 5 || x >= 30) {
      g.set(x, 1, 9, STONE_DARK[x % STONE_DARK.length], 'stone');
      g.set(x, 2, 9, STONE_MID[x % STONE_MID.length], 'ashlar');
    }
  }

  // 4. Dressed stone vent surround: chamfered jambs, sloped sill, and keystone lintel
  for (let x = 7; x <= 28; x++) {
    // Bottom sloped stone sill (y=4, z=7..9)
    const j = (x === 12 || x === 23);
    g.set(x, 4, 8, j ? MORTAR : STONE_LIGHT[1], 'ashlar');
    g.set(x, 4, 9, j ? MORTAR : STONE_LIGHT[0], 'ashlar');
    g.set(x, 3, 9, STONE_MID[1], 'ashlar');
    // Top lintel with proud keystone (y=14..15, z=8..9)
    const isKeystone = x >= 16 && x <= 19;
    if (x >= 8 && x <= 27) {
      g.set(x, 14, 8, STONE_LIGHT[isKeystone ? 3 : 1], 'ashlar');
      g.set(x, 14, 9, STONE_LIGHT[isKeystone ? 3 : 0], 'ashlar');
      g.set(x, 15, 9, isKeystone ? STONE_LIGHT[3] : STONE_MID[2], 'ashlar');
    }
  }
  for (let y = 5; y <= 14; y++) {
    // Left and right chamfered jamb blocks
    for (const jx of [7, 8, 27, 28]) {
      const tone = (y % 3 === 0) ? STONE_LIGHT[2] : STONE_LIGHT[0];
      g.set(jx, y, 8, tone, 'ashlar');
      if (jx === 8 || jx === 27) {
        g.set(jx, y, 9, STONE_MID[1], 'ashlar');
      }
    }
  }

  // 5. Recessed cast-iron vent grille (outer frame, vertical bars, angled louver slats, brass bolts)
  const gx0 = 9;
  const gx1 = 26;
  const gy0 = 5;
  const gy1 = 13;
  // Outer iron perimeter frame at z=6..7
  for (let x = gx0; x <= gx1; x++) {
    g.set(x, gy0, 6, IRON_PAL[0], 'forged_metal');
    g.set(x, gy0, 7, IRON_PAL[1], 'iron');
    g.set(x, gy1, 6, IRON_PAL[0], 'forged_metal');
    g.set(x, gy1, 7, IRON_PAL[1], 'iron');
  }
  for (let y = gy0; y <= gy1; y++) {
    g.set(gx0, y, 5, IRON_PAL[0], 'forged_metal');
    g.set(gx0, y, 6, IRON_PAL[0], 'forged_metal');
    g.set(gx0, y, 7, IRON_PAL[1], 'iron');
    g.set(gx1, y, 5, IRON_PAL[0], 'forged_metal');
    g.set(gx1, y, 6, IRON_PAL[0], 'forged_metal');
    g.set(gx1, y, 7, IRON_PAL[1], 'iron');
  }
  // Vertical iron security bars at z=7
  for (let x = gx0 + 3; x < gx1; x += 3) {
    for (let y = gy0 + 1; y < gy1; y++) {
      const rust = hash2(x, y, 59) < 0.2;
      g.set(x, y, 7, rust ? RUST_PAL[0] : IRON_PAL[(x + y) % IRON_PAL.length], 'forged_metal');
    }
  }
  // Angled horizontal iron louver slats recessed behind bars (z=5..6), mortised into side frames
  for (let y = gy0 + 2; y < gy1; y += 2) {
    for (let x = gx0; x <= gx1; x++) {
      if (x > gx0 && x < gx1) {
        g.set(x, y, 5, IRON_PAL[0], 'iron');
        g.set(x, y - 1, 6, hash2(x, y, 67) < 0.14 ? RUST_PAL[1] : IRON_PAL[2], 'forged_metal');
      } else {
        g.set(x, y, 5, IRON_PAL[0], 'forged_metal');
      }
    }
  }
  // Brass corner anchor bolts on outer iron frame
  g.set(gx0, gy0, 7, BRASS_PAL[0], 'brass');
  g.set(gx1, gy0, 7, BRASS_PAL[0], 'brass');
  g.set(gx0, gy1, 7, BRASS_PAL[1], 'brass');
  g.set(gx1, gy1, 7, BRASS_PAL[1], 'brass');

  // 6. Projecting ground-level window-well stone curb (x=6..29, z=9..16)
  for (let z = 9; z <= 16; z++) {
    for (let x = 6; x <= 29; x++) {
      const onLeft = x <= 7;
      const onRight = x >= 28;
      const onFront = z >= 15;
      if (!onLeft && !onRight && !onFront) continue;
      for (let y = 1; y <= 2; y++) {
        if (y === 2 && z === 16) continue; // chamfered outer curb nose
        const j = ((x % 5 === 0) && onFront) || ((z % 4 === 0) && (onLeft || onRight));
        const col = j ? MORTAR : (y === 2 ? STONE_LIGHT[Math.floor(hash2(x >> 2, z >> 2, 73) * STONE_LIGHT.length)] : STONE_MID[1]);
        g.set(x, y, z, col, j ? 'stone' : 'ashlar');
      }
    }
  }

  // Dry gravel pebbles & sparse weeds inside the sunken well basin + curb seam
  const mossSpots = [
    [9, 1, 10], [10, 1, 12], [25, 1, 11], [26, 1, 13],
    [16, 1, 14], [5, 1, 10], [30, 1, 10], [7, 1, 17],
    [18, 1, 17], [28, 1, 17],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }
  const gravelSpots = [[12, 1, 11], [15, 1, 13], [19, 1, 10], [22, 1, 12], [24, 1, 14]];
  for (let i = 0; i < gravelSpots.length; i++) {
    const [px, py, pz] = gravelSpots[i];
    g.set(px, py, pz, STONE_MID[i % STONE_MID.length], 'stone');
  }

  return finish(itemId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
