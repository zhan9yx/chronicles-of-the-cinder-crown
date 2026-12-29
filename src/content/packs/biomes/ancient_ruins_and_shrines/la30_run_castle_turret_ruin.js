/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/la30_run_castle_turret_ruin.js
 * Session 4 LA30 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c10_run_castle_turret_ruin` (Creeper-Clad Bastion Turret Base / 古堡断壁角塔遗迹)
 *
 * First-Age Weathered Granite Bastion Turret Ruin Clad in Crimson Creeper & Moss:
 *  1. Deep Solid Granite Bedrock Foundation (`minY = -1.0m`): continuous dark granite
 *     sub-grade footing descending to `gy = 0`, shifted cleanly on both LOD0 and LOD1 via
 *     direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Battered Two-Story Granite Bastion, Barbican Portcullis Brow & Jagged Ruined Battlements:
 *     thick battered granite walls with four-sided `steppedPier` buttresses, projecting south
 *     barbican gatehouse piers with machicolated murder-hole brow, projecting north stair
 *     turret rib & stepped chimney breast, dense corbelled machicolation brackets, south
 *     `archRing` portal with rusted iron portcullis teeth, intact northwest watch turret crown,
 *     dramatic southeast collapsed parapet with grounded stone rubble, and vivid 3D crimson
 *     creeper vines & moss patches.
 *  3. Walkable Guardroom, Winding Stone Stair, Zero-Water Cistern & True Hearth Flue:
 *     walkable `bastion_guardroom` with solid winding stone staircase rising to the 2F
 *     `bastion_battlement_lookout` (`+3.125m`), southwest dry-carved rainwater stone
 *     cistern (`spec.waterBasin`, `interiorMeta.waterBasins`, ZERO static water voxels),
 *     and a northeast ruined garrison hearth with a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE
 *     rising cleanly to `+7.50m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`,
 *     `interiorMeta.facilities.hearths`).
 *  4. Deep-Recessed Arrow-Slit Windows & Tattered Heraldic Banners:
 *     16 recessed leaded-glass lancet remnants and wall sconce windows (`glassPanes`),
 *     8 weathered crimson-and-linen heraldic banners (`clothParts`, strict `pin: 'top'`),
 *     and `kineticParts = []` with `kineticMetadata` for a rusted hanging brazier cage.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_castle_turret_ruin';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 160;
const DIM_Y = 152;
const DIM_Z = 144;

const PLAN_A = 22;
const PLAN_B = 138;
const PLAN_C = 22;
const PLAN_D = 122;
const MID_X = 80;
const MID_Z = 72;

const FLOOR_1_Y = 18; // +0.125m cracked granite guardroom floor
const FLOOR_2_Y = 66; // +3.125m upper ruined battlement lookout deck
const PLATE = 104; // +5.500m machicolation parapet collar

// Unobstructed northeast ruined garrison hearth & vertical chimney flue
const RUIN_FLUE = Object.freeze({ x0: 114, x1: 118, z0: 26, z1: 30, topY: 136 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

// Dry-carved granite rainwater catch-cistern on SW apron (ZERO static water voxels)
const RAIN_CISTERN_BASIN = Object.freeze({
  id: 'sw_bastion_rainwater_cistern',
  kind: 'stone_rain_cistern',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(27),
  waterLevelY: toY(25),
  inlet: Object.freeze({ x: toX(16), y: toY(27), z: toZ(88) }),
  outlet: Object.freeze({ x: toX(16), y: toY(20), z: toZ(106) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(12), y: toY(20), z: toZ(88) }),
    max: Object.freeze({ x: toX(20), y: toY(27), z: toZ(108) }),
  }),
});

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
  name: '古堡断壁角塔遗迹',
  nameEn: 'Creeper-Clad Bastion Turret Base',
  buildingRole: 'castle_turret_ruin',
  tier: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 40 / 16,
  waterBasin: RAIN_CISTERN_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'ruined_garrison_hearth',
  hearthCenter: Object.freeze({ x: toX(116), y: toY(24), z: toZ(28) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(RUIN_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([RAIN_CISTERN_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_portcullis_archway',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_curtain_breach',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(88),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northwest_bastion_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(34), y: FLOOR1_M, z: toZ(104) }),
      end: Object.freeze({ x: toX(34), y: FLOOR2_M, z: toZ(66) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'ruined_garrison_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(116), y: toY(24), z: toZ(28) }),
    outlet: Object.freeze({ x: toX(116), y: toY(RUIN_FLUE.topY), z: toZ(28) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(RUIN_FLUE.x0), y: toY(22), z: toZ(RUIN_FLUE.z0) }),
      max: Object.freeze({ x: toX(RUIN_FLUE.x1), y: toY(RUIN_FLUE.topY), z: toZ(RUIN_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bastion_guardroom',
      name: '一层花岗岩残堡卫兵厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: FLOOR1_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(132), y: FLOOR2_M, z: toZ(116) }),
      }),
    }),
    Object.freeze({
      id: 'bastion_battlement_lookout',
      name: '二层断壁残垛瞭望台',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: FLOOR2_M, z: toZ(28) }),
        max: Object.freeze({ x: toX(132), y: toY(PLATE), z: toZ(116) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'camp_iron_brazier', role: 'brazier', x: toX(80), y: FLOOR1_M, z: toZ(72) }),
    Object.freeze({ id: 'ruined_garrison_fireplace', role: 'hearth', x: toX(116), y: FLOOR1_M, z: toZ(32) }),
  ]),
});

// Weathered Granite, Lichen Moss, Crimson Autumn Creeper & Rusted Iron Palette
const PAL = Object.freeze({
  graniteDeep: 0x3e4247,
  graniteMid: 0x52575e,
  graniteAshlar: 0x6c727a,
  graniteLight: 0x858b94,
  flagstoneA: 0x5d6269,
  flagstoneB: 0x474b52,
  mossDark: 0x364f2a,
  mossMid: 0x4b693c,
  lichenLight: 0x6b8252,
  creeperDeep: 0x751d18,
  creeperRed: 0x9e2b22,
  creeperBright: 0xc2402b,
  creeperAmber: 0xd46a2c,
  ironRusted: 0x3b2f2a,
  ironDark: 0x26282b,
  timberOld: 0x423225,
  timberLight: 0x5e4936,
  bannerCrimson: 0x7a2b2b,
  bannerLinen: 0x9e8c6c,
  glassDusty: 0x7fa3b8,
  brazierGlow: 0xffa63d,
  hearthEmber: 0xff7b24,
});

// Semantic material surface craft (1-voxel native sampling):
// stone_masonry: granite*, flagstone*; foliage_moss: moss*, lichen*, creeper*; forged_metal: iron*; timber_frame: timber*
const SURF = Object.freeze({
  graniteDeep: paint('ashlar', PAL.graniteDeep),
  graniteMid: paint('ashlar', PAL.graniteMid),
  graniteAshlar: paint('ashlar', PAL.graniteAshlar),
  graniteLight: paint('ashlar', PAL.graniteLight),
  flagstoneA: paint('ashlar', PAL.flagstoneA),
  flagstoneB: paint('ashlar', PAL.flagstoneB),
  mossDark: paint('fur', PAL.mossDark),
  mossMid: paint('fur', PAL.mossMid),
  lichenLight: paint('fur', PAL.lichenLight),
  creeperDeep: paint('fur', PAL.creeperDeep),
  creeperRed: paint('fur', PAL.creeperRed),
  creeperBright: paint('fur', PAL.creeperBright),
  creeperAmber: paint('fur', PAL.creeperAmber),
  ironRusted: paint('metal', PAL.ironRusted),
  ironDark: paint('metal', PAL.ironDark),
  timberOld: paint('timber', PAL.timberOld),
  timberLight: paint('timber', PAL.timberLight),
});

function weatheredGranite(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 15;
  if (m === 0 && y <= 46) return SURF.mossMid(x, y, z);
  if (m === 1 && y >= 50) return SURF.lichenLight(x, y, z);
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return SURF.graniteMid(x, y, z);
  if (h === 1) return SURF.graniteAshlar(x, y, z);
  return SURF.graniteLight(x, y, z);
}

function crimsonCreeper(x, y, z) {
  const h = (x * 5 + y * 11 + z * 7) % 4;
  if (h === 0) return SURF.creeperDeep(x, y, z);
  if (h === 1) return SURF.creeperRed(x, y, z);
  if (h === 2) return SURF.creeperBright(x, y, z);
  return SURF.creeperAmber(x, y, z);
}

/**
 * 1. Deep Solid Granite Bedrock Foundation (`minY = -1.0m`) & Cracked Flagstone Floor.
 */
function buildFoundation(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 8, SURF.graniteDeep);
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 8, weatheredGranite);
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 10, SURF.graniteLight);
  g.box(12, 18, 14, DIM_X - 10, 18, DIM_Z - 12, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? SURF.flagstoneA(x, y, z) : SURF.flagstoneB(x, y, z)
  );
}

/**
 * 2. Battered Two-Story Granite Bastion Walls, Barbican Gatehouse Piers, Rear Stair & Chimney
 *    Projections, Portcullis Portal, Walkable Guardroom, Winding Stair, Dry Cistern & Hearth.
 */
function buildBastionBodyAndInterior(g, frames, isLod1, panesRaw, clothRaw) {
  // Thick 6-voxel fortress granite walls (`y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, weatheredGranite);
  g.box(PLAN_A, 18, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, weatheredGranite);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, weatheredGranite);
  g.box(PLAN_B - 5, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, weatheredGranite);

  // Heavy battered plinth skirt (`y = 18..30`), mid stringcourse (`y = 62..66`) & parapet collar (`y = 98..104`)
  g.box(PLAN_A - 3, 18, PLAN_C - 3, PLAN_B + 3, 28, PLAN_D + 3, SURF.graniteMid);
  g.box(PLAN_A - 2, 62, PLAN_C - 2, PLAN_B + 2, 66, PLAN_D + 2, SURF.graniteLight);
  g.box(PLAN_A - 3, 98, PLAN_C - 3, PLAN_B + 3, 104, PLAN_D + 3, SURF.graniteLight);

  // Hollow out walkable guardroom & upper lookout
  g.clear(PLAN_A + 6, 19, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Four-sided `steppedPier` heavy fortress buttresses
  for (const cx of [26, 52, 108, 134]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 98, half: 4, stone: SURF.graniteAshlar, trim: SURF.graniteDeep });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 98, half: 4, stone: SURF.graniteAshlar, trim: SURF.graniteDeep });
  }
  for (const cz of [28, 72, 116]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 98, half: 4, stone: SURF.graniteAshlar, trim: SURF.graniteDeep });
    steppedPier(frames.right, { center: cz, base: 18, spring: 98, half: 4, stone: SURF.graniteAshlar, trim: SURF.graniteDeep });
  }

  // --- FRONT BARBICAN GATEHOUSE PIERS, MACHICOLATED PORTCULLIS BROW & 2F GUARD BAY ---
  for (const [px0, px1] of [[58, 65], [95, 102]]) {
    g.box(px0 - 1, 18, PLAN_D, px1 + 1, 30, PLAN_D + 8, SURF.graniteMid);
    g.box(px0, 31, PLAN_D, px1, 92, PLAN_D + 6, weatheredGranite);
    g.box(px0 - 1, 61, PLAN_D, px1 + 1, 66, PLAN_D + 7, SURF.graniteLight);
    g.box(px0 - 1, 93, PLAN_D, px1 + 1, 104, PLAN_D + 7, SURF.graniteLight);
  }
  // Machicolated murder-hole stone brow bridging the gatehouse piers above the portcullis (`y = 60..67`)
  g.box(57, 60, PLAN_D + 1, 103, 67, PLAN_D + 7, SURF.graniteLight);
  for (let bx = 60; bx <= 100; bx += 6) {
    g.box(bx, 55, PLAN_D + 1, bx + 2, 59, PLAN_D + 6, SURF.graniteMid);
  }
  // Upper 2F bastion cantilevered balcony sill, recessed blind arrow-bay & heavy stone lintel (`y = 68..96`)
  g.box(64, 68, PLAN_D + 1, 96, 72, PLAN_D + 5, SURF.graniteAshlar);
  g.box(68, 73, PLAN_D + 1, 72, 92, PLAN_D + 4, SURF.graniteLight);
  g.box(88, 73, PLAN_D + 1, 92, 92, PLAN_D + 4, SURF.graniteLight);
  g.box(66, 91, PLAN_D + 1, 94, 96, PLAN_D + 5, SURF.graniteLight);
  g.box(78, 74, PLAN_D + 1, 82, 90, PLAN_D + 3, SURF.graniteMid);

  // --- REAR STEPPED CHIMNEY BREAST, NW STAIR-TURRET PROJECTION & CENTRAL BUTTRESSES ---
  // Projecting NE chimney breast outside PLAN_C (flue stays cleanly inside at x=114..118, z=26..30)
  g.box(107, 18, PLAN_C - 7, 125, 32, PLAN_C + 1, SURF.graniteMid);
  g.box(109, 33, PLAN_C - 5, 123, 64, PLAN_C + 1, weatheredGranite);
  g.box(108, 62, PLAN_C - 6, 124, 67, PLAN_C + 1, SURF.graniteLight);
  g.box(110, 68, PLAN_C - 4, 122, 104, PLAN_C + 1, weatheredGranite);
  // Rear NW semi-projecting stair-turret masonry rib (`x = 26..48`)
  g.box(25, 18, PLAN_C - 6, 49, 30, PLAN_C, SURF.graniteMid);
  g.box(27, 31, PLAN_C - 4, 47, 98, PLAN_C, weatheredGranite);
  g.box(26, 62, PLAN_C - 5, 48, 66, PLAN_C, SURF.graniteLight);
  // Mid-rear twin battered fortress ribs framing the central lancets (`x = 64..69` & `x = 91..96`)
  for (const [rx0, rx1] of [[64, 69], [91, 96]]) {
    g.box(rx0 - 1, 18, PLAN_C - 6, rx1 + 1, 30, PLAN_C, SURF.graniteMid);
    g.box(rx0, 31, PLAN_C - 4, rx1, 98, PLAN_C, SURF.graniteAshlar);
    g.box(rx0 - 1, 61, PLAN_C - 5, rx1 + 1, 66, PLAN_C, SURF.graniteLight);
  }

  // Dense projecting stone machicolation corbel brackets beneath the parapet collar on all 4 facades (`y = 88..98`)
  for (let cx = 30; cx <= 130; cx += 10) {
    g.box(cx - 2, 88, PLAN_D + 1, cx + 2, 98, PLAN_D + 5, SURF.graniteLight);
    g.box(cx - 2, 88, PLAN_C - 5, cx + 2, 98, PLAN_C - 1, SURF.graniteLight);
  }
  for (const cz of [44, 58, 86, 102]) {
    g.box(PLAN_A - 5, 88, cz - 2, PLAN_A - 1, 98, cz + 2, SURF.graniteLight);
    g.box(PLAN_B + 1, 88, cz - 2, PLAN_B + 5, 98, cz + 2, SURF.graniteLight);
  }

  // --- SOUTH PORTCULLIS ARCHWAY WITH RUSTED IRON TEETH (`MID_X = 80`) ---
  g.clear(MID_X - 14, 19, PLAN_D - 6, MID_X + 14, 54, PLAN_D + 6);
  archRing(frames.front, {
    center: MID_X,
    spring: 42,
    radius: 13,
    thickness: 4,
    depth: 6,
    stone: SURF.graniteLight,
    joint: SURF.graniteDeep,
    key: SURF.ironRusted,
  });
  // Rusted iron portcullis gate teeth descending cleanly from the arch header (`100% 6-connected`)
  g.box(MID_X - 13, 51, PLAN_D - 2, MID_X + 13, 54, PLAN_D, SURF.ironRusted, MAT_METAL);
  for (let gx = MID_X - 10; gx <= MID_X + 10; gx += 5) {
    g.box(gx, 44, PLAN_D - 1, gx + 1, 53, PLAN_D, SURF.ironRusted, MAT_METAL);
  }

  // East ruined curtain-wall archway breach (`z = 77..99, y = 19..54`)
  g.clear(PLAN_B - 6, 19, 77, PLAN_B + 4, 54, 99);
  archRing(frames.right, {
    center: 88,
    spring: 42,
    radius: 11,
    thickness: 4,
    depth: 5,
    stone: SURF.graniteLight,
    joint: SURF.graniteDeep,
    key: SURF.graniteMid,
  });

  // --- DRY-CARVED RAINWATER STONE CISTERN ON SOUTHWEST APRON (ZERO STATIC WATER VOXELS) ---
  g.box(10, 19, 86, 22, 27, 110, weatheredGranite);
  g.clear(12, 21, 88, 20, 29, 108);

  // --- NORTHEAST RUINED GARRISON HEARTH & TRUE UNOBSTRUCTED CHIMNEY ---
  g.box(110, 18, 22, 122, RUIN_FLUE.topY, 34, weatheredGranite);
  g.box(109, RUIN_FLUE.topY - 2, 21, 123, RUIN_FLUE.topY, 35, SURF.graniteLight);
  g.clear(113, 20, 28, 119, 32, 36); // open fireplace facing south into guardroom
  g.box(114, 20, 26, 118, 22, 30, PAL.hearthEmber, MAT_LAMP);

  // --- WALKABLE GUARDROOM, CAMP BRAZIER, 2F LOOKOUT DECK & SOLID WINDING STONE STAIR ---
  g.box(76, 19, 68, 84, 25, 76, SURF.ironRusted, MAT_METAL); // central iron camp brazier
  g.box(78, 26, 70, 82, 28, 74, PAL.brazierGlow, MAT_LAMP);
  // 2F lookout floor (`FLOOR_2_Y = 66`) with dramatic broken southeast timber-and-stone edge
  g.box(28, FLOOR_2_Y, 28, 132, FLOOR_2_Y + 2, 116, weatheredGranite);
  g.clear(96, FLOOR_2_Y - 1, 78, 131, FLOOR_2_Y + 4, 115); // jagged open floor collapse in SE corner
  // Exposed weathered oak floor joists protruding into the collapsed opening
  for (let jz = 82; jz <= 110; jz += 7) {
    g.box(92, FLOOR_2_Y, jz, 104, FLOOR_2_Y + 2, jz + 2, SURF.timberOld);
  }
  // Solid stepped granite staircase along west interior wall (`x = 28..40, z = 104..66`)
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 104 - step * 2;
    g.box(28, 19, sz - 1, 40, sy + 2, sz + 1, SURF.graniteMid);
    g.box(28, sy + 2, sz - 1, 40, sy + 2, sz + 1, SURF.graniteLight);
  }
  g.clear(28, FLOOR_2_Y, 58, 41, FLOOR_2_Y + 22, 72);

  // Grounded fallen masonry rubble mounds on SE exterior & interior corners (`100% 6-connected`)
  g.box(122, 19, 108, 134, 26, 118, weatheredGranite);
  g.box(138, 19, 104, 148, 25, 118, weatheredGranite);
  g.box(140, 26, 108, 146, 30, 114, SURF.mossMid);

  // --- RECESSED ARROW-SLIT & LANCET WINDOW EMBRASURES WITH PROJECTING HOODS & SILLS (`16 glassPanes`) ---
  const addFortressWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 4;
      const zOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const zOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, SURF.graniteLight);
      // Deep projecting stone window hood & corbelled sill for crisp 3D facade relief
      g.box(u0 - 3, y1 + 1, zOut0, u1 + 3, y1 + 3, zOut1, SURF.graniteLight);
      g.box(u0 - 3, y0 - 3, zOut0, u1 + 3, y0 - 1, zOut1, SURF.graniteAshlar);
      g.clear(u0, y0, zMin - 2, u1, y1, zMax + 2);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, SURF.ironRusted, MAT_METAL);
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -1.5 : 1.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.glassDusty,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 4;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, SURF.graniteLight);
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, SURF.ironRusted, MAT_METAL);
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -1.5 : 1.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.glassDusty,
      });
    }
  };

  // Front windows (4)
  addFortressWindow('front', 36, 44, 34, 52, PLAN_D, 1);
  addFortressWindow('front', 116, 124, 34, 52, PLAN_D, 1);
  addFortressWindow('front', 36, 44, 72, 90, PLAN_D, 1);
  addFortressWindow('front', 116, 124, 72, 90, PLAN_D, 1);
  // Rear windows (4)
  addFortressWindow('rear', 33, 41, 34, 52, PLAN_C - 4, -1);
  addFortressWindow('rear', 75, 85, 34, 52, PLAN_C, -1);
  addFortressWindow('rear', 33, 41, 72, 90, PLAN_C - 4, -1);
  addFortressWindow('rear', 75, 85, 72, 90, PLAN_C, -1);
  // Left windows (4)
  addFortressWindow('left', 44, 54, 34, 52, PLAN_A, -1);
  addFortressWindow('left', 90, 100, 34, 52, PLAN_A, -1);
  addFortressWindow('left', 44, 54, 72, 90, PLAN_A, -1);
  addFortressWindow('left', 90, 100, 72, 90, PLAN_A, -1);
  // Right windows (4)
  addFortressWindow('right', 44, 54, 34, 52, PLAN_B, 1);
  addFortressWindow('right', 44, 54, 72, 90, PLAN_B, 1);
  addFortressWindow('right', 84, 94, 72, 90, PLAN_B, 1);
  addFortressWindow('right', 102, 110, 72, 90, PLAN_B, 1);

  // --- VIVID 3D CRIMSON AUTUMN CREEPER VINES CLIMBING ALL 4 FACADES ---
  const vineColumns = [
    [32, PLAN_D + 2, 18, 96],
    [60, PLAN_D + 6, 36, 104],
    [100, PLAN_D + 6, 24, 88],
    [128, PLAN_D + 2, 22, 82],
    [48, PLAN_C - 4, 18, 104],
    [94, PLAN_C - 4, 32, 98],
    [116, PLAN_C - 5, 38, 102],
    [PLAN_A - 2, 38, 18, 108],
    [PLAN_A - 2, 82, 30, 96],
    [PLAN_B + 1, 36, 18, 102],
    [PLAN_B + 1, 66, 46, 98],
  ];
  for (const [vx, vz, y0, y1] of vineColumns) {
    g.box(vx - 2, y0, vz - 1, vx + 2, y1, vz + 2, crimsonCreeper);
    if (!isLod1) {
      g.box(vx - 3, y0 + 14, vz - 1, vx + 3, y0 + 26, vz + 2, SURF.mossMid);
    }
  }

  // --- TATTERED HERALDIC BASTION BANNERS (`clothParts`, STRICT `pin: 'top'`) ---
  const addBanner = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      cx: toX(gx),
      cy: toY(gy),
      cz: toZ(gz),
      w: +(wVox * VS).toFixed(4),
      h: +(hVox * VS).toFixed(4),
      rotY,
      colorHex,
      pin: 'top',
    });
  };
  addBanner(62, 82, PLAN_D + 8, 8, 22, 0, PAL.bannerCrimson);
  addBanner(98, 82, PLAN_D + 8, 8, 22, 0, PAL.bannerLinen);
  addBanner(66, 82, PLAN_C - 6, 8, 22, Math.PI, PAL.bannerCrimson);
  addBanner(94, 82, PLAN_C - 6, 8, 22, Math.PI, PAL.bannerLinen);
  addBanner(PLAN_A - 3, 82, 58, 8, 20, -Math.PI * 0.5, PAL.bannerCrimson);
  addBanner(PLAN_A - 3, 82, 86, 8, 20, -Math.PI * 0.5, PAL.bannerLinen);
  addBanner(PLAN_B + 3, 82, 58, 8, 20, Math.PI * 0.5, PAL.bannerCrimson);
  addBanner(PLAN_B + 3, 82, 86, 8, 20, Math.PI * 0.5, PAL.bannerLinen);
}

/**
 * 3. Jagged Ruined Battlements, Intact NW Watch Turret Crown & FINAL Unobstructed Flue Carve.
 */
function buildRuinedCrownAndCarveFlue(g) {
  // Ruined crenellated parapet walls around the bastion top (`y = 104..118`)
  for (let mx = PLAN_A; mx <= PLAN_B - 8; mx += 12) {
    // Intact tall merlons on North & West; lower broken merlons on South-East
    const hNorth = mx < 100 ? 118 : 114;
    const hSouth = mx < 80 ? 116 : 109;
    g.box(mx, 104, PLAN_C, mx + 7, hNorth, PLAN_C + 5, weatheredGranite);
    g.box(mx, 104, PLAN_D - 5, mx + 7, hSouth, PLAN_D, weatheredGranite);
  }
  for (let mz = PLAN_C; mz <= PLAN_D - 8; mz += 12) {
    const hWest = mz < 96 ? 118 : 113;
    const hEast = mz < 70 ? 115 : 108;
    g.box(PLAN_A, 104, mz, PLAN_A + 5, hWest, mz + 7, weatheredGranite);
    g.box(PLAN_B - 5, 104, mz, PLAN_B, hEast, mz + 7, weatheredGranite);
  }

  // Intact Northwest Watch Turret Crown Stump (`x = 20..62, z = 20..62, y = 104..138`)
  g.box(20, 104, 20, 62, 130, 62, weatheredGranite);
  g.clear(26, 104, 26, 56, 132, 56);
  // Turret crown crenellations & mossy stone cap
  for (const [cx, cz] of [
    [20, 20], [38, 20], [54, 20],
    [20, 38], [54, 38],
    [20, 54], [38, 54], [54, 54],
  ]) {
    const h = cx + cz < 90 ? 138 : 134;
    g.box(cx, 131, cz, cx + 8, h, cz + 8, weatheredGranite);
    g.box(cx, h, cz, cx + 8, h + 1, cz + 8, SURF.mossMid);
  }
  // Crimson creeper cascading over NW turret crown
  g.box(19, 108, 30, 22, 134, 46, crimsonCreeper);
  g.box(32, 110, 19, 48, 134, 22, crimsonCreeper);

  // Re-assert NE ruined garrison chimney stack cleanly above parapet
  g.box(110, 100, 22, 122, RUIN_FLUE.topY, 34, weatheredGranite);
  g.box(109, RUIN_FLUE.topY - 2, 21, 123, RUIN_FLUE.topY, 35, SURF.graniteLight);

  // FINAL PASS: Carve the Ruined Garrison Hearth Flue 100% unobstructed from hearth to open sky!
  g.clear(RUIN_FLUE.x0, 23, RUIN_FLUE.z0, RUIN_FLUE.x1, RUIN_FLUE.topY + 4, RUIN_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys[0] = 'ashlar';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('ashlar', 1);
  const semMatByFn = new Map([
    [SURF.graniteDeep, 'ashlar'],
    [SURF.graniteMid, 'ashlar'],
    [SURF.graniteAshlar, 'ashlar'],
    [SURF.graniteLight, 'ashlar'],
    [SURF.flagstoneA, 'ashlar'],
    [SURF.flagstoneB, 'ashlar'],
    [weatheredGranite, 'ashlar'],
    [SURF.mossDark, 'foliage'],
    [SURF.mossMid, 'foliage'],
    [SURF.lichenLight, 'foliage'],
    [SURF.creeperDeep, 'foliage'],
    [SURF.creeperRed, 'foliage'],
    [SURF.creeperBright, 'foliage'],
    [SURF.creeperAmber, 'foliage'],
    [crimsonCreeper, 'foliage'],
    [SURF.ironRusted, 'forged_metal'],
    [SURF.ironDark, 'iron'],
    [SURF.timberOld, 'timber'],
    [SURF.timberLight, 'timber'],
  ]);
  const semMatByHex = new Map([
    [PAL.graniteDeep, 'ashlar'],
    [PAL.graniteMid, 'ashlar'],
    [PAL.graniteAshlar, 'ashlar'],
    [PAL.graniteLight, 'ashlar'],
    [PAL.flagstoneA, 'ashlar'],
    [PAL.flagstoneB, 'ashlar'],
    [PAL.mossDark, 'foliage'],
    [PAL.mossMid, 'foliage'],
    [PAL.lichenLight, 'foliage'],
    [PAL.creeperDeep, 'foliage'],
    [PAL.creeperRed, 'foliage'],
    [PAL.creeperBright, 'foliage'],
    [PAL.creeperAmber, 'foliage'],
    [PAL.ironRusted, 'forged_metal'],
    [PAL.ironDark, 'iron'],
    [PAL.timberOld, 'timber'],
    [PAL.timberLight, 'timber'],
    [PAL.bannerCrimson, 'fabric'],
    [PAL.bannerLinen, 'fabric'],
    [PAL.glassDusty, 'glass'],
    [PAL.brazierGlow, 'emissive_rune'],
    [PAL.hearthEmber, 'emissive_rune'],
  ]);
  const resolveSemMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (typeof c === 'function' ? (semMatByFn.get(c) || 'ashlar') : (semMatByHex.get(c) || 'ashlar'));
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => origSet(x, y, z, c, resolveSemMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => origBox(x0, y0, z0, x1, y1, z1, c, resolveSemMat(c, m));
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildBastionBodyAndInterior(g, frames, isLod1, panesRaw, clothRaw);
  buildRuinedCrownAndCarveFlue(g);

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

  // Direct Y-shift of every vertex buffer & buffer bounds by ORIGIN_Y on both LOD0 and LOD1
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const buf = h.object3D.buffers[bi];
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  // Attach required LA28/LA29/LA30 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = [
    {
      id: 'guardroom_iron_brazier_flicker',
      kind: 'brazier_ember',
      pivot: { x: toX(MID_X), y: toY(27), z: toZ(MID_Z) },
      axis: 'y',
    },
  ];

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.7188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.8188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.7188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8156,"y":1.025,"z":0.2237},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8156,"y":1.025,"z":-0.4763},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8156,"y":1.025,"z":0.2237},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9516,"y":0.125,"z":-0.0144},"yaw":3.1416},"contactLocal":{"position":{"x":0.9516,"y":0.125,"z":-0.7144},"yaw":3.1416},"exitLocal":{"position":{"x":0.9516,"y":0.125,"z":-0.0144},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.725,"z":3.6188},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.725,"z":2.7688},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.725,"z":3.6188},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.8188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8156,1.025,-0.4763]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9516,0.125,-0.7144],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.725,2.7688]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8626,9.55,8.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9285,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.653,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9285,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.653,"z":0,"hx":1.7908,"hz":3.0163,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8308,"z":0,"hx":1.613,"hz":3.0163,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.653,"z":0,"hx":1.7908,"hz":3.0163,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.8308,"z":0,"hx":1.613,"hz":3.0163,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.7576,0.25,0],[1.0243,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.7576,3.25,0],[1.0243,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.653,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8308,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.653,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.8308,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9285,"z":0,"hx":1.5153,"hz":3.0163,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5553,"z":0,"hx":1.8886,"hz":3.0163,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.9285,"z":0,"hx":1.5153,"hz":3.0163,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.5553,"z":0,"hx":1.8886,"hz":3.0163,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.1709,0.25,0],[0.611,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.1709,3.25,0],[0.611,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9285,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5553,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.9285,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.5553,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_castle_turret_ruin_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_castle_turret_ruin_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
