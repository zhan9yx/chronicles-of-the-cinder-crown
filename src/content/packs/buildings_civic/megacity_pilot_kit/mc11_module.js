/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc11_module.js
 * MC-11: 4m-Bay Lower Town Arcaded Shophouse (Pilot Port Hydro Megacity Stage-3 Kit).
 *
 * High-craft 0.0625m micro-voxel assembly (12m x 10m x 12m, 192 x 192 x 160 voxels):
 *  - Ground floor (4.5m story): 3-bay sandstone ashlar covered arcade colonnade
 *    (archRing + steppedPier), striped canvas/timber shop awnings (>= 2.5m pedestrian
 *    clearance), deep recessed timber shopfronts with merchant wares, walkable entrance
 *    (2.0m x 2.75m), back-alley service doorway/downspout/crate alcove, and interior
 *    switchback stair (0.1875m rise x 0.375m run) to 2F.
 *  - Upper 2nd floor (3.5m height, eave at 8.25m): overhanging ivory plaster and
 *    dark oak half-timber jetty on carved corbels, projecting bracketed wooden shop sign,
 *    shuttered windowBay openings with sculpted flower boxes, stringcourse moldings,
 *    and exposed eave rafters.
 *  - Roof: steep 36-degree warm terracotta tile gable roof (lockRoof) with street-facing
 *    & rear dormers, carved gable bargeboards, and corbelled stone chimney stack peaking at 12.0m.
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - dryHydraulic: false, hasKineticParts: false, zero static water voxels.
 *  - Canonical semantic material keys only (zero matte_voxel).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, lockRoof, paint, windowBay } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-11';
export const entryId = 'mc11_lower_town_arcaded_shophouse';

const VS = 0.0625; // 1 / 16 m
const DIM_X = 192; // 12.0 m (3 structural bays of 4.0 m)
const DIM_Y = 192; // 12.0 m
const DIM_Z = 160; // 10.0 m

const SEMANTIC_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'soil',
  'glaze',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  dryHydraulic: false,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  zoneIds: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkRef: 'L07',
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 12, depth: 10, height: 12 }),
  origin: 'bottom_center',
  interiorDepth: 'FULL_INTERIOR',
  dryHydraulic: false,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_shophouse_front_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 2.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 3.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_shophouse_west_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -3.625, y: 0.25, z: 4.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.625, y: 0.25, z: 3.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -3.625, y: 0.25, z: 4.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_shophouse_east_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.625, y: 0.25, z: 4.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.625, y: 0.25, z: 3.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.625, y: 0.25, z: 4.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_shophouse_sign_plaque',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.25, z: 4.875 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.25, z: 4.625 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.25, z: 5.0 }), yaw: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.0,
  depthM: 10.0,
  storeyHeightsM: Object.freeze([4.5, 3.5, 3.75]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: 5.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.0,
      flushFace: false,
      cornerType: 'arcaded_shopfront',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: -5.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.0,
      flushFace: false,
      cornerType: 'alley_service_elevation',
    }),
    Object.freeze({
      side: 'left',
      kind: 'party_wall',
      planeCoordM: -6.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 10.0,
      flushFace: true,
      cornerType: 'flush_party_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'party_wall',
      planeCoordM: 6.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 10.0,
      flushFace: true,
      cornerType: 'flush_party_join',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_shophouse_front_door',
      portId: 'port_shophouse_front_door',
      role: 'primary_shop_entrance',
      at: Object.freeze([0.0, 0.25, 2.25]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.0,
      clearHeightM: 2.75,
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'sock_shophouse_rear_service_door',
      portId: null,
      role: 'rear_alley_service_door',
      at: Object.freeze([2.625, 0.25, -4.375]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.5,
      clearHeightM: 2.3125,
      thresholdY: 0.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_shophouse_lot',
      minX: -6.0,
      maxX: 6.0,
      minZ: -5.0,
      maxZ: 5.0,
      baseY: 0.0,
      topY: 0.25,
      profile: 'street_curb_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_arcade_sandstone',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_harbor_sandstone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.25, 4.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_jetty_timber_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([4.75, 8.25]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'plinth_basalt_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.6875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_shophouse_sign_bracket', kind: 'sign_bracket', at: Object.freeze([-1.875, 4.375, 4.875]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.375 }),
    Object.freeze({ id: 'fix_shophouse_awning_west', kind: 'awning_anchor', at: Object.freeze([-3.75, 3.125, 4.375]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.5 }),
    Object.freeze({ id: 'fix_shophouse_awning_east', kind: 'awning_anchor', at: Object.freeze([3.75, 3.125, 4.375]), normal: Object.freeze([0, 0, 1]), clearanceM: 2.5 }),
    Object.freeze({ id: 'fix_shophouse_arcade_lantern_center', kind: 'lantern', at: Object.freeze([0.0, 3.875, 3.5]), normal: Object.freeze([0, -1, 0]), clearanceM: 3.25 }),
    Object.freeze({ id: 'fix_shophouse_rear_downspout', kind: 'drain_scupper', at: Object.freeze([-4.8125, 8.25, -4.5]), normal: Object.freeze([0, 0, -1]), clearanceM: 0.0 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_shophouse_front_door',
      kind: 'door',
      socket: 'sock_shophouse_front_door',
      at: Object.freeze([0.0, 0.25, 2.25]),
    }),
    Object.freeze({
      id: 'port_shophouse_west_counter',
      kind: 'counter',
      socket: 'sock_shophouse_west_counter',
      at: Object.freeze([-3.625, 0.25, 2.75]),
    }),
    Object.freeze({
      id: 'port_shophouse_east_counter',
      kind: 'counter',
      socket: 'sock_shophouse_east_counter',
      at: Object.freeze([3.625, 0.25, 2.75]),
    }),
    Object.freeze({
      id: 'port_shophouse_sign_plaque',
      kind: 'text',
      socket: 'sock_shophouse_sign_plaque',
      at: Object.freeze([-2.0, 4.75, 4.875]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '四米模数下城商铺骑楼',
  nameEn: '4m-Bay Lower Town Arcaded Shophouse',
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  zoneIds: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkRef: 'L07',
  nominalSizeM: Object.freeze([12, 10, 12]),
  voxelSizeMeters: VS,
  dryHydraulic: false,
  hasKineticParts: false,
  hasBakedWaterVoxels: false,
  interiorDepth: 'FULL_INTERIOR',
  architectureMetricsM: Object.freeze({
    bayModuleM: 4.0,
    bayCount: 3,
    footprintX: 12.0,
    footprintZ: 10.0,
    peakHeightY: 12.0,
    groundStoryHeightM: 4.5,
    upperStoryHeightM: 3.5,
    eaveHeightM: 8.25,
    roofPitchDeg: 36.0,
    doorWidthM: 2.0,
    doorHeightM: 2.75,
    awningClearanceM: 2.5,
    stairStepRiseM: 0.1875,
    stairStepRunM: 0.375,
  }),
  semanticMaterials: Object.freeze({
    stone: 'Street foundation plinth, weathered lower sockle, interior stone flagstones, and rear splash block',
    ashlar: 'Warm sandstone ashlar 3-bay arcade piers, arch rings, spandrels, corner quoins, and chimney stack',
    plaster: 'Warm ivory lime plaster overhanging 2nd-floor jetty and dormer cheeks',
    timber: 'Dark oak half-timber framing, corbel brackets, recessed shopfronts, counters, shutters, exposed rafters, and interior stairs',
    tile: 'Warm terracotta roof tiles (0xa84f38..0xc26346) on 36-degree gable roof, dormers, and chimney pots',
    iron: 'Wrought-iron scrolled shop sign bracket, arcade lantern frames, rear rainwater downspout, hinges, and chimney cowl',
    brass: 'Hanging shop sign emblem, merchant counter scales, arcade lantern caps, and ridge finials',
    fabric: 'Striped crimson-and-cream canvas storefront awnings and folded merchant cloth bolts',
    foliage: 'Sculpted leafy flower-box greenery and blossoms beneath 2F and dormer windows',
    soil: 'Potting earth inside timber window flower boxes',
    glaze: 'Glazed ceramic merchant amphorae and spice jars on display counter',
    emissive_rune: 'Warm amber lit shopfront windows, fanlight transom, 2F shuttered windows, dormer glass, and hanging arcade lanterns',
  }),
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'lower_town_arcaded_shophouse',
  name: '四米模数下城商铺骑楼',
  nameEn: '4m-Bay Lower Town Arcaded Shophouse',
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneIds: moduleMeta.zoneIds,
  landmarkRef: 'L07',
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -6.0, y: 0.0, z: -5.0 }),
    max: Object.freeze({ x: 6.0, y: 12.0, z: 5.0 }),
  }),
  dryHydraulic: false,
  hasKineticParts: false,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
  moduleMeta,
});

function createPalette() {
  return {
    stone: paint('ashlar', 0x6f7378, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04 }),
    darkStone: paint('ashlar', 0x52575d, { plane: 'xy', courseH: 5, blockW: 14, variance: 0.045 }),
    darkStoneSide: paint('ashlar', 0x52575d, { plane: 'zy', courseH: 5, blockD: 14, variance: 0.045 }),
    sandstone: paint('ashlar', 0xb99f7c, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.045 }),
    sandstoneSide: paint('ashlar', 0xb99f7c, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.045 }),
    sandstoneDeck: paint('ashlar', 0xb59c7c, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.04 }),
    trimSandstone: paint('ashlar', 0xd1bc9b, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.035 }),
    trimSandstoneSide: paint('ashlar', 0xd1bc9b, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.035 }),
    jointSandstone: paint('ashlar', 0x77654d, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.03 }),
    plaster: paint('plaster', 0xe6decb, { plane: 'xy', variance: 0.02 }),
    plasterSide: paint('plaster', 0xe6decb, { plane: 'zy', variance: 0.02 }),
    timber: paint('timber', 0x6c4629),
    darkTimber: paint('timber', 0x462c19),
    crateTimber: paint('timber', 0x855e3b),
    shutterTimber: paint('timber', 0x3b5246),
    tile: paint('tile', 0xb4583e),
    ridgeTile: paint('tile', 0x94402b),
    iron: paint('metal', 0x353b42),
    brass: paint('metal', 0xcfa34c),
    awningRed: paint('silk', 0x9b392e),
    awningCream: paint('silk', 0xdfd2b8),
    clothBlue: paint('silk', 0x3a5574),
    clothOchre: paint('silk', 0xc28e36),
    glazeTeal: paint('glaze', 0x4b7779),
    glazeAmber: paint('glaze', 0xa76135),
    leafDark: paint('fur', 0x365b31),
    leafBright: paint('fur', 0x4d7c3f),
    bloomCoral: paint('silk', 0xd65e48),
    bloomGold: paint('silk', 0xe5b949),
    soilDark: paint('ashlar', 0x493728, { mortar: false, variance: 0.03 }),
    emissive: 0xffcf78,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...SEMANTIC_MATERIAL_KEYS],
  });
}

function remapMaterialKey(g, fromKey, toKey) {
  const fromId = g._matIndexByKey.get(fromKey);
  if (!fromId) return;
  const toId = g._resolveMatId(toKey);
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v !== 0 && ((v >>> 24) & 0xff) === fromId) {
      cells[i] = (((toId & 0xff) << 24) | (v & 0x00ffffff)) >>> 0;
    }
  }
  if (fromKey !== toKey && !SEMANTIC_MATERIAL_KEYS.includes(fromKey)) {
    g._matIndexByKey.delete(fromKey);
    const idx = g.materialKeys.indexOf(fromKey);
    if (idx >= 0) g.materialKeys.splice(idx, 1);
  }
}

function retagRegionMaterial(g, x0, y0, z0, x1, y1, z1, fromKey, toKey) {
  const fromId = g._resolveMatId(fromKey);
  const toId = g._resolveMatId(toKey);
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = ax; x <= bx; x += 1) {
        const v = g.cells[row + x];
        if (v !== 0 && ((v >>> 24) & 0xff) === fromId) {
          g.cells[row + x] = (((toId & 0xff) << 24) | (v & 0x00ffffff)) >>> 0;
        }
      }
    }
  }
}

function addWindowFlowerBox(g, cx, ySill, zFront, halfW, pal) {
  // Timber flower box supported on twin oak brackets under 2F/dormer window sill
  g.box(cx - halfW + 1, ySill - 6, zFront + 1, cx - halfW + 2, ySill - 4, zFront + 3, pal.darkTimber, 'timber');
  g.box(cx + halfW - 2, ySill - 6, zFront + 1, cx + halfW - 1, ySill - 4, zFront + 3, pal.darkTimber, 'timber');
  g.box(cx - halfW, ySill - 4, zFront + 1, cx + halfW, ySill, zFront + 5, pal.timber, 'timber');
  g.box(cx - halfW, ySill - 4, zFront + 5, cx + halfW, ySill - 4, zFront + 5, pal.darkTimber, 'timber');
  g.box(cx - halfW + 1, ySill - 1, zFront + 2, cx + halfW - 1, ySill, zFront + 4, pal.soilDark, 'soil');
  // Layered sculpted foliage mounds + blossoms (organic height undulation, zero random confetti)
  for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
    const waveH = 2 + Math.round(1.4 * Math.sin(dx * 0.55 + cx * 0.1) + 0.8 * Math.cos(dx * 0.9));
    const leafCol = ((dx + cx) & 2) === 0 ? pal.leafBright : pal.leafDark;
    g.box(cx + dx, ySill + 1, zFront + 2, cx + dx, ySill + Math.max(1, waveH), zFront + 5, leafCol, 'foliage');
    if (Math.abs(dx) % 5 === 1 && zFront + 6 < DIM_Z) {
      // Cascading ivy tip over planter rim
      g.box(cx + dx, ySill - 2, zFront + 6, cx + dx, ySill + 1, zFront + 6, pal.leafDark, 'foliage');
    }
    if (Math.abs(dx) % 4 === 2) {
      const bloom = ((dx + cx) & 4) === 0 ? pal.bloomCoral : pal.bloomGold;
      g.set(cx + dx, ySill + Math.max(2, waveH + 1), zFront + 4, bloom, 'foliage');
    }
  }
}

function addStripedAwning(g, x0, x1, zWall, yTop, yFrontBottom, depth, pal) {
  // Sloped striped canvas shopfront awning with timber headbeam, scalloped valance & wrought-iron struts
  // yFrontBottom >= 44 guarantees >= 2.50m clear pedestrian headroom above arcade pavement y = 4!
  g.box(x0 - 1, yTop, zWall + 1, x1 + 1, yTop + 1, zWall + 2, pal.darkTimber, 'timber');
  for (let d = 1; d <= depth; d += 1) {
    const t = d / depth;
    const yRow = Math.round(yTop - (yTop - (yFrontBottom + 2)) * t);
    const zPos = zWall + d;
    if (zPos >= DIM_Z) break;
    for (let x = x0; x <= x1; x += 1) {
      const stripe = Math.floor((x - x0) / 4) % 2 === 0;
      const col = stripe ? pal.awningRed : pal.awningCream;
      g.box(x, yRow, zPos, x, yRow + 1, zPos, col, 'fabric');
    }
    // Side awning valance cheeks
    g.box(x0, yRow - 2, zPos, x0, yRow, zPos, pal.awningRed, 'fabric');
    g.box(x1, yRow - 2, zPos, x1, yRow, zPos, pal.awningRed, 'fabric');
  }
  const zTip = Math.min(DIM_Z - 1, zWall + depth);
  // Front scalloped cloth valance skirt staying strictly >= yFrontBottom (y >= 44)
  for (let x = x0; x <= x1; x += 1) {
    const stripe = Math.floor((x - x0) / 4) % 2 === 0;
    const scallop = ((x - x0) % 4 === 0 || (x - x0) % 4 === 3) ? 1 : 0;
    g.box(x, yFrontBottom + scallop, zTip, x, yFrontBottom + 2, zTip, stripe ? pal.awningRed : pal.awningCream, 'fabric');
  }
  // Timber roller bar & forged-iron wall struts supporting awning ends
  g.box(x0, yFrontBottom + 2, zTip - 1, x1, yFrontBottom + 2, zTip - 1, pal.darkTimber, 'timber');
  for (const sx of [x0 + 1, x1 - 1]) {
    for (let k = 0; k < depth - 1; k += 1) {
      const sy = Math.round(yFrontBottom + 1 + ((yTop - 6) - (yFrontBottom + 1)) * (1 - k / depth));
      g.set(sx, sy, zWall + 1 + k, pal.iron, 'iron');
    }
  }
}

function buildShophouseGrid(pal) {
  const g = createSemanticGrid(DIM_X, DIM_Y, DIM_Z);

  const yFloor1 = 4;    // 0.25 m street plinth top
  const yFloor2 = 76;   // 4.75 m (4.5 m ground-floor story height = 72 vox)
  const yEave = 132;    // 8.25 m (3.5 m upper-floor story height = 56 vox)

  // =========================================================================
  // 1. FULL 12m x 10m PLINTH & COVERED ARCADE PAVEMENT (y = 0..4)
  // =========================================================================
  g.box(0, 0, 0, DIM_X - 1, yFloor1 - 1, DIM_Z - 1, pal.darkStone, 'stone');
  g.box(0, yFloor1, 0, DIM_X - 1, yFloor1, DIM_Z - 1, pal.stone, 'stone');
  // Dressed sandstone arcade promenade paving & granite street curb (z = 114..159)
  g.box(0, yFloor1, 114, DIM_X - 1, yFloor1, DIM_Z - 1, pal.sandstoneDeck, 'ashlar');
  g.box(0, yFloor1, DIM_Z - 4, DIM_X - 1, yFloor1, DIM_Z - 1, pal.trimSandstone, 'ashlar');
  // Central doorway stone threshold runner
  g.box(78, yFloor1, 114, 114, yFloor1, DIM_Z - 5, pal.trimSandstone, 'ashlar');

  // =========================================================================
  // 2. GROUND FLOOR (y = 4..75): 3-BAY SANDSTONE ARCADE & SHOP INTERIOR
  // =========================================================================
  const x0 = 5;
  const x1 = 186;
  const zBack = 10;
  const zShopFront = 114;
  const zArcade = 148;

  // Enclosed ground-floor shop body (z = 10..114, wall thickness = 6 vox)
  g.box(x0, yFloor1 + 1, zBack, x1, yFloor2 - 1, zShopFront, pal.sandstone, 'ashlar');
  g.clearBox(x0 + 6, yFloor1 + 1, zBack + 6, x1 - 6, yFloor2 - 2, zShopFront - 6);

  // Side walls extending forward to support arcade corner piers (orthogonal zy ashlar on party walls)
  g.box(x0, yFloor1 + 1, zShopFront, x0 + 8, yFloor2 - 1, zArcade, pal.sandstoneSide, 'ashlar');
  g.box(x1 - 8, yFloor1 + 1, zShopFront, x1, yFloor2 - 1, zArcade, pal.sandstoneSide, 'ashlar');
  g.box(x0, yFloor1 + 1, zBack, x0 + 1, yFloor2 - 1, zArcade, pal.sandstoneSide, 'ashlar');
  g.box(x1 - 1, yFloor1 + 1, zBack, x1, yFloor2 - 1, zArcade, pal.sandstoneSide, 'ashlar');

  // Weathered darker stone plinth sockle wrapping ground floor base (y = 5..11 = 0.25..0.69m)
  g.box(x0, yFloor1 + 1, zBack, x1, 11, zBack + 1, pal.darkStone, 'stone');
  g.box(x0, yFloor1 + 1, zBack, x0 + 1, 11, zArcade, pal.darkStoneSide, 'stone');
  g.box(x1 - 1, yFloor1 + 1, zBack, x1, 11, zArcade, pal.darkStoneSide, 'stone');
  g.box(x0 + 6, yFloor1 + 1, zShopFront - 1, x1 - 6, 11, zShopFront, pal.darkStone, 'stone');

  // Alternating flush corner stone quoins on side party-wall front/rear edges (keeps join plane flush!)
  for (let qy = 12; qy < yFloor2 - 4; qy += 6) {
    const qd = (qy % 12 === 0) ? 10 : 6;
    g.box(x0, qy, zBack, x0 + 1, qy + 4, zBack + qd, pal.trimSandstoneSide, 'ashlar');
    g.box(x1 - 1, qy, zBack, x1, qy + 4, zBack + qd, pal.trimSandstoneSide, 'ashlar');
    g.box(x0, qy, zArcade - qd, x0 + 1, qy + 4, zArcade, pal.trimSandstoneSide, 'ashlar');
    g.box(x1 - 1, qy, zArcade - qd, x1, qy + 4, zArcade, pal.trimSandstoneSide, 'ashlar');
  }

  // Carve walk-through side arcade arches (z = 122..140, y = 5..54) so pedestrians walk through laterally
  g.clearBox(x0 - 1, yFloor1 + 1, 122, x0 + 9, 44, 140);
  g.clearBox(x1 - 9, yFloor1 + 1, 122, x1 + 1, 44, 140);
  for (let dz = -9; dz <= 9; dz += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, 81 - dz * dz)));
    if (h > 0) {
      g.clearBox(x0 - 1, 44, 131 + dz, x0 + 9, 44 + h, 131 + dz);
      g.clearBox(x1 - 9, 44, 131 + dz, x1 + 1, 44 + h, 131 + dz);
    }
  }

  // Front arcade spandrel wall above the 3 shop arches (y = 44..75, z = 142..149)
  g.box(x0, 44, zArcade - 6, x1, yFloor2 - 1, zArcade, pal.sandstone, 'ashlar');
  const bayCenters = [36, 96, 156];
  const archR = 20;
  const archSpring = 44;
  for (const cx of bayCenters) {
    for (let dx = -archR; dx <= archR; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
      if (h > 0) {
        g.clearBox(cx + dx, archSpring, zArcade - 8, cx + dx, archSpring + h, zArcade + 4);
      }
    }
  }

  // 4 Stepped Sandstone Arcade Piers & 3 Arch Rings along street front (z = 148)
  const frontArcade = wallFrame(g, 'front', zArcade);
  for (const px of [10, 66, 126, 181]) {
    steppedPier(frontArcade, {
      center: px,
      base: yFloor1 + 1,
      spring: archSpring,
      half: 4,
      stone: pal.sandstone,
      trim: pal.trimSandstone,
    });
    // Darker basalt base shoe at foot of each pier
    g.box(Math.max(x0, px - 6), yFloor1 + 1, zArcade - 4, Math.min(x1, px + 6), yFloor1 + 4, zArcade + 6, pal.darkStone, 'stone');
  }
  for (const cx of bayCenters) {
    archRing(frontArcade, {
      center: cx,
      spring: archSpring,
      radius: archR,
      thickness: 5,
      depth: 7,
      stone: pal.sandstone,
      joint: pal.jointSandstone,
      key: pal.trimSandstone,
    });
  }
  // Carved spandrel stone shield medallions between front arches
  for (const mx of [66, 126]) {
    g.box(mx - 3, 56, zArcade + 1, mx + 3, 64, zArcade + 2, pal.trimSandstone, 'ashlar');
    g.box(mx - 1, 58, zArcade + 2, mx + 1, 62, zArcade + 3, pal.brass, 'brass');
  }

  // Rear facade stepped corner pilasters (z = 10)
  const rearWall = wallFrame(g, 'rear', zBack);
  for (const px of [12, 96, 179]) {
    steppedPier(rearWall, {
      center: px,
      base: yFloor1 + 1,
      spring: yFloor2 - 3,
      half: 3,
      stone: pal.sandstone,
      trim: pal.trimSandstone,
    });
  }

  // Retag arcade & rear relief voxels from default 'stone' to 'ashlar'
  retagRegionMaterial(g, 0, yFloor1 + 5, zArcade - 8, DIM_X - 1, yFloor2, DIM_Z - 1, 'stone', 'ashlar');
  retagRegionMaterial(g, 0, yFloor1 + 5, 0, DIM_X - 1, yFloor2, zBack + 6, 'stone', 'ashlar');

  // Ground-floor horizontal dressed ashlar cornice band (y = 73..75)
  g.box(x0, yFloor2 - 3, zBack - 1, x1, yFloor2 - 1, zArcade + 2, pal.trimSandstone, 'ashlar');
  g.clearBox(x0 + 6, yFloor2 - 3, zBack + 6, x1 - 6, yFloor2 - 1, zShopFront - 6);
  g.clearBox(x0 + 9, yFloor2 - 3, zShopFront + 1, x1 - 9, yFloor2 - 1, zArcade - 7);

  // Arcade vaulted ceiling soffit timber beams (y = 71..74 between z = 114..142)
  for (const bx of [16, 40, 66, 96, 126, 152, 175]) {
    g.box(bx - 1, yFloor2 - 5, zShopFront, bx + 1, yFloor2 - 2, zArcade - 6, pal.darkTimber, 'timber');
  }

  // Hanging wrought-iron & amber arcade lanterns under all 3 bays (clear headroom >= 3.25m)
  for (const lx of bayCenters) {
    g.box(lx, 63, zArcade - 12, lx, 72, zArcade - 12, pal.iron, 'iron');
    g.box(lx - 2, 56, zArcade - 14, lx + 2, 62, zArcade - 10, pal.emissive, 'emissive_rune');
    g.box(lx - 3, 55, zArcade - 15, lx + 3, 55, zArcade - 9, pal.iron, 'iron');
    g.box(lx - 3, 62, zArcade - 15, lx + 3, 63, zArcade - 9, pal.brass, 'brass');
  }

  // Striped Canvas & Timber Shopfront Awnings over West & East arcade bays (hem at y = 44 => 2.50m clearance above plinth!)
  addStripedAwning(g, 16, 56, zArcade, 54, 44, 10, pal);
  addStripedAwning(g, 136, 176, zArcade, 54, 44, 10, pal);

  // Recessed Center Shop Entrance (2.0m wide x 2.75m tall = 32 x 44 vox) + Arched Fanlight Transom
  const doorX = 96;
  const doorHalfW = 16; // 32 vox = 2.0 m
  const doorH = 44;     // 44 vox = 2.75 m
  g.clearBox(doorX - doorHalfW, yFloor1 + 1, zShopFront - 8, doorX + doorHalfW, yFloor1 + doorH, zShopFront + 2);
  g.box(doorX - doorHalfW - 1, yFloor1 + 1, zShopFront - 5, doorX - doorHalfW + 2, yFloor1 + doorH + 1, zShopFront, pal.darkTimber, 'timber');
  g.box(doorX + doorHalfW - 2, yFloor1 + 1, zShopFront - 5, doorX + doorHalfW + 1, yFloor1 + doorH + 1, zShopFront, pal.darkTimber, 'timber');
  g.box(doorX - doorHalfW - 2, yFloor1 + doorH - 2, zShopFront - 5, doorX + doorHalfW + 2, yFloor1 + doorH + 1, zShopFront + 1, pal.darkTimber, 'timber');
  g.clearBox(doorX - doorHalfW + 3, yFloor1 + 1, zShopFront - 8, doorX + doorHalfW - 3, yFloor1 + doorH - 3, zShopFront + 2);
  // Warm leaded fanlight transom window directly above shop doorway lintel (y = 50..57)
  g.clearBox(doorX - 13, yFloor1 + doorH + 2, zShopFront - 6, doorX + 13, yFloor1 + doorH + 10, zShopFront + 1);
  g.box(doorX - 12, yFloor1 + doorH + 2, zShopFront - 4, doorX + 12, yFloor1 + doorH + 9, zShopFront - 4, pal.emissive, 'emissive_rune');
  for (const fx of [doorX - 6, doorX, doorX + 6]) {
    g.box(fx, yFloor1 + doorH + 2, zShopFront - 3, fx, yFloor1 + doorH + 9, zShopFront - 2, pal.darkTimber, 'timber');
  }
  g.box(doorX - 14, yFloor1 + doorH + 10, zShopFront - 4, doorX + 14, yFloor1 + doorH + 12, zShopFront + 1, pal.trimSandstone, 'ashlar');
  // Inward-swung paneled oak shop door leaf on right jamb (leaves doorway completely clear!)
  g.box(doorX + doorHalfW - 3, yFloor1 + 1, zShopFront - 22, doorX + doorHalfW - 1, yFloor1 + doorH - 4, zShopFront - 5, pal.timber, 'timber');
  g.box(doorX + doorHalfW - 4, yFloor1 + 18, zShopFront - 18, doorX + doorHalfW - 3, yFloor1 + 20, zShopFront - 16, pal.brass, 'brass');

  // West & East Deep Recessed Timber Shopfront Display Windows + Dressed Oak Counters + Merchant Wares
  for (const [idx, sx] of [[0, 36], [1, 156]]) {
    // Deep recessed display bay (6 vox deep reveal)
    g.clearBox(sx - 18, yFloor1 + 16, zShopFront - 7, sx + 18, yFloor1 + 45, zShopFront + 2);
    // Warm lit shop interior backing
    g.box(sx - 18, yFloor1 + 16, zShopFront - 6, sx + 18, yFloor1 + 44, zShopFront - 6, pal.emissive, 'emissive_rune');
    // Recessed interior display shelf silhouette inside window
    g.box(sx - 17, yFloor1 + 25, zShopFront - 5, sx + 17, yFloor1 + 26, zShopFront - 4, pal.timber, 'timber');
    // Dark oak mullions, transom & carved arched hood lintel
    for (const mx of [sx - 18, sx - 6, sx + 6, sx + 18]) {
      g.box(mx, yFloor1 + 16, zShopFront - 3, mx + 1, yFloor1 + 44, zShopFront - 2, pal.darkTimber, 'timber');
    }
    g.box(sx - 18, yFloor1 + 29, zShopFront - 3, sx + 18, yFloor1 + 30, zShopFront - 2, pal.darkTimber, 'timber');
    g.box(sx - 20, yFloor1 + 44, zShopFront - 4, sx + 20, yFloor1 + 47, zShopFront + 2, pal.darkTimber, 'timber');
    g.box(sx - 19, yFloor1 + 48, zShopFront - 2, sx + 19, yFloor1 + 49, zShopFront + 1, pal.trimSandstone, 'ashlar');
    // Projecting paneled oak merchant display counter under the shopfront window
    g.box(sx - 19, yFloor1 + 1, zShopFront - 1, sx + 19, yFloor1 + 14, zShopFront + 7, pal.timber, 'timber');
    // Recessed counter front panels for sculptural depth
    g.box(sx - 15, yFloor1 + 3, zShopFront + 7, sx - 3, yFloor1 + 12, zShopFront + 7, pal.darkTimber, 'timber');
    g.box(sx + 3, yFloor1 + 3, zShopFront + 7, sx + 15, yFloor1 + 12, zShopFront + 7, pal.darkTimber, 'timber');
    g.box(sx - 20, yFloor1 + 15, zShopFront - 1, sx + 20, yFloor1 + 16, zShopFront + 9, pal.darkTimber, 'timber');
    // Iron counter corner straps
    g.box(sx - 19, yFloor1 + 2, zShopFront + 7, sx - 18, yFloor1 + 14, zShopFront + 7, pal.iron, 'iron');
    g.box(sx + 18, yFloor1 + 2, zShopFront + 7, sx + 19, yFloor1 + 14, zShopFront + 7, pal.iron, 'iron');

    // Merchant display wares resting directly on counter top (y = yFloor1 + 17 = 21)
    if (idx === 0) {
      // West Draper Shop: stacked folded dyed cloth bolts + brass merchant scale + crate
      g.box(sx - 16, yFloor1 + 17, zShopFront + 1, sx - 8, yFloor1 + 19, zShopFront + 7, pal.clothBlue, 'fabric');
      g.box(sx - 15, yFloor1 + 20, zShopFront + 2, sx - 9, yFloor1 + 22, zShopFront + 6, pal.awningRed, 'fabric');
      g.box(sx - 14, yFloor1 + 23, zShopFront + 2, sx - 10, yFloor1 + 24, zShopFront + 6, pal.clothOchre, 'fabric');
      // Brass balance scale at counter center
      g.box(sx - 1, yFloor1 + 17, zShopFront + 4, sx + 1, yFloor1 + 17, zShopFront + 6, pal.brass, 'brass');
      g.box(sx, yFloor1 + 18, zShopFront + 5, sx, yFloor1 + 23, zShopFront + 5, pal.brass, 'brass');
      g.box(sx - 4, yFloor1 + 22, zShopFront + 5, sx + 4, yFloor1 + 22, zShopFront + 5, pal.brass, 'brass');
      g.box(sx - 5, yFloor1 + 19, zShopFront + 4, sx - 3, yFloor1 + 20, zShopFront + 6, pal.brass, 'brass');
      g.box(sx + 3, yFloor1 + 19, zShopFront + 4, sx + 5, yFloor1 + 20, zShopFront + 6, pal.brass, 'brass');
      // Wooden display goods tray
      g.box(sx + 8, yFloor1 + 17, zShopFront + 1, sx + 17, yFloor1 + 20, zShopFront + 7, pal.crateTimber, 'timber');
    } else {
      // East Spice & Ceramic Merchant: glazed ceramic amphorae, jars & wooden spice crate
      g.box(sx - 15, yFloor1 + 17, zShopFront + 2, sx - 11, yFloor1 + 23, zShopFront + 6, pal.glazeTeal, 'glaze');
      g.box(sx - 14, yFloor1 + 24, zShopFront + 3, sx - 12, yFloor1 + 26, zShopFront + 5, pal.glazeTeal, 'glaze');
      g.box(sx - 8, yFloor1 + 17, zShopFront + 3, sx - 5, yFloor1 + 22, zShopFront + 6, pal.glazeAmber, 'glaze');
      g.box(sx - 7, yFloor1 + 23, zShopFront + 4, sx - 6, yFloor1 + 24, zShopFront + 5, pal.glazeAmber, 'glaze');
      // Wooden spice bins
      g.box(sx + 2, yFloor1 + 17, zShopFront + 1, sx + 16, yFloor1 + 20, zShopFront + 7, pal.crateTimber, 'timber');
      g.box(sx + 4, yFloor1 + 20, zShopFront + 2, sx + 9, yFloor1 + 21, zShopFront + 6, pal.clothOchre, 'fabric');
      g.box(sx + 11, yFloor1 + 20, zShopFront + 2, sx + 15, yFloor1 + 21, zShopFront + 6, pal.awningRed, 'fabric');
    }
  }

  // =========================================================================
  // 2B. BACK-ALLEY (-Z) SERVICE DOORWAY, CELLAR WINDOW, DOWNSPOUT & LEAN-TO ALCOVE
  // =========================================================================
  // Back-alley recessed arched service doorway (x = 126..150, y = 5..42, z = 10..15)
  g.clearBox(126, yFloor1 + 1, zBack - 2, 150, yFloor1 + 37, zBack + 6);
  g.box(123, yFloor1 + 1, zBack - 1, 126, yFloor1 + 38, zBack + 4, pal.trimSandstone, 'ashlar');
  g.box(150, yFloor1 + 1, zBack - 1, 153, yFloor1 + 38, zBack + 4, pal.trimSandstone, 'ashlar');
  g.box(122, yFloor1 + 37, zBack - 2, 154, yFloor1 + 41, zBack + 4, pal.trimSandstone, 'ashlar');
  // Recessed planked oak service door with iron strap hinges & brass latch
  g.box(127, yFloor1 + 1, zBack + 3, 149, yFloor1 + 36, zBack + 4, pal.darkTimber, 'timber');
  for (const hy of [14, 24, 34]) {
    g.box(128, hy, zBack + 2, 144, hy + 1, zBack + 2, pal.iron, 'iron');
  }
  g.box(145, 21, zBack + 2, 147, 23, zBack + 2, pal.brass, 'brass');
  // Threshold step & compact timber rain hood over rear service door
  g.box(124, yFloor1, zBack - 5, 152, yFloor1 + 1, zBack - 1, pal.trimSandstone, 'ashlar');
  for (let d = 0; d < 6; d += 1) {
    g.box(122, yFloor1 + 44 - Math.floor(d * 0.5), zBack - 1 - d, 154, yFloor1 + 45 - Math.floor(d * 0.5), zBack - 1 - d, pal.tile, 'tile');
  }
  g.box(124, yFloor1 + 38, zBack - 4, 125, yFloor1 + 42, zBack - 1, pal.darkTimber, 'timber');
  g.box(151, yFloor1 + 38, zBack - 4, 152, yFloor1 + 42, zBack - 1, pal.darkTimber, 'timber');
  // Small back-alley iron-grilled storeroom window (x = 34..62, y = 20..38)
  g.clearBox(34, 20, zBack - 2, 62, 38, zBack + 5);
  g.box(35, 21, zBack + 4, 61, 37, zBack + 4, pal.emissive, 'emissive_rune');
  g.box(32, 18, zBack - 2, 64, 20, zBack + 3, pal.trimSandstone, 'ashlar');
  g.box(32, 38, zBack - 2, 64, 41, zBack + 3, pal.trimSandstone, 'ashlar');
  for (const gx of [40, 48, 56]) {
    g.box(gx, 21, zBack + 2, gx + 1, 37, zBack + 2, pal.iron, 'iron');
  }
  g.box(35, 29, zBack + 2, 61, 30, zBack + 2, pal.iron, 'iron');
  // Back-alley forged-iron rainwater downspout from rear eave hopper down to stone splash block
  g.box(18, yFloor1 + 2, zBack - 3, 20, yEave - 1, zBack - 1, pal.iron, 'iron');
  g.box(16, yEave - 5, zBack - 4, 22, yEave - 1, zBack - 1, pal.iron, 'iron');
  for (let cy = 22; cy <= 116; cy += 22) {
    g.box(17, cy, zBack - 3, 21, cy + 1, zBack, pal.iron, 'iron');
  }
  g.box(15, yFloor1, zBack - 7, 23, yFloor1 + 2, zBack - 1, pal.darkStone, 'stone');
  // Back-alley storage crates & iron-banded oak barrel under rear shelter
  g.box(72, yFloor1 + 1, zBack - 8, 86, yFloor1 + 14, zBack - 1, pal.crateTimber, 'timber');
  g.box(74, yFloor1 + 15, zBack - 7, 84, yFloor1 + 23, zBack - 1, pal.timber, 'timber');
  g.box(90, yFloor1 + 1, zBack - 8, 98, yFloor1 + 13, zBack - 1, pal.timber, 'timber');
  g.box(90, yFloor1 + 4, zBack - 8, 98, yFloor1 + 5, zBack - 1, pal.iron, 'iron');
  g.box(90, yFloor1 + 10, zBack - 8, 98, yFloor1 + 11, zBack - 1, pal.iron, 'iron');

  // Interior Shop Goods Shelving (west wall) & Switchback Oak Staircase (0.1875m rise x 0.375m run = 3 x 6 vox)
  g.box(x0 + 7, yFloor1 + 1, 28, x0 + 15, yFloor1 + 38, 92, pal.timber, 'timber');
  for (const sy of [12, 22, 32]) {
    g.clearBox(x0 + 9, sy, 31, x0 + 15, sy + 7, 89);
  }
  for (let s = 0; s < 12; s += 1) {
    const syTop = yFloor1 + (s + 1) * 3;
    const sz0 = 98 - (s + 1) * 6;
    const sz1 = sz0 + 5;
    g.box(x1 - 24, syTop - 2, sz0, x1 - 7, syTop, sz1, pal.timber, 'timber');
  }
  g.box(x1 - 24, yFloor1 + 34, zBack + 6, x1 - 7, yFloor1 + 36, 26, pal.darkTimber, 'timber');
  for (let s = 0; s < 12; s += 1) {
    const syTop = yFloor1 + 36 + (s + 1) * 3;
    const sx1 = (x1 - 25) - s * 6;
    const sx0 = sx1 - 5;
    g.box(sx0, syTop - 2, zBack + 6, sx1, syTop, 26, pal.timber, 'timber');
  }

  // 2nd Floor Oak Floorboard Slab & Ceiling Joists (leaving stairwell cutout over Flight 2)
  g.box(x0 + 5, yFloor2 - 1, zBack + 5, x1 - 5, yFloor2, zArcade - 2, pal.timber, 'timber');
  g.clearBox(x1 - 96, yFloor2 - 2, zBack + 6, x1 - 24, yFloor2 + 1, 27);

  // =========================================================================
  // 3. UPPER 2ND FLOOR (y = 77..132, 3.5m height): OVERHANGING PLASTER & HALF-TIMBER JETTY
  // =========================================================================
  const ux0 = 5;
  const ux1 = 186;
  const uz0 = 10;
  const uz1 = 153; // Overhangs arcade front z=148 by 5 vox (0.3125m jetty)

  // Sculpted stepped oak jetty corbel brackets along street front (z = 148..154, y = 69..76)
  for (let cx = 10; cx <= 182; cx += 12) {
    g.box(cx - 1, 74, zArcade, cx + 1, 76, uz1 + 1, pal.darkTimber, 'timber');
    g.box(cx - 1, 71, zArcade, cx + 1, 73, uz1 - 1, pal.darkTimber, 'timber');
    g.box(cx - 1, 69, zArcade, cx + 1, 70, uz1 - 3, pal.timber, 'timber');
  }
  // Moulded jetty drip stringcourse beam along street & rear
  g.box(ux0, yFloor2, uz1 - 1, ux1, yFloor2 + 2, uz1 + 2, pal.timber, 'timber');
  g.box(ux0, yFloor2, uz0 - 2, ux1, yFloor2 + 2, uz0 + 1, pal.timber, 'timber');

  // Warm ivory lime plaster 2F walls
  g.box(ux0, yFloor2 + 1, uz0, ux1, yEave, uz1, pal.plaster, 'plaster');
  g.clearBox(ux0 + 6, yFloor2 + 1, uz0 + 6, ux1 - 6, yEave - 1, uz1 - 6);
  // Orthogonal zy plaster on side party walls
  g.box(ux0, yFloor2 + 1, uz0, ux0 + 1, yEave, uz1, pal.plasterSide, 'plaster');
  g.box(ux1 - 1, yFloor2 + 1, uz0, ux1, yEave, uz1, pal.plasterSide, 'plaster');

  // Exposed dark oak half-timber horizontal beams (jetty sill, window apron rail, mid rail, top eave plate)
  for (const ty of [yFloor2 + 1, yFloor2 + 13, yFloor2 + 37, yEave - 2]) {
    g.box(ux0, ty, uz0 - 1, ux1, ty + 2, uz0 + 1, pal.darkTimber, 'timber');
    g.box(ux0, ty, uz1 - 1, ux1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux0, ty, uz0, ux0 + 1, ty + 2, uz1, pal.darkTimber, 'timber');
    g.box(ux1 - 1, ty, uz0, ux1, ty + 2, uz1, pal.darkTimber, 'timber');
  }
  // Vertical half-timber bay posts aligned with 4m structural module
  for (const tx of [ux0, 66, 126, ux1]) {
    g.box(tx - 1, yFloor2 + 1, uz0 - 1, tx + 1, yEave, uz0 + 1, pal.darkTimber, 'timber');
    g.box(tx - 1, yFloor2 + 1, uz1 - 1, tx + 1, yEave, uz1 + 1, pal.darkTimber, 'timber');
  }
  for (const tz of [uz0, 46, 82, 118, uz1]) {
    g.box(ux0, yFloor2 + 1, tz - 1, ux0 + 1, yEave, tz + 1, pal.darkTimber, 'timber');
    g.box(ux1 - 1, yFloor2 + 1, tz - 1, ux1, yEave, tz + 1, pal.darkTimber, 'timber');
  }
  // Symmetric diagonal timber knee braces flanking all 3 street bays (left & right of each bay!)
  for (const [bL, bR] of [[ux0 + 2, 64], [68, 124], [128, ux1 - 2]]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(bL + k, yEave - 12 + k, uz1, bL + k + 1, yEave - 11 + k, uz1 + 1, pal.darkTimber, 'timber');
      g.box(bR - k - 1, yEave - 12 + k, uz1, bR - k, yEave - 11 + k, uz1 + 1, pal.darkTimber, 'timber');
    }
  }
  // Rear bay diagonal timber braces
  for (const [bL, bR] of [[ux0 + 2, 64], [128, ux1 - 2]]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(bL + k, yEave - 12 + k, uz0 - 1, bL + k + 1, yEave - 11 + k, uz0, pal.darkTimber, 'timber');
      g.box(bR - k - 1, yEave - 12 + k, uz0 - 1, bR - k, yEave - 11 + k, uz0, pal.darkTimber, 'timber');
    }
  }

  // Shuttered lit 2F windows via VoxelV3SurfaceCraft.windowBay + projecting drip hoods & flower boxes
  for (const wx of bayCenters) {
    windowBay(g, wx, yFloor2 + 16, uz1, pal.darkTimber, pal.shutterTimber, 1);
    // Projecting carved timber hood over each front 2F window
    g.box(wx - 12, yFloor2 + 37, uz1, wx + 12, yFloor2 + 39, uz1 + 3, pal.darkTimber, 'timber');
    g.box(wx - 13, yFloor2 + 39, uz1 + 1, wx + 13, yFloor2 + 40, uz1 + 4, pal.timber, 'timber');
    // Lush sculpted window flower box directly beneath sill
    addWindowFlowerBox(g, wx, yFloor2 + 13, uz1, 10, pal);
  }
  windowBay(g, 56, yFloor2 + 16, uz0, pal.darkTimber, pal.shutterTimber, -1);
  windowBay(g, 136, yFloor2 + 16, uz0, pal.darkTimber, pal.shutterTimber, -1);
  remapMaterialKey(g, 'emissive_glass', 'emissive_rune');
  retagRegionMaterial(g, ux0, yFloor2 + 14, uz1 - 3, ux1, yEave - 2, uz1 + 5, 'stone', 'timber');
  retagRegionMaterial(g, ux0, yFloor2 + 14, uz0 - 5, ux1, yEave - 2, uz0 + 3, 'stone', 'timber');

  // Bold Projecting Wrought-Iron Scroll Bracket & Double-Sided Carved Oak/Brass Shop Signboard (pier x = 66, y = 58..78 => >= 3.375m clearance!)
  g.box(65, 76, zArcade + 1, 67, 78, DIM_Z - 1, pal.iron, 'iron');
  g.box(65, 64, zArcade + 1, 67, 77, zArcade + 2, pal.iron, 'iron');
  // Scrolled wrought-iron lower brace + finial scroll tip
  for (let s = 0; s < 8; s += 1) {
    g.box(66, 66 + s, zArcade + 1 + s, 66, 67 + s, zArcade + 2 + s, pal.iron, 'iron');
  }
  g.box(65, 78, DIM_Z - 2, 67, 81, DIM_Z - 1, pal.iron, 'iron');
  // Twin iron hanging rings + double-sided chamfered timber signboard with brass merchant crest
  g.box(66, 73, zArcade + 4, 66, 75, zArcade + 4, pal.iron, 'iron');
  g.box(66, 73, DIM_Z - 3, 66, 75, DIM_Z - 3, pal.iron, 'iron');
  g.box(65, 60, zArcade + 3, 67, 73, DIM_Z - 2, pal.darkTimber, 'timber');
  g.box(65, 62, zArcade + 4, 67, 71, DIM_Z - 3, pal.timber, 'timber');
  g.box(64, 64, zArcade + 5, 68, 69, DIM_Z - 4, pal.brass, 'brass');

  // =========================================================================
  // 4. STEEP 36-DEGREE WARM TERRACOTTA TILE GABLE ROOF (y = 132..191 => 12.0m)
  // =========================================================================
  lockRoof(g, {
    x0: ux0,
    x1: ux1,
    z0: uz0,
    z1: uz1,
    plate: yEave,
    rise: 52,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.tile,
    wall: pal.plaster,
    over: 5,
  });

  retagRegionMaterial(g, 0, yEave - 2, 0, DIM_X - 1, DIM_Y - 1, DIM_Z - 1, 'stone', 'tile');
  retagRegionMaterial(g, ux0, yEave, uz0 + 4, ux0 + 4, yEave + 50, uz1 - 4, 'tile', 'plaster');
  retagRegionMaterial(g, ux1 - 4, yEave, uz0 + 4, ux1, yEave + 50, uz1 - 4, 'tile', 'plaster');

  // Exposed dark-oak rafter tails & eave gutters along front (+Z) and rear (-Z) overhanging eaves
  for (let rx = ux0 + 2; rx <= ux1 - 2; rx += 8) {
    g.box(rx, yEave - 1, uz1 + 1, rx + 1, yEave + 1, uz1 + 5, pal.darkTimber, 'timber');
    g.box(rx, yEave - 1, uz0 - 5, rx + 1, yEave + 1, uz0 - 1, pal.darkTimber, 'timber');
  }
  // Forged-iron hanging eave rainwater gutters (front & rear)
  g.box(ux0 - 4, yEave, uz1 + 5, ux1 + 4, yEave + 1, uz1 + 6, pal.iron, 'iron');
  g.box(ux0 - 4, yEave, uz0 - 6, ux1 + 4, yEave + 1, uz0 - 5, pal.iron, 'iron');

  // Gable half-timber crossbeams, king posts & carved timber bargeboards on West & East gables
  for (const gx of [ux0, ux1]) {
    g.box(gx, yEave + 20, uz0 + 26, gx, yEave + 22, uz1 - 26, pal.darkTimber, 'timber');
    g.box(gx, yEave + 36, uz0 + 48, gx, yEave + 38, uz1 - 48, pal.darkTimber, 'timber');
    g.box(gx, yEave, 81, gx, yEave + 51, 83, pal.darkTimber, 'timber');
    // Diagonal timber gable verge bargeboard following roof slope
    const bx = gx === ux0 ? ux0 - 4 : ux1 + 4;
    for (let dz = 0; dz <= 72; dz += 2) {
      const gy = yEave + 2 + Math.round(52 * (1 - dz / 71.5));
      g.box(bx, gy - 2, 81 - dz, bx, gy, 82 - dz, pal.darkTimber, 'timber');
      g.box(bx, gy - 2, 81 + dz, bx, gy, 82 + dz, pal.darkTimber, 'timber');
    }
  }

  // Terracotta ridge crest cap beam + scalloped ridge tiles along roof peak (z = 80..83)
  g.box(ux0 - 5, yEave + 53, 80, ux1 + 5, yEave + 56, 83, pal.ridgeTile, 'tile');
  for (let rx = ux0 - 4; rx <= ux1 + 4; rx += 6) {
    g.box(rx, yEave + 57, 81, rx + 2, yEave + 57, 82, pal.ridgeTile, 'tile');
  }

  // Street-facing 3F Attic Dormer Window centered on south roof slope (x = 76..116)
  const dx0 = 76;
  const dx1 = 116;
  const dy0 = yEave + 6;
  const dy1 = yEave + 29;
  const dzFront = 149;
  g.box(dx0, dy0, 118, dx1, dy1, dzFront, pal.plaster, 'plaster');
  g.clearBox(dx0 + 5, dy0 + 2, 120, dx1 - 5, dy1 - 3, dzFront + 1);
  // Dormer timber frame, open shutters, sill flower box & warm lit attic window
  g.box(dx0, dy0, dzFront - 1, dx0 + 3, dy1, dzFront + 1, pal.darkTimber, 'timber');
  g.box(dx1 - 3, dy0, dzFront - 1, dx1, dy1, dzFront + 1, pal.darkTimber, 'timber');
  g.box(dx0, dy1 - 2, dzFront - 1, dx1, dy1, dzFront + 1, pal.darkTimber, 'timber');
  g.box(dx0 - 1, dy0, dzFront - 1, dx1 + 1, dy0 + 2, dzFront + 2, pal.darkTimber, 'timber');
  g.box(dx0 + 4, dy0 + 3, dzFront - 2, dx1 - 4, dy1 - 3, dzFront - 2, pal.emissive, 'emissive_rune');
  g.box(95, dy0 + 3, dzFront - 1, 96, dy1 - 3, dzFront, pal.darkTimber, 'timber');
  g.box(dx0 + 4, dy0 + 12, dzFront - 1, dx1 - 4, dy0 + 13, dzFront, pal.darkTimber, 'timber');
  // Small sculpted flower box on dormer sill
  addWindowFlowerBox(g, 96, dy0 + 1, dzFront, 9, pal);
  // Pitched terracotta dormer gable roof + brass crest finial
  for (let i = 0; i <= 21; i += 1) {
    const ry = dy1 + Math.round(i * 0.72);
    g.box(dx0 - 3 + i, ry, 108, dx1 + 3 - i, ry + 2, dzFront + 4, pal.tile, 'tile');
  }
  g.box(95, dy1 + 16, dzFront + 2, 96, dy1 + 21, dzFront + 3, pal.brass, 'brass');

  // Compact Rear Attic Loft Hatch Dormer + Timber Hoist Arm (z = 16..46, x = 80..112)
  g.box(80, yEave + 8, 16, 112, yEave + 26, 46, pal.plaster, 'plaster');
  g.box(82, yEave + 10, 15, 110, yEave + 24, 17, pal.darkTimber, 'timber');
  g.box(85, yEave + 12, 14, 107, yEave + 22, 16, pal.timber, 'timber');
  g.box(95, yEave + 12, 14, 96, yEave + 22, 14, pal.iron, 'iron');
  for (let i = 0; i <= 17; i += 1) {
    const ry = yEave + 26 + Math.round(i * 0.65);
    g.box(78 + i, ry, 12, 114 - i, ry + 2, 52, pal.tile, 'tile');
  }
  // Hoist boom projecting from rear attic gable
  g.box(95, yEave + 26, 6, 97, yEave + 28, 16, pal.darkTimber, 'timber');
  g.box(96, yEave + 21, 7, 96, yEave + 25, 8, pal.iron, 'iron');

  // Corbelled Stone/Sandstone Chimney Stack on east roof slope with twin terracotta chimney pots peaking at exact y = 191 (12.0000m)
  g.box(164, yEave + 4, 54, 180, DIM_Y - 7, 70, pal.sandstone, 'ashlar');
  g.box(162, DIM_Y - 7, 52, 182, DIM_Y - 5, 72, pal.trimSandstone, 'ashlar');
  g.clearBox(167, DIM_Y - 12, 57, 177, DIM_Y - 5, 67);
  // Twin terracotta chimney pots + iron rain cap reaching y = 191
  for (const potX of [168, 174]) {
    g.box(potX, DIM_Y - 5, 60, potX + 3, DIM_Y - 2, 63, pal.tile, 'tile');
    g.clearBox(potX + 1, DIM_Y - 4, 61, potX + 2, DIM_Y - 2, 62);
  }
  g.box(166, DIM_Y - 1, 58, 178, DIM_Y - 1, 65, pal.iron, 'iron');
  for (const cx of [167, 177]) {
    for (const cz of [59, 64]) {
      g.box(cx, DIM_Y - 4, cz, cx, DIM_Y - 1, cz, pal.iron, 'iron');
    }
  }

  // Brass finial at west gable ridge peak reaching exact y = 191 (12.0000m)
  g.box(ux0 + 2, yEave + 56, 81, ux0 + 2, DIM_Y - 1, 82, pal.brass, 'brass');
  g.box(ux0, DIM_Y - 2, 81, ux0 + 4, DIM_Y - 2, 82, pal.brass, 'brass');

  return g;
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const pal = createPalette();

  const g = buildShophouseGrid(pal);
  ctx.inspectGrid?.(g, 'root');
  const h = buildCraftAssetHandle(id, g, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });

  h.object3D.name = id;
  h.object3D.craftTier = MASTER;
  h.object3D.userData = {
    ...h.object3D.userData,
    assetId: id,
    kitId,
    entryId,
    craftTier: MASTER,
    dryHydraulic: false,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    moduleMeta,
  };
  if (typeof h.object3D.getObjectByName !== 'function') {
    h.object3D.getObjectByName = function getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of (this.children || [])) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    };
  }

  const parts = [
    {
      name: 'shophouse_body',
      role: 'structural_body',
      localOffset: { x: 0, y: 0, z: 0 },
      bounds: h.bounds,
      worldBounds: h.bounds,
      stats: h.stats,
    },
  ];

  return {
    assetId: id,
    entryId,
    kitId,
    voxelSizeMeters: VS,
    craftTier: MASTER,
    object3D: h.object3D,
    parts,
    bounds: h.bounds,
    stats: h.stats,
    spec,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    glassPanes: [],
    clothParts: [],
    groundOffsetY: 0,
    get disposed() {
      return h.disposed;
    },
    isDisposed() {
      return h.isDisposed();
    },
    dispose() {
      h.dispose();
    },
  };
}

export function buildVisual(ctx = {}) {
  const handle = build(entryId, ctx);
  if (ctx.scope?.onDispose) {
    const baseDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(baseDispose);
    handle.dispose = () => {
      cancel?.();
      baseDispose();
    };
  }
  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,12,10],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.8,"hz":4,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
