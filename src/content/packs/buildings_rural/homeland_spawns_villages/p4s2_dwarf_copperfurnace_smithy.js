/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_copperfurnace_smithy.js
 * Phase 4 Upgrade: `c6_homeland_dwarf_copperfurnace_smithy` (矮人铜炉铁匠铺 / Dwarf Copper-Furnace Smithy)
 *
 * Heavy dwarven copper-hearth village smithy workshop:
 *  - Grounded basalt-and-granite plinth (y = 0..6, 0.56m walkable) with broad +Z stone entry steps
 *    and exterior West copper-ore & anthracite coal bins.
 *  - Battered stone masonry shell with stepped corner piers, riveted hammered-copper trim bands,
 *    6 geometric bronze-mullion glazed windows (glassPanes: 6), front forging porch canopy, and
 *    twin dwarven rune-engraved bronze entry pillars (emissive_rune >= 2x2x2).
 *  - Monumental East riveted-copper blast furnace with roaring molten-copper firebox (emissive_glow
 *    >= 4x4x4) and true hollow vertical copper-clad chimney stack rising through the slate roof.
 *  - Dry-cavity carved basalt quenching trough mounted via `waterLayout` v2 (strictly ZERO baked
 *    voxel water blocks).
 *  - Walkable forging hall with horned iron anvil on banded oak stump, tool & pickaxe rack,
 *    2 dwarven clan banners (clothParts: 2), and 3 separable kinetic submeshes (oscillating leather
 *    forge bellows, rotating sandstone grindstone wheel, and wind-swaying copper anvil signboard).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dwarf_copperfurnace_smithy';

const VS = 0.08;
const GRID_W = 152; // 12.16m
const GRID_H = 120; // 9.60m
const GRID_D = 136; // 10.88m

const EXT_X0 = 6;
const EXT_X1 = 146;
const EXT_Z0 = 10;
const EXT_Z1 = 126;
const MID_X = 76;
const MID_Z = 68;

const BODY_X0 = 20;
const BODY_X1 = 132;
const BODY_Z0 = 20;
const BODY_Z1 = 104;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable forge floor
const PLATE_Y = 58;
const RIDGE_Y = 86;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 68.5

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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'smithy_quenching_trough',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(34), staticToZ(76)]),
        Object.freeze([staticToX(50), staticToZ(76)]),
        Object.freeze([staticToX(50), staticToZ(84)]),
        Object.freeze([staticToX(34), staticToZ(84)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(14.5),
      rimY: staticToY(16),
      waveM: 0.018,
    }),
  ]),
  flows: Object.freeze([]),
});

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
    pivot: Object.freeze([staticToX(97), staticToY(16), staticToZ(44)]),
  }),
  Object.freeze({
    id: 'smithy_grindstone_wheel',
    node: 'smithy_grindstone_wheel',
    label: '脚踏砂岩磨刀轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.8,
    pivot: Object.freeze([staticToX(36), staticToY(16), staticToZ(52)]),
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
    pivot: Object.freeze([staticToX(104), staticToY(44), staticToZ(117)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(69), y: staticToY(PLINTH_TOP + 1), z: staticToZ(78) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(69), y: staticToY(PLINTH_TOP + 9), z: staticToZ(68) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(69), y: staticToY(PLINTH_TOP + 1), z: staticToZ(82) }) }),
    }),
    Object.freeze({
      id: 'copper_blast_furnace_socket',
      part: 'smithy_forge_bellows',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(94), y: staticToY(PLINTH_TOP + 1), z: staticToZ(52) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(104), y: staticToY(PLINTH_TOP + 10), z: staticToZ(52) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(90), y: staticToY(PLINTH_TOP + 1), z: staticToZ(56) }) }),
    }),
    Object.freeze({
      id: 'smithy_rest_stool_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(56), y: staticToY(PLINTH_TOP + 1), z: staticToZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(52), y: staticToY(PLINTH_TOP + 5), z: staticToZ(92) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(58), y: staticToY(PLINTH_TOP + 1), z: staticToZ(95) }) }),
    }),
    Object.freeze({
      id: 'smithy_weapon_rack_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 1), z: staticToZ(36) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 8), z: staticToZ(29) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(48), y: staticToY(PLINTH_TOP + 1), z: staticToZ(39) }) }),
    }),
    Object.freeze({
      id: 'rune_pillar_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(60), y: staticToY(PLINTH_TOP + 1), z: staticToZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(60), y: staticToY(24), z: staticToZ(106) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(60), y: staticToY(PLINTH_TOP + 1), z: staticToZ(118) }) }),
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
      at: Object.freeze([staticToX(69), staticToY(PLINTH_TOP + 9), staticToZ(68)]),
    }),
    Object.freeze({
      id: 'copper_furnace_station',
      kind: 'station',
      domain: 'smelting',
      node: 'smithy_forge_bellows',
      socket: 'copper_blast_furnace_socket',
      at: Object.freeze([staticToX(104), staticToY(PLINTH_TOP + 10), staticToZ(52)]),
    }),
    Object.freeze({
      id: 'smithy_rest_stool',
      kind: 'seat',
      socket: 'smithy_rest_stool_socket',
      at: Object.freeze([staticToX(52), staticToY(PLINTH_TOP + 5), staticToZ(92)]),
    }),
    Object.freeze({
      id: 'smithy_weapon_rack',
      kind: 'storage',
      slots: 16,
      accepts: Object.freeze(['ingot', 'ore', 'weapon', 'tool']),
      socket: 'smithy_weapon_rack_socket',
      at: Object.freeze([staticToX(48), staticToY(PLINTH_TOP + 8), staticToZ(29)]),
    }),
    Object.freeze({
      id: 'rune_pillar_beacon',
      kind: 'light',
      socket: 'rune_pillar_light_socket',
      at: Object.freeze([staticToX(60), staticToY(24), staticToZ(106)]),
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
  totalHeightM: r3(114 * VS),
  roofStyle: 'dwarven_slate_copper_rib_gable',
  massingTopology: 'fortified_forge_hall_with_copper_blast_furnace',
  signatureFeature: 'riveted_copper_furnace_hollow_stack_bellows_and_quenching_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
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
      boundsVoxels: Object.freeze({ x0: 26, x1: 88, y0: PLINTH_TOP + 1, y1: PLATE_Y - 4, z0: 26, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'copper_furnace_and_bellows_hearth',
      name: '东侧铜炉熔炼与风箱鼓风区',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: 88, x1: 124, y0: PLINTH_TOP + 1, y1: PLATE_Y - 4, z0: 26, z1: 98 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'copper_blast_furnace_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 104, x1: 126, y0: PLINTH_TOP + 1, y1: 36, z0: 38, z1: 64 }),
      boundsVoxels: Object.freeze({ x0: 112, x1: 120, y0: 18, y1: 114, z0: 48, z1: 56 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

// =========================================================================
// Surface Palette (integer hex, immediately evaluated via paint)
// =========================================================================

const PAL = Object.freeze({
  basaltDark: 0x45494f,
  graniteMid: 0x676d73,
  graniteLight: 0x8b9196,
  stoneTrim: 0xa2a7ab,
  slateDark: 0x38414c,
  slateMid: 0x4d5866,
  copperBright: 0xcc7641,
  copperMid: 0xa45a2f,
  copperDark: 0x6f3b1f,
  copperPatina: 0x4f8479,
  bronze: 0xb88c40,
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
        const c = mat === MAT_GLOW || mat === MAT_RUNE ? hex : fn(x & ~1, y & ~1, z & ~1);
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
// Dwarven Architectural Sub-Assemblies
// =========================================================================

function addDwarfWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  // Chamfered granite sill, basalt jambs & riveted copper lintel hood
  fillBox(g, x0 - 2, y0 - 2, zIn, x1 + 2, y0, wallZ + outDir * 2, 'ashlar', PAL.graniteLight);
  fillBox(g, x0 - 2, y1, zIn, x1 + 2, y1 + 2, wallZ + outDir * 2, 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, x0 - 1, y0 + 1, zIn, x0, y1 - 1, wallZ + outDir, 'ashlar', PAL.basaltDark);
  fillBox(g, x1, y0 + 1, zIn, x1 + 1, y1 - 1, wallZ + outDir, 'ashlar', PAL.basaltDark);
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, mx, y0 + 1, wallZ - (outDir > 0 ? 1 : 0), mx, y1 - 1, wallZ - (outDir > 0 ? 1 : 0), 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, x0 + 1, my, wallZ - (outDir > 0 ? 1 : 0), x1 - 1, my, wallZ - (outDir > 0 ? 1 : 0), 'metal', PAL.bronze, MAT_METAL);
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -1.5 : 1.5),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.glassTint,
  });
}

function addDwarfWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0 - 2, z0 - 2, wallX + outDir * 2, y0, z1 + 2, 'ashlar', PAL.graniteLight);
  fillBox(g, xIn, y1, z0 - 2, wallX + outDir * 2, y1 + 2, z1 + 2, 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, xIn, y0 + 1, z0 - 1, wallX + outDir, y1 - 1, z0, 'ashlar', PAL.basaltDark);
  fillBox(g, xIn, y0 + 1, z1, wallX + outDir, y1 - 1, z1 + 1, 'ashlar', PAL.basaltDark);
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), my, z0 + 1, wallX - (outDir > 0 ? 1 : 0), my, z1 - 1, 'metal', PAL.bronze, MAT_METAL);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -1.5 : 1.5),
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

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED BASALT PAD, WORKSHOP PLINTH & BROAD +Z ENTRY STEPS (y = 0..6)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.basaltDark);
  fillBox(g, EXT_X0 + 1, 2, EXT_Z0 + 1, EXT_X1 - 1, 2, EXT_Z1 - 1, 'ashlar', PAL.graniteMid);
  // Heavy raised dwarven stone workshop plinth (y = 3..6)
  fillBox(g, BODY_X0 - 2, 3, BODY_Z0 - 2, BODY_X1 + 2, PLINTH_TOP, BODY_Z1 + 2, 'ashlar', PAL.basaltDark);
  fillBox(g, BODY_X0 + 4, PLINTH_TOP, BODY_Z0 + 4, BODY_X1 - 4, PLINTH_TOP, BODY_Z1 - 4, 'ashlar', PAL.graniteLight);
  // Front (+Z) stone entry porch deck & 3 broad steps (x = 52..100, z = 105..120)
  fillBox(g, 50, 3, BODY_Z1 + 1, 102, PLINTH_TOP, 116, 'ashlar', PAL.graniteMid);
  fillBox(g, 56, 3, 117, 96, 5, 119, 'ashlar', PAL.graniteLight);
  fillBox(g, 56, 3, 120, 96, 3, 122, 'ashlar', PAL.stoneTrim);

  // -------------------------------------------------------------------------
  // 2. FORTIFIED DWARVEN MASONRY SHELL, COPPER BANDS & RUNE ENTRY PILLARS
  // -------------------------------------------------------------------------
  const wallT = 5;
  // Perimeter masonry walls (y = 7..PLATE_Y)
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
    fillBox(g, x0, PLINTH_TOP + 1, z0, x1, 18, z1, 'ashlar', PAL.basaltDark);
    fillBox(g, x0, 19, z0, x1, 20, z1, 'metal', PAL.copperMid, MAT_METAL);
    fillBox(g, x0, 46, z0, x1, 48, z1, 'metal', PAL.copperMid, MAT_METAL);
    fillBox(g, x0, PLATE_Y - 2, z0, x1, PLATE_Y, z1, 'metal', PAL.copperPatina, MAT_METAL);
  }

  // Stepped corner dwarven buttress piers with bronze rivet caps
  for (const [cx, cz] of [[BODY_X0, BODY_Z0], [BODY_X1, BODY_Z0], [BODY_X0, BODY_Z1], [BODY_X1, BODY_Z1]]) {
    fillBox(g, cx - 3, 3, cz - 3, cx + 3, 24, cz + 3, 'ashlar', PAL.basaltDark);
    fillBox(g, cx - 2, 25, cz - 2, cx + 2, PLATE_Y, cz + 2, 'ashlar', PAL.graniteLight);
    fillBox(g, cx - 3, 24, cz - 3, cx + 3, 25, cz + 3, 'metal', PAL.copperBright, MAT_METAL);
    fillBox(g, cx - 3, PLATE_Y - 1, cz - 3, cx + 3, PLATE_Y + 1, cz + 3, 'metal', PAL.bronze, MAT_METAL);
  }

  // Front (+Z) wide arched forging portal (x = 64..88, y = 7..38) + stepped copper-trimmed arch
  clearBox(g, 64, PLINTH_TOP + 1, BODY_Z1 - 6, 88, 38, BODY_Z1 + 3);
  fillBox(g, 61, PLINTH_TOP + 1, BODY_Z1 - 2, 63, 40, BODY_Z1 + 2, 'ashlar', PAL.basaltDark);
  fillBox(g, 89, PLINTH_TOP + 1, BODY_Z1 - 2, 91, 40, BODY_Z1 + 2, 'ashlar', PAL.basaltDark);
  fillBox(g, 60, 39, BODY_Z1 - 2, 92, 42, BODY_Z1 + 3, 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, 73, 38, BODY_Z1 - 1, 79, 43, BODY_Z1 + 4, 'metal', PAL.bronze, MAT_METAL);

  // Twin Dwarven Rune-Engraved Bronze Entry Pillars flanking the +Z porch (emissive_rune >= 2x4x2!)
  for (const rx of [56, 96]) {
    fillBox(g, rx - 3, PLINTH_TOP + 1, 111, rx + 3, 14, 116, 'ashlar', PAL.basaltDark);
    fillBox(g, rx - 2, 15, 112, rx + 2, 43, 115, 'metal', PAL.copperDark, MAT_METAL);
    fillBox(g, rx - 3, 20, 111, rx + 3, 21, 116, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, rx - 3, 32, 111, rx + 3, 33, 116, 'metal', PAL.bronze, MAT_METAL);
    // Glowing dwarven forge rune core inset into front & inner face (2x5x2 emissive_rune)
    fillBox(g, rx - 1, 23, 114, rx + 1, 29, 115, 'metal', PAL.runeAmber, MAT_RUNE);
  }
  // Heavy riveted-copper front forging porch canopy (x = 48..104, z = 104..119, y = 44..54)
  fillBox(g, 50, 42, BODY_Z1, 102, 44, 116, 'timber', PAL.oakDark);
  for (let dy = 0; dy <= 10; dy += 1) {
    const zEnd = 119 - dy;
    fillBox(g, 48, 44 + dy, BODY_Z1 - 1, 104, 45 + dy, zEnd, 'metal', dy % 2 === 0 ? PAL.copperMid : PAL.copperPatina, MAT_METAL);
  }
  // Iron bracket projecting from front-East porch for kinetic anvil signboard (x = 104, y = 44, z = 117)
  fillBox(g, 101, 44, 115, 105, 45, 118, 'metal', PAL.ironDark, MAT_METAL);
  // Twin copper banner rods cantilevered solidly from the front porch columns (for clothParts)
  fillBox(g, 43, 41, 113, 55, 42, 115, 'metal', PAL.bronze, MAT_METAL);
  fillBox(g, 97, 41, 113, 109, 42, 115, 'metal', PAL.bronze, MAT_METAL);

  // 6 geometric dwarven bronze-mullion glazed windows (2 front, 2 rear, 1 West, 1 East)
  addDwarfWindowZ(g, 32, 46, 24, 38, BODY_Z1, 1, glassSpecs, isFar);
  addDwarfWindowZ(g, 106, 120, 24, 38, BODY_Z1, 1, glassSpecs, isFar);
  addDwarfWindowZ(g, 34, 48, 24, 38, BODY_Z0, -1, glassSpecs, isFar);
  addDwarfWindowZ(g, 76, 90, 24, 38, BODY_Z0, -1, glassSpecs, isFar);
  addDwarfWindowX(g, 56, 70, 24, 38, BODY_X0, -1, glassSpecs, isFar);
  addDwarfWindowX(g, 76, 90, 24, 38, BODY_X1, 1, glassSpecs, isFar);

  // -------------------------------------------------------------------------
  // 3. STEEP DWARVEN SLATE & COPPER-RIBBED GABLE ROOF (y = 56..88)
  // -------------------------------------------------------------------------
  // West & East triangular stone gable walls under pitched roof (y = 59..84)
  for (let y = PLATE_Y + 1; y <= RIDGE_Y - 2; y += 1) {
    const dy = y - PLATE_Y;
    const halfZ = Math.max(0, Math.round(42 - dy * 1.52));
    if (halfZ > 0) {
      fillBox(g, BODY_X0, y, 62 - halfZ, BODY_X0 + 4, y, 62 + halfZ, 'ashlar', PAL.graniteMid);
      fillBox(g, BODY_X1 - 4, y, 62 - halfZ, BODY_X1, y, 62 + halfZ, 'ashlar', PAL.graniteMid);
    }
  }
  // Eaves soffit plates tying roof to walls
  fillBox(g, BODY_X0 - 4, PLATE_Y - 1, BODY_Z0 - 4, BODY_X1 + 4, PLATE_Y, BODY_Z0 + 2, 'ashlar', PAL.basaltDark);
  fillBox(g, BODY_X0 - 4, PLATE_Y - 1, BODY_Z1 - 2, BODY_X1 + 4, PLATE_Y, BODY_Z1 + 4, 'ashlar', PAL.basaltDark);

  const slateMidFn = getPainter('tile', PAL.slateMid);
  const slateDarkFn = getPainter('tile', PAL.slateDark);
  const copperRibFn = getPainter('metal', PAL.copperMid);
  const patinaFn = getPainter('metal', PAL.copperPatina);

  for (let dy = 0; dy <= RIDGE_Y - PLATE_Y + 1; dy += 1) {
    const y = PLATE_Y - 1 + dy;
    const spanZ = Math.max(1, Math.round(46 - dy * 1.56));
    for (let x = BODY_X0 - 5; x <= BODY_X1 + 5; x += 1) {
      const isBarge = x <= BODY_X0 - 3 || x >= BODY_X1 + 3;
      const isCopperRib = (x - BODY_X0) % 14 === 0;
      for (const side of [-1, 1]) {
        for (let t = 0; t < 5; t += 1) {
          const z = 62 + side * Math.max(0, spanZ - t);
          if (z >= 0 && z < GRID_D) {
            if (isBarge && t <= 1) {
              g.set(x, y, z, copperRibFn(x & ~1, y & ~1, z & ~1), MAT_METAL);
            } else if (isCopperRib && t === 0) {
              g.set(x, y, z, patinaFn(x & ~1, y & ~1, z & ~1), MAT_METAL);
            } else {
              g.set(x, y, z, (dy % 2 === 0 ? slateMidFn : slateDarkFn)(x & ~1, y & ~1, z & ~1), MAT_SOLID);
            }
          }
        }
      }
    }
  }
  // Proud copper-clad ridge beam & dwarven bronze anvil-crest finials
  fillBox(g, BODY_X0 - 5, RIDGE_Y, 60, BODY_X1 + 5, RIDGE_Y + 2, 64, 'metal', PAL.copperBright, MAT_METAL);
  for (const fx of [BODY_X0 - 4, BODY_X1 + 4]) {
    fillBox(g, fx - 1, RIDGE_Y + 3, 61, fx + 1, RIDGE_Y + 6, 63, 'metal', PAL.bronze, MAT_METAL);
    fillBox(g, fx - 2, RIDGE_Y + 6, 61, fx + 2, RIDGE_Y + 7, 63, 'metal', PAL.ironSteel, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 4. MONUMENTAL EAST RIVETED-COPPER BLAST FURNACE & HOLLOW CHIMNEY STACK
  // -------------------------------------------------------------------------
  // Refractory basalt furnace base & domed riveted copper blast-furnace belly (x = 104..126, z = 38..64)
  fillBox(g, 104, PLINTH_TOP + 1, 38, 126, 24, 64, 'ashlar', PAL.basaltDark);
  for (let y = 25; y <= 44; y += 1) {
    const inset = Math.floor((y - 25) * 0.25);
    fillBox(g, 104 + inset, y, 38 + inset, 126 - inset, y, 64 - inset, 'metal', y % 4 === 0 ? PAL.copperBright : PAL.copperMid, MAT_METAL);
  }
  // Arched furnace mouth facing West (-X) with roaring molten-copper core (emissive_glow >= 5x6x6!)
  clearBox(g, 103, PLINTH_TOP + 2, 46, 118, 22, 56);
  fillBox(g, 106, PLINTH_TOP + 1, 47, 116, PLINTH_TOP + 8, 55, 'metal', PAL.furnaceGlow, MAT_GLOW);
  // Heavy iron furnace mouth arch & crucible lip
  fillBox(g, 102, 22, 44, 105, 24, 58, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 101, PLINTH_TOP + 1, 44, 104, PLINTH_TOP + 3, 58, 'ashlar', PAL.graniteLight);

  // Tall octagonal riveted-copper chimney stack rising straight through roof (x = 108..124, z = 44..60, y = 42..112)
  fillBox(g, 108, 42, 44, 124, 108, 60, 'metal', PAL.copperDark, MAT_METAL);
  fillBox(g, 107, 42, 46, 125, 108, 58, 'metal', PAL.copperMid, MAT_METAL);
  fillBox(g, 110, 42, 43, 122, 108, 61, 'metal', PAL.copperMid, MAT_METAL);
  // Forged-iron reinforcing rings & verdigris collar bands around chimney stack
  for (const cy of [68, 82, 96, 106]) {
    fillBox(g, 106, cy, 43, 126, cy + 1, 61, 'metal', cy === 106 ? PAL.copperPatina : PAL.ironDark, MAT_METAL);
  }
  // Flared chimney crown & spark-hood piers (y = 109..114)
  fillBox(g, 106, 109, 42, 126, 110, 62, 'metal', PAL.copperBright, MAT_METAL);
  // TRUE hollow vertical smoke flue cleared straight to sky via g.clearBox!
  clearBox(g, 112, 18, 48, 120, 115, 56);

  // -------------------------------------------------------------------------
  // 5. DRY-CAVITY QUENCHING TROUGH, INTERIOR ANVIL, WEAPON RACK & ORE BINS
  // -------------------------------------------------------------------------
  // Dry-cavity carved basalt quenching trough (x = 32..52, z = 74..86, y = 7..16) -> waterLayout v2!
  fillBox(g, 32, PLINTH_TOP + 1, 74, 52, 16, 86, 'ashlar', PAL.basaltDark);
  fillBox(g, 32, 15, 74, 52, 16, 86, 'ashlar', PAL.graniteLight);
  clearBox(g, 34, 9, 76, 50, 16, 84);

  // Heavy forged-iron Dwarven Horned Anvil on banded oak stump (x = 64..74, z = 62..72)
  fillBox(g, 66, PLINTH_TOP + 1, 64, 72, PLINTH_TOP + 6, 70, 'timber', PAL.oakDark);
  fillBox(g, 66, PLINTH_TOP + 3, 64, 72, PLINTH_TOP + 3, 70, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 65, PLINTH_TOP + 7, 65, 73, PLINTH_TOP + 8, 69, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 66, PLINTH_TOP + 9, 66, 72, PLINTH_TOP + 10, 68, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 63, PLINTH_TOP + 11, 65, 75, PLINTH_TOP + 12, 69, 'metal', PAL.ironSteel, MAT_METAL);

  // Grindstone timber treadle stand supporting kinetic sandstone wheel (x = 32..40, z = 48..56)
  fillBox(g, 32, PLINTH_TOP + 1, 48, 34, 16, 56, 'timber', PAL.oakMid);
  fillBox(g, 38, PLINTH_TOP + 1, 48, 40, 16, 56, 'timber', PAL.oakMid);
  fillBox(g, 32, PLINTH_TOP + 1, 48, 40, PLINTH_TOP + 3, 56, 'timber', PAL.oakDark);

  // Bellows support trestle beside furnace (x = 92..102, z = 40..48)
  fillBox(g, 93, PLINTH_TOP + 1, 41, 102, 14, 47, 'timber', PAL.oakDark);
  fillBox(g, 100, 14, 43, 105, 16, 45, 'metal', PAL.copperMid, MAT_METAL);

  // North interior weapon & pickaxe rack (x = 34..62, z = 25..30) + smithy rest stool (x = 50..54, z = 90..94)
  fillBox(g, 34, PLINTH_TOP + 1, 26, 62, PLINTH_TOP + 12, 29, 'timber', PAL.oakMid);
  for (const wx of [38, 45, 52, 58]) {
    fillBox(g, wx, PLINTH_TOP + 3, 30, wx + 1, PLINTH_TOP + 15, 30, 'metal', PAL.ironSteel, MAT_METAL);
    fillBox(g, wx - 1, PLINTH_TOP + 14, 30, wx + 2, PLINTH_TOP + 15, 30, 'metal', PAL.copperBright, MAT_METAL);
  }
  fillBox(g, 50, PLINTH_TOP + 1, 90, 54, PLINTH_TOP + 5, 94, 'timber', PAL.oakWarm);

  // NW interior dwarven rune brazier (emissive_rune >= 2x2x2)
  fillBox(g, 27, PLINTH_TOP + 1, 27, 31, PLINTH_TOP + 6, 31, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(g, 28, PLINTH_TOP + 7, 28, 30, PLINTH_TOP + 9, 30, 'metal', PAL.runeAmber, MAT_RUNE);

  // Exterior West copper-ore & anthracite coal bins (x = 8..19, z = 36..84)
  fillBox(g, 8, 3, 36, 19, 12, 58, 'timber', PAL.oakDark);
  fillBox(g, 10, 12, 38, 17, 16, 56, 'ashlar', PAL.coalDark);
  fillBox(g, 8, 3, 62, 19, 12, 84, 'timber', PAL.oakMid);
  fillBox(g, 10, 12, 64, 17, 16, 82, 'ashlar', PAL.oreMalachite);
  fillBox(g, 12, 16, 68, 16, 18, 76, 'metal', PAL.copperBright, MAT_METAL);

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
      position: [map.toX(46.5), map.toY(41), map.toZ(114.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCopper,
    },
    {
      id: 'copper_clan_right_banner',
      position: [map.toX(106.5), map.toY(41), map.toZ(114.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.bannerCopper,
    },
  ];

  // Child 1: Oscillating leather-and-oak forge bellows (hinged at bottom-East nozzle)
  const gBellows = new VoxelCraftGrid(14, 8, 10, { voxelSizeMeters: VS });
  fillBox(gBellows, 1, 1, 2, 12, 2, 7, 'timber', PAL.oakWarm);
  fillBox(gBellows, 2, 3, 2, 11, 5, 7, 'plaster', PAL.leatherTan);
  fillBox(gBellows, 1, 6, 2, 12, 7, 7, 'timber', PAL.oakDark);
  fillBox(gBellows, 12, 3, 4, 13, 5, 5, 'metal', PAL.copperBright, MAT_METAL);

  // Child 2: Rotating circular sandstone grindstone wheel (centered on X-axle)
  const gWheel = new VoxelCraftGrid(6, 12, 12, { voxelSizeMeters: VS });
  fillBox(gWheel, 0, 5, 5, 5, 6, 6, 'metal', PAL.ironDark, MAT_METAL);
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      if (Math.hypot(dy, dz) <= 5.2) {
        fillBox(gWheel, 2, 6 + dy, 6 + dz, 3, 6 + dy, 6 + dz, 'ashlar', PAL.sandstone);
      }
    }
  }

  // Child 3: Wind-swaying forged-copper anvil & crossed-hammers signboard (top pivot at y = 11)
  const gSign = new VoxelCraftGrid(14, 13, 4, { voxelSizeMeters: VS });
  fillBox(gSign, 6, 9, 1, 7, 11, 2, 'metal', PAL.ironDark, MAT_METAL);
  fillBox(gSign, 2, 2, 1, 11, 8, 2, 'metal', PAL.copperDark, MAT_METAL);
  fillBox(gSign, 3, 3, 0, 10, 7, 3, 'metal', PAL.copperBright, MAT_METAL);
  fillBox(gSign, 4, 4, 0, 9, 6, 3, 'metal', PAL.ironSteel, MAT_METAL);

  const bellowsPos = [map.toX(97), map.toY(16), map.toZ(44)];
  const wheelPos = [map.toX(36.5), map.toY(16), map.toZ(52.5)];
  const signPos = [map.toX(104), map.toY(44), map.toZ(117)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: bellowsPos },
    { ...kineticParts[1], pivot: wheelPos },
    { ...kineticParts[2], pivot: signPos },
  ];

  ctx?.inspectGrid?.(g, 'root');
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

  // Attach separable kinetic children with ZERO double offset
  const bellowsNode = buildKineticChild('smithy_forge_bellows', gBellows, 0, 3.5, 0, bellowsPos, lodLevel);
  const wheelNode = buildKineticChild('smithy_grindstone_wheel', gWheel, 0, 5.5, 0, wheelPos, lodLevel);
  const signNode = buildKineticChild('smithy_anvil_signboard', gSign, 0, 9.5, 0, signPos, lodLevel);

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
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
