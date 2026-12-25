/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_bramble_blackberry_thicket.js
 * Wave BLD-ECO-CANOPY-24 (Seat C02):
 * `eco_can_bramble_blackberry_thicket` - Woodland Bramble Blackberry Thicket.
 *
 * True-scale (0.0625m/voxel) arching thorny bramble thicket rooted into forest
 * humus with layered serrated foliage sprays, pale blossoms, and dark
 * purple-black blackberry drupelet clusters.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_bramble_blackberry_thicket';
const VOXEL_SIZE = 0.0625;
const DIM_X = 64;
const DIM_Y = 38;
const DIM_Z = 56;
const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'stone', 'sand', 'snow'];

const hash3 = (x, y, z, seed = 13) => {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const pick = (arr, x, y, z, seed = 7) =>
  arr[Math.min(arr.length - 1, Math.floor(hash3(x, y, z, seed) * arr.length))];

const SOIL_PAL = [0x3b2c20, 0x453426, 0x4e3b2b, 0x34261c, 0x574230, 0x2f2319];
const LITTER_PAL = [0x6b472a, 0x7c5330, 0x5d3d25, 0x8a5f36];
const STONE_PAL = [0x6a6d68, 0x787b75, 0x5b5f5a, 0x858780, 0x4f544f];
const CANE_PAL = [0x4c2f27, 0x5c372d, 0x412c22, 0x673c2f, 0x4b422a, 0x583428];
const THORN_PAL = [0x82553a, 0x744732, 0x916446];

// Rich sunlit/shaded woodland foliage palette (16 distinct tones)
const LEAF_DEEP = [0x1c3618, 0x213e1c, 0x264620, 0x2b4e23];
const LEAF_MID = [0x325a28, 0x39632c, 0x416d30, 0x497634];
const LEAF_SUN = [0x538238, 0x5d8e3e, 0x689a43, 0x74a64a];
const LEAF_TIP = [0x82b250, 0x8ebd57, 0x4d7330, 0x618739];
const MOSS_PAL = [0x2f4e22, 0x395c28, 0x446a2f, 0x4f7835, 0x5b853c];

const BERRY_RIPE = [0x1b0f21, 0x26132e, 0x32183a, 0x3f1d45];
const BERRY_TURNING = [0x5b1d34, 0x732339, 0x862b3b];
const BLOSSOM_PAL = [0xf2ece5, 0xebd9de, 0xf7f2ec, 0xe7d1d8];
const STAMEN_PAL = [0xd8b45a, 0xe3c36a];

function leafColor(x, y, z, distFromCrown, maxY) {
  const sun = Math.max(0, Math.min(1,
    (y / Math.max(1, maxY)) * 0.62 +
    (distFromCrown / 26) * 0.24 +
    hash3(x, y, z, 91) * 0.28 - 0.14
  ));
  if (sun < 0.28) return pick(LEAF_DEEP, x, y, z, 11);
  if (sun < 0.56) return pick(LEAF_MID, x, y, z, 19);
  if (sun < 0.80) return pick(LEAF_SUN, x, y, z, 29);
  return pick(LEAF_TIP, x, y, z, 37);
}

function setLeaf(g, x, y, z, crownDist, maxY) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  if (g.isSolid(ix, iy, iz)) return;
  g.set(ix, iy, iz, leafColor(ix, iy, iz, crownDist, maxY), 'foliage');
}

function stampLeafSpray(g, px, py, pz, dirX, dirZ, scale, crownDist, maxY) {
  const len = Math.hypot(dirX, dirZ) || 1;
  const fx = dirX / len;
  const fz = dirZ / len;
  const rx = -fz;
  const rz = fx;
  const steps = Math.max(3, Math.round(4 * scale));

  // Central leaf petiole connected directly to cane point
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const arch = Math.sin(t * Math.PI) * 0.9 - t * 0.7;
    const lx = px + fx * t * 3.6 * scale;
    const ly = py + arch;
    const lz = pz + fz * t * 3.6 * scale;
    setLeaf(g, lx, ly, lz, crownDist + t * 2, maxY);

    // Serrated lateral leaflet pair fanning out
    if (s >= 1 && s <= steps) {
      const wing = (1.3 + Math.sin(t * Math.PI) * 1.6) * scale;
      for (const side of [-1, 1]) {
        const wSteps = Math.max(1, Math.round(wing));
        for (let w = 1; w <= wSteps; w += 1) {
          const wt = w / wSteps;
          const serrate = (w & 1) ? 0.25 : -0.15;
          const sx = lx + rx * side * w * 0.9 + fx * serrate;
          const sy = ly + (1 - wt) * 0.35 - wt * 0.3;
          const sz = lz + rz * side * w * 0.9 + fz * serrate;
          setLeaf(g, sx, sy, sz, crownDist + w + t * 2, maxY);
          // Slight serrated outer fringe voxel for crisp organic silhouette
          if (w === wSteps && hash3(Math.round(sx), Math.round(sy), Math.round(sz), 43) > 0.38) {
            setLeaf(g, sx + fx * 0.8, sy - 0.1, sz + fz * 0.8, crownDist + w + 2, maxY);
          }
        }
      }
    }
  }
}

function stampBerryCluster(g, x, y, z, seed) {
  const bx = Math.round(x);
  const by = Math.round(y);
  const bz = Math.round(z);
  // Short green stalk connecting to cane
  g.set(bx, by, bz, pick(LEAF_DEEP, bx, by, bz, seed), 'foliage');
  if (g.inBounds(bx, by - 1, bz)) {
    g.set(bx, by - 1, bz, pick(LEAF_MID, bx, by - 1, bz, seed + 1), 'foliage');
  }
  const offsets = [
    [0, -2, 0], [1, -2, 0], [-1, -2, 0], [0, -2, 1], [0, -2, -1],
    [0, -3, 0], [1, -3, 0], [0, -3, 1],
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const [ox, oy, oz] = offsets[i];
    const px = bx + ox;
    const py = by + oy;
    const pz = bz + oz;
    if (!g.inBounds(px, py, pz)) continue;
    const r = hash3(px, py, pz, seed + i * 3);
    const col = r < 0.72
      ? pick(BERRY_RIPE, px, py, pz, seed + 5)
      : pick(BERRY_TURNING, px, py, pz, seed + 9);
    g.set(px, py, pz, col, 'foliage');
  }
}

function stampBlossom(g, x, y, z, seed) {
  const bx = Math.round(x);
  const by = Math.round(y);
  const bz = Math.round(z);
  if (!g.inBounds(bx, by, bz)) return;
  g.set(bx, by, bz, pick(STAMEN_PAL, bx, by, bz, seed), 'sand');
  const petals = [
    [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
    [1, 1, 0], [0, 1, -1],
  ];
  for (let i = 0; i < petals.length; i += 1) {
    const [ox, oy, oz] = petals[i];
    if (i >= 4 && hash3(bx + ox, by + oy, bz + oz, seed) < 0.5) continue;
    const px = bx + ox;
    const py = by + oy;
    const pz = bz + oz;
    if (g.inBounds(px, py, pz)) {
      g.set(px, py, pz, pick(BLOSSOM_PAL, px, py, pz, seed + i), 'snow');
    }
  }
}

function buildGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  const cx = 32;
  const cz = 28;

  // 1. Forest soil mound solidly grounded at y = 0
  for (let z = 3; z < DIM_Z - 3; z += 1) {
    for (let x = 3; x < DIM_X - 3; x += 1) {
      const dx = (x - cx) / 25.0;
      const dz = (z - cz) / 22.0;
      const r2 = dx * dx + dz * dz;
      const wobble = 0.14 * Math.sin(x * 0.24 + 0.5) * Math.cos(z * 0.28 - 0.3)
        + 0.08 * Math.sin((x + z) * 0.19);
      if (r2 > 1.0 + wobble) continue;
      const dome = Math.max(0, 1 - r2 / (1.0 + wobble));
      const h = Math.max(0, Math.round(dome * 6.5 + 0.7 * Math.sin(x * 0.35) * Math.cos(z * 0.31)));
      for (let y = 0; y <= h; y += 1) {
        if (y === h && hash3(x, y, z, 51) > 0.52 && dome > 0.2) {
          g.set(x, y, z, pick(MOSS_PAL, x, y, z, 61), 'foliage');
        } else if (y === h && hash3(x, y, z, 71) > 0.72) {
          g.set(x, y, z, pick(LITTER_PAL, x, y, z, 73), 'soil');
        } else {
          g.set(x, y, z, pick(SOIL_PAL, x, y, z, 23), 'soil');
        }
      }
    }
  }

  // 2. Half-buried weathered woodland stones anchored at y = 0
  const stones = [
    { x: 18, y: 2, z: 22, rx: 4.2, ry: 2.6, rz: 3.4 },
    { x: 47, y: 2, z: 33, rx: 4.6, ry: 2.9, rz: 3.8 },
    { x: 28, y: 2, z: 41, rx: 3.4, ry: 2.2, rz: 2.8 },
    { x: 41, y: 2, z: 15, rx: 3.2, ry: 2.1, rz: 2.9 },
  ];
  for (const s of stones) {
    g.ellipsoid(s.x, s.y, s.z, s.rx, s.ry, s.rz, (x, y, z) =>
      y > s.y + 1.2 && hash3(x, y, z, 83) > 0.68
        ? pick(MOSS_PAL, x, y, z, 89)
        : pick(STONE_PAL, x, y, z, 97), 'stone');
    // Ensure solid footing to y = 0
    for (let z = Math.floor(s.z - s.rz); z <= Math.ceil(s.z + s.rz); z += 1) {
      for (let x = Math.floor(s.x - s.rx); x <= Math.ceil(s.x + s.rx); x += 1) {
        if (g.inBounds(x, 1, z) && g.isSolid(x, 1, z) && !g.isSolid(x, 0, z)) {
          g.set(x, 0, z, pick(SOIL_PAL, x, 0, z, 101), 'soil');
        }
      }
    }
  }

  // 3. Dense basal foliage cushion anchoring thicket core
  const crowns = [
    { x: 30, z: 26, r: 9.5, h: 12 },
    { x: 37, z: 30, r: 8.2, h: 10 },
  ];
  for (const c of crowns) {
    g.ellipsoid(c.x, 7, c.z, c.r, c.h * 0.65, c.r * 0.9, (x, y, z) => {
      if (y < 3) return pick(SOIL_PAL, x, y, z, 107);
      return leafColor(x, y, z, Math.hypot(x - c.x, z - c.z), 28);
    }, 'foliage');
    // Ground woody crown core solidly into y = 0
    g.ellipsoid(c.x, 3, c.z, 4.2, 3.8, 3.8, (x, y, z) => pick(CANE_PAL, x, y, z, 109), 'timber');
  }

  // 4. Arching thorny bramble canes rooting from crowns outward (many re-rooting tips)
  const caneDefs = [
    { ox: 28, oz: 25, ang: 0.25, len: 25, h: 27, droop: 1.0, seed: 11 },
    { ox: 31, oz: 24, ang: 0.85, len: 23, h: 25, droop: 0.88, seed: 17 },
    { ox: 33, oz: 26, ang: 1.48, len: 22, h: 28, droop: 0.92, seed: 23 },
    { ox: 36, oz: 29, ang: 2.05, len: 24, h: 24, droop: 1.0, seed: 29 },
    { ox: 35, oz: 31, ang: 2.68, len: 25, h: 26, droop: 0.95, seed: 31 },
    { ox: 30, oz: 29, ang: 3.32, len: 24, h: 27, droop: 1.0, seed: 37 },
    { ox: 29, oz: 26, ang: 3.92, len: 22, h: 23, droop: 0.85, seed: 41 },
    { ox: 32, oz: 25, ang: 4.55, len: 21, h: 29, droop: 0.78, seed: 43 },
    { ox: 37, oz: 28, ang: 5.18, len: 22, h: 22, droop: 0.95, seed: 47 },
    { ox: 34, oz: 28, ang: 5.75, len: 23, h: 26, droop: 0.9, seed: 53 },
    { ox: 31, oz: 27, ang: 1.15, len: 16, h: 31, droop: 0.45, seed: 59 },
    { ox: 34, oz: 27, ang: 4.25, len: 15, h: 30, droop: 0.42, seed: 61 },
  ];

  const maxY = 33;
  for (const cane of caneDefs) {
    const pts = [];
    const segs = 12;
    const dx = Math.cos(cane.ang);
    const dz = Math.sin(cane.ang);
    const px = -dz;
    const pz = dx;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const sway = Math.sin(t * Math.PI * 1.4 + cane.seed) * 1.9;
      const x = Math.max(5, Math.min(DIM_X - 6, cane.ox + dx * t * cane.len + px * sway));
      const z = Math.max(5, Math.min(DIM_Z - 6, cane.oz + dz * t * cane.len + pz * sway));
      let y;
      if (cane.droop >= 0.9) {
        // Full arching cane re-rooting into the forest soil
        y = Math.max(2, Math.round(3 + Math.sin(t * Math.PI) * (cane.h - 3)));
      } else {
        // Sweeping upright cane arching downward near tip
        y = Math.max(4, Math.round(3 + Math.pow(Math.sin(t * Math.PI * 0.86), 0.72) * (cane.h - 3)));
      }
      pts.push([x, y, z]);
    }

    // Thick woody base + supercovered cane spine
    strand(g, pts.slice(0, 5), (x, y, z) => pick(CANE_PAL, x, y, z, cane.seed), 1, 'timber');
    strand(g, pts.slice(4), (x, y, z) => pick(CANE_PAL, x, y, z, cane.seed + 3), 0, 'timber');

    // Ground the root tip if re-rooting
    if (cane.droop >= 0.9) {
      const tip = pts[pts.length - 1];
      strand(g, [[tip[0], tip[1], tip[2]], [tip[0], 0, tip[2]]], (x, y, z) => pick(CANE_PAL, x, y, z, 77), 0, 'timber');
    }

    // Thorns along mid-cane
    for (let i = 2; i < pts.length - 1; i += 2) {
      const [bx, by, bz] = pts[i];
      const side = (i & 2) ? 1 : -1;
      const tx = Math.round(bx + px * side);
      const ty = Math.round(by - 0.2);
      const tz = Math.round(bz + pz * side);
      if (g.inBounds(tx, ty, tz) && !g.isSolid(tx, ty, tz)) {
        g.set(tx, ty, tz, pick(THORN_PAL, tx, ty, tz, cane.seed + i), 'timber');
      }
    }

    // Layered serrated leaf sprays along cane
    for (let i = 2; i < pts.length; i += 1) {
      const [bx, by, bz] = pts[i];
      const crownDist = Math.hypot(bx - cx, bz - cz);
      const scale = i > 3 && i < pts.length - 1 ? 1.15 : 0.92;
      const side = (i & 1) ? 1 : -1;
      stampLeafSpray(g, bx, by, bz, dx * 0.65 + px * side * 0.95, dz * 0.65 + pz * side * 0.95, scale, crownDist, maxY);
      if (i >= 4 && i <= pts.length - 2 && (i + cane.seed) % 2 === 0) {
        stampLeafSpray(g, bx, by + 1, bz, dx * 0.4 - px * side * 0.9, dz * 0.4 - pz * side * 0.9, scale * 0.9, crownDist, maxY);
      }
    }

    // Blackberry clusters hanging from outer arching nodes
    const berryIndices = [6, 8, 9];
    for (const bi of berryIndices) {
      if (bi < pts.length - 1 && hash3(bi, cane.seed, 17, 131) > 0.35) {
        const [bx, by, bz] = pts[bi];
        stampBerryCluster(g, bx, by - 1, bz, cane.seed * 7 + bi);
      }
    }

    // Delicate pale blossoms perched near upper cane arcs
    for (const fi of [4, 7, pts.length - 2]) {
      if (fi < pts.length && hash3(fi, cane.seed, 31, 149) > 0.46) {
        const [fx, fy, fz] = pts[fi];
        stampBlossom(g, fx, fy + 2, fz, cane.seed * 11 + fi);
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  const g = buildGrid();
  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'undergrowth',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    voxelSizeMeters: VOXEL_SIZE,
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Woodland Bramble Blackberry Thicket',
  nameZh: '林下黑莓荆棘灌木丛',
  category: 'flora',
  subGroup: 'undergrowth',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
