/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_geode_ward_timber_cabin.js
 * Phase 4 Upgrade: `c11_trp_geode_ward_timber_cabin` (晶洞结界木屋 / Crystal Geode Ward Timber Cabin)
 *
 * Deepwell Floors 71-100 expedition safe-camp timber shelter:
 *  - Grounded amethyst-veined basalt plinth & broad +Z cedar veranda deck (y = 0..6, 0.56m walkable)
 *    with stepped cedar entry stairs, porch supply crates, and twin glowing amber camp sconces.
 *  - Four corner amethyst ward rune pillars banded with bronze grounding rings and glowing
 *    `emissive_rune` crystal clusters (>= 2x3x2), linked to the cabin eaves.
 *  - Four complete interlocking cedar-log & basalt-wainscot facades with 8 mullioned glazed
 *    windows (glassPanes: 8), steep anti-rubble cedar shingle roof capped by a riveted copper
 *    grounding ridge spine, and a North-West basalt hearth with a true hollow vertical chimney flue
 *    and glowing firebox (`emissive_glow` 4x3x4).
 *  - Dry-cavity carved geode-stone condensation trough on the East terrace & interior copper-hooped
 *    purified water cask driven strictly by `waterLayout` v2 (ZERO baked voxel water).
 *  - Walkable interior shelter hall with stone hearth, expedition bunk, cedar ward table, 4 deep-plum
 *    ward banners & dust curtains (clothParts: 4), and 3 separable pivot-centered kinetic submeshes:
 *    hinged cedar cabin door (`actuator`+`rotate`), rotating rooftop amethyst resonance prism (`rotate`),
 *    and wind-swaying brass porch camp lantern (`oscillate`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_geode_ward_timber_cabin';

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
const PLINTH_TOP = 6; // 0.56m walkable cedar deck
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

// Strict waterLayout v2 for dry-cavity geode condensation trough & interior water cask (ZERO baked water)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'geode_condensation_basin',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(130), staticToZ(52)]),
        Object.freeze([staticToX(138), staticToZ(52)]),
        Object.freeze([staticToX(138), staticToZ(80)]),
        Object.freeze([staticToX(130), staticToZ(80)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.016,
    }),
    Object.freeze({
      id: 'cabin_purified_cask',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(111), staticToZ(31)]),
        Object.freeze([staticToX(117), staticToZ(31)]),
        Object.freeze([staticToX(117), staticToZ(37)]),
        Object.freeze([staticToX(111), staticToZ(37)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(14.5),
      rimY: staticToY(16),
      waveM: 0.012,
    }),
  ]),
  flows: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'geode_cabin_door',
    node: 'geode_cabin_door',
    label: '铜箍雪松结界正门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    angleRad: 1.48,
    speed: 1.3,
    pivot: Object.freeze([staticToX(DOOR_X0 + 0.5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z1 - 1)]),
  }),
  Object.freeze({
    id: 'geode_ward_prism_rotor',
    node: 'geode_ward_prism_rotor',
    label: '屋脊紫晶共振棱镜',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.75,
    pivot: Object.freeze([staticToX(MID_X), staticToY(RIDGE_Y + 9), staticToZ(BODY_Z1 + 10)]),
  }),
  Object.freeze({
    id: 'geode_porch_lantern',
    node: 'geode_porch_lantern',
    label: '木廊暖光远征营灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.0,
    pivot: Object.freeze([staticToX(MID_X), staticToY(46), staticToZ(BODY_Z1 + 16)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'geode_cabin_door_socket',
      part: 'geode_cabin_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 14), z: staticToZ(BODY_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'ward_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 10), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 16) }) }),
    }),
    Object.freeze({
      id: 'expedition_bunk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(96), y: staticToY(PLINTH_TOP + 1), z: staticToZ(52) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(104), y: staticToY(PLINTH_TOP + 6), z: staticToZ(44) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(92), y: staticToY(PLINTH_TOP + 1), z: staticToZ(56) }) }),
    }),
    Object.freeze({
      id: 'porch_supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(38), y: staticToY(PLINTH_TOP + 8), z: staticToZ(104) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 1), z: staticToZ(118) }) }),
    }),
    Object.freeze({
      id: 'porch_lantern_socket',
      part: 'geode_porch_lantern',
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
      id: 'geode_cabin_entry',
      kind: 'station',
      domain: 'safe_camp_entry',
      node: 'geode_cabin_door',
      socket: 'geode_cabin_door_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 14), staticToZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'geode_ward_table_station',
      kind: 'station',
      domain: 'ward_tuning',
      socket: 'ward_table_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 10), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'expedition_rest_seat',
      kind: 'seat',
      socket: 'expedition_bunk_socket',
      at: Object.freeze([staticToX(104), staticToY(PLINTH_TOP + 6), staticToZ(44)]),
    }),
    Object.freeze({
      id: 'porch_supply_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['crystal', 'ration', 'gear', 'herb', 'tool']),
      socket: 'porch_supply_crate_socket',
      at: Object.freeze([staticToX(38), staticToY(PLINTH_TOP + 8), staticToZ(104)]),
    }),
    Object.freeze({
      id: 'geode_porch_light',
      kind: 'light',
      node: 'geode_porch_lantern',
      socket: 'porch_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(40), staticToZ(BODY_Z1 + 16)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晶洞结界木屋',
  nameZh: '晶洞结界木屋',
  nameEn: 'Crystal Geode Ward Timber Cabin',
  lore: '镶有紫晶碎石护墙与四角护界符文柱的厚雪松远征宿屋，铜皮屋脊与紫晶共振棱镜导走晶洞静电，前廊木台陈列补给木箱与暖光营灯，东侧连干腔晶洞冷凝石槽，室内设贯通烟道石壁炉与整备床铺。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_clockwork_relic_expedition',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(104 * VS),
  roofStyle: 'anti_rubble_cedar_shingle_gable_with_copper_grounding_ridge',
  massingTopology: 'geode_warded_cedar_timber_cabin_with_front_gallery',
  signatureFeature: 'four_corner_amethyst_ward_pillars_copper_ridge_and_condensation_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
  tags: Object.freeze(['deepwell_safe_camp', 'crystal_geode', 'warded_cabin', 'copper_grounding']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'geode_ward_shelter_hall',
      name: '晶洞结界宿营主厅',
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
      id: 'geode_cabin_front_door',
      facing: '+Z',
      widthMeters: r3((DOOR_X1 - DOOR_X0) * VS),
      heightMeters: r3(DOOR_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 16), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'geode_cabin_deck_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 4), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
});

// =========================================================================
// Palette (Geode Basalt, Glowing Amethyst, Warm Cedar Timber, Dark Shingles,
// Copper/Bronze Grounding, Plum Ward Cloth, Warm Amber Hearth Glow)
// =========================================================================
const PAL = Object.freeze({
  geodeDark: 0x3b3545,
  geodeMid: 0x564e63,
  geodeLight: 0x736982,
  amethystDeep: 0x62348a,
  amethystBright: 0x9b5de5,
  amethystRune: 0xd48cff,
  cedarDark: 0x452b1b,
  cedarMid: 0x664129,
  cedarWarm: 0x875838,
  plankDeck: 0x7a5233,
  shingleDark: 0x33241d,
  shingleMid: 0x4d372c,
  bronzeDark: 0x5c4626,
  bronzeBright: 0xb88b42,
  copperRidge: 0xa65b32,
  ironDark: 0x2b2d34,
  plumBanner: 0x6b2f82,
  curtainDeep: 0x44245e,
  bedLinen: 0xc9bfd4,
  crateWood: 0x946b42,
  lampAmber: 0xffc864,
  hearthEmber: 0xff7326,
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

function buildGeodePlinthAndVeranda(g, isFar) {
  // Grounded amethyst-veined geode basalt pad defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.geodeDark);
  fillBox(g, EXT_X0 + 2, GRADE + 1, EXT_Z0 + 2, EXT_X1 - 2, GRADE + 2, EXT_Z1 - 2, 'ashlar', PAL.geodeMid);

  // Main raised geode-basalt foundation & cedar plank veranda deck (y = 0..6, walkable 0.56m)
  fillBox(g, BODY_X0 - 12, GRADE, BODY_Z0 - 8, BODY_X1 + 16, PLINTH_TOP - 1, BODY_Z1 + 24, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X0 - 4, PLINTH_TOP, BODY_Z0 - 2, BODY_X1 + 4, PLINTH_TOP, BODY_Z1 + 22, 'timber', PAL.plankDeck);
  if (!isFar) {
    for (let x = BODY_X0; x <= BODY_X1; x += 6) {
      fillBox(g, x, PLINTH_TOP, BODY_Z0 + 2, x, PLINTH_TOP, BODY_Z1 + 20, 'timber', PAL.cedarDark);
    }
  }

  // Broad +Z cedar entry steps (z = 118..130, 4 smooth steps y = 6..2)
  for (let s = 0; s < 4; s += 1) {
    const z0 = 118 + s * 3;
    const z1 = Math.min(EXT_Z1 - 2, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, DOOR_X0 - 8, GRADE + 1, z0, DOOR_X1 + 8, yTop, z1, 'timber', PAL.cedarWarm);
  }

  // Front +Z porch timber railing & heavy veranda posts (z = 114..116)
  for (const px of [BODY_X0, 56, 96, BODY_X1]) {
    fillBox(g, px - 1, PLINTH_TOP + 1, BODY_Z1 + 18, px + 1, PLATE_Y - 2, BODY_Z1 + 20, 'timber', PAL.cedarDark);
    fillBox(g, px - 2, PLINTH_TOP + 1, BODY_Z1 + 17, px + 2, PLINTH_TOP + 5, BODY_Z1 + 21, 'ashlar', PAL.geodeLight);
  }
  // Porch eave beam connecting front posts cleanly to main roof overhang
  fillBox(g, BODY_X0 - 2, PLATE_Y - 4, BODY_Z1 + 17, BODY_X1 + 2, PLATE_Y - 1, BODY_Z1 + 21, 'timber', PAL.cedarDark);
  // Porch side beams connecting front posts back to main South facade
  for (const bx of [BODY_X0, BODY_X1]) {
    fillBox(g, bx - 1, PLATE_Y - 4, BODY_Z1, bx + 1, PLATE_Y - 1, BODY_Z1 + 18, 'timber', PAL.cedarDark);
  }
  // Porch timber balustrades flanking the entry opening
  fillBox(g, BODY_X0 + 2, PLINTH_TOP + 9, BODY_Z1 + 18, 54, PLINTH_TOP + 10, BODY_Z1 + 20, 'timber', PAL.cedarWarm);
  fillBox(g, 98, PLINTH_TOP + 9, BODY_Z1 + 18, BODY_X1 - 2, PLINTH_TOP + 10, BODY_Z1 + 20, 'timber', PAL.cedarWarm);
  if (!isFar) {
    for (const sx of [34, 42, 50, 102, 110, 118]) {
      fillBox(g, sx, PLINTH_TOP + 1, BODY_Z1 + 19, sx, PLINTH_TOP + 9, BODY_Z1 + 19, 'timber', PAL.cedarMid);
    }
    // Front porch expedition supply crates on West gallery
    fillBox(g, 32, PLINTH_TOP + 1, 99, 44, PLINTH_TOP + 9, 109, 'timber', PAL.crateWood);
    fillBox(g, 32, PLINTH_TOP + 4, 99, 44, PLINTH_TOP + 5, 109, 'metal', PAL.bronzeDark, MAT_METAL);
    fillBox(g, 35, PLINTH_TOP + 10, 101, 41, PLINTH_TOP + 14, 107, 'timber', PAL.cedarWarm);
  }
  // Lantern support tie-beam centered under front veranda overhang (z = 110, y = 46..48)
  fillBox(g, 56, 46, BODY_Z1 + 15, 96, 48, BODY_Z1 + 17, 'timber', PAL.cedarDark);
}

function buildFourCornerWardPillars(g, isFar) {
  // Four corner amethyst ward rune pillars grounded on the stone apron
  const pillars = [
    [16, 18],
    [136, 18],
    [16, 120],
    [136, 120],
  ];
  for (const [px, pz] of pillars) {
    fillBox(g, px - 3, GRADE + 1, pz - 3, px + 3, 12, pz + 3, 'ashlar', PAL.geodeDark);
    fillBox(g, px - 2, 13, pz - 2, px + 2, 26, pz + 2, 'ashlar', PAL.geodeLight);
    // Bronze grounding rings around ward pillar
    fillBox(g, px - 3, 16, pz - 3, px + 3, 17, pz + 3, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, px - 3, 25, pz - 3, px + 3, 26, pz + 3, 'metal', PAL.bronzeBright, MAT_METAL);
    // Glowing Amethyst Ward Crystal Cluster atop pillar (emissive_rune 3x6x3 core + flanking shards)
    fillBox(g, px - 1, 27, pz - 1, px + 1, 34, pz + 1, 'metal', PAL.amethystRune, MAT_RUNE);
    if (!isFar) {
      fillBox(g, px - 2, 27, pz, px - 2, 31, pz, 'plaster', PAL.amethystBright);
      fillBox(g, px + 2, 27, pz, px + 2, 30, pz, 'plaster', PAL.amethystDeep);
      fillBox(g, px, 27, pz - 2, px, 30, pz - 2, 'plaster', PAL.amethystBright);
      fillBox(g, px, 27, pz + 2, px, 31, pz + 2, 'plaster', PAL.amethystDeep);
    }
  }
}

function buildCedarCabinFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wainscotTop = y0 + 13; // y = 20
  const wallT = 4;

  // 1. Amethyst-veined basalt lower wainscot (y = 7..20)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, wainscotTop, BODY_Z0 + wallT - 1, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, wainscotTop, BODY_Z1, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, wainscotTop, BODY_Z1, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, wainscotTop, BODY_Z1, 'ashlar', PAL.geodeMid);

  // Embedded amethyst geode accent bands in basalt wainscot
  if (!isFar) {
    for (const ax of [36, 56, 96, 116]) {
      fillBox(g, ax - 2, y0 + 4, BODY_Z1, ax + 2, y0 + 8, BODY_Z1 + 1, 'plaster', PAL.amethystDeep);
      fillBox(g, ax - 1, y0 + 5, BODY_Z1 + 1, ax + 1, y0 + 7, BODY_Z1 + 1, 'plaster', PAL.amethystBright);
      fillBox(g, ax - 2, y0 + 4, BODY_Z0 - 1, ax + 2, y0 + 8, BODY_Z0, 'plaster', PAL.amethystDeep);
    }
  }

  // 2. Heavy interlocking cedar log walls (y = 21..56)
  for (let y = wainscotTop + 1; y <= PLATE_Y; y += 1) {
    const hex = Math.floor((y - wainscotTop) / 3) % 2 === 0 ? PAL.cedarMid : PAL.cedarWarm;
    fillBox(g, BODY_X0, y, BODY_Z0, BODY_X1, y, BODY_Z0 + wallT - 1, 'timber', hex);
    fillBox(g, BODY_X0, y, BODY_Z1 - wallT + 1, BODY_X1, y, BODY_Z1, 'timber', hex);
    fillBox(g, BODY_X0, y, BODY_Z0, BODY_X0 + wallT - 1, y, BODY_Z1, 'timber', hex);
    fillBox(g, BODY_X1 - wallT + 1, y, BODY_Z0, BODY_X1, y, BODY_Z1, 'timber', hex);
  }

  // Protruding notched cedar log corners & bronze corner reinforcement straps
  const corners = [
    [BODY_X0 - 2, BODY_Z0 - 2],
    [BODY_X1 - 2, BODY_Z0 - 2],
    [BODY_X0 - 2, BODY_Z1 - 2],
    [BODY_X1 - 2, BODY_Z1 - 2],
  ];
  for (const [cx, cz] of corners) {
    fillBox(g, cx, y0, cz, cx + 4, PLATE_Y + 1, cz + 4, 'timber', PAL.cedarDark);
    if (!isFar) {
      for (const sy of [22, 36, 50]) {
        fillBox(g, cx - 1, sy, cz - 1, cx + 5, sy + 1, cz + 5, 'metal', PAL.bronzeBright, MAT_METAL);
      }
    }
  }

  // 3. Carve South (+Z) Cabin Doorway (clearBox! hinged kinetic door fits x = DOOR_X0..DOOR_X1)
  clearBox(g, DOOR_X0, y0, BODY_Z1 - wallT - 1, DOOR_X1, y0 + DOOR_H - 1, BODY_Z1 + 2);
  fillBox(g, DOOR_X0 - 2, y0, BODY_Z1 - wallT, DOOR_X0 - 1, y0 + DOOR_H + 1, BODY_Z1 + 1, 'timber', PAL.cedarDark);
  fillBox(g, DOOR_X1 + 1, y0, BODY_Z1 - wallT, DOOR_X1 + 2, y0 + DOOR_H + 1, BODY_Z1 + 1, 'timber', PAL.cedarDark);
  fillBox(g, DOOR_X0 - 3, y0 + DOOR_H, BODY_Z1 - wallT, DOOR_X1 + 3, y0 + DOOR_H + 2, BODY_Z1 + 2, 'metal', PAL.bronzeBright, MAT_METAL);

  // Twin glowing amber camp wall-lanterns flanking front doorway (emissive_glow 3x3x3)
  for (const lx of [DOOR_X0 - 6, DOOR_X1 + 6]) {
    fillBox(g, lx - 1, 31, BODY_Z1, lx + 1, 33, BODY_Z1 + 4, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 29, BODY_Z1 + 2, lx + 2, 30, BODY_Z1 + 6, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, lx - 1, 26, BODY_Z1 + 3, lx + 1, 28, BODY_Z1 + 5, 'metal', PAL.lampAmber, MAT_GLOW);
    fillBox(g, lx - 2, 25, BODY_Z1 + 2, lx + 2, 25, BODY_Z1 + 6, 'metal', PAL.bronzeDark, MAT_METAL);
  }

  // 4. Carve 8 mullioned real-glass windows (2 per facade)
  const carveWinZ = (cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 1;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - 6, 25, zMin, cx + 6, 40, zMax);
    fillBox(g, cx - 7, 24, zMin, cx + 7, 25, zMax, 'timber', PAL.cedarDark);
    fillBox(g, cx - 7, 40, zMin, cx + 7, 42, zMax, 'timber', PAL.cedarDark);
    fillBox(g, cx - 7, 25, wallZ - 1, cx - 6, 40, wallZ + outDir, 'timber', PAL.cedarDark);
    fillBox(g, cx + 6, 25, wallZ - 1, cx + 7, 40, wallZ + outDir, 'timber', PAL.cedarDark);
    if (!isFar) {
      fillBox(g, cx, 25, wallZ, cx, 40, wallZ, 'metal', PAL.bronzeDark, MAT_METAL);
      fillBox(g, cx - 6, 32, wallZ, cx + 6, 32, wallZ, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  };
  const carveWinX = (cz, wallX, outDir) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 1;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, 25, cz - 6, xMax, 40, cz + 6);
    fillBox(g, xMin, 24, cz - 7, xMax, 25, cz + 7, 'timber', PAL.cedarDark);
    fillBox(g, xMin, 40, cz - 7, xMax, 42, cz + 7, 'timber', PAL.cedarDark);
    fillBox(g, wallX - 1, 25, cz - 7, wallX + outDir, 40, cz - 6, 'timber', PAL.cedarDark);
    fillBox(g, wallX - 1, 25, cz + 6, wallX + outDir, 40, cz + 7, 'timber', PAL.cedarDark);
    if (!isFar) {
      fillBox(g, wallX, 25, cz, wallX, 40, cz, 'metal', PAL.bronzeDark, MAT_METAL);
      fillBox(g, wallX, 32, cz - 6, wallX, 32, cz + 6, 'metal', PAL.bronzeDark, MAT_METAL);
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

  // Exterior banner brackets on West & East walls (supporting clothParts #3 & #4)
  fillBox(g, BODY_X0 - 4, 44, 54, BODY_X0, 45, 66, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, BODY_X1, 44, 54, BODY_X1 + 4, 45, 66, 'metal', PAL.bronzeBright, MAT_METAL);
}

function buildCopperRidgeRoofAndHollowChimney(g, isFar) {
  // Steep North-South pitched cedar shingle gable roof (ridge along Z at x = MID_X = 76)
  // Extends forward over the +Z timber veranda gallery (z = 18..118)
  const roofZ0 = BODY_Z0 - 6; // 18
  const roofZ1 = BODY_Z1 + 24; // 118
  const eaveX0 = BODY_X0 - 6; // 20
  const eaveX1 = BODY_X1 + 6; // 132
  const halfSpan = (eaveX1 - eaveX0) * 0.5; // 56

  for (let dx = 0; dx <= 56; dx += 1) {
    const yRoof = 54 + Math.round((dx / halfSpan) * 32);
    const xW = eaveX0 + dx;
    const xE = eaveX1 - dx;
    const shingleHex = Math.floor(dx / 4) % 2 === 0 ? PAL.shingleDark : PAL.shingleMid;
    fillBox(g, xW, yRoof, roofZ0, xW, yRoof + 2, roofZ1, 'timber', shingleHex);
    fillBox(g, xE, yRoof, roofZ0, xE, yRoof + 2, roofZ1, 'timber', shingleHex);
    // Copper grounding seam strips running down the roof slope
    if (!isFar && (dx % 14 === 0)) {
      fillBox(g, xW, yRoof + 2, roofZ0 + 2, xW, yRoof + 3, roofZ1 - 2, 'metal', PAL.copperRidge, MAT_METAL);
      fillBox(g, xE, yRoof + 2, roofZ0 + 2, xE, yRoof + 3, roofZ1 - 2, 'metal', PAL.copperRidge, MAT_METAL);
    }
    // Gable end infill walls at North (BODY_Z0) and South (BODY_Z1)
    if (xW >= BODY_X0 && xW <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xW, PLATE_Y + 1, BODY_Z0, xW, yRoof, BODY_Z0 + 3, 'timber', PAL.cedarMid);
      fillBox(g, xW, PLATE_Y + 1, BODY_Z1 - 3, xW, yRoof, BODY_Z1, 'timber', PAL.cedarMid);
    }
    if (xE >= BODY_X0 && xE <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xE, PLATE_Y + 1, BODY_Z0, xE, yRoof, BODY_Z0 + 3, 'timber', PAL.cedarMid);
      fillBox(g, xE, PLATE_Y + 1, BODY_Z1 - 3, xE, yRoof, BODY_Z1, 'timber', PAL.cedarMid);
    }
  }

  // Prominent riveted copper electrostatic grounding ridge spine (y = 85..88)
  fillBox(g, MID_X - 2, RIDGE_Y, roofZ0 - 2, MID_X + 2, RIDGE_Y + 2, roofZ1 + 2, 'metal', PAL.copperRidge, MAT_METAL);
  fillBox(g, MID_X - 1, RIDGE_Y + 3, roofZ0, MID_X + 1, RIDGE_Y + 3, roofZ1, 'metal', PAL.bronzeBright, MAT_METAL);

  // Front & rear copper grounding finials + gimbal pedestal for rotating amethyst prism at z = BODY_Z1 + 10
  fillBox(g, MID_X - 2, RIDGE_Y + 3, BODY_Z0 + 4, MID_X + 2, RIDGE_Y + 8, BODY_Z0 + 8, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X - 3, RIDGE_Y + 3, BODY_Z1 + 7, MID_X + 3, RIDGE_Y + 6, BODY_Z1 + 13, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, MID_X - 1, RIDGE_Y + 6, BODY_Z1 + 9, MID_X + 1, RIDGE_Y + 8, BODY_Z1 + 11, 'metal', PAL.bronzeBright, MAT_METAL);

  // North-West Basalt Stone Hearth & Tall True Hollow Chimney Flue (x = 34..46, z = 18..30, y = 0..102)
  fillBox(g, 34, GRADE, 18, 46, 102, 30, 'ashlar', PAL.geodeMid);
  fillBox(g, 33, 99, 17, 47, 102, 31, 'ashlar', PAL.geodeLight);
  fillBox(g, 33, 98, 17, 47, 98, 31, 'metal', PAL.copperRidge, MAT_METAL);
  // Interior hearth surround & glowing firebox (emissive_glow 4x3x4)
  fillBox(g, 33, PLINTH_TOP + 1, 28, 47, 22, 36, 'ashlar', PAL.geodeDark);
  clearBox(g, 36, PLINTH_TOP + 2, 24, 44, 17, 37);
  fillBox(g, 38, PLINTH_TOP + 1, 27, 42, PLINTH_TOP + 4, 31, 'metal', PAL.hearthEmber, MAT_GLOW);
  // True hollow vertical flue from hearth hood up through roof to chimney crown
  clearBox(g, 38, 16, 22, 42, 104, 26);
}

function buildWaterContainersAndInterior(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. East Exterior Dry-Cavity Geode-Stone Condensation Trough (x = 128..140, z = 50..82, y = 7..15)
  fillBox(g, 128, y0, 50, 140, 15, 82, 'ashlar', PAL.geodeLight);
  // Carved dry interior cavity (waterLayout v2 fills this; ZERO baked voxel water)
  clearBox(g, 130, 9, 52, 138, 16, 80);
  fillBox(g, 130, 7, 52, 138, 8, 80, 'ashlar', PAL.geodeDark);
  // Copper eave condensation downspout anchored solidly to East wall & trough rim
  fillBox(g, BODY_X1, 16, 65, 132, 54, 67, 'metal', PAL.copperRidge, MAT_METAL);

  // 2. Interior Dry-Cavity Copper-Hooped Purified Water Cask (x = 109..119, z = 29..39, y = 7..16)
  fillBox(g, 109, y0, 29, 119, 16, 39, 'timber', PAL.cedarDark);
  fillBox(g, 109, 9, 29, 119, 9, 39, 'metal', PAL.copperRidge, MAT_METAL);
  fillBox(g, 109, 14, 29, 119, 14, 39, 'metal', PAL.copperRidge, MAT_METAL);
  clearBox(g, 111, 9, 31, 117, 17, 37);

  if (isFar) return;

  // 3. Central Cedar Ward-Mapping Table with Glowing Amethyst Shard Lamp (x = 68..84, z = 52..64)
  fillBox(g, 68, y0, 53, 71, y0 + 8, 63, 'timber', PAL.cedarDark);
  fillBox(g, 81, y0, 53, 84, y0 + 8, 63, 'timber', PAL.cedarDark);
  fillBox(g, 66, y0 + 9, 51, 86, y0 + 10, 65, 'timber', PAL.cedarWarm);
  fillBox(g, 74, y0 + 11, 56, 78, y0 + 12, 60, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 75, y0 + 13, 57, 77, y0 + 16, 59, 'metal', PAL.amethystRune, MAT_RUNE);

  // 4. North-East Expedition Timber Bunk with Plum Wool Blanket (x = 96..118, z = 44..60)
  fillBox(g, 98, y0, 44, 118, y0 + 5, 58, 'timber', PAL.cedarDark);
  fillBox(g, 99, y0 + 6, 45, 117, y0 + 7, 57, 'plaster', PAL.bedLinen);
  fillBox(g, 99, y0 + 7, 49, 117, y0 + 8, 57, 'plaster', PAL.plumBanner);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildCabinDoorGrid() {
  // Heavy bronze-strapped cedar cabin door (16 wide x DOOR_H tall x 4 deep), hinge at x = 0
  const g = new VoxelCraftGrid(16, DOOR_H, 4, { voxelSizeMeters: VS });
  fillBox(g, 0, 0, 1, 15, DOOR_H - 1, 2, 'timber', PAL.cedarMid);
  fillBox(g, 0, 0, 1, 15, 1, 2, 'timber', PAL.cedarDark);
  fillBox(g, 0, DOOR_H - 2, 1, 15, DOOR_H - 1, 2, 'timber', PAL.cedarDark);
  // Bronze cross-straps & latch handle
  fillBox(g, 0, 6, 0, 14, 7, 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 0, 22, 0, 14, 23, 3, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 5, 14, 0, 10, 19, 3, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, 6, 15, 0, 9, 18, 3, 'metal', PAL.amethystRune, MAT_RUNE);
  fillBox(g, 12, 11, 0, 14, 13, 3, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

function buildWardPrismGrid() {
  // Faceted glowing amethyst resonance prism inside bronze rings (centered vertically at y = 6)
  const g = new VoxelCraftGrid(11, 13, 11, { voxelSizeMeters: VS });
  fillBox(g, 5, 1, 5, 5, 11, 5, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 4, 2, 4, 6, 10, 6, 'metal', PAL.amethystRune, MAT_RUNE);
  fillBox(g, 3, 4, 3, 7, 8, 7, 'metal', PAL.amethystRune, MAT_RUNE);
  fillBox(g, 2, 6, 2, 8, 6, 8, 'metal', PAL.bronzeBright, MAT_METAL);
  return g;
}

function buildPorchLanternGrid() {
  // Brass & amber expedition porch lantern hanging from top ring (4, 9, 4)
  const g = new VoxelCraftGrid(9, 11, 9, { voxelSizeMeters: VS });
  fillBox(g, 4, 8, 4, 4, 9, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 2, 7, 2, 6, 7, 6, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 3, 3, 3, 5, 6, 5, 'metal', PAL.lampAmber, MAT_GLOW);
  for (const lx of [2, 6]) {
    for (const lz of [2, 6]) {
      fillBox(g, lx, 3, lz, lx, 6, lz, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  }
  fillBox(g, 2, 2, 2, 6, 2, 6, 'metal', PAL.bronzeBright, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  buildGeodePlinthAndVeranda(g, isFar);
  buildFourCornerWardPillars(g, isFar);
  buildCedarCabinFacades(g, isFar);
  buildCopperRidgeRoofAndHollowChimney(g, isFar);
  buildWaterContainersAndInterior(g, isFar);

  const map = computeTightMapper(g);

  // 8 Glazed Panes aligned directly to the 8 carved cedar window openings
  const glassPanes = [
    {
      id: 'south_window_west',
      position: [map.toX(45), map.toY(32.5), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xf0d8ff,
      opacity: 0.42,
    },
    {
      id: 'south_window_east',
      position: [map.toX(107), map.toY(32.5), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xf0d8ff,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(62), map.toY(32.5), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xe4d4f5,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(104), map.toY(32.5), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xe4d4f5,
      opacity: 0.4,
    },
    {
      id: 'west_window_north',
      position: [map.toX(BODY_X0 + 1.5), map.toY(32.5), map.toZ(46)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xe8d8f8,
      opacity: 0.4,
    },
    {
      id: 'west_window_south',
      position: [map.toX(BODY_X0 + 1.5), map.toY(32.5), map.toZ(74)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xe8d8f8,
      opacity: 0.4,
    },
    {
      id: 'east_window_north',
      position: [map.toX(BODY_X1 - 1.5), map.toY(32.5), map.toZ(44)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xffdfba,
      opacity: 0.42,
    },
    {
      id: 'east_window_south',
      position: [map.toX(BODY_X1 - 1.5), map.toY(32.5), map.toZ(76)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(15 * VS)],
      tint: 0xffdfba,
      opacity: 0.42,
    },
  ];

  // 4 Deep-Plum Dust Curtains & Geode Ward Banners (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'porch_dust_curtain_west',
      position: [map.toX(41), map.toY(51), map.toZ(BODY_Z1 + 19)],
      rotation: [0, 0, 0],
      size: [r3(22 * VS), r3(20 * VS)],
      tint: PAL.curtainDeep,
      pin: 'top',
    },
    {
      id: 'porch_dust_curtain_east',
      position: [map.toX(111), map.toY(51), map.toZ(BODY_Z1 + 19)],
      rotation: [0, 0, 0],
      size: [r3(22 * VS), r3(20 * VS)],
      tint: PAL.curtainDeep,
      pin: 'top',
    },
    {
      id: 'west_geode_ward_banner',
      position: [map.toX(BODY_X0 - 3), map.toY(44), map.toZ(60)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(16 * VS)],
      tint: PAL.plumBanner,
      pin: 'top',
    },
    {
      id: 'east_geode_ward_banner',
      position: [map.toX(BODY_X1 + 3), map.toY(44), map.toZ(60)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(16 * VS)],
      tint: PAL.plumBanner,
      pin: 'top',
    },
  ];

  const doorWorldPos = [map.toX(DOOR_X0 + 0.5), map.toY(PLINTH_TOP + 1), map.toZ(BODY_Z1 - 1)];
  const prismWorldPos = [map.toX(MID_X), map.toY(RIDGE_Y + 9), map.toZ(BODY_Z1 + 10)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(46), map.toZ(BODY_Z1 + 16)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: doorWorldPos },
    { ...kineticParts[1], pivot: prismWorldPos },
    { ...kineticParts[2], pivot: lanternWorldPos },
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
  const gDoor = buildCabinDoorGrid();
  const gPrism = buildWardPrismGrid();
  const gLantern = buildPorchLanternGrid();

  // Hinged cabin door: width 16 centered on 0 -> shift by -8 cells so West hinge edge sits at local x = 0
  const doorNode = buildKineticChild('geode_cabin_door', gDoor, -8, 0, 0, doorWorldPos, lodLevel);
  // Amethyst ward prism spans y = 1..11 (height 11 above minY = 1 -> center at +5.5)
  const prismNode = buildKineticChild('geode_ward_prism_rotor', gPrism, 0, 5.5, 0, prismWorldPos, lodLevel);
  // Porch lantern spans y = 2..9 (height 8 above minY = 2 -> top ring at +8)
  const lanternNode = buildKineticChild('geode_porch_lantern', gLantern, 0, 8, 0, lanternWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(doorNode, prismNode, lanternNode);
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
