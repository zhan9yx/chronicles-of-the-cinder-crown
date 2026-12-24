/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_deepwell_outpost_stockade.js
 * LA16 Batch A Seat 1 Dedicated Mastercraft Architecture Module:
 * `c9_blp_deepwell_outpost_stockade` (Deepwell Outpost Palisade Stockade / 深井前哨木栅营)
 *
 * Signature Frontier Expedition Stockade & Deepwell Survey Systems:
 *  1. Grounded Highland-Granite Plinth & Sharpened Pine Palisade: 14-cell (-0.875m) solid granite
 *     foundation skirt (`foundationMeta` with 4-corner `slopeAnchors`), stepped stone buttresses
 *     (`steppedPier`), staggered sharpened pine log palisade walls with iron waling bands, and a
 *     braced interior timber firing-step catwalk around the perimeter.
 *  2. Front Iron-Bound Timber Gatehouse & Hanging Lanterns: wide passable 3.0m double-leaf gate
 *     with arched timber-and-stone lintel (`archRing`), overhead pitched-roof gatehouse bridge,
 *     glowing storm lanterns (`emissive_lamp`), and expedition banners (`clothParts`).
 *  3. Twin Elevated Corner Watchtowers: diagonally opposed stone-and-timber sentry towers with
 *     passable timber stairs, cantilevered lookout decks, glazed storm windows (`glassPanes`),
 *     pitched slate roofs, and fluttering triangular survey pennants (`clothParts`).
 *  4. Courtyard Expedition Command Lodge with True Through-Flue Chimney: passable stone-and-timber
 *     survey headquarters featuring recessed mullion windows (`glassPanes`), canvas supply awning
 *     (`clothParts`), interior hearth, and a true hollow vertical smoke flue rising uninterrupted
 *     to the open stone chimney crown.
 *  5. Deepwell Survey Shaft Curb & A-Frame Timber Winch Hoist (Zero Water Voxels): dressed granite
 *     wellhead collar straddled by a heavy-timber A-frame winch gantry, hand-crank drum, bronze
 *     pulley, and taut forged-iron hoist chain with sampling hook (100% 6-connected).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_deepwell_outpost_stockade';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid highland-granite skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 204;

const PLAN_A = 18;
const PLAN_B = 198;
const PLAN_C = 18;
const PLAN_D = 182;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 100

const WALL_TOP_Y = 74; // +3.75m sharpened pine palisade top above grade
const CATWALK_Y = 46; // +2.00m interior timber firing-step catwalk
const TOWER_DECK_Y = 86; // +4.50m elevated watchtower sentry deck
const SURVEY_PLATE_Y = 112; // facade survey upper bound covering palisade, gatehouse & towers

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: SURVEY_PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '深井前哨木栅营',
  nameEn: 'Deepwell Outpost Palisade Stockade',
  capitalKey: 'copperanvil',
  buildingRole: 'deepwell_outpost_stockade',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  wallTopY: WALL_TOP_Y,
  catwalkY: CATWALK_Y,
  towerDeckY: TOWER_DECK_Y,
  plate: SURVEY_PLATE_Y,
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
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 9) / 20) + Math.floor(z / 20);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 16) + Math.floor(x / 18) + Math.floor(z / 18)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    graniteDeep: stoneBand(0x363e4a, 0x2c333d),
    graniteMid: stoneBand(0x495362, 0x3e4754),
    graniteLight: stoneBand(0x6b7788, 0x5d6878),
    courtyardGravel: stoneBand(0x6e6a62, 0x5f5b54),
    plasterWarm: stoneBand(0xc9bfad, 0xb8ae9c),
    pineDark: timberBand(0x4b3320),
    pineMid: timberBand(0x64452b),
    pineLight: timberBand(0x825d3c),
    slateRoof: roofBand(0x2c3644, 0x212934),
    slateDark: roofBand(0x1c232d, 0x151b23),
    ironDark: timberBand(0x262b33),
    ironSteel: paint('metal', 0x5b6675),
    copperBronze: paint('metal', 0xb37c3b),
    lanternAmber: () => 0xffc254,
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

// 6-connected heavy timber strut between two 3D points
function stampTimberStrut(g, x0, y0, z0, x1, y1, z1, r, colFn, mat = 1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.4));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    fillRegion(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, colFn, mat);
  }
}

// Stone-based sharpened pine log palisade run along X-axis
function stampPalisadeRunX(g, x0, x1, zWall, dirZ, m, isFar) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  // Battered granite stone footing (y = GRADE..GRADE+20)
  fillRegion(g, x0, GRADE, zIn, x1, GRADE + 20, zOut, m.graniteMid);
  fillRegion(g, x0, GRADE + 19, Math.min(zIn, zWall + dirZ), x1, GRADE + 21, Math.max(zOut, zWall + dirZ), m.graniteLight);
  // Staggered sharpened pine logs (4-cell spacing with alternating outward relief!)
  for (let x = x0; x <= x1 - 3; x += 5) {
    const idx = Math.floor((x - x0) / 5);
    const hBonus = (idx % 3) * 3;
    const protrude = (idx & 1) === 0 ? dirZ * 2 : 0;
    const logZ0 = Math.min(zWall - 2, zWall + protrude);
    const logZ1 = Math.max(zWall + 2, zWall + protrude);
    const logTop = WALL_TOP_Y - 4 + hBonus;
    fillRegion(g, x, GRADE + 21, logZ0, x + 3, logTop, logZ1, idx % 2 === 0 ? m.pineMid : m.pineDark);
    // Sharpened log point tip
    fillRegion(g, x + 1, logTop + 1, zWall - 1, x + 2, logTop + 5, zWall + 1, m.pineLight);
  }
  // Horizontal iron-bolted waling beams along outer & inner palisade faces
  for (const wy of [GRADE + 32, GRADE + 50]) {
    fillRegion(g, x0, wy, zWall + dirZ * 2, x1, wy + 2, zWall + dirZ * 3, m.pineDark);
    if (!isFar) {
      fillRegion(g, x0, wy + 1, zWall + dirZ * 3, x1, wy + 1, zWall + dirZ * 3, m.ironDark, MAT_METAL);
    }
  }
}

// Stone-based sharpened pine log palisade run along Z-axis
function stampPalisadeRunZ(g, z0, z1, xWall, dirX, m, isFar) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  fillRegion(g, xIn, GRADE, z0, xOut, GRADE + 20, z1, m.graniteMid);
  fillRegion(g, Math.min(xIn, xWall + dirX), GRADE + 19, z0, Math.max(xOut, xWall + dirX), GRADE + 21, z1, m.graniteLight);
  for (let z = z0; z <= z1 - 3; z += 5) {
    const idx = Math.floor((z - z0) / 5);
    const hBonus = (idx % 3) * 3;
    const protrude = (idx & 1) === 0 ? dirX * 2 : 0;
    const logX0 = Math.min(xWall - 2, xWall + protrude);
    const logX1 = Math.max(xWall + 2, xWall + protrude);
    const logTop = WALL_TOP_Y - 4 + hBonus;
    fillRegion(g, logX0, GRADE + 21, z, logX1, logTop, z + 3, idx % 2 === 0 ? m.pineMid : m.pineDark);
    fillRegion(g, xWall - 1, logTop + 1, z + 1, xWall + 1, logTop + 5, z + 2, m.pineLight);
  }
  for (const wy of [GRADE + 32, GRADE + 50]) {
    fillRegion(g, xWall + dirX * 2, wy, z0, xWall + dirX * 3, wy + 2, z1, m.pineDark);
    if (!isFar) {
      fillRegion(g, xWall + dirX * 3, wy + 1, z0, xWall + dirX * 3, wy + 1, z1, m.ironDark, MAT_METAL);
    }
  }
}

// Elevated stone-and-timber corner watchtower with glazed lookout bays & pitched slate roof
function stampCornerWatchtower(g, tx0, tz0, m, panes, clothRaw, phase, isFar) {
  const tx1 = tx0 + 34;
  const tz1 = tz0 + 34;
  const tMidX = Math.floor((tx0 + tx1) / 2);
  const tMidZ = Math.floor((tz0 + tz1) / 2);

  // Heavy battered granite lower watchtower base (y = 0..GRADE+34)
  fillRegion(g, tx0 - 2, 0, tz0 - 2, tx1 + 2, GRADE + 24, tz1 + 2, m.graniteDeep);
  fillRegion(g, tx0, GRADE + 25, tz0, tx1, GRADE + 38, tz1, m.graniteMid);
  fillRegion(g, tx0 - 1, GRADE + 37, tz0 - 1, tx1 + 1, GRADE + 39, tz1 + 1, m.graniteLight);
  // Hollow passable lower tower storage/stair bay
  clearRegion(g, tx0 + 5, GRADE + 2, tz0 + 5, tx1 - 5, GRADE + 38, tz1 - 5);

  // Four massive corner timber tower posts rising to roof plate (y = 122)
  const plateY = 122;
  for (const px of [tx0 + 1, tx1 - 3]) {
    for (const pz of [tz0 + 1, tz1 - 3]) {
      fillRegion(g, px, GRADE + 38, pz, px + 2, plateY, pz + 2, m.pineDark);
    }
  }
  // Diagonal timber X-bracing between lower stone base and cantilevered sentry deck (y = TOWER_DECK_Y=86)
  stampTimberStrut(g, tx0 + 2, GRADE + 40, tz0 + 2, tx1 - 2, TOWER_DECK_Y - 2, tz0 + 2, 1, m.pineMid);
  stampTimberStrut(g, tx1 - 2, GRADE + 40, tz0 + 2, tx0 + 2, TOWER_DECK_Y - 2, tz0 + 2, 1, m.pineMid);
  stampTimberStrut(g, tx0 + 2, GRADE + 40, tz1 - 2, tx1 - 2, TOWER_DECK_Y - 2, tz1 - 2, 1, m.pineMid);
  stampTimberStrut(g, tx1 - 2, GRADE + 40, tz1 - 2, tx0 + 2, TOWER_DECK_Y - 2, tz1 - 2, 1, m.pineMid);

  // Cantilevered wooden sentry deck & timber parapet (y = TOWER_DECK_Y..TOWER_DECK_Y+14)
  fillRegion(g, tx0 - 4, TOWER_DECK_Y - 2, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 1, tz1 + 4, m.pineLight);
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 2, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 14, tz0 - 2, m.pineMid);
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 2, tz1 + 2, tx1 + 4, TOWER_DECK_Y + 14, tz1 + 4, m.pineMid);
  fillRegion(g, tx0 - 4, TOWER_DECK_Y + 2, tz0 - 4, tx0 - 2, TOWER_DECK_Y + 14, tz1 + 4, m.pineMid);
  fillRegion(g, tx1 + 2, TOWER_DECK_Y + 2, tz0 - 4, tx1 + 4, TOWER_DECK_Y + 14, tz1 + 4, m.pineMid);
  // Iron reinforcement corners & glazed lookout storm windows (`glassPanes`) on all 4 sides
  for (const [gx, gz, rotY] of [
    [tMidX, tz1 + 3.2, 0],
    [tMidX, tz0 - 3.2, 0],
    [tx1 + 3.2, tMidZ, Math.PI / 2],
    [tx0 - 3.2, tMidZ, Math.PI / 2],
  ]) {
    panes.push({
      gx,
      gy: TOWER_DECK_Y + 22,
      gz,
      rot: [0, rotY, 0],
      size: [+(18 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      tint: 0xbce2ee,
    });
  }
  // Corner posts rising from parapet to watchtower eave plate
  for (const px of [tx0 - 4, tx1 + 2]) {
    for (const pz of [tz0 - 4, tz1 + 2]) {
      fillRegion(g, px, TOWER_DECK_Y + 14, pz, px + 2, plateY, pz + 2, m.pineDark);
    }
  }
  // Steep pyramidal slate-shingle watchtower roof (y = 122..152)
  fillRegion(g, tx0 - 6, plateY - 1, tz0 - 6, tx1 + 6, plateY + 1, tz1 + 6, m.pineDark);
  for (let s = 0; s <= 22; s += 1) {
    const r = 24 - s;
    const ry = plateY + 2 + Math.round(s * 1.25);
    fillRegion(g, tMidX - r, ry, tMidZ - r, tMidX + r, ry + 1, tMidZ + r, s % 3 === 0 ? m.slateDark : m.slateRoof);
    if (s > 1 && r > 5) {
      clearRegion(g, tMidX - r + 3, ry, tMidZ - r + 3, tMidX + r - 3, ry, tMidZ + r - 3);
    }
  }
  const peakY = plateY + 30;
  // Iron watchtower beacon spire & fluttering expedition pennant (`clothParts`)
  fillRegion(g, tMidX - 2, peakY, tMidZ - 2, tMidX + 2, peakY + 5, tMidZ + 2, m.lanternAmber, MAT_LAMP);
  fillRegion(g, tMidX, peakY + 6, tMidZ, tMidX, peakY + 22, tMidZ, m.ironDark, MAT_METAL);
  fillRegion(g, tMidX - 1, peakY + 22, tMidZ - 1, tMidX + 1, peakY + 24, tMidZ + 1, m.copperBronze, MAT_METAL);
  clothRaw.push({
    gx: tMidX + 6,
    gy: peakY + 16,
    gz: tMidZ + 0.5,
    rot: [0, 0, 0],
    size: [+(12 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0x3b7288,
    pin: 'left',
    amplitude: 0.12,
    phase,
  });
}

// Recessed glazed wooden-mullion window for courtyard command lodge
function stampLodgeWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zProj = zWall + dirZ * 2;
  const zMid = dirZ > 0 ? zWall - 1 : zWall + 1;
  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 1, Math.max(zOut, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.pineDark);
  fillRegion(g, cx - halfW - 2, yBase + height, Math.min(zWall, zProj), cx + halfW + 2, yBase + height + 1, Math.max(zWall, zProj), m.pineDark);
  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 1, zMid, m.pineDark);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMid, cx + halfW, yBase + Math.floor(height * 0.5), zMid, m.pineDark);
  }
  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid - dirZ * 2.5,
    rot: [0, 0, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint: 0xffe09a,
  });
}

function buildStaticInteriorMeta() {
  const catwalkMeters = +((CATWALK_Y - GRADE) * VS).toFixed(4);
  const towerMeters = +((TOWER_DECK_Y - GRADE) * VS).toFixed(4);
  const footW = +((PLAN_B - PLAN_A) * VS).toFixed(4);
  const footD = +((PLAN_D - PLAN_C) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, catwalkMeters, towerMeters]),
    rooms: Object.freeze([
      'deepwell_stockade_courtyard_1f',
      'deepwell_expedition_command_lodge_1f',
      'deepwell_palisade_firing_catwalk',
      'deepwell_corner_watchtower_decks',
    ]),
    storyHeightsMeters: Object.freeze([catwalkMeters, +(towerMeters - catwalkMeters).toFixed(4)]),
    doorClearanceMeters: Object.freeze({ width: 48 / 16, height: 50 / 16 }),
    doorBaseY: 0,
    plan: facadePlan,
    footprintMeters: Object.freeze([footW, footD]),
  });
}

export const interiorMeta = buildStaticInteriorMeta();

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) > 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A; // 18
  const b = PLAN_B; // 198
  const c = PLAN_C; // 18
  const d = PLAN_D; // 182
  const mid = PLAN_MID; // 108
  const midZ = PLAN_MID_Z; // 100

  // =========================================================================
  // 1. SOLID GROUNDED HIGHLAND-GRANITE FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 6, 0, c - 6, b + 6, 7, d + 6, m.graniteDeep);
  fillRegion(g, a - 4, 8, c - 4, b + 4, GRADE, d + 4, m.graniteMid);
  fillRegion(g, a + 4, GRADE, c + 4, b - 4, GRADE + 1, d - 4, m.courtyardGravel);

  // =========================================================================
  // 2. FOUR-SIDED STONE-BASED SHARPENED PINE PALISADE WALLS & STEPPED BUTTRESSES
  // =========================================================================
  // Front (+Z) palisade flanking the central gatehouse
  stampPalisadeRunX(g, a + 34, mid - 26, d, 1, m, isFar);
  stampPalisadeRunX(g, mid + 26, b, d, 1, m, isFar);
  // Rear (-Z) palisade
  stampPalisadeRunX(g, a, b - 34, c, -1, m, isFar);
  // Left (-X) & Right (+X) palisades
  stampPalisadeRunZ(g, c, d - 34, a, -1, m, isFar);
  stampPalisadeRunZ(g, c + 34, d, b, 1, m, isFar);

  // Stepped highland-granite buttresses along exterior palisade stone bases
  const frontStamp = wallFrame(g, 'front', d);
  const rearStamp = wallFrame(g, 'rear', c);
  const leftStamp = wallFrame(g, 'left', a);
  const rightStamp = wallFrame(g, 'right', b);

  for (const bx of [a + 52, b - 48, b - 16]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }
  for (const bx of [a + 18, a + 54, mid, b - 54]) {
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }
  for (const bz of [c + 22, c + 58, midZ, d - 56]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }
  for (const bz of [c + 56, midZ, d - 54, d - 18]) {
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: GRADE + 26, half: 3, stone: m.graniteDeep, trim: m.graniteLight });
  }

  // Braced interior timber firing-step catwalk (`斜撑马道`, y = CATWALK_Y=46) along rear & right walls
  fillRegion(g, a + 6, CATWALK_Y - 1, c + 5, b - 34, CATWALK_Y, c + 16, m.pineLight);
  fillRegion(g, b - 16, CATWALK_Y - 1, c + 34, b - 5, CATWALK_Y, d - 6, m.pineLight);
  for (let x = a + 16; x <= b - 40; x += 22) {
    fillRegion(g, x, GRADE + 2, c + 14, x + 2, CATWALK_Y - 2, c + 16, m.pineDark);
  }
  for (let z = c + 44; z <= d - 14; z += 22) {
    fillRegion(g, b - 16, GRADE + 2, z, b - 14, CATWALK_Y - 2, z + 2, m.pineDark);
  }
  // Passable timber staircase ascending from courtyard to east catwalk & rear-right watchtower
  for (let s = 0; s < 16; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const sz = d - 20 - s * 2;
    fillRegion(g, b - 26, GRADE + 2, sz, b - 17, sy, sz + 1, m.pineMid);
    fillRegion(g, b - 26, sy + 1, sz, b - 17, sy + 1, sz + 1, m.pineLight);
  }

  // =========================================================================
  // 3. FRONT IRON-BOUND HEAVY TIMBER GATEHOUSE & HANGING LANTERNS (+Z)
  // =========================================================================
  const gateHalf = 24; // 48 cells = 3.00m wide passable expedition gate
  clearRegion(g, mid - gateHalf, GRADE + 2, d - 8, mid + gateHalf, GRADE + 48, d + 8);
  // Twin heavy granite-and-timber gatehouse pylons
  for (const gx of [mid - gateHalf - 8, mid + gateHalf + 1]) {
    fillRegion(g, gx, GRADE, d - 6, gx + 7, GRADE + 30, d + 4, m.graniteMid);
    fillRegion(g, gx + 1, GRADE + 31, d - 5, gx + 6, 98, d + 3, m.pineDark);
    fillRegion(g, gx, GRADE + 29, d - 7, gx + 7, GRADE + 31, d + 5, m.graniteLight);
  }
  // Arched stone-and-timber gate lintel & defended overhead gatehouse bridge
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 30,
    radius: gateHalf + 1,
    thickness: 3,
    depth: 4,
    stone: m.graniteLight,
    joint: m.graniteDeep,
  });
  fillRegion(g, mid - gateHalf - 9, 64, d - 8, mid + gateHalf + 9, 68, d + 6, m.pineDark);
  fillRegion(g, mid - gateHalf - 8, 69, d + 4, mid + gateHalf + 8, 82, d + 6, m.pineMid);
  // Open iron-strapped double gate leaves swung inward against jambs
  fillRegion(g, mid - gateHalf, GRADE + 2, d - 18, mid - gateHalf + 2, GRADE + 44, d - 5, m.pineDark);
  fillRegion(g, mid + gateHalf - 2, GRADE + 2, d - 18, mid + gateHalf, GRADE + 44, d - 5, m.pineDark);
  if (!isFar) {
    for (const iy of [GRADE + 12, GRADE + 24, GRADE + 36]) {
      fillRegion(g, mid - gateHalf, iy, d - 18, mid - gateHalf + 2, iy + 1, d - 5, m.ironSteel, MAT_METAL);
      fillRegion(g, mid + gateHalf - 2, iy, d - 18, mid + gateHalf, iy + 1, d - 5, m.ironSteel, MAT_METAL);
    }
  }
  // Pitched slate gatehouse canopy roof (y = 92..114)
  for (let dz = 0; dz <= 11; dz += 1) {
    const ry = 94 + Math.round((11 - dz) * 1.15);
    fillRegion(g, mid - gateHalf - 11, ry - 1, d - 1 + dz, mid + gateHalf + 11, ry + 1, d - 1 + dz, m.slateRoof);
    fillRegion(g, mid - gateHalf - 11, ry - 1, d - 1 - dz, mid + gateHalf + 11, ry + 1, d - 1 - dz, m.slateRoof);
  }
  // Hanging warm storm lanterns & twin Copperanvil expedition banners (`clothParts`) flanking gate
  for (const [lx, phase, tint] of [[mid - gateHalf - 4, 0.3, 0x3b7288], [mid + gateHalf + 4, 1.5, 0xa8362a]]) {
    fillRegion(g, lx - 1, GRADE + 34, d + 5, lx + 1, GRADE + 35, d + 9, m.ironDark, MAT_METAL);
    fillRegion(g, lx - 1, GRADE + 29, d + 7, lx + 1, GRADE + 33, d + 9, m.lanternAmber, MAT_LAMP);
    fillRegion(g, lx - 5, 86, d + 8, lx + 5, 87, d + 8, m.copperBronze, MAT_METAL);
    fillRegion(g, lx, 86, d + 4, lx, 87, d + 8, m.ironDark, MAT_METAL);
    clothRaw.push({
      gx: lx + 0.5,
      gy: 74,
      gz: d + 8.6,
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      tint,
      pin: 'top',
      amplitude: 0.09,
      phase,
    });
  }

  // =========================================================================
  // 4. TWIN ELEVATED CORNER WATCHTOWERS (FRONT-LEFT & REAR-RIGHT)
  // =========================================================================
  stampCornerWatchtower(g, a, d - 34, m, panes, clothRaw, 0.8, isFar);
  stampCornerWatchtower(g, b - 34, c, m, panes, clothRaw, 2.2, isFar);
  // Passable arched entry doorways into both lower watchtower bases from courtyard
  clearRegion(g, a + 30, GRADE + 2, d - 24, a + 38, GRADE + 32, d - 10);
  clearRegion(g, b - 38, GRADE + 2, c + 10, b - 30, GRADE + 32, c + 24);
  // Interior wooden step-ladders ascending inside both towers up to TOWER_DECK_Y
  for (let i = 0; i < 18; i += 1) {
    const sy = GRADE + 4 + i * 4;
    fillRegion(g, a + 8, sy, d - 12, a + 16, sy + 1, d - 9, m.pineLight);
    fillRegion(g, b - 16, sy, c + 9, b - 8, sy + 1, c + 12, m.pineLight);
  }
  clearRegion(g, a + 7, TOWER_DECK_Y - 3, d - 15, a + 17, TOWER_DECK_Y + 3, d - 6);
  clearRegion(g, b - 17, TOWER_DECK_Y - 3, c + 6, b - 7, TOWER_DECK_Y + 3, c + 15);

  // =========================================================================
  // 5. COURTYARD EXPEDITION COMMAND LODGE WITH TRUE THROUGH-FLUE CHIMNEY
  // =========================================================================
  const lX0 = a + 22; // 40
  const lX1 = a + 104; // 122
  const lZ0 = c + 22; // 40
  const lZ1 = c + 84; // 102
  const lMidX = Math.floor((lX0 + lX1) / 2); // 81
  const lMidZ = Math.floor((lZ0 + lZ1) / 2); // 71
  const lPlateY = 78;

  // Lower granite dado + warm plaster & timber-framed lodge walls
  fillRegion(g, lX0, GRADE + 1, lZ0, lX1, GRADE + 16, lZ0 + 3, m.graniteMid);
  fillRegion(g, lX0, GRADE + 1, lZ1 - 3, lX1, GRADE + 16, lZ1, m.graniteMid);
  fillRegion(g, lX0, GRADE + 1, lZ0, lX0 + 3, GRADE + 16, lZ1, m.graniteMid);
  fillRegion(g, lX1 - 3, GRADE + 1, lZ0, lX1, GRADE + 16, lZ1, m.graniteMid);

  fillRegion(g, lX0, GRADE + 17, lZ0, lX1, lPlateY, lZ0 + 3, m.plasterWarm);
  fillRegion(g, lX0, GRADE + 17, lZ1 - 3, lX1, lPlateY, lZ1, m.plasterWarm);
  fillRegion(g, lX0, GRADE + 17, lZ0, lX0 + 3, lPlateY, lZ1, m.plasterWarm);
  fillRegion(g, lX1 - 3, GRADE + 17, lZ0, lX1, lPlateY, lZ1, m.plasterWarm);
  // Warm pine plank lodge floor & unobstructed interior hall
  fillRegion(g, lX0 + 4, GRADE + 1, lZ0 + 4, lX1 - 4, GRADE + 2, lZ1 - 4, m.pineLight);
  clearRegion(g, lX0 + 4, GRADE + 3, lZ0 + 4, lX1 - 4, lPlateY - 2, lZ1 - 4);

  // Passable wide front doorway into command lodge (+Z)
  clearRegion(g, lMidX - 14, GRADE + 3, lZ1 - 5, lMidX + 14, GRADE + 42, lZ1 + 3);
  fillRegion(g, lMidX - 16, GRADE + 42, lZ1 - 2, lMidX + 16, GRADE + 45, lZ1 + 2, m.pineDark);

  // Recessed glazed windows (`glassPanes`) on command lodge
  stampLodgeWindowZ(g, lX0 + 18, GRADE + 20, 18, 5, lZ1, 1, m, panes, isFar);
  stampLodgeWindowZ(g, lX1 - 18, GRADE + 20, 18, 5, lZ1, 1, m, panes, isFar);
  stampLodgeWindowZ(g, lMidX, GRADE + 20, 18, 7, lZ0, -1, m, panes, isFar);

  // Cantilevered canvas supply awning over lodge front porch (`clothParts`)
  fillRegion(g, lMidX - 20, GRADE + 46, lZ1 + 1, lMidX + 20, GRADE + 48, lZ1 + 12, m.pineDark);
  clothRaw.push({
    gx: lMidX,
    gy: GRADE + 42,
    gz: lZ1 + 7,
    rot: [-0.35, 0, 0],
    size: [+(38 * VS).toFixed(4), +(12 * VS).toFixed(4)],
    tint: 0xd8cbb2,
    pin: 'top',
    amplitude: 0.06,
    phase: 1.1,
  });

  // Steep pitched slate roof over courtyard command lodge (ridge along X)
  const lHalfZ = Math.floor((lZ1 - lZ0) / 2) + 5;
  for (let dz = 0; dz <= lHalfZ; dz += 1) {
    const ry = lPlateY + Math.round((lHalfZ - dz) * 0.72);
    fillRegion(g, lX0 - 4, ry - 1, lMidZ + dz, lX1 + 4, ry + 1, lMidZ + dz, m.slateRoof);
    fillRegion(g, lX0 - 4, ry - 1, lMidZ - dz, lX1 + 4, ry + 1, lMidZ - dz, m.slateRoof);
    if (dz <= lHalfZ - 5) {
      fillRegion(g, lX0, lPlateY, lMidZ + dz, lX0 + 3, ry - 1, lMidZ + dz, m.plasterWarm);
      fillRegion(g, lX0, lPlateY, lMidZ - dz, lX0 + 3, ry - 1, lMidZ - dz, m.plasterWarm);
      fillRegion(g, lX1 - 3, lPlateY, lMidZ + dz, lX1, ry - 1, lMidZ + dz, m.plasterWarm);
      fillRegion(g, lX1 - 3, lPlateY, lMidZ - dz, lX1, ry - 1, lMidZ - dz, m.plasterWarm);
    }
  }

  // Command Lodge Stone Hearth & TRUE HOLLOW VERTICAL THROUGH-FLUE CHIMNEY (west lodge wall)
  fillRegion(g, lX0 - 8, GRADE, lMidZ - 10, lX0 + 4, 134, lMidZ + 10, m.graniteMid);
  fillRegion(g, lX0 - 9, 133, lMidZ - 11, lX0 + 5, 136, lMidZ + 11, m.graniteLight);
  // True unobstructed hollow smoke flue from firebox straight out open chimney crown!
  clearRegion(g, lX0 - 5, GRADE + 10, lMidZ - 4, lX0 - 1, 138, lMidZ + 4);
  // Interior hearth firebox opening & warm embers
  clearRegion(g, lX0 - 5, GRADE + 4, lMidZ - 7, lX0 + 6, GRADE + 24, lMidZ + 7);
  fillRegion(g, lX0 - 4, GRADE + 4, lMidZ - 5, lX0, GRADE + 6, lMidZ + 5, m.lanternAmber, MAT_LAMP);

  // =========================================================================
  // 6. COURTYARD DEEPWELL SURVEY SHAFT CURB & A-FRAME WINCH HOIST (ZERO WATER!)
  // =========================================================================
  const wX = b - 46; // 152
  const wZ = midZ + 20; // 120
  // Raised dressed-granite deepwell survey shaft collar (dry recessed stone rim — zero water!)
  fillRegion(g, wX - 12, GRADE + 1, wZ - 12, wX + 12, GRADE + 12, wZ + 12, m.graniteMid);
  fillRegion(g, wX - 13, GRADE + 11, wZ - 13, wX + 13, GRADE + 13, wZ + 13, m.graniteLight);
  clearRegion(g, wX - 8, GRADE + 3, wZ - 8, wX + 8, GRADE + 14, wZ + 8);
  fillRegion(g, wX - 8, GRADE + 1, wZ - 8, wX + 8, GRADE + 2, wZ + 8, m.graniteDeep);

  // Heavy Timber A-Frame Wellhead Hoist Derrick (`井口吊架`, 100% 6-connected!)
  const derrickTopY = GRADE + 68; // y = 82
  stampTimberStrut(g, wX - 14, GRADE + 2, wZ - 10, wX - 12, derrickTopY, wZ, 1, m.pineDark);
  stampTimberStrut(g, wX - 14, GRADE + 2, wZ + 10, wX - 12, derrickTopY, wZ, 1, m.pineDark);
  stampTimberStrut(g, wX + 14, GRADE + 2, wZ - 10, wX + 12, derrickTopY, wZ, 1, m.pineDark);
  stampTimberStrut(g, wX + 14, GRADE + 2, wZ + 10, wX + 12, derrickTopY, wZ, 1, m.pineDark);
  // Overhead heavy timber headbeam & iron pulley block
  fillRegion(g, wX - 15, derrickTopY - 2, wZ - 2, wX + 15, derrickTopY + 2, wZ + 2, m.pineDark);
  fillRegion(g, wX - 3, derrickTopY - 6, wZ - 2, wX + 3, derrickTopY - 1, wZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, wX - 2, derrickTopY - 5, wZ - 3, wX + 2, derrickTopY - 2, wZ + 3, m.copperBronze, MAT_METAL);
  // Horizontal windlass drum & hand-crank across wellhead
  fillRegion(g, wX - 14, GRADE + 24, wZ - 2, wX + 14, GRADE + 28, wZ + 2, m.pineLight);
  if (!isFar) {
    fillRegion(g, wX + 15, GRADE + 22, wZ - 4, wX + 16, GRADE + 30, wZ + 4, m.ironSteel, MAT_METAL);
  }
  // Taut forged-iron hoist chain & heavy sampling hook descending cleanly into shaft opening
  fillRegion(g, wX, GRADE + 28, wZ, wX + 1, derrickTopY - 6, wZ + 1, m.ironSteel, MAT_METAL);
  fillRegion(g, wX - 3, GRADE + 24, wZ - 2, wX + 4, GRADE + 27, wZ + 2, m.ironDark, MAT_METAL);
  // Hanging veinsilver survey lantern beneath A-frame headbeam
  fillRegion(g, wX - 9, derrickTopY - 8, wZ - 1, wX - 7, derrickTopY - 3, wZ + 1, m.lanternAmber, MAT_LAMP);

  // =========================================================================
  // 7. GROUNDING PRUNE, INSPECT HOOK & EXACT BUFFER Y-OFFSET ALIGNMENT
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
        tint: p.tint ?? 0xbce2ee,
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

  const catwalkMeters = +((CATWALK_Y - GRADE) * VS).toFixed(4);
  const towerMeters = +((TOWER_DECK_Y - GRADE) * VS).toFixed(4);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'deepwell_stockade_courtyard_1f',
        kind: 'expedition_stockade_courtyard',
        floorId: 0,
        floorY: 0,
        ceiling: 4.5,
        x: lx(mid),
        z: lz(midZ),
        hx: +(((b - a - 12) * 0.5) * VS).toFixed(4),
        hz: +(((d - c - 12) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(mid), z: lz(d - 1), hx: +(gateHalf * VS).toFixed(4), hz: +(3 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'deepwell_expedition_command_lodge_1f',
        kind: 'expedition_command_lodge',
        floorId: 0,
        floorY: 0,
        ceiling: +((lPlateY - GRADE - 2) * VS).toFixed(4),
        x: lx(lMidX),
        z: lz(lMidZ),
        hx: +(((lX1 - lX0 - 8) * 0.5) * VS).toFixed(4),
        hz: +(((lZ1 - lZ0 - 8) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(lMidX), z: lz(lZ1), hx: +(14 * VS).toFixed(4), hz: +(3 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'deepwell_corner_watchtower_decks',
        kind: 'stockade_watchtower_deck',
        floorId: 1,
        floorY: towerMeters,
        ceiling: 2.25,
        x: lx(a + 17),
        z: lz(d - 17),
        hx: +(17 * VS).toFixed(4),
        hz: +(17 * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
    ]),
  });

  const fullInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    catwalkElevationMeters: catwalkMeters,
    furnitureZones: [
      { floor: 0, x: lMidX + 12, z: lMidZ - 10, tag: 'deepwell_geological_map_table', reservedOnly: true },
      { floor: 0, x: lMidX - 12, z: lMidZ + 12, tag: 'veinsilver_core_sample_rack', reservedOnly: true },
      { floor: 0, x: mid + 18, z: d - 42, tag: 'expedition_supply_crate_staging', reservedOnly: true },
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
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_deepwell_stockade_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_deepwell_stockade_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'deepwell_outpost_stockade_station',
      kind: 'station',
      domain: 'outpost_stockade',
      socket: 'sock_deepwell_stockade_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"deepwell_stockade_courtyard","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"deepwell_stockade_courtyard"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"deepwell_stockade_courtyard","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"deepwell_stockade_courtyard_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_deepwell_stockade_courtyard_alcove","kind":"doorway","from":"deepwell_stockade_courtyard","to":"deepwell_stockade_courtyard_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"deepwell_stockade_courtyard_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"deepwell_stockade_courtyard"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
