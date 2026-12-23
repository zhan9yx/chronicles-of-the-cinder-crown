/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_wheatsheaf_festive_hall.js
 * Phase 4 Part A Mastercraft Architecture Module:
 * `c9_blp_wheatsheaf_festive_hall` (Wheatsheaf Harvest Festive Hall / 麦束丰收节庆厅)
 *
 * Autumn harvest festival two-story half-timbered banquet hall featuring a deep grounded
 * coarse-stone plinth with stepped buttresses, a front festival promenade wrapped in golden
 * wheatsheaf and crimson ribbons, a central pedimented portico crowned by a sculpted golden
 * wheatsheaf relief medallion, a steep warm terracotta tile roof with front and rear glazed
 * dormers, East and West gable stained-glass rose windows, a massive west-wall stone harvest
 * hearth with a true continuous open-flue chimney rising through the ridge cap, recessed
 * stained-glass windows, crimson-and-gold festival banners and draped bunting, and a walkable
 * two-story interior (1F double-height banquet hall and 2F cantilevered musicians overlook
 * gallery connected by a solid 26-tread even-aligned `rise=2, run=3, width=18` oak staircase
 * walkable in both LOD0 and LOD1).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_wheatsheaf_festive_hall';
export const id = entryId;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 188;
const PLAN_C = 24;
const PLAN_D = 152;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 106
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 88

const TREADS = 26;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 18;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE; // 68 (+3.25m, 2F slab y = 66..68, top surface y = 68)
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.25m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.875m

const DOOR_HALF = 17; // 34 voxels = 2.125m clear banquet portal width
const DOOR_H = 46; // 46 voxels = 2.875m clear banquet portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '麦束丰收节庆厅',
  nameEn: 'Wheatsheaf Harvest Festive Hall',
  polityId: 'kingdom_morningstar',
  renewalTheme: 'autumn_harvest_thanksgiving',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([188, 180, 166]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'wheatsheaf_grand_banquet_hall_1f',
    'harvest_festival_promenade_1f',
    'musicians_minstrel_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null, stepY = 28, stepX = 38) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / stepY);
    const blk = Math.floor((x + (bandY & 1) * (stepX >> 1)) / stepX) + Math.floor(z / stepX);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
function createPalette(lodLevel = 0) {
  const coarse = lodLevel >= 1;
  return {
    stoneDark: coarse ? 0x5c5246 : paint('ashlar', 0x5c5246), // stone_plinth_dark
    stoneMid: coarse ? 0x736759 : paint('ashlar', 0x736759), // stone_ashlar_mid
    stoneTrim: coarse ? 0x998c7a : paint('ashlar', 0x998c7a), // stone_limestone_trim
    flagStone: coarse ? 0x857868 : paint('ashlar', 0x857868), // stone_flagstone

    plasterWarm: coarse ? 0xede2ce : paint('plaster', 0xede2ce), // plaster_lime_warm
    plasterLower: coarse ? 0xd9ccb4 : paint('plaster', 0xd9ccb4), // plaster_lime_lower
    oakDark: coarse ? 0x543620 : paint('timber', 0x543620), // wood_oak_dark
    oakMid: coarse ? 0x70482b : paint('timber', 0x70482b), // wood_oak_mid
    oakFloor: coarse ? 0x996d44 : paint('timber', 0x996d44), // wood_oak_floor
    oakLight: coarse ? 0xb58656 : paint('timber', 0xb58656), // wood_oak_light

    roofTerracotta: coarse ? 0xa64e32 : paint('tile', 0xa64e32), // roof_tile_terracotta
    roofShade: coarse ? 0x873b24 : paint('tile', 0x873b24), // roof_tile_shaded
    ridgeOchre: coarse ? 0xd4a145 : paint('tile', 0xd4a145), // roof_ridge_ochre
    shutterBurgundy: coarse ? 0x8a2e32 : paint('timber', 0x8a2e32), // wood_shutter_burgundy

    wheatGold: coarse ? 0xe6be4c : paint('thatch', 0xe6be4c), // organic_wheat_gold
    wheatBright: coarse ? 0xf4cf64 : paint('thatch', 0xf4cf64), // organic_wheat_bright
    festivalRed: coarse ? 0xb0323a : paint('silk', 0xb0323a), // fabric_banner_festival
    brassGold: coarse ? 0xd9a73e : paint('metal', 0xd9a73e), // metal_brass_ornament
    ironDark: coarse ? 0x3b4048 : paint('metal', 0x3b4048), // metal_iron_forged
    hearthBrick: coarse ? 0x7a4132 : paint('ashlar', 0x7a4132), // masonry_hearth_brick
    emberGlow: 0xff9b38, // emissive_lamp
    lanternWarm: 0xffdc85, // emissive_lamp
  };
}

function buildFestiveWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint, withShutters = true) {
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 4;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.stoneTrim);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.stoneDark);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.stoneDark);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark);
  stamp(centerU - halfW, yTop + 1, 3, centerU + halfW, yTop + 2, 3, P.wheatGold);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofShade);

  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.oakDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.oakDark);
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.oakMid);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.oakMid);

  if (withShutters) {
    stamp(centerU - halfW - 5, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterBurgundy);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + 5, yTop - 1, 2, P.shutterBurgundy);
    stamp(centerU - halfW - 4, yMid, 2, centerU - halfW - 3, yMid + 1, 2, P.brassGold, MAT_METAL);
    stamp(centerU + halfW + 3, yMid, 2, centerU + halfW + 4, yMid + 1, 2, P.brassGold, MAT_METAL);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function buildGableRoseWindow(g, face, wallPos, centerU, centerY, radius, P, panes) {
  const stamp = wallFrame(g, face, wallPos);
  const dir = face === 'left' ? -1 : 1;
  const x0 = dir > 0 ? wallPos - 3 : wallPos;
  const x1 = dir > 0 ? wallPos : wallPos + 3;

  // Carve circular rose window opening through gable end wall
  for (let du = -radius; du <= radius; du += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      const r2 = du * du + dy * dy;
      if (r2 <= (radius - 2) * (radius - 2)) {
        g.clearBox(x0, centerY + dy, centerU + du, x1, centerY + dy, centerU + du);
      } else if (r2 <= (radius + 1) * (radius + 1)) {
        stamp(centerU + du, centerY + dy, 0, centerU + du, centerY + dy, 2, P.stoneTrim);
      }
    }
  }
  // 6-connected radial wheel tracery spokes & central wheat-sun boss (zero diagonal detachment)
  stamp(centerU, centerY - radius + 1, -1, centerU, centerY + radius - 1, 0, P.oakDark);
  stamp(centerU - radius + 1, centerY, -1, centerU + radius - 1, centerY, 0, P.oakDark);
  for (let k = -radius + 2; k <= radius - 2; k += 1) {
    stamp(centerU + k, centerY + k, -1, centerU + k + 1, centerY + k, 0, P.brassGold, MAT_METAL);
    stamp(centerU + k, centerY - k, -1, centerU + k + 1, centerY - k, 0, P.brassGold, MAT_METAL);
  }
  stamp(centerU - 2, centerY - 2, -1, centerU + 2, centerY + 2, 1, P.brassGold, MAT_METAL);

  panes.push({
    gx: wallPos - dir * 1.5,
    gy: centerY,
    gz: centerU,
    rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
    size: [+(((radius - 1) * 2) * VS).toFixed(4), +(((radius - 1) * 2) * VS).toFixed(4)],
    tint: 0xf7d678,
  });
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lanternWarm, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.ironDark, MAT_METAL);
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const isStringId = typeof idOrCtx === 'string';
  const resolvedId = isStringId ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = (isStringId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const P = createPalette(lodLevel);
  const g = grid(216, 186, 186, VS);

  const a = PLAN_A; // 24
  const b = PLAN_B; // 188
  const c = PLAN_C; // 24
  const d = PLAN_D; // 152
  const mid = PLAN_MID; // 106
  const zMid = Z_MID; // 88

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED COARSE-STONE PLINTH & FRONT PROMENADE (minY = -1.0m)
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.stoneDark);
  g.box(a - 2, 7, c - 2, b + 2, GRADE - 2, d + 2, P.stoneMid);
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, P.stoneTrim);

  // Full-width Front Festival Promenade Deck & Central Steps (z = d..d+22)
  const promX0 = a + 4; // 28
  const promX1 = b - 4; // 184
  const promZ1 = d + 22; // 174
  g.box(promX0 - 2, 0, d, promX1 + 2, GRADE - 1, promZ1 + 2, P.stoneDark);
  g.box(promX0, GRADE - 1, d, promX1, GRADE, promZ1, P.flagStone);
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = promZ1 + 6 - s * 2;
    g.box(mid - 24, 0, sz, mid + 24, sy, sz + 1, P.stoneTrim);
  }

  // Interior 1F Warm Oak Banquet Floor (top surface at y = GRADE = 16)
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, P.oakFloor);

  // =========================================================================
  // 2. MAIN TWO-STORY HALF-TIMBERED BANQUET HALL SHELL
  // =========================================================================
  const wallT = 4;
  g.box(a, GRADE, d - wallT + 1, b, FLOOR2_Y, d, P.plasterLower);
  g.box(a, GRADE, c, b, FLOOR2_Y, c + wallT - 1, P.plasterLower);
  g.box(a, GRADE, c, a + wallT - 1, FLOOR2_Y, d, P.plasterLower);
  g.box(b - wallT + 1, GRADE, c, b, FLOOR2_Y, d, P.plasterLower);

  // Coarse stone dado skirt & stringcourse (y = GRADE..GRADE+12)
  g.box(a - 1, GRADE, c - 1, b + 1, GRADE + 11, d + 1, P.stoneMid);
  g.box(a - 2, GRADE + 11, c - 2, b + 2, GRADE + 12, d + 2, P.stoneTrim);
  g.clearBox(a + 3, GRADE + 1, c + 3, b - 3, GRADE + 12, d - 3);

  // Heavy Oak Jetty Belt Beam & Corbels at 2F Line
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.oakDark);
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 10; x <= b - 10; x += 16) {
    g.box(x - 1, FLOOR2_Y - 5, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.oakMid);
    g.box(x - 1, FLOOR2_Y - 5, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.oakMid);
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    g.box(a - 3, FLOOR2_Y - 5, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.oakMid);
    g.box(b + 1, FLOOR2_Y - 5, z - 1, b + 3, FLOOR2_Y - 1, z + 1, P.oakMid);
  }

  // 2F Jettied Cream-Plaster Walls
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.plasterWarm);
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.plasterWarm);
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.plasterWarm);
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.plasterWarm);

  // Upper Wall-Plate Timber Cornice
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.oakDark);
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 3. FOUR-FACADE STEPPED BUTTRESSES & HALF-TIMBERED FRAMING
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const bx of [a + 2, a + 48, b - 48, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrim, trim: P.stoneDark });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrim, trim: P.stoneDark });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark);
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark);
  }
  for (const bz of [c + 2, c + 40, d - 40, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrim, trim: P.stoneDark });
    steppedPier(fRight, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.stoneTrim, trim: P.stoneDark });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark);
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark);
  }
  const yRail2F = FLOOR2_Y + 22;
  fFront(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark);
  fRear(a, yRail2F, 1, b, yRail2F + 2, 2, P.oakDark);
  fLeft(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark);
  fRight(c, yRail2F, 1, d, yRail2F + 2, 2, P.oakDark);

  for (let k = 0; k < 14; k += 2) {
    fFront(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fFront(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fRear(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fRear(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fLeft(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fLeft(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fRight(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakMid);
    fRight(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakMid);
  }

  // =========================================================================
  // 4. FRONT FESTIVAL PROMENADE, WHEATSHEAF PEDIMENT PORTICO & GRAND PORTAL
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.66);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.stoneTrim);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.stoneTrim);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.stoneDark,
    key: P.wheatBright,
  });
  g.box(mid - DOOR_HALF, GRADE + 1, d - 11, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.oakDark);
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 11, mid + DOOR_HALF, doorSpring - 2, d - 3, P.oakDark);

  // Festival Promenade Colonnade (6 columns wrapped in golden wheatsheaf bundles & crimson ribbons)
  const promBeamY = FLOOR2_Y - 2; // 66
  const promColXs = [promX0 + 4, promX0 + 38, mid - 24, mid + 24, promX1 - 38, promX1 - 4];
  for (const px of promColXs) {
    g.box(px - 3, GRADE + 1, promZ1 - 5, px + 3, GRADE + 9, promZ1 + 1, P.stoneMid);
    g.box(px - 2, GRADE + 10, promZ1 - 4, px + 2, promBeamY - 2, promZ1, P.oakDark);
    g.box(px - 3, GRADE + 22, promZ1 - 2, px + 3, GRADE + 38, promZ1 + 1, P.wheatGold);
    g.box(px - 3, GRADE + 29, promZ1 - 2, px + 3, GRADE + 31, promZ1 + 2, P.festivalRed);
    g.box(px - 3, promBeamY - 2, promZ1 - 5, px + 3, promBeamY, promZ1 + 1, P.stoneTrim);
  }
  g.box(promX0, promBeamY, promZ1 - 4, promX1, promBeamY + 3, promZ1 + 1, P.oakDark);
  for (let dz = 0; dz <= 22; dz += 2) {
    const ry = promBeamY + 10 - Math.floor(dz * 0.4);
    g.box(promX0 - 2, ry - 1, d + 1 + dz, mid - 30, ry + 1, d + 2 + dz, P.roofTerracotta);
    g.box(mid + 30, ry - 1, d + 1 + dz, promX1 + 2, ry + 1, d + 2 + dz, P.roofTerracotta);
  }

  // Central Golden Wheatsheaf Pedimented Portico
  g.box(mid - 30, promBeamY, d, mid + 30, promBeamY + 4, promZ1 + 1, P.oakDark);
  const pedH = 22;
  for (let py = 0; py <= pedH; py += 2) {
    const hs = Math.round(((pedH - py) / pedH) * 34);
    if (hs < 2) break;
    g.box(mid - hs, promBeamY + 5 + py, d, mid + hs, promBeamY + 6 + py, promZ1 - 1, P.plasterWarm);
    g.box(mid - hs - 2, promBeamY + 5 + py, d - 2, mid - hs + 2, promBeamY + 7 + py, promZ1 + 2, P.roofTerracotta);
    g.box(mid + hs - 2, promBeamY + 5 + py, d - 2, mid + hs + 2, promBeamY + 7 + py, promZ1 + 2, P.roofTerracotta);
  }
  g.box(mid - 2, promBeamY + 4 + pedH, d - 2, mid + 2, promBeamY + 8 + pedH, promZ1 + 3, P.ridgeOchre);

  // Sculpted Golden Wheatsheaf Relief Medallion bound with Crimson Ribbon inside Pediment Tympanum
  const crestY = promBeamY + 14;
  g.box(mid - 3, crestY - 6, promZ1, mid + 3, crestY + 6, promZ1 + 1, P.wheatGold);
  g.box(mid - 8, crestY + 2, promZ1, mid + 8, crestY + 6, promZ1 + 1, P.wheatBright);
  g.box(mid - 11, crestY + 5, promZ1, mid + 11, crestY + 7, promZ1 + 1, P.wheatBright);
  g.box(mid - 6, crestY - 7, promZ1, mid + 6, crestY - 4, promZ1 + 1, P.wheatGold);
  g.box(mid - 5, crestY - 1, promZ1, mid + 5, crestY + 1, promZ1 + 2, P.festivalRed);
  g.box(mid - 1, crestY - 1, promZ1 + 1, mid + 1, crestY + 1, promZ1 + 2, P.brassGold, MAT_METAL);

  // Warm harvest lantern posts flanking the central entry steps
  for (const lxPos of [mid - 28, mid + 28]) {
    g.box(lxPos - 2, GRADE + 1, promZ1 + 2, lxPos + 2, GRADE + 16, promZ1 + 6, P.stoneMid);
    g.box(lxPos - 1, GRADE + 17, promZ1 + 3, lxPos + 1, GRADE + 23, promZ1 + 5, P.lanternWarm, MAT_LAMP);
    g.box(lxPos - 2, GRADE + 24, promZ1 + 2, lxPos + 2, GRADE + 25, promZ1 + 6, P.ironDark, MAT_METAL);
  }

  // Festival banners & draped crimson/gold harvest bunting (clothParts)
  clothRaw.push(
    { gx: mid - 54, gy: promBeamY - 8, gz: promZ1 + 1.5, rot: [0, 0, 0], size: [1.25, 0.72], tint: 0xb0323a },
    { gx: mid + 54, gy: promBeamY - 8, gz: promZ1 + 1.5, rot: [0, 0, 0], size: [1.25, 0.72], tint: 0xb0323a },
    { gx: mid - 24, gy: FLOOR2_Y + 14, gz: d + 3.5, rot: [0, 0, 0], size: [0.62, 1.4], tint: 0xe6be4c },
    { gx: mid + 24, gy: FLOOR2_Y + 14, gz: d + 3.5, rot: [0, 0, 0], size: [0.62, 1.4], tint: 0xe6be4c },
    { gx: b + 3.5, gy: FLOOR2_Y - 10, gz: zMid - 22, rot: [0, Math.PI * 0.5, 0], size: [0.6, 1.35], tint: 0xb0323a },
    { gx: b + 3.5, gy: FLOOR2_Y - 10, gz: zMid + 22, rot: [0, Math.PI * 0.5, 0], size: [0.6, 1.35], tint: 0xe6be4c },
  );

  // =========================================================================
  // 5. FOUR-FACADE RECESSED STAINED-GLASS WINDOWS & LANTERNS
  // =========================================================================
  for (const fx of [a + 24, b - 24]) {
    buildFestiveWindow(g, 'front', d, fx, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'front', d, fx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  for (const rx of [a + 26, mid, b - 26]) {
    buildFestiveWindow(g, 'rear', c, rx, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'rear', c, rx, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  buildWallLantern(g, mid - 22, GRADE + 38, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 22, GRADE + 38, c - 1, 0, -1, P);

  for (const ez of [c + 22, zMid, d - 22]) {
    buildFestiveWindow(g, 'right', b, ez, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'right', b, ez, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  buildWallLantern(g, b + 1, GRADE + 38, zMid - 20, 1, 0, P);
  buildWallLantern(g, b + 1, GRADE + 38, zMid + 20, 1, 0, P);

  for (const wz of [c + 22, d - 22]) {
    buildFestiveWindow(g, 'left', a, wz, GRADE + 16, 7, 26, P, panes, 0xf2d98d, true);
    buildFestiveWindow(g, 'left', a, wz, FLOOR2_Y + 12, 7, 24, P, panes, 0xf7e09b, true);
  }
  buildWallLantern(g, a - 1, GRADE + 38, zMid - 22, -1, 0, P);
  buildWallLantern(g, a - 1, GRADE + 38, zMid + 22, -1, 0, P);

  // =========================================================================
  // 6. STEEP WARM TERRACOTTA ROOF, DORMERS, ROSE WINDOWS & OPEN-FLUE CHIMNEY
  // =========================================================================
  const roofRise = 44; // ridge at PLATE + 44 = 158
  const halfDepth = Math.floor((d - c) / 2); // 64
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const zOff = Math.round(((roofRise - dy) / roofRise) * (halfDepth + 6));
    const y = PLATE + dy;
    if (zOff >= 2) {
      const z0Wall = Math.max(c, zMid - zOff + 4);
      const z1Wall = Math.min(d, zMid + zOff - 4);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y + 1, z1Wall, P.plasterWarm);
        g.box(b - 3, y, z0Wall, b, y + 1, z1Wall, P.plasterWarm);
      }
    }
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    g.box(a - 6, y, zSouth - 3, b + 6, y + 2, zSouth + 2, P.roofTerracotta);
    g.box(a - 6, y, zNorth - 2, b + 6, y + 2, zNorth + 3, P.roofTerracotta);
  }
  g.box(a - 8, PLATE + roofRise + 1, zMid - 2, b + 8, PLATE + roofRise + 4, zMid + 2, P.ridgeOchre);
  g.box(a - 6, PLATE + roofRise - 2, zMid - 1, b + 6, PLATE + roofRise, zMid + 1, P.oakDark);

  // East & West Monumental Gable Stained-Glass Rose Windows
  buildGableRoseWindow(g, 'right', b, zMid, PLATE + 18, 10, P, panes);
  buildGableRoseWindow(g, 'left', a, zMid, PLATE + 18, 10, P, panes);

  // Front & Rear Glazed Clerestory Dormers
  for (const [dz, dirZ] of [
    [d - 10, 1],
    [c + 10, -1],
  ]) {
    const dZ0 = dirZ > 0 ? dz - 10 : dz - 6;
    const dZ1 = dirZ > 0 ? dz + 6 : dz + 10;
    const faceZ = dirZ > 0 ? dZ1 : dZ0;
    const dY0 = PLATE + 4;
    const dY1 = PLATE + 26;
    g.box(mid - 14, dY0, dZ0, mid + 14, dY1, dZ1, P.plasterWarm);
    g.clearBox(mid - 10, dY0 + 2, dZ0 + 2, mid + 10, dY1 - 4, dZ1 - 2);
    for (let py = 0; py <= 12; py += 2) {
      const hs = Math.round(((12 - py) / 12) * 16);
      g.box(mid - hs, dY1 + py, dZ0 - 2, mid + hs, dY1 + py + 2, dZ1 + 2, P.roofShade);
    }
    g.box(mid - 2, dY1 + 12, dZ0 - 2, mid + 2, dY1 + 14, dZ1 + 2, P.ridgeOchre);
    g.clearBox(mid - 7, dY0 + 4, faceZ - 2, mid + 7, dY1 - 4, faceZ + 2);
    g.box(mid, dY0 + 4, faceZ, mid, dY1 - 4, faceZ, P.oakDark);
    g.box(mid - 7, dY0 + 11, faceZ, mid + 7, dY0 + 11, faceZ, P.oakDark);
    panes.push({
      gx: mid,
      gy: (dY0 + dY1) * 0.5,
      gz: faceZ - dirZ * 0.5,
      rot: [0, dirZ > 0 ? 0 : Math.PI, 0],
      size: [+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      tint: 0xf7e19c,
    });
  }

  // West-Wall Stone Harvest Hearth & True Continuous Open-Flue Chimney Stack (y = 0..176)
  const chimZMid = zMid - 26; // 62
  const chimX0 = a - 6; // 18
  const chimX1 = a + 8; // 32
  const chimZ0 = chimZMid - 10; // 52
  const chimZ1 = chimZMid + 10; // 72
  const chimTop = PLATE + roofRise + 18; // 176
  g.box(chimX0, 0, chimZ0, chimX1, FLOOR2_Y + 8, chimZ1, P.stoneMid);
  g.box(chimX0 + 1, FLOOR2_Y + 9, chimZ0 + 2, chimX1 - 2, chimTop - 6, chimZ1 - 2, P.stoneTrim);
  g.box(chimX0 - 1, chimTop - 5, chimZ0, chimX1, chimTop - 2, chimZ1, P.stoneDark);
  g.box(chimX0 + 1, chimTop - 1, chimZ0 + 2, chimX1 - 2, chimTop, chimZ1 - 2, P.hearthBrick);
  g.clearBox(a + 1, GRADE + 2, chimZMid - 6, chimX1 + 2, GRADE + 21, chimZMid + 6);
  g.box(a + 2, GRADE + 1, chimZMid - 5, a + 6, GRADE + 3, chimZMid + 5, P.hearthBrick);
  g.box(a + 3, GRADE + 3, chimZMid - 3, a + 5, GRADE + 5, chimZMid + 3, P.emberGlow, MAT_LAMP);
  g.box(chimX1 - 1, GRADE + 22, chimZMid - 10, chimX1 + 2, GRADE + 25, chimZMid + 10, P.oakDark);
  g.clearBox(chimX0 + 4, GRADE + 18, chimZMid - 3, chimX1 - 5, chimTop + 4, chimZMid + 3);

  // =========================================================================
  // 7. 2F CANTILEVERED MUSICIANS GALLERY & SOLID 26-TREAD EVEN-ALIGNED OAK STAIRCASE
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.oakFloor);
  // Central double-height banquet hall open atrium well (x = 58..150, z = 62..120)
  const wellX0 = 58;
  const wellX1 = 150;
  const wellZ0 = 62;
  const wellZ1 = 120;
  g.clearBox(wellX0, FLOOR2_Y - 3, wellZ0, wellX1, FLOOR2_Y + 1, wellZ1);
  // Keep chimney flue shaft clear through 2F floor
  g.clearBox(chimX0 + 4, FLOOR2_Y - 3, chimZMid - 3, chimX1 - 5, FLOOR2_Y + 2, chimZMid + 3);

  // Carved oak balustrade surrounding the 2F musicians overlook gallery (posts in BOTH LOD0 and LOD1!)
  const postStep = isLod1 ? 16 : 8;
  for (let x = wellX0 - 2; x <= wellX1 + 2; x += postStep) {
    g.box(x, FLOOR2_Y + 1, wellZ0 - 2, x + 1, FLOOR2_Y + 12, wellZ0 - 1, P.oakMid);
    g.box(x, FLOOR2_Y + 1, wellZ1 + 1, x + 1, FLOOR2_Y + 12, wellZ1 + 2, P.oakMid);
  }
  for (let z = wellZ0 - 2; z <= wellZ1 + 2; z += postStep) {
    g.box(wellX0 - 2, FLOOR2_Y + 1, z, wellX0 - 1, FLOOR2_Y + 12, z + 1, P.oakMid);
    g.box(wellX1 + 1, FLOOR2_Y + 1, z, wellX1 + 2, FLOOR2_Y + 12, z + 1, P.oakMid);
  }
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ0, P.oakDark);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ1, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.oakDark);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX0, FLOOR2_Y + 14, wellZ1 + 3, P.oakDark);
  g.box(wellX1, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.oakDark);

  // Continuous Even-Aligned Solid 26-tread Oak Staircase along East Interior Wall (ascending North)
  // rise = 2, run = 3, width = 18 (`x = 166..183`), z = 134 down to 57, flush with 2F floor y = 68 at z = 56
  const stairX0 = b - 4 - STAIR_WIDTH; // 166
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 183
  const stairStartZ = 134;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN + 1; // 57
  // Carve full stairwell opening in 2F floor BEFORE building treads
  g.clearBox(stairX0, FLOOR2_Y - 3, stairEndZ, stairX1, PLATE - 2, stairStartZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, tz0, stairX1, ty - 1, tz1, P.oakMid);
    g.box(stairX0, ty, tz0, stairX1, ty, tz1, P.oakLight);
    if (!isLod1) {
      g.box(stairX0 + 1, ty, tz1, stairX1 - 1, ty, tz1, P.brassGold, MAT_METAL);
    }
    // Full vertical headroom above every tread
    g.clearBox(stairX0, ty + 1, tz0, stairX1, PLATE - 2, tz1);
  }
  // Clear 1F south approach (`z = 135..148`) and 2F north landing (`z = 28..56`) thoroughly
  g.clearBox(stairX0, GRADE + 1, stairStartZ + 1, stairX1, FLOOR2_Y - 3, d - 4);
  g.clearBox(stairX0, FLOOR2_Y + 1, c + 4, stairX1, PLATE - 2, stairEndZ - 1);

  // 2F Stairwell Guardrail strictly OUTSIDE tread width (`x = stairX0 - 2..stairX0 - 1`)
  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 2, stairStartZ + 4, P.oakDark);
  g.box(stairX0 - 2, FLOOR2_Y + 12, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ + 4, P.oakDark);
  for (let bz = stairEndZ; bz <= stairStartZ + 4; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 13, bz + 1, P.oakMid);
  }

  // =========================================================================
  // 8. INSPECT GRID, COORDINATE NORMALIZATION & DIRECT BUFFER Y ALIGNMENT
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let maxX = -1;
    let minY = g.dimY;
    let maxY = -1;
    let minZ = g.dimZ;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * STAIR_RUN * 0.5) * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_oak_banquet_stair',
    x: stairX0,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    run: STAIR_RUN,
    rise: STAIR_RISE,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'wheatsheaf_grand_banquet_hall_1f',
        kind: 'harvest_festival_banquet_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'musicians_minstrel_gallery_2f',
        kind: 'harvest_festival_musicians_gallery',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf4dc94,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.068,
        phase: cp.phase ?? +(idx * 0.72).toFixed(2),
      }),
    ),
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    chimneyFlue: Object.freeze({
      openThroughRoof: true,
      crownPosition: Object.freeze([lx((chimX0 + chimX1) * 0.5), ly(chimTop), lz(chimZMid)]),
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'harvest_feast_long_table', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 24, z: zMid + 20, tag: 'cider_cask_serving_bar', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: c + 16, tag: 'minstrel_harp_and_lute_stage', reservedOnly: true }),
    ]),
  });

  const h = finish(resolvedId, g, { ...ctx, lodLevel, lodStep: isLod1 ? 2 : 1 }, {
    interiorMeta: builtInteriorMeta,
    facadePlan,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex buffers directly along Y so bufMinY aligns with bounds.min.y = ORIGIN_Y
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,11.125,10.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.212,0,-2.299],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.212,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.299],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.212,"z":0,"hx":2.3755,"hz":4.0875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.3955,"z":-1.8903,"hx":2.192,"hz":2.1973,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.3955,"z":2.2173,"hx":2.192,"hz":1.8703,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.212,"z":0,"hx":2.3755,"hz":4.0875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.3955,"z":0,"hx":2.192,"hz":4.0875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7867,0,-1.8903],[1.0803,0,-1.8903]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.3955,0,-0.5719],[2.3955,0,1.0951]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7867,4.2,0],[1.0803,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.212,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.3955,0,-1.8903]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.3955,0,2.2173]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.212,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.3955,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.299,"hx":4.5875,"hz":1.7885,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.4873,"z":1.8085,"hx":2.1003,"hz":2.279,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.1203,"z":1.8085,"hx":2.4673,"hz":2.279,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.299,"hx":4.5875,"hz":1.7885,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":1.8085,"hx":4.5875,"hz":2.279,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.4873,0,-1.2259],[-2.4873,0,0.4411]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.2271,0,1.8085],[0.6399,0,1.8085]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.2259],[0,4.2,0.4411]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.299]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.4873,0,1.8085]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.1203,0,1.8085]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.299]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,1.8085]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.9375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.0375},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.9375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1878,"y":0,"z":-0.0281},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1878,"y":0,"z":-0.7781},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1878,"y":0,"z":-0.0281},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1878,"y":0,"z":1.2169},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":0.4669},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":1.2169},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1878,"y":0,"z":-0.2337},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":-0.9337},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":-0.2337},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.0375]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1878,0,-0.7781],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1878,0,0.4669]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1878,0,-0.9337],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
  }
  return handle;
}
export const buildVisual = build;
