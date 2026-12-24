import { grid, finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_apothecary_herb_planter_trough';
export const entryId = id;
export const nameZh = '药铺木槽草药种植箱';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

const W = 48;
const H = 26;
const D = 18;

export const spec = Object.freeze({
  id,
  nameZh,
  subGroup,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  voxelSizeMeters,
  footprintM: Object.freeze([W * voxelSizeMeters, H * voxelSizeMeters, D * voxelSizeMeters]),
  dimensionsVoxels: Object.freeze([W, H, D]),
  worldRole: 'storefront_prop',
  zones: Object.freeze(['market', 'inner_city', 'plaza']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

function hash3(x, y, z, seed = 101) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const STONE_PLINTH = [0x6e675c, 0x625b51, 0x7a7266, 0x565047];
const MORTAR = 0x4a443b;
const TIMBER_POST = [0x4c3523, 0x593f2a, 0x3f2b1c, 0x654932];
const TIMBER_END = [0x7a5b3e, 0x6c4f35, 0x8a6949];
const IRON_BAND = [0x2d3035, 0x383c42, 0x24262b];
const BRASS_RIVET = [0xc29a48, 0xd4ac56, 0xa37f38];
const SOIL_PALETTE = [0x261c14, 0x312319, 0x3c2b1e, 0x473424, 0x2c2017];
const PEBBLE = [0x7d766b, 0x6a645a, 0x8d8578];
const MOSS = [0x3b5728, 0x4a6b33, 0x2f4620];

// Herbs palettes
const LEAF_DARK = [0x244020, 0x2d4e27, 0x1e361b];
const LEAF_MID = [0x3a6430, 0x467538, 0x50823f];
const LEAF_SAGE = [0x5d7d57, 0x6b8c64, 0x4e6c49];
const LAVENDER = [0x6d5499, 0x7f65ad, 0x9479c2, 0xa990d4];
const ROSEMARY_BUD = [0x9fb5d6, 0xb4c7e3, 0x87a0c4];
const MARIGOLD_PETAL = [0xd96b1f, 0xeb8626, 0xf5a836, 0xfcc34c];
const CERAMIC_GLAZE = [0xc7cfc4, 0xd8dfd5, 0xaeb9aa, 0x8f9d8c];
const PARCHMENT = [0xdccfb4, 0xcebFA0];

const plankXY = paint('timber', 0x6b4b31, { plane: 'xy', plankW: 3, plankLen: 22, mortar: true, variance: 0.09 });
const plankZY = paint('timber', 0x63452c, { plane: 'zy', plankW: 3, plankLen: 14, mortar: true, variance: 0.09 });
const plankXZ = paint('timber', 0x755336, { plane: 'xz', plankW: 3, plankLen: 18, mortar: true, variance: 0.08 });
const stoneXY = paint('ashlar', 0x746c60, { plane: 'xy', courseH: 2, blockW: 8, mortar: true, variance: 0.08 });

export function build(assetId = id, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // Helper to place solid grounded stone curb & plinth at y = 0..1 flush at z = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 0; y <= 1; y++) {
        const h = hash3(x, y, z, 11);
        let c = y === 0 ? STONE_PLINTH[Math.floor(h * STONE_PLINTH.length)] : stoneXY(x, y, z);
        if (y === 0 && (x === 0 || x === W - 1 || z === D - 1) && h < 0.24) {
          c = MOSS[Math.floor(hash3(x, y, z, 17) * MOSS.length)];
        }
        if (y === 1 && (x % 8 === 0 || z % 6 === 0) && h < 0.35) {
          c = MORTAR;
        }
        g.set(x, y, z, c, y === 0 ? 'stone' : 'ashlar');
      }
    }
  }

  // Tier definitions:
  // Back tier (against facade z=0): x=1..46, z=0..8, y=2..13 (soil top at y=12)
  // Front tier: x=1..46, z=8..16, y=2..8 (soil top at y=7)
  // Corner posts + center divider posts
  const isPost = (x, z) => {
    const px = (x >= 1 && x <= 3) || (x >= 23 && x <= 24) || (x >= 44 && x <= 46);
    const pzBack = z >= 0 && z <= 1;
    const pzMid = z >= 7 && z <= 9;
    const pzFront = z >= 15 && z <= 16;
    return px && (pzBack || pzMid || pzFront);
  };

  // Build Back Tier walls & solid soil cavity (z = 0..8, y = 2..13)
  for (let z = 0; z <= 8; z++) {
    for (let x = 1; x <= 46; x++) {
      const onBack = z === 0;
      const onFront = z === 8;
      const onLeft = x === 1;
      const onRight = x === 46;
      const onWall = onBack || onFront || onLeft || onRight;
      const onDivider = x === 23 || x === 24;

      if (onWall || onDivider) {
        for (let y = 2; y <= 13; y++) {
          const post = isPost(x, z);
          let c;
          let mat = 'timber';
          if (post) {
            c = TIMBER_POST[Math.floor(hash3(x, y, z, 23) * TIMBER_POST.length)];
            if (y === 13) {
              c = TIMBER_END[Math.floor(hash3(x, y, z, 29) * TIMBER_END.length)];
              mat = 'endgrain';
            }
          } else if (y === 13) {
            c = plankXZ(x, y, z);
          } else if (onLeft || onRight) {
            c = plankZY(x, y, z);
          } else {
            c = plankXY(x, y, z);
          }
          // Forged iron corner straps at y=4, y=11
          if ((y === 4 || y === 11) && (x <= 4 || x >= 43) && (onLeft || onRight || onFront)) {
            c = IRON_BAND[Math.floor(hash3(x, y, z, 37) * IRON_BAND.length)];
            mat = 'forged_metal';
            if ((x === 2 || x === 45) && (onFront || onLeft || onRight)) {
              c = BRASS_RIVET[0];
              mat = 'brass';
            }
          }
          g.set(x, y, z, c, mat);
        }
      } else {
        // Solid soil fill y = 2..12
        for (let y = 2; y <= 12; y++) {
          const h = hash3(x, y, z, 43);
          const sc = SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)];
          g.set(x, y, z, sc, 'soil');
        }
        if (hash3(x, 13, z, 47) < 0.08) {
          g.set(x, 13, z, PEBBLE[Math.floor(hash3(x, 13, z, 53) * PEBBLE.length)], 'stone');
        }
      }
    }
  }

  // Overhanging front coping lip on back tier (z = 9, y = 13)
  for (let x = 1; x <= 46; x++) {
    g.set(x, 13, 9, plankXZ(x, 13, 9), 'timber');
  }

  // Build Front Tier walls & solid soil cavity (z = 9..16, y = 2..8)
  for (let z = 9; z <= 16; z++) {
    for (let x = 1; x <= 46; x++) {
      const onFront = z === 16;
      const onLeft = x === 1;
      const onRight = x === 46;
      const onWall = onFront || onLeft || onRight;
      const onDivider = x === 23 || x === 24;

      if (onWall || onDivider) {
        for (let y = 2; y <= 8; y++) {
          const post = isPost(x, z);
          let c;
          let mat = 'timber';
          if (post) {
            c = TIMBER_POST[Math.floor(hash3(x, y, z, 61) * TIMBER_POST.length)];
            if (y === 8) {
              c = TIMBER_END[Math.floor(hash3(x, y, z, 67) * TIMBER_END.length)];
              mat = 'endgrain';
            }
          } else if (y === 8) {
            c = plankXZ(x, y, z);
          } else if (onLeft || onRight) {
            c = plankZY(x, y, z);
          } else {
            c = plankXY(x, y, z);
          }
          // Forged iron corner straps at y=3, y=6
          if ((y === 3 || y === 6) && (x <= 4 || x >= 43) && (onLeft || onRight || onFront)) {
            c = IRON_BAND[Math.floor(hash3(x, y, z, 71) * IRON_BAND.length)];
            mat = 'forged_metal';
            if (x === 2 || x === 45) {
              c = BRASS_RIVET[1];
              mat = 'brass';
            }
          }
          g.set(x, y, z, c, mat);
        }
      } else {
        // Solid soil fill y = 2..7
        for (let y = 2; y <= 7; y++) {
          const h = hash3(x, y, z, 73);
          g.set(x, y, z, SOIL_PALETTE[Math.floor(h * SOIL_PALETTE.length)], 'soil');
        }
        if (hash3(x, 8, z, 79) < 0.08) {
          g.set(x, 8, z, PEBBLE[Math.floor(hash3(x, 8, z, 83) * PEBBLE.length)], 'stone');
        }
      }
    }
  }

  // Front overhang lip (z = 17, y = 8)
  for (let x = 1; x <= 46; x++) {
    const isIronLip = (x <= 3 || x >= 44);
    g.set(x, 8, 17, isIronLip ? IRON_BAND[0] : plankXZ(x, 8, 17), isIronLip ? 'forged_metal' : 'timber');
  }

  // Wooden apothecary herb placard nailed onto front plank face (x=10..18, y=4..6, z=17)
  for (let x = 10; x <= 18; x++) {
    for (let y = 4; y <= 6; y++) {
      const border = x === 10 || x === 18 || y === 4 || y === 6;
      if (border) {
        g.set(x, y, 17, BRASS_RIVET[2], 'brass');
      } else {
        const text = (x === 12 || x === 14 || x === 16) && y === 5;
        g.set(x, y, 17, text ? 0x3b2c20 : PARCHMENT[x % 2], 'plaster');
      }
    }
  }

  // 1. Back-Left: Lavender spikes (x = 4..21, z = 2..6, rooted at y = 13)
  const lavStems = [
    [6, 3, 11], [9, 5, 10], [11, 2, 12], [14, 4, 11],
    [16, 6, 9], [18, 3, 12], [20, 5, 10], [7, 6, 8], [13, 6, 9],
  ];
  for (const [sx, sz, sh] of lavStems) {
    // Grounded leaf clump at y=13..15
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const lx = sx + dx;
        const lz = sz + dz;
        if (lx < 2 || lx > 22 || lz < 1 || lz > 7) continue;
        const hL = hash3(lx, 13, lz, 107);
        if (Math.abs(dx) + Math.abs(dz) <= 1 || hL > 0.35) {
          g.set(lx, 13, lz, LEAF_SAGE[Math.floor(hL * LEAF_SAGE.length)], 'foliage');
          if (hL > 0.45) g.set(lx, 14, lz, LEAF_MID[Math.floor(hL * LEAF_MID.length)], 'foliage');
        }
      }
    }
    // Tall woody green stem rising into tapered lavender flower spike
    for (let dy = 0; dy < sh; dy++) {
      const y = 13 + dy;
      if (y >= H) break;
      if (dy < 4) {
        g.set(sx, y, sz, LEAF_DARK[dy % LEAF_DARK.length], 'foliage');
      } else {
        const topRatio = (dy - 4) / Math.max(1, sh - 4);
        const lIdx = Math.min(LAVENDER.length - 1, Math.floor(topRatio * LAVENDER.length));
        g.set(sx, y, sz, LAVENDER[lIdx], 'foliage');
        if (dy < sh - 2) {
          const ox = (dy % 2 === 0 ? 1 : -1);
          const oz = (dy % 3 === 0 ? 1 : -1);
          if (sx + ox >= 2 && sx + ox <= 22) g.set(sx + ox, y, sz, LAVENDER[Math.max(0, lIdx - 1)], 'foliage');
          if (sz + oz >= 1 && sz + oz <= 7 && dy % 2 === 1) g.set(sx, y, sz + oz, LAVENDER[lIdx], 'foliage');
        }
      }
    }
  }

  // 2. Back-Right: Bushy rosemary mound (x = 26..43, z = 2..6, rooted at y = 13)
  for (let z = 1; z <= 7; z++) {
    for (let x = 25; x <= 43; x++) {
      const nx = (x - 34) / 9;
      const nz = (z - 4) / 3.4;
      const dist = Math.hypot(nx, nz);
      if (dist > 1.05) continue;
      const maxY = Math.round(13 + (1 - dist * dist * 0.72) * 8 + (hash3(x, 0, z, 131) - 0.5) * 3);
      for (let y = 13; y <= Math.min(22, maxY); y++) {
        const hR = hash3(x, y, z, 139);
        if (y === maxY && hR > 0.88) {
          g.set(x, y, z, ROSEMARY_BUD[Math.floor(hR * 10) % ROSEMARY_BUD.length], 'foliage');
        } else if (y === 13 && dist < 0.4) {
          g.set(x, y, z, TIMBER_POST[0], 'timber');
        } else if (y >= maxY - 2) {
          g.set(x, y, z, LEAF_SAGE[Math.floor(hR * LEAF_SAGE.length)], 'foliage');
        } else {
          g.set(x, y, z, (hR > 0.45 ? LEAF_MID : LEAF_DARK)[Math.floor(hR * 2) % 3], 'foliage');
        }
      }
    }
  }

  // 3. Front-Left: Vibrant marigold clumps (x = 4..21, z = 10..15, rooted at y = 8)
  const marigoldCenters = [[7, 12], [12, 13], [17, 12], [9, 14], [15, 14]];
  for (const [cx, cz] of marigoldCenters) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const x = cx + dx;
        const z = cz + dz;
        if (x < 2 || x > 22 || z < 10 || z > 15) continue;
        const d = Math.hypot(dx, dz);
        if (d > 2.2) continue;
        const hM = hash3(x, 8, z, 151);
        g.set(x, 8, z, LEAF_DARK[Math.floor(hM * LEAF_DARK.length)], 'foliage');
        if (d <= 1.6) {
          g.set(x, 9, z, LEAF_MID[Math.floor(hM * LEAF_MID.length)], 'foliage');
          g.set(x, 10, z, LEAF_MID[(Math.floor(hM * 5)) % LEAF_MID.length], 'foliage');
        }
        if (d <= 1.15) {
          const pc = MARIGOLD_PETAL[Math.floor(hash3(x, 11, z, 157) * MARIGOLD_PETAL.length)];
          g.set(x, 11, z, pc, 'foliage');
          if (d <= 0.5) g.set(x, 12, z, MARIGOLD_PETAL[3], 'foliage');
        }
      }
    }
  }

  // 4. Front-Right: Trailing thyme / broadleaf sage draping over lip (x = 26..37, z = 10..17, y = 6..11)
  for (let z = 10; z <= 15; z++) {
    for (let x = 26; x <= 37; x++) {
      const dist = Math.hypot((x - 31.5) / 5.8, (z - 12.5) / 3.0);
      if (dist > 1.05) continue;
      const topY = Math.round(8 + (1 - dist * 0.65) * 3.4);
      for (let y = 8; y <= topY; y++) {
        const hT = hash3(x, y, z, 167);
        g.set(x, y, z, (hT > 0.5 ? LEAF_SAGE : LEAF_MID)[Math.floor(hT * 3) % 3], 'foliage');
      }
    }
  }
  // Cascading vines over the front lip at z = 17
  const drapeXs = [27, 29, 31, 34, 36];
  for (const dx of drapeXs) {
    g.set(dx, 9, 16, LEAF_SAGE[0], 'foliage');
    g.set(dx, 9, 17, LEAF_MID[1], 'foliage');
    const len = 2 + (dx % 3);
    for (let dy = 0; dy < len; dy++) {
      g.set(dx, 8 - dy, 17, dy % 2 === 0 ? LEAF_MID[0] : LEAF_DARK[1], 'foliage');
    }
  }

  // 5. Timber shelf cap & Ceramic mortar/pestle pot on front-right corner (x = 38..45, z = 10..15, y = 8..13)
  for (let z = 10; z <= 15; z++) {
    for (let x = 38; x <= 45; x++) {
      g.set(x, 8, z, plankXZ(x, 8, z), 'timber');
    }
  }
  // Glazed ceramic mortar bowl (center x=41.5, z=12.5, y=9..12)
  for (let y = 9; y <= 12; y++) {
    const r = y === 9 ? 1.8 : y === 10 ? 2.4 : 2.7;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx + 0.5, dz + 0.5);
        if (d > r) continue;
        const x = 41 + dx;
        const z = 12 + dz;
        const isRim = y >= 11 && d < r - 0.9;
        if (isRim) {
          if (y === 10 || y === 11) {
            g.set(x, 10, z, LEAF_DARK[0], 'foliage');
          }
          continue;
        }
        const hC = hash3(x, y, z, 191);
        g.set(x, y, z, CERAMIC_GLAZE[Math.floor(hC * CERAMIC_GLAZE.length)], 'glaze');
      }
    }
  }
  // Stone pestle angled inside mortar (solidly resting at y=10..14)
  g.set(41, 10, 12, STONE_PLINTH[2], 'stone');
  g.set(42, 11, 12, STONE_PLINTH[1], 'stone');
  g.set(42, 12, 12, STONE_PLINTH[0], 'stone');
  g.set(43, 13, 12, STONE_PLINTH[2], 'stone');
  g.set(43, 14, 12, STONE_PLINTH[0], 'stone');

  // Small forged iron hand trowel resting flat on front-left coping lip (x=2..7, y=9, z=16..17)
  g.set(2, 9, 16, TIMBER_POST[1], 'timber');
  g.set(3, 9, 16, TIMBER_POST[0], 'timber');
  g.set(4, 9, 16, IRON_BAND[1], 'forged_metal');
  g.set(5, 9, 16, IRON_BAND[0], 'forged_metal');
  g.set(6, 9, 16, IRON_BAND[1], 'forged_metal');
  g.set(5, 9, 17, IRON_BAND[2], 'forged_metal');

  return finish(assetId, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(id, ctx);
}

export default build;
