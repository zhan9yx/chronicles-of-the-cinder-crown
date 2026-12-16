/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_beeswax_candle_bench.js
 * AT2-01 Seat 1 Standalone Atomic Furnishing Module:
 * `c6_home_beeswax_candle_bench` - 蜂蜡制烛长凳工台 (Beeswax Candlemaker Bench).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: mortise-and-tenon honey-oak bench, full rear apron panel,
 *     empty lower storage shelf, articulated left supply drawer cavity with brass pull,
 *     brick-and-iron charcoal brazier hearth seat, dry hollow copper double-boiler pot cavity
 *     (ZERO baked liquid wax or water voxels; registered in `spec.waterBasin`), and twin-post
 *     cedar candle-dipping crossbar frame with bare right tabletop workspace.
 *  2. Zero baked harvestable/pickupable goods (no baked wax loaves, wick spools, or finished
 *     taper candles); all items attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_beeswax_candle_bench';

const VS = 0.015;
const DIM_X = 124;
const DIM_Y = 110;
const DIM_Z = 68;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const SURFACE_TOP_Y = 0.72; // y = 48 * 0.015m

// Dry hollow copper double-boiler melting pot cavity (ZERO baked liquid wax or water voxels)
const COPPER_MELTING_POT_BASIN = Object.freeze({
  id: 'candle_bench_copper_wax_pot_cavity',
  kind: 'dry_copper_double_boiler_cavity',
  floorY: 0.9,
  rimY: 1.05,
  waterLevelY: 1.02,
  centerMeters: Object.freeze([-0.51, 0.975, 0.0]),
  sizeMeters: Object.freeze([0.24, 0.15, 0.24]),
  boundsMeters: Object.freeze({
    minX: -0.63,
    maxX: -0.39,
    minY: 0.9,
    maxY: 1.05,
    minZ: -0.12,
    maxZ: 0.12,
  }),
  bakedWaterVoxels: 0,
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'dipping_rack_crossbar_hooks',
    kind: 'swaying_dipping_hooks',
    pivotMeters: [0.12, 1.485, 0.0],
    axis: 'x',
    amplitudeDeg: 5.0,
  }),
  Object.freeze({
    id: 'drawer_supply_left_slide',
    kind: 'sliding_wooden_drawer',
    pivotMeters: [-0.36, 0.525, 0.3],
    axis: 'z',
    travelMeters: 0.28,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '蜂蜡制烛长凳工台',
  nameEn: 'Beeswax Candlemaker Bench',
  lore: '手工榫卯暖橡木制烛工台，左侧设砖铁炭火温炉与空红铜双层熔蜡锅座，右侧立雪松双柱浸蜡横杆架与平整备料台面，下方配可拉出耗材抽屉与通透搁板，静待置入蜂蜡、棉芯与挂浸成型的长烛。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'brewing_artisan_workshop',
  functionalSlotType: 'workbench_anvil',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.59,
  requiresFrontAccessClearance: true,
  waterBasin: COPPER_MELTING_POT_BASIN,
  tags: Object.freeze([
    'homestead',
    'workshop',
    'beeswax_candles',
    'candlemaking',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 24,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drawer_supply_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivot: Object.freeze([-0.36, 0.525, 0.3]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_candlemaker_front',
      actionId: 'craft_beeswax_candles',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_left_supply_drawer',
      actionId: 'access_candlemaking_drawer',
      part: 'drawer_supply_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0.0, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_lower_shelf_front',
      actionId: 'access_lower_wax_shelf',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.12, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_candlemaking',
      kind: 'station',
      socket: 'sock_candlemaker_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      domain: 'candlemaking',
    }),
    Object.freeze({
      id: 'input_raw_beeswax',
      kind: 'input',
      socket: 'sock_candlemaker_front',
      at: Object.freeze([-0.51, 0.9, 0.0]),
      slots: 4,
      accepts: Object.freeze(['beeswax', 'wick', 'tallow', 'fragrance_oil']),
    }),
    Object.freeze({
      id: 'fuel_brazier_charcoal',
      kind: 'fuel',
      socket: 'sock_candlemaker_front',
      at: Object.freeze([-0.51, 0.765, 0.08]),
      slots: 2,
      accepts: Object.freeze(['charcoal', 'wood_fuel']),
    }),
    Object.freeze({
      id: 'output_dipped_candles',
      kind: 'output',
      socket: 'sock_candlemaker_front',
      at: Object.freeze([0.12, 1.44, 0.0]),
      slots: 4,
      accepts: Object.freeze(['candle', 'taper_candle']),
    }),
    Object.freeze({
      id: 'display_dipping_rack',
      kind: 'display',
      socket: 'sock_candlemaker_front',
      at: Object.freeze([0.12, 1.44, 0.0]),
      clearanceM: Object.freeze([0.64, 0.42, 0.24]),
      accepts: Object.freeze(['candle', 'taper_candle']),
    }),
    Object.freeze({
      id: 'surface_workbench_right',
      kind: 'surface',
      socket: 'sock_candlemaker_front',
      at: Object.freeze([0.56, SURFACE_TOP_Y, 0.0]),
      clearanceM: Object.freeze([0.36, 0.48, 0.48]),
      accepts: Object.freeze(['candle', 'candlemaking_tool', 'wax_mold', 'small_prop']),
    }),
    Object.freeze({
      id: 'storage_left_drawer',
      kind: 'storage',
      socket: 'sock_left_supply_drawer',
      node: 'drawer_supply_left',
      at: Object.freeze([-0.36, 0.525, 0.0]),
      slots: 4,
      accepts: Object.freeze(['wick', 'candlemaking_tool', 'dye_powder', 'fragrance_oil']),
    }),
    Object.freeze({
      id: 'storage_lower_shelf',
      kind: 'storage',
      socket: 'sock_lower_shelf_front',
      at: Object.freeze([0.12, 0.255, 0.0]),
      slots: 4,
      accepts: Object.freeze(['beeswax', 'wax_mold', 'candle', 'fuel_bundle']),
    }),
  ]),
});

function createPalette() {
  return {
    oakHoney: paint('timber', 0x8e633c),
    oakLight: paint('timber', 0xa6774a),
    cedarWarm: paint('timber', 0x6f4a2b),
    cedarDark: paint('timber', 0x4b311d),
    redBrick: paint('ashlar', 0x8c4636),
    castIron: paint('metal', 0x34373e),
    copperBody: paint('metal', 0xc46b3b),
    copperBright: paint('metal', 0xdc8852),
    brassGold: paint('metal', 0xd6ae4e),
    emberHex: 0xff8c2e,
  };
}

function buildBenchFrameAndDrawer(g, P) {
  // Four sturdy square oak legs resting flush on Y = 0 (x: 10..114, z: 12..56)
  for (const lx of [12, 106]) {
    for (const lz of [14, 48]) {
      g.box(lx, 0, lz, lx + 5, 43, lz + 5, P.oakHoney);
      // Iron floor-guard foot ferrule at y = 0..2
      g.box(lx, 0, lz, lx + 5, 2, lz + 5, P.castIron, MAT_METAL);
    }
    // Side lower stretchers & upper apron rails
    g.box(lx + 1, 13, 19, lx + 4, 16, 48, P.cedarWarm);
    g.box(lx + 1, 35, 19, lx + 4, 42, 48, P.cedarWarm);
  }

  // Complete rear timber back-panel (z = 14..16, y = 14..42) so back view is finished
  g.box(17, 14, 14, 106, 42, 16, P.cedarDark);

  // Empty lower storage shelf (y = 14..16 -> top at 0.255m; ZERO baked goods)
  g.box(17, 14, 17, 106, 16, 51, P.cedarWarm);
  g.box(17, 15, 51, 106, 16, 52, P.oakLight);

  // Under-bench left supply drawer housing & closed articulated front face (x = 18..58, y = 30..42)
  g.box(18, 29, 17, 58, 30, 52, P.cedarDark); // drawer runner bottom
  g.box(57, 30, 17, 59, 42, 52, P.cedarDark); // right divider wall
  g.box(19, 31, 50, 56, 41, 53, P.oakLight); // drawer front panel
  g.box(21, 32, 53, 54, 40, 53, P.oakHoney); // beveled drawer frame inset
  // Brass cup pull handle on drawer front
  g.box(34, 35, 54, 41, 37, 55, P.brassGold, MAT_METAL);

  // Right under-apron rail
  g.box(59, 36, 49, 106, 42, 52, P.cedarWarm);

  // Thick beveled honey-oak workbench tabletop (y = 43..47 -> surfaceTopY = 0.72m)
  g.box(8, 43, 10, 115, 47, 57, P.oakHoney);
  g.box(9, 47, 11, 114, 47, 56, P.oakLight);
  // Corner iron L-brackets reinforcing bench corners
  for (const bx of [8, 113]) {
    for (const bz of [10, 55]) {
      g.box(bx, 43, bz, bx + 2, 47, bz + 2, P.castIron, MAT_METAL);
    }
  }
}

function buildBrazierAndEmptyCopperPot(g, P) {
  // Left side (cx = 28, cz = 34): Brick-and-iron charcoal brazier seat (y = 48..57)
  const cx = 28;
  const cz = 34;
  g.box(cx - 11, 48, cz - 11, cx + 11, 57, cz + 11, P.redBrick);
  g.box(cx - 12, 48, cz - 12, cx + 12, 49, cz + 12, P.castIron, MAT_METAL);
  g.box(cx - 12, 56, cz - 12, cx + 12, 57, cz + 12, P.castIron, MAT_METAL);
  // Hollow brazier firebox & front draft vent with warm ember glow
  g.clearBox(cx - 7, 50, cz - 7, cx + 7, 57, cz + 7);
  g.clearBox(cx - 4, 50, cz + 7, cx + 4, 55, cz + 12);
  g.box(cx - 5, 50, cz - 5, cx + 5, 52, cz + 5, P.emberHex, MAT_LAMP);
  // Iron grate bars across front draft vent
  for (const gx of [cx - 2, cx, cx + 2]) {
    g.box(gx, 50, cz + 11, gx, 55, cz + 11, P.castIron, MAT_METAL);
  }

  // Empty Copper Double-Boiler Melting Pot seated atop brazier (y = 58..70)
  // Outer copper shell + brass rolled rim; interior strictly EMPTY (ZERO baked wax/water voxels!)
  g.box(cx - 10, 58, cz - 10, cx + 10, 69, cz + 10, P.copperBody, MAT_METAL);
  g.box(cx - 11, 69, cz - 11, cx + 11, 70, cz + 11, P.brassGold, MAT_METAL);
  g.box(cx - 8, 59, cz - 8, cx + 8, 59, cz + 8, P.copperBright, MAT_METAL); // dry inner pot floor
  g.clearBox(cx - 8, 60, cz - 8, cx + 8, 72, cz + 8); // strictly empty cavity (0 liquid voxels)
  // Twin riveted brass pot side handles
  g.box(cx - 13, 64, cz - 3, cx - 11, 67, cz + 3, P.brassGold, MAT_METAL);
  g.box(cx + 11, 64, cz - 3, cx + 13, 67, cz + 3, P.brassGold, MAT_METAL);
}

function buildDippingRackFrame(g, P) {
  // Center-right twin cedar uprights + crossbar dipping rack (x = 48..92, z = 34, y = 48..105)
  // Completely empty rack ready for dynamic candle dipping (ZERO baked candles!)
  const zMid = 34;
  for (const px of [49, 89]) {
    // Stepped wooden plinth foot
    g.box(px - 3, 48, zMid - 4, px + 3, 51, zMid + 4, P.cedarDark);
    // Upright turned-feel cedar post
    g.box(px - 2, 52, zMid - 2, px + 2, 101, zMid + 2, P.cedarWarm);
    // Brass collar rings & decorative finial cap
    g.box(px - 2, 74, zMid - 2, px + 2, 75, zMid + 2, P.brassGold, MAT_METAL);
    g.box(px - 3, 102, zMid - 3, px + 3, 105, zMid + 3, P.cedarDark);
    g.box(px - 1, 106, zMid - 1, px + 1, 107, zMid + 1, P.brassGold, MAT_METAL);
    // Diagonal wooden knee braces supporting upright posts
    g.box(px - 1, 52, zMid - 8, px + 1, 55, zMid - 3, P.oakHoney);
    g.box(px - 1, 52, zMid + 3, px + 1, 55, zMid + 8, P.oakHoney);
  }

  // Upper candle-dipping crossbar & copper hanging-hook notches (y = 97..100)
  g.box(46, 97, zMid - 1, 92, 99, zMid + 1, P.oakLight);
  // Secondary lower dipping bar rail (y = 88..89)
  g.box(51, 88, zMid - 1, 87, 89, zMid + 1, P.castIron, MAT_METAL);
  // 5 small brass dipping hooks spaced cleanly along crossbar (no baked candles hanging)
  for (let hx = 56; hx <= 84; hx += 7) {
    g.box(hx, 95, zMid, hx, 97, zMid, P.brassGold, MAT_METAL);
  }

  // Shallow dry copper drip-catch tray recessed under the dipping rack (x = 54..84, z = 25..43)
  g.box(54, 48, 25, 84, 49, 43, P.copperBody, MAT_METAL);
  g.clearBox(56, 49, 27, 82, 50, 41);

  // Bare right-hand tabletop work surface (x = 94..114) kept completely clear for dynamic props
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

  buildBenchFrameAndDrawer(g, P);
  buildBrazierAndEmptyCopperPot(g, P);
  buildDippingRackFrame(g, P);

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
