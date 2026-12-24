import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_cellar_bulkhead_oak_doors';
export const entryId = id;
export const nameZh = '外凸斜开橡木地窖双扇门';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  nameEn: 'Cellar Bulkhead Oak Double Doors',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'commercial', 'inner_city']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.7, 1.3, 1.6]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 34;
const H = 26;
const D = 32;

const STONE_LIGHT = [0x767570, 0x7e7d77, 0x86847d, 0x6e6d68];
const STONE_MID = [0x595853, 0x61605a, 0x676660, 0x52514c];
const STONE_DARK = [0x3b3b37, 0x42423d, 0x494944];
const MORTAR = 0x262623;
const OAK_LIGHT = [0x7d5837, 0x87603c, 0x745032];
const OAK_MID = [0x614228, 0x6a492c, 0x583b23];
const OAK_DARK = [0x402a18, 0x49311d, 0x362314];
const IRON_PAL = [0x26292e, 0x2f3339, 0x393e46, 0x434850];
const RUST_PAL = [0x5c3724, 0x6b412a];
const BRASS_PAL = [0xa88642, 0xbf994c];
const SILT_PAL = [0x363029, 0x403830, 0x2c2721];
const MOSS_PAL = [0x3a522d, 0x466136, 0x2f4324];

function hash2(a, b, seed = 19) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function slopeYAtZ(z) {
  // Slopes linearly from y=21 at z=4 down to y=4 at z=27
  const t = Math.max(0, Math.min(1, (z - 4) / 23));
  return Math.round(21 - t * 17);
}

export function build(itemId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarWall = paint('ashlar', 0x61605a, {
    plane: 'xy',
    blockW: 7,
    courseH: 4,
    mortar: true,
    variance: 0.09,
  });

  // 1. Solid grounded stone/cobble threshold apron at y=0 (flush back at z=0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const row = Math.floor(z / 4);
      const sx = x + ((row & 1) * 2);
      const bx = Math.floor(sx / 4);
      const bz = Math.floor(z / 4);
      const isJoint = z >= 4 && ((sx % 4 === 0) || (z % 4 === 0));
      if (isJoint) {
        const m = hash2(x, z, 23);
        if (m < 0.2 && (z >= 26 || x <= 5 || x >= 28)) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 29) * MOSS_PAL.length)], 'foliage');
        } else {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 31) * SILT_PAL.length)], 'soil');
        }
      } else {
        const pool = z >= 27 ? STONE_MID : STONE_DARK;
        g.set(x, 0, z, pool[Math.floor(hash2(bx, bz, 37) * pool.length)], z >= 27 ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Front threshold stone step slab (z=27..30, x=4..29, y=1)
  for (let z = 27; z <= 30; z++) {
    for (let x = 4; x <= 29; x++) {
      const bx = Math.floor(x / 6);
      const joint = (x % 6 === 0) && x > 4 && x < 29;
      if (joint) {
        g.set(x, 1, z, hash2(x, z, 41) < 0.35 ? MOSS_PAL[0] : MORTAR, hash2(x, z, 41) < 0.35 ? 'foliage' : 'stone');
      } else {
        const tone = z === 30 ? STONE_LIGHT[Math.floor(hash2(bx, z, 43) * STONE_LIGHT.length)] : STONE_MID[Math.floor(hash2(bx, z, 47) * STONE_MID.length)];
        g.set(x, 1, z, tone, 'ashlar');
      }
    }
  }

  // 3. Flush rear foundation header & backing wall at z=0..3
  for (let z = 0; z <= 3; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 1; y < H; y++) {
        // Outer plinth extends full width up to y=24; top cap bevel at y=25
        if (y === 25 && (x === 0 || x === W - 1 || z === 3)) continue;
        // Solid masonry shell across full rear face (z=0..3)
        let col = ashlarWall(x, y, z);
        if (y <= 3) {
          col = STONE_DARK[Math.floor(hash2(x >> 2, y, 53) * STONE_DARK.length)];
        } else if (y >= 23) {
          // Dressed water-table stone lintel cap
          const j = (x % 8 === 0) && x > 0 && x < W - 1;
          col = j ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 3, y, 59) * STONE_LIGHT.length)];
        }
        g.set(x, y, z, col, y <= 3 ? 'stone' : 'ashlar');
      }
    }
  }
  // Projecting lintel drip edge at z=4, y=22..24
  for (let x = 2; x <= W - 3; x++) {
    for (let y = 22; y <= 24; y++) {
      if (y === 24 && (x === 2 || x === W - 3)) continue;
      const j = (x % 7 === 0) && x > 2 && x < W - 3;
      const col = j ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 2, y, 61) * STONE_LIGHT.length)];
      g.set(x, y, 4, col, 'ashlar');
    }
  }

  // 4. Stepped masonry cheek walls on left (x=3..6) and right (x=27..30) sloping forward
  for (let z = 4; z <= 27; z++) {
    const sy = slopeYAtZ(z);
    for (const side of [[3, 6], [27, 30]]) {
      for (let x = side[0]; x <= side[1]; x++) {
        for (let y = 1; y <= sy; y++) {
          const isOuter = x === side[0] || x === side[1];
          const course = Math.floor(y / 4);
          const sz = z + ((course & 1) * 3);
          const isMortar = (y % 4 === 0) || (sz % 6 === 0);
          let col;
          if (y === sy) {
            // Chamfered coping stone cap
            col = isOuter ? STONE_MID[1] : STONE_LIGHT[Math.floor(hash2(x, z >> 2, 67) * STONE_LIGHT.length)];
          } else if (isMortar) {
            col = MORTAR;
          } else if (y <= 2) {
            col = STONE_DARK[Math.floor(hash2(x >> 1, z >> 2, 71) * STONE_DARK.length)];
          } else {
            col = STONE_MID[Math.floor(hash2(x >> 1, sz >> 2, 73) * STONE_MID.length)];
          }
          g.set(x, y, z, col, isMortar ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Front masonry curb sill beneath door bottom (z=26..27, x=6..27, y=1..4)
  for (let z = 26; z <= 27; z++) {
    for (let x = 6; x <= 27; x++) {
      for (let y = 1; y <= 3; y++) {
        const j = (x % 6 === 0);
        const col = j ? MORTAR : (y === 3 ? STONE_LIGHT[0] : STONE_MID[1]);
        g.set(x, y, z, col, j ? 'stone' : 'ashlar');
      }
    }
  }

  // Solid interior dry backing floor under the doors (keeps watertight grounded volume, zero floating)
  for (let z = 4; z <= 25; z++) {
    const sy = slopeYAtZ(z);
    for (let x = 7; x <= 26; x++) {
      const darkTop = Math.max(1, sy - 2);
      for (let y = 1; y <= darkTop; y++) {
        const col = y >= darkTop - 1 ? OAK_DARK[0] : STONE_DARK[(x + z) % STONE_DARK.length];
        g.set(x, y, z, col, y >= darkTop - 1 ? 'timber' : 'stone');
      }
    }
  }

  // 5. Twin sloped oak bulkhead doors spanning x=7..26, z=4..26
  for (let z = 4; z <= 26; z++) {
    const sy = slopeYAtZ(z);
    for (let x = 7; x <= 26; x++) {
      const isLeft = x <= 16;
      const localX = isLeft ? (x - 7) : (x - 17);
      const isOuterFrame = localX === 0 || localX === 9;
      const isCenterBatten = x === 16 || x === 17;
      const isCrossRail = z === 5 || z === 6 || z === 14 || z === 15 || z === 24 || z === 25;
      // Right door sits 1 voxel proud on the overlapping rain batten seam
      const plankIdx = Math.floor(localX / 2);
      const isPlankSeam = !isOuterFrame && (localX % 2 === 0);

      // Door thickness: 2 voxels resting on the sloped interior
      for (let dy = -1; dy <= 0; dy++) {
        const y = sy + dy;
        if (y < 2) continue;
        let col;
        if (isOuterFrame || isCrossRail) {
          col = dy === 0 ? OAK_MID[Math.floor(hash2(x, z >> 2, 79) * OAK_MID.length)] : OAK_DARK[1];
        } else if (isPlankSeam) {
          col = OAK_DARK[0];
        } else {
          const grain = hash2(plankIdx, z >> 3, isLeft ? 83 : 89);
          const pal = grain > 0.55 ? OAK_LIGHT : OAK_MID;
          col = pal[Math.floor(hash2(plankIdx, (z + y) >> 2, 97) * pal.length)];
        }
        g.set(x, y, z, col, 'timber');
      }

      // Top raised oak astragal rain-batten strip down the center meeting joint
      if (isCenterBatten && z >= 4 && z <= 26) {
        const col = x === 16 ? OAK_LIGHT[1] : OAK_DARK[1];
        g.set(x, sy + 1, z, col, 'timber');
      }
      // Subtle raised end-cleats on top face of door frame
      if ((z === 6 || z === 24) && x >= 7 && x <= 26) {
        const col = (x === 16 || x === 17) ? OAK_DARK[0] : OAK_MID[1];
        g.set(x, sy + 1, z, col, 'timber');
      }
    }
  }

  // 6. Heavy wrought-iron strap hinges (3 per door) + knuckles + brass rivets
  const hingeZs = [7, 15, 22];
  for (const hz of hingeZs) {
    const sy = slopeYAtZ(hz);
    // Left strap hinge (wrapping cheek wall x=6 to x=12)
    for (let x = 5; x <= 12; x++) {
      const col = hash2(x, hz, 101) < 0.18 ? RUST_PAL[0] : IRON_PAL[(x + hz) % IRON_PAL.length];
      g.set(x, sy + 1, hz, col, 'forged_metal');
    }
    g.set(6, sy + 1, hz, IRON_PAL[3], 'iron');
    g.set(8, sy + 1, hz, BRASS_PAL[0], 'brass');
    g.set(11, sy + 1, hz, BRASS_PAL[1], 'brass');

    // Right strap hinge (wrapping cheek wall x=28 to x=21)
    for (let x = 21; x <= 28; x++) {
      const col = hash2(x, hz, 107) < 0.18 ? RUST_PAL[1] : IRON_PAL[(x + hz) % IRON_PAL.length];
      g.set(x, sy + 1, hz, col, 'forged_metal');
    }
    g.set(27, sy + 1, hz, IRON_PAL[3], 'iron');
    g.set(25, sy + 1, hz, BRASS_PAL[0], 'brass');
    g.set(22, sy + 1, hz, BRASS_PAL[1], 'brass');
  }

  // 7. Central forged-iron hasp latch, padlock staple & dual pull rings
  const latchZ = 18;
  const ly = slopeYAtZ(latchZ);
  for (let x = 14; x <= 19; x++) {
    g.set(x, ly + 1, latchZ, IRON_PAL[x % 3], 'forged_metal');
  }
  g.set(16, ly + 2, latchZ, IRON_PAL[2], 'iron');
  g.set(17, ly + 2, latchZ, BRASS_PAL[1], 'brass');
  // Pull handles flanking the center batten (anchored to slopeYAtZ(20), not latchZ=18)
  const handleZ = 20;
  const hy = slopeYAtZ(handleZ);
  g.set(13, hy + 1, handleZ, IRON_PAL[1], 'forged_metal');
  g.set(13, hy + 2, handleZ, IRON_PAL[3], 'iron');
  g.set(20, hy + 1, handleZ, IRON_PAL[1], 'forged_metal');
  g.set(20, hy + 2, handleZ, IRON_PAL[3], 'iron');

  // 8. Corner stone plinth guards and crevice moss along the ground seam
  for (let z = 4; z <= 8; z++) {
    for (let y = 1; y <= 2; y++) {
      g.set(2, y, z, STONE_DARK[y % STONE_DARK.length], 'stone');
      g.set(31, y, z, STONE_DARK[(y + 1) % STONE_DARK.length], 'stone');
    }
  }
  const mossSpots = [
    [2, 1, 9], [2, 1, 16], [2, 1, 23], [3, 1, 28],
    [31, 1, 11], [31, 1, 19], [30, 1, 28], [5, 1, 31],
    [11, 1, 31], [23, 1, 31], [28, 1, 31], [1, 1, 4], [32, 1, 4],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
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
