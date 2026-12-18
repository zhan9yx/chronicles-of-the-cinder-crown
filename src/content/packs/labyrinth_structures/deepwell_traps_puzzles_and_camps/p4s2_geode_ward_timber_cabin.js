/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p4s2_geode_ward_timber_cabin.js
 * Phase 4 / Unified Variant B In-Place Upgrade:
 * `c11_trp_geode_ward_timber_cabin` (晶洞结界木屋 / Crystal Geode Ward Timber Cabin)
 *
 * Deepwell Floors 71-100 expedition safe-camp timber shelter at 6.25cm (1/16m) pitch:
 *  - Grounded amethyst-veined basalt plinth & broad +Z cedar veranda deck (y = 0..8, 0.5625m walkable)
 *    with stepped cedar entry stairs, porch supply crates, and twin glowing amber camp sconces.
 *  - Four corner amethyst ward rune pillars banded with bronze grounding rings and glowing
 *    `emissive_rune` crystal clusters, linked to the cabin eaves.
 *  - Four complete interlocking cedar-log & basalt-wainscot facades with stepped stone piers,
 *    arched entry lintel, rafter tails, knee braces, 8 mullioned glazed windows (glassPanes: 8),
 *    steep anti-rubble cedar shingle roof capped by a riveted copper grounding ridge spine, and
 *    a North-West basalt hearth with a true hollow vertical chimney flue and glowing firebox.
 *  - Dry-cavity carved geode-stone condensation trough on the East terrace & interior copper-hooped
 *    purified water cask driven strictly by `waterLayout` v2 (ZERO baked voxel water).
 *  - Walkable interior shelter hall with stone hearth, expedition bunk, cedar ward table, 4 deep-plum
 *    ward banners & dust curtains (clothParts: 4), and 3 separable pivot-centered kinetic submeshes:
 *    hinged cedar cabin door (`actuator`+`rotate`), rotating rooftop amethyst resonance prism (`rotate`),
 *    and wind-swaying brass porch camp lantern (`oscillate`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_trp_geode_ward_timber_cabin';

// Unified Variant B: VS = 0.0625m (1/16m), S = 1.28 proportional upgrade from 0.08m
const VS = 0.0625;
const GRID_W = 196; // 12.25m
const GRID_H = 154; // 9.625m
const GRID_D = 184; // 11.50m

const EXT_X0 = 8;
const EXT_X1 = 187;
const EXT_Z0 = 10;
const EXT_Z1 = 174;

const BODY_X0 = 33;
const BODY_X1 = 161;
const BODY_Z0 = 31;
const BODY_Z1 = 120;
const MID_X = 97;
const MID_Z = 76;

const GRADE = 0;
const PLINTH_TOP = 8; // 0.5625m walkable cedar deck top (y0 = 9)
const PLATE_Y = 72;
const RIDGE_Y = 110;

const DOOR_X0 = 87;
const DOOR_X1 = 107;
const DOOR_H = 38;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5;
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5;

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
    pivot: Object.freeze([staticToX(MID_X), staticToY(RIDGE_Y + 11), staticToZ(BODY_Z1 + 13)]),
  }),
  Object.freeze({
    id: 'geode_porch_lantern',
    node: 'geode_porch_lantern',
    label: '木廊暖光远征营灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.0,
    pivot: Object.freeze([staticToX(MID_X), staticToY(59), staticToZ(BODY_Z1 + 20)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'geode_cabin_door_socket',
      part: 'geode_cabin_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 18), z: staticToZ(BODY_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 - 13) }) }),
    }),
    Object.freeze({
      id: 'ward_table_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 15) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 13), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 20) }) }),
    }),
    Object.freeze({
      id: 'expedition_bunk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(123), y: staticToY(PLINTH_TOP + 1), z: staticToZ(67) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(133), y: staticToY(PLINTH_TOP + 8), z: staticToZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(118), y: staticToY(PLINTH_TOP + 1), z: staticToZ(72) }) }),
    }),
    Object.freeze({
      id: 'porch_supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(146) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(49), y: staticToY(PLINTH_TOP + 10), z: staticToZ(133) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(61), y: staticToY(PLINTH_TOP + 1), z: staticToZ(151) }) }),
    }),
    Object.freeze({
      id: 'porch_lantern_socket',
      part: 'geode_porch_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 23) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(51), z: staticToZ(BODY_Z1 + 20) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 28) }) }),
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
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 18), staticToZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'geode_ward_table_station',
      kind: 'station',
      domain: 'ward_tuning',
      socket: 'ward_table_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 13), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'expedition_rest_seat',
      kind: 'seat',
      socket: 'expedition_bunk_socket',
      at: Object.freeze([staticToX(133), staticToY(PLINTH_TOP + 8), staticToZ(56)]),
    }),
    Object.freeze({
      id: 'porch_supply_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['crystal', 'ration', 'gear', 'herb', 'tool']),
      socket: 'porch_supply_crate_socket',
      at: Object.freeze([staticToX(49), staticToY(PLINTH_TOP + 10), staticToZ(133)]),
    }),
    Object.freeze({
      id: 'geode_porch_light',
      kind: 'light',
      node: 'geode_porch_lantern',
      socket: 'porch_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(51), staticToZ(BODY_Z1 + 20)]),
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
  totalHeightM: r3(133 * VS),
  roofStyle: 'anti_rubble_cedar_shingle_gable_with_copper_grounding_ridge',
  massingTopology: 'geode_warded_cedar_timber_cabin_with_front_gallery',
  signatureFeature: 'four_corner_amethyst_ward_pillars_copper_ridge_and_condensation_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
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
        min: Object.freeze([staticToX(BODY_X0 + 5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 5)]),
        max: Object.freeze([staticToX(BODY_X1 - 5), staticToY(PLATE_Y - 3), staticToZ(BODY_Z1 - 5)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'geode_cabin_front_door',
      facing: '+Z',
      widthMeters: r3((DOOR_X1 - DOOR_X0) * VS),
      heightMeters: r3(DOOR_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 20), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'geode_cabin_deck_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 5), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 5)]),
        max: Object.freeze([staticToX(BODY_X1 - 5), staticToY(PLATE_Y - 5), staticToZ(BODY_Z1 - 5)]),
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
  geodeTrim: 0x867b96,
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

function buildGeodePlinthAndVeranda(g, isFar) {
  // Grounded amethyst-veined geode basalt pad defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.geodeDark);
  fillBox(g, EXT_X0 + 3, GRADE + 2, EXT_Z0 + 3, EXT_X1 - 3, GRADE + 3, EXT_Z1 - 3, 'ashlar', PAL.geodeMid);

  // Main raised geode-basalt foundation & cedar plank veranda deck (y = 0..8, walkable 0.5625m)
  fillBox(g, BODY_X0 - 15, GRADE, BODY_Z0 - 10, BODY_X1 + 20, PLINTH_TOP - 1, BODY_Z1 + 31, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X0 - 16, PLINTH_TOP - 1, BODY_Z0 - 11, BODY_X1 + 21, PLINTH_TOP - 1, BODY_Z1 + 32, 'ashlar', PAL.geodeTrim);
  fillBox(g, BODY_X0 - 5, PLINTH_TOP, BODY_Z0 - 3, BODY_X1 + 5, PLINTH_TOP, BODY_Z1 + 28, 'timber', PAL.plankDeck);
  if (!isFar) {
    for (let x = BODY_X0; x <= BODY_X1; x += 8) {
      fillBox(g, x, PLINTH_TOP, BODY_Z0 + 3, x, PLINTH_TOP, BODY_Z1 + 26, 'timber', PAL.cedarDark);
    }
  }

  // Broad +Z cedar entry steps (z = 151..166, 5 smooth steps y = 8..3)
  for (let s = 0; s < 5; s += 1) {
    const z0 = 151 + s * 3;
    const z1 = Math.min(EXT_Z1 - 3, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, DOOR_X0 - 10, GRADE + 1, z0, DOOR_X1 + 10, yTop, z1, 'timber', PAL.cedarWarm);
  }

  // Front +Z porch timber railing, stepped stone pedestals, knee braces & heavy veranda posts
  const porchZ = BODY_Z1 + 24;
  for (const px of [BODY_X0, 72, 123, BODY_X1]) {
    fillBox(g, px - 2, PLINTH_TOP + 1, porchZ - 2, px + 2, PLINTH_TOP + 7, porchZ + 2, 'ashlar', PAL.geodeLight);
    fillBox(g, px - 3, PLINTH_TOP + 1, porchZ - 3, px + 3, PLINTH_TOP + 3, porchZ + 3, 'ashlar', PAL.geodeTrim);
    fillBox(g, px - 1, PLINTH_TOP + 8, porchZ - 1, px + 1, PLATE_Y - 2, porchZ + 1, 'timber', PAL.cedarDark);
    // Forged-iron post base & cap collars
    if (!isFar) {
      fillBox(g, px - 2, PLINTH_TOP + 8, porchZ - 2, px + 2, PLINTH_TOP + 9, porchZ + 2, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, px - 2, PLATE_Y - 7, porchZ - 2, px + 2, PLATE_Y - 6, porchZ + 2, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  // Porch eave beam & diagonal timber knee braces connecting posts cleanly to eave beam
  fillBox(g, BODY_X0 - 3, PLATE_Y - 5, porchZ - 2, BODY_X1 + 3, PLATE_Y - 1, porchZ + 2, 'timber', PAL.cedarDark);
  if (!isFar) {
    for (const px of [BODY_X0, 72, 123, BODY_X1]) {
      for (let k = 1; k <= 5; k += 1) {
        if (px !== BODY_X1) fillBox(g, px + k, PLATE_Y - 10 + k, porchZ - 1, px + k + 1, PLATE_Y - 9 + k, porchZ + 1, 'timber', PAL.cedarMid);
        if (px !== BODY_X0) fillBox(g, px - k - 1, PLATE_Y - 10 + k, porchZ - 1, px - k, PLATE_Y - 9 + k, porchZ + 1, 'timber', PAL.cedarMid);
      }
    }
  }
  // Porch side beams connecting front posts back to main South facade
  for (const bx of [BODY_X0, BODY_X1]) {
    fillBox(g, bx - 1, PLATE_Y - 5, BODY_Z1, bx + 1, PLATE_Y - 1, porchZ - 1, 'timber', PAL.cedarDark);
  }
  // Porch timber balustrades flanking the entry opening
  fillBox(g, BODY_X0 + 3, PLINTH_TOP + 12, porchZ - 1, 69, PLINTH_TOP + 13, porchZ + 1, 'timber', PAL.cedarWarm);
  fillBox(g, 126, PLINTH_TOP + 12, porchZ - 1, BODY_X1 - 3, PLINTH_TOP + 13, porchZ + 1, 'timber', PAL.cedarWarm);
  if (!isFar) {
    for (const sx of [43, 51, 59, 66, 130, 138, 146, 154]) {
      fillBox(g, sx, PLINTH_TOP + 1, porchZ, sx, PLINTH_TOP + 12, porchZ, 'timber', PAL.cedarMid);
    }
    // Front porch expedition supply crates on West gallery
    fillBox(g, 41, PLINTH_TOP + 1, 127, 56, PLINTH_TOP + 12, 140, 'timber', PAL.crateWood);
    fillBox(g, 41, PLINTH_TOP + 5, 127, 56, PLINTH_TOP + 6, 140, 'metal', PAL.bronzeDark, MAT_METAL);
    fillBox(g, 45, PLINTH_TOP + 13, 129, 53, PLINTH_TOP + 18, 137, 'timber', PAL.cedarWarm);
  }
  // Lantern support tie-beam centered under front veranda overhang
  fillBox(g, 72, 59, BODY_Z1 + 19, 123, 62, BODY_Z1 + 21, 'timber', PAL.cedarDark);
}

function buildFourCornerWardPillars(g, isFar) {
  // Four corner amethyst ward rune pillars grounded on the stone apron
  const pillars = [
    [20, 23],
    [174, 23],
    [20, 154],
    [174, 154],
  ];
  for (const [px, pz] of pillars) {
    fillBox(g, px - 4, GRADE + 1, pz - 4, px + 4, 15, pz + 4, 'ashlar', PAL.geodeDark);
    fillBox(g, px - 5, GRADE + 1, pz - 5, px + 5, 4, pz + 5, 'ashlar', PAL.geodeTrim);
    fillBox(g, px - 3, 16, pz - 3, px + 3, 33, pz + 3, 'ashlar', PAL.geodeLight);
    // Bronze grounding rings around ward pillar
    fillBox(g, px - 4, 20, pz - 4, px + 4, 22, pz + 4, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, px - 4, 32, pz - 4, px + 4, 33, pz + 4, 'metal', PAL.bronzeBright, MAT_METAL);
    // Glowing Amethyst Ward Crystal Cluster atop pillar
    fillBox(g, px - 1, 34, pz - 1, px + 1, 44, pz + 1, 'metal', PAL.amethystRune, MAT_RUNE);
    if (!isFar) {
      fillBox(g, px - 3, 34, pz, px - 2, 40, pz, 'plaster', PAL.amethystBright);
      fillBox(g, px + 2, 34, pz, px + 3, 39, pz, 'plaster', PAL.amethystDeep);
      fillBox(g, px, 34, pz - 3, px, 39, pz - 2, 'plaster', PAL.amethystBright);
      fillBox(g, px, 34, pz + 2, px, 40, pz + 3, 'plaster', PAL.amethystDeep);
    }
  }
}

function buildCedarCabinFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1; // 9
  const wainscotTop = y0 + 17; // 26
  const wallT = 5;

  const front = wallFrame(g, 'front', BODY_Z1);
  const rear = wallFrame(g, 'rear', BODY_Z0);
  const left = wallFrame(g, 'left', BODY_X0);
  const right = wallFrame(g, 'right', BODY_X1);

  const stoneMidFn = getPainter('ashlar', PAL.geodeMid);
  const stoneTrimFn = getPainter('ashlar', PAL.geodeTrim);
  const stoneDarkFn = getPainter('ashlar', PAL.geodeDark);

  // 1. Amethyst-veined basalt lower wainscot (y = 9..26) + stone water-table molding
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, wainscotTop, BODY_Z0 + wallT - 1, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, wainscotTop, BODY_Z1, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, wainscotTop, BODY_Z1, 'ashlar', PAL.geodeMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, wainscotTop, BODY_Z1, 'ashlar', PAL.geodeMid);

  // Projecting basalt sill cornice crowning the wainscot on all 4 faces
  front(BODY_X0, wainscotTop, 1, BODY_X1, wainscotTop + 1, 2, stoneTrimFn);
  rear(BODY_X0, wainscotTop, 1, BODY_X1, wainscotTop + 1, 2, stoneTrimFn);
  left(BODY_Z0, wainscotTop, 1, BODY_Z1, wainscotTop + 1, 2, stoneTrimFn);
  right(BODY_Z0, wainscotTop, 1, BODY_Z1, wainscotTop + 1, 2, stoneTrimFn);

  // Embedded amethyst geode accent bands in basalt wainscot
  if (!isFar) {
    for (const ax of [46, 72, 123, 148]) {
      fillBox(g, ax - 3, y0 + 5, BODY_Z1, ax + 3, y0 + 10, BODY_Z1 + 1, 'plaster', PAL.amethystDeep);
      fillBox(g, ax - 1, y0 + 6, BODY_Z1 + 1, ax + 1, y0 + 9, BODY_Z1 + 2, 'plaster', PAL.amethystBright);
      fillBox(g, ax - 3, y0 + 5, BODY_Z0 - 1, ax + 3, y0 + 10, BODY_Z0, 'plaster', PAL.amethystDeep);
    }
  }

  // 2. Heavy interlocking cedar log walls (y = 27..72)
  for (let y = wainscotTop + 1; y <= PLATE_Y; y += 1) {
    const hex = Math.floor((y - wainscotTop) / 4) % 2 === 0 ? PAL.cedarMid : PAL.cedarWarm;
    fillBox(g, BODY_X0, y, BODY_Z0, BODY_X1, y, BODY_Z0 + wallT - 1, 'timber', hex);
    fillBox(g, BODY_X0, y, BODY_Z1 - wallT + 1, BODY_X1, y, BODY_Z1, 'timber', hex);
    fillBox(g, BODY_X0, y, BODY_Z0, BODY_X0 + wallT - 1, y, BODY_Z1, 'timber', hex);
    fillBox(g, BODY_X1 - wallT + 1, y, BODY_Z0, BODY_X1, y, BODY_Z1, 'timber', hex);
  }

  // Architectural Relief: Stepped stone piers along facades (clear of doors/windows)
  steppedPier(front, { center: 78, base: y0, spring: 28, half: 2, stone: stoneMidFn, trim: stoneTrimFn });
  steppedPier(front, { center: 116, base: y0, spring: 28, half: 2, stone: stoneMidFn, trim: stoneTrimFn });
  steppedPier(rear, { center: 106, base: y0, spring: 28, half: 2, stone: stoneMidFn, trim: stoneTrimFn });
  steppedPier(left, { center: 77, base: y0, spring: 28, half: 2, stone: stoneMidFn, trim: stoneTrimFn });
  steppedPier(right, { center: 77, base: y0, spring: 28, half: 2, stone: stoneMidFn, trim: stoneTrimFn });

  // Protruding notched cedar log corners & bronze corner reinforcement straps
  const corners = [
    [BODY_X0 - 3, BODY_Z0 - 3],
    [BODY_X1 - 2, BODY_Z0 - 3],
    [BODY_X0 - 3, BODY_Z1 - 2],
    [BODY_X1 - 2, BODY_Z1 - 2],
  ];
  for (const [cx, cz] of corners) {
    fillBox(g, cx, y0, cz, cx + 5, PLATE_Y + 1, cz + 5, 'timber', PAL.cedarDark);
    if (!isFar) {
      for (const sy of [28, 46, 64]) {
        fillBox(g, cx - 1, sy, cz - 1, cx + 6, sy + 1, cz + 6, 'metal', PAL.bronzeBright, MAT_METAL);
      }
    }
  }

  // 3. Arched South (+Z) Cabin Doorway (clearBox! hinged kinetic door fits x = DOOR_X0..DOOR_X1)
  archRing(front, {
    center: MID_X,
    spring: y0 + DOOR_H - 9,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: stoneTrimFn,
    joint: stoneDarkFn,
    key: getPainter('metal', PAL.bronzeBright),
  });
  clearBox(g, DOOR_X0, y0, BODY_Z1 - wallT - 1, DOOR_X1, y0 + DOOR_H - 1, BODY_Z1 + 3);
  fillBox(g, DOOR_X0 - 2, y0, BODY_Z1 - wallT, DOOR_X0 - 1, y0 + DOOR_H + 1, BODY_Z1 + 2, 'timber', PAL.cedarDark);
  fillBox(g, DOOR_X1 + 1, y0, BODY_Z1 - wallT, DOOR_X1 + 2, y0 + DOOR_H + 1, BODY_Z1 + 2, 'timber', PAL.cedarDark);
  fillBox(g, DOOR_X0 - 3, y0 + DOOR_H, BODY_Z1 - wallT, DOOR_X1 + 3, y0 + DOOR_H + 2, BODY_Z1 + 2, 'metal', PAL.bronzeBright, MAT_METAL);

  // Twin glowing amber camp wall-lanterns flanking front doorway
  for (const lx of [DOOR_X0 - 8, DOOR_X1 + 8]) {
    fillBox(g, lx - 1, 40, BODY_Z1, lx + 1, 42, BODY_Z1 + 5, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 37, BODY_Z1 + 3, lx + 2, 39, BODY_Z1 + 7, 'metal', PAL.bronzeBright, MAT_METAL);
    fillBox(g, lx - 1, 33, BODY_Z1 + 4, lx + 1, 36, BODY_Z1 + 6, 'metal', PAL.lampAmber, MAT_GLOW);
    fillBox(g, lx - 2, 32, BODY_Z1 + 3, lx + 2, 32, BODY_Z1 + 7, 'metal', PAL.bronzeDark, MAT_METAL);
  }

  // 4. Carve 8 mullioned real-glass windows (2 per facade) with deep-recessed stone sills & hooded lintels
  const carveWinZ = (cx, wallZ, outDir, frame) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 2;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - 8, 32, zMin, cx + 8, 51, zMax);
    frame(cx - 10, 30, 0, cx + 10, 31, 3, stoneTrimFn); // deep projecting stone sill
    frame(cx - 10, 52, 0, cx + 10, 54, 3, getPainter('timber', PAL.cedarDark)); // timber hood lintel
    fillBox(g, cx - 9, 32, wallZ - 1, cx - 8, 51, wallZ + outDir, 'timber', PAL.cedarDark);
    fillBox(g, cx + 8, 32, wallZ - 1, cx + 9, 51, wallZ + outDir, 'timber', PAL.cedarDark);
    if (!isFar) {
      fillBox(g, cx, 32, wallZ, cx, 51, wallZ, 'metal', PAL.bronzeDark, MAT_METAL);
      fillBox(g, cx - 7, 41, wallZ, cx + 7, 41, wallZ, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  };
  const carveWinX = (cz, wallX, outDir, frame) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 2;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, 32, cz - 8, xMax, 51, cz + 8);
    frame(cz - 10, 30, 0, cz + 10, 31, 3, stoneTrimFn);
    frame(cz - 10, 52, 0, cz + 10, 54, 3, getPainter('timber', PAL.cedarDark));
    fillBox(g, wallX - 1, 32, cz - 9, wallX + outDir, 51, cz - 8, 'timber', PAL.cedarDark);
    fillBox(g, wallX - 1, 32, cz + 8, wallX + outDir, 51, cz + 9, 'timber', PAL.cedarDark);
    if (!isFar) {
      fillBox(g, wallX, 32, cz, wallX, 51, cz, 'metal', PAL.bronzeDark, MAT_METAL);
      fillBox(g, wallX, 41, cz - 7, wallX, 41, cz + 7, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  };

  carveWinZ(58, BODY_Z1, 1, front);
  carveWinZ(137, BODY_Z1, 1, front);
  carveWinZ(79, BODY_Z0, -1, rear);
  carveWinZ(133, BODY_Z0, -1, rear);
  carveWinX(59, BODY_X0, -1, left);
  carveWinX(95, BODY_X0, -1, left);
  carveWinX(56, BODY_X1, 1, right);
  carveWinX(97, BODY_X1, 1, right);

  // Exterior banner brackets on West & East walls (supporting clothParts #3 & #4)
  fillBox(g, BODY_X0 - 5, 56, 69, BODY_X0, 58, 84, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, BODY_X1, 56, 69, BODY_X1 + 5, 58, 84, 'metal', PAL.bronzeBright, MAT_METAL);
}

function buildCopperRidgeRoofAndHollowChimney(g, isFar) {
  // Steep North-South pitched cedar shingle gable roof (ridge along Z at x = MID_X = 97)
  // Extends forward over the +Z timber veranda gallery
  const roofZ0 = BODY_Z0 - 8; // 23
  const roofZ1 = BODY_Z1 + 31; // 151
  const eaveX0 = BODY_X0 - 8; // 25
  const eaveX1 = BODY_X1 + 8; // 169
  const halfSpan = (eaveX1 - eaveX0) * 0.5; // 72

  for (let dx = 0; dx <= 72; dx += 1) {
    const yRoof = 69 + Math.round((dx / halfSpan) * 41);
    const xW = eaveX0 + dx;
    const xE = eaveX1 - dx;
    const shingleHex = Math.floor(dx / 5) % 2 === 0 ? PAL.shingleDark : PAL.shingleMid;
    fillBox(g, xW, yRoof, roofZ0, xW, yRoof + 2, roofZ1, 'tile', shingleHex);
    fillBox(g, xE, yRoof, roofZ0, xE, yRoof + 2, roofZ1, 'tile', shingleHex);
    // Copper grounding seam strips running down the roof slope
    if (!isFar && (dx % 18 === 0)) {
      fillBox(g, xW, yRoof + 2, roofZ0 + 3, xW, yRoof + 3, roofZ1 - 3, 'metal', PAL.copperRidge, MAT_METAL);
      fillBox(g, xE, yRoof + 2, roofZ0 + 3, xE, yRoof + 3, roofZ1 - 3, 'metal', PAL.copperRidge, MAT_METAL);
    }
    // Gable end infill walls at North (BODY_Z0) and South (BODY_Z1)
    if (xW >= BODY_X0 && xW <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xW, PLATE_Y + 1, BODY_Z0, xW, yRoof, BODY_Z0 + 4, 'timber', PAL.cedarMid);
      fillBox(g, xW, PLATE_Y + 1, BODY_Z1 - 4, xW, yRoof, BODY_Z1, 'timber', PAL.cedarMid);
    }
    if (xE >= BODY_X0 && xE <= BODY_X1 && yRoof > PLATE_Y) {
      fillBox(g, xE, PLATE_Y + 1, BODY_Z0, xE, yRoof, BODY_Z0 + 4, 'timber', PAL.cedarMid);
      fillBox(g, xE, PLATE_Y + 1, BODY_Z1 - 4, xE, yRoof, BODY_Z1, 'timber', PAL.cedarMid);
    }
  }

  // Carved timber eave rafter tails along East & West eaves
  if (!isFar) {
    for (let rz = roofZ0 + 4; rz <= roofZ1 - 4; rz += 8) {
      fillBox(g, eaveX0 - 1, 67, rz, eaveX0 + 3, 68, rz + 1, 'timber', PAL.cedarDark);
      fillBox(g, eaveX1 - 3, 67, rz, eaveX1 + 1, 68, rz + 1, 'timber', PAL.cedarDark);
    }
  }

  // Prominent riveted copper electrostatic grounding ridge spine
  fillBox(g, MID_X - 3, RIDGE_Y, roofZ0 - 3, MID_X + 3, RIDGE_Y + 2, roofZ1 + 3, 'metal', PAL.copperRidge, MAT_METAL);
  fillBox(g, MID_X - 1, RIDGE_Y + 3, roofZ0, MID_X + 1, RIDGE_Y + 4, roofZ1, 'metal', PAL.bronzeBright, MAT_METAL);

  // Front & rear copper grounding finials + gimbal pedestal for rotating amethyst prism
  fillBox(g, MID_X - 3, RIDGE_Y + 4, BODY_Z0 + 5, MID_X + 3, RIDGE_Y + 10, BODY_Z0 + 10, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, MID_X - 4, RIDGE_Y + 4, BODY_Z1 + 9, MID_X + 4, RIDGE_Y + 8, BODY_Z1 + 17, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, MID_X - 1, RIDGE_Y + 8, BODY_Z1 + 12, MID_X + 1, RIDGE_Y + 10, BODY_Z1 + 14, 'metal', PAL.bronzeBright, MAT_METAL);

  // North-West Basalt Stone Hearth & Tall True Hollow Chimney Flue (x = 44..59, z = 23..38, y = 0..131)
  fillBox(g, 44, GRADE, 23, 59, 131, 38, 'ashlar', PAL.geodeMid);
  fillBox(g, 42, 127, 21, 61, 131, 40, 'ashlar', PAL.geodeLight);
  fillBox(g, 42, 125, 21, 61, 126, 40, 'metal', PAL.copperRidge, MAT_METAL);
  fillBox(g, 43, 84, 22, 60, 86, 39, 'ashlar', PAL.geodeTrim);
  // Interior hearth surround & glowing firebox
  fillBox(g, 42, PLINTH_TOP + 1, 36, 60, 28, 46, 'ashlar', PAL.geodeDark);
  clearBox(g, 46, PLINTH_TOP + 2, 31, 56, 22, 47);
  fillBox(g, 49, PLINTH_TOP + 1, 35, 54, PLINTH_TOP + 5, 40, 'metal', PAL.hearthEmber, MAT_GLOW);
  // True hollow vertical flue from hearth hood up through roof to chimney crown
  clearBox(g, 49, 20, 28, 54, 133, 33);
}

function buildWaterContainersAndInterior(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. East Exterior Dry-Cavity Geode-Stone Condensation Trough (x = 164..179, z = 64..105, y = 9..19)
  fillBox(g, 164, y0, 64, 179, 19, 105, 'ashlar', PAL.geodeLight);
  clearBox(g, 166, 12, 67, 177, 20, 102);
  fillBox(g, 166, 9, 67, 177, 11, 102, 'ashlar', PAL.geodeDark);
  // Copper eave condensation downspout anchored solidly to East wall & trough rim
  fillBox(g, BODY_X1, 20, 83, 169, 69, 86, 'metal', PAL.copperRidge, MAT_METAL);

  // 2. Interior Dry-Cavity Copper-Hooped Purified Water Cask (x = 140..152, z = 37..50, y = 9..20)
  fillBox(g, 140, y0, 37, 152, 20, 50, 'timber', PAL.cedarDark);
  fillBox(g, 140, 12, 37, 152, 12, 50, 'metal', PAL.copperRidge, MAT_METAL);
  fillBox(g, 140, 18, 37, 152, 18, 50, 'metal', PAL.copperRidge, MAT_METAL);
  clearBox(g, 142, 12, 40, 150, 22, 47);

  if (isFar) return;

  // 3. Central Cedar Ward-Mapping Table with Glowing Amethyst Shard Lamp
  fillBox(g, 87, y0, 68, 91, y0 + 10, 81, 'timber', PAL.cedarDark);
  fillBox(g, 104, y0, 68, 108, y0 + 10, 81, 'timber', PAL.cedarDark);
  fillBox(g, 84, y0 + 11, 65, 110, y0 + 13, 83, 'timber', PAL.cedarWarm);
  fillBox(g, 95, y0 + 14, 72, 100, y0 + 15, 77, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 96, y0 + 16, 73, 99, y0 + 21, 76, 'metal', PAL.amethystRune, MAT_RUNE);

  // 4. North-East Expedition Timber Bunk with Plum Wool Blanket
  fillBox(g, 125, y0, 56, 151, y0 + 6, 74, 'timber', PAL.cedarDark);
  fillBox(g, 127, y0 + 7, 58, 150, y0 + 9, 73, 'plaster', PAL.bedLinen);
  fillBox(g, 127, y0 + 9, 63, 150, y0 + 10, 73, 'plaster', PAL.plumBanner);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildCabinDoorGrid() {
  // Heavy bronze-strapped cedar cabin door (20 wide x DOOR_H tall x 5 deep), hinge at x = 0
  const g = new VoxelCraftGrid(20, DOOR_H, 5, { voxelSizeMeters: VS });
  fillBox(g, 0, 0, 1, 19, DOOR_H - 1, 3, 'timber', PAL.cedarMid);
  fillBox(g, 0, 0, 1, 19, 2, 3, 'timber', PAL.cedarDark);
  fillBox(g, 0, DOOR_H - 3, 1, 19, DOOR_H - 1, 3, 'timber', PAL.cedarDark);
  // Bronze cross-straps & latch handle
  fillBox(g, 0, 8, 0, 18, 9, 4, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 0, 28, 0, 18, 29, 4, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 6, 18, 0, 13, 24, 4, 'metal', PAL.bronzeDark, MAT_METAL);
  fillBox(g, 8, 19, 0, 11, 23, 4, 'metal', PAL.amethystRune, MAT_RUNE);
  fillBox(g, 15, 14, 0, 18, 17, 4, 'metal', PAL.ironDark, MAT_METAL);
  return g;
}

function buildWardPrismGrid() {
  // Faceted glowing amethyst resonance prism inside bronze rings (centered vertically at y = 8)
  const g = new VoxelCraftGrid(15, 17, 15, { voxelSizeMeters: VS });
  fillBox(g, 7, 1, 7, 7, 15, 7, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 5, 3, 5, 9, 13, 9, 'metal', PAL.amethystRune, MAT_RUNE);
  fillBox(g, 4, 5, 4, 10, 11, 10, 'metal', PAL.amethystRune, MAT_RUNE);
  fillBox(g, 3, 8, 3, 11, 8, 11, 'metal', PAL.bronzeBright, MAT_METAL);
  return g;
}

function buildPorchLanternGrid() {
  // Brass & amber expedition porch lantern hanging from top ring (5, 12, 5)
  const g = new VoxelCraftGrid(11, 14, 11, { voxelSizeMeters: VS });
  fillBox(g, 5, 10, 5, 5, 12, 5, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 9, 3, 7, 9, 7, 'metal', PAL.bronzeBright, MAT_METAL);
  fillBox(g, 4, 4, 4, 6, 8, 6, 'metal', PAL.lampAmber, MAT_GLOW);
  for (const lx of [3, 7]) {
    for (const lz of [3, 7]) {
      fillBox(g, lx, 4, lz, lx, 8, lz, 'metal', PAL.bronzeDark, MAT_METAL);
    }
  }
  fillBox(g, 3, 3, 3, 7, 3, 7, 'metal', PAL.bronzeBright, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "geode_condensation_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 658,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "geode_condensation_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.5938,
          y: 1.1875,
          z: -0.5,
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
    id: "cabin_purified_cask",
    closedShell: true,
    initialMass: 0,
    capacityL: 109,
    spillRimY: 1.25,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "cabin_purified_cask_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3,
          y: 1.25,
          z: -3.0625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.175,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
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
      position: [map.toX(58), map.toY(41.5), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xf0d8ff,
      opacity: 0.42,
    },
    {
      id: 'south_window_east',
      position: [map.toX(137), map.toY(41.5), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xf0d8ff,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(79), map.toY(41.5), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xe4d4f5,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(133), map.toY(41.5), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xe4d4f5,
      opacity: 0.4,
    },
    {
      id: 'west_window_north',
      position: [map.toX(BODY_X0 + 2), map.toY(41.5), map.toZ(59)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xe8d8f8,
      opacity: 0.4,
    },
    {
      id: 'west_window_south',
      position: [map.toX(BODY_X0 + 2), map.toY(41.5), map.toZ(95)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xe8d8f8,
      opacity: 0.4,
    },
    {
      id: 'east_window_north',
      position: [map.toX(BODY_X1 - 2), map.toY(41.5), map.toZ(56)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xffdfba,
      opacity: 0.42,
    },
    {
      id: 'east_window_south',
      position: [map.toX(BODY_X1 - 2), map.toY(41.5), map.toZ(97)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(15 * VS), r3(19 * VS)],
      tint: 0xffdfba,
      opacity: 0.42,
    },
  ];

  // 4 Deep-Plum Dust Curtains & Geode Ward Banners (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'porch_dust_curtain_west',
      position: [map.toX(52), map.toY(65), map.toZ(BODY_Z1 + 24)],
      rotation: [0, 0, 0],
      size: [r3(28 * VS), r3(26 * VS)],
      tint: PAL.curtainDeep,
      pin: 'top',
    },
    {
      id: 'porch_dust_curtain_east',
      position: [map.toX(142), map.toY(65), map.toZ(BODY_Z1 + 24)],
      rotation: [0, 0, 0],
      size: [r3(28 * VS), r3(26 * VS)],
      tint: PAL.curtainDeep,
      pin: 'top',
    },
    {
      id: 'west_geode_ward_banner',
      position: [map.toX(BODY_X0 - 4), map.toY(56), map.toZ(77)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(13 * VS), r3(20 * VS)],
      tint: PAL.plumBanner,
      pin: 'top',
    },
    {
      id: 'east_geode_ward_banner',
      position: [map.toX(BODY_X1 + 4), map.toY(56), map.toZ(77)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(13 * VS), r3(20 * VS)],
      tint: PAL.plumBanner,
      pin: 'top',
    },
  ];

  const doorWorldPos = [map.toX(DOOR_X0 + 0.5), map.toY(PLINTH_TOP + 1), map.toZ(BODY_Z1 - 1)];
  const prismWorldPos = [map.toX(MID_X), map.toY(RIDGE_Y + 11), map.toZ(BODY_Z1 + 13)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(59), map.toZ(BODY_Z1 + 20)];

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
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gDoor = buildCabinDoorGrid();
  const gPrism = buildWardPrismGrid();
  const gLantern = buildPorchLanternGrid();

  // Hinged cabin door: width 20 centered on 0 -> shift by -10 cells so West hinge edge sits at local x = 0
  const doorNode = buildKineticChild('geode_cabin_door', gDoor, -10, 0, 0, doorWorldPos, lodLevel);
  // Amethyst ward prism spans y = 1..15 (height 15 above minY = 1 -> center at +7.5)
  const prismNode = buildKineticChild('geode_ward_prism_rotor', gPrism, 0, 7.5, 0, prismWorldPos, lodLevel);
  // Porch lantern spans y = 3..12 (height 10 above minY = 3 -> top ring at +10)
  const lanternNode = buildKineticChild('geode_porch_lantern', gLantern, 0, 10, 0, lanternWorldPos, lodLevel);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,8.25,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":4.15,"floorY":0,"ceiling":7.0125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
