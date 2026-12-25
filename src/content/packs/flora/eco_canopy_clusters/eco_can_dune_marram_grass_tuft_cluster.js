/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_dune_marram_grass_tuft_cluster.js
 * Wave BLD-ECO-CANOPY-24 (Slice C08):
 * `eco_can_dune_marram_grass_tuft_cluster` - 沙丘滨草与鹅卵石簇 (coastal_flora).
 *
 * True-scale sculpted wind-rippled coastal sand dune hummock anchored with
 * weathered sea cobbles and arching golden-green marram grass tufts.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_dune_marram_grass_tuft_cluster';
export const VOXEL_SIZE = 0.0625;

const SAND_PALETTE = Object.freeze([
  0x9a825c, // deep lee shadow sand
  0xa88f68,
  0xb69d75,
  0xc3ab83,
  0xd0b890, // mid warm dune sand
  0xd9c29a,
  0xe1cb9f,
  0xe8d5ac,
  0xefdeb9, // sunlit ripple crest
]);

const STONE_PALETTE = Object.freeze([
  0x4f5559, // wet dark sea cobble base
  0x5c6368,
  0x6b7276,
  0x787f82,
  0x878d8e,
  0x969b99,
  0xa5a9a4,
  0xb5b7af, // salt-bleached cobble crown
]);

const FOLIAGE_PALETTE = Object.freeze([
  0x2c422f, // 0 deep shadowed sheath
  0x365037, // 1 cool pine-sage base
  0x415f3d, // 2 coastal olive-green
  0x4d6d43, // 3 sea-grass mid dark
  0x597a47, // 4 marram mid green
  0x66874b, // 5 fresh blade green
  0x749450, // 6 warm green-olive
  0x84a056, // 7 sunlit sage-lime
  0x96ab5d, // 8 yellow-green transition
  0xa8b566, // 9 pale olive-gold
  0xb9bf70, // 10 straw-green tip
  0xc8c77a, // 11 golden marram
  0xd4cf86, // 12 bleached dune straw
  0xdfd796, // 13 sunlit seed plume
]);

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 31) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function duneHeight(x, z, cx, cz) {
  const dx = (x - cx) / 17.5;
  const dz = (z - cz) / 14.5;
  const r2 = dx * dx + dz * dz;
  if (r2 >= 1.18) return -1;

  const mainLobe = Math.max(0, 1 - r2) ** 1.35 * 7.8;
  const subLobe = Math.exp(-(((x - (cx + 7.5)) / 8.5) ** 2 + ((z - (cz - 4.0)) / 7.5) ** 2)) * 3.8;
  const windTail = Math.exp(-(((x - (cx - 9.0)) / 9.5) ** 2 + ((z - (cz + 4.5)) / 7.0) ** 2)) * 2.5;
  const ripple = Math.sin(x * 0.58 + z * 0.24 + Math.sin(z * 0.19) * 1.4) * 0.62;
  const h = mainLobe + subLobe + windTail + ripple * Math.max(0, 1 - r2 * 0.72);
  return h < 0.25 ? -1 : Math.round(h);
}

function placeCobble(g, cx, cy, cz, rx, ry, rz, seed) {
  const ix = Math.ceil(rx) + 1;
  const iy = Math.ceil(ry) + 1;
  const iz = Math.ceil(rz) + 1;
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        const bump = (hash3(dx + seed, dy, dz - seed, 19) - 0.5) * 0.18;
        if (nx * nx + ny * ny + nz * nz <= 1.0 + bump) {
          const vx = Math.round(cx + dx);
          const vy = Math.round(cy + dy);
          const vz = Math.round(cz + dz);
          if (vy < 0 || !g.inBounds(vx, vy, vz)) continue;
          const sun = (ny * 0.55 + nx * 0.25 - nz * 0.15 + 0.5);
          const idx = Math.max(0, Math.min(STONE_PALETTE.length - 1, Math.floor(sun * STONE_PALETTE.length + (hash3(vx, vy, vz, seed) - 0.5) * 1.2)));
          g.set(vx, vy, vz, STONE_PALETTE[idx], 'stone');
        }
      }
    }
  }
}

function addGrassBlade(g, bx, by, bz, dirX, dirZ, height, arch, hasPlume, seed) {
  const steps = Math.max(10, Math.ceil(height * 1.6));
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const sway = Math.pow(t, 1.85) * arch;
    const curl = Math.sin(t * Math.PI) * 0.35 * (seed % 2 === 0 ? 1 : -1);
    const px = bx + dirX * sway - dirZ * curl;
    const pz = bz + dirZ * sway + dirX * curl;
    const py = by + t * height - Math.pow(t, 2.7) * (arch * 0.42);
    pts.push([px, py, pz]);
  }

  for (let i = 0; i < pts.length - 1; i += 1) {
    const t = i / (pts.length - 1);
    let idx;
    if (t < 0.2) idx = Math.min(2, Math.floor(t * 14));
    else if (t < 0.55) idx = 2 + Math.floor((t - 0.2) / 0.35 * 5);
    else if (t < 0.85) idx = 7 + Math.floor((t - 0.55) / 0.30 * 4);
    else idx = hasPlume ? 12 + (i % 2) : 10 + Math.min(2, Math.floor((t - 0.85) / 0.15 * 3));
    const col = FOLIAGE_PALETTE[Math.max(0, Math.min(FOLIAGE_PALETTE.length - 1, idx))];
    strand(g, [pts[i], pts[i + 1]], col, 0, 'foliage');
    if (t < 0.35) {
      // Slightly thicker sheath near the rooted base
      const [px, py, pz] = pts[i];
      g.set(Math.round(px), Math.round(py) + 1, Math.round(pz), FOLIAGE_PALETTE[Math.max(0, idx - 1)], 'foliage');
    }
  }

  if (hasPlume) {
    const tip = pts[pts.length - 1];
    const tx = Math.round(tip[0]);
    const ty = Math.round(tip[1]);
    const tz = Math.round(tip[2]);
    g.set(tx, ty + 1, tz, FOLIAGE_PALETTE[13], 'foliage');
    g.set(tx + (dirX >= 0 ? 1 : -1), ty, tz, FOLIAGE_PALETTE[12], 'foliage');
    g.set(tx, ty - 1, tz + (dirZ >= 0 ? 1 : -1), FOLIAGE_PALETTE[11], 'foliage');
  }
}

function addMarramTuft(g, cx, baseY, cz, bladeCount, scale, seed) {
  // Compact root crown tucked into sand
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (dx * dx + dz * dz <= 2) {
        g.set(cx + dx, Math.max(0, baseY - 1), cz + dz, FOLIAGE_PALETTE[0], 'foliage');
        g.set(cx + dx, Math.max(0, baseY), cz + dz, FOLIAGE_PALETTE[1], 'foliage');
      }
    }
  }

  const windBiasX = 0.28;
  const windBiasZ = -0.18;

  for (let b = 0; b < bladeCount; b += 1) {
    const angle = (b / bladeCount) * Math.PI * 2 + hash2(b, seed, 53) * 0.55;
    let dx = Math.cos(angle) + windBiasX;
    let dz = Math.sin(angle) + windBiasZ;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;

    const rOff = (hash2(b, seed, 71) > 0.45 ? 1 : 0);
    const sx = cx + Math.round(dx * rOff);
    const sz = cz + Math.round(dz * rOff);
    const height = (11 + hash2(b, seed, 89) * 10) * scale;
    const arch = (4.5 + hash2(b, seed, 103) * 6.5) * scale;
    const hasPlume = b % 3 === 0 && hash2(b, seed, 127) > 0.28;
    addGrassBlade(g, sx, baseY, sz, dx, dz, height, arch, hasPlume, seed + b);
  }
}

export function build(opts = {}) {
  const g = grid(46, 32, 42, VOXEL_SIZE);
  const cx = 23;
  const cz = 21;

  // 1. Sculpt wind-rippled sand dune hummock grounded cleanly at y = 0
  const surfaceY = new Int16Array(g.dimX * g.dimZ);
  surfaceY.fill(-1);

  for (let z = 0; z < g.dimZ; z += 1) {
    for (let x = 0; x < g.dimX; x += 1) {
      const h = duneHeight(x, z, cx, cz);
      if (h < 0) continue;
      surfaceY[z * g.dimX + x] = h;
      const slopeX = (duneHeight(x + 1, z, cx, cz) - duneHeight(x - 1, z, cx, cz)) * 0.5;
      const ripple = Math.sin(x * 0.58 + z * 0.24 + Math.sin(z * 0.19) * 1.4);
      for (let y = 0; y <= h; y += 1) {
        const topFactor = y === h ? 0.22 : (y / Math.max(1, h)) * 0.15;
        const sun = 0.42 + ripple * 0.22 - slopeX * 0.12 + topFactor + (hash3(x, y, z, 41) - 0.5) * 0.08;
        const idx = Math.max(0, Math.min(SAND_PALETTE.length - 1, Math.floor(sun * SAND_PALETTE.length)));
        g.set(x, y, z, SAND_PALETTE[idx], 'sand');
      }
    }
  }

  // 2. Anchor weathered sea cobbles & coastal pebbles along the dune skirt
  const cobbles = [
    [14, 1, 23, 3.6, 2.2, 2.8, 11],
    [19, 1, 28, 2.6, 1.7, 2.3, 23],
    [31, 1, 24, 3.2, 2.0, 2.5, 37],
    [29, 2, 16, 2.8, 1.8, 2.4, 49],
    [18, 2, 13, 2.4, 1.6, 2.1, 61],
    [25, 1, 30, 1.9, 1.2, 1.7, 73],
    [34, 1, 20, 2.0, 1.3, 1.8, 83],
    [12, 1, 19, 1.8, 1.2, 1.6, 97],
  ];
  for (const [x, y, z, rx, ry, rz, seed] of cobbles) {
    const sy = surfaceY[Math.min(g.dimZ - 1, z) * g.dimX + Math.min(g.dimX - 1, x)];
    placeCobble(g, x, Math.max(y, sy > 0 ? Math.floor(sy * 0.45) : 1), z, rx, ry, rz, seed);
  }

  // Scatter small grounded pebbles across the sand skirts
  const pebbles = [
    [16, 27], [22, 29], [28, 28], [33, 26], [35, 22], [11, 22], [15, 16], [23, 11], [32, 14],
  ];
  for (let i = 0; i < pebbles.length; i += 1) {
    const [px, pz] = pebbles[i];
    const py = surfaceY[pz * g.dimX + px];
    if (py >= 0) {
      g.set(px, py, pz, STONE_PALETTE[2 + (i % 5)], 'stone');
      g.set(px + 1, py, pz, STONE_PALETTE[3 + (i % 4)], 'stone');
    }
  }

  // 3. Rooted marram grass tufts bursting from crest and flanks
  const tufts = [
    [cx, cz, 11, 1.12, 101],
    [cx + 6, cz - 3, 9, 0.96, 131],
    [cx - 6, cz + 2, 9, 0.92, 157],
    [cx + 2, cz + 5, 7, 0.80, 181],
    [cx - 3, cz - 5, 7, 0.84, 211],
    [cx + 9, cz + 2, 6, 0.72, 241],
    [cx - 9, cz - 2, 6, 0.70, 271],
  ];
  for (const [tx, tz, count, scale, seed] of tufts) {
    const sy = surfaceY[tz * g.dimX + tx];
    const baseY = sy >= 0 ? sy : 1;
    addMarramTuft(g, tx, baseY, tz, count, scale, seed);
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
  name: 'Dune Marram Grass Tuft Cluster',
  nameZh: '沙丘滨草与鹅卵石簇',
  category: 'flora',
  subGroup: 'coastal_flora',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
