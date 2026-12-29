/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/la30_run_sunken_stairwell_mouth.js
 * Session 4 LA30 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c10_run_sunken_stairwell_mouth` (Overgrown Subterranean Stairwell Mouth / 沉降地宫石阶井口遗迹)
 *
 * First-Age Overgrown Bluestone & Sandstone Sunken Crypt Stairwell Mouth:
 *  1. Deep Solid Bluestone Bedrock Foundation (`minY = -1.0m`): continuous dark bluestone
 *     sub-grade footing descending to `gy = 0`, shifted cleanly on both LOD0 and LOD1 via
 *     direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Four-Facade Monumental Ruin Enclosure, Sunken Bluestone Stairwell & Guiding Waystone:
 *     projecting south gatehouse pylons and `archRing` portal with verdigris-bronze waystone
 *     crystal lintel, deep sunken bluestone staircase descending between moss-clad retaining
 *     walls to the north crypt threshold, four-sided `steppedPier` counterfort buttresses,
 *     projecting rear reliquary massif & stepped sentinel chimney breast, broken obelisk
 *     finials, and 3D emerald moss & vine cascades.
 *  3. Dry-Carved Stair-Foot Seepage Trough & True Unobstructed Sentinel Hearth Flue:
 *     dry-carved bluestone drainage catch-basin at the stairwell foot (`spec.waterBasin`,
 *     `interiorMeta.waterBasins`, ZERO static water voxels), plus a northeast sentinel
 *     watch-hearth with a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE rising cleanly to `+7.25m`
 *     (`interiorMeta.hearth`, `interiorMeta.smokeFlue`, `interiorMeta.facilities.hearths`).
 *  4. Deep-Recessed Crypt Lancets & Weathered Funerary Banners:
 *     16 recessed leaded-glass crypt lancet windows (`glassPanes`), 8 weathered crimson and
 *     verdigris-teal sanctuary banners (`clothParts`, strict `pin: 'top'`), and
 *     `kineticParts = []` with `kineticMetadata` for the portal waystone crystal resonance.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_run_sunken_stairwell_mouth';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid bluestone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 160;
const DIM_Y = 148;
const DIM_Z = 164;

const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 20;
const PLAN_D = 144;
const MID_X = 80;
const MID_Z = 82;

const FLOOR_1_Y = 18; // +0.125m sunken stairwell landing & crypt vestibule
const FLOOR_2_Y = 58; // +2.625m upper overgrown retaining terrace & parapet deck
const PLATE = 104; // +5.500m monumental cornice & crenellated ruin crown

// Unobstructed northeast sentinel watch-hearth & vertical chimney flue
const SENTINEL_FLUE = Object.freeze({ x0: 118, x1: 122, z0: 26, z1: 30, topY: 132 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

// Dry-carved bluestone stair-foot drainage catch-basin (ZERO static water voxels)
const STAIR_DRAIN_BASIN = Object.freeze({
  id: 'sunken_stairfoot_drainage_trough',
  kind: 'stone_drainage_trough',
  dryCarved: true,
  floorY: toY(14),
  rimY: toY(18),
  waterLevelY: toY(16),
  inlet: Object.freeze({ x: toX(52), y: toY(18), z: toZ(48) }),
  outlet: Object.freeze({ x: toX(108), y: toY(14), z: toZ(48) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(52), y: toY(14), z: toZ(44) }),
    max: Object.freeze({ x: toX(108), y: toY(18), z: toZ(52) }),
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
  name: '沉降地宫石阶井口遗迹',
  nameEn: 'Overgrown Subterranean Stairwell Mouth',
  buildingRole: 'sunken_stairwell_mouth',
  tier: 3,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 32 / 16,
  doorH: 40 / 16,
  waterBasin: STAIR_DRAIN_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'sentinel_alcove_watch_hearth',
  hearthCenter: Object.freeze({ x: toX(120), y: toY(24), z: toZ(28) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(SENTINEL_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([STAIR_DRAIN_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_stairwell_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'central_bluestone_crypt_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(MID_X), y: FLOOR1_M, z: toZ(58) }),
      end: Object.freeze({ x: toX(MID_X), y: FLOOR2_M, z: toZ(126) }),
      widthM: +(40 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'sentinel_alcove_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(120), y: toY(24), z: toZ(28) }),
    outlet: Object.freeze({ x: toX(120), y: toY(SENTINEL_FLUE.topY), z: toZ(28) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(SENTINEL_FLUE.x0), y: toY(22), z: toZ(SENTINEL_FLUE.z0) }),
      max: Object.freeze({ x: toX(SENTINEL_FLUE.x1), y: toY(SENTINEL_FLUE.topY), z: toZ(SENTINEL_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunken_crypt_vestibule',
      name: '沉降青石阶底地宫前庭',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(44), y: FLOOR1_M, z: toZ(32) }),
        max: Object.freeze({ x: toX(116), y: FLOOR2_M, z: toZ(134) }),
      }),
    }),
    Object.freeze({
      id: 'overgrown_terrace_parapet',
      name: '上层覆苔护墙回廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: toY(PLATE), z: toZ(138) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'waystone_crypt_threshold', role: 'shrine_altar', x: toX(MID_X), y: FLOOR1_M, z: toZ(38) }),
    Object.freeze({ id: 'sentinel_watch_hearth', role: 'hearth', x: toX(120), y: FLOOR1_M, z: toZ(34) }),
  ]),
});

// Bluestone, Aged Sandstone, Wet Moss, Verdigris Bronze & Teal Waystone Crystal Palette
const PAL = Object.freeze({
  bluestoneDeep: 0x3b444e,
  bluestoneMid: 0x55606d,
  bluestoneAshlar: 0x677380,
  bluestoneLight: 0x7e8a97,
  abyssStone: 0x22272f,
  sandstoneDark: 0x9c8462,
  sandstoneMid: 0xbaa27c,
  sandstoneLight: 0xcfb993,
  turfDark: 0x2f542f,
  mossMid: 0x45753d,
  mossBright: 0x61914f,
  vineDark: 0x2b4a2b,
  bronzePatina: 0x478a78,
  goldAged: 0xd4a03c,
  ironDark: 0x2b2e33,
  waystoneCyan: 0x6ceef2,
  hearthEmber: 0xff9436,
  bannerCrimson: 0x7d3230,
  bannerTeal: 0x386666,
  glassDusty: 0x7ea8bd,
});

// Semantic material surface craft (1-voxel native sampling):
// stone_masonry: bluestone*, sandstone*, abyssStone; foliage_moss: moss*, vineDark; forged_metal: bronzePatina, goldAged
const SURF = Object.freeze({
  bluestoneDeep: paint('ashlar', PAL.bluestoneDeep),
  bluestoneMid: paint('ashlar', PAL.bluestoneMid),
  bluestoneAshlar: paint('ashlar', PAL.bluestoneAshlar),
  bluestoneLight: paint('ashlar', PAL.bluestoneLight),
  sandstoneDark: paint('ashlar', PAL.sandstoneDark),
  sandstoneMid: paint('ashlar', PAL.sandstoneMid),
  sandstoneLight: paint('ashlar', PAL.sandstoneLight),
  abyssStone: paint('ashlar', PAL.abyssStone),
  mossDark: paint('fur', PAL.mossDark),
  mossMid: paint('fur', PAL.mossMid),
  mossBright: paint('fur', PAL.mossBright),
  vineDark: paint('fur', PAL.vineDark),
  bronzePatina: paint('metal', PAL.bronzePatina),
  goldAged: paint('metal', PAL.goldAged),
});

function weatheredBluestone(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 15;
  if (m === 0 && y <= 52) return SURF.mossMid(x, y, z);
  if (m === 1 && y >= 54) return SURF.mossBright(x, y, z);
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return SURF.bluestoneMid(x, y, z);
  if (h === 1) return SURF.bluestoneAshlar(x, y, z);
  return SURF.bluestoneLight(x, y, z);
}

function vineFoliage(x, y, z) {
  const h = (x * 5 + y * 11 + z * 7) % 3;
  if (h === 0) return SURF.vineDark(x, y, z);
  if (h === 1) return SURF.mossMid(x, y, z);
  return SURF.mossBright(x, y, z);
}

/**
 * 1. Deep Solid Bluestone Bedrock Foundation (`minY = -1.0m`) & Dry Stair-Foot Drainage Trough.
 */
function buildFoundation(g) {
  g.box(8, 0, 8, DIM_X - 8, 11, DIM_Z - 8, SURF.bluestoneDeep);
  g.box(8, 12, 8, DIM_X - 8, 15, DIM_Z - 8, weatheredBluestone);
  g.box(10, 16, 10, DIM_X - 10, 17, DIM_Z - 10, SURF.sandstoneDark);
  g.box(12, 18, 12, DIM_X - 12, 18, DIM_Z - 12, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? SURF.bluestoneAshlar(x, y, z) : SURF.bluestoneMid(x, y, z)
  );

  // Dry-carved stair-foot seepage drainage trough (`ZERO static water voxels`)
  g.clear(52, 14, 44, 108, 18, 52);
  // Verdigris bronze drainage floor grates spanning the trough cleanly (`100% 6-connected`)
  for (let gx = 56; gx <= 104; gx += 8) {
    g.box(gx, 18, 44, gx + 1, 18, 52, SURF.bronzePatina, MAT_METAL);
  }
}

/**
 * 2. Four-Facade Vaulted Ruin Enclosure, Projecting Gatehouse Pylons, Sunken Descending
 *    Bluestone Stairwell, North Crypt Waystone Portal & Sentinel Hearth.
 */
function buildStairwellEnclosureAndPortal(g, frames, isLod1, panesRaw, clothRaw) {
  // Massive 6-voxel outer bluestone ruin walls (`y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, weatheredBluestone);
  g.box(PLAN_A, 18, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, weatheredBluestone);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, weatheredBluestone);
  g.box(PLAN_B - 5, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, weatheredBluestone);

  // Battered sandstone plinth (`y = 18..28`), mid stringcourse (`y = 56..60`) & cornice (`y = 98..104`)
  g.box(PLAN_A - 3, 18, PLAN_C - 3, PLAN_B + 3, 28, PLAN_D + 3, SURF.bluestoneMid);
  g.box(PLAN_A - 2, 56, PLAN_C - 2, PLAN_B + 2, 60, PLAN_D + 2, SURF.sandstoneMid);
  g.box(PLAN_A - 3, 98, PLAN_C - 3, PLAN_B + 3, 104, PLAN_D + 3, SURF.sandstoneLight);

  // Hollow out the sunken stairwell court & upper terrace gallery
  g.clear(PLAN_A + 6, 19, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Four-sided `steppedPier` counterfort buttresses
  for (const cx of [25, 50, 110, 135]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 98, half: 4, stone: SURF.sandstoneMid, trim: SURF.bluestoneDeep });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 98, half: 4, stone: SURF.sandstoneMid, trim: SURF.bluestoneDeep });
  }
  for (const cz of [28, 64, 100, 136]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 98, half: 4, stone: SURF.sandstoneMid, trim: SURF.bluestoneDeep });
    steppedPier(frames.right, { center: cz, base: 18, spring: 98, half: 4, stone: SURF.sandstoneMid, trim: SURF.bluestoneDeep });
  }

  // --- FRONT MONUMENTAL GATEHOUSE PYLONS, WAYSTONE LINTEL & UPPER ARCHED RELIEF ---
  for (const [px0, px1] of [[56, 63], [97, 104]]) {
    g.box(px0 - 1, 18, PLAN_D, px1 + 1, 30, PLAN_D + 7, SURF.bluestoneMid);
    g.box(px0, 31, PLAN_D, px1, 92, PLAN_D + 5, weatheredBluestone);
    g.box(px0 - 1, 56, PLAN_D, px1 + 1, 61, PLAN_D + 6, SURF.sandstoneLight);
    g.box(px0 - 1, 93, PLAN_D, px1 + 1, 104, PLAN_D + 6, SURF.sandstoneLight);
  }
  // Projecting sandstone pediment lintel & glowing cyan waystone crystal emblem above South Portal
  g.box(55, 58, PLAN_D + 1, 105, 65, PLAN_D + 6, SURF.sandstoneLight);
  g.box(72, 66, PLAN_D + 1, 88, 86, PLAN_D + 4, SURF.sandstoneMid);
  g.box(75, 69, PLAN_D + 4, 85, 83, PLAN_D + 5, SURF.bronzePatina, MAT_METAL);
  g.box(78, 72, PLAN_D + 5, 82, 80, PLAN_D + 6, PAL.waystoneCyan, MAT_LAMP);
  g.box(64, 88, PLAN_D + 1, 96, 94, PLAN_D + 5, SURF.sandstoneLight);

  // --- REAR TOMB-PORTAL RELIQUARY MASSIF, NE CHIMNEY BREAST, BLIND NICHES & NW OBELISK RIB ---
  // Projecting central rear reliquary gable rib (`x = 64..96`) with fluted pilasters & stepped hood
  g.box(62, 18, PLAN_C - 7, 98, 30, PLAN_C, SURF.bluestoneMid);
  g.box(64, 31, PLAN_C - 5, 96, 96, PLAN_C, weatheredBluestone);
  g.box(63, 56, PLAN_C - 6, 97, 61, PLAN_C, SURF.sandstoneLight);
  g.box(66, 31, PLAN_C - 7, 70, 96, PLAN_C - 5, SURF.sandstoneMid);
  g.box(90, 31, PLAN_C - 7, 94, 96, PLAN_C - 5, SURF.sandstoneMid);
  g.box(64, 88, PLAN_C - 7, 96, 94, PLAN_C - 4, SURF.sandstoneLight);
  g.box(73, 64, PLAN_C - 7, 87, 86, PLAN_C - 4, SURF.sandstoneLight);
  g.clear(76, 68, PLAN_C - 8, 84, 82, PLAN_C - 4);
  g.box(78, 71, PLAN_C - 4, 82, 79, PLAN_C - 3, SURF.bronzePatina, MAT_METAL);
  // Projecting NE sentinel chimney breast (`x = 112..128`, flue unobstructed inside at x=118..122, z=26..30)
  g.box(111, 18, PLAN_C - 7, 129, 30, PLAN_C + 1, SURF.bluestoneMid);
  g.box(113, 31, PLAN_C - 5, 127, 104, PLAN_C + 1, weatheredBluestone);
  g.box(112, 56, PLAN_C - 6, 128, 61, PLAN_C + 1, SURF.sandstoneLight);
  g.box(112, 78, PLAN_C - 6, 128, 82, PLAN_C + 1, SURF.sandstoneMid);
  // Projecting NW obelisk buttress rib (`x = 30..46`)
  g.box(29, 18, PLAN_C - 7, 47, 30, PLAN_C, SURF.bluestoneMid);
  g.box(31, 31, PLAN_C - 5, 45, 98, PLAN_C, SURF.sandstoneMid);
  // Recessed funerary blind niches & projecting sandstone hood arches on rear flanks (`x = 54..61` & `99..106`)
  for (const [nx0, nx1] of [[54, 61], [99, 106]]) {
    g.box(nx0 - 1, 31, PLAN_C - 4, nx1 + 1, 52, PLAN_C, SURF.sandstoneMid);
    g.clear(nx0 + 1, 34, PLAN_C - 4, nx1 - 1, 49, PLAN_C + 1);
    g.box(nx0 - 1, 50, PLAN_C - 5, nx1 + 1, 53, PLAN_C - 1, SURF.sandstoneLight);
    g.box(nx0 - 1, 65, PLAN_C - 4, nx1 + 1, 86, PLAN_C, SURF.sandstoneMid);
    g.clear(nx0 + 1, 68, PLAN_C - 4, nx1 - 1, 83, PLAN_C + 1);
    g.box(nx0 - 1, 84, PLAN_C - 5, nx1 + 1, 87, PLAN_C - 1, SURF.sandstoneLight);
  }
  // Additional rear mid-lower sandstone dentil course (`y = 38..40`)
  g.box(PLAN_A - 2, 38, PLAN_C - 4, PLAN_B + 2, 40, PLAN_C, SURF.sandstoneDark);

  // Dense projecting sandstone cornice corbels along all 4 facades (`y = 88..98`)
  for (let cx = 28; cx <= 132; cx += 10) {
    g.box(cx - 2, 88, PLAN_D + 1, cx + 2, 98, PLAN_D + 5, SURF.sandstoneLight);
    g.box(cx - 2, 88, PLAN_C - 6, cx + 2, 98, PLAN_C - 1, SURF.sandstoneLight);
  }
  for (let cz = 36; cz <= 128; cz += 12) {
    g.box(PLAN_A - 5, 88, cz - 2, PLAN_A - 1, 98, cz + 2, SURF.sandstoneLight);
    g.box(PLAN_B + 1, 88, cz - 2, PLAN_B + 5, 98, cz + 2, SURF.sandstoneLight);
  }

  // --- SOUTH PORTAL ARCHWAY (`MID_X = 80`) ---
  g.clear(MID_X - 16, 19, PLAN_D - 6, MID_X + 16, 56, PLAN_D + 6);
  archRing(frames.front, {
    center: MID_X,
    spring: 40,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: SURF.sandstoneLight,
    joint: SURF.bluestoneDeep,
    key: SURF.bronzePatina,
  });

  // --- INTERIOR SUNKEN BLUESTONE STAIRWELL, RETAINING TERRACES & NORTH CRYPT THRESHOLD ---
  // Left & Right overgrown interior retaining terraces (`y = 19..FLOOR_2_Y`)
  g.box(26, 19, 44, 52, FLOOR_2_Y, 134, weatheredBluestone);
  g.box(108, 19, 44, 134, FLOOR_2_Y, 134, weatheredBluestone);
  g.box(26, FLOOR_2_Y + 1, 44, 52, FLOOR_2_Y + 2, 134, SURF.mossMid);
  g.box(108, FLOOR_2_Y + 1, 44, 134, FLOOR_2_Y + 2, 134, SURF.mossMid);
  // Carved sandstone parapet curbs flanking the descending stair channel
  g.box(50, FLOOR_2_Y + 1, 46, 54, FLOOR_2_Y + 7, 132, SURF.sandstoneMid);
  g.box(106, FLOOR_2_Y + 1, 46, 110, FLOOR_2_Y + 7, 132, SURF.sandstoneMid);

  // Broad 10-step descending bluestone staircase (`z = 126 -> 58`, `y = 54 -> 18`)
  for (let step = 0; step < 10; step++) {
    const sy = 18 + step * 4;
    const z0 = 58 + step * 7;
    const z1 = z0 + 6;
    g.box(55, 19, z0, 105, sy, z1, SURF.bluestoneMid);
    g.box(55, sy + 1, z0, 105, sy + 1, z1, step % 3 === 0 ? SURF.mossMid : SURF.bluestoneLight);
  }
  // Clear headroom above the south entry so ground-level entry passes cleanly into the stairwell
  g.clear(64, 19, 128, 96, 56, 139);

  // North Crypt Threshold Portal & Glowing Waystone inside the sunken vestibule (`z = 26..36`)
  g.box(56, 19, 26, 104, 62, 34, SURF.bluestoneDeep);
  g.clear(66, 19, 28, 94, 50, 36);
  g.box(68, 19, 26, 92, 48, 28, SURF.abyssStone); // dark sealed subterranean crypt door recess
  g.box(74, 52, 33, 86, 60, 36, SURF.bronzePatina, MAT_METAL);
  g.box(78, 54, 35, 82, 58, 37, PAL.waystoneCyan, MAT_LAMP);
  // Twin gilded bronze sentinel sconces flanking the sunken crypt mouth
  for (const sx of [60, 100]) {
    g.box(sx - 2, 19, 34, sx + 2, 46, 38, SURF.sandstoneMid);
    g.box(sx - 1, 34, 38, sx + 1, 39, 40, SURF.goldAged, MAT_METAL);
    g.box(sx, 36, 40, sx, 38, 41, PAL.hearthEmber, MAT_LAMP);
  }

  // --- NORTHEAST SENTINEL WATCH-HEARTH & TRUE UNOBSTRUCTED CHIMNEY ---
  g.box(114, 18, 22, 126, SENTINEL_FLUE.topY, 34, weatheredBluestone);
  g.box(113, SENTINEL_FLUE.topY - 2, 21, 127, SENTINEL_FLUE.topY, 35, SURF.sandstoneLight);
  g.clear(117, 20, 28, 123, 32, 36); // open watch-hearth facing south
  g.box(118, 20, 26, 122, 22, 30, PAL.hearthEmber, MAT_LAMP);

  // --- RECESSED CRYPT LANCET WINDOWS WITH PROJECTING SANDSTONE HOODS & SILLS (`16 glassPanes`) ---
  const addCryptLancet = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 4;
      const zOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const zOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, SURF.sandstoneMid);
      g.box(u0 - 3, y1 + 1, zOut0, u1 + 3, y1 + 3, zOut1, SURF.sandstoneLight);
      g.box(u0 - 3, y0 - 3, zOut0, u1 + 3, y0 - 1, zOut1, SURF.sandstoneDark);
      g.clear(u0, y0, zMin - 2, u1, y1, zMax + 2);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, SURF.bronzePatina, MAT_METAL);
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
      const xOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const xOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, SURF.sandstoneMid);
      g.box(xOut0, y1 + 1, u0 - 3, xOut1, y1 + 3, u1 + 3, SURF.sandstoneLight);
      g.box(xOut0, y0 - 3, u0 - 3, xOut1, y0 - 1, u1 + 3, SURF.sandstoneDark);
      g.clear(xMin - 2, y0, u0, xMax + 2, y1, u1);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, SURF.bronzePatina, MAT_METAL);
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

  // Front lancets (4)
  addCryptLancet('front', 34, 42, 32, 50, PLAN_D, 1);
  addCryptLancet('front', 118, 126, 32, 50, PLAN_D, 1);
  addCryptLancet('front', 34, 42, 68, 86, PLAN_D, 1);
  addCryptLancet('front', 118, 126, 68, 86, PLAN_D, 1);
  // Rear lancets (4)
  addCryptLancet('rear', 34, 42, 32, 50, PLAN_C - 5, -1);
  addCryptLancet('rear', 74, 86, 32, 50, PLAN_C - 5, -1);
  addCryptLancet('rear', 34, 42, 68, 86, PLAN_C - 5, -1);
  addCryptLancet('rear', 116, 124, 66, 84, PLAN_C - 5, -1);
  // Left lancets (4)
  addCryptLancet('left', 42, 52, 32, 50, PLAN_A, -1);
  addCryptLancet('left', 112, 122, 32, 50, PLAN_A, -1);
  addCryptLancet('left', 42, 52, 68, 86, PLAN_A, -1);
  addCryptLancet('left', 112, 122, 68, 86, PLAN_A, -1);
  // Right lancets (4)
  addCryptLancet('right', 42, 52, 32, 50, PLAN_B, 1);
  addCryptLancet('right', 112, 122, 32, 50, PLAN_B, 1);
  addCryptLancet('right', 42, 52, 68, 86, PLAN_B, 1);
  addCryptLancet('right', 112, 122, 68, 86, PLAN_B, 1);

  // --- 3D EMERALD MOSS & OLD VINE CASCADES CLIMBING ALL 4 FACADES ---
  const vineColumns = [
    [30, PLAN_D + 2, 18, 96],
    [60, PLAN_D + 5, 34, 104],
    [100, PLAN_D + 5, 22, 92],
    [130, PLAN_D + 2, 24, 86],
    [48, PLAN_C - 5, 18, 102],
    [94, PLAN_C - 6, 28, 98],
    [126, PLAN_C - 5, 34, 102],
    [PLAN_A - 2, 36, 18, 104],
    [PLAN_A - 2, 82, 26, 96],
    [PLAN_B + 1, 36, 18, 100],
    [PLAN_B + 1, 82, 32, 98],
  ];
  for (const [vx, vz, y0, y1] of vineColumns) {
    g.box(vx - 2, y0, vz - 1, vx + 2, y1, vz + 2, vineFoliage);
    if (!isLod1) {
      g.box(vx - 3, y0 + 16, vz - 1, vx + 3, y0 + 28, vz + 2, SURF.mossBright);
    }
  }

  // --- WEATHERED FUNERARY SANCTUARY BANNERS (`clothParts`, STRICT `pin: 'top'`) ---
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
  addBanner(60, 80, PLAN_D + 7, 8, 22, 0, PAL.bannerTeal);
  addBanner(100, 80, PLAN_D + 7, 8, 22, 0, PAL.bannerCrimson);
  addBanner(62, 80, PLAN_C - 8, 8, 22, Math.PI, PAL.bannerTeal);
  addBanner(98, 80, PLAN_C - 8, 8, 22, Math.PI, PAL.bannerCrimson);
  addBanner(PLAN_A - 4, 80, 78, 8, 20, -Math.PI * 0.5, PAL.bannerTeal);
  addBanner(PLAN_A - 4, 80, 90, 8, 20, -Math.PI * 0.5, PAL.bannerCrimson);
  addBanner(PLAN_B + 4, 80, 78, 8, 20, Math.PI * 0.5, PAL.bannerTeal);
  addBanner(PLAN_B + 4, 80, 90, 8, 20, Math.PI * 0.5, PAL.bannerCrimson);
}

/**
 * 3. Ruined Sandstone Pediment, Twin Obelisk Finials & FINAL Unobstructed Flue Carve.
 */
function buildRuinedCrownAndCarveFlue(g) {
  // Ruined crenellated parapet blocks with mossy caps (`y = 104..116`)
  for (let mx = PLAN_A; mx <= PLAN_B - 8; mx += 12) {
    const hNorth = mx < 104 ? 116 : 112;
    const hSouth = mx > 56 && mx < 104 ? 118 : 110;
    g.box(mx, 104, PLAN_C, mx + 7, hNorth, PLAN_C + 5, weatheredBluestone);
    g.box(mx, hNorth, PLAN_C, mx + 7, hNorth + 1, PLAN_C + 5, SURF.mossMid);
    g.box(mx, 104, PLAN_D - 5, mx + 7, hSouth, PLAN_D, weatheredBluestone);
    g.box(mx, hSouth, PLAN_D - 5, mx + 7, hSouth + 1, PLAN_D, SURF.mossMid);
  }
  for (let mz = PLAN_C; mz <= PLAN_D - 8; mz += 12) {
    const hSide = mz < 92 ? 114 : 110;
    g.box(PLAN_A, 104, mz, PLAN_A + 5, hSide, mz + 7, weatheredBluestone);
    g.box(PLAN_B - 5, 104, mz, PLAN_B, hSide, mz + 7, weatheredBluestone);
  }

  // Twin broken ancient obelisk pylons framing the Southwest & Northwest corners
  g.box(22, 104, 128, 36, 124, 142, SURF.sandstoneMid);
  g.box(24, 125, 130, 34, 136, 140, SURF.sandstoneLight);
  g.box(26, 137, 132, 32, 139, 138, SURF.bronzePatina, MAT_METAL);

  g.box(22, 104, 22, 38, 122, 38, SURF.sandstoneMid);
  g.box(25, 123, 25, 35, 131, 35, SURF.mossMid);

  // Re-assert NE sentinel watch-hearth chimney stack cleanly above parapet
  g.box(114, 100, 22, 126, SENTINEL_FLUE.topY, 34, weatheredBluestone);
  g.box(113, SENTINEL_FLUE.topY - 2, 21, 127, SENTINEL_FLUE.topY, 35, SURF.sandstoneLight);

  // FINAL PASS: Carve the Sentinel Watch-Hearth Flue 100% unobstructed from hearth to open sky!
  g.clear(SENTINEL_FLUE.x0, 23, SENTINEL_FLUE.z0, SENTINEL_FLUE.x1, SENTINEL_FLUE.topY + 4, SENTINEL_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const hexMat = new Map([
    [PAL.bluestoneDeep, 'ashlar'],
    [PAL.bluestoneMid, 'ashlar'],
    [PAL.bluestoneAshlar, 'ashlar'],
    [PAL.bluestoneLight, 'ashlar'],
    [PAL.abyssStone, 'stone'],
    [PAL.sandstoneDark, 'ashlar'],
    [PAL.sandstoneMid, 'ashlar'],
    [PAL.sandstoneLight, 'ashlar'],
    [PAL.turfDark, 'foliage'],
    [PAL.mossMid, 'foliage'],
    [PAL.mossBright, 'foliage'],
    [PAL.vineDark, 'foliage'],
    [PAL.bronzePatina, 'brass'],
    [PAL.goldAged, 'brass'],
    [PAL.ironDark, 'forged_metal'],
    [PAL.waystoneCyan, 'emissive_rune'],
    [PAL.hearthEmber, 'emissive_rune'],
    [PAL.bannerCrimson, 'fabric'],
    [PAL.bannerTeal, 'fabric'],
    [PAL.glassDusty, 'glass'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat === 'emissive_lamp' ? 'emissive_rune' : mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildStairwellEnclosureAndPortal(g, frames, isLod1, panesRaw, clothRaw);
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
      id: 'portal_waystone_crystal_pulse',
      kind: 'waystone_resonance',
      pivot: { x: toX(MID_X), y: toY(76), z: toZ(PLAN_D + 5) },
      axis: 'y',
    },
  ];

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":5.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":4.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":5.4063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8156,"y":1.025,"z":0.1412},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8156,"y":1.025,"z":-0.5588},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8156,"y":1.025,"z":0.1412},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9516,"y":0.125,"z":-0.1381},"yaw":3.1416},"contactLocal":{"position":{"x":0.9516,"y":0.125,"z":-0.8381},"yaw":3.1416},"exitLocal":{"position":{"x":0.9516,"y":0.125,"z":-0.1381},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.725,"z":4.3063},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.725,"z":3.4563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.725,"z":4.3063},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,4.5063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8156,1.025,-0.5588]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9516,0.125,-0.8381],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.725,3.4563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.8626,9.55,10.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9285,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.653,0.25,0],"yaw":0,"sizeM":[0.93,2.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9285,0.25,0],"yaw":0,"sizeM":[0.93,2.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.653,"z":0,"hx":1.7908,"hz":3.5388,"floorY":0.25,"ceiling":2.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8308,"z":0,"hx":1.613,"hz":3.5388,"floorY":0.25,"ceiling":2.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.653,"z":0,"hx":1.7908,"hz":3.5388,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.8308,"z":0,"hx":1.613,"hz":3.5388,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.7576,0.25,0],[1.0243,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.7576,2.75,0],[1.0243,2.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.653,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8308,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.653,2.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.8308,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9285,"z":0,"hx":1.5153,"hz":3.5388,"floorY":0.25,"ceiling":2.35},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.5553,"z":0,"hx":1.8886,"hz":3.5388,"floorY":0.25,"ceiling":2.35},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.9285,"z":0,"hx":1.5153,"hz":3.5388,"floorY":2.75,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.5553,"z":0,"hx":1.8886,"hz":3.5388,"floorY":2.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.1709,0.25,0],[0.611,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.1709,2.75,0],[0.611,2.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9285,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.5553,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.9285,2.75,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.5553,2.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_run_sunken_stairwell_mouth_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_run_sunken_stairwell_mouth_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
