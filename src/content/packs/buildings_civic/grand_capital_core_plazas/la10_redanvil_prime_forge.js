/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_redanvil_prime_forge.js
 * Session 4 LA10 Batch B Seat 9 Dedicated Mastercraft Architecture Module:
 * `c9_cap_iv_redanvil_prime_forge` (Red-Anvil Twin-Stack Prime Forge / 赤砧主锻殿)
 *
 * Ironvein Royal Hold prime blast-furnace forge cathedral featuring a deep grounded basalt
 * plinth, stepped granite buttresses with cast-iron structural ribs and arcades on all four
 * facades, a monumental semicircular forge portal with red-copper anvil pediment, twin
 * towering West and East blast-furnace chimneys each carved with a true continuous vertical
 * through-flue from firebox throat to crowned vent cap, a riveted red-copper pitched roof
 * topped with a glazed clerestory ventilation monitor, iron-mullioned clerestory windows,
 * forgemaster guild banners, and a walkable two-story interior (double-height prime forge
 * hall with twin blast-furnace hearths on 1F, cantilevered smith inspection catwalk gallery
 * and walkable 18-tread staircase on 2F).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_iv_redanvil_prime_forge';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 28;
const PLAN_B = 180;
const PLAN_C = 24;
const PLAN_D = 136;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 104
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 80
const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 18;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 67
const PLATE = 116;
const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 3.0625m
const DOOR_HALF = 16; // 32 voxels = 2.0m clear width
const DOOR_H = 48; // 48 voxels = 3.0m clear height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  voxelSizeMeters: VS,
  name: '赤砧主锻殿',
  nameEn: 'Red-Anvil Twin-Stack Prime Forge',
  capitalKey: 'ironvein',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([196, 188, 148]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'redanvil_prime_forge_cathedral_hall_1f',
    'west_blast_furnace_hearth_bay_1f',
    'east_blast_furnace_hearth_bay_1f',
    'ironvein_smith_inspection_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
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
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const bandY = Math.floor(y / 18);
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function metalBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 18) + Math.floor(x / 20) + Math.floor(z / 20)) & 1];
}

function copperRoofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.82));
  return (x, y, z) => {
    const seam = Math.floor(x / 14);
    const pal = seam % 3 === 0 ? pB : pA;
    return pal[(Math.floor(z / 18) + Math.floor(y / 16) + seam) & 1];
  };
}

// Semantic material surface craft (1-voxel native paint() sampling):
// stone_masonry: basalt, socle, granite, recessWall, trim, floor1, floor2, cobble, soot; forged_metal: iron, ironLight, copperDark, brass, veinsilver; roof_tile: redCopper; emissive_lamp: ember, molten
function makeMaterials() {
  return {
    basalt: paint('ashlar', 0x31343d),
    socle: paint('ashlar', 0x434650),
    granite: paint('ashlar', 0x5e616b),
    recessWall: paint('ashlar', 0x4a4d56),
    trim: paint('ashlar', 0x8c8f96),
    floor1: paint('ashlar', 0x464850),
    floor2: paint('ashlar', 0x555862),
    iron: paint('metal', 0x2b3038),
    ironLight: paint('metal', 0x3f4652),
    redCopper: paint('tile', 0xa2462e),
    copperDark: paint('metal', 0x78301e),
    brass: paint('metal', 0xc9963e),
    veinsilver: paint('metal', 0x74d4e4),
    ember: () => 0xff7d1e,
    molten: () => 0xffd24c,
    cobble: paint('ashlar', 0x52555e),
    soot: paint('ashlar', 0x1f1e22),
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const lo = Math.max(0, Math.round(x0));
  const hi = Math.min(g.dimX - 1, Math.round(x1));
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.round(Math.min(x0, x1));
  const xb = Math.round(Math.max(x0, x1));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      fillSpanX(g, xa, xb, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function stampVentGrateZ(g, cx, zWall, dirZ, m, isFar) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const zDeep = zWall - dirZ;
  fillRegion(g, cx - 6, 15, Math.min(z1, z2), cx + 6, 24, Math.max(z1, z2), m.trim);
  clearRegion(g, cx - 4, 16, Math.min(zDeep, z2), cx + 4, 22, Math.max(zDeep, z2));
  if (!isFar) {
    for (const bx of [cx - 2, cx, cx + 2]) {
      fillRegion(g, bx, 16, zWall, bx, 22, zWall, m.iron, MAT_METAL);
    }
  }
}

// Recessed iron-mullioned forge clerestory/arcade window along Z-normal walls
function carveForgeWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, m, panes, isFar, tint = 0xf0cfa0 }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zGlass = dirZ > 0 ? zWall - 2 : zWall + 2;
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);

  // Heavy cast-iron & dressed granite surround (+2..+3 proud)
  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * halfW,
      wy - 1,
      Math.min(zIn, z2),
      wx + s * (halfW + 2),
      wy + height + 1,
      Math.max(zOut, z2),
      m.iron,
      MAT_METAL
    );
  }
  // Stepped granite sill (+3 proud) & arched copper drip hood (+4 proud)
  fillRegion(g, wx - halfW - 3, wy - 3, Math.min(z1, z3), wx + halfW + 3, wy - 1, Math.max(z1, z3), m.trim);
  const z4 = zWall + dirZ * 4;
  fillRegion(g, wx - halfW - 3, wy + height, Math.min(z1, z3), wx + halfW + 3, wy + height + 2, Math.max(z1, z3), m.trim);
  fillRegion(g, wx - halfW - 4, wy + height + 2, Math.min(z1, z4), wx + halfW + 4, wy + height + 3, Math.max(z1, z4), m.redCopper, MAT_METAL);
  // Corner arch spandrel blocks for dwarven chamfered arch silhouette
  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * (halfW - 2),
      wy + height - 2,
      Math.min(zIn, z2),
      wx + s * (halfW - 1),
      wy + height - 1,
      Math.max(zOut, z2),
      m.iron,
      MAT_METAL
    );
  }

  // Iron window mullions
  if (!isFar) {
    fillRegion(g, wx, wy, zGlass, wx, wy + height - 1, zGlass, m.iron, MAT_METAL);
    fillRegion(g, wx - halfW + 1, wy + Math.floor(height * 0.5), zGlass, wx + halfW - 1, wy + Math.floor(height * 0.5), zGlass, m.iron, MAT_METAL);
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + height * 0.5,
    gz: zGlass + 0.5,
    rot: [0, 0, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint,
  });
}

// Recessed iron-mullioned forge window along X-normal walls
function carveForgeWindowX(g, { xWall, wy, wz, dirX, halfW, height, m, panes, isFar, tint = 0xf0cfa0 }) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xGlass = dirX > 0 ? xWall - 2 : xWall + 2;
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;

  clearRegion(g, xIn - 1, wy, wz - halfW, xOut + 1, wy + height - 1, wz + halfW);

  for (const s of [-1, 1]) {
    fillRegion(
      g,
      Math.min(xIn, x2),
      wy - 1,
      wz + s * halfW,
      Math.max(xOut, x2),
      wy + height + 1,
      wz + s * (halfW + 2),
      m.iron,
      MAT_METAL
    );
  }
  fillRegion(g, Math.min(x1, x3), wy - 3, wz - halfW - 3, Math.max(x1, x3), wy - 1, wz + halfW + 3, m.trim);
  fillRegion(g, Math.min(x1, x3), wy + height, wz - halfW - 3, Math.max(x1, x3), wy + height + 2, wz + halfW + 3, m.trim);
  fillRegion(g, Math.min(x1, x4), wy + height + 2, wz - halfW - 4, Math.max(x1, x4), wy + height + 3, wz + halfW + 4, m.redCopper, MAT_METAL);

  if (!isFar) {
    fillRegion(g, xGlass, wy, wz, xGlass, wy + height - 1, wz, m.iron, MAT_METAL);
    fillRegion(g, xGlass, wy + Math.floor(height * 0.5), wz - halfW + 1, xGlass, wy + Math.floor(height * 0.5), wz + halfW - 1, m.iron, MAT_METAL);
  }

  panes.push({
    gx: xGlass + 0.5,
    gy: wy + height * 0.5,
    gz: wz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint,
  });
}

// Build one towering Ironvein blast-furnace chimney stack with true continuous vertical through-flue
function buildBlastFurnaceStack(g, { xWall, dirX, z0, z1, m, isFar }) {
  const zMid = Math.floor((z0 + z1) * 0.5);
  const xOuter = dirX < 0 ? xWall - 16 : xWall + 16;
  const xInner = dirX < 0 ? xWall + 4 : xWall - 4;
  const xLo = Math.min(xOuter, xInner);
  const xHi = Math.max(xOuter, xInner);

  // Grounded deep basalt foundation under stack
  fillRegion(g, xLo - 2, 0, z0 - 2, xHi + 2, GRADE - 1, z1 + 2, m.basalt);

  // Lower furnace breast (y = 14..68)
  fillRegion(g, xLo, GRADE, z0, xHi, FLOOR2_Y + 1, z1, m.granite);
  // Stepped stone setback collar at y = 68..71
  fillRegion(g, xLo - 1, FLOOR2_Y + 1, z0 - 1, xHi + 1, FLOOR2_Y + 3, z1 + 1, m.trim);

  // Mid chimney shaft (y = 72..120)
  const xMidLo = dirX < 0 ? xOuter + 2 : xInner + 2;
  const xMidHi = dirX < 0 ? xInner - 1 : xOuter - 2;
  fillRegion(g, Math.min(xMidLo, xMidHi), FLOOR2_Y + 4, z0 + 2, Math.max(xMidLo, xMidHi), PLATE + 6, z1 - 2, m.socle);
  fillRegion(g, Math.min(xMidLo, xMidHi) - 1, PLATE + 5, z0 + 1, Math.max(xMidLo, xMidHi) + 1, PLATE + 7, z1 - 1, m.trim);

  // Upper towering blast-furnace stack (y = 124..176)
  const xTopLo = dirX < 0 ? xOuter + 4 : xInner + 3;
  const xTopHi = dirX < 0 ? xInner - 1 : xOuter - 4;
  const tLo = Math.min(xTopLo, xTopHi);
  const tHi = Math.max(xTopLo, xTopHi);
  fillRegion(g, tLo, PLATE + 8, z0 + 4, tHi, 176, z1 - 4, m.granite);

  // Riveted cast-iron tension hoops & copper crown ribs along exterior stack height
  for (const hy of [36, 54, 84, 102, 134, 152, 168]) {
    const pad = hy < 70 ? 1 : 1;
    const hLo = hy < 70 ? xLo - pad : hy < 122 ? Math.min(xMidLo, xMidHi) - pad : tLo - pad;
    const hHi = hy < 70 ? xHi + pad : hy < 122 ? Math.max(xMidLo, xMidHi) + pad : tHi + pad;
    const hz0 = hy < 70 ? z0 - 1 : hy < 122 ? z0 + 1 : z0 + 3;
    const hz1 = hy < 70 ? z1 + 1 : hy < 122 ? z1 - 1 : z1 - 3;
    fillRegion(g, hLo, hy, hz0, hHi, hy + 2, hz1, m.iron, MAT_METAL);
  }

  // Vertical exterior cast-iron corner ribs on outer face of chimney
  const xRib = dirX < 0 ? xLo - 1 : xHi + 1;
  for (const rz of [z0 + 3, zMid, z1 - 3]) {
    fillRegion(g, xRib, GRADE + 2, rz - 1, xRib, FLOOR2_Y, rz + 1, m.iron, MAT_METAL);
  }

  // Crowned cast-iron & red-copper blast-furnace top with 4-pier vent opening (y = 177..186)
  fillRegion(g, tLo - 2, 176, z0 + 2, tHi + 2, 178, z1 - 2, m.iron, MAT_METAL);
  for (const [px, pz] of [
    [tLo, z0 + 4],
    [tLo, z1 - 6],
    [tHi - 2, z0 + 4],
    [tHi - 2, z1 - 6],
  ]) {
    fillRegion(g, px, 179, pz, px + 2, 184, pz + 2, m.iron, MAT_METAL);
  }
  fillRegion(g, tLo - 2, 185, z0 + 2, tHi + 2, 187, z1 - 2, m.redCopper, MAT_METAL);

  // Interior 1F Blast-Furnace Firebox opening into the Prime Forge Hall
  const fLo = dirX < 0 ? xWall - 10 : xWall - 6;
  const fHi = dirX < 0 ? xWall + 6 : xWall + 10;
  clearRegion(g, fLo, GRADE + 1, zMid - 7, fHi, GRADE + 26, zMid + 7);
  // Blackened firebrick back-wall
  const xBack = dirX < 0 ? xWall - 11 : xWall + 11;
  fillRegion(g, xBack - 1, GRADE + 1, zMid - 8, xBack + 1, GRADE + 28, zMid + 8, m.soot);
  // Glowing molten furnace hearth bed inside firebox
  const eLo = dirX < 0 ? xWall - 8 : xWall + 1;
  const eHi = dirX < 0 ? xWall - 1 : xWall + 8;
  fillRegion(g, eLo, GRADE + 1, zMid - 5, eHi, GRADE + 3, zMid + 5, m.ember, MAT_LAMP);
  fillRegion(g, eLo + 1, GRADE + 3, zMid - 3, eHi - 1, GRADE + 5, zMid + 3, m.molten, MAT_LAMP);

  // Interior red-copper bellows hood & iron furnace grate
  const xApronLo = dirX < 0 ? xWall + 4 : xWall - 10;
  const xApronHi = dirX < 0 ? xWall + 10 : xWall - 4;
  fillRegion(g, xApronLo, GRADE, zMid - 10, xApronHi, GRADE + 1, zMid + 10, m.trim);
  if (!isFar) {
    fillRegion(g, xApronLo, GRADE + 26, zMid - 10, xApronHi, GRADE + 30, zMid + 10, m.redCopper, MAT_METAL);
    const xGrate = dirX < 0 ? xWall + 2 : xWall - 2;
    for (const gz of [zMid - 5, zMid - 2, zMid + 1, zMid + 4]) {
      fillRegion(g, xGrate, GRADE + 1, gz, xGrate, GRADE + 8, gz, m.iron, MAT_METAL);
    }
  }

  // TRUE CONTINUOUS VERTICAL THROUGH-FLUE from firebox throat (y = 36) straight up through open vent crown (y = 184)!
  const flueCx = Math.round((tLo + tHi) * 0.5);
  clearRegion(g, flueCx - 3, GRADE + 22, zMid - 4, flueCx + 3, 184, zMid + 4);
}

// Sculpted Red-Copper & Brass Prime Anvil Pediment above Front Portal
function stampRedAnvilPediment(g, cx, yBase, zFace, m) {
  // Stepped stone-and-iron relief escutcheon
  fillRegion(g, cx - 14, yBase, zFace + 1, cx + 14, yBase + 14, zFace + 2, m.iron, MAT_METAL);
  fillRegion(g, cx - 12, yBase + 2, zFace + 2, cx + 12, yBase + 12, zFace + 3, m.granite);
  // Monumental red-copper anvil silhouette in high relief (+3..+5 proud)
  fillRegion(g, cx - 8, yBase + 2, zFace + 3, cx + 8, yBase + 4, zFace + 5, m.redCopper, MAT_METAL);
  fillRegion(g, cx - 5, yBase + 5, zFace + 3, cx + 5, yBase + 8, zFace + 5, m.copperDark, MAT_METAL);
  fillRegion(g, cx - 11, yBase + 9, zFace + 3, cx + 11, yBase + 11, zFace + 5, m.brass, MAT_METAL);
  // Veinsilver central forge rune inlay
  fillRegion(g, cx - 1, yBase + 6, zFace + 5, cx + 1, yBase + 10, zFace + 5, m.veinsilver);
}

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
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
  const g = grid(208, 192, 168, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 28
  const b = PLAN_B; // 180
  const c = PLAN_C; // 24
  const d = PLAN_D; // 136
  const mid = PLAN_MID; // 104
  const zMid = Z_MID; // 80
  const plate = PLATE; // 116
  const floor2 = FLOOR2_Y; // 67
  const doorTopY = GRADE + DOOR_H; // 62

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED DEEP BASALT PLINTH & GRANITE SANCTUM SHELL (minY = -0.875m)
   * ======================================================================== */
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.basalt);
  fillRegion(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  const buildSanctumWall = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.socle);
    fillRegion(g, x0, GRADE + 15, z0, x1, plate, z1, m.granite);
  };
  buildSanctumWall(a, c, b, c + 4);
  buildSanctumWall(a, d - 4, b, d);
  buildSanctumWall(a, c, a + 4, d);
  buildSanctumWall(b - 4, c, b, d);

  const wallF = wallFrame(g, 'front', d);
  const wallR = wallFrame(g, 'rear', c);
  const wallL = wallFrame(g, 'left', a);
  const wallE = wallFrame(g, 'right', b);

  // Continuous projecting granite water-table ledge at y = 26..28 (+3 proud)
  wallR(a, 26, 1, b, 28, 3, m.trim);
  wallF(a, 26, 1, mid - DOOR_HALF - 8, 28, 3, m.trim);
  wallF(mid + DOOR_HALF + 8, 26, 1, b, 28, 3, m.trim);
  wallL(c, 26, 1, 60, 28, 3, m.trim);
  wallL(100, 26, 1, d, 28, 3, m.trim);
  wallE(c, 26, 1, 60, 28, 3, m.trim);
  wallE(100, 26, 1, d, 28, 3, m.trim);

  // Socle forge-draft ventilation grates
  for (const vx of [48, 160]) {
    stampVentGrateZ(g, vx, d, 1, m, isFar);
    stampVentGrateZ(g, vx, c, -1, m, isFar);
  }
  stampVentGrateZ(g, mid, c, -1, m, isFar);

  /* ==========================================================================
   * 2. STEPPED GRANITE BUTTRESSES, CAST-IRON RIBS & ARCADES ON ALL 4 FACADES
   * ======================================================================== */
  const zButtresses = [a + 3, 56, 80, 128, 152, b - 3];
  const rearButtresses = [a + 3, 56, 80, mid, 128, 152, b - 3];
  const sideButtresses = [c + 3, 52, 108, d - 3];

  // Front & Rear stepped granite buttresses with cast-iron vertical ribs
  for (const u of zButtresses) {
    steppedPier(wallF, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.granite, trim: m.trim });
    steppedPier(wallF, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.socle, trim: m.iron });
    wallF(u - 1, 29, 3, u + 1, plate - 4, 4, m.iron, MAT_METAL);
  }
  for (const u of rearButtresses) {
    steppedPier(wallR, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.granite, trim: m.trim });
    steppedPier(wallR, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.socle, trim: m.iron });
    wallR(u - 1, 29, 3, u + 1, plate - 4, 4, m.iron, MAT_METAL);
  }
  // Left & Right stepped buttresses flanking the twin blast-furnace chimneys
  for (const frame of [wallL, wallE]) {
    for (const u of sideButtresses) {
      steppedPier(frame, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.granite, trim: m.trim });
      steppedPier(frame, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.socle, trim: m.iron });
      frame(u - 1, 29, 3, u + 1, plate - 4, 4, m.iron, MAT_METAL);
    }
  }

  // Continuous riveted cast-iron mid-story girdle band (y = 65..69) & corbelled eave cornice (y = 108..116)
  for (const frame of [wallF, wallR]) {
    frame(a - 2, floor2 - 2, 1, b + 2, floor2 + 2, 3, m.iron, MAT_METAL);
    frame(a - 2, floor2, 3, b + 2, floor2, 4, m.brass, MAT_METAL);
    frame(a - 2, plate - 6, 1, b + 2, plate, 3, m.trim);
    frame(a - 3, plate - 2, 2, b + 3, plate, 4, m.iron, MAT_METAL);
    // Corbel dentils & hanging iron eave lanterns
    for (let u = a + 8; u <= b - 8; u += 12) {
      frame(u - 1, plate - 9, 1, u + 1, plate - 6, 3, m.iron, MAT_METAL);
    }
  }
  for (const frame of [wallL, wallE]) {
    frame(c - 2, floor2 - 2, 1, d + 2, floor2 + 2, 3, m.iron, MAT_METAL);
    frame(c - 2, floor2, 3, d + 2, floor2, 4, m.brass, MAT_METAL);
    frame(c - 2, plate - 6, 1, d + 2, plate, 3, m.trim);
    frame(c - 3, plate - 2, 2, d + 3, plate, 4, m.iron, MAT_METAL);
    for (let u = c + 8; u <= d - 8; u += 12) {
      if (u >= 60 && u <= 100) continue;
      frame(u - 1, plate - 9, 1, u + 1, plate - 6, 3, m.iron, MAT_METAL);
    }
  }

  // Recessed cast-iron spandrel panels & horizontal forge ribs between buttresses
  for (const [zWall, dirZ, bays] of [
    [d, 1, [[34, 52], [60, 76], [132, 148], [156, 174]]],
    [c, -1, [[34, 52], [60, 76], [84, 100], [108, 124], [132, 148], [156, 174]]],
  ]) {
    const z1 = zWall + dirZ;
    const z2 = zWall + dirZ * 2;
    for (const [x0, x1] of bays) {
      fillRegion(g, x0, 56, Math.min(z1, z2), x1, 58, Math.max(z1, z2), m.iron, MAT_METAL);
      fillRegion(g, x0, 99, Math.min(z1, z2), x1, 101, Math.max(z1, z2), m.iron, MAT_METAL);
    }
  }

  /* ==========================================================================
   * 3. MONUMENTAL SEMICIRCULAR FORGE PORTAL, MOLTEN HEAT CHANNELS & ANVIL CREST
   * ======================================================================== */
  // Broad basalt forecourt platform with flush glowing molten-bronze heat channels (zero trip hazard!)
  fillRegion(g, mid - 38, 0, d + 1, mid + 38, GRADE - 1, d + 14, m.cobble);
  fillRegion(g, mid - 40, 0, d + 15, mid + 40, GRADE - 5, d + 18, m.basalt);
  fillRegion(g, mid - 40, 0, d + 19, mid + 40, GRADE - 9, d + 22, m.basalt);
  // Flush warm molten-bronze channels flanking entry apron
  fillRegion(g, mid - 34, GRADE - 1, d + 6, mid - 20, GRADE - 1, d + 8, m.ember, MAT_LAMP);
  fillRegion(g, mid + 20, GRADE - 1, d + 6, mid + 34, GRADE - 1, d + 8, m.ember, MAT_LAMP);

  // Monumental semicircular arch portal (`archRing`) with Veinsilver-inlaid flanking piers
  steppedPier(wallF, { center: mid - DOOR_HALF - 4, base: GRADE, spring: doorTopY - 12, half: 3, stone: m.granite, trim: m.trim });
  steppedPier(wallF, { center: mid + DOOR_HALF + 4, base: GRADE, spring: doorTopY - 12, half: 3, stone: m.granite, trim: m.trim });
  for (const s of [-1, 1]) {
    const px = mid + s * (DOOR_HALF + 4);
    fillRegion(g, px, GRADE + 10, d + 4, px, doorTopY - 16, d + 4, m.veinsilver);
    // Hanging forge-brazier eave lanterns flanking portal
    fillRegion(g, px - 1, doorTopY - 14, d + 4, px + 1, doorTopY - 13, d + 9, m.iron, MAT_METAL);
    fillRegion(g, px - 1, doorTopY - 19, d + 7, px + 1, doorTopY - 15, d + 9, m.molten, MAT_LAMP);
  }
  archRing(wallF, {
    center: mid,
    spring: doorTopY - 14,
    radius: DOOR_HALF - 1,
    thickness: 5,
    depth: 5,
    stone: m.iron,
    joint: m.granite,
    key: m.brass,
  });
  // Sculpted Red-Copper & Brass Prime Anvil Pediment above the arch
  stampRedAnvilPediment(g, mid, doorTopY + 8, d, m);
  // Clear unobstructed grand portal doorway
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 12);

  /* ==========================================================================
   * 4. TWIN TOWERING BLAST-FURNACE CHIMNEYS WITH TRUE THROUGH-FLUES (WEST & EAST)
   * ======================================================================== */
  buildBlastFurnaceStack(g, { xWall: a, dirX: -1, z0: 62, z1: 98, m, isFar });
  buildBlastFurnaceStack(g, { xWall: b, dirX: 1, z0: 62, z1: 98, m, isFar });

  /* ==========================================================================
   * 5. FOUR-FACADE RECESSED IRON-MULLIONED GLAZED WINDOWS (1F & 2F)
   * ======================================================================== */
  // Front (+z) 1F & 2F forge windows
  for (const wx of [44, 68, 140, 164]) {
    carveForgeWindowZ(g, { wx, wy: 34, zWall: d, dirZ: 1, halfW: 5, height: 18, m, panes, isFar });
    carveForgeWindowZ(g, { wx, wy: 76, zWall: d, dirZ: 1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf4d39e });
  }
  // Rear (-z) 1F & 2F forge windows (6 bays across full rear wall)
  for (const wx of [44, 68, 92, 116, 140, 164]) {
    carveForgeWindowZ(g, { wx, wy: 34, zWall: c, dirZ: -1, halfW: 5, height: 18, m, panes, isFar });
    carveForgeWindowZ(g, { wx, wy: 76, zWall: c, dirZ: -1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf4d39e });
  }
  // Left (-x) & Right (+x) 1F & 2F windows flanking the twin blast-furnace chimneys
  for (const wz of [39, 121]) {
    carveForgeWindowX(g, { xWall: a, wy: 34, wz, dirX: -1, halfW: 5, height: 18, m, panes, isFar });
    carveForgeWindowX(g, { xWall: a, wy: 76, wz, dirX: -1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf4d39e });
    carveForgeWindowX(g, { xWall: b, wy: 34, wz, dirX: 1, halfW: 5, height: 18, m, panes, isFar });
    carveForgeWindowX(g, { xWall: b, wy: 76, wz, dirX: 1, halfW: 5, height: 19, m, panes, isFar, tint: 0xf4d39e });
  }

  /* ==========================================================================
   * 6. RIVETED RED-COPPER PITCHED ROOF & FULL-LENGTH CLERESTORY VENT MONITOR
   * ======================================================================== */
  const roofOver = 6;
  const halfSpanZ = Math.floor((d - c) / 2); // 56
  const pitch = 0.56; // peak y = 116 + 31 = 147

  // West & East solid stone gable end walls
  for (let dz = -halfSpanZ; dz <= halfSpanZ; dz += 1) {
    const gz = zMid + dz;
    const hRoof = Math.round((halfSpanZ - Math.abs(dz)) * pitch);
    if (hRoof <= 0) continue;
    fillRegion(g, a, plate + 1, gz, a + 4, plate + hRoof, gz, m.granite);
    fillRegion(g, b - 4, plate + 1, gz, b, plate + hRoof, gz, m.granite);
  }

  // Sweeping riveted red-copper pitched roof slopes (ridge along X)
  for (let dz = -(halfSpanZ + roofOver); dz <= halfSpanZ + roofOver; dz += 1) {
    const gz = zMid + dz;
    const hRoof = Math.round((halfSpanZ - Math.abs(dz)) * pitch);
    const ry = plate + hRoof;
    if (ry < plate - 6) continue;
    fillRegion(g, a - roofOver, ry, gz, b + roofOver, ry + 2, gz, m.redCopper, MAT_METAL);
    // Heavy cast-iron standing roof ribs every 24 voxels along X
    for (let rx = a + 4; rx <= b - 4; rx += 24) {
      fillRegion(g, rx - 1, ry + 2, gz, rx + 1, ry + 3, gz, m.iron, MAT_METAL);
    }
    // Cast-iron eave fascia trims on West & East gable edges
    fillRegion(g, a - roofOver - 1, ry - 1, gz, a - roofOver + 1, ry + 2, gz, m.iron, MAT_METAL);
    fillRegion(g, b + roofOver - 1, ry - 1, gz, b + roofOver + 1, ry + 2, gz, m.iron, MAT_METAL);
  }

  // Full-length Red-Copper Ridge Clerestory Ventilation Monitor (x = 50..158, z = 70..90, y = 144..168)
  const monX0 = 50;
  const monX1 = 158;
  const monZ0 = zMid - 10;
  const monZ1 = zMid + 10;
  const monBaseY = plate + Math.round((halfSpanZ - 10) * pitch); // 142
  const monTopY = monBaseY + 16; // 158

  // Open monitor interior through main roof ridge for real heat/smoke ventilation
  clearRegion(g, monX0 + 3, monBaseY - 4, monZ0 + 3, monX1 - 3, monTopY - 1, monZ1 - 3);
  // Monitor corner & bay cast-iron louver piers
  for (let mx = monX0; mx <= monX1; mx += 18) {
    fillRegion(g, mx - 1, monBaseY, monZ0, mx + 1, monTopY, monZ0 + 2, m.iron, MAT_METAL);
    fillRegion(g, mx - 1, monBaseY, monZ1 - 2, mx + 1, monTopY, monZ1, m.iron, MAT_METAL);
  }
  fillRegion(g, monX0, monBaseY, monZ0, monX0 + 2, monTopY, monZ1, m.iron, MAT_METAL);
  fillRegion(g, monX1 - 2, monBaseY, monZ0, monX1, monTopY, monZ1, m.iron, MAT_METAL);
  // Glazed clerestory monitor panels along Front & Rear
  for (let mx = monX0 + 9; mx <= monX1 - 9; mx += 18) {
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 8,
      gz: monZ1 - 0.5,
      rot: [0, 0, 0],
      size: [+(14 * VS).toFixed(4), +(12 * VS).toFixed(4)],
      tint: 0xf7c980,
    });
    panes.push({
      gx: mx + 0.5,
      gy: monBaseY + 8,
      gz: monZ0 + 1.5,
      rot: [0, 0, 0],
      size: [+(14 * VS).toFixed(4), +(12 * VS).toFixed(4)],
      tint: 0xf7c980,
    });
  }
  // Pitched red-copper monitor cap roof
  for (let dz = -13; dz <= 13; dz += 1) {
    const my = monTopY + Math.round((13 - Math.abs(dz)) * 0.65);
    fillRegion(g, monX0 - 3, my, zMid + dz, monX1 + 3, my + 2, zMid + dz, m.redCopper, MAT_METAL);
  }
  fillRegion(g, monX0 - 4, monTopY + 9, zMid - 1, monX1 + 4, monTopY + 11, zMid + 1, m.brass, MAT_METAL);

  // Re-enforce twin blast-furnace chimney through-flues after roof pass!
  clearRegion(g, 19, GRADE + 22, zMid - 4, 25, 184, zMid + 4);
  clearRegion(g, 183, GRADE + 22, zMid - 4, 189, 184, zMid + 4);

  /* ==========================================================================
   * 7. IRONVEIN FORGEMASTER GUILD BANNERS (clothParts) & EAVE LANTERNS
   * ======================================================================== */
  const addBanner = (gx, gy, gz, rotY, tint) => {
    clothRaw.push({
      gx,
      gy,
      gz,
      rot: [0, rotY, 0],
      size: [0.68, 1.9],
      tint,
      pin: 'top',
      amplitude: 0.068,
    });
  };
  // Twin crimson-and-gold forgemaster banners flanking Front portal
  for (const bx of [mid - 32, mid + 32]) {
    fillRegion(g, bx - 5, 100, d + 1, bx + 5, 101, d + 6, m.iron, MAT_METAL);
    addBanner(bx, 85, d + 6, 0, 0x9c2018);
  }
  // Twin Rear guild banners
  for (const bx of [mid - 26, mid + 26]) {
    fillRegion(g, bx - 5, 100, c - 6, bx + 5, 101, c - 1, m.iron, MAT_METAL);
    addBanner(bx, 85, c - 6, Math.PI, 0xc98a24);
  }
  // Hanging eave lanterns on Front & Rear corners
  for (const lx of [56, 152]) {
    fillRegion(g, lx - 1, plate - 10, d + 3, lx + 1, plate - 7, d + 5, m.molten, MAT_LAMP);
    fillRegion(g, lx - 1, plate - 10, c - 5, lx + 1, plate - 7, c - 3, m.molten, MAT_LAMP);
  }

  /* ==========================================================================
   * 8. WALKABLE TWO-STORY INTERIOR: PRIME FORGE HALL, INSPECTION GALLERY & STAIRS
   * ======================================================================== */
  // 2F Cantilevered U-shaped Iron-and-Stone Smith Inspection Gallery
  // Leaves huge double-height central forge sanctum (x = 56..148, z = 52..130) open to roof clerestory!
  fillRegion(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, 52, m.floor2); // North gallery deck
  fillRegion(g, a + 5, floor2 - 1, 52, 56, floor2, d - 5, m.floor2); // West gallery catwalk
  fillRegion(g, 148, floor2 - 1, 52, b - 5, floor2, d - 5, m.floor2); // East gallery catwalk

  if (!isFar) {
    // Forged-iron safety railings around 2F inspection catwalk
    fillRegion(g, 56, floor2 + 1, 52, 148, floor2 + 12, 53, m.iron, MAT_METAL);
    clearRegion(g, 60, floor2 + 2, 52, 144, floor2 + 9, 53);
    for (let rx = 62; rx <= 142; rx += 8) {
      fillRegion(g, rx, floor2 + 1, 52, rx + 1, floor2 + 11, 53, m.iron, MAT_METAL);
    }
    fillRegion(g, 56, floor2 + 1, 52, 57, floor2 + 12, d - 12, m.iron, MAT_METAL);
    clearRegion(g, 56, floor2 + 2, 56, 57, floor2 + 9, d - 16);
    for (let rz = 58; rz <= d - 18; rz += 8) {
      fillRegion(g, 56, floor2 + 1, rz, 57, floor2 + 11, rz + 1, m.iron, MAT_METAL);
    }
    // Central Monumental Red-Anvil Dais (leaves >3.0m clear walkable aisles all around!)
    fillRegion(g, mid - 8, GRADE, zMid - 6, mid + 8, GRADE + 3, zMid + 6, m.trim);
    fillRegion(g, mid - 5, GRADE + 4, zMid - 4, mid + 5, GRADE + 9, zMid + 4, m.iron, MAT_METAL);
    fillRegion(g, mid - 9, GRADE + 10, zMid - 4, mid + 9, GRADE + 13, zMid + 4, m.redCopper, MAT_METAL);
    fillRegion(g, mid - 1, GRADE + 11, zMid + 4, mid + 1, GRADE + 12, zMid + 4, m.veinsilver);
  }

  // Real Walkable 18-Tread Stone-and-Iron Staircase on East gallery flank (rising z = 120 -> z = 48)
  const stairX = 152;
  const stairStartZ = 120;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 48
  const stairs = {
    x: stairX,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    rise: STAIR_RISE,
    run: STAIR_RUN,
  };
  clearRegion(g, stairX, floor2 - 2, stairEndZ, stairX + STAIR_WIDTH, floor2 + 2, stairStartZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    fillRegion(g, stairX, GRADE, tz - STAIR_RUN + 1, stairX + STAIR_WIDTH - 1, ty, tz, m.granite);
    if (!isFar) {
      fillRegion(g, stairX, ty + 1, tz - STAIR_RUN + 1, stairX + 1, ty + 10, tz, m.iron, MAT_METAL);
    }
  }

  /* ==========================================================================
   * 9. MANDATORY WATERTIGHT EAVES, PORTAL CLEARANCE & STAIR HEADROOM
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.granite(x, y, zEdge));
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.granite(xEdge, y, z));
      }
    }
  }

  fillRegion(g, mid - DOOR_HALF, 0, d - 6, mid + DOOR_HALF, GRADE - 1, d + 4, m.cobble);
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 12);
  if (!isFar) {
    for (let i = 0; i < TREADS; i += 1) {
      const ty = GRADE - 1 + (i + 1) * STAIR_RISE;
      const tz = stairStartZ - i * STAIR_RUN;
      clearRegion(g, stairX + 2, ty + 1, tz - STAIR_RUN, stairX + STAIR_WIDTH - 2, ty + 33, tz);
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = computeOccupiedBoundsGrid(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +(((stairX + STAIR_WIDTH * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * 2) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'redanvil_prime_forge_cathedral_hall_1f',
        kind: 'ironvein_prime_forge_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'ironvein_smith_inspection_gallery_2f',
        kind: 'ironvein_prime_forge_upper_gallery',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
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
        tint: p.tint ?? 0xf0cfa0,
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
        amplitude: cp.amplitude ?? 0.068,
        phase: cp.phase ?? +(idx * 0.81).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'prime_redanvil_forging_dais', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 14, z: zMid, tag: 'west_blast_furnace_hearth', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 14, z: zMid, tag: 'east_blast_furnace_hearth', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: c + 16, tag: 'upper_smith_inspection_bench', reservedOnly: true }),
    ]),
  });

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2403,"y":0,"z":0.0891},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2403,"y":0,"z":-0.6609},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2403,"y":0,"z":0.0891},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2403,"y":0,"z":-0.0931},"yaw":3.1416},"contactLocal":{"position":{"x":1.2403,"y":0,"z":-0.7931},"yaw":3.1416},"exitLocal":{"position":{"x":1.2403,"y":0,"z":-0.0931},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2403,0,-0.6609],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2403,0,-0.7931],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.6126,12.55,9.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5138,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.1546,"z":0,"hx":2.3342,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.3742,"z":0,"hx":2.1146,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9875,0,0],[1.3169,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.1546,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.3742,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.5138,"z":0,"hx":1.9751,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.0151,"z":0,"hx":2.4738,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.5262,0,0],[0.7782,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.5138,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.0151,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
