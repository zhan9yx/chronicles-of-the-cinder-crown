/**
 * @file sw_conn_village_low_dry_stone_wall.js
 * Village Low Dry Stone Wall (5.75m x 2.0m x 1.5m at 0.0625m voxel scale).
 * Strictly dry-shell streetwall connector: rustic dry-laid fieldstone cottage yard wall,
 * irregular interlocked boulders, flat slate capstones, mossy crevices, small wildflower
 * and grass tufts rooted at base, and timber end-post abutments.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_village_low_dry_stone_wall';
export const name = 'Village Low Dry Stone Wall';
export const nameZh = '村镇干砌毛石院墙衔接段';
export const subGroup = 'village_wall';
export const voxelSizeMeters = 0.0625;

const GW = 92;
const GH = 34;
const GD = 24;

const hash2 = (a, b, seed = 19) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const hash3 = (a, b, c, seed = 31) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const FIELDSTONE_PAL = [
  0x8e877a, 0x7d776b, 0x9b9282, 0x6f6a60,
  0xa49b89, 0x857f74, 0x75726a, 0x928c80,
];
const CREVICE_DARK = 0x3b3832;
const SLATE_PAL = [0x586068, 0x4e565e, 0x636b73, 0x474f56, 0x6b7279];
const SOIL_PAL = [0x5d4b37, 0x524230, 0x68543e, 0x493b2c];
const MOSS_PAL = [0x4c6b36, 0x59793f, 0x3f5b2d, 0x668649];
const GRASS_PAL = [0x567839, 0x668b44, 0x486730, 0x73974d];
const WILDFLOWER_PAL = [0xe8d96b, 0xeeeae0, 0xb88dd1, 0xe09c6c];
const TIMBER_PAL = [0x6e5034, 0x5f442c, 0x7a593a, 0x523a25];
const IRON_PAL = [0x363b40, 0x43484f, 0x2c3035];

const timberPostPaint = paint('timber', 0x6a4d32, { plane: 'xy', plankW: 3, plankLen: 16, mortar: false, variance: 0.08 });

function buildTimberEndPost(g, x0, x1) {
  // Stone plinth foot grounding post at y=0..3
  for (let y = 0; y <= 3; y++) {
    for (let x = Math.max(0, x0 - 1); x <= Math.min(GW - 1, x1 + 1); x++) {
      for (let z = 6; z <= 17; z++) {
        g.set(x, y, z, FIELDSTONE_PAL[(x + y + z) % FIELDSTONE_PAL.length], 'stone');
      }
    }
  }
  // Heavy square oak end-post (y=4..25)
  for (let y = 4; y <= 25; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = 8; z <= 15; z++) {
        const isIronBand = (y === 8 || y === 19);
        if (isIronBand && (x === x0 || x === x1 || z === 8 || z === 15)) {
          g.set(x, y, z, IRON_PAL[(x + z) % IRON_PAL.length], 'iron');
        } else {
          g.set(x, y, z, timberPostPaint(x, y, z), 'timber');
        }
      }
    }
  }
  // Chamfered pyramidal timber cap (y=26..29)
  for (let dy = 0; dy <= 3; dy++) {
    const y = 26 + dy;
    const inset = dy;
    for (let x = x0 - 1 + inset; x <= x1 + 1 - inset; x++) {
      for (let z = 7 + inset; z <= 16 - inset; z++) {
        if (x < 0 || x >= GW || x > x1 + 1 || z < 0 || z >= GD) continue;
        const c = dy === 0 ? TIMBER_PAL[3] : TIMBER_PAL[dy % TIMBER_PAL.length];
        g.set(x, y, z, c, 'timber');
      }
    }
  }
}

function addGrassTuft(g, gx, gz, seed, withFlower) {
  const height = 2 + Math.floor(hash2(gx, gz, seed) * 3);
  const baseCol = GRASS_PAL[Math.floor(hash2(gx, gz, seed + 5) * GRASS_PAL.length)];
  // Anchor tuft root directly into ground y=0..1
  g.set(gx, 0, gz, SOIL_PAL[Math.abs(gx + gz) % SOIL_PAL.length], 'soil');
  for (let y = 1; y <= height; y++) {
    const col = y === height ? GRASS_PAL[1] : baseCol;
    g.set(gx, y, gz, col, 'foliage');
  }
  if (withFlower) {
    const fCol = WILDFLOWER_PAL[Math.floor(hash2(gx, gz, seed + 13) * WILDFLOWER_PAL.length)];
    g.set(gx, height + 1, gz, fCol, 'foliage');
  }
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(GW, GH, GD, voxelSizeMeters);

  // 1. Solid earthen verge & stone footing strip at y=0 (connects entire segment)
  for (let x = 0; x < GW; x++) {
    const edgeLo = 3 + Math.floor(hash2(x, 1, 71) * 2);
    const edgeHi = 20 - Math.floor(hash2(x, 2, 73) * 2);
    for (let z = edgeLo; z <= edgeHi; z++) {
      const isCore = z >= 6 && z <= 17;
      if (isCore) {
        g.set(x, 0, z, FIELDSTONE_PAL[(x * 3 + z) % FIELDSTONE_PAL.length], 'stone');
      } else {
        const mossEdge = hash2(x, z, 97) > 0.62;
        g.set(x, 0, z, mossEdge ? MOSS_PAL[(x + z) % MOSS_PAL.length] : SOIL_PAL[(x + z) % SOIL_PAL.length], mossEdge ? 'foliage' : 'soil');
      }
    }
  }

  // 2. Dry-laid irregular fieldstone wall core (x=6..85, y=1..17)
  // Slight batter: base z=6..17 narrows to z=8..15 at top
  const courseHeights = [1, 5, 9, 13, 16];
  for (let x = 6; x <= 85; x++) {
    for (let y = 1; y <= 17; y++) {
      const batter = Math.floor(y / 8);
      const zMin = 6 + batter;
      const zMax = 17 - batter;

      // Determine irregular boulder course index
      let cIdx = 0;
      for (let i = 0; i < courseHeights.length; i++) {
        if (y >= courseHeights[i]) cIdx = i;
      }
      const courseBottom = courseHeights[cIdx];
      const boulderW = 6 + Math.floor(hash2(cIdx, 3, 151) * 4);
      const shift = (cIdx & 1) * 4;
      const bx = Math.floor((x + shift) / boulderW);
      const localX = (x + shift) % boulderW;
      const isVertSeam = (localX === 0);
      const isHorizSeam = (y === courseBottom);
      const boulderColor = FIELDSTONE_PAL[Math.floor(hash2(bx, cIdx, 223) * FIELDSTONE_PAL.length)];

      for (let z = zMin; z <= zMax; z++) {
        const isFront = z === zMax;
        const isBack = z === zMin;
        if (isFront || isBack) {
          // Slight boulder protrusion for tactile dry-laid silhouette
          const protrude = !isVertSeam && !isHorizSeam && hash2(bx, cIdx, 311) > 0.45;
          if (isVertSeam || isHorizSeam) {
            const moss = hash3(x, y, z, 401) > 0.72;
            g.set(x, y, z, moss ? MOSS_PAL[Math.floor(hash3(x, y, z, 409) * MOSS_PAL.length)] : CREVICE_DARK, moss ? 'foliage' : 'stone');
          } else {
            g.set(x, y, z, boulderColor, 'stone');
            if (protrude) {
              const pz = isFront ? z + 1 : z - 1;
              if (pz >= 0 && pz < GD) {
                g.set(x, y, pz, boulderColor, 'stone');
              }
            }
          }
        } else {
          // Solid inner rubble core
          g.set(x, y, z, CREVICE_DARK, 'stone');
        }
      }
    }
  }

  // 3. Flat overhanging slate capstones along top of wall (x=6..85, y=18..20)
  for (let x = 6; x <= 85; x++) {
    const slabIdx = Math.floor((x - 6) / 6);
    const isSlabSeam = ((x - 6) % 6) === 0 && x > 6;
    const slateCol = SLATE_PAL[Math.floor(hash2(slabIdx, 7, 503) * SLATE_PAL.length)];
    const lift = hash2(slabIdx, 11, 521) > 0.72 ? 1 : 0;

    for (let z = 6; z <= 17; z++) {
      if (isSlabSeam) {
        const seamMoss = hash2(x, z, 541) > 0.48;
        g.set(x, 18, z, seamMoss ? MOSS_PAL[(x + z) % MOSS_PAL.length] : CREVICE_DARK, seamMoss ? 'foliage' : 'stone');
        if (seamMoss) g.set(x, 19, z, MOSS_PAL[(x + z + 1) % MOSS_PAL.length], 'foliage');
      } else {
        g.set(x, 18, z, slateCol, 'stone');
        if (z >= 7 && z <= 16) {
          g.set(x, 19 + (lift && z >= 8 && z <= 15 ? 1 : 0), z, slateCol, 'stone');
          if (lift && z >= 8 && z <= 15) {
            g.set(x, 19, z, slateCol, 'stone');
          }
        }
      }
    }

    // Subtle moss cushions along capstone edges
    if (!isSlabSeam && hash2(x, 19, 607) > 0.88) {
      const mz = hash2(x, 20, 613) > 0.5 ? 7 : 16;
      g.set(x, 20, mz, MOSS_PAL[Math.abs(x) % MOSS_PAL.length], 'foliage');
    }
  }

  // 4. Timber end-post abutments at x=1..6 and x=85..90
  buildTimberEndPost(g, 1, 6);
  buildTimberEndPost(g, 85, 90);

  // 5. Small grass & wildflower tufts rooted firmly at base verge (both +Z and -Z)
  const tuftCoords = [
    [9, 19, true], [12, 20, false], [19, 19, false], [26, 20, true],
    [34, 19, false], [41, 19, true], [48, 20, false], [57, 19, true],
    [66, 20, false], [74, 19, true], [81, 19, false],
    [14, 4, true], [23, 5, false], [37, 4, true], [52, 4, false],
    [62, 5, true], [77, 4, false], [83, 4, true],
  ];
  for (let i = 0; i < tuftCoords.length; i++) {
    const [tx, tz, withFlower] = tuftCoords[i];
    addGrassTuft(g, tx, tz, 700 + i * 17, withFlower);
  }

  // Extra scattered low mossy stones leaning at the base seam
  const baseRocks = [[16, 18], [30, 18], [45, 18], [60, 18], [71, 18], [28, 5], [50, 5], [69, 5]];
  for (let i = 0; i < baseRocks.length; i++) {
    const [rx, rz] = baseRocks[i];
    const rc = FIELDSTONE_PAL[i % FIELDSTONE_PAL.length];
    g.set(rx, 1, rz, rc, 'stone');
    g.set(rx + 1, 1, rz, rc, 'stone');
    g.set(rx, 2, rz + (rz > 12 ? -1 : 1), MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(id, g, ctx, {
    entryId: id,
    subGroup,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category: 'building',
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
