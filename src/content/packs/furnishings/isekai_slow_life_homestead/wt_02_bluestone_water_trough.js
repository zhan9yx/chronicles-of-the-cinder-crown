/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/wt_02_bluestone_water_trough.js
 * Phase 1 Procedural Water Features (WT-02 Seat 7) Mastercraft furnishing module:
 * `c6_home_bluestone_water_trough` (青石饮水槽 / Chiselled Bluestone Spring Watering Trough).
 *
 * Homestead spring-water trough furnishing:
 * - Grounded mossy river-pebble splash bed at y = 0 supporting twin carved bluestone
 *   sleeper plinth blocks and a hand-chiselled monolith bluestone watering trough.
 * - Deep hollow dry-stone trough cavity with ZERO baked static water voxels; spring water
 *   trough cavity and bamboo spout source are declared via `fluidContainers` and `fluidSources`,
 *   registered in `spec.waterBasin` and `interiorMeta.waterCavities`.
 * - Segmented bamboo spring-water supply pipe lashed with woven hemp twine onto a forked
 *   timber support post, pouring cleanly into the west end of the trough.
 * - Carved cedar water-dipper ladle resting across the chiselled stone rim.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_bluestone_water_trough';

const VOXEL_SIZE = 0.016; // <= 0.02m V3 furnishings_and_interiors standard
const DIM_X = 116; // 1.856m
const DIM_Y = 72; // 1.152m
const DIM_Z = 68; // 1.088m

export const facadePlan = Object.freeze({
  a: 12,
  b: 105,
  c: 12,
  d: 55,
  grade: 4,
  plate: 58,
});

const FLOOR_VY = 20; // 0.320m dry-stone trough floor
const RIM_VY = 42; // 0.672m chiselled trough rim
const WATER_VY = 38.5; // 0.616m live runtime spring-water surface
const SPOUT_TIP_X = 34;
const SPOUT_TIP_Y = 52;
const SPOUT_TIP_Z = 34;

const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..111 (cx = 58), z = 4..63 (cz = 34), y = 0..65
const NOMINAL_CX = 58;
const NOMINAL_CZ = 34;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const WATER_BASIN = Object.freeze({
  id: 'bluestone_spring_trough_cavity',
  kind: 'chiselled_bluestone_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: localPos(SPOUT_TIP_X, SPOUT_TIP_Y, SPOUT_TIP_Z),
  boundsVoxels: Object.freeze({ x0: 27, y0: FLOOR_VY, z0: 21, x1: 97, y1: RIM_VY, z1: 47 }),
  rimBoundsVoxels: Object.freeze({ x0: 20, y0: 14, z0: 14, x1: 104, y1: RIM_VY, z1: 54 }),
  liveShaderWater: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'bluestone_spring_trough_cavity',
    closedShell: true,
    initialMass: 0,
    capacityL: 157,
    spillRimY: r4((RIM_VY - 2) * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: r4((62 - NOMINAL_CX) * VOXEL_SIZE), y: r4(RIM_VY * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(13.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'bamboo_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: r4((SPOUT_TIP_X - NOMINAL_CX) * VOXEL_SIZE), y: r4(RIM_VY * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(2.5 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'east_rim_overflow_notch',
        kind: 'outlet',
        localPos: Object.freeze({ x: r4((104 - NOMINAL_CX) * VOXEL_SIZE), y: r4((RIM_VY - 2) * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: r4(2 * VOXEL_SIZE),
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'bluestone_trough_bamboo_spring_spout',
    kind: 'water',
    targetContainerId: 'bluestone_spring_trough_cavity',
    flowRateLps: 0.35,
    localPos: Object.freeze({
      x: r4((SPOUT_TIP_X - NOMINAL_CX) * VOXEL_SIZE),
      y: r4(SPOUT_TIP_Y * VOXEL_SIZE),
      z: r4((SPOUT_TIP_Z - NOMINAL_CZ) * VOXEL_SIZE),
    }),
    direction: Object.freeze({ x: 0.18, y: -0.98, z: 0 }),
    radiusM: r4(2.4 * VOXEL_SIZE),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bluestone_trough_water',
      kind: 'water',
      socket: 'sock_c6_home_bluestone_water_trough_pump_fresh_water',
      at: localPos(62, RIM_VY, 34),
    }),
    Object.freeze({
      id: 'bluestone_trough_supply_storage',
      kind: 'storage',
      socket: 'sock_c6_home_bluestone_water_trough_pump_fresh_water',
      at: localPos(62, RIM_VY, 34),
      slots: 2,
      accepts: Object.freeze(['bowl', 'cup', 'bottle']),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([WATER_BASIN]),
  fluidContainers,
  fluidSources,
});

export const spec = Object.freeze({
  id: entryId,
  name: '青石饮水槽',
  nameZh: '青石饮水槽',
  nameEn: 'Chiselled Bluestone Spring Watering Trough',
  lore: '整块青石手工凿空的农家引泉饮水槽，架于双石枕座与苔石卵石溅水坪上，木杈麻绳捆扎青竹引水管注入活泉，槽沿搁着杉木水瓢。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['furnishing', 'homestead', 'water_feature', 'bluestone', 'bamboo_spout']),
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
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    soilBed: coarsePaint('ashlar', 0x545047, 4),
    pebbleLight: 0x8e9296,
    pebbleWarm: 0x9c8e7c,
    pebbleDark: 0x5c626a,
    plinthDark: coarsePaint('ashlar', 0x4a525c, 4),
    bluestoneMid: coarsePaint('ashlar', 0x677482, 4),
    bluestoneRim: 0x8895a3,
    bluestoneDamp: 0x454f59,
    troughBed: coarsePaint('ashlar', 0x5a6570, 4),
    mossDark: 0x3b6629,
    mossLight: 0x5c8f3e,
    woodPost: coarsePaint('timber', 0x6b4b2e, 4),
    woodBark: 0x4e3520,
    bambooGreen: 0x6f8f45,
    bambooNode: 0x9bb062,
    bambooAged: 0xb29c64,
    twineHemp: 0xc2a46c,
    cedarLadle: 0xb8854c,
    cedarDark: 0x8a5d32,
  };

  // =========================================================================
  // 1. GROUNDED MOSSY PEBBLE SPLASH BED & TWIN CARVED STONE PLINTHS (y = 0..15)
  // =========================================================================
  // Solid grounded river-cobble splash bed across x = 4..111, z = 4..63, y = 0..3
  clampBox(g, 4, 0, 4, 111, 2, 63, P.soilBed, 'soil');
  clampBox(g, 8, 3, 8, 107, 3, 59, P.pebbleDark, 'stone');

  // Rounded river pebbles & lush moss cushions scattered along the splash bed
  const pebbles = [
    [14, 4, 16, 4, P.pebbleLight],
    [22, 4, 52, 4.5, P.pebbleWarm],
    [48, 4, 10, 3.5, P.pebbleLight],
    [64, 4, 57, 4, P.pebbleWarm],
    [98, 4, 12, 4, P.pebbleLight],
    [104, 4, 44, 4.5, P.pebbleWarm],
    [106, 4, 34, 3.5, P.bluestoneDamp],
    [54, 4, 56, 3.5, P.pebbleLight],
  ];
  for (const [px, py, pz, r, col] of pebbles) {
    g.ellipsoid(px, py, pz, r, 1.6, r * 0.85, col, 'stone');
  }
  for (const [mx, my, mz, r] of [
    [26, 4, 14, 4],
    [36, 4, 53, 4],
    [84, 4, 13, 4],
    [92, 4, 53, 4],
    [14, 4, 40, 3.5],
    [104, 4, 24, 3.5],
  ]) {
    g.ellipsoid(mx, my, mz, r, 1.8, r, P.mossDark, 'foliage');
    g.ellipsoid(mx + 1, my + 1, mz, r * 0.6, 1.2, r * 0.6, P.mossLight, 'foliage');
  }

  // Twin carved bluestone sleeper plinth blocks grounded to y = 0 (y = 0..14)
  for (const [px0, px1] of [[28, 42], [82, 96]]) {
    clampBox(g, px0, 0, 16, px1, 12, 52, P.plinthDark, 'ashlar');
    clampBox(g, px0 + 1, 13, 17, px1 - 1, 14, 51, P.bluestoneMid, 'ashlar');
  }

  // =========================================================================
  // 2. HAND-CHISELLED BLUESTONE WATERING TROUGH (DRY CAVITY ONLY - ZERO WATER!)
  // =========================================================================
  // Monolith bluestone trough shell (x = 20..104, z = 14..54, y = 14..42)
  clampBox(g, 20, 14, 14, 104, RIM_VY - 2, 54, P.bluestoneMid, 'ashlar');
  // Hand-chiselled horizontal relief grooves along front & rear stone faces
  for (const gy of [20, 28, 36]) {
    clampBox(g, 22, gy, 13, 102, gy + 1, 14, P.bluestoneRim, 'ashlar');
    clampBox(g, 22, gy, 54, 102, gy + 1, 55, P.bluestoneRim, 'ashlar');
  }
  // Projecting bevelled stone rim coping (y = 40..42)
  clampBox(g, 19, RIM_VY - 2, 13, 105, RIM_VY, 55, P.bluestoneRim, 'ashlar');

  // Carve deep recessed dry-stone watering cavity (x = 27..97, z = 21..47, y = 20..42)
  g.clearBox(27, FLOOR_VY, 21, 97, RIM_VY + 2, 47);
  // Dry-stone trough bed floor (y = 19)
  clampBox(g, 27, FLOOR_VY - 1, 21, 97, FLOOR_VY - 1, 47, P.troughBed, 'stone');
  // Subtle carved overflow notch on east rim & damp-stone runoff streak on east outer wall
  g.clearBox(98, RIM_VY - 2, 32, 106, RIM_VY + 1, 36);
  clampBox(g, 104, 15, 32, 105, RIM_VY - 3, 36, P.bluestoneDamp, 'stone');
  // Moss tuft clinging to the damp lower west corner of the trough
  g.ellipsoid(21, 16, 52, 3.2, 2.2, 2.5, P.mossDark, 'foliage');
  g.ellipsoid(21, 17, 53, 2.0, 1.5, 1.8, P.mossLight, 'foliage');

  // =========================================================================
  // 3. BAMBOO SPRING-WATER SUPPLY PIPE, TWINE BINDINGS & FORKED WOOD SUPPORT
  // =========================================================================
  // Rustic forked timber support post grounded at y = 0..65 (x = 14..18, z = 34)
  clampBox(g, 14, 0, 32, 18, 46, 36, P.woodPost, 'timber');
  // Twin forked cradle prongs rising around the bamboo pipe (y = 47..65)
  strand(g, [[16, 46, 33], [16, 56, 28], [16, 64, 27]], P.woodPost, 1.8, 'timber');
  strand(g, [[16, 46, 35], [16, 56, 40], [16, 64, 41]], P.woodPost, 1.8, 'timber');
  // Cross-brace bark cleat anchoring the fork
  clampBox(g, 13, 44, 31, 19, 46, 37, P.woodBark, 'timber');

  // Segmented green-and-aged bamboo spring-water supply pipe sloping from (4, 60, 34) to (34, 52, 34)
  strand(
    g,
    [
      [4, 60, 34],
      [14, 57, 34],
      [24, 55, 34],
      [SPOUT_TIP_X, SPOUT_TIP_Y, SPOUT_TIP_Z],
    ],
    P.bambooGreen,
    2.6,
    'timber'
  );
  // Carve hollow split-bamboo pouring lip trough at the discharge end (x = 29..36)
  g.clearBox(30, SPOUT_TIP_Y, 33, 37, SPOUT_TIP_Y + 4, 35);
  // Raised pale bamboo node rings along the supply pipe
  for (const [nx, ny] of [[9, 59], [21, 56], [29, 54]]) {
    g.ellipsoid(nx, ny, 34, 1.2, 3.2, 3.2, P.bambooNode, 'timber');
  }
  // Woven hemp twine bindings lashing the bamboo pipe tightly to the forked timber post
  for (let tx = 13; tx <= 19; tx += 2) {
    clampBox(g, tx, 51, 30, tx + 1, 59, 38, P.twineHemp, 'fabric');
  }
  // Re-ensure bamboo core peeks cleanly through twine
  strand(g, [[12, 58, 34], [20, 56, 34]], P.bambooAged, 2.2, 'timber');

  // =========================================================================
  // 4. RESTING WOODEN DIPPER LADLE ACROSS THE STONE RIM
  // =========================================================================
  // Carved cedar dipper cup resting near the north-east trough rim (x = 84..94, y = 43..48, z = 23..33)
  clampBox(g, 84, RIM_VY + 1, 23, 94, RIM_VY + 6, 33, P.cedarLadle, 'timber');
  g.clearBox(86, RIM_VY + 2, 25, 92, RIM_VY + 7, 31);
  // Slender cedar ladle handle extending across the north stone rim (z = 12..23)
  strand(
    g,
    [
      [89, RIM_VY + 4, 23],
      [84, RIM_VY + 3, 16],
      [78, RIM_VY + 2, 12],
    ],
    P.cedarDark,
    1.2,
    'timber'
  );

  const kineticParts = Object.freeze([]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  fluidSources,
  build,
});
