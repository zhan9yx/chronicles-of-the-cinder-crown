/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_copper_alembic_still.js
 * AT2-01 Seat 5 Standalone Atomic Furnishing Module:
 * `c6_home_copper_alembic_still` - 红铜曲颈蒸馏釜 (Hammered Copper Alembic Still).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: bluestone distillery plinth, red-brick masonry furnace hearth
 *     with open stoking firebox, warm embers & rear uninterrupted hollow iron flue pipe
 *     (registered in `spec.facilities.hearths`), hammered riveted red-copper cucurbit & onion
 *     alembic helm, sweeping copper swan-neck vapor lyne arm, dry oak-and-iron condenser tub
 *     housing a spiral copper cooling coil (ZERO baked water voxels; cavity registered in
 *     `spec.waterBasin`), brass draw-off spigot, and bare oak receiving stand.
 *  2. Zero baked pickupable goods (no baked herb bundles, firewood stacks, or glass distillate
 *     bottles); all consumables, fuel, water, and vessels attach dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) validated
 *     by `readAtomicSpec()`, zero-error floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_copper_alembic_still';

const VS = 0.016;
const DIM_X = 114;
const DIM_Y = 116;
const DIM_Z = 64;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const SURFACE_TOP_Y = 0.624; // Receiving stand top at y = 39 * 0.016m

// Dry oak condenser tub cavity surrounding the spiral copper coil (ZERO baked water voxels)
const CONDENSER_COOLING_TUB_BASIN = Object.freeze({
  id: 'alembic_condenser_cooling_tub',
  kind: 'dry_oak_condenser_cooling_barrel',
  floorY: 0.352,
  rimY: 1.008,
  waterLevelY: 0.928,
  centerMeters: Object.freeze([0.176, 0.68, 0.0]),
  sizeMeters: Object.freeze([0.352, 0.656, 0.352]),
  boundsMeters: Object.freeze({
    minX: 0.0,
    maxX: 0.352,
    minY: 0.352,
    maxY: 1.008,
    minZ: -0.176,
    maxZ: 0.176,
  }),
  inletMeters: Object.freeze({ x: 0.176, y: 1.008, z: 0.0, width: 0.16, direction: '-Y' }),
  outletMeters: Object.freeze({ x: 0.352, y: 0.384, z: 0.0, width: 0.048, direction: '+X' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'alembic_brick_furnace_hearth',
      positionMeters: Object.freeze([-0.464, 0.192, 0.0]),
      flueExitMeters: Object.freeze([-0.656, 1.248, -0.256]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'brass_spigot_valve_turn',
    kind: 'rotating_brass_valve',
    pivotMeters: [0.544, 0.784, 0.0],
    axis: 'y',
    amplitudeDeg: 90.0,
  }),
  Object.freeze({
    id: 'pressure_gauge_needle',
    kind: 'oscillating_gauge_needle',
    pivotMeters: [-0.464, 1.184, 0.288],
    axis: 'z',
    amplitudeDeg: 35.0,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '红铜曲颈蒸馏釜',
  nameEn: 'Hammered Copper Alembic Still',
  lore: '青石底座承托红砖敞口柴炉与后置铁烟管，铆接锤纹红铜蒸馏釜经鹅颈曲管连通铁箍橡木冷凝桶与螺旋铜蛇管，右侧设黄铜出液龙头与空置接液木台，静待置入草药、柴薪、冷水与接液玻璃瓶。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'brewing_artisan_workshop',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.79,
  requiresFrontAccessClearance: true,
  waterBasin: CONDENSER_COOLING_TUB_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze([
    'homestead',
    'workshop',
    'distillery',
    'copper_still',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  articulations: Object.freeze([
    Object.freeze({
      node: 'brass_spigot_valve',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 90]),
      pivot: Object.freeze([0.544, 0.784, 0.0]),
    }),
    Object.freeze({
      node: 'furnace_stoking_door',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 110]),
      pivot: Object.freeze([-0.56, 0.224, 0.288]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_alembic_front',
      actionId: 'distill_alembic_still',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_furnace_stoke',
      actionId: 'stoke_alembic_furnace',
      part: 'furnace_stoking_door',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 0.0, z: 0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_condenser_water',
      actionId: 'refill_condenser_water',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_spigot_valve',
      actionId: 'toggle_distillate_spigot',
      part: 'brass_spigot_valve',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0.0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0.0, z: 0.98 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_distillation',
      kind: 'station',
      socket: 'sock_alembic_front',
      at: Object.freeze([0.0, 0.72, 0.0]),
      domain: 'distillation',
    }),
    Object.freeze({
      id: 'input_mash_herbs',
      kind: 'input',
      socket: 'sock_alembic_front',
      at: Object.freeze([-0.464, 0.96, 0.0]),
      slots: 4,
      accepts: Object.freeze(['herb_bundle', 'fermented_mash', 'flower_petals', 'fruit_mash']),
    }),
    Object.freeze({
      id: 'fuel_firebox_wood',
      kind: 'fuel',
      socket: 'sock_furnace_stoke',
      node: 'furnace_stoking_door',
      at: Object.freeze([-0.464, 0.192, 0.18]),
      slots: 4,
      accepts: Object.freeze(['firewood', 'charcoal', 'kindling']),
    }),
    Object.freeze({
      id: 'water_condenser_tub',
      kind: 'water',
      socket: 'sock_condenser_water',
      at: Object.freeze([0.176, 1.008, 0.0]),
    }),
    Object.freeze({
      id: 'control_spigot_valve',
      kind: 'control',
      socket: 'sock_spigot_valve',
      node: 'brass_spigot_valve',
      at: Object.freeze([0.544, 0.784, 0.0]),
    }),
    Object.freeze({
      id: 'output_distillate_spirit',
      kind: 'output',
      socket: 'sock_alembic_front',
      at: Object.freeze([0.624, SURFACE_TOP_Y, 0.0]),
      slots: 2,
      accepts: Object.freeze(['distilled_spirit', 'essential_oil', 'hydrosol_flask']),
    }),
    Object.freeze({
      id: 'surface_receiving_stand',
      kind: 'surface',
      socket: 'sock_alembic_front',
      at: Object.freeze([0.624, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.28, 0.36, 0.36]),
      accepts: Object.freeze(['glass_flask', 'brandy_carboy', 'essential_oil', 'small_prop']),
    }),
  ]),
});

function createPalette() {
  return {
    bluestoneDark: paint('ashlar', 0x454c54),
    bluestone: paint('ashlar', 0x626b75),
    redBrick: paint('ashlar', 0x8a4233),
    castIron: paint('metal', 0x343840),
    copperBody: paint('metal', 0xc56b3a),
    copperBright: paint('metal', 0xdf8852),
    brassGold: paint('metal', 0xd8ad4a),
    oakHoney: paint('timber', 0x8b603b),
    cedarDark: paint('timber', 0x513621),
    dialFace: paint('plaster', 0xf0eadc),
    emberHex: 0xf47a24,
  };
}

function buildPlinthAndBrickFurnace(g, P) {
  // Stepped bluestone distillery floor plinth flush on Y = 0 (x: 6..108, y: 0..4, z: 8..56)
  g.box(6, 0, 8, 108, 4, 56, P.bluestoneDark);
  g.box(8, 4, 10, 106, 4, 54, P.bluestone);

  // Left: Cylindrical red-brick masonry furnace hearth (cx = 28, cz = 32, y = 5..35)
  lathe(g, 28, 32, [
    [5, 19.5],
    [18, 19.0],
    [33, 18.5],
  ], P.redBrick);
  lathe(g, 28, 32, [[34, 20.0], [35, 20.0]], P.bluestone);
  // Iron tension hoops around brick furnace
  lathe(g, 28, 32, [[16, 19.8], [17, 19.8]], P.castIron, MAT_METAL);
  lathe(g, 28, 32, [[31, 19.3], [32, 19.3]], P.castIron, MAT_METAL);

  // Open stoking firebox (+Z) with glowing ember bed and cast-iron arch frame
  g.clearBox(22, 8, 28, 34, 21, 53);
  g.box(21, 21, 46, 35, 23, 52, P.castIron, MAT_METAL);
  g.box(21, 8, 48, 22, 21, 51, P.castIron, MAT_METAL);
  g.box(34, 8, 48, 35, 21, 51, P.castIron, MAT_METAL);
  g.box(23, 8, 29, 33, 10, 44, P.emberHex, MAT_LAMP);

  // Rear cast-iron exhaust flue chimney connected to firebox back (x: 13..19, z: 13..19, y: 12..78)
  g.box(13, 12, 13, 19, 78, 19, P.castIron, MAT_METAL);
  g.box(12, 76, 12, 20, 78, 20, P.brassGold, MAT_METAL);
  // Horizontal breeching duct into brick furnace & uninterrupted vertical hollow flue
  g.clearBox(15, 13, 17, 24, 18, 29);
  g.clearBox(15, 14, 15, 17, 80, 17);
}

function buildCopperAlembicAndSwanNeck(g, P) {
  // Hammered red-copper cucurbit pot & onion-dome alembic helm atop furnace (cx = 28, cz = 32, y = 36..91)
  lathe(g, 28, 32, [
    [36, 15.0],
    [49, 18.0],
    [60, 12.5],
    [73, 16.0],
    [85, 9.2],
    [91, 5.2],
  ], P.copperBody, MAT_METAL);
  // Riveted brass collar flange between boiler pot and onion helm
  lathe(g, 28, 32, [[61, 14.5], [63, 14.5]], P.brassGold, MAT_METAL);
  // Front brass pressure/temperature gauge dial on helm
  g.box(25, 71, 47, 31, 77, 49, P.brassGold, MAT_METAL);
  g.box(26, 72, 49, 30, 76, 49, P.dialFace);

  // Sweeping copper swan-neck vapor lyne arm arching from helm (28,91,32) to condenser tub (68,66,32)
  strand(g, [
    [28, 91, 32],
    [33, 104, 32],
    [46, 110, 32],
    [59, 104, 32],
    [67, 86, 32],
    [68, 66, 32],
  ], P.copperBright, 2.4, MAT_METAL);
  // Brass union couplings at helm peak & condenser entry
  g.box(25, 90, 29, 31, 93, 35, P.brassGold, MAT_METAL);
  g.box(65, 64, 29, 71, 67, 35, P.brassGold, MAT_METAL);
}

function buildDryCondenserTubAndReceivingStand(g, P) {
  // Center-right: Timber stand (y = 5..19) supporting Dry Oak Condenser Barrel (cx = 68, cz = 32, y = 20..64)
  const cx = 68;
  const cz = 32;
  for (const lx of [cx - 12, cx + 9]) {
    for (const lz of [cz - 12, cz + 9]) {
      g.box(lx, 5, lz, lx + 3, 20, lz + 3, P.cedarDark);
    }
  }
  g.box(cx - 13, 18, cz - 13, cx + 13, 20, cz + 13, P.oakHoney);

  // Hollow oak stave barrel shell (y = 21..63, outer r = 14, inner r = 11 -> ZERO baked water voxels!)
  for (let y = 21; y <= 63; y += 1) {
    const isHoop = y === 25 || y === 42 || y === 59;
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      const dz = z - cz;
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        const dx = x - cx;
        const r2 = dx * dx + dz * dz;
        if (r2 > 14 * 14) continue;
        if (y >= 22 && r2 < 11 * 11) continue; // strictly empty dry interior cavity
        const fn = isHoop ? P.castIron : P.oakHoney;
        g.set(x, y, z, fn(x, y, z), isHoop ? MAT_METAL : 1);
      }
    }
  }

  // Spiral copper cooling coil descending inside the dry oak condenser barrel (y = 63..26)
  const coilPts = [];
  const turns = 3.5;
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ang = t * turns * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 7.5);
    const pz = Math.round(cz + Math.sin(ang) * 7.5);
    const py = Math.round(62 - t * 34);
    coilPts.push([px, py, pz]);
  }
  strand(g, coilPts, P.copperBright, 1.3, MAT_METAL);

  // Horizontal copper draw-off pipe & articulated brass spigot valve extending over receiving stand
  g.box(cx + 10, 48, cz - 1, 93, 50, cz + 1, P.copperBright, MAT_METAL);
  g.box(90, 47, cz - 2, 94, 51, cz + 2, P.brassGold, MAT_METAL); // spigot valve body
  g.box(91, 51, cz - 3, 93, 53, cz + 3, P.brassGold, MAT_METAL); // T-handle valve lever
  g.box(92, 44, cz - 1, 94, 47, cz + 1, P.brassGold, MAT_METAL); // downward spout nozzle

  // Right: Empty Oak Receiving Stand (x = 86..104, y = 5..38, z = 20..44 -> surfaceTopY = 0.624m)
  // ZERO baked bottles or carboys on top!
  for (const lx of [87, 101]) {
    for (const lz of [21, 41]) {
      g.box(lx, 5, lz, lx + 2, 36, lz + 2, P.cedarDark);
    }
  }
  g.box(88, 16, 22, 102, 18, 42, P.cedarDark); // lower stretcher shelf
  g.box(86, 36, 20, 104, 38, 44, P.oakHoney); // bare receiving tabletop (y <= 38 -> top at 39*0.016 = 0.624m)
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildPlinthAndBrickFurnace(g, P);
  buildCopperAlembicAndSwanNeck(g, P);
  buildDryCondenserTubAndReceivingStand(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
