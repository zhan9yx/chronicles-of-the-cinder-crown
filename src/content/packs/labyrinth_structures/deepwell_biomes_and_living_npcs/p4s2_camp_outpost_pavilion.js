/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_outpost_pavilion.js
 * Phase 4 Upgrade: `c7_dw_camp_outpost_pavilion` (深井前哨凉亭营地 / Deepwell Expedition Outpost Pavilion)
 *
 * Upper Deepwell Floors 5-15 fortified stone-and-timber expedition lookout pavilion:
 *  - Grounded cut-stone command plinth & broad +Z stepped entrance (y = 0..6, 0.56m walkable)
 *    flanked by twin glowing iron signal braziers (`emissive_glow` 4x3x4).
 *  - Four complete dressed-stone half-parapet & heavy oak colonnade facades with 8 mullioned
 *    lookout windows (glassPanes: 8), North command-pier heraldic rune crest (`emissive_rune`
 *    4x6x2), and 4 crimson expedition banners & canvas windbreak curtains (clothParts: 4).
 *  - Double-eave pyramidal wood-shingle roof crowned by a verdigris-copper lookout bell cupola
 *    housing a separable swinging bronze alarm bell and rooftop wind vane.
 *  - Two dry-cavity water troughs driven strictly by `waterLayout` v2 (ZERO baked voxel water):
 *    West exterior carved stone watering trough (`outpost_stone_watering_trough`) and East flank
 *    outpost cistern basin (`outpost_east_cistern_basin`).
 *  - Walkable interior command pavilion featuring a central deepwell terrain sand-table, duty
 *    bench, marching soup brazier (`emissive_glow` 3x2x3), and ration crates, plus 3 separable
 *    pivot-centered kinetic submeshes: swinging bronze signal bell (`oscillate`), windproof
 *    sentinel portal lantern (`oscillate`), and cupola spire wind vane (`wind`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_outpost_pavilion';

const VS = 0.08;
const GRID_W = 144; // 11.52m
const GRID_H = 140; // 11.20m
const GRID_D = 144; // 11.52m

const EXT_X0 = 8;
const EXT_X1 = 136;
const EXT_Z0 = 8;
const EXT_Z1 = 136;

const BODY_X0 = 24;
const BODY_X1 = 120;
const BODY_Z0 = 24;
const BODY_Z1 = 112;
const MID_X = 72;
const MID_Z = 68;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable stone terrace
const PARAPET_Y = 26;
const PLATE_Y = 56;
const CUPOLA_Y = 98;
const SPIRE_Y = 128;

const PORTAL_X0 = 56;
const PORTAL_X1 = 88;
const PORTAL_H = 38;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 72.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 72.5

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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'outpost_stone_watering_trough',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(12), staticToZ(52)]),
        Object.freeze([staticToX(20), staticToZ(52)]),
        Object.freeze([staticToX(20), staticToZ(84)]),
        Object.freeze([staticToX(12), staticToZ(84)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.016,
    }),
    Object.freeze({
      id: 'outpost_east_cistern_basin',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(124), staticToZ(60)]),
        Object.freeze([staticToX(130), staticToZ(60)]),
        Object.freeze([staticToX(130), staticToZ(76)]),
        Object.freeze([staticToX(124), staticToZ(76)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.014,
    }),
  ]),
  flows: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'outpost_signal_bell',
    node: 'outpost_signal_bell',
    label: '前哨钟楼青铜警钟',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.22,
    speed: 1.1,
    pivot: Object.freeze([staticToX(MID_X), staticToY(117), staticToZ(MID_Z)]),
  }),
  Object.freeze({
    id: 'outpost_gate_lantern',
    node: 'outpost_gate_lantern',
    label: '哨岗门廊防风铜灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.0,
    pivot: Object.freeze([staticToX(MID_X), staticToY(46), staticToZ(BODY_Z1 + 2)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 12), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 22) }) }),
    }),
    Object.freeze({
      id: 'outpost_bell_socket',
      part: 'outpost_signal_bell',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z - 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(112), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z - 20) }) }),
    }),
    Object.freeze({
      id: 'duty_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(92), y: staticToY(PLINTH_TOP + 1), z: staticToZ(48) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(102), y: staticToY(PLINTH_TOP + 6), z: staticToZ(40) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(88), y: staticToY(PLINTH_TOP + 1), z: staticToZ(52) }) }),
    }),
    Object.freeze({
      id: 'outpost_supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(38), y: staticToY(PLINTH_TOP + 8), z: staticToZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 1), z: staticToZ(50) }) }),
    }),
    Object.freeze({
      id: 'gate_lantern_socket',
      part: 'outpost_gate_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(40), z: staticToZ(BODY_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 14) }) }),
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
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 12), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'outpost_alarm_bell_station',
      kind: 'station',
      domain: 'outpost_signal',
      node: 'outpost_signal_bell',
      socket: 'outpost_bell_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(112), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'outpost_duty_seat',
      kind: 'seat',
      socket: 'duty_bench_socket',
      at: Object.freeze([staticToX(102), staticToY(PLINTH_TOP + 6), staticToZ(40)]),
    }),
    Object.freeze({
      id: 'outpost_ration_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ration', 'rope', 'torch', 'map', 'tool']),
      socket: 'outpost_supply_crate_socket',
      at: Object.freeze([staticToX(38), staticToY(PLINTH_TOP + 8), staticToZ(36)]),
    }),
    Object.freeze({
      id: 'outpost_portal_light',
      kind: 'light',
      node: 'outpost_gate_lantern',
      socket: 'gate_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(40), staticToZ(BODY_Z1 + 2)]),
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
  totalHeightM: r3(136 * VS),
  roofStyle: 'double_eave_pyramidal_shingle_with_bronze_bell_cupola',
  massingTopology: 'fortified_stone_parapet_outpost_watch_pavilion',
  signatureFeature: 'twin_signal_braziers_double_eave_bell_cupola_and_terrain_sand_table',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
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
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 2), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'outpost_south_portal',
      facing: '+Z',
      widthMeters: r3((PORTAL_X1 - PORTAL_X0) * VS),
      heightMeters: r3(PORTAL_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 19), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'outpost_terrace_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 4), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
});

// =========================================================================
// Palette (Fortified Stone, Heavy Oak, Wood Shingles, Verdigris Copper Cap,
// Aged Bronze, Crimson Banners, Canvas Drapes, Brazier Glow & Crest Rune)
// =========================================================================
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
        const c = (mat === MAT_GLOW || mat === MAT_RUNE) ? hex : fn(x & ~1, y & ~1, z & ~1);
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

function buildFortifiedPlinthAndBraziers(g, isFar) {
  // Grounded stone apron defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 2, GRADE + 1, EXT_Z0 + 2, EXT_X1 - 2, GRADE + 2, EXT_Z1 - 2, 'ashlar', PAL.stoneMid);

  // Main fortified outpost command plinth (y = 0..6, walkable 0.56m)
  fillBox(g, BODY_X0 - 12, GRADE, BODY_Z0 - 8, BODY_X1 + 12, PLINTH_TOP, BODY_Z1 + 12, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0 + 2, PLINTH_TOP, BODY_Z0 + 2, BODY_X1 - 2, PLINTH_TOP, BODY_Z1 - 2, 'ashlar', PAL.stoneLight);
  if (!isFar) {
    // Dressed stone coping border around plinth top
    fillBox(g, BODY_X0 - 12, PLINTH_TOP, BODY_Z0 - 8, BODY_X1 + 12, PLINTH_TOP, BODY_Z0 - 7, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X0 - 12, PLINTH_TOP, BODY_Z1 + 11, BODY_X1 + 12, PLINTH_TOP, BODY_Z1 + 12, 'ashlar', PAL.stoneTrim);
  }

  // Broad +Z stepped stone entry stairs (z = 124..134, 4 smooth steps y = 6..2)
  for (let s = 0; s < 4; s += 1) {
    const z0 = 124 + s * 3;
    const z1 = Math.min(EXT_Z1 - 1, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, PORTAL_X0 - 2, GRADE + 1, z0, PORTAL_X1 + 2, yTop, z1, 'ashlar', PAL.stoneTrim);
  }

  // Twin Iron-Cradled Outpost Signal Braziers flanking the +Z entrance (x = 46 & 98, z = 118)
  for (const bx of [46, 98]) {
    fillBox(g, bx - 4, PLINTH_TOP + 1, 114, bx + 4, 15, 122, 'ashlar', PAL.stoneDark);
    fillBox(g, bx - 5, 16, 113, bx + 5, 17, 123, 'ashlar', PAL.stoneTrim);
    // Forged iron fire-bowl cradle
    fillBox(g, bx - 4, 18, 114, bx + 4, 21, 122, 'metal', PAL.ironDark, MAT_METAL);
    clearBox(g, bx - 2, 19, 116, bx + 2, 22, 120);
    // Glowing signal brazier ember core (emissive_glow 4x3x4)
    fillBox(g, bx - 2, 19, 116, bx + 2, 22, 120, 'metal', PAL.brazierFire, MAT_GLOW);
  }
}

function buildPavilionParapetAndColonnade(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wallT = 4;

  // 1. Thick dressed-stone half-parapet walls around all 4 facades (y = 7..PARAPET_Y)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, PARAPET_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, PARAPET_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, PARAPET_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, PARAPET_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Upper timber-and-plaster watch gallery walls (y = 27..PLATE_Y)
  fillBox(g, BODY_X0, PARAPET_Y + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'timber', PAL.timberMid);
  fillBox(g, BODY_X0, PARAPET_Y + 1, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'timber', PAL.timberMid);
  fillBox(g, BODY_X0, PARAPET_Y + 1, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'timber', PAL.timberMid);
  fillBox(g, BODY_X1 - wallT + 1, PARAPET_Y + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'timber', PAL.timberMid);

  // Dressed stone parapet coping ledge & heavy oak eave beam wrapping all 4 walls
  fillBox(g, BODY_X0 - 2, PARAPET_Y, BODY_Z0 - 2, BODY_X1 + 2, PARAPET_Y + 1, BODY_Z0, 'ashlar', PAL.stoneTrim);
  fillBox(g, BODY_X0 - 2, PARAPET_Y, BODY_Z1, BODY_X1 + 2, PARAPET_Y + 1, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
  fillBox(g, BODY_X0 - 2, PARAPET_Y, BODY_Z0 - 2, BODY_X0, PARAPET_Y + 1, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
  fillBox(g, BODY_X1, PARAPET_Y, BODY_Z0 - 2, BODY_X1 + 2, PARAPET_Y + 1, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);

  fillBox(g, BODY_X0 - 2, PLATE_Y - 2, BODY_Z0 - 2, BODY_X1 + 2, PLATE_Y, BODY_Z0, 'timber', PAL.timberDark);
  fillBox(g, BODY_X0 - 2, PLATE_Y - 2, BODY_Z1, BODY_X1 + 2, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.timberDark);
  fillBox(g, BODY_X0 - 2, PLATE_Y - 2, BODY_Z0 - 2, BODY_X0, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.timberDark);
  fillBox(g, BODY_X1, PLATE_Y - 2, BODY_Z0 - 2, BODY_X1 + 2, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.timberDark);

  // Heavy chamfered oak structural corner & bay posts on all 4 facades
  const posts = [
    [BODY_X0 - 2, BODY_Z0 - 2], [BODY_X1 - 2, BODY_Z0 - 2],
    [BODY_X0 - 2, BODY_Z1 - 2], [BODY_X1 - 2, BODY_Z1 - 2],
    [MID_X - 2, BODY_Z0 - 2], [BODY_X0 - 2, MID_Z - 2], [BODY_X1 - 2, MID_Z - 2],
  ];
  for (const [px, pz] of posts) {
    fillBox(g, px, y0, pz, px + 4, PLATE_Y + 1, pz + 4, 'timber', PAL.timberDark);
    if (!isFar) {
      fillBox(g, px - 1, PARAPET_Y + 1, pz - 1, px + 5, PARAPET_Y + 2, pz + 5, 'metal', PAL.bronzeBright, MAT_METAL);
      fillBox(g, px - 1, PLATE_Y - 4, pz - 1, px + 5, PLATE_Y - 3, pz + 5, 'metal', PAL.bronzeBright, MAT_METAL);
    }
  }

  // 2. Carve wide South (+Z) Fortified Command Portal (clearBox!)
  clearBox(g, PORTAL_X0, y0, BODY_Z1 - wallT - 1, PORTAL_X1, y0 + PORTAL_H - 1, BODY_Z1 + 3);
  fillBox(g, PORTAL_X0 - 3, y0, BODY_Z1 - 3, PORTAL_X0 - 1, PLATE_Y, BODY_Z1 + 3, 'timber', PAL.timberDark);
  fillBox(g, PORTAL_X1 + 1, y0, BODY_Z1 - 3, PORTAL_X1 + 3, PLATE_Y, BODY_Z1 + 3, 'timber', PAL.timberDark);
  // Heavy bronze-trimmed lintel beam & central lantern hook bracket
  fillBox(g, PORTAL_X0 - 4, y0 + PORTAL_H, BODY_Z1 - 3, PORTAL_X1 + 4, y0 + PORTAL_H + 3, BODY_Z1 + 3, 'timber', PAL.timberDark);
  fillBox(g, PORTAL_X0 - 2, y0 + PORTAL_H + 1, BODY_Z1 + 3, PORTAL_X1 + 2, y0 + PORTAL_H + 2, BODY_Z1 + 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X - 1, 46, BODY_Z1, MID_X + 1, 48, BODY_Z1 + 3, 'metal', PAL.ironDark, MAT_METAL);

  // 3. Carve 8 mullioned lookout observation windows (2 per facade)
  const carveWinZ = (cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 1;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - 6, 30, zMin, cx + 6, 46, zMax);
    fillBox(g, cx - 7, 29, zMin, cx + 7, 30, zMax, 'timber', PAL.timberDark);
    fillBox(g, cx - 7, 46, zMin, cx + 7, 47, zMax, 'timber', PAL.timberDark);
    fillBox(g, cx - 7, 30, wallZ - 1, cx - 6, 46, wallZ + outDir, 'timber', PAL.timberDark);
    fillBox(g, cx + 6, 30, wallZ - 1, cx + 7, 46, wallZ + outDir, 'timber', PAL.timberDark);
    if (!isFar) {
      fillBox(g, cx, 30, wallZ, cx, 46, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 6, 38, wallZ, cx + 6, 38, wallZ, 'metal', PAL.ironDark, MAT_METAL);
    }
  };
  const carveWinX = (cz, wallX, outDir) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 1;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, 30, cz - 6, xMax, 46, cz + 6);
    fillBox(g, xMin, 29, cz - 7, xMax, 30, cz + 7, 'timber', PAL.timberDark);
    fillBox(g, xMin, 46, cz - 7, xMax, 47, cz + 7, 'timber', PAL.timberDark);
    fillBox(g, wallX - 1, 30, cz - 7, wallX + outDir, 46, cz - 6, 'timber', PAL.timberDark);
    fillBox(g, wallX - 1, 30, cz + 6, wallX + outDir, 46, cz + 7, 'timber', PAL.timberDark);
    if (!isFar) {
      fillBox(g, wallX, 30, cz, wallX, 46, cz, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wallX, 38, cz - 6, wallX, 38, cz + 6, 'metal', PAL.ironDark, MAT_METAL);
    }
  };

  carveWinZ(38, BODY_Z1, 1);
  carveWinZ(106, BODY_Z1, 1);
  carveWinZ(44, BODY_Z0, -1);
  carveWinZ(100, BODY_Z0, -1);
  carveWinX(44, BODY_X0, -1);
  carveWinX(92, BODY_X0, -1);
  carveWinX(44, BODY_X1, 1);
  carveWinX(92, BODY_X1, 1);

  // Exterior banner support bars flanking South portal & West/East bays (supporting clothParts)
  for (const bx of [38, 106]) {
    fillBox(g, bx - 6, 49, BODY_Z1, bx + 6, 50, BODY_Z1 + 3, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  fillBox(g, BODY_X0 - 4, 49, 60, BODY_X0, 50, 76, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, 49, 60, BODY_X1 + 4, 50, 76, 'metal', PAL.ironDark, MAT_METAL);
}

function buildDoubleEaveRoofAndBellCupola(g, isFar) {
  // 1. Lower swept pyramidal timber-shingle eaves (y = 54..72)
  for (let step = 0; step <= 9; step += 1) {
    const y0 = 54 + step * 2;
    const inset = step * 3;
    const x0 = BODY_X0 - 6 + inset;
    const x1 = BODY_X1 + 6 - inset;
    const z0 = BODY_Z0 - 6 + inset;
    const z1 = BODY_Z1 + 6 - inset;
    const hex = step % 2 === 0 ? PAL.shingleDark : PAL.shingleMid;
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'timber', hex);
    if (x0 + 5 < x1 - 5 && z0 + 5 < z1 - 5) {
      clearBox(g, x0 + 5, y0, z0 + 5, x1 - 5, y0 + 1, z1 - 5);
    }
  }

  // 2. Clerestory timber lookout drum (y = 72..82, x = 45..99, z = 41..95)
  fillBox(g, 45, 72, 41, 99, 82, 95, 'timber', PAL.timberWarm);
  clearBox(g, 49, 72, 45, 95, 81, 91);
  if (!isFar) {
    for (const bx of [45, 72, 99]) {
      fillBox(g, bx - 1, 72, 40, bx + 1, 82, 42, 'timber', PAL.timberDark);
      fillBox(g, bx - 1, 72, 94, bx + 1, 82, 96, 'timber', PAL.timberDark);
    }
  }

  // 3. Upper steep pyramidal shingle roof (y = 82..98)
  for (let step = 0; step <= 8; step += 1) {
    const y0 = 82 + step * 2;
    const inset = step * 2;
    const x0 = 41 + inset;
    const x1 = 103 - inset;
    const z0 = 37 + inset;
    const z1 = 99 - inset;
    const hex = step % 2 === 0 ? PAL.shingleMid : PAL.shingleLight;
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'timber', hex);
  }

  // 4. Open Bronze-Bell Lookout Cupola (y = 98..120, x = 58..86, z = 54..82)
  fillBox(g, 58, CUPOLA_Y, 54, 86, CUPOLA_Y + 2, 82, 'ashlar', PAL.stoneLight);
  // Four corner bronze-banded cupola pillars (y = 100..118)
  for (const [cx, cz] of [[59, 55], [83, 55], [59, 79], [83, 79]]) {
    fillBox(g, cx, CUPOLA_Y + 2, cz, cx + 2, 118, cz + 2, 'timber', PAL.timberDark);
    fillBox(g, cx, 108, cz, cx + 2, 109, cz + 2, 'metal', PAL.bronzeBright, MAT_METAL);
  }
  // Cupola bell crossbar (y = 117..118) supporting swinging bronze signal bell
  fillBox(g, 60, 117, MID_Z - 1, 84, 118, MID_Z + 1, 'timber', PAL.timberDark);
  fillBox(g, MID_X - 1, 116, MID_Z - 1, MID_X + 1, 118, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);

  // Verdigris-copper pagoda cupola cap (y = 119..128)
  for (let step = 0; step <= 5; step += 1) {
    const y = 119 + step * 2;
    const r = 16 - step * 2;
    fillBox(g, MID_X - r, y, MID_Z - r, MID_X + r, y + 1, MID_Z + r, 'metal', step % 2 === 0 ? PAL.copperCap : PAL.bronzeDark, MAT_METAL);
  }
  fillBox(g, MID_X - 2, SPIRE_Y - 1, MID_Z - 2, MID_X + 2, SPIRE_Y, MID_Z + 2, 'metal', PAL.bronzeBright, MAT_METAL);
}

function buildWaterTroughsAndInterior(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. West Exterior Dry-Cavity Carved Stone Watering Trough (x = 10..22, z = 50..86, y = 7..15)
  fillBox(g, 10, y0, 50, 22, 15, 86, 'ashlar', PAL.stoneLight);
  clearBox(g, 12, 9, 52, 20, 16, 84);
  fillBox(g, 12, 7, 52, 20, 8, 84, 'ashlar', PAL.stoneDark);
  fillBox(g, 18, 16, 67, BODY_X0, 18, 69, 'metal', PAL.bronzeDark, MAT_METAL);

  // 2. East Exterior Dry-Cavity Outpost Cistern Basin (x = 122..132, z = 58..78, y = 7..15)
  fillBox(g, 122, y0, 58, 132, 15, 78, 'ashlar', PAL.stoneMid);
  clearBox(g, 124, 9, 60, 130, 16, 76);
  fillBox(g, 124, 7, 60, 130, 8, 76, 'ashlar', PAL.stoneDark);

  // 3. North Command Pier Heraldic Rune Crest (emissive_rune 4x6x2 inlaid in bronze frame)
  fillBox(g, MID_X - 4, 25, BODY_Z0 + 3, MID_X + 4, 37, BODY_Z0 + 6, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, MID_X - 2, 28, BODY_Z0 + 5, MID_X + 2, 34, BODY_Z0 + 6, 'metal', PAL.crestRune, MAT_RUNE);

  // 4. Central Sculpted Deepwell Terrain Sand-Table (x = 60..84, z = 58..78)
  fillBox(g, 62, y0, 60, 65, y0 + 8, 63, 'timber', PAL.timberDark);
  fillBox(g, 79, y0, 60, 82, y0 + 8, 63, 'timber', PAL.timberDark);
  fillBox(g, 62, y0, 73, 65, y0 + 8, 76, 'timber', PAL.timberDark);
  fillBox(g, 79, y0, 73, 82, y0 + 8, 76, 'timber', PAL.timberDark);
  fillBox(g, 60, y0 + 9, 58, 84, y0 + 11, 78, 'timber', PAL.timberWarm);
  fillBox(g, 62, y0 + 12, 60, 82, y0 + 12, 76, 'plaster', PAL.sandTable);
  if (!isFar) {
    // Raised miniature deepwell relief & brass campaign pins
    fillBox(g, 68, y0 + 13, 65, 76, y0 + 14, 71, 'plaster', PAL.canvasWarm);
    fillBox(g, 71, y0 + 15, 67, 73, y0 + 15, 69, 'metal', PAL.crimsonBanner, MAT_METAL);
  }

  // 5. Interior Marching Soup Brazier beside North-East Watch Bench (emissive_glow 3x2x3)
  fillBox(g, 90, y0, 34, 96, y0 + 4, 40, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 91, y0 + 5, 35, 95, y0 + 6, 39, 'metal', PAL.brazierFire, MAT_GLOW);

  if (isFar) return;

  // 6. North-West Expedition Ration Crates & Shield Rack (x = 32..48, z = 32..42)
  fillBox(g, 32, y0, 32, 46, y0 + 8, 41, 'timber', PAL.crateWood);
  fillBox(g, 32, y0 + 4, 32, 46, y0 + 5, 41, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 34, y0 + 9, 33, 41, y0 + 14, 39, 'timber', PAL.timberWarm);

  // 7. North-East Watchman Duty Bench (x = 98..112, z = 34..46)
  fillBox(g, 100, y0, 34, 112, y0 + 5, 46, 'timber', PAL.timberDark);
  fillBox(g, 101, y0 + 6, 35, 111, y0 + 6, 45, 'plaster', PAL.canvasWarm);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildSignalBellGrid() {
  // Cast-bronze outpost alarm bell hanging from yoke at top center (5, 10, 5)
  const g = new VoxelCraftGrid(11, 12, 11, { voxelSizeMeters: VS });
  fillBox(g, 4, 9, 4, 6, 10, 6, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 6, 3, 7, 8, 7, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, 2, 3, 2, 8, 5, 8, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 1, 1, 1, 9, 2, 9, 'metal', PAL.bronzeBright, MAT_METAL);
  clearBox(g, 3, 1, 3, 7, 3, 7);
  // Clapper ball inside bell mouth
  fillBox(g, 5, 0, 5, 5, 2, 5, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

function buildGateLanternGrid() {
  // Windproof bronze-caged sentinel lantern with warm amber emissive_glow core hanging from top ring (4, 9, 4)
  const g = new VoxelCraftGrid(9, 11, 9, { voxelSizeMeters: VS });
  fillBox(g, 4, 8, 4, 4, 9, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 2, 7, 2, 6, 7, 6, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 3, 3, 3, 5, 6, 5, 'metal', PAL.lanternAmber, MAT_GLOW);
  for (const lx of [2, 6]) {
    for (const lz of [2, 6]) {
      fillBox(g, lx, 3, lz, lx, 6, lz, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  }
  fillBox(g, 2, 2, 2, 6, 2, 6, 'metal', PAL.bronzeBright, MAT_METAL);
  return g;
}

function buildSpireVaneGrid() {
  // Bronze-and-iron deepwell weathervane seated flush atop cupola spire (bottom pivot at y = 0)
  const g = new VoxelCraftGrid(15, 11, 5, { voxelSizeMeters: VS });
  fillBox(g, 7, 0, 2, 7, 9, 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 6, 0, 1, 8, 1, 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 1, 6, 2, 13, 7, 2, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 1, 4, 2, 4, 9, 2, 'metal', PAL.crimsonBanner, MAT_METAL);
  fillBox(g, 11, 5, 2, 13, 8, 2, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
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
      position: [map.toX(38), map.toY(38), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'south_lookout_east',
      position: [map.toX(106), map.toY(38), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'north_lookout_west',
      position: [map.toX(44), map.toY(38), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'north_lookout_east',
      position: [map.toX(100), map.toY(38), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xd4eaf0,
      opacity: 0.4,
    },
    {
      id: 'west_lookout_north',
      position: [map.toX(BODY_X0 + 1.5), map.toY(38), map.toZ(44)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xd8eef2,
      opacity: 0.4,
    },
    {
      id: 'west_lookout_south',
      position: [map.toX(BODY_X0 + 1.5), map.toY(38), map.toZ(92)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xd8eef2,
      opacity: 0.4,
    },
    {
      id: 'east_lookout_north',
      position: [map.toX(BODY_X1 - 1.5), map.toY(38), map.toZ(44)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'east_lookout_south',
      position: [map.toX(BODY_X1 - 1.5), map.toY(38), map.toZ(92)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(16 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
  ];

  // 4 Crimson Outpost Banners & Canvas Windbreak Curtains (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'outpost_crimson_banner_west',
      position: [map.toX(38), map.toY(49), map.toZ(BODY_Z1 + 2.5)],
      rotation: [0, 0, 0],
      size: [r3(10 * VS), r3(18 * VS)],
      tint: PAL.crimsonBanner,
      pin: 'top',
    },
    {
      id: 'outpost_crimson_banner_east',
      position: [map.toX(106), map.toY(49), map.toZ(BODY_Z1 + 2.5)],
      rotation: [0, 0, 0],
      size: [r3(10 * VS), r3(18 * VS)],
      tint: PAL.crimsonBanner,
      pin: 'top',
    },
    {
      id: 'west_canvas_windbreak',
      position: [map.toX(BODY_X0 - 3), map.toY(49), map.toZ(68)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(14 * VS), r3(18 * VS)],
      tint: PAL.canvasWarm,
      pin: 'top',
    },
    {
      id: 'east_canvas_windbreak',
      position: [map.toX(BODY_X1 + 3), map.toY(49), map.toZ(68)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(14 * VS), r3(18 * VS)],
      tint: PAL.canvasWarm,
      pin: 'top',
    },
  ];

  const bellWorldPos = [map.toX(MID_X), map.toY(117), map.toZ(MID_Z)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(46), map.toZ(BODY_Z1 + 2)];
  const vaneWorldPos = [map.toX(MID_X), map.toY(SPIRE_Y), map.toZ(MID_Z)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: bellWorldPos },
    { ...kineticParts[1], pivot: lanternWorldPos },
    { ...kineticParts[2], pivot: vaneWorldPos },
  ];

  // Mandatory inspectGrid hook prior to finish / meshWithBakedAO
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
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gBell = buildSignalBellGrid();
  const gLantern = buildGateLanternGrid();
  const gVane = buildSpireVaneGrid();

  // Bell spans y = 0..10 (height 11 -> top yoke at +10.5, so offCellsY = 10.5)
  const bellNode = buildKineticChild('outpost_signal_bell', gBell, 0, 10.5, 0, bellWorldPos, lodLevel);
  // Gate lantern spans y = 2..9 (height 8 above minY = 2 -> top ring at +8)
  const lanternNode = buildKineticChild('outpost_gate_lantern', gLantern, 0, 8, 0, lanternWorldPos, lodLevel);
  // Spire vane collar sits flush at y = 0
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
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
