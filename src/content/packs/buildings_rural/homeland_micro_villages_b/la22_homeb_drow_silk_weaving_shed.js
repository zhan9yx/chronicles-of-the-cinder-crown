/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la22_homeb_drow_silk_weaving_shed.js
 * LA22 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_drow_silk_weaving_shed` (Drow Silk Weaving Shed / 蛛丝织造棚)
 *
 * Signature Subterranean Basalt and Violet-Timber Silk Atelier Architecture:
 *  1. Grounded Dark-Basalt Plinth & Dry-Carved Silk-Dyeing Basins: 16-cell (-1.00m) solid basalt
 *     foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), checkered cavern-slate floor, and a clean dry-carved basalt silk
 *     dyeing trough along the West flank (zero baked water voxels; exact `floorY`, `rimY`, inlet
 *     and outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Pointed-Arch Basalt & Violet-Timber Semi-Open Weaving Arcade: three front pointed arches
 *     and twin side pointed portals forming an airy silk-weaving colonnade hung with bioluminescent
 *     cyan fungal lanterns (`glassPanes`) and flowing violet-and-silver silk brocade drapes
 *     (`clothParts`).
 *  3. Two-Tier Curved Fungal-Cap Canopy Roof & Glowing Clerestory Ring: sweeping amethyst-violet
 *     mushroom-cap eaves with pale silver underside gill trim, a bioluminescent clerestory lantern
 *     band (`glassPanes`), and a sculpted silver-steel web-spire finial at +9.125m.
 *  4. Monumental Upright Spider-Silk Loom, Exterior Silk-Stretching Frames & Walkable 2F Gallery:
 *     central vertical silk loom strung with silver warp threads and violet brocade, exterior
 *     taut silk-drying frames and brocade racks, rear pointed-arch storeroom wall, and a solid
 *     interior staircase ascending to the 2F silk-winding and drying mezzanine.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, metal, silk, emissive_lamp via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_drow_silk_weaving_shed';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid dark-basalt foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 172;
const DIM_Z = 168;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80

const FLOOR1_Y = 20; // +0.25m raised basalt-slate weaving floor
const LOFT_Y = 74; // +3.625m 2F silk-winding & drying mezzanine
const PLATE_Y = 108; // +5.75m lower fungal-cap eave plate
const CROWN_Y = 152; // +8.50m upper fungal-cap dome apex

// West (-X) dry-carved basalt silk-dyeing trough (strictly zero baked water voxels)
const DYE_BASIN = Object.freeze({
  x0: 16,
  x1: 30,
  z0: 56,
  z1: 104,
  floorY: 19, // +0.1875m
  rimY: 27, // +0.6875m
});

// Subterranean basalt, violet-timber & bioluminescent silk palette (from homelandVillagesBSpecs.js)
const PAL = Object.freeze({
  plinthA: 0x303342,
  plinthB: 0x232533,
  plinthTrim: 0x5b607a,
  mossPlinth: 0x3d385c,
  wallPrimary: 0x4d5169,
  wallSecondary: 0x3b3e52,
  floorA: 0x585c75,
  floorB: 0x424559,
  timberSilver: 0x757f99,
  timberViolet: 0x524278,
  roofMain: 0x523b75,
  roofAlt: 0x674b91,
  roofGill: 0x8a6bc2,
  silkWhite: 0xe3e8f0,
  silkSilver: 0xd8e0eb,
  silkViolet: 0x61428c,
  silkAmethyst: 0x8f68d9,
  metalSilver: 0x9ab0c7,
  fungalGlow: 0x70f5e8,
  windowCyan: 0x7de3f5,
  foliageTeal: 0x4c858f,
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
  id: 'west_basalt_silk_dyeing_trough',
  bakedWaterVoxels: false,
  minX: toGridLocalX(DYE_BASIN.x0 + 2),
  maxX: toGridLocalX(DYE_BASIN.x1 - 1),
  minZ: toGridLocalZ(DYE_BASIN.z0 + 2),
  maxZ: toGridLocalZ(DYE_BASIN.z1 - 1),
  floorY: toGridLocalY(DYE_BASIN.floorY),
  rimY: toGridLocalY(DYE_BASIN.rimY),
  suggestedWaterSurfaceY: toGridLocalY(DYE_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toGridLocalX(Math.floor((DYE_BASIN.x0 + DYE_BASIN.x1) / 2)),
    y: toGridLocalY(DYE_BASIN.rimY + 1),
    z: toGridLocalZ(DYE_BASIN.z0 + 3),
  }),
  outlet: Object.freeze({
    x: toGridLocalX(Math.floor((DYE_BASIN.x0 + DYE_BASIN.x1) / 2)),
    y: toGridLocalY(DYE_BASIN.floorY + 1),
    z: toGridLocalZ(DYE_BASIN.z1 - 3),
  }),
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
  voxelSizeMeters: VS,
  id: entryId,
  ownerNum: 752,
  name: '蛛丝织造棚',
  nameEn: 'Drow Silk Weaving Shed',
  homelandGroup: 'drow_underdark',
  roofStyle: 'fungal_canopy',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  crown: CROWN_Y,
  voxelSize: VS,
  waterBasin: waterBasinDescriptor,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.125]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 5),
    maxX: toGridLocalX(PLAN_B - 5),
    minZ: toGridLocalZ(PLAN_C + 5),
    maxZ: toGridLocalZ(PLAN_D - 5),
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silk_loom_weaving_hall_1f',
      name: '一层蛛丝织造大厅',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(LOFT_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'upright_spider_silk_loom_and_warp_threads',
        'silver_silk_spinning_wheels',
        'west_dry_carved_basalt_dyeing_trough',
        'interior_basalt_staircase',
      ]),
    }),
    Object.freeze({
      id: 'silk_winding_drying_gallery_2f',
      name: '二层捻丝晾绸阁廊',
      floor: 2,
      floorY: toGridLocalY(LOFT_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 5),
        maxX: toGridLocalX(PLAN_B - 5),
        minZ: toGridLocalZ(PLAN_C + 5),
        maxZ: toGridLocalZ(PLAN_D - 5),
      }),
      passable: true,
      features: Object.freeze([
        'violet_and_silver_brocade_bolt_racks',
        'bioluminescent_lantern_gallery',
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

const PAINT_BASALT = paint('ashlar', PAL.plinthA);
const PAINT_WALL = paint('ashlar', PAL.wallPrimary);

function basaltTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 29 + block * 17) & 7;
  if (h === 0) return PAL.mossPlinth;
  return PAINT_BASALT(x, y, z);
}

function wallTone(x, y, z) {
  return PAINT_WALL(x, y, z);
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

// Carves a sleek subterranean pointed Gothic-style arch cleanly through a wall
function carvePointedArch(g, axis, plane, center, baseY, springY, halfW, apexH, depthIn, depthOut) {
  for (let d = -halfW; d <= halfW; d += 1) {
    const frac = Math.abs(d) / halfW;
    const archH = Math.round(apexH * Math.pow(1 - frac, 0.72));
    const topY = springY + archH;
    if (axis === 'z') {
      clearBox(g, center + d, center + d, baseY, topY, plane - depthIn, plane + depthOut);
    } else {
      clearBox(g, plane - depthIn, plane + depthOut, baseY, topY, center + d, center + d);
    }
  }
  // Raised silver-slate pointed arch hood molding
  for (let d = -halfW - 2; d <= halfW + 2; d += 1) {
    const frac = Math.min(1, Math.abs(d) / (halfW + 2));
    const archH = Math.round((apexH + 3) * Math.pow(1 - frac, 0.72));
    const y = springY + archH;
    if (axis === 'z') {
      box(g, center + d, center + d, y, y + 2, plane - 1, plane + 2, PAL.timberSilver);
    } else {
      box(g, plane - 1, plane + 2, y, y + 2, center + d, center + d, PAL.timberSilver);
    }
  }
}

function buildFoundationAndDyeBasin(g) {
  // 1. Deep dark-basalt foundation skirt (y = 0 .. GRADE) + raised slate podium (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 10; z <= PLAN_D + 16; z += 1) {
      for (let x = DYE_BASIN.x0 - 4; x <= PLAN_B + 16; x += 1) {
        g.set(x, y, z, basaltTone(x, y, z));
      }
    }
  }
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 4; z <= PLAN_D + 6; z += 1) {
      for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 1) {
        const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
        g.set(x, y, z, y === FLOOR1_Y ? (checker ? PAL.floorA : PAL.floorB) : basaltTone(x, y, z));
      }
    }
  }
  // Broad Front basalt steps rising onto weaving arcade podium
  box(g, PLAN_MID - 36, PLAN_MID + 36, GRADE + 1, GRADE + 2, PLAN_D + 9, PLAN_D + 13, PAL.plinthA);
  box(g, PLAN_MID - 32, PLAN_MID + 32, GRADE + 3, FLOOR1_Y, PLAN_D + 5, PLAN_D + 9, PAL.plinthTrim);

  // 2. West (-X) Dry-Carved Basalt Silk-Dyeing Trough (STRICTLY ZERO BAKED WATER VOXELS)
  box(g, DYE_BASIN.x0, DYE_BASIN.x1, GRADE + 1, DYE_BASIN.rimY, DYE_BASIN.z0, DYE_BASIN.z1, PAL.plinthA);
  box(g, DYE_BASIN.x0, DYE_BASIN.x1, DYE_BASIN.rimY, DYE_BASIN.rimY, DYE_BASIN.z0, DYE_BASIN.z1, PAL.plinthTrim);
  clearBox(g, DYE_BASIN.x0 + 2, DYE_BASIN.x1 - 2, DYE_BASIN.floorY + 1, DYE_BASIN.rimY + 2, DYE_BASIN.z0 + 2, DYE_BASIN.z1 - 2);
  // Violet-timber silk-dipping frame & drying pole spanning above the dry dyeing trough
  for (const dz of [DYE_BASIN.z0 + 4, DYE_BASIN.z1 - 4]) {
    box(g, DYE_BASIN.x0 + 5, DYE_BASIN.x0 + 7, DYE_BASIN.rimY, DYE_BASIN.rimY + 22, dz - 1, dz + 1, PAL.timberViolet);
  }
  box(g, DYE_BASIN.x0 + 5, DYE_BASIN.x0 + 7, DYE_BASIN.rimY + 20, DYE_BASIN.rimY + 22, DYE_BASIN.z0 + 3, DYE_BASIN.z1 - 3, PAL.timberSilver);
}

function buildPointedArchShellAndMezzanine(g, glassRaw, clothRaw) {
  // 1. 1F Basalt & Indigo-Slate Walls (y = FLOOR1_Y + 1 .. LOFT_Y)
  for (let y = FLOOR1_Y + 1; y <= LOFT_Y; y += 1) {
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, PLAN_C + t, wallTone(x, y, PLAN_C + t));
        g.set(x, y, PLAN_D - t, wallTone(x, y, PLAN_D - t));
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      for (let t = 0; t < 5; t += 1) {
        g.set(PLAN_A + t, y, z, wallTone(PLAN_A + t, y, z));
        g.set(PLAN_B - t, y, z, wallTone(PLAN_B - t, y, z));
      }
    }
  }

  // Carve 3 monumental pointed arches across Front (+Z) facade (x = 64, 108, 152)
  for (const cx of [64, 108, 152]) {
    carvePointedArch(g, 'z', PLAN_D, cx, FLOOR1_Y + 1, FLOOR1_Y + 28, 16, 18, 6, 3);
    // Bioluminescent cyan fungal hanging lantern at each pointed arch apex
    const ly = FLOOR1_Y + 34;
    box(g, cx, cx, ly + 4, FLOOR1_Y + 45, PLAN_D - 2, PLAN_D - 1, PAL.metalSilver, MAT_METAL);
    box(g, cx - 2, cx + 2, ly + 3, ly + 4, PLAN_D - 4, PLAN_D, PAL.metalSilver, MAT_METAL);
    box(g, cx - 1, cx + 1, ly - 1, ly + 2, PLAN_D - 3, PLAN_D - 1, PAL.fungalGlow, MAT_LAMP);
    box(g, cx - 2, cx + 2, ly - 2, ly - 1, PLAN_D - 4, PLAN_D, PAL.metalSilver, MAT_METAL);
    glassRaw.push({ gx: cx, gy: ly + 0.5, gz: PLAN_D, rot: [0, 0, 0], size: [0.3125, 0.375], tint: 0x7de3f5 });
  }
  // Carve open pointed arches on West (-X) & East (+X) flanks (z = PLAN_ZMID)
  carvePointedArch(g, 'x', PLAN_A, PLAN_ZMID, FLOOR1_Y + 1, FLOOR1_Y + 26, 15, 16, 3, 6);
  carvePointedArch(g, 'x', PLAN_B, PLAN_ZMID, FLOOR1_Y + 1, FLOOR1_Y + 26, 15, 16, 6, 3);
  // Carve Rear (-Z) pointed workshop doorway
  carvePointedArch(g, 'z', PLAN_C, PLAN_MID, FLOOR1_Y + 1, FLOOR1_Y + 24, 13, 14, 3, 6);

  // 2. Cantilevered 2F Silk-Winding Mezzanine Deck & Carved Violet-Timber Corbels
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  box(g, jA, jB, LOFT_Y - 3, LOFT_Y, jC, jD, PAL.timberViolet);
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, LOFT_Y, z, z % 6 === 0 ? PAL.timberViolet : PAL.floorA);
    }
  }
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, x - 1, x + 1, LOFT_Y - 8 + k, LOFT_Y - 8 + k, zBase, zBase + side * proj, PAL.timberSilver);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, xBase, xBase + side * proj, LOFT_Y - 8 + k, LOFT_Y - 8 + k, z - 1, z + 1, PAL.timberSilver);
      }
    }
  }

  // 2F Mezzanine Walls (y = LOFT_Y + 1 .. PLATE_Y) with violet-timber & silver-slate lattice
  for (let y = LOFT_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= LOFT_Y + 2 || y === LOFT_Y + 16 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 18) <= 1 || x <= jA + 3 || x >= jB - 3;
      const col = isRail || isPost ? PAL.timberViolet : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const col = isRail || isPost ? PAL.timberViolet : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }
  clearBox(g, jA + 4, jB - 4, LOFT_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);
  // Open central double-height light well above the upright 1F silk loom (x = 76..126, z = 62..94)
  clearBox(g, 76, 126, LOFT_Y - 3, LOFT_Y + 2, 62, 94);
  // Mezzanine balcony railing overlooking the loom below
  for (let bx = 76; bx <= 126; bx += 4) {
    box(g, bx, bx, LOFT_Y + 1, LOFT_Y + 9, 61, 61, PAL.timberSilver);
    box(g, bx, bx, LOFT_Y + 1, LOFT_Y + 9, 95, 95, PAL.timberSilver);
  }
  box(g, 75, 127, LOFT_Y + 9, LOFT_Y + 10, 61, 62, PAL.timberViolet);
  box(g, 75, 127, LOFT_Y + 9, LOFT_Y + 10, 94, 95, PAL.timberViolet);

  // Flowing Violet & Silver Spider-Silk Brocade Drapes (`10 clothParts`) across arches & drying frames
  const drapes = [
    { gx: 48, gy: FLOOR1_Y + 34, gz: PLAN_D + 3, rot: [0, 0, 0], size: [0.625, 2.25], tint: PAL.silkViolet },
    { gx: 86, gy: FLOOR1_Y + 34, gz: PLAN_D + 3, rot: [0, 0, 0], size: [0.625, 2.25], tint: PAL.silkSilver },
    { gx: 130, gy: FLOOR1_Y + 34, gz: PLAN_D + 3, rot: [0, 0, 0], size: [0.625, 2.25], tint: PAL.silkAmethyst },
    { gx: 168, gy: FLOOR1_Y + 34, gz: PLAN_D + 3, rot: [0, 0, 0], size: [0.625, 2.25], tint: PAL.silkViolet },
    { gx: PLAN_MID - 28, gy: LOFT_Y + 16, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.75, 1.875], tint: PAL.silkAmethyst },
    { gx: PLAN_MID + 28, gy: LOFT_Y + 16, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.75, 1.875], tint: PAL.silkSilver },
    { gx: DYE_BASIN.x0 + 6, gy: DYE_BASIN.rimY + 12, gz: 72, rot: [0, -Math.PI * 0.5, 0], size: [0.875, 1.5], tint: PAL.silkViolet },
    { gx: DYE_BASIN.x0 + 6, gy: DYE_BASIN.rimY + 12, gz: 90, rot: [0, -Math.PI * 0.5, 0], size: [0.875, 1.5], tint: PAL.silkWhite },
    { gx: PLAN_B + 11, gy: FLOOR1_Y + 20, gz: 64, rot: [0, Math.PI * 0.5, 0], size: [1.0, 1.625], tint: PAL.silkAmethyst },
    { gx: PLAN_B + 11, gy: FLOOR1_Y + 20, gz: 98, rot: [0, Math.PI * 0.5, 0], size: [1.0, 1.625], tint: PAL.silkSilver },
  ];
  for (const d of drapes) clothRaw.push(d);
}

function buildFungalCanopyRoof(g, glassRaw) {
  // Two-tier sweeping curved mushroom-cap dome roof in clean 2-voxel stepped tiers (solid core for optimal greedy meshing)
  const rx1 = 88; // lower cap X semi-axis
  const rz1 = 62; // lower cap Z semi-axis
  const lowerBaseY = PLATE_Y - 2;
  const lowerTopY = PLATE_Y + 22;
  const lowerBands = Math.floor((lowerTopY - lowerBaseY) / 2);

  for (let band = 0; band <= lowerBands; band += 1) {
    const y0 = lowerBaseY + band * 2;
    const y1 = Math.min(lowerTopY, y0 + 1);
    const t = band / Math.max(1, lowerBands);
    const scale = Math.cos(t * Math.PI * 0.34);
    const curRx = Math.round(rx1 * scale);
    const curRz = Math.round(rz1 * scale);
    const chamfer = Math.round(Math.min(curRx, curRz) * 0.42);
    for (let dz = -curRz; dz <= curRz; dz += 1) {
      const adz = Math.abs(dz);
      const maxDx = adz > curRz - chamfer
        ? Math.max(2, curRx - Math.round((adz - (curRz - chamfer)) * (curRx / Math.max(1, curRz))))
        : curRx;
      for (let dx = -maxDx; dx <= maxDx; dx += 1) {
        const isRib = Math.abs(dx) <= 2 || Math.abs(dz) <= 2;
        const col = band === 0 ? PAL.roofGill : isRib ? PAL.roofAlt : PAL.roofMain;
        for (let y = y0; y <= y1; y += 1) {
          g.set(PLAN_MID + dx, y, PLAN_ZMID + dz, col);
        }
      }
    }
  }
  // Keep 2F ceiling cleanly hollow up to PLATE_Y - 2
  clearBox(g, PLAN_A, PLAN_B, LOFT_Y + 1, PLATE_Y - 2, PLAN_C, PLAN_D);

  // Glowing bioluminescent clerestory lantern pavilion between lower & upper fungal caps
  const drumRx = 40;
  const drumRz = 28;
  const dA = PLAN_MID - drumRx;
  const dB = PLAN_MID + drumRx;
  const dC = PLAN_ZMID - drumRz;
  const dD = PLAN_ZMID + drumRz;
  box(g, dA, dB, lowerTopY, lowerTopY + 1, dC, dD, PAL.timberViolet);
  box(g, dA, dB, lowerTopY + 8, lowerTopY + 9, dC, dD, PAL.timberViolet);
  for (const px of [dA, PLAN_MID - 16, PLAN_MID + 16, dB - 3]) {
    box(g, px, px + 3, lowerTopY + 2, lowerTopY + 7, dC, dC + 3, PAL.timberViolet);
    box(g, px, px + 3, lowerTopY + 2, lowerTopY + 7, dD - 3, dD, PAL.timberViolet);
  }
  for (const pz of [dC + 10, dD - 13]) {
    box(g, dA, dA + 3, lowerTopY + 2, lowerTopY + 7, pz, pz + 3, PAL.timberViolet);
    box(g, dB - 3, dB, lowerTopY + 2, lowerTopY + 7, pz, pz + 3, PAL.timberViolet);
  }
  box(g, dA + 4, dB - 4, lowerTopY + 3, lowerTopY + 6, dC + 4, dD - 4, PAL.fungalGlow, MAT_LAMP);
  glassRaw.push({ gx: PLAN_MID, gy: lowerTopY + 4.5, gz: dD, rot: [0, 0, 0], size: [2.5, 0.4375], tint: 0x7de3f5 });
  glassRaw.push({ gx: PLAN_MID, gy: lowerTopY + 4.5, gz: dC, rot: [0, Math.PI, 0], size: [2.5, 0.4375], tint: 0x7de3f5 });
  glassRaw.push({ gx: dA, gy: lowerTopY + 4.5, gz: PLAN_ZMID, rot: [0, -Math.PI * 0.5, 0], size: [1.875, 0.4375], tint: 0x7de3f5 });
  glassRaw.push({ gx: dB, gy: lowerTopY + 4.5, gz: PLAN_ZMID, rot: [0, Math.PI * 0.5, 0], size: [1.875, 0.4375], tint: 0x7de3f5 });

  // Upper crowning mushroom-cap dome (y = lowerTopY + 9 .. CROWN_Y) + silver-steel web-spire finial
  const capBaseY = lowerTopY + 9;
  const capBands = Math.floor((CROWN_Y - capBaseY) / 2);
  for (let band = 0; band <= capBands; band += 1) {
    const y0 = capBaseY + band * 2;
    const y1 = Math.min(CROWN_Y, y0 + 1);
    const t = band / Math.max(1, capBands);
    const curRx = Math.max(3, Math.round(52 * Math.cos(t * Math.PI * 0.48)));
    const curRz = Math.max(3, Math.round(38 * Math.cos(t * Math.PI * 0.48)));
    const chamfer = Math.round(Math.min(curRx, curRz) * 0.42);
    for (let dz = -curRz; dz <= curRz; dz += 1) {
      const adz = Math.abs(dz);
      const maxDx = adz > curRz - chamfer
        ? Math.max(2, curRx - Math.round((adz - (curRz - chamfer)) * (curRx / Math.max(1, curRz))))
        : curRx;
      for (let dx = -maxDx; dx <= maxDx; dx += 1) {
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const col = band === 0 ? PAL.roofGill : isRib ? PAL.roofAlt : PAL.roofMain;
        for (let y = y0; y <= y1; y += 1) {
          g.set(PLAN_MID + dx, y, PLAN_ZMID + dz, col);
        }
      }
    }
  }
  box(g, PLAN_MID - 2, PLAN_MID + 2, CROWN_Y + 1, CROWN_Y + 3, PLAN_ZMID - 2, PLAN_ZMID + 2, PAL.metalSilver, MAT_METAL);
  box(g, PLAN_MID - 1, PLAN_MID + 1, CROWN_Y + 4, CROWN_Y + 10, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalSilver, MAT_METAL);
  box(g, PLAN_MID - 1, PLAN_MID + 1, CROWN_Y + 6, CROWN_Y + 8, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.fungalGlow, MAT_LAMP);
}

function buildFourFacadeReliefAndSilkRacks(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped basalt buttress piers on all 4 facades
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  for (const px of [PLAN_A + 4, 86, 130, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, 58, 102, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: LOFT_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // East (+X) exterior taut silk-stretching & finished brocade drying frames (x = PLAN_B + 4 .. PLAN_B + 13)
  for (const rz of [54, 106]) {
    box(g, PLAN_B + 9, PLAN_B + 11, FLOOR1_Y + 1, FLOOR1_Y + 30, rz - 12, rz - 10, PAL.timberViolet);
    box(g, PLAN_B + 9, PLAN_B + 11, FLOOR1_Y + 1, FLOOR1_Y + 30, rz + 10, rz + 12, PAL.timberViolet);
    box(g, PLAN_B + 9, PLAN_B + 11, FLOOR1_Y + 28, FLOOR1_Y + 30, rz - 12, rz + 12, PAL.timberSilver);
    box(g, PLAN_B + 9, PLAN_B + 11, FLOOR1_Y + 6, FLOOR1_Y + 8, rz - 12, rz + 12, PAL.timberSilver);
    // Stretched translucent-white spider-silk threads inside frame
    for (let ty = FLOOR1_Y + 9; ty <= FLOOR1_Y + 27; ty += 3) {
      box(g, PLAN_B + 10, PLAN_B + 10, ty, ty, rz - 9, rz + 9, PAL.silkWhite);
    }
  }

  // Recessed bioluminescent lattice windows on 2F (all 4 facades) & 1F Rear
  const addWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    if (face === 'front' || face === 'rear') {
      const dir = face === 'front' ? 1 : -1;
      clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 1);
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 2, PAL.timberSilver);
      box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 2, PAL.timberSilver);
      box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timberViolet);
      box(g, center - wHalf - 4, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.timberViolet);
      box(g, center + wHalf + 2, center + wHalf + 4, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.timberViolet);
      glassRaw.push({ gx: center, gy: sillY + h * 0.5, gz: plane - dir * 1.5, rot: [0, face === 'front' ? 0 : Math.PI, 0], size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)], tint: 0x7de3f5 });
    } else {
      const dir = face === 'right' ? 1 : -1;
      clearBox(g, plane - dir * 5, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
      box(g, plane - dir * 1, plane + dir * 2, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.timberSilver);
      box(g, plane - dir * 1, plane + dir * 2, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.timberSilver);
      box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberViolet);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 4, center - wHalf - 2, PAL.timberViolet);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 4, PAL.timberViolet);
      glassRaw.push({ gx: plane - dir * 1.5, gy: sillY + h * 0.5, gz: center, rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0], size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)], tint: 0x7de3f5 });
    }
  };

  for (const wx of [64, 108, 152]) {
    addWin('front', jD, wx, LOFT_Y + 8, 7, 18);
    addWin('rear', jC, wx, LOFT_Y + 8, 7, 18);
  }
  for (const wx of [64, 152]) {
    addWin('rear', PLAN_C, wx, FLOOR1_Y + 18, 7, 20);
  }
  for (const wz of [58, 102]) {
    addWin('left', jA, wz, LOFT_Y + 8, 6, 18);
    addWin('right', jB, wz, LOFT_Y + 8, 6, 18);
  }

  // Projecting 2F violet-timber pilasters & horizontal silver-slate stringcourses on all 4 facades
  for (const px of [PLAN_A + 4, 86, 130, PLAN_B - 4]) {
    box(g, px - 2, px + 2, LOFT_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberViolet);
    box(g, px - 2, px + 2, LOFT_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.timberViolet);
  }
  for (const pz of [34, 64, 96, 126]) {
    box(g, jA - 3, jA - 1, LOFT_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberViolet);
    box(g, jB + 1, jB + 3, LOFT_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberViolet);
  }
  for (const sy of [LOFT_Y + 6, LOFT_Y + 28]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberSilver);
    box(g, jA, jB, sy, sy + 1, jD + 1, jD + 2, PAL.timberSilver);
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberSilver);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberSilver);
  }

  // Rear (-Z) projecting timber silk-drying balcony & rain hood
  box(g, PLAN_MID - 22, PLAN_MID + 22, LOFT_Y - 1, LOFT_Y + 1, jC - 9, jC - 1, PAL.timberViolet);
  for (let bx = PLAN_MID - 20; bx <= PLAN_MID + 20; bx += 4) {
    box(g, bx, bx + 1, LOFT_Y + 2, LOFT_Y + 10, jC - 9, jC - 8, PAL.timberSilver);
  }
  box(g, PLAN_MID - 22, PLAN_MID + 22, LOFT_Y + 10, LOFT_Y + 12, jC - 9, jC - 7, PAL.timberViolet);
}

function buildInteriorLoomAndStairs(g) {
  // 1. Monumental Upright Spider-Silk Loom in center of 1F weaving hall (x = 78 .. 122, z = 68 .. 76)
  box(g, 78, 82, FLOOR1_Y + 1, FLOOR1_Y + 46, 70, 74, PAL.timberViolet);
  box(g, 118, 122, FLOOR1_Y + 1, FLOOR1_Y + 46, 70, 74, PAL.timberViolet);
  box(g, 78, 122, FLOOR1_Y + 42, FLOOR1_Y + 46, 69, 75, PAL.timberSilver);
  box(g, 78, 122, FLOOR1_Y + 8, FLOOR1_Y + 11, 69, 75, PAL.timberSilver);
  // Crisp vertical silver-white spider-silk warp threads + half-woven violet brocade band
  for (let tx = 84; tx <= 116; tx += 3) {
    box(g, tx, tx, FLOOR1_Y + 12, FLOOR1_Y + 41, 72, 72, PAL.silkWhite);
  }
  box(g, 84, 116, FLOOR1_Y + 12, FLOOR1_Y + 24, 71, 73, PAL.silkAmethyst);
  box(g, 84, 116, FLOOR1_Y + 17, FLOOR1_Y + 19, 71, 73, PAL.silkSilver);

  // Twin silver silk-spool spinning benches on West side of 1F
  box(g, PLAN_A + 12, PLAN_A + 26, FLOOR1_Y + 1, FLOOR1_Y + 10, 44, 56, PAL.timberViolet);
  box(g, PLAN_A + 15, PLAN_A + 23, FLOOR1_Y + 11, FLOOR1_Y + 16, 47, 53, PAL.silkWhite);
  box(g, PLAN_A + 14, PLAN_A + 24, FLOOR1_Y + 1, FLOOR1_Y + 10, 96, 108, PAL.timberViolet);
  box(g, PLAN_A + 17, PLAN_A + 21, FLOOR1_Y + 11, FLOOR1_Y + 15, 100, 104, PAL.fungalGlow, MAT_LAMP);

  // 2. Solid 6-connected interior basalt staircase along North-East wall (x = 148 .. 170, z = 40 .. 84)
  clearBox(g, 146, 172, LOFT_Y - 4, LOFT_Y + 2, 40, 84);
  const steps = 27;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.5);
    box(g, 150, 170, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.floorA : PAL.plinthTrim);
  }
  for (let bz = 40; bz <= 84; bz += 4) {
    box(g, 145, 146, LOFT_Y + 1, LOFT_Y + 10, bz, bz, PAL.timberSilver);
  }
  box(g, 145, 147, LOFT_Y + 10, LOFT_Y + 11, 40, 84, PAL.timberViolet);

  // 3. 2F Mezzanine Finished Violet & Silver Brocade Bolt Racks
  for (const rx of [52, 68]) {
    box(g, rx - 5, rx + 5, LOFT_Y + 1, LOFT_Y + 12, PLAN_C + 10, PLAN_C + 22, PAL.timberViolet);
    box(g, rx - 4, rx + 4, LOFT_Y + 6, LOFT_Y + 9, PLAN_C + 11, PLAN_C + 21, PAL.silkAmethyst);
    box(g, rx - 4, rx + 4, LOFT_Y + 11, LOFT_Y + 14, PLAN_C + 11, PLAN_C + 21, PAL.silkSilver);
  }
}

const _SEM_MAT_BY_COL = new Map([
  [PAL.plinthA, 'ashlar'],
  [PAL.plinthB, 'stone'],
  [PAL.plinthTrim, 'ashlar'],
  [PAL.mossPlinth, 'foliage'],
  [PAL.wallPrimary, 'ashlar'],
  [PAL.wallSecondary, 'stone'],
  [PAL.floorA, 'ashlar'],
  [PAL.floorB, 'stone'],
  [PAL.timberSilver, 'timber'],
  [PAL.timberViolet, 'timber'],
  [PAL.roofMain, 'tile'],
  [PAL.roofAlt, 'tile'],
  [PAL.roofGill, 'tile'],
  [PAL.silkWhite, 'silk'],
  [PAL.silkSilver, 'silk'],
  [PAL.silkViolet, 'silk'],
  [PAL.silkAmethyst, 'silk'],
  [PAL.metalSilver, 'forged_metal'],
  [PAL.fungalGlow, 'emissive_rune'],
  [PAL.windowCyan, 'glass'],
  [PAL.foliageTeal, 'foliage'],
]);

function _attachSemanticMatResolver(g) {
  const resolveMat = (col, m) => {
    if (m !== undefined && m !== null && m !== 1 && m !== 'matte_voxel' && m !== 'unknown_solid' && m !== 'matte') {
      return m;
    }
    return _SEM_MAT_BY_COL.get(col) ?? 'ashlar';
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = typeof g.ellipsoid === 'function' ? g.ellipsoid.bind(g) : null;
  g.set = (x, y, z, col, m) => origSet(x, y, z, col, resolveMat(col, m));
  g.box = (x0, y0, z0, x1, y1, z1, col, m) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  if (origEllipsoid) {
    g.ellipsoid = (cx, cy, cz, rx, ry, rz, col, m) => origEllipsoid(cx, cy, cz, rx, ry, rz, col, resolveMat(col, m));
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  _attachSemanticMatResolver(g);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndDyeBasin(g);
  buildPointedArchShellAndMezzanine(g, glassRaw, clothRaw);
  buildFungalCanopyRoof(g, glassRaw);
  buildFourFacadeReliefAndSilkRacks(g, glassRaw);
  buildInteriorLoomAndStairs(g);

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
        tint: p.tint ?? 0x7de3f5,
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
        amplitude: cp.amplitude ?? 0.06,
        phase: +(idx * 0.72).toFixed(2),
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

  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.7188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.8188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.7188},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2141,"y":0.25,"z":0.1547},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2141,"y":0.25,"z":-0.5953},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2141,"y":0.25,"z":0.1547},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2141,"y":0.25,"z":1.1072},"yaw":3.1416},"contactLocal":{"position":{"x":1.2141,"y":0.25,"z":0.3572},"yaw":3.1416},"exitLocal":{"position":{"x":1.2141,"y":0.25,"z":1.1072},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2141,"y":0.25,"z":-0.0144},"yaw":3.1416},"contactLocal":{"position":{"x":1.2141,"y":0.25,"z":-0.7144},"yaw":3.1416},"exitLocal":{"position":{"x":1.2141,"y":0.25,"z":-0.0144},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.85,"z":3.6188},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.85,"z":2.7688},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.85,"z":3.6188},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.8188]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2141,0.25,-0.5953],"domain":"tailoring"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2141,0.25,0.3572]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2141,0.25,-0.7144],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.85,2.7688]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3626,10.9875,8.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4605,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.109,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4605,0.25,0],"yaw":0,"sizeM":[0.93,3.7,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loom_floor","floorId":0,"kind":"hall","x":-2.109,"z":0,"hx":2.2848,"hz":3.0163,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_bolt_store","floorId":0,"kind":"storage","x":2.3248,"z":0,"hx":2.069,"hz":3.0163,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_cutting_loft","floorId":1,"kind":"storage","x":-2.109,"z":0,"hx":2.2848,"hz":3.0163,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_weaver_quarters","floorId":1,"kind":"bedroom","x":2.3248,"z":0,"hx":2.069,"hz":3.0163,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loom_floor","to":"f0_bolt_store","points":[[-0.9666,0.25,0],[1.2903,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_cutting_loft","to":"f1_weaver_quarters","points":[[-0.9666,3.75,0],[1.2903,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_loom_floor","to":"f1_cutting_loft"}],"targets":[{"id":"target_f0_loom_floor","kind":"room","at":[-2.109,0.25,0]},{"id":"target_f0_bolt_store","kind":"room","at":[2.3248,0.25,0]},{"id":"target_f1_cutting_loft","kind":"room","at":[-2.109,3.75,0]},{"id":"target_f1_weaver_quarters","kind":"room","at":[2.3248,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loom_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loom_floor","floorId":0,"kind":"hall","x":-2.4605,"z":0,"hx":1.9333,"hz":3.0163,"floorY":0.25,"ceiling":3.35},{"roomId":"f0_bolt_store","floorId":0,"kind":"storage","x":1.9732,"z":0,"hx":2.4206,"hz":3.0163,"floorY":0.25,"ceiling":3.35},{"roomId":"f1_cutting_loft","floorId":1,"kind":"storage","x":-2.4605,"z":0,"hx":1.9333,"hz":3.0163,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_weaver_quarters","floorId":1,"kind":"bedroom","x":1.9732,"z":0,"hx":2.4206,"hz":3.0163,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loom_floor","to":"f0_bolt_store","points":[[-1.4939,0.25,0],[0.7629,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_cutting_loft","to":"f1_weaver_quarters","points":[[-1.4939,3.75,0],[0.7629,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_loom_floor","to":"f1_cutting_loft"}],"targets":[{"id":"target_f0_loom_floor","kind":"room","at":[-2.4605,0.25,0]},{"id":"target_f0_bolt_store","kind":"room","at":[1.9732,0.25,0]},{"id":"target_f1_cutting_loft","kind":"room","at":[-2.4605,3.75,0]},{"id":"target_f1_weaver_quarters","kind":"room","at":[1.9732,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loom_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_drow_silk_weaving_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_drow_silk_weaving_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
