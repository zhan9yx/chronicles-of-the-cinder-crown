/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/wt_01_brine_settling_basin.js
 * Skill 15 Mastercraft Phase 1 dry-container module (Blueprint 402B):
 * `c10_cst_brine_settling_basin` (卤水沉淀池 / Masonry Brine Settling Cistern).
 *
 * Coastal saltmarsh brine-settling cistern architecture:
 * - Grounded coastal limestone and weathered-brick stepped plinth at y = 0 with reed tufts.
 * - Coral-stone and weathered-brick two-chamber settling cistern with white salt-encrusted
 *   coping rim, central perforated gravel-filter baffle weir, and deep recessed watertight
 *   dry-stone settling cavities (zero baked water voxels; declared via pure-data
 *   `fluidContainers` and `fluidSources`).
 * - West timber intake sluice flume on trestle bents with vertical lift-paddle gate frame,
 *   east carved limestone outflow spout, wooden salt-rake leaning against the south wall,
 *   and salt-harvest bucket and basket.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_brine_settling_basin';

const VOXEL_SIZE = 0.035; // <= 0.05m flora_and_landforms standard
const DIM_X = 136; // 4.76m
const DIM_Y = 64; // 2.24m
const DIM_Z = 120; // 4.20m

export const facadePlan = Object.freeze({
  a: 16,
  b: 120,
  c: 16,
  d: 104,
  grade: 8,
  plate: 35,
});

const FLOOR_VY = 11;
const WEIR_VY = 26;
const RIM_VY = 35;
const WATER_VY = 29;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..131 (cx = 68), z = 4..115 (cz = 60), y = 0..55 (minY = 0)
const NOMINAL_CX = 68;
const NOMINAL_CZ = 60;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const localVec = (x, y, z) =>
  Object.freeze({
    x: r4((x - NOMINAL_CX) * VOXEL_SIZE),
    y: r4(y * VOXEL_SIZE),
    z: r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  });

const WEST_CHAMBER = Object.freeze({
  id: 'brine_raw_settling_chamber',
  kind: 'brine_settling_chamber',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 24, y0: FLOOR_VY, z0: 24, x1: 63, y1: RIM_VY - 1, z1: 96 }),
  min: localPos(24, FLOOR_VY, 24),
  max: localPos(64, RIM_VY, 97),
});

const EAST_CHAMBER = Object.freeze({
  id: 'brine_clarified_settling_chamber',
  kind: 'brine_settling_chamber',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4((WATER_VY - 1) * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 71, y0: FLOOR_VY, z0: 24, x1: 112, y1: RIM_VY - 1, z1: 96 }),
  min: localPos(71, FLOOR_VY, 24),
  max: localPos(113, RIM_VY, 97),
});

const WATER_CAVITIES = Object.freeze([WEST_CHAMBER, EAST_CHAMBER]);

const SETTLING_BASIN_META = Object.freeze({
  id: 'brine_two_chamber_settling_basin',
  kind: 'brine_settling_cistern',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: localPos(126, 26, 60),
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 24, y0: FLOOR_VY, z0: 24, x1: 112, y1: RIM_VY - 1, z1: 96 }),
  min: localPos(24, FLOOR_VY, 24),
  max: localPos(113, RIM_VY, 97),
  chambers: WATER_CAVITIES,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brine_raw_settling_chamber',
    closedShell: true,
    initialMass: 0,
    capacityL: 1878,
    spillRimY: r4(WEIR_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_chamber_open_top',
        kind: 'open_top',
        localPos: localVec(43.5, RIM_VY, 60),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(20 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'west_sluice_inlet',
        kind: 'inlet',
        localPos: localVec(27, 39, 60),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r3(4.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'baffle_weir_outlet',
        kind: 'outlet',
        localPos: localVec(67, WEIR_VY, 60),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r3(5 * VOXEL_SIZE),
      }),
    ]),
  }),
  Object.freeze({
    id: 'brine_clarified_settling_chamber',
    closedShell: true,
    initialMass: 0,
    capacityL: 1972,
    spillRimY: r4(WEIR_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_chamber_open_top',
        kind: 'open_top',
        localPos: localVec(91.5, RIM_VY, 60),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r3(21 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'baffle_weir_inlet',
        kind: 'inlet',
        localPos: localVec(71, WEIR_VY, 60),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r3(5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'east_spout_outlet',
        kind: 'outlet',
        localPos: localVec(126, WEIR_VY, 60),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r3(3.5 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "brine_intake_sluice_source",
    kind: "sluice_intake",
    fluidKind: "water",
    targetContainerId: "brine_raw_settling_chamber",
    position: Object.freeze([-1.435, 1.365, 0]),
    normal: Object.freeze([1, 0, 0]),
    thicknessM: 0.64,
    aeratedCore: true,
    flowVelocityMps: 1.2,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-1.19, 0.455, 0]), radiusM: 0.48 }),
    ]),
    flowRateLs: 1.2,
    radiusM: 0.158,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  name: '卤水沉淀池',
  nameZh: '卤水沉淀池',
  nameEn: 'Masonry Brine Settling Cistern',
  lore: '滨海珊瑚石与旧红砖阶梯砌筑的双槽澄卤沉淀池，池沿凝结白霜盐壳，西侧架木制引卤水闸槽，池壁倚长柄木盐耙，池底保留干石凹槽以承接实时卤水流体。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: facadePlan.grade,
  footprintW: r3(128 * VOXEL_SIZE),
  footprintD: r3(112 * VOXEL_SIZE),
  totalHeightM: r3(56 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: SETTLING_BASIN_META,
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['maritime', 'saltmarsh', 'brine_cistern', 'water_feature', 'coastal_industry']),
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
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addReedTuft(g, cx, baseY, cz, height, P) {
  for (const [dx, dz, dh] of [[0, 0, 0], [-2, 1, -3], [2, -1, -2], [-1, -2, -4], [1, 2, -5]]) {
    const h = Math.max(6, height + dh);
    strand(g, [
      [cx + dx, baseY, cz + dz],
      [cx + dx + (dx > 0 ? 1 : -1), baseY + Math.floor(h * 0.6), cz + dz],
      [cx + dx + (dx > 0 ? 2 : -2), baseY + h, cz + dz + (dz > 0 ? 1 : -1)],
    ], dh === 0 ? P.reedMid : P.reedDark, 0);
    clampBox(g, cx + dx + (dx > 0 ? 2 : -2), baseY + h - 1, cz + dz + (dz > 0 ? 1 : -1), cx + dx + (dx > 0 ? 2 : -2), baseY + h, cz + dz + (dz > 0 ? 1 : -1), P.reedTip);
  }
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    mudflatBase: coarsePaint('ashlar', 0x5c584e, 4),
    coralStone: coarsePaint('ashlar', 0xb5aa96, 4),
    coralWarm: coarsePaint('ashlar', 0xc9bea6, 4),
    coralDark: coarsePaint('ashlar', 0x8a8172, 4),
    weatheredBrick: coarsePaint('ashlar', 0x9c5540, 4),
    weatheredBrickDark: 0x7d402f,
    gravelBed: coarsePaint('ashlar', 0x6e685c, 4),
    saltCrustWhite: 0xf2f0e6,
    saltCrustPale: 0xe3dfd2,
    driftwoodDark: coarsePaint('timber', 0x594534, 4),
    driftwoodDarkFlat: 0x594534,
    driftwoodMid: coarsePaint('timber', 0x82674f, 4),
    driftwoodMidFlat: 0x82674f,
    rakeWood: 0xa6825c,
    ironDark: 0x2f353b,
    bronze: 0xb88b44,
    reedDark: 0x3b5932,
    reedMid: 0x567a42,
    reedTip: 0x9e8c52,
    basketWicker: 0xb58f53,
  };

  // =========================================================================
  // 1. GROUNDED COASTAL SALTMARSH BASE & STEPPED FOOTING (y = 0..7)
  // =========================================================================
  // Grounded stone & compacted saltmarsh pad spanning x = 4..131 (128 vx), z = 4..115 (112 vx)
  clampBox(g, 8, 0, 8, 128, 3, 111, P.mudflatBase);
  clampBox(g, 4, 0, 26, 12, 3, 94, P.mudflatBase);
  clampBox(g, 124, 0, 26, 131, 3, 94, P.mudflatBase);
  clampBox(g, 24, 0, 4, 112, 3, 12, P.mudflatBase);
  clampBox(g, 24, 0, 108, 112, 3, 115, P.mudflatBase);
  // Stepped coral-stone cistern footing apron (y = 4..7)
  clampBox(g, 12, 4, 12, 124, 7, 108, P.coralDark);

  // =========================================================================
  // 2. CORAL-STONE & WEATHERED-BRICK TWO-CHAMBER SETTLING CISTERN (y = 8..35)
  // =========================================================================
  // Outer stepped masonry basin mass (x = 16..120, z = 16..104, y = 8..34)
  clampBox(g, 16, 8, 16, 120, 15, 104, P.coralStone);
  clampBox(g, 16, 16, 16, 120, 24, 104, P.weatheredBrick);
  clampBox(g, 16, 25, 16, 120, 32, 104, P.coralWarm);

  // Stepped coral-stone corner & mid-wall buttress piers on all 4 sides
  for (const bx of [18, 67, 118]) {
    clampBox(g, bx - 4, 6, 13, bx + 4, 32, 16, P.coralStone);
    clampBox(g, bx - 4, 6, 104, bx + 4, 32, 107, P.coralStone);
    clampBox(g, bx - 5, 6, 12, bx + 5, 14, 15, P.coralDark);
    clampBox(g, bx - 5, 6, 105, bx + 5, 14, 108, P.coralDark);
  }
  for (const bz of [18, 60, 102]) {
    clampBox(g, 13, 6, bz - 4, 16, 32, bz + 4, P.coralStone);
    clampBox(g, 120, 6, bz - 4, 123, 32, bz + 4, P.coralStone);
    clampBox(g, 12, 6, bz - 5, 15, 14, bz + 5, P.coralDark);
    clampBox(g, 121, 6, bz - 5, 124, 14, bz + 5, P.coralDark);
  }

  // Deep recessed TWO-CHAMBER DRY-STONE SETTLING CAVITY (ZERO baked water voxels!)
  // Carve Chamber 1 (West: x = 24..63) and Chamber 2 (East: x = 71..112), z = 24..96, y = 11..35
  g.clearBox(24, FLOOR_VY, 24, 63, RIM_VY + 2, 96);
  g.clearBox(71, FLOOR_VY, 24, 112, RIM_VY + 2, 96);
  // Dry-stone gravel & limestone settling floor bed at y = 8..10
  clampBox(g, 24, 8, 24, 63, FLOOR_VY - 1, 96, P.gravelBed);
  clampBox(g, 71, 8, 24, 112, FLOOR_VY - 1, 96, P.coralDark);

  // Central perforated gravel-filter baffle divider wall (x = 64..70, z = 24..96, y = 11..30)
  clampBox(g, 64, FLOOR_VY, 24, 70, 30, 96, P.coralStone);
  clampBox(g, 64, 30, 24, 70, 31, 96, P.saltCrustPale);
  // Three recessed filter-weir spill notches letting settled brine pass from Chamber 1 -> Chamber 2
  for (const wz of [38, 60, 82]) {
    g.clearBox(64, 25, wz - 5, 70, 32, wz + 5);
    clampBox(g, 65, 24, wz - 5, 69, 25, wz + 5, P.saltCrustWhite);
  }

  // Thick salt-encrusted coping rim crowning all 4 cistern walls (y = 32..35)
  clampBox(g, 14, 33, 14, 122, RIM_VY, 24, P.saltCrustPale);
  clampBox(g, 14, 33, 96, 122, RIM_VY, 106, P.saltCrustPale);
  clampBox(g, 14, 33, 24, 24, RIM_VY, 96, P.saltCrustPale);
  clampBox(g, 112, 33, 24, 122, RIM_VY, 96, P.saltCrustPale);
  // Bright crystalline white salt-crust patches & dried salt-drip streaks along the upper rim
  for (let x = 16; x <= 118; x += 10) {
    clampBox(g, x, RIM_VY, 15, x + 5, RIM_VY, 23, P.saltCrustWhite);
    clampBox(g, x + 2, RIM_VY, 97, x + 7, RIM_VY, 105, P.saltCrustWhite);
    // Exterior salt-drip crusts clinging below the coping lip
    clampBox(g, x + 1, 29, 15, x + 3, 32, 16, P.saltCrustWhite);
    clampBox(g, x + 3, 28, 104, x + 5, 32, 105, P.saltCrustWhite);
  }
  for (let z = 24; z <= 94; z += 12) {
    clampBox(g, 15, RIM_VY, z, 23, RIM_VY, z + 6, P.saltCrustWhite);
    clampBox(g, 113, RIM_VY, z + 2, 121, RIM_VY, z + 8, P.saltCrustWhite);
  }

  // =========================================================================
  // 3. WEST TIMBER INTAKE SLUICE PADDLE CHANNEL & EAST OUTFLOW SPOUT
  // =========================================================================
  // Timber trestle bents supporting the west intake flume (x = 5..24, z = 52..68)
  for (const tx of [7, 15]) {
    clampBox(g, tx - 1, 4, 52, tx + 1, 36, 54, P.driftwoodDarkFlat);
    clampBox(g, tx - 1, 4, 66, tx + 1, 36, 68, P.driftwoodDarkFlat);
    clampBox(g, tx - 1, 34, 51, tx + 1, 36, 69, P.driftwoodMidFlat);
    clampBox(g, tx - 1, 18, 52, tx + 1, 20, 68, P.driftwoodDarkFlat);
  }
  // U-shaped hollow timber intake sluice channel projecting over West rim into Chamber 1
  clampBox(g, 4, 37, 54, 27, 38, 66, P.driftwoodMid);
  clampBox(g, 4, 39, 54, 27, 43, 55, P.driftwoodDarkFlat);
  clampBox(g, 4, 39, 65, 27, 43, 66, P.driftwoodDarkFlat);
  // Slotted vertical timber sluice-gate frame & lift-paddle handle (reaching y = 55)
  clampBox(g, 14, 37, 52, 17, 52, 54, P.driftwoodDarkFlat);
  clampBox(g, 14, 37, 66, 17, 52, 68, P.driftwoodDarkFlat);
  clampBox(g, 14, 50, 52, 17, 52, 68, P.driftwoodMidFlat);
  clampBox(g, 15, 39, 56, 16, 46, 64, P.rakeWood);
  clampBox(g, 15, 47, 59, 16, 55, 61, P.driftwoodMidFlat);
  clampBox(g, 14, 54, 57, 17, 55, 63, P.ironDark, 'forged_metal');
  // Iron tie-brackets on sluice frame
  clampBox(g, 14, 42, 52, 17, 43, 54, P.ironDark, 'forged_metal');
  clampBox(g, 14, 42, 66, 17, 43, 68, P.ironDark, 'forged_metal');

  // East carved limestone outflow spout & salt-crusted runoff trough (x = 120..129, z = 54..66)
  clampBox(g, 118, 23, 55, 129, 25, 65, P.coralWarm);
  clampBox(g, 118, 26, 55, 129, 28, 56, P.coralStone);
  clampBox(g, 118, 26, 64, 129, 28, 65, P.coralStone);
  g.clearBox(112, 26, 57, 130, 29, 63);
  clampBox(g, 124, 25, 57, 129, 25, 63, P.saltCrustWhite);

  // =========================================================================
  // 4. WOODEN SALT-RAKE, HARVEST BASKET & COASTAL REED TUFTS
  // =========================================================================
  // Long-handled wooden salt-rake leaning against the South cistern wall (x = 46, z = 104..114)
  strand(g, [[46, 6, 113], [46, 44, 105]], P.rakeWood, 0);
  clampBox(g, 38, 4, 112, 54, 8, 114, P.driftwoodMidFlat);
  for (let rx = 39; rx <= 53; rx += 2) {
    clampBox(g, rx, 3, 114, rx, 5, 115, P.driftwoodDarkFlat);
  }
  // Salt-filled wicker harvest basket & iron-hooped brine bucket near Southeast corner
  clampBox(g, 92, 4, 108, 102, 12, 114, P.basketWicker);
  clampBox(g, 94, 12, 109, 100, 14, 113, P.saltCrustWhite);
  clampBox(g, 80, 4, 109, 86, 11, 114, P.driftwoodDarkFlat);
  clampBox(g, 80, 6, 109, 86, 6, 114, P.ironDark, 'forged_metal');
  clampBox(g, 80, 10, 109, 86, 10, 114, P.bronze, 'forged_metal');

  // Coastal saltmarsh reed tufts tucked around the cistern base skirt
  addReedTuft(g, 10, 4, 14, 22, P);
  addReedTuft(g, 126, 4, 16, 20, P);
  addReedTuft(g, 10, 4, 106, 24, P);
  addReedTuft(g, 126, 4, 104, 21, P);
  addReedTuft(g, 26, 4, 10, 18, P);

  // Re-assert 100% open dry-stone settling cavities (zero baked water voxels!)
  g.clearBox(24, FLOOR_VY, 24, 63, RIM_VY + 2, 96);
  g.clearBox(71, FLOOR_VY, 24, 112, RIM_VY + 2, 96);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 195 && gr > 195 && b > 185) return 'crystal';
    if (gr > r + 6 && gr > b + 6) return y <= 8 ? 'moss' : 'foliage';
    if (r > gr + 32 && r > 100 && b < 90) return 'sandstone';
    if (r > gr + 8 && r > b + 14 && r < 185 && b < 105) return 'timber';
    if (y <= 5 && r < 110 && gr < 95) return 'soil';
    return 'stone';
  });
  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_settling_basin_water',
    kind: 'water',
    label: 'Draw clarified brine water from the settling cistern',
    approachLocal: Object.freeze({
      position: localVec(91, 4, 114),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: localVec(91, RIM_VY, 60),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: localVec(91, 4, 118),
      yaw: 0,
    }),
  }),
  Object.freeze({
    id: 'sock_settling_sluice_clue',
    kind: 'clue',
    label: 'Inspect the wooden sluice paddle and gravel-filter baffle weir',
    approachLocal: Object.freeze({
      position: localVec(16, 4, 80),
      yaw: Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: localVec(16, 42, 60),
      yaw: Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: localVec(12, 4, 84),
      yaw: -Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'settling_basin_water_port',
      kind: 'water',
      socket: 'sock_settling_basin_water',
      at: localPos(91, RIM_VY, 60),
    }),
    Object.freeze({
      id: 'settling_sluice_clue',
      kind: 'clue',
      socket: 'sock_settling_sluice_clue',
      at: localPos(16, 42, 60),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 1.1,
  sprayIntensity: 0.18,
  windDriftMps: 1.7,
  ambientWarmth: 0.62,
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  interactionSockets,
  atomicSpec,
  atmosphereProfile,
  fluidContainers,
  fluidSources,
  spec,
  build,
});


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
