/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p4s2_lab_campfire_supply_niche.js
 * Phase 4 Upgrade: `c6_lab_campfire_supply_niche` (迷宫营火补给壁龛 / Labyrinth Campfire Supply Stone Niche)
 *
 * Underground labyrinth safe-haven stone niche pavilion for deep-floor expedition resupply:
 *  - Grounded dressed-stone sanctuary plinth & mossy flagstone apron (y = 0..6, 0.56m walkable)
 *    with broad +Z stepped stone entry stairs leading directly into the arched shelter.
 *  - Four complete dressed-stone & moss-jointed facades: +Z stepped-arch sanctuary portal with
 *    twin glowing iron wall sconces; -Z buttressed safe-zone ward wall housing a recessed rune
 *    ward stele (emissive_rune >= 4x6x2); -X underground seepage cistern flank; +X dry firewood
 *    & expedition supply bay, with 8 forged-iron mullioned arched windows (glassPanes: 8).
 *  - Heavy corbelled rock-shield slate roof crowned by a central dressed-stone smoke hood and
 *    tall chimney stack with a true hollow vertical flue & arched top smoke vents.
 *  - Central ringed campfire hearth with glowing charcoal ember core (emissive_glow 5x3x5),
 *    oak ration crates, dry firewood boxes, stone rest benches, 4 expedition shelter banners &
 *    curtains (clothParts: 4), 2 dry-cavity water containers via `waterLayout` v2 (underground
 *    stone seepage cistern & iron-hooped purified water barrel, ZERO baked voxel water), and 3
 *    separable pivot-centered kinetic submeshes: swinging iron cooking cauldron (`oscillate`),
 *    rotating rune ward prism (`rotate`), and swaying arch keystone lantern (`oscillate`).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_campfire_supply_niche';

const VS = 0.08;
const GRID_W = 144; // 11.52m
const GRID_H = 120; // 9.60m
const GRID_D = 144; // 11.52m

const EXT_X0 = 8;
const EXT_X1 = 136;
const EXT_Z0 = 8;
const EXT_Z1 = 136;

const BODY_X0 = 26;
const BODY_X1 = 118;
const BODY_Z0 = 24;
const BODY_Z1 = 112;
const MID_X = 72;
const MID_Z = 68;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable flagstone floor
const PLATE_Y = 56;
const ROOF_TOP = 84;
const CHIMNEY_TOP = 110;

const PORTAL_X0 = 56;
const PORTAL_X1 = 88;
const PORTAL_H = 36;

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

// Strict waterLayout v2 for dry-cavity underground seepage cistern & purified water barrel (ZERO baked water)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'labyrinth_seepage_cistern',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(12), staticToZ(56)]),
        Object.freeze([staticToX(22), staticToZ(56)]),
        Object.freeze([staticToX(22), staticToZ(80)]),
        Object.freeze([staticToX(12), staticToZ(80)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.015,
    }),
    Object.freeze({
      id: 'purified_water_barrel',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(33), staticToZ(85)]),
        Object.freeze([staticToX(39), staticToZ(85)]),
        Object.freeze([staticToX(39), staticToZ(91)]),
        Object.freeze([staticToX(33), staticToZ(91)]),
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
    id: 'niche_hanging_cauldron',
    node: 'niche_hanging_cauldron',
    label: '营火铁吊锅',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    angleRad: 0.14,
    speed: 0.9,
    pivot: Object.freeze([staticToX(MID_X), staticToY(28), staticToZ(MID_Z)]),
  }),
  Object.freeze({
    id: 'niche_ward_crystal',
    node: 'niche_ward_crystal',
    label: '安全区符文碑晶核',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.65,
    pivot: Object.freeze([staticToX(MID_X), staticToY(24), staticToZ(BODY_Z0 + 8)]),
  }),
  Object.freeze({
    id: 'niche_portal_lantern',
    node: 'niche_portal_lantern',
    label: '石龛券顶悬灯',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    angleRad: 0.16,
    speed: 1.05,
    pivot: Object.freeze([staticToX(MID_X), staticToY(42), staticToZ(BODY_Z1 + 1)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'campfire_cauldron_socket',
      part: 'niche_hanging_cauldron',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 16) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(18), z: staticToZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(MID_Z + 20) }) }),
    }),
    Object.freeze({
      id: 'ward_stele_socket',
      part: 'niche_ward_crystal',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z0 + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(24), z: staticToZ(BODY_Z0 + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z0 + 22) }) }),
    }),
    Object.freeze({
      id: 'supply_crate_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(96), y: staticToY(PLINTH_TOP + 1), z: staticToZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(104), y: staticToY(PLINTH_TOP + 8), z: staticToZ(36) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(92), y: staticToY(PLINTH_TOP + 1), z: staticToZ(48) }) }),
    }),
    Object.freeze({
      id: 'water_cistern_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(44), y: staticToY(PLINTH_TOP + 1), z: staticToZ(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(36), y: staticToY(15), z: staticToZ(88) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 1), z: staticToZ(90) }) }),
    }),
    Object.freeze({
      id: 'portal_lantern_socket',
      part: 'niche_portal_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(36), z: staticToZ(BODY_Z1 + 1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 14) }) }),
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
      at: Object.freeze([staticToX(MID_X), staticToY(18), staticToZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'safehouse_ward_station',
      kind: 'station',
      domain: 'labyrinth_sanctuary_ward',
      node: 'niche_ward_crystal',
      socket: 'ward_stele_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(24), staticToZ(BODY_Z0 + 8)]),
    }),
    Object.freeze({
      id: 'expedition_supply_storage',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ration', 'firewood', 'herb', 'water', 'tool']),
      socket: 'supply_crate_socket',
      at: Object.freeze([staticToX(104), staticToY(PLINTH_TOP + 8), staticToZ(36)]),
    }),
    Object.freeze({
      id: 'purified_water_station',
      kind: 'station',
      domain: 'water_refill',
      socket: 'water_cistern_socket',
      at: Object.freeze([staticToX(36), staticToY(15), staticToZ(88)]),
    }),
    Object.freeze({
      id: 'niche_portal_light',
      kind: 'light',
      node: 'niche_portal_lantern',
      socket: 'portal_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(36), staticToZ(BODY_Z1 + 1)]),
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
  waterLayout,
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
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 2), staticToZ(BODY_Z1 - 4)]),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_niche_arch_portal',
      facing: '+Z',
      widthMeters: r3((PORTAL_X1 - PORTAL_X0) * VS),
      heightMeters: r3(PORTAL_H * VS),
      center: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 18), staticToZ(BODY_Z1)]),
    }),
  ]),
  levels: Object.freeze([
    Object.freeze({
      id: 'sanctuary_flagstone_floor',
      floorY: staticToY(PLINTH_TOP + 1),
      bounds: Object.freeze({
        min: Object.freeze([staticToX(BODY_X0 + 4), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z0 + 4)]),
        max: Object.freeze([staticToX(BODY_X1 - 4), staticToY(PLATE_Y - 4), staticToZ(BODY_Z1 - 4)]),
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
  stoneTrim: 0x9aa0a3,
  mossDark: 0x364a37,
  mossMid: 0x4b634a,
  slateDark: 0x2f3842,
  slateMid: 0x434f5c,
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

function buildPlinthAndEntrySteps(g, isFar) {
  // Grounded labyrinth stone pad defining exact tight bbox [EXT_X0..EXT_X1, EXT_Z0..EXT_Z1]
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, GRADE + 1, EXT_Z1, 'ashlar', PAL.stoneDark);
  fillBox(g, EXT_X0 + 2, GRADE + 1, EXT_Z0 + 2, EXT_X1 - 2, GRADE + 2, EXT_Z1 - 2, 'ashlar', PAL.stoneMid);

  // Main raised dressed-stone sanctuary plinth (y = 0..6, walkable at 0.56m)
  fillBox(g, BODY_X0 - 10, GRADE, BODY_Z0 - 8, BODY_X1 + 10, PLINTH_TOP, BODY_Z1 + 12, 'ashlar', PAL.stoneMid);
  // Mossy coping trim around plinth base
  if (!isFar) {
    fillBox(g, BODY_X0 - 11, GRADE + 2, BODY_Z0 - 9, BODY_X0 - 9, GRADE + 4, BODY_Z1 + 13, 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X1 + 9, GRADE + 2, BODY_Z0 - 9, BODY_X1 + 11, GRADE + 4, BODY_Z1 + 13, 'ashlar', PAL.mossDark);
    fillBox(g, BODY_X0 - 11, GRADE + 2, BODY_Z0 - 9, BODY_X1 + 11, GRADE + 4, BODY_Z0 - 7, 'ashlar', PAL.mossDark);
  }
  // Smooth flagstone interior paving with dark stone border
  fillBox(g, BODY_X0 + 2, PLINTH_TOP, BODY_Z0 + 2, BODY_X1 - 2, PLINTH_TOP, BODY_Z1 - 2, 'ashlar', PAL.stoneLight);
  fillBox(g, MID_X - 14, PLINTH_TOP, MID_Z - 14, MID_X + 14, PLINTH_TOP, MID_Z + 14, 'ashlar', PAL.stoneDark);

  // Broad +Z stepped stone entrance staircase (z = 124..134, 4 clean steps from y = 6 down to y = 2)
  for (let s = 0; s < 4; s += 1) {
    const z0 = 124 + s * 3;
    const z1 = Math.min(EXT_Z1 - 1, z0 + 2);
    const yTop = PLINTH_TOP - s;
    fillBox(g, PORTAL_X0 - 2, GRADE + 1, z0, PORTAL_X1 + 2, yTop, z1, 'ashlar', PAL.stoneTrim);
  }
  // Flanking low stone entry curb cheek-walls with mossy caps
  for (const cx of [PORTAL_X0 - 5, PORTAL_X1 + 3]) {
    fillBox(g, cx, GRADE + 1, 120, cx + 2, PLINTH_TOP + 4, 132, 'ashlar', PAL.stoneDark);
    fillBox(g, cx, PLINTH_TOP + 5, 120, cx + 2, PLINTH_TOP + 5, 132, 'ashlar', PAL.stoneTrim);
  }
}

function buildFourStoneFacades(g, isFar) {
  const y0 = PLINTH_TOP + 1;
  const wallT = 5;

  // Thick dressed-stone fortress niche perimeter walls (y = 7..56)
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0, y0, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X1 - wallT + 1, y0, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.stoneMid);

  // Heavy lower dado plinth & upper string-course cornice wrapping all 4 walls
  fillBox(g, BODY_X0 - 2, y0, BODY_Z0 - 2, BODY_X1 + 2, y0 + 10, BODY_Z0, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 2, y0, BODY_Z1, BODY_X1 + 2, y0 + 10, BODY_Z1 + 2, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X0 - 2, y0, BODY_Z0 - 2, BODY_X0, y0 + 10, BODY_Z1 + 2, 'ashlar', PAL.stoneDark);
  fillBox(g, BODY_X1, y0, BODY_Z0 - 2, BODY_X1 + 2, y0 + 10, BODY_Z1 + 2, 'ashlar', PAL.stoneDark);

  for (const bandY of isFar ? [PLATE_Y] : [y0 + 11, 38, PLATE_Y - 1, PLATE_Y]) {
    fillBox(g, BODY_X0 - 2, bandY, BODY_Z0 - 2, BODY_X1 + 2, bandY, BODY_Z0, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X0 - 2, bandY, BODY_Z1, BODY_X1 + 2, bandY, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X0 - 2, bandY, BODY_Z0 - 2, BODY_X0, bandY, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
    fillBox(g, BODY_X1, bandY, BODY_Z0 - 2, BODY_X1 + 2, bandY, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
  }

  // Stepped corner stone piers & mossy vertical buttresses on all 4 facades
  const cornerPiers = [
    [BODY_X0 - 3, BODY_Z0 - 3],
    [BODY_X1 - 2, BODY_Z0 - 3],
    [BODY_X0 - 3, BODY_Z1 - 2],
    [BODY_X1 - 2, BODY_Z1 - 2],
  ];
  for (const [px, pz] of cornerPiers) {
    fillBox(g, px, GRADE + 1, pz, px + 5, PLATE_Y + 3, pz + 5, 'ashlar', PAL.stoneLight);
    if (!isFar) {
      fillBox(g, px - 1, y0, pz - 1, px + 6, y0 + 14, pz + 6, 'ashlar', PAL.mossMid);
    }
  }
  // Intermediate North/West/East stepped buttresses
  for (const bx of [54, 90]) {
    fillBox(g, bx - 2, GRADE + 1, BODY_Z0 - 5, bx + 2, 34, BODY_Z0, 'ashlar', PAL.stoneDark);
    fillBox(g, bx - 1, 35, BODY_Z0 - 3, bx + 1, PLATE_Y, BODY_Z0, 'ashlar', PAL.stoneLight);
  }
  for (const bz of [48, 88]) {
    fillBox(g, BODY_X0 - 4, GRADE + 1, bz - 2, BODY_X0, 36, bz + 2, 'ashlar', PAL.stoneDark);
    fillBox(g, BODY_X1, GRADE + 1, bz - 2, BODY_X1 + 4, 36, bz + 2, 'ashlar', PAL.stoneDark);
  }

  // 1. Carve wide South (+Z) stepped-arch sanctuary portal (clearBox!)
  clearBox(g, PORTAL_X0, y0, BODY_Z1 - wallT - 1, PORTAL_X1, y0 + PORTAL_H - 8, BODY_Z1 + 3);
  for (let x = PORTAL_X0; x <= PORTAL_X1; x += 1) {
    const dx = (x - MID_X) / ((PORTAL_X1 - PORTAL_X0) * 0.5);
    const archRise = Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
    clearBox(g, x, y0 + PORTAL_H - 8, BODY_Z1 - wallT - 1, x, y0 + PORTAL_H - 8 + archRise, BODY_Z1 + 3);
    // Dressed stone voussoir arch ring
    fillBox(g, x, y0 + PORTAL_H - 7 + archRise, BODY_Z1 - wallT + 1, x, y0 + PORTAL_H - 4 + archRise, BODY_Z1 + 2, 'ashlar', PAL.stoneTrim);
  }
  // Keystone relief & iron lantern hook at arch crown
  fillBox(g, MID_X - 2, y0 + PORTAL_H + 1, BODY_Z1 - 2, MID_X + 2, y0 + PORTAL_H + 5, BODY_Z1 + 3, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X - 1, 42, BODY_Z1, MID_X + 1, 44, BODY_Z1 + 2, 'metal', PAL.ironDark, MAT_METAL);
  // Flanking stone portal pilasters
  fillBox(g, PORTAL_X0 - 4, y0, BODY_Z1 - 3, PORTAL_X0 - 1, y0 + PORTAL_H - 4, BODY_Z1 + 3, 'ashlar', PAL.stoneLight);
  fillBox(g, PORTAL_X1 + 1, y0, BODY_Z1 - 3, PORTAL_X1 + 4, y0 + PORTAL_H - 4, BODY_Z1 + 3, 'ashlar', PAL.stoneLight);

  // Twin glowing wrought-iron wall sconces flanking South portal (emissive_glow 3x3x3)
  for (const lx of [PORTAL_X0 - 6, PORTAL_X1 + 6]) {
    fillBox(g, lx - 1, 31, BODY_Z1, lx + 1, 33, BODY_Z1 + 5, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, 29, BODY_Z1 + 3, lx + 2, 30, BODY_Z1 + 7, 'metal', PAL.brassTrim, MAT_METAL);
    fillBox(g, lx - 1, 26, BODY_Z1 + 4, lx + 1, 28, BODY_Z1 + 6, 'metal', PAL.lanternAmber, MAT_GLOW);
    fillBox(g, lx - 2, 25, BODY_Z1 + 3, lx + 2, 25, BODY_Z1 + 7, 'metal', PAL.ironDark, MAT_METAL);
  }

  // 2. Carve 8 iron-mullioned arched labyrinth windows (2 per facade)
  const carveWindowZ = (cx, wallZ, outDir) => {
    const zMin = outDir > 0 ? wallZ - wallT : wallZ - 1;
    const zMax = outDir > 0 ? wallZ + 2 : wallZ + wallT;
    clearBox(g, cx - 5, 24, zMin, cx + 5, 39, zMax);
    fillBox(g, cx - 6, 23, zMin, cx + 6, 24, zMax, 'ashlar', PAL.stoneTrim);
    fillBox(g, cx - 6, 39, zMin, cx + 6, 41, zMax, 'ashlar', PAL.stoneTrim);
    fillBox(g, cx - 6, 24, wallZ - 1, cx - 5, 39, wallZ + outDir, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, cx + 5, 24, wallZ - 1, cx + 6, 39, wallZ + outDir, 'metal', PAL.ironDark, MAT_METAL);
    if (!isFar) {
      fillBox(g, cx, 24, wallZ, cx, 39, wallZ, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, cx - 5, 31, wallZ, cx + 5, 31, wallZ, 'metal', PAL.ironDark, MAT_METAL);
    }
  };
  const carveWindowX = (cz, wallX, outDir) => {
    const xMin = outDir > 0 ? wallX - wallT : wallX - 1;
    const xMax = outDir > 0 ? wallX + 2 : wallX + wallT;
    clearBox(g, xMin, 24, cz - 5, xMax, 39, cz + 5);
    fillBox(g, xMin, 23, cz - 6, xMax, 24, cz + 6, 'ashlar', PAL.stoneTrim);
    fillBox(g, xMin, 39, cz - 6, xMax, 41, cz + 6, 'ashlar', PAL.stoneTrim);
    fillBox(g, wallX - 1, 24, cz - 6, wallX + outDir, 39, cz - 5, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, wallX - 1, 24, cz + 5, wallX + outDir, 39, cz + 6, 'metal', PAL.ironDark, MAT_METAL);
    if (!isFar) {
      fillBox(g, wallX, 24, cz, wallX, 39, cz, 'metal', PAL.ironDark, MAT_METAL);
      fillBox(g, wallX, 31, cz - 5, wallX, 31, cz + 5, 'metal', PAL.ironDark, MAT_METAL);
    }
  };

  // South flanking windows (#1, #2)
  carveWindowZ(39, BODY_Z1, 1);
  carveWindowZ(105, BODY_Z1, 1);
  // North flanking windows (#3, #4)
  carveWindowZ(40, BODY_Z0, -1);
  carveWindowZ(104, BODY_Z0, -1);
  // West windows (#5, #6)
  carveWindowX(37, BODY_X0, -1);
  carveWindowX(99, BODY_X0, -1);
  // East windows (#7, #8)
  carveWindowX(37, BODY_X1, 1);
  carveWindowX(99, BODY_X1, 1);

  // Exterior banner brackets above South portal & side windows (supporting clothParts)
  for (const bx of [39, 105]) {
    fillBox(g, bx - 6, 44, BODY_Z1, bx + 6, 45, BODY_Z1 + 3, 'metal', PAL.ironDark, MAT_METAL);
  }
  fillBox(g, BODY_X0 - 4, 44, 62, BODY_X0, 45, 74, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, BODY_X1, 44, 62, BODY_X1 + 4, 45, 74, 'metal', PAL.ironDark, MAT_METAL);
}

function buildRockShieldRoofAndHollowChimney(g, isFar) {
  // Heavy corbelled rock-shield stone & slate pyramid roof (y = 56..84)
  for (let step = 0; step <= 14; step += 1) {
    const y0 = PLATE_Y + step * 2;
    const inset = step * 3;
    const x0 = BODY_X0 - 4 + inset;
    const x1 = BODY_X1 + 4 - inset;
    const z0 = BODY_Z0 - 4 + inset;
    const z1 = BODY_Z1 + 4 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const hex = step % 2 === 0 ? PAL.slateDark : PAL.slateMid;
    fillBox(g, x0, y0, z0, x1, y0 + 1, z1, 'ashlar', hex);
    // Hollow vaulted underside inside sanctuary
    if (x0 + 5 < x1 - 5 && z0 + 5 < z1 - 5 && y0 < ROOF_TOP - 4) {
      clearBox(g, x0 + 5, y0, z0 + 5, x1 - 5, y0 + 1, z1 - 5);
    }
  }

  // Mossy stone parapet crenellations & corner rock-shield finials at eave line
  const finCoords = [
    [BODY_X0 - 3, BODY_Z0 - 3],
    [BODY_X1 + 1, BODY_Z0 - 3],
    [BODY_X0 - 3, BODY_Z1 + 1],
    [BODY_X1 + 1, BODY_Z1 + 1],
  ];
  for (const [fx, fz] of finCoords) {
    fillBox(g, fx, PLATE_Y + 1, fz, fx + 2, PLATE_Y + 7, fz + 2, 'ashlar', PAL.stoneTrim);
    fillBox(g, fx, PLATE_Y + 8, fz, fx + 2, PLATE_Y + 9, fz + 2, 'metal', PAL.brassTrim, MAT_METAL);
  }

  // Central Suspended Stone Smoke Hood (y = 40..58) & Tall Hollow Chimney Stack (y = 58..110)
  // Supported by 4 stone-and-iron vault ribs bridging solidly to the inner wall piers
  if (!isFar) {
    fillBox(g, BODY_X0 + 3, 52, MID_Z - 1, BODY_X1 - 3, 54, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
    fillBox(g, MID_X - 1, 52, BODY_Z0 + 3, MID_X + 1, 54, BODY_Z1 - 3, 'metal', PAL.ironDark, MAT_METAL);
  }
  // Stepped inverted funnel smoke hood above central campfire (y = 40..56)
  for (let h = 0; h < 8; h += 1) {
    const r = 13 - Math.floor(h * 0.7);
    const y = 40 + h * 2;
    fillBox(g, MID_X - r, y, MID_Z - r, MID_X + r, y + 1, MID_Z + r, 'ashlar', h === 0 ? PAL.ironDark : PAL.stoneDark);
    clearBox(g, MID_X - r + 3, y, MID_Z - r + 3, MID_X + r - 3, y + 1, MID_Z + r - 3);
  }
  // Tall dressed-stone central chimney shaft rising above roof peak (y = 56..110)
  fillBox(g, MID_X - 8, 56, MID_Z - 8, MID_X + 8, CHIMNEY_TOP - 6, MID_Z + 8, 'ashlar', PAL.stoneMid);
  // Iron tension bands around chimney stack
  for (const by of [86, 96]) {
    fillBox(g, MID_X - 9, by, MID_Z - 9, MID_X + 9, by + 1, MID_Z + 9, 'metal', PAL.ironDark, MAT_METAL);
  }
  // Chimney smoke-vent cap with 4 arched side exhaust ports (y = 104..110)
  fillBox(g, MID_X - 10, CHIMNEY_TOP - 2, MID_Z - 10, MID_X + 10, CHIMNEY_TOP, MID_Z + 10, 'ashlar', PAL.slateDark);
  fillBox(g, MID_X - 8, CHIMNEY_TOP - 6, MID_Z - 8, MID_X - 5, CHIMNEY_TOP - 2, MID_Z - 5, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X + 5, CHIMNEY_TOP - 6, MID_Z - 8, MID_X + 8, CHIMNEY_TOP - 2, MID_Z - 5, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X - 8, CHIMNEY_TOP - 6, MID_Z + 5, MID_X - 5, CHIMNEY_TOP - 2, MID_Z + 8, 'ashlar', PAL.stoneTrim);
  fillBox(g, MID_X + 5, CHIMNEY_TOP - 6, MID_Z + 5, MID_X + 8, CHIMNEY_TOP - 2, MID_Z + 8, 'ashlar', PAL.stoneTrim);

  // TRUE hollow vertical flue from smoke hood opening (y = 40) straight through to chimney vents (y = 107)
  clearBox(g, MID_X - 4, 40, MID_Z - 4, MID_X + 4, CHIMNEY_TOP - 3, MID_Z + 4);
  clearBox(g, MID_X - 9, CHIMNEY_TOP - 6, MID_Z - 4, MID_X + 9, CHIMNEY_TOP - 3, MID_Z + 4);
  clearBox(g, MID_X - 4, CHIMNEY_TOP - 6, MID_Z - 9, MID_X + 4, CHIMNEY_TOP - 3, MID_Z + 9);
}

function buildWaterContainersAndExteriorAlcoves(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. West Exterior Dry-Cavity Underground Seepage Cistern (x = 10..24, z = 54..82, y = 7..15)
  fillBox(g, 10, y0, 54, 24, 15, 82, 'ashlar', PAL.stoneLight);
  fillBox(g, 10, 14, 54, 24, 15, 82, 'ashlar', PAL.mossMid);
  // Carved dry interior cavity (waterLayout v2 fills this; ZERO baked voxel water)
  clearBox(g, 12, 9, 56, 22, 16, 80);
  fillBox(g, 12, 7, 56, 22, 8, 80, 'ashlar', PAL.stoneDark);
  // Stone seepage gargoyle spout projecting from West wall into cistern
  fillBox(g, 20, 18, 66, BODY_X0, 21, 70, 'ashlar', PAL.stoneTrim);

  // 2. Interior Dry-Cavity Iron-Hooped Purified Water Barrel (x = 31..41, z = 83..93, y = 7..16)
  fillBox(g, 31, y0, 83, 41, 16, 93, 'timber', PAL.oakDark);
  fillBox(g, 31, 9, 83, 41, 9, 93, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 31, 14, 83, 41, 14, 93, 'metal', PAL.ironDark, MAT_METAL);
  clearBox(g, 33, 9, 85, 39, 17, 91);

  // 3. East Exterior Covered Dry-Firewood Stack (x = 119..126, z = 54..82)
  fillBox(g, BODY_X1, y0, 54, 126, 20, 56, 'timber', PAL.oakDark);
  fillBox(g, BODY_X1, y0, 80, 126, 20, 82, 'timber', PAL.oakDark);
  fillBox(g, BODY_X1, 21, 53, 127, 22, 83, 'ashlar', PAL.slateMid);
  if (!isFar) {
    for (let ly = y0; ly <= 17; ly += 3) {
      fillBox(g, BODY_X1 + 1, ly, 58, 125, ly + 1, 78, 'timber', ly % 2 === 0 ? PAL.oakMid : PAL.oakLight);
    }
  }
}

function buildInteriorCampfireWardAndSupplies(g, isFar) {
  const y0 = PLINTH_TOP + 1;

  // 1. Central Ringed Campfire Hearth (x = 64..80, z = 60..76)
  for (let z = MID_Z - 8; z <= MID_Z + 8; z += 1) {
    for (let x = MID_X - 8; x <= MID_X + 8; x += 1) {
      const dist = Math.hypot(x - MID_X, z - MID_Z);
      if (dist >= 5.5 && dist <= 8.2) {
        fillBox(g, x, y0, z, x, y0 + 3, z, 'ashlar', PAL.stoneMid);
      } else if (dist < 5.5) {
        fillBox(g, x, y0, z, x, y0, z, 'ashlar', PAL.stoneDark);
      }
    }
  }
  // Glowing campfire charcoal ember core (emissive_glow 5x3x5) + charred logs
  fillBox(g, MID_X - 2, y0 + 1, MID_Z - 2, MID_X + 2, y0 + 3, MID_Z + 2, 'metal', PAL.emberCore, MAT_GLOW);
  fillBox(g, MID_X - 4, y0 + 1, MID_Z - 1, MID_X + 4, y0 + 2, MID_Z + 1, 'timber', PAL.oakDark);
  fillBox(g, MID_X - 1, y0 + 1, MID_Z - 4, MID_X + 1, y0 + 2, MID_Z + 4, 'timber', PAL.oakDark);
  // Forged-iron arched campfire crane frame spanning across fire ring (supporting hanging cauldron at y = 28)
  fillBox(g, MID_X - 9, y0, MID_Z - 1, MID_X - 8, 29, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, MID_X + 8, y0, MID_Z - 1, MID_X + 9, 29, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, MID_X - 9, 28, MID_Z - 1, MID_X + 9, 29, MID_Z + 1, 'metal', PAL.ironDark, MAT_METAL);

  // 2. North Safe-Zone Rune Ward Stele Alcove (x = 64..80, z = 28..35)
  fillBox(g, MID_X - 8, y0, BODY_Z0 + 4, MID_X + 8, 15, BODY_Z0 + 12, 'ashlar', PAL.stoneDark);
  fillBox(g, MID_X - 6, 16, BODY_Z0 + 5, MID_X + 6, 17, BODY_Z0 + 11, 'ashlar', PAL.stoneTrim);
  // Twin stone & brass ward pillars framing the rotating rune crystal
  fillBox(g, MID_X - 6, 18, BODY_Z0 + 6, MID_X - 4, 34, BODY_Z0 + 10, 'ashlar', PAL.stoneLight);
  fillBox(g, MID_X + 4, 18, BODY_Z0 + 6, MID_X + 6, 34, BODY_Z0 + 10, 'ashlar', PAL.stoneLight);
  fillBox(g, MID_X - 6, 34, BODY_Z0 + 5, MID_X + 6, 36, BODY_Z0 + 11, 'metal', PAL.brassTrim, MAT_METAL);
  // Backlit static rune tablet inlay behind kinetic crystal (emissive_rune 4x6x2)
  fillBox(g, MID_X - 2, 21, BODY_Z0 + 4, MID_X + 2, 27, BODY_Z0 + 5, 'metal', PAL.runeCyan, MAT_RUNE);

  if (isFar) return;

  // 3. North-East Expedition Supply Crates & Ration Shelf (x = 94..112, z = 30..44)
  fillBox(g, 96, y0, 30, 111, y0 + 9, 41, 'timber', PAL.crateSand);
  fillBox(g, 96, y0 + 3, 30, 111, y0 + 4, 41, 'timber', PAL.oakDark);
  fillBox(g, 98, y0 + 10, 31, 107, y0 + 16, 38, 'timber', PAL.oakLight);
  // Leather waterskins & herb bundles on top of crate
  fillBox(g, 108, y0 + 10, 32, 111, y0 + 13, 36, 'timber', PAL.leatherWarm);

  // 4. North-West Dry Firewood Box & Stone Rest Bench (x = 32..50, z = 30..44)
  fillBox(g, 32, y0, 30, 48, y0 + 8, 40, 'timber', PAL.oakMid);
  fillBox(g, 34, y0 + 9, 32, 46, y0 + 11, 38, 'timber', PAL.oakLight);
  // Twin stone expedition benches flanking the campfire
  fillBox(g, 44, y0, 60, 50, y0 + 5, 76, 'ashlar', PAL.stoneTrim);
  fillBox(g, 94, y0, 60, 100, y0 + 5, 76, 'ashlar', PAL.stoneTrim);
}

// =========================================================================
// Kinetic Submesh Builders (Strictly Pivot-Centered, Zero Double Offset)
// =========================================================================

function buildHangingCauldronGrid() {
  // Cast-iron cauldron hanging from chain hook at top center (6, 12, 6)
  const g = new VoxelCraftGrid(13, 14, 13, { voxelSizeMeters: VS });
  // Iron suspension chain (y = 8..12)
  fillBox(g, 6, 8, 6, 6, 12, 6, 'metal', PAL.ironMid, MAT_METAL);
  // Bail handle arch (y = 7..8)
  fillBox(g, 3, 7, 6, 9, 8, 6, 'metal', PAL.ironDark, MAT_METAL);
  // Rounded cast-iron cauldron belly (y = 1..6, x/z = 2..10)
  fillBox(g, 3, 1, 3, 9, 2, 9, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 2, 3, 2, 10, 5, 10, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 6, 3, 9, 6, 9, 'metal', PAL.brassTrim, MAT_METAL);
  // Simmering stew surface inside rim
  clearBox(g, 4, 5, 4, 8, 6, 8);
  fillBox(g, 4, 4, 4, 8, 4, 8, 'metal', PAL.bannerOchre);
  return g;
}

function buildWardCrystalGrid() {
  // Floating/spindle labyrinth safe-zone ward prism with emissive_rune core (centered at y = 5)
  const g = new VoxelCraftGrid(9, 11, 9, { voxelSizeMeters: VS });
  fillBox(g, 4, 1, 4, 4, 9, 4, 'metal', PAL.brassTrim, MAT_METAL);
  fillBox(g, 3, 2, 3, 5, 8, 5, 'metal', PAL.runeCyan, MAT_RUNE);
  fillBox(g, 2, 4, 2, 6, 6, 6, 'metal', PAL.runeCyan, MAT_RUNE);
  fillBox(g, 3, 5, 3, 5, 5, 5, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

function buildPortalLanternGrid() {
  // Forged-iron expedition lantern with emissive_glow core hanging from top ring (4, 9, 4)
  const g = new VoxelCraftGrid(9, 11, 9, { voxelSizeMeters: VS });
  fillBox(g, 4, 8, 4, 4, 9, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 2, 7, 2, 6, 7, 6, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 3, 3, 3, 5, 6, 5, 'metal', PAL.lanternAmber, MAT_GLOW);
  for (const lx of [2, 6]) {
    for (const lz of [2, 6]) {
      fillBox(g, lx, 3, lz, lx, 6, lz, 'metal', PAL.ironDark, MAT_METAL);
    }
  }
  fillBox(g, 2, 2, 2, 6, 2, 6, 'metal', PAL.brassTrim, MAT_METAL);
  return g;
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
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
      position: [map.toX(39), map.toY(31.5), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
    {
      id: 'south_window_east',
      position: [map.toX(105), map.toY(31.5), map.toZ(BODY_Z1 - 1.5)],
      rotation: [0, 0, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
    {
      id: 'north_window_west',
      position: [map.toX(40), map.toY(31.5), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xcbe8f0,
      opacity: 0.4,
    },
    {
      id: 'north_window_east',
      position: [map.toX(104), map.toY(31.5), map.toZ(BODY_Z0 + 1.5)],
      rotation: [0, Math.PI, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xcbe8f0,
      opacity: 0.4,
    },
    {
      id: 'west_window_north',
      position: [map.toX(BODY_X0 + 1.5), map.toY(31.5), map.toZ(37)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'west_window_south',
      position: [map.toX(BODY_X0 + 1.5), map.toY(31.5), map.toZ(99)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xd4ecee,
      opacity: 0.4,
    },
    {
      id: 'east_window_north',
      position: [map.toX(BODY_X1 - 1.5), map.toY(31.5), map.toZ(37)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
    {
      id: 'east_window_south',
      position: [map.toX(BODY_X1 - 1.5), map.toY(31.5), map.toZ(99)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(10 * VS), r3(15 * VS)],
      tint: 0xffdfad,
      opacity: 0.42,
    },
  ];

  // 4 Expedition Shelter Banners & Flank Drapes (2-element positive size, valid pin: 'top')
  const clothParts = [
    {
      id: 'south_guild_banner_west',
      position: [map.toX(39), map.toY(44), map.toZ(BODY_Z1 + 2.5)],
      rotation: [0, 0, 0],
      size: [r3(10 * VS), r3(14 * VS)],
      tint: PAL.bannerRust,
      pin: 'top',
    },
    {
      id: 'south_guild_banner_east',
      position: [map.toX(105), map.toY(44), map.toZ(BODY_Z1 + 2.5)],
      rotation: [0, 0, 0],
      size: [r3(10 * VS), r3(14 * VS)],
      tint: PAL.bannerRust,
      pin: 'top',
    },
    {
      id: 'west_cistern_drape',
      position: [map.toX(BODY_X0 - 3), map.toY(44), map.toZ(68)],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(14 * VS)],
      tint: PAL.bannerOchre,
      pin: 'top',
    },
    {
      id: 'east_supply_drape',
      position: [map.toX(BODY_X1 + 3), map.toY(44), map.toZ(68)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [r3(12 * VS), r3(14 * VS)],
      tint: PAL.bannerOchre,
      pin: 'top',
    },
  ];

  const cauldronWorldPos = [map.toX(MID_X), map.toY(28), map.toZ(MID_Z)];
  const crystalWorldPos = [map.toX(MID_X), map.toY(24), map.toZ(BODY_Z0 + 8)];
  const lanternWorldPos = [map.toX(MID_X), map.toY(42), map.toZ(BODY_Z1 + 1)];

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
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach 3 pivot-centered separable kinetic submeshes (ZERO double offset)
  const gCauldron = buildHangingCauldronGrid();
  const gCrystal = buildWardCrystalGrid();
  const gLantern = buildPortalLanternGrid();

  // Cauldron spans y = 1..12 (height 12 above minY = 1 -> top hook at +12, so offCellsY = 12)
  const cauldronNode = buildKineticChild('niche_hanging_cauldron', gCauldron, 0, 12, 0, cauldronWorldPos, lodLevel);
  // Ward crystal spans y = 1..9 (height 9 above minY = 1 -> center at +4.5)
  const crystalNode = buildKineticChild('niche_ward_crystal', gCrystal, 0, 4.5, 0, crystalWorldPos, lodLevel);
  // Portal lantern spans y = 2..9 (height 8 above minY = 2 -> top ring at +8)
  const lanternNode = buildKineticChild('niche_portal_lantern', gLantern, 0, 8, 0, lanternWorldPos, lodLevel);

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
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
