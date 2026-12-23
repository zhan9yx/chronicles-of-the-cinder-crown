/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_waterwheel_furnace_arch.js
 * LA11 Batch A Seat 2 Dedicated Mastercraft Architecture Module:
 * `c9_cap_iv_waterwheel_furnace_arch` (Waterwheel Bellows Furnace Arch / 水力熔炉门)
 *
 * Signature Ironvein Royal Hold Industrial Gatehouse & Tectonic Systems:
 *  1. Deep Grounded Granite Pier Foundations & Recessed Stone Raceways: 16-cell (-1.00m) solid
 *     dark-granite foundation skirt beneath twin gate piers, paved central roadbed, and two clean
 *     recessed masonry waterwheel raceway troughs (zero baked water voxels; exact trough floor/rim
 *     coordinates exported in `waterRacewayMeta` for procedural water coupling).
 *  2. Monumental Cross-Canal Triumphal Furnace Arch: passable 3.50m x 3.875m vaulted granite
 *     through-passage with deep 3D voussoir rings on both Front and Rear facades, raised iron
 *     portcullis teeth, transverse interior masonry ribs, and arched portals into twin 1F bellows
 *     and smelting furnace chambers.
 *  3. Twin Cast-Iron & Timber-Paddle Drive Waterwheels (`kineticParts`): 3.25m diameter spoked
 *     wheels mounted inside West and East stone raceways with forged-iron drive axles entering
 *     1F masonry pillow-blocks, linked to upper 2F bellows crank gears.
 *  4. Twin Iron-Banded Blast-Furnace Chimney Towers with Continuous Hollow Flues: true unobstructed
 *     hollow masonry smoke flues rising from 1F furnace/hearth intakes through 2F and copper-tiled
 *     gable roof to open flared cast-iron chimney mouths at +12.375m.
 *  5. Four-Facade True 3D Masonry Relief & Passable 2F Mechanical Gallery: stepped piers, corbelled
 *     cornices, recessed copper-framed arched windows (`glassPanes`), crimson Ironvein war banners
 *     (`clothParts`), twin interior stone staircases rising from 1F to the full-span 2F hydraulic
 *     transmission gallery, and rooftop copper fire-cauldrons.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_waterwheel_furnace_arch';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 248;
const DIM_Y = 220;
const DIM_Z = 180;

const PLAN_A = 44;
const PLAN_B = 204;
const PLAN_C = 32;
const PLAN_D = 148;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 124
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 90

const FLOOR2_Y = 82; // 4.125m above ground (over 3.875m arch crown)
const PLATE_Y = 138; // 7.625m eave plate
const RIDGE_Y = 168; // 9.50m copper gable ridge
const CHIMNEY_TOP_Y = 214; // 12.375m twin furnace chimney crown

// Recessed stone waterwheel raceways (clean dry masonry channels; zero baked water voxels)
const WEST_TROUGH = Object.freeze({ x0: 16, x1: 38, z0: 18, z1: 162, floorY: 10, rimY: 20 });
const EAST_TROUGH = Object.freeze({ x0: 210, x1: 232, z0: 18, z1: 162, floorY: 10, rimY: 20 });

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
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

const waterRacewayMeta = Object.freeze({
  bakedWaterVoxels: false,
  channels: Object.freeze([
    Object.freeze({
      id: 'west_waterwheel_raceway',
      minX: toLocalX(WEST_TROUGH.x0),
      maxX: toLocalX(WEST_TROUGH.x1 + 1),
      minZ: toLocalZ(WEST_TROUGH.z0),
      maxZ: toLocalZ(WEST_TROUGH.z1 + 1),
      floorY: toLocalY(WEST_TROUGH.floorY),
      rimY: toLocalY(WEST_TROUGH.rimY),
      suggestedWaterSurfaceY: toLocalY(WEST_TROUGH.floorY + 6),
      flowAxis: '+z',
    }),
    Object.freeze({
      id: 'east_waterwheel_raceway',
      minX: toLocalX(EAST_TROUGH.x0),
      maxX: toLocalX(EAST_TROUGH.x1 + 1),
      minZ: toLocalZ(EAST_TROUGH.z0),
      maxZ: toLocalZ(EAST_TROUGH.z1 + 1),
      floorY: toLocalY(EAST_TROUGH.floorY),
      rimY: toLocalY(EAST_TROUGH.rimY),
      suggestedWaterSurfaceY: toLocalY(EAST_TROUGH.floorY + 6),
      flowAxis: '+z',
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '水力熔炉门',
  nameEn: 'Waterwheel Bellows Furnace Arch',
  capitalKey: 'ironvein',
  buildingRole: 'furnace_archway',
  throughPassage: true,
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: PLATE_Y,
  ridgeY: RIDGE_Y,
  chimneyTopY: CHIMNEY_TOP_Y,
  minY: ORIGIN_Y,
  doorW: 56 / 16,
  doorH: 62 / 16,
  waterRacewayMeta,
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
    const bandY = Math.floor(y / 22);
    const blk = Math.floor((x + (bandY & 1) * 12) / 24) + Math.floor(z / 24);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 22) + Math.floor(x / 24) + Math.floor(z / 24)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 24) + Math.floor(z / 22) + course) & 1];
  };
}

function makeMaterials() {
  return {
    graniteDeep: paint('ashlar', 0x282626), // deep_granite_plinth
    graniteMid: paint('ashlar', 0x474341), // structural_granite
    graniteWarm: paint('ashlar', 0x5c5652), // warm_dressed_granite
    graniteTrim: paint('ashlar', 0x766f68), // carved_granite_trim
    graniteLight: paint('ashlar', 0x8e857b), // light_granite_voussoir
    graniteFloor: paint('ashlar', 0x423e3c), // paved_granite_roadbed
    troughStone: paint('ashlar', 0x363434), // dry_raceway_masonry
    sootBrick: paint('ashlar', 0x2d2929), // blast_furnace_soot_brick
    copperRoof: paint('tile', 0x8c4b32), // riveted_copper_roof_tile
    copperTrim: paint('metal', 0xa8613d), // copper_flashing_trim
    brassMetal: paint('metal', 0xb88f46), // cast_brass_gearwork
    ironDark: paint('metal', 0x363a42), // forged_iron
    ironLight: paint('metal', 0x525864), // brushed_iron
    timberDark: paint('timber', 0x463020), // waterwheel_oak_timber
    timberMid: paint('timber', 0x63452e), // paddle_larch_timber
    emberCore: paint('glaze', 0xff9a38), // furnace_ember_core
    emberBright: paint('glaze', 0xffc664), // furnace_ember_bright
    bannerRed: 0x9b2d22,
    bannerCopper: 0xb64a2a,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

/* ============================================================================
 * 1. Grounded Granite Foundation, Roadbed & Clean Recessed Waterwheel Raceways
 * ========================================================================== */

function buildFoundationAndRaceways(g, m) {
  // Deep solid plinth beneath main gatehouse & twin piers (y = 0..GRADE)
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 6, PLAN_B + 4, GRADE - 2, PLAN_D + 6, m.graniteDeep);
  fillBox(g, PLAN_A - 2, GRADE - 1, PLAN_C - 4, PLAN_B + 2, GRADE, PLAN_D + 4, m.graniteFloor);

  // Dressed granite curb strips flanking the central paved archway roadbed
  fillBox(g, 92, GRADE, PLAN_C - 4, 96, GRADE + 2, PLAN_D + 4, m.graniteTrim);
  fillBox(g, 152, GRADE, PLAN_C - 4, 156, GRADE + 2, PLAN_D + 4, m.graniteTrim);

  // Twin recessed masonry waterwheel raceways (West & East flanks, ZERO baked water voxels)
  for (const [side, tr] of [['west', WEST_TROUGH], ['east', EAST_TROUGH]]) {
    const outerWallX0 = side === 'west' ? tr.x0 - 6 : tr.x1 + 1;
    const outerWallX1 = side === 'west' ? tr.x0 - 1 : tr.x1 + 6;
    const innerWallX0 = side === 'west' ? tr.x1 + 1 : tr.x0 - 6;
    const innerWallX1 = side === 'west' ? tr.x1 + 6 : tr.x0 - 1;

    // Solid grounded stone bed from y=0 up to trough floorY (100% solid below floor)
    // Buried subterranean trough bed skirt merges cleanly; exposed top keeps 1-voxel paint()
    fillBox(g, outerWallX0, 0, tr.z0 - 4, innerWallX1, tr.floorY - 2, tr.z1 + 4, 0x282626);
    fillBox(g, outerWallX0, tr.floorY - 1, tr.z0 - 4, innerWallX1, tr.floorY, tr.z1 + 4, m.graniteDeep);
    // Clean dressed stone floor pavers at trough floorY
    fillBox(g, tr.x0, tr.floorY - 1, tr.z0, tr.x1, tr.floorY, tr.z1, m.troughStone);
    // Stepped stone chute ribs along trough floor (dry masonry baffles, no water voxels)
    for (let rz = tr.z0 + 12; rz <= tr.z1 - 12; rz += 24) {
      fillBox(g, tr.x0 + 1, tr.floorY + 1, rz, tr.x1 - 1, tr.floorY + 1, rz + 2, m.graniteDeep);
    }

    // Outer & inner masonry raceway retaining walls rising from floorY to rimY
    fillBox(g, outerWallX0, tr.floorY, tr.z0 - 4, outerWallX1, tr.rimY, tr.z1 + 4, m.graniteMid);
    fillBox(g, outerWallX0 - 1, tr.rimY + 1, tr.z0 - 4, outerWallX1 + 1, tr.rimY + 2, tr.z1 + 4, m.graniteTrim);
    fillBox(g, innerWallX0, tr.floorY, tr.z0 - 4, innerWallX1, tr.rimY + 2, tr.z1 + 4, m.graniteMid);

    // Sluice-gate stone piers & iron windlass crossbars at North and South channel ends
    for (const sz of [tr.z0 - 4, tr.z1 - 2]) {
      fillBox(g, outerWallX0 - 1, tr.rimY + 2, sz, outerWallX1 + 1, tr.rimY + 18, sz + 6, m.graniteWarm);
      fillBox(g, outerWallX0 - 2, tr.rimY + 18, sz - 1, outerWallX1 + 2, tr.rimY + 20, sz + 7, m.graniteTrim);
      fillBox(g, innerWallX0, tr.rimY + 2, sz, innerWallX1, tr.rimY + 18, sz + 6, m.graniteWarm);
      // Iron sluice crossbeam spanning the dry raceway opening high above channel
      fillBox(g, outerWallX1, tr.rimY + 14, sz + 2, innerWallX0, tr.rimY + 17, sz + 4, m.ironDark, MAT_METAL);
    }

    // Heavy masonry axle pillow-block pier on outer retaining wall at mid-raceway (z = PLAN_ZMID)
    fillBox(g, outerWallX0 - 2, tr.rimY, PLAN_ZMID - 12, outerWallX1 + 2, 46, PLAN_ZMID + 12, m.graniteWarm);
    fillBox(g, outerWallX0 - 3, 46, PLAN_ZMID - 13, outerWallX1 + 3, 49, PLAN_ZMID + 13, m.graniteTrim);
    // Cast-iron bearing cap on outer pillow-block
    fillBox(g, outerWallX0 + 1, 40, PLAN_ZMID - 6, outerWallX1 + 1, 50, PLAN_ZMID + 6, m.ironDark, MAT_METAL);

    // Explicitly guarantee trough air cavity is 100% empty above floorY
    clearBox(g, tr.x0, tr.floorY + 1, tr.z0, tr.x1, tr.rimY + 8, tr.z1);
  }
}

/* ============================================================================
 * 2. Monumental Gatehouse Shell, Vaulted Through-Passage & 2F Mechanical Gallery
 * ========================================================================== */

function buildMainGatehouseShell(g, m) {
  const wallT = 6;

  // Main exterior masonry walls from GRADE to PLATE_Y (hollow interior)
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_B, PLATE_Y, PLAN_C + wallT - 1, m.graniteMid);
  fillBox(g, PLAN_A, GRADE, PLAN_D - wallT + 1, PLAN_B, PLATE_Y, PLAN_D, m.graniteMid);
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_A + wallT - 1, PLATE_Y, PLAN_D, m.graniteMid);
  fillBox(g, PLAN_B - wallT + 1, GRADE, PLAN_C, PLAN_B, PLATE_Y, PLAN_D, m.graniteMid);

  // Twin internal pier partition walls flanking the central triumphal through-passage (1F only)
  // West pier wall x = 90..95, East pier wall x = 153..158
  fillBox(g, 90, GRADE, PLAN_C + wallT, 95, FLOOR2_Y, PLAN_D - wallT, m.graniteWarm);
  fillBox(g, 153, GRADE, PLAN_C + wallT, 158, FLOOR2_Y, PLAN_D - wallT, m.graniteWarm);

  // Ground-floor interior floors inside West Bellows Room & East Furnace Room
  fillBox(g, PLAN_A + wallT, GRADE - 1, PLAN_C + wallT, 89, GRADE, PLAN_D - wallT, m.graniteFloor);
  fillBox(g, 159, GRADE - 1, PLAN_C + wallT, PLAN_B - wallT, GRADE, PLAN_D - wallT, m.graniteFloor);

  // Full-span 2F stone floor slab over both chambers and the vaulted archway (y = FLOOR2_Y..FLOOR2_Y+3)
  // Uniform ceiling underside merges cleanly while walkable 2F top uses 1-voxel paint()
  fillBox(g, PLAN_A + 2, FLOOR2_Y, PLAN_C + 2, PLAN_B - 2, FLOOR2_Y, PLAN_D - 2, 0x423e3c);
  fillBox(g, PLAN_A + 2, FLOOR2_Y + 1, PLAN_C + 2, PLAN_B - 2, FLOOR2_Y + 3, PLAN_D - 2, m.graniteFloor);

  // Carve central vaulted triumphal through-passage (x = 96..152, clear width 56 = 3.50m, crown y = 78 = 3.875m)
  const archHalf = 28;
  const springY = 50;
  for (let z = PLAN_C - 2; z <= PLAN_D + 2; z += 1) {
    clearBox(g, PLAN_MID - archHalf, GRADE + 1, z, PLAN_MID + archHalf, springY, z);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, PLAN_MID - dxMax, y, z, PLAN_MID + dxMax, y, z);
    }
  }

  // Interior transverse granite vault ribs inside the through-passage
  for (const rz of [54, 78, 102, 126]) {
    for (let dy = 0; dy <= archHalf; dy += 1) {
      const y = springY + dy;
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      for (const sx of [-1, 1]) {
        const rx = PLAN_MID + sx * Math.max(0, dxMax - 1);
        fillBox(g, rx, y, rz - 1, rx + sx * 1, y, rz + 1, m.graniteTrim);
      }
    }
    fillBox(g, 96, GRADE + 1, rz - 1, 97, springY, rz + 1, m.graniteTrim);
    fillBox(g, 151, GRADE + 1, rz - 1, 152, springY, rz + 1, m.graniteTrim);
  }

  // Raised cast-iron portcullis grate tucked beneath Front & Rear arch crowns (clear headroom >= 3.25m)
  for (const pz of [PLAN_C + 2, PLAN_D - 2]) {
    fillBox(g, PLAN_MID - 22, 68, pz, PLAN_MID + 22, 70, pz, m.ironDark, MAT_METAL);
    for (let px = PLAN_MID - 20; px <= PLAN_MID + 20; px += 8) {
      fillBox(g, px, 64, pz, px + 1, 76, pz, m.ironDark, MAT_METAL);
    }
  }

  // Arched interior doorways from central through-passage into West Bellows Room & East Furnace Room
  for (const [dx0, dx1] of [[89, 96], [152, 159]]) {
    clearBox(g, dx0, GRADE + 1, 78, dx1, 52, 102);
    for (let dy = 1; dy <= 10; dy += 1) {
      const dzMax = Math.floor(Math.sqrt(Math.max(0, 12 * 12 - dy * dy)));
      clearBox(g, dx0, 52 + dy, 90 - dzMax, dx1, 52 + dy, 90 + dzMax);
    }
    fillBox(g, dx0, GRADE + 1, 76, dx1, 54, 77, m.graniteTrim);
    fillBox(g, dx0, GRADE + 1, 103, dx1, 54, 104, m.graniteTrim);
  }

  // Heavy horizontal masonry stringcourses & corbelled cornices wrapping all 4 facades
  for (const [cy, proj, h] of [
    [GRADE + 2, 2, 3],
    [FLOOR2_Y - 2, 3, 4],
    [PLATE_Y - 6, 2, 3],
    [PLATE_Y - 2, 4, 4],
  ]) {
    fillBox(g, PLAN_A - proj, cy, PLAN_C - proj, PLAN_B + proj, cy + h - 1, PLAN_C + 1, m.graniteTrim);
    fillBox(g, PLAN_A - proj, cy, PLAN_D - 1, PLAN_B + proj, cy + h - 1, PLAN_D + proj, m.graniteTrim);
    fillBox(g, PLAN_A - proj, cy, PLAN_C - proj, PLAN_A + 1, cy + h - 1, PLAN_D + proj, m.graniteTrim);
    fillBox(g, PLAN_B - 1, cy, PLAN_C - proj, PLAN_B + proj, cy + h - 1, PLAN_D + proj, m.graniteTrim);
  }

  // Dentil corbel blocks beneath 2F stringcourse and eave cornice on all 4 facades
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 12) {
    for (const cz of [PLAN_C - 3, PLAN_D + 1]) {
      fillBox(g, cx, FLOOR2_Y - 5, cz, cx + 4, FLOOR2_Y - 3, cz + 2, m.graniteLight);
      fillBox(g, cx, PLATE_Y - 9, cz, cx + 4, PLATE_Y - 7, cz + 2, m.graniteLight);
    }
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 12) {
    for (const cx of [PLAN_A - 3, PLAN_B + 1]) {
      fillBox(g, cx, FLOOR2_Y - 5, cz, cx + 2, FLOOR2_Y - 3, cz + 4, m.graniteLight);
      fillBox(g, cx, PLATE_Y - 9, cz, cx + 2, PLATE_Y - 7, cz + 4, m.graniteLight);
    }
  }
}

/* ============================================================================
 * 3. Twin Blast-Furnace Chimney Towers with TRUE Continuous Hollow Flues
 * ========================================================================== */

function buildTwinFurnaceChimneys(g, m) {
  const chimneys = [
    { cx: 66, cz: 90, isPrimary: false },
    { cx: 182, cz: 90, isPrimary: true },
  ];

  for (const ch of chimneys) {
    const x0 = ch.cx - 14;
    const x1 = ch.cx + 14;
    const z0 = ch.cz - 14;
    const z1 = ch.cz + 14;

    // 1F Masonry Furnace Hearth & Hood Base (y = GRADE..54)
    fillBox(g, x0 + 2, GRADE + 1, z0 + 2, x1 - 2, 54, z1 - 2, m.graniteWarm);
    const openX0 = ch.isPrimary ? x0 + 1 : x0 + 6;
    const openX1 = ch.isPrimary ? x1 - 6 : x1 - 1;
    clearBox(g, openX0, GRADE + 5, ch.cz - 7, openX1, 38, ch.cz + 7);
    // Glowing molten amber ember bed inside hearth (emissive_lamp)
    fillBox(g, ch.cx - 6, GRADE + 5, ch.cz - 6, ch.cx + 6, GRADE + 9, ch.cz + 6, m.emberCore, MAT_LAMP);
    fillBox(g, ch.cx - 3, GRADE + 10, ch.cz - 3, ch.cx + 3, GRADE + 11, ch.cz + 3, m.emberBright, MAT_LAMP);

    // Forged-iron furnace hearth grate bars across firebox mouth
    const grateX = ch.isPrimary ? x0 + 2 : x1 - 2;
    fillBox(g, grateX, 36, ch.cz - 8, grateX, 39, ch.cz + 8, m.ironDark, MAT_METAL);
    for (let gz = ch.cz - 6; gz <= ch.cz + 6; gz += 4) {
      fillBox(g, grateX, GRADE + 6, gz, grateX, 36, gz, m.ironDark, MAT_METAL);
    }

    // Tapered chimney breast rising through 2F and soaring tower stack
    fillBox(g, x0 + 3, 54, z0 + 3, x1 - 3, PLATE_Y + 24, z1 - 3, m.graniteMid);
    fillBox(g, x0 + 5, PLATE_Y + 24, z0 + 5, x1 - 5, CHIMNEY_TOP_Y - 10, z1 - 5, m.graniteWarm);

    // Riveted cast-iron banding straps & corner tension rods on exterior chimney stack
    for (const bandY of [PLATE_Y + 22, PLATE_Y + 42, PLATE_Y + 60, CHIMNEY_TOP_Y - 12]) {
      fillBox(g, x0 + 4, bandY, z0 + 4, x1 - 4, bandY + 2, z1 - 4, m.ironDark, MAT_METAL);
    }
    for (const sx of [x0 + 4, x1 - 5]) {
      for (const sz of [z0 + 4, z1 - 5]) {
        fillBox(g, sx, PLATE_Y + 20, sz, sx + 1, CHIMNEY_TOP_Y - 10, sz + 1, m.ironLight, MAT_METAL);
      }
    }

    // Flared copper-and-iron spark-arrester chimney crown
    fillBox(g, x0 + 3, CHIMNEY_TOP_Y - 10, z0 + 3, x1 - 3, CHIMNEY_TOP_Y - 6, z1 - 3, m.graniteTrim);
    fillBox(g, x0 + 2, CHIMNEY_TOP_Y - 5, z0 + 2, x1 - 2, CHIMNEY_TOP_Y - 2, z1 - 2, m.ironDark, MAT_METAL);
    fillBox(g, x0 + 3, CHIMNEY_TOP_Y - 1, z0 + 3, x1 - 3, CHIMNEY_TOP_Y, z1 - 3, m.copperTrim, MAT_METAL);

    // Soot-darkened inner chimney flue liner
    // Hidden inner soot shaft merges cleanly; exposed top rim keeps 1-voxel paint()
    fillBox(g, ch.cx - 7, 38, ch.cz - 7, ch.cx + 7, CHIMNEY_TOP_Y - 2, ch.cz + 7, 0x2d2929);
    fillBox(g, ch.cx - 7, CHIMNEY_TOP_Y - 1, ch.cz - 7, ch.cx + 7, CHIMNEY_TOP_Y, ch.cz + 7, m.sootBrick);

    // TRUE CONTINUOUS HOLLOW SMOKE FLUE: 12x12 inner bore unobstructed from 1F hearth (y=36) to open top
    clearBox(g, ch.cx - 5, 36, ch.cz - 5, ch.cx + 5, CHIMNEY_TOP_Y + 2, ch.cz + 5);
  }
}

/* ============================================================================
 * 4. Copper-Tiled Pitched Gable Roof, Crow-Stepped Gables & Rooftop Fire Cauldrons
 * ========================================================================== */

function buildCopperGableRoof(g, m) {
  const rx0 = PLAN_A - 4;
  const rx1 = PLAN_B + 4;
  const halfSpan = Math.floor((PLAN_D - PLAN_C) / 2) + 4; // 62
  const roofH = RIDGE_Y - PLATE_Y; // 30

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const t = 1 - dz / halfSpan;
    const ry = PLATE_Y + Math.round(t * roofH);
    for (const sz of [-1, 1]) {
      const z = PLAN_ZMID + sz * dz;
      for (let x = rx0; x <= rx1; x += 1) {
        const isSeam = (x - rx0) % 14 === 0;
        const col = isSeam ? m.copperTrim(x, ry, z) : m.copperRoof(x, ry, z);
        g.set(x, ry, z, col, isSeam ? MAT_METAL : 1);
        g.set(x, ry + 1, z, col, isSeam ? MAT_METAL : 1);
        if (ry > PLATE_Y) {
          g.set(x, ry - 1, z, m.timberDark(x, ry - 1, z), 1);
        }
      }
    }
  }

  // Heavy bronze ridge beam & forged-iron finials along the crest
  fillBox(g, rx0 - 1, RIDGE_Y + 1, PLAN_ZMID - 2, rx1 + 1, RIDGE_Y + 4, PLAN_ZMID + 2, m.brassMetal, MAT_METAL);
  for (let fx = PLAN_A + 12; fx <= PLAN_B - 12; fx += 28) {
    fillBox(g, fx, RIDGE_Y + 4, PLAN_ZMID - 1, fx + 2, RIDGE_Y + 10, PLAN_ZMID + 1, m.ironLight, MAT_METAL);
  }

  // Crow-stepped granite parapet gable walls on West and East roof ends
  for (const gx of [PLAN_A, PLAN_B - 5]) {
    for (let dz = 0; dz <= halfSpan - 4; dz += 1) {
      const stepY = PLATE_Y + Math.floor(((1 - dz / (halfSpan - 4)) * (roofH + 8)) / 6) * 6;
      for (const sz of [-1, 1]) {
        const z = PLAN_ZMID + sz * dz;
        fillBox(g, gx, PLATE_Y, z, gx + 5, stepY, z, m.graniteWarm);
        fillBox(g, gx - 1, stepY + 1, z, gx + 6, stepY + 2, z, m.graniteTrim);
      }
    }
  }

  // Central Front & Rear Triumphant Pediment Dormers above the Grand Archway
  for (const [dz, dir] of [[PLAN_D, 1], [PLAN_C, -1]]) {
    const faceZ = dz + dir * 2;
    for (let dy = 0; dy <= 22; dy += 1) {
      const hw = Math.max(4, 24 - Math.floor(dy * 0.9));
      fillBox(g, PLAN_MID - hw, PLATE_Y + dy, Math.min(dz, faceZ), PLAN_MID + hw, PLATE_Y + dy, Math.max(dz, faceZ), m.graniteWarm);
      fillBox(g, PLAN_MID - hw - 1, PLATE_Y + dy, faceZ, PLAN_MID - hw, PLATE_Y + dy + 1, faceZ + dir, m.graniteTrim);
      fillBox(g, PLAN_MID + hw, PLATE_Y + dy, faceZ, PLAN_MID + hw + 1, PLATE_Y + dy + 1, faceZ + dir, m.graniteTrim);
    }
    fillBox(g, PLAN_MID - 8, PLATE_Y + 6, faceZ + dir, PLAN_MID + 8, PLATE_Y + 16, faceZ + dir, m.ironDark, MAT_METAL);
    fillBox(g, PLAN_MID - 5, PLATE_Y + 8, faceZ + dir * 2, PLAN_MID + 5, PLATE_Y + 14, faceZ + dir * 2, m.brassMetal, MAT_METAL);
  }

  // Twin Rooftop Roaring Copper Fire-Cauldrons flanking the Front Pediment
  for (const bx of [86, 162]) {
    const bz = PLAN_D - 8;
    fillBox(g, bx - 6, PLATE_Y + 2, bz - 6, bx + 6, PLATE_Y + 12, bz + 6, m.graniteWarm);
    fillBox(g, bx - 7, PLATE_Y + 13, bz - 7, bx + 7, PLATE_Y + 15, bz + 7, m.graniteTrim);
    fillBox(g, bx - 6, PLATE_Y + 16, bz - 6, bx + 6, PLATE_Y + 24, bz + 6, m.copperTrim, MAT_METAL);
    fillBox(g, bx - 7, PLATE_Y + 22, bz - 7, bx + 7, PLATE_Y + 24, bz + 7, m.ironDark, MAT_METAL);
    clearBox(g, bx - 4, PLATE_Y + 19, bz - 4, bx + 4, PLATE_Y + 24, bz + 4);
    fillBox(g, bx - 4, PLATE_Y + 20, bz - 4, bx + 4, PLATE_Y + 25, bz + 4, m.emberCore, MAT_LAMP);
    fillBox(g, bx - 2, PLATE_Y + 26, bz - 2, bx + 2, PLATE_Y + 28, bz + 2, m.emberBright, MAT_LAMP);
  }
}

/* ============================================================================
 * 5. Four-Facade True 3D Masonry Relief, Windows (`glassPanes`) & Banners (`clothParts`)
 * ========================================================================== */

function carveArchedWindowZ(g, stamp, m, cx, y0, y1, wallZ, dir, halfW, glassRaw) {
  const zIn = dir > 0 ? wallZ - 6 : wallZ;
  const zOut = dir > 0 ? wallZ : wallZ + 6;
  const springY = y1 - halfW;

  // Carve true cut-through window opening
  clearBox(g, cx - halfW, y0, zIn, cx + halfW, springY, zOut);
  for (let dy = 1; dy <= halfW; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    clearBox(g, cx - dxMax, springY + dy, zIn, cx + dxMax, springY + dy, zOut);
  }

  // Deep 3D granite sill, jamb piers & arched voussoir hood
  fillBox(g, cx - halfW - 3, y0 - 3, wallZ + dir * 1, cx + halfW + 3, y0 - 1, wallZ + dir * 3, m.graniteLight);
  fillBox(g, cx - halfW - 3, y0, wallZ + dir * 1, cx - halfW - 1, springY, wallZ + dir * 2, m.graniteTrim);
  fillBox(g, cx + halfW + 1, y0, wallZ + dir * 1, cx + halfW + 3, springY, wallZ + dir * 2, m.graniteTrim);
  archRing(stamp, {
    center: cx,
    spring: springY,
    radius: halfW + 1,
    thickness: 3,
    depth: 3,
    stone: 0x766f68,
    joint: 0x474341,
    key: 0xa8613d,
  });

  // Copper mullion crossbars inside reveal
  const frameZ = wallZ - dir * 2;
  fillBox(g, cx, y0, frameZ, cx, y1 - 1, frameZ, m.copperTrim, MAT_METAL);
  const midY = Math.floor((y0 + springY) / 2);
  fillBox(g, cx - halfW, midY, frameZ, cx + halfW, midY, frameZ, m.copperTrim, MAT_METAL);

  glassRaw.push({
    gx: cx,
    gy: (y0 + y1) * 0.5,
    gz: frameZ,
    rot: [0, dir > 0 ? 0 : Math.PI, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: 0xd9edf4,
  });
}

function carveArchedWindowX(g, stamp, m, cz, y0, y1, wallX, dir, halfW, glassRaw) {
  const xIn = dir > 0 ? wallX - 6 : wallX;
  const xOut = dir > 0 ? wallX : wallX + 6;
  const springY = y1 - halfW;

  clearBox(g, xIn, y0, cz - halfW, xOut, springY, cz + halfW);
  for (let dy = 1; dy <= halfW; dy += 1) {
    const dzMax = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    clearBox(g, xIn, springY + dy, cz - dzMax, xOut, springY + dy, cz + dzMax);
  }

  fillBox(g, wallX + dir * 1, y0 - 3, cz - halfW - 3, wallX + dir * 3, y0 - 1, cz + halfW + 3, m.graniteLight);
  fillBox(g, wallX + dir * 1, y0, cz - halfW - 3, wallX + dir * 2, springY, cz - halfW - 1, m.graniteTrim);
  fillBox(g, wallX + dir * 1, y0, cz + halfW + 1, wallX + dir * 2, springY, cz + halfW + 3, m.graniteTrim);
  archRing(stamp, {
    center: cz,
    spring: springY,
    radius: halfW + 1,
    thickness: 3,
    depth: 3,
    stone: 0x766f68,
    joint: 0x474341,
    key: 0xa8613d,
  });

  const frameX = wallX - dir * 2;
  fillBox(g, frameX, y0, cz, frameX, y1 - 1, cz, m.copperTrim, MAT_METAL);
  const midY = Math.floor((y0 + springY) / 2);
  fillBox(g, frameX, midY, cz - halfW, frameX, midY, cz + halfW, m.copperTrim, MAT_METAL);

  glassRaw.push({
    gx: frameX,
    gy: (y0 + y1) * 0.5,
    gz: cz,
    rot: [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: 0xd9edf4,
  });
}

function buildFourFacadeRelief(g, m, glassRaw, clothRaw) {
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  // 1. Stepped Corner & Arch-Flanking Buttress Piers on Front (+Z) & Rear (-Z)
  const frontRearPierXs = [PLAN_A + 5, 88, 160, PLAN_B - 5];
  for (const [stamp, zFace, dir] of [
    [frontStamp, PLAN_D, 1],
    [rearStamp, PLAN_C, -1],
  ]) {
    for (const px of frontRearPierXs) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: PLATE_Y - 4,
        half: 4,
        stone: 0x5c5652,
        trim: 0x766f68,
      });
    }

    // Grand Double-Tiered Triumphal Arch Voussoir Rings around central portal
    archRing(stamp, {
      center: PLAN_MID,
      spring: 50,
      radius: 28,
      thickness: 6,
      depth: 4,
      stone: 0x766f68,
      joint: 0x3b3836,
      key: 0xa8613d,
    });
    // Oversized granite keystone & brass gear boss above arch crown
    fillBox(g, PLAN_MID - 4, 78, zFace + dir * 1, PLAN_MID + 4, 88, zFace + dir * 5, m.graniteLight);
    fillBox(g, PLAN_MID - 2, 81, zFace + dir * 6, PLAN_MID + 2, 85, zFace + dir * 6, m.brassMetal, MAT_METAL);

    // 1F Framed Masonry Relief Panels on West & East Pier Fronts/Rears
    for (const nx of [66, 182]) {
      // Raised outer stone frame
      fillBox(g, nx - 11, GRADE + 10, zFace + dir * 1, nx + 11, GRADE + 12, zFace + dir * 3, m.graniteTrim);
      fillBox(g, nx - 11, FLOOR2_Y - 14, zFace + dir * 1, nx + 11, FLOOR2_Y - 12, zFace + dir * 3, m.graniteTrim);
      fillBox(g, nx - 11, GRADE + 10, zFace + dir * 1, nx - 9, FLOOR2_Y - 12, zFace + dir * 3, m.graniteTrim);
      fillBox(g, nx + 9, GRADE + 10, zFace + dir * 1, nx + 11, FLOOR2_Y - 12, zFace + dir * 3, m.graniteTrim);
      // Vertical iron reinforcement strap & bronze tie-boss inside pier panel
      fillBox(g, nx - 1, GRADE + 14, zFace + dir * 1, nx + 1, FLOOR2_Y - 16, zFace + dir * 2, m.ironDark, MAT_METAL);
      fillBox(g, nx - 3, GRADE + 34, zFace + dir * 2, nx + 3, GRADE + 40, zFace + dir * 3, m.brassMetal, MAT_METAL);
    }

    // 2F Copper-Framed Arched Gallery Windows (3 bays across Front & Rear)
    for (const wx of [66, PLAN_MID, 182]) {
      carveArchedWindowZ(g, stamp, m, wx, FLOOR2_Y + 12, PLATE_Y - 16, zFace, dir, 9, glassRaw);
    }
    // Flanking narrow 2F ventilation lancets
    for (const wx of [100, 148]) {
      carveArchedWindowZ(g, stamp, m, wx, FLOOR2_Y + 16, PLATE_Y - 20, zFace, dir, 5, glassRaw);
    }
  }

  // 2. Stepped Pilasters, Exposed Blast Pipes & 2F Windows on West (-X) & East (+X) Flanks
  for (const [stamp, xFace, dir] of [
    [leftStamp, PLAN_A, -1],
    [rightStamp, PLAN_B, 1],
  ]) {
    for (const pz of [PLAN_C + 5, 66, 114, PLAN_D - 5]) {
      steppedPier(stamp, {
        center: pz,
        base: GRADE,
        spring: PLATE_Y - 4,
        half: 4,
        stone: 0x5c5652,
        trim: 0x766f68,
      });
    }

    // Forged-iron exterior blast-air conduits rising from 1F bellows zone into 2F gallery
    for (const pipeZ of [54, 126]) {
      fillBox(g, xFace + dir * 1, GRADE + 14, pipeZ - 2, xFace + dir * 4, PLATE_Y - 14, pipeZ + 2, m.copperTrim, MAT_METAL);
      for (let py = GRADE + 22; py <= PLATE_Y - 20; py += 20) {
        fillBox(g, xFace + dir * 1, py, pipeZ - 3, xFace + dir * 5, py + 2, pipeZ + 3, m.ironDark, MAT_METAL);
      }
    }

    // 2F Arched Side Gallery Windows (3 bays on West & East)
    for (const wz of [52, PLAN_ZMID, 128]) {
      carveArchedWindowX(g, stamp, m, wz, FLOOR2_Y + 14, PLATE_Y - 16, xFace, dir, 8, glassRaw);
    }

    // 1F Masonry Axle Pillow-Block Housing projecting over waterwheel hub
    fillBox(g, xFace + dir * 1, 34, PLAN_ZMID - 10, xFace + dir * 5, 54, PLAN_ZMID + 10, m.graniteTrim);
    fillBox(g, xFace + dir * 2, 38, PLAN_ZMID - 6, xFace + dir * 6, 50, PLAN_ZMID + 6, m.ironDark, MAT_METAL);
  }

  // 3. Four Billowing Ironvein Crimson-Copper War Banners (`clothParts`) on Front & Rear Piers
  const bannerSpecs = [
    { gx: 88, gy: 112, gz: PLAN_D + 9, rot: [0, 0, 0], tint: m.bannerRed },
    { gx: 160, gy: 112, gz: PLAN_D + 9, rot: [0, 0, 0], tint: m.bannerCopper },
    { gx: 88, gy: 112, gz: PLAN_C - 9, rot: [0, Math.PI, 0], tint: m.bannerRed },
    { gx: 160, gy: 112, gz: PLAN_C - 9, rot: [0, Math.PI, 0], tint: m.bannerCopper },
  ];
  for (const bs of bannerSpecs) {
    const dir = bs.gz > PLAN_ZMID ? 1 : -1;
    fillBox(g, bs.gx - 1, bs.gy + 16, bs.gz - dir * 8, bs.gx + 1, bs.gy + 18, bs.gz + dir * 1, m.ironDark, MAT_METAL);
    fillBox(g, bs.gx - 8, bs.gy + 15, bs.gz, bs.gx + 8, bs.gy + 17, bs.gz, m.brassMetal, MAT_METAL);
    clothRaw.push({
      gx: bs.gx,
      gy: bs.gy,
      gz: bs.gz,
      rot: bs.rot,
      size: [+(14 * VS).toFixed(4), +(30 * VS).toFixed(4)],
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/* ============================================================================
 * 6. Twin Cast-Iron & Timber-Paddle Drive Waterwheels (`kineticParts`)
 * ========================================================================== */

function buildDriveWaterwheels(g, m, kineticRaw) {
  const wheelY = 44; // Hub center at +1.75m above grade; bottom paddle dips cleanly into dry raceway at y=16
  const wheelZ = PLAN_ZMID;
  const rOuter = 26; // 1.625m radius -> 3.25m diameter
  const rInner = 20;

  const wheels = [
    { id: 'west_drive_waterwheel', wx: 27, axleX0: 14, axleX1: 56, speed: 0.85 },
    { id: 'east_drive_waterwheel', wx: 221, axleX0: 192, axleX1: 234, speed: -0.85 },
  ];

  for (const wh of wheels) {
    // Heavy forged-iron horizontal drive axle spanning outer pillow-block -> wheel -> 1F bellows room
    fillBox(g, wh.axleX0, wheelY - 2, wheelZ - 2, wh.axleX1, wheelY + 2, wheelZ + 2, m.ironDark, MAT_METAL);
    // Brass hub flange
    fillBox(g, wh.wx - 5, wheelY - 5, wheelZ - 5, wh.wx + 5, wheelY + 5, wheelZ + 5, m.brassMetal, MAT_METAL);

    // Twin cast-iron wheel shroud rims (inner & outer cheek rings)
    for (let dy = -rOuter; dy <= rOuter; dy += 1) {
      for (let dz = -rOuter; dz <= rOuter; dz += 1) {
        const d = Math.sqrt(dy * dy + dz * dz);
        if (d >= rInner && d <= rOuter) {
          const isBrassBand = d >= rOuter - 2;
          const col = isBrassBand ? m.brassMetal : m.ironDark;
          fillBox(g, wh.wx - 7, wheelY + dy, wheelZ + dz, wh.wx - 5, wheelY + dy, wheelZ + dz, col, MAT_METAL);
          fillBox(g, wh.wx + 5, wheelY + dy, wheelZ + dz, wh.wx + 7, wheelY + dy, wheelZ + dz, col, MAT_METAL);
        }
      }
    }

    // 8 Radial timber spokes & 16 timber-and-brass paddles spanning between rims
    for (let i = 0; i < 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);

      if (i % 2 === 0) {
        for (let r = 5; r <= rInner; r += 1) {
          const py = wheelY + Math.round(sinA * r);
          const pz = wheelZ + Math.round(cosA * r);
          fillBox(g, wh.wx - 6, py, pz, wh.wx - 5, py, pz, m.timberMid);
          fillBox(g, wh.wx + 5, py, pz, wh.wx + 6, py, pz, m.timberMid);
        }
      }

      for (let r = rInner - 1; r <= rOuter + 2; r += 1) {
        const py = wheelY + Math.round(sinA * r);
        const pz = wheelZ + Math.round(cosA * r);
        const isTip = r >= rOuter;
        fillBox(
          g,
          wh.wx - 5,
          py,
          pz,
          wh.wx + 5,
          py,
          pz,
          isTip ? m.brassMetal : m.timberDark,
          isTip ? MAT_METAL : 1
        );
      }
    }

    kineticRaw.push({
      id: wh.id,
      gx: wh.wx,
      gy: wheelY,
      gz: wheelZ,
      axis: 'x',
      kind: 'waterwheel',
      speed: wh.speed,
      radius: (rOuter + 2) * VS,
    });
  }
}

/* ============================================================================
 * 7. Passable Interior Stairwells, 1F Bellows Mechanism & 2F Transmission Gallery
 * ========================================================================== */

function buildInteriorStairsAndMachinery(g, m, kineticRaw) {
  // Twin interior stone staircases rising from 1F (y=GRADE+1) to 2F (y=FLOOR2_Y+3)
  const stairSteps = 22;
  const totalRise = FLOOR2_Y + 3 - GRADE;
  for (const [sx0, sx1] of [[52, 64], [184, 196]]) {
    clearBox(g, sx0 - 1, FLOOR2_Y - 1, 42, sx1 + 1, FLOOR2_Y + 4, 74);

    for (let s = 0; s < stairSteps; s += 1) {
      const sy = GRADE + Math.round(((s + 1) / stairSteps) * totalRise);
      const sz = 44 + Math.round((s / stairSteps) * 28);
      fillBox(g, sx0, Math.max(GRADE + 1, sy - 4), sz, sx1, sy, sz + 2, m.graniteWarm);
      fillBox(g, sx0, sy, sz, sx1, sy, sz + 1, m.graniteTrim);
    }

    const railX = sx0 < PLAN_MID ? sx1 + 1 : sx0 - 1;
    fillBox(g, railX, FLOOR2_Y + 4, 42, railX, FLOOR2_Y + 14, 43, m.ironDark, MAT_METAL);
    fillBox(g, railX, FLOOR2_Y + 4, 73, railX, FLOOR2_Y + 14, 74, m.ironDark, MAT_METAL);
    fillBox(g, railX, FLOOR2_Y + 14, 42, railX, FLOOR2_Y + 15, 74, m.brassMetal, MAT_METAL);
  }

  // 1F Bellows Timber Frame & Iron Linkage inside West & East Chambers (tucked to South side)
  for (const [bx0, bx1] of [[54, 82], [166, 194]]) {
    fillBox(g, bx0, GRADE + 1, 120, bx1, GRADE + 10, 136, m.timberDark);
    fillBox(g, bx0 + 2, GRADE + 11, 122, bx1 - 2, GRADE + 18, 134, m.timberMid);
    fillBox(g, bx0 + 4, GRADE + 18, 126, bx1 - 4, GRADE + 21, 130, m.brassMetal, MAT_METAL);
  }

  // 2F Overhead Hydraulic Transmission Shaft & Twin Brass Crank Gears
  fillBox(g, PLAN_A + 8, 122, PLAN_ZMID - 1, PLAN_B - 8, 124, PLAN_ZMID + 1, m.ironDark, MAT_METAL);
  for (const [id, gx, speed] of [
    ['west_bellows_crank_gear', 100, 1.35],
    ['east_bellows_crank_gear', 148, -1.35],
  ]) {
    fillBox(g, gx - 2, 115, PLAN_ZMID - 8, gx + 2, 131, PLAN_ZMID + 8, m.brassMetal, MAT_METAL);
    clearBox(g, gx - 2, 119, PLAN_ZMID - 4, gx + 2, 127, PLAN_ZMID + 4);
    fillBox(g, gx - 3, 121, PLAN_ZMID - 2, gx + 3, 125, PLAN_ZMID + 2, m.ironLight, MAT_METAL);
    kineticRaw.push({
      id,
      gx,
      gy: 123,
      gz: PLAN_ZMID,
      axis: 'x',
      kind: 'gear',
      speed,
      radius: 8 * VS,
    });
  }

  // 2F Ceiling timber tie-beams spanning North-South
  for (let bx = 96; bx <= 152; bx += 28) {
    fillBox(g, bx - 1, PLATE_Y - 4, PLAN_C + 6, bx + 1, PLATE_Y - 1, PLAN_D - 6, m.timberDark);
  }
}

/* ============================================================================
 * 8. Structured Interior Metadata (Passable Gatehouse + 2F Mechanical Gallery)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 2,
  storyHeightsMeters: Object.freeze([4.125, 3.5]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  throughPassage: true,
  waterRacewayMeta,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: +(6 * VS).toFixed(4),
    portalClearWidthMeters: +(56 * VS).toFixed(4),
    portalClearHeightMeters: +(62 * VS).toFixed(4),
    flueClearBoreMeters: +(12 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'triumphal_arch_passage',
      nameZh: '水力熔炉凯旋主道',
      nameEn: 'Triumphal Furnace Archway Passage',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(96),
        maxX: toLocalX(152),
        minY: 0,
        maxY: toLocalY(78),
        minZ: toLocalZ(PLAN_C),
        maxZ: toLocalZ(PLAN_D),
      }),
    }),
    Object.freeze({
      id: 'west_bellows_chamber',
      nameZh: '西侧水轮鼓风室',
      nameEn: 'West Waterwheel Bellows Chamber',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 6),
        maxX: toLocalX(90),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
    Object.freeze({
      id: 'east_furnace_chamber',
      nameZh: '东侧高炉熔炼室',
      nameEn: 'East Blast Furnace Chamber',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(158),
        maxX: toLocalX(PLAN_B - 6),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
    Object.freeze({
      id: 'upper_hydraulic_gallery',
      nameZh: '二层水力传动机械廊',
      nameEn: 'Upper Hydraulic Transmission Gallery',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 6),
        maxX: toLocalX(PLAN_B - 6),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(PLATE_Y - 2),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
  ]),
});

/* ============================================================================
 * 9. Primary Module Builder (`build`)
 * ========================================================================== */

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildFoundationAndRaceways(g, m);
  buildMainGatehouseShell(g, m);
  buildTwinFurnaceChimneys(g, m);
  buildCopperGableRoof(g, m);
  buildFourFacadeRelief(g, m, glassRaw, clothRaw);
  buildDriveWaterwheels(g, m, kineticRaw);
  buildInteriorStairsAndMachinery(g, m, kineticRaw);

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
        tint: p.tint ?? 0xd9edf4,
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
        phase: +(idx * 0.78).toFixed(2),
      })
    )
  );

  const kineticParts = Object.freeze(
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
    kineticParts,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.5938},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5422,"y":0,"z":0.0234},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5422,"y":0,"z":-0.7266},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5422,"y":0,"z":0.0234},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.5422,"y":0,"z":-0.1719},"yaw":3.1416},"contactLocal":{"position":{"x":1.5422,"y":0,"z":-0.8719},"yaw":3.1416},"exitLocal":{"position":{"x":1.5422,"y":0,"z":-0.1719},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.6938]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.5422,0,-0.7266],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.5422,0,-0.8719],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.4876,14.2375,10.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.1255,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.679,"z":0,"hx":2.9023,"hz":3.6813,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.9423,"z":0,"hx":2.639,"hz":3.6813,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.2278,0,0],[1.6228,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.679,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.9423,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-3.1255,"z":0,"hx":2.4558,"hz":3.6813,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.4957,"z":0,"hx":3.0856,"hz":3.6813,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.8976,0,0],[0.9529,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-3.1255,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.4957,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
