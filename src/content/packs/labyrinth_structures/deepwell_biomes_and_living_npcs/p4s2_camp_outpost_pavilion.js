/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_outpost_pavilion.js
 * Wave U1F11 Seat 5 In-Place Mastercraft Variant B Upgrade (0.0625m):
 * `c7_dw_camp_outpost_pavilion` (深井前哨凉亭营地 / Deepwell Expedition Outpost Pavilion)
 *
 * Upper Deepwell Floors 5-15 fortified stone-and-timber expedition lookout pavilion at 0.0625m:
 *  - Grounded cut-stone command plinth & broad +Z stepped entrance (y = 0..8, 0.56m walkable)
 *    flanked by twin glowing iron signal braziers (`emissive_glow`).
 *  - Four complete dressed-stone half-parapet & heavy oak colonnade facades with 6.25cm
 *    `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) buttresses, portal arch,
 *    eave corbels, 8 mullioned lookout windows (`glassPanes: 8`), North command-pier heraldic
 *    rune crest (`emissive_rune`), and 4 crimson expedition banners & canvas windbreak curtains
 *    (`clothParts: 4`).
 *  - Double-eave pyramidal wood-shingle roof crowned by a verdigris-copper lookout bell cupola
 *    housing a separable swinging bronze alarm bell and rooftop wind vane.
 *  - Two dry-cavity water troughs driven strictly by `waterLayout` v2 (ZERO baked voxel water):
 *    West exterior carved stone watering trough (`outpost_stone_watering_trough`) and East flank
 *    outpost cistern basin (`outpost_east_cistern_basin`).
 *  - Walkable interior command pavilion featuring a central deepwell terrain sand-table, duty
 *    bench, marching soup brazier (`emissive_glow`), and ration crates, plus 3 separable
 *    pivot-centered kinetic submeshes: `outpost_signal_bell`, `outpost_gate_lantern`, and
 *    `outpost_spire_vane`.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_outpost_pavilion';

const VS = 0.0625;
const GRID_W = 184; // 11.50m
const GRID_H = 180; // 11.25m
const GRID_D = 184; // 11.50m

const EXT_X0 = 10;
const EXT_X1 = 174;
const EXT_Z0 = 10;
const EXT_Z1 = 174;

const BODY_X0 = 31;
const BODY_X1 = 154;
const BODY_Z0 = 31;
const BODY_Z1 = 143;
const MID_X = 92;
const MID_Z = 87;

const GRADE = 0;
const PLINTH_TOP = 8; // 0.5625m walkable stone terrace
const PARAPET_Y = 33;
const PLATE_Y = 72;
const CUPOLA_Y = 125;
const SPIRE_Y = 166;

const PORTAL_X0 = 72;
const PORTAL_X1 = 113;
const PORTAL_H = 49;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 92.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 92.5

const staticToX = (gx) => +((gx - TIGHT_CX) * VS).toFixed(4);
const staticToY = (gy) => +(gy * VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * VS).toFixed(4);

const MAT_SOLID = 'default';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: BODY_X0,
  b: BODY_X1,
  c: BODY_Z0,
  d: BODY_Z1,
  grade: PLINTH_TOP,
  plate: PLATE_Y,
});

// Strict waterLayout v2 for dry-cavity outpost watering trough & cistern basin (ZERO baked water)


export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'outpost_signal_bell',
    node: 'outpost_signal_bell',
    label: '前哨钟楼青铜警钟',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.22,
    speed: 1.1,
    pivot: Object.freeze([staticToX(MID_X), staticToY(150), staticToZ(MID_Z)]),
  }),
  Object.freeze({
    id: 'outpost_gate_lantern',
    node: 'outpost_gate_lantern',
    label: '哨岗门廊防风铜灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.0,
    pivot: Object.freeze([staticToX(MID_X), staticToY(59), staticToZ(BODY_Z1 + 3)]),
  }),
  Object.freeze({
    id: 'outpost_spire_vane',
    node: 'outpost_spire_vane',
    label: '钟楼顶测风铜标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.5,
    pivot: Object.freeze([staticToX(MID_X), staticToY(SPIRE_Y), staticToZ(MID_Z)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sand_table_command_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 15), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 28) }) }),
    }),
    Object.freeze({
      id: 'outpost_bell_socket',
      part: 'outpost_signal_bell',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z - 20) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(143), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z - 26) }) }),
    }),
    Object.freeze({
      id: 'duty_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(118), y: staticToY(PLINTH_TOP + 1), z: staticToZ(61) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(131), y: staticToY(PLINTH_TOP + 8), z: staticToZ(51) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(113), y: staticToY(PLINTH_TOP + 1), z: staticToZ(67) }) }),
    }),
    Object.freeze({
      id: 'outpost_supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(59) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(49), y: staticToY(PLINTH_TOP + 10), z: staticToZ(46) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(61), y: staticToY(PLINTH_TOP + 1), z: staticToZ(64) }) }),
    }),
    Object.freeze({
      id: 'gate_lantern_socket',
      part: 'outpost_gate_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(51), z: staticToZ(BODY_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 18) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'outpost_command_table',
      kind: 'station',
      domain: 'expedition_command',
      socket: 'sand_table_command_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 15), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'outpost_alarm_bell_station',
      kind: 'station',
      domain: 'outpost_signal',
      node: 'outpost_signal_bell',
      socket: 'outpost_bell_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(143), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'outpost_duty_seat',
      kind: 'seat',
      socket: 'duty_bench_socket',
      at: Object.freeze([staticToX(131), staticToY(PLINTH_TOP + 8), staticToZ(51)]),
    }),
    Object.freeze({
      id: 'outpost_ration_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ration', 'rope', 'torch', 'map', 'tool']),
      socket: 'outpost_supply_crate_socket',
      at: Object.freeze([staticToX(49), staticToY(PLINTH_TOP + 10), staticToZ(46)]),
    }),
    Object.freeze({
      id: 'outpost_portal_light',
      kind: 'light',
      node: 'outpost_gate_lantern',
      socket: 'gate_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(51), staticToZ(BODY_Z1 + 3)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '深井前哨凉亭营地',
  nameZh: '深井前哨凉亭营地',
  nameEn: 'Deepwell Expedition Outpost Pavilion',
  lore: '浅层深井台地围砌矮石护墙搭起的重檐石木前哨凉亭，正面双烽火盆与防风铜灯守望井道，亭顶铜绿钟楼悬青铜警钟，屋内设深井地形沙盘与值夜铺位，两侧配干腔饮马石槽与蓄水盆。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(167 * VS),
  roofStyle: 'double_eave_pyramidal_shingle_with_bronze_bell_cupola',
  massingTopology: 'fortified_stone_parapet_outpost_watch_pavilion',
  signatureFeature: 'twin_signal_braziers_double_eave_bell_cupola_and_terrain_sand_table',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['safe_camp', 'upper_deepwell', 'outpost_pavilion', 'hearth_rest']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'outpost_command_pavilion',
      name: '深井前哨值守指挥亭',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 5)]),
        max: Object.freeze([staticToX(BODY_X1 - 5), staticToY(PLATE_Y - 3), staticToZ(BODY_Z1 - 5)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'outpost_south_portal',
      facing: '+Z',
      widthMeters: r3((PORTAL_X1 - PORTAL_X0) * VS),
      heightMeters: r3(PORTAL_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 24), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'outpost_terrace_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 5)]),
        max: Object.freeze([staticToX(BODY_X1 - 5), staticToY(PLATE_Y - 5), staticToZ(BODY_Z1 - 5)]),
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDark: 0x42474c,
  stoneMid: 0x5c6268,
  stoneLight: 0x7c8287,
  stoneTrim: 0x9ca2a8,
  timberDark: 0x3d2b1f,
  timberMid: 0x5b412d,
  timberWarm: 0x7c5a3e,
  shingleDark: 0x44352a,
  shingleMid: 0x5d4837,
  shingleLight: 0x745a44,
  sandTable: 0xc2ab82,
  canvasWarm: 0xd6caa8,
  crateWood: 0x9b7c54,
  crimsonBanner: 0x8d3b32,
  ironDark: 0x2b2f35,
  bronzeDark: 0x6b532e,
  bronzeBright: 0xb8944c,
  copperCap: 0x4e7a6d,
  brazierFire: 0xe86a2c,
  lanternAmber: 0xffd47e,
  crestRune: 0x6ce8ff,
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
        const c = (mat === MAT_GLOW || mat === MAT_RUNE) ? hex : fn(x, y, z);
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
// Architectural Sub-Assemblies (0.0625m Variant B)
// =========================================================================

function buildFortifiedPlinthAndBraziers(g, isFar) {
  // Grounded stone apron defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 3, GRADE + 1, EXT_Z0 + 3, EXT_X1 - 3, GRADE + 3, EXT_Z1 - 3, 'ashlar', PAL.stoneMid);

  // Main fortified outpost command plinth (y = 0..8, walkable 0.5625m)
  fillBox(g, BODY_X0 - 15, GRADE, BODY_Z0 - 10, BODY_X1 + 15, PLINTH_TOP, BODY_Z1 + 15, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0 + 3, PLINTH_TOP, BODY_Z0 + 3, BODY_X1 - 3, PLINTH_TOP, BODY_Z1 - 3, 'ashlar', PAL.stoneLight);
  if (!isFar) {
    fillBox(g, BODY_X0 - 15, PLINTH_TOP, BODY_Z0 - 10, BODY_X1 + 15, PLINTH_TOP, BODY_Z0 - 9, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X0 - 15, PLINTH_TOP, BODY_Z1 + 14, BODY_X1 + 15, PLINTH_TOP, BODY_Z1 + 15, 'ashlar', PAL.stoneTrim);
  }

  // Broad +Z stepped stone entry stairs (z = 159..172, 4 smooth steps)
  for (let s = 0; s < 4; s += 1) {
    const z0 = 159 + s * 4;
    const z1 = Math.min(EXT_Z1 - 1, z0 + 3);
    const yTop = Math.max(GRADE + 2, PLINTH_TOP - s * 2);
    fillBox(g, PORTAL_X0 - 3, GRADE + 1, z0, PORTAL_X1 + 3, yTop, z1, 'ashlar', PAL.stoneTrim);
  }

  // Twin Iron-Cradled Outpost Signal Braziers flanking the +Z entrance (x = 59 & 125, z = 151)
  for (const bx of [59, 125]) {
    fillBox(g, bx - 5, PLINTH_TOP + 1, 146, bx + 5, 19, 156, 'ashlar', PAL.stoneDark);
    fillBox(g, bx - 6, 20, 145, bx + 6, 22, 157, 'ashlar', PAL.stoneTrim);
    fillBox(g, bx - 5, 23, 146, bx + 5, 27, 156, 'metal', PAL.ironDark, MAT_METAL);
    clearBox(g, bx - 3, 24, 148, bx + 3, 28, 154);
    fillBox(g, bx - 3, 24, 148, bx + 3, 28, 154, 'metal', PAL.brazierFire, MAT_GLOW);
  }
}

function buildPavilionParapetAndColonnade(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wallT = 5;

  // 1. Thick dressed-stone half-parapet walls around all 4 facades (y = 9..PARAPET_Y)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, PARAPET_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, PARAPET_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, PARAPET_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, PARAPET_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Upper timber watch gallery walls (y = 34..PLATE_Y)
  fillBox(g, BODY_X0, PARAPET_Y + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'timber', PAL.timberMid);
  fillBox(g, BODY_X0, PARAPET_Y + 1, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'timber', PAL.timberMid);
  fillBox(g, BODY_X0, PARAPET_Y + 1, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'timber', PAL.timberMid);
  fillBox(g, BODY_X1 - wallT + 1, PARAPET_Y + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'timber', PAL.timberMid);

  // 6.25cm True 3D Architectural Relief on All 4 Facades (`wallFrame`, `steppedPier`, `archRing`)
  const fSouth = wallFrame(g, 'front', BODY_Z1);
  const fNorth = wallFrame(g, 'rear', BODY_Z0);
  const fWest = wallFrame(g, 'left', BODY_X0);
  const fEast = wallFrame(g, 'right', BODY_X1);

  const stoneLightPaint = getPainter('ashlar', PAL.stoneLight);
  const stoneTrimPaint = getPainter('ashlar', PAL.stoneTrim);
  const stoneDarkPaint = getPainter('ashlar', PAL.stoneDark);
  const timberDarkPaint = getPainter('timber', PAL.timberDark);
  const timberWarmPaint = getPainter('timber', PAL.timberWarm);

  // Stepped stone buttresses along all 4 parapets
  for (const bx of [BODY_X0 + 4, MID_X, BODY_X1 - 4]) {
    steppedPier(fNorth, { center: bx, base: y0, spring: PARAPET_Y, half: 3, stone: stoneLightPaint, trim: stoneTrimPaint });
  }
  for (const bx of [BODY_X0 + 4, BODY_X1 - 4]) {
    steppedPier(fSouth, { center: bx, base: y0, spring: PARAPET_Y, half: 3, stone: stoneLightPaint, trim: stoneTrimPaint });
  }
  for (const bz of [BODY_Z0 + 4, MID_Z, BODY_Z1 - 4]) {
    steppedPier(fWest, { center: bz, base: y0, spring: PARAPET_Y, half: 3, stone: stoneLightPaint, trim: stoneTrimPaint });
    steppedPier(fEast, { center: bz, base: y0, spring: PARAPET_Y, half: 3, stone: stoneLightPaint, trim: stoneTrimPaint });
  }

  // Dressed stone parapet coping ledge, carved oak eave beam & eave corbel brackets
  for (const [wf, u0, u1] of [
    [fSouth, BODY_X0, BODY_X1],
    [fNorth, BODY_X0, BODY_X1],
    [fWest, BODY_Z0, BODY_Z1],
    [fEast, BODY_Z0, BODY_Z1],
  ]) {
    wf(u0, PARAPET_Y, 1, u1, PARAPET_Y + 2, 3, stoneTrimPaint);
    wf(u0, PLATE_Y - 3, 1, u1, PLATE_Y, 3, timberDarkPaint);
    if (!isFar) {
      for (let u = u0 + 8; u <= u1 - 8; u += 10) {
        wf(u - 1, PLATE_Y - 6, 1, u + 1, PLATE_Y - 3, 3, timberWarmPaint);
      }
    }
  }

  // Heavy chamfered oak structural corner & bay posts on all 4 facades
  const posts = [
    [BODY_X0 - 3, BODY_Z0 - 3], [BODY_X1 - 2, BODY_Z0 - 3],
    [BODY_X0 - 3, BODY_Z1 - 2], [BODY_X1 - 2, BODY_Z1 - 2],
    [MID_X - 3, BODY_Z0 - 3], [BODY_X0 - 3, MID_Z - 3], [BODY_X1 - 2, MID_Z - 3],
  ];
  for (const [px, pz] of posts) {
    fillBox(g, px, y0, pz, px + 5, PLATE_Y + 1, pz + 5, 'timber', PAL.timberDark);
    if (!isFar) {
      fillBox(g, px - 1, PARAPET_Y + 2, pz - 1, px + 6, PARAPET_Y + 3, pz + 6, 'metal', PAL.bronzeBright, MAT_METAL);
      fillBox(g, px - 1, PLATE_Y - 5, pz - 1, px + 6, PLATE_Y - 4, pz + 6, 'metal', PAL.bronzeBright, MAT_METAL);
    }
  }

  // 2. Carve wide South (+Z) Fortified Command Portal (clearBox!) + Carved Arch Ring
  clearBox(g, PORTAL_X0, y0, BODY_Z1 - wallT - 2, PORTAL_X1, y0 + PORTAL_H - 1, BODY_Z1 + 4);
  fillBox(g, PORTAL_X0 - 4, y0, BODY_Z1 - 4, PORTAL_X0 - 1, PLATE_Y, BODY_Z1 + 4, 'timber', PAL.timberDark);
  fillBox(g, PORTAL_X1 + 1, y0, BODY_Z1 - 4, PORTAL_X1 + 4, PLATE_Y, BODY_Z1 + 4, 'timber', PAL.timberDark);
  archRing(fSouth, {
    center: MID_X,
    spring: 36,
    radius: 20,
    thickness: 4,
    depth: 4,
    stone: stoneTrimPaint,
    joint: stoneDarkPaint,
    key: PAL.bronzeBright,
  });
  // Heavy bronze-trimmed lintel beam & central lantern hook bracket
  fillBox(g, PORTAL_X0 - 5, y0 + PORTAL_H, BODY_Z1 - 4, PORTAL_X1 + 5, y0 + PORTAL_H + 4, BODY_Z1 + 4, 'timber', PAL.timberDark);
  fillBox(g, PORTAL_X0 - 3, y0 + PORTAL_H + 1, BODY_Z1 + 4, PORTAL_X1 + 3, y0 + PORTAL_H + 3, BODY_Z1 + 4, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X - 1, 59, BODY_Z1, MID_X + 1, 61, BODY_Z1 + 4, 'metal', PAL.ironDark, MAT_METAL);
  // Re-clear portal passage after arch ring
  clearBox(g, PORTAL_X0, y0, BODY_Z1 - wallT - 2, PORTAL_X1, y0 + PORTAL_H - 1, BODY_Z1 + 4);

  // 3. Carve 8 mullioned lookout observation windows (2 per facade) with arched hoods
  const carveWinZ = (wf, cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 2;
    const zMax = outDir > 0 ? wallZ + 3 : wallZ + wallT;
    clearBox(g, cx - 8, 38, zMin, cx + 8, 59, zMax);
    fillBox(g, cx - 9, 36, zMin, cx + 9, 38, zMax, 'timber', PAL.timberDark);
    fillBox(g, cx - 9, 59, zMin, cx + 9, 61, zMax, 'timber', PAL.timberDark);
    fillBox(g, cx - 9, 38, wallZ - 2, cx - 8, 59, wallZ + outDir * 2, 'timber', PAL.timberDark);
    fillBox(g, cx + 8, 38, wallZ - 2, cx + 9, 59, wallZ + outDir * 2, 'timber', PAL.timberDark);
    if (!isFar) {
      archRing(wf, {
        center: cx,
        spring: 55,
        radius: 8,
        thickness: 3,
        depth: 3,
        stone: stoneTrimPaint,
        joint: stoneDarkPaint,
        key: PAL.bronzeBright,
      });
      fillBox(g, cx, 38, wallZ, cx, 59, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 8, 49, wallZ, cx + 8, 49, wallZ, 'metal', PAL.ironDark, MAT_METAL);
    }
  };
  const carveWinX = (wf, cz, wallX, outDir) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 2;
    const xMax = outDir > 0 ? wallX + 3 : wallX + wallT;
    clearBox(g, xMin, 38, cz - 8, xMax, 59, cz + 8);
    fillBox(g, xMin, 36, cz - 9, xMax, 38, cz + 9, 'timber', PAL.timberDark);
    fillBox(g, xMin, 59, cz - 9, xMax, 61, cz + 9, 'timber', PAL.timberDark);
    fillBox(g, wallX - 2, 38, cz - 9, wallX + outDir * 2, 59, cz - 8, 'timber', PAL.timberDark);
    fillBox(g, wallX - 2, 38, cz + 8, wallX + outDir * 2, 59, cz + 9, 'timber', PAL.timberDark);
    if (!isFar) {
      archRing(wf, {
        center: cz,
        spring: 55,
        radius: 8,
        thickness: 3,
        depth: 3,
        stone: stoneTrimPaint,
        joint: stoneDarkPaint,
        key: PAL.bronzeBright,
      });
      fillBox(g, wallX, 38, cz, wallX, 59, cz, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wallX, 49, cz - 8, wallX, 49, cz + 8, 'metal', PAL.ironDark, MAT_METAL);
    }
  };

  carveWinZ(fSouth, 49, BODY_Z1, 1);
  carveWinZ(fSouth, 136, BODY_Z1, 1);
  carveWinZ(fNorth, 56, BODY_Z0, -1);
  carveWinZ(fNorth, 128, BODY_Z0, -1);
  carveWinX(fWest, 56, BODY_X0, -1);
  carveWinX(fWest, 118, BODY_X0, -1);
  carveWinX(fEast, 56, BODY_X1, 1);
  carveWinX(fEast, 118, BODY_X1, 1);

  // Exterior banner support bars flanking South portal & West/East bays
  for (const bx of [49, 136]) {
    fillBox(g, bx - 8, 63, BODY_Z1, bx + 8, 64, BODY_Z1 + 4, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  fillBox(g, BODY_X0 - 5, 63, 77, BODY_X0, 64, 97, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, 63, 77, BODY_X1 + 5, 64, 97, 'metal', PAL.ironDark, MAT_METAL);
}

function buildDoubleEaveRoofAndBellCupola(g, isFar) {
  // 1. Lower swept pyramidal timber-shingle eaves (y = 69..93)
  for (let step = 0; step <= 11; step += 1) {
    const y0 = 69 + step * 2;
    const inset = step * 3;
    const x0 = BODY_X0 - 8 + inset;
    const x1 = BODY_X1 + 8 - inset;
    const z0 = BODY_Z0 - 8 + inset;
    const z1 = BODY_Z1 + 8 - inset;
    const hex = step % 2 === 0 ? PAL.shingleDark : PAL.shingleMid;
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'timber', hex);
    if (x0 + 6 < x1 - 6 && z0 + 6 < z1 - 6) {
      clearBox(g, x0 + 6, y0, z0 + 6, x1 - 6, y0 + 1, z1 - 6);
    }
  }

  // 2. Clerestory timber lookout drum (y = 92..105, x = 58..127, z = 52..122)
  fillBox(g, 58, 92, 52, 127, 105, 122, 'timber', PAL.timberWarm);
  clearBox(g, 63, 92, 57, 122, 104, 117);
  if (!isFar) {
    for (const bx of [58, MID_X, 127]) {
      fillBox(g, bx - 2, 92, 51, bx + 2, 105, 53, 'timber', PAL.timberDark);
      fillBox(g, bx - 2, 92, 121, bx + 2, 105, 123, 'timber', PAL.timberDark);
    }
  }

  // 3. Upper steep pyramidal shingle roof (y = 105..125)
  for (let step = 0; step <= 10; step += 1) {
    const y0 = 105 + step * 2;
    const inset = step * 2;
    const x0 = 52 + inset;
    const x1 = 132 - inset;
    const z0 = 47 + inset;
    const z1 = 127 - inset;
    const hex = step % 2 === 0 ? PAL.shingleMid : PAL.shingleLight;
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'timber', hex);
  }

  // 4. Open Bronze-Bell Lookout Cupola (y = 125..154, x = 74..110, z = 69..105)
  fillBox(g, 74, CUPOLA_Y, 69, 110, CUPOLA_Y + 3, 105, 'ashlar', PAL.stoneLight);
  for (const [cx, cz] of [[75, 70], [106, 70], [75, 101], [106, 101]]) {
    fillBox(g, cx, CUPOLA_Y + 3, cz, cx + 3, 151, cz + 3, 'timber', PAL.timberDark);
    fillBox(g, cx, 138, cz, cx + 3, 140, cz + 3, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  // Cupola bell crossbar (y = 150..151) supporting swinging bronze signal bell
  fillBox(g, 77, 150, MID_Z - 1, 107, 151, MID_Z + 1, 'timber', PAL.timberDark);
  fillBox(g, MID_X - 1, 148, MID_Z - 1, MID_X + 1, 151, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);

  // Verdigris-copper pagoda cupola cap (y = 152..166)
  for (let step = 0; step <= 6; step += 1) {
    const y = 152 + step * 2;
    const r = 20 - step * 3;
    fillBox(g, MID_X - r, y, MID_Z - r, MID_X + r, y + 1, MID_Z + r, 'metal', step % 2 === 0 ? PAL.copperCap : PAL.bronzeDark, MAT_METAL);
  }
  fillBox(g, MID_X - 3, SPIRE_Y - 1, MID_Z - 3, MID_X + 3, SPIRE_Y, MID_Z + 3, 'metal', PAL.bronzeBright, MAT_METAL);
}

function buildWaterTroughsAndInterior(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. West Exterior Dry-Cavity Carved Stone Watering Trough (x = 13..28, z = 64..110, y = 9..19)
  fillBox(g, 13, y0, 64, 28, 19, 110, 'ashlar', PAL.stoneLight);
  clearBox(g, 15, 12, 67, 26, 21, 108);
  fillBox(g, 15, 9, 67, 26, 11, 108, 'ashlar', PAL.stoneDark);
  fillBox(g, 23, 20, 86, BODY_X0, 23, 88, 'metal', PAL.bronzeDark, MAT_METAL);

  // 2. East Exterior Dry-Cavity Outpost Cistern Basin (x = 156..169, z = 74..100, y = 9..19)
  fillBox(g, 156, y0, 74, 169, 19, 100, 'ashlar', PAL.stoneMid);
  clearBox(g, 159, 12, 77, 167, 21, 97);
  fillBox(g, 159, 9, 77, 167, 11, 97, 'ashlar', PAL.stoneDark);

  // 3. North Command Pier Heraldic Rune Crest (emissive_rune inlaid in bronze frame)
  fillBox(g, MID_X - 5, 32, BODY_Z0 + 4, MID_X + 5, 47, BODY_Z0 + 8, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, MID_X - 3, 36, BODY_Z0 + 6, MID_X + 3, 44, BODY_Z0 + 8, 'metal', PAL.crestRune, MAT_RUNE);

  // 4. Central Sculpted Deepwell Terrain Sand-Table
  fillBox(g, 79, y0, 77, 83, y0 + 10, 81, 'timber', PAL.timberDark);
  fillBox(g, 101, y0, 77, 105, y0 + 10, 81, 'timber', PAL.timberDark);
  fillBox(g, 79, y0, 93, 83, y0 + 10, 97, 'timber', PAL.timberDark);
  fillBox(g, 101, y0, 93, 105, y0 + 10, 97, 'timber', PAL.timberDark);
  fillBox(g, 77, y0 + 11, 74, 108, y0 + 14, 100, 'timber', PAL.timberWarm);
  fillBox(g, 79, y0 + 15, 77, 105, y0 + 15, 97, 'plaster', PAL.sandTable);
  if (!isFar) {
    fillBox(g, 87, y0 + 16, 83, 97, y0 + 18, 91, 'plaster', PAL.canvasWarm);
    fillBox(g, 91, y0 + 19, 86, 93, y0 + 19, 88, 'metal', PAL.crimsonBanner, MAT_METAL);
  }

  // 5. Interior Marching Soup Brazier beside North-East Watch Bench
  fillBox(g, 115, y0, 44, 123, y0 + 5, 51, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 116, y0 + 6, 45, 122, y0 + 8, 50, 'metal', PAL.brazierFire, MAT_GLOW);

  if (isFar) return;

  // 6. North-West Expedition Ration Crates & Shield Rack
  fillBox(g, 41, y0, 41, 59, y0 + 10, 52, 'timber', PAL.crateWood);
  fillBox(g, 41, y0 + 5, 41, 59, y0 + 6, 52, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 44, y0 + 11, 42, 52, y0 + 18, 50, 'timber', PAL.timberWarm);

  // 7. North-East Watchman Duty Bench
  fillBox(g, 128, y0, 44, 143, y0 + 6, 59, 'timber', PAL.timberDark);
  fillBox(g, 129, y0 + 7, 45, 142, y0 + 8, 58, 'plaster', PAL.canvasWarm);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildSignalBellGrid() {
  const g = new VoxelCraftGrid(15, 15, 15, { voxelSizeMeters: VS });
  fillBox(g, 5, 12, 5, 9, 13, 9, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 4, 8, 4, 10, 11, 10, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, 3, 4, 3, 11, 7, 11, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 1, 1, 1, 13, 3, 13, 'metal', PAL.bronzeBright, MAT_METAL);
  clearBox(g, 4, 1, 4, 10, 4, 10);
  fillBox(g, 7, 0, 7, 7, 3, 7, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

function buildGateLanternGrid() {
  const g = new VoxelCraftGrid(11, 14, 11, { voxelSizeMeters: VS });
  fillBox(g, 5, 10, 5, 5, 12, 5, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 9, 3, 7, 9, 7, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 4, 4, 4, 6, 8, 6, 'metal', PAL.lanternAmber, MAT_GLOW);
  for (const lx of [3, 7]) {
    for (const lz of [3, 7]) {
      fillBox(g, lx, 4, lz, lx, 8, lz, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  }
  fillBox(g, 3, 3, 3, 7, 3, 7, 'metal', PAL.bronzeBright, MAT_METAL);
  return g;
}

function buildSpireVaneGrid() {
  const g = new VoxelCraftGrid(19, 14, 7, { voxelSizeMeters: VS });
  fillBox(g, 9, 0, 3, 9, 12, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 8, 0, 2, 10, 2, 4, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 1, 8, 3, 17, 9, 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 1, 5, 3, 5, 11, 3, 'metal', PAL.crimsonBanner, MAT_METAL);
  fillBox(g, 14, 6, 3, 17, 10, 3, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "outpost_stone_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 771,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "outpost_stone_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.5,
          y: 1.1875,
          z: -0.3125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.275,
      }),
    ]),
  }),
  Object.freeze({
    id: "outpost_east_cistern_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 273,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "outpost_east_cistern_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.4063,
          y: 1.1875,
          z: -0.3438,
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

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});

  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  buildFortifiedPlinthAndBraziers(g, isFar);
  buildPavilionParapetAndColonnade(g, isFar);
  buildDoubleEaveRoofAndBellCupola(g, isFar);
  buildWaterTroughsAndInterior(g, isFar);

  const map = computeTightMapper(g);

  // 8 Glazed Panes aligned directly to the 8 lookout window openings
  const glassPanes = [
    {
      id: 'south_lookout_west',
      position: [map.toX(49), map.toY(49), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'south_lookout_east',
      position: [map.toX(136), map.toY(49), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'north_lookout_west',
      position: [map.toX(56), map.toY(49), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'north_lookout_east',
      position: [map.toX(128), map.toY(49), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'west_lookout_north',
      position: [map.toX(BODY_X0 + 2), map.toY(49), map.toZ(56)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xd8eef2,
      opacity: 0.4,
    },
    {
      id: 'west_lookout_south',
      position: [map.toX(BODY_X0 + 2), map.toY(49), map.toZ(118)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xd8eef2,
      opacity: 0.4,
    },
    {
      id: 'east_lookout_north',
      position: [map.toX(BODY_X1 - 2), map.toY(49), map.toZ(56)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'east_lookout_south',
      position: [map.toX(BODY_X1 - 2), map.toY(49), map.toZ(118)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(16 * VS), r3(21 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
  ];

  // 4 Crimson Outpost Banners & Canvas Windbreak Curtains
  const clothParts = [
    {
      id: 'outpost_crimson_banner_west',
      position: [map.toX(49), map.toY(63), map.toZ(BODY_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [r3(13 * VS), r3(23 * VS)],
      tint: PAL.crimsonBanner,
      pin: 'top',
    },
    {
      id: 'outpost_crimson_banner_east',
      position: [map.toX(136), map.toY(63), map.toZ(BODY_Z1 + 3)],
      rotation: [0, 0, 0],
      size: [r3(13 * VS), r3(23 * VS)],
      tint: PAL.crimsonBanner,
      pin: 'top',
    },
    {
      id: 'west_canvas_windbreak',
      position: [map.toX(BODY_X0 - 4), map.toY(63), map.toZ(87)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(18 * VS), r3(23 * VS)],
      tint: PAL.canvasWarm,
      pin: 'top',
    },
    {
      id: 'east_canvas_windbreak',
      position: [map.toX(BODY_X1 + 4), map.toY(63), map.toZ(87)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(18 * VS), r3(23 * VS)],
      tint: PAL.canvasWarm,
      pin: 'top',
    },
  ];

  const bellWorldPos = [map.toX(MID_X), map.toY(150), map.toZ(MID_Z)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(59), map.toZ(BODY_Z1 + 3)];
  const vaneWorldPos = [map.toX(MID_X), map.toY(SPIRE_Y), map.toZ(MID_Z)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: bellWorldPos },
    { ...kineticParts[1], pivot: lanternWorldPos },
    { ...kineticParts[2], pivot: vaneWorldPos },
  ];

  ctx?.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel,
  };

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

  const gBell = buildSignalBellGrid();
  const gLantern = buildGateLanternGrid();
  const gVane = buildSpireVaneGrid();

  const bellNode = buildKineticChild('outpost_signal_bell', gBell, 0, 13.5, 0, bellWorldPos, lodLevel);
  const lanternNode = buildKineticChild('outpost_gate_lantern', gLantern, 0, 10, 0, lanternWorldPos, lodLevel);
  const vaneNode = buildKineticChild('outpost_spire_vane', gVane, 0, 0, 0, vaneWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(bellNode, lanternNode, vaneNode);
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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,10.5,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":4.15,"hz":4.15,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
