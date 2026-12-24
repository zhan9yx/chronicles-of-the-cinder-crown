import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_sloped_ramp_parapet_stone';
export const name = 'Sloped Cobble Ramp Stone Parapet';
export const nameZh = '坡道石栏与建筑基座衔接段';
export const subGroup = 'sloped_entry';
export const voxelSizeMeters = 0.0625;

const W = 68; // 4.25 m
const H = 40; // 2.50 m
const D = 38; // 2.375 m

const ASHLAR_LIGHT = [0x9f9b91, 0x969288, 0xa8a399, 0x8e8a80];
const ASHLAR_MID = [0x76736b, 0x6d6a62, 0x7e7b73, 0x65625a];
const STONE_DARK = [0x474641, 0x3e3d39, 0x504f49, 0x373632];
const COBBLE_COOL = [0x585d65, 0x626770, 0x4e525a, 0x6c717a];
const COBBLE_WARM = [0x6f665b, 0x786e62, 0x625a50];
const PLASTER_PAL = [0xb5ad9d, 0xaca494, 0xbcb4a4];
const MORTAR = 0x252421;
const IRON_PAL = [0x282c32, 0x343940, 0x40464e];
const BRASS_PAL = [0xb38c3e, 0xc9a04b, 0x997431];
const MOSS_PAL = [0x38522a, 0x466435, 0x2d4322, 0x52743e];
const SILT_PAL = [0x3a342c, 0x443d33];

function hash2(a, b, seed = 73) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 89) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Ramp surface rises smoothly from y=1 (+X low) to y=12 (-X high abutment)
function rampY(x) {
  if (x <= 10) return 12;
  if (x >= 65) return 1;
  const t = (x - 10) / 55;
  return Math.max(1, Math.round(12 - t * 11));
}

// Stepped parapet crest descending in 4 architectural bays along X
function parapetWallTopY(x) {
  if (x <= 22) return 26;
  if (x <= 35) return 22;
  if (x <= 48) return 18;
  return 14;
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(W, H, D, voxelSizeMeters);

  const wallAshlar = paint('ashlar', 0x7b776e, {
    plane: 'xy',
    blockW: 8,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });
  const sideAshlar = paint('ashlar', 0x726f66, {
    plane: 'zy',
    blockD: 7,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });
  const wallPlaster = paint('plaster', 0xb0a899, {
    plane: 'xy',
    variance: 0.07,
  });

  // 1. Solid grounded cobbled street bed at y = 0 across full footprint
  for (let z = 0; z < D; z++) {
    const row = Math.floor(z / 3);
    for (let x = 0; x < W; x++) {
      const sx = x + ((row & 1) * 2);
      const isJoint = (sx % 4 === 0) || (z % 3 === 0);
      if (isJoint) {
        const sh = hash2(x, z, 11);
        g.set(x, 0, z, sh < 0.22 ? SILT_PAL[0] : MORTAR, sh < 0.22 ? 'soil' : 'stone');
      } else {
        const pal = hash2(sx >> 2, row, 17) < 0.65 ? COBBLE_COOL : COBBLE_WARM;
        g.set(x, 0, z, pal[Math.floor(hash2(sx >> 2, row, 23) * pal.length)], 'stone');
      }
    }
  }
  // Outer edge curb stone strip along z = 36..37
  for (let x = 0; x < W; x++) {
    const j = x > 0 && x % 7 === 0;
    const col = j ? MORTAR : ASHLAR_MID[(x >> 2) % ASHLAR_MID.length];
    g.set(x, 1, 36, col, j ? 'stone' : 'ashlar');
    g.set(x, 1, 37, STONE_DARK[(x >> 2) % STONE_DARK.length], 'stone');
  }

  // 2. Vertical building-plinth abutment pier on LEFT (x=0..9, z=0..34, y=1..37)
  for (let y = 1; y <= 37; y++) {
    for (let x = 0; x <= 9; x++) {
      for (let z = 0; z <= 34; z++) {
        if (y === 18 || y === 19) {
          // Projecting water-table drip course around abutment pier
          const j = (x % 5 === 0) || (z % 6 === 0);
          g.set(x, y, z, j ? MORTAR : ASHLAR_LIGHT[1], 'ashlar');
        } else if (y <= 17) {
          // Heavy dressed ashlar plinth
          if (x === 9 || z === 34) {
            g.set(x, y, z, x === 9 ? sideAshlar(x, y, z) : wallAshlar(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, STONE_DARK[Math.floor(hash2((x === 0 ? z : x) >> 3, y >> 2, 47) * STONE_DARK.length)], 'stone');
          }
        } else if (y >= 35) {
          // Cornice cap
          const j = (x % 5 === 0) || (z % 6 === 0);
          g.set(x, y, z, j ? MORTAR : ASHLAR_LIGHT[2], 'ashlar');
        } else {
          // Warm plaster upper building stub
          g.set(x, y, z, wallPlaster(x, y, z), 'plaster');
        }
      }
    }
  }
  // Overhanging drip moulding on abutment pier at y=18..19 (x=10, z=0..34 and z=35, x=0..9)
  for (let z = 0; z <= 34; z++) {
    g.set(10, 18, z, z % 6 === 0 ? MORTAR : ASHLAR_MID[(z >> 2) % ASHLAR_MID.length], 'ashlar');
    g.set(10, 19, z, z % 6 === 0 ? MORTAR : ASHLAR_LIGHT[2], 'ashlar');
  }
  for (let x = 0; x <= 9; x++) {
    g.set(x, 18, 35, x % 5 === 0 ? MORTAR : ASHLAR_MID[(x >> 2) % ASHLAR_MID.length], 'ashlar');
    g.set(x, 19, 35, x % 5 === 0 ? MORTAR : ASHLAR_LIGHT[2], 'ashlar');
  }
  // Upper cornice lip on abutment pier (y=36..37)
  for (let x = 0; x <= 10; x++) {
    g.set(x, 37, 35, ASHLAR_LIGHT[0], 'ashlar');
  }
  for (let z = 0; z <= 35; z++) {
    g.set(10, 37, z, ASHLAR_LIGHT[0], 'ashlar');
  }

  // 3. Rear retaining plinth wall (x=10..67, z=0..8)
  for (let x = 10; x < W; x++) {
    const capY = Math.max(12, rampY(x) + 14);
    for (let y = 1; y <= capY; y++) {
      for (let z = 0; z <= 8; z++) {
        if (y === capY) {
          g.set(x, y, z, x % 6 === 0 ? MORTAR : ASHLAR_LIGHT[(x >> 2) % ASHLAR_LIGHT.length], 'ashlar');
        } else if (z === 8) {
          g.set(x, y, z, wallAshlar(x, y, z), 'ashlar');
        } else if (x === W - 1) {
          g.set(x, y, z, sideAshlar(x, y, z), 'ashlar');
        } else if (y <= 3) {
          g.set(x, y, z, STONE_DARK[Math.floor(hash2(x >> 3, y, 51) * STONE_DARK.length)], 'stone');
        } else {
          g.set(x, y, z, ASHLAR_MID[Math.floor(hash2(x >> 3, y >> 2, 57) * ASHLAR_MID.length)], 'stone');
        }
      }
    }
    // Slight coping lip overhang
    g.set(x, capY, 9, x % 6 === 0 ? MORTAR : ASHLAR_LIGHT[1], 'ashlar');
  }

  // 4. Sloped cobbled ramp (x=10..66, z=9..28) solidly filled down to y=0
  for (let x = 10; x <= 66; x++) {
    const topY = rampY(x);
    const isTractionRib = x === 18 || x === 28 || x === 38 || x === 48 || x === 58;
    for (let z = 9; z <= 28; z++) {
      const isCurbEdge = z <= 10 || z >= 27;
      for (let y = 1; y <= topY; y++) {
        if (y === topY) {
          if (isCurbEdge) {
            const j = x % 6 === 0;
            g.set(x, y, z, j ? MORTAR : ASHLAR_LIGHT[(x >> 2) % ASHLAR_LIGHT.length], 'ashlar');
          } else if (isTractionRib) {
            g.set(x, y, z, ASHLAR_MID[(z >> 2) % ASHLAR_MID.length], 'ashlar');
          } else {
            const row = Math.floor(z / 3);
            const sx = x + ((row & 1) * 2);
            const isJoint = (sx % 4 === 0) || (z % 3 === 0);
            if (isJoint) {
              g.set(x, y, z, MORTAR, 'stone');
            } else {
              const pal = hash2(sx >> 2, row, 41) < 0.62 ? COBBLE_COOL : COBBLE_WARM;
              g.set(x, y, z, pal[Math.floor(hash2(sx >> 2, row, 43) * pal.length)], 'stone');
            }
          }
        } else {
          g.set(x, y, z, STONE_DARK[Math.floor(hash2(x >> 2, y >> 1, 61) * STONE_DARK.length)], 'stone');
        }
      }
    }
  }

  // 5. Stepped dressed-stone parapet wall flanking ramp front (x=10..61, z=29..34)
  for (let x = 10; x <= 61; x++) {
    // Clean 1-voxel recessed vertical abutment shadow seam at x=10 where parapet meets pier
    const isAbutmentJoint = x === 10;
    const isBayDivider = x === 22 || x === 35 || x === 48;
    const wallTop = parapetWallTopY(x);

    for (let y = 1; y <= wallTop; y++) {
      const maxZ = y <= 3 ? 35 : 34;
      for (let z = 29; z <= maxZ; z++) {
        if (isAbutmentJoint && (z === 34 || z === 35) && y > 3) {
          // Crisp dark mortar shadow joint connecting to building plinth
          g.set(x, y, z, MORTAR, 'stone');
          continue;
        }
        if (y <= 3) {
          g.set(x, y, z, STONE_DARK[Math.floor(hash3(x >> 2, y, z, 53) * STONE_DARK.length)], 'stone');
        } else if (z === 34 || z === 29) {
          if (isBayDivider && y % 4 !== 0) {
            g.set(x, y, z, ASHLAR_LIGHT[0], 'ashlar');
          } else {
            g.set(x, y, z, wallAshlar(x, y, z), 'ashlar');
          }
        } else {
          g.set(x, y, z, ASHLAR_MID[(x + y + z) % ASHLAR_MID.length], 'stone');
        }
      }
    }

    // Projecting chamfered coping stones topping each stepped bay (overhang z=28..35)
    const j = x > 10 && x % 6 === 0;
    for (let z = 28; z <= 35; z++) {
      g.set(x, wallTop + 1, z, j ? MORTAR : ASHLAR_MID[(x >> 2) % ASHLAR_MID.length], 'ashlar');
      if (z >= 29 && z <= 34) {
        g.set(x, wallTop + 2, z, j ? MORTAR : ASHLAR_LIGHT[Math.floor(hash2(x >> 2, z, 67) * ASHLAR_LIGHT.length)], 'ashlar');
      }
      if (z >= 30 && z <= 33) {
        g.set(x, wallTop + 3, z, j ? MORTAR : ASHLAR_LIGHT[2], 'ashlar');
      }
    }
  }

  // Subtle iron tie-plates on outer parapet face (z=34..35)
  for (const [tx, ty] of [[16, 16], [29, 13], [42, 10]]) {
    for (let dy = -1; dy <= 1; dy++) {
      g.set(tx, ty + dy, 34, IRON_PAL[1], 'forged_metal');
      g.set(tx + dy, ty, 34, IRON_PAL[1], 'forged_metal');
    }
    g.set(tx, ty, 35, BRASS_PAL[1], 'brass');
  }

  // 6. Brass/iron bollard end-post terminating the foot of the ramp parapet (x=62..66, z=29..34)
  // Connected stone footing plinth bridging directly into parapet end at x=62
  for (let y = 1; y <= 4; y++) {
    for (let x = 62; x <= 66; x++) {
      for (let z = 29; z <= 34; z++) {
        if (y === 4 && (x === 66 && (z === 29 || z === 34))) continue;
        g.set(x, y, z, y === 4 ? ASHLAR_LIGHT[1] : (y === 1 ? STONE_DARK[0] : ASHLAR_MID[(x + z) % ASHLAR_MID.length]), 'ashlar');
      }
    }
  }
  // Forged iron guard tie-bar linking bollard footing to parapet end wall
  for (let y = 5; y <= 8; y++) {
    g.set(62, y, 31, IRON_PAL[1], 'forged_metal');
    g.set(62, y, 32, IRON_PAL[1], 'forged_metal');
  }
  // Tapered forged-iron bollard shaft centered at (x=64, z=31.5)
  for (let y = 5; y <= 18; y++) {
    const thick = y <= 10 || y === 13 || y === 14;
    for (let x = 63; x <= 65; x++) {
      for (let z = 30; z <= 33; z++) {
        const dx = Math.abs(x - 64);
        const dz = z === 31 || z === 32 ? 0 : 1;
        if (dx + dz <= (thick ? 2 : 1)) {
          if (y === 12 || y === 13) {
            g.set(x, y, z, BRASS_PAL[(x + z) % BRASS_PAL.length], 'brass');
          } else {
            g.set(x, y, z, IRON_PAL[(x + y + z) % IRON_PAL.length], 'forged_metal');
          }
        }
      }
    }
  }
  // Burnished brass domed finial cap (y=19..21)
  for (let x = 63; x <= 65; x++) {
    for (let z = 31; z <= 32; z++) {
      g.set(x, 19, z, BRASS_PAL[1], 'brass');
    }
  }
  g.set(64, 20, 31, BRASS_PAL[1], 'brass');
  g.set(64, 20, 32, BRASS_PAL[1], 'brass');
  g.set(64, 21, 31, BRASS_PAL[0], 'brass');

  // 7. Grounded crevice moss cushions along plinth abutment, parapet toe & curb joints
  const mossSpots = [
    [2, 1, 35], [3, 1, 35], [8, 1, 35], [10, 1, 35], [11, 1, 35],
    [19, 1, 35], [20, 1, 35], [26, 1, 35], [33, 1, 35], [34, 1, 35],
    [40, 1, 35], [47, 1, 35], [54, 1, 35], [55, 1, 35], [60, 1, 35],
    [10, 2, 35], [22, 2, 35], [35, 2, 35], [48, 2, 35],
    [12, 13, 28], [20, 11, 28], [32, 8, 28], [46, 5, 28],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(id, g, ctx, {
    entryId: id,
    name,
    nameZh,
    subGroup,
    category: 'building',
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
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
  build,
});

export default entry;
