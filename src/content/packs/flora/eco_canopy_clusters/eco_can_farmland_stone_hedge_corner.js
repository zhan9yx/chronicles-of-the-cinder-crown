/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_farmland_stone_hedge_corner.js
 * Wave BLD-ECO-CANOPY-24 (Slice C08):
 * `eco_can_farmland_stone_hedge_corner` - 田埂矮石墙与野生灌木角 (farmland).
 *
 * L-shaped rustic dry-stone field wall corner overgrown with wild hedgerow shrubs,
 * trailing ivy/bramble vines, mossy coping stones, and wildflower flecks.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_farmland_stone_hedge_corner';
export const VOXEL_SIZE = 0.0625;

const SOIL_PALETTE = Object.freeze([
  0x463526,
  0x54402d,
  0x634b35,
  0x70563d,
]);

const STONE_PALETTE = Object.freeze([
  0x474a4d, // deep mortar-less crevice
  0x565a5c,
  0x66696a,
  0x767978, // mid weathered fieldstone
  0x868884,
  0x96968f,
  0xa5a49b,
  0xb2afa4, // sunlit limestone cap
]);

const TIMBER_PALETTE = Object.freeze([
  0x3d2e21,
  0x4c3928,
  0x5b4430,
  0x695039,
]);

// 14 distinct foliage tones + wildflower blossom flecks (all strictly canonical 'foliage')
const FOLIAGE_PALETTE = Object.freeze([
  0x1d3820, // 0 deep hedge shadow
  0x244324, // 1
  0x2d4f28, // 2
  0x365b2d, // 3 dark ivy leaf
  0x406832, // 4
  0x4b7437, // 5 mid wild shrub green
  0x57803d, // 6
  0x648d44, // 7
  0x72994b, // 8 sunlit hedge leaf
  0x81a553, // 9
  0x91b15d, // 10 warm sage shoot
  0xa2bd69, // 11 sunlit crown edge
  0x466335, // 12 stone moss dark
  0x617d40, // 13 stone moss light
]);

const FLOWER_PALETTE = Object.freeze([
  0xebd25e, // buttercup yellow
  0xf2efe4, // wild clover cream
  0xa4a9db, // pale chicory lilac-blue
  0xdf8aa0, // wild dog-rose pink
]);

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function addShrubCluster(g, cx, cy, cz, rx, ry, rz, seed, flowerDensity = 0.05) {
  const ix = Math.ceil(rx) + 2;
  const iy = Math.ceil(ry) + 2;
  const iz = Math.ceil(rz) + 2;
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        const ripple = Math.sin(dx * 0.6 + seed) * Math.cos(dz * 0.6 - seed) * 0.17;
        const n = hash3(Math.round(cx + dx), Math.round(cy + dy), Math.round(cz + dz), seed);
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 <= 0.94 + ripple + (n - 0.5) * 0.25) {
          if (d2 > 0.72 && n < 0.20) continue;
          const vx = Math.round(cx + dx);
          const vy = Math.round(cy + dy);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, vy, vz) || vy < 0) continue;
          if (d2 > 0.65 && ny > -0.15 && hash3(vx, vy, vz, seed + 71) < flowerDensity) {
            const fIdx = Math.floor(hash3(vx, vy, vz, seed + 97) * FLOWER_PALETTE.length);
            g.set(vx, vy, vz, FLOWER_PALETTE[fIdx], 'foliage');
          } else {
            const sun = 0.45 + ny * 0.34 + nx * 0.14 - nz * 0.10 + (n - 0.5) * 0.18;
            const idx = Math.max(0, Math.min(11, Math.floor(sun * 12)));
            g.set(vx, vy, vz, FOLIAGE_PALETTE[idx], 'foliage');
          }
        }
      }
    }
  }
}

function addDryStoneBlock(g, x0, y0, z0, x1, y1, z1, seed) {
  const toneBase = 1 + Math.floor(hash3(x0, y0, z0, seed) * 6);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!g.inBounds(x, y, z) || y < 0) continue;
        // Skip extreme outer corners on larger stones for rustic rounded edges
        const isEdgeX = x === x0 || x === x1;
        const isEdgeY = y === y0 || y === y1;
        const isEdgeZ = z === z0 || z === z1;
        if (isEdgeX && isEdgeY && isEdgeZ && hash3(x, y, z, seed + 13) > 0.35) continue;
        const n = hash3(x, y, z, seed + 3);
        const shade = (y === y1 ? 1 : 0) + (n > 0.72 ? 1 : n < 0.25 ? -1 : 0);
        const idx = Math.max(0, Math.min(STONE_PALETTE.length - 1, toneBase + shade));
        g.set(x, y, z, STONE_PALETTE[idx], 'stone');
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(56, 38, 56, VOXEL_SIZE);

  // Corner anchor at (16, y, 16), arm X runs x: 10..48, arm Z runs z: 10..48
  // 1. Grounded soil bank and grassy field margin at y = 0..2
  for (let z = 4; z <= 51; z += 1) {
    for (let x = 4; x <= 51; x += 1) {
      const inArmX = x >= 6 && x <= 50 && z >= 6 && z <= 25;
      const inArmZ = z >= 6 && z <= 50 && x >= 6 && x <= 25;
      if (!inArmX && !inArmZ) continue;
      const dEdgeX = Math.min(Math.abs(x - 6), Math.abs(x - 50));
      const dEdgeZ = Math.min(Math.abs(z - 6), Math.abs(z - 50));
      const n = hash3(x, 0, z, 19);
      const bankH = Math.min(2, Math.max(0, ((inArmX && Math.abs(z - 15) <= 6) || (inArmZ && Math.abs(x - 15) <= 6) ? 1 : 0) + (n > 0.55 && dEdgeX > 1 && dEdgeZ > 1 ? 1 : 0)));
      for (let y = 0; y <= bankH; y += 1) {
        if (y === bankH && n > 0.25) {
          g.set(x, y, z, FOLIAGE_PALETTE[2 + Math.floor(hash3(x, y, z, 23) * 7)], 'foliage');
        } else {
          g.set(x, y, z, SOIL_PALETTE[Math.floor(hash3(x, y, z, 29) * SOIL_PALETTE.length)], 'soil');
        }
      }
    }
  }

  // 2. Battered dry-stone core along L-shape so there are zero see-through holes
  for (let y = 0; y <= 16; y += 1) {
    const batter = y < 5 ? 0 : (y < 11 ? 1 : 2);
    const w0 = 11 + batter;
    const w1 = 20 - batter;
    for (let x = 11; x <= 46; x += 1) {
      if (x > 42 && y > 12) continue; // gentle crumbled taper at far end
      for (let z = w0; z <= w1; z += 1) {
        const isMortar = (y % 4 === 0 && hash3(x, y, z, 37) > 0.35);
        g.set(x, y, z, STONE_PALETTE[isMortar ? 0 : 1 + ((x + y + z) % 3)], 'stone');
      }
    }
    for (let z = 11; z <= 46; z += 1) {
      if (z > 42 && y > 12) continue;
      for (let x = w0; x <= w1; x += 1) {
        const isMortar = (y % 4 === 0 && hash3(x, y, z, 43) > 0.35);
        g.set(x, y, z, STONE_PALETTE[isMortar ? 0 : 1 + ((x + y + z) % 3)], 'stone');
      }
    }
  }

  // 3. Irregular interlocking dry-stone facing blocks along both arms
  const courses = [
    [0, 3], [4, 7], [8, 11], [12, 15],
  ];
  for (let c = 0; c < courses.length; c += 1) {
    const [y0, y1] = courses[c];
    const batter = y0 < 5 ? 0 : (y0 < 11 ? 1 : 2);
    const stagger = (c % 2) * 3;
    // Arm X courses
    for (let x = 11 + stagger; x <= 43; ) {
      const len = 4 + Math.floor(hash3(x, y0, c, 51) * 4);
      const x1 = Math.min(46, x + len - 1);
      if (x1 <= 42 || y1 <= 12) {
        addDryStoneBlock(g, x, y0, 10 + batter, x1, y1, 21 - batter, 61 + c * 7);
      }
      x += len + 1;
    }
    // Arm Z courses
    for (let z = 15 + stagger; z <= 43; ) {
      const len = 4 + Math.floor(hash3(c, y0, z, 67) * 4);
      const z1 = Math.min(46, z + len - 1);
      if (z1 <= 42 || y1 <= 12) {
        addDryStoneBlock(g, 10 + batter, y0, z, 21 - batter, y1, z1, 89 + c * 7);
      }
      z += len + 1;
    }
  }

  // Raised corner quoin pillar for a grounded landmark silhouette
  addDryStoneBlock(g, 10, 0, 10, 21, 5, 21, 101);
  addDryStoneBlock(g, 11, 6, 11, 20, 11, 20, 107);
  addDryStoneBlock(g, 11, 12, 11, 20, 18, 20, 113);
  addDryStoneBlock(g, 12, 19, 12, 19, 20, 19, 127); // capstone

  // Flat tilted coping stones along wall ridges + subtle moss tufts
  for (let x = 22; x <= 42; x += 4) {
    const capY = x > 38 ? 14 : 17;
    addDryStoneBlock(g, x, capY, 12, Math.min(43, x + 3), capY + 1, 19, 131 + x);
    if (hash3(x, capY, 15, 137) > 0.35) {
      g.set(x + 1, capY + 2, 14, FOLIAGE_PALETTE[12], 'foliage');
      g.set(x + 2, capY + 2, 15, FOLIAGE_PALETTE[13], 'foliage');
    }
  }
  for (let z = 22; z <= 42; z += 4) {
    const capY = z > 38 ? 14 : 17;
    addDryStoneBlock(g, 12, capY, z, 19, capY + 1, Math.min(43, z + 3), 151 + z);
    if (hash3(15, capY, z, 157) > 0.35) {
      g.set(14, capY + 2, z + 1, FOLIAGE_PALETTE[12], 'foliage');
      g.set(15, capY + 2, z + 2, FOLIAGE_PALETTE[13], 'foliage');
    }
  }

  // 4. Woody shrub stems anchored inside the soil behind the corner
  const stems = [
    [[14, 1, 14], [12, 12, 12], [11, 22, 10]],
    [[23, 1, 11], [24, 11, 10], [26, 20, 9]],
    [[11, 1, 23], [10, 11, 24], [9, 20, 26]],
    [[34, 1, 11], [35, 9, 10], [37, 17, 10]],
    [[11, 1, 34], [10, 9, 35], [10, 17, 37]],
  ];
  for (const pts of stems) {
    strand(g, pts, TIMBER_PALETTE[1], 1, 'timber');
  }

  // 5. Lush wild hedgerow shrubs spilling over the L-corner with wildflower flecks
  const shrubs = [
    // Prominent corner bramble & hawthorn clump
    [12, 23, 12, 7.6, 5.8, 7.6, 201, 0.08],
    [19, 21, 10, 5.8, 4.5, 5.4, 211, 0.06],
    [10, 21, 19, 5.4, 4.5, 5.8, 223, 0.06],
    // Arm X hedgerow
    [27, 21, 11, 6.2, 4.8, 5.6, 227, 0.09],
    [35, 19, 12, 5.6, 4.2, 5.0, 229, 0.07],
    [43, 11, 14, 4.6, 4.0, 4.8, 233, 0.08],
    // Arm Z hedgerow
    [11, 21, 27, 5.6, 4.8, 6.2, 239, 0.09],
    [12, 19, 35, 5.0, 4.2, 5.6, 241, 0.07],
    [14, 11, 43, 4.8, 4.0, 4.6, 251, 0.08],
    // Grounded outer base brambles
    [23, 4, 22, 5.0, 3.6, 5.0, 257, 0.07],
    [32, 4, 22, 4.4, 3.2, 4.0, 263, 0.08],
    [22, 4, 32, 4.0, 3.2, 4.4, 269, 0.08],
  ];
  for (const [sx, sy, sz, rx, ry, rz, seed, fd] of shrubs) {
    addShrubCluster(g, sx, sy, sz, rx, ry, rz, seed, fd);
  }

  // 6. Trailing ivy/bramble vines creeping over the stone face (fully connected)
  const vines = [
    [[26, 18, 19], [26, 14, 20], [27, 10, 20], [28, 6, 20], [28, 2, 21]],
    [[35, 17, 19], [36, 13, 20], [36, 9, 20], [35, 5, 21]],
    [[19, 18, 26], [20, 14, 26], [20, 10, 27], [20, 6, 28], [21, 2, 28]],
    [[19, 17, 35], [20, 13, 36], [20, 9, 36], [21, 5, 35]],
    [[18, 20, 18], [20, 16, 20], [21, 12, 21], [21, 7, 21], [22, 3, 22]],
  ];
  for (let v = 0; v < vines.length; v += 1) {
    const pts = vines[v];
    strand(g, pts, FOLIAGE_PALETTE[3 + (v % 4)], 0, 'foliage');
    for (let i = 1; i < pts.length; i += 1) {
      const [vx, vy, vz] = pts[i];
      g.set(vx + (i % 2 === 0 ? 1 : -1), vy, vz, FOLIAGE_PALETTE[5 + ((v + i) % 5)], 'foliage');
    }
  }

  g.pruneFloatingVoxels();

  return finish(ITEM_ID, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Farmland Stone Hedge Corner',
  nameZh: '田埂矮石墙与野生灌木角',
  category: 'flora',
  subGroup: 'farmland',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
