/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_moss_stone_refuge_hut.js
 * Phase 4 Upgrade: `c11_trp_moss_stone_refuge_hut` (苔石避难小屋 / Shallow Stratum Moss Stone Refuge)
 *
 * Deepwell Floors 1-20 shallow-stratum limestone & oak safe-camp refuge hut:
 *  - Grounded thick mossy limestone plinth & front +Z rain-shelter timber porch (y = 0..6, 0.56m
 *    walkable) with stepped stone entry stairs, firewood rack, supply crates, and a glowing
 *    emerald-rune safe-zone boundary stone (`emissive_rune` 3x5x3).
 *  - Four complete mossy dressed-limestone & oak-timbered facades with 8 mullioned real-glass
 *    windows (glassPanes: 8), twin glowing amber wall sconces (`emissive_glow` 3x3x3), moss-draped
 *    bluestone slate pitched gable roof, and a North-West stone hearth with a true hollow vertical
 *    chimney flue & glowing fireplace firebox (`emissive_glow` 4x3x4).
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

export const entryId = 'c11_trp_moss_stone_refuge_hut';

const VS = 0.08;
const GRID_W = 152; // 12.16m
const GRID_H = 120; // 9.60m
const GRID_D = 144; // 11.52m

const EXT_X0 = 6;
const EXT_X1 = 146;
const EXT_Z0 = 8;
const EXT_Z1 = 136;

const BODY_X0 = 26;
const BODY_X1 = 126;
const BODY_Z0 = 24;
const BODY_Z1 = 94;
const MID_X = 76;
const MID_Z = 59;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable stone/oak refuge floor
const PLATE_Y = 56;
const RIDGE_Y = 86;

const DOOR_X0 = 68;
const DOOR_X1 = 84;
const DOOR_H = 30;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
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

// Strict waterLayout v2 for dry-cavity seepage spring trough & stone catch basin (ZERO baked water)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'moss_seepage_spring_trough',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(130), staticToZ(46)]),
        Object.freeze([staticToX(138), staticToZ(46)]),
        Object.freeze([staticToX(138), staticToZ(82)]),
        Object.freeze([staticToX(130), staticToZ(82)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.016,
    }),
    Object.freeze({
      id: 'porch_stone_catch_basin',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(14), staticToZ(98)]),
        Object.freeze([staticToX(20), staticToZ(98)]),
        Object.freeze([staticToX(20), staticToZ(104)]),
        Object.freeze([staticToX(14), staticToZ(104)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([]),
});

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
    pivot: Object.freeze([staticToX(MID_X), staticToY(46), staticToZ(BODY_Z1 + 16)]),
  }),
  Object.freeze({
    id: 'refuge_ridge_vane',
    node: 'refuge_ridge_vane',
    label: '屋脊铁艺风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.5,
    pivot: Object.freeze([staticToX(MID_X), staticToY(RIDGE_Y + 4), staticToZ(BODY_Z1 + 12)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'refuge_oak_door_socket',
      part: 'refuge_oak_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 14), z: staticToZ(BODY_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'refuge_hearth_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(46), y: staticToY(PLINTH_TOP + 1), z: staticToZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(40), y: staticToY(PLINTH_TOP + 6), z: staticToZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(50), y: staticToY(PLINTH_TOP + 1), z: staticToZ(48) }) }),
    }),
    Object.freeze({
      id: 'refuge_bunk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(96), y: staticToY(PLINTH_TOP + 1), z: staticToZ(52) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(106), y: staticToY(PLINTH_TOP + 6), z: staticToZ(46) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(92), y: staticToY(PLINTH_TOP + 1), z: staticToZ(56) }) }),
    }),
    Object.freeze({
      id: 'refuge_supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(46), y: staticToY(PLINTH_TOP + 1), z: staticToZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(38), y: staticToY(PLINTH_TOP + 8), z: staticToZ(104) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(50), y: staticToY(PLINTH_TOP + 1), z: staticToZ(118) }) }),
    }),
    Object.freeze({
      id: 'refuge_porch_lantern_socket',
      part: 'refuge_moss_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(40), z: staticToZ(BODY_Z1 + 16) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 22) }) }),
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
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 14), staticToZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'refuge_warm_hearth',
      kind: 'station',
      domain: 'camp_hearth',
      socket: 'refuge_hearth_socket',
      at: Object.freeze([staticToX(40), staticToY(PLINTH_TOP + 6), staticToZ(32)]),
    }),
    Object.freeze({
      id: 'refuge_rest_seat',
      kind: 'seat',
      socket: 'refuge_bunk_socket',
      at: Object.freeze([staticToX(106), staticToY(PLINTH_TOP + 6), staticToZ(46)]),
    }),
    Object.freeze({
      id: 'refuge_supply_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ration', 'herb', 'firewood', 'torch', 'tool']),
      socket: 'refuge_supply_crate_socket',
      at: Object.freeze([staticToX(38), staticToY(PLINTH_TOP + 8), staticToZ(104)]),
    }),
    Object.freeze({
      id: 'refuge_porch_light',
      kind: 'light',
      node: 'refuge_moss_lantern',
      socket: 'refuge_porch_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(40), staticToZ(BODY_Z1 + 16)]),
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
  totalHeightM: r3(104 * VS),
  roofStyle: 'moss_draped_bluestone_slate_gable_roof',
  massingTopology: 'mossy_limestone_refuge_hut_with_rain_shelter_porch',
  signatureFeature: 'moss_patched_limestone_walls_seepage_spring_trough_and_rune_boundary_stone',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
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
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 2), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'refuge_front_oak_door',
      facing: '+Z',
      widthMeters: r3((DOOR_X1 - DOOR_X0) * VS),
      heightMeters: r3(DOOR_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 16), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'refuge_hall_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 4), staticToZ(BODY_Z1 - 4)]),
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

function buildMossyPlinthAndPorch(g, isFar) {
  // Grounded mossy limestone apron defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 2, GRADE + 1, EXT_Z0 + 2, EXT_X1 - 2, GRADE + 2, EXT_Z1 - 2, 'ashlar', PAL.stoneMid);

  // Main raised limestone plinth & warm oak planked porch deck (y = 0..6, walkable 0.56m)
  fillBox(g, BODY_X0 - 14, GRADE, BODY_Z0 - 8, BODY_X1 + 16, PLINTH_TOP - 1, BODY_Z1 + 24, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0 - 4, PLINTH_TOP, BODY_Z0 - 2, BODY_X1 + 4, PLINTH_TOP, BODY_Z1 + 22, 'timber', PAL.plankDeck);
  if (!isFar) {
    // Mossy stone coping patches along foundation rim
    fillBox(g, BODY_X0 - 15, GRADE + 2, BODY_Z0 - 9, BODY_X0 - 13, GRADE + 4, BODY_Z1 + 24, 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X1 + 15, GRADE + 2, BODY_Z0 - 9, BODY_X1 + 17, GRADE + 4, BODY_Z1 + 24, 'ashlar', PAL.mossDark);
    for (let x = BODY_X0; x <= BODY_X1; x += 6) {
      fillBox(g, x, PLINTH_TOP, BODY_Z0 + 2, x, PLINTH_TOP, BODY_Z1 + 20, 'timber', PAL.oakDark);
    }
  }

  // Broad +Z stone entry steps (z = 118..130, 4 smooth steps y = 6..2)
  for (let s = 0; s < 4; s += 1) {
    const z0 = 118 + s * 3;
    const z1 = Math.min(EXT_Z1 - 2, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, DOOR_X0 - 8, GRADE + 1, z0, DOOR_X1 + 8, yTop, z1, 'ashlar', PAL.stoneLight);
  }

  // Front +Z rain-shelter timber porch posts & oak tie-beams (z = 114..116)
  for (const px of [BODY_X0, 56, 96, BODY_X1]) {
    fillBox(g, px - 1, PLINTH_TOP + 1, BODY_Z1 + 18, px + 1, PLATE_Y - 2, BODY_Z1 + 20, 'timber', PAL.oakDark);
    fillBox(g, px - 2, PLINTH_TOP + 1, BODY_Z1 + 17, px + 2, PLINTH_TOP + 5, BODY_Z1 + 21, 'ashlar', PAL.stoneLight);
  }
  fillBox(g, BODY_X0 - 2, PLATE_Y - 4, BODY_Z1 + 17, BODY_X1 + 2, PLATE_Y - 1, BODY_Z1 + 21, 'timber', PAL.oakDark);
  for (const bx of [BODY_X0, BODY_X1]) {
    fillBox(g, bx - 1, PLATE_Y - 4, BODY_Z1, bx + 1, PLATE_Y - 1, BODY_Z1 + 18, 'timber', PAL.oakDark);
  }
  // Porch timber balustrades & firewood/crate storage on West porch
  fillBox(g, BODY_X0 + 2, PLINTH_TOP + 9, BODY_Z1 + 18, 54, PLINTH_TOP + 10, BODY_Z1 + 20, 'timber', PAL.oakWarm);
  fillBox(g, 98, PLINTH_TOP + 9, BODY_Z1 + 18, BODY_X1 - 2, PLINTH_TOP + 10, BODY_Z1 + 20, 'timber', PAL.oakWarm);
  if (!isFar) {
    for (const sx of [34, 42, 50, 102, 110, 118]) {
      fillBox(g, sx, PLINTH_TOP + 1, BODY_Z1 + 19, sx, PLINTH_TOP + 9, BODY_Z1 + 19, 'timber', PAL.oakMid);
    }
    // Stacked expedition ration crate & dry firewood on West porch
    fillBox(g, 32, PLINTH_TOP + 1, 99, 44, PLINTH_TOP + 9, 109, 'timber', PAL.crateWood);
    fillBox(g, 32, PLINTH_TOP + 4, 99, 44, PLINTH_TOP + 5, 109, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, 106, PLINTH_TOP + 1, 99, 118, PLINTH_TOP + 7, 109, 'timber', PAL.oakMid);
  }
  // Central porch lantern beam (y = 46..48, z = 110)
  fillBox(g, 56, 46, BODY_Z1 + 15, 96, 48, BODY_Z1 + 17, 'timber', PAL.oakDark);

  // Safe-Zone Moss Rune Boundary Stone on South-East corner (x = 128..136, z = 106..114)
  fillBox(g, 128, GRADE + 1, 106, 136, 10, 114, 'ashlar', PAL.stoneDark);
  fillBox(g, 129, 11, 107, 135, 25, 113, 'ashlar', PAL.stoneLight);
  fillBox(g, 129, 25, 107, 135, 27, 113, 'ashlar', PAL.mossBright);
  // Glowing emerald safe-zone rune core inlaid on front/top of boundary stone (emissive_rune 3x6x3)
  fillBox(g, 131, 15, 111, 133, 21, 114, 'metal', PAL.mossRune, MAT_RUNE);
}

function buildMossStoneFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wallT = 5;

  // 1. Thick dressed-limestone refuge walls (y = 7..56)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Lower mossy stone dado & heavy oak eave beam wrapping all 4 facades
  fillBox(g, BODY_X0 - 1, y0, BODY_Z0 - 1, BODY_X1 + 1, y0 + 10, BODY_Z0, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 1, y0, BODY_Z1, BODY_X1 + 1, y0 + 10, BODY_Z1 + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 1, y0, BODY_Z0 - 1, BODY_X0, y0 + 10, BODY_Z1 + 1, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X1, y0, BODY_Z0 - 1, BODY_X1 + 1, y0 + 10, BODY_Z1 + 1, 'ashlar', PAL.stoneDark);

  fillBox(g, BODY_X0 - 2, PLATE_Y - 2, BODY_Z0 - 2, BODY_X1 + 2, PLATE_Y, BODY_Z0, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 2, PLATE_Y - 2, BODY_Z1, BODY_X1 + 2, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 2, PLATE_Y - 2, BODY_Z0 - 2, BODY_X0, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.oakDark);
  fillBox(g, BODY_X1, PLATE_Y - 2, BODY_Z0 - 2, BODY_X1 + 2, PLATE_Y, BODY_Z1 + 2, 'timber', PAL.oakDark);

  // Living deepwell moss patches clinging to the masonry joints
  if (!isFar) {
    for (const [mx, my, mz] of [
      [34, 14, BODY_Z1], [116, 16, BODY_Z1], [54, 46, BODY_Z0], [92, 18, BODY_Z0],
      [BODY_X0, 22, 60], [BODY_X0, 44, 34], [BODY_X1, 19, 60], [BODY_X1, 45, 84],
    ]) {
      fillBox(g, mx - 3, my, mz - 1, mx + 3, my + 4, mz + 1, 'ashlar', PAL.mossDark);
      fillBox(g, mx - 2, my + 2, mz - 1, mx + 2, my + 5, mz + 1, 'ashlar', PAL.mossBright);
    }
  }

  // Heavy oak & cut-stone corner quoins
  const corners = [
    [BODY_X0 - 2, BODY_Z0 - 2],
    [BODY_X1 - 2, BODY_Z0 - 2],
    [BODY_X0 - 2, BODY_Z1 - 2],
    [BODY_X1 - 2, BODY_Z1 - 2],
  ];
  for (const [cx, cz] of corners) {
    fillBox(g, cx, y0, cz, cx + 4, PLATE_Y, cz + 4, 'ashlar', PAL.stoneLight);
    if (!isFar) {
      for (let qy = y0 + 2; qy <= PLATE_Y - 6; qy += 8) {
        fillBox(g, cx - 1, qy, cz - 1, cx + 5, qy + 3, cz + 5, 'ashlar', PAL.mossDark);
      }
    }
  }

  // 2. Carve South (+Z) Refuge Doorway (clearBox! hinged oak door fits x = DOOR_X0..DOOR_X1)
  clearBox(g, DOOR_X0, y0, BODY_Z1 - wallT - 1, DOOR_X1, y0 + DOOR_H - 1, BODY_Z1 + 2);
  fillBox(g, DOOR_X0 - 2, y0, BODY_Z1 - wallT, DOOR_X0 - 1, y0 + DOOR_H + 1, BODY_Z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X1 + 1, y0, BODY_Z1 - wallT, DOOR_X1 + 2, y0 + DOOR_H + 1, BODY_Z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X0 - 3, y0 + DOOR_H, BODY_Z1 - wallT, DOOR_X1 + 3, y0 + DOOR_H + 2, BODY_Z1 + 2, 'timber', PAL.oakDark);

  // Twin glowing amber camp wall-sconces flanking doorway (emissive_glow 3x3x3)
  for (const lx of [DOOR_X0 - 6, DOOR_X1 + 6]) {
    fillBox(g, lx - 1, 31, BODY_Z1, lx + 1, 33, BODY_Z1 + 4, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 29, BODY_Z1 + 2, lx + 2, 30, BODY_Z1 + 6, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 1, 26, BODY_Z1 + 3, lx + 1, 28, BODY_Z1 + 5, 'metal', PAL.lampAmber, MAT_GLOW);
    fillBox(g, lx - 2, 25, BODY_Z1 + 2, lx + 2, 25, BODY_Z1 + 6, 'metal', PAL.brassTrim, MAT_METAL);
  }

  // 3. Carve 8 mullioned real-glass windows (2 per facade)
  const carveWinZ = (cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 1;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - 6, 25, zMin, cx + 6, 40, zMax);
    fillBox(g, cx - 7, 24, zMin, cx + 7, 25, zMax, 'ashlar', PAL.stoneLight);
    fillBox(g, cx - 7, 40, zMin, cx + 7, 42, zMax, 'timber', PAL.oakDark);
    fillBox(g, cx - 7, 25, wallZ - 1, cx - 6, 40, wallZ + outDir, 'timber', PAL.oakDark);
    fillBox(g, cx + 6, 25, wallZ - 1, cx + 7, 40, wallZ + outDir, 'timber', PAL.oakDark);
    if (!isFar) {
      fillBox(g, cx, 25, wallZ, cx, 40, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 6, 32, wallZ, cx + 6, 32, wallZ, 'metal', PAL.ironDark, MAT_METAL);
    }
  };
  const carveWinX = (cz, wallX, outDir) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 1;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, 25, cz - 6, xMax, 40, cz + 6);
    fillBox(g, xMin, 24, cz - 7, xMax, 25, cz + 7, 'ashlar', PAL.stoneLight);
    fillBox(g, xMin, 40, cz - 7, xMax, 42, cz + 7, 'timber', PAL.oakDark);
    fillBox(g, wallX - 1, 25, cz - 7, wallX + outDir, 40, cz - 6, 'timber', PAL.oakDark);
    fillBox(g, wallX - 1, 25, cz + 6, wallX + outDir, 40, cz + 7, 'timber', PAL.oakDark);
    if (!isFar) {
      fillBox(g, wallX, 25, cz, wallX, 40, cz, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wallX, 32, cz - 6, wallX, 32, cz + 6, 'metal', PAL.ironDark, MAT_METAL);
    }
  };

  carveWinZ(45, BODY_Z1, 1);
  carveWinZ(107, BODY_Z1, 1);
  carveWinZ(62, BODY_Z0, -1);
  carveWinZ(104, BODY_Z0, -1);
  carveWinX(46, BODY_X0, -1);
  carveWinX(74, BODY_X0, -1);
  carveWinX(44, BODY_X1, 1);
  carveWinX(76, BODY_X1, 1);

  // Twin vertical iron signal-flag poles anchored solidly to front porch corner posts
  fillBox(g, BODY_X0 - 1, PLATE_Y - 1, BODY_Z1 + 19, BODY_X0, PLATE_Y + 18, BODY_Z1 + 20, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, PLATE_Y - 1, BODY_Z1 + 19, BODY_X1 + 1, PLATE_Y + 18, BODY_Z1 + 20, 'metal', PAL.ironDark, MAT_METAL);
}

function buildMossSlateRoofAndHollowChimney(g, isFar) {
  // Steep North-South pitched bluestone slate gable roof extending over +Z porch (z = 18..118)
  const roofZ0 = BODY_Z0 - 6; // 18
  const roofZ1 = BODY_Z1 + 24; // 118
  const eaveX0 = BODY_X0 - 6; // 20
  const eaveX1 = BODY_X1 + 6; // 132
  const halfSpan = (eaveX1 - eaveX0) * 0.5; // 56

  for (let dx = 0; dx <= 56; dx += 1) {
    const yRoof = 54 + Math.round((dx / halfSpan) * 32);
    const xW = eaveX0 + dx;
    const xE = eaveX1 - dx;
    const slateHex = Math.floor(dx / 4) % 2 === 0 ? PAL.slateDark : PAL.slateMid;
    fillBox(g, xW, yRoof, roofZ0, xW, yRoof + 2, roofZ1, 'ashlar', slateHex);
    fillBox(g, xE, yRoof, roofZ0, xE, yRoof + 2, roofZ1, 'ashlar', slateHex);
    // Living moss tufts clinging near lower eaves & upper slope
    if (!isFar && (dx === 6 || dx === 20 || dx === 40)) {
      fillBox(g, xW, yRoof + 2, roofZ0 + 10, xW + 2, yRoof + 3, roofZ0 + 38, 'ashlar', PAL.mossBright);
      fillBox(g, xE - 2, yRoof + 2, roofZ1 - 44, xE, yRoof + 3, roofZ1 - 14, 'ashlar', PAL.mossDark);
    }
    if (xW >= BODY_X0 && xW <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xW, PLATE_Y + 1, BODY_Z0, xW, yRoof, BODY_Z0 + 3, 'ashlar', PAL.stoneMid);
      fillBox(g, xW, PLATE_Y + 1, BODY_Z1 - 3, xW, yRoof, BODY_Z1, 'timber', PAL.oakMid);
    }
    if (xE >= BODY_X0 && xE <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xE, PLATE_Y + 1, BODY_Z0, xE, yRoof, BODY_Z0 + 3, 'ashlar', PAL.stoneMid);
      fillBox(g, xE, PLATE_Y + 1, BODY_Z1 - 3, xE, yRoof, BODY_Z1, 'timber', PAL.oakMid);
    }
  }

  // Heavy oak & moss-capped ridge beam (y = 85..88) + weathervane mounting pedestal
  fillBox(g, MID_X - 2, RIDGE_Y, roofZ0 - 2, MID_X + 2, RIDGE_Y + 2, roofZ1 + 2, 'timber', PAL.oakDark);
  fillBox(g, MID_X - 1, RIDGE_Y + 3, roofZ0 + 2, MID_X + 1, RIDGE_Y + 3, roofZ1 - 2, 'ashlar', PAL.mossDark);
  fillBox(g, MID_X - 2, RIDGE_Y + 2, BODY_Z1 + 10, MID_X + 2, RIDGE_Y + 4, BODY_Z1 + 14, 'metal', PAL.ironDark, MAT_METAL);

  // North-West Mossy Stone Fireplace & Tall True Hollow Chimney Stack (x = 34..46, z = 18..30, y = 0..104)
  fillBox(g, 34, GRADE, 18, 46, 102, 30, 'ashlar', PAL.stoneMid);
  fillBox(g, 33, 99, 17, 47, 103, 31, 'ashlar', PAL.stoneLight);
  if (!isFar) {
    fillBox(g, 34, 72, 17, 46, 80, 19, 'ashlar', PAL.mossDark);
    fillBox(g, 33, 98, 17, 47, 99, 31, 'ashlar', PAL.mossBright);
  }
  // Interior stone hearth surround & glowing fireplace firebox (emissive_glow 4x3x4)
  fillBox(g, 33, PLINTH_TOP + 1, 28, 47, 22, 36, 'ashlar', PAL.stoneDark);
  clearBox(g, 36, PLINTH_TOP + 2, 24, 44, 17, 37);
  fillBox(g, 38, PLINTH_TOP + 1, 27, 42, PLINTH_TOP + 4, 31, 'metal', PAL.hearthEmber, MAT_GLOW);
  // True hollow vertical chimney flue from hearth hood up through roof to chimney crown
  clearBox(g, 38, 16, 22, 42, 105, 26);
}

function buildWaterTroughsAndInterior(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. East Exterior Dry-Cavity Mossy Seepage Spring Trough (x = 128..140, z = 44..84, y = 7..15)
  fillBox(g, 128, y0, 44, 140, 15, 84, 'ashlar', PAL.stoneLight);
  fillBox(g, 128, 14, 44, 140, 15, 84, 'ashlar', PAL.mossBright);
  // Carved dry interior cavity (waterLayout v2 fills this; ZERO baked voxel water)
  clearBox(g, 130, 9, 46, 138, 16, 82);
  fillBox(g, 130, 7, 46, 138, 8, 82, 'ashlar', PAL.stoneDark);
  // Carved stone spring spout bridging East wall to trough
  fillBox(g, BODY_X1, 17, 62, 131, 20, 66, 'ashlar', PAL.stoneLight);

  // 2. West Flank Dry-Cavity Carved Stone Catch Basin (x = 12..22, z = 96..106, y = 7..15)
  fillBox(g, 12, y0, 96, 22, 15, 106, 'ashlar', PAL.stoneMid);
  fillBox(g, 12, 14, 96, 22, 15, 106, 'ashlar', PAL.mossDark);
  clearBox(g, 14, 9, 98, 20, 16, 104);
  fillBox(g, 14, 7, 98, 20, 8, 104, 'ashlar', PAL.stoneDark);

  if (isFar) return;

  // 3. Central Oak Expedition Map & Ration Table with Warm Camp Lantern (x = 68..84, z = 52..64)
  fillBox(g, 68, y0, 53, 71, y0 + 8, 63, 'timber', PAL.oakDark);
  fillBox(g, 81, y0, 53, 84, y0 + 8, 63, 'timber', PAL.oakDark);
  fillBox(g, 66, y0 + 9, 51, 86, y0 + 10, 65, 'timber', PAL.oakWarm);
  fillBox(g, 74, y0 + 11, 56, 78, y0 + 12, 60, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 75, y0 + 13, 57, 77, y0 + 15, 59, 'metal', PAL.lampAmber, MAT_GLOW);

  // 4. North-East Expedition Wooden Bunk with Olive Wool Blanket (x = 98..118, z = 42..58)
  fillBox(g, 98, y0, 42, 118, y0 + 5, 58, 'timber', PAL.oakDark);
  fillBox(g, 99, y0 + 6, 43, 117, y0 + 7, 57, 'plaster', PAL.bedLinen);
  fillBox(g, 99, y0 + 7, 48, 117, y0 + 8, 57, 'plaster', PAL.bedBlanket);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildOakDoorGrid() {
  // Heavy iron-strapped oak refuge door (16 wide x DOOR_H tall x 4 deep), hinge at x = 0
  const g = new VoxelCraftGrid(16, DOOR_H, 4, { voxelSizeMeters: VS });
  fillBox(g, 0, 0, 1, 15, DOOR_H - 1, 2, 'timber', PAL.oakMid);
  fillBox(g, 0, 0, 1, 15, 1, 2, 'timber', PAL.oakDark);
  fillBox(g, 0, DOOR_H - 2, 1, 15, DOOR_H - 1, 2, 'timber', PAL.oakDark);
  // Forged iron hinge straps & peep-grate
  fillBox(g, 0, 6, 0, 14, 7, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 0, 22, 0, 14, 23, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 6, 15, 0, 9, 19, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 12, 11, 0, 14, 13, 3, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

function buildMossLanternGrid() {
  // Forged-iron porch camp lantern with warm amber emissive_glow core hanging from top ring (4, 9, 4)
  const g = new VoxelCraftGrid(9, 11, 9, { voxelSizeMeters: VS });
  fillBox(g, 4, 8, 4, 4, 9, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 2, 7, 2, 6, 7, 6, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 3, 3, 5, 6, 5, 'metal', PAL.lampAmber, MAT_GLOW);
  for (const lx of [2, 6]) {
    for (const lz of [2, 6]) {
      fillBox(g, lx, 3, lz, lx, 6, lz, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  fillBox(g, 2, 2, 2, 6, 2, 6, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

function buildRidgeVaneGrid() {
  // Forged-iron & brass arrow weathervane seated atop ridge pedestal (bottom pivot at y = 0)
  const g = new VoxelCraftGrid(15, 11, 5, { voxelSizeMeters: VS });
  fillBox(g, 7, 0, 2, 7, 9, 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 6, 0, 1, 8, 1, 3, 'metal', PAL.brassTrim, MAT_METAL);
  // Horizontal arrow bar & ochre-brass tail fin
  fillBox(g, 1, 6, 2, 13, 7, 2, 'metal', PAL.brassTrim, MAT_METAL);
  fillBox(g, 1, 4, 2, 4, 9, 2, 'metal', PAL.signalOchre, MAT_METAL);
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

  buildMossyPlinthAndPorch(g, isFar);
  buildMossStoneFacades(g, isFar);
  buildMossSlateRoofAndHollowChimney(g, isFar);
  buildWaterTroughsAndInterior(g, isFar);

  const map = computeTightMapper(g);

  // 8 Glazed Panes aligned directly to the 8 carved window openings
  const glassPanes = [
    {
      id: 'south_window_west',
      position: [map.toX(45), map.toY(32.5), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'south_window_east',
      position: [map.toX(107), map.toY(32.5), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(62), map.toY(32.5), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xd4ece4,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(104), map.toY(32.5), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xd4ece4,
      opacity: 0.4,
    },
    {
      id: 'west_window_north',
      position: [map.toX(BODY_X0 + 1.5), map.toY(32.5), map.toZ(46)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xd8f0e4,
      opacity: 0.4,
    },
    {
      id: 'west_window_south',
      position: [map.toX(BODY_X0 + 1.5), map.toY(32.5), map.toZ(74)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xd8f0e4,
      opacity: 0.4,
    },
    {
      id: 'east_window_north',
      position: [map.toX(BODY_X1 - 1.5), map.toY(32.5), map.toZ(44)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
    {
      id: 'east_window_south',
      position: [map.toX(BODY_X1 - 1.5), map.toY(32.5), map.toZ(76)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xffe4b8,
      opacity: 0.42,
    },
  ];

  // 4 Oilcloth Damp-Proof Curtains & Expedition Signal Flags (2-element positive size, valid pin)
  const clothParts = [
    {
      id: 'porch_oilcloth_west',
      position: [map.toX(41), map.toY(51), map.toZ(BODY_Z1 + 19)],
      rotation: [0, 0, 0],
      size: [r3(22 * VS), r3(18 * VS)],
      tint: PAL.oilclothOlive,
      pin: 'top',
    },
    {
      id: 'porch_oilcloth_east',
      position: [map.toX(111), map.toY(51), map.toZ(BODY_Z1 + 19)],
      rotation: [0, 0, 0],
      size: [r3(22 * VS), r3(18 * VS)],
      tint: PAL.oilclothOlive,
      pin: 'top',
    },
    {
      id: 'expedition_signal_flag_west',
      position: [map.toX(BODY_X0 - 1), map.toY(PLATE_Y + 13), map.toZ(BODY_Z1 + 23.5)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(8 * VS), r3(5 * VS)],
      tint: PAL.signalOchre,
      pin: 'left',
    },
    {
      id: 'expedition_signal_flag_east',
      position: [map.toX(BODY_X1 + 1), map.toY(PLATE_Y + 13), map.toZ(BODY_Z1 + 23.5)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(8 * VS), r3(5 * VS)],
      tint: PAL.signalRust,
      pin: 'left',
    },
  ];

  const doorWorldPos = [map.toX(DOOR_X0 + 0.5), map.toY(PLINTH_TOP + 1), map.toZ(BODY_Z1 - 1)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(46), map.toZ(BODY_Z1 + 16)];
  const vaneWorldPos = [map.toX(MID_X), map.toY(RIDGE_Y + 4), map.toZ(BODY_Z1 + 12)];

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
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gDoor = buildOakDoorGrid();
  const gLantern = buildMossLanternGrid();
  const gVane = buildRidgeVaneGrid();

  // Hinged oak door: width 16 centered on 0 -> shift by -8 cells so West hinge sits at local x = 0
  const doorNode = buildKineticChild('refuge_oak_door', gDoor, -8, 0, 0, doorWorldPos, lodLevel);
  // Porch lantern spans y = 2..9 (height 8 above minY = 2 -> top ring at +8)
  const lanternNode = buildKineticChild('refuge_moss_lantern', gLantern, 0, 8, 0, lanternWorldPos, lodLevel);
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
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
