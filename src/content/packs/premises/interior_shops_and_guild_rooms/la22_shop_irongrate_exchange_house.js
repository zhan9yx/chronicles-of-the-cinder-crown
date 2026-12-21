/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/la22_shop_irongrate_exchange_house.js
 * LA22 Seat 3 Dedicated Mastercraft Architecture Module:
 * `c8_shop_irongrate_exchange_house` (Irongrate Bullion Exchange / 铁栅钱庄与金库兑换所)
 *
 * Signature Copperanvil Fortified Granite Exchange House and Vault Architecture:
 *  1. Grounded Dark-Granite Plinth & Twin-Column Portico with Gilded Scales: 16-cell (-1.00m)
 *     solid granite foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), broad granite entry steps, projecting twin-columned vaulted portico
 *     crowned by a classical stone pediment bearing a gilded bronze balance-scale emblem, and
 *     heavy open iron-plated security doors.
 *  2. Full-Perimeter Forged-Iron Window Grilles & Four-Facade Rusticated Relief: stepped granite
 *     pilasters, molded horizontal stringcourses, corbelled classical stone cornice, deeply
 *     recessed iron-barred security windows (`glassPanes`) on all four facades, and deep-teal
 *     and gold exchange-house banners (`clothParts`).
 *  3. Hipped Dark-Slate Roof with Central Glazed Skylight Cupola & Hollow-Flue Chimney: four-sided
 *     gilded-rib hipped roof crowned by an octagonal glazed skylight dome flooding the 2F chamber
 *     with light, plus a West granite hearth chimney carrying a true continuous unobstructed hollow
 *     smoke flue from the interior hearth straight out the open chimney crown at +10.00m.
 *  4. Passable Two-Story Exchange Hall, Open Bullion Vault & 2F Syndic Council Room: 1F teller
 *     counter with vertical iron security grille and brass balance scales, rear thick-walled
 *     granite vault with an open heavy iron vault door revealing gold bullion stacks and silver
 *     chests, and a solid stone staircase rising to the 2F counting and council room.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 4) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_shop_irongrate_exchange_house';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 192;
const DIM_Z = 168;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80

const FLOOR1_Y = 20; // +0.25m elevated checkered granite banking floor
const FLOOR2_Y = 74; // +3.625m 2F syndic counting & council chamber
const PLATE_Y = 122; // +6.625m corbelled stone cornice & parapet
const ROOF_TOP_Y = 148; // +8.25m hipped slate roof top deck
const CUPOLA_TOP_Y = 178; // +10.125m glazed skylight dome cupola apex
const CHIMNEY_TOP_Y = 176; // +10.00m West hearth chimney crown

// West (-X) counting-house stone chimney stack with continuous hollow flue
const CHIM = Object.freeze({
  cx: 30,
  cz: 60,
  flueHalf: 2, // 5x5 unobstructed hollow smoke bore
});

// Copperanvil bullion exchange palette (grounded in interiorShopsSpecs.js)
const PAL = Object.freeze({
  plinthA: 0x3b4047,
  plinthB: 0x2b2f36,
  plinthTrim: 0x656d78,
  floorA: 0x82878f,
  floorB: 0x62666e,
  wallPrimary: 0xd4d2cc,
  wallSecondary: 0xb5b2ab,
  wallQuoin: 0x656d78,
  timberDark: 0x4a3828,
  timberLight: 0x6b523b,
  roofMain: 0x343a42,
  roofAlt: 0x454d57,
  roofRidge: 0xb59142,
  shutterHex: 0x2f3640,
  bannerTeal: 0x2b4d47,
  bannerGold: 0xebd594,
  goldBullion: 0xebc049,
  silverIngot: 0x8d99a6,
  metalIron: 0x1f2329,
  metalBronze: 0xb59142,
  windowGlow: 0xffcc4d,
  hearthGlow: 0xff621f,
});

function toGridLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toGridLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toGridLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '铁栅汇兑庄',
  nameEn: 'Irongrate Bullion Exchange',
  premisesCategory: 'street_general_shop',
  polityId: 'commonwealth_copperanvil',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  cupolaTop: CUPOLA_TOP_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toGridLocalX(CHIM.cx),
    centerZ: toGridLocalZ(CHIM.cz),
    intakeY: toGridLocalY(26),
    exhaustY: toGridLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: +((CHIM.flueHalf * 2 + 1) * VS).toFixed(4),
  }),
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 3.0]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 5),
    maxX: toGridLocalX(PLAN_B - 5),
    minZ: toGridLocalZ(PLAN_C + 5),
    maxZ: toGridLocalZ(PLAN_D - 5),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'exchange_teller_hall_1f',
      name: '一层铁栅汇兑大厅',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(72),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'irongrate_teller_counter_and_scales',
        'checkered_granite_exchange_floor',
        'interior_granite_staircase',
      ]),
    }),
    Object.freeze({
      id: 'bullion_vault_room_1f',
      name: '一层后部厚墙金库',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(56),
        maxX: toGridLocalX(118),
        minZ: toGridLocalZ(38),
        maxZ: toGridLocalZ(66),
      }),
      passable: true,
      features: Object.freeze([
        'open_spoked_iron_vault_door',
        'stacked_gold_bullion_ingots',
        'ironbound_silver_coin_chests',
      ]),
    }),
    Object.freeze({
      id: 'syndic_counting_council_2f',
      name: '二层账房议事室',
      floor: 2,
      floorY: toGridLocalY(FLOOR2_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'skylight_cupola_daylight_well',
        'syndic_council_ledger_table',
        'west_warming_hearth_hollow_flue',
        'iron_stairwell_balustrade',
      ]),
    }),
  ]),
});

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

const graniteTone = paint('ashlar', PAL.plinthA);
const ashlarUpperTone = paint('ashlar', PAL.wallPrimary);
const slateTone = qPaint('tile', PAL.roofMain, 4);

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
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
  };
}

function buildFoundationAndFortifiedShell(g) {
  // 1. Deep solid granite foundation skirt (y = 0 .. GRADE) + elevated banking podium (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 10; z <= PLAN_D + 22; z += 1) {
      for (let x = PLAN_A - 12; x <= PLAN_B + 12; x += 1) {
        g.set(x, y, z, graniteTone(x, y, z));
      }
    }
  }
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 4; z <= PLAN_D + 14; z += 1) {
      for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
        const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
        g.set(x, y, z, y === FLOOR1_Y ? (checker ? PAL.floorA : PAL.floorB) : graniteTone(x, y, z));
      }
    }
  }
  // Broad front granite entry steps (z = PLAN_D + 15 .. PLAN_D + 21)
  box(g, PLAN_MID - 24, PLAN_MID + 24, GRADE + 1, GRADE + 2, PLAN_D + 18, PLAN_D + 21, PAL.plinthA);
  box(g, PLAN_MID - 22, PLAN_MID + 22, GRADE + 3, FLOOR1_Y, PLAN_D + 14, PLAN_D + 18, PAL.plinthTrim);

  // 2. Thick 1F Rusticated Dark-Granite Fortress Walls (y = FLOOR1_Y + 1 .. FLOOR2_Y)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    const isBand = y === FLOOR1_Y + 14 || y === FLOOR2_Y - 1 || y === FLOOR2_Y;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      for (let t = 0; t < 6; t += 1) {
        const col = isBand && t === 0 ? PAL.plinthTrim : graniteTone(x, y, PLAN_C + t);
        g.set(x, y, PLAN_C + t, col);
        g.set(x, y, PLAN_D - t, col);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      for (let t = 0; t < 6; t += 1) {
        const col = isBand && t === 0 ? PAL.plinthTrim : graniteTone(PLAN_A + t, y, z);
        g.set(PLAN_A + t, y, z, col);
        g.set(PLAN_B - t, y, z, col);
      }
    }
  }

  // Projecting stone belt-course cornice between 1F and 2F
  box(g, PLAN_A - 3, PLAN_B + 3, FLOOR2_Y - 2, FLOOR2_Y + 1, PLAN_C - 3, PLAN_D + 3, PAL.plinthTrim);
  // 2F interior wood-and-stone floor slab
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 1) {
    for (let x = PLAN_A + 6; x <= PLAN_B - 6; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? PAL.timberDark : PAL.timberLight);
    }
  }

  // 3. 2F Dressed Pale-Granite Classical Counting-House Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const isQuoin = x <= PLAN_A + 6 || x >= PLAN_B - 6;
      for (let t = 0; t < 5; t += 1) {
        const col = isQuoin ? PAL.wallQuoin : ashlarUpperTone(x, y, PLAN_C + t);
        g.set(x, y, PLAN_C + t, col);
        g.set(x, y, PLAN_D - t, col);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const isQuoin = z <= PLAN_C + 6 || z >= PLAN_D - 6;
      for (let t = 0; t < 5; t += 1) {
        const col = isQuoin ? PAL.wallQuoin : ashlarUpperTone(PLAN_A + t, y, z);
        g.set(PLAN_A + t, y, z, col);
        g.set(PLAN_B - t, y, z, col);
      }
    }
  }

  // Clear interior air volumes for 1F & 2F
  clearBox(g, PLAN_A + 6, PLAN_B - 6, FLOOR1_Y + 1, FLOOR2_Y - 3, PLAN_C + 6, PLAN_D - 6);
  clearBox(g, PLAN_A + 5, PLAN_B - 5, FLOOR2_Y + 1, PLATE_Y - 2, PLAN_C + 5, PLAN_D - 5);

  // Monumental corbelled classical stone cornice & dentil parapet at PLATE_Y
  for (let step = 0; step < 4; step += 1) {
    const ext = step + 1;
    const py = PLATE_Y - 3 + step;
    box(g, PLAN_A - ext, PLAN_B + ext, py, py, PLAN_C - ext, PLAN_C + 2, step === 3 ? PAL.plinthTrim : PAL.plinthA);
    box(g, PLAN_A - ext, PLAN_B + ext, py, py, PLAN_D - 2, PLAN_D + ext, step === 3 ? PAL.plinthTrim : PAL.plinthA);
    box(g, PLAN_A - ext, PLAN_A + 2, py, py, PLAN_C - ext, PLAN_D + ext, step === 3 ? PAL.plinthTrim : PAL.plinthA);
    box(g, PLAN_B - 2, PLAN_B + ext, py, py, PLAN_C - ext, PLAN_D + ext, step === 3 ? PAL.plinthTrim : PAL.plinthA);
  }
  // Dentil stone blocks beneath cornice around all 4 facades
  for (let x = PLAN_A - 1; x <= PLAN_B + 1; x += 6) {
    box(g, x, x + 2, PLATE_Y - 6, PLATE_Y - 4, PLAN_C - 3, PLAN_C - 1, PAL.plinthTrim);
    box(g, x, x + 2, PLATE_Y - 6, PLATE_Y - 4, PLAN_D + 1, PLAN_D + 3, PAL.plinthTrim);
  }
  for (let z = PLAN_C - 1; z <= PLAN_D + 1; z += 6) {
    box(g, PLAN_A - 3, PLAN_A - 1, PLATE_Y - 6, PLATE_Y - 4, z, z + 2, PAL.plinthTrim);
    box(g, PLAN_B + 1, PLAN_B + 3, PLATE_Y - 6, PLATE_Y - 4, z, z + 2, PAL.plinthTrim);
  }
}

function buildFrontPorticoAndGildedScales(g, clothRaw) {
  // 1. Vaulted Granite Entrance Portal (2.00m clear width)
  clearBox(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 30, PLAN_D - 7, PLAN_D + 4);
  for (let dx = -16; dx <= 16; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.55);
    clearBox(g, PLAN_MID + dx, PLAN_MID + dx, FLOOR1_Y + 30, FLOOR1_Y + 30 + ah, PLAN_D - 7, PLAN_D + 4);
  }
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 29,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: PAL.plinthTrim,
    joint: PAL.metalIron,
    key: PAL.metalBronze,
  });

  // Heavy forged-iron double bank security doors swung open
  box(g, PLAN_MID - 16, PLAN_MID - 14, FLOOR1_Y + 2, FLOOR1_Y + 29, PLAN_D + 1, PLAN_D + 10, PAL.metalIron, MAT_METAL);
  box(g, PLAN_MID + 14, PLAN_MID + 16, FLOOR1_Y + 2, FLOOR1_Y + 29, PLAN_D + 1, PLAN_D + 10, PAL.metalIron, MAT_METAL);
  box(g, PLAN_MID - 15, PLAN_MID - 15, FLOOR1_Y + 14, FLOOR1_Y + 16, PLAN_D + 7, PLAN_D + 8, PAL.metalBronze, MAT_METAL);
  box(g, PLAN_MID + 15, PLAN_MID + 15, FLOOR1_Y + 14, FLOOR1_Y + 16, PLAN_D + 7, PLAN_D + 8, PAL.metalBronze, MAT_METAL);

  // 2. Monumental Twin-Columned Stone Portico & Pediment (z = PLAN_D .. PLAN_D + 14)
  for (const cx of [PLAN_MID - 22, PLAN_MID + 22]) {
    // Column plinth base
    box(g, cx - 4, cx + 4, FLOOR1_Y + 1, FLOOR1_Y + 8, PLAN_D + 7, PLAN_D + 15, PAL.plinthA);
    box(g, cx - 5, cx + 5, FLOOR1_Y + 8, FLOOR1_Y + 9, PLAN_D + 6, PLAN_D + 16, PAL.plinthTrim);
    // Fluted stone column shaft rising to FLOOR2_Y + 6
    box(g, cx - 3, cx + 3, FLOOR1_Y + 10, FLOOR2_Y + 2, PLAN_D + 8, PLAN_D + 14, PAL.wallPrimary);
    box(g, cx - 4, cx + 4, FLOOR2_Y + 2, FLOOR2_Y + 5, PLAN_D + 7, PLAN_D + 15, PAL.plinthTrim);
  }
  // Portico entablature & classical triangular stone pediment
  box(g, PLAN_MID - 28, PLAN_MID + 28, FLOOR2_Y + 5, FLOOR2_Y + 11, PLAN_D, PLAN_D + 16, PAL.plinthA);
  box(g, PLAN_MID - 29, PLAN_MID + 29, FLOOR2_Y + 11, FLOOR2_Y + 12, PLAN_D, PLAN_D + 17, PAL.plinthTrim);
  for (let dx = -28; dx <= 28; dx += 1) {
    const py = FLOOR2_Y + 25 - Math.round(Math.abs(dx) * 0.48);
    box(g, PLAN_MID + dx, PLAN_MID + dx, FLOOR2_Y + 12, py, PLAN_D, PLAN_D + 14, PAL.wallPrimary);
    box(g, PLAN_MID + dx, PLAN_MID + dx, py, py + 1, PLAN_D, PLAN_D + 16, PAL.plinthTrim);
  }

  // Gilded Bronze Balance-Scale Emblem mounted proudly in the pediment tympanum!
  const ey = FLOOR2_Y + 14;
  const ez = PLAN_D + 15;
  box(g, PLAN_MID - 1, PLAN_MID + 1, ey, ey + 9, ez, ez + 1, PAL.goldBullion, MAT_METAL);
  box(g, PLAN_MID - 9, PLAN_MID + 9, ey + 7, ey + 8, ez, ez + 1, PAL.goldBullion, MAT_METAL);
  box(g, PLAN_MID - 11, PLAN_MID - 6, ey + 2, ey + 3, ez, ez + 1, PAL.goldBullion, MAT_METAL);
  box(g, PLAN_MID + 6, PLAN_MID + 11, ey + 2, ey + 3, ez, ez + 1, PAL.goldBullion, MAT_METAL);
  box(g, PLAN_MID - 9, PLAN_MID - 8, ey + 3, ey + 7, ez, ez, PAL.metalBronze, MAT_METAL);
  box(g, PLAN_MID + 8, PLAN_MID + 9, ey + 3, ey + 7, ez, ez, PAL.metalBronze, MAT_METAL);

  // Warm gilded bronze entrance lanterns on portico columns
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 30, PLAN_D + 15, PLAN_D + 17, PAL.windowGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 30, FLOOR1_Y + 31, PLAN_D + 14, PLAN_D + 18, PAL.metalIron, MAT_METAL);
  }

  // Deep-teal & gold exchange-house banners (`clothParts`) on Front, Rear, West, East
  const banners = [
    { gx: PLAN_MID - 32, gy: FLOOR2_Y + 26, gz: PLAN_D + 5, rot: [0, 0, 0], size: [0.875, 2.125], tint: PAL.bannerTeal },
    { gx: PLAN_MID + 32, gy: FLOOR2_Y + 26, gz: PLAN_D + 5, rot: [0, 0, 0], size: [0.875, 2.125], tint: PAL.bannerGold },
    { gx: PLAN_MID - 28, gy: FLOOR2_Y + 26, gz: PLAN_C - 5, rot: [0, Math.PI, 0], size: [0.875, 2.0], tint: PAL.bannerTeal },
    { gx: PLAN_MID + 28, gy: FLOOR2_Y + 26, gz: PLAN_C - 5, rot: [0, Math.PI, 0], size: [0.875, 2.0], tint: PAL.bannerGold },
    { gx: PLAN_A - 5, gy: FLOOR2_Y + 26, gz: PLAN_ZMID + 14, rot: [0, -Math.PI * 0.5, 0], size: [0.875, 1.875], tint: PAL.bannerTeal },
    { gx: PLAN_B + 5, gy: FLOOR2_Y + 26, gz: PLAN_ZMID, rot: [0, Math.PI * 0.5, 0], size: [0.875, 1.875], tint: PAL.bannerGold },
  ];
  for (const b of banners) {
    clothRaw.push(b);
  }
}

function buildWestChimneyWithHollowFlue(g) {
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  for (let y = 0; y <= PLATE_Y; y += 1) {
    const half = y < 44 ? 8 : y < 86 ? 7 : 6;
    const isStep = y === 44 || y === 86 || y === PLATE_Y;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        g.set(x, y, z, isStep ? PAL.plinthTrim : graniteTone(x, y, z));
      }
    }
  }
  for (let y = PLATE_Y + 1; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < CHIMNEY_TOP_Y - 4 ? 5 : 6;
    const isBand = y === 144 || y === 164 || y === CHIMNEY_TOP_Y;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const onOuter = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        if (isBand && onOuter) {
          g.set(x, y, z, PAL.metalIron, MAT_METAL);
        } else {
          g.set(x, y, z, graniteTone(x, y, z));
        }
      }
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE from 1F cleanout / 2F hearth straight out open crown
  clearBox(g, cx - CHIM.flueHalf, cx + CHIM.flueHalf, 26, CHIMNEY_TOP_Y + 2, cz - CHIM.flueHalf, cz + CHIM.flueHalf);

  // 2F Syndic Council Room hearth firebox opening into West interior wall
  clearBox(g, cx + 1, PLAN_A + 7, FLOOR2_Y + 2, FLOOR2_Y + 18, cz - 5, cz + 5);
  box(g, cx - 2, cx + 2, FLOOR2_Y + 2, FLOOR2_Y + 5, cz - 3, cz + 3, PAL.hearthGlow, MAT_LAMP);
  box(g, PLAN_A + 4, PLAN_A + 8, FLOOR2_Y + 19, FLOOR2_Y + 21, cz - 7, cz + 7, PAL.plinthTrim);
}

function buildHippedRoofAndSkylightCupola(g, glassRaw) {
  const eaveA = PLAN_A - 5;
  const eaveB = PLAN_B + 5;
  const eaveC = PLAN_C - 5;
  const eaveD = PLAN_D + 5;
  const roofRise = ROOF_TOP_Y - PLATE_Y;

  // Four-sided hipped dark-slate roof with gilded bronze corner hip ribs
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE_Y + dy;
    const t = dy / roofRise;
    const x0 = Math.round(eaveA + t * 44);
    const x1 = Math.round(eaveB - t * 44);
    const z0 = Math.round(eaveC + t * 24);
    const z1 = Math.round(eaveD - t * 24);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (x >= CHIM.cx - 6 && x <= CHIM.cx + 6 && z >= CHIM.cz - 6 && z <= CHIM.cz + 6) continue;
        const onEdge = x <= x0 + 2 || x >= x1 - 2 || z <= z0 + 2 || z >= z1 - 2;
        if (!onEdge && dy < roofRise) continue;
        const isCornerHip = (x <= x0 + 1 || x >= x1 - 1) && (z <= z0 + 1 || z >= z1 - 1);
        g.set(x, y, z, isCornerHip ? PAL.roofRidge : slateTone(x, y, z), isCornerHip ? MAT_METAL : undefined);
      }
    }
  }

  // Central Glazed Skylight Dome Cupola (x = 88..128, z = 60..100, y = ROOF_TOP_Y .. CUPOLA_TOP_Y)
  const cX0 = PLAN_MID - 20;
  const cX1 = PLAN_MID + 20;
  const cZ0 = PLAN_ZMID - 20;
  const cZ1 = PLAN_ZMID + 20;
  const drumTop = ROOF_TOP_Y + 14;

  // Open daylight well down into 2F counting & council chamber
  clearBox(g, cX0 + 4, cX1 - 4, PLATE_Y - 2, drumTop, cZ0 + 4, cZ1 - 4);
  // Cupola stone base & iron-mullioned skylight lantern drum
  box(g, cX0, cX1, ROOF_TOP_Y - 2, ROOF_TOP_Y + 2, cZ0, cZ1, PAL.plinthTrim);
  clearBox(g, cX0 + 3, cX1 - 3, ROOF_TOP_Y - 2, ROOF_TOP_Y + 2, cZ0 + 3, cZ1 - 3);
  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1], [PLAN_MID, cZ0], [PLAN_MID, cZ1], [cX0, PLAN_ZMID], [cX1, PLAN_ZMID]]) {
    box(g, px - 1, px + 1, ROOF_TOP_Y + 2, drumTop, pz - 1, pz + 1, PAL.metalIron, MAT_METAL);
  }
  box(g, cX0 - 1, cX1 + 1, drumTop, drumTop + 2, cZ0 - 1, cZ1 + 1, PAL.roofRidge, MAT_METAL);
  clearBox(g, cX0 + 2, cX1 - 2, drumTop, drumTop + 2, cZ0 + 2, cZ1 - 2);

  // Four wide cupola skylight glass panes
  glassRaw.push({ gx: PLAN_MID, gy: ROOF_TOP_Y + 8, gz: cZ1, rot: [0, 0, 0], size: [2.25, 0.75], tint: 0xb8e0ee });
  glassRaw.push({ gx: PLAN_MID, gy: ROOF_TOP_Y + 8, gz: cZ0, rot: [0, Math.PI, 0], size: [2.25, 0.75], tint: 0xb8e0ee });
  glassRaw.push({ gx: cX0, gy: ROOF_TOP_Y + 8, gz: PLAN_ZMID, rot: [0, -Math.PI * 0.5, 0], size: [2.25, 0.75], tint: 0xb8e0ee });
  glassRaw.push({ gx: cX1, gy: ROOF_TOP_Y + 8, gz: PLAN_ZMID, rot: [0, Math.PI * 0.5, 0], size: [2.25, 0.75], tint: 0xb8e0ee });

  // Stepped octagonal gilded-rib dome cap & bronze finial
  const domeRise = CUPOLA_TOP_Y - (drumTop + 2);
  for (let dy = 0; dy <= domeRise; dy += 1) {
    const y = drumTop + 2 + dy;
    const r = Math.max(2, Math.round(20 * Math.cos((dy / domeRise) * Math.PI * 0.48)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(r * 1.42)) continue;
        const onShell = Math.max(Math.abs(dx), Math.abs(dz)) >= r - 2 || Math.abs(dx) + Math.abs(dz) >= Math.round(r * 1.42) - 2;
        if (!onShell && dy < domeRise) continue;
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        g.set(PLAN_MID + dx, y, PLAN_ZMID + dz, isRib ? PAL.roofRidge : PAL.roofMain, isRib ? MAT_METAL : undefined);
      }
    }
  }
  box(g, PLAN_MID - 1, PLAN_MID + 1, CUPOLA_TOP_Y + 1, CUPOLA_TOP_Y + 8, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.goldBullion, MAT_METAL);
}

function carveIrongrateWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 6, plane + dir * 1);
    // Molded granite sill, lintel & keystone
    box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 3, PAL.plinthTrim);
    box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 3, plane - dir * 1, plane + dir * 3, PAL.plinthTrim);
    box(g, center - 2, center + 2, topY + 2, topY + 4, plane + dir * 2, plane + dir * 3, PAL.metalBronze, MAT_METAL);
    // Heavy forged-iron anti-burglary vertical & horizontal grille bars
    for (let bx = center - wHalf + 2; bx <= center + wHalf - 2; bx += 4) {
      box(g, bx, bx, sillY, topY, plane, plane + dir * 1, PAL.metalIron, MAT_METAL);
    }
    box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.35), sillY + Math.floor(h * 0.35), plane, plane + dir * 1, PAL.metalIron, MAT_METAL);
    box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.7), sillY + Math.floor(h * 0.7), plane, plane + dir * 1, PAL.metalIron, MAT_METAL);
    glassRaw.push({
      gx: center,
      gy: sillY + h * 0.5,
      gz: plane - dir * 2,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xaad4e2,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    clearBox(g, plane - dir * 6, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
    box(g, plane - dir * 1, plane + dir * 3, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 1, plane + dir * 3, topY + 1, topY + 3, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane + dir * 2, plane + dir * 3, topY + 2, topY + 4, center - 2, center + 2, PAL.metalBronze, MAT_METAL);
    for (let bz = center - wHalf + 2; bz <= center + wHalf - 2; bz += 4) {
      box(g, plane, plane + dir * 1, sillY, topY, bz, bz, PAL.metalIron, MAT_METAL);
    }
    box(g, plane, plane + dir * 1, sillY + Math.floor(h * 0.35), sillY + Math.floor(h * 0.35), center - wHalf, center + wHalf, PAL.metalIron, MAT_METAL);
    box(g, plane, plane + dir * 1, sillY + Math.floor(h * 0.7), sillY + Math.floor(h * 0.7), center - wHalf, center + wHalf, PAL.metalIron, MAT_METAL);
    glassRaw.push({
      gx: plane - dir * 2,
      gy: sillY + h * 0.5,
      gz: center,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xaad4e2,
    });
  }
}

function buildFourFacadeGrillesAndPilasters(g, glassRaw) {
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  // Full-height stepped granite pilasters dividing all four classical bank facades
  for (const px of [PLAN_A + 5, PLAN_A + 44, PLAN_B - 44, PLAN_B - 5]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  steppedPier(rearStamp, { center: PLAN_MID, base: GRADE, spring: PLATE_Y - 6, half: 5, stone: PAL.plinthA, trim: PAL.plinthTrim });
  for (const pz of [PLAN_C + 5, PLAN_ZMID, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: PLATE_Y - 6, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // Front (+Z) 1F & 2F iron-grated windows
  for (const wx of [PLAN_A + 25, PLAN_B - 25]) {
    carveIrongrateWindow(g, 'front', PLAN_D, wx, FLOOR1_Y + 16, 8, 24, glassRaw);
    carveIrongrateWindow(g, 'front', PLAN_D, wx, FLOOR2_Y + 12, 8, 24, glassRaw);
  }
  // Rear (-Z) 1F & 2F iron-grated windows
  for (const wx of [PLAN_A + 25, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 25]) {
    carveIrongrateWindow(g, 'rear', PLAN_C, wx, FLOOR2_Y + 12, 7, 24, glassRaw);
  }
  for (const wx of [PLAN_A + 25, PLAN_B - 25]) {
    carveIrongrateWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 16, 7, 22, glassRaw);
  }
  // West (-X) & East (+X) 1F & 2F iron-grated windows
  for (const wz of [56, 104]) {
    carveIrongrateWindow(g, 'right', PLAN_B, wz, FLOOR1_Y + 16, 8, 24, glassRaw);
    carveIrongrateWindow(g, 'right', PLAN_B, wz, FLOOR2_Y + 12, 8, 24, glassRaw);
  }
  // West side windows at z = 104 (clear of West chimney at cz = 60)
  carveIrongrateWindow(g, 'left', PLAN_A, 104, FLOOR1_Y + 16, 8, 24, glassRaw);
  carveIrongrateWindow(g, 'left', PLAN_A, 104, FLOOR2_Y + 12, 8, 24, glassRaw);
}

function buildInteriorTellerVaultAndCouncil(g) {
  // 1. 1F Irongrate Teller Counter spanning the exchange hall (x = 46 .. 142, z = 78 .. 84)
  box(g, 46, 138, FLOOR1_Y + 1, FLOOR1_Y + 14, 78, 84, PAL.timberDark);
  box(g, 45, 139, FLOOR1_Y + 14, FLOOR1_Y + 16, 77, 85, PAL.plinthTrim);
  // Forged-iron security grille screen atop the teller counter with 3 arched coin-pass windows
  for (let gx = 48; gx <= 136; gx += 4) {
    const isPassWindow = Math.abs(gx - 68) <= 4 || Math.abs(gx - 94) <= 4 || Math.abs(gx - 120) <= 4;
    box(g, gx, gx, FLOOR1_Y + (isPassWindow ? 22 : 16), FLOOR1_Y + 34, 80, 81, PAL.metalIron, MAT_METAL);
  }
  box(g, 46, 138, FLOOR1_Y + 33, FLOOR1_Y + 35, 79, 82, PAL.metalBronze, MAT_METAL);
  // Brass balance scales & touchstone trays at the 3 teller stations
  for (const sx of [68, 94, 120]) {
    box(g, sx - 1, sx + 1, FLOOR1_Y + 17, FLOOR1_Y + 21, 79, 80, PAL.goldBullion, MAT_METAL);
    box(g, sx - 3, sx + 3, FLOOR1_Y + 19, FLOOR1_Y + 20, 79, 80, PAL.goldBullion, MAT_METAL);
  }

  // 2. 1F Rear Thick-Walled Granite Bullion Vault (x = 56 .. 118, z = 38 .. 66) with Open Heavy Iron Door
  box(g, 56, 118, FLOOR1_Y + 1, FLOOR2_Y - 3, 62, 66, PAL.plinthA);
  box(g, 56, 60, FLOOR1_Y + 1, FLOOR2_Y - 3, 38, 66, PAL.plinthA);
  box(g, 114, 118, FLOOR1_Y + 1, FLOOR2_Y - 3, 38, 66, PAL.plinthA);
  // Vault doorway opening (passable into vault!) + swung-open heavy iron-and-bronze spoked vault door
  clearBox(g, 78, 96, FLOOR1_Y + 1, FLOOR1_Y + 30, 60, 68);
  box(g, 76, 98, FLOOR1_Y + 30, FLOOR1_Y + 33, 61, 67, PAL.metalIron, MAT_METAL);
  box(g, 95, 97, FLOOR1_Y + 2, FLOOR1_Y + 29, 67, 77, PAL.metalIron, MAT_METAL);
  box(g, 94, 98, FLOOR1_Y + 13, FLOOR1_Y + 17, 71, 75, PAL.metalBronze, MAT_METAL);
  // Stacked gold bullion ingots & iron-bound silver coin chests inside vault
  box(g, 64, 80, FLOOR1_Y + 1, FLOOR1_Y + 8, 42, 52, PAL.goldBullion, MAT_METAL);
  box(g, 66, 78, FLOOR1_Y + 9, FLOOR1_Y + 13, 44, 50, PAL.goldBullion, MAT_METAL);
  box(g, 92, 108, FLOOR1_Y + 1, FLOOR1_Y + 9, 42, 52, PAL.timberDark);
  box(g, 92, 108, FLOOR1_Y + 4, FLOOR1_Y + 5, 42, 52, PAL.silverIngot, MAT_METAL);

  // 3. Solid 6-connected interior granite staircase along North-East wall (x = 148 .. 170, z = 40 .. 84)
  clearBox(g, 146, 172, FLOOR2_Y - 4, FLOOR2_Y + 2, 40, 84);
  const steps = 27;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.5);
    box(g, 150, 170, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.floorA : PAL.plinthTrim);
  }
  for (let bz = 40; bz <= 84; bz += 4) {
    box(g, 145, 146, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.metalIron, MAT_METAL);
  }
  box(g, 145, 147, FLOOR2_Y + 11, FLOOR2_Y + 12, 40, 84, PAL.metalBronze, MAT_METAL);

  // 4. 2F Syndic Counting & Council Chamber Table + Warm Chandelier Lanterns
  box(g, PLAN_MID - 18, PLAN_MID + 14, FLOOR2_Y + 1, FLOOR2_Y + 10, PLAN_ZMID - 10, PLAN_ZMID + 10, PAL.timberDark);
  box(g, PLAN_MID - 19, PLAN_MID + 15, FLOOR2_Y + 10, FLOOR2_Y + 11, PLAN_ZMID - 11, PLAN_ZMID + 11, PAL.bannerTeal);
  box(g, PLAN_MID - 2, PLAN_MID + 2, FLOOR2_Y + 12, FLOOR2_Y + 15, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.windowGlow, MAT_LAMP);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'exchange_house_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.4375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'exchange_teller_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'exchange_house_station',
      at: Object.freeze([0, 0.25, 2.4375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6876,10.6875,8.0626],"options":["plan_primary","plan_alt"]},{"id":"exchange_stair","kind":"stair","at":[2.75,0.25,0.5],"yaw":0,"sizeM":[1.5,3.75,3.5],"options":["stair_granite"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_granite","trim_weathered"]},{"id":"exchange_stair_alt","kind":"stair","at":[-2.75,0.25,0.5],"yaw":0,"sizeM":[1.5,3.75,3.5],"options":["stair_granite_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"exchange_teller_hall_1f","floorId":0,"kind":"hall","x":0,"z":0.8438,"hx":4.1875,"hz":1.5938,"floorY":0.25,"ceiling":3.25},{"roomId":"bullion_vault_room_1f","floorId":0,"kind":"gallery","x":-1.3125,"z":-2,"hx":1.9375,"hz":0.875,"floorY":0.25,"ceiling":3.25},{"roomId":"syndic_counting_council_2f","floorId":1,"kind":"gallery","x":0,"z":-0.25,"hx":4.1875,"hz":2.6875,"floorY":3.625,"ceiling":2.875}],"connectors":[{"id":"vault_door","kind":"doorway","from":"exchange_teller_hall_1f","to":"bullion_vault_room_1f","points":[[-1.3125,0.25,-0.5],[-1.3125,0.25,-1.5]]},{"id":"exchange_stair","kind":"stair","from":"exchange_teller_hall_1f","to":"syndic_counting_council_2f"}],"targets":[{"id":"teller_hall_focus","kind":"room","at":[0,0.25,0.8438]},{"id":"vault_focus","kind":"room","at":[-1.3125,0.25,-2]},{"id":"council_focus","kind":"room","at":[0,3.625,-0.25]}],"parts":[{"id":"finish_trim","roomId":"exchange_teller_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"exchange_teller_hall_1f","floorId":0,"kind":"hall","x":0,"z":0.8438,"hx":4.1875,"hz":1.5938,"floorY":0.25,"ceiling":3.25},{"roomId":"bullion_vault_room_1f","floorId":0,"kind":"gallery","x":1.3125,"z":-2,"hx":1.9375,"hz":0.875,"floorY":0.25,"ceiling":3.25},{"roomId":"syndic_counting_council_2f","floorId":1,"kind":"gallery","x":0,"z":-0.25,"hx":4.1875,"hz":2.6875,"floorY":3.625,"ceiling":2.875}],"connectors":[{"id":"vault_door_alt","kind":"doorway","from":"exchange_teller_hall_1f","to":"bullion_vault_room_1f","points":[[1.3125,0.25,-0.5],[1.3125,0.25,-1.5]]},{"id":"exchange_stair_alt","kind":"stair","from":"exchange_teller_hall_1f","to":"syndic_counting_council_2f"}],"targets":[{"id":"teller_hall_focus","kind":"room","at":[0,0.25,0.8438]},{"id":"vault_focus","kind":"room","at":[1.3125,0.25,-2]},{"id":"council_focus","kind":"room","at":[0,3.625,-0.25]}],"parts":[{"id":"finish_trim","roomId":"exchange_teller_hall_1f"}]},{"id":"stair_granite","kind":"stair","widthM":0.75,"points":[[0,0,1],[0,3.375,-1]]},{"id":"trim_granite","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_granite_alt","kind":"stair","widthM":0.75,"points":[[0,0,1],[0,3.375,-1]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndFortifiedShell(g);
  buildFrontPorticoAndGildedScales(g, clothRaw);
  buildWestChimneyWithHollowFlue(g);
  buildHippedRoofAndSkylightCupola(g, glassRaw);
  buildFourFacadeGrillesAndPilasters(g, glassRaw);
  buildInteriorTellerVaultAndCouncil(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xaad4e2,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.78).toFixed(2),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex Y buffers directly by ORIGIN_Y (-GRADE * VS) for zero-drift ground alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.paletteAccentHex = shadeColorHex(PAL.bannerTeal, 0.94);

  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
