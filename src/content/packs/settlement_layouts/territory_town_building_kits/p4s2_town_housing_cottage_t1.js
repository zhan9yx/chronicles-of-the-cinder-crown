/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_housing_cottage_t1.js
 * Phase 4 Stage 2 Building Upgrade:
 * `c7_town_housing_cottage_t1` (领地城镇民居木石农舍一阶 / Settler Homestead Cottage T1)
 *
 * Cozy Tier-1 1.5-story stone-and-timber settler homestead cottage:
 *  - Grounded stone-and-earth homestead pad (`bufMinY === 0`, `groundOffsetY === 0`) with
 *    dressed-stone plinth dado, alternating corner quoins, and warm lime-plaster half-timber walls.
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

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_housing_cottage_t1';

const VS = 0.08;
const GRID_W = 152;
const GRID_H = 112;
const GRID_D = 140;

// Symmetrical outer grounded homestead pad
const EXT_X0 = 8;
const EXT_X1 = 144;
const EXT_Z0 = 10;
const EXT_Z1 = 130;

// Main cottage body footprint
const BODY_X0 = 26;
const BODY_X1 = 118;
const BODY_Z0 = 26;
const BODY_Z1 = 100;
const MID_X = 72;

const GRADE = 0;
const APRON_TOP = 2; // 0.24m yard pad
const FLOOR1_TOP = 6; // 0.48m interior 1F floor
const LOFT_Y = 44; // 3.52m 1.5F sleeping loft deck
const PLATE = 64; // 5.12m roof eaves wall plate
const RIDGE_Y = 98; // 7.84m roof ridge peak

const DOOR_X0 = 64;
const DOOR_X1 = 80;
const DOOR_H = 30; // gy 7..36 (2.40m clear height)

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 70.5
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
  stoneLight: 0x8b8377,
  quoin: 0xa1998c,
  paving: 0x7a7368,
  soilDark: 0x4b3829,
  plaster: 0xe2d6be,
  plasterShade: 0xd0c2a7,
  oakDark: 0x432918,
  oakMid: 0x623e24,
  oakLight: 0x8d5e39,
  plank: 0xa8764a,
  endgrain: 0xc9935c,
  slateTile: 0x465867,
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
    pivot: Object.freeze([staticToX(MID_X + 0.5), staticToY(45), staticToZ(114.5)]),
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
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(116) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(BODY_Z1 + 3) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(BODY_Z1 - 8) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_hearth_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(44), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(63) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(35), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(63) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(48), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(63) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_dining_seat_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(74), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(74) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(74), y: staticToY(FLOOR1_TOP + 6), z: staticToZ(66) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(74), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_pantry_socket',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(104), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(84) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(111), y: staticToY(FLOOR1_TOP + 6), z: staticToZ(84) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(100), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(84) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_porch_lantern_socket',
      part: LANTERN_NODE,
      approachLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(118) }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(42), z: staticToZ(114) }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: staticToX(MID_X), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(122) }),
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
      at: Object.freeze([staticToX(35), staticToY(FLOOR1_TOP + 1), staticToZ(63)]),
    }),
    Object.freeze({
      id: 'cottage_dining_bench',
      kind: 'seat',
      socket: 'cottage_dining_seat_socket',
      at: Object.freeze([staticToX(74), staticToY(FLOOR1_TOP + 6), staticToZ(66)]),
    }),
    Object.freeze({
      id: 'cottage_pantry_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['food', 'grain', 'firewood', 'tool']),
      socket: 'cottage_pantry_socket',
      at: Object.freeze([staticToX(111), staticToY(FLOOR1_TOP + 6), staticToZ(84)]),
    }),
    Object.freeze({
      id: 'cottage_porch_beacon',
      kind: 'light',
      node: LANTERN_NODE,
      socket: 'cottage_porch_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(42), staticToZ(114)]),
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
        min: Object.freeze({ x: staticToX(BODY_X0 + 4), y: staticToY(FLOOR1_TOP + 1), z: staticToZ(BODY_Z0 + 4) }),
        max: Object.freeze({ x: staticToX(BODY_X1 - 4), y: staticToY(LOFT_Y), z: staticToZ(BODY_Z1 - 4) }),
      }),
    }),
    Object.freeze({
      id: 'cottage_sleeping_loft',
      name: '一层半阁楼温馨睡铺',
      floor: 2,
      floorY: staticToY(LOFT_Y + 1),
      ceilingY: staticToY(PLATE + 12),
      bounds: Object.freeze({
        min: Object.freeze({ x: staticToX(BODY_X0 + 4), y: staticToY(LOFT_Y + 1), z: staticToZ(BODY_Z0 + 4) }),
        max: Object.freeze({ x: staticToX(BODY_X1 - 4), y: staticToY(PLATE + 12), z: staticToZ(62) }),
      }),
    }),
  ]),
});

// =========================================================================
// Voxel Geometry Helpers
// =========================================================================

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = null) {
  const fn = getPainter(surface, hex);
  const quant = surface === 'ashlar' || surface === 'timber' || surface === 'tile' || surface === 'plaster';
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
// Note: buildCraftAssetHandle centers tight X/Z on 0 and shifts tight minY to 0.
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

function addWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar, withFlowerBox = true) {
  const zIn = outDir > 0 ? wallZ - 3 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 3;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  // Timber frame & sill
  fillBox(g, x0, y0, zIn, x0 + 1, y1, wallZ + outDir, 'timber', PAL.oakDark);
  fillBox(g, x1 - 1, y0, zIn, x1, y1, wallZ + outDir, 'timber', PAL.oakDark);
  fillBox(g, x0 - 1, y1, zIn, x1 + 1, y1 + 1, wallZ + outDir, 'timber', PAL.oakDark);
  fillBox(g, x0 - 1, y0 - 1, zIn, x1 + 1, y0, wallZ + outDir * 2, 'ashlar', PAL.quoin);
  // Central vertical mullion
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    fillBox(g, mx, y0 + 1, wallZ - (outDir > 0 ? 1 : 0), mx, y1 - 1, wallZ - (outDir > 0 ? 1 : 0), 'timber', PAL.oakMid);
    // Flanking sage-green timber shutters
    fillBox(g, x0 - 4, y0, wallZ + outDir, x0 - 1, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
    fillBox(g, x1 + 1, y0, wallZ + outDir, x1 + 4, y1, wallZ + outDir, 'timber', PAL.shutterGreen);
    if (withFlowerBox) {
      const fz0 = outDir > 0 ? wallZ + 1 : wallZ - 3;
      const fz1 = outDir > 0 ? wallZ + 3 : wallZ - 1;
      fillBox(g, x0, y0 - 3, fz0, x1, y0 - 1, fz1, 'timber', PAL.oakMid);
      fillBox(g, x0 + 1, y0, fz0, x1 - 1, y0 + 1, fz1, 'plaster', PAL.foliage);
      for (let fx = x0 + 2; fx <= x1 - 2; fx += 3) {
        g.set(fx, y0 + 2, outDir > 0 ? wallZ + 2 : wallZ - 2, getPainter('plaster', fx % 2 === 0 ? PAL.bloomRed : PAL.bloomGold)(fx, y0 + 2, wallZ));
      }
    }
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -1.5 : 1.5),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.windowGlass,
  });
}

function addWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 3 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 3;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0, z0, wallX + outDir, y1, z0 + 1, 'timber', PAL.oakDark);
  fillBox(g, xIn, y0, z1 - 1, wallX + outDir, y1, z1, 'timber', PAL.oakDark);
  fillBox(g, xIn, y1, z0 - 1, wallX + outDir, y1 + 1, z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, xIn, y0 - 1, z0 - 1, wallX + outDir * 2, y0, z1 + 1, 'ashlar', PAL.quoin);
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'timber', PAL.oakMid);
    fillBox(g, wallX + outDir, y0, z0 - 4, wallX + outDir, y1, z0 - 1, 'timber', PAL.shutterGreen);
    fillBox(g, wallX + outDir, y0, z1 + 1, wallX + outDir, y1, z1 + 4, 'timber', PAL.shutterGreen);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -1.5 : 1.5),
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

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED HOMESTEAD PAD, STONE PLINTH & HALF-TIMBER SHELL (y = 0..64)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 1, EXT_Z1, 'ashlar', PAL.stoneDeep);
  fillBox(g, EXT_X0 + 1, APRON_TOP, EXT_Z0 + 1, EXT_X1 - 1, APRON_TOP, EXT_Z1 - 1, 'ashlar', PAL.paving);

  // Solid stone cottage plinth & 1F floor slab (y = 3..6)
  fillBox(g, BODY_X0 - 1, 3, BODY_Z0 - 1, BODY_X1 + 1, FLOOR1_TOP, BODY_Z1 + 1, 'ashlar', PAL.stoneMid);
  fillBox(g, BODY_X0 + 3, FLOOR1_TOP, BODY_Z0 + 3, BODY_X1 - 3, FLOOR1_TOP, BODY_Z1 - 3, 'timber', PAL.plank);

  // Perimeter walls: rough-stone dado (y = 7..16) + lime-plaster upper wall (y = 17..64)
  const wallT = 4;
  // Front (+Z) & Rear (-Z) walls
  fillBox(g, BODY_X0, FLOOR1_TOP + 1, BODY_Z1 - wallT + 1, BODY_X1, 16, BODY_Z1, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0, 17, BODY_Z1 - wallT + 1, BODY_X1, PLATE, BODY_Z1, 'plaster', PAL.plaster);
  fillBox(g, BODY_X0, FLOOR1_TOP + 1, BODY_Z0, BODY_X1, 16, BODY_Z0 + wallT - 1, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0, 17, BODY_Z0, BODY_X1, PLATE, BODY_Z0 + wallT - 1, 'plaster', PAL.plaster);
  // West (-X) & East (+X) walls
  fillBox(g, BODY_X0, FLOOR1_TOP + 1, BODY_Z0, BODY_X0 + wallT - 1, 16, BODY_Z1, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X0, 17, BODY_Z0, BODY_X0 + wallT - 1, PLATE, BODY_Z1, 'plaster', PAL.plaster);
  fillBox(g, BODY_X1 - wallT + 1, FLOOR1_TOP + 1, BODY_Z0, BODY_X1, 16, BODY_Z1, 'ashlar', PAL.stoneLight);
  fillBox(g, BODY_X1 - wallT + 1, 17, BODY_Z0, BODY_X1, PLATE, BODY_Z1, 'plaster', PAL.plaster);

  // Corner stone quoins (y = 7..18) & dark oak half-timber framing across all 4 facades
  for (const [qx, qz] of [[BODY_X0, BODY_Z0], [BODY_X1, BODY_Z0], [BODY_X0, BODY_Z1], [BODY_X1, BODY_Z1]]) {
    const sx = qx === BODY_X0 ? 1 : -1;
    const sz = qz === BODY_Z0 ? 1 : -1;
    for (let y = 7; y <= 17; y += 4) {
      fillBox(g, qx - sx, y, qz - sz, qx + sx * 3, y + 2, qz + sz * 3, 'ashlar', PAL.quoin);
    }
    // Corner oak posts (y = 17..64)
    fillBox(g, qx - (sx < 0 ? 2 : 0), 17, qz - (sz < 0 ? 2 : 0), qx + (sx > 0 ? 2 : 0), PLATE, qz + (sz > 0 ? 2 : 0), 'timber', PAL.oakDark);
  }

  // Horizontal oak girdle beams & eaves wall plates around all 4 facades
  for (const by of [17, LOFT_Y, PLATE - 1]) {
    fillBox(g, BODY_X0 - 1, by, BODY_Z1 - 1, BODY_X1 + 1, by + 1, BODY_Z1 + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 1, BODY_Z0 + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X0 + 1, by + 1, BODY_Z1 + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X1 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 1, BODY_Z1 + 1, 'timber', PAL.oakDark);
  }
  // Intermediate vertical half-timber posts on Front & Rear walls
  for (const px of [52, 92]) {
    fillBox(g, px - 1, 17, BODY_Z1 - 1, px + 1, PLATE, BODY_Z1 + 1, 'timber', PAL.oakDark);
    fillBox(g, px - 1, 17, BODY_Z0 - 1, px + 1, PLATE, BODY_Z0 + 1, 'timber', PAL.oakDark);
  }
  // Intermediate vertical half-timber posts on West & East walls
  for (const pz of [50, 76]) {
    fillBox(g, BODY_X0 - 1, 17, pz - 1, BODY_X0 + 1, PLATE, pz + 1, 'timber', PAL.oakDark);
    fillBox(g, BODY_X1 - 1, 17, pz - 1, BODY_X1 + 1, PLATE, pz + 1, 'timber', PAL.oakDark);
  }

  // Clear Front (+Z) main entrance doorway (x = 64..80, y = 7..36) + carved oak doorway frame
  clearBox(g, DOOR_X0, FLOOR1_TOP + 1, BODY_Z1 - 4, DOOR_X1, FLOOR1_TOP + DOOR_H, BODY_Z1 + 2);
  fillBox(g, DOOR_X0 - 2, FLOOR1_TOP + 1, BODY_Z1 - 3, DOOR_X0, FLOOR1_TOP + DOOR_H + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X1, FLOOR1_TOP + 1, BODY_Z1 - 3, DOOR_X1 + 2, FLOOR1_TOP + DOOR_H + 2, BODY_Z1 + 1, 'timber', PAL.oakDark);
  fillBox(g, DOOR_X0 - 2, FLOOR1_TOP + DOOR_H + 1, BODY_Z1 - 3, DOOR_X1 + 2, FLOOR1_TOP + DOOR_H + 3, BODY_Z1 + 1, 'timber', PAL.oakDark);

  // Recessed glazed windows across all 4 walls (6 ground/gable windows + 2 dormer windows below = 8 total!)
  addWindowZ(g, 36, 48, 20, 34, BODY_Z1, 1, glassSpecs, isFar, true);
  addWindowZ(g, 96, 108, 20, 34, BODY_Z1, 1, glassSpecs, isFar, true);
  addWindowZ(g, 36, 48, 20, 34, BODY_Z0, -1, glassSpecs, isFar, true);
  addWindowZ(g, 96, 108, 20, 34, BODY_Z0, -1, glassSpecs, isFar, true);
  addWindowX(g, 78, 90, 20, 34, BODY_X0, -1, glassSpecs, isFar);
  addWindowX(g, 56, 68, 46, 58, BODY_X1, 1, glassSpecs, isFar);

  // -------------------------------------------------------------------------
  // 2. FRONT (+Z) GABLED ENTRY PORCH, VEGETABLE GARDEN & REAR LAUNDRY LINE
  // -------------------------------------------------------------------------
  // Stone porch deck & two wide entry steps ascending from yard pad (y = 3..6)
  fillBox(g, 56, 3, BODY_Z1 + 1, 88, FLOOR1_TOP, 114, 'ashlar', PAL.stoneMid);
  fillBox(g, 60, 3, 115, 84, 4, 118, 'ashlar', PAL.quoin);
  // Twin stone-shoed oak porch columns at (58, 112) & (86, 112)
  for (const px of [58, 86]) {
    fillBox(g, px - 2, FLOOR1_TOP + 1, 110, px + 2, 14, 114, 'ashlar', PAL.stoneLight);
    fillBox(g, px - 1, 15, 111, px + 1, 44, 113, 'timber', PAL.oakMid);
  }
  // Porch side beams, cross beam (supporting kinetic porch lantern) & solid pitched porch roof
  fillBox(g, 57, 43, BODY_Z1, 59, 45, 114, 'timber', PAL.oakDark);
  fillBox(g, 85, 43, BODY_Z1, 87, 45, 114, 'timber', PAL.oakDark);
  fillBox(g, 57, 43, 111, 87, 45, 115, 'timber', PAL.oakDark);
  // Solid pitched porch gable roof (y = 45..58, ridge along Z at x = MID_X)
  for (let dy = 0; dy <= 13; dy += 1) {
    const halfW = Math.max(1, 18 - dy);
    const y = 45 + dy;
    fillBox(g, MID_X - halfW, y, BODY_Z1 - 1, MID_X + halfW, y, 117, 'tile', dy % 2 === 0 ? PAL.slateTile : PAL.slateDark);
    if (dy <= 10) {
      clearBox(g, MID_X - halfW + 3, y, BODY_Z1 + 1, MID_X + halfW - 3, y, 113);
    }
  }
  fillBox(g, MID_X - 1, 58, BODY_Z1 - 1, MID_X + 1, 59, 117, 'timber', PAL.oakDark);

  // Front-left split-rail vegetable garden bed (x = 16..50, z = 108..126)
  fillBox(g, 18, APRON_TOP + 1, 110, 48, APRON_TOP + 2, 124, 'plaster', PAL.soilDark);
  for (const gz of [113, 117, 121]) {
    for (let gx = 21; gx <= 45; gx += 4) {
      fillBox(g, gx, APRON_TOP + 3, gz, gx + 2, APRON_TOP + 4, gz + 1, 'plaster', PAL.foliage);
    }
  }
  // Low oak split-rail garden fence posts & rails
  for (const [fx, fz] of [[16, 108], [33, 108], [50, 108], [16, 126], [33, 126], [50, 126]]) {
    fillBox(g, fx, APRON_TOP + 1, fz, fx + 1, APRON_TOP + 8, fz + 1, 'timber', PAL.oakMid);
  }
  fillBox(g, 16, APRON_TOP + 6, 108, 50, APRON_TOP + 7, 109, 'timber', PAL.oakLight);
  fillBox(g, 16, APRON_TOP + 6, 125, 50, APRON_TOP + 7, 126, 'timber', PAL.oakLight);
  fillBox(g, 16, APRON_TOP + 6, 108, 17, APRON_TOP + 7, 126, 'timber', PAL.oakLight);
  fillBox(g, 49, APRON_TOP + 6, 108, 50, APRON_TOP + 7, 126, 'timber', PAL.oakLight);

  // Rear (-Z) backyard drying laundry line posts & crossbar (x = 56..88, z = 15)
  fillBox(g, 56, APRON_TOP + 1, 15, 57, 28, 16, 'timber', PAL.oakDark);
  fillBox(g, 87, APRON_TOP + 1, 15, 88, 28, 16, 'timber', PAL.oakDark);
  fillBox(g, 56, 26, 15, 88, 27, 16, 'timber', PAL.oakLight);

  // -------------------------------------------------------------------------
  // 3. WEST (-X) STONE FIREPLACE & HOLLOW-FLUE CHIMNEY + EAST (+X) WOODSHED
  // -------------------------------------------------------------------------
  // Exterior stepped stone fireplace & chimney breast (x = 18..29, z = 54..72, y = 3..104)
  fillBox(g, 18, 3, 54, 29, 34, 72, 'ashlar', PAL.stoneMid);
  fillBox(g, 19, 35, 56, 28, 66, 70, 'ashlar', PAL.stoneLight);
  fillBox(g, 20, 67, 58, 27, 102, 68, 'ashlar', PAL.stoneMid);
  fillBox(g, 19, 103, 57, 28, 104, 69, 'ashlar', PAL.quoin);
  // Genuine hollow vertical flue rising cleanly to open crown (y = 20..104)
  clearBox(g, 22, 20, 61, 25, 104, 65);
  // Interior 1F hearth firebox opening & glowing hearth logs (emissive_glow >= 2x2x2)
  clearBox(g, 23, FLOOR1_TOP + 1, 58, 31, 22, 68);
  fillBox(g, 29, FLOOR1_TOP + 1, 56, 33, FLOOR1_TOP + 1, 70, 'ashlar', PAL.stoneDeep);
  fillBox(g, 28, 22, 56, 32, 24, 70, 'timber', PAL.oakDark);
  fillBox(g, 24, FLOOR1_TOP + 1, 60, 27, FLOOR1_TOP + 4, 66, 'timber', PAL.oakDark);
  fillBox(g, 25, FLOOR1_TOP + 3, 61, 27, FLOOR1_TOP + 6, 65, 'metal', PAL.hearthGlow, MAT_GLOW);

  // East (+X) lean-to firewood shed (x = 118..136, z = 36..88)
  fillBox(g, 118, 3, 36, 136, 4, 88, 'ashlar', PAL.stoneMid);
  for (const sz of [38, 62, 86]) {
    fillBox(g, 134, 5, sz - 1, 135, 30, sz + 1, 'timber', PAL.oakDark);
  }
  fillBox(g, 134, 29, 37, 135, 31, 87, 'timber', PAL.oakDark);
  // Sloped lean-to blue-slate shed roof solidly tied into east wall (x = 117..138)
  for (let dx = 0; dx <= 20; dx += 1) {
    const sy = 40 - Math.floor(dx * 0.52);
    fillBox(g, 117 + dx, sy, 35, 117 + dx, sy + 2, 89, 'tile', dx % 2 === 0 ? PAL.slateTile : PAL.slateDark);
  }
  // Stacked split firewood logs inside lean-to shed (solidly resting row-on-row)
  for (let ly = 5; ly <= 19; ly += 2) {
    fillBox(g, 121, ly, 42, 131, ly + 1, 82, 'timber', ly % 2 === 0 ? PAL.plank : PAL.oakMid);
    fillBox(g, 131, ly, 42, 132, ly + 1, 82, 'timber', PAL.endgrain);
  }

  // -------------------------------------------------------------------------
  // 4. STEEP PITCHED BLUE-SLATE ROOF, GABLE WALLS & FRONT/REAR DORMERS
  // -------------------------------------------------------------------------
  // West & East triangular plaster gable walls filling under the pitched roof (y = 65..96)
  for (let y = PLATE + 1; y <= RIDGE_Y - 2; y += 1) {
    const dy = y - PLATE;
    const halfZ = Math.max(0, Math.round(37 - dy * 1.12));
    if (halfZ > 0) {
      fillBox(g, BODY_X0, y, 63 - halfZ, BODY_X0 + 3, y, 63 + halfZ, 'plaster', PAL.plaster);
      fillBox(g, BODY_X1 - 3, y, 63 - halfZ, BODY_X1, y, 63 + halfZ, 'plaster', PAL.plaster);
    }
  }
  // Solid timber eaves soffit bridging wall plate out to overhanging eaves
  fillBox(g, BODY_X0 - 5, PLATE - 1, BODY_Z0 - 5, BODY_X1 + 5, PLATE, BODY_Z0 + 2, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 5, PLATE - 1, BODY_Z1 - 2, BODY_X1 + 5, PLATE, BODY_Z1 + 5, 'timber', PAL.oakDark);

  // Steep pitched blue-slate roof (solid 5-cell shell, ridge along X at z = 63, y = 63..98)
  const tileFn = getPainter('tile', PAL.slateTile);
  const tileDarkFn = getPainter('tile', PAL.slateDark);
  for (let dy = 0; dy <= RIDGE_Y - PLATE + 1; dy += 1) {
    const y = PLATE - 1 + dy;
    const spanZ = Math.max(1, Math.round(43 - dy * 1.2));
    for (let x = BODY_X0 - 6; x <= BODY_X1 + 6; x += 1) {
      const isBarge = x <= BODY_X0 - 4 || x >= BODY_X1 + 4;
      for (const side of [-1, 1]) {
        for (let t = 0; t < 5; t += 1) {
          const z = 63 + side * Math.max(0, spanZ - t);
          if (z >= 0 && z < GRID_D) {
            if (isBarge && t <= 1) {
              g.set(x, y, z, getPainter('timber', PAL.oakDark)(x & ~1, y & ~1, z & ~1));
            } else {
              g.set(x, y, z, (dy % 2 === 0 ? tileFn : tileDarkFn)(x & ~1, y & ~1, z & ~1));
            }
          }
        }
      }
    }
  }
  // Proud oak ridge beam & bronze end finials
  fillBox(g, BODY_X0 - 6, RIDGE_Y, 62, BODY_X1 + 6, RIDGE_Y + 1, 64, 'timber', PAL.oakDark);
  fillBox(g, BODY_X0 - 6, RIDGE_Y + 2, 62, BODY_X0 - 5, RIDGE_Y + 4, 64, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, BODY_X1 + 5, RIDGE_Y + 2, 62, BODY_X1 + 6, RIDGE_Y + 4, 64, 'metal', PAL.bronze, MAT_METAL);

  // Front (+Z) & Rear (-Z) Gabled Dormers illuminating the 1.5F sleeping loft (2 more glassPanes!)
  for (const [dzWall, outDir] of [[90, 1], [36, -1]]) {
    const dzBack = outDir > 0 ? dzWall - 14 : dzWall + 14;
    const za = Math.min(dzWall, dzBack);
    const zb = Math.max(dzWall, dzBack);
    // Dormer side cheeks & front face
    fillBox(g, MID_X - 8, 66, za, MID_X + 8, 80, zb, 'plaster', PAL.plasterShade);
    clearBox(g, MID_X - 5, 68, za + (outDir > 0 ? 0 : 2), MID_X + 5, 78, zb - (outDir > 0 ? 2 : 0));
    // Dormer pitched slate roof
    for (let dy = 0; dy <= 7; dy += 1) {
      const hw = Math.max(1, 10 - dy);
      fillBox(g, MID_X - hw, 80 + dy, za - 1, MID_X + hw, 81 + dy, zb + 1, 'tile', dy % 2 === 0 ? PAL.slateTile : PAL.slateDark);
    }
    addWindowZ(g, MID_X - 5, MID_X + 5, 68, 78, dzWall, outDir, glassSpecs, isFar, false);
  }

  // -------------------------------------------------------------------------
  // 5. ENTERABLE 1.5-STORY INTERIOR: 1F LIVING/DINING, STAIRCASE & LOFT BEDS
  // -------------------------------------------------------------------------
  // 1F Oak Dining Table & Twin Benches (x = 64..84, z = 58..70)
  fillBox(g, 64, FLOOR1_TOP + 8, 60, 84, FLOOR1_TOP + 9, 68, 'timber', PAL.plank);
  for (const [lx, lz] of [[65, 61], [83, 61], [65, 67], [83, 67]]) {
    fillBox(g, lx, FLOOR1_TOP + 1, lz, lx + 1, FLOOR1_TOP + 7, lz + 1, 'timber', PAL.oakDark);
  }
  fillBox(g, 66, FLOOR1_TOP + 4, 55, 82, FLOOR1_TOP + 5, 58, 'timber', PAL.oakLight);
  fillBox(g, 66, FLOOR1_TOP + 4, 70, 82, FLOOR1_TOP + 5, 73, 'timber', PAL.oakLight);
  for (const bx of [67, 81]) {
    fillBox(g, bx, FLOOR1_TOP + 1, 56, bx, FLOOR1_TOP + 3, 57, 'timber', PAL.oakDark);
    fillBox(g, bx, FLOOR1_TOP + 1, 71, bx, FLOOR1_TOP + 3, 72, 'timber', PAL.oakDark);
  }

  // 1F Sideboard Pantry Storage Chest against NW interior wall (x = 34..48, z = 31..37)
  fillBox(g, 34, FLOOR1_TOP + 1, 31, 48, FLOOR1_TOP + 10, 37, 'timber', PAL.oakMid);
  fillBox(g, 33, FLOOR1_TOP + 10, 31, 49, FLOOR1_TOP + 11, 38, 'timber', PAL.plank);
  fillBox(g, 39, FLOOR1_TOP + 5, 38, 43, FLOOR1_TOP + 6, 38, 'metal', PAL.bronze, MAT_METAL);

  // 1.5F Open-Railed Sleeping Loft Deck covering rear half (x = 30..114, z = 30..62, y = LOFT_Y)
  fillBox(g, BODY_X0 + 4, LOFT_Y - 1, BODY_Z0 + 4, BODY_X1 - 4, LOFT_Y, 62, 'timber', PAL.plank);
  // Carve stairwell headroom opening (x = 94..114, z = 46..63) leaving rear loft landing solid at z = 30..45
  clearBox(g, 94, LOFT_Y - 1, 46, 114, LOFT_Y + 24, 63);
  // Open timber balustrade railing overlooking 1F living room & stairwell edge
  fillBox(g, BODY_X0 + 4, LOFT_Y + 8, 61, 93, LOFT_Y + 9, 62, 'timber', PAL.oakDark);
  for (let rx = BODY_X0 + 6; rx <= 92; rx += 6) {
    fillBox(g, rx, LOFT_Y + 1, 61, rx + 1, LOFT_Y + 8, 62, 'timber', PAL.oakMid);
  }
  fillBox(g, 92, LOFT_Y + 8, 46, 93, LOFT_Y + 9, 62, 'timber', PAL.oakDark);
  for (let rz = 48; rz <= 60; rz += 6) {
    fillBox(g, 92, LOFT_Y + 1, rz, 93, LOFT_Y + 8, rz + 1, 'timber', PAL.oakMid);
  }

  // Wide 1:2 Switchback Oak Staircase along East interior (1F y = 6 -> Mid-Landing y = 25 -> Loft y = 44)
  // Flight 1 (x = 94..103): 19 steps (rise = 1, tread = 2) climbing South from z = 46..83, y = 7..25
  for (let step = 0; step < 19; step += 1) {
    const sy = FLOOR1_TOP + 1 + step; // 7..25
    const sz0 = 46 + step * 2;
    const sz1 = sz0 + 1;
    fillBox(g, 94, FLOOR1_TOP + 1, sz0, 103, sy, sz1, 'timber', PAL.oakDark);
    fillBox(g, 94, sy, sz0, 103, sy, sz1, 'timber', step % 2 === 0 ? PAL.plank : PAL.oakLight);
  }
  // Mid-Landing (x = 94..114, z = 84..95, y = 7..25)
  fillBox(g, 94, FLOOR1_TOP + 1, 84, 114, 24, 95, 'timber', PAL.oakDark);
  fillBox(g, 94, 25, 84, 114, 25, 95, 'timber', PAL.plank);
  // Flight 2 (x = 104..114): 19 steps (rise = 1, tread = 2) climbing North from z = 83..46, y = 26..44
  for (let step = 0; step < 19; step += 1) {
    const sy = 26 + step; // 26..44
    const sz1 = 83 - step * 2;
    const sz0 = sz1 - 1;
    fillBox(g, 104, FLOOR1_TOP + 1, sz0, 114, sy, sz1, 'timber', PAL.oakDark);
    fillBox(g, 104, sy, sz0, 114, sy, sz1, 'timber', step % 2 === 0 ? PAL.plank : PAL.oakLight);
  }

  // Twin Settler Wooden Beds on the 1.5F Sleeping Loft (x = 36..54 and x = 66..84, z = 33..49)
  for (const bx0 of [36, 66]) {
    fillBox(g, bx0, LOFT_Y + 1, 33, bx0 + 18, LOFT_Y + 4, 49, 'timber', PAL.oakDark);
    fillBox(g, bx0 + 1, LOFT_Y + 5, 34, bx0 + 17, LOFT_Y + 6, 48, 'plaster', PAL.linen);
    fillBox(g, bx0 + 1, LOFT_Y + 6, 39, bx0 + 17, LOFT_Y + 7, 48, 'plaster', PAL.quiltWarm);
    fillBox(g, bx0, LOFT_Y + 1, 33, bx0 + 18, LOFT_Y + 9, 34, 'timber', PAL.oakMid);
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
      position: [map.toX(60.5), map.toY(42.5), map.toZ(113.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(16 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainBlue,
    },
    {
      id: 'front_porch_right_curtain',
      position: [map.toX(83.5), map.toY(42.5), map.toZ(113.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(16 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainBlue,
    },
    {
      id: 'rear_laundry_linen_sheet',
      position: [map.toX(66), map.toY(26), map.toZ(15.5)],
      rotation: [0, 0, 0],
      size: [+(10 * VS).toFixed(4), +(12 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.linen,
    },
    {
      id: 'rear_laundry_blue_cloth',
      position: [map.toX(79), map.toY(26), map.toZ(15.5)],
      rotation: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(11 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.curtainBlue,
    },
  ];

  // Child 1: `cottage_front_door` (actuator/rotate around Y hinge at left jamb x = DOOR_X0 + 1)
  const gDoor = new VoxelCraftGrid(16, 30, 3, { voxelSizeMeters: VS });
  fillBox(gDoor, 0, 0, 0, 14, 29, 2, 'timber', PAL.oakMid);
  fillBox(gDoor, 1, 2, 0, 13, 27, 0, 'timber', PAL.oakLight);
  // Forged-iron strap hinges & bronze ring latch
  fillBox(gDoor, 0, 5, 0, 7, 6, 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gDoor, 0, 23, 0, 7, 24, 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gDoor, 11, 13, 2, 13, 15, 2, 'metal', PAL.bronze, MAT_METAL);
  // Shift X by -7.5 cells so left hinge sits cleanly at local x = 0 (buildCraftAssetHandle centers X on 0)
  const doorWorldPos = Object.freeze([
    map.toX(DOOR_X0 + 1),
    map.toY(FLOOR1_TOP + 1),
    map.toZ(BODY_Z1 - 1),
  ]);
  const doorChild = buildKineticChild(DOOR_NODE, gDoor, -7.5, 0, 0, doorWorldPos, lodLevel);

  // Child 2: `cottage_porch_lantern` (oscillate around Z from front porch crossbeam, emissive_glow >= 2x2x2)
  const gLantern = new VoxelCraftGrid(6, 10, 6, { voxelSizeMeters: VS });
  fillBox(gLantern, 2, 8, 2, 3, 9, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gLantern, 1, 6, 1, 4, 7, 4, 'metal', PAL.bronze, MAT_METAL);
  fillBox(gLantern, 2, 2, 2, 3, 5, 3, 'metal', PAL.lanternGlow, MAT_GLOW);
  fillBox(gLantern, 1, 0, 1, 4, 1, 4, 'metal', PAL.ironDark, MAT_METAL);
  // Shift Y by 9.5 cells so top suspension ring sits cleanly at local y = 0
  const lanternWorldPos = Object.freeze([
    map.toX(MID_X + 0.5),
    map.toY(43.5),
    map.toZ(113.5),
  ]);
  const lanternChild = buildKineticChild(LANTERN_NODE, gLantern, 0, 9.5, 0, lanternWorldPos, lodLevel);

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
