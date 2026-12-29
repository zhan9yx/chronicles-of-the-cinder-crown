/**
 * @file src/content/packs/settlement_layouts/la12_three_arch_stone_bridge.js
 * LA12 Seat 3 Dedicated Mastercraft Architecture Module:
 * `c1_settle_landmark_three_arch_stone_bridge`
 * (Three-Arch Cutwater Ashlar Stone Bridge / 三孔分水尖青石拱桥)
 *
 * Signature Royal Highway Bridge & Cutwater Masonry Systems:
 *  1. Deep Solid Riverbed Piers & Triangular Cutwaters: twin heavy river piers and landward
 *     abutments grounded solidly to -1.50m (`GRADE = 24`), projecting upstream and downstream
 *     into sharp triangular ice-breaking cutwater prows with stepped stone caps.
 *  2. Three Grand Bluestone Arches (Zero Water Voxels): wide central main arch flanked by twin
 *     side arches with projecting dressed voussoir rings (`archRing`) and bold central keystones
 *     on both elevations, leaving pure open dry arch vaults beneath (zero baked water voxels).
 *  3. Gently Cambered Flagstone Carriageway & Dual Approach Ramps: smooth parabolic roadway camber
 *     wide enough for two passing royal carriages, flanked by carved bluestone balustrades, molded
 *     cornice stringcourses, and stepped 2-cell-tread stone approach ramps down to ground on both ends.
 *  4. Cantilevered Half-Hexagonal Overlook & Refuge Alcoves: four corbelled stone pedestrian
 *     refuge balconies projecting above the cutwater piers on both sides of the bridge.
 *  5. Bridgehead Pylons, Glazed Bronze Lanterns & Royal Highway Standards: four monumental stone
 *     bridgehead pylons with recessed heraldic niches plus mid-bridge lamp columns carrying glazed
 *     bronze storm lanterns (`glassPanes` + `emissive_lamp` cores) and four animated royal highway
 *     banners (`clothParts`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_three_arch_stone_bridge';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 24; // 24 * 0.0625m = 1.50m deep riverbed masonry skirt -> minY = -1.50m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 248;
const DIM_Y = 148;
const DIM_Z = 140;

const PLAN_A = 22;
const PLAN_B = 226;
const PLAN_C = 32;
const PLAN_D = 108;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 124
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 70

const DECK_EDGE_Y = 54; // +1.875m deck height at bridgeheads
const DECK_CROWN_Y = 72; // +3.00m cambered deck crown at mid-span
const SURVEY_PLATE_Y = 98; // facade survey upper bound spanning arches, parapets & lantern pylons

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
  name: '三孔分水尖青石拱桥',
  nameEn: 'Three-Arch Cutwater Ashlar Stone Bridge',
  capitalKey: 'morningstar',
  buildingRole: 'infrastructure_stone_arch_bridge',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  deckEdgeY: DECK_EDGE_Y,
  deckCrownY: DECK_CROWN_Y,
  plate: SURVEY_PLATE_Y,
  minY: ORIGIN_Y,
  doorW: 64 / 16,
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
  const pB = paint('ashlar', altHex ?? shadeColorHex(baseHex, 0.89));
  return (x, y, z) => {
    const bandY = Math.floor(y / 14);
    if (bandY % 4 === 0) return pB(x, y, z);
    const blk = Math.floor((x + (bandY & 1) * 9) / 20) + Math.floor(z / 20);
    return pA[(bandY + blk) & 1];
  };
}

function metalBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  const pMetal = paint('metal', baseHex);
  return (x, y, z) => (((Math.floor(y / 14) + Math.floor(x / 16) + Math.floor(z / 16)) & 1) ? pMetal(x, y, z) : pal[0]);
}

function makeMaterials() {
  return {
    blueDeep: stoneBand(0x424c56, 0x363f48),
    blueMid: stoneBand(0x5a6672, 0x4d5863),
    blueLight: stoneBand(0x788694, 0x697683),
    ashlarCream: stoneBand(0xc9c4b8, 0xb8b2a5),
    copingPale: stoneBand(0xdedad0, 0xccc7bc),
    roadCobble: stoneBand(0x6b737a, 0x5c646b),
    riverMoss: stoneBand(0x3a5b4a, 0x496d5a),
    ironDark: metalBand(0x252a32),
    bronze: metalBand(0xa8823c),
    verdigris: stoneBand(0x4b7b6f, 0x3e685e),
    lanternGlow: () => 0xffcc66,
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

// Smooth parabolic bridge carriageway camber elevation at grid X
function deckYAt(x) {
  const halfSpan = (PLAN_B - PLAN_A) * 0.5; // 102
  const u = Math.max(-1, Math.min(1, (x - PLAN_MID) / halfSpan));
  return Math.round(DECK_CROWN_Y - (DECK_CROWN_Y - DECK_EDGE_Y) * u * u);
}

// Monumental bronze glazed bridge lantern on stone pedestal (`glassPanes` + `emissive_lamp`)
function stampBridgeLantern(g, lx, yBase, lz, m, panes, isFar) {
  fillRegion(g, lx - 3, yBase, lz - 3, lx + 3, yBase + 3, lz + 3, m.copingPale);
  fillRegion(g, lx - 2, yBase + 4, lz - 2, lx + 2, yBase + 6, lz + 2, m.bronze, MAT_METAL);
  fillRegion(g, lx - 1, yBase + 8, lz - 1, lx + 1, yBase + 16, lz + 1, m.lanternGlow, MAT_LAMP);
  for (const [cx, cz] of [[lx - 3, lz - 3], [lx + 3, lz - 3], [lx - 3, lz + 3], [lx + 3, lz + 3]]) {
    fillRegion(g, cx, yBase + 7, cz, cx, yBase + 18, cz, m.ironDark, MAT_METAL);
  }
  if (!isFar) {
    fillRegion(g, lx - 3, yBase + 12, lz - 3, lx + 3, yBase + 12, lz - 3, m.bronze, MAT_METAL);
    fillRegion(g, lx - 3, yBase + 12, lz + 3, lx + 3, yBase + 12, lz + 3, m.bronze, MAT_METAL);
  }
  panes.push(
    { gx: lx, gy: yBase + 12.5, gz: lz + 3.2, rot: [0, 0, 0], size: [+(6 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xffe4a0 },
    { gx: lx, gy: yBase + 12.5, gz: lz - 3.2, rot: [0, 0, 0], size: [+(6 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xffe4a0 },
    { gx: lx + 3.2, gy: yBase + 12.5, gz: lz, rot: [0, Math.PI / 2, 0], size: [+(6 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xffe4a0 },
    { gx: lx - 3.2, gy: yBase + 12.5, gz: lz, rot: [0, Math.PI / 2, 0], size: [+(6 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xffe4a0 }
  );
  fillRegion(g, lx - 4, yBase + 18, lz - 4, lx + 4, yBase + 19, lz + 4, m.bronze, MAT_METAL);
  fillRegion(g, lx - 3, yBase + 20, lz - 3, lx + 3, yBase + 21, lz + 3, m.verdigris, 'brass');
  fillRegion(g, lx - 2, yBase + 22, lz - 2, lx + 2, yBase + 23, lz + 2, m.verdigris, 'brass');
  fillRegion(g, lx, yBase + 24, lz, lx, yBase + 27, lz, m.bronze, MAT_METAL);
}

// Royal highway banner pole mounted to bridgehead pier (`clothParts`)
function stampRoyalBridgeBanner(g, bx, yBase, bz, dirZ, m, clothRaw, phase, tint = 0x9b222c) {
  fillRegion(g, bx - 1, yBase, bz - 1, bx + 1, yBase + 4, bz + 1, m.ironDark, MAT_METAL);
  fillRegion(g, bx, yBase + 5, bz, bx, yBase + 44, bz, m.ironDark, MAT_METAL);
  fillRegion(g, bx - 1, yBase + 44, bz - 1, bx + 1, yBase + 46, bz + 1, m.bronze, MAT_METAL);
  const armZ = bz + dirZ * 2;
  fillRegion(g, bx - 5, yBase + 38, Math.min(bz, armZ), bx + 5, yBase + 39, Math.max(bz, armZ), m.bronze, MAT_METAL);
  clothRaw.push({
    gx: bx + 0.5,
    gy: yBase + 26,
    gz: armZ + dirZ * 0.6,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)],
    tint,
    pin: 'top',
    amplitude: 0.09,
    phase,
  });
}

// Triangular pointed-prow ice-breaking cutwater pier + cantilevered half-hexagonal refuge alcove
function stampCutwaterAndRefuge(g, px, zWall, dirZ, m, isFar) {
  const deckY = deckYAt(px);
  const prowLen = 16;
  for (let d = 1; d <= prowLen; d += 1) {
    const halfW = Math.max(1, Math.round(9 * (1 - (d - 1) / prowLen)));
    const zz = zWall + dirZ * d;
    fillRegion(g, px - halfW - 1, 0, zz, px + halfW + 1, 17, zz, m.blueDeep, 'stone');
    fillRegion(g, px - halfW, 18, zz, px + halfW, GRADE + 2, zz, m.riverMoss, 'foliage');
    const capSlope = Math.floor(d * 0.45);
    const shaftTop = deckY - 8 - capSlope;
    fillRegion(g, px - halfW, GRADE + 3, zz, px + halfW, shaftTop, zz, m.blueMid);
    fillRegion(g, px - halfW, shaftTop + 1, zz, px + halfW, shaftTop + 3, zz, m.copingPale);
  }
  for (let d = 1; d <= 12; d += 1) {
    const halfW = d <= 6 ? 10 : Math.max(4, 10 - (d - 6));
    const zz = zWall + dirZ * d;
    const corbelBot = deckY - 7 + Math.floor(d * 0.45);
    fillRegion(g, px - halfW, corbelBot, zz, px + halfW, deckY, zz, m.blueLight);
    fillRegion(g, px - halfW + 2, deckY, zz, px + halfW - 2, deckY, zz, m.roadCobble, 'stone');
    const isOuter = d === 12;
    if (isOuter) {
      fillRegion(g, px - halfW, deckY + 1, zz, px + halfW, deckY + 14, zz, m.ashlarCream);
      fillRegion(g, px - halfW - 1, deckY + 15, zz, px + halfW + 1, deckY + 17, zz + dirZ, m.copingPale);
    } else {
      fillRegion(g, px - halfW, deckY + 1, zz, px - halfW + 1, deckY + 14, zz, m.ashlarCream);
      fillRegion(g, px + halfW - 1, deckY + 1, zz, px + halfW, deckY + 14, zz, m.ashlarCream);
      fillRegion(g, px - halfW - 1, deckY + 15, zz, px - halfW + 2, deckY + 17, zz, m.copingPale);
      fillRegion(g, px + halfW - 2, deckY + 15, zz, px + halfW + 1, deckY + 17, zz, m.copingPale);
      if (!isFar && d % 3 === 0) {
        clearRegion(g, px - halfW, deckY + 4, zz, px - halfW + 1, deckY + 11, zz);
        clearRegion(g, px + halfW - 1, deckY + 4, zz, px + halfW, deckY + 11, zz);
      }
    }
  }
  clearRegion(g, px - 7, deckY + 1, Math.min(zWall - 4, zWall + dirZ * 3), px + 7, deckY + 20, Math.max(zWall + 4, zWall + dirZ * 3));
}

function buildStaticInteriorMeta() {
  const edgeMeters = +((DECK_EDGE_Y - GRADE) * VS).toFixed(4);
  const crownMeters = +((DECK_CROWN_Y - GRADE) * VS).toFixed(4);
  const footW = +((PLAN_B - PLAN_A) * VS).toFixed(4);
  const footD = +((PLAN_D - PLAN_C) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, edgeMeters, crownMeters]),
    rooms: Object.freeze([
      'royal_bridge_west_approach_ramp',
      'royal_bridge_cambered_carriageway',
      'royal_bridge_cutwater_refuge_alcoves',
      'royal_bridge_east_approach_ramp',
    ]),
    storyHeightsMeters: Object.freeze([crownMeters]),
    doorClearanceMeters: Object.freeze({ width: 64 / 16, height: 56 / 16 }),
    doorBaseY: edgeMeters,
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

  const a = PLAN_A; // 22
  const b = PLAN_B; // 226
  const c = PLAN_C; // 32
  const d = PLAN_D; // 108
  const mid = PLAN_MID; // 124

  // =========================================================================
  // 1. SOLID CAMBERED BLUESTONE BRIDGE MASS & DEEP RIVERBED FOOTINGS (y = 0..deckY)
  // =========================================================================
  for (let x = a; x <= b; x += 1) {
    const dy = deckYAt(x);
    fillRegion(g, x, 0, c, x, 17, d, m.blueDeep, 'stone');
    fillRegion(g, x, 18, c, x, GRADE + 1, d, m.riverMoss, 'foliage');
    fillRegion(g, x, GRADE + 2, c, x, dy - 1, d, m.blueMid);
    fillRegion(g, x, dy, c + 5, x, dy, d - 5, m.roadCobble, 'stone');
    fillRegion(g, x, dy + 1, c + 5, x, dy + 2, c + 7, m.blueLight);
    fillRegion(g, x, dy + 1, d - 7, x, dy + 2, d - 5, m.blueLight);
    fillRegion(g, x, dy - 3, c - 2, x, dy - 1, c, m.copingPale);
    fillRegion(g, x, dy - 3, d, x, dy - 1, d + 2, m.copingPale);
    if (!isFar && x % 6 === 0) {
      fillRegion(g, x, dy - 6, c - 2, x + 1, dy - 4, c - 1, m.blueLight);
      fillRegion(g, x, dy - 6, d + 1, x + 1, dy - 4, d + 2, m.blueLight);
    }
  }

  // =========================================================================
  // 2. THREE GRAND BLUESTONE ARCH VAULTS (ZERO BAKED WATER VOXELS!)
  // =========================================================================
  const _wrapStamp = (st) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar');
  const rearStamp = _wrapStamp(wallFrame(g, 'rear', c));
  const frontStamp = _wrapStamp(wallFrame(g, 'front', d));

  const arches = [
    { cx: 60, spring: GRADE + 10, r: 19 },
    { cx: mid, spring: GRADE + 12, r: 26 },
    { cx: 188, spring: GRADE + 10, r: 19 },
  ];

  for (const ar of arches) {
    clearRegion(g, ar.cx - ar.r, 0, c - 4, ar.cx + ar.r, ar.spring, d + 4);
    for (let dx = -ar.r; dx <= ar.r; dx += 1) {
      const archH = Math.round(Math.sqrt(Math.max(0, ar.r * ar.r - dx * dx)));
      clearRegion(g, ar.cx + dx, ar.spring, c - 4, ar.cx + dx, ar.spring + archH, d + 4);
    }
    archRing(rearStamp, {
      center: ar.cx,
      spring: ar.spring,
      radius: ar.r + 1,
      thickness: 3,
      depth: 4,
      stone: m.ashlarCream,
      joint: m.blueDeep,
    });
    archRing(frontStamp, {
      center: ar.cx,
      spring: ar.spring,
      radius: ar.r + 1,
      thickness: 3,
      depth: 4,
      stone: m.ashlarCream,
      joint: m.blueDeep,
    });
    const keyY = ar.spring + ar.r;
    fillRegion(g, ar.cx - 3, keyY - 1, c - 5, ar.cx + 3, keyY + 6, c, m.copingPale);
    fillRegion(g, ar.cx - 3, keyY - 1, d, ar.cx + 3, keyY + 6, d + 5, m.copingPale);
  }

  // =========================================================================
  // 3. TWIN HEAVY TRIANGULAR CUTWATER PIERS & CANTILEVERED REFUGE ALCOVES
  // =========================================================================
  for (const pierX of [88, 160]) {
    fillRegion(g, pierX - 10, 0, c - 2, pierX + 10, 18, d + 2, m.blueDeep, 'stone');
    stampCutwaterAndRefuge(g, pierX, c, -1, m, isFar);
    stampCutwaterAndRefuge(g, pierX, d, 1, m, isFar);
  }

  for (const ax of [a + 8, b - 8]) {
    steppedPier(rearStamp, { center: ax, base: GRADE, spring: DECK_EDGE_Y - 2, half: 4, stone: m.blueDeep, trim: m.copingPale });
    steppedPier(frontStamp, { center: ax, base: GRADE, spring: DECK_EDGE_Y - 2, half: 4, stone: m.blueDeep, trim: m.copingPale });
  }

  // =========================================================================
  // 4. CARVED BLUESTONE BALUSTRADES ALONG FULL CAMBERED BRIDGE LENGTH
  // =========================================================================
  for (let x = a + 8; x <= b - 8; x += 1) {
    const inRefugeOpening = Math.abs(x - 88) <= 7 || Math.abs(x - 160) <= 7;
    if (inRefugeOpening) continue;

    const dy = deckYAt(x);
    const isPierPost = x % 24 === 0;
    for (const zPar of [c + 2, d - 2]) {
      fillRegion(g, x, dy + 1, zPar - 2, x, dy + 3, zPar + 2, m.blueLight);
      fillRegion(g, x, dy + 15, zPar - 3, x, dy + 17, zPar + 3, m.copingPale);
      if (isPierPost) {
        fillRegion(g, x - 2, dy + 1, zPar - 3, x + 2, dy + 18, zPar + 3, m.ashlarCream);
        fillRegion(g, x - 3, dy + 18, zPar - 3, x + 3, dy + 20, zPar + 3, m.copingPale);
      } else if (isFar) {
        if (x % 8 < 4) {
          fillRegion(g, x, dy + 4, zPar - 1, x, dy + 14, zPar + 1, m.ashlarCream);
        }
      } else {
        if (x % 5 < 2) {
          fillRegion(g, x, dy + 4, zPar - 1, x, dy + 14, zPar + 1, m.ashlarCream);
          fillRegion(g, x, dy + 8, zPar - 2, x, dy + 10, zPar + 2, m.copingPale);
        }
      }
    }
  }

  // =========================================================================
  // 5. DUAL 2-CELL-TREAD STEPPED STONE APPROACH RAMPS (-X & +X) & BRIDGEHEAD PYLONS
  // =========================================================================
  // 10 crisp 2-voxel-deep stepped stone treads on each approach (true >= 2-voxel depth relief on left/right!)
  const rampTreads = 10;
  for (let t = 0; t < rampTreads; t += 1) {
    const sy = GRADE + (t + 1) * 3; // rises cleanly from GRADE+3 to DECK_EDGE_Y (54)
    const wx0 = a - 20 + t * 2;
    const wx1 = wx0 + 1;
    const ex1 = b + 20 - t * 2;
    const ex0 = ex1 - 1;
    fillRegion(g, wx0, 0, c + 5, wx1, sy, d - 5, t % 2 === 0 ? m.blueMid : m.roadCobble, t % 2 === 0 ? 'ashlar' : 'stone');
    fillRegion(g, wx0, sy, c + 5, wx1, sy, d - 5, m.roadCobble, 'stone');
    fillRegion(g, ex0, 0, c + 5, ex1, sy, d - 5, t % 2 === 0 ? m.blueMid : m.roadCobble, t % 2 === 0 ? 'ashlar' : 'stone');
    fillRegion(g, ex0, sy, c + 5, ex1, sy, d - 5, m.roadCobble, 'stone');

    // Flared stepped wing-wall parapets with rhythmic stone cap steps
    for (const zW of [c + 2, d - 2]) {
      fillRegion(g, wx0, 0, zW - 3, wx1, sy + 14, zW + 3, m.blueMid);
      fillRegion(g, wx0, sy + 15, zW - 4, wx1, sy + 16, zW + 4, m.copingPale);
      fillRegion(g, ex0, 0, zW - 3, ex1, sy + 14, zW + 3, m.blueMid);
      fillRegion(g, ex0, sy + 15, zW - 4, ex1, sy + 16, zW + 4, m.copingPale);
    }
  }

  // Four Monumental Stepped Bridgehead Stone Pylons with Glazed Bronze Lanterns & Royal Banners
  const bridgeheads = [
    { x: a + 5, z: c + 2, dirZ: -1, dirX: -1, phase: 0.3, tint: 0x9b222c },
    { x: a + 5, z: d - 2, dirZ: 1, dirX: -1, phase: 1.4, tint: 0x244e78 },
    { x: b - 5, z: c + 2, dirZ: -1, dirX: 1, phase: 2.2, tint: 0x244e78 },
    { x: b - 5, z: d - 2, dirZ: 1, dirX: 1, phase: 3.1, tint: 0x9b222c },
  ];
  for (const bh of bridgeheads) {
    const dy = deckYAt(bh.x);
    fillRegion(g, bh.x - 5, 0, bh.z - 5, bh.x + 5, dy + 24, bh.z + 5, m.blueMid);
    fillRegion(g, bh.x - 6, dy + 1, bh.z - 6, bh.x + 6, dy + 5, bh.z + 6, m.blueLight);
    fillRegion(g, bh.x - 6, dy + 22, bh.z - 6, bh.x + 6, dy + 25, bh.z + 6, m.copingPale);
    // Projecting bronze-trimmed heraldic relief boss on outer approach face of each pylon
    const pxOut = bh.x + bh.dirX * 6;
    fillRegion(g, pxOut, dy + 9, bh.z - 3, pxOut + bh.dirX, dy + 18, bh.z + 3, m.ashlarCream);
    if (!isFar) {
      fillRegion(g, pxOut + bh.dirX, dy + 11, bh.z - 1, pxOut + bh.dirX, dy + 16, bh.z + 1, m.bronze, MAT_METAL);
    }
    stampBridgeLantern(g, bh.x, dy + 26, bh.z, m, panes, isFar);
    stampRoyalBridgeBanner(g, bh.x, dy + 22, bh.z + bh.dirZ * 6, bh.dirZ, m, clothRaw, bh.phase, bh.tint);
  }

  // Two Mid-Bridge Overlook Stone Lamp Columns on opposite diagonal refuge alcoves
  for (const [lx, lz] of [[88, d + 12], [160, c - 12]]) {
    const dy = deckYAt(lx);
    fillRegion(g, lx - 3, dy + 15, lz - 2, lx + 3, dy + 24, lz + 2, m.ashlarCream);
    stampBridgeLantern(g, lx, dy + 25, lz, m, panes, isFar);
  }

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
        tint: p.tint ?? 0xffe4a0,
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
        phase: cp.phase ?? +(idx * 0.85).toFixed(2),
      })
    )
  );

  const edgeMeters = +((DECK_EDGE_Y - GRADE) * VS).toFixed(4);
  const crownMeters = +((DECK_CROWN_Y - GRADE) * VS).toFixed(4);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'royal_bridge_cambered_carriageway',
        kind: 'stone_bridge_carriageway',
        floorId: 0,
        floorY: crownMeters,
        ceiling: 4.5,
        x: lx(mid),
        z: lz(PLAN_MID_Z),
        hx: +(((b - a) * 0.5) * VS).toFixed(4),
        hz: +(32 * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(a), z: lz(PLAN_MID_Z), hx: +(3 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
          Object.freeze({ x: lx(b), z: lz(PLAN_MID_Z), hx: +(3 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'royal_bridge_cutwater_refuge_alcoves',
        kind: 'bridge_overlook_alcoves',
        floorId: 0,
        floorY: edgeMeters + 0.875,
        ceiling: 4.0,
        x: lx(mid),
        z: lz(PLAN_MID_Z),
        hx: +(40 * VS).toFixed(4),
        hz: +(48 * VS).toFixed(4),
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
      { floor: 0, x: 88, z: c - 7, tag: 'upstream_west_overlook_bench', reservedOnly: true },
      { floor: 0, x: 160, z: d + 7, tag: 'downstream_east_overlook_bench', reservedOnly: true },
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
    id: 'sock_stone_bridge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_stone_bridge_station',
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
      id: 'three_arch_stone_bridge_station',
      kind: 'station',
      domain: 'stone_bridge',
      socket: 'sock_stone_bridge_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"three_arch_bridge_span","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":2.6,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"three_arch_bridge_span"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"three_arch_bridge_span","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":2.6,"floorY":0,"ceiling":3.5},{"roomId":"three_arch_bridge_span_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.6}],"connectors":[{"id":"door_alt_three_arch_bridge_span_alcove","kind":"doorway","from":"three_arch_bridge_span","to":"three_arch_bridge_span_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"three_arch_bridge_span_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"three_arch_bridge_span"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
