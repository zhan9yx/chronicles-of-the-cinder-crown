/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/la32_mf_bld_indigo_dyeworks_drying_pavilion.js
 * LA32 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c3_mf_bld_indigo_dyeworks_drying_pavilion` (Indigo Dyeworks Drying Pavilion / 靛蓝染坊晾布亭)
 *
 * Signature Mistfen Apothecary Coven Stilted Marsh-Bluestone, Bamboo-Thatch & Indigo Dyeworks Architecture:
 *  1. Grounded Marsh-Stilt Bluestone Plinth & Dry-Carved Indigo Dye Basins (STRICTLY ZERO BAKED
 *     WATER OR DYE-LIQUID VOXELS): 20-cell (-1.25m) deep moss-tinted marsh bluestone foundation
 *     skirt braced by perimeter bitter-bamboo pilings with direct vertex Y-buffer shifting on both
 *     LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.25m`, `groundOffsetY = 0`), South stepped bridge
 *     landing, hollow dry-carved octagonal stone dye vats, and a primary dry-carved bluestone rinse
 *     and fermentation trough (exact `floorY`, `rimY`, `waterLevelY`, `bounds`, `inlet`, and `outlet`
 *     registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. West Bluestone Dye-Boiling Hall & True Vertical Cauldron Flue: damp-proof bluestone dado and
 *     warm lime-plaster upper walls framed by purple-bamboo posts (`steppedPier`), West herb-drying
 *     lean-to rack, North projecting bamboo lattice porch, hammered bronze boiling cauldron over a
 *     glowing ember furnace, and a continuous 4x4 unobstructed vertical hollow flue rising straight
 *     through the swept reed-thatch roof to a flared bamboo-slate smoke hood (+9.125m), registered
 *     in `interiorMeta.facilities.hearths`.
 *  3. East Open Stilted Bamboo Drying Pavilion & Multi-Tiered Indigo Cloths: elevated honey-timber
 *     slatted deck under cantilevered double-eave bamboo-ribbed reed roofs, multi-tiered horizontal
 *     bitter-bamboo drying poles, 12 flowing polygonum-indigo, batik-cream, madder-red and turmeric
 *     dyed cloth lengths (`clothParts`, strictly `pin: 'top'`), and marsh-lantern / bamboo-lattice
 *     window panes (`glassPanes`).
 *  4. Clean Structural Hygiene: strictly 5 named exports (`entryId`, `spec`, `facadePlan`,
 *     `interiorMeta`, `build`), zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 *     zero baked water voxels, empty `kineticParts` (pulley & wind-chime metadata in `kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_mf_bld_indigo_dyeworks_drying_pavilion';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m submerged marsh bluestone & stilt skirt -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 188;

// Overall compound envelope (West boiling hall + East open drying pavilion)
const A = 30;
const B = 184;
const C = 28;
const D = 152;
const SPLIT_X = 108; // Boundary between West boiling hall and East drying pavilion
const MID_X = 107;
const MID_Z = 90;

const FLOOR1_Y = 24; // +0.25m raised marsh-safe bluestone & timber deck
const PLATE_Y = 98; // +4.875m main eaves plate height
const RIDGE_Y = 144; // +7.75m swept reed-thatch main ridge peak

// Northwest dye-boiling cauldron hearth & continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = 46;
const HEARTH_CZ = 44;
const FLUE_TOP_Y = 166; // +9.125m flared bamboo-slate smoke hood

// Primary Dry-Carved Bluestone Indigo Rinse & Fermentation Trough (STRICTLY ZERO BAKED WATER VOXELS)
const DYE_BASIN = Object.freeze({
  x0: 42,
  x1: 86,
  z0: 112,
  z1: 132,
  floorY: 21, // +0.0625m dry recessed bluestone floor
  rimY: 31, // +0.6875m bluestone vat curb
});

// Mistfen Apothecary Coven palette: marsh bluestone, warm lime, bitter & purple bamboo, reed thatch, 36-hue indigo
const PAL = Object.freeze({
  bluestoneDeep: 0x36443e,
  bluestoneMid: 0x4c5d56,
  stoneDeck: 0x5c6b64,
  warmLimeA: 0xd9d4c3,
  warmLimeB: 0xcbc6b4,
  bambooCulm: 0x768a54,
  bambooLight: 0x8ea367,
  purpleBamboo: 0x4c3a47,
  deckPlank: 0x866946,
  reedDark: 0x433327,
  reedMid: 0x594535,
  bronzeVat: 0xb88d42,
  ironDark: 0x2c3034,
  indigoDeep: 0x20385c,
  indigoMid: 0x3b608e,
  indigoMist: 0x5c84ad,
  batikCream: 0xe6dec6,
  madderRed: 0x9c4641,
  turmericGold: 0xc99a40,
  lanternWarm: 0xffc864,
  jadeGlow: 0x7be0b8,
  hearthEmber: 0xff7324,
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
  id: 'mistfen_indigo_bluestone_rinse_trough',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(DYE_BASIN.x0 + 2),
    maxX: toLocalX(DYE_BASIN.x1 - 2),
    minZ: toLocalZ(DYE_BASIN.z0 + 2),
    maxZ: toLocalZ(DYE_BASIN.z1 - 2),
  }),
  minX: toLocalX(DYE_BASIN.x0 + 2),
  maxX: toLocalX(DYE_BASIN.x1 - 2),
  minZ: toLocalZ(DYE_BASIN.z0 + 2),
  maxZ: toLocalZ(DYE_BASIN.z1 - 2),
  floorY: toLocalY(DYE_BASIN.floorY),
  rimY: toLocalY(DYE_BASIN.rimY),
  waterLevelY: toLocalY(DYE_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(DYE_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(DYE_BASIN.x0 + 2),
    y: toLocalY(DYE_BASIN.rimY + 1),
    z: toLocalZ(Math.floor((DYE_BASIN.z0 + DYE_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(DYE_BASIN.x1 - 2),
    y: toLocalY(DYE_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((DYE_BASIN.z0 + DYE_BASIN.z1) / 2)),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'mistfen_dye_boiling_cauldron_hearth',
  room: 'west_dye_boiling_hall',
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
  style: 'mistfen_stilted_bamboo_indigo_dyeworks',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 3062,
  name: '靛蓝染坊晾布亭',
  nameEn: 'Mistfen Polygonum-Indigo Dyeworks and Cloth-Drying Pavilion',
  culture: 'neutral_mistfen_apothecary_coven',
  category: 'building',
  archetype: 'indigo_dyeworks_pavilion',
  massingTopology: 'lean_to_shed',
  stories: 1,
  doorClearWidthM: +(34 * VS).toFixed(4),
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
  stories: 1,
  entry: Object.freeze({
    side: 'front',
    centerX: toLocalX(SPLIT_X - 18),
    thresholdZ: toLocalZ(D),
    clearWidthM: +(34 * VS).toFixed(4),
    clearHeightM: +(44 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Indigo Boiling Hall & Open Bamboo Drying Pavilion',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    dyeworksStations: Object.freeze([
      Object.freeze({
        id: 'indigo_dye_boiling_cauldron',
        position: Object.freeze([toLocalX(HEARTH_CX + 12), toLocalY(FLOOR1_Y + 6), toLocalZ(HEARTH_CZ + 10)]),
      }),
      Object.freeze({
        id: 'east_bamboo_cloth_drying_racks',
        position: Object.freeze([toLocalX(146), toLocalY(FLOOR1_Y + 1), toLocalZ(MID_Z)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters (Low-Noise Greedy-Mesh Friendly)
 * ========================================================================== */

const P_BLUESTONE = paint('ashlar', PAL.bluestoneMid); // marsh_bluestone_plinth
const P_LIME = paint('plaster', PAL.warmLimeA); // mistfen_lime_plaster
const P_REED_ROOF = paint('thatch', PAL.reedMid); // marsh_reed_thatch_roof

function bluestoneCourse(x, y, z = 0) {
  return P_BLUESTONE(x, y, z);
}

function limeCourse(x, y, z = 0) {
  return P_LIME(x, y, z);
}

function reedRoofCourse(x, y, z = 0) {
  return P_REED_ROOF(x, y, z);
}

/* ============================================================================
 * Stage 1: Marsh-Stilt Bluestone Plinth, Stepped Bridge Landing & Dry Dye Basins
 * ========================================================================== */

function buildMarshPlinthAndDryBasins(g) {
  // 1. Sealed deep marsh bluestone plinth skirt (y = 0..23)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y - 1, D + 4, bluestoneCourse);
  // Perimeter bamboo stilt piling piers anchored deep into marsh bed (y = 0..FLOOR1_Y+2)
  for (let px = A - 4; px <= B + 4; px += 22) {
    g.box(px - 2, 0, C - 6, px + 2, FLOOR1_Y + 1, C - 2, PAL.purpleBamboo);
    g.box(px - 2, 0, D + 2, px + 2, FLOOR1_Y + 1, D + 6, PAL.purpleBamboo);
  }
  for (let pz = C + 12; pz <= D - 12; pz += 24) {
    g.box(A - 6, 0, pz - 2, A - 2, FLOOR1_Y + 1, pz + 2, PAL.purpleBamboo);
    g.box(B + 2, 0, pz - 2, B + 6, FLOOR1_Y + 1, pz + 2, PAL.purpleBamboo);
  }

  // West bluestone dye-hall deck & East honey-timber slatted drying pavilion deck
  g.box(A - 2, FLOOR1_Y - 2, C - 2, SPLIT_X, FLOOR1_Y, D + 2, PAL.stoneDeck);
  g.box(SPLIT_X + 1, FLOOR1_Y - 2, C - 2, B + 2, FLOOR1_Y, D + 2, PAL.deckPlank);

  // South stepped marsh-bridge entry landing (x = SPLIT_X-34..SPLIT_X+18, z = D+3..172)
  const brX0 = SPLIT_X - 34;
  const brX1 = SPLIT_X + 18;
  g.box(brX0, 0, D + 3, brX1, FLOOR1_Y - 3, 172, bluestoneCourse);
  g.box(brX0, FLOOR1_Y - 2, D + 3, brX1, FLOOR1_Y, 166, PAL.deckPlank);
  for (let s = 0; s < 3; s += 1) {
    g.box(brX0 + 2, FLOOR1_Y - 1 - s, 167 + s * 2, brX1 - 2, FLOOR1_Y - 1 - s, 168 + s * 2, PAL.stoneDeck);
  }
  // Bamboo bridge side posts & hanging marsh lanterns
  for (const bx of [brX0 + 1, brX1 - 3]) {
    g.box(bx, FLOOR1_Y + 1, 164, bx + 2, FLOOR1_Y + 26, 166, PAL.purpleBamboo);
    g.box(bx, FLOOR1_Y + 22, 160, bx + 2, FLOOR1_Y + 24, 166, PAL.bambooCulm);
    g.box(bx, FLOOR1_Y + 16, 160, bx + 2, FLOOR1_Y + 21, 162, PAL.lanternWarm, MAT_LAMP);
  }

  // 2. Primary Dry-Carved Bluestone Indigo Rinse & Fermentation Trough (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(DYE_BASIN.x0, DYE_BASIN.floorY - 2, DYE_BASIN.z0, DYE_BASIN.x1, DYE_BASIN.rimY, DYE_BASIN.z1, bluestoneCourse);
  g.clearBox(DYE_BASIN.x0 + 2, DYE_BASIN.floorY + 1, DYE_BASIN.z0 + 2, DYE_BASIN.x1 - 2, DYE_BASIN.rimY + 4, DYE_BASIN.z1 - 2);
  g.box(DYE_BASIN.x0 + 2, DYE_BASIN.floorY, DYE_BASIN.z0 + 2, DYE_BASIN.x1 - 2, DYE_BASIN.floorY, DYE_BASIN.z1 - 2, PAL.bluestoneDeep);
  // Bronze supply spout (inlet) on West curb & floor drain grate (outlet) on East floor
  const midBasinZ = Math.floor((DYE_BASIN.z0 + DYE_BASIN.z1) / 2);
  g.box(DYE_BASIN.x0 - 1, DYE_BASIN.rimY + 1, midBasinZ - 1, DYE_BASIN.x0 + 3, DYE_BASIN.rimY + 2, midBasinZ + 1, PAL.bronzeVat, MAT_METAL);
  g.box(DYE_BASIN.x1 - 3, DYE_BASIN.floorY, midBasinZ - 1, DYE_BASIN.x1 - 2, DYE_BASIN.floorY, midBasinZ + 1, PAL.ironDark, MAT_METAL);
  // Overhead bitter-bamboo cloth-wringing crossbar mounted on twin posts
  g.box(DYE_BASIN.x0 + 1, DYE_BASIN.rimY + 1, midBasinZ - 1, DYE_BASIN.x0 + 2, DYE_BASIN.rimY + 18, midBasinZ + 1, PAL.purpleBamboo);
  g.box(DYE_BASIN.x1 - 2, DYE_BASIN.rimY + 1, midBasinZ - 1, DYE_BASIN.x1 - 1, DYE_BASIN.rimY + 18, midBasinZ + 1, PAL.purpleBamboo);
  g.box(DYE_BASIN.x0, DYE_BASIN.rimY + 16, midBasinZ, DYE_BASIN.x1, DYE_BASIN.rimY + 17, midBasinZ, PAL.bambooLight);

  // 3. Three Dry-Carved Octagonal Bluestone Dye Vats along the inner dye-hall bench (ZERO WATER VOXELS)
  for (const [vx, vz] of [[50, 84], [70, 84], [90, 84]]) {
    for (let dy = 0; dy <= 10; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist <= 6.2 && Math.abs(dx) + Math.abs(dz) <= 8.5) {
            if (dy <= 1 || dist >= 4.3) {
              g.set(vx + dx, FLOOR1_Y + 1 + dy, vz + dz, dy === 10 ? PAL.stoneDeck : PAL.bluestoneMid, dy === 10 ? 'stone' : 'ashlar');
            }
          }
        }
      }
    }
  }
}

/* ============================================================================
 * Stage 2: West Bluestone Dye-Boiling Hall, Hearth Flue, Herb Shed & North Porch
 * ========================================================================== */

function carveBambooWindowZ(g, cx, y0, y1, zWall, zOutSign, glassRaw, tintHex) {
  const hw = 6;
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1, zWall + 3);
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.purpleBamboo);
  g.box(cx - hw - 2, y1 + 1, Math.min(zWall, zOut), cx + hw + 2, y1 + 2, Math.max(zWall, zOut), PAL.purpleBamboo);
  g.box(cx - hw - 2, y0, Math.min(zWall, zOut), cx - hw - 1, y1, Math.max(zWall, zOut), PAL.bambooCulm);
  g.box(cx + hw + 1, y0, Math.min(zWall, zOut), cx + hw + 2, y1, Math.max(zWall, zOut), PAL.bambooCulm);
  // Bamboo vertical lattice mullions
  for (let mx = cx - hw + 3; mx <= cx + hw - 3; mx += 3) {
    g.box(mx, y0, zWall, mx, y1, zWall, PAL.bambooLight);
  }
  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveBambooWindowX(g, cz, y0, y1, xWall, xOutSign, glassRaw, tintHex) {
  const hw = 6;
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1, cz + hw);
  const xOut = xWall + xOutSign * 2;
  g.box(Math.min(xWall, xOut), y0 - 2, cz - hw - 2, Math.max(xWall, xOut), y0 - 1, cz + hw + 2, PAL.purpleBamboo);
  g.box(Math.min(xWall, xOut), y1 + 1, cz - hw - 2, Math.max(xWall, xOut), y1 + 2, cz + hw + 2, PAL.purpleBamboo);
  g.box(Math.min(xWall, xOut), y0, cz - hw - 2, Math.max(xWall, xOut), y1, cz - hw - 1, PAL.bambooCulm);
  g.box(Math.min(xWall, xOut), y0, cz + hw + 1, Math.max(xWall, xOut), y1, cz + hw + 2, PAL.bambooCulm);
  for (let mz = cz - hw + 3; mz <= cz + hw - 3; mz += 3) {
    g.box(xWall, y0, mz, xWall, y1, mz, PAL.bambooLight);
  }
  glassRaw.push({
    gx: xWall + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function buildWestBoilingHallAndFlue(g, glassRaw) {
  // 1. West Boiling Hall Walls (x = A..SPLIT_X, z = C..D, y = FLOOR1_Y+1..PLATE_Y)
  // Lower damp-proof bluestone dado (y = 25..46), upper warm lime plaster (y = 47..98)
  g.box(A, FLOOR1_Y + 1, C, SPLIT_X, FLOOR1_Y + 22, D, bluestoneCourse);
  g.box(A, FLOOR1_Y + 23, C, SPLIT_X, PLATE_Y, D, limeCourse);
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, SPLIT_X - 5, PLATE_Y + 2, D - 5);

  // Wide open archway linking West boiling hall to East open drying pavilion (x = SPLIT_X)
  g.clearBox(SPLIT_X - 6, FLOOR1_Y + 1, C + 18, SPLIT_X + 4, PLATE_Y - 14, D - 18);
  g.box(SPLIT_X - 5, PLATE_Y - 15, C + 16, SPLIT_X + 1, PLATE_Y - 12, D - 16, PAL.purpleBamboo);

  // Wide South entry doorway (34 cells = 2.125m clear width x 44 cells tall)
  const doorCx = SPLIT_X - 18;
  g.clearBox(doorCx - 17, FLOOR1_Y + 1, D - 6, doorCx + 17, FLOOR1_Y + 44, D + 6);
  g.box(doorCx - 19, FLOOR1_Y + 1, D - 2, doorCx - 17, FLOOR1_Y + 46, D + 2, PAL.purpleBamboo);
  g.box(doorCx + 17, FLOOR1_Y + 1, D - 2, doorCx + 19, FLOOR1_Y + 46, D + 2, PAL.purpleBamboo);
  g.box(doorCx - 20, FLOOR1_Y + 44, D - 2, doorCx + 20, FLOOR1_Y + 47, D + 4, PAL.purpleBamboo);

  // Horizontal purple-bamboo & bitter-bamboo timber framing bands on West hall
  for (const bandY of [FLOOR1_Y + 22, FLOOR1_Y + 48, PLATE_Y - 3]) {
    g.box(A - 2, bandY, C - 2, SPLIT_X + 1, bandY + 2, C + 1, PAL.purpleBamboo);
    g.box(A - 2, bandY, D - 1, SPLIT_X + 1, bandY + 2, D + 2, PAL.purpleBamboo);
    g.box(A - 2, bandY, C - 2, A + 1, bandY + 2, D + 2, PAL.purpleBamboo);
  }

  // Stepped corner & bay piers via ArchitecturalRelief wallFrame + steppedPier
  const wrapLa32Stamp = (fn) => (u0, v0, d0, u1, v1, d1, col, mat) =>
    fn(u0, v0, d0, u1, v1, d1, col, mat ?? (col === PAL.purpleBamboo ? 'timber' : 'ashlar'));
  const frontW = wrapLa32Stamp(wallFrame(g, 'front', D));
  const rearW = wrapLa32Stamp(wallFrame(g, 'rear', C));
  const leftW = wrapLa32Stamp(wallFrame(g, 'left', A));
  for (const px of [A + 3, A + 32, SPLIT_X - 3]) {
    steppedPier(frontW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
    steppedPier(rearW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
  }
  for (const pz of [C + 4, MID_Z - 14, D - 4]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.bluestoneMid, trim: PAL.purpleBamboo });
  }

  // Bamboo-latticed workshop & clerestory steam windows on West, North & South walls
  carveBambooWindowZ(g, A + 18, FLOOR1_Y + 26, FLOOR1_Y + 46, D - 1, 1, glassRaw, PAL.lanternWarm);
  carveBambooWindowZ(g, A + 18, FLOOR1_Y + 54, PLATE_Y - 10, D - 1, 1, glassRaw, PAL.jadeGlow);
  carveBambooWindowZ(g, A + 48, FLOOR1_Y + 26, FLOOR1_Y + 46, C + 1, -1, glassRaw, PAL.lanternWarm);
  carveBambooWindowZ(g, A + 48, FLOOR1_Y + 54, PLATE_Y - 10, C + 1, -1, glassRaw, PAL.jadeGlow);
  carveBambooWindowX(g, MID_Z + 12, FLOOR1_Y + 26, FLOOR1_Y + 46, A + 1, -1, glassRaw, PAL.lanternWarm);
  carveBambooWindowX(g, MID_Z + 12, FLOOR1_Y + 54, PLATE_Y - 10, A + 1, -1, glassRaw, PAL.jadeGlow);

  // 2. Projecting West Indigo-Herb & Firewood Lean-To Shed (x = 16..A, z = 78..134)
  g.box(16, 0, 78, A - 1, FLOOR1_Y - 1, 134, bluestoneCourse);
  g.box(16, FLOOR1_Y, 78, A - 1, FLOOR1_Y, 134, PAL.deckPlank);
  for (const sz of [80, 106, 132]) {
    g.box(17, FLOOR1_Y + 1, sz - 1, 19, FLOOR1_Y + 38, sz + 1, PAL.purpleBamboo);
  }
  for (let x = 14; x <= A; x += 1) {
    const ry = FLOOR1_Y + 38 + Math.round(((x - 14) / Math.max(1, A - 14)) * 12);
    g.box(x, ry, 76, x, ry + 2, 136, reedRoofCourse);
  }
  // Stacked firewood & dried polygonum herb crates under West shed
  g.box(20, FLOOR1_Y + 1, 84, 28, FLOOR1_Y + 14, 102, PAL.deckPlank);
  g.box(20, FLOOR1_Y + 1, 110, 28, FLOOR1_Y + 16, 128, PAL.bambooCulm);

  // 3. Projecting North Herb-Steeping Veranda Porch (x = 62..106, z = 14..C)
  g.box(62, 0, 14, 106, FLOOR1_Y - 1, C - 1, bluestoneCourse);
  g.box(62, FLOOR1_Y, 14, 106, FLOOR1_Y, C - 1, PAL.deckPlank);
  for (const px of [64, 84, 104]) {
    g.box(px, FLOOR1_Y + 1, 15, px + 2, FLOOR1_Y + 40, 17, PAL.purpleBamboo);
  }
  g.box(64, FLOOR1_Y + 10, 16, 104, FLOOR1_Y + 12, 16, PAL.bambooLight);
  for (let z = 12; z <= C; z += 1) {
    const ry = FLOOR1_Y + 40 + Math.round(((z - 12) / Math.max(1, C - 12)) * 12);
    g.box(60, ry, z, 108, ry + 2, z, reedRoofCourse);
  }

  // 4. Northwest Dye-Boiling Cauldron Hearth & TRUE Unobstructed Vertical Chimney Flue (4x4 clear shaft)
  // Projecting exterior bluestone chimney buttress visible on both West (-X) and North (-Z) facades
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 6, bluestoneCourse);
  g.box(A - 6, FLOOR1_Y + 1, HEARTH_CZ - 6, A, PLATE_Y + 12, HEARTH_CZ + 6, bluestoneCourse);
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, C - 6, HEARTH_CX + 6, PLATE_Y + 12, C, bluestoneCourse);
  // Open 1F firebox mouth facing South (+Z) with glowing embers
  g.clearBox(HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 14, HEARTH_CZ + 7);
  g.box(HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.hearthEmber, MAT_LAMP);
  // Hammered bronze dye-boiling cauldron set on an adjacent stone stove hob
  const potX = HEARTH_CX + 12;
  const potZ = HEARTH_CZ + 10;
  g.box(potX - 6, FLOOR1_Y + 1, potZ - 6, potX + 6, FLOOR1_Y + 10, potZ + 6, PAL.bluestoneMid);
  g.box(potX - 5, FLOOR1_Y + 11, potZ - 5, potX + 5, FLOOR1_Y + 17, potZ + 5, PAL.bronzeVat, MAT_METAL);
  g.clearBox(potX - 3, FLOOR1_Y + 13, potZ - 3, potX + 3, FLOOR1_Y + 19, potZ + 3);
  // Flared bamboo-and-bluestone smoke hood cap at FLUE_TOP_Y
  g.box(HEARTH_CX - 8, FLUE_TOP_Y - 3, HEARTH_CZ - 8, HEARTH_CX + 8, FLUE_TOP_Y - 1, HEARTH_CZ + 8, PAL.purpleBamboo);
  g.box(HEARTH_CX - 7, FLUE_TOP_Y, HEARTH_CZ - 7, HEARTH_CX + 7, FLUE_TOP_Y + 1, HEARTH_CZ + 7, PAL.bluestoneDeep);
  // Carve continuous unobstructed 4x4 vertical hollow flue straight to open sky
  g.clearBox(HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 5, HEARTH_CZ + 1);
}

/* ============================================================================
 * Stage 3: East Open Stilted Bamboo Drying Pavilion, Poles, Cloths & Swept Roofs
 * ========================================================================== */

function buildEastDryingPavilionAndRoofs(g, glassRaw, clothRaw) {
  // 1. East Open Stilted Bamboo Pavilion Columns, Braces & Balustrades (x = SPLIT_X..B, z = C..D)
  const colXs = [SPLIT_X + 24, SPLIT_X + 50, B - 2];
  const colZs = [C + 2, C + 38, C + 74, D - 2];
  for (const cx of colXs) {
    for (const cz of colZs) {
      // Only perimeter + central drying-rack columns (open central walkway)
      if (cx === B - 2 || cz === C + 2 || cz === D - 2 || cx === SPLIT_X + 50) {
        g.box(cx - 2, FLOOR1_Y + 1, cz - 2, cx + 2, PLATE_Y - 6, cz + 2, PAL.purpleBamboo);
        // Bluestone column base plinth
        g.box(cx - 3, FLOOR1_Y + 1, cz - 3, cx + 3, FLOOR1_Y + 5, cz + 3, PAL.bluestoneMid);
        // Upper bitter-bamboo eave knee brackets
        g.box(cx - 4, PLATE_Y - 12, cz - 1, cx + 4, PLATE_Y - 9, cz + 1, PAL.bambooCulm);
        g.box(cx - 1, PLATE_Y - 12, cz - 4, cx + 1, PLATE_Y - 9, cz + 4, PAL.bambooCulm);
      }
    }
  }

  // East, North & South open-pavilion bamboo handrail balustrades (leaving South entry open)
  for (const railY of [FLOOR1_Y + 8, FLOOR1_Y + 14]) {
    g.box(B - 2, railY, C + 4, B - 1, railY + 1, D - 4, PAL.bambooLight);
    g.box(SPLIT_X + 4, railY, C + 1, B - 4, railY + 1, C + 2, PAL.bambooLight);
    g.box(SPLIT_X + 24, railY, D - 2, B - 4, railY + 1, D - 1, PAL.bambooLight);
  }
  // Upper perimeter tie-beams & bamboo eaves frieze around the East drying pavilion
  g.box(SPLIT_X, PLATE_Y - 10, C, B + 2, PLATE_Y - 6, C + 3, PAL.purpleBamboo);
  g.box(SPLIT_X, PLATE_Y - 10, D - 3, B + 2, PLATE_Y - 6, D, PAL.purpleBamboo);
  g.box(B - 3, PLATE_Y - 10, C, B + 2, PLATE_Y - 6, D, PAL.purpleBamboo);

  // Hanging marsh lanterns along East drying pavilion eaves
  for (const lz of [C + 20, MID_Z, D - 20]) {
    g.box(B + 1, PLATE_Y - 14, lz - 1, B + 4, PLATE_Y - 12, lz + 1, PAL.bambooCulm);
    g.box(B + 2, PLATE_Y - 20, lz - 1, B + 4, PLATE_Y - 15, lz + 1, PAL.lanternWarm, MAT_LAMP);
    glassRaw.push({
      gx: B + 3,
      gy: PLATE_Y - 17.5,
      gz: lz + 0.5,
      rot: [0, Math.PI * 0.5, 0],
      size: [+(4 * VS).toFixed(4), +(6 * VS).toFixed(4)],
      tint: PAL.lanternWarm,
    });
  }

  // 2. Multi-Tiered Horizontal Bitter-Bamboo Cloth-Drying Poles + 12 Indigo/Natural-Dye Cloths (`pin: 'top'`)
  const poleConfigs = [
    { z: C + 22, y: 74, x0: SPLIT_X + 8, x1: B + 8 },
    { z: C + 54, y: 82, x0: SPLIT_X + 8, x1: B + 8 },
    { z: C + 86, y: 74, x0: SPLIT_X + 8, x1: B + 8 },
    { z: D - 14, y: 82, x0: SPLIT_X + 8, x1: B + 8 },
  ];
  const clothPalette = [
    PAL.indigoDeep,
    PAL.indigoMid,
    PAL.batikCream,
    PAL.indigoMist,
    PAL.madderRed,
    PAL.turmericGold,
  ];
  let clothIdx = 0;
  for (const pole of poleConfigs) {
    // Projecting bamboo drying pole outriggers extending beyond East eaves
    g.box(pole.x0, pole.y, pole.z - 1, pole.x1, pole.y + 1, pole.z + 1, PAL.bambooLight);
    // 3 hanging cloth lengths per pole = 12 total dynamic clothParts (ALL strictly `pin: 'top'`)
    for (const cx of [SPLIT_X + 20, SPLIT_X + 46, B - 12]) {
      clothRaw.push({
        gx: cx,
        gy: pole.y - 1,
        gz: pole.z,
        rot: [0, 0, 0],
        size: [0.85, 2.25],
        tint: clothPalette[clothIdx % clothPalette.length],
        pin: 'top',
        amplitude: 0.065,
      });
      clothIdx += 1;
    }
  }

  // 3. Swept Reed-Thatch & Bamboo-Rafter Gable Roof over West Dye-Boiling Hall (y = PLATE_Y..RIDGE_Y)
  const roofH = RIDGE_Y - PLATE_Y;
  const halfSpanZ = Math.floor((D - C) * 0.5) + 6;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const y = PLATE_Y + dy;
    const t = dy / roofH;
    // Slight graceful upward eave kick near t = 0
    const inset = Math.round(Math.pow(t, 0.88) * halfSpanZ);
    const z0 = MID_Z - halfSpanZ + inset;
    const z1 = MID_Z + halfSpanZ - inset;
    if (z0 <= z1) {
      g.box(A - 5, y, z0, SPLIT_X + 4, y, z0 + 3, reedRoofCourse);
      g.box(A - 5, y, z1 - 3, SPLIT_X + 4, y, z1, reedRoofCourse);
      // West & East bamboo-framed gable end walls
      if (z0 + 4 <= z1 - 4) {
        g.box(A, y, z0 + 4, A + 3, y, z1 - 4, dy % 6 === 0 ? PAL.bambooCulm : limeCourse);
        g.box(SPLIT_X - 3, y, z0 + 4, SPLIT_X, y, z1 - 4, dy % 6 === 0 ? PAL.bambooCulm : limeCourse);
      }
    }
  }
  // Exposed purple-bamboo ridge pole & upturned ridge finials
  g.box(A - 7, RIDGE_Y + 1, MID_Z - 2, SPLIT_X + 6, RIDGE_Y + 4, MID_Z + 2, PAL.purpleBamboo);
  g.box(A - 9, RIDGE_Y + 3, MID_Z - 1, A - 5, RIDGE_Y + 9, MID_Z + 1, PAL.bambooLight);
  g.box(SPLIT_X + 5, RIDGE_Y + 3, MID_Z - 1, SPLIT_X + 9, RIDGE_Y + 9, MID_Z + 1, PAL.bambooLight);

  // 4. Stepped Double-Eave Cantilevered Lean-To Roof over East Bamboo Drying Pavilion (x = SPLIT_X..B+8)
  const eastSpanX = B + 8 - SPLIT_X;
  for (let x = SPLIT_X; x <= B + 8; x += 1) {
    const t = (x - SPLIT_X) / eastSpanX;
    // Upper tier roof (sloping gently down from PLATE_Y+18 to PLATE_Y-6)
    const ry = PLATE_Y + 18 - Math.round(Math.pow(t, 0.92) * 24);
    g.box(x, ry, C - 5, x, ry + 2, D + 5, reedRoofCourse);
    // Bamboo roof rafters spaced every 14 cells along Z
    for (let rz = C - 4; rz <= D + 4; rz += 16) {
      g.box(x, ry - 1, rz, x, ry - 1, rz + 1, PAL.bambooCulm);
    }
  }
  // Lower secondary cantilevered sun-shade eave along East face (+X)
  for (let x = B - 4; x <= B + 12; x += 1) {
    const t = (x - (B - 4)) / 16;
    const ry = PLATE_Y - 12 - Math.round(t * 7);
    g.box(x, ry, C - 3, x, ry + 1, D + 3, reedRoofCourse);
  }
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
  const la32MatMap = new Map([
    [bluestoneCourse, 'ashlar'],
    [limeCourse, 'plaster'],
    [reedRoofCourse, 'thatch'],
    [PAL.bluestoneDeep, 'stone'],
    [PAL.bluestoneMid, 'ashlar'],
    [PAL.stoneDeck, 'stone'],
    [PAL.warmLimeA, 'plaster'],
    [PAL.warmLimeB, 'plaster'],
    [PAL.bambooCulm, 'timber'],
    [PAL.bambooLight, 'timber'],
    [PAL.purpleBamboo, 'timber'],
    [PAL.deckPlank, 'timber'],
    [PAL.reedDark, 'thatch'],
    [PAL.reedMid, 'thatch'],
    [PAL.bronzeVat, 'brass'],
    [PAL.ironDark, 'iron'],
    [PAL.indigoDeep, 'fabric'],
    [PAL.indigoMid, 'fabric'],
    [PAL.indigoMist, 'fabric'],
    [PAL.batikCream, 'fabric'],
    [PAL.madderRed, 'fabric'],
    [PAL.turmericGold, 'fabric'],
    [PAL.lanternWarm, 'emissive_rune'],
    [PAL.jadeGlow, 'emissive_rune'],
    [PAL.hearthEmber, 'emissive_rune'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const resolvedMat = mat === 'emissive_lamp' ? 'emissive_rune' : (mat ?? la32MatMap.get(colorOrFn) ?? 'ashlar');
    return _origBox(x0, y0, z0, x1, y1, z1, colorOrFn, resolvedMat);
  };
  const glassRaw = [];
  const clothRaw = [];

  buildMarshPlinthAndDryBasins(g);
  buildWestBoilingHallAndFlue(g, glassRaw);
  buildEastDryingPavilionAndRoofs(g, glassRaw, clothRaw);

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
        tint: p.tint ?? PAL.lanternWarm,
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
        amplitude: cp.amplitude ?? 0.065,
        phase: +(idx * 0.55).toFixed(2),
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
      id: 'drying_pavilion_bamboo_wind_chime',
      kind: 'wind_chime_sway',
      position: Object.freeze([lx(B + 2), ly(PLATE_Y - 16), lz(MID_Z)]),
      amplitudeRad: 0.12,
    }),
    Object.freeze({
      id: 'rinse_trough_wringing_bar',
      kind: 'wringing_roller_crank',
      position: Object.freeze([lx(Math.floor((DYE_BASIN.x0 + DYE_BASIN.x1) / 2)), ly(DYE_BASIN.rimY + 16), lz(Math.floor((DYE_BASIN.z0 + DYE_BASIN.z1) / 2))]),
      speedRadPerSec: 0.25,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(PAL.indigoMid, 0.96);
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.fluidContainers = fluidContainers;

  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dyeworks_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SPLIT_X - 18), y: 0, z: toLocalZ(D) + 1.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SPLIT_X - 18), y: 0, z: toLocalZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SPLIT_X - 18), y: 0, z: toLocalZ(D) + 1.4 }) }),
  }),
  Object.freeze({
    id: 'sock_dyeworks_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HEARTH_CX + 12), y: 0, z: toLocalZ(HEARTH_CZ + 10) + 1.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HEARTH_CX + 12), y: toLocalY(FLOOR1_Y + 6), z: toLocalZ(HEARTH_CZ + 10) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(HEARTH_CX + 12), y: 0, z: toLocalZ(HEARTH_CZ + 10) + 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'cooking_hearth',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'indigo_dyeworks_station',
      kind: 'station',
      domain: 'indigo_dyeing',
      socket: 'sock_dyeworks_station',
      at: Object.freeze([toLocalX(HEARTH_CX + 12), toLocalY(FLOOR1_Y + 6), toLocalZ(HEARTH_CZ + 10)]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: waterBasinDescriptor.id,
    closedShell: true,
    initialMass: 0,
    capacityL: 160,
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
        radiusM: 0.42,
      }),
    ]),
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"west_dye_boiling_hall","floorId":0,"kind":"workshop","x":0,"z":0,"hx":4.6,"hz":3.2,"floorY":0,"ceiling":3.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"west_dye_boiling_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"west_dye_boiling_hall","floorId":0,"kind":"workshop","x":-2.0865,"z":0,"hx":2.5135,"hz":3.2,"floorY":0,"ceiling":3.4},{"roomId":"west_dye_boiling_hall_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.6385,"z":0,"hx":1.9615,"hz":3.2}],"connectors":[{"id":"door_alt_west_dye_boiling_hall_alcove","kind":"doorway","from":"west_dye_boiling_hall","to":"west_dye_boiling_hall_alcove","points":[[-0.5784,0,0],[1.4616,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-2.0865,0,0]},{"id":"west_dye_boiling_hall_alcove_target","kind":"room","at":[2.6385,0,0]}],"parts":[{"id":"finish_trim","roomId":"west_dye_boiling_hall"}]},{"id":"trim_standard","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
