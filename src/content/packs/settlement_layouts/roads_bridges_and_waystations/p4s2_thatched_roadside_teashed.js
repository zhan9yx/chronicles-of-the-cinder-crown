/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_thatched_roadside_teashed.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c10_rdw_thatched_roadside_teashed` (茅顶歇茶棚 / Thatched Roadside Tea Shed)
 *
 * Welcoming roadside thatched-roof tea pavilion & waystation upgraded to 0.0625m (1/16m):
 *  - Grounded cobblestone plinth terrace (y = 0..8, 0.5625m walkable) with wide front (+Z) stone
 *    entry steps and flanking West/East stepped entries.
 *  - Mortised cedar post-and-beam pavilion frame with stone plinth shoes, pegged diagonal knee
 *    braces, exposed eaves rafter tails (`endgrain`), forged-iron collar straps, slatted
 *    split-bamboo wind-screens, and a half-timbered rear brew-kitchen wall with 4 recessed glazed
 *    mullion windows (`glassPanes: 4`).
 *  - 6.25cm `ArchitecturalRelief` sculpting: stepped stone buttress piers (`steppedPier`) along
 *    the rear & side brew-kitchen walls, plus radial voussoir arches (`archRing`) framing the
 *    red-brick tea-stove firebox and rear chimney breast.
 *  - Thick multi-course reed-thatch hipped roof (`paint('thatch', ...)`) with weathered moss
 *    accents, woven bamboo ridge roll, and crossed cedar ridge saddle-spars.
 *  - Rear red-brick tea-kettle stove with glowing ember firebox (`emissive_glow >= 3x3x3`), copper
 *    tea cauldron, and a true hollow unobstructed chimney flue straight through the thatch roof.
 *  - Dry-cavity carved stone roadside horse-watering trough & glazed ceramic spring tea-water vat
 *    mounted via `waterLayout` v2 (strictly ZERO baked water voxels).
 *  - Walkable interior tea hall with brew counter, celadon tea jars, twin timber tea tables and
 *    benches, 3 fluttering cloth tea-flags/valences (`clothParts: 3`), and 3 separable wind-driven
 *    kinetic submeshes (twin warm eaves lanterns with emissive_glow cores + hanging teapot signboard).
 */

import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_thatched_roadside_teashed';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 196; // 12.25m
const GRID_H = 140; // 8.75m
const GRID_D = 144; // 9.00m

const EXT_X0 = sc(6); // 8
const EXT_X1 = sc(146); // 187 -> 180 * 0.0625 = 11.25m
const EXT_Z0 = sc(8); // 10
const EXT_Z1 = sc(104); // 133 -> 124 * 0.0625 = 7.75m
const MID_X = sc(76); // 97
const MID_Z = sc(56); // 72

const GRADE = 0;
const PLINTH_TOP = sc(6); // 8 (0.5625m walkable terrace)
const PLATE_Y = sc(50); // 64 (4.00m)
const RIDGE_Y = sc(86); // 110 (6.875m)

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5;
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5;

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
    pivot: Object.freeze([staticToX(sc(56) + 0.5), staticToY(sc(46)), staticToZ(sc(91) + 0.5)]),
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
    pivot: Object.freeze([staticToX(sc(96) + 0.5), staticToY(sc(46)), staticToZ(sc(91) + 0.5)]),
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
    pivot: Object.freeze([staticToX(sc(136) + 0.5), staticToY(sc(45)), staticToZ(sc(91) + 0.5)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(78)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(40)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(78)), y: staticToY(PLINTH_TOP + 10), z: staticToZ(sc(34)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(78)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(44)) }) }),
    }),
    Object.freeze({
      id: 'west_tea_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(44)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(80)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(44)), y: staticToY(PLINTH_TOP + 6), z: staticToZ(sc(75)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(44)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(82)) }) }),
    }),
    Object.freeze({
      id: 'tea_jar_storage_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(50)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(50)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(50)), y: staticToY(PLINTH_TOP + 10), z: staticToZ(sc(45)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(50)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(53)) }) }),
    }),
    Object.freeze({
      id: 'horse_trough_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(26)), y: staticToY(sc(3)), z: staticToZ(sc(103)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(26)), y: staticToY(sc(9)), z: staticToZ(sc(99)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(26)), y: staticToY(sc(3)), z: staticToZ(sc(104)) }) }),
    }),
    Object.freeze({
      id: 'teashed_west_lantern_socket',
      part: 'teashed_west_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(56)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(94)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(56)), y: staticToY(sc(40)), z: staticToZ(sc(91)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(56)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(96)) }) }),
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
      at: Object.freeze([staticToX(sc(78)), staticToY(PLINTH_TOP + 10), staticToZ(sc(34))]),
    }),
    Object.freeze({
      id: 'west_tea_bench_seat',
      kind: 'seat',
      socket: 'west_tea_bench_socket',
      at: Object.freeze([staticToX(sc(44)), staticToY(PLINTH_TOP + 6), staticToZ(sc(75))]),
    }),
    Object.freeze({
      id: 'tea_jar_storage',
      kind: 'storage',
      slots: 10,
      accepts: Object.freeze(['tea_leaf', 'herb', 'ration', 'water_vessel']),
      socket: 'tea_jar_storage_socket',
      at: Object.freeze([staticToX(sc(50)), staticToY(PLINTH_TOP + 10), staticToZ(sc(45))]),
    }),
    Object.freeze({
      id: 'horse_trough_station',
      kind: 'station',
      domain: 'watering',
      socket: 'horse_trough_socket',
      at: Object.freeze([staticToX(sc(26)), staticToY(sc(9)), staticToZ(sc(99))]),
    }),
    Object.freeze({
      id: 'teashed_eave_lantern_light',
      kind: 'light',
      node: 'teashed_west_lantern',
      socket: 'teashed_west_lantern_socket',
      at: Object.freeze([staticToX(sc(56)), staticToY(sc(40)), staticToZ(sc(91))]),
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
  totalHeightM: r3(sc(98) * VS),
  roofStyle: 'layered_reed_thatch_hipped',
  massingTopology: 'open_pavilion_with_rear_brew_kitchen',
  signatureFeature: 'layered_thatch_eaves_bamboo_screens_kettle_chimney_and_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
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
      boundsVoxels: Object.freeze({ x0: sc(20), x1: sc(132), y0: PLINTH_TOP + 1, y1: PLATE_Y - 5, z0: sc(48), z1: sc(86) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'rear_brew_kitchen',
      name: '后部砖灶煮茶操作间',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: sc(20), x1: sc(132), y0: PLINTH_TOP + 1, y1: PLATE_Y - 5, z0: sc(24), z1: sc(46) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'brew_kitchen_tea_stove_flue',
      hearthBoundsVoxels: Object.freeze({ x0: sc(70), x1: sc(86), y0: PLINTH_TOP + 1, y1: sc(20), z0: sc(24), z1: sc(34) }),
      boundsVoxels: Object.freeze({ x0: sc(76), x1: sc(80), y0: sc(12), y1: sc(98), z0: sc(18), z1: sc(22) }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

// =========================================================================
// Surface Palette (integer hex, evaluated via paint() + subtle elevation shading)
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

function weatheredTone(fn, x, y, z) {
  const c = fn(x & ~1, y & ~1, z & ~1);
  if (y <= PLINTH_TOP + 3) return shadeColorHex(c, 0.90);
  if (y >= PLATE_Y - 6 && y <= PLATE_Y) return shadeColorHex(c, 0.92);
  return c;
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
        const c = mat === MAT_GLOW ? hex : weatheredTone(fn, x, y, z);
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
// Architectural Sub-Assemblies (0.0625m precision)
// =========================================================================

function addTimberColumn(g, cx, cz) {
  // Dressed stone moisture plinth shoe with stepped bevel
  fillBox(g, cx - 4, PLINTH_TOP + 1, cz - 4, cx + 4, PLINTH_TOP + 3, cz + 4, 'ashlar', PAL.stoneDark);
  fillBox(g, cx - 3, PLINTH_TOP + 4, cz - 3, cx + 3, PLINTH_TOP + 5, cz + 3, 'ashlar', PAL.stoneLight);
  // Mortised cedar post shaft & forged-iron base/head straps
  fillBox(g, cx - 2, PLINTH_TOP + 6, cz - 2, cx + 2, PLATE_Y - 1, cz + 2, 'timber', PAL.timberDark);
  fillBox(g, cx - 3, PLINTH_TOP + 7, cz - 3, cx + 3, PLINTH_TOP + 8, cz + 3, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, cx - 3, PLATE_Y - 8, cz - 3, cx + 3, PLATE_Y - 7, cz + 3, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, cx - 4, PLATE_Y - 6, cz - 4, cx + 4, PLATE_Y - 5, cz + 4, 'timber', PAL.timberMid);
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
  // Low stone & plank dado rail
  fillBox(g, x0, PLINTH_TOP + 1, zFixed - 1, x1, PLINTH_TOP + 3, zFixed + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, x0, PLINTH_TOP + 4, zFixed - 1, x1, PLINTH_TOP + 11, zFixed + 1, 'timber', PAL.timberMid);
  fillBox(g, x0, PLINTH_TOP + 12, zFixed - 2, x1, PLINTH_TOP + 14, zFixed + 2, 'timber', PAL.timberDark);
  // Slatted vertical bamboo canes & horizontal binding rails
  for (const ry of [sc(19), sc(31), sc(43)]) {
    fillBox(g, x0, ry, zFixed - 1, x1, ry + 1, zFixed + 1, 'timber', PAL.timberDark);
  }
  for (let x = x0 + 2; x <= x1 - 2; x += 4) {
    const tone = x % 8 === 0 ? PAL.bambooGold : PAL.bambooGreen;
    fillBox(g, x, sc(18), zFixed, x + 1, sc(44), zFixed, 'timber', tone);
  }
}

function addWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  clearBox(g, x0 + 2, y0 + 2, zIn, x1 - 2, y1 - 2, zOut);
  fillBox(g, x0, y0, zIn, x0 + 1, y1, wallZ + outDir, 'timber', PAL.timberDark);
  fillBox(g, x1 - 1, y0, zIn, x1, y1, wallZ + outDir, 'timber', PAL.timberDark);
  fillBox(g, x0 - 2, y1, zIn, x1 + 2, y1 + 2, wallZ + outDir * 2, 'timber', PAL.timberDark);
  fillBox(g, x0 - 2, y0 - 2, zIn, x1 + 2, y0, wallZ + outDir * 2, 'timber', PAL.timberMid);
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, mx, y0 + 1, wallZ - (outDir > 0 ? 1 : 0), mx, y1 - 1, wallZ - (outDir > 0 ? 1 : 0), 'timber', PAL.timberMid);
    fillBox(g, x0 + 1, my, wallZ - (outDir > 0 ? 1 : 0), x1 - 1, my, wallZ - (outDir > 0 ? 1 : 0), 'timber', PAL.timberMid);
    fillBox(g, x0 - 5, y0, wallZ + outDir, x0 - 1, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
    fillBox(g, x1 + 1, y0, wallZ + outDir, x1 + 5, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -2.0 : 2.0),
    rot: [0, 0, 0],
    wCells: Math.max(3, x1 - x0 - 2),
    hCells: Math.max(3, y1 - y0 - 2),
    tint: PAL.glassTint,
  });
}

function addWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  clearBox(g, xIn, y0 + 2, z0 + 2, xOut, y1 - 2, z1 - 2);
  fillBox(g, xIn, y0, z0, wallX + outDir, y1, z0 + 1, 'timber', PAL.timberDark);
  fillBox(g, xIn, y0, z1 - 1, wallX + outDir, y1, z1, 'timber', PAL.timberDark);
  fillBox(g, xIn, y1, z0 - 2, wallX + outDir * 2, y1 + 2, z1 + 2, 'timber', PAL.timberDark);
  fillBox(g, xIn, y0 - 2, z0 - 2, wallX + outDir * 2, y0, z1 + 2, 'timber', PAL.timberMid);
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'timber', PAL.timberMid);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), my, z0 + 1, wallX - (outDir > 0 ? 1 : 0), my, z1 - 1, 'timber', PAL.timberMid);
    fillBox(g, wallX + outDir, y0, z0 - 5, wallX + outDir, y1, z0 - 1, 'timber', PAL.shutterGreen);
    fillBox(g, wallX + outDir, y0, z1 + 1, wallX + outDir, y1, z1 + 5, 'timber', PAL.shutterGreen);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -2.0 : 2.0),
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: (z0 + z1 + 1) * 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: Math.max(3, z1 - z0 - 2),
    hCells: Math.max(3, y1 - y0 - 2),
    tint: PAL.glassTint,
  });
}

function addTeaTableSet(g, cx, cz) {
  // Rustic mortised plank tea table
  for (const dx of [-8, 8]) {
    fillBox(g, cx + dx - 1, PLINTH_TOP + 1, cz - 5, cx + dx + 1, PLINTH_TOP + 2, cz + 5, 'timber', PAL.timberDark);
    fillBox(g, cx + dx, PLINTH_TOP + 3, cz - 4, cx + dx + 1, PLINTH_TOP + 10, cz - 3, 'timber', PAL.timberDark);
    fillBox(g, cx + dx, PLINTH_TOP + 3, cz + 3, cx + dx + 1, PLINTH_TOP + 10, cz + 4, 'timber', PAL.timberDark);
  }
  fillBox(g, cx - 10, PLINTH_TOP + 11, cz - 6, cx + 10, PLINTH_TOP + 12, cz + 6, 'timber', PAL.timberWarm);
  // Glazed ceramic teapot & celadon tea bowls resting on tabletop
  fillBox(g, cx - 1, PLINTH_TOP + 13, cz - 1, cx + 1, PLINTH_TOP + 16, cz + 1, 'glaze', PAL.ceramicTeal);
  fillBox(g, cx - 6, PLINTH_TOP + 13, cz - 3, cx - 5, PLINTH_TOP + 14, cz - 2, 'glaze', PAL.ceramicCream);
  fillBox(g, cx + 5, PLINTH_TOP + 13, cz + 1, cx + 6, PLINTH_TOP + 14, cz + 2, 'glaze', PAL.ceramicCream);
  // Flanking low wooden benches
  for (const dz of [-12, 12]) {
    fillBox(g, cx - 8, PLINTH_TOP + 1, cz + dz - 1, cx - 6, PLINTH_TOP + 5, cz + dz + 1, 'timber', PAL.timberDark);
    fillBox(g, cx + 6, PLINTH_TOP + 1, cz + dz - 1, cx + 8, PLINTH_TOP + 5, cz + dz + 1, 'timber', PAL.timberDark);
    fillBox(g, cx - 10, PLINTH_TOP + 6, cz + dz - 2, cx + 10, PLINTH_TOP + 7, cz + dz + 2, 'timber', PAL.timberLight);
  }
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "roadside_horse_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 222,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "roadside_horse_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.0625,
          y: 0.8125,
          z: 3.3438,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
  Object.freeze({
    id: "brew_kitchen_spring_vat",
    closedShell: true,
    initialMass: 0,
    capacityL: 172,
    spillRimY: 1.25,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "brew_kitchen_spring_vat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.4688,
          y: 1.25,
          z: -2,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED COBBLESTONE TERRACE, STONE APRON & STEPPED ENTRIES (y = 0..8)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 3, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 1, 3, EXT_Z0 + 1, EXT_X1 - 1, 3, EXT_Z1 - 1, 'ashlar', PAL.cobbleWarm);
  // Raised tea-pavilion stone plinth terrace with stepped coping lip (y = 4..8)
  fillBox(g, sc(14), 4, sc(14), sc(138), PLINTH_TOP, sc(92), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(14) - 1, PLINTH_TOP, sc(14) - 1, sc(138) + 1, PLINTH_TOP, sc(92) + 1, 'ashlar', PAL.stoneLight);
  fillBox(g, sc(16), PLINTH_TOP, sc(16), sc(136), PLINTH_TOP, sc(90), 'ashlar', PAL.cobbleWarm);

  // Front (+Z) wide three-step stone entrance
  fillBox(g, sc(54), 4, sc(93), sc(98), 7, sc(95), 'ashlar', PAL.stoneLight);
  fillBox(g, sc(54), 4, sc(96), sc(98), 5, sc(98), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(54), 4, sc(99), sc(98), 4, sc(101), 'ashlar', PAL.stoneLight);

  // West (-X) & East (+X) side stone entry steps
  fillBox(g, sc(11), 4, sc(56), sc(13), 6, sc(74), 'ashlar', PAL.stoneLight);
  fillBox(g, sc(8), 4, sc(56), sc(10), 4, sc(74), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(139), 4, sc(56), sc(141), 6, sc(74), 'ashlar', PAL.stoneLight);
  fillBox(g, sc(142), 4, sc(56), sc(144), 4, sc(74), 'ashlar', PAL.stoneMid);

  // -------------------------------------------------------------------------
  // 2. CEDAR POST-AND-BEAM FRAME, REAR BREW-KITCHEN WALL & BAMBOO SCREENS
  // -------------------------------------------------------------------------
  const colXs = [sc(18), sc(56), sc(96), sc(134)];
  for (const cx of colXs) {
    addTimberColumn(g, cx, sc(20));
    addTimberColumn(g, cx, sc(88));
    addKneeBrace(g, cx, PLATE_Y - 5, sc(20), 0, 1, 9);
    addKneeBrace(g, cx, PLATE_Y - 5, sc(88), 0, -1, 9);
    if (cx > sc(18)) addKneeBrace(g, cx, PLATE_Y - 5, sc(88), -1, 0, 9);
    if (cx < sc(134)) addKneeBrace(g, cx, PLATE_Y - 5, sc(88), 1, 0, 9);
  }
  addTimberColumn(g, sc(18), sc(54));
  addTimberColumn(g, sc(134), sc(54));

  // Overhead tie-beams & eaves wall plates
  fillBox(g, sc(16), sc(46), sc(18), sc(136), PLATE_Y, sc(22), 'timber', PAL.timberDark);
  fillBox(g, sc(16), sc(46), sc(86), sc(136), PLATE_Y, sc(90), 'timber', PAL.timberDark);
  fillBox(g, sc(16), sc(46), sc(18), sc(20), PLATE_Y, sc(90), 'timber', PAL.timberDark);
  fillBox(g, sc(132), sc(46), sc(18), sc(136), PLATE_Y, sc(90), 'timber', PAL.timberDark);
  for (const cx of [sc(56), sc(96)]) {
    fillBox(g, cx - 2, sc(46), sc(20), cx + 2, sc(49), sc(88), 'timber', PAL.timberMid);
  }

  // Rear brew-kitchen wall & rear-side return walls
  fillBox(g, sc(18), PLINTH_TOP + 1, sc(19), sc(134), sc(17), sc(22), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(18), sc(18), sc(19), sc(134), sc(46), sc(22), 'plaster', PAL.plasterWarm);
  fillBox(g, sc(18), PLINTH_TOP + 1, sc(20), sc(21), sc(17), sc(54), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(18), sc(18), sc(20), sc(21), sc(46), sc(54), 'plaster', PAL.plasterWarm);
  fillBox(g, sc(131), PLINTH_TOP + 1, sc(20), sc(134), sc(17), sc(54), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(131), sc(18), sc(20), sc(134), sc(46), sc(54), 'plaster', PAL.plasterWarm);
  // Half-timber mid-girdle beam & vertical framing studs on rear & return walls
  fillBox(g, sc(17), sc(17), sc(18), sc(135), sc(18) + 1, sc(23), 'timber', PAL.timberDark);
  fillBox(g, sc(17), sc(17), sc(18), sc(22), sc(18) + 1, sc(55), 'timber', PAL.timberDark);
  fillBox(g, sc(130), sc(17), sc(18), sc(135), sc(18) + 1, sc(55), 'timber', PAL.timberDark);

  // 6.25cm ArchitecturalRelief: Stepped stone buttress piers along rear & side brew-kitchen walls
  const stoneMidFn = getPainter('ashlar', PAL.stoneMid);
  const stoneLightFn = getPainter('ashlar', PAL.stoneLight);
  const rearWall = wallFrame(g, 'rear', sc(19));
  for (const px of colXs) {
    steppedPier(rearWall, { center: px, base: GRADE, spring: sc(18), half: 3, stone: stoneMidFn, trim: stoneLightFn });
  }
  const leftWall = wallFrame(g, 'left', sc(18));
  const rightWall = wallFrame(g, 'right', sc(134));
  steppedPier(leftWall, { center: sc(54), base: GRADE, spring: sc(18), half: 3, stone: stoneMidFn, trim: stoneLightFn });
  steppedPier(rightWall, { center: sc(54), base: GRADE, spring: sc(18), half: 3, stone: stoneMidFn, trim: stoneLightFn });

  // 4 recessed glazed mullion windows in rear & side brew-kitchen walls (glassPanes: 4)
  addWindowZ(g, sc(32), sc(46), sc(22), sc(36), sc(19), -1, glassSpecs, isFar);
  addWindowZ(g, sc(106), sc(120), sc(22), sc(36), sc(19), -1, glassSpecs, isFar);
  addWindowX(g, sc(30), sc(44), sc(22), sc(36), sc(18), -1, glassSpecs, isFar);
  addWindowX(g, sc(30), sc(44), sc(22), sc(36), sc(134), 1, glassSpecs, isFar);

  // Front slatted split-bamboo wind-screens flanking central open entrance
  addBambooScreenX(g, sc(21), sc(53), sc(88));
  addBambooScreenX(g, sc(99), sc(131), sc(88));

  // Hanging lantern iron brackets under front eaves + tea-flag & teapot-sign poles
  for (const lx of [sc(56), sc(96)]) {
    fillBox(g, lx - 1, sc(46), sc(89), lx + 1, sc(48), sc(92), 'metal', PAL.iron, MAT_METAL);
  }
  fillBox(g, sc(14), sc(46), sc(89), sc(18), sc(48), sc(93), 'timber', PAL.bambooGold);
  fillBox(g, sc(12), sc(46), sc(92), sc(16), sc(48), sc(94), 'timber', PAL.bambooGold);
  fillBox(g, sc(134), sc(45), sc(89), sc(137), sc(47), sc(92), 'metal', PAL.iron, MAT_METAL);

  // -------------------------------------------------------------------------
  // 3. THICK LAYERED REED-THATCH HIPPED ROOF & EXPOSED EAVES RAFTERS
  // -------------------------------------------------------------------------
  // Solid timber eaves fascia & exposed rafter tails (`endgrain` tips)
  fillBox(g, sc(12), sc(48), sc(13), sc(140), PLATE_Y, sc(95), 'timber', PAL.timberDark);
  clearBox(g, sc(22), sc(48), sc(23), sc(130), PLATE_Y, sc(85));
  for (let rx = sc(16); rx <= sc(136); rx += 8) {
    fillBox(g, rx, PLATE_Y - 2, sc(94), rx + 1, PLATE_Y - 1, sc(97), 'endgrain', PAL.timberWarm);
    fillBox(g, rx, PLATE_Y - 2, sc(11), rx + 1, PLATE_Y - 1, sc(14), 'endgrain', PAL.timberWarm);
  }
  for (let rz = sc(18); rz <= sc(90); rz += 8) {
    fillBox(g, sc(10), PLATE_Y - 2, rz, sc(13), PLATE_Y - 1, rz + 1, 'endgrain', PAL.timberWarm);
    fillBox(g, sc(139), PLATE_Y - 2, rz, sc(142), PLATE_Y - 1, rz + 1, 'endgrain', PAL.timberWarm);
  }

  const thatchGoldFn = getPainter('thatch', PAL.thatchGold);
  const thatchMidFn = getPainter('thatch', PAL.thatchMid);
  const thatchDarkFn = getPainter('thatch', PAL.thatchDark);
  const thatchMossFn = getPainter('thatch', PAL.thatchMoss);

  // Thick stepped layered hipped reed-thatch roof
  const rX0 = sc(10);
  const rX1 = sc(142);
  const rZ0 = sc(11);
  const rZ1 = sc(97);
  const rCenterZ = sc(54);
  const rHalfX = sc(66);
  const rHalfZ = sc(43);
  const ridgeHalfX = sc(24);
  const roofRise = sc(35);
  for (let z = rZ0; z <= rZ1; z += 1) {
    const vz = Math.abs(z - rCenterZ) / rHalfZ;
    for (let x = rX0; x <= rX1; x += 1) {
      const dx = Math.abs(x - MID_X);
      const vx = Math.max(0, (dx - ridgeHalfX) / (rHalfX - ridgeHalfX));
      const t = Math.max(vx, vz);
      if (t > 1.0) continue;
      const dome = Math.pow(Math.max(0, 1 - t), 0.92);
      const topY = PLATE_Y + Math.round(roofRise * dome);
      const thick = t > 0.85 ? 6 : 5;
      const yBot = Math.max(PLATE_Y - 1, topY - thick);
      for (let y = yBot; y <= topY; y += 1) {
        const course = (y - PLATE_Y) % 5;
        const hash = ((x >> 1) * 37 + (z >> 1) * 59 + (y >> 1) * 13) & 31;
        const fn =
          hash === 0 || (t > 0.72 && hash <= 2)
            ? thatchMossFn
            : course === 0
              ? thatchDarkFn
              : course === 4
                ? thatchGoldFn
                : thatchMidFn;
        g.set(x, y, z, fn(x & ~1, y & ~1, z & ~1), MAT_SOLID);
      }
    }
  }
  // Woven bamboo ridge roll & crossed dark-cedar ridge saddle-spars
  fillBox(g, MID_X - ridgeHalfX - 3, RIDGE_Y - 1, sc(52), MID_X + ridgeHalfX + 3, RIDGE_Y + 2, sc(56), 'timber', PAL.bambooGold);
  for (const sx of [sc(54), sc(68), sc(84), sc(98)]) {
    fillBox(g, sx, RIDGE_Y, sc(50), sx + 2, RIDGE_Y + 4, sc(52), 'timber', PAL.timberDark);
    fillBox(g, sx, RIDGE_Y, sc(56), sx + 2, RIDGE_Y + 4, sc(58), 'timber', PAL.timberDark);
    fillBox(g, sx, RIDGE_Y + 3, sc(52), sx + 2, RIDGE_Y + 5, sc(56), 'timber', PAL.timberDark);
  }

  // -------------------------------------------------------------------------
  // 4. RED-BRICK TEA STOVE, ARCHED FIREBOX, HOLLOW CHIMNEY FLUE & WATER BASINS
  // -------------------------------------------------------------------------
  // Interior red-brick tea-kettle stove with radial voussoir arch (`archRing`)
  fillBox(g, sc(70), PLINTH_TOP + 1, sc(23), sc(86), sc(17), sc(34), 'ashlar', PAL.brickRed);
  fillBox(g, sc(69), sc(17), sc(23), sc(87), sc(18) + 1, sc(35), 'ashlar', PAL.stoneLight);
  clearBox(g, sc(75), PLINTH_TOP + 2, sc(27), sc(81), sc(14), sc(35));
  const brickRedFn = getPainter('ashlar', PAL.brickRed);
  const brickDarkFn = getPainter('ashlar', PAL.brickDark);
  const stoveFront = wallFrame(g, 'front', sc(34));
  archRing(stoveFront, {
    center: sc(78),
    spring: PLINTH_TOP + 4,
    radius: 5,
    thickness: 2,
    depth: 2,
    stone: brickRedFn,
    joint: brickDarkFn,
    key: stoneLightFn,
  });
  // Glowing charcoal ember core (emissive_glow >= 3x3x3)
  fillBox(g, sc(76), PLINTH_TOP + 1, sc(28), sc(80), PLINTH_TOP + 6, sc(32), 'metal', PAL.emberGlow, MAT_GLOW);
  // Large hammered-copper tea cauldron / kettle seated atop the stove
  fillBox(g, sc(74), sc(19), sc(26), sc(82), sc(24), sc(32), 'metal', PAL.copper, MAT_METAL);
  fillBox(g, sc(75), sc(25), sc(27), sc(81), sc(26), sc(31), 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, sc(77), sc(27), sc(28), sc(79), sc(28), sc(30), 'metal', PAL.iron, MAT_METAL);

  // Exterior-integrated red-brick chimney shaft rising straight through thatch roof + relieving arch
  fillBox(g, sc(74), 4, sc(16), sc(82), sc(95), sc(24), 'ashlar', PAL.brickRed);
  fillBox(g, sc(73), sc(94), sc(15), sc(83), sc(96), sc(25), 'ashlar', PAL.stoneLight);
  fillBox(g, sc(74), sc(97), sc(16), sc(82), sc(98), sc(24), 'ashlar', PAL.brickDark);
  const rearChimney = wallFrame(g, 'rear', sc(16));
  archRing(rearChimney, {
    center: sc(78),
    spring: PLINTH_TOP + 10,
    radius: 5,
    thickness: 2,
    depth: 2,
    stone: brickRedFn,
    joint: brickDarkFn,
    key: stoneLightFn,
  });
  // TRUE hollow unobstructed vertical chimney flue (cleared via g.clearBox!)
  clearBox(g, sc(76), sc(12), sc(18), sc(80), sc(99), sc(22));

  // Dry-cavity carved granite roadside horse watering trough (strictly ZERO baked water voxels!)
  fillBox(g, sc(14), 4, sc(94), sc(38), sc(10), sc(102), 'ashlar', PAL.stoneMid);
  fillBox(g, sc(14), sc(10), sc(94), sc(38), sc(10), sc(102), 'ashlar', PAL.stoneLight);
  clearBox(g, sc(16), sc(5), sc(96), sc(36), sc(10), sc(100));

  // Dry-cavity glazed ceramic fresh spring tea-water vat in rear-East brew kitchen
  fillBox(g, sc(114), PLINTH_TOP + 1, sc(26), sc(126), sc(16), sc(36), 'glaze', PAL.ceramicBrown);
  fillBox(g, sc(114), sc(15), sc(26), sc(126), sc(16), sc(36), 'glaze', PAL.ceramicTeal);
  clearBox(g, sc(116), sc(9), sc(28), sc(124), sc(16), sc(34));

  // West exterior stacked firewood shelter rack
  fillBox(g, sc(10), 4, sc(26), sc(17), 5, sc(48), 'ashlar', PAL.stoneDark);
  for (let ly = 6; ly <= sc(17); ly += 3) {
    fillBox(g, sc(11), ly, sc(28), sc(16), ly + 1, sc(46), 'timber', ly % 2 === 0 ? PAL.timberMid : PAL.timberWarm);
  }

  // -------------------------------------------------------------------------
  // 5. WALKABLE INTERIOR TEA HALL: BREW COUNTER, TEA JARS & TWIN TEA TABLES
  // -------------------------------------------------------------------------
  fillBox(g, sc(32), PLINTH_TOP + 1, sc(40), sc(62), PLINTH_TOP + 11, sc(46), 'timber', PAL.timberMid);
  fillBox(g, sc(31), PLINTH_TOP + 12, sc(39), sc(63), PLINTH_TOP + 13, sc(47), 'timber', PAL.timberWarm);
  for (const jx of [sc(35), sc(42), sc(49), sc(56)]) {
    fillBox(g, jx, PLINTH_TOP + 14, sc(41), jx + 4, PLINTH_TOP + 19, sc(44), 'glaze', jx % 2 === 0 ? PAL.ceramicTeal : PAL.ceramicCream);
  }
  addTeaTableSet(g, sc(44), sc(68));
  addTeaTableSet(g, sc(108), sc(68));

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
      position: [map.toX(sc(14)), map.toY(sc(46.5)), map.toZ(sc(93.5))],
      rotation: [0, 0, 0],
      size: [+(sc(7) * VS).toFixed(4), +(sc(22) * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.flagIndigo,
    },
    {
      id: 'front_left_eave_curtain',
      position: [map.toX(sc(37)), map.toY(sc(47.5)), map.toZ(sc(90.5))],
      rotation: [0, 0, 0],
      size: [+(sc(28) * VS).toFixed(4), +(sc(8) * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainLinen,
    },
    {
      id: 'front_right_eave_curtain',
      position: [map.toX(sc(115)), map.toY(sc(47.5)), map.toZ(sc(90.5))],
      rotation: [0, 0, 0],
      size: [+(sc(28) * VS).toFixed(4), +(sc(8) * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainLinen,
    },
  ];

  // Reusable warm paper-and-bamboo eaves lantern submesh (scaled to 0.0625m, top pivot at y = 14)
  const buildEaveLanternGrid = () => {
    const gL = new VoxelCraftGrid(10, 18, 10, { voxelSizeMeters: VS });
    fillBox(gL, 4, 12, 4, 5, 14, 5, 'metal', PAL.iron, MAT_METAL);
    fillBox(gL, 2, 10, 2, 7, 11, 7, 'timber', PAL.timberDark);
    fillBox(gL, 3, 4, 3, 6, 9, 6, 'metal', PAL.lanternGlow, MAT_GLOW);
    for (const rx of [2, 7]) {
      for (const rz of [2, 7]) {
        fillBox(gL, rx, 4, rz, rx, 9, rz, 'timber', PAL.timberDark);
      }
    }
    fillBox(gL, 2, 3, 2, 7, 3, 7, 'timber', PAL.timberDark);
    fillBox(gL, 4, 0, 4, 5, 2, 5, 'timber', PAL.bambooGold);
    return gL;
  };

  // Hanging carved ceramic teapot signboard submesh (scaled to 0.0625m, top pivot at y = 13)
  const gSign = new VoxelCraftGrid(18, 17, 8, { voxelSizeMeters: VS });
  fillBox(gSign, 8, 11, 3, 9, 14, 4, 'metal', PAL.iron, MAT_METAL);
  fillBox(gSign, 2, 2, 3, 15, 10, 4, 'timber', PAL.timberDark);
  fillBox(gSign, 4, 4, 2, 13, 9, 5, 'plaster', PAL.lanternPaper);
  fillBox(gSign, 6, 5, 2, 10, 8, 5, 'glaze', PAL.ceramicTeal);
  fillBox(gSign, 11, 6, 3, 13, 7, 4, 'glaze', PAL.ceramicTeal);

  const westLanternPos = [map.toX(sc(56) + 0.5), map.toY(sc(46)), map.toZ(sc(91) + 0.5)];
  const eastLanternPos = [map.toX(sc(96) + 0.5), map.toY(sc(46)), map.toZ(sc(91) + 0.5)];
  const signPos = [map.toX(sc(136) + 0.5), map.toY(sc(45)), map.toZ(sc(91) + 0.5)];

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
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach separable kinetic children with ZERO double offset
  const westLanternNode = buildKineticChild('teashed_west_lantern', buildEaveLanternGrid(), 0, 14.5, 0, westLanternPos, lodLevel);
  const eastLanternNode = buildKineticChild('teashed_east_lantern', buildEaveLanternGrid(), 0, 14.5, 0, eastLanternPos, lodLevel);
  const signNode = buildKineticChild('teashed_teapot_sign', gSign, 0, 12.5, 0, signPos, lodLevel);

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
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,7.875,7.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":3.1,"floorY":0,"ceiling":6.6937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
