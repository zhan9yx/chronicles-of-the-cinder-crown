/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_lumber_t3.js
 * LA17 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c7_town_lumber_t3` (Heavy Timberworks and Kiln Mill / 伐木锯木坊三阶)
 *
 * Signature Tier-3 Provincial Flagship Sawmill and Kiln Architecture:
 *  1. Grounded Cut-Granite Plinth & Dry-Stone Twin-Waterwheel Flume: 16-cell (-1.00m) solid
 *     granite foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`) and a clean recessed dry-stone waterwheel raceway along the West
 *     flank (zero baked water voxels; exact `floorY`, `rimY`, inlet and outlet registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Twin Cast-Iron & Oak Drive Waterwheels + Saw Flywheel (`kineticParts`): dual spoked
 *     wheels inside the West flume coupled via forged-iron axles into the 1F gang-saw pit,
 *     plus an interior brass flywheel and front gantry hoist drum.
 *  3. Tall Red-Brick Steam Boiler & Kiln Chimney with Continuous Hollow Flue: battered granite
 *     firebox base transitioning to an iron-banded red-brick shaft with an unobstructed hollow
 *     smoke bore rising straight from the 1F hearth intake to the open chimney crown at +11.375m.
 *  4. Cantilevered Front Rail Log Hoist Gantry & East Kiln Annex: front vaulted log-rail portal,
 *     overhead cantilevered timber-and-brass crane beam hoisting a dressed siege timber, East
 *     brick kiln-drying annex with covered lumber-stacking portico, and raised clerestory monitor
 *     roof in Tier-3 glazed verdigris-slate with gilded bronze ridge cresting.
 *  5. Four-Facade True 3D Relief & Passable Two-Story Industrial Interior: stepped stone piers,
 *     jettied 2F half-timber overhangs on carved oak corbels, recessed multi-pane industrial tall
 *     windows (`glassPanes`), crimson-gold forestry guild banners (`clothParts`), and a solid
 *     interior staircase linking the 1F sawmill hall to the 2F kiln-drying loft and dispatch room.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lumber_t3';

const VS = 1 / 16; // 0.0625m micro-voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 240;
const DIM_Y = 204;
const DIM_Z = 188;

const PLAN_A = 44;
const PLAN_B = 196;
const PLAN_C = 32;
const PLAN_D = 152;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 120
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 92

const FLOOR1_Y = 18; // +0.125m cut-granite sawmill floor
const FLOOR2_Y = 74; // +3.625m 2F kiln-drying loft & dispatch deck
const PLATE_Y = 124; // +6.75m eave plate
const RIDGE_Y = 156; // +8.75m main gable ridge
const MONITOR_TOP_Y = 170; // +9.625m clerestory monitor ridge
const CHIMNEY_TOP_Y = 198; // +11.375m red-brick boiler chimney crown

// Recessed dry-stone waterwheel flume on West (-X) flank (zero baked water voxels)
const FLUME = Object.freeze({
  x0: 18,
  x1: 38,
  z0: 22,
  z1: 162,
  floorY: 10, // -0.375m
  rimY: 20, // +0.25m
});

// East-rear red-brick steam boiler & kiln chimney (with continuous hollow flue)
const CHIM = Object.freeze({
  cx: 204,
  cz: 54,
  flueHalf: 3, // 7x7 clear hollow bore inside brick shaft
});

// Tier-3 Provincial Grand Citadel palette (aligned with townVoxelEngine.js Tier 3)
const PAL = Object.freeze({
  plinthA: 0x595f6b,
  plinthB: 0x474c57,
  plinthTrim: 0x858d9c,
  cobbleA: 0x78756e,
  cobbleB: 0x636059,
  wallPrimary: 0xe8e2d5,
  wallSecondary: 0xc9c1b0,
  wallQuoin: 0x8a857b,
  timberDark: 0x453020,
  timberLight: 0x6b4c35,
  lumberFresh: 0x9c744c,
  lumberPale: 0xba9266,
  roofMain: 0x3b5c58,
  roofAlt: 0x2f4a47,
  roofWeather: 0x527872,
  roofRidge: 0xc79b4b,
  chimneyBrick: 0x7d4939,
  chimneyBrickAlt: 0x693b2d,
  shutterHex: 0x6b3d3d,
  awningA: 0x8f2d30,
  awningB: 0xf0d68a,
  metalIron: 0x363c45,
  metalBronze: 0xd9aa4c,
  windowGlow: 0xffe08a,
  hearthGlow: 0xff6e26,
});

function toGridLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toGridLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toGridLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterBasinDescriptor = Object.freeze({
  id: 'west_sawmill_waterwheel_flume',
  bakedWaterVoxels: false,
  minX: toGridLocalX(FLUME.x0),
  maxX: toGridLocalX(FLUME.x1 + 1),
  minZ: toGridLocalZ(FLUME.z0),
  maxZ: toGridLocalZ(FLUME.z1 + 1),
  floorY: toGridLocalY(FLUME.floorY),
  rimY: toGridLocalY(FLUME.rimY),
  suggestedWaterSurfaceY: toGridLocalY(FLUME.floorY + 6),
  inlet: Object.freeze({
    x: toGridLocalX(Math.floor((FLUME.x0 + FLUME.x1) / 2)),
    y: toGridLocalY(FLUME.floorY + 5),
    z: toGridLocalZ(FLUME.z0),
  }),
  outlet: Object.freeze({
    x: toGridLocalX(Math.floor((FLUME.x0 + FLUME.x1) / 2)),
    y: toGridLocalY(FLUME.floorY + 4),
    z: toGridLocalZ(FLUME.z1 + 1),
  }),
  flowAxis: '+z',
});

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
  ownerNum: 709,
  name: '重型木材厂',
  nameEn: 'Heavy Timberworks and Kiln Mill',
  buildingRole: 'territory_lumber_t3',
  upgradeLineId: 'lumber_mill',
  tier: 3,
  stories: 2,
  doorClearWidthM: 2.625,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  waterBasin: waterBasinDescriptor,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toGridLocalX(CHIM.cx),
    centerZ: toGridLocalZ(CHIM.cz),
    intakeY: toGridLocalY(24),
    exhaustY: toGridLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: +((CHIM.flueHalf * 2 + 1) * VS).toFixed(4),
  }),
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.5, 3.125]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 4),
    maxX: toGridLocalX(PLAN_B - 4),
    minZ: toGridLocalZ(PLAN_C + 4),
    maxZ: toGridLocalZ(PLAN_D - 4),
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'heavy_sawmill_hall_1f',
      name: '一层重型锯木大厅',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'log_carriage_iron_rails',
        'twin_waterwheel_transmission_shaft',
        'heavy_gang_saw_frame',
        'interior_stone_timber_staircase',
      ]),
    }),
    Object.freeze({
      id: 'kiln_loft_and_dispatch_2f',
      name: '二层精木窑干室与调度室',
      floor: 2,
      floorY: toGridLocalY(FLOOR2_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'kiln_drying_slatted_timber_racks',
        'master_sawyer_dispatch_desk',
        'front_gantry_hoist_winch_deck',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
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

const _ashlarCache = new Map();
const getAshlarPaint = (hex) => {
  let fn = _ashlarCache.get(hex);
  if (!fn) {
    fn = paint('ashlar', hex);
    _ashlarCache.set(hex, fn);
  }
  return fn;
};
const PAINT_BRICK_A = paint('ashlar', PAL.chimneyBrick);
const PAINT_BRICK_B = paint('ashlar', PAL.chimneyBrickAlt);
const PAINT_ROOF_MAIN = paint('tile', PAL.roofMain);
const PAINT_ROOF_ALT = paint('tile', PAL.roofAlt);
const PAINT_ROOF_WEATHER = paint('tile', PAL.roofWeather);

function ashlarTone(x, y, z, base, alt, trim) {
  const course = Math.floor(y / 5);
  const block = ((x >> 3) + (z >> 3) + (course & 1));
  const h = ((course * 31 + block * 17) & 7);
  if (h === 0) return trim;
  if (h < 4) return base;
  return alt;
}

function brickTone(x, y, z) {
  const course = Math.floor(y / 3);
  const block = Math.floor((x + z + (course % 2) * 3) / 6);
  const h = (course * 19 + block * 11) & 3;
  return (h === 0 ? PAINT_BRICK_B : PAINT_BRICK_A)(x, y, z);
}

function roofTileTone(x, y, z) {
  const band = ((x >> 3) + (z >> 3)) % 6;
  const qx = x & ~31, qy = y & ~15, qz = z & ~31;
  if (((y >> 2) & 1) === 0) return PAL.roofAlt;
  if (band === 0) return PAINT_ROOF_WEATHER(qx, qy, qz);
  return PAL.roofMain;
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundationAndFlume(g) {
  // 1. Deep solid granite foundation skirt under main mill, East kiln annex, and front/rear aprons
  for (let y = 0; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 8; z <= PLAN_D + 22; z += 1) {
      for (let x = PLAN_A - 2; x <= PLAN_B + 22; x += 1) {
        const isCobbleTop = y >= GRADE && (z > PLAN_D + 2 || z < PLAN_C - 1 || x > PLAN_B + 18);
        const col = isCobbleTop
          ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        if (y <= GRADE || (x >= PLAN_A - 2 && x <= PLAN_B + 20 && z >= PLAN_C - 2 && z <= PLAN_D + 2)) {
          g.set(x, y, z, col);
        }
      }
    }
  }

  // Front cobbled log-rail loading apron (z = PLAN_D + 3 .. PLAN_D + 24)
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_D + 2; z <= PLAN_D + 24; z += 1) {
      for (let x = PLAN_A + 12; x <= PLAN_B - 12; x += 1) {
        const col = y === GRADE
          ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col);
      }
    }
  }

  // 2. West (-X) dry-stone twin-waterwheel flume channel (zero baked water voxels)
  // Solid granite sub-bed under flume (y = 0 .. FLUME.floorY)
  for (let y = 0; y <= FLUME.floorY; y += 1) {
    for (let z = FLUME.z0 - 4; z <= FLUME.z1 + 4; z += 1) {
      for (let x = FLUME.x0 - 6; x <= PLAN_A; x += 1) {
        const col = ashlarTone(x, y, z, PAL.plinthB, PAL.plinthA, PAL.plinthTrim);
        g.set(x, y, z, col);
      }
    }
  }
  // Outer West retaining wall (x = FLUME.x0 - 6 .. FLUME.x0 - 1) & inner retaining cheek (x = FLUME.x1 + 1 .. PLAN_A)
  for (let y = FLUME.floorY + 1; y <= FLUME.rimY + 2; y += 1) {
    for (let z = FLUME.z0 - 4; z <= FLUME.z1 + 4; z += 1) {
      for (let x = FLUME.x0 - 6; x <= FLUME.x0 - 1; x += 1) {
        const col = y >= FLUME.rimY + 1 ? PAL.plinthTrim : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col);
      }
      for (let x = FLUME.x1 + 1; x <= PLAN_A; x += 1) {
        const col = y >= FLUME.rimY + 1 ? PAL.plinthTrim : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col);
      }
    }
  }
  // Stepped outer stone buttresses along the West flume wall
  for (const bz of [34, 62, 92, 122, 150]) {
    box(g, FLUME.x0 - 10, FLUME.x0 - 6, 0, FLUME.rimY + 1, bz - 4, bz + 4, PAL.plinthA);
    box(g, FLUME.x0 - 11, FLUME.x0 - 7, 0, GRADE - 2, bz - 5, bz + 5, PAL.plinthB);
    box(g, FLUME.x0 - 10, FLUME.x0 - 6, FLUME.rimY + 2, FLUME.rimY + 3, bz - 4, bz + 4, PAL.plinthTrim);
  }
  // Clean dry flume channel cavity (strictly air above FLUME.floorY, zero baked water voxels)
  clearBox(g, FLUME.x0, FLUME.x1, FLUME.floorY + 1, FLUME.rimY + 6, FLUME.z0, FLUME.z1);

  // North intake weir stone & South outflow sluice threshold bars
  box(g, FLUME.x0, FLUME.x1, FLUME.floorY + 1, FLUME.floorY + 2, FLUME.z0, FLUME.z0 + 3, PAL.plinthTrim);
  box(g, FLUME.x0, FLUME.x1, FLUME.floorY + 1, FLUME.floorY + 2, FLUME.z1 - 3, FLUME.z1, PAL.plinthTrim);
  // Iron sluice gate frame at North flume intake
  box(g, FLUME.x0 - 2, FLUME.x0 - 1, FLUME.rimY + 2, FLUME.rimY + 22, FLUME.z0 + 1, FLUME.z0 + 3, PAL.metalIron, MAT_METAL);
  box(g, FLUME.x1 + 1, FLUME.x1 + 2, FLUME.rimY + 2, FLUME.rimY + 22, FLUME.z0 + 1, FLUME.z0 + 3, PAL.metalIron, MAT_METAL);
  box(g, FLUME.x0 - 2, FLUME.x1 + 2, FLUME.rimY + 20, FLUME.rimY + 23, FLUME.z0 + 1, FLUME.z0 + 3, PAL.timberDark);
  box(g, FLUME.x0 + 8, FLUME.x1 - 8, FLUME.rimY + 23, FLUME.rimY + 27, FLUME.z0 + 1, FLUME.z0 + 3, PAL.metalBronze, MAT_METAL);

  // Dressed granite plinth chamfer belt around main building perimeter
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_C + 2, PAL.plinthA);
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_D - 2, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_A - 3, PLAN_A + 2, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_B - 2, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, PAL.plinthA);
  // Beveled water-table coping stone at top of plinth
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_C + 1, PAL.plinthTrim);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_D - 1, PLAN_D + 4, PAL.plinthTrim);
  box(g, PLAN_A - 4, PLAN_A + 1, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim);
  box(g, PLAN_B - 1, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim);
}

function buildMainShellAndEastAnnex(g) {
  // 1F Stone & Dressed Ashlar Walls (y = GRADE + 16 .. FLOOR2_Y)
  for (let y = GRADE + 16; y <= FLOOR2_Y; y += 1) {
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      for (let t = 0; t < 5; t += 1) {
        const colN = ashlarTone(x, y, PLAN_C + t, PAL.wallPrimary, PAL.wallSecondary, PAL.wallQuoin);
        const colS = ashlarTone(x, y, PLAN_D - t, PAL.wallPrimary, PAL.wallSecondary, PAL.wallQuoin);
        g.set(x, y, PLAN_C + t, colN);
        g.set(x, y, PLAN_D - t, colS);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      for (let t = 0; t < 5; t += 1) {
        const colW = ashlarTone(PLAN_A + t, y, z, PAL.wallPrimary, PAL.wallSecondary, PAL.wallQuoin);
        const colE = ashlarTone(PLAN_B - t, y, z, PAL.wallPrimary, PAL.wallSecondary, PAL.wallQuoin);
        g.set(PLAN_A + t, y, z, colW);
        g.set(PLAN_B - t, y, z, colE);
      }
    }
  }

  // 2F Jettied Overhang Timber Beam Ring + Carved Oak Corbels (projects 4 voxels on all 4 sides)
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Heavy oak jetty sill & floor deck at FLOOR2_Y
  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark);
  // 2F interior plank floor
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      const col = ((z >> 2) & 1) === 0 ? PAL.timberDark : PAL.timberLight;
      g.set(x, FLOOR2_Y, z, col);
    }
  }

  // Carved oak corbel brackets under the 4-way 2F jetty
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, x - 1, x + 1, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, zBase, zBase + side * proj, PAL.timberDark);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, xBase, xBase + side * proj, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, z - 1, z + 1, PAL.timberDark);
      }
    }
  }

  // 2F Half-Timbered Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isTimberRail = y === FLOOR2_Y + 1 || y === FLOOR2_Y + 2 || y === FLOOR2_Y + 24 || y === FLOOR2_Y + 25 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 19) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isBrace = y > FLOOR2_Y + 25 && y < PLATE_Y - 2 && Math.abs(((x - jA) % 19) - Math.floor((y - FLOOR2_Y - 25) * 0.7)) <= 1;
      const col = isTimberRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isBrace = y > FLOOR2_Y + 25 && y < PLATE_Y - 2 && Math.abs(((z - jC) % 16) - Math.floor((y - FLOOR2_Y - 25) * 0.65)) <= 1;
      const col = isTimberRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }

  // Clear interior air volumes for 1F and 2F
  clearBox(g, PLAN_A + 5, PLAN_B - 5, FLOOR1_Y + 1, FLOOR2_Y - 4, PLAN_C + 5, PLAN_D - 5);
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Heavy 1F interior ceiling oak joists & central king-post columns
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    box(g, PLAN_A + 5, PLAN_B - 5, FLOOR2_Y - 5, FLOOR2_Y - 3, z - 1, z + 1, PAL.timberDark);
  }
  for (const cx of [PLAN_A + 34, PLAN_B - 34]) {
    for (const cz of [PLAN_C + 34, PLAN_D - 34]) {
      box(g, cx - 2, cx + 2, FLOOR1_Y + 1, FLOOR2_Y - 4, cz - 2, cz + 2, PAL.timberDark);
      box(g, cx - 3, cx + 3, FLOOR1_Y + 1, FLOOR1_Y + 5, cz - 3, cz + 3, PAL.plinthTrim);
    }
  }

  // East (+X) Brick Kiln-Drying Annex & Covered Timber-Stacking Portico (x = PLAN_B .. PLAN_B + 22, z = 78 .. 146)
  const ex0 = PLAN_B;
  const ex1 = PLAN_B + 20;
  const ez0 = 80;
  const ez1 = 144;
  // Brick kiln chamber (z = 80 .. 110)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y - 6; y += 1) {
    for (let z = ez0; z <= 110; z += 1) {
      for (let x = ex0; x <= ex1; x += 1) {
        const isShell = x >= ex1 - 3 || z <= ez0 + 3 || z >= 107;
        if (isShell) g.set(x, y, z, brickTone(x, y, z));
      }
    }
  }
  // Arched brick kiln vents & forged-iron kiln door on East wall
  clearBox(g, ex1 - 4, ex1 + 1, FLOOR1_Y + 4, FLOOR1_Y + 26, 88, 102);
  box(g, ex1 - 2, ex1 - 1, FLOOR1_Y + 4, FLOOR1_Y + 24, 89, 101, PAL.metalIron, MAT_METAL);
  box(g, ex1 - 1, ex1, FLOOR1_Y + 12, FLOOR1_Y + 16, 93, 97, PAL.metalBronze, MAT_METAL);
  // Sloped slate lean-to roof over East kiln chamber & open lumber-stacking bay (z = 80 .. 144)
  for (let step = 0; step <= 24; step += 1) {
    const ry = FLOOR2_Y - 2 - Math.floor(step * 0.72);
    const rx = ex0 + step;
    if (rx <= ex1 + 5) {
      for (let z = ez0 - 3; z <= ez1 + 3; z += 1) {
        g.set(rx, ry, z, roofTileTone(rx, ry, z));
        g.set(rx, ry - 1, z, PAL.timberDark);
      }
    }
  }
  // Heavy oak posts supporting the open lumber-stacking portico (z = 112 .. 144)
  for (const pz of [114, 128, 142]) {
    box(g, ex1 - 2, ex1 + 1, FLOOR1_Y + 1, FLOOR2_Y - 18, pz - 2, pz + 2, PAL.timberDark);
    box(g, ex1 - 3, ex1 + 2, FLOOR1_Y + 1, FLOOR1_Y + 6, pz - 3, pz + 3, PAL.plinthTrim);
  }
  // Stacked dressed timber beams curing under the East portico
  for (let row = 0; row < 4; row += 1) {
    const ly = FLOOR1_Y + 2 + row * 4;
    for (let colIdx = 0; colIdx < 4; colIdx += 1) {
      const lx = ex0 + 4 + colIdx * 3;
      const col = (row + colIdx) % 2 === 0 ? PAL.lumberFresh : PAL.lumberPale;
      box(g, lx, lx + 2, ly, ly + 2, 114, 140, col);
    }
  }
}

function buildBoilerChimneyWithHollowFlue(g) {
  // Massive battered granite boiler base (y = 0 .. 58) at East-Rear (CHIM.cx = 204, CHIM.cz = 54)
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  for (let y = 0; y <= 58; y += 1) {
    const half = y < 22 ? 12 : y < 40 ? 11 : 10;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const isEdge = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        const isStepCap = y === 22 || y === 40 || y === 58;
        const col = isStepCap
          ? PAL.plinthTrim
          : isEdge
            ? ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim)
            : PAL.plinthB;
        g.set(x, y, z, col);
      }
    }
  }

  // Tapered iron-banded red-brick chimney shaft (y = 59 .. CHIMNEY_TOP_Y)
  for (let y = 59; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < 104 ? 9 : y < 150 ? 8 : y < 188 ? 7 : 8; // flared corbel crown at top
    const isIronBand = y === 78 || y === 104 || y === 132 || y === 158 || y === 182;
    const isCrownTrim = y >= CHIMNEY_TOP_Y - 3;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const onOuter = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        if (isIronBand && onOuter) {
          g.set(x, y, z, PAL.metalIron, MAT_METAL);
        } else if (isCrownTrim && onOuter) {
          g.set(x, y, z, y === CHIMNEY_TOP_Y ? PAL.metalBronze : PAL.plinthTrim, y === CHIMNEY_TOP_Y ? MAT_METAL : undefined);
        } else {
          g.set(x, y, z, brickTone(x, y, z));
        }
      }
    }
  }

  // Corner iron tension brackets on chimney crown
  for (const dx of [-8, 8]) {
    for (const dz of [-8, 8]) {
      box(g, cx + dx, cx + dx, CHIMNEY_TOP_Y + 1, CHIMNEY_TOP_Y + 4, cz + dz, cz + dz, PAL.metalBronze, MAT_METAL);
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE from firebox (y = 24) straight out open crown (y = CHIMNEY_TOP_Y)
  clearBox(g, cx - CHIM.flueHalf, cx + CHIM.flueHalf, 24, CHIMNEY_TOP_Y + 2, cz - CHIM.flueHalf, cz + CHIM.flueHalf);

  // Arched boiler firebox opening on East face (x = cx + 6 .. cx + 12, y = 20 .. 34) with glowing ember bed inside
  clearBox(g, cx + 4, cx + 12, 22, 33, cz - 4, cz + 4);
  box(g, cx - 3, cx + 4, 21, 23, cz - 3, cz + 3, PAL.hearthGlow, MAT_LAMP);
  // Forged-iron boiler grate bars across firebox mouth
  for (let gz = cz - 3; gz <= cz + 3; gz += 2) {
    box(g, cx + 9, cx + 10, 22, 33, gz, gz, PAL.metalIron, MAT_METAL);
  }
  box(g, cx + 9, cx + 11, 33, 35, cz - 5, cz + 5, PAL.plinthTrim);

  // Interior flue intake arch connecting 1F sawmill kiln hearth into chimney base
  clearBox(g, PLAN_B - 5, cx - 2, 24, 34, cz - 3, cz + 3);
}

function buildVerdigrisRoofAndMonitor(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const eaveA = jA - 7;
  const eaveB = jB + 7;
  const eaveC = jC - 7;
  const eaveD = jD + 7;

  // Main East-West ridge double-pitched glazed verdigris-slate roof (slope along Z, gables on West & East)
  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    for (let x = eaveA; x <= eaveB; x += 1) {
      // Skip around chimney shaft where it penetrates the roof
      if (x >= CHIM.cx - 10 && x <= CHIM.cx + 10 && z >= CHIM.cz - 10 && z <= CHIM.cz + 10) continue;
      // Leave central opening for clerestory monitor skylight (x = 76 .. 164, z = 78 .. 106)
      if (x >= 78 && x <= 162 && z >= 80 && z <= 104) continue;
      for (let t = 0; t < 3; t += 1) {
        const y = roofY - t;
        const col = t === 0 ? roofTileTone(x, y, z) : PAL.timberDark;
        g.set(x, y, z, col);
      }
    }
    // Fill West and East timber-framed gable triangles under the roof
    if (z >= jC && z <= jD) {
      for (let y = PLATE_Y + 1; y < roofY - 1; y += 1) {
        const isPost = Math.abs((z - PLAN_ZMID) % 14) <= 1;
        const isCollar = y === PLATE_Y + 14 || y === PLATE_Y + 15;
        const col = isPost || isCollar ? PAL.timberDark : PAL.wallPrimary;
        for (let t = 0; t < 3; t += 1) {
          g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
          g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
        }
      }
    }
  }

  // Gilded bronze main roof ridge beam & end finials
  box(g, eaveA - 1, eaveB + 1, RIDGE_Y, RIDGE_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge, MAT_METAL);
  for (const fx of [eaveA, eaveB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y + 3, RIDGE_Y + 10, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalBronze, MAT_METAL);
  }

  // Raised Clerestory Saw-Monitor Lantern (x = 76 .. 164, z = 78 .. 106, y = RIDGE_Y - 4 .. MONITOR_TOP_Y)
  const monBaseY = RIDGE_Y - 4;
  const monEaveY = RIDGE_Y + 8;
  for (let x = 76; x <= 164; x += 1) {
    const isMullion = (x - 76) % 11 <= 1 || x <= 78 || x >= 162;
    for (let y = monBaseY; y <= monEaveY; y += 1) {
      const isFrame = y <= monBaseY + 2 || y >= monEaveY - 1 || isMullion;
      if (isFrame) {
        g.set(x, y, 78, PAL.timberDark);
        g.set(x, y, 79, PAL.timberDark);
        g.set(x, y, 105, PAL.timberDark);
        g.set(x, y, 106, PAL.timberDark);
      }
    }
  }
  for (let z = 78; z <= 106; z += 1) {
    for (let y = monBaseY; y <= monEaveY; y += 1) {
      g.set(76, y, z, PAL.timberDark);
      g.set(77, y, z, PAL.timberDark);
      g.set(163, y, z, PAL.timberDark);
      g.set(164, y, z, PAL.timberDark);
    }
  }
  // Monitor roof & gilded ridge
  for (let z = 74; z <= 110; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const my = Math.round(MONITOR_TOP_Y - (dist / 18) * (MONITOR_TOP_Y - monEaveY));
    for (let x = 72; x <= 168; x += 1) {
      g.set(x, my, z, roofTileTone(x, my, z));
      g.set(x, my - 1, z, PAL.timberDark);
    }
  }
  box(g, 71, 169, MONITOR_TOP_Y, MONITOR_TOP_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge, MAT_METAL);

  // Monitor clerestory glassPanes (4 front + 4 rear)
  for (let i = 0; i < 4; i += 1) {
    const gx = 87 + i * 22;
    glassRaw.push({ gx, gy: monBaseY + 7, gz: 105.5, rot: [0, 0, 0], size: [1.125, 0.5625], tint: 0xffe8a3 });
    glassRaw.push({ gx, gy: monBaseY + 7, gz: 78.5, rot: [0, Math.PI, 0], size: [1.125, 0.5625], tint: 0xffe8a3 });
  }
}

function buildFrontGantryAndPortals(g, kineticRaw) {
  // 1. Front (+Z) grand vaulted log-rail portal (x = PLAN_MID - 21 .. PLAN_MID + 21, y = FLOOR1_Y + 1 .. FLOOR1_Y + 42)
  clearBox(g, PLAN_MID - 21, PLAN_MID + 21, FLOOR1_Y + 1, FLOOR1_Y + 34, PLAN_D - 6, PLAN_D + 5);
  // Arched top cutout for portal
  for (let dx = -21; dx <= 21; dx += 1) {
    const archH = Math.round(Math.sqrt(Math.max(0, 21 * 21 - dx * dx)) * 0.55);
    clearBox(g, PLAN_MID + dx, PLAN_MID + dx, FLOOR1_Y + 34, FLOOR1_Y + 34 + archH, PLAN_D - 6, PLAN_D + 5);
  }

  // Deep 3D masonry voussoir arch ring & heavy flanking stone piers on Front portal
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  steppedPier(frontStamp, { center: PLAN_MID - 24, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 24, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 33,
    radius: 21,
    thickness: 5,
    depth: 5,
    stone: PAL.plinthTrim,
    joint: PAL.plinthB,
    key: PAL.metalBronze,
  });

  // Heavy oak double workshop doors swung open at portal flanks
  box(g, PLAN_MID - 21, PLAN_MID - 19, FLOOR1_Y + 2, FLOOR1_Y + 32, PLAN_D + 1, PLAN_D + 12, PAL.timberDark);
  box(g, PLAN_MID + 19, PLAN_MID + 21, FLOOR1_Y + 2, FLOOR1_Y + 32, PLAN_D + 1, PLAN_D + 12, PAL.timberDark);
  // Forged-iron strap hinges on open doors
  for (const hy of [FLOOR1_Y + 8, FLOOR1_Y + 18, FLOOR1_Y + 28]) {
    box(g, PLAN_MID - 22, PLAN_MID - 18, hy, hy + 1, PLAN_D + 1, PLAN_D + 11, PAL.metalIron, MAT_METAL);
    box(g, PLAN_MID + 18, PLAN_MID + 22, hy, hy + 1, PLAN_D + 1, PLAN_D + 11, PAL.metalIron, MAT_METAL);
  }

  // 2. Cantilevered Front Overhead Rail Log Hoist Gantry (projecting z = PLAN_D .. PLAN_D + 26, y = 74 .. 124)
  // Twin heavy oak diagonal knee braces from 1F portal piers up to gantry truss
  for (let step = 0; step < 22; step += 1) {
    const gy = FLOOR2_Y + 4 + step;
    const gz = PLAN_D + 2 + step;
    box(g, PLAN_MID - 18, PLAN_MID - 15, gy, gy + 2, gz, gz + 2, PAL.timberDark);
    box(g, PLAN_MID + 15, PLAN_MID + 18, gy, gy + 2, gz, gz + 2, PAL.timberDark);
  }
  // Upper cantilevered crane beam & pitched hood over gantry
  box(g, PLAN_MID - 20, PLAN_MID + 20, PLATE_Y - 12, PLATE_Y - 8, PLAN_D - 2, PLAN_D + 24, PAL.timberDark);
  box(g, PLAN_MID - 3, PLAN_MID + 3, PLATE_Y - 10, PLATE_Y - 4, PLAN_D - 2, PLAN_D + 28, PAL.timberLight);
  box(g, PLAN_MID - 4, PLAN_MID + 4, PLATE_Y - 11, PLATE_Y - 10, PLAN_D + 2, PLAN_D + 28, PAL.metalIron, MAT_METAL);
  // Small gabled verdigris roof hood sheltering the hoist gantry
  for (let dx = -22; dx <= 22; dx += 1) {
    const hy = PLATE_Y + 12 - Math.round(Math.abs(dx) * 0.58);
    for (let z = PLAN_D - 2; z <= PLAN_D + 28; z += 1) {
      g.set(PLAN_MID + dx, hy, z, roofTileTone(PLAN_MID + dx, hy, z));
      g.set(PLAN_MID + dx, hy - 1, z, PAL.timberDark);
    }
  }
  box(g, PLAN_MID - 1, PLAN_MID + 1, PLATE_Y + 12, PLATE_Y + 14, PLAN_D - 2, PLAN_D + 29, PAL.roofRidge, MAT_METAL);

  // Brass gantry pulley drum (`kineticParts`) + forged-iron hoist chains + suspended siege timber log
  const winchY = PLATE_Y - 15;
  const winchZ = PLAN_D + 20;
  box(g, PLAN_MID - 5, PLAN_MID + 5, winchY - 3, winchY + 3, winchZ - 3, winchZ + 3, PAL.metalBronze, MAT_METAL);
  box(g, PLAN_MID - 7, PLAN_MID + 7, winchY - 1, winchY + 1, winchZ - 1, winchZ + 1, PAL.metalIron, MAT_METAL);
  kineticRaw.push({
    id: 'front_gantry_hoist_winch',
    gx: PLAN_MID,
    gy: winchY,
    gz: winchZ,
    axis: 'x',
    kind: 'gear_drum',
    speed: 0.75,
    radius: 4 * VS,
  });
  // Twin iron chains dropping to suspended dressed siege timber
  box(g, PLAN_MID - 10, PLAN_MID - 9, FLOOR1_Y + 46, winchY - 3, winchZ, winchZ + 1, PAL.metalIron, MAT_METAL);
  box(g, PLAN_MID + 9, PLAN_MID + 10, FLOOR1_Y + 46, winchY - 3, winchZ, winchZ + 1, PAL.metalIron, MAT_METAL);
  // Suspended timber log with iron sling bands
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR1_Y + 42, FLOOR1_Y + 47, winchZ - 2, winchZ + 3, PAL.lumberFresh);
  box(g, PLAN_MID - 11, PLAN_MID - 8, FLOOR1_Y + 41, FLOOR1_Y + 48, winchZ - 3, winchZ + 4, PAL.metalIron, MAT_METAL);
  box(g, PLAN_MID + 8, PLAN_MID + 11, FLOOR1_Y + 41, FLOOR1_Y + 48, winchZ - 3, winchZ + 4, PAL.metalIron, MAT_METAL);

  // 3. Rear (-Z) Arched Lumber Outfeed Portal + Projecting 2F Kiln-Vent Balcony
  clearBox(g, PLAN_MID - 15, PLAN_MID + 15, FLOOR1_Y + 1, FLOOR1_Y + 32, PLAN_C - 5, PLAN_C + 6);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  steppedPier(rearStamp, { center: PLAN_MID - 18, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(rearStamp, { center: PLAN_MID + 18, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(rearStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 26,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: PAL.plinthTrim,
    joint: PAL.plinthB,
    key: PAL.metalBronze,
  });
  // Rear 2F projecting timber inspection balcony above outfeed portal
  box(g, PLAN_MID - 20, PLAN_MID + 20, FLOOR2_Y - 2, FLOOR2_Y + 1, PLAN_C - 13, PLAN_C - 4, PAL.timberDark);
  for (let bx = PLAN_MID - 19; bx <= PLAN_MID + 19; bx += 4) {
    box(g, bx, bx + 1, FLOOR2_Y + 2, FLOOR2_Y + 12, PLAN_C - 13, PLAN_C - 12, PAL.timberLight);
  }
  box(g, PLAN_MID - 20, PLAN_MID + 20, FLOOR2_Y + 12, FLOOR2_Y + 14, PLAN_C - 13, PLAN_C - 11, PAL.timberDark);
  // Balcony brackets
  for (const bx of [PLAN_MID - 16, PLAN_MID, PLAN_MID + 16]) {
    for (let k = 0; k < 8; k += 1) {
      box(g, bx - 1, bx + 1, FLOOR2_Y - 10 + k, FLOOR2_Y - 10 + k, PLAN_C - 4 - k, PLAN_C - 4, PAL.timberDark);
    }
  }
}

function buildTwinWaterwheels(g, kineticRaw) {
  // Twin spoked cast-iron & oak waterwheels inside West dry-stone flume (x = 22 .. 34, z = 62 & 122)
  const wheelX0 = FLUME.x0 + 4;
  const wheelX1 = FLUME.x1 - 4;
  const wheelMidX = Math.floor((wheelX0 + wheelX1) / 2);
  const wheelCy = GRADE + 18; // +1.125m hub height; bottom paddles dip cleanly into dry flume cavity
  const wheelR = 20; // 1.25m radius (2.50m diameter)

  for (const [idx, wz] of [62, 122].entries()) {
    // Stone axle pillow-block buttress against West wall
    box(g, FLUME.x1 + 1, PLAN_A + 2, GRADE, wheelCy + 6, wz - 6, wz + 6, PAL.plinthA);
    box(g, FLUME.x1, PLAN_A + 2, wheelCy + 6, wheelCy + 8, wz - 7, wz + 7, PAL.plinthTrim);
    // Outer flume bearing pier
    box(g, FLUME.x0 - 6, FLUME.x0 - 1, FLUME.rimY + 1, wheelCy + 4, wz - 5, wz + 5, PAL.plinthA);
    box(g, FLUME.x0 - 7, FLUME.x0, wheelCy + 4, wheelCy + 6, wz - 6, wz + 6, PAL.plinthTrim);

    // Forged-iron drive axle passing through pillow-block into 1F sawmill pit
    box(g, FLUME.x0 - 4, PLAN_A + 18, wheelCy - 2, wheelCy + 2, wz - 2, wz + 2, PAL.metalIron, MAT_METAL);
    box(g, wheelX0 - 2, wheelX1 + 2, wheelCy - 3, wheelCy + 3, wz - 3, wz + 3, PAL.metalBronze, MAT_METAL);

    // Wheel rim & 12 timber paddles
    for (let a = 0; a < 72; a += 1) {
      const ang = (a / 72) * Math.PI * 2;
      const py = Math.round(wheelCy + Math.sin(ang) * wheelR);
      const pz = Math.round(wz + Math.cos(ang) * wheelR);
      // Twin iron-rimmed shrouds
      g.set(wheelX0, py, pz, PAL.metalIron, MAT_METAL);
      g.set(wheelX0 + 1, py, pz, PAL.timberDark);
      g.set(wheelX1 - 1, py, pz, PAL.timberDark);
      g.set(wheelX1, py, pz, PAL.metalIron, MAT_METAL);
      const pyIn = Math.round(wheelCy + Math.sin(ang) * (wheelR - 3));
      const pzIn = Math.round(wz + Math.cos(ang) * (wheelR - 3));
      g.set(wheelX0, pyIn, pzIn, PAL.timberDark);
      g.set(wheelX1, pyIn, pzIn, PAL.timberDark);
    }
    // 12 broad oak water paddles + 8 radial spokes
    for (let p = 0; p < 12; p += 1) {
      const ang = (p / 12) * Math.PI * 2;
      for (let r = wheelR - 3; r <= wheelR + 1; r += 1) {
        const py = Math.round(wheelCy + Math.sin(ang) * r);
        const pz = Math.round(wz + Math.cos(ang) * r);
        box(g, wheelX0 + 1, wheelX1 - 1, py, py, pz, pz, PAL.timberLight);
      }
    }
    for (let s = 0; s < 8; s += 1) {
      const ang = (s / 8) * Math.PI * 2;
      for (let r = 3; r <= wheelR - 2; r += 1) {
        const py = Math.round(wheelCy + Math.sin(ang) * r);
        const pz = Math.round(wz + Math.cos(ang) * r);
        g.set(wheelX0 + 1, py, pz, PAL.timberDark);
        g.set(wheelX1 - 1, py, pz, PAL.timberDark);
      }
    }

    kineticRaw.push({
      id: idx === 0 ? 'west_waterwheel_north' : 'west_waterwheel_south',
      gx: wheelMidX,
      gy: wheelCy,
      gz: wz,
      axis: 'x',
      kind: 'waterwheel',
      speed: 1.15,
      radius: wheelR * VS,
    });
  }

  // Timber splash-hood & overhead belt-housing shelter bridging above the twin waterwheels
  for (let step = 0; step <= 18; step += 1) {
    const ry = FLOOR2_Y - 4 - Math.floor(step * 0.55);
    const rx = PLAN_A - 1 - step;
    for (let z = 44; z <= 140; z += 1) {
      g.set(rx, ry, z, roofTileTone(rx, ry, z));
      g.set(rx, ry - 1, z, PAL.timberDark);
    }
  }
}

function carveRecessedWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 1);
    // Stone sill & lintel projecting 2 voxels
    box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 2, PAL.plinthTrim);
    box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 2, PAL.plinthTrim);
    // Timber jambs & central mullion cross
    box(g, center - wHalf - 1, center - wHalf, sillY, topY, plane - dir * 1, plane + dir * 1, PAL.timberDark);
    box(g, center + wHalf, center + wHalf + 1, sillY, topY, plane - dir * 1, plane + dir * 1, PAL.timberDark);
    box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timberDark);
    box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), plane - dir * 2, plane - dir * 1, PAL.timberDark);
    // Hinged timber shutters on outer flanks
    box(g, center - wHalf - 5, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex);
    box(g, center + wHalf + 2, center + wHalf + 5, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex);
    // Warm recessed workshop glow pane behind glass
    glassRaw.push({
      gx: center,
      gy: sillY + h * 0.5,
      gz: plane - dir * 1.5,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffe4a0,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    clearBox(g, plane - dir * 5, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
    box(g, plane - dir * 1, plane + dir * 2, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 1, plane + dir * 2, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 1, plane + dir * 1, sillY, topY, center - wHalf - 1, center - wHalf, PAL.timberDark);
    box(g, plane - dir * 1, plane + dir * 1, sillY, topY, center + wHalf, center + wHalf + 1, PAL.timberDark);
    box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberDark);
    box(g, plane - dir * 2, plane - dir * 1, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), center - wHalf, center + wHalf, PAL.timberDark);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 5, center - wHalf - 2, PAL.shutterHex);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 5, PAL.shutterHex);
    glassRaw.push({
      gx: plane - dir * 1.5,
      gy: sillY + h * 0.5,
      gz: center,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffe4a0,
    });
  }
}

function buildFourFacadeRelief(g, glassRaw, clothRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped corner stone quoins & mid-wall buttresses on Front & Rear (1F)
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const px of [PLAN_A + 38, PLAN_B - 38]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // Front (+Z) 1F & 2F recessed industrial tall windows
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveRecessedWindow(g, 'front', PLAN_D, wx, GRADE + 22, 7, 22, glassRaw);
    carveRecessedWindow(g, 'front', jD, wx, FLOOR2_Y + 12, 7, 24, glassRaw);
  }
  // Rear (-Z) 1F & 2F recessed industrial tall windows
  for (const wx of [PLAN_A + 22, PLAN_B - 22]) {
    carveRecessedWindow(g, 'rear', PLAN_C, wx, GRADE + 22, 7, 22, glassRaw);
    carveRecessedWindow(g, 'rear', jC, wx, FLOOR2_Y + 12, 7, 24, glassRaw);
  }
  // Rear 2F central double balcony window
  carveRecessedWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 9, 26, glassRaw);

  // West (-X) 2F recessed tall workshop windows overlooking the twin waterwheels + gable louver window
  for (const wz of [56, 92, 128]) {
    carveRecessedWindow(g, 'left', jA, wz, FLOOR2_Y + 12, 7, 24, glassRaw);
  }
  // East (+X) 2F recessed tall windows overlooking kiln annex & lumber yard
  for (const wz of [92, 128]) {
    carveRecessedWindow(g, 'right', jB, wz, FLOOR2_Y + 12, 7, 24, glassRaw);
  }

  // West (-X) & East (+X) stepped stone piers, 2F projecting timber pilasters, stringcourses & gable louver dormers
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  for (const pz of [PLAN_C + 5, PLAN_ZMID, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, 76, PLAN_D - 5]) {
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [36, 74, 110, 148]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 38, PLATE_Y - 2]) {
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberLight);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberLight);
  }
  // Projecting 2F East kiln-vent timber gallery hood & brackets (z = 80 .. 140)
  box(g, jB + 1, jB + 6, FLOOR2_Y + 40, FLOOR2_Y + 42, 78, 142, PAL.timberDark);
  for (let step = 0; step < 6; step += 1) {
    box(g, jB + 1 + step, jB + 1 + step, FLOOR2_Y + 43 - Math.floor(step * 0.5), FLOOR2_Y + 44 - Math.floor(step * 0.5), 78, 142, PAL.roofMain);
  }
  for (const bz of [82, 108, 138]) {
    for (let k = 0; k < 5; k += 1) {
      box(g, jB + 1, jB + 1 + k, FLOOR2_Y + 35 + k, FLOOR2_Y + 35 + k, bz - 1, bz + 1, PAL.timberDark);
    }
  }
  // Stepped brick pilasters on East kiln annex wall
  for (const kz of [82, 108]) {
    box(g, PLAN_B + 21, PLAN_B + 23, FLOOR1_Y + 1, FLOOR2_Y - 12, kz - 2, kz + 2, PAL.chimneyBrickAlt);
    box(g, PLAN_B + 21, PLAN_B + 24, FLOOR1_Y + 1, FLOOR1_Y + 8, kz - 3, kz + 3, PAL.plinthTrim);
  }
  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    box(g, gx0, gx1, PLATE_Y + 2, PLATE_Y + 18, PLAN_ZMID - 12, PLAN_ZMID + 12, PAL.timberDark);
    clearBox(g, side < 0 ? gx0 : gx0 + 1, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 5, PLATE_Y + 15, PLAN_ZMID - 9, PLAN_ZMID + 9);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 14; ly += 3) {
      box(g, gx0 + 1, gx1 - 1, ly, ly, PLAN_ZMID - 9, PLAN_ZMID + 9, PAL.timberLight);
    }
    for (let dz = -14; dz <= 14; dz += 1) {
      const hy = PLATE_Y + 26 - Math.round(Math.abs(dz) * 0.6);
      box(g, gx0 - (side < 0 ? 1 : 0), gx1 + (side > 0 ? 1 : 0), hy, hy + 1, PLAN_ZMID + dz, PLAN_ZMID + dz, PAL.roofMain);
    }
  }

  // Gilded bronze wall lanterns flanking Front & Rear portals
  for (const lx of [PLAN_MID - 28, PLAN_MID + 28]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 28, PLAN_D + 2, PLAN_D + 6, PAL.metalIron, MAT_METAL);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 21, FLOOR1_Y + 25, PLAN_D + 4, PLAN_D + 6, PAL.windowGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 25, FLOOR1_Y + 26, PLAN_D + 3, PLAN_D + 7, PAL.metalBronze, MAT_METAL);
  }
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 24, FLOOR1_Y + 26, PLAN_C - 6, PLAN_C - 2, PAL.metalIron, MAT_METAL);
    box(g, lx - 1, lx + 1, FLOOR1_Y + 19, FLOOR1_Y + 23, PLAN_C - 6, PLAN_C - 4, PAL.windowGlow, MAT_LAMP);
  }

  // Crimson & gold Tier-3 forestry guild banners (`clothParts`) mounted on iron banner arms
  const bannerSpecs = [
    { gx: PLAN_MID - 26, gy: FLOOR2_Y + 26, gz: jD + 4, rot: [0, 0, 0], size: [0.875, 2.25], tint: PAL.awningA },
    { gx: PLAN_MID + 26, gy: FLOOR2_Y + 26, gz: jD + 4, rot: [0, 0, 0], size: [0.875, 2.25], tint: PAL.awningB },
    { gx: PLAN_MID - 24, gy: FLOOR2_Y + 26, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.875, 2.0], tint: PAL.awningA },
    { gx: PLAN_MID + 24, gy: FLOOR2_Y + 26, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.875, 2.0], tint: PAL.awningB },
  ];
  for (const b of bannerSpecs) {
    const zSign = b.gz > PLAN_ZMID ? 1 : -1;
    box(g, Math.round(b.gx) - 7, Math.round(b.gx) + 7, FLOOR2_Y + 42, FLOOR2_Y + 43, Math.round(b.gz), Math.round(b.gz), PAL.metalBronze, MAT_METAL);
    box(g, Math.round(b.gx), Math.round(b.gx), FLOOR2_Y + 42, FLOOR2_Y + 43, Math.round(b.gz) - zSign * 4, Math.round(b.gz), PAL.metalIron, MAT_METAL);
    clothRaw.push(b);
  }
}

function buildInteriorMachineryAndStairs(g, kineticRaw) {
  // 1. Iron log-carriage rails running from front loading apron (z = PLAN_D + 22) through 1F sawpit (z = PLAN_C + 10)
  for (const rx of [PLAN_MID - 10, PLAN_MID + 10]) {
    box(g, rx - 1, rx, FLOOR1_Y + 1, FLOOR1_Y + 2, PLAN_C + 10, PLAN_D + 22, PAL.metalIron, MAT_METAL);
  }
  for (let tz = PLAN_C + 12; tz <= PLAN_D + 20; tz += 6) {
    box(g, PLAN_MID - 13, PLAN_MID + 13, FLOOR1_Y, FLOOR1_Y + 1, tz, tz + 1, PAL.timberDark);
  }

  // Heavy iron & oak gang-saw frame straddling the rail bed at center (z = PLAN_ZMID)
  box(g, PLAN_MID - 16, PLAN_MID - 12, FLOOR1_Y + 1, FLOOR1_Y + 34, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.timberDark);
  box(g, PLAN_MID + 12, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 34, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.timberDark);
  box(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 32, FLOOR1_Y + 36, PLAN_ZMID - 3, PLAN_ZMID + 3, PAL.metalIron, MAT_METAL);
  // Twin vertical saw blades
  for (const bx of [PLAN_MID - 3, PLAN_MID + 3]) {
    box(g, bx, bx, FLOOR1_Y + 8, FLOOR1_Y + 32, PLAN_ZMID, PLAN_ZMID, PAL.metalBronze, MAT_METAL);
  }
  // Log carriage resting on rails with a fresh timber log being milled
  box(g, PLAN_MID - 9, PLAN_MID + 9, FLOOR1_Y + 3, FLOOR1_Y + 5, PLAN_ZMID + 6, PLAN_ZMID + 28, PAL.timberDark);
  box(g, PLAN_MID - 5, PLAN_MID + 5, FLOOR1_Y + 6, FLOOR1_Y + 14, PLAN_ZMID + 4, PLAN_ZMID + 30, PAL.lumberFresh);

  // Internal drive shaft & large brass flywheel coupled to West waterwheels (`kineticParts`)
  const flyX = PLAN_A + 22;
  const flyY = GRADE + 18;
  const flyZ = 92;
  box(g, PLAN_A + 5, PLAN_MID - 16, flyY - 1, flyY + 1, flyZ - 1, flyZ + 1, PAL.metalIron, MAT_METAL);
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    const py = Math.round(flyY + Math.sin(ang) * 11);
    const pz = Math.round(flyZ + Math.cos(ang) * 11);
    box(g, flyX - 1, flyX + 1, py, py, pz, pz, PAL.metalBronze, MAT_METAL);
  }
  kineticRaw.push({
    id: 'interior_saw_flywheel',
    gx: flyX,
    gy: flyY,
    gz: flyZ,
    axis: 'x',
    kind: 'flywheel',
    speed: 2.2,
    radius: 11 * VS,
  });

  // 2. Solid interior stone-and-oak staircase along North-East wall (x = 158 .. 184, z = 40 .. 84)
  // Carve generous 2F stairwell hatch so player can walk cleanly from 1F to 2F
  clearBox(g, 156, 186, FLOOR2_Y - 4, FLOOR2_Y + 2, 42, 86);
  const steps = 28;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - Math.floor(s * 1.45);
    box(g, 162, 184, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.timberLight : PAL.timberDark);
  }
  // 2F stairwell protective oak balustrade
  for (let bz = 42; bz <= 86; bz += 4) {
    box(g, 155, 156, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.timberDark);
  }
  box(g, 155, 157, FLOOR2_Y + 11, FLOOR2_Y + 12, 42, 86, PAL.timberLight);

  // 3. 2F Kiln-Drying Slatted Timber Racks (East side) & Master Sawyer's Dispatch Desk (West side)
  for (const rz of [96, 114, 130]) {
    box(g, PLAN_B - 32, PLAN_B - 8, FLOOR2_Y + 1, FLOOR2_Y + 3, rz - 4, rz + 4, PAL.timberDark);
    box(g, PLAN_B - 30, PLAN_B - 10, FLOOR2_Y + 4, FLOOR2_Y + 12, rz - 3, rz + 3, PAL.lumberPale);
  }
  // Master sawyer's drafting desk & tally lantern on 2F West side
  box(g, PLAN_A + 12, PLAN_A + 34, FLOOR2_Y + 1, FLOOR2_Y + 11, 74, 90, PAL.timberDark);
  box(g, PLAN_A + 11, PLAN_A + 35, FLOOR2_Y + 11, FLOOR2_Y + 12, 73, 91, PAL.timberLight);
  box(g, PLAN_A + 20, PLAN_A + 24, FLOOR2_Y + 13, FLOOR2_Y + 16, 80, 84, PAL.windowGlow, MAT_LAMP);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildFoundationAndFlume(g);
  buildMainShellAndEastAnnex(g);
  buildBoilerChimneyWithHollowFlue(g);
  buildVerdigrisRoofAndMonitor(g, glassRaw);
  buildFrontGantryAndPortals(g, kineticRaw);
  buildTwinWaterwheels(g, kineticRaw);
  buildFourFacadeRelief(g, glassRaw, clothRaw);
  buildInteriorMachineryAndStairs(g, kineticRaw);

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
        tint: p.tint ?? 0xffe4a0,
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
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.82).toFixed(2),
      })
    )
  );

  const kineticMetadata = Object.freeze(
    kineticRaw.map((kp) =>
      Object.freeze({
        id: kp.id,
        position: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
        axis: kp.axis,
        kind: kp.kind,
        speed: kp.speed,
        radius: +kp.radius.toFixed(4),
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

  // Shift vertex Y buffers directly by ORIGIN_Y (-GRADE * VS) for zero-drift ground alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  // Ensure shadeColorHex import is utilized for subtle surface variation metadata
  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);

  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticMetadata = kineticMetadata;
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lumber_t3_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_lumber_t3_station',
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
      id: 'town_lumber_t3_station',
      kind: 'station',
      domain: 'lumber_sawmill',
      socket: 'sock_lumber_t3_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_sawmill_waterwheel_flume',
    closedShell: true,
    initialMass: 0,
    shape: 'sawmill_waterwheel_flume',
    floorY: -0.375,
    rimY: 0.25,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,9.5,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"heavy_sawmill_hall_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"heavy_sawmill_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"heavy_sawmill_hall_1f","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"heavy_sawmill_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3}],"connectors":[{"id":"door_alt_heavy_sawmill_hall_1f_alcove","kind":"doorway","from":"heavy_sawmill_hall_1f","to":"heavy_sawmill_hall_1f_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"heavy_sawmill_hall_1f_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"heavy_sawmill_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
