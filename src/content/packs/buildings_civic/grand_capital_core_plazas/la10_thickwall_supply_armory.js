/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_thickwall_supply_armory.js
 * LA10 Batch A Seat 5 Dedicated Mastercraft Architecture Module:
 * `c9_cap_fg_thickwall_supply_armory` (Frostgate Thick-Wall Expedition Supply Armory / 远征军需库)
 *
 * Signature Frostgate Fortress-Armory Systems:
 *  1. Solid Grounded Stepped Basalt Foundation Skirt: 14-cell (-0.875m) dark-basalt masonry skirt
 *     extending beneath both the main fortified storehouse and the side unloading dock, anchored
 *     at all four slope corners (`foundationMeta`).
 *  2. Heavy Staggered Basalt Buttresses & Iron-Strapped Bastions: battered corner piers, rhythmic
 *     stepped buttresses (`steppedPier`), jettied mid-story timber-and-stone belt course with
 *     corbel brackets, and iron tie-rod plates across all four elevations.
 *  3. Independent Side Supply-Cart Unloading Dock, Snow Canopy & Timber Hoist Crane: raised right-
 *     flank stone unloading platform with dual cart-access ramps, sloped snow-shedding timber
 *     canopy on braced posts, and a projecting 2F heavy timber pulley hoist jib with iron chain
 *     and cargo hook (100% 6-connected).
 *  4. Recessed Iron-Barred Arrow-Slits, Clerestory Windows & Roof Ventilation Monitor: arched
 *     stone embrasures (`archRing`) fitted with forged-iron grilles and real `glassPanes` (zero
 *     fake `emissive_glass` voxels), crowned by a steep snow-capped slate roof and raised ridge
 *     ventilation clerestory skylight.
 *  5. Passable Two-Story Interior & Animated Supply Banners: 1F double-door pass-through supply
 *     dispatch hall and side inspection room, unobstructed interior stone-and-timber staircase
 *     ascending to the 2F light-armor and archery dry storehouse, `reservedOnly` furniture zones,
 *     and animated Frostgate expedition banners (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_fg_thickwall_supply_armory';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid basalt foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 224;
const DIM_Y = 188;
const DIM_Z = 192;

const PLAN_A = 26;
const PLAN_B = 166;
const PLAN_C = 28;
const PLAN_D = 156;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 96
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 92
const FLOOR2_Y = 66; // 3.25m clear 1F supply dispatch hall
const PLATE_Y = 118; // 6.50m total wall plate height above grade
const TREADS = 26;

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
  voxelSizeMeters: VS,
  name: '远征军需库',
  nameEn: 'Thick-Wall Expedition Supply Armory',
  capitalKey: 'frostgate',
  buildingRole: 'expedition_armory',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: PLATE_Y,
  treads: TREADS,
  minY: ORIGIN_Y,
  doorW: 48 / 16,
  doorH: 50 / 16,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040404,
    base | 0x060605,
    base | 0x020303,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const bandY = Math.floor(y / 18);
    const blk = Math.floor((x + (bandY & 1) * 10) / 22) + Math.floor(z / 22);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 18) + Math.floor(x / 20) + Math.floor(z / 20)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 20) + Math.floor(z / 18) + course) & 1];
  };
}

// Semantic material surface craft (1-voxel native paint() sampling):
// stone_masonry: basalt*, frostTrim, floorStone, crimsonTrim; snow_cap: snowCap; roof_tile: slateRoof, slateDark; timber_frame: timber*; forged_metal: iron*, bronzeBrass; emissive_lamp: emberGlow
function makeMaterials() {
  return {
    basaltDeep: paint('ashlar', 0x262b33),
    basaltMid: paint('ashlar', 0x39404b),
    basaltLight: paint('ashlar', 0x525b69),
    frostTrim: paint('ashlar', 0x8491a1),
    snowCap: paint('plaster', 0xdce6f0),
    slateRoof: paint('tile', 0x242d39),
    slateDark: paint('tile', 0x1a212b),
    timberDark: paint('timber', 0x3a281d),
    timberWarm: paint('timber', 0x5a3f2c),
    timberPlank: paint('timber', 0x6e4f38),
    floorStone: paint('ashlar', 0x454c57),
    ironDark: paint('metal', 0x252a32),
    ironSteel: paint('metal', 0x5b6675),
    bronzeBrass: paint('metal', 0xb68a3d),
    crimsonTrim: paint('ashlar', 0x881f2b),
    emberGlow: () => 0xffb347,
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
      }
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Deeply recessed iron-barred arrow-slit or arched clerestory window on Z-normal walls
function stampArmoryWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar, arched = false) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zFace = zWall + dirZ;
  const zProj = zWall + dirZ * 3;
  const zMid = dirZ > 0 ? zWall - 2 : zWall + 2;

  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 1, Math.max(zOut, zProj));
  // Heavy stepped sill & projecting hood lintel
  fillRegion(g, cx - halfW - 3, yBase - 2, Math.min(zWall, zProj), cx + halfW + 3, yBase - 1, Math.max(zWall, zProj), m.frostTrim);
  fillRegion(g, cx - halfW - 2, yBase, Math.min(zFace, zProj), cx - halfW - 1, yBase + height, Math.max(zFace, zProj), m.basaltLight);
  fillRegion(g, cx + halfW + 1, yBase, Math.min(zFace, zProj), cx + halfW + 2, yBase + height, Math.max(zFace, zProj), m.basaltLight);

  if (arched && halfW >= 5) {
    const faceName = dirZ > 0 ? 'front' : 'rear';
    const stamp = wallFrame(g, faceName, zWall);
    archRing(stamp, {
      center: cx,
      spring: yBase + height - halfW,
      radius: halfW + 1,
      thickness: 2,
      depth: 3,
      stone: m.frostTrim,
      joint: m.basaltDeep,
    });
  } else {
    fillRegion(g, cx - halfW - 3, yBase + height, Math.min(zWall, zProj), cx + halfW + 3, yBase + height + 2, Math.max(zWall, zProj), m.basaltLight);
    fillRegion(g, cx - halfW - 3, yBase + height + 3, Math.min(zFace, zProj), cx + halfW + 3, yBase + height + 3, Math.max(zFace, zProj), m.snowCap);
  }

  // Forged-iron security grille bars
  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 1, zMid, m.ironDark, MAT_METAL);
    if (halfW >= 5) {
      fillRegion(g, cx - 3, yBase, zMid, cx - 3, yBase + height - 2, zMid, m.ironDark, MAT_METAL);
      fillRegion(g, cx + 3, yBase, zMid, cx + 3, yBase + height - 2, zMid, m.ironDark, MAT_METAL);
    }
    const barY1 = yBase + Math.floor(height * 0.35);
    const barY2 = yBase + Math.floor(height * 0.7);
    fillRegion(g, cx - halfW, barY1, zMid, cx + halfW, barY1, zMid, m.ironSteel, MAT_METAL);
    fillRegion(g, cx - halfW, barY2, zMid, cx + halfW, barY2, zMid, m.ironSteel, MAT_METAL);
  }

  // Real glazed window pane channel
  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid + dirZ * 0.5,
    rot: [0, 0, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +((height) * VS).toFixed(4)],
    tint: 0xc4deec,
  });
}

// Deeply recessed iron-barred arrow-slit or arched clerestory window on X-normal walls
function stampArmoryWindowX(g, cz, yBase, height, halfW, xWall, dirX, m, panes, isFar, arched = false) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xFace = xWall + dirX;
  const xProj = xWall + dirX * 3;
  const xMid = dirX > 0 ? xWall - 2 : xWall + 2;

  clearRegion(g, Math.min(xIn, xProj), yBase, cz - halfW, Math.max(xOut, xProj), yBase + height - 1, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 3, Math.max(xWall, xProj), yBase - 1, cz + halfW + 3, m.frostTrim);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz - halfW - 2, Math.max(xFace, xProj), yBase + height, cz - halfW - 1, m.basaltLight);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz + halfW + 1, Math.max(xFace, xProj), yBase + height, cz + halfW + 2, m.basaltLight);

  if (arched && halfW >= 5) {
    const faceName = dirX > 0 ? 'right' : 'left';
    const stamp = wallFrame(g, faceName, xWall);
    archRing(stamp, {
      center: cz,
      spring: yBase + height - halfW,
      radius: halfW + 1,
      thickness: 2,
      depth: 3,
      stone: m.frostTrim,
      joint: m.basaltDeep,
    });
  } else {
    fillRegion(g, Math.min(xWall, xProj), yBase + height, cz - halfW - 3, Math.max(xWall, xProj), yBase + height + 2, cz + halfW + 3, m.basaltLight);
    fillRegion(g, Math.min(xFace, xProj), yBase + height + 3, cz - halfW - 3, Math.max(xFace, xProj), yBase + height + 3, cz + halfW + 3, m.snowCap);
  }

  if (!isFar) {
    fillRegion(g, xMid, yBase, cz, xMid, yBase + height - 1, cz, m.ironDark, MAT_METAL);
    if (halfW >= 5) {
      fillRegion(g, xMid, yBase, cz - 3, xMid, yBase + height - 2, cz - 3, m.ironDark, MAT_METAL);
      fillRegion(g, xMid, yBase, cz + 3, xMid, yBase + height - 2, cz + 3, m.ironDark, MAT_METAL);
    }
    const barY1 = yBase + Math.floor(height * 0.35);
    const barY2 = yBase + Math.floor(height * 0.7);
    fillRegion(g, xMid, barY1, cz - halfW, xMid, barY1, cz + halfW, m.ironSteel, MAT_METAL);
    fillRegion(g, xMid, barY2, cz - halfW, xMid, barY2, cz + halfW, m.ironSteel, MAT_METAL);
  }

  panes.push({
    gx: xMid + dirX * 0.5,
    gy: yBase + height * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI / 2, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +((height) * VS).toFixed(4)],
    tint: 0xc4deec,
  });
}

// Iron-strapped expedition wall banner mounted on forged-iron bracket
function stampWallBannerZ(g, cx, yTop, zWall, dirZ, m, clothRaw, phase, tint = 0x91202c) {
  const zArm = zWall + dirZ * 4;
  fillRegion(g, cx - 1, yTop - 1, Math.min(zWall, zArm), cx + 1, yTop + 1, Math.max(zWall, zArm), m.ironDark, MAT_METAL);
  fillRegion(g, cx - 6, yTop, zArm, cx + 6, yTop + 1, zArm, m.ironSteel, MAT_METAL);
  fillRegion(g, cx - 7, yTop, zArm, cx - 7, yTop + 1, zArm, m.bronzeBrass, MAT_METAL);
  fillRegion(g, cx + 7, yTop, zArm, cx + 7, yTop + 1, zArm, m.bronzeBrass, MAT_METAL);
  clothRaw.push({
    gx: cx + 0.5,
    gy: yTop - 13,
    gz: zArm + dirZ * 0.6,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [+(12 * VS).toFixed(4), +(24 * VS).toFixed(4)],
    tint,
    pin: 'top',
    amplitude: 0.08,
    phase,
  });
}

function stampWallBannerX(g, cz, yTop, xWall, dirX, m, clothRaw, phase, tint = 0x91202c) {
  const xArm = xWall + dirX * 4;
  fillRegion(g, Math.min(xWall, xArm), yTop - 1, cz - 1, Math.max(xWall, xArm), yTop + 1, cz + 1, m.ironDark, MAT_METAL);
  fillRegion(g, xArm, yTop, cz - 6, xArm, yTop + 1, cz + 6, m.ironSteel, MAT_METAL);
  fillRegion(g, xArm, yTop, cz - 7, xArm, yTop + 1, cz - 7, m.bronzeBrass, MAT_METAL);
  fillRegion(g, xArm, yTop, cz + 7, xArm, yTop + 1, cz + 7, m.bronzeBrass, MAT_METAL);
  clothRaw.push({
    gx: xArm + dirX * 0.6,
    gy: yTop - 13,
    gz: cz + 0.5,
    rot: [0, dirX > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
    size: [+(12 * VS).toFixed(4), +(24 * VS).toFixed(4)],
    tint,
    pin: 'top',
    amplitude: 0.08,
    phase,
  });
}

// Forged-iron storm lantern sconce on Z-normal walls
function stampWallLanternZ(g, cx, yBase, zWall, dirZ, m, isFar) {
  const zArm = zWall + dirZ * 4;
  fillRegion(g, cx - 1, yBase, Math.min(zWall, zArm), cx + 1, yBase + 1, Math.max(zWall, zArm), m.ironDark, MAT_METAL);
  fillRegion(g, cx - 1, yBase + 2, zArm - 1, cx + 1, yBase + 5, zArm + 1, m.emberGlow, MAT_LAMP);
  if (!isFar) {
    fillRegion(g, cx - 2, yBase + 6, zArm - 2, cx + 2, yBase + 7, zArm + 2, m.ironDark, MAT_METAL);
    fillRegion(g, cx - 2, yBase + 1, zArm - 2, cx + 2, yBase + 1, zArm + 2, m.ironSteel, MAT_METAL);
  }
}

function buildStaticInteriorMeta() {
  const f1Meters = +((FLOOR2_Y - GRADE) * VS).toFixed(4);
  const f2Meters = +((PLATE_Y - FLOOR2_Y) * VS).toFixed(4);
  const roomHx = +(((PLAN_B - PLAN_A - 12) * 0.5) * VS).toFixed(4);
  const roomHz = +(((PLAN_D - PLAN_C - 12) * 0.5) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, f1Meters]),
    rooms: Object.freeze([
      'frostgate_supply_dispatch_hall_1f',
      'frostgate_cargo_inspection_bay_1f',
      'frostgate_dry_armor_archery_loft_2f',
    ]),
    storyHeightsMeters: Object.freeze([f1Meters, f2Meters]),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 50 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([+(roomHx * 2).toFixed(4), +(roomHz * 2).toFixed(4)]),
  });
}

export const interiorMeta = buildStaticInteriorMeta();

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) > 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const midZ = PLAN_MID_Z;

  // =========================================================================
  // 1. SOLID GROUNDED STEPPED BASALT FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 8, 0, c - 8, b + 8, 6, d + 8, m.basaltDeep);
  fillRegion(g, a - 5, 7, c - 5, b + 5, GRADE, d + 5, m.basaltMid);
  fillRegion(g, a - 6, GRADE - 1, c - 6, b + 6, GRADE, d + 6, m.frostTrim);

  // =========================================================================
  // 2. THICK-WALL 1F & 2F ARMORY SHELL (6-cell perimeter walls)
  // =========================================================================
  // 1F Lower Fortified Vault (y = 14..66)
  fillRegion(g, a, GRADE, c, b, FLOOR2_Y, c + 5, m.basaltMid); // rear (-Z)
  fillRegion(g, a, GRADE, d - 5, b, FLOOR2_Y, d, m.basaltMid); // front (+Z)
  fillRegion(g, a, GRADE, c, a + 5, FLOOR2_Y, d, m.basaltMid); // left (-X)
  fillRegion(g, b - 5, GRADE, c, b, FLOOR2_Y, d, m.basaltMid); // right (+X)

  // 1F stone-flagged floor & battered exterior plinth molding (y = 14..24)
  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE + 1, d - 5, m.floorStone);
  fillRegion(g, a - 3, GRADE + 1, c - 3, b + 3, GRADE + 8, c - 1, m.basaltDeep);
  fillRegion(g, a - 3, GRADE + 1, d + 1, b + 3, GRADE + 8, d + 3, m.basaltDeep);
  fillRegion(g, a - 3, GRADE + 1, c - 3, a - 1, GRADE + 8, d + 3, m.basaltDeep);
  fillRegion(g, b + 1, GRADE + 1, c - 3, b + 3, GRADE + 8, d + 3, m.basaltDeep);
  fillRegion(g, a - 3, GRADE + 9, c - 3, b + 3, GRADE + 10, c - 1, m.frostTrim);
  fillRegion(g, a - 3, GRADE + 9, d + 1, b + 3, GRADE + 10, d + 3, m.frostTrim);
  fillRegion(g, a - 3, GRADE + 9, c - 3, a - 1, GRADE + 10, d + 3, m.frostTrim);
  fillRegion(g, b + 1, GRADE + 9, c - 3, b + 3, GRADE + 10, d + 3, m.frostTrim);

  // Jettied mid-story heavy timber-and-stone belt course (y = 63..69)
  fillRegion(g, a - 3, FLOOR2_Y - 3, c - 3, b + 3, FLOOR2_Y + 1, d + 3, m.timberDark);
  fillRegion(g, a - 4, FLOOR2_Y + 1, c - 4, b + 4, FLOOR2_Y + 2, d + 4, m.frostTrim);
  // 2F dry timber plank floor inside
  fillRegion(g, a + 5, FLOOR2_Y, c + 5, b - 5, FLOOR2_Y + 1, d - 5, m.timberPlank);
  // Clear 1F interior hall cleanly below 2F floor
  clearRegion(g, a + 6, GRADE + 2, c + 6, b - 6, FLOOR2_Y - 4, d - 6);

  // 2F Upper Dry Armory & Archery Storehouse (y = 68..118)
  fillRegion(g, a, FLOOR2_Y + 2, c, b, PLATE_Y, c + 5, m.basaltMid);
  fillRegion(g, a, FLOOR2_Y + 2, d - 5, b, PLATE_Y, d, m.basaltMid);
  fillRegion(g, a, FLOOR2_Y + 2, c, a + 5, PLATE_Y, d, m.basaltMid);
  fillRegion(g, b - 5, FLOOR2_Y + 2, c, b, PLATE_Y, d, m.basaltMid);
  clearRegion(g, a + 6, FLOOR2_Y + 2, c + 6, b - 6, PLATE_Y - 2, d - 6);

  // Heavy forged-iron horizontal wall-strap bands (Frostgate double-iron-bound masonry)
  const strapYs = [GRADE + 22, FLOOR2_Y - 7, FLOOR2_Y + 24, PLATE_Y - 8];
  for (const sy of strapYs) {
    fillRegion(g, a - 1, sy, c - 1, b + 1, sy + 1, c - 1, m.ironDark, MAT_METAL);
    fillRegion(g, a - 1, sy, d + 1, b + 1, sy + 1, d + 1, m.ironDark, MAT_METAL);
    fillRegion(g, a - 1, sy, c - 1, a - 1, sy + 1, d + 1, m.ironDark, MAT_METAL);
    fillRegion(g, b + 1, sy, c - 1, b + 1, sy + 1, d + 1, m.ironDark, MAT_METAL);
  }

  // Timber corbel brackets beneath the jettied 2F belt course on all 4 facades
  for (let x = a + 8; x <= b - 8; x += 12) {
    fillRegion(g, x - 1, FLOOR2_Y - 8, d + 1, x + 1, FLOOR2_Y - 4, d + 3, m.timberWarm);
    fillRegion(g, x - 1, FLOOR2_Y - 8, c - 3, x + 1, FLOOR2_Y - 4, c - 1, m.timberWarm);
    if (!isFar) {
      fillRegion(g, x - 1, FLOOR2_Y - 11, d + 1, x + 1, FLOOR2_Y - 9, d + 2, m.timberDark);
      fillRegion(g, x - 1, FLOOR2_Y - 11, c - 2, x + 1, FLOOR2_Y - 9, c - 1, m.timberDark);
    }
  }
  for (let z = c + 8; z <= d - 8; z += 12) {
    fillRegion(g, a - 3, FLOOR2_Y - 8, z - 1, a - 1, FLOOR2_Y - 4, z + 1, m.timberWarm);
    fillRegion(g, b + 1, FLOOR2_Y - 8, z - 1, b + 3, FLOOR2_Y - 4, z + 1, m.timberWarm);
    if (!isFar) {
      fillRegion(g, a - 2, FLOOR2_Y - 11, z - 1, a - 1, FLOOR2_Y - 9, z + 1, m.timberDark);
      fillRegion(g, b + 1, FLOOR2_Y - 11, z - 1, b + 2, FLOOR2_Y - 9, z + 1, m.timberDark);
    }
  }

  // =========================================================================
  // 3. CORNER FORTIFIED BASTIONS & FOUR-FACADE STEPPED BASALT BUTTRESSES
  // =========================================================================
  const corners = [
    [a, c],
    [a, d],
    [b, c],
    [b, d],
  ];
  for (const [cx, cz] of corners) {
    // Massive stepped corner bastion piers
    fillRegion(g, cx - 5, GRADE, cz - 5, cx + 5, FLOOR2_Y + 2, cz + 5, m.basaltDeep);
    fillRegion(g, cx - 4, FLOOR2_Y + 3, cz - 4, cx + 4, PLATE_Y + 2, cz + 4, m.basaltLight);
    fillRegion(g, cx - 6, GRADE + 10, cz - 6, cx + 6, GRADE + 12, cz + 6, m.frostTrim);
    fillRegion(g, cx - 5, FLOOR2_Y + 1, cz - 5, cx + 5, FLOOR2_Y + 3, cz + 5, m.frostTrim);
    fillRegion(g, cx - 5, PLATE_Y - 1, cz - 5, cx + 5, PLATE_Y + 2, cz + 5, m.frostTrim);
    // Forged-iron corner armor straps
    for (const yBand of [GRADE + 26, GRADE + 44, FLOOR2_Y + 18, FLOOR2_Y + 36]) {
      fillRegion(g, cx - 5, yBand, cz - 5, cx + 5, yBand + 1, cz + 5, m.ironDark, MAT_METAL);
    }
  }

  // Heavy staggered basalt stepped buttresses via ArchitecturalRelief.steppedPier
  const frontStamp = wallFrame(g, 'front', d);
  const rearStamp = wallFrame(g, 'rear', c);
  const leftStamp = wallFrame(g, 'left', a);
  const rightStamp = wallFrame(g, 'right', b);

  // Front & rear buttress piers (flanking central cargo portal + outer bays)
  for (const bx of [a + 24, a + 44, b - 44, b - 24]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(frontStamp, { center: bx, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(rearStamp, { center: bx, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
  }
  // Left facade staggered stepped buttresses (5 bays across full depth)
  for (const bz of [c + 22, c + 45, midZ, d - 45, d - 22]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
  }
  // Right facade stepped buttresses (flanking the unloading dock cargo portal)
  for (const bz of [c + 20, c + 44, d - 44, d - 20]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.basaltDeep, trim: m.frostTrim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 3, spring: PLATE_Y - 4, half: 2, stone: m.basaltLight, trim: m.frostTrim });
  }

  // =========================================================================
  // 4. FRONT & REAR PASS-THROUGH DOUBLE-DOOR CARGO PORTALS (1F)
  // =========================================================================
  const doorHalf = 24; // 48 cells = 3.00m wide clear double-door cargo opening
  const doorH = 44; // 44 cells = 2.75m clear spring + arch crown to 3.125m
  // Front (+Z) cargo portal
  clearRegion(g, mid - doorHalf, GRADE + 2, d - 7, mid + doorHalf, GRADE + doorH, d + 5);
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 30,
    radius: doorHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.frostTrim,
    joint: m.basaltDeep,
  });
  // Projecting snow-shedding portal hood + stone wheel-guards
  fillRegion(g, mid - doorHalf - 5, GRADE + 2, d + 1, mid - doorHalf - 1, GRADE + 32, d + 5, m.basaltLight);
  fillRegion(g, mid + doorHalf + 1, GRADE + 2, d + 1, mid + doorHalf + 5, GRADE + 32, d + 5, m.basaltLight);
  fillRegion(g, mid - doorHalf - 7, GRADE + 2, d + 5, mid - doorHalf - 1, GRADE + 11, d + 9, m.basaltDeep);
  fillRegion(g, mid + doorHalf + 1, GRADE + 2, d + 5, mid + doorHalf + 7, GRADE + 11, d + 9, m.basaltDeep);
  // Open double iron-studded timber cargo door leaves swung inward against jambs
  fillRegion(g, mid - doorHalf, GRADE + 2, d - 16, mid - doorHalf + 2, GRADE + 42, d - 6, m.timberDark);
  fillRegion(g, mid + doorHalf - 2, GRADE + 2, d - 16, mid + doorHalf, GRADE + 42, d - 6, m.timberDark);
  if (!isFar) {
    for (const dy of [GRADE + 10, GRADE + 22, GRADE + 34]) {
      fillRegion(g, mid - doorHalf, dy, d - 16, mid - doorHalf + 2, dy + 1, d - 6, m.ironSteel, MAT_METAL);
      fillRegion(g, mid + doorHalf - 2, dy, d - 16, mid + doorHalf, dy + 1, d - 6, m.ironSteel, MAT_METAL);
    }
  }
  // Entry paved threshold ramp
  fillRegion(g, mid - doorHalf - 4, GRADE, d + 1, mid + doorHalf + 4, GRADE + 1, d + 12, m.floorStone);

  // Rear (-Z) pass-through cargo portal
  const rearHalf = 22; // 44 cells = 2.75m clear width
  clearRegion(g, mid - rearHalf, GRADE + 2, c - 5, mid + rearHalf, GRADE + 42, c + 7);
  archRing(rearStamp, {
    center: mid,
    spring: GRADE + 28,
    radius: rearHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.frostTrim,
    joint: m.basaltDeep,
  });
  fillRegion(g, mid - rearHalf - 4, GRADE + 2, c - 5, mid - rearHalf - 1, GRADE + 30, c - 1, m.basaltLight);
  fillRegion(g, mid + rearHalf + 1, GRADE + 2, c - 5, mid + rearHalf + 4, GRADE + 30, c - 1, m.basaltLight);
  fillRegion(g, mid - rearHalf - 4, GRADE, c - 10, mid + rearHalf + 4, GRADE + 1, c - 1, m.floorStone);

  // =========================================================================
  // 5. FOUR-FACADE IRON-BARRED ARROW-SLITS, CLERESTORY WINDOWS & BANNERS
  // =========================================================================
  // Front (+Z): 1F arrow-slits + 2F arched clerestory windows + central 2F loading hatch
  stampArmoryWindowZ(g, a + 14, GRADE + 18, 26, 4, d, 1, m, panes, isFar, false);
  stampArmoryWindowZ(g, a + 34, GRADE + 18, 26, 4, d, 1, m, panes, isFar, false);
  stampArmoryWindowZ(g, b - 34, GRADE + 18, 26, 4, d, 1, m, panes, isFar, false);
  stampArmoryWindowZ(g, b - 14, GRADE + 18, 26, 4, d, 1, m, panes, isFar, false);

  stampArmoryWindowZ(g, a + 14, FLOOR2_Y + 12, 26, 5, d, 1, m, panes, isFar, true);
  stampArmoryWindowZ(g, a + 34, FLOOR2_Y + 12, 26, 5, d, 1, m, panes, isFar, true);
  stampArmoryWindowZ(g, b - 34, FLOOR2_Y + 12, 26, 5, d, 1, m, panes, isFar, true);
  stampArmoryWindowZ(g, b - 14, FLOOR2_Y + 12, 26, 5, d, 1, m, panes, isFar, true);

  // Central 2F front armory hoist shutter & arched window bay
  stampArmoryWindowZ(g, mid - 12, FLOOR2_Y + 12, 28, 6, d, 1, m, panes, isFar, true);
  stampArmoryWindowZ(g, mid + 12, FLOOR2_Y + 12, 28, 6, d, 1, m, panes, isFar, true);
  // Central vertical masonry pilaster + iron heraldic plaque between front 2F windows
  fillRegion(g, mid - 3, FLOOR2_Y + 4, d + 1, mid + 3, PLATE_Y - 2, d + 3, m.basaltLight);
  fillRegion(g, mid - 2, FLOOR2_Y + 18, d + 4, mid + 2, FLOOR2_Y + 30, d + 4, m.crimsonTrim);
  if (!isFar) {
    fillRegion(g, mid, FLOOR2_Y + 19, d + 5, mid, FLOOR2_Y + 29, d + 5, m.bronzeBrass, MAT_METAL);
    fillRegion(g, mid - 2, FLOOR2_Y + 24, d + 5, mid + 2, FLOOR2_Y + 24, d + 5, m.bronzeBrass, MAT_METAL);
  }

  // Rear (-Z): 1F arrow-slits + 2F arched clerestory windows
  stampArmoryWindowZ(g, a + 14, GRADE + 18, 26, 4, c, -1, m, panes, isFar, false);
  stampArmoryWindowZ(g, a + 34, GRADE + 18, 26, 4, c, -1, m, panes, isFar, false);
  stampArmoryWindowZ(g, b - 34, GRADE + 18, 26, 4, c, -1, m, panes, isFar, false);
  stampArmoryWindowZ(g, b - 14, GRADE + 18, 26, 4, c, -1, m, panes, isFar, false);

  stampArmoryWindowZ(g, a + 14, FLOOR2_Y + 12, 26, 5, c, -1, m, panes, isFar, true);
  stampArmoryWindowZ(g, a + 34, FLOOR2_Y + 12, 26, 5, c, -1, m, panes, isFar, true);
  stampArmoryWindowZ(g, mid - 12, FLOOR2_Y + 12, 26, 6, c, -1, m, panes, isFar, true);
  stampArmoryWindowZ(g, mid + 12, FLOOR2_Y + 12, 26, 6, c, -1, m, panes, isFar, true);
  stampArmoryWindowZ(g, b - 34, FLOOR2_Y + 12, 26, 5, c, -1, m, panes, isFar, true);
  stampArmoryWindowZ(g, b - 14, FLOOR2_Y + 12, 26, 5, c, -1, m, panes, isFar, true);

  // Left (-X): rhythmic 1F arrow-slits & 2F arched clerestory windows between buttresses
  for (const wz of [c + 12, c + 34, c + 56, d - 56, d - 34, d - 12]) {
    stampArmoryWindowX(g, wz, GRADE + 18, 26, 4, a, -1, m, panes, isFar, false);
    stampArmoryWindowX(g, wz, FLOOR2_Y + 12, 26, 5, a, -1, m, panes, isFar, true);
  }

  // Right (+X): 1F outer arrow-slits + 2F clerestory windows + central 2F hoist loading bay
  stampArmoryWindowX(g, c + 11, GRADE + 18, 26, 4, b, 1, m, panes, isFar, false);
  stampArmoryWindowX(g, c + 32, GRADE + 18, 26, 4, b, 1, m, panes, isFar, false);
  stampArmoryWindowX(g, d - 32, GRADE + 18, 26, 4, b, 1, m, panes, isFar, false);
  stampArmoryWindowX(g, d - 11, GRADE + 18, 26, 4, b, 1, m, panes, isFar, false);

  stampArmoryWindowX(g, c + 11, FLOOR2_Y + 12, 26, 5, b, 1, m, panes, isFar, true);
  stampArmoryWindowX(g, c + 32, FLOOR2_Y + 12, 26, 5, b, 1, m, panes, isFar, true);
  stampArmoryWindowX(g, d - 32, FLOOR2_Y + 12, 26, 5, b, 1, m, panes, isFar, true);
  stampArmoryWindowX(g, d - 11, FLOOR2_Y + 12, 26, 5, b, 1, m, panes, isFar, true);

  // Wall-mounted storm lanterns & animated Frostgate supply banners (`clothParts`)
  stampWallLanternZ(g, mid - doorHalf - 6, GRADE + 30, d, 1, m, isFar);
  stampWallLanternZ(g, mid + doorHalf + 6, GRADE + 30, d, 1, m, isFar);
  stampWallLanternZ(g, mid - rearHalf - 5, GRADE + 28, c, -1, m, isFar);
  stampWallLanternZ(g, mid + rearHalf + 5, GRADE + 28, c, -1, m, isFar);

  stampWallBannerZ(g, a + 24, FLOOR2_Y + 42, d + 1, 1, m, clothRaw, 0.2, 0x91202c);
  stampWallBannerZ(g, b - 24, FLOOR2_Y + 42, d + 1, 1, m, clothRaw, 1.4, 0x91202c);
  stampWallBannerZ(g, a + 24, FLOOR2_Y + 42, c - 1, -1, m, clothRaw, 2.3, 0x2f4b6e);
  stampWallBannerZ(g, b - 24, FLOOR2_Y + 42, c - 1, -1, m, clothRaw, 3.1, 0x2f4b6e);
  stampWallBannerX(g, midZ, FLOOR2_Y + 42, a - 1, -1, m, clothRaw, 0.9, 0x91202c);

  // =========================================================================
  // 6. INDEPENDENT SIDE SUPPLY-CART UNLOADING DOCK, SNOW CANOPY & HOIST CRANE (+X)
  // =========================================================================
  const dockX0 = b + 1;
  const dockX1 = b + 36;
  const dockZ0 = c + 24;
  const dockZ1 = d - 24;
  const dockTopY = GRADE + 10; // 0.625m raised cart-bed unloading height

  // Solid grounded basalt dock plinth down to y=0 (100% grounded!)
  fillRegion(g, dockX0, 0, dockZ0 - 2, dockX1 + 2, 6, dockZ1 + 2, m.basaltDeep);
  fillRegion(g, dockX0, 7, dockZ0, dockX1, dockTopY - 1, dockZ1, m.basaltMid);
  fillRegion(g, dockX0, dockTopY, dockZ0, dockX1, dockTopY, dockZ1, m.floorStone);
  // Heavy timber cart-bumper beam & iron bollards along outer dock edge
  fillRegion(g, dockX1, dockTopY - 2, dockZ0, dockX1 + 1, dockTopY + 1, dockZ1, m.timberDark);
  if (!isFar) {
    for (const bz of [dockZ0 + 6, midZ, dockZ1 - 6]) {
      fillRegion(g, dockX1 - 2, dockTopY + 1, bz - 1, dockX1, dockTopY + 6, bz + 1, m.ironDark, MAT_METAL);
    }
  }
  // Dual stepped stone access ramps at front & rear ends of the unloading platform
  for (let s = 0; s < 5; s += 1) {
    const ry = GRADE + (5 - s) * 2;
    fillRegion(g, dockX0 + 4, 0, dockZ1 + 1 + s * 3, dockX1 - 6, ry, dockZ1 + 3 + s * 3, m.basaltMid);
    fillRegion(g, dockX0 + 4, 0, dockZ0 - 3 - s * 3, dockX1 - 6, ry, dockZ0 - 1 - s * 3, m.basaltMid);
  }

  // Side cargo double-doorway connecting unloading dock into 1F inspection bay
  clearRegion(g, b - 6, dockTopY + 1, midZ - 14, b + 3, GRADE + 42, midZ + 14);
  archRing(rightStamp, {
    center: midZ,
    spring: GRADE + 30,
    radius: 15,
    thickness: 2,
    depth: 3,
    stone: m.frostTrim,
    joint: m.basaltDeep,
  });
  // Interior stone steps from 1F floor up to side unloading dock threshold
  for (let s = 0; s < 5; s += 1) {
    fillRegion(g, b - 15 + s * 2, GRADE + 2, midZ - 13, b - 6, GRADE + 2 + s * 2, midZ + 13, m.floorStone);
  }

  // Snow-proof sloped unloading canopy supported by 4 massive timber-and-iron posts
  const canopyPostZs = [dockZ0 + 4, midZ - 18, midZ + 18, dockZ1 - 4];
  for (const pz of canopyPostZs) {
    // Stone plinth base + heavy timber post + iron base collar
    fillRegion(g, dockX1 - 5, dockTopY + 1, pz - 2, dockX1 - 1, dockTopY + 7, pz + 2, m.basaltLight);
    fillRegion(g, dockX1 - 4, dockTopY + 8, pz - 1, dockX1 - 2, GRADE + 46, pz + 1, m.timberDark);
    fillRegion(g, dockX1 - 5, dockTopY + 8, pz - 2, dockX1 - 1, dockTopY + 9, pz + 2, m.ironDark, MAT_METAL);
    // Diagonal timber knee-braces supporting canopy eaves beam
    for (let k = 0; k < 7; k += 1) {
      fillRegion(g, dockX1 - 4 - k, GRADE + 38 + k, pz - 1, dockX1 - 3 - k, GRADE + 40 + k, pz + 1, m.timberWarm);
    }
  }
  // Longitudinal canopy eave beam
  fillRegion(g, dockX1 - 5, GRADE + 45, dockZ0 + 2, dockX1 - 1, GRADE + 48, dockZ1 - 2, m.timberDark);
  // Steep snow-shedding slate shed roof over unloading dock (y = 75 at wall sloping down to y = 59 at outer edge)
  for (let dx = 0; dx <= 40; dx += 1) {
    const ry = Math.round(FLOOR2_Y + 9 - dx * 0.42);
    fillRegion(g, dockX0 + dx, ry - 1, dockZ0 - 2, dockX0 + dx, ry, dockZ1 + 2, m.timberDark);
    fillRegion(g, dockX0 + dx, ry + 1, dockZ0 - 2, dockX0 + dx, ry + 2, dockZ1 + 2, m.slateRoof);
    if (dx % 4 < 3) {
      fillRegion(g, dockX0 + dx, ry + 3, dockZ0 - 1, dockX0 + dx, ry + 3, dockZ1 + 1, m.snowCap);
    }
  }

  // 2F Right-Flank Loading Hatch + Projecting Heavy Timber Hoist Crane / Jib (`卸货吊臂`)
  // Recessed arched 2F timber loading doors behind the crane
  fillRegion(g, b - 1, FLOOR2_Y + 4, midZ - 12, b + 1, FLOOR2_Y + 34, midZ + 12, m.timberWarm);
  fillRegion(g, b + 1, FLOOR2_Y + 4, midZ - 13, b + 2, FLOOR2_Y + 35, midZ - 12, m.frostTrim);
  fillRegion(g, b + 1, FLOOR2_Y + 4, midZ + 12, b + 2, FLOOR2_Y + 35, midZ + 13, m.frostTrim);
  fillRegion(g, b + 1, FLOOR2_Y + 34, midZ - 13, b + 3, FLOOR2_Y + 36, midZ + 13, m.frostTrim);
  if (!isFar) {
    for (const hy of [FLOOR2_Y + 10, FLOOR2_Y + 20, FLOOR2_Y + 29]) {
      fillRegion(g, b + 1, hy, midZ - 11, b + 1, hy + 1, midZ + 11, m.ironDark, MAT_METAL);
    }
    fillRegion(g, b + 1, FLOOR2_Y + 4, midZ, b + 1, FLOOR2_Y + 33, midZ, m.ironDark, MAT_METAL);
  }

  // Heavy projecting timber hoist boom anchored deeply into 2F wall (y = 104..108, x = b-6..b+48)
  const jibY = FLOOR2_Y + 38; // y = 104
  const jibTipX = b + 48; // x = 214 (projects cleanly past canopy edge!)
  fillRegion(g, b - 6, jibY, midZ - 2, jibTipX, jibY + 4, midZ + 2, m.timberDark);
  // Iron reinforcement cap & gusset collars along boom
  fillRegion(g, b + 1, jibY - 1, midZ - 3, b + 6, jibY + 5, midZ + 3, m.ironDark, MAT_METAL);
  fillRegion(g, jibTipX - 6, jibY - 1, midZ - 3, jibTipX, jibY + 5, midZ + 3, m.ironDark, MAT_METAL);
  // Heavy diagonal timber compression strut supporting the jib boom from below
  for (let s = 0; s <= 24; s += 1) {
    const sx = b + 2 + s;
    const sy = jibY - 24 + s;
    fillRegion(g, sx, sy, midZ - 2, sx + 2, sy + 2, midZ + 2, m.timberWarm);
  }
  // Upper iron tension tie-rod from wall corbel down to boom tip
  for (let s = 0; s <= 26; s += 1) {
    const tx = b + 2 + Math.round(s * 1.6);
    const ty = jibY + 14 - Math.round(s * 0.45);
    fillRegion(g, tx, ty, midZ - 1, tx + 1, ty + 1, midZ + 1, m.ironSteel, MAT_METAL);
  }
  // Pulley housing, wheel, taut forged-iron hoist chain & heavy cargo hook (100% 6-connected!)
  const hookX = jibTipX - 4;
  fillRegion(g, hookX - 2, jibY - 6, midZ - 2, hookX + 2, jibY - 1, midZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, hookX - 1, jibY - 5, midZ - 3, hookX + 1, jibY - 2, midZ + 3, m.bronzeBrass, MAT_METAL);
  // Taut iron hoist chain descending to cargo hook height
  fillRegion(g, hookX, jibY - 34, midZ, hookX + 1, jibY - 6, midZ + 1, m.ironSteel, MAT_METAL);
  // Forged-iron cargo hook & suspension crossbar at bottom of chain
  fillRegion(g, hookX - 3, jibY - 36, midZ - 2, hookX + 4, jibY - 34, midZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, hookX - 2, jibY - 40, midZ - 1, hookX - 1, jibY - 36, midZ + 1, m.ironSteel, MAT_METAL);
  fillRegion(g, hookX - 2, jibY - 41, midZ - 1, hookX + 2, jibY - 40, midZ + 1, m.ironSteel, MAT_METAL);

  // Banner hanging from right crane support wall
  stampWallBannerX(g, c + 44, FLOOR2_Y + 42, b + 1, 1, m, clothRaw, 2.0, 0x2f4b6e);

  // =========================================================================
  // 7. PASSABLE INTERIOR STAIRCASE (1F -> 2F) & ARCHITECTURAL TRUSSES
  // =========================================================================
  const stairX0 = a + 8;
  const stairX1 = a + 24;
  const stairZStart = c + 24;
  // Clear stairwell opening in 2F slab with generous headroom
  clearRegion(g, stairX0 - 1, FLOOR2_Y - 3, stairZStart + 2, stairX1 + 2, FLOOR2_Y + 3, stairZStart + TREADS * 2 + 12);

  // Build 26 solid stone-and-timber treads ascending from GRADE+2 to FLOOR2_Y+1
  for (let i = 0; i < TREADS; i += 1) {
    const sy = GRADE + 2 + i * 2;
    const sz0 = stairZStart + i * 2;
    const sz1 = sz0 + 2;
    fillRegion(g, stairX0, GRADE + 2, sz0, stairX1, sy, sz1, i % 2 === 0 ? m.basaltMid : m.basaltLight);
    fillRegion(g, stairX0, sy + 1, sz0, stairX1, sy + 1, sz1, m.timberWarm);
  }
  // 2F stairwell timber safety balustrade (never blocking top landing entrance)
  if (!isFar) {
    const railX = stairX1 + 2;
    fillRegion(g, railX, FLOOR2_Y + 2, stairZStart + 2, railX + 1, FLOOR2_Y + 14, stairZStart + 3, m.timberDark);
    fillRegion(g, railX, FLOOR2_Y + 2, stairZStart + TREADS * 2 + 10, railX + 1, FLOOR2_Y + 14, stairZStart + TREADS * 2 + 11, m.timberDark);
    fillRegion(g, railX, FLOOR2_Y + 13, stairZStart + 2, railX + 1, FLOOR2_Y + 14, stairZStart + TREADS * 2 + 11, m.timberWarm);
    for (let rz = stairZStart + 10; rz < stairZStart + TREADS * 2 + 8; rz += 8) {
      fillRegion(g, railX, FLOOR2_Y + 2, rz, railX + 1, FLOOR2_Y + 12, rz + 1, m.timberDark);
    }
  }

  // 1F structural basalt colonnade piers separating central dispatch nave from side inspection bay
  for (const pz of [c + 34, midZ, d - 34]) {
    fillRegion(g, mid + 28, GRADE + 2, pz - 3, mid + 33, FLOOR2_Y - 4, pz + 3, m.basaltMid);
    fillRegion(g, mid + 27, FLOOR2_Y - 7, pz - 4, mid + 34, FLOOR2_Y - 4, pz + 4, m.timberDark);
  }

  // =========================================================================
  // 8. STEEP SNOW-SHEDDING SLATE ROOF, EAVE CORBELS & VENTILATION CLERESTORY
  // =========================================================================
  // Heavy timber eave corbel frieze at PLATE_Y on front & rear
  for (let x = a - 4; x <= b + 4; x += 10) {
    fillRegion(g, x - 1, PLATE_Y - 5, d + 1, x + 1, PLATE_Y - 1, d + 5, m.timberWarm);
    fillRegion(g, x - 1, PLATE_Y - 5, c - 5, x + 1, PLATE_Y - 1, c - 1, m.timberWarm);
  }
  fillRegion(g, a - 6, PLATE_Y - 1, c - 6, b + 6, PLATE_Y + 1, d + 6, m.timberDark);

  // Steep gable roof with ridge running along X-axis (snow sheds off front & rear eaves)
  const roofHalfZ = Math.floor((d - c) / 2) + 7; // 71 cells half-span
  const roofPitch = 0.62;
  const ridgeY = PLATE_Y + Math.round(roofHalfZ * roofPitch); // y = 162

  // Left & right stepped basalt gable end-walls up to the ridge
  for (let dz = 0; dz <= roofHalfZ - 5; dz += 1) {
    const gy = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zLo = midZ - dz;
    const zHi = midZ + dz;
    fillRegion(g, a, PLATE_Y, zLo, a + 5, gy, zLo, m.basaltMid);
    fillRegion(g, a, PLATE_Y, zHi, a + 5, gy, zHi, m.basaltMid);
    fillRegion(g, b - 5, PLATE_Y, zLo, b, gy, zLo, m.basaltMid);
    fillRegion(g, b - 5, PLATE_Y, zHi, b, gy, zHi, m.basaltMid);
  }
  // Clear attic vault cleanly beneath gable slopes
  for (let dz = 0; dz <= roofHalfZ - 12; dz += 1) {
    const gy = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch) - 4;
    if (gy > PLATE_Y) {
      clearRegion(g, a + 6, PLATE_Y, midZ - dz, b - 6, gy, midZ + dz);
    }
  }
  // Exposed interior heavy timber roof tie-beams (LOD0)
  if (!isFar) {
    for (let tx = a + 24; tx <= b - 24; tx += 24) {
      fillRegion(g, tx - 1, PLATE_Y - 2, c + 6, tx + 1, PLATE_Y + 1, d - 6, m.timberDark);
      fillRegion(g, tx - 1, PLATE_Y + 2, midZ - 2, tx + 1, ridgeY - 8, midZ + 2, m.timberWarm);
    }
  }

  // Sloped slate roof planes + snow-drift cap courses
  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zSouth = midZ + dz;
    const zNorth = midZ - dz;
    fillRegion(g, a - 6, ry - 2, zSouth, b + 6, ry, zSouth, m.slateRoof);
    fillRegion(g, a - 6, ry - 2, zNorth, b + 6, ry, zNorth, m.slateRoof);
    // Snow accumulation bands along upper & mid roof slopes
    if (dz % 5 !== 4 && dz > 10) {
      fillRegion(g, a - 5, ry + 1, zSouth, b + 5, ry + 1, zSouth, m.snowCap);
      fillRegion(g, a - 5, ry + 1, zNorth, b + 5, ry + 1, zNorth, m.snowCap);
    }
  }
  // Stepped frost-trim stone verge coping on left & right gables
  for (let dz = 0; dz <= roofHalfZ; dz += 4) {
    const ry = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch) + 1;
    fillRegion(g, a - 6, ry, midZ + dz, a - 3, ry + 2, midZ + dz + 2, m.frostTrim);
    fillRegion(g, a - 6, ry, midZ - dz - 2, a - 3, ry + 2, midZ - dz, m.frostTrim);
    fillRegion(g, b + 3, ry, midZ + dz, b + 6, ry + 2, midZ + dz + 2, m.frostTrim);
    fillRegion(g, b + 3, ry, midZ - dz - 2, b + 6, ry + 2, midZ - dz, m.frostTrim);
  }
  // Forged-iron ridge spine
  fillRegion(g, a - 6, ridgeY, midZ - 2, b + 6, ridgeY + 3, midZ + 2, m.ironDark, MAT_METAL);

  // Raised Roof Ventilation Clerestory / Skylight Monitor (`屋顶通风天窗`, x = a+34..b-34)
  const monX0 = a + 34;
  const monX1 = b - 34;
  const monZ0 = midZ - 11;
  const monZ1 = midZ + 11;
  const monBaseY = ridgeY - 7;
  const monTopY = ridgeY + 12;

  fillRegion(g, monX0, monBaseY, monZ0, monX1, monTopY, monZ0 + 2, m.timberDark);
  fillRegion(g, monX0, monBaseY, monZ1 - 2, monX1, monTopY, monZ1, m.timberDark);
  fillRegion(g, monX0, monBaseY, monZ0, monX0 + 3, monTopY, monZ1, m.basaltLight);
  fillRegion(g, monX1 - 3, monBaseY, monZ0, monX1, monTopY, monZ1, m.basaltLight);
  clearRegion(g, monX0 + 4, monBaseY, monZ0 + 3, monX1 - 4, monTopY - 1, monZ1 - 3);

  // Clerestory skylight glazed bays + ventilation louvers along front & rear monitor walls
  for (let mx = monX0 + 10; mx <= monX1 - 10; mx += 14) {
    clearRegion(g, mx - 4, monBaseY + 6, monZ1 - 3, mx + 4, monTopY - 3, monZ1 + 1);
    clearRegion(g, mx - 4, monBaseY + 6, monZ0 - 1, mx + 4, monTopY - 3, monZ0 + 3);
    if (!isFar) {
      fillRegion(g, mx, monBaseY + 6, monZ1 - 1, mx, monTopY - 3, monZ1 - 1, m.ironDark, MAT_METAL);
      fillRegion(g, mx, monBaseY + 6, monZ0 + 1, mx, monTopY - 3, monZ0 + 1, m.ironDark, MAT_METAL);
    }
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 11,
      gz: monZ1 - 0.5,
      rot: [0, 0, 0],
      size: [+(9 * VS).toFixed(4), +(10 * VS).toFixed(4)],
      tint: 0xd0e8f4,
    });
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 11,
      gz: monZ0 + 0.5,
      rot: [0, 0, 0],
      size: [+(9 * VS).toFixed(4), +(10 * VS).toFixed(4)],
      tint: 0xd0e8f4,
    });
  }

  // Pitched snow-capped slate roof over the ventilation clerestory monitor
  for (let dz = 0; dz <= 13; dz += 1) {
    const my = monTopY + Math.round((13 - dz) * 0.65);
    fillRegion(g, monX0 - 3, my - 1, midZ + dz, monX1 + 3, my, midZ + dz, m.slateDark);
    fillRegion(g, monX0 - 3, my - 1, midZ - dz, monX1 + 3, my, midZ - dz, m.slateDark);
    if (dz > 2) {
      fillRegion(g, monX0 - 2, my + 1, midZ + dz, monX1 + 2, my + 1, midZ + dz, m.snowCap);
      fillRegion(g, monX0 - 2, my + 1, midZ - dz, monX1 + 2, my + 1, midZ - dz, m.snowCap);
    }
  }
  // Iron ridge finials on clerestory monitor
  fillRegion(g, monX0 - 2, monTopY + 8, midZ - 1, monX1 + 2, monTopY + 10, midZ + 1, m.ironDark, MAT_METAL);
  fillRegion(g, monX0, monTopY + 10, midZ - 1, monX0 + 1, monTopY + 18, midZ + 1, m.ironSteel, MAT_METAL);
  fillRegion(g, monX1 - 1, monTopY + 10, midZ - 1, monX1, monTopY + 18, midZ + 1, m.ironSteel, MAT_METAL);

  // =========================================================================
  // 9. GROUNDING PRUNE, INSPECT HOOK & METADATA PACKAGING
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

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
        tint: p.tint ?? 0xc4deec,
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
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? +(idx * 0.85).toFixed(2),
      })
    )
  );

  const f1Meters = +((FLOOR2_Y - GRADE) * VS).toFixed(4);
  const f2Meters = +((PLATE_Y - FLOOR2_Y) * VS).toFixed(4);
  const rmX0 = lx(a + 6);
  const rmX1 = lx(b - 6);
  const rmZ0 = lz(c + 6);
  const rmZ1 = lz(d - 6);
  const roomX = +((rmX0 + rmX1) * 0.5).toFixed(4);
  const roomZ = +((rmZ0 + rmZ1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rmX1 - rmX0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rmZ1 - rmZ0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: lx((stairX0 + stairX1) * 0.5),
    z: lz(stairZStart + TREADS),
    hx: +(((stairX1 - stairX0) * 0.5) * VS).toFixed(4),
    hz: +((TREADS * VS).toFixed(4)),
  });

  const frontDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(doorHalf * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const rearDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(c + 1),
    hx: +(rearHalf * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const dockDoorRect = Object.freeze({
    x: lx(b - 1),
    z: lz(midZ + 0.5),
    hx: +(3 * VS).toFixed(4),
    hz: +(14 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'frostgate_supply_dispatch_hall_1f',
        kind: 'expedition_armory_dispatch',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.75, f1Meters - 0.125),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([frontDoorRect, rearDoorRect, dockDoorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'frostgate_dry_armor_archery_loft_2f',
        kind: 'expedition_armory_dry_loft',
        floorId: 1,
        floorY: f1Meters,
        ceiling: Math.max(2.75, f2Meters),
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

  const fullInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    stairwell: { x0: stairX0, x1: stairX1, zStart: stairZStart, treads: TREADS },
    furnitureZones: [
      { floor: 0, x: mid + 46, z: midZ, tag: 'quartermaster_inspection_scale_desk', reservedOnly: true },
      { floor: 0, x: a + 36, z: c + 26, tag: 'heavy_siege_crate_staging_bay', reservedOnly: true },
      { floor: 1, x: mid + 28, z: c + 36, tag: 'winter_fur_cloak_and_brigandine_racks', reservedOnly: true },
      { floor: 1, x: mid + 28, z: d - 36, tag: 'warbow_and_bodkin_quiver_bins', reservedOnly: true },
    ],
  };

  const h = finish(id, g, ctx, {
    interiorMeta: fullInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.4688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.5688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.4688},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1081,"y":0.9,"z":0.1337},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1081,"y":0.9,"z":-0.5663},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1081,"y":0.9,"z":0.1337},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2928,"y":0,"z":-0.1494},"yaw":3.1416},"contactLocal":{"position":{"x":1.2928,"y":0,"z":-0.8494},"yaw":3.1416},"exitLocal":{"position":{"x":1.2928,"y":0,"z":-0.1494},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.5688]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1081,0.9,-0.5663]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2928,0,-0.8494],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.1126,12.55,10.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6201,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2458,"z":0,"hx":2.433,"hz":3.5863,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.473,"z":0,"hx":2.2058,"hz":3.5863,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0293,0,0],[1.3701,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2458,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.473,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6201,"z":0,"hx":2.0587,"hz":3.5863,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0986,"z":0,"hx":2.5802,"hz":3.5863,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.5907,0,0],[0.8085,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6201,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0986,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
  }
  return handle;
}
export const buildVisual = build;
