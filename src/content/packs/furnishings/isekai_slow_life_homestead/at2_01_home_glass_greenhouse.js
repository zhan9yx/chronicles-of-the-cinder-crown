/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_01_home_glass_greenhouse.js
 * AT2-01 Seat 8 Standalone Atomic Furnishing Module:
 * `c6_home_glass_greenhouse` - 田园玻璃育苗小温室 (Red-Brick and Glazed Garden Greenhouse).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: grounded flagstone floor with central terracotta walkway,
 *     red-brick dwarf foundation walls capped with bluestone coping sills, painted forest-green
 *     wrought-iron gable glazing frame with decorative ridge cresting and gilded brass finials,
 *     real transparent `glassPanes` channel across all walls, pitched roof bays, hinged front
 *     glass door (`door_greenhouse_front`), and propped-open east roof vent (`vent_roof_east`).
 *  2. Interior empty two-tier slatted cedar and honey-oak seedling benches along West and East
 *     walls with open under-bench supply racks, plus a North-center dry-carved bluestone
 *     watering cistern basin with brass swan-neck spout (STRICTLY ZERO BAKED WATER VOXELS,
 *     registered in `spec.waterBasin`).
 *  3. Strictly zero baked pickupable goods (no baked potted plants, flowers, herbs, or watering
 *     cans); all seedlings, pots, tools, and water draws bind dynamically via `atomicSpec` ports.
 *  4. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_glass_greenhouse';

const VS = 0.02; // 20mm architectural-furnishing grain
const DIM_X = 148; // 2.96m width
const DIM_Y = 128; // 2.56m height
const DIM_Z = 112; // 2.24m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.92; // Upper seedling bench staging deck (y = 46 * 0.02m)

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

// North-center dry-carved bluestone watering cistern basin (STRICTLY ZERO BAKED WATER VOXELS)
const CISTERN_WATER_BASIN = Object.freeze({
  id: 'greenhouse_north_stone_watering_cistern',
  kind: 'dry_stone_watering_cistern',
  bakedWaterVoxels: 0,
  floorY: toLocalY(8), // 0.16m dry carved stone bottom
  rimY: toLocalY(26), // 0.52m bluestone curb top
  waterLevelY: toLocalY(23), // 0.46m suggested runtime water fill plane
  centerMeters: Object.freeze([toLocalX(73.5), toLocalY(17), toLocalZ(23.5)]),
  sizeMeters: Object.freeze([+(24 * VS).toFixed(4), +(18 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
  boundsMeters: Object.freeze({
    minX: toLocalX(62),
    maxX: toLocalX(85),
    minY: toLocalY(8),
    maxY: toLocalY(26),
    minZ: toLocalZ(18),
    maxZ: toLocalZ(29),
  }),
  inlet: Object.freeze({
    x: toLocalX(73.5),
    y: toLocalY(31),
    z: toLocalZ(18),
  }),
  outlet: Object.freeze({
    x: toLocalX(83),
    y: toLocalY(9),
    z: toLocalZ(23.5),
  }),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'door_greenhouse_front_hinge',
    kind: 'hinged_glazed_door',
    node: 'door_greenhouse_front',
    pivotMeters: [-0.34, 0.76, 0.9],
    axis: 'y',
    swingDeg: 95,
  }),
  Object.freeze({
    id: 'vent_roof_east_hinge',
    kind: 'hinged_skylight_vent',
    node: 'vent_roof_east',
    pivotMeters: [0.74, 2.22, 0.22],
    axis: 'x',
    swingDeg: 35,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '田园玻璃育苗小温室',
  nameEn: 'Red-Brick and Glazed Garden Greenhouse',
  lore: '红砖矮墙与青石压顶承托深绿铁艺斜顶玻璃花房，配可开启玻璃门与顶部透气窗，室内两侧排布空置双层香杉木育苗花架与干雕石质蓄水盆，静待陈列陶盆草药与嫩绿幼苗。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'orchard_tea_greenhouse',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: 2.48,
  requiresFrontAccessClearance: true,
  waterBasin: CISTERN_WATER_BASIN,
  tags: Object.freeze([
    'homestead',
    'greenhouse',
    'gardening',
    'flowers',
    'kingdom_morningstar',
    'atomic_host',
    'at2_01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 48,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_greenhouse_front',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 95]),
      pivot: Object.freeze([-0.34, 0.76, 0.9]),
    }),
    Object.freeze({
      node: 'vent_roof_east',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 35]),
      pivot: Object.freeze([0.74, 2.22, 0.22]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_tend_seedlings_center',
      actionId: 'water_greenhouse_plants',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.38 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.54 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_greenhouse_door_front',
      actionId: 'toggle_greenhouse_door',
      part: 'door_greenhouse_front',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.44 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.58 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_roof_vent_control',
      actionId: 'adjust_greenhouse_vent',
      part: 'vent_roof_east',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.22, y: 0.0, z: 0.44 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.34, y: 0.0, z: 0.44 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.38 }) }),
      yawRad: Math.PI * 0.5,
    }),
    Object.freeze({
      id: 'sock_west_bench_storage',
      actionId: 'access_seedling_supplies',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0.0, z: 0.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.36, y: 0.0, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.38 }) }),
      yawRad: -Math.PI * 0.5,
    }),
    Object.freeze({
      id: 'sock_east_bench_storage',
      actionId: 'access_seedling_supplies',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: 0.0, z: 0.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.0, z: 0.0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.38 }) }),
      yawRad: Math.PI * 0.5,
    }),
    Object.freeze({
      id: 'sock_cistern_water_draw',
      actionId: 'draw_greenhouse_water',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.04 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.38 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_botanical_nursery',
      kind: 'station',
      socket: 'sock_tend_seedlings_center',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.0]),
      domain: 'horticulture',
    }),
    Object.freeze({
      id: 'door_front_entry',
      kind: 'door',
      socket: 'sock_greenhouse_door_front',
      node: 'door_greenhouse_front',
      at: Object.freeze([0.0, 0.76, 0.9]),
    }),
    Object.freeze({
      id: 'control_roof_vent',
      kind: 'control',
      socket: 'sock_roof_vent_control',
      node: 'vent_roof_east',
      at: Object.freeze([0.74, 2.16, 0.44]),
    }),
    Object.freeze({
      id: 'surface_west_seedling_bed',
      kind: 'surface',
      socket: 'sock_tend_seedlings_center',
      at: Object.freeze([-0.84, 0.7, -0.04]),
      clearanceM: Object.freeze([0.64, 0.56, 1.52]),
      accepts: Object.freeze(['potted_plant', 'seedling_tray', 'herb_pot', 'watering_can']),
    }),
    Object.freeze({
      id: 'surface_east_seedling_bed',
      kind: 'surface',
      socket: 'sock_tend_seedlings_center',
      at: Object.freeze([0.84, 0.7, -0.04]),
      clearanceM: Object.freeze([0.64, 0.56, 1.52]),
      accepts: Object.freeze(['potted_plant', 'seedling_tray', 'herb_pot', 'watering_can']),
    }),
    Object.freeze({
      id: 'display_west_upper_tier',
      kind: 'display',
      socket: 'sock_tend_seedlings_center',
      at: Object.freeze([-1.0, SURFACE_TOP_Y, -0.04]),
      clearanceM: Object.freeze([0.34, 0.62, 1.52]),
      accepts: Object.freeze(['botanical', 'herb', 'herb_bundle', 'claypot', 'elderflower']),
    }),
    Object.freeze({
      id: 'display_east_upper_tier',
      kind: 'display',
      socket: 'sock_tend_seedlings_center',
      at: Object.freeze([1.0, SURFACE_TOP_Y, -0.04]),
      clearanceM: Object.freeze([0.34, 0.62, 1.52]),
      accepts: Object.freeze(['botanical', 'herb', 'herb_bundle', 'claypot', 'elderflower']),
    }),
    Object.freeze({
      id: 'storage_west_under_rack',
      kind: 'storage',
      socket: 'sock_west_bench_storage',
      at: Object.freeze([-0.84, 0.24, -0.04]),
      slots: 3,
      accepts: Object.freeze(['terracotta_pot', 'seed_packet', 'fertilizer_bag', 'gardening_tool']),
    }),
    Object.freeze({
      id: 'storage_east_under_rack',
      kind: 'storage',
      socket: 'sock_east_bench_storage',
      at: Object.freeze([0.84, 0.24, -0.04]),
      slots: 3,
      accepts: Object.freeze(['terracotta_pot', 'seed_packet', 'fertilizer_bag', 'gardening_tool']),
    }),
    Object.freeze({
      id: 'water_cistern_basin',
      kind: 'water',
      socket: 'sock_cistern_water_draw',
      at: Object.freeze([0.0, 0.46, -0.65]),
    }),
  ]),
});

function createPalette() {
  return {
    cobbleGrey: paint('ashlar', 0x7a7e82),
    bluestone: paint('ashlar', 0x5c6670),
    redBrick: paint('ashlar', 0x8c4738),
    brickDark: paint('ashlar', 0x6e3529),
    ironGreen: paint('metal', 0x2f5443),
    ironGreenDark: paint('metal', 0x213d30),
    brassGold: paint('metal', 0xd6ae4e),
    cedarWarm: paint('timber', 0x8a5b36),
    oakHoney: paint('timber', 0xa67648),
    cedarDark: paint('timber', 0x5c3c24),
    glassTint: 0xa8d8de,
  };
}

function buildDwarfBrickBaseAndFloor(g, P) {
  // 1. Flagstone floor slab resting flush on Y = 0 (y = 0..2)
  g.box(6, 0, 6, 141, 2, 105, P.cobbleGrey, 'ashlar');
  // Central herringbone-tone red-brick interior garden path
  g.box(58, 2, 14, 89, 2, 105, P.brickDark, 'ashlar');
  // Bluestone entry threshold stone at South doorway
  g.box(56, 0, 99, 91, 2, 105, P.bluestone, 'ashlar');

  // 2. Red-brick dwarf knee walls (y = 3..24) enclosing North, West, East, and South flanking door
  g.box(8, 3, 8, 139, 24, 13, P.redBrick, 'ashlar'); // North wall
  g.box(8, 3, 8, 13, 24, 103, P.redBrick, 'ashlar'); // West wall
  g.box(134, 3, 8, 139, 24, 103, P.redBrick, 'ashlar'); // East wall
  g.box(8, 3, 98, 55, 24, 103, P.redBrick, 'ashlar'); // South-West dwarf wall
  g.box(92, 3, 98, 139, 24, 103, P.redBrick, 'ashlar'); // South-East dwarf wall

  // Corner rusticated brick quoins for architectural relief
  for (const qx of [7, 136]) {
    for (const qz of [7, 100]) {
      g.box(qx, 3, qz, qx + 4, 24, qz + 4, P.brickDark, 'ashlar');
    }
  }

  // Dressed bluestone coping sill along top of dwarf walls (y = 25..26)
  g.box(7, 25, 7, 140, 26, 14, P.bluestone, 'ashlar');
  g.box(7, 25, 14, 14, 26, 104, P.bluestone, 'ashlar');
  g.box(133, 25, 14, 140, 26, 104, P.bluestone, 'ashlar');
  g.box(7, 25, 97, 56, 26, 104, P.bluestone, 'ashlar');
  g.box(91, 25, 97, 140, 26, 104, P.bluestone, 'ashlar');
}

function buildGlazedIronFrameAndRoof(g, P, glassPanes) {
  // 1. Forest-green painted wrought-iron vertical posts, mullions, mid-muntins & eave ring (y = 27..80)
  const frontBackPosts = [9, 32, 55, 92, 115, 136];
  for (const px of frontBackPosts) {
    g.box(px, 27, 9, px + 2, 79, 11, P.ironGreen, MAT_METAL);
    g.box(px, 27, 100, px + 2, 79, 102, P.ironGreen, MAT_METAL);
  }
  const sidePosts = [32, 55, 78];
  for (const pz of sidePosts) {
    g.box(9, 27, pz, 11, 79, pz + 2, P.ironGreen, MAT_METAL);
    g.box(136, 27, pz, 138, 79, pz + 2, P.ironGreen, MAT_METAL);
  }

  // Horizontal mid-height muntin bar (y = 53..54) & eave ring beam (y = 78..80)
  g.box(9, 53, 9, 138, 54, 11, P.ironGreenDark, MAT_METAL);
  g.box(9, 53, 12, 11, 54, 99, P.ironGreenDark, MAT_METAL);
  g.box(136, 53, 12, 138, 54, 99, P.ironGreenDark, MAT_METAL);
  g.box(9, 53, 100, 56, 54, 102, P.ironGreenDark, MAT_METAL);
  g.box(91, 53, 100, 138, 54, 102, P.ironGreenDark, MAT_METAL);

  g.box(8, 78, 8, 139, 80, 12, P.ironGreen, MAT_METAL);
  g.box(8, 78, 99, 139, 80, 103, P.ironGreen, MAT_METAL);
  g.box(8, 78, 12, 12, 80, 99, P.ironGreen, MAT_METAL);
  g.box(135, 78, 12, 139, 80, 99, P.ironGreen, MAT_METAL);

  // 2. Articulated South Glazed Door Frame (`door_greenhouse_front`, x = 57..90, y = 3..73, z = 100..102)
  g.box(55, 3, 100, 57, 77, 102, P.ironGreenDark, MAT_METAL); // left jamb
  g.box(90, 3, 100, 92, 77, 102, P.ironGreenDark, MAT_METAL); // right jamb
  g.box(55, 72, 100, 92, 74, 102, P.ironGreen, MAT_METAL); // transom bar
  // Door stiles, bottom kick-panel & brass latch handle
  g.box(58, 3, 100, 89, 18, 101, P.ironGreenDark, MAT_METAL); // solid lower door panel
  g.box(58, 19, 100, 60, 71, 101, P.ironGreen, MAT_METAL);
  g.box(87, 19, 100, 89, 71, 101, P.ironGreen, MAT_METAL);
  g.box(58, 69, 100, 89, 71, 101, P.ironGreen, MAT_METAL);
  g.box(60, 44, 100, 87, 45, 101, P.ironGreenDark, MAT_METAL); // door mid muntin
  g.box(84, 38, 99, 86, 43, 103, P.brassGold, MAT_METAL); // brass door handle

  // 3. Pitched Gable Roof Iron Rafters (y = 81..116) & Decorative Victorian Ridge Cresting (y = 117..123)
  const roofRibXs = [9, 32, 55, 73, 92, 115, 136];
  const zMid = 55;
  const halfSpan = 45;
  const roofRise = 36;
  for (let step = 0; step <= 18; step += 1) {
    const t = step / 18;
    const dz = Math.round(t * halfSpan);
    const ry = 116 - Math.round(t * roofRise);
    const zN = zMid - dz;
    const zS = zMid + dz;
    for (const rx of roofRibXs) {
      g.box(rx, ry, zN, rx + 2, ry + 2, zN + 2, P.ironGreen, MAT_METAL);
      g.box(rx, ry, zS, rx + 2, ry + 2, zS + 2, P.ironGreen, MAT_METAL);
    }
    // Horizontal roof purlin at mid-slope
    if (step === 9) {
      g.box(9, ry, zN, 138, ry + 1, zN + 1, P.ironGreenDark, MAT_METAL);
      g.box(9, ry, zS, 138, ry + 1, zS + 1, P.ironGreenDark, MAT_METAL);
    }
    // Gable end vertical mullions on West (x = 9..11) and East (x = 136..138)
    if (step === 0 || step === 6 || step === 12) {
      g.box(9, 81, zN, 11, ry, zN + 1, P.ironGreenDark, MAT_METAL);
      g.box(9, 81, zS, 11, ry, zS + 1, P.ironGreenDark, MAT_METAL);
      g.box(136, 81, zN, 138, ry, zN + 1, P.ironGreenDark, MAT_METAL);
      g.box(136, 81, zS, 138, ry, zS + 1, P.ironGreenDark, MAT_METAL);
    }
  }

  // Propped-open East Roof Vent Sash (`vent_roof_east`, x = 94..115, z = 63..84)
  for (let s = 0; s <= 4; s += 1) {
    const vz = 63 + s * 5;
    const vy = 113 - s * 2;
    g.box(94, vy, vz, 95, vy + 1, vz + 4, P.ironGreen, MAT_METAL);
    g.box(114, vy, vz, 115, vy + 1, vz + 4, P.ironGreen, MAT_METAL);
  }
  g.box(94, 113, 63, 115, 114, 64, P.ironGreen, MAT_METAL);
  g.box(94, 105, 83, 115, 106, 84, P.ironGreen, MAT_METAL);
  g.box(104, 96, 82, 105, 105, 83, P.brassGold, MAT_METAL); // brass vent prop stay rod

  // Ridge beam, Victorian openwork cresting & brass finials (y = 116..123)
  g.box(7, 116, zMid - 1, 140, 118, zMid + 2, P.ironGreen, MAT_METAL);
  for (let fx = 12; fx <= 136; fx += 14) {
    g.box(fx, 119, zMid, fx + 1, 121, zMid + 1, P.ironGreenDark, MAT_METAL);
    if ((fx - 12) % 28 === 0) {
      g.box(fx, 122, zMid, fx + 1, 123, zMid + 1, P.brassGold, MAT_METAL);
    }
  }

  // 4. Transparent `glassPanes` channel across walls, door, gable ends, roof slopes & propped vent
  const addPane = (gx, gy, gz, rot, wCells, hCells) => {
    glassPanes.push({
      pos: [toLocalX(gx), toLocalY(gy), toLocalZ(gz)],
      rot,
      size: [+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)],
      tint: P.glassTint,
    });
  };

  // North wall (4 glazing bays)
  for (const cx of [21, 44, 74, 104, 126]) {
    const w = cx === 74 ? 34 : 20;
    addPane(cx, 53, 10, [0, Math.PI, 0], w, 50);
  }
  // South flanking walls + transom + hinged glass door pane
  addPane(21, 53, 101, [0, 0, 0], 20, 50);
  addPane(44, 53, 101, [0, 0, 0], 20, 50);
  addPane(104, 53, 101, [0, 0, 0], 20, 50);
  addPane(126, 53, 101, [0, 0, 0], 20, 50);
  addPane(73.5, 76, 101, [0, 0, 0], 32, 6);
  addPane(73.5, 44, 100.5, [0, 0, 0], 26, 50); // glazed front door pane

  // West & East walls (4 glazing bays each)
  for (const cz of [21, 44, 67, 89]) {
    addPane(10, 53, cz, [0, -Math.PI * 0.5, 0], 20, 50);
    addPane(137, 53, cz, [0, Math.PI * 0.5, 0], 20, 50);
  }

  // North & South pitched roof skylight panes + propped east vent pane
  const roofPitch = Math.atan2(roofRise, halfSpan);
  const slopeLen = Math.hypot(halfSpan, roofRise);
  const ventPitch = Math.atan2(8, 20);
  addPane(73.5, 98, 33, [Math.PI / 2 - roofPitch, 0, 0], 124, slopeLen);
  addPane(44, 98, 78, [-(Math.PI / 2 - roofPitch), 0, 0], 68, slopeLen);
  addPane(126, 98, 78, [-(Math.PI / 2 - roofPitch), 0, 0], 20, slopeLen);
  addPane(104.5, 109, 73, [-(Math.PI / 2 - ventPitch), 0, 0], 19, 22); // propped-open east skylight vent pane
}

function buildEmptyNurseryBenchesAndDryCistern(g, P) {
  // 1. Empty Two-Tier Slatted Cedar & Honey-Oak Seedling Benches (West & East; ZERO baked pots!)
  const buildBenchSide = (xOuter, xInner, upperIsWest) => {
    const xMin = Math.min(xOuter, xInner);
    const xMax = Math.max(xOuter, xInner);
    // Corner cedar posts resting on floor slab (y = 3..33)
    for (const lz of [18, 42, 66, 90]) {
      g.box(xMin, 3, lz, xMin + 2, 33, lz + 2, P.cedarDark, 'timber');
      g.box(xMax - 2, 3, lz, xMax, 33, lz + 2, P.cedarDark, 'timber');
      // Cross-bearers for lower rack & main staging deck
      g.box(xMin, 10, lz, xMax, 11, lz + 2, P.cedarWarm, 'timber');
      g.box(xMin, 32, lz, xMax, 33, lz + 2, P.cedarWarm, 'timber');
    }
    // Open slatted under-bench supply storage rack (y = 11 -> top 0.24m)
    for (let sx = xMin + 2; sx <= xMax - 2; sx += 4) {
      g.box(sx, 11, 18, sx + 1, 11, 92, P.cedarWarm, 'timber');
    }
    // Main lower slatted seedling staging deck (y = 34 -> top 0.70m)
    for (let sx = xMin; sx <= xMax; sx += 3) {
      g.box(sx, 34, 17, sx + 1, 34, 93, P.oakHoney, 'timber');
    }
    // Front edge curb lip so potted seedlings sit securely
    const lipX = upperIsWest ? xMax : xMin;
    g.box(lipX, 34, 17, lipX, 35, 93, P.cedarDark, 'timber');

    // Upper stepped seedling tier along outer wall (y = 45 -> top 0.92m = SURFACE_TOP_Y)
    const uMin = upperIsWest ? xMin : xMax - 15;
    const uMax = upperIsWest ? xMin + 15 : xMax;
    for (const lz of [18, 54, 90]) {
      g.box(uMin, 35, lz, uMin + 2, 44, lz + 2, P.cedarDark, 'timber');
      g.box(uMax - 2, 35, lz, uMax, 44, lz + 2, P.cedarDark, 'timber');
    }
    for (let sx = uMin; sx <= uMax; sx += 3) {
      g.box(sx, 45, 17, sx + 1, 45, 93, P.oakHoney, 'timber');
    }
  };

  buildBenchSide(16, 48, true); // West empty two-tier nursery bench
  buildBenchSide(131, 99, false); // East empty two-tier nursery bench

  // 2. North-Center Dry-Carved Bluestone Watering Cistern Basin (x = 58..89, z = 15..32, y = 3..26)
  // STRICTLY ZERO BAKED WATER VOXELS!
  g.box(58, 3, 15, 89, 25, 32, P.bluestone, 'ashlar');
  g.box(57, 25, 14, 90, 26, 33, P.cobbleGrey, 'ashlar'); // overhanging stone basin lip
  g.clearBox(62, 8, 18, 85, 27, 29); // deep dry carved interior cavity
  // Forged brass swan-neck wall tap & valve wheel above cistern
  g.box(72, 29, 14, 75, 32, 16, P.brassGold, MAT_METAL);
  g.box(73, 30, 16, 74, 31, 20, P.brassGold, MAT_METAL);
  g.box(73, 28, 19, 74, 30, 20, P.brassGold, MAT_METAL);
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
  const glassPanes = [];

  buildDwarfBrickBaseAndFloor(g, P);
  buildGlazedIronFrameAndRoof(g, P, glassPanes);
  buildEmptyNurseryBenchesAndDryCistern(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes,
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = glassPanes;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
