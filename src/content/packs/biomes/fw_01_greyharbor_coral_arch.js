/**
 * @file src/content/packs/biomes/fw_01_greyharbor_coral_arch.js
 * Skill 15 Mastercraft Flora, Wonders & Biomes module (FW-01 Seat 2):
 * `c1_biome_greyharbor_tidal_coral_arch` (灰港潮汐珊瑚石灰岩海拱 /
 * Greyharbor Tidal Coral Limestone Sea Arch).
 *
 * Coastal karst sea arch landmark architecture:
 * - Grounded stratified karst limestone reef apron at y = 0 rising into twin wave-eroded
 *   undercut limestone piers linked by a monumental natural coastal sea arch.
 * - Two terraced intertidal dry-rock tidepool hollows carved into the west and east reef
 *   shelves (zero baked static water voxels; driven at runtime by `waterFeatures`).
 * - Vibrant branching staghorn and domed brain coral colonies in coral-pink, ochre, and
 *   teal clinging to the barnacle-crusted tidal bands, draped olive kelp fronds, sunny
 *   arch-crown sea-thrift tufts with pink blossoms, and bleached driftwood wedged in a fissure.
 */

import { finish, grid } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_biome_greyharbor_tidal_coral_arch';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // <= 0.05m flora_and_landforms standard
const DIM_X = 148; // 7.40m
const DIM_Y = 112; // 5.60m
const DIM_Z = 108; // 5.40m
const CX = 74;
const CZ = 54;

const POOL_FLOOR_VY = 7; // 0.35m carved tidepool floor
const POOL_WATER_VY = 11; // 0.55m live shader tidepool surface
const POOL_RIM_VY = 13; // 0.65m tidepool rock rim lip

export const facadePlan = Object.freeze({
  a: 6,
  b: 142,
  c: 8,
  d: 100,
  grade: 0,
  plate: 96,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..143, z = 6..101, y = 0..105 -> center (74, 0, 54)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const WEST_TIDEPOOL_CAVITY = Object.freeze({
  id: 'greyharbor_west_tidepool_hollow',
  kind: 'intertidal_rock_tidepool',
  bedY: r4(POOL_FLOOR_VY * VOXEL_SIZE),
  lipY: r4(POOL_RIM_VY * VOXEL_SIZE),
  surfaceY: r4(POOL_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 16,
    y0: POOL_FLOOR_VY,
    z0: 68,
    x1: 40,
    y1: POOL_RIM_VY - 1,
    z1: 88,
  }),
  min: localPos(16, POOL_FLOOR_VY, 68),
  max: localPos(41, POOL_RIM_VY, 89),
});

const EAST_TIDEPOOL_CAVITY = Object.freeze({
  id: 'greyharbor_east_tidepool_hollow',
  kind: 'intertidal_rock_tidepool',
  bedY: r4(POOL_FLOOR_VY * VOXEL_SIZE),
  lipY: r4(POOL_RIM_VY * VOXEL_SIZE),
  surfaceY: r4(POOL_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 108,
    y0: POOL_FLOOR_VY,
    z0: 18,
    x1: 132,
    y1: POOL_RIM_VY - 1,
    z1: 38,
  }),
  min: localPos(108, POOL_FLOOR_VY, 18),
  max: localPos(133, POOL_RIM_VY, 39),
});

const WATER_CAVITIES = Object.freeze([WEST_TIDEPOOL_CAVITY, EAST_TIDEPOOL_CAVITY]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'greyharbor_west_tidepool_hollow',
    closedShell: true,
    initialMass: 0,
    capacityL: 3200,
    bedY: r4(POOL_FLOOR_VY * VOXEL_SIZE),
    lipY: r4(POOL_RIM_VY * VOXEL_SIZE),
  }),
  Object.freeze({
    id: 'greyharbor_east_tidepool_hollow',
    closedShell: true,
    initialMass: 0,
    capacityL: 3200,
    bedY: r4(POOL_FLOOR_VY * VOXEL_SIZE),
    lipY: r4(POOL_RIM_VY * VOXEL_SIZE),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'coral_arch_tidal_channel',
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 1.75,
    causticDepthAbsorption: 0.48,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: localPos(28, POOL_WATER_VY, 78), radiusM: 0.6 }),
      Object.freeze({ position: localPos(120, POOL_WATER_VY, 28), radiusM: 0.6 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.014,
    mistLayerHeightM: 0.9,
    sprayIntensity: 0.32,
    windDriftMps: 2.2,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'king_tide_sea_spray_veil',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_tidepool',
    role: 'tidepool_survey',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localPos(28, POOL_RIM_VY, 62)[0], y: r4(POOL_RIM_VY * VOXEL_SIZE), z: localPos(28, POOL_RIM_VY, 62)[2] }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localPos(28, POOL_WATER_VY, 74)[0], y: r4(POOL_WATER_VY * VOXEL_SIZE), z: localPos(28, POOL_WATER_VY, 74)[2] }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localPos(28, POOL_RIM_VY, 58)[0], y: r4(POOL_RIM_VY * VOXEL_SIZE), z: localPos(28, POOL_RIM_VY, 58)[2] }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_east_tidepool',
    role: 'tidepool_survey',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localPos(120, POOL_RIM_VY, 44)[0], y: r4(POOL_RIM_VY * VOXEL_SIZE), z: localPos(120, POOL_RIM_VY, 44)[2] }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localPos(120, POOL_WATER_VY, 32)[0], y: r4(POOL_WATER_VY * VOXEL_SIZE), z: localPos(120, POOL_WATER_VY, 32)[2] }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localPos(120, POOL_RIM_VY, 48)[0], y: r4(POOL_RIM_VY * VOXEL_SIZE), z: localPos(120, POOL_RIM_VY, 48)[2] }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_arch_driftwood',
    role: 'resource_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localPos(100, 14, 52)[0], y: r4(14 * VOXEL_SIZE), z: localPos(100, 14, 52)[2] }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localPos(108, 14, 52)[0], y: r4(14 * VOXEL_SIZE), z: localPos(108, 14, 52)[2] }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localPos(96, 14, 52)[0], y: r4(14 * VOXEL_SIZE), z: localPos(96, 14, 52)[2] }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water_west_tidepool',
      kind: 'water',
      socket: 'sock_west_tidepool',
      at: localPos(28, POOL_WATER_VY, 78),
    }),
    Object.freeze({
      id: 'water_east_tidepool',
      kind: 'water',
      socket: 'sock_east_tidepool',
      at: localPos(120, POOL_WATER_VY, 28),
    }),
    Object.freeze({
      id: 'resource_wedged_driftwood',
      kind: 'resource',
      socket: 'sock_arch_driftwood',
      at: localPos(108, 14, 52),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(64 * VOXEL_SIZE),
    r3((104 - 64) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
  hasTidalPassage: true,
  hasCarvedTidepools: true,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '灰港潮汐珊瑚石灰岩海拱',
  nameZh: '灰港潮汐珊瑚石灰岩海拱',
  nameEn: 'Greyharbor Tidal Coral Limestone Sea Arch',
  archetype: 'BiomeAndLandformBase',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'flora_and_landforms',
  dimensionsMeters: Object.freeze({
    width: r3(140 * VOXEL_SIZE),
    height: r3(106 * VOXEL_SIZE),
    depth: r3(96 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  rockWetDark: 0x3b4349,
  rockWetMid: 0x525b61,
  karstShadow: 0x767873,
  karstMid: 0x99978b,
  karstWarm: 0xb8b09c,
  karstCream: 0xd4cbb4,
  karstSunlit: 0xe3dcc8,
  barnaclePale: 0xc9c6ba,
  barnacleDark: 0x9c9a90,
  sandBed: 0xc2b291,
  coralPinkDeep: 0xc94f63,
  coralPinkBright: 0xeb8492,
  coralOchre: 0xd98f36,
  coralGold: 0xedb964,
  coralTealDeep: 0x2c8580,
  coralTealBright: 0x54bfb4,
  kelpDark: 0x294d30,
  kelpMid: 0x3e6e40,
  kelpBright: 0x568c4d,
  thriftGrass: 0x5b8244,
  thriftMoss: 0x739c55,
  thriftBloom: 0xd96889,
  driftwoodDark: 0x736b60,
  driftwoodMid: 0x999184,
  driftwoodBleached: 0xbab3a6,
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

function pickKarstStratum(x, y, z) {
  // Horizontal wave-layered karst limestone strata with wet tidal base and barnacle band
  const strataOffset = Math.round(Math.sin(x * 0.08) * 2.2 + Math.cos(z * 0.09) * 1.5);
  const sy = y + strataOffset;
  if (y <= 11) return (sy >> 1) % 2 === 0 ? PAL.rockWetDark : PAL.rockWetMid;
  if (y >= 12 && y <= 19) {
    // Barnacle-crusted tidal band
    const h = hash2(x >> 1, z >> 1);
    return h < 0.42 ? PAL.barnaclePale : h < 0.72 ? PAL.barnacleDark : PAL.rockWetMid;
  }
  const band = Math.floor(sy / 7) % 5;
  if (y >= 78) return band % 2 === 0 ? PAL.karstSunlit : PAL.karstCream;
  if (band === 0) return PAL.karstShadow;
  if (band === 1 || band === 2) return PAL.karstMid;
  if (band === 3) return PAL.karstWarm;
  return PAL.karstCream;
}

/**
 * 1. Grounded intertidal limestone reef shelf, carved tidepool hollows & dramatic karst sea arch.
 */
function buildKarstSeaArchAndReef(g) {
  const W_CX = 32;
  const W_CZ = 52;
  const E_CX = 116;
  const E_CZ = 54;

  // A. Grounded intertidal reef terrace & tidepool rims (y = 0..16)
  for (let x = 4; x <= 143; x++) {
    for (let z = 6; z <= 101; z++) {
      const dxW = (x - W_CX) / 30;
      const dzW = (z - (W_CZ + 14)) / 36;
      const dxE = (x - E_CX) / 30;
      const dzE = (z - (E_CZ - 12)) / 36;
      const dW = Math.hypot(dxW, dzW);
      const dE = Math.hypot(dxE, dzE);

      const bridgeBand = Math.abs(z - CZ) <= 22 && x >= 32 && x <= 116;
      const wave = Math.sin(x * 0.14 + z * 0.11) * 0.12;
      const inReef = dW <= 1.08 + wave || dE <= 1.08 + wave || bridgeBand;
      if (!inReef) continue;

      let shelfH = 4;
      if (dW <= 0.92 || dE <= 0.92) shelfH = 14;
      else if (dW <= 1.02 || dE <= 1.02) shelfH = 9;
      else if (bridgeBand) shelfH = 3; // Shallow submerged cobble passage floor under the arch

      // Carve west tidepool hollow (centered at 28, 78)
      const wPoolD = Math.hypot((x - 28) / 14.5, (z - 78) / 12.5);
      if (wPoolD <= 1.0) {
        shelfH = POOL_FLOOR_VY - 1;
      } else if (wPoolD <= 1.24) {
        shelfH = Math.max(shelfH, POOL_RIM_VY);
      }

      // Carve east tidepool hollow (centered at 120, 28)
      const ePoolD = Math.hypot((x - 120) / 14.5, (z - 28) / 12.5);
      if (ePoolD <= 1.0) {
        shelfH = POOL_FLOOR_VY - 1;
      } else if (ePoolD <= 1.24) {
        shelfH = Math.max(shelfH, POOL_RIM_VY);
      }

      for (let y = 0; y <= shelfH; y++) {
        let col = pickKarstStratum(x, y, z);
        if ((wPoolD <= 1.0 || ePoolD <= 1.0) && y === shelfH) {
          const nPool =
            Math.sin(x * 0.23 + z * 0.17) * 0.45 +
            Math.cos(x * 0.13 - z * 0.29) * 0.35 +
            Math.sin((x + z) * 0.41) * 0.2;
          col = nPool > 0.05 ? PAL.sandBed : PAL.rockWetMid;
        }
        g.set(x, y, z, col, col === PAL.sandBed ? 'sand' : 'stone');
      }
    }
  }

  // B. Twin wave-eroded undercut karst limestone piers (y = 0..76)
  for (const [pcx, pcz, rxBase, rzBase, leanDir] of [
    [W_CX, W_CZ, 22, 24, 1],
    [E_CX, E_CZ, 21, 23, -1],
  ]) {
    for (let y = 0; y <= 76; y++) {
      const t = y / 76;
      // Wave-eroded tidal undercut waist at y = 10..26, then flaring outward into arch haunch
      const undercut = y >= 8 && y <= 32 ? Math.sin(((y - 8) / 24) * Math.PI) * 5.2 : 0;
      const rx = rxBase - undercut - t * 3.0;
      const rz = rzBase - undercut * 0.7 - t * 5.0;
      const shiftX = leanDir * Math.pow(t, 1.6) * 14.0;
      const cxCur = pcx + shiftX;

      const x0 = Math.floor(cxCur - rx - 3);
      const x1 = Math.ceil(cxCur + rx + 3);
      const z0 = Math.floor(pcz - rz - 3);
      const z1 = Math.ceil(pcz + rz + 3);

      for (let x = x0; x <= x1; x++) {
        for (let z = z0; z <= z1; z++) {
          const nx = (x - cxCur) / Math.max(2, rx);
          const nz = (z - pcz) / Math.max(2, rz);
          const crag = Math.sin(y * 0.22 + z * 0.17) * 0.08 + Math.cos(x * 0.19 - y * 0.15) * 0.07;
          if (nx * nx + nz * nz <= 1.0 + crag) {
            setSafe(g, x, y, z, pickKarstStratum(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // C. Monumental natural limestone sea arch span & sunny karst crown (x = 24..124, y = 52..103)
  for (let x = 22; x <= 126; x++) {
    const u = (x - CX) / 50; // -1 at west haunch, 0 at center, +1 at east haunch
    if (Math.abs(u) > 1.04) continue;

    // Parabolic arch underside (soffit) rising to y = 66 at center
    const soffitY = Math.round(66 - u * u * 30 + Math.sin(x * 0.25) * 1.4);
    // Asymmetric weathered sunlit karst crown ridge peaking at y = 102 slightly west of center
    const crownPeak = 101 - Math.pow(u + 0.08, 2) * 26 + Math.sin(x * 0.16) * 2.2;
    const crownY = Math.round(crownPeak);
    const halfDepth = Math.round(16 - (1 - u * u) * 3.5);

    for (let y = Math.max(36, soffitY); y <= crownY; y++) {
      const vt = (y - soffitY) / Math.max(1, crownY - soffitY);
      const zSpan = Math.round(halfDepth * (0.75 + Math.sin(vt * Math.PI) * 0.35));
      for (let z = CZ - zSpan; z <= CZ + zSpan; z++) {
        const edgeJitter = Math.sin(x * 0.21 + y * 0.18) * 1.3;
        if (Math.abs(z - CZ) > zSpan + edgeJitter) continue;
        setSafe(g, x, y, z, pickKarstStratum(x, y, z), 'stone');
      }
    }
  }

  // Clear crisp wave-carved tidal passage under the arch (ensuring open vista through the sea arch)
  for (let x = 52; x <= 96; x++) {
    const u = (x - CX) / 23;
    const clearTop = Math.round(62 - u * u * 24);
    g.clearBox(x, 4, 26, x, clearTop, 82);
  }
}

/**
 * 2. Vibrant staghorn & brain coral colonies in coral-pink, ochre, and teal along waterline.
 */
function buildCoralColonies(g) {
  // Branching staghorn coral clusters
  const staghornSites = [
    [15, 13, 66, PAL.coralPinkDeep, PAL.coralPinkBright, 9],
    [43, 13, 76, PAL.coralTealDeep, PAL.coralTealBright, 8],
    [38, 14, 62, PAL.coralOchre, PAL.coralGold, 9],
    [51, 12, 44, PAL.coralPinkDeep, PAL.coralPinkBright, 10],
    [97, 12, 58, PAL.coralTealDeep, PAL.coralTealBright, 9],
    [106, 13, 36, PAL.coralOchre, PAL.coralGold, 8],
    [133, 13, 24, PAL.coralPinkDeep, PAL.coralPinkBright, 9],
    [118, 13, 42, PAL.coralTealDeep, PAL.coralTealBright, 8],
  ];

  for (const [cx, cy, cz, baseCol, tipCol, h] of staghornSites) {
    // Central trunk
    boxSafe(g, cx - 1, cy, cz - 1, cx + 1, cy + 3, cz + 1, baseCol, 'stone');
    // Four diverging staghorn antlers
    const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let d = 0; d < dirs.length; d++) {
      const [dx, dz] = dirs[d];
      const bh = h - (d % 2) * 2;
      for (let s = 1; s <= bh; s++) {
        const px = cx + Math.round(dx * s * 0.55);
        const py = cy + 2 + s;
        const pz = cz + Math.round(dz * s * 0.55);
        setSafe(g, px, py, pz, s >= bh - 2 ? tipCol : baseCol, 'stone');
        if (s === Math.floor(bh * 0.6)) {
          // Forked side tine
          setSafe(g, px + dx, py + 1, pz, tipCol, 'stone');
          setSafe(g, px + dx, py + 2, pz, tipCol, 'stone');
        }
      }
    }
  }

  // Rounded ridged brain coral domes nestled along tidepool ledges
  const brainSites = [
    [22, 13, 89, PAL.coralOchre, PAL.coralGold, 4],
    [41, 13, 85, PAL.coralPinkDeep, PAL.coralPinkBright, 3],
    [109, 13, 16, PAL.coralTealDeep, PAL.coralTealBright, 4],
    [129, 13, 39, PAL.coralOchre, PAL.coralGold, 3],
  ];
  for (const [bx, by, bz, c1, c2, r] of brainSites) {
    for (let ox = -r; ox <= r; ox++) {
      for (let oy = 0; oy <= r; oy++) {
        for (let oz = -r; oz <= r; oz++) {
          if (ox * ox + oy * oy * 1.3 + oz * oz <= r * r + 0.5) {
            const ridge = ((ox + oz + oy) & 1) === 0;
            setSafe(g, bx + ox, by + oy, bz + oz, ridge ? c2 : c1, 'stone');
          }
        }
      }
    }
  }
}

/**
 * 3. Draped olive kelp fronds along wet lower reef steps & tidepool edges.
 */
function buildKelpFronds(g) {
  const kelpAnchors = [
    [47, 13, 66, 1, 1],
    [49, 12, 38, 1, -1],
    [99, 12, 42, -1, -1],
    [98, 13, 68, -1, 1],
    [18, 12, 91, -1, 1],
    [131, 12, 17, 1, -1],
  ];
  for (const [kx, ky, kz, dx, dz] of kelpAnchors) {
    for (let s = 0; s < 10; s++) {
      const px = kx + Math.round(dx * s * 0.7);
      const pz = kz + Math.round(dz * s * 0.6);
      const py = Math.max(4, ky - Math.floor(s * 0.65));
      const col = s < 3 ? PAL.kelpDark : s < 7 ? PAL.kelpMid : PAL.kelpBright;
      boxSafe(g, px, py, pz, px + 1, py + 1, pz + 1, col, 'foliage');
    }
  }
}

/**
 * 4. Sea-thrift grass cushions & pink blossom tufts on the sunny arch crown.
 */
function buildCrownSeaThrift(g) {
  const tufts = [
    [60, 99, 52, 6],
    [72, 101, 54, 7],
    [86, 98, 53, 5],
    [44, 88, 50, 5],
    [104, 86, 55, 5],
    [32, 77, 48, 4],
  ];
  for (const [tx, ty, tz, r] of tufts) {
    for (let ox = -r; ox <= r; ox++) {
      for (let oz = -r; oz <= r; oz++) {
        const d = Math.hypot(ox, oz);
        if (d > r) continue;
        const h = d < r * 0.55 ? 3 : 2;
        for (let oy = 0; oy < h; oy++) {
          const col = oy === 0 ? PAL.thriftGrass : PAL.thriftMoss;
          setSafe(g, tx + ox, ty + oy, tz + oz, col, 'foliage');
        }
        // Rosy pink sea-thrift blossom heads popping up on stems
        if (((ox * 3 + oz * 5) & 7) === 0 && d < r * 0.8) {
          setSafe(g, tx + ox, ty + h, tz + oz, PAL.thriftGrass, 'foliage');
          setSafe(g, tx + ox, ty + h + 1, tz + oz, PAL.thriftBloom, 'foliage');
        }
      }
    }
  }
}

/**
 * 5. Weathered bleached coastal driftwood wedged diagonally in an east pier fissure.
 */
function buildWedgedDriftwood(g) {
  for (let s = 0; s <= 26; s++) {
    const x = Math.round(96 + s * 0.72);
    const y = Math.round(24 + s * 0.62);
    const z = Math.round(62 - s * 0.35);
    const col = s % 4 === 0 ? PAL.driftwoodDark : s % 2 === 0 ? PAL.driftwoodMid : PAL.driftwoodBleached;
    boxSafe(g, x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, col, 'timber');
    // Broken coastal driftwood branch snag
    if (s === 14) {
      for (let b = 1; b <= 7; b++) {
        setSafe(g, x - b, y + b, z + 1, PAL.driftwoodBleached, 'timber');
        setSafe(g, x - b, y + b - 1, z + 1, PAL.driftwoodMid, 'timber');
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded karst limestone reef shelf, tidepool hollows & sea arch
  buildKarstSeaArchAndReef(g);

  // 2. Staghorn & brain coral colonies along tidal bands
  buildCoralColonies(g);

  // 3. Olive kelp fronds along wet lower reef ledges
  buildKelpFronds(g);

  // 4. Sea-thrift grass tufts & pink blossoms on the sunny arch crown
  buildCrownSeaThrift(g);

  // 5. Weathered bleached driftwood wedged in east pier fissure
  buildWedgedDriftwood(g);

  // 6. Strict zero-baked-water enforcement inside both carved tidepool hollows
  for (const cavity of WATER_CAVITIES) {
    const b = cavity.boundsVoxels;
    g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);
  }

  // Live runtime procedural tidepool water surfaces (standard array vectors)
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: localPos(28, POOL_WATER_VY, 78),
      size: Object.freeze([r3(24 * VOXEL_SIZE), r3(20 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI / 2), 0, 0]),
      tint: 0x2b8fa3,
      amplitude: 0.012,
      phase: 0,
    }),
    Object.freeze({
      kind: 'surface',
      position: localPos(120, POOL_WATER_VY, 28),
      size: Object.freeze([r3(24 * VOXEL_SIZE), r3(20 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI / 2), 0, 0]),
      tint: 0x2b8fa3,
      amplitude: 0.012,
      phase: 1.4,
    }),
  ]);

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    waterFeatures,
    kineticParts,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const buildFw01GreyharborCoralArch = build;
export default build;
