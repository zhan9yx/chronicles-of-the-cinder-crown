/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_campfire_supply_niche.js
 * Phase 4 Upgrade: `c6_lab_campfire_supply_niche` (迷宫营火补给壁龛 / Labyrinth Campfire Supply Stone Niche)
 * Unified Variant B (VS = 0.0625m) in-place architectural craft upgrade:
 *  - Grounded dressed-stone sanctuary plinth & mossy flagstone apron (walkable 0.56m)
 *    with broad +Z stepped stone entry stairs leading directly into the arched shelter.
 *  - Four complete dressed-stone & moss-jointed facades with 6.25cm ArchitecturalRelief
 *    (`steppedPier` buttresses & `archRing` sanctuary portal/window surrounds), twin glowing
 *    iron wall sconces, -Z recessed rune ward stele (emissive_rune), -X underground seepage
 *    cistern flank, +X dry firewood & expedition supply bay, and 8 forged-iron mullioned
 *    arched windows (glassPanes: 8).
 *  - Heavy corbelled rock-shield slate roof with exposed eaves rafters, central dressed-stone
 *    smoke hood, and tall stepped chimney stack with a true hollow vertical flue & arched vents.
 *  - Central ringed campfire hearth with glowing charcoal ember core, oak ration crates, dry
 *    firewood boxes, stone rest benches, 4 expedition shelter banners & curtains (clothParts: 4),
 *    2 dry-cavity water containers via `waterLayout` v2, and 3 separable pivot-centered kinetic
 *    submeshes: swinging iron cooking cauldron, rotating rune ward prism, and swaying portal lantern.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_campfire_supply_niche';

const VS = 0.0625;
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 184; // 11.50m
const GRID_H = 154; // 9.625m
const GRID_D = 184; // 11.50m

const EXT_X0 = 10;
const EXT_X1 = 174; // 165 * 0.0625 = 10.3125m
const EXT_Z0 = 10;
const EXT_Z1 = 174; // 165 * 0.0625 = 10.3125m

const BODY_X0 = sc(26); // 33
const BODY_X1 = sc(118); // 151
const BODY_Z0 = sc(24); // 31
const BODY_Z1 = sc(112); // 143
const MID_X = sc(72); // 92
const MID_Z = sc(68); // 87

const GRADE = 0;
const PLINTH_TOP = sc(6); // 8 (0.5625m walkable flagstone floor)
const PLATE_Y = sc(56); // 72
const ROOF_TOP = sc(84); // 108
const CHIMNEY_TOP = sc(110); // 141 (8.875m total height)

const PORTAL_X0 = sc(56); // 72
const PORTAL_X1 = sc(88); // 113
const PORTAL_H = sc(36); // 46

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

// Strict waterLayout v2 for dry-cavity underground seepage cistern & purified water barrel (ZERO baked water)


export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'niche_hanging_cauldron',
    node: 'niche_hanging_cauldron',
    label: '营火铁吊锅',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    angleRad: 0.14,
    speed: 0.9,
    pivot: Object.freeze([staticToX(MID_X), staticToY(sc(28)), staticToZ(MID_Z)]),
  }),
  Object.freeze({
    id: 'niche_ward_crystal',
    node: 'niche_ward_crystal',
    label: '安全区符文碑晶核',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.65,
    pivot: Object.freeze([staticToX(MID_X), staticToY(sc(24)), staticToZ(BODY_Z0 + sc(8))]),
  }),
  Object.freeze({
    id: 'niche_portal_lantern',
    node: 'niche_portal_lantern',
    label: '石龛券顶悬灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.05,
    pivot: Object.freeze([staticToX(MID_X), staticToY(sc(42)), staticToZ(BODY_Z1 + sc(1))]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'campfire_cauldron_socket',
      part: 'niche_hanging_cauldron',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + sc(16)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(sc(18)), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + sc(20)) }) }),
    }),
    Object.freeze({
      id: 'ward_stele_socket',
      part: 'niche_ward_crystal',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z0 + sc(18)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(sc(24)), z: staticToZ(BODY_Z0 + sc(8)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z0 + sc(22)) }) }),
    }),
    Object.freeze({
      id: 'supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(96)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(44)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(104)), y: staticToY(PLINTH_TOP + sc(8)), z: staticToZ(sc(36)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(92)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(48)) }) }),
    }),
    Object.freeze({
      id: 'water_cistern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(44)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(88)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(36)), y: staticToY(sc(15)), z: staticToZ(sc(88)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(48)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(90)) }) }),
    }),
    Object.freeze({
      id: 'portal_lantern_socket',
      part: 'niche_portal_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(sc(36)), z: staticToZ(BODY_Z1 + sc(1)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + sc(14)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'campfire_cooking_station',
      kind: 'station',
      domain: 'camp_cooking',
      node: 'niche_hanging_cauldron',
      socket: 'campfire_cauldron_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(sc(18)), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'safehouse_ward_station',
      kind: 'station',
      domain: 'labyrinth_sanctuary_ward',
      node: 'niche_ward_crystal',
      socket: 'ward_stele_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(sc(24)), staticToZ(BODY_Z0 + sc(8))]),
    }),
    Object.freeze({
      id: 'expedition_supply_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ration', 'firewood', 'herb', 'water', 'tool']),
      socket: 'supply_crate_socket',
      at: Object.freeze([staticToX(sc(104)), staticToY(PLINTH_TOP + sc(8)), staticToZ(sc(36))]),
    }),
    Object.freeze({
      id: 'purified_water_station',
      kind: 'station',
      domain: 'water_refill',
      socket: 'water_cistern_socket',
      at: Object.freeze([staticToX(sc(36)), staticToY(sc(15)), staticToZ(sc(88))]),
    }),
    Object.freeze({
      id: 'niche_portal_light',
      kind: 'light',
      node: 'niche_portal_lantern',
      socket: 'portal_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(sc(36)), staticToZ(BODY_Z1 + sc(1))]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '迷宫营火补给壁龛',
  nameZh: '迷宫营火补给壁龛',
  nameEn: 'Labyrinth Campfire Supply Stone Niche',
  lore: '深层迷宫避风背水石龛亭，中央垒砌带铁吊锅与中空拔风石烟囱的余烬火塘，北壁镶嵌安全区符文碑，两侧码放防潮干柴箱、探险干粮木箱与干腔净水桶及地下集水石盆。',
  category: 'building',
  archetype: 'LabyrinthInhabitedStructureBase',
  baseClass: 'LabyrinthInhabitedStructureBase',
  polityId: 'labyrinth_expedition_guild',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(CHIMNEY_TOP * VS),
  roofStyle: 'corbelled_rock_shield_vault_with_central_hollow_flue',
  massingTopology: 'underground_stone_niche_pavilion_with_central_campfire',
  signatureFeature: 'ringed_campfire_hanging_cauldron_hollow_smoke_hood_and_ward_stele',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['labyrinth', 'campfire_niche', 'supply_cache', 'cooking_pot', 'sanctuary']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'campfire_supply_sanctuary',
      name: '营火补给石龛避难室',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + sc(4)), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + sc(4))]),
        max: Object.freeze([staticToX(BODY_X1 - sc(4)), staticToY(PLATE_Y - 2), staticToZ(BODY_Z1 - sc(4))]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_niche_arch_portal',
      facing: '+Z',
      widthMeters: r3((PORTAL_X1 - PORTAL_X0) * VS),
      heightMeters: r3(PORTAL_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + sc(18)), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'sanctuary_flagstone_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + sc(4)), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + sc(4))]),
        max: Object.freeze([staticToX(BODY_X1 - sc(4)), staticToY(PLATE_Y - sc(4)), staticToZ(BODY_Z1 - sc(4))]),
      }),
    }),
  ]),
});

// =========================================================================
// Palette (Dressed Labyrinth Stone, Mossy Joints, Dark Slate, Seasoned Oak,
// Forged Iron, Aged Brass, Ember Glow & Sanctuary Ward Rune)
// =========================================================================
const PAL = Object.freeze({
  stoneDark: 0x3b4044,
  stoneMid: 0x585f64,
  stoneLight: 0x7b8286,
  stoneWarm: 0x6b6d68,
  stoneTrim: 0x9aa0a3,
  mossDark: 0x364a37,
  mossMid: 0x4b634a,
  slateDark: 0x2f3842,
  slateMid: 0x434f5c,
  slateTrim: 0x52606e,
  oakDark: 0x453123,
  oakMid: 0x644732,
  oakLight: 0x8a6544,
  crateSand: 0xa17f54,
  leatherWarm: 0x7a482e,
  ironDark: 0x292d33,
  ironMid: 0x464d57,
  brassTrim: 0xa68548,
  emberCore: 0xff6e24,
  lanternAmber: 0xffd27a,
  runeCyan: 0x52e6f0,
  bannerRust: 0x8f3d2e,
  bannerOchre: 0xc29548,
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

function buildPlinthAndEntrySteps(g, isFar) {
  // Grounded labyrinth stone pad defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 2, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 3, GRADE + 1, EXT_Z0 + 3, EXT_X1 - 3, GRADE + 3, EXT_Z1 - 3, 'ashlar', PAL.stoneMid);

  // Main raised dressed-stone sanctuary plinth (y = 0..8, walkable at 0.5625m)
  fillBox(g, BODY_X0 - sc(10), GRADE, BODY_Z0 - sc(8), BODY_X1 + sc(10), PLINTH_TOP, BODY_Z1 + sc(12), 'ashlar', PAL.stoneMid);
  // Mossy coping trim around plinth base
  if (!isFar) {
    fillBox(g, BODY_X0 - sc(11), GRADE + 3, BODY_Z0 - sc(9), BODY_X0 - sc(9), GRADE + 5, BODY_Z1 + sc(13), 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X1 + sc(9), GRADE + 3, BODY_Z0 - sc(9), BODY_X1 + sc(11), GRADE + 5, BODY_Z1 + sc(13), 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X0 - sc(11), GRADE + 3, BODY_Z0 - sc(9), BODY_X1 + sc(11), GRADE + 5, BODY_Z0 - sc(7), 'ashlar', PAL.mossDark);
  }
  // Smooth flagstone interior paving with dark stone border
  fillBox(g, BODY_X0 + 3, PLINTH_TOP, BODY_Z0 + 3, BODY_X1 - 3, PLINTH_TOP, BODY_Z1 - 3, 'ashlar', PAL.stoneLight);
  fillBox(g, MID_X - sc(14), PLINTH_TOP, MID_Z - sc(14), MID_X + sc(14), PLINTH_TOP, MID_Z + sc(14), 'ashlar', PAL.stoneDark);

  // Broad +Z stepped stone entrance staircase (4 clean steps down from PLINTH_TOP)
  for (let s = 0; s < 4; s += 1) {
    const z0 = sc(124 + s * 3);
    const z1 = Math.min(EXT_Z1 - 1, sc(124 + s * 3 + 2));
    const yTop = Math.max(GRADE + 2, PLINTH_TOP - Math.round(s * 1.3));
    fillBox(g, PORTAL_X0 - 3, GRADE + 1, z0, PORTAL_X1 + 3, yTop, z1, 'ashlar', s % 2 === 0 ? PAL.stoneTrim : PAL.stoneWarm);
  }
  // Flanking low stone entry curb cheek-walls with mossy caps
  for (const cx of [PORTAL_X0 - sc(5), PORTAL_X1 + sc(3)]) {
    fillBox(g, cx, GRADE + 1, sc(120), cx + 3, PLINTH_TOP + 5, sc(132), 'ashlar', PAL.stoneDark);
    fillBox(g, cx, PLINTH_TOP + 6, sc(120), cx + 3, PLINTH_TOP + 7, sc(132), 'ashlar', PAL.stoneTrim);
  }
}

function buildFourStoneFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wallT = sc(5); // 6

  // Thick dressed-stone fortress niche perimeter walls (y = 9..72)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Heavy lower dado plinth & upper string-course cornice wrapping all 4 walls
  fillBox(g, BODY_X0 - 2, y0, BODY_Z0 - 2, BODY_X1 + 2, y0 + sc(10), BODY_Z0, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 2, y0, BODY_Z1, BODY_X1 + 2, y0 + sc(10), BODY_Z1 + 2, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 2, y0, BODY_Z0 - 2, BODY_X0, y0 + sc(10), BODY_Z1 + 2, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X1, y0, BODY_Z0 - 2, BODY_X1 + 2, y0 + sc(10), BODY_Z1 + 2, 'ashlar', PAL.stoneDark);

  for (const bandY of isFar ? [PLATE_Y] : [y0 + sc(11), sc(38), PLATE_Y - 2, PLATE_Y]) {
    fillBox(g, BODY_X0 - 3, bandY, BODY_Z0 - 3, BODY_X1 + 3, bandY + 1, BODY_Z0, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X0 - 3, bandY, BODY_Z1, BODY_X1 + 3, bandY + 1, BODY_Z1 + 3, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X0 - 3, bandY, BODY_Z0 - 3, BODY_X0, bandY + 1, BODY_Z1 + 3, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X1, bandY, BODY_Z0 - 3, BODY_X1 + 3, bandY + 1, BODY_Z1 + 3, 'ashlar', PAL.stoneTrim);
  }

  // Stepped corner stone piers & mossy vertical buttresses on all 4 facades
  const cornerPiers = [
    [BODY_X0 - 4, BODY_Z0 - 4],
    [BODY_X1 - 3, BODY_Z0 - 4],
    [BODY_X0 - 4, BODY_Z1 - 3],
    [BODY_X1 - 3, BODY_Z1 - 3],
  ];
  for (const [px, pz] of cornerPiers) {
    fillBox(g, px, GRADE + 1, pz, px + 7, PLATE_Y + 4, pz + 7, 'ashlar', PAL.stoneLight);
    if (!isFar) {
      fillBox(g, px - 1, y0, pz - 1, px + 8, y0 + sc(14), pz + 8, 'ashlar', PAL.mossMid);
    }
  }

  // ArchitecturalRelief 6.25cm stepped piers on all 4 facades
  const pStoneLight = getPainter('ashlar', PAL.stoneLight);
  const pStoneWarm = getPainter('ashlar', PAL.stoneWarm);
  const pStoneTrim = getPainter('ashlar', PAL.stoneTrim);
  const pStoneDark = getPainter('ashlar', PAL.stoneDark);
  const pBrass = getPainter('metal', PAL.brassTrim);

  const frontStamp = wallFrame(g, 'front', BODY_Z1);
  const rearStamp = wallFrame(g, 'rear', BODY_Z0);
  const leftStamp = wallFrame(g, 'left', BODY_X0);
  const rightStamp = wallFrame(g, 'right', BODY_X1);

  for (const bx of [sc(54), sc(90)]) {
    steppedPier(rearStamp, { center: bx, base: y0, spring: PLATE_Y - 2, half: 3, stone: pStoneWarm, trim: pStoneTrim });
  }
  for (const bz of [sc(48), sc(88)]) {
    steppedPier(leftStamp, { center: bz, base: y0, spring: PLATE_Y - 2, half: 3, stone: pStoneWarm, trim: pStoneTrim });
    steppedPier(rightStamp, { center: bz, base: y0, spring: PLATE_Y - 2, half: 3, stone: pStoneWarm, trim: pStoneTrim });
  }
  // Front portal flanking stepped piers
  steppedPier(frontStamp, { center: PORTAL_X0 - 4, base: y0, spring: y0 + PORTAL_H - 6, half: 3, stone: pStoneLight, trim: pStoneTrim });
  steppedPier(frontStamp, { center: PORTAL_X1 + 4, base: y0, spring: y0 + PORTAL_H - 6, half: 3, stone: pStoneLight, trim: pStoneTrim });

  // 1. Carve wide South (+Z) stepped-arch sanctuary portal (clearBox!)
  const archSpring = y0 + PORTAL_H - sc(8);
  const archRadius = Math.round((PORTAL_X1 - PORTAL_X0) * 0.5); // 20
  clearBox(g, PORTAL_X0, y0, BODY_Z1 - wallT - 2, PORTAL_X1, archSpring, BODY_Z1 + 4);
  for (let x = PORTAL_X0; x <= PORTAL_X1; x += 1) {
    const dx = (x - MID_X) / archRadius;
    const archRise = Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * sc(9));
    clearBox(g, x, archSpring, BODY_Z1 - wallT - 2, x, archSpring + archRise, BODY_Z1 + 4);
  }
  // 6.25cm ArchitecturalRelief voussoir archRing around South sanctuary portal
  archRing(frontStamp, {
    center: MID_X,
    spring: archSpring,
    radius: archRadius,
    thickness: 4,
    depth: 5,
    stone: pStoneTrim,
    joint: pStoneDark,
    key: pBrass,
  });
  // Iron lantern hook at arch crown
  fillBox(g, MID_X - 1, sc(42), BODY_Z1, MID_X + 1, sc(44), BODY_Z1 + 3, 'metal', PAL.ironDark, MAT_METAL);

  // Twin glowing wrought-iron wall sconces flanking South portal (emissive_glow 3x4x3)
  for (const lx of [PORTAL_X0 - sc(6), PORTAL_X1 + sc(6)]) {
    fillBox(g, lx - 1, sc(31), BODY_Z1, lx + 1, sc(33), BODY_Z1 + sc(5), 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, sc(29), BODY_Z1 + sc(3), lx + 2, sc(30), BODY_Z1 + sc(7), 'metal', PAL.brassTrim, MAT_METAL);
    fillBox(g, lx - 1, sc(26), BODY_Z1 + sc(4), lx + 1, sc(28), BODY_Z1 + sc(6), 'metal', PAL.lanternAmber, MAT_GLOW);
    fillBox(g, lx - 2, sc(25), BODY_Z1 + sc(3), lx + 2, sc(25), BODY_Z1 + sc(7), 'metal', PAL.ironDark, MAT_METAL);
  }

  // 2. Carve 8 iron-mullioned arched labyrinth windows (2 per facade) with sills, hoods & mullions
  const winY0 = sc(24);
  const winY1 = sc(39);
  const winMidY = sc(31);
  const winHalf = sc(5); // 6

  const carveWindowZ = (cx, wallZ, outDir, stamp) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 2;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - winHalf, winY0, zMin, cx + winHalf, winY1, zMax);
    fillBox(g, cx - winHalf - 2, winY0 - 2, zMin, cx + winHalf + 2, winY0 - 1, zMax + (outDir > 0 ? 1 : 0), 'ashlar', PAL.stoneTrim);
    fillBox(g, cx - winHalf - 2, winY1 + 1, zMin, cx + winHalf + 2, winY1 + 3, zMax, 'ashlar', PAL.stoneTrim);
    fillBox(g, cx - winHalf - 1, winY0, wallZ - 1, cx - winHalf, winY1, wallZ + outDir, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, cx + winHalf, winY0, wallZ - 1, cx + winHalf + 1, winY1, wallZ + outDir, 'metal', PAL.ironDark, MAT_METAL);
    if (!isFar) {
      fillBox(g, cx, winY0, wallZ, cx, winY1, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - winHalf, winMidY, wallZ, cx + winHalf, winMidY, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      archRing(stamp, {
        center: cx,
        spring: winY1 - 2,
        radius: winHalf,
        thickness: 2,
        depth: 3,
        stone: pStoneTrim,
        joint: pStoneDark,
        key: pStoneLight,
      });
    }
  };
  const carveWindowX = (cz, wallX, outDir, stamp) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 2;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, winY0, cz - winHalf, xMax, winY1, cz + winHalf);
    fillBox(g, xMin, winY0 - 2, cz - winHalf - 2, xMax + (outDir > 0 ? 1 : 0), winY0 - 1, cz + winHalf + 2, 'ashlar', PAL.stoneTrim);
    fillBox(g, xMin, winY1 + 1, cz - winHalf - 2, xMax, winY1 + 3, cz + winHalf + 2, 'ashlar', PAL.stoneTrim);
    fillBox(g, wallX - 1, winY0, cz - winHalf - 1, wallX + outDir, winY1, cz - winHalf, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, wallX - 1, winY0, cz + winHalf, wallX + outDir, winY1, cz + winHalf + 1, 'metal', PAL.ironDark, MAT_METAL);
    if (!isFar) {
      fillBox(g, wallX, winY0, cz, wallX, winY1, cz, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wallX, winMidY, cz - winHalf, wallX, winMidY, cz + winHalf, 'metal', PAL.ironDark, MAT_METAL);
      archRing(stamp, {
        center: cz,
        spring: winY1 - 2,
        radius: winHalf,
        thickness: 2,
        depth: 3,
        stone: pStoneTrim,
        joint: pStoneDark,
        key: pStoneLight,
      });
    }
  };

  // South flanking windows (#1, #2)
  carveWindowZ(sc(39), BODY_Z1, 1, frontStamp);
  carveWindowZ(sc(105), BODY_Z1, 1, frontStamp);
  // North flanking windows (#3, #4)
  carveWindowZ(sc(40), BODY_Z0, -1, rearStamp);
  carveWindowZ(sc(104), BODY_Z0, -1, rearStamp);
  // West windows (#5, #6)
  carveWindowX(sc(37), BODY_X0, -1, leftStamp);
  carveWindowX(sc(99), BODY_X0, -1, leftStamp);
  // East windows (#7, #8)
  carveWindowX(sc(37), BODY_X1, 1, rightStamp);
  carveWindowX(sc(99), BODY_X1, 1, rightStamp);

  // Exterior banner brackets above South portal & side windows (supporting clothParts)
  for (const bx of [sc(39), sc(105)]) {
    fillBox(g, bx - sc(6), sc(44), BODY_Z1, bx + sc(6), sc(45), BODY_Z1 + 4, 'metal', PAL.ironDark, MAT_METAL);
  }
  fillBox(g, BODY_X0 - 5, sc(44), sc(62), BODY_X0, sc(45), sc(74), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, sc(44), sc(62), BODY_X1 + 5, sc(45), sc(74), 'metal', PAL.ironDark, MAT_METAL);
}

function buildRockShieldRoofAndHollowChimney(g, isFar) {
  // Corbelled eaves rafter brackets beneath roof overhang
  if (!isFar) {
    for (let rx = BODY_X0; rx <= BODY_X1; rx += 10) {
      fillBox(g, rx, PLATE_Y - 3, BODY_Z0 - 5, rx + 2, PLATE_Y, BODY_Z0, 'timber', PAL.oakDark);
      fillBox(g, rx, PLATE_Y - 3, BODY_Z1, rx + 2, PLATE_Y, BODY_Z1 + 5, 'timber', PAL.oakDark);
    }
    for (let rz = BODY_Z0; rz <= BODY_Z1; rz += 10) {
      fillBox(g, BODY_X0 - 5, PLATE_Y - 3, rz, BODY_X0, PLATE_Y, rz + 2, 'timber', PAL.oakDark);
      fillBox(g, BODY_X1, PLATE_Y - 3, rz, BODY_X1 + 5, PLATE_Y, rz + 2, 'timber', PAL.oakDark);
    }
  }

  // Heavy corbelled rock-shield stone & slate pyramid roof (y = PLATE_Y..ROOF_TOP)
  for (let step = 0; step <= 18; step += 1) {
    const y0 = PLATE_Y + step * 2;
    const inset = Math.round(step * 2.95);
    const x0 = BODY_X0 - 5 + inset;
    const x1 = BODY_X1 + 5 - inset;
    const z0 = BODY_Z0 - 5 + inset;
    const z1 = BODY_Z1 + 5 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const hex = step % 3 === 0 ? PAL.slateDark : (step % 3 === 1 ? PAL.slateMid : PAL.slateTrim);
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'tile', hex);
    // Hollow vaulted underside inside sanctuary
    if (x0 + 6 < x1 - 6 && z0 + 6 < z1 - 6 && y0 < ROOF_TOP - 5) {
      clearBox(g, x0 + 6, y0, z0 + 6, x1 - 6, y0 + 1, z1 - 6);
    }
  }

  // Mossy stone parapet crenellations & corner rock-shield finials at eave line
  const finCoords = [
    [BODY_X0 - 4, BODY_Z0 - 4],
    [BODY_X1 + 1, BODY_Z0 - 4],
    [BODY_X0 - 4, BODY_Z1 + 1],
    [BODY_X1 + 1, BODY_Z1 + 1],
  ];
  for (const [fx, fz] of finCoords) {
    fillBox(g, fx, PLATE_Y + 1, fz, fx + 3, PLATE_Y + 9, fz + 3, 'ashlar', PAL.stoneTrim);
    fillBox(g, fx, PLATE_Y + 10, fz, fx + 3, PLATE_Y + 12, fz + 3, 'metal', PAL.brassTrim, MAT_METAL);
  }

  // Central Suspended Stone Smoke Hood & Tall Hollow Chimney Stack
  if (!isFar) {
    fillBox(g, BODY_X0 + 4, sc(52), MID_Z - 1, BODY_X1 - 4, sc(54), MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, MID_X - 1, sc(52), BODY_Z0 + 4, MID_X + 1, sc(54), BODY_Z1 - 4, 'metal', PAL.ironDark, MAT_METAL);
  }
  // Stepped inverted funnel smoke hood above central campfire
  for (let h = 0; h < 10; h += 1) {
    const r = Math.round(17 - h * 0.72);
    const y = sc(40) + h * 2;
    fillBox(g, MID_X - r, y, MID_Z - r, MID_X + r, y + 1, MID_Z + r, 'ashlar', h === 0 ? PAL.ironDark : PAL.stoneDark);
    clearBox(g, MID_X - r + 4, y, MID_Z - r + 4, MID_X + r - 4, y + 1, MID_Z + r - 4);
  }
  // Tall dressed-stone central chimney shaft rising above roof peak
  fillBox(g, MID_X - 10, PLATE_Y, MID_Z - 10, MID_X + 10, CHIMNEY_TOP - 8, MID_Z + 10, 'ashlar', PAL.stoneMid);
  // Iron tension bands around chimney stack
  for (const by of [sc(86), sc(96)]) {
    fillBox(g, MID_X - 11, by, MID_Z - 11, MID_X + 11, by + 2, MID_Z + 11, 'metal', PAL.ironDark, MAT_METAL);
  }
  // Stepped chimney smoke-vent cap with 4 arched side exhaust ports
  fillBox(g, MID_X - 12, CHIMNEY_TOP - 3, MID_Z - 12, MID_X + 12, CHIMNEY_TOP - 1, MID_Z + 12, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X - 13, CHIMNEY_TOP - 1, MID_Z - 13, MID_X + 13, CHIMNEY_TOP, MID_Z + 13, 'ashlar', PAL.slateDark);
  fillBox(g, MID_X - 10, CHIMNEY_TOP - 8, MID_Z - 10, MID_X - 6, CHIMNEY_TOP - 3, MID_Z - 6, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X + 6, CHIMNEY_TOP - 8, MID_Z - 10, MID_X + 10, CHIMNEY_TOP - 3, MID_Z - 6, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X - 10, CHIMNEY_TOP - 8, MID_Z + 6, MID_X - 6, CHIMNEY_TOP - 3, MID_Z + 10, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X + 6, CHIMNEY_TOP - 8, MID_Z + 6, MID_X + 10, CHIMNEY_TOP - 3, MID_Z + 10, 'ashlar', PAL.stoneTrim);

  // TRUE hollow vertical flue from smoke hood opening straight through to chimney vents
  clearBox(g, MID_X - 5, sc(40), MID_Z - 5, MID_X + 5, CHIMNEY_TOP - 4, MID_Z + 5);
  clearBox(g, MID_X - 11, CHIMNEY_TOP - 8, MID_Z - 5, MID_X + 11, CHIMNEY_TOP - 4, MID_Z + 5);
  clearBox(g, MID_X - 5, CHIMNEY_TOP - 8, MID_Z - 11, MID_X + 5, CHIMNEY_TOP - 4, MID_Z + 11);
}

function buildWaterContainersAndExteriorAlcoves(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. West Exterior Dry-Cavity Underground Seepage Cistern
  fillBox(g, sc(10), y0, sc(54), sc(24), sc(15), sc(82), 'ashlar', PAL.stoneLight);
  fillBox(g, sc(10), sc(14), sc(54), sc(24), sc(15), sc(82), 'ashlar', PAL.mossMid);
  clearBox(g, sc(12), sc(9), sc(56), sc(22), sc(16), sc(80));
  fillBox(g, sc(12), y0, sc(56), sc(22), sc(8), sc(80), 'ashlar', PAL.stoneDark);
  // Stone seepage gargoyle spout projecting from West wall into cistern
  fillBox(g, sc(20), sc(18), sc(66), BODY_X0, sc(21), sc(70), 'ashlar', PAL.stoneTrim);

  // 2. Interior Dry-Cavity Iron-Hooped Purified Water Barrel
  fillBox(g, sc(31), y0, sc(83), sc(41), sc(16), sc(93), 'timber', PAL.oakDark);
  fillBox(g, sc(31), sc(9), sc(83), sc(41), sc(9) + 1, sc(93), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(31), sc(14), sc(83), sc(41), sc(14) + 1, sc(93), 'metal', PAL.ironDark, MAT_METAL);
  clearBox(g, sc(33), sc(9), sc(85), sc(39), sc(17), sc(91));

  // 3. East Exterior Covered Dry-Firewood Stack
  fillBox(g, BODY_X1, y0, sc(54), sc(126), sc(20), sc(56), 'timber', PAL.oakDark);
  fillBox(g, BODY_X1, y0, sc(80), sc(126), sc(20), sc(82), 'timber', PAL.oakDark);
  fillBox(g, BODY_X1, sc(21), sc(53), sc(127), sc(22), sc(83), 'tile', PAL.slateMid);
  if (!isFar) {
    for (let ly = y0; ly <= sc(17); ly += 4) {
      fillBox(g, BODY_X1 + 1, ly, sc(58), sc(125), ly + 2, sc(78), 'timber', ly % 8 === 0 ? PAL.oakMid : PAL.oakLight);
    }
  }
}

function buildInteriorCampfireWardAndSupplies(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. Central Ringed Campfire Hearth
  const ringR = sc(8);
  for (let z = MID_Z - ringR; z <= MID_Z + ringR; z += 1) {
    for (let x = MID_X - ringR; x <= MID_X + ringR; x += 1) {
      const dist = Math.hypot(x - MID_X, z - MID_Z);
      if (dist >= 7.0 && dist <= 10.5) {
        fillBox(g, x, y0, z, x, y0 + 4, z, 'ashlar', PAL.stoneMid);
      } else if (dist < 7.0) {
        fillBox(g, x, y0, z, x, y0, z, 'ashlar', PAL.stoneDark);
      }
    }
  }
  // Glowing campfire charcoal ember core (emissive_glow) + charred logs
  fillBox(g, MID_X - 3, y0 + 1, MID_Z - 3, MID_X + 3, y0 + 4, MID_Z + 3, 'metal', PAL.emberCore, MAT_GLOW);
  fillBox(g, MID_X - 5, y0 + 1, MID_Z - 1, MID_X + 5, y0 + 3, MID_Z + 1, 'timber', PAL.oakDark);
  fillBox(g, MID_X - 1, y0 + 1, MID_Z - 5, MID_X + 1, y0 + 3, MID_Z + 5, 'timber', PAL.oakDark);
  // Forged-iron arched campfire crane frame spanning across fire ring
  fillBox(g, MID_X - 12, y0, MID_Z - 1, MID_X - 10, sc(29), MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, MID_X + 10, y0, MID_Z - 1, MID_X + 12, sc(29), MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, MID_X - 12, sc(28), MID_Z - 1, MID_X + 12, sc(29), MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);

  // 2. North Safe-Zone Rune Ward Stele Alcove
  fillBox(g, MID_X - sc(8), y0, BODY_Z0 + sc(4), MID_X + sc(8), sc(15), BODY_Z0 + sc(12), 'ashlar', PAL.stoneDark);
  fillBox(g, MID_X - sc(6), sc(16), BODY_Z0 + sc(5), MID_X + sc(6), sc(17), BODY_Z0 + sc(11), 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X - sc(6), sc(18), BODY_Z0 + sc(6), MID_X - sc(4), sc(34), BODY_Z0 + sc(10), 'ashlar', PAL.stoneLight);
  fillBox(g, MID_X + sc(4), sc(18), BODY_Z0 + sc(6), MID_X + sc(6), sc(34), BODY_Z0 + sc(10), 'ashlar', PAL.stoneLight);
  fillBox(g, MID_X - sc(6), sc(34), BODY_Z0 + sc(5), MID_X + sc(6), sc(36), BODY_Z0 + sc(11), 'metal', PAL.brassTrim, MAT_METAL);
  fillBox(g, MID_X - 3, sc(21), BODY_Z0 + sc(4), MID_X + 3, sc(27), BODY_Z0 + sc(5), 'metal', PAL.runeCyan, MAT_RUNE);

  if (isFar) return;

  // 3. North-East Expedition Supply Crates & Ration Shelf
  fillBox(g, sc(96), y0, sc(30), sc(111), y0 + sc(9), sc(41), 'timber', PAL.crateSand);
  fillBox(g, sc(96), y0 + sc(3), sc(30), sc(111), y0 + sc(4), sc(41), 'timber', PAL.oakDark);
  fillBox(g, sc(98), y0 + sc(10), sc(31), sc(107), y0 + sc(16), sc(38), 'timber', PAL.oakLight);
  fillBox(g, sc(108), y0 + sc(10), sc(32), sc(111), y0 + sc(13), sc(36), 'timber', PAL.leatherWarm);

  // 4. North-West Dry Firewood Box & Stone Rest Benches
  fillBox(g, sc(32), y0, sc(30), sc(48), y0 + sc(8), sc(40), 'timber', PAL.oakMid);
  fillBox(g, sc(34), y0 + sc(9), sc(32), sc(46), y0 + sc(11), sc(38), 'timber', PAL.oakLight);
  fillBox(g, sc(44), y0, sc(60), sc(50), y0 + sc(5), sc(76), 'ashlar', PAL.stoneTrim);
  fillBox(g, sc(94), y0, sc(60), sc(100), y0 + sc(5), sc(76), 'ashlar', PAL.stoneTrim);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildHangingCauldronGrid() {
  const g = new VoxelCraftGrid(17, 18, 17, { voxelSizeMeters: VS });
  fillBox(g, 8, 10, 8, 8, 16, 8, 'metal', PAL.ironMid, MAT_METAL);
  fillBox(g, 4, 9, 8, 12, 10, 8, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 4, 1, 4, 12, 3, 12, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 4, 3, 13, 7, 13, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 4, 8, 4, 12, 8, 12, 'metal', PAL.brassTrim, MAT_METAL);
  clearBox(g, 5, 6, 5, 11, 8, 11);
  fillBox(g, 5, 5, 5, 11, 5, 11, 'metal', PAL.bannerOchre);
  return g;
}

function buildWardCrystalGrid() {
  const g = new VoxelCraftGrid(12, 14, 12, { voxelSizeMeters: VS });
  fillBox(g, 5, 1, 5, 6, 12, 6, 'metal', PAL.brassTrim, MAT_METAL);
  fillBox(g, 4, 3, 4, 7, 10, 7, 'metal', PAL.runeCyan, MAT_RUNE);
  fillBox(g, 3, 5, 3, 8, 8, 8, 'metal', PAL.runeCyan, MAT_RUNE);
  fillBox(g, 4, 6, 4, 7, 7, 7, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

function buildPortalLanternGrid() {
  const g = new VoxelCraftGrid(12, 14, 12, { voxelSizeMeters: VS });
  fillBox(g, 5, 10, 5, 6, 12, 6, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 9, 3, 8, 9, 8, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 4, 4, 4, 7, 8, 7, 'metal', PAL.lanternAmber, MAT_GLOW);
  for (const lx of [3, 8]) {
    for (const lz of [3, 8]) {
      fillBox(g, lx, 4, lz, lx, 8, lz, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  fillBox(g, 3, 2, 3, 8, 3, 8, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "labyrinth_seepage_cistern",
    closedShell: true,
    initialMass: 0,
    capacityL: 667,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "labyrinth_seepage_cistern_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.4375,
          y: 1.1875,
          z: -0.3438,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
    ]),
  }),
  Object.freeze({
    id: "purified_water_barrel",
    closedShell: true,
    initialMass: 0,
    capacityL: 109,
    spillRimY: 1.25,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "purified_water_barrel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.9063,
          y: 1.25,
          z: 1.2501,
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

  buildPlinthAndEntrySteps(g, isFar);
  buildFourStoneFacades(g, isFar);
  buildRockShieldRoofAndHollowChimney(g, isFar);
  buildWaterContainersAndExteriorAlcoves(g, isFar);
  buildInteriorCampfireWardAndSupplies(g, isFar);

  const map = computeTightMapper(g);

  // 8 Glazed Panes aligned directly to the 8 carved arched iron-mullioned windows
  const glassPanes = [
    {
      id: 'south_window_west',
      position: [map.toX(sc(39)), map.toY(31.5 * S), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
    {
      id: 'south_window_east',
      position: [map.toX(sc(105)), map.toY(31.5 * S), map.toZ(BODY_Z1 - 2)],
      rotation: [0, 0, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(sc(40)), map.toY(31.5 * S), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xcbe8f0,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(sc(104)), map.toY(31.5 * S), map.toZ(BODY_Z0 + 2)],
      rotation: [0, Math.PI, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xcbe8f0,
      opacity: 0.4,
    },
    {
      id: 'west_window_north',
      position: [map.toX(BODY_X0 + 2), map.toY(31.5 * S), map.toZ(sc(37))],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'west_window_south',
      position: [map.toX(BODY_X0 + 2), map.toY(31.5 * S), map.toZ(sc(99))],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'east_window_north',
      position: [map.toX(BODY_X1 - 2), map.toY(31.5 * S), map.toZ(sc(37))],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
    {
      id: 'east_window_south',
      position: [map.toX(BODY_X1 - 2), map.toY(31.5 * S), map.toZ(sc(99))],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * 0.08), r3(15 * 0.08)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
  ];

  // 4 Expedition Shelter Banners & Flank Drapes (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'south_guild_banner_west',
      position: [map.toX(sc(39)), map.toY(sc(44)), map.toZ(BODY_Z1 + 3.2)],
      rotation: [0, 0, 0],
      size: [r3(10 * 0.08), r3(14 * 0.08)],
      tint: PAL.bannerRust,
      pin: 'top',
    },
    {
      id: 'south_guild_banner_east',
      position: [map.toX(sc(105)), map.toY(sc(44)), map.toZ(BODY_Z1 + 3.2)],
      rotation: [0, 0, 0],
      size: [r3(10 * 0.08), r3(14 * 0.08)],
      tint: PAL.bannerRust,
      pin: 'top',
    },
    {
      id: 'west_cistern_drape',
      position: [map.toX(BODY_X0 - 4), map.toY(sc(44)), map.toZ(MID_Z)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * 0.08), r3(14 * 0.08)],
      tint: PAL.bannerOchre,
      pin: 'top',
    },
    {
      id: 'east_supply_drape',
      position: [map.toX(BODY_X1 + 4), map.toY(sc(44)), map.toZ(MID_Z)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * 0.08), r3(14 * 0.08)],
      tint: PAL.bannerOchre,
      pin: 'top',
    },
  ];

  const cauldronWorldPos = [map.toX(MID_X), map.toY(sc(28)), map.toZ(MID_Z)];
  const crystalWorldPos = [map.toX(MID_X), map.toY(sc(24)), map.toZ(BODY_Z0 + sc(8))];
  const lanternWorldPos = [map.toX(MID_X), map.toY(sc(42)), map.toZ(BODY_Z1 + sc(1))];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: cauldronWorldPos },
    { ...kineticParts[1], pivot: crystalWorldPos },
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
  const gCauldron = buildHangingCauldronGrid();
  const gCrystal = buildWardCrystalGrid();
  const gLantern = buildPortalLanternGrid();

  const cauldronNode = buildKineticChild('niche_hanging_cauldron', gCauldron, 0, 15, 0, cauldronWorldPos, lodLevel);
  const crystalNode = buildKineticChild('niche_ward_crystal', gCrystal, 0, 6, 0, crystalWorldPos, lodLevel);
  const lanternNode = buildKineticChild('niche_portal_lantern', gLantern, 0, 10.5, 0, lanternWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(cauldronNode, crystalNode, lanternNode);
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,8.875,10.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":4.15,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
