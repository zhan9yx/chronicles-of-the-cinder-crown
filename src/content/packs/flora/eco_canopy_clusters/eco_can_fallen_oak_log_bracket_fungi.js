/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_fallen_oak_log_bracket_fungi.js
 * Wave BLD-ECO-CANOPY-24 (Seat C02):
 * `eco_can_fallen_oak_log_bracket_fungi` - Fallen Hollow Oak Log with Bracket Fungi.
 *
 * True-scale (0.0625m/voxel) weathered hollow-ended fallen oak trunk half-sunk
 * in mossy woodland soil with tiered cream-and-rust shelf bracket fungi, lush
 * emerald/olive moss cap, embedded stones, and sprouting woodland ferns.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_fallen_oak_log_bracket_fungi';
const VOXEL_SIZE = 0.0625;
const DIM_X = 72;
const DIM_Y = 32;
const DIM_Z = 44;
const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'stone', 'sand', 'snow'];

const hash3 = (x, y, z, seed = 31) => {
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

const SOIL_PAL = [0x392b20, 0x453427, 0x4f3c2d, 0x31241b, 0x584231];
const LITTER_PAL = [0x6e492c, 0x7e5432, 0x5f3e26, 0x8b6038];
const STONE_PAL = [0x646863, 0x737771, 0x565a55, 0x81847e];

const BARK_DARK = [0x3a2d24, 0x45362b, 0x32261e, 0x4f3e31];
const BARK_MID = [0x594637, 0x644f3e, 0x6f5845, 0x514032];
const BARK_SILVER = [0x7c7064, 0x897c6f, 0x6e6358, 0x94877a];

const ENDGRAIN_OUTER = [0x8f6b47, 0x9c764f, 0x7e5d3d, 0xa68158];
const ENDGRAIN_INNER = [0x5c3f28, 0x4c3320, 0x6a492e, 0x3b2618];

// Tiered shelf bracket fungi palettes (cream rim + rust/ochre bands)
const FUNGI_CREAM = [0xeadbc5, 0xf2e6d3, 0xdfd0b9];
const FUNGI_OCHRE = [0xc98f4d, 0xb87b3c, 0xd49d5a];
const FUNGI_RUST = [0x8d4425, 0x78361c, 0x9e502d, 0x662c16];

// Rich sunlit/shaded moss and sprouting fern palette (14+ distinct tones)
const MOSS_DEEP = [0x26461d, 0x2f5423, 0x386129, 0x416e2f];
const MOSS_SUN = [0x4e7e36, 0x5a8c3d, 0x689a44, 0x76a84c];
const FERN_DARK = [0x24471e, 0x2e5525, 0x39642b];
const FERN_MID = [0x477732, 0x54863a, 0x629642];
const FERN_LIGHT = [0x72a64b, 0x81b554, 0x90c25d];

function trunkCenter(x) {
  const t = (x - 5) / 60;
  const z = 22 + Math.sin(t * Math.PI * 1.15 - 0.3) * 2.6;
  const y = 9.0 + Math.sin(t * Math.PI) * 1.1 - t * 1.4;
  return { y, z, t };
}

function trunkRadius(x) {
  const t = Math.max(0, Math.min(1, (x - 5) / 60));
  const flare = t < 0.14 ? (0.14 - t) * 18.0 : 0;
  return 7.8 - t * 1.55 + flare;
}

function stampBracketFan(g, ax, ay, az, outDirZ, radius, thick, seed) {
  const stepsR = Math.ceil(radius);
  for (let dz = 0; dz <= stepsR; dz += 1) {
    const t = dz / Math.max(1, radius);
    const halfSpan = Math.sin(Math.pow(t, 0.58) * Math.PI * 0.88) * radius * 0.95 + 0.6;
    for (let dx = -Math.ceil(halfSpan); dx <= Math.ceil(halfSpan); dx += 1) {
      const dist = Math.hypot(dx * 0.85, dz);
      if (dist > radius + 0.25) continue;
      const frac = dist / Math.max(1, radius);
      const wave = Math.sin(Math.atan2(dx, dz + 0.1) * 3.0 + seed) * 0.3;
      const yy = Math.round(ay + (1 - frac) * 0.5 + wave * 0.35);
      const xx = Math.round(ax + dx);
      const zz = Math.round(az + outDirZ * dz);
      if (!g.inBounds(xx, yy, zz)) continue;

      let col;
      let mat;
      if (frac > 0.78) {
        col = pick(FUNGI_CREAM, xx, yy, zz, seed);
        mat = 'snow';
      } else if (frac > 0.52) {
        col = (Math.floor(frac * 9) & 1)
          ? pick(FUNGI_OCHRE, xx, yy, zz, seed + 3)
          : pick(FUNGI_CREAM, xx, yy, zz, seed + 5);
        mat = 'sand';
      } else {
        col = pick(FUNGI_RUST, xx, yy, zz, seed + 9);
        mat = 'timber';
      }
      g.set(xx, yy, zz, col, mat);
      if (thick > 1 && frac < 0.65 && g.inBounds(xx, yy - 1, zz)) {
        g.set(xx, yy - 1, zz, pick(FUNGI_CREAM, xx, yy - 1, zz, seed + 11), 'sand');
      }
    }
  }
}

function buildSmallFern(g, bx, by, bz, ang, len, rise, seed) {
  const dx = Math.cos(ang);
  const dz = Math.sin(ang);
  const rx = -dz;
  const rz = dx;
  const segs = Math.max(6, Math.round(len * 1.1));
  let prev = [Math.round(bx), Math.round(by), Math.round(bz)];
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const fx = bx + dx * t * len;
    const fz = bz + dz * t * len;
    const fy = by + Math.sin(t * Math.PI * 0.8) * rise - t * t * (rise * 0.55);
    const cur = [Math.round(fx), Math.round(fy), Math.round(fz)];
    const col = t < 0.35
      ? pick(FERN_DARK, cur[0], cur[1], cur[2], seed)
      : t < 0.72
        ? pick(FERN_MID, cur[0], cur[1], cur[2], seed + 1)
        : pick(FERN_LIGHT, cur[0], cur[1], cur[2], seed + 2);
    strand(g, [prev, cur], col, 0, 'foliage');
    prev = cur;

    if (t >= 0.2 && t <= 0.92) {
      const pLen = Math.max(1, Math.round(Math.sin(t * Math.PI) * 2.5));
      for (const side of [-1, 1]) {
        for (let p = 1; p <= pLen; p += 1) {
          const px = Math.round(fx + rx * side * p);
          const py = Math.round(fy);
          const pz = Math.round(fz + rz * side * p);
          if (g.inBounds(px, py, pz)) {
            g.set(px, py, pz, col, 'foliage');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  // 1. Woodland soil bed grounded at y = 0, banking up against the half-sunk trunk
  for (let z = 3; z < DIM_Z - 3; z += 1) {
    for (let x = 2; x < DIM_X - 2; x += 1) {
      const tc = trunkCenter(x);
      const dx = (x - 36) / 33.5;
      const dz = (z - tc.z) / 16.5;
      const r2 = dx * dx + dz * dz;
      const wob = 0.12 * Math.sin(x * 0.22 + 0.4) * Math.cos(z * 0.26);
      if (r2 > 1.0 + wob) continue;
      const distLog = Math.abs(z - tc.z);
      const bank = Math.max(0, 1 - distLog / 12.0) * 3.8;
      const outer = Math.max(0, 1 - r2) * 2.6;
      const h = Math.max(0, Math.round(bank + outer + 0.5 * Math.sin(x * 0.3 + z * 0.25)));
      for (let y = 0; y <= h; y += 1) {
        if (y === h && hash3(x, y, z, 37) > 0.48) {
          g.set(x, y, z, pick(MOSS_DEEP, x, y, z, 41), 'foliage');
        } else if (y === h && hash3(x, y, z, 43) > 0.72) {
          g.set(x, y, z, pick(LITTER_PAL, x, y, z, 47), 'soil');
        } else {
          g.set(x, y, z, pick(SOIL_PAL, x, y, z, 23), 'soil');
        }
      }
    }
  }

  // 2. Embedded mossy granite stones
  const stones = [
    { x: 14, y: 2, z: 33, rx: 4.5, ry: 2.8, rz: 3.4 },
    { x: 52, y: 2, z: 12, rx: 4.2, ry: 2.5, rz: 3.3 },
    { x: 35, y: 2, z: 35, rx: 3.6, ry: 2.2, rz: 2.9 },
  ];
  for (const s of stones) {
    g.ellipsoid(s.x, s.y, s.z, s.rx, s.ry, s.rz, (x, y, z) =>
      y > s.y + 1.0 && hash3(x, y, z, 61) > 0.45
        ? pick(MOSS_SUN, x, y, z, 67)
        : pick(STONE_PAL, x, y, z, 71), 'stone');
  }

  // 3. Weathered hollow fallen oak trunk along X = 6..65
  const xStart = 6;
  const xEnd = 65;
  for (let x = xStart; x <= xEnd; x += 1) {
    const tc = trunkCenter(x);
    const rOuter = trunkRadius(x);
    const endJagStart = Math.round(Math.sin(x * 0.4) * 1.1);
    const hollowR = Math.max(2.6, rOuter * 0.50);

    for (let y = Math.floor(tc.y - rOuter - 2); y <= Math.ceil(tc.y + rOuter + 2); y += 1) {
      if (y < 0 || y >= DIM_Y) continue;
      for (let z = Math.floor(tc.z - rOuter - 2); z <= Math.ceil(tc.z + rOuter + 2); z += 1) {
        if (z < 0 || z >= DIM_Z) continue;
        const dy = y - tc.y;
        const dz = z - tc.z;
        const ang = Math.atan2(dy, dz);

        // Deep furrowed bark ridge modulation
        const furrow = 0.52 * Math.sin(ang * 11 + x * 0.08) + 0.25 * Math.cos(ang * 7 - x * 0.14);
        const effOuter = rOuter + furrow;
        const dist = Math.hypot(dy, dz);
        if (dist > effOuter) continue;

        // Jagged splintered ends
        if (x < xStart + 3 && Math.sin(ang * 5 + 0.4) > (x - xStart) * 0.55 - 0.1) continue;
        if (x > xEnd - 3 && Math.cos(ang * 6 - 0.2) > (xEnd - x) * 0.55 - 0.1) continue;

        // Hollow decayed interior visible through both ends
        const isEndZone = x < xStart + 18 || x > xEnd - 18;
        const isHollow = dist < hollowR + 0.35 * Math.sin(ang * 4 + x * 0.2 + endJagStart);
        if (isHollow && isEndZone) continue;

        const isEndFace = x <= xStart + 2 || x >= xEnd - 2;
        const isInnerWall = dist < hollowR + 1.5;

        if (isEndFace || isInnerWall) {
          const col = dist > rOuter * 0.72
            ? pick(ENDGRAIN_OUTER, x, y, z, 83)
            : pick(ENDGRAIN_INNER, x, y, z, 89);
          g.set(x, y, z, col, 'endgrain');
        } else {
          // Sun-bleached silvered oak bark on upper flank, dark furrowed bark on lower sides
          const topFrac = dy / Math.max(1, effOuter);
          const col = topFrac > 0.48
            ? pick(BARK_SILVER, x, y, z, 97)
            : topFrac > -0.15
              ? pick(BARK_MID, x, y, z, 101)
              : pick(BARK_DARK, x, y, z, 103);
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

  // 4. Broken gnarled buttress root flare at left end (x = 4..10)
  const rootDirs = [
    [[9, 9, 25], [4, 5, 29], [2, 1, 31]],
    [[9, 10, 17], [5, 5, 13], [3, 1, 11]],
    [[8, 16, 21], [5, 20, 22], [3, 21, 24]],
  ];
  for (let i = 0; i < rootDirs.length; i += 1) {
    strand(g, rootDirs[i], (x, y, z) => pick(BARK_DARK, x, y, z, 113 + i), 1, 'timber');
  }

  // Broken branch snags jutting organically from mid-log
  strand(g, [[28, 14, 20], [29, 20, 18], [31, 23, 17]], (x, y, z) => pick(BARK_MID, x, y, z, 127), 1, 'timber');
  strand(g, [[46, 13, 25], [48, 18, 28], [49, 20, 29]], (x, y, z) => pick(BARK_MID, x, y, z, 131), 1, 'timber');

  // 5. Lush emerald/olive moss cap draped along top ridge of trunk
  for (let x = 10; x <= 61; x += 1) {
    const tc = trunkCenter(x);
    const r = trunkRadius(x);
    for (let z = Math.floor(tc.z - r * 0.72); z <= Math.ceil(tc.z + r * 0.72); z += 1) {
      const dz = z - tc.z;
      const topPatch = Math.sin(x * 0.19) * Math.cos(dz * 0.34) + 0.35;
      if (topPatch < 0.08 && Math.abs(dz) > r * 0.25) continue;
      // Find topmost solid log voxel at (x, z)
      for (let y = DIM_Y - 2; y >= 4; y -= 1) {
        if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z)) {
          const sun = hash3(x, y, z, 137);
          const col = sun > 0.45 ? pick(MOSS_SUN, x, y, z, 139) : pick(MOSS_DEEP, x, y, z, 149);
          g.set(x, y + 1, z, col, 'foliage');
          if (topPatch > 0.62 && hash3(x, y + 2, z, 151) > 0.45) {
            g.set(x, y + 2, z, pick(MOSS_SUN, x, y + 2, z, 157), 'foliage');
          }
          break;
        }
      }
    }
  }

  // 6. Tiered shelf bracket fungi clusters along both flanks of the trunk
  const fungiClusters = [
    // Front (+Z) tiers
    { x: 19, yOff: 1.5, side: 1, r: 4.5, thick: 2, seed: 21 },
    { x: 22, yOff: -1.0, side: 1, r: 5.2, thick: 2, seed: 25 },
    { x: 26, yOff: 0.6, side: 1, r: 3.8, thick: 1, seed: 29 },
    { x: 37, yOff: 2.0, side: 1, r: 4.2, thick: 2, seed: 33 },
    { x: 40, yOff: -0.5, side: 1, r: 4.9, thick: 2, seed: 37 },
    { x: 43, yOff: 1.2, side: 1, r: 3.6, thick: 1, seed: 41 },
    { x: 54, yOff: 0.4, side: 1, r: 3.4, thick: 1, seed: 45 },
    // Back (-Z) tiers
    { x: 24, yOff: 1.2, side: -1, r: 4.6, thick: 2, seed: 51 },
    { x: 28, yOff: -0.8, side: -1, r: 4.0, thick: 1, seed: 55 },
    { x: 45, yOff: 1.6, side: -1, r: 4.8, thick: 2, seed: 59 },
    { x: 49, yOff: -0.4, side: -1, r: 3.7, thick: 1, seed: 63 },
  ];
  for (const fc of fungiClusters) {
    const tc = trunkCenter(fc.x);
    const r = trunkRadius(fc.x);
    const anchorZ = Math.round(tc.z + fc.side * (r - 1.2));
    const anchorY = Math.round(tc.y + fc.yOff);
    stampBracketFan(g, fc.x, anchorY, anchorZ, fc.side, fc.r, fc.thick, fc.seed);
  }

  // 7. Sprouting woodland fern fronds from moss crevices & log flanks
  const fernSpots = [
    { x: 16, z: 22, ang: 0.8, len: 10, rise: 10, seed: 301 },
    { x: 17, z: 23, ang: 2.2, len: 9, rise: 8.5, seed: 307 },
    { x: 16, z: 21, ang: 4.4, len: 8.5, rise: 8, seed: 311 },
    { x: 34, z: 22, ang: 0.4, len: 11, rise: 11, seed: 313 },
    { x: 35, z: 23, ang: 2.8, len: 9.5, rise: 9, seed: 317 },
    { x: 34, z: 21, ang: 5.1, len: 9, rise: 9, seed: 331 },
    { x: 51, z: 22, ang: 1.5, len: 8, rise: 7.5, seed: 337 },
    { x: 52, z: 23, ang: 3.9, len: 8.5, rise: 8, seed: 347 },
  ];
  for (const fs of fernSpots) {
    let baseY = 12;
    for (let y = DIM_Y - 2; y >= 2; y -= 1) {
      if (g.isSolid(fs.x, y, fs.z)) {
        baseY = y;
        break;
      }
    }
    buildSmallFern(g, fs.x, baseY, fs.z, fs.ang, fs.len, fs.rise, fs.seed);
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  const g = buildGrid();
  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'deadwood',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    voxelSizeMeters: VOXEL_SIZE,
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Fallen Hollow Oak Log with Bracket Fungi',
  nameZh: '倒伏橡木枯干与层孔菌',
  category: 'flora',
  subGroup: 'deadwood',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
