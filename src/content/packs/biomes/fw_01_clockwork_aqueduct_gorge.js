/**
 * @file src/content/packs/biomes/fw_01_clockwork_aqueduct_gorge.js
 * Skill 15 Mastercraft Biome Wonder module (FW-01 Seat 1):
 * `c1_biome_clockwork_ruststone_aqueduct_gorge` (考工赤铁砂岩古渡槽峡谷 / Relic Expedition Ruststone Gorge and Ancient Aqueduct).
 *
 * Stratified iron-rust red sandstone gorge and ancient clockwork aqueduct:
 * - Grounded at y = 0 on a carved dry-stone riverbed canyon floor strewn with fallen
 *   ancient sandstone voussoirs and verdigris bronze fragments (zero baked static water).
 * - Dramatic stratified iron-rust red sandstone cliffs and stepped buttresses with
 *   desert scrub tufts and hanging cliff vines.
 * - Multi-arch ashlar-and-bronze clockwork aqueduct bridge carrying a deep recessed
 *   open-top stone water channel (`spec.waterBasin`, `interiorMeta.waterCavities`, runtime
 *   `waterFeatures`), fitted with a weathered bronze sluice gearwheel and vertical screw
 *   gate mechanism (`kineticMetadata`, `kineticParts: []`).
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

// Footprint spans x = 4..179 (cx = 92), z = 4..107 (cz = 56), y = 0..117 (minY = 0)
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
    capacityL: 26000,
    bedY: r4(80 * VOXEL_SIZE),
    lipY: r4(94 * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'ruststone_gorge_dry_riverbed',
    closedShell: true,
    initialMass: 0,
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
  lore: '赤铁矿染红的层状砂岩深谷，两侧阶梯状赤岩崖壁耸立，上跨三孔古石与铜绿青铜考工渡槽桥，桥墩嵌风化青铜水闸齿轮与悬垂沙棘崖藤，槽内留深凿输水明渠，谷底散落崩塌拱石与干涸卵石河床。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'expedition_relic_frontiers',
  grade: 0,
  footprintW: r3(176 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(118 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: AQUEDUCT_CHANNEL_CAVITY,
  tags: Object.freeze(['biome_wonder', 'ruststone', 'gorge', 'aqueduct', 'clockwork', 'relic']),
});

const CANONICAL_MATERIAL_KEYS = new Set([
  'soil',
  'stone',
  'sand',
  'ashlar',
  'brass',
  'iron',
  'timber',
  'foliage',
]);

function assertCleanSemanticKeys(g) {
  const invalidIds = new Set();
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (!CANONICAL_MATERIAL_KEYS.has(g.materialKeys[i])) {
      invalidIds.add(i + 1);
    }
  }
  if (invalidIds.size === 0) return;
  const { cells } = g;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
    const matId = (cells[i] >>> 24) & 0xff;
    if (invalidIds.has(matId)) {
      throw new Error(`${ITEM_ID}: unexpected non-canonical material key "${g.materialKeys[matId - 1]}" at cell ${i}`);
    }
  }
  const remap = new Uint8Array(g.materialKeys.length + 1);
  const nextKeys = [];
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (invalidIds.has(i + 1)) continue;
    nextKeys.push(g.materialKeys[i]);
    remap[i + 1] = nextKeys.length;
  }
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    cells[i] = (((remap[oldId] || 1) << 24) | (v & 0x00ffffff)) >>> 0;
  }
  g.materialKeys = nextKeys;
  g._matIndexByKey = new Map(nextKeys.map((k, idx) => [k, idx + 1]));
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Stratified iron-rust sandstone color and canonical PBR material by elevation band
function rustStrataSpec(y, P) {
  const band = Math.floor(y / 6) % 7;
  if (band === 0) return [P.rustDeep, 'stone'];
  if (band === 1) return [P.rustMid, 'stone'];
  if (band === 2) return [P.ochreBand, 'sand'];
  if (band === 3) return [P.rustTerracotta, 'stone'];
  if (band === 4) return [P.ironstoneVein, 'stone'];
  if (band === 5) return [P.rustMid, 'stone'];
  return [P.sandstonePale, 'sand'];
}

function addDesertScrub(g, cx, baseY, cz, P) {
  clampBox(g, cx - 1, baseY, cz - 1, cx + 1, baseY + 2, cz + 1, P.juniperBark, 'timber');
  g.ellipsoid(cx, baseY + 4, cz, 4.2, 2.2, 3.4, P.scrubOlive, 'foliage');
  g.ellipsoid(cx - 1, baseY + 5.5, cz + 0.5, 3.0, 1.6, 2.5, P.scrubSage, 'foliage');
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    bedrockDark: coarsePaint('ashlar', 0x563226, 6),
    riverCobble: coarsePaint('ashlar', 0x7c6352, 6),
    riverSilt: 0x997355,
    rustDeep: coarsePaint('ashlar', 0x783222, 6),
    rustMid: coarsePaint('ashlar', 0x9c452b, 6),
    rustTerracotta: coarsePaint('ashlar', 0xb85936, 6),
    ochreBand: 0xc97b44,
    sandstonePale: 0xd69e6a,
    ironstoneVein: 0x4f2c24,
    ashlarDark: coarsePaint('ashlar', 0x857562, 6),
    ashlarBody: coarsePaint('ashlar', 0xb39f84, 6),
    ashlarTrim: 0xcfbfa6,
    ashlarLight: 0xdfd3be,
    bronzeDark: 0x5c4629,
    bronzeMid: 0x997338,
    bronzeBright: 0xc9a04c,
    verdigrisBronze: 0x4c8273,
    ironDark: 0x33373d,
    juniperBark: 0x5c4430,
    scrubOlive: 0x5d6e3e,
    scrubSage: 0x7e8f58,
    vineDark: 0x3f5e35,
    vineLight: 0x5d7d47,
  };

  // =========================================================================
  // 1. GROUNDED CANYON BEDROCK & CARVED DRY RIVERBED FLOOR (y = 0..8)
  // =========================================================================
  // Organic tapered bedrock foundation at y = 0..2 so LOD0 and LOD1 ground cleanly at y = 0
  for (let z = 4; z <= 107; z += 4) {
    const zEnd = Math.min(107, z + 3);
    const zEdgeT = Math.abs(z - CZ) / 52;
    const baseInset = Math.round(zEdgeT * zEdgeT * 10 + Math.sin(z * 0.14) * 2);
    clampBox(g, 4 + baseInset, 0, z, 179 - baseInset, 2, zEnd, P.bedrockDark, 'soil');
  }
  // Dry carved riverbed canyon floor (x = 56..128, y = 3, zero baked water planes!)
  clampBox(g, 56, 3, 6, 128, 3, 105, P.riverCobble, 'stone');
  // Subtle dry silt bars & cobble ribs across the canyon riverbed
  for (let z = 10; z <= 100; z += 14) {
    const shift = Math.round(Math.sin(z * 0.08) * 6);
    clampBox(g, 74 + shift, 4, z, 110 + shift, 4, z + 3, P.riverSilt, 'sand');
  }
  // Stepped dry river-bank erosion ledges flanking the channel with organic outer skirts
  for (let z = 4; z <= 107; z += 4) {
    const zEnd = Math.min(107, z + 3);
    const meander = Math.round(Math.sin(z * 0.06) * 5);
    const zEdgeT = Math.abs(z - CZ) / 52;
    const skirtW = Math.round(zEdgeT * zEdgeT * 11 + Math.cos(z * 0.19) * 3);
    clampBox(g, 5 + skirtW, 3, z, 60 + meander, 7, zEnd, P.rustDeep, 'stone');
    clampBox(g, 124 + meander, 3, z, 178 - skirtW, 7, zEnd, P.rustDeep, 'stone');
    // Low talus grounding skirts fanning down to y = 0 along outer canyon flanks
    clampBox(g, Math.max(4, 4 + skirtW - 3), 0, z, 16 + skirtW, 4, zEnd, P.ironstoneVein, 'stone');
    clampBox(g, 167 - skirtW, 0, z, Math.min(179, 179 - skirtW + 3), 4, zEnd, P.ironstoneVein, 'stone');
  }

  // =========================================================================
  // 2. STRATIFIED IRON-RUST RED SANDSTONE GORGE & STEPPED CLIFF BUTTRESSES
  // =========================================================================
  // Build West and East stratified stepped canyon cliffs with beveled outer faces
  // and articulated buttress relief (no flat rectangular box side wall on +X/-X!)
  for (const isWest of [true, false]) {
    for (let y = 8; y <= 112; y += 6) {
      const yTop = Math.min(113, y + 5);
      // Stepped recession as elevation rises, with natural buttress projections along Z
      const stepBack = Math.floor((y - 8) / 14) * 3;
      const outerTaper = Math.floor((y - 8) / 16) * 3;
      for (let z = 4; z <= 107; z += 6) {
        const zEnd = Math.min(107, z + 5);
        const zNorm = (z + 2.5 - CZ) / 52;
        const cornerBevel = Math.round(zNorm * zNorm * 14);
        const buttress = Math.round(
          Math.sin(z * 0.09 + (isWest ? 0 : 1.7)) * 6 +
          Math.cos(z * 0.17 + y * 0.04) * 3
        );
        const outerRelief = Math.round(
          Math.sin(z * 0.13 + y * 0.06 + (isWest ? 0.5 : 2.3)) * 3.5 +
          Math.cos(z * 0.23 - y * 0.05) * 2.5
        );
        const strataWarp = Math.round(Math.sin(z * 0.08 + (isWest ? 0 : 1.9)) * 4);
        const [strataCol, strataMat] = rustStrataSpec(y + strataWarp, P);

        // Keep the aqueduct anchorage zone (z = 42..70) strongly projecting up to y = 96
        const nearAqueduct = z >= 40 && z <= 70 && y <= 96;
        const reach = nearAqueduct ? 48 - Math.floor(stepBack * 0.35) : 50 - stepBack + buttress;
        const outerInset = Math.max(0, Math.min(18, (nearAqueduct ? Math.min(outerTaper, 8) : outerTaper + cornerBevel) + outerRelief));

        // Slightly taper cliff tops on the outer wings to break up the flat horizontal silhouette
        const wingHeightCap = nearAqueduct ? 113 : 100 + Math.round(Math.cos(zNorm * 1.4) * 14 + Math.sin(z * 0.18 + (isWest ? 0 : 1.2)) * 6);
        if (y > wingHeightCap) continue;
        const localYTop = Math.min(yTop, wingHeightCap);

        if (isWest) {
          const xOuter = Math.max(4, 5 + outerInset);
          const xInner = Math.max(xOuter + 8, Math.min(58, reach));
          clampBox(g, xOuter, y, z, xInner, localYTop, zEnd, strataCol, strataMat);
          // Outer terraced rock ribs breaking up the -X face
          if (y <= 76 && (z % 18 === 4 || Math.sin(z * 0.21 + y * 0.11) > 0.45)) {
            clampBox(g, Math.max(4, xOuter - 3), y, z + 1, xOuter + 1, Math.min(localYTop, y + 3), Math.max(z + 1, zEnd - 1), P.rustDeep, 'stone');
          }
        } else {
          const xOuter = Math.min(179, 178 - outerInset);
          const xInner = Math.min(xOuter - 8, Math.max(126, 183 - reach));
          clampBox(g, xInner, y, z, xOuter, localYTop, zEnd, strataCol, strataMat);
          // Outer terraced rock ribs breaking up the +X face
          if (y <= 76 && (z % 18 === 4 || Math.sin(z * 0.21 + y * 0.11 + 1.1) > 0.45)) {
            clampBox(g, xOuter - 1, y, z + 1, Math.min(179, xOuter + 3), Math.min(localYTop, y + 3), Math.max(z + 1, zEnd - 1), P.rustDeep, 'stone');
          }
        }
      }
    }
    // Irregular terraced caprock mesas & talus boulders on the outer canyon rims
    if (isWest) {
      clampBox(g, 16, 108, 18, 34, 115, 38, P.ochreBand, 'sand');
      clampBox(g, 19, 116, 22, 31, 117, 34, P.sandstonePale, 'sand');
      clampBox(g, 15, 104, 72, 32, 112, 92, P.sandstonePale, 'sand');
      // Grounding boulders along -X flank
      clampBox(g, 4, 0, 26, 12, 12, 42, P.rustDeep, 'stone');
      clampBox(g, 5, 13, 29, 11, 16, 39, P.ochreBand, 'sand');
      clampBox(g, 4, 0, 66, 13, 14, 84, P.rustMid, 'stone');
    } else {
      clampBox(g, 148, 108, 18, 166, 115, 38, P.ochreBand, 'sand');
      clampBox(g, 151, 116, 22, 163, 117, 34, P.sandstonePale, 'sand');
      clampBox(g, 150, 104, 72, 167, 112, 92, P.sandstonePale, 'sand');
      // Grounding boulders along +X flank
      clampBox(g, 170, 0, 24, 179, 14, 42, P.rustDeep, 'stone');
      clampBox(g, 171, 15, 28, 177, 18, 38, P.ochreBand, 'sand');
      clampBox(g, 169, 0, 68, 179, 16, 86, P.rustMid, 'stone');
      clampBox(g, 171, 17, 72, 177, 21, 82, P.rustTerracotta, 'stone');
    }
  }

  // =========================================================================
  // 3. ANCIENT MULTI-ARCH STONE-AND-BRONZE CLOCKWORK AQUEDUCT BRIDGE
  // =========================================================================
  const AQ_Z0 = 46;
  const AQ_Z1 = 66;

  // Solid bridge masonry spandrel deck & piers (x = 22..161, y = 4..79) with 3 semicircular arches carved out!
  const arches = [
    { cx: 56, springY: 48, r: 12 },
    { cx: 92, springY: 50, r: 15 },
    { cx: 128, springY: 48, r: 12 },
  ];

  // Build piers and spandrels column-by-column along X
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
      clampBox(g, x, yStart, AQ_Z0, x, 78, AQ_Z1, P.ashlarBody, 'ashlar');
    }
  }

  // Stepped cutwater pier plinths & buttress ribs on the two central canyon piers (x = 68..78 and x = 106..116)
  for (const pcx of [73, 111]) {
    // Broad grounded stepped pier footing
    clampBox(g, pcx - 7, 3, AQ_Z0 - 5, pcx + 7, 14, AQ_Z1 + 5, P.ashlarDark, 'ashlar');
    clampBox(g, pcx - 6, 15, AQ_Z0 - 4, pcx + 6, 30, AQ_Z1 + 4, P.ashlarBody, 'ashlar');
    clampBox(g, pcx - 5, 31, AQ_Z0 - 3, pcx + 5, 50, AQ_Z1 + 3, P.ashlarBody, 'ashlar');
    // Molded pier collar bands & bronze tie-straps
    for (const cy of [15, 31, 48, 64]) {
      clampBox(g, pcx - 7, cy, AQ_Z0 - 4, pcx + 7, cy + 1, AQ_Z1 + 4, P.ashlarLight, 'ashlar');
    }
    clampBox(g, pcx - 6, 39, AQ_Z0 - 4, pcx + 6, 40, AQ_Z1 + 4, P.verdigrisBronze, 'brass');
  }

  // Bold projecting stone voussoir arch rings & bronze keystones on both front & rear faces
  for (const a of arches) {
    for (let deg = 0; deg <= 180; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const vx = Math.round(a.cx + Math.cos(rad) * (a.r + 1.5));
      const vy = Math.round(a.springY + Math.sin(rad) * (a.r + 1.5));
      const col = deg % 10 === 0 ? P.ashlarLight : P.ashlarDark;
      clampBox(g, vx - 1, vy - 1, AQ_Z0 - 2, vx + 1, vy + 1, AQ_Z0, col, 'ashlar');
      clampBox(g, vx - 1, vy - 1, AQ_Z1, vx + 1, vy + 1, AQ_Z1 + 2, col, 'ashlar');
    }
    // Projecting bronze-capped keystone at arch crown
    clampBox(g, a.cx - 2, a.springY + a.r, AQ_Z0 - 3, a.cx + 2, a.springY + a.r + 4, AQ_Z0, P.bronzeMid, 'brass');
    clampBox(g, a.cx - 2, a.springY + a.r, AQ_Z1, a.cx + 2, a.springY + a.r + 4, AQ_Z1 + 3, P.bronzeMid, 'brass');
  }

  // Corbelled stone deck stringcourse cornice & dentils beneath the aqueduct trough (y = 75..79)
  clampBox(g, 20, 75, AQ_Z0 - 2, 163, 76, AQ_Z1 + 2, P.ashlarDark, 'ashlar');
  clampBox(g, 19, 77, AQ_Z0 - 3, 164, 79, AQ_Z1 + 3, P.ashlarLight, 'ashlar');
  for (let dx = 24; dx <= 160; dx += 8) {
    clampBox(g, dx - 1, 72, AQ_Z0 - 2, dx + 1, 74, AQ_Z0 - 1, P.ashlarTrim, 'ashlar');
    clampBox(g, dx - 1, 72, AQ_Z1 + 1, dx + 1, 74, AQ_Z1 + 2, P.ashlarTrim, 'ashlar');
  }

  // Recessed Open-Top Stone Water Channel (Specus / 渡槽明渠, y = 79..94, ZERO baked water voxels!)
  // Solid channel bed at y = 78..79
  clampBox(g, 18, 78, 47, 165, 79, 65, P.ashlarDark, 'ashlar');
  // North and South aqueduct channel parapet walls (z = 46..50 and z = 62..66, y = 80..94)
  clampBox(g, 18, 80, 46, 165, 93, 50, P.ashlarBody, 'ashlar');
  clampBox(g, 18, 80, 62, 165, 93, 66, P.ashlarBody, 'ashlar');
  // Bevelled limestone coping caps & periodic bronze channel brace clamps
  clampBox(g, 18, 94, 45, 165, 95, 51, P.ashlarLight, 'ashlar');
  clampBox(g, 18, 94, 61, 165, 95, 67, P.ashlarLight, 'ashlar');
  for (let cx = 30; cx <= 154; cx += 18) {
    clampBox(g, cx - 1, 82, 45, cx + 1, 95, 46, P.verdigrisBronze, 'brass');
    clampBox(g, cx - 1, 82, 66, cx + 1, 95, 67, P.verdigrisBronze, 'brass');
  }
  // Ensure the entire aqueduct channel trough interior is 100% open air (dry stone cavity!)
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
  // Stone-and-bronze sluice gate bridge gantry spanning over the West-Central pier (x = 73, y = 94..115)
  clampBox(g, 69, 94, 45, 77, 112, 50, P.ashlarTrim, 'ashlar');
  clampBox(g, 69, 94, 62, 77, 112, 67, P.ashlarTrim, 'ashlar');
  clampBox(g, 68, 112, 44, 78, 115, 68, P.bronzeDark, 'brass');
  clampBox(g, 70, 116, 46, 76, 117, 66, P.verdigrisBronze, 'brass');
  // Vertical forged-iron sluice screw-rod & bronze control beam above the water channel (not blocking bed!)
  clampBox(g, 72, 95, 55, 74, 114, 57, P.ironDark, 'iron');
  clampBox(g, 71, 95, 51, 75, 97, 61, P.bronzeMid, 'brass');

  // Large Weathered-Bronze Sluice Gearwheel mounted on South Pier Face (center x = 73, y = 84, z = 68..70)
  const gx = 73;
  const gy = 84;
  const gz = 69;
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 7.2 && d <= 9.6) {
        clampBox(g, gx + dx, gy + dy, gz - 1, gx + dx, gy + dy, gz + 1, d >= 8.5 ? P.verdigrisBronze : P.bronzeMid, 'brass');
      } else if (d <= 2.6) {
        clampBox(g, gx + dx, gy + dy, gz - 2, gx + dx, gy + dy, gz + 2, P.bronzeBright, 'brass');
      }
    }
  }
  // 12 bold bronze gearwheel teeth around the rim
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const tx = Math.round(gx + Math.cos(ang) * 10.6);
    const ty = Math.round(gy + Math.sin(ang) * 10.6);
    clampBox(g, tx - 1, ty - 1, gz - 1, tx + 1, ty + 1, gz + 1, P.bronzeBright, 'brass');
  }
  // Four cross-spokes linking hub to rim
  clampBox(g, gx - 8, gy - 1, gz, gx + 8, gy + 1, gz, P.bronzeDark, 'brass');
  clampBox(g, gx - 1, gy - 8, gz, gx + 1, gy + 8, gz, P.bronzeDark, 'brass');

  // Secondary Meshing Pinion Cog above the main gearwheel (center x = 73, y = 97, z = 69)
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.8) {
        clampBox(g, gx + dx, 97 + dy, gz - 1, gx + dx, 97 + dy, gz + 1, d <= 1.5 ? P.ironDark : P.bronzeBright, d <= 1.5 ? 'iron' : 'brass');
      }
    }
  }

  // =========================================================================
  // 5. HANGING DESERT SCRUB, CLIFF VINES & FALLEN MASONRY BLOCKS
  // =========================================================================
  // Desert scrub tufts perched on stepped sandstone cliff ledges
  addDesertScrub(g, 20, 114, 24, P);
  addDesertScrub(g, 34, 86, 84, P);
  addDesertScrub(g, 166, 114, 26, P);
  addDesertScrub(g, 148, 86, 20, P);
  addDesertScrub(g, 152, 80, 88, P);

  // Hanging cliff vines cascading down the ruststone walls and aqueduct spandrels
  const vinePaths = [
    [[42, 92, 67], [43, 74, 68], [41, 56, 68], [43, 42, 68]],
    [[140, 92, 67], [139, 76, 68], [141, 60, 68]],
    [[92, 77, 67], [93, 66, 67], [91, 58, 67]],
    [[111, 76, 45], [112, 62, 44], [110, 48, 44]],
    [[36, 98, 22], [40, 80, 22], [44, 64, 23]],
    [[146, 96, 86], [142, 78, 86], [139, 62, 85]],
  ];
  for (let i = 0; i < vinePaths.length; i += 1) {
    strand(g, vinePaths[i], i % 2 === 0 ? P.vineDark : P.vineLight, 1.1, 'foliage');
  }

  // Fallen ancient masonry blocks & notched bronze cog relic scattered on the dry canyon riverbed
  clampBox(g, 66, 4, 20, 74, 9, 27, P.ashlarBody, 'ashlar');
  clampBox(g, 67, 10, 21, 73, 11, 26, P.ashlarLight, 'ashlar');
  clampBox(g, 106, 4, 80, 116, 8, 87, P.ashlarDark, 'ashlar');
  clampBox(g, 108, 9, 81, 114, 10, 86, P.ashlarTrim, 'ashlar');
  clampBox(g, 82, 4, 90, 90, 7, 96, P.ashlarBody, 'ashlar');
  // Fallen weathered bronze cog wheel lying flat in the dry riverbed
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dz);
      if ((d >= 2.1 && d <= 3.8) || d <= 1.2) {
        clampBox(g, 101 + dx, 4, 31 + dz, 101 + dx, 5, 31 + dz, d >= 3.0 ? P.verdigrisBronze : P.bronzeMid, 'brass');
      }
    }
  }
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const tx = Math.round(101 + Math.cos(ang) * 4.2);
    const tz = Math.round(31 + Math.sin(ang) * 4.2);
    clampBox(g, tx, 4, tz, tx, 5, tz, P.bronzeBright, 'brass');
  }

  // Re-assert clear open aqueduct water channel cavity & dry riverbed air gap
  g.clearBox(
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.x0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.y0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.z0,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.x1,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.y1,
    AQUEDUCT_CHANNEL_CAVITY.boundsVoxels.z1
  );

  // Runtime shader waterFeatures using strictly standard array vectors (position/size/rotation)
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: localPos(92, 90.5, 56),
      size: Object.freeze([r3(144 * VOXEL_SIZE), r3(11 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x3f8fa6,
      amplitude: 0.025,
      phase: 0,
    }),
  ]);

  assertCleanSemanticKeys(g);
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
