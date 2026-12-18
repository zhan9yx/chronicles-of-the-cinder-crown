/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_housing_cottage_t1.js
 * Phase 4 Stage 2 Building Upgrade (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c7_town_housing_cottage_t1` (领地城镇民居木石农舍一阶 / Settler Homestead Cottage T1)
 *
 * Cozy Tier-1 1.5-story stone-and-timber settler homestead cottage at 0.0625m voxel craft:
 *  - Grounded stone-and-earth homestead pad (`bufMinY === 0`, `groundOffsetY === 0`) with
 *    dressed-stone plinth dado, alternating corner quoins, `ArchitecturalRelief` stepped
 *    corner pilasters and arched doorway/window hoods, and warm lime-plaster half-timber walls.
 *  - Front (+Z) gabled timber entry porch with stone steps, swaying forged-iron porch lantern
 *    (`cottage_porch_lantern`, `emissive_glow >= 2x2x2`), hinged oak front door
 *    (`cottage_front_door`, `mode: 'actuator', travel: 'rotate'`), porch curtain (`clothParts`),
 *    and split-rail vegetable garden bed.
 *  - West (-X) exterior dressed-stone fireplace & tall hollow-flue chimney with glowing hearth
 *    fire logs (`emissive_glow >= 2x2x2`); East (+X) lean-to firewood shed stocked with split logs;
 *    Rear (-Z) backyard drying laundry line (`clothParts`).
 *  - Steep solid pitched blue-grey slate roof with front and rear gabled dormers (`glassPanes: 8`),
 *    sage-green window shutters, and blooming window flower boxes.
 *  - Enterable 1.5-story interior: 1F hearth living room, oak dining table, sideboard chest,
 *    solid walkable oak staircase climbing to the open-railed sleeping loft with twin settler beds.
 *  - Lazy top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`,
 *    `furnishingMeta`, `kineticParts`, `build`) with `ctx?.inspectGrid?.(g, 'root')` via `finish()`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_housing_cottage_t1';

const VS = 0.0625;
const GRID_W = 196;
const GRID_H = 146;
const GRID_D = 180;

// Symmetrical outer grounded homestead pad
const EXT_X0 = 10;
const EXT_X1 = 184;
const EXT_Z0 = 13;
const EXT_Z1 = 166;

// Main cottage body footprint
const BODY_X0 = 33;
const BODY_X1 = 151;
const BODY_Z0 = 33;
const BODY_Z1 = 128;
const MID_X = 92;

const GRADE = 0;
const APRON_TOP = 3; // 0.1875m yard pad
const FLOOR1_TOP = 8; // 0.50m interior 1F floor
const LOFT_Y = 56; // 3.50m 1.5F sleeping loft deck
const PLATE = 82; // 5.125m roof eaves wall plate
const RIDGE_Y = 125; // 7.8125m roof ridge peak

const DOOR_X0 = 82;
const DOOR_X1 = 102;
const DOOR_H = 38; // gy 9..46 (2.375m clear height)

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 97.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 90.0
const staticToX = (gx) => +((gx - TIGHT_CX) * VS).toFixed(4);
const staticToY = (gy) => +(gy * VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * VS).toFixed(4);

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const DOOR_NODE = 'cottage_front_door';
const LANTERN_NODE = 'cottage_porch_lantern';

// Warm Stone, Lime-Plaster, Seasoned Oak & Blue-Slate Homestead Palette
const PAL = Object.freeze({
  stoneDeep: 0x524d45,
  stoneMid: 0x70695f,
  stoneWarm: 0x7e766b,
  stoneLight: 0x8b8377,
  quoin: 0xa1998c,
  paving: 0x7a7368,
  soilDark: 0x4b3829,
  plaster: 0xe2d6be,
  plasterWarm: 0xd9cbb1,
  plasterShade: 0xd0c2a7,
  oakDark: 0x432918,
  oakMid: 0x623e24,
  oakLight: 0x8d5e39,
  plank: 0xa8764a,
  endgrain: 0xc9935c,
  slateTile: 0x465867,
  slateMid: 0x3c4d5b,
  slateDark: 0x33424f,
  shutterGreen: 0x456553,
  ironDark: 0x323840,
  bronze: 0xc39342,
  foliage: 0x4c7e49,
  bloomRed: 0xc94d45,
  bloomGold: 0xe6bb45,
  quiltWarm: 0x9f4a38,
  linen: 0xe6dbc4,
  curtainBlue: 0x487085,
  windowGlass: 0xd7e7f2,
  hearthGlow: 0xff8632,
  lanternGlow: 0xffd77e,
});

const PAINTER_CACHE = new Map();
function getPainter(surface, hex) {
  const key = `${surface}:${hex}`;
  let fn = PAINTER_CACHE.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    PAINTER_CACHE.set(key, fn);
  }
  return fn;
}

// =========================================================================
// Top-Level Static Exports (No Synchronous Build Calls)
// =========================================================================

export const facadePlan = Object.freeze({
  a: BODY_X0,
  b: BODY_X1,
  c: BODY_Z0,
  d: BODY_Z1,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([staticToX(DOOR_X0 + 1), staticToY(FLOOR1_TOP + 1), staticToZ(BODY_Z1)]),
    angleRad: 1.52,
    speed: 1.4,
  }),
  Object.freeze({
    node: LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([staticToX(MID_X + 0.5), staticToY(58), staticToZ(146.5)]),
    amplitude: 0.14,
    speed: 1.15,
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'cottage_pantry_chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'cottage_front_door_socket',
      part: DOOR_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(148) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(BODY_Z1 + 4) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(BODY_Z1 - 10) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_hearth_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(56), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(81) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(45), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(81) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(61), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(81) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_dining_seat_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(95), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(95) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(95), y: staticToY(FLOOR1_TOP + 8), z: staticToZ(84) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(95), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_pantry_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(133), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(108) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(142), y: staticToY(FLOOR1_TOP + 8), z: staticToZ(108) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(128), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(108) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_porch_lantern_socket',
      part: LANTERN_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(151) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(54), z: staticToZ(146) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(156) }),
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cottage_entry_door',
      kind: 'station',
      domain: 'residence_entry',
      node: DOOR_NODE,
      socket: 'cottage_front_door_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(FLOOR1_TOP + 1), staticToZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'cottage_hearth_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'cottage_hearth_socket',
      at: Object.freeze([staticToX(45), staticToY(FLOOR1_TOP + 1), staticToZ(81)]),
    }),
    Object.freeze({
      id: 'cottage_dining_bench',
      kind: 'seat',
      socket: 'cottage_dining_seat_socket',
      at: Object.freeze([staticToX(95), staticToY(FLOOR1_TOP + 8), staticToZ(84)]),
    }),
    Object.freeze({
      id: 'cottage_pantry_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'grain', 'firewood', 'tool']),
      socket: 'cottage_pantry_socket',
      at: Object.freeze([staticToX(142), staticToY(FLOOR1_TOP + 8), staticToZ(108)]),
    }),
    Object.freeze({
      id: 'cottage_porch_beacon',
      kind: 'light',
      node: LANTERN_NODE,
      socket: 'cottage_porch_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(54), staticToZ(146)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 728,
  name: '领地城镇民居木石农舍一阶',
  nameEn: 'Settler Homestead Cottage',
  lore: '粗石勒脚与灰泥半木构筑成的一层半温馨农舍，门前搭遮雨木廊与菜畦木栅，东侧附披檐柴火棚，西墙立石砌生活壁炉与贯通烟道高囱，陡坡青瓦屋顶设双面老虎窗与花箱，可安顿四名新垦荒居民。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_housing_t1',
  stories: 2,
  plan: Object.freeze([BODY_X0, BODY_X1, BODY_Z0, BODY_Z1]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  doorW: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
  doorH: +(DOOR_H * VS).toFixed(4),
  tags: Object.freeze(['territory_kit', 'resident_housing', 'tier_1', 'settler_cottage', 'residential']),
  kit: Object.freeze({
    upgradeLineId: 'resident_housing',
    tier: 1,
    maxTier: 2,
    prerequisiteId: null,
    buildCostGp: 75,
    timberUnits: 24,
    stoneUnits: 10,
    ironUnits: 2,
    residentBeds: 4,
    jobSlots: 1,
    jobRoleTag: 'settler',
    defenseRating: 6,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  floors: 2,
  storyHeightsMeters: Object.freeze([
    +((LOFT_Y - FLOOR1_TOP) * VS).toFixed(4),
    +((PLATE - LOFT_Y) * VS).toFixed(4),
  ]),
  doorBaseY: staticToY(FLOOR1_TOP),
  doorClearanceMeters: Object.freeze({
    width: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
    height: +(DOOR_H * VS).toFixed(4),
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'cottage_south_porch_door',
      side: 'front',
      x: staticToX(MID_X),
      y: staticToY(FLOOR1_TOP + 1),
      z: staticToZ(BODY_Z1),
      clearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
      clearHeightM: +(DOOR_H * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cottage_living_room_1f',
      name: '一层起居厅与壁炉餐厨间',
      floor: 1,
      floorY: staticToY(FLOOR1_TOP + 1),
      ceilingY: staticToY(LOFT_Y),
      bounds: Object.freeze({
        min: Object.freeze({ x: staticToX(BODY_X0 + 5), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(BODY_Z0 + 5) }),
        max: Object.freeze({ x: staticToX(BODY_X1 - 5), y: staticToY(LOFT_Y), z: staticToZ(BODY_Z1 - 5) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_sleeping_loft',
      name: '一层半阁楼温馨睡铺',
      floor: 2,
      floorY: staticToY(LOFT_Y + 1),
      ceilingY: staticToY(PLATE + 15),
      bounds: Object.freeze({
        min: Object.freeze({ x: staticToX(BODY_X0 + 5), y: staticToY(LOFT_Y + 1), z: staticToZ(BODY_Z0 + 5) }),
        max: Object.freeze({ x: staticToX(BODY_X1 - 5), y: staticToY(PLATE + 15), z: staticToZ(79) }),
      }),
    }),
  ]),
});

// =========================================================================
// Voxel Geometry Helpers
// =========================================================================

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const quant = surface === 'ashlar' || surface === 'tile';
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    const sy = quant ? (y & ~1) : y;
    for (let z = za; z <= zb; z += 1) {
      const sz = quant ? (z & ~1) : z;
      for (let x = xa; x <= xb; x += 1) {
        const c = fn(quant ? (x & ~1) : x, sy, sz);
        if (mat) g.set(x, y, z, c, mat);
        else g.set(x, y, z, c);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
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

// Build separable kinetic child submesh strictly centered around local (0, 0, 0) - ZERO double offset.
function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = +(offCellsX * VS);
  const offY = +(offCellsY * VS);
  const offZ = +(offCellsZ * VS);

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

function addWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar, withFlowerBox = true, stamp = null) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  // Timber frame & sill
  fillBox(g, x0, y0, zIn, x0 + 1, y1, wallZ + outDir, 'timber', PAL.oakDark);
  fillBox(g, x1 - 1, y0, zIn, x1, y1, wallZ + outDir, 'timber', PAL.oakDark);
  fillBox(g, x0 - 1, y1, zIn, x1 + 1, y1 + 1, wallZ + outDir, 'timber', PAL.oakDark);
  fillBox(g, x0 - 1, y0 - 1, zIn, x1 + 1, y0, wallZ + outDir * 2, 'ashlar', PAL.quoin);
  // 6.25cm relief stone arch hood above ground-floor windows
  if (stamp && (x1 - x0) >= 12) {
    archRing(stamp, {
      center: Math.floor((x0 + x1) * 0.5),
      spring: y1 - 1,
      radius: Math.max(6, Math.floor((x1 - x0) * 0.5) + 1),
      thickness: 2,
      depth: 2,
      stone: getPainter('ashlar', PAL.quoin),
      joint: getPainter('ashlar', PAL.stoneDeep),
      key: getPainter('timber', PAL.oakDark),
    });
  }
  // Central vertical mullion & horizontal transom
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, mx, y0 + 1, wallZ - (outDir > 0 ? 1 : 0), mx, y1 - 1, wallZ - (outDir > 0 ? 1 : 0), 'timber', PAL.oakMid);
    fillBox(g, x0 + 1, my, wallZ - (outDir > 0 ? 1 : 0), x1 - 1, my, wallZ - (outDir > 0 ? 1 : 0), 'timber', PAL.oakMid);
    // Flanking sage-green timber shutters
    fillBox(g, x0 - 5, y0, wallZ + outDir, x0 - 1, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
    fillBox(g, x1 + 1, y0, wallZ + outDir, x1 + 5, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
    if (withFlowerBox) {
      const fz0 = outDir > 0 ? wallZ + 1 : wallZ - 4;
      const fz1 = outDir > 0 ? wallZ + 4 : wallZ - 1;
      fillBox(g, x0, y0 - 4, fz0, x1, y0 - 1, fz1, 'timber', PAL.oakMid);
      fillBox(g, x0 + 1, y0, fz0, x1 - 1, y0 + 1, fz1, 'plaster', PAL.foliage);
      for (let fx = x0 + 2; fx <= x1 - 2; fx += 3) {
        g.set(fx, y0 + 2, outDir > 0 ? wallZ + 2 : wallZ - 2, getPainter('plaster', fx % 2 === 0 ? PAL.bloomRed : PAL.bloomGold)(fx, y0 + 2, wallZ));
      }
    }
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -2 : 2),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.windowGlass,
  });
}

function addWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar, stamp = null) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0, z0, wallX + outDir, y1, z0 + 1, 'timber', PAL.oakDark);
  fillBox(g, xIn, y0, z1 - 1, wallX + outDir, y1, z1, 'timber', PAL.oakDark);
  fillBox(g, xIn, y1, z0 - 1, wallX + outDir, y1 + 1, z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, xIn, y0 - 1, z0 - 1, wallX + outDir * 2, y0, z1 + 1, 'ashlar', PAL.quoin);
  if (stamp && (z1 - z0) >= 12) {
    archRing(stamp, {
      center: Math.floor((z0 + z1) * 0.5),
      spring: y1 - 1,
      radius: Math.max(6, Math.floor((z1 - z0) * 0.5) + 1),
      thickness: 2,
      depth: 2,
      stone: getPainter('ashlar', PAL.quoin),
      joint: getPainter('ashlar', PAL.stoneDeep),
      key: getPainter('timber', PAL.oakDark),
    });
  }
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'timber', PAL.oakMid);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), my, z0 + 1, wallX - (outDir > 0 ? 1 : 0), my, z1 - 1, 'timber', PAL.oakMid);
    fillBox(g, wallX + outDir, y0, z0 - 5, wallX + outDir, y1, z0 - 1, 'timber', PAL.shutterGreen);
    fillBox(g, wallX + outDir, y0, z1 + 1, wallX + outDir, y1, z1 + 5, 'timber', PAL.shutterGreen);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -2 : 2),
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: (z0 + z1 + 1) * 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: Math.max(2, z1 - z0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.windowGlass,
  });
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  const frontStamp = wallFrame(g, 'front', BODY_Z1);
  const rearStamp = wallFrame(g, 'rear', BODY_Z0);
  const leftStamp = wallFrame(g, 'left', BODY_X0);
  const rightStamp = wallFrame(g, 'right', BODY_X1);

  // -------------------------------------------------------------------------
  // 1. GROUNDED HOMESTEAD PAD, STONE PLINTH & HALF-TIMBER SHELL (y = 0..82)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 1, EXT_Z1, 'ashlar', PAL.stoneDeep);
  fillBox(g, EXT_X0 + 1, 2, EXT_Z0 + 1, EXT_X1 - 1, APRON_TOP, EXT_Z1 - 1, 'ashlar', PAL.paving);

  // Solid stone cottage plinth & 1F floor slab (y = 4..8)
  fillBox(g, BODY_X0 - 1, 4, BODY_Z0 - 1, BODY_X1 + 1, FLOOR1_TOP, BODY_Z1 + 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0 + 4, FLOOR1_TOP, BODY_Z0 + 4, BODY_X1 - 4, FLOOR1_TOP, BODY_Z1 - 4, 'timber', PAL.plank);

  // Perimeter walls: rough-stone dado (y = 9..21) + lime-plaster upper wall (y = 22..82)
  const wallT = 5;
  // Front (+Z) & Rear (-Z) walls
  fillBox(g, BODY_X0, FLOOR1_TOP + 1, BODY_Z1 - wallT + 1, BODY_X1, 21, BODY_Z1, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0, 22, BODY_Z1 - wallT + 1, BODY_X1, PLATE, BODY_Z1, 'plaster', PAL.plaster);
  fillBox(g, BODY_X0, FLOOR1_TOP + 1, BODY_Z0, BODY_X1, 21, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0, 22, BODY_Z0, BODY_X1, PLATE, BODY_Z0 + wallT - 1, 'plaster', PAL.plaster);
  // West (-X) & East (+X) walls
  fillBox(g, BODY_X0, FLOOR1_TOP + 1, BODY_Z0, BODY_X0 + wallT - 1, 21, BODY_Z1, 'ashlar', PAL.stoneWarm);
  fillBox(g, BODY_X0, 22, BODY_Z0, BODY_X0 + wallT - 1, PLATE, BODY_Z1, 'plaster', PAL.plasterWarm);
  fillBox(g, BODY_X1 - wallT + 1, FLOOR1_TOP + 1, BODY_Z0, BODY_X1, 21, BODY_Z1, 'ashlar', PAL.stoneWarm);
  fillBox(g, BODY_X1 - wallT + 1, 22, BODY_Z0, BODY_X1, PLATE, BODY_Z1, 'plaster', PAL.plasterWarm);

  // ArchitecturalRelief stepped piers framing the four cottage facades
  const pierStone = getPainter('ashlar', PAL.quoin);
  const pierTimber = getPainter('timber', PAL.oakDark);
  for (const pu of [BODY_X0 + 3, 67, 118, BODY_X1 - 3]) {
    steppedPier(frontStamp, { center: pu, base: FLOOR1_TOP + 1, spring: 26, half: 2, stone: pierStone, trim: pierTimber });
    steppedPier(rearStamp, { center: pu, base: FLOOR1_TOP + 1, spring: 26, half: 2, stone: pierStone, trim: pierTimber });
  }
  for (const pu of [BODY_Z0 + 3, BODY_Z1 - 3]) {
    steppedPier(leftStamp, { center: pu, base: FLOOR1_TOP + 1, spring: 26, half: 2, stone: pierStone, trim: pierTimber });
    steppedPier(rightStamp, { center: pu, base: FLOOR1_TOP + 1, spring: 26, half: 2, stone: pierStone, trim: pierTimber });
  }

  // Corner stone quoins (y = 9..23) & dark oak half-timber framing across all 4 facades
  for (const [qx, qz] of [[BODY_X0, BODY_Z0], [BODY_X1, BODY_Z0], [BODY_X0, BODY_Z1], [BODY_X1, BODY_Z1]]) {
    const sx = qx === BODY_X0 ? 1 : -1;
    const sz = qz === BODY_Z0 ? 1 : -1;
    for (let y = 9; y <= 21; y += 5) {
      fillBox(g, qx - sx, y, qz - sz, qx + sx * 4, y + 3, qz + sz * 4, 'ashlar', PAL.quoin);
    }
    // Corner oak posts (y = 22..82)
    fillBox(g, qx - (sx < 0 ? 2 : 0), 22, qz - (sz < 0 ? 2 : 0), qx + (sx > 0 ? 2 : 0), PLATE, qz + (sz > 0 ? 2 : 0), 'timber', PAL.oakDark);
  }

  // Horizontal oak girdle beams & eaves wall plates around all 4 facades
  for (const by of [22, LOFT_Y, PLATE - 2]) {
    fillBox(g, BODY_X0 - 1, by, BODY_Z1 - 1, BODY_X1 + 1, by + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 2, BODY_Z0 + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X0 + 1, by + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X1 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
  }
  // Intermediate vertical half-timber posts on Front & Rear walls
  for (const px of [67, 118]) {
    fillBox(g, px - 1, 22, BODY_Z1 - 1, px + 1, PLATE, BODY_Z1 + 1, 'timber', PAL.oakDark);
    fillBox(g, px - 1, 22, BODY_Z0 - 1, px + 1, PLATE, BODY_Z0 + 1, 'timber', PAL.oakDark);
  }
  // Intermediate vertical half-timber posts on West & East walls
  for (const pz of [64, 97]) {
    fillBox(g, BODY_X0 - 1, 22, pz - 1, BODY_X0 + 1, PLATE, pz + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X1 - 1, 22, pz - 1, BODY_X1 + 1, PLATE, pz + 1, 'timber', PAL.oakDark);
  }

  // Clear Front (+Z) main entrance doorway (x = 82..102, y = 9..46) + carved oak doorway frame & relief arch
  clearBox(g, DOOR_X0, FLOOR1_TOP + 1, BODY_Z1 - 5, DOOR_X1, FLOOR1_TOP + DOOR_H, BODY_Z1 + 2);
  fillBox(g, DOOR_X0 - 2, FLOOR1_TOP + 1, BODY_Z1 - 4, DOOR_X0, FLOOR1_TOP + DOOR_H + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X1, FLOOR1_TOP + 1, BODY_Z1 - 4, DOOR_X1 + 2, FLOOR1_TOP + DOOR_H + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X0 - 2, FLOOR1_TOP + DOOR_H + 1, BODY_Z1 - 4, DOOR_X1 + 2, FLOOR1_TOP + DOOR_H + 3, BODY_Z1 + 1, 'timber', PAL.oakDark);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_TOP + DOOR_H - 1,
    radius: 10,
    thickness: 2,
    depth: 2,
    stone: getPainter('ashlar', PAL.quoin),
    joint: getPainter('ashlar', PAL.stoneDeep),
    key: getPainter('timber', PAL.oakDark),
  });

  // Recessed glazed windows across all 4 walls (6 ground/gable windows + 2 dormer windows below = 8 total!)
  addWindowZ(g, 46, 61, 26, 44, BODY_Z1, 1, glassSpecs, isFar, true, frontStamp);
  addWindowZ(g, 123, 138, 26, 44, BODY_Z1, 1, glassSpecs, isFar, true, frontStamp);
  addWindowZ(g, 46, 61, 26, 44, BODY_Z0, -1, glassSpecs, isFar, true, rearStamp);
  addWindowZ(g, 123, 138, 26, 44, BODY_Z0, -1, glassSpecs, isFar, true, rearStamp);
  addWindowX(g, 100, 115, 26, 44, BODY_X0, -1, glassSpecs, isFar, leftStamp);
  addWindowX(g, 72, 87, 59, 74, BODY_X1, 1, glassSpecs, isFar, rightStamp);

  // -------------------------------------------------------------------------
  // 2. FRONT (+Z) GABLED ENTRY PORCH, VEGETABLE GARDEN & REAR LAUNDRY LINE
  // -------------------------------------------------------------------------
  // Stone porch deck & two wide entry steps ascending from yard pad (y = 4..8)
  fillBox(g, 72, 4, BODY_Z1 + 1, 113, FLOOR1_TOP, 146, 'ashlar', PAL.stoneMid);
  fillBox(g, 77, 4, 147, 108, 6, 151, 'ashlar', PAL.quoin);
  // Twin stone-shoed oak porch columns at (74, 143) & (110, 143)
  for (const px of [74, 110]) {
    fillBox(g, px - 2, FLOOR1_TOP + 1, 141, px + 2, 18, 146, 'ashlar', PAL.stoneLight);
    fillBox(g, px - 1, 19, 142, px + 1, 56, 145, 'timber', PAL.oakMid);
  }
  // Porch side beams, cross beam (supporting kinetic porch lantern) & solid pitched porch roof
  fillBox(g, 73, 55, BODY_Z1, 75, 58, 146, 'timber', PAL.oakDark);
  fillBox(g, 109, 55, BODY_Z1, 111, 58, 146, 'timber', PAL.oakDark);
  fillBox(g, 73, 55, 142, 111, 58, 147, 'timber', PAL.oakDark);
  // Solid pitched porch gable roof (y = 58..74, ridge along Z at x = MID_X)
  for (let dy = 0; dy <= 16; dy += 1) {
    const halfW = Math.max(1, 23 - Math.round(dy * 1.35));
    const y = 58 + dy;
    fillBox(g, MID_X - halfW, y, BODY_Z1 - 1, MID_X + halfW, y, 150, 'tile', dy % 3 === 0 ? PAL.slateTile : (dy % 3 === 1 ? PAL.slateMid : PAL.slateDark));
    if (dy <= 12) {
      clearBox(g, MID_X - halfW + 4, y, BODY_Z1 + 1, MID_X + halfW - 4, y, 145);
    }
  }
  fillBox(g, MID_X - 1, 74, BODY_Z1 - 1, MID_X + 1, 76, 150, 'timber', PAL.oakDark);

  // Front-left split-rail vegetable garden bed (x = 20..64, z = 138..161)
  fillBox(g, 23, APRON_TOP + 1, 141, 61, APRON_TOP + 3, 159, 'plaster', PAL.soilDark);
  for (const gz of [145, 150, 155]) {
    for (let gx = 27; gx <= 58; gx += 5) {
      fillBox(g, gx, APRON_TOP + 4, gz, gx + 3, APRON_TOP + 5, gz + 2, 'plaster', PAL.foliage);
    }
  }
  // Low oak split-rail garden fence posts & rails
  for (const [fx, fz] of [[20, 138], [42, 138], [64, 138], [20, 161], [42, 161], [64, 161]]) {
    fillBox(g, fx, APRON_TOP + 1, fz, fx + 1, APRON_TOP + 10, fz + 1, 'timber', PAL.oakMid);
  }
  fillBox(g, 20, APRON_TOP + 8, 138, 64, APRON_TOP + 9, 139, 'timber', PAL.oakLight);
  fillBox(g, 20, APRON_TOP + 8, 160, 64, APRON_TOP + 9, 161, 'timber', PAL.oakLight);
  fillBox(g, 20, APRON_TOP + 8, 138, 21, APRON_TOP + 9, 161, 'timber', PAL.oakLight);
  fillBox(g, 63, APRON_TOP + 8, 138, 64, APRON_TOP + 9, 161, 'timber', PAL.oakLight);

  // Rear (-Z) backyard drying laundry line posts & crossbar (x = 72..113, z = 19)
  fillBox(g, 72, APRON_TOP + 1, 19, 73, 36, 20, 'timber', PAL.oakDark);
  fillBox(g, 111, APRON_TOP + 1, 19, 112, 36, 20, 'timber', PAL.oakDark);
  fillBox(g, 72, 33, 19, 112, 35, 20, 'timber', PAL.oakLight);

  // -------------------------------------------------------------------------
  // 3. WEST (-X) STONE FIREPLACE & HOLLOW-FLUE CHIMNEY + EAST (+X) WOODSHED
  // -------------------------------------------------------------------------
  // Exterior stepped stone fireplace & chimney breast (x = 23..37, z = 69..92, y = 4..133)
  fillBox(g, 23, 4, 69, 37, 44, 92, 'ashlar', PAL.stoneMid);
  fillBox(g, 24, 45, 72, 36, 84, 90, 'ashlar', PAL.stoneLight);
  fillBox(g, 26, 85, 74, 35, 131, 87, 'ashlar', PAL.stoneMid);
  fillBox(g, 24, 132, 73, 36, 133, 88, 'ashlar', PAL.quoin);
  // Genuine hollow vertical flue rising cleanly to open crown (y = 26..133)
  clearBox(g, 28, 26, 78, 32, 133, 83);
  // Interior 1F hearth firebox opening & glowing hearth logs (emissive_glow >= 2x2x2)
  clearBox(g, 29, FLOOR1_TOP + 1, 74, 40, 28, 87);
  fillBox(g, 37, FLOOR1_TOP + 1, 72, 42, FLOOR1_TOP + 1, 90, 'ashlar', PAL.stoneDeep);
  fillBox(g, 36, 28, 72, 41, 31, 90, 'timber', PAL.oakDark);
  fillBox(g, 31, FLOOR1_TOP + 1, 77, 35, FLOOR1_TOP + 5, 84, 'timber', PAL.oakDark);
  fillBox(g, 32, FLOOR1_TOP + 4, 78, 35, FLOOR1_TOP + 8, 83, 'metal', PAL.hearthGlow, MAT_GLOW);

  // East (+X) lean-to firewood shed (x = 151..174, z = 46..113)
  fillBox(g, 151, 4, 46, 174, 5, 113, 'ashlar', PAL.stoneMid);
  for (const sz of [49, 79, 110]) {
    fillBox(g, 172, 6, sz - 1, 173, 38, sz + 1, 'timber', PAL.oakDark);
  }
  fillBox(g, 172, 37, 47, 173, 40, 111, 'timber', PAL.oakDark);
  // Sloped lean-to blue-slate shed roof solidly tied into east wall (x = 150..177)
  for (let dx = 0; dx <= 26; dx += 1) {
    const sy = 51 - Math.floor(dx * 0.52);
    fillBox(g, 150 + dx, sy, 45, 150 + dx, sy + 2, 114, 'tile', dx % 2 === 0 ? PAL.slateTile : PAL.slateDark);
  }
  // Stacked split firewood logs inside lean-to shed (solidly resting row-on-row)
  for (let ly = 6; ly <= 24; ly += 3) {
    fillBox(g, 155, ly, 54, 168, ly + 2, 105, 'timber', ly % 2 === 0 ? PAL.plank : PAL.oakMid);
    fillBox(g, 168, ly, 54, 169, ly + 2, 105, 'timber', PAL.endgrain);
  }

  // -------------------------------------------------------------------------
  // 4. STEEP PITCHED BLUE-SLATE ROOF, GABLE WALLS & FRONT/REAR DORMERS
  // -------------------------------------------------------------------------
  // West & East triangular plaster gable walls filling under the pitched roof (y = 83..123)
  for (let y = PLATE + 1; y <= RIDGE_Y - 2; y += 1) {
    const dy = y - PLATE;
    const halfZ = Math.max(0, Math.round(47 - dy * 1.12));
    if (halfZ > 0) {
      fillBox(g, BODY_X0, y, 81 - halfZ, BODY_X0 + 4, y, 81 + halfZ, 'plaster', PAL.plaster);
      fillBox(g, BODY_X1 - 4, y, 81 - halfZ, BODY_X1, y, 81 + halfZ, 'plaster', PAL.plaster);
    }
  }
  // Solid timber eaves soffit bridging wall plate out to overhanging eaves
  fillBox(g, BODY_X0 - 6, PLATE - 1, BODY_Z0 - 6, BODY_X1 + 6, PLATE, BODY_Z0 + 3, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 6, PLATE - 1, BODY_Z1 - 3, BODY_X1 + 6, PLATE, BODY_Z1 + 6, 'timber', PAL.oakDark);

  // Steep pitched blue-slate roof (solid 6-cell shell, ridge along X at z = 81, y = 81..125)
  const tileFn = getPainter('tile', PAL.slateTile);
  const tileMidFn = getPainter('tile', PAL.slateMid);
  const tileDarkFn = getPainter('tile', PAL.slateDark);
  const bargeFn = getPainter('timber', PAL.oakDark);
  for (let dy = 0; dy <= RIDGE_Y - PLATE + 1; dy += 1) {
    const y = PLATE - 1 + dy;
    const spanZ = Math.max(1, Math.round(55 - dy * 1.22));
    const rFn = dy % 3 === 0 ? tileFn : (dy % 3 === 1 ? tileMidFn : tileDarkFn);
    for (let x = BODY_X0 - 8; x <= BODY_X1 + 8; x += 1) {
      const isBarge = x <= BODY_X0 - 5 || x >= BODY_X1 + 5;
      for (const side of [-1, 1]) {
        for (let t = 0; t < 6; t += 1) {
          const z = 81 + side * Math.max(0, spanZ - t);
          if (z >= 0 && z < GRID_D) {
            if (isBarge && t <= 1) {
              g.set(x, y, z, bargeFn(x, y, z));
            } else {
              g.set(x, y, z, rFn(x & ~1, y & ~1, z & ~1));
            }
          }
        }
      }
    }
  }
  // Proud oak ridge beam & bronze end finials
  fillBox(g, BODY_X0 - 8, RIDGE_Y, 80, BODY_X1 + 8, RIDGE_Y + 1, 82, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 8, RIDGE_Y + 2, 80, BODY_X0 - 6, RIDGE_Y + 5, 82, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, BODY_X1 + 6, RIDGE_Y + 2, 80, BODY_X1 + 8, RIDGE_Y + 5, 82, 'metal', PAL.bronze, MAT_METAL);

  // Front (+Z) & Rear (-Z) Gabled Dormers illuminating the 1.5F sleeping loft (2 more glassPanes!)
  for (const [dzWall, outDir] of [[115, 1], [46, -1]]) {
    const dzBack = outDir > 0 ? dzWall - 18 : dzWall + 18;
    const za = Math.min(dzWall, dzBack);
    const zb = Math.max(dzWall, dzBack);
    // Dormer side cheeks & front face
    fillBox(g, MID_X - 10, 84, za, MID_X + 10, 102, zb, 'plaster', PAL.plasterShade);
    clearBox(g, MID_X - 6, 87, za + (outDir > 0 ? 0 : 3), MID_X + 6, 100, zb - (outDir > 0 ? 3 : 0));
    // Dormer pitched slate roof
    for (let dy = 0; dy <= 9; dy += 1) {
      const hw = Math.max(1, 13 - Math.round(dy * 1.25));
      fillBox(g, MID_X - hw, 102 + dy, za - 1, MID_X + hw, 103 + dy, zb + 1, 'tile', dy % 2 === 0 ? PAL.slateTile : PAL.slateDark);
    }
    addWindowZ(g, MID_X - 6, MID_X + 6, 87, 100, dzWall, outDir, glassSpecs, isFar, false, null);
  }

  // -------------------------------------------------------------------------
  // 5. ENTERABLE 1.5-STORY INTERIOR: 1F LIVING/DINING, STAIRCASE & LOFT BEDS
  // -------------------------------------------------------------------------
  // 1F Oak Dining Table & Twin Benches (x = 82..108, z = 74..90)
  fillBox(g, 82, FLOOR1_TOP + 10, 77, 108, FLOOR1_TOP + 12, 87, 'timber', PAL.plank);
  for (const [lx, lz] of [[83, 78], [106, 78], [83, 85], [106, 85]]) {
    fillBox(g, lx, FLOOR1_TOP + 1, lz, lx + 1, FLOOR1_TOP + 9, lz + 1, 'timber', PAL.oakDark);
  }
  fillBox(g, 84, FLOOR1_TOP + 5, 70, 105, FLOOR1_TOP + 6, 74, 'timber', PAL.oakLight);
  fillBox(g, 84, FLOOR1_TOP + 5, 90, 105, FLOOR1_TOP + 6, 94, 'timber', PAL.oakLight);
  for (const bx of [86, 103]) {
    fillBox(g, bx, FLOOR1_TOP + 1, 71, bx + 1, FLOOR1_TOP + 4, 73, 'timber', PAL.oakDark);
    fillBox(g, bx, FLOOR1_TOP + 1, 91, bx + 1, FLOOR1_TOP + 4, 93, 'timber', PAL.oakDark);
  }

  // 1F Sideboard Pantry Storage Chest against NW interior wall (x = 44..61, z = 40..47)
  fillBox(g, 44, FLOOR1_TOP + 1, 40, 61, FLOOR1_TOP + 13, 47, 'timber', PAL.oakMid);
  fillBox(g, 42, FLOOR1_TOP + 13, 40, 63, FLOOR1_TOP + 14, 49, 'timber', PAL.plank);
  fillBox(g, 50, FLOOR1_TOP + 6, 48, 55, FLOOR1_TOP + 8, 48, 'metal', PAL.bronze, MAT_METAL);

  // 1.5F Open-Railed Sleeping Loft Deck covering rear half (x = 38..146, z = 38..79, y = LOFT_Y)
  fillBox(g, BODY_X0 + 5, LOFT_Y - 1, BODY_Z0 + 5, BODY_X1 - 5, LOFT_Y, 79, 'timber', PAL.plank);
  // Carve stairwell headroom opening (x = 120..146, z = 59..81) leaving rear loft landing solid at z = 38..58
  clearBox(g, 120, LOFT_Y - 1, 59, 146, LOFT_Y + 30, 81);
  // Open timber balustrade railing overlooking 1F living room & stairwell edge
  fillBox(g, BODY_X0 + 5, LOFT_Y + 10, 78, 119, LOFT_Y + 11, 79, 'timber', PAL.oakDark);
  for (let rx = BODY_X0 + 8; rx <= 118; rx += 8) {
    fillBox(g, rx, LOFT_Y + 1, 78, rx + 1, LOFT_Y + 10, 79, 'timber', PAL.oakMid);
  }
  fillBox(g, 118, LOFT_Y + 10, 59, 119, LOFT_Y + 11, 79, 'timber', PAL.oakDark);
  for (let rz = 61; rz <= 77; rz += 7) {
    fillBox(g, 118, LOFT_Y + 1, rz, 119, LOFT_Y + 10, rz + 1, 'timber', PAL.oakMid);
  }

  // Wide 1:2 Switchback Oak Staircase along East interior (1F y = 8 -> Mid-Landing y = 32 -> Loft y = 56)
  // Flight 1 (x = 120..132): 24 steps (rise = 1, tread = 2) climbing South from z = 59..106, y = 9..32
  for (let step = 0; step < 24; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 9..32
    const sz0 = 59 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 120, FLOOR1_TOP + 1, sz0, 132, sy, sz1, 'timber', PAL.oakDark);
    fillBox(g, 120, sy, sz0, 132, sy, sz1, 'timber', step % 2 === 0 ? PAL.plank : PAL.oakLight);
  }
  // Mid-Landing (x = 120..146, z = 107..122, y = 9..32)
  fillBox(g, 120, FLOOR1_TOP + 1, 107, 146, 31, 122, 'timber', PAL.oakDark);
  fillBox(g, 120, 32, 107, 146, 32, 122, 'timber', PAL.plank);
  // Flight 2 (x = 133..146): 24 steps (rise = 1, tread = 2) climbing North from z = 106..59, y = 33..56
  for (let step = 0; step < 24; step += 1) {
    const sy = 33 + step; // 33..56
    const sz1 = 106 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 133, FLOOR1_TOP + 1, sz0, 146, sy, sz1, 'timber', PAL.oakDark);
    fillBox(g, 133, sy, sz0, 146, sy, sz1, 'timber', step % 2 === 0 ? PAL.plank : PAL.oakLight);
  }

  // Twin Settler Wooden Beds on the 1.5F Sleeping Loft (x = 46..69 and x = 84..107, z = 42..63)
  for (const bx0 of [46, 84]) {
    fillBox(g, bx0, LOFT_Y + 1, 42, bx0 + 23, LOFT_Y + 5, 63, 'timber', PAL.oakDark);
    fillBox(g, bx0 + 1, LOFT_Y + 6, 43, bx0 + 22, LOFT_Y + 8, 62, 'plaster', PAL.linen);
    fillBox(g, bx0 + 1, LOFT_Y + 8, 50, bx0 + 22, LOFT_Y + 9, 62, 'plaster', PAL.quiltWarm);
    fillBox(g, bx0, LOFT_Y + 1, 42, bx0 + 23, LOFT_Y + 12, 44, 'timber', PAL.oakMid);
  }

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
      id: 'front_porch_left_curtain',
      position: [map.toX(77.5), map.toY(54.5), map.toZ(145.5)],
      rotation: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainBlue,
    },
    {
      id: 'front_porch_right_curtain',
      position: [map.toX(107), map.toY(54.5), map.toZ(145.5)],
      rotation: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainBlue,
    },
    {
      id: 'rear_laundry_linen_sheet',
      position: [map.toX(84), map.toY(33), map.toZ(19.5)],
      rotation: [0, 0, 0],
      size: [+(13 * VS).toFixed(4), +(15 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.linen,
    },
    {
      id: 'rear_laundry_blue_cloth',
      position: [map.toX(101), map.toY(33), map.toZ(19.5)],
      rotation: [0, 0, 0],
      size: [+(10 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainBlue,
    },
  ];

  // Child 1: `cottage_front_door` (actuator/rotate around Y hinge at left jamb x = DOOR_X0 + 1)
  const gDoor = new VoxelCraftGrid(20, 38, 4, { voxelSizeMeters: VS });
  fillBox(gDoor, 0, 0, 0, 18, 37, 3, 'timber', PAL.oakMid);
  fillBox(gDoor, 1, 2, 0, 17, 35, 0, 'timber', PAL.oakLight);
  // Forged-iron strap hinges & bronze ring latch
  fillBox(gDoor, 0, 6, 0, 9, 8, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gDoor, 0, 29, 0, 9, 31, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gDoor, 14, 17, 3, 17, 19, 3, 'metal', PAL.bronze, MAT_METAL);
  const doorWorldPos = Object.freeze([
    map.toX(DOOR_X0 + 1),
    map.toY(FLOOR1_TOP + 1),
    map.toZ(BODY_Z1 - 1),
  ]);
  const doorChild = buildKineticChild(DOOR_NODE, gDoor, -9.5, 0, 0, doorWorldPos, lodLevel);

  // Child 2: `cottage_porch_lantern` (oscillate around Z from front porch crossbeam, emissive_glow >= 2x2x2)
  const gLantern = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  fillBox(gLantern, 3, 10, 3, 4, 12, 4, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gLantern, 1, 8, 1, 6, 9, 6, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gLantern, 2, 3, 2, 5, 7, 5, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(gLantern, 1, 0, 1, 6, 2, 6, 'metal', PAL.ironDark, MAT_METAL);
  const lanternWorldPos = Object.freeze([
    map.toX(MID_X + 0.5),
    map.toY(55.5),
    map.toZ(145.5),
  ]);
  const lanternChild = buildKineticChild(LANTERN_NODE, gLantern, 0, 12.5, 0, lanternWorldPos, lodLevel);

  const builtKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorWorldPos }),
    Object.freeze({ ...kineticParts[1], pivot: lanternWorldPos }),
  ]);

  // MANDATORY inspectGrid hook invoked via finish() prior to meshWithBakedAO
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
    kineticParts: builtKineticParts,
  });

  for (const buf of handle.object3D?.buffers ?? []) {
    if (buf?.materialKey && !buf.name) buf.name = buf.materialKey;
  }

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(doorChild, lanternChild);
    const origGet = handle.object3D.getObjectByName;
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children || []) {
        if (ch?.name === targetName) return ch;
      }
      return typeof origGet === 'function' ? origGet.call(this, targetName) : undefined;
    };
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = builtKineticParts;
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,8.375,9.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.9,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
