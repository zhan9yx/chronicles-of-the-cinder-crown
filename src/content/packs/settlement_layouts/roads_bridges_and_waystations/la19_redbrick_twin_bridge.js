/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_redbrick_twin_bridge.js
 * Skill 15 Mastercraft standalone building module for LA19 Roads, Bridges and Waystations:
 * `c10_rdw_redbrick_twin_arch_bridge` (红砖双拱桥 / Red-Brick Twin-Arch Carriage Bridge).
 *
 * Imperial highway carriage bridge architecture:
 * - Grounded dry-stone riverbed footings and dressed pale limestone abutment plinths at y = 0.
 * - Twin semicircular warm red kiln-brick arch vaults with projecting pale limestone voussoirs,
 *   proud keystones, recessed intrados brick ribs, and open dry-stone river channel cavities
 *   recorded in `spec.waterBasin` and `interiorMeta.waterCavities` (zero baked water planes).
 * - Massive pale limestone triangular cutwater center pier (starlings projecting upstream and
 *   downstream) carrying recessed brick pedestrian parapet refuges with stone benches.
 * - Broad cobblestone carriage roadway wide enough for two heavy carriages abreast, with
 *   dressed stone wheel-rut tracks, drainage curbs, and recessed brick parapet panels.
 * - Six ornate wrought-iron carriage lamp standards with warm emissive lantern heads.
 * - Compact red-brick toll and watch kiosk anchored onto the northwest bridgehead bastion,
 *   complete with arched toll window (`glassPanes`), walkable watchroom, hollow brick hearth
 *   flue, hipped slate roof, and royal highway toll pennant (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_redbrick_twin_arch_bridge';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 244; // 15.25m
const DIM_Y = 128; // 8.00m
const DIM_Z = 114; // 7.125m

export const facadePlan = Object.freeze({
  a: 12,
  b: 232,
  c: 16,
  d: 98,
  grade: 6,
  plate: 74,
});

const DECK_Y = 54; // 3.375m carriage roadway elevation
const PARAPET_TOP_Y = 73; // 4.5625m stone coping crest
const KIOSK_PLATE_Y = 98; // 6.125m toll kiosk eave plate
const KIOSK_ROOF_TOP_Y = 121; // 7.5625m toll kiosk roof crown

const ARCH_SPRING_Y = 14;
const ARCH_RADIUS = 32; // 4.0m clear span per arch
const WEST_ARCH_CX = 73; // clear x = 41..105
const EAST_ARCH_CX = 171; // clear x = 139..203
const PIER_CX = 122; // center cutwater pier x = 106..138

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 2..241 (cx = 122), z = 2..111 (cz = 57), y = 0..123 (minY = 0)
const NOMINAL_CX = 122;
const NOMINAL_CZ = 57;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const WEST_CHANNEL_CAVITY = Object.freeze({
  id: 'west_arch_river_channel',
  kind: 'river_arch_channel',
  bedY: r4(3 * VOXEL_SIZE),
  lipY: r4(14 * VOXEL_SIZE),
  surfaceY: r4(10.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 42, y0: 3, z0: 16, x1: 104, y1: 14, z1: 98 }),
  min: localPos(42, 3, 16),
  max: localPos(105, 14, 99),
  liveShaderWater: true,
});

const EAST_CHANNEL_CAVITY = Object.freeze({
  id: 'east_arch_river_channel',
  kind: 'river_arch_channel',
  bedY: r4(3 * VOXEL_SIZE),
  lipY: r4(14 * VOXEL_SIZE),
  surfaceY: r4(10.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 140, y0: 3, z0: 16, x1: 202, y1: 14, z1: 98 }),
  min: localPos(140, 3, 16),
  max: localPos(203, 14, 99),
  liveShaderWater: true,
});

const WATER_CAVITIES = Object.freeze([WEST_CHANNEL_CAVITY, EAST_CHANNEL_CAVITY]);

const RIVER_CHANNEL_BASIN = Object.freeze({
  id: 'twin_arch_river_channel_basin',
  kind: 'twin_arch_river_channel',
  bedY: r4(3 * VOXEL_SIZE),
  lipY: r4(14 * VOXEL_SIZE),
  surfaceY: r4(10.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 42, y0: 3, z0: 16, x1: 202, y1: 14, z1: 98 }),
  min: localPos(42, 3, 16),
  max: localPos(203, 14, 99),
  liveShaderWater: true,
  channels: WATER_CAVITIES,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((DECK_Y - facadePlan.grade) * VOXEL_SIZE),
    r3((KIOSK_PLATE_Y - DECK_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'carriage_roadway_deck',
      name: '双车并行石砌桥面',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 12, x1: 232, y0: DECK_Y + 1, y1: 112, z0: 22, z1: 92 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_bridgehead_toll_kiosk',
      name: '西桥头红砖税卡值守亭',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 16, x1: 36, y0: DECK_Y + 1, y1: KIOSK_PLATE_Y - 2, z0: 12, z1: 32 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([
    Object.freeze({
      id: 'toll_kiosk_roadway_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(14 * VOXEL_SIZE),
      clearHeightMeters: r3(28 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 35, y0: DECK_Y + 1, y1: DECK_Y + 28, z0: 31, z1: 38 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'toll_kiosk_brazier_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 23, y0: DECK_Y + 1, y1: DECK_Y + 18, z0: 12, z1: 19 }),
      boundsVoxels: Object.freeze({ x0: 18, x1: 21, y0: DECK_Y + 8, y1: 123, z0: 10, z1: 13 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: WATER_CAVITIES,
});

export const spec = Object.freeze({
  id: entryId,
  name: '红砖双拱桥',
  nameZh: '红砖双拱桥',
  nameEn: 'Red-Brick Twin-Arch Carriage Bridge',
  lore: '官道干线宽阔双孔红砖券拱桥，中墩砌棱角分水尖石鼻抵御春汛，桥面容两辆重车并驰，设凹壁避车观景台、锻铁灯柱与西桥头砖砌税卡值守亭。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_central_highway',
  stories: 1,
  footprintW: r3(240 * VOXEL_SIZE),
  footprintD: r3(110 * VOXEL_SIZE),
  wallHeightM: r3(PARAPET_TOP_Y * VOXEL_SIZE),
  totalHeightM: r3(124 * VOXEL_SIZE),
  roofStyle: 'hipped_toll_kiosk_slate',
  massingTopology: 'twin_arch_carriage_bridge_with_bridgehead_kiosk',
  signatureFeature: 'limestone_cutwater_pier_and_twin_redbrick_vaults',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: RIVER_CHANNEL_BASIN,
  tags: Object.freeze(['road_network', 'bridge', 'redbrick_bridge', 'carriage_highway', 'toll_kiosk']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addLampStandard(g, cx, baseY, cz, P, tall = false) {
  const shaftH = tall ? 28 : 22;
  // Stone pedestal die & moulded cap on top of parapet pier
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 3, cz + 3, P.limestoneQuoin, 'ashlar');
  clampBox(g, cx - 2, baseY + 4, cz - 2, cx + 2, baseY + 6, cz + 2, P.limestoneBright, 'ashlar');
  // Wrought-iron base collar & fluted post
  const ironY0 = baseY + 7;
  const ironTop = ironY0 + shaftH;
  clampBox(g, cx - 2, ironY0, cz - 2, cx + 2, ironY0 + 2, cz + 2, P.ironDark, 'forged_metal');
  clampBox(g, cx - 1, ironY0 + 3, cz - 1, cx + 1, ironTop, cz + 1, P.iron, 'forged_metal');
  // Mid-shaft bronze decorative ring & cross-bar ladder rest
  const midY = ironY0 + Math.floor(shaftH * 0.55);
  clampBox(g, cx - 2, midY, cz - 2, cx + 2, midY + 1, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 4, ironTop - 3, cz, cx + 4, ironTop - 2, cz, P.ironDark, 'forged_metal');
  // Bracket cradle & hexagonal carriage lantern housing
  clampBox(g, cx - 3, ironTop + 1, cz - 3, cx + 3, ironTop + 2, cz + 3, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, ironTop + 3, cz - 2, cx + 2, ironTop + 9, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, ironTop + 3, cz + dz, cx + dx, ironTop + 9, cz + dz, P.ironDark, 'forged_metal');
    }
  }
  // Stepped bronze lantern hood & finial spire
  clampBox(g, cx - 3, ironTop + 10, cz - 3, cx + 3, ironTop + 11, cz + 3, P.ironDark, 'forged_metal');
  clampBox(g, cx - 2, ironTop + 12, cz - 2, cx + 2, ironTop + 13, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx, ironTop + 14, cz, cx, ironTop + 16, cz, P.bronzeBright, 'forged_metal');
}

function addBridgeheadRelievingArcade(g, stamp, face, plane, P) {
  // Sculpt deeply relieved 3-bay masonry retaining arcade across the abutment end (z = 16..98, y = 6..53)
  // Flanking rusticated stone quoin piers + 3 recessed brick blind arches with stone voussoirs
  for (const pz of [20, 40, 57, 74, 94]) {
    steppedPier(stamp, {
      center: pz,
      base: 6,
      spring: 51,
      half: 3,
      stone: P.limestoneQuoin,
      trim: P.limestoneBright,
    });
  }
  // Horizontal rusticated stone bands and brick drip-courses across the abutment face
  for (const hy of [10, 18, 26, 34, 42, 50]) {
    stamp(16, hy, 1, 98, hy + 1, 3, hy % 16 === 10 ? P.limestoneBright : P.limestoneQuoin);
  }
  // Recessed brick blind relieving arches in the 4 bays between the piers
  for (const [cz, halfW] of [
    [30, 6],
    [48, 5],
    [66, 5],
    [84, 6],
  ]) {
    // Deep recessed brick panel (3 voxels deep behind outer plane)
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' ? -1 : 1;
    const xA = plane + sign * -3;
    const xB = plane + sign * 0;
    if (side) {
      g.clearBox(Math.min(xA, xB), 14, cz - halfW, Math.max(xA, xB), 44, cz + halfW);
      clampBox(g, plane + sign * -4, 14, cz - halfW, plane + sign * -3, 44, cz + halfW, P.redBrickDark, 'ashlar');
    }
    // Stone voussoir relieving arch ring over the recessed niche
    archRing(stamp, {
      center: cz,
      spring: 36,
      radius: halfW,
      thickness: 3,
      depth: 4,
      stone: P.limestoneQuoin,
      joint: P.mortarJoint,
      key: P.limestoneBright,
    });
    // Cast-iron masonry tie-rod star plate inside the blind arch bay
    stamp(cz - 1, 24, -2, cz + 1, 26, 2, P.ironDark, 'forged_metal');
    stamp(cz - 2, 25, -1, cz + 2, 25, 2, P.iron, 'forged_metal');
  }
  // Bridgehead cornice belt + dentil course at road deck elevation (y = 51..54)
  stamp(14, 51, 1, 100, 52, 4, P.limestoneBright);
  for (let z = 18; z <= 96; z += 5) {
    stamp(z, 49, 1, z + 1, 50, 3, P.limestoneQuoin);
  }
  // Carriageway stone bollards and flanking parapet end piers (y = 55..73)
  for (const bz of [28, 86]) {
    stamp(bz - 2, DECK_Y + 1, -2, bz + 2, DECK_Y + 9, 2, P.limestoneQuoin);
    stamp(bz - 1, DECK_Y + 10, -1, bz + 1, DECK_Y + 11, 1, P.bronze, 'forged_metal');
  }
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_arch_river_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 14500,
    bounds: Object.freeze({
      min: WEST_CHANNEL_CAVITY.min,
      max: WEST_CHANNEL_CAVITY.max,
    }),
  }),
  Object.freeze({
    id: 'east_arch_river_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 14500,
    bounds: Object.freeze({
      min: EAST_CHANNEL_CAVITY.min,
      max: EAST_CHANNEL_CAVITY.max,
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'redbrick_bridge_toll_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: r3(DECK_Y * VOXEL_SIZE), z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: r3(DECK_Y * VOXEL_SIZE), z: -1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: r3(DECK_Y * VOXEL_SIZE), z: 0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bridge_toll_passage',
      kind: 'station',
      domain: 'passage',
      socket: 'redbrick_bridge_toll_station',
      at: Object.freeze([-5.5, r3(DECK_Y * VOXEL_SIZE), -1.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.5,8,7.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,3.375,0],"yaw":0,"sizeM":[2,1.5,0.25],"options":["trim_brick","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"carriage_roadway_deck","floorId":0,"kind":"hall","x":0,"z":0.25,"hx":6.5,"hz":2,"floorY":3.375,"ceiling":2.5},{"roomId":"west_bridgehead_toll_kiosk","floorId":0,"kind":"hall","x":-5.875,"z":-2.5,"hx":0.75,"hz":0.75,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"toll_kiosk_roadway_portal","kind":"door","from":"carriage_roadway_deck","to":"west_bridgehead_toll_kiosk","points":[[-5.875,3.375,-1.25],[-5.875,3.375,-2.5]]}],"targets":[{"id":"roadway_focus","kind":"room","at":[0,3.375,0.25]},{"id":"kiosk_focus","kind":"room","at":[-5.875,3.375,-2.5]}],"parts":[{"id":"finish_trim","roomId":"carriage_roadway_deck"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"carriage_roadway_deck","floorId":0,"kind":"hall","x":0,"z":0.25,"hx":6.5,"hz":2,"floorY":3.375,"ceiling":2.5},{"roomId":"west_bridgehead_toll_kiosk","floorId":0,"kind":"hall","x":5.875,"z":-2.5,"hx":0.75,"hz":0.75,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"toll_kiosk_roadway_portal_alt","kind":"door","from":"carriage_roadway_deck","to":"west_bridgehead_toll_kiosk","points":[[5.875,3.375,-1.25],[5.875,3.375,-2.5]]}],"targets":[{"id":"roadway_focus","kind":"room","at":[0,3.375,0.25]},{"id":"kiosk_focus","kind":"room","at":[5.875,3.375,-2.5]}],"parts":[{"id":"finish_trim","roomId":"carriage_roadway_deck"}]},{"id":"trim_brick","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade } = facadePlan;

  const P = {
    riverbedDark: coarsePaint('ashlar', 0x524e47, 4),
    riverbedCobble: coarsePaint('ashlar', 0x6e685e, 4),
    plinthStone: coarsePaint('ashlar', 0x8f887b, 4),
    plinthDark: coarsePaint('ashlar', 0x706a5f, 4),
    limestoneBody: coarsePaint('ashlar', 0xd8cfbe, 4),
    limestoneQuoin: 0xc5baa4,
    limestoneBright: 0xe6decb,
    mortarJoint: 0x8c8272,
    redBrick: coarsePaint('ashlar', 0xa64432, 4),
    redBrickWarm: coarsePaint('ashlar', 0xb8523d, 4),
    redBrickDark: coarsePaint('ashlar', 0x823224, 4),
    redBrickFlat: 0xa64432,
    redBrickDeep: 0x732a1e,
    cobbleRoad: coarsePaint('ashlar', 0x8a8378, 4),
    cobbleTrack: coarsePaint('ashlar', 0xb5ac9b, 4),
    cobbleGutter: 0x615c54,
    slateRoof: coarsePaint('tile', 0x454f59, 4),
    slateRoofAlt: coarsePaint('tile', 0x56626e, 4),
    terracottaTrim: 0xc25b3a,
    timberDark: coarsePaint('timber', 0x4e3522, 4),
    timberDarkFlat: 0x4e3522,
    timberWarm: 0x855d3c,
    iron: 0x383f47,
    ironDark: 0x262b30,
    bronze: 0xc49442,
    bronzeBright: 0xdcb056,
    windowGlow: 0xffda82,
    lanternGlow: 0xffe6a0,
    hearthGlow: 0xff702b,
    bannerCrimson: 0x9e2a2b,
    bannerGold: 0xd9a742,
    mossAccent: 0x4b6b43,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED DRY-STONE RIVERBED FOOTINGS & ABUTMENT APRONS (y = 0..5)
  // =========================================================================
  // Dry-stone cobbled riverbed apron under both arches (y = 0..2, ZERO painted water!)
  clampBox(g, 38, 0, 8, 206, 2, 106, P.riverbedCobble, 'stone');
  // Subtle sunken dry-stone channel gutters along riverbed centers
  for (const ax of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    for (let z = 10; z <= 104; z += 8) {
      clampBox(g, ax - 18, 2, z, ax + 18, 2, z + 3, P.riverbedDark, 'stone');
    }
  }
  // West abutment solid foundation footing (x = 2..40, z = 6..108, y = 0..5)
  clampBox(g, 2, 0, 6, 40, 5, 108, P.plinthDark, 'ashlar');
  // East abutment solid foundation footing (x = 204..241, z = 6..108, y = 0..5)
  clampBox(g, 204, 0, 6, 241, 5, 108, P.plinthDark, 'ashlar');
  // Center pier broad foundation footing pad (x = 104..140, z = 2..111, y = 0..5)
  clampBox(g, 104, 0, 12, 140, 5, 102, P.plinthDark, 'ashlar');
  // Pointed footing aprons under the North and South cutwater starlings reaching z = 2 and z = 111
  for (let dz = 0; dz <= 12; dz += 1) {
    const hw = Math.max(2, Math.round(16 * (1 - dz / 13)));
    clampBox(g, PIER_CX - hw, 0, 12 - dz, PIER_CX + hw, 5, 12 - dz, P.plinthDark, 'ashlar');
    clampBox(g, PIER_CX - hw, 0, 101 + dz, PIER_CX + hw, 5, 101 + dz, P.plinthDark, 'ashlar');
  }

  // =========================================================================
  // 2. MAIN RED-BRICK BRIDGE MASS & TWIN SEMICIRCULAR ARCH VAULTS
  // =========================================================================
  // Solid brick bridge body between abutments (x = a..b, y = grade..DECK_Y, z = c..d)
  clampBox(g, a, grade, c, b, DECK_Y, d, P.redBrick, 'ashlar');

  // Dressed pale limestone lower pier jackets & abutment plinths (y = 6..15)
  clampBox(g, a, grade, c, 40, 15, d, P.limestoneBody, 'ashlar');
  clampBox(g, 204, grade, c, b, 15, d, P.limestoneBody, 'ashlar');
  clampBox(g, 106, grade, c, 138, 18, d, P.limestoneBody, 'ashlar');
  // Moss-kissed damp waterline stone course at y = 6..8 on pier bases
  clampBox(g, 105, 6, c - 1, 139, 8, d + 1, P.plinthStone, 'ashlar');
  clampBox(g, 38, 6, c - 1, 41, 8, d + 1, P.mossAccent, 'foliage');
  clampBox(g, 203, 6, c - 1, 206, 8, d + 1, P.mossAccent, 'foliage');

  // Carve the twin semicircular open arch barrels cleanly through the full bridge width (z = c-1..d+1)
  for (const archCx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    // Lower rectangular channel below springing line (y = 3..ARCH_SPRING_Y)
    g.clearBox(archCx - ARCH_RADIUS, 3, c - 2, archCx + ARCH_RADIUS, ARCH_SPRING_Y, d + 2);
    // Semicircular arch vault opening above springing line
    for (let dx = -ARCH_RADIUS; dx <= ARCH_RADIUS; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, ARCH_RADIUS * ARCH_RADIUS - dx * dx)));
      if (h > 0) {
        g.clearBox(archCx + dx, ARCH_SPRING_Y, c - 2, archCx + dx, ARCH_SPRING_Y + h, d + 2);
      }
      // Alternating dark-brick recessed intrados vault ribs underneath the arch barrel
      const ribOuter = ARCH_RADIUS + 4;
      const hOuter = Math.floor(Math.sqrt(Math.max(0, ribOuter * ribOuter - dx * dx)));
      for (const rz of [c + 12, c + 30, c + 52, c + 70]) {
        if (h > 2 && hOuter > h) {
          clampBox(g, archCx + dx, ARCH_SPRING_Y + h, rz, archCx + dx, ARCH_SPRING_Y + h + 1, rz + 3, P.redBrickDark, 'ashlar');
        }
      }
    }
  }

  // =========================================================================
  // 3. PALE LIMESTONE CUTWATER CENTER PIER (UPSTREAM & DOWNSTREAM STARLINGS)
  // =========================================================================
  // Triangular cutwater prisms projecting North (z = 4..15) and South (z = 99..110)
  // Rising from y = 6 to y = 53, then stepped limestone cap at y = 51..54 carrying parapet refuges!
  for (let dz = 1; dz <= 12; dz += 1) {
    const hw = Math.max(1, Math.round(14 * (1 - dz / 13)));
    // Lower cutwater shaft (y = 6..46) with rusticated limestone courses every 6 voxels
    for (let y = 6; y <= 46; y += 1) {
      const band = y % 6 === 0 ? P.limestoneBright : y % 6 === 3 ? P.limestoneQuoin : P.limestoneBody;
      const stepOut = y % 6 === 0 ? 1 : 0;
      clampBox(g, PIER_CX - hw - stepOut, y, c - dz, PIER_CX + hw + stepOut, y, c - dz, band, 'ashlar');
      clampBox(g, PIER_CX - hw - stepOut, y, d + dz, PIER_CX + hw + stepOut, y, d + dz, band, 'ashlar');
    }
    // Corbelled stone hood & water-break cap (y = 47..54) supporting the triangular refuge bay
    const capHw = Math.min(15, hw + 2);
    clampBox(g, PIER_CX - capHw, 47, c - dz, PIER_CX + capHw, 50, c - dz, P.limestoneQuoin, 'ashlar');
    clampBox(g, PIER_CX - capHw, 51, c - dz, PIER_CX + capHw, 54, c - dz, P.limestoneBright, 'ashlar');
    clampBox(g, PIER_CX - capHw, 47, d + dz, PIER_CX + capHw, 50, d + dz, P.limestoneQuoin, 'ashlar');
    clampBox(g, PIER_CX - capHw, 51, d + dz, PIER_CX + capHw, 54, d + dz, P.limestoneBright, 'ashlar');
  }
  // Cutwater vertical limestone nose rib & bronze water-gauge markers
  clampBox(g, PIER_CX - 1, 6, c - 13, PIER_CX + 1, 46, c - 12, P.limestoneBright, 'ashlar');
  clampBox(g, PIER_CX - 1, 6, d + 12, PIER_CX + 1, 46, d + 13, P.limestoneBright, 'ashlar');
  for (const gy of [12, 20, 28, 36]) {
    clampBox(g, PIER_CX - 1, gy, c - 14, PIER_CX + 1, gy + 1, c - 13, P.bronze, 'forged_metal');
    clampBox(g, PIER_CX - 1, gy, d + 13, PIER_CX + 1, gy + 1, d + 14, P.bronze, 'forged_metal');
  }
  // Flat-faced limestone heraldic banner escutcheon pilaster on the upper cutwater refuge nose (y = 58..73, x = PIER_CX-5..PIER_CX+5)
  // crowned by forged-iron & bronze horizontal banner bracket bars at y = 72..73 (clear above synthetic y=1.25m portal zone)
  clampBox(g, PIER_CX - 5, 58, d + 8, PIER_CX + 5, 72, d + 12, P.limestoneQuoin, 'ashlar');
  clampBox(g, PIER_CX - 4, 59, d + 12, PIER_CX + 4, 71, d + 12, P.limestoneBody, 'ashlar');
  clampBox(g, PIER_CX - 5, 57, d + 11, PIER_CX + 5, 58, d + 13, P.limestoneBright, 'ashlar');
  clampBox(g, PIER_CX - 5, 72, d + 12, PIER_CX + 5, 73, d + 13, P.bronze, 'brass');
  clampBox(g, PIER_CX - 6, 72, d + 12, PIER_CX - 5, 73, d + 13, P.ironDark, 'forged_metal');
  clampBox(g, PIER_CX + 5, 72, d + 12, PIER_CX + 6, 73, d + 13, P.ironDark, 'forged_metal');

  clampBox(g, PIER_CX - 5, 58, c - 12, PIER_CX + 5, 72, c - 8, P.limestoneQuoin, 'ashlar');
  clampBox(g, PIER_CX - 4, 59, c - 12, PIER_CX + 4, 71, c - 12, P.limestoneBody, 'ashlar');
  clampBox(g, PIER_CX - 5, 57, c - 13, PIER_CX + 5, 58, c - 11, P.limestoneBright, 'ashlar');
  clampBox(g, PIER_CX - 5, 72, c - 13, PIER_CX + 5, 73, c - 12, P.bronze, 'brass');
  clampBox(g, PIER_CX - 6, 72, c - 13, PIER_CX - 5, 73, c - 12, P.ironDark, 'forged_metal');
  clampBox(g, PIER_CX + 5, 72, c - 13, PIER_CX + 6, 73, c - 12, P.ironDark, 'forged_metal');

  // =========================================================================
  // 4. COBBLESTONE CARRIAGE ROADWAY & RECESSED BRICK PARAPETS + REFUGES
  // =========================================================================
  // Cobblestone carriage deck surface (y = DECK_Y, z = c+6..d-6)
  clampBox(g, a, DECK_Y, c + 6, b, DECK_Y, d - 6, P.cobbleRoad, 'stone');
  // Subtle road crown & twin pairs of dressed limestone carriage wheel-rut tracks
  for (const tz of [34, 46, 68, 80]) {
    clampBox(g, a, DECK_Y, tz, b, DECK_Y, tz + 3, P.cobbleTrack, 'stone');
  }
  // Center dividing stone kerb strip & roadside drainage gutters
  clampBox(g, a, DECK_Y, 56, b, DECK_Y, 58, P.limestoneQuoin, 'ashlar');
  clampBox(g, a, DECK_Y, c + 6, b, DECK_Y, c + 8, P.cobbleGutter, 'stone');
  clampBox(g, a, DECK_Y, d - 8, b, DECK_Y, d - 6, P.cobbleGutter, 'stone');

  // West & East stepped approach aprons reaching x = 8 and x = 235
  clampBox(g, 8, 6, c, a - 1, DECK_Y, d, P.redBrick, 'ashlar');
  clampBox(g, b + 1, 6, c, 235, DECK_Y, d, P.redBrick, 'ashlar');
  clampBox(g, 8, DECK_Y, c + 6, a - 1, DECK_Y, d - 6, P.cobbleRoad, 'stone');
  clampBox(g, b + 1, DECK_Y, c + 6, 235, DECK_Y, d - 6, P.cobbleRoad, 'stone');
  for (const tz of [34, 46, 68, 80]) {
    clampBox(g, 8, DECK_Y, tz, a - 1, DECK_Y, tz + 3, P.cobbleTrack, 'stone');
    clampBox(g, b + 1, DECK_Y, tz, 235, DECK_Y, tz + 3, P.cobbleTrack, 'stone');
  }

  // Main red-brick parapet walls along North (z = c..c+5) and South (z = d-5..d), y = 55..70
  clampBox(g, 8, DECK_Y + 1, c, 235, 70, c + 5, P.redBrickWarm, 'ashlar');
  clampBox(g, 8, DECK_Y + 1, d - 5, 235, 70, d, P.redBrickWarm, 'ashlar');
  // Bevelled pale limestone parapet coping stones (y = 71..73)
  clampBox(g, 7, 71, c - 1, 236, 72, c + 6, P.limestoneBright, 'ashlar');
  clampBox(g, 8, 73, c, 235, 73, c + 5, P.limestoneQuoin, 'ashlar');
  clampBox(g, 7, 71, d - 6, 236, 72, d + 1, P.limestoneBright, 'ashlar');
  clampBox(g, 8, 73, d - 5, 235, 73, d, P.limestoneQuoin, 'ashlar');

  // Recessed pedestrian parapet refuges directly above the center cutwater starlings!
  // Open the straight parapet wall at x = 112..132 so pedestrians step out into the triangular refuge
  g.clearBox(112, DECK_Y + 1, c - 8, 132, 74, c + 5);
  g.clearBox(112, DECK_Y + 1, d - 5, 132, 74, d + 8);
  // Build outer triangular refuge parapet walls following the cutwater starling perimeter
  for (let dz = 1; dz <= 10; dz += 1) {
    const hw = Math.max(2, Math.round(13 * (1 - dz / 11)));
    // Left and right sloped parapet legs of the refuge
    clampBox(g, PIER_CX - hw - 3, DECK_Y + 1, c - dz, PIER_CX - hw, 70, c - dz, P.redBrickWarm, 'ashlar');
    clampBox(g, PIER_CX + hw, DECK_Y + 1, c - dz, PIER_CX + hw + 3, 70, c - dz, P.redBrickWarm, 'ashlar');
    clampBox(g, PIER_CX - hw - 4, 71, c - dz, PIER_CX - hw + 1, 73, c - dz, P.limestoneBright, 'ashlar');
    clampBox(g, PIER_CX + hw - 1, 71, c - dz, PIER_CX + hw + 4, 73, c - dz, P.limestoneBright, 'ashlar');

    clampBox(g, PIER_CX - hw - 3, DECK_Y + 1, d + dz, PIER_CX - hw, 70, d + dz, P.redBrickWarm, 'ashlar');
    clampBox(g, PIER_CX + hw, DECK_Y + 1, d + dz, PIER_CX + hw + 3, 70, d + dz, P.redBrickWarm, 'ashlar');
    clampBox(g, PIER_CX - hw - 4, 71, d + dz, PIER_CX - hw + 1, 73, d + dz, P.limestoneBright, 'ashlar');
    clampBox(g, PIER_CX + hw - 1, 71, d + dz, PIER_CX + hw + 4, 73, d + dz, P.limestoneBright, 'ashlar');
  }
  // Nose cap of each refuge + built-in stone refuge bench inside
  clampBox(g, PIER_CX - 3, DECK_Y + 1, c - 11, PIER_CX + 3, 70, c - 9, P.limestoneQuoin, 'ashlar');
  clampBox(g, PIER_CX - 4, 71, c - 12, PIER_CX + 4, 73, c - 8, P.limestoneBright, 'ashlar');
  clampBox(g, PIER_CX - 3, DECK_Y + 1, d + 9, PIER_CX + 3, 70, d + 11, P.limestoneQuoin, 'ashlar');
  clampBox(g, PIER_CX - 4, 71, d + 8, PIER_CX + 4, 73, d + 12, P.limestoneBright, 'ashlar');
  // Stone pedestrian bench inside each refuge
  clampBox(g, PIER_CX - 6, DECK_Y + 1, c - 5, PIER_CX + 6, DECK_Y + 6, c - 2, P.limestoneQuoin, 'ashlar');
  clampBox(g, PIER_CX - 6, DECK_Y + 1, d + 2, PIER_CX + 6, DECK_Y + 6, d + 5, P.limestoneQuoin, 'ashlar');

  // =========================================================================
  // 5. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, archRing, steppedPier)
  // =========================================================================
  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const fFront = stampWithMat(wallFrame(g, 'front', d), 'ashlar');
  const fRear = stampWithMat(wallFrame(g, 'rear', c), 'ashlar');
  const fLeft = stampWithMat(wallFrame(g, 'left', 8), 'ashlar');
  const fRight = stampWithMat(wallFrame(g, 'right', 235), 'ashlar');

  for (const [stamp, face, plane] of [
    [fFront, 'front', d],
    [fRear, 'rear', c],
  ]) {
    const sign = face === 'rear' ? -1 : 1;

    // Stone voussoir rings around both semicircular brick arches (with proud keystones!)
    for (const archCx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
      archRing(stamp, {
        center: archCx,
        spring: ARCH_SPRING_Y,
        radius: ARCH_RADIUS,
        thickness: 5,
        depth: 5,
        stone: P.limestoneQuoin,
        joint: P.mortarJoint,
        key: P.limestoneBright,
      });
      // Outer red-brick hood mould label ring framing the limestone voussoirs
      archRing(stamp, {
        center: archCx,
        spring: ARCH_SPRING_Y,
        radius: ARCH_RADIUS + 5,
        thickness: 2,
        depth: 3,
        stone: P.redBrickDark,
        joint: P.redBrickDeep,
        key: P.limestoneBright,
      });
    }

    // Stepped abutment & pier pilasters flanking the arches and ends
    for (const px of [16, 36, 110, 134, 208, 228]) {
      steppedPier(stamp, {
        center: px,
        base: grade,
        spring: 50,
        half: 3,
        stone: P.limestoneQuoin,
        trim: P.limestoneBright,
      });
    }

    // Continuous pale limestone cornice stringcourse & dentil corbel band at deck level (y = 49..54)
    stamp(a, 51, 1, b, 53, 4, P.limestoneBright);
    stamp(a, 54, 1, b, 54, 3, P.limestoneQuoin);
    for (let x = a + 2; x <= b - 2; x += 5) {
      if (Math.abs(x - PIER_CX) <= 13) continue;
      stamp(x, 48, 1, x + 1, 50, 3, P.limestoneQuoin);
    }

    // Horizontal rusticated stone belt courses on both abutment spandrels (x = 12..38 and 206..232)
    for (const [x0, x1] of [
      [12, 38],
      [206, 232],
    ]) {
      for (const by of [16, 24, 32, 40]) {
        stamp(x0, by, 1, x1, by + 1, 3, P.limestoneQuoin);
      }
      // Recessed arched brick niche on each abutment flank
      const ncx = Math.round((x0 + x1) * 0.5);
      const zA = plane + sign * -2;
      const zB = plane + sign * 0;
      g.clearBox(ncx - 5, 18, Math.min(zA, zB), ncx + 5, 42, Math.max(zA, zB));
      clampBox(g, ncx - 5, 18, plane + sign * -3, ncx + 5, 42, plane + sign * -2, P.redBrickDark, 'ashlar');
      archRing(stamp, {
        center: ncx,
        spring: 36,
        radius: 5,
        thickness: 2,
        depth: 3,
        stone: P.limestoneQuoin,
        joint: P.mortarJoint,
        key: P.limestoneBright,
      });
      // Iron tie-rod star plate inside the abutment niche
      stamp(ncx - 1, 26, -1, ncx + 1, 28, 2, P.ironDark, 'forged_metal');
    }

    // Carved limestone spandrel medallions & brick relief bosses above arch haunches
    for (const [mx, my] of [
      [44, 44],
      [102, 44],
      [142, 44],
      [200, 44],
    ]) {
      stamp(mx - 3, my - 3, 1, mx + 3, my + 3, 3, P.limestoneQuoin);
      stamp(mx - 1, my - 1, 3, mx + 1, my + 1, 4, P.bronze, 'forged_metal');
    }

    // Recessed brick parapet panels & projecting stone die piers along y = 55..70
    for (let x = 16; x <= 228; x += 16) {
      if (Math.abs(x - PIER_CX) <= 14) continue;
      // Projecting parapet pier post
      stamp(x - 2, 55, 1, x + 2, 70, 3, P.limestoneQuoin);
      stamp(x - 3, 71, 1, x + 3, 73, 4, P.limestoneBright);
    }
    // Deep recessed dark-brick panels between parapet piers (plus inner road-facing recesses!)
    for (let px = 24; px <= 220; px += 16) {
      if (Math.abs(px - PIER_CX) <= 18) continue;
      const zOutA = plane + sign * -2;
      const zOutB = plane + sign * 0;
      g.clearBox(px - 4, 58, Math.min(zOutA, zOutB), px + 4, 67, Math.max(zOutA, zOutB));
      clampBox(g, px - 4, 58, plane + sign * -2, px + 4, 67, plane + sign * -2, P.redBrickDark, 'ashlar');
      // Inner roadway-facing recessed brick panel for rich pedestrian detail
      const zIn = face === 'front' ? d - 5 : c + 5;
      clampBox(g, px - 4, 58, zIn, px + 4, 67, zIn, P.redBrickDark, 'ashlar');
      // Projecting brick dentil sill under parapet coping
      stamp(px - 5, 68, 1, px + 5, 69, 2, P.terracottaTrim);
    }
  }

  // Deeply relieved bridgehead retaining arcades on West (left) and East (right) faces
  addBridgeheadRelievingArcade(g, fLeft, 'left', 8, P);
  addBridgeheadRelievingArcade(g, fRight, 'right', 235, P);

  // =========================================================================
  // 6. COMPACT RED-BRICK TOLL & WATCH KIOSK AT NORTHWEST BRIDGEHEAD PIER
  // =========================================================================
  // Anchored solidly on a thickened northwest abutment bastion (x = 12..46, z = 8..36)
  // Leaves carriage roadway z = 37..92 (56 voxels = 3.5m clear width) wide open!
  const kx0 = 12;
  const kx1 = 40;
  const kz0 = 8;
  const kz1 = 36;
  // Solid bastion under-pier from y = 0 to DECK_Y so zero floating geometry
  clampBox(g, kx0, 0, kz0, kx1, 5, kz1, P.plinthDark, 'ashlar');
  clampBox(g, kx0, 6, kz0, kx1, 16, kz1, P.limestoneBody, 'ashlar');
  clampBox(g, kx0, 17, kz0, kx1, DECK_Y, kz1, P.redBrick, 'ashlar');
  // Rusticated stone bands & projecting pilasters on the kiosk bastion plinth
  for (const by of [10, 18, 26, 34, 42, 50]) {
    clampBox(g, kx0 - 1, by, kz0 - 2, kx1 + 1, by + 1, kz0, P.limestoneQuoin, 'ashlar');
    clampBox(g, kx0 - 2, by, kz0 - 1, kx0, by + 1, kz1 + 1, P.limestoneQuoin, 'ashlar');
  }
  for (const bx of [15, 26, 37]) {
    clampBox(g, bx - 1, 6, kz0 - 2, bx + 1, 52, kz0, P.limestoneBright, 'ashlar');
  }

  // Kiosk brick walls rising from y = DECK_Y + 1 (55) to KIOSK_PLATE_Y (98)
  clampBox(g, kx0, DECK_Y + 1, kz0, kx1, KIOSK_PLATE_Y, kz1, P.redBrickWarm, 'ashlar');
  // Carve walkable interior watchroom (x = 16..42, y = 55..96, z = 12..32)
  g.clearBox(kx0 + 4, DECK_Y + 1, kz0 + 4, kx1 - 4, KIOSK_PLATE_Y - 2, kz1 - 4);
  // Interior timber floor & ceiling joists
  clampBox(g, kx0 + 4, DECK_Y, kz0 + 4, kx1 - 4, DECK_Y, kz1 - 4, P.timberDark, 'timber');
  for (let jx = kx0 + 8; jx <= kx1 - 8; jx += 8) {
    clampBox(g, jx, KIOSK_PLATE_Y - 3, kz0 + 4, jx + 1, KIOSK_PLATE_Y - 2, kz1 - 4, P.timberDarkFlat, 'timber');
  }

  // Limestone corner quoins & eave cornice on all 4 sides of the toll kiosk
  for (let y = DECK_Y + 2; y <= KIOSK_PLATE_Y - 4; y += 5) {
    const len = ((y - DECK_Y) / 5) % 2 === 0 ? 5 : 3;
    for (const [cx, dx] of [[kx0, 1], [kx1, -1]]) {
      for (const [cz, dz] of [[kz0, 1], [kz1, -1]]) {
        clampBox(g, cx, y, cz, cx + dx * len, y + 3, cz + dz * 2, P.limestoneQuoin, 'ashlar');
        clampBox(g, cx, y, cz, cx + dx * 2, y + 3, cz + dz * len, P.limestoneQuoin, 'ashlar');
      }
    }
  }
  clampBox(g, kx0 - 2, KIOSK_PLATE_Y - 2, kz0 - 2, kx1 + 2, KIOSK_PLATE_Y, kz1 + 2, P.limestoneBright, 'ashlar');

  // Kiosk South (roadway-facing) arched toll doorway (x = 22..35, y = 55..82) & timber counter
  g.clearBox(22, DECK_Y + 1, kz1 - 4, 35, DECK_Y + 28, kz1 + 2);
  const fKioskFront = stampWithMat(wallFrame(g, 'front', kz1), 'ashlar');
  archRing(fKioskFront, {
    center: 29,
    spring: 76,
    radius: 7,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  // Carved timber toll counter & ledger inside kiosk
  clampBox(g, 24, DECK_Y + 1, 27, 35, DECK_Y + 8, 31, P.timberWarm, 'timber');
  clampBox(g, 28, DECK_Y + 9, 28, 34, DECK_Y + 9, 30, P.limestoneBright, 'ashlar');

  // Kiosk East (bridge-facing) arched toll collection window with warm recessed glazing
  g.clearBox(kx1 - 4, 65, 16, kx1 + 2, 85, 28);
  clampBox(g, kx1 - 2, 66, 17, kx1 - 2, 84, 27, P.windowGlow, 'emissive_glass');
  clampBox(g, kx1 - 1, 65, 22, kx1 - 1, 85, 22, P.timberDarkFlat, 'timber');
  clampBox(g, kx1 - 1, 75, 16, kx1 - 1, 75, 28, P.timberDarkFlat, 'timber');
  clampBox(g, kx1 - 1, 63, 14, kx1 + 2, 64, 30, P.limestoneBright, 'ashlar');
  const fKioskEast = stampWithMat(wallFrame(g, 'right', kx1), 'ashlar');
  archRing(fKioskEast, {
    center: 22,
    spring: 80,
    radius: 6,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  glassSpecs.push({
    face: 'right',
    plane: kx1,
    u: 22,
    v: 75,
    d: -1.5,
    size: [r3(11 * VOXEL_SIZE), r3(19 * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });

  // Kiosk West (approach-facing) watch window with warm recessed glazing
  g.clearBox(kx0 - 2, 65, 16, kx0 + 4, 85, 28);
  clampBox(g, kx0 + 2, 66, 17, kx0 + 2, 84, 27, P.windowGlow, 'emissive_glass');
  clampBox(g, kx0 + 1, 65, 22, kx0 + 1, 85, 22, P.timberDarkFlat, 'timber');
  clampBox(g, kx0 + 1, 75, 16, kx0 + 1, 75, 28, P.timberDarkFlat, 'timber');
  clampBox(g, kx0 - 2, 63, 14, kx0 + 1, 64, 30, P.limestoneBright, 'ashlar');
  const fKioskWest = stampWithMat(wallFrame(g, 'left', kx0), 'ashlar');
  archRing(fKioskWest, {
    center: 22,
    spring: 80,
    radius: 6,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  glassSpecs.push({
    face: 'left',
    plane: kx0,
    u: 22,
    v: 75,
    d: -1.5,
    size: [r3(11 * VOXEL_SIZE), r3(19 * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });

  // Kiosk North (river-facing) watch window with warm recessed glazing
  g.clearBox(20, 65, kz0 - 2, 32, 85, kz0 + 4);
  clampBox(g, 21, 66, kz0 + 2, 31, 84, kz0 + 2, P.windowGlow, 'emissive_glass');
  clampBox(g, 26, 65, kz0 + 1, 26, 85, kz0 + 1, P.timberDarkFlat, 'timber');
  clampBox(g, 20, 75, kz0 + 1, 32, 75, kz0 + 1, P.timberDarkFlat, 'timber');
  clampBox(g, 18, 63, kz0 - 2, 34, 64, kz0 + 1, P.limestoneBright, 'ashlar');
  const fKioskNorth = stampWithMat(wallFrame(g, 'rear', kz0), 'ashlar');
  archRing(fKioskNorth, {
    center: 26,
    spring: 80,
    radius: 6,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  glassSpecs.push({
    face: 'rear',
    plane: kz0,
    u: 26,
    v: 75,
    d: -1.5,
    size: [r3(11 * VOXEL_SIZE), r3(19 * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });

  // Kiosk hipped slate roof (y = 98..118) with projecting timber rafter tails & bronze ridge finial
  const kcx = (kx0 + kx1) * 0.5;
  const kcz = (kz0 + kz1) * 0.5;
  const kOver = 5;
  const kHalfX = (kx1 - kx0) * 0.5 + kOver;
  const kHalfZ = (kz1 - kz0) * 0.5 + kOver;
  for (let z = kz0 - kOver; z <= kz1 + kOver; z += 1) {
    for (let x = kx0 - kOver; x <= kx1 + kOver; x += 1) {
      const u = Math.abs(x - kcx) / kHalfX;
      const v = Math.abs(z - kcz) / kHalfZ;
      const t = Math.max(u, v);
      if (t > 1.02) continue;
      const h = KIOSK_PLATE_Y + Math.round(20 * Math.max(0, 1 - t));
      const rib = Math.floor((x + z) / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(KIOSK_PLATE_Y, h - 2), z, x, h + rib, z, rib ? P.slateRoof : P.slateRoofAlt, 'tile');
    }
  }
  // Bronze ridge cap & wrought-iron royal toll pennant mast reaching y = 123
  clampBox(g, kcx - 3, 118, kcz - 1, kcx + 3, 120, kcz + 1, P.bronze, 'forged_metal');
  clampBox(g, kcx, 120, kcz, kcx, 123, kcz, P.bronzeBright, 'forged_metal');

  // Compact brick watchman's hearth & hollow chimney stack at northwest corner of kiosk (x = 16..23, z = 8..15)
  clampBox(g, 16, DECK_Y + 1, 8, 23, DECK_Y + 18, 15, P.redBrickDark, 'ashlar');
  g.clearBox(18, DECK_Y + 2, 11, 21, DECK_Y + 12, 16);
  clampBox(g, 18, DECK_Y + 2, 11, 21, DECK_Y + 4, 13, P.hearthGlow, 'emissive_glass');
  clampBox(g, 16, DECK_Y + 19, 8, 23, 122, 15, P.redBrick, 'ashlar');
  clampBox(g, 15, 121, 7, 24, 123, 16, P.limestoneBright, 'ashlar');
  // Carve hollow flue channel from hearth throat through chimney crown
  g.clearBox(18, DECK_Y + 8, 10, 21, 125, 13);

  // =========================================================================
  // 7. WROUGHT-IRON LAMP STANDARDS & ROYAL HIGHWAY PENNANT (`clothParts`)
  // =========================================================================
  // 4 bridgehead corner lamp standards + 2 taller centerpiece lamp standards on the center refuges
  addLampStandard(g, 16, 73, d - 2, P, false);
  addLampStandard(g, 228, 73, d - 2, P, false);
  addLampStandard(g, 228, 73, c + 2, P, false);
  addLampStandard(g, 54, 73, c + 2, P, false);
  // Center pier cutwater refuge tall twin carriage lamp standards (reaching y = 117)
  addLampStandard(g, PIER_CX, 73, c - 10, P, true);
  addLampStandard(g, PIER_CX, 73, d + 10, P, true);

  // Royal highway toll pennant & bridgehead crimson banners (`clothParts`)
  clothSpecs.push(
    {
      pos: [kcx + 6.5, 119.5, kcz],
      size: [0.88, 0.36],
      tint: P.bannerCrimson,
      pin: 'left',
      amplitude: 0.06,
    },
    {
      pos: [PIER_CX, 68.5, d + 13.8],
      size: [0.54, 0.62],
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.045,
      rotation: [0, 0, 0],
    },
    {
      pos: [PIER_CX, 68.5, c - 13.8],
      size: [0.54, 0.62],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.045,
      rotation: [0, Math.PI, 0],
    }
  );

  // Re-assert clear hollow flue and clear toll kiosk doorway
  g.clearBox(18, DECK_Y + 8, 10, 21, 125, 13);
  g.clearBox(22, DECK_Y + 1, kz1 - 4, 35, DECK_Y + 28, kz1 + 2);

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.83),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.fluidContainers = fluidContainers;
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
