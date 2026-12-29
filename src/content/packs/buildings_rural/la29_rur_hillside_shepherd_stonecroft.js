/**
 * @file src/content/packs/buildings_rural/la29_rur_hillside_shepherd_stonecroft.js
 * Session 4 LA29 Seat 1 Dedicated Mastercraft Architecture Module:
 * `c5_rur_hillside_shepherd_stonecroft` (Hillside Shepherd Stonecroft / 山坡牧羊人石屋农舍)
 *
 * Highland Dry-Stone Shepherd Croft, Battered Slope Buttresses & Walled Sheepfold:
 *  1. Deep Solid Highland Fieldstone Slope Foundation (`minY = -1.0m`): continuous sub-grade
 *     fieldstone footing descending to `gy = 0`, shifted cleanly on both LOD0 and LOD1 via
 *     direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. West Dry-Stone Sheepfold Enclosure, Covered Hay Manger & Zero-Water Stone Trough:
 *     moss-coped dry-stone sheepfold wall with timber paddock gate, covered golden hay
 *     manger lean-to, stacked sheared wool bales, and a dry-carved highland stone watering
 *     trough (`spec.waterBasin`, `interiorMeta.waterBasins`, ZERO static water voxels).
 *  3. Walkable Flagstone Hearth Hall, Wool Loft & True Unobstructed Rear Stone Chimney:
 *     stepped battered east hillside buttresses, walkable `shepherd_hearth_hall` with
 *     wool-carding bench and solid oak interior stair to `hay_and_wool_loft` (`+3.00m`),
 *     and a projecting north stone-and-brick chimney breast with a TRUE UNOBSTRUCTED
 *     VERTICAL THROUGH-FLUE rising cleanly to `+8.125m` (`interiorMeta.hearth`,
 *     `interiorMeta.smokeFlue`, `interiorMeta.facilities.hearths`).
 *  4. Mossy Highland Slate Gable Roof, Shuttered Windows & Wool-Plaid Awnings:
 *     heavy mossy-slate pitched roof with twin dormers and exposed rafter tails, 16 deep
 *     shuttered croft windows (`glassPanes`), 8 highland wool-tartan awnings and shepherd
 *     pennants (`clothParts`, strict `pin: 'top'`), and `kineticParts = []` with
 *     `kineticMetadata`.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_hillside_shepherd_stonecroft';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid highland fieldstone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 176;
const DIM_Y = 152;
const DIM_Z = 140;

const PLAN_A = 46;
const PLAN_B = 158;
const PLAN_C = 22;
const PLAN_D = 114;
const MID_X = 102;
const MID_Z = 68;

const FLOOR_1_Y = 18; // +0.125m flagstone hearth hall floor
const LOFT_Y = 64; // +3.000m upper hay & wool storage loft
const PLATE = 92; // +4.750m mossy-slate eaves plate

// Unobstructed north projecting stone-and-brick shepherd chimney flue
const CROFT_FLUE = Object.freeze({ x0: 100, x1: 104, z0: 18, z1: 22, topY: 146 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

// Dry-carved highland stone sheep watering trough in West sheepfold (ZERO static water voxels)
const SHEEP_TROUGH_BASIN = Object.freeze({
  id: 'west_sheepfold_watering_trough',
  kind: 'stone_watering_trough',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(27),
  waterLevelY: toY(25),
  inlet: Object.freeze({ x: toX(24), y: toY(27), z: toZ(76) }),
  outlet: Object.freeze({ x: toX(24), y: toY(20), z: toZ(96) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(18), y: toY(20), z: toZ(76) }),
    max: Object.freeze({ x: toX(30), y: toY(27), z: toZ(98) }),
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
  name: '山坡牧羊人石屋农舍',
  nameEn: 'Hillside Shepherd Stonecroft',
  buildingRole: 'hillside_shepherd_stonecroft',
  tier: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 24 / 16,
  doorH: 36 / 16,
  waterBasin: SHEEP_TROUGH_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'shepherd_stone_hearth',
  hearthCenter: Object.freeze({ x: toX(102), y: toY(24), z: toZ(20) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(CROFT_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([SHEEP_TROUGH_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_croft_stone_portal',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_sheepfold_side_door',
      side: 'left',
      x: toX(PLAN_A),
      y: FLOOR1_M,
      z: toZ(86),
      clearWidthM: +(18 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'southeast_oak_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(144), y: FLOOR1_M, z: toZ(102) }),
      end: Object.freeze({ x: toX(144), y: LOFT_M, z: toZ(70) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'shepherd_croft_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(102), y: toY(24), z: toZ(20) }),
    outlet: Object.freeze({ x: toX(102), y: toY(CROFT_FLUE.topY), z: toZ(20) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(CROFT_FLUE.x0), y: toY(22), z: toZ(CROFT_FLUE.z0) }),
      max: Object.freeze({ x: toX(CROFT_FLUE.x1), y: toY(CROFT_FLUE.topY), z: toZ(CROFT_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'shepherd_hearth_hall',
      name: '一层干砌石屋壁炉起居厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(50), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(154), y: LOFT_M, z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'hay_and_wool_loft',
      name: '二层干草羊毛储藏阁楼',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(50), y: LOFT_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(154), y: toY(PLATE), z: toZ(68) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'wool_carding_table', role: 'workbench', x: toX(98), y: FLOOR1_M, z: toZ(68) }),
    Object.freeze({ id: 'north_shepherd_hearth', role: 'hearth', x: toX(102), y: FLOOR1_M, z: toZ(28) }),
    Object.freeze({ id: 'west_sheepfold_manger', role: 'manger', x: toX(28), y: FLOOR1_M, z: toZ(54) }),
  ]),
});

// Highland Dry-Stone Ashlar, Mossy Slate, Oak Timber, Golden Hay & Sheared Wool Palette
const PAL = Object.freeze({
  plinthDark: 0x45413c,
  plinthMid: 0x55504a,
  wainscot: 0x736d65,
  quoinStone: 0x878077,
  wallStoneA: 0x8f887e,
  wallStoneB: 0x999287,
  flagstoneA: 0x6e6860,
  flagstoneB: 0x5c5750,
  brickChimney: 0x7a4b3a,
  timberDark: 0x3d291b,
  timberMid: 0x593d28,
  plankOak: 0x785336,
  shutterBrown: 0x4a382b,
  roofSlateA: 0x4b5945,
  roofSlateB: 0x3b4537,
  roofRidge: 0x2f382c,
  mossGreen: 0x4d6b2a,
  mossDark: 0x354d1c,
  hayGold: 0xdab248,
  woolLight: 0xf2ede2,
  woolWarm: 0xe3ddd0,
  plaidRust: 0x7a382a,
  plaidMoss: 0x455c3c,
  windowWarm: 0xe8c47a,
  lanternWarm: 0xffc857,
  hearthEmber: 0xff7b24,
  ironDark: 0x2d3033,
});

const P_HIGHLAND_ASHLAR = paint('ashlar', PAL.wallStoneA); // highland_dry_stone_wall
const P_MOSSY_SLATE = paint('tile', PAL.roofSlateA); // mossy_highland_slate_roof

function highlandAshlar(x, y, z) {
  const m = (x * 7 + y * 13 + z * 11) % 13;
  if (m === 0 && y <= 34) return PAL.mossGreen;
  return P_HIGHLAND_ASHLAR(x, y, z);
}

function mossySlateRoof(x, y, z) {
  const m = (x * 5 + y * 11 + z * 7) % 14;
  if (m === 0) return PAL.mossGreen;
  return P_MOSSY_SLATE(x, y, z);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

/**
 * 1. Deep Solid Highland Fieldstone Slope Foundation (`minY = -1.0m`) & Flagstone Yard.
 */
function buildFoundation(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 8, PAL.plinthDark, 'stone');
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 8, PAL.plinthMid, 'stone');
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 10, PAL.quoinStone, 'ashlar');
  // Flagstone floor inside croft, front step apron & west sheepfold yard (`y = 18`)
  g.box(12, 18, 16, DIM_X - 10, 18, DIM_Z - 10, (x, y, z) =>
    (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.flagstoneA : PAL.flagstoneB,
    'stone'
  );
}

/**
 * 2. Dry-Stone Shepherd Croft Body, East Battered Hillside Buttresses, West Walled
 *    Sheepfold & Covered Hay Manger, Dry-Carved Watering Trough & Rear Chimney Breast.
 */
function buildStonecroftAndSheepfold(g, frames, isLod1, panesRaw, clothRaw) {
  // Thick dry-stone ashlar walls (`4 voxels thick`, `y = 18..PLATE`)
  g.box(PLAN_A, 18, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, highlandAshlar, 'ashlar');
  g.box(PLAN_A, 18, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, highlandAshlar, 'ashlar');
  g.box(PLAN_A, 18, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, highlandAshlar, 'ashlar');
  g.box(PLAN_B - 3, 18, PLAN_C, PLAN_B, PLATE, PLAN_D, highlandAshlar, 'ashlar');

  // Heavy battered stone water-table drip course (`y = 18..24`) & timber eaves collar (`y = 88..92`)
  g.box(PLAN_A - 2, 18, PLAN_C - 2, PLAN_B + 2, 23, PLAN_D + 2, PAL.plinthMid, 'stone');
  g.box(PLAN_A - 2, 54, PLAN_C - 2, PLAN_B + 2, 57, PLAN_D + 2, PAL.quoinStone, 'ashlar');
  g.box(PLAN_A - 2, 88, PLAN_C - 2, PLAN_B + 2, 92, PLAN_D + 2, PAL.timberDark, 'timber');

  // Hollow out walkable hearth hall
  clearBox(g, PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` highland stone quoins & hillside buttresses
  for (const cx of [50, 76, 128, 154]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.plinthMid });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.plinthMid });
  }
  for (const cz of [26, 52, 84, 110]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.plinthMid });
    steppedPier(frames.right, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.plinthMid });
  }

  // East Heavy Battered Hillside Buttresses bracing against mountain slope (`x = PLAN_B..PLAN_B + 8`)
  for (const bz of [34, 68, 102]) {
    g.box(PLAN_B, 18, bz - 5, PLAN_B + 8, 38, bz + 5, highlandAshlar, 'ashlar');
    g.box(PLAN_B, 39, bz - 4, PLAN_B + 6, 62, bz + 4, highlandAshlar, 'ashlar');
    g.box(PLAN_B, 63, bz - 3, PLAN_B + 4, 86, bz + 3, PAL.quoinStone, 'ashlar');
  }
  // Exposed overhanging eave rafter tails on all 4 facades (`y = 84..91`)
  for (const cx of [62, 88, 114, 140]) {
    g.box(cx - 1, 84, PLAN_D + 1, cx + 1, 91, PLAN_D + 4, PAL.timberDark, 'timber');
    g.box(cx - 1, 84, PLAN_C - 4, cx + 1, 91, PLAN_C - 1, PAL.timberDark, 'timber');
  }
  for (const cz of [40, 68, 96]) {
    g.box(PLAN_A - 4, 84, cz - 1, PLAN_A - 1, 91, cz + 1, PAL.timberDark, 'timber');
    g.box(PLAN_B + 1, 84, cz - 1, PLAN_B + 4, 91, cz + 1, PAL.timberDark, 'timber');
  }

  // --- SOUTH FRONT ARCHED STONE DOORWAY & TIMBER STORM PORCH ---
  clearBox(g, MID_X - 12, 19, PLAN_D - 4, MID_X + 12, 52, PLAN_D + 4);
  archRing(frames.front, {
    center: MID_X,
    spring: 38,
    radius: 12,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  // Timber inner door jambs & lintel recess framing the open stone archway
  g.box(MID_X - 13, 19, PLAN_D - 3, MID_X - 12, 39, PLAN_D + 1, PAL.timberDark, 'timber');
  g.box(MID_X + 12, 19, PLAN_D - 3, MID_X + 13, 39, PLAN_D + 1, PAL.timberDark, 'timber');
  g.box(MID_X - 11, 19, PLAN_D + 1, MID_X + 11, 19, PLAN_D + 4, PAL.plinthDark, 'stone');
  for (const vx of [82, 122]) {
    g.box(vx - 2, 19, PLAN_D + 8, vx + 2, 58, PLAN_D + 12, highlandAshlar, 'ashlar');
  }
  g.box(78, 57, PLAN_D, 126, 61, PLAN_D + 14, PAL.timberDark, 'timber');
  g.box(80, 61, PLAN_D, 124, 65, PLAN_D + 10, mossySlateRoof, 'tile');
  g.box(82, 65, PLAN_D, 122, 68, PLAN_D + 6, mossySlateRoof, 'tile');
  // Sculpted, beveled, twine-bound sheared wool bales beside front porch
  const woolBaleCol = (x, y, z) => {
    const hash = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 7;
    return hash === 0 ? 0xd4cbba : hash < 3 ? PAL.woolWarm : PAL.woolLight;
  };
  const stampWoolBale = (x0, y0, z0, x1, y1, z1) => {
    // Beveled core (chamfered top/side edges for organic bundled fleece silhouette)
    g.box(x0 + 1, y0, z0, x1 - 1, y1, z1, woolBaleCol, 'fabric');
    g.box(x0, y0 + 1, z0 + 1, x1, y1 - 1, z1 - 1, woolBaleCol, 'fabric');
    g.box(x0 + 1, y0 + 1, z0, x1 - 1, y1 - 1, z1, woolBaleCol, 'fabric');
    // Hemp twine lashing straps wrapping the fleece bale
    for (const tx of [x0 + 3, x1 - 3]) {
      g.box(tx, y0, z0, tx, y1, z1, PAL.timberMid, 'timber');
    }
    g.box(x0, (y0 + y1) >> 1, z0 + 1, x1, (y0 + y1) >> 1, z1 - 1, PAL.timberMid, 'timber');
  };
  stampWoolBale(64, 19, PLAN_D + 3, 76, 28, PLAN_D + 10);
  stampWoolBale(66, 29, PLAN_D + 4, 74, 35, PLAN_D + 9);
  g.box(128, 19, PLAN_D + 3, 140, 27, PLAN_D + 9, PAL.plankOak, 'timber'); // shearing bench

  // Warm shepherd lanterns flanking front portal & sheepfold gate
  for (const [lx, ly, lz] of [
    [84, 52, PLAN_D + 13],
    [120, 52, PLAN_D + 13],
    [20, 38, 120],
    [40, 38, 120],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, PAL.ironDark, 'iron');
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternWarm, 'emissive_rune');
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, 'iron');
  }

  // --- WEST DRY-STONE SHEEPFOLD ENCLOSURE, COVERED HAY MANGER & DRY WATERING TROUGH ---
  // Low moss-coped dry-stone paddock perimeter wall (`x = 12..46, z = 44..122, y = 19..34`)
  g.box(12, 19, 44, 16, 33, 122, highlandAshlar, 'ashlar');
  g.box(12, 34, 44, 16, 35, 122, PAL.mossGreen, 'foliage');
  g.box(12, 19, 44, PLAN_A, 33, 48, highlandAshlar, 'ashlar');
  g.box(12, 19, 118, 22, 33, 122, highlandAshlar, 'ashlar');
  g.box(38, 19, 118, PLAN_A, 33, 122, highlandAshlar, 'ashlar');
  // Timber sheepfold gateposts & half-open timber hurdle gate (`x = 22..38, z = 118..122`)
  g.box(21, 19, 118, 23, 38, 122, PAL.timberDark, 'timber');
  g.box(37, 19, 118, 39, 38, 122, PAL.timberDark, 'timber');
  g.box(23, 24, 119, 37, 26, 121, PAL.plankOak, 'timber');
  g.box(23, 31, 119, 37, 33, 121, PAL.plankOak, 'timber');
  // Covered golden hay manger lean-to (`x = 14..46, z = 44..66, y = 19..56`)
  g.box(14, 19, 64, 17, 50, 66, PAL.timberDark, 'timber');
  g.box(13, 50, 42, PLAN_A, 54, 68, PAL.timberMid, 'timber');
  g.box(13, 54, 42, PLAN_A, 58, 66, mossySlateRoof, 'tile');
  g.box(18, 19, 49, 42, 30, 61, paint('timber', PAL.plankOak), 'timber'); // wooden manger crib
  g.box(20, 29, 51, 40, 38, 59, paint('thatch', PAL.hayGold), 'thatch'); // heaped golden highland hay
  // Dry-carved stone sheep watering trough (`x = 16..32, z = 74..100, y = 19..27`) — ZERO static water!
  g.box(16, 19, 74, 32, 27, 100, highlandAshlar, 'ashlar');
  clearBox(g, 18, 21, 76, 30, 29, 98); // clean dry hollow stone basin
  // Walkable west side doorway from croft hall into sheepfold
  clearBox(g, PLAN_A - 4, 19, 77, PLAN_A + 4, 51, 95);

  // --- NORTH PROJECTING STONE-AND-BRICK CHIMNEY BREAST & TRUE FLUE ---
  g.box(94, 18, 14, 110, 64, 26, highlandAshlar, 'ashlar');
  g.box(96, 65, 15, 108, 112, 25, paint('ashlar', PAL.brickChimney), 'ashlar');
  g.box(97, 113, 16, 107, CROFT_FLUE.topY, 24, PAL.brickChimney, 'ashlar');
  g.box(96, CROFT_FLUE.topY - 2, 15, 108, CROFT_FLUE.topY, 25, PAL.ironDark, 'iron');
  // Open shepherd hearth firebox facing south into hearth hall (`y = 20..32`)
  clearBox(g, 99, 20, 20, 105, 32, 28);
  g.box(100, 20, 19, 104, 22, 23, PAL.hearthEmber, 'emissive_rune');

  // --- WALKABLE INTERIOR WOOL TABLE, UPPER LOFT & SOLID OAK STAIR ---
  g.box(88, 19, 62, 112, 28, 74, paint('timber', PAL.timberMid), 'timber');
  g.box(90, 29, 64, 98, 33, 72, PAL.woolLight, 'fabric');
  g.box(50, LOFT_Y, 26, 154, LOFT_Y + 2, 68, PAL.plankOak, 'timber');
  g.box(50, LOFT_Y + 3, 66, 154, LOFT_Y + 11, 68, PAL.timberDark, 'timber');
  clearBox(g, 52, LOFT_Y + 4, 66, 152, LOFT_Y + 9, 68);
  // Solid stepped oak staircase along southeast interior wall (`x = 138..150, z = 102..70`)
  for (let step = 0; step < 15; step++) {
    const sy = 19 + step * 3;
    const sz = 102 - step * 2;
    g.box(138, 19, sz - 1, 150, sy + 2, sz + 1, PAL.timberMid, 'timber');
    g.box(138, sy + 2, sz - 1, 150, sy + 2, sz + 1, PAL.plankOak, 'timber');
  }
  clearBox(g, 138, LOFT_Y, 64, 151, LOFT_Y + 20, 74);

  // --- RECESSED SHUTTERED CROFT WINDOWS (`16 glassPanes`) ---
  const addCroftWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.timberDark, 'timber');
      clearBox(g, u0, y0, zMin - 1, u1, y1, zMax + 1);
      const zShut = wallPos + outwardSign * 2;
      g.box(u0 - 4, y0, zShut, u0 - 2, y1, zShut, PAL.shutterBrown, 'timber');
      g.box(u1 + 2, y0, zShut, u1 + 4, y1, zShut, PAL.shutterBrown, 'timber');
      g.box(u0 - 2, y0 - 3, zShut - outwardSign, u1 + 2, y0 - 1, zShut + outwardSign, PAL.quoinStone, 'ashlar');
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.plankOak, 'timber');
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.windowWarm,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.timberDark, 'timber');
      clearBox(g, xMin - 1, y0, u0, xMax + 1, y1, u1);
      const xShut = wallPos + outwardSign * 2;
      g.box(xShut, y0, u0 - 4, xShut, y1, u0 - 2, PAL.shutterBrown, 'timber');
      g.box(xShut, y0, u1 + 2, xShut, y1, u1 + 4, PAL.shutterBrown, 'timber');
      g.box(xShut - outwardSign, y0 - 3, u0 - 2, xShut + outwardSign, y0 - 1, u1 + 2, PAL.quoinStone, 'ashlar');
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.plankOak, 'timber');
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.windowWarm,
      });
    }
  };

  // Front windows (4)
  addCroftWindow('front', 58, 70, 30, 44, PLAN_D, 1);
  addCroftWindow('front', 134, 146, 30, 44, PLAN_D, 1);
  addCroftWindow('front', 58, 70, 66, 80, PLAN_D, 1);
  addCroftWindow('front', 134, 146, 66, 80, PLAN_D, 1);
  // Rear windows (4 flanking north chimney breast)
  addCroftWindow('rear', 58, 70, 30, 44, PLAN_C, -1);
  addCroftWindow('rear', 134, 146, 30, 44, PLAN_C, -1);
  addCroftWindow('rear', 58, 70, 66, 80, PLAN_C, -1);
  addCroftWindow('rear', 134, 146, 66, 80, PLAN_C, -1);
  // Left windows (4)
  addCroftWindow('left', 32, 44, 66, 80, PLAN_A, -1);
  addCroftWindow('left', 62, 74, 66, 80, PLAN_A, -1);
  addCroftWindow('left', 92, 104, 66, 80, PLAN_A, -1);
  addCroftWindow('left', 30, 42, 30, 42, PLAN_A, -1);
  // Right windows (4)
  addCroftWindow('right', 46, 58, 30, 44, PLAN_B, 1);
  addCroftWindow('right', 78, 90, 30, 44, PLAN_B, 1);
  addCroftWindow('right', 46, 58, 66, 80, PLAN_B, 1);
  addCroftWindow('right', 78, 90, 66, 80, PLAN_B, 1);

  // --- HIGHLAND WOOL-PLAID AWNINGS & SHEPHERD PENNANTS (`clothParts`, STRICT `pin: 'top'`) ---
  const addCloth = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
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
  addCloth(64, 49, PLAN_D + 3, 18, 6, 0, PAL.plaidRust);
  addCloth(140, 49, PLAN_D + 3, 18, 6, 0, PAL.plaidMoss);
  addCloth(80, 50, PLAN_D + 13, 6, 16, 0, PAL.plaidRust);
  addCloth(124, 50, PLAN_D + 13, 6, 16, 0, PAL.plaidRust);
  addCloth(64, 49, PLAN_C - 3, 18, 6, Math.PI, PAL.plaidMoss);
  addCloth(140, 49, PLAN_C - 3, 18, 6, Math.PI, PAL.plaidRust);
  addCloth(PLAN_A - 3, 62, 68, 20, 6, -Math.PI * 0.5, PAL.plaidMoss);
  addCloth(PLAN_B + 3, 62, 68, 20, 6, Math.PI * 0.5, PAL.plaidRust);

  if (!isLod1) {
    // Mossy highland heather & stone plinth accents
    for (const [hx, hz] of [[PLAN_A - 1, PLAN_D + 1], [PLAN_B + 1, PLAN_D + 1], [PLAN_B + 1, PLAN_C - 1]]) {
      g.box(hx - 1, 19, hz - 1, hx + 1, 32, hz + 1, PAL.mossDark, 'foliage');
      g.box(hx - 1, 26, hz - 1, hx + 1, 36, hz + 1, PAL.mossGreen, 'foliage');
    }
  }
}

/**
 * 3. Mossy Highland Slate Pitched Gable Roof with Twin Dormers + FINAL Unobstructed Flue Carve.
 */
function buildSlateRoofAndCarveFlue(g) {
  for (let s = 0; s <= 22; s++) {
    const y0 = 91 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1) break;
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 4), highlandAshlar, 'ashlar');
    g.box(PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), highlandAshlar, 'ashlar');
    g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 4, mossySlateRoof, 'tile');
    g.box(PLAN_A - 6, y0, z1 - 4, PLAN_B + 6, y0 + 1, z1, mossySlateRoof, 'tile');
    g.box(PLAN_A - 6, y0, z0, PLAN_A - 4, y0 + 2, z0 + 3, PAL.timberDark, 'timber');
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_A - 4, y0 + 2, z1, PAL.timberDark, 'timber');
    g.box(PLAN_B + 4, y0, z0, PLAN_B + 6, y0 + 2, z0 + 3, PAL.timberDark, 'timber');
    g.box(PLAN_B + 4, y0, z1 - 3, PLAN_B + 6, y0 + 2, z1, PAL.timberDark, 'timber');
    if (z1 - z0 <= 8) {
      g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 2, z1, PAL.roofRidge, 'tile');
      break;
    }
  }
  g.box(PLAN_A - 6, 134, MID_Z - 3, PLAN_B + 6, 137, MID_Z + 3, PAL.roofRidge, 'tile');

  // Twin Pitched Dormers on South & North roof slopes (`x = 90..114, y = 96..118`)
  for (const [z0, z1] of [[PLAN_D - 14, PLAN_D + 2], [PLAN_C - 2, PLAN_C + 14]]) {
    g.box(90, 96, z0, 114, 110, z1, highlandAshlar, 'ashlar');
    g.box(89, 96, z0, 91, 110, z1, PAL.timberDark, 'timber');
    g.box(113, 96, z0, 115, 110, z1, PAL.timberDark, 'timber');
    for (let ds = 0; ds <= 7; ds++) {
      g.box(88 + ds * 2, 110 + ds, z0 - 2, 116 - ds * 2, 111 + ds, z1 + 2, mossySlateRoof, 'tile');
    }
  }

  // Re-assert North brick-and-stone chimney cleanly above the roof overhang
  g.box(97, 90, 16, 107, CROFT_FLUE.topY, 24, PAL.brickChimney, 'ashlar');
  g.box(96, CROFT_FLUE.topY - 2, 15, 108, CROFT_FLUE.topY, 25, PAL.ironDark, 'iron');

  // FINAL PASS: Carve the Shepherd Stone Hearth Flue 100% unobstructed from hearth to open sky!
  clearBox(g, CROFT_FLUE.x0, 23, CROFT_FLUE.z0, CROFT_FLUE.x1, CROFT_FLUE.topY + 4, CROFT_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const frames = {
    front: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'front', PLAN_D)),
    rear: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'rear', PLAN_C)),
    left: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'left', PLAN_A)),
    right: ((_w) => (u0, v0, d0, u1, v1, d1, c, k = 'ashlar') => _w(u0, v0, d0, u1, v1, d1, c, k))(wallFrame(g, 'right', PLAN_B)),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildStonecroftAndSheepfold(g, frames, isLod1, panesRaw, clothRaw);
  buildSlateRoofAndCarveFlue(g);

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

  // Attach required LA28/LA29 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = [
    {
      id: 'west_sheepfold_hurdle_gate',
      kind: 'hinged_gate',
      pivot: { x: toX(22), y: toY(28), z: toZ(120) },
      axis: 'y',
    },
  ];

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0566,"y":0.125,"z":0.1734},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0566,"y":0.125,"z":-0.5766},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0566,"y":0.125,"z":0.1734},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0566,"y":0.125,"z":0.0081},"yaw":3.1416},"contactLocal":{"position":{"x":1.0566,"y":0.125,"z":-0.6919},"yaw":3.1416},"exitLocal":{"position":{"x":1.0566,"y":0.125,"z":0.0081},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.725,"z":3.4938},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.725,"z":2.6438},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.725,"z":3.4938},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0566,0.125,-0.5766],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0566,0.125,-0.6919],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.725,2.6438]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8626,9.9875,8.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1413,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8354,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1413,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8354,"z":0,"hx":1.9884,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0284,"z":0,"hx":1.7954,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.8354,"z":0,"hx":1.9884,"hz":2.9213,"floorY":3,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.0284,"z":0,"hx":1.7954,"hz":2.9213,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8412,0.25,0],[1.1307,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.8412,3,0],[1.1307,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8354,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0284,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.8354,3,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.0284,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1413,"z":0,"hx":1.6825,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7224,"z":0,"hx":2.1014,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1413,"z":0,"hx":1.6825,"hz":2.9213,"floorY":3,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.7224,"z":0,"hx":2.1014,"hz":2.9213,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3001,0.25,0],[0.6717,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.3001,3,0],[0.6717,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1413,0.25,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7224,0.25,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1413,3,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.7224,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_hillside_shepherd_stonecroft_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_hillside_shepherd_stonecroft_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
