/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_defense_watchtower_t1.js
 * LA18 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c7_town_defense_watchtower_t1` (Braced Timber Sentry Watchtower / 木架瞭望塔)
 *
 * Signature Tier-1 Pioneer Frontier Timber Watchtower Architecture:
 *  1. Grounded Rough-Stone Stepped Plinth & Corner Pier Shoes: 16-cell (-1.00m) solid rubble-stone
 *     foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), stepped corner masonry anchor blocks, and front stone entry steps.
 *  2. Ground-Floor Guard Tool Shed & Continuous Solid Climbing Ladder: enclosed wattle-daub and
 *     oak-framed duty room tucked between the four main corner posts, featuring a passable front
 *     timber doorway, recessed shuttered arrow-slit windows, interior weapons rack, and a solid
 *     6-connected oak stair-ladder ascending cleanly through floor hatches to the 2F lookout deck.
 *  3. Four-Post Cross-Braced Heavy Timber Frame: massive iron-strapped oak corner columns rising
 *     continuously from the stone pier shoes to the roof eave plate, stiffened on all four facades
 *     by thick 6-connected diagonal X-braces and angled knee struts supporting the cantilevered deck.
 *  4. Cantilevered 2F Arrow-Slit Lookout Platform & Pyramidal Wood-Shingle Roof: 0.50m four-way
 *     overhanging timber hoarding with arrow-slit embrasures and slanted timber shield boards,
 *     suspended bronze warning bell (`kineticParts`), glazed iron-framed sentry lanterns (`glassPanes`),
 *     frontier sentry banners and wind-cloths (`clothParts`), and a steep four-sided pyramidal
 *     shingle roof crowned by a forged-iron spear finial.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_watchtower_t1';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid rough-stone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 144;
const DIM_Y = 164;
const DIM_Z = 144;

const PLAN_A = 32;
const PLAN_B = 112;
const PLAN_C = 32;
const PLAN_D = 112;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 72
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 72

const FLOOR1_Y = 20; // +0.25m guard tool shed floor
const SHED_TOP_Y = 54; // +2.375m guard shed roof / mid-tower tie deck
const DECK_Y = 82; // +4.125m 2F cantilevered lookout deck
const PARAPET_Y = 102; // +5.375m arrow-slit wooden hoarding top
const PLATE_Y = 118; // +6.375m roof eave plate
const PEAK_Y = 148; // +8.25m four-sided pyramidal shingle roof apex

// Tier-1 Pioneer Era palette (aligned with townVoxelEngine.js Tier 1)
const PAL = Object.freeze({
  plinthA: 0x5c5044,
  plinthB: 0x4a4036,
  plinthTrim: 0x736556,
  cobbleA: 0x6e604f,
  cobbleB: 0x5c4f40,
  wallPrimary: 0xc8b496,
  wallSecondary: 0xab9474,
  wallQuoin: 0x6b4c32,
  timberDark: 0x543a24,
  timberLight: 0x7d5939,
  crateWood: 0x8f6943,
  roofMain: 0xb8924a,
  roofAlt: 0x9e7b3b,
  roofWeather: 0xc9a55b,
  roofRidge: 0x5e4322,
  shutterHex: 0x66492f,
  awningA: 0x9c5a34,
  awningB: 0xd9c29c,
  metalIron: 0x454a52,
  metalBronze: 0x9e7b42,
  windowGlow: 0xffbf66,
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
  ownerNum: 723,
  name: '木架瞭望塔',
  nameEn: 'Braced Timber Sentry Watchtower',
  buildingRole: 'territory_watchtower_t1',
  upgradeLineId: 'watch_tower',
  tier: 1,
  stories: 2,
  doorClearWidthM: 1.75,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  peak: PEAK_Y,
  voxelSize: VS,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.875, 2.25]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 6),
    maxX: toGridLocalX(PLAN_B - 6),
    minZ: toGridLocalZ(PLAN_C + 6),
    maxZ: toGridLocalZ(PLAN_D - 6),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'guard_tool_shed_1f',
      name: '底层守卫工具棚',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(SHED_TOP_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 8),
        maxX: toGridLocalX(PLAN_B - 8),
        minZ: toGridLocalZ(PLAN_C + 8),
        maxZ: toGridLocalZ(PLAN_D - 8),
      }),
      passable: true,
      features: Object.freeze([
        'timber_weapon_and_quiver_rack',
        'duty_lantern_bench',
        'solid_climbing_timber_ladder',
      ]),
    }),
    Object.freeze({
      id: 'cantilevered_lookout_platform_2f',
      name: '顶层悬挑瞭望台',
      floor: 2,
      floorY: toGridLocalY(DECK_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A - 6),
        maxX: toGridLocalX(PLAN_B + 6),
        minZ: toGridLocalZ(PLAN_C - 6),
        maxZ: toGridLocalZ(PLAN_D + 6),
      }),
      passable: true,
      features: Object.freeze([
        'four_sided_arrow_slit_hoarding',
        'suspended_bronze_alarm_bell',
        'corner_glazed_sentry_lanterns',
        'ladder_access_hatch',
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

const stoneTone = paint('ashlar', PAL.plinthA);
const shingleTone = paint('thatch', PAL.roofMain);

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

// 6-connected thick timber strut between two 3D points (zero diagonal gaps)
function drawTimberStrut(g, x0, y0, z0, x1, y1, z1, r, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    box(g, cx - r, cx + r, cy - r, cy + r, cz - r, cz + r, col);
  }
}

function buildSteppedStoneBase(g) {
  // Deep grounded rough-stone foundation skirt (y = 0 .. GRADE)
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 8; z <= PLAN_D + 12; z += 1) {
      for (let x = PLAN_A - 8; x <= PLAN_B + 8; x += 1) {
        const isFrontPad = z > PLAN_D + 6 && (x < PLAN_MID - 22 || x > PLAN_MID + 22);
        if (isFrontPad) continue;
        const col = y === GRADE && (x < PLAN_A - 3 || x > PLAN_B + 3 || z < PLAN_C - 3 || z > PLAN_D + 3)
          ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : stoneTone(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // Stepped battered rough-stone plinth (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    const inset = y >= FLOOR1_Y - 1 ? 1 : 0;
    for (let z = PLAN_C - 4 + inset; z <= PLAN_D + 4 - inset; z += 1) {
      for (let x = PLAN_A - 4 + inset; x <= PLAN_B + 4 - inset; x += 1) {
        g.set(x, y, z, y === FLOOR1_Y ? PAL.plinthTrim : stoneTone(x, y, z));
      }
    }
  }

  // Four heavy stepped rough-stone corner pier shoes anchoring the 4 main oak posts
  const corners = [
    [PLAN_A + 4, PLAN_C + 4],
    [PLAN_B - 4, PLAN_C + 4],
    [PLAN_A + 4, PLAN_D - 4],
    [PLAN_B - 4, PLAN_D - 4],
  ];
  for (const [cx, cz] of corners) {
    for (let y = FLOOR1_Y; y <= FLOOR1_Y + 12; y += 1) {
      const half = y < FLOOR1_Y + 6 ? 8 : y < FLOOR1_Y + 10 ? 7 : 6;
      const isCap = y === FLOOR1_Y + 6 || y === FLOOR1_Y + 12;
      for (let z = cz - half; z <= cz + half; z += 1) {
        for (let x = cx - half; x <= cx + half; x += 1) {
          g.set(x, y, z, isCap ? PAL.plinthTrim : stoneTone(x, y, z));
        }
      }
    }
  }

  // Front (+Z) stone entry steps into 1F guard tool shed
  box(g, PLAN_MID - 16, PLAN_MID + 16, GRADE + 1, GRADE + 2, PLAN_D + 5, PLAN_D + 11, PAL.plinthA);
  box(g, PLAN_MID - 14, PLAN_MID + 14, GRADE + 3, FLOOR1_Y, PLAN_D + 2, PLAN_D + 7, PAL.plinthTrim);

  // Side stepped stone buttresses along lower plinth flanks
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  steppedPier(rearStamp, { center: PLAN_MID, base: GRADE, spring: FLOOR1_Y + 26, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(leftStamp, { center: PLAN_ZMID, base: GRADE, spring: FLOOR1_Y + 26, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(rightStamp, { center: PLAN_ZMID, base: GRADE, spring: FLOOR1_Y + 26, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID - 20, base: GRADE, spring: FLOOR1_Y + 28, half: 3, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 20, base: GRADE, spring: FLOOR1_Y + 28, half: 3, stone: PAL.plinthA, trim: PAL.plinthTrim });
}

function buildTimberFrameAndGuardShed(g, glassRaw) {
  // 1. Four continuous massive iron-banded oak corner posts rising from FLOOR1_Y to PLATE_Y
  const postCoords = [
    [PLAN_A + 4, PLAN_C + 4],
    [PLAN_B - 4, PLAN_C + 4],
    [PLAN_A + 4, PLAN_D - 4],
    [PLAN_B - 4, PLAN_D - 4],
  ];
  for (const [px, pz] of postCoords) {
    box(g, px - 3, px + 3, FLOOR1_Y + 1, PLATE_Y, pz - 3, pz + 3, PAL.timberDark);
    // Iron reinforcement straps around corner posts
    for (const iy of [FLOOR1_Y + 14, SHED_TOP_Y - 1, DECK_Y - 2, PARAPET_Y + 2]) {
      box(g, px - 4, px + 4, iy, iy + 1, pz - 4, pz + 4, PAL.metalIron, MAT_METAL);
    }
  }

  // 2. Ground-floor Guard Tool Shed (x = PLAN_A + 6 .. PLAN_B - 6, z = PLAN_C + 6 .. PLAN_D - 6, y = FLOOR1_Y + 1 .. SHED_TOP_Y)
  const sA = PLAN_A + 6;
  const sB = PLAN_B - 6;
  const sC = PLAN_C + 6;
  const sD = PLAN_D - 6;
  for (let y = FLOOR1_Y + 1; y <= SHED_TOP_Y; y += 1) {
    const isRail = y <= FLOOR1_Y + 3 || y === FLOOR1_Y + 18 || y >= SHED_TOP_Y - 2;
    for (let x = sA; x <= sB; x += 1) {
      const isStud = Math.abs((x - sA) % 16) <= 1;
      const col = isRail || isStud ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 3; t += 1) {
        g.set(x, y, sC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, sD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = sC; z <= sD; z += 1) {
      const isStud = Math.abs((z - sC) % 16) <= 1;
      const col = isRail || isStud ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 3; t += 1) {
        g.set(sA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(sB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }
  // Shed ceiling & mid-tower heavy tie-beam ring
  box(g, PLAN_A + 2, PLAN_B - 2, SHED_TOP_Y - 2, SHED_TOP_Y, PLAN_C + 2, PLAN_D - 2, PAL.timberDark);
  clearBox(g, sA + 3, sB - 3, FLOOR1_Y + 1, SHED_TOP_Y - 3, sC + 3, sD - 3);

  // Front (+Z) guard shed doorway (clear width 28 voxels = 1.75m, height 28 voxels = 1.75m)
  clearBox(g, PLAN_MID - 14, PLAN_MID + 14, FLOOR1_Y + 1, FLOOR1_Y + 28, sD - 4, PLAN_D + 2);
  box(g, PLAN_MID - 16, PLAN_MID - 14, FLOOR1_Y + 1, FLOOR1_Y + 30, sD - 1, sD + 2, PAL.timberDark);
  box(g, PLAN_MID + 14, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 30, sD - 1, sD + 2, PAL.timberDark);
  box(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 29, FLOOR1_Y + 31, sD - 1, sD + 3, PAL.timberLight);
  // Open sturdy oak shed door swung outward to West side
  box(g, PLAN_MID - 15, PLAN_MID - 13, FLOOR1_Y + 2, FLOOR1_Y + 27, sD + 1, sD + 10, PAL.crateWood);
  box(g, PLAN_MID - 16, PLAN_MID - 12, FLOOR1_Y + 8, FLOOR1_Y + 9, sD + 1, sD + 9, PAL.metalIron, MAT_METAL);
  box(g, PLAN_MID - 16, PLAN_MID - 12, FLOOR1_Y + 20, FLOOR1_Y + 21, sD + 1, sD + 9, PAL.metalIron, MAT_METAL);

  // Recessed shuttered arrow-slit windows on Rear, West, East walls of 1F guard shed
  const shedWinY0 = FLOOR1_Y + 12;
  const shedWinH = 14;
  // Rear (-Z)
  for (const wx of [PLAN_MID - 16, PLAN_MID + 16]) {
    clearBox(g, wx - 4, wx + 4, shedWinY0, shedWinY0 + shedWinH, sC - 2, sC + 4);
    box(g, wx - 6, wx + 6, shedWinY0 - 2, shedWinY0 - 1, sC - 2, sC + 1, PAL.timberLight);
    box(g, wx - 6, wx + 6, shedWinY0 + shedWinH + 1, shedWinY0 + shedWinH + 2, sC - 2, sC + 1, PAL.timberLight);
    box(g, wx, wx, shedWinY0, shedWinY0 + shedWinH, sC, sC + 1, PAL.timberDark);
    glassRaw.push({ gx: wx, gy: shedWinY0 + shedWinH * 0.5, gz: sC + 1, rot: [0, Math.PI, 0], size: [0.5, 0.875], tint: 0xffd580 });
  }
  // West (-X) & East (+X)
  for (const wz of [PLAN_ZMID - 16, PLAN_ZMID + 16]) {
    clearBox(g, sA - 2, sA + 4, shedWinY0, shedWinY0 + shedWinH, wz - 4, wz + 4);
    box(g, sA - 2, sA + 1, shedWinY0 - 2, shedWinY0 - 1, wz - 6, wz + 6, PAL.timberLight);
    box(g, sA - 2, sA + 1, shedWinY0 + shedWinH + 1, shedWinY0 + shedWinH + 2, wz - 6, wz + 6, PAL.timberLight);
    box(g, sA, sA + 1, shedWinY0, shedWinY0 + shedWinH, wz, wz, PAL.timberDark);
    glassRaw.push({ gx: sA + 1, gy: shedWinY0 + shedWinH * 0.5, gz: wz, rot: [0, -Math.PI * 0.5, 0], size: [0.5, 0.875], tint: 0xffd580 });

    clearBox(g, sB - 4, sB + 2, shedWinY0, shedWinY0 + shedWinH, wz - 4, wz + 4);
    box(g, sB - 1, sB + 2, shedWinY0 - 2, shedWinY0 - 1, wz - 6, wz + 6, PAL.timberLight);
    box(g, sB - 1, sB + 2, shedWinY0 + shedWinH + 1, shedWinY0 + shedWinH + 2, wz - 6, wz + 6, PAL.timberLight);
    box(g, sB - 1, sB, shedWinY0, shedWinY0 + shedWinH, wz, wz, PAL.timberDark);
    glassRaw.push({ gx: sB - 1, gy: shedWinY0 + shedWinH * 0.5, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [0.5, 0.875], tint: 0xffd580 });
  }

  // 3. Mid-Tower Cross-Braced Heavy Timber Stilt Frame (y = SHED_TOP_Y .. DECK_Y)
  // Thick 6-connected diagonal X-braces on ALL 4 facades between the corner posts
  const yLo = SHED_TOP_Y + 1;
  const yHi = DECK_Y - 4;
  // Front (+Z) & Rear (-Z) X-braces
  for (const bz of [PLAN_C + 4, PLAN_D - 4]) {
    drawTimberStrut(g, PLAN_A + 6, yLo, bz, PLAN_B - 6, yHi, bz, 1, PAL.timberLight);
    drawTimberStrut(g, PLAN_B - 6, yLo, bz, PLAN_A + 6, yHi, bz, 1, PAL.timberLight);
    // Central iron bolt plate at X-brace intersection
    box(g, PLAN_MID - 3, PLAN_MID + 3, Math.floor((yLo + yHi) / 2) - 2, Math.floor((yLo + yHi) / 2) + 2, bz - 2, bz + 2, PAL.metalIron, MAT_METAL);
  }
  // West (-X) & East (+X) X-braces
  for (const bx of [PLAN_A + 4, PLAN_B - 4]) {
    drawTimberStrut(g, bx, yLo, PLAN_C + 6, bx, yHi, PLAN_D - 6, 1, PAL.timberLight);
    drawTimberStrut(g, bx, yLo, PLAN_D - 6, bx, yHi, PLAN_C + 6, 1, PAL.timberLight);
    box(g, bx - 2, bx + 2, Math.floor((yLo + yHi) / 2) - 2, Math.floor((yLo + yHi) / 2) + 2, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.metalIron, MAT_METAL);
  }
  // Mid-height timber perimeter rail ring & interior floor joists
  box(g, PLAN_A + 2, PLAN_B - 2, DECK_Y - 4, DECK_Y - 2, PLAN_C + 2, PLAN_C + 6, PAL.timberDark);
  box(g, PLAN_A + 2, PLAN_B - 2, DECK_Y - 4, DECK_Y - 2, PLAN_D - 6, PLAN_D - 2, PAL.timberDark);
  box(g, PLAN_A + 2, PLAN_A + 6, DECK_Y - 4, DECK_Y - 2, PLAN_C + 2, PLAN_D - 2, PAL.timberDark);
  box(g, PLAN_B - 6, PLAN_B - 2, DECK_Y - 4, DECK_Y - 2, PLAN_C + 2, PLAN_D - 2, PAL.timberDark);

  // Exterior firewood & spear-rack lean-to on West flank of 1F shed for grounded frontier detail
  box(g, PLAN_A - 4, PLAN_A + 2, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_ZMID - 10, PLAN_ZMID + 10, PAL.crateWood);
  box(g, PLAN_A - 5, PLAN_A + 2, FLOOR1_Y + 11, FLOOR1_Y + 12, PLAN_ZMID - 12, PLAN_ZMID + 12, PAL.timberDark);
}

function buildCantileveredLookoutAndRoof(g, glassRaw, clothRaw, kineticRaw) {
  const dA = PLAN_A - 8; // 24 (0.50m four-way cantilever)
  const dB = PLAN_B + 8; // 120
  const dC = PLAN_C - 8; // 24
  const dD = PLAN_D + 8; // 120

  // 1. Angled oak knee struts & carved corbels supporting the 4-way cantilevered lookout deck
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    drawTimberStrut(g, x, DECK_Y - 14, PLAN_C + 4, x, DECK_Y - 2, dC + 2, 1, PAL.timberDark);
    drawTimberStrut(g, x, DECK_Y - 14, PLAN_D - 4, x, DECK_Y - 2, dD - 2, 1, PAL.timberDark);
  }
  for (let z = PLAN_C + 4; z <= PLAN_D - 4; z += 16) {
    drawTimberStrut(g, PLAN_A + 4, DECK_Y - 14, z, dA + 2, DECK_Y - 2, z, 1, PAL.timberDark);
    drawTimberStrut(g, PLAN_B - 4, DECK_Y - 14, z, dB - 2, DECK_Y - 2, z, 1, PAL.timberDark);
  }

  // Solid 2F cantilevered plank deck at DECK_Y
  box(g, dA, dB, DECK_Y - 2, DECK_Y, dC, dD, PAL.timberDark);
  for (let z = dC + 2; z <= dD - 2; z += 1) {
    for (let x = dA + 2; x <= dB - 2; x += 1) {
      g.set(x, DECK_Y, z, z % 4 === 0 ? PAL.timberDark : PAL.timberLight);
    }
  }

  // 2. Four-Sided Arrow-Slit Timber Hoarding Parapet (y = DECK_Y + 1 .. PARAPET_Y)
  for (let y = DECK_Y + 1; y <= PARAPET_Y; y += 1) {
    const isRail = y <= DECK_Y + 2 || y >= PARAPET_Y - 1;
    for (let x = dA; x <= dB; x += 1) {
      const isArrowSlit = y >= DECK_Y + 8 && y <= PARAPET_Y - 4 && (Math.abs(x - PLAN_MID) <= 2 || Math.abs(x - (PLAN_MID - 24)) <= 2 || Math.abs(x - (PLAN_MID + 24)) <= 2);
      const isMerlonGap = y >= PARAPET_Y - 3 && (Math.abs(x - (PLAN_MID - 12)) <= 3 || Math.abs(x - (PLAN_MID + 12)) <= 3);
      if (!isArrowSlit && !isMerlonGap) {
        const col = isRail ? PAL.timberDark : (x % 5 === 0 ? PAL.timberDark : PAL.timberLight);
        box(g, x, x, y, y, dC, dC + 2, col);
        box(g, x, x, y, y, dD - 2, dD, col);
      }
    }
    for (let z = dC; z <= dD; z += 1) {
      const isArrowSlit = y >= DECK_Y + 8 && y <= PARAPET_Y - 4 && (Math.abs(z - PLAN_ZMID) <= 2 || Math.abs(z - (PLAN_ZMID - 24)) <= 2 || Math.abs(z - (PLAN_ZMID + 24)) <= 2);
      const isMerlonGap = y >= PARAPET_Y - 3 && (Math.abs(z - (PLAN_ZMID - 12)) <= 3 || Math.abs(z - (PLAN_ZMID + 12)) <= 3);
      if (!isArrowSlit && !isMerlonGap) {
        const col = isRail ? PAL.timberDark : (z % 5 === 0 ? PAL.timberDark : PAL.timberLight);
        box(g, dA, dA + 2, y, y, z, z, col);
        box(g, dB - 2, dB, y, y, z, z, col);
      }
    }
  }

  // Projecting iron-studded timber shield shutters on the outer parapet flanks for crisp 3D depth
  for (const offset of [-34, -12, 12, 34]) {
    box(g, PLAN_MID + offset - 5, PLAN_MID + offset + 5, DECK_Y + 6, PARAPET_Y - 4, dD + 1, dD + 2, PAL.shutterHex);
    box(g, PLAN_MID + offset - 5, PLAN_MID + offset + 5, DECK_Y + 6, PARAPET_Y - 4, dC - 2, dC - 1, PAL.shutterHex);
    box(g, dA - 2, dA - 1, DECK_Y + 6, PARAPET_Y - 4, PLAN_ZMID + offset - 5, PLAN_ZMID + offset + 5, PAL.shutterHex);
    box(g, dB + 1, dB + 2, DECK_Y + 6, PARAPET_Y - 4, PLAN_ZMID + offset - 5, PLAN_ZMID + offset + 5, PAL.shutterHex);
  }

  // Outer lookout corner roof-support posts (8 posts around perimeter rising from DECK_Y to PLATE_Y)
  const roofPosts = [
    [dA + 2, dC + 2], [dB - 2, dC + 2], [dA + 2, dD - 2], [dB - 2, dD - 2],
    [PLAN_MID, dC + 2], [PLAN_MID, dD - 2], [dA + 2, PLAN_ZMID], [dB - 2, PLAN_ZMID],
  ];
  for (const [rx, rz] of roofPosts) {
    box(g, rx - 2, rx + 2, DECK_Y + 1, PLATE_Y, rz - 2, rz + 2, PAL.timberDark);
  }
  // Perimeter eave plate beams at PLATE_Y
  box(g, dA - 1, dB + 1, PLATE_Y - 2, PLATE_Y, dC - 1, dC + 3, PAL.timberDark);
  box(g, dA - 1, dB + 1, PLATE_Y - 2, PLATE_Y, dD - 3, dD + 1, PAL.timberDark);
  box(g, dA - 1, dA + 3, PLATE_Y - 2, PLATE_Y, dC - 1, dD + 1, PAL.timberDark);
  box(g, dB - 3, dB + 1, PLATE_Y - 2, PLATE_Y, dC - 1, dD + 1, PAL.timberDark);

  // 3. Suspended Cast-Bronze Warning Bell on Front-Center Timber Beam (`kineticParts`)
  const bellX = PLAN_MID;
  const bellY = PLATE_Y - 8;
  const bellZ = dD - 4;
  box(g, bellX - 4, bellX + 4, PLATE_Y - 3, PLATE_Y - 1, bellZ - 1, bellZ + 1, PAL.metalIron, MAT_METAL);
  box(g, bellX - 1, bellX + 1, bellY + 2, PLATE_Y - 3, bellZ - 1, bellZ + 1, PAL.metalIron, MAT_METAL);
  box(g, bellX - 3, bellX + 3, bellY - 3, bellY + 2, bellZ - 3, bellZ + 3, PAL.metalBronze, MAT_METAL);
  box(g, bellX - 4, bellX + 4, bellY - 4, bellY - 3, bellZ - 4, bellZ + 4, PAL.metalBronze, MAT_METAL);
  kineticRaw.push({
    id: 'watchtower_bronze_alarm_bell',
    gx: bellX,
    gy: bellY,
    gz: bellZ,
    axis: 'x',
    kind: 'pendulum_bell',
    speed: 0.9,
    radius: 5 * VS,
  });

  // 4. Four Corner Glazed Iron-Framed Sentry Oil Lanterns (`glassPanes`) hanging under the lookout eaves
  const lanternCorners = [
    { gx: dA - 2, gy: PLATE_Y - 9, gz: dD + 2, rot: [0, 0, 0] },
    { gx: dB + 2, gy: PLATE_Y - 9, gz: dD + 2, rot: [0, 0, 0] },
    { gx: dA - 2, gy: PLATE_Y - 9, gz: dC - 2, rot: [0, Math.PI, 0] },
    { gx: dB + 2, gy: PLATE_Y - 9, gz: dC - 2, rot: [0, Math.PI, 0] },
  ];
  for (const lc of lanternCorners) {
    box(g, lc.gx - 2, lc.gx + 2, lc.gy + 4, lc.gy + 6, lc.gz - 2, lc.gz + 2, PAL.metalIron, MAT_METAL);
    box(g, lc.gx - 1, lc.gx + 1, lc.gy - 2, lc.gy + 3, lc.gz - 1, lc.gz + 1, PAL.windowGlow, MAT_LAMP);
    box(g, lc.gx - 2, lc.gx + 2, lc.gy - 3, lc.gy - 2, lc.gz - 2, lc.gz + 2, PAL.metalIron, MAT_METAL);
    glassRaw.push({ gx: lc.gx, gy: lc.gy, gz: lc.gz + (lc.gz > PLAN_ZMID ? 2 : -2), rot: lc.rot, size: [0.3125, 0.4375], tint: 0xffe08a });
    glassRaw.push({ gx: lc.gx + (lc.gx > PLAN_MID ? 2 : -2), gy: lc.gy, gz: lc.gz, rot: [0, lc.gx > PLAN_MID ? Math.PI * 0.5 : -Math.PI * 0.5, 0], size: [0.3125, 0.4375], tint: 0xffe08a });
  }

  // 5. Four Frontier Sentry Banners / Wind-Cloths (`clothParts`) hanging from iron arms on all 4 facades
  const banners = [
    { gx: PLAN_MID, gy: DECK_Y - 12, gz: dD + 4, rot: [0, 0, 0], size: [0.75, 1.75], tint: PAL.awningA },
    { gx: PLAN_MID, gy: DECK_Y - 12, gz: dC - 4, rot: [0, Math.PI, 0], size: [0.75, 1.75], tint: PAL.awningB },
    { gx: dA - 4, gy: DECK_Y - 12, gz: PLAN_ZMID, rot: [0, -Math.PI * 0.5, 0], size: [0.75, 1.75], tint: PAL.awningA },
    { gx: dB + 4, gy: DECK_Y - 12, gz: PLAN_ZMID, rot: [0, Math.PI * 0.5, 0], size: [0.75, 1.75], tint: PAL.awningB },
  ];
  for (const b of banners) {
    const bx = Math.round(b.gx);
    const bz = Math.round(b.gz);
    box(g, bx - 1, bx + 1, DECK_Y + 1, DECK_Y + 2, bz - 1, bz + 1, PAL.metalIron, MAT_METAL);
    clothRaw.push(b);
  }

  // 6. Steep Four-Sided Pyramidal Wood-Shingle Roof (y = PLATE_Y - 2 .. PEAK_Y) + Forged-Iron Finial
  const eaveHalf = 56; // spans x = 16..128, z = 16..128 (overhangs lookout hoarding cleanly)
  const roofRise = PEAK_Y - (PLATE_Y - 2);
  for (let dy = 0; dy <= roofRise; dy += 1) {
    const y = PLATE_Y - 2 + dy;
    const half = Math.max(2, Math.round(eaveHalf * (1 - dy / (roofRise + 1))));
    for (let z = PLAN_ZMID - half; z <= PLAN_ZMID + half; z += 1) {
      for (let x = PLAN_MID - half; x <= PLAN_MID + half; x += 1) {
        const dx = Math.abs(x - PLAN_MID);
        const dz = Math.abs(z - PLAN_ZMID);
        const edgeDist = Math.max(dx, dz);
        if (edgeDist >= half - 2) {
          const isHip = Math.abs(dx - dz) <= 1 && edgeDist >= half - 1;
          const col = isHip ? PAL.roofRidge : shingleTone(x, y, z);
          g.set(x, y, z, col);
        }
      }
    }
  }
  // Roof apex cap & forged-iron + bronze watchtower spear finial
  box(g, PLAN_MID - 3, PLAN_MID + 3, PEAK_Y, PEAK_Y + 2, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.roofRidge);
  box(g, PLAN_MID - 1, PLAN_MID + 1, PEAK_Y + 3, PEAK_Y + 10, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalIron, MAT_METAL);
  box(g, PLAN_MID - 2, PLAN_MID + 2, PEAK_Y + 5, PEAK_Y + 6, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.metalBronze, MAT_METAL);
}

function buildInteriorLadderAndGuardProps(g) {
  // Solid 6-connected oak stair-ladder ascending along the North-East interior corner (x = 84..96, z = 44..56)
  // Carve clean access hatches through SHED_TOP_Y and DECK_Y
  clearBox(g, 82, 98, SHED_TOP_Y - 3, SHED_TOP_Y + 2, 42, 58);
  clearBox(g, 82, 98, DECK_Y - 3, DECK_Y + 2, 42, 58);

  // Twin vertical ladder stringers anchored from FLOOR1_Y up to DECK_Y + 10
  box(g, 84, 86, FLOOR1_Y + 1, DECK_Y + 10, 44, 46, PAL.timberDark);
  box(g, 94, 96, FLOOR1_Y + 1, DECK_Y + 10, 44, 46, PAL.timberDark);
  // Solid climbing rungs every 4 voxels (0.25m) connected to rear wall backing
  for (let ry = FLOOR1_Y + 3; ry <= DECK_Y + 4; ry += 4) {
    box(g, 84, 96, ry, ry + 1, 44, 48, PAL.timberLight);
  }
  // Safety hatch curb railing on 2F lookout deck around ladder opening
  box(g, 81, 82, DECK_Y + 1, DECK_Y + 10, 42, 58, PAL.timberDark);
  box(g, 81, 98, DECK_Y + 9, DECK_Y + 10, 57, 58, PAL.timberLight);

  // 1F Guard Tool Shed interior props: weapon rack, supply crate & duty lantern bench
  box(g, PLAN_A + 12, PLAN_A + 22, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_C + 14, PLAN_C + 26, PAL.crateWood);
  box(g, PLAN_A + 12, PLAN_A + 20, FLOOR1_Y + 1, FLOOR1_Y + 8, PLAN_D - 28, PLAN_D - 14, PAL.timberDark);
  box(g, PLAN_A + 14, PLAN_A + 17, FLOOR1_Y + 9, FLOOR1_Y + 12, PLAN_D - 22, PLAN_D - 19, PAL.windowGlow, MAT_LAMP);
  // 2F Lookout deck quiver barrel & signal torch brazier pedestal
  box(g, PLAN_A + 2, PLAN_A + 10, DECK_Y + 1, DECK_Y + 10, PLAN_C + 2, PLAN_C + 10, PAL.crateWood);
  box(g, PLAN_B - 10, PLAN_B - 2, DECK_Y + 1, DECK_Y + 8, PLAN_D - 10, PLAN_D - 2, PAL.metalIron, MAT_METAL);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildSteppedStoneBase(g);
  buildTimberFrameAndGuardShed(g, glassRaw);
  buildCantileveredLookoutAndRoof(g, glassRaw, clothRaw, kineticRaw);
  buildInteriorLadderAndGuardProps(g);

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
        tint: p.tint ?? 0xffd580,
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
        amplitude: cp.amplitude ?? 0.06,
        phase: +(idx * 0.9).toFixed(2),
      })
    )
  );

  const kineticMetadata = Object.freeze(
    kineticRaw.map((kp) =>
      Object.freeze({
        id: kp.id,
        position: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
        axis: kp.axis,
        kind: kp.kind,
        speed: kp.speed,
        radius: +kp.radius.toFixed(4),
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
    kineticMetadata,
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

  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);

  return h;
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_watchtower_shed_entry',
    role: 'enter_guard_tool_shed',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
  }),
  Object.freeze({
    id: 'sock_watchtower_alarm_bell',
    role: 'ring_sentry_warning_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 1.3 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([9.0, 9.0]),
  heightM: 9.25,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watchtower_shed_door',
      kind: 'door',
      socket: 'sock_watchtower_shed_entry',
      at: Object.freeze([0, 0.25, 2.0]),
    }),
    Object.freeze({
      id: 'watchtower_bell_control',
      kind: 'control',
      socket: 'sock_watchtower_alarm_bell',
      at: Object.freeze([0, 4.125, 2.1]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,9.25,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.25,2],"yaw":0,"sizeM":[1.75,2,0.5],"options":["shed_door"]},{"id":"stair_1_2","kind":"stair","at":[0.5,0.25,0],"yaw":0,"sizeM":[1,4,3.5],"options":["tower_ladder"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"guard_tool_shed_1f","floorId":0,"kind":"guardroom","x":0,"z":0,"hx":2,"hz":2,"floorY":0.25,"ceiling":2},{"roomId":"cantilevered_lookout_platform_2f","floorId":1,"kind":"platform","x":0,"z":0,"hx":2.875,"hz":2.875,"floorY":4.125,"ceiling":2.125}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"guard_tool_shed_1f","to":"cantilevered_lookout_platform_2f"}],"targets":[{"id":"shed_target","kind":"room","at":[0,0.25,0]},{"id":"platform_target","kind":"room","at":[0,4.125,0]}],"parts":[{"id":"entry_door","roomId":"guard_tool_shed_1f"},{"id":"finish_trim","roomId":"guard_tool_shed_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"guard_tool_shed_1f","floorId":0,"kind":"guardroom","x":0,"z":0,"hx":1.875,"hz":2,"floorY":0.25,"ceiling":2},{"roomId":"cantilevered_lookout_platform_2f","floorId":1,"kind":"platform","x":0,"z":0,"hx":2.875,"hz":2.875,"floorY":4.125,"ceiling":2.125}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"guard_tool_shed_1f","to":"cantilevered_lookout_platform_2f"}],"targets":[{"id":"shed_target","kind":"room","at":[0.25,0.25,0]},{"id":"platform_target","kind":"room","at":[0,4.125,0]}],"parts":[{"id":"entry_door","roomId":"guard_tool_shed_1f"},{"id":"finish_trim","roomId":"guard_tool_shed_1f"}]},{"id":"shed_door","kind":"door","frame":"timber_arch","sizeM":[1.75,2,0.5]},{"id":"tower_ladder","kind":"stair","widthM":0.6,"points":[[0,0,1],[0,3.875,-1]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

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
