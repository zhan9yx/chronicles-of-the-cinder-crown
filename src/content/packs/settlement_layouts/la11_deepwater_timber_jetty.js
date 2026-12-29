/**
 * @file src/content/packs/settlement_layouts/la11_deepwater_timber_jetty.js
 * LA11 Seat 9 Dedicated Mastercraft Architecture Module:
 * `c1_settle_landmark_deepwater_timber_jetty`
 * (Deepwater Oak Mooring Jetty and Cargo Derrick / 深水系缆橡木长栈桥与起重架)
 *
 * Signature Coastal Harbor Infrastructure & Derrick Systems:
 *  1. Landward Rough-Stone Bridge Abutment & Stepped Approach Ramp: solid coastal granite abutment
 *     plunging to -1.50m (`GRADE = 24`), flanked by stepped wing-walls, cutwater buttresses
 *     (`steppedPier`), recessed relief arches (`archRing`), and a wide passable stone ramp up to
 *     the timber jetty deck.
 *  2. Deep Tarred-Oak Piled Trestle & Cross-Scissor Bracing (Zero Water Voxels): six rhythmic
 *     bents of heavy tarred-oak pilings and rock-filled crib caissons grounded solidly to -1.50m,
 *     linked by diagonal X-bracing and iron gusset straps over clean open cavities (zero baked
 *     water voxels or flat water planes).
 *  3. Passable Timber-and-Stone Dockmaster Watchhouse & Cargo Awning: sheltered harbor tally shed
 *     along the jetty flank with recessed glazed windows (`glassPanes`), steep slate gable roof,
 *     cantilevered sailcloth cargo awning (`clothParts`), and unobstructed interior walkway.
 *  4. Wide T-Head Berthing Quay, Fender Pilings & Mooring Bollards: expanded seaward unloading
 *     platform ringed with iron-hooped oak fender pilings, six cast-iron mushroom mooring bollards,
 *     and twin glazed harbor signal-beacon masts (`glassPanes`, `clothParts`).
 *  5. Towering Heavy-Timber Triangular-Truss Rotary Cargo Derrick: slewing turntable pedestal,
 *     braced timber kingpost & winch drum assembly, projecting trussed jib boom with bronze sheave
 *     pulley, and taut forged-iron hoist chain with cargo hook (100% 6-connected).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_deepwater_timber_jetty';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 24; // 24 * 0.0625m = 1.50m deep seabed piling & abutment skirt -> minY = -1.50m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 164;
const DIM_Y = 196;
const DIM_Z = 228;

const PLAN_A = 20;
const PLAN_B = 144;
const PLAN_C = 16;
const PLAN_D = 204;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 82
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 110

const DECK_Y = 54; // +1.875m timber jetty deck above grade datum
const WATCH_PLATE_Y = 104; // dockmaster watchhouse roof eave plate (+5.00m above grade)
const SURVEY_PLATE_Y = 114; // facade survey upper bound covering abutment, pilings, watchhouse & derrick base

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
  name: '深水系缆橡木长栈桥与起重架',
  nameEn: 'Deepwater Oak Mooring Jetty and Cargo Derrick',
  capitalKey: 'greyharbor',
  buildingRole: 'infrastructure_harbor_jetty_crane',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  deckY: DECK_Y,
  plate: WATCH_PLATE_Y,
  minY: ORIGIN_Y,
  doorW: 56 / 16,
  doorH: 56 / 16,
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
  const pB = paint('ashlar', altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    if (bandY % 4 === 0) return pB(x, y, z);
    const blk = Math.floor((x + (bandY & 1) * 9) / 20) + Math.floor(z / 20);
    return pA[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  const pTimber = paint('timber', baseHex);
  return (x, y, z) => (((Math.floor(y / 16) + Math.floor(x / 18) + Math.floor(z / 18)) & 1) ? pTimber(x, y, z) : pal[0]);
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    if (course % 3 === 0) return pB(x, y, z);
    return pA[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    graniteDeep: stoneBand(0x41494f, 0x363d42),
    graniteMid: stoneBand(0x586268, 0x4b545a),
    graniteLight: stoneBand(0x78838a, 0x69747b),
    capstone: stoneBand(0xb8b3a6, 0xa5a093),
    tideMoss: stoneBand(0x375947, 0x476c58),
    plasterWarm: stoneBand(0xd5cec0, 0xc4bca9),
    tarredOak: timberBand(0x2e221a),
    oakBeam: timberBand(0x4a3525),
    oakPlank: timberBand(0x6d5038),
    oakLight: timberBand(0x8b6a4c),
    slateRoof: roofBand(0x324654, 0x263742),
    slateDark: roofBand(0x1f2d37, 0x17232b),
    ironDark: timberBand(0x252a32),
    ironSteel: timberBand(0x596473),
    bronze: timberBand(0xa6823c),
    beaconGlow: () => 0xffc85c,
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 'ashlar') {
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

// 6-connected thick timber strut between two 3D grid endpoints
function stampTimberStrut(g, x0, y0, z0, x1, y1, z1, r, colFn, mat = 'timber') {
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

// Cast-iron mushroom mooring bollard on reinforced timber-and-iron plinth
function stampMooringBollard(g, bx, yBase, bz, m, isFar) {
  fillRegion(g, bx - 3, yBase, bz - 3, bx + 3, yBase + 2, bz + 3, m.oakBeam, 'timber');
  fillRegion(g, bx - 2, yBase + 3, bz - 2, bx + 2, yBase + 4, bz + 2, m.ironDark, MAT_METAL);
  fillRegion(g, bx - 1, yBase + 5, bz - 1, bx + 1, yBase + 10, bz + 1, m.ironDark, MAT_METAL);
  fillRegion(g, bx - 2, yBase + 10, bz - 2, bx + 2, yBase + 12, bz + 2, m.ironDark, MAT_METAL);
  if (!isFar) {
    fillRegion(g, bx - 1, yBase + 13, bz - 1, bx + 1, yBase + 13, bz + 1, m.bronze, MAT_METAL);
  }
}

// Heavy tarred-oak harbor rubbing fender piling with iron hoops
function stampFenderPiling(g, px, pz, yTop, m, isFar) {
  fillRegion(g, px - 2, 0, pz - 2, px + 2, yTop, pz + 2, m.tarredOak, 'timber');
  fillRegion(g, px - 1, yTop + 1, pz - 1, px + 1, yTop + 3, pz + 1, m.oakLight, 'timber');
  if (!isFar) {
    for (const hy of [GRADE + 2, DECK_Y - 12, yTop - 3]) {
      fillRegion(g, px - 2, hy, pz - 2, px + 2, hy + 1, pz + 2, m.ironDark, MAT_METAL);
    }
  }
}

// Recessed glazed watchhouse window on Z-normal walls
function stampWatchWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zProj = zWall + dirZ * 2;
  const zMid = dirZ > 0 ? zWall - 1 : zWall + 1;
  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 1, Math.max(zOut, zProj));
  fillRegion(g, cx - halfW - 2, yBase - 2, Math.min(zWall, zProj), cx + halfW + 2, yBase - 1, Math.max(zWall, zProj), m.oakBeam, 'timber');
  fillRegion(g, cx - halfW - 2, yBase + height, Math.min(zWall, zProj), cx + halfW + 2, yBase + height + 1, Math.max(zWall, zProj), m.oakBeam, 'timber');
  fillRegion(g, cx - halfW - 2, yBase, zProj, cx - halfW - 1, yBase + height - 1, zProj, m.oakPlank, 'timber');
  fillRegion(g, cx + halfW + 1, yBase, zProj, cx + halfW + 2, yBase + height - 1, zProj, m.oakPlank, 'timber');
  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 1, zMid, m.ironDark, MAT_METAL);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMid, cx + halfW, yBase + Math.floor(height * 0.5), zMid, m.ironDark, MAT_METAL);
  }
  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid + dirZ * 0.4,
    rot: [0, 0, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint: 0xcbe4f0,
  });
}

// Recessed glazed watchhouse window on X-normal walls
function stampWatchWindowX(g, cz, yBase, height, halfW, xWall, dirX, m, panes, isFar) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xProj = xWall + dirX * 2;
  const xMid = dirX > 0 ? xWall - 1 : xWall + 1;
  clearRegion(g, Math.min(xIn, xProj), yBase, cz - halfW, Math.max(xOut, xProj), yBase + height - 1, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 2, Math.max(xWall, xProj), yBase - 1, cz + halfW + 2, m.oakBeam, 'timber');
  fillRegion(g, Math.min(xWall, xProj), yBase + height, cz - halfW - 2, Math.max(xWall, xProj), yBase + height + 1, cz + halfW + 2, m.oakBeam, 'timber');
  fillRegion(g, xProj, yBase, cz - halfW - 2, xProj, yBase + height - 1, cz - halfW - 1, m.oakPlank, 'timber');
  fillRegion(g, xProj, yBase, cz + halfW + 1, xProj, yBase + height - 1, cz + halfW + 2, m.oakPlank, 'timber');
  if (!isFar) {
    fillRegion(g, xMid, yBase, cz, xMid, yBase + height - 1, cz, m.ironDark, MAT_METAL);
    fillRegion(g, xMid, yBase + Math.floor(height * 0.5), cz - halfW, xMid, yBase + Math.floor(height * 0.5), cz + halfW, m.ironDark, MAT_METAL);
  }
  panes.push({
    gx: xMid + dirX * 0.4,
    gy: yBase + height * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI / 2, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint: 0xcbe4f0,
  });
}

// Harbor corner signal-beacon mast with glazed storm lantern & pennant flag
function stampSignalBeaconMast(g, mx, yBase, mz, m, panes, clothRaw, phase, tint, isFar) {
  fillRegion(g, mx - 2, yBase, mz - 2, mx + 2, yBase + 6, mz + 2, m.ironDark, MAT_METAL);
  fillRegion(g, mx - 1, yBase + 7, mz - 1, mx + 1, yBase + 56, mz + 1, m.tarredOak, 'timber');
  // Lantern bracket arm & glazed storm lantern box
  fillRegion(g, mx - 1, yBase + 48, mz - 1, mx + 1, yBase + 50, mz + 6, m.ironDark, MAT_METAL);
  fillRegion(g, mx - 2, yBase + 40, mz + 4, mx + 2, yBase + 47, mz + 8, m.beaconGlow, MAT_LAMP);
  fillRegion(g, mx - 3, yBase + 48, mz + 3, mx + 3, yBase + 49, mz + 9, m.bronze, MAT_METAL);
  fillRegion(g, mx - 3, yBase + 38, mz + 3, mx + 3, yBase + 39, mz + 9, m.bronze, MAT_METAL);
  if (!isFar) {
    for (const [cx, cz] of [[mx - 3, mz + 3], [mx + 3, mz + 3], [mx - 3, mz + 9], [mx + 3, mz + 9]]) {
      fillRegion(g, cx, yBase + 39, cz, cx, yBase + 48, cz, m.ironDark, MAT_METAL);
    }
  }
  panes.push(
    { gx: mx, gy: yBase + 43.5, gz: mz + 9.2, rot: [0, 0, 0], size: [+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)], tint: 0xffe4a0 },
    { gx: mx + 3.2, gy: yBase + 43.5, gz: mz + 6, rot: [0, Math.PI / 2, 0], size: [+(6 * VS).toFixed(4), +(8 * VS).toFixed(4)], tint: 0xffe4a0 }
  );
  // Signal flag pennant at masthead
  fillRegion(g, mx - 1, yBase + 57, mz - 1, mx + 1, yBase + 59, mz + 1, m.bronze, MAT_METAL);
  clothRaw.push({
    gx: mx + 6,
    gy: yBase + 53,
    gz: mz + 0.5,
    rot: [0, 0, 0],
    size: [+(12 * VS).toFixed(4), +(8 * VS).toFixed(4)],
    tint,
    pin: 'left',
    amplitude: 0.11,
    phase,
  });
}

function buildStaticInteriorMeta() {
  const deckMeters = +((DECK_Y - GRADE) * VS).toFixed(4);
  const watchClear = +((WATCH_PLATE_Y - DECK_Y) * VS).toFixed(4);
  const footW = +((PLAN_B - PLAN_A) * VS).toFixed(4);
  const footD = +((PLAN_D - PLAN_C) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, deckMeters]),
    rooms: Object.freeze([
      'harbor_jetty_stone_approach_ramp',
      'harbor_jetty_timber_causeway_deck',
      'harbor_dockmaster_watchhouse_1f',
      'harbor_thead_cargo_unloading_quay',
    ]),
    storyHeightsMeters: Object.freeze([deckMeters, watchClear]),
    doorClearanceMeters: Object.freeze({ width: 56 / 16, height: 56 / 16 }),
    doorBaseY: deckMeters,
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

  const a = PLAN_A; // 20
  const b = PLAN_B; // 144
  const c = PLAN_C; // 16
  const d = PLAN_D; // 204
  const mid = PLAN_MID; // 82

  // =========================================================================
  // 1. LANDWARD ROUGH-STONE BRIDGE ABUTMENT & STEPPED APPROACH RAMP (-Z)
  // =========================================================================
  // Solid rough-hewn granite shore abutment down to y=0 (minY = -1.50m)
  fillRegion(g, a + 12, 0, c, b - 12, 18, c + 44, m.graniteDeep, 'ashlar');
  fillRegion(g, a + 14, 19, c + 2, b - 14, GRADE + 2, c + 42, m.tideMoss, 'foliage');
  fillRegion(g, a + 16, GRADE + 3, c + 4, b - 16, DECK_Y - 1, c + 40, m.graniteMid, 'ashlar');
  fillRegion(g, a + 14, DECK_Y - 1, c + 2, b - 14, DECK_Y, c + 42, m.capstone, 'ashlar');

  // Wide passable stepped stone approach ramp ascending from y=GRADE (0m) to y=DECK_Y (+1.875m)
  const rampTreads = 15;
  for (let t = 0; t < rampTreads; t += 1) {
    const sy = GRADE + (t + 1) * 2;
    const sz = c - 10 + t * 2;
    fillRegion(g, mid - 26, 0, sz, mid + 26, sy, sz + 1, t % 2 === 0 ? m.graniteMid : m.graniteLight, 'ashlar');
    fillRegion(g, mid - 26, sy, sz, mid + 26, sy, sz + 1, m.capstone, 'ashlar');
  }
  // Flanking stepped stone wing-walls & harbor gate bollards at shore entrance
  fillRegion(g, mid - 34, 0, c - 10, mid - 27, DECK_Y + 12, c + 42, m.graniteDeep, 'ashlar');
  fillRegion(g, mid + 27, 0, c - 10, mid + 34, DECK_Y + 12, c + 42, m.graniteDeep, 'ashlar');
  fillRegion(g, mid - 35, DECK_Y + 13, c - 11, mid - 26, DECK_Y + 15, c + 42, m.capstone, 'ashlar');
  fillRegion(g, mid + 26, DECK_Y + 13, c - 11, mid + 35, DECK_Y + 15, c + 42, m.capstone, 'ashlar');

  // Cutwater buttresses & recessed relief arches on left/right sides of the stone abutment
  const wrapMat = (s, m = 'ashlar') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const abutLeftStamp = wrapMat(wallFrame(g, 'left', a + 16));
  const abutRightStamp = wrapMat(wallFrame(g, 'right', b - 16));
  steppedPier(abutLeftStamp, { center: c + 10, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.graniteDeep, trim: m.capstone });
  steppedPier(abutLeftStamp, { center: c + 34, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.graniteDeep, trim: m.capstone });
  steppedPier(abutRightStamp, { center: c + 10, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.graniteDeep, trim: m.capstone });
  steppedPier(abutRightStamp, { center: c + 34, base: GRADE, spring: DECK_Y - 2, half: 4, stone: m.graniteDeep, trim: m.capstone });
  archRing(abutLeftStamp, { center: c + 22, spring: GRADE + 14, radius: 7, thickness: 2, depth: 3, stone: m.capstone, joint: m.graniteDeep });
  archRing(abutRightStamp, { center: c + 22, spring: GRADE + 14, radius: 7, thickness: 2, depth: 3, stone: m.capstone, joint: m.graniteDeep });

  // =========================================================================
  // 2. DEEP TARRED-OAK PILED JETTY TRESTLE & CROSS-SCISSOR BRACING (ZERO WATER!)
  // =========================================================================
  // Six transverse piling bents along the jetty length (z = 66..196)
  const midBentsZ = [66, 92, 118, 144];
  const midBentXs = [a + 10, a + 36, mid, b - 36, b - 10];

  for (const bz of midBentsZ) {
    for (const bx of midBentXs) {
      // Heavy tarred-oak vertical piling grounded solidly to y=0 (-1.50m)
      fillRegion(g, bx - 2, 0, bz - 2, bx + 2, DECK_Y - 3, bz + 2, m.tarredOak, 'timber');
      // Submerged rock-crib collar at base (y = 0..14)
      fillRegion(g, bx - 4, 0, bz - 4, bx + 4, 12, bz + 4, m.graniteDeep, 'ashlar');
      // Iron piling collar bands
      if (!isFar) {
        fillRegion(g, bx - 3, GRADE + 2, bz - 3, bx + 3, GRADE + 3, bz + 3, m.ironDark, MAT_METAL);
        fillRegion(g, bx - 3, DECK_Y - 8, bz - 3, bx + 3, DECK_Y - 7, bz + 3, m.ironDark, MAT_METAL);
      }
    }
    // Heavy transverse oak cap beam beneath jetty deck
    fillRegion(g, a + 6, DECK_Y - 5, bz - 3, b - 6, DECK_Y - 2, bz + 3, m.oakBeam, 'timber');
    // Transverse X-bracing (cross-scissor struts) between outer & inner pilings
    stampTimberStrut(g, a + 10, GRADE + 4, bz, a + 36, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
    stampTimberStrut(g, a + 36, GRADE + 4, bz, a + 10, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
    stampTimberStrut(g, b - 36, GRADE + 4, bz, b - 10, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
    stampTimberStrut(g, b - 10, GRADE + 4, bz, b - 36, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
  }
  // Longitudinal cross-scissor X-bracing along both outer flanks (a+10 & b-10)
  for (let i = 0; i < midBentsZ.length - 1; i += 1) {
    const z0 = midBentsZ[i];
    const z1 = midBentsZ[i + 1];
    for (const fx of [a + 10, b - 10]) {
      stampTimberStrut(g, fx, GRADE + 4, z0, fx, DECK_Y - 6, z1, 1, m.oakBeam, 'timber');
      stampTimberStrut(g, fx, DECK_Y - 6, z0, fx, GRADE + 4, z1, 1, m.oakBeam, 'timber');
    }
  }
  // Longitudinal heavy oak deck stringers & weathered oak deck planks (z = 56..144)
  for (const sx of [a + 10, a + 36, mid, b - 36, b - 10]) {
    fillRegion(g, sx - 2, DECK_Y - 3, c + 40, sx + 2, DECK_Y - 1, 146, m.oakBeam, 'timber');
  }
  fillRegion(g, a + 6, DECK_Y - 1, c + 40, b - 6, DECK_Y, 146, m.oakPlank, 'timber');
  // Wheel-curb timber bumpers along main jetty deck edges
  fillRegion(g, a + 6, DECK_Y + 1, c + 40, a + 9, DECK_Y + 3, 146, m.tarredOak, 'timber');
  fillRegion(g, b - 9, DECK_Y + 1, c + 40, b - 6, DECK_Y + 3, 146, m.tarredOak, 'timber');

  // =========================================================================
  // 3. WIDE T-HEAD DEEPWATER BERTHING QUAY, CRIB PIERS & FENDERS (z = 144..204)
  // =========================================================================
  const tHeadBentsZ = [152, 176, 198];
  const tHeadXs = [a + 4, a + 32, a + 58, b - 58, b - 32, b - 4];

  // Rock-filled heavy timber crib caissons under the central crane zone & T-head corners
  for (const [cx0, cx1, cz0, cz1] of [
    [mid - 20, mid + 20, 160, 192],
    [a + 2, a + 24, 150, 198],
    [b - 24, b - 2, 150, 198],
  ]) {
    fillRegion(g, cx0, 0, cz0, cx1, GRADE + 4, cz1, m.graniteDeep, 'ashlar');
    fillRegion(g, cx0 - 1, 10, cz0 - 1, cx1 + 1, 13, cz1 + 1, m.tarredOak, 'timber');
    fillRegion(g, cx0 - 1, GRADE + 1, cz0 - 1, cx1 + 1, GRADE + 4, cz1 + 1, m.tarredOak, 'timber');
  }

  for (const bz of tHeadBentsZ) {
    for (const bx of tHeadXs) {
      fillRegion(g, bx - 2, 0, bz - 2, bx + 2, DECK_Y - 3, bz + 2, m.tarredOak, 'timber');
    }
    fillRegion(g, a, DECK_Y - 5, bz - 3, b, DECK_Y - 2, bz + 3, m.oakBeam, 'timber');
    // Transverse X-bracing under T-head deck
    stampTimberStrut(g, a + 4, GRADE + 5, bz, a + 32, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
    stampTimberStrut(g, a + 32, GRADE + 5, bz, a + 4, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
    stampTimberStrut(g, b - 32, GRADE + 5, bz, b - 4, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
    stampTimberStrut(g, b - 4, GRADE + 5, bz, b - 32, DECK_Y - 6, bz, 1, m.oakBeam, 'timber');
  }
  for (let i = 0; i < tHeadBentsZ.length - 1; i += 1) {
    const z0 = tHeadBentsZ[i];
    const z1 = tHeadBentsZ[i + 1];
    for (const fx of [a + 4, b - 4]) {
      stampTimberStrut(g, fx, GRADE + 5, z0, fx, DECK_Y - 6, z1, 1, m.oakBeam, 'timber');
      stampTimberStrut(g, fx, DECK_Y - 6, z0, fx, GRADE + 5, z1, 1, m.oakBeam, 'timber');
    }
  }
  // Full-width T-head heavy oak plank deck (x = a..b, z = 144..204)
  fillRegion(g, a, DECK_Y - 2, 144, b, DECK_Y, d, m.oakPlank, 'timber');
  fillRegion(g, a, DECK_Y + 1, 144, a + 3, DECK_Y + 3, d, m.tarredOak, 'timber');
  fillRegion(g, b - 3, DECK_Y + 1, 144, b, DECK_Y + 3, d, m.tarredOak, 'timber');
  fillRegion(g, a, DECK_Y + 1, d - 3, b, DECK_Y + 3, d, m.tarredOak, 'timber');

  // Heavy oak rubbing fender pilings along seaward +Z and outer T-head flanks
  for (let fx = a + 8; fx <= b - 8; fx += 18) {
    stampFenderPiling(g, fx, d + 2, DECK_Y + 12, m, isFar);
  }
  for (const fz of [154, 176, 198]) {
    stampFenderPiling(g, a - 2, fz, DECK_Y + 12, m, isFar);
    stampFenderPiling(g, b + 2, fz, DECK_Y + 12, m, isFar);
  }
  // Horizontal oak rubbing wales tying seaward fenders
  fillRegion(g, a + 4, DECK_Y - 8, d + 1, b - 4, DECK_Y - 5, d + 3, m.oakBeam, 'timber');
  fillRegion(g, a + 4, GRADE + 6, d + 1, b - 4, GRADE + 9, d + 3, m.tarredOak, 'timber');

  // Six cast-iron mushroom mooring bollards along berthing edges
  for (const [bx, bz] of [
    [a + 14, 152],
    [b - 14, 152],
    [a + 12, d - 8],
    [mid - 26, d - 8],
    [mid + 26, d - 8],
    [b - 12, d - 8],
  ]) {
    stampMooringBollard(g, bx, DECK_Y + 1, bz, m, isFar);
  }

  // Twin harbor corner signal-beacon masts at seaward T-head corners (`glassPanes` + `clothParts`)
  stampSignalBeaconMast(g, a + 8, DECK_Y + 1, d - 16, m, panes, clothRaw, 0.4, 0xb8382c, isFar);
  stampSignalBeaconMast(g, b - 8, DECK_Y + 1, d - 16, m, panes, clothRaw, 1.9, 0x245d78, isFar);

  // =========================================================================
  // 4. PASSABLE TIMBER-AND-STONE DOCKMASTER WATCHHOUSE & CARGO AWNING (z = 60..116)
  // =========================================================================
  const wX0 = a + 8; // 28
  const wX1 = a + 48; // 68 (leaves x = 69..136 completely open pass-through cargo thoroughfare!)
  const wZ0 = 62;
  const wZ1 = 114;
  const wMidX = Math.floor((wX0 + wX1) / 2); // 48
  const wMidZ = Math.floor((wZ0 + wZ1) / 2); // 88

  // Lower dressed coastal stone knee-wall + upper timber-framed plaster walls
  fillRegion(g, wX0, DECK_Y + 1, wZ0, wX1, DECK_Y + 16, wZ0 + 3, m.graniteMid, 'ashlar');
  fillRegion(g, wX0, DECK_Y + 1, wZ1 - 3, wX1, DECK_Y + 16, wZ1, m.graniteMid, 'ashlar');
  fillRegion(g, wX0, DECK_Y + 1, wZ0, wX0 + 3, DECK_Y + 16, wZ1, m.graniteMid, 'ashlar');
  fillRegion(g, wX1 - 3, DECK_Y + 1, wZ0, wX1, DECK_Y + 16, wZ1, m.graniteMid, 'ashlar');

  fillRegion(g, wX0, DECK_Y + 17, wZ0, wX1, WATCH_PLATE_Y, wZ0 + 3, m.plasterWarm, 'plaster');
  fillRegion(g, wX0, DECK_Y + 17, wZ1 - 3, wX1, WATCH_PLATE_Y, wZ1, m.plasterWarm, 'plaster');
  fillRegion(g, wX0, DECK_Y + 17, wZ0, wX0 + 3, WATCH_PLATE_Y, wZ1, m.plasterWarm, 'plaster');
  fillRegion(g, wX1 - 3, DECK_Y + 17, wZ0, wX1, WATCH_PLATE_Y, wZ1, m.plasterWarm, 'plaster');
  clearRegion(g, wX0 + 4, DECK_Y + 1, wZ0 + 4, wX1 - 4, WATCH_PLATE_Y - 2, wZ1 - 4);

  // Heavy exposed tarred-oak corner posts, mid-studs & horizontal wall-plate timber framing
  for (const tx of [wX0, wMidX, wX1]) {
    fillRegion(g, tx - 1, DECK_Y + 1, wZ0 - 1, tx + 1, WATCH_PLATE_Y, wZ0 + 1, m.tarredOak, 'timber');
    fillRegion(g, tx - 1, DECK_Y + 1, wZ1 - 1, tx + 1, WATCH_PLATE_Y, wZ1 + 1, m.tarredOak, 'timber');
  }
  for (const tz of [wZ0, wMidZ, wZ1]) {
    fillRegion(g, wX0 - 1, DECK_Y + 1, tz - 1, wX0 + 1, WATCH_PLATE_Y, tz + 1, m.tarredOak, 'timber');
    fillRegion(g, wX1 - 1, DECK_Y + 1, tz - 1, wX1 + 1, WATCH_PLATE_Y, tz + 1, m.tarredOak, 'timber');
  }
  fillRegion(g, wX0 - 1, DECK_Y + 16, wZ0 - 1, wX1 + 1, DECK_Y + 18, wZ1 + 1, m.oakBeam, 'timber');
  clearRegion(g, wX0 + 4, DECK_Y + 16, wZ0 + 4, wX1 - 4, DECK_Y + 18, wZ1 - 4);

  // Wide passable doorway on +X watchhouse wall opening directly onto jetty deck
  clearRegion(g, wX1 - 5, DECK_Y + 1, wMidZ - 11, wX1 + 2, DECK_Y + 38, wMidZ + 11);
  fillRegion(g, wX1 - 2, DECK_Y + 38, wMidZ - 13, wX1 + 2, DECK_Y + 41, wMidZ + 13, m.oakBeam, 'timber');

  // Recessed glazed harbor watchhouse windows (`glassPanes`) on -X, -Z, +Z walls
  stampWatchWindowX(g, wZ0 + 14, DECK_Y + 20, 18, 5, wX0, -1, m, panes, isFar);
  stampWatchWindowX(g, wZ1 - 14, DECK_Y + 20, 18, 5, wX0, -1, m, panes, isFar);
  stampWatchWindowZ(g, wMidX, DECK_Y + 20, 18, 7, wZ0, -1, m, panes, isFar);
  stampWatchWindowZ(g, wMidX, DECK_Y + 20, 18, 7, wZ1, 1, m, panes, isFar);

  // Steep coastal slate gable roof over watchhouse (ridge along Z-axis)
  const wHalfX = Math.floor((wX1 - wX0) / 2) + 5; // 25
  for (let dx = 0; dx <= wHalfX; dx += 1) {
    const ry = WATCH_PLATE_Y + Math.round((wHalfX - dx) * 0.85);
    fillRegion(g, wMidX - dx, ry - 1, wZ0 - 5, wMidX - dx, ry + 1, wZ1 + 5, m.slateRoof, 'tile');
    fillRegion(g, wMidX + dx, ry - 1, wZ0 - 5, wMidX + dx, ry + 1, wZ1 + 5, m.slateRoof, 'tile');
    // Gable end timber-and-plaster infill
    if (dx <= wHalfX - 5) {
      fillRegion(g, wMidX - dx, WATCH_PLATE_Y, wZ0, wMidX - dx, ry - 1, wZ0 + 3, m.plasterWarm, 'plaster');
      fillRegion(g, wMidX + dx, WATCH_PLATE_Y, wZ0, wMidX + dx, ry - 1, wZ0 + 3, m.plasterWarm, 'plaster');
      fillRegion(g, wMidX - dx, WATCH_PLATE_Y, wZ1 - 3, wMidX - dx, ry - 1, wZ1, m.plasterWarm, 'plaster');
      fillRegion(g, wMidX + dx, WATCH_PLATE_Y, wZ1 - 3, wMidX + dx, ry - 1, wZ1, m.plasterWarm, 'plaster');
    }
  }
  const wRidgeY = WATCH_PLATE_Y + Math.round(wHalfX * 0.85);
  fillRegion(g, wMidX - 1, wRidgeY + 1, wZ0 - 5, wMidX + 1, wRidgeY + 3, wZ1 + 5, m.slateDark, 'tile');
  // Coastal granite chimney flue on -Z watchhouse flank
  fillRegion(g, wX0 + 4, DECK_Y + 1, wZ0 + 4, wX0 + 11, wRidgeY + 12, wZ0 + 11, m.graniteMid, 'ashlar');
  fillRegion(g, wX0 + 3, wRidgeY + 11, wZ0 + 3, wX0 + 12, wRidgeY + 13, wZ0 + 12, m.capstone, 'ashlar');

  // Opposite (+X) Cantilevered Timber Cargo-Weighing Canopy & Sailcloth Awning (`货棚帆布`)
  const canX0 = b - 34; // 110
  const canX1 = b - 10; // 134
  for (const cz of [70, 96, 122]) {
    fillRegion(g, canX1 - 2, DECK_Y + 1, cz - 2, canX1 + 2, DECK_Y + 42, cz + 2, m.tarredOak, 'timber');
    // Cantilevered horizontal timber outrigger beam projecting over cargo staging bay
    fillRegion(g, canX0, DECK_Y + 38, cz - 1, canX1 + 3, DECK_Y + 41, cz + 1, m.oakBeam, 'timber');
    stampTimberStrut(g, canX1, DECK_Y + 24, cz, canX0 + 8, DECK_Y + 38, cz, 1, m.oakPlank, 'timber');
  }
  fillRegion(g, canX0, DECK_Y + 41, 68, canX0 + 2, DECK_Y + 43, 124, m.oakPlank, 'timber');
  fillRegion(g, canX1 - 1, DECK_Y + 42, 68, canX1 + 2, DECK_Y + 44, 124, m.oakBeam, 'timber');
  // Two animated sailcloth cargo canopy sheets (`clothParts`)
  clothRaw.push(
    { gx: (canX0 + canX1) * 0.5, gy: DECK_Y + 41, gz: 83, rot: [Math.PI / 2, 0, 0], size: [+(24 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0xe3d6bd, pin: 'top', amplitude: 0.06, phase: 0.7 },
    { gx: (canX0 + canX1) * 0.5, gy: DECK_Y + 41, gz: 109, rot: [Math.PI / 2, 0, 0], size: [+(24 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0x356478, pin: 'top', amplitude: 0.06, phase: 1.8 }
  );

  // =========================================================================
  // 5. TOWERING HEAVY-TIMBER TRIANGULAR-TRUSS ROTARY CARGO DERRICK CRANE (100% 6-CONNECTED!)
  // =========================================================================
  const crX = mid; // 82
  const crZ = 176;
  const crBaseY = DECK_Y + 1;

  // Massive octagonal iron-bound timber & granite slewing turntable pedestal
  fillRegion(g, crX - 11, crBaseY, crZ - 11, crX + 11, crBaseY + 6, crZ + 11, m.graniteMid, 'ashlar');
  fillRegion(g, crX - 9, crBaseY + 7, crZ - 9, crX + 9, crBaseY + 11, crZ + 9, m.tarredOak, 'timber');
  fillRegion(g, crX - 10, crBaseY + 9, crZ - 10, crX + 10, crBaseY + 10, crZ + 10, m.ironDark, MAT_METAL);
  fillRegion(g, crX - 7, crBaseY + 12, crZ - 7, crX + 7, crBaseY + 14, crZ + 7, m.ironSteel, MAT_METAL);

  // Towering heavy-timber kingpost mast (y = crBaseY+14 .. 176)
  const mastTopY = 176;
  fillRegion(g, crX - 3, crBaseY + 14, crZ - 3, crX + 3, mastTopY, crZ + 3, m.tarredOak, 'timber');
  // Forged-iron collar bands along derrick mast
  for (let my = crBaseY + 28; my <= mastTopY - 8; my += 22) {
    fillRegion(g, crX - 4, my, crZ - 4, crX + 4, my + 2, crZ + 4, m.ironDark, MAT_METAL);
  }
  // Twin inclined A-frame timber backstays anchoring mast solidly to slewing base
  stampTimberStrut(g, crX - 9, crBaseY + 10, crZ - 9, crX - 2, mastTopY - 24, crZ - 2, 1, m.oakBeam, 'timber');
  stampTimberStrut(g, crX + 9, crBaseY + 10, crZ - 9, crX + 2, mastTopY - 24, crZ - 2, 1, m.oakBeam, 'timber');
  // Heavy iron masthead cap & bronze swivel finial
  fillRegion(g, crX - 4, mastTopY, crZ - 4, crX + 4, mastTopY + 3, crZ + 4, m.ironDark, MAT_METAL);
  fillRegion(g, crX - 2, mastTopY + 4, crZ - 2, crX + 2, mastTopY + 8, crZ + 2, m.bronze, MAT_METAL);

  // Winch drum housing, wound cable cylinder & spoked iron hand-crank wheel at crane base
  const winchY = crBaseY + 18;
  fillRegion(g, crX - 7, winchY, crZ - 10, crX + 7, winchY + 9, crZ - 3, m.oakBeam, 'timber');
  fillRegion(g, crX - 5, winchY + 2, crZ - 9, crX + 5, winchY + 7, crZ - 4, m.oakLight, 'timber');
  fillRegion(g, crX - 9, winchY + 1, crZ - 8, crX - 8, winchY + 8, crZ - 5, m.ironDark, MAT_METAL);
  fillRegion(g, crX + 8, winchY + 1, crZ - 8, crX + 9, winchY + 8, crZ - 5, m.ironDark, MAT_METAL);
  if (!isFar) {
    // Spoked iron crank wheels on both sides of winch drum
    fillRegion(g, crX - 10, winchY + 4, crZ - 11, crX - 10, winchY + 5, crZ - 2, m.bronze, MAT_METAL);
    fillRegion(g, crX - 10, winchY - 1, crZ - 7, crX - 10, winchY + 10, crZ - 6, m.bronze, MAT_METAL);
    fillRegion(g, crX + 10, winchY + 4, crZ - 11, crX + 10, winchY + 5, crZ - 2, m.bronze, MAT_METAL);
    fillRegion(g, crX + 10, winchY - 1, crZ - 7, crX + 10, winchY + 10, crZ - 6, m.bronze, MAT_METAL);
  }

  // Projecting angled triangular-truss heavy-timber cargo jib boom (+Z out to z = 222, y = 164)
  const jibBaseY = crBaseY + 36; // y = 91
  const jibTipY = 164;
  const jibTipZ = 222;
  // Twin lower compression chords of the triangular jib truss
  stampTimberStrut(g, crX - 3, jibBaseY, crZ + 2, crX - 1, jibTipY, jibTipZ, 1, m.oakBeam, 'timber');
  stampTimberStrut(g, crX + 3, jibBaseY, crZ + 2, crX + 1, jibTipY, jibTipZ, 1, m.oakBeam, 'timber');
  // Upper steel/iron tension tie-rods from masthead (y = 175) down to jib boom tip (z = 222, y = 164)
  stampTimberStrut(g, crX - 2, mastTopY - 1, crZ + 2, crX - 1, jibTipY + 2, jibTipZ, 1, m.ironSteel, MAT_METAL);
  stampTimberStrut(g, crX + 2, mastTopY - 1, crZ + 2, crX + 1, jibTipY + 2, jibTipZ, 1, m.ironSteel, MAT_METAL);
  // Intermediate triangular truss web cross-braces between lower jib boom and mast/tie-rods
  if (!isFar) {
    stampTimberStrut(g, crX, jibBaseY + 22, crZ + 14, crX, mastTopY - 10, crZ + 14, 1, m.oakPlank, 'timber');
    stampTimberStrut(g, crX, jibBaseY + 44, crZ + 28, crX, mastTopY - 12, crZ + 28, 1, m.oakPlank, 'timber');
  }
  // Boom tip iron head-sheave pulley block, taut hoist chain & heavy cargo hook (100% 6-connected!)
  fillRegion(g, crX - 3, jibTipY - 4, jibTipZ - 3, crX + 3, jibTipY + 3, jibTipZ + 2, m.ironDark, MAT_METAL);
  fillRegion(g, crX - 1, jibTipY - 5, jibTipZ - 2, crX + 1, jibTipY - 1, jibTipZ + 1, m.bronze, MAT_METAL);
  // Taut forged-iron hoist chain descending straight down from pulley block
  const hookY = 114;
  fillRegion(g, crX, hookY + 6, jibTipZ - 1, crX + 1, jibTipY - 4, jibTipZ, m.ironSteel, MAT_METAL);
  // Heavy iron spreader bar & curved cargo hook
  fillRegion(g, crX - 4, hookY + 4, jibTipZ - 2, crX + 5, hookY + 6, jibTipZ + 1, m.ironDark, MAT_METAL);
  fillRegion(g, crX - 2, hookY, jibTipZ - 1, crX - 1, hookY + 4, jibTipZ, m.ironSteel, MAT_METAL);
  fillRegion(g, crX - 2, hookY - 1, jibTipZ - 1, crX + 3, hookY, jibTipZ, m.ironSteel, MAT_METAL);

  // =========================================================================
  // 6. GROUNDING PRUNE, INSPECT HOOK & METADATA PACKAGING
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
        tint: p.tint ?? 0xcbe4f0,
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
  const watchClear = +((WATCH_PLATE_Y - DECK_Y) * VS).toFixed(4);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'harbor_jetty_timber_causeway_deck',
        kind: 'timber_jetty_deck',
        floorId: 0,
        floorY: deckMeters,
        ceiling: 4.5,
        x: lx(mid + 12),
        z: lz(100),
        hx: +(34 * VS).toFixed(4),
        hz: +(46 * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'harbor_dockmaster_watchhouse_1f',
        kind: 'dockmaster_watchhouse',
        floorId: 0,
        floorY: deckMeters,
        ceiling: watchClear,
        x: lx(wMidX),
        z: lz(wMidZ),
        hx: +(((wX1 - wX0 - 8) * 0.5) * VS).toFixed(4),
        hz: +(((wZ1 - wZ0 - 8) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(wX1), z: lz(wMidZ), hx: +(3 * VS).toFixed(4), hz: +(11 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'harbor_thead_cargo_unloading_quay',
        kind: 'cargo_unloading_quay',
        floorId: 0,
        floorY: deckMeters,
        ceiling: 6.5,
        x: lx(mid),
        z: lz(174),
        hx: +(((b - a) * 0.5) * VS).toFixed(4),
        hz: +(30 * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
    ]),
  });

  const fullInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    furnitureZones: [
      { floor: 0, x: wMidX - 6, z: wMidZ, tag: 'dockmaster_manifest_ledger_desk', reservedOnly: true },
      { floor: 0, x: canX0 + 10, z: 96, tag: 'harbor_cargo_weighing_scales', reservedOnly: true },
      { floor: 0, x: a + 24, z: 176, tag: 'tarred_rope_coil_and_cask_zone', reservedOnly: true },
      { floor: 0, x: b - 24, z: 176, tag: 'unloaded_shipping_crate_staging', reservedOnly: true },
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
    h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_timber_jetty_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_timber_jetty_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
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
      id: 'deepwater_timber_jetty_station',
      kind: 'station',
      domain: 'timber_jetty',
      socket: 'sock_timber_jetty_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,9,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"deepwater_jetty_deck","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":2.8,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"deepwater_jetty_deck"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"deepwater_jetty_deck","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":2.8,"floorY":0,"ceiling":3.5},{"roomId":"deepwater_jetty_deck_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.8}],"connectors":[{"id":"door_alt_deepwater_jetty_deck_alcove","kind":"doorway","from":"deepwater_jetty_deck","to":"deepwater_jetty_deck_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"deepwater_jetty_deck_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"deepwater_jetty_deck"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
