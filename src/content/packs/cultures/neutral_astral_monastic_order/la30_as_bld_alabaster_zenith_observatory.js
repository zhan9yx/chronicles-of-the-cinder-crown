/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/la30_as_bld_alabaster_zenith_observatory.js
 * LA30 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c3_as_bld_alabaster_zenith_observatory` (Alabaster Zenith Observatory / 雪花石膏穹顶天顶观星台)
 *
 * Signature Neutral Astral Monastic Order Alabaster, Deep-Indigo Celestial Dome & Brass Armillary Architecture:
 *  1. Grounded Anti-Frost Slate Foundation Plinth & Dry-Carved Starlight Reflecting Basin (STRICTLY
 *     ZERO BAKED WATER VOXELS): 20-cell (-1.25m) submerged indigo-slate foundation skirt with direct
 *     vertex Y-buffer shifting on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.25m`,
 *     `groundOffsetY = 0`), grand stepped South entry apron, and an interior dry-carved octagonal-
 *     rimmed starlight reflecting basin (exact `floorY`, `rimY`, `waterLevelY`, inlet and outlet
 *     registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Iconic East Octagonal Zenith Tower, Open Viewing Arcade & Slotted Celestial Dome: white
 *     alabaster octagonal drum rising to a cantilevered arched viewing gallery with brass balustrades,
 *     crowned by a deep-indigo brass-ribbed celestial dome with an open zenith viewing slit and a
 *     stepped octagonal brass armillary sphere cradling a meteor-glass zenith beacon (+11.75m).
 *  3. Four-Facade Alabaster Monastic Relief: projecting South pointed-arch star-dial portico (2.25m
 *     clear entry) with twin lantern pylons, North polygonal meridian altar apse with cyan slit
 *     window and bronze armillary emblem, West star-rose transept with octagonal brass rose window,
 *     Southeast horologium cloister wing, stepped corner piers (`steppedPier`), heavy belt courses,
 *     recessed lancet windows (`glassPanes`), and indigo-gold monastic banners (`clothParts`,
 *     strictly `pin: 'top'`).
 *  4. Walkable Two-Story Sanctuary Interior & True Vertical Incense-Brazier Flue: 1F astral hall
 *     with flush brass astrolabe floor medallion, star-chart lectern, and dry reflecting basin;
 *     solid 6-connected alabaster-walnut staircase to 2F zenith gallery featuring a brass refracting
 *     telescope on an equatorial stone pedestal and a northwest incense-brazier hearth with an
 *     unobstructed 4x4 vertical flue rising to the roof lantern (`interiorMeta.facilities.hearths`).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero baked water voxels, empty `kineticParts` (metadata separated
 * into `handle.kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_as_bld_alabaster_zenith_observatory';

const VS = 1 / 16; // 0.0625m architectural voxel grain
const GRADE = 20; // 20 * 0.0625m = 1.25m submerged anti-frost slate foundation skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 216;
const DIM_Z = 192;

// Main sanctuary nave bounds (in grid coordinates)
const A = 36;
const B = 156;
const C = 32;
const D = 148;
const MID_X = 96;
const MID_Z = 90;

const FLOOR1_Y = 24; // +0.25m astral sanctuary main floor
const FLOOR2_Y = 74; // +3.375m zenith observation gallery floor
const PLATE_Y = 118; // +6.125m main nave eaves plate
const RIDGE_Y = 156; // +8.50m folded indigo-slate roof ridge

// East octagonal zenith observatory tower center & heights
const TOWER_CX = 166;
const TOWER_CZ = 72;
const TOWER_R = 24;
const ARCADE_Y = 122; // +6.375m open viewing arcade deck
const DOME_BASE_Y = 148; // +8.00m celestial dome springline
const DOME_TOP_Y = 178; // +9.875m dome crown
const ARMILLARY_CY = 192; // +10.75m armillary sphere center

// Northwest incense-brazier hearth & continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = 48;
const HEARTH_CZ = 46;
const FLUE_TOP_Y = 164; // +9.00m roof lantern chimney crown

// Interior dry-carved starlight reflecting basin (STRICTLY ZERO BAKED WATER VOXELS)
const REFLECT_BASIN = Object.freeze({
  x0: 48,
  x1: 72,
  z0: 78,
  z1: 102,
  floorY: 20, // 0.00m recessed dry stone floor
  rimY: 27, // +0.4375m carved alabaster curb
});

// Neutral Astral Monastic Order palette: pure alabaster, deep indigo slate, aged brass, meteor cyan
const PAL = Object.freeze({
  plinthDeep: 0x263142,
  plinthMid: 0x3b4a5e,
  slateQuoin: 0x4b5c73,
  alabasterBright: 0xe6e3da,
  alabasterMid: 0xd8d4c8,
  alabasterShade: 0xc5c0b2,
  creamFloor: 0xddd8cb,
  indigoSlate: 0x1d2e47,
  indigoTile: 0x253d5e,
  indigoDome: 0x182b4a,
  walnutDark: 0x4c392a,
  walnutWarm: 0x6e533c,
  brassAged: 0xb89242,
  brassBright: 0xdbb356,
  bronzeDark: 0x735b32,
  bannerIndigo: 0x203b63,
  bannerIvory: 0xd9cfba,
  meteorCyan: 0x45c4f5,
  starAmber: 0xf4c564,
  brazierEmber: 0xff8b3d,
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
  id: 'astral_sanctuary_starlight_reflecting_basin',
  bakedWaterVoxels: false,
  minX: toLocalX(REFLECT_BASIN.x0 + 2),
  maxX: toLocalX(REFLECT_BASIN.x1 - 2),
  minZ: toLocalZ(REFLECT_BASIN.z0 + 2),
  maxZ: toLocalZ(REFLECT_BASIN.z1 - 2),
  floorY: toLocalY(REFLECT_BASIN.floorY),
  rimY: toLocalY(REFLECT_BASIN.rimY),
  waterLevelY: toLocalY(REFLECT_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(REFLECT_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(REFLECT_BASIN.x0 + 2),
    y: toLocalY(REFLECT_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((REFLECT_BASIN.z0 + REFLECT_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(REFLECT_BASIN.x1 - 2),
    y: toLocalY(REFLECT_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((REFLECT_BASIN.z0 + REFLECT_BASIN.z1) / 2)),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'astral_incense_brazier_hearth',
  hearthPos: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 3), toLocalZ(HEARTH_CZ)]),
  flueAxis: 'vertical',
  flueClearWidthM: +(4 * VS).toFixed(4),
  flueStartY: toLocalY(FLOOR1_Y + 8),
  flueExitY: toLocalY(FLUE_TOP_Y),
  unobstructed: true,
});

export const spec = Object.freeze({
  id: entryId,
  name: '雪花石膏穹顶天顶观星台',
  nameEn: 'Alabaster Zenith Observatory',
  culture: 'neutral_astral_monastic_order',
  category: 'building',
  archetype: 'observatory_monastery',
  massingTopology: 'turret_gable',
  stories: 2,
  ownerNum: 3071,
  doorClearWidthM: 2.25,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plate: PLATE_Y,
  crown: ARMILLARY_CY + 17,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  groundOffsetY: 0,
  footprint: Object.freeze({
    widthM: 11.75,
    depthM: 10.25,
    heightM: 11.75,
  }),
  waterBasin: waterBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  palette: PAL,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  style: 'astral_monastic_alabaster_observatory',
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  stories: 2,
  entry: Object.freeze({
    side: 'front',
    centerX: toLocalX(MID_X),
    thresholdZ: toLocalZ(D),
    clearWidthM: +(36 * VS).toFixed(4),
    clearHeightM: +(46 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Astral Sanctuary & Reflecting Hall',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Zenith Observation Gallery & Telescope Deck',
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
    observatoryInstruments: Object.freeze([
      Object.freeze({
        id: 'brass_equatorial_refracting_telescope',
        level: 2,
        position: Object.freeze([toLocalX(132), toLocalY(FLOOR2_Y + 6), toLocalZ(88)]),
      }),
      Object.freeze({
        id: 'star_chart_lectern_podium',
        level: 1,
        position: Object.freeze([toLocalX(MID_X + 10), toLocalY(FLOOR1_Y + 2), toLocalZ(MID_Z)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters (Low-Noise Greedy-Mesh Friendly)
 * ========================================================================== */

const P_ALABASTER = paint('ashlar', PAL.alabasterBright); // zenith_alabaster_masonry
const P_PLINTH = paint('ashlar', PAL.plinthMid); // blue_slate_plinth
const P_SLATE_ROOF = paint('tile', PAL.indigoTile); // indigo_astral_slate_roof

function alabasterCourse(x, y, z = 0) {
  return P_ALABASTER(x, y, z);
}

function plinthCourse(x, y, z = 0) {
  return P_PLINTH(x, y, z);
}

function slateRoofCourse(x, y, z = 0) {
  return P_SLATE_ROOF(x, y, z);
}

function fillOctagonY(g, cx, cz, r, y0, y1, colorFn, mat) {
  const cut = Math.floor(r * 1.42);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          const c = typeof colorFn === 'function' ? colorFn(cx + dx, y, cz + dz) : colorFn;
          g.set(cx + dx, y, cz + dz, c, mat);
        }
      }
    }
  }
}

function clearOctagonY(g, cx, cz, r, y0, y1) {
  const cut = Math.floor(r * 1.42);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }
}

/* ============================================================================
 * Stage 1: Foundation Plinth, Entry Stairs, Astrolabe Floor & Dry Reflecting Pool
 * ========================================================================== */

function buildPlinthFloorAndBasin(g) {
  // Deep anti-frost slate foundation skirt (y = 0..23) scoped to building footprints
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 4, plinthCourse);
  // North apse foundation
  g.box(MID_X - 24, 0, 12, MID_X + 24, FLOOR1_Y - 1, C - 1, plinthCourse);
  // West rose transept foundation
  g.box(16, 0, 62, A - 1, FLOOR1_Y - 1, 118, plinthCourse);
  // East octagonal tower foundation
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 3, 0, FLOOR1_Y - 1, plinthCourse);
  // Southeast horologium cloister foundation
  g.box(B + 1, 0, 100, 184, FLOOR1_Y - 1, 140, plinthCourse);
  // South grand entry stair apron foundation
  g.box(MID_X - 24, 0, D + 1, MID_X + 24, FLOOR1_Y - 4, 174, plinthCourse);

  // Molded slate water-table plinth band at grade
  g.box(A - 5, GRADE - 2, C - 5, B + 5, GRADE + 3, D + 5, PAL.slateQuoin);
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 4, GRADE - 2, GRADE + 3, PAL.slateQuoin);

  // South monumental stone entry steps (4 crisp treads leading up to FLOOR1_Y)
  for (let step = 0; step < 4; step += 1) {
    const sy = FLOOR1_Y - 4 + step;
    const sz1 = 173 - step * 4;
    g.box(MID_X - 21, sy, D + 1, MID_X + 21, sy, sz1, step === 3 ? PAL.creamFloor : PAL.alabasterShade);
  }
  // Cheek walls & brass finial bollards flanking the entry stairs
  for (const cx of [MID_X - 23, MID_X + 20]) {
    g.box(cx, GRADE, D + 1, cx + 3, FLOOR1_Y + 8, 172, PAL.alabasterShade);
    g.box(cx - 1, FLOOR1_Y + 9, 168, cx + 4, FLOOR1_Y + 10, 173, PAL.slateQuoin);
    g.box(cx, FLOOR1_Y + 11, 169, cx + 3, FLOOR1_Y + 14, 172, PAL.brassAged, MAT_METAL);
    g.box(cx + 1, FLOOR1_Y + 15, 170, cx + 2, FLOOR1_Y + 17, 171, PAL.starAmber, MAT_LAMP);
  }

  // Interior 1F sanctuary floor (y = FLOOR1_Y - 2..FLOOR1_Y)
  g.box(A + 2, FLOOR1_Y - 2, C + 2, B - 2, FLOOR1_Y, D - 2, PAL.creamFloor);
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R - 2, FLOOR1_Y - 2, FLOOR1_Y, PAL.creamFloor);
  g.box(B - 2, FLOOR1_Y - 2, 104, 180, FLOOR1_Y, 136, PAL.creamFloor);
  g.box(22, FLOOR1_Y - 2, 68, A + 3, FLOOR1_Y, 112, PAL.creamFloor);
  g.box(MID_X - 18, FLOOR1_Y - 2, 18, MID_X + 18, FLOOR1_Y, C + 3, PAL.creamFloor);

  // Flush brass & deep-indigo astrolabe floor medallion in the central sanctuary (y = FLOOR1_Y)
  const astroCx = MID_X + 12;
  const astroCz = MID_Z;
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const dist = Math.round(Math.hypot(dx, dz));
      if (dist === 19 || dist === 12 || dist === 6) {
        g.set(astroCx + dx, FLOOR1_Y, astroCz + dz, PAL.brassAged, MAT_METAL);
      } else if (dist < 19 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
        g.set(astroCx + dx, FLOOR1_Y, astroCz + dz, dist < 6 ? PAL.brassBright : PAL.indigoTile);
      }
    }
  }

  // Dry-Carved Starlight Reflecting Basin (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(REFLECT_BASIN.x0, REFLECT_BASIN.floorY - 2, REFLECT_BASIN.z0, REFLECT_BASIN.x1, REFLECT_BASIN.rimY, REFLECT_BASIN.z1, PAL.alabasterShade);
  g.clearBox(REFLECT_BASIN.x0 + 2, REFLECT_BASIN.floorY + 1, REFLECT_BASIN.z0 + 2, REFLECT_BASIN.x1 - 2, REFLECT_BASIN.rimY + 4, REFLECT_BASIN.z1 - 2);
  g.box(REFLECT_BASIN.x0 + 2, REFLECT_BASIN.floorY, REFLECT_BASIN.z0 + 2, REFLECT_BASIN.x1 - 2, REFLECT_BASIN.floorY, REFLECT_BASIN.z1 - 2, PAL.plinthDeep);
  // Brass star-inlet spout on West curb & drain grate on East floor
  const midBasinZ = Math.floor((REFLECT_BASIN.z0 + REFLECT_BASIN.z1) / 2);
  g.box(REFLECT_BASIN.x0 - 1, REFLECT_BASIN.rimY + 1, midBasinZ - 1, REFLECT_BASIN.x0 + 3, REFLECT_BASIN.rimY + 2, midBasinZ + 1, PAL.brassAged, MAT_METAL);
  g.box(REFLECT_BASIN.x1 - 3, REFLECT_BASIN.floorY, midBasinZ - 1, REFLECT_BASIN.x1 - 2, REFLECT_BASIN.floorY, midBasinZ + 1, PAL.bronzeDark, MAT_METAL);
}

/* ============================================================================
 * Stage 2: Main Alabaster Nave, Four-Facade Projections, Windows & Banners
 * ========================================================================== */

function carveLancetWindowZ(g, cx, y0, y1, zWall, zOutSign, glassRaw, tintHex) {
  const hw = 4;
  // Deep recessed aperture
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1 - 3, zWall + 3);
  // Pointed lancet arch head
  for (let dy = 0; dy <= 5; dy += 1) {
    const span = Math.max(1, hw - Math.floor((dy * hw) / 5));
    g.clearBox(cx - span, y1 - 3 + dy, zWall - 3, cx + span, y1 - 3 + dy, zWall + 3);
  }
  // Projecting slate sill, jamb pilasters & hood drip-mold
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.slateQuoin);
  g.box(cx - hw - 2, y0, Math.min(zWall, zOut), cx - hw - 1, y1 + 1, Math.max(zWall, zOut), PAL.alabasterShade);
  g.box(cx + hw + 1, y0, Math.min(zWall, zOut), cx + hw + 2, y1 + 1, Math.max(zWall, zOut), PAL.alabasterShade);
  g.box(cx - hw - 2, y1 + 2, Math.min(zWall, zOut), cx + hw + 2, y1 + 3, Math.max(zWall, zOut), PAL.slateQuoin);
  // Central brass mullion & transom bar
  g.box(cx, y0, zWall, cx, y1 + 1, zWall, PAL.brassAged, MAT_METAL);
  const midY = Math.floor((y0 + y1) / 2);
  g.box(cx - hw, midY, zWall, cx + hw, midY, zWall, PAL.brassAged, MAT_METAL);

  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 2) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveLancetWindowX(g, cz, y0, y1, xWall, xOutSign, glassRaw, tintHex) {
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
    gx: xWall + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 2) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function buildMainNaveAndProjections(g, glassRaw, clothRaw) {
  // 1. Main 2-story hollow alabaster sanctuary nave (5-voxel thick ashlar walls)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE_Y, D, alabasterCourse);
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE_Y + 2, D - 5);

  // Projecting horizontal story belt courses & dentil eaves cornice around nave
  for (const bandY of [FLOOR2_Y - 2, PLATE_Y - 3]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 1, PAL.slateQuoin);
    g.box(A - 2, bandY, D - 1, B + 2, bandY + 2, D + 2, PAL.slateQuoin);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 2, D + 2, PAL.slateQuoin);
    g.box(B - 1, bandY, C - 2, B + 2, bandY + 2, D + 2, PAL.slateQuoin);
  }
  // Eaves dentil corbels on North & South facades
  for (let dx = A; dx <= B; dx += 6) {
    g.box(dx, PLATE_Y - 5, D + 1, dx + 2, PLATE_Y - 3, D + 3, PAL.alabasterShade);
    g.box(dx, PLATE_Y - 5, C - 3, dx + 2, PLATE_Y - 3, C - 1, PAL.alabasterShade);
  }

  // Stepped architectural corner & mid-bay piers via ArchitecturalRelief wallFrame + steppedPier
  const frontWall = wallFrame(g, 'front', D);
  const rearWall = wallFrame(g, 'rear', C);
  const leftWall = wallFrame(g, 'left', A);
  for (const px of [A + 2, A + 30, B - 30, B - 2]) {
    steppedPier(frontWall, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 2, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
    steppedPier(rearWall, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 2, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
  }
  for (const pz of [C + 3, D - 3]) {
    steppedPier(leftWall, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 2, half: 2, stone: PAL.alabasterShade, trim: PAL.slateQuoin });
  }

  // 2. SOUTH FRONT (+Z): Grand Pointed-Arch Star-Dial Portico (z = D..166, x = MID_X-22..MID_X+22)
  // Clear 36-cell (2.25m) wide x 46-cell (2.875m) tall portal opening
  g.clearBox(MID_X - 18, FLOOR1_Y + 1, D - 5, MID_X + 18, FLOOR1_Y + 42, D + 5);
  for (let dy = 0; dy <= 8; dy += 1) {
    const span = Math.max(4, 18 - dy * 2);
    g.clearBox(MID_X - span, FLOOR1_Y + 42 + dy, D - 5, MID_X + span, FLOOR1_Y + 42 + dy, D + 5);
  }
  // Portico projecting side pylon piers & stepped archivolts
  for (const px of [MID_X - 23, MID_X + 18]) {
    g.box(px, FLOOR1_Y + 1, D + 1, px + 5, FLOOR2_Y + 14, D + 16, alabasterCourse);
    g.box(px - 1, FLOOR1_Y + 1, D + 14, px + 6, FLOOR2_Y - 4, D + 18, PAL.slateQuoin);
    g.box(px, FLOOR2_Y + 15, D + 1, px + 5, FLOOR2_Y + 18, D + 17, PAL.brassAged, MAT_METAL);
    // Twin portico astral beacon lanterns
    g.box(px + 1, FLOOR2_Y - 12, D + 17, px + 4, FLOOR2_Y - 4, D + 20, PAL.brassAged, MAT_METAL);
    g.box(px + 2, FLOOR2_Y - 10, D + 18, px + 3, FLOOR2_Y - 6, D + 19, PAL.starAmber, MAT_LAMP);
    glassRaw.push({
      gx: px + 2.5,
      gy: FLOOR2_Y - 8,
      gz: D + 20.2,
      rot: [0, 0, 0],
      size: [+(4 * VS).toFixed(4), +(6 * VS).toFixed(4)],
      tint: PAL.starAmber,
    });
  }
  // Portico gabled canopy & brass star-dial tympanum
  for (let step = 0; step <= 14; step += 1) {
    const py = FLOOR2_Y + 14 + step;
    const hw = 24 - Math.floor((step * 24) / 14);
    g.box(MID_X - hw - 1, py, D + 1, MID_X + hw + 1, py + 1, D + 18, step === 14 ? PAL.brassBright : slateRoofCourse);
    if (hw > 3 && step < 12) {
      g.box(MID_X - hw + 2, py, D + 14, MID_X + hw - 2, py, D + 16, PAL.alabasterMid);
    }
  }
  // Brass star-dial wheel centered on portico gable
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const dist = Math.round(Math.hypot(dx, dz));
      if (dist === 5 || dx === 0 || dz === 0) {
        g.set(MID_X + dx, FLOOR2_Y + 21 + dz, D + 17, PAL.brassBright, MAT_METAL);
      }
    }
  }
  g.box(MID_X - 1, FLOOR2_Y + 20, D + 17, MID_X + 1, FLOOR2_Y + 22, D + 18, PAL.meteorCyan, MAT_LAMP);
  // Recessed walnut double doors pushed open inward
  g.box(MID_X - 18, FLOOR1_Y + 1, D - 10, MID_X - 16, FLOOR1_Y + 40, D - 1, PAL.walnutDark);
  g.box(MID_X + 16, FLOOR1_Y + 1, D - 10, MID_X + 18, FLOOR1_Y + 40, D - 1, PAL.walnutDark);

  // South 1F & 2F lancet windows flanking portico + upper central oculus
  for (const wx of [A + 15, B - 15]) {
    carveLancetWindowZ(g, wx, FLOOR1_Y + 10, FLOOR1_Y + 34, D - 1, 1, glassRaw, PAL.meteorCyan);
    carveLancetWindowZ(g, wx, FLOOR2_Y + 8, FLOOR2_Y + 30, D - 1, 1, glassRaw, PAL.starAmber);
  }
  carveLancetWindowZ(g, MID_X, FLOOR2_Y + 26, PLATE_Y - 6, D - 1, 1, glassRaw, PAL.starAmber);

  // 3. NORTH REAR (-Z): Polygonal Meridian Star-Altar Apse (z = 14..C, x = MID_X-22..MID_X+22)
  g.box(MID_X - 22, FLOOR1_Y + 1, 14, MID_X + 22, PLATE_Y - 12, C + 2, alabasterCourse);
  g.clearBox(MID_X - 17, FLOOR1_Y + 1, 19, MID_X + 17, PLATE_Y - 16, C + 6);
  // Chamfered apse buttress piers
  for (const ax of [MID_X - 23, MID_X + 19]) {
    g.box(ax, FLOOR1_Y + 1, 12, ax + 4, PLATE_Y - 12, 18, PAL.slateQuoin);
    g.box(ax + 1, PLATE_Y - 11, 13, ax + 3, PLATE_Y - 7, 16, PAL.brassAged, MAT_METAL);
  }
  // Sloped indigo-slate hipped roof over apse
  for (let z = 12; z <= C; z += 1) {
    const ry = PLATE_Y - 12 + Math.round(((z - 12) / Math.max(1, C - 12)) * 14);
    g.box(MID_X - 24, ry, z, MID_X + 24, ry + 2, z, slateRoofCourse);
  }
  // Tall vertical cyan meridian slit window + bronze armillary halo emblem on North apse
  carveLancetWindowZ(g, MID_X, FLOOR1_Y + 14, PLATE_Y - 22, 15, -1, glassRaw, PAL.meteorCyan);
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.round(Math.hypot(dx, dy));
      if (r === 7 || (r === 4 && (dx === 0 || dy === 0))) {
        g.set(MID_X + dx, PLATE_Y - 20 + dy, 13, PAL.brassBright, MAT_METAL);
      }
    }
  }
  // North flanking 1F & 2F lancet windows
  for (const wx of [A + 15, B - 15]) {
    carveLancetWindowZ(g, wx, FLOOR1_Y + 10, FLOOR1_Y + 34, C + 1, -1, glassRaw, PAL.meteorCyan);
    carveLancetWindowZ(g, wx, FLOOR2_Y + 8, FLOOR2_Y + 30, C + 1, -1, glassRaw, PAL.starAmber);
  }

  // 4. WEST LEFT (-X): Projecting Star-Rose Transept (x = 18..A, z = 64..116)
  g.box(18, FLOOR1_Y + 1, 64, A + 2, PLATE_Y - 4, 116, alabasterCourse);
  g.clearBox(23, FLOOR1_Y + 1, 69, A + 6, PLATE_Y - 8, 111);
  // West transept stepped buttress piers
  for (const bz of [62, 114]) {
    g.box(15, FLOOR1_Y + 1, bz, 20, PLATE_Y - 4, bz + 4, PAL.slateQuoin);
    g.box(13, FLOOR1_Y + 1, bz, 16, FLOOR2_Y - 4, bz + 4, PAL.alabasterShade);
  }
  // West transept gable roof
  for (let step = 0; step <= 20; step += 1) {
    const ry = PLATE_Y - 4 + step;
    const z0 = 62 + step;
    const z1 = 118 - step;
    if (z0 <= z1) {
      g.box(16, ry, z0, A + 2, ry + 1, z1, slateRoofCourse);
      if (step < 18 && z0 + 3 <= z1 - 3) {
        g.box(19, ry, z0 + 3, 21, ry, z1 - 3, alabasterCourse);
      }
    }
  }
  // West octagonal brass-framed Star-Rose Window
  const roseCy = FLOOR2_Y + 16;
  const roseCz = MID_Z;
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dy = -11; dy <= 11; dy += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 10.5 && Math.abs(dy) + Math.abs(dz) <= 14.5) {
        g.clearBox(16, roseCy + dy, roseCz + dz, 24, roseCy + dy, roseCz + dz);
        if (dist >= 9.2) {
          g.box(17, roseCy + dy, roseCz + dz, 21, roseCy + dy, roseCz + dz, PAL.brassAged, MAT_METAL);
        } else if (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1) {
          g.set(19, roseCy + dy, roseCz + dz, PAL.brassBright, MAT_METAL);
        }
      }
    }
  }
  glassRaw.push({
    gx: 19.5,
    gy: roseCy,
    gz: roseCz,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(18 * VS).toFixed(4), +(18 * VS).toFixed(4)],
    tint: PAL.meteorCyan,
  });
  // West lower lancet windows flanking transept
  carveLancetWindowX(g, 90, FLOOR1_Y + 10, FLOOR1_Y + 34, 19, -1, glassRaw, PAL.starAmber);
  for (const wz of [48, 132]) {
    carveLancetWindowX(g, wz, FLOOR1_Y + 10, FLOOR1_Y + 34, A + 1, -1, glassRaw, PAL.meteorCyan);
    carveLancetWindowX(g, wz, FLOOR2_Y + 8, FLOOR2_Y + 30, A + 1, -1, glassRaw, PAL.starAmber);
  }

  // 5. SOUTHEAST HOROLOGIUM CLOISTER WING (+X, x = B..182, z = 102..138)
  g.box(B - 1, FLOOR1_Y + 1, 102, 182, FLOOR2_Y + 10, 138, alabasterCourse);
  g.clearBox(B - 4, FLOOR1_Y + 1, 107, 177, FLOOR2_Y + 6, 133);
  // Sloped slate lean-to roof over cloister wing
  for (let x = B - 1; x <= 184; x += 1) {
    const ry = FLOOR2_Y + 22 - Math.round(((x - B) / 28) * 14);
    g.box(x, ry, 100, x, ry + 2, 140, slateRoofCourse);
  }
  // East cloister lancet arcade windows
  for (const wz of [113, 127]) {
    carveLancetWindowX(g, wz, FLOOR1_Y + 10, FLOOR1_Y + 34, 181, 1, glassRaw, PAL.starAmber);
  }
  carveLancetWindowZ(g, 169, FLOOR1_Y + 10, FLOOR1_Y + 34, 137, 1, glassRaw, PAL.meteorCyan);

  // 8 Astral Monastic Hanging Banners (STRICTLY `pin: 'top'`)
  const bannerSpecs = [
    { gx: MID_X - 26, gy: FLOOR2_Y + 22, gz: D + 4, rot: [0, 0, 0], tint: PAL.bannerIndigo },
    { gx: MID_X + 26, gy: FLOOR2_Y + 22, gz: D + 4, rot: [0, 0, 0], tint: PAL.bannerIndigo },
    { gx: A + 26, gy: FLOOR2_Y + 20, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.bannerIvory },
    { gx: B - 26, gy: FLOOR2_Y + 20, gz: C - 4, rot: [0, Math.PI, 0], tint: PAL.bannerIvory },
    { gx: 16, gy: FLOOR2_Y + 18, gz: 72, rot: [0, -Math.PI * 0.5, 0], tint: PAL.bannerIndigo },
    { gx: 16, gy: FLOOR2_Y + 18, gz: 108, rot: [0, -Math.PI * 0.5, 0], tint: PAL.bannerIndigo },
    { gx: 185, gy: FLOOR2_Y + 2, gz: 120, rot: [0, Math.PI * 0.5, 0], tint: PAL.bannerIvory },
    { gx: TOWER_CX + TOWER_R + 3, gy: ARCADE_Y - 6, gz: TOWER_CZ, rot: [0, Math.PI * 0.5, 0], tint: PAL.bannerIndigo },
  ];
  for (const b of bannerSpecs) {
    clothRaw.push({
      gx: b.gx,
      gy: b.gy,
      gz: b.gz,
      rot: b.rot,
      size: [0.68, 1.85],
      tint: b.tint,
      pin: 'top',
      amplitude: 0.045,
    });
  }
}

/* ============================================================================
 * Stage 3: East Octagonal Zenith Tower, Open Arcade, Celestial Dome & Armillary
 * ========================================================================== */

function buildZenithTowerDomeAndArmillary(g, glassRaw) {
  // 1. Hollow Alabaster Octagonal Tower Drum (y = FLOOR1_Y + 1..ARCADE_Y)
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R, FLOOR1_Y + 1, ARCADE_Y, alabasterCourse);
  clearOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R - 5, FLOOR1_Y + 1, ARCADE_Y + 2);

  // Horizontal slate & brass tower string courses
  for (const ty of [FLOOR2_Y - 2, ARCADE_Y - 4, ARCADE_Y]) {
    fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 2, ty, ty + 2, ty === ARCADE_Y ? PAL.brassAged : PAL.slateQuoin, ty === ARCADE_Y ? MAT_METAL : undefined);
    clearOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R - 4, ty, ty + 2);
  }
  // Open archway connecting tower interior to main nave on both 1F and 2F
  g.clearBox(B - 8, FLOOR1_Y + 1, TOWER_CZ - 10, TOWER_CX - 6, FLOOR1_Y + 38, TOWER_CZ + 10);
  g.clearBox(B - 8, FLOOR2_Y + 1, TOWER_CZ - 10, TOWER_CX - 6, FLOOR2_Y + 36, TOWER_CZ + 10);

  // Tower 1F & 2F East/North observation lancet windows
  carveLancetWindowX(g, TOWER_CZ, FLOOR1_Y + 12, FLOOR1_Y + 34, TOWER_CX + TOWER_R - 2, 1, glassRaw, PAL.meteorCyan);
  carveLancetWindowX(g, TOWER_CZ, FLOOR2_Y + 10, FLOOR2_Y + 32, TOWER_CX + TOWER_R - 2, 1, glassRaw, PAL.starAmber);
  carveLancetWindowZ(g, TOWER_CX, FLOOR2_Y + 10, FLOOR2_Y + 32, TOWER_CZ - TOWER_R + 2, -1, glassRaw, PAL.meteorCyan);

  // 2. Cantilevered Open Viewing Arcade / Colonnade (y = ARCADE_Y..DOME_BASE_Y)
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 3, ARCADE_Y, ARCADE_Y + 2, PAL.alabasterShade);
  // Brass viewing gallery balustrade ring
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 3, ARCADE_Y + 3, ARCADE_Y + 7, PAL.brassAged, MAT_METAL);
  clearOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 1, ARCADE_Y + 3, ARCADE_Y + 7);
  // 8 slender alabaster colonnade piers around the octagon perimeter
  const colR = TOWER_R - 2;
  for (let idx = 0; idx < 8; idx += 1) {
    const ang = (idx * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(TOWER_CX + Math.cos(ang) * colR);
    const pz = Math.round(TOWER_CZ + Math.sin(ang) * colR);
    g.box(px - 2, ARCADE_Y + 2, pz - 2, px + 2, DOME_BASE_Y, pz + 2, PAL.alabasterBright);
    g.box(px - 2, DOME_BASE_Y - 3, pz - 2, px + 2, DOME_BASE_Y - 1, pz + 2, PAL.brassAged, MAT_METAL);
  }
  // Upper arcade ring cornice supporting the celestial dome
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R + 2, DOME_BASE_Y - 2, DOME_BASE_Y + 1, PAL.slateQuoin);
  clearOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R - 5, DOME_BASE_Y - 2, DOME_BASE_Y + 1);

  // 3. Deep-Indigo Brass-Ribbed Celestial Slotted Dome (y = DOME_BASE_Y..DOME_TOP_Y)
  const domeH = DOME_TOP_Y - DOME_BASE_Y;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const rOuter = Math.max(4, Math.round(TOWER_R * Math.cos(t * Math.PI * 0.48)));
    const rInner = Math.max(0, rOuter - 3);
    const y = DOME_BASE_Y + dy;
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= rOuter + 0.3 && dist >= rInner - 0.3) {
          // Open zenith viewing slit facing South (+Z) for telescope observation
          if (dz > 2 && Math.abs(dx) <= 3 && dy >= 4 && dy <= domeH - 3) {
            continue;
          }
          // Brass meridian ribs along cardinal & diagonal axes
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          const isEquator = dy === 2 || dy === Math.floor(domeH * 0.5);
          if (isRib || isEquator) {
            g.set(TOWER_CX + dx, y, TOWER_CZ + dz, PAL.brassAged, MAT_METAL);
          } else {
            g.set(TOWER_CX + dx, y, TOWER_CZ + dz, (Math.floor(dy / 4) & 1) === 0 ? PAL.indigoDome : PAL.indigoTile);
          }
        }
      }
    }
  }
  // Glowing meteor-cyan observation slit glass pane inside dome opening
  glassRaw.push({
    gx: TOWER_CX + 0.5,
    gy: DOME_BASE_Y + domeH * 0.52,
    gz: TOWER_CZ + TOWER_R * 0.72,
    rot: [-0.42, 0, 0],
    size: [+(7 * VS).toFixed(4), +(18 * VS).toFixed(4)],
    tint: PAL.meteorCyan,
  });

  // 4. Giant Stepped Octagonal Brass Armillary Sphere & Zenith Meteor-Glass Beacon (y = DOME_TOP_Y..208)
  g.box(TOWER_CX - 3, DOME_TOP_Y - 1, TOWER_CZ - 3, TOWER_CX + 3, DOME_TOP_Y + 3, TOWER_CZ + 3, PAL.brassAged, MAT_METAL);
  const armR = 11;
  for (let a = -armR; a <= armR; a += 1) {
    for (let b = -armR; b <= armR; b += 1) {
      const dist = Math.round(Math.hypot(a, b));
      if (dist === armR || dist === armR - 1) {
        g.set(TOWER_CX + a, ARMILLARY_CY + b, TOWER_CZ, PAL.brassBright, MAT_METAL);
        g.set(TOWER_CX, ARMILLARY_CY + b, TOWER_CZ + a, PAL.brassAged, MAT_METAL);
        const tiltY = Math.round(b * 0.45);
        g.set(TOWER_CX + a, ARMILLARY_CY + tiltY, TOWER_CZ + b, PAL.brassBright, MAT_METAL);
      }
    }
  }
  // Central glowing meteor-glass celestial core & top spire finial
  g.box(TOWER_CX - 2, ARMILLARY_CY - 2, TOWER_CZ - 2, TOWER_CX + 2, ARMILLARY_CY + 2, TOWER_CZ + 2, PAL.meteorCyan, MAT_LAMP);
  g.box(TOWER_CX - 1, ARMILLARY_CY + armR + 1, TOWER_CZ - 1, TOWER_CX + 1, ARMILLARY_CY + armR + 6, TOWER_CZ + 1, PAL.brassBright, MAT_METAL);
}

/* ============================================================================
 * Stage 4: Folded Indigo-Slate Nave Roof, 2F Gallery, Staircase, Telescope & Flue
 * ========================================================================== */

function buildRoofInteriorTelescopeAndFlue(g, glassRaw) {
  // 1. Folded Steep Indigo-Slate Main Nave Roof (y = PLATE_Y..RIDGE_Y)
  const halfDepth = Math.floor((D - C) / 2);
  for (let dy = 0; dy <= RIDGE_Y - PLATE_Y; dy += 1) {
    const y = PLATE_Y + dy;
    const inset = Math.round((dy / (RIDGE_Y - PLATE_Y)) * halfDepth);
    const z0 = C - 3 + inset;
    const z1 = D + 3 - inset;
    if (z0 <= z1) {
      g.box(A - 3, y, z0, B + 2, y, z0 + 3, slateRoofCourse);
      g.box(A - 3, y, z1 - 3, B + 2, y, z1, slateRoofCourse);
      if (z0 + 4 <= z1 - 4) {
        g.box(A, y, z0 + 4, A + 4, y, z1 - 4, alabasterCourse);
        g.box(B - 4, y, z0 + 4, B, y, z1 - 4, alabasterCourse);
      }
    }
  }
  // Brass ridge cresting along roof peak
  g.box(A - 3, RIDGE_Y + 1, MID_Z - 1, B + 2, RIDGE_Y + 3, MID_Z + 1, PAL.brassAged, MAT_METAL);
  for (let rx = A + 6; rx <= B - 6; rx += 14) {
    g.box(rx, RIDGE_Y + 4, MID_Z, rx + 1, RIDGE_Y + 7, MID_Z, PAL.brassBright, MAT_METAL);
  }

  // Twin South & North Roof Dormer Star-Louvers
  for (const [dz, sign] of [[D - 14, 1], [C + 14, -1]]) {
    for (const dx of [A + 28, B - 28]) {
      g.box(dx - 6, PLATE_Y + 4, dz - 5, dx + 6, PLATE_Y + 20, dz + 5, alabasterCourse);
      g.clearBox(dx - 3, PLATE_Y + 6, dz - 6, dx + 3, PLATE_Y + 16, dz + 6);
      g.box(dx - 7, PLATE_Y + 21, dz - 6, dx + 7, PLATE_Y + 23, dz + 6, PAL.indigoSlate);
      glassRaw.push({
        gx: dx + 0.5,
        gy: PLATE_Y + 11,
        gz: dz + sign * 5.2,
        rot: [0, 0, 0],
        size: [+(7 * VS).toFixed(4), +(10 * VS).toFixed(4)],
        tint: PAL.starAmber,
      });
    }
  }

  // 2. Interior 2F Timber-and-Alabaster Observation Gallery (FLOOR2_Y)
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, D - 5, PAL.walnutWarm);
  // Central double-height atrium light-well overlooking the 1F astrolabe medallion
  g.clearBox(MID_X - 18, FLOOR2_Y - 3, MID_Z - 18, MID_X + 18, FLOOR2_Y + 2, MID_Z + 18);
  // Brass balustrade around the 2F atrium opening
  g.box(MID_X - 19, FLOOR2_Y + 1, MID_Z - 19, MID_X + 19, FLOOR2_Y + 6, MID_Z + 19, PAL.brassAged, MAT_METAL);
  g.clearBox(MID_X - 18, FLOOR2_Y + 1, MID_Z - 18, MID_X + 18, FLOOR2_Y + 7, MID_Z + 18);
  // 2F floor inside the East Octagonal Tower
  fillOctagonY(g, TOWER_CX, TOWER_CZ, TOWER_R - 4, FLOOR2_Y - 2, FLOOR2_Y, PAL.walnutWarm);

  // 3. Solid 6-Connected Alabaster & Walnut Staircase (1F FLOOR1_Y -> 2F FLOOR2_Y) along North wall
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 46 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    g.box(sx0, FLOOR1_Y + 1, C + 7, sx1, sy, C + 18, PAL.alabasterMid);
    g.box(sx0, sy, C + 7, sx1, sy, C + 18, PAL.walnutWarm);
    // Clear stairwell headroom through 2F floor
    g.clearBox(sx0, sy + 1, C + 6, sx1, FLOOR2_Y + 16, C + 19);
  }

  // 4. 1F Star-Chart Lectern / Podium (center-east of sanctuary)
  const lecX = MID_X + 10;
  const lecZ = MID_Z;
  g.box(lecX - 5, FLOOR1_Y + 1, lecZ - 4, lecX + 5, FLOOR1_Y + 2, lecZ + 4, PAL.slateQuoin);
  g.box(lecX - 3, FLOOR1_Y + 3, lecZ - 2, lecX + 3, FLOOR1_Y + 10, lecZ + 2, PAL.alabasterShade);
  g.box(lecX - 5, FLOOR1_Y + 11, lecZ - 3, lecX + 5, FLOOR1_Y + 12, lecZ + 3, PAL.brassAged, MAT_METAL);
  g.box(lecX - 3, FLOOR1_Y + 13, lecZ - 2, lecX + 3, FLOOR1_Y + 13, lecZ + 2, PAL.meteorCyan, MAT_LAMP);

  // 5. 2F Brass Refracting Telescope on Equatorial Alabaster Pedestal
  const telX = 132;
  const telZ = 88;
  g.box(telX - 5, FLOOR2_Y + 1, telZ - 5, telX + 5, FLOOR2_Y + 3, telZ + 5, PAL.slateQuoin);
  g.box(telX - 3, FLOOR2_Y + 4, telZ - 3, telX + 3, FLOOR2_Y + 14, telZ + 3, PAL.alabasterBright);
  g.box(telX - 2, FLOOR2_Y + 15, telZ - 2, telX + 2, FLOOR2_Y + 18, telZ + 2, PAL.brassAged, MAT_METAL);
  // Angled brass refracting optical tube aimed upward toward the zenith
  for (let t = -8; t <= 12; t += 1) {
    const tx = telX + Math.round(t * 0.8);
    const ty = FLOOR2_Y + 18 + Math.round(t * 0.65);
    g.box(tx - 1, ty - 1, telZ - 1, tx + 1, ty + 1, telZ + 1, t % 4 === 0 ? PAL.brassBright : PAL.brassAged, MAT_METAL);
  }
  g.box(telX + 9, FLOOR2_Y + 25, telZ - 1, telX + 11, FLOOR2_Y + 27, telZ + 1, PAL.meteorCyan, MAT_LAMP);

  // 6. Northwest Incense-Brazier Hearth & TRUE Unobstructed Vertical Chimney Flue (4x4 clear shaft)
  g.box(HEARTH_CX - 5, FLOOR1_Y + 1, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP_Y, HEARTH_CZ + 5, alabasterCourse);
  // Hearth firebox opening facing South-East (+Z) on 1F
  g.clearBox(HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 12, HEARTH_CZ + 6);
  g.box(HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.bronzeDark, MAT_METAL);
  g.box(HEARTH_CX - 1, FLOOR1_Y + 5, HEARTH_CZ - 1, HEARTH_CX + 1, FLOOR1_Y + 5, HEARTH_CZ + 1, PAL.brazierEmber, MAT_LAMP);
  // Brass chimney crown cap with open flue vents above roof
  g.box(HEARTH_CX - 6, FLUE_TOP_Y - 2, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 6, PAL.slateQuoin);
  g.box(HEARTH_CX - 5, FLUE_TOP_Y + 1, HEARTH_CZ - 5, HEARTH_CX + 5, FLUE_TOP_Y + 2, HEARTH_CZ + 5, PAL.brassAged, MAT_METAL);
  // Carve continuous unobstructed 4x4 vertical hollow flue straight to open sky
  g.clearBox(HEARTH_CX - 2, FLOOR1_Y + 8, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);
}

/* ============================================================================
 * Occupancy Measurement & Final Module Build
 * ========================================================================== */

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildPlinthFloorAndBasin(g);
  buildMainNaveAndProjections(g, glassRaw, clothRaw);
  buildZenithTowerDomeAndArmillary(g, glassRaw);
  buildRoofInteriorTelescopeAndFlue(g, glassRaw);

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
        tint: p.tint ?? PAL.meteorCyan,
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
        phase: +(idx * 0.68).toFixed(2),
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
      id: 'zenith_armillary_ecliptic_ring',
      kind: 'armillary_rotation',
      position: Object.freeze([lx(TOWER_CX), ly(ARMILLARY_CY), lz(TOWER_CZ)]),
      speedRadPerSec: 0.14,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(PAL.alabasterBright, 0.96);
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.fluidContainers = fluidContainers;

  return h;
}

export const buildLa30AsBldAlabasterZenithObservatory = build;
export default build;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_observatory_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: 0, z: toLocalZ(D) + 1.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: 0, z: toLocalZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: 0, z: toLocalZ(D) + 1.4 }) }),
  }),
  Object.freeze({
    id: 'sock_observatory_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 1.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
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
      id: 'zenith_observatory_station',
      kind: 'station',
      domain: 'astral_observation',
      socket: 'sock_observatory_station',
      at: Object.freeze([0, 1.0, 1.2]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: waterBasinDescriptor.id,
    closedShell: true,
    initialMass: 0,
    capacityL: 180,
    spillRimY: waterBasinDescriptor.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: waterBasinDescriptor.id + '_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((waterBasinDescriptor.minX + waterBasinDescriptor.maxX) * 0.5).toFixed(4),
          y: waterBasinDescriptor.rimY,
          z: +((waterBasinDescriptor.minZ + waterBasinDescriptor.maxZ) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.45,
      }),
    ]),
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.75,11.75,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"astral_sanctuary_reflecting_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.8,"floorY":0,"ceiling":7.3}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"astral_sanctuary_reflecting_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"astral_sanctuary_reflecting_hall","floorId":0,"kind":"hall","x":-2.0425,"z":0,"hx":2.4575,"hz":3.8,"floorY":0,"ceiling":7.3},{"roomId":"astral_sanctuary_reflecting_hall_alcove","floorId":0,"floorY":0,"ceiling":7.3,"kind":"alcove","x":2.5825,"z":0,"hx":1.9175,"hz":3.8}],"connectors":[{"id":"door_alt_astral_sanctuary_reflecting_hall_alcove","kind":"doorway","from":"astral_sanctuary_reflecting_hall","to":"astral_sanctuary_reflecting_hall_alcove","points":[[-0.568,0,0],[1.432,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-2.0425,0,0]},{"id":"astral_sanctuary_reflecting_hall_alcove_target","kind":"room","at":[2.5825,0,0]}],"parts":[{"id":"finish_trim","roomId":"astral_sanctuary_reflecting_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
