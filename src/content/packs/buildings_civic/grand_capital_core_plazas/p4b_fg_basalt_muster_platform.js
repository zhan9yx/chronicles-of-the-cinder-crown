/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_basalt_muster_platform.js
 * LA10 Batch A Seat 1 Dedicated Mastercraft Architecture Module:
 * `c9_cap_fg_basalt_muster_platform` (Frostgate Basalt Muster Platform / 霜关检阅台)
 *
 * Signature Frontier Fortification & Tectonic Systems:
 *  1. Grounded Stepped Basalt Foundation & Corner Bastions: 14-cell (-0.875m) solid dark-basalt
 *     skirt rising into battered corner buttresses with iron-riveted strapping and frost-rimed
 *     drip ledges on all four facades.
 *  2. Passable Lower Vaulted Guardroom & Internal Stairwell: ground-floor basalt armory guardroom
 *     entered via deep ribbed front & rear arches (2.75m clear width), with an interior stone
 *     staircase ascending cleanly to the elevated muster review deck without blocking props.
 *  3. Four-Facade True 3D Masonry Relief: front and rear grand ceremonial basalt muster stairs,
 *     recessed iron-thorn shield niches, stepped buttress piers, arched lancet windows with real
 *     `glassPanes`, and heavy snow-shedding stringcourses across all four elevations.
 *  4. Cold-Proof Command Review Loggia & War-Horn Dais: elevated iron-studded review platform
 *     with crenellated battlements, colonnaded command canopy, carved war-horn stone dais, steep
 *     snow-frosted slate gable roof with braced overhanging eaves, and central iron watch spire.
 *  5. Wind-Shielded Corner Beacon Lanterns & Ironthorn War Standards: four corner bastion beacon
 *     braziers enclosed in storm-glass frames (`glassPanes`) and six tall forged-iron banner poles
 *     flying animated crimson Ironthorn standards (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake glowing glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_fg_basalt_muster_platform';
export const id = entryId;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid basalt foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 196;
const DIM_Y = 176;
const DIM_Z = 188;

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 152;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const DECK_Y = 62; // 3.00m elevated muster platform above ground datum (y=14)
const PLATE_Y = 116; // 6.375m review loggia roof eave plate
const TREADS = 24;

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
  name: '霜关检阅台',
  nameEn: 'Frostgate Basalt Muster Platform',
  capitalKey: 'frostgate',
  buildingRole: 'frontier_command',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  deckY: DECK_Y,
  plate: PLATE_Y,
  treads: TREADS,
  minY: ORIGIN_Y,
  doorW: 44 / 16,
  doorH: 48 / 16,
  groundOffsetY: 0,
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

function makeMaterials() {
  return {
    // semantic: stone (deep Frostgate basalt plinth skirt)
    basaltDeep: paint('ashlar', 0x282d35),
    // semantic: ashlar (fortified basalt bastion masonry)
    basaltMid: paint('ashlar', 0x3a414c),
    // semantic: ashlar (dressed light basalt relief piers)
    basaltLight: paint('ashlar', 0x525b69),
    // semantic: stone (frost-rimed drip ledges & cornice trim)
    frostTrim: paint('ashlar', 0x8894a3),
    // semantic: plaster (packed winter snow eaves)
    snowCap: paint('plaster', 0xdce6f0),
    // semantic: tile (steep Frostgate slate gable tiles)
    slateRoof: paint('tile', 0x252e3a),
    // semantic: tile (dark slate ridge & parapet tiles)
    slateDark: paint('tile', 0x1b222c),
    // semantic: timber (heavy dark larch canopy beams)
    timberDark: paint('timber', 0x3a281d),
    // semantic: timber (seasoned larch decking & bracing)
    timberWarm: paint('timber', 0x563c2a),
    // semantic: stone (muster deck basalt paving)
    floorStone: paint('ashlar', 0x464d58),
    // semantic: forged_metal (iron-riveted strapping & watch spire)
    ironDark: paint('metal', 0x262b33),
    // semantic: iron (steel crenellation studs & fittings)
    ironSteel: paint('metal', 0x5d6775),
    // semantic: brass (bronze war-horn & heraldic bosses)
    bronzeBrass: paint('metal', 0xb88c3e),
    // semantic: fabric (crimson Ironthorn heraldic trim)
    crimsonTrim: paint('silk', 0x8a202c),
    // semantic: emissive_rune (corner beacon brazier embers)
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

// Recessed arched shield-crest & lancet window bay along Z-normal walls
function stampBasaltArchBayZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zFace = zWall + dirZ;
  const zProj = zWall + dirZ * 3;

  // Deep recessed masonry embrasure + stepped sill & hood corbel
  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 2, Math.max(zOut, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.frostTrim);
  fillRegion(g, cx - halfW - 2, yBase, Math.min(zFace, zProj), cx - halfW - 1, yBase + height, Math.max(zFace, zProj), m.basaltLight);
  fillRegion(g, cx + halfW + 1, yBase, Math.min(zFace, zProj), cx + halfW + 2, yBase + height, Math.max(zFace, zProj), m.basaltLight);

  // Forged-iron lancet grille + crimson heraldic shield boss at sill
  const zMid = dirZ > 0 ? zWall - 2 : zWall + 2;
  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 2, zMid, m.ironDark, MAT_METAL);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMid, cx + halfW, yBase + Math.floor(height * 0.5), zMid, m.ironDark, MAT_METAL);
    fillRegion(g, cx - 2, yBase - 6, Math.min(zFace, zProj), cx + 2, yBase - 3, Math.max(zFace, zProj), m.crimsonTrim);
    fillRegion(g, cx, yBase - 5, zProj, cx, yBase - 4, zProj, m.bronzeBrass, MAT_METAL);
  }

  // Real architectural arch ring crowning the bay
  const stamp = wallFrame(g, dirZ > 0 ? 'front' : 'rear', zWall);
  archRing(stamp, {
    center: cx,
    spring: yBase + height - halfW - 2,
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
    tint: 0xc8e4f0,
  });
}

// Recessed arched shield-crest & lancet window bay along X-normal walls
function stampBasaltArchBayX(g, xWall, yBase, height, halfW, cz, dirX, m, panes, isFar) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xFace = xWall + dirX;
  const xProj = xWall + dirX * 3;

  clearRegion(g, Math.min(xIn, xProj), yBase, cz - halfW, Math.max(xOut, xProj), yBase + height - 2, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 2, Math.max(xWall, xProj), yBase - 1, cz + halfW + 2, m.frostTrim);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz - halfW - 2, Math.max(xFace, xProj), yBase + height, cz - halfW - 1, m.basaltLight);
  fillRegion(g, Math.min(xFace, xProj), yBase, cz + halfW + 1, Math.max(xFace, xProj), yBase + height, cz + halfW + 2, m.basaltLight);

  const xMid = dirX > 0 ? xWall - 2 : xWall + 2;
  if (!isFar) {
    fillRegion(g, xMid, yBase, cz, xMid, yBase + height - 2, cz, m.ironDark, MAT_METAL);
    fillRegion(g, xMid, yBase + Math.floor(height * 0.5), cz - halfW, xMid, yBase + Math.floor(height * 0.5), cz + halfW, m.ironDark, MAT_METAL);
    fillRegion(g, Math.min(xFace, xProj), yBase - 6, cz - 2, Math.max(xFace, xProj), yBase - 3, cz + 2, m.crimsonTrim);
    fillRegion(g, xProj, yBase - 5, cz, xProj, yBase - 4, cz, m.bronzeBrass, MAT_METAL);
  }

  const stamp = wallFrame(g, dirX > 0 ? 'right' : 'left', xWall);
  archRing(stamp, {
    center: cz,
    spring: yBase + height - halfW - 2,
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
    tint: 0xc8e4f0,
  });
}

// Corner storm-glass beacon lantern brazier mounted atop bastion turret
function stampBeaconLantern(g, cx, yBase, cz, m, panes, isFar) {
  // Stepped iron-banded basalt pedestal
  fillRegion(g, cx - 6, yBase, cz - 6, cx + 6, yBase + 3, cz + 6, m.basaltDeep);
  fillRegion(g, cx - 5, yBase + 4, cz - 5, cx + 5, yBase + 6, cz + 5, m.frostTrim);
  // Forged-iron brazier bowl & 4 corner lantern mullions
  fillRegion(g, cx - 4, yBase + 7, cz - 4, cx + 4, yBase + 9, cz + 4, m.ironDark, MAT_METAL);
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      fillRegion(g, cx + sx, yBase + 10, cz + sz, cx + sx, yBase + 20, cz + sz, m.ironDark, MAT_METAL);
    }
  }
  // Glowing ember core inside storm-glass cage
  fillRegion(g, cx - 2, yBase + 10, cz - 2, cx + 2, yBase + 15, cz + 2, m.emberGlow, MAT_LAMP);
  // Stepped iron storm hood & finial
  fillRegion(g, cx - 5, yBase + 21, cz - 5, cx + 5, yBase + 22, cz + 5, m.ironDark, MAT_METAL);
  fillRegion(g, cx - 3, yBase + 23, cz - 3, cx + 3, yBase + 24, cz + 3, m.ironSteel, MAT_METAL);
  fillRegion(g, cx - 1, yBase + 25, cz - 1, cx + 1, yBase + 27, cz + 1, m.bronzeBrass, MAT_METAL);

  if (!isFar) {
    const paneW = +(7 * VS).toFixed(4);
    const paneH = +(10 * VS).toFixed(4);
    const py = yBase + 15;
    panes.push(
      { gx: cx + 0.5, gy: py, gz: cz + 4.2, rot: [0, 0, 0], size: [paneW, paneH], tint: 0xffdf9e },
      { gx: cx + 0.5, gy: py, gz: cz - 3.2, rot: [0, Math.PI, 0], size: [paneW, paneH], tint: 0xffdf9e },
      { gx: cx + 4.2, gy: py, gz: cz + 0.5, rot: [0, Math.PI * 0.5, 0], size: [paneW, paneH], tint: 0xffdf9e },
      { gx: cx - 3.2, gy: py, gz: cz + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [paneW, paneH], tint: 0xffdf9e }
    );
  }
}

// Forged-iron war-banner pole with crossbar & animated crimson clothPart
function stampWarBannerPole(g, px, yBase, pz, dirZ, m, clothRaw, phase) {
  fillRegion(g, px - 2, yBase, pz - 2, px + 2, yBase + 3, pz + 2, m.ironDark, MAT_METAL);
  fillRegion(g, px, yBase + 4, pz, px + 1, yBase + 54, pz + 1, m.ironDark, MAT_METAL);
  fillRegion(g, px - 1, yBase + 54, pz - 1, px + 2, yBase + 57, pz + 2, m.bronzeBrass, MAT_METAL);
  // Horizontal banner crossbar projecting outward
  const armZ = pz + dirZ * 2;
  fillRegion(g, px - 6, yBase + 48, Math.min(pz, armZ), px + 7, yBase + 49, Math.max(pz, armZ), m.ironSteel, MAT_METAL);
  clothRaw.push({
    gx: px + 0.5,
    gy: yBase + 34,
    gz: armZ + dirZ * 0.6,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [+(12 * VS).toFixed(4), +(26 * VS).toFixed(4)],
    tint: 0x9b1c2c,
    pin: 'top',
    amplitude: 0.08,
    phase,
  });
}

function buildStaticInteriorMeta() {
  const deckMeters = +((DECK_Y - GRADE) * VS).toFixed(4);
  const canopyMeters = +((PLATE_Y - DECK_Y) * VS).toFixed(4);
  const roomHx = +(((PLAN_B - PLAN_A - 12) * 0.5) * VS).toFixed(4);
  const roomHz = +(((PLAN_D - PLAN_C - 12) * 0.5) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, deckMeters]),
    rooms: Object.freeze([
      'frostgate_basalt_guardroom_1f',
      'frostgate_muster_review_deck_2f',
      'frostgate_warhorn_command_loggia',
    ]),
    storyHeightsMeters: Object.freeze([deckMeters, canopyMeters]),
    doorClearanceMeters: Object.freeze({ width: 44 / 16, height: 48 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([+(roomHx * 2).toFixed(4), +(roomHz * 2).toFixed(4)]),
  });
}

export const interiorMeta = buildStaticInteriorMeta();

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx ?? {}) : (idOrCtx ?? {});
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
  // 1. SOLID GROUNDED STEPPED BASALT FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 8, 0, c - 8, b + 8, 6, d + 10, m.basaltDeep);
  fillRegion(g, a - 5, 7, c - 5, b + 5, GRADE, d + 7, m.basaltMid);
  fillRegion(g, a - 6, GRADE - 1, c - 6, b + 6, GRADE, d + 8, m.frostTrim);

  // =========================================================================
  // 2. LOWER LEVEL: VAULTED BASALT GUARDROOM SHELL (y = 14..62)
  // =========================================================================
  // Perimeter walls (6 cells thick for deep tectonic reveals & arrow-slit bays)
  fillRegion(g, a, GRADE, c, b, DECK_Y, c + 5, m.basaltMid); // rear (-Z)
  fillRegion(g, a, GRADE, d - 5, b, DECK_Y, d, m.basaltMid); // front (+Z)
  fillRegion(g, a, GRADE, c, a + 5, DECK_Y, d, m.basaltMid); // left (-X)
  fillRegion(g, b - 5, GRADE, c, b, DECK_Y, d, m.basaltMid); // right (+X)

  // Ground floor stone pavement & elevated muster deck slab (y = 60..63)
  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE + 1, d - 4, m.floorStone);
  fillRegion(g, a - 2, DECK_Y - 2, c - 2, b + 2, DECK_Y + 1, d + 2, m.basaltLight);
  fillRegion(g, a + 2, DECK_Y + 1, c + 2, b - 2, DECK_Y + 1, d - 2, m.floorStone);

  // Heavy iron-riveted horizontal basalt belt courses & snow-shedding drip ledges (all 4 faces)
  for (const cy of [26, 44, DECK_Y - 1, DECK_Y + 2]) {
    fillRegion(g, a - 3, cy, c - 3, b + 3, cy + 1, c + 1, m.frostTrim);
    fillRegion(g, a - 3, cy, d - 1, b + 3, cy + 1, d + 3, m.frostTrim);
    fillRegion(g, a - 3, cy, c - 3, a + 1, cy + 1, d + 3, m.frostTrim);
    fillRegion(g, b - 1, cy, c - 3, b + 3, cy + 1, d + 3, m.frostTrim);
  }
  // Iron tie-rod rivet bands along the middle belt course
  fillRegion(g, a - 3, 45, c - 3, b + 3, 45, c - 3, m.ironDark, MAT_METAL);
  fillRegion(g, a - 3, 45, d + 3, b + 3, 45, d + 3, m.ironDark, MAT_METAL);
  fillRegion(g, a - 3, 45, c - 3, a - 3, 45, d + 3, m.ironDark, MAT_METAL);
  fillRegion(g, b + 3, 45, c - 3, b + 3, 45, d + 3, m.ironDark, MAT_METAL);

  // =========================================================================
  // 3. FOUR MASSIVE CORNER BATTERED BASTION BUTTRESSES (y = 0..86)
  // =========================================================================
  const corners = [
    [a - 2, c - 2],
    [b + 2, c - 2],
    [a - 2, d + 2],
    [b + 2, d + 2],
  ];
  for (const [kx, kz] of corners) {
    fillRegion(g, kx - 10, 0, kz - 10, kx + 10, 26, kz + 10, m.basaltDeep);
    fillRegion(g, kx - 9, 27, kz - 9, kx + 9, DECK_Y + 1, kz + 9, m.basaltMid);
    fillRegion(g, kx - 10, DECK_Y + 1, kz - 10, kx + 10, DECK_Y + 3, kz + 10, m.frostTrim);
    // Upper corner bastion parapet turret rising to y = 82
    fillRegion(g, kx - 8, DECK_Y + 4, kz - 8, kx + 8, 80, kz + 8, m.basaltMid);
    fillRegion(g, kx - 9, 79, kz - 9, kx + 9, 81, kz + 9, m.frostTrim);
    // Iron bastion corner bands
    fillRegion(g, kx - 9, 44, kz - 9, kx + 9, 46, kz + 9, m.ironDark, MAT_METAL);
    fillRegion(g, kx - 9, 72, kz - 9, kx + 9, 73, kz + 9, m.ironDark, MAT_METAL);
    // Wind-shielded beacon lantern brazier on every bastion corner
    stampBeaconLantern(g, kx, 82, kz, m, panes, isFar);
  }

  // =========================================================================
  // 4. FOUR-FACADE STEPPED BUTTRESS PIERS, ARCHED PORTALS & SHIELD LANCET BAYS
  // =========================================================================
  const frontStamp = wallFrame(g, 'front', d);
  const rearStamp = wallFrame(g, 'rear', c);
  const leftStamp = wallFrame(g, 'left', a);
  const rightStamp = wallFrame(g, 'right', b);

  // Front & Rear stepped buttress piers flanking the grand central portals & wing bays
  for (const px of [48, 72, 124, 148]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }
  // Left & Right stepped buttress piers dividing each flank into 3 vaulted bays
  for (const pz of [46, 74, 102, 130]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.basaltLight, trim: m.frostTrim });
  }

  // Grand Front (+Z) & Rear (-Z) Passable Guardroom Portals (44 cells wide = 2.75m, 42 cells high = 2.625m clear)
  for (const [zWall, dirZ, stamp] of [
    [d, 1, frontStamp],
    [c, -1, rearStamp],
  ]) {
    const zClear0 = dirZ > 0 ? zWall - 7 : zWall - 4;
    const zClear1 = dirZ > 0 ? zWall + 4 : zWall + 7;
    clearRegion(g, mid - 22, GRADE + 2, zClear0, mid + 22, GRADE + 42, zClear1);
    archRing(stamp, {
      center: mid,
      spring: GRADE + 24,
      radius: 21,
      thickness: 5,
      depth: 6,
      stone: m.basaltLight,
      joint: m.basaltDeep,
      key: m.frostTrim,
    });
    // Iron-thorn portcullis teeth raised at arch crown (never blocks walking clearance)
    if (!isFar) {
      for (let tx = mid - 16; tx <= mid + 16; tx += 4) {
        fillRegion(g, tx, GRADE + 38, zWall, tx + 1, GRADE + 44, zWall, m.ironDark, MAT_METAL);
      }
    }
    // Flanking recessed arched shield & lancet window bays on front & rear wings
    for (const bx of [60, 136]) {
      stampBasaltArchBayZ(g, bx, GRADE + 14, 24, 6, zWall, dirZ, m, panes, isFar);
    }
  }

  // Left (-X) & Right (+X) 3 Rhythmic Vaulted Shield & Lancet Bays per flank
  for (const bz of [60, 88, 116]) {
    stampBasaltArchBayX(g, a, GRADE + 14, 24, 7, bz, -1, m, panes, isFar);
    stampBasaltArchBayX(g, b, GRADE + 14, 24, 7, bz, 1, m, panes, isFar);
  }

  // Front (+Z) & Rear (-Z) Ceremonial Basalt Forecourt Steps leading up to the portals
  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE - 2 + s;
    const ext = 14 - s * 3;
    fillRegion(g, mid - 26, 0, d + 1, mid + 26, sy, d + ext, m.basaltMid);
    fillRegion(g, mid - 26, sy, d + ext, mid + 26, sy, d + ext, m.frostTrim);
    fillRegion(g, mid - 26, 0, c - ext, mid + 26, sy, c - 1, m.basaltMid);
    fillRegion(g, mid - 26, sy, c - ext, mid + 26, sy, c - ext, m.frostTrim);
  }

  // =========================================================================
  // 5. INTERIOR STONE STAIRCASE (1F GUARDROOM -> 2F MUSTER REVIEW DECK)
  //    Even-aligned gentle slope: rise = 2, run = 4 (26.6 deg), width = 16 voxels (1.0m)
  //    Positioned at z = 116..131 (completely clear of 2F colonnade piers z <= 108 and 1F portals)
  // =========================================================================
  const stairX0 = 48;
  const stairRun = 4;
  const stairX1 = stairX0 + TREADS * stairRun - 1; // 143
  const stairZ0 = 116;
  const stairZ1 = 131; // 16 voxels wide
  const stairZStart = stairZ0;

  // Clear full stairwell opening & 1F approach / 2F upper exit
  clearRegion(g, stairX0 - 16, GRADE + 2, stairZ0, stairX0 - 1, DECK_Y - 3, stairZ1 + 8);
  clearRegion(g, stairX0, DECK_Y - 3, stairZ0, stairX1, PLATE_Y - 1, stairZ1);
  clearRegion(g, stairX1 + 1, DECK_Y + 2, stairZ0 - 4, stairX1 + 20, PLATE_Y - 1, stairZ1 + 6);

  // Carve 24 even-aligned basalt treads rising from 1F pavement top (15) -> 2F deck top (63)
  for (let t = 0; t < TREADS; t += 1) {
    const ty = GRADE + 1 + (t + 1) * 2; // 17, 19, ..., 63 (exact odd parity -> 1-cell rise at LOD1)
    const tx0 = stairX0 + t * stairRun;
    const tx1 = tx0 + stairRun - 1;
    fillRegion(g, tx0, GRADE + 2, stairZ0, tx1, ty, stairZ1, m.basaltMid);
    fillRegion(g, tx0, ty - 1, stairZ0, tx1, ty, stairZ1, m.frostTrim);
    clearRegion(g, tx0, ty + 1, stairZ0, tx1, Math.min(PLATE_Y - 1, ty + 48), stairZ1);
  }
  // Protective stone balustrade along north, south & west open edges of the 2F stairwell hatch (leaving east exit x >= 144 wide open)
  fillRegion(g, stairX0 - 2, DECK_Y + 2, stairZ0 - 2, stairX1 - 4, DECK_Y + 12, stairZ0 - 1, m.basaltLight);
  fillRegion(g, stairX0 - 2, DECK_Y + 2, stairZ1 + 1, stairX1 - 4, DECK_Y + 12, stairZ1 + 2, m.basaltLight);
  fillRegion(g, stairX0 - 2, DECK_Y + 2, stairZ0 - 2, stairX0 - 1, DECK_Y + 12, stairZ1 + 2, m.basaltLight);

  // =========================================================================
  // 6. UPPER LEVEL: CRENELLATED REVIEW PARAPETS & COMMAND LOGGIA CANOPY (y = 62..118)
  // =========================================================================
  // Perimeter crenellated basalt battlements on all 4 sides of the review platform
  fillRegion(g, a + 7, DECK_Y + 2, d - 3, b - 7, DECK_Y + 13, d + 1, m.basaltMid);
  fillRegion(g, a + 7, DECK_Y + 2, c - 1, b - 7, DECK_Y + 13, c + 3, m.basaltMid);
  fillRegion(g, a - 1, DECK_Y + 2, c + 7, a + 3, DECK_Y + 13, d - 7, m.basaltMid);
  fillRegion(g, b - 3, DECK_Y + 2, c + 7, b + 1, DECK_Y + 13, d - 7, m.basaltMid);

  // Carved merlon crenellations & frost coping stones along all 4 parapets
  for (let mx = a + 10; mx <= b - 14; mx += 12) {
    fillRegion(g, mx, DECK_Y + 14, d - 3, mx + 6, DECK_Y + 19, d + 1, m.basaltLight);
    fillRegion(g, mx - 1, DECK_Y + 19, d - 4, mx + 7, DECK_Y + 20, d + 2, m.frostTrim);
    fillRegion(g, mx, DECK_Y + 14, c - 1, mx + 6, DECK_Y + 19, c + 3, m.basaltLight);
    fillRegion(g, mx - 1, DECK_Y + 19, c - 2, mx + 7, DECK_Y + 20, c + 4, m.frostTrim);
  }
  for (let mz = c + 12; mz <= d - 16; mz += 12) {
    fillRegion(g, a - 1, DECK_Y + 14, mz, a + 3, DECK_Y + 19, mz + 6, m.basaltLight);
    fillRegion(g, a - 2, DECK_Y + 19, mz - 1, a + 4, DECK_Y + 20, mz + 7, m.frostTrim);
    fillRegion(g, b - 3, DECK_Y + 14, mz, b + 1, DECK_Y + 19, mz + 6, m.basaltLight);
    fillRegion(g, b - 4, DECK_Y + 19, mz - 1, b + 2, DECK_Y + 20, mz + 7, m.frostTrim);
  }

  // Front central protruding Commander's Review Rostrum Balcony (+Z = d+1..d+10, y = 62..80)
  fillRegion(g, mid - 20, DECK_Y - 6, d + 1, mid + 20, DECK_Y + 1, d + 10, m.basaltDeep);
  fillRegion(g, mid - 22, DECK_Y + 1, d + 1, mid + 22, DECK_Y + 2, d + 11, m.frostTrim);
  fillRegion(g, mid - 20, DECK_Y + 3, d + 8, mid + 20, DECK_Y + 15, d + 10, m.basaltMid);
  fillRegion(g, mid - 21, DECK_Y + 15, d + 7, mid + 21, DECK_Y + 17, d + 11, m.frostTrim);
  // Crimson Ironthorn heraldic plaque on front rostrum apron
  fillRegion(g, mid - 12, DECK_Y + 5, d + 11, mid + 12, DECK_Y + 13, d + 12, m.crimsonTrim);
  fillRegion(g, mid - 4, DECK_Y + 7, d + 12, mid + 4, DECK_Y + 11, d + 13, m.bronzeBrass, MAT_METAL);
  // Clear central walkway into the rostrum balcony
  clearRegion(g, mid - 16, DECK_Y + 2, d - 4, mid + 16, DECK_Y + 22, d + 7);

  // Carved War-Horn Stone Dais (号角石座) positioned in center-north of review deck
  fillRegion(g, mid - 18, DECK_Y + 2, c + 24, mid + 18, DECK_Y + 6, c + 50, m.basaltLight);
  fillRegion(g, mid - 14, DECK_Y + 7, c + 27, mid + 14, DECK_Y + 10, c + 46, m.frostTrim);
  // Twin bronze frontier war-horn plinth pedestals flanking the dais
  for (const hx of [mid - 11, mid + 11]) {
    fillRegion(g, hx - 2, DECK_Y + 11, c + 35, hx + 2, DECK_Y + 20, c + 39, m.basaltDeep);
    fillRegion(g, hx - 3, DECK_Y + 21, c + 34, hx + 3, DECK_Y + 24, c + 40, m.bronzeBrass, MAT_METAL);
  }

  // =========================================================================
  // 7. COLD-PROOF COLONNADED COMMAND REVIEW LOGGIA & STEEP SLATE ROOF (y = 62..168)
  // =========================================================================
  const logX0 = a + 10;
  const logX1 = b - 10;
  const logZ0 = c + 6;
  const logZ1 = c + 84;
  const pierXs = [logX0 + 4, mid - 24, mid + 24, logX1 - 4];
  const pierZs = [logZ0 + 4, logZ0 + 40, logZ1 - 4];

  // Heavy iron-banded basalt colonnade piers around perimeter of command loggia
  for (const px of pierXs) {
    for (const pz of pierZs) {
      if (px !== logX0 + 4 && px !== logX1 - 4 && pz === logZ0 + 40) continue;
      fillRegion(g, px - 4, DECK_Y + 2, pz - 4, px + 4, DECK_Y + 6, pz + 4, m.frostTrim);
      fillRegion(g, px - 3, DECK_Y + 7, pz - 3, px + 3, PLATE_Y - 6, pz + 3, m.basaltMid);
      fillRegion(g, px - 4, DECK_Y + 28, pz - 4, px + 4, DECK_Y + 30, pz + 4, m.ironDark, MAT_METAL);
      fillRegion(g, px - 5, PLATE_Y - 5, pz - 5, px + 5, PLATE_Y, pz + 5, m.frostTrim);
    }
  }

  // Upper perimeter architrave beam & timber roof truss ring at PLATE_Y
  fillRegion(g, logX0 - 2, PLATE_Y - 4, logZ0 - 2, logX1 + 2, PLATE_Y + 2, logZ0 + 6, m.basaltLight);
  fillRegion(g, logX0 - 2, PLATE_Y - 4, logZ1 - 6, logX1 + 2, PLATE_Y + 2, logZ1 + 2, m.basaltLight);
  fillRegion(g, logX0 - 2, PLATE_Y - 4, logZ0 - 2, logX0 + 6, PLATE_Y + 2, logZ1 + 2, m.basaltLight);
  fillRegion(g, logX1 - 6, PLATE_Y - 4, logZ0 - 2, logX1 + 2, PLATE_Y + 2, logZ1 + 2, m.basaltLight);
  // Decorative timber knee-braces under overhanging eaves
  for (const px of pierXs) {
    fillRegion(g, px - 2, PLATE_Y - 12, logZ1 + 2, px + 2, PLATE_Y - 3, logZ1 + 6, m.timberDark);
    fillRegion(g, px - 2, PLATE_Y - 12, logZ0 - 6, px + 2, PLATE_Y - 3, logZ0 - 2, m.timberDark);
  }
  for (const pz of pierZs) {
    fillRegion(g, logX0 - 6, PLATE_Y - 12, pz - 2, logX0 - 2, PLATE_Y - 3, pz + 2, m.timberDark);
    fillRegion(g, logX1 + 2, PLATE_Y - 12, pz - 2, logX1 + 6, PLATE_Y - 3, pz + 2, m.timberDark);
  }

  // Steep Frostgate Snow-Shedding Hip-Gable Slate Roof (y = PLATE_Y .. 154) with snow-frosted ridge
  const roofH = 38;
  const rx0 = logX0 - 8;
  const rx1 = logX1 + 8;
  const rz0 = logZ0 - 8;
  const rz1 = logZ1 + 8;
  for (let ry = 0; ry <= roofH; ry += 1) {
    const insetZ = Math.round(ry * 1.15);
    const insetX = Math.round(ry * 0.45);
    const curZ0 = rz0 + insetZ;
    const curZ1 = rz1 - insetZ;
    const curX0 = rx0 + insetX;
    const curX1 = rx1 - insetX;
    if (curZ0 > curZ1 || curX0 > curX1) break;
    const y = PLATE_Y + ry;
    const col = ry >= roofH - 4 ? m.snowCap : ry % 9 === 0 ? m.slateDark : m.slateRoof;
    // Outer roof shell (4 cells thick so roof underside stays clean & hollow)
    fillRegion(g, curX0, y, curZ0, curX1, y, Math.min(curZ1, curZ0 + 3), col);
    fillRegion(g, curX0, y, Math.max(curZ0, curZ1 - 3), curX1, y, curZ1, col);
    fillRegion(g, curX0, y, curZ0, Math.min(curX1, curX0 + 3), y, curZ1, col);
    fillRegion(g, Math.max(curX0, curX1 - 3), y, curZ0, curX1, y, curZ1, col);
    if (curZ1 - curZ0 <= 6) {
      fillRegion(g, curX0, y, curZ0, curX1, y, curZ1, m.snowCap);
    }
  }
  // Iron roof ridge crest & central frontier war-horn watch spire (y = 148..171)
  const ridgeZ = Math.floor((rz0 + rz1) * 0.5);
  fillRegion(g, rx0 + 18, PLATE_Y + roofH - 2, ridgeZ - 2, rx1 - 18, PLATE_Y + roofH + 2, ridgeZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, mid - 8, PLATE_Y + roofH - 4, ridgeZ - 8, mid + 8, PLATE_Y + roofH + 8, ridgeZ + 8, m.basaltMid);
  fillRegion(g, mid - 6, PLATE_Y + roofH + 9, ridgeZ - 6, mid + 6, PLATE_Y + roofH + 14, ridgeZ + 6, m.ironDark, MAT_METAL);
  fillRegion(g, mid - 2, PLATE_Y + roofH + 15, ridgeZ - 2, mid + 2, PLATE_Y + roofH + 23, ridgeZ + 2, m.bronzeBrass, MAT_METAL);

  // =========================================================================
  // 8. SIX FORGED-IRON WAR-BANNER POLES WITH ANIMATED CRIMSON STANDARDS (clothParts)
  // =========================================================================
  const bannerSpecs = [
    [a + 12, DECK_Y + 2, d - 2, 1, 0.0],
    [b - 12, DECK_Y + 2, d - 2, 1, 0.9],
    [mid - 26, DECK_Y + 2, d + 4, 1, 1.8],
    [mid + 26, DECK_Y + 2, d + 4, 1, 2.7],
    [a + 12, DECK_Y + 2, c + 2, -1, 3.6],
    [b - 12, DECK_Y + 2, c + 2, -1, 4.5],
  ];
  for (const [bx, by, bz, dirZ, ph] of bannerSpecs) {
    stampWarBannerPole(g, bx, by, bz, dirZ, m, clothRaw, ph);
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
        tint: p.tint ?? 0xc8e4f0,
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

  const deckMeters = +((DECK_Y - GRADE) * VS).toFixed(4);
  const canopyMeters = +((PLATE_Y - DECK_Y) * VS).toFixed(4);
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
    z: lz((stairZ0 + stairZ1) * 0.5),
    hx: +(((stairX1 - stairX0 + 1) * 0.5) * VS).toFixed(4),
    hz: +(((stairZ1 - stairZ0 + 1) * 0.5) * VS).toFixed(4),
  });

  const frontDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(22 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const rearDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(c + 1),
    hx: +(22 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'frostgate_basalt_guardroom_1f',
        kind: 'frontier_armory_guardroom',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, deckMeters - 0.125),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([frontDoorRect, rearDoorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'frostgate_muster_review_deck_2f',
        kind: 'frontier_muster_deck',
        floorId: 1,
        floorY: deckMeters,
        ceiling: Math.max(2.65, canopyMeters),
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
      { floor: 0, x: b - 24, z: c + 24, tag: 'basalt_weapon_rack_bay', reservedOnly: true },
      { floor: 0, x: b - 24, z: d - 28, tag: 'frontier_duty_ledger_table', reservedOnly: true },
      { floor: 1, x: mid, z: c + 36, tag: 'warhorn_command_dais', reservedOnly: true },
    ],
  };

  const h = finish(resolvedId, g, ctx, {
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

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,11,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.092,0,-2.159],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.092,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.159],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":3.8375,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.2655,"z":-1.7752,"hx":2.072,"hz":2.0623,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.2655,"z":2.0823,"hx":2.072,"hz":1.7553,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":3.8375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.2655,"z":0,"hx":2.072,"hz":3.8375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.7447,0,-1.7752],[1.0223,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.2655,0,-0.5378],[2.2655,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.7447,4.2,0],[1.0223,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.092,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.2655,0,-1.7752]},{"id":"target_f0_armory_store","kind":"room","at":[2.2655,0,2.0823]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.092,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.2655,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-2.159,"hx":4.3375,"hz":1.6785,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-2.3523,"z":1.6985,"hx":1.9853,"hz":2.139,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.0053,"z":1.6985,"hx":2.3323,"hz":2.139,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-2.159,"hx":4.3375,"hz":1.6785,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.6985,"hx":4.3375,"hz":2.139,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-2.3523,0,-1.1519],[-2.3523,0,0.4151]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-1.1611,0,1.6985],[0.6059,0,1.6985]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,4.2,-1.1519],[0,4.2,0.4151]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-2.159]},{"id":"target_f0_guard_room","kind":"room","at":[-2.3523,0,1.6985]},{"id":"target_f0_armory_store","kind":"room","at":[2.0053,0,1.6985]},{"id":"target_f1_watch_deck","kind":"room","at":[0,4.2,-2.159]},{"id":"target_f1_captain_office","kind":"room","at":[0,4.2,1.6985]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.6563},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9731,"y":0.9,"z":0.1112},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9731,"y":0.9,"z":-0.5888},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9731,"y":0.9,"z":0.1112},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.1831},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.8831},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.1831},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.7563]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9731,0.9,-0.5888]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.8831],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
