/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/hm_01_twin_gear_bellows_forge.js
 * HM-01 Seat 9 Mastercraft workshop furnishing module:
 * `c11_mch_twin_gear_bellows_forge`
 * (双齿风箱熔炉 / Twin-Gear Bellows Smelting Forge).
 *
 * Refractory stone-and-cast-iron industrial smelting forge:
 * - Grounded at y = 0 on a heavy refractory stone plinth with a front slag channel
 *   and cast-iron ingot molds holding cooled iron ingots.
 * - Coursed refractory stone and kiln-brick furnace core bound by bolted cast-iron
 *   armor plates, featuring a front crucible pouring lip and hollow smelting chamber
 *   (ZERO baked fire or smoke voxels!).
 * - Left-side cast-iron gear frame carrying twin meshed iron spur gears with brass
 *   axle bushings driving dual stacked pleated-leather air bellows via eccentric iron
 *   push-rods and brass tuyere blast pipes (`kineticMetadata`).
 * - Right-side iron-bound oak ore hopper bin heaped with raw iron ore chunks plus a
 *   forged-iron tongs and tapping-bar rack.
 * - Riveted sheet-iron pyramidal flue hood rising into a square coursed brick chimney
 *   enclosing a TRUE hollow unobstructed vertical chimney flue (`interiorMeta.flueChannels`).
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mch_twin_gear_bellows_forge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 0.02m (<= 0.02m V3 furnishings_and_interiors standard)
const DIM_X = 126; // 2.52m
const DIM_Y = 136; // 2.72m
const DIM_Z = 84;  // 1.68m

const CX = 63;
const CZ = 42;

// True hollow unobstructed vertical chimney flue from crucible throat to top exhaust rim
// (x = 54..72, z = 24..38, y = 32..131)
const FLUE_X0 = 54;
const FLUE_X1 = 72;
const FLUE_Z0 = 24;
const FLUE_Z1 = 38;
const FLUE_BOTTOM_V = 32;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 4,
  b: 121,
  c: 4,
  d: 80,
  grade: 0,
  plate: 64,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const SMELTER_FLUE_CHANNEL = Object.freeze({
  id: 'twin_gear_smelting_forge_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(7 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([SMELTER_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'twin_gear_smelting_crucible_hearth',
      kind: 'smelting_forge',
      fireboxCenter: localNominal(63, 36, 32),
      pouringLip: localNominal(63, 29, 58),
      flueChannelId: SMELTER_FLUE_CHANNEL.id,
      topOutlet: localNominal(63, FLUE_TOP_V, 31),
      supportsSmelting: true,
      bakedFireVoxels: false,
    }),
  ]),
  mechanisms: Object.freeze([
    Object.freeze({
      id: 'twin_meshed_spur_gear_drive',
      kind: 'meshed_gear_train',
      primaryAxis: 'z',
      primaryPivot: localNominal(16, 28, 54),
      secondaryPivot: localNominal(29, 41, 54),
      gearRatio: 1.0,
    }),
    Object.freeze({
      id: 'dual_pleated_air_bellows',
      kind: 'tandem_air_bellows',
      lowerPivot: localNominal(35, 20, 32),
      upperPivot: localNominal(35, 42, 32),
    }),
  ]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'primary_iron_spur_gear',
    kind: 'rotary_spur_gear',
    axis: 'z',
    pivot: localNominal(16, 28, 54),
    teeth: 12,
    state: 'meshed_idle',
  }),
  Object.freeze({
    id: 'secondary_iron_spur_gear',
    kind: 'rotary_spur_gear',
    axis: 'z',
    pivot: localNominal(29, 41, 54),
    teeth: 12,
    meshedWith: 'primary_iron_spur_gear',
    state: 'meshed_idle',
  }),
  Object.freeze({
    id: 'dual_leather_bellows_linkage',
    kind: 'reciprocating_bellows_pair',
    drivenBy: 'secondary_iron_spur_gear',
    lowerPivot: localNominal(35, 20, 32),
    upperPivot: localNominal(35, 42, 32),
    state: 'coupled_ready',
  }),
]);

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'smelting_forge',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  mechanismCount: 2,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['opaque_stone_brick_wood_leather', 'forged_metal', 'brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '双齿风箱熔炉',
  nameZh: '双齿风箱熔炉',
  nameEn: 'Twin-Gear Bellows Smelting Forge',
  lore: '耐火石与铸铁包边砌筑的工坊熔炼炉，侧置双啮合锻铁正齿轮联动上下叠置皮革风箱鼓风；炉前设坩埚浇注嘴、排渣槽与铁锭模，右侧配矿石料斗与火钳架，铆接铁皮烟罩上接通透砖砌方烟囱。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(120 * VOXEL_SIZE),
  footprintD: r3(78 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'forge', 'smelter', 'gears', 'bellows', 'hearth', 'flue']),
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

function buildSpurGear(g, cx, cy, z0, z1, radius, teeth, phase, bodyCol, toothCol, hubCol) {
  for (let dy = -(radius + 2); dy <= radius + 2; dy += 1) {
    for (let dx = -(radius + 2); dx <= radius + 2; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + phase;
      const toothBump = Math.cos(ang * teeth) > 0.25 ? 1.8 : 0;
      if (dist <= radius + toothBump && dist >= 2.3) {
        // Lightened spokes inside gear wheel
        const isSpoke = Math.abs(Math.sin(ang * 2)) < 0.28 || dist >= radius - 2.2 || dist <= 4.2;
        if (!isSpoke) continue;
        const col = dist > radius - 0.5 ? toothCol : bodyCol;
        clampBox(g, cx + dx, cy + dy, z0, cx + dx, cy + dy, z1, col, 'forged_metal');
      }
    }
  }
  // Brass axle hub bushing at center
  clampBox(g, cx - 2, cy - 2, z0 - 1, cx + 2, cy + 2, z1 + 1, hubCol, 'brass');
}

function buildLeatherBellows(g, baseY, P) {
  // Lower & upper oak bellows boards angled open toward left (-X), converging to brass tuyere at x = 35
  for (let x = 10; x <= 35; x += 1) {
    const t = (35 - x) / 25;
    const halfZ = Math.round(4 + t * 9);
    const yBot = Math.round(baseY - t * 2);
    const yTop = Math.round(baseY + 4 + t * 8);
    clampBox(g, x, yBot, 33 - halfZ, x, yBot + 1, 33 + halfZ, P.oakDark);
    clampBox(g, x, yTop - 1, 33 - halfZ, x, yTop, 33 + halfZ, P.oakWarm);
    if (x >= 12 && x <= 33) {
      const pleatCol = x % 3 === 0 ? P.leatherOxblood : P.leatherDark;
      clampBox(g, x, yBot + 2, 33 - halfZ + 1, x, yTop - 2, 33 + halfZ - 1, pleatCol);
    }
  }
  // Brass tuyere blast nozzle feeding into furnace left wall (x = 34..42)
  clampBox(g, 34, baseY + 1, 30, 42, baseY + 4, 36, P.brassBright, 'brass');
  clampBox(g, 35, baseY + 2, 31, 41, baseY + 3, 35, P.brassDark, 'brass');
}

export function buildHm01TwinGearBellowsForge(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 27-color industrial smelting forge palette
  const P = {
    stoneDeep: 0x373c42,
    stoneDark: 0x484f57,
    stoneMid: 0x5f6770,
    stoneLight: 0x7a838c,
    mortarGrey: 0x2f3338,
    sootDark: 0x212326,
    sootMid: 0x313439,
    brickDark: 0x6b382c,
    brickMid: 0x874837,
    brickLight: 0xa15945,
    ironDark: 0x25292e,
    ironMid: 0x3d434b,
    ironSheet: 0x4e5660,
    ironLight: 0x6a737e,
    ironRust: 0x73442d,
    ingotSteel: 0x7f8994,
    slagGrey: 0x525559,
    brassDark: 0x8e6928,
    brassBright: 0xcfa547,
    oakDark: 0x4d3420,
    oakMid: 0x6c4b2e,
    oakWarm: 0x8a623c,
    leatherDark: 0x572b20,
    leatherOxblood: 0x7c392a,
    oreDark: 0x3b3e44,
    oreRust: 0x854c32,
    oreGlint: 0x9aa4ad,
  };

  // ---------------------------------------------------------------------------
  // 1. Refractory stone plinth, front slag channel & cast-iron ingot molds (y = 0..6)
  // ---------------------------------------------------------------------------
  clampBox(g, 4, 0, 6, 121, 3, 79, P.stoneDeep);
  clampBox(g, 6, 4, 8, 119, 4, 77, P.stoneDark);
  // Perimeter curb coping stones
  clampBox(g, 4, 4, 78, 121, 5, 79, P.stoneLight);
  clampBox(g, 4, 4, 6, 121, 5, 7, P.stoneLight);

  // Recessed front slag runoff channel & sand catch basin (x = 58..68, z = 54..76)
  clampBox(g, 57, 4, 54, 69, 6, 76, P.stoneMid);
  g.clearBox(60, 4, 55, 66, 6, 74);
  clampBox(g, 60, 3, 55, 66, 3, 74, P.slagGrey);

  // Cast-iron ingot molds & cooled steel ingots on front-left casting apron (x = 34..52, z = 62..74)
  clampBox(g, 34, 5, 62, 52, 7, 74, P.ironDark, 'forged_metal');
  for (const mz of [64, 69]) {
    clampBox(g, 36, 6, mz, 50, 7, mz + 2, P.ironMid, 'forged_metal');
    clampBox(g, 37, 7, mz, 49, 8, mz + 2, P.ingotSteel, 'forged_metal'); // cooled cast ingots
  }

  // ---------------------------------------------------------------------------
  // 2. Refractory stone & cast-iron smelting furnace core (x = 38..88, y = 5..64, z = 12..56)
  // ---------------------------------------------------------------------------
  for (let y = 5; y <= 63; y += 1) {
    const isMortar = (y - 5) % 6 === 0;
    const col = isMortar ? P.mortarGrey : Math.floor((y - 5) / 6) % 2 === 0 ? P.stoneDark : P.stoneMid;
    clampBox(g, 40, y, 12, 86, y, 54, col);
  }
  // Bolted cast-iron vertical armor plates & horizontal furnace tie-bands
  for (const [cx0, cx1] of [[39, 42], [84, 87]]) {
    clampBox(g, cx0, 5, 11, cx1, 63, 16, P.ironDark, 'forged_metal');
    clampBox(g, cx0, 5, 50, cx1, 63, 55, P.ironDark, 'forged_metal');
  }
  for (const by of [22, 42, 60]) {
    clampBox(g, 39, by, 11, 87, by + 2, 55, P.ironMid, 'forged_metal');
    for (let rx = 44; rx <= 82; rx += 10) {
      g.set(rx, by + 1, 55, P.brassBright, 'brass');
    }
  }

  // Carve hollow smelting crucible throat & arched front tapping opening (NO baked fire!)
  g.clearBox(50, 32, 22, 76, 63, 46);
  // Front arched tapping & charging window (x = 53..73, y = 32..54, z = 44..56)
  const archCx = 63;
  const archCy = 44;
  for (let y = 32; y <= 55; y += 1) {
    for (let x = 52; x <= 74; x += 1) {
      const inRect = y <= archCy && x >= 53 && x <= 73;
      const inArch = y > archCy && Math.hypot(x - archCx, y - archCy) <= 10.2;
      if (inRect || inArch) {
        g.clearBox(x, y, 44, x, y, 56);
      }
    }
  }
  // Refractory kiln-brick lining inside smelting chamber & clean soot bed (y = 31)
  clampBox(g, 50, 31, 22, 76, 31, 46, P.sootDark);
  clampBox(g, 50, 32, 20, 76, 62, 21, P.brickDark);
  clampBox(g, 49, 32, 22, 49, 62, 44, P.sootMid);
  clampBox(g, 77, 32, 22, 77, 62, 44, P.sootMid);

  // Protruding refractory crucible pouring lip above front slag channel (x = 58..68, y = 26..32, z = 54..61)
  clampBox(g, 58, 26, 54, 68, 31, 60, P.stoneLight);
  clampBox(g, 59, 28, 60, 67, 31, 62, P.ironMid, 'forged_metal');
  g.clearBox(61, 29, 53, 65, 32, 62); // hollow pouring trough groove
  clampBox(g, 61, 28, 54, 65, 28, 61, P.slagGrey);

  // ---------------------------------------------------------------------------
  // 3. Riveted sheet-iron flue hood & square brick chimney (y = 63..131)
  // ---------------------------------------------------------------------------
  // Tapered riveted sheet-iron flue hood (y = 63..94)
  for (let y = 63; y <= 94; y += 1) {
    const t = (y - 63) / 31;
    const x0 = Math.round(39 + t * 10); // 39 -> 49
    const x1 = Math.round(87 - t * 10); // 87 -> 77
    const z0 = Math.round(12 + t * 7);  // 12 -> 19
    const z1 = Math.round(54 - t * 11); // 54 -> 43
    const col = y % 6 === 0 ? P.ironDark : P.ironSheet;
    clampBox(g, x0, y, z0, x1, y, z1, col, 'forged_metal');
    // Hollow interior funnel of sheet-iron hood
    g.clearBox(x0 + 3, y, z0 + 3, x1 - 3, y, z1 - 3);
    // Corner brass rivets along hood seams
    if ((y - 63) % 6 === 3) {
      g.set(x0, y, z1, P.brassBright, 'brass');
      g.set(x1, y, z1, P.brassBright, 'brass');
    }
  }
  // Rolled iron lip collar at bottom of sheet-iron hood
  clampBox(g, 38, 63, 53, 88, 65, 56, P.ironLight, 'forged_metal');

  // Square coursed brick chimney stack rising above hood (x = 49..77, z = 19..43, y = 95..131)
  for (let y = 95; y <= FLUE_TOP_V; y += 1) {
    const isCrown = y >= 127;
    const pad = y >= 129 ? 2 : isCrown ? 1 : 0;
    const isMortar = (y - 95) % 4 === 0;
    const brickRow = Math.floor((y - 95) / 4);
    const col = isCrown
      ? P.stoneLight
      : isMortar
        ? P.mortarGrey
        : brickRow % 3 === 0
          ? P.brickDark
          : brickRow % 3 === 1
            ? P.brickMid
            : P.brickLight;
    clampBox(g, 49 - pad, y, 19 - pad, 77 + pad, y, 43 + pad, col);
  }
  // Cast-iron chimney damper collar & protruding damper handle (y = 108..111)
  clampBox(g, 48, 108, 18, 78, 111, 44, P.ironDark, 'forged_metal');
  clampBox(g, 78, 109, 30, 84, 110, 32, P.brassBright, 'brass');

  // Final authoritative carve of TRUE hollow unobstructed vertical chimney flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // ---------------------------------------------------------------------------
  // 4. Twin meshed iron spur gears & dual pleated leather air bellows (x = 6..39)
  // ---------------------------------------------------------------------------
  // Cast-iron gearbox & bellows trestle frame on left flank (grounded on stone plinth y = 4)
  clampBox(g, 7, 5, 16, 11, 56, 20, P.ironDark, 'forged_metal');
  clampBox(g, 7, 5, 48, 11, 56, 52, P.ironDark, 'forged_metal');
  clampBox(g, 33, 5, 48, 37, 56, 52, P.ironDark, 'forged_metal');
  clampBox(g, 7, 52, 16, 39, 55, 52, P.ironMid, 'forged_metal');
  clampBox(g, 7, 26, 48, 39, 30, 52, P.ironMid, 'forged_metal');

  // Dual stacked pleated leather air bellows inside left frame
  buildLeatherBellows(g, 14, P);
  buildLeatherBellows(g, 36, P);

  // Twin meshed cast-iron spur gears on front of gearbox frame (z = 52..55)
  buildSpurGear(g, 16, 28, 52, 55, 9, 12, 0.0, P.ironMid, P.ironLight, P.brassBright);
  buildSpurGear(g, 29, 41, 52, 55, 9, 12, Math.PI / 12, P.ironDark, P.ironLight, P.brassBright);

  // Eccentric forged-iron push-rod linkage connecting upper spur gear to both bellows paddles
  strand(g, [[29, 46, 54], [24, 48, 46], [18, 44, 42]], P.ironRust, 1, 'forged_metal');
  strand(g, [[16, 23, 54], [14, 22, 46], [14, 18, 42]], P.ironRust, 1, 'forged_metal');
  // Hand-crank wheel handle on lower primary spur gear
  clampBox(g, 15, 34, 56, 17, 36, 62, P.oakWarm);

  // ---------------------------------------------------------------------------
  // 5. Right-side timber-and-iron ore hopper bin & forged tongs rack (x = 90..120)
  // ---------------------------------------------------------------------------
  // Heavy iron-bound oak ore hopper bin (x = 92..118, y = 5..34, z = 14..44)
  clampBox(g, 92, 5, 14, 118, 30, 44, P.oakDark);
  clampBox(g, 91, 10, 13, 119, 12, 45, P.ironDark, 'forged_metal');
  clampBox(g, 91, 26, 13, 119, 28, 45, P.ironDark, 'forged_metal');
  g.clearBox(95, 14, 17, 115, 31, 41);
  // Heaped raw iron ore chunks inside hopper bin (y = 24..36)
  clampBox(g, 95, 24, 17, 115, 31, 41, P.oreDark);
  const oreLumps = [
    [97, 31, 20, 104, 35, 27, P.oreRust],
    [104, 31, 26, 112, 36, 34, P.oreDark],
    [99, 31, 31, 106, 34, 38, P.oreGlint],
    [106, 32, 19, 113, 35, 25, P.oreGlint],
    [101, 34, 24, 109, 37, 31, P.oreRust],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of oreLumps) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
  }

  // Forged-iron tongs & tapping-bar rack on front-right apron (x = 94..116, y = 5..52, z = 56..62)
  clampBox(g, 94, 5, 57, 97, 48, 60, P.ironDark, 'forged_metal');
  clampBox(g, 113, 5, 57, 116, 48, 60, P.ironDark, 'forged_metal');
  clampBox(g, 94, 44, 57, 116, 47, 60, P.ironMid, 'forged_metal');
  // Hanging long crucible tongs (x = 100)
  clampBox(g, 99, 14, 59, 100, 45, 60, P.ironLight, 'forged_metal');
  clampBox(g, 102, 14, 59, 103, 45, 60, P.ironLight, 'forged_metal');
  clampBox(g, 99, 28, 59, 103, 30, 61, P.brassBright, 'brass');
  // Hanging iron slag skimmer & tapping poker (x = 109)
  clampBox(g, 109, 12, 59, 110, 46, 60, P.ironMid, 'forged_metal');
  clampBox(g, 107, 10, 58, 112, 13, 61, P.ironRust, 'forged_metal');

  measureOccupiedBounds(g);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: [],
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const build = buildHm01TwinGearBellowsForge;
export default buildHm01TwinGearBellowsForge;
