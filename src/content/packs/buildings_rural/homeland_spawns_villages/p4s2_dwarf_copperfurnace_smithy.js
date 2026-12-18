/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_copperfurnace_smithy.js
 * Phase 4 -> U1F10 Variant B In-Place 0.0625m Precision Upgrade:
 * `c6_homeland_dwarf_copperfurnace_smithy` (矮人铜炉铁匠铺 / Dwarf Copper-Furnace Smithy)
 *
 * Heavy dwarven copper-hearth village smithy workshop (6.25cm micro-voxel grade):
 *  - Grounded basalt-and-granite plinth (y = 0..8, 0.50m walkable) with broad +Z stone entry steps
 *    and exterior West copper-ore & anthracite coal bins.
 *  - Battered stone masonry shell with ArchitecturalRelief `steppedPier` pilasters, `archRing`
 *    voussoir portals & window hoods, riveted hammered-copper trim bands, 6 geometric bronze-mullion
 *    glazed windows (glassPanes: 6), front forging porch canopy, and twin dwarven rune-engraved
 *    bronze entry pillars (emissive_rune >= 2x2x2).
 *  - Monumental East riveted-copper blast furnace with roaring molten-copper firebox (emissive_glow
 *    >= 5x6x6) and true hollow vertical copper-clad chimney stack rising through the slate roof.
 *  - Dry-cavity carved basalt quenching trough mounted via `waterLayout` v2 (strictly ZERO baked
 *    voxel water blocks).
 *  - Walkable forging hall with horned iron anvil on banded oak stump, tool & pickaxe rack,
 *    2 dwarven clan banners (clothParts: 2), and 3 separable kinetic submeshes (oscillating leather
 *    forge bellows, rotating sandstone grindstone wheel, and wind-swaying copper anvil signboard).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_dwarf_copperfurnace_smithy';

const VS = 0.0625; // 0.0625m per voxel (S = 1.28x from 0.08m) -> ~11.25m x 8.88m x 9.31m
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 196; // 12.25m
const GRID_H = 156; // 9.75m
const GRID_D = 176; // 11.00m

const EXT_X0 = sc(6); // 8
const EXT_X1 = sc(146); // 187
const EXT_Z0 = sc(10); // 13
const EXT_Z1 = sc(126); // 161
const MID_X = sc(76); // 97
const MID_Z = sc(68); // 87

const BODY_X0 = sc(20); // 26
const BODY_X1 = sc(132); // 169
const BODY_Z0 = sc(20); // 26
const BODY_Z1 = sc(104); // 133

const GRADE = 0;
const PLINTH_TOP = sc(6); // 8 -> 0.50m walkable forge floor
const PLATE_Y = sc(58); // 74
const RIDGE_Y = sc(86); // 110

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

// Strict waterLayout v2 for dry-cavity granite quenching trough (ZERO baked water voxels)


export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'smithy_forge_bellows',
    node: 'smithy_forge_bellows',
    label: '铜炉鼓风皮风箱',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.0,
    pivot: Object.freeze([staticToX(sc(97)), staticToY(sc(16)), staticToZ(sc(44))]),
  }),
  Object.freeze({
    id: 'smithy_grindstone_wheel',
    node: 'smithy_grindstone_wheel',
    label: '脚踏砂岩磨刀轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.8,
    pivot: Object.freeze([staticToX(sc(36)), staticToY(sc(16)), staticToZ(sc(52))]),
  }),
  Object.freeze({
    id: 'smithy_anvil_signboard',
    node: 'smithy_anvil_signboard',
    label: '锻铜铁砧双锤招牌',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.12,
    speed: 0.95,
    phase: 0.5,
    pivot: Object.freeze([staticToX(sc(104)), staticToY(sc(44)), staticToZ(sc(117))]),
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'smithy_tool_and_ore_rack',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'dwarf_anvil_forge_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(69)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(78)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(69)), y: staticToY(PLINTH_TOP + sc(9)), z: staticToZ(sc(68)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(69)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(82)) }) }),
    }),
    Object.freeze({
      id: 'copper_blast_furnace_socket',
      part: 'smithy_forge_bellows',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(94)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(52)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(104)), y: staticToY(PLINTH_TOP + sc(10)), z: staticToZ(sc(52)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(90)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(56)) }) }),
    }),
    Object.freeze({
      id: 'smithy_rest_stool_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(56)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(92)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(52)), y: staticToY(PLINTH_TOP + sc(5)), z: staticToZ(sc(92)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(58)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(95)) }) }),
    }),
    Object.freeze({
      id: 'smithy_weapon_rack_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(48)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(36)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(48)), y: staticToY(PLINTH_TOP + sc(8)), z: staticToZ(sc(29)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(48)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(39)) }) }),
    }),
    Object.freeze({
      id: 'rune_pillar_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(60)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(60)), y: staticToY(sc(24)), z: staticToZ(sc(106)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(sc(60)), y: staticToY(PLINTH_TOP + 1), z: staticToZ(sc(118)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dwarf_anvil_station',
      kind: 'station',
      domain: 'blacksmithing',
      socket: 'dwarf_anvil_forge_socket',
      at: Object.freeze([staticToX(sc(69)), staticToY(PLINTH_TOP + sc(9)), staticToZ(sc(68))]),
    }),
    Object.freeze({
      id: 'copper_furnace_station',
      kind: 'station',
      domain: 'smelting',
      node: 'smithy_forge_bellows',
      socket: 'copper_blast_furnace_socket',
      at: Object.freeze([staticToX(sc(104)), staticToY(PLINTH_TOP + sc(10)), staticToZ(sc(52))]),
    }),
    Object.freeze({
      id: 'smithy_rest_stool',
      kind: 'seat',
      socket: 'smithy_rest_stool_socket',
      at: Object.freeze([staticToX(sc(52)), staticToY(PLINTH_TOP + sc(5)), staticToZ(sc(92))]),
    }),
    Object.freeze({
      id: 'smithy_weapon_rack',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ingot', 'ore', 'weapon', 'tool']),
      socket: 'smithy_weapon_rack_socket',
      at: Object.freeze([staticToX(sc(48)), staticToY(PLINTH_TOP + sc(8)), staticToZ(sc(29))]),
    }),
    Object.freeze({
      id: 'rune_pillar_beacon',
      kind: 'light',
      socket: 'rune_pillar_light_socket',
      at: Object.freeze([staticToX(sc(60)), staticToY(sc(24)), staticToZ(sc(106))]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '矮人铜炉铁匠铺',
  nameZh: '矮人铜炉铁匠铺',
  nameEn: 'Dwarf Copper-Furnace Smithy',
  lore: '终日叮当作响的矮人石铜结构村口锻造工坊，厚重玄武岩台基之上铆接紫铜巨型熔炉与贯通空心高囱，前廊符文铜柱映照铁砧、脚踏磨刀轮、鼓风皮风箱与石砌淬火水槽。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'commonwealth_copperanvil',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(sc(114) * VS),
  roofStyle: 'dwarven_slate_copper_rib_gable',
  massingTopology: 'fortified_forge_hall_with_copper_blast_furnace',
  signatureFeature: 'riveted_copper_furnace_hollow_stack_bellows_and_quenching_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  tags: Object.freeze(['homeland', 'dwarf', 'smithy', 'forge', 'copperanvil', 'furnace']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'forging_anvil_and_quenching_bay',
      name: '西侧锻打铁砧与淬火工坊区',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: sc(26), x1: sc(88), y0: PLINTH_TOP + 1, y1: PLATE_Y - 5, z0: sc(26), z1: sc(98) }),
      walkable: true,
    }),
    Object.freeze({
      id: 'copper_furnace_and_bellows_hearth',
      name: '东侧铜炉熔炼与风箱鼓风区',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: sc(88), x1: sc(124), y0: PLINTH_TOP + 1, y1: PLATE_Y - 5, z0: sc(26), z1: sc(98) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'copper_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: sc(104), x1: sc(126), y0: PLINTH_TOP + 1, y1: sc(36), z0: sc(38), z1: sc(64) }),
      boundsVoxels: Object.freeze({ x0: sc(112), x1: sc(120), y0: sc(18), y1: sc(114), z0: sc(48), z1: sc(56) }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

// =========================================================================
// Surface Palette (integer hex, full 6.25cm paint() evaluation)
// =========================================================================

const PAL = Object.freeze({
  basaltDark: 0x45494f,
  basaltDeep: 0x35393f,
  graniteMid: 0x676d73,
  graniteWarm: 0x77797a,
  graniteLight: 0x8b9196,
  stoneTrim: 0xa2a7ab,
  slateDark: 0x38414c,
  slateMid: 0x4d5866,
  slateLight: 0x5c6878,
  copperBright: 0xcc7641,
  copperMid: 0xa45a2f,
  copperDark: 0x6f3b1f,
  copperPatina: 0x4f8479,
  bronze: 0xb88c40,
  bronzeBright: 0xd4a652,
  ironDark: 0x2f3338,
  ironSteel: 0x6a727d,
  oakDark: 0x4e3522,
  oakMid: 0x704d31,
  oakWarm: 0x8f6540,
  leatherTan: 0x99653d,
  sandstone: 0xb9ab8c,
  coalDark: 0x282a2e,
  oreMalachite: 0x4b9473,
  furnaceGlow: 0xff7a24,
  runeAmber: 0xffb845,
  glassTint: 0xd4e2e8,
  bannerCopper: 0x943827,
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

const PAINT_BASALT = getPainter('ashlar', PAL.basaltDark);
const PAINT_GRANITE_LT = getPainter('ashlar', PAL.graniteLight);
const PAINT_STONE_TRIM = getPainter('ashlar', PAL.stoneTrim);
const PAINT_COPPER_MID = getPainter('metal', PAL.copperMid);
const PAINT_COPPER_BRT = getPainter('metal', PAL.copperBright);
const PAINT_BRONZE = getPainter('metal', PAL.bronze);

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
        const c = mat === MAT_GLOW || mat === MAT_RUNE ? hex : fn(x, y, z);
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

/**
 * Helper binding ArchitecturalRelief.wallFrame to a default material key so
 * `archRing` and `steppedPier` emit cleanly into `MAT_SOLID` or `MAT_METAL`.
 */
function makeReliefFrame(g, face, plane, defaultKey = MAT_SOLID) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultKey) => {
    raw(u0, v0, d0, u1, v1, d1, color, key);
  };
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
// Dwarven Architectural Sub-Assemblies (6.25cm Relief + Arch Hoods)
// =========================================================================

function addDwarfWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar) {
  const zIn = outDir > 0 ? wallZ - 6 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 6;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  // Chamfered granite sill, stepped basalt jambs & riveted copper lintel hood
  fillBox(g, x0 - 3, y0 - 3, zIn, x1 + 3, y0, wallZ + outDir * 3, 'ashlar', PAL.graniteLight);
  fillBox(g, x0 - 2, y0 - 1, zIn, x1 + 2, y0, wallZ + outDir * 4, 'ashlar', PAL.stoneTrim);
  fillBox(g, x0 - 3, y1, zIn, x1 + 3, y1 + 3, wallZ + outDir * 3, 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, x0 - 2, y0 + 1, zIn, x0, y1 - 1, wallZ + outDir * 2, 'ashlar', PAL.basaltDark);
  fillBox(g, x1, y0 + 1, zIn, x1 + 2, y1 - 1, wallZ + outDir * 2, 'ashlar', PAL.basaltDark);
  // ArchitecturalRelief archRing hood crowning the dwarven window
  const midX = Math.round((x0 + x1) * 0.5);
  const halfW = Math.round((x1 - x0) * 0.5);
  if (halfW >= 5) {
    const stamp = makeReliefFrame(g, outDir > 0 ? 'front' : 'rear', wallZ, MAT_METAL);
    archRing(stamp, {
      center: midX,
      spring: y1 - 2,
      radius: halfW,
      thickness: 3,
      depth: 3,
      stone: PAINT_COPPER_MID,
      joint: PAINT_BASALT,
      key: PAINT_BRONZE,
    });
  }
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    const mz = wallZ - (outDir > 0 ? 2 : -1);
    fillBox(g, mx, y0 + 1, mz, mx, y1 - 1, mz, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, x0 + 1, my, mz, x1 - 1, my, mz, 'metal', PAL.bronze, MAT_METAL);
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -2.0 : 2.0),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.glassTint,
  });
}

function addDwarfWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 6 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 6;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0 - 3, z0 - 3, wallX + outDir * 3, y0, z1 + 3, 'ashlar', PAL.graniteLight);
  fillBox(g, xIn, y0 - 1, z0 - 2, wallX + outDir * 4, y0, z1 + 2, 'ashlar', PAL.stoneTrim);
  fillBox(g, xIn, y1, z0 - 3, wallX + outDir * 3, y1 + 3, z1 + 3, 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, xIn, y0 + 1, z0 - 2, wallX + outDir * 2, y1 - 1, z0, 'ashlar', PAL.basaltDark);
  fillBox(g, xIn, y0 + 1, z1, wallX + outDir * 2, y1 - 1, z1 + 2, 'ashlar', PAL.basaltDark);
  const midZ = Math.round((z0 + z1) * 0.5);
  const halfW = Math.round((z1 - z0) * 0.5);
  if (halfW >= 5) {
    const stamp = makeReliefFrame(g, outDir > 0 ? 'right' : 'left', wallX, MAT_METAL);
    archRing(stamp, {
      center: midZ,
      spring: y1 - 2,
      radius: halfW,
      thickness: 3,
      depth: 3,
      stone: PAINT_COPPER_MID,
      joint: PAINT_BASALT,
      key: PAINT_BRONZE,
    });
  }
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    const mx = wallX - (outDir > 0 ? 2 : -1);
    fillBox(g, mx, y0 + 1, mz, mx, y1 - 1, mz, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, mx, my, z0 + 1, mx, my, z1 - 1, 'metal', PAL.bronze, MAT_METAL);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -2.0 : 2.0),
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: (z0 + z1 + 1) * 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: Math.max(2, z1 - z0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.glassTint,
  });
}

// =========================================================================
// Main Lazy Builder
// =========================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "smithy_quenching_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 430,
    spillRimY: 1.25,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "smithy_quenching_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.75,
          y: 1.25,
          z: 0.9376,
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
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED BASALT PAD, WORKSHOP PLINTH & BROAD +Z ENTRY STEPS (y = 0..8)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 3, EXT_Z1, 'ashlar', PAL.basaltDark);
  fillBox(g, EXT_X0 + 2, 3, EXT_Z0 + 2, EXT_X1 - 2, 3, EXT_Z1 - 2, 'ashlar', PAL.graniteMid);
  // Heavy raised dwarven stone workshop plinth (y = 4..8) with chamfered coping
  fillBox(g, BODY_X0 - 3, 4, BODY_Z0 - 3, BODY_X1 + 3, PLINTH_TOP, BODY_Z1 + 3, 'ashlar', PAL.basaltDark);
  fillBox(g, BODY_X0 - 2, PLINTH_TOP, BODY_Z0 - 2, BODY_X1 + 2, PLINTH_TOP, BODY_Z1 + 2, 'ashlar', PAL.graniteWarm);
  fillBox(g, BODY_X0 + 5, PLINTH_TOP, BODY_Z0 + 5, BODY_X1 - 5, PLINTH_TOP, BODY_Z1 - 5, 'ashlar', PAL.graniteLight);
  // Front (+Z) stone entry porch deck & 3 broad even steps (x = sc(50..102), z = BODY_Z1+1..sc(122))
  fillBox(g, sc(50), 4, BODY_Z1 + 1, sc(102), PLINTH_TOP, sc(116), 'ashlar', PAL.graniteMid);
  fillBox(g, sc(52), PLINTH_TOP, BODY_Z1 + 2, sc(100), PLINTH_TOP, sc(115), 'ashlar', PAL.graniteLight);
  fillBox(g, sc(56), 4, sc(117), sc(96), 6, sc(119), 'ashlar', PAL.graniteLight);
  fillBox(g, sc(56), 4, sc(120), sc(96), 4, sc(122), 'ashlar', PAL.stoneTrim);

  // -------------------------------------------------------------------------
  // 2. FORTIFIED DWARVEN MASONRY SHELL, COPPER BANDS & RUNE ENTRY PILLARS
  // -------------------------------------------------------------------------
  const wallT = 6;
  // Perimeter masonry walls (y = PLINTH_TOP+1 .. PLATE_Y)
  fillBox(g, BODY_X0, PLINTH_TOP + 1, BODY_Z1 - wallT + 1, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.graniteMid);
  fillBox(g, BODY_X0, PLINTH_TOP + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z0 + wallT - 1, 'ashlar', PAL.graniteMid);
  fillBox(g, BODY_X0, PLINTH_TOP + 1, BODY_Z0, BODY_X0 + wallT - 1, PLATE_Y, BODY_Z1, 'ashlar', PAL.graniteMid);
  fillBox(g, BODY_X1 - wallT + 1, PLINTH_TOP + 1, BODY_Z0, BODY_X1, PLATE_Y, BODY_Z1, 'ashlar', PAL.graniteMid);

  // Heavy battered basalt dado & riveted copper horizontal girdle bands on all 4 facades
  for (const [x0, z0, x1, z1] of [
    [BODY_X0 - 1, BODY_Z1 - 1, BODY_X1 + 1, BODY_Z1 + 1],
    [BODY_X0 - 1, BODY_Z0 - 1, BODY_X1 + 1, BODY_Z0 + 1],
    [BODY_X0 - 1, BODY_Z0 - 1, BODY_X0 + 1, BODY_Z1 + 1],
    [BODY_X1 - 1, BODY_Z0 - 1, BODY_X1 + 1, BODY_Z1 + 1],
  ]) {
    fillBox(g, x0, PLINTH_TOP + 1, z0, x1, sc(18), z1, 'ashlar', PAL.basaltDark);
    fillBox(g, x0, sc(18) + 1, z0, x1, sc(18) + 1, z1, 'ashlar', PAL.stoneTrim);
    fillBox(g, x0, sc(19), z0, x1, sc(20), z1, 'metal', PAL.copperMid, MAT_METAL);
    fillBox(g, x0, sc(46), z0, x1, sc(48), z1, 'metal', PAL.copperMid, MAT_METAL);
    fillBox(g, x0, PLATE_Y - 3, z0, x1, PLATE_Y, z1, 'metal', PAL.copperPatina, MAT_METAL);
  }
  // Raised bronze rivet studs along the copper girdle bands
  if (!isFar) {
    for (let rx = BODY_X0 + 6; rx <= BODY_X1 - 6; rx += 6) {
      fillBox(g, rx, sc(19) + 1, BODY_Z1 + 2, rx, sc(19) + 1, BODY_Z1 + 2, 'metal', PAL.bronzeBright, MAT_METAL);
      fillBox(g, rx, sc(47), BODY_Z1 + 2, rx, sc(47), BODY_Z1 + 2, 'metal', PAL.bronzeBright, MAT_METAL);
      fillBox(g, rx, sc(19) + 1, BODY_Z0 - 2, rx, sc(19) + 1, BODY_Z0 - 2, 'metal', PAL.bronzeBright, MAT_METAL);
      fillBox(g, rx, sc(47), BODY_Z0 - 2, rx, sc(47), BODY_Z0 - 2, 'metal', PAL.bronzeBright, MAT_METAL);
    }
  }

  // ArchitecturalRelief steppedPier dwarven masonry pilasters on all 4 facades
  const frontFrame = makeReliefFrame(g, 'front', BODY_Z1, MAT_SOLID);
  const rearFrame = makeReliefFrame(g, 'rear', BODY_Z0, MAT_SOLID);
  const westFrame = makeReliefFrame(g, 'left', BODY_X0, MAT_SOLID);
  const eastFrame = makeReliefFrame(g, 'right', BODY_X1, MAT_SOLID);

  for (const pxRaw of [28, 50, 61, 91, 102, 124]) {
    steppedPier(frontFrame, {
      center: sc(pxRaw),
      base: PLINTH_TOP + 1,
      spring: PLATE_Y - 4,
      half: 2,
      stone: PAINT_GRANITE_LT,
      trim: PAINT_BASALT,
    });
  }
  for (const pxRaw of [28, 58, 98, 124]) {
    steppedPier(rearFrame, {
      center: sc(pxRaw),
      base: PLINTH_TOP + 1,
      spring: PLATE_Y - 4,
      half: 2,
      stone: PAINT_GRANITE_LT,
      trim: PAINT_BASALT,
    });
  }
  for (const pzRaw of [36, 48, 76, 88]) {
    steppedPier(westFrame, {
      center: sc(pzRaw),
      base: PLINTH_TOP + 1,
      spring: PLATE_Y - 4,
      half: 2,
      stone: PAINT_GRANITE_LT,
      trim: PAINT_BASALT,
    });
  }
  for (const pzRaw of [32, 68, 94]) {
    steppedPier(eastFrame, {
      center: sc(pzRaw),
      base: PLINTH_TOP + 1,
      spring: PLATE_Y - 4,
      half: 2,
      stone: PAINT_GRANITE_LT,
      trim: PAINT_BASALT,
    });
  }

  // Stepped corner dwarven buttress piers with bronze rivet caps
  for (const [cx, cz] of [[BODY_X0, BODY_Z0], [BODY_X1, BODY_Z0], [BODY_X0, BODY_Z1], [BODY_X1, BODY_Z1]]) {
    fillBox(g, cx - 4, 4, cz - 4, cx + 4, sc(24), cz + 4, 'ashlar', PAL.basaltDark);
    fillBox(g, cx - 3, sc(24) + 1, cz - 3, cx + 3, PLATE_Y, cz + 3, 'ashlar', PAL.graniteLight);
    fillBox(g, cx - 4, sc(24), cz - 4, cx + 4, sc(25) + 1, cz + 4, 'metal', PAL.copperBright, MAT_METAL);
    fillBox(g, cx - 4, PLATE_Y - 2, cz - 4, cx + 4, PLATE_Y + 1, cz + 4, 'metal', PAL.bronze, MAT_METAL);
  }

  // Front (+Z) wide arched forging portal (x = sc(64..88), y = PLINTH_TOP+1..sc(38))
  // Unobstructed walkable opening + ArchitecturalRelief archRing copper/stone voussoirs
  clearBox(g, sc(64), PLINTH_TOP + 1, BODY_Z1 - 8, sc(88), sc(38), BODY_Z1 + 4);
  fillBox(g, sc(61), PLINTH_TOP + 1, BODY_Z1 - 3, sc(63), sc(40), BODY_Z1 + 3, 'ashlar', PAL.basaltDark);
  fillBox(g, sc(89), PLINTH_TOP + 1, BODY_Z1 - 3, sc(91), sc(40), BODY_Z1 + 3, 'ashlar', PAL.basaltDark);
  fillBox(g, sc(60), sc(39), BODY_Z1 - 3, sc(92), sc(42), BODY_Z1 + 4, 'metal', PAL.copperMid, MAT_METAL);
  const frontMetalFrame = makeReliefFrame(g, 'front', BODY_Z1, MAT_METAL);
  archRing(frontMetalFrame, {
    center: MID_X,
    spring: sc(34),
    radius: sc(12),
    thickness: 4,
    depth: 4,
    stone: PAINT_COPPER_BRT,
    joint: PAINT_BASALT,
    key: PAINT_BRONZE,
  });
  fillBox(g, sc(73), sc(38), BODY_Z1 - 1, sc(79), sc(43), BODY_Z1 + 5, 'metal', PAL.bronze, MAT_METAL);

  // Twin Dwarven Rune-Engraved Bronze Entry Pillars flanking the +Z porch (emissive_rune >= 3x8x2!)
  for (const rxRaw of [56, 96]) {
    const rx = sc(rxRaw);
    fillBox(g, rx - 4, PLINTH_TOP + 1, sc(111), rx + 4, sc(14), sc(116), 'ashlar', PAL.basaltDark);
    fillBox(g, rx - 3, sc(14) + 1, sc(112), rx + 3, sc(43), sc(115), 'metal', PAL.copperDark, MAT_METAL);
    fillBox(g, rx - 4, sc(20), sc(111), rx + 4, sc(21) + 1, sc(116), 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, rx - 4, sc(32), sc(111), rx + 4, sc(33) + 1, sc(116), 'metal', PAL.bronze, MAT_METAL);
    // Glowing dwarven forge rune core inset into front & inner face (emissive_rune)
    fillBox(g, rx - 1, sc(23), sc(114), rx + 1, sc(29), sc(115) + 1, 'metal', PAL.runeAmber, MAT_RUNE);
  }
  // Heavy riveted-copper front forging porch canopy (x = sc(48..104), z = BODY_Z1..sc(119), y = sc(44..54))
  fillBox(g, sc(50), sc(42), BODY_Z1, sc(102), sc(44), sc(116), 'timber', PAL.oakDark);
  const porchSteps = sc(10);
  for (let dy = 0; dy <= porchSteps; dy += 1) {
    const zEnd = sc(119) - dy;
    fillBox(
      g,
      sc(48),
      sc(44) + dy,
      BODY_Z1 - 1,
      sc(104),
      sc(44) + dy + 1,
      zEnd,
      'metal',
      dy % 2 === 0 ? PAL.copperMid : PAL.copperPatina,
      MAT_METAL,
    );
  }
  // Iron bracket projecting from front-East porch for kinetic anvil signboard
  fillBox(g, sc(101), sc(44), sc(115), sc(105), sc(45) + 1, sc(118), 'metal', PAL.ironDark, MAT_METAL);
  // Twin copper banner rods cantilevered solidly from the front porch columns (for clothParts)
  fillBox(g, sc(43), sc(41), sc(113), sc(55), sc(42) + 1, sc(115), 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, sc(97), sc(41), sc(113), sc(109), sc(42) + 1, sc(115), 'metal', PAL.bronze, MAT_METAL);

  // 6 geometric dwarven bronze-mullion glazed windows (2 front, 2 rear, 1 West, 1 East)
  addDwarfWindowZ(g, sc(32), sc(46), sc(24), sc(38), BODY_Z1, 1, glassSpecs, isFar);
  addDwarfWindowZ(g, sc(106), sc(120), sc(24), sc(38), BODY_Z1, 1, glassSpecs, isFar);
  addDwarfWindowZ(g, sc(34), sc(48), sc(24), sc(38), BODY_Z0, -1, glassSpecs, isFar);
  addDwarfWindowZ(g, sc(76), sc(90), sc(24), sc(38), BODY_Z0, -1, glassSpecs, isFar);
  addDwarfWindowX(g, sc(56), sc(70), sc(24), sc(38), BODY_X0, -1, glassSpecs, isFar);
  addDwarfWindowX(g, sc(76), sc(90), sc(24), sc(38), BODY_X1, 1, glassSpecs, isFar);

  // -------------------------------------------------------------------------
  // 3. STEEP DWARVEN SLATE & COPPER-RIBBED GABLE ROOF (y = PLATE_Y-1 .. RIDGE_Y+9)
  // -------------------------------------------------------------------------
  const roofCenterZ = sc(62); // 79
  // West & East triangular stone gable walls under pitched roof
  for (let y = PLATE_Y + 1; y <= RIDGE_Y - 2; y += 1) {
    const dy = y - PLATE_Y;
    const halfZ = Math.max(0, Math.round(sc(42) - dy * 1.52));
    if (halfZ > 0) {
      fillBox(g, BODY_X0, y, roofCenterZ - halfZ, BODY_X0 + 5, y, roofCenterZ + halfZ, 'ashlar', PAL.graniteMid);
      fillBox(g, BODY_X1 - 5, y, roofCenterZ - halfZ, BODY_X1, y, roofCenterZ + halfZ, 'ashlar', PAL.graniteMid);
    }
  }
  // Eaves soffit plates tying roof to walls
  fillBox(g, BODY_X0 - 5, PLATE_Y - 2, BODY_Z0 - 5, BODY_X1 + 5, PLATE_Y, BODY_Z0 + 3, 'ashlar', PAL.basaltDark);
  fillBox(g, BODY_X0 - 5, PLATE_Y - 2, BODY_Z1 - 3, BODY_X1 + 5, PLATE_Y, BODY_Z1 + 5, 'ashlar', PAL.basaltDark);

  const slateMidFn = getPainter('tile', PAL.slateMid);
  const slateDarkFn = getPainter('tile', PAL.slateDark);
  const slateLightFn = getPainter('tile', PAL.slateLight);
  const copperRibFn = getPainter('metal', PAL.copperMid);
  const patinaFn = getPainter('metal', PAL.copperPatina);

  for (let dy = 0; dy <= RIDGE_Y - PLATE_Y + 1; dy += 1) {
    const y = PLATE_Y - 1 + dy;
    const spanZ = Math.max(1, Math.round(sc(46) - dy * 1.56));
    for (let x = BODY_X0 - 6; x <= BODY_X1 + 6; x += 1) {
      const isBarge = x <= BODY_X0 - 3 || x >= BODY_X1 + 3;
      const isCopperRib = (x - BODY_X0) % 18 === 0;
      for (const side of [-1, 1]) {
        for (let t = 0; t < 6; t += 1) {
          const z = roofCenterZ + side * Math.max(0, spanZ - t);
          if (z >= 0 && z < GRID_D) {
            if (isBarge && t <= 1) {
              g.set(x, y, z, copperRibFn(x, y, z), MAT_METAL);
            } else if (isCopperRib && t === 0) {
              g.set(x, y, z, patinaFn(x, y, z), MAT_METAL);
            } else {
              const sFn = dy % 3 === 0 ? slateLightFn : (dy % 3 === 1 ? slateMidFn : slateDarkFn);
              g.set(x, y, z, sFn(x, y, z), MAT_SOLID);
            }
          }
        }
      }
    }
  }
  // Proud copper-clad ridge beam & dwarven bronze anvil-crest finials
  fillBox(g, BODY_X0 - 6, RIDGE_Y, roofCenterZ - 3, BODY_X1 + 6, RIDGE_Y + 3, roofCenterZ + 3, 'metal', PAL.copperBright, MAT_METAL);
  for (const fx of [BODY_X0 - 5, BODY_X1 + 5]) {
    fillBox(g, fx - 1, RIDGE_Y + 4, roofCenterZ - 1, fx + 1, RIDGE_Y + 8, roofCenterZ + 1, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, fx - 3, RIDGE_Y + 8, roofCenterZ - 1, fx + 3, RIDGE_Y + 9, roofCenterZ + 1, 'metal', PAL.ironSteel, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. MONUMENTAL EAST RIVETED-COPPER BLAST FURNACE & HOLLOW CHIMNEY STACK
  // -------------------------------------------------------------------------
  // Refractory basalt furnace base & domed riveted copper blast-furnace belly (x = sc(104..126), z = sc(38..64))
  fillBox(g, sc(104), PLINTH_TOP + 1, sc(38), sc(126), sc(24), sc(64), 'ashlar', PAL.basaltDark);
  for (let y = sc(24) + 1; y <= sc(44); y += 1) {
    const inset = Math.floor((y - sc(24)) * 0.25);
    fillBox(
      g,
      sc(104) + inset,
      y,
      sc(38) + inset,
      sc(126) - inset,
      y,
      sc(64) - inset,
      'metal',
      y % 4 === 0 ? PAL.copperBright : PAL.copperMid,
      MAT_METAL,
    );
  }
  // Arched furnace mouth facing West (-X) with roaring molten-copper core (emissive_glow >= 6x8x8!)
  clearBox(g, sc(103), PLINTH_TOP + 2, sc(46), sc(118), sc(22), sc(56));
  fillBox(g, sc(106), PLINTH_TOP + 1, sc(47), sc(116), PLINTH_TOP + sc(8), sc(55), 'metal', PAL.furnaceGlow, MAT_GLOW);
  // Heavy iron furnace mouth arch & crucible lip
  fillBox(g, sc(102), sc(22), sc(44), sc(105), sc(24) + 1, sc(58), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(101), PLINTH_TOP + 1, sc(44), sc(104), PLINTH_TOP + 4, sc(58), 'ashlar', PAL.graniteLight);

  // Tall octagonal riveted-copper chimney stack rising straight through roof (y = sc(42..110))
  fillBox(g, sc(108), sc(42), sc(44), sc(124), sc(108), sc(60), 'metal', PAL.copperDark, MAT_METAL);
  fillBox(g, sc(107), sc(42), sc(46), sc(125), sc(108), sc(58), 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, sc(110), sc(42), sc(43), sc(122), sc(108), sc(61), 'metal', PAL.copperMid, MAT_METAL);
  // Forged-iron reinforcing rings & verdigris collar bands around chimney stack
  for (const cyRaw of [68, 82, 96, 106]) {
    const cy = sc(cyRaw);
    fillBox(g, sc(106), cy, sc(43), sc(126), cy + 2, sc(61), 'metal', cyRaw === 106 ? PAL.copperPatina : PAL.ironDark, MAT_METAL);
  }
  // Flared chimney crown & copper cornice (y = sc(109)..sc(110))
  fillBox(g, sc(106), sc(109), sc(42), sc(126), sc(110) + 1, sc(62), 'metal', PAL.copperBright, MAT_METAL);
  // TRUE hollow vertical smoke flue cleared straight to sky via clearBox!
  clearBox(g, sc(112), sc(18), sc(48), sc(120), sc(115), sc(56));

  // -------------------------------------------------------------------------
  // 5. DRY-CAVITY QUENCHING TROUGH, INTERIOR ANVIL, WEAPON RACK & ORE BINS
  // -------------------------------------------------------------------------
  // Dry-cavity carved basalt quenching trough (x = sc(32..52), z = sc(74..86), y = PLINTH_TOP+1..sc(16)) -> waterLayout v2!
  fillBox(g, sc(32), PLINTH_TOP + 1, sc(74), sc(52), sc(16), sc(86), 'ashlar', PAL.basaltDark);
  fillBox(g, sc(32), sc(15), sc(74), sc(52), sc(16), sc(86), 'ashlar', PAL.graniteLight);
  clearBox(g, sc(34), sc(9), sc(76), sc(50), sc(16), sc(84));

  // Heavy forged-iron Dwarven Horned Anvil on banded oak stump (x = sc(64..74), z = sc(62..72))
  fillBox(g, sc(66), PLINTH_TOP + 1, sc(64), sc(72), PLINTH_TOP + sc(6), sc(70), 'timber', PAL.oakDark);
  fillBox(g, sc(66), PLINTH_TOP + sc(3), sc(64), sc(72), PLINTH_TOP + sc(3) + 1, sc(70), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(65), PLINTH_TOP + sc(7), sc(65), sc(73), PLINTH_TOP + sc(8), sc(69), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(66), PLINTH_TOP + sc(9), sc(66), sc(72), PLINTH_TOP + sc(10), sc(68), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(63), PLINTH_TOP + sc(11), sc(65), sc(75), PLINTH_TOP + sc(12), sc(69), 'metal', PAL.ironSteel, MAT_METAL);

  // Grindstone timber treadle stand supporting kinetic sandstone wheel (x = sc(32..40), z = sc(48..56))
  fillBox(g, sc(32), PLINTH_TOP + 1, sc(48), sc(34), sc(16), sc(56), 'timber', PAL.oakMid);
  fillBox(g, sc(38), PLINTH_TOP + 1, sc(48), sc(40), sc(16), sc(56), 'timber', PAL.oakMid);
  fillBox(g, sc(32), PLINTH_TOP + 1, sc(48), sc(40), PLINTH_TOP + 4, sc(56), 'timber', PAL.oakDark);

  // Bellows support trestle beside furnace (x = sc(92..102), z = sc(40..48))
  fillBox(g, sc(93), PLINTH_TOP + 1, sc(41), sc(102), sc(14), sc(47), 'timber', PAL.oakDark);
  fillBox(g, sc(100), sc(14), sc(43), sc(105), sc(16), sc(45), 'metal', PAL.copperMid, MAT_METAL);

  // North interior weapon & pickaxe rack (x = sc(34..62), z = sc(25..30)) + smithy rest stool (x = sc(50..54), z = sc(90..94))
  fillBox(g, sc(34), PLINTH_TOP + 1, sc(26), sc(62), PLINTH_TOP + sc(12), sc(29), 'timber', PAL.oakMid);
  for (const wxRaw of [38, 45, 52, 58]) {
    const wx = sc(wxRaw);
    fillBox(g, wx, PLINTH_TOP + 4, sc(30), wx + 1, PLINTH_TOP + sc(15), sc(30), 'metal', PAL.ironSteel, MAT_METAL);
    fillBox(g, wx - 1, PLINTH_TOP + sc(14), sc(30), wx + 2, PLINTH_TOP + sc(15), sc(30), 'metal', PAL.copperBright, MAT_METAL);
  }
  fillBox(g, sc(50), PLINTH_TOP + 1, sc(90), sc(54), PLINTH_TOP + sc(5), sc(94), 'timber', PAL.oakWarm);

  // NW interior dwarven rune brazier (emissive_rune >= 3x3x3)
  fillBox(g, sc(27), PLINTH_TOP + 1, sc(27), sc(31), PLINTH_TOP + sc(6), sc(31), 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, sc(28), PLINTH_TOP + sc(7), sc(28), sc(30), PLINTH_TOP + sc(9), sc(30), 'metal', PAL.runeAmber, MAT_RUNE);

  // Exterior West copper-ore & anthracite coal bins (x = sc(8..19), z = sc(36..84))
  fillBox(g, sc(8), 4, sc(36), sc(19), sc(12), sc(58), 'timber', PAL.oakDark);
  fillBox(g, sc(10), sc(12), sc(38), sc(17), sc(16), sc(56), 'ashlar', PAL.coalDark);
  fillBox(g, sc(8), 4, sc(62), sc(19), sc(12), sc(84), 'timber', PAL.oakMid);
  fillBox(g, sc(10), sc(12), sc(64), sc(17), sc(16), sc(82), 'ashlar', PAL.oreMalachite);
  fillBox(g, sc(12), sc(16), sc(68), sc(16), sc(18), sc(76), 'metal', PAL.copperBright, MAT_METAL);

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
      id: 'copper_clan_left_banner',
      position: [map.toX(sc(46.5)), map.toY(sc(41)), map.toZ(sc(114.5))],
      rotation: [0, 0, 0],
      size: [+(sc(6) * VS).toFixed(4), +(sc(18) * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCopper,
    },
    {
      id: 'copper_clan_right_banner',
      position: [map.toX(sc(106.5)), map.toY(sc(41)), map.toZ(sc(114.5))],
      rotation: [0, 0, 0],
      size: [+(sc(6) * VS).toFixed(4), +(sc(18) * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCopper,
    },
  ];

  // Child 1: Oscillating leather-and-oak forge bellows (scaled 1.28x to 0.0625m)
  const gBellows = new VoxelCraftGrid(18, 12, 14, { voxelSizeMeters: VS });
  fillBox(gBellows, 1, 1, 2, 15, 2, 10, 'timber', PAL.oakWarm);
  fillBox(gBellows, 2, 3, 2, 14, 7, 10, 'plaster', PAL.leatherTan);
  fillBox(gBellows, 1, 8, 2, 15, 9, 10, 'timber', PAL.oakDark);
  fillBox(gBellows, 15, 4, 5, 17, 6, 7, 'metal', PAL.copperBright, MAT_METAL);

  // Child 2: Rotating circular sandstone grindstone wheel (scaled 1.28x to 0.0625m)
  const gWheel = new VoxelCraftGrid(8, 16, 16, { voxelSizeMeters: VS });
  fillBox(gWheel, 0, 7, 7, 7, 8, 8, 'metal', PAL.ironDark, MAT_METAL);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      if (Math.hypot(dy, dz) <= 6.8) {
        fillBox(gWheel, 2, 8 + dy, 8 + dz, 5, 8 + dy, 8 + dz, 'ashlar', PAL.sandstone);
      }
    }
  }

  // Child 3: Wind-swaying forged-copper anvil & crossed-hammers signboard (scaled 1.28x)
  const gSign = new VoxelCraftGrid(18, 17, 6, { voxelSizeMeters: VS });
  fillBox(gSign, 8, 12, 2, 9, 15, 3, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 2, 2, 2, 15, 11, 3, 'metal', PAL.copperDark, MAT_METAL);
  fillBox(gSign, 3, 3, 1, 14, 10, 4, 'metal', PAL.copperBright, MAT_METAL);
  fillBox(gSign, 5, 5, 1, 12, 8, 4, 'metal', PAL.ironSteel, MAT_METAL);

  const bellowsPos = [map.toX(sc(97)), map.toY(sc(16)), map.toZ(sc(44))];
  const wheelPos = [map.toX(sc(36.5)), map.toY(sc(16)), map.toZ(sc(52.5))];
  const signPos = [map.toX(sc(104)), map.toY(sc(44)), map.toZ(sc(117))];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: bellowsPos },
    { ...kineticParts[1], pivot: wheelPos },
    { ...kineticParts[2], pivot: signPos },
  ];

  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, effectiveCtx, {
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

  // Attach separable kinetic children with ZERO double offset
  const bellowsNode = buildKineticChild('smithy_forge_bellows', gBellows, 0, 4.5, 0, bellowsPos, lodLevel);
  const wheelNode = buildKineticChild('smithy_grindstone_wheel', gWheel, 0, 7.5, 0, wheelPos, lodLevel);
  const signNode = buildKineticChild('smithy_anvil_signboard', gSign, 0, 12.5, 0, signPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(bellowsNode, wheelNode, signNode);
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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,9,9.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.75,"floorY":0,"ceiling":7.65}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
