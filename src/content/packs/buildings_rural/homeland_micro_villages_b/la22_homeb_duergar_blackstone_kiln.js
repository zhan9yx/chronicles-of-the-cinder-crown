/**
 * LA22 Seat 9 - Deep-Forge Blackstone Coke Kiln
 * (c7_homeb_duergar_blackstone_kiln / 灰矮人黑石焦炭高窑)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Heavy Dark Basalt Plinth & Angular Stepped Buttresses (minY = -1.0m):
 *     1.0m solid subterranean dark-basalt foundation, battered chamfered plinth,
 *     South riveted-iron entry ramp, angular corner buttresses, bronze inscription
 *     belt courses, and riveted cast-iron wall plates across all four facades.
 *  2. Twin Blazing Coke-Sintering Kilns & Twin Iron-Banded Smokestacks:
 *     Two arched high-heat coke-sintering furnace mouths facing into Floor 0 with
 *     glowing coal beds and iron grates, feeding twin towering tapered basalt
 *     chimneys clamped with forged-iron tension bands. BOTH chimneys feature true
 *     continuous unobstructed vertical hollow through-flues from firebox throat
 *     straight out through the iron spark-arrestor crowns.
 *  3. Walkable Two-Story Industrial Kiln Hall & Stoker Charging Loft:
 *     - Floor 0: Basalt flagstone firing floor, twin kilns, ore-crushing anvil,
 *       stoking rack, and solid basalt-and-iron staircase climbing to Floor 1.
 *     - Floor 1: Iron-beam stoker charging loft with guardrails and coke hoppers,
 *       recessed iron-grated industrial sighting windows (`glassPanes`) and
 *       fireproof furnace curtains / clan banners (`clothParts`).
 *  4. East Ore & Coke Loading Shed + Dry-Masonry Basalt Cooling Trough:
 *     Covered steel-frame loading wing with ribbed iron roof, ore bins, hanging
 *     chain-hoist ore bucket (`kineticParts`), industrial miner lanterns (`glassPanes`),
 *     and a dry-masonry basalt ingot cooling trough with ZERO baked water voxels
 *     (registered in both `spec.waterBasin` and `interiorMeta.waterBasins`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, forged_metal, brass, emissive_lamp via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_duergar_blackstone_kiln';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean basalt foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 188;
const DIM_Y = 212;
const DIM_Z = 148;

const PLAN_A = 18;
const PLAN_B = 158;
const PLAN_C = 20;
const PLAN_D = 124;

const HALL_X1 = 134; // East wall of main basalt kiln hall (x = 18..134)
const SHED_X1 = 174; // East outer frame of ore & coke loading shed (x = 134..174)
const HALL_CX = 76;
const CZ = 72;

const FLOOR1_Y = 20; // +0.250m ground kiln firing & ore-loading floor
const FLOOR2_Y = 74; // +3.625m upper stoker charging loft
const PLATE = 116; // +6.250m stepped basalt parapet crown

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_Y) * VS).toFixed(4);

// Dry-masonry basalt ingot cooling trough in East loading bay (ZERO baked water voxels)
const COOLING_BASIN = Object.freeze({
  id: 'kiln_basalt_cooling_trough',
  name: '干砌玄武岩淬火冷却槽',
  shape: 'rect',
  floorY: toY(25),
  rimY: toY(35),
  waterLevelY: toY(33),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(147), y: toY(25), z: toZ(91) }),
    max: Object.freeze({ x: toX(163), y: toY(35), z: toZ(105) }),
  }),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: 88,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '灰矮人黑石焦炭高窑',
  nameEn: 'Blackstone Coke Smelting Kiln',
  districtId: 'homeland_micro_villages_b',
  paletteKey: 'deepforge_basalt_iron_bronze',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 36 / 16,
  waterBasin: COOLING_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'blackstone_kiln_south_arch',
      side: 'front',
      x: toX(HALL_CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_coke_kiln_firing_hall',
      name: '一层双炉焦炭烧结大堂',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(72),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(128), y: toY(72), z: toZ(118) }),
      }),
    }),
    Object.freeze({
      id: 'upper_stoker_charging_loft',
      name: '二层铁梁加料操作阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: F2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(128), y: PLATE_M, z: toZ(118) }),
      }),
    }),
    Object.freeze({
      id: 'east_ore_and_coke_loading_shed',
      name: '东翼矿石炭料装卸棚',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(76),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(135), y: F1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(172), y: toY(76), z: toZ(116) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'kiln_stoker_loft_basalt_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(32), y: F1_M, z: toZ(108) }),
      end: Object.freeze({ x: toX(32), y: F2_M, z: toZ(56) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  waterBasins: Object.freeze([COOLING_BASIN]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_coke_sinter_kiln', role: 'kiln', floor: 0, x: toX(52), y: F1_M, z: toZ(40) }),
    Object.freeze({ id: 'east_coke_sinter_kiln', role: 'kiln', floor: 0, x: toX(100), y: F1_M, z: toZ(40) }),
    Object.freeze({ id: 'ore_crushing_anvil', role: 'anvil', floor: 0, x: toX(98), y: F1_M, z: toZ(88) }),
    Object.freeze({ id: 'basalt_cooling_trough', role: 'quench_basin', floor: 0, x: toX(155), y: F1_M, z: toZ(98) }),
    Object.freeze({ id: 'ore_loading_bins', role: 'storage', floor: 0, x: toX(155), y: F1_M, z: toZ(44) }),
  ]),
});

// Heavy deep-forge industrial basalt, riveted cast iron, tarnished bronze & molten coke fire palette
const PAL = Object.freeze({
  foundDark: 0x212226,
  foundMid: 0x2e2f33,
  basaltA: 0x45474f,
  basaltB: 0x363840,
  basaltQuoin: 0x52545c,
  basaltLight: 0x6b6e78,
  floorA: 0x4f5159,
  floorB: 0x3b3d45,
  ironDark: 0x24262b,
  ironPlate: 0x3c4048,
  ironSteel: 0x8a9199,
  bronzeDark: 0x7d4e2d,
  bronzeBright: 0xb8743b,
  coalBlack: 0x1a1b1f,
  fireCore: 0xffcf5e,
  fireMid: 0xff7b24,
  fireDeep: 0xd43d14,
  curtainRust: 0x8c3b24,
  curtainAsh: 0x9c9891,
  roofDark: 0x363840,
  roofAlt: 0x464952,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const PAINT_BASALT_A = paint('ashlar', PAL.basaltA);
const PAINT_BASALT_B = paint('ashlar', PAL.basaltB);
const PAINT_QUOIN = paint('ashlar', PAL.basaltQuoin);
const PAINT_IRON = paint('metal', PAL.ironDark);
const PAINT_BRONZE = paint('metal', PAL.bronzeBright);
const PAINT_ROOF = paint('tile', PAL.roofDark);

function blockTone(base, x, y, z, amp = 0.05, sx = 6, sy = 4, sz = 6) {
  if (base === PAL.basaltA) return PAINT_BASALT_A(x, y, z);
  if (base === PAL.basaltB) return PAINT_BASALT_B(x, y, z);
  if (base === PAL.roofDark) return PAINT_ROOF(x, y, z);
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
}

const SEM_MAT_BY_HEX = new Map([
  [PAL.foundDark, 'stone'],
  [PAL.foundMid, 'stone'],
  [PAL.basaltA, 'ashlar'],
  [PAL.basaltB, 'ashlar'],
  [PAL.basaltQuoin, 'ashlar'],
  [PAL.basaltLight, 'ashlar'],
  [PAL.floorA, 'ashlar'],
  [PAL.floorB, 'ashlar'],
  [PAL.ironDark, 'iron'],
  [PAL.ironPlate, 'forged_metal'],
  [PAL.ironSteel, 'forged_metal'],
  [PAL.bronzeDark, 'brass'],
  [PAL.bronzeBright, 'brass'],
  [PAL.coalBlack, 'stone'],
  [PAL.fireCore, 'emissive_rune'],
  [PAL.fireMid, 'emissive_rune'],
  [PAL.fireDeep, 'emissive_rune'],
  [PAL.curtainRust, 'fabric'],
  [PAL.curtainAsh, 'fabric'],
  [PAL.roofDark, 'tile'],
  [PAL.roofAlt, 'tile'],
]);

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  const resolvedMat = mat || SEM_MAT_BY_HEX.get(color) || 'ashlar';
  g.set(x, y, z, color, resolvedMat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  const fnMat = mat || (typeof colorFn === 'function' ? (colorFn === PAINT_IRON ? 'iron' : colorFn === PAINT_BRONZE ? 'brass' : colorFn === PAINT_ROOF ? 'tile' : 'ashlar') : (SEM_MAT_BY_HEX.get(colorFn) || 'ashlar'));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat || SEM_MAT_BY_HEX.get(c) || fnMat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

/**
 * 1. Solid Subterranean Dark-Basalt Foundation (minY = -1.0m), Plinth & Industrial Entry Ramp
 */
function buildBasaltFoundation(g) {
  // Solid subterranean basalt foundation y = 0..15
  fillBox(g, 14, 0, 14, 176, GRADE - 1, 132, (x, y, z) => {
    const outer = x <= 17 || x >= 173 || z <= 17 || z >= 129;
    return outer ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.05) : PAL.foundDark;
  });

  // Heavy chamfered basalt plinth & Ground Floor flagstone deck y = 16..20
  fillBox(g, 16, 16, 18, 174, FLOOR1_Y, 126, (x, y, z) => {
    const isHallFloor = x >= 23 && x <= 129 && z >= 25 && z <= 119;
    const isShedFloor = x >= 135 && x <= 172 && z >= 24 && z <= 118;
    if (y === FLOOR1_Y && (isHallFloor || isShedFloor)) {
      return (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorA : PAL.floorB;
    }
    return y === FLOOR1_Y ? PAL.basaltLight : blockTone(PAL.foundMid, x, y, z, 0.05);
  });

  // South heavy stepped basalt & iron-edged entry apron (x = 58..94, z = 127..134)
  for (let s = 0; s < 3; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 58, 16, 127 + s * 3, 94, topY, 129 + s * 3, (x, y, z) =>
      y === topY ? PAL.ironSteel : PAL.foundMid, topY === FLOOR1_Y - 1 ? MAT_METAL : null);
  }
  // Flanking angular basalt industrial bollards with caged amber miner lamps
  for (const bx of [55, 97]) {
    fillBox(g, bx - 2, 16, 126, bx + 2, 29, 132, PAL.basaltQuoin);
    fillBox(g, bx - 3, 29, 125, bx + 3, 30, 133, PAL.bronzeDark, MAT_METAL);
    fillBox(g, bx - 1, 31, 128, bx + 1, 35, 130, PAL.ironDark, MAT_METAL);
    setVox(g, bx, 33, 129, PAL.fireMid, MAT_LAMP);
  }
}

/**
 * 2. Two-Story Heavy Basalt & Riveted Iron-Plate Kiln Hall, Angular Buttresses, Bronze Belts & Windows
 */
function buildKilnHallShell(g, glassPanes, clothParts) {
  const x0 = PLAN_A; // 18
  const x1 = HALL_X1; // 134
  const z0 = PLAN_C; // 20
  const z1 = PLAN_D; // 124

  // Thick dark-basalt perimeter walls y = 21..116 (5 voxels thick)
  for (let y = 21; y <= PLATE; y++) {
    const isBronzeBand = y === 45 || y === 73 || y === 74 || y === 113;
    const wallFn = (x, yy, z) => {
      if (isBronzeBand) return PAL.bronzeBright;
      return blockTone(yy < 73 ? PAL.basaltB : PAL.basaltA, x, yy, z, 0.05, 6, 4, 6);
    };
    const mat = isBronzeBand ? MAT_METAL : null;
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFn, mat);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFn, mat);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFn, mat);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFn, mat);
  }

  // Projecting Bronze Inscription Belt Courses wrapping all 4 walls (y = 44..46, y = 72..74, y = 112..114)
  for (const [ya, yb] of [[44, 46], [72, 74], [112, 114]]) {
    fillBox(g, x0 - 3, ya, z0 - 3, x1 + 3, yb, z0, PAL.bronzeDark, MAT_METAL);
    fillBox(g, x0 - 3, ya, z1, x1 + 3, yb, z1 + 3, PAL.bronzeDark, MAT_METAL);
    fillBox(g, x0 - 3, ya, z0 - 3, x0, yb, z1 + 3, PAL.bronzeDark, MAT_METAL);
    fillBox(g, x1, ya, z0 - 3, x1 + 3, yb, z1 + 3, PAL.bronzeDark, MAT_METAL);
    // Raised gilded bronze geometric rune bosses every 8 voxels
    for (let i = x0 + 4; i <= x1 - 4; i += 8) {
      fillBox(g, i - 1, ya + 1, z0 - 4, i + 1, ya + 1, z0 - 3, PAL.bronzeBright, MAT_METAL);
      fillBox(g, i - 1, ya + 1, z1 + 3, i + 1, ya + 1, z1 + 4, PAL.bronzeBright, MAT_METAL);
    }
    for (let i = z0 + 4; i <= z1 - 4; i += 8) {
      fillBox(g, x0 - 4, ya + 1, i - 1, x0 - 3, ya + 1, i + 1, PAL.bronzeBright, MAT_METAL);
      fillBox(g, x1 + 3, ya + 1, i - 1, x1 + 4, ya + 1, i + 1, PAL.bronzeBright, MAT_METAL);
    }
  }

  // Massive Angular Stepped Basalt Corner Buttresses & Vertical Riveted Iron Ribs (all 4 facades)
  const corners = [
    [x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 16; y <= PLATE; y++) {
      const reach = y < 46 ? 8 : y < 82 ? 6 : 4;
      const isBand = y === 45 || y === 81 || y === PLATE;
      fillBox(g, sx < 0 ? cx - reach : cx - 1, y, sz < 0 ? cz - reach : cz - 1,
        sx < 0 ? cx + 1 : cx + reach, y, sz < 0 ? cz + 1 : cz + reach,
        isBand ? PAL.bronzeDark : PAL.basaltQuoin, isBand ? MAT_METAL : null);
    }
  }
  // Stepped intermediate buttress piers with riveted iron armor straps
  for (const px of [44, 108]) {
    for (let y = 21; y <= PLATE; y++) {
      const reach = y < 74 ? 5 : 3;
      const isIron = y % 12 === 0;
      fillBox(g, px - 2, y, z0 - reach, px + 2, y, z0, isIron ? PAL.ironDark : PAL.basaltQuoin, isIron ? MAT_METAL : null);
      fillBox(g, px - 2, y, z1, px + 2, y, z1 + reach, isIron ? PAL.ironDark : PAL.basaltQuoin, isIron ? MAT_METAL : null);
    }
  }
  for (const pz of [48, 72, 96]) {
    for (let y = 21; y <= PLATE; y++) {
      const reach = y < 74 ? 5 : 3;
      const isIron = y % 12 === 0;
      fillBox(g, x0 - reach, y, pz - 2, x0, y, pz + 2, isIron ? PAL.ironDark : PAL.basaltQuoin, isIron ? MAT_METAL : null);
      if (y >= 74 || pz !== 72) {
        fillBox(g, x1, y, pz - 2, x1 + reach, y, pz + 2, isIron ? PAL.ironDark : PAL.basaltQuoin, isIron ? MAT_METAL : null);
      }
    }
  }

  // Riveted Cast-Iron Wall Armor Plates bolted to lower & upper wall bays (strong industrial relief)
  for (const [ya, yb] of [[24, 42], [78, 106]]) {
    for (const px of [31, 121]) {
      fillBox(g, px - 6, ya, z0 - 2, px + 6, yb, z0, PAL.ironPlate, MAT_METAL);
      fillBox(g, px - 6, ya, z1, px + 6, yb, z1 + 2, PAL.ironPlate, MAT_METAL);
    }
    for (const pz of [34, 110]) {
      fillBox(g, x0 - 2, ya, pz - 6, x0, yb, pz + 6, PAL.ironPlate, MAT_METAL);
    }
  }

  // South Chamfered Angular Industrial Entrance Archway (x = 62..90, y = 21..56, 1.75m x 2.25m)
  for (const px of [58, 94]) {
    fillBox(g, px - 3, 20, z1, px + 3, 62, z1 + 5, PAL.basaltQuoin);
    fillBox(g, px - 4, 60, z1, px + 4, 63, z1 + 6, PAL.ironDark, MAT_METAL);
  }
  clearBox(g, 62, 21, z1 - 5, 90, 48, z1 + 5);
  // Angular beveled dwarven arch top (trapezoidal vault y = 49..57)
  for (let dy = 0; dy <= 8; dy++) {
    clearBox(g, 62 + dy, 48 + dy, z1 - 5, 90 - dy, 48 + dy, z1 + 5);
  }
  // ArchitecturalRelief stepped entrance piers & recessed iron/bronze arch ring
  const frontStamp = wallFrame(g, 'front', z1);
  steppedPier(frontStamp, { center: 58, base: 20, spring: 60, half: 3, stone: PAINT_QUOIN, trim: PAINT_IRON });
  steppedPier(frontStamp, { center: 94, base: 20, spring: 60, half: 3, stone: PAINT_QUOIN, trim: PAINT_IRON });
  archRing(frontStamp, { center: 76, spring: 48, radius: 13, thickness: 3, depth: 4, stone: PAINT_IRON, joint: PAL.ironPlate, key: PAINT_BRONZE });
  // Heavy riveted-iron lintel beam & bronze forge crest above archway (y = 58..66)
  fillBox(g, 56, 58, z1 + 1, 96, 62, z1 + 5, PAL.ironDark, MAT_METAL);
  fillBox(g, 71, 59, z1 + 5, 81, 65, z1 + 6, PAL.bronzeBright, MAT_METAL);
  // East interior passage archway opening from Kiln Hall into East Ore Loading Shed (x = 129..136, z = 62..82, y = 21..54)
  clearBox(g, x1 - 5, 21, 62, x1 + 4, 54, 82);
  fillBox(g, x1 - 1, 54, 60, x1 + 3, 57, 84, PAL.ironDark, MAT_METAL);

  // Deep-Recessed Iron-Grated Industrial Sighting & Heat-Vent Slit Windows on all 4 facades (14 glassPanes)
  const kilnWindows = [
    // South upper loft windows
    { side: 'front', x: 31, z: z1, y0: 84, y1: 102, hw: 5 },
    { side: 'front', x: 64, z: z1, y0: 84, y1: 104, hw: 6 },
    { side: 'front', x: 88, z: z1, y0: 84, y1: 104, hw: 6 },
    { side: 'front', x: 121, z: z1, y0: 84, y1: 102, hw: 5 },
    // North ground & upper heat-vent slits
    { side: 'rear', x: 58, z: z0, y0: 84, y1: 102, hw: 6 },
    { side: 'rear', x: 94, z: z0, y0: 84, y1: 102, hw: 6 },
    { side: 'rear', x: 31, z: z0, y0: 50, y1: 66, hw: 4 },
    { side: 'rear', x: 121, z: z0, y0: 50, y1: 66, hw: 4 },
    // West ground & upper furnace-sighting windows
    { side: 'left', x: x0, z: 60, y0: 50, y1: 66, hw: 5 },
    { side: 'left', x: x0, z: 84, y0: 50, y1: 66, hw: 5 },
    { side: 'left', x: x0, z: 60, y0: 84, y1: 102, hw: 5 },
    { side: 'left', x: x0, z: 84, y0: 84, y1: 102, hw: 5 },
    // East upper loft windows above loading shed roof
    { side: 'right', x: x1, z: 60, y0: 86, y1: 102, hw: 5 },
    { side: 'right', x: x1, z: 84, y0: 86, y1: 102, hw: 5 },
  ];

  for (const w of kilnWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, w.y0, w.z - 5, w.x + w.hw, w.y1, w.z + 5);
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z - 1, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 4, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z - 1, w.x + w.hw + 2, w.y1 + 3, w.z + dir * 4, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(w.z - dir * 1.6)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xffa654,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 5, w.y0, w.z - w.hw, w.x + 5, w.y1, w.z + w.hw);
      fillBox(g, w.x - 1, w.y0 - 2, w.z - w.hw - 2, w.x + dir * 4, w.y0 - 1, w.z + w.hw + 2, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x - 1, w.y1 + 1, w.z - w.hw - 2, w.x + dir * 4, w.y1 + 3, w.z + w.hw + 2, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.6), toY((w.y0 + w.y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xffa654,
      }));
    }
  }

  // Fireproof Rust-Red & Ash-Grey Industrial Heat Curtains & Clan Iron Banners (`clothParts`)
  clothParts.push(
    Object.freeze({
      position: Object.freeze([toX(44), toY(94), toZ(z1 + 5.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.curtainRust,
      pin: 'top',
      amplitude: 0.05,
      phase: 0,
    }),
    Object.freeze({
      position: Object.freeze([toX(108), toY(94), toZ(z1 + 5.6)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.curtainRust,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.75,
    }),
    Object.freeze({
      position: Object.freeze([toX(135.5), toY(45), toZ(72)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.curtainAsh,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toX(76), toY(96), toZ(z0 - 4.4)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      tint: PAL.curtainRust,
      pin: 'top',
      amplitude: 0.05,
      phase: 2.2,
    })
  );
}

/**
 * 3. Twin Blazing Coke-Sintering Kilns, Twin Iron-Banded Chimneys (BOTH True Hollow Flues!) & Walkable Loft
 */
function buildTwinKilnsChimneysAndInterior(g) {
  // Floor 1 Iron-Beam Stoker Charging Loft Deck (y = 73..74)
  fillBox(g, 23, 73, 52, 129, FLOOR2_Y, 119, (x, y, z) =>
    y === 73 ? PAL.ironDark : ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorA : PAL.floorB),
    null);
  // Solid Basalt & Iron Staircase climbing from Floor 0 (y = 20) to Floor 1 Loft (y = 74) along West wall
  clearBox(g, 25, 73, 54, 41, 75, 84);
  for (let step = 0; step < 27; step++) {
    const sy = 21 + step * 2;
    const sz = 108 - Math.floor(step * 2.0);
    fillBox(g, 26, sy - 1, sz - 2, 39, sy, sz, PAL.basaltQuoin);
    fillBox(g, 40, sy, sz - 1, 41, sy + 11, sz, PAL.ironDark, MAT_METAL);
  }
  // Iron safety rail along Floor 1 kiln-charging edge (z = 52)
  fillBox(g, 42, 86, 52, 128, 88, 53, PAL.ironSteel, MAT_METAL);
  for (let rx = 44; rx <= 126; rx += 8) {
    fillBox(g, rx, 75, 52, rx + 1, 85, 53, PAL.ironDark, MAT_METAL);
  }

  // TWIN COLOSSAL COKE-SINTERING KILNS & TWIN IRON-BANDED SMOKESTACKS (centers x = 52 & x = 100, z = 36)
  for (const kx of [52, 100]) {
    // Heavy basalt lower furnace drum (y = 21..56, 32x28 footprint)
    fillBox(g, kx - 15, 21, 23, kx + 15, 56, 51, (x, y, z) =>
      (y === 44 || y === 55) ? PAL.ironDark : blockTone(PAL.basaltB, x, y, z, 0.05),
      null);
    // Open blazing arched coke-sintering furnace mouth facing South into Ground Hall (y = 22..44)
    clearBox(g, kx - 9, 22, 30, kx + 9, 44, 52);
    fillBox(g, kx - 8, 22, 31, kx + 8, 26, 46, PAL.fireDeep, MAT_LAMP);
    fillBox(g, kx - 6, 26, 33, kx + 6, 29, 44, PAL.fireMid, MAT_LAMP);
    fillBox(g, kx - 3, 29, 35, kx + 3, 31, 41, PAL.fireCore, MAT_LAMP);
    // Heavy forged-iron stoking grate bars across kiln mouth
    for (let gx = kx - 6; gx <= kx + 6; gx += 4) {
      fillBox(g, gx, 25, 49, gx, 38, 50, PAL.ironDark, MAT_METAL);
    }
    fillBox(g, kx - 10, 44, 49, kx + 10, 46, 52, PAL.bronzeDark, MAT_METAL);

    // Tapered Iron-Banded Basalt Chimney Smokestack rising cleanly above roof (y = 57..198)
    for (let y = 57; y <= 198; y++) {
      const r = y < 96 ? 11 : y < 146 ? 9 : 8;
      const isIronBand = (y - 60) % 14 === 0 || y === 196;
      const out = isIronBand ? 1 : 0;
      fillBox(g, kx - r - out, y, 36 - r - out, kx + r + out, y, 36 + r + out, (x, yy, z) =>
        isIronBand ? PAL.ironDark : blockTone(PAL.basaltA, x, yy, z, 0.05),
        isIronBand ? MAT_METAL : null);
    }
    // Iron spark-arrestor crown & 4 vent piers (y = 199..203)
    for (const [ox, oz] of [[kx - 7, 29], [kx + 5, 29], [kx - 7, 41], [kx + 5, 41]]) {
      fillBox(g, ox, 199, oz, ox + 2, 202, oz + 2, PAL.ironSteel, MAT_METAL);
    }
    fillBox(g, kx - 9, 203, 27, kx + 9, 204, 45, PAL.ironDark, MAT_METAL);

    // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from kiln throat (y = 42) right out chimney top (y = 202)!
    clearBox(g, kx - 4, 42, 32, kx + 4, 202, 40);
  }

  // Interior Ore-Crushing Anvil & Coke Stoking Rack on Floor 0
  fillBox(g, 92, 21, 84, 104, 32, 94, PAL.basaltQuoin);
  fillBox(g, 94, 33, 86, 102, 38, 92, PAL.ironSteel, MAT_METAL);
  fillBox(g, 52, 21, 90, 68, 30, 102, PAL.ironDark, MAT_METAL);
  fillBox(g, 54, 29, 92, 66, 33, 100, PAL.coalBlack);
}

/**
 * 4. Stepped Dwarven Basalt Roof, East Ore/Coke Loading Shed & Dry-Masonry Basalt Cooling Trough
 */
function buildRoofAndEastLoadingShed(g, glassPanes) {
  // Stepped Angular Basalt & Ribbed Iron-Plate Terrace Roof over Main Kiln Hall (x = 14..138, z = 16..128, y = 115..148)
  for (let tier = 0; tier < 6; tier++) {
    const ya = 115 + tier * 5;
    const yb = ya + 4;
    const inset = tier * 5;
    fillBox(g, 14 + inset, ya, 16 + inset, 138 - inset, yb, 128 - inset, (x, y, z) => {
      if (y === yb) return PAL.ironPlate;
      return (Math.floor(x / 6) % 2 === 0) ? PAL.roofDark : PAL.roofAlt;
    });
  }
  // Keep twin smokestack shafts & hollow flues completely clear through the stepped roof!
  for (const kx of [52, 100]) {
    clearBox(g, kx - 4, 114, 32, kx + 4, 152, 40);
  }
  // Heavy cast-iron roof crown ridge beam (y = 145..149)
  fillBox(g, 42, 145, 68, 110, 149, 76, PAL.ironDark, MAT_METAL);

  // East Wing Ore & Coke Loading Shed (x = 135..174, z = 24..118, y = 21..82)
  // Heavy riveted steel I-beam columns along East loading edge
  for (const cz of [28, 72, 114]) {
    fillBox(g, 168, 21, cz - 3, 174, 27, cz + 3, PAL.basaltQuoin);
    fillBox(g, 169, 28, cz - 2, 173, 74, cz + 2, PAL.ironDark, MAT_METAL);
    // Diagonal steel roof braces
    for (let s = 0; s < 10; s++) {
      fillBox(g, 168 - s, 60 + s, cz - 1, 169 - s, 62 + s, cz + 1, PAL.ironSteel, MAT_METAL);
    }
  }
  fillBox(g, 168, 70, 24, 174, 75, 118, PAL.ironDark, MAT_METAL);
  // Sloped Ribbed Iron-Plate Shed Canopy Roof (x = 134..176, z = 22..120, y = 72..88)
  for (let x = 134; x <= 176; x++) {
    const ry = 88 - Math.floor(((x - 134) / 42) * 16);
    for (let z = 22; z <= 120; z++) {
      const isRib = (z - 22) % 8 === 0;
      setVox(g, x, ry, z, isRib ? PAL.ironSteel : PAL.ironPlate, MAT_METAL);
      if (isRib) setVox(g, x, ry + 1, z, PAL.ironDark, MAT_METAL);
    }
  }

  // East Wing Industrial Ore & Coke Hopper Bins (x = 144..164, z = 32..56, y = 21..40)
  fillBox(g, 144, 21, 32, 164, 38, 56, PAL.ironDark, MAT_METAL);
  clearBox(g, 147, 25, 35, 161, 38, 53);
  fillBox(g, 147, 25, 35, 161, 34, 53, PAL.coalBlack);

  // Cantilevered Steel Chain-Hoist & Ore Bucket projecting East (kineticParts)
  fillBox(g, 170, 74, 70, 184, 77, 74, PAL.ironSteel, MAT_METAL);
  fillBox(g, 181, 56, 72, 182, 74, 72, PAL.ironDark, MAT_METAL);
  fillBox(g, 177, 46, 68, 185, 56, 76, PAL.bronzeDark, MAT_METAL);
  fillBox(g, 179, 53, 70, 183, 56, 74, PAL.coalBlack);

  // Dry-Masonry Basalt Ingot Cooling Trough (x = 144..166, z = 88..108, y = 21..35) — ZERO BAKED WATER VOXELS!
  fillBox(g, 144, 21, 88, 166, 35, 108, (x, y, z) =>
    y === 35 ? PAL.basaltLight : blockTone(PAL.basaltQuoin, x, y, z, 0.05));
  // 100% Dry Hollow Basalt Basin Cavity (floorY = y 25, rimY = y 35, ZERO water voxels!)
  clearBox(g, 147, 25, 91, 163, 35, 105);
  // Riveted iron exterior tension bands around cooling trough
  fillBox(g, 143, 28, 87, 167, 29, 88, PAL.ironDark, MAT_METAL);
  fillBox(g, 143, 28, 108, 167, 29, 109, PAL.ironDark, MAT_METAL);
  fillBox(g, 143, 28, 87, 144, 29, 109, PAL.ironDark, MAT_METAL);
  fillBox(g, 166, 28, 87, 167, 29, 109, PAL.ironDark, MAT_METAL);

  // Two Hanging Caged Industrial Miner Lanterns under East Loading Shed Eave (`glassPanes`)
  for (const lz of [46, 98]) {
    fillBox(g, 171, 65, lz, 171, 70, lz, PAL.ironDark, MAT_METAL);
    fillBox(g, 169, 63, lz - 2, 173, 64, lz + 2, PAL.ironDark, MAT_METAL);
    fillBox(g, 170, 59, lz - 1, 172, 62, lz + 1, PAL.fireCore, MAT_LAMP);
    fillBox(g, 169, 58, lz - 2, 173, 58, lz + 2, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(173.2), toY(60.5), toZ(lz)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      size: Object.freeze([+(4 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      tint: 0xffc978,
    }));
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys[0] = 'ashlar';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('ashlar', 1);
  const glassPanes = [];
  const clothParts = [];

  buildBasaltFoundation(g);
  buildKilnHallShell(g, glassPanes, clothParts);
  buildTwinKilnsChimneysAndInterior(g);
  buildRoofAndEastLoadingShed(g, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const kineticParts = Object.freeze([
    Object.freeze({
      id: 'east_hoist_ore_bucket',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(181.5), toY(74), toZ(72)]),
      axis: Object.freeze([0, 0, 1]),
      amplitudeRad: 0.06,
      frequencyHz: 0.38,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  // Shift vertex buffers directly by ORIGIN_Y so bufMinY aligns with bounds.min.y (< 0.01m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.155,"y":0.25,"z":0.1688},"yaw":3.1416},"contactLocal":{"position":{"x":-1.155,"y":0.25,"z":-0.5812},"yaw":3.1416},"exitLocal":{"position":{"x":-1.155,"y":0.25,"z":0.1688},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.155,"y":0.25,"z":0.0025},"yaw":3.1416},"contactLocal":{"position":{"x":1.155,"y":0.25,"z":-0.6975},"yaw":3.1416},"exitLocal":{"position":{"x":1.155,"y":0.25,"z":0.0025},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.525},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.675},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.525},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.725]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.155,0.25,-0.5812],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.155,0.25,-0.6975],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.675]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8,13.6125,8.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3408,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0064,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3408,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.0064,"z":0,"hx":2.1736,"hz":2.945,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.2136,"z":0,"hx":1.9664,"hz":2.945,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.0064,"z":0,"hx":2.1736,"hz":2.945,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":2.2136,"z":0,"hx":1.9664,"hz":2.945,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9196,0.25,0],[1.2304,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-0.9196,3.75,0],[1.2304,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.0064,0.25,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.2136,0.25,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.0064,3.75,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[2.2136,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.3408,"z":0,"hx":1.8392,"hz":2.945,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.8792,"z":0,"hx":2.3008,"hz":2.945,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.3408,"z":0,"hx":1.8392,"hz":2.945,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":1.8792,"z":0,"hx":2.3008,"hz":2.945,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.4212,0.25,0],[0.7288,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-1.4212,3.75,0],[0.7288,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.3408,0.25,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.8792,0.25,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.3408,3.75,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[1.8792,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_duergar_blackstone_kiln_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_duergar_blackstone_kiln_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
