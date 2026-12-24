import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_blacksmith_slag_iron_scrap_bin';
export const id = entryId;
export const nameZh = '铁匠铺墙外废铁料与矿渣槽';
export const subGroup = 'craft_storage';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Blacksmith Slag and Iron Scrap Bin',
  subGroup,
  worldRole: 'foundation_edge_prop',
  zones: Object.freeze(['artisan', 'industrial', 'commercial', 'inner_city']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.6, 1.1, 1.0]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 32;
const H = 22;
const D = 20;

// Quantized soot-darkened timber, stone apron, forged iron, slag clinker, rust hematite & brass palettes
const STONE_PAD = [0x3d4045, 0x45494f, 0x35383d, 0x4d5157];
const STONE_DARK = [0x272a2e, 0x2f3237, 0x212327];
const SOOT_SOIL = [0x211e1b, 0x2a2622, 0x1b1815];
const BIN_WOOD = [0x423325, 0x4b3a2b, 0x392b1f, 0x544231];
const BIN_WOOD_CHAR = [0x2b221a, 0x32281e, 0x241c15];
const ENDGRAIN_PAL = [0x6e543b, 0x5c4631, 0x4d3a28];
const IRON_PAL = [0x292d33, 0x333840, 0x3f454f, 0x202328];
const FORGED_LIGHT = [0x4b515c, 0x58606d, 0x666f7d];
const RUST_PAL = [0x6b3b28, 0x7a442d, 0x573020, 0x894e34];
const SLAG_PAL = [0x24262b, 0x2e3036, 0x1b1c20, 0x383a42, 0x423a35];
const BRASS_PAL = [0x9f7f3c, 0xb89448];

function hash2(a, b, seed = 19) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(a, b, c, seed = 29) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(pal, a, b, seed) {
  return pal[Math.floor(hash2(a, b, seed) * pal.length)];
}

export function build(reqId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Grounded scorched stone flagstone apron (y = 0), rear flush at z = 0
  for (let z = 0; z <= 18; z++) {
    for (let x = 0; x < W; x++) {
      const row = Math.floor(z / 5);
      const sx = x + (row & 1) * 3;
      const isJoint = z % 5 === 0 || sx % 6 === 0;
      if (isJoint) {
        g.set(x, 0, z, pick(SOOT_SOIL, x, z, 11), 'soil');
      } else {
        const soot = x >= 2 && x <= 26 && z <= 15;
        const c = soot ? pick(STONE_DARK, sx >> 2, row, 13) : pick(STONE_PAD, sx >> 2, row, 17);
        g.set(x, 0, z, c, soot ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Heavy timber bin frame (x = 2..26, z = 0..14), rear backboard flush at z = 0 rising to y = 17
  // Back splash-board
  for (let x = 2; x <= 26; x++) {
    for (let y = 1; y <= 17; y++) {
      const isSeam = y % 3 === 0;
      const c = isSeam ? pick(BIN_WOOD_CHAR, x, y, 23) : pick(BIN_WOOD, x >> 2, Math.floor(y / 3), 29);
      g.set(x, y, 0, c, 'timber');
      if (y <= 14) g.set(x, y, 1, c, 'timber');
    }
  }
  // Corner heavy vertical posts
  const posts = [
    [2, 3, 0, 1, 18], [25, 26, 0, 1, 18],
    [2, 3, 13, 14, 12], [25, 26, 13, 14, 12],
  ];
  for (const [px0, px1, pz0, pz1, topY] of posts) {
    for (let y = 1; y <= topY; y++) {
      for (let z = pz0; z <= pz1; z++) {
        for (let x = px0; x <= px1; x++) {
          const isTop = y === topY;
          g.set(x, y, z, isTop ? pick(ENDGRAIN_PAL, x, z, 31) : pick(BIN_WOOD_CHAR, x, y >> 1, 37), isTop ? 'endgrain' : 'timber');
        }
      }
    }
  }
  // Left wall (x = 2..3), Right wall (x = 25..26), Center divider (x = 14)
  for (let z = 1; z <= 13; z++) {
    for (let y = 1; y <= 11; y++) {
      const isSeam = y % 3 === 0;
      const wl = isSeam ? BIN_WOOD_CHAR[0] : pick(BIN_WOOD, z >> 2, Math.floor(y / 3), 41);
      g.set(2, y, z, wl, 'timber');
      g.set(3, y, z, wl, 'timber');
      g.set(25, y, z, wl, 'timber');
      g.set(26, y, z, wl, 'timber');
      if (y <= 10 && z >= 2 && z <= 12) {
        g.set(14, y, z, isSeam ? BIN_WOOD_CHAR[1] : pick(BIN_WOOD_CHAR, z >> 1, y, 47), 'timber');
      }
    }
  }
  // Lowered front retaining lip (z = 13..14, y = 1..8) so scrap/slag visibly crest over the front
  for (let x = 3; x <= 25; x++) {
    for (let y = 1; y <= 8; y++) {
      const isSeam = y % 3 === 0;
      const c = isSeam ? BIN_WOOD_CHAR[0] : pick(BIN_WOOD, x >> 2, Math.floor(y / 3), 53);
      g.set(x, y, 13, c, 'timber');
      g.set(x, y, 14, c, 'timber');
    }
  }
  // Interior bin floor plank layer at y = 1
  for (let z = 2; z <= 12; z++) {
    for (let x = 4; x <= 24; x++) {
      g.set(x, 1, z, pick(SOOT_SOIL, x, z, 59), 'soil');
    }
  }

  // 3. Forged iron binding straps & brass rivets around bin exterior (y = 3, 7)
  for (const sy of [3, 7]) {
    for (let x = 2; x <= 26; x++) {
      g.set(x, sy, 15, IRON_PAL[(x + sy) % IRON_PAL.length], 'forged_metal');
      if (x === 2 || x === 14 || x === 26) {
        g.set(x, sy, 15, BRASS_PAL[sy === 7 ? 1 : 0], 'brass');
      }
    }
    for (let z = 0; z <= 15; z++) {
      g.set(1, sy, z, IRON_PAL[(z + sy) % IRON_PAL.length], 'iron');
      g.set(27, sy, z, IRON_PAL[(z + sy + 1) % IRON_PAL.length], 'iron');
    }
  }
  // Top rim forged iron cap strip on front lip (y = 9)
  for (let x = 3; x <= 25; x++) {
    g.set(x, 9, 13, IRON_PAL[x % 3], 'forged_metal');
  }
  // Back wall top iron strap at y = 16
  for (let x = 2; x <= 26; x++) {
    g.set(x, 16, 1, IRON_PAL[x % IRON_PAL.length], 'iron');
  }

  // 4. Left compartment: dark volcanic slag clinker & soot heap (x = 4..13, z = 2..12)
  for (let z = 2; z <= 12; z++) {
    for (let x = 4; x <= 13; x++) {
      const dx = (x - 8.5) / 5.5;
      const dz = (z - 5.5) / 7.5;
      const mound = Math.max(0, 1 - (dx * dx * 0.65 + dz * dz * 0.55));
      const height = 6 + Math.round(mound * 7 + (hash2(x, z, 71) - 0.3) * 2.5);
      for (let y = 2; y <= Math.min(14, height); y++) {
        const h = hash3(x, y, z, 79);
        if (h < 0.22) {
          g.set(x, y, z, pick(RUST_PAL, x + y, z, 83), 'soil');
        } else if (h < 0.55) {
          g.set(x, y, z, pick(SLAG_PAL, x, y + z, 89), 'stone');
        } else {
          g.set(x, y, z, pick(IRON_PAL, x + z, y, 97), 'ashlar');
        }
      }
    }
  }
  // Spilled slag chunks grounded cleanly in front of left lip (y = 1, z = 15..17)
  const slagSpills = [
    [5, 1, 15], [6, 1, 15], [6, 2, 15], [7, 1, 16], [9, 1, 15],
    [10, 1, 16], [11, 1, 15], [11, 1, 17], [12, 1, 16],
  ];
  for (let i = 0; i < slagSpills.length; i++) {
    const [sx, sy, sz] = slagSpills[i];
    g.set(sx, sy, sz, i % 3 === 0 ? RUST_PAL[i % RUST_PAL.length] : SLAG_PAL[i % SLAG_PAL.length], i % 3 === 0 ? 'soil' : 'stone');
  }

  // 5. Right compartment: iron ore bed + forged scrap bars & bent iron hoop (x = 15..24, z = 2..12)
  for (let z = 2; z <= 12; z++) {
    for (let x = 15; x <= 24; x++) {
      const dx = (x - 19.5) / 5.5;
      const dz = (z - 6.0) / 7.0;
      const mound = Math.max(0, 1 - (dx * dx * 0.6 + dz * dz * 0.5));
      const height = 5 + Math.round(mound * 6 + (hash2(x, z, 113) - 0.3) * 2.2);
      for (let y = 2; y <= Math.min(12, height); y++) {
        const h = hash3(x, y, z, 127);
        if (h < 0.32) {
          g.set(x, y, z, pick(RUST_PAL, x, y + z, 131), 'soil');
        } else if (h < 0.68) {
          g.set(x, y, z, pick(STONE_DARK, x + y, z, 137), 'stone');
        } else {
          g.set(x, y, z, pick(IRON_PAL, x, z + y, 139), 'forged_metal');
        }
      }
    }
  }

  // Protruding forged scrap iron flat bars & square billets anchored inside ore bed
  const bar1 = [[17, 7, 5], [17, 8, 5], [17, 9, 5], [18, 10, 4], [18, 11, 4], [18, 12, 3], [19, 13, 3], [19, 14, 2]];
  for (let i = 0; i < bar1.length; i++) {
    const [bx, by, bz] = bar1[i];
    g.set(bx, by, bz, FORGED_LIGHT[i % FORGED_LIGHT.length], 'forged_metal');
  }
  const bar2 = [[22, 7, 6], [22, 8, 6], [22, 9, 5], [22, 10, 5], [23, 11, 4], [23, 12, 4], [23, 13, 3], [23, 14, 3], [23, 15, 2]];
  for (let i = 0; i < bar2.length; i++) {
    const [bx, by, bz] = bar2[i];
    g.set(bx, by, bz, i % 3 === 0 ? RUST_PAL[1] : IRON_PAL[2], i % 3 === 0 ? 'iron' : 'forged_metal');
  }
  // Bent half-ring scrap hoop peeking out of ore
  const hoop = [[19, 9, 8], [20, 10, 8], [21, 11, 8], [22, 11, 8], [23, 10, 8], [23, 9, 8]];
  for (let i = 0; i < hoop.length; i++) {
    const [hx, hy, hz] = hoop[i];
    g.set(hx, hy, hz, FORGED_LIGHT[i % FORGED_LIGHT.length], 'forged_metal');
  }

  // 6. Leaning blacksmith tongs along right bin outer wall (x = 28, grounded y=1 to y=13)
  for (let y = 1; y <= 13; y++) {
    const tz = y <= 5 ? 8 : y <= 9 ? 7 : 6;
    g.set(28, y, tz, FORGED_LIGHT[y % 2], 'forged_metal');
    g.set(28, y, tz + 1, IRON_PAL[1], 'iron');
  }
  // Pivoted jaw tips & rivet
  g.set(28, 4, 8, BRASS_PAL[1], 'brass');
  g.set(28, 1, 7, FORGED_LIGHT[2], 'forged_metal');
  g.set(28, 1, 9, FORGED_LIGHT[2], 'forged_metal');

  // 7. Heavy forged slag sledge/chisel & bent iron plate on front-right stone pad (y = 1..2)
  for (let z = 12; z <= 16; z++) {
    g.set(29, 1, z, pick(BIN_WOOD, 29, z, 151), 'timber');
  }
  g.set(28, 1, 16, FORGED_LIGHT[1], 'forged_metal');
  g.set(29, 1, 16, FORGED_LIGHT[0], 'forged_metal');
  g.set(30, 1, 16, FORGED_LIGHT[2], 'forged_metal');
  g.set(29, 2, 16, IRON_PAL[1], 'iron');

  // Loose rusted iron plate fragment near front right corner
  g.set(20, 1, 16, RUST_PAL[0], 'iron');
  g.set(21, 1, 16, FORGED_LIGHT[0], 'forged_metal');
  g.set(21, 1, 17, RUST_PAL[2], 'iron');

  return finish(reqId, g, ctx, {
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
