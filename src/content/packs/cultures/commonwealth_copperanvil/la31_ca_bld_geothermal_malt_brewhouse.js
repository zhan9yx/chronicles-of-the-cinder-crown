/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/la31_ca_bld_geothermal_malt_brewhouse.js
 * Session 4 LA31 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c3_ca_bld_geothermal_malt_brewhouse` (Copperanvil Geothermal Copper-Kettle Malt Brewhouse / 地热麦芽酿酒坊)
 *
 * Commonwealth Copperanvil Two-Story Dwarven Basalt & Riveted Copper Brewhouse:
 *  1. Deep Solid Basalt & Granite Bedrock Foundation (`minY = -1.0m`): continuous dark slate
 *     and basalt sub-grade footing descending to `gy = 0`, shifted cleanly on both LOD0 and LOD1
 *     via direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. Stepped-Gable Basalt Masonry, East Riveted Red-Copper Mash Kettle & Geothermal Pipework:
 *     heavy basalt walls with copper geothermal belt bands, four-sided `steppedPier` granite
 *     buttresses, projecting south porch piers & `archRing` tavern portal, colossal riveted
 *     east red-copper mash tun with brass hoops and overhead steam headers, projecting rear
 *     steam-condenser manifold & kiln chimney breast, west oak cask loading bay, and stepped
 *     dwarven stone gables with verdigris slate roof.
 *  3. Walkable 2-Story Brewhouse, Zero-Water Malt Cooling Trough & True Kiln Flue:
 *     walkable 1F `brewhouse_mash_hall` with oak ale casks, dry-carved copper-rimmed malt
 *     cooling trough (`spec.waterBasin`, `interiorMeta.waterBasins`, ZERO static water voxels),
 *     solid oak stair ascending to 2F `malt_kilning_loft` (`+3.125m`), and a northeast
 *     geothermal malt-kiln hearth with a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE rising cleanly
 *     to `+8.375m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`, `interiorMeta.facilities.hearths`).
 *  4. Deep-Recessed Mullioned Windows, Heraldic Brewery Banners & Kinetic Metadata:
 *     16 recessed leaded-glass windows (`glassPanes`), 8 Copperanvil crimson & charcoal banners
 *     (`clothParts`, strict `pin: 'top'`), and `kineticParts = []` with `kineticMetadata` for
 *     the mash kettle agitator impeller and geothermal steam-vent cowl.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_ca_bld_geothermal_malt_brewhouse';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 168;
const DIM_Y = 164;
const DIM_Z = 148;

const PLAN_A = 18;
const PLAN_B = 138;
const PLAN_C = 20;
const PLAN_D = 124;
const MID_X = 78;
const MID_Z = 72;

const FLOOR_1_Y = 18; // +0.125m brewhouse flagstone floor
const FLOOR_2_Y = 66; // +3.125m 2F malt-kilning loft deck
const PLATE = 108; // +5.750m stone eaves cornice plate

// Unobstructed northeast geothermal malt-kiln hearth & vertical chimney flue
const KILN_FLUE = Object.freeze({ x0: 115, x1: 119, z0: 27, z1: 31, topY: 150 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const FLOOR2_M = toY(FLOOR_2_Y);
const STORY1_H = +((FLOOR_2_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR_2_Y) * VS).toFixed(4);

// Dry-carved copper-rimmed basalt malt-wort cooling trough (ZERO static water voxels)
const WORT_COOLING_BASIN = Object.freeze({
  id: 'brewhouse_malt_wort_cooling_trough',
  kind: 'copper_malt_cooling_trough',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(27),
  waterLevelY: toY(25),
  inlet: Object.freeze({ x: toX(35), y: toY(27), z: toZ(84) }),
  outlet: Object.freeze({ x: toX(35), y: toY(20), z: toZ(110) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(28), y: toY(20), z: toZ(84) }),
    max: Object.freeze({ x: toX(42), y: toY(27), z: toZ(110) }),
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
  name: '地热麦芽酿酒坊',
  nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
  buildingRole: 'geothermal_malt_brewhouse',
  tier: 3,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 38 / 16,
  waterBasin: WORT_COOLING_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'geothermal_malt_kiln_hearth',
  hearthCenter: Object.freeze({ x: toX(117), y: toY(24), z: toZ(29) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(KILN_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([WORT_COOLING_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_brewhouse_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_oak_kiln_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(76) }),
      end: Object.freeze({ x: toX(32), y: FLOOR2_M, z: toZ(38) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'geothermal_kiln_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(117), y: toY(24), z: toZ(29) }),
    outlet: Object.freeze({ x: toX(117), y: toY(KILN_FLUE.topY), z: toZ(29) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(KILN_FLUE.x0), y: toY(22), z: toZ(KILN_FLUE.z0) }),
      max: Object.freeze({ x: toX(KILN_FLUE.x1), y: toY(KILN_FLUE.topY), z: toZ(KILN_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'brewhouse_mash_hall',
      name: '一层地热糖化酿酒大厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(132), y: FLOOR2_M, z: toZ(118) }),
      }),
    }),
    Object.freeze({
      id: 'malt_kilning_loft',
      name: '二层黑麦烘麦阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(132), y: toY(PLATE), z: toZ(118) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'oak_barrel_cellar_rack', role: 'barrel_rack', x: toX(68), y: FLOOR1_M, z: toZ(40) }),
    Object.freeze({ id: 'geothermal_kiln_hearth', role: 'hearth', x: toX(117), y: FLOOR1_M, z: toZ(35) }),
    Object.freeze({ id: 'malt_drying_grain_bins', role: 'malt_kiln', x: toX(88), y: FLOOR2_M, z: toZ(66) }),
  ]),
});

// Commonwealth Copperanvil Basalt, Granite, Riveted Copper, Verdigris Slate & Oak Cask Palette
const PAL = Object.freeze({
  slateDark: 0x353a45,
  basaltDeep: 0x3f4450,
  basaltMid: 0x4b505c,
  basaltAshlar: 0x5c626f,
  graniteMid: 0x7c756c,
  warmStone: 0x968979,
  oakDark: 0x563624,
  oakPlank: 0x8d5b38,
  walnut: 0x42281b,
  copperBurnished: 0xb86236,
  copperRed: 0xa8552e,
  copperDark: 0x7d3d22,
  verdigrisSlate: 0x3c786a,
  verdigrisLight: 0x4b8e7e,
  brass: 0xd8a13e,
  ironForged: 0x2f333d,
  barleyMalt: 0xc8923b,
  kilnEmber: 0xff8c2b,
  lanternWarm: 0xffb84d,
  bannerCrimson: 0x8c2d29,
  bannerCharcoal: 0x3a3f4b,
  glassAmberTint: 0x94bfd4,
});

const P_BASALT = paint('ashlar', PAL.basaltMid); // dwarven_basalt_masonry
const P_VERDIGRIS = paint('tile', PAL.verdigrisSlate); // verdigris_copper_roof_tile

function basaltMasonry(x, y, z) {
  return P_BASALT(x, y, z);
}

function verdigrisRoof(x, y, z) {
  return P_VERDIGRIS(x, y, z);
}

/**
 * 1. Deep Solid Basalt & Granite Bedrock Foundation (`minY = -1.0m`) & Brewhouse Flagstone Floor.
 */
function buildFoundation(g) {
  g.box(6, 0, 8, DIM_X - 6, 11, DIM_Z - 8, PAL.slateDark);
  g.box(6, 12, 8, DIM_X - 6, 15, DIM_Z - 8, basaltMasonry);
  g.box(8, 16, 10, DIM_X - 8, 17, DIM_Z - 10, PAL.graniteMid);
  g.box(10, 18, 12, DIM_X - 10, 18, DIM_Z - 12, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.basaltMid : PAL.slateDark
  );
}

/**
 * 2. Two-Story Dwarven Basalt Brewhouse, East Riveted Red-Copper Mash Kettle Wing,
 *    Geothermal Steam Pipework, Zero-Water Cooling Trough & Malt-Kiln Hearth.
 */
function buildBrewhouseBodyAndKettle(g, frames, isLod1, panesRaw, clothRaw) {
  // Thick 6-voxel basalt masonry perimeter walls (`y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 5, basaltMasonry);
  g.box(PLAN_A, 18, PLAN_D - 5, PLAN_B, PLATE, PLAN_D, basaltMasonry);
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 5, PLATE, PLAN_D, basaltMasonry);
  g.box(PLAN_B - 5, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, basaltMasonry);

  // Heavy granite plinth skirt (`y = 18..28`), copper geothermal belt bands (`y = 63..66`, `y = 102..108`)
  g.box(PLAN_A - 3, 18, PLAN_C - 3, PLAN_B + 3, 28, PLAN_D + 3, PAL.graniteMid);
  g.box(PLAN_A - 2, 63, PLAN_C - 2, PLAN_B + 2, 66, PLAN_D + 2, PAL.copperBurnished, MAT_METAL);
  g.box(PLAN_A - 3, 102, PLAN_C - 3, PLAN_B + 3, 108, PLAN_D + 3, PAL.warmStone);

  // Hollow out 1F mash hall & 2F malt-kilning loft
  g.clear(PLAN_A + 6, 19, PLAN_C + 6, PLAN_B - 6, PLATE - 1, PLAN_D - 6);

  // Four-sided `steppedPier` dwarven granite buttresses
  for (const cx of [23, 50, 106, 133]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 102, half: 4, stone: PAL.graniteMid, trim: PAL.ironForged });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 102, half: 4, stone: PAL.graniteMid, trim: PAL.ironForged });
  }
  for (const cz of [26, 72, 118]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 102, half: 4, stone: PAL.graniteMid, trim: PAL.ironForged });
    steppedPier(frames.right, { center: cz, base: 18, spring: 102, half: 4, stone: PAL.graniteMid, trim: PAL.ironForged });
  }

  // --- FRONT PORCH PIERS, ARCHED PORTAL, COPPER CANOPY & STEIN SIGN (`MID_X = 78`) ---
  for (const [px0, px1] of [[57, 63], [93, 99]]) {
    g.box(px0 - 1, 18, PLAN_D, px1 + 1, 30, PLAN_D + 8, PAL.graniteMid);
    g.box(px0, 31, PLAN_D, px1, 96, PLAN_D + 6, basaltMasonry);
    g.box(px0 - 1, 62, PLAN_D, px1 + 1, 66, PLAN_D + 7, PAL.copperBurnished, MAT_METAL);
    g.box(px0 - 1, 96, PLAN_D, px1 + 1, 102, PLAN_D + 7, PAL.warmStone);
  }
  // Verdigris copper porch roof canopy & riveted brass brewhouse crest above portal (`y = 58..66`)
  g.box(55, 58, PLAN_D + 1, 101, 62, PLAN_D + 8, PAL.oakDark);
  g.box(54, 63, PLAN_D + 1, 102, 66, PLAN_D + 9, verdigrisRoof);
  g.box(71, 70, PLAN_D + 1, 85, 92, PLAN_D + 4, PAL.warmStone);
  g.box(74, 74, PLAN_D + 4, 82, 88, PLAN_D + 5, PAL.copperBurnished, MAT_METAL);
  g.box(76, 77, PLAN_D + 5, 80, 84, PLAN_D + 6, PAL.brass, MAT_METAL);
  g.clear(MID_X - 14, 19, PLAN_D - 6, MID_X + 14, 56, PLAN_D + 7);
  archRing(frames.front, {
    center: MID_X,
    spring: 42,
    radius: 13,
    thickness: 4,
    depth: 6,
    stone: PAL.warmStone,
    joint: PAL.slateDark,
    key: PAL.brass,
  });

  // --- EAST WING GIANT RIVETED RED-COPPER MASH KETTLE & GEOTHERMAL STEAM PIPES (`x = 138..158`) ---
  // Heavy basalt geothermal firebox base (`y = 18..36`)
  g.box(138, 18, 46, 158, 36, 92, basaltMasonry);
  g.box(138, 36, 45, 159, 39, 93, paint('ashlar', PAL.graniteMid));
  // Giant riveted red-copper mash tun body (`y = 40..78`) with 3 horizontal riveted brass hoops
  g.box(140, 40, 48, 156, 78, 90, paint('metal', PAL.copperRed), MAT_METAL);
  for (const hy of [46, 60, 74]) {
    g.box(139, hy, 47, 157, hy + 2, 91, PAL.brass, MAT_METAL);
  }
  // Stepped domed copper kettle hood & overhead geothermal steam pipe arcing into 2F kilning loft (`y = 79..98`)
  g.box(142, 79, 52, 154, 86, 86, paint('metal', PAL.copperBurnished), MAT_METAL);
  g.box(144, 87, 58, 152, 93, 80, paint('metal', PAL.copperDark), MAT_METAL);
  g.box(136, 88, 66, 150, 94, 72, PAL.copperBurnished, MAT_METAL); // steam manifold entering 2F
  g.box(146, 94, 66, 150, 104, 72, PAL.brass, MAT_METAL); // pressure-relief steam dome stack

  // --- REAR GEOTHERMAL STEAM-CONDENSER MANIFOLD & STEPPED KILN CHIMNEY BREAST (`z = PLAN_C`) ---
  // Projecting NE kiln chimney breast (`x = 109..125`, flue stays cleanly inside at x=115..119, z=27..31)
  g.box(108, 18, PLAN_C - 7, 126, 30, PLAN_C + 1, PAL.graniteMid);
  g.box(110, 31, PLAN_C - 5, 124, 108, PLAN_C + 1, basaltMasonry);
  g.box(109, 62, PLAN_C - 6, 125, 66, PLAN_C + 1, PAL.copperBurnished, MAT_METAL);
  // Projecting central rear geothermal steam-condenser rib & copper riser pipes (`x = 64..92`)
  g.box(63, 18, PLAN_C - 6, 93, 30, PLAN_C, PAL.graniteMid);
  g.box(65, 31, PLAN_C - 4, 91, 98, PLAN_C, basaltMasonry);
  for (const px of [70, 78, 86]) {
    g.box(px - 1, 28, PLAN_C - 6, px + 1, 96, PLAN_C - 4, PAL.copperBurnished, MAT_METAL);
  }
  g.box(64, 61, PLAN_C - 7, 92, 66, PLAN_C - 3, PAL.brass, MAT_METAL);
  g.box(64, 92, PLAN_C - 7, 92, 98, PLAN_C - 3, PAL.warmStone);

  // --- WEST OAK CASK LOADING CANOPY & STACKED ALE BARRELS (`x = 8..18, z = 54..90`) ---
  g.box(8, 18, 54, 18, 22, 90, paint('ashlar', PAL.graniteMid));
  for (const bz of [60, 72, 84]) {
    g.box(10, 23, bz - 4, 17, 32, bz + 4, PAL.oakPlank);
    g.box(10, 25, bz - 4, 17, 26, bz + 4, PAL.ironForged, MAT_METAL);
    g.box(10, 30, bz - 4, 17, 31, bz + 4, PAL.ironForged, MAT_METAL);
  }
  // Overhanging timber-and-verdigris cask shelter canopy (`y = 56..62`)
  g.box(8, 56, 54, 18, 58, 90, paint('timber', PAL.oakDark));
  g.box(8, 59, 53, 18, 62, 91, verdigrisRoof);
  g.box(9, 18, 55, 11, 56, 57, PAL.oakDark);
  g.box(9, 18, 87, 11, 56, 89, PAL.oakDark);

  // Dense stone eaves corbels along all 4 facades (`y = 94..102`)
  for (let cx = 26; cx <= 130; cx += 10) {
    g.box(cx - 2, 94, PLAN_D + 1, cx + 2, 102, PLAN_D + 5, PAL.warmStone);
    g.box(cx - 2, 94, PLAN_C - 5, cx + 2, 102, PLAN_C - 1, PAL.warmStone);
  }
  for (let cz = 34; cz <= 110; cz += 12) {
    g.box(PLAN_A - 5, 94, cz - 2, PLAN_A - 1, 102, cz + 2, PAL.warmStone);
    g.box(PLAN_B + 1, 94, cz - 2, PLAN_B + 5, 102, cz + 2, PAL.warmStone);
  }

  // --- WALKABLE 1F MASH HALL, DRY-CARVED WORT COOLING TROUGH, OAK STAIR & 2F KILNING LOFT ---
  // Dry-carved copper-rimmed malt-wort cooling trough (`x = 26..44, z = 82..112, ZERO static water`)
  g.box(26, 19, 82, 44, 27, 112, paint('ashlar', PAL.basaltMid));
  g.box(26, 27, 82, 44, 28, 112, paint('metal', PAL.copperBurnished), MAT_METAL);
  g.clear(28, 21, 84, 42, 29, 110);
  // Interior oak aging barrel row along north wall
  for (const bx of [58, 70, 82]) {
    g.box(bx - 4, 19, 32, bx + 4, 29, 44, PAL.oakPlank);
    g.box(bx - 4, 22, 32, bx + 4, 23, 44, PAL.ironForged, MAT_METAL);
  }
  // 2F malt-kilning oak loft floor (`FLOOR_2_Y = 66`) & barley malt drying bins
  g.box(24, FLOOR_2_Y - 1, 26, 132, FLOOR_2_Y + 1, 118, PAL.oakPlank);
  g.box(74, FLOOR_2_Y + 2, 54, 102, FLOOR_2_Y + 10, 78, PAL.oakDark);
  g.box(76, FLOOR_2_Y + 4, 56, 100, FLOOR_2_Y + 9, 76, PAL.barleyMalt);
  // Solid oak staircase rising from 1F (`z = 76`) to 2F (`z = 38`) along west interior wall
  for (let step = 0; step < 16; step++) {
    const sy = 19 + step * 3;
    const sz = 76 - step * 2;
    g.box(26, 19, sz - 1, 38, sy + 2, sz + 1, PAL.oakDark);
    g.box(26, sy + 2, sz - 1, 38, sy + 2, sz + 1, PAL.oakPlank);
  }
  g.clear(26, FLOOR_2_Y - 1, 32, 39, FLOOR_2_Y + 24, 54);

  // --- NORTHEAST GEOTHERMAL MALT-KILN HEARTH & TRUE UNOBSTRUCTED CHIMNEY ---
  g.box(111, 18, 23, 123, KILN_FLUE.topY, 35, basaltMasonry);
  g.box(110, KILN_FLUE.topY - 2, 22, 124, KILN_FLUE.topY, 36, PAL.copperBurnished, MAT_METAL);
  g.clear(114, 20, 29, 120, 32, 37); // open kiln hearth facing south into mash hall
  g.box(115, 20, 27, 119, 22, 31, PAL.kilnEmber, MAT_LAMP);

  // --- RECESSED MULLIONED WINDOWS WITH PROJECTING STONE HOODS & BRASS SILLS (`16 glassPanes`) ---
  const addBrewWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 4;
      const zOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const zOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.warmStone);
      g.box(u0 - 3, y1 + 1, zOut0, u1 + 3, y1 + 3, zOut1, PAL.warmStone);
      g.box(u0 - 3, y0 - 3, zOut0, u1 + 3, y0 - 1, zOut1, PAL.brass, MAT_METAL);
      g.clear(u0, y0, zMin - 2, u1, y1, zMax + 2);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.walnut);
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -1.5 : 1.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.glassAmberTint,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 4 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 4;
      const xOut0 = outwardSign > 0 ? wallPos + 1 : wallPos - 4;
      const xOut1 = outwardSign > 0 ? wallPos + 4 : wallPos - 1;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.warmStone);
      g.box(xOut0, y1 + 1, u0 - 3, xOut1, y1 + 3, u1 + 3, PAL.warmStone);
      g.box(xOut0, y0 - 3, u0 - 3, xOut1, y0 - 1, u1 + 3, PAL.brass, MAT_METAL);
      g.clear(xMin - 2, y0, u0, xMax + 2, y1, u1);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.walnut);
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -1.5 : 1.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.glassAmberTint,
      });
    }
  };

  // Front windows (4)
  addBrewWindow('front', 32, 42, 34, 52, PLAN_D, 1);
  addBrewWindow('front', 114, 124, 34, 52, PLAN_D, 1);
  addBrewWindow('front', 32, 42, 72, 90, PLAN_D, 1);
  addBrewWindow('front', 114, 124, 72, 90, PLAN_D, 1);
  // Rear windows (4)
  addBrewWindow('rear', 32, 42, 34, 52, PLAN_C, -1);
  addBrewWindow('rear', 96, 104, 34, 52, PLAN_C, -1);
  addBrewWindow('rear', 32, 42, 72, 90, PLAN_C, -1);
  addBrewWindow('rear', 96, 104, 72, 90, PLAN_C, -1);
  // Left windows (4)
  addBrewWindow('left', 36, 46, 34, 52, PLAN_A, -1);
  addBrewWindow('left', 98, 108, 34, 52, PLAN_A, -1);
  addBrewWindow('left', 36, 46, 72, 90, PLAN_A, -1);
  addBrewWindow('left', 98, 108, 72, 90, PLAN_A, -1);
  // Right windows (4 — flanking the central East Mash Kettle Wing)
  addBrewWindow('right', 32, 40, 34, 52, PLAN_B, 1);
  addBrewWindow('right', 100, 110, 34, 52, PLAN_B, 1);
  addBrewWindow('right', 32, 40, 72, 90, PLAN_B, 1);
  addBrewWindow('right', 100, 110, 72, 90, PLAN_B, 1);

  // Exterior copper lantern sconces flanking the south portal
  if (!isLod1) {
    for (const lx of [60, 96]) {
      g.box(lx - 1, 46, PLAN_D + 6, lx + 1, 52, PLAN_D + 8, PAL.ironForged, MAT_METAL);
      g.box(lx, 48, PLAN_D + 7, lx, 50, PLAN_D + 8, PAL.lanternWarm, MAT_LAMP);
    }
  }

  // --- COPPERANVIL BREWHOUSE BANNERS (`clothParts`, STRICT `pin: 'top'`) ---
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
  addBanner(60, 82, PLAN_D + 7, 8, 20, 0, PAL.bannerCrimson);
  addBanner(96, 82, PLAN_D + 7, 8, 20, 0, PAL.bannerCharcoal);
  addBanner(58, 82, PLAN_C - 6, 8, 20, Math.PI, PAL.bannerCrimson);
  addBanner(98, 82, PLAN_C - 6, 8, 20, Math.PI, PAL.bannerCharcoal);
  addBanner(PLAN_A - 4, 82, 62, 8, 18, -Math.PI * 0.5, PAL.bannerCrimson);
  addBanner(PLAN_A - 4, 82, 82, 8, 18, -Math.PI * 0.5, PAL.bannerCharcoal);
  addBanner(PLAN_B + 4, 82, 36, 8, 18, Math.PI * 0.5, PAL.bannerCrimson);
  addBanner(PLAN_B + 4, 82, 106, 8, 18, Math.PI * 0.5, PAL.bannerCharcoal);
}

/**
 * 3. Stepped Dwarven Stone Gables, Verdigris Slate Roof, Copper Ridge Vent & FINAL Flue Carve.
 */
function buildSteppedGableRoofAndCarveFlue(g) {
  const halfSpan = Math.floor((PLAN_B - PLAN_A) * 0.5); // 60
  const roofH = 38; // ridge at y = 146
  for (let step = 0; step < roofH; step++) {
    const y = PLATE + step;
    const inset = Math.floor((step * (halfSpan - 8)) / roofH);
    const x0 = PLAN_A - 2 + inset;
    const x1 = PLAN_B + 2 - inset;
    if (x1 <= x0 + 2) break;
    // Verdigris slate pitched roof body
    g.box(x0, y, PLAN_C - 2, x1, y, PLAN_D + 2, verdigrisRoof);
    // Stepped dwarven stone gables on Front & Rear (quantized every 6 voxels for crisp steps)
    const qStep = Math.floor(step / 6) * 6;
    const gInset = Math.floor((qStep * (halfSpan - 8)) / roofH);
    const gx0 = PLAN_A + gInset;
    const gx1 = PLAN_B - gInset;
    g.box(gx0, y, PLAN_C, gx1, y, PLAN_C + 4, basaltMasonry);
    g.box(gx0, y, PLAN_D - 4, gx1, y, PLAN_D, basaltMasonry);
    if (step % 6 === 5) {
      g.box(gx0 - 1, y, PLAN_C - 1, gx1 + 1, y + 1, PLAN_C + 5, PAL.warmStone);
      g.box(gx0 - 1, y, PLAN_D - 5, gx1 + 1, y + 1, PLAN_D + 1, PAL.warmStone);
    }
  }
  // Copper steam-vent ridge monitor running along the roof crest (`y = 145..154`)
  g.box(MID_X - 6, 144, PLAN_C + 18, MID_X + 6, 150, PLAN_D - 18, PAL.copperBurnished, MAT_METAL);
  g.box(MID_X - 8, 151, PLAN_C + 16, MID_X + 8, 153, PLAN_D - 16, PAL.brass, MAT_METAL);

  // Re-assert NE geothermal kiln chimney stack cleanly above roof
  g.box(111, 102, 23, 123, KILN_FLUE.topY, 35, basaltMasonry);
  g.box(110, KILN_FLUE.topY - 2, 22, 124, KILN_FLUE.topY, 36, PAL.copperBurnished, MAT_METAL);

  // FINAL PASS: Carve the Geothermal Malt-Kiln Flue 100% unobstructed from hearth to open sky!
  g.clear(KILN_FLUE.x0, 23, KILN_FLUE.z0, KILN_FLUE.x1, KILN_FLUE.topY + 4, KILN_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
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
  buildBrewhouseBodyAndKettle(g, frames, isLod1, panesRaw, clothRaw);
  buildSteppedGableRoofAndCarveFlue(g);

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
      id: 'copper_kettle_agitator_impeller',
      kind: 'kettle_agitator',
      pivot: { x: toX(148), y: toY(64), z: toZ(69) },
      axis: 'y',
    },
    {
      id: 'geothermal_steam_pressure_cowl',
      kind: 'steam_vent_cowl',
      pivot: { x: toX(148), y: toY(102), z: toZ(69) },
      axis: 'y',
    },
  ];

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":4.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.9063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0303,"y":0.125,"z":0.1266},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0303,"y":0.125,"z":-0.6234},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0303,"y":0.125,"z":0.1266},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0303,"y":0.125,"z":1.1241},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0.125,"z":0.3741},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0.125,"z":1.1241},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0303,"y":0.125,"z":-0.0481},"yaw":3.1416},"contactLocal":{"position":{"x":1.0303,"y":0.125,"z":-0.7481},"yaw":3.1416},"exitLocal":{"position":{"x":1.0303,"y":0.125,"z":-0.0481},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.725,"z":3.8063},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.725,"z":2.9563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.725,"z":3.8063},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,4.0063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0303,0.125,-0.6234],"domain":"brewing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0303,0.125,0.3741]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0303,0.125,-0.7481],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.725,2.9563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6126,10.425,9.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0881,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.7898,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.0881,0.25,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.7898,"z":0,"hx":1.939,"hz":3.1588,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.979,"z":0,"hx":1.7498,"hz":3.1588,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.7898,"z":0,"hx":1.939,"hz":3.1588,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.979,"z":0,"hx":1.7498,"hz":3.1588,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.8203,0.25,0],[1.1041,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-0.8203,3.25,0],[1.1041,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.7898,0.25,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.979,0.25,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.7898,3.25,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.979,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-2.0881,"z":0,"hx":1.6407,"hz":3.1588,"floorY":0.25,"ceiling":2.85},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.6807,"z":0,"hx":2.0482,"hz":3.1588,"floorY":0.25,"ceiling":2.85},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-2.0881,"z":0,"hx":1.6407,"hz":3.1588,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.6807,"z":0,"hx":2.0482,"hz":3.1588,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.2677,0.25,0],[0.6566,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.2677,3.25,0],[0.6566,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-2.0881,0.25,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.6807,0.25,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-2.0881,3.25,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.6807,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c3_ca_bld_geothermal_malt_brewhouse_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_ca_bld_geothermal_malt_brewhouse_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
