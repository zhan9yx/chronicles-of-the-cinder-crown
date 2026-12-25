/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_orchard_apple_tree_gnarled.js
 * Wave BLD-ECO-CANOPY-24 (Slice C08):
 * `eco_can_orchard_apple_tree_gnarled` - 农庄苍劲挂果苹果树 (farmland).
 *
 * Charming gnarled orchard apple tree (~4.5m-4.8m tall) with exposed root flare,
 * twisted moss-flecked trunk, spreading multi-tiered airy leafy crown (zero lollipop),
 * and scattered red-gold apples nestled cleanly in the foliage and turf below.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_orchard_apple_tree_gnarled';
export const VOXEL_SIZE = 0.0625;

const SOIL_PALETTE = Object.freeze([
  0x453224,
  0x523c2b,
  0x614732,
  0x6e513a,
  0x7b5c42,
]);

const STONE_PALETTE = Object.freeze([
  0x5d6265,
  0x6e7375,
  0x808482,
  0x939691,
  0xa5a69e,
]);

const TIMBER_PALETTE = Object.freeze([
  0x35261c, // deep bark fissure
  0x433124,
  0x503b2c,
  0x5d4634, // mid weathered apple bark
  0x6b523d,
  0x795f48,
  0x876c54, // sunlit bark ridge
]);

const ENDGRAIN_PALETTE = Object.freeze([
  0x9c7b55,
  0xb08e65,
  0xc3a277,
]);

// 16 distinct sunlit/shaded foliage tones (plus moss flecks and apple hues under canonical 'foliage')
const LEAF_PALETTE = Object.freeze([
  0x1f3b1e, // 0 deepest crown shadow
  0x264623, // 1
  0x2f5327, // 2
  0x375f2b, // 3 cool inner canopy
  0x416b2f, // 4
  0x4b7733, // 5 mid orchard leaf
  0x568438, // 6
  0x62903d, // 7
  0x6f9d43, // 8 sunlit mid green
  0x7da949, // 9
  0x8bb450, // 10 warm apple-leaf highlight
  0x9ac059, // 11
  0xa9ca64, // 12 sunlit crown edge
  0xb6d371, // 13 young spring shoot
  0x4a6636, // 14 trunk moss dark
  0x668443, // 15 trunk moss light
]);

const APPLE_PALETTE = Object.freeze([
  0x9e1f1c, // deep crimson shade
  0xc12b22, // orchard red
  0xd94228, // sunlit scarlet
  0xe38a2e, // red-gold cheek
  0xebd059, // golden highlight
]);

function hash3(x, y, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function addTaperedBranch(g, pts, r0, r1, mossOnTop = true) {
  for (let s = 0; s < pts.length - 1; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    const len = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
    const tA = s / (pts.length - 1);
    const tB = (s + 1) / (pts.length - 1);
    for (let i = 0; i <= len; i += 1) {
      const f = i / len;
      const t = tA + (tB - tA) * f;
      const cx = x0 + (x1 - x0) * f;
      const cy = y0 + (y1 - y0) * f;
      const cz = z0 + (z1 - z0) * f;
      const r = r0 + (r1 - r0) * t;
      const ri = Math.max(1, Math.ceil(r));
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          for (let dx = -ri; dx <= ri; dx += 1) {
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 <= r * r + 0.35) {
              const vx = Math.round(cx + dx);
              const vy = Math.round(cy + dy);
              const vz = Math.round(cz + dz);
              if (!g.inBounds(vx, vy, vz) || vy < 0) continue;
              const n = hash3(vx, vy, vz, 57);
              if (mossOnTop && dy >= Math.max(1, Math.floor(r * 0.55)) && n > 0.62 && vy < 46) {
                g.set(vx, vy, vz, LEAF_PALETTE[n > 0.8 ? 15 : 14], 'foliage');
              } else {
                const ridge = Math.sin(Math.atan2(dz, dx) * 5 + vy * 0.25) * 0.16;
                const sun = 0.45 + (dx + dy * 0.4 - dz * 0.2) / Math.max(1.5, ri * 2.1) * 0.32 + ridge + (n - 0.5) * 0.14;
                const idx = Math.max(0, Math.min(TIMBER_PALETTE.length - 1, Math.floor(sun * TIMBER_PALETTE.length)));
                g.set(vx, vy, vz, TIMBER_PALETTE[idx], 'timber');
              }
            }
          }
        }
      }
    }
  }
}

function addCanopyPad(g, cx, cy, cz, rx, ry, rz, seed) {
  const ix = Math.ceil(rx) + 2;
  const iy = Math.ceil(ry) + 2;
  const iz = Math.ceil(rz) + 2;
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        // Organic billowy margin rather than clean sphere
        const angleWave = Math.sin(dx * 0.55 + seed) * Math.cos(dz * 0.51 - seed * 0.5) * 0.18;
        const n = hash3(Math.round(cx + dx), Math.round(cy + dy), Math.round(cz + dz), seed);
        const dist = nx * nx + ny * ny * 1.15 + nz * nz;
        if (dist <= 0.94 + angleWave + (n - 0.5) * 0.24) {
          // Slight airy edge cutout for realistic leaf tufts
          if (dist > 0.72 && n < 0.24) continue;
          const vx = Math.round(cx + dx);
          const vy = Math.round(cy + dy);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, vy, vz) || vy < 0) continue;
          const sun = 0.48 + ny * 0.34 + nx * 0.16 - nz * 0.10 + (n - 0.5) * 0.16;
          const idx = Math.max(0, Math.min(13, Math.floor(sun * 14)));
          g.set(vx, vy, vz, LEAF_PALETTE[idx], 'foliage');
        }
      }
    }
  }
}

function addAppleCluster(g, cx, cy, cz, seed) {
  // Small 2x2-ish rounded apple embedded in leaf edges (always touches foliage)
  const colBase = seed % 3 === 0 ? 1 : (seed % 3 === 1 ? 0 : 2);
  const offsets = [
    [0, 0, 0], [1, 0, 0], [0, -1, 0], [1, -1, 0],
    [0, 0, 1], [1, -1, 1],
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const [dx, dy, dz] = offsets[i];
    const vx = Math.round(cx + dx);
    const vy = Math.round(cy + dy);
    const vz = Math.round(cz + dz);
    if (!g.inBounds(vx, vy, vz)) continue;
    let cIdx = colBase;
    if (dy === 0 && dx === 1) cIdx = 3; // red-gold cheek
    if (dy === 0 && dx === 0 && dz === 0) cIdx = 4; // sunlit gold fleck
    g.set(vx, vy, vz, APPLE_PALETTE[Math.min(APPLE_PALETTE.length - 1, cIdx)], 'foliage');
  }
}

export function build(opts = {}) {
  const g = grid(76, 80, 76, VOXEL_SIZE);
  const cx = 38;
  const cz = 38;

  // 1. Gentle orchard turf-and-soil mound grounded solidly at y = 0
  for (let z = 0; z < g.dimZ; z += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      const dx = (x - cx) / 14.5;
      const dz = (z - cz) / 14.0;
      const r2 = dx * dx + dz * dz;
      if (r2 > 1.0) continue;
      const h = Math.max(0, Math.round((1 - r2) * 3.6 + Math.sin(x * 0.4 + z * 0.35) * 0.45));
      for (let y = 0; y <= h; y += 1) {
        if (y === h && r2 > 0.16 && hash3(x, y, z, 11) > 0.22) {
          const gi = 4 + Math.floor(hash3(x, y, z, 13) * 6);
          g.set(x, y, z, LEAF_PALETTE[gi], 'foliage');
        } else {
          const si = Math.floor(hash3(x, y, z, 17) * SOIL_PALETTE.length);
          g.set(x, y, z, SOIL_PALETTE[si], 'soil');
        }
      }
    }
  }

  // Two small weathered field stones tucked beside the root flare
  const stones = [
    [cx + 8, 2, cz + 6, 3.0, 2.0, 2.5, 31],
    [cx - 9, 1, cz - 5, 2.6, 1.8, 2.2, 47],
  ];
  for (const [sx, sy, sz, rx, ry, rz, seed] of stones) {
    for (let dy = -2; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0 + (hash3(dx, dy, dz, seed) - 0.5) * 0.2) {
            const vx = sx + dx;
            const vy = Math.max(0, sy + dy);
            const vz = sz + dz;
            g.set(vx, vy, vz, STONE_PALETTE[Math.min(4, Math.max(0, 2 + Math.round(dy * 0.6)))], 'stone');
          }
        }
      }
    }
  }

  // 2. Exposed gnarled surface root flare anchored down to y = 0
  const roots = [
    [[cx, 7, cz], [cx + 4, 3, cz + 2], [cx + 8, 1, cz + 5], [cx + 11, 0, cz + 7]],
    [[cx, 7, cz], [cx - 4, 3, cz + 3], [cx - 8, 1, cz + 6], [cx - 10, 0, cz + 8]],
    [[cx, 7, cz], [cx - 2, 4, cz - 4], [cx - 6, 1, cz - 8], [cx - 8, 0, cz - 10]],
    [[cx, 7, cz], [cx + 3, 4, cz - 3], [cx + 7, 1, cz - 7], [cx + 10, 0, cz - 8]],
    [[cx, 6, cz], [cx + 1, 2, cz + 5], [cx + 2, 0, cz + 10]],
  ];
  for (const pts of roots) {
    addTaperedBranch(g, pts, 3.0, 1.1, true);
  }

  // 3. Twisted gnarled orchard trunk leaning gently with pruned endgrain stub
  const trunk = [
    [cx, 0, cz],
    [cx + 1, 8, cz - 1],
    [cx + 3, 17, cz + 1],
    [cx + 1, 25, cz + 2],
    [cx - 1, 32, cz],
    [cx, 37, cz - 1],
  ];
  addTaperedBranch(g, trunk, 4.9, 3.1, true);

  // Short pruned lower stub showing warm endgrain heartwood
  const stub = [
    [cx + 2, 19, cz + 2],
    [cx + 6, 20, cz + 4],
  ];
  addTaperedBranch(g, stub, 2.0, 1.6, false);
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(cx + 6 + dx, 20 + dy, cz + 5, ENDGRAIN_PALETTE[(Math.abs(dx) + Math.abs(dy)) % ENDGRAIN_PALETTE.length], 'endgrain');
    }
  }

  // 4. Five asymmetric spreading primary boughs & secondary twigs
  const boughs = [
    {
      pts: [[cx, 32, cz], [cx + 8, 38, cz + 4], [cx + 17, 43, cz + 9], [cx + 23, 46, cz + 11]],
      r0: 2.7, r1: 1.0,
    },
    {
      pts: [[cx - 1, 33, cz], [cx - 9, 39, cz + 5], [cx - 18, 45, cz + 9], [cx - 24, 48, cz + 10]],
      r0: 2.6, r1: 1.0,
    },
    {
      pts: [[cx - 1, 35, cz - 1], [cx - 7, 43, cz - 9], [cx - 14, 49, cz - 16], [cx - 18, 53, cz - 20]],
      r0: 2.4, r1: 0.9,
    },
    {
      pts: [[cx, 34, cz - 1], [cx + 7, 42, cz - 8], [cx + 15, 48, cz - 15], [cx + 20, 52, cz - 17]],
      r0: 2.4, r1: 0.9,
    },
    {
      pts: [[cx, 36, cz - 1], [cx + 2, 47, cz - 2], [cx - 2, 56, cz + 1], [cx + 1, 63, cz - 1]],
      r0: 2.3, r1: 0.9,
    },
  ];
  for (const b of boughs) {
    addTaperedBranch(g, b.pts, b.r0, b.r1, true);
  }

  // Secondary arching orchard limbs creating airy layered crown pockets
  const twigs = [
    [[cx + 11, 40, cz + 6], [cx + 15, 49, cz + 2], [cx + 19, 54, cz - 1]],
    [[cx - 11, 41, cz + 6], [cx - 13, 50, cz + 14], [cx - 14, 54, cz + 17]],
    [[cx - 8, 44, cz - 10], [cx - 17, 52, cz - 6], [cx - 21, 55, cz - 3]],
    [[cx + 8, 43, cz - 9], [cx + 16, 51, cz - 4], [cx + 21, 54, cz - 2]],
    [[cx + 1, 50, cz - 1], [cx + 8, 59, cz + 5], [cx + 11, 62, cz + 7]],
    [[cx - 1, 52, cz], [cx - 9, 60, cz - 4], [cx - 12, 63, cz - 6]],
  ];
  for (const pts of twigs) {
    addTaperedBranch(g, pts, 1.5, 0.7, false);
  }

  // 5. Multi-tiered airy leafy crown pads (ZERO lollipop sphere)
  const pads = [
    // Lower spreading orchard skirt pads
    [cx + 21, 48, cz + 10, 9.5, 4.6, 8.5, 101],
    [cx + 13, 45, cz + 14, 7.5, 4.0, 6.8, 107],
    [cx - 22, 50, cz + 9, 9.2, 4.6, 8.2, 113],
    [cx - 12, 47, cz + 15, 7.8, 4.2, 7.0, 127],
    [cx - 17, 54, cz - 18, 9.0, 4.5, 8.2, 131],
    [cx + 18, 53, cz - 16, 8.8, 4.4, 8.0, 137],
    // Mid canopy cloud layers with open sky gaps
    [cx + 18, 56, cz - 1, 8.4, 4.4, 7.6, 149],
    [cx - 19, 57, cz - 3, 8.2, 4.2, 7.4, 151],
    [cx + 6, 56, cz + 11, 7.5, 4.0, 6.8, 157],
    [cx - 6, 56, cz - 12, 7.6, 4.0, 7.0, 163],
    // Sunlit upper crown tiers
    [cx + 9, 63, cz + 6, 8.0, 4.2, 7.2, 167],
    [cx - 10, 64, cz - 5, 8.2, 4.2, 7.2, 173],
    [cx + 1, 66, cz - 1, 8.5, 4.5, 7.8, 179],
    [cx + 2, 71, cz + 1, 5.2, 3.0, 4.8, 181],
  ];
  for (const [px, py, pz, rx, ry, rz, seed] of pads) {
    addCanopyPad(g, px, py, pz, rx, ry, rz, seed);
  }

  // 6. Red-gold orchard apples nestled cleanly on lower/outer edges of foliage pads
  const apples = [
    [cx + 24, 46, cz + 13, 1], [cx + 19, 44, cz + 8, 2], [cx + 14, 42, cz + 16, 3],
    [cx - 24, 48, cz + 12, 4], [cx - 19, 46, cz + 7, 5], [cx - 11, 44, cz + 17, 6],
    [cx - 18, 51, cz - 20, 7], [cx - 13, 52, cz - 14, 8],
    [cx + 19, 50, cz - 18, 9], [cx + 15, 51, cz - 12, 10],
    [cx + 20, 53, cz + 1, 11], [cx - 21, 54, cz - 2, 12],
    [cx + 8, 54, cz + 13, 13], [cx - 8, 54, cz - 14, 14],
    [cx + 11, 61, cz + 8, 15], [cx - 12, 62, cz - 6, 16],
    [cx + 4, 64, cz + 4, 17], [cx - 3, 64, cz + 3, 18],
  ];
  for (const [ax, ay, az, seed] of apples) {
    addAppleCluster(g, ax, ay, az, seed);
  }

  // 3 windfall apples grounded on the orchard turf below
  const windfalls = [
    [cx + 10, 1, cz + 9, 21],
    [cx - 7, 2, cz + 8, 22],
    [cx + 5, 2, cz - 10, 23],
  ];
  for (const [wx, wy, wz, seed] of windfalls) {
    g.set(wx, wy, wz, APPLE_PALETTE[seed % 4], 'foliage');
    g.set(wx + 1, wy, wz, APPLE_PALETTE[(seed + 1) % 5], 'foliage');
    g.set(wx, wy + 1, wz, APPLE_PALETTE[3], 'foliage');
    g.set(wx, Math.max(0, wy - 1), wz, SOIL_PALETTE[1], 'soil');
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
  name: 'Gnarled Orchard Apple Tree',
  nameZh: '农庄苍劲挂果苹果树',
  category: 'flora',
  subGroup: 'farmland',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
