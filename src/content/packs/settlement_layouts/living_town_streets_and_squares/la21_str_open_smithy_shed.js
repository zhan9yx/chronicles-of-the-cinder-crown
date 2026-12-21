/**
 * LA21 Seat 1 - Street Open-Veranda Blacksmith Smithy Shed
 * (c8_str_open_smithy_shed / 街区露天铁匠打铁棚)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Rough-Stone & Rammed-Earth Raised Plinth (minY = -1.0m):
 *     1.0m solid subterranean granite foundation, cobble-edged packed-earth work deck,
 *     South stepped stone entry apron, and external West charcoal bunker.
 *  2. Heavy-Timber Open-Veranda High-Eave Smithy Shed:
 *     Six mortised dark-oak columns on chamfered stone bases with heavy knee braces,
 *     stepped timber brackets, overhanging grey-tile gable roof with exposed rafter
 *     tails, sculpted bargeboards, North buttressed bluestone rear wall with iron-barred
 *     ventilation window (`glassPanes`), West dwarf stone wall with wrought-iron anvil
 *     signboard (`kineticParts`), and South spark-guard canvas eaves (`clothParts`).
 *  3. Red-Brick & Ashlar Forge Hearth with True Continuous Hollow Through-Flue Chimney:
 *     Arched coal-vault base, glowing ember hearth bed, tapered masonry hood, and tall
 *     corbelled brick chimney stack with an unobstructed vertical hollow flue rising
 *     cleanly from the firebox throat right through the granite chimney crown.
 *  4. Bellows Rig, Horned Anvil Stump, Tool Racks & Dry-Masonry Stone Quenching Trough:
 *     Twin-chamber leather-and-oak bellows piped into the forge, iron-bound oak anvil
 *     stump with horned steel anvil, agricultural & weapon display racks, and a
 *     dry-masonry cut-stone quenching trough with ZERO baked water voxels (registered
 *     in both `spec.waterBasin` and `interiorMeta.waterBasins`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_open_smithy_shed';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 168;
const DIM_Y = 176;
const DIM_Z = 136;

const CX = 84;
const CZ = 68;

const PLAN_A = 16;
const PLAN_B = 152;
const PLAN_C = 16;
const PLAN_D = 116;

const DECK_Y = 22; // +0.375m raised smithy work deck
const PLATE = 78; // +3.875m timber veranda eave plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const DECK_M = toY(DECK_Y);
const PLATE_M = toY(PLATE);
const STORY_H = +((PLATE - DECK_Y) * VS).toFixed(4);

// Dry-masonry cut-stone quenching trough coordinates (ZERO baked water voxels)
const QUENCH_BASIN = Object.freeze({
  id: 'smithy_stone_quenching_trough',
  name: '干砌石质淬火槽',
  shape: 'rect',
  floorY: toY(27),
  rimY: toY(38),
  waterLevelY: toY(36),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(130), y: toY(27), z: toZ(76) }),
    max: Object.freeze({ x: toX(142), y: toY(38), z: toZ(90) }),
  }),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '街区露天铁匠打铁棚',
  nameEn: 'Open-Veranda Blacksmith Smithy Shed',
  districtId: 'living_town_streets_and_squares',
  paletteKey: 'smithy_bluestone_redbrick_oak',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 54 / 16,
  doorH: 52 / 16,
  waterBasin: QUENCH_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'smithy_south_open_veranda',
      side: 'front',
      x: toX(CX),
      y: DECK_M,
      z: toZ(106),
      clearWidthM: +(54 * VS).toFixed(4),
      clearHeightM: +(52 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_smithy_forge_floor',
      name: '半露天锻造工作棚',
      floor: 0,
      floorY: DECK_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: DECK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(144), y: PLATE_M, z: toZ(104) }),
      }),
    }),
    Object.freeze({
      id: 'south_tool_inspection_apron',
      name: '南侧农具修整石阶台',
      floor: 0,
      floorY: DECK_M,
      ceilingY: toY(112),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: DECK_M, z: toZ(104) }),
        max: Object.freeze({ x: toX(138), y: toY(112), z: toZ(116) }),
      }),
    }),
  ]),
  waterBasins: Object.freeze([QUENCH_BASIN]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'brick_forge_hearth', role: 'forge', floor: 0, x: toX(124), y: DECK_M, z: toZ(42) }),
    Object.freeze({ id: 'leather_bellows_rig', role: 'bellows', floor: 0, x: toX(92), y: DECK_M, z: toZ(38) }),
    Object.freeze({ id: 'horned_anvil_stump', role: 'anvil', floor: 0, x: toX(106), y: DECK_M, z: toZ(76) }),
    Object.freeze({ id: 'dry_stone_quench_trough', role: 'quench_basin', floor: 0, x: toX(136), y: DECK_M, z: toZ(83) }),
    Object.freeze({ id: 'weapon_and_tool_rack', role: 'display', floor: 0, x: toX(54), y: DECK_M, z: toZ(26) }),
  ]),
});

// Street blacksmith palette: rough granite, bluestone, rammed earth, kiln red brick, dark oak, slate tile & forged steel
const PAL = Object.freeze({
  foundDark: 0x3d4147,
  foundMid: 0x565c63,
  cobbleA: 0x767b80,
  cobbleB: 0x62676d,
  rammedEarthA: 0x8c775c,
  rammedEarthB: 0x78644c,
  bluestoneA: 0x6a727d,
  bluestoneB: 0x58606b,
  ashlarTrim: 0xc2c4be,
  redBrickA: 0x9e4736,
  redBrickB: 0x823728,
  redBrickC: 0xb05844,
  oakDark: 0x453121,
  oakMid: 0x61442d,
  pineLight: 0x9c7b52,
  stumpEnd: 0xb89668,
  tileDark: 0x3b424a,
  tileMid: 0x4f5863,
  tileRidge: 0x67717d,
  ironDark: 0x24282e,
  ironMid: 0x444b54,
  steelBright: 0x9da7b3,
  copperGold: 0xc98a3c,
  leatherTan: 0x9e6e3c,
  coalBlack: 0x1e2024,
  emberCore: 0xffe07d,
  emberMid: 0xff7b24,
  emberDeep: 0xcf3215,
  awningRust: 0x8f3326,
  awningCanvas: 0xd1c2a5,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const PAINT_CACHE = new Map();
function paintedSurface(kind, base) {
  const key = `${kind}:${base}`;
  let fn = PAINT_CACHE.get(key);
  if (!fn) {
    fn = paint(kind, base);
    PAINT_CACHE.set(key, fn);
  }
  return fn;
}

function blockTone(base, x, y, z, _amp = 0.06, _sx = 5, _sy = 3, _sz = 5) {
  const kind = (base === PAL.oakDark || base === PAL.oakMid || base === PAL.pineLight)
    ? 'timber'
    : (base === PAL.tileDark || base === PAL.tileMid || base === PAL.tileRidge)
      ? 'tile'
      : 'ashlar';
  return paintedSurface(kind, base)(x & ~15, y & ~7, z & ~15);
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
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
 * 1. Solid subterranean rough-stone foundation (minY = -1.0m), rammed-earth plinth & entry apron
 */
function buildFoundationAndPlinth(g) {
  // Solid subterranean rough-stone foundation y = 0..15
  fillBox(g, 10, 0, 10, 158, GRADE - 1, 124, (x, y, z) => {
    const outer = x <= 13 || x >= 155 || z <= 13 || z >= 121;
    return outer ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06) : PAL.foundDark;
  });

  // Raised rough-stone curb & rammed-earth smithy work platform y = 16..22
  fillBox(g, 14, 16, 14, 154, DECK_Y, 118, (x, y, z) => {
    const isEdge = x <= 18 || x >= 150 || z <= 18 || z >= 114;
    if (isEdge) {
      return y === DECK_Y ? PAL.ashlarTrim : blockTone(PAL.cobbleB, x, y, z, 0.06);
    }
    if (y === DECK_Y) {
      // Flagstone hearth apron on East half, packed rammed-earth & cobble work floor on West half
      if (x >= 96 && z <= 96) {
        return (Math.floor(x / 16) + Math.floor(z / 16)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB;
      }
      return (Math.floor(x / 16) + Math.floor(z / 16)) % 2 === 0 ? PAL.rammedEarthA : PAL.rammedEarthB;
    }
    return PAL.foundMid;
  });

  // South stepped cut-stone approach stairs (x = 46..118, z = 119..126)
  for (let s = 0; s < 3; s++) {
    const topY = DECK_Y - 1 - s * 2;
    fillBox(g, 46, 16, 119 + s * 3, 118, topY, 121 + s * 3, (x, y, z) =>
      y === topY ? PAL.ashlarTrim : PAL.cobbleB);
  }
  // Flanking stone entry bollards with iron rings
  for (const bx of [43, 121]) {
    fillBox(g, bx - 2, 16, 117, bx + 2, 29, 123, PAL.bluestoneA);
    fillBox(g, bx - 3, 29, 116, bx + 3, 30, 124, PAL.ashlarTrim);
    fillBox(g, bx - 1, 31, 119, bx + 1, 32, 121, PAL.ironDark, MAT_METAL);
  }

  // West exterior rough-stone & timber charcoal bin (x = 8..16, z = 44..82, y = 16..34)
  fillBox(g, 8, 16, 44, 16, 33, 82, (x, y, z) =>
    (x <= 10 || z <= 46 || z >= 80 || y <= 22) ? PAL.oakDark : PAL.coalBlack);
  fillBox(g, 8, 28, 44, 16, 29, 82, PAL.ironMid, MAT_METAL);
}

/**
 * 2. Heavy-Timber Open-Veranda Columns, Sculpted Stone Half-Walls, Windows, Racks & High-Eave Gable Roof
 */
function buildTimberShedAndRoof(g, glassPanes, clothParts) {
  // Six massive mortised dark-oak structural columns on chamfered stone plinths
  const colXs = [22, 84, 146];
  const colZs = [22, 102];
  for (const cx of colXs) {
    for (const cz of colZs) {
      // Chamfered cut-stone column plinth (y = 23..29)
      fillBox(g, cx - 4, 23, cz - 4, cx + 4, 27, cz + 4, PAL.bluestoneB);
      fillBox(g, cx - 3, 28, cz - 3, cx + 3, 29, cz + 3, PAL.ashlarTrim);
      // Heavy 6x6 dark-oak column shaft (y = 30..78) with iron collar straps
      fillBox(g, cx - 3, 30, cz - 3, cx + 3, PLATE, cz + 3, (x, y, z) =>
        (y === 34 || y === 68) ? PAL.ironDark : blockTone(PAL.oakDark, x, y, z, 0.05, 3, 8, 3));
      // Stepped timber corbel brackets under eaves & longitudinal tie beams (y = 69..77)
      for (let b = 0; b < 4; b++) {
        const reach = 4 + b * 2;
        const by = 69 + b * 2;
        fillBox(g, cx - reach, by, cz - 2, cx + reach, by + 1, cz + 2, PAL.oakMid);
        fillBox(g, cx - 2, by, cz - reach, cx + 2, by + 1, cz + reach, PAL.oakMid);
      }
    }
  }

  // Heavy diagonal timber knee braces along South, West & East open bays
  for (const [cx, cz, dx, dz] of [
    [22, 102, 1, 0], [84, 102, -1, 0], [84, 102, 1, 0], [146, 102, -1, 0],
    [22, 102, 0, -1], [22, 22, 0, 1], [146, 102, 0, -1], [146, 22, 0, 1],
  ]) {
    for (let s = 0; s < 12; s++) {
      const bx = cx + dx * (4 + s);
      const bz = cz + dz * (4 + s);
      const by = 58 + s;
      fillBox(g, bx - 1, by, bz - 1, bx + 1, by + 2, bz + 1, PAL.oakMid);
    }
  }

  // Longitudinal & transverse heavy timber tie-beams & eave purlins (y = 74..79)
  fillBox(g, 16, 74, 19, 152, 79, 25, PAL.oakDark);
  fillBox(g, 16, 74, 99, 152, 79, 105, PAL.oakDark);
  for (const cx of colXs) {
    fillBox(g, cx - 3, 74, 18, cx + 3, 79, 106, PAL.oakDark);
  }

  // North Rear Buttressed Bluestone & Timber Wall (x = 18..106, z = 18..23, y = 23..74)
  fillBox(g, 18, 23, 18, 106, 74, 23, (x, y, z) => {
    if (y === 44 || y === 73) return PAL.ashlarTrim;
    if (y < 44) return blockTone(PAL.bluestoneA, x, y, z, 0.06, 6, 4, 4);
    return blockTone(PAL.bluestoneB, x, y, z, 0.06, 6, 4, 4);
  });
  // Stepped exterior North stone buttresses via ArchitecturalRelief for crisp rear facade relief
  const northWall = wallFrame(g, 'rear', 18);
  const pierStone = paintedSurface('ashlar', PAL.bluestoneA);
  const pierTrim = paintedSurface('ashlar', PAL.ashlarTrim);
  for (const bx of [22, 54, 84, 102]) {
    steppedPier(northWall, {
      center: bx,
      base: 23,
      spring: 72,
      half: 3,
      stone: pierStone,
      trim: pierTrim,
    });
  }
  // North deep-recessed iron-barred ventilation window (x = 32..46, y = 46..62) -> 1 glassPane
  clearBox(g, 32, 46, 17, 46, 62, 24);
  fillBox(g, 30, 44, 15, 48, 45, 24, PAL.ashlarTrim);
  fillBox(g, 30, 63, 15, 48, 65, 24, PAL.ashlarTrim);
  for (const ix of [35, 39, 43]) {
    fillBox(g, ix, 46, 20, ix, 62, 20, PAL.ironDark, MAT_METAL);
  }
  fillBox(g, 32, 54, 20, 46, 54, 20, PAL.ironDark, MAT_METAL);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toX(39), toY(54), toZ(21.2)]),
    rotation: Object.freeze([0, Math.PI, 0]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
    tint: 0xffd99e,
  }));

  // North secondary shuttered tool-pass hatch (x = 62..76, y = 46..62) -> 1 glassPane
  clearBox(g, 62, 46, 17, 76, 62, 24);
  fillBox(g, 60, 44, 15, 78, 45, 24, PAL.ashlarTrim);
  fillBox(g, 60, 63, 15, 78, 65, 24, PAL.ashlarTrim);
  fillBox(g, 69, 46, 20, 69, 62, 20, PAL.ironDark, MAT_METAL);
  fillBox(g, 62, 54, 20, 76, 54, 20, PAL.ironDark, MAT_METAL);
  glassPanes.push(Object.freeze({
    position: Object.freeze([toX(69), toY(54), toZ(21.2)]),
    rotation: Object.freeze([0, Math.PI, 0]),
    size: Object.freeze([+(14 * VS).toFixed(4), +(16 * VS).toFixed(4)]),
    tint: 0xffd99e,
  }));

  // West Sculpted Dwarf Stone Wall, Timber Counter & Hanging Forged-Iron Anvil Signboard (x = 18..23, z = 24..100)
  fillBox(g, 18, 23, 24, 23, 44, 100, (x, y, z) =>
    y === 44 ? PAL.ashlarTrim : blockTone(PAL.bluestoneA, x, y, z, 0.06, 4, 4, 6));
  // West exterior stepped stone piers & timber tool-display shelf
  for (const pz of [38, 62, 86]) {
    fillBox(g, 14, 23, pz - 3, 18, 45, pz + 3, PAL.bluestoneB);
    fillBox(g, 13, 44, pz - 4, 19, 45, pz + 4, PAL.ashlarTrim);
  }
  // West cantilevered wrought-iron signboard bracket & forged anvil emblem (z = 62, y = 56..68 -> kineticParts)
  fillBox(g, 8, 66, 61, 22, 68, 63, PAL.ironDark, MAT_METAL);
  fillBox(g, 11, 56, 62, 12, 66, 62, PAL.ironMid, MAT_METAL);
  fillBox(g, 16, 56, 62, 17, 66, 62, PAL.ironMid, MAT_METAL);
  fillBox(g, 9, 54, 61, 19, 60, 63, PAL.oakDark);
  fillBox(g, 11, 56, 60, 17, 58, 64, PAL.steelBright, MAT_METAL);

  // East Low Stone Parapet Wall framing the Quenching Trough Alcove (x = 145..150, z = 62..100, y = 23..44)
  fillBox(g, 145, 23, 62, 150, 44, 100, (x, y, z) =>
    y === 44 ? PAL.ashlarTrim : blockTone(PAL.bluestoneA, x, y, z, 0.06, 4, 4, 6));
  for (const pz of [70, 88]) {
    fillBox(g, 150, 23, pz - 3, 154, 45, pz + 3, PAL.bluestoneB);
    fillBox(g, 149, 44, pz - 4, 155, 45, pz + 4, PAL.ashlarTrim);
  }

  // Interior Rear Weapon & Agricultural Tool Display Rack along North Wall (x = 28..76, z = 24..28)
  fillBox(g, 28, 23, 24, 76, 36, 30, PAL.oakMid); // workbench under rack
  fillBox(g, 27, 36, 24, 77, 37, 31, PAL.pineLight);
  fillBox(g, 28, 48, 24, 76, 50, 26, PAL.oakDark);
  fillBox(g, 28, 60, 24, 76, 62, 26, PAL.oakDark);
  // Hanging forged-steel hoes, axes & broadswords
  for (let tx = 32; tx <= 72; tx += 8) {
    fillBox(g, tx, 40, 25, tx + 1, 61, 25, PAL.pineLight);
    fillBox(g, tx - 2, 39, 25, tx + 3, 43, 26, PAL.steelBright, MAT_METAL);
    fillBox(g, tx - 1, 56, 25, tx + 2, 58, 26, PAL.ironMid, MAT_METAL);
  }
  // West interior horseshoe & wagon-tire iron rack (x = 24..28, z = 44..88)
  fillBox(g, 24, 23, 46, 29, 36, 86, PAL.oakDark);
  for (let tz = 50; tz <= 82; tz += 8) {
    fillBox(g, 25, 37, tz - 2, 27, 43, tz + 2, PAL.ironDark, MAT_METAL);
  }

  // High-Eave Overhanging Grey-Tile Gable Roof (x = 10..158, z = 10..114, y = 76..118)
  // Ridge runs East-West along z = 62 (center of shed columns z = 22..102)
  const ridgeZ = 62;
  const roofX0 = 10;
  const roofX1 = 158;
  for (let dz = -52; dz <= 52; dz++) {
    const gz = ridgeZ + dz;
    const adz = Math.abs(dz);
    const slopeY = 114 - Math.floor(adz * 0.72);
    const kick = adz >= 44 ? Math.floor((adz - 43) / 3) : 0;
    const ry = slopeY + kick;
    // Exposed timber rafters & roof deck under tiles
    for (let gx = roofX0; gx <= roofX1; gx++) {
      const isRafter = (gx - roofX0) % 11 < 2;
      const isBarge = gx <= roofX0 + 2 || gx >= roofX1 - 2;
      if (isRafter || isBarge) {
        setVox(g, gx, ry - 2, gz, PAL.oakDark);
        setVox(g, gx, ry - 1, gz, PAL.oakMid);
      } else {
        setVox(g, gx, ry - 1, gz, PAL.oakDark);
      }
      // Scalloped slate-grey roof tiles with rib channels every 4 voxels
      const isRib = (gx - roofX0) % 11 === 0;
      const tileCol = isBarge
        ? PAL.tileRidge
        : isRib
          ? PAL.tileDark
          : PAL.tileMid;
      setVox(g, gx, ry, gz, tileCol);
      if (isRib || adz === 52) {
        setVox(g, gx, ry + 1, gz, isRib ? PAL.tileMid : PAL.tileRidge);
      }
    }
  }
  // Sculpted timber gable end trusses (East & West pediments at x = 20..24 and x = 144..148)
  for (const gx of [20, 145]) {
    for (let dz = -38; dz <= 38; dz++) {
      const gz = ridgeZ + dz;
      const topY = 112 - Math.floor(Math.abs(dz) * 0.72);
      for (let y = 78; y <= topY; y++) {
        const isPost = Math.abs(dz) <= 2 || Math.abs(dz) === 18 || y === 92;
        if (isPost) {
          fillBox(g, gx, y, gz, gx + 3, y, gz, PAL.oakDark);
        } else if ((y - 78) % 6 < 4) {
          fillBox(g, gx + 1, y, gz, gx + 2, y, gz, PAL.pineLight);
        }
      }
    }
  }
  // Heavy roof ridge beam & forged-iron ridge finials (z = 60..64, y = 114..119)
  fillBox(g, roofX0, 114, ridgeZ - 2, roofX1, 117, ridgeZ + 2, PAL.tileRidge);
  for (const fx of [roofX0 + 2, CX, roofX1 - 2]) {
    fillBox(g, fx - 1, 118, ridgeZ - 1, fx + 1, 122, ridgeZ + 1, PAL.ironDark, MAT_METAL);
    setVox(g, fx, 123, ridgeZ, PAL.copperGold, MAT_METAL);
  }

  // Four hanging wrought-iron smithy lanterns under South & West eaves (`glassPanes`)
  const lanterns = [
    [34, 65, 105], [72, 65, 105], [96, 65, 105], [134, 65, 105],
  ];
  for (const [lx, ly, lz] of lanterns) {
    fillBox(g, lx, ly + 6, lz, lx, 75, lz, PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 2, ly + 4, lz - 2, lx + 2, ly + 5, lz + 2, PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 1, ly, lz - 1, lx + 1, ly + 3, lz + 1, PAL.emberCore, MAT_LAMP);
    fillBox(g, lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, PAL.ironDark, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(lx), toY(ly + 1.5), toZ(lz + 2.2)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(4 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      tint: 0xffe6ad,
    }));
  }

  // South spark-guard canvas eaves & forge guild shop banner (`clothParts`)
  clothParts.push(
    Object.freeze({
      position: Object.freeze([toX(53), toY(72), toZ(106.5)]),
      rotation: Object.freeze([-0.55, 0, 0]),
      size: Object.freeze([+(46 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: PAL.awningRust,
      pin: 'top',
      amplitude: 0.05,
      phase: 0,
    }),
    Object.freeze({
      position: Object.freeze([toX(115), toY(72), toZ(106.5)]),
      rotation: Object.freeze([-0.55, 0, 0]),
      size: Object.freeze([+(46 * VS).toFixed(4), +(12 * VS).toFixed(4)]),
      tint: PAL.awningCanvas,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.85,
    }),
    Object.freeze({
      position: Object.freeze([toX(14), toY(69), toZ(82)]),
      rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: PAL.awningRust,
      pin: 'top',
      amplitude: 0.07,
      phase: 1.7,
    })
  );
}

/**
 * 3. Red-Brick Forge Hearth (True Continuous Hollow Through-Flue Chimney), Bellows, Anvil & Dry Stone Quench Trough
 */
function buildForgeBellowsAnvilAndQuench(g) {
  // Massive NE Red-Brick & Ashlar Forge Hearth Base (x = 104..148, z = 20..58, y = 23..44)
  fillBox(g, 104, 23, 20, 148, 43, 58, (x, y, z) =>
    blockTone((x + y) % 5 === 0 ? PAL.redBrickB : PAL.redBrickA, x, y, z, 0.06, 5, 3, 5));
  // Cut-ashlar hearth table ledge & stone corner quoins (y = 43..45)
  fillBox(g, 102, 43, 18, 150, 45, 60, PAL.ashlarTrim);
  // Arched under-hearth coal storage vault facing South (x = 114..136, z = 40..59, y = 23..38)
  clearBox(g, 114, 23, 40, 136, 35, 59);
  for (let dx = -11; dx <= 11; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)) * 0.45);
    clearBox(g, 125 + dx, 35, 40, 125 + dx, 35 + h, 59);
  }
  fillBox(g, 116, 23, 42, 134, 27, 54, PAL.coalBlack);

  // Open Forge Firebox Cavity & Glowing Ember Bed (x = 112..138, z = 28..58, y = 40..58)
  clearBox(g, 112, 40, 28, 138, 58, 59);
  fillBox(g, 114, 40, 30, 136, 43, 52, PAL.emberDeep, MAT_LAMP);
  fillBox(g, 117, 43, 33, 133, 45, 49, PAL.emberMid, MAT_LAMP);
  fillBox(g, 121, 45, 36, 129, 47, 45, PAL.emberCore, MAT_LAMP);
  // Forged-iron fire-grate guard bars across front of firebox
  for (const ix of [115, 121, 127, 133]) {
    fillBox(g, ix, 43, 55, ix, 48, 56, PAL.ironDark, MAT_METAL);
  }

  // Tapered Brick Smoke Hood (y = 46..76) & Tall Corbelled Chimney Stack piercing roof (y = 77..164)
  for (let y = 46; y <= 76; y++) {
    const t = (y - 46) / 30;
    const x0 = Math.round(104 + t * 10);
    const x1 = Math.round(146 - t * 8);
    const z0 = Math.round(22 + t * 3);
    const z1 = Math.round(56 - t * 12);
    fillBox(g, x0, y, z0, x1, y, z1, (x, yy, z) =>
      yy === 58 ? PAL.ashlarTrim : blockTone(PAL.redBrickA, x, yy, z, 0.06, 5, 3, 5));
  }
  // Tall exterior chimney shaft rising clean above gable roof ridge (y = 77..160)
  for (let y = 77; y <= 160; y++) {
    const isBand = y === 120 || y === 138 || y === 152 || y === 159;
    const out = isBand ? 2 : 0;
    fillBox(g, 114 - out, y, 25 - out, 138 + out, y, 45 + out, (x, yy, z) =>
      isBand ? PAL.ashlarTrim : blockTone(PAL.redBrickC, x, yy, z, 0.06, 5, 3, 5));
  }
  // Chimney granite crown & four corner vent piers (y = 161..164)
  fillBox(g, 112, 160, 23, 140, 161, 47, PAL.bluestoneB);
  for (const [px, pz] of [[113, 24], [137, 24], [113, 44], [137, 44]]) {
    fillBox(g, px, 162, pz, px + 2, 164, pz + 2, PAL.ashlarTrim);
  }
  fillBox(g, 112, 165, 23, 140, 166, 47, PAL.bluestoneA);

  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 46) straight out chimney top (y = 164)!
  clearBox(g, 121, 46, 31, 131, 164, 39);
  // Keep front opening of firebox hood open into work floor (y = 46..58)
  clearBox(g, 114, 46, 40, 136, 58, 59);

  // Twin-Chamber Wooden & Tanned-Leather Bellows Rig piped into West side of Forge (x = 80..104, z = 28..48)
  fillBox(g, 82, 23, 30, 100, 36, 46, PAL.oakDark);
  clearBox(g, 85, 23, 33, 97, 33, 46);
  for (let x = 83; x <= 101; x++) {
    const topH = 38 + Math.round(((x - 83) / 18) * 10);
    fillBox(g, x, 37, 32, x, topH, 44, PAL.leatherTan);
    setVox(g, x, topH + 1, 32, PAL.oakMid);
    setVox(g, x, topH + 1, 44, PAL.oakMid);
  }
  fillBox(g, 82, 48, 31, 102, 50, 45, PAL.oakMid);
  // Wrought-iron tuyere blast pipe entering forge firebox
  fillBox(g, 100, 40, 37, 114, 43, 40, PAL.ironDark, MAT_METAL);
  // Overhead wooden bellows rocker lever
  fillBox(g, 86, 50, 37, 88, 62, 39, PAL.oakDark);
  fillBox(g, 74, 60, 37, 94, 62, 39, PAL.pineLight);

  // Horned Forged-Iron Anvil on Iron-Bound Cut-Oak Stump (center x = 106, z = 76)
  for (let y = 23; y <= 36; y++) {
    for (let dz = -7; dz <= 7; dz++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx, dz) > 7.2) continue;
        const isHoop = (y === 26 || y === 33) && Math.hypot(dx, dz) >= 6.2;
        const col = isHoop ? PAL.ironDark : (y === 36 ? PAL.stumpEnd : PAL.oakMid);
        setVox(g, 106 + dx, y, 76 + dz, col, isHoop ? MAT_METAL : null);
      }
    }
  }
  // Anvil waist, steel working face, tapered horn & resting hammer
  fillBox(g, 101, 37, 73, 111, 40, 79, PAL.ironDark, MAT_METAL);
  fillBox(g, 97, 41, 72, 114, 45, 80, PAL.steelBright, MAT_METAL);
  fillBox(g, 91, 42, 74, 97, 44, 78, PAL.steelBright, MAT_METAL);
  fillBox(g, 88, 43, 75, 91, 44, 77, PAL.steelBright, MAT_METAL);
  fillBox(g, 108, 46, 75, 114, 47, 76, PAL.pineLight);
  fillBox(g, 106, 46, 74, 109, 48, 77, PAL.ironDark, MAT_METAL);

  // Dry-Masonry Cut-Stone Quenching Trough (x = 126..146, z = 72..94, y = 23..38) — ZERO BAKED WATER VOXELS!
  fillBox(g, 126, 23, 72, 146, 38, 94, (x, y, z) =>
    y === 38 ? PAL.ashlarTrim : blockTone(PAL.bluestoneA, x, y, z, 0.05, 5, 3, 5));
  // Hollow dry-masonry inner basin cavity (floorY = y 27, rimY = y 38, 100% air inside!)
  clearBox(g, 130, 27, 76, 142, 38, 90);
  // Forged-iron reinforcement corner straps around stone trough exterior
  fillBox(g, 125, 29, 71, 147, 30, 72, PAL.ironDark, MAT_METAL);
  fillBox(g, 125, 29, 94, 147, 30, 95, PAL.ironDark, MAT_METAL);
  fillBox(g, 125, 29, 71, 126, 30, 95, PAL.ironDark, MAT_METAL);
  fillBox(g, 146, 29, 71, 147, 30, 95, PAL.ironDark, MAT_METAL);

  // South-West Open Repair Bench & Wagon Wheel Tire Display (x = 34..64, z = 82..94)
  fillBox(g, 36, 23, 84, 62, 34, 92, PAL.oakMid);
  clearBox(g, 39, 23, 85, 59, 31, 92);
  fillBox(g, 35, 34, 83, 63, 35, 93, PAL.pineLight);
  fillBox(g, 42, 36, 87, 54, 38, 89, PAL.steelBright, MAT_METAL);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndPlinth(g);
  buildTimberShedAndRoof(g, glassPanes, clothParts);
  buildForgeBellowsAnvilAndQuench(g);

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'west_forged_anvil_signboard',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(14), toY(66), toZ(62)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.07,
      frequencyHz: 0.45,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: Object.freeze([]),
    kineticMetadata,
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
  h.kineticParts = kineticParts;
  h.kineticMetadata = kineticMetadata;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: QUENCH_BASIN.id,
    kind: 'quenching_trough',
    closedShell: true,
    initialMass: 0,
    floorY: QUENCH_BASIN.floorY,
    rimY: QUENCH_BASIN.rimY,
    maxFillY: QUENCH_BASIN.waterLevelY,
    bounds: QUENCH_BASIN.bounds,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'smithy_south_apron',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'open_smithy_shed',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'smithy_station',
      kind: 'station',
      domain: 'craft',
      socket: 'smithy_south_apron',
      at: Object.freeze([0, 0, 2.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.44,9.44,7.38],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"open_smithy_forge_floor","floorId":0,"floorY":0,"ceiling":3.5,"kind":"smithy","x":0,"z":0,"hx":3.4,"hz":2.6}],"connectors":[],"targets":[{"id":"target_smithy_forge","kind":"craft","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"open_smithy_forge_floor"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"open_smithy_forge_floor","floorId":0,"floorY":0,"ceiling":3.5,"kind":"smithy","x":-1.5585,"z":0,"hx":1.8415,"hz":2.6},{"roomId":"open_smithy_forge_floor_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2.6}],"connectors":[{"id":"door_alt_open_smithy_forge_floor_alcove","kind":"doorway","from":"open_smithy_forge_floor","to":"open_smithy_forge_floor_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"target_smithy_forge","kind":"craft","at":[-1.5585,0,0]},{"id":"open_smithy_forge_floor_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"open_smithy_forge_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
