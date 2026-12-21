/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc11_module.js
 * MC-11: 4m-Bay Lower Town Arcaded Shophouse (Pilot Port Hydro Megacity Stage-3 Kit).
 *
 * High-craft 0.0625m micro-voxel assembly (12m x 10m x 12m, 192 x 192 x 160 voxels):
 *  - Ground floor (4.5m story): 3-bay sandstone ashlar covered arcade colonnade
 *    (archRing + steppedPier), recessed timber shopfronts, walkable entrance (2.0m x 2.75m),
 *    and interior switchback stair (0.1875m rise x 0.375m run) to 2F.
 *  - Upper 2nd floor (3.5m height, eave at 8.25m): overhanging ivory plaster and
 *    dark oak half-timber jetty on carved corbels, wrought-iron shop sign bracket,
 *    and shuttered windowBay openings.
 *  - Roof: steep 36-degree warm terracotta tile gable roof (lockRoof) with street-facing
 *    dormer window and stone chimney stack peaking at 12.0m.
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - dryHydraulic: false, hasKineticParts: false, zero static water voxels.
 *  - Canonical semantic material keys only (stone, ashlar, plaster, timber, tile, iron, brass, emissive_rune).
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
    stairStepRiseM: 0.1875,
    stairStepRunM: 0.375,
  }),
  semanticMaterials: Object.freeze({
    stone: 'Street foundation plinth, interior stone flagstones, and rear masonry base',
    ashlar: 'Warm sandstone ashlar 3-bay arcade piers, arch rings, spandrels, and chimney stack',
    plaster: 'Warm ivory lime plaster overhanging 2nd-floor jetty and dormer cheeks',
    timber: 'Dark oak half-timber framing, corbel brackets, recessed shopfronts, counters, shutters, and interior stairs',
    tile: 'Warm terracotta roof tiles (0xa84f38..0xc26346) on 36-degree gable roof and dormer',
    iron: 'Wrought-iron shop sign bracket, arcade lantern frame, counter hinges, and chimney cowl',
    brass: 'Hanging shop sign emblem, arcade lantern cap, and ridge finial',
    emissive_rune: 'Warm amber lit shopfront windows, 2F shuttered windows, dormer glass, and hanging arcade lantern',
  }),
  interactionSockets,
  megacitySpec,
  atomicSpec,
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
  moduleMeta,
});

function createPalette() {
  return {
    stone: paint('ashlar', 0x727579),
    darkStone: paint('ashlar', 0x565a5f),
    sandstone: paint('ashlar', 0xb99f7c),
    trimSandstone: paint('ashlar', 0xcfb998),
    jointSandstone: paint('ashlar', 0x7a6850),
    plaster: paint('plaster', 0xe6decb),
    timber: paint('timber', 0x6c4629),
    darkTimber: paint('timber', 0x482e1b),
    shutterTimber: paint('timber', 0x3f5448),
    tile: paint('tile', 0xb4583e),
    ridgeTile: paint('tile', 0x9c4630),
    iron: paint('metal', 0x393e45),
    brass: paint('metal', 0xc89e48),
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
  // Dressed sandstone arcade promenade paving & street curb (z = 114..159)
  g.box(0, yFloor1, 114, DIM_X - 1, yFloor1, DIM_Z - 1, pal.sandstone, 'ashlar');
  g.box(0, yFloor1, DIM_Z - 4, DIM_X - 1, yFloor1, DIM_Z - 1, pal.trimSandstone, 'ashlar');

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

  // Side walls extending forward to support arcade corner piers (with side arch openings)
  g.box(x0, yFloor1 + 1, zShopFront, x0 + 8, yFloor2 - 1, zArcade, pal.sandstone, 'ashlar');
  g.box(x1 - 8, yFloor1 + 1, zShopFront, x1, yFloor2 - 1, zArcade, pal.sandstone, 'ashlar');
  // Carve walk-through side arcade arches (z = 122..140, y = 5..54) so pedestrians walk through laterally!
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
  // Carve the 3 semicircular arcade arch openings (centers at x = 36, 96, 156; radius = 20, spring = 44)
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
  retagRegionMaterial(g, 0, yFloor1 + 1, zArcade - 8, DIM_X - 1, yFloor2, DIM_Z - 1, 'stone', 'ashlar');
  retagRegionMaterial(g, 0, yFloor1 + 1, 0, DIM_X - 1, yFloor2, zBack + 6, 'stone', 'ashlar');

  // Ground-floor horizontal dressed ashlar cornice band (y = 73..75)
  g.box(x0 - 1, yFloor2 - 3, zBack - 1, x1 + 1, yFloor2 - 1, zArcade + 2, pal.trimSandstone, 'ashlar');
  g.clearBox(x0 + 6, yFloor2 - 3, zBack + 6, x1 - 6, yFloor2 - 1, zShopFront - 6);
  g.clearBox(x0 + 9, yFloor2 - 3, zShopFront + 1, x1 - 9, yFloor2 - 1, zArcade - 7);

  // Arcade vaulted ceiling soffit timber beams (y = 71..74 between z = 114..142)
  for (const bx of [16, 40, 66, 96, 126, 152, 175]) {
    g.box(bx - 1, yFloor2 - 5, zShopFront, bx + 1, yFloor2 - 2, zArcade - 6, pal.darkTimber, 'timber');
  }
  // Hanging wrought-iron & amber arcade lantern under the center arch
  g.box(96, 62, zArcade - 12, 96, 72, zArcade - 12, pal.iron, 'iron');
  g.box(94, 55, zArcade - 14, 98, 61, zArcade - 10, pal.emissive, 'emissive_rune');
  g.box(93, 54, zArcade - 15, 99, 54, zArcade - 9, pal.iron, 'iron');
  g.box(93, 61, zArcade - 15, 99, 62, zArcade - 9, pal.brass, 'brass');

  // Recessed Center Shop Entrance (2.0m wide x 2.75m tall = 32 x 44 vox)
  const doorX = 96;
  const doorHalfW = 16; // 32 vox = 2.0 m
  const doorH = 44;     // 44 vox = 2.75 m
  g.clearBox(doorX - doorHalfW, yFloor1 + 1, zShopFront - 8, doorX + doorHalfW, yFloor1 + doorH, zShopFront + 2);
  g.box(doorX - doorHalfW, yFloor1 + 1, zShopFront - 5, doorX - doorHalfW + 2, yFloor1 + doorH, zShopFront - 1, pal.darkTimber, 'timber');
  g.box(doorX + doorHalfW - 2, yFloor1 + 1, zShopFront - 5, doorX + doorHalfW, yFloor1 + doorH, zShopFront - 1, pal.darkTimber, 'timber');
  g.box(doorX - doorHalfW, yFloor1 + doorH - 2, zShopFront - 5, doorX + doorHalfW, yFloor1 + doorH, zShopFront - 1, pal.darkTimber, 'timber');
  g.clearBox(doorX - doorHalfW + 3, yFloor1 + 1, zShopFront - 8, doorX + doorHalfW - 3, yFloor1 + doorH - 3, zShopFront + 2);

  // West & East Recessed Timber Shopfront Display Windows + Oak Counters
  for (const sx of [36, 156]) {
    // Timber window surround & lit shop display glass
    g.clearBox(sx - 18, yFloor1 + 16, zShopFront - 7, sx + 18, yFloor1 + 42, zShopFront + 2);
    g.box(sx - 18, yFloor1 + 16, zShopFront - 4, sx + 18, yFloor1 + 42, zShopFront - 4, pal.emissive, 'emissive_rune');
    // Dark oak mullions & transom
    for (const mx of [sx - 18, sx - 6, sx + 6, sx + 18]) {
      g.box(mx, yFloor1 + 16, zShopFront - 3, mx + 1, yFloor1 + 42, zShopFront - 2, pal.darkTimber, 'timber');
    }
    g.box(sx - 18, yFloor1 + 29, zShopFront - 3, sx + 18, yFloor1 + 30, zShopFront - 2, pal.darkTimber, 'timber');
    g.box(sx - 19, yFloor1 + 42, zShopFront - 4, sx + 19, yFloor1 + 44, zShopFront + 1, pal.darkTimber, 'timber');
    // Projecting oak merchant display counter under the shopfront window
    g.box(sx - 19, yFloor1 + 1, zShopFront - 1, sx + 19, yFloor1 + 14, zShopFront + 7, pal.timber, 'timber');
    g.box(sx - 20, yFloor1 + 15, zShopFront - 1, sx + 20, yFloor1 + 16, zShopFront + 9, pal.darkTimber, 'timber');
    // Iron counter corner straps
    g.box(sx - 19, yFloor1 + 2, zShopFront + 7, sx - 18, yFloor1 + 14, zShopFront + 7, pal.iron, 'iron');
    g.box(sx + 18, yFloor1 + 2, zShopFront + 7, sx + 19, yFloor1 + 14, zShopFront + 7, pal.iron, 'iron');
  }

  // Interior Shop Goods Shelving (west wall) & Switchback Oak Staircase (0.1875m rise x 0.375m run = 3 x 6 vox)
  g.box(x0 + 7, yFloor1 + 1, 28, x0 + 15, yFloor1 + 38, 92, pal.timber, 'timber');
  for (const sy of [12, 22, 32]) {
    g.clearBox(x0 + 9, sy, 31, x0 + 15, sy + 7, 89);
  }
  // Flight 1: 12 steps along east wall going south->north (rise = 3 vox = 0.1875m, run = 6 vox = 0.375m)
  for (let s = 0; s < 12; s += 1) {
    const syTop = yFloor1 + (s + 1) * 3;
    const sz0 = 98 - (s + 1) * 6;
    const sz1 = sz0 + 5;
    g.box(x1 - 24, syTop - 2, sz0, x1 - 7, syTop, sz1, pal.timber, 'timber');
  }
  // Mid-landing at y = yFloor1 + 36 = 40 (z = 16..26, x = x1 - 24..x1 - 7)
  g.box(x1 - 24, yFloor1 + 34, zBack + 6, x1 - 7, yFloor1 + 36, 26, pal.darkTimber, 'timber');
  // Flight 2: 12 steps along north interior wall going east->west up to yFloor2 (76)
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
  const uz1 = 153; // Overhangs arcade front z=148 by 5 vox (0.3125m jetty!)

  // Carved oak jetty corbel brackets along street front (z = 148..153, y = 70..76)
  for (let cx = 10; cx <= 182; cx += 12) {
    g.box(cx - 1, 74, zArcade, cx + 1, 76, uz1, pal.darkTimber, 'timber');
    g.box(cx - 1, 71, zArcade, cx + 1, 73, uz1 - 2, pal.darkTimber, 'timber');
  }

  // Warm ivory lime plaster 2F walls
  g.box(ux0, yFloor2 + 1, uz0, ux1, yEave, uz1, pal.plaster, 'plaster');
  g.clearBox(ux0 + 6, yFloor2 + 1, uz0 + 6, ux1 - 6, yEave - 1, uz1 - 6);

  // Exposed dark oak half-timber horizontal beams (jetty sill, mid rail, top eave plate)
  for (const ty of [yFloor2 + 1, yFloor2 + 27, yEave - 2]) {
    g.box(ux0 - 1, ty, uz0 - 1, ux1 + 1, ty + 2, uz0 + 1, pal.darkTimber, 'timber');
    g.box(ux0 - 1, ty, uz1 - 1, ux1 + 1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux0 - 1, ty, uz0 - 1, ux0 + 1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
    g.box(ux1 - 1, ty, uz0 - 1, ux1 + 1, ty + 2, uz1 + 1, pal.darkTimber, 'timber');
  }
  // Vertical half-timber bay posts aligned with 4m structural module
  for (const tx of [ux0, 66, 126, ux1]) {
    g.box(tx - 1, yFloor2 + 1, uz0 - 1, tx + 1, yEave, uz0 + 1, pal.darkTimber, 'timber');
    g.box(tx - 1, yFloor2 + 1, uz1 - 1, tx + 1, yEave, uz1 + 1, pal.darkTimber, 'timber');
  }
  for (const tz of [uz0, 46, 82, 118, uz1]) {
    g.box(ux0 - 1, yFloor2 + 1, tz - 1, ux0 + 1, yEave, tz + 1, pal.darkTimber, 'timber');
    g.box(ux1 - 1, yFloor2 + 1, tz - 1, ux1 + 1, yEave, tz + 1, pal.darkTimber, 'timber');
  }
  // Diagonal timber knee braces flanking the 3 street bays
  for (const bx of [ux0 + 2, 68, 128]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(bx + k, yEave - 12 + k, uz1, bx + k + 1, yEave - 11 + k, uz1 + 1, pal.darkTimber, 'timber');
    }
  }

  // Shuttered lit 2F windows via VoxelV3SurfaceCraft.windowBay
  for (const wx of bayCenters) {
    windowBay(g, wx, yFloor2 + 16, uz1, pal.darkTimber, pal.shutterTimber, 1);
  }
  windowBay(g, 56, yFloor2 + 16, uz0, pal.darkTimber, pal.shutterTimber, -1);
  windowBay(g, 136, yFloor2 + 16, uz0, pal.darkTimber, pal.shutterTimber, -1);
  remapMaterialKey(g, 'emissive_glass', 'emissive_rune');
  retagRegionMaterial(g, ux0, yFloor2 + 10, uz1 - 3, ux1, yEave - 2, uz1 + 5, 'stone', 'timber');
  retagRegionMaterial(g, ux0, yFloor2 + 10, uz0 - 5, ux1, yEave - 2, uz0 + 3, 'stone', 'timber');

  // Wrought-iron shop sign bracket & hanging carved guild signboard at pier x = 66
  g.box(65, 84, uz1 + 1, 67, 86, DIM_Z - 1, pal.iron, 'iron');
  g.box(65, 76, uz1 + 1, 67, 84, uz1 + 2, pal.iron, 'iron');
  // Diagonal iron scroll strut
  for (let s = 0; s < 5; s += 1) {
    g.box(66, 78 + s, uz1 + 1 + s, 66, 79 + s, uz1 + 2 + s, pal.iron, 'iron');
  }
  // Hanging timber-and-brass signboard plaque
  g.box(65, 72, uz1 + 2, 67, 82, DIM_Z - 2, pal.darkTimber, 'timber');
  g.box(65, 75, uz1 + 3, 67, 79, DIM_Z - 3, pal.brass, 'brass');

  // =========================================================================
  // 4. STEEP 36-DEGREE WARM TERRACOTTA TILE GABLE ROOF (y = 132..191 => 12.0m)
  // =========================================================================
  // Half-span in Z = (153 - 10) / 2 = 71.5 vox; rise = 52 => atan(52 / 71.5) = 36.03 deg!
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

  // Tag lockRoof cover voxels as canonical 'tile' and gable walls as 'plaster'
  retagRegionMaterial(g, 0, yEave - 2, 0, DIM_X - 1, DIM_Y - 1, DIM_Z - 1, 'stone', 'tile');
  retagRegionMaterial(g, ux0, yEave, uz0 + 4, ux0 + 4, yEave + 50, uz1 - 4, 'tile', 'plaster');
  retagRegionMaterial(g, ux1 - 4, yEave, uz0 + 4, ux1, yEave + 50, uz1 - 4, 'tile', 'plaster');

  // Gable half-timber crossbeams & king posts
  for (const gx of [ux0, ux1]) {
    g.box(gx - 1, yEave + 20, uz0 + 26, gx + 1, yEave + 22, uz1 - 26, pal.darkTimber, 'timber');
    g.box(gx - 1, yEave, 81, gx + 1, yEave + 51, 83, pal.darkTimber, 'timber');
  }

  // Terracotta ridge crest cap beam along roof peak (z = 80..83)
  g.box(ux0 - 5, yEave + 53, 80, ux1 + 5, yEave + 56, 83, pal.ridgeTile, 'tile');

  // Street-facing Dormer Window centered on south roof slope (x = 78..114)
  const dx0 = 78;
  const dx1 = 114;
  const dy0 = yEave + 6;
  const dy1 = yEave + 28;
  const dzFront = 148;
  g.box(dx0, dy0, 120, dx1, dy1, dzFront, pal.plaster, 'plaster');
  g.clearBox(dx0 + 5, dy0 + 2, 122, dx1 - 5, dy1 - 3, dzFront + 1);
  // Dormer timber frame & warm lit attic window
  g.box(dx0, dy0, dzFront - 1, dx0 + 3, dy1, dzFront + 1, pal.darkTimber, 'timber');
  g.box(dx1 - 3, dy0, dzFront - 1, dx1, dy1, dzFront + 1, pal.darkTimber, 'timber');
  g.box(dx0, dy1 - 2, dzFront - 1, dx1, dy1, dzFront + 1, pal.darkTimber, 'timber');
  g.box(dx0 + 4, dy0 + 3, dzFront - 2, dx1 - 4, dy1 - 3, dzFront - 2, pal.emissive, 'emissive_rune');
  g.box(95, dy0 + 3, dzFront - 1, 96, dy1 - 3, dzFront, pal.darkTimber, 'timber');
  g.box(dx0 + 4, dy0 + 11, dzFront - 1, dx1 - 4, dy0 + 12, dzFront, pal.darkTimber, 'timber');
  // Pitched terracotta dormer gable roof
  for (let i = 0; i <= 20; i += 1) {
    const ry = dy1 + Math.round(i * 0.72);
    g.box(dx0 - 3 + i, ry, 108, dx1 + 3 - i, ry + 2, dzFront + 4, pal.tile, 'tile');
  }

  // Stone/Sandstone Chimney Stack on east roof slope reaching exact y = 191 (12.0000m)
  g.box(164, yEave + 4, 54, 180, DIM_Y - 4, 70, pal.sandstone, 'ashlar');
  g.box(162, DIM_Y - 4, 52, 182, DIM_Y - 2, 72, pal.trimSandstone, 'ashlar');
  g.clearBox(168, DIM_Y - 10, 58, 176, DIM_Y - 2, 66);
  g.box(166, DIM_Y - 1, 56, 178, DIM_Y - 1, 68, pal.iron, 'iron');
  for (const cx of [167, 177]) {
    for (const cz of [57, 67]) {
      g.box(cx, DIM_Y - 2, cz, cx, DIM_Y - 1, cz, pal.iron, 'iron');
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
