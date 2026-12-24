import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_sloped_retaining_wall_stepped';
export const name = 'Stepped Fieldstone Retaining Wall';
export const nameZh = '阶梯式坡地片石挡土连墙';
export const subGroup = 'sloped_entry';
export const voxelSizeMeters = 0.0625;

const W = 72; // 4.50 m
const H = 44; // 2.75 m
const D = 28; // 1.75 m

const ASHLAR_LIGHT = [0x9c988e, 0x938f86, 0xa5a096, 0x8a867d];
const ASHLAR_MID = [0x76736a, 0x6d6a62, 0x7e7b72, 0x646159];
const FIELD_COOL = [0x585c63, 0x62676f, 0x4e5259, 0x6b7078];
const FIELD_WARM = [0x6e665b, 0x776e62, 0x625a50, 0x80766a];
const STONE_DARK = [0x45443f, 0x3d3c38, 0x4e4d47, 0x363531];
const MORTAR = 0x252421;
const IRON_PAL = [0x292d33, 0x343940, 0x3f454d];
const BRASS_PAL = [0xab863b, 0xc49c48];
const MOSS_DARK = [0x2e4523, 0x38532a, 0x426132];
const MOSS_BRIGHT = [0x4f713a, 0x5d8244];
const SILT_PAL = [0x38322a, 0x423b32, 0x2d2821];

function hash2(a, b, seed = 53) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 61) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function bayCrestY(x) {
  if (x <= 23) return 38;
  if (x <= 47) return 29;
  return 20;
}

function isPierColumn(x) {
  return x <= 2 || (x >= 22 && x <= 25) || (x >= 46 && x <= 49) || x >= 69;
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(W, H, D, voxelSizeMeters);

  const upperAshlar = paint('ashlar', 0x7c786e, {
    plane: 'xy',
    blockW: 8,
    courseH: 4,
    mortar: true,
    variance: 0.09,
  });

  // 1. Solid grounded base, cobble verge, dry drainage gutter & outer curb (y = 0)
  for (let z = 0; z < D; z++) {
    const row = Math.floor(z / 3);
    for (let x = 0; x < W; x++) {
      if (z >= 20 && z <= 23) {
        // Dry runoff gutter with silt and grit (strictly dry, zero water)
        const sh = hash2(x, z, 13);
        g.set(x, 0, z, sh < 0.65 ? SILT_PAL[Math.floor(sh * 5) % SILT_PAL.length] : STONE_DARK[0], sh < 0.65 ? 'soil' : 'stone');
      } else {
        const sx = x + ((row & 1) * 2);
        const isJoint = (sx % 4 === 0) || (z % 3 === 0);
        if (isJoint) {
          g.set(x, 0, z, hash2(x, z, 19) < 0.28 ? MOSS_DARK[0] : MORTAR, hash2(x, z, 19) < 0.28 ? 'foliage' : 'stone');
        } else {
          const pal = hash2(sx >> 2, row, 23) < 0.6 ? FIELD_COOL : FIELD_WARM;
          g.set(x, 0, z, pal[Math.floor(hash2(sx >> 2, row, 29) * pal.length)], 'stone');
        }
      }
    }
  }
  // Outer dressed street curb edging (z=25..27, y=1)
  for (let x = 0; x < W; x++) {
    const j = x > 0 && x % 6 === 0;
    const col = j ? MORTAR : ASHLAR_MID[Math.floor(hash2(x >> 2, 1, 31) * ASHLAR_MID.length)];
    for (let z = 25; z <= 27; z++) {
      g.set(x, 1, z, z === 25 && !j ? ASHLAR_LIGHT[2] : col, j ? 'stone' : 'ashlar');
    }
  }

  // 2. Terraced fieldstone & coursed ashlar retaining wall with battered plinth footing
  const weepXs = [9, 30, 42, 57];

  for (let x = 0; x < W; x++) {
    const crest = bayCrestY(x);
    const pier = isPierColumn(x);

    for (let y = 1; y <= crest; y++) {
      // Heavy battered plinth tapers inward as height increases
      const baseFaceZ = y <= 4 ? 17 : (y <= 10 ? 15 : 13);
      const faceZ = pier ? baseFaceZ + 1 : baseFaceZ;

      for (let z = 0; z <= faceZ; z++) {
        // Carve recessed dry drainage weep-holes (y=4..6, centered at weepXs)
        const inWeep = y >= 4 && y <= 6 && z >= 9 && weepXs.some((wx) => Math.abs(x - wx) <= 1);
        if (inWeep) {
          if (y === 4 && z >= 10) {
            // Dry silt floor at bottom of weep slot
            g.set(x, y, z, SILT_PAL[Math.floor(hash2(x, z, 37) * SILT_PAL.length)], 'soil');
          }
          continue;
        }

        const isOuter = z === faceZ;
        if (!isOuter) {
          const isBack = z === 0;
          const isSide = x === 0 || x === W - 1;
          const col = (isBack || isSide)
            ? STONE_DARK[Math.floor(hash2((isSide ? z : x) >> 3, y >> 2, 43) * STONE_DARK.length)]
            : STONE_DARK[0];
          g.set(x, y, z, col, 'stone');
          continue;
        }

        if (pier) {
          // Rusticated dressed ashlar corner quoins on bay piers
          const course = Math.floor(y / 4);
          const isHJoint = y % 4 === 0;
          const isVJoint = (x === 2 || x === 22 || x === 25 || x === 46 || x === 49 || x === 69) && (course & 1);
          if (isHJoint || isVJoint) {
            g.set(x, y, z, MORTAR, 'stone');
          } else {
            const c = y <= 6 ? STONE_DARK[course % STONE_DARK.length] : ASHLAR_LIGHT[Math.floor(hash2(x >> 1, course, 41) * ASHLAR_LIGHT.length)];
            g.set(x, y, z, c, 'ashlar');
          }
        } else if (y <= 4) {
          // Heavy dark plinth footing
          const j = (x % 7 === 0) || (y === 4);
          g.set(x, y, z, j ? MORTAR : STONE_DARK[Math.floor(hash2(x >> 2, y, 47) * STONE_DARK.length)], 'stone');
        } else if (y <= 15) {
          // Irregular mixed fieldstone masonry courses
          const row = Math.floor(y / 3);
          const sx = x + ((row & 1) * 3) + (row % 3);
          const isJoint = (sx % 5 === 0) || (y % 3 === 0);
          if (isJoint) {
            const mh = hash2(x, y, 59);
            g.set(x, y, z, mh < 0.24 ? MOSS_DARK[Math.floor(mh * 10) % MOSS_DARK.length] : MORTAR, mh < 0.24 ? 'foliage' : 'stone');
          } else {
            const pal = hash2(sx >> 2, row, 67) < 0.52 ? FIELD_COOL : FIELD_WARM;
            g.set(x, y, z, pal[Math.floor(hash2(sx >> 2, row, 71) * pal.length)], 'stone');
          }
        } else if (y === 16 || y === crest - 1) {
          // Horizontal string-course trim band
          const j = x % 6 === 0;
          g.set(x, y, z, j ? MORTAR : ASHLAR_MID[(x >> 2) % ASHLAR_MID.length], 'ashlar');
        } else {
          // Upper coursed ashlar wall face
          g.set(x, y, z, upperAshlar(x, y, z), 'ashlar');
        }
      }
    }
  }

  // 3. Projecting chamfered coping slabs capping each terraced bay + pier caps
  for (let x = 0; x < W; x++) {
    const crest = bayCrestY(x);
    const pier = isPierColumn(x);
    const capFront = pier ? 16 : 15;
    const j = x > 0 && x % 6 === 0;
    for (let z = 0; z <= capFront; z++) {
      // Lower overhanging drip course
      g.set(x, crest + 1, z, j ? MORTAR : ASHLAR_MID[(x >> 2) % ASHLAR_MID.length], 'ashlar');
      // Chamfered top slab (recessed 1 voxel at front edge)
      if (z < capFront) {
        g.set(x, crest + 2, z, j ? MORTAR : ASHLAR_LIGHT[Math.floor(hash2(x >> 2, z, 79) * ASHLAR_LIGHT.length)], 'ashlar');
      }
      if (z >= 2 && z < capFront - 1) {
        g.set(x, crest + 3, z, j ? MORTAR : ASHLAR_LIGHT[2], 'ashlar');
      }
    }
    // Slight raised pier cap finial block at step transitions
    if (pier) {
      for (let z = 1; z <= 14; z++) {
        g.set(x, crest + 3, z, ASHLAR_LIGHT[0], 'ashlar');
      }
    }
  }

  // 4. Dry weep-hole stone frames, iron vertical grates & dry gravel splash aprons
  for (const wx of weepXs) {
    // Dressed lintel & side jambs framing the weep-hole
    for (let dx = -2; dx <= 2; dx++) {
      g.set(wx + dx, 7, 16, ASHLAR_LIGHT[1], 'ashlar');
      g.set(wx + dx, 3, 18, ASHLAR_MID[0], 'ashlar');
    }
    for (let y = 4; y <= 6; y++) {
      g.set(wx - 2, y, 16, ASHLAR_MID[1], 'ashlar');
      g.set(wx + 2, y, 16, ASHLAR_MID[1], 'ashlar');
      // Forged iron bar grate across the mouth
      g.set(wx, y, 15, IRON_PAL[1], 'forged_metal');
    }
    // Dry silt & pebble spill fan on the verge below weep-hole
    for (let dz = 18; dz <= 20; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && dz === 20) continue;
        g.set(wx + dx, 1, dz, SILT_PAL[Math.floor(hash2(wx + dx, dz, 83) * SILT_PAL.length)], 'soil');
      }
    }
  }

  // 5. Forged-iron tie-plates (diamond patress anchors with brass bolt pins)
  const tiePlates = [
    [12, 26],
    [36, 20],
    [60, 14],
  ];
  for (const [tx, ty] of tiePlates) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          g.set(tx + dx, ty + dy, 14, IRON_PAL[(Math.abs(dx) + Math.abs(dy)) % IRON_PAL.length], 'forged_metal');
        }
      }
    }
    g.set(tx, ty + 3, 14, IRON_PAL[1], 'forged_metal');
    g.set(tx, ty - 3, 14, IRON_PAL[1], 'forged_metal');
    g.set(tx, ty, 15, BRASS_PAL[1], 'brass');
  }

  // 6. Crevice moss cushions & small grounded fern tufts (100% connected to stone/soil)
  const mossPads = [
    // Plinth toe seam
    [4, 1, 18], [5, 1, 18], [6, 1, 18], [13, 1, 18], [14, 1, 18], [18, 1, 18], [19, 1, 18],
    [27, 1, 18], [34, 1, 18], [35, 1, 18], [45, 1, 18], [51, 1, 18], [52, 1, 18], [63, 1, 18], [64, 1, 18],
    // Under battered step ledges
    [5, 5, 16], [6, 5, 16], [15, 5, 16], [16, 5, 16], [33, 5, 16], [34, 5, 16], [53, 5, 16], [61, 5, 16],
    [11, 11, 14], [12, 11, 14], [38, 11, 14], [39, 11, 14], [62, 11, 14],
    // Under coping overhang
    [7, 38, 14], [8, 38, 14], [17, 38, 14], [31, 29, 14], [32, 29, 14], [55, 20, 14], [56, 20, 14],
  ];
  for (let i = 0; i < mossPads.length; i++) {
    const [mx, my, mz] = mossPads[i];
    const pal = i % 3 === 0 ? MOSS_BRIGHT : MOSS_DARK;
    g.set(mx, my, mz, pal[i % pal.length], 'foliage');
  }
  // Small compact grounded fern tufts rooted in soil/stone base seam
  const ferns = [
    [15, 1, 19],
    [36, 1, 19],
    [62, 1, 19],
  ];
  for (const [fx, fy, fz] of ferns) {
    g.set(fx, fy, fz, MOSS_DARK[0], 'foliage');
    g.set(fx, fy + 1, fz, MOSS_BRIGHT[0], 'foliage');
    g.set(fx - 1, fy + 1, fz, MOSS_BRIGHT[1], 'foliage');
    g.set(fx + 1, fy + 1, fz, MOSS_BRIGHT[0], 'foliage');
    g.set(fx, fy + 1, fz - 1, MOSS_DARK[1], 'foliage');
    g.set(fx, fy + 2, fz - 1, MOSS_DARK[2], 'foliage');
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
