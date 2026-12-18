/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_moss_stone_refuge_hut.js
 * Unified Variant B Upgrade: `c11_trp_moss_stone_refuge_hut` (苔石避难小屋 / Shallow Stratum Moss Stone Refuge)
 *
 * Deepwell Floors 1-20 shallow-stratum limestone & oak safe-camp refuge hut at 0.0625m (1/16m) pitch:
 *  - Grounded thick mossy limestone plinth & front +Z rain-shelter timber porch (y = 0..8, 0.56m
 *    walkable) with stepped stone entry stairs, firewood rack, supply crates, and a glowing
 *    emerald-rune safe-zone boundary stone (`emissive_rune`).
 *  - Four complete mossy dressed-limestone & oak-timbered facades with ArchitecturalRelief
 *    stepped piers, relieving arches, deep stone sills, corbel brackets, 8 mullioned real-glass
 *    windows (glassPanes: 8), twin glowing amber wall sconces (`emissive_glow`), moss-draped
 *    bluestone slate pitched gable roof with eave rafters, and a North-West stone hearth with a
 *    true hollow vertical chimney flue, corbelled chimney cap & glowing fireplace firebox.
 *  - Two dry-cavity water containers strictly driven by `waterLayout` v2 (ZERO baked voxel water):
 *    East exterior mossy seepage spring trough (`moss_seepage_spring_trough`) and West flank
 *    carved stone catch basin (`porch_stone_catch_basin`).
 *  - Walkable interior refuge hall with stone fireplace, expedition bunk, oak supply table, 4 olive
 *    oilcloth curtains & expedition signal flags (clothParts: 4), and 3 separable pivot-centered
 *    kinetic submeshes: hinged iron-strapped oak door (`actuator`+`rotate`), swaying moss-glow
 *    porch lantern (`oscillate`), and ridge-top expedition wind vane (`wind`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_trp_moss_stone_refuge_hut';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.28 vs 0.08m baseline)
const S = (v) => Math.round(v * 1.28);

const GRID_W = 196; // 12.25m
const GRID_H = 154; // 9.625m
const GRID_D = 184; // 11.50m

const EXT_X0 = 8;
const EXT_X1 = 187; // 180 * 0.0625 = 11.25m
const EXT_Z0 = 10;
const EXT_Z1 = 174; // 165 * 0.0625 = 10.3125m

const BODY_X0 = 33;
const BODY_X1 = 161;
const BODY_Z0 = 31;
const BODY_Z1 = 120;
const MID_X = 97;
const MID_Z = 76;

const GRADE = 0;
const PLINTH_TOP = 8; // 0.5625m walkable stone/oak refuge floor
const PLATE_Y = 72; // 4.50m eave plate
const RIDGE_Y = 110; // 6.875m ridge beam

const DOOR_X0 = 87;
const DOOR_X1 = 107;
const DOOR_H = 38;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 98.0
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

// Strict waterLayout v2 for dry-cavity seepage spring trough & stone catch basin (ZERO baked water)


export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'refuge_oak_door',
    node: 'refuge_oak_door',
    label: '包铁橡木避难正门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    angleRad: 1.48,
    speed: 1.3,
    pivot: Object.freeze([staticToX(DOOR_X0 + 0.5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z1 - 1)]),
  }),
  Object.freeze({
    id: 'refuge_moss_lantern',
    node: 'refuge_moss_lantern',
    label: '门廊苔光远征挂灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.0,
    pivot: Object.freeze([staticToX(MID_X), staticToY(S(46)), staticToZ(BODY_Z1 + S(16))]),
  }),
  Object.freeze({
    id: 'refuge_ridge_vane',
    node: 'refuge_ridge_vane',
    label: '屋脊铁艺风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.5,
    pivot: Object.freeze([staticToX(MID_X), staticToY(RIDGE_Y + 5), staticToZ(BODY_Z1 + S(12))]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'refuge_oak_door_socket',
      part: 'refuge_oak_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + S(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + S(14)), z: staticToZ(BODY_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 - S(10)) }) }),
    }),
    Object.freeze({
      id: 'refuge_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(46)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(S(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(40)), y: staticToY(PLINTH_TOP + S(6)), z: staticToZ(S(32)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(50)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(S(48)) }) }),
    }),
    Object.freeze({
      id: 'refuge_bunk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(96)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(S(52)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(106)), y: staticToY(PLINTH_TOP + S(6)), z: staticToZ(S(46)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(92)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(S(56)) }) }),
    }),
    Object.freeze({
      id: 'refuge_supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(46)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(S(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(38)), y: staticToY(PLINTH_TOP + S(8)), z: staticToZ(S(104)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(S(50)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(S(118)) }) }),
    }),
    Object.freeze({
      id: 'refuge_porch_lantern_socket',
      part: 'refuge_moss_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + S(18)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(S(40)), z: staticToZ(BODY_Z1 + S(16)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + S(22)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'refuge_entry_door',
      kind: 'station',
      domain: 'safe_camp_entry',
      node: 'refuge_oak_door',
      socket: 'refuge_oak_door_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + S(14)), staticToZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'refuge_warm_hearth',
      kind: 'station',
      domain: 'camp_hearth',
      socket: 'refuge_hearth_socket',
      at: Object.freeze([staticToX(S(40)), staticToY(PLINTH_TOP + S(6)), staticToZ(S(32))]),
    }),
    Object.freeze({
      id: 'refuge_rest_seat',
      kind: 'seat',
      socket: 'refuge_bunk_socket',
      at: Object.freeze([staticToX(S(106)), staticToY(PLINTH_TOP + S(6)), staticToZ(S(46))]),
    }),
    Object.freeze({
      id: 'refuge_supply_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ration', 'herb', 'firewood', 'torch', 'tool']),
      socket: 'refuge_supply_crate_socket',
      at: Object.freeze([staticToX(S(38)), staticToY(PLINTH_TOP + S(8)), staticToZ(S(104))]),
    }),
    Object.freeze({
      id: 'refuge_porch_light',
      kind: 'light',
      node: 'refuge_moss_lantern',
      socket: 'refuge_porch_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(S(40)), staticToZ(BODY_Z1 + S(16))]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '苔石避难小屋',
  nameZh: '苔石避难小屋',
  nameEn: 'Shallow Stratum Moss Stone Refuge',
  lore: '浅层青苔方石与橡木横梁砌成坚固避难小屋，包铁橡木门廊悬苔光暖灯并立安全符文石，东侧凿干腔渗水石泉槽，顶覆青苔板岩坡顶与贯通烟道暖炉石烟囱。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(S(104) * VS),
  roofStyle: 'moss_draped_bluestone_slate_gable_roof',
  massingTopology: 'mossy_limestone_refuge_hut_with_rain_shelter_porch',
  signatureFeature: 'moss_patched_limestone_walls_seepage_spring_trough_and_rune_boundary_stone',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['deepwell_safe_camp', 'shallow_stratum', 'refuge_hut', 'warm_camp_lantern']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'moss_stone_refuge_hall',
      name: '苔石避难宿营厅',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 5)]),
        max: Object.freeze([staticToX(BODY_X1 - 5), staticToY(PLATE_Y - 2), staticToZ(BODY_Z1 - 5)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'refuge_front_oak_door',
      facing: '+Z',
      widthMeters: r3((DOOR_X1 - DOOR_X0) * VS),
      heightMeters: r3(DOOR_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + S(16)), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'refuge_hall_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 5)]),
        max: Object.freeze([staticToX(BODY_X1 - 5), staticToY(PLATE_Y - 5), staticToZ(BODY_Z1 - 5)]),
      }),
    }),
  ]),
});

// =========================================================================
// Palette (Mossy Limestone, Deepwell Moss, Bluestone Slate, Heavy Oak,
// Forged Iron, Olive Oilcloth, Ochre Flags, Amber Hearth & Moss Rune)
// =========================================================================
const PAL = Object.freeze({
  stoneDark: 0x464a47,
  stoneMid: 0x626863,
  stoneLight: 0x828882,
  mossDark: 0x3b5933,
  mossBright: 0x5d8247,
  slateDark: 0x36424a,
  slateMid: 0x4b5b66,
  oakDark: 0x422d1e,
  oakMid: 0x63452d,
  oakWarm: 0x855e3d,
  plankDeck: 0x765437,
  ironDark: 0x2c3035,
  brassTrim: 0xa68548,
  oilclothOlive: 0x555e3e,
  signalOchre: 0xd49635,
  signalRust: 0xa6442e,
  bedBlanket: 0x4f6152,
  bedLinen: 0xd4ccb8,
  crateWood: 0x916c44,
  lampAmber: 0xffd275,
  hearthEmber: 0xff7326,
  mossRune: 0x66f0a2,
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
// Architectural Sub-Assemblies
// =========================================================================

function buildMossyPlinthAndPorch(g, isFar) {
  // Grounded mossy limestone apron defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 3, GRADE + 1, EXT_Z0 + 3, EXT_X1 - 3, GRADE + 3, EXT_Z1 - 3, 'ashlar', PAL.stoneMid);

  // Main raised limestone plinth & warm oak planked porch deck (y = 0..8, walkable)
  fillBox(g, BODY_X0 - 18, GRADE, BODY_Z0 - 10, BODY_X1 + 20, PLINTH_TOP - 1, BODY_Z1 + 31, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0 - 5, PLINTH_TOP, BODY_Z0 - 3, BODY_X1 + 5, PLINTH_TOP, BODY_Z1 + 28, 'timber', PAL.plankDeck);
  if (!isFar) {
    // Stepped stone foundation coping & moss patches along foundation rim
    fillBox(g, BODY_X0 - 19, GRADE + 3, BODY_Z0 - 11, BODY_X0 - 17, GRADE + 5, BODY_Z1 + 31, 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X1 + 19, GRADE + 3, BODY_Z0 - 11, BODY_X1 + 21, GRADE + 5, BODY_Z1 + 31, 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X0 - 18, PLINTH_TOP - 2, BODY_Z0 - 10, BODY_X1 + 20, PLINTH_TOP - 1, BODY_Z0 - 9, 'ashlar', PAL.stoneLight);
    for (let x = BODY_X0; x <= BODY_X1; x += 8) {
      fillBox(g, x, PLINTH_TOP, BODY_Z0 + 3, x, PLINTH_TOP, BODY_Z1 + 26, 'timber', PAL.oakDark);
    }
  }

  // Broad +Z stone entry steps (z = 151..167, 5 smooth steps y = 8..3)
  for (let s = 0; s < 5; s += 1) {
    const z0 = 151 + s * 3;
    const z1 = Math.min(EXT_Z1 - 2, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, DOOR_X0 - 10, GRADE + 1, z0, DOOR_X1 + 10, yTop, z1, 'ashlar', PAL.stoneLight);
  }
  // Stepped entry cheek walls flanking stone stairs
  if (!isFar) {
    fillBox(g, DOOR_X0 - 13, GRADE + 1, 151, DOOR_X0 - 11, PLINTH_TOP + 1, 165, 'ashlar', PAL.stoneDark);
    fillBox(g, DOOR_X1 + 11, GRADE + 1, 151, DOOR_X1 + 13, PLINTH_TOP + 1, 165, 'ashlar', PAL.stoneDark);
  }

  // Front +Z rain-shelter timber porch posts & oak tie-beams (z = 143..146)
  const postZ0 = BODY_Z1 + 23;
  const postZ1 = BODY_Z1 + 26;
  for (const px of [BODY_X0, S(56), S(96), BODY_X1]) {
    fillBox(g, px - 2, PLINTH_TOP + 1, postZ0, px + 1, PLATE_Y - 2, postZ1, 'timber', PAL.oakDark);
    fillBox(g, px - 3, PLINTH_TOP + 1, postZ0 - 1, px + 2, PLINTH_TOP + 6, postZ1 + 1, 'ashlar', PAL.stoneLight);
    if (!isFar) {
      // Iron post-base collar & upper timber knee braces
      fillBox(g, px - 2, PLINTH_TOP + 7, postZ0, px + 1, PLINTH_TOP + 8, postZ1, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, px - 4, PLATE_Y - 10, postZ0 + 1, px - 2, PLATE_Y - 5, postZ1 - 1, 'timber', PAL.oakMid);
      fillBox(g, px + 2, PLATE_Y - 10, postZ0 + 1, px + 4, PLATE_Y - 5, postZ1 - 1, 'timber', PAL.oakMid);
    }
  }
  fillBox(g, BODY_X0 - 3, PLATE_Y - 5, postZ0 - 1, BODY_X1 + 3, PLATE_Y - 1, postZ1 + 1, 'timber', PAL.oakDark);
  for (const bx of [BODY_X0, BODY_X1]) {
    fillBox(g, bx - 2, PLATE_Y - 5, BODY_Z1, bx + 1, PLATE_Y - 1, postZ0, 'timber', PAL.oakDark);
  }

  // Porch timber balustrades & firewood/crate storage on West porch
  fillBox(g, BODY_X0 + 3, PLINTH_TOP + 12, postZ0, S(54), PLINTH_TOP + 13, postZ1, 'timber', PAL.oakWarm);
  fillBox(g, S(98), PLINTH_TOP + 12, postZ0, BODY_X1 - 3, PLINTH_TOP + 13, postZ1, 'timber', PAL.oakWarm);
  if (!isFar) {
    for (const sx of [S(34), S(42), S(50), S(102), S(110), S(118)]) {
      fillBox(g, sx, PLINTH_TOP + 1, postZ0 + 1, sx + 1, PLINTH_TOP + 12, postZ0 + 2, 'timber', PAL.oakMid);
    }
    // Stacked expedition ration crate & dry firewood on West/East porch
    fillBox(g, S(32), PLINTH_TOP + 1, S(99), S(44), PLINTH_TOP + 12, S(109), 'timber', PAL.crateWood);
    fillBox(g, S(32), PLINTH_TOP + 5, S(99), S(44), PLINTH_TOP + 6, S(109), 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, S(106), PLINTH_TOP + 1, S(99), S(118), PLINTH_TOP + 9, S(109), 'timber', PAL.oakMid);
  }
  // Central porch lantern beam (y = 59..61, z = BODY_Z1 + 19..22)
  fillBox(g, S(56), S(46), BODY_Z1 + 19, S(96), S(48), BODY_Z1 + 22, 'timber', PAL.oakDark);

  // Safe-Zone Moss Rune Boundary Stone on South-East corner
  fillBox(g, S(128), GRADE + 1, S(106), S(136), S(10), S(114), 'ashlar', PAL.stoneDark);
  fillBox(g, S(129), S(11), S(107), S(135), S(25), S(113), 'ashlar', PAL.stoneLight);
  fillBox(g, S(129), S(25), S(107), S(135), S(27), S(113), 'ashlar', PAL.mossBright);
  // Glowing emerald safe-zone rune core inlaid on front/top of boundary stone
  fillBox(g, S(131), S(15), S(111), S(133), S(21), S(114), 'metal', PAL.mossRune, MAT_RUNE);
}

function buildMossStoneFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wallT = 6;

  // 1. Thick dressed-limestone refuge walls (y = 9..72)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Lower mossy stone dado, mid stringcourse & heavy oak eave beam wrapping all 4 facades
  fillBox(g, BODY_X0 - 1, y0, BODY_Z0 - 1, BODY_X1 + 1, y0 + 13, BODY_Z0, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 1, y0, BODY_Z1, BODY_X1 + 1, y0 + 13, BODY_Z1 + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 1, y0, BODY_Z0 - 1, BODY_X0, y0 + 13, BODY_Z1 + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X1, y0, BODY_Z0 - 1, BODY_X1 + 1, y0 + 13, BODY_Z1 + 1, 'ashlar', PAL.stoneDark);

  if (!isFar) {
    // Dressed stone dado cap stringcourse
    fillBox(g, BODY_X0 - 2, y0 + 13, BODY_Z0 - 2, BODY_X1 + 2, y0 + 14, BODY_Z0, 'ashlar', PAL.stoneLight);
    fillBox(g, BODY_X0 - 2, y0 + 13, BODY_Z1, BODY_X1 + 2, y0 + 14, BODY_Z1 + 2, 'ashlar', PAL.stoneLight);
    fillBox(g, BODY_X0 - 2, y0 + 13, BODY_Z0 - 2, BODY_X0, y0 + 14, BODY_Z1 + 2, 'ashlar', PAL.stoneLight);
    fillBox(g, BODY_X1, y0 + 13, BODY_Z0 - 2, BODY_X1 + 2, y0 + 14, BODY_Z1 + 2, 'ashlar', PAL.stoneLight);
  }

  fillBox(g, BODY_X0 - 3, PLATE_Y - 3, BODY_Z0 - 3, BODY_X1 + 3, PLATE_Y, BODY_Z0, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 3, PLATE_Y - 3, BODY_Z1, BODY_X1 + 3, PLATE_Y, BODY_Z1 + 3, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 3, PLATE_Y - 3, BODY_Z0 - 3, BODY_X0, PLATE_Y, BODY_Z1 + 3, 'timber', PAL.oakDark);
  fillBox(g, BODY_X1, PLATE_Y - 3, BODY_Z0 - 3, BODY_X1 + 3, PLATE_Y, BODY_Z1 + 3, 'timber', PAL.oakDark);

  // ArchitecturalRelief: stepped piers & relieving arches on all 4 facades (6.25cm precision)
  const pStoneLight = getPainter('ashlar', PAL.stoneLight);
  const pStoneDark = getPainter('ashlar', PAL.stoneDark);
  const pStoneMid = getPainter('ashlar', PAL.stoneMid);
  const fFront = wallFrame(g, 'front', BODY_Z1);
  const fRear = wallFrame(g, 'rear', BODY_Z0);
  const fLeft = wallFrame(g, 'left', BODY_X0);
  const fRight = wallFrame(g, 'right', BODY_X1);

  if (!isFar) {
    // Stepped corner pilasters framing all 4 facades
    for (const u of [BODY_X0 + 4, BODY_X1 - 4]) {
      steppedPier(fFront, { center: u, base: y0, spring: PLATE_Y - 4, half: 3, stone: pStoneMid, trim: pStoneLight });
      steppedPier(fRear, { center: u, base: y0, spring: PLATE_Y - 4, half: 3, stone: pStoneMid, trim: pStoneLight });
    }
    for (const u of [BODY_Z0 + 4, BODY_Z1 - 4]) {
      steppedPier(fLeft, { center: u, base: y0, spring: PLATE_Y - 4, half: 3, stone: pStoneMid, trim: pStoneLight });
      steppedPier(fRight, { center: u, base: y0, spring: PLATE_Y - 4, half: 3, stone: pStoneMid, trim: pStoneLight });
    }
    // Mid-bay stepped pilasters between windows on West and East facades
    steppedPier(fLeft, { center: MID_Z, base: y0, spring: PLATE_Y - 4, half: 2, stone: pStoneMid, trim: pStoneLight });
    steppedPier(fRight, { center: MID_Z, base: y0, spring: PLATE_Y - 4, half: 2, stone: pStoneMid, trim: pStoneLight });

    // Relieving stone arch crowning South doorway (completely above doorway clearance y0+DOOR_H)
    archRing(fFront, {
      center: MID_X,
      spring: y0 + DOOR_H + 1,
      radius: 11,
      thickness: 3,
      depth: 2,
      stone: pStoneLight,
      joint: pStoneDark,
    });
  }

  // Living deepwell moss patches clinging to the masonry joints
  if (!isFar) {
    for (const [mx, my, mz] of [
      [S(34), S(14), BODY_Z1], [S(116), S(16), BODY_Z1], [S(54), S(46), BODY_Z0], [S(92), S(18), BODY_Z0],
      [BODY_X0, S(22), S(60)], [BODY_X0, S(44), S(34)], [BODY_X1, S(19), S(60)], [BODY_X1, S(45), S(84)],
    ]) {
      fillBox(g, mx - 4, my, mz - 1, mx + 4, my + 5, mz + 1, 'ashlar', PAL.mossDark);
      fillBox(g, mx - 3, my + 2, mz - 1, mx + 3, my + 6, mz + 1, 'ashlar', PAL.mossBright);
    }
  }

  // Heavy cut-stone alternating corner quoins
  const corners = [
    [BODY_X0 - 2, BODY_Z0 - 2],
    [BODY_X1 - 3, BODY_Z0 - 2],
    [BODY_X0 - 2, BODY_Z1 - 3],
    [BODY_X1 - 3, BODY_Z1 - 3],
  ];
  for (const [cx, cz] of corners) {
    fillBox(g, cx, y0, cz, cx + 5, PLATE_Y, cz + 5, 'ashlar', PAL.stoneLight);
    if (!isFar) {
      for (let qy = y0 + 3; qy <= PLATE_Y - 7; qy += 10) {
        fillBox(g, cx - 1, qy, cz - 1, cx + 6, qy + 4, cz + 6, 'ashlar', PAL.mossDark);
      }
    }
  }

  // 2. Carve South (+Z) Refuge Doorway (clearBox! hinged oak door fits x = DOOR_X0..DOOR_X1)
  clearBox(g, DOOR_X0, y0, BODY_Z1 - wallT - 1, DOOR_X1, y0 + DOOR_H - 1, BODY_Z1 + 3);
  fillBox(g, DOOR_X0 - 3, y0, BODY_Z1 - wallT, DOOR_X0 - 1, y0 + DOOR_H + 1, BODY_Z1 + 2, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X1 + 1, y0, BODY_Z1 - wallT, DOOR_X1 + 3, y0 + DOOR_H + 1, BODY_Z1 + 2, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X0 - 4, y0 + DOOR_H, BODY_Z1 - wallT, DOOR_X1 + 4, y0 + DOOR_H + 3, BODY_Z1 + 3, 'timber', PAL.oakDark);

  // Twin glowing amber camp wall-sconces flanking doorway (emissive_glow)
  for (const lx of [DOOR_X0 - 8, DOOR_X1 + 8]) {
    fillBox(g, lx - 1, S(31), BODY_Z1, lx + 1, S(33), BODY_Z1 + 5, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, S(29), BODY_Z1 + 3, lx + 2, S(30), BODY_Z1 + 7, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 1, S(26), BODY_Z1 + 4, lx + 1, S(28), BODY_Z1 + 6, 'metal', PAL.lampAmber, MAT_GLOW);
    fillBox(g, lx - 2, S(25), BODY_Z1 + 3, lx + 2, S(25), BODY_Z1 + 7, 'metal', PAL.brassTrim, MAT_METAL);
  }

  // 3. Carve 8 mullioned real-glass windows (2 per facade) with deep stone sills & relieving arches
  const winY0 = S(25); // 32
  const winY1 = S(40); // 51
  const winMidY = Math.round((winY0 + winY1) * 0.5);
  const winHalf = 8;

  const carveWinZ = (cx, wallZ, outDir, frameFn) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 2;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - winHalf, winY0, zMin, cx + winHalf, winY1, zMax);
    // Deep projecting carved stone sill & timber lintel
    fillBox(g, cx - winHalf - 2, winY0 - 2, zMin - (outDir < 0 ? 1 : 0), cx + winHalf + 2, winY0, zMax + (outDir > 0 ? 1 : 0), 'ashlar', PAL.stoneLight);
    fillBox(g, cx - winHalf - 2, winY1, zMin, cx + winHalf + 2, winY1 + 2, zMax, 'timber', PAL.oakDark);
    fillBox(g, cx - winHalf - 2, winY0, wallZ - 1, cx - winHalf, winY1, wallZ + outDir, 'timber', PAL.oakDark);
    fillBox(g, cx + winHalf, winY0, wallZ - 1, cx + winHalf + 2, winY1, wallZ + outDir, 'timber', PAL.oakDark);
    if (!isFar) {
      fillBox(g, cx, winY0, wallZ, cx, winY1, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - winHalf, winMidY, wallZ, cx + winHalf, winMidY, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      // Decorative stone relieving arch above window lintel
      archRing(frameFn, {
        center: cx,
        spring: winY1 + 3,
        radius: 8,
        thickness: 2,
        depth: 2,
        stone: pStoneLight,
        joint: pStoneDark,
      });
    }
  };

  const carveWinX = (cz, wallX, outDir, frameFn) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 2;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, winY0, cz - winHalf, xMax, winY1, cz + winHalf);
    fillBox(g, xMin - (outDir < 0 ? 1 : 0), winY0 - 2, cz - winHalf - 2, xMax + (outDir > 0 ? 1 : 0), winY0, cz + winHalf + 2, 'ashlar', PAL.stoneLight);
    fillBox(g, xMin, winY1, cz - winHalf - 2, xMax, winY1 + 2, cz + winHalf + 2, 'timber', PAL.oakDark);
    fillBox(g, wallX - 1, winY0, cz - winHalf - 2, wallX + outDir, winY1, cz - winHalf, 'timber', PAL.oakDark);
    fillBox(g, wallX - 1, winY0, cz + winHalf, wallX + outDir, winY1, cz + winHalf + 2, 'timber', PAL.oakDark);
    if (!isFar) {
      fillBox(g, wallX, winY0, cz, wallX, winY1, cz, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wallX, winMidY, cz - winHalf, wallX, winMidY, cz + winHalf, 'metal', PAL.ironDark, MAT_METAL);
      archRing(frameFn, {
        center: cz,
        spring: winY1 + 3,
        radius: 8,
        thickness: 2,
        depth: 2,
        stone: pStoneLight,
        joint: pStoneDark,
      });
    }
  };

  carveWinZ(S(45), BODY_Z1, 1, fFront);
  carveWinZ(S(107), BODY_Z1, 1, fFront);
  carveWinZ(S(62), BODY_Z0, -1, fRear);
  carveWinZ(S(104), BODY_Z0, -1, fRear);
  carveWinX(S(46), BODY_X0, -1, fLeft);
  carveWinX(S(74), BODY_X0, -1, fLeft);
  carveWinX(S(44), BODY_X1, 1, fRight);
  carveWinX(S(76), BODY_X1, 1, fRight);

  // Twin vertical iron signal-flag poles anchored solidly to front porch corner posts
  fillBox(g, BODY_X0 - 2, PLATE_Y - 1, BODY_Z1 + 24, BODY_X0, PLATE_Y + 23, BODY_Z1 + 26, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, PLATE_Y - 1, BODY_Z1 + 24, BODY_X1 + 2, PLATE_Y + 23, BODY_Z1 + 26, 'metal', PAL.ironDark, MAT_METAL);
}

function buildMossSlateRoofAndHollowChimney(g, isFar) {
  // Steep North-South pitched bluestone slate gable roof extending over +Z porch
  const roofZ0 = BODY_Z0 - 8;
  const roofZ1 = BODY_Z1 + 31;
  const eaveX0 = BODY_X0 - 8;
  const eaveX1 = BODY_X1 + 8;
  const halfSpan = (eaveX1 - eaveX0) * 0.5;

  for (let dx = 0; dx <= Math.ceil(halfSpan); dx += 1) {
    const yRoof = 69 + Math.round((dx / halfSpan) * 41);
    const xW = eaveX0 + dx;
    const xE = eaveX1 - dx;
    const slateHex = Math.floor(dx / 5) % 2 === 0 ? PAL.slateDark : PAL.slateMid;
    fillBox(g, xW, yRoof, roofZ0, xW, yRoof + 2, roofZ1, 'tile', slateHex);
    fillBox(g, xE, yRoof, roofZ0, xE, yRoof + 2, roofZ1, 'tile', slateHex);
    // Living moss tufts clinging near lower eaves & upper slope
    if (!isFar && (dx === 8 || dx === 26 || dx === 51)) {
      fillBox(g, xW, yRoof + 2, roofZ0 + 13, xW + 2, yRoof + 3, roofZ0 + 49, 'ashlar', PAL.mossBright);
      fillBox(g, xE - 2, yRoof + 2, roofZ1 - 56, xE, yRoof + 3, roofZ1 - 18, 'ashlar', PAL.mossDark);
    }
    if (xW >= BODY_X0 && xW <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xW, PLATE_Y + 1, BODY_Z0, xW, yRoof, BODY_Z0 + 4, 'ashlar', PAL.stoneMid);
      fillBox(g, xW, PLATE_Y + 1, BODY_Z1 - 4, xW, yRoof, BODY_Z1, 'timber', PAL.oakMid);
    }
    if (xE >= BODY_X0 && xE <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xE, PLATE_Y + 1, BODY_Z0, xE, yRoof, BODY_Z0 + 4, 'ashlar', PAL.stoneMid);
      fillBox(g, xE, PLATE_Y + 1, BODY_Z1 - 4, xE, yRoof, BODY_Z1, 'timber', PAL.oakMid);
    }
  }

  // Exposed timber eave rafters along West and East eaves
  if (!isFar) {
    for (let rz = roofZ0 + 4; rz <= roofZ1 - 4; rz += 10) {
      fillBox(g, eaveX0, 67, rz, BODY_X0, 69, rz + 1, 'timber', PAL.oakDark);
      fillBox(g, BODY_X1, 67, rz, eaveX1, 69, rz + 1, 'timber', PAL.oakDark);
    }
  }

  // Heavy oak & moss-capped ridge beam + weathervane mounting pedestal
  fillBox(g, MID_X - 3, RIDGE_Y, roofZ0 - 2, MID_X + 3, RIDGE_Y + 3, roofZ1 + 2, 'timber', PAL.oakDark);
  fillBox(g, MID_X - 1, RIDGE_Y + 4, roofZ0 + 3, MID_X + 1, RIDGE_Y + 4, roofZ1 - 3, 'ashlar', PAL.mossDark);
  fillBox(g, MID_X - 3, RIDGE_Y + 3, BODY_Z1 + S(10), MID_X + 3, RIDGE_Y + 5, BODY_Z1 + S(14), 'metal', PAL.ironDark, MAT_METAL);

  // North-West Mossy Stone Fireplace & Tall True Hollow Chimney Stack
  const cx0 = S(34);
  const cx1 = S(46);
  const cz0 = S(18);
  const cz1 = S(30);
  const chimTop = S(103); // 132
  fillBox(g, cx0, GRADE, cz0, cx1, chimTop - 1, cz1, 'ashlar', PAL.stoneMid);
  // Multi-tiered corbelled chimney cap
  fillBox(g, cx0 - 1, chimTop - 5, cz0 - 1, cx1 + 1, chimTop - 3, cz1 + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, cx0 - 2, chimTop - 3, cz0 - 2, cx1 + 2, chimTop, cz1 + 2, 'ashlar', PAL.stoneLight);
  if (!isFar) {
    fillBox(g, cx0, S(72), cz0 - 1, cx1, S(80), cz0 + 1, 'ashlar', PAL.mossDark);
    fillBox(g, cx0 - 1, chimTop - 6, cz0 - 1, cx1 + 1, chimTop - 5, cz1 + 1, 'ashlar', PAL.mossBright);
  }
  // Interior stone hearth surround & glowing fireplace firebox (emissive_glow)
  fillBox(g, cx0 - 1, PLINTH_TOP + 1, S(28), cx1 + 1, S(22), S(36), 'ashlar', PAL.stoneDark);
  clearBox(g, S(36), PLINTH_TOP + 2, S(24), S(44), S(17), S(37));
  fillBox(g, S(38), PLINTH_TOP + 1, S(27), S(42), PLINTH_TOP + 5, S(31), 'metal', PAL.hearthEmber, MAT_GLOW);
  // True hollow vertical chimney flue from hearth hood up through roof to chimney crown
  clearBox(g, S(38), S(16), S(22), S(42), chimTop + 3, S(26));
}

function buildWaterTroughsAndInterior(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. East Exterior Dry-Cavity Mossy Seepage Spring Trough
  fillBox(g, S(128), y0, S(44), S(140), S(15), S(84), 'ashlar', PAL.stoneLight);
  fillBox(g, S(128), S(14), S(44), S(140), S(15), S(84), 'ashlar', PAL.mossBright);
  // Carved dry interior cavity (waterLayout v2 fills this; ZERO baked voxel water)
  clearBox(g, S(130), S(9), S(46), S(138), S(16), S(82));
  fillBox(g, S(130), y0, S(46), S(138), S(8), S(82), 'ashlar', PAL.stoneDark);
  // Carved stone spring spout bridging East wall to trough
  fillBox(g, BODY_X1, S(17), S(62), S(131), S(20), S(66), 'ashlar', PAL.stoneLight);

  // 2. West Flank Dry-Cavity Carved Stone Catch Basin
  fillBox(g, S(12), y0, S(96), S(22), S(15), S(106), 'ashlar', PAL.stoneMid);
  fillBox(g, S(12), S(14), S(96), S(22), S(15), S(106), 'ashlar', PAL.mossDark);
  clearBox(g, S(14), S(9), S(98), S(20), S(16), S(104));
  fillBox(g, S(14), y0, S(98), S(20), S(8), S(104), 'ashlar', PAL.stoneDark);

  if (isFar) return;

  // 3. Central Oak Expedition Map & Ration Table with Warm Camp Lantern
  fillBox(g, S(68), y0, S(53), S(71), y0 + 10, S(63), 'timber', PAL.oakDark);
  fillBox(g, S(81), y0, S(53), S(84), y0 + 10, S(63), 'timber', PAL.oakDark);
  fillBox(g, S(66), y0 + 11, S(51), S(86), y0 + 13, S(65), 'timber', PAL.oakWarm);
  fillBox(g, S(74), y0 + 14, S(56), S(78), y0 + 15, S(60), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, S(75), y0 + 16, S(57), S(77), y0 + 19, S(59), 'metal', PAL.lampAmber, MAT_GLOW);

  // 4. North-East Expedition Wooden Bunk with Olive Wool Blanket
  fillBox(g, S(98), y0, S(42), S(118), y0 + 6, S(58), 'timber', PAL.oakDark);
  fillBox(g, S(99), y0 + 7, S(43), S(117), y0 + 9, S(57), 'plaster', PAL.bedLinen);
  fillBox(g, S(99), y0 + 9, S(48), S(117), y0 + 10, S(57), 'plaster', PAL.bedBlanket);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildOakDoorGrid() {
  // Heavy iron-strapped oak refuge door (20 wide x DOOR_H tall x 5 deep), hinge at x = 0
  const g = new VoxelCraftGrid(20, DOOR_H, 5, { voxelSizeMeters: VS });
  fillBox(g, 0, 0, 1, 19, DOOR_H - 1, 3, 'timber', PAL.oakMid);
  fillBox(g, 0, 0, 1, 19, 2, 3, 'timber', PAL.oakDark);
  fillBox(g, 0, DOOR_H - 3, 1, 19, DOOR_H - 1, 3, 'timber', PAL.oakDark);
  // Forged iron hinge straps & peep-grate
  fillBox(g, 0, 8, 0, 17, 9, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 0, 28, 0, 17, 29, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 8, 19, 0, 12, 24, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 15, 14, 0, 18, 17, 4, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

function buildMossLanternGrid() {
  // Forged-iron porch camp lantern with warm amber emissive_glow core hanging from top ring
  const g = new VoxelCraftGrid(11, 14, 11, { voxelSizeMeters: VS });
  fillBox(g, 5, 10, 5, 5, 12, 5, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 2, 9, 2, 8, 9, 8, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 4, 4, 4, 6, 8, 6, 'metal', PAL.lampAmber, MAT_GLOW);
  for (const lx of [2, 8]) {
    for (const lz of [2, 8]) {
      fillBox(g, lx, 4, lz, lx, 8, lz, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  fillBox(g, 2, 2, 2, 8, 3, 8, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

function buildRidgeVaneGrid() {
  // Forged-iron & brass arrow weathervane seated atop ridge pedestal (bottom pivot at y = 0)
  const g = new VoxelCraftGrid(19, 14, 7, { voxelSizeMeters: VS });
  fillBox(g, 9, 0, 3, 9, 12, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 8, 0, 2, 10, 2, 4, 'metal', PAL.brassTrim, MAT_METAL);
  // Horizontal arrow bar & ochre-brass tail fin
  fillBox(g, 1, 8, 3, 17, 9, 3, 'metal', PAL.brassTrim, MAT_METAL);
  fillBox(g, 1, 5, 3, 5, 12, 3, 'metal', PAL.signalOchre, MAT_METAL);
  fillBox(g, 14, 6, 3, 17, 10, 3, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "moss_seepage_spring_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 865,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "moss_seepage_spring_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.5938,
          y: 1.1875,
          z: -0.6563,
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
    id: "porch_stone_catch_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 109,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "porch_stone_catch_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.75,
          y: 1.1875,
          z: 2.2813,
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
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  buildMossyPlinthAndPorch(g, isFar);
  buildMossStoneFacades(g, isFar);
  buildMossSlateRoofAndHollowChimney(g, isFar);
  buildWaterTroughsAndInterior(g, isFar);

  const map = computeTightMapper(g);

  // 8 Glazed Panes aligned directly to the 8 carved window openings
  const winMidY = (S(25) + S(40)) * 0.5;
  const winW = r3(16 * VS);
  const winH = r3(19 * VS);
  const glassPanes = [
    {
      id: 'south_window_west',
      position: [map.toX(S(45)), map.toY(winMidY), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [winW, winH],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'south_window_east',
      position: [map.toX(S(107)), map.toY(winMidY), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [winW, winH],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(S(62)), map.toY(winMidY), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [winW, winH],
      tint: 0xd4ece4,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(S(104)), map.toY(winMidY), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [winW, winH],
      tint: 0xd4ece4,
      opacity: 0.4,
    },
    {
      id: 'west_window_north',
      position: [map.toX(BODY_X0 + 2), map.toY(winMidY), map.toZ(S(46))],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [winW, winH],
      tint: 0xd8f0e4,
      opacity: 0.4,
    },
    {
      id: 'west_window_south',
      position: [map.toX(BODY_X0 + 2), map.toY(winMidY), map.toZ(S(74))],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [winW, winH],
      tint: 0xd8f0e4,
      opacity: 0.4,
    },
    {
      id: 'east_window_north',
      position: [map.toX(BODY_X1 - 2), map.toY(winMidY), map.toZ(S(44))],
      rotation: [0, Math.PI * 0.5, 0],
      size: [winW, winH],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'east_window_south',
      position: [map.toX(BODY_X1 - 2), map.toY(winMidY), map.toZ(S(76))],
      rotation: [0, Math.PI * 0.5, 0],
      size: [winW, winH],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
  ];

  // 4 Oilcloth Damp-Proof Curtains & Expedition Signal Flags (2-element positive size, valid pin)
  const clothParts = [
    {
      id: 'porch_oilcloth_west',
      position: [map.toX(S(41)), map.toY(S(51)), map.toZ(BODY_Z1 + 24)],
      rotation: [0, 0, 0],
      size: [r3(28 * VS), r3(23 * VS)],
      tint: PAL.oilclothOlive,
      pin: 'top',
    },
    {
      id: 'porch_oilcloth_east',
      position: [map.toX(S(111)), map.toY(S(51)), map.toZ(BODY_Z1 + 24)],
      rotation: [0, 0, 0],
      size: [r3(28 * VS), r3(23 * VS)],
      tint: PAL.oilclothOlive,
      pin: 'top',
    },
    {
      id: 'expedition_signal_flag_west',
      position: [map.toX(BODY_X0 - 1), map.toY(PLATE_Y + 17), map.toZ(BODY_Z1 + 30)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(6 * VS)],
      tint: PAL.signalOchre,
      pin: 'left',
    },
    {
      id: 'expedition_signal_flag_east',
      position: [map.toX(BODY_X1 + 1), map.toY(PLATE_Y + 17), map.toZ(BODY_Z1 + 30)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(6 * VS)],
      tint: PAL.signalRust,
      pin: 'left',
    },
  ];

  const doorWorldPos = [map.toX(DOOR_X0 + 0.5), map.toY(PLINTH_TOP + 1), map.toZ(BODY_Z1 - 1)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(S(46)), map.toZ(BODY_Z1 + S(16))];
  const vaneWorldPos = [map.toX(MID_X), map.toY(RIDGE_Y + 5), map.toZ(BODY_Z1 + S(12))];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: doorWorldPos },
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
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gDoor = buildOakDoorGrid();
  const gLantern = buildMossLanternGrid();
  const gVane = buildRidgeVaneGrid();

  // Hinged oak door: width 20 centered on 0 -> shift by -10 cells so West hinge sits at local x = 0
  const doorNode = buildKineticChild('refuge_oak_door', gDoor, -10, 0, 0, doorWorldPos, lodLevel);
  // Porch lantern spans y = 2..12 (height 11 above minY = 2 -> top ring at +11)
  const lanternNode = buildKineticChild('refuge_moss_lantern', gLantern, 0, 11, 0, lanternWorldPos, lodLevel);
  // Ridge weathervane collar sits flush at y = 0
  const vaneNode = buildKineticChild('refuge_ridge_vane', gVane, 0, 0, 0, vaneWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(doorNode, lanternNode, vaneNode);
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,8.375,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":4.15,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
