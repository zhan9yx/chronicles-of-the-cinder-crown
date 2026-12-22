/**
 * @file src/content/packs/biomes/random_biome_landmarks/hm_03_rotted_dam_waterwheel.js
 * Skill 15 Mastercraft biome-wonder decay landmark (HM-03 Seat 7):
 * `c8_lnd_rotted_dam_waterwheel` (朽坝旧水车 / Rotted Timber-Dam Old Waterwheel).
 *
 * Weathered mossy timber check-dam and ruined overshot waterwheel landmark:
 * - Grounded at y = 0 on a river-cobble streambed with boulders, mossy stone banks, and a clean
 *   recessed dry plunge-pool and spillway cavity (zero baked static water voxels).
 * - Mossy stone-and-log timber check-dam with vertical driven oak pilings, jagged breached
 *   spillway notch, thick hanging moss drapes, and sun-bleached driftwood snagged upstream.
 * - Half-rotted overshot oak waterwheel with broken paddles and cracked shroud rim mounted on a
 *   rusted iron axle and gear hub beside a crumbled mossy stone watermill ruin wall.
 * - Leaning elevated timber mill-sluice flume trough with recessed dry channel feeding over the
 *   waterwheel crown.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_lnd_rotted_dam_waterwheel';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms V3 standard
const DIM_X = 148; // 5.92m across dam, spillway, and waterwheel bay
const DIM_Y = 104; // 4.16m streambed to ruined mill gable and leaning sluice
const DIM_Z = 112; // 4.48m upstream driftwood -> dam -> waterwheel -> plunge pool

const WHEEL_X = 94;
const WHEEL_Y = 38;
const WHEEL_Z = 72;
const WHEEL_R = 28;

export const facadePlan = Object.freeze({
  a: 10,
  b: 138,
  c: 12,
  d: 100,
  grade: 0,
  plate: 76,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..143 (cx = 74), z = 4..107 (cz = 56), y = 0..92 (minY = 0)
const NOMINAL_CX = 74;
const NOMINAL_CZ = 56;
const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const SPILLWAY_PLUNGE_CAVITY = Object.freeze({
  id: 'rotted_dam_spillway_plunge_pool',
  kind: 'stream_plunge_pool',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(12 * VOXEL_SIZE),
  surfaceY: r4(9.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 34, y0: 4, z0: 54, x1: 82, y1: 11, z1: 98 }),
  min: localNominal(34, 4, 54),
  max: localNominal(83, 12, 99),
});

const SLUICE_FLUME_CAVITY = Object.freeze({
  id: 'leaning_mill_sluice_flume',
  kind: 'mill_sluice_flume',
  bedY: r4(71 * VOXEL_SIZE),
  lipY: r4(78 * VOXEL_SIZE),
  surfaceY: r4(75.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 90, y0: 71, z0: 14, x1: 98, y1: 77, z1: 75 }),
  min: localNominal(90, 71, 14),
  max: localNominal(99, 78, 76),
});

const WATER_CAVITIES = Object.freeze([SPILLWAY_PLUNGE_CAVITY, SLUICE_FLUME_CAVITY]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'rotted_dam_spillway_plunge_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 1850,
    spillRimY: r4(12 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'spillway_plunge_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: r4((58 - NOMINAL_CX) * VOXEL_SIZE), y: r4(12 * VOXEL_SIZE), z: r4((76 - NOMINAL_CZ) * VOXEL_SIZE) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
  Object.freeze({
    id: 'leaning_mill_sluice_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    spillRimY: r4(78 * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'sluice_flume_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: r4((94 - NOMINAL_CX) * VOXEL_SIZE), y: r4(78 * VOXEL_SIZE), z: r4((44 - NOMINAL_CZ) * VOXEL_SIZE) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'rotted_dam_spillway_fall',
    kind: 'spillway_cascade',
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: Object.freeze([0.0, -2.6, 1.4]),
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze([r4((58 - NOMINAL_CX) * VOXEL_SIZE), r4(9.5 * VOXEL_SIZE), r4((68 - NOMINAL_CZ) * VOXEL_SIZE)]),
      Object.freeze([r4((64 - NOMINAL_CX) * VOXEL_SIZE), r4(9.5 * VOXEL_SIZE), r4((78 - NOMINAL_CZ) * VOXEL_SIZE)]),
    ]),
    targetContainerId: 'rotted_dam_spillway_plunge_pool',
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.018,
    mistLayerHeightM: 1.65,
    sprayIntensity: 0.54,
    windDriftMps: Object.freeze([0.35, 0.0, 0.22]),
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'flood_surge_mist',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dam_wheel_hub',
    approachLocal: Object.freeze({ position: Object.freeze({ x: r4((WHEEL_X - NOMINAL_CX) * VOXEL_SIZE), y: 0.0, z: r4((WHEEL_Z + 18 - NOMINAL_CZ) * VOXEL_SIZE) }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4((WHEEL_X - NOMINAL_CX) * VOXEL_SIZE), y: 0.0, z: r4((WHEEL_Z + 10 - NOMINAL_CZ) * VOXEL_SIZE) }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r4((WHEEL_X - NOMINAL_CX) * VOXEL_SIZE), y: 0.0, z: r4((WHEEL_Z + 22 - NOMINAL_CZ) * VOXEL_SIZE) }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_dam_spillway_rim',
    approachLocal: Object.freeze({ position: Object.freeze({ x: r4((58 - NOMINAL_CX) * VOXEL_SIZE), y: 0.0, z: r4((102 - NOMINAL_CZ) * VOXEL_SIZE) }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: r4((58 - NOMINAL_CX) * VOXEL_SIZE), y: 0.0, z: r4((96 - NOMINAL_CZ) * VOXEL_SIZE) }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: r4((58 - NOMINAL_CX) * VOXEL_SIZE), y: 0.0, z: r4((106 - NOMINAL_CZ) * VOXEL_SIZE) }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_dam_wheel_control', kind: 'control', socket: 'sock_dam_wheel_hub', at: localNominal(WHEEL_X, WHEEL_Y, WHEEL_Z) }),
    Object.freeze({ id: 'port_dam_spillway_clue', kind: 'clue', socket: 'sock_dam_spillway_rim', at: localNominal(58, 12, 94) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(46 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '朽坝旧水车',
  nameZh: '朽坝旧水车',
  nameEn: 'Rotted Timber-Dam Old Waterwheel',
  lore: '苔藓斑驳的石木拦截旧坝已被洪水冲出锯齿溢流缺口，朽木大水车断叶残轮倚在锈铁主轴与残破石磨坊断壁之间，倾歪木引水槽悬架于车顶，上游桩前缠满枯白浮木。',
  category: 'biome_wonder',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(140 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(93 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['landmark', 'decay', 'waterwheel', 'timber_dam', 'moss', 'ruin']),
});

const ATOMIC_SPEC = atomicSpec;

const KINETIC_METADATA = Object.freeze({
  waterwheelAxis: Object.freeze([1, 0, 0]),
  waterwheelPivot: localNominal(WHEEL_X, WHEEL_Y, WHEEL_Z),
  wheelRadiusMeters: r3(WHEEL_R * VOXEL_SIZE),
  gearHubPivot: localNominal(106, WHEEL_Y, WHEEL_Z),
  paddleCount: 14,
  nominalRpm: 5,
  weatheredState: 'half_rotted',
});

const FACILITIES = Object.freeze({
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'rotted_overshot_waterwheel',
      type: 'overshot_waterwheel_axle',
      axis: Object.freeze([1, 0, 0]),
      pivot: localNominal(WHEEL_X, WHEEL_Y, WHEEL_Z),
      gearRatio: 1.0,
      sluiceFlumeId: 'leaning_mill_sluice_flume',
      plungePoolId: 'rotted_dam_spillway_plunge_pool',
    }),
  ]),
});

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
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBeam(g, p0, p1, r, color, mat = 1) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    clampBox(g, x - r, y - r, z - r, x + r, y + r, z + r, color, mat);
  }
}

function addMossDrape(g, x, yTop, z, len, width, P) {
  for (let dx = 0; dx < width; dx += 1) {
    const drop = Math.max(3, len - ((dx * 3 + x) % 5));
    for (let dy = 0; dy < drop; dy += 1) {
      const col = dy < 2 ? P.mossLight : dy % 3 === 0 ? P.mossDark : P.mossMid;
      clampBox(g, x + dx, yTop - dy, z, x + dx, yTop - dy, z, col);
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    cobbleDark: coarsePaint('ashlar', 0x45494d, 4),
    cobbleMid: coarsePaint('ashlar', 0x5c6268, 4),
    cobbleLight: 0x7a8187,
    stoneDark: coarsePaint('ashlar', 0x4d5257, 4),
    stoneMid: coarsePaint('ashlar', 0x6a7075, 4),
    stoneLight: 0x8a9094,
    rotOakDark: coarsePaint('timber', 0x3f3126, 4),
    rotOakDarkFlat: 0x3f3126,
    rotOakMid: coarsePaint('timber', 0x594636, 4),
    rotOakMidFlat: 0x594636,
    weatheredLog: coarsePaint('timber', 0x705d4b, 4),
    driftwoodPale: coarsePaint('timber', 0x9e9282, 4),
    driftwoodLight: 0xb8ad9e,
    mossDark: 0x354f2d,
    mossMid: 0x4c6e3c,
    mossLight: 0x6b8c4f,
    rustDark: 0x4f2c1f,
    rustOrange: 0x874528,
    ironDark: 0x2c3136,
  };

  // =========================================================================
  // 1. GROUNDED RIVER-COBBLE STREAMBED & MOSSY RIVERBANK SHELVES (y = 0..14)
  // =========================================================================
  // Grounded cobble bed at y = 0..3 (x = 4..143, z = 4..107)
  clampBox(g, 4, 0, 4, 143, 3, 107, P.cobbleDark);
  // Scattered organic river cobbles & rounded stream boulders across streambed (zero periodic grid!)
  for (let gx = 0; gx < 11; gx += 1) {
    for (let gz = 0; gz < 8; gz += 1) {
      let h1 = Math.imul(gx * 37 + 13, 374761393) ^ Math.imul(gz * 53 + 29, 668265263);
      h1 = ((Math.imul(h1 ^ (h1 >>> 13), 1274126177) ^ (h1 >>> 16)) >>> 0) / 4294967296;
      let h2 = Math.imul(gx * 71 + 7, 668265263) ^ Math.imul(gz * 19 + 43, 374761393);
      h2 = ((Math.imul(h2 ^ (h2 >>> 13), 1274126177) ^ (h2 >>> 16)) >>> 0) / 4294967296;
      const x = Math.round(12 + gx * 11.5 + (h1 - 0.5) * 8);
      const z = Math.round(12 + gz * 11.5 + (h2 - 0.5) * 8);
      const h = 3 + Math.floor(h1 * 3.2);
      const r = 1 + Math.floor(h2 * 2.5);
      clampBox(g, x - r, 3, z - r, x + r, h, z + r, h1 > 0.52 ? P.cobbleLight : P.cobbleMid);
    }
  }
  // West & East mossy cobblestone stream banks (y = 4..14)
  clampBox(g, 4, 4, 4, 30, 11, 107, P.stoneDark);
  clampBox(g, 4, 12, 8, 24, 15, 98, P.stoneMid);
  clampBox(g, 4, 15, 10, 22, 16, 94, P.mossMid);
  clampBox(g, 112, 4, 4, 143, 12, 107, P.stoneDark);
  clampBox(g, 116, 13, 8, 143, 16, 102, P.stoneMid);
  clampBox(g, 118, 16, 10, 141, 17, 98, P.mossDark);

  // =========================================================================
  // 2. WEATHERED MOSSY STONE-AND-LOG CHECK-DAM WITH BREACHED SPILLWAY NOTCH
  // =========================================================================
  // Main battered stone-and-log timber check-dam spanning x = 8..136, z = 24..46, y = 4..44
  clampBox(g, 8, 4, 24, 136, 16, 48, P.stoneDark);
  clampBox(g, 10, 17, 26, 134, 30, 46, P.stoneMid);
  clampBox(g, 12, 31, 28, 132, 44, 44, P.rotOakMid);

  // Horizontal stacked timber crib logs embedded along downstream dam face (z = 44..47)
  for (let ly = 14; ly <= 42; ly += 4) {
    clampBox(g, 14, ly, 45, 130, ly + 2, 47, ly % 8 === 2 ? P.weatheredLog : P.rotOakDark);
  }

  // Vertical driven oak dam pilings along upstream (z = 22..26) & downstream (z = 46..50) faces
  for (let px = 16; px <= 130; px += 14) {
    const hUp = 46 + ((px * 5) % 8);
    const hDn = 44 + ((px * 3) % 7);
    // Upstream piling
    clampBox(g, px - 2, 4, 22, px + 2, hUp, 26, P.rotOakDark);
    clampBox(g, px - 2, 36, 21, px + 2, 37, 27, P.rustDark, 'forged_metal');
    // Downstream buttress piling
    clampBox(g, px - 2, 4, 46, px + 2, hDn, 50, P.weatheredLog);
    clampBox(g, px - 2, 28, 45, px + 2, 29, 51, P.rustOrange, 'forged_metal');
  }

  // Carve JAGGED BREACHED SPILLWAY NOTCH in the check-dam crest (x = 44..76, y = 22..54, z = 20..52)
  for (let x = 44; x <= 76; x += 1) {
    const dist = Math.abs(x - 60);
    const breachFloor = dist <= 10 ? 22 : 22 + Math.round((dist - 10) * 2.2);
    g.clearBox(x, breachFloor, 20, x, 54, 52);
    // Splintered broken timber crib stub ends jutting into the breach edges
    if (dist >= 11 && dist <= 15 && x % 2 === 0) {
      clampBox(g, x, breachFloor - 2, 34, x, breachFloor, 40, P.weatheredLog);
    }
  }
  // Stepped dry-stone spillway apron chute below the breach (x = 46..74, z = 44..56, y = 6..22)
  clampBox(g, 46, 14, 44, 74, 21, 49, P.stoneDark);
  clampBox(g, 46, 8, 50, 74, 14, 55, P.cobbleMid);

  // Thick hanging moss drapes cascading down the damp dam face & spillway edges
  for (const [mx, my, mz, len, w] of [
    [22, 44, 48, 16, 6],
    [36, 43, 48, 18, 5],
    [45, 34, 48, 12, 4],
    [76, 36, 48, 14, 5],
    [82, 44, 48, 17, 6],
    [116, 44, 48, 15, 7],
    [28, 44, 24, 14, 5],
    [86, 44, 24, 16, 6],
  ]) {
    addMossDrape(g, mx, my, mz, len, w, P);
  }

  // Weathered sun-bleached driftwood snagged diagonally against the upstream dam pilings (z = 10..24)
  addBeam(g, [18, 12, 12], [54, 25, 22], 2, P.driftwoodPale);
  addBeam(g, [34, 18, 16], [46, 30, 12], 1, P.driftwoodLight);
  addBeam(g, [26, 8, 18], [62, 18, 21], 1, P.driftwoodPale);
  strand(g, [[42, 22, 20], [50, 27, 16], [58, 31, 14]], P.driftwoodLight, 0);

  // =========================================================================
  // 3. CRUMBLED MOSSY STONE WATERMILL RUIN WALL (x = 106..138, z = 46..94)
  // =========================================================================
  // Heavy stone ruin pier & gable wall supporting the east waterwheel axle bearing
  for (let z = 46; z <= 94; z += 1) {
    // Jagged collapsed ruin top profile (peaks at y = 84 near z = 68, crumbles down to y = 44 at ends)
    const dist = Math.abs(z - 70);
    const ruinTop = Math.max(42, Math.round(84 - dist * 1.45 + ((z * 5) % 6)));
    clampBox(g, 108, 12, z, 134, ruinTop, z, z % 6 === 0 ? P.stoneDark : P.stoneMid);
    // Moss cap on crumbled ruin wall top
    clampBox(g, 109, ruinTop + 1, z, 133, ruinTop + 2, z, z % 2 === 0 ? P.mossMid : P.mossDark);
  }
  // Carve hollow interior ruin chamber & recessed arched stone window opening (z = 60..82)
  g.clearBox(115, 16, 54, 136, 70, 86);
  // Broken arched window overlooking the waterwheel on the west ruin face (x = 108..114, z = 64..76, y = 46..66)
  g.clearBox(107, 48, 66, 116, 65, 76);
  clampBox(g, 107, 47, 65, 114, 48, 77, P.stoneLight);
  // Stone axle bearing corbel block jutting out from the west ruin face (y = 32..42, z = 67..77)
  clampBox(g, 105, 32, 67, 109, 41, 77, P.stoneLight);
  addMossDrape(g, 107, 66, 56, 18, 6, P);
  addMossDrape(g, 107, 62, 84, 15, 5, P);

  // =========================================================================
  // 4. HALF-ROTTED OVERSHOT OAK WATERWHEEL, BROKEN PADDLES & RUSTED AXLE
  // =========================================================================
  // Outboard weathered timber bearing trestle supporting west end of axle (x = 74..80, z = 66..78)
  addBeam(g, [76, 4, 62], [77, 38, 72], 2, P.rotOakDark);
  addBeam(g, [76, 4, 82], [77, 38, 72], 2, P.rotOakDark);
  clampBox(g, 74, 34, 68, 80, 41, 76, P.rotOakMid);

  // Rusted forged-iron main axle shaft (x = 73..113, y = 36..40, z = 70..74)
  clampBox(g, 73, WHEEL_Y - 2, WHEEL_Z - 2, 113, WHEEL_Y + 2, WHEEL_Z + 2, P.rustDark, 'forged_metal');
  clampBox(g, 74, WHEEL_Y - 3, WHEEL_Z - 3, 79, WHEEL_Y + 3, WHEEL_Z + 3, P.ironDark, 'forged_metal');
  clampBox(g, 106, WHEEL_Y - 3, WHEEL_Z - 3, 111, WHEEL_Y + 3, WHEEL_Z + 3, P.ironDark, 'forged_metal');

  // Rusted iron & oak gear hub mounted on the axle next to the mill ruin wall (x = 102..105)
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 8.5 || (d <= 10.2 && ((Math.atan2(dy, dz) * 12 / (Math.PI * 2) + 12) % 1) < 0.45)) {
        clampBox(g, 103, WHEEL_Y + dy, WHEEL_Z + dz, 105, WHEEL_Y + dy, WHEEL_Z + dz, d > 8.2 ? P.rustOrange : P.rustDark, 'forged_metal');
      }
    }
  }

  // Twin half-rotted overshot oak wheel shrouds (x = 85..87 & x = 99..101) with cracked/missing upper-left arc!
  for (const sx of [85, 99]) {
    for (let dy = -WHEEL_R; dy <= WHEEL_R; dy += 1) {
      for (let dz = -WHEEL_R; dz <= WHEEL_R; dz += 1) {
        const dist = Math.hypot(dy, dz);
        const ang = Math.atan2(dy, dz); // -PI..PI
        // Authentic rotted break in outer shroud rim on one upper quadrant (ang between 1.85 and 2.35)
        const isRottedRimGap = sx === 85 && ang > 1.85 && ang < 2.35 && dist > WHEEL_R - 4;
        if (isRottedRimGap) continue;
        const isRim = dist >= WHEEL_R - 4.2 && dist <= WHEEL_R;
        const isInnerRing = dist >= 13.5 && dist <= 15.2;
        const isHub = dist <= 5.2;
        const isSpoke =
          !isHub &&
          dist < WHEEL_R - 3 &&
          (Math.abs(dy) <= 1.2 || Math.abs(dz) <= 1.2 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1.3);
        if (!isRim && !isInnerRing && !isHub && !isSpoke) continue;
        let col = isHub ? P.rustDark : P.rotOakDarkFlat;
        if (dy < -12 && (dy + dz) % 4 === 0) col = P.mossDark; // Damp algae/moss on lower wheel rim
        const mat = isHub ? 'forged_metal' : 1;
        clampBox(g, sx, WHEEL_Y + dy, WHEEL_Z + dz, sx + 2, WHEEL_Y + dy, WHEEL_Z + dz, col, mat);
      }
    }
  }

  // 14 overshot wooden bucket paddles (3 intentionally broken/splintered for authentic decay!)
  const PADDLES = 14;
  for (let b = 0; b < PADDLES; b += 1) {
    if (b === 3 || b === 8 || b === 11) {
      // Splintered partial paddle stub on only one side!
      const ang = (b * Math.PI * 2) / PADDLES;
      const py = Math.round(WHEEL_Y + Math.sin(ang) * (WHEEL_R - 2));
      const pz = Math.round(WHEEL_Z + Math.cos(ang) * (WHEEL_R - 2));
      clampBox(g, 96, py - 1, pz - 1, 100, py + 1, pz + 1, P.weatheredLog);
      continue;
    }
    const ang = (b * Math.PI * 2) / PADDLES;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let r = WHEEL_R - 6; r <= WHEEL_R; r += 1) {
      const py = Math.round(WHEEL_Y + sinA * r);
      const pz = Math.round(WHEEL_Z + cosA * r);
      const col = r === WHEEL_R && b % 3 === 0 ? P.mossMid : b % 2 === 0 ? P.rotOakMidFlat : P.weatheredLog;
      clampBox(g, 87, py, pz, 99, py, pz, col);
    }
  }

  // =========================================================================
  // 5. LEANING ELEVATED TIMBER MILL-SLUICE FLUME TROUGH (ZERO STATIC WATER!)
  // =========================================================================
  // Leaning wooden overshot sluice trough running from dam crest (z = 12, y = 76) to wheel top (z = 76, y = 69)
  for (let z = 12; z <= 76; z += 1) {
    const t = (z - 12) / 64;
    const baseY = Math.round(75 - 6 * t);
    // Subtle weathered sideways lean toward west (-X) as it spans toward the wheel
    const leanX = Math.round(t * 2);
    const fx0 = 88 - leanX;
    const fx1 = 100 - leanX;

    // Dry timber flume bottom planks & side boards
    clampBox(g, fx0, baseY, z, fx1, baseY + 1, z, P.rotOakMid);
    clampBox(g, fx0, baseY + 2, z, fx0 + 1, baseY + 8, z, P.weatheredLog);
    clampBox(g, fx1 - 1, baseY + 2, z, fx1, baseY + 8, z, P.weatheredLog);
    // Ensure recessed flume interior channel is 100% open air (ZERO painted water!)
    g.clearBox(fx0 + 2, baseY + 2, z, fx1 - 2, baseY + 12, z);

    // Timber cross-yokes & rusted iron straps every 12 voxels
    if (z % 12 === 0) {
      clampBox(g, fx0 - 1, baseY - 1, z, fx1 + 1, baseY + 1, z + 1, P.rotOakDarkFlat);
      clampBox(g, fx0 - 1, baseY + 2, z, fx0, baseY + 9, z + 1, P.rustDark, 'forged_metal');
      clampBox(g, fx1, baseY + 2, z, fx1 + 1, baseY + 9, z + 1, P.rustDark, 'forged_metal');
      addMossDrape(g, fx0 - 1, baseY, z, 9, 2, P);
    }
  }
  // Leaning braced timber trestle bents supporting the elevated mill-sluice (z = 22, 42, 60)
  for (const [tz, topY] of [[22, 74], [42, 72], [60, 70]]) {
    addBeam(g, [84, 16, tz], [88, topY, tz], 1, P.rotOakDark);
    addBeam(g, [104, 16, tz], [99, topY, tz], 1, P.rotOakDark);
    clampBox(g, 85, Math.round(topY * 0.65), tz - 1, 102, Math.round(topY * 0.65) + 2, tz + 1, P.weatheredLog);
    addBeam(g, [86, Math.round(topY * 0.65), tz], [99, topY - 1, tz], 0, P.rotOakMidFlat);
  }

  // Re-assert clean open-air dry spillway plunge-pool cavity (x = 34..82, y = 4..11, z = 54..98)
  g.clearBox(34, 4, 54, 82, 11, 98);
  // Restore outboard trestle foot cleanly outside the cavity
  clampBox(g, 74, 4, 60, 78, 12, 64, P.rotOakDark);
  clampBox(g, 74, 4, 80, 78, 12, 84, P.rotOakDark);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 8 && gr > b + 6) return y <= 16 ? 'moss' : 'foliage';
    if (r > gr + 12 && r > 70 && b < 85) return 'timber';
    if (y <= 6 && r < 95 && gr < 80) return 'soil';
    return 'stone';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec: ATOMIC_SPEC,
    interactionSockets,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    facadePlan,
    interiorMeta,
    kineticMetadata: KINETIC_METADATA,
    facilities: FACILITIES,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
