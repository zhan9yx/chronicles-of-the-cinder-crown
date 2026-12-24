import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_coal_chute_iron_hatch';
export const id = entryId;
export const nameZh = '墙基铸铁卸煤口斜盖门';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Foundation Cast-Iron Coal Chute Hatch',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['industrial', 'inner_city', 'commercial', 'old_quarter']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.2, 0.9, 0.9]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 24;
const H = 18;
const D = 18;

// Quantized palettes for soot-stained ashlar, cheek stones, cast iron hatch, rust patina, brass latch, coal & moss
const ASHLAR_SOOT = [0x4c4a46, 0x55524d, 0x42403c, 0x5f5c56];
const WALL_UPPER = [0x6e6a62, 0x77736a, 0x635f58, 0x807c73];
const SILL_STONE = [0x585c62, 0x62666d, 0x4d5156];
const MORTAR_DARK = 0x1a1c1e;
const IRON_DARK = [0x24282d, 0x2d3238, 0x383e46, 0x434a54];
const IRON_RUST = [0x5e3c2c, 0x704632, 0x4d3124];
const BRASS_PAL = [0xad8a40, 0xc7a252];
const COAL_PAL = [0x141517, 0x1c1e21, 0x25282c, 0x0e0f11];
const SILT_PAL = [0x282420, 0x312c27, 0x1f1c19];
const MOSS_PAL = [0x39502c, 0x465f35, 0x2d4123];

function hash3(x, y, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(idArg = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const wallPaint = paint('ashlar', 0x6c6860, {
    blockW: 6,
    blockD: 4,
    courseH: 4,
    mortar: true,
    variance: 0.09,
  });

  // 1. Solid grounded street base & coal-dust apron (y = 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const distCenter = Math.hypot((x - 11.5) * 0.85, (z - 14.0));
      const isCoalDust = distCenter < 5.5 && z >= 11;
      if (isCoalDust) {
        const sh = hash3(x, 0, z, 11);
        g.set(x, 0, z, sh < 0.55 ? COAL_PAL[Math.floor(sh * 7) % COAL_PAL.length] : SILT_PAL[Math.floor(sh * 5) % SILT_PAL.length], sh < 0.55 ? 'stone' : 'soil');
      } else {
        const joint = (x % 4 === 0) || (z % 4 === 0);
        if (joint) {
          g.set(x, 0, z, hash3(x, 0, z, 17) < 0.28 ? MOSS_PAL[0] : MORTAR_DARK, hash3(x, 0, z, 17) < 0.28 ? 'foliage' : 'stone');
        } else {
          g.set(x, 0, z, ASHLAR_SOOT[Math.floor(hash3(x >> 2, 0, z >> 2, 19) * ASHLAR_SOOT.length)], 'stone');
        }
      }
    }
  }

  // Slight raised stone paving flanking the chute (y = 1)
  for (let z = 3; z < D - 1; z++) {
    for (let x = 0; x < W; x++) {
      if (x >= 4 && x <= 19 && z <= 14) continue; // chute housing footprint
      const row = Math.floor(z / 4);
      const sx = x + ((row & 1) * 2);
      if ((sx % 5 === 0) || (z % 4 === 0)) continue;
      const distCoal = Math.hypot(x - 11.5, z - 14.5);
      if (distCoal < 4.2) continue;
      g.set(x, 1, z, ASHLAR_SOOT[Math.floor(hash3(sx >> 2, 1, row, 23) * ASHLAR_SOOT.length)], 'stone');
    }
  }

  // 2. Back-aligned foundation wall (flush at z = 0, spans z = 0..2)
  for (let y = 0; y < H; y++) {
    const course = Math.floor(y / 4);
    for (let x = 0; x < W; x++) {
      for (let z = 0; z <= 2; z++) {
        // Dark soot staining immediately above & beside the chute opening
        const sootNear = x >= 4 && x <= 19 && y <= 13;
        const isMortar = (y % 4 === 0) || ((x + (course & 1) * 3) % 6 === 0);
        if (isMortar && z === 2) {
          g.set(x, y, z, MORTAR_DARK, 'stone');
        } else if (y >= 14 && z === 2) {
          g.set(x, y, z, wallPaint(x, y, z), 'ashlar');
        } else if (sootNear) {
          g.set(x, y, z, ASHLAR_SOOT[Math.floor(hash3(x >> 2, course, z, 29) * ASHLAR_SOOT.length)], 'ashlar');
        } else {
          g.set(x, y, z, WALL_UPPER[Math.floor(hash3(x >> 2, course, z, 31) * WALL_UPPER.length)], 'ashlar');
        }
      }
    }
  }

  // Dressed stone drip sill & header course above the coal chute (y = 13..14, z = 2..4)
  for (let x = 3; x <= 20; x++) {
    const isJoint = x % 6 === 0;
    g.set(x, 13, 3, isJoint ? MORTAR_DARK : SILL_STONE[x % 3], isJoint ? 'stone' : 'ashlar');
    g.set(x, 14, 3, isJoint ? MORTAR_DARK : SILL_STONE[(x + 1) % 3], isJoint ? 'stone' : 'ashlar');
    if (x >= 4 && x <= 19) {
      g.set(x, 13, 4, SILL_STONE[2], 'ashlar');
    }
  }

  // 3. Sloped masonry cheek walls framing the coal chute (x = 4..5 and x = 18..19, z = 3..14)
  // Height slopes smoothly down from y = 12 at z = 3 to y = 2 at z = 14
  for (let z = 3; z <= 14; z++) {
    const topY = Math.max(2, Math.round(12 - ((z - 3) * 10) / 11));
    for (let x = 4; x <= 19; x++) {
      const isCheek = x === 4 || x === 5 || x === 18 || x === 19;
      if (isCheek) {
        for (let y = 1; y <= topY; y++) {
          const isOuterEdge = x === 4 || x === 19;
          const joint = (z % 4 === 0) || (y % 4 === 0);
          if (y === topY) {
            g.set(x, y, z, SILL_STONE[isOuterEdge ? 2 : 1], 'ashlar');
          } else if (joint && isOuterEdge) {
            g.set(x, y, z, MORTAR_DARK, 'stone');
          } else {
            g.set(x, y, z, ASHLAR_SOOT[Math.floor(hash3(x, y >> 1, z >> 1, 41) * ASHLAR_SOOT.length)], 'ashlar');
          }
        }
      } else {
        // Solid dark masonry chute backing underneath the inclined iron hatch
        for (let y = 1; y < Math.max(1, topY - 1); y++) {
          g.set(x, y, z, COAL_PAL[0], 'stone');
        }
      }
    }
  }

  // Front stone threshold lip at z = 14 (y = 1..2)
  for (let x = 4; x <= 19; x++) {
    g.set(x, 1, 14, SILL_STONE[2], 'ashlar');
    if (x >= 5 && x <= 18) {
      g.set(x, 2, 14, IRON_DARK[0], 'iron');
    }
  }

  // 4. Heavy inclined cast-iron hatch door (x = 6..17, z = 3..13)
  for (let z = 3; z <= 13; z++) {
    const hatchY = Math.max(2, Math.round(12 - ((z - 3) * 10) / 11));
    for (let x = 6; x <= 17; x++) {
      const isBorder = x === 6 || x === 17 || z === 3 || z === 13;
      const isRib = (x === 9 || x === 14 || z === 6 || z === 10);
      const rustChance = hash3(x, hatchY, z, 71);
      let c;
      if (isBorder) {
        c = IRON_DARK[0];
        g.set(x, hatchY, z, c, 'forged_metal');
        // Raised perimeter rim flange
        if (hatchY + 1 < H) {
          g.set(x, hatchY + 1, z, rustChance < 0.22 ? IRON_RUST[0] : IRON_DARK[2], 'forged_metal');
        }
      } else if (isRib) {
        c = rustChance < 0.25 ? IRON_RUST[1] : IRON_DARK[3];
        g.set(x, hatchY, z, c, 'forged_metal');
      } else {
        // Diamond tread accent pattern on inner iron panels
        const tread = ((x + z) % 3 === 0);
        c = rustChance < 0.18
          ? IRON_RUST[Math.floor(rustChance * 10) % IRON_RUST.length]
          : (tread ? IRON_DARK[2] : IRON_DARK[1]);
        g.set(x, hatchY, z, c, 'iron');
      }
      // Seal underside step so there are zero air gaps in side-on views
      if (hatchY > 1) {
        g.set(x, hatchY - 1, z, IRON_DARK[0], 'iron');
      }
    }
  }

  // Twin heavy forged strap hinges at top edge (x = 7..8 and x = 15..16, z = 3..5)
  for (const hx of [7, 8, 15, 16]) {
    g.set(hx, 13, 3, IRON_DARK[0], 'forged_metal');
    g.set(hx, 12, 4, IRON_DARK[1], 'forged_metal');
    g.set(hx, 11, 5, IRON_DARK[1], 'forged_metal');
  }
  // Brass hinge pins
  g.set(7, 13, 3, BRASS_PAL[0], 'brass');
  g.set(16, 13, 3, BRASS_PAL[1], 'brass');

  // Central iron drop-latch bar & brass padlock hasp near lower lip (z = 11..13)
  for (let x = 10; x <= 13; x++) {
    g.set(x, 4, 12, IRON_DARK[3], 'forged_metal');
  }
  g.set(11, 4, 13, BRASS_PAL[0], 'brass');
  g.set(12, 4, 13, BRASS_PAL[1], 'brass');
  g.set(11, 3, 13, BRASS_PAL[0], 'brass');

  // 5. Spilled angular coal nuggets at the front chute toe (z = 14..17)
  const coalSpots = [
    [7, 1, 15], [8, 1, 15], [10, 1, 16], [11, 1, 15], [12, 1, 16],
    [14, 1, 15], [15, 1, 16], [9, 1, 17], [13, 1, 15], [11, 2, 15],
  ];
  for (let i = 0; i < coalSpots.length; i++) {
    const [cx, cy, cz] = coalSpots[i];
    g.set(cx, cy, cz, COAL_PAL[i % COAL_PAL.length], 'stone');
  }

  // 6. Sparse moss tufts tucked along damp outer stone edges (away from soot center)
  const mossSpots = [
    [2, 1, 5], [3, 1, 7], [3, 1, 11], [3, 2, 4], [20, 1, 5], [20, 1, 9], [20, 1, 12],
    [21, 1, 6], [2, 1, 14], [21, 1, 13], [3, 1, 14], [20, 1, 14],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(idArg, g, ctx, {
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
