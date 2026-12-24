/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la21_str_spice_driedfruit_arcade.js
 * LA21 Seat 4 Dedicated Mastercraft Architecture Module:
 * `c8_str_spice_driedfruit_arcade` (Striped-Awning Spice and Dried-Fruit Arcade / 香料干果廊)
 *
 * Signature Living Bazaar Street Colonnade and Two-Story Spice Shop Architecture:
 *  1. Grounded Sandstone Plinth & Continuous Three-Bay Stone Arcade: 16-cell (-1.00m) solid
 *     masonry foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), cobbled street apron, three vaulted sandstone front arches and twin
 *     side end-arches forming a fully walkable covered pedestrian colonnade.
 *  2. Eight Heaped Spice Bins, Glazed Ceramic Jars & Hanging Chili-Garlic Garlands: staggered
 *     oak spice hoppers brimming with saffron turmeric, crimson paprika, pistachio green, and
 *     raisin plum, paired with celadon and terracotta amphorae, burlap sacks, and hanging strings
 *     of dried chili peppers and garlic braids beneath the arcade lintels.
 *  3. Layered Woven Bazaar Awnings, Valances & Hanging Copper Lanterns: striped crimson, cream,
 *     indigo, and ochre sun canopies and pennants (`clothParts`), paired with hanging bronze-caged
 *     warm arcade lanterns and recessed multi-pane stained merchant windows (`glassPanes`).
 *  4. Cantilevered 2F Spice-Merchant Loft & Four-Facade True 3D Relief: four-way jettied 2F
 *     half-timbered gallery on carved cedar corbels, projecting front oriel bay windows, twin
 *     front and rear terracotta roof dormers, rear drying balcony, and a solid cedar staircase
 *     linking the 1F arcade and spice storeroom to the 2F merchant drying loft.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_spice_driedfruit_arcade';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid masonry foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 172;
const DIM_Z = 164;

const PLAN_A = 32;
const PLAN_B = 184;
const PLAN_C = 32;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80
const ARCADE_BACK_Z = 84; // Dividing shopfront wall between front colonnade (z = 84..128) and rear storeroom (z = 32..84)

const FLOOR1_Y = 18; // +0.125m sandstone arcade paving
const FLOOR2_Y = 72; // +3.50m 2F cantilevered spice-merchant loft
const PLATE_Y = 116; // +6.25m eave plate
const RIDGE_Y = 148; // +8.25m terracotta gable ridge

// Warm sandstone & bazaar spice palette (grounded in streetVoxelEngine.js)
const PAL = Object.freeze({
  plinthA: 0x6b6154,
  plinthB: 0x544b40,
  plinthTrim: 0x877b6c,
  cobbleA: 0x706c64,
  cobbleB: 0x5c5851,
  sandstoneA: 0xd6c4a3,
  sandstoneB: 0xbfa986,
  sandstoneTrim: 0xe6d7bc,
  wallPrimary: 0xded6c6,
  wallSecondary: 0xc8bea9,
  timberDark: 0x473120,
  timberLight: 0x75543a,
  crateWood: 0x946d49,
  wickerStraw: 0xcca85c,
  terracotta: 0xab593b,
  roofAlt: 0x8c452c,
  roofCopper: 0x3f7066,
  roofRidge: 0xc99a47,
  celadon: 0x7da394,
  shutterBlue: 0x3b5c73,
  clothRed: 0x9c3b36,
  clothCream: 0xe8dec7,
  clothIndigo: 0x374e78,
  clothOchre: 0xcc8c3b,
  spiceTurmeric: 0xe6a825,
  spicePaprika: 0xb83728,
  spicePistachio: 0x5c8f4a,
  spiceRaisin: 0x63334d,
  metalIron: 0x383d47,
  metalBronze: 0xc99a47,
  windowGlow: 0xffcc73,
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
  ownerNum: 815,
  name: '香料干果廊',
  nameEn: 'Striped-Awning Spice and Dried-Fruit Arcade',
  districtRole: 'bazaar_street',
  stories: 2,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  voxelSize: VS,
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.75]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 4),
    maxX: toGridLocalX(PLAN_B - 4),
    minZ: toGridLocalZ(PLAN_C + 4),
    maxZ: toGridLocalZ(PLAN_D - 4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_spice_arcade_colonnade_1f',
      name: '一层香料干果拱廊通道',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(ARCADE_BACK_Z + 2),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'three_bay_sandstone_arcade_walkway',
        'eight_heaped_spice_and_driedfruit_bins',
        'glazed_ceramic_spice_amphorae',
        'hanging_chili_and_garlic_garlands',
      ]),
    }),
    Object.freeze({
      id: 'rear_spice_storeroom_1f',
      name: '一层后部香料库房',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(ARCADE_BACK_Z - 2),
      }),
      passable: true,
      features: Object.freeze([
        'burlap_spice_sack_stacks',
        'brass_balance_weighing_table',
        'interior_cedar_staircase',
      ]),
    }),
    Object.freeze({
      id: 'upper_merchant_drying_loft_2f',
      name: '二层悬挑商铺与晾晒阁楼',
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
        'herb_and_fruit_drying_racks',
        'stained_glass_oriel_bay_windows',
        'merchant_ledger_desk',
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

const SANDSTONE_TRIM_P = paint('ashlar', PAL.sandstoneTrim);
const SANDSTONE_A_P = paint('ashlar', PAL.sandstoneA);
const SANDSTONE_B_P = paint('ashlar', PAL.sandstoneB);
const PLINTH_TRIM_P = paint('ashlar', PAL.plinthTrim);
const PLINTH_A_P = paint('ashlar', PAL.plinthA);
const PLINTH_B_P = paint('ashlar', PAL.plinthB);
const ROOF_ALT_P = paint('tile', PAL.roofAlt);
const ROOF_COPPER_P = paint('metal', PAL.roofCopper);
const ROOF_TERRA_P = paint('tile', PAL.terracotta);

function sandstoneTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 29 + block * 17) & 7;
  if (h === 0) return SANDSTONE_TRIM_P(x, y, z);
  if (h < 4) return SANDSTONE_A_P(x, y, z);
  return SANDSTONE_B_P(x, y, z);
}

function plinthTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 23 + block * 13) & 7;
  if (h === 0) return PLINTH_TRIM_P(x, y, z);
  if (h < 4) return PLINTH_A_P(x, y, z);
  return PLINTH_B_P(x, y, z);
}

function roofTileTone(x, y, z) {
  if (y % 4 === 0) return ROOF_ALT_P(x, y, z);
  if ((x + z) % 8 === 0) return ROOF_COPPER_P(x, y, z);
  return ROOF_TERRA_P(x, y, z);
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

function buildFoundationAndColonnade(g, glassRaw, clothRaw) {
  // 1. Deep grounded masonry foundation skirt (y = 0 .. GRADE) + street cobble apron
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 12; z <= PLAN_D + 16; z += 1) {
      for (let x = PLAN_A - 10; x <= PLAN_B + 10; x += 1) {
        const isStreet = y === GRADE && (z > PLAN_D + 2 || z < PLAN_C - 2 || x < PLAN_A - 2 || x > PLAN_B + 2);
        const col = isStreet
          ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : plinthTone(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }
  // Raised warm sandstone colonnade paving slab (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 2; z <= PLAN_D + 4; z += 1) {
      for (let x = PLAN_A - 2; x <= PLAN_B + 2; x += 1) {
        const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
        g.set(x, y, z, y === FLOOR1_Y ? (checker ? PAL.sandstoneA : PAL.sandstoneB) : plinthTone(x, y, z));
      }
    }
  }

  // 2. Three-Bay Carved Sandstone Arcade (Front z = PLAN_D - 5 .. PLAN_D)
  // Build solid sandstone arcade spandrel wall first, then carve 3 grand arches cleanly
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      for (let t = 0; t < 6; t += 1) {
        g.set(x, y, PLAN_D - t, sandstoneTone(x, y, PLAN_D - t));
      }
    }
  }
  // Carve 3 front vaulted arches (centers at x = 60, 108, 156; each clear width 32 voxels = 2.00m)
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const archCenters = [60, 108, 156];
  const archR = 16;
  const archSpring = FLOOR1_Y + 26;
  for (const cx of archCenters) {
    clearBox(g, cx - archR, cx + archR, FLOOR1_Y + 1, archSpring, PLAN_D - 7, PLAN_D + 3);
    for (let dx = -archR; dx <= archR; dx += 1) {
      const ah = Math.round(Math.sqrt(Math.max(0, archR * archR - dx * dx)) * 0.85);
      clearBox(g, cx + dx, cx + dx, archSpring, archSpring + ah, PLAN_D - 7, PLAN_D + 3);
    }
    archRing(frontStamp, {
      center: cx,
      spring: archSpring,
      radius: archR,
      thickness: 4,
      depth: 4,
      stone: PAL.sandstoneTrim,
      joint: PAL.plinthA,
      key: PAL.metalBronze,
    });
    // Hanging copper bazaar lantern suspended from each front arch crown
    const ly = archSpring + 6;
    box(g, cx, cx, ly + 4, archSpring + 13, PLAN_D - 3, PLAN_D - 2, PAL.metalIron, MAT_METAL);
    box(g, cx - 2, cx + 2, ly + 3, ly + 4, PLAN_D - 5, PLAN_D - 1, PAL.metalBronze, MAT_METAL);
    box(g, cx - 1, cx + 1, ly - 1, ly + 2, PLAN_D - 4, PLAN_D - 3, PAL.windowGlow, MAT_LAMP);
    box(g, cx - 2, cx + 2, ly - 2, ly - 1, PLAN_D - 5, PLAN_D - 1, PAL.metalBronze, MAT_METAL);
    glassRaw.push({ gx: cx, gy: ly + 0.5, gz: PLAN_D + 0.8, rot: [0, 0, 0], size: [0.3125, 0.375], tint: 0xffe08a });

    // Striped woven bazaar sun-awning (`clothParts`) projecting above each front arch
    box(g, cx - 17, cx + 17, FLOOR2_Y - 5, FLOOR2_Y - 4, PLAN_D + 1, PLAN_D + 9, PAL.timberDark);
    for (const px of [cx - 10, cx, cx + 10]) {
      box(g, px, px, FLOOR2_Y - 4, FLOOR2_Y - 3, PLAN_D + 8, PLAN_D + 9, PAL.metalBronze, MAT_METAL);
    }
    clothRaw.push({
      gx: cx,
      gy: FLOOR2_Y - 10,
      gz: PLAN_D + 8,
      rot: [0.35, 0, 0],
      size: [2.125, 1.0],
      tint: cx === 108 ? PAL.clothIndigo : PAL.clothRed,
    });
  }
  // Four heavy stepped sandstone arcade piers between/flanking the 3 front arches
  for (const px of [PLAN_A + 4, 84, 132, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.sandstoneA, trim: PAL.sandstoneTrim });
  }

  // 3. West (-X) & East (+X) 1F Walls: open vaulted colonnade end-arches (z = 88..122) + solid storeroom rear walls (z = 32..88)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      for (let t = 0; t < 5; t += 1) {
        g.set(PLAN_A + t, y, z, sandstoneTone(PLAN_A + t, y, z));
        g.set(PLAN_B - t, y, z, sandstoneTone(PLAN_B - t, y, z));
      }
    }
    // Rear (-Z) solid sandstone storeroom wall
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, PLAN_C + t, sandstoneTone(x, y, PLAN_C + t));
      }
    }
    // Dividing shopfront wall between front arcade and rear storeroom (z = ARCADE_BACK_Z - 3 .. ARCADE_BACK_Z)
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, ARCADE_BACK_Z - t, PAL.wallPrimary);
      }
    }
  }
  // Carve West & East passable colonnade end-arches (center z = 106, radius 13)
  const sideCz = 106;
  const sideR = 13;
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  clearBox(g, PLAN_A - 3, PLAN_A + 6, FLOOR1_Y + 1, archSpring, sideCz - sideR, sideCz + sideR);
  clearBox(g, PLAN_B - 6, PLAN_B + 3, FLOOR1_Y + 1, archSpring, sideCz - sideR, sideCz + sideR);
  for (let dz = -sideR; dz <= sideR; dz += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, sideR * sideR - dz * dz)) * 0.8);
    clearBox(g, PLAN_A - 3, PLAN_A + 6, archSpring, archSpring + ah, sideCz + dz, sideCz + dz);
    clearBox(g, PLAN_B - 6, PLAN_B + 3, archSpring, archSpring + ah, sideCz + dz, sideCz + dz);
  }
  archRing(leftStamp, { center: sideCz, spring: archSpring, radius: sideR, thickness: 4, depth: 4, stone: PAL.sandstoneTrim, joint: PAL.plinthA, key: PAL.metalBronze });
  archRing(rightStamp, { center: sideCz, spring: archSpring, radius: sideR, thickness: 4, depth: 4, stone: PAL.sandstoneTrim, joint: PAL.plinthA, key: PAL.metalBronze });

  // Inner arched doorway connecting arcade to rear spice storeroom (x = PLAN_MID, z = ARCADE_BACK_Z)
  clearBox(g, PLAN_MID - 12, PLAN_MID + 12, FLOOR1_Y + 1, FLOOR1_Y + 30, ARCADE_BACK_Z - 5, ARCADE_BACK_Z + 2);
  box(g, PLAN_MID - 14, PLAN_MID + 14, FLOOR1_Y + 30, FLOOR1_Y + 32, ARCADE_BACK_Z - 4, ARCADE_BACK_Z + 1, PAL.timberDark);

  // Rear (-Z) arched service doorway to alley
  clearBox(g, PLAN_MID - 12, PLAN_MID + 12, FLOOR1_Y + 1, FLOOR1_Y + 28, PLAN_C - 4, PLAN_C + 6);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  archRing(rearStamp, { center: PLAN_MID, spring: FLOOR1_Y + 24, radius: 12, thickness: 3, depth: 4, stone: PAL.sandstoneTrim, joint: PAL.plinthA, key: PAL.metalBronze });
}

function buildSpiceBinsAndArcadeCounters(g) {
  // Eight staggered wooden spice & dried-fruit hoppers along the arcade shopfront (z = ARCADE_BACK_Z + 2 .. ARCADE_BACK_Z + 14)
  const spiceBins = [
    { x0: 44, x1: 56, col: PAL.spiceTurmeric },
    { x0: 58, x1: 70, col: PAL.spicePaprika },
    { x0: 72, x1: 84, col: PAL.spiceRaisin },
    { x0: 86, x1: 94, col: PAL.spicePistachio },
    { x0: 122, x1: 130, col: PAL.spiceTurmeric },
    { x0: 132, x1: 144, col: PAL.spiceRaisin },
    { x0: 146, x1: 158, col: PAL.spicePaprika },
    { x0: 160, x1: 172, col: PAL.spicePistachio },
  ];
  for (const [idx, bin] of spiceBins.entries()) {
    const zF = ARCADE_BACK_Z + (idx % 2 === 0 ? 12 : 10);
    // Wooden display hopper box
    box(g, bin.x0, bin.x1, FLOOR1_Y + 1, FLOOR1_Y + 11, ARCADE_BACK_Z + 2, zF, PAL.crateWood);
    box(g, bin.x0, bin.x1, FLOOR1_Y + 11, FLOOR1_Y + 12, ARCADE_BACK_Z + 2, zF, PAL.timberDark);
    // Conical heaped spice mound inside hopper
    box(g, bin.x0 + 1, bin.x1 - 1, FLOOR1_Y + 11, FLOOR1_Y + 13, ARCADE_BACK_Z + 3, zF - 1, bin.col);
    box(g, bin.x0 + 3, bin.x1 - 3, FLOOR1_Y + 14, FLOOR1_Y + 15, ARCADE_BACK_Z + 5, zF - 3, bin.col);
  }

  // Glazed celadon & terracotta ceramic spice amphorae flanking the front arcade piers
  const jars = [
    { x: 40, z: 118, col: PAL.celadon },
    { x: 80, z: 118, col: PAL.terracotta },
    { x: 88, z: 118, col: PAL.celadon },
    { x: 128, z: 118, col: PAL.terracotta },
    { x: 136, z: 118, col: PAL.celadon },
    { x: 176, z: 118, col: PAL.terracotta },
  ];
  for (const j of jars) {
    box(g, j.x - 2, j.x + 2, FLOOR1_Y + 1, FLOOR1_Y + 8, j.z - 2, j.z + 2, j.col);
    box(g, j.x - 1, j.x + 1, FLOOR1_Y + 9, FLOOR1_Y + 11, j.z - 1, j.z + 1, j.col);
    box(g, j.x - 2, j.x + 2, FLOOR1_Y + 11, FLOOR1_Y + 11, j.z - 2, j.z + 2, PAL.wickerStraw);
  }

  // Hanging dried red chili peppers & garlic braids suspended from timber arcade cross-beams
  for (let gx = 46; gx <= 170; gx += 12) {
    if (Math.abs(gx - PLAN_MID) < 12) continue;
    const isChili = (gx / 12) % 2 === 0;
    box(g, gx, gx + 1, FLOOR2_Y - 12, FLOOR2_Y - 5, ARCADE_BACK_Z + 4, ARCADE_BACK_Z + 5, isChili ? PAL.spicePaprika : PAL.clothCream);
  }
}

function buildUpperMerchantLoftAndRoof(g, glassRaw, clothRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // 1. 4-Way Jettied 2F Floor Deck & Carved Cedar Corbels
  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark);
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? PAL.timberDark : PAL.timberLight);
    }
  }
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

  // 2. 2F Half-Timbered Spice Merchant Loft Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 22 || y === FLOOR2_Y + 23 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 19) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isBrace = y > FLOOR2_Y + 23 && y < PLATE_Y - 2 && Math.abs(((x - jA) % 19) - Math.floor((y - FLOOR2_Y - 23) * 0.7)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isBrace = y > FLOOR2_Y + 23 && y < PLATE_Y - 2 && Math.abs(((z - jC) % 16) - Math.floor((y - FLOOR2_Y - 23) * 0.7)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // 3. Projecting 2F Carved Timber Oriel Bay Windows on Front Facade (x = 60, 108, 156)
  for (const bx of [60, 108, 156]) {
    box(g, bx - 12, bx + 12, FLOOR2_Y + 6, FLOOR2_Y + 8, jD, jD + 6, PAL.timberDark);
    box(g, bx - 12, bx + 12, FLOOR2_Y + 34, FLOOR2_Y + 36, jD, jD + 6, PAL.timberDark);
    box(g, bx - 12, bx - 10, FLOOR2_Y + 8, FLOOR2_Y + 34, jD + 1, jD + 6, PAL.timberDark);
    box(g, bx + 10, bx + 12, FLOOR2_Y + 8, FLOOR2_Y + 34, jD + 1, jD + 6, PAL.timberDark);
    clearBox(g, bx - 9, bx + 9, FLOOR2_Y + 9, FLOOR2_Y + 33, jD - 4, jD + 5);
    // Ornate lattice mullions
    box(g, bx - 1, bx + 1, FLOOR2_Y + 9, FLOOR2_Y + 33, jD + 4, jD + 5, PAL.timberDark);
    box(g, bx - 9, bx + 9, FLOOR2_Y + 21, FLOOR2_Y + 22, jD + 4, jD + 5, PAL.timberDark);
    // Mini copper-trimmed bay hood
    for (let step = 0; step < 6; step += 1) {
      box(g, bx - 13, bx + 13, FLOOR2_Y + 39 - Math.floor(step * 0.5), FLOOR2_Y + 40 - Math.floor(step * 0.5), jD + 1 + step, jD + 1 + step, PAL.roofCopper);
    }
    glassRaw.push({
      gx: bx,
      gy: FLOOR2_Y + 21,
      gz: jD + 4.5,
      rot: [0, 0, 0],
      size: [+(18 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      tint: bx === 108 ? 0xffd98a : 0xffe8a3,
    });
  }

  // 4. Main Terracotta-and-Copper Gable Roof + Twin Front & Rear Dormers
  const eaveA = jA - 7;
  const eaveB = jB + 7;
  const eaveC = jC - 7;
  const eaveD = jD + 7;
  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    for (let x = eaveA; x <= eaveB; x += 1) {
      for (let t = 0; t < 3; t += 1) {
        const y = roofY - t;
        g.set(x, y, z, t === 0 ? roofTileTone(x, y, z) : PAL.timberDark);
      }
    }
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
  box(g, eaveA - 1, eaveB + 1, RIDGE_Y, RIDGE_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge, MAT_METAL);
  for (const fx of [eaveA, eaveB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y + 3, RIDGE_Y + 9, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalBronze, MAT_METAL);
  }

  // Twin Front & Twin Rear Pitched Roof Dormer Windows
  for (const side of [-1, 1]) {
    const faceZ = side > 0 ? jD - 2 : jC + 2;
    const innerZ = side > 0 ? jD - 18 : jC + 18;
    for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
      const yBase = PLATE_Y + 4;
      const yTop = PLATE_Y + 19;
      box(g, dx - 9, dx + 9, yBase, yTop, Math.min(faceZ, innerZ), Math.max(faceZ, innerZ), PAL.wallPrimary);
      clearBox(g, dx - 5, dx + 5, yBase + 3, yTop - 3, faceZ - side * 2, faceZ + side * 2);
      box(g, dx, dx, yBase + 3, yTop - 3, faceZ - side, faceZ, PAL.timberDark);
      for (let rx = -11; rx <= 11; rx += 1) {
        const dy = yTop + 7 - Math.round(Math.abs(rx) * 0.62);
        box(g, dx + rx, dx + rx, dy, dy + 1, Math.min(faceZ + side * 3, innerZ), Math.max(faceZ + side * 3, innerZ), PAL.terracotta);
      }
      glassRaw.push({
        gx: dx,
        gy: (yBase + yTop) * 0.5,
        gz: faceZ + side * 1.6,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)],
        tint: 0xffd98a,
      });
    }
  }

  // Vertical colorful bazaar guild banners (`clothParts`) on Front, Rear, West, East
  const banners = [
    { gx: 84, gy: FLOOR2_Y + 20, gz: jD + 4, rot: [0, 0, 0], size: [0.75, 1.875], tint: PAL.clothOchre },
    { gx: 132, gy: FLOOR2_Y + 20, gz: jD + 4, rot: [0, 0, 0], size: [0.75, 1.875], tint: PAL.clothCream },
    { gx: PLAN_MID - 28, gy: FLOOR2_Y + 20, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.75, 1.875], tint: PAL.clothRed },
    { gx: PLAN_MID + 28, gy: FLOOR2_Y + 20, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.75, 1.875], tint: PAL.clothIndigo },
    { gx: jA - 4, gy: FLOOR2_Y + 20, gz: PLAN_ZMID, rot: [0, -Math.PI * 0.5, 0], size: [0.75, 1.75], tint: PAL.clothOchre },
  ];
  for (const b of banners) {
    const topY = Math.round(b.gy + (b.size[1] * 0.5) / VS);
    const halfW = Math.ceil((b.size[0] * 0.5) / VS);
    if (b.gz > jD) {
      box(g, b.gx - halfW, b.gx + halfW, topY - 1, topY, jD, b.gz + 1, PAL.timberDark);
      for (const px of [b.gx - 3, b.gx, b.gx + 3]) {
        box(g, px, px, topY - 1, topY, b.gz + 1, b.gz + 1, PAL.metalBronze, MAT_METAL);
      }
    } else if (b.gz < jC) {
      box(g, b.gx - halfW, b.gx + halfW, topY - 1, topY, b.gz - 1, jC, PAL.timberDark);
      for (const px of [b.gx - 3, b.gx, b.gx + 3]) {
        box(g, px, px, topY - 1, topY, b.gz - 1, b.gz - 1, PAL.metalBronze, MAT_METAL);
      }
    } else if (b.gx < jA) {
      box(g, b.gx - 1, jA, topY - 1, topY, b.gz - halfW, b.gz + halfW, PAL.timberDark);
      for (const pz of [b.gz - 3, b.gz, b.gz + 3]) {
        box(g, b.gx - 1, b.gx - 1, topY - 1, topY, pz, pz, PAL.metalBronze, MAT_METAL);
      }
    }
    clothRaw.push(b);
  }
}

function carveSideOrRearWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  if (face === 'rear') {
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - 1, plane + 5);
    box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - 2, plane + 1, PAL.sandstoneTrim);
    box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - 2, plane + 1, PAL.sandstoneTrim);
    box(g, center, center, sillY, topY, plane + 1, plane + 2, PAL.timberDark);
    box(g, center - wHalf - 5, center - wHalf - 2, sillY, topY, plane - 2, plane - 1, PAL.shutterBlue);
    box(g, center + wHalf + 2, center + wHalf + 5, sillY, topY, plane - 2, plane - 1, PAL.shutterBlue);
    glassRaw.push({
      gx: center,
      gy: sillY + h * 0.5,
      gz: plane + 1.5,
      rot: [0, Math.PI, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    clearBox(g, plane - dir * 5, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
    box(g, plane - dir * 1, plane + dir * 2, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.sandstoneTrim);
    box(g, plane - dir * 1, plane + dir * 2, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.sandstoneTrim);
    box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberDark);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 5, center - wHalf - 2, PAL.shutterBlue);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 5, PAL.shutterBlue);
    glassRaw.push({
      gx: plane - dir * 1.5,
      gy: sillY + h * 0.5,
      gz: center,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  }
}

function buildRearAndSideRelief(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped sandstone corner & mid-wall buttresses on Rear, West, East
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);
  for (const px of [PLAN_A + 4, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 4]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.sandstoneA, trim: PAL.sandstoneTrim });
  }
  for (const pz of [PLAN_C + 5, ARCADE_BACK_Z, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.sandstoneA, trim: PAL.sandstoneTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.sandstoneA, trim: PAL.sandstoneTrim });
  }

  // Rear (-Z) 1F service canopy porch & 2F projecting herb-drying balcony
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR2_Y - 12, PLAN_C - 11, PLAN_C - 8, PAL.timberDark);
  }
  for (let step = 0; step <= 12; step += 1) {
    const py = FLOOR2_Y - 3 - Math.floor(step * 0.55);
    box(g, PLAN_MID - 20, PLAN_MID + 20, py, py + 1, PLAN_C - step, PLAN_C - step, roofTileTone(PLAN_MID, py, PLAN_C - step));
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y - 1, FLOOR2_Y + 1, jC - 8, jC - 1, PAL.timberDark);
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    box(g, bx, bx + 1, FLOOR2_Y + 2, FLOOR2_Y + 11, jC - 8, jC - 7, PAL.timberLight);
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y + 11, FLOOR2_Y + 13, jC - 8, jC - 6, PAL.timberDark);

  // Recessed shuttered windows on Rear, West, East
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveSideOrRearWindow(g, 'rear', PLAN_C, wx, FLOOR1_Y + 18, 7, 20, glassRaw);
    carveSideOrRearWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
  }
  carveSideOrRearWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, glassRaw);
  for (const wz of [58, 102]) {
    carveSideOrRearWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
    carveSideOrRearWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }
  carveSideOrRearWindow(g, 'left', PLAN_A, 58, FLOOR1_Y + 18, 6, 18, glassRaw);
  carveSideOrRearWindow(g, 'right', PLAN_B, 58, FLOOR1_Y + 18, 6, 18, glassRaw);

  // Projecting 2F pilasters & horizontal stringcourses on Rear, West, East
  for (const px of [PLAN_A + 4, PLAN_A + 46, PLAN_B - 46, PLAN_B - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberDark);
  }
  for (const pz of [34, 66, 94, 126]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberLight);
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberLight);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberLight);
  }

  // Projecting West & East gable louver dormers
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    box(g, gx0, gx1, PLATE_Y + 2, PLATE_Y + 15, PLAN_ZMID - 10, PLAN_ZMID + 10, PAL.timberDark);
    clearBox(g, side < 0 ? gx0 : gx0 + 1, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 5, PLATE_Y + 12, PLAN_ZMID - 7, PLAN_ZMID + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 11; ly += 3) {
      box(g, gx0 + 1, gx1 - 1, ly, ly, PLAN_ZMID - 7, PLAN_ZMID + 7, PAL.timberLight);
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 22 - Math.round(Math.abs(dz) * 0.58);
      box(g, gx0 - (side < 0 ? 1 : 0), gx1 + (side > 0 ? 1 : 0), hy, hy + 1, PLAN_ZMID + dz, PLAN_ZMID + dz, PAL.terracotta);
    }
  }
}

function buildInteriorStoreroomAndStairs(g) {
  // 1F Rear Spice Storeroom burlap sack stacks & brass weighing table
  box(g, PLAN_A + 10, PLAN_A + 28, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_C + 10, PLAN_C + 24, PAL.wickerStraw);
  box(g, PLAN_A + 14, PLAN_A + 24, FLOOR1_Y + 11, FLOOR1_Y + 17, PLAN_C + 12, PLAN_C + 22, PAL.clothCream);
  box(g, PLAN_MID - 32, PLAN_MID - 16, FLOOR1_Y + 1, FLOOR1_Y + 10, PLAN_C + 16, PLAN_C + 28, PAL.timberDark);
  box(g, PLAN_MID - 25, PLAN_MID - 23, FLOOR1_Y + 11, FLOOR1_Y + 16, PLAN_C + 21, PLAN_C + 23, PAL.metalBronze, MAT_METAL);

  // Solid 6-connected interior cedar staircase in North-East storeroom (x = 148 .. 170, z = 40 .. 76)
  clearBox(g, 146, 172, FLOOR2_Y - 4, FLOOR2_Y + 2, 40, 78);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 76 - Math.floor(s * 1.35);
    box(g, 150, 170, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.timberLight : PAL.timberDark);
  }
  for (let bz = 40; bz <= 78; bz += 4) {
    box(g, 145, 146, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.timberDark);
  }
  box(g, 145, 147, FLOOR2_Y + 11, FLOOR2_Y + 12, 40, 78, PAL.timberLight);

  // 2F Herb & Dried-Fruit Drying Racks + Merchant Ledger Desk
  for (const rx of [56, 86]) {
    box(g, rx - 8, rx + 8, FLOOR2_Y + 1, FLOOR2_Y + 14, PLAN_C + 12, PLAN_C + 26, PAL.timberDark);
    box(g, rx - 7, rx + 7, FLOOR2_Y + 7, FLOOR2_Y + 9, PLAN_C + 13, PLAN_C + 25, PAL.spicePistachio);
    box(g, rx - 7, rx + 7, FLOOR2_Y + 13, FLOOR2_Y + 15, PLAN_C + 13, PLAN_C + 25, PAL.spiceTurmeric);
  }
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 18, FLOOR2_Y + 22, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.windowGlow, MAT_LAMP);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndColonnade(g, glassRaw, clothRaw);
  buildSpiceBinsAndArcadeCounters(g);
  buildUpperMerchantLoftAndRoof(g, glassRaw, clothRaw);
  buildRearAndSideRelief(g, glassRaw);
  buildInteriorStoreroomAndStairs(g);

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
        tint: p.tint ?? 0xffd98a,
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

  h.paletteAccentHex = shadeColorHex(PAL.terracotta, 0.94);

  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spice_arcade_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_spice_arcade_station',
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
      id: 'spice_driedfruit_arcade_station',
      kind: 'station',
      domain: 'spice_arcade',
      socket: 'sock_spice_arcade_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_spice_arcade_colonnade_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":2.8,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_spice_arcade_colonnade_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_spice_arcade_colonnade_1f","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":2.8,"floorY":0,"ceiling":3.5},{"roomId":"ground_spice_arcade_colonnade_1f_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.8}],"connectors":[{"id":"door_alt_ground_spice_arcade_colonnade_1f_alcove","kind":"doorway","from":"ground_spice_arcade_colonnade_1f","to":"ground_spice_arcade_colonnade_1f_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"ground_spice_arcade_colonnade_1f_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_spice_arcade_colonnade_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
