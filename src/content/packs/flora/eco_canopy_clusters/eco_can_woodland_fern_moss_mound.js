/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_woodland_fern_moss_mound.js
 * Wave BLD-ECO-CANOPY-24 (Seat C02):
 * `eco_can_woodland_fern_moss_mound` - Woodland Fern & Moss Humus Mound.
 *
 * True-scale (0.0625m/voxel) mossy humus mound with arching feathered woodland
 * fern fronds fanning organically from root crowns, shaded stones, fiddleheads,
 * and rich emerald/olive moss texture.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_woodland_fern_moss_mound';
const VOXEL_SIZE = 0.0625;
const DIM_X = 60;
const DIM_Y = 36;
const DIM_Z = 56;
const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'stone', 'sand', 'snow'];

const hash3 = (x, y, z, seed = 19) => {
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

const SOIL_PAL = [0x382a1e, 0x433224, 0x4e3a29, 0x302319, 0x574230];
const STONE_PAL = [0x60655f, 0x6f746d, 0x525752, 0x7c8079, 0x494e49];
const STEM_PAL = [0x3a4923, 0x465629, 0x4c4028, 0x33401e];

// 16+ distinct moss & feathered fern foliage tones
const MOSS_DEEP = [0x23421c, 0x2b4e22, 0x335a27, 0x3b662c];
const MOSS_BRIGHT = [0x467432, 0x518238, 0x5d8f3f, 0x6a9c46];
const FERN_SHADE = [0x22431d, 0x2a5022, 0x325d27, 0x3c6b2d];
const FERN_MID = [0x457832, 0x4f8538, 0x5b933f, 0x67a046];
const FERN_SUN = [0x74ad4d, 0x82b955, 0x90c45e, 0x5f9640];

function fernColor(x, y, z, t, heightFrac) {
  const sun = Math.max(0, Math.min(1,
    t * 0.48 + heightFrac * 0.36 + hash3(x, y, z, 67) * 0.24 - 0.10
  ));
  if (sun < 0.30) return pick(FERN_SHADE, x, y, z, 11);
  if (sun < 0.66) return pick(FERN_MID, x, y, z, 23);
  return pick(FERN_SUN, x, y, z, 31);
}

function buildFernFrond(g, baseX, baseY, baseZ, ang, length, rise, droop, widthScale, seed) {
  const dx = Math.cos(ang);
  const dz = Math.sin(ang);
  const rx = -dz;
  const rz = dx;
  const segs = Math.max(10, Math.round(length * 1.15));

  let prev = [Math.round(baseX), Math.round(baseY), Math.round(baseZ)];
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const archY = baseY + Math.sin(t * Math.PI * 0.78) * rise - Math.pow(t, 2.05) * droop;
    const reach = t * length;
    const sway = Math.sin(t * Math.PI + seed) * 0.55;
    const fx = baseX + dx * reach + rx * sway;
    const fz = baseZ + dz * reach + rz * sway;
    const fy = Math.max(2, archY);
    const cur = [Math.round(fx), Math.round(fy), Math.round(fz)];

    // Supercovered rachis (central spine) so every pinna stays connected
    const stemCol = t < 0.35 ? pick(STEM_PAL, cur[0], cur[1], cur[2], seed) : fernColor(cur[0], cur[1], cur[2], t, fy / 32);
    strand(g, [prev, cur], stemCol, 0, t < 0.22 ? 'timber' : 'foliage');
    prev = cur;

    // Feathered paired pinnae along frond blade (skipping bare lower stipe)
    if (t >= 0.16 && t <= 0.96) {
      const env = Math.sin(Math.pow((t - 0.14) / 0.84, 0.76) * Math.PI);
      const pinnaLen = Math.max(1, Math.round(env * 4.4 * widthScale));
      const tilt = 0.25 + (1 - env) * 0.25;
      for (const side of [-1, 1]) {
        for (let p = 1; p <= pinnaLen; p += 1) {
          const pt = p / Math.max(1, pinnaLen);
          const px = Math.round(fx + rx * side * p + dx * p * tilt);
          const py = Math.round(fy + (1 - pt) * 0.35 - pt * 0.45);
          const pz = Math.round(fz + rz * side * p + dz * p * tilt);
          if (g.inBounds(px, py, pz)) {
            g.set(px, py, pz, fernColor(px, py, pz, Math.min(1, t + pt * 0.2), py / 32), 'foliage');
          }
          // Wider sub-pinnule tooth near mid-frond for lush feathered silhouette
          if (pinnaLen >= 3 && p <= pinnaLen - 1 && (i % 2 === 0)) {
            const tx = Math.round(px + dx);
            const ty = py;
            const tz = Math.round(pz + dz);
            if (g.inBounds(tx, ty, tz) && !g.isSolid(tx, ty, tz)) {
              g.set(tx, ty, tz, fernColor(tx, ty, tz, Math.min(1, t + pt * 0.15), ty / 32), 'foliage');
            }
          }
        }
      }
    }
  }
}

function buildFiddlehead(g, bx, by, bz, ang, h, seed) {
  const dx = Math.cos(ang);
  const dz = Math.sin(ang);
  const pts = [];
  for (let i = 0; i <= 7; i += 1) {
    const t = i / 7;
    if (t < 0.65) {
      pts.push([bx + dx * t * 1.4, by + t * h * 1.15, bz + dz * t * 1.4]);
    } else {
      const ct = (t - 0.65) / 0.35;
      const curl = ct * Math.PI * 1.35;
      pts.push([
        bx + dx * (1.2 + Math.sin(curl) * 1.1),
        by + h * 0.78 + Math.cos(curl) * 1.1,
        bz + dz * (1.2 + Math.sin(curl) * 1.1),
      ]);
    }
  }
  strand(g, pts, (x, y, z) => pick(FERN_SUN, x, y, z, seed), 0, 'foliage');
}

function buildGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = [...CANONICAL_MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));

  const cx = 30;
  const cz = 28;

  // 1. Asymmetric woodland humus mound with velvet moss cap grounded at y = 0
  for (let z = 3; z < DIM_Z - 3; z += 1) {
    for (let x = 3; x < DIM_X - 3; x += 1) {
      const d1 = ((x - 27) / 20.5) ** 2 + ((z - 26) / 18.5) ** 2;
      const d2 = ((x - 39) / 14.5) ** 2 + ((z - 34) / 14.0) ** 2;
      const bump = 0.16 * Math.sin(x * 0.22) * Math.cos(z * 0.25)
        + 0.08 * Math.sin((x - z) * 0.21);
      const env = Math.max(0, 1.0 - d1 + bump * 0.7);
      const env2 = Math.max(0, 0.74 - d2 + bump * 0.5);
      const mound = Math.max(env, env2);
      if (mound <= 0.02) continue;

      const h = Math.max(0, Math.round(mound * 11.2));
      const mossThick = mound > 0.35 ? 2 : 1;
      for (let y = 0; y <= h; y += 1) {
        if (y >= h - mossThick + 1 && hash3(x, y, z, 41) > 0.10) {
          const bright = (y / 12) * 0.65 + hash3(x, y, z, 47) * 0.35;
          const col = bright > 0.56
            ? pick(MOSS_BRIGHT, x, y, z, 53)
            : pick(MOSS_DEEP, x, y, z, 59);
          g.set(x, y, z, col, 'foliage');
        } else {
          g.set(x, y, z, pick(SOIL_PAL, x, y, z, 29), 'soil');
        }
      }
    }
  }

  // 2. Shaded mossy granite boulders embedded in mound flanks
  const stones = [
    { x: 16, y: 3, z: 31, rx: 5.2, ry: 3.8, rz: 4.1 },
    { x: 44, y: 2, z: 21, rx: 4.8, ry: 3.2, rz: 3.9 },
    { x: 35, y: 3, z: 42, rx: 3.8, ry: 2.6, rz: 3.2 },
    { x: 24, y: 1, z: 14, rx: 3.4, ry: 2.4, rz: 2.8 },
  ];
  for (const s of stones) {
    g.ellipsoid(s.x, s.y, s.z, s.rx, s.ry, s.rz, (x, y, z) =>
      y >= s.y + s.ry * 0.38 && hash3(x, y, z, 71) > 0.42
        ? pick(MOSS_BRIGHT, x, y, z, 73)
        : pick(STONE_PAL, x, y, z, 79), 'stone');
    for (let z = Math.floor(s.z - s.rz); z <= Math.ceil(s.z + s.rz); z += 1) {
      for (let x = Math.floor(s.x - s.rx); x <= Math.ceil(s.x + s.rx); x += 1) {
        if (g.inBounds(x, 1, z) && g.isSolid(x, 1, z) && !g.isSolid(x, 0, z)) {
          g.set(x, 0, z, pick(SOIL_PAL, x, 0, z, 83), 'soil');
        }
      }
    }
  }

  // 3. Fern rhizome root crowns
  const crowns = [
    { x: 27, y: 10, z: 26, count: 14, rMax: 19, rise: 18, droop: 10, width: 1.05 },
    { x: 38, y: 7, z: 33, count: 9, rMax: 15, rise: 14, droop: 8, width: 0.90 },
    { x: 22, y: 6, z: 34, count: 6, rMax: 12, rise: 11, droop: 6, width: 0.78 },
  ];

  for (let ci = 0; ci < crowns.length; ci += 1) {
    const c = crowns[ci];
    g.ellipsoid(c.x, c.y, c.z, 2.8, 2.0, 2.8, (x, y, z) => pick(STEM_PAL, x, y, z, 101 + ci), 'timber');
    // Ground crown into mound center just in case
    strand(g, [[c.x, c.y, c.z], [c.x, 0, c.z]], (x, y, z) => pick(SOIL_PAL, x, y, z, 103), 1, 'soil');

    for (let i = 0; i < c.count; i += 1) {
      const tier = i % 3; // 0 = tall inner, 1 = mid arching, 2 = low spreading
      const ang = (i / c.count) * Math.PI * 2 + ci * 0.73 + (hash3(i, ci, 11, 137) - 0.5) * 0.25;
      const len = c.rMax * (tier === 0 ? 0.78 : tier === 1 ? 1.0 : 0.88);
      const rise = c.rise * (tier === 0 ? 1.15 : tier === 1 ? 0.90 : 0.62);
      const droop = c.droop * (tier === 0 ? 0.60 : tier === 1 ? 1.05 : 1.12);
      const wScale = c.width * (tier === 0 ? 0.90 : tier === 1 ? 1.05 : 0.85);
      buildFernFrond(g, c.x, c.y + 1, c.z, ang, len, rise, droop, wScale, ci * 31 + i * 7);
    }
  }

  // 4. Coiled young fiddleheads emerging from the main crowns
  buildFiddlehead(g, 26, 11, 25, 0.7, 7.5, 201);
  buildFiddlehead(g, 28, 11, 27, 2.8, 6.5, 207);
  buildFiddlehead(g, 38, 8, 32, 4.1, 6.0, 211);
  buildFiddlehead(g, 22, 7, 34, 1.5, 5.5, 217);

  // Subtle low moss tufts around perimeter
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2 + 0.17;
    const rad = 11 + hash3(i, 3, 5, 223) * 9;
    const tx = Math.round(cx + Math.cos(a) * rad);
    const tz = Math.round(cz + Math.sin(a) * rad * 0.9);
    if (!g.inBounds(tx, 1, tz)) continue;
    let topY = -1;
    for (let y = 14; y >= 0; y -= 1) {
      if (g.isSolid(tx, y, tz)) {
        topY = y;
        break;
      }
    }
    if (topY >= 0) {
      g.ellipsoid(tx, topY + 0.5, tz, 1.8, 1.1, 1.8, (x, y, z) =>
        pick(MOSS_BRIGHT, x, y, z, 229 + i), 'foliage');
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
  name: 'Woodland Fern and Moss Mound',
  nameZh: '林荫高蕨与苔藓土丘',
  category: 'flora',
  subGroup: 'undergrowth',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
