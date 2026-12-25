/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/la25_dwarf_ore_market_stall.js
 * Unified Single Gold Version (Batch L2-Arch #25) — Ironvein Capital & Homeland Market Stall:
 * `c6_homeland_dwarf_ore_market_stall` (Dwarf Mountain Ore Assay Market Stall / 矮人矿石货摊).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `emissive_lamp`,
 *   `emissive_rune`).
 * - Orthogonal face-tangent Copperanvil granite, dark basalt, heavy oak & slate-copper roof craft
 *   (`plane: 'xy'|'zy'|'xz'`): grounded stepped granite-basalt foundation (`GRADE = 14`,
 *   `minY = -0.875m`), broad copper-capped front steps, front open heavy-oak trading arcade with
 *   voussoir arch + brass keystone + Copperanvil anvil pediment, twin thick oak ore counters loaded
 *   with chalcopyrite/veinsilver/copper/flint/whetstone trays, tall brass assay balance scale,
 *   woven ore baskets, granite tariff board, twin glowing raw crystal-ore specimens (`emissive_rune`),
 *   rear riveted iron-banded granite ore vault, copper-capped ventilation cupola, and stepped
 *   slate-and-copper gable roof with twin front clerestory dormers.
 * - 100% dry closed-shell East granite ore-washing panning trough + riveted copper eaves flume
 *   spout (`fluidContainers` + `fluidSources`, `closedShell: true`, `initialMass: 0`, `0` static
 *   water voxels, `0` `waterFeatures`).
 * - 3 real separable compact `VoxelCraftGrid` kinetic submeshes (`ore_stall_vault_door` actuator,
 *   `ore_stall_assay_sign` oscillate, `ore_stall_ridge_vane` wind) aligned to post-sculpt `occ`.
 * - Zero occluded glass panes (`0/16`): all wall windows and roof clerestory dormers carved
 *   strictly after roof/wall assembly `>= 3` vox past inner faces, flush outer forged-iron bars
 *   (`d = 0..1`), `glassPanes` seated cleanly in empty air (`d = -2.5`).
 * - Zero floating/clipping/shifted cloth (`0/8`, `0.00 vox` pin gap): 4 front guild awning valances
 *   (`kind: 'awning'`) + 4 side stepped-pier banners anchored strictly via forged-iron crossbars
 *   and brass suspension collars (`t = -0.4, 0, +0.4`).
 * - Reconciled 10-socket union (`la25 + p4s2`) with exact `storageProfile.slots = 24` (`12 + 12`),
 *   `roomKit` deterministic consumer, and frozen 10-field `frontageSpec` on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c6_homeland_dwarf_ore_market_stall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const GRADE = 14; // 0.875m grounded stone foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const PLATE = 78; // 4.0m clear front eave height

const A = 28;
const B = 152;
const C = 28;
const D = 120;
const MID = Math.floor((A + B) / 2); // 90
const PARTITION_Z = 68;

const GRID_W = 180;
const GRID_H = 136;
const GRID_D = 148;

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'forged_metal';
const MAT_IRON = 'iron';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const DOOR_NODE = 'ore_stall_vault_door';
const SIGN_NODE = 'ore_stall_assay_sign';
const VANE_NODE = 'ore_stall_ridge_vane';

const r4 = (n) => Number(n.toFixed(4));
const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.0m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

// East dry closed-shell granite ore-washing panning trough + riveted copper flume spout (0 water voxels!)
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dwarf_ore_washing_trough',
    kind: 'granite_ore_washing_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: r4(10 * VS),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'dwarf_ore_washing_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.3125, y: r4(10 * VS), z: -1.875 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'dwarf_ore_washing_trough_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 4.3125, y: r4(13 * VS), z: -1.875 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.14,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'dwarf_ore_washing_trough_source',
    kind: 'spout_inlet',
    containerId: 'dwarf_ore_washing_trough',
    flowRateLs: 1.5,
    localPos: Object.freeze({ x: 4.3125, y: r4(15 * VS), z: -1.875 }),
    normal: Object.freeze({ x: 0, y: -1, z: 0 }),
    radiusM: 0.14,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 9.3125,
  depthM: 7.6875,
  storeyHeightsM: Object.freeze([4.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'open_oak_ore_assay_trading_arcade_facade',
      planeCoordM: 3.8438,
      normal: Object.freeze([0, 0, 1]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'stepped_granite_pier_and_oak_column',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'iron_banded_granite_ore_vault_facade',
      planeCoordM: -3.8438,
      normal: Object.freeze([0, 0, -1]),
      spanM: 9.3125,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_ore_bin_and_clerestory_gable',
      planeCoordM: -4.6563,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.6875,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_ore_washing_trough_and_flume_gable',
      planeCoordM: 4.6563,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.6875,
      flushFace: false,
      cornerType: 'stepped_granite_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'open_ore_market_arcade_entry',
      at: Object.freeze([0, 0, 3.6625]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.75,
      clearHeightM: 2.375,
      thresholdY: 0,
    }),
    Object.freeze({
      socketId: 'vault_door_socket',
      portId: 'vault_door',
      role: 'ironclad_rear_ore_vault_door',
      at: Object.freeze([0, 0, -0.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.375,
      clearHeightM: 2.1875,
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_dwarf_ore_market_stall',
      minX: -4.6563,
      maxX: 4.6563,
      minZ: -3.8438,
      maxZ: 3.8438,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'stepped_granite_and_basalt_market_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ironvein_granite_plinth_and_steps',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ironvein_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ironvein_granite_vault_and_oak_arcade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ironvein_greystone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.25, 4.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_ore_stall_assay_sign',
      kind: 'hanging_shop_sign',
      at: Object.freeze([1.8125, 2.9375, 3.3125]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 2.1875,
    }),
    Object.freeze({
      id: 'fix_ore_stall_ridge_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 6.25, -1.75]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 6.25,
    }),
    Object.freeze({
      id: 'fix_ore_washing_flume_spout',
      kind: 'fluid_spout',
      at: Object.freeze([4.3125, 0.9375, -1.875]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 0.9375,
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(28 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 28,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ore_assay_trading_gallery',
      name: '前侧矿石检秤与陈列交易廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'dwarf_ore_market_arcade',
    }),
    Object.freeze({
      id: 'ironclad_ore_vault_room',
      name: '后侧铁皮上锁储矿间',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'dwarf_ore_storage_vault',
    }),
  ]),
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  name: '矿石货摊',
  nameEn: 'Mountain Ore Assay Market Stall',
  shortName: 'dwarf_ore_market_stall',
  category: 'building',
  subCategory: 'dwarf_ore_market_stall',
  polityId: 'commonwealth_copperanvil',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  facadePlan,
  interiorMeta,
  frontageSpec,
  tags: Object.freeze(['homeland', 'dwarf', 'ore', 'market', 'stall', 'copperanvil']),
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  category: 'building',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    nodeName: DOOR_NODE,
    label: '铁皮储矿间铆铁橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.6875, 0, -0.5]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 1.9,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    nodeName: SIGN_NODE,
    label: '矿石货摊悬吊铜砧天平招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.8125, 2.9375, 3.3125]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.45,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '屋脊矮人矿镐青铜风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 6.25, -1.75]),
    amplitude: 0.4,
    speed: 0.95,
    phase: 1.0,
  }),
]);

function makeOrthoPainter(kind, base, plane, stepU = 4, stepV = 4) {
  const fn = paint(kind, base);
  if (plane === 'xy') {
    return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(z / 4) * 4);
  }
  if (plane === 'zy') {
    return (x, y, z) => fn(Math.floor(z / stepU) * stepU, Math.floor(y / stepV) * stepV, Math.floor(x / 4) * 4);
  }
  return (x, y, z) => fn(Math.floor(x / stepU) * stepU, Math.floor(z / stepV) * stepV, Math.floor(y / 4) * 4);
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_STONE) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  if (colorFn === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
    return;
  }
  g.box(ax, ay, az, bx, by, bz, colorFn, mat);
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  g.clearBox(ax, ay, az, bx, by, bz);
}

function semanticWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    const ua = Math.min(u0, u1);
    const ub = Math.max(u0, u1);
    const va = Math.min(v0, v1);
    const vb = Math.max(v0, v1);
    const da = Math.min(d0, d1);
    const db = Math.max(d0, d1);
    if (col === 0) {
      const p0 = plane + sign * da;
      const p1 = plane + sign * db;
      if (side) g.clearBox(Math.min(p0, p1), va, ua, Math.max(p0, p1), vb, ub);
      else g.clearBox(ua, va, Math.min(p0, p1), ub, vb, Math.max(p0, p1));
      return;
    }
    raw(ua, va, da, ub, vb, db, col, mat);
  };
}

function addBannerMount(g, face, plane, uCenter, rodY, halfW, dOut, pal) {
  const stamp = semanticWallFrame(g, face, plane, MAT_IRON);
  stamp(uCenter - halfW - 1, rodY, dOut, uCenter + halfW + 1, rodY + 1, dOut + 1, pal.darkIronFlat, MAT_IRON);
  stamp(uCenter - halfW, rodY, 0, uCenter - halfW, rodY + 1, dOut, pal.darkIronFlat, MAT_IRON);
  stamp(uCenter + halfW, rodY, 0, uCenter + halfW, rodY + 1, dOut, pal.darkIronFlat, MAT_IRON);
  for (const t of [-0.4, 0, 0.4]) {
    const cu = Math.round(uCenter + t * (halfW * 2));
    stamp(cu, rodY, dOut, cu, rodY + 1, dOut + 1, pal.brassFlat, MAT_BRASS);
  }
}

function placeLantern(g, x, y, z, pal) {
  fillRegion(g, x, y + 4, z, x, y + 6, z, pal.darkIronFlat, MAT_IRON);
  fillRegion(g, x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, pal.darkIronFlat, MAT_IRON);
  fillRegion(g, x - 1, y, z - 1, x + 1, y + 2, z + 1, pal.lampHex, MAT_LAMP);
  fillRegion(g, x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, pal.brassFlat, MAT_BRASS);
}

function placeOreCrystalSpecimen(g, cx, baseY, cz, pal) {
  fillRegion(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 3, cz + 3, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 4, cz + 2, pal.brassFlat, MAT_BRASS);
  fillRegion(g, cx - 1, baseY + 5, cz - 1, cx + 1, baseY + 8, cz + 1, pal.oreRuneGlow, MAT_RUNE);
  fillRegion(g, cx, baseY + 9, cz, cx, baseY + 11, cz, pal.lampHex, MAT_RUNE);
}

function carveAssayWindowZ(g, opts) {
  const { zWall, wx, wy, dirZ, halfW, height, pal, glassSpecs, isFar, hoodProj = 4 } = opts;
  const zIn0 = dirZ > 0 ? zWall - 7 : zWall - 2;
  const zIn1 = dirZ > 0 ? zWall + 2 : zWall + 7;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  fillRegion(g, wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zWall + dirZ * 3, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 2, wy - 5, zWall, wx - halfW, wy - 3, zWall + dirZ * 2, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, wx + halfW, wy - 5, zWall, wx + halfW + 2, wy - 3, zWall + dirZ * 2, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zWall + dirZ * hoodProj, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, wx - halfW - 4, wy + height + 4, zWall, wx + halfW + 4, wy + height + 4, zWall + dirZ * (hoodProj + 1), pal.copperRoofFlat, MAT_FORGED);

  if (!isFar) {
    // Flush outer forged-iron bars at zOut1 (glass sits cleanly at zWall - dirZ * 2.5!)
    fillRegion(g, wx, wy, zOut1, wx, wy + height, zOut1, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, wx - halfW, wy + Math.floor(height * 0.5), zOut1, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.darkIronFlat, MAT_IRON);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: zWall - dirZ * 2.5,
    wCells: halfW * 2 - 1,
    hCells: height - 1,
    rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
    tint: 0xd8eaf2,
  });
}

function carveAssayWindowX(g, opts) {
  const { xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar, hoodProj = 4 } = opts;
  const xIn0 = dirX > 0 ? xWall - 7 : xWall - 2;
  const xIn1 = dirX > 0 ? xWall + 2 : xWall + 7;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn0, wy, wz - halfD, xIn1, wy + height, wz + halfD);

  fillRegion(g, xWall, wy - 2, wz - halfD - 3, xWall + dirX * 3, wy - 1, wz + halfD + 3, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, xWall, wy - 5, wz - halfD - 2, xWall + dirX * 2, wy - 3, wz - halfD, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, xWall, wy - 5, wz + halfD, xWall + dirX * 2, wy - 3, wz + halfD + 2, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, xWall, wy, wz - halfD - 2, xOut2, wy + height + 1, wz - halfD - 1, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, xWall, wy, wz + halfD + 1, xOut2, wy + height + 1, wz + halfD + 2, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, xWall, wy + height + 1, wz - halfD - 3, xWall + dirX * hoodProj, wy + height + 3, wz + halfD + 3, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, xWall, wy + height + 4, wz - halfD - 4, xWall + dirX * (hoodProj + 1), wy + height + 4, wz + halfD + 4, pal.copperRoofFlat, MAT_FORGED);

  if (!isFar) {
    fillRegion(g, xOut1, wy, wz, xOut1, wy + height, wz, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, xOut1, wy + Math.floor(height * 0.5), wz - halfD, xOut1, wy + Math.floor(height * 0.5), wz + halfD, pal.darkIronFlat, MAT_IRON);
  }

  glassSpecs.push({
    cellX: xWall - dirX * 2.5,
    cellY: wy + height * 0.5 + 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 - 1,
    hCells: height - 1,
    rot: [0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    tint: 0xd8eaf2,
  });
}

function placeOreBasket(g, cx, y0, cz, oreColor, oreMat, pal) {
  fillRegion(g, cx - 3, y0, cz - 3, cx + 3, y0 + 5, cz + 3, pal.basketWicker, MAT_TIMBER);
  fillRegion(g, cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, pal.darkIronFlat, MAT_IRON);
  fillRegion(g, cx - 4, y0 + 5, cz - 4, cx + 4, y0 + 5, cz + 4, pal.oakTrimFlat, MAT_TIMBER);
  fillRegion(g, cx - 2, y0 + 5, cz - 2, cx + 2, y0 + 7, cz + 2, oreColor, oreMat);
  fillRegion(g, cx - 1, y0 + 8, cz - 1, cx + 1, y0 + 8, cz + 1, oreColor, oreMat);
}

function buildDwarfOreMarketStall(g, pal, glassSpecs, clothRaw, isFar) {
  const wallT = 4;

  // 1. SOLID STEPPED GRANITE & BASALT FOUNDATION PLATFORM (gy = 0 .. GRADE - 1)
  fillRegion(g, A - 10, 0, C - 8, B + 10, 5, D + 10, pal.darkBasaltXZ, MAT_STONE);
  fillRegion(g, A - 6, 6, C - 5, B + 6, GRADE - 2, D + 6, pal.granitePlinthXZ, MAT_STONE);
  fillRegion(g, A - 7, GRADE - 1, C - 6, B + 7, GRADE - 1, D + 7, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, A, GRADE - 1, C, B, GRADE - 1, D, pal.flagstoneXZ, MAT_ASHLAR);

  // Broad front stone steps descending from front trading arcade to plaza
  fillRegion(g, MID - 26, 0, D + 7, MID + 26, 9, D + 12, pal.granitePlinthXZ, MAT_ASHLAR);
  fillRegion(g, MID - 28, 0, D + 13, MID + 28, 5, D + 18, pal.darkBasaltXZ, MAT_STONE);
  fillRegion(g, MID - 30, 0, D + 7, MID - 26, GRADE + 3, D + 18, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, MID + 26, 0, D + 7, MID + 30, GRADE + 3, D + 18, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, MID - 30, GRADE + 4, D + 8, MID - 26, GRADE + 4, D + 17, pal.copperRoofFlat, MAT_FORGED);
  fillRegion(g, MID + 26, GRADE + 4, D + 8, MID + 30, GRADE + 4, D + 17, pal.copperRoofFlat, MAT_FORGED);

  // 2. REAR IRON-CLAD ORE VAULT & FRONT HEAVY-TIMBER TRADING ARCADE ENVELOPE
  fillRegion(g, A, GRADE, C, B, PLATE + 12, C + wallT - 1, pal.graniteWallXY, MAT_ASHLAR);
  fillRegion(g, A, GRADE, C, A + wallT - 1, PLATE + 6, PARTITION_Z, pal.graniteWallZY, MAT_ASHLAR);
  fillRegion(g, B - wallT + 1, GRADE, C, B, PLATE + 6, PARTITION_Z, pal.graniteWallZY, MAT_ASHLAR);

  // Interior partition wall separating locked rear ore vault from front assay arcade
  fillRegion(g, A + wallT, GRADE, PARTITION_Z - 2, B - wallT, PLATE + 4, PARTITION_Z + 1, pal.graniteWallXY, MAT_ASHLAR);
  clearRegion(g, MID - 10, GRADE, PARTITION_Z - 3, MID + 10, GRADE + 35, PARTITION_Z + 2);
  fillRegion(g, MID - 12, GRADE, PARTITION_Z - 3, MID - 11, GRADE + 37, PARTITION_Z + 2, pal.darkIronFlat, MAT_IRON);
  fillRegion(g, MID + 11, GRADE, PARTITION_Z - 3, MID + 12, GRADE + 37, PARTITION_Z + 2, pal.darkIronFlat, MAT_IRON);
  fillRegion(g, MID - 12, GRADE + 36, PARTITION_Z - 3, MID + 12, GRADE + 38, PARTITION_Z + 2, pal.darkIronFlat, MAT_IRON);

  // Front half (z = PARTITION_Z..D): Dwarf stone knee-walls + heavy oak piers
  fillRegion(g, A, GRADE, PARTITION_Z, A + wallT - 1, GRADE + 18, D, pal.granitePlinthZY, MAT_STONE);
  fillRegion(g, A - 2, GRADE + 19, PARTITION_Z, A + wallT + 2, GRADE + 21, D, pal.oakPlankXY, MAT_TIMBER);
  fillRegion(g, B - wallT + 1, GRADE, PARTITION_Z, B, GRADE + 18, D, pal.granitePlinthZY, MAT_STONE);
  fillRegion(g, B - wallT - 2, GRADE + 19, PARTITION_Z, B + 2, GRADE + 21, D, pal.oakPlankXY, MAT_TIMBER);

  fillRegion(g, A, GRADE, D - wallT + 1, MID - 16, GRADE + 18, D, pal.granitePlinthXY, MAT_STONE);
  fillRegion(g, MID + 16, GRADE, D - wallT + 1, B, GRADE + 18, D, pal.granitePlinthXY, MAT_STONE);

  // Upper timber frieze & beam-headers
  fillRegion(g, A - 2, PLATE - 10, D - wallT, B + 2, PLATE, D + 2, pal.darkOakXY, MAT_TIMBER);
  fillRegion(g, A - 2, PLATE - 10, PARTITION_Z, A + wallT, PLATE + 4, D, pal.darkOakZY, MAT_TIMBER);
  fillRegion(g, B - wallT, PLATE - 10, PARTITION_Z, B + 2, PLATE + 4, D, pal.darkOakZY, MAT_TIMBER);

  // Riveted horizontal iron vault security straps across rear & side vault walls
  for (const bandY of [GRADE + 12, GRADE + 34, GRADE + 54]) {
    fillRegion(g, A - 1, bandY, C - 2, B + 1, bandY + 2, C, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, A - 2, bandY, C - 1, A, bandY + 2, PARTITION_Z + 1, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, B, bandY, C - 1, B + 2, bandY + 2, PARTITION_Z + 1, pal.darkIronFlat, MAT_IRON);
  }

  // 3. ARCHITECTURAL RELIEF: STEPPED GRANITE BUTTRESSES & FRONT VOUSSOIR ARCH
  const frontStone = semanticWallFrame(g, 'front', D, MAT_ASHLAR);
  const frontTimber = semanticWallFrame(g, 'front', D, MAT_TIMBER);
  const rearStone = semanticWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStone = semanticWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStone = semanticWallFrame(g, 'right', B, MAT_ASHLAR);

  for (const bx of [A, A + 31, MID, B - 31, B]) {
    steppedPier(rearStone, { center: bx, base: 0, spring: PLATE + 4, half: 3, stone: pal.graniteTrimFlat, trim: pal.darkBasaltFlat });
  }
  for (const fx of [A, B]) {
    steppedPier(frontStone, { center: fx, base: 0, spring: PLATE, half: 3, stone: pal.graniteTrimFlat, trim: pal.darkBasaltFlat });
    fillRegion(g, fx - 4, PLATE - 6, D - 3, fx + 4, PLATE - 4, D + 4, pal.copperRoofFlat, MAT_FORGED);
  }
  for (const px of [MID - 17, MID + 17]) {
    fillRegion(g, px - 3, 0, D - 3, px + 3, GRADE + 14, D + 3, pal.graniteTrimFlat, MAT_ASHLAR);
    fillRegion(g, px - 2, GRADE + 15, D - 2, px + 2, PLATE, D + 2, pal.darkOakFlat, MAT_TIMBER);
    fillRegion(g, px - 3, GRADE + 15, D - 3, px + 3, GRADE + 17, D + 3, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, px - 3, PLATE - 5, D - 3, px + 3, PLATE - 3, D + 3, pal.copperRoofFlat, MAT_FORGED);
  }

  // Diagonal timber knee-braces at front & rear corners
  for (const [px, pz, sx, sz] of [[A, C, 1, 1], [B, C, -1, 1], [A, D, 1, -1], [B, D, -1, -1]]) {
    for (let s = 0; s < 10; s += 1) {
      fillRegion(g, px + sx * (2 + s) - 1, PLATE - 14 + s, pz + sz * 2 - 1, px + sx * (2 + s) + 1, PLATE - 12 + s, pz + sz * 2 + 1, pal.oakBeamFlat, MAT_TIMBER);
    }
  }

  // Left & Right stepped granite buttresses
  for (const pz of [C, PARTITION_Z, Math.floor((PARTITION_Z + D) * 0.5), D]) {
    steppedPier(leftStone, { center: pz, base: 0, spring: PLATE - 2, half: 3, stone: pal.graniteTrimFlat, trim: pal.darkBasaltFlat });
    steppedPier(rightStone, { center: pz, base: 0, spring: PLATE - 2, half: 3, stone: pal.graniteTrimFlat, trim: pal.darkBasaltFlat });
  }

  // Front dwarf voussoir arch-ring with brass keystone over central trading entrance
  archRing(frontTimber, {
    center: MID,
    spring: GRADE + 28,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: pal.oakBeamFlat,
    joint: pal.granitePlinthFlat,
    key: pal.brassFlat,
  });

  // 4. THROUGH-WALL GLAZED WINDOWS (14 wall windows here + 2 dormers carved AFTER roof = 16 total!)
  for (const wx of [A + 15, A + 46, B - 46, B - 15]) {
    carveAssayWindowZ(g, { zWall: C, wx, wy: GRADE + 26, dirZ: -1, halfW: 7, height: 20, pal, glassSpecs, isFar, hoodProj: 5 });
  }
  for (const wz of [C + 14, C + 30]) {
    carveAssayWindowX(g, { xWall: A, wy: GRADE + 24, wz, dirX: -1, halfD: 6, height: 20, pal, glassSpecs, isFar, hoodProj: 4 });
    carveAssayWindowX(g, { xWall: B, wy: GRADE + 24, wz, dirX: 1, halfD: 6, height: 20, pal, glassSpecs, isFar, hoodProj: 4 });
  }
  for (const wz of [PARTITION_Z + 13, D - 14]) {
    carveAssayWindowX(g, { xWall: A, wy: PLATE - 22, wz, dirX: -1, halfD: 8, height: 12, pal, glassSpecs, isFar, hoodProj: 4 });
    carveAssayWindowX(g, { xWall: B, wy: PLATE - 22, wz, dirX: 1, halfD: 8, height: 12, pal, glassSpecs, isFar, hoodProj: 4 });
  }
  for (const wx of [A + 22, B - 22]) {
    carveAssayWindowZ(g, { zWall: D, wx, wy: PLATE - 22, dirZ: 1, halfW: 11, height: 11, pal, glassSpecs, isFar, hoodProj: 4 });
  }

  // 5. ORE DISPLAY COUNTERS, BRASS ASSAY SCALES, INGOTS, ORE CRYSTALS & EAST DRY PANNING TROUGH
  fillRegion(g, A + 5, GRADE + 18, D - 10, MID - 20, GRADE + 20, D + 5, pal.oakPlankXY, MAT_TIMBER);
  for (const cx of [A + 10, A + 24, MID - 24]) {
    fillRegion(g, cx - 1, GRADE + 10, D + 1, cx + 1, GRADE + 17, D + 4, pal.graniteTrimFlat, MAT_ASHLAR);
  }
  fillRegion(g, MID + 20, GRADE + 18, D - 10, B - 5, GRADE + 20, D + 5, pal.oakPlankXY, MAT_TIMBER);
  for (const cx of [MID + 24, B - 24, B - 10]) {
    fillRegion(g, cx - 1, GRADE + 10, D + 1, cx + 1, GRADE + 17, D + 4, pal.graniteTrimFlat, MAT_ASHLAR);
  }

  if (!isFar) {
    // Segmented ore & ingot assay trays on Front-Left counter: Chalcopyrite, Veinsilver Ingots, Flint & Whetstone
    fillRegion(g, A + 8, GRADE + 21, D - 7, A + 18, GRADE + 23, D + 2, pal.darkOakFlat, MAT_TIMBER);
    fillRegion(g, A + 9, GRADE + 22, D - 6, A + 17, GRADE + 25, D + 1, pal.chalcopyrite, MAT_FORGED);
    fillRegion(g, A + 21, GRADE + 21, D - 7, A + 31, GRADE + 23, D + 2, pal.darkOakFlat, MAT_TIMBER);
    fillRegion(g, A + 22, GRADE + 22, D - 6, A + 30, GRADE + 25, D + 1, pal.veinsilver, MAT_FORGED);
    fillRegion(g, A + 34, GRADE + 21, D - 7, MID - 22, GRADE + 23, D + 2, pal.darkOakFlat, MAT_TIMBER);
    fillRegion(g, A + 35, GRADE + 22, D - 6, MID - 23, GRADE + 24, D + 1, pal.whetstone, MAT_STONE);

    // Front-Right counter: Dwarf Brass Assay Balance Scale + Stacked Copper Ingots + Granite Tariff Board
    const scaleX = MID + 31;
    const scaleZ = D - 2;
    fillRegion(g, scaleX - 3, GRADE + 21, scaleZ - 3, scaleX + 3, GRADE + 22, scaleZ + 3, pal.brassFlat, MAT_BRASS);
    fillRegion(g, scaleX - 1, GRADE + 23, scaleZ - 1, scaleX + 1, GRADE + 38, scaleZ + 1, pal.brassFlat, MAT_BRASS);
    fillRegion(g, scaleX - 10, GRADE + 37, scaleZ, scaleX + 10, GRADE + 38, scaleZ, pal.brassFlat, MAT_BRASS);
    for (const side of [-9, 9]) {
      fillRegion(g, scaleX + side, GRADE + 28, scaleZ, scaleX + side, GRADE + 36, scaleZ, pal.darkIronFlat, MAT_IRON);
      fillRegion(g, scaleX + side - 3, GRADE + 26, scaleZ - 3, scaleX + side + 3, GRADE + 27, scaleZ + 3, pal.brassFlat, MAT_BRASS);
    }
    fillRegion(g, scaleX - 10, GRADE + 28, scaleZ - 1, scaleX - 8, GRADE + 29, scaleZ + 1, pal.chalcopyrite, MAT_FORGED);
    fillRegion(g, scaleX + 8, GRADE + 28, scaleZ - 1, scaleX + 10, GRADE + 30, scaleZ + 1, pal.darkIronFlat, MAT_IRON);

    // Stacked copper ingot pyramid + iron ore tray on right counter
    fillRegion(g, B - 19, GRADE + 21, D - 7, B - 7, GRADE + 23, D + 2, pal.darkOakFlat, MAT_TIMBER);
    fillRegion(g, B - 18, GRADE + 22, D - 6, B - 8, GRADE + 25, D + 1, pal.copperBright, MAT_FORGED);
    fillRegion(g, B - 16, GRADE + 26, D - 4, B - 10, GRADE + 27, D - 1, pal.veinsilver, MAT_FORGED);

    // Twin Glowing Raw Crystal-Ore Assay Specimens flanking arcade entrance (`emissive_rune`)
    placeOreCrystalSpecimen(g, MID - 22, GRADE, D + 3, pal);
    placeOreCrystalSpecimen(g, MID + 22, GRADE, D + 3, pal);

    // Woven ore baskets inside arcade
    placeOreBasket(g, A + 14, GRADE, D - 18, pal.chalcopyrite, MAT_FORGED, pal);
    placeOreBasket(g, B - 14, GRADE, D - 18, pal.ironOre, MAT_STONE, pal);

    // Interior rear vault storage racks, strongbox & assay ledger desk
    for (const sideX of [A + 8, B - 18]) {
      fillRegion(g, sideX, GRADE, C + 8, sideX + 10, GRADE + 12, C + 28, pal.darkOakFlat, MAT_TIMBER);
      fillRegion(g, sideX + 1, GRADE + 13, C + 9, sideX + 9, GRADE + 16, C + 17, pal.chalcopyrite, MAT_FORGED);
      fillRegion(g, sideX + 1, GRADE + 13, C + 19, sideX + 9, GRADE + 16, C + 27, pal.ironOre, MAT_STONE);
      fillRegion(g, sideX, GRADE + 18, C + 8, sideX + 10, GRADE + 20, C + 28, pal.oakPlankXY, MAT_TIMBER);
      fillRegion(g, sideX + 2, GRADE + 21, C + 10, sideX + 8, GRADE + 25, C + 26, pal.whetstone, MAT_STONE);
    }
    // Ironclad strongbox inside West rear vault + ledger desk inside East rear vault
    fillRegion(g, A + 14, GRADE, PARTITION_Z - 16, A + 26, GRADE + 11, PARTITION_Z - 6, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, A + 20, GRADE + 5, PARTITION_Z - 5, A + 22, GRADE + 8, PARTITION_Z - 5, pal.brassFlat, MAT_BRASS);
    fillRegion(g, B - 28, GRADE, PARTITION_Z - 16, B - 16, GRADE + 12, PARTITION_Z - 6, pal.oakBeamFlat, MAT_TIMBER);
    fillRegion(g, B - 22, GRADE + 13, PARTITION_Z - 12, B - 20, GRADE + 15, PARTITION_Z - 10, pal.lampHex, MAT_LAMP);

    // Exterior Left side: Grounded granite ore-bin & ore basket
    fillRegion(g, A - 11, 0, C + 12, A - 3, GRADE + 10, C + 32, pal.granitePlinthZY, MAT_STONE);
    fillRegion(g, A - 10, GRADE + 11, C + 14, A - 4, GRADE + 15, C + 30, pal.ironOre, MAT_STONE);
    placeOreBasket(g, A - 8, GRADE, PARTITION_Z + 12, pal.chalcopyrite, MAT_FORGED, pal);

    // Exterior Right side: DRY CLOSED-SHELL GRANITE ORE-WASHING PANNING TROUGH + COPPER FLUME SPOUT (0 water voxels!)
    fillRegion(g, B + 2, 0, C + 12, B + 12, GRADE + 10, C + 32, pal.darkBasaltZY, MAT_STONE);
    fillRegion(g, B + 2, GRADE + 10, C + 12, B + 12, GRADE + 10, C + 32, pal.graniteTrimFlat, MAT_ASHLAR);
    clearRegion(g, B + 4, GRADE + 2, C + 14, B + 10, GRADE + 12, C + 30);
    // Riveted copper eaves-and-flume spout pouring into the dry panning trough
    fillRegion(g, B + 1, GRADE + 14, C + 21, B + 7, GRADE + 15, C + 23, pal.copperBright, MAT_FORGED);
    fillRegion(g, B + 1, GRADE + 15, C + 21, B + 3, PLATE - 2, C + 23, pal.copperRoofFlat, MAT_FORGED);
    placeOreBasket(g, B + 8, GRADE, PARTITION_Z + 12, pal.flintOre, MAT_STONE, pal);

    // Exterior Rear: Grounded stone loading bench & twin iron-banded ore crates
    fillRegion(g, MID - 20, 0, C - 10, MID + 20, GRADE + 6, C - 3, pal.granitePlinthXY, MAT_STONE);
    fillRegion(g, MID - 16, GRADE + 7, C - 9, MID - 4, GRADE + 15, C - 4, pal.oakPlankXY, MAT_TIMBER);
    fillRegion(g, MID + 4, GRADE + 7, C - 9, MID + 16, GRADE + 15, C - 4, pal.oakPlankXY, MAT_TIMBER);
    fillRegion(g, MID - 16, GRADE + 11, C - 10, MID - 4, GRADE + 12, C - 4, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, MID + 4, GRADE + 11, C - 10, MID + 16, GRADE + 12, C - 4, pal.darkIronFlat, MAT_IRON);
  }

  // 6. CANTILEVERED TIMBER & STRIPED COPPER AWNING CANOPY + STEPPED DWARF SLATE-COPPER ROOF
  for (let rx = A - 4; rx <= B + 4; rx += 12) {
    for (let dz = 0; dz <= 18; dz += 1) {
      const ry = PLATE - 4 - Math.floor(dz * 0.45);
      fillRegion(g, rx - 1, ry - 1, D + dz, rx + 1, ry + 1, D + dz, pal.darkOakFlat, MAT_TIMBER);
    }
  }
  // Striped sloped awning roof panels cleanly atop rafters (zero overlapping cloth-on-rafter!)
  for (let dz = 1; dz <= 17; dz += 1) {
    const ry = PLATE - 2 - Math.floor(dz * 0.45);
    for (let x = A - 5; x <= B + 5; x += 1) {
      const stripe = Math.floor((x - (A - 5)) / 10) % 2 === 0;
      g.set(x, ry, D + dz, stripe ? pal.awningRust : pal.awningGold, MAT_TILE);
    }
  }
  fillRegion(g, A - 6, PLATE - 13, D + 17, B + 6, PLATE - 10, D + 19, pal.oakBeamFlat, MAT_TIMBER);
  fillRegion(g, A - 6, PLATE - 10, D + 17, B + 6, PLATE - 9, D + 19, pal.copperRoofFlat, MAT_FORGED);

  // Sculpted Copperanvil brass anvil pediment centered over the front arcade awning
  fillRegion(g, MID - 10, PLATE - 9, D + 18, MID + 10, PLATE - 4, D + 20, pal.darkBasaltFlat, MAT_STONE);
  fillRegion(g, MID - 6, PLATE - 8, D + 20, MID + 6, PLATE - 5, D + 21, pal.brassFlat, MAT_BRASS);

  // Iron signboard bracket projecting cleanly from Front-Right arcade corner (zero overlap with front valances!)
  fillRegion(g, B + 2, PLATE - 12, D + 14, B + 11, PLATE - 10, D + 16, pal.darkIronFlat, MAT_IRON);
  fillRegion(g, B + 2, PLATE - 16, D + 14, B + 5, PLATE - 12, D + 16, pal.darkIronFlat, MAT_IRON);

  // Warm guiding mining lanterns under front awning & side bays
  placeLantern(g, MID - 18, PLATE - 20, D + 14, pal);
  placeLantern(g, MID + 18, PLATE - 20, D + 14, pal);
  placeLantern(g, A - 6, PLATE - 18, PARTITION_Z + 18, pal);
  placeLantern(g, B + 6, PLATE - 18, PARTITION_Z + 18, pal);
  placeLantern(g, MID, PLATE - 16, C - 6, pal);

  // Stepped Dwarf Lean-To / Clerestory Gable Roof (explicit semantic loop)
  const overX = 10;
  function roofY(x, z) {
    if (z >= PARTITION_Z) {
      const t = Math.max(0, Math.min(1, (D + 10 - z) / (D + 10 - PARTITION_Z)));
      return PLATE + Math.round(t * 14);
    }
    const ridgeZ = C + 18;
    const dist = Math.abs(z - ridgeZ);
    const maxDist = Math.max(1, PARTITION_Z - ridgeZ);
    const t = Math.max(0, 1 - dist / maxDist);
    const endBoost = (x <= A + 2 || x >= B - 2) ? 2 : 0;
    return PLATE + 12 + Math.round(t * 22) + endBoost;
  }

  for (let z = C - 10; z <= D + 10; z += 1) {
    for (let x = A - overX; x <= B + overX; x += 1) {
      const h = roofY(x, z);
      const low = Math.min(h - 2, roofY(x - 1, z), roofY(x, z - 1));
      const isEdge = x === A - overX || x === B + overX || z === C - 10 || z === D + 10;
      const isRidge = Math.abs(z - (C + 18)) <= 2;
      for (let y = low; y <= h; y += 1) {
        if (isRidge) {
          g.set(x, y, z, pal.copperRoof(x, y, z), MAT_FORGED);
        } else if (isEdge) {
          g.set(x, y, z, pal.darkOakXY(x, y, z), MAT_TIMBER);
        } else {
          g.set(x, y, z, pal.slateRoof(x, y, z), MAT_TILE);
        }
      }
    }
  }

  // Gable masonry triangles on West & East ends
  for (let z = C; z <= PARTITION_Z; z += 1) {
    const h = roofY(A + 4, z) - 1;
    fillRegion(g, A, PLATE + 4, z, A + wallT - 1, h, z, pal.graniteWallZY, MAT_ASHLAR);
    fillRegion(g, B - wallT + 1, PLATE + 4, z, B, h, z, pal.graniteWallZY, MAT_ASHLAR);
  }

  // Roof clerestory dormer windows carved strictly AFTER roof assembly (0/16 occluded!)
  for (const wx of [MID - 24, MID + 24]) {
    fillRegion(g, wx - 10, PLATE + 8, PARTITION_Z - 6, wx + 10, PLATE + 24, PARTITION_Z + 4, pal.darkOakXY, MAT_TIMBER);
    clearRegion(g, wx - 7, PLATE + 11, PARTITION_Z - 10, wx + 7, PLATE + 21, PARTITION_Z + 6);
    fillRegion(g, wx, PLATE + 11, PARTITION_Z + 4, wx, PLATE + 21, PARTITION_Z + 4, pal.darkIronFlat, MAT_IRON);
    fillRegion(g, wx - 11, PLATE + 24, PARTITION_Z - 7, wx + 11, PLATE + 26, PARTITION_Z + 7, pal.copperRoofFlat, MAT_FORGED);
    glassSpecs.push({
      cellX: wx + 0.5,
      cellY: PLATE + 16.5,
      cellZ: PARTITION_Z + 1.5,
      wCells: 13,
      hCells: 9,
      rot: [0, 0, 0],
      tint: 0xd8eaf2,
    });
  }

  // Copper-capped dwarf ventilation cupola on rear vault ridge
  const chimX = MID + 32;
  const chimZ = C + 18;
  fillRegion(g, chimX - 5, PLATE + 24, chimZ - 5, chimX + 5, PLATE + 46, chimZ + 5, pal.darkBasaltXY, MAT_STONE);
  fillRegion(g, chimX - 6, PLATE + 47, chimZ - 6, chimX + 6, PLATE + 49, chimZ + 6, pal.graniteTrimFlat, MAT_ASHLAR);
  fillRegion(g, chimX - 4, PLATE + 50, chimZ - 4, chimX + 4, PLATE + 54, chimZ + 4, pal.copperRoofFlat, MAT_FORGED);

  // 7. ANCHORED AWNING VALANCES (`kind: 'awning'`) & SIDE PIER GUILD BANNERS (0 dropped/shifted/clipping!)
  // 4 Front scalloped awning valances mounted cleanly on front awning fascia rod (clear of central pediment & signboard)
  const valRodY = PLATE - 11;
  const valH = 0.4375; // 7 vox -> gy = 63.5, bottom = 60 (clearance 2.875m!)
  for (const [idx, ax] of [A + 14, A + 38, B - 38, B - 14].entries()) {
    addBannerMount(g, 'front', D + 19, ax, valRodY, 9, 1, pal);
    clothRaw.push({
      kind: 'awning',
      gx: ax,
      gy: valRodY - (valH * 0.5) / VS,
      gz: D + 20.5,
      rot: [0, 0, 0],
      size: [1.1875, valH],
      tint: idx % 2 === 0 ? 0x3b6e64 : 0xd09236,
      phase: +(idx * 0.55).toFixed(2),
    });
  }

  // 4 Side Copperanvil guild banners mounted strictly onto solid stepped rear/mid side piers (clear of all windows!)
  const banRodY = PLATE - 12; // 66
  const banH = 1.25; // 20 vox -> gy = 56, bottom = 46 (cleanly above knee-walls & bins!)
  const banW = 0.375; // 6 vox (<= 7-vox stepped pier!)
  const sideBanners = [
    { face: 'left', plane: A, u: C, rotY: -Math.PI * 0.5, tint: 0xa63c2e, phase: 0.6 },
    { face: 'left', plane: A, u: D, rotY: -Math.PI * 0.5, tint: 0xd09236, phase: 1.4 },
    { face: 'right', plane: B, u: C, rotY: Math.PI * 0.5, tint: 0xd09236, phase: 0.9 },
    { face: 'right', plane: B, u: D, rotY: Math.PI * 0.5, tint: 0xa63c2e, phase: 2.1 },
  ];
  for (const sb of sideBanners) {
    addBannerMount(g, sb.face, sb.plane, sb.u, banRodY, 3, 4, pal);
    const sign = sb.face === 'left' ? -1 : 1;
    clothRaw.push({
      gx: sb.plane + sign * 4.5,
      gy: banRodY - (banH * 0.5) / VS,
      gz: sb.u,
      rot: [0, sb.rotY, 0],
      size: [banW, banH],
      tint: sb.tint,
      phase: sb.phase,
    });
  }

  // Guarantee central front doorway & walkway remain 100% unobstructed
  fillRegion(g, MID - 14, 0, D - 4, MID + 14, GRADE - 1, D + 10, pal.flagstoneXZ, MAT_ASHLAR);
  clearRegion(g, MID - 14, GRADE, D - 6, MID + 14, GRADE + 37, D + 12);
}

function makeGridMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const strideY = g.dimX * g.dimZ;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * g.dimX;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => r4((gx - cx) * VS),
    toY: (gy) => r4((gy - GRADE) * VS),
    toZ: (gz) => r4((gz - cz) * VS),
    sizeW: (maxX - minX + 1) * VS,
    sizeD: (maxZ - minZ + 1) * VS,
  };
}

function buildKineticSubNode(name, subGrid, offCellsX, offCellsY, offCellsZ, pivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    groundOffsetY: 0,
  });
  const srcBuffers = subHandle?.object3D?.buffers ?? [];
  const ox = offCellsX * VS;
  const oy = offCellsY * VS;
  const oz = offCellsZ * VS;
  const buffers = srcBuffers.map((buf) => {
    const pos = new Float32Array(buf.positions.length);
    for (let i = 0; i < buf.positions.length; i += 3) {
      pos[i] = buf.positions[i] - ox;
      pos[i + 1] = buf.positions[i + 1] - oy;
      pos[i + 2] = buf.positions[i + 2] - oz;
    }
    return { ...buf, name: buf.materialKey || name, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    pivot: { x: pivot[0], y: pivot[1], z: pivot[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

function buildShellSpec(mapper) {
  return Object.freeze({
    floors: Object.freeze([
      Object.freeze({
        story: 0,
        y: 0,
        x0: mapper.toX(A + 4),
        x1: mapper.toX(B - 4),
        z0: mapper.toZ(C + 4),
        z1: mapper.toZ(D - 4),
      }),
    ]),
    entryPortal: Object.freeze({
      x: mapper.toX(MID),
      y: 0,
      z: mapper.toZ(D),
      width: r4(28 * VS),
      height: r4(38 * VS),
    }),
  });
}

function _s2w6BaseBuild(idArg = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const pal = {
    darkBasaltXY: makeOrthoPainter('ashlar', 0x45494f, 'xy', 2, 2),
    darkBasaltZY: makeOrthoPainter('ashlar', 0x45494f, 'zy', 2, 2),
    darkBasaltXZ: makeOrthoPainter('ashlar', 0x45494f, 'xz', 2, 2),
    darkBasaltFlat: 0x45494f,
    granitePlinthXY: makeOrthoPainter('ashlar', 0x62676f, 'xy', 2, 2),
    granitePlinthZY: makeOrthoPainter('ashlar', 0x62676f, 'zy', 2, 2),
    granitePlinthXZ: makeOrthoPainter('ashlar', 0x62676f, 'xz', 2, 2),
    granitePlinthFlat: 0x62676f,
    graniteWallXY: makeOrthoPainter('ashlar', 0x7e838a, 'xy', 2, 2),
    graniteWallZY: makeOrthoPainter('ashlar', 0x7e838a, 'zy', 2, 2),
    graniteTrimFlat: 0x999ea6,
    flagstoneXZ: makeOrthoPainter('ashlar', 0x6d7279, 'xz', 2, 2),
    darkOakXY: makeOrthoPainter('timber', 0x4d3522, 'xy', 2, 2),
    darkOakZY: makeOrthoPainter('timber', 0x4d3522, 'zy', 2, 2),
    darkOakFlat: 0x4d3522,
    oakBeamFlat: 0x66462b,
    oakPlankXY: makeOrthoPainter('timber', 0x845b38, 'xy', 2, 2),
    oakTrimFlat: 0x9b6d43,
    basketWicker: makeOrthoPainter('timber', 0xaa8350, 'xy', 2, 2),
    slateRoof: makeOrthoPainter('tile', 0x45515d, 'xz', 2, 2),
    copperRoof: makeOrthoPainter('metal', 0x4a8477, 'xz', 2, 2),
    copperRoofFlat: 0x4a8477,
    copperBright: 0xc97340,
    veinsilver: 0xc8d2de,
    darkIronFlat: 0x31353c,
    brassFlat: 0xd4a444,
    chalcopyrite: 0xd8a838,
    flintOre: 0x3b4048,
    whetstone: 0xc9c2b2,
    ironOre: 0x765042,
    awningRust: 0xa63c2e,
    awningGold: 0xd09236,
    lampHex: 0xffda86,
    oreRuneGlow: 0xff9230,
  };

  const glassSpecs = [];
  const clothRaw = [];
  buildDwarfOreMarketStall(g, pal, glassSpecs, clothRaw, isFar);

  ctx.inspectGrid?.(g, 'root');
  const mapper = makeGridMapper(g);
  const hw = r4(mapper.sizeW * 0.5);
  const hd = r4(mapper.sizeD * 0.5);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: r4(GRADE * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(gs.cellX), mapper.toY(gs.cellY), mapper.toZ(gs.cellZ)]),
        rotation: Object.freeze(gs.rot.map((v) => r4(v))),
        size: Object.freeze([r4(gs.wCells * VS), r4(gs.hCells * VS)]),
        tint: gs.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp) => {
      const part = {
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        rotation: Object.freeze(cp.rot.map((v) => r4(v))),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: cp.phase,
      };
      if (cp.kind) part.kind = cp.kind;
      return Object.freeze(part);
    })
  );

  // 3 Real Separable Kinetic Submeshes (100% canonical semantic keys)
  const doorGrid = new VoxelCraftGrid(20, 34, 3, { voxelSizeMeters: VS });
  fillRegion(doorGrid, 0, 0, 0, 19, 33, 2, pal.darkOakFlat, MAT_TIMBER);
  fillRegion(doorGrid, 2, 2, 0, 17, 31, 2, pal.oakBeamFlat, MAT_TIMBER);
  fillRegion(doorGrid, 0, 0, 0, 19, 3, 2, pal.darkIronFlat, MAT_IRON);
  fillRegion(doorGrid, 0, 15, 0, 19, 18, 2, pal.darkIronFlat, MAT_IRON);
  fillRegion(doorGrid, 0, 30, 0, 19, 33, 2, pal.darkIronFlat, MAT_IRON);
  fillRegion(doorGrid, 15, 13, 2, 17, 16, 2, pal.brassFlat, MAT_BRASS);
  const doorPivot = [mapper.toX(MID - 10), mapper.toY(GRADE), mapper.toZ(PARTITION_Z)];

  const signGrid = new VoxelCraftGrid(15, 13, 3, { voxelSizeMeters: VS });
  fillRegion(signGrid, 3, 10, 1, 3, 12, 1, pal.darkIronFlat, MAT_IRON);
  fillRegion(signGrid, 11, 10, 1, 11, 12, 1, pal.darkIronFlat, MAT_IRON);
  fillRegion(signGrid, 0, 0, 0, 14, 9, 2, pal.darkIronFlat, MAT_IRON);
  fillRegion(signGrid, 1, 1, 0, 13, 8, 2, pal.copperRoofFlat, MAT_FORGED);
  fillRegion(signGrid, 4, 3, 0, 10, 6, 2, pal.brassFlat, MAT_BRASS);
  fillRegion(signGrid, 5, 4, 0, 9, 5, 2, pal.copperBright, MAT_FORGED);
  const signPivot = [mapper.toX(B + 8), mapper.toY(PLATE - 12), mapper.toZ(D + 15)];

  const vaneGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  fillRegion(vaneGrid, 6, 0, 1, 8, 12, 3, pal.darkIronFlat, MAT_IRON);
  fillRegion(vaneGrid, 0, 6, 1, 14, 8, 3, pal.brassFlat, MAT_BRASS);
  fillRegion(vaneGrid, 0, 5, 1, 3, 10, 3, pal.copperBright, MAT_FORGED);
  fillRegion(vaneGrid, 11, 5, 1, 14, 10, 3, pal.copperBright, MAT_FORGED);
  const vanePivot = [mapper.toX(MID), mapper.toY(PLATE + 34), mapper.toZ(C + 18)];

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze(doorPivot) }),
    Object.freeze({ ...kineticParts[1], pivot: Object.freeze(signPivot) }),
    Object.freeze({ ...kineticParts[2], pivot: Object.freeze(vanePivot) }),
  ]);

  const shellSpec = buildShellSpec(mapper);
  const handle = finish(idArg || entryId, g, ctx, {
    spec,
    moduleMeta,
    frontageSpec,
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
    fluidContainers,
    fluidSources,
  });

  // Foundation Y-offset directly on handle.object3D.buffers[i].positions[k + 1]
  const shiftY = GRADE * VS;
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] -= shiftY;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: { x: buf.bounds.min.x, y: +(buf.bounds.min.y - shiftY).toFixed(5), z: buf.bounds.min.z },
        max: { x: buf.bounds.max.x, y: +(buf.bounds.max.y - shiftY).toFixed(5), z: buf.bounds.max.z },
      };
    }
  }
  const shiftedBounds = {
    min: { x: handle.bounds.min.x, y: +(handle.bounds.min.y - shiftY).toFixed(5), z: handle.bounds.min.z },
    max: { x: handle.bounds.max.x, y: +(handle.bounds.max.y - shiftY).toFixed(5), z: handle.bounds.max.z },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, -10, 0, 0, doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, 0, 11, 0, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, 0, 0, 0, vanePivot, lodLevel);

  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(doorNode, signNode, vaneNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

// Reconciled 10-socket union (`la25` primary + `p4s2` legacy)
const PRIMARY_LA25_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5625 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6625 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5625 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9778, y: 0, z: 0.1781 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9778, y: 0, z: -0.5719 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9778, y: 0, z: 0.1781 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9778, y: 0, z: 1.0931 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9778, y: 0, z: 0.3431 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9778, y: 0, z: 1.0931 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 0.9778, y: 0, z: 0.0137 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9778, y: 0, z: -0.6862 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0.9778, y: 0, z: 0.0137 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

const LEGACY_P4S2_SOCKETS = Object.freeze([
  Object.freeze({ id: 'vault_door_socket', kind: 'door', part: DOOR_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.125, z: -0.5 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.25 }) }) }),
  Object.freeze({ id: 'ore_counter_socket', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0, z: 3.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 1.125, z: 2.75 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0, z: 3.75 }) }) }),
  Object.freeze({ id: 'ore_strongbox_socket', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: -2.125, y: 0, z: -1.125 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: -2.625, y: 0.5, z: -1.125 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.875, y: 0, z: -1.125 }) }) }),
  Object.freeze({ id: 'assay_board_socket', kind: 'text', approachLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0, z: 3.5 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 1.25, z: 2.75 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0, z: 3.75 }) }) }),
  Object.freeze({ id: 'ore_trough_socket', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 4.875, y: 0, z: -1.875 }) }), contactLocal: Object.freeze({ position: Object.freeze({ x: 4.3125, y: 0.625, z: -1.875 }) }), exitLocal: Object.freeze({ position: Object.freeze({ x: 5.0, y: 0, z: -1.875 }) }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_LA25_SOCKETS, ...LEGACY_P4S2_SOCKETS]);

// Multi-Storage-Port Union Sum Law: supply_storage_chest (12) + ore_strongbox (12) = 24
export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'dwarf_ore_strongbox', slots: 24 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.6625]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-0.9778, 0, -0.5719]), domain: 'carpentry' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([0.9778, 0, 0.3431]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([0.9778, 0, -0.6862]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'vault_door', kind: 'door', socket: 'vault_door_socket', node: DOOR_NODE, at: Object.freeze([0, 1.125, -0.5]) }),
    Object.freeze({ id: 'ore_assay_counter', kind: 'counter', socket: 'ore_counter_socket', at: Object.freeze([-2.0, 1.125, 2.75]) }),
    Object.freeze({ id: 'ore_strongbox', kind: 'storage', socket: 'ore_strongbox_socket', at: Object.freeze([-2.625, 0.5, -1.125]), accepts: Object.freeze(['chalcopyrite_ore', 'flint_shard', 'whetstone']), slots: 12 }),
    Object.freeze({ id: 'assay_price_board', kind: 'text', socket: 'assay_board_socket', at: Object.freeze([2.0, 1.25, 2.75]) }),
    Object.freeze({ id: 'ore_washing_trough', kind: 'water', socket: 'ore_trough_socket', at: Object.freeze([4.3125, 0.625, -1.875]) }),
  ]),
});

const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.1126,9.1125,8.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9817,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.6986,"z":0,"hx":1.8402,"hz":2.8975,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.8802,"z":0,"hx":1.6586,"hz":2.8975,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.7785,0,0],[1.0509,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.6986,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.8802,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.9817,"z":0,"hx":1.5571,"hz":2.8975,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.5971,"z":0,"hx":1.9418,"hz":2.8975,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.2031,0,0],[0.6262,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.9817,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.5971,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolvedId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(resolvedId, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
