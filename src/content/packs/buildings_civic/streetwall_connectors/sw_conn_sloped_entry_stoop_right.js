import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_sloped_entry_stoop_right';
export const name = 'Sloped Entry Stone Stoop Right';
export const nameZh = '右倾坡地石阶入户门廊台';
export const subGroup = 'sloped_entry';
export const voxelSizeMeters = 0.0625;

const W = 64; // 4.00 m
const H = 44; // 2.75 m
const D = 40; // 2.50 m

const STONE_LIGHT = [0x9e9a90, 0x959187, 0xa6a197, 0x8d897f];
const STONE_MID = [0x76736b, 0x6e6b63, 0x7e7a72, 0x66635c];
const STONE_DARK = [0x4b4a45, 0x43423d, 0x54534d, 0x3c3b37];
const COBBLE_COOL = [0x595e66, 0x636871, 0x4f535b, 0x6c727b];
const COBBLE_WARM = [0x70675c, 0x786f63, 0x635b51];
const PLASTER_PAL = [0xb3ab9b, 0xaba393, 0xbbb2a2];
const MORTAR = 0x262522;
const OAK_PAL = [0x4b3525, 0x563d2b, 0x3f2c1f, 0x614632];
const IRON_PAL = [0x292d33, 0x343940, 0x3f454d];
const BRASS_PAL = [0xb08a3e, 0xc79e4a, 0x967332];
const MOSS_PAL = [0x3b562d, 0x486637, 0x2f4624, 0x547540];
const SILT_PAL = [0x3a342c, 0x453e34, 0x302b24];

function hash2(a, b, seed = 31) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 43) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function box(g, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

// Compute step deck top Y for the ascending-from-right stoop (+X low to -X high)
function stepTopY(x) {
  if (x <= 29) return 13; // porch landing
  if (x <= 35) return 11;
  if (x <= 41) return 9;
  if (x <= 47) return 7;
  if (x <= 53) return 5;
  if (x <= 59) return 3;
  return 1;
}

function railTopY(x) {
  // Linearly slopes from y=27 at porch corner (x=29) down to y=17 at lower newel (x=59)
  const t = Math.max(0, Math.min(1, (x - 29) / 30));
  return Math.round(27 - t * 10);
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(W, H, D, voxelSizeMeters);

  const wallAshlar = paint('ashlar', 0x7a766d, {
    plane: 'xy',
    blockW: 8,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });
  const wallPlaster = paint('plaster', 0xafa798, {
    plane: 'xy',
    variance: 0.07,
  });
  const sideAshlar = paint('ashlar', 0x6f6c64, {
    plane: 'zy',
    blockD: 7,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });

  // 1. Solid grounded street apron at y=0..1 with staggered cobbles and front curb
  for (let z = 0; z < D; z++) {
    const row = Math.floor(z / 3);
    for (let x = 0; x < W; x++) {
      const sx = x + ((row & 1) * 2);
      const isJoint = (sx % 4 === 0) || (z % 3 === 0);
      if (isJoint) {
        const mh = hash2(x, z, 11);
        g.set(x, 0, z, mh < 0.25 ? SILT_PAL[0] : MORTAR, mh < 0.25 ? 'soil' : 'stone');
      } else {
        const pal = hash2(sx >> 2, row, 17) < 0.65 ? COBBLE_COOL : COBBLE_WARM;
        g.set(x, 0, z, pal[Math.floor(hash2(sx >> 2, row, 23) * pal.length)], 'stone');
      }
    }
  }
  // Low front stone curb strip along z = 38..39
  for (let x = 0; x < W; x++) {
    const j = x > 0 && x % 8 === 0;
    const c = j ? MORTAR : STONE_MID[Math.floor(hash2(x >> 3, 1, 29) * STONE_MID.length)];
    g.set(x, 1, 38, c, j ? 'stone' : 'ashlar');
    g.set(x, 1, 39, STONE_DARK[Math.floor(hash2(x >> 3, 2, 31) * STONE_DARK.length)], 'stone');
  }
  // Subtle cobbled rise on the left under the stoop apron (z=34..37)
  for (let z = 34; z <= 37; z++) {
    const row = Math.floor(z / 2);
    for (let x = 0; x < W; x++) {
      const sx = x + (row & 1) * 2;
      if (sx % 4 === 0 || (z === 37 && x > 32 && hash2(x, z, 37) < 0.3)) continue;
      if (x <= 59 || z <= 36) {
        const pal = hash2(sx >> 2, row, 41) < 0.7 ? COBBLE_COOL : COBBLE_WARM;
        g.set(x, 1, z, pal[Math.floor(hash2(sx >> 2, row, 43) * pal.length)], 'stone');
      }
    }
  }

  // 2. Rear building facade stub (x=0..38, z=0..9) + stepped right retaining stub (x=39..63, z=0..11)
  for (let y = 1; y < H; y++) {
    for (let x = 0; x <= 38; x++) {
      for (let z = 0; z <= 9; z++) {
        // Leave recessed doorway opening cleanly from x=10..26, y=14..36, z=4..9
        if (x >= 10 && x <= 26 && y >= 14 && y <= 36 && z >= 5) continue;
        // Arched doorway top recess
        if (x >= 12 && x <= 24 && y === 37 && z >= 5) continue;
        if (x >= 14 && x <= 22 && y === 38 && z >= 5) continue;

        if (y <= 15) {
          g.set(x, y, z, z === 9 ? wallAshlar(x, y, z) : STONE_DARK[Math.floor(hash2(x >> 3, y >> 2, 47) * STONE_DARK.length)], 'ashlar');
        } else if (y === 16 || y === 17) {
          // Dressed water-table sill band
          const j = x % 8 === 0;
          g.set(x, y, z, j ? MORTAR : STONE_LIGHT[(x >> 3) % STONE_LIGHT.length], 'ashlar');
        } else if (y >= 41) {
          // Upper weathered stone cornice cap
          const j = x % 8 === 0;
          g.set(x, y, z, j ? MORTAR : STONE_LIGHT[(x >> 3) % STONE_LIGHT.length], 'ashlar');
        } else {
          g.set(x, y, z, wallPlaster(x, y, z), 'plaster');
        }
      }
    }
  }
  // Projecting upper cornice overhang (z=10) at y=42..43
  for (let x = 0; x <= 38; x++) {
    const j = x > 0 && x % 8 === 0;
    g.set(x, 42, 10, j ? MORTAR : STONE_MID[(x >> 3) % STONE_MID.length], 'ashlar');
    g.set(x, 43, 10, j ? MORTAR : STONE_LIGHT[(x >> 3) % STONE_LIGHT.length], 'ashlar');
  }

  // Right rear stepped cheek-wall behind the ascending stoop (x=39..63, z=0..11)
  for (let x = 39; x < W; x++) {
    const capY = x <= 46 ? 25 : (x <= 54 ? 19 : 14);
    for (let y = 1; y <= capY; y++) {
      for (let z = 0; z <= 11; z++) {
        if (y === capY) {
          const j = x % 6 === 0;
          g.set(x, y, z, j ? MORTAR : STONE_LIGHT[(x >> 2) % STONE_LIGHT.length], 'ashlar');
        } else if (y <= 3) {
          g.set(x, y, z, STONE_DARK[Math.floor(hash3(x >> 2, y, z >> 2, 53) * STONE_DARK.length)], 'stone');
        } else if (z === 11) {
          g.set(x, y, z, wallAshlar(x, y, z), 'ashlar');
        } else if (x === W - 1) {
          g.set(x, y, z, sideAshlar(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, STONE_DARK[Math.floor(hash2(x >> 3, y >> 2, 59) * STONE_DARK.length)], 'stone');
        }
      }
    }
    // Projecting coping overhang on top of rear retaining wall
    g.set(x, capY, 12, x % 6 === 0 ? MORTAR : STONE_LIGHT[(x >> 2) % STONE_LIGHT.length], 'ashlar');
  }

  // 3. Recessed oak doorway leaf, iron straps, brass ring handle & carved stone jambs
  for (let y = 14; y <= 38; y++) {
    for (let x = 10; x <= 26; x++) {
      const inArch = y <= 36 || (y === 37 && x >= 12 && x <= 24) || (y === 38 && x >= 14 && x <= 22);
      if (!inArch) continue;
      // Oak door recessed at z=4
      const plankSeam = x % 4 === 0;
      const oakCol = plankSeam ? 0x2a1d14 : OAK_PAL[Math.floor(hash2(x >> 2, y >> 2, 61) * OAK_PAL.length)];
      g.set(x, y, 4, oakCol, 'timber');
      // Subtle vertical moulding relief strip
      if (x === 18) g.set(x, y, 5, OAK_PAL[2], 'timber');
    }
  }
  // Forged iron strap hinges (left side of door, z=5)
  for (const hy of [19, 31]) {
    box(g, 11, hy, 5, 16, hy, 5, IRON_PAL[1], 'forged_metal');
    g.set(17, hy, 5, IRON_PAL[2], 'forged_metal');
  }
  // Iron studs along door perimeter
  for (let y = 16; y <= 35; y += 5) {
    g.set(11, y, 5, IRON_PAL[0], 'forged_metal');
    g.set(25, y, 5, IRON_PAL[0], 'forged_metal');
  }
  // Brass escutcheon plate & ring handle on right side
  box(g, 23, 22, 5, 24, 25, 5, BRASS_PAL[0], 'brass');
  g.set(23, 23, 6, BRASS_PAL[1], 'brass');
  g.set(24, 23, 6, BRASS_PAL[2], 'brass');

  // Carved stone jamb pilasters (x=7..9 and x=27..29, z=9..11) + moulded arch header
  for (let y = 14; y <= 37; y++) {
    for (const px of [7, 8, 9, 27, 28, 29]) {
      const col = (y % 4 === 0) ? STONE_MID[0] : STONE_LIGHT[(px + y) % STONE_LIGHT.length];
      g.set(px, y, 10, col, 'ashlar');
      if (px === 8 || px === 28 || y === 14 || y === 15 || y === 36 || y === 37) {
        g.set(px, y, 11, STONE_LIGHT[0], 'ashlar');
      }
    }
  }
  // Arch voussoirs & projecting keystone
  for (let x = 7; x <= 29; x++) {
    const dx = Math.abs(x - 18);
    const topY = dx <= 2 ? 40 : (dx <= 6 ? 39 : 38);
    for (let y = 37; y <= topY; y++) {
      const isKey = x >= 17 && x <= 19;
      g.set(x, y, 10, isKey ? STONE_LIGHT[2] : STONE_LIGHT[(x >> 1) % STONE_LIGHT.length], 'ashlar');
      if (isKey || y === topY) {
        g.set(x, y, 11, isKey ? STONE_LIGHT[2] : STONE_MID[0], 'ashlar');
      }
    }
  }
  g.set(18, 40, 12, STONE_LIGHT[2], 'ashlar'); // projecting keystone nose

  // 4. Porch landing (high LEFT side: x=0..29, z=10..33, top at y=13) with battered plinth
  for (let y = 1; y <= 13; y++) {
    const maxZ = y <= 3 ? 34 : 33;
    for (let x = 0; x <= 29; x++) {
      for (let z = 10; z <= maxZ; z++) {
        if (y === 13) {
          // Dressed landing flagstone slabs
          const jx = x > 0 && x % 6 === 0;
          const jz = z > 10 && z % 6 === 0;
          const col = (jx || jz) ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 2, z >> 2, 71) * STONE_LIGHT.length)];
          g.set(x, y, z, col, (jx || jz) ? 'stone' : 'ashlar');
        } else if (y === 12) {
          // Bullnose coping lip edge
          const col = x % 6 === 0 ? MORTAR : STONE_MID[Math.floor(hash2(x >> 2, z, 73) * STONE_MID.length)];
          g.set(x, y, z, col, 'ashlar');
        } else if (y <= 3) {
          const col = STONE_DARK[Math.floor(hash3(x >> 2, y, z >> 2, 79) * STONE_DARK.length)];
          g.set(x, y, z, col, 'stone');
        } else if (z === 33) {
          g.set(x, y, z, wallAshlar(x, y, z), 'ashlar');
        } else if (x === 0) {
          g.set(x, y, z, sideAshlar(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, STONE_MID[(x + y + z) % STONE_MID.length], 'stone');
        }
      }
    }
  }
  // Bullnose front coping overhang on porch landing (z=34, y=13)
  for (let x = 0; x <= 29; x++) {
    g.set(x, 13, 34, x % 6 === 0 ? MORTAR : STONE_LIGHT[(x >> 2) % STONE_LIGHT.length], 'ashlar');
  }
  // Carved threshold step immediately before the doorway (x=10..26, z=10..14, y=14)
  for (let z = 10; z <= 14; z++) {
    for (let x = 10; x <= 26; x++) {
      const col = z === 14 ? STONE_LIGHT[0] : STONE_LIGHT[Math.floor(hash2(x >> 2, z, 83) * STONE_LIGHT.length)];
      g.set(x, 14, z, col, 'ashlar');
    }
  }

  // 5. Ascending stone entry stoop from RIGHT (+X low) to LEFT (-X high): x=30..59, z=12..34
  for (let x = 30; x <= 59; x++) {
    const topY = stepTopY(x);
    const prevTopY = stepTopY(x - 1);
    const isStepEdge = topY < prevTopY || x === 35 || x === 41 || x === 47 || x === 53 || x === 59;

    for (let z = 12; z <= 34; z++) {
      const inCheekFront = z >= 32;
      const inCheekRear = z <= 14;
      const cheekTop = inCheekFront ? topY + 2 : (inCheekRear ? topY + 3 : topY);

      for (let y = 1; y <= cheekTop; y++) {
        if (inCheekFront || inCheekRear) {
          if (y === cheekTop) {
            const j = x % 6 === 0;
            g.set(x, y, z, j ? MORTAR : STONE_LIGHT[(x >> 2) % STONE_LIGHT.length], 'ashlar');
          } else if (y <= 2) {
            g.set(x, y, z, STONE_DARK[Math.floor(hash3(x >> 2, y, z, 89) * STONE_DARK.length)], 'stone');
          } else if (z === 34) {
            g.set(x, y, z, wallAshlar(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, STONE_MID[(x + y + z) % STONE_MID.length], 'ashlar');
          }
        } else {
          // Step treads & risers
          if (y === topY) {
            const col = isStepEdge
              ? STONE_LIGHT[0]
              : (z % 5 === 0 ? MORTAR : STONE_LIGHT[Math.floor(hash2(x >> 2, z >> 2, 97) * STONE_LIGHT.length)]);
            g.set(x, y, z, col, 'ashlar');
          } else if (y === topY - 1 && x % 6 === 0) {
            g.set(x, y, z, MORTAR, 'stone');
          } else if (y <= 2) {
            g.set(x, y, z, STONE_DARK[(x + z) % STONE_DARK.length], 'stone');
          } else {
            g.set(x, y, z, STONE_MID[(x + y + z) % STONE_MID.length], 'stone');
          }
        }
      }
    }
  }
  // 1-voxel front-left edge cheek-wall trim on porch landing (x=1..2, z=32..34)
  for (let x = 0; x <= 2; x++) {
    for (let z = 32; z <= 34; z++) {
      g.set(x, 14, z, STONE_LIGHT[1], 'ashlar');
    }
  }

  // 6. Forged-iron railing (100% connected from porch landing down sloped stoop)
  const railZ = 33;
  // Porch newel posts (x=2, 15, 29) grounded directly into stone coping at y=13..14
  for (const px of [2, 15, 29]) {
    box(g, px, 14, railZ, px, 27, railZ, IRON_PAL[1], 'forged_metal');
    g.set(px, 28, railZ, BRASS_PAL[1], 'brass'); // brass finial ball
    // Base flange collar
    g.set(px - 1, 14, railZ, IRON_PAL[0], 'forged_metal');
    g.set(px + 1, 14, railZ, IRON_PAL[0], 'forged_metal');
  }
  // Horizontal porch rails (x=2..29)
  for (let x = 2; x <= 29; x++) {
    g.set(x, 26, railZ, IRON_PAL[2], 'forged_metal');
    g.set(x, 25, railZ, IRON_PAL[1], 'forged_metal');
    g.set(x, 16, railZ, IRON_PAL[1], 'forged_metal');
  }
  // Vertical porch balusters (connected between y=14 coping and y=26 rail)
  for (let x = 6; x <= 26; x += 4) {
    if (x === 15) continue;
    box(g, x, 14, railZ, x, 25, railZ, IRON_PAL[0], 'forged_metal');
  }
  // Return rail from front-left post (x=2, z=33) back to wall (z=10)
  for (let z = 10; z <= 33; z++) {
    g.set(2, 26, z, IRON_PAL[2], 'forged_metal');
    g.set(2, 25, z, IRON_PAL[1], 'forged_metal');
    g.set(2, 16, z, IRON_PAL[1], 'forged_metal');
    if (z % 5 === 0 && z > 10 && z < 32) {
      box(g, 2, 14, z, 2, 25, z, IRON_PAL[0], 'forged_metal');
    }
  }
  // Sloped stoop handrail & connected vertical balusters (x=29..59)
  let prevRY = railTopY(29);
  for (let x = 29; x <= 59; x++) {
    const ry = railTopY(x);
    const baseCheekY = stepTopY(x) + 2;
    const minY = Math.min(ry, prevRY);
    const maxY = Math.max(ry, prevRY);
    for (let y = minY; y <= maxY; y++) {
      g.set(x, y, railZ, IRON_PAL[2], 'forged_metal');
    }
    // Lower sloped tie bar
    const lowY = Math.max(baseCheekY + 2, ry - 9);
    g.set(x, lowY, railZ, IRON_PAL[1], 'forged_metal');
    // Vertical baluster every 5 voxels and at newel posts
    if (x === 59 || (x > 30 && (x - 29) % 5 === 0)) {
      box(g, x, baseCheekY, railZ, x, ry, railZ, IRON_PAL[x === 59 ? 1 : 0], 'forged_metal');
    }
    prevRY = ry;
  }
  // Lower newel post finial & iron base shoe (x=59)
  g.set(59, railTopY(59) + 1, railZ, BRASS_PAL[1], 'brass');
  g.set(58, stepTopY(59) + 3, railZ, IRON_PAL[0], 'forged_metal');
  g.set(59, stepTopY(59) + 3, railZ - 1, IRON_PAL[0], 'forged_metal');

  // 7. Porch boot-scraper (x=25..27, z=28..29, grounded on landing y=14)
  g.set(25, 14, 29, IRON_PAL[0], 'forged_metal');
  g.set(25, 15, 29, IRON_PAL[1], 'forged_metal');
  g.set(27, 14, 29, IRON_PAL[0], 'forged_metal');
  g.set(27, 15, 29, IRON_PAL[1], 'forged_metal');
  g.set(26, 15, 29, IRON_PAL[2], 'forged_metal');

  // 8. Wall-mounted forged-iron entry lantern right of doorway (x=31..33, z=10..15, y=27..35)
  box(g, 32, 31, 10, 32, 31, 14, IRON_PAL[1], 'forged_metal');
  box(g, 32, 30, 10, 32, 30, 11, IRON_PAL[0], 'forged_metal');
  box(g, 31, 32, 13, 33, 32, 15, BRASS_PAL[0], 'brass'); // lantern hood
  g.set(32, 33, 14, BRASS_PAL[1], 'brass');
  box(g, 31, 28, 13, 33, 30, 15, IRON_PAL[0], 'forged_metal');
  g.set(32, 29, 14, 0xdfb962, 'brass'); // warm lantern core
  g.set(32, 27, 14, IRON_PAL[1], 'forged_metal'); // bottom finial

  // 9. Grounded mossy base joints & crevice tufts along plinth, steps, and street seam
  const mossSpots = [
    [1, 1, 35], [2, 1, 35], [3, 2, 34], [8, 1, 35], [9, 1, 35], [14, 1, 35], [19, 1, 35],
    [20, 2, 34], [26, 1, 35], [27, 1, 35], [33, 1, 35], [34, 1, 35], [40, 1, 35],
    [45, 1, 35], [46, 1, 35], [52, 1, 35], [57, 1, 35], [58, 1, 35],
    [35, 12, 15], [41, 10, 15], [47, 8, 15], [53, 6, 15],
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
