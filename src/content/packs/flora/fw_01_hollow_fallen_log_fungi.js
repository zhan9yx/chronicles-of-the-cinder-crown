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
    loamDark: coarsePaint('ashlar', 0x3b2b1e, 6),
    loamMid: coarsePaint('ashlar', 0x543d2a, 6),
    leafLitter: 0x7d4c29,
    stoneDark: coarsePaint('ashlar', 0x565b61, 6),
    stoneMid: coarsePaint('ashlar', 0x767c82, 6),
    mossDeep: 0x2f542d,
    mossLush: 0x477338,
    mossBright: 0x6b9648,
    barkDark: coarsePaint('timber', 0x3e2a1d, 6),
    barkMid: coarsePaint('timber', 0x5c3f2b, 6),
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

  // =========================================================================
  // 1. GROUNDED FOREST FLOOR LOAM, LEAF LITTER & MOSSY STONES (y = 0..8)
  // =========================================================================
  // Solid grounded forest floor pad at y = 0..2 so LOD0 and LOD1 ground cleanly at y = 0
  clampBox(g, 4, 0, 4, 155, 2, 91, P.loamDark);
  clampBox(g, 8, 3, 8, 151, 4, 87, P.loamMid);

  // Subtle undulating moss beds and fallen russet leaf litter patches across the forest floor
  for (let z = 10; z <= 84; z += 4) {
    for (let x = 10; x <= 148; x += 4) {
      const wave = Math.sin(x * 0.08) + Math.cos(z * 0.11);
      if (wave > 0.55) {
        clampBox(g, x, 4, z, x + 3, 5, z + 3, wave > 1.1 ? P.mossBright : P.mossLush);
      } else if (wave < -0.65) {
        clampBox(g, x, 4, z, x + 3, 4, z + 3, P.leafLitter);
      }
    }
  }

  // Partially buried mossy granite forest stones cradling the fallen log
  const stones = [
    [34, 4, 22, 8, 6, 7],
    [118, 4, 20, 9, 7, 7],
    [54, 4, 76, 10, 6, 8],
    [130, 4, 72, 8, 5, 7],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of stones) {
    clampBox(g, sx - rx, sy, sz - rz, sx + rx, sy + ry - 2, sz + rz, P.stoneDark);
    clampBox(g, sx - rx + 2, sy + ry - 1, sz - rz + 2, sx + rx - 2, sy + ry, sz + rz - 2, P.stoneMid);
    // Velvety moss cap on top of stone
    clampBox(g, sx - rx + 3, sy + ry + 1, sz - rz + 2, sx + rx - 4, sy + ry + 1, sz + rz - 3, P.mossLush);
  }

  // =========================================================================
  // 2. WEATHERED HOLLOW FALLEN OAK/CEDAR TRUNK WITH SPLINTERED ENDS
  // =========================================================================
  for (let x = 16; x <= 144; x += 1) {
    const cz = trunkCenterZ(x);
    const cy = trunkCenterY(x);
    const rOut = trunkOuterR(x);
    const rIn = Math.max(6.5, rOut - 5.2);

    for (let y = Math.max(4, Math.floor(cy - rOut)); y <= Math.ceil(cy + rOut); y += 1) {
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
          const isTopShoulder = dy > rOut * 0.45;
          let col;
          if (isSplinterTip) {
            col = P.splinterLight;
          } else if (isInnerWall) {
            col = (x + y) % 3 === 0 ? P.rotUmber : P.heartwoodDark;
          } else if (isTopShoulder && Math.sin(x * 0.14 + z * 0.1) > -0.1) {
            col = dy > rOut * 0.72 ? P.mossBright : P.mossLush;
          } else if (isTopShoulder && Math.cos(x * 0.09) > 0.35) {
            col = P.barkSilver;
          } else {
            col = furrow < -0.2 ? P.barkDark : P.barkMid;
          }
          g.set(x, y, z, col, 1);
        }
      }
    }
  }

  // Protruding gnarled oak root stubs flaring from the West uprooted base (x = 8..28)
  const rootPaths = [
    [[24, 18, 36], [16, 12, 26], [10, 5, 18]],
    [[24, 24, 34], [15, 34, 24], [11, 46, 20]],
    [[22, 32, 46], [15, 48, 44], [12, 62, 42]],
    [[24, 26, 62], [16, 38, 70], [11, 50, 74]],
    [[25, 14, 62], [16, 8, 74], [10, 5, 82]],
  ];
  for (let i = 0; i < rootPaths.length; i += 1) {
    strand(g, rootPaths[i], i % 2 === 0 ? P.barkDark : P.barkMid, 2.4);
  }
  // Moss cushions nestled into the uprooted root flare
  clampBox(g, 14, 5, 22, 24, 9, 32, P.mossDeep);
  clampBox(g, 14, 5, 64, 24, 9, 74, P.mossLush);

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
