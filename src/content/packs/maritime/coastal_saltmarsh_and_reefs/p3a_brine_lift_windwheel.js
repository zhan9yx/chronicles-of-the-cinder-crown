/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p3a_brine_lift_windwheel.js
 * Phase 3 Wave P3A04 HM dry-container rework (Blueprint 402B):
 * `c10_cst_brine_lift_windwheel` (提卤风车架 / Wind-Driven Brine Lift Wheel).
 *
 * Coastal saltmarsh wind-driven brine-lifting mechanism grounded at y = 0:
 * - Salt-encrusted coral-limestone footings, mudflat apron, and saltmarsh reed tufts.
 * - Heavy braced driftwood A-frame tower bearing a 6-spar wooden wind-sail rotor hub with all
 *   6 canvas `clothParts` retained in BOTH LOD0 and LOD1 (`amplitude: 0.14..0.16` wind billow).
 * - Horizontal oak drive axle, wooden cogwheel gear train, and twin-chain bucket lift descending
 *   into a watertight dry-stone brine sump cavity feeding an elevated wooden brine flume trough,
 *   declared as pure-data `fluidContainers`, `fluidSources`, and `hydroRotors` (zero baked water).
 * - Storm-hooded coastal watchman lantern (`emissive_lamp`) mounted on the catwalk corner post
 *   for clear nocturnal silhouette readability.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c10_cst_brine_lift_windwheel';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04;
const DIM_X = 116; // 4.64m
const DIM_Y = 128; // 5.12m
const DIM_Z = 96; // 3.84m

const SUMP_BED_VY = 5; // 0.20m
const SUMP_SURFACE_VY = 13.5; // 0.54m
const SUMP_LIP_VY = 16; // 0.64m

const FLUME_BED_VY = 48; // 1.92m
const FLUME_SURFACE_VY = 51.5; // 2.06m
const FLUME_WEIR_VY = 53; // 2.12m
const FLUME_LIP_VY = 54; // 2.16m

const HUB_X = 45;
const HUB_Y = 78;
const HUB_Z = 27;

// Deterministic occupied extents: x = 4..111 (cx = 58), z = 6..89 (cz = 48), y = 0..121
const NOMINAL_CX = 58;
const NOMINAL_CZ = 48;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localX = (x) => r4((x - NOMINAL_CX) * VOXEL_SIZE);
const localY = (y) => r4(y * VOXEL_SIZE);
const localZ = (z) => r4((z - NOMINAL_CZ) * VOXEL_SIZE);
const localNominal = (x, y, z) => Object.freeze([localX(x), localY(y), localZ(z)]);
const localVec = (x, y, z) => Object.freeze({ x: localX(x), y: localY(y), z: localZ(z) });

export const facadePlan = Object.freeze({
  a: 12,
  b: 108,
  c: 14,
  d: 82,
  grade: 0,
  plate: 84,
});

const BRINE_SUMP_CAVITY = Object.freeze({
  id: 'brine_lift_stone_sump',
  kind: 'brine_sump',
  bedY: localY(SUMP_BED_VY),
  lipY: localY(SUMP_LIP_VY),
  surfaceY: localY(SUMP_SURFACE_VY),
  boundsVoxels: Object.freeze({ x0: 23, y0: SUMP_BED_VY, z0: 39, x1: 47, y1: SUMP_LIP_VY - 1, z1: 57 }),
  min: localNominal(23, SUMP_BED_VY, 39),
  max: localNominal(48, SUMP_LIP_VY, 58),
});

const FLUME_CHANNEL_CAVITY = Object.freeze({
  id: 'elevated_brine_flume_trough',
  kind: 'brine_flume',
  bedY: localY(FLUME_BED_VY),
  lipY: localY(FLUME_LIP_VY),
  surfaceY: localY(FLUME_SURFACE_VY),
  boundsVoxels: Object.freeze({ x0: 44, y0: FLUME_BED_VY, z0: 46, x1: 109, y1: FLUME_LIP_VY - 1, z1: 52 }),
  min: localNominal(44, FLUME_BED_VY, 46),
  max: localNominal(110, FLUME_LIP_VY, 53),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brine_lift_stone_sump',
    closedShell: true,
    initialMass: 0,
    capacityL: 334,
    spillRimY: localY(SUMP_LIP_VY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'sump_open_top',
        kind: 'open_top',
        localPos: localVec(35.5, SUMP_LIP_VY, 48.5),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(9.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'sump_brine_seep_inlet',
        kind: 'inlet',
        localPos: localVec(35.5, SUMP_BED_VY, 48.5),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(7 * VOXEL_SIZE),
      }),
    ]),
  }),
  Object.freeze({
    id: 'elevated_brine_flume_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 148,
    spillRimY: localY(FLUME_WEIR_VY),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'flume_open_top',
        kind: 'open_top',
        localPos: localVec(76.5, FLUME_LIP_VY, 49),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(3.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'hopper_bucket_inlet',
        kind: 'inlet',
        localPos: localVec(44, 55, 49),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: r3(3.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'flume_east_weir_outlet',
        kind: 'outlet',
        localPos: localVec(110, FLUME_WEIR_VY, 49),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r3(3 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "brine_sump_tidal_seep",
    kind: "brine_pump_intake",
    fluidKind: "water",
    targetContainerId: "brine_lift_stone_sump",
    position: Object.freeze([-0.9, 0.2, 0.02]),
    normal: Object.freeze([0, 1, 0]),
    thicknessM: 0.66,
    aeratedCore: true,
    flowVelocityMps: 0.95,
    causticDepthAbsorption: 0.58,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.9, 0.28, 0.02]), radiusM: 0.48 }),
    ]),
    flowRateLs: 0.85,
    radiusM: 0.28,
  }),
  Object.freeze({
    id: "brine_bucket_lift_discharge",
    kind: "bucket_lift_discharge",
    fluidKind: "water",
    targetContainerId: "elevated_brine_flume_trough",
    position: Object.freeze([-0.56, 2.2, 0.04]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.56,
    aeratedCore: true,
    flowVelocityMps: 1.15,
    causticDepthAbsorption: 0.52,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.48, 1.96, 0.04]), radiusM: 0.48 }),
    ]),
    flowRateLs: 0.65,
    radiusM: 0.14,
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'brine_wind_rotor',
    kind: 'wind_sail_rotor',
    pivot: localVec(HUB_X, HUB_Y, HUB_Z),
    axis: Object.freeze({ x: 0, y: 0, z: 1 }),
    bladeRadiusM: r3(42 * VOXEL_SIZE),
    bucketCount: 7,
    bladeCount: 6,
    nominalRpm: 14,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(46 * VOXEL_SIZE), r3(36 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'windwheel_service_catwalk',
      name: '提卤风车检修木台',
      floor: 1,
      floorYMeters: r3(46 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 32, x1: 58, y0: 46, y1: 76, z0: 56, z1: 68 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'aframe_service_ladder',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 52, x1: 58, y0: 4, y1: 46, z0: 66, z1: 72 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([]),
  waterCavities: Object.freeze([BRINE_SUMP_CAVITY, FLUME_CHANNEL_CAVITY]),
  fluidContainers,
  fluidSources,
  hydroRotors,
});

export const machineSpec = Object.freeze({
  itemId: ITEM_ID,
  archetype: 'BiomeAndLandformBase',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'brine_wind_rotor',
      kind: 'wind_rotor',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(HUB_X, HUB_Y, HUB_Z),
      bladeCount: 6,
      radiusMeters: r3(42 * VOXEL_SIZE),
      nominalRpm: 14,
    }),
    Object.freeze({
      id: 'brine_chain_bucket_lift',
      kind: 'chain_bucket_conveyor',
      driveRatio: 0.42,
      upperSprocket: localNominal(35, 66, 48),
      lowerSumpSprocket: localNominal(35, 9, 48),
      bucketCount: 7,
      dischargeFlumeId: 'elevated_brine_flume_trough',
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  itemId: ITEM_ID,
  category: 'biome_wonder',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'catwalk_maintenance_stand',
      role: 'operate',
      position: localNominal(45, 46, 63),
      facing: Object.freeze([0, 0, -1]),
    }),
    Object.freeze({
      id: 'salt_harvest_tub_access',
      role: 'gather',
      position: localNominal(81, 3, 20),
      facing: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'sock_p3a_windwheel_sump',
      kind: 'water',
      label: 'Draw brine water from the dry-stone windwheel sump',
      approachLocal: Object.freeze({
        position: localVec(35, 4, 68),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: localVec(35, SUMP_LIP_VY, 48),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: localVec(35, 4, 72),
        yaw: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_p3a_windwheel_catwalk',
      kind: 'clue',
      label: 'Inspect the timber wind-sail rotor and storm lantern catwalk',
      approachLocal: Object.freeze({
        position: localVec(45, 46, 66),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: localVec(45, 48, 58),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: localVec(45, 46, 68),
        yaw: 0,
      }),
    }),
  ]),
});

export const kineticMetadata = Object.freeze({
  rotorAxis: Object.freeze([0, 0, 1]),
  rotorPivot: localNominal(HUB_X, HUB_Y, HUB_Z),
  rotorRadiusMeters: r3(42 * VOXEL_SIZE),
  driveAxlePivot: localNominal(HUB_X, HUB_Y, 48),
  bucketLiftGearRatio: 0.42,
  bucketCount: 7,
  windDriven: true,
});

export const kineticParts = Object.freeze([]);

const FACILITIES = Object.freeze({
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'brine_wind_rotor',
      type: 'wind_turbine_rotor',
      axis: Object.freeze([0, 0, 1]),
      pivot: localNominal(HUB_X, HUB_Y, HUB_Z),
      gearRatio: 1.0,
    }),
    Object.freeze({
      id: 'brine_chain_bucket_lift',
      type: 'chain_bucket_pump',
      axis: Object.freeze([0, 1, 0]),
      pivot: localNominal(35, 38, 48),
      gearRatio: 0.42,
      intakeBasinId: 'brine_lift_stone_sump',
      outflowFlumeId: 'elevated_brine_flume_trough',
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '提卤风车架',
  nameZh: '提卤风车架',
  nameEn: 'Wind-Driven Brine Lift Wheel',
  lore: '滨海盐沼石基之上架设粗大漂流木人字高架，前置六辐鼓风布帆风轮与木齿主轴，驱动双链木斗自干石卤井汲取卤水倾入高架木槽，检修台角悬挂防风值守提灯。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(108 * VOXEL_SIZE),
  footprintD: r3(84 * VOXEL_SIZE),
  totalHeightM: r3(122 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: BRINE_SUMP_CAVITY,
  fluidContainers,
  fluidSources,
  hydroRotors,
  tags: Object.freeze(['maritime', 'saltmarsh', 'windwheel', 'brine_lift', 'mechanism', 'coastal_industry']),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber_oak') {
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

function addTimberBeam(g, p0, p1, r, color, mat = 'timber_oak') {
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

function addCogwheel(g, cx, cy, z0, z1, radius, teethCount, P) {
  for (let dx = -radius - 3; dx <= radius + 3; dx += 1) {
    for (let dy = -radius - 3; dy <= radius + 3; dy += 1) {
      const dist = Math.hypot(dx, dy);
      const isHub = dist <= 3.2;
      const isRim = dist >= radius - 2.6 && dist <= radius;
      const isSpoke =
        !isHub &&
        dist < radius - 2 &&
        (Math.abs(dx) <= 1.0 || Math.abs(dy) <= 1.0 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1.0);
      let isTooth = false;
      if (dist > radius && dist <= radius + 2.6) {
        const ang = Math.atan2(dy, dx);
        const phase = ((ang / (Math.PI * 2)) * teethCount + teethCount) % 1;
        if (phase < 0.44) isTooth = true;
      }
      if (!isHub && !isRim && !isSpoke && !isTooth) continue;
      const col = isHub ? P.ironDark : isTooth ? P.timberLight : P.timberBodyFlat;
      const mat = isHub ? 'forged_metal' : 'timber_oak';
      clampBox(g, cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, col, mat);
    }
  }
}

function addLiftBucket(g, cx, cy, cz, P) {
  clampBox(g, cx - 2, cy - 2, cz - 2, cx + 2, cy + 2, cz + 2, P.timberAccent);
  g.clearBox(cx - 1, cy, cz - 1, cx + 1, cy + 2, cz + 1);
  clampBox(g, cx - 2, cy - 1, cz - 2, cx + 2, cy - 1, cz + 2, P.ironDark, 'forged_metal');
  clampBox(g, cx - 2, cy + 3, cz, cx + 2, cy + 3, cz, P.ironDark, 'forged_metal');
}

function addReedTuft(g, cx, baseY, cz, height, P) {
  for (const [dx, dz, dh] of [[0, 0, 0], [-2, 1, -3], [2, -1, -2], [-1, -2, -4], [1, 2, -5]]) {
    const h = Math.max(6, height + dh);
    strand(
      g,
      [
        [cx + dx, baseY, cz + dz],
        [cx + dx + (dx > 0 ? 1 : -1), baseY + Math.floor(h * 0.6), cz + dz],
        [cx + dx + (dx > 0 ? 2 : -2), baseY + h, cz + dz + (dz > 0 ? 1 : -1)],
      ],
      dh === 0 ? P.reedMid : P.reedDark,
      0,
      'foliage_reed'
    );
    clampBox(
      g,
      cx + dx + (dx > 0 ? 2 : -2),
      baseY + h - 1,
      cz + dz + (dz > 0 ? 1 : -1),
      cx + dx + (dx > 0 ? 2 : -2),
      baseY + h,
      cz + dz + (dz > 0 ? 1 : -1),
      P.reedTip
    );
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const finishCtx = { ...ctx, lodLevel };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    mudflatBase: coarsePaint('ashlar', 0x575247, 4),
    coralDark: coarsePaint('ashlar', 0x7d7668, 4),
    coralStone: coarsePaint('ashlar', 0xaba18f, 4),
    coralLight: 0xc5bca9,
    sumpBedDark: coarsePaint('ashlar', 0x5f5a50, 4),
    saltCrustWhite: 0xf4f2e8,
    saltCrustPale: 0xe3dfd2,
    timberDeep: 0x453425,
    timberDark: coarsePaint('timber', 0x5c4634, 4),
    timberDarkFlat: 0x5c4634,
    timberBody: coarsePaint('timber', 0x7d6148, 4),
    timberBodyFlat: 0x7d6148,
    timberAccent: 0x997859,
    timberLight: 0xb3906c,
    sparWood: 0xa6835c,
    hempRope: 0xc2a673,
    hempDark: 0x9e8355,
    ironDark: 0x2e343a,
    bronze: 0xb58842,
    lampCore: 0xffd27a,
    lampWarm: 0xffb347,
    sailCream: 0xe6decb,
    sailOchre: 0xd6c4a0,
    reedDark: 0x3b5831,
    reedMid: 0x567942,
    reedTip: 0x9e8c52,
  };

  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED SALTMARSH BASE & WEATHERED SALT-ENCRUSTED STONE FOOTINGS
  // =========================================================================
  clampBox(g, 8, 0, 12, 108, 2, 84, P.mudflatBase);
  clampBox(g, 4, 0, 24, 111, 2, 72, P.mudflatBase);
  clampBox(g, 20, 0, 6, 86, 2, 89, P.mudflatBase);
  clampBox(g, 14, 3, 18, 74, 4, 78, P.coralDark);

  const legFootings = [
    [24, 24],
    [66, 24],
    [24, 72],
    [66, 72],
  ];
  for (const [fx, fz] of legFootings) {
    clampBox(g, fx - 7, 0, fz - 7, fx + 7, 7, fz + 7, P.coralDark);
    clampBox(g, fx - 6, 8, fz - 6, fx + 6, 13, fz + 6, P.coralStone);
    clampBox(g, fx - 7, 13, fz - 7, fx + 7, 14, fz + 7, P.coralLight);
    clampBox(g, fx - 8, 3, fz - 6, fx + 8, 5, fz + 6, P.saltCrustPale);
    clampBox(g, fx - 6, 14, fz - 6, fx + 6, 15, fz + 6, P.saltCrustWhite);
  }

  // =========================================================================
  // 2. WATERTIGHT DRY-STONE BRINE SUMP CAVITY (ZERO BAKED WATER VOXELS)
  // =========================================================================
  clampBox(g, 18, 2, 34, 52, 15, 62, P.coralStone);
  clampBox(g, 17, 15, 33, 53, 16, 63, P.coralLight);
  clampBox(g, 18, 16, 34, 52, 17, 36, P.saltCrustWhite);
  clampBox(g, 18, 16, 60, 52, 17, 62, P.saltCrustWhite);
  clampBox(g, 18, 16, 34, 20, 17, 62, P.saltCrustPale);
  clampBox(g, 50, 16, 34, 52, 17, 62, P.saltCrustPale);
  g.clearBox(23, SUMP_BED_VY, 39, 47, 19, 57);
  clampBox(g, 23, 2, 39, 47, SUMP_BED_VY - 1, 57, P.sumpBedDark);
  clampBox(g, 33, 5, 44, 37, 8, 45, P.coralDark);
  clampBox(g, 33, 5, 51, 37, 8, 52, P.coralDark);

  // =========================================================================
  // 3. COASTAL TIMBER A-FRAME TOWER, BRACING, CATWALK & WATCHMAN LANTERN
  // =========================================================================
  const legDefs = [
    [[24, 14, 24], [38, 78, 39]],
    [[66, 14, 24], [52, 78, 39]],
    [[24, 14, 72], [38, 78, 57]],
    [[66, 14, 72], [52, 78, 57]],
  ];
  for (const [p0, p1] of legDefs) {
    addTimberBeam(g, p0, p1, 2, P.timberDark);
  }

  for (const [y, x0, x1, z0, z1] of [
    [32, 26, 64, 27, 69],
    [54, 31, 59, 32, 64],
    [74, 36, 54, 37, 59],
  ]) {
    clampBox(g, x0, y, z0 - 1, x1, y + 3, z0 + 2, P.timberBody);
    clampBox(g, x0, y, z1 - 2, x1, y + 3, z1 + 1, P.timberBody);
    clampBox(g, x0 - 1, y, z0, x0 + 2, y + 3, z1, P.timberBody);
    clampBox(g, x1 - 2, y, z0, x1 + 1, y + 3, z1, P.timberBody);
    for (const ix of [x0, x1]) {
      for (const iz of [z0, z1]) {
        clampBox(g, ix - 2, y - 1, iz - 2, ix + 2, y + 4, iz + 2, P.ironDark, 'forged_metal');
      }
    }
  }

  addTimberBeam(g, [27, 34, 29], [33, 54, 62], 1, P.timberAccent);
  addTimberBeam(g, [27, 34, 67], [33, 54, 34], 1, P.timberAccent);
  addTimberBeam(g, [63, 34, 29], [57, 54, 62], 1, P.timberAccent);
  addTimberBeam(g, [63, 34, 67], [57, 54, 34], 1, P.timberAccent);
  addTimberBeam(g, [34, 56, 62], [56, 74, 58], 1, P.timberAccent);
  addTimberBeam(g, [56, 56, 62], [34, 74, 58], 1, P.timberAccent);

  // Crown bearing head, bronze pillow-block journals & weather-hood
  clampBox(g, 37, 76, 36, 53, 81, 60, P.timberDark);
  clampBox(g, 41, 75, 34, 49, 82, 39, P.bronze, 'forged_metal');
  clampBox(g, 41, 75, 57, 49, 82, 62, P.bronze, 'forged_metal');
  clampBox(g, 35, 83, 35, 55, 85, 61, P.timberBody);
  clampBox(g, 38, 86, 37, 52, 88, 59, P.timberAccent);
  clampBox(g, 42, 89, 39, 48, 90, 57, P.timberLight);

  // Elevated maintenance catwalk deck + guardrails + ladder
  clampBox(g, 30, 44, 57, 60, 46, 69, P.timberBody);
  clampBox(g, 30, 55, 67, 60, 57, 69, P.timberLight);
  for (const rx of [31, 45, 59]) {
    clampBox(g, rx, 47, 67, rx + 1, 56, 68, P.timberDarkFlat);
  }
  clampBox(g, 52, 4, 69, 53, 46, 70, P.timberAccent);
  clampBox(g, 57, 4, 69, 58, 46, 70, P.timberAccent);
  for (let ly = 7; ly <= 43; ly += 4) {
    clampBox(g, 53, ly, 69, 57, ly, 70, P.timberLight);
  }

  // Storm-hooded coastal watchman lantern (`emissive_lamp`) on SE catwalk post (x = 59..65, y = 55..66, z = 67..70)
  clampBox(g, 59, 56, 67, 60, 65, 68, P.timberDarkFlat);
  clampBox(g, 59, 64, 67, 65, 65, 68, P.ironDark, 'forged_metal');
  clampBox(g, 64, 62, 67, 65, 64, 68, P.ironDark, 'forged_metal');
  // Lantern iron hood & base tray
  clampBox(g, 62, 61, 65, 67, 62, 70, P.ironDark, 'forged_metal');
  clampBox(g, 63, 56, 66, 66, 56, 69, P.ironDark, 'forged_metal');
  // Warm self-illuminated lamp mantle (`emissive_lamp`)
  clampBox(g, 63, 57, 66, 66, 60, 69, P.lampCore, 'emissive_lamp');
  clampBox(g, 64, 58, 67, 65, 59, 68, P.lampWarm, 'emissive_lamp');
  // Second watchman warning beacon on crown weather-hood front eaves (x = 44..46, y = 85..88, z = 32..35)
  clampBox(g, 43, 88, 32, 47, 89, 36, P.ironDark, 'forged_metal');
  clampBox(g, 44, 85, 33, 46, 87, 35, P.lampCore, 'emissive_lamp');
  clampBox(g, 43, 84, 32, 47, 84, 36, P.ironDark, 'forged_metal');

  // =========================================================================
  // 4. WIND-SAIL ROTOR HUB, 6 SPARS & ALL 6 CANVAS SAILS (`clothParts` IN LOD0 & LOD1)
  // =========================================================================
  clampBox(g, HUB_X - 2, HUB_Y - 2, 21, HUB_X + 2, HUB_Y + 2, 64, P.timberDark);
  clampBox(g, HUB_X - 5, HUB_Y - 5, 24, HUB_X + 5, HUB_Y + 5, 29, P.timberDeep);
  clampBox(g, HUB_X - 6, HUB_Y - 3, 25, HUB_X + 6, HUB_Y + 3, 28, P.ironDark, 'forged_metal');
  clampBox(g, HUB_X - 3, HUB_Y - 6, 25, HUB_X + 3, HUB_Y + 6, 28, P.ironDark, 'forged_metal');
  clampBox(g, HUB_X - 2, HUB_Y - 2, 19, HUB_X + 2, HUB_Y + 2, 23, P.bronze, 'forged_metal');

  const BLADE_COUNT = 6;
  const ROTOR_R = 42;
  for (let b = 0; b < BLADE_COUNT; b += 1) {
    const ang = (b * Math.PI * 2) / BLADE_COUNT + Math.PI / 6;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const tipX = Math.round(HUB_X + cosA * ROTOR_R);
    const tipY = Math.round(HUB_Y + sinA * ROTOR_R);

    addTimberBeam(g, [HUB_X, HUB_Y, HUB_Z], [tipX, tipY, HUB_Z], 1, P.sparWood);

    const perpX = -sinA;
    const perpY = cosA;
    const rail0X = Math.round(HUB_X + cosA * 12 + perpX * 8);
    const rail0Y = Math.round(HUB_Y + sinA * 12 + perpY * 8);
    const rail1X = Math.round(HUB_X + cosA * (ROTOR_R - 2) + perpX * 10);
    const rail1Y = Math.round(HUB_Y + sinA * (ROTOR_R - 2) + perpY * 10);
    addTimberBeam(g, [rail0X, rail0Y, HUB_Z - 1], [rail1X, rail1Y, HUB_Z - 1], 0, P.timberAccent);

    const battens = isLod1 ? [0.35, 0.65, 0.92] : [0.32, 0.48, 0.64, 0.8, 0.94];
    for (const rFrac of battens) {
      const rDist = ROTOR_R * rFrac;
      const sx = Math.round(HUB_X + cosA * rDist);
      const sy = Math.round(HUB_Y + sinA * rDist);
      const ex = Math.round(sx + perpX * (7.5 + rFrac * 2.5));
      const ey = Math.round(sy + perpY * (7.5 + rFrac * 2.5));
      addTimberBeam(g, [sx, sy, HUB_Z - 1], [ex, ey, HUB_Z - 1], 0, P.timberLight);
    }

    // All 6 canvas wind-sail cloth panels retained unconditionally across LOD0 and LOD1
    const midDist = ROTOR_R * 0.62;
    const sailCx = HUB_X + cosA * midDist + perpX * 4.5;
    const sailCy = HUB_Y + sinA * midDist + perpY * 4.5;
    clothSpecs.push({
      pos: [sailCx, sailCy, HUB_Z - 2.2],
      size: [r3(26 * VOXEL_SIZE), r3(9.5 * VOXEL_SIZE)],
      rotation: [0, 0, r4(ang)],
      tint: b % 2 === 0 ? P.sailCream : P.sailOchre,
      pin: 'left',
      amplitude: b % 2 === 0 ? 0.16 : 0.14,
    });
  }

  for (const ringR of [18, 34]) {
    const stepDeg = isLod1 ? 8 : 4;
    for (let deg = 0; deg < 360; deg += stepDeg) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(HUB_X + Math.cos(rad) * ringR);
      const ry = Math.round(HUB_Y + Math.sin(rad) * ringR);
      clampBox(g, rx, ry, HUB_Z, rx, ry, HUB_Z + 1, P.timberAccent);
    }
  }

  // =========================================================================
  // 5. WOODEN COG-AND-AXLE DRIVE SHAFT & CHAIN-BUCKET LIFT FRAME
  // =========================================================================
  addCogwheel(g, HUB_X, HUB_Y, 47, 50, 12, 14, P);
  addCogwheel(g, 35, 66, 47, 50, 7, 10, P);
  clampBox(g, 34, 65, 42, 36, 67, 55, P.ironDark, 'forged_metal');
  clampBox(g, 33, 62, 41, 37, 72, 43, P.timberDarkFlat);
  clampBox(g, 33, 62, 53, 37, 72, 55, P.timberDarkFlat);

  clampBox(g, 33, 8, 46, 37, 10, 50, P.ironDark, 'forged_metal');

  for (const chainX of [31, 39]) {
    for (let y = 10; y <= 65; y += 1) {
      clampBox(
        g,
        chainX,
        y,
        48,
        chainX,
        y,
        48,
        ((y & 1) === 0) ? P.ironDark : P.hempDark,
        ((y & 1) === 0) ? 'forged_metal' : 'rope_hemp'
      );
    }
  }
  for (const by of [16, 30, 44, 58]) {
    addLiftBucket(g, 39, by, 48, P);
  }
  for (const by of [23, 37, 51]) {
    addLiftBucket(g, 31, by, 48, P);
  }

  // Brine-receiving hopper catching bucket discharge
  clampBox(g, 39, 47, 43, 47, 56, 55, P.timberBody);
  g.clearBox(41, 49, 45, 47, 57, 53);
  clampBox(g, 39, 56, 43, 47, 57, 44, P.saltCrustWhite);
  clampBox(g, 39, 56, 54, 47, 57, 55, P.saltCrustWhite);

  // =========================================================================
  // 6. WATERTIGHT ELEVATED WOODEN BRINE FLUME TROUGH ON TIMBER TRESTLE BENTS
  // =========================================================================
  clampBox(g, 44, 46, 44, 111, 54, 54, P.timberBody);
  // Carve recessed flume channel while preserving watertight east end-weir bulkhead at x = 110..111
  g.clearBox(44, FLUME_BED_VY, 46, 109, 56, 52);
  clampBox(g, 44, 47, 46, 110, 47, 52, P.timberDarkFlat);
  // East end-weir sill (y = 48..52 at x = 110..111) so brine never floats at the open tail
  clampBox(g, 110, 48, 46, 111, 52, 52, P.timberDarkFlat);
  clampBox(g, 110, 52, 46, 111, 53, 52, P.saltCrustWhite);

  for (let fx = 52; fx <= 108; fx += 12) {
    clampBox(g, fx - 1, 45, 43, fx + 1, 55, 45, P.timberDarkFlat);
    clampBox(g, fx - 1, 45, 53, fx + 1, 55, 55, P.timberDarkFlat);
    clampBox(g, fx - 1, 44, 43, fx + 1, 46, 55, P.timberAccent);
    if (!isLod1) {
      clampBox(g, fx, 41, 44, fx, 44, 44, P.saltCrustWhite);
      clampBox(g, fx, 42, 54, fx, 44, 54, P.saltCrustPale);
    }
  }

  for (const bx of [68, 86, 104]) {
    clampBox(g, bx - 4, 0, 38, bx + 4, 5, 60, P.coralDark);
    clampBox(g, bx - 3, 5, 39, bx + 3, 6, 59, P.saltCrustPale);
    addTimberBeam(g, [bx, 6, 41], [bx, 45, 45], 1, P.timberDark);
    addTimberBeam(g, [bx, 6, 57], [bx, 45, 53], 1, P.timberDark);
    clampBox(g, bx - 1, 24, 42, bx + 1, 26, 56, P.timberAccent);
    addTimberBeam(g, [bx, 25, 43], [bx, 44, 53], 0, P.timberBodyFlat);
    addTimberBeam(g, [bx, 25, 55], [bx, 44, 45], 0, P.timberBodyFlat);
  }

  // =========================================================================
  // 7. COILED HEMP ROPE, SALT HARVEST TUB & SALTMARSH REED TUFTS
  // =========================================================================
  const ropeCx = 78;
  const ropeCz = 68;
  for (let tier = 0; tier < 3; tier += 1) {
    const rOut = 6 - tier * 0.4;
    const rIn = 2.6;
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rIn && d <= rOut) {
          const col = (dx + dz + tier) % 2 === 0 ? P.hempRope : P.hempDark;
          clampBox(g, ropeCx + dx, 3 + tier * 2, ropeCz + dz, ropeCx + dx, 4 + tier * 2, ropeCz + dz, col);
        }
      }
    }
  }
  strand(g, [[ropeCx - 4, 3, ropeCz + 3], [ropeCx - 9, 3, ropeCz + 5], [ropeCx - 13, 4, ropeCz + 3]], P.hempRope, 0, 'rope_hemp');

  clampBox(g, 76, 3, 24, 86, 11, 34, P.timberBody);
  clampBox(g, 75, 5, 23, 87, 6, 35, P.ironDark, 'forged_metal');
  clampBox(g, 75, 9, 23, 87, 10, 35, P.ironDark, 'forged_metal');
  clampBox(g, 77, 11, 25, 85, 13, 33, P.saltCrustWhite);
  clampBox(g, 79, 14, 27, 83, 15, 31, P.saltCrustWhite);

  if (!isLod1) {
    addReedTuft(g, 11, 3, 28, 16, P);
    addReedTuft(g, 13, 3, 74, 14, P);
    addReedTuft(g, 95, 3, 28, 15, P);
    addReedTuft(g, 97, 3, 72, 13, P);
  }

  // Re-assert clean open-air brine sump cavity & submerged sprocket/chain
  g.clearBox(23, SUMP_BED_VY, 39, 47, 16, 57);
  clampBox(g, 33, 8, 46, 37, 10, 50, P.ironDark, 'forged_metal');
  for (const chainX of [31, 39]) {
    for (let y = 10; y <= 16; y += 1) {
      clampBox(
        g,
        chainX,
        y,
        48,
        chainX,
        y,
        48,
        ((y & 1) === 0) ? P.ironDark : P.hempDark,
        ((y & 1) === 0) ? 'forged_metal' : 'rope_hemp'
      );
    }
  }
  addLiftBucket(g, 39, 16, 48, P);

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR ALL 6 `clothParts` (LOD0 & LOD1)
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

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 1.05),
      })
    )
  );

  return finish(ITEM_ID, g, finishCtx, {
    spec,
    machineSpec,
    furnishingMeta,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticMetadata,
    facilities: FACILITIES,
    kineticParts,
    clothParts,
    groundOffsetY: 0,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_p3a_windwheel_sump',
    kind: 'water',
    label: 'Draw brine water from the dry-stone windwheel sump',
    approachLocal: Object.freeze({
      position: localVec(35, 4, 68),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: localVec(35, SUMP_LIP_VY, 48),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: localVec(35, 4, 72),
      yaw: 0,
    }),
  }),
  Object.freeze({
    id: 'sock_p3a_windwheel_catwalk',
    kind: 'clue',
    label: 'Inspect the timber wind-sail rotor and storm lantern catwalk',
    approachLocal: Object.freeze({
      position: localVec(45, 46, 66),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: localVec(45, 48, 58),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: localVec(45, 46, 68),
      yaw: 0,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'p3a_brine_sump_water',
      kind: 'water',
      socket: 'sock_p3a_windwheel_sump',
      at: localNominal(35, SUMP_LIP_VY, 48),
    }),
    Object.freeze({
      id: 'p3a_catwalk_clue',
      kind: 'clue',
      socket: 'sock_p3a_windwheel_catwalk',
      at: localNominal(45, 48, 58),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.012,
  mistLayerHeightM: 1.3,
  sprayIntensity: 0.24,
  windDriftMps: 2.4,
  ambientWarmth: 0.6,
});

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  fluidContainers,
  fluidSources,
  hydroRotors,
  machineSpec,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  atmosphereProfile,
  kineticMetadata,
  kineticParts,
  spec,
  build,
});
