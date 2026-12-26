/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_twin_arch_rivergate.js
 * Unified Single Gold Version (Batch L2-Arch #19) — Dawncrest Royal Capital Core Plaza:
 * `c9_cap_dc_twin_arch_rivergate` (Twin-Arch Grand Rivergate / 双拱大运河水门)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `foliage`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Symmetric 2x2 tiled `0.0625m` architectural grid (`minY = -1.09375m`, `groundOffsetY = 0`)
 *   with orthogonal coursed Dawncrest limestone ashlar (`xy`/`zy`), undulating mossy waterline
 *   stone (`foliage`), central pointed cutwater pier, raised iron sluice portcullises, twin
 *   copper-spired watchtowers (`tile` + `brass` ribs), crisp slate pitched roof with narrow
 *   copper ridge cresting (zero flat yellow roof band), full front & rear twin-facade parity,
 *   cantilevered oak cargo cranes, and twin walkable switchback stone staircases (`rise=2,
 *   run=4, width=14`) connecting both 1F bankside guardrooms to the full-span 2F winch hall.
 * - Dry closed-shell canal waterway (`0` baked water voxels) with pure-data `fluidContainers`
 *   and `fluidSources` for west & east canal arch channels.
 * - Zero occluded `glassPanes`: rectangular window panes strictly below `springY` in open air
 *   (`d = -3.0`) behind `d = -1` dark oak mullions, plus clean dormer panes and backlit glow.
 * - Zero floating `clothParts`: 8 Dawncrest rivergate banners anchored directly onto solid
 *   tower & customs piers with dark `iron` crossbars stamped FIRST and contrasting `brass`
 *   suspension collars stamped LAST at `t = -0.4, 0, +0.4` (`pin gap === 0`).
 * - Full unified `interactionSockets`, `atomicSpec.ports`, `roomKit`, and frozen 10-field
 *   pure-data `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_dc_twin_arch_rivergate';
export const entryId = id;

const VS = 0.0625; // 1/16 m unified standard (symmetric 2x2 tiled subgrids at 0.0625m)
const LAYOUT_UNIT_M = VS * 1.25; // 0.078125m layout coordinate unit -> 1.25x fine grid
const SCALE = LAYOUT_UNIT_M / VS; // 1.25
const GRADE = 14;
const MIN_Y = -(GRADE * LAYOUT_UNIT_M); // -1.09375 m

const W = 240;
const H = 220;
const D = 160;

const A = 20;
const B = 220;
const C = 28;
const D_WALL = 132;
const MID_X = 120;
const MID_Z = 80;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 74; // +4.6875 m (60 layout units = 30 steps of rise=2)
const PLATE = 128;

// Canal geometry (zero baked water voxels; clean recessed dry masonry waterway)
const CANAL_MIN_X = 64;
const CANAL_MAX_X = 176;
const PIER_HALF_W = 8; // Central cutwater pier: gx = 112..128
const WEST_ARCH_CX = 88;
const EAST_ARCH_CX = 152;
const ARCH_CLEAR_R = 23;
const CANAL_BED_Y = 3;
const QUAY_RIM_Y = 18;
const WATER_LEVEL_Y = 11;

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const r4 = (n) => Number(n.toFixed(4));
const STORY1_H_M = r4((FLOOR2_Y - FLOOR1_Y) * LAYOUT_UNIT_M); // 4.6875m
const STORY2_H_M = r4((PLATE - FLOOR2_Y) * LAYOUT_UNIT_M); // 4.2188m

const PALETTE = Object.freeze({
  foundation: 0x585754,
  stone: 0xbcb3a2,
  stoneAlt: 0xa69d8c,
  trim: 0xdfd6c3,
  darkStone: 0x706b63,
  mossStone: 0x5c6b54,
  mossBright: 0x4b7042,
  joint: 0x847d70,
  woodOak: 0x7c5432,
  woodDark: 0x4d341f,
  iron: 0x2b2f35,
  copper: 0x468476,
  copperLight: 0x5fa191,
  gold: 0xd4a340,
  slate: 0x46505e,
  slateDark: 0x363e4a,
  lamp: 0xffd782,
});

const COLOR_TO_MAT = new Map([
  [PALETTE.foundation, MAT_STONE],
  [PALETTE.stone, MAT_ASHLAR],
  [PALETTE.stoneAlt, MAT_ASHLAR],
  [PALETTE.trim, MAT_ASHLAR],
  [PALETTE.darkStone, MAT_STONE],
  [PALETTE.mossStone, MAT_FOLIAGE],
  [PALETTE.mossBright, MAT_FOLIAGE],
  [PALETTE.joint, MAT_STONE],
  [PALETTE.woodOak, MAT_TIMBER],
  [PALETTE.woodDark, MAT_TIMBER],
  [PALETTE.iron, MAT_IRON],
  [PALETTE.copper, MAT_TILE],
  [PALETTE.copperLight, MAT_TILE],
  [PALETTE.gold, MAT_BRASS],
  [PALETTE.slate, MAT_TILE],
  [PALETTE.slateDark, MAT_TILE],
  [PALETTE.lamp, MAT_LAMP],
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Balanced orthogonal coursed ashlar for 2x2 tiled fine grid (rich relief while staying <= 325k LOD0 verts!)
function makeBroadAshlar(hex, courseH = 12, blockW = 28) {
  const t0 = shiftHex(hex, -10);
  const t1 = shiftHex(hex, -3);
  const t2 = hex;
  const t3 = shiftHex(hex, 8);
  const mortar = shiftHex(hex, -18);
  const tones = [t0, t1, t2, t3];
  return (sx, sy, sz) => {
    const cy = Math.floor(sy / courseH);
    if (sy % courseH === 0) return mortar;
    const u = sx + sz;
    const blk = Math.floor((u + (cy & 1) * (blockW >> 1)) / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeCourseTile(hex, courseH = 6, tileW = 14) {
  const t0 = shiftHex(hex, -9);
  const t1 = hex;
  const t2 = shiftHex(hex, 7);
  const tones = [t0, t1, t2];
  return (sx, sy, sz) => {
    const cy = Math.floor(sy / courseH);
    const blk = Math.floor((sx + sz + (cy & 1) * (tileW >> 1)) / tileW);
    return tones[((blk * 3 + cy) % 3 + 3) % 3];
  };
}

function makeQuantizedPaint(kind, hex, qx = 4, qy = 4, qz = 4) {
  const fn = paint(kind, hex);
  return (sx, sy, sz) => fn(Math.floor(sx / qx) * qx, Math.floor(sy / qy) * qy, Math.floor(sz / qz) * qz);
}

function createPaintLookup(isLod0) {
  if (!isLod0) return null;
  // Balanced coarse-block coursed masonry & quantized surface craft: rich tonal depth & <= 325k LOD0 verts
  return new Map([
    [PALETTE.foundation, makeBroadAshlar(PALETTE.foundation, 20, 38)],
    [PALETTE.stone, makeBroadAshlar(PALETTE.stone, 18, 36)],
    [PALETTE.stoneAlt, makeBroadAshlar(PALETTE.stoneAlt, 18, 34)],
    [PALETTE.trim, makeQuantizedPaint('plaster', PALETTE.trim, 8, 8, 8)],
    [PALETTE.darkStone, makeBroadAshlar(PALETTE.darkStone, 18, 34)],
    [PALETTE.mossStone, makeQuantizedPaint('thatch', PALETTE.mossStone, 6, 6, 6)],
    [PALETTE.mossBright, makeQuantizedPaint('thatch', PALETTE.mossBright, 6, 6, 6)],
    [PALETTE.joint, makeBroadAshlar(PALETTE.joint, 16, 30)],
    [PALETTE.woodOak, makeQuantizedPaint('timber', PALETTE.woodOak, 8, 8, 8)],
    [PALETTE.woodDark, makeQuantizedPaint('endgrain', PALETTE.woodDark, 8, 8, 8)],
    [PALETTE.iron, makeQuantizedPaint('metal', PALETTE.iron, 8, 8, 8)],
    [PALETTE.copper, makeCourseTile(PALETTE.copper, 10, 22)],
    [PALETTE.copperLight, makeCourseTile(PALETTE.copperLight, 10, 22)],
    [PALETTE.gold, makeQuantizedPaint('metal', PALETTE.gold, 8, 8, 8)],
    [PALETTE.slate, makeCourseTile(PALETTE.slate, 10, 22)],
    [PALETTE.slateDark, makeCourseTile(PALETTE.slateDark, 10, 22)],
  ]);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  bedY: r4((CANAL_BED_Y - GRADE) * LAYOUT_UNIT_M),
  rimY: r4((QUAY_RIM_Y - GRADE) * LAYOUT_UNIT_M),
  reservedWaterLevelY: r4((WATER_LEVEL_Y - GRADE) * LAYOUT_UNIT_M),
  minZ: r4((8 - MID_Z) * LAYOUT_UNIT_M),
  maxZ: r4((152 - MID_Z) * LAYOUT_UNIT_M),
  westChannel: Object.freeze({
    centerX: r4((WEST_ARCH_CX - MID_X) * LAYOUT_UNIT_M),
    minX: r4((CANAL_MIN_X - MID_X) * LAYOUT_UNIT_M),
    maxX: r4((MID_X - PIER_HALF_W - MID_X) * LAYOUT_UNIT_M),
    archSpringY: r4((42 - GRADE) * LAYOUT_UNIT_M),
    archCrownY: r4((65 - GRADE) * LAYOUT_UNIT_M),
  }),
  eastChannel: Object.freeze({
    centerX: r4((EAST_ARCH_CX - MID_X) * LAYOUT_UNIT_M),
    minX: r4((MID_X + PIER_HALF_W - MID_X) * LAYOUT_UNIT_M),
    maxX: r4((CANAL_MAX_X - MID_X) * LAYOUT_UNIT_M),
    archSpringY: r4((42 - GRADE) * LAYOUT_UNIT_M),
    archCrownY: r4((65 - GRADE) * LAYOUT_UNIT_M),
  }),
  cutwaterPier: Object.freeze({
    centerX: 0,
    halfWidthMeters: r4(PIER_HALF_W * LAYOUT_UNIT_M),
    upstreamTipZ: r4((14 - MID_Z) * LAYOUT_UNIT_M),
    downstreamTipZ: r4((146 - MID_Z) * LAYOUT_UNIT_M),
  }),
  hasBakedWaterVoxels: false,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 17.5782,
  depthM: 11.3282,
  storeyHeightsM: Object.freeze([STORY1_H_M, STORY2_H_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'twin_arch_rivergate_facade', planeCoordM: 5.6641, normal: Object.freeze([0, 0, 1]), spanM: 17.5782, flushFace: false, cornerType: 'copper_spired_watchtower' }),
    Object.freeze({ side: 'rear', kind: 'twin_arch_upstream_facade', planeCoordM: -5.6641, normal: Object.freeze([0, 0, -1]), spanM: 17.5782, flushFace: false, cornerType: 'copper_spired_watchtower' }),
    Object.freeze({ side: 'left', kind: 'west_quay_loading_arcade', planeCoordM: -8.7891, normal: Object.freeze([-1, 0, 0]), spanM: 11.3282, flushFace: false, cornerType: 'buttressed_quay_flank' }),
    Object.freeze({ side: 'right', kind: 'east_quay_loading_arcade', planeCoordM: 8.7891, normal: Object.freeze([1, 0, 0]), spanM: 11.3282, flushFace: false, cornerType: 'buttressed_quay_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'rivergate_quay_customs_portal', at: Object.freeze([0, 0, 5.5063]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4(16 * LAYOUT_UNIT_M), clearHeightM: r4(32 * LAYOUT_UNIT_M), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_twin_arch_rivergate', minX: -8.7891, maxX: 8.7891, minZ: -5.6641, maxZ: 5.6641, baseY: MIN_Y, topY: 0, profile: 'recessed_twin_canal_rivergate_piers' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'canal_quay_cutwater_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([MIN_Y, 0.3125]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'rivergate_fortified_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.3125, r4((PLATE - GRADE) * LAYOUT_UNIT_M)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_front_customs_crest', kind: 'heraldic_crest', at: Object.freeze([0, 9.75, 4.2188]), normal: Object.freeze([0, 0, 1]), clearanceM: 9.75 }),
    Object.freeze({ id: 'fix_west_cargo_crane', kind: 'cargo_hoist', at: Object.freeze([-8.75, 8.2813, 0]), normal: Object.freeze([-1, 0, 0]), clearanceM: 6.0 }),
    Object.freeze({ id: 'fix_east_cargo_crane', kind: 'cargo_hoist', at: Object.freeze([8.75, 8.2813, 0]), normal: Object.freeze([1, 0, 0]), clearanceM: 6.0 }),
    Object.freeze({ id: 'fix_cutwater_beacon_south', kind: 'navigation_lantern', at: Object.freeze([0, 2.8125, 4.6875]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.8125 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_arch_rivergate',
  name: '双拱大运河水门',
  nameEn: 'Twin-Arch Grand Rivergate',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_canal_arch_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.3125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_canal_arch_channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: waterBasin.westChannel.centerX, y: 0.3125, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.9,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_canal_arch_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.3125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_canal_arch_channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: waterBasin.eastChannel.centerX, y: 0.3125, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.9,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'north_canal_inflow_west',
    kind: 'canal_sluice_inflow',
    targetContainerId: 'west_canal_arch_channel',
    positionMeters: Object.freeze([waterBasin.westChannel.centerX, waterBasin.reservedWaterLevelY, waterBasin.minZ]),
    flowDirection: Object.freeze([0, 0, 1]),
  }),
  Object.freeze({
    id: 'north_canal_inflow_east',
    kind: 'canal_sluice_inflow',
    targetContainerId: 'east_canal_arch_channel',
    positionMeters: Object.freeze([waterBasin.eastChannel.centerX, waterBasin.reservedWaterLevelY, waterBasin.minZ]),
    flowDirection: Object.freeze([0, 0, 1]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  fluidContainers,
  fluidSources,
  storyHeightsMeters: Object.freeze([STORY1_H_M, STORY2_H_M]),
  door: Object.freeze({
    x: r4((38 - MID_X) * LAYOUT_UNIT_M),
    y: 0,
    z: r4((D_WALL - MID_Z) * LAYOUT_UNIT_M),
    widthMeters: r4(16 * LAYOUT_UNIT_M),
    heightMeters: r4(32 * LAYOUT_UNIT_M),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_bank_inspection_quay',
      name: '西岸验货码头与值守室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        maxX: +((CANAL_MIN_X - 4 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        minZ: +((C + 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'east_bank_sluice_guardroom',
      name: '东岸水门值守与计税室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((CANAL_MAX_X + 4 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        maxX: +((B - 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        minZ: +((C + 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_winch_dispatch_hall',
      name: '二层跨河水闸绞盘与漕运调度大厅',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * LAYOUT_UNIT_M).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        maxX: +((B - 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        minZ: +((C + 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  h.object3D.bounds = h.bounds;
  return h;
}

function measureTileBounds(g) {
  let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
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
  return { empty: maxX < minX, minX, maxX, minY, maxY, minZ, maxZ };
}

function makeTiledScaledGrid(isLod0) {
  const SW = Math.round(W * SCALE); // 300
  const SH = Math.round(H * SCALE); // 275
  const SD = Math.round(D * SCALE); // 200
  const SX = 150;
  const SY = 138;
  const mkTileGrid = (tw, th, td) => new VoxelCraftGrid(tw, th, td, { voxelSizeMeters: VS, materialKeys: [MAT_ASHLAR] });
  const tiles = [
    { ox: 0, oy: 0, w: SX, h: SY, g: mkTileGrid(SX, SY, SD) },
    { ox: SX, oy: 0, w: SW - SX, h: SY, g: mkTileGrid(SW - SX, SY, SD) },
    { ox: 0, oy: SY, w: SX, h: SH - SY, g: mkTileGrid(SX, SH - SY, SD) },
    { ox: SX, oy: SY, w: SW - SX, h: SH - SY, g: mkTileGrid(SW - SX, SH - SY, SD) },
  ];
  const paintMap = createPaintLookup(isLod0);
  const resolveShader = (col) => {
    if (typeof col === 'function') return col;
    if (paintMap && paintMap.has(col)) return paintMap.get(col);
    return col;
  };
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat;
    if (typeof col === 'number' && COLOR_TO_MAT.has(col)) return COLOR_TO_MAT.get(col);
    return MAT_ASHLAR;
  };
  const mapSpan = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const s0 = Math.max(0, Math.floor(lo * SCALE));
    const s1 = Math.min(lim - 1, Math.floor((hi + 1) * SCALE) - 1);
    return [s0, s1];
  };
  const fillScaledBox = (sx0, sy0, sz0, sx1, sy1, sz1, col, mat) => {
    if (sx0 > sx1 || sy0 > sy1 || sz0 > sz1) return;
    if (col === 0) return clearScaledBox(sx0, sy0, sz0, sx1, sy1, sz1);
    const shader = resolveShader(col);
    const isFn = typeof shader === 'function';
    const finalMat = resolveMat(col, mat);
    for (let ti = 0; ti < tiles.length; ti += 1) {
      const t = tiles[ti];
      const x0 = Math.max(sx0, t.ox);
      const x1 = Math.min(sx1, t.ox + t.w - 1);
      if (x0 > x1) continue;
      const y0 = Math.max(sy0, t.oy);
      const y1 = Math.min(sy1, t.oy + t.h - 1);
      if (y0 > y1) continue;
      const tg = t.g;
      for (let sy = y0; sy <= y1; sy += 1) {
        const ly = sy - t.oy;
        for (let sz = sz0; sz <= sz1; sz += 1) {
          for (let sx = x0; sx <= x1; sx += 1) {
            const c = isFn ? shader(sx, sy, sz) : shader;
            tg.set(sx - t.ox, ly, sz, c, finalMat);
          }
        }
      }
    }
  };
  const clearScaledBox = (sx0, sy0, sz0, sx1, sy1, sz1) => {
    if (sx0 > sx1 || sy0 > sy1 || sz0 > sz1) return;
    for (let ti = 0; ti < tiles.length; ti += 1) {
      const t = tiles[ti];
      const x0 = Math.max(sx0, t.ox);
      const x1 = Math.min(sx1, t.ox + t.w - 1);
      if (x0 > x1) continue;
      const y0 = Math.max(sy0, t.oy);
      const y1 = Math.min(sy1, t.oy + t.h - 1);
      if (y0 > y1) continue;
      t.g.clearBox(x0 - t.ox, y0 - t.oy, sz0, x1 - t.ox, y1 - t.oy, sz1);
    }
  };
  return {
    dimX: W,
    dimY: H,
    dimZ: D,
    voxelSizeMeters: VS,
    tiles,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const [sx0, sx1] = mapSpan(x0, x1, SW);
      const [sy0, sy1] = mapSpan(y0, y1, SH);
      const [sz0, sz1] = mapSpan(z0, z1, SD);
      fillScaledBox(sx0, sy0, sz0, sx1, sy1, sz1, col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [sx0, sx1] = mapSpan(x0, x1, SW);
      const [sy0, sy1] = mapSpan(y0, y1, SH);
      const [sz0, sz1] = mapSpan(z0, z1, SD);
      clearScaledBox(sx0, sy0, sz0, sx1, sy1, sz1);
    },
    set(x, y, z, col, mat) {
      const [sx0, sx1] = mapSpan(x, x, SW);
      const [sy0, sy1] = mapSpan(y, y, SH);
      const [sz0, sz1] = mapSpan(z, z, SD);
      fillScaledBox(sx0, sy0, sz0, sx1, sy1, sz1, col, mat);
    },
    clear(x, y, z) {
      const [sx0, sx1] = mapSpan(x, x, SW);
      const [sy0, sy1] = mapSpan(y, y, SH);
      const [sz0, sz1] = mapSpan(z, z, SD);
      clearScaledBox(sx0, sy0, sz0, sx1, sy1, sz1);
    },
    measureGlobalBounds() {
      let minX = SW, maxX = -1, minY = SH, maxY = -1, minZ = SD, maxZ = -1;
      const tileBounds = [];
      for (const t of tiles) {
        const tb = measureTileBounds(t.g);
        tileBounds.push(tb);
        if (!tb.empty) {
          if (t.ox + tb.minX < minX) minX = t.ox + tb.minX;
          if (t.ox + tb.maxX > maxX) maxX = t.ox + tb.maxX;
          if (t.oy + tb.minY < minY) minY = t.oy + tb.minY;
          if (t.oy + tb.maxY > maxY) maxY = t.oy + tb.maxY;
          if (tb.minZ < minZ) minZ = tb.minZ;
          if (tb.maxZ > maxZ) maxZ = tb.maxZ;
        }
      }
      return {
        tileBounds,
        minX, maxX, minY, maxY, minZ, maxZ,
        cx: maxX >= minX ? (minX + maxX + 1) * 0.5 : SW * 0.5,
        cz: maxZ >= minZ ? (minZ + maxZ + 1) * 0.5 : SD * 0.5,
      };
    },
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    const mk = key ?? (typeof col === 'number' && COLOR_TO_MAT.has(col) ? COLOR_TO_MAT.get(col) : defaultMat);
    return raw(u0, v0, d0, u1, v1, d1, col, mk);
  };
}

// Recessed arched window: rectangular glassPane strictly BELOW springY at d = -3.0 behind d = -1 mullions (0 occluded!)
function buildRecessedArchedWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const totalH = straightH + archR;

  for (let dy = 0; dy <= totalH; dy += 1) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0 - 2, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone, MAT_STONE);
  stamp(centerU + halfW - 1, y0 - 2, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone, MAT_STONE);
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim, MAT_ASHLAR);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim, MAT_ASHLAR);

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  // Exterior dark oak mullions strictly at d = -1 (leaving d = -3.0 open air for glass!)
  const midY = y0 + Math.floor(straightH * 0.55);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark, MAT_TIMBER);

  // Subtle warm interior header glow at d = -5
  stamp(centerU - 1, y0 + straightH + 1, -5, centerU + 1, y0 + straightH + 2, -5, PALETTE.lamp, MAT_LAMP);

  if (paneRecords) {
    // Strictly below straightH so zero arch masonry clips rectangular pane!
    const paneY0 = y0 + 1;
    const paneY1 = y0 + straightH - 1;
    const paneY = (paneY0 + paneY1 + 1) * 0.5;
    const paneP = plane - outDir * 3.0 + 0.5;
    paneRecords.push({
      x: isSide ? paneP : centerU + 0.5,
      y: paneY,
      z: isSide ? centerU + 0.5 : paneP,
      w: r4(Math.max(4, (halfW * 2 - 2)) * LAYOUT_UNIT_M),
      h: r4(Math.max(4, (paneY1 - paneY0)) * LAYOUT_UNIT_M),
      yaw: isSide ? r4(outDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) : (outDir > 0 ? 0 : r4(Math.PI)),
      tint: tint || 0xa9cfe0,
    });
  }
}

// Anchored rivergate pier banner: iron rod FIRST, brass collars LAST at t = -0.4, 0, +0.4
function mountRivergateBanner(g, zFace, dir, cx, rodY, banW, banH, tint, bannerRecords) {
  const halfU = Math.ceil(banW * 0.5) + 1;
  const bz = zFace + dir * 4;
  // Iron bracket + crossbar FIRST
  g.box(cx - 1, rodY - 1, zFace, cx + 1, rodY + 1, bz, PALETTE.iron, MAT_IRON);
  g.box(cx - halfU, rodY, zFace + dir * 3, cx + halfU, rodY + 1, bz, PALETTE.iron, MAT_IRON);
  // Contrasting brass collars LAST at exact pin coordinates t = -0.4, 0, +0.4
  for (const t of [-0.4, 0, 0.4]) {
    const ux = Math.round(cx + t * banW);
    g.box(ux, rodY - 1, bz, ux, rodY + 2, bz, PALETTE.gold, MAT_BRASS);
  }
  bannerRecords.push({
    x: cx + 0.5,
    y: rodY + 0.5 - banH * 0.5,
    z: bz + 0.5,
    w: r4(banW * LAYOUT_UNIT_M),
    h: r4(banH * LAYOUT_UNIT_M),
    yaw: dir > 0 ? 0 : r4(Math.PI),
    tint,
  });
}

function buildSluicePortcullis(g, cx, zPlane) {
  const yBot = 40;
  const yTop = 64;
  for (const hy of [40, 48, 56, 62]) {
    g.box(cx - 21, hy, zPlane, cx + 21, hy, zPlane + 1, PALETTE.iron, MAT_IRON);
  }
  for (let dx = -18; dx <= 18; dx += 6) {
    g.box(cx + dx, yBot - 3, zPlane, cx + dx, yTop, zPlane, PALETTE.iron, MAT_IRON);
    g.box(cx + dx, yBot, zPlane + 1, cx + dx, yTop, zPlane + 1, PALETTE.iron, MAT_IRON);
  }
  for (const sx of [-12, 12]) {
    g.box(cx + sx, yTop, zPlane, cx + sx, FLOOR2_Y + 2, zPlane, PALETTE.iron, MAT_FORGED);
  }
}

function buildCargoCrane(g, xWall, outDir, zCenter, yBase) {
  const reach = 12;
  for (let i = 0; i <= reach; i += 1) {
    const gx = xWall + outDir * i;
    g.box(gx, yBase, zCenter - 1, gx, yBase + 2, zCenter + 1, PALETTE.woodOak, MAT_TIMBER);
  }
  for (let i = 0; i <= 9; i += 1) {
    const gx = xWall + outDir * i;
    const gy = yBase - 10 + i;
    g.box(gx, gy, zCenter - 1, gx, gy + 1, zCenter + 1, PALETTE.woodDark, MAT_TIMBER);
  }
  g.box(
    Math.min(xWall, xWall + outDir * 2),
    yBase - 13,
    zCenter - 2,
    Math.max(xWall, xWall + outDir * 2),
    yBase - 9,
    zCenter + 2,
    PALETTE.trim,
    MAT_ASHLAR,
  );
  const tipX = xWall + outDir * (reach - 1);
  g.box(tipX - 1, yBase - 2, zCenter - 1, tipX + 1, yBase, zCenter + 1, PALETTE.iron, MAT_IRON);
  g.box(tipX, yBase - 26, zCenter, tipX + outDir, yBase - 2, zCenter + 1, PALETTE.iron, MAT_FORGED);
  g.box(tipX - 1, yBase - 28, zCenter - 1, tipX + 1, yBase - 26, zCenter + 1, PALETTE.gold, MAT_BRASS);
}

function buildCornerTower(g, x0, x1, z0, z1, paneRecords, bannerRecords, sideTag) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const towerTopY = 164;

  // Solid grounded tower plinth down to gy = 0
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, FLOOR1_Y, z1 + 2, PALETTE.foundation, MAT_STONE);

  // Tower shaft walls aligned flush with A / B on outer side
  for (let gy = FLOOR1_Y + 1; gy <= towerTopY; gy += 1) {
    const isBand = gy === FLOOR2_Y - 1 || gy === FLOOR2_Y || gy === PLATE - 1 || gy === PLATE || gy === towerTopY - 2;
    const col = isBand ? PALETTE.trim : (gy % 16 === 0 ? PALETTE.stoneAlt : PALETTE.stone);
    g.box(x0, gy, z0, x1, gy, z0 + 3, col, MAT_ASHLAR);
    g.box(x0, gy, z1 - 3, x1, gy, z1, col, MAT_ASHLAR);
    g.box(x0, gy, z0, x0 + 3, gy, z1, col, MAT_ASHLAR);
    g.box(x1 - 3, gy, z0, x1, gy, z1, col, MAT_ASHLAR);
    if (isBand) {
      g.box(x0 - 1, gy, z0 - 1, x1 + 1, gy, z0, PALETTE.trim, MAT_ASHLAR);
      g.box(x0 - 1, gy, z1, x1 + 1, gy, z1 + 1, PALETTE.trim, MAT_ASHLAR);
      g.box(x0 - 1, gy, z0 - 1, x0, gy, z1 + 1, PALETTE.trim, MAT_ASHLAR);
      g.box(x1, gy, z0 - 1, x1 + 1, gy, z1 + 1, PALETTE.trim, MAT_ASHLAR);
    }
  }

  // Alternating corner quoins
  for (let gy = FLOOR1_Y + 10; gy <= towerTopY - 4; gy += 8) {
    const qCol = gy % 16 === 0 ? PALETTE.trim : PALETTE.darkStone;
    const qMat = gy % 16 === 0 ? MAT_ASHLAR : MAT_STONE;
    g.box(x0 - 1, gy, z0, x0 + 1, gy + 3, z0 + 1, qCol, qMat);
    g.box(x1 - 1, gy, z0, x1 + 1, gy + 3, z0 + 1, qCol, qMat);
    g.box(x0 - 1, gy, z1 - 1, x0 + 1, gy + 3, z1, qCol, qMat);
    g.box(x1 - 1, gy, z1 - 1, x1 + 1, gy + 3, z1, qCol, qMat);
  }

  // Corbelled machicolation parapet at tower top
  for (let gx = x0 - 2; gx <= x1 + 2; gx += 4) {
    g.box(gx, towerTopY - 4, z0 - 2, gx + 1, towerTopY, z0 - 1, PALETTE.trim, MAT_ASHLAR);
    g.box(gx, towerTopY - 4, z1 + 1, gx + 1, towerTopY, z1 + 2, PALETTE.trim, MAT_ASHLAR);
  }
  for (let gz = z0 - 2; gz <= z1 + 2; gz += 4) {
    g.box(x0 - 2, towerTopY - 4, gz, x0 - 1, towerTopY, gz + 1, PALETTE.trim, MAT_ASHLAR);
    g.box(x1 + 1, towerTopY - 4, gz, x1 + 2, towerTopY, gz + 1, PALETTE.trim, MAT_ASHLAR);
  }
  g.box(x0 - 2, towerTopY + 1, z0 - 2, x1 + 2, towerTopY + 3, z1 + 2, PALETTE.trim, MAT_ASHLAR);
  g.clearBox(x0 + 4, PLATE + 2, z0 + 4, x1 - 4, towerTopY - 1, z1 - 4);
  g.box(x0 + 3, PLATE, z0 + 3, x1 - 3, PLATE + 2, z1 - 3, PALETTE.woodOak, MAT_TIMBER);

  // Steep verdigris copper pyramidal spire roof (`tile` + `brass` horizontal collars & corner ribs)
  const roofBaseY = towerTopY + 4;
  const roofH = 40;
  const halfSpanX = Math.floor((x1 - x0) * 0.5) + 2;
  const halfSpanZ = Math.floor((z1 - z0) * 0.5) + 2;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const rx = Math.max(1, Math.round(halfSpanX * (1 - t * 0.92)));
    const rz = Math.max(1, Math.round(halfSpanZ * (1 - t * 0.92)));
    const gy = roofBaseY + dy;
    const isBand = dy % 10 === 0;
    const col = isBand ? PALETTE.gold : (dy % 4 === 0 ? PALETTE.copperLight : PALETTE.copper);
    const mat = isBand ? MAT_BRASS : MAT_TILE;
    g.box(cx - rx, gy, cz - rz, cx + rx, gy, cz + rz, col, mat);
    if (rx > 3 && rz > 3) {
      g.clearBox(cx - rx + 2, gy, cz - rz + 2, cx + rx - 2, gy, cz + rz - 2);
      // Gilt hip ribs at spire corners
      for (const sx of [-rx, rx]) {
        for (const sz of [-rz, rz]) {
          g.set(cx + sx, gy, cz + sz, PALETTE.gold, MAT_BRASS);
        }
      }
    }
  }
  // Gilded bronze finial & navigation vane
  g.box(cx - 1, roofBaseY + roofH, cz - 1, cx + 1, roofBaseY + roofH + 10, cz + 1, PALETTE.gold, MAT_BRASS);
  g.box(cx - 3, roofBaseY + roofH + 5, cz, cx + 3, roofBaseY + roofH + 6, cz, PALETTE.gold, MAT_BRASS);
  g.box(cx, roofBaseY + roofH + 5, cz - 3, cx, roofBaseY + roofH + 6, cz + 3, PALETTE.gold, MAT_BRASS);

  // Tower upper lookout windows on front, rear, and outer side
  buildRecessedArchedWindow(g, { face: 'front', plane: z1, centerU: cx, y0: 136, halfW: 5, straightH: 10, archR: 5, paneRecords, tint: 0xb6d8ea });
  buildRecessedArchedWindow(g, { face: 'rear', plane: z0, centerU: cx, y0: 136, halfW: 5, straightH: 10, archR: 5, paneRecords, tint: 0xb6d8ea });
  const outerSideX = sideTag === 'west' ? x0 : x1;
  const sideOutDir = sideTag === 'west' ? -1 : 1;
  buildRecessedArchedWindow(g, { face: sideTag === 'west' ? 'left' : 'right', plane: outerSideX, centerU: cz, y0: 136, halfW: 5, straightH: 10, archR: 5, paneRecords, tint: 0xb6d8ea });

  // Side-elevation 3F architectural relief: dressed limestone corner quoins & flanking blind-arch niches
  for (let yq = PLATE + 4; yq <= towerTopY - 8; yq += 8) {
    g.box(outerSideX, yq, z0, outerSideX + sideOutDir, yq + 4, z0 + 5, PALETTE.trim, MAT_ASHLAR);
    g.box(outerSideX, yq, z1 - 5, outerSideX + sideOutDir, yq + 4, z1, PALETTE.trim, MAT_ASHLAR);
  }
  for (const nz of [cz - 24, cz + 24]) {
    if (nz - 8 > z0 + 5 && nz + 8 < z1 - 5) {
      g.box(outerSideX, 134, nz - 8, outerSideX + sideOutDir, 136, nz + 8, PALETTE.trim, MAT_ASHLAR);
      g.box(outerSideX, 148, nz - 8, outerSideX + sideOutDir, 150, nz + 8, PALETTE.trim, MAT_ASHLAR);
      g.box(outerSideX, 136, nz - 7, outerSideX, 148, nz + 7, PALETTE.darkStone, MAT_STONE);
      g.box(outerSideX, 136, nz - 1, outerSideX + sideOutDir, 148, nz + 1, PALETTE.stoneAlt, MAT_ASHLAR);
    }
  }

  // 2nd-story tower windows on front & rear
  buildRecessedArchedWindow(g, { face: 'front', plane: z1, centerU: cx, y0: 84, halfW: 5, straightH: 16, archR: 5, paneRecords, tint: 0xa9cfe0 });
  buildRecessedArchedWindow(g, { face: 'rear', plane: z0, centerU: cx, y0: 84, halfW: 5, straightH: 16, archR: 5, paneRecords, tint: 0xa9cfe0 });

  // Warm navigation beacon lantern brackets & anchored guild banners (between 2F window and lookout window)
  for (const [zFace, dir] of [[z1, 1], [z0, -1]]) {
    const lz = zFace + dir * 3;
    g.box(cx - 1, 70, zFace, cx + 1, 71, lz, PALETTE.iron, MAT_IRON);
    g.box(cx - 1, 66, lz - 1, cx + 1, 69, lz + 1, PALETTE.lamp, MAT_LAMP);
    g.box(cx - 2, 70, lz - 1, cx + 2, 71, lz + 1, PALETTE.gold, MAT_BRASS);
    g.box(cx - 1, 65, lz - 1, cx + 1, 65, lz + 1, PALETTE.iron, MAT_IRON);

    mountRivergateBanner(g, zFace, dir, cx, 125, 8, 18, sideTag === 'west' ? 0x1e4d7b : 0x8f2828, bannerRecords);
  }
}

function buildSwitchbackStaircase(g, opts) {
  const { f1x0, f1x1, f2x0, f2x1, wellX0, wellX1, isLod1 } = opts;
  const startZ = 108;
  const midZ0 = 34;
  const midZ1 = 48;
  const midY = FLOOR1_Y + 30; // 44

  g.clearBox(wellX0, FLOOR2_Y - 2, midZ0, wellX1, PLATE - 3, startZ);

  for (let s = 0; s < 15; s += 1) {
    const tz1 = startZ - s * 4;
    const tz0 = tz1 - 3;
    const sy = FLOOR1_Y + 2 + s * 2;
    g.box(f1x0, FLOOR1_Y + 1, tz0, f1x1, sy - 1, tz1, PALETTE.stoneAlt, MAT_ASHLAR);
    g.box(f1x0, sy, tz0, f1x1, sy, tz1, PALETTE.trim, MAT_ASHLAR);
    g.clearBox(f1x0, sy + 1, tz0, f1x1, PLATE - 3, tz1);
  }

  g.box(wellX0, midY - 2, midZ0, wellX1, midY, midZ1, PALETTE.trim, MAT_ASHLAR);
  g.box(wellX0, FLOOR1_Y + 1, midZ0, wellX0 + 1, midY - 3, midZ0 + 1, PALETTE.darkStone, MAT_STONE);
  g.box(wellX1 - 1, FLOOR1_Y + 1, midZ0, wellX1, midY - 3, midZ0 + 1, PALETTE.darkStone, MAT_STONE);
  g.clearBox(wellX0, midY + 1, midZ0, wellX1, PLATE - 3, midZ1);

  for (let s = 0; s < 15; s += 1) {
    const tz0 = 49 + s * 4;
    const tz1 = tz0 + 3;
    const sy = midY + 2 + s * 2;
    g.box(f2x0, sy - 2, tz0, f2x1, sy - 1, tz1, PALETTE.stoneAlt, MAT_ASHLAR);
    g.box(f2x0, sy, tz0, f2x1, sy, tz1, PALETTE.trim, MAT_ASHLAR);
    g.clearBox(f2x0, sy + 1, tz0, f2x1, PLATE - 3, tz1);
  }

  g.clearBox(wellX0, FLOOR1_Y + 1, startZ + 1, wellX1, FLOOR2_Y - 2, D_WALL - 6);
  g.clearBox(wellX0, FLOOR2_Y + 1, startZ + 1, wellX1, PLATE - 3, D_WALL - 6);

  const railH = FLOOR2_Y + 10;
  const postStep = isLod1 ? 14 : 8;
  g.box(wellX0 - 1, FLOOR2_Y + 1, midZ0 - 1, wellX1 + 1, FLOOR2_Y + 2, midZ0 - 1, PALETTE.woodDark, MAT_TIMBER);
  g.box(wellX0 - 1, railH - 1, midZ0 - 1, wellX1 + 1, railH, midZ0 - 1, PALETTE.woodDark, MAT_TIMBER);
  for (let px = wellX0 - 1; px <= wellX1 + 1; px += postStep) {
    g.box(px, FLOOR2_Y + 1, midZ0 - 1, px + 1, railH, midZ0 - 1, PALETTE.woodOak, MAT_TIMBER);
  }
  for (const rx of [wellX0 - 1, wellX1 + 1]) {
    g.box(rx, FLOOR2_Y + 1, midZ0 - 1, rx, FLOOR2_Y + 2, startZ + 1, PALETTE.woodDark, MAT_TIMBER);
    g.box(rx, railH - 1, midZ0 - 1, rx, railH, startZ + 1, PALETTE.woodDark, MAT_TIMBER);
    for (let pz = midZ0 - 1; pz <= startZ + 1; pz += postStep) {
      g.box(rx, FLOOR2_Y + 1, pz, rx, railH, pz + 1, PALETTE.woodOak, MAT_TIMBER);
    }
  }
  g.box(f1x0, FLOOR2_Y + 1, startZ + 1, f1x1, FLOOR2_Y + 2, startZ + 1, PALETTE.woodDark, MAT_TIMBER);
  g.box(f1x0, railH - 1, startZ + 1, f1x1, railH, startZ + 1, PALETTE.woodDark, MAT_TIMBER);
  g.box(f1x0, FLOOR2_Y + 1, startZ + 1, f1x0 + 1, railH, startZ + 1, PALETTE.woodOak, MAT_TIMBER);
  g.box(f1x1 - 1, FLOOR2_Y + 1, startZ + 1, f1x1, railH, startZ + 1, PALETTE.woodOak, MAT_TIMBER);
}

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const isStringId = typeof idOrCtx === 'string';
  const resolvedId = isStringId ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = (isStringId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = makeTiledScaledGrid(!isLod1);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Solid Grounded Foundation & Recessed Dry Canal Waterway Cavity (gy = 0..14, 0 water voxels!)
  g.box(12, 0, 8, 228, CANAL_BED_Y, 152, PALETTE.foundation, MAT_STONE);

  // West & East Bank Solid Quay Foundations (grounded to gy = 0)
  g.box(12, 0, 14, CANAL_MIN_X, FLOOR1_Y, 146, PALETTE.foundation, MAT_STONE);
  g.box(CANAL_MAX_X, 0, 14, 228, FLOOR1_Y, 146, PALETTE.foundation, MAT_STONE);

  // Quay coping rim & cast-iron mooring bollards along both canal banks
  g.box(CANAL_MIN_X - 3, FLOOR1_Y + 1, 14, CANAL_MIN_X, QUAY_RIM_Y, 146, PALETTE.trim, MAT_ASHLAR);
  g.box(CANAL_MAX_X, FLOOR1_Y + 1, 14, CANAL_MAX_X + 3, QUAY_RIM_Y, 146, PALETTE.trim, MAT_ASHLAR);
  for (const bz of [20, 44, 116, 140]) {
    g.box(CANAL_MIN_X - 2, QUAY_RIM_Y + 1, bz - 1, CANAL_MIN_X, QUAY_RIM_Y + 4, bz + 1, PALETTE.iron, MAT_IRON);
    g.box(CANAL_MAX_X, QUAY_RIM_Y + 1, bz - 1, CANAL_MAX_X + 2, QUAY_RIM_Y + 4, bz + 1, PALETTE.iron, MAT_IRON);
  }

  // Undulating waterline moss band along recessed canal walls (`foliage`, zero baked water voxels)
  for (let z = 14; z <= 146; z += 3) {
    const wave = Math.round(Math.sin(z * 0.14) * 2);
    g.box(CANAL_MIN_X, CANAL_BED_Y + 1, z, CANAL_MIN_X, WATER_LEVEL_Y + wave, Math.min(146, z + 2), z % 6 === 0 ? PALETTE.mossBright : PALETTE.mossStone, MAT_FOLIAGE);
    g.box(CANAL_MAX_X, CANAL_BED_Y + 1, z, CANAL_MAX_X, WATER_LEVEL_Y - wave, Math.min(146, z + 2), z % 6 === 0 ? PALETTE.mossStone : PALETTE.mossBright, MAT_FOLIAGE);
  }

  // Exterior bankside stone steps on front & rear quays (grounded to gy = 0)
  for (let s = 0; s < 4; s += 1) {
    const stepY = FLOOR1_Y - 3 + s;
    g.box(22, 0, 132 + (3 - s) * 3, 56, stepY, 134 + (3 - s) * 3, PALETTE.trim, MAT_ASHLAR);
    g.box(184, 0, 132 + (3 - s) * 3, 218, stepY, 134 + (3 - s) * 3, PALETTE.trim, MAT_ASHLAR);
    g.box(22, 0, 26 - (3 - s) * 3, 56, stepY, 28 - (3 - s) * 3, PALETTE.trim, MAT_ASHLAR);
    g.box(184, 0, 26 - (3 - s) * 3, 218, stepY, 28 - (3 - s) * 3, PALETTE.trim, MAT_ASHLAR);
  }

  // 2. Central Pointed Cutwater Pier (solid grounded to gy = 0)
  g.box(MID_X - PIER_HALF_W, 0, C, MID_X + PIER_HALF_W, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(MID_X - PIER_HALF_W - 1, 0, C - 1, MID_X + PIER_HALF_W + 1, WATER_LEVEL_Y + 2, D_WALL + 1, PALETTE.mossStone, MAT_FOLIAGE);
  for (let dz = 1; dz <= 14; dz += 1) {
    const halfW = Math.max(0, Math.floor((1 - dz / 15) * (PIER_HALF_W + 1)));
    const capY = Math.max(QUAY_RIM_Y + 4, 46 - dz);
    const col = dz % 4 === 0 ? PALETTE.trim : PALETTE.darkStone;
    const mat = dz % 4 === 0 ? MAT_ASHLAR : MAT_STONE;
    g.box(MID_X - halfW, 0, C - dz, MID_X + halfW, capY, C - dz, col, mat);
    g.box(MID_X - halfW, 0, D_WALL + dz, MID_X + halfW, capY, D_WALL + dz, col, mat);
    if (halfW > 0) {
      g.box(MID_X - halfW, capY + 1, C - dz, MID_X + halfW, capY + 2, C - dz, PALETTE.trim, MAT_ASHLAR);
      g.box(MID_X - halfW, capY + 1, D_WALL + dz, MID_X + halfW, capY + 2, D_WALL + dz, PALETTE.trim, MAT_ASHLAR);
    }
  }
  for (const [zTip, dir] of [[D_WALL + 8, 1], [C - 8, -1]]) {
    for (let gy = 8; gy <= 30; gy += 4) {
      g.box(MID_X, gy, zTip + dir * 2, MID_X, gy, zTip + dir * 2, PALETTE.gold, MAT_BRASS);
    }
    g.box(MID_X - 1, 42, zTip - 1, MID_X + 1, 47, zTip + 1, PALETTE.iron, MAT_IRON);
    g.box(MID_X - 1, 48, zTip - 1, MID_X + 1, 51, zTip + 1, PALETTE.lamp, MAT_LAMP);
    g.box(MID_X - 2, 52, zTip - 2, MID_X + 2, 53, zTip + 2, PALETTE.gold, MAT_BRASS);
  }

  // 3. Main Gatehouse Shell (Story 1 & Story 2)
  g.box(A, FLOOR1_Y, C, B, FLOOR2_Y, C + 5, PALETTE.stone, MAT_ASHLAR);
  g.box(A, FLOOR1_Y, D_WALL - 5, B, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(A, FLOOR1_Y, C, A + 5, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(B - 5, FLOOR1_Y, C, B, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(CANAL_MIN_X - 4, FLOOR1_Y, C, CANAL_MIN_X, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(CANAL_MAX_X, FLOOR1_Y, C, CANAL_MAX_X + 4, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);

  // Solid vault spandrel bridge slab across the canal, then carve twin barrel vaults
  g.box(CANAL_MIN_X, 42, C, CANAL_MAX_X, FLOOR2_Y, D_WALL, PALETTE.stone, MAT_ASHLAR);

  for (const archCx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    for (let dx = -ARCH_CLEAR_R; dx <= ARCH_CLEAR_R; dx += 1) {
      const gx = archCx + dx;
      const archTopY = 42 + Math.floor(Math.sqrt(Math.max(0, ARCH_CLEAR_R * ARCH_CLEAR_R - dx * dx)));
      g.clearBox(gx, CANAL_BED_Y + 1, C - 2, gx, archTopY, D_WALL + 2);
    }
    archRing(frontStamp, { center: archCx, spring: 42, radius: ARCH_CLEAR_R, thickness: 4, depth: 3, stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold });
    archRing(rearStamp, { center: archCx, spring: 42, radius: ARCH_CLEAR_R, thickness: 4, depth: 3, stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold });
    buildSluicePortcullis(g, archCx, D_WALL - 3);
    buildSluicePortcullis(g, archCx, C + 2);
  }

  // Carve Story 1 West & East Bank Guardroom Interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, CANAL_MIN_X - 5, FLOOR2_Y - 1, D_WALL - 5);
  g.clearBox(CANAL_MAX_X + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, CANAL_MIN_X - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim, MAT_ASHLAR);
  g.box(CANAL_MAX_X + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim, MAT_ASHLAR);

  // 4. Story 2 Full-Span Cross-River Gallery & Winch Hall (gy = 74..128)
  g.box(A + 2, FLOOR2_Y - 1, C + 2, B - 2, FLOOR2_Y, D_WALL - 2, PALETTE.woodOak, MAT_TIMBER);
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 4, PALETTE.stone, MAT_ASHLAR);
  g.box(A, FLOOR2_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(A, FLOOR2_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.box(B - 4, FLOOR2_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone, MAT_ASHLAR);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // 5. Twin Grounded Copper-Roofed Corner Watchtowers (aligned flush to A=20 and B=220)
  buildCornerTower(g, A, 56, 24, 136, paneRecords, bannerRecords, 'west');
  buildCornerTower(g, 184, B, 24, 136, paneRecords, bannerRecords, 'east');

  // Re-establish continuous projecting belt courses & dentil cornices on ALL 4 facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, C - 4, A + 1, FLOOR2_Y + 1, D_WALL + 4, PALETTE.trim, MAT_ASHLAR);
  g.box(B - 1, FLOOR2_Y - 2, C - 4, B + 2, FLOOR2_Y + 1, D_WALL + 4, PALETTE.trim, MAT_ASHLAR);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 3, PLATE - 2, C - 4, A + 2, PLATE + 2, D_WALL + 4, PALETTE.trim, MAT_ASHLAR);
  g.box(B - 2, PLATE - 2, C - 4, B + 3, PLATE + 2, D_WALL + 4, PALETTE.trim, MAT_ASHLAR);

  for (let gx = A; gx <= B; gx += 6) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, PALETTE.darkStone, MAT_STONE);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, PALETTE.darkStone, MAT_STONE);
  }
  for (let gz = C - 2; gz <= D_WALL + 2; gz += 5) {
    g.box(A - 3, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.darkStone, MAT_STONE);
    g.box(B + 1, PLATE - 5, gz, B + 3, PLATE - 2, gz + 2, PALETTE.darkStone, MAT_STONE);
    g.box(A - 2, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone, MAT_STONE);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 2, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone, MAT_STONE);
  }

  // 6. Architectural Relief: Stepped Piers & Buttresses on All 4 Facades (full front & rear parity!)
  for (const px of [58, 76, 102, 120, 138, 164, 182]) {
    const isFull = px === 58 || px === 120 || px === 182;
    steppedPier(frontStamp, { center: px, base: isFull ? FLOOR1_Y : FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: isFull ? FLOOR1_Y : FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }

  for (const bz of [32, 64, 96, 128]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }

  for (const rx of [67, 89, 111, 129, 151, 173]) {
    frontStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, PALETTE.trim, MAT_ASHLAR);
    frontStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, PALETTE.darkStone, MAT_STONE);
    rearStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, PALETTE.trim, MAT_ASHLAR);
    rearStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, PALETTE.darkStone, MAT_STONE);
  }
  for (const rz of [48, 80, 112]) {
    leftStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, PALETTE.trim, MAT_ASHLAR);
    leftStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, PALETTE.darkStone, MAT_STONE);
    rightStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, PALETTE.trim, MAT_ASHLAR);
    rightStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, PALETTE.darkStone, MAT_STONE);
  }

  // 7. Story 1 Left & Right Bankside Loading Arcades (3 arched bays per side) + Front/Rear Quay Doors
  for (const [xPlane, outDir, stamp] of [[A, -1, leftStamp], [B, 1, rightStamp]]) {
    for (const zCenter of [48, 80, 112]) {
      for (let dz = -9; dz <= 9; dz += 1) {
        const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dz * dz)));
        g.clearBox(xPlane - outDir * 6, FLOOR1_Y + 1, zCenter + dz, xPlane + outDir * 2, FLOOR1_Y + archH, zCenter + dz);
      }
      archRing(stamp, { center: zCenter, spring: FLOOR1_Y + 26, radius: 9, thickness: 3, depth: 2, stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold });
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter - 9, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter - 8, PALETTE.woodDark, MAT_TIMBER);
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter + 8, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter + 9, PALETTE.woodDark, MAT_TIMBER);
    }
    for (const lz of [64, 96]) {
      const lx = xPlane + outDir * 4;
      g.box(Math.min(xPlane, lx), 62, lz, Math.max(xPlane, lx), 63, lz, PALETTE.iron, MAT_IRON);
      g.box(lx - 1, 58, lz - 1, lx + 1, 61, lz + 1, PALETTE.lamp, MAT_LAMP);
      g.box(lx - 1, 62, lz - 1, lx + 1, 63, lz + 1, PALETTE.gold, MAT_BRASS);
    }
    const doorCx = xPlane < MID_X ? 38 : 202;
    for (const [zPlane, zDir, zFace] of [[136, 1, 'front'], [24, -1, 'rear']]) {
      const zStamp = typedWallFrame(g, zFace, zPlane, MAT_ASHLAR);
      for (let dx = -7; dx <= 7; dx += 1) {
        const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 49 - dx * dx)));
        g.clearBox(doorCx + dx, FLOOR1_Y + 1, zPlane - zDir * 8, doorCx + dx, FLOOR1_Y + archH, zPlane + zDir * 2);
      }
      archRing(zStamp, { center: doorCx, spring: FLOOR1_Y + 24, radius: 7, thickness: 2, depth: 2, stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold });
    }
  }

  // 8. Story 2 Cross-River Gallery Arched Windows (Front & Rear: 12 panes; Left & Right: 6 panes)
  for (const wx of [67, 89, 111, 129, 151, 173]) {
    buildRecessedArchedWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 12, halfW: 5, straightH: 18, archR: 5, paneRecords, tint: 0xa7cde0 });
    buildRecessedArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 12, halfW: 5, straightH: 18, archR: 5, paneRecords, tint: 0xa7cde0 });
  }
  for (const wz of [48, 80, 112]) {
    buildRecessedArchedWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 12, halfW: 6, straightH: 18, archR: 6, paneRecords, tint: 0xa7cde0 });
    buildRecessedArchedWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 12, halfW: 6, straightH: 18, archR: 6, paneRecords, tint: 0xa7cde0 });
  }

  buildCargoCrane(g, A, -1, 80, 120);
  buildCargoCrane(g, B, 1, 80, 120);

  // 9. Pitched Slate Main Roof with Narrow Copper Ridge Cresting, Customs Pediments & Dormers
  const roofStartY = PLATE + 2;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy += 1) {
    const halfD = Math.max(1, Math.round(((D_WALL - C) * 0.5 + 4) * (1 - dy / (roofPeakH + 2))));
    const gy = roofStartY + dy;
    const isCopperRidge = dy >= roofPeakH - 1;
    const col = isCopperRidge ? PALETTE.copper : (dy % 6 === 0 ? PALETTE.slateDark : PALETTE.slate);
    g.box(56, gy, MID_Z - halfD, 184, gy, MID_Z + halfD, col, MAT_TILE);
    if (halfD > 4 && dy < roofPeakH - 3) {
      g.clearBox(60, gy, MID_Z - halfD + 3, 180, gy, MID_Z + halfD - 3);
    }
  }
  // Narrow ornamental gilt ridge finials along roof spine
  g.box(56, roofStartY + roofPeakH + 1, MID_Z, 184, roofStartY + roofPeakH + 2, MID_Z, PALETTE.copperLight, MAT_TILE);
  for (let gx = 64; gx <= 176; gx += 16) {
    g.box(gx, roofStartY + roofPeakH + 2, MID_Z, gx, roofStartY + roofPeakH + 6, MID_Z, PALETTE.gold, MAT_BRASS);
  }

  // Central Front & Rear Rivergate Customs Pediments + Anchored Pier Banners (x = 102, 138 solid piers!)
  for (const [zPlane, outDir] of [[D_WALL, 1], [C, -1]]) {
    const pedW = 28;
    const pedH = 26;
    const zP = zPlane + outDir;
    for (let dy = 0; dy <= pedH; dy += 1) {
      const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
      const gy = roofStartY + dy;
      g.box(MID_X - span, gy, zP - outDir * 3, MID_X + span, gy, zP + outDir, PALETTE.stone, MAT_ASHLAR);
      g.box(MID_X - span - 2, gy, zP, MID_X - span, gy, zP + outDir * 2, PALETTE.trim, MAT_ASHLAR);
      g.box(MID_X + span, gy, zP, MID_X + span + 2, gy, zP + outDir * 2, PALETTE.trim, MAT_ASHLAR);
    }
    g.box(MID_X - 6, roofStartY + 6, zP + outDir * 2, MID_X + 6, roofStartY + 14, zP + outDir * 2, PALETTE.gold, MAT_BRASS);
    g.box(MID_X - 3, roofStartY + 8, zP + outDir * 3, MID_X + 3, roofStartY + 12, zP + outDir * 3, PALETTE.copper, MAT_TILE);
    g.box(MID_X - 1, roofStartY + pedH + 1, zP, MID_X + 1, roofStartY + pedH + 7, zP + outDir, PALETTE.gold, MAT_BRASS);

    // 2 anchored banners flanking pediment on solid stepped piers (px = 102, 138 -> 0 floating, 0 window occlusion!)
    for (const bx of [102, 138]) {
      mountRivergateBanner(g, zPlane, outDir, bx, PLATE - 3, 7, 18, 0xb88628, bannerRecords);
    }
  }

  // Front & Rear Pitched Roof Dormers (4 clean open-air panes, 0 occluded!)
  for (const dx of [78, 162]) {
    for (const [zPlane, outDir] of [[D_WALL - 8, 1], [C + 8, -1]]) {
      g.box(dx - 6, roofStartY + 4, zPlane - outDir * 8, dx + 6, roofStartY + 20, zPlane + outDir * 2, PALETTE.trim, MAT_ASHLAR);
      g.clearBox(dx - 4, roofStartY + 6, zPlane - outDir * 6, dx + 4, roofStartY + 16, zPlane + outDir * 3);
      g.box(dx, roofStartY + 6, zPlane + outDir * 2, dx, roofStartY + 16, zPlane + outDir * 2, PALETTE.woodDark, MAT_TIMBER);
      g.box(dx - 2, roofStartY + 13, zPlane - outDir * 4, dx + 2, roofStartY + 14, zPlane - outDir * 4, PALETTE.lamp, MAT_LAMP);
      for (let dy = 0; dy <= 7; dy += 1) {
        g.box(dx - 7 + dy, roofStartY + 21 + dy, zPlane - outDir * 9, dx + 7 - dy, roofStartY + 21 + dy, zPlane + outDir * 3, dy % 3 === 0 ? PALETTE.copperLight : PALETTE.copper, MAT_TILE);
      }
      paneRecords.push({
        x: dx + 0.5,
        y: roofStartY + 11.5,
        z: zPlane + 0.5,
        w: r4(7 * LAYOUT_UNIT_M),
        h: r4(8 * LAYOUT_UNIT_M),
        yaw: outDir > 0 ? 0 : r4(Math.PI),
        tint: 0xb6d8ea,
      });
    }
  }

  // 10. True 2-Story Walkable Interior Details: Twin Switchback Staircases, Winch Drums & Chandeliers
  buildSwitchbackStaircase(g, { f1x0: 46, f1x1: 59, f2x0: 30, f2x1: 43, wellX0: 30, wellX1: 59, isLod1 });
  buildSwitchbackStaircase(g, { f1x0: 181, f1x1: 194, f2x0: 197, f2x1: 210, wellX0: 181, wellX1: 210, isLod1 });

  for (const wcx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    g.box(wcx - 10, FLOOR2_Y + 1, 66, wcx - 8, FLOOR2_Y + 18, 94, PALETTE.woodDark, MAT_TIMBER);
    g.box(wcx + 8, FLOOR2_Y + 1, 66, wcx + 10, FLOOR2_Y + 18, 94, PALETTE.woodDark, MAT_TIMBER);
    g.box(wcx - 9, FLOOR2_Y + 10, 74, wcx + 9, FLOOR2_Y + 16, 86, PALETTE.woodOak, MAT_TIMBER);
    g.box(wcx - 11, FLOOR2_Y + 8, 72, wcx - 10, FLOOR2_Y + 18, 88, PALETTE.iron, MAT_IRON);
    g.box(wcx + 10, FLOOR2_Y + 8, 72, wcx + 11, FLOOR2_Y + 18, 88, PALETTE.iron, MAT_IRON);
  }
  g.box(MID_X - 8, FLOOR2_Y + 1, 72, MID_X + 8, FLOOR2_Y + 8, 88, PALETTE.woodOak, MAT_TIMBER);
  g.box(MID_X - 6, FLOOR2_Y + 9, 74, MID_X + 6, FLOOR2_Y + 9, 86, PALETTE.gold, MAT_BRASS);

  for (const lx of [60, 120, 180]) {
    g.box(lx - 1, PLATE - 2, C + 4, lx + 1, PLATE, D_WALL - 4, PALETTE.woodDark, MAT_TIMBER);
    g.box(lx, PLATE - 14, MID_Z, lx, PLATE - 2, MID_Z, PALETTE.iron, MAT_IRON);
    g.box(lx - 2, PLATE - 16, MID_Z - 2, lx + 2, PLATE - 14, MID_Z + 2, PALETTE.lamp, MAT_LAMP);
  }

  // Inspect all tiles cleanly with exact 3D voxel tile offsets so export-assets merges all 4 quadrants
  if (typeof ctx.inspectGrid === 'function') {
    for (let ti = 0; ti < g.tiles.length; ti += 1) {
      const t = g.tiles[ti];
      ctx.inspectGrid(t.g, ti === 0 ? 'root' : `part_${ti}`, [t.ox, t.oy, 0]);
    }
  }

  const globalBounds = g.measureGlobalBounds();
  const occX = globalBounds.cx / SCALE;
  const occZ = globalBounds.cz / SCALE;
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occX) * LAYOUT_UNIT_M),
      r4((gy - GRADE) * LAYOUT_UNIT_M),
      r4((gz - occZ) * LAYOUT_UNIT_M),
    ]);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        paneRecords.map((p) =>
          Object.freeze({
            position: toLocal(p.x, p.y, p.z),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([0, p.yaw || 0, 0]),
            tint: p.tint,
          })
        )
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        bannerRecords.map((b, idx) =>
          Object.freeze({
            position: toLocal(b.x, b.y, b.z),
            rotation: Object.freeze([0, b.yaw || 0, 0]),
            size: Object.freeze([b.w, b.h]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.06,
            phase: +(idx * 0.65).toFixed(2),
          })
        )
      );

  const shellSpec = Object.freeze({
    id: resolvedId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: glassPanes.length,
    bannerCount: clothParts.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * LAYOUT_UNIT_M).toFixed(5),
    skirtStyle: 'twin_arch_canal_piers_and_cutwater_beak',
    recessedCanalWaterway: true,
  });

  const finishOpts = { ...ctx, inspectGrid: undefined, lodLevel, lodStep: isLod1 ? 2 : 1 };
  const extraMeta = {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    frontageSpec,
    shellSpec,
    foundationMeta,
    fluidContainers,
    fluidSources,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  };

  let handle = null;
  const mergedBuffers = [];
  let bMinX = Infinity, bMinY = Infinity, bMinZ = Infinity;
  let bMaxX = -Infinity, bMaxY = -Infinity, bMaxZ = -Infinity;

  for (let ti = 0; ti < g.tiles.length; ti += 1) {
    const t = g.tiles[ti];
    const tb = globalBounds.tileBounds[ti];
    if (tb.empty) continue;
    const subHandle = finish(resolvedId, t.g, finishOpts, handle ? {} : extraMeta);
    if (!handle) handle = subHandle;
    const dx = (t.ox + (tb.minX + tb.maxX + 1) * 0.5 - globalBounds.cx) * VS;
    const dy = (t.oy + tb.minY - globalBounds.minY) * VS;
    const dz = ((tb.minZ + tb.maxZ + 1) * 0.5 - globalBounds.cz) * VS;
    for (const buf of subHandle.object3D.buffers ?? []) {
      const pos = buf.positions;
      if (pos && pos.length) {
        for (let i = 0; i < pos.length; i += 3) {
          const vx = pos[i] + dx;
          const vy = pos[i + 1] + dy;
          const vz = pos[i + 2] + dz;
          pos[i] = vx;
          pos[i + 1] = vy;
          pos[i + 2] = vz;
          if (vx < bMinX) bMinX = vx;
          if (vx > bMaxX) bMaxX = vx;
          if (vy < bMinY) bMinY = vy;
          if (vy > bMaxY) bMaxY = vy;
          if (vz < bMinZ) bMinZ = vz;
          if (vz > bMaxZ) bMaxZ = vz;
        }
      }
      mergedBuffers.push(buf);
    }
  }

  if (!Number.isFinite(bMinX) || !Number.isFinite(bMaxX)) {
    bMinX = (globalBounds.minX - globalBounds.cx) * VS;
    bMaxX = (globalBounds.maxX + 1 - globalBounds.cx) * VS;
    bMinY = 0;
    bMaxY = (globalBounds.maxY + 1 - globalBounds.minY) * VS;
    bMinZ = (globalBounds.minZ - globalBounds.cz) * VS;
    bMaxZ = (globalBounds.maxZ + 1 - globalBounds.cz) * VS;
  }
  handle.object3D.buffers = mergedBuffers;
  handle.bounds = {
    min: { x: +bMinX.toFixed(5), y: +bMinY.toFixed(5), z: +bMinZ.toFixed(5) },
    max: { x: +bMaxX.toFixed(5), y: +bMaxY.toFixed(5), z: +bMaxZ.toFixed(5) },
  };
  handle.object3D.bounds = handle.bounds;

  return shiftHandleY(handle, MIN_Y);
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
const _ROOMKIT_STATUS = 'enterable';
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[17.5938,17.125,11.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-4.3202,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.7045,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-4.3202,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.7045,"z":0,"hx":3.9924,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":4.0124,"z":-2.1203,"hx":3.6845,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":4.0124,"z":2.4873,"hx":3.6845,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.7045,"z":0,"hx":3.9924,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":4.0124,"z":0,"hx":3.6845,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.3091,0,-2.1203],[1.8017,0,-2.1203]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[4.0124,0,-0.6399],[4.0124,0,1.2271]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.3091,4.2,0],[1.8017,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.7045,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[4.0124,0,-2.1203]},{"id":"target_f0_armory_store","kind":"room","at":[4.0124,0,2.4873]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.7045,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[4.0124,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-4.3202,"z":0,"hx":3.3767,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":3.3967,"z":-2.4873,"hx":4.3003,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":3.3967,"z":2.1203,"hx":4.3003,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-4.3202,"z":0,"hx":3.3767,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":3.3967,"z":0,"hx":4.3003,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-2.2942,0,-2.4873],[0.8165,0,-2.4873]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[3.3967,0,-1.2271],[3.3967,0,0.6399]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-2.2942,4.2,0],[0.8165,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-4.3202,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[3.3967,0,-2.4873]},{"id":"target_f0_armory_store","kind":"room","at":[3.3967,0,2.1203]},{"id":"target_f1_watch_deck","kind":"room","at":[-4.3202,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[3.3967,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.4063 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5063 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.4063 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5806, y: 0.9, z: 0.0212 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5806, y: 0.9, z: -0.6787 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5806, y: 0.9, z: 0.0212 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.8441, y: 0, z: -0.3181 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.8441, y: 0, z: -1.0181 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8441, y: 0, z: -0.3181 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 5.3062 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 4.4563 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 5.3062 }), yaw: 6.2832 }) }),
]);

export const furnishingMeta = Object.freeze({ interactionSockets });

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.5063]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.5806, 0.9, -0.6787]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.8441, 0, -1.0181]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([0, 0.6, 4.4563]) }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildDryRaw(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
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
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
});
