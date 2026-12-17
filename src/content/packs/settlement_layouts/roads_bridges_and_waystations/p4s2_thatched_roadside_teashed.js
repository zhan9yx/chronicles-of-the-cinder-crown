/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_thatched_roadside_teashed.js
 * Phase 4 Upgrade: `c10_rdw_thatched_roadside_teashed` (茅顶歇茶棚 / Thatched Roadside Tea Shed)
 *
 * Welcoming roadside thatched-roof tea pavilion & waystation:
 *  - Grounded cobblestone plinth terrace (y = 0..6, 0.56m walkable) with wide front (+Z) stone
 *    entry steps and flanking West/East stepped entries.
 *  - Mortised cedar post-and-beam pavilion frame with stone plinth shoes, pegged diagonal knee
 *    braces, exposed eaves rafters, slatted split-bamboo wind-screens, and a half-timbered rear
 *    brew-kitchen wall with 4 recessed glazed mullion windows (glassPanes: 4).
 *  - Thick multi-course reed-thatch hipped roof with weathered moss accents, woven bamboo ridge
 *    roll, and crossed cedar ridge saddle-spars.
 *  - Rear red-brick tea-kettle stove with glowing ember firebox (emissive_glow >= 3x3x3), copper
 *    tea cauldron, and a true hollow unobstructed chimney flue straight through the thatch roof.
 *  - Dry-cavity carved stone roadside horse-watering trough & glazed ceramic spring tea-water vat
 *    mounted via `waterLayout` v2 (strictly ZERO baked water voxels).
 *  - Walkable interior tea hall with brew counter, celadon tea jars, twin timber tea tables and
 *    benches, 3 fluttering cloth tea-flags/valences (clothParts: 3), and 3 separable wind-driven
 *    kinetic submeshes (twin warm eaves lanterns with emissive_glow cores + hanging teapot signboard).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_thatched_roadside_teashed';

const VS = 0.08;
const GRID_W = 152; // 12.16m
const GRID_H = 108; // 8.64m
const GRID_D = 112; // 8.96m

const EXT_X0 = 6;
const EXT_X1 = 146;
const EXT_Z0 = 8;
const EXT_Z1 = 104;
const MID_X = 76;
const MID_Z = 56;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable terrace
const PLATE_Y = 50;
const RIDGE_Y = 86;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 56.5

const staticToX = (gx) => +((gx - TIGHT_CX) * VS).toFixed(4);
const staticToY = (gy) => +(gy * VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * VS).toFixed(4);

const MAT_SOLID = 'default';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: EXT_X0,
  b: EXT_X1,
  c: EXT_Z0,
  d: EXT_Z1,
  grade: PLINTH_TOP,
  plate: PLATE_Y,
});

// Strict waterLayout v2 for dry-cavity roadside horse trough & ceramic tea-spring vat (ZERO baked water voxels)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'roadside_horse_watering_trough',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(16), staticToZ(96)]),
        Object.freeze([staticToX(36), staticToZ(96)]),
        Object.freeze([staticToX(36), staticToZ(100)]),
        Object.freeze([staticToX(16), staticToZ(100)]),
      ]),
      bottomY: staticToY(5),
      levelY: staticToY(8.5),
      rimY: staticToY(10),
      waveM: 0.02,
    }),
    Object.freeze({
      id: 'brew_kitchen_spring_vat',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(116), staticToZ(28)]),
        Object.freeze([staticToX(124), staticToZ(28)]),
        Object.freeze([staticToX(124), staticToZ(34)]),
        Object.freeze([staticToX(116), staticToZ(34)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(14.5),
      rimY: staticToY(16),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'teashed_west_lantern',
    node: 'teashed_west_lantern',
    label: '茶棚西檐防风纸灯',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.05,
    phase: 0.0,
    pivot: Object.freeze([staticToX(56.5), staticToY(46), staticToZ(91.5)]),
  }),
  Object.freeze({
    id: 'teashed_east_lantern',
    node: 'teashed_east_lantern',
    label: '茶棚东檐防风纸灯',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.05,
    phase: 1.4,
    pivot: Object.freeze([staticToX(96.5), staticToY(46), staticToZ(91.5)]),
  }),
  Object.freeze({
    id: 'teashed_teapot_sign',
    node: 'teashed_teapot_sign',
    label: '悬吊陶壶木招牌',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.12,
    speed: 0.9,
    phase: 0.7,
    pivot: Object.freeze([staticToX(136.5), staticToY(45), staticToZ(91.5)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'tea_jar_shelf',
    slots: 10,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tea_stove_brew_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(78), y: staticToY(PLINTH_TOP + 1), z: staticToZ(40) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(78), y: staticToY(PLINTH_TOP + 8), z: staticToZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(78), y: staticToY(PLINTH_TOP + 1), z: staticToZ(44) }) }),
    }),
    Object.freeze({
      id: 'west_tea_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(80) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 5), z: staticToZ(75) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(82) }) }),
    }),
    Object.freeze({
      id: 'tea_jar_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(50), y: staticToY(PLINTH_TOP + 1), z: staticToZ(50) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(50), y: staticToY(PLINTH_TOP + 8), z: staticToZ(45) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(50), y: staticToY(PLINTH_TOP + 1), z: staticToZ(53) }) }),
    }),
    Object.freeze({
      id: 'horse_trough_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(26), y: staticToY(3), z: staticToZ(103) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(26), y: staticToY(9), z: staticToZ(99) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(26), y: staticToY(3), z: staticToZ(104) }) }),
    }),
    Object.freeze({
      id: 'teashed_west_lantern_socket',
      part: 'teashed_west_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(94) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(40), z: staticToZ(91) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(96) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tea_stove_station',
      kind: 'station',
      domain: 'tea_brewing',
      socket: 'tea_stove_brew_socket',
      at: Object.freeze([staticToX(78), staticToY(PLINTH_TOP + 8), staticToZ(34)]),
    }),
    Object.freeze({
      id: 'west_tea_bench_seat',
      kind: 'seat',
      socket: 'west_tea_bench_socket',
      at: Object.freeze([staticToX(44), staticToY(PLINTH_TOP + 5), staticToZ(75)]),
    }),
    Object.freeze({
      id: 'tea_jar_storage',
      kind: 'storage',
      slots: 10,
      accepts: Object.freeze(['tea_leaf', 'herb', 'ration', 'water_vessel']),
      socket: 'tea_jar_storage_socket',
      at: Object.freeze([staticToX(50), staticToY(PLINTH_TOP + 8), staticToZ(45)]),
    }),
    Object.freeze({
      id: 'horse_trough_station',
      kind: 'station',
      domain: 'watering',
      socket: 'horse_trough_socket',
      at: Object.freeze([staticToX(26), staticToY(9), staticToZ(99)]),
    }),
    Object.freeze({
      id: 'teashed_eave_lantern_light',
      kind: 'light',
      node: 'teashed_west_lantern',
      socket: 'teashed_west_lantern_socket',
      at: Object.freeze([staticToX(56), staticToY(40), staticToZ(91)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '茅顶歇茶棚',
  nameZh: '茅顶歇茶棚',
  nameEn: 'Thatched Roadside Tea Shed',
  lore: '官道旁供行旅商客歇脚解渴的茅顶木构茶棚，青石卵石台基之上立卯榫杉木柱与斜撑，覆厚实层叠芦苇茅草深挑檐顶，后砌半木泥墙与红砖茶灶通天烟囱，配竹篾防风隔扇、粗木茶桌长凳、路边石饮马槽与迎风茶幌。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(98 * VS),
  roofStyle: 'layered_reed_thatch_hipped',
  massingTopology: 'open_pavilion_with_rear_brew_kitchen',
  signatureFeature: 'layered_thatch_eaves_bamboo_screens_kettle_chimney_and_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
  tags: Object.freeze(['teashed', 'waystation', 'thatch', 'pavilion', 'roadside', 'bamboo']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'pavilion_seating_hall',
      name: '茶棚歇脚饮茶主厅',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 132, y0: PLINTH_TOP + 1, y1: PLATE_Y - 4, z0: 48, z1: 86 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_brew_kitchen',
      name: '后部砖灶煮茶操作间',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 132, y0: PLINTH_TOP + 1, y1: PLATE_Y - 4, z0: 24, z1: 46 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'brew_kitchen_tea_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 70, x1: 86, y0: PLINTH_TOP + 1, y1: 20, z0: 24, z1: 34 }),
      boundsVoxels: Object.freeze({ x0: 76, x1: 80, y0: 12, y1: 98, z0: 18, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

// =========================================================================
// Surface Palette (integer hex, immediately evaluated via paint)
// =========================================================================

const PAL = Object.freeze({
  stoneDark: 0x585c5e,
  stoneMid: 0x797d7f,
  stoneLight: 0x999d9d,
  cobbleWarm: 0x8b8375,
  plasterWarm: 0xdccdb3,
  plasterShade: 0xc5b598,
  timberDark: 0x4b3423,
  timberMid: 0x6f4d32,
  timberWarm: 0x926943,
  timberLight: 0xb1875a,
  bambooGold: 0xbda158,
  bambooGreen: 0x7f8e4f,
  bambooNode: 0x5a4c2d,
  thatchGold: 0xb5954f,
  thatchMid: 0x967a3e,
  thatchDark: 0x735d2e,
  thatchMoss: 0x5c6f3c,
  brickRed: 0x964533,
  brickDark: 0x743326,
  shutterGreen: 0x4a6b54,
  ceramicTeal: 0x4c827b,
  ceramicCream: 0xd9cfb6,
  ceramicBrown: 0x6e432d,
  iron: 0x393d42,
  copper: 0xb86d3b,
  bronze: 0x9f7c3c,
  emberGlow: 0xff7e2e,
  lanternGlow: 0xffcf70,
  lanternPaper: 0xf2dfc0,
  glassTint: 0xdcebf2,
  flagIndigo: 0x2c4f73,
  curtainLinen: 0xc9b48d,
});

const painterCache = new Map();
function getPainter(surface, hex) {
  const key = `${surface}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = MAT_SOLID) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const fn = getPainter(surface, hex);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = mat === MAT_GLOW ? hex : fn(x & ~1, y & ~1, z & ~1);
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = offCellsX * VS;
  const offY = offCellsY * VS;
  const offZ = offCellsZ * VS;

  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Architectural Sub-Assemblies
// =========================================================================

function addTimberColumn(g, cx, cz) {
  // Dressed stone moisture plinth shoe (y = 7..10)
  fillBox(g, cx - 3, PLINTH_TOP + 1, cz - 3, cx + 3, PLINTH_TOP + 2, cz + 3, 'ashlar', PAL.stoneDark);
  fillBox(g, cx - 2, PLINTH_TOP + 3, cz - 2, cx + 2, PLINTH_TOP + 4, cz + 2, 'ashlar', PAL.stoneLight);
  // Mortised cedar post shaft (y = 11..49)
  fillBox(g, cx - 2, PLINTH_TOP + 5, cz - 2, cx + 2, PLATE_Y - 1, cz + 2, 'timber', PAL.timberDark);
  fillBox(g, cx - 2, PLINTH_TOP + 6, cz - 2, cx + 2, PLINTH_TOP + 7, cz + 2, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, cx - 3, PLATE_Y - 5, cz - 3, cx + 3, PLATE_Y - 4, cz + 3, 'timber', PAL.timberMid);
}

function addKneeBrace(g, px, pyTop, pz, dxDir, dzDir, span) {
  for (let i = 0; i <= span; i += 1) {
    const bx = px + dxDir * i;
    const bz = pz + dzDir * i;
    const by = pyTop - span + i;
    fillBox(g, bx - 1, by - 1, bz - 1, bx + 1, by + 1, bz + 1, 'timber', PAL.timberMid);
  }
}

function addBambooScreenX(g, x0, x1, zFixed) {
  // Low stone & plank dado rail (y = 7..16)
  fillBox(g, x0, PLINTH_TOP + 1, zFixed - 1, x1, PLINTH_TOP + 2, zFixed + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, x0, PLINTH_TOP + 3, zFixed - 1, x1, PLINTH_TOP + 9, zFixed + 1, 'timber', PAL.timberMid);
  fillBox(g, x0, PLINTH_TOP + 10, zFixed - 2, x1, PLINTH_TOP + 11, zFixed + 2, 'timber', PAL.timberDark);
  // Slatted vertical bamboo canes & horizontal binding rails (y = 18..43)
  for (const ry of [19, 31, 43]) {
    fillBox(g, x0, ry, zFixed - 1, x1, ry + 1, zFixed + 1, 'timber', PAL.timberDark);
  }
  for (let x = x0 + 2; x <= x1 - 2; x += 3) {
    const tone = x % 6 === 0 ? PAL.bambooGold : PAL.bambooGreen;
    fillBox(g, x, 18, zFixed, x, 44, zFixed, 'timber', tone);
  }
}

function addWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar) {
  const zIn = outDir > 0 ? wallZ - 3 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 3;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  fillBox(g, x0, y0, zIn, x0 + 1, y1, wallZ + outDir, 'timber', PAL.timberDark);
  fillBox(g, x1 - 1, y0, zIn, x1, y1, wallZ + outDir, 'timber', PAL.timberDark);
  fillBox(g, x0 - 1, y1, zIn, x1 + 1, y1 + 1, wallZ + outDir, 'timber', PAL.timberDark);
  fillBox(g, x0 - 1, y0 - 1, zIn, x1 + 1, y0, wallZ + outDir * 2, 'timber', PAL.timberMid);
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    fillBox(g, mx, y0 + 1, wallZ - (outDir > 0 ? 1 : 0), mx, y1 - 1, wallZ - (outDir > 0 ? 1 : 0), 'timber', PAL.timberMid);
    fillBox(g, x0 - 4, y0, wallZ + outDir, x0 - 1, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
    fillBox(g, x1 + 1, y0, wallZ + outDir, x1 + 4, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -1.5 : 1.5),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.glassTint,
  });
}

function addWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 3 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 3;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0, z0, wallX + outDir, y1, z0 + 1, 'timber', PAL.timberDark);
  fillBox(g, xIn, y0, z1 - 1, wallX + outDir, y1, z1, 'timber', PAL.timberDark);
  fillBox(g, xIn, y1, z0 - 1, wallX + outDir, y1 + 1, z1 + 1, 'timber', PAL.timberDark);
  fillBox(g, xIn, y0 - 1, z0 - 1, wallX + outDir * 2, y0, z1 + 1, 'timber', PAL.timberMid);
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'timber', PAL.timberMid);
    fillBox(g, wallX + outDir, y0, z0 - 4, wallX + outDir, y1, z0 - 1, 'timber', PAL.shutterGreen);
    fillBox(g, wallX + outDir, y0, z1 + 1, wallX + outDir, y1, z1 + 4, 'timber', PAL.shutterGreen);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -1.5 : 1.5),
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: (z0 + z1 + 1) * 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: Math.max(2, z1 - z0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.glassTint,
  });
}

function addTeaTableSet(g, cx, cz) {
  // Rustic mortised plank tea table (y = 7..16)
  for (const dx of [-6, 6]) {
    fillBox(g, cx + dx - 1, PLINTH_TOP + 1, cz - 4, cx + dx + 1, PLINTH_TOP + 2, cz + 4, 'timber', PAL.timberDark);
    fillBox(g, cx + dx, PLINTH_TOP + 3, cz - 3, cx + dx, PLINTH_TOP + 8, cz - 2, 'timber', PAL.timberDark);
    fillBox(g, cx + dx, PLINTH_TOP + 3, cz + 2, cx + dx, PLINTH_TOP + 8, cz + 3, 'timber', PAL.timberDark);
  }
  fillBox(g, cx - 8, PLINTH_TOP + 9, cz - 5, cx + 8, PLINTH_TOP + 10, cz + 5, 'timber', PAL.timberWarm);
  // Ceramic teapot & celadon tea bowls resting on tabletop
  fillBox(g, cx - 1, PLINTH_TOP + 11, cz - 1, cx + 1, PLINTH_TOP + 13, cz + 1, 'plaster', PAL.ceramicTeal);
  fillBox(g, cx - 5, PLINTH_TOP + 11, cz - 2, cx - 4, PLINTH_TOP + 12, cz - 1, 'plaster', PAL.ceramicCream);
  fillBox(g, cx + 4, PLINTH_TOP + 11, cz + 1, cx + 5, PLINTH_TOP + 12, cz + 2, 'plaster', PAL.ceramicCream);
  // Flanking low wooden benches (z = cz - 9 & cz + 9)
  for (const dz of [-9, 9]) {
    fillBox(g, cx - 6, PLINTH_TOP + 1, cz + dz - 1, cx - 5, PLINTH_TOP + 4, cz + dz + 1, 'timber', PAL.timberDark);
    fillBox(g, cx + 5, PLINTH_TOP + 1, cz + dz - 1, cx + 6, PLINTH_TOP + 4, cz + dz + 1, 'timber', PAL.timberDark);
    fillBox(g, cx - 8, PLINTH_TOP + 5, cz + dz - 2, cx + 8, PLINTH_TOP + 5, cz + dz + 2, 'timber', PAL.timberLight);
  }
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED COBBLESTONE TERRACE, STONE APRON & STEPPED ENTRIES (y = 0..6)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 1, 2, EXT_Z0 + 1, EXT_X1 - 1, 2, EXT_Z1 - 1, 'ashlar', PAL.cobbleWarm);
  // Raised tea-pavilion stone plinth terrace (y = 3..6)
  fillBox(g, 14, 3, 14, 138, PLINTH_TOP, 92, 'ashlar', PAL.stoneMid);
  fillBox(g, 16, PLINTH_TOP, 16, 136, PLINTH_TOP, 90, 'ashlar', PAL.cobbleWarm);

  // Front (+Z) wide three-step stone entrance (x = 54..98, z = 93..101)
  fillBox(g, 54, 3, 93, 98, 5, 95, 'ashlar', PAL.stoneLight);
  fillBox(g, 54, 3, 96, 98, 4, 98, 'ashlar', PAL.stoneMid);
  fillBox(g, 54, 3, 99, 98, 3, 101, 'ashlar', PAL.stoneLight);

  // West (-X) & East (+X) side stone entry steps (z = 56..74)
  fillBox(g, 11, 3, 56, 13, 4, 74, 'ashlar', PAL.stoneLight);
  fillBox(g, 8, 3, 56, 10, 3, 74, 'ashlar', PAL.stoneMid);
  fillBox(g, 139, 3, 56, 141, 4, 74, 'ashlar', PAL.stoneLight);
  fillBox(g, 142, 3, 56, 144, 3, 74, 'ashlar', PAL.stoneMid);

  // -------------------------------------------------------------------------
  // 2. CEDAR POST-AND-BEAM FRAME, REAR BREW-KITCHEN WALL & BAMBOO SCREENS
  // -------------------------------------------------------------------------
  const colXs = [18, 56, 96, 134];
  for (const cx of colXs) {
    addTimberColumn(g, cx, 20);
    addTimberColumn(g, cx, 88);
    addKneeBrace(g, cx, PLATE_Y - 4, 20, 0, 1, 7);
    addKneeBrace(g, cx, PLATE_Y - 4, 88, 0, -1, 7);
    if (cx > 18) addKneeBrace(g, cx, PLATE_Y - 4, 88, -1, 0, 7);
    if (cx < 134) addKneeBrace(g, cx, PLATE_Y - 4, 88, 1, 0, 7);
  }
  addTimberColumn(g, 18, 54);
  addTimberColumn(g, 134, 54);

  // Overhead tie-beams & eaves wall plates (y = 46..50)
  fillBox(g, 16, 46, 18, 136, PLATE_Y, 22, 'timber', PAL.timberDark);
  fillBox(g, 16, 46, 86, 136, PLATE_Y, 90, 'timber', PAL.timberDark);
  fillBox(g, 16, 46, 18, 20, PLATE_Y, 90, 'timber', PAL.timberDark);
  fillBox(g, 132, 46, 18, 136, PLATE_Y, 90, 'timber', PAL.timberDark);
  for (const cx of [56, 96]) {
    fillBox(g, cx - 2, 46, 20, cx + 2, 49, 88, 'timber', PAL.timberMid);
  }

  // Rear brew-kitchen wall (z = 19..22) & rear-side return walls (z = 20..54)
  fillBox(g, 18, PLINTH_TOP + 1, 19, 134, 17, 22, 'ashlar', PAL.stoneMid);
  fillBox(g, 18, 18, 19, 134, 46, 22, 'plaster', PAL.plasterWarm);
  fillBox(g, 18, PLINTH_TOP + 1, 20, 21, 17, 54, 'ashlar', PAL.stoneMid);
  fillBox(g, 18, 18, 20, 21, 46, 54, 'plaster', PAL.plasterWarm);
  fillBox(g, 131, PLINTH_TOP + 1, 20, 134, 17, 54, 'ashlar', PAL.stoneMid);
  fillBox(g, 131, 18, 20, 134, 46, 54, 'plaster', PAL.plasterWarm);
  // Half-timber mid-girdle beam on rear & return walls
  fillBox(g, 17, 17, 18, 135, 18, 23, 'timber', PAL.timberDark);
  fillBox(g, 17, 17, 18, 22, 18, 55, 'timber', PAL.timberDark);
  fillBox(g, 130, 17, 18, 135, 18, 55, 'timber', PAL.timberDark);

  // 4 recessed glazed mullion windows in rear & side brew-kitchen walls (glassPanes: 4)
  addWindowZ(g, 32, 46, 22, 36, 19, -1, glassSpecs, isFar);
  addWindowZ(g, 106, 120, 22, 36, 19, -1, glassSpecs, isFar);
  addWindowX(g, 30, 44, 22, 36, 18, -1, glassSpecs, isFar);
  addWindowX(g, 30, 44, 22, 36, 134, 1, glassSpecs, isFar);

  // Front slatted split-bamboo wind-screens flanking central open entrance
  addBambooScreenX(g, 21, 53, 88);
  addBambooScreenX(g, 99, 131, 88);

  // Hanging lantern iron brackets under front eaves (x = 56 & 96, z = 91) + tea-flag & teapot-sign poles
  for (const lx of [56, 96]) {
    fillBox(g, lx - 1, 46, 89, lx + 1, 48, 92, 'metal', PAL.iron, MAT_METAL);
  }
  // Front-West bamboo tea-flag pole (x = 14, z = 93) & Front-East teapot signboard bracket (x = 136, z = 91)
  fillBox(g, 14, 46, 89, 18, 48, 93, 'timber', PAL.bambooGold);
  fillBox(g, 12, 46, 92, 16, 48, 94, 'timber', PAL.bambooGold);
  fillBox(g, 134, 45, 89, 137, 47, 92, 'metal', PAL.iron, MAT_METAL);

  // -------------------------------------------------------------------------
  // 3. THICK LAYERED REED-THATCH HIPPED ROOF (y = 48..88)
  // -------------------------------------------------------------------------
  // Solid timber eaves fascia & rafters tying roof cleanly to wall plates
  fillBox(g, 12, 48, 13, 140, 50, 95, 'timber', PAL.timberDark);
  clearBox(g, 22, 48, 23, 130, 50, 85);

  const thatchGoldFn = getPainter('plaster', PAL.thatchGold);
  const thatchMidFn = getPainter('plaster', PAL.thatchMid);
  const thatchDarkFn = getPainter('plaster', PAL.thatchDark);
  const thatchMossFn = getPainter('plaster', PAL.thatchMoss);

  // Thick stepped layered hipped reed-thatch roof (x = 10..142, z = 11..97, y = 50..85)
  const rHalfX = 66;
  const rHalfZ = 43;
  const ridgeHalfX = 24;
  for (let z = 11; z <= 97; z += 1) {
    const vz = Math.abs(z - 54) / rHalfZ;
    for (let x = 10; x <= 142; x += 1) {
      const dx = Math.abs(x - MID_X);
      const vx = Math.max(0, (dx - ridgeHalfX) / (rHalfX - ridgeHalfX));
      const t = Math.max(vx, vz);
      if (t > 1.0) continue;
      // Slightly domed, thick rural thatch profile with stepped bundle courses
      const dome = Math.pow(Math.max(0, 1 - t), 0.92);
      const topY = 50 + Math.round(35 * dome);
      const thick = t > 0.85 ? 5 : 4;
      const yBot = Math.max(49, topY - thick);
      for (let y = yBot; y <= topY; y += 1) {
        const course = (y - 50) % 4;
        const hash = ((x * 37 + z * 59 + y * 13) & 31);
        const fn =
          hash === 0 || (t > 0.72 && hash <= 2)
            ? thatchMossFn
            : course === 0
              ? thatchDarkFn
              : course === 3
                ? thatchGoldFn
                : thatchMidFn;
        g.set(x, y, z, fn(x & ~1, y & ~1, z & ~1), MAT_SOLID);
      }
    }
  }
  // Woven bamboo ridge roll (y = 85..87) & crossed dark-cedar ridge saddle-spars
  fillBox(g, MID_X - ridgeHalfX - 2, RIDGE_Y - 1, 52, MID_X + ridgeHalfX + 2, RIDGE_Y + 1, 56, 'timber', PAL.bambooGold);
  for (const sx of [54, 68, 84, 98]) {
    fillBox(g, sx, RIDGE_Y, 50, sx + 1, RIDGE_Y + 3, 52, 'timber', PAL.timberDark);
    fillBox(g, sx, RIDGE_Y, 56, sx + 1, RIDGE_Y + 3, 58, 'timber', PAL.timberDark);
    fillBox(g, sx, RIDGE_Y + 2, 52, sx + 1, RIDGE_Y + 4, 56, 'timber', PAL.timberDark);
  }

  // -------------------------------------------------------------------------
  // 4. RED-BRICK TEA STOVE, HOLLOW CHIMNEY FLUE & DRY-CAVITY WATER BASINS
  // -------------------------------------------------------------------------
  // Interior red-brick tea-kettle stove (x = 70..86, z = 23..34, y = 7..17)
  fillBox(g, 70, PLINTH_TOP + 1, 23, 86, 17, 34, 'ashlar', PAL.brickRed);
  fillBox(g, 69, 17, 23, 87, 18, 35, 'ashlar', PAL.stoneLight);
  // Recessed firebox & glowing charcoal ember core (emissive_glow >= 3x3x3)
  clearBox(g, 75, PLINTH_TOP + 2, 27, 81, 14, 35);
  fillBox(g, 76, PLINTH_TOP + 1, 28, 80, PLINTH_TOP + 5, 32, 'metal', PAL.emberGlow, MAT_GLOW);
  // Large hammered-copper tea cauldron / kettle seated atop the stove (y = 19..26)
  fillBox(g, 74, 19, 26, 82, 24, 32, 'metal', PAL.copper, MAT_METAL);
  fillBox(g, 75, 25, 27, 81, 26, 31, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, 77, 27, 28, 79, 28, 30, 'metal', PAL.iron, MAT_METAL);

  // Exterior-integrated red-brick chimney shaft rising straight through thatch roof (x = 74..82, z = 16..24, y = 3..98)
  fillBox(g, 74, 3, 16, 82, 95, 24, 'ashlar', PAL.brickRed);
  fillBox(g, 73, 94, 15, 83, 96, 25, 'ashlar', PAL.stoneLight);
  fillBox(g, 74, 97, 16, 82, 98, 24, 'ashlar', PAL.brickDark);
  // TRUE hollow unobstructed vertical chimney flue (cleared via g.clearBox!)
  clearBox(g, 76, 12, 18, 80, 99, 22);

  // Dry-cavity carved granite roadside horse watering trough (x = 14..38, z = 94..102, y = 3..10)
  // Mounted via waterLayout v2 - strictly ZERO baked voxel water inside!
  fillBox(g, 14, 3, 94, 38, 10, 102, 'ashlar', PAL.stoneMid);
  fillBox(g, 14, 10, 94, 38, 10, 102, 'ashlar', PAL.stoneLight);
  clearBox(g, 16, 5, 96, 36, 10, 100);

  // Dry-cavity glazed ceramic fresh spring tea-water vat in rear-East brew kitchen (x = 114..126, z = 26..36)
  fillBox(g, 114, PLINTH_TOP + 1, 26, 126, 16, 36, 'plaster', PAL.ceramicBrown);
  fillBox(g, 114, 15, 26, 126, 16, 36, 'plaster', PAL.ceramicTeal);
  clearBox(g, 116, 9, 28, 124, 16, 34);

  // West exterior stacked firewood shelter rack (x = 10..17, z = 26..48, resting row-on-row)
  fillBox(g, 10, 3, 26, 17, 4, 48, 'ashlar', PAL.stoneDark);
  for (let ly = 5; ly <= 17; ly += 2) {
    fillBox(g, 11, ly, 28, 16, ly + 1, 46, 'timber', ly % 2 === 0 ? PAL.timberMid : PAL.timberWarm);
  }

  // -------------------------------------------------------------------------
  // 5. WALKABLE INTERIOR TEA HALL: BREW COUNTER, TEA JARS & TWIN TEA TABLES
  // -------------------------------------------------------------------------
  // Timber brew counter (x = 32..62, z = 40..46, y = 7..16)
  fillBox(g, 32, PLINTH_TOP + 1, 40, 62, PLINTH_TOP + 9, 46, 'timber', PAL.timberMid);
  fillBox(g, 31, PLINTH_TOP + 10, 39, 63, PLINTH_TOP + 10, 47, 'timber', PAL.timberWarm);
  // Celadon tea jars & stacked bowls on counter
  for (const jx of [35, 42, 49, 56]) {
    fillBox(g, jx, PLINTH_TOP + 11, 41, jx + 3, PLINTH_TOP + 15, 44, 'plaster', jx % 2 === 0 ? PAL.ceramicTeal : PAL.ceramicCream);
  }
  // Twin rustic timber tea tables & benches in main seating hall
  addTeaTableSet(g, 44, 68);
  addTeaTableSet(g, 108, 68);

  // -------------------------------------------------------------------------
  // 6. TIGHT BBOX MAPPER, CHANNEL REGISTRATION & FINISH HOOK
  // -------------------------------------------------------------------------
  const map = computeTightMapper(g);

  const glassPanes = glassSpecs.map((sp) => ({
    position: [map.toX(sp.cellX), map.toY(sp.cellY), map.toZ(sp.cellZ)],
    rotation: sp.rot,
    size: [+(sp.wCells * VS).toFixed(4), +(sp.hCells * VS).toFixed(4)],
    tint: sp.tint,
    opacity: 0.34,
  }));

  const clothParts = [
    {
      id: 'front_indigo_tea_flag',
      position: [map.toX(14), map.toY(46.5), map.toZ(93.5)],
      rotation: [0, 0, 0],
      size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.flagIndigo,
    },
    {
      id: 'front_left_eave_curtain',
      position: [map.toX(37), map.toY(47.5), map.toZ(90.5)],
      rotation: [0, 0, 0],
      size: [+(28 * VS).toFixed(4), +(8 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainLinen,
    },
    {
      id: 'front_right_eave_curtain',
      position: [map.toX(115), map.toY(47.5), map.toZ(90.5)],
      rotation: [0, 0, 0],
      size: [+(28 * VS).toFixed(4), +(8 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainLinen,
    },
  ];

  // Reusable warm paper-and-bamboo eaves lantern submesh (emissive_glow >= 2x2x2 core, top pivot at y = 11)
  const buildEaveLanternGrid = () => {
    const gL = new VoxelCraftGrid(8, 14, 8, { voxelSizeMeters: VS });
    fillBox(gL, 3, 9, 3, 4, 11, 4, 'metal', PAL.iron, MAT_METAL);
    fillBox(gL, 2, 8, 2, 5, 8, 5, 'timber', PAL.timberDark);
    fillBox(gL, 2, 3, 2, 5, 7, 5, 'metal', PAL.lanternGlow, MAT_GLOW);
    for (const rx of [1, 6]) {
      for (const rz of [1, 6]) {
        fillBox(gL, rx, 3, rz, rx, 7, rz, 'timber', PAL.timberDark);
      }
    }
    fillBox(gL, 2, 2, 2, 5, 2, 5, 'timber', PAL.timberDark);
    fillBox(gL, 3, 0, 3, 4, 1, 4, 'timber', PAL.bambooGold);
    return gL;
  };

  // Hanging carved ceramic teapot signboard submesh (top pivot at y = 11)
  const gSign = new VoxelCraftGrid(14, 13, 6, { voxelSizeMeters: VS });
  fillBox(gSign, 6, 9, 2, 7, 11, 3, 'metal', PAL.iron, MAT_METAL);
  fillBox(gSign, 2, 2, 2, 11, 8, 3, 'timber', PAL.timberDark);
  fillBox(gSign, 3, 3, 1, 10, 7, 4, 'plaster', PAL.lanternPaper);
  // Raised celadon teapot motif on both sides of the signboard
  fillBox(gSign, 5, 4, 1, 8, 6, 4, 'plaster', PAL.ceramicTeal);
  fillBox(gSign, 9, 5, 2, 10, 6, 3, 'plaster', PAL.ceramicTeal);

  const westLanternPos = [map.toX(56.5), map.toY(46), map.toZ(91.5)];
  const eastLanternPos = [map.toX(96.5), map.toY(46), map.toZ(91.5)];
  const signPos = [map.toX(136.5), map.toY(45), map.toZ(91.5)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: westLanternPos },
    { ...kineticParts[1], pivot: eastLanternPos },
    { ...kineticParts[2], pivot: signPos },
  ];

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach separable kinetic children with ZERO double offset
  const westLanternNode = buildKineticChild('teashed_west_lantern', buildEaveLanternGrid(), 0, 11.5, 0, westLanternPos, lodLevel);
  const eastLanternNode = buildKineticChild('teashed_east_lantern', buildEaveLanternGrid(), 0, 11.5, 0, eastLanternPos, lodLevel);
  const signNode = buildKineticChild('teashed_teapot_sign', gSign, 0, 9.5, 0, signPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(westLanternNode, eastLanternNode, signNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
  }

  if (isFar && handle?.object3D?.buffers) {
    handle.groundOffsetY = 0;
  }

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
