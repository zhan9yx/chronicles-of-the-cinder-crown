/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/fw_01_hotspring_steam_pool.js
 * FW-01 Seat 8 Mastercraft biome wonder module:
 * `c10_alp_hotspring_steam_pool`
 * (温泉蒸汽池 / Snow-Rimmed Travertine Hot-Spring Pool).
 *
 * Alpine snow-rimmed terraced travertine hot-spring pool:
 * - Grounded at y = 0 on a broad dark volcanic basalt and travertine sinter apron.
 * - Two-tier scalloped cream, ochre, and mineral-blue-stained travertine thermal basins
 *   with submerged inner sitting benches and smooth river stones on the pool floor
 *   (ZERO baked static flat water voxels!).
 * - Framed by dark volcanic basalt boulders capped with thick overhanging alpine
 *   snowbanks, warm geothermal moss ledges, hanging pale-cyan icicles, and porous
 *   sulfur-and-silica crust fumarole vents (ZERO baked static smoke or steam voxels;
 *   vent steam/ripple parameters registered in `kineticMetadata`).
 * - Clean recessed dry pool cavities recorded in `spec.waterBasin` and
 *   `interiorMeta.waterCavities`, paired with runtime procedural `waterFeatures`
 *   (upper thermal pool surface, lower overflow terrace surface, and travertine spill cascade).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c10_alp_hotspring_steam_pool';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // 0.05m (<= 0.05m V3 flora_and_landforms standard)
const DIM_X = 140; // 7.00m
const DIM_Y = 74;  // 3.70m
const DIM_Z = 134; // 6.70m

const CX = 70;
const CZ = 67;

// Upper primary thermal pool parameters
const UP_CX = 60;
const UP_CZ = 58;
const UP_FLOOR_V = 12;
const UP_RIM_V = 30;
const UP_WATER_V = 26.5;

// Lower travertine overflow terrace pool parameters
const LOW_CX = 88;
const LOW_CZ = 90;
const LOW_FLOOR_V = 6;
const LOW_RIM_V = 18;
const LOW_WATER_V = 15.0;

export const facadePlan = Object.freeze({
  a: 4,
  b: 135,
  c: 4,
  d: 129,
  grade: 0,
  plate: 68,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

// Deterministic integer hash & smoothstep FBM helpers (anti-checkerboard)
function hash2i(x, z, seed = 0) {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3i(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 0) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const zf = smooth(z - zi);
  const a = hash2i(xi, zi, seed);
  const b = hash2i(xi + 1, zi, seed);
  const c = hash2i(xi, zi + 1, seed);
  const d = hash2i(xi + 1, zi + 1, seed);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}

function fbm2(x, z, seed = 0) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.05 + 5.1, z * 2.05 - 7.3, seed + 19) * 0.30 +
    noise2(x * 4.13 - 4.7, z * 4.13 + 3.9, seed + 47) * 0.15
  );
}

// Clean dry recessed cavities (100% open air above pool floor & inside inner benches)
const UPPER_POOL_CAVITY = Object.freeze({
  id: 'alpine_travertine_upper_thermal_pool',
  kind: 'thermal_spring_pool',
  floorY: r4(UP_FLOOR_V * VOXEL_SIZE),
  bedY: r4(UP_FLOOR_V * VOXEL_SIZE),
  rimY: r4(UP_RIM_V * VOXEL_SIZE),
  lipY: r4(UP_RIM_V * VOXEL_SIZE),
  waterY: r4(UP_WATER_V * VOXEL_SIZE),
  surfaceY: r4(UP_WATER_V * VOXEL_SIZE),
  freeboard: r4((UP_RIM_V - UP_WATER_V) * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 45, y0: UP_FLOOR_V + 3, z0: 44, x1: 75, y1: UP_RIM_V, z1: 72 }),
  min: localNominal(45, UP_FLOOR_V + 3, 44),
  max: localNominal(75, UP_RIM_V, 72),
});

const LOWER_POOL_CAVITY = Object.freeze({
  id: 'alpine_travertine_lower_overflow_pool',
  kind: 'travertine_terrace_pool',
  floorY: r4(LOW_FLOOR_V * VOXEL_SIZE),
  bedY: r4(LOW_FLOOR_V * VOXEL_SIZE),
  rimY: r4(LOW_RIM_V * VOXEL_SIZE),
  lipY: r4(LOW_RIM_V * VOXEL_SIZE),
  waterY: r4(LOW_WATER_V * VOXEL_SIZE),
  surfaceY: r4(LOW_WATER_V * VOXEL_SIZE),
  freeboard: r4((LOW_RIM_V - LOW_WATER_V) * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 76, y0: LOW_FLOOR_V + 2, z0: 80, x1: 100, y1: LOW_RIM_V, z1: 100 }),
  min: localNominal(76, LOW_FLOOR_V + 2, 80),
  max: localNominal(100, LOW_RIM_V, 100),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'alpine_travertine_upper_thermal_pool',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    boundsLocal: Object.freeze({
      min: localNominal(45, UP_FLOOR_V + 3, 44),
      max: localNominal(75, UP_RIM_V, 72),
    }),
    maxDepthM: r4((UP_RIM_V - (UP_FLOOR_V + 3)) * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'alpine_travertine_lower_overflow_pool',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    boundsLocal: Object.freeze({
      min: localNominal(76, LOW_FLOOR_V + 2, 80),
      max: localNominal(100, LOW_RIM_V, 100),
    }),
    maxDepthM: r4((LOW_RIM_V - (LOW_FLOOR_V + 2)) * VOXEL_SIZE),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "alpine_hotspring_spill_source",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "alpine_travertine_upper_thermal_pool",
    position: Object.freeze([0.4, 1.3, 0.45]),
    normal: Object.freeze([0.3365, -0.8623, 0.3785]),
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 0.951,
    causticDepthAbsorption: 0.3667,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.5, 1.325, -0.45]), radiusM: 0.72 }),
      Object.freeze({ position: Object.freeze([0.9, 0.75, 1.15]), radiusM: 0.64 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  id: 'alpine_hotspring_calm_steam',
  mood: 'everyday_calm',
  ambientTintHex: 0xecf3f5,
  fogHex: 0xd0dee3,
  fogDensity: 0.0052,
  particleHint: 'rising_thermal_steam',
  windStrength: 0.16,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'water_draw_hotspring',
    kind: 'water_draw',
    portId: 'water',
    label: 'Draw warm mineral water from the travertine thermal pool',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.9, y: 0, z: 2.35 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.9, y: 0.85, z: 1.55 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.9, y: 0, z: 2.65 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_sulfur_vents',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect sulfur-and-silica crust geothermal vents',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: -2.05, y: 0, z: -0.65 }),
      yaw: -Math.PI * 0.25,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: -1.55, y: 1.45, z: -1.45 }),
      yaw: -Math.PI * 0.25,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: -2.35, y: 0, z: -0.45 }),
      yaw: -Math.PI * 0.25,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'water_draw_hotspring',
      at: Object.freeze([0.9, 0.85, 1.55]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_sulfur_vents',
      at: Object.freeze([-1.55, 1.45, -1.45]),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  waterCavities: Object.freeze([UPPER_POOL_CAVITY, LOWER_POOL_CAVITY]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'sulfur_fumarole_steam_vent_west',
    kind: 'geothermal_steam_emitter',
    position: localNominal(36, 44, 28),
    plumeRiseM: 1.6,
    temperatureC: 72,
  }),
  Object.freeze({
    id: 'silica_crust_steam_vent_north',
    kind: 'geothermal_steam_emitter',
    position: localNominal(80, 42, 24),
    plumeRiseM: 1.4,
    temperatureC: 68,
  }),
  Object.freeze({
    id: 'thermal_pool_surface_ripple',
    kind: 'convection_ripple_field',
    center: localNominal(UP_CX, UP_WATER_V, UP_CZ),
    radiusM: 1.25,
  }),
]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '温泉蒸汽池',
  nameZh: '温泉蒸汽池',
  nameEn: 'Snow-Rimmed Travertine Hot-Spring Pool',
  lore: '高寒雪岭间的阶梯状钙华温泉池，乳白、赭黄与矿蓝交织的钙华池沿被漆黑火山玄武岩与厚重积雪环抱；岩檐下垂挂冰棱与暖湿青苔，后岩冒出硫磺硅华喷气孔，池底错落铺着水下钙华坐阶与圆润溪石。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(132 * VOXEL_SIZE),
  footprintD: r3(126 * VOXEL_SIZE),
  totalHeightM: r3(70 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['biome_wonder', 'alpine', 'snow', 'hotspring', 'travertine', 'water_feature']),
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

function buildVolcanicBoulder(g, cx, baseY, cz, rx, ry, rz, P, withSnow = true) {
  for (let dy = 0; dy <= ry; dy += 1) {
    const t = dy / Math.max(1, ry);
    const scale = Math.sqrt(Math.max(0.05, 1 - t * t * 0.85));
    const ex = Math.max(2, Math.round(rx * scale));
    const ez = Math.max(2, Math.round(rz * scale));
    for (let dz = -ez; dz <= ez; dz += 1) {
      for (let dx = -ex; dx <= ex; dx += 1) {
        const d2 = (dx * dx) / (ex * ex) + (dz * dz) / (ez * ez);
        if (d2 <= 1.04) {
          const col = dy < 3
            ? P.basaltDeep
            : hash3i(cx + dx, baseY + dy, cz + dz, 101) > 0.5
              ? P.basaltDark
              : P.basaltMid;
          g.set(cx + dx, baseY + dy, cz + dz, col, 1);
        }
      }
    }
  }
  if (withSnow) {
    // Thick overhanging alpine snowbank pillow crowning the volcanic boulder
    for (let dy = 0; dy <= 5; dy += 1) {
      const capRScale = dy <= 1 ? 0.92 : dy <= 3 ? 0.82 : 0.6;
      const ex = Math.max(2, Math.round(rx * capRScale));
      const ez = Math.max(2, Math.round(rz * capRScale));
      for (let dz = -ez; dz <= ez; dz += 1) {
        for (let dx = -ex; dx <= ex; dx += 1) {
          if ((dx * dx) / (ex * ex) + (dz * dz) / (ez * ez) <= 1.0) {
            const col = dy === 0 ? P.snowShadow : dy >= 4 ? P.snowPure : P.snowBright;
            g.set(cx + dx, baseY + ry - 1 + dy, cz + dz, col, 1);
          }
        }
      }
    }
  }
}

function buildIcicleRow(g, x0, x1, yTop, z, P) {
  for (let x = x0; x <= x1; x += 3) {
    const len = 4 + Math.floor(hash2i(x, z, 211) * 5);
    for (let dy = 0; dy < len; dy += 1) {
      const col = dy === len - 1 ? P.iceTip : dy === 0 ? P.snowShadow : P.icePale;
      g.set(x, yTop - dy, z, col, 1);
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 26-color alpine snow-rimmed travertine hot-spring palette
  const P = {
    basaltDeep: 0x24282e,
    basaltDark: 0x343a42,
    basaltMid: 0x48505a,
    basaltWet: 0x2c343d,
    travCream: 0xe6dec8,
    travIvory: 0xd6cab0,
    travOchre: 0xc9a063,
    travRust: 0xb06e41,
    travMineralBlue: 0xc8b48e, // Wave-25B: dry warm sinter (no static cyan water)
    travMineralTeal: 0xb69c72, // Wave-25B: dry ochre sinter (no static cyan water)
    travWetBed: 0x9aa89e,
    riverStoneDark: 0x454c52,
    riverStoneLight: 0x6c757d,
    snowPure: 0xf4f8fc,
    snowBright: 0xe3edf5,
    snowShadow: 0xbcd0e2,
    icePale: 0x99cde0,
    iceTip: 0xc2eaf7,
    mossBright: 0x56823a,
    mossDeep: 0x3b6127,
    mossWarm: 0x798f3a,
    sulfurYellow: 0xd6c756,
    sulfurOchre: 0xb89c3b,
    silicaWhite: 0xd9d6cc,
    silicaGrey: 0xa6a399,
    ventDark: 0x363430,
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded alpine snow & basalt travertine apron (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = 4; z <= 129; z += 1) {
    for (let x = 4; x <= 135; x += 1) {
      const nx = (x - CX) / 65;
      const nz = (z - CZ) / 62;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.02) continue;
      g.set(x, 0, z, P.basaltDeep, 1);
      g.set(x, 1, z, P.basaltDark, 1);
      g.set(x, 2, z, d2 > 0.72 ? P.snowShadow : P.travIvory, 1);
      if (d2 > 0.68) {
        g.set(x, 3, z, d2 > 0.84 ? P.snowPure : P.snowBright, 1);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Two-tier scalloped travertine hot-spring basins (DRY recessed cavities!)
  // ---------------------------------------------------------------------------
  // Build upper travertine mound & scalloped outer terrace walls (y = 2..UP_RIM_V)
  for (let y = 2; y <= UP_RIM_V; y += 1) {
    const t = (y - 2) / (UP_RIM_V - 2);
    const stepT = Math.floor(t * 7) / 7; // crisp travertine sinter terrace steps
    const rOut = 44 - stepT * 10; // 44 -> 34
    const rIn = y <= UP_FLOOR_V ? 0 : y <= UP_FLOOR_V + 7 ? 20 : 25; // submerged travertine bench at y=13..19!
    const rMax = Math.ceil(rOut + 2);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const scallop = Math.sin(ang * 7) * 2.2 + Math.cos(ang * 4) * 1.4;
        if (d <= rOut + scallop && d >= rIn) {
          let col;
          if (y <= UP_FLOOR_V) {
            col = P.travWetBed;
          } else if (d <= rIn + 3 && y <= UP_WATER_V) {
            col = hash3i(UP_CX + dx, y, UP_CZ + dz, 311) > 0.65 ? P.travMineralTeal : P.travMineralBlue;
          } else if (y >= UP_RIM_V - 2) {
            col = fbm2((UP_CX + dx) * 0.11, (UP_CZ + dz) * 0.11, 337) > 0.5 ? P.travCream : P.travOchre;
          } else {
            const band = fbm2((UP_CX + dx) * 0.05, y * 0.14, 353);
            col = band < 0.25 ? P.travCream : band < 0.5 ? P.travOchre : band < 0.75 ? P.travIvory : P.travRust;
          }
          g.set(UP_CX + dx, y, UP_CZ + dz, col, 1);
        }
      }
    }
  }

  // Build lower travertine overflow terrace basin on front-right (y = 2..LOW_RIM_V)
  for (let y = 2; y <= LOW_RIM_V; y += 1) {
    const t = (y - 2) / (LOW_RIM_V - 2);
    const stepT = Math.floor(t * 4) / 4;
    const rOut = 32 - stepT * 6; // 32 -> 26
    const rIn = y <= LOW_FLOOR_V ? 0 : 18;
    const rMax = Math.ceil(rOut + 2);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const scallop = Math.sin(ang * 6 + 0.5) * 1.8;
        if (d <= rOut + scallop && d >= rIn) {
          let col;
          if (y <= LOW_FLOOR_V) {
            col = P.travWetBed;
          } else if (d <= rIn + 2.5 && y <= LOW_WATER_V) {
            col = P.travMineralBlue;
          } else if (y >= LOW_RIM_V - 2) {
            col = P.travCream;
          } else {
            col = fbm2((LOW_CX + dx) * 0.06, y * 0.16, 401) > 0.5 ? P.travIvory : P.travOchre;
          }
          g.set(LOW_CX + dx, y, LOW_CZ + dz, col, 1);
        }
      }
    }
  }

  // Carve overflow spillway notch in upper travertine lip leading down to lower pool
  g.clearBox(74, 24, 72, 83, 32, 84);
  clampBox(g, 74, 23, 72, 83, 24, 84, P.travMineralTeal);

  // Smooth river stones resting on the upper & lower pool floors (below cavity y0!)
  const poolStones = [
    [52, UP_FLOOR_V + 1, 52, 56, UP_FLOOR_V + 2, 56, P.riverStoneDark],
    [66, UP_FLOOR_V + 1, 54, 70, UP_FLOOR_V + 2, 58, P.riverStoneLight],
    [57, UP_FLOOR_V + 1, 64, 62, UP_FLOOR_V + 2, 68, P.riverStoneDark],
    [84, LOW_FLOOR_V + 1, 88, 88, LOW_FLOOR_V + 1, 92, P.riverStoneDark],
    [92, LOW_FLOOR_V + 1, 93, 96, LOW_FLOOR_V + 1, 96, P.riverStoneLight],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of poolStones) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
  }

  // ---------------------------------------------------------------------------
  // 3. Dark volcanic basalt boulders & overhanging alpine snowbanks (y = 2..70)
  // ---------------------------------------------------------------------------
  buildVolcanicBoulder(g, 28, 2, 34, 18, 44, 16, P, true);  // tall NW crag
  buildVolcanicBoulder(g, 58, 2, 20, 22, 62, 16, P, true);  // towering north backdrop crag
  buildVolcanicBoulder(g, 92, 2, 28, 19, 48, 17, P, true);  // tall NE boulder
  buildVolcanicBoulder(g, 114, 2, 56, 15, 30, 16, P, true); // east rim boulder
  buildVolcanicBoulder(g, 18, 2, 68, 14, 28, 16, P, true);  // west rim boulder
  buildVolcanicBoulder(g, 34, 2, 102, 14, 18, 12, P, true); // SW low snow-capped boulder

  // Wave-25B Mode 3 Fix: organic irregular drifted snowbanks hugging the travertine rim
  g.ellipsoid(22, 6.5, 96, 10.5, 4.5, 11.5, P.snowBright, 1);
  g.ellipsoid(20, 9.8, 95, 7.2, 3.0, 8.2, P.snowPure, 1);
  g.ellipsoid(30, 5.5, 104, 6.5, 3.2, 6.0, P.snowShadow, 1);
  g.ellipsoid(116, 6.5, 82, 11.0, 4.2, 11.0, P.snowBright, 1);
  g.ellipsoid(114, 9.5, 80, 7.5, 2.8, 7.5, P.snowPure, 1);
  g.ellipsoid(108, 5.0, 72, 6.0, 3.0, 6.2, P.snowShadow, 1);

  // ---------------------------------------------------------------------------
  // 4. Warm geothermal moss ledges & hanging pale-cyan icicles
  // ---------------------------------------------------------------------------
  const mossLedges = [
    [22, 26, 44, 38, 29, 52, P.mossBright],
    [42, 30, 30, 72, 33, 38, P.mossDeep],
    [46, 33, 32, 68, 34, 37, P.mossWarm],
    [82, 28, 38, 98, 31, 46, P.mossBright],
    [98, 20, 62, 112, 23, 72, P.mossDeep],
    [26, 20, 74, 40, 23, 84, P.mossWarm],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of mossLedges) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
  }

  // Hanging icicle fringes beneath overhanging snow-capped crag shelves
  buildIcicleRow(g, 42, 74, 58, 34, P);
  buildIcicleRow(g, 18, 38, 42, 48, P);
  buildIcicleRow(g, 80, 104, 46, 43, P);

  // ---------------------------------------------------------------------------
  // 5. Mineral sulfur & silica crust geothermal vents (ZERO baked smoke voxels!)
  // ---------------------------------------------------------------------------
  const vents = [
    { cx: 36, baseY: 30, cz: 28, h: 14, r: 7 },
    { cx: 80, baseY: 30, cz: 24, h: 12, r: 6 },
  ];
  for (const v of vents) {
    for (let dy = 0; dy <= v.h; dy += 1) {
      const t = dy / v.h;
      const rad = Math.max(2.5, v.r * (1 - t * 0.55));
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= rad && (dy < 3 || d >= rad - 1.8)) {
            const col = dy >= v.h - 3
              ? P.sulfurYellow
              : dy >= v.h - 6
                ? P.sulfurOchre
                : hash3i(v.cx + dx, v.baseY + dy, v.cz + dz, 509) > 0.5
                  ? P.silicaWhite
                  : P.silicaGrey;
            g.set(v.cx + dx, v.baseY + dy, v.cz + dz, col, 1);
          }
        }
      }
    }
    // Hollow dark geothermal vent throat (no static smoke!)
    g.clearBox(v.cx - 1, v.baseY + 4, v.cz - 1, v.cx + 1, v.baseY + v.h + 2, v.cz + 1);
    g.set(v.cx, v.baseY + 3, v.cz, P.ventDark, 1);
  }

  // ---------------------------------------------------------------------------
  // 6. Final carve of both DRY recessed thermal pool cavities & runtime waterFeatures
  // ---------------------------------------------------------------------------
  for (const cav of [UPPER_POOL_CAVITY, LOWER_POOL_CAVITY]) {
    const b = cav.boundsVoxels;
    g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1 + 2, b.z1);
  }

  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minVX + occ.maxVX + 1) * 0.5;
  const centerZ = (occ.minVZ + occ.maxVZ + 1) * 0.5;
  const toLocal = (vx, vy, vz) => [
    r4((vx - centerX) * VOXEL_SIZE),
    r4((vy - occ.minVY) * VOXEL_SIZE),
    r4((vz - centerZ) * VOXEL_SIZE),
  ];

  // Runtime procedural waterFeatures (upper pool surface, lower pool surface, travertine spill cascade)
  const waterFeatures = [
    {
      kind: 'surface',
      position: toLocal(UP_CX, UP_WATER_V, UP_CZ),
      size: [r4(48 * VOXEL_SIZE), r4(48 * VOXEL_SIZE)],
      rotation: [-Math.PI / 2, 0, 0],
      tint: 0x52c2cc,
      amplitude: 0.008,
      phase: 0.3,
    },
    {
      kind: 'surface',
      position: toLocal(LOW_CX, LOW_WATER_V, LOW_CZ),
      size: [r4(34 * VOXEL_SIZE), r4(34 * VOXEL_SIZE)],
      rotation: [-Math.PI / 2, 0, 0],
      tint: 0x68cfd4,
      amplitude: 0.006,
      phase: 1.4,
    },
    {
      kind: 'cascade',
      position: toLocal(78.5, (UP_WATER_V + LOW_WATER_V) * 0.5, 79),
      size: [r4(9 * VOXEL_SIZE), r4((UP_WATER_V - LOW_WATER_V) * VOXEL_SIZE)],
      rotation: [-0.42, 0.48, 0],
      tint: 0x8ce2eb,
      amplitude: 0.012,
      phase: 2.1,
    },
  ];

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 190 && gr > 195 && b > 200) return 'snow';
    if (gr > r + 8 && gr > b + 6) return y <= 12 ? 'moss' : 'foliage';
    if (r > gr + 8 && gr > b + 20 && r > 65) return 'sandstone';
    if (r > gr + 15 && r > 75 && b < 80) return 'bark';
    if (r < 80 && gr < 82 && b < 90) return 'basalt';
    return 'stone';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    waterFeatures,
    kineticParts: [],
    kineticMetadata,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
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
