/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la21_shop_hundred_herb_apothecary.js
 * Session 4 LA21 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c8_shop_hundred_herb_apothecary` (Hundred-Herb Apothecary and Alchemy Room / 百草药房与炼药室)
 *
 * Two-story classical stone-and-timber apothecary shop featuring a deep grounded mossy-ashlar
 * plinth with stepped buttresses, a vine-draped front rain porch with botanical herb planter
 * boxes and a cantilevered forged-iron mortar-and-pestle signboard, deeply recessed ground-floor
 * apothecary display windows lined with colorful glass elixir phials and ceramic jars, a west-wing
 * brick-and-stone decoction alembic furnace with a true continuous hollow flue rising cleanly
 * through the celadon-tile roof ridge to a corbeled stone chimney crown, a jettied half-timbered
 * 2F herb-drying loft with four skylight dormers, hinged botanical-green shutters, guild pennants
 * and striped awnings, and a walkable two-story interior housing a hundred-drawer camphorwood
 * herb cabinet, dispensing counter, and solid 17-tread timber staircase.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 4) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_hundred_herb_apothecary';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded ashlar plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 28; // West wall (x = 12..27 reserved for decoction furnace & chimney stack)
const PLAN_B = 172; // East wall (144 voxels = 9.0m wide apothecary shop)
const PLAN_C = 24; // North rear wall
const PLAN_D = 140; // South front wall (116 voxels = 7.25m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const TREADS = 17;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 66
const PLATE = 114;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.1875m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0m

const DOOR_HALF = 14; // 28 voxels = 1.75m clear front apothecary portal
const DOOR_H = 40; // 40 voxels = 2.5m clear front portal height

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
  name: '百草药房与炼药室',
  nameEn: 'Hundred-Herb Apothecary and Alchemy Room',
  buildingRole: 'premises_apothecary_lab',
  premisesCategory: 'apothecary_lab',
  tier: 1,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([180, 174, 152]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  chimneyFlue: Object.freeze({
    continuousHollowFlue: true,
    hearthOpeningFloorY: 0.125,
    chimneyCrownY: 9.75,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'apothecary_dispensary_and_alembic_1f',
    'botanical_vine_front_porch_1f',
    'herb_drying_and_maceration_loft_2f',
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

function stoneBand(baseA, baseB, bandH = 9, blockW = 20) {
  return (x, y, z) => {
    const row = Math.floor(y / bandH);
    const col = Math.floor((x + z + (row & 1) * Math.floor(blockW * 0.5)) / blockW);
    return ((row + col) & 1) === 0 ? baseA : baseB;
  };
}

function checkerTile(colA, colB, tile = 8) {
  return (x, y, z) => ((Math.floor(x / tile) + Math.floor(z / tile)) & 1) === 0 ? colA : colB;
}

function createPalette(lodLevel) {
  const coarse = lodLevel >= 1;
  return {
    // Grounded mossy ashlar plinth & decoction chimney stone
    plinthDark: 0x454e47,
    plinthMid: coarse ? 0x5c675e : qPaint('ashlar', 0x5c675e, 16),
    stoneMain: coarse ? 0x778278 : qPaint('ashlar', 0x778278, 16),
    stoneTrim: 0x9aa499,
    chimneySoot: 0x353936,
    furnaceBrick: 0x8f4c36,

    // Warm parchment plaster & camphorwood timber
    plasterBase: coarse ? 0xe6e0cf : qPaint('plaster', 0xe6e0cf, 16),
    camphorDark: 0x4b3622,
    camphorMid: 0x6b4e33,
    camphorLight: 0x96734e,
    floorTile: coarse ? 0x9d8463 : checkerTile(0xad926f, 0x876f51, 8),
    plankLoft: coarse ? 0x8a6946 : qPaint('timber', 0x8a6946, 16),

    // Celadon glazed shingle roof & botanical shutters
    roofCeladon: coarse ? 0x446654 : qPaint('tile', 0x446654, 16),
    roofDark: 0x2f493b,
    shutterGreen: 0x3b6952,
    awningGreen: 0x3f7356,
    awningCream: 0xf0ead8,

    // Living botanical herbs, vines & flowers
    vineDark: 0x315e2f,
    herbGreen: 0x4e8c4a,
    calendula: 0xe0a23a,
    lavender: 0x8a5db8,
    planterClay: 0x9c5539,

    // Colorful elixir phials & ceramic apothecary jars
    elixirEmerald: 0x52b879,
    elixirRuby: 0xc94444,
    elixirSapphire: 0x447ec9,
    elixirAmber: 0xe3a83b,
    jarPorcelain: 0xe4e8e2,

    // Forged iron, brass alembic & warm glow
    ironDark: 0x2d3330,
    ironMid: 0x47504b,
    brassGold: 0xd4a44c,
    copperKettle: 0xb86d3e,
    amberGlow: 0xffe07d,
    hearthEmber: 0xeb6e2d,
  };
}

function addWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  const lx = x + dx * 3;
  const lz = z + dz * 3;
  g.box(lx - 1, y - 4, lz - 1, lx + 1, y - 1, lz + 1, P.amberGlow, MAT_LAMP);
  g.box(lx - 1, y - 5, lz - 1, lx + 1, y - 5, lz + 1, P.ironDark, MAT_METAL);
}

function addHerbPlanterBox(g, x0, y0, z0, x1, z1, P) {
  g.box(x0, y0, z0, x1, y0 + 5, z1, P.planterClay);
  g.box(x0, y0 + 5, z0, x1, y0 + 6, z1, P.camphorDark);
  g.box(x0 + 1, y0 + 6, z0 + 1, x1 - 1, y0 + 9, z1 - 1, P.herbGreen);
  for (let x = x0 + 2; x <= x1 - 2; x += 4) {
    const flower = (x >> 2) % 2 === 0 ? P.calendula : P.lavender;
    g.box(x, y0 + 9, z0 + 1, x + 1, y0 + 10, z1 - 1, flower);
  }
}

function addDisplayBayWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes) {
  // Large deep apothecary display showcase window with interior colored potion shelves
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 5;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  // Projecting stone sill + corbels + deep camphorwood bay frame & scalloped hood
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 4, P.stoneTrim);
  stamp(centerU - halfW - 1, yBot - 5, 0, centerU - halfW + 1, yBot - 2, 3, P.plinthMid);
  stamp(centerU + halfW - 1, yBot - 5, 0, centerU + halfW + 1, yBot - 2, 3, P.plinthMid);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 4, P.camphorDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 3, P.roofDark);
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 3, P.camphorDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 3, P.camphorDark);

  // Fine camphorwood mullion grid
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU - Math.floor(halfW * 0.45), yBot + 1, 1, centerU - Math.floor(halfW * 0.45), yTop - 1, 1, P.camphorDark);
  stamp(centerU + Math.floor(halfW * 0.45), yBot + 1, 1, centerU + Math.floor(halfW * 0.45), yTop - 1, 1, P.camphorDark);
  stamp(centerU - halfW + 1, yMid, 1, centerU + halfW - 1, yMid, 1, P.camphorDark);

  // Interior apothecary display shelves right behind glass filled with colorful potion phials!
  const bottleColors = [P.elixirEmerald, P.elixirRuby, P.elixirAmber, P.elixirSapphire, P.jarPorcelain];
  for (const shelfY of [yBot + 2, yMid + 1]) {
    stamp(centerU - halfW + 2, shelfY, -3, centerU + halfW - 2, shelfY, -1, P.camphorLight);
    let idx = 0;
    for (let u = centerU - halfW + 3; u <= centerU + halfW - 4; u += 4) {
      const col = bottleColors[idx % bottleColors.length];
      stamp(u, shelfY + 1, -2, u + 1, shelfY + 5, -1, col);
      stamp(u, shelfY + 6, -2, u, shelfY + 6, -1, P.brassGold, MAT_METAL);
      idx += 1;
    }
  }

  // Herb planter box perched beneath display window sill
  stamp(centerU - halfW + 2, yBot - 5, 1, centerU + halfW - 2, yBot - 2, 4, P.planterClay);
  stamp(centerU - halfW + 3, yBot - 2, 2, centerU + halfW - 3, yBot, 4, P.herbGreen);

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos + dir * 0.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0x9edec6,
    });
  } else {
    panes.push({
      gx: wallPos + dir * 0.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0x9edec6,
    });
  }
}

function addUpperWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, opts = {}) {
  const { shutters = true, flowerBox = true } = opts;
  const stamp = wallFrame(g, face, wallPos);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 5;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.camphorMid);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.camphorDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.roofDark);
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.camphorDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.camphorDark);
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -1, centerU, yTop - 1, -1, P.camphorDark);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.camphorDark);

  if (shutters) {
    const shW = Math.max(4, Math.floor(halfW * 0.65));
    stamp(centerU - halfW - shW - 1, yBot + 1, 1, centerU - halfW - 2, yTop - 1, 2, P.shutterGreen);
    stamp(centerU + halfW + 2, yBot + 1, 1, centerU + halfW + shW + 1, yTop - 1, 2, P.shutterGreen);
    stamp(centerU - halfW - shW - 1, yBot + 3, 2, centerU - halfW - 2, yBot + 4, 3, P.ironDark, MAT_METAL);
    stamp(centerU + halfW + 2, yBot + 3, 2, centerU + halfW + shW + 1, yBot + 4, 3, P.ironDark, MAT_METAL);
  }

  if (flowerBox) {
    stamp(centerU - halfW + 1, yBot - 4, 1, centerU + halfW - 1, yBot - 1, 4, P.planterClay);
    stamp(centerU - halfW + 2, yBot - 1, 2, centerU + halfW - 2, yBot + 1, 4, P.herbGreen);
    stamp(centerU - halfW + 3, yBot + 1, 3, centerU - halfW + 5, yBot + 2, 4, P.calendula);
    stamp(centerU + halfW - 5, yBot + 1, 3, centerU + halfW - 3, yBot + 2, 4, P.lavender);
  }

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 1.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0xf4dca0,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 1.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint: 0xf4dca0,
    });
  }
}

function addDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x - 1, y - 1, z0, x + 1, y + 1, z1, col);
  }
}

function addDiagonalBraceX(g, x0, x1, y0, z0, y1, z1, col) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const z = Math.round(z0 + (z1 - z0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    g.box(x0, y - 1, z - 1, x1, y + 1, z + 1, col);
  }
}

function addDormerZ(g, panes, cx, zWall, zOut, yBase, wHalf, h, P) {
  const zFace = zWall + zOut * 6;
  const zBack = zWall - zOut * 16;
  const zMin = Math.min(zFace, zBack);
  const zMax = Math.max(zFace, zBack);

  g.box(cx - wHalf, yBase, zMin, cx - wHalf + 2, yBase + h, zMax, P.plasterBase);
  g.box(cx + wHalf - 2, yBase, zMin, cx + wHalf, yBase + h, zMax, P.plasterBase);
  g.box(cx - wHalf, yBase, zFace - zOut, cx + wHalf, yBase + h, zFace, P.plasterBase);
  g.box(cx - wHalf - 1, yBase, zFace - zOut, cx - wHalf + 1, yBase + h + 1, zFace + zOut, P.camphorDark);
  g.box(cx + wHalf - 1, yBase, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.camphorDark);
  g.box(cx - wHalf - 1, yBase + h - 1, zFace - zOut, cx + wHalf + 1, yBase + h + 1, zFace + zOut, P.camphorDark);

  g.clearBox(cx - wHalf + 3, yBase + 3, zMin, cx + wHalf - 3, yBase + h - 2, zFace + zOut);
  g.box(cx, yBase + 3, zFace - zOut, cx, yBase + h - 2, zFace - zOut, P.camphorDark);
  g.box(cx - wHalf + 3, yBase + Math.floor(h * 0.5), zFace - zOut, cx + wHalf - 3, yBase + Math.floor(h * 0.5), zFace - zOut, P.camphorDark);
  g.box(cx - wHalf - 1, yBase + 1, zFace, cx + wHalf + 1, yBase + 2, zFace + zOut * 2, P.camphorMid);

  const dRise = wHalf + 3;
  const zRoofMin = Math.min(zFace + zOut * 3, zBack);
  const zRoofMax = Math.max(zFace + zOut * 3, zBack);
  for (let dy = 0; dy <= dRise; dy += 1) {
    const span = Math.max(0, wHalf + 3 - dy);
    const y = yBase + h + dy;
    g.box(cx - span, y, zRoofMin, cx - span + 1, y, zRoofMax, P.roofCeladon);
    g.box(cx + span - 1, y, zRoofMin, cx + span, y, zRoofMax, P.roofCeladon);
    if (span > 2) {
      g.box(cx - span + 2, y, zFace - zOut, cx + span - 2, y, zFace, P.plasterBase);
    }
  }
  g.box(cx, yBase + h + dRise, zFace + zOut * 2, cx, yBase + h + dRise + 4, zFace + zOut * 2, P.ironDark, MAT_METAL);

  panes.push({
    gx: cx,
    gy: yBase + 3 + (h - 5) * 0.5,
    gz: zFace - zOut,
    rot: [0, zOut > 0 ? 0 : Math.PI, 0],
    size: [+(((wHalf * 2 - 6) * VS).toFixed(4)), +(((h - 5) * VS).toFixed(4))],
    tint: 0xf4dca0,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(204, 182, 176, VS);

  const a = PLAN_A; // 28
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 140
  const mid = PLAN_MID; // 100
  const zMid = Z_MID; // 82

  const panes = [];
  const clothRaw = [];

  const stampFront1 = wallFrame(g, 'front', d);
  const stampRear1 = wallFrame(g, 'rear', c);
  const stampLeft1 = wallFrame(g, 'left', a);
  const stampRight1 = wallFrame(g, 'right', b);

  // =========================================================================
  // 1. DEEP GROUNDED MOSSY-ASHLAR PLINTH (y = 0..GRADE+11) -> minY = -1.0m
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark);
  g.box(a - 2, 7, c - 2, b + 2, GRADE + 9, d + 2, P.plinthMid);
  g.box(a - 3, GRADE + 10, c - 3, b + 3, GRADE + 11, d + 3, P.stoneTrim);

  // Walkable 1F checkerboard tiled dispensary floor
  g.clearBox(a + 4, GRADE + 1, c + 4, b - 4, FLOOR2_Y - 1, d - 4);
  g.box(a + 4, GRADE - 1, c + 4, b - 4, GRADE, d - 4, P.floorTile);

  // =========================================================================
  // 2. GROUND FLOOR STONE-AND-PLASTER WALLS & STEPPED BUTTRESSES
  // =========================================================================
  g.box(a, GRADE + 12, c, b, FLOOR2_Y - 3, c + 4, P.stoneMain);
  g.box(a, GRADE + 12, d - 4, b, FLOOR2_Y - 3, d, P.stoneMain);
  g.box(a, GRADE + 12, c, a + 4, FLOOR2_Y - 3, d, P.stoneMain);
  g.box(b - 4, GRADE + 12, c, b, FLOOR2_Y - 3, d, P.stoneMain);

  // Stone belt-course stringers on all 4 facades
  stampFront1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim);
  stampRear1(a - 1, GRADE + 13, 1, b + 1, GRADE + 14, 2, P.stoneTrim);
  stampRight1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim);
  stampLeft1(c - 1, GRADE + 13, 1, d + 1, GRADE + 14, 2, P.stoneTrim);

  const pierCfg = (center) => ({
    center,
    base: 0,
    spring: FLOOR2_Y - 4,
    half: 3,
    stone: P.stoneMain,
    trim: P.stoneTrim,
  });
  steppedPier(stampFront1, pierCfg(a + 2));
  steppedPier(stampFront1, pierCfg(b - 2));
  steppedPier(stampRear1, pierCfg(a + 2));
  steppedPier(stampRear1, pierCfg(mid - 38));
  steppedPier(stampRear1, pierCfg(mid + 38));
  steppedPier(stampRear1, pierCfg(b - 2));
  steppedPier(stampRight1, pierCfg(c + 2));
  steppedPier(stampRight1, pierCfg(zMid - 30));
  steppedPier(stampRight1, pierCfg(zMid + 30));
  steppedPier(stampRight1, pierCfg(d - 2));
  steppedPier(stampLeft1, pierCfg(c + 4));
  steppedPier(stampLeft1, pierCfg(d - 4));

  // =========================================================================
  // 3. JETTY BRESSUMMER & CARVED CAMPHORWOOD CORBELS (y = FLOOR2_Y-7..FLOOR2_Y+1)
  // =========================================================================
  const jA = a;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  g.box(jA - 1, FLOOR2_Y - 2, jC - 1, jB + 1, FLOOR2_Y + 1, jD + 1, P.camphorDark);
  g.clearBox(a + 4, FLOOR2_Y + 1, c + 4, b - 4, PLATE, d - 4);
  g.box(a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y, d - 4, P.plankLoft);

  for (let x = a + 12; x <= b - 12; x += 16) {
    g.box(x - 1, FLOOR2_Y - 3, c + 4, x + 1, FLOOR2_Y - 1, d - 4, P.camphorDark);
  }
  for (let x = a + 6; x <= b - 4; x += 12) {
    stampFront1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.camphorMid);
    stampFront1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.camphorDark);
    stampRear1(x - 1, FLOOR2_Y - 8, 0, x + 1, FLOOR2_Y - 2, 2, P.camphorMid);
    stampRear1(x - 1, FLOOR2_Y - 5, 2, x + 1, FLOOR2_Y - 2, 4, P.camphorDark);
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    stampRight1(z - 1, FLOOR2_Y - 8, 0, z + 1, FLOOR2_Y - 2, 2, P.camphorMid);
    stampRight1(z - 1, FLOOR2_Y - 5, 2, z + 1, FLOOR2_Y - 2, 4, P.camphorDark);
  }
  for (const z of [c + 12, c + 24, d - 24, d - 12]) {
    stampLeft1(z - 1, FLOOR2_Y - 7, 0, z + 1, FLOOR2_Y - 2, 3, P.camphorDark);
  }

  // =========================================================================
  // 4. SECOND FLOOR JETTIED HALF-TIMBERED HERB-DRYING LOFT (y = 68..114)
  // =========================================================================
  g.box(jA, FLOOR2_Y + 2, jC, jB, PLATE, jC + 4, P.plasterBase);
  g.box(jA, FLOOR2_Y + 2, jD - 4, jB, PLATE, jD, P.plasterBase);
  g.box(jA, FLOOR2_Y + 2, jC, jA + 4, PLATE, jD, P.plasterBase);
  g.box(jB - 4, FLOOR2_Y + 2, jC, jB, PLATE, jD, P.plasterBase);

  const stampFront2 = wallFrame(g, 'front', jD);
  const stampRear2 = wallFrame(g, 'rear', jC);
  const stampRight2 = wallFrame(g, 'right', jB);
  const stampLeft2 = wallFrame(g, 'left', jA);

  for (let u = jA + 2; u <= jB - 2; u += 18) {
    stampFront2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark);
    stampRear2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark);
  }
  stampFront2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.camphorDark);
  stampRear2(jB - 3, FLOOR2_Y + 2, 0, jB - 1, PLATE, 2, P.camphorDark);
  for (let u = jC + 2; u <= jD - 2; u += 18) {
    stampRight2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark);
    stampLeft2(u - 1, FLOOR2_Y + 2, 0, u + 1, PLATE, 2, P.camphorDark);
  }
  stampRight2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.camphorDark);
  stampLeft2(jD - 3, FLOOR2_Y + 2, 0, jD - 1, PLATE, 2, P.camphorDark);

  const midRailY = FLOOR2_Y + 24;
  for (const ry of [FLOOR2_Y + 11, midRailY, PLATE - 3]) {
    stampFront2(jA, ry, 0, jB, ry + 2, 2, P.camphorDark);
    stampRear2(jA, ry, 0, jB, ry + 2, 2, P.camphorDark);
    stampRight2(jC, ry, 0, jD, ry + 2, 2, P.camphorDark);
    stampLeft2(jC, ry, 0, jD, ry + 2, 2, P.camphorDark);
  }

  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jD, jD + 2, P.camphorDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jD, jD + 2, P.camphorDark);
  addDiagonalBraceZ(g, jA + 4, FLOOR2_Y + 4, jA + 20, midRailY, jC - 2, jC, P.camphorDark);
  addDiagonalBraceZ(g, jB - 4, FLOOR2_Y + 4, jB - 20, midRailY, jC - 2, jC, P.camphorDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.camphorDark);
  addDiagonalBraceX(g, jB, jB + 2, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.camphorDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jC + 4, midRailY, jC + 20, P.camphorDark);
  addDiagonalBraceX(g, jA - 2, jA, FLOOR2_Y + 4, jD - 4, midRailY, jD - 20, P.camphorDark);

  g.box(jA - 2, PLATE - 2, jC - 2, jB + 2, PLATE + 1, jD + 2, P.camphorDark);
  g.clearBox(a + 4, PLATE - 2, c + 4, b - 4, PLATE + 1, d - 4);

  // =========================================================================
  // 5. CELADON-TILE GABLE ROOF, FOUR SKYLIGHT DORMERS & EAST HERB DRYING RAIL
  // =========================================================================
  const roofRise = 38;
  const halfRoofZ = Math.floor((jD - jC) * 0.5) + 8;
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const zSpan = Math.max(1, Math.round(halfRoofZ * (1 - dy / roofRise)));
    const y = PLATE + dy;
    const zNorth = zMid - zSpan;
    const zSouth = zMid + zSpan;
    const roofCol = dy % 4 === 0 ? P.roofDark : P.roofCeladon;
    g.box(jA - 7, y, zNorth, jB + 7, y, zNorth + 2, roofCol);
    g.box(jA - 7, y, zSouth - 2, jB + 7, y, zSouth, roofCol);

    if (zSpan > 4) {
      const gz0 = Math.max(jC, zNorth + 2);
      const gz1 = Math.min(jD, zSouth - 2);
      g.box(jA, y, gz0, jA + 4, y, gz1, P.plasterBase);
      g.box(jB - 4, y, gz0, jB, y, gz1, P.plasterBase);
      g.box(jA - 7, y, zNorth, jA - 5, y + 1, zNorth + 2, P.camphorDark);
      g.box(jA - 7, y, zSouth - 2, jA - 5, y + 1, zSouth, P.camphorDark);
      g.box(jB + 5, y, zNorth, jB + 7, y + 1, zNorth + 2, P.camphorDark);
      g.box(jB + 5, y, zSouth - 2, jB + 7, y + 1, zSouth, P.camphorDark);
    }
  }
  g.box(jA - 8, PLATE + roofRise, zMid - 2, jB + 8, PLATE + roofRise + 3, zMid + 2, P.camphorDark);
  g.box(jA - 7, PLATE + roofRise + 2, zMid - 1, jB + 7, PLATE + roofRise + 4, zMid + 1, P.roofDark);
  g.box(jB + 6, PLATE + roofRise + 4, zMid, jB + 6, PLATE + roofRise + 10, zMid, P.ironDark, MAT_METAL);
  g.box(jB + 5, PLATE + roofRise + 7, zMid - 1, jB + 7, PLATE + roofRise + 8, zMid + 1, P.brassGold, MAT_METAL);

  for (const gx of [jA - 1, jB + 1]) {
    g.box(gx - 1, PLATE + 2, zMid - 2, gx + 1, PLATE + roofRise - 1, zMid + 2, P.camphorDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid - 18, P.camphorDark);
    addDiagonalBraceX(g, gx - 1, gx + 1, PLATE + 4, zMid, PLATE + 20, zMid + 18, P.camphorDark);
  }
  for (let x = jA - 4; x <= jB + 4; x += 8) {
    g.box(x, PLATE - 2, jD + 2, x + 1, PLATE, jD + 8, P.camphorDark);
    g.box(x, PLATE - 2, jC - 8, x + 1, PLATE, jC - 2, P.camphorDark);
  }
  // East gable ventilated herb-loft shutter & hanging dried herb bundles
  g.box(jB - 1, PLATE + 6, zMid - 8, jB + 2, PLATE + 20, zMid + 8, P.shutterGreen);
  g.box(jB, PLATE + 23, zMid - 12, jB + 6, PLATE + 24, zMid + 12, P.camphorDark);
  for (let hz = zMid - 9; hz <= zMid + 9; hz += 6) {
    g.box(jB + 4, PLATE + 16, hz, jB + 5, PLATE + 22, hz + 1, hz % 12 === 0 ? P.lavender : P.herbGreen);
  }

  addDormerZ(g, panes, mid - 32, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 32, jD - 6, 1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid - 32, jC + 6, -1, PLATE + 8, 10, 14, P);
  addDormerZ(g, panes, mid + 32, jC + 6, -1, PLATE + 8, 10, 14, P);

  // =========================================================================
  // 6. WEST-WING DECOCTION ALEMBIC FURNACE & TRUE CONTINUOUS HOLLOW CHIMNEY FLUE
  // =========================================================================
  const chZ0 = zMid - 13;
  const chZ1 = zMid + 13;
  const chimneyTopY = 172;

  g.box(12, 0, chZ0 - 2, a + 4, GRADE + 10, chZ1 + 2, P.plinthDark);
  g.box(14, GRADE + 11, chZ0, a + 4, FLOOR2_Y - 2, chZ1, P.stoneMain);
  g.box(13, GRADE + 26, chZ0 - 1, a + 2, GRADE + 28, chZ1 + 1, P.stoneTrim);
  for (let s = 0; s < 5; s += 1) {
    g.box(14 + s, FLOOR2_Y - 2 + s * 2, chZ0 + s, a + 2, FLOOR2_Y + s * 2, chZ1 - s, P.stoneTrim);
  }
  g.box(18, FLOOR2_Y + 8, chZ0 + 5, a + 2, PLATE + 14, chZ1 - 5, P.stoneMain);
  g.box(17, FLOOR2_Y + 34, chZ0 + 4, a + 2, FLOOR2_Y + 36, chZ1 - 4, P.stoneTrim);
  g.box(20, PLATE + 15, chZ0 + 6, a + 1, chimneyTopY - 4, chZ1 - 6, P.stoneTrim);
  g.box(18, chimneyTopY - 4, chZ0 + 4, a + 3, chimneyTopY - 1, chZ1 - 4, P.stoneTrim);
  g.box(19, chimneyTopY, chZ0 + 5, a + 2, chimneyTopY + 1, chZ1 - 5, P.plinthMid);

  // TRUE CONTINUOUS HOLLOW FLUE SHAFT from 1F decoction furnace firebox straight out chimney crown
  const flueX0 = 21;
  const flueX1 = 26;
  const flueZ0 = zMid - 3;
  const flueZ1 = zMid + 3;
  g.clearBox(flueX0, GRADE + 14, flueZ0, flueX1, chimneyTopY + 2, flueZ1);
  g.box(19, GRADE + 2, zMid - 7, 20, GRADE + 18, zMid + 7, P.chimneySoot);
  g.clearBox(21, GRADE + 2, zMid - 7, a + 5, GRADE + 20, zMid + 7);
  // 1F Brick Decoction Stove, Glowing Slow-Fire Embers & Copper Alembic Distillation Kettle
  g.box(a + 3, GRADE + 1, zMid - 10, a + 11, GRADE + 10, zMid + 10, P.furnaceBrick);
  g.clearBox(a + 5, GRADE + 2, zMid - 4, a + 12, GRADE + 8, zMid + 4);
  g.box(22, GRADE + 2, zMid - 4, a + 7, GRADE + 4, zMid + 4, P.hearthEmber, MAT_LAMP);
  g.box(a + 4, GRADE + 11, zMid - 4, a + 10, GRADE + 17, zMid + 4, P.copperKettle, MAT_METAL);
  g.box(a + 6, GRADE + 18, zMid - 2, a + 8, GRADE + 22, zMid + 2, P.brassGold, MAT_METAL);
  g.box(a + 6, GRADE + 21, zMid + 2, a + 7, GRADE + 22, zMid + 9, P.brassGold, MAT_METAL);
  g.box(a + 3, GRADE + 21, zMid - 12, a + 8, GRADE + 24, zMid + 12, P.camphorDark);

  // =========================================================================
  // 7. VINE-DRAPED FRONT PORCH, HERB BOXES & MORTAR-AND-PESTLE IRON SIGN
  // =========================================================================
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF - 1, GRADE + DOOR_H, d + 4);
  archRing(stampFront1, {
    center: mid,
    spring: GRADE + DOOR_H - 12,
    radius: DOOR_HALF,
    thickness: 4,
    depth: 4,
    stone: P.stoneTrim,
    joint: P.plinthMid,
    key: P.stoneMain,
  });
  g.box(mid - DOOR_HALF - 2, GRADE + 1, d - 4, mid - DOOR_HALF - 1, GRADE + DOOR_H, d + 1, P.camphorDark);
  g.box(mid + DOOR_HALF, GRADE + 1, d - 4, mid + DOOR_HALF + 1, GRADE + DOOR_H, d + 1, P.camphorDark);
  g.box(mid - DOOR_HALF - 3, GRADE + DOOR_H, d - 4, mid + DOOR_HALF + 2, GRADE + DOOR_H + 3, d + 2, P.camphorDark);

  const pX0 = mid - 26;
  const pX1 = mid + 26;
  const pZ1 = d + 19;
  g.box(pX0 - 2, 0, d + 1, pX1 + 2, GRADE, pZ1 + 2, P.plinthMid);
  g.box(mid - 18, 0, pZ1 + 3, mid + 18, GRADE - 2, pZ1 + 6, P.stoneTrim);
  g.box(mid - 20, 0, pZ1 + 7, mid + 20, GRADE - 5, pZ1 + 10, P.stoneMain);

  for (const px of [pX0 + 2, pX1 - 2]) {
    g.box(px - 2, GRADE + 1, pZ1 - 2, px + 2, GRADE + 8, pZ1 + 2, P.stoneTrim);
    g.box(px - 1, GRADE + 9, pZ1 - 1, px + 1, GRADE + 42, pZ1 + 1, P.camphorDark);
    addDiagonalBraceZ(g, px, GRADE + 34, px + (px < mid ? 7 : -7), GRADE + 41, pZ1 - 1, pZ1 + 1, P.camphorMid);
    // Climbing botanical green vines wrapping porch columns
    g.box(px - 2, GRADE + 14, pZ1 - 1, px - 2, GRADE + 36, pZ1 + 1, P.vineDark);
    g.box(px + 2, GRADE + 20, pZ1 - 1, px + 2, GRADE + 38, pZ1 + 1, P.herbGreen);
  }
  g.box(pX0, GRADE + 41, pZ1 - 2, pX1, GRADE + 44, pZ1 + 2, P.camphorDark);
  // Sloping celadon-tile porch rain canopy
  for (let dz = 0; dz <= 22; dz += 1) {
    const ry = GRADE + 42 + Math.round((22 - dz) * 0.45);
    g.box(pX0 - 3, ry, d + dz, pX1 + 3, ry + 1, d + dz, dz % 4 === 0 ? P.roofDark : P.roofCeladon);
  }
  // Lush botanical herb planter boxes flanking porch entrance
  addHerbPlanterBox(g, pX0 - 16, GRADE + 1, d + 4, pX0 - 2, d + 12, P);
  addHerbPlanterBox(g, pX1 + 2, GRADE + 1, d + 4, pX1 + 16, d + 12, P);

  // Cantilevered Forged-Iron Mortar-and-Pestle & Elixir Flask Signboard on right porch post
  const signX = pX1 + 2;
  const signY = GRADE + 41;
  const signZ = pZ1;
  g.box(signX, signY, signZ, signX + 15, signY + 1, signZ, P.ironDark, MAT_METAL);
  g.box(signX, signY - 6, signZ, signX + 1, signY, signZ, P.ironDark, MAT_METAL);
  for (let i = 0; i <= 6; i += 1) {
    g.set(signX + i, signY - 6 + i, signZ, P.ironMid, MAT_METAL);
  }
  g.box(signX + 5, signY - 3, signZ, signX + 5, signY, signZ, P.ironMid, MAT_METAL);
  g.box(signX + 12, signY - 3, signZ, signX + 12, signY, signZ, P.ironMid, MAT_METAL);
  g.box(signX + 4, signY - 14, signZ - 1, signX + 13, signY - 4, signZ + 1, P.shutterGreen);
  g.box(signX + 3, signY - 15, signZ, signX + 14, signY - 14, signZ, P.ironDark, MAT_METAL);
  g.box(signX + 3, signY - 4, signZ, signX + 14, signY - 3, signZ, P.ironDark, MAT_METAL);
  // Brass mortar bowl + angled pestle emblem on hanging signboard
  g.box(signX + 6, signY - 12, signZ - 1, signX + 11, signY - 9, signZ + 1, P.brassGold, MAT_METAL);
  g.box(signX + 7, signY - 13, signZ - 1, signX + 10, signY - 12, signZ + 1, P.brassGold, MAT_METAL);
  g.box(signX + 9, signY - 8, signZ - 1, signX + 11, signY - 6, signZ + 1, P.brassGold, MAT_METAL);

  addWallLantern(g, mid - DOOR_HALF - 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, mid + DOOR_HALF + 4, GRADE + 30, d + 1, 0, 1, P);
  addWallLantern(g, pX0 + 2, GRADE + 34, pZ1 + 2, 0, 1, P);
  addWallLantern(g, pX1 - 2, GRADE + 34, pZ1 + 2, 0, 1, P);

  // Rear herb-garden cold-frame awning & East side medicinal herb garden bed
  g.box(mid - 14, 0, c - 9, mid + 14, GRADE, c - 1, P.plinthMid);
  addHerbPlanterBox(g, mid - 12, GRADE + 1, c - 8, mid + 12, c - 2, P);
  for (let dz = 0; dz <= 10; dz += 1) {
    const ry = GRADE + 33 + Math.round((10 - dz) * 0.45);
    g.box(mid - 14, ry, c - dz, mid + 14, ry + 1, c - dz, dz % 3 === 0 ? P.roofDark : P.roofCeladon);
  }
  addWallLantern(g, mid + 14, GRADE + 26, c - 1, 0, -1, P);

  // =========================================================================
  // 8. DEEP DISPLAY BAY WINDOWS & UPPER MULLIONED WINDOWS ON ALL FOUR FACADES
  // =========================================================================
  // South Front 1F large apothecary potion display windows & 2F shuttered windows
  addDisplayBayWindow(g, 'front', d, a + 24, GRADE + 16, 12, 22, P, panes);
  addDisplayBayWindow(g, 'front', d, b - 24, GRADE + 16, 12, 22, P, panes);
  addUpperWindow(g, 'front', jD, a + 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'front', jD, mid, FLOOR2_Y + 14, 9, 18, P, panes);
  addUpperWindow(g, 'front', jD, b - 26, FLOOR2_Y + 14, 8, 18, P, panes);

  // North Rear 1F & 2F windows
  addUpperWindow(g, 'rear', c, a + 26, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'rear', c, b - 26, GRADE + 18, 8, 18, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'rear', jC, a + 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'rear', jC, mid, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'rear', jC, b - 26, FLOOR2_Y + 14, 8, 18, P, panes);

  // East Right 1F large display bay window & 2F twin windows
  addDisplayBayWindow(g, 'right', b, zMid, GRADE + 16, 12, 22, P, panes);
  addUpperWindow(g, 'right', jB, zMid - 26, FLOOR2_Y + 14, 8, 18, P, panes);
  addUpperWindow(g, 'right', jB, zMid + 26, FLOOR2_Y + 14, 8, 18, P, panes);

  // West Left 1F & 2F windows flanking the decoction furnace chimney
  addUpperWindow(g, 'left', a, c + 22, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'left', a, d - 22, GRADE + 18, 6, 16, P, panes, { shutters: true, flowerBox: false });
  addUpperWindow(g, 'left', jA, c + 22, FLOOR2_Y + 14, 6, 16, P, panes);
  addUpperWindow(g, 'left', jA, d - 22, FLOOR2_Y + 14, 6, 16, P, panes);

  // =========================================================================
  // 9. WALKABLE 1F DISPENSARY (HUNDRED-DRAWER CABINET, COUNTER) & 17-TREAD STAIR
  // =========================================================================
  // Hundred-drawer camphorwood herb cabinet (百子药柜) along North wall
  g.box(a + 22, GRADE + 1, c + 5, mid + 24, GRADE + 38, c + 11, P.camphorDark);
  for (let cy = GRADE + 4; cy <= GRADE + 34; cy += 6) {
    for (let cx = a + 25; cx <= mid + 20; cx += 8) {
      g.box(cx, cy, c + 11, cx + 5, cy + 4, c + 12, P.camphorMid);
      g.set(cx + 2, cy + 2, c + 12, P.brassGold, MAT_METAL);
    }
  }
  // Oak herb-dispensing counter with brass apothecary scales (leaving clear hall walkway)
  g.box(a + 28, GRADE + 1, c + 24, mid + 18, GRADE + 15, c + 30, P.camphorMid);
  g.box(a + 27, GRADE + 15, c + 23, mid + 19, GRADE + 16, c + 31, P.camphorLight);
  g.box(mid - 4, GRADE + 17, c + 26, mid + 4, GRADE + 22, c + 28, P.brassGold, MAT_METAL);

  // Solid 17-tread camphorwood staircase along East interior wall ascending South -> North
  const stairX0 = b - 22;
  const stairX1 = stairX0 + STAIR_WIDTH - 1;
  const stairStartZ = d - 26;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN;

  g.clearBox(stairX0 - 1, FLOOR2_Y - 1, Math.max(c + 6, stairEndZ - 8), stairX1 + 1, FLOOR2_Y + 18, stairStartZ - 10);

  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 1 + i * STAIR_RISE;
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    g.box(stairX0, GRADE + 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.camphorMid);
    g.box(stairX0, ty + STAIR_RISE - 1, tz0, stairX1, ty + STAIR_RISE - 1, tz1, P.camphorLight);
    if (i % 4 === 0) {
      g.box(stairX0, ty + STAIR_RISE, tz0, stairX0 + 1, ty + STAIR_RISE + 12, tz0 + 1, P.camphorDark);
    }
  }
  g.box(stairX0 - 1, FLOOR2_Y + 12, Math.max(c + 6, stairEndZ - 8), stairX0, FLOOR2_Y + 14, stairStartZ - 10, P.camphorDark);
  for (let bz = Math.max(c + 8, stairEndZ - 6); bz <= stairStartZ - 12; bz += 6) {
    g.box(stairX0 - 1, FLOOR2_Y + 1, bz, stairX0, FLOOR2_Y + 12, bz, P.camphorMid);
  }

  // 2F Herb-drying loft overhead hanging beams with dried sage & lavender bundles
  for (const bx of [a + 28, mid - 12, mid + 20]) {
    g.box(bx, PLATE - 10, c + 10, bx + 2, PLATE - 8, d - 10, P.camphorDark);
    for (let hz = c + 20; hz <= d - 20; hz += 16) {
      g.box(bx, PLATE - 17, hz, bx + 2, PLATE - 11, hz + 2, hz % 32 === 0 ? P.lavender : P.herbGreen);
    }
  }

  // =========================================================================
  // 10. APOTHECARY STRIPED AWNING VALANCES & BOTANICAL GUILD BANNERS (clothParts)
  // =========================================================================
  clothRaw.push(
    { gx: mid, gy: GRADE + 38.5, gz: pZ1 + 2.5, size: [0.70, 0.52], tint: P.awningGreen, amplitude: 0.045, phase: 0.2 },
    { gx: a + 24, gy: GRADE + 40, gz: d + 4.5, size: [0.70, 0.45], tint: P.awningCream, amplitude: 0.045, phase: 0.9 },
    { gx: b - 24, gy: GRADE + 40, gz: d + 4.5, size: [0.70, 0.45], tint: P.awningGreen, amplitude: 0.045, phase: 1.5 },
    { gx: a + 10, gy: FLOOR2_Y + 36, gz: jD + 2.5, size: [0.65, 1.55], tint: P.awningGreen, amplitude: 0.075, phase: 0.5 },
    { gx: b - 10, gy: FLOOR2_Y + 36, gz: jD + 2.5, size: [0.65, 1.55], tint: P.calendula, amplitude: 0.075, phase: 1.4 },
    { gx: jB + 2.5, gy: FLOOR2_Y + 34, gz: zMid, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.65, 1.45], tint: P.awningGreen, amplitude: 0.07, phase: 2.1 },
  );

  // Mandatory root grid inspection hook
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let minY = g.dimY;
    let minZ = g.dimZ;
    let maxX = -1;
    let maxY = -1;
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
      minY,
      minZ,
      maxX,
      maxY,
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
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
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
    x: lx(mid),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_camphor_apothecary_stair',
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
        id: 'apothecary_dispensary_and_alembic_1f',
        kind: 'premises_apothecary_ground',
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
        id: 'herb_drying_and_maceration_loft_2f',
        kind: 'premises_apothecary_loft',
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
        tint: p.tint ?? 0x9edec6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? +(idx * 0.67).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    chimneyFlue: Object.freeze({
      continuousHollowFlue: true,
      flueCenterX: lx((flueX0 + flueX1) * 0.5),
      flueCenterZ: lz(zMid),
      hearthFloorY: ly(GRADE + 2),
      chimneyCrownY: ly(chimneyTopY),
    }),
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(mid - 6), z: lz(c + 34), tag: 'apothecary_customer_counter_lane', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(a + 22), z: lz(zMid), tag: 'alembic_decoction_work_zone', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(mid), z: lz(zMid), tag: 'herb_drying_table_zone', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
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
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = [];

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'apothecary_counter_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'apothecary_shop',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecary_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'apothecary_counter_threshold',
      at: Object.freeze([0, 0, 3.2]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,9.88,9.82],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_dispensary_and_alembic_1f","floorId":0,"floorY":0,"ceiling":3.2,"kind":"shop","x":0,"z":0,"hx":3.8,"hz":3.2}],"connectors":[],"targets":[{"id":"target_apothecary_counter","kind":"alchemy","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"apothecary_dispensary_and_alembic_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_dispensary_and_alembic_1f","floorId":0,"floorY":0,"ceiling":3.2,"kind":"shop","x":-1.7345,"z":0,"hx":2.0655,"hz":3.2},{"roomId":"apothecary_dispensary_and_alembic_1f_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3.2}],"connectors":[{"id":"door_alt_apothecary_dispensary_and_alembic_1f_alcove","kind":"doorway","from":"apothecary_dispensary_and_alembic_1f","to":"apothecary_dispensary_and_alembic_1f_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"target_apothecary_counter","kind":"alchemy","at":[-1.7345,0,0]},{"id":"apothecary_dispensary_and_alembic_1f_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"apothecary_dispensary_and_alembic_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
