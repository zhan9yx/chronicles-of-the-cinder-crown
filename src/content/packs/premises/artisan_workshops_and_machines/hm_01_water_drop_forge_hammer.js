/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/hm_01_water_drop_forge_hammer.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-01 Seat 10):
 * `c11_mch_water_drop_forge_hammer` (水力重落锻锤 / Water-Powered Trip-Hammer Forge).
 *
 * Workshop trip-hammer forge architecture:
 * - Grounded ashlar hearthstone and heavy oak sole-timber plinth at y = 0.
 * - West paddle waterwheel drive stub turning an iron-banded oak cam-shaft drum with
 *   four protruding forged-iron lift cams in pillow-block bearings.
 * - Braced oak A-frame pivot trestle supporting a massive cast-iron helve trip-hammer
 *   head poised above an iron-clad stone anvil block, plus a front billet and tongs rack.
 * - East compact red-brick reheating hearth with a TRUE unobstructed vertical chimney
 *   flue rising to y = 123 (zero baked fire or smoke voxels) and a recessed dry-stone
 *   quench trough driven at runtime by `waterFeatures` (zero baked water voxels).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mch_water_drop_forge_hammer';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 128; // 2.56m
const DIM_Y = 128; // 2.56m
const DIM_Z = 96; // 1.92m
const CX = 64;
const CZ = 48;

// Side reheating hearth unobstructed vertical chimney flue coordinates
const FLUE_X0 = 105;
const FLUE_X1 = 113;
const FLUE_Z0 = 23;
const FLUE_Z1 = 31;
const FLUE_BOTTOM_V = 32;
const FLUE_TOP_V = 123;

// Dry recessed stone quench trough coordinates
const Q_FLOOR_VY = 11; // 0.22m
const Q_WATER_VY = 21; // 0.42m
const Q_RIM_VY = 26; // 0.52m

export const facadePlan = Object.freeze({
  a: 4,
  b: 124,
  c: 4,
  d: 92,
  grade: 0,
  plate: 56,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..123, z = 4..91, y = 0..123 -> center (64, 0, 48)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'trip_hammer_reheating_hearth_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(4.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, FLUE_TOP_V + 1, FLUE_Z1 + 1),
  unobstructed: true,
});

const QUENCH_CAVITY = Object.freeze({
  id: 'forge_stone_quench_trough_cavity',
  kind: 'stone_quench_trough',
  bedY: r4(Q_FLOOR_VY * VOXEL_SIZE),
  lipY: r4(Q_RIM_VY * VOXEL_SIZE),
  surfaceY: r4(Q_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 99,
    y0: Q_FLOOR_VY,
    z0: 61,
    x1: 115,
    y1: Q_RIM_VY - 1,
    z1: 79,
  }),
  min: localPos(99, Q_FLOOR_VY, 61),
  max: localPos(116, Q_RIM_VY, 80),
  liveShaderWater: true,
});

const WATER_BASIN = Object.freeze({
  id: 'forge_stone_quench_basin',
  kind: 'blacksmith_quench_trough',
  floorY: r4(Q_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(Q_RIM_VY * VOXEL_SIZE),
  waterY: r4(Q_WATER_VY * VOXEL_SIZE),
  freeboard: r4((Q_RIM_VY - Q_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(107, Q_RIM_VY - 2, 84),
  bedY: r4(Q_FLOOR_VY * VOXEL_SIZE),
  lipY: r4(Q_RIM_VY * VOXEL_SIZE),
  surfaceY: r4(Q_WATER_VY * VOXEL_SIZE),
  boundsVoxels: QUENCH_CAVITY.boundsVoxels,
  min: QUENCH_CAVITY.min,
  max: QUENCH_CAVITY.max,
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(56 * VOXEL_SIZE),
    r3((FLUE_TOP_V - 56) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  waterCavities: Object.freeze([QUENCH_CAVITY]),
  hasHollowChimneyFlue: true,
  hasHollowQuenchTrough: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'trip_hammer_reheating_hearth',
      kind: 'blacksmith_reheating_forge',
      fireboxCenter: localPos(109, 30, 29),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(109, FLUE_TOP_V, 27),
      supportsForging: true,
      bakedFireVoxels: false,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'waterwheel_camshaft_trip_hammer',
      kind: 'water_powered_trip_hammer',
      camshaftCenter: localPos(34, 34, 47),
      hammerPivot: localPos(62, 36, 47),
      anvilStrikePoint: localPos(82, 26, 47),
      waterwheelDriveStub: localPos(12, 34, 47),
    }),
  ]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'waterwheel_camshaft_drum',
    kind: 'rotating_camshaft',
    pivot: localPos(34, 34, 47),
    axis: Object.freeze([1, 0, 0]),
    maxAngleRad: r4(Math.PI * 2),
    cycleSeconds: 2.4,
  }),
  Object.freeze({
    id: 'trip_hammer_helve_pivot',
    kind: 'oscillating_hammer',
    pivot: localPos(62, 36, 47),
    axis: Object.freeze([0, 0, 1]),
    maxAngleRad: 0.28,
    cycleSeconds: 0.6,
  }),
]);

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'water_powered_trip_hammer_forge',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  mechanismCount: 1,
  bakedFireOrSmoke: false,
  bakedWaterVoxels: false,
  materials: Object.freeze(['timber_brick_and_granite', 'forged_cast_iron_and_steel']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '水力重落锻锤',
  nameZh: '水力重落锻锤',
  nameEn: 'Water-Powered Trip-Hammer Forge',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'furnishings_and_interiors',
  waterBasin: WATER_BASIN,
  dimensionsMeters: Object.freeze({
    width: r3(120 * VOXEL_SIZE),
    height: r3(124 * VOXEL_SIZE),
    depth: r3(88 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  stoneDark: 0x3b4045,
  stoneMid: 0x555c61,
  stoneLight: 0x70787d,
  stoneWet: 0x2c343a,
  granitePale: 0x8a9194,
  brickDeep: 0x6b2b23,
  brickMid: 0x8c3b2f,
  brickWarm: 0xa84b39,
  brickSoot: 0x362220,
  mortarPale: 0xb5aa96,
  coalDark: 0x1d1f21,
  oakDeep: 0x4a321f,
  oakMid: 0x69472c,
  oakWarm: 0x855c3a,
  oakLight: 0xa1744d,
  oakWet: 0x3b2a1c,
  ironDark: 0x24292e,
  ironMid: 0x3a414a,
  ironLight: 0x59626e,
  ironRust: 0x6e442c,
  steelBright: 0x919ba6,
  brassBearing: 0xb89344,
  mossTint: 0x3f6137,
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
 * 1. Grounded ashlar forge floor & heavy oak sole-timbers (y = 0..5).
 */
function buildWorkshopBase(g) {
  boxSafe(g, 4, 0, 4, 123, 3, 91, PAL.stoneDark, 'stone');
  for (let bx = 4; bx <= 116; bx += 12) {
    for (let bz = 4; bz <= 84; bz += 12) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.stoneDark : h < 0.78 ? PAL.stoneMid : PAL.stoneLight;
      boxSafe(g, bx, 4, bz, Math.min(123, bx + 10), 5, Math.min(91, bz + 10), col, 'ashlar');
    }
  }
  // Bolted oak sole-timbers anchoring the camshaft & pivot trestle
  boxSafe(g, 18, 4, 32, 88, 6, 38, PAL.oakDeep, 'timber');
  boxSafe(g, 18, 4, 56, 88, 6, 62, PAL.oakDeep, 'timber');
}

/**
 * 2. West waterwheel drive stub & iron-banded oak cam-shaft drum with lift cams.
 */
function buildWaterwheelAndCamshaft(g) {
  const AY = 34;
  const AZ = 47;

  // Heavy horizontal drive axle spanning waterwheel stub through cam-shaft drum (x = 6..48)
  boxSafe(g, 6, AY - 2, AZ - 2, 48, AY + 2, AZ + 2, PAL.oakMid, 'timber');
  boxSafe(g, 6, AY - 1, AZ - 1, 49, AY + 1, AZ + 1, PAL.ironMid, 'metal');

  // Side paddle waterwheel drive stub at x = 8..16, radius = 21
  for (let y = AY - 22; y <= AY + 22; y++) {
    for (let z = AZ - 22; z <= AZ + 22; z++) {
      const d = Math.hypot(y - AY, z - AZ);
      if (d >= 16.5 && d <= 19.5) {
        boxSafe(g, 9, y, z, 15, y, z, PAL.oakWet, 'timber');
        if (d >= 18.8) {
          boxSafe(g, 9, y, z, 15, y, z, PAL.ironDark, 'metal');
        }
      }
    }
  }
  // 8 radial waterwheel spokes & protruding paddle blades
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let r = 3; r <= 23; r++) {
      const py = Math.round(AY + sa * r);
      const pz = Math.round(AZ + ca * r);
      if (r <= 18) {
        boxSafe(g, 11, py, pz, 13, py, pz, PAL.oakWarm, 'timber');
      } else {
        // Wide wet oak paddle bucket blade
        boxSafe(g, 8, py - 1, pz - 1, 16, py + 1, pz + 1, r > 21 ? PAL.mossTint : PAL.oakMid, r > 21 ? 'foliage' : 'timber');
      }
    }
  }

  // Twin oak bearing pedestals with brass pillow-block journals at x = 20 and x = 46
  for (const bx of [19, 45]) {
    boxSafe(g, bx, 6, 36, bx + 4, AY - 3, 58, PAL.oakDeep, 'timber');
    boxSafe(g, bx + 1, 6, 38, bx + 3, AY - 3, 56, PAL.oakMid, 'timber');
    boxSafe(g, bx, AY - 3, AZ - 4, bx + 4, AY + 4, AZ + 4, PAL.ironDark, 'metal');
    boxSafe(g, bx + 1, AY - 2, AZ - 3, bx + 3, AY + 3, AZ + 3, PAL.brassBearing, 'metal');
  }

  // Massive iron-banded oak cam-shaft drum (x = 25..43, radius = 9.5)
  for (let y = AY - 10; y <= AY + 10; y++) {
    for (let z = AZ - 10; z <= AZ + 10; z++) {
      const d = Math.hypot(y - AY, z - AZ);
      if (d <= 9.4) {
        const col = d > 8.2 ? PAL.oakLight : PAL.oakWarm;
        boxSafe(g, 25, y, z, 43, y, z, col, 'timber');
      }
      // Three forged-iron drum hoop bands
      if (d >= 8.6 && d <= 10.1) {
        boxSafe(g, 26, y, z, 28, y, z, PAL.ironDark, 'metal');
        boxSafe(g, 33, y, z, 35, y, z, PAL.ironDark, 'metal');
        boxSafe(g, 40, y, z, 42, y, z, PAL.ironDark, 'metal');
      }
    }
  }

  // Four protruding forged-iron lift cams around the cam-shaft drum
  const camAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  for (const ca of camAngles) {
    const cy = Math.round(AY + Math.sin(ca) * 11.5);
    const cz = Math.round(AZ + Math.cos(ca) * 11.5);
    boxSafe(g, 30, cy - 2, cz - 2, 38, cy + 2, cz + 2, PAL.ironMid, 'metal');
    boxSafe(g, 31, cy - 1, cz - 1, 37, cy + 1, cz + 1, PAL.steelBright, 'metal');
  }
}

/**
 * 3. Braced oak pivot trestle, cast-iron helve hammer head & iron-clad stone anvil block.
 */
function buildTripHammerAndAnvil(g) {
  const PZ = 47;

  // Heavy braced oak A-frame pivot trestle straddling the helve at x = 58..66
  for (const tz of [34, 56]) {
    boxSafe(g, 58, 6, tz, 66, 48, tz + 4, PAL.oakDeep, 'timber');
    boxSafe(g, 59, 6, tz + 1, 65, 47, tz + 3, PAL.oakMid, 'timber');
    // Diagonal timber knee braces fore and aft
    for (let s = 0; s <= 12; s++) {
      boxSafe(g, 58 - s, 6 + s * 2, tz + 1, 60 - s, 8 + s * 2, tz + 3, PAL.oakWarm, 'timber');
      boxSafe(g, 64 + s, 6 + s * 2, tz + 1, 66 + s, 8 + s * 2, tz + 3, PAL.oakWarm, 'timber');
    }
    // Forged-iron gusset straps & trunnion bearing collar
    boxSafe(g, 57, 33, tz - 1, 67, 39, tz + 5, PAL.ironDark, 'metal');
    boxSafe(g, 59, 34, tz, 65, 38, tz + 4, PAL.brassBearing, 'metal');
  }
  // Top timber tie-beam capping the pivot trestle (y = 48..52)
  boxSafe(g, 57, 48, 33, 67, 52, 61, PAL.oakWarm, 'timber');
  boxSafe(g, 58, 52, 34, 66, 53, 60, PAL.ironMid, 'metal');

  // Transverse forged-iron pivot trunnion pin
  boxSafe(g, 61, 35, 32, 63, 37, 62, PAL.steelBright, 'metal');

  // Heavy oak helve hammer beam (x = 40..84, y = 34..40, z = 44..50)
  boxSafe(g, 40, 34, PZ - 3, 84, 40, PZ + 3, PAL.oakLight, 'timber');
  // Iron-shod tail cam-strike plate on left end (x = 39..46)
  boxSafe(g, 39, 33, PZ - 4, 46, 41, PZ + 4, PAL.ironMid, 'metal');
  // Central iron pivot collar around trunnion
  boxSafe(g, 59, 33, PZ - 4, 65, 41, PZ + 4, PAL.ironDark, 'metal');

  // Massive cast-iron trip-hammer head poised over the anvil (x = 75..88, y = 27..48, z = 41..53)
  boxSafe(g, 75, 31, PZ - 6, 88, 46, PZ + 6, PAL.ironDark, 'metal');
  boxSafe(g, 77, 29, PZ - 5, 86, 48, PZ + 5, PAL.ironMid, 'metal');
  // Hardened steel striking face & chamfered peen at bottom of hammer head (y = 27..29)
  boxSafe(g, 78, 27, PZ - 4, 85, 29, PZ + 4, PAL.steelBright, 'metal');
  // Iron wedge securing hammer head to helve
  boxSafe(g, 80, 48, PZ - 2, 83, 50, PZ + 2, PAL.ironRust, 'metal');

  // Iron-clad granite anvil block directly beneath hammer head (x = 73..90, z = 39..55, y = 6..25)
  boxSafe(g, 73, 6, PZ - 8, 90, 21, PZ + 8, PAL.stoneMid, 'ashlar');
  boxSafe(g, 74, 7, PZ - 7, 89, 20, PZ + 7, PAL.granitePale, 'ashlar');
  // Heavy wrought-iron reinforcing bands around stone anvil block
  boxSafe(g, 72, 10, PZ - 9, 91, 12, PZ + 9, PAL.ironDark, 'metal');
  boxSafe(g, 72, 18, PZ - 9, 91, 20, PZ + 9, PAL.ironDark, 'metal');
  // Forged-steel lower anvil die block (y = 22..25)
  boxSafe(g, 76, 22, PZ - 5, 87, 24, PZ + 5, PAL.ironMid, 'metal');
  boxSafe(g, 77, 25, PZ - 4, 86, 25, PZ + 4, PAL.steelBright, 'metal');

  // Front billet & forging tongs rack beside the anvil (x = 48..70, z = 68..84, y = 6..24)
  boxSafe(g, 48, 6, 70, 70, 14, 82, PAL.oakMid, 'timber');
  boxSafe(g, 50, 15, 72, 62, 18, 75, PAL.ironMid, 'metal');
  boxSafe(g, 50, 15, 77, 62, 18, 80, PAL.ironRust, 'metal');
  boxSafe(g, 52, 19, 74, 60, 21, 78, PAL.steelBright, 'metal');
}

/**
 * 4. East compact red-brick reheating hearth with TRUE hollow unobstructed chimney flue (y = 6..123).
 */
function buildReheatingHearthAndFlue(g) {
  // Brick hearth base & ash storage alcove (x = 94..122, z = 12..46, y = 6..24)
  boxSafe(g, 94, 6, 12, 122, 24, 46, PAL.brickMid, 'tile');
  g.clearBox(94, 6, 20, 112, 18, 38); // Lower fuel/coal storage bay
  boxSafe(g, 98, 6, 22, 110, 11, 36, PAL.coalDark, 'stone'); // Raw unlit coal pile

  // Stone hearth table lip (y = 24..26)
  boxSafe(g, 92, 24, 10, 123, 25, 48, PAL.stoneLight, 'ashlar');

  // Upper brick firebox walls & arched forge mouth facing west toward anvil (x = 94..122, y = 26..52)
  boxSafe(g, 94, 26, 12, 122, 52, 46, PAL.brickDeep, 'tile');
  // Hollow arched forge firebox opening on west face (x = 93..115, z = 20..36, y = 26..42)
  g.clearBox(93, 26, 20, 115, 42, 36);
  // Cold dark forge grate bed at y = 25 (ZERO baked fire or smoke!)
  boxSafe(g, 98, 25, 21, 114, 25, 35, PAL.coalDark, 'stone');
  // Iron forge lintel & side bellows tuyere pipe (`metal`)
  boxSafe(g, 93, 42, 18, 96, 44, 38, PAL.ironDark, 'metal');
  boxSafe(g, 116, 28, 26, 123, 31, 30, PAL.ironMid, 'metal');

  // Tapered brick chimney hood & tall vertical stack (y = 53..123)
  for (let y = 53; y <= FLUE_TOP_V; y++) {
    const t = (y - 53) / (FLUE_TOP_V - 53);
    const hw = Math.round(11 - t * 4); // Tapers from 11 to 7
    const isCrown = y >= 118 && y <= 121;
    const effW = isCrown ? hw + 2 : hw;
    const hx = 109;
    const hz = 27;

    for (let x = hx - effW; x <= hx + effW; x++) {
      for (let z = hz - effW; z <= hz + effW; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        let col;
        if (y >= 122) col = PAL.ironDark;
        else if (isCrown) col = y === 120 ? PAL.mortarPale : PAL.brickDeep;
        else if (y % 4 === 0) col = PAL.mortarPale;
        else col = y > 110 ? PAL.brickSoot : (x + y + z) % 3 === 0 ? PAL.brickWarm : PAL.brickMid;
        setSafe(g, x, y, z, col, y >= 122 ? 'metal' : (col === PAL.mortarPale ? 'plaster' : 'tile'));
      }
    }
  }
}

/**
 * 5. Dry recessed granite quench trough beside the anvil & reheating hearth (zero baked water).
 */
function buildDryQuenchTrough(g) {
  // Solid granite trough outer walls (x = 94..120, z = 56..84, y = 6..26)
  boxSafe(g, 94, 6, 56, 120, Q_RIM_VY - 2, 84, PAL.stoneMid, 'stone');
  // Projecting bevelled stone coping lip (y = 25..26)
  boxSafe(g, 93, Q_RIM_VY - 1, 55, 121, Q_RIM_VY, 85, PAL.granitePale, 'ashlar');
  // Iron tie-strap reinforcing the stone trough corners
  boxSafe(g, 93, 14, 55, 121, 15, 85, PAL.ironDark, 'metal');
  // Hollow recessed dry-stone cavity (x = 99..115, z = 61..79, y = 11..26)
  g.clearBox(99, Q_FLOOR_VY, 61, 115, Q_RIM_VY + 1, 79);
  // Damp slate trough floor at y = 10
  boxSafe(g, 99, Q_FLOOR_VY - 1, 61, 115, Q_FLOOR_VY - 1, 79, PAL.stoneWet, 'stone');
  // Carved south overflow notch in coping
  g.clearBox(106, Q_RIM_VY - 2, 79, 108, Q_RIM_VY + 1, 86);
}

export function buildHm01WaterDropForgeHammer(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded ashlar hearthstone & oak sole-timber plinth
  buildWorkshopBase(g);

  // 2. Side waterwheel drive stub & iron-banded oak cam-shaft drum
  buildWaterwheelAndCamshaft(g);

  // 3. Braced oak pivot trestle, cast-iron helve hammer head & stone anvil block
  buildTripHammerAndAnvil(g);

  // 4. Compact red-brick reheating hearth & tall chimney stack
  buildReheatingHearthAndFlue(g);

  // 5. Dry recessed granite quench trough
  buildDryQuenchTrough(g);

  // 6. Strict hollow enforcement for vertical chimney flue & quench trough cavity
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V, FLUE_Z1);
  g.clearBox(
    QUENCH_CAVITY.boundsVoxels.x0,
    QUENCH_CAVITY.boundsVoxels.y0,
    QUENCH_CAVITY.boundsVoxels.z0,
    QUENCH_CAVITY.boundsVoxels.x1,
    QUENCH_CAVITY.boundsVoxels.y1,
    QUENCH_CAVITY.boundsVoxels.z1
  );

  // Live runtime procedural water surface inside the recessed quench trough
  

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const build = buildHm01WaterDropForgeHammer;
export default buildHm01WaterDropForgeHammer;


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "forge_stone_quench_trough_cavity",
    closedShell: true,
    initialMass: 0,
    capacityL: 32,
    spillRimY: 0.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forge_stone_quench_trough_cavity_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.5,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
