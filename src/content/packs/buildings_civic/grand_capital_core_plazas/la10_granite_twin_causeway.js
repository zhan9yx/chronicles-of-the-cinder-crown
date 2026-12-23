/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_granite_twin_causeway.js
 * Session 4 LA10 Batch B Seat 8 Dedicated Mastercraft Architecture Module:
 * `c9_cap_iv_granite_twin_causeway` (Twin-Bastion Granite Causeway Gate / 双塔关栈桥)
 *
 * Ironvein Mountain Capital Tectonic Systems:
 *  1. Twin Battered Granite Bastion Towers (东西双座花岗岩收分箭塔): deep solid granite piers
 *     grounded to `minY = -0.875m`, stepped corner buttresses, copper-banded belt courses,
 *     cantilevered stone machicolation corbels, crenellated battlements, and summit mountain-vein
 *     forged-iron beacon braziers (`emissive_lamp`).
 *  2. Spanned Cutwater Stone Arch & Through-Passage Thoroughfare: wide `3.00m x 3.50m` caravan
 *     archway passing completely through `+z` and `-z`, framed by `archRing` granite voussoirs,
 *     `steppedPier` flank abutments, retracted forged-iron portcullis teeth & hoisting chains
 *     mounted above clear doorway height, and hanging Ironvein garrison war-banners (`clothParts`).
 *  3. Elevated Iron-Ribbed Glazed Skybridge Gallery: 2F enclosed-and-glazed causeway gallery
 *     spanning between the twin bastions with forged-iron structural ribs, copper-framed arched
 *     lookout windows (`glassPanes`), suspension iron tie-chains, and pitched riveted-copper roof.
 *  4. Walkable Multi-Level Bastion & Skybridge Interior: 1F open caravan thoroughfare flanked by
 *     West and East guardhouses with arched interior doorways, twin internal stone-and-timber
 *     staircases ascending to the 2F bastion rooms and continuous cross-bridge gallery.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_granite_twin_causeway';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid granite pier foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 18;
const PLAN_B = 178;
const PLAN_C = 22;
const PLAN_D = 118;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98

const WEST_X0 = PLAN_A; // 18
const WEST_X1 = 64;
const EAST_X0 = 132;
const EAST_X1 = PLAN_B; // 178
const BRIDGE_Z0 = 30;
const BRIDGE_Z1 = 110;

const FLOOR2 = 74; // 1F height = 60 cells (3.75m) -> 3.50m clear arch + vault crown
const PLATE = 120; // Skybridge eave plate; twin towers continue to y = 144 + braziers to y = 160
const TOWER_TOP = 142;
const TREADS = 18;

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '双塔关栈桥',
  nameEn: 'Twin-Bastion Granite Causeway Gate',
  capitalKey: 'ironvein',
  throughPassage: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  towerTop: TOWER_TOP,
  treads: TREADS,
  span: Object.freeze([196, 172, 140]),
  minY: ORIGIN_Y,
  doorW: 48 * VS, // 3.00m
  doorH: 56 * VS, // 3.50m
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  throughPassage: true,
  floors: Object.freeze([0, +((FLOOR2 - GRADE) * VS).toFixed(4)]),
  rooms: Object.freeze([
    'central_caravan_causeway_arch_1f',
    'west_bastion_guardhouse_1f',
    'east_bastion_guardhouse_1f',
    'elevated_iron_rib_skybridge_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - GRADE) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(48 * VS).toFixed(4),
    height: +(56 * VS).toFixed(4),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 18);
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function metalBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 16) + Math.floor(x / 18) + Math.floor(z / 18)) & 1];
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x3a3d45), // granite_plinth
    granite: paint('ashlar', 0x646972), // dressed_granite
    graniteLight: paint('ashlar', 0x888d96), // light_granite_quoin
    trim: paint('ashlar', 0xa8acb4), // carved_stone_trim
    basalt: paint('ashlar', 0x454952), // basalt_masonry
    roadCobble: paint('ashlar', 0x585c64), // cobblestone_paving
    floor2: paint('ashlar', 0x70757e), // flagstone_floor
    timber: paint('timber', 0x4b3322), // heavy_timber
    copper: paint('metal', 0x4a7d6d), // verdigris_copper_roof
    copperDark: paint('metal', 0x355c50), // aged_copper_roof
    bronze: paint('metal', 0xb87d3b), // cast_bronze_trim
    iron: paint('metal', 0x2b3038), // forged_iron
    ironLight: paint('metal', 0x424954), // brushed_iron
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1);
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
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

function stampBastionButtressZ(g, cx, zWall, dirZ, yTop, m) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  fillRegion(g, cx - 4, 0, Math.min(z1, z4), cx + 4, GRADE + 12, Math.max(z1, z4), m.plinth);
  fillRegion(g, cx - 4, GRADE + 13, Math.min(z1, z4), cx + 4, GRADE + 14, Math.max(z1, z4), m.trim);
  fillRegion(g, cx - 3, GRADE + 15, Math.min(z1, z3), cx + 3, FLOOR2 - 2, Math.max(z1, z3), m.graniteLight);
  fillRegion(g, cx - 4, FLOOR2 - 1, Math.min(z1, z4), cx + 4, FLOOR2 + 1, Math.max(z1, z4), m.bronze, MAT_METAL);
  fillRegion(g, cx - 3, FLOOR2 + 2, Math.min(z1, z2), cx + 3, yTop - 3, Math.max(z1, z2), m.graniteLight);
  fillRegion(g, cx - 4, yTop - 2, Math.min(z1, z3), cx + 4, yTop, Math.max(z1, z3), m.trim);
}

function stampBastionButtressX(g, xWall, cz, dirX, yTop, m) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  fillRegion(g, Math.min(x1, x4), 0, cz - 4, Math.max(x1, x4), GRADE + 12, cz + 4, m.plinth);
  fillRegion(g, Math.min(x1, x4), GRADE + 13, cz - 4, Math.max(x1, x4), GRADE + 14, cz + 4, m.trim);
  fillRegion(g, Math.min(x1, x3), GRADE + 15, cz - 3, Math.max(x1, x3), FLOOR2 - 2, cz + 3, m.graniteLight);
  fillRegion(g, Math.min(x1, x4), FLOOR2 - 1, cz - 4, Math.max(x1, x4), FLOOR2 + 1, cz + 4, m.bronze, MAT_METAL);
  fillRegion(g, Math.min(x1, x2), FLOOR2 + 2, cz - 3, Math.max(x1, x2), yTop - 3, cz + 3, m.graniteLight);
  fillRegion(g, Math.min(x1, x3), yTop - 2, cz - 4, Math.max(x1, x3), yTop, cz + 4, m.trim);
}

function stampCopperHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), m.iron, MAT_METAL);
  }
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), m.copper, MAT_METAL);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.copperDark, MAT_METAL);
}

function stampCopperHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, m.iron, MAT_METAL);
  }
  fillRegion(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, m.copper, MAT_METAL);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.copperDark, MAT_METAL);
}

function carveBastionWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, m, panes, tint = 0xcfe8f0,
}) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);
  // Copper-bound granite surround & keystone
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.graniteLight);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.bronze, MAT_METAL);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zSillOut), wx + halfW + 2, wy - 1, Math.max(zMullion, zSillOut), m.trim);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.graniteLight);
  }

  if (!isFar) {
    fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, m.bronze, MAT_METAL);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.bronze, MAT_METAL);
  }

  if (hoodProj > 0) {
    stampCopperHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zMullion + 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2 + 0.4) * VS).toFixed(3), +((height - 0.4) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveBastionWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, m, panes, tint = 0xcfe8f0,
}) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 1, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.graniteLight);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.bronze, MAT_METAL);
  fillRegion(g, Math.min(xMullion, xSillOut), wy - 2, wz - halfD - 2, Math.max(xMullion, xSillOut), wy - 1, wz + halfD + 2, m.trim);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.graniteLight);
  }

  if (!isFar) {
    fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, m.bronze, MAT_METAL);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.bronze, MAT_METAL);
  }

  if (hoodProj > 0) {
    stampCopperHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: xMullion + 0.5,
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2 + 0.4) * VS).toFixed(3), +((height - 0.4) * VS).toFixed(3)],
      tint,
    });
  }
}

function stampIronLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), m.iron, MAT_METAL);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.bronze, MAT_METAL);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, 0xffbe55, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.iron, MAT_METAL);
}

function stampTowerCrownAndBrazier(g, x0, x1, z0, z1, topY, m, isFar = false) {
  // Cantilevered stone machicolation corbels all around top of bastion
  for (let x = x0 - 2; x <= x1 + 2; x += 6) {
    fillRegion(g, x, topY - 10, z0 - 3, x + 2, topY - 6, z0 - 1, m.trim);
    fillRegion(g, x, topY - 10, z1 + 1, x + 2, topY - 6, z1 + 3, m.trim);
  }
  for (let z = z0 - 2; z <= z1 + 2; z += 6) {
    fillRegion(g, x0 - 3, topY - 10, z, x0 - 1, topY - 6, z + 2, m.trim);
    fillRegion(g, x1 + 1, topY - 10, z, x1 + 3, topY - 6, z + 2, m.trim);
  }
  // Overhanging parapet deck & copper-riveted cornice
  fillRegion(g, x0 - 3, topY - 5, z0 - 3, x1 + 3, topY - 2, z1 + 3, m.graniteLight);
  fillRegion(g, x0 - 3, topY - 1, z0 - 3, x1 + 3, topY, z1 + 3, m.copper, MAT_METAL);
  clearRegion(g, x0 + 3, topY - 1, z0 + 3, x1 - 3, topY + 12, z1 - 3);
  fillRegion(g, x0 + 3, topY - 2, z0 + 3, x1 - 3, topY - 2, z1 - 3, m.roadCobble);

  // Stepped crenellations (merlons & embrasures) around all 4 parapet sides
  for (let x = x0 - 3; x <= x1 + 3; x += 9) {
    const mx1 = Math.min(x1 + 3, x + 5);
    fillRegion(g, x, topY + 1, z0 - 3, mx1, topY + 6, z0, m.graniteLight);
    fillRegion(g, x, topY + 7, z0 - 3, mx1, topY + 8, z0, m.trim);
    fillRegion(g, x, topY + 1, z1, mx1, topY + 6, z1 + 3, m.graniteLight);
    fillRegion(g, x, topY + 7, z1, mx1, topY + 8, z1 + 3, m.trim);
  }
  for (let z = z0 + 4; z <= z1 - 4; z += 10) {
    const mz1 = Math.min(z1 - 4, z + 5);
    fillRegion(g, x0 - 3, topY + 1, z, x0, topY + 6, mz1, m.graniteLight);
    fillRegion(g, x0 - 3, topY + 7, z, x0, topY + 8, mz1, m.trim);
    fillRegion(g, x1, topY + 1, z, x1 + 3, topY + 6, mz1, m.graniteLight);
    fillRegion(g, x1, topY + 7, z, x1 + 3, topY + 8, mz1, m.trim);
  }

  // Summit mountain-vein forged-iron beacon brazier on stepped stone plinth
  const cx = Math.round((x0 + x1) * 0.5);
  const cz = Math.round((z0 + z1) * 0.5);
  fillRegion(g, cx - 7, topY - 1, cz - 7, cx + 7, topY + 4, cz + 7, m.basalt);
  fillRegion(g, cx - 5, topY + 5, cz - 5, cx + 5, topY + 9, cz + 5, m.iron, MAT_METAL);
  fillRegion(g, cx - 6, topY + 10, cz - 6, cx + 6, topY + 12, cz + 6, m.bronze, MAT_METAL);
  if (!isFar) {
    for (const s of [-1, 1]) {
      fillRegion(g, cx + s * 6, topY + 10, cz - 6, cx + s * 6, topY + 15, cz - 5, m.iron, MAT_METAL);
      fillRegion(g, cx + s * 6, topY + 10, cz + 5, cx + s * 6, topY + 15, cz + 6, m.iron, MAT_METAL);
    }
  }
  // Glowing beacon flame
  fillRegion(g, cx - 4, topY + 12, cz - 4, cx + 4, topY + 15, cz + 4, 0xff942e, MAT_LAMP);
  fillRegion(g, cx - 2, topY + 16, cz - 2, cx + 2, topY + 18, cz + 2, 0xffda6b, MAT_LAMP);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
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

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(196, 172, 140, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 18
  const b = PLAN_B; // 178
  const c = PLAN_C; // 22
  const d = PLAN_D; // 118
  const mid = PLAN_MID; // 98
  const floor2 = FLOOR2; // 74
  const plate = PLATE; // 120

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Granite Foundation Piers & Caravan Roadbed (y = 0..GRADE -> minY = -0.875m)
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE, d + 4, m.plinth);
  // Central caravan stone causeway cobble deck
  fillRegion(g, WEST_X1, GRADE, c - 4, EAST_X0, GRADE, d + 4, m.roadCobble);

  // 2. Twin Battered Granite Bastion Towers (West: 18..64, East: 132..178; z = 22..118)
  for (const [tx0, tx1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    // Battered lower stone skirt (+1 cell flare below y = 30)
    fillRegion(g, tx0 - 1, GRADE + 1, c - 1, tx1 + 1, GRADE + 16, d + 1, m.plinth);
    // Main bastion shaft up to TOWER_TOP
    fillRegion(g, tx0, GRADE + 1, c, tx1, TOWER_TOP, d, m.granite);
    // Hollow walkable 1F guardhouse (y = 15..71) and 2F bastion gallery room (y = 75..136)
    clearRegion(g, tx0 + 5, GRADE + 1, c + 5, tx1 - 5, floor2 - 3, d - 5);
    clearRegion(g, tx0 + 5, floor2 + 1, c + 5, tx1 - 5, TOWER_TOP - 4, d - 5);
    // 1F & 2F stone floor slabs
    fillRegion(g, tx0 + 5, GRADE, c + 5, tx1 - 5, GRADE, d - 5, m.roadCobble);
    fillRegion(g, tx0 + 5, floor2 - 2, c + 5, tx1 - 5, floor2, d - 5, m.floor2);

    // Copper-riveted horizontal stringcourses & granite cornice bands around each bastion
    for (const bandY of [GRADE + 16, 46, floor2 - 1, 98, plate - 2]) {
      const col = bandY === floor2 - 1 || bandY === plate - 2 ? m.copper : m.trim;
      const mat = bandY === floor2 - 1 || bandY === plate - 2 ? MAT_METAL : 1;
      fillRegion(g, tx0 - 2, bandY, c - 2, tx1 + 2, bandY + 2, c - 1, col, mat);
      fillRegion(g, tx0 - 2, bandY, d + 1, tx1 + 2, bandY + 2, d + 2, col, mat);
      fillRegion(g, tx0 - 2, bandY, c - 2, tx0 - 1, bandY + 2, d + 2, col, mat);
      fillRegion(g, tx1 + 1, bandY, c - 2, tx1 + 2, bandY + 2, d + 2, col, mat);
    }

    // Stepped bastion corner & flank buttresses on front (+z) and rear (-z)
    for (const bx of [tx0 + 2, Math.round((tx0 + tx1) * 0.5), tx1 - 2]) {
      stampBastionButtressZ(g, bx, d, 1, TOWER_TOP - 10, m);
      stampBastionButtressZ(g, bx, c, -1, TOWER_TOP - 10, m);
    }

    // Summit machicolation corbels, crenellations & mountain beacon brazier
    stampTowerCrownAndBrazier(g, tx0, tx1, c, d, TOWER_TOP, m, isFar);
  }

  // Outer West (-x) and East (+x) bastion flank buttresses & multi-tier copper-framed windows
  for (const bz of [c + 2, 46, 70, 94, d - 2]) {
    stampBastionButtressX(g, a, bz, -1, TOWER_TOP - 10, m);
    stampBastionButtressX(g, b, bz, 1, TOWER_TOP - 10, m);
  }
  for (const wz of [35, 58, 82, 105]) {
    for (const wy of [GRADE + 22, floor2 + 10, 105]) {
      const hWin = wy === 105 ? 15 : 18;
      carveBastionWindowX(g, {
        xWall: a, wy, wz, dirX: -1, halfD: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowX(g, {
        xWall: b, wy, wz, dirX: 1, halfD: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
    }
  }

  // Bastion Front (+z) & Rear (-z) lookout windows + garrison war banners
  for (const [tx0, tx1] of [[WEST_X0, WEST_X1], [EAST_X0, EAST_X1]]) {
    const tcx = Math.round((tx0 + tx1) * 0.5);
    for (const wy of [GRADE + 22, floor2 + 12, 106]) {
      const hWin = wy === 106 ? 14 : 18;
      carveBastionWindowZ(g, {
        wx: tcx - 10, wy, zWall: d, dirZ: 1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx + 10, wy, zWall: d, dirZ: 1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx - 10, wy, zWall: c, dirZ: -1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
      carveBastionWindowZ(g, {
        wx: tcx + 10, wy, zWall: c, dirZ: -1, halfW: 5, height: hWin, hoodProj: 4, isFar, m, panes,
      });
    }
    // Ironvein garrison war-banners hanging on front and rear tower faces
    clothRaw.push({
      gx: tcx,
      gy: floor2 + 24,
      gz: d + 4.4,
      size: [0.65, 1.55],
      tint: 0x8e2824,
      pin: 'top',
      amplitude: 0.055,
    });
    clothRaw.push({
      gx: tcx,
      gy: floor2 + 24,
      gz: c - 4.4,
      size: [0.65, 1.55],
      tint: 0x2f5f57,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // 3. Central Spanned Granite Causeway Arch & 2F Iron-Ribbed Glazed Skybridge Gallery (x = 64..132)
  // Solid spandrel & skybridge shell from y = floor2-16 to plate
  fillRegion(g, WEST_X1 - 2, floor2 - 14, BRIDGE_Z0, EAST_X0 + 2, plate, BRIDGE_Z1, m.granite);
  // Carve walkable 2F skybridge gallery interior (connects West & East towers seamlessly!)
  clearRegion(g, WEST_X1 - 5, floor2 + 1, BRIDGE_Z0 + 5, EAST_X0 + 5, plate - 3, BRIDGE_Z1 - 5);
  // 2F skybridge stone deck
  fillRegion(g, WEST_X1 - 5, floor2 - 2, BRIDGE_Z0 + 4, EAST_X0 + 5, floor2, BRIDGE_Z1 - 4, m.floor2);

  // Carve 1F Grand Through-Passage Caravan Archway (3.00m wide x 3.50m tall clear vault!)
  const archHalfW = 24; // 48 cells = 3.00m
  const archSpring = GRADE + 38; // 52
  const archCrown = GRADE + 56; // 70 (3.50m clear height!)
  clearRegion(g, mid - archHalfW, GRADE + 1, BRIDGE_Z0 - 6, mid + archHalfW, archSpring, BRIDGE_Z1 + 6);
  for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
    const ry = archSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / archHalfW) ** 2)));
    clearRegion(g, mid + dx, archSpring, BRIDGE_Z0 - 6, mid + dx, Math.min(archCrown, ry), BRIDGE_Z1 + 6);
  }

  // Massive granite archRing voussoirs & stepped flank piers on BOTH front (+z) and rear (-z)
  const bridgeFrontF = wallFrame(g, 'front', BRIDGE_Z1);
  const bridgeRearF = wallFrame(g, 'rear', BRIDGE_Z0);
  for (const bf of [bridgeFrontF, bridgeRearF]) {
    steppedPier(bf, {
      center: mid - archHalfW - 4,
      base: GRADE + 1,
      spring: archSpring,
      half: 3,
      stone: m.graniteLight,
      trim: m.trim,
    });
    steppedPier(bf, {
      center: mid + archHalfW + 4,
      base: GRADE + 1,
      spring: archSpring,
      half: 3,
      stone: m.graniteLight,
      trim: m.trim,
    });
    archRing(bf, {
      center: mid,
      spring: archSpring - 4,
      radius: 23,
      thickness: 4,
      depth: 5,
      stone: m.graniteLight,
      joint: m.basalt,
      key: m.bronze,
    });
    // Heavy cantilevered corbel belt under the 2F skybridge deck
    bf(WEST_X1 + 1, floor2 - 4, 1, EAST_X0 - 1, floor2 - 1, 3, m.trim);
    bf(WEST_X1 + 1, plate - 3, 1, EAST_X0 - 1, plate, 3, m.copper, MAT_METAL);
    for (let ux = WEST_X1 + 5; ux <= EAST_X0 - 5; ux += 8) {
      bf(ux - 1, floor2 - 8, 1, ux + 1, floor2 - 5, 2, m.graniteLight);
      bf(ux - 1, plate - 7, 1, ux + 1, plate - 4, 2, m.iron, MAT_METAL);
    }
  }

  // Retracted forged-iron portcullis teeth & hoisting chains (strictly above y = archCrown = 70!)
  for (const pz of [BRIDGE_Z1 - 2, BRIDGE_Z0 + 2]) {
    const dirZ = pz > mid ? 1 : -1;
    fillRegion(g, mid - archHalfW + 2, archCrown, pz, mid + archHalfW - 2, archCrown + 2, pz + dirZ, m.iron, MAT_METAL);
    if (!isFar) {
      for (let px = mid - 20; px <= mid + 20; px += 5) {
        fillRegion(g, px, archCrown - 3, pz, px + 1, archCrown, pz + dirZ, m.iron, MAT_METAL);
      }
      // Twin forged-iron wall lanterns flanking the caravan archway
      stampIronLantern(g, mid - archHalfW - 7, GRADE + 38, pz + dirZ * 5, mid - archHalfW - 7, pz + dirZ, m);
      stampIronLantern(g, mid + archHalfW + 7, GRADE + 38, pz + dirZ * 5, mid + archHalfW + 7, pz + dirZ, m);
    }
  }

  // 2F Skybridge Iron-Ribbed Arched Lookout Windows (3 bays front + 3 bays rear, real glassPanes)
  for (const wx of [78, 98, 118]) {
    carveBastionWindowZ(g, {
      wx, wy: floor2 + 10, zWall: BRIDGE_Z1, dirZ: 1, halfW: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
    carveBastionWindowZ(g, {
      wx, wy: floor2 + 10, zWall: BRIDGE_Z0, dirZ: -1, halfW: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
  }
  // Heavy forged-iron structural arch-ribs dividing the 2F skybridge bays
  for (const rx of [68, 88, 108, 128]) {
    fillRegion(g, rx - 1, floor2, BRIDGE_Z1 + 1, rx + 1, plate, BRIDGE_Z1 + 4, m.iron, MAT_METAL);
    fillRegion(g, rx - 1, floor2, BRIDGE_Z0 - 4, rx + 1, plate, BRIDGE_Z0 - 1, m.iron, MAT_METAL);
    if (!isFar) {
      // Diagonal iron suspension tie-chains anchoring skybridge deck up to twin bastions
      for (let step = 0; step < 12; step += 1) {
        const ty = plate + step;
        const txL = WEST_X1 + 2 + step;
        const txR = EAST_X0 - 2 - step;
        fillRegion(g, txL, ty, BRIDGE_Z1 + 2, txL + 1, ty + 1, BRIDGE_Z1 + 3, m.ironLight, MAT_METAL);
        fillRegion(g, txR - 1, ty, BRIDGE_Z1 + 2, txR, ty + 1, BRIDGE_Z1 + 3, m.ironLight, MAT_METAL);
        fillRegion(g, txL, ty, BRIDGE_Z0 - 3, txL + 1, ty + 1, BRIDGE_Z0 - 2, m.ironLight, MAT_METAL);
        fillRegion(g, txR - 1, ty, BRIDGE_Z0 - 3, txR, ty + 1, BRIDGE_Z0 - 2, m.ironLight, MAT_METAL);
      }
    }
  }

  // Pitched Riveted-Copper Roof over the 2F Skybridge Gallery (y = plate..plate+18)
  const bcz = (BRIDGE_Z0 + BRIDGE_Z1) * 0.5;
  for (let z = BRIDGE_Z0 - 4; z <= BRIDGE_Z1 + 4; z += 1) {
    const v = Math.abs(z - bcz) / ((BRIDGE_Z1 - BRIDGE_Z0) * 0.5 + 4);
    const ry = plate + 1 + Math.round(16 * Math.max(0, 1 - v));
    fillRegion(g, WEST_X1 + 1, ry - 1, z, EAST_X0 - 1, ry, z, m.copper, MAT_METAL);
  }
  fillRegion(g, WEST_X1 + 1, plate + 17, Math.round(bcz) - 1, EAST_X0 - 1, plate + 19, Math.round(bcz) + 1, m.bronze, MAT_METAL);

  // 4. Interior Walkable Guardhouse Doorways & Twin Bastion Staircases (1F -> 2F Skybridge)
  // Arched guardhouse doorways opening from central caravan passage into West & East towers
  clearRegion(g, WEST_X1 - 6, GRADE + 1, 62, WEST_X1 + 2, GRADE + 34, 78);
  clearRegion(g, EAST_X0 - 2, GRADE + 1, 62, EAST_X0 + 6, GRADE + 34, 78);

  const riseCells = floor2 - GRADE; // 60
  const stepRise = riseCells / TREADS;
  const stepRun = 3;
  const stairStartZ = c + 12;
  const stairEndZ = stairStartZ + TREADS * stepRun;

  // West Tower staircase (x = 25..36) + East Tower staircase (x = 160..171)
  for (const [sx0, sx1] of [[WEST_X0 + 7, WEST_X0 + 18], [EAST_X1 - 18, EAST_X1 - 7]]) {
    clearRegion(g, sx0 - 1, floor2 - 3, stairStartZ - 2, sx1 + 1, floor2 + 2, stairEndZ + 4);
    for (let i = 0; i < TREADS; i += 1) {
      const ty = GRADE + Math.round((i + 1) * stepRise);
      const tz0 = stairStartZ + i * stepRun;
      const tz1 = tz0 + stepRun;
      fillRegion(g, sx0, ty - 2, tz0, sx1, ty, tz1, m.timber);
    }
  }

  // Mandatory inspectGrid hook for FacadeSurvey & QA
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const upperMeters = +((floor2 - GRADE) * VS).toFixed(4);
  const ceil1 = +((floor2 - 3 - GRADE) * VS).toFixed(4);
  const ceil2 = +((plate - floor2) * VS).toFixed(4);

  const westStairRect = Object.freeze({
    x: +((((WEST_X0 + 12.5) - occ.cx) * VS)).toFixed(4),
    z: +((((stairStartZ + stairEndZ) * 0.5 - occ.cz) * VS)).toFixed(4),
    hx: +(5.5 * VS).toFixed(4),
    hz: +(((stairEndZ - stairStartZ) * 0.5) * VS).toFixed(4),
  });

  const eastStairRect = Object.freeze({
    x: +((((EAST_X1 - 12.5) - occ.cx) * VS)).toFixed(4),
    z: +((((stairStartZ + stairEndZ) * 0.5 - occ.cz) * VS)).toFixed(4),
    hx: +(5.5 * VS).toFixed(4),
    hz: +(((stairEndZ - stairStartZ) * 0.5) * VS).toFixed(4),
  });

  const frontGateRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(BRIDGE_Z1),
    hx: +(archHalfW * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const rearGateRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(BRIDGE_Z0),
    hx: +(archHalfW * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'central_caravan_causeway_arch_1f',
        kind: 'causeway_thoroughfare',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(3.5, ceil1),
        x: lx(mid),
        z: lz((c + d) * 0.5),
        hx: +((archHalfW) * VS).toFixed(4),
        hz: +(((BRIDGE_Z1 - BRIDGE_Z0) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([frontGateRect, rearGateRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'west_bastion_guardhouse_1f',
        kind: 'bastion_guardhouse',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: lx((WEST_X0 + WEST_X1) * 0.5),
        z: lz((c + d) * 0.5),
        hx: +(((WEST_X1 - WEST_X0 - 10) * 0.5) * VS).toFixed(4),
        hz: +(((d - c - 10) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([westStairRect]),
      }),
      Object.freeze({
        id: 'east_bastion_guardhouse_1f',
        kind: 'bastion_guardhouse',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: lx((EAST_X0 + EAST_X1) * 0.5),
        z: lz((c + d) * 0.5),
        hx: +(((EAST_X1 - EAST_X0 - 10) * 0.5) * VS).toFixed(4),
        hz: +(((d - c - 10) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([eastStairRect]),
      }),
      Object.freeze({
        id: 'elevated_iron_rib_skybridge_gallery_2f',
        kind: 'skybridge_gallery',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.7, ceil2),
        x: lx(mid),
        z: lz((BRIDGE_Z0 + BRIDGE_Z1) * 0.5),
        hx: +(((EAST_X1 - WEST_X0 - 12) * 0.5) * VS).toFixed(4),
        hz: +(((BRIDGE_Z1 - BRIDGE_Z0 - 10) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([westStairRect, eastStairRect]),
      }),
    ]),
  });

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
        tint: p.tint ?? 0xcfe8f0,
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
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.77).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    stairwells: [
      { side: 'west', x0: WEST_X0 + 7, x1: WEST_X0 + 18, z0: stairStartZ, z1: stairEndZ, treads: TREADS },
      { side: 'east', x0: EAST_X1 - 18, x1: EAST_X1 - 7, z0: stairStartZ, z1: stairEndZ, treads: TREADS },
    ],
    furnitureZones: [
      { floor: 0, x: WEST_X0 + 24, z: 70, tag: 'west_guardhouse_toll_desk', reservedOnly: true },
      { floor: 0, x: EAST_X1 - 24, z: 70, tag: 'east_guardhouse_weapon_rack', reservedOnly: true },
      { floor: 1, x: mid, z: 70, tag: 'skybridge_portcullis_winch_station', reservedOnly: true },
    ],
  };

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.0313},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9506,"y":0.9,"z":0.3062},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9506,"y":0.9,"z":-0.3938},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9506,"y":0.9,"z":0.3062},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0,"z":0.1094},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0,"z":-0.5906},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0,"z":0.1094},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.1313]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9506,0.9,-0.3938]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0,-0.5906],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3626,10.8625,7.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":2.4938,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":2.4938,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.883,0,0],[1.1839,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.9266,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1272,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":2.4938,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":2.4938,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3647,0,0],[0.7022,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2477,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.8061,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
