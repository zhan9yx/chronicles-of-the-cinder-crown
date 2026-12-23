/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_three_tier_beacon_keep.js
 * LA10 Batch B Seat 6 Dedicated Mastercraft Architecture Module:
 * `c9_cap_fg_three_tier_beacon_keep` (Three-Tier Northpass Beacon Keep / 烽火瞭望堡)
 *
 * Signature Frontier Watchkeep & Tectonic Systems:
 *  1. Deep Grounded Basalt Plinth & Corner Sloped Buttresses: 16-cell (-1.00m) solid dark-basalt
 *     foundation skirt anchoring four battered corner buttresses with iron bands and frost ledges.
 *  2. Three-Tier Stepped Tapering Fortress Body: Tier 1 garrison gatehouse (1F), Tier 2 watchmen
 *     quarters & signal-oil chamber (2F), and Tier 3 signal command tower (3F), each crowned with
 *     cantilevered stone-and-timber snow-shedding machicolation galleries and crenellated merlons.
 *  3. Four-Facade True 3D Masonry Relief: ribbed front & rear arches, stepped piers, recessed
 *     arched lancet windows with forged-iron grilles and real `glassPanes`, snow-frosted eave
 *     aprons, and four billowing crimson Ironthorn war standards (`clothParts`).
 *  4. Continuous Vertical Flue Shaft & Summit Grand Cast-Iron Brazier: true hollow masonry smoke
 *     flue rising unobstructed from the 1F fuel hearth through 2F/3F into the summit colossal
 *     cast-iron signal brazier cage with glowing ember core and vented storm baffle hood.
 *  5. Passable Three-Story Interior & Switchback Stone Stairwells: full stone floor slabs at 1F,
 *     2F, 3F, and summit beacon deck connected by three continuous interior stone staircases with
 *     framed stairwell hatches and zero blocking props.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_fg_three_tier_beacon_keep';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid basalt foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 196;
const DIM_Y = 236;
const DIM_Z = 188;

const PLAN_A = 26;
const PLAN_B = 170;
const PLAN_C = 26;
const PLAN_D = 162;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98

const FLOOR2_Y = 72; // 3.50m above ground
const FLOOR3_Y = 126; // 6.875m above ground
const DECK_Y = 176; // 10.00m summit signal deck

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: FLOOR2_Y,
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '烽火瞭望堡',
  nameEn: 'Three-Tier Northpass Beacon Keep',
  capitalKey: 'frostgate',
  buildingRole: 'beacon_watchkeep',
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  deckY: DECK_Y,
  plate: FLOOR2_Y,
  minY: ORIGIN_Y,
  doorW: 48 / 16,
  doorH: 48 / 16,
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
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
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
// stone_masonry: basalt*, frostTrim, floorStone, crimsonTrim; snow_cap: snowCap; roof_tile: slateRoof; timber_frame: timber*; forged_metal: iron*, bronzeBrass; emissive_lamp: emberGlow
function makeMaterials() {
  return {
    basaltDeep: paint('ashlar', 0x262b33),
    basaltMid: paint('ashlar', 0x39404b),
    basaltLight: paint('ashlar', 0x525b68),
    frostTrim: paint('ashlar', 0x8894a4),
    snowCap: paint('plaster', 0xdce6f0),
    slateRoof: paint('tile', 0x242d39),
    timberDark: paint('timber', 0x3a271c),
    timberBeam: paint('timber', 0x543a29),
    floorStone: paint('ashlar', 0x454c57),
    ironDark: paint('metal', 0x242931),
    ironSteel: paint('metal', 0x5c6674),
    bronzeBrass: paint('metal', 0xba8d3f),
    crimsonTrim: paint('ashlar', 0x8c1e2b),
    emberGlow: () => 0xffaa38,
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

// Recessed arched lancet window & embrasure along Z-normal walls
function stampKeepWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zFace = zWall + dirZ;
  const zProj = zWall + dirZ * 3;
  const zMid = dirZ > 0 ? zWall - 2 : zWall + 2;

  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 2, Math.max(zOut, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.frostTrim);
  fillRegion(g, cx - halfW - 2, yBase, Math.min(zFace, zProj), cx - halfW - 1, yBase + height, Math.max(zFace, zProj), m.basaltLight);
  fillRegion(g, cx + halfW + 1, yBase, Math.min(zFace, zProj), cx + halfW + 2, yBase + height, Math.max(zFace, zProj), m.basaltLight);

  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 2, zMid, m.ironDark, MAT_METAL);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMid, cx + halfW, yBase + Math.floor(height * 0.5), zMid, m.ironDark, MAT_METAL);
  }

  const stamp = wallFrame(g, dirZ > 0 ? 'front' : 'rear', zWall);
  archRing(stamp, {
    center: cx,
    spring: yBase + height - Math.max(5, halfW) - 1,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 4,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });

  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
    tint: 0xcbe5f2,
  });
}

// Recessed arched lancet window & embrasure along X-normal walls
function stampKeepWindowX(g, xWall, yBase, height, halfW, cz, dirX, m, panes, isFar) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xFace = xWall + dirX;
  const xProj = xWall + dirX * 3;
  const xMid = dirX > 0 ? xWall - 2 : xWall + 2;

  clearRegion(g, Math.min(xIn, xProj), yBase, cz - halfW, Math.max(xOut, xProj), yBase + height - 2, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 2, Math.max(xWall, xProj), yBase - 1, cz + halfW + 2, m.frostTrim);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz - halfW - 2, Math.max(xFace, xProj), yBase + height, cz - halfW - 1, m.basaltLight);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz + halfW + 1, Math.max(xFace, xProj), yBase + height, cz + halfW + 2, m.basaltLight);

  if (!isFar) {
    fillRegion(g, xMid, yBase, cz, xMid, yBase + height - 2, cz, m.ironDark, MAT_METAL);
    fillRegion(g, xMid, yBase + Math.floor(height * 0.5), cz - halfW, xMid, yBase + Math.floor(height * 0.5), cz + halfW, m.ironDark, MAT_METAL);
  }

  const stamp = wallFrame(g, dirX > 0 ? 'right' : 'left', xWall);
  archRing(stamp, {
    center: cz,
    spring: yBase + height - Math.max(5, halfW) - 1,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 4,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });

  panes.push({
    gx: xMid + 0.5,
    gy: yBase + height * 0.5,
    gz: cz + 0.5,
    rot: dirX > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
    tint: 0xcbe5f2,
  });
}

// Cantilevered stone-and-timber snow-shedding hoarding & crenellated parapet collar around a tier
function stampHoardingGallery(g, x0, x1, z0, z1, yBase, m, withRoofApron = true) {
  // Stepped stone machicolation corbels every 10 cells
  for (let x = x0; x <= x1; x += 10) {
    fillRegion(g, x - 1, yBase - 5, z1, x + 2, yBase - 3, z1 + 3, m.frostTrim);
    fillRegion(g, x - 1, yBase - 2, z1, x + 2, yBase, z1 + 5, m.basaltLight);
    fillRegion(g, x - 1, yBase - 5, z0 - 3, x + 2, yBase - 3, z0, m.frostTrim);
    fillRegion(g, x - 1, yBase - 2, z0 - 5, x + 2, yBase, z0, m.basaltLight);
  }
  for (let z = z0; z <= z1; z += 10) {
    fillRegion(g, x0 - 3, yBase - 5, z - 1, x0, yBase - 3, z + 2, m.frostTrim);
    fillRegion(g, x0 - 5, yBase - 2, z - 1, x0, yBase, z + 2, m.basaltLight);
    fillRegion(g, x1, yBase - 5, z - 1, x1 + 3, yBase - 3, z + 2, m.frostTrim);
    fillRegion(g, x1, yBase - 2, z - 1, x1 + 5, yBase, z + 2, m.basaltLight);
  }

  // Cantilevered parapet breastwork (projects +5 cells outward)
  const ox0 = x0 - 5;
  const ox1 = x1 + 5;
  const oz0 = z0 - 5;
  const oz1 = z1 + 5;
  fillRegion(g, ox0, yBase, oz0, ox1, yBase + 2, oz0 + 5, m.basaltLight);
  fillRegion(g, ox0, yBase, oz1 - 5, ox1, yBase + 2, oz1, m.basaltLight);
  fillRegion(g, ox0, yBase, oz0, ox0 + 5, yBase + 2, oz1, m.basaltLight);
  fillRegion(g, ox1 - 5, yBase, oz0, ox1, yBase + 2, oz1, m.basaltLight);

  // Breastwork wall & crenellated merlons with snow-frosted copings
  fillRegion(g, ox0, yBase + 3, oz0, ox1, yBase + 10, oz0 + 2, m.basaltMid);
  fillRegion(g, ox0, yBase + 3, oz1 - 2, ox1, yBase + 10, oz1, m.basaltMid);
  fillRegion(g, ox0, yBase + 3, oz0, ox0 + 2, yBase + 10, oz1, m.basaltMid);
  fillRegion(g, ox1 - 2, yBase + 3, oz0, ox1, yBase + 10, oz1, m.basaltMid);

  for (let x = ox0 + 2; x <= ox1 - 8; x += 12) {
    fillRegion(g, x, yBase + 11, oz0, x + 6, yBase + 15, oz0 + 2, m.basaltLight);
    fillRegion(g, x - 1, yBase + 15, oz0 - 1, x + 7, yBase + 16, oz0 + 3, m.snowCap);
    fillRegion(g, x, yBase + 11, oz1 - 2, x + 6, yBase + 15, oz1, m.basaltLight);
    fillRegion(g, x - 1, yBase + 15, oz1 - 3, x + 7, yBase + 16, oz1 + 1, m.snowCap);
  }
  for (let z = oz0 + 2; z <= oz1 - 8; z += 12) {
    fillRegion(g, ox0, yBase + 11, z, ox0 + 2, yBase + 15, z + 6, m.basaltLight);
    fillRegion(g, ox0 - 1, yBase + 15, z - 1, ox0 + 3, yBase + 16, z + 7, m.snowCap);
    fillRegion(g, ox1 - 2, yBase + 11, z, ox1, yBase + 15, z + 6, m.basaltLight);
    fillRegion(g, ox1 - 3, yBase + 15, z - 1, ox1 + 1, yBase + 16, z + 7, m.snowCap);
  }

  // Timber hoarding eave rafters & sloped snow-shedding slate pent-roof apron over the gallery
  if (withRoofApron) {
    for (let x = ox0 + 4; x <= ox1 - 4; x += 14) {
      fillRegion(g, x, yBase + 11, oz0 + 1, x + 1, yBase + 19, oz0 + 2, m.timberDark);
      fillRegion(g, x, yBase + 11, oz1 - 2, x + 1, yBase + 19, oz1 - 1, m.timberDark);
    }
    for (let z = oz0 + 4; z <= oz1 - 4; z += 14) {
      fillRegion(g, ox0 + 1, yBase + 11, z, ox0 + 2, yBase + 19, z + 1, m.timberDark);
      fillRegion(g, ox1 - 2, yBase + 11, z, ox1 - 1, yBase + 19, z + 1, m.timberDark);
    }
    for (let step = 0; step < 5; step += 1) {
      const sy = yBase + 18 + step;
      const sx0 = ox0 - 1 + step;
      const sx1 = ox1 + 1 - step;
      const sz0 = oz0 - 1 + step;
      const sz1 = oz1 + 1 - step;
      const col = step >= 3 ? m.snowCap : m.slateRoof;
      fillRegion(g, sx0, sy, sz0, sx1, sy, sz0 + 2, col);
      fillRegion(g, sx0, sy, sz1 - 2, sx1, sy, sz1, col);
      fillRegion(g, sx0, sy, sz0, sx0 + 2, sy, sz1, col);
      fillRegion(g, sx1 - 2, sy, sz0, sx1, sy, sz1, col);
    }
  }
}

// Forged-iron war-banner pole & animated crimson standard
function stampKeepBanner(g, px, yBase, pz, dirZ, m, clothRaw, phase) {
  fillRegion(g, px - 1, yBase, pz - 1, px + 2, yBase + 3, pz + 2, m.ironDark, MAT_METAL);
  fillRegion(g, px, yBase + 4, pz, px + 1, yBase + 46, pz + 1, m.ironDark, MAT_METAL);
  fillRegion(g, px - 1, yBase + 46, pz - 1, px + 2, yBase + 49, pz + 2, m.bronzeBrass, MAT_METAL);
  const armZ = pz + dirZ * 2;
  fillRegion(g, px - 5, yBase + 41, Math.min(pz, armZ), px + 6, yBase + 42, Math.max(pz, armZ), m.ironSteel, MAT_METAL);
  clothRaw.push({
    gx: px + 0.5,
    gy: yBase + 29,
    gz: armZ + dirZ * 0.6,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)],
    tint: 0x9b1c2c,
    pin: 'top',
    amplitude: 0.09,
    phase,
  });
}

function buildStaticInteriorMeta() {
  const h1 = +((FLOOR2_Y - GRADE) * VS).toFixed(4);
  const h2 = +((FLOOR3_Y - FLOOR2_Y) * VS).toFixed(4);
  const h3 = +((DECK_Y - FLOOR3_Y) * VS).toFixed(4);
  const fw = +(((PLAN_B - PLAN_A - 12) * VS).toFixed(4));
  const fd = +(((PLAN_D - PLAN_C - 12) * VS).toFixed(4));
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, h1, +(h1 + h2).toFixed(4), +(h1 + h2 + h3).toFixed(4)]),
    rooms: Object.freeze([
      'northpass_garrison_gatehouse_1f',
      'signal_oil_and_watch_quarters_2f',
      'beacon_command_chamber_3f',
      'summit_iron_brazier_deck',
    ]),
    storyHeightsMeters: Object.freeze([h1, h2, h3]),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 48 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([fw, fd]),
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

  // =========================================================================
  // 1. SOLID GROUNDED STEPPED BASALT FOUNDATION SKIRT (y = 0..16 -> minY = -1.00m)
  // =========================================================================
  fillRegion(g, a - 10, 0, c - 10, b + 10, 7, d + 12, m.basaltDeep);
  fillRegion(g, a - 6, 8, c - 6, b + 6, GRADE, d + 8, m.basaltMid);
  fillRegion(g, a - 7, GRADE - 1, c - 7, b + 7, GRADE, d + 9, m.frostTrim);

  // =========================================================================
  // 2. TIER 1: BATTERED BASALT GARRISON GATEHOUSE (y = 16..72, 144x136)
  // =========================================================================
  fillRegion(g, a, GRADE, c, b, FLOOR2_Y, c + 6, m.basaltMid);
  fillRegion(g, a, GRADE, d - 6, b, FLOOR2_Y, d, m.basaltMid);
  fillRegion(g, a, GRADE, c, a + 6, FLOOR2_Y, d, m.basaltMid);
  fillRegion(g, b - 6, GRADE, c, b, FLOOR2_Y, d, m.basaltMid);

  // 1F floor slab & 2F ceiling/floor slab
  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE + 1, d - 4, m.floorStone);
  fillRegion(g, a + 2, FLOOR2_Y - 2, c + 2, b - 2, FLOOR2_Y + 1, d - 2, m.floorStone);

  // Horizontal frost-trimmed basalt stringcourses & iron tie-bands on Tier 1
  for (const cy of [30, 50, FLOOR2_Y - 2]) {
    fillRegion(g, a - 3, cy, c - 3, b + 3, cy + 1, c + 1, m.frostTrim);
    fillRegion(g, a - 3, cy, d - 1, b + 3, cy + 1, d + 3, m.frostTrim);
    fillRegion(g, a - 3, cy, c - 3, a + 1, cy + 1, d + 3, m.frostTrim);
    fillRegion(g, b - 1, cy, c - 3, b + 3, cy + 1, d + 3, m.frostTrim);
  }
  fillRegion(g, a - 3, 51, c - 3, b + 3, 51, c - 3, m.ironDark, MAT_METAL);
  fillRegion(g, a - 3, 51, d + 3, b + 3, 51, d + 3, m.ironDark, MAT_METAL);
  fillRegion(g, a - 3, 51, c - 3, a - 3, 51, d + 3, m.ironDark, MAT_METAL);
  fillRegion(g, b + 3, 51, c - 3, b + 3, 51, d + 3, m.ironDark, MAT_METAL);

  // Four heavy sloped corner buttress bastions (y = 0..76)
  for (const [kx, kz] of [
    [a - 2, c - 2],
    [b + 2, c - 2],
    [a - 2, d + 2],
    [b + 2, d + 2],
  ]) {
    fillRegion(g, kx - 11, 0, kz - 11, kx + 11, 28, kz + 11, m.basaltDeep);
    fillRegion(g, kx - 9, 29, kz - 9, kx + 9, 52, kz + 9, m.basaltMid);
    fillRegion(g, kx - 8, 53, kz - 8, kx + 8, FLOOR2_Y + 2, kz + 8, m.basaltLight);
    fillRegion(g, kx - 10, 50, kz - 10, kx + 10, 52, kz + 10, m.ironDark, MAT_METAL);
    fillRegion(g, kx - 9, FLOOR2_Y + 1, kz - 9, kx + 9, FLOOR2_Y + 3, kz + 9, m.frostTrim);
  }

  // Four-facade Tier 1 stepped buttress piers & arched openings
  const frontStamp = wallFrame(g, 'front', d);
  const rearStamp = wallFrame(g, 'rear', c);
  const leftStamp = wallFrame(g, 'left', a);
  const rightStamp = wallFrame(g, 'right', b);

  for (const px of [48, 70, 126, 148]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }
  for (const pz of [50, 78, 108, 138]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 4, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }

  // Grand Front (+Z) Gatehouse Portal (48 cells = 3.0m clear width) & Rear (-Z) Sally-Port Arch
  clearRegion(g, mid - 24, GRADE + 2, d - 8, mid + 24, GRADE + 44, d + 4);
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 24,
    radius: 23,
    thickness: 5,
    depth: 6,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });
  if (!isFar) {
    for (let tx = mid - 18; tx <= mid + 18; tx += 4) {
      fillRegion(g, tx, GRADE + 40, d, tx + 1, GRADE + 46, d, m.ironDark, MAT_METAL);
    }
  }
  // Stepped forecourt landing at front gate
  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE - 2 + s;
    const ext = 14 - s * 3;
    fillRegion(g, mid - 28, 0, d + 1, mid + 28, sy, d + ext, m.basaltMid);
    fillRegion(g, mid - 28, sy, d + ext, mid + 28, sy, d + ext, m.frostTrim);
  }

  // Rear sally-port arch (36 cells = 2.25m clear width)
  clearRegion(g, mid - 18, GRADE + 2, c - 4, mid + 18, GRADE + 38, c + 8);
  archRing(rearStamp, {
    center: mid,
    spring: GRADE + 22,
    radius: 17,
    thickness: 4,
    depth: 6,
    stone: m.basaltLight,
    joint: m.basaltDeep,
    key: m.frostTrim,
  });

  // Tier 1 arched lancet windows on all 4 facades
  for (const wx of [59, 137]) {
    stampKeepWindowZ(g, wx, GRADE + 16, 26, 6, d, 1, m, panes, isFar);
    stampKeepWindowZ(g, wx, GRADE + 16, 26, 6, c, -1, m, panes, isFar);
  }
  for (const wz of [64, 93, 123]) {
    stampKeepWindowX(g, a, GRADE + 16, 26, 7, wz, -1, m, panes, isFar);
    stampKeepWindowX(g, b, GRADE + 16, 26, 7, wz, 1, m, panes, isFar);
  }

  // Tier 1 Cantilevered Snow-Shedding Hoarding & Crenellated Rampart Collar
  stampHoardingGallery(g, a, b, c, d, FLOOR2_Y, m, true);

  // =========================================================================
  // 3. TIER 2: TAPERED WATCHMEN QUARTERS & OIL STORE (y = 72..126, 112x104)
  // =========================================================================
  const t2x0 = 42;
  const t2x1 = 154;
  const t2z0 = 42;
  const t2z1 = 146;
  fillRegion(g, t2x0, FLOOR2_Y, t2z0, t2x1, FLOOR3_Y, t2z0 + 5, m.basaltMid);
  fillRegion(g, t2x0, FLOOR2_Y, t2z1 - 5, t2x1, FLOOR3_Y, t2z1, m.basaltMid);
  fillRegion(g, t2x0, FLOOR2_Y, t2z0, t2x0 + 5, FLOOR3_Y, t2z1, m.basaltMid);
  fillRegion(g, t2x1 - 5, FLOOR2_Y, t2z0, t2x1, FLOOR3_Y, t2z1, m.basaltMid);
  fillRegion(g, t2x0 + 2, FLOOR3_Y - 2, t2z0 + 2, t2x1 - 2, FLOOR3_Y + 1, t2z1 - 2, m.floorStone);

  // Tier 2 corner pilasters & belt band
  for (const [kx, kz] of [
    [t2x0, t2z0],
    [t2x1, t2z0],
    [t2x0, t2z1],
    [t2x1, t2z1],
  ]) {
    fillRegion(g, kx - 5, FLOOR2_Y, kz - 5, kx + 5, FLOOR3_Y, kz + 5, m.basaltLight);
    fillRegion(g, kx - 6, FLOOR2_Y + 26, kz - 6, kx + 6, FLOOR2_Y + 28, kz + 6, m.ironDark, MAT_METAL);
  }
  for (const wx of [72, 124]) {
    stampKeepWindowZ(g, wx, FLOOR2_Y + 18, 22, 6, t2z1, 1, m, panes, isFar);
    stampKeepWindowZ(g, wx, FLOOR2_Y + 18, 22, 6, t2z0, -1, m, panes, isFar);
  }
  for (const wz of [72, 116]) {
    stampKeepWindowX(g, t2x0, FLOOR2_Y + 18, 22, 6, wz, -1, m, panes, isFar);
    stampKeepWindowX(g, t2x1, FLOOR2_Y + 18, 22, 6, wz, 1, m, panes, isFar);
  }

  // Tier 2 Cantilevered Snow-Shedding Hoarding Gallery & 4 Ironthorn War Standards
  stampHoardingGallery(g, t2x0, t2x1, t2z0, t2z1, FLOOR3_Y, m, true);
  stampKeepBanner(g, t2x0 - 2, FLOOR3_Y + 3, t2z1 + 2, 1, m, clothRaw, 0.0);
  stampKeepBanner(g, t2x1 + 2, FLOOR3_Y + 3, t2z1 + 2, 1, m, clothRaw, 1.4);
  stampKeepBanner(g, t2x0 - 2, FLOOR3_Y + 3, t2z0 - 2, -1, m, clothRaw, 2.8);
  stampKeepBanner(g, t2x1 + 2, FLOOR3_Y + 3, t2z0 - 2, -1, m, clothRaw, 4.2);

  // =========================================================================
  // 4. TIER 3: SIGNAL COMMAND TOWER & SUMMIT BEACON DECK (y = 126..186, 80x72)
  // =========================================================================
  const t3x0 = 58;
  const t3x1 = 138;
  const t3z0 = 58;
  const t3z1 = 130;
  fillRegion(g, t3x0, FLOOR3_Y, t3z0, t3x1, DECK_Y, t3z0 + 5, m.basaltMid);
  fillRegion(g, t3x0, FLOOR3_Y, t3z1 - 5, t3x1, DECK_Y, t3z1, m.basaltMid);
  fillRegion(g, t3x0, FLOOR3_Y, t3z0, t3x0 + 5, DECK_Y, t3z1, m.basaltMid);
  fillRegion(g, t3x1 - 5, FLOOR3_Y, t3z0, t3x1, DECK_Y, t3z1, m.basaltMid);
  fillRegion(g, t3x0 + 2, DECK_Y - 2, t3z0 + 2, t3x1 - 2, DECK_Y + 1, t3z1 - 2, m.floorStone);

  for (const [kx, kz] of [
    [t3x0, t3z0],
    [t3x1, t3z0],
    [t3x0, t3z1],
    [t3x1, t3z1],
  ]) {
    fillRegion(g, kx - 4, FLOOR3_Y, kz - 4, kx + 4, DECK_Y + 14, kz + 4, m.basaltLight);
    fillRegion(g, kx - 5, DECK_Y + 13, kz - 5, kx + 5, DECK_Y + 15, kz + 5, m.frostTrim);
  }
  stampKeepWindowZ(g, mid, FLOOR3_Y + 14, 22, 7, t3z1, 1, m, panes, isFar);
  stampKeepWindowZ(g, mid, FLOOR3_Y + 14, 22, 7, t3z0, -1, m, panes, isFar);
  stampKeepWindowX(g, t3x0, FLOOR3_Y + 14, 22, 7, 94, -1, m, panes, isFar);
  stampKeepWindowX(g, t3x1, FLOOR3_Y + 14, 22, 7, 94, 1, m, panes, isFar);

  // Summit cantilevered crenellated parapet walk (open sky for roaring beacon!)
  stampHoardingGallery(g, t3x0, t3x1, t3z0, t3z1, DECK_Y, m, false);

  // =========================================================================
  // 5. CONTINUOUS VERTICAL SMOKE FLUE SHAFT (1F -> 2F -> 3F -> SUMMIT BRAZIER)
  // =========================================================================
  // Built cleanly at center-north (x = 92..104, z = 88..100) with real hollow 6x6 interior flue
  const flueX0 = mid - 6;
  const flueX1 = mid + 6;
  const flueZ0 = 88;
  const flueZ1 = 100;
  fillRegion(g, flueX0, GRADE + 2, flueZ0, flueX1, DECK_Y + 6, flueZ1, m.basaltDeep);
  // Carve genuine unobstructed vertical flue bore from 1F hearth (y=22) straight up through summit brazier!
  clearRegion(g, flueX0 + 3, GRADE + 6, flueZ0 + 3, flueX1 - 3, DECK_Y + 12, flueZ1 - 3);
  // 1F vaulted hearth intake opening facing south (+Z)
  clearRegion(g, flueX0 + 3, GRADE + 2, flueZ1 - 3, flueX1 - 3, GRADE + 16, flueZ1 + 1);
  fillRegion(g, flueX0 + 3, GRADE + 2, flueZ0 + 4, flueX1 - 3, GRADE + 5, flueZ1 - 4, m.emberGlow, MAT_LAMP);

  // =========================================================================
  // 6. SUMMIT COLOSSAL CAST-IRON BEACON BRAZIER CAGE & VENTED STORM HOOD (y = 176..226)
  // =========================================================================
  const bcx = mid;
  const bcz = 94;
  // Stepped octagonal-chamfered basalt & bronze fire-altar plinth
  fillRegion(g, bcx - 16, DECK_Y + 2, bcz - 16, bcx + 16, DECK_Y + 6, bcz + 16, m.basaltLight);
  fillRegion(g, bcx - 13, DECK_Y + 7, bcz - 13, bcx + 13, DECK_Y + 10, bcz + 13, m.frostTrim);
  // Keep vertical flue bore open into the iron brazier grate
  clearRegion(g, flueX0 + 3, DECK_Y + 2, flueZ0 + 3, flueX1 - 3, DECK_Y + 12, flueZ1 - 3);

  // Massive riveted cast-iron fire basket & 8 cage ribs
  fillRegion(g, bcx - 12, DECK_Y + 11, bcz - 12, bcx + 12, DECK_Y + 18, bcz + 12, m.ironDark, MAT_METAL);
  clearRegion(g, bcx - 9, DECK_Y + 13, bcz - 9, bcx + 9, DECK_Y + 20, bcz + 9);
  for (const [rx, rz] of [
    [-11, -11], [11, -11], [-11, 11], [11, 11],
    [0, -12], [0, 12], [-12, 0], [12, 0],
  ]) {
    fillRegion(g, bcx + rx - 1, DECK_Y + 11, bcz + rz - 1, bcx + rx + 1, DECK_Y + 38, bcz + rz + 1, m.ironDark, MAT_METAL);
  }
  // Iron rim collar & roaring multi-tiered signal bonfire ember core
  fillRegion(g, bcx - 13, DECK_Y + 18, bcz - 13, bcx + 13, DECK_Y + 20, bcz + 13, m.ironSteel, MAT_METAL);
  clearRegion(g, bcx - 10, DECK_Y + 18, bcz - 10, bcx + 10, DECK_Y + 20, bcz + 10);
  fillRegion(g, bcx - 8, DECK_Y + 14, bcz - 8, bcx + 8, DECK_Y + 23, bcz + 8, m.emberGlow, MAT_LAMP);
  fillRegion(g, bcx - 5, DECK_Y + 24, bcz - 5, bcx + 5, DECK_Y + 30, bcz + 5, m.emberGlow, MAT_LAMP);

  // Vented cast-iron storm-baffle canopy hood crowning the beacon cage (y = 214..228)
  for (let hy = 0; hy <= 10; hy += 1) {
    const r = 14 - hy;
    const y = DECK_Y + 38 + hy;
    fillRegion(g, bcx - r, y, bcz - r, bcx + r, y, bcz + r, hy % 3 === 0 ? m.ironSteel : m.ironDark, MAT_METAL);
    if (r >= 5) {
      clearRegion(g, bcx - r + 2, y, bcz - r + 2, bcx + r - 2, y, bcz + r - 2);
    }
  }
  fillRegion(g, bcx - 2, DECK_Y + 49, bcz - 2, bcx + 2, DECK_Y + 55, bcz + 2, m.bronzeBrass, MAT_METAL);

  // =========================================================================
  // 7. THREE CONTINUOUS INTERIOR STONE STAIRCASES (1F -> 2F -> 3F -> SUMMIT DECK)
  // =========================================================================
  // Flight 1 (1F -> 2F): west wall of Tier 1 -> emerges inside Tier 2 west corridor
  const st1X0 = t2x0 + 7;
  const st1X1 = t2x0 + 21;
  const st1Z0 = t2z0 + 18;
  const f1Treads = 28;
  clearRegion(g, st1X0, FLOOR2_Y - 3, st1Z0, st1X1, FLOOR2_Y + 4, st1Z0 + f1Treads * 2 + 8);
  for (let t = 0; t < f1Treads; t += 1) {
    const ty = GRADE + 2 + t * 2;
    const tz = st1Z0 + t * 2;
    fillRegion(g, st1X0, GRADE + 2, tz, st1X1, ty, tz + 1, m.basaltMid);
    fillRegion(g, st1X0, ty, tz, st1X1, ty, tz + 1, m.frostTrim);
  }

  // Flight 2 (2F -> 3F): east wall of Tier 2 -> emerges inside Tier 3 east corridor
  const st2X0 = t3x1 - 20;
  const st2X1 = t3x1 - 7;
  const st2Z0 = t3z0 + 10;
  const f2Treads = 27;
  clearRegion(g, st2X0, FLOOR3_Y - 3, st2Z0, st2X1, FLOOR3_Y + 4, st2Z0 + f2Treads * 2 + 6);
  for (let t = 0; t < f2Treads; t += 1) {
    const ty = FLOOR2_Y + 2 + t * 2;
    const tz = st2Z0 + t * 2;
    fillRegion(g, st2X0, FLOOR2_Y + 2, tz, st2X1, ty, tz + 1, m.basaltMid);
    fillRegion(g, st2X0, ty, tz, st2X1, ty, tz + 1, m.frostTrim);
  }

  // Flight 3 (3F -> Summit Deck): west wall of Tier 3 -> emerges on summit beacon deck
  const st3X0 = t3x0 + 7;
  const st3X1 = t3x0 + 19;
  const st3Z0 = t3z0 + 10;
  const f3Treads = 25;
  clearRegion(g, st3X0, DECK_Y - 3, st3Z0, st3X1, DECK_Y + 4, st3Z0 + f3Treads * 2 + 6);
  for (let t = 0; t < f3Treads; t += 1) {
    const ty = FLOOR3_Y + 2 + t * 2;
    const tz = st3Z0 + t * 2;
    fillRegion(g, st3X0, FLOOR3_Y + 2, tz, st3X1, ty, tz + 1, m.basaltMid);
    fillRegion(g, st3X0, ty, tz, st3X1, ty, tz + 1, m.frostTrim);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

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
        tint: p.tint ?? 0xcbe5f2,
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
        amplitude: cp.amplitude ?? 0.09,
        phase: cp.phase ?? +(idx * 1.1).toFixed(2),
      })
    )
  );

  const h1 = +((FLOOR2_Y - GRADE) * VS).toFixed(4);
  const h2 = +((FLOOR3_Y - FLOOR2_Y) * VS).toFixed(4);
  const h3 = +((DECK_Y - FLOOR3_Y) * VS).toFixed(4);

  const makeRoom = (rid, kind, floorId, floorY, ceiling, gx0, gx1, gz0, gz1, doors, stairs) => {
    const x0 = lx(gx0);
    const x1 = lx(gx1);
    const z0 = lz(gz0);
    const z1 = lz(gz1);
    return Object.freeze({
      id: rid,
      kind,
      floorId,
      floorY,
      ceiling,
      x: +((x0 + x1) * 0.5).toFixed(4),
      z: +((z0 + z1) * 0.5).toFixed(4),
      hx: +Math.max(1.4, (x1 - x0) * 0.5).toFixed(4),
      hz: +Math.max(1.4, (z1 - z0) * 0.5).toFixed(4),
      doors: Object.freeze(doors),
      windows: Object.freeze([]),
      stairs: Object.freeze(stairs),
    });
  };

  const frontDoor = Object.freeze({ x: lx(mid + 0.5), z: lz(d - 1), hx: +(24 * VS).toFixed(4), hz: +(3 * VS).toFixed(4) });
  const rearDoor = Object.freeze({ x: lx(mid + 0.5), z: lz(c + 1), hx: +(18 * VS).toFixed(4), hz: +(3 * VS).toFixed(4) });
  const sr1 = Object.freeze({ x: lx((st1X0 + st1X1) * 0.5), z: lz(st1Z0 + f1Treads), hx: +(((st1X1 - st1X0) * 0.5) * VS).toFixed(4), hz: +((f1Treads * VS).toFixed(4)) });
  const sr2 = Object.freeze({ x: lx((st2X0 + st2X1) * 0.5), z: lz(st2Z0 + f2Treads), hx: +(((st2X1 - st2X0) * 0.5) * VS).toFixed(4), hz: +((f2Treads * VS).toFixed(4)) });
  const sr3 = Object.freeze({ x: lx((st3X0 + st3X1) * 0.5), z: lz(st3Z0 + f3Treads), hx: +(((st3X1 - st3X0) * 0.5) * VS).toFixed(4), hz: +((f3Treads * VS).toFixed(4)) });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      makeRoom('northpass_garrison_gatehouse_1f', 'beacon_keep_gatehouse', 0, 0, Math.max(2.65, h1 - 0.125), a + 7, b - 7, c + 7, d - 7, [frontDoor, rearDoor], [sr1]),
      makeRoom('signal_oil_and_watch_quarters_2f', 'beacon_keep_quarters', 1, h1, Math.max(2.65, h2 - 0.125), t2x0 + 6, t2x1 - 6, t2z0 + 6, t2z1 - 6, [], [sr1, sr2]),
      makeRoom('beacon_command_chamber_3f', 'beacon_keep_command', 2, +(h1 + h2).toFixed(4), Math.max(2.65, h3 - 0.125), t3x0 + 6, t3x1 - 6, t3z0 + 6, t3z1 - 6, [], [sr2, sr3]),
    ]),
  });

  const fullInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    flueShaft: { x0: flueX0 + 3, x1: flueX1 - 3, z0: flueZ0 + 3, z1: flueZ1 - 3, y0: GRADE + 6, y1: DECK_Y + 12 },
    furnitureZones: [
      { floor: 0, x: b - 24, z: c + 26, tag: 'signal_pitch_barrel_rack', reservedOnly: true },
      { floor: 1, x: mid, z: t2z0 + 22, tag: 'watchmen_bunk_and_oil_casks', reservedOnly: true },
      { floor: 2, x: mid, z: t3z0 + 20, tag: 'northpass_spyglass_desk', reservedOnly: true },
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9619,"y":0.9,"z":0.085},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9619,"y":0.9,"z":-0.615},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9619,"y":0.9,"z":0.085},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1222,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.1222,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.1222,"y":0,"z":-0.2225},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.975]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9619,0.9,-0.615]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1222,0,-0.9225],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.4876,15.3,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.895,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1519,"z":0,"hx":1.9094,"hz":3.895,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8934,0,0],[1.1972,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9494,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1519,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.895,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.827,"z":0,"hx":2.2344,"hz":3.895,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3808,0,0],[0.7098,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2743,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.827,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
