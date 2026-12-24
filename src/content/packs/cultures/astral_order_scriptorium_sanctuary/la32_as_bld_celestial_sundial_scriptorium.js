/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/la32_as_bld_celestial_sundial_scriptorium.js
 * LA32 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c4_as_bld_celestial_sundial_scriptorium` (Celestial Sundial Scriptorium / 天穹日晷抄经院)
 *
 * Signature Astral Order Scriptorium Sanctuary Alabaster Cloister, Bronze Sundial & Stained-Glass Architecture:
 *  1. Grounded Anti-Frost Slate Plinth & Dry-Carved Ink-Washing / Mirror Basin (STRICTLY ZERO BAKED
 *     WATER VOXELS): 20-cell (-1.25m) deep blue-slate foundation skirt with direct vertex Y-buffer
 *     shifting on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.25m`, `groundOffsetY = 0`),
 *     enclosing an alabaster sundial courtyard with a dry-carved ink-washing and reflection basin
 *     (exact `floorY`, `rimY`, `waterLevelY`, `bounds`, `inlet`, and `outlet` registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Arched Alabaster Cloister Courtyard & Giant Bronze Celestial Sundial: West and East pointed-arch
 *     alabaster cloister galleries framing a sunlit plaza anchored by a monumental octagonal bronze
 *     equatorial sundial gnomon and concentric astrolabe ring, entered through a South pointed-arch
 *     gatehouse portal (2.25m clear width).
 *  3. Two-Story Illuminated Scriptorium Hall & Four-Facade Relief: alabaster ashlar walls with slate
 *     belt courses and stepped piers (`steppedPier`), projecting North meridian star-almanac apse,
 *     West miniaturist bay, East scroll-archive bay, tall deep-blue star-stained lancet windows
 *     (`glassPanes`), indigo-gold scriptorium banners (`clothParts`, strictly `pin: 'top'`), steep
 *     indigo-slate roof with dormers and a central octagonal star-lantern cupola (+10.25m).
 *  4. Walkable Two-Story Scriptorium Interior & True Vertical Ink-Drying Hearth Flue: 1F hall with
 *     walnut slanted scribing desks, illuminated vellum folios, tall scroll racks, solid 6-connected
 *     staircase to 2F archive gallery, and a Northwest alabaster ink-drying fireplace with a
 *     continuous 4x4 unobstructed vertical hollow flue straight to the white-stone chimney crown
 *     (+9.50m), registered in `interiorMeta.facilities.hearths`.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero baked water voxels, empty `kineticParts` (sundial ring &
 * lantern metadata in `handle.kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_as_bld_celestial_sundial_scriptorium';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m anti-frost blue-slate foundation skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 196;
const DIM_Z = 204;

// Main two-story illuminated scriptorium hall bounds (rear compound)
const A = 32;
const B = 184;
const C = 32;
const D = 122;
const MID_X = 108;
const MID_Z = 77;

// Front arched alabaster cloister & sundial courtyard bounds (z = D..182)
const COURT_Z1 = 182;
const SUNDIAL_CX = MID_X - 10;
const SUNDIAL_CZ = 150;

const FLOOR1_Y = 24; // +0.25m alabaster courtyard & 1F scriptorium floor
const FLOOR2_Y = 74; // +3.375m 2F archive gallery floor
const PLATE_Y = 120; // +6.25m main hall eaves plate
const RIDGE_Y = 158; // +8.625m indigo-slate main roof ridge

// Northwest ink-drying & warming hearth + continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = 48;
const HEARTH_CZ = 46;
const FLUE_TOP_Y = 172; // +9.50m alabaster chimney crown

// East courtyard dry-carved ink-washing & sundial mirror basin (STRICTLY ZERO BAKED WATER VOXELS)
const INK_BASIN = Object.freeze({
  x0: 132,
  x1: 154,
  z0: 140,
  z1: 162,
  floorY: 20, // 0.00m dry carved stone bottom
  rimY: 28, // +0.50m alabaster basin curb
});

// Astral Order Scriptorium Sanctuary palette: alabaster, deep lapis blue, indigo slate, walnut, bronze & gold
const PAL = Object.freeze({
  plinthDeep: 0x263244,
  plinthMid: 0x3b4b61,
  slateQuoin: 0x4c5d75,
  alabasterBright: 0xe8e4dc,
  alabasterMid: 0xdad5ca,
  alabasterShade: 0xc7c1b3,
  courtyardSlab: 0xdcd6c8,
  indigoSlate: 0x1d2d47,
  indigoTile: 0x273d60,
  lapisBlue: 0x1e3a8a,
  walnutDark: 0x473324,
  walnutWarm: 0x6c4f38,
  parchmentGold: 0xefe3be,
  brassAged: 0xc29944,
  brassBright: 0xe4ba54,
  bannerIndigo: 0x1e3766,
  bannerIvory: 0xdfd6c0,
  stainedBlue: 0x3b82f6,
  meteorCyan: 0x45c4f5,
  starAmber: 0xf5c864,
  hearthEmber: 0xff7c2e,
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
  id: 'scriptorium_ink_washing_mirror_basin',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(INK_BASIN.x0 + 2),
    maxX: toLocalX(INK_BASIN.x1 - 2),
    minZ: toLocalZ(INK_BASIN.z0 + 2),
    maxZ: toLocalZ(INK_BASIN.z1 - 2),
  }),
  minX: toLocalX(INK_BASIN.x0 + 2),
  maxX: toLocalX(INK_BASIN.x1 - 2),
  minZ: toLocalZ(INK_BASIN.z0 + 2),
  maxZ: toLocalZ(INK_BASIN.z1 - 2),
  floorY: toLocalY(INK_BASIN.floorY),
  rimY: toLocalY(INK_BASIN.rimY),
  waterLevelY: toLocalY(INK_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(INK_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(INK_BASIN.x0 + 2),
    y: toLocalY(INK_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((INK_BASIN.z0 + INK_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(INK_BASIN.x1 - 2),
    y: toLocalY(INK_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((INK_BASIN.z0 + INK_BASIN.z1) / 2)),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'scriptorium_ink_drying_hearth',
  room: 'main_scriptorium_hall_1f',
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
  style: 'astral_order_celestial_sundial_scriptorium',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 4071,
  name: '天穹日晷抄经院',
  nameEn: 'Alabaster Sundial-Courtyard Illuminated Star-Almanac Scriptorium',
  culture: 'astral_order_scriptorium_sanctuary',
  category: 'building',
  archetype: 'celestial_sundial_scriptorium',
  massingTopology: 'courtyard_compound',
  stories: 2,
  doorClearWidthM: +(36 * VS).toFixed(4),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: RIDGE_Y + 26,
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
    centerX: toLocalX(MID_X),
    thresholdZ: toLocalZ(COURT_Z1),
    clearWidthM: +(36 * VS).toFixed(4),
    clearHeightM: +(44 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Sundial Cloister Courtyard & Illuminated Scriptorium Hall',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Upper Star-Almanac Scroll Archive Gallery',
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      fromLevel: 1,
      toLevel: 2,
      connected6: true,
      minX: toLocalX(52),
      maxX: toLocalX(100),
      minZ: toLocalZ(38),
      maxZ: toLocalZ(52),
    }),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    scriptoriumStations: Object.freeze([
      Object.freeze({
        id: 'plaza_bronze_equatorial_sundial',
        level: 1,
        position: Object.freeze([toLocalX(SUNDIAL_CX), toLocalY(FLOOR1_Y + 4), toLocalZ(SUNDIAL_CZ)]),
      }),
      Object.freeze({
        id: 'walnut_scribing_desk_row',
        level: 1,
        position: Object.freeze([toLocalX(MID_X + 24), toLocalY(FLOOR1_Y + 2), toLocalZ(MID_Z + 8)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters (Low-Noise Greedy-Mesh Friendly)
 * ========================================================================== */

const P_PLINTH = paint('ashlar', PAL.plinthMid); // blue_slate_plinth
const P_ALABASTER = paint('ashlar', PAL.alabasterBright); // astral_alabaster_masonry
const P_SLATE_ROOF = paint('tile', PAL.indigoTile); // indigo_astral_slate_roof

function plinthCourse(x, y, z = 0) {
  return P_PLINTH(x, y, z);
}

function alabasterCourse(x, y, z = 0) {
  return P_ALABASTER(x, y, z);
}

function slateRoofCourse(x, y, z = 0) {
  return P_SLATE_ROOF(x, y, z);
}

/* ============================================================================
 * Stage 1: Anti-Frost Plinth, Sundial Courtyard, Bronze Gnomon & Dry Ink Basin
 * ========================================================================== */

function buildPlinthCourtyardSundialAndBasin(g) {
  // 1. Deep blue-slate foundation skirt under main scriptorium hall, wings & cloister plaza (y = 0..23)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, COURT_Z1 + 4, plinthCourse);
  // North apse foundation
  g.box(MID_X - 24, 0, 12, MID_X + 24, FLOOR1_Y - 1, C - 1, plinthCourse);
  // West & East transept bay foundations
  g.box(14, 0, 52, A - 1, FLOOR1_Y - 1, 102, plinthCourse);
  g.box(B + 1, 0, 52, 200, FLOOR1_Y - 1, 102, plinthCourse);

  // Molded slate water-table plinth band at grade
  g.box(A - 5, GRADE - 2, C - 5, B + 5, GRADE + 2, COURT_Z1 + 5, PAL.slateQuoin);

  // South entry steps leading up to the cloister gatehouse (z = COURT_Z1+5..194)
  g.box(MID_X - 24, 0, COURT_Z1 + 5, MID_X + 24, FLOOR1_Y - 3, 194, plinthCourse);
  for (let s = 0; s < 4; s += 1) {
    g.box(MID_X - 22, FLOOR1_Y - 1 - s, COURT_Z1 + 5 + s * 2, MID_X + 22, FLOOR1_Y - 1 - s, COURT_Z1 + 6 + s * 2, PAL.courtyardSlab);
  }

  // Main 1F alabaster slab floor & sundial plaza paving
  g.box(A - 1, FLOOR1_Y - 2, C - 1, B + 1, FLOOR1_Y, COURT_Z1 + 1, PAL.courtyardSlab);
  g.box(MID_X - 18, FLOOR1_Y - 2, 16, MID_X + 18, FLOOR1_Y, C + 2, PAL.courtyardSlab);
  g.box(18, FLOOR1_Y - 2, 56, A + 2, FLOOR1_Y, 98, PAL.courtyardSlab);
  g.box(B - 2, FLOOR1_Y - 2, 56, 196, FLOOR1_Y, 98, PAL.courtyardSlab);

  // Flush gold meridian axis line & lapis-blue hour markers across courtyard and main hall
  g.box(MID_X - 1, FLOOR1_Y, C + 6, MID_X + 1, FLOOR1_Y, COURT_Z1 - 2, PAL.brassBright, MAT_METAL);
  for (let mz = C + 16; mz <= COURT_Z1 - 12; mz += 18) {
    g.box(MID_X - 6, FLOOR1_Y, mz, MID_X + 6, FLOOR1_Y, mz + 1, PAL.lapisBlue);
  }

  // 2. Centerpiece Giant Plaza Bronze Celestial Sundial (cx = SUNDIAL_CX, cz = SUNDIAL_CZ)
  // Stepped octagonal alabaster & lapis-tile sundial plinth
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 15.2 && Math.abs(dx) + Math.abs(dz) <= 21) {
        g.box(SUNDIAL_CX + dx, FLOOR1_Y + 1, SUNDIAL_CZ + dz, SUNDIAL_CX + dx, FLOOR1_Y + 3, SUNDIAL_CZ + dz, dist > 13 ? PAL.slateQuoin : PAL.alabasterBright);
        if (dist <= 12 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.round(dist) === 11)) {
          g.set(SUNDIAL_CX + dx, FLOOR1_Y + 4, SUNDIAL_CZ + dz, Math.round(dist) === 11 ? PAL.brassAged : PAL.lapisBlue);
        }
      }
    }
  }
  // Central bronze sundial pedestal & angled equatorial gnomon pointer reaching upward
  g.box(SUNDIAL_CX - 3, FLOOR1_Y + 4, SUNDIAL_CZ - 3, SUNDIAL_CX + 3, FLOOR1_Y + 14, SUNDIAL_CZ + 3, PAL.alabasterShade);
  g.box(SUNDIAL_CX - 4, FLOOR1_Y + 15, SUNDIAL_CZ - 4, SUNDIAL_CX + 4, FLOOR1_Y + 16, SUNDIAL_CZ + 4, PAL.brassAged, MAT_METAL);
  // Concentric equatorial bronze dial ring around the gnomon
  const ringR = 9;
  for (let a = -ringR; a <= ringR; a += 1) {
    for (let b = -ringR; b <= ringR; b += 1) {
      const r = Math.round(Math.hypot(a, b));
      if (r === ringR) {
        g.set(SUNDIAL_CX + a, FLOOR1_Y + 22 + Math.round(b * 0.45), SUNDIAL_CZ + b, PAL.brassBright, MAT_METAL);
      }
    }
  }
  // Slanted monumental bronze gnomon pointer piercing the equatorial ring toward the zenith
  for (let t = -7; t <= 13; t += 1) {
    const gy = FLOOR1_Y + 20 + t;
    const gz = SUNDIAL_CZ - Math.round(t * 0.7);
    g.box(SUNDIAL_CX - 1, gy, gz - 1, SUNDIAL_CX + 1, gy, gz, PAL.brassBright, MAT_METAL);
  }
  g.box(SUNDIAL_CX - 1, FLOOR1_Y + 34, SUNDIAL_CZ - 10, SUNDIAL_CX + 1, FLOOR1_Y + 36, SUNDIAL_CZ - 8, PAL.meteorCyan, MAT_LAMP);

  // 3. Dry-Carved Ink-Washing & Sundial Mirror Basin (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(INK_BASIN.x0, INK_BASIN.floorY - 2, INK_BASIN.z0, INK_BASIN.x1, INK_BASIN.rimY, INK_BASIN.z1, PAL.alabasterShade);
  g.clearBox(INK_BASIN.x0 + 2, INK_BASIN.floorY + 1, INK_BASIN.z0 + 2, INK_BASIN.x1 - 2, INK_BASIN.rimY + 4, INK_BASIN.z1 - 2);
  g.box(INK_BASIN.x0 + 2, INK_BASIN.floorY, INK_BASIN.z0 + 2, INK_BASIN.x1 - 2, INK_BASIN.floorY, INK_BASIN.z1 - 2, PAL.plinthDeep);
  // Bronze fill spout (inlet) & floor drain grate (outlet)
  const midBasinZ = Math.floor((INK_BASIN.z0 + INK_BASIN.z1) / 2);
  g.box(INK_BASIN.x0 - 1, INK_BASIN.rimY + 1, midBasinZ - 1, INK_BASIN.x0 + 3, INK_BASIN.rimY + 2, midBasinZ + 1, PAL.brassAged, MAT_METAL);
  g.box(INK_BASIN.x1 - 3, INK_BASIN.floorY, midBasinZ - 1, INK_BASIN.x1 - 2, INK_BASIN.floorY, midBasinZ + 1, PAL.slateQuoin);
}

/* ============================================================================
 * Stage 2: Main Scriptorium Hall, Cloister Arcades, Stained Glass & Projections
 * ========================================================================== */

function carveStainedLancetZ(g, cx, y0, y1, zWall, zOutSign, glassRaw, tintHex) {
  const hw = 4;
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1 - 3, zWall + 3);
  for (let dy = 0; dy <= 5; dy += 1) {
    const span = Math.max(1, hw - Math.floor((dy * hw) / 5));
    g.clearBox(cx - span, y1 - 3 + dy, zWall - 3, cx + span, y1 - 3 + dy, zWall + 3);
  }
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.slateQuoin);
  g.box(cx - hw - 2, y0, Math.min(zWall, zOut), cx - hw - 1, y1 + 1, Math.max(zWall, zOut), PAL.alabasterShade);
  g.box(cx + hw + 1, y0, Math.min(zWall, zOut), cx + hw + 2, y1 + 1, Math.max(zWall, zOut), PAL.alabasterShade);
  g.box(cx - hw - 2, y1 + 2, Math.min(zWall, zOut), cx + hw + 2, y1 + 3, Math.max(zWall, zOut), PAL.slateQuoin);
  // Brass tracery mullion & celestial star transom
  g.box(cx, y0, zWall, cx, y1 + 1, zWall, PAL.brassAged, MAT_METAL);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(cx - hw, midY, zWall, cx + hw, midY, zWall, PAL.brassAged, MAT_METAL);

  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + (zOutSign > 0 ? 1.5 : -1.5),
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 2) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveStainedLancetX(g, cz, y0, y1, xWall, xOutSign, glassRaw, tintHex) {
  const hw = 4;
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1 - 3, cz + hw);
  for (let dy = 0; dy <= 5; dy += 1) {
    const span = Math.max(1, hw - Math.floor((dy * hw) / 5));
    g.clearBox(xWall - 3, y1 - 3 + dy, cz - span, xWall + 3, y1 - 3 + dy, cz + span);
  }
  const xOut = xWall + xOutSign * 2;
  g.box(Math.min(xWall, xOut), y0 - 2, cz - hw - 2, Math.max(xWall, xOut), y0 - 1, cz + hw + 2, PAL.slateQuoin);
  g.box(Math.min(xWall, xOut), y0, cz - hw - 2, Math.max(xWall, xOut), y1 + 1, cz - hw - 1, PAL.alabasterShade);
  g.box(Math.min(xWall, xOut), y0, cz + hw + 1, Math.max(xWall, xOut), y1 + 1, cz + hw + 2, PAL.alabasterShade);
  g.box(Math.min(xWall, xOut), y1 + 2, cz - hw - 2, Math.max(xWall, xOut), y1 + 3, cz + hw + 2, PAL.slateQuoin);
  g.box(xWall, y0, cz, xWall, y1 + 1, cz, PAL.brassAged, MAT_METAL);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(xWall, midY, cz - hw, xWall, midY, cz + hw, PAL.brassAged, MAT_METAL);

  glassRaw.push({
    gx: xWall + (xOutSign > 0 ? 1.5 : -1.5),
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 2) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function buildMainHallAndCloisterWings(g, glassRaw, clothRaw) {
  // 1. Main Two-Story Hollow Alabaster Scriptorium Hall (A..B, C..D, y = FLOOR1_Y+1..PLATE_Y)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE_Y, D, alabasterCourse);
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE_Y + 2, D - 5);

  // Horizontal slate belt courses & eaves cornice around main hall
  for (const bandY of [FLOOR2_Y - 2, PLATE_Y - 3]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 1, PAL.slateQuoin);
    g.box(A - 2, bandY, D - 1, B + 2, bandY + 2, D + 2, PAL.slateQuoin);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 2, D + 2, PAL.slateQuoin);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 2, D + 2, PAL.slateQuoin);
  }

  // Stepped corner & bay piers via ArchitecturalRelief wallFrame + steppedPier on all 4 facades
  const frontW = wallFrame(g, 'front', D);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);
  for (const px of [A + 3, A + 38, B - 38, B - 3]) {
    steppedPier(frontW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
    steppedPier(rearW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
  }
  for (const pz of [C + 4, D - 4]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
    steppedPier(rightW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
  }

  // Main Hall South Portal opening onto the Sundial Courtyard (36 cells = 2.25m clear width)
  g.clearBox(MID_X - 18, FLOOR1_Y + 1, D - 5, MID_X + 18, FLOOR1_Y + 40, D + 5);
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.max(4, 18 - dy * 2);
    g.clearBox(MID_X - span, FLOOR1_Y + 40 + dy, D - 5, MID_X + span, FLOOR1_Y + 40 + dy, D + 5);
  }
  // Brass-framed archivolts & open walnut sanctuary doors
  g.box(MID_X - 20, FLOOR1_Y + 1, D, MID_X - 18, FLOOR1_Y + 44, D + 3, PAL.slateQuoin);
  g.box(MID_X + 18, FLOOR1_Y + 1, D, MID_X + 20, FLOOR1_Y + 44, D + 3, PAL.slateQuoin);
  g.box(MID_X - 18, FLOOR1_Y + 1, D - 10, MID_X - 16, FLOOR1_Y + 38, D - 2, PAL.walnutDark);
  g.box(MID_X + 16, FLOOR1_Y + 1, D - 10, MID_X + 18, FLOOR1_Y + 38, D - 2, PAL.walnutDark);

  // Deep-Blue Star-Stained Tall Lancet Windows on Main Hall Front & Rear
  for (const wx of [A + 20, B - 20]) {
    carveStainedLancetZ(g, wx, FLOOR1_Y + 10, FLOOR1_Y + 34, D - 1, 1, glassRaw, PAL.stainedBlue);
    carveStainedLancetZ(g, wx, FLOOR2_Y + 8, FLOOR2_Y + 32, D - 1, 1, glassRaw, PAL.meteorCyan);
    carveStainedLancetZ(g, wx, FLOOR1_Y + 10, FLOOR1_Y + 34, C + 1, -1, glassRaw, PAL.stainedBlue);
    carveStainedLancetZ(g, wx, FLOOR2_Y + 8, FLOOR2_Y + 32, C + 1, -1, glassRaw, PAL.meteorCyan);
  }
  carveStainedLancetZ(g, MID_X, FLOOR2_Y + 8, PLATE_Y - 8, D - 1, 1, glassRaw, PAL.starAmber);

  // 2. NORTH REAR (-Z): Projecting Meridian Star-Almanac Apse (x = MID_X-22..MID_X+22, z = 14..C)
  g.box(MID_X - 22, FLOOR1_Y + 1, 14, MID_X + 22, PLATE_Y - 12, C + 2, alabasterCourse);
  g.clearBox(MID_X - 17, FLOOR1_Y + 1, 19, MID_X + 17, PLATE_Y - 16, C + 6);
  for (const ax of [MID_X - 23, MID_X + 19]) {
    g.box(ax, FLOOR1_Y + 1, 12, ax + 4, PLATE_Y - 12, 18, PAL.slateQuoin);
  }
  for (let z = 12; z <= C; z += 1) {
    const ry = PLATE_Y - 12 + Math.round(((z - 12) / Math.max(1, C - 12)) * 14);
    g.box(MID_X - 24, ry, z, MID_X + 24, ry + 2, z, slateRoofCourse);
  }
  carveStainedLancetZ(g, MID_X, FLOOR1_Y + 14, PLATE_Y - 22, 15, -1, glassRaw, PAL.stainedBlue);

  // 3. WEST (-X) & EAST (+X): Projecting Miniaturist & Scroll-Archive Transept Bays (z = 54..100)
  for (const [x0, x1, wallX, sign] of [[16, A + 2, 17, -1], [B - 2, 198, 197, 1]]) {
    g.box(x0, FLOOR1_Y + 1, 54, x1, PLATE_Y - 10, 100, alabasterCourse);
    g.clearBox(x0 + 4, FLOOR1_Y + 1, 59, x1 - 4, PLATE_Y - 14, 95);
    // Projecting corner buttresses
    for (const bz of [52, 98]) {
      g.box(sign < 0 ? x0 - 2 : x1 - 2, FLOOR1_Y + 1, bz, sign < 0 ? x0 + 2 : x1 + 2, PLATE_Y - 10, bz + 4, PAL.slateQuoin);
    }
    // Pitched indigo-slate gable roof
    for (let step = 0; step <= 18; step += 1) {
      const ry = PLATE_Y - 10 + step;
      const z0 = 52 + step;
      const z1 = 102 - step;
      if (z0 <= z1) {
        g.box(x0 - 2, ry, z0, x1 + 2, ry + 1, z1, slateRoofCourse);
      }
    }
    carveStainedLancetX(g, 77, FLOOR1_Y + 12, FLOOR1_Y + 36, wallX, sign, glassRaw, PAL.stainedBlue);
    carveStainedLancetX(g, 77, FLOOR2_Y + 6, FLOOR2_Y + 28, wallX, sign, glassRaw, PAL.starAmber);
  }

  // 4. FRONT ARCHED ALABASTER CLOISTER COURTYARD WINGS & SOUTH GATEHOUSE (z = D..COURT_Z1)
  const cloisterTopY = FLOOR2_Y - 4;
  // West & East arched cloister colonnades
  for (const [wx0, wx1, innerX] of [[A, A + 20, A + 18], [B - 20, B, B - 18]]) {
    // Outer alabaster cloister wall with recessed lancet windows
    const outerX = wx0 === A ? A : B;
    const outSign = wx0 === A ? -1 : 1;
    g.box(outerX - 2, FLOOR1_Y + 1, D + 1, outerX + 2, cloisterTopY, COURT_Z1, alabasterCourse);
    carveStainedLancetX(g, D + 20, FLOOR1_Y + 12, FLOOR1_Y + 34, outerX, outSign, glassRaw, PAL.stainedBlue);
    carveStainedLancetX(g, D + 44, FLOOR1_Y + 12, FLOOR1_Y + 34, outerX, outSign, glassRaw, PAL.meteorCyan);

    // Inner courtyard pointed-arch colonnade piers
    for (let pz = D + 14; pz <= COURT_Z1 - 10; pz += 18) {
      g.box(innerX - 2, FLOOR1_Y + 1, pz - 2, innerX + 2, cloisterTopY - 4, pz + 2, PAL.alabasterBright);
      g.box(innerX - 2, cloisterTopY - 6, pz - 2, innerX + 2, cloisterTopY - 4, pz + 2, PAL.brassAged, MAT_METAL);
    }
    // Cloister architrave beam & sloped indigo-slate lean-to roof
    g.box(innerX - 2, cloisterTopY - 4, D + 1, innerX + 2, cloisterTopY, COURT_Z1, PAL.alabasterShade);
    for (let dx = 0; dx <= 22; dx += 1) {
      const rx = wx0 === A ? A - 2 + dx : B + 2 - dx;
      const ry = cloisterTopY + 10 - Math.round((dx / 22) * 10);
      g.box(rx, ry, D, rx, ry + 2, COURT_Z1 + 2, slateRoofCourse);
    }
  }

  // South Pointed-Arch Gatehouse Screen (z = COURT_Z1-6..COURT_Z1)
  g.box(A, FLOOR1_Y + 1, COURT_Z1 - 5, B, cloisterTopY, COURT_Z1, alabasterCourse);
  // Wide central gatehouse portal (36 cells = 2.25m clear width)
  g.clearBox(MID_X - 18, FLOOR1_Y + 1, COURT_Z1 - 7, MID_X + 18, FLOOR1_Y + 40, COURT_Z1 + 3);
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.max(4, 18 - dy * 2);
    g.clearBox(MID_X - span, FLOOR1_Y + 40 + dy, COURT_Z1 - 7, MID_X + span, FLOOR1_Y + 40 + dy, COURT_Z1 + 3);
  }
  // Projecting gatehouse twin lantern pylons & gable crest
  for (const gx of [MID_X - 24, MID_X + 19]) {
    g.box(gx, FLOOR1_Y + 1, COURT_Z1 - 6, gx + 5, cloisterTopY + 12, COURT_Z1 + 4, PAL.alabasterBright);
    g.box(gx + 1, FLOOR1_Y + 34, COURT_Z1 + 4, gx + 4, FLOOR1_Y + 42, COURT_Z1 + 7, PAL.brassAged, MAT_METAL);
    g.box(gx + 2, FLOOR1_Y + 36, COURT_Z1 + 5, gx + 3, FLOOR1_Y + 40, COURT_Z1 + 6, PAL.starAmber, MAT_LAMP);
  }
  g.box(MID_X - 25, cloisterTopY + 10, COURT_Z1 - 6, MID_X + 25, cloisterTopY + 14, COURT_Z1 + 4, slateRoofCourse);
  g.box(MID_X - 4, cloisterTopY + 15, COURT_Z1 - 2, MID_X + 4, cloisterTopY + 21, COURT_Z1 + 1, PAL.brassBright, MAT_METAL);
  // Flanking gatehouse lancet openings
  carveStainedLancetZ(g, A + 36, FLOOR1_Y + 12, FLOOR1_Y + 34, COURT_Z1 - 2, 1, glassRaw, PAL.stainedBlue);
  carveStainedLancetZ(g, B - 36, FLOOR1_Y + 12, FLOOR1_Y + 34, COURT_Z1 - 2, 1, glassRaw, PAL.stainedBlue);

  // 8 Astral Scriptorium Indigo & Ivory Banners (STRICTLY `pin: 'top'`)
  const bannerSpecs = [
    { gx: MID_X - 28, gy: cloisterTopY + 4, gz: COURT_Z1 + 4, rot: [0, 0, 0], tint: PAL.bannerIndigo },
    { gx: MID_X + 28, gy: cloisterTopY + 4, gz: COURT_Z1 + 4, rot: [0, 0, 0], tint: PAL.bannerIndigo },
    { gx: MID_X - 24, gy: FLOOR2_Y + 20, gz: D + 4, rot: [0, 0, 0], tint: PAL.bannerIvory },
    { gx: MID_X + 24, gy: FLOOR2_Y + 20, gz: D + 4, rot: [0, 0, 0], tint: PAL.bannerIvory },
    { gx: A + 26, gy: FLOOR2_Y + 20, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.bannerIndigo },
    { gx: B - 26, gy: FLOOR2_Y + 20, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.bannerIndigo },
    { gx: 14, gy: FLOOR2_Y + 14, gz: 77, rot: [0, -Math.PI * 0.5, 0], tint: PAL.bannerIvory },
    { gx: 200, gy: FLOOR2_Y + 14, gz: 77, rot: [0, Math.PI * 0.5, 0], tint: PAL.bannerIvory },
  ];
  for (const bs of bannerSpecs) {
    const topY = Math.round(bs.gy + 0.9 / VS);
    const isX = Math.abs(Math.sin(bs.rot[1] || 0)) > 0.5;
    if (isX) {
      g.box(bs.gx, topY, bs.gz - 5, bs.gx, topY, bs.gz + 5, PAL.brassAged, MAT_METAL);
    } else {
      g.box(bs.gx - 5, topY, bs.gz, bs.gx + 5, topY, bs.gz, PAL.brassAged, MAT_METAL);
    }
    clothRaw.push({
      gx: bs.gx,
      gy: bs.gy,
      gz: bs.gz,
      rot: bs.rot,
      size: [0.68, 1.8],
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.045,
    });
  }
}

/* ============================================================================
 * Stage 3: Steep Indigo-Slate Roof, Star Cupola, Walnut Desks, Stairs & Flue
 * ========================================================================== */

function buildRoofCupolaInteriorAndFlue(g, glassRaw) {
  // 1. Steep Indigo-Slate Main Scriptorium Roof (y = PLATE_Y..RIDGE_Y)
  const roofH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D - C) * 0.5) + 4;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE_Y + dy;
    const inset = Math.round((dy / roofH) * halfSpanZ);
    const z0 = MID_Z - halfSpanZ + inset;
    const z1 = MID_Z + halfSpanZ - inset;
    if (z0 <= z1) {
      g.box(A - 3, y, z0, B + 3, y, z0 + 3, slateRoofCourse);
      g.box(A - 3, y, z1 - 3, B + 3, y, z1, slateRoofCourse);
      if (z0 + 4 <= z1 - 4) {
        g.box(A, y, z0 + 4, A + 3, y, z1 - 4, alabasterCourse);
        g.box(B - 3, y, z0 + 4, B, y, z1 - 4, alabasterCourse);
      }
    }
  }
  // Brass ridge cresting along roof peak
  g.box(A - 3, RIDGE_Y + 1, MID_Z - 1, B + 3, RIDGE_Y + 3, MID_Z + 1, PAL.brassAged, MAT_METAL);

  // Central Star-Lantern Cupola perched on ridge (x = MID_X-10..MID_X+10, y = RIDGE_Y..RIDGE_Y+26)
  g.box(MID_X - 9, RIDGE_Y, MID_Z - 9, MID_X + 9, RIDGE_Y + 16, MID_Z + 9, PAL.alabasterBright);
  g.clearBox(MID_X - 5, RIDGE_Y + 3, MID_Z - 10, MID_X + 5, RIDGE_Y + 13, MID_Z + 10);
  g.clearBox(MID_X - 10, RIDGE_Y + 3, MID_Z - 5, MID_X + 10, RIDGE_Y + 13, MID_Z + 5);
  g.box(MID_X - 3, RIDGE_Y + 5, MID_Z - 3, MID_X + 3, RIDGE_Y + 11, MID_Z + 3, PAL.meteorCyan, MAT_LAMP);
  for (let s = 0; s <= 10; s += 1) {
    const r = Math.max(1, 10 - s);
    g.box(MID_X - r, RIDGE_Y + 16 + s, MID_Z - r, MID_X + r, RIDGE_Y + 16 + s, MID_Z + r, s > 7 ? PAL.brassBright : PAL.indigoSlate);
  }

  // South & North Roof Clerestory Dormers
  for (const [dz, sign] of [[D - 12, 1], [C + 12, -1]]) {
    for (const dx of [A + 34, B - 34]) {
      g.box(dx - 6, PLATE_Y + 4, dz - 5, dx + 6, PLATE_Y + 18, dz + 5, alabasterCourse);
      g.clearBox(dx - 3, PLATE_Y + 6, dz - 6, dx + 3, PLATE_Y + 15, dz + 6);
      g.box(dx - 7, PLATE_Y + 19, dz - 6, dx + 7, PLATE_Y + 21, dz + 6, PAL.indigoSlate);
      glassRaw.push({
        gx: dx + 0.5,
        gy: PLATE_Y + 10.5,
        gz: dz + sign * 5.2,
        rot: [0, 0, 0],
        size: [+(6 * VS).toFixed(4), +(9 * VS).toFixed(4)],
        tint: PAL.starAmber,
      });
    }
  }

  // 2. Interior 2F Archive Gallery Floor & Brass Atrium Balustrade (FLOOR2_Y)
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, D - 5, PAL.walnutWarm);
  g.clearBox(MID_X - 20, FLOOR2_Y - 3, MID_Z - 16, MID_X + 20, FLOOR2_Y + 2, MID_Z + 16);
  g.box(MID_X - 21, FLOOR2_Y + 1, MID_Z - 17, MID_X + 21, FLOOR2_Y + 6, MID_Z + 17, PAL.brassAged, MAT_METAL);
  g.clearBox(MID_X - 20, FLOOR2_Y + 1, MID_Z - 16, MID_X + 20, FLOOR2_Y + 7, MID_Z + 16);

  // 3. Solid 6-Connected Alabaster & Walnut Staircase (1F FLOOR1_Y -> 2F FLOOR2_Y)
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 56 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    g.box(sx0, FLOOR1_Y + 1, C + 6, sx1, sy, C + 17, PAL.alabasterMid);
    g.box(sx0, sy, C + 6, sx1, sy, C + 17, PAL.walnutWarm);
    g.clearBox(sx0, sy + 1, C + 5, sx1, FLOOR2_Y + 16, C + 18);
  }

  // 4. 1F Walnut Slanted Scribing Desks & Tall Scroll Racks
  for (const dx of [MID_X + 18, MID_X + 42]) {
    for (const dz of [MID_Z - 10, MID_Z + 14]) {
      g.box(dx - 7, FLOOR1_Y + 1, dz - 4, dx - 5, FLOOR1_Y + 12, dz + 4, PAL.walnutDark);
      g.box(dx + 5, FLOOR1_Y + 1, dz - 4, dx + 7, FLOOR1_Y + 12, dz + 4, PAL.walnutDark);
      g.box(dx - 8, FLOOR1_Y + 13, dz - 5, dx + 8, FLOOR1_Y + 14, dz + 5, PAL.walnutWarm);
      g.box(dx - 6, FLOOR1_Y + 15, dz - 3, dx + 6, FLOOR1_Y + 15, dz + 2, PAL.parchmentGold);
    }
  }
  // Tall walnut scroll-archive shelves along East inner wall (1F & 2F)
  for (const shelfY of [FLOOR1_Y + 1, FLOOR2_Y + 1]) {
    g.box(B - 12, shelfY, C + 12, B - 6, shelfY + 34, D - 12, PAL.walnutDark);
    for (let sy = shelfY + 6; sy <= shelfY + 30; sy += 8) {
      g.box(B - 13, sy, C + 14, B - 11, sy + 2, D - 14, PAL.parchmentGold);
    }
  }

  // 5. Northwest Ink-Drying & Warming Hearth + TRUE Unobstructed Vertical Chimney Flue (4x4 clear shaft)
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 6, alabasterCourse);
  // Open 1F firebox mouth facing South (+Z) with glowing embers
  g.clearBox(HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 14, HEARTH_CZ + 7);
  g.box(HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.hearthEmber, MAT_LAMP);
  // Alabaster & brass chimney crown cap at FLUE_TOP_Y
  g.box(HEARTH_CX - 7, FLUE_TOP_Y - 2, HEARTH_CZ - 7, HEARTH_CX + 7, FLUE_TOP_Y, HEARTH_CZ + 7, PAL.slateQuoin);
  g.box(HEARTH_CX - 6, FLUE_TOP_Y + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y + 2, HEARTH_CZ + 6, PAL.brassAged, MAT_METAL);
  // Carve continuous unobstructed 4x4 vertical hollow flue straight to open sky
  g.clearBox(HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);
}

/* ============================================================================
 * Occupancy Measurement & Final Module Build
 * ========================================================================== */

function measureOccupied(g) {
  const W = g.W ?? g.sx ?? g.width ?? DIM_X;
  const H = g.H ?? g.sy ?? g.height ?? DIM_Y;
  const D = g.D ?? g.sz ?? g.depth ?? DIM_Z;
  let minX = W;
  let maxX = -1;
  let minZ = D;
  let maxZ = -1;
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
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

  buildPlinthCourtyardSundialAndBasin(g);
  buildMainHallAndCloisterWings(g, glassRaw, clothRaw);
  buildRoofCupolaInteriorAndFlue(g, glassRaw);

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
        tint: p.tint ?? PAL.stainedBlue,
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
        amplitude: cp.amplitude ?? 0.045,
        phase: +(idx * 0.66).toFixed(2),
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
      id: 'plaza_sundial_equatorial_ring',
      kind: 'sundial_projection_ring',
      position: Object.freeze([lx(SUNDIAL_CX), ly(FLOOR1_Y + 22), lz(SUNDIAL_CZ)]),
      speedRadPerSec: 0.08,
    }),
    Object.freeze({
      id: 'gatehouse_star_lantern_sway',
      kind: 'hanging_lantern_pendulum',
      position: Object.freeze([lx(MID_X - 21), ly(FLOOR1_Y + 38), lz(COURT_Z1 + 5)]),
      amplitudeRad: 0.07,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(PAL.alabasterBright, 0.96);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2272,"y":0,"z":-0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2272,"y":0,"z":-0.8578},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2272,"y":0,"z":-0.1078},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2272,"y":0,"z":1.2647},"yaw":3.1416},"contactLocal":{"position":{"x":1.2272,"y":0,"z":0.5147},"yaw":3.1416},"exitLocal":{"position":{"x":1.2272,"y":0,"z":1.2647},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8766,"y":0.85,"z":-0.1578},"yaw":3.1416},"contactLocal":{"position":{"x":0.8766,"y":0.85,"z":-0.8578},"yaw":3.1416},"exitLocal":{"position":{"x":0.8766,"y":0.85,"z":-0.1578},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.3688},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.5188},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.3688},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.5688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2272,0,-0.8578],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2272,0,0.5147]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8766,0.85,-0.8578]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.5188]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.4876,12.3625,12.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.1318,0,0],"yaw":0,"sizeM":[0.93,3.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.93,3.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.2,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.1318,"z":0,"hx":2.3095,"hz":4.3463,"floorY":0,"ceiling":3.05},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.3495,"z":0,"hx":2.0918,"hz":4.3463,"floorY":0,"ceiling":3.05},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.1318,"z":0,"hx":2.3095,"hz":4.3463,"floorY":3.2,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.3495,"z":0,"hx":2.0918,"hz":4.3463,"floorY":3.2,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.9771,0,0],[1.3036,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.9771,3.2,0],[1.3036,3.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.1318,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.3495,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.1318,3.2,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.3495,3.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.2,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.4871,"z":0,"hx":1.9542,"hz":4.3463,"floorY":0,"ceiling":3.05},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.9942,"z":0,"hx":2.4472,"hz":4.3463,"floorY":0,"ceiling":3.05},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.4871,"z":0,"hx":1.9542,"hz":4.3463,"floorY":3.2,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.9942,"z":0,"hx":2.4472,"hz":4.3463,"floorY":3.2,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.51,0,0],[0.7706,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.51,3.2,0],[0.7706,3.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.4871,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.9942,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.4871,3.2,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.9942,3.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_as_bld_celestial_sundial_scriptorium_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_as_bld_celestial_sundial_scriptorium_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
