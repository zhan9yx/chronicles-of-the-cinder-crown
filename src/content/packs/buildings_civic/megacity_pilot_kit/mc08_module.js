/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc08_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-08
 * Maritime Customs Colonnade Hall (Tier 1-2, Zone B/C/D: L06, L10, L13).
 *
 * Nominal footprint: 24m (X) x 16m (Z) x 14m (Y peak via central roof lantern cupola).
 * Multi-part 0.0625m assembly split seamlessly along X into 2 sub-parts:
 *   1. customs_hall_west (12m x 14m x 16m, localOffset { x: -6, y: 0, z: 0 })
 *   2. customs_hall_east (12m x 14m x 16m, localOffset { x: +6, y: 0, z: 0 })
 *
 * Dry hydraulic contract: empty, closed-shell stone customs forecourt fountain basin
 * (`closedShell: true`, `initialMass: 0`, zero static water voxels) fed by brass turn valve.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, windowBay, lockRoof } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const srcMatKeys = Array.isArray(src.materialKeys) && src.materialKeys.length > 0
    ? [...src.materialKeys]
    : ['ashlar'];
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    materialKeys: srcMatKeys,
  });
  const emissiveIds = new Set();
  for (let i = 0; i < srcMatKeys.length; i += 1) {
    if (typeof srcMatKeys[i] === 'string' && srcMatKeys[i].includes('emissive')) {
      emissiveIds.add(i + 1);
    }
  }
  const minFill = Math.max(1, Math.floor((factor * factor * factor) * 0.25));
  for (let y = 0; y < ny; y += 1) {
    const sy0 = y * factor;
    const sy1 = Math.min(src.dimY, sy0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const sz0 = z * factor;
      const sz1 = Math.min(src.dimZ, sz0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const sx0 = x * factor;
        const sx1 = Math.min(src.dimX, sx0 + factor);
        let best = 0;
        let emissive = 0;
        let emissiveCount = 0;
        let count = 0;
        const counts = new Map();
        let topCount = 0;
        for (let sy = sy0; sy < sy1; sy += 1) {
          const yOff = sy * src._strideY;
          for (let sz = sz0; sz < sz1; sz += 1) {
            const zOff = yOff + sz * src._strideZ;
            for (let sx = sx0; sx < sx1; sx += 1) {
              const v = src.cells[zOff + sx];
              if (!v) continue;
              count += 1;
              const matId = (v >>> 24) & 0xff;
              if (emissiveIds.has(matId)) {
                emissive = v;
                emissiveCount += 1;
              }
              const c = (counts.get(v) || 0) + 1;
              counts.set(v, c);
              if (c > topCount) {
                topCount = c;
                best = v;
              }
            }
          }
        }
        const useEmissive = emissive && emissiveCount >= 2 && emissiveCount >= topCount;
        const chosen = useEmissive ? emissive : (count >= minFill ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

export const kitId = 'MC-08';
export const entryId = 'mc08_customs_colonnade_hall';

const VS = 0.0625; // 16 voxels per meter
const HALF_W = 192; // 12.0m per half (total X = 24.0m = 384 vox)
const TOTAL_W = HALF_W * 2; // 384 vox = 24.0m
const GRID_H = 224; // 14.0m exact peak height
const GRID_D = 256; // 16.0m total depth (Z: -8.0m .. +8.0m)

const CANONICAL_MATERIALS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  plaster: 4,
  timber: 5,
  tile: 6,
  brass: 10,
  iron: 11,
  emissive_rune: 18,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_customs_forecourt_fountain',
      closedShell: true,
      initialMass: 0,
      capacityL: 6400,
      spillRimY: 1.0,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['pipe_inlet', 'rim', 'overflow_drain']),
      interiorBoundsLocal: Object.freeze({
        min: Object.freeze({ x: -2.0, y: 0.5, z: 5.125 }),
        max: Object.freeze({ x: 2.0, y: 1.0, z: 7.375 }),
      }),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_customs_fountain_valve',
      upstream: 'fc_se_aqueduct_flume',
      gate: 'brass_turn_valve',
      allowedKinds: Object.freeze(['water']),
      at: Object.freeze([0.0, 0.875, 6.25]),
    }),
  ]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneIds: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkIds: Object.freeze(['L06', 'L10', 'L13']),
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  nominalFootprintM: Object.freeze({ width: 24, depth: 16, height: 14 }),
  origin: 'bottom_center',
  subParts: Object.freeze(['customs_hall_west', 'customs_hall_east']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_customs_civic_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 3.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_forecourt_fountain_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 7.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.875, z: 6.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 7.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_counter_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.5, z: -0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.5, z: -1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.5, z: -0.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_counter_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 0.5, z: -0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 0.5, z: -1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 0.5, z: -0.25 }), yaw: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 24.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([4.5, 4.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.25,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 24.0,
      flushFace: false,
      cornerType: 'colonnade_forecourt',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 24.0,
      flushFace: false,
      cornerType: 'square_quoin',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -12.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'colonnade_return',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 12.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'colonnade_return',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_customs_civic_portal',
      portId: 'port_customs_civic_portal',
      role: 'primary_civic_portal',
      at: Object.freeze([0.0, 0.5, 2.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 4.0,
      clearHeightM: 4.0,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_customs_rear_loading_bay',
      portId: null,
      role: 'rear_service_loading',
      at: Object.freeze([0.0, 0.5, -6.5]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 3.5,
      clearHeightM: 3.25,
      thresholdY: 0.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_customs_hall_full',
      minX: -12.0,
      maxX: 12.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 0.5,
      profile: 'stepped_civic_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_colonnade_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 5.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_civic_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_warm_ivory_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([5.25, 9.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'plinth_granite_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_customs_fascia_sign', kind: 'sign_bracket', at: Object.freeze([0.0, 4.875, 4.5]), normal: Object.freeze([0, 0, 1]), clearanceM: 4.125 }),
    Object.freeze({ id: 'fix_customs_tariff_sign_west', kind: 'sign_bracket', at: Object.freeze([-7.875, 4.125, 4.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.25 }),
    Object.freeze({ id: 'fix_customs_tariff_sign_east', kind: 'sign_bracket', at: Object.freeze([7.875, 4.125, 4.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.25 }),
    Object.freeze({ id: 'fix_forecourt_bollard_west', kind: 'lantern', at: Object.freeze([-3.75, 1.875, 6.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_forecourt_bollard_east', kind: 'lantern', at: Object.freeze([3.75, 1.875, 6.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_rear_hoist_beam', kind: 'sign_bracket', at: Object.freeze([0.0, 8.25, -7.0]), normal: Object.freeze([0, 0, -1]), clearanceM: 7.75 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_customs_civic_portal',
      kind: 'door',
      socket: 'sock_customs_civic_portal',
      at: Object.freeze([0.0, 0.5, 2.5]),
    }),
    Object.freeze({
      id: 'port_customs_forecourt_fountain_inlet',
      kind: 'water',
      socket: 'sock_customs_forecourt_fountain_inlet',
      at: Object.freeze([0.0, 0.875, 6.25]),
    }),
    Object.freeze({
      id: 'port_customs_counter_west',
      kind: 'counter',
      socket: 'sock_customs_counter_west',
      at: Object.freeze([-6.0, 0.5, -1.5]),
    }),
    Object.freeze({
      id: 'port_customs_counter_east',
      kind: 'counter',
      socket: 'sock_customs_counter_east',
      at: Object.freeze([6.0, 0.5, -1.5]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '红瓦港务柱廊厅',
  nameEn: 'Terracotta Port Colonnade Hall',
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  zoneIds: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkIds: Object.freeze(['L06', 'L10', 'L13']),
  nominalSizeM: Object.freeze([24, 16, 14]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: SEMANTIC_MATERIAL_IDS,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  nameZh: moduleMeta.nameZh,
  nameEn: moduleMeta.nameEn,
  tierRange: moduleMeta.tierRange,
  nominalSizeM: moduleMeta.nominalSizeM,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -12.0, y: 0.0, z: -8.0 }),
    max: Object.freeze({ x: 12.0, y: 14.0, z: 8.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: false,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

function createPalette() {
  return {
    stoneBase: paint('ashlar', 0x565d65, { plane: 'xy', courseH: 4, blockW: 16, variance: 0.045 }),
    stoneBaseSide: paint('ashlar', 0x565d65, { plane: 'zy', courseH: 4, blockD: 16, variance: 0.045 }),
    stonePlinth: paint('ashlar', 0x6c737b, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.04 }),
    stoneDeck: paint('ashlar', 0x9b907d, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.04 }),
    stoneDeckBorder: paint('ashlar', 0x79746b, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.035 }),
    ashlarWarm: paint('ashlar', 0xa89a84, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.045 }),
    ashlarWarmSide: paint('ashlar', 0xa89a84, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.045 }),
    ashlarTrim: paint('ashlar', 0xbdb09a, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.035 }),
    ashlarTrimSide: paint('ashlar', 0xbdb09a, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.035 }),
    ashlarJoint: paint('ashlar', 0x736858, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.03 }),
    ashlarShadow: paint('ashlar', 0x877b69, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.04 }),
    plasterIvory: paint('plaster', 0xe2d6c2, { plane: 'xy', variance: 0.018 }),
    plasterIvorySide: paint('plaster', 0xe2d6c2, { plane: 'zy', variance: 0.018 }),
    plasterShade: paint('plaster', 0xcfc2ab, { plane: 'xy', variance: 0.015 }),
    timberDark: paint('timber', 0x4e3726),
    timberMid: paint('timber', 0x6d5038),
    timberCrate: paint('timber', 0x826040),
    shutterTeal: paint('timber', 0x3e544f),
    tileTerracotta: paint('tile', 0xb5583d),
    tileDark: paint('tile', 0x8c402b),
    ironDark: paint('metal', 0x2c3239),
    brassWarm: paint('metal', 0xcfa34c),
    lanternGlow: 0xffd17a,
  };
}

function createDualCanvas(westGrid, eastGrid) {
  function splitBox(x0, y0, z0, x1, y1, z1, fn) {
    const ax = Math.max(0, Math.min(TOTAL_W - 1, Math.round(Math.min(x0, x1))));
    const bx = Math.max(0, Math.min(TOTAL_W - 1, Math.round(Math.max(x0, x1))));
    const ay = Math.max(0, Math.min(GRID_H - 1, Math.round(Math.min(y0, y1))));
    const by = Math.max(0, Math.min(GRID_H - 1, Math.round(Math.max(y0, y1))));
    const az = Math.max(0, Math.min(GRID_D - 1, Math.round(Math.min(z0, z1))));
    const bz = Math.max(0, Math.min(GRID_D - 1, Math.round(Math.max(z0, z1))));
    if (ax < HALF_W) {
      fn(westGrid, ax, ay, az, Math.min(bx, HALF_W - 1), by, bz);
    }
    if (bx >= HALF_W) {
      fn(eastGrid, Math.max(ax, HALF_W) - HALF_W, ay, az, bx - HALF_W, by, bz);
    }
  }

  return {
    set(x, y, z, color, matKey = 'ashlar') {
      const ix = Math.round(x);
      if (ix < 0 || ix >= TOTAL_W) return;
      if (ix < HALF_W) westGrid.set(ix, y, z, color, matKey);
      else eastGrid.set(ix - HALF_W, y, z, color, matKey);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey = 'ashlar') {
      splitBox(x0, y0, z0, x1, y1, z1, (g, a0, b0, c0, a1, b1, c1) => {
        g.box(a0, b0, c0, a1, b1, c1, color, matKey);
      });
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      splitBox(x0, y0, z0, x1, y1, z1, (g, a0, b0, c0, a1, b1, c1) => {
        g.clearBox(a0, b0, c0, a1, b1, c1);
      });
    },
  };
}

function createWindowProxy(grid) {
  return {
    clearBox(x0, y0, z0, x1, y1, z1) {
      grid.clearBox(x0, y0, z0, x1, y1, z1);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey) {
      const resolved = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(x0, y0, z0, x1, y1, z1, color, resolved);
    },
  };
}

function addCustomsCounter(dual, x0, x1, zCenter, yFloor, pal) {
  dual.box(x0, yFloor, zCenter - 5, x1, yFloor + 12, zCenter + 5, pal.ashlarWarm, 'ashlar');
  dual.box(x0 - 1, yFloor + 13, zCenter - 6, x1 + 1, yFloor + 15, zCenter + 6, pal.timberDark, 'timber');
  const mx = Math.round((x0 + x1) * 0.5);
  dual.box(mx - 2, yFloor + 16, zCenter - 2, mx + 2, yFloor + 16, zCenter + 2, pal.brassWarm, 'brass');
  dual.box(mx, yFloor + 17, zCenter, mx, yFloor + 23, zCenter, pal.brassWarm, 'brass');
  dual.box(mx - 6, yFloor + 22, zCenter, mx + 6, yFloor + 22, zCenter, pal.brassWarm, 'brass');
  dual.box(mx - 7, yFloor + 19, zCenter - 1, mx - 5, yFloor + 20, zCenter + 1, pal.brassWarm, 'brass');
  dual.box(mx + 5, yFloor + 19, zCenter - 1, mx + 7, yFloor + 20, zCenter + 1, pal.brassWarm, 'brass');
}

function addGrilledCustomsWindow(dual, cx, y0, y1, zWall, outwardDir, pal) {
  // Deeply recessed stone-framed customs window with thick wrought-iron security bars (>= 2 vox so downsample preserves bars)
  const zOut = zWall + outwardDir * 2;
  const zIn = zWall - outwardDir * 5;
  const zMin = Math.min(zIn, zOut);
  const zMax = Math.max(zIn, zOut);
  const hw = 13;
  // Carve recessed reveal
  dual.clearBox(cx - hw, y0, zMin, cx + hw, y1, zMax);
  // Warm interior backing pane recessed deep inside wall
  const zGlass = zWall - outwardDir * 4;
  dual.box(cx - hw + 1, y0 + 1, zGlass, cx + hw - 1, y1 - 1, zGlass, pal.lanternGlow, 'emissive_rune');
  // Dressed stone surround jambs, projecting stone sill with brackets, and moulded lintel + keystone
  const zTrim0 = Math.min(zWall, zWall + outwardDir * 2);
  const zTrim1 = Math.max(zWall, zWall + outwardDir * 2);
  dual.box(cx - hw - 3, y0, zTrim0, cx - hw, y1 + 2, zTrim1, pal.ashlarTrim, 'ashlar');
  dual.box(cx + hw, y0, zTrim0, cx + hw + 3, y1 + 2, zTrim1, pal.ashlarTrim, 'ashlar');
  // Projecting sill
  const zSill0 = Math.min(zWall - outwardDir, zWall + outwardDir * 4);
  const zSill1 = Math.max(zWall - outwardDir, zWall + outwardDir * 4);
  dual.box(cx - hw - 4, y0 - 3, zSill0, cx + hw + 4, y0, zSill1, pal.ashlarTrim, 'ashlar');
  // Under-sill stone brackets
  dual.box(cx - hw - 2, y0 - 6, zTrim0, cx - hw + 1, y0 - 4, zTrim1, pal.ashlarShadow, 'ashlar');
  dual.box(cx + hw - 1, y0 - 6, zTrim0, cx + hw + 2, y0 - 4, zTrim1, pal.ashlarShadow, 'ashlar');
  // Heavy stone lintel + stepped keystone
  dual.box(cx - hw - 4, y1, zSill0, cx + hw + 4, y1 + 4, zSill1, pal.ashlarTrim, 'ashlar');
  dual.box(cx - 3, y1 + 1, zSill0, cx + 3, y1 + 6, zSill1, pal.ashlarTrim, 'ashlar');
  // Dark wrought-iron security grille bars (2 vox thick, recessed cleanly in front of glass)
  const zGrille0 = Math.min(zWall - outwardDir * 2, zWall - outwardDir);
  const zGrille1 = Math.max(zWall - outwardDir * 2, zWall - outwardDir);
  for (const gx of [cx - 8, cx - 1, cx + 6]) {
    dual.box(gx, y0 + 1, zGrille0, gx + 1, y1 - 1, zGrille1, pal.ironDark, 'iron');
  }
  const midY = Math.round((y0 + y1) * 0.5);
  dual.box(cx - hw + 1, midY - 1, zGrille0, cx + hw - 1, midY, zGrille1, pal.ironDark, 'iron');
  dual.box(cx - hw + 1, y0 + 7, zGrille0, cx + hw - 1, y0 + 8, zGrille1, pal.ironDark, 'iron');
  dual.box(cx - hw + 1, y1 - 8, zGrille0, cx + hw - 1, y1 - 7, zGrille1, pal.ironDark, 'iron');
}

function addRoofDormer(dual, cx, zBase, yBase, outwardDir, pal) {
  // Gabled civic terracotta roof dormer with stone/plaster cheeks, dark timber frame, mullioned window & brass finial
  const hw = 18;
  const hWall = 20;
  const zFront = zBase + outwardDir * 14;
  const zBack = zBase - outwardDir * 18;
  const z0 = Math.min(zBack, zFront);
  const z1 = Math.max(zBack, zFront);
  // Dormer body & carved reveal
  dual.box(cx - hw, yBase, z0, cx + hw, yBase + hWall, z1, pal.plasterIvory, 'plaster');
  // Corner timber pilasters framing dormer face
  const zFace0 = Math.min(zFront, zFront + outwardDir * 2);
  const zFace1 = Math.max(zFront, zFront + outwardDir * 2);
  dual.box(cx - hw - 1, yBase, zFace0, cx - hw + 3, yBase + hWall, zFace1, pal.timberDark, 'timber');
  dual.box(cx + hw - 3, yBase, zFace0, cx + hw + 1, yBase + hWall, zFace1, pal.timberDark, 'timber');
  dual.box(cx - hw - 2, yBase - 1, zFace0, cx + hw + 2, yBase + 2, zFace1, pal.ashlarTrim, 'ashlar');
  // Recessed glowing attic window with 2-vox cross mullions
  const zWinClear0 = Math.min(zFront - outwardDir * 4, zFront + outwardDir * 2);
  const zWinClear1 = Math.max(zFront - outwardDir * 4, zFront + outwardDir * 2);
  dual.clearBox(cx - 12, yBase + 3, zWinClear0, cx + 12, yBase + hWall - 2, zWinClear1);
  const zPane = zFront - outwardDir * 3;
  dual.box(cx - 11, yBase + 3, zPane, cx + 11, yBase + hWall - 3, zPane, pal.lanternGlow, 'emissive_rune');
  const zMul0 = Math.min(zFront - outwardDir, zFront);
  const zMul1 = Math.max(zFront - outwardDir, zFront);
  dual.box(cx - 1, yBase + 3, zMul0, cx + 1, yBase + hWall - 3, zMul1, pal.timberDark, 'timber');
  dual.box(cx - 11, yBase + 10, zMul0, cx + 11, yBase + 12, zMul1, pal.timberDark, 'timber');
  // Pitched terracotta dormer gable roof + plaster tympanum + brass finial
  const zRoof0 = Math.min(zBack - outwardDir * 6, zFront + outwardDir * 4);
  const zRoof1 = Math.max(zBack - outwardDir * 6, zFront + outwardDir * 4);
  for (let i = 0; i <= hw + 2; i += 1) {
    const ry = yBase + hWall + Math.round(i * 0.72);
    if (i < hw - 2) {
      dual.box(cx - hw + 2 + i, ry - 1, z0 + 1, cx + hw - 2 - i, ry, z1 - 1, pal.plasterIvory, 'plaster');
    }
    dual.box(cx - hw - 3 + i, ry, zRoof0, cx + hw + 3 - i, ry + 2, zRoof1, pal.tileTerracotta, 'tile');
  }
  const peakY = yBase + hWall + Math.round((hw + 2) * 0.72);
  dual.box(cx - 2, peakY + 1, zRoof0, cx + 2, peakY + 3, zRoof1, pal.tileDark, 'tile');
  // Brass finial at front gable tip
  dual.box(cx - 1, peakY + 3, zFront + outwardDir * 2, cx + 1, peakY + 9, zFront + outwardDir * 4, pal.brassWarm, 'brass');
}

function buildHalfGrids(pal) {
  const westGrid = new VoxelCraftGrid(HALF_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });
  const eastGrid = new VoxelCraftGrid(HALF_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });
  const dual = createDualCanvas(westGrid, eastGrid);

  const FLOOR_Y = 8; // 0.50m raised civic plinth floor
  const F2_Y = 80; // 5.00m 2nd floor slab (4.50m ground story clear height)
  const CORNICE_Y = 142; // 8.875m..9.50m entablature cornice
  const PLATE_Y = 152; // 9.50m roof eave plate

  // 1. Full-footprint 24m x 16m Stepped Stone Plinth & Paved Forecourt (y = 0..7)
  dual.box(0, 0, 0, TOTAL_W - 1, 3, GRID_D - 1, pal.stoneBase, 'stone');
  dual.box(0, 4, 0, TOTAL_W - 1, FLOOR_Y - 1, GRID_D - 1, pal.stoneDeck, 'ashlar');
  // Contrasting granite forecourt border trim & ceremonial paving runner bands
  dual.box(0, FLOOR_Y - 1, 200, TOTAL_W - 1, FLOOR_Y - 1, 204, pal.stoneDeckBorder, 'stone');
  dual.box(0, FLOOR_Y - 1, 246, TOTAL_W - 1, FLOOR_Y - 1, 249, pal.stoneDeckBorder, 'stone');
  dual.box(0, FLOOR_Y - 1, 200, 6, FLOOR_Y - 1, 249, pal.stoneDeckBorder, 'stone');
  dual.box(TOTAL_W - 7, FLOOR_Y - 1, 200, TOTAL_W - 1, FLOOR_Y - 1, 249, pal.stoneDeckBorder, 'stone');
  // Ceremonial paving strips leading to central civic portal
  dual.box(156, FLOOR_Y - 1, 198, 160, FLOOR_Y - 1, 249, pal.stoneDeckBorder, 'stone');
  dual.box(223, FLOOR_Y - 1, 198, 227, FLOOR_Y - 1, 249, pal.stoneDeckBorder, 'stone');
  // Recessed entrance steps along the front forecourt edge (z = 250..255)
  dual.clearBox(0, 6, 250, TOTAL_W - 1, 7, 255);
  dual.clearBox(0, 4, 253, TOTAL_W - 1, 5, 255);
  // Low stone step cheek bollards flanking forecourt entrance corners
  for (const bx of [6, 140, 243, TOTAL_W - 7]) {
    dual.box(bx - 3, 4, 249, bx + 3, 11, 255, pal.stonePlinth, 'stone');
    dual.box(bx - 4, 12, 248, bx + 4, 13, 255, pal.ashlarTrim, 'ashlar');
  }

  // 2. Ground-Floor 6-Bay Colonnade Arcade & Enterable Customs Hall (y = 8..79)
  const bx0 = 12;
  const bx1 = TOTAL_W - 13; // 371
  const bzBack = 24;
  const bzInner = 166;
  const bzFront = 198;

  // Rear wall (z = 24..31), Side walls, Inner hall wall, Front colonnade wall
  dual.box(bx0, FLOOR_Y, bzBack, bx1, F2_Y - 1, bzBack + 7, pal.ashlarWarm, 'ashlar');
  dual.box(bx0, FLOOR_Y, bzBack, bx0 + 7, F2_Y - 1, bzFront, pal.ashlarWarmSide, 'ashlar');
  dual.box(bx1 - 7, FLOOR_Y, bzBack, bx1, F2_Y - 1, bzFront, pal.ashlarWarmSide, 'ashlar');
  dual.box(bx0 + 7, FLOOR_Y, bzInner - 4, bx1 - 7, F2_Y - 1, bzInner + 2, pal.ashlarWarm, 'ashlar');
  dual.box(bx0, FLOOR_Y, bzFront - 6, bx1, F2_Y - 1, bzFront, pal.ashlarWarm, 'ashlar');
  // Darker weathered ground plinth sockle wrapping ground walls (y = 8..16)
  dual.box(bx0 - 1, FLOOR_Y, bzBack - 1, bx1 + 1, FLOOR_Y + 8, bzBack + 1, pal.stonePlinth, 'stone');
  dual.box(bx0 - 1, FLOOR_Y, bzBack - 1, bx0 + 1, FLOOR_Y + 8, bzFront + 1, pal.stoneBaseSide, 'stone');
  dual.box(bx1 - 1, FLOOR_Y, bzBack - 1, bx1 + 1, FLOOR_Y + 8, bzFront + 1, pal.stoneBaseSide, 'stone');
  dual.box(bx0 + 7, FLOOR_Y, bzInner, bx1 - 7, FLOOR_Y + 8, bzInner + 3, pal.stonePlinth, 'stone');

  // Carve 6 rhythmic ground-floor colonnade bays (3 on West, 3 on East) with moulded capitals, bases & archivolts
  for (const halfGrid of [westGrid, eastGrid]) {
    const frontFrame = wallFrame(halfGrid, 'front', bzFront);
    for (const u of [36, 96, 156]) {
      halfGrid.clearBox(u - 20, FLOOR_Y, bzFront - 8, u + 20, 48, bzFront + 6);
      for (let dx = -20; dx <= 20; dx += 1) {
        const archH = Math.floor(Math.sqrt(Math.max(0, 20 * 20 - dx * dx)));
        halfGrid.clearBox(u + dx, 48, bzFront - 8, u + dx, 48 + archH, bzFront + 6);
      }
      // Bold moulded archivolt ring + triple-stepped keystone
      archRing(frontFrame, {
        center: u,
        spring: 48,
        radius: 20,
        thickness: 6,
        depth: 8,
        stone: pal.ashlarWarm,
        joint: pal.ashlarJoint,
        key: pal.ashlarTrim,
      });
      // Hanging wrought-iron & brass colonnade lantern centered under each arch (>= 3.4m clearance)
      halfGrid.box(u - 1, 66, bzFront - 14, u, 74, bzFront - 13, pal.ironDark, 'iron');
      halfGrid.box(u - 3, 64, bzFront - 16, u + 2, 66, bzFront - 11, pal.brassWarm, 'brass');
      halfGrid.box(u - 2, 58, bzFront - 15, u + 1, 63, bzFront - 12, pal.lanternGlow, 'emissive_rune');
      halfGrid.box(u - 3, 56, bzFront - 16, u + 2, 57, bzFront - 11, pal.ironDark, 'iron');
    }

    // Monumental stepped colonnade piers with moulded bases & flared capitals
    for (const u of [10, 66, 126, 184]) {
      steppedPier(frontFrame, {
        center: u,
        base: FLOOR_Y,
        spring: F2_Y - 4,
        half: 4,
        stone: pal.ashlarWarm,
        trim: pal.ashlarTrim,
      });
      // Heavy darker granite plinth base at pier foot (y = 8..16)
      const pu0 = Math.max(0, u - 6);
      const pu1 = Math.min(HALF_W - 1, u + 6);
      halfGrid.box(pu0, FLOOR_Y, bzFront - 8, pu1, FLOOR_Y + 6, bzFront + 5, pal.stonePlinth, 'stone');
      halfGrid.box(Math.max(0, u - 5), FLOOR_Y + 7, bzFront - 7, Math.min(HALF_W - 1, u + 5), FLOOR_Y + 9, bzFront + 4, pal.ashlarTrim, 'ashlar');
      // Carved capital necking + flared abacus at arch spring (y = 44..50)
      halfGrid.box(Math.max(0, u - 6), 46, bzFront - 7, Math.min(HALF_W - 1, u + 6), 50, bzFront + 5, pal.ashlarTrim, 'ashlar');
      halfGrid.box(Math.max(0, u - 5), 44, bzFront - 6, Math.min(HALF_W - 1, u + 5), 45, bzFront + 4, pal.ashlarShadow, 'ashlar');
    }

    // Carved circular spandrel bosses & brass customs medallions between front arches
    for (const su of [66, 126]) {
      halfGrid.box(su - 4, 62, bzFront + 1, su + 4, 70, bzFront + 3, pal.ashlarTrim, 'ashlar');
      halfGrid.box(su - 2, 64, bzFront + 3, su + 2, 68, bzFront + 4, pal.brassWarm, 'brass');
    }

    // Rear facade ground-floor pilasters (z = 24)
    const rearFrame = wallFrame(halfGrid, 'rear', bzBack);
    for (const u of [10, 66, 126, 184]) {
      steppedPier(rearFrame, {
        center: u,
        base: FLOOR_Y,
        spring: F2_Y - 4,
        half: 3,
        stone: pal.ashlarWarm,
        trim: pal.ashlarTrim,
      });
    }
  }

  // 2B. Deep Recessed Ground-Floor Customs Windows with Iron Grilles (Inner Colonnade Wall & Rear Service Wall)
  for (const wx of [48, 108, 276, 336]) {
    // Inner hall facade behind colonnade (+Z facing)
    addGrilledCustomsWindow(dual, wx, 22, 54, bzInner + 2, 1, pal);
    // Rear service facade (-Z facing) - replaces old unmullioned yellow slabs!
    addGrilledCustomsWindow(dual, wx, 22, 54, bzBack, -1, pal);
  }

  // 2C. Rear (-Z) Articulated Customs Cargo Loading Bay Doorway + Timber Hoist Beam + Downspouts
  // Recessed freight doorway centered on rear wall (GX = 164..220, y = 8..60)
  dual.clearBox(164, FLOOR_Y, bzBack - 2, 220, FLOOR_Y + 52, bzBack + 8);
  // Moulded dressed stone surround + arched keystone lintel
  dual.box(159, FLOOR_Y, bzBack - 2, 164, FLOOR_Y + 54, bzBack + 7, pal.ashlarTrim, 'ashlar');
  dual.box(220, FLOOR_Y, bzBack - 2, 225, FLOOR_Y + 54, bzBack + 7, pal.ashlarTrim, 'ashlar');
  dual.box(157, FLOOR_Y + 52, bzBack - 3, 227, FLOOR_Y + 58, bzBack + 7, pal.ashlarTrim, 'ashlar');
  dual.box(188, FLOOR_Y + 54, bzBack - 4, 196, FLOOR_Y + 61, bzBack + 7, pal.ashlarTrim, 'ashlar');
  // Recessed oak double cargo doors with iron strap hinges & brass knockers (set back 4 vox at z = 28..30)
  dual.box(165, FLOOR_Y, bzBack + 4, 219, FLOOR_Y + 51, bzBack + 6, pal.timberDark, 'timber');
  dual.box(191, FLOOR_Y, bzBack + 3, 193, FLOOR_Y + 51, bzBack + 5, pal.ironDark, 'iron');
  for (const hy of [18, 34, 48]) {
    dual.box(166, hy, bzBack + 3, 186, hy + 2, bzBack + 4, pal.ironDark, 'iron');
    dual.box(198, hy, bzBack + 3, 218, hy + 2, bzBack + 4, pal.ironDark, 'iron');
  }
  // Stone wheel-guard bollards flanking rear loading bay + timber loading crates
  for (const bx of [156, 228]) {
    dual.box(bx - 3, FLOOR_Y, bzBack - 6, bx + 3, FLOOR_Y + 14, bzBack - 1, pal.stonePlinth, 'stone');
    dual.box(bx - 2, FLOOR_Y + 15, bzBack - 5, bx + 2, FLOOR_Y + 17, bzBack - 2, pal.ashlarTrim, 'ashlar');
  }
  // Rear cargo crates tucked cleanly beside loading bay
  dual.box(134, FLOOR_Y, bzBack - 14, 150, FLOOR_Y + 14, bzBack - 2, pal.timberCrate, 'timber');
  dual.box(136, FLOOR_Y + 15, bzBack - 12, 148, FLOOR_Y + 25, bzBack - 3, pal.timberMid, 'timber');
  dual.box(234, FLOOR_Y, bzBack - 14, 250, FLOOR_Y + 12, bzBack - 2, pal.timberCrate, 'timber');
  // Rear forged-iron rainwater downspouts from eave hopper heads down to plinth splash blocks
  for (const dx of [22, TOTAL_W - 23]) {
    dual.box(dx - 1, FLOOR_Y + 2, bzBack - 4, dx + 1, PLATE_Y - 2, bzBack - 2, pal.ironDark, 'iron');
    dual.box(dx - 3, PLATE_Y - 6, bzBack - 6, dx + 3, PLATE_Y - 1, bzBack - 1, pal.ironDark, 'iron');
    for (let cy = 26; cy <= 134; cy += 24) {
      dual.box(dx - 2, cy, bzBack - 4, dx + 2, cy + 1, bzBack, pal.ironDark, 'iron');
    }
    dual.box(dx - 4, FLOOR_Y, bzBack - 8, dx + 4, FLOOR_Y + 2, bzBack - 1, pal.stonePlinth, 'stone');
  }
  // Rear upper-storey timber cargo hoist beam + iron pulley hook above loading bay
  dual.box(189, 132, bzBack - 16, 195, 136, bzBack + 2, pal.timberDark, 'timber');
  dual.box(190, 124, bzBack - 6, 194, 131, bzBack, pal.timberDark, 'timber');
  dual.box(191, 124, bzBack - 14, 193, 131, bzBack - 12, pal.ironDark, 'iron');

  // Side colonnade return arches & pilasters on West (left) and East (right) facades
  const westSideFrame = wallFrame(westGrid, 'left', bx0);
  const eastSideFrame = wallFrame(eastGrid, 'right', HALF_W - 13);
  for (const [gSide, frame, clearX0, clearX1, glassX, grilleX] of [
    [westGrid, westSideFrame, bx0 - 2, bx0 + 9, bx0 + 5, bx0 + 2],
    [eastGrid, eastSideFrame, HALF_W - 21, HALF_W - 10, HALF_W - 18, HALF_W - 15],
  ]) {
    for (const uz of [30, 86, 142, 192]) {
      steppedPier(frame, {
        center: uz,
        base: FLOOR_Y,
        spring: F2_Y - 4,
        half: 3,
        stone: pal.ashlarWarmSide,
        trim: pal.ashlarTrimSide,
      });
    }
    // Open side colonnade entry arch at front gallery (uz = 180)
    gSide.clearBox(clearX0, FLOOR_Y, 168, clearX1, 48, 192);
    for (let dz = -12; dz <= 12; dz += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, 144 - dz * dz)));
      gSide.clearBox(clearX0, 48, 180 + dz, clearX1, 48 + ah, 180 + dz);
    }
    archRing(frame, {
      center: 180,
      spring: 48,
      radius: 12,
      thickness: 4,
      depth: 6,
      stone: pal.ashlarWarmSide,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrimSide,
    });
    // Deep recessed grilled side windows along hall body
    for (const uz of [58, 114]) {
      gSide.clearBox(clearX0, 22, uz - 14, clearX1 - 2, 52, uz + 14);
      gSide.box(glassX, 23, uz - 13, glassX, 51, uz + 13, pal.lanternGlow, 'emissive_rune');
      // 2-vox iron grille bars
      for (const gz of [uz - 7, uz, uz + 7]) {
        gSide.box(grilleX, 23, gz, grilleX + 1, 51, gz + 1, pal.ironDark, 'iron');
      }
      gSide.box(grilleX, 36, uz - 13, grilleX + 1, 37, uz + 13, pal.ironDark, 'iron');
      archRing(frame, {
        center: uz,
        spring: 44,
        radius: 14,
        thickness: 4,
        depth: 5,
        stone: pal.ashlarWarmSide,
        joint: pal.ashlarJoint,
        key: pal.ashlarTrimSide,
      });
    }
  }

  // 3. Wide Central Civic Portal (4.0m wide x 4.0m tall: GX = 160..223, y = 8..72)
  dual.clearBox(160, FLOOR_Y, bzInner - 6, 223, FLOOR_Y + 64, bzInner + 6);
  // Moulded ashlar portal jambs, stepped lintel & carved heraldic pediment
  dual.box(155, FLOOR_Y, bzInner - 5, 160, FLOOR_Y + 66, bzInner + 4, pal.ashlarTrim, 'ashlar');
  dual.box(223, FLOOR_Y, bzInner - 5, 228, FLOOR_Y + 66, bzInner + 4, pal.ashlarTrim, 'ashlar');
  dual.box(152, FLOOR_Y + 64, bzInner - 5, 231, FLOOR_Y + 70, bzInner + 5, pal.ashlarTrim, 'ashlar');
  // Swung-open oak & brass-studded double doors inside portal
  dual.box(160, FLOOR_Y, bzInner - 26, 163, FLOOR_Y + 62, bzInner - 4, pal.timberDark, 'timber');
  dual.box(220, FLOOR_Y, bzInner - 26, 223, FLOOR_Y + 62, bzInner - 4, pal.timberDark, 'timber');
  for (const hy of [22, 42, 60]) {
    dual.box(159, hy, bzInner - 25, 164, hy + 1, bzInner - 5, pal.brassWarm, 'brass');
    dual.box(219, hy, bzInner - 25, 224, hy + 1, bzInner - 5, pal.brassWarm, 'brass');
  }

  // 3B. Timber & Brass Merchant Customs Fascia Signage + Twin Projecting Tariff Sign Brackets
  // Central Civic Customs fascia signboard mounted prominently on the front arcade entablature
  dual.box(152, 72, bzFront + 1, 231, 82, bzFront + 4, pal.timberDark, 'timber');
  dual.box(154, 74, bzFront + 4, 229, 80, bzFront + 5, pal.timberMid, 'timber');
  // Brass heraldic border & customs balance-scales emblem relief at signboard center
  dual.box(152, 72, bzFront + 4, 231, 73, bzFront + 5, pal.brassWarm, 'brass');
  dual.box(152, 81, bzFront + 4, 231, 82, bzFront + 5, pal.brassWarm, 'brass');
  dual.box(188, 75, bzFront + 5, 195, 79, bzFront + 6, pal.brassWarm, 'brass');
  dual.box(176, 76, bzFront + 5, 207, 78, bzFront + 6, pal.brassWarm, 'brass');
  // Twin projecting wrought-iron & carved timber merchant loading tariff signs at GX = 66 & 318 (y = 60..76 -> >= 3.25m clearance!)
  for (const sx of [66, TOTAL_W - 67]) {
    dual.box(sx - 1, 72, bzFront + 2, sx + 1, 75, bzFront + 16, pal.ironDark, 'iron');
    dual.box(sx - 1, 66, bzFront + 2, sx + 1, 72, bzFront + 4, pal.ironDark, 'iron');
    // Diagonal iron support strut
    for (let k = 0; k < 8; k += 2) {
      dual.box(sx - 1, 66 + Math.floor(k * 0.75), bzFront + 3 + k, sx + 1, 68 + Math.floor(k * 0.75), bzFront + 5 + k, pal.ironDark, 'iron');
    }
    // Suspended double-sided carved oak & brass tariff plaque
    dual.box(sx - 1, 58, bzFront + 5, sx + 1, 71, bzFront + 15, pal.timberDark, 'timber');
    dual.box(sx - 2, 62, bzFront + 7, sx + 2, 67, bzFront + 13, pal.brassWarm, 'brass');
  }

  // Merchant loading cargo crates tucked beside the inner hall wall flanking the central portal (leaving side colonnade arches 100% unobstructed!)
  dual.box(134, FLOOR_Y, bzInner + 3, 146, FLOOR_Y + 12, bzInner + 13, pal.timberCrate, 'timber');
  dual.box(238, FLOOR_Y, bzInner + 3, 250, FLOOR_Y + 12, bzInner + 13, pal.timberCrate, 'timber');

  // Interior Stone Customs Counters (West & East wings) & Vaulted Ceiling Ribs
  addCustomsCounter(dual, 64, 134, 96, FLOOR_Y, pal);
  addCustomsCounter(dual, 250, 320, 96, FLOOR_Y, pal);
  for (let rx = 66; rx <= 318; rx += 63) {
    dual.box(rx - 3, F2_Y - 6, bzBack + 7, rx + 3, F2_Y - 1, bzFront - 6, pal.ashlarTrim, 'ashlar');
  }

  // 4. Second Floor Slab (y = 80..83) & Interior Switchback Stair Flight (0.1875m x 0.375m steps)
  dual.box(bx0, F2_Y, bzBack, bx1, F2_Y + 3, bzFront, pal.ashlarWarm, 'ashlar');
  dual.clearBox(24, F2_Y, 34, 122, F2_Y + 4, 62);
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR_Y + (s + 1) * 3;
    const sz1 = 132 - s * 6;
    const sz0 = sz1 - 5;
    dual.box(24, FLOOR_Y, sz0, 46, syTop, sz1, pal.ashlarWarm, 'ashlar');
    dual.box(46, syTop + 1, sz0, 47, syTop + 12, sz1, pal.timberDark, 'timber');
  }
  dual.box(24, FLOOR_Y, 36, 48, 44, 60, pal.ashlarWarm, 'ashlar');
  for (let s = 0; s < 12; s += 1) {
    const syTop = 44 + (s + 1) * 3;
    const sx0 = 49 + s * 6;
    const sx1 = sx0 + 5;
    dual.box(sx0, FLOOR_Y, 36, sx1, syTop, 58, pal.ashlarWarm, 'ashlar');
    dual.box(sx0, syTop + 1, 58, sx1, syTop + 12, 59, pal.timberDark, 'timber');
  }

  // 5. Second Floor Warm Ivory Plaster Facade (y = 84..141) + Moulded Stringcourses + Stone Window Pediments
  // Bold stepped ashlar belt stringcourse between 1F and 2F
  dual.box(bx0 - 3, F2_Y, bzBack - 3, bx1 + 3, F2_Y + 4, bzFront + 3, pal.ashlarTrim, 'ashlar');
  dual.box(bx0 - 1, F2_Y + 5, bzBack - 1, bx1 + 1, F2_Y + 6, bzFront + 1, pal.ashlarShadow, 'ashlar');
  // Hollow second-floor plaster shell
  dual.box(bx0, F2_Y + 5, bzBack, bx1, CORNICE_Y - 1, bzFront, pal.plasterIvory, 'plaster');
  dual.clearBox(bx0 + 6, F2_Y + 4, bzBack + 6, bx1 - 6, CORNICE_Y - 1, bzFront - 6);
  // Repaint side 2F flanks with orthogonal zy plaster
  dual.box(bx0, F2_Y + 5, bzBack, bx0 + 1, CORNICE_Y - 1, bzFront, pal.plasterIvorySide, 'plaster');
  dual.box(bx1 - 1, F2_Y + 5, bzBack, bx1, CORNICE_Y - 1, bzFront, pal.plasterIvorySide, 'plaster');

  // Alternating long-short dressed corner ashlar quoins on all 4 corners of 2nd story
  for (let qy = F2_Y + 6; qy < CORNICE_Y - 2; qy += 6) {
    const qw = (qy % 12 === 0) ? 12 : 7;
    const qd = (qy % 12 === 0) ? 7 : 12;
    dual.box(bx0 - 2, qy, bzBack - 2, bx0 + qw, qy + 4, bzBack + qd, pal.ashlarTrim, 'ashlar');
    dual.box(bx1 - qw, qy, bzBack - 2, bx1 + 2, qy + 4, bzBack + qd, pal.ashlarTrim, 'ashlar');
    dual.box(bx0 - 2, qy, bzFront - qd, bx0 + qw, qy + 4, bzFront + 2, pal.ashlarTrim, 'ashlar');
    dual.box(bx1 - qw, qy, bzFront - qd, bx1 + 2, qy + 4, bzFront + 2, pal.ashlarTrim, 'ashlar');
  }

  // Moulded stone sill-course belt running around 2F at y = 92..94 + classical bay pilasters (2-4 vox wide!)
  dual.box(bx0 - 2, 92, bzFront - 1, bx1 + 2, 94, bzFront + 2, pal.ashlarTrim, 'ashlar');
  dual.box(bx0 - 2, 92, bzBack - 2, bx1 + 2, 94, bzBack + 1, pal.ashlarTrim, 'ashlar');
  dual.box(bx0 - 2, 92, bzBack - 2, bx0 + 1, 94, bzFront + 2, pal.ashlarTrimSide, 'ashlar');
  dual.box(bx1 - 1, 92, bzBack - 2, bx1 + 2, 94, bzFront + 2, pal.ashlarTrimSide, 'ashlar');

  // Classical ashlar/timber bay pilasters dividing all 6 bays on 2F (aligned over ground piers!)
  for (const px of [66, 126, 192, 258, 318]) {
    dual.box(px - 3, F2_Y + 5, bzFront - 1, px + 3, CORNICE_Y - 1, bzFront + 2, pal.ashlarTrim, 'ashlar');
    dual.box(px - 4, CORNICE_Y - 5, bzFront - 1, px + 4, CORNICE_Y - 1, bzFront + 3, pal.ashlarTrim, 'ashlar');
    dual.box(px - 3, F2_Y + 5, bzBack - 2, px + 3, CORNICE_Y - 1, bzBack + 1, pal.ashlarTrim, 'ashlar');
  }

  // Arched windowBay windows on front (+Z) and rear (-Z) 2nd-floor facades + projecting stone pediments & sill corbels
  for (const halfGrid of [westGrid, eastGrid]) {
    const winProxy = createWindowProxy(halfGrid);
    for (const ux of [36, 96, 156]) {
      windowBay(winProxy, ux, 96, bzFront, pal.timberDark, pal.shutterTeal, 1);
      windowBay(winProxy, ux, 96, bzBack, pal.timberDark, pal.shutterTeal, -1);
      // Thick 2-vox cross-mullion reinforcement so 2x downsample keeps crisp mullions
      halfGrid.box(ux - 1, 96, bzFront - 3, ux, 115, bzFront - 2, pal.timberDark, 'timber');
      halfGrid.box(ux - 9, 104, bzFront - 3, ux + 9, 106, bzFront - 2, pal.timberDark, 'timber');
      halfGrid.box(ux - 1, 96, bzBack + 2, ux, 115, bzBack + 3, pal.timberDark, 'timber');
      halfGrid.box(ux - 9, 104, bzBack + 2, ux + 9, 106, bzBack + 3, pal.timberDark, 'timber');
      // Projecting stone window hood / pediment + sill corbels on front & rear
      halfGrid.box(ux - 13, 120, bzFront, ux + 13, 122, bzFront + 4, pal.ashlarTrim, 'ashlar');
      halfGrid.box(ux - 8, 123, bzFront, ux + 8, 125, bzFront + 3, pal.ashlarTrim, 'ashlar');
      halfGrid.box(ux - 3, 126, bzFront, ux + 3, 127, bzFront + 3, pal.ashlarTrim, 'ashlar');
      halfGrid.box(ux - 11, 88, bzFront, ux - 8, 92, bzFront + 3, pal.ashlarTrim, 'ashlar');
      halfGrid.box(ux + 8, 88, bzFront, ux + 11, 92, bzFront + 3, pal.ashlarTrim, 'ashlar');

      halfGrid.box(ux - 13, 120, bzBack - 4, ux + 13, 122, bzBack, pal.ashlarTrim, 'ashlar');
      halfGrid.box(ux - 7, 123, bzBack - 3, ux + 7, 125, bzBack, pal.ashlarTrim, 'ashlar');
    }
  }

  // Enriched Side 2nd-floor recessed arched windows with shutters, stone hoods, sills & thick cross-mullions
  for (const [sideX, dir] of [[bx0, -1], [bx1, 1]]) {
    for (const uz of [58, 114, 168]) {
      dual.clearBox(sideX + Math.min(0, dir * 5), 96, uz - 10, sideX + Math.max(0, dir * 5), 119, uz + 10);
      dual.box(sideX - dir * 4, 97, uz - 9, sideX - dir * 4, 118, uz + 9, pal.lanternGlow, 'emissive_rune');
      // Projecting ashlar sill & carved pediment hood
      dual.box(sideX, 93, uz - 13, sideX + dir * 3, 96, uz + 13, pal.ashlarTrimSide, 'ashlar');
      dual.box(sideX, 120, uz - 13, sideX + dir * 4, 122, uz + 13, pal.ashlarTrimSide, 'ashlar');
      dual.box(sideX, 123, uz - 7, sideX + dir * 3, 125, uz + 7, pal.ashlarTrimSide, 'ashlar');
      // Dark timber frame & 2-vox cross mullions
      dual.box(sideX, 96, uz - 11, sideX + dir * 2, 119, uz - 9, pal.timberDark, 'timber');
      dual.box(sideX, 96, uz + 9, sideX + dir * 2, 119, uz + 11, pal.timberDark, 'timber');
      dual.box(sideX - dir * 2, 97, uz - 1, sideX - dir, 118, uz + 1, pal.timberDark, 'timber');
      dual.box(sideX - dir * 2, 106, uz - 9, sideX - dir, 108, uz + 9, pal.timberDark, 'timber');
      // Open teal shutters flanking side windows
      dual.box(sideX, 96, uz - 17, sideX + dir * 2, 118, uz - 12, pal.shutterTeal, 'timber');
      dual.box(sideX, 96, uz + 12, sideX + dir * 2, 118, uz + 17, pal.shutterTeal, 'timber');
    }
  }

  // 6. Bold Classical Entablature Frieze & Dentil Cornice at y = 140..152 (8.75m..9.50m)
  // Architrave + dark shadow frieze with carved stone triglyph blocks + bold 4-vox dentils + overhanging crown
  dual.box(bx0 - 3, CORNICE_Y - 2, bzBack - 3, bx1 + 3, CORNICE_Y + 1, bzFront + 3, pal.ashlarTrim, 'ashlar');
  dual.box(bx0 - 2, CORNICE_Y + 2, bzBack - 2, bx1 + 2, CORNICE_Y + 5, bzFront + 2, pal.ashlarShadow, 'ashlar');
  for (let dx = bx0 + 4; dx <= bx1 - 4; dx += 12) {
    dual.box(dx - 2, CORNICE_Y + 2, bzFront + 2, dx + 2, CORNICE_Y + 5, bzFront + 4, pal.ashlarTrim, 'ashlar');
    dual.box(dx - 2, CORNICE_Y + 2, bzBack - 4, dx + 2, CORNICE_Y + 5, bzBack - 2, pal.ashlarTrim, 'ashlar');
  }
  for (let dz = bzBack + 8; dz <= bzFront - 8; dz += 12) {
    dual.box(bx0 - 4, CORNICE_Y + 2, dz - 2, bx0 - 2, CORNICE_Y + 5, dz + 2, pal.ashlarTrimSide, 'ashlar');
    dual.box(bx1 + 2, CORNICE_Y + 2, dz - 2, bx1 + 4, CORNICE_Y + 5, dz + 2, pal.ashlarTrimSide, 'ashlar');
  }
  dual.box(bx0 - 5, CORNICE_Y + 6, bzBack - 5, bx1 + 5, CORNICE_Y + 7, bzFront + 5, pal.ashlarWarm, 'ashlar');
  // Bold 4-vox-wide dentil brackets beneath cornice crown (all 4 facades)
  for (let dx = bx0; dx <= bx1 - 4; dx += 8) {
    dual.box(dx, CORNICE_Y + 5, bzFront + 3, dx + 3, CORNICE_Y + 7, bzFront + 6, pal.ashlarTrim, 'ashlar');
    dual.box(dx, CORNICE_Y + 5, bzBack - 6, dx + 3, CORNICE_Y + 7, bzBack - 3, pal.ashlarTrim, 'ashlar');
  }
  for (let dz = bzBack; dz <= bzFront - 4; dz += 8) {
    dual.box(bx0 - 6, CORNICE_Y + 5, dz, bx0 - 3, CORNICE_Y + 7, dz + 3, pal.ashlarTrimSide, 'ashlar');
    dual.box(bx1 + 3, CORNICE_Y + 5, dz, bx1 + 6, CORNICE_Y + 7, dz + 3, pal.ashlarTrimSide, 'ashlar');
  }
  dual.box(bx0 - 8, CORNICE_Y + 8, bzBack - 8, bx1 + 8, PLATE_Y, bzFront + 8, pal.ashlarTrim, 'ashlar');

  // 7. Grand 35-Degree Terracotta Hipped Tile Roof (lockRoof) + Roof Balustrade + 4 Dormers + Enriched Lantern Cupola
  const roofSeams = [];
  const dualRoofProxy = {
    box(x0, y0, z0, x1, y1, z1, color) {
      const matKey = color === pal.tileTerracotta ? 'tile' : 'ashlar';
      dual.box(x0, y0, z0, x1, y1, z1, color, matKey);
    },
    get roofSeams() {
      return roofSeams;
    },
    set roofSeams(v) {
      roofSeams.length = 0;
      if (Array.isArray(v)) roofSeams.push(...v);
    },
  };
  lockRoof(dualRoofProxy, {
    x0: bx0,
    x1: bx1,
    z0: 28,
    z1: 188,
    plate: 148,
    rise: 56,
    hip: true,
    kick: 2,
    sag: 0,
    cover: pal.tileTerracotta,
    wall: pal.ashlarWarm,
    over: 6,
  });

  // Carved Stone Roofline Balustrade & Corner Acroteria along Front & Rear Cornice Eaves (y = 152..163)
  for (const bz of [bzFront + 4, bzBack - 6]) {
    // Bottom plinth rail & top coping rail (leaving clean breaks around the 2 dormers at x = 76..116 & 268..308)
    for (const [rx0, rx1] of [[bx0 - 4, 72], [120, 264], [312, bx1 + 4]]) {
      dual.box(rx0, PLATE_Y + 1, bz, rx1, PLATE_Y + 3, bz + 2, pal.ashlarWarm, 'ashlar');
      dual.box(rx0, PLATE_Y + 9, bz - 1, rx1, PLATE_Y + 11, bz + 3, pal.ashlarTrim, 'ashlar');
      for (let balX = rx0 + 4; balX <= rx1 - 4; balX += 8) {
        dual.box(balX, PLATE_Y + 4, bz, balX + 2, PLATE_Y + 8, bz + 2, pal.ashlarTrim, 'ashlar');
      }
    }
    // Corner & central parapet stone piers with brass civic finials
    for (const px of [bx0 - 4, 192, bx1 + 1]) {
      dual.box(px - 2, PLATE_Y + 1, bz - 1, px + 3, PLATE_Y + 13, bz + 3, pal.ashlarTrim, 'ashlar');
      dual.box(px - 1, PLATE_Y + 14, bz, px + 2, PLATE_Y + 16, bz + 2, pal.brassWarm, 'brass');
    }
  }

  // 4 Symmetrical Articulated Terracotta Roof Dormers (2 front +Z, 2 rear -Z)
  addRoofDormer(dual, 96, 178, 152, 1, pal);
  addRoofDormer(dual, 288, 178, 152, 1, pal);
  addRoofDormer(dual, 96, 38, 152, -1, pal);
  addRoofDormer(dual, 288, 38, 152, -1, pal);

  // Enriched Central Harbor Lantern Cupola straddling X = 0 (peaking at exact y = 223 -> 14.000m)
  const cx = HALF_W; // 192 (X = 0)
  const cz = 108;
  // Moulded stone base drum sitting cleanly on hip ridge (y = 194..204)
  dual.box(cx - 24, 194, cz - 22, cx + 23, 202, cz + 21, pal.ashlarWarm, 'ashlar');
  dual.box(cx - 26, 202, cz - 24, cx + 25, 204, cz + 23, pal.ashlarTrim, 'ashlar');
  // Lantern colonnade & glowing emissive_rune clerestory (y = 205..214)
  dual.box(cx - 20, 205, cz - 18, cx + 19, 213, cz + 17, pal.lanternGlow, 'emissive_rune');
  // 8 bold ashlar & timber cupola piers framing lantern bays
  for (const px of [cx - 21, cx - 2, cx + 18]) {
    for (const pz of [cz - 19, cz - 2, cz + 16]) {
      if (px === cx - 2 && pz === cz - 2) continue;
      dual.box(px, 205, pz, px + 3, 214, pz + 3, pal.ashlarTrim, 'ashlar');
    }
  }
  // Cupola cornice + overhanging pyramidal terracotta & brass cap (y = 214..221)
  dual.box(cx - 24, 214, cz - 22, cx + 23, 215, cz + 21, pal.ashlarTrim, 'ashlar');
  dual.box(cx - 21, 216, cz - 19, cx + 20, 217, cz + 18, pal.tileDark, 'tile');
  dual.box(cx - 15, 218, cz - 14, cx + 14, 219, cz + 13, pal.tileTerracotta, 'tile');
  dual.box(cx - 9, 220, cz - 9, cx + 8, 220, cz + 8, pal.tileDark, 'tile');
  // Brass civic harbor spire finial peaking at exact y = 223 (224 * 0.0625 = 14.000m)
  dual.box(cx - 4, 221, cz - 4, cx + 3, 221, cz + 3, pal.brassWarm, 'brass');
  dual.box(cx - 1, 222, cz - 1, cx, 223, cz, pal.brassWarm, 'brass');

  // 8. Dry Closed-Shell Customs Forecourt Fountain Basin (fc_customs_forecourt_fountain)
  // Centered on X = 0 (GX = 156..227, Z = 208..246), rim at y = 15 (1.0m exact), ZERO static water!
  const fx0 = cx - 36; // 156 (-2.25m)
  const fx1 = cx + 35; // 227 (+2.25m)
  const fz0 = 208; // +5.00m
  const fz1 = 246; // +7.375m
  const fRimY = 15; // top face at (15+1)*0.0625 = 1.000m exact spillRimY
  dual.box(fx0, FLOOR_Y, fz0, fx1, fRimY, fz1, pal.ashlarWarm, 'ashlar');
  // Carve empty interior basin (y = 8..15), leaving 4-voxel thick watertight walls & solid floor at y = 7
  dual.clearBox(fx0 + 4, FLOOR_Y, fz0 + 4, fx1 - 4, fRimY, fz1 - 4);
  // Moulded overhanging ashlar coping rim + corner plinth pedestals
  dual.box(fx0 - 1, fRimY - 1, fz0 - 1, fx1 + 1, fRimY, fz0 + 4, pal.ashlarTrim, 'ashlar');
  dual.box(fx0 - 1, fRimY - 1, fz1 - 4, fx1 + 1, fRimY, fz1 + 1, pal.ashlarTrim, 'ashlar');
  dual.box(fx0 - 1, fRimY - 1, fz0 - 1, fx0 + 4, fRimY, fz1 + 1, pal.ashlarTrim, 'ashlar');
  dual.box(fx1 - 4, fRimY - 1, fz0 - 1, fx1 + 1, fRimY, fz1 + 1, pal.ashlarTrim, 'ashlar');
  // Dry central carved stone fountain pedestal & brass turn-valve spout (no water!)
  const fcz = Math.round((fz0 + fz1) * 0.5);
  dual.box(cx - 8, FLOOR_Y, fcz - 8, cx + 7, FLOOR_Y + 6, fcz + 7, pal.ashlarWarm, 'ashlar');
  dual.box(cx - 5, FLOOR_Y + 7, fcz - 5, cx + 4, FLOOR_Y + 14, fcz + 4, pal.ashlarTrim, 'ashlar');
  dual.box(cx - 7, FLOOR_Y + 15, fcz - 7, cx + 6, FLOOR_Y + 17, fcz + 6, pal.ashlarTrim, 'ashlar');
  dual.clearBox(cx - 5, FLOOR_Y + 16, fcz - 5, cx + 4, FLOOR_Y + 17, fcz + 4);
  // Brass inlet pipe & turn valve wheel (fs_customs_fountain_valve)
  dual.box(cx - 2, FLOOR_Y + 18, fcz - 2, cx + 1, FLOOR_Y + 22, fcz + 1, pal.brassWarm, 'brass');
  dual.box(cx - 4, FLOOR_Y + 12, fcz - 1, cx + 3, FLOOR_Y + 13, fcz, pal.brassWarm, 'brass');
  dual.box(cx - 1, FLOOR_Y + 12, fcz - 4, cx, FLOOR_Y + 13, fcz + 3, pal.brassWarm, 'brass');
  // Iron overflow drain grate inset into dry basin floor
  dual.box(cx + 12, FLOOR_Y - 1, fcz - 2, cx + 16, FLOOR_Y - 1, fcz + 2, pal.ironDark, 'iron');

  // Forecourt brass corner lantern bollards flanking the fountain
  for (const lx of [132, 252]) {
    dual.box(lx - 3, FLOOR_Y, 228 - 3, lx + 3, FLOOR_Y + 4, 228 + 3, pal.stonePlinth, 'stone');
    dual.box(lx - 2, FLOOR_Y + 5, 228 - 2, lx + 2, FLOOR_Y + 18, 228 + 2, pal.ironDark, 'iron');
    dual.box(lx - 3, FLOOR_Y + 19, 228 - 3, lx + 3, FLOOR_Y + 24, 228 + 3, pal.brassWarm, 'brass');
    dual.box(lx - 2, FLOOR_Y + 20, 228 - 2, lx + 2, FLOOR_Y + 23, 228 + 2, pal.lanternGlow, 'emissive_rune');
    dual.box(lx - 2, FLOOR_Y + 25, 228 - 2, lx + 2, FLOOR_Y + 26, 228 + 2, pal.ironDark, 'iron');
  }

  return { westGrid, eastGrid };
}

function buildPartNode(partName, grid, localOffset, lodLevel) {
  const gridDs = _pbDownsampleGridSmart(grid, 2);
  const h = buildCraftAssetHandle(partName, gridDs, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const node = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: partName,
    position: Object.freeze({ ...localOffset }),
    rotation: Object.freeze([0, 0, 0]),
    bounds: h.bounds,
    buffers: h.object3D.buffers,
    children: h.object3D.children,
    stats: h.stats,
    userData: {
      partName,
      localOffset: Object.freeze({ ...localOffset }),
      voxelSizeMeters: VS,
    },
  };
  return { node, handle: h, localOffset };
}

function mergeWorldBounds(partList) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const p of partList) {
    const b = p.handle.bounds;
    const o = p.localOffset;
    minX = Math.min(minX, o.x + b.min.x);
    minY = Math.min(minY, o.y + b.min.y);
    minZ = Math.min(minZ, o.z + b.min.z);
    maxX = Math.max(maxX, o.x + b.max.x);
    maxY = Math.max(maxY, o.y + b.max.y);
    maxZ = Math.max(maxZ, o.z + b.max.z);
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const pal = createPalette();
  const { westGrid, eastGrid } = buildHalfGrids(pal);

  ctx.inspectGrid?.(westGrid, 'customs_hall_west');
  ctx.inspectGrid?.(eastGrid, 'customs_hall_east');

  const westBuilt = buildPartNode('customs_hall_west', westGrid, { x: -6, y: 0, z: 0 }, lodLevel);
  const eastBuilt = buildPartNode('customs_hall_east', eastGrid, { x: 6, y: 0, z: 0 }, lodLevel);

  const builtParts = [westBuilt, eastBuilt];
  const mergedBounds = mergeWorldBounds(builtParts);

  const combinedStats = Object.freeze({
    vertexCount: westBuilt.handle.stats.vertexCount + eastBuilt.handle.stats.vertexCount,
    triangleCount: westBuilt.handle.stats.triangleCount + eastBuilt.handle.stats.triangleCount,
    quadCount: westBuilt.handle.stats.quadCount + eastBuilt.handle.stats.quadCount,
    rawExposedFaceCount:
      westBuilt.handle.stats.rawExposedFaceCount + eastBuilt.handle.stats.rawExposedFaceCount,
    drawCalls: westBuilt.handle.stats.drawCalls + eastBuilt.handle.stats.drawCalls,
    solidVoxels: westBuilt.handle.stats.solidVoxels + eastBuilt.handle.stats.solidVoxels,
    hasBakedAO: true,
    voxelSizeMeters: VS,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: 'v3_mastercraft',
    bounds: mergedBounds,
    buffers: [],
    children: [westBuilt.node, eastBuilt.node],
    stats: combinedStats,
    userData: {
      assetId: id,
      kitId,
      craftTier: 'v3_mastercraft',
      voxelSizeMeters: VS,
      hasBakedAO: true,
      frontageSpec,
    },
    disposed: false,
    getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const child of (node.children ?? [])) {
          const hit = walk(child);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    },
    dispose() {
      this.disposed = true;
      westBuilt.handle.dispose();
      eastBuilt.handle.dispose();
      this.children.length = 0;
    },
  };

  const parts = Object.freeze([
    Object.freeze({
      name: 'customs_hall_west',
      localOffset: Object.freeze({ x: -6, y: 0, z: 0 }),
      bounds: westBuilt.handle.bounds,
      stats: westBuilt.handle.stats,
      node: westBuilt.node,
    }),
    Object.freeze({
      name: 'customs_hall_east',
      localOffset: Object.freeze({ x: 6, y: 0, z: 0 }),
      bounds: eastBuilt.handle.bounds,
      stats: eastBuilt.handle.stats,
      node: eastBuilt.node,
    }),
  ]);

  return {
    assetId: id,
    entryId,
    kitId,
    craftTier: 'v3_mastercraft',
    voxelSizeMeters: VS,
    object3D,
    bounds: mergedBounds,
    stats: combinedStats,
    parts,
    metadata: moduleMeta,
    moduleMeta,
    spec,
    dryHydraulic: true,
    hasKineticParts: false,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    glassPanes: Object.freeze([]),
    clothParts: Object.freeze([]),
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[24,14,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":9.6,"hz":6.4,"floorY":0,"ceiling":11.9}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
