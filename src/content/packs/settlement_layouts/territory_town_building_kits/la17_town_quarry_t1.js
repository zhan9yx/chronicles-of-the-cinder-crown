/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_quarry_t1.js
 * Session 4 LA17 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c7_town_quarry_t1` (Open-Cut Rubble Quarry Post / 采石石匠坊一阶)
 *
 * Tier-1 Frontier Territory Stone Quarry & Masonry Workshop:
 *  1. Heavy Stepped Granite Quarry Plinth (`minY = -1.0m`): solid granite sub-grade footing
 *     descending continuously to `gy = 0`, shifted cleanly via direct `object3D.buffers[i].positions`
 *     Y-offset (`groundOffsetY = 0`, `bufMinY === bounds.min.y`).
 *  2. West Open-Cut Quarry Bench & 6-Connected Cantilevered Timber Derrick Crane (`x = 4..28`):
 *     stepped rock-cut quarry terrace with forged-iron splitting wedges, counterweight stone anchor,
 *     heavy-timber A-frame legs, diagonal back-stay, southward cantilevered jib boom, forged-iron
 *     pulley sheave, continuous hoisting chain, iron lifting caliper, and suspended dressed granite
 *     ashlar block hovering above a timber stone sledge (100% 6-connected, zero floating voxels).
 *  3. Open-Air Stonecutting & Dressing Shed (`x = 28..94`): stone-shoed rough-hewn oak posts
 *     under a pitched slate-and-shingle gable roof with exposed trusses, central mason's banker
 *     bench with half-dressed stone block and iron chisels, stepped cut-stone ashlar stacks,
 *     quarry windbreak wall with `steppedPier` pilasters and blind relieving arches, work lanterns,
 *     and canvas dust curtains.
 *  4. Attached Rough-Stone Mason's Tool Cabin (`x = 94..144`): walkable through-connection from
 *     the cutting shed, `archRing` stone-arched front doorway, deep-recessed shuttered mullioned
 *     windows (`12 glassPanes`), east-wall stone corbelled tool-rack canopy and recessed masonry
 *     bays, quench barrel, tool rack, and a mason's chisel-tempering small forge with a TRUE
 *     UNOBSTRUCTED VERTICAL FLUE rising cleanly out the chimney mouth (`interiorMeta.forge`,
 *     `interiorMeta.smokeFlue`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_quarry_t1';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 168;
const DIM_Y = 144;
const DIM_Z = 128;

const PLAN_A = 28;
const PLAN_B = 144;
const PLAN_C = 24;
const PLAN_D = 104;
const MID_X = 86;
const MID_Z = 64;
const CABIN_SPLIT_X = 94;

const FLOOR_1_Y = 18; // +0.125m dressed flagstone quarry work deck
const PLATE = 72; // +3.50m eaves plate

// Unobstructed mason's chisel-tempering forge chimney flue (rear-east cabin wall)
const FORGE_FLUE = Object.freeze({ x0: 123, x1: 127, z0: 29, z1: 33, topY: 132 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const STORY1_H = +((PLATE - FLOOR_1_Y) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '采石石匠坊一阶',
  nameEn: 'Open-Cut Rubble Quarry Post',
  buildingRole: 'territory_quarry_t1',
  tier: 1,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 38 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'west_quarry_yard_entry',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(MID_Z),
      clearWidthM: +(44 * VS).toFixed(4),
      clearHeightM: +(46 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'front_stonecutting_bay',
      side: 'front',
      x: toX(60),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(56 * VS).toFixed(4),
      clearHeightM: +(46 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'front_mason_cabin_door',
      side: 'front',
      x: toX(119),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  forge: Object.freeze({
    id: 'mason_chisel_tempering_forge',
    hearthCenter: Object.freeze({ x: toX(125), y: toY(27), z: toZ(35) }),
  }),
  smokeFlue: Object.freeze({
    id: 'forge_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(125), y: toY(27), z: toZ(31) }),
    outlet: Object.freeze({ x: toX(125), y: toY(FORGE_FLUE.topY), z: toZ(31) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(FORGE_FLUE.x0), y: toY(24), z: toZ(FORGE_FLUE.z0) }),
      max: Object.freeze({ x: toX(FORGE_FLUE.x1), y: toY(FORGE_FLUE.topY), z: toZ(FORGE_FLUE.z1) }),
    }),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'open_stonecutting_shed',
      name: '半露天凿石切块棚',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(92), y: toY(PLATE), z: toZ(100) }),
      }),
    }),
    Object.freeze({
      id: 'mason_tool_cabin',
      name: '粗石石匠工具屋',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(98), y: FLOOR1_M, z: toZ(36) }),
        max: Object.freeze({ x: toX(140), y: toY(PLATE), z: toZ(100) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_derrick_loading_yard', role: 'crane_yard', x: toX(14), y: FLOOR1_M, z: toZ(91) }),
    Object.freeze({ id: 'mason_banker_bench', role: 'workbench', x: toX(64), y: FLOOR1_M, z: toZ(54) }),
    Object.freeze({ id: 'mason_tool_bench', role: 'workbench', x: toX(132), y: FLOOR1_M, z: toZ(68) }),
  ]),
});

// Frontier Territory Stone Quarry & Masonry Workshop Palette
const PAL = Object.freeze({
  graniteDeep: paint('ashlar', 0x3f434a),
  graniteMid: paint('ashlar', 0x626770),
  graniteLight: paint('ashlar', 0x848992),
  graniteCap: paint('ashlar', 0xa2a6ad),
  ashlarFresh: paint('ashlar', 0xb5b8bd),
  stoneDust: paint('plaster', 0xc9c6bd),
  mortarPlaster: paint('plaster', 0xd4cbb8),
  mortarShade: paint('plaster', 0xbcb29d),
  oakDark: paint('timber', 0x4c3420),
  oakMid: paint('timber', 0x6e4b2d),
  oakLight: paint('timber', 0x916741),
  plankWarm: paint('timber', 0xad7f52),
  slateRoofA: paint('tile', 0x565c66),
  slateRoofB: paint('tile', 0x464c56),
  slateRidge: paint('tile', 0x343942),
  guildOchre: 0xb57b2a,
  guildSlate: 0x3b536b,
  canvasDust: 0xcfc4aa,
  ironDark: paint('metal', 0x2b3038),
  ironMid: paint('metal', 0x4d5561),
  steelEdge: paint('metal', 0x8e99a8),
  brassRing: paint('metal', 0xb88b3a),
  emberGlow: 0xff7b24,
  lampGlow: 0xfff0c2,
});

function quarryGranite(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.graniteDeep;
  if (h === 1) return PAL.graniteMid;
  return PAL.graniteLight;
}

function slateShingle(x, y, _z) {
  const band = ((y >> 1) + (x >> 3)) & 1;
  return band === 0 ? PAL.slateRoofA : PAL.slateRoofB;
}

/**
 * 1. Solid Grounded Stepped Granite Quarry Plinth (`minY = -1.0m`),
 *    Work Deck Flagstones, and West Rock-Cut Quarry Steps.
 */
function buildFoundationAndQuarryBench(g) {
  // Deep solid granite foundation under entire quarry yard, shed, and tool cabin
  g.box(4, 0, PLAN_C - 5, PLAN_B + 12, 11, PLAN_D + 6, PAL.graniteDeep, 'ashlar');
  g.box(4, 12, PLAN_C - 4, PLAN_B + 11, 15, PLAN_D + 5, quarryGranite, 'stone');
  g.box(6, 16, PLAN_C - 3, PLAN_B + 10, 17, PLAN_D + 4, PAL.graniteCap, 'ashlar');

  // Dressed flagstone quarry floor (`y = 18`)
  g.box(PLAN_A, 18, PLAN_C, CABIN_SPLIT_X, 18, PLAN_D, PAL.graniteMid, 'ashlar');
  g.box(CABIN_SPLIT_X, 18, PLAN_C, PLAN_B, 18, PLAN_D, PAL.graniteLight, 'ashlar');

  // Pale stone-chip dust patch around the central banker bench
  g.box(50, 18, 42, 78, 18, 66, (x, y, z) => PAL.stoneDust(x, y, z), 'plaster');
  g.box(56, 19, 48, 72, 19, 60, (x, y, z) => PAL.stoneDust(x, y, z), 'plaster');

  // West stepped quarry rock-cut bench (`x = 5..21, z = 22..44`) with iron splitting wedges
  g.box(5, 18, 22, 21, 24, 42, quarryGranite, 'stone');
  g.box(5, 25, 22, 21, 25, 42, (x, y, z) => PAL.graniteCap(x, y, z), 'ashlar');
  g.box(5, 26, 22, 15, 32, 34, quarryGranite, 'stone');
  g.box(5, 33, 22, 15, 33, 34, PAL.ashlarFresh, 'ashlar');
  // Forged-iron splitting wedges driven into the upper rock-cut seam
  for (const wz of [25, 29, 33]) {
    g.box(13, 34, wz, 14, 36, wz + 1, PAL.ironDark, MAT_METAL);
  }
  // Stacked rough-cut rubble blocks on the lower rock-cut terrace
  g.box(16, 26, 24, 20, 30, 30, PAL.ashlarFresh, 'ashlar');
  g.box(16, 26, 33, 20, 29, 39, PAL.graniteLight, 'ashlar');
}

/**
 * 2. 100% 6-Connected Heavy-Timber A-Frame Cantilevered Stone-Lifting Derrick Crane
 *    with Forged-Iron Pulley Sheave, Hoisting Chain, and Suspended Dressed Granite Block.
 */
function buildDerrickCrane(g) {
  // Two heavy granite base shoes for the A-frame legs (`x = 10..17, z = 47..53` and `z = 71..77`)
  g.box(10, 18, 47, 17, 25, 53, quarryGranite, 'stone');
  g.box(10, 25, 47, 17, 26, 53, PAL.graniteCap, 'ashlar');
  g.box(10, 18, 71, 17, 25, 77, quarryGranite, 'stone');
  g.box(10, 25, 71, 17, 26, 77, PAL.graniteCap, 'ashlar');

  // Heavy iron anchor straps on base shoes
  g.box(11, 25, 49, 16, 28, 51, PAL.ironDark, MAT_METAL);
  g.box(11, 25, 73, 16, 28, 75, PAL.ironDark, MAT_METAL);

  // A-frame angled heavy-timber legs rising continuously from base shoes to apex (`y = 26..80`)
  const legSteps = 54;
  for (let i = 0; i <= legSteps; i++) {
    const t = i / legSteps;
    const y = 26 + i;
    const zNorth = Math.round(50 + t * 11); // 50 -> 61
    const zSouth = Math.round(74 - t * 11); // 74 -> 63
    g.box(12, y, zNorth - 1, 15, y + 1, zNorth + 1, PAL.oakDark, 'timber');
    g.box(12, y, zSouth - 1, 15, y + 1, zSouth + 1, PAL.oakDark, 'timber');
  }

  // Horizontal A-frame tie crossbeams (`y = 44..47` and `y = 60..63`)
  g.box(11, 44, 53, 16, 47, 71, PAL.oakMid, 'timber');
  g.box(11, 60, 56, 16, 63, 68, PAL.oakMid, 'timber');

  // Timber windlass drum & iron crank mounted across the lower A-frame tie (`y = 35..41`)
  g.box(12, 36, 51, 15, 40, 73, PAL.oakLight, 'timber');
  g.box(11, 37, 50, 16, 39, 52, PAL.ironDark, MAT_METAL);
  g.box(11, 37, 72, 16, 39, 74, PAL.ironDark, MAT_METAL);
  // Hand crank handle on south side of windlass
  g.box(13, 38, 74, 14, 39, 77, PAL.ironMid, MAT_METAL);
  g.box(13, 39, 76, 14, 44, 77, PAL.ironMid, MAT_METAL);
  g.box(13, 43, 77, 14, 44, 80, PAL.oakLight, 'timber');

  // North back-stay counterweight stone anchor (`x = 10..17, y = 18..31, z = 34..42`)
  g.box(10, 18, 34, 17, 30, 42, quarryGranite, 'stone');
  g.box(10, 30, 34, 17, 31, 42, PAL.graniteCap, 'ashlar');
  g.box(12, 31, 37, 15, 33, 40, PAL.ironDark, MAT_METAL);
  // Continuous diagonal timber back-stay from counterweight (`z = 38, y = 32`) to apex (`z = 62, y = 78`)
  const staySteps = 48;
  for (let i = 0; i <= staySteps; i++) {
    const t = i / staySteps;
    const y = Math.round(32 + t * 46);
    const z = Math.round(38 + t * 24);
    g.box(12, y, z - 1, 15, y + 2, z + 1, PAL.oakMid, 'timber');
  }

  // Heavy iron-bound A-frame apex saddle (`x = 11..16, y = 77..82, z = 60..64`)
  g.box(11, 77, 60, 16, 82, 64, PAL.oakDark, 'timber');
  g.box(11, 78, 59, 16, 81, 65, PAL.ironDark, MAT_METAL);

  // Cantilevered jib boom extending southward from apex (`z = 60..93, y = 78..88`)
  const boomSteps = 34;
  for (let i = 0; i <= boomSteps; i++) {
    const t = i / boomSteps;
    const z = 60 + i;
    const y = Math.round(79 + t * 8); // gentle upward cant: 79 -> 87
    g.box(12, y - 1, z, 15, y + 2, z + 1, PAL.oakDark, 'timber');
  }
  // Diagonal under-boom compression brace from A-frame upper tie (`z = 66, y = 61`) to boom (`z = 82, y = 84`)
  const braceSteps = 24;
  for (let i = 0; i <= braceSteps; i++) {
    const t = i / braceSteps;
    const z = Math.round(66 + t * 16);
    const y = Math.round(61 + t * 23);
    g.box(12, y - 1, z - 1, 15, y + 1, z + 1, PAL.oakMid, 'timber');
  }

  // Boom tip forged-iron pulley sheave housing (`x = 11..16, y = 83..90, z = 89..95`)
  g.box(11, 84, 89, 16, 90, 95, PAL.ironDark, MAT_METAL);
  g.box(12, 85, 90, 15, 89, 94, PAL.brassRing, MAT_METAL);
  g.box(12, 82, 91, 15, 85, 93, PAL.ironMid, MAT_METAL);

  // Continuous 2x2 vertical forged-iron hoisting chain (`y = 48..83, x = 13..14, z = 91..92`)
  g.box(13, 48, 91, 14, 83, 92, PAL.ironDark, MAT_METAL);
  for (let cy = 50; cy <= 80; cy += 4) {
    g.box(12, cy, 91, 15, cy + 1, 92, PAL.ironMid, MAT_METAL);
  }

  // Iron lifting caliper & sling collar gripping the suspended stone block (`y = 43..48`)
  g.box(10, 46, 88, 17, 48, 95, PAL.ironDark, MAT_METAL);
  g.box(10, 40, 91, 11, 47, 92, PAL.ironDark, MAT_METAL);
  g.box(16, 40, 91, 17, 47, 92, PAL.ironDark, MAT_METAL);
  g.box(13, 40, 88, 14, 47, 89, PAL.ironDark, MAT_METAL);
  g.box(13, 40, 94, 14, 47, 95, PAL.ironDark, MAT_METAL);

  // Suspended rough-dressed granite ashlar block (`x = 11..16, y = 35..46, z = 89..94`)
  g.box(11, 35, 89, 16, 46, 94, PAL.ashlarFresh, 'ashlar');
  g.box(11, 35, 89, 16, 37, 94, PAL.graniteMid, 'ashlar');

  // Timber stone-loading sledge resting directly beneath the suspended block (`y = 18..23`)
  g.box(8, 18, 86, 10, 20, 97, PAL.oakDark, 'timber');
  g.box(17, 18, 86, 19, 20, 97, PAL.oakDark, 'timber');
  for (let sz = 87; sz <= 96; sz += 3) {
    g.box(7, 21, sz, 20, 22, sz + 1, PAL.plankWarm, 'timber');
  }
}

/**
 * 3. Open-Air Stonecutting & Dressing Shed (`x = 28..94`), Rear Windbreak Wall,
 *    Central Banker Bench, Stepped Ashlar Stacks, and Guild Signboard.
 */
function buildStonecuttingShed(g, frames, isLod1, panesRaw, clothRaw) {
  // Stone-shoed heavy rough-hewn oak posts along front, west, and rear
  const shedPosts = [
    [PLAN_A, PLAN_C],
    [60, PLAN_C],
    [PLAN_A, MID_Z],
    [PLAN_A, PLAN_D - 3],
    [60, PLAN_D - 3],
  ];
  for (const [px, pz] of shedPosts) {
    // Granite pier shoe (`y = 18..28`)
    g.box(px - 1, 18, pz - 1, px + 4, 28, pz + 4, quarryGranite, 'stone');
    g.box(px - 1, 28, pz - 1, px + 4, 29, pz + 4, PAL.graniteCap, 'ashlar');
    // Heavy oak post (`y = 29..PLATE`)
    g.box(px, 29, pz, px + 3, PLATE, pz + 3, PAL.oakDark, 'timber');
    // Diagonal knee braces under eaves beams
    for (let k = 0; k < 10; k++) {
      if (px + 4 + k < CABIN_SPLIT_X) {
        g.box(px + 3 + k, PLATE - 12 + k, pz + 1, px + 4 + k, PLATE - 10 + k, pz + 2, PAL.oakMid, 'timber');
      }
      if (px - 1 - k >= PLAN_A) {
        g.box(px - 1 - k, PLATE - 12 + k, pz + 1, px - k, PLATE - 10 + k, pz + 2, PAL.oakMid, 'timber');
      }
    }
  }

  // Heavy perimeter eaves wall-plate beams (`y = PLATE - 4..PLATE`)
  g.box(PLAN_A - 2, PLATE - 4, PLAN_C, CABIN_SPLIT_X, PLATE, PLAN_C + 3, PAL.oakDark, 'timber');
  g.box(PLAN_A - 2, PLATE - 4, PLAN_D - 3, CABIN_SPLIT_X, PLATE, PLAN_D, PAL.oakDark, 'timber');
  g.box(PLAN_A, PLATE - 4, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, PAL.oakDark, 'timber');

  // Rear quarry rubble windbreak wall (`z = PLAN_C..PLAN_C + 3, x = PLAN_A + 3..CABIN_SPLIT_X`)
  g.box(PLAN_A + 3, 18, PLAN_C, CABIN_SPLIT_X, 58, PLAN_C + 3, quarryGranite, 'stone');
  g.box(PLAN_A + 3, 58, PLAN_C - 2, CABIN_SPLIT_X, 59, PLAN_C + 4, PAL.graniteCap, 'ashlar');
  // Clerestory timber louver posts along rear upper band (`y = 59..PLATE - 4`)
  for (let lx = PLAN_A + 8; lx < CABIN_SPLIT_X - 4; lx += 8) {
    g.box(lx, 59, PLAN_C + 1, lx + 2, PLATE - 4, PLAN_C + 2, PAL.oakMid, 'timber');
  }
  // Deep stepped stone pilasters & blind relieving arches on rear shed wall
  for (const cx of [38, 60, 82]) {
    steppedPier(frames.rear, {
      center: cx,
      base: 18,
      spring: 60,
      half: 3,
      stone: PAL.graniteLight,
      trim: PAL.graniteCap,
    });
  }
  for (const ax of [49, 71]) {
    // Deep recessed relieving niche on rear exterior (`z = PLAN_C..PLAN_C + 1`)
    g.clear(ax - 6, 26, PLAN_C, ax + 6, 46, PLAN_C + 1);
    archRing(frames.rear, {
      center: ax,
      spring: 42,
      radius: 7,
      thickness: 2,
      depth: 2,
      stone: PAL.graniteCap,
      joint: PAL.graniteDeep,
    });
  }
  // Exterior rear rubble-stone storage bin (`x = 42..56, z = PLAN_C - 4..PLAN_C - 1, y = 18..26`)
  g.box(42, 18, PLAN_C - 4, 56, 25, PLAN_C - 1, PAL.oakDark, 'timber');
  g.box(43, 24, PLAN_C - 3, 55, 27, PLAN_C - 1, PAL.ashlarFresh, 'ashlar');

  // Overhead tie beams & king-post gable trusses across the open stonecutting shed
  for (const tx of [PLAN_A + 1, 61, CABIN_SPLIT_X - 2]) {
    g.box(tx, PLATE - 3, PLAN_C, tx + 2, PLATE, PLAN_D, PAL.oakDark, 'timber');
    g.box(tx, PLATE, MID_Z - 1, tx + 2, PLATE + 30, MID_Z + 1, PAL.oakMid, 'timber');
    for (let k = 0; k < 14; k++) {
      g.box(tx, PLATE + 4 + k, MID_Z - 3 - k, tx + 2, PLATE + 6 + k, MID_Z - 1 - k, PAL.oakMid, 'timber');
      g.box(tx, PLATE + 4 + k, MID_Z + 1 + k, tx + 2, PLATE + 6 + k, MID_Z + 3 + k, PAL.oakMid, 'timber');
    }
  }

  // Central Mason's Banker Workbench (`x = 52..76, y = 18..31, z = 46..62`)
  for (const [bx, bz] of [[53, 47], [71, 47], [53, 57], [71, 57]]) {
    g.box(bx, 18, bz, bx + 4, 28, bz + 4, quarryGranite, 'stone');
  }
  g.box(51, 29, 46, 77, 31, 62, (x, y, z) => PAL.oakMid(x, y, z), 'timber');
  // Half-dressed relief stone block on the banker bench
  g.box(56, 32, 49, 70, 41, 59, PAL.ashlarFresh, 'ashlar');
  g.box(58, 36, 51, 68, 41, 57, PAL.graniteCap, 'ashlar');
  // Forged-iron mason's mallet & chisels resting beside the block
  g.box(72, 32, 50, 74, 34, 54, PAL.ironDark, MAT_METAL);
  g.box(72, 32, 54, 73, 33, 59, PAL.oakLight, 'timber');
  g.box(53, 32, 52, 54, 33, 58, PAL.steelEdge, MAT_METAL);

  // Stepped cut-stone ashlar block stacks inside front-south shed bay (`x = 38..56, z = 82..94`)
  g.box(38, 18, 82, 56, 24, 94, (x, y, z) => PAL.graniteLight(x, y, z), 'ashlar');
  g.box(39, 25, 83, 54, 31, 92, (x, y, z) => PAL.ashlarFresh(x, y, z), 'ashlar');
  g.box(41, 32, 85, 50, 36, 90, PAL.graniteCap, 'ashlar');

  // Heavy wooden stone-barrow / hand-cart parked near shed entrance (`x = 70..84, z = 78..90`)
  g.box(72, 22, 80, 82, 24, 88, PAL.plankWarm, 'timber');
  g.box(73, 25, 81, 81, 28, 87, PAL.graniteLight, 'ashlar'); // loaded stone slab
  g.box(71, 18, 80, 73, 22, 82, PAL.oakDark, 'timber');
  g.box(71, 18, 86, 73, 22, 88, PAL.oakDark, 'timber');
  g.box(80, 18, 83, 84, 23, 85, PAL.oakDark, 'timber'); // front barrow wheel
  g.box(81, 20, 83, 83, 21, 85, PAL.ironDark, MAT_METAL);
  g.box(66, 22, 80, 72, 23, 81, PAL.oakLight, 'timber'); // push handles
  g.box(66, 22, 87, 72, 23, 88, PAL.oakLight, 'timber');

  // Hanging Mason's Guild Signboard on front shed eaves (`x = 42..54, y = 56..66, z = PLAN_D + 1`)
  g.box(42, 65, PLAN_D + 1, 54, 66, PLAN_D + 2, PAL.ironDark, MAT_METAL);
  g.box(44, 63, PLAN_D + 1, 45, 65, PLAN_D + 2, PAL.ironDark, MAT_METAL);
  g.box(51, 63, PLAN_D + 1, 52, 65, PLAN_D + 2, PAL.ironDark, MAT_METAL);
  g.box(43, 56, PLAN_D + 1, 53, 63, PLAN_D + 2, PAL.oakDark, 'timber');
  g.box(44, 57, PLAN_D + 1, 52, 62, PLAN_D + 2, PAL.guildSlate, 'timber');
  // Stylized mason's square-and-chisel emblem on signboard
  g.box(46, 58, PLAN_D + 2, 50, 59, PLAN_D + 2, PAL.guildOchre, 'timber');
  g.box(46, 59, PLAN_D + 2, 47, 61, PLAN_D + 2, PAL.guildOchre, 'timber');

  // 2 Hanging forged-iron workshop lanterns under shed eaves
  for (const [lx, lz] of [[35, PLAN_D - 1], [86, PLAN_D - 1]]) {
    g.box(lx, 62, lz, lx + 2, 68, lz + 2, PAL.ironDark, MAT_METAL);
    g.box(lx + 1, 63, lz + 1, lx + 1, 66, lz + 1, PAL.lampGlow, MAT_LAMP);
    if (!isLod1) {
      panesRaw.push({
        position: [toX(lx + 1), toY(64.5), toZ(lz + 2.2)],
        rotation: [0, 0, 0],
        size: [0.16, 0.24],
        tint: 0xffe4a8,
      });
    }
  }

  // Dust-guard canvas awnings & Mason's Guild banners (`clothParts`)
  if (!isLod1) {
    clothRaw.push({
      position: [toX(44), toY(61), toZ(PLAN_D - 1.5)],
      rotation: [0, 0, 0],
      size: [0.70, 0.85],
      tint: PAL.canvasDust,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.2,
    });
    clothRaw.push({
      position: [toX(76), toY(61), toZ(PLAN_D - 1.5)],
      rotation: [0, 0, 0],
      size: [0.70, 0.85],
      tint: PAL.canvasDust,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.4,
    });
    clothRaw.push({
      position: [toX(PLAN_A + 1.5), toY(61), toZ(44)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [0.70, 0.85],
      tint: PAL.canvasDust,
      pin: 'top',
      amplitude: 0.035,
      phase: 2.1,
    });
    clothRaw.push({
      position: [toX(61.5), toY(54), toZ(PLAN_D + 1.2)],
      rotation: [0, 0, 0],
      size: [0.38, 1.05],
      tint: PAL.guildOchre,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.8,
    });
    clothRaw.push({
      position: [toX(95.5), toY(54), toZ(PLAN_D + 1.2)],
      rotation: [0, 0, 0],
      size: [0.38, 1.05],
      tint: PAL.guildSlate,
      pin: 'top',
      amplitude: 0.04,
      phase: 2.7,
    });
  }
}

/**
 * 4. Attached Rough-Stone Mason's Tool Cabin (`x = 94..144`), Walkable Interior
 *    Through-Doorway, Arched Front Door, Mullioned Windows, East Tool-Rack Canopy,
 *    and Chisel-Tempering Forge.
 */
function buildMasonToolCabin(g, frames, isLod1, panesRaw, clothRaw) {
  // Lower rough-cut granite masonry walls (`y = 18..50`)
  g.box(CABIN_SPLIT_X, 18, PLAN_C, CABIN_SPLIT_X + 3, 50, PLAN_D, quarryGranite, 'stone');
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, 50, PLAN_D, quarryGranite, 'stone');
  g.box(CABIN_SPLIT_X, 18, PLAN_C, PLAN_B, 50, PLAN_C + 3, quarryGranite, 'stone');
  g.box(CABIN_SPLIT_X, 18, PLAN_D - 3, PLAN_B, 50, PLAN_D, quarryGranite, 'stone');

  // Dressed granite stringcourse belt (`y = 49..51`) projecting 2 voxels proud
  g.box(CABIN_SPLIT_X - 1, 49, PLAN_C - 2, PLAN_B + 2, 51, PLAN_D + 2, PAL.graniteCap, 'ashlar');
  // Carve cabin interior clear
  g.clear(CABIN_SPLIT_X + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Upper half-timber mortar-plaster walls (`y = 51..PLATE`)
  g.box(CABIN_SPLIT_X, 51, PLAN_C, CABIN_SPLIT_X + 3, PLATE, PLAN_D, PAL.mortarPlaster, 'plaster');
  g.box(PLAN_B - 3, 51, PLAN_C, PLAN_B, PLATE, PLAN_D, PAL.mortarPlaster, 'plaster');
  g.box(CABIN_SPLIT_X, 51, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, PAL.mortarPlaster, 'plaster');
  g.box(CABIN_SPLIT_X, 51, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, PAL.mortarPlaster, 'plaster');

  // Heavy oak corner posts & upper wall-plate beam
  for (const [cx, cz] of [
    [CABIN_SPLIT_X, PLAN_C],
    [PLAN_B - 3, PLAN_C],
    [CABIN_SPLIT_X, PLAN_D - 3],
    [PLAN_B - 3, PLAN_D - 3],
  ]) {
    g.box(cx - 1, 50, cz - 1, cx + 4, PLATE, cz + 4, PAL.oakDark, 'timber');
  }
  g.box(CABIN_SPLIT_X - 1, PLATE - 3, PLAN_C - 2, PLAN_B + 2, PLATE, PLAN_D + 2, PAL.oakDark, 'timber');
  // Re-carve cabin interior upper volume
  g.clear(CABIN_SPLIT_X + 4, 50, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Stepped stone corner & mid-bay pilasters on front, east, and rear cabin walls
  for (const cx of [98, 140]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 54, half: 3, stone: PAL.graniteLight, trim: PAL.graniteCap });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 54, half: 3, stone: PAL.graniteLight, trim: PAL.graniteCap });
  }
  for (const cz of [28, 64, 100]) {
    steppedPier(frames.right, { center: cz, base: 18, spring: 56, half: 3, stone: PAL.graniteLight, trim: PAL.graniteCap });
  }

  // East wall exterior masonry & timber relief:
  // 1) Recessed lower plinth niches & projecting ashlar benches under east windows
  g.clear(PLAN_B - 1, 20, 36, PLAN_B, 30, 56);
  g.clear(PLAN_B - 1, 20, 72, PLAN_B, 30, 92);
  // 2) Projecting timber-and-slate exterior tool-rack & whetstone lean-to (`x = PLAN_B + 1..PLAN_B + 7, z = 54..74`)
  g.box(PLAN_B + 1, 18, 56, PLAN_B + 7, 25, 72, quarryGranite, 'stone');
  g.box(PLAN_B + 1, 25, 56, PLAN_B + 7, 26, 72, PAL.graniteCap, 'ashlar');
  g.box(PLAN_B + 5, 26, 57, PLAN_B + 7, 56, 59, PAL.oakDark, 'timber');
  g.box(PLAN_B + 5, 26, 69, PLAN_B + 7, 56, 71, PAL.oakDark, 'timber');
  // Sloped lean-to slate canopy over east exterior tool rack (`y = 54..62`)
  for (let dx = 0; dx <= 8; dx++) {
    const ly = 62 - Math.round(dx * 0.85);
    g.box(PLAN_B + dx, ly, 54, PLAN_B + dx, ly + 1, 74, slateShingle, 'tile');
  }
  // Stacked dressed stone blocks & whetstone wheel beneath east canopy
  g.box(PLAN_B + 2, 27, 59, PLAN_B + 5, 33, 64, PAL.ashlarFresh, 'ashlar');
  g.box(PLAN_B + 2, 27, 66, PLAN_B + 5, 34, 69, PAL.graniteLight, 'ashlar');
  // 3) Projecting timber eaves corbels & upper half-timber vertical/diagonal studs on east wall
  for (let cz = 32; cz <= 96; cz += 8) {
    g.box(PLAN_B + 1, PLATE - 7, cz, PLAN_B + 3, PLATE - 3, cz + 2, PAL.oakDark, 'timber');
    g.box(PLAN_B + 1, PLATE - 4, cz, PLAN_B + 4, PLATE - 2, cz + 2, PAL.oakMid, 'timber');
  }
  for (const cz of [46, 82]) {
    g.box(PLAN_B + 1, 52, cz - 1, PLAN_B + 2, PLATE - 3, cz + 1, PAL.oakDark, 'timber');
  }
  // Rear exterior stepped chimney buttress projecting 4 voxels north (`x = 120..130, z = PLAN_C - 4..PLAN_C - 1`)
  g.box(120, 18, PLAN_C - 4, 130, 48, PLAN_C - 1, quarryGranite, 'stone');
  g.box(120, 48, PLAN_C - 4, 130, 49, PLAN_C - 1, PAL.graniteCap, 'ashlar');
  g.box(121, 50, PLAN_C - 3, 129, PLATE - 2, PLAN_C - 1, quarryGranite, 'stone');

  // Timber framing diagonals along upper half-timber walls (front, east, rear)
  for (let k = 0; k < 16; k++) {
    // East wall diagonal braces projecting 2 voxels proud for crisp depth
    g.box(PLAN_B, 52 + k, 32 + k, PLAN_B + 2, 54 + k, 34 + k, PAL.oakDark, 'timber');
    g.box(PLAN_B, 52 + k, 96 - k, PLAN_B + 2, 54 + k, 98 - k, PAL.oakDark, 'timber');
    // Rear wall diagonal braces
    g.box(102 + k, 52 + k, PLAN_C - 2, 104 + k, 54 + k, PLAN_C, PAL.oakDark, 'timber');
    g.box(136 - k, 52 + k, PLAN_C - 2, 138 - k, 54 + k, PLAN_C, PAL.oakDark, 'timber');
    // Front wall diagonal braces flanking doorway
    if (k < 12) {
      g.box(100 + k, 54 + k, PLAN_D, 102 + k, 56 + k, PLAN_D + 2, PAL.oakDark, 'timber');
      g.box(136 - k, 54 + k, PLAN_D, 138 - k, 56 + k, PLAN_D + 2, PAL.oakDark, 'timber');
    }
  }

  // Walkable wide interior doorway connecting stonecutting shed -> tool cabin (`z = 54..78`)
  g.clear(CABIN_SPLIT_X - 1, 19, 54, CABIN_SPLIT_X + 4, 56, 78);
  g.box(CABIN_SPLIT_X - 1, 56, 52, CABIN_SPLIT_X + 4, 59, 80, PAL.oakDark, 'timber');

  // Front `archRing` stone-arched mason cabin doorway (`center = 119, spring = 45, radius = 12`)
  g.clear(107, 19, PLAN_D - 4, 131, 55, PLAN_D + 2);
  archRing(frames.front, {
    center: 119,
    spring: 45,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: PAL.graniteCap,
    joint: PAL.graniteDeep,
  });
  // Stone threshold step + half-open heavy iron-banded oak door
  g.box(106, 18, PLAN_D, 132, 19, PLAN_D + 4, PAL.graniteCap, 'ashlar');
  g.box(108, 19, PLAN_D - 8, 111, 52, PLAN_D - 2, PAL.oakDark, 'timber');
  g.box(108, 28, PLAN_D - 8, 111, 30, PLAN_D - 2, PAL.ironDark, MAT_METAL);
  g.box(108, 44, PLAN_D - 8, 111, 46, PLAN_D - 2, PAL.ironDark, MAT_METAL);

  // Deep-recessed shuttered mullioned windows with iron bars (`glassPanes`)
  // 1) East wall twin windows (`z = 46` and `z = 82`, `y = 34..50`) with arched stone hoods
  for (const wz of [46, 82]) {
    g.clear(PLAN_B - 4, 34, wz - 6, PLAN_B + 2, 50, wz + 6);
    // Projecting stone sill & corbels
    g.box(PLAN_B - 3, 32, wz - 8, PLAN_B + 3, 34, wz + 8, PAL.graniteCap, 'ashlar');
    g.box(PLAN_B + 1, 29, wz - 7, PLAN_B + 3, 32, wz - 5, PAL.graniteMid, 'ashlar');
    g.box(PLAN_B + 1, 29, wz + 5, PLAN_B + 3, 32, wz + 7, PAL.graniteMid, 'ashlar');
    // Projecting oak lintel & stone hood
    g.box(PLAN_B - 3, 50, wz - 8, PLAN_B + 3, 52, wz + 8, PAL.oakDark, 'timber');
    g.box(PLAN_B + 1, 52, wz - 9, PLAN_B + 3, 54, wz + 9, PAL.graniteCap, 'ashlar');
    // Timber shutters flanking window (projecting 2 voxels proud)
    g.box(PLAN_B, 34, wz - 11, PLAN_B + 2, 50, wz - 7, PAL.oakMid, 'timber');
    g.box(PLAN_B, 34, wz + 7, PLAN_B + 2, 50, wz + 11, PAL.oakMid, 'timber');
    // Iron mullion cross-bars
    g.box(PLAN_B - 2, 34, wz, PLAN_B - 1, 50, wz, PAL.ironDark, MAT_METAL);
    g.box(PLAN_B - 2, 42, wz - 6, PLAN_B - 1, 42, wz + 6, PAL.ironDark, MAT_METAL);
    if (!isLod1) {
      for (const dz of [-3, 3]) {
        for (const dy of [-4, 4]) {
          panesRaw.push({
            position: [toX(PLAN_B - 1.5), toY(42 + dy), toZ(wz + dz)],
            rotation: [0, Math.PI * 0.5, 0],
            size: [0.32, 0.44],
            tint: 0xbcd4e6,
          });
        }
      }
    }
  }

  // 2) Rear wall mason cabin window (`x = 109, y = 34..50`)
  g.clear(103, 34, PLAN_C - 2, 115, 50, PLAN_C + 4);
  g.box(101, 32, PLAN_C - 3, 117, 34, PLAN_C + 3, PAL.graniteCap, 'ashlar');
  g.box(101, 50, PLAN_C - 3, 117, 52, PLAN_C + 3, PAL.oakDark, 'timber');
  g.box(100, 34, PLAN_C - 2, 102, 50, PLAN_C, PAL.oakMid, 'timber');
  g.box(116, 34, PLAN_C - 2, 118, 50, PLAN_C, PAL.oakMid, 'timber');
  g.box(109, 34, PLAN_C + 1, 109, 50, PLAN_C + 2, PAL.ironDark, MAT_METAL);
  g.box(103, 42, PLAN_C + 1, 115, 42, PLAN_C + 2, PAL.ironDark, MAT_METAL);
  if (!isLod1) {
    panesRaw.push({
      position: [toX(106), toY(42), toZ(PLAN_C + 1.5)],
      rotation: [0, 0, 0],
      size: [0.34, 0.88],
      tint: 0xbcd4e6,
    });
    panesRaw.push({
      position: [toX(112), toY(42), toZ(PLAN_C + 1.5)],
      rotation: [0, 0, 0],
      size: [0.34, 0.88],
      tint: 0xbcd4e6,
    });
  }

  // East wall exterior guild banner hanging from lean-to canopy (`clothParts`)
  if (!isLod1) {
    clothRaw.push({
      position: [toX(PLAN_B + 8.2), toY(47), toZ(64)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [0.42, 1.05],
      tint: PAL.guildOchre,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.9,
    });
  }

  // Interior mason's tool bench & water quench barrel
  g.box(126, 19, 56, 138, 28, 78, (x, y, z) => PAL.oakMid(x, y, z), 'timber');
  g.box(125, 28, 55, 139, 30, 79, (x, y, z) => PAL.plankWarm(x, y, z), 'timber');
  g.box(128, 31, 60, 134, 34, 65, PAL.ironMid, MAT_METAL); // small bench anvil
  // Wooden water quench barrel beside forge (`x = 104..110, y = 19..30, z = 34..40`)
  g.box(104, 19, 34, 110, 30, 40, PAL.oakDark, 'timber');
  g.box(104, 22, 34, 110, 23, 40, PAL.ironDark, MAT_METAL);
  g.box(104, 27, 34, 110, 28, 40, PAL.ironDark, MAT_METAL);
  g.clear(105, 29, 35, 109, 30, 39);

  // Mason's Chisel-Tempering Small Forge & Granite Chimney Stack (`x = 119..133, z = 27..39`)
  g.box(119, 19, 27, 133, 27, 39, quarryGranite, 'stone');
  g.box(121, 25, 31, 131, 27, 37, PAL.emberGlow, MAT_LAMP); // glowing tempering coals
  // Side hearth cheeks & corbeled stone hood (`y = 28..52`)
  g.box(119, 28, 27, 121, 44, 39, quarryGranite, 'stone');
  g.box(131, 28, 27, 133, 44, 39, quarryGranite, 'stone');
  g.box(119, 28, 27, 133, 44, 29, quarryGranite, 'stone');
  g.box(119, 44, 27, 133, 52, 38, quarryGranite, 'stone');
  // Chimney shaft rising cleanly through the roof to `FORGE_FLUE.topY` (`y = 132`)
  g.box(FORGE_FLUE.x0 - 2, 52, FORGE_FLUE.z0 - 2, FORGE_FLUE.x1 + 2, FORGE_FLUE.topY - 4, FORGE_FLUE.z1 + 2, quarryGranite, 'stone');
  // Corbeled granite chimney crown (`y = 128..132`)
  g.box(FORGE_FLUE.x0 - 3, FORGE_FLUE.topY - 4, FORGE_FLUE.z0 - 3, FORGE_FLUE.x1 + 3, FORGE_FLUE.topY - 2, FORGE_FLUE.z1 + 3, PAL.graniteCap, 'ashlar');
  g.box(FORGE_FLUE.x0 - 2, FORGE_FLUE.topY - 1, FORGE_FLUE.z0 - 2, FORGE_FLUE.x1 + 2, FORGE_FLUE.topY, FORGE_FLUE.z1 + 2, PAL.graniteMid, 'ashlar');
}

/**
 * 5. Pitched Slate-Shingle Gable Roof over Shed & Tool Cabin (`x = 24..148`),
 *    Exposed Rafters, and Final Unobstructed Chimney Flue Carve.
 */
function buildRoofAndCarveFlue(g) {
  const halfSpan = (PLAN_D - PLAN_C) * 0.5 + 4; // 44 voxels from MID_Z
  const ridgeRise = 36; // ridge at y = PLATE + 36 = 108

  for (let dz = 0; dz <= halfSpan; dz++) {
    const y = PLATE + Math.round(((halfSpan - dz) / halfSpan) * ridgeRise);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    // Slate shingle roof deck (`x = PLAN_A - 4..PLAN_B + 4`)
    g.box(PLAN_A - 4, y, zN, PLAN_B + 4, y + 2, zN, slateShingle, 'tile');
    g.box(PLAN_A - 4, y, zS, PLAN_B + 4, y + 2, zS, slateShingle, 'tile');

    // Gable wall infill on east cabin gable (`x = PLAN_B - 3..PLAN_B`) & partition (`x = CABIN_SPLIT_X..CABIN_SPLIT_X + 2`)
    if (dz < halfSpan - 3) {
      g.box(PLAN_B - 3, PLATE, zN, PLAN_B, y, zN, PAL.mortarPlaster, 'plaster');
      g.box(PLAN_B - 3, PLATE, zS, PLAN_B, y, zS, PAL.mortarPlaster, 'plaster');
      g.box(CABIN_SPLIT_X, PLATE, zN, CABIN_SPLIT_X + 2, y, zN, PAL.oakMid, 'timber');
      g.box(CABIN_SPLIT_X, PLATE, zS, CABIN_SPLIT_X + 2, y, zS, PAL.oakMid, 'timber');
    }

    // Heavy oak bargeboards at west and east gable edges
    g.box(PLAN_A - 5, y - 1, zN, PLAN_A - 3, y + 3, zN, PAL.oakDark, 'timber');
    g.box(PLAN_A - 5, y - 1, zS, PLAN_A - 3, y + 3, zS, PAL.oakDark, 'timber');
    g.box(PLAN_B + 3, y - 1, zN, PLAN_B + 5, y + 3, zN, PAL.oakDark, 'timber');
    g.box(PLAN_B + 3, y - 1, zS, PLAN_B + 5, y + 3, zS, PAL.oakDark, 'timber');
  }

  // East gable half-timber king-post & struts projecting 2 voxels proud for upper east relief
  g.box(PLAN_B, PLATE, MID_Z - 1, PLAN_B + 2, PLATE + ridgeRise - 1, MID_Z + 1, PAL.oakDark, 'timber');
  for (let k = 0; k < 16; k++) {
    g.box(PLAN_B, PLATE + 4 + k, MID_Z - 3 - k, PLAN_B + 2, PLATE + 6 + k, MID_Z - 1 - k, PAL.oakDark, 'timber');
    g.box(PLAN_B, PLATE + 4 + k, MID_Z + 1 + k, PLAN_B + 2, PLATE + 6 + k, MID_Z + 3 + k, PAL.oakDark, 'timber');
  }

  // Heavy slate ridge cap beam (`y = 108..112`)
  g.box(PLAN_A - 5, PLATE + ridgeRise + 1, MID_Z - 2, PLAN_B + 5, PLATE + ridgeRise + 4, MID_Z + 2, PAL.slateRidge, 'tile');

  // Exposed rafter tails along front & rear eaves (`every 8 voxels`)
  for (let rx = PLAN_A - 2; rx <= PLAN_B + 2; rx += 8) {
    g.box(rx, PLATE - 2, PLAN_C - 5, rx + 1, PLATE, PLAN_C, PAL.oakDark, 'timber');
    g.box(rx, PLATE - 2, PLAN_D, rx + 1, PLATE, PLAN_D + 5, PAL.oakDark, 'timber');
  }

  // FINAL PASS: Carve the mason's forge chimney flue 100% unobstructed from hearth to open sky!
  g.clear(FORGE_FLUE.x0, 28, FORGE_FLUE.z0, FORGE_FLUE.x1, FORGE_FLUE.topY + 4, FORGE_FLUE.z1);
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'quarry_mason_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: FLOOR1_M, z: toZ(PLAN_D) + 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: FLOOR1_M, z: toZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toX(64), y: FLOOR1_M, z: toZ(PLAN_D) + 1.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quarry_stonecutting_bench',
      kind: 'station',
      domain: 'crafting',
      socket: 'quarry_mason_station',
      at: Object.freeze([toX(64), FLOOR1_M, toZ(PLAN_D)]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.375,0.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"finish_trim_alt","kind":"wall","at":[1.375,0.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"open_stonecutting_shed","floorId":0,"kind":"hall","x":-1.375,"z":0,"hx":1.875,"hz":2.25,"floorY":0.125,"ceiling":3.375},{"roomId":"mason_tool_cabin","floorId":0,"kind":"hall","x":2.1875,"z":0.25,"hx":1.3125,"hz":2,"floorY":0.125,"ceiling":3.375}],"connectors":[{"id":"shed_to_cabin_passage","kind":"door","from":"open_stonecutting_shed","to":"mason_tool_cabin","points":[[0,0.125,0.25],[1.375,0.125,0.25]]}],"targets":[{"id":"stonecutting_focus","kind":"room","at":[-1.375,0.125,0]},{"id":"mason_cabin_focus","kind":"room","at":[2.1875,0.125,0.25]}],"parts":[{"id":"finish_trim","roomId":"open_stonecutting_shed"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"open_stonecutting_shed","floorId":0,"kind":"hall","x":1.375,"z":0,"hx":1.875,"hz":2.25,"floorY":0.125,"ceiling":3.375},{"roomId":"mason_tool_cabin","floorId":0,"kind":"hall","x":-2.1875,"z":0.25,"hx":1.3125,"hz":2,"floorY":0.125,"ceiling":3.375}],"connectors":[{"id":"shed_to_cabin_passage_alt","kind":"door","from":"open_stonecutting_shed","to":"mason_tool_cabin","points":[[0,0.125,0.25],[-1.375,0.125,0.25]]}],"targets":[{"id":"stonecutting_focus","kind":"room","at":[1.375,0.125,0]},{"id":"mason_cabin_focus","kind":"room","at":[-2.1875,0.125,0.25]}],"parts":[{"id":"finish_trim_alt","roomId":"open_stonecutting_shed"}]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const wrapAshlar = (fn) => (u0, v0, d0, u1, v1, d1, c, k) => fn(u0, v0, d0, u1, v1, d1, c, k || 'ashlar');
  const frames = {
    front: wrapAshlar(wallFrame(g, 'front', PLAN_D)),
    rear: wrapAshlar(wallFrame(g, 'rear', PLAN_C)),
    left: wrapAshlar(wallFrame(g, 'left', PLAN_A)),
    right: wrapAshlar(wallFrame(g, 'right', PLAN_B)),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndQuarryBench(g);
  buildDerrickCrane(g);
  buildStonecuttingShed(g, frames, isLod1, panesRaw, clothRaw);
  buildMasonToolCabin(g, frames, isLod1, panesRaw, clothRaw);
  buildRoofAndCarveFlue(g);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: +(GRADE * VS).toFixed(4),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes: panesRaw,
    clothParts: clothRaw,
  });

  // Direct Y-shift of every vertex buffer by ORIGIN_Y so bufMinY === bounds.min.y === -1.0m
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const pos = h.object3D.buffers[bi]?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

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
  }
  return handle;
}
export const buildVisual = build;
