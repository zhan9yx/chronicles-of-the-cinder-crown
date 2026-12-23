/**
 * @file src/content/packs/flora/fw_01_hollow_fallen_log_fungi.js
 * Skill 15 Mastercraft Flora & Landform module (FW-01 Seat 6):
 * `c5_flr_hollow_fallen_log_bracket_fungi` (森林空心倒木与层叠云芝菌簇 / Hollow Fallen Forest Log with Tiered Bracket Fungi).
 *
 * Old-growth woodland fallen trunk and fungal micro-ecosystem:
 * - Grounded at y = 0 on forest floor loam, russet leaf litter, moss cushions, and
 *   partially buried mossy granite stones.
 * - Weathered hollow fallen oak-and-cedar trunk with deep bark furrows, silvered upper
 *   woodgrain, protruding gnarled root stubs, broken limb snags, and a true hollow decayed
 *   interior tunnel visible through both splintered ends.
 * - Layered tiered shelf/bracket fungi clusters in turkey-tail and ganoderma palettes with
 *   concentric banded rims, arching woodland fern fronds, and clusters of small amber
 *   glowing forest mushrooms.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_flr_hollow_fallen_log_bracket_fungi';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms standard
const DIM_X = 160; // 6.40m long
const DIM_Y = 76; // 3.04m tall including root flare and broken snags
const DIM_Z = 96; // 3.84m deep

const CX = 80;
const CZ = 48;

export const facadePlan = Object.freeze({
  a: 4,
  b: 155,
  c: 4,
  d: 91,
  grade: 0,
  plate: 58,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..155 (cx = 80), z = 4..91 (cz = 48), y = 0..63 (minY = 0)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(42 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  hollowCavities: Object.freeze([
    Object.freeze({
      id: 'fallen_log_hollow_trunk_tunnel',
      kind: 'hollow_log_cavity',
      boundsVoxels: Object.freeze({ x0: 20, y0: 10, z0: 36, x1: 140, y1: 31, z1: 60 }),
      min: localPos(20, 10, 36),
      max: localPos(141, 32, 61),
      openBothEnds: true,
    }),
  ]),
});

export const kineticMetadata = Object.freeze({
  motionType: 'gentle_woodland_fern_sway',
  windResponsive: true,
  swayAmplitudeMeters: 0.035,
  swayFrequencyHz: 0.45,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '森林空心倒木与层叠云芝菌簇',
  nameZh: '森林空心倒木与层叠云芝菌簇',
  nameEn: 'Hollow Fallen Forest Log with Tiered Bracket Fungi',
  lore: '横卧于湿润林地腐殖土与苔石之间的古老空心倒木，两端裂茬清晰可见深邃中空腐朽树洞，盘结树根翘起，粗糙树皮覆满厚绒青苔并层叠生出同心环纹云芝与赤褐灵芝菌簇，旁簇生羽状蕨叶与微光琥珀小菇。',
  category: 'flora',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'emerald_oldgrowth_wilds',
  grade: 0,
  footprintW: r3(152 * VOXEL_SIZE),
  footprintD: r3(88 * VOXEL_SIZE),
  totalHeightM: r3(64 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['flora', 'fallen_log', 'hollow_trunk', 'bracket_fungi', 'mushrooms', 'forest']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Organic fallen trunk centerline
function trunkCenterZ(x) {
  const t = (x - 20) / 120;
  return 48 + Math.sin(t * Math.PI * 1.35) * 5.2;
}

function trunkCenterY(x) {
  const t = (x - 20) / 120;
  return 20.5 + Math.sin(t * Math.PI) * 2.2;
}

function trunkOuterR(x) {
  const t = Math.max(0, Math.min(1, (x - 20) / 120));
  return 17.5 * (1 - t) + 12.8 * t;
}

// Semicircular tiered shelf/bracket fungus with concentric banded rim (turkey-tail or ganoderma)
function addBracketFungusShelf(g, cx, cy, cz, dirZ, radius, isGanoderma, P) {
  for (let dz = 0; dz <= radius; dz += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const dist = Math.hypot(dx * 0.85, dz);
      if (dist > radius) continue;
      const ratio = dist / Math.max(1, radius);
      const x = Math.round(cx + dx);
      const z = Math.round(cz + dirZ * dz);
      const waveY = Math.round(Math.sin(dx * 0.7) * 0.5);
      const y = Math.round(cy + waveY);
      if (x < 0 || x >= g.dimX || y < 1 || y >= g.dimY - 1 || z < 0 || z >= g.dimZ) continue;

      let capCol;
      if (isGanoderma) {
        capCol = ratio > 0.84 ? P.fungiCreamRim : ratio > 0.56 ? P.ganodermaAmber : P.ganodermaRed;
      } else {
        capCol =
          ratio > 0.85
            ? P.fungiCreamRim
            : ratio > 0.65
              ? P.fungiCinnamon
              : ratio > 0.42
                ? P.fungiChestnut
                : P.fungiUmber;
      }
      g.set(x, y, z, capCol, 1);
      // Pale porous hymenium underside directly beneath thicker inner part of bracket
      if (ratio < 0.78) {
        g.set(x, y - 1, z, P.fungiUnderside, 1);
      }
    }
  }
}

// Small woodland amber glowing mushroom
function addGlowingMushroom(g, cx, baseY, cz, stemH, capR, P) {
  clampBox(g, cx, baseY, cz, cx, baseY + stemH, cz, P.mushroomStem);
  const topY = baseY + stemH;
  for (let dz = -capR; dz <= capR; dz += 1) {
    for (let dx = -capR; dx <= capR; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= capR) {
        const yOff = d <= capR * 0.55 ? 1 : 0;
        const isEdge = d >= capR * 0.65;
        g.set(
          Math.round(cx + dx),
          topY + yOff,
          Math.round(cz + dz),
          isEdge ? P.mushroomGlow : P.mushroomAmber,
          isEdge ? 'emissive_glass' : 1
        );
      }
    }
  }
}

// Arching woodland fern rosette
function addFernRosette(g, cx, baseY, cz, frondLen, P) {
  const frondCount = 6;
  for (let f = 0; f < frondCount; f += 1) {
    const ang = (f / frondCount) * Math.PI * 2 + 0.35;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const perpX = -sinA;
    const perpZ = cosA;
    for (let s = 1; s <= frondLen; s += 1) {
      const t = s / frondLen;
      const fx = cx + cosA * s * 1.1;
      const fz = cz + sinA * s * 1.1;
      const fy = baseY + Math.round(Math.sin(t * Math.PI * 0.82) * (frondLen * 0.62));
      const col = t > 0.7 ? P.fernBright : t > 0.35 ? P.fernMid : P.fernDark;
      const ix = Math.round(fx);
      const iz = Math.round(fz);
      if (ix >= 0 && ix < g.dimX && fy >= 0 && fy < g.dimY && iz >= 0 && iz < g.dimZ) {
        g.set(ix, fy, iz, col, 1);
      }
      // Feathered lateral pinnae along mid-frond
      if (s % 2 === 0 && t > 0.18 && t < 0.88) {
        const pinnaSpan = Math.max(1, Math.round((1 - Math.abs(t - 0.5) * 1.6) * 3));
        for (const side of [-1, 1]) {
          for (let p = 1; p <= pinnaSpan; p += 1) {
            const px = Math.round(fx + perpX * side * p);
            const pz = Math.round(fz + perpZ * side * p);
            if (px >= 0 && px < g.dimX && fy >= 0 && fy < g.dimY && pz >= 0 && pz < g.dimZ) {
              g.set(px, fy, pz, col, 1);
            }
          }
        }
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    loamDark: 0x38281b,
    loamMid: 0x4f3a27,
    loamWarm: 0x62462d,
    leafLitter: 0x7d4c29,
    leafRusset: 0x6a3c22,
    stoneDeep: 0x494f55,
    stoneDark: 0x565c63,
    stoneMid: 0x72787f,
    stoneLight: 0x8b9198,
    mossDeep: 0x2b4e29,
    mossLush: 0x446f35,
    mossBright: 0x679245,
    mossOlive: 0x557636,
    barkDark: 0x3a261a,
    barkMid: 0x583c28,
    barkWarm: 0x694730,
    barkSilver: 0x7d7061,
    heartwoodDark: 0x2a1c13,
    rotUmber: 0x472d1c,
    splinterLight: 0x99734c,
    fungiUmber: 0x422a20,
    fungiChestnut: 0x7a482c,
    fungiCinnamon: 0xb06d38,
    fungiCreamRim: 0xe6dcc4,
    fungiUnderside: 0xc9be9f,
    ganodermaRed: 0x7a221d,
    ganodermaAmber: 0xba6b2c,
    mushroomStem: 0xded3bc,
    mushroomAmber: 0xd98a2b,
    mushroomGlow: 0xffc95c,
    fernDark: 0x2e5e32,
    fernMid: 0x467d3d,
    fernBright: 0x6ba14d,
  };

  // Deterministic organic 2D noise helper (no grid stripes or checkerboards)
  const organicNoise = (x, z, seed = 0) =>
    Math.sin(x * 0.083 + z * 0.067 + seed) * 0.42 +
    Math.cos(x * 0.171 - z * 0.137 + seed * 1.7) * 0.28 +
    Math.sin(x * 0.293 + z * 0.241 - seed * 2.3) * 0.18 +
    Math.cos(x * 0.47 - z * 0.39 + seed * 0.9) * 0.12;

  const voxelHash = (x, y, z) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // =========================================================================
  // 1. ORGANIC TAPERING WOODLAND MOSS/SOIL FOOTPRINT & ROUNDED BOULDERS (y = 0..8)
  // =========================================================================
  // Support centers around the trunk spine, root flare, ferns, stones, and mushrooms
  const moundAnchors = [
    [22, 48, 22, 24, 1.3],
    [16, 28, 12, 13, 0.9],
    [16, 72, 12, 13, 0.9],
    [46, 22, 18, 14, 0.9],
    [96, 20, 19, 14, 0.9],
    [122, 22, 17, 13, 0.9],
    [34, 70, 18, 14, 0.95],
    [54, 75, 19, 14, 1.0],
    [76, 74, 18, 14, 0.95],
    [108, 72, 19, 14, 0.95],
    [130, 70, 18, 14, 0.95],
    [142, 48, 16, 18, 1.0],
    [140, 30, 12, 12, 0.8],
  ];

  for (let z = 3; z < DIM_Z - 3; z += 1) {
    for (let x = 3; x < DIM_X - 3; x += 1) {
      // Compute organic envelope density from curved trunk spine + natural flanking lobes
      const clampedX = Math.max(18, Math.min(142, x));
      const cz = trunkCenterZ(clampedX);
      const dxEnd = x < 18 ? 18 - x : x > 142 ? x - 142 : 0;
      const distSpine = Math.hypot(dxEnd * 0.95, (z - cz) * 0.92);
      const spineEnv = 1.0 - distSpine / (26.5 + organicNoise(x, z, 1.2) * 6.5);

      let anchorEnv = -1;
      for (const [ax, az, rx, rz, w] of moundAnchors) {
        const d = Math.hypot((x - ax) / rx, (z - az) / rz);
        const e = (1.0 - d) * w;
        if (e > anchorEnv) anchorEnv = e;
      }

      const edgeWarp = organicNoise(x * 1.15, z * 1.15, 4.1) * 0.22 + organicNoise(x * 2.1, z * 2.1, 7.3) * 0.08;
      const env = Math.max(spineEnv, anchorEnv) + edgeWarp;
      if (env <= 0.02) continue;

      // Taper smoothly from y = 0 at the irregular perimeter up to y = 3..5 in the interior
      const hRaw = env * 6.2 + organicNoise(x * 0.9, z * 0.9, 2.7) * 1.25;
      const topY = Math.max(0, Math.min(5, Math.round(hRaw)));

      for (let y = 0; y <= topY; y += 1) {
        const isTop = y === topY;
        const n = organicNoise(x * 1.4, z * 1.4, 5.5 + y * 0.3);
        const h = voxelHash(x, y, z);
        if (!isTop) {
          const soilCol = y <= 1 ? P.loamDark : h > 0.65 ? P.loamWarm : P.loamMid;
          g.set(x, y, z, soilCol, 'soil');
        } else if (n > 0.14 && env > 0.12) {
          const mossCol = n > 0.52 ? P.mossBright : n > 0.3 ? P.mossLush : h > 0.5 ? P.mossOlive : P.mossDeep;
          g.set(x, y, z, mossCol, 'moss_tuft');
        } else if (n < -0.26) {
          const litCol = h > 0.45 ? P.leafLitter : P.leafRusset;
          g.set(x, y, z, litCol, 'soil');
        } else {
          const soilCol = h > 0.68 ? P.loamWarm : h < 0.28 ? P.loamDark : P.loamMid;
          g.set(x, y, z, soilCol, 'soil');
        }
      }
    }
  }

  // Organic rounded mossy granite boulders cradling the fallen log (replacing boxy clampBox stones)
  function addOrganicBoulder(bx, by, bz, rx, ry, rz, seed) {
    const x0 = Math.max(2, Math.floor(bx - rx - 2));
    const x1 = Math.min(DIM_X - 3, Math.ceil(bx + rx + 2));
    const y0 = Math.max(0, Math.floor(by - 2));
    const y1 = Math.min(DIM_Y - 2, Math.ceil(by + ry + 2));
    const z0 = Math.max(2, Math.floor(bz - rz - 2));
    const z1 = Math.min(DIM_Z - 3, Math.ceil(bz + rz + 2));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - bx) / rx;
          const ny = (y - by) / ry;
          const nz = (z - bz) / rz;
          const baseD = Math.sqrt(nx * nx + ny * ny + nz * nz);
          const facet =
            Math.sin(x * 0.32 + z * 0.27 + seed) * 0.08 +
            Math.cos(y * 0.38 - x * 0.25 + seed * 1.4) * 0.06 +
            Math.sin(z * 0.41 + y * 0.29 - seed * 0.8) * 0.05;
          if (baseD + facet > 1.0) continue;

          const mossN = organicNoise(x * 1.9, z * 1.9, seed + 3.1);
          const isTopFace = ny > 0.42 && mossN > -0.05;
          const isNorthMoss = nz < -0.35 && ny > 0.08 && mossN > 0.18;
          if (isTopFace || isNorthMoss) {
            const mc = mossN > 0.48 ? P.mossBright : mossN > 0.2 ? P.mossLush : P.mossDeep;
            g.set(x, y, z, mc, 'moss_tuft');
          } else {
            const h = voxelHash(x, y, z);
            let sc;
            if (ny < -0.15) sc = h > 0.5 ? P.stoneDark : P.stoneDeep;
            else if (ny > 0.35) sc = h > 0.45 ? P.stoneLight : P.stoneMid;
            else sc = h > 0.65 ? P.stoneMid : h < 0.25 ? P.stoneDeep : P.stoneDark;
            g.set(x, y, z, sc, 'stone');
          }
        }
      }
    }
  }

  addOrganicBoulder(34, 4.5, 21, 8.8, 6.2, 7.6, 1.1);
  addOrganicBoulder(118, 4.5, 20, 9.5, 6.8, 7.8, 2.7);
  addOrganicBoulder(54, 4.5, 76, 10.2, 5.8, 8.2, 4.3);
  addOrganicBoulder(130, 4.2, 71, 8.2, 5.2, 7.2, 5.9);
  // Extra small natural woodland pebbles nestled into soil edges
  addOrganicBoulder(24, 3.2, 74, 4.5, 3.4, 4.0, 7.2);
  addOrganicBoulder(94, 3.5, 76, 4.8, 3.2, 4.2, 8.8);
  addOrganicBoulder(138, 3.0, 34, 4.2, 3.0, 3.8, 10.4);

  // =========================================================================
  // 2. WEATHERED HOLLOW FALLEN OAK/CEDAR TRUNK WITH SPLINTERED ENDS
  // =========================================================================
  for (let x = 16; x <= 144; x += 1) {
    const cz = trunkCenterZ(x);
    const cy = trunkCenterY(x);
    const rOut = trunkOuterR(x);
    const rIn = Math.max(6.5, rOut - 5.2);

    for (let y = Math.max(3, Math.floor(cy - rOut)); y <= Math.ceil(cy + rOut); y += 1) {
      for (let z = Math.floor(cz - rOut); z <= Math.ceil(cz + rOut); z += 1) {
        if (z < 4 || z > 91 || y >= DIM_Y) continue;
        const dy = y - cy;
        const dz = z - cz;
        const d = Math.hypot(dy, dz);
        const ang = Math.atan2(dy, dz);

        // Jagged splintered profile at West (x < 24) and East (x > 136) broken ends
        const splinterWave = Math.sin(ang * 5 + 0.6) * 3.5 + Math.cos(ang * 9) * 1.8;
        if (x < 21 + splinterWave || x > 139 + splinterWave) continue;

        // Deep longitudinal bark furrows around outer circumference
        const furrow = Math.sin(ang * 14 + x * 0.04) * 0.9;
        if (d <= rOut + furrow && d >= rIn) {
          const isInnerWall = d <= rIn + 1.5;
          const isSplinterTip = x < 23 + splinterWave || x > 137 + splinterWave;
          const isTopShoulder = dy > rOut * 0.36;
          // Multi-frequency organic moss patch field (no straight diagonal stripes!)
          const mossWarpX = x + Math.sin(z * 0.19 + ang * 2.1) * 5.5;
          const mossWarpZ = z + Math.cos(x * 0.13 - ang * 1.7) * 4.5;
          const mossPatch =
            organicNoise(mossWarpX * 1.1, mossWarpZ * 1.2, 3.4) * 0.85 +
            organicNoise(x * 2.7, z * 2.5 + y * 1.3, 9.1) * 0.38;
          const h = voxelHash(x, y, z);
          const topBias = (dy / Math.max(1, rOut)) * 0.65;

          let col;
          let matKey = 'bark_rough';
          if (isSplinterTip) {
            col = P.splinterLight;
          } else if (isInnerWall) {
            col = (x + y) % 3 === 0 ? P.rotUmber : P.heartwoodDark;
          } else if (isTopShoulder && mossPatch + topBias > 0.56) {
            // Organic mossy patches blended naturally into bark crevices
            col = mossPatch + topBias > 0.95 ? P.mossBright : mossPatch + topBias > 0.72 ? P.mossLush : h > 0.5 ? P.mossOlive : P.mossDeep;
            matKey = 'moss_tuft';
          } else if (isTopShoulder && mossPatch > 0.02 && h > 0.42) {
            col = P.barkSilver;
          } else {
            col = furrow < -0.25 ? P.barkDark : h > 0.72 ? P.barkWarm : P.barkMid;
          }
          g.set(x, y, z, col, matKey);
        }
      }
    }
  }

  // Protruding gnarled oak root stubs flaring from the West uprooted base (x = 8..28)
  const rootPaths = [
    [[24, 18, 36], [16, 12, 26], [10, 4, 18]],
    [[24, 24, 34], [15, 34, 24], [11, 46, 20]],
    [[22, 32, 46], [15, 48, 44], [12, 62, 42]],
    [[24, 26, 62], [16, 38, 70], [11, 50, 74]],
    [[25, 14, 62], [16, 8, 74], [10, 4, 82]],
  ];
  for (let i = 0; i < rootPaths.length; i += 1) {
    strand(g, rootPaths[i], i % 2 === 0 ? P.barkDark : P.barkMid, 2.4, 'bark_rough');
  }
  // Organic rounded moss cushions nestled into the uprooted root flare (replacing clampBox cubes)
  function addMossCushion(mx, my, mz, rx, ry, rz, seed) {
    for (let y = Math.floor(my - ry); y <= Math.ceil(my + ry); y += 1) {
      for (let z = Math.floor(mz - rz); z <= Math.ceil(mz + rz); z += 1) {
        for (let x = Math.floor(mx - rx); x <= Math.ceil(mx + rx); x += 1) {
          if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) continue;
          const d = Math.hypot((x - mx) / rx, (y - my) / ry, (z - mz) / rz);
          const w = organicNoise(x * 2.2, z * 2.2, seed) * 0.16;
          if (d + w > 1.0) continue;
          const ny = (y - my) / ry;
          const col = ny > 0.45 ? P.mossBright : ny > 0.0 ? P.mossLush : P.mossDeep;
          g.set(x, y, z, col, 'moss_tuft');
        }
      }
    }
  }
  addMossCushion(19, 6.2, 27, 5.8, 3.6, 5.6, 1.5);
  addMossCushion(19, 6.2, 68, 6.0, 3.5, 5.8, 3.2);
  addMossCushion(26, 5.5, 36, 4.8, 2.8, 4.5, 5.0);
  addMossCushion(27, 5.4, 60, 4.8, 2.8, 4.5, 6.4);


  // Two broken jagged branch snags rising from the fallen trunk
  strand(g, [[66, 34, 42], [62, 48, 36], [60, 58, 33]], P.barkMid, 2.2);
  strand(g, [[60, 58, 33], [59, 62, 32]], P.splinterLight, 1.0);
  strand(g, [[112, 30, 56], [116, 44, 62], [119, 53, 66]], P.barkDark, 1.8);
  strand(g, [[119, 53, 66], [120, 57, 67]], P.splinterLight, 0.9);

  // =========================================================================
  // 3. LAYERED TIERED SHELF / BRACKET FUNGI CLUSTERS (TURKEY-TAIL & GANODERMA)
  // =========================================================================
  // South (front-facing) tiered turkey-tail & ganoderma cascades along the log flank
  const southBrackets = [
    // Cluster A (West-center turkey-tail cascade)
    { x: 48, y: 18, dirZ: 1, r: 7, gano: false },
    { x: 54, y: 22, dirZ: 1, r: 8, gano: false },
    { x: 45, y: 25, dirZ: 1, r: 6, gano: false },
    { x: 52, y: 28, dirZ: 1, r: 7, gano: false },
    { x: 59, y: 25, dirZ: 1, r: 5, gano: false },
    // Cluster B (Center-east ganoderma / reishi tiered cluster)
    { x: 88, y: 16, dirZ: 1, r: 8, gano: true },
    { x: 94, y: 21, dirZ: 1, r: 9, gano: true },
    { x: 84, y: 24, dirZ: 1, r: 7, gano: true },
    { x: 91, y: 27, dirZ: 1, r: 6, gano: true },
    // Cluster C (East splinter-end turkey-tail cluster)
    { x: 122, y: 17, dirZ: 1, r: 6, gano: false },
    { x: 127, y: 22, dirZ: 1, r: 7, gano: false },
    { x: 120, y: 25, dirZ: 1, r: 5, gano: false },
  ];
  for (const b of southBrackets) {
    const zAttach = trunkCenterZ(b.x) + trunkOuterR(b.x) - 2;
    addBracketFungusShelf(g, b.x, b.y, zAttach, b.dirZ, b.r, b.gano, P);
  }

  // North (rear-facing) tiered bracket fungi cascades so all 360-degree views are rich
  const northBrackets = [
    { x: 64, y: 19, dirZ: -1, r: 8, gano: true },
    { x: 70, y: 24, dirZ: -1, r: 7, gano: true },
    { x: 61, y: 27, dirZ: -1, r: 6, gano: true },
    { x: 102, y: 18, dirZ: -1, r: 7, gano: false },
    { x: 108, y: 23, dirZ: -1, r: 8, gano: false },
    { x: 99, y: 26, dirZ: -1, r: 6, gano: false },
  ];
  for (const b of northBrackets) {
    const zAttach = trunkCenterZ(b.x) - trunkOuterR(b.x) + 2;
    addBracketFungusShelf(g, b.x, b.y, zAttach, b.dirZ, b.r, b.gano, P);
  }

  // =========================================================================
  // 4. ARCHING WOODLAND FERN FRONDS & GLOWING AMBER FOREST MUSHROOMS
  // =========================================================================
  addFernRosette(g, 28, 5, 72, 13, P);
  addFernRosette(g, 76, 5, 76, 14, P);
  addFernRosette(g, 138, 5, 68, 12, P);
  addFernRosette(g, 46, 5, 22, 13, P);
  addFernRosette(g, 96, 5, 20, 14, P);
  addFernRosette(g, 142, 5, 28, 11, P);

  // Small amber glowing woodland mushrooms clustered around the mossy base & hollow ends
  const mushrooms = [
    [38, 5, 68, 5, 3],
    [42, 5, 71, 3, 2],
    [35, 5, 72, 4, 2],
    [106, 5, 74, 5, 3],
    [110, 5, 71, 4, 2],
    [144, 5, 52, 5, 3],
    [147, 5, 48, 3, 2],
    [82, 5, 24, 5, 3],
    [86, 5, 22, 4, 2],
    [22, 5, 46, 4, 2],
  ];
  for (const [mx, my, mz, sh, cr] of mushrooms) {
    addGlowingMushroom(g, mx, my, mz, sh, cr, P);
  }

    _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 140 && gr > 85 && b < 95 && y > 10) return 'fungus_cap';
    if (r > 170 && gr > 155 && b > 110 && y > 6) return 'fungus_cap';
    if (gr > r + 6 && gr > b + 4) return y <= 8 ? 'moss_tuft' : 'foliage_leaf';
    if (y <= 6 && b >= gr && gr >= r && b - r <= 35) return 'stone';
    if (y <= 5 && r < 90 && gr < 75) return 'soil_loam';
    return 'bark_rough';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([6.08,2.6,3.52]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([6.08,2.6,3.52]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.65,
  amplitudeM: 0.08,
  freqHz: 0.9,
  gustResponse: 0.85,
  phaseSeed: 571,
});


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function _w23aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
