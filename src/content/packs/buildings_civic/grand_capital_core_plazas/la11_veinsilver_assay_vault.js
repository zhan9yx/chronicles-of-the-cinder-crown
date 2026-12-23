/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_veinsilver_assay_vault.js
 * Session 4 LA11 Batch A Seat 1 Dedicated Mastercraft Architecture Module:
 * `c9_cap_iv_veinsilver_assay_vault` (Veinsilver Basalt Assay Vault / 青纹银验库)
 *
 * Ironvein Mountain Capital Tectonic Systems:
 *  1. Heavy Stepped Granite & Basalt Blast-Proof Buttresses: solid grounded plinth (`GRADE = 14`,
 *     `minY = -0.875m`), battered anti-sapper socle, stepped corner & bay buttresses inlaid with
 *     luminous Veinsilver cyan-silver ore veins (`emissive_lamp`).
 *  2. Cast-Iron Vault Arch Portal & Veinsilver Assay Balance-Scale Stone Crest: `2.75m x 3.50m`
 *     vaulted entrance framed by `archRing` granite voussoirs, `steppedPier` abutments, riveted
 *     cast-iron vault jambs, swung armored vault doors, forged-iron wall lanterns, and a sculpted
 *     balance-scale stone relief crest above the portal.
 *  3. Copper-Ribbed Vaulted Roof & Unobstructed Assay-Furnace Through-Flue: barrel-ribbed
 *     verdigris-copper roof with stepped octagonal assay crown dome, plus an east-rear cupellation
 *     assay hearth whose real hollow vertical flue rises uninterrupted from the 1F firebox straight
 *     out the stone chimney cap (`y = 18..154`).
 *  4. Iron-Barred Thick-Framed High Windows, Rear Mine-Cart Spur & Guild Banners: recessed
 *     fortified windows with forged-iron bars and real `glassPanes`, rear iron mine-cart rails
 *     leading to the armored ore delivery hatch, and silver-blue Ironvein guild banners (`clothParts`).
 *  5. Walkable Two-Story Vault & Guard Gallery Interior: 1F assay vestibule, open-entry thick-walled
 *     main treasury bay, assay furnace alcove, solid stone-and-iron staircase ascending to the 2F
 *     assay accounting room and perimeter guard inspection gallery.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_veinsilver_assay_vault';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid granite-basalt foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 22;
const PLAN_B = 166;
const PLAN_C = 24;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 94
const FLOOR2 = 66; // 1F height = 52 cells (3.25m)
const PLATE = 110; // 2F height = 44 cells (2.75m)
const TREADS = 16;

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
  name: '青纹银验库',
  nameEn: 'Veinsilver Basalt Assay Vault',
  capitalKey: 'ironvein',
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  treads: TREADS,
  span: Object.freeze([188, 166, 152]),
  minY: ORIGIN_Y,
  doorW: 44 * VS, // 2.75m
  doorH: 56 * VS, // 3.50m
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, +((FLOOR2 - GRADE) * VS).toFixed(4)]),
  rooms: Object.freeze([
    'veinsilver_assay_vestibule_1f',
    'fortified_main_treasury_vault_1f',
    'cupellation_assay_furnace_bay_1f',
    'assay_ledger_and_guard_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - GRADE) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(44 * VS).toFixed(4),
    height: +(56 * VS).toFixed(4),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 10) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 10) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040404,
    base | 0x060505,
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
    plinth: paint('ashlar', 0x31353e), // basalt_granite_plinth
    basalt: paint('ashlar', 0x4a505c), // dressed_basalt_wall
    granite: paint('ashlar', 0x6b7280), // fortified_granite
    trim: paint('ashlar', 0x9ca4b0), // carved_stone_trim
    silverStone: paint('ashlar', 0xb8c6d4), // veinsilver_inlaid_stone
    floor1: paint('ashlar', 0x505662), // vault_flagstone
    floor2: paint('ashlar', 0x636975), // gallery_flagstone
    hearthBrick: paint('ashlar', 0x743a2c), // assay_furnace_brick
    soot: paint('ashlar', 0x211c1b), // chimney_soot_stone
    copper: paint('tile', 0x467a6c), // verdigris_copper_vault_roof
    copperDark: paint('tile', 0x325a50), // aged_copper_vault_roof
    bronze: paint('metal', 0xba8240), // cast_bronze_trim
    iron: paint('metal', 0x292e36), // cast_iron_armor
    ironLight: paint('metal', 0x434a56), // brushed_iron_bars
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

function stampBlastButtressZ(g, cx, zWall, dirZ, yTop, m, withVein = false) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  const z5 = zWall + dirZ * 5;
  // Wide blast-proof stepped footing down to y = 0
  fillRegion(g, cx - 5, 0, Math.min(z1, z5), cx + 5, GRADE + 12, Math.max(z1, z5), m.plinth);
  fillRegion(g, cx - 5, GRADE + 13, Math.min(z1, z5), cx + 5, GRADE + 14, Math.max(z1, z5), m.trim);
  fillRegion(g, cx - 4, GRADE + 15, Math.min(z1, z4), cx + 4, FLOOR2 - 2, Math.max(z1, z4), m.granite);
  fillRegion(g, cx - 5, FLOOR2 - 1, Math.min(z1, z5), cx + 5, FLOOR2 + 1, Math.max(z1, z5), m.copper, MAT_METAL);
  fillRegion(g, cx - 3, FLOOR2 + 2, Math.min(z1, z3), cx + 3, yTop - 3, Math.max(z1, z3), m.granite);
  fillRegion(g, cx - 4, yTop - 2, Math.min(z1, z4), cx + 4, yTop, Math.max(z1, z4), m.trim);
  if (withVein) {
    // Luminous cyan-silver Veinsilver ore vein inlay channel along outer buttress rib
    fillRegion(g, cx, GRADE + 20, z4, cx, FLOOR2 - 6, z4, 0x62d9f2, MAT_LAMP);
    fillRegion(g, cx, FLOOR2 + 6, z3, cx, yTop - 8, z3, 0x62d9f2, MAT_LAMP);
  }
}

function stampBlastButtressX(g, xWall, cz, dirX, yTop, m, withVein = false) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  const x5 = xWall + dirX * 5;
  fillRegion(g, Math.min(x1, x5), 0, cz - 5, Math.max(x1, x5), GRADE + 12, cz + 5, m.plinth);
  fillRegion(g, Math.min(x1, x5), GRADE + 13, cz - 5, Math.max(x1, x5), GRADE + 14, cz + 5, m.trim);
  fillRegion(g, Math.min(x1, x4), GRADE + 15, cz - 4, Math.max(x1, x4), FLOOR2 - 2, cz + 4, m.granite);
  fillRegion(g, Math.min(x1, x5), FLOOR2 - 1, cz - 5, Math.max(x1, x5), FLOOR2 + 1, cz + 5, m.copper, MAT_METAL);
  fillRegion(g, Math.min(x1, x3), FLOOR2 + 2, cz - 3, Math.max(x1, x3), yTop - 3, cz + 3, m.granite);
  fillRegion(g, Math.min(x1, x4), yTop - 2, cz - 4, Math.max(x1, x4), yTop, cz + 4, m.trim);
  if (withVein) {
    fillRegion(g, x4, GRADE + 20, cz, x4, FLOOR2 - 6, cz, 0x62d9f2, MAT_LAMP);
    fillRegion(g, x3, FLOOR2 + 6, cz, x3, yTop - 8, cz, 0x62d9f2, MAT_LAMP);
  }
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

function carveVaultWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, m, panes, tint = 0xc9ecf5,
}) {
  const zIn = dirZ > 0 ? zWall - 6 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 6;
  const zBar = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);
  // Thick granite frame + iron-riveted lintel & projecting stone sill
  fillRegion(g, wx - halfW - 2, wy + height, Math.min(zWall, zFace2), wx + halfW + 2, wy + height + 1, Math.max(zWall, zFace2), m.trim);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.silverStone);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zBar, zSillOut), wx + halfW + 2, wy - 1, Math.max(zBar, zSillOut), m.trim);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.granite);
  }

  // Heavy forged-iron security grille bars (skipped on LOD1)
  if (!isFar) {
    for (let bx = wx - halfW + 2; bx <= wx + halfW - 2; bx += 3) {
      fillRegion(g, bx, wy, zBar, bx, wy + height - 1, zBar, m.iron, MAT_METAL);
    }
    const barY = wy + Math.floor(height * 0.5);
    fillRegion(g, wx - halfW, barY, zBar, wx + halfW, barY, zBar, m.iron, MAT_METAL);
  }

  if (hoodProj > 0) {
    stampCopperHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.5,
      gz: zBar + 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2 + 0.4) * VS).toFixed(3), +((height - 0.4) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveVaultWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, m, panes, tint = 0xc9ecf5,
}) {
  const xIn = dirX > 0 ? xWall - 6 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 6;
  const xBar = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 1, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 2, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 2, m.trim);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.silverStone);
  fillRegion(g, Math.min(xBar, xSillOut), wy - 2, wz - halfD - 2, Math.max(xBar, xSillOut), wy - 1, wz + halfD + 2, m.trim);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.granite);
  }

  if (!isFar) {
    for (let bz = wz - halfD + 2; bz <= wz + halfD - 2; bz += 3) {
      fillRegion(g, xBar, wy, bz, xBar, wy + height - 1, bz, m.iron, MAT_METAL);
    }
    const barY = wy + Math.floor(height * 0.5);
    fillRegion(g, xBar, barY, wz - halfD, xBar, barY, wz + halfD, m.iron, MAT_METAL);
  }

  if (hoodProj > 0) {
    stampCopperHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
  }

  if (panes) {
    panes.push({
      gx: xBar + 0.5,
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
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, 0x8ce8ff, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.iron, MAT_METAL);
}

// Sculpted Veinsilver Assay Balance-Scale Stone Relief Crest above the front vault portal
function stampAssayBalanceCrest(g, cx, baseY, zWall, m) {
  // Stepped stone medallion backing slab (+2..+3 depth)
  fillRegion(g, cx - 16, baseY, zWall + 1, cx + 16, baseY + 18, zWall + 2, m.granite);
  fillRegion(g, cx - 17, baseY - 1, zWall + 1, cx + 17, baseY, zWall + 3, m.trim);
  fillRegion(g, cx - 17, baseY + 19, zWall + 1, cx + 17, baseY + 20, zWall + 3, m.trim);
  // Central balance fulcrum column & silver-blue finial
  fillRegion(g, cx - 1, baseY + 2, zWall + 3, cx + 1, baseY + 15, zWall + 4, m.silverStone);
  fillRegion(g, cx - 4, baseY + 2, zWall + 3, cx + 4, baseY + 3, zWall + 4, m.silverStone);
  fillRegion(g, cx, baseY + 16, zWall + 4, cx, baseY + 17, zWall + 4, 0x62d9f2, MAT_LAMP);
  // Horizontal balance beam (+4 depth)
  fillRegion(g, cx - 12, baseY + 13, zWall + 3, cx + 12, baseY + 14, zWall + 4, m.bronze, MAT_METAL);
  // Twin suspended assay scale pans
  for (const s of [-1, 1]) {
    const px = cx + s * 10;
    fillRegion(g, px, baseY + 7, zWall + 3, px, baseY + 12, zWall + 3, m.iron, MAT_METAL);
    fillRegion(g, px - 3, baseY + 5, zWall + 3, px + 3, baseY + 6, zWall + 4, m.silverStone);
    fillRegion(g, px - 2, baseY + 7, zWall + 4, px + 2, baseY + 7, zWall + 4, 0x62d9f2, MAT_LAMP);
  }
}

// Copper-ribbed barrel-vault roof + stepped octagonal assay crown dome
function stampCopperRibbedVaultRoof(g, { x0, x1, z0, z1, plate, rise, over = 5, m }) {
  const cz = (z0 + z1) * 0.5;
  const halfD = (z1 - z0) * 0.5;

  function vaultY(z) {
    const v = Math.min(1, Math.abs(z - cz) / Math.max(1, halfD));
    return plate + 2 + Math.round(rise * Math.sqrt(Math.max(0, 1 - v * v * 0.92)));
  }

  // Solid basalt gable tympanums at west (x0) and east (x1) ends
  for (let z = z0; z <= z1; z += 1) {
    const h = vaultY(z);
    fillRegion(g, x0, plate, z, x0 + 5, h - 1, z, m.basalt);
    fillRegion(g, x1 - 5, plate, z, x1, h - 1, z, m.basalt);
  }

  // Copper-clad vaulted roof shell with heavy standing-seam copper ribs every 14 cells
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = vaultY(z);
    const low = Math.min(h - 2, vaultY(z - 1), vaultY(z + 1));
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const isRib = (x - x0) % 14 === 0 || x <= x0 - over + 2 || x >= x1 + over - 2;
      for (let y = low; y <= h + (isRib ? 1 : 0); y += 1) {
        g.set(x, y, z, isRib ? m.copperDark(x, y, z) : m.copper(x, y, z), MAT_METAL);
      }
    }
  }

  // Bronze ridge crest beam
  const ridgeY = vaultY(cz);
  fillRegion(g, x0 - over, ridgeY + 1, Math.round(cz) - 1, x1 + over, ridgeY + 3, Math.round(cz) + 1, m.bronze, MAT_METAL);

  // Central Stepped Octagonal Verdigris-Copper Assay Lantern Dome (x = mid, z = cz)
  const cx = Math.round((x0 + x1) * 0.5);
  const czi = Math.round(cz);
  const drumBase = ridgeY - 2;
  const drumTop = ridgeY + 10;
  for (let y = drumBase; y <= drumTop; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= 13 && oct >= 10) {
          g.set(cx + dx, y, czi + dz, y === drumTop ? m.trim(cx + dx, y, czi + dz) : m.granite(cx + dx, y, czi + dz));
        }
      }
    }
  }
  // Stepped domed copper cupola & bronze lightning finial
  for (let dy = 1; dy <= 12; dy += 1) {
    const rad = Math.max(1, Math.round(13 * Math.cos((dy / 12) * Math.PI * 0.48)));
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rad && oct >= Math.max(0, rad - 2)) {
          g.set(cx + dx, drumTop + dy, czi + dz, m.copper(cx + dx, drumTop + dy, czi + dz), MAT_METAL);
        }
      }
    }
  }
  fillRegion(g, cx - 1, drumTop + 12, czi - 1, cx + 1, drumTop + 17, czi + 1, m.bronze, MAT_METAL);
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
  const g = grid(188, 166, 152, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 22
  const b = PLAN_B; // 166
  const c = PLAN_C; // 24
  const d = PLAN_D; // 128
  const mid = PLAN_MID; // 94
  const floor2 = FLOOR2; // 66
  const plate = PLATE; // 110

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Granite-Basalt Foundation Plinth (y = 0..GRADE -> minY = -0.875m)
  fillRegion(g, a - 5, 0, c - 5, b + 5, GRADE, d + 5, m.plinth);
  // Front treasury arrival apron & rear mine-cart ore spur terrace
  fillRegion(g, mid - 30, 0, d + 5, mid + 30, GRADE, d + 14, m.plinth);
  fillRegion(g, mid - 24, 0, c - 14, mid + 24, GRADE, c - 5, m.plinth);

  // 2. Heavy 6-Cell Thick Basalt Treasury Shell
  fillRegion(g, a, GRADE + 1, c, b, plate, d, m.basalt);
  // Carve Walkable 1F Interior (vestibule + main treasury + assay bay) & 2F Accounting/Guard Gallery
  clearRegion(g, a + 6, GRADE + 1, c + 6, b - 6, floor2 - 3, d - 6);
  clearRegion(g, a + 6, floor2 + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F Stone Paving & 2F Reinforced Granite Vault Deck
  fillRegion(g, a + 6, GRADE, c + 6, b - 6, GRADE, d - 6, m.floor1);
  fillRegion(g, a + 6, floor2 - 2, c + 6, b - 6, floor2, d - 6, m.floor2);

  // 1F Interior Treasury Partition Wall with Wide Open Arched Vault Passage (walkable, zero blocked path!)
  fillRegion(g, a + 6, GRADE + 1, 78, b - 6, floor2 - 3, 82, m.granite);
  clearRegion(g, mid - 18, GRADE + 1, 77, mid + 18, GRADE + 40, 83);
  if (!isFar) {
    // Riveted iron doorframe lining the inner treasury arch
    fillRegion(g, mid - 19, GRADE + 1, 78, mid - 18, GRADE + 40, 82, m.iron, MAT_METAL);
    fillRegion(g, mid + 18, GRADE + 1, 78, mid + 19, GRADE + 40, 82, m.iron, MAT_METAL);
    fillRegion(g, mid - 19, GRADE + 40, 78, mid + 19, GRADE + 42, 82, m.iron, MAT_METAL);
  }

  // 3. Solid Stone-and-Iron Staircase (1F -> 2F Guard & Assay Accounting Gallery, along west wall)
  const stairX0 = a + 7;
  const stairX1 = a + 20;
  const stairStartZ = c + 12;
  const riseCells = floor2 - GRADE; // 52
  const stepRise = riseCells / TREADS;
  const stepRun = 3;
  const stairEndZ = stairStartZ + TREADS * stepRun;
  // Open stairwell cutout in 2F slab
  clearRegion(g, stairX0 - 1, floor2 - 3, stairStartZ - 2, stairX1 + 2, floor2 + 2, stairEndZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + Math.round((i + 1) * stepRise);
    const tz0 = stairStartZ + i * stepRun;
    const tz1 = tz0 + stepRun;
    fillRegion(g, stairX0, ty - 2, tz0, stairX1, ty, tz1, m.granite);
    if (!isFar) {
      if (i % 4 === 0) {
        fillRegion(g, stairX1, ty + 1, tz0, stairX1, ty + 12, tz0 + 1, m.iron, MAT_METAL);
      }
      fillRegion(g, stairX1, ty + 11, tz0, stairX1, ty + 12, tz1, m.bronze, MAT_METAL);
    }
  }

  // 4. Perimeter Battered Socle, Belt Courses & Machicolation Cornice on All 4 Facades
  const frontF = wallFrame(g, 'front', d);
  const rearF = wallFrame(g, 'rear', c);
  const leftF = wallFrame(g, 'left', a);
  const rightF = wallFrame(g, 'right', b);

  for (const [fn, u0, u1] of [
    [frontF, a, b],
    [rearF, a, b],
    [leftF, c, d],
    [rightF, c, d],
  ]) {
    fn(u0, GRADE + 1, 1, u1, GRADE + 10, 2, m.plinth);
    fn(u0, GRADE + 11, 1, u1, GRADE + 12, 3, m.trim);
    fn(u0, floor2 - 2, 1, u1, floor2, 3, m.copper, MAT_METAL);
    fn(u0, floor2 + 1, 1, u1, floor2 + 2, 2, m.trim);
    fn(u0, plate - 4, 1, u1, plate - 2, 3, m.trim);
    // Heavy cantilevered granite eaves corbels
    for (let u = u0 + 8; u <= u1 - 8; u += 12) {
      fn(u - 1, plate - 9, 1, u + 1, plate - 5, 2, m.granite);
      fn(u - 1, plate - 4, 1, u + 1, plate - 1, 4, m.trim);
    }
    // Lower/upper decorative iron tie-plates to eliminate blank spans
    for (let u = u0 + 14; u <= u1 - 14; u += 22) {
      fn(u - 1, GRADE + 34, 1, u + 1, GRADE + 38, 2, m.iron, MAT_METAL);
    }
  }

  // 5. Heavy Stepped Blast-Proof Buttresses with Luminous Veinsilver Inlays
  for (const bx of [a + 2, 62, 126, b - 2]) {
    stampBlastButtressZ(g, bx, d, 1, plate, m, bx === 62 || bx === 126);
  }
  for (const bx of [a + 2, 56, 86, 114, b - 2]) {
    stampBlastButtressZ(g, bx, c, -1, plate, m, bx === 56 || bx === 114);
  }
  for (const bz of [c + 2, 50, 76, 102, d - 2]) {
    stampBlastButtressX(g, a, bz, -1, plate, m, bz === 50 || bz === 102);
    stampBlastButtressX(g, b, bz, 1, plate, m, bz === 50 || bz === 102);
  }

  // 6. FRONT FACADE (+z): Cast-Iron Vault Arch Portal (2.75m x 3.50m) + Balance-Scale Stone Crest
  const portalHalfW = 22; // 44 cells = 2.75m
  const portalSpring = GRADE + 38;
  const portalTop = GRADE + 56; // 56 cells = 3.50m
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 7, mid + portalHalfW, portalSpring, d + 7);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx += 1) {
    const ry = portalSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / portalHalfW) ** 2)));
    clearRegion(g, mid + dx, portalSpring, d - 7, mid + dx, Math.min(portalTop, ry), d + 7);
  }

  // Stepped stone flank piers + radial archRing voussoirs + cast-iron vault casing
  steppedPier(frontF, {
    center: mid - portalHalfW - 3,
    base: GRADE + 1,
    spring: portalSpring,
    half: 3,
    stone: m.granite,
    trim: m.trim,
  });
  steppedPier(frontF, {
    center: mid + portalHalfW + 3,
    base: GRADE + 1,
    spring: portalSpring,
    half: 3,
    stone: m.granite,
    trim: m.trim,
  });
  archRing(frontF, {
    center: mid,
    spring: portalSpring - 4,
    radius: 21,
    thickness: 4,
    depth: 5,
    stone: m.granite,
    joint: m.basalt,
    key: m.silverStone,
  });

  // Swung-open armored cast-iron vault door leaves + flanking silver-blue lanterns & guild banners
  for (const s of [-1, 1]) {
    const dx0 = s < 0 ? mid - portalHalfW - 2 : mid + portalHalfW;
    const dx1 = s < 0 ? mid - portalHalfW : mid + portalHalfW + 2;
    fillRegion(g, dx0, GRADE + 2, d + 2, dx1, portalSpring - 2, d + 12, m.iron, MAT_METAL);
    if (!isFar) {
      for (const hy of [GRADE + 10, GRADE + 22, GRADE + 32]) {
        fillRegion(g, dx0, hy, d + 2, dx1, hy + 1, d + 12, m.bronze, MAT_METAL);
      }
      stampIronLantern(g, mid + s * (portalHalfW + 8), GRADE + 36, d + 5, mid + s * (portalHalfW + 8), d + 1, m);
    }
    clothRaw.push({
      gx: mid + s * (portalHalfW + 13),
      gy: GRADE + 48,
      gz: d + 4.4,
      size: [0.58, 1.45],
      tint: 0x3b6f94,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // Sculpted Veinsilver Assay Balance-Scale Stone Crest above the vault portal (y = floor2+8..floor2+28)
  stampAssayBalanceCrest(g, mid, floor2 + 8, d, m);

  // Front flanking bays: 1F high fortified barred windows + 2F barred clerestory windows
  for (const wx of [42, 146]) {
    carveVaultWindowZ(g, {
      wx, wy: GRADE + 22, zWall: d, dirZ: 1, halfW: 6, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowZ(g, {
      wx, wy: floor2 + 12, zWall: d, dirZ: 1, halfW: 6, height: 19, hoodProj: 4, isFar, m, panes,
    });
  }

  // 7. LEFT (-x) & RIGHT (+x) FLANK FACADES: Iron-Barred High Vault Windows & Guild Banners
  for (const wz of [37, 63, 89, 114]) {
    carveVaultWindowX(g, {
      xWall: a, wy: GRADE + 22, wz, dirX: -1, halfD: 5, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowX(g, {
      xWall: a, wy: floor2 + 12, wz, dirX: -1, halfD: 5, height: 19, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowX(g, {
      xWall: b, wy: GRADE + 22, wz, dirX: 1, halfD: 5, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowX(g, {
      xWall: b, wy: floor2 + 12, wz, dirX: 1, halfD: 5, height: 19, hoodProj: 4, isFar, m, panes,
    });
  }
  clothRaw.push({
    gx: a - 5.2,
    gy: floor2 + 18,
    gz: 76,
    rot: [0, 1.570796, 0],
    size: [0.55, 1.35],
    tint: 0x3b6f94,
    pin: 'top',
    amplitude: 0.05,
  });
  clothRaw.push({
    gx: b + 5.2,
    gy: floor2 + 18,
    gz: 76,
    rot: [0, 1.570796, 0],
    size: [0.55, 1.35],
    tint: 0x3b6f94,
    pin: 'top',
    amplitude: 0.05,
  });

  // 8. REAR FACADE (-z): Armored Ore-Cart Delivery Hatch, Iron Mine-Cart Rails & High Barred Windows
  for (const wx of [39, 71, 100]) {
    carveVaultWindowZ(g, {
      wx, wy: GRADE + 22, zWall: c, dirZ: -1, halfW: 5, height: 18, hoodProj: 4, isFar, m, panes,
    });
    carveVaultWindowZ(g, {
      wx, wy: floor2 + 12, zWall: c, dirZ: -1, halfW: 5, height: 19, hoodProj: 4, isFar, m, panes,
    });
  }
  // Rear iron mine-cart rails leading into the armored ore hatch
  fillRegion(g, mid - 8, GRADE + 1, c - 13, mid - 7, GRADE + 1, c, m.iron, MAT_METAL);
  fillRegion(g, mid + 7, GRADE + 1, c - 13, mid + 8, GRADE + 1, c, m.iron, MAT_METAL);
  if (!isFar) {
    for (let tz = c - 12; tz <= c - 2; tz += 3) {
      fillRegion(g, mid - 10, GRADE, tz, mid + 10, GRADE, tz, m.ironLight, MAT_METAL);
    }
  }
  // Recessed armored ore-delivery hatch relief on rear wall
  fillRegion(g, mid - 11, GRADE + 1, c - 2, mid + 11, GRADE + 18, c - 1, m.iron, MAT_METAL);
  fillRegion(g, mid - 12, GRADE + 18, c - 3, mid + 12, GRADE + 20, c - 1, m.trim);

  // 9. Copper-Ribbed Barrel-Vault Roof & Octagonal Verdigris-Copper Assay Dome
  stampCopperRibbedVaultRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    over: 5,
    m,
  });

  // 10. ASSAY-FURNACE CHIMNEY WITH REAL UNOBSTRUCTED THROUGH-FLUE (stamped AFTER roof!)
  // Positioned on the east-rear assay corner (x = 128..148, z = 16..32), rising to y = 156
  const chCx = 138;
  const chX0 = chCx - 10; // 128
  const chX1 = chCx + 10; // 148
  const chZ0 = c - 8; // 16
  const chZ1 = c + 8; // 32
  fillRegion(g, chX0, 0, chZ0, chX1, floor2 + 4, chZ1, m.hearthBrick);
  fillRegion(g, chX0 - 1, GRADE + 11, chZ0 - 1, chX1 + 1, GRADE + 13, chZ0, m.trim);
  fillRegion(g, chX0 - 1, floor2 - 1, chZ0 - 1, chX1 + 1, floor2 + 1, chZ0, m.copper, MAT_METAL);
  // Tapered upper granite-and-copper assay flue stack
  fillRegion(g, chCx - 8, floor2 + 5, chZ0 + 2, chCx + 8, 150, chZ1 - 2, m.granite);
  fillRegion(g, chCx - 10, 147, chZ0, chCx + 10, 150, chZ1, m.trim);
  for (const sx of [chCx - 8, chCx + 6]) {
    for (const sz of [chZ0 + 2, chZ1 - 4]) {
      fillRegion(g, sx, 151, sz, sx + 2, 154, sz + 2, m.granite);
    }
  }
  fillRegion(g, chCx - 9, 155, chZ0 + 1, chCx + 9, 156, chZ1 - 1, m.copper, MAT_METAL);

  // Carve 1F Cupellation Assay Furnace Firebox (open to 1F interior on +z face)
  clearRegion(g, chCx - 6, GRADE + 3, chZ0 + 5, chCx + 6, GRADE + 20, chZ1 + 1);
  fillRegion(g, chCx - 6, GRADE + 3, chZ0 + 4, chCx + 6, GRADE + 20, chZ0 + 5, m.soot);
  fillRegion(g, chCx - 5, GRADE + 2, chZ0 + 6, chCx + 5, GRADE + 3, chZ1 - 2, 0xff9233, MAT_LAMP);
  if (!isFar) {
    for (let gx = chCx - 4; gx <= chCx + 4; gx += 2) {
      fillRegion(g, gx, GRADE + 4, chZ1 - 1, gx, GRADE + 6, chZ1, m.iron, MAT_METAL);
    }
  }

  // CARVE REAL UNOBSTRUCTED VERTICAL THROUGH-FLUE (from 1F firebox straight out y = 154!)
  clearRegion(g, chCx - 3, GRADE + 18, chZ0 + 6, chCx + 3, 154, chZ1 - 6);
  fillRegion(g, chCx - 4, 150, chZ0 + 5, chCx + 4, 150, chZ0 + 5, m.soot);
  fillRegion(g, chCx - 4, 150, chZ1 - 5, chCx + 4, 150, chZ1 - 5, m.soot);

  // Mandatory inspectGrid hook for FacadeSurvey & QA
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const upperMeters = +((floor2 - GRADE) * VS).toFixed(4);
  const ceil1 = +((floor2 - 3 - GRADE) * VS).toFixed(4);
  const ceil2 = +((plate - floor2) * VS).toFixed(4);

  const rx0 = lx(a + 6);
  const rx1 = lx(b - 6);
  const rz0 = lz(c + 6);
  const rz1 = lz(d - 6);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5) - occ.cx) * VS).toFixed(4),
    z: +((((stairStartZ + stairEndZ) * 0.5) - occ.cz) * VS).toFixed(4),
    hx: +(((stairX1 - stairX0) * 0.5) * VS).toFixed(4),
    hz: +(((stairEndZ - stairStartZ) * 0.5) * VS).toFixed(4),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(portalHalfW * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'veinsilver_assay_vestibule_and_vault_1f',
        kind: 'assay_treasury_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'assay_ledger_and_guard_gallery_2f',
        kind: 'assay_upper_gallery',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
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
        tint: p.tint ?? 0xc9ecf5,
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
        phase: cp.phase ?? +(idx * 0.79).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    stairwell: {
      x0: stairX0,
      x1: stairX1,
      z0: stairStartZ,
      z1: stairEndZ,
      treads: TREADS,
    },
    furnitureZones: [
      { floor: 0, x: mid, z: d - 24, tag: 'veinsilver_assay_balance_counter', reservedOnly: true },
      { floor: 0, x: a + 36, z: c + 24, tag: 'main_ingot_vault_bullion_racks', reservedOnly: true },
      { floor: 0, x: chCx, z: c + 20, tag: 'cupellation_crucible_hearth', reservedOnly: true },
      { floor: 1, x: mid, z: 76, tag: 'assay_ledger_inspection_table', reservedOnly: true },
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8719,"y":0.9,"z":0.2012},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8719,"y":0.9,"z":-0.4988},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8719,"y":0.9,"z":0.2012},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0172,"y":0,"z":-0.0481},"yaw":3.1416},"contactLocal":{"position":{"x":1.0172,"y":0,"z":-0.7481},"yaw":3.1416},"exitLocal":{"position":{"x":1.0172,"y":0,"z":-0.0481},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8719,0.9,-0.4988]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0172,0,-0.7481],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.4876,11.175,9.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0615,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.767,"z":0,"hx":1.9143,"hz":3.1588,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.9543,"z":0,"hx":1.727,"hz":3.1588,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8098,0,0],[1.0908,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.767,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.9543,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.0615,"z":0,"hx":1.6198,"hz":3.1588,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.6598,"z":0,"hx":2.0216,"hz":3.1588,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.2516,0,0],[0.649,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.0615,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.6598,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
