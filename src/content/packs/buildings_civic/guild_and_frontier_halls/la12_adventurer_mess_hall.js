/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la12_adventurer_mess_hall.js
 * LA12 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c6_guild_adventurer_mess_hall` (Adventurer Guild Mess Hall / 公会食堂)
 *
 * Signature Guild Tavern & Culinary Hall Systems:
 *  1. Solid Grounded Stone Plinth & Stepped Buttresses: 14-cell (-0.875m) rough-stone masonry skirt
 *     extending beneath the main dining hall, front porch, and projecting kitchen hearth, anchored
 *     at all four slope corners (`foundationMeta`), with stepped stone buttresses (`steppedPier`).
 *  2. Jettied 2F Half-Timbered Plaster Upper Story: overhanging upper gallery supported by carved
 *     oak corbel brackets on all four elevations, dark-oak half-timber framing, burgundy wooden
 *     shutters, and deeply recessed warm-glass mullion windows (`glassPanes`).
 *  3. Monumental Stone Kitchen Hearth with True Through-Flue Chimney: massive stepped stone
 *     hearth on the west gable featuring twin vertical stone flue ribs, stepped weathering ledges,
 *     an arched exterior firewood alcove (`archRing`), an arched interior roasting fireplace, and
 *     a true hollow vertical smoke flue rising uninterrupted through the chimney stack to the crown.
 *  4. Front Timber Porch, Wrought-Iron Cauldron Signboard & East Ale-Keg Balcony: welcoming front
 *     porch with sloped tile canopy, hanging wrought-iron stew-cauldron and golden wheat-sheaf
 *     signboard (100% 6-connected), striped cloth awnings and guild banners (`clothParts`), plus a
 *     cantilevered 2F east ale-keg balcony overlooking the plaza.
 *  5. Steep Red-Brown Tile Roof, Twin Dormers & Ridge Ventilation Cupola: pitched terracotta-brown
 *     roof pierced by four glazed gable dormers (`glassPanes`) and crowned by a louvered ridge
 *     ventilation cupola; unobstructed 1F dining hall, kitchen serving hatch, solid oak staircase
 *     to the 2F banquet loft, and `reservedOnly` furniture zones.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_adventurer_mess_hall';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid rough-stone foundation skirt -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 184;

const PLAN_A = 34;
const PLAN_B = 182;
const PLAN_C = 28;
const PLAN_D = 144;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 86

const FLOOR2_Y = 66; // +3.25m clear 1F mess hall height
const PLATE_Y = 114; // +6.25m total wall plate height above grade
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
  voxelSizeMeters: VS,
  id: entryId,
  name: '公会食堂',
  nameEn: 'Adventurer Guild Mess Hall',
  capitalKey: 'morningstar',
  buildingRole: 'guild_mess_hall',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: PLATE_Y,
  treads: TREADS,
  minY: ORIGIN_Y,
  doorW: 40 / 16,
  doorH: 46 / 16,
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

const LA12_MAT_MAP = new WeakMap();

function makeMaterials() {
  const m = {
    stoneDeep: paint('ashlar', 0x45423f), // rough_stone_foundation
    stoneMid: paint('ashlar', 0x595552), // dressed_masonry_base
    stoneLight: paint('ashlar', 0x8c847d), // carved_stone_trim
    mossStone: paint('ashlar', 0x546649), // mossy_foundation_stone
    plasterWarm: paint('plaster', 0xe6dac7), // warm_lime_plaster
    plasterShade: paint('plaster', 0xcbbba3), // shaded_lime_plaster
    oakDark: paint('timber', 0x4b311f), // heavy_oak_frame
    oakWarm: paint('timber', 0x614029), // structural_oak_beam
    oakPlank: paint('timber', 0x96744f), // mess_hall_oak_plank
    oakLight: paint('timber', 0xbd976e), // light_oak_furniture
    shutterRed: paint('timber', 0x7a372b), // painted_timber_shutter
    roofTile: paint('tile', 0x73493d), // terracotta_clay_tile
    roofRidge: paint('tile', 0x59382f), // dark_ridge_tile
    ironDark: paint('metal', 0x332c29), // forged_iron_hardware
    brassGold: paint('metal', 0xe09b3e), // cast_brass_fixture
    hearthGlow: () => 0xffb845, // emissive_hearth_glow
  };
  LA12_MAT_MAP.set(m.stoneDeep, 'ashlar');
  LA12_MAT_MAP.set(m.stoneMid, 'ashlar');
  LA12_MAT_MAP.set(m.stoneLight, 'ashlar');
  LA12_MAT_MAP.set(m.mossStone, 'stone');
  LA12_MAT_MAP.set(m.plasterWarm, 'plaster');
  LA12_MAT_MAP.set(m.plasterShade, 'plaster');
  LA12_MAT_MAP.set(m.oakDark, 'timber');
  LA12_MAT_MAP.set(m.oakWarm, 'timber');
  LA12_MAT_MAP.set(m.oakPlank, 'timber');
  LA12_MAT_MAP.set(m.oakLight, 'timber');
  LA12_MAT_MAP.set(m.shutterRed, 'timber');
  LA12_MAT_MAP.set(m.roofTile, 'tile');
  LA12_MAT_MAP.set(m.roofRidge, 'tile');
  LA12_MAT_MAP.set(m.ironDark, 'iron');
  LA12_MAT_MAP.set(m.brassGold, 'brass');
  LA12_MAT_MAP.set(m.hearthGlow, 'emissive_rune');
  return m;
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const rawMat = mat ?? LA12_MAT_MAP.get(colFn) ?? 'ashlar';
  const resolvedMat = rawMat === 'emissive_lamp' ? 'emissive_rune' : rawMat;
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, resolvedMat);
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

// Recessed warm-glass wooden-mullion tavern window with shutters on Z-normal walls
function stampTavernWindowZ(g, cx, yBase, height, halfW, zWall, dirZ, m, panes, isFar) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zProj = zWall + dirZ * 3;
  const zMid = dirZ > 0 ? zWall - 2 : zWall + 2;

  clearRegion(g, cx - halfW, yBase, Math.min(zIn, zProj), cx + halfW, yBase + height - 1, Math.max(zOut, zProj));
  fillRegion(g, cx - halfW - 3, yBase - 2, Math.min(zWall, zProj), cx + halfW + 3, yBase - 1, Math.max(zWall, zProj), m.oakDark);
  fillRegion(g, cx - halfW - 3, yBase + height, Math.min(zWall, zProj), cx + halfW + 3, yBase + height + 2, Math.max(zWall, zProj), m.oakDark);
  fillRegion(g, cx - halfW - 5, yBase, zWall + dirZ, cx - halfW - 1, yBase + height - 1, zWall + dirZ * 2, m.shutterRed);
  fillRegion(g, cx + halfW + 1, yBase, zWall + dirZ, cx + halfW + 5, yBase + height - 1, zWall + dirZ * 2, m.shutterRed);
  if (!isFar) {
    fillRegion(g, cx, yBase, zMid, cx, yBase + height - 1, zMid, m.oakDark);
    fillRegion(g, cx - halfW, yBase + Math.floor(height * 0.5), zMid, cx + halfW, yBase + Math.floor(height * 0.5), zMid, m.oakDark);
  }
  panes.push({
    gx: cx + 0.5,
    gy: yBase + height * 0.5,
    gz: zMid + dirZ * 0.5,
    rot: [0, 0, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint: 0xf4cf82,
  });
}

// Recessed warm-glass wooden-mullion tavern window with shutters on X-normal walls
function stampTavernWindowX(g, cz, yBase, height, halfW, xWall, dirX, m, panes, isFar) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xProj = xWall + dirX * 3;
  const xMid = dirX > 0 ? xWall - 2 : xWall + 2;

  clearRegion(g, Math.min(xIn, xProj), yBase, cz - halfW, Math.max(xOut, xProj), yBase + height - 1, cz + halfW);
  fillRegion(g, Math.min(xWall, xProj), yBase - 2, cz - halfW - 3, Math.max(xWall, xProj), yBase - 1, cz + halfW + 3, m.oakDark);
  fillRegion(g, Math.min(xWall, xProj), yBase + height, cz - halfW - 3, Math.max(xWall, xProj), yBase + height + 2, cz + halfW + 3, m.oakDark);
  fillRegion(g, xWall + dirX, yBase, cz - halfW - 5, xWall + dirX * 2, yBase + height - 1, cz - halfW - 1, m.shutterRed);
  fillRegion(g, xWall + dirX, yBase, cz + halfW + 1, xWall + dirX * 2, yBase + height - 1, cz + halfW + 5, m.shutterRed);
  if (!isFar) {
    fillRegion(g, xMid, yBase, cz, xMid, yBase + height - 1, cz, m.oakDark);
    fillRegion(g, xMid, yBase + Math.floor(height * 0.5), cz - halfW, xMid, yBase + Math.floor(height * 0.5), cz + halfW, m.oakDark);
  }
  panes.push({
    gx: xMid + dirX * 0.5,
    gy: yBase + height * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI / 2, 0],
    size: [+((halfW * 2 + 1) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint: 0xf4cf82,
  });
}

// Guild heraldic wall banner on forged-iron bracket (`clothParts`)
function stampGuildBannerZ(g, cx, yTop, zWall, dirZ, m, clothRaw, phase, tint = 0xa63c2b) {
  const zArm = zWall + dirZ * 4;
  fillRegion(g, cx - 1, yTop - 1, Math.min(zWall, zArm), cx + 1, yTop + 1, Math.max(zWall, zArm), m.ironDark, MAT_METAL);
  fillRegion(g, cx - 5, yTop, zArm, cx + 5, yTop + 1, zArm, m.brassGold, MAT_METAL);
  clothRaw.push({
    gx: cx + 0.5,
    gy: yTop - 12,
    gz: zArm + dirZ * 0.6,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [+(10 * VS).toFixed(4), +(22 * VS).toFixed(4)],
    tint,
    pin: 'top',
    amplitude: 0.08,
    phase,
  });
}

// Warm porch storm lantern sconce
function stampPorchLantern(g, lx, yBase, lz, m, isFar) {
  fillRegion(g, lx - 1, yBase, lz - 1, lx + 1, yBase + 4, lz + 1, m.hearthGlow, MAT_LAMP);
  fillRegion(g, lx - 2, yBase + 5, lz - 2, lx + 2, yBase + 6, lz + 2, m.ironDark, MAT_METAL);
  if (!isFar) {
    fillRegion(g, lx - 2, yBase - 1, lz - 2, lx + 2, yBase - 1, lz + 2, m.ironDark, MAT_METAL);
  }
}

// Sculpted oak ale keg with iron hoops (placed neatly on balcony corners)
function stampAleKeg(g, kx, yBase, kz, m, isFar) {
  fillRegion(g, kx - 3, yBase, kz - 3, kx + 3, yBase + 8, kz + 3, m.oakWarm);
  fillRegion(g, kx - 2, yBase + 9, kz - 2, kx + 2, yBase + 10, kz + 2, m.oakPlank);
  if (!isFar) {
    fillRegion(g, kx - 3, yBase + 2, kz - 3, kx + 3, yBase + 2, kz + 3, m.ironDark, MAT_METAL);
    fillRegion(g, kx - 3, yBase + 6, kz - 3, kx + 3, yBase + 6, kz + 3, m.ironDark, MAT_METAL);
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
      'guild_mess_hall_main_dining_1f',
      'guild_mess_hall_kitchen_serving_bay_1f',
      'guild_mess_hall_mezzanine_gallery_2f',
      'guild_mess_hall_ale_keg_balcony_2f',
    ]),
    storyHeightsMeters: Object.freeze([f1Meters, f2Meters]),
    doorClearanceMeters: Object.freeze({ width: 40 / 16, height: 46 / 16 }),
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

  const a = PLAN_A; // 34
  const b = PLAN_B; // 182
  const c = PLAN_C; // 28
  const d = PLAN_D; // 144
  const mid = PLAN_MID; // 108
  const midZ = PLAN_MID_Z; // 86

  // =========================================================================
  // 1. SOLID GROUNDED ROUGH-STONE FOUNDATION SKIRT (y = 0..14 -> minY = -0.875m)
  // =========================================================================
  fillRegion(g, a - 8, 0, c - 8, b + 8, 7, d + 8, m.stoneDeep);
  fillRegion(g, a - 5, 8, c - 5, b + 5, GRADE, d + 5, m.stoneMid);
  fillRegion(g, a - 6, GRADE - 2, c - 6, b + 6, GRADE - 1, d + 6, m.mossStone);
  fillRegion(g, a - 6, GRADE, c - 6, b + 6, GRADE, d + 6, m.stoneLight);

  // =========================================================================
  // 2. 1F STONE-AND-PLASTER MESS HALL SHELL & JETTIED 2F HALF-TIMBERED GALLERY
  // =========================================================================
  fillRegion(g, a, GRADE, c, b, GRADE + 18, c + 5, m.stoneMid);
  fillRegion(g, a, GRADE, d - 5, b, GRADE + 18, d, m.stoneMid);
  fillRegion(g, a, GRADE, c, a + 5, GRADE + 18, d, m.stoneMid);
  fillRegion(g, b - 5, GRADE, c, b, GRADE + 18, d, m.stoneMid);

  fillRegion(g, a, GRADE + 19, c, b, FLOOR2_Y - 1, c + 5, m.plasterWarm);
  fillRegion(g, a, GRADE + 19, d - 5, b, FLOOR2_Y - 1, d, m.plasterWarm);
  fillRegion(g, a, GRADE + 19, c, a + 5, FLOOR2_Y - 1, d, m.plasterWarm);
  fillRegion(g, b - 5, GRADE + 19, c, b, FLOOR2_Y - 1, d, m.plasterWarm);

  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE + 1, d - 5, m.oakPlank);
  fillRegion(g, a + 5, GRADE, midZ - 22, a + 24, GRADE + 1, midZ + 22, m.stoneLight);

  const wrapStamp = (fn) => (u0, v0, d0, u1, v1, d1, col, mat) => fn(u0, v0, d0, u1, v1, d1, col, mat ?? 'ashlar');
  const frontStamp = wrapStamp(wallFrame(g, 'front', d));
  const rearStamp = wrapStamp(wallFrame(g, 'rear', c));
  const leftStamp = wrapStamp(wallFrame(g, 'left', a));
  const rightStamp = wrapStamp(wallFrame(g, 'right', b));

  for (const bx of [a + 8, a + 44, b - 44, b - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });
    steppedPier(rearStamp, { center: bx, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });
  }
  steppedPier(rearStamp, { center: mid, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });
  for (const bz of [c + 12, d - 12]) {
    steppedPier(leftStamp, { center: bz, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });
    steppedPier(rightStamp, { center: bz, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });
  }
  steppedPier(rightStamp, { center: midZ - 26, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });
  steppedPier(rightStamp, { center: midZ + 26, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: m.stoneMid, trim: m.stoneLight });

  const jA = a - 3;
  const jB = b + 3;
  const jC = c - 3;
  const jD = d + 3;
  fillRegion(g, jA, FLOOR2_Y - 2, jC, jB, FLOOR2_Y + 1, jD, m.oakDark);
  fillRegion(g, a + 4, FLOOR2_Y, c + 4, b - 4, FLOOR2_Y + 1, d - 4, m.oakLight);
  clearRegion(g, a + 6, GRADE + 2, c + 6, b - 6, FLOOR2_Y - 3, d - 6);

  for (let x = a + 4; x <= b - 4; x += 10) {
    fillRegion(g, x - 1, FLOOR2_Y - 8, d + 1, x + 1, FLOOR2_Y - 3, d + 3, m.oakWarm);
    fillRegion(g, x - 1, FLOOR2_Y - 8, c - 3, x + 1, FLOOR2_Y - 3, c - 1, m.oakWarm);
    if (!isFar) {
      fillRegion(g, x - 1, FLOOR2_Y - 11, d + 1, x + 1, FLOOR2_Y - 9, d + 2, m.oakDark);
      fillRegion(g, x - 1, FLOOR2_Y - 11, c - 2, x + 1, FLOOR2_Y - 9, c - 1, m.oakDark);
    }
  }
  for (let z = c + 4; z <= d - 4; z += 10) {
    fillRegion(g, a - 3, FLOOR2_Y - 8, z - 1, a - 1, FLOOR2_Y - 3, z + 1, m.oakWarm);
    fillRegion(g, b + 1, FLOOR2_Y - 8, z - 1, b + 3, FLOOR2_Y - 3, z + 1, m.oakWarm);
  }

  fillRegion(g, jA, FLOOR2_Y + 2, jC, jB, PLATE_Y, jC + 5, m.plasterWarm);
  fillRegion(g, jA, FLOOR2_Y + 2, jD - 5, jB, PLATE_Y, jD, m.plasterWarm);
  fillRegion(g, jA, FLOOR2_Y + 2, jC, jA + 5, PLATE_Y, jD, m.plasterWarm);
  fillRegion(g, jB - 5, FLOOR2_Y + 2, jC, jB, PLATE_Y, jD, m.plasterWarm);
  clearRegion(g, jA + 6, FLOOR2_Y + 2, jC + 6, jB - 6, PLATE_Y - 2, jD - 6);

  const timberPostXs = [jA, jA + 26, jA + 52, mid, jB - 52, jB - 26, jB];
  for (const tx of timberPostXs) {
    fillRegion(g, tx - 1, FLOOR2_Y + 2, jD - 1, tx + 1, PLATE_Y, jD + 1, m.oakDark);
    fillRegion(g, tx - 1, FLOOR2_Y + 2, jC - 1, tx + 1, PLATE_Y, jC + 1, m.oakDark);
  }
  const timberPostZs = [jC, jC + 28, midZ, jD - 28, jD];
  for (const tz of timberPostZs) {
    fillRegion(g, jA - 1, FLOOR2_Y + 2, tz - 1, jA + 1, PLATE_Y, tz + 1, m.oakDark);
    fillRegion(g, jB - 1, FLOOR2_Y + 2, tz - 1, jB + 1, PLATE_Y, tz + 1, m.oakDark);
  }
  for (const ry of [FLOOR2_Y + 12, PLATE_Y - 2]) {
    fillRegion(g, jA - 1, ry, jD - 1, jB + 1, ry + 2, jD + 1, m.oakDark);
    fillRegion(g, jA - 1, ry, jC - 1, jB + 1, ry + 2, jC + 1, m.oakDark);
    fillRegion(g, jA - 1, ry, jC - 1, jA + 1, ry + 2, jD + 1, m.oakDark);
    fillRegion(g, jB - 1, ry, jC - 1, jB + 1, ry + 2, jD + 1, m.oakDark);
  }

  // =========================================================================
  // 3. MONUMENTAL STONE KITCHEN ROASTING HEARTH & TRUE THROUGH-FLUE CHIMNEY (-X)
  // =========================================================================
  const chZ0 = midZ - 18; // 68
  const chZ1 = midZ + 18; // 104
  // Deep grounded stone hearth base & stepped exterior breast (x = 12..a+5)
  fillRegion(g, 12, 0, chZ0 - 2, a + 5, 16, chZ1 + 2, m.stoneDeep);
  fillRegion(g, 14, GRADE, chZ0, a + 5, FLOOR2_Y + 2, chZ1, m.stoneMid);

  // Sculpted Gothic/guild vertical stone flue ribs & stepped weathering ledges on 1F chimney breast
  const chStamp1F = wrapStamp(wallFrame(g, 'left', 14));
  steppedPier(chStamp1F, { center: midZ - 14, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.stoneDeep, trim: m.stoneLight });
  steppedPier(chStamp1F, { center: midZ + 14, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: m.stoneDeep, trim: m.stoneLight });
  for (const wy of [GRADE + 22, GRADE + 38, FLOOR2_Y - 4]) {
    fillRegion(g, 11, wy, chZ0 - 1, 14, wy + 2, chZ1 + 1, m.stoneLight);
  }
  // Recessed arched exterior firewood storage alcove on lower chimney breast (stacked oak logs)
  clearRegion(g, 11, GRADE + 2, midZ - 8, 17, GRADE + 16, midZ + 8);
  archRing(chStamp1F, {
    center: midZ,
    spring: GRADE + 10,
    radius: 8,
    thickness: 2,
    depth: 3,
    stone: m.stoneLight,
    joint: m.stoneDeep,
  });
  fillRegion(g, 15, GRADE + 2, midZ - 7, 17, GRADE + 9, midZ + 7, m.oakWarm);

  // Tapering upper chimney stack rising cleanly through 2F & steep roof to y = 180
  fillRegion(g, 17, FLOOR2_Y + 3, midZ - 14, a + 4, PLATE_Y + 8, midZ + 14, m.stoneMid);
  const chStamp2F = wrapStamp(wallFrame(g, 'left', 17));
  steppedPier(chStamp2F, { center: midZ - 10, base: FLOOR2_Y + 3, spring: PLATE_Y - 2, half: 2, stone: m.stoneDeep, trim: m.stoneLight });
  steppedPier(chStamp2F, { center: midZ + 10, base: FLOOR2_Y + 3, spring: PLATE_Y - 2, half: 2, stone: m.stoneDeep, trim: m.stoneLight });
  for (const wy of [FLOOR2_Y + 2, FLOOR2_Y + 18, FLOOR2_Y + 34, PLATE_Y - 2]) {
    fillRegion(g, 14, wy, midZ - 15, 17, wy + 2, midZ + 15, m.stoneLight);
  }
  // Projecting forged-iron heraldic chimney tie-anchor plate on 2F breast
  fillRegion(g, 15, FLOOR2_Y + 22, midZ - 5, 16, FLOOR2_Y + 30, midZ + 5, m.ironDark, MAT_METAL);
  fillRegion(g, 14, FLOOR2_Y + 24, midZ - 3, 15, FLOOR2_Y + 28, midZ + 3, m.brassGold, MAT_METAL);

  fillRegion(g, 20, PLATE_Y + 9, midZ - 11, a + 3, 176, midZ + 11, m.stoneMid);
  fillRegion(g, 18, 176, midZ - 13, a + 5, 179, midZ + 13, m.stoneLight);
  if (!isFar) {
    for (const [ix, iz] of [[20, midZ - 9], [a + 2, midZ - 9], [20, midZ + 9], [a + 2, midZ + 9]]) {
      fillRegion(g, ix, 180, iz, ix, 184, iz, m.ironDark, MAT_METAL);
    }
    fillRegion(g, 19, 184, midZ - 10, a + 3, 185, midZ + 10, m.ironDark, MAT_METAL);
  }
  // TRUE HOLLOW VERTICAL SMOKE FLUE from interior firebox straight out the open chimney crown!
  clearRegion(g, 23, GRADE + 12, midZ - 6, 30, 183, midZ + 6);
  // Wide interior stone roasting firebox opening into 1F kitchen bay + glowing roasting embers
  clearRegion(g, 22, GRADE + 4, midZ - 12, a + 8, GRADE + 30, midZ + 12);
  fillRegion(g, 22, GRADE + 2, midZ - 11, 31, GRADE + 4, midZ + 11, m.stoneDeep);
  fillRegion(g, 24, GRADE + 5, midZ - 8, 29, GRADE + 7, midZ + 8, m.hearthGlow, MAT_LAMP);
  fillRegion(g, 27, GRADE + 11, midZ - 12, 28, GRADE + 12, midZ + 12, m.ironDark, MAT_METAL);
  fillRegion(g, a + 24, GRADE + 2, c + 6, a + 28, FLOOR2_Y - 3, c + 30, m.oakDark);
  clearRegion(g, a + 23, GRADE + 16, c + 10, a + 29, GRADE + 38, c + 26);

  // =========================================================================
  // 4. FRONT PORCH CANOPY, HANGING CAULDRON SIGNBOARD & WINDOWS ON ALL 4 FACADES
  // =========================================================================
  const doorHalf = 20;
  clearRegion(g, mid - doorHalf, GRADE + 2, d - 7, mid + doorHalf, GRADE + 44, d + 4);
  archRing(frontStamp, {
    center: mid,
    spring: GRADE + 28,
    radius: doorHalf + 1,
    thickness: 3,
    depth: 3,
    stone: m.stoneLight,
    joint: m.stoneDeep,
  });

  fillRegion(g, mid - 28, 0, d + 1, mid + 28, GRADE, d + 24, m.stoneMid);
  fillRegion(g, mid - 26, GRADE, d + 1, mid + 26, GRADE + 1, d + 22, m.stoneLight);
  for (const px of [mid - 24, mid + 24]) {
    fillRegion(g, px - 3, GRADE + 1, d + 18, px + 3, GRADE + 10, d + 23, m.stoneLight);
    fillRegion(g, px - 2, GRADE + 11, d + 19, px + 2, FLOOR2_Y - 4, d + 22, m.oakDark);
    stampPorchLantern(g, px, FLOOR2_Y - 16, d + 24, m, isFar);
  }
  for (let dz = 0; dz <= 25; dz += 1) {
    const ry = Math.round(FLOOR2_Y + 4 - dz * 0.42);
    fillRegion(g, mid - 28, ry - 1, d + 1 + dz, mid + 28, ry, d + 1 + dz, m.oakDark);
    fillRegion(g, mid - 28, ry + 1, d + 1 + dz, mid + 28, ry + 2, d + 1 + dz, m.roofTile);
  }

  const signX = mid + 28;
  const signY = FLOOR2_Y - 8;
  const signZ = d + 22;
  fillRegion(g, signX - 4, signY, signZ - 1, signX + 14, signY + 2, signZ + 1, m.ironDark, MAT_METAL);
  fillRegion(g, signX + 4, signY - 12, signZ - 1, signX + 12, signY - 1, signZ + 1, m.ironDark, MAT_METAL);
  fillRegion(g, signX + 5, signY - 10, signZ - 1, signX + 11, signY - 3, signZ + 1, m.brassGold, MAT_METAL);
  fillRegion(g, signX + 6, signY - 16, signZ - 2, signX + 10, signY - 12, signZ + 2, m.ironDark, MAT_METAL);

  stampTavernWindowZ(g, a + 26, GRADE + 20, 22, 6, d, 1, m, panes, isFar);
  stampTavernWindowZ(g, b - 26, GRADE + 20, 22, 6, d, 1, m, panes, isFar);
  stampTavernWindowZ(g, a + 26, FLOOR2_Y + 16, 22, 6, jD, 1, m, panes, isFar);
  stampTavernWindowZ(g, mid - 22, FLOOR2_Y + 16, 22, 6, jD, 1, m, panes, isFar);
  stampTavernWindowZ(g, mid + 22, FLOOR2_Y + 16, 22, 6, jD, 1, m, panes, isFar);
  stampTavernWindowZ(g, b - 26, FLOOR2_Y + 16, 22, 6, jD, 1, m, panes, isFar);

  stampTavernWindowZ(g, a + 26, GRADE + 20, 22, 6, c, -1, m, panes, isFar);
  stampTavernWindowZ(g, mid - 18, GRADE + 20, 22, 6, c, -1, m, panes, isFar);
  stampTavernWindowZ(g, mid + 18, GRADE + 20, 22, 6, c, -1, m, panes, isFar);
  stampTavernWindowZ(g, b - 26, GRADE + 20, 22, 6, c, -1, m, panes, isFar);
  stampTavernWindowZ(g, a + 26, FLOOR2_Y + 16, 22, 6, jC, -1, m, panes, isFar);
  stampTavernWindowZ(g, mid - 22, FLOOR2_Y + 16, 22, 6, jC, -1, m, panes, isFar);
  stampTavernWindowZ(g, mid + 22, FLOOR2_Y + 16, 22, 6, jC, -1, m, panes, isFar);
  stampTavernWindowZ(g, b - 26, FLOOR2_Y + 16, 22, 6, jC, -1, m, panes, isFar);

  stampTavernWindowX(g, c + 24, GRADE + 20, 22, 5, a, -1, m, panes, isFar);
  stampTavernWindowX(g, d - 24, GRADE + 20, 22, 5, a, -1, m, panes, isFar);
  stampTavernWindowX(g, c + 24, FLOOR2_Y + 16, 22, 5, jA, -1, m, panes, isFar);
  stampTavernWindowX(g, d - 24, FLOOR2_Y + 16, 22, 5, jA, -1, m, panes, isFar);

  stampTavernWindowX(g, c + 24, GRADE + 20, 22, 5, b, 1, m, panes, isFar);
  stampTavernWindowX(g, midZ, GRADE + 20, 22, 6, b, 1, m, panes, isFar);
  stampTavernWindowX(g, d - 24, GRADE + 20, 22, 5, b, 1, m, panes, isFar);
  stampTavernWindowX(g, c + 22, FLOOR2_Y + 16, 22, 5, jB, 1, m, panes, isFar);
  stampTavernWindowX(g, d - 22, FLOOR2_Y + 16, 22, 5, jB, 1, m, panes, isFar);

  stampGuildBannerZ(g, a + 44, FLOOR2_Y + 42, jD + 1, 1, m, clothRaw, 0.3, 0xa63c2b);
  stampGuildBannerZ(g, b - 44, FLOOR2_Y + 42, jD + 1, 1, m, clothRaw, 1.4, 0xf0deb9);
  stampGuildBannerZ(g, a + 44, FLOOR2_Y + 42, jC - 1, -1, m, clothRaw, 2.2, 0xa63c2b);
  stampGuildBannerZ(g, b - 44, FLOOR2_Y + 42, jC - 1, -1, m, clothRaw, 3.1, 0xf0deb9);
  clothRaw.push(
    { gx: a + 26, gy: GRADE + 45, gz: d + 5, rot: [-0.45, 0, 0], size: [+(22 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xa63c2b, pin: 'top', amplitude: 0.06, phase: 0.8 },
    { gx: b - 26, gy: GRADE + 45, gz: d + 5, rot: [-0.45, 0, 0], size: [+(22 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xf0deb9, pin: 'top', amplitude: 0.06, phase: 1.9 }
  );

  // =========================================================================
  // 5. EAST GABLE 2F ALE-KEG BALCONY (+X, `二层酒桶阳台`)
  // =========================================================================
  const balX0 = jB + 1;
  const balX1 = jB + 16;
  const balZ0 = midZ - 26;
  const balZ1 = midZ + 26;
  fillRegion(g, balX0, FLOOR2_Y - 2, balZ0, balX1, FLOOR2_Y + 1, balZ1, m.oakPlank);
  for (const bz of [balZ0 + 3, midZ - 10, midZ + 10, balZ1 - 3]) {
    for (let k = 0; k < 14; k += 1) {
      fillRegion(g, b + 1 + k, FLOOR2_Y - 16 + k, bz - 1, b + 2 + k, FLOOR2_Y - 14 + k, bz + 1, m.oakDark);
    }
  }
  clearRegion(g, jB - 6, FLOOR2_Y + 2, midZ - 11, jB + 2, FLOOR2_Y + 38, midZ + 11);
  fillRegion(g, balX1 - 1, FLOOR2_Y + 13, balZ0, balX1, FLOOR2_Y + 15, balZ1, m.oakDark);
  fillRegion(g, balX0, FLOOR2_Y + 13, balZ0, balX1, FLOOR2_Y + 15, balZ0 + 1, m.oakDark);
  fillRegion(g, balX0, FLOOR2_Y + 13, balZ1 - 1, balX1, FLOOR2_Y + 15, balZ1, m.oakDark);
  for (let bz = balZ0; bz <= balZ1; bz += isFar ? 8 : 5) {
    fillRegion(g, balX1 - 1, FLOOR2_Y + 2, bz, balX1, FLOOR2_Y + 12, bz + 1, m.oakWarm);
  }
  stampAleKeg(g, balX1 - 6, FLOOR2_Y + 2, balZ0 + 6, m, isFar);
  stampAleKeg(g, balX1 - 6, FLOOR2_Y + 2, balZ1 - 6, m, isFar);

  // =========================================================================
  // 6. SOLID INTERIOR OAK STAIRCASE (1F -> 2F MEZZANINE GALLERY)
  // =========================================================================
  const stairX0 = b - 24;
  const stairX1 = b - 10;
  const stairZStart = c + 14;
  clearRegion(g, stairX0 - 2, FLOOR2_Y - 3, stairZStart + 2, stairX1 + 2, FLOOR2_Y + 3, stairZStart + TREADS * 2 + 10);
  for (let i = 0; i < TREADS; i += 1) {
    const sy = GRADE + 2 + i * 2;
    const sz0 = stairZStart + i * 2;
    fillRegion(g, stairX0, GRADE + 2, sz0, stairX1, sy, sz0 + 2, m.oakDark);
    fillRegion(g, stairX0, sy + 1, sz0, stairX1, sy + 1, sz0 + 2, m.oakLight);
  }
  if (!isFar) {
    const rx = stairX0 - 2;
    fillRegion(g, rx, FLOOR2_Y + 13, stairZStart + 2, rx + 1, FLOOR2_Y + 14, stairZStart + TREADS * 2 + 10, m.oakDark);
    for (let rz = stairZStart + 4; rz <= stairZStart + TREADS * 2 + 8; rz += 8) {
      fillRegion(g, rx, FLOOR2_Y + 2, rz, rx + 1, FLOOR2_Y + 12, rz + 1, m.oakWarm);
    }
  }

  // =========================================================================
  // 7. STEEP RED-BROWN TILE GABLE ROOF, TWIN DORMERS & RIDGE VENTILATION CUPOLA
  // =========================================================================
  const roofHalfZ = Math.floor((jD - jC) / 2) + 8;
  const roofPitch = 0.65;
  const ridgeY = PLATE_Y + Math.round(roofHalfZ * roofPitch);

  for (let dz = 0; dz <= roofHalfZ - 7; dz += 1) {
    const gy = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zLo = midZ - dz;
    const zHi = midZ + dz;
    fillRegion(g, jA, PLATE_Y, zLo, jA + 4, gy, zLo, m.plasterWarm);
    fillRegion(g, jA, PLATE_Y, zHi, jA + 4, gy, zHi, m.plasterWarm);
    fillRegion(g, jB - 4, PLATE_Y, zLo, jB, gy, zLo, m.plasterWarm);
    fillRegion(g, jB - 4, PLATE_Y, zHi, jB, gy, zHi, m.plasterWarm);
  }
  for (let dz = 0; dz <= roofHalfZ - 14; dz += 1) {
    const gy = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch) - 4;
    if (gy > PLATE_Y) {
      clearRegion(g, jA + 5, PLATE_Y, midZ - dz, jB - 5, gy, midZ + dz);
    }
  }

  for (let dz = 0; dz <= roofHalfZ; dz += 1) {
    const ry = PLATE_Y + Math.round((roofHalfZ - dz) * roofPitch);
    const zSouth = midZ + dz;
    const zNorth = midZ - dz;
    fillRegion(g, jA - 6, ry - 2, zSouth, jB + 6, ry, zSouth, m.roofTile);
    fillRegion(g, jA - 6, ry - 2, zNorth, jB + 6, ry, zNorth, m.roofTile);
    fillRegion(g, jA - 6, ry - 3, zSouth, jA - 4, ry + 1, zSouth, m.oakDark);
    fillRegion(g, jA - 6, ry - 3, zNorth, jA - 4, ry + 1, zNorth, m.oakDark);
    fillRegion(g, jB + 4, ry - 3, zSouth, jB + 6, ry + 1, zSouth, m.oakDark);
    fillRegion(g, jB + 4, ry - 3, zNorth, jB + 6, ry + 1, zNorth, m.oakDark);
  }
  fillRegion(g, jA - 6, ridgeY, midZ - 2, jB + 6, ridgeY + 3, midZ + 2, m.roofRidge);
  clearRegion(g, 23, GRADE + 12, midZ - 6, 30, 183, midZ + 6);

  for (const dxCenter of [mid - 34, mid + 34]) {
    for (const [zFace, dirZ] of [[jD - 14, 1], [jC + 14, -1]]) {
      const dmY0 = PLATE_Y + 12;
      const dmY1 = dmY0 + 18;
      const zBack = zFace - dirZ * 18;
      fillRegion(g, dxCenter - 9, dmY0, Math.min(zBack, zFace), dxCenter + 9, dmY1, Math.max(zBack, zFace), m.plasterWarm);
      fillRegion(g, dxCenter - 10, dmY0, zFace, dxCenter - 8, dmY1, zFace + dirZ, m.oakDark);
      fillRegion(g, dxCenter + 8, dmY0, zFace, dxCenter + 10, dmY1, zFace + dirZ, m.oakDark);
      clearRegion(g, dxCenter - 5, dmY0 + 3, Math.min(zFace - dirZ * 2, zFace + dirZ * 2), dxCenter + 5, dmY1 - 2, Math.max(zFace - dirZ * 2, zFace + dirZ * 2));
      panes.push({
        gx: dxCenter + 0.5,
        gy: dmY0 + 9,
        gz: zFace + dirZ * 0.5,
        rot: [0, 0, 0],
        size: [+(10 * VS).toFixed(4), +(13 * VS).toFixed(4)],
        tint: 0xf4cf82,
      });
      for (let s = 0; s <= 11; s += 1) {
        const dry = dmY1 + Math.round((11 - s) * 0.85);
        fillRegion(g, dxCenter - s, dry - 1, Math.min(zBack, zFace + dirZ * 3), dxCenter - s, dry + 1, Math.max(zBack, zFace + dirZ * 3), m.roofTile);
        fillRegion(g, dxCenter + s, dry - 1, Math.min(zBack, zFace + dirZ * 3), dxCenter + s, dry + 1, Math.max(zBack, zFace + dirZ * 3), m.roofTile);
      }
    }
  }

  const cupX0 = mid - 10;
  const cupX1 = mid + 10;
  const cupZ0 = midZ - 10;
  const cupZ1 = midZ + 10;
  const cupBaseY = ridgeY - 4;
  const cupTopY = ridgeY + 14;
  fillRegion(g, cupX0, cupBaseY, cupZ0, cupX1, cupTopY, cupZ1, m.oakDark);
  clearRegion(g, cupX0 + 3, cupBaseY + 5, cupZ0 - 1, cupX1 - 3, cupTopY - 3, cupZ1 + 1);
  clearRegion(g, cupX0 - 1, cupBaseY + 5, cupZ0 + 3, cupX1 + 1, cupTopY - 3, cupZ1 - 3);
  panes.push(
    { gx: mid, gy: cupBaseY + 10, gz: cupZ1 - 0.5, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xffe09c },
    { gx: mid, gy: cupBaseY + 10, gz: cupZ0 + 0.5, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(10 * VS).toFixed(4)], tint: 0xffe09c }
  );
  for (let s = 0; s <= 11; s += 1) {
    const r = 12 - s;
    fillRegion(g, mid - r, cupTopY + s, midZ - r, mid + r, cupTopY + s + 1, midZ + r, s % 3 === 0 ? m.roofRidge : m.roofTile);
  }
  fillRegion(g, mid, cupTopY + 12, midZ, mid, cupTopY + 19, midZ, m.brassGold, MAT_METAL);

  // =========================================================================
  // 8. GROUNDING PRUNE, INSPECT HOOK & METADATA PACKAGING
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
        tint: p.tint ?? 0xf4cf82,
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
    hz: +(TREADS * VS).toFixed(4),
  });

  const frontDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(doorHalf * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'guild_mess_hall_main_dining_1f',
        kind: 'guild_mess_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.75, f1Meters - 0.125),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([frontDoorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'guild_mess_hall_mezzanine_gallery_2f',
        kind: 'guild_banquet_loft',
        floorId: 1,
        floorY: f1Meters,
        ceiling: Math.max(2.75, f2Meters),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({ x: lx(jB), z: lz(midZ), hx: +(3 * VS).toFixed(4), hz: +(11 * VS).toFixed(4) }),
        ]),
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
      { floor: 0, x: mid - 12, z: midZ - 14, tag: 'long_oak_adventurer_feast_table_north', reservedOnly: true },
      { floor: 0, x: mid + 12, z: midZ + 14, tag: 'long_oak_adventurer_feast_table_south', reservedOnly: true },
      { floor: 0, x: a + 20, z: c + 18, tag: 'kitchen_stew_serving_counter', reservedOnly: true },
      { floor: 1, x: mid, z: midZ, tag: 'guild_officer_banquet_alcove', reservedOnly: true },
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.5625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.6625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.5625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2666,"y":0,"z":0.0281},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2666,"y":0,"z":-0.7219},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2666,"y":0,"z":0.0281},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2666,"y":0,"z":1.1831},"yaw":3.1416},"contactLocal":{"position":{"x":1.2666,"y":0,"z":0.4331},"yaw":3.1416},"exitLocal":{"position":{"x":1.2666,"y":0,"z":1.1831},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2666,"y":0,"z":-0.1662},"yaw":3.1416},"contactLocal":{"position":{"x":1.2666,"y":0,"z":-0.8662},"yaw":3.1416},"exitLocal":{"position":{"x":1.2666,"y":0,"z":-0.1662},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.6625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2666,0,-0.7219],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2666,0,0.4331]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2666,0,-0.8662],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.8626,12.55,10.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.567,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.2002,"z":0,"hx":2.3836,"hz":3.6575,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.4236,"z":0,"hx":2.1602,"hz":3.6575,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.0084,0,0],[1.3435,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.2002,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.4236,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.567,"z":0,"hx":2.0168,"hz":3.6575,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.0569,"z":0,"hx":2.5269,"hz":3.6575,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.5586,0,0],[0.7935,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.567,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.0569,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
