/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3a_quench_fume_hood_trough.js
 * Phase 3 Wave P3A01 Mastercraft furnishing module:
 * `c11_mch_quench_fume_hood_trough` (淬火导烟油槽 / Fume-Hooded Mineral Oil Quench Trough).
 *
 * Smithy mineral-oil quenching station with Turn 14 3D `waterLayout` v2:
 * - Four grounded basalt stone feet at y = 0 supporting a heavy riveted iron-and-firebrick
 *   quenching trough with a watertight iron-lined dry basin cavity (zero baked static fluid
 *   voxels; live mineral-oil pool and active recirculation inflow driven by `waterLayout` v2).
 * - Rear-mounted forged-brass recirculation inlet pipe and bronze cooling weir chute feeding
 *   high-amplitude animated surface ripples (`waveM = 0.032`, `levelY + waveM < rimY`) plus
 *   twin live streams (`pour` and `cascade`) for clear multi-frame water motion.
 * - Overhanging riveted copper-and-iron pyramidal fume hood with riveted corner seams,
 *   verdigris copper plates, damper lever, and a true hollow unobstructed vertical exhaust
 *   flue straight through the top collar (`interiorMeta.flueChannels`).
 * - Side-mounted forged-iron quenching tongs rack, calibrated brass-capped oil-level
 *   dipstick, and cast-brass drain valve with spoked handwheel.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_quench_fume_hood_trough';

const VOXEL_SIZE = 0.016; // <= 0.02m V3 furnishings_and_interiors standard
const DIM_X = 112; // 1.792m
const DIM_Y = 128; // 2.048m
const DIM_Z = 76; // 1.216m

export const facadePlan = Object.freeze({
  a: 12,
  b: 99,
  c: 12,
  d: 63,
  grade: 10,
  plate: 104,
});

const FLOOR_VY = 18; // 0.288m recessed iron trough bottom
const RIM_VY = 48; // 0.768m rolled iron trough rim
const WATER_VY = 43; // 0.688m live runtime mineral-oil surface
const WAVE_AMPLITUDE_M = 0.032; // 0.026..0.034m high-visibility ripple; 0.688 + 0.032 = 0.720 < 0.768
const FLUE_TOP_Y = 123; // 1.968m top exhaust collar

const r4 = (n) => Number(n.toFixed(4));

// Occupied voxel bounds: x = 5..107 (cx = 56.5), z = 8..67 (cz = 38.0), y = 0..123
const NOMINAL_CX = 56.5;
const NOMINAL_CZ = 38.0;

function makeLocalCoord(cx, cz, minVY = 0) {
  return (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);
}

function buildWaterLayout(cx, cz, minVY = 0) {
  const lx = (x) => r4((x - cx) * VOXEL_SIZE);
  const ly = (y) => r4((y - minVY) * VOXEL_SIZE);
  const lz = (z) => r4((z - cz) * VOXEL_SIZE);

  // Inner iron-lined basin spans voxels x = 22..89 (faces 22..90), z = 21..54 (faces 21..55).
  // Inset by 0.25 voxel (0.004m) on each wall so animated waves sit flush without clipping.
  const xMin = lx(22.25);
  const xMax = lx(89.75);
  const zMin = lz(21.25);
  const zMax = lz(54.75);

  const bottomY = ly(FLOOR_VY);
  const levelY = ly(WATER_VY);
  const rimY = ly(RIM_VY);

  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'quench_trough_basin',
        outlineXZ: Object.freeze([
          Object.freeze([xMin, zMin]),
          Object.freeze([xMax, zMin]),
          Object.freeze([xMax, zMax]),
          Object.freeze([xMin, zMax]),
        ]),
        bottomY,
        levelY,
        rimY,
        waveM: WAVE_AMPLITUDE_M,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'quench_inlet_pour',
        kind: 'pour',
        source: Object.freeze([lx(37.5), ly(53.5), lz(23.0)]),
        receiver: 'quench_trough_basin',
        landingXZ: Object.freeze([lx(37.5), lz(27.5)]),
        widthM: 0.044,
      }),
      Object.freeze({
        id: 'quench_weir_cascade',
        kind: 'cascade',
        source: Object.freeze([lx(74.0), ly(52.5), lz(22.5)]),
        receiver: 'quench_trough_basin',
        landingXZ: Object.freeze([lx(74.0), lz(27.5)]),
        widthM: 0.16,
        spanXZ: Object.freeze([1, 0]),
      }),
    ]),
  });
}

const nominalLocalPos = makeLocalCoord(NOMINAL_CX, NOMINAL_CZ, 0);

const WATER_BASIN = Object.freeze({
  id: 'mineral_oil_quench_cavity',
  kind: 'mineral_oil_quench_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  waveM: WAVE_AMPLITUDE_M,
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: nominalLocalPos(106, 20, 38),
  boundsVoxels: Object.freeze({ x0: 22, y0: FLOOR_VY, z0: 21, x1: 89, y1: RIM_VY, z1: 54 }),
  rimBoundsVoxels: Object.freeze({ x0: 14, y0: 10, z0: 14, x1: 97, y1: RIM_VY, z1: 61 }),
  liveShaderWater: true,
});



export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([WATER_BASIN]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'quench_hood_exhaust_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 22, x1: 89, y0: 48, y1: 74, z0: 21, z1: 54 }),
      boundsVoxels: Object.freeze({ x0: 50, x1: 61, y0: 74, y1: FLUE_TOP_Y, z0: 32, z1: 43 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '淬火导烟油槽',
  nameZh: '淬火导烟油槽',
  nameEn: 'Fume-Hooded Mineral Oil Quench Trough',
  lore: '石脚铁箍耐火砖砌成深膛淬火油槽，后沿设循环注液铜管与青铜溢流堰槽，上方铆接紫铜铁皮四坡导烟罩与贯通烟道，侧挂铁钳架、铜标油尺与手轮黄铜放油阀。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'commonwealth_copperanvil',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  tags: Object.freeze(['furnishing', 'smithy', 'quench_trough', 'water_feature', 'fume_hood']),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "quench_trough_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 278,
    spillRimY: 0.768,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "quench_trough_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.008,
          y: 0.768,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2144,
      }),
      Object.freeze({
        id: "quench_trough_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.008,
          y: 0.918,
          z: -0.118,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "quench_trough_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.008,
      y: 1.018,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltFoot: coarsePaint('ashlar', 0x3b3f47, 4),
    basaltTrim: 0x5c626e,
    brickWarm: coarsePaint('tile', 0x914434, 4),
    brickDark: 0x6e3124,
    ironDark: 0x252a30,
    ironMid: 0x3b424c,
    ironHighlight: 0x56606d,
    ironLiner: 0x2c3036,
    copperMid: coarsePaint('metal', 0xb3643b, 4),
    copperDark: 0x8a4a29,
    copperBright: 0xd48354,
    verdigris: 0x4b7f74,
    brassMid: 0xc9963c,
    brassBright: 0xe8be5a,
    brassDark: 0x9b722c,
    oakHandle: 0x6e4a2c,
  };

  // =========================================================================
  // 1. GROUNDED BASALT STONE FEET & RIVETED IRON-AND-BRICK QUENCH TROUGH (y = 0..48)
  //    (STRICTLY DRY RECESSED IRON-LINED CAVITY - ZERO BAKED FLUID PLANES)
  // =========================================================================
  for (const [fx0, fx1] of [[12, 26], [85, 99]]) {
    for (const [fz0, fz1] of [[12, 24], [51, 63]]) {
      clampBox(g, fx0, 0, fz0, fx1, 7, fz1, P.basaltFoot);
      clampBox(g, fx0 + 1, 8, fz0 + 1, fx1 - 1, 10, fz1 - 1, P.basaltTrim);
    }
  }
  clampBox(g, 26, 4, 15, 85, 10, 21, P.basaltFoot);
  clampBox(g, 26, 4, 54, 85, 10, 60, P.basaltFoot);

  clampBox(g, 14, 11, 14, 97, RIM_VY - 2, 61, P.brickWarm);

  for (const [bx0, bx1] of [[13, 18], [93, 98]]) {
    for (const [bz0, bz1] of [[13, 18], [57, 62]]) {
      clampBox(g, bx0, 11, bz0, bx1, RIM_VY, bz1, P.ironDark, 'forged_metal');
    }
  }
  for (const bandY of [13, 28, 43]) {
    clampBox(g, 13, bandY, 13, 98, bandY + 2, 15, P.ironMid, 'forged_metal');
    clampBox(g, 13, bandY, 60, 98, bandY + 2, 62, P.ironMid, 'forged_metal');
    clampBox(g, 13, bandY, 13, 15, bandY + 2, 62, P.ironMid, 'forged_metal');
    clampBox(g, 96, bandY, 13, 98, bandY + 2, 62, P.ironMid, 'forged_metal');
    for (let rx = 20; rx <= 91; rx += 10) {
      clampBox(g, rx, bandY + 1, 12, rx + 1, bandY + 1, 12, P.brassMid, 'forged_metal');
      clampBox(g, rx, bandY + 1, 63, rx + 1, bandY + 1, 63, P.brassMid, 'forged_metal');
    }
  }
  clampBox(g, 13, RIM_VY - 2, 13, 98, RIM_VY, 62, P.ironDark, 'forged_metal');

  clampBox(g, 20, FLOOR_VY - 2, 19, 91, RIM_VY - 2, 56, P.ironLiner, 'forged_metal');

  g.clearBox(22, FLOOR_VY, 21, 89, RIM_VY + 2, 54);
  for (let gx = 28; gx <= 84; gx += 14) {
    clampBox(g, gx, FLOOR_VY, 22, gx + 1, FLOOR_VY, 53, P.ironMid, 'forged_metal');
  }
  g.clearBox(22, FLOOR_VY + 1, 21, 89, RIM_VY + 2, 54);

  // =========================================================================
  // 2. REAR RECIRCULATION INLET SPOUT & BRONZE COOLING WEIR CHUTE
  // =========================================================================
  clampBox(g, 36, 12, 10, 39, 57, 13, P.brassDark, 'forged_metal');
  clampBox(g, 35, 27, 9, 40, 29, 14, P.ironDark, 'forged_metal');
  clampBox(g, 35, 44, 9, 40, 46, 14, P.ironDark, 'forged_metal');
  clampBox(g, 36, 55, 11, 39, 58, 23, P.brassMid, 'forged_metal');
  clampBox(g, 35, 54, 15, 40, 59, 17, P.brassBright, 'forged_metal');
  clampBox(g, 36, 53, 21, 39, 56, 24, P.brassBright, 'forged_metal');
  g.clearBox(37, 53, 22, 38, 54, 23);

  clampBox(g, 68, 48, 11, 80, 52, 22, P.ironDark, 'forged_metal');
  clampBox(g, 67, 49, 11, 68, 55, 23, P.brassMid, 'forged_metal');
  clampBox(g, 80, 49, 11, 81, 55, 23, P.brassMid, 'forged_metal');
  clampBox(g, 68, 49, 11, 80, 56, 13, P.ironMid, 'forged_metal');
  clampBox(g, 69, 51, 14, 79, 52, 22, P.copperBright, 'forged_metal');
  g.clearBox(69, 53, 14, 79, 56, 23);

  // =========================================================================
  // 3. IRON TONGS RACK, OIL-LEVEL DIPSTICK & BRASS DRAIN VALVE
  // =========================================================================
  clampBox(g, 6, 40, 20, 13, 42, 22, P.ironDark, 'forged_metal');
  clampBox(g, 6, 40, 53, 13, 42, 55, P.ironDark, 'forged_metal');
  clampBox(g, 6, 40, 19, 8, 42, 56, P.ironHighlight, 'forged_metal');
  for (const tz of [27, 38, 49]) {
    clampBox(g, 5, 41, tz - 2, 9, 46, tz + 2, P.ironMid, 'forged_metal');
    clampBox(g, 6, 42, tz - 1, 8, 43, tz + 1, P.brassMid, 'forged_metal');
    clampBox(g, 5, 18, tz - 1, 6, 40, tz - 1, P.ironDark, 'forged_metal');
    clampBox(g, 5, 18, tz + 1, 6, 40, tz + 1, P.ironDark, 'forged_metal');
  }

  clampBox(g, 23, 44, 58, 25, 55, 60, P.ironHighlight, 'forged_metal');
  clampBox(g, 22, 55, 57, 26, 58, 61, P.brassBright, 'forged_metal');
  clampBox(g, 23, 59, 58, 25, 60, 60, P.oakHandle);

  clampBox(g, 97, 18, 36, 105, 22, 40, P.brassDark, 'forged_metal');
  clampBox(g, 98, 17, 35, 100, 23, 41, P.brassBright, 'forged_metal');
  clampBox(g, 104, 14, 36, 107, 21, 40, P.brassMid, 'forged_metal');
  clampBox(g, 101, 22, 37, 102, 28, 39, P.brassBright, 'forged_metal');
  clampBox(g, 98, 28, 34, 105, 29, 42, P.ironDark, 'forged_metal');
  g.clearBox(100, 28, 36, 103, 29, 40);
  clampBox(g, 101, 28, 34, 102, 29, 42, P.brassMid, 'forged_metal');
  clampBox(g, 98, 28, 37, 105, 29, 39, P.brassMid, 'forged_metal');

  // =========================================================================
  // 4. OVERHANGING RIVETED COPPER-AND-IRON PYRAMIDAL FUME HOOD & HOLLOW FLUE
  // =========================================================================
  for (const [px, pz] of [[15, 15], [96, 15], [15, 60], [96, 60]]) {
    clampBox(g, px - 2, RIM_VY, pz - 2, px + 2, 75, pz + 2, P.ironDark, 'forged_metal');
    clampBox(g, px - 1, RIM_VY + 4, pz - 1, px + 1, 72, pz + 1, P.ironMid, 'forged_metal');
    const inX = px < 56 ? 1 : -1;
    strand(g, [[px, 64, pz], [px + inX * 10, 74, pz]], P.ironDark, 1, 'forged_metal');
  }

  for (let y = 74; y <= 102; y += 1) {
    const t = (y - 74) / 28;
    const hx0 = Math.round(9 + t * (47 - 9));
    const hx1 = Math.round(102 - t * (102 - 64));
    const hz0 = Math.round(9 + t * (29 - 9));
    const hz1 = Math.round(66 - t * (66 - 46));
    const shellCol = y === 74 || y === 75 || y === 101 || y === 102
      ? P.ironDark
      : (y % 9 === 0 ? P.verdigris : P.copperMid);
    clampBox(g, hx0, y, hz0, hx1, y, hz0 + 2, shellCol, 'forged_metal');
    clampBox(g, hx0, y, hz1 - 2, hx1, y, hz1, shellCol, 'forged_metal');
    clampBox(g, hx0, y, hz0, hx0 + 2, y, hz1, shellCol, 'forged_metal');
    clampBox(g, hx1 - 2, y, hz0, hx1, y, hz1, shellCol, 'forged_metal');
    clampBox(g, hx0, y, hz0, hx0 + 2, y, hz0 + 2, P.ironDark, 'forged_metal');
    clampBox(g, hx1 - 2, y, hz0, hx1, y, hz0 + 2, P.ironDark, 'forged_metal');
    clampBox(g, hx0, y, hz1 - 2, hx0 + 2, y, hz1, P.ironDark, 'forged_metal');
    clampBox(g, hx1 - 2, y, hz1 - 2, hx1, y, hz1, P.ironDark, 'forged_metal');
  }

  clampBox(g, 48, 76, 65, 63, 81, 67, P.brassMid, 'forged_metal');
  clampBox(g, 50, 77, 67, 61, 80, 67, P.copperBright, 'forged_metal');
  for (let rx = 14; rx <= 98; rx += 8) {
    clampBox(g, rx, 75, 67, rx + 1, 75, 67, P.brassBright, 'forged_metal');
    clampBox(g, rx, 75, 8, rx + 1, 75, 8, P.brassBright, 'forged_metal');
  }

  clampBox(g, 47, 102, 29, 64, FLUE_TOP_Y, 46, P.copperDark, 'forged_metal');
  for (const fy of [103, 112, FLUE_TOP_Y - 2]) {
    clampBox(g, 45, fy, 27, 66, fy + 2, 48, P.ironDark, 'forged_metal');
  }
  clampBox(g, 66, 113, 37, 74, 114, 38, P.ironHighlight, 'forged_metal');
  clampBox(g, 73, 110, 36, 75, 116, 39, P.brassBright, 'forged_metal');

  g.clearBox(50, 74, 32, 61, DIM_Y - 1, 43);

  // =========================================================================
  // 5. TURN 14 3D LIVE MINERAL-OIL LAYOUT (`waterLayout` v2)
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const runtimeWaterLayout = buildWaterLayout(cx, cz, minVY);
  const kineticParts = Object.freeze([]);

  return finish(
    entryId,
    g,
    { ...ctx, lodLevel: lod },
    {
      spec,
      facadePlan,
      interiorMeta,
      kineticParts,
      groundOffsetY: 0,
    },
  );
}

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_quench_trough',
      kind: 'station',
      domain: 'metal_quenching',
      socket: 'sock_c11_mch_quench_fume_hood_trough_operator',
      at: Object.freeze([0, 0.86, 0.45]),
    }),
  ]),
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  atomicSpec,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.atomicSpec = atomicSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
