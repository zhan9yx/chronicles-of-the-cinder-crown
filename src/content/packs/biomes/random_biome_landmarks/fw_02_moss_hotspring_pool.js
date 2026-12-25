/**
 * @file src/content/packs/biomes/random_biome_landmarks/fw_02_moss_hotspring_pool.js
 * Skill 15 Mastercraft Flora, Wonders & Biomes module (FW-02 Seat 7):
 * `c8_lnd_moss_hotspring_pool` (苔石温泉池 / Moss-Rimmed Travertine Hot Pool).
 *
 * Forest-glade geothermal travertine hot spring architecture:
 * - Grounded multi-tiered scalloped travertine mineral terraces at y = 0 with calcified
 *   ochre spillover lips and a genuinely carved DRY recessed hot-spring pool basin with
 *   submerged smooth pebble seating benches (zero baked water voxels; driven at runtime
 *   by live `waterFeatures` mineral pool surface and spout cascade).
 * - Velvet moss-draped dark volcanic boulders framing the north and flank rims with
 *   mineral-stained geothermal steam fissures (zero baked smoke/steam voxels), a split
 *   bamboo-and-cedar water spout trough on lashed timber props, arching woodland ferns,
 *   and delicate wild woodland blooms tucked among the damp stones.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_lnd_moss_hotspring_pool';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // <= 0.05m flora_and_landforms standard
const DIM_X = 128; // 6.40m
const DIM_Y = 68; // 3.40m
const DIM_Z = 120; // 6.00m
const CX = 64;
const CZ = 60;

const FLOOR_VY = 7; // 0.35m recessed travertine pool floor
const WATER_VY = 16; // 0.80m live shader mineral hot-spring surface
const RIM_VY = 20; // 1.00m travertine coping rim

export const facadePlan = Object.freeze({
  a: 4,
  b: 124,
  c: 4,
  d: 116,
  grade: 0,
  plate: 56,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..123, z = 4..115, y = 0..59 -> center (64, 0, 60)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const POOL_CAVITY = Object.freeze({
  id: 'moss_travertine_hot_pool_basin',
  kind: 'geothermal_travertine_pool',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 36,
    y0: FLOOR_VY,
    z0: 34,
    x1: 92,
    y1: RIM_VY - 1,
    z1: 82,
  }),
  min: localPos(36, FLOOR_VY, 34),
  max: localPos(93, RIM_VY, 83),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(RIM_VY * VOXEL_SIZE),
    r3((58 - RIM_VY) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  hasSubmergedPebbleBenches: true,
  hasGeothermalSteamFissures: true,
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'hotspring_mineral_surface_ripple',
    kind: 'water_ripple_pulse',
    pivot: localPos(CX, WATER_VY, CZ),
    axis: Object.freeze([0, 1, 0]),
    maxAngleRad: 0.02,
    cycleSeconds: 3.6,
  }),
  Object.freeze({
    id: 'volcanic_fissure_steam_plume',
    kind: 'geothermal_steam_vent',
    pivot: localPos(36, 36, 24),
    axis: Object.freeze([0, 1, 0]),
    maxTravelMeters: 1.4,
    cycleSeconds: 4.5,
  }),
]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: 'Moss-Rimmed Travertine Hot Pool',
  nameZh: '苔石温泉池',
  nameEn: 'Moss-Rimmed Travertine Hot Pool',
  archetype: 'BiomeAndLandformBase',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'flora_and_landforms',
  hasStaticWaterVoxels: false,
  dimensionsMeters: Object.freeze({
    width: r3(120 * VOXEL_SIZE),
    height: r3(60 * VOXEL_SIZE),
    depth: r3(112 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  travertineDeep: 0x9c8c72,
  travertineMid: 0xbfae91,
  travertineCream: 0xd9cbb2,
  travertinePale: 0xebe2ce,
  mineralOchre: 0xb88446,
  mineralRust: 0x8c5c30,
  sulfurCrust: 0xd4c26a,
  pebbleWet: 0x5c6366,
  pebbleSmooth: 0x7d8280,
  volcanicDeep: 0x262b30,
  volcanicMid: 0x383f47,
  volcanicLight: 0x4c545e,
  mossDeep: 0x2b4d26,
  mossVelvet: 0x436e33,
  mossBright: 0x629144,
  fernDark: 0x34612b,
  fernBright: 0x578c3f,
  bambooGreen: 0x678c3f,
  bambooLight: 0x87ab58,
  cedarBark: 0x69472c,
  hempRope: 0xa6895a,
  bloomLavender: 0x9c82cc,
  bloomWhite: 0xf2e8ed,
  bloomGold: 0xebbc42,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'stone') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'stone') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * 1. Grounded multi-tiered scalloped travertine mineral terraces & dry recessed pool basin.
 */
function buildTravertineTerracesAndPool(g) {
  for (let x = 4; x <= 123; x++) {
    for (let z = 4; z <= 115; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const nx = dx / 58.0;
      const nz = dz / 54.0;
      const outerD = Math.hypot(nx, nz);
      const angle = Math.atan2(dz, dx);
      const scallop = Math.sin(angle * 7) * 0.05 + Math.cos(angle * 11 + 0.5) * 0.03;

      if (outerD > 1.0 + scallop) continue;

      // Inner irregular oval hot-spring pool distance (centered at CX = 64, CZ = 58)
      const pnx = (x - CX) / 36.0;
      const pnz = (z - (CZ - 2)) / 31.0;
      const poolD = Math.hypot(pnx, pnz) + Math.sin(angle * 5) * 0.04;

      const h = hash2(x >> 1, z >> 1);

      // Inside the carved recessed pool basin (ZERO baked water!)
      if (poolD < 0.92) {
        // Submerged smooth pebble seating bench along outer basin ring (outside central clear bounds)
        const inClearBox =
          x >= POOL_CAVITY.boundsVoxels.x0 &&
          x <= POOL_CAVITY.boundsVoxels.x1 &&
          z >= POOL_CAVITY.boundsVoxels.z0 &&
          z <= POOL_CAVITY.boundsVoxels.z1;

        const benchTop = !inClearBox && poolD >= 0.72 ? FLOOR_VY + 4 : FLOOR_VY - 1;
        for (let y = 0; y <= benchTop; y++) {
          let col = PAL.travertineDeep;
          if (y === benchTop) {
            col = h < 0.45 ? PAL.pebbleWet : h < 0.8 ? PAL.pebbleSmooth : PAL.travertineMid;
          }
          g.set(x, y, z, col, 'stone');
        }
        continue;
      }

      // Stepped multi-tiered travertine rim & calcified spillover aprons
      let topY;
      if (poolD < 1.12) {
        topY = RIM_VY; // Main travertine pool coping rim (y = 20)
      } else if (outerD < 0.76) {
        topY = 16; // Second scalloped mineral terrace
      } else if (outerD < 0.9) {
        topY = 11; // Third lower terrace
      } else {
        topY = 6; // Grounded outer forest-glade skirt
      }

      // South calcified mineral spillover spillway lip (z = 86..106, |dx| <= 7)
      const isSpillway = dz > 24 && Math.abs(dx) <= 7;
      if (isSpillway && poolD < 1.12) {
        topY = RIM_VY - 4;
      }

      for (let y = 0; y <= topY; y++) {
        let col;
        let mat = 'stone';
        if (isSpillway && y >= topY - 2) {
          col = (y + x) % 3 === 0 ? PAL.mineralOchre : PAL.travertinePale;
        } else if (y === topY) {
          if (poolD < 1.12) {
            col = h < 0.28 ? PAL.mineralOchre : h < 0.65 ? PAL.travertinePale : PAL.travertineCream;
          } else if (outerD > 0.78 && h > 0.42) {
            col = h > 0.75 ? PAL.mossBright : PAL.mossVelvet;
            mat = 'foliage';
          } else {
            col = h < 0.35 ? PAL.travertineMid : PAL.travertineCream;
          }
        } else {
          // Layered calcified travertine bands with ochre mineral streaks
          const band = (y >> 2) % 4;
          col = band === 0 ? PAL.mineralRust : band === 1 ? PAL.travertineMid : band === 2 ? PAL.travertineCream : PAL.travertineDeep;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
}

/**
 * 2. Velvet moss-draped dark volcanic boulders & mineral-stained geothermal steam fissures.
 */
function buildVolcanicBouldersAndFissures(g) {
  const boulders = [
    // Large scenic volcanic rock mass behind the north rim
    [34, 14, 24, 16, 26, 14, true], // NW boulder with steam fissure
    [52, 16, 18, 14, 34, 13, false],
    [74, 16, 18, 15, 42, 14, false], // Tallest NE mossy boulder peak (top y = 58)
    [94, 14, 26, 14, 28, 13, true], // NE flank boulder with mineral fissure
    [20, 11, 48, 11, 18, 12, false], // West moss rock
    [106, 11, 52, 11, 20, 12, false], // East moss rock
    [24, 9, 80, 9, 13, 9, false], // SW stepping boulder
    [102, 9, 84, 9, 14, 9, false], // SE stepping boulder
  ];

  for (const [bx, by, bz, rx, ry, rz, hasFissure] of boulders) {
    for (let ox = -rx; ox <= rx; ox++) {
      for (let oy = 0; oy <= ry; oy++) {
        for (let oz = -rz; oz <= rz; oz++) {
          const crag = Math.sin((bx + ox) * 0.24 + oy * 0.2) * 0.08;
          const e = (ox / rx) ** 2 + (oy / ry) ** 2 + (oz / rz) ** 2;
          if (e > 1.0 + crag) continue;

          // Carve narrow mineral-stained steam fissure vent in boulder crown
          if (hasFissure && Math.abs(ox) <= 2 && Math.abs(oz) <= 2 && oy >= ry - 7) continue;

          const h = hash2((bx + ox) >> 1, (bz + oz) >> 1);
          let col;
          let mat = 'stone';
          if (hasFissure && Math.abs(ox) <= 4 && Math.abs(oz) <= 4 && oy >= ry - 9) {
            col = h < 0.55 ? PAL.sulfurCrust : PAL.mineralOchre;
          } else if (oy >= ry * 0.62 && (e > 0.72 || oy >= ry - 3)) {
            // Thick velvet moss drapery over boulder tops and shoulders
            col = h < 0.3 ? PAL.mossDeep : h < 0.72 ? PAL.mossVelvet : PAL.mossBright;
            mat = 'foliage';
          } else {
            col = (oy >> 2) % 3 === 0 ? PAL.volcanicLight : h < 0.45 ? PAL.volcanicDeep : PAL.volcanicMid;
          }
          setSafe(g, bx + ox, by + oy, bz + oz, col, mat);
        }
      }
    }
  }
}

/**
 * 3. Split bamboo & cedar spout trough feeding the north pool rim.
 */
function buildBambooSpoutTrough(g) {
  // Twin crossed cedar A-frame prop posts lashed with hemp rope supporting the spout (z = 29..32)
  for (let s = 0; s <= 12; s++) {
    boxSafe(g, 58 + Math.round(s * 0.45), 18 + s, 29, 59 + Math.round(s * 0.45), 18 + s, 30, PAL.cedarBark, 'timber');
    boxSafe(g, 69 - Math.round(s * 0.45), 18 + s, 29, 70 - Math.round(s * 0.45), 18 + s, 30, PAL.cedarBark, 'timber');
  }
  // Hemp lashing knot at the A-frame cradle
  boxSafe(g, 62, 23, 28, 66, 25, 31, PAL.hempRope, 'fabric');

  // Sloped split green-bamboo water spout trough projecting from north boulders to z = 36
  for (let z = 18; z <= 36; z++) {
    const t = (z - 18) / 18;
    const sy = Math.round(29 - t * 4); // Gentle downward slope from y = 29 to y = 25
    const isNode = z % 6 === 0;
    const col = isNode ? PAL.hempRope : z % 2 === 0 ? PAL.bambooGreen : PAL.bambooLight;
    // Hollow U-shaped bamboo channel
    boxSafe(g, 62, sy, z, 66, sy, z, col, isNode ? 'fabric' : 'timber');
    boxSafe(g, 62, sy + 1, z, 62, sy + 2, z, PAL.bambooGreen, 'timber');
    boxSafe(g, 66, sy + 1, z, 66, sy + 2, z, PAL.bambooGreen, 'timber');
  }
}

/**
 * 4. Arching woodland ferns & delicate wild woodland blooms tucked among damp rocks.
 */
function buildFernsAndWoodlandBlooms(g) {
  const fernSites = [
    [22, 21, 38, 11],
    [104, 21, 38, 11],
    [16, 15, 64, 10],
    [110, 15, 68, 10],
    [42, 21, 24, 9],
    [86, 21, 24, 9],
    [34, 13, 94, 9],
    [92, 13, 96, 9],
  ];

  for (const [fx, fy, fz, len] of fernSites) {
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let s = 1; s <= len; s++) {
        const t = s / len;
        const px = Math.round(fx + ca * s);
        const pz = Math.round(fz + sa * s);
        const py = fy + Math.round(Math.sin(t * Math.PI * 0.78) * 6);
        const col = t > 0.65 ? PAL.fernBright : PAL.fernDark;
        setSafe(g, px, py, pz, col, 'foliage');
        if (s > 2 && s < len - 1 && s % 2 === 0) {
          setSafe(g, Math.round(px - sa), py, Math.round(pz + ca), PAL.fernBright, 'foliage');
          setSafe(g, Math.round(px + sa), py, Math.round(pz - ca), PAL.fernBright, 'foliage');
        }
      }
    }
  }

  // Delicate wild woodland blooms (lavender-periwinkle & white wood anemones) tucked along mossy crevices
  const bloomClusters = [
    [28, 21, 44, PAL.bloomLavender],
    [100, 21, 46, PAL.bloomWhite],
    [26, 17, 74, PAL.bloomWhite],
    [98, 17, 78, PAL.bloomLavender],
    [46, 21, 28, PAL.bloomWhite],
    [80, 21, 28, PAL.bloomLavender],
  ];
  for (const [bx, by, bz, petalCol] of bloomClusters) {
    for (const [ox, oz] of [[0, 0], [3, 2], [-3, 1], [1, -3]]) {
      setSafe(g, bx + ox, by, bz + oz, PAL.fernDark, 'foliage');
      setSafe(g, bx + ox, by + 1, bz + oz, PAL.fernBright, 'foliage');
      setSafe(g, bx + ox - 1, by + 2, bz + oz, petalCol, 'foliage');
      setSafe(g, bx + ox + 1, by + 2, bz + oz, petalCol, 'foliage');
      setSafe(g, bx + ox, by + 2, bz + oz - 1, petalCol, 'foliage');
      setSafe(g, bx + ox, by + 2, bz + oz + 1, petalCol, 'foliage');
      setSafe(g, bx + ox, by + 2, bz + oz, PAL.bloomGold, 'foliage');
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  // 1. Multi-tiered travertine mineral terraces & dry recessed pool basin
  buildTravertineTerracesAndPool(g);

  // 2. Velvet moss-draped dark volcanic boulders & steam fissures
  buildVolcanicBouldersAndFissures(g);

  // 3. Split bamboo & cedar spout trough feeding the north rim
  buildBambooSpoutTrough(g);

  // 4. Arching woodland ferns & delicate wild blooms
  buildFernsAndWoodlandBlooms(g);

  // 5. Strict zero-baked-water enforcement inside the recessed travertine pool cavity
  g.clearBox(
    POOL_CAVITY.boundsVoxels.x0,
    POOL_CAVITY.boundsVoxels.y0,
    POOL_CAVITY.boundsVoxels.z0,
    POOL_CAVITY.boundsVoxels.x1,
    POOL_CAVITY.boundsVoxels.y1,
    POOL_CAVITY.boundsVoxels.z1
  );

  // Live runtime procedural water surface + bamboo spout cascade (standard array vectors)
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: localPos(CX, WATER_VY, CZ - 2),
      size: Object.freeze([r3(64 * VOXEL_SIZE), r3(54 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI / 2), 0, 0]),
      tint: 0x4db8c4,
      amplitude: 0.014,
      phase: 0,
    }),
    Object.freeze({
      kind: 'cascade',
      position: localPos(64, 21, 37),
      size: Object.freeze([r3(4 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7fdbe3,
      amplitude: 0.018,
      phase: 0.7,
    }),
  ]);

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'moss_hotspring_dry_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 8600,
    spillRimY: 0.95,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 0.95, z: 0 }) })]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'hotspring_bamboo_spout_inlet',
    kind: 'geothermal_spout',
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 1.85,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ x: 0, y: 0.8, z: -0.9 }),
      Object.freeze({ x: 0.35, y: 0.8, z: -0.4 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.032,
    mistLayerHeightM: 2.1,
    sprayIntensity: 0.48,
    windDriftMps: 0.8,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'geothermal_sulfur_surge',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hotspring_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 1.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.8, z: 0.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 1.7 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hotspring_rest_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.95, z: 0.2 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 0.65, z: 0.2 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.95, z: 0.2 }), yaw: Math.PI / 2 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'hotspring_water', kind: 'water', socket: 'sock_hotspring_water', at: Object.freeze([0, 0.8, 0.6]) }),
    Object.freeze({ id: 'hotspring_rest_bench', kind: 'rest', socket: 'sock_hotspring_rest_bench', at: Object.freeze([-1.25, 0.65, 0.2]) }),
  ]),
});

export const buildFw02MossHotspringPool = build;
export default build;
