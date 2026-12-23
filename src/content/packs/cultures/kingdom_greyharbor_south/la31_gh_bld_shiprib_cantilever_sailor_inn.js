/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/la31_gh_bld_shiprib_cantilever_sailor_inn.js
 * LA31 Seat 9 Dedicated Mastercraft Architecture Module:
 * `c3_gh_bld_shiprib_cantilever_sailor_inn` (Ship-Rib Cantilever Sailor Inn / 船肋悬挑水手旅栈)
 *
 * Signature Kingdom Greyharbor South Inverted Ship-Hull, Cantilevered Teak Deck & Reef-Stone Architecture:
 *  1. Grounded Harbor Seawall Plinth & Dry-Carved Live-Fish Basin (STRICTLY ZERO BAKED WATER VOXELS):
 *     20-cell (-1.25m) deep harbor-reef stone seawall foundation skirt with direct vertex Y-buffer
 *     shifting on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.25m`, `groundOffsetY = 0`),
 *     projecting Southwest timber mooring pier with brass bollard and lantern davit, and a Southeast
 *     dockside dry-carved stone-and-teak live-fish / freshwater tank (exact `floorY`, `rimY`,
 *     `waterLevelY`, inlet and outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Recessed Reef-Stone Tavern Base & Cantilevered 2F Ship-Rib Deck: stormproof coral-limestone
 *     and grey-reef stone 1F tavern hall with stepped piers (`steppedPier`), northwest single-story
 *     rum-cellar annex, wide 2.25m entrance beneath a projecting wrought-iron Anchor Signboard &
 *     brass ship lantern, supporting an outward-jettied 2F teak cabin deck braced by curved dark-keel
 *     ship-rib knee brackets, hemp ship-rope deck railings, and brass circular portholes (`glassPanes`).
 *  3. Inverted Ship-Hull Ribbed Roof & Keel Ridge: convex curved tarred-slate inverted ship-hull roof
 *     bound by projecting exterior dark-teak ship-ribs and crowned by an upturned keel ridge beam with
 *     prow finial, stern lantern bracket, and maritime pennant awnings (`clothParts`, strictly `pin: 'top'`).
 *  4. Walkable Two-Story Sailor Tavern Interior & True Vertical Fish-Grill Flue: 1F black-rum teak
 *     bar counter and rum barrels, solid 6-connected ship-companionway staircase to 2F cantilevered
 *     hammock-bunk sailor cabins, and a North-wall stone fish-grill hearth with a continuous 4x4
 *     unobstructed vertical chimney flue straight through the inverted hull keel ridge
 *     (`interiorMeta.facilities.hearths`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero baked water voxels, empty `kineticParts` (metadata separated
 * into `handle.kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_gh_bld_shiprib_cantilever_sailor_inn';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m harbor seawall foundation skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 192;
const DIM_Z = 200;

// 1F Recessed stormproof reef-stone tavern hall bounds
const A = 38;
const B = 176;
const C = 34;
const D = 148;
const MID_X = 107;
const MID_Z = 91;

// 2F Cantilevered ship-rib timber cabin bounds (overhanging +6..+8 cells on all 4 sides)
const A2 = A - 6;
const B2 = B + 6;
const C2 = C - 6;
const D2 = D + 8;

const FLOOR1_Y = 24; // +0.25m tavern plank floor
const FLOOR2_Y = 72; // +3.25m cantilevered 2F sailor cabin deck
const PLATE_Y = 116; // +6.00m eaves plate & inverted hull springline
const RIDGE_Y = 160; // +8.75m inverted keel ridge peak

// North tavern fish-grill hearth & continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = 136;
const HEARTH_CZ = C + 6;
const FLUE_TOP_Y = 176; // +9.75m iron-banded harbor chimney crown above keel

// Southeast dockside dry-carved live-fish & freshwater basin (STRICTLY ZERO BAKED WATER VOXELS)
const LIVE_BASIN = Object.freeze({
  x0: 150,
  x1: 174,
  z0: 152,
  z1: 168,
  floorY: 20, // 0.00m dry stone basin bottom
  rimY: 28, // +0.50m teak-capped stone curb
});

// Kingdom Greyharbor South maritime palette: reef grey stone, coral lime, dark keel teak, brass, crimson
const PAL = Object.freeze({
  seawallDeep: paint('ashlar', 0x3f474a),
  seawallMid: paint('ashlar', 0x566064),
  copingStone: paint('ashlar', 0xc2b9a8),
  coralWallA: paint('ashlar', 0xd8d0be),
  coralWallB: paint('ashlar', 0xc9c0ad),
  coralTrim: paint('ashlar', 0xa99f8c),
  teakPlankA: paint('timber', 0x734b2e),
  teakPlankB: paint('timber', 0x623e25),
  darkKeel: paint('timber', 0x3b2415),
  honeyDeck: paint('timber', 0x8c5e38),
  hullSlateDark: paint('tile', 0x263944),
  hullSlateMid: paint('tile', 0x38505e),
  ropeHemp: 0xc8a974,
  brassAged: 0xc7983d,
  brassBright: 0xe3b652,
  ironDark: 0x2a2d33,
  crimsonSail: 0x992b24,
  navyPennant: 0x233b59,
  lanternAmber: 0xffc65c,
  hearthEmber: 0xff6e26,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterBasinDescriptor = Object.freeze({
  id: 'greyharbor_dockside_live_fish_basin',
  bakedWaterVoxels: false,
  minX: toLocalX(LIVE_BASIN.x0 + 2),
  maxX: toLocalX(LIVE_BASIN.x1 - 2),
  minZ: toLocalZ(LIVE_BASIN.z0 + 2),
  maxZ: toLocalZ(LIVE_BASIN.z1 - 2),
  floorY: toLocalY(LIVE_BASIN.floorY),
  rimY: toLocalY(LIVE_BASIN.rimY),
  waterLevelY: toLocalY(LIVE_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(LIVE_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(LIVE_BASIN.x0 + 2),
    y: toLocalY(LIVE_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(LIVE_BASIN.x1 - 2),
    y: toLocalY(LIVE_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2)),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'sailor_tavern_fish_grill_hearth',
  room: 'sailor_rum_taproom_1f',
  hearthPos: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 4), toLocalZ(HEARTH_CZ)]),
  flueAxis: 'vertical',
  flueClearWidthM: +(4 * VS).toFixed(4),
  flueStartY: toLocalY(FLOOR1_Y + 10),
  flueExitY: toLocalY(FLUE_TOP_Y),
  unobstructed: true,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  style: 'greyharbor_shiprib_cantilever_sailor_inn',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 3042,
  name: '船肋悬挑水手旅栈',
  nameEn: 'Teak Ship-Rib Cantilevered Sailor Rum Tavern & Inn',
  culture: 'kingdom_greyharbor_south',
  category: 'building',
  archetype: 'harbor_sailor_tavern_inn',
  massingTopology: 'jettied_upper',
  stories: 2,
  doorClearWidthM: +(36 * VS).toFixed(4),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: FLUE_TOP_Y,
  groundOffsetY: 0,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  palette: PAL,
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  stories: 2,
  entry: Object.freeze({
    side: 'front',
    centerX: toLocalX(MID_X - 8),
    thresholdZ: toLocalZ(D),
    clearWidthM: +(36 * VS).toFixed(4),
    clearHeightM: +(42 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Harbor Rum Taproom & Fish-Grill Hall',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Cantilevered Ship-Rib Sailor Hammock Cabins',
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      fromLevel: 1,
      toLevel: 2,
      connected6: true,
      minX: toLocalX(44),
      maxX: toLocalX(92),
      minZ: toLocalZ(42),
      maxZ: toLocalZ(56),
    }),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    anchors: Object.freeze([
      Object.freeze({
        anchorId: 'c3_gh_bld_shiprib_cantilever_sailor_inn_rum_bar',
        level: 1,
        position: Object.freeze([toLocalX(MID_X + 16), toLocalY(FLOOR1_Y + 1), toLocalZ(MID_Z - 6)]),
      }),
      Object.freeze({
        anchorId: 'c3_gh_bld_shiprib_cantilever_sailor_inn_hammock_bunk',
        level: 2,
        position: Object.freeze([toLocalX(MID_X + 18), toLocalY(FLOOR2_Y + 1), toLocalZ(MID_Z - 14)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters (Low-Noise Greedy-Mesh Friendly)
 * ========================================================================== */

function seawallCourse(x, y) {
  return (Math.floor(y / 6) & 1) === 0 ? PAL.seawallDeep : PAL.seawallMid;
}

function coralCourse(x, y) {
  const row = Math.floor(y / 8);
  if (y % 8 === 0) return PAL.coralTrim;
  return (row & 1) === 0 ? PAL.coralWallA : PAL.coralWallB;
}

function teakPlankCourse(x, y) {
  return (Math.floor(y / 4) & 1) === 0 ? PAL.teakPlankA : PAL.teakPlankB;
}

function hullRoofCourse(x, y) {
  return (Math.floor(y / 4) & 1) === 0 ? PAL.hullSlateDark : PAL.hullSlateMid;
}

/* ============================================================================
 * Stage 1: Harbor Seawall Plinth, Mooring Pier, Live-Fish Basin & 1F Deck
 * ========================================================================== */

function buildSeawallPierAndBasin(g) {
  // Main harbor seawall foundation skirt (y = 0..23)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 4, seawallCourse);
  // Coping stone cap at seawall grade
  g.box(A - 5, GRADE - 2, C - 5, B + 5, GRADE + 2, D + 5, PAL.copingStone);

  // Northwest single-story rum-cellar annex foundation (x = 14..A-1, z = C+6..C+74)
  g.box(14, 0, C + 6, A - 1, FLOOR1_Y - 1, C + 74, seawallCourse);
  g.box(13, GRADE - 2, C + 5, A - 1, GRADE + 2, C + 75, PAL.copingStone);

  // Southwest projecting timber mooring pier & entry dock (x = A+4..MID_X+26, z = D+1..182)
  const pierX0 = A + 4;
  const pierX1 = MID_X + 26;
  const pierZ1 = 182;
  g.box(pierX0, 0, D + 1, pierX1, FLOOR1_Y - 4, pierZ1, seawallCourse);
  g.box(pierX0 - 1, GRADE - 2, D + 1, pierX1 + 1, GRADE + 1, pierZ1 + 1, PAL.copingStone);
  g.box(pierX0, FLOOR1_Y - 3, D + 1, pierX1, FLOOR1_Y, pierZ1, PAL.honeyDeck);
  // Entry timber dock steps leading up from harbor quay to pier
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 24, GRADE + s, pierZ1 + 1, MID_X + 10, GRADE + s, pierZ1 + 8 - s * 2, PAL.honeyDeck);
  }
  // Brass mooring bollard on Southwest corner + single timber lantern davit on Southeast pier edge
  g.box(pierX0 + 3, FLOOR1_Y + 1, pierZ1 - 6, pierX0 + 7, FLOOR1_Y + 8, pierZ1 - 2, PAL.brassAged, MAT_METAL);
  g.box(pierX0 + 2, FLOOR1_Y + 9, pierZ1 - 7, pierX0 + 8, FLOOR1_Y + 10, pierZ1 - 1, PAL.brassBright, MAT_METAL);
  g.box(pierX1 - 6, FLOOR1_Y + 1, pierZ1 - 6, pierX1 - 3, FLOOR1_Y + 34, pierZ1 - 3, PAL.darkKeel);
  g.box(pierX1 - 12, FLOOR1_Y + 31, pierZ1 - 5, pierX1 - 3, FLOOR1_Y + 34, pierZ1 - 4, PAL.darkKeel);
  g.box(pierX1 - 12, FLOOR1_Y + 25, pierZ1 - 6, pierX1 - 9, FLOOR1_Y + 30, pierZ1 - 3, PAL.lanternAmber, MAT_LAMP);

  // Southeast dockside platform for dry-carved live-fish basin (x = 146..178, z = D+1..172)
  g.box(146, 0, D + 1, 178, FLOOR1_Y - 1, 172, seawallCourse);
  g.box(146, FLOOR1_Y - 2, D + 1, 178, FLOOR1_Y, 172, PAL.honeyDeck);

  // Dry-Carved Dockside Live-Fish & Freshwater Basin (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(LIVE_BASIN.x0, LIVE_BASIN.floorY - 2, LIVE_BASIN.z0, LIVE_BASIN.x1, LIVE_BASIN.rimY, LIVE_BASIN.z1, PAL.copingStone);
  g.box(LIVE_BASIN.x0, LIVE_BASIN.rimY, LIVE_BASIN.z0, LIVE_BASIN.x1, LIVE_BASIN.rimY + 1, LIVE_BASIN.z1, PAL.darkKeel);
  g.clearBox(LIVE_BASIN.x0 + 2, LIVE_BASIN.floorY + 1, LIVE_BASIN.z0 + 2, LIVE_BASIN.x1 - 2, LIVE_BASIN.rimY + 4, LIVE_BASIN.z1 - 2);
  g.box(LIVE_BASIN.x0 + 2, LIVE_BASIN.floorY, LIVE_BASIN.z0 + 2, LIVE_BASIN.x1 - 2, LIVE_BASIN.floorY, LIVE_BASIN.z1 - 2, PAL.seawallDeep);
  // Brass freshwater fill spout on West rim & scupper drain grate on East floor
  const midBasinZ = Math.floor((LIVE_BASIN.z0 + LIVE_BASIN.z1) / 2);
  g.box(LIVE_BASIN.x0 - 1, LIVE_BASIN.rimY + 1, midBasinZ - 1, LIVE_BASIN.x0 + 3, LIVE_BASIN.rimY + 2, midBasinZ + 1, PAL.brassAged, MAT_METAL);
  g.box(LIVE_BASIN.x1 - 3, LIVE_BASIN.floorY, midBasinZ - 1, LIVE_BASIN.x1 - 2, LIVE_BASIN.floorY, midBasinZ + 1, PAL.ironDark, MAT_METAL);

  // Interior 1F honey-teak ship-plank tavern floor
  g.box(A + 2, FLOOR1_Y - 2, C + 2, B - 2, FLOOR1_Y, D - 2, PAL.honeyDeck);
  g.box(18, FLOOR1_Y - 2, C + 10, A + 3, FLOOR1_Y, C + 70, PAL.honeyDeck);
}

/* ============================================================================
 * Stage 2: 1F Reef-Stone Tavern Walls, Rum Cellar Annex, Anchor Sign & Windows
 * ========================================================================== */

function carveTavernWindowZ(g, cx, y0, y1, zWall, zOutSign, glassRaw, tintHex) {
  const hw = 5;
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1, zWall + 3);
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.darkKeel);
  g.box(cx - hw - 2, y1 + 1, Math.min(zWall, zOut), cx + hw + 2, y1 + 2, Math.max(zWall, zOut), PAL.darkKeel);
  // Open timber storm shutters flanking the window
  g.box(cx - hw - 5, y0, zOut, cx - hw - 2, y1, zOut + zOutSign, PAL.teakPlankB);
  g.box(cx + hw + 2, y0, zOut, cx + hw + 5, y1, zOut + zOutSign, PAL.teakPlankB);
  // Central mullion & transom
  g.box(cx, y0, zWall, cx, y1, zWall, PAL.darkKeel);
  g.box(cx - hw, Math.floor((y0 + y1) / 2), zWall, cx + hw, Math.floor((y0 + y1) / 2), zWall, PAL.darkKeel);

  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveTavernWindowX(g, cz, y0, y1, xWall, xOutSign, glassRaw, tintHex) {
  const hw = 5;
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1, cz + hw);
  const xOut = xWall + xOutSign * 2;
  g.box(Math.min(xWall, xOut), y0 - 2, cz - hw - 2, Math.max(xWall, xOut), y0 - 1, cz + hw + 2, PAL.darkKeel);
  g.box(Math.min(xWall, xOut), y1 + 1, cz - hw - 2, Math.max(xWall, xOut), y1 + 2, cz + hw + 2, PAL.darkKeel);
  g.box(xOut, y0, cz - hw - 5, xOut + xOutSign, y1, cz - hw - 2, PAL.teakPlankB);
  g.box(xOut, y0, cz + hw + 2, xOut + xOutSign, y1, cz + hw + 5, PAL.teakPlankB);
  g.box(xWall, y0, cz, xWall, y1, cz, PAL.darkKeel);
  g.box(xWall, Math.floor((y0 + y1) / 2), cz - hw, xWall, Math.floor((y0 + y1) / 2), cz + hw, PAL.darkKeel);

  glassRaw.push({
    gx: xWall + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveBrassPortholeZ(g, cx, cy, zWall, zOutSign, r, glassRaw) {
  for (let dy = -r - 2; dy <= r + 2; dy += 1) {
    for (let dx = -r - 2; dx <= r + 2; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= r - 0.3) {
        g.clearBox(cx + dx, cy + dy, zWall - 3, cx + dx, cy + dy, zWall + 3);
      } else if (dist <= r + 1.8) {
        g.box(cx + dx, cy + dy, zWall, cx + dx, cy + dy, zWall + zOutSign * 2, dist > r + 0.8 ? PAL.brassAged : PAL.brassBright, MAT_METAL);
      }
    }
  }
  // Crossed brass storm bar
  g.box(cx - r + 1, cy, zWall, cx + r - 1, cy, zWall, PAL.brassAged, MAT_METAL);
  g.box(cx, cy - r + 1, zWall, cx, cy + r - 1, zWall, PAL.brassAged, MAT_METAL);
  glassRaw.push({
    gx: cx + 0.5,
    gy: cy + 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(r * 2 * VS).toFixed(4), +(r * 2 * VS).toFixed(4)],
    tint: PAL.lanternAmber,
  });
}

function carveBrassPortholeX(g, cz, cy, xWall, xOutSign, r, glassRaw) {
  for (let dy = -r - 2; dy <= r + 2; dy += 1) {
    for (let dz = -r - 2; dz <= r + 2; dz += 1) {
      const dist = Math.hypot(dz, dy);
      if (dist <= r - 0.3) {
        g.clearBox(xWall - 3, cy + dy, cz + dz, xWall + 3, cy + dy, cz + dz);
      } else if (dist <= r + 1.8) {
        g.box(xWall, cy + dy, cz + dz, xWall + xOutSign * 2, cy + dy, cz + dz, dist > r + 0.8 ? PAL.brassAged : PAL.brassBright, MAT_METAL);
      }
    }
  }
  g.box(xWall, cy, cz - r + 1, xWall, cy, cz + r - 1, PAL.brassAged, MAT_METAL);
  g.box(xWall, cy - r + 1, cz, xWall, cy + r - 1, cz, PAL.brassAged, MAT_METAL);
  glassRaw.push({
    gx: xWall + 0.5,
    gy: cy + 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(r * 2 * VS).toFixed(4), +(r * 2 * VS).toFixed(4)],
    tint: PAL.lanternAmber,
  });
}

function buildFirstFloorAndAnnex(g, glassRaw) {
  // 1. Stormproof 1F coral-limestone & reef-stone hall walls (5 voxels thick)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, D, coralCourse);
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y + 2, D - 5);

  // Heavy stepped reef-stone piers via wallFrame + steppedPier on all 4 1F facades
  const front1 = wallFrame(g, 'front', D);
  const rear1 = wallFrame(g, 'rear', C);
  const left1 = wallFrame(g, 'left', A);
  const right1 = wallFrame(g, 'right', B);
  for (const px of [A + 3, A + 34, B - 34, B - 3]) {
    steppedPier(front1, { center: px, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: PAL.coralTrim, trim: PAL.seawallMid });
    steppedPier(rear1, { center: px, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: PAL.coralTrim, trim: PAL.seawallMid });
  }
  for (const pz of [C + 4, D - 4]) {
    steppedPier(left1, { center: pz, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: PAL.coralTrim, trim: PAL.seawallMid });
    steppedPier(right1, { center: pz, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 2, half: 2, stone: PAL.coralTrim, trim: PAL.seawallMid });
  }

  // 2. Front Tavern Entryway (clear 36 cells = 2.25m wide x 42 cells tall) centered at MID_X - 8
  const doorCx = MID_X - 8;
  g.clearBox(doorCx - 18, FLOOR1_Y + 1, D - 5, doorCx + 18, FLOOR1_Y + 42, D + 5);
  // Heavy arched dark-keel timber door frame & open tavern doors
  g.box(doorCx - 20, FLOOR1_Y + 1, D - 2, doorCx - 18, FLOOR1_Y + 44, D + 2, PAL.darkKeel);
  g.box(doorCx + 18, FLOOR1_Y + 1, D - 2, doorCx + 20, FLOOR1_Y + 44, D + 2, PAL.darkKeel);
  g.box(doorCx - 20, FLOOR1_Y + 42, D - 2, doorCx + 20, FLOOR1_Y + 45, D + 3, PAL.darkKeel);
  g.box(doorCx - 18, FLOOR1_Y + 1, D - 10, doorCx - 16, FLOOR1_Y + 40, D - 2, PAL.teakPlankB);
  g.box(doorCx + 16, FLOOR1_Y + 1, D - 10, doorCx + 18, FLOOR1_Y + 40, D - 2, PAL.teakPlankB);

  // Projecting Wrought-Iron Anchor Tavern Signboard & Hanging Brass Ship Lantern (beside front door)
  const signX = doorCx + 24;
  g.box(signX - 1, FLOOR1_Y + 34, D + 1, signX + 1, FLOOR1_Y + 37, D + 18, PAL.ironDark, MAT_METAL);
  g.box(signX - 1, FLOOR1_Y + 28, D + 1, signX + 1, FLOOR1_Y + 34, D + 4, PAL.ironDark, MAT_METAL);
  // Hanging wrought-iron ship anchor silhouette & hanging brass ship lantern
  g.box(signX, FLOOR1_Y + 20, D + 11, signX, FLOOR1_Y + 34, D + 13, PAL.ironDark, MAT_METAL);
  g.box(signX, FLOOR1_Y + 29, D + 8, signX, FLOOR1_Y + 30, D + 16, PAL.brassAged, MAT_METAL);
  g.box(signX, FLOOR1_Y + 20, D + 8, signX, FLOOR1_Y + 23, D + 16, PAL.ironDark, MAT_METAL);
  g.box(signX - 1, FLOOR1_Y + 26, D + 16, signX + 1, FLOOR1_Y + 32, D + 19, PAL.lanternAmber, MAT_LAMP);

  // 3. Northwest Single-Story Rum-Cellar Annex (x = 16..A, z = C+8..C+72, y = FLOOR1_Y+1..FLOOR2_Y-8)
  g.box(16, FLOOR1_Y + 1, C + 8, A + 2, FLOOR2_Y - 8, C + 72, coralCourse);
  g.clearBox(20, FLOOR1_Y + 1, C + 12, A + 6, FLOOR2_Y - 12, C + 68);
  // Sloped tarred-slate lean-to roof over rum cellar annex
  for (let x = 14; x <= A; x += 1) {
    const ry = FLOOR2_Y - 10 + Math.round(((x - 14) / Math.max(1, A - 14)) * 12);
    g.box(x, ry, C + 6, x, ry + 2, C + 74, hullRoofCourse);
  }
  carveTavernWindowX(g, C + 40, FLOOR1_Y + 12, FLOOR1_Y + 30, 17, -1, glassRaw, PAL.lanternAmber);

  // 4. 1F Shuttered Tavern Windows across all 4 facades
  carveTavernWindowZ(g, A + 20, FLOOR1_Y + 14, FLOOR1_Y + 34, D - 1, 1, glassRaw, PAL.lanternAmber);
  carveTavernWindowZ(g, B - 20, FLOOR1_Y + 14, FLOOR1_Y + 34, D - 1, 1, glassRaw, PAL.lanternAmber);
  for (const wx of [A + 22, MID_X, B - 22]) {
    carveTavernWindowZ(g, wx, FLOOR1_Y + 14, FLOOR1_Y + 34, C + 1, -1, glassRaw, PAL.lanternAmber);
  }
  carveTavernWindowX(g, D - 24, FLOOR1_Y + 14, FLOOR1_Y + 34, A + 1, -1, glassRaw, PAL.lanternAmber);
  for (const wz of [C + 26, MID_Z, D - 26]) {
    carveTavernWindowX(g, wz, FLOOR1_Y + 14, FLOOR1_Y + 34, B - 1, 1, glassRaw, PAL.lanternAmber);
  }
}

/* ============================================================================
 * Stage 3: Cantilevered 2F Ship-Rib Timber Deck, Portholes, Rope Railings & Cloth
 * ========================================================================== */

function buildCantileveredSecondFloor(g, glassRaw, clothRaw) {
  // 1. Curved Dark-Keel Ship-Rib Cantilever Knee Brackets supporting 2F overhang on all 4 facades
  const frontRibXs = [A + 6, A + 30, A + 54, A + 78, A + 102, B - 12];
  for (const rx of frontRibXs) {
    for (let step = 0; step < 12; step += 1) {
      const ry = FLOOR2_Y - 12 + step;
      const proj = Math.round((step / 11) * 9);
      g.box(rx - 1, ry, D + 1, rx + 2, ry, D + 1 + proj, PAL.darkKeel);
      g.box(rx - 1, ry, C - 1 - Math.round((step / 11) * 7), rx + 2, ry, C - 1, PAL.darkKeel);
    }
  }
  const sideRibZs = [C + 10, C + 36, C + 62, C + 88, D - 10];
  for (const rz of sideRibZs) {
    for (let step = 0; step < 12; step += 1) {
      const ry = FLOOR2_Y - 12 + step;
      const proj = Math.round((step / 11) * 7);
      g.box(A - 1 - proj, ry, rz - 1, A - 1, ry, rz + 2, PAL.darkKeel);
      g.box(B + 1, ry, rz - 1, B + 1 + proj, ry, rz + 2, PAL.darkKeel);
    }
  }

  // 2. 2F Cantilevered Ship-Plank Floor Deck & Heavy Dark-Keel Rubbing Strakes
  g.box(A2, FLOOR2_Y - 2, C2, B2, FLOOR2_Y, D2, PAL.honeyDeck);
  // Exterior cantilevered Front & East Sailor's Catwalk Balcony (projecting +10 cells beyond 2F wall)
  g.box(A2, FLOOR2_Y - 2, D2 + 1, B2 + 10, FLOOR2_Y, D2 + 10, PAL.honeyDeck);
  g.box(B2 + 1, FLOOR2_Y - 2, C2, B2 + 10, FLOOR2_Y, D2 + 10, PAL.honeyDeck);

  // Rear (North) cantilevered rum-cask hoist gallery & exterior seawall chimney buttress
  g.box(A2 + 16, FLOOR2_Y - 2, C2 - 7, B2 - 16, FLOOR2_Y, C2 - 1, PAL.honeyDeck);
  for (let bx = A2 + 18; bx <= B2 - 18; bx += 18) {
    g.box(bx, FLOOR2_Y + 1, C2 - 7, bx + 2, FLOOR2_Y + 14, C2 - 5, PAL.darkKeel);
    g.box(bx, FLOOR2_Y + 15, C2 - 7, bx + 2, FLOOR2_Y + 16, C2 - 5, PAL.brassAged, MAT_METAL);
  }
  for (const ropeY of [FLOOR2_Y + 7, FLOOR2_Y + 12]) {
    g.box(A2 + 18, ropeY, C2 - 6, B2 - 18, ropeY, C2 - 6, PAL.ropeHemp);
  }
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, C - 6, HEARTH_CX + 6, FLOOR2_Y - 2, C, seawallCourse);
  g.box(HEARTH_CX - 5, FLOOR2_Y - 1, C2 - 4, HEARTH_CX + 5, PLATE_Y, C2, seawallCourse);

  // Heavy Timber Bollard Posts & Taut Hemp Ship-Rope Railings along the 2F balcony
  for (let bx = A2 + 2; bx <= B2 + 8; bx += 16) {
    g.box(bx, FLOOR2_Y + 1, D2 + 8, bx + 2, FLOOR2_Y + 14, D2 + 10, PAL.darkKeel);
    g.box(bx, FLOOR2_Y + 15, D2 + 8, bx + 2, FLOOR2_Y + 16, D2 + 10, PAL.brassAged, MAT_METAL);
  }
  for (let bz = C2 + 2; bz <= D2 + 8; bz += 16) {
    g.box(B2 + 8, FLOOR2_Y + 1, bz, B2 + 10, FLOOR2_Y + 14, bz + 2, PAL.darkKeel);
    g.box(B2 + 8, FLOOR2_Y + 15, bz, B2 + 10, FLOOR2_Y + 16, bz + 2, PAL.brassAged, MAT_METAL);
  }
  // Dual taut hemp ship-rope rails (upper & mid rails)
  for (const ropeY of [FLOOR2_Y + 7, FLOOR2_Y + 12]) {
    g.box(A2 + 2, ropeY, D2 + 9, B2 + 9, ropeY, D2 + 9, PAL.ropeHemp);
    g.box(B2 + 9, ropeY, C2 + 2, B2 + 9, ropeY, D2 + 9, PAL.ropeHemp);
  }

  // 3. 2F Hollow Ship-Plank Timber Cabin Walls (A2..B2, C2..D2, y = FLOOR2_Y+1..PLATE_Y)
  g.box(A2, FLOOR2_Y + 1, C2, B2, PLATE_Y, D2, teakPlankCourse);
  g.clearBox(A2 + 4, FLOOR2_Y + 1, C2 + 4, B2 - 4, PLATE_Y + 2, D2 - 4);

  // Heavy dark-keel timber corner posts, exterior vertical hull ribs & horizontal rubbing strakes
  for (const bandY of [FLOOR2_Y + 1, FLOOR2_Y + 22, PLATE_Y - 2]) {
    g.box(A2 - 1, bandY, C2 - 1, B2 + 1, bandY + 2, C2 + 1, PAL.darkKeel);
    g.box(A2 - 1, bandY, D2 - 1, B2 + 1, bandY + 2, D2 + 1, PAL.darkKeel);
    g.box(A2 - 1, bandY, C2 - 1, A2 + 1, bandY + 2, D2 + 1, PAL.darkKeel);
    g.box(B2 - 1, bandY, C2 - 1, B2 + 1, bandY + 2, D2 + 1, PAL.darkKeel);
  }
  for (const rx of frontRibXs) {
    g.box(rx - 1, FLOOR2_Y + 1, D2, rx + 2, PLATE_Y, D2 + 2, PAL.darkKeel);
    g.box(rx - 1, FLOOR2_Y + 1, C2 - 2, rx + 2, PLATE_Y, C2, PAL.darkKeel);
  }
  for (const rz of sideRibZs) {
    g.box(A2 - 2, FLOOR2_Y + 1, rz - 1, A2, PLATE_Y, rz + 2, PAL.darkKeel);
    g.box(B2, FLOOR2_Y + 1, rz - 1, B2 + 2, PLATE_Y, rz + 2, PAL.darkKeel);
  }

  // 4. 2F Circular Brass Ship Portholes & Balcony Cabin Doorway
  const portY = FLOOR2_Y + 23;
  // Front portholes & center-left balcony doorway
  g.clearBox(MID_X - 24, FLOOR2_Y + 1, D2 - 4, MID_X - 10, FLOOR2_Y + 34, D2 + 4);
  g.box(MID_X - 25, FLOOR2_Y + 1, D2 - 1, MID_X - 24, FLOOR2_Y + 35, D2 + 1, PAL.darkKeel);
  g.box(MID_X - 10, FLOOR2_Y + 1, D2 - 1, MID_X - 9, FLOOR2_Y + 35, D2 + 1, PAL.darkKeel);
  g.box(MID_X - 25, FLOOR2_Y + 34, D2 - 1, MID_X - 9, FLOOR2_Y + 36, D2 + 2, PAL.darkKeel);
  for (const px of [A2 + 22, MID_X + 16, B2 - 22]) {
    carveBrassPortholeZ(g, px, portY, D2 - 1, 1, 6, glassRaw);
  }
  // Rear portholes
  for (const px of [A2 + 22, MID_X - 14, MID_X + 18, B2 - 22]) {
    carveBrassPortholeZ(g, px, portY, C2 + 1, -1, 6, glassRaw);
  }
  // West & East portholes
  for (const pz of [C2 + 24, MID_Z, D2 - 24]) {
    carveBrassPortholeX(g, pz, portY, A2 + 1, -1, 6, glassRaw);
    carveBrassPortholeX(g, pz, portY, B2 - 1, 1, 6, glassRaw);
  }

  // 5. 8 Crimson & Navy Harbor Awnings and Maritime Pennants (STRICTLY `pin: 'top'`)
  const clothSpecs = [
    { gx: A + 20, gy: FLOOR1_Y + 40, gz: D + 4, rot: [0.42, 0, 0], size: [1.35, 0.85], tint: PAL.crimsonSail },
    { gx: B - 20, gy: FLOOR1_Y + 40, gz: D + 4, rot: [0.42, 0, 0], size: [1.35, 0.85], tint: PAL.crimsonSail },
    { gx: MID_X - 8, gy: FLOOR2_Y + 40, gz: D2 + 4, rot: [0, 0, 0], size: [0.65, 1.45], tint: PAL.navyPennant },
    { gx: B2 - 22, gy: FLOOR2_Y + 40, gz: D2 + 4, rot: [0, 0, 0], size: [0.65, 1.45], tint: PAL.crimsonSail },
    { gx: A2 + 22, gy: FLOOR2_Y + 38, gz: C2 - 4, rot: [0, Math.PI, 0], size: [0.65, 1.4], tint: PAL.navyPennant },
    { gx: B2 - 22, gy: FLOOR2_Y + 38, gz: C2 - 4, rot: [0, Math.PI, 0], size: [0.65, 1.4], tint: PAL.crimsonSail },
    { gx: A2 - 4, gy: FLOOR2_Y + 38, gz: MID_Z, rot: [0, -Math.PI * 0.5, 0], size: [0.7, 1.5], tint: PAL.crimsonSail },
    { gx: B2 + 12, gy: FLOOR2_Y + 38, gz: MID_Z, rot: [0, Math.PI * 0.5, 0], size: [0.7, 1.5], tint: PAL.navyPennant },
  ];
  for (const cs of clothSpecs) {
    clothRaw.push({
      gx: cs.gx,
      gy: cs.gy,
      gz: cs.gz,
      rot: cs.rot,
      size: cs.size,
      tint: cs.tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/* ============================================================================
 * Stage 4: Inverted Ship-Hull Ribbed Roof, Interior Bar, Stairs, Bunks & Flue
 * ========================================================================== */

function buildInvertedHullRoofAndInterior(g, glassRaw) {
  // 1. Convex Curved Inverted Ship-Hull Roof (y = PLATE_Y..RIDGE_Y)
  const hullH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D2 - C2) * 0.5) + 4;
  const hullMidZ = Math.floor((C2 + D2) * 0.5);

  for (let dy = 0; dy <= hullH; dy += 1) {
    const y = PLATE_Y + dy;
    const t = dy / hullH; // 0 at eaves, 1 at keel ridge
    // Convex ship-hull ogival profile: steeper near eaves, curving smoothly to keel ridge
    const curHalfZ = Math.max(2, Math.round(halfSpanZ * Math.sqrt(Math.max(0, 1 - t * t * 0.96))));
    const z0 = hullMidZ - curHalfZ;
    const z1 = hullMidZ + curHalfZ;

    // Tarred-slate inverted hull shell (3 voxels thick)
    g.box(A2 - 3, y, z0, B2 + 3, y, z0 + 3, hullRoofCourse);
    g.box(A2 - 3, y, z1 - 3, B2 + 3, y, z1, hullRoofCourse);

    // Projecting exterior curved dark-teak ship-ribs strapping the inverted hull every 16 cells
    for (let rx = A2 - 2; rx <= B2 + 2; rx += 16) {
      g.box(rx, y, z0 - 2, rx + 2, y, z0 + 1, PAL.darkKeel);
      g.box(rx, y, z1 - 1, rx + 2, y, z1 + 2, PAL.darkKeel);
    }

    // West & East teak-planked ship-transom gable walls
    if (z0 + 4 <= z1 - 4) {
      g.box(A2, y, z0 + 4, A2 + 3, y, z1 - 4, teakPlankCourse);
      g.box(B2 - 3, y, z0 + 4, B2, y, z1 - 4, teakPlankCourse);
    }
  }

  // Thick upturned wooden ship-keel ridge beam + West prow finial & East stern lantern
  g.box(A2 - 6, RIDGE_Y, hullMidZ - 2, B2 + 6, RIDGE_Y + 4, hullMidZ + 2, PAL.darkKeel);
  g.box(A2 - 10, RIDGE_Y + 4, hullMidZ - 1, A2 - 4, RIDGE_Y + 12, hullMidZ + 1, PAL.darkKeel);
  g.box(A2 - 12, RIDGE_Y + 10, hullMidZ - 1, A2 - 8, RIDGE_Y + 14, hullMidZ + 1, PAL.brassBright, MAT_METAL);
  // East stern cabin brass lantern
  g.box(B2 + 4, RIDGE_Y - 2, hullMidZ - 2, B2 + 8, RIDGE_Y + 4, hullMidZ + 2, PAL.brassAged, MAT_METAL);
  g.box(B2 + 5, RIDGE_Y - 1, hullMidZ - 1, B2 + 7, RIDGE_Y + 3, hullMidZ + 1, PAL.lanternAmber, MAT_LAMP);

  // Twin South & North Ship-Deck Skylight Dormers
  for (const [dz, sign] of [[D2 - 14, 1], [C2 + 14, -1]]) {
    for (const dx of [A2 + 38, B2 - 38]) {
      g.box(dx - 7, PLATE_Y + 6, dz - 5, dx + 7, PLATE_Y + 20, dz + 5, PAL.teakPlankA);
      g.clearBox(dx - 4, PLATE_Y + 8, dz - 6, dx + 4, PLATE_Y + 17, dz + 6);
      g.box(dx - 8, PLATE_Y + 21, dz - 6, dx + 8, PLATE_Y + 23, dz + 6, PAL.darkKeel);
      glassRaw.push({
        gx: dx + 0.5,
        gy: PLATE_Y + 12,
        gz: dz + sign * 5.2,
        rot: [0, 0, 0],
        size: [+(8 * VS).toFixed(4), +(9 * VS).toFixed(4)],
        tint: PAL.lanternAmber,
      });
    }
  }

  // 2. Solid 6-Connected Timber Ship-Companionway Staircase (1F FLOOR1_Y -> 2F FLOOR2_Y)
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 46 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    g.box(sx0, FLOOR1_Y + 1, C + 7, sx1, sy, C + 18, PAL.darkKeel);
    g.box(sx0, sy, C + 7, sx1, sy, C + 18, PAL.honeyDeck);
    g.clearBox(sx0, sy + 1, C + 6, sx1, FLOOR2_Y + 16, C + 19);
  }

  // 3. 1F Black-Rum Teak Bar Counter & Rum Barrels (East-central taproom)
  const barX0 = MID_X + 6;
  const barX1 = B - 16;
  const barZ = MID_Z - 6;
  g.box(barX0, FLOOR1_Y + 1, barZ - 3, barX1, FLOOR1_Y + 14, barZ + 3, PAL.teakPlankB);
  g.box(barX0 - 1, FLOOR1_Y + 15, barZ - 4, barX1 + 1, FLOOR1_Y + 16, barZ + 4, PAL.honeyDeck);
  // Brass foot-rail along front of bar
  g.box(barX0, FLOOR1_Y + 3, barZ + 5, barX1, FLOOR1_Y + 4, barZ + 5, PAL.brassAged, MAT_METAL);
  // Stacked rum casks behind bar
  for (const caskX of [barX0 + 6, barX0 + 20, barX0 + 34]) {
    g.box(caskX, FLOOR1_Y + 1, barZ - 16, caskX + 8, FLOOR1_Y + 11, barZ - 8, PAL.darkKeel);
    g.box(caskX + 1, FLOOR1_Y + 4, barZ - 16, caskX + 7, FLOOR1_Y + 4, barZ - 8, PAL.ironDark, MAT_METAL);
    g.box(caskX + 1, FLOOR1_Y + 8, barZ - 16, caskX + 7, FLOOR1_Y + 8, barZ - 8, PAL.ironDark, MAT_METAL);
  }

  // 4. 2F Cantilevered Sailor Cabin Hammock Bunk Posts & Sea Chests
  for (const bx of [A2 + 24, MID_X + 12, B2 - 34]) {
    g.box(bx, FLOOR2_Y + 1, C2 + 12, bx + 2, FLOOR2_Y + 22, C2 + 14, PAL.darkKeel);
    g.box(bx + 18, FLOOR2_Y + 1, C2 + 12, bx + 20, FLOOR2_Y + 22, C2 + 14, PAL.darkKeel);
    g.box(bx + 2, FLOOR2_Y + 10, C2 + 11, bx + 18, FLOOR2_Y + 11, C2 + 16, PAL.ropeHemp);
    g.box(bx + 4, FLOOR2_Y + 1, C2 + 10, bx + 16, FLOOR2_Y + 7, C2 + 16, PAL.teakPlankA);
  }

  // 5. North-Wall Sea-Fish Grill Hearth & TRUE Unobstructed Vertical Chimney Flue (4x4 clear shaft)
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, HEARTH_CZ - 5, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 5, seawallCourse);
  // Iron reinforcement bands around chimney stack above roof
  for (const bandY of [RIDGE_Y - 4, FLUE_TOP_Y - 8, FLUE_TOP_Y - 2]) {
    g.box(HEARTH_CX - 7, bandY, HEARTH_CZ - 6, HEARTH_CX + 7, bandY + 1, HEARTH_CZ + 6, PAL.ironDark, MAT_METAL);
  }
  // Open 1F hearth firebox facing South (+Z) with glowing embers & iron grill grate
  g.clearBox(HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 14, HEARTH_CZ + 6);
  g.box(HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.hearthEmber, MAT_LAMP);
  g.box(HEARTH_CX - 3, FLOOR1_Y + 6, HEARTH_CZ - 1, HEARTH_CX + 3, FLOOR1_Y + 6, HEARTH_CZ + 2, PAL.ironDark, MAT_METAL);
  // Carve continuous unobstructed 4x4 vertical hollow flue straight to open sky
  g.clearBox(HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);
}

/* ============================================================================
 * Occupancy Measurement & Final Module Build
 * ========================================================================== */

function measureOccupied(g) {
  let minX = g.W;
  let maxX = -1;
  let minZ = g.D;
  let maxZ = -1;
  for (let y = 0; y < g.H; y += 1) {
    for (let z = 0; z < g.D; z += 1) {
      for (let x = 0; x < g.W; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildSeawallPierAndBasin(g);
  buildFirstFloorAndAnnex(g, glassRaw);
  buildCantileveredSecondFloor(g, glassRaw, clothRaw);
  buildInvertedHullRoofAndInterior(g, glassRaw);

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
        tint: p.tint ?? PAL.lanternAmber,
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
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.74).toFixed(2),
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
    kineticParts: [],
  });

  // Directly shift vertex Y buffers & per-buffer bounds by ORIGIN_Y (-GRADE * VS) for zero-drift LOD0 & LOD1 alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds && buf.bounds.min && buf.bounds.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'anchor_tavern_signboard_sway',
      kind: 'hanging_sign_pendulum',
      position: Object.freeze([lx(MID_X + 16), ly(FLOOR1_Y + 28), lz(D + 13)]),
      amplitudeRad: 0.08,
    }),
    Object.freeze({
      id: 'pier_davit_lantern_sway',
      kind: 'hanging_lantern_pendulum',
      position: Object.freeze([lx(MID_X + 16), ly(FLOOR1_Y + 28), lz(177)]),
      amplitudeRad: 0.11,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(0x734b2e, 0.94);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.0625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.1625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.0625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1812,"y":0,"z":-0.0469},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1812,"y":0,"z":-0.7969},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1812,"y":0,"z":-0.0469},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1813,"y":0,"z":1.2281},"yaw":3.1416},"contactLocal":{"position":{"x":1.1813,"y":0,"z":0.4781},"yaw":3.1416},"exitLocal":{"position":{"x":1.1813,"y":0,"z":1.2281},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1813,"y":0,"z":-0.2562},"yaw":3.1416},"contactLocal":{"position":{"x":1.1813,"y":0,"z":-0.9562},"yaw":3.1416},"exitLocal":{"position":{"x":1.1813,"y":0,"z":-0.2562},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.9625},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.1125},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.9625},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.1625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1812,0,-0.7969],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1813,0,0.4781]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1813,0,-0.9562],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.1125]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.05,11.8625,11.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.394,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.052,0,0],"yaw":0,"sizeM":[0.93,3.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.394,0,0],"yaw":0,"sizeM":[0.93,3.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.2,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.052,"z":0,"hx":2.223,"hz":4.0375,"floorY":0,"ceiling":3.05},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.263,"z":0,"hx":2.012,"hz":4.0375,"floorY":0,"ceiling":3.05},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.052,"z":0,"hx":2.223,"hz":4.0375,"floorY":3.2,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":2.263,"z":0,"hx":2.012,"hz":4.0375,"floorY":3.2,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9405,0,0],[1.257,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-0.9405,3.2,0],[1.257,3.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.052,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.263,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.052,3.2,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[2.263,3.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.2,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.394,"z":0,"hx":1.881,"hz":4.0375,"floorY":0,"ceiling":3.05},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.921,"z":0,"hx":2.354,"hz":4.0375,"floorY":0,"ceiling":3.05},{"roomId":"f1_guest_gallery","floorId":1,"kind":"storage","x":-2.394,"z":0,"hx":1.881,"hz":4.0375,"floorY":3.2,"ceiling":3.25},{"roomId":"f1_keeper_quarters","floorId":1,"kind":"bedroom","x":1.921,"z":0,"hx":2.354,"hz":4.0375,"floorY":3.2,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4535,0,0],[0.744,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_guest_gallery","to":"f1_keeper_quarters","points":[[-1.4535,3.2,0],[0.744,3.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_room","to":"f1_guest_gallery"}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.394,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.921,0,0]},{"id":"target_f1_guest_gallery","kind":"room","at":[-2.394,3.2,0]},{"id":"target_f1_keeper_quarters","kind":"room","at":[1.921,3.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c3_gh_bld_shiprib_cantilever_sailor_inn_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_gh_bld_shiprib_cantilever_sailor_inn_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
