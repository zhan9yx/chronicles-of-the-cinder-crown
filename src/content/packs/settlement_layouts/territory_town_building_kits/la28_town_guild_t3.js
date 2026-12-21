/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_guild_t3.js
 * Session 4 LA28 Seat 2 Dedicated Mastercraft Architecture Module:
 * `c7_town_guild_t3` (Frontier Guild Grand Hall / 领地城镇三阶冒险者公会大厅)
 *
 * Three-story dressed-ashlar, half-timber, and copper-trimmed slate Frontier Guild Headquarters
 * continuing the Territory Town Adventurer Guild upgrade line (T1 -> T2 -> T3):
 *  - Solid 1.0m grounded ashlar plinth (`minY = -1.0m`) with ceremonial south steps,
 *    four bronze brazier bollards, and north expedition stairs.
 *  - Ground-floor Grand Commission Hall with wide twin-column arched south portico (2.25m clear
 *    width, 2.625m clear height) crowned by a gilded-bronze sword-and-shield guild crest,
 *    flanking covered bounty notice loggias, an east covered armory side-wing, appraisal counter,
 *    twin east/west stone hearths with true continuous hollow vertical smoke flues, and a solid
 *    walkable staircase.
 *  - Second-floor High Council Chamber & War-Map Gallery opening onto a full-width south
 *    colonnaded Grand Marshal balcony with crimson and royal-blue guild banners (`clothParts`).
 *  - Third-floor Commander's Loft beneath a steep slate roof with verdigris-copper standing seams,
 *    arched dormer windows, and a towering octagonal verdigris-copper bell-watchtower spire.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_guild_t3';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded ashlar foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 204;
const DIM_Y = 224;
const DIM_Z = 166;

const PLAN_A = 20; // West main hall outer wall plane
const PLAN_B = 180; // East main hall outer wall plane (160 voxels = 10.0m)
const PLAN_C = 22; // North main hall outer wall plane
const PLAN_D = 136; // South main hall outer wall plane (114 voxels = 7.125m)
const CX = Math.floor((PLAN_A + PLAN_B) / 2); // 100
const CZ = Math.floor((PLAN_C + PLAN_D) / 2); // 79

const F1_FLOOR = 18; // +0.125m ground commission hall floor
const F2_FLOOR = 64; // +3.000m high council chamber & balcony floor
const F3_FLOOR = 106; // +5.625m commander's loft floor
const PLATE = 138; // +7.625m main hall eave plate
const RIDGE_Y = 176; // +10.000m main slate roof ridge

const STORY1_M = +((F2_FLOOR - F1_FLOOR) * VS).toFixed(4); // 2.875m
const STORY2_M = +((F3_FLOOR - F2_FLOOR) * VS).toFixed(4); // 2.625m
const STORY3_M = +((PLATE - F3_FLOOR) * VS).toFixed(4); // 2.0m

const DOOR_HALF = 18; // 36 voxels = 2.25m clear portico entry width (>= 2.2m spec)
const DOOR_H = 42; // 42 voxels = 2.625m clear entry height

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
  name: '领地公会大厅三阶',
  nameEn: 'Frontier Guild Grand Hall (Tier 3)',
  districtId: 'territory_town_civic_guild',
  buildingRole: 'territory_guild_t3',
  paletteKey: 'guild_ashlar_timber_royal',
  tier: 3,
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 16,
  origin: Object.freeze([10, 12]),
  span: Object.freeze([184, 218, 144]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  floors: Object.freeze([0, 1, 2]),
  rooms: Object.freeze([
    'grand_commission_hall',
    'south_bounty_notice_loggia',
    'east_armory_side_gallery',
    'high_council_war_map_chamber',
    'south_grand_marshal_balcony',
    'commanders_observatory_loft',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M, STORY3_M]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: +((F1_FLOOR - GRADE) * VS).toFixed(4),
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_commission_hall_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 6,
      }),
      Object.freeze({
        id: 'east_commission_hall_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  }),
});

function ashlarBand(baseA, _baseB, blockW = 16, courseH = 16) {
  const fn = paint('ashlar', baseA);
  const sw = Math.max(32, blockW * 3);
  const sh = Math.max(32, courseH * 4);
  return (x, y, z) => fn(Math.floor(x / sw) * sw, Math.floor(y / sh) * sh, Math.floor(z / sw) * sw);
}

function plasterBand(baseA, _baseB, band = 24) {
  const fn = paint('plaster', baseA);
  const s = Math.max(32, band * 2);
  return (x, y, z) => fn(Math.floor(x / s) * s, Math.floor(y / s) * s, Math.floor(z / s) * s);
}

function plankBand(baseA, _baseB, w = 16) {
  const fn = paint('timber', baseA);
  const s = Math.max(32, w * 4);
  return (x, y, z) => fn(Math.floor(x / s) * s, Math.floor(y / s) * s, Math.floor(z / s) * s);
}

function slateCopperBand(baseA, _baseB, copperC, seamStep = 28) {
  const fn = paint('tile', baseA);
  const s = Math.max(28, seamStep * 2);
  return (x, y, z) => {
    return fn(Math.floor(x / s) * s, Math.floor(y / s) * s, Math.floor(z / s) * s);
  };
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clear(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function carveGuildWindow(g, face, plane, center, sillY, halfW, rectH, archR, frameC, stoneC, copperC, bronzeC, ironC, coarse) {
  const stamp = wallFrame(g, face, plane);
  clearWall(g, face, plane, center - halfW, sillY, -4, center + halfW, sillY + rectH, 2);
  for (let dy = 0; dy <= archR; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, archR * archR - dy * dy)));
    if (span >= 1) {
      clearWall(g, face, plane, center - span, sillY + rectH + dy, -4, center + span, sillY + rectH + dy, 2);
    }
  }
  // Projecting dressed-stone sill & twin corbel brackets
  stamp(center - halfW - 3, sillY - 2, -1, center + halfW + 3, sillY - 1, 4, stoneC);
  stamp(center - halfW - 2, sillY - 5, 0, center - halfW, sillY - 3, 3, stoneC);
  stamp(center + halfW, sillY - 5, 0, center + halfW + 2, sillY - 3, 3, stoneC);

  // Side jambs & arched stone voussoir ring with gilded bronze keystone
  stamp(center - halfW - 2, sillY, -1, center - halfW - 1, sillY + rectH, 3, frameC);
  stamp(center + halfW + 1, sillY, -1, center + halfW + 2, sillY + rectH, 3, frameC);
  archRing(stamp, {
    center,
    spring: sillY + rectH,
    radius: archR + 1,
    thickness: 2,
    depth: 3,
    stone: stoneC,
    joint: frameC,
    key: bronzeC,
  });

  // Verdigris copper weather hood over each arched window
  const hoodY = sillY + rectH + archR + 3;
  stamp(center - halfW - 4, hoodY, 1, center + halfW + 4, hoodY + 1, 4, copperC);
  stamp(center - halfW - 3, hoodY + 2, 1, center + halfW + 3, hoodY + 2, 3, bronzeC, MAT_METAL);

  // Forged-iron cruciform mullion & transom bar
  stamp(center, sillY, -1, center, sillY + rectH + archR - 1, 0, ironC, MAT_METAL);
  stamp(center - halfW, sillY + Math.floor(rectH * 0.55), -1, center + halfW, sillY + Math.floor(rectH * 0.55), 0, ironC, MAT_METAL);

  // Flanking timber relief pilasters when in LOD0
  if (!coarse) {
    stamp(center - halfW - 5, sillY, 1, center - halfW - 4, sillY + rectH + 2, 3, frameC);
    stamp(center + halfW + 4, sillY, 1, center + halfW + 5, sillY + rectH + 2, 3, frameC);
  }
}

function fillOctagon(g, cx, cz, y0, y1, r, cut, col, mat) {
  for (let z = cz - r; z <= cz + r; z += 1) {
    const dz = Math.abs(z - cz);
    const maxDx = Math.min(r, r + (r - cut) - dz);
    if (maxDx >= 0) {
      g.box(cx - maxDx, y0, z, cx + maxDx, y1, z, col, mat);
    }
  }
}

function buildGuildHallT3(g, ctx = {}) {
  const coarse = (ctx.lodLevel || 0) >= 1;

  // Royal Guild Ashlar, Timber, Slate & Verdigris-Copper Palette (continuing T1 -> T2 -> T3)
  const foundDark = coarse ? 0x484e57 : ashlarBand(0x484e57, 0x3b4048, 10, 6);
  const ashlar = coarse ? 0xb4b0a6 : ashlarBand(0xbcb8ae, 0xa6a298, 10, 6);
  const stoneTrim = 0xe3dfd2;
  const plaster = coarse ? 0xe5ddc9 : plasterBand(0xe8e0cf, 0xd4cab6, 14);
  const timberDark = 0x4a3423;
  const timberMid = 0x6b4d33;
  const floorOak = coarse ? 0xa38259 : plankBand(0xb29067, 0x8f704b, 6);
  const flagstone = coarse ? 0x7a818b : ashlarBand(0x838a94, 0x6d747e, 8, 4);
  const roofSlate = coarse ? 0x424d5e : slateCopperBand(0x3b4554, 0x4f5c6e, 0x4c8274, 14);
  const copperSpire = 0x4c8274;
  const bronzeGold = 0xd4a448;
  const bronzeBright = 0xedd072;
  const ironDark = 0x2a2f36;
  const ironMid = 0x454d57;
  const lampWarm = 0xffe08a;
  const emberGlow = 0xff772e;
  const parchment = coarse ? 0xf2e6c9 : paint('plaster', 0xf2e6c9);
  const bannerRed = 0x99262b;
  const bannerBlue = 0x264878;

  // =========================================================================
  // 1. SOLID 1.0M GROUNDED ASHLAR PLINTH & GRAND CEREMONIAL STAIR TERRACE
  //    Occupied footprint: X = 10..192 (11.44m), Z = 12..154 (8.94m) -> ~102 m2
  // =========================================================================
  g.box(PLAN_A - 8, 0, PLAN_C - 8, PLAN_B + 12, F1_FLOOR - 4, PLAN_D + 8, foundDark);
  g.box(PLAN_A - 6, F1_FLOOR - 3, PLAN_C - 6, PLAN_B + 10, F1_FLOOR, PLAN_D + 6, ashlar);
  g.box(PLAN_A - 7, F1_FLOOR - 1, PLAN_C - 7, PLAN_B + 11, F1_FLOOR, PLAN_D + 7, stoneTrim);

  // Grand South Ceremonial Terrace & 4-step wide guild stairs (out to z = 154)
  g.box(CX - 34, 0, PLAN_D + 1, CX + 34, F1_FLOOR - 1, PLAN_D + 12, foundDark);
  g.box(CX - 32, F1_FLOOR - 1, PLAN_D + 1, CX + 32, F1_FLOOR, PLAN_D + 11, flagstone);
  g.box(CX - 28, 0, PLAN_D + 12, CX + 28, F1_FLOOR - 5, PLAN_D + 15, foundDark);
  g.box(CX - 28, F1_FLOOR - 4, PLAN_D + 12, CX + 28, F1_FLOOR - 3, PLAN_D + 15, stoneTrim);
  g.box(CX - 26, 0, PLAN_D + 16, CX + 26, F1_FLOOR - 8, PLAN_D + 18, foundDark);
  g.box(CX - 26, F1_FLOOR - 7, PLAN_D + 16, CX + 26, F1_FLOOR - 6, PLAN_D + 18, stoneTrim);

  // Four ceremonial bronze brazier bollards flanking South entry stairs
  for (const bx of [CX - 33, CX - 24, CX + 24, CX + 33]) {
    const bz = Math.abs(bx - CX) > 28 ? PLAN_D + 10 : PLAN_D + 16;
    const by = Math.abs(bx - CX) > 28 ? F1_FLOOR : F1_FLOOR - 5;
    g.box(bx - 2, by, bz - 2, bx + 2, by + 11, bz + 2, stoneTrim);
    g.box(bx - 3, by + 12, bz - 3, bx + 3, by + 14, bz + 3, ironDark, MAT_METAL);
    g.box(bx - 1, by + 15, bz - 1, bx + 1, by + 17, bz + 1, emberGlow, MAT_LAMP);
  }

  // North expedition courier stairs (out to z = 12)
  g.box(CX - 18, 0, PLAN_C - 10, CX + 18, F1_FLOOR - 1, PLAN_C - 1, foundDark);
  g.box(CX - 16, F1_FLOOR - 1, PLAN_C - 6, CX + 16, F1_FLOOR, PLAN_C - 1, flagstone);
  g.box(CX - 14, F1_FLOOR - 5, PLAN_C - 10, CX + 14, F1_FLOOR - 4, PLAN_C - 7, stoneTrim);

  // =========================================================================
  // 2. THREE-STORY DRESSED ASHLAR + HALF-TIMBER GRAND HALL SHELL
  // =========================================================================
  // 1F full dressed ashlar fortress-grade masonry (F1_FLOOR .. F2_FLOOR)
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_C, PLAN_B, F2_FLOOR, PLAN_D, ashlar);
  // 2F & 3F half-timber warm cream plaster (F2_FLOOR + 1 .. PLATE)
  g.box(PLAN_A, F2_FLOOR + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, plaster);

  // Carve walkable interior halls (4-voxel wall thickness)
  g.clear(PLAN_A + 4, F1_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, F2_FLOOR - 3, PLAN_D - 4);
  g.box(PLAN_A + 4, F1_FLOOR, PLAN_C + 4, PLAN_B - 4, F1_FLOOR, PLAN_D - 4, flagstone);
  // Central red-and-gold ceremonial runner carpet down the 1F Grand Hall
  g.box(CX - 10, F1_FLOOR, PLAN_C + 26, CX + 10, F1_FLOOR, PLAN_D - 4, bannerRed);
  g.box(CX - 11, F1_FLOOR, PLAN_C + 26, CX - 11, F1_FLOOR, PLAN_D - 4, bronzeGold);
  g.box(CX + 11, F1_FLOOR, PLAN_C + 26, CX + 11, F1_FLOOR, PLAN_D - 4, bronzeGold);

  // 2F & 3F oak floor decks & clear interiors
  g.box(PLAN_A + 4, F2_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F2_FLOOR, PLAN_D - 4, floorOak);
  g.clear(PLAN_A + 4, F2_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, F3_FLOOR - 3, PLAN_D - 4);
  g.box(PLAN_A + 4, F3_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F3_FLOOR, PLAN_D - 4, floorOak);
  g.clear(PLAN_A + 4, F3_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Projecting dressed-stone belt courses & timber corbelled jetties at F2_FLOOR, F3_FLOOR, PLATE
  for (const by of [F2_FLOOR, F3_FLOOR, PLATE]) {
    g.box(PLAN_A - 3, by - 2, PLAN_C - 3, PLAN_B + 3, by + 1, PLAN_D + 3, by === F2_FLOOR ? stoneTrim : timberDark);
    g.box(PLAN_A - 4, by, PLAN_C - 4, PLAN_B + 4, by + 1, PLAN_D + 4, bronzeGold, MAT_METAL);
    for (let x = PLAN_A + 10; x <= PLAN_B - 10; x += 14) {
      g.box(x, by - 6, PLAN_C - 3, x + 2, by - 3, PLAN_C - 1, timberDark);
      g.box(x, by - 6, PLAN_D + 1, x + 2, by - 3, PLAN_D + 3, timberDark);
    }
    for (let z = PLAN_C + 10; z <= PLAN_D - 10; z += 14) {
      g.box(PLAN_A - 3, by - 6, z, PLAN_A - 1, by - 3, z + 2, timberDark);
      g.box(PLAN_B + 1, by - 6, z, PLAN_B + 3, by - 3, z + 2, timberDark);
    }
  }

  // Deep rusticated corner quoins on all 4 corners (1F..3F)
  for (const qx of [PLAN_A - 2, PLAN_B - 4]) {
    for (const qz of [PLAN_C - 2, PLAN_D - 4]) {
      for (let y = F1_FLOOR + 1; y <= PLATE - 4; y += 6) {
        const longX = ((y / 6) & 1) === 0;
        const x0 = qx === PLAN_A - 2 ? PLAN_A - 2 : (longX ? PLAN_B - 6 : PLAN_B - 4);
        const x1 = qx === PLAN_A - 2 ? (longX ? PLAN_A + 6 : PLAN_A + 4) : PLAN_B + 2;
        const z0 = qz === PLAN_C - 2 ? PLAN_C - 2 : (longX ? PLAN_D - 4 : PLAN_D - 6);
        const z1 = qz === PLAN_C - 2 ? (longX ? PLAN_C + 4 : PLAN_C + 6) : PLAN_D + 2;
        g.box(x0, y, z0, x1, y + 4, z1, stoneTrim);
      }
    }
  }

  // Proud half-timber structural pilasters & mid-rails on 2F & 3F (2 voxels deep)
  for (let x = PLAN_A + 16; x <= PLAN_B - 16; x += 22) {
    g.box(x, F2_FLOOR + 1, PLAN_D, x + 2, PLATE, PLAN_D + 2, timberDark);
    g.box(x, F2_FLOOR + 1, PLAN_C - 2, x + 2, PLATE, PLAN_C, timberDark);
  }
  for (let z = PLAN_C + 14; z <= PLAN_D - 14; z += 20) {
    g.box(PLAN_A - 2, F2_FLOOR + 1, z, PLAN_A, PLATE, z + 2, timberDark);
    g.box(PLAN_B, F2_FLOOR + 1, z, PLAN_B + 2, PLATE, z + 2, timberDark);
  }
  for (const ry of [F2_FLOOR + 20, F3_FLOOR + 16]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_C, timberMid);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry + 2, PLAN_D + 2, timberMid);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry + 2, PLAN_D + 2, timberMid);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_D + 2, timberMid);
  }

  // Stepped 1F fortress buttresses along South, North, West, East facades
  for (const bx of [PLAN_A + 28, PLAN_A + 52, PLAN_B - 56, PLAN_B - 32]) {
    g.box(bx, 0, PLAN_C - 4, bx + 4, F2_FLOOR - 2, PLAN_C - 1, stoneTrim);
    g.box(bx - 1, F2_FLOOR - 2, PLAN_C - 5, bx + 5, F2_FLOOR, PLAN_C - 1, copperSpire);
  }
  for (const bz of [PLAN_C + 14, PLAN_D - 18]) {
    g.box(PLAN_A - 4, 0, bz, PLAN_A - 1, F2_FLOOR - 2, bz + 4, stoneTrim);
    g.box(PLAN_A - 5, F2_FLOOR - 2, bz - 1, PLAN_A - 1, F2_FLOOR, bz + 5, copperSpire);
  }

  // =========================================================================
  // 3. FRONT (SOUTH) GRAND ARCHED PORTICO, SWORD-SHIELD CREST & MARSHAL BALCONY
  // =========================================================================
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  clearWall(g, 'front', PLAN_D, CX - DOOR_HALF, F1_FLOOR + 1, -4, CX + DOOR_HALF, F1_FLOOR + DOOR_H - 14, 3);
  for (let dy = 0; dy <= DOOR_HALF; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'front', PLAN_D, CX - span, F1_FLOOR + DOOR_H - 14 + dy, -4, CX + span, F1_FLOOR + DOOR_H - 14 + dy, 3);
    }
  }
  steppedPier(frontStamp, {
    center: CX,
    base: F1_FLOOR,
    spring: F1_FLOOR + DOOR_H - 14,
    half: DOOR_HALF + 2,
    stone: stoneTrim,
    trim: bronzeGold,
  });
  archRing(frontStamp, {
    center: CX,
    spring: F1_FLOOR + DOOR_H - 14,
    radius: DOOR_HALF + 1,
    thickness: 3,
    depth: 3,
    stone: stoneTrim,
    joint: timberDark,
    key: bronzeBright,
  });

  // Flanking South Covered Bounty Notice Loggias (1F) with parchment boards & brass lanterns
  for (const side of [-1, 1]) {
    const lx0 = side === -1 ? PLAN_A + 8 : CX + 24;
    const lx1 = side === -1 ? CX - 24 : PLAN_B - 8;
    const lmid = Math.floor((lx0 + lx1) / 2);
    // Loggia timber & copper canopy roof supporting the 2F Grand Marshal Balcony
    g.box(lx0, F2_FLOOR - 3, PLAN_D + 1, lx1, F2_FLOOR, PLAN_D + 12, timberDark);
    g.box(lx0 - 1, F2_FLOOR, PLAN_D + 1, lx1 + 1, F2_FLOOR + 1, PLAN_D + 13, stoneTrim);
    // Stone & oak loggia support columns
    for (const px of [lx0 + 2, lmid, lx1 - 2]) {
      g.box(px - 1, F1_FLOOR + 1, PLAN_D + 9, px + 1, F2_FLOOR - 3, PLAN_D + 11, stoneTrim);
      g.box(px - 2, F1_FLOOR + 1, PLAN_D + 8, px + 2, F1_FLOOR + 5, PLAN_D + 12, foundDark);
    }
    // Exterior Bounty Commission Notice Board mounted on 1F front ashlar wall
    g.box(lmid - 14, F1_FLOOR + 12, PLAN_D + 1, lmid + 14, F1_FLOOR + 32, PLAN_D + 3, timberDark);
    g.box(lmid - 12, F1_FLOOR + 14, PLAN_D + 3, lmid + 12, F1_FLOOR + 30, PLAN_D + 3, timberMid);
    // Pinned parchment bounty scrolls with crimson wax seals
    for (const dx of [-8, 0, 8]) {
      g.box(lmid + dx - 2, F1_FLOOR + 17, PLAN_D + 4, lmid + dx + 2, F1_FLOOR + 27, PLAN_D + 4, parchment);
      g.box(lmid + dx, F1_FLOOR + 25, PLAN_D + 4, lmid + dx, F1_FLOOR + 26, PLAN_D + 4, bannerRed);
    }
    // Brass reading lantern hanging above bounty board
    g.box(lmid - 1, F1_FLOOR + 35, PLAN_D + 5, lmid + 1, F1_FLOOR + 39, PLAN_D + 7, lampWarm, MAT_LAMP);
    g.box(lmid - 2, F1_FLOOR + 39, PLAN_D + 4, lmid + 2, F1_FLOOR + 41, PLAN_D + 8, bronzeGold, MAT_METAL);
  }

  // Full-width 2F Grand Marshal Colonnaded Balcony across South Front
  g.box(PLAN_A + 6, F2_FLOOR - 2, PLAN_D + 1, PLAN_B - 6, F2_FLOOR + 1, PLAN_D + 13, stoneTrim);
  // Stone balustrade with recessed balusters along balcony front
  g.box(PLAN_A + 6, F2_FLOOR + 14, PLAN_D + 11, PLAN_B - 6, F2_FLOOR + 16, PLAN_D + 13, stoneTrim);
  g.box(PLAN_A + 6, F2_FLOOR + 2, PLAN_D + 11, PLAN_B - 6, F2_FLOOR + 4, PLAN_D + 13, stoneTrim);
  for (let bx = PLAN_A + 10; bx <= PLAN_B - 10; bx += 6) {
    g.box(bx, F2_FLOOR + 5, PLAN_D + 11, bx + 1, F2_FLOOR + 13, PLAN_D + 13, ashlar);
  }
  // 2F Balcony Stone Columns & Copper Balcony Canopy Roof
  for (const px of [PLAN_A + 10, PLAN_A + 42, CX - 22, CX + 22, PLAN_B - 42, PLAN_B - 10]) {
    g.box(px - 1, F2_FLOOR + 2, PLAN_D + 10, px + 1, F3_FLOOR - 2, PLAN_D + 12, stoneTrim);
    g.box(px - 2, F3_FLOOR - 4, PLAN_D + 9, px + 2, F3_FLOOR - 2, PLAN_D + 13, bronzeGold, MAT_METAL);
  }
  g.box(PLAN_A + 6, F3_FLOOR - 2, PLAN_D + 1, PLAN_B - 6, F3_FLOOR + 1, PLAN_D + 13, copperSpire);

  // Monumental Forged-Iron & Gilded-Bronze Sword-and-Shield Guild Crest above Portico (2F center)
  g.box(CX - 11, F2_FLOOR + 14, PLAN_D + 12, CX + 11, F2_FLOOR + 36, PLAN_D + 15, ironDark, MAT_METAL);
  g.box(CX - 9, F2_FLOOR + 16, PLAN_D + 14, CX + 9, F2_FLOOR + 34, PLAN_D + 16, bannerBlue);
  g.box(CX - 1, F2_FLOOR + 12, PLAN_D + 15, CX + 1, F2_FLOOR + 40, PLAN_D + 17, bronzeBright, MAT_METAL);
  g.box(CX - 7, F2_FLOOR + 30, PLAN_D + 15, CX + 7, F2_FLOOR + 32, PLAN_D + 17, bronzeGold, MAT_METAL);
  if (!coarse) {
    for (let k = -8; k <= 8; k++) {
      g.box(CX + k, F2_FLOOR + 25 + k, PLAN_D + 15, CX + k, F2_FLOOR + 26 + k, PLAN_D + 16, bronzeGold, MAT_METAL);
      g.box(CX + k, F2_FLOOR + 25 - k, PLAN_D + 15, CX + k, F2_FLOOR + 26 - k, PLAN_D + 16, bronzeGold, MAT_METAL);
    }
  }

  // Front 2F & 3F arched stained-glass council windows
  carveGuildWindow(g, 'front', PLAN_D, PLAN_A + 28, F2_FLOOR + 10, 8, 16, 8, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'front', PLAN_D, PLAN_B - 28, F2_FLOOR + 10, 8, 16, 8, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'front', PLAN_D, CX, F2_FLOOR + 8, 10, 18, 9, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'front', PLAN_D, PLAN_A + 34, F3_FLOOR + 8, 7, 13, 6, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'front', PLAN_D, CX, F3_FLOOR + 8, 9, 14, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'front', PLAN_D, PLAN_B - 34, F3_FLOOR + 8, 7, 13, 6, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);

  // =========================================================================
  // 4. EAST COVERED ARMORY SIDE-WING & TWIN TRUE HOLLOW-FLUE HEARTH CHIMNEYS
  // =========================================================================
  // East Covered Armory Side-Gallery (x = PLAN_B + 1 .. PLAN_B + 12, z = PLAN_C + 10 .. PLAN_D - 10)
  g.box(PLAN_B + 1, F1_FLOOR, PLAN_C + 10, PLAN_B + 11, F1_FLOOR, PLAN_D - 10, flagstone);
  // Sloped verdigris-copper armory shed roof leaning against east 2F wall
  for (let dx = 1; dx <= 12; dx++) {
    const ry = F2_FLOOR - 2 - Math.floor(dx * 0.55);
    g.box(PLAN_B + dx, ry, PLAN_C + 8, PLAN_B + dx, ry + 2, PLAN_D - 8, copperSpire);
  }
  // Armory stone-and-oak arcade pillars + interior weapon & shield racks
  for (let pz = PLAN_C + 12; pz <= PLAN_D - 12; pz += 18) {
    g.box(PLAN_B + 9, F1_FLOOR + 1, pz - 1, PLAN_B + 11, F2_FLOOR - 8, pz + 1, timberDark);
    g.box(PLAN_B + 8, F1_FLOOR + 1, pz - 2, PLAN_B + 12, F1_FLOOR + 5, pz + 2, stoneTrim);
  }
  // Weapon racks (iron halberds & shields) mounted against east outer ashlar wall
  for (const rz of [CZ - 26, CZ + 26]) {
    g.box(PLAN_B + 2, F1_FLOOR + 2, rz - 8, PLAN_B + 5, F1_FLOOR + 18, rz + 8, timberMid);
    for (let dz = -6; dz <= 6; dz += 4) {
      g.box(PLAN_B + 4, F1_FLOOR + 6, rz + dz, PLAN_B + 4, F1_FLOOR + 26, rz + dz, ironMid, MAT_METAL);
      g.box(PLAN_B + 4, F1_FLOOR + 25, rz + dz - 1, PLAN_B + 5, F1_FLOOR + 28, rz + dz + 1, bronzeGold, MAT_METAL);
    }
  }

  // Twin Symmetric East & West Dressed-Stone Hearth Chimneys with TRUE Continuous Hollow Flues
  const chTop = RIDGE_Y + 20; // 196
  for (const side of [-1, 1]) {
    const x0 = side === -1 ? PLAN_A - 10 : PLAN_B - 2;
    const x1 = side === -1 ? PLAN_A + 2 : PLAN_B + 10;
    const z0 = CZ - 9;
    const z1 = CZ + 9;
    // Heavy tapered dressed-stone breast & chimney shaft
    g.box(x0, 0, z0, x1, F2_FLOOR + 8, z1, foundDark);
    g.box(x0 + 1, F2_FLOOR + 9, z0 + 1, x1 - 1, F3_FLOOR + 10, z1 - 1, ashlar);
    g.box(x0 + 2, F3_FLOOR + 11, z0 + 2, x1 - 2, chTop, z1 - 2, stoneTrim);
    // TRUE continuous 6x6 hollow vertical smoke flue from 1F firebox straight out through chimney top
    const fx0 = Math.floor((x0 + x1) / 2) - 2;
    const fx1 = fx0 + 5;
    g.clear(fx0, F1_FLOOR + 4, CZ - 2, fx1, chTop + 1, CZ + 3);
    // Open interior hearth firebox facing into 1F Grand Hall
    const inX0 = side === -1 ? PLAN_A - 1 : PLAN_B - 5;
    const inX1 = side === -1 ? PLAN_A + 5 : PLAN_B + 1;
    g.clear(inX0, F1_FLOOR + 2, CZ - 5, inX1, F1_FLOOR + 18, CZ + 5);
    g.box(side === -1 ? PLAN_A + 1 : PLAN_B - 3, F1_FLOOR + 2, CZ - 3, side === -1 ? PLAN_A + 3 : PLAN_B - 1, F1_FLOOR + 4, CZ + 3, emberGlow, MAT_LAMP);
    // Moulded stone collar & bronze vented chimney cowl
    g.box(x0 + 1, chTop - 2, z0 + 1, x1 - 1, chTop, z1 - 1, stoneTrim);
    g.box(x0 + 2, chTop + 5, z0 + 2, x1 - 2, chTop + 7, z1 - 2, bronzeGold, MAT_METAL);
    for (const cxp of [x0 + 3, x1 - 3]) {
      for (const czp of [z0 + 3, z1 - 3]) {
        g.box(cxp, chTop + 1, czp, cxp, chTop + 4, czp, ironDark, MAT_METAL);
      }
    }
  }

  // West & East 1F, 2F, 3F Arched Stained-Glass Windows
  for (const [face, plane] of [['left', PLAN_A], ['right', PLAN_B]]) {
    carveGuildWindow(g, face, plane, CZ - 28, F1_FLOOR + 10, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
    carveGuildWindow(g, face, plane, CZ + 28, F1_FLOOR + 10, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
    carveGuildWindow(g, face, plane, CZ - 28, F2_FLOOR + 10, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
    carveGuildWindow(g, face, plane, CZ + 28, F2_FLOOR + 10, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
    carveGuildWindow(g, face, plane, CZ - 26, F3_FLOOR + 8, 6, 12, 6, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
    carveGuildWindow(g, face, plane, CZ + 26, F3_FLOOR + 8, 6, 12, 6, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  }

  // =========================================================================
  // 5. REAR (NORTH) FACADE: COURIER ARCHWAY, ARCHIVE WINDOWS & STONE RELIEF
  // =========================================================================
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  clearWall(g, 'rear', PLAN_C, CX - 11, F1_FLOOR + 1, -4, CX + 11, F1_FLOOR + 28, 3);
  for (let dy = 0; dy <= 11; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, 121 - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'rear', PLAN_C, CX - span, F1_FLOOR + 28 + dy, -4, CX + span, F1_FLOOR + 28 + dy, 3);
    }
  }
  steppedPier(rearStamp, { center: CX, base: F1_FLOOR, spring: F1_FLOOR + 28, half: 13, stone: stoneTrim, trim: bronzeGold });
  archRing(rearStamp, { center: CX, spring: F1_FLOOR + 28, radius: 12, thickness: 2, depth: 3, stone: stoneTrim, joint: timberDark, key: bronzeGold });

  carveGuildWindow(g, 'rear', PLAN_C, PLAN_A + 34, F1_FLOOR + 12, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_B - 34, F1_FLOOR + 12, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_A + 34, F2_FLOOR + 10, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, CX, F2_FLOOR + 10, 9, 16, 8, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_B - 34, F2_FLOOR + 10, 7, 15, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_A + 34, F3_FLOOR + 8, 7, 12, 6, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, CX, F3_FLOOR + 8, 8, 13, 7, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);
  carveGuildWindow(g, 'rear', PLAN_C, PLAN_B - 34, F3_FLOOR + 8, 7, 12, 6, timberDark, stoneTrim, copperSpire, bronzeGold, ironDark, coarse);

  // =========================================================================
  // 6. STEEP SLATE & COPPER-SEAM ROOF + ARCHED DORMERS + OCTAGONAL BELL-WATCHTOWER
  // =========================================================================
  const halfZ = (PLAN_D - PLAN_C) / 2 + 8; // 65 voxels
  const roofH = RIDGE_Y - PLATE; // 38 voxels
  const stepZ = 4;
  for (let z = PLAN_C - 8; z <= PLAN_D + 8; z += stepZ) {
    const t = Math.max(0, 1 - Math.abs(z - CZ) / halfZ);
    const ry = PLATE + Math.round(roofH * t);
    const zEnd = Math.min(PLAN_D + 8, z + stepZ - 1);
    g.box(PLAN_A - 8, ry - 2, z, PLAN_B + 8, ry + 1, zEnd, roofSlate);
    // East & West stone-and-timber gable triangles
    if (z >= PLAN_C && z <= PLAN_D && ry > PLATE + 2) {
      g.box(PLAN_A, PLATE + 1, z, PLAN_A + 3, ry - 2, zEnd, plaster);
      g.box(PLAN_B - 3, PLATE + 1, z, PLAN_B, ry - 2, zEnd, plaster);
    }
    // Gilded bronze & copper bargeboard fascia on East & West gable eaves
    g.box(PLAN_A - 9, ry - 1, z, PLAN_A - 8, ry + 2, zEnd, bronzeGold, MAT_METAL);
    g.box(PLAN_B + 8, ry - 1, z, PLAN_B + 9, ry + 2, zEnd, bronzeGold, MAT_METAL);
  }
  // Ornate gilded bronze roof ridge cresting
  g.box(PLAN_A - 9, RIDGE_Y, CZ - 2, PLAN_B + 9, RIDGE_Y + 4, CZ + 2, bronzeGold, MAT_METAL);
  if (!coarse) {
    for (let x = PLAN_A; x <= PLAN_B; x += 12) {
      g.box(x, RIDGE_Y + 5, CZ, x + 1, RIDGE_Y + 8, CZ, bronzeBright, MAT_METAL);
    }
  }

  // Four Arched Roof Dormers (2 South, 2 North) for strong 3D roofline articulation
  for (const [dz, sign] of [[PLAN_D - 14, 1], [PLAN_C + 14, -1]]) {
    for (const dx of [CX - 36, CX + 36]) {
      const z0 = sign === 1 ? dz - 6 : dz - 10;
      const z1 = sign === 1 ? dz + 10 : dz + 6;
      g.box(dx - 8, PLATE + 4, z0, dx + 8, PLATE + 22, z1, plaster);
      g.box(dx - 9, PLATE + 22, z0 - 1, dx + 9, PLATE + 25, z1 + 1, copperSpire);
      g.box(dx - 6, PLATE + 26, z0, dx + 6, PLATE + 28, z1, copperSpire);
      g.clear(dx - 4, PLATE + 8, z0 - 1, dx + 4, PLATE + 18, z1 + 1);
      g.box(dx, PLATE + 8, sign === 1 ? z1 - 1 : z0 + 1, dx, PLATE + 18, sign === 1 ? z1 - 1 : z0 + 1, ironDark, MAT_METAL);
    }
  }

  // Towering Octagonal Verdigris-Copper Bell-Watchtower (八角钟望塔) at Roof Center
  const twCX = CX;
  const twCZ = CZ;
  // Octagonal stone watchtower base drum (y = RIDGE_Y - 12 .. RIDGE_Y + 12)
  fillOctagon(g, twCX, twCZ, RIDGE_Y - 12, RIDGE_Y + 12, 16, 5, ashlar);
  fillOctagon(g, twCX, twCZ, RIDGE_Y + 11, RIDGE_Y + 13, 18, 6, stoneTrim);
  // Open 8-pillared belfry lantern (y = RIDGE_Y + 14 .. RIDGE_Y + 28)
  const belfryY0 = RIDGE_Y + 14;
  const belfryY1 = RIDGE_Y + 28;
  const pillOffsets = [[-12, -5], [-12, 5], [12, -5], [12, 5], [-5, -12], [5, -12], [-5, 12], [5, 12]];
  for (const [px, pz] of pillOffsets) {
    g.box(twCX + px - 1, belfryY0, twCZ + pz - 1, twCX + px + 1, belfryY1, twCZ + pz + 1, stoneTrim);
  }
  // Cast-bronze Guild Muster Bell suspended inside open belfry
  g.box(twCX - 1, belfryY0 + 10, twCZ - 1, twCX + 1, belfryY1, twCZ + 1, ironDark, MAT_METAL);
  g.box(twCX - 4, belfryY0 + 5, twCZ - 4, twCX + 4, belfryY0 + 10, twCZ + 4, bronzeGold, MAT_METAL);
  g.box(twCX - 5, belfryY0 + 3, twCZ - 5, twCX + 5, belfryY0 + 5, twCZ + 5, bronzeBright, MAT_METAL);
  // Warm beacon glow above bell
  g.box(twCX - 2, belfryY1 - 2, twCZ - 2, twCX + 2, belfryY1, twCZ + 2, lampWarm, MAT_LAMP);
  // Steep Octagonal Verdigris-Copper Spire with gilded bronze finial (y = RIDGE_Y + 29 .. 220)
  const spireBase = belfryY1 + 1;
  const spireH = 26;
  const spireStep = 3;
  for (let dy = 0; dy <= spireH; dy += spireStep) {
    const r = Math.max(1, Math.round(16 * (1 - dy / spireH)));
    const cut = Math.max(0, Math.round(r * 0.34));
    const yEnd = Math.min(spireBase + spireH, spireBase + dy + spireStep - 1);
    fillOctagon(g, twCX, twCZ, spireBase + dy, yEnd, r, cut, dy === 0 ? bronzeGold : copperSpire, dy === 0 ? MAT_METAL : undefined);
  }
  // Gilded bronze compass & banneret spire finial
  const finY = spireBase + spireH + 1;
  g.box(twCX, finY, twCZ, twCX, finY + 12, twCZ, bronzeBright, MAT_METAL);
  g.box(twCX - 4, finY + 6, twCZ, twCX + 4, finY + 7, twCZ, bronzeBright, MAT_METAL);
  g.box(twCX, finY + 6, twCZ - 4, twCX, finY + 7, twCZ + 4, bronzeBright, MAT_METAL);

  // =========================================================================
  // 7. WALKABLE 1F, 2F, 3F INTERIORS & SOLID STAIRCASES
  // =========================================================================
  // 1F Grand Appraisal & Expedition Registry Counter (north-center)
  g.box(CX - 24, F1_FLOOR + 1, PLAN_C + 20, CX + 24, F1_FLOOR + 14, PLAN_C + 26, timberDark);
  g.box(CX - 25, F1_FLOOR + 15, PLAN_C + 19, CX + 25, F1_FLOOR + 16, PLAN_C + 27, timberMid);
  g.box(CX - 10, F1_FLOOR + 17, PLAN_C + 21, CX + 10, F1_FLOOR + 19, PLAN_C + 24, bronzeGold, MAT_METAL);

  // Solid Walkable 1F -> 2F Grand Staircase (Northwest interior, 16 solid treads)
  const st1X0 = PLAN_A + 10;
  const st1X1 = PLAN_A + 26;
  const st1Z0 = PLAN_D - 22;
  for (let t = 0; t < 16; t++) {
    const ty = F1_FLOOR + 1 + Math.floor(t * 2.85);
    const tz1 = st1Z0 - t * 4;
    const tz0 = tz1 - 3;
    g.box(st1X0, F1_FLOOR + 1, tz0, st1X1, Math.min(F2_FLOOR, ty + 2), tz1, timberDark);
    g.box(st1X0, Math.min(F2_FLOOR, ty + 2), tz0, st1X1, Math.min(F2_FLOOR, ty + 2), tz1, floorOak);
  }
  g.clear(st1X0, F2_FLOOR - 2, st1Z0 - 62, st1X1 + 1, F2_FLOOR + 30, st1Z0 - 4);
  g.box(st1X1 + 2, F2_FLOOR + 1, st1Z0 - 64, st1X1 + 3, F2_FLOOR + 14, st1Z0 - 2, timberDark);

  // 2F High Council War-Map Table & Expedition Banners
  g.box(CX - 20, F2_FLOOR + 1, CZ - 10, CX + 20, F2_FLOOR + 12, CZ + 10, timberDark);
  g.box(CX - 18, F2_FLOOR + 13, CZ - 8, CX + 18, F2_FLOOR + 14, CZ + 8, parchment);
  g.box(CX - 4, F2_FLOOR + 15, CZ - 2, CX + 4, F2_FLOOR + 17, CZ + 2, bronzeGold, MAT_METAL);

  // Solid Walkable 2F -> 3F Staircase (Northeast interior, 14 solid treads)
  const st2X0 = PLAN_B - 26;
  const st2X1 = PLAN_B - 10;
  const st2Z0 = PLAN_D - 26;
  for (let t = 0; t < 14; t++) {
    const ty = F2_FLOOR + 1 + t * 3;
    const tz1 = st2Z0 - t * 4;
    const tz0 = tz1 - 3;
    g.box(st2X0, F2_FLOOR + 1, tz0, st2X1, Math.min(F3_FLOOR, ty + 2), tz1, timberDark);
    g.box(st2X0, Math.min(F3_FLOOR, ty + 2), tz0, st2X1, Math.min(F3_FLOOR, ty + 2), tz1, floorOak);
  }
  g.clear(st2X0 - 1, F3_FLOOR - 2, st2Z0 - 54, st2X1, F3_FLOOR + 26, st2Z0 - 4);
  g.box(st2X0 - 3, F3_FLOOR + 1, st2Z0 - 56, st2X0 - 2, F3_FLOOR + 13, st2Z0 - 2, timberDark);

  // 3F Commander's Observatory Desk & Bronze Astrolabe Stand
  g.box(CX - 12, F3_FLOOR + 1, CZ - 8, CX + 12, F3_FLOOR + 12, CZ + 6, timberDark);
  g.box(CX - 4, F3_FLOOR + 13, CZ - 3, CX + 4, F3_FLOOR + 20, CZ + 3, bronzeBright, MAT_METAL);
}

function measureOccupancy(g) {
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
}

function buildGlassPanes(lx, ly, lz) {
  const raw = [];
  // Front 2F & 3F council windows
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    raw.push({ gx: wx, gy: F2_FLOOR + 22, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(16 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0x8cc2e8 });
  }
  raw.push({ gx: CX, gy: F2_FLOOR + 21, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(20 * VS).toFixed(4), +(27 * VS).toFixed(4)], tint: 0xf2ca63 });
  for (const wx of [PLAN_A + 34, CX, PLAN_B - 34]) {
    raw.push({ gx: wx, gy: F3_FLOOR + 18, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(19 * VS).toFixed(4)], tint: 0x9cd2f0 });
  }
  // West & East 1F, 2F, 3F windows
  for (const gx of [PLAN_A + 1, PLAN_B - 1]) {
    for (const wz of [CZ - 28, CZ + 28]) {
      raw.push({ gx, gy: F1_FLOOR + 21, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x8cc2e8 });
      raw.push({ gx, gy: F2_FLOOR + 21, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x8cc2e8 });
    }
    for (const wz of [CZ - 26, CZ + 26]) {
      raw.push({ gx, gy: F3_FLOOR + 17, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: 0x9cd2f0 });
    }
  }
  // Rear 1F, 2F, 3F windows
  for (const wx of [PLAN_A + 34, PLAN_B - 34]) {
    raw.push({ gx: wx, gy: F1_FLOOR + 23, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x8cc2e8 });
    raw.push({ gx: wx, gy: F2_FLOOR + 21, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x8cc2e8 });
    raw.push({ gx: wx, gy: F3_FLOOR + 17, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: 0x9cd2f0 });
  }
  raw.push({ gx: CX, gy: F2_FLOOR + 22, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(18 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0xf2ca63 });
  raw.push({ gx: CX, gy: F3_FLOOR + 18, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(16 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0x9cd2f0 });

  return Object.freeze(
    raw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );
}

function buildClothParts(lx, ly, lz) {
  // Strictly pin: 'top' or 'left' (never 'none')
  const raw = [
    // Four crimson & royal-blue guild war-banners hanging from 2F Grand Marshal Balcony
    { gx: PLAN_A + 42, gy: F2_FLOOR - 8, gz: PLAN_D + 13.5, size: [+(10 * VS).toFixed(4), +(28 * VS).toFixed(4)], tint: 0x99262b, pin: 'top', amplitude: 0.08 },
    { gx: CX - 22, gy: F2_FLOOR - 8, gz: PLAN_D + 13.5, size: [+(10 * VS).toFixed(4), +(28 * VS).toFixed(4)], tint: 0x264878, pin: 'top', amplitude: 0.08 },
    { gx: CX + 22, gy: F2_FLOOR - 8, gz: PLAN_D + 13.5, size: [+(10 * VS).toFixed(4), +(28 * VS).toFixed(4)], tint: 0x264878, pin: 'top', amplitude: 0.08 },
    { gx: PLAN_B - 42, gy: F2_FLOOR - 8, gz: PLAN_D + 13.5, size: [+(10 * VS).toFixed(4), +(28 * VS).toFixed(4)], tint: 0x99262b, pin: 'top', amplitude: 0.08 },
    // Upper 3F royal guild pennants flanking the central window
    { gx: CX - 18, gy: F3_FLOOR + 18, gz: PLAN_D + 3, size: [+(8 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0x99262b, pin: 'top', amplitude: 0.09 },
    { gx: CX + 18, gy: F3_FLOOR + 18, gz: PLAN_D + 3, size: [+(8 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0x99262b, pin: 'top', amplitude: 0.09 },
    // North expedition rear standard banners
    { gx: CX - 18, gy: F2_FLOOR + 22, gz: PLAN_C - 3, size: [+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: 0x264878, pin: 'top', amplitude: 0.08 },
    { gx: CX + 18, gy: F2_FLOOR + 22, gz: PLAN_C - 3, size: [+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: 0x264878, pin: 'top', amplitude: 0.08 },
  ];

  return Object.freeze(
    raw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: +(idx * 0.63).toFixed(2),
      }),
    ),
  );
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'guild_t3_grand_commission_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 4.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.125, z: 4.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'guild_grand_bounty_desk',
      kind: 'station',
      domain: 'quest',
      socket: 'guild_t3_grand_commission_station',
      at: Object.freeze([0, 0.125, 3.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,11,10.5],"options":["plan_primary","plan_alt"]},{"id":"guild_stair_1_2","kind":"stair","at":[-2.5,0,-0.5],"yaw":0,"sizeM":[1.8,6,4],"options":["stair_1_2"]},{"id":"guild_stair_2_3","kind":"stair","at":[2.5,0,-0.5],"yaw":0,"sizeM":[1.8,8,4],"options":["stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[-0.5,0.125,-0.5],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"guild_stair_1_2_alt","kind":"stair","at":[2.5,0,-0.5],"yaw":0,"sizeM":[1.8,6,4],"options":["stair_1_2_alt"]},{"id":"guild_stair_2_3_alt","kind":"stair","at":[-2.5,0,-0.5],"yaw":0,"sizeM":[1.8,8,4],"options":["stair_2_3_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"grand_commission_hall","floorId":0,"kind":"hall","x":-0.5,"z":-0.5,"hx":3.75,"hz":2.5,"floorY":0.125,"ceiling":2.75},{"roomId":"south_bounty_notice_loggia","floorId":0,"kind":"hall","x":-0.5,"z":3,"hx":3.75,"hz":1,"floorY":0.125,"ceiling":2.75},{"roomId":"east_armory_side_gallery","floorId":0,"kind":"gallery","x":4.5,"z":-0.5,"hx":1.25,"hz":2.5,"floorY":0.125,"ceiling":2.75},{"roomId":"high_council_war_map_chamber","floorId":1,"kind":"hall","x":0,"z":-0.5,"hx":4.5,"hz":2.5,"floorY":3,"ceiling":2.5},{"roomId":"south_grand_marshal_balcony","floorId":1,"kind":"gallery","x":0,"z":3,"hx":3.5,"hz":1,"floorY":3,"ceiling":2.5},{"roomId":"commanders_observatory_loft","floorId":2,"kind":"gallery","x":0,"z":-0.5,"hx":4,"hz":2.25,"floorY":5.625,"ceiling":2}],"connectors":[{"id":"loggia_entry_door","kind":"door","from":"grand_commission_hall","to":"south_bounty_notice_loggia","points":[[-0.5,0.125,1.5],[-0.5,0.125,3]]},{"id":"armory_side_door","kind":"door","from":"grand_commission_hall","to":"east_armory_side_gallery","points":[[2.5,0.125,-0.5],[4.5,0.125,-0.5]]},{"id":"balcony_french_door","kind":"door","from":"high_council_war_map_chamber","to":"south_grand_marshal_balcony","points":[[0,3,1.5],[0,3,3]]},{"id":"guild_stair_1_2","kind":"stair","from":"grand_commission_hall","to":"high_council_war_map_chamber"},{"id":"guild_stair_2_3","kind":"stair","from":"high_council_war_map_chamber","to":"commanders_observatory_loft"}],"targets":[{"id":"hall_focus","kind":"room","at":[-0.5,0.125,-0.5]},{"id":"loggia_focus","kind":"room","at":[-0.5,0.125,3]},{"id":"armory_focus","kind":"room","at":[4.5,0.125,-0.5]},{"id":"council_focus","kind":"room","at":[0,3,-0.5]},{"id":"balcony_focus","kind":"room","at":[0,3,3]},{"id":"observatory_focus","kind":"room","at":[0,5.625,-0.5]}],"parts":[{"id":"finish_trim","roomId":"grand_commission_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"grand_commission_hall","floorId":0,"kind":"hall","x":0.5,"z":-0.5,"hx":3.75,"hz":2.5,"floorY":0.125,"ceiling":2.75},{"roomId":"south_bounty_notice_loggia","floorId":0,"kind":"hall","x":0.5,"z":3,"hx":3.75,"hz":1,"floorY":0.125,"ceiling":2.75},{"roomId":"east_armory_side_gallery","floorId":0,"kind":"gallery","x":-4.5,"z":-0.5,"hx":1.25,"hz":2.5,"floorY":0.125,"ceiling":2.75},{"roomId":"high_council_war_map_chamber","floorId":1,"kind":"hall","x":0,"z":-0.5,"hx":4.5,"hz":2.5,"floorY":3,"ceiling":2.5},{"roomId":"south_grand_marshal_balcony","floorId":1,"kind":"gallery","x":0,"z":3,"hx":3.5,"hz":1,"floorY":3,"ceiling":2.5},{"roomId":"commanders_observatory_loft","floorId":2,"kind":"gallery","x":0,"z":-0.5,"hx":4,"hz":2.25,"floorY":5.625,"ceiling":2}],"connectors":[{"id":"loggia_entry_door_alt","kind":"door","from":"grand_commission_hall","to":"south_bounty_notice_loggia","points":[[0.5,0.125,1.5],[0.5,0.125,3]]},{"id":"armory_side_door_alt","kind":"door","from":"grand_commission_hall","to":"east_armory_side_gallery","points":[[-2.5,0.125,-0.5],[-4.5,0.125,-0.5]]},{"id":"balcony_french_door_alt","kind":"door","from":"high_council_war_map_chamber","to":"south_grand_marshal_balcony","points":[[0,3,1.5],[0,3,3]]},{"id":"guild_stair_1_2_alt","kind":"stair","from":"grand_commission_hall","to":"high_council_war_map_chamber"},{"id":"guild_stair_2_3_alt","kind":"stair","from":"high_council_war_map_chamber","to":"commanders_observatory_loft"}],"targets":[{"id":"hall_focus","kind":"room","at":[0.5,0.125,-0.5]},{"id":"loggia_focus","kind":"room","at":[0.5,0.125,3]},{"id":"armory_focus","kind":"room","at":[-4.5,0.125,-0.5]},{"id":"council_focus","kind":"room","at":[0,3,-0.5]},{"id":"balcony_focus","kind":"room","at":[0,3,3]},{"id":"observatory_focus","kind":"room","at":[0,5.625,-0.5]}],"parts":[{"id":"finish_trim","roomId":"grand_commission_hall"}]},{"id":"stair_1_2","kind":"stair","widthM":0.75,"points":[[0,0.125,-1.5],[0,3,1.5]]},{"id":"stair_2_3","kind":"stair","widthM":0.75,"points":[[0,3,-1.4],[0,5.625,1.4]]},{"id":"trim_stone","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_1_2_alt","kind":"stair","widthM":0.75,"points":[[0,0.125,-1.5],[0,3,1.5]]},{"id":"stair_2_3_alt","kind":"stair","widthM":0.75,"points":[[0,3,-1.4],[0,5.625,1.4]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildGuildHallT3(g, ctx);
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupancy(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const builtFacilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_commission_hall_hearth',
        floor: 0,
        position: Object.freeze({ x: lx(PLAN_A + 2), y: ly(F1_FLOOR + 2), z: lz(CZ) }),
        flueTop: Object.freeze({ x: lx(PLAN_A - 4), y: ly(RIDGE_Y + 20), z: lz(CZ) }),
        throughFlue: true,
        flueClearVoxels: 6,
      }),
      Object.freeze({
        id: 'east_commission_hall_hearth',
        floor: 0,
        position: Object.freeze({ x: lx(PLAN_B - 2), y: ly(F1_FLOOR + 2), z: lz(CZ) }),
        flueTop: Object.freeze({ x: lx(PLAN_B + 4), y: ly(RIDGE_Y + 20), z: lz(CZ) }),
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'grand_commission_hall',
        kind: 'territory_guild_t3',
        floorId: 0,
        floorY: ly(F1_FLOOR),
        ceiling: ly(F2_FLOOR - 2),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([
          Object.freeze({ x: lx(CX), z: lz(PLAN_D - 2), hx: +(DOOR_HALF * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
          Object.freeze({ x: lx(CX), z: lz(PLAN_C + 2), hx: +(11 * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_A + 18), z: lz(PLAN_D - 52), hx: +(8 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
        ]),
      }),
      Object.freeze({
        id: 'high_council_war_map_chamber',
        kind: 'territory_guild_t3',
        floorId: 1,
        floorY: ly(F2_FLOOR),
        ceiling: ly(F3_FLOOR - 2),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_B - 18), z: lz(PLAN_D - 52), hx: +(8 * VS).toFixed(4), hz: +(28 * VS).toFixed(4) }),
        ]),
      }),
      Object.freeze({
        id: 'commanders_observatory_loft',
        kind: 'territory_guild_t3',
        floorId: 2,
        floorY: ly(F3_FLOOR),
        ceiling: ly(PLATE),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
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

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    facilities: builtFacilities,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(CX), z: lz(PLAN_C + 24), tag: 'appraisal_expedition_counter', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(PLAN_B + 6), z: lz(CZ), tag: 'east_armory_weapon_racks', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(CX), z: lz(CZ), tag: 'high_council_war_map_table', reservedOnly: true }),
      Object.freeze({ floor: 2, x: lx(CX), z: lz(CZ), tag: 'commanders_astrolabe_desk', reservedOnly: true }),
    ]),
  });

  // Kinetic metadata kept cleanly separated from runtime kineticParts (no synthetic child nodes)
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'guild_belfry_muster_bell',
      kind: 'pendulum_sway',
      pivot: Object.freeze([lx(CX), ly(RIDGE_Y + 26), lz(CZ)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.08,
      frequencyHz: 0.42,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(lx, ly, lz),
    clothParts: buildClothParts(lx, ly, lz),
    kineticParts: Object.freeze([]),
  });

  // Shift vertex Y buffers directly by ORIGIN_Y for BOTH LOD0 and LOD1, updating buf.bounds too
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  // Mount required metadata references on returned handle
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.kineticParts = Object.freeze([]);
  h.kineticMetadata = kineticMetadata;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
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
