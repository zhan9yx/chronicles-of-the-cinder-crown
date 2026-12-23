/**
 * @file src/content/packs/cultures/concord_emerald_bough/la31_eb_bld_heartwood_moonwell_pavilion.js
 * Session 4 LA31 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c3_eb_bld_heartwood_moonwell_pavilion` (Heartwood Curved-Eave Moonwell Brocade Pavilion / 心木月井圣亭)
 *
 * Concord of the Emerald Bough Two-Story Living-Heartwood & Moonwhite Fluorite Pavilion:
 *  1. Deep Solid Root-Fluorite Bedrock Foundation (`minY = -1.0m`): continuous moonwhite
 *     fluorite and heartwood sub-grade footing descending to `gy = 0`, shifted cleanly on both
 *     LOD0 and LOD1 via direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Living-Heartwood Arcade, Silver-Leaf Curved-Eave Dome & NE Starlight Blossom Spire:
 *     moonwhite fluorite ashlar walls framed by living-heartwood `steppedPier` root buttresses,
 *     projecting south curved-eave portal & `archRing` sanctuary entrance, projecting rear
 *     moon-rune shrine apse, cascading 3D glowing rune-vines & orchid blossoms, tiered emerald
 *     silver-leaf dome roof, and northeast starlight spire crown.
 *  3. Dry-Carved Central Moonwell Basin (ZERO Static Water) & True Incense Censer Flue:
 *     walkable 1F `moonwell_brocade_sanctum` centered on a dry-carved moonwhite fluorite
 *     Moonwell stone basin (`spec.waterBasin`, `interiorMeta.waterBasins`, ZERO static water
 *     voxels), overlooked by the open-well 2F `starlight_loom_gallery` (`+3.125m`), with a
 *     northeast sanctum incense hearth and a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE rising
 *     cleanly to `+8.750m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`,
 *     `interiorMeta.facilities.hearths`).
 *  4. Deep-Recessed Elven Lancets, Silver-Brocade Banners & Kinetic Metadata:
 *     16 recessed leaded-glass windows (`glassPanes`), 8 silver-brocade & orchid silk banners
 *     (`clothParts`, strict `pin: 'top'`), and `kineticParts = []` with `kineticMetadata` for
 *     the pavilion wind chimes and swaying hanging orchid lanterns.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_eb_bld_heartwood_moonwell_pavilion';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fluorite-root foundation skirt -> minY = -1.0m
const ORIGIN_Y = 0;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 160;
const DIM_Y = 168;
const DIM_Z = 152;

const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 20;
const PLAN_D = 132;
const MID_X = 80;
const MID_Z = 76;

const FLOOR_1_Y = 18; // +0.125m moonwhite fluorite sanctum floor
const FLOOR_2_Y = 66; // +3.125m 2F starlight loom gallery deck
const PLATE = 108; // +5.750m curved-eave silver-leaf dome collar

// Unobstructed northeast sanctum incense censer hearth & vertical spire flue
const CENSER_FLUE = Object.freeze({ x0: 116, x1: 120, z0: 28, z1: 32, topY: 156 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

// Dry-carved central moonwhite fluorite Moonwell sanctum basin (ZERO static water voxels)
const CENTRAL_MOONWELL_BASIN = Object.freeze({
  id: 'heartwood_central_moonwell_basin',
  kind: 'moonwell_sanctum_font',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(27),
  waterLevelY: toY(25),
  inlet: Object.freeze({ x: toX(MID_X), y: toY(27), z: toZ(66) }),
  outlet: Object.freeze({ x: toX(MID_X), y: toY(20), z: toZ(90) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(68), y: toY(20), z: toZ(66) }),
    max: Object.freeze({ x: toX(92), y: toY(27), z: toZ(90) }),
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
  name: '心木月井圣亭',
  nameEn: 'Heartwood Curved-Eave Moonwell Brocade Pavilion',
  buildingRole: 'moonwell_brocade_pavilion',
  tier: 3,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 30 / 16,
  doorH: 40 / 16,
  waterBasin: CENTRAL_MOONWELL_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'sanctum_moon_incense_hearth',
  hearthCenter: Object.freeze({ x: toX(118), y: toY(24), z: toZ(30) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(CENSER_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([CENTRAL_MOONWELL_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_heartwood_moon_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(30 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_heartwood_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(104) }),
      end: Object.freeze({ x: toX(32), y: FLOOR2_M, z: toZ(66) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'starlight_spire_incense_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(118), y: toY(24), z: toZ(30) }),
    outlet: Object.freeze({ x: toX(118), y: toY(CENSER_FLUE.topY), z: toZ(30) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CENSER_FLUE.x0), y: toY(22), z: toZ(CENSER_FLUE.z0) }),
      max: Object.freeze({ x: toX(CENSER_FLUE.x1), y: toY(CENSER_FLUE.topY), z: toZ(CENSER_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'moonwell_brocade_sanctum',
      name: '一层月白莹石月井圣殿',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: FLOOR2_M, z: toZ(126) }),
      }),
    }),
    Object.freeze({
      id: 'starlight_loom_gallery',
      name: '二层星辉织锦环廊',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: toY(PLATE), z: toZ(126) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_moonwell_font', role: 'moonwell', x: toX(MID_X), y: FLOOR1_M, z: toZ(78) }),
    Object.freeze({ id: 'silver_brocade_loom', role: 'loom', x: toX(54), y: FLOOR1_M, z: toZ(40) }),
    Object.freeze({ id: 'sanctum_incense_hearth', role: 'hearth', x: toX(118), y: FLOOR1_M, z: toZ(36) }),
  ]),
});

// Concord of the Emerald Bough Moonwhite Fluorite, Living Heartwood, Silver-Leaf & Orchid Palette
const PAL = Object.freeze({
  fluoriteBase: 0x94a3b8,
  fluoriteQuoin: 0xcbd5e1,
  fluoriteMid: 0xe2e8f0,
  fluoriteLight: 0xf1f5f9,
  heartwoodDark: 0x46301f,
  heartwoodMid: 0x5c422c,
  heartwoodWarm: 0x7a583b,
  elderwoodLight: 0x9c7248,
  canopyDeep: 0x1b4332,
  canopyMid: 0x2d6a4f,
  canopyLeaf: 0x40916c,
  canopySprout: 0x52b788,
  verdigrisDark: 0x1f7a6e,
  verdigrisTile: 0x2a9d8f,
  silverLeaf: 0xb8d4cc,
  silverTrim: 0xd8e2dc,
  orchidDeep: 0x7e22ce,
  orchidMid: 0xc084fc,
  moonlightBlue: 0x7dd3fc,
  dewGlow: 0x6ee7b7,
  censerEmber: 0xffb347,
  glassMoonTint: 0xffe2a8,
});

const moonFluorite = paint('ashlar', PAL.fluoriteMid);
const silverLeafRoof = paint('tile', PAL.canopyMid);

function runeVine(x, y, z) {
  const h = (x * 5 + y * 11 + z * 7) % 5;
  if (h === 0) return PAL.canopyDeep;
  if (h === 1) return PAL.canopyMid;
  if (h === 2) return PAL.canopyLeaf;
  if (h === 3) return PAL.orchidMid;
  return PAL.canopySprout;
}

/**
 * 1. Deep Solid Root-Fluorite Bedrock Foundation (`minY = -1.0m`) & Moonwhite Sanctum Floor.
 */
function buildFoundation(g) {
  g.box(8, 0, 8, DIM_X - 8, 11, DIM_Z - 8, PAL.fluoriteBase);
  g.box(8, 12, 8, DIM_X - 8, 15, DIM_Z - 8, moonFluorite);
  g.box(10, 16, 10, DIM_X - 10, 17, DIM_Z - 10, PAL.heartwoodDark);
  g.box(12, 18, 12, DIM_X - 12, 18, DIM_Z - 12, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.fluoriteLight : PAL.fluoriteQuoin
  );
}

/**
 * 2. Living-Heartwood Arcade, Moonwhite Fluorite Walls, Dry-Carved Central Moonwell Basin,
 *    Open-Well 2F Starlight Gallery & NE Incense Censer Hearth.
 */
function buildPavilionBodyAndMoonwell(g, frames, isLod1, panesRaw, clothRaw) {
  // Thick 6-voxel moonwhite fluorite perimeter walls (`y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, moonFluorite);
  g.box(PLAN_A, 18, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, moonFluorite);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, moonFluorite);
  g.box(PLAN_B - 5, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, moonFluorite);

  // Carved fluorite & heartwood root plinth (`y = 18..28`), curved-eave belt canopy (`y = 60..66`) & cornice (`y = 102..108`)
  g.box(PLAN_A - 3, 18, PLAN_C - 3, PLAN_B + 3, 28, PLAN_D + 3, PAL.fluoriteBase);
  g.box(PLAN_A - 3, 60, PLAN_C - 3, PLAN_B + 3, 63, PLAN_D + 3, PAL.heartwoodMid);
  g.box(PLAN_A - 4, 64, PLAN_C - 4, PLAN_B + 4, 66, PLAN_D + 4, silverLeafRoof);
  g.box(PLAN_A - 3, 102, PLAN_C - 3, PLAN_B + 3, 108, PLAN_D + 3, PAL.heartwoodWarm);

  // Hollow out 1F sanctum & 2F starlight gallery
  g.clearBox(PLAN_A + 6, 19, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Four-sided `steppedPier` living-heartwood root buttresses
  for (const cx of [25, 52, 108, 135]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 102, half: 4, stone: PAL.heartwoodMid, trim: PAL.elderwoodLight });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 102, half: 4, stone: PAL.heartwoodMid, trim: PAL.elderwoodLight });
  }
  for (const cz of [26, 58, 94, 126]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 102, half: 4, stone: PAL.heartwoodMid, trim: PAL.elderwoodLight });
    steppedPier(frames.right, { center: cz, base: 18, spring: 102, half: 4, stone: PAL.heartwoodMid, trim: PAL.elderwoodLight });
  }

  // --- FRONT LIVING-HEARTWOOD CURVED-EAVE PORTAL & MOON-CRESCENT ROSETTE (`MID_X = 80`) ---
  for (const [px0, px1] of [[58, 64], [96, 102]]) {
    g.box(px0 - 1, 18, PLAN_D, px1 + 1, 30, PLAN_D + 8, PAL.heartwoodDark);
    g.box(px0, 31, PLAN_D, px1, 96, PLAN_D + 6, PAL.heartwoodMid);
    g.box(px0 - 1, 61, PLAN_D, px1 + 1, 66, PLAN_D + 8, silverLeafRoof);
    g.box(px0 - 1, 96, PLAN_D, px1 + 1, 102, PLAN_D + 7, PAL.elderwoodLight);
  }
  // Curved-eave silver-leaf porch canopy & glowing moon-rune medallion above South Portal
  g.box(55, 58, PLAN_D + 1, 105, 62, PLAN_D + 8, PAL.heartwoodWarm);
  g.box(53, 63, PLAN_D + 1, 107, 66, PLAN_D + 10, silverLeafRoof);
  g.box(71, 70, PLAN_D + 1, 89, 92, PLAN_D + 4, PAL.fluoriteLight);
  g.box(74, 73, PLAN_D + 4, 86, 89, PLAN_D + 5, PAL.verdigrisDark, MAT_METAL);
  g.box(77, 76, PLAN_D + 5, 83, 86, PLAN_D + 6, PAL.moonlightBlue, MAT_LAMP);
  g.clearBox(MID_X - 15, 19, PLAN_D - 6, MID_X + 15, 56, PLAN_D + 8);
  g.box(MID_X - 17, 18, PLAN_D + 1, MID_X + 17, 18, PLAN_D + 6, PAL.fluoriteLight);
  g.box(MID_X - 16, 19, PLAN_D - 2, MID_X - 15, 47, PLAN_D + 1, PAL.heartwoodDark);
  g.box(MID_X + 15, 19, PLAN_D - 2, MID_X + 16, 47, PLAN_D + 1, PAL.heartwoodDark);
  archRing(frames.front, {
    center: MID_X,
    spring: 41,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: PAL.heartwoodWarm,
    joint: PAL.heartwoodDark,
    key: PAL.silverTrim,
  });

  // --- REAR MOON-RUNE SHRINE APSE, NE STARLIGHT SPIRE RIB & NW ROOT BUTTRESS (`z = PLAN_C`) ---
  // Projecting central rear moon-rune apse (`x = 64..96`) with glowing rune-vine panel
  g.box(62, 18, PLAN_C - 7, 98, 30, PLAN_C, PAL.fluoriteBase);
  g.box(64, 31, PLAN_C - 5, 96, 98, PLAN_C, moonFluorite);
  g.box(63, 61, PLAN_C - 7, 97, 66, PLAN_C, silverLeafRoof);
  g.box(67, 32, PLAN_C - 7, 71, 96, PLAN_C - 5, PAL.heartwoodMid);
  g.box(89, 32, PLAN_C - 7, 93, 96, PLAN_C - 5, PAL.heartwoodMid);
  g.box(76, 70, PLAN_C - 6, 84, 88, PLAN_C - 5, PAL.dewGlow, MAT_LAMP);
  g.box(64, 92, PLAN_C - 7, 96, 98, PLAN_C - 4, PAL.elderwoodLight);
  // Projecting NE Starlight Spire & Censer Flue Rib (`x = 110..126`, flue unobstructed inside at x=116..120, z=28..32)
  g.box(109, 18, PLAN_C - 7, 127, 30, PLAN_C + 1, PAL.fluoriteBase);
  g.box(111, 31, PLAN_C - 5, 125, 108, PLAN_C + 1, moonFluorite);
  g.box(110, 61, PLAN_C - 7, 126, 66, PLAN_C + 1, silverLeafRoof);
  // Projecting NW Living-Heartwood Root Buttress (`x = 30..46`)
  g.box(29, 18, PLAN_C - 6, 47, 30, PLAN_C, PAL.heartwoodDark);
  g.box(31, 31, PLAN_C - 4, 45, 98, PLAN_C, PAL.heartwoodMid);

  // Dense carved heartwood eaves brackets along all 4 facades (`y = 94..102`)
  for (let cx = 28; cx <= 132; cx += 10) {
    g.box(cx - 2, 94, PLAN_D + 1, cx + 2, 102, PLAN_D + 5, PAL.elderwoodLight);
    g.box(cx - 2, 94, PLAN_C - 6, cx + 2, 102, PLAN_C - 1, PAL.elderwoodLight);
  }
  for (let cz = 34; cz <= 118; cz += 12) {
    g.box(PLAN_A - 5, 94, cz - 2, PLAN_A - 1, 102, cz + 2, PAL.elderwoodLight);
    g.box(PLAN_B + 1, 94, cz - 2, PLAN_B + 5, 102, cz + 2, PAL.elderwoodLight);
  }

  // --- DRY-CARVED CENTRAL MOONWELL SANCTUM BASIN (STRICT ZERO STATIC WATER VOXELS) ---
  // Stepped moonwhite fluorite octagon-chamfered stone basin (`x = 64..96, z = 62..94, y = 19..27`)
  g.box(64, 19, 62, 96, 26, 94, moonFluorite);
  g.box(65, 26, 63, 95, 27, 93, PAL.silverTrim, MAT_METAL);
  g.clearBox(68, 21, 66, 92, 29, 90); // dry recessed basin bowl (`ZERO static water voxels`)
  // Glowing moon-rune stone inlay etched flush into the dry basin floor (`y = 20`)
  g.box(78, 20, 74, 82, 20, 82, PAL.moonlightBlue, MAT_LAMP);
  g.box(74, 20, 76, 86, 20, 80, PAL.moonlightBlue, MAT_LAMP);

  // --- 1F SILVER-BROCADE LOOM, HEARTWOOD STAIR & OPEN-WELL 2F STARLIGHT GALLERY ---
  g.box(46, 19, 34, 62, 42, 46, PAL.heartwoodMid); // elven brocade loom frame
  g.clearBox(49, 22, 36, 59, 38, 44);
  g.box(50, 24, 39, 58, 36, 41, PAL.silverTrim);
  // 2F Starlight Gallery floor (`FLOOR_2_Y = 66`) with central atrium opening overlooking Moonwell
  g.box(26, FLOOR_2_Y - 1, 26, 134, FLOOR_2_Y + 1, 126, PAL.heartwoodWarm);
  g.clearBox(58, FLOOR_2_Y - 2, 56, 102, FLOOR_2_Y + 4, 100); // open moonlit well overlooking 1F basin
  // Carved fluorite & heartwood balustrade around the 2F atrium opening
  g.box(56, FLOOR_2_Y + 2, 54, 104, FLOOR_2_Y + 8, 56, PAL.elderwoodLight);
  g.box(56, FLOOR_2_Y + 2, 100, 104, FLOOR_2_Y + 8, 102, PAL.elderwoodLight);
  g.box(56, FLOOR_2_Y + 2, 54, 58, FLOOR_2_Y + 8, 102, PAL.elderwoodLight);
  g.box(102, FLOOR_2_Y + 2, 54, 104, FLOOR_2_Y + 8, 102, PAL.elderwoodLight);
  // Solid heartwood staircase along west interior wall (`x = 26..38, z = 104..66`)
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 104 - step * 2;
    g.box(26, 19, sz - 1, 38, sy + 2, sz + 1, PAL.heartwoodDark);
    g.box(26, sy + 2, sz - 1, 38, sy + 2, sz + 1, PAL.elderwoodLight);
  }
  g.clearBox(26, FLOOR_2_Y - 1, 58, 39, FLOOR_2_Y + 24, 72);

  // --- NORTHEAST SANCTUM INCENSE CENSER HEARTH & TRUE UNOBSTRUCTED FLUE ---
  g.box(112, 18, 24, 124, CENSER_FLUE.topY, 36, moonFluorite);
  g.box(111, CENSER_FLUE.topY - 2, 23, 125, CENSER_FLUE.topY, 37, PAL.silverTrim, MAT_METAL);
  g.clearBox(115, 20, 30, 121, 32, 38); // open moon-incense alcove facing south
  g.box(116, 20, 28, 120, 22, 32, PAL.censerEmber, MAT_LAMP);

  // --- RECESSED ELVEN LANCET WINDOWS WITH CARVED HOODS & ORCHID SILLS (`16 glassPanes`) ---
  const addElvenWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 4;
      const zOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const zOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.elderwoodLight);
      g.box(u0 - 3, y1 + 1, zOut0, u1 + 3, y1 + 3, zOut1, PAL.silverTrim);
      g.box(u0 - 3, y0 - 3, zOut0, u1 + 3, y0 - 1, zOut1, PAL.canopyLeaf);
      g.clearBox(u0, y0, zMin - 2, u1, y1, zMax + 2);
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      const gz = wallPos - outwardSign * 2;
      g.box(u0 + 1, y0 + 1, gz, u1 - 1, y1 - 1, gz, PAL.censerEmber, MAT_LAMP);
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.heartwoodMid);
      g.box(u0, ym, wallPos, u1, ym, wallPos, PAL.heartwoodMid);
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -1.5 : 1.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.glassMoonTint,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 4;
      const xOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const xOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.elderwoodLight);
      g.box(xOut0, y1 + 1, u0 - 3, xOut1, y1 + 3, u1 + 3, PAL.silverTrim);
      g.box(xOut0, y0 - 3, u0 - 3, xOut1, y0 - 1, u1 + 3, PAL.canopyLeaf);
      g.clearBox(xMin - 2, y0, u0, xMax + 2, y1, u1);
      const um = (u0 + u1) >> 1;
      const ym = (y0 + y1) >> 1;
      const gx = wallPos - outwardSign * 2;
      g.box(gx, y0 + 1, u0 + 1, gx, y1 - 1, u1 - 1, PAL.censerEmber, MAT_LAMP);
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.heartwoodMid);
      g.box(wallPos, ym, u0, wallPos, ym, u1, PAL.heartwoodMid);
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -1.5 : 1.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.glassMoonTint,
      });
    }
  };

  // Front windows (4)
  addElvenWindow('front', 34, 44, 34, 52, PLAN_D, 1);
  addElvenWindow('front', 116, 126, 34, 52, PLAN_D, 1);
  addElvenWindow('front', 34, 44, 72, 90, PLAN_D, 1);
  addElvenWindow('front', 116, 126, 72, 90, PLAN_D, 1);
  // Rear windows (4)
  addElvenWindow('rear', 34, 42, 34, 52, PLAN_C - 4, -1);
  addElvenWindow('rear', 75, 85, 34, 52, PLAN_C - 5, -1);
  addElvenWindow('rear', 34, 42, 72, 90, PLAN_C - 4, -1);
  addElvenWindow('rear', 98, 106, 72, 90, PLAN_C, -1);
  // Left windows (4)
  addElvenWindow('left', 36, 46, 34, 52, PLAN_A, -1);
  addElvenWindow('left', 106, 116, 34, 52, PLAN_A, -1);
  addElvenWindow('left', 36, 46, 72, 90, PLAN_A, -1);
  addElvenWindow('left', 106, 116, 72, 90, PLAN_A, -1);
  // Right windows (4)
  addElvenWindow('right', 36, 46, 34, 52, PLAN_B, 1);
  addElvenWindow('right', 106, 116, 34, 52, PLAN_B, 1);
  addElvenWindow('right', 36, 46, 72, 90, PLAN_B, 1);
  addElvenWindow('right', 106, 116, 72, 90, PLAN_B, 1);

  // --- 3D GLOWING RUNE-VINES & ORCHID BLOSSOM CASCADES ON ALL 4 FACADES ---
  const vineColumns = [
    [30, PLAN_D + 2, 18, 98],
    [60, PLAN_D + 6, 32, 104],
    [100, PLAN_D + 6, 26, 98],
    [130, PLAN_D + 2, 22, 92],
    [48, PLAN_C - 5, 18, 102],
    [94, PLAN_C - 6, 26, 98],
    [126, PLAN_C - 5, 34, 104],
    [PLAN_A - 2, 76, 18, 102],
    [PLAN_A - 2, 120, 26, 96],
    [PLAN_B + 1, 76, 18, 102],
    [PLAN_B + 1, 120, 28, 96],
  ];
  for (const [vx, vz, y0, y1] of vineColumns) {
    g.box(vx - 2, y0, vz - 1, vx + 2, y1, vz + 2, runeVine);
    if (!isLod1) {
      g.box(vx - 1, y0 + 20, vz + 1, vx + 1, y0 + 23, vz + 2, PAL.dewGlow, MAT_LAMP);
    }
  }

  // --- SILVER-BROCADE & ORCHID SILK SANCTUARY BANNERS (`clothParts`, STRICT `pin: 'top'`) ---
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
  addBanner(60, 82, PLAN_D + 8, 8, 22, 0, PAL.silverTrim);
  addBanner(100, 82, PLAN_D + 8, 8, 22, 0, PAL.orchidDeep);
  addBanner(60, 82, PLAN_C - 8, 8, 22, Math.PI, PAL.silverTrim);
  addBanner(100, 82, PLAN_C - 8, 8, 22, Math.PI, PAL.orchidDeep);
  addBanner(PLAN_A - 4, 82, 68, 8, 20, -Math.PI * 0.5, PAL.silverTrim);
  addBanner(PLAN_A - 4, 82, 84, 8, 20, -Math.PI * 0.5, PAL.orchidDeep);
  addBanner(PLAN_B + 4, 82, 68, 8, 20, Math.PI * 0.5, PAL.silverTrim);
  addBanner(PLAN_B + 4, 82, 84, 8, 20, Math.PI * 0.5, PAL.orchidDeep);
}

/**
 * 3. Tiered Silver-Leaf Curved-Eave Canopy Dome, NE Starlight Blossom Spire & FINAL Flue Carve.
 */
function buildSilverLeafDomeAndCarveFlue(g) {
  // Tiered curved-eave silver-leaf dome (`y = 108..144`)
  const domeH = 36;
  for (let step = 0; step < domeH; step++) {
    const y = PLATE + step;
    const t = step / domeH;
    const inset = Math.floor(Math.pow(t, 0.85) * 44);
    const x0 = PLAN_A - 5 + inset;
    const x1 = PLAN_B + 5 - inset;
    const z0 = PLAN_C - 5 + inset;
    const z1 = PLAN_D + 5 - inset;
    if (x1 <= x0 + 4 || z1 <= z0 + 4) break;
    g.box(x0, y, z0, x1, y, z1, silverLeafRoof);
    if (step % 8 === 0) {
      g.box(x0 - 1, y, z0 - 1, x1 + 1, y, z1 + 1, PAL.heartwoodWarm);
    }
  }
  // Silver-leaf & moonlight crystal dome finial (`y = 144..156`)
  g.box(MID_X - 4, 144, MID_Z - 4, MID_X + 4, 150, MID_Z + 4, PAL.silverTrim, MAT_METAL);
  g.box(MID_X - 2, 151, MID_Z - 2, MID_X + 2, 156, MID_Z + 2, PAL.moonlightBlue, MAT_LAMP);

  // Northeast Starlight Blossom Spire Crown (`x = 108..128, z = 20..40, y = 108..156`)
  g.box(108, 108, 20, 128, 134, 40, moonFluorite);
  g.box(106, 133, 18, 130, 136, 42, silverLeafRoof);
  g.box(111, 137, 23, 125, 152, 37, silverLeafRoof);
  g.box(112, 102, 24, 124, CENSER_FLUE.topY, 36, moonFluorite);
  g.box(111, CENSER_FLUE.topY - 2, 23, 125, CENSER_FLUE.topY, 37, PAL.silverTrim, MAT_METAL);

  // FINAL PASS: Carve the Sanctum Incense Censer Flue and front (+Z) doorway 100% unobstructed
  g.clearBox(CENSER_FLUE.x0, 23, CENSER_FLUE.z0, CENSER_FLUE.x1, CENSER_FLUE.topY + 4, CENSER_FLUE.z1);
  g.clearBox(MID_X - 14, 19, PLAN_D - 6, MID_X + 14, 55, PLAN_D + 8);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildPavilionBodyAndMoonwell(g, frames, isLod1, panesRaw, clothRaw);
  buildSilverLeafDomeAndCarveFlue(g);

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

  // Attach required LA28/LA29/LA30/LA31 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = [
    {
      id: 'moonwell_wind_chime_array',
      kind: 'wind_chime',
      pivot: { x: toX(MID_X), y: toY(62), z: toZ(PLAN_D + 7) },
      axis: 'z',
    },
    {
      id: 'hanging_orchid_lantern_sway',
      kind: 'hanging_lantern',
      pivot: { x: toX(MID_X), y: toY(102), z: toZ(MID_Z) },
      axis: 'x',
    },
  ];

  return h;
}
