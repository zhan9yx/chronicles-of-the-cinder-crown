/**
 * @file src/content/packs/biomes/fw_01_clockwork_aqueduct_gorge.js
 * Skill 15 Mastercraft Biome Wonder module (FW-01 Seat 1):
 * `c1_biome_clockwork_ruststone_aqueduct_gorge` (考工赤铁砂岩古渡槽峡谷 / Relic Expedition Ruststone Gorge and Ancient Aqueduct).
 *
 * Stratified iron-rust red sandstone gorge and ancient clockwork aqueduct:
 * - Grounded at y = 0 on a carved dry-stone riverbed canyon floor strewn with fallen
 *   ancient sandstone voussoirs, boulders, and weathered bronze fragments (strictly dry:
 *   zero static water/blue/cyan/oil voxels, initialVolumeLiters: 0).
 * - Organically eroded iron-rust red sandstone canyon massifs sculpted on all four faces
 *   (inner gorge, outer +X/-X, front +Z, back -Z) with warped sedimentary strata, stepped
 *   ledges, talus aprons, vertical fissures, irregular mesa silhouettes, desert scrub tufts,
 *   and trailing cliff vines.
 * - Multi-arch ashlar-and-bronze clockwork aqueduct bridge carrying a deep recessed
 *   open-top stone channel (`spec.waterBasin`, `interiorMeta.waterCavities`), fitted with
 *   a weathered bronze sluice gearwheel and vertical screw gate mechanism.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_biome_clockwork_ruststone_aqueduct_gorge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // <= 0.05m flora_and_landforms standard
const DIM_X = 184; // 9.20m across gorge and aqueduct span
const DIM_Y = 128; // 6.40m vertical relief
const DIM_Z = 112; // 5.60m canyon depth

const CX = 92;
const CZ = 56;

export const facadePlan = Object.freeze({
  a: 4,
  b: 179,
  c: 4,
  d: 107,
  grade: 0,
  plate: 112,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..179 (cx = 92), z = 4..107 (cz = 56), y = 0..118 (minY = 0)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const AQUEDUCT_CHANNEL_CAVITY = Object.freeze({
  id: 'ancient_aqueduct_stone_specus_channel',
  kind: 'aqueduct_channel',
  bedY: r4(80 * VOXEL_SIZE),
  lipY: r4(94 * VOXEL_SIZE),
  surfaceY: r4(90.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 20, y0: 80, z0: 51, x1: 163, y1: 94, z1: 61 }),
  min: localPos(20, 80, 51),
  max: localPos(164, 95, 62),
});

const CANYON_RIVERBED_CAVITY = Object.freeze({
  id: 'ruststone_gorge_dry_riverbed',
  kind: 'dry_canyon_riverbed',
  bedY: r4(3 * VOXEL_SIZE),
  lipY: r4(10 * VOXEL_SIZE),
  surfaceY: r4(5.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 62, y0: 3, z0: 6, x1: 122, y1: 10, z1: 105 }),
  min: localPos(62, 3, 6),
  max: localPos(123, 11, 106),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'ancient_aqueduct_stone_specus_channel',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacityL: 26000,
    bedY: r4(80 * VOXEL_SIZE),
    lipY: r4(94 * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'ruststone_gorge_dry_riverbed',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacityL: 42000,
    bedY: r4(3 * VOXEL_SIZE),
    lipY: r4(10 * VOXEL_SIZE),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'aqueduct_specus_stream',
    thicknessM: 0.72,
    aeratedCore: true,
    flowVelocityMps: 2.1,
    causticDepthAbsorption: 0.38,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: localPos(73, 84, 56), radiusM: 0.65 }),
      Object.freeze({ position: localPos(92, 6, 56), radiusM: 1.1 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.015,
    mistLayerHeightM: 1.4,
    sprayIntensity: 0.28,
    windDriftMps: 1.6,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'gorge_sluice_spill_veil',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_gorge_riverbed_floor',
    role: 'gorge_survey',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localPos(92, 4, 24)[0], y: r4(4 * VOXEL_SIZE), z: localPos(92, 4, 24)[2] }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localPos(92, 4, 34)[0], y: r4(4 * VOXEL_SIZE), z: localPos(92, 4, 34)[2] }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localPos(92, 4, 18)[0], y: r4(4 * VOXEL_SIZE), z: localPos(92, 4, 18)[2] }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_aqueduct_specus_draw',
    role: 'water_collection',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localPos(92, 82, 56)[0], y: r4(82 * VOXEL_SIZE), z: localPos(92, 82, 56)[2] }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localPos(92, 86, 56)[0], y: r4(86 * VOXEL_SIZE), z: localPos(92, 86, 56)[2] }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localPos(88, 82, 56)[0], y: r4(82 * VOXEL_SIZE), z: localPos(88, 82, 56)[2] }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sluice_gearwheel',
    role: 'sluice_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localPos(73, 82, 74)[0], y: r4(82 * VOXEL_SIZE), z: localPos(73, 82, 74)[2] }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localPos(73, 84, 68)[0], y: r4(84 * VOXEL_SIZE), z: localPos(73, 84, 68)[2] }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localPos(73, 82, 78)[0], y: r4(82 * VOXEL_SIZE), z: localPos(73, 82, 78)[2] }), yaw: 0 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_aqueduct_specus',
      kind: 'water',
      socket: 'sock_aqueduct_specus_draw',
      at: localPos(92, 86, 56),
    }),
    Object.freeze({
      id: 'control_sluice_wheel',
      kind: 'control',
      socket: 'sock_sluice_gearwheel',
      at: localPos(73, 84, 68),
    }),
    Object.freeze({
      id: 'clue_fallen_bronze_cog',
      kind: 'clue',
      socket: 'sock_gorge_riverbed_floor',
      at: localPos(101, 6, 31),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(78 * VOXEL_SIZE), r3(34 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: Object.freeze([AQUEDUCT_CHANNEL_CAVITY, CANYON_RIVERBED_CAVITY]),
});

export const kineticMetadata = Object.freeze({
  mechanismType: 'bronze_aqueduct_sluice_gearwheel',
  synchronizedDrive: true,
  axes: Object.freeze([
    Object.freeze({
      id: 'pier_bronze_sluice_gearwheel',
      pivot: localPos(73, 84, 68),
      axis: Object.freeze([0, 0, 1]),
      mode: 'rotate',
      angularSpeedRadPerSec: 0.42,
    }),
    Object.freeze({
      id: 'sluice_pinion_cog',
      pivot: localPos(73, 96, 68),
      axis: Object.freeze([0, 0, 1]),
      mode: 'rotate',
      angularSpeedRadPerSec: -0.95,
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '考工赤铁砂岩古渡槽峡谷',
  nameZh: '考工赤铁砂岩古渡槽峡谷',
  nameEn: 'Relic Expedition Ruststone Gorge and Ancient Aqueduct',
  lore: '赤铁矿染红的层状砂岩深谷，两侧阶梯状侵蚀赤岩崖壁耸立，上跨三孔古石与铜绿青铜考工渡槽桥，桥墩嵌风化青铜水闸齿轮与悬垂沙棘崖藤，槽内留深凿干涸输水明渠，谷底散落崩塌拱石与干涸卵石河床。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'expedition_relic_frontiers',
  grade: 0,
  footprintW: r3(176 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(120 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: AQUEDUCT_CHANNEL_CAVITY,
  tags: Object.freeze(['biome_wonder', 'ruststone', 'gorge', 'aqueduct', 'clockwork', 'relic']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fbm2(x, z) {
  return (
    Math.sin(x * 0.085 + 0.7) * Math.cos(z * 0.092 - 0.3) * 0.55 +
    Math.sin(x * 0.19 - z * 0.16 + 1.4) * 0.28 +
    Math.cos(x * 0.31 + z * 0.27 - 0.9) * 0.17
  );
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Warped sedimentary iron-rust sandstone strata with natural vertical stain & banding
function rustStrataHex(x, y, z, isTopCap) {
  const warp =
    Math.sin(x * 0.055 + z * 0.042) * 3.8 +
    Math.cos(x * 0.13 - z * 0.11) * 1.9;
  const wy = y + warp;
  if (isTopCap) {
    const n = fbm2(x * 1.1, z * 1.1);
    if (n > 0.35) return 0xd8a36c;
    if (n > -0.15) return 0xc77e48;
    return 0xa85534;
  }
  const band = Math.floor(wy / 5.5);
  const idx = ((band % 9) + 9) % 9;
  const streak = Math.sin(x * 0.34 + z * 0.29) * Math.cos(x * 0.17 - z * 0.23);
  const speckle = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3));
  let col;
  if (idx === 0) col = 0x6b2f21;
  else if (idx === 1) col = 0x8f3e28;
  else if (idx === 2) col = 0xb45735;
  else if (idx === 3) col = 0xc97b44;
  else if (idx === 4) col = 0x843b29;
  else if (idx === 5) col = 0x522d24;
  else if (idx === 6) col = 0xa74d2f;
  else if (idx === 7) col = 0xd29763;
  else col = 0x7c3624;

  // Desert varnish darkening along vertical fissures and slight grain jitter
  const shade =
    (streak > 0.55 ? -18 : streak < -0.5 ? -8 : 0) +
    Math.round((speckle - 0.5) * 18);
  const rr = Math.max(24, Math.min(242, ((col >>> 16) & 255) + shade));
  const gg = Math.max(18, Math.min(210, ((col >>> 8) & 255) + Math.round(shade * 0.85)));
  const bb = Math.max(14, Math.min(180, (col & 255) + Math.round(shade * 0.7)));
  return (rr << 16) | (gg << 8) | bb;
}

function addDesertScrub(g, cx, baseY, cz, P, scale = 1.0) {
  const s = scale;
  clampBox(g, cx - 1, baseY - 2, cz - 1, cx + 1, baseY + Math.round(2 * s), cz + 1, P.juniperBark, 'timber');
  g.ellipsoid(cx, baseY + Math.round(3.5 * s), cz, 4.2 * s, 2.8 * s, 3.6 * s, P.scrubOlive, 'foliage');
  g.ellipsoid(cx + 2 * s, baseY + Math.round(4.8 * s), cz - 1 * s, 2.8 * s, 2.1 * s, 2.4 * s, P.scrubSage, 'foliage');
  g.ellipsoid(cx - 2 * s, baseY + Math.round(4.2 * s), cz + 1.5 * s, 2.5 * s, 1.8 * s, 2.2 * s, P.scrubSage, 'foliage');
}

function addBoulder(g, cx, baseY, cz, rx, ry, rz, colorFn, mat = 'sandstone') {
  const x0 = Math.max(4, Math.floor(cx - rx - 1));
  const x1 = Math.min(DIM_X - 5, Math.ceil(cx + rx + 1));
  const y0 = Math.max(1, Math.floor(baseY - 1));
  const y1 = Math.min(DIM_Y - 2, Math.ceil(baseY + ry * 1.4));
  const z0 = Math.max(4, Math.floor(cz - rz - 1));
  const z1 = Math.min(DIM_Z - 5, Math.ceil(cz + rz + 1));
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      for (let y = y0; y <= y1; y += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - baseY - ry * 0.35) / ry;
        const dz = (z - cz) / rz;
        const facet = Math.sin(x * 0.7 + z * 0.5) * 0.12 + Math.cos(y * 0.9 - x * 0.4) * 0.08;
        if (dx * dx + dy * dy + dz * dz + facet <= 1.0) {
          g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
        }
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    bedrockDark: coarsePaint('ashlar', 0x563226, 6),
    riverCobble: coarsePaint('ashlar', 0x7c6352, 5),
    riverSilt: coarsePaint('plaster', 0x9c7658, 5),
    rustDeep: coarsePaint('ashlar', 0x6e2f20, 5),
    rustMid: coarsePaint('ashlar', 0x9c452b, 5),
    rustTerracotta: coarsePaint('ashlar', 0xb85936, 5),
    ochreBand: 0xc97b44,
    sandstonePale: 0xd69e6a,
    ashlarDark: coarsePaint('ashlar', 0x80705e, 5),
    ashlarBody: coarsePaint('ashlar', 0xb39f84, 5),
    ashlarTrim: 0xcfbfa6,
    ashlarLight: 0xdfd3be,
    bronzeDark: 0x594226,
    bronzeMid: 0x997338,
    bronzeBright: 0xc9a04c,
    verdigrisPatina: 0x51785f, // muted earthy oxidized patina, never cyan/blue
    ironDark: 0x33373d,
    juniperBark: 0x5c4430,
    scrubOlive: 0x586b3a,
    scrubSage: 0x7a8d52,
    vineDark: 0x3c5c31,
    vineLight: 0x5b7c44,
    mossPatch: 0x4d6b38,
  };

  // =========================================================================
  // 1. GROUNDED CANYON BEDROCK & CARVED DRY RIVERBED FLOOR (y = 0..7)
  // =========================================================================
  clampBox(g, 4, 0, 4, 179, 2, 107, P.bedrockDark, 'stone');
  clampBox(g, 52, 3, 4, 132, 3, 107, P.riverCobble, 'stone');

  // Subtle sculpted dry riverbed topography (shallow meandering gravel wash, zero water)
  for (let z = 4; z <= 107; z += 1) {
    const channelCenter = 92 + Math.sin(z * 0.055) * 9 + Math.cos(z * 0.11) * 4;
    for (let x = 52; x <= 132; x += 1) {
      const dist = Math.abs(x - channelCenter);
      const bump = Math.sin(x * 0.24 + z * 0.18) * 0.6 + Math.cos(x * 0.42 - z * 0.31) * 0.4;
      if (dist > 14 && dist < 30) {
        const h = dist > 22 ? 5 : 4;
        for (let y = 3; y <= h; y += 1) {
          g.set(x, y, z, y >= 5 ? P.rustDeep(x, y, z) : P.riverSilt(x, y, z), y >= 5 ? 'sandstone' : 'soil');
        }
      } else if (bump > 0.48 && (x + z) % 3 !== 0) {
        g.set(x, 4, z, P.riverSilt(x, 4, z), 'soil');
      }
    }
  }

  // Dry cobble ribs across the wash
  for (let z = 12; z <= 98; z += 15) {
    const shift = Math.round(Math.sin(z * 0.08) * 6);
    clampBox(g, 76 + shift, 4, z, 108 + shift, 4, z + 2, P.riverSilt, 'soil');
  }

  // =========================================================================
  // 2. ORGANICALLY ERODED IRON-RUST SANDSTONE CANYON MASSIFS (ALL 4 FACES)
  // =========================================================================
  // Compute a sculpted heightfield for each canyon massif (West x=4..66, East x=118..179).
  // Every outer face (+X/-X, +Z/-Z) and inner gorge face tapers, steps, cracks, and forms
  // natural talus slopes & irregular flat-topped mesa silhouettes instead of rectangular walls.
  const westPeakZ = [
    { x: 24, z: 26, rx: 22, rz: 20, h: 112 },
    { x: 28, z: 56, rx: 24, rz: 18, h: 98 }, // aqueduct anchorage bastion
    { x: 22, z: 85, rx: 20, rz: 21, h: 108 },
    { x: 46, z: 22, rx: 16, rz: 16, h: 66 }, // stepped inner shoulder
    { x: 44, z: 88, rx: 17, rz: 17, h: 72 },
  ];
  const eastPeakZ = [
    { x: 158, z: 28, rx: 22, rz: 20, h: 114 },
    { x: 156, z: 56, rx: 24, rz: 18, h: 100 }, // aqueduct anchorage bastion
    { x: 162, z: 82, rx: 20, rz: 21, h: 104 },
    { x: 138, z: 26, rx: 16, rz: 16, h: 64 }, // stepped inner shoulder
    { x: 140, z: 84, rx: 17, rz: 17, h: 70 },
  ];

  // Track surface top height per (x,z) to place scrub tufts cleanly
  const topMap = new Int16Array(DIM_X * DIM_Z);

  const buildCliffSide = (isWest, lobes) => {
    const xStart = isWest ? 4 : 114;
    const xEnd = isWest ? 70 : 179;
    for (let z = 4; z <= 107; z += 1) {
      for (let x = xStart; x <= xEnd; x += 1) {
        // Combine mesa plateau lobes for broad, organic canyon cliffs (no pointy cones)
        let rawH = 0;
        for (const l of lobes) {
          const nx = (x - l.x) / (l.rx * 1.15);
          const nz = (z - l.z) / (l.rz * 1.15);
          const d = Math.hypot(nx, nz);
          if (d < 1.25) {
            // Broad flat-topped mesa profile: stays high across 60% of lobe, drops steeply in steps
            const shaped = 1 - smoothstep(0.45, 1.22, d);
            const hVal = l.h * Math.pow(shaped, 0.62);
            if (hVal > rawH) rawH = hVal;
          }
        }

        // Strongly anchor aqueduct abutments near z=44..68
        const zAq = Math.abs(z - 56);
        const isAqZone = zAq <= 14;
        if (isAqZone) {
          const distFromEdge = isWest ? Math.max(0, x - 4) : Math.max(0, 179 - x);
          if (distFromEdge <= 30) {
            const aqFalloff = 1 - smoothstep(14, 34, distFromEdge);
            const zFalloff = 1 - smoothstep(7, 14, zAq);
            const aqH = 95 * aqFalloff * zFalloff + 78 * aqFalloff * (1 - zFalloff);
            if (aqH > rawH) rawH = aqH;
          }
        }

        // Organic noise modulation + vertical erosional fissures on ALL faces
        const n1 = fbm2(x * 1.05 + (isWest ? 0 : 7.3), z * 1.05);
        const fissureWave = Math.sin(z * 0.25 + x * 0.13 + (isWest ? 0.5 : 2.1)) * Math.cos(x * 0.19 - z * 0.15);
        const fissureCut = fissureWave > 0.68 ? (fissureWave - 0.68) * 28 : 0;

        // Soften outer bounding edges (+X/-X, +Z/-Z) into stepped cliff shoulders (not sharp vertical walls OR pointy cones)
        const dFront = z - 4;
        const dBack = 107 - z;
        const dOuter = isWest ? x - 4 : 179 - x;
        const borderSlope =
          smoothstep(0, 10, dFront) *
          smoothstep(0, 10, dBack) *
          smoothstep(0, 7, dOuter);
        const edgeFactor = 0.28 + 0.72 * Math.pow(borderSlope, 0.35);

        let h = rawH * edgeFactor + n1 * 7.5 - fissureCut;

        // Cap into broad flat-topped stepped mesa terraces so peaks read like sandstone cliffs
        h = Math.min(110, h);
        if (h > 10) {
          const benchStep = 9;
          const bIdx = Math.floor(h / benchStep);
          const frac = (h - bIdx * benchStep) / benchStep;
          const terrace = frac > 0.58 ? 1.0 : frac > 0.28 ? 0.55 : 0.0;
          h = bIdx * benchStep + terrace * benchStep * 0.6;
        }
        // Broaden highest plateau cap
        if (h > 96) h = 96 + Math.min(8, (h - 96) * 0.45);

        // Taper inner gorge lip into stepped canyon walls above the riverbed
        const gorgeDist = isWest ? 70 - x : x - 114;
        if (gorgeDist < 16) {
          h *= smoothstep(0, 16, gorgeDist);
        }

        const topY = Math.max(0, Math.min(112, Math.round(h)));
        if (topY <= 3) continue;

        topMap[z * DIM_X + x] = topY;

        // Fill vertical column; add slight recessed overhangs under hard caprock bands
        for (let y = 3; y <= topY; y += 1) {
          const strataBand = ((y + Math.round(n1 * 2)) % 14 + 14) % 14;
          const isInnerFace = (isWest && x > 34 && x >= Math.round(rawH * 0.34) + 12) ||
                              (!isWest && x < 150 && x <= 171 - Math.round(rawH * 0.34));
          const isOuterEdge = dOuter <= 4 || dFront <= 4 || dBack <= 4;
          if (y > 14 && y < topY - 4 && strataBand >= 10 && strataBand <= 12) {
            if (isInnerFace && fissureWave > 0.32) continue;
            if (isOuterEdge && n1 < -0.3 && y % 2 === 0) continue;
          }
          const isCap = y >= topY - 1;
          g.set(x, y, z, rustStrataHex(x, y, z, isCap), 'sandstone');
        }
      }
    }
  };

  buildCliffSide(true, westPeakZ);
  buildCliffSide(false, eastPeakZ);

  // Add distinct projecting sandstone crags & stepped rock fins on outer SIDE (+X/-X) & BACK faces
  const crags = [
    // East outer +X side sculpted buttresses & talus ribs
    [172, 22, 14, 7, 36, 9], [174, 46, 18, 6, 48, 8], [172, 74, 15, 7, 42, 10],
    [170, 92, 10, 6, 26, 8], [171, 34, 8, 7, 22, 11],
    // West outer -X side sculpted buttresses
    [11, 28, 14, 7, 38, 9], [9, 60, 18, 6, 46, 9], [12, 84, 12, 7, 32, 10],
    // Back (-Z) and Front (+Z) eroded fins flanking gorge mouth
    [32, 10, 10, 8, 34, 6], [150, 11, 10, 8, 32, 6],
    [30, 99, 10, 8, 36, 6], [148, 98, 10, 8, 30, 6],
  ];
  for (const [cx, cz, baseY, rx, ry, rz] of crags) {
    addBoulder(g, cx, baseY - 10, cz, rx, ry * 0.65, rz, (x, y, z) => rustStrataHex(x, y, z, y > baseY + ry * 0.5), 'sandstone');
  }

  // Ensure aqueduct abutment zones anchor seamlessly into the inner gorge cliffs
  clampBox(g, 12, 4, 45, 28, 94, 67, (x, y, z) => rustStrataHex(x, y, z, false), 'sandstone');
  clampBox(g, 155, 4, 45, 171, 94, 67, (x, y, z) => rustStrataHex(x, y, z, false), 'sandstone');

  // =========================================================================
  // 3. ANCIENT MULTI-ARCH STONE-AND-BRONZE CLOCKWORK AQUEDUCT BRIDGE
  // =========================================================================
  const AQ_Z0 = 46;
  const AQ_Z1 = 66;

  const arches = [
    { cx: 56, springY: 48, r: 12 },
    { cx: 92, springY: 50, r: 15 },
    { cx: 128, springY: 48, r: 12 },
  ];

  // Solid bridge masonry spandrel deck & piers (x = 22..161, y = 4..78) with 3 semicircular arches
  for (let x = 22; x <= 161; x += 1) {
    let archSoffit = -1;
    for (const a of arches) {
      const dx = x - a.cx;
      if (Math.abs(dx) < a.r) {
        archSoffit = a.springY + Math.ceil(Math.sqrt(a.r * a.r - dx * dx));
        break;
      }
    }
    const yStart = archSoffit > 0 ? archSoffit : 4;
    if (yStart <= 78) {
      clampBox(g, x, yStart, AQ_Z0, x, 78, AQ_Z1, P.ashlarBody, 'stone');
    }
  }

  // Stepped cutwater pier plinths & buttress ribs on the two central canyon piers
  for (const pcx of [73, 111]) {
    clampBox(g, pcx - 7, 3, AQ_Z0 - 5, pcx + 7, 14, AQ_Z1 + 5, P.ashlarDark, 'stone');
    clampBox(g, pcx - 6, 15, AQ_Z0 - 4, pcx + 6, 30, AQ_Z1 + 4, P.ashlarBody, 'stone');
    clampBox(g, pcx - 5, 31, AQ_Z0 - 3, pcx + 5, 50, AQ_Z1 + 3, P.ashlarBody, 'stone');
    // Molded pier collar bands & subtle patina bronze tie-straps
    for (const cy of [15, 31, 48, 64]) {
      clampBox(g, pcx - 7, cy, AQ_Z0 - 4, pcx + 7, cy + 1, AQ_Z1 + 4, P.ashlarLight, 'stone');
    }
    clampBox(g, pcx - 6, 39, AQ_Z0 - 4, pcx + 6, 40, AQ_Z1 + 4, P.verdigrisPatina, 'forged_metal');
    // Recessed vertical shadow niche on pier front & rear faces for rich relief
    clampBox(g, pcx - 2, 18, AQ_Z0 - 4, pcx + 2, 28, AQ_Z0 - 3, P.ashlarDark, 'stone');
    clampBox(g, pcx - 2, 18, AQ_Z1 + 3, pcx + 2, 28, AQ_Z1 + 4, P.ashlarDark, 'stone');
    // Subtle dried moss patches near pier footings
    g.ellipsoid(pcx - 5, 5, AQ_Z0 - 5, 2.5, 1.5, 1.5, P.mossPatch, 'moss');
    g.ellipsoid(pcx + 4, 5, AQ_Z1 + 5, 2.8, 1.6, 1.4, P.mossPatch, 'moss');
  }

  // Bold projecting stone voussoir arch rings & bronze keystones on both front & rear faces
  for (const a of arches) {
    for (let deg = 0; deg <= 180; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const vx = Math.round(a.cx + Math.cos(rad) * (a.r + 1.5));
      const vy = Math.round(a.springY + Math.sin(rad) * (a.r + 1.5));
      const col = deg % 10 === 0 ? P.ashlarLight : P.ashlarDark;
      clampBox(g, vx - 1, vy - 1, AQ_Z0 - 2, vx + 1, vy + 1, AQ_Z0, col, 'stone');
      clampBox(g, vx - 1, vy - 1, AQ_Z1, vx + 1, vy + 1, AQ_Z1 + 2, col, 'stone');
    }
    clampBox(g, a.cx - 2, a.springY + a.r, AQ_Z0 - 3, a.cx + 2, a.springY + a.r + 4, AQ_Z0, P.bronzeMid, 'forged_metal');
    clampBox(g, a.cx - 2, a.springY + a.r, AQ_Z1, a.cx + 2, a.springY + a.r + 4, AQ_Z1 + 3, P.bronzeMid, 'forged_metal');
  }

  // Corbelled stone deck stringcourse cornice & dentils beneath the aqueduct trough
  clampBox(g, 20, 75, AQ_Z0 - 2, 163, 76, AQ_Z1 + 2, P.ashlarDark, 'stone');
  clampBox(g, 19, 77, AQ_Z0 - 3, 164, 79, AQ_Z1 + 3, P.ashlarLight, 'stone');
  for (let dx = 24; dx <= 160; dx += 8) {
    clampBox(g, dx - 1, 72, AQ_Z0 - 2, dx + 1, 74, AQ_Z0 - 1, P.ashlarTrim, 'stone');
    clampBox(g, dx - 1, 72, AQ_Z1 + 1, dx + 1, 74, AQ_Z1 + 2, P.ashlarTrim, 'stone');
  }

  // Recessed Open-Top Stone Channel (strictly dry, zero static water voxels!)
  clampBox(g, 18, 78, 47, 165, 79, 65, P.ashlarDark, 'stone');
  clampBox(g, 18, 80, 46, 165, 93, 50, P.ashlarBody, 'stone');
  clampBox(g, 18, 80, 62, 165, 93, 66, P.ashlarBody, 'stone');
  clampBox(g, 18, 94, 45, 165, 95, 51, P.ashlarLight, 'stone');
  clampBox(g, 18, 94, 61, 165, 95, 67, P.ashlarLight, 'stone');
  for (let cx = 30; cx <= 154; cx += 18) {
    clampBox(g, cx - 1, 82, 45, cx + 1, 95, 46, P.verdigrisPatina, 'forged_metal');
    clampBox(g, cx - 1, 82, 66, cx + 1, 95, 67, P.verdigrisPatina, 'forged_metal');
  }
  g.clearBox(
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.x0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.y0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.z0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.x1,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.y1 + 4,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.z1
  );

  // =========================================================================
  // 4. WEATHERED BRONZE CLOCKWORK SLUICE GEARWHEEL & PIER GATEHOUSE (x = 67..79)
  // =========================================================================
  clampBox(g, 69, 94, 45, 77, 112, 50, P.ashlarTrim, 'stone');
  clampBox(g, 69, 94, 62, 77, 112, 67, P.ashlarTrim, 'stone');
  clampBox(g, 68, 112, 44, 78, 115, 68, P.bronzeDark, 'forged_metal');
  clampBox(g, 70, 116, 46, 76, 117, 66, P.verdigrisPatina, 'forged_metal');
  clampBox(g, 72, 95, 55, 74, 114, 57, P.ironDark, 'forged_metal');
  clampBox(g, 71, 95, 51, 75, 97, 61, P.bronzeMid, 'forged_metal');

  // Large Weathered-Bronze Sluice Gearwheel mounted on South Pier Face
  const gx = 73;
  const gy = 84;
  const gz = 69;
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 7.2 && d <= 9.6) {
        clampBox(
          g,
          gx + dx,
          gy + dy,
          gz - 1,
          gx + dx,
          gy + dy,
          gz + 1,
          d >= 8.5 ? P.verdigrisPatina : P.bronzeMid,
          'forged_metal'
        );
      } else if (d <= 2.6) {
        clampBox(g, gx + dx, gy + dy, gz - 2, gx + dx, gy + dy, gz + 2, P.bronzeBright, 'forged_metal');
      }
    }
  }
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const tx = Math.round(gx + Math.cos(ang) * 10.6);
    const ty = Math.round(gy + Math.sin(ang) * 10.6);
    clampBox(g, tx - 1, ty - 1, gz - 1, tx + 1, ty + 1, gz + 1, P.bronzeBright, 'forged_metal');
  }
  clampBox(g, gx - 8, gy - 1, gz, gx + 8, gy + 1, gz, P.bronzeDark, 'forged_metal');
  clampBox(g, gx - 1, gy - 8, gz, gx + 1, gy + 8, gz, P.bronzeDark, 'forged_metal');

  // Secondary Meshing Pinion Cog above main gearwheel
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.8) {
        clampBox(g, gx + dx, 97 + dy, gz - 1, gx + dx, 97 + dy, gz + 1, d <= 1.5 ? P.ironDark : P.bronzeBright, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 5. DESERT SCRUB, CLIFF VINES, TALUS BOULDERS & FALLEN MASONRY RUBBLE
  // =========================================================================
  const scrubSpots = [
    [22, 26, 1.05], [20, 84, 0.95], [44, 22, 0.85], [42, 86, 0.9],
    [160, 28, 1.05], [162, 82, 0.95], [138, 26, 0.85], [140, 84, 0.85],
    [32, 42, 0.8], [150, 72, 0.8],
  ];
  for (const [sx, sz, sc] of scrubSpots) {
    const ty = topMap[sz * DIM_X + sx];
    if (ty > 16) {
      addDesertScrub(g, sx, ty, sz, P, sc);
    }
  }

  // Hanging cliff vines cascading down the ruststone walls and aqueduct spandrels
  const vinePaths = [
    [[42, 92, 67], [43, 74, 68], [41, 56, 68], [43, 42, 68]],
    [[140, 92, 67], [139, 76, 68], [141, 60, 68]],
    [[92, 77, 67], [93, 66, 67], [91, 58, 67]],
    [[111, 76, 45], [112, 62, 44], [110, 48, 44]],
    [[86, 77, 45], [85, 65, 44], [87, 56, 44]],
    [[36, 94, 24], [40, 78, 23], [44, 62, 23]],
    [[146, 94, 84], [142, 76, 85], [139, 60, 85]],
  ];
  for (let i = 0; i < vinePaths.length; i += 1) {
    strand(g, vinePaths[i], i % 2 === 0 ? P.vineDark : P.vineLight, 1.0, 'foliage');
  }

  // Talus boulders & eroded scree flanking the dry riverbed base
  const boulders = [
    [60, 4, 16, 6.2, 4.4, 5.2], [58, 4, 78, 5.5, 4.0, 6.0], [64, 4, 92, 4.2, 3.2, 4.0],
    [122, 4, 18, 6.0, 4.6, 5.4], [126, 4, 74, 5.8, 4.2, 5.0], [119, 4, 94, 4.8, 3.6, 4.4],
    [62, 4, 38, 4.5, 3.0, 4.2], [122, 4, 40, 4.4, 3.2, 3.8],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    addBoulder(g, bx, by, bz, rx, ry, rz, (x, y, z) => rustStrataHex(x, y, z, y > by + ry * 0.6), 'sandstone');
  }

  // Fallen ancient masonry blocks, broken voussoir arch stones & bronze cog relic
  clampBox(g, 68, 4, 20, 76, 9, 27, P.ashlarBody, 'stone');
  clampBox(g, 69, 10, 21, 75, 11, 26, P.ashlarLight, 'stone');
  clampBox(g, 104, 4, 80, 114, 8, 87, P.ashlarDark, 'stone');
  clampBox(g, 106, 9, 81, 112, 10, 86, P.ashlarTrim, 'stone');
  clampBox(g, 82, 4, 90, 90, 7, 96, P.ashlarBody, 'stone');
  clampBox(g, 84, 4, 26, 90, 6, 31, P.ashlarTrim, 'stone');
  clampBox(g, 97, 4, 28, 104, 6, 35, P.verdigrisPatina, 'forged_metal');
  clampBox(g, 99, 7, 30, 102, 8, 33, P.bronzeMid, 'forged_metal');

  // Re-assert clear open dry aqueduct channel cavity
  g.clearBox(
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.x0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.y0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.z0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.x1,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.y1,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.z1
  );

  // Strictly dry channel: zero static water planes
  const waterFeatures = Object.freeze([]);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    kineticMetadata,
    kineticParts: Object.freeze([]),
    waterFeatures,
    groundOffsetY: 0,
  });
}

export default build;
