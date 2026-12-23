/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_fg_heavy_timber_hunters_hall.js
 * Phase 4 Part A Mastercraft Architecture Module:
 * `c9_cap_fg_heavy_timber_hunters_hall` (Heavy-Timber Apex Hunters Lodge / 巨兽猎人厅)
 *
 * Frostgate heavy-timber A-frame truss hall with massive rough-stone plinth, exposed larch
 * structural posts and knee-braces, towering steep snow-slate double-gable roof with four
 * dormer windows and antler-crest pediments, projecting West stone fireplace with a true
 * continuous vertical through-flue chimney, recessed timber-framed glazed windows, hunter
 * war banners, and a two-story walkable interior (double-height gathering hall + hearth
 * lounge on 1F, cantilevered timber gallery + skinning and bounty loft on 2F) connected by
 * a continuous 26-tread even-aligned (`rise=2, run=3, width=18`) solid timber staircase
 * walkable in both LOD0 and LOD1.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_fg_heavy_timber_hunters_hall';
export const id = entryId;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 140;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const TREADS = 26;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 18;
const FLOOR1_TOP = GRADE - 1; // 13 (1F floor top voxel y = 13, standing feet at y = 14)
const FLOOR2_Y = FLOOR1_TOP + TREADS * STAIR_RISE; // 65 (2F floor top voxel y = 65, +3.25m above 1F)
const PLATE = 112;
const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.25m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.9375m
const DOOR_HALF = 16; // 32 voxels = 2.0m clear width
const DOOR_H = 46; // 46 voxels = 2.875m clear height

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
  name: '巨兽猎人厅',
  nameEn: 'Heavy-Timber Apex Hunters Lodge',
  capitalKey: 'frostgate',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([196, 176, 152]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'apex_hunters_great_gathering_hall_1f',
    'west_stone_hearth_warm_lounge_1f',
    'east_trophy_tannery_alcove_1f',
    'cantilevered_timber_gallery_and_bounty_loft_2f',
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

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 18) + Math.floor(x / 20) + Math.floor(z / 20)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 20) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    // semantic: stone (massive rough-stone Frostgate plinth)
    plinth: paint('ashlar', 0x3a4049),
    // semantic: ashlar (dressed granite socle & hearth chimney)
    socle: paint('ashlar', 0x4d5460),
    // semantic: ashlar (corner limestone quoins)
    quoin: paint('ashlar', 0x69727e),
    // semantic: stone (carved drip ledges & sill trim)
    trim: paint('ashlar', 0x8c95a0),
    // semantic: plaster (warm lodge infill plaster)
    wall: paint('plaster', 0xc9c0b0),
    // semantic: timber (dark seasoned timber wainscoting)
    wallDark: paint('timber', 0x5b3d28),
    // semantic: timber (heavy dark larch A-frame trusses)
    larch: paint('timber', 0x3a2517),
    // semantic: timber (mid-tone larch knee-braces)
    larchMid: paint('timber', 0x4f3320),
    // semantic: timber (gallery & loft planking)
    plank: paint('timber', 0x744e32),
    // semantic: timber (ground gathering hall floorboards)
    floor1: paint('timber', 0x5d3d26),
    // semantic: timber (upper trophy loft flooring)
    floor2: paint('timber', 0x6b472d),
    // semantic: tile (steep snow-slate double-gable roof)
    roof: paint('tile', 0x2d3a46),
    // semantic: tile (deep slate dormer & ridge tiles)
    roofAlt: paint('tile', 0x212c36),
    // semantic: plaster (winter snow drifts on roof eaves)
    snow: paint('plaster', 0xdce6f0),
    // semantic: ashlar (antler-crest ivory pediment)
    ivory: paint('plaster', 0xeae1cc),
    // semantic: fabric (tanned beast-hide wall hangings)
    hide: paint('fur', 0x8a5430),
    // semantic: forged_metal (wrought-iron hearth grates & brackets)
    iron: paint('metal', 0x31373f),
    // semantic: brass (cast-brass lodge medallions & hardware)
    brass: paint('metal', 0xc49742),
    // semantic: emissive_rune (hearth ember glow)
    ember: () => 0xff8424,
    flame: () => 0xffd25a,
    // semantic: stone (entry apron cobblestone)
    cobble: paint('ashlar', 0x5c616a),
    // semantic: stone (hearth firebox soot stone)
    soot: paint('ashlar', 0x222428),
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
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function stampDiagonalBraceZ(g, x0, y0, x1, y1, z0, z1, thick, colFn, mat = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    fillRegion(g, cx - thick, cy - thick, z0, cx + thick, cy + thick, z1, colFn, mat);
  }
}

function stampDiagonalBraceX(g, z0, y0, z1, y1, x0, x1, thick, colFn, mat = 1) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cz = Math.round(z0 + (z1 - z0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    fillRegion(g, x0, cy - thick, cz - thick, x1, cy + thick, cz + thick, colFn, mat);
  }
}

function stampVentNicheZ(g, cx, zWall, dirZ, m, isFar) {
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zDeep = zWall - dirZ;
  fillRegion(g, cx - 6, 15, Math.min(zOut1, zOut2), cx + 6, 24, Math.max(zOut1, zOut2), m.quoin);
  clearRegion(g, cx - 4, 16, Math.min(zDeep, zOut2), cx + 4, 22, Math.max(zDeep, zOut2));
  if (!isFar) {
    for (const bx of [cx - 2, cx + 2]) {
      fillRegion(g, bx, 16, zWall, bx, 22, zWall, m.iron, MAT_METAL);
    }
    fillRegion(g, cx - 4, 19, zWall, cx + 4, 19, zWall, m.iron, MAT_METAL);
  }
  fillRegion(g, cx - 7, 24, Math.min(zOut1, zOut2), cx + 7, 25, Math.max(zOut1, zOut2), m.trim);
}

function stampVentNicheX(g, xWall, cz, dirX, m, isFar) {
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xDeep = xWall - dirX;
  fillRegion(g, Math.min(xOut1, xOut2), 15, cz - 6, Math.max(xOut1, xOut2), 24, cz + 6, m.quoin);
  clearRegion(g, Math.min(xDeep, xOut2), 16, cz - 4, Math.max(xDeep, xOut2), 22, cz + 4);
  if (!isFar) {
    for (const bz of [cz - 2, cz + 2]) {
      fillRegion(g, xWall, 16, bz, xWall, 22, bz, m.iron, MAT_METAL);
    }
    fillRegion(g, xWall, 19, cz - 4, xWall, 19, cz + 4, m.iron, MAT_METAL);
  }
  fillRegion(g, Math.min(xOut1, xOut2), 24, cz - 7, Math.max(xOut1, xOut2), 25, cz + 7, m.trim);
}

function carveTimberWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, m, panes, isFar, tint = 0xd6eaf2 }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zGlass = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;
  const zOut4 = zWall + dirZ * 4;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);

  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * halfW,
      wy - 1,
      Math.min(zIn, zOut2),
      wx + s * (halfW + 2),
      wy + height + 1,
      Math.max(zOut, zOut2),
      m.larch,
    );
  }
  fillRegion(g, wx - halfW - 3, wy - 3, Math.min(zOut1, zOut3), wx + halfW + 3, wy - 1, Math.max(zOut1, zOut3), m.trim);
  for (const s of [-1, 1]) {
    fillRegion(g, wx + s * (halfW + 1), wy - 5, Math.min(zOut1, zOut2), wx + s * (halfW + 2), wy - 4, Math.max(zOut1, zOut2), m.larch);
  }
  fillRegion(g, wx - halfW - 3, wy + height, Math.min(zOut1, zOut3), wx + halfW + 3, wy + height + 2, Math.max(zOut1, zOut3), m.larch);
  fillRegion(g, wx - halfW - 4, wy + height + 2, Math.min(zOut1, zOut4), wx + halfW + 4, wy + height + 3, Math.max(zOut1, zOut4), m.roof);
  fillRegion(g, wx - halfW - 3, wy + height + 4, Math.min(zOut1, zOut2), wx + halfW + 3, wy + height + 4, Math.max(zOut1, zOut2), m.snow);

  if (!isFar) {
    fillRegion(g, wx, wy, zGlass, wx, wy + height - 1, zGlass, m.larchMid);
    fillRegion(g, wx - halfW + 1, wy + Math.floor(height * 0.52), zGlass, wx + halfW - 1, wy + Math.floor(height * 0.52), zGlass, m.larchMid);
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

function carveTimberWindowX(g, { xWall, wy, wz, dirX, halfW, height, m, panes, isFar, tint = 0xd6eaf2 }) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xGlass = dirX > 0 ? xWall - 2 : xWall + 2;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;
  const xOut4 = xWall + dirX * 4;

  clearRegion(g, xIn - 1, wy, wz - halfW, xOut + 1, wy + height - 1, wz + halfW);

  for (const s of [-1, 1]) {
    fillRegion(
      g,
      Math.min(xIn, xOut2),
      wy - 1,
      wz + s * halfW,
      Math.max(xOut, xOut2),
      wy + height + 1,
      wz + s * (halfW + 2),
      m.larch,
    );
  }
  fillRegion(g, Math.min(xOut1, xOut3), wy - 3, wz - halfW - 3, Math.max(xOut1, xOut3), wy - 1, wz + halfW + 3, m.trim);
  for (const s of [-1, 1]) {
    fillRegion(g, Math.min(xOut1, xOut2), wy - 5, wz + s * (halfW + 1), Math.max(xOut1, xOut2), wy - 4, wz + s * (halfW + 2), m.larch);
  }
  fillRegion(g, Math.min(xOut1, xOut3), wy + height, wz - halfW - 3, Math.max(xOut1, xOut3), wy + height + 2, wz + halfW + 3, m.larch);
  fillRegion(g, Math.min(xOut1, xOut4), wy + height + 2, wz - halfW - 4, Math.max(xOut1, xOut4), wy + height + 3, wz + halfW + 4, m.roof);
  fillRegion(g, Math.min(xOut1, xOut2), wy + height + 4, wz - halfW - 3, Math.max(xOut1, xOut2), wy + height + 4, wz + halfW + 3, m.snow);

  if (!isFar) {
    fillRegion(g, xGlass, wy, wz, xGlass, wy + height - 1, wz, m.larchMid);
    fillRegion(g, xGlass, wy + Math.floor(height * 0.52), wz - halfW + 1, xGlass, wy + Math.floor(height * 0.52), wz + halfW - 1, m.larchMid);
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

function stampAntlerPedimentZ(g, cx, yBase, zFace, dirZ, m) {
  const z1 = zFace + dirZ;
  const z2 = zFace + dirZ * 2;
  const z3 = zFace + dirZ * 3;
  fillRegion(g, cx - 9, yBase - 4, Math.min(z1, z2), cx + 9, yBase + 8, Math.max(z1, z2), m.larch);
  fillRegion(g, cx - 7, yBase - 2, z2, cx + 7, yBase + 6, z3, m.quoin);
  fillRegion(g, cx - 3, yBase, z2, cx + 3, yBase + 5, z3 + dirZ, m.ivory);
  for (const s of [-1, 1]) {
    stampDiagonalBraceZ(g, cx + s * 3, yBase + 4, cx + s * 16, yBase + 15, Math.min(z2, z3), Math.max(z2, z3), 1, m.ivory);
    stampDiagonalBraceZ(g, cx + s * 9, yBase + 9, cx + s * 11, yBase + 17, Math.min(z2, z3), Math.max(z2, z3), 1, m.ivory);
    stampDiagonalBraceZ(g, cx + s * 13, yBase + 13, cx + s * 19, yBase + 19, Math.min(z2, z3), Math.max(z2, z3), 1, m.ivory);
    fillRegion(g, cx + s * 5, yBase + 1, z2, cx + s * 6, yBase + 4, z3 + dirZ, m.iron, MAT_METAL);
  }
}

function stampSlopeDormer(g, xRoofEdge, zCenter, yBase, dirX, m, panes, isFar) {
  const halfZ = 7;
  const xInner = xRoofEdge - dirX * 14;
  const xFace = xRoofEdge + dirX * 2;
  const xMin = Math.min(xInner, xFace);
  const xMax = Math.max(xInner, xFace);

  fillRegion(g, xMin, yBase, zCenter - halfZ - 2, xMax, yBase + 16, zCenter - halfZ, m.larch);
  fillRegion(g, xMin, yBase, zCenter + halfZ, xMax, yBase + 16, zCenter + halfZ + 2, m.larch);
  fillRegion(g, xFace - dirX, yBase, zCenter - halfZ, xFace, yBase + 16, zCenter + halfZ, m.wall);
  clearRegion(g, xMin, yBase + 2, zCenter - halfZ + 1, xFace + dirX * 2, yBase + 13, zCenter + halfZ - 1);

  for (let dz = -halfZ - 4; dz <= halfZ + 4; dz += 1) {
    const dy = Math.max(0, Math.round((halfZ + 4 - Math.abs(dz)) * 0.85));
    fillRegion(g, xMin - dirX * 2, yBase + 15 + dy, zCenter + dz, xFace + dirX * 4, yBase + 17 + dy, zCenter + dz, m.roof);
    if (Math.abs(dz) <= 2) {
      fillRegion(g, xMin - dirX * 2, yBase + 18 + dy, zCenter + dz, xFace + dirX * 4, yBase + 18 + dy, zCenter + dz, m.snow);
    }
  }
  if (!isFar) {
    fillRegion(g, xFace, yBase + 2, zCenter, xFace, yBase + 13, zCenter, m.larchMid);
    fillRegion(g, xFace, yBase + 8, zCenter - halfZ + 1, xFace, yBase + 8, zCenter + halfZ - 1, m.larchMid);
  }
  panes.push({
    gx: xFace + 0.5,
    gy: yBase + 7.5,
    gz: zCenter + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(((halfZ - 1) * 2) * VS).toFixed(4), +(11 * VS).toFixed(4)],
    tint: 0xe6d7b8,
  });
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

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const isStringId = typeof idOrCtx === 'string';
  const resolvedId = isStringId ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = (isStringId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;

  const g = grid(204, 182, 168, VS);
  const m = makeMaterials();

  const a = PLAN_A; // 24
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 140
  const mid = PLAN_MID; // 98
  const plate = PLATE; // 112
  const floor2 = FLOOR2_Y; // 65
  const doorTopY = GRADE + DOOR_H; // 60

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED ROUGH-STONE PLINTH & RUSTICATED SOCLE (100% SOLID TO minY=-0.875m)
   * ======================================================================== */
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  fillRegion(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  const buildWallBand = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 14, z1, m.socle);
    fillRegion(g, x0, GRADE + 15, z0, x1, floor2 - 1, z1, m.wall);
    fillRegion(g, x0, floor2, z0, x1, plate, z1, m.wall);
  };
  buildWallBand(a, c, b, c + 4);
  buildWallBand(a, d - 4, b, d);
  buildWallBand(a, c, a + 4, d);
  buildWallBand(b - 4, c, b, d);

  const wallF = wallFrame(g, 'front', d);
  const wallR = wallFrame(g, 'rear', c);
  const wallL = wallFrame(g, 'left', a);
  const wallE = wallFrame(g, 'right', b);

  wallR(a, 26, 1, b, 28, 3, m.trim);
  wallL(c, 26, 1, 64, 28, 3, m.trim);
  wallL(100, 26, 1, d, 28, 3, m.trim);
  wallF(a, 26, 1, mid - DOOR_HALF - 7, 28, 3, m.trim);
  wallF(mid + DOOR_HALF + 7, 26, 1, b, 28, 3, m.trim);
  wallE(c, 26, 1, d, 28, 3, m.trim);

  for (const vx of [44, 152]) {
    stampVentNicheZ(g, vx, d, 1, m, isFar);
    stampVentNicheZ(g, vx, c, -1, m, isFar);
  }
  stampVentNicheZ(g, mid, c, -1, m, isFar);
  for (const vz of [44, 120]) {
    stampVentNicheX(g, a, vz, -1, m, isFar);
    stampVentNicheX(g, b, vz, 1, m, isFar);
  }
  stampVentNicheX(g, b, 82, 1, m, isFar);

  /* ==========================================================================
   * 2. EXPOSED HEAVY LARCH TIMBER FRAME, STEPPED PIERS & DIAGONAL KNEE-BRACES
   * ======================================================================== */
  for (const [frame, uList] of [
    [wallF, [a + 3, b - 3]],
    [wallR, [a + 3, b - 3]],
    [wallL, [c + 3, d - 3]],
    [wallE, [c + 3, d - 3]],
  ]) {
    for (const u of uList) {
      steppedPier(frame, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.quoin, trim: m.trim });
      steppedPier(frame, { center: u, base: floor2, spring: plate - 2, half: 2, stone: m.larch, trim: m.iron });
    }
  }

  for (const frame of [wallF, wallR]) {
    frame(a - 2, floor2 - 2, 1, b + 2, floor2 + 2, 3, m.larch);
    frame(a - 2, plate - 5, 1, b + 2, plate, 3, m.larch);
    frame(a - 3, plate - 2, 2, b + 3, plate, 4, m.larchMid);
  }
  for (const frame of [wallL, wallE]) {
    frame(c - 2, floor2 - 2, 1, d + 2, floor2 + 2, 3, m.larch);
    frame(c - 2, plate - 5, 1, d + 2, plate, 3, m.larch);
    frame(c - 3, plate - 2, 2, d + 3, plate, 4, m.larchMid);
  }

  const frontPosts = [42, 60, 78, 118, 136, 154];
  const rearPosts = [42, 60, 79, 98, 117, 136, 154];
  const sidePosts = [42, 60, 104, 122];
  const eastPosts = [42, 60, 82, 104, 122];

  const stampTimberBaysZ = (zWall, dirZ, posts, skipPortal = false) => {
    const z1 = zWall + dirZ;
    const z2 = zWall + dirZ * 2;
    const z3 = zWall + dirZ * 3;
    for (const px of posts) {
      fillRegion(g, px - 2, 28, Math.min(z1, z3), px + 2, plate, Math.max(z1, z3), m.larch);
      fillRegion(g, px - 2, floor2 - 1, z3, px + 2, floor2 + 1, z3, m.iron, MAT_METAL);
      fillRegion(g, px - 2, plate - 4, z3, px + 2, plate - 2, z3, m.iron, MAT_METAL);
      for (const s of [-1, 1]) {
        if (skipPortal && Math.abs(px + s * 7 - mid) < DOOR_HALF + 2) continue;
        stampDiagonalBraceZ(g, px, floor2 - 11, px + s * 7, floor2 - 2, Math.min(z1, z2), Math.max(z1, z2), 1, m.larchMid);
        stampDiagonalBraceZ(g, px, plate - 13, px + s * 7, plate - 4, Math.min(z1, z2), Math.max(z1, z2), 1, m.larchMid);
      }
    }
    for (const ry of [44, 86]) {
      for (let i = 0; i < posts.length - 1; i += 1) {
        const xA = posts[i];
        const xB = posts[i + 1];
        if (skipPortal && ry < floor2 && xA < mid && xB > mid) continue;
        fillRegion(g, xA + 2, ry, Math.min(z1, z2), xB - 2, ry + 2, Math.max(z1, z2), m.larchMid);
      }
    }
  };

  const stampTimberBaysX = (xWall, dirX, posts, skipChimney = false) => {
    const x1 = xWall + dirX;
    const x2 = xWall + dirX * 2;
    const x3 = xWall + dirX * 3;
    for (const pz of posts) {
      if (skipChimney && pz >= 64 && pz <= 100) continue;
      fillRegion(g, Math.min(x1, x3), 28, pz - 2, Math.max(x1, x3), plate, pz + 2, m.larch);
      fillRegion(g, x3, floor2 - 1, pz - 2, x3, floor2 + 1, pz + 2, m.iron, MAT_METAL);
      fillRegion(g, x3, plate - 4, pz - 2, x3, plate - 2, pz + 2, m.iron, MAT_METAL);
      for (const s of [-1, 1]) {
        if (skipChimney && pz + s * 7 >= 64 && pz + s * 7 <= 100) continue;
        stampDiagonalBraceX(g, pz, floor2 - 11, pz + s * 7, floor2 - 2, Math.min(x1, x2), Math.max(x1, x2), 1, m.larchMid);
        stampDiagonalBraceX(g, pz, plate - 13, pz + s * 7, plate - 4, Math.min(x1, x2), Math.max(x1, x2), 1, m.larchMid);
      }
    }
    for (const ry of [44, 86]) {
      for (let i = 0; i < posts.length - 1; i += 1) {
        const zA = posts[i];
        const zB = posts[i + 1];
        if (skipChimney && zA <= 64 && zB >= 100) continue;
        fillRegion(g, Math.min(x1, x2), ry, zA + 2, Math.max(x1, x2), ry + 2, zB - 2, m.larchMid);
      }
    }
  };

  stampTimberBaysZ(d, 1, frontPosts, true);
  stampTimberBaysZ(c, -1, rearPosts, false);
  stampTimberBaysX(a, -1, sidePosts, true);
  stampTimberBaysX(b, 1, eastPosts, false);

  for (const [zA, zB] of [[28, 40], [124, 136]]) {
    stampDiagonalBraceX(g, zA, 30, zB, 42, a - 2, a - 1, 1, m.larch);
    stampDiagonalBraceX(g, zB, 30, zA, 42, a - 2, a - 1, 1, m.larch);
    stampDiagonalBraceX(g, zA, 30, zB, 42, b + 1, b + 2, 1, m.larch);
    stampDiagonalBraceX(g, zB, 30, zA, 42, b + 1, b + 2, 1, m.larch);
    stampDiagonalBraceX(g, zA, 72, zB, 84, a - 2, a - 1, 1, m.larch);
    stampDiagonalBraceX(g, zB, 72, zA, 84, a - 2, a - 1, 1, m.larch);
    stampDiagonalBraceX(g, zA, 72, zB, 84, b + 1, b + 2, 1, m.larch);
    stampDiagonalBraceX(g, zB, 72, zA, 84, b + 1, b + 2, 1, m.larch);
  }

  /* ==========================================================================
   * 3. FRONT GRAND TIMBER PORTAL, STONE STEPS & TWIN BRAZIER LANTERNS
   * ======================================================================== */
  fillRegion(g, mid - DOOR_HALF - 8, 0, d + 1, mid + DOOR_HALF + 8, GRADE - 1, d + 12, m.cobble);
  fillRegion(g, mid - DOOR_HALF - 10, 0, d + 13, mid + DOOR_HALF + 10, GRADE - 5, d + 16, m.plinth);
  fillRegion(g, mid - DOOR_HALF - 10, 0, d + 17, mid + DOOR_HALF + 10, GRADE - 9, d + 20, m.plinth);

  steppedPier(wallF, { center: mid - DOOR_HALF - 4, base: GRADE, spring: doorTopY - 6, half: 3, stone: m.quoin, trim: m.trim });
  steppedPier(wallF, { center: mid + DOOR_HALF + 4, base: GRADE, spring: doorTopY - 6, half: 3, stone: m.quoin, trim: m.trim });
  archRing(wallF, {
    center: mid,
    spring: doorTopY - 12,
    radius: DOOR_HALF - 1,
    thickness: 4,
    depth: 5,
    stone: m.quoin,
    joint: m.socle,
    key: m.trim,
  });

  for (const s of [-1, 1]) {
    const px = mid + s * (DOOR_HALF + 6);
    fillRegion(g, px - 2, GRADE, d + 9, px + 2, doorTopY + 2, d + 13, m.larch);
    fillRegion(g, px - 3, GRADE, d + 8, px + 3, GRADE + 6, d + 14, m.quoin);
    fillRegion(g, px - 1, doorTopY - 16, d + 14, px + 1, doorTopY - 15, d + 17, m.iron, MAT_METAL);
    fillRegion(g, px - 1, doorTopY - 21, d + 15, px + 1, doorTopY - 17, d + 17, m.flame, MAT_LAMP);
  }
  for (let dx = -(DOOR_HALF + 10); dx <= DOOR_HALF + 10; dx += 1) {
    const dy = Math.max(0, Math.round((DOOR_HALF + 10 - Math.abs(dx)) * 0.62));
    fillRegion(g, mid + dx, doorTopY + 1 + dy, d + 1, mid + dx, doorTopY + 3 + dy, d + 16, m.roof);
    if (Math.abs(dx) <= 3 || Math.abs(dx) >= DOOR_HALF + 7) {
      fillRegion(g, mid + dx, doorTopY + 4 + dy, d + 1, mid + dx, doorTopY + 4 + dy, d + 16, m.snow);
    }
  }
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 12);

  /* ==========================================================================
   * 4. MASSIVE WEST PROJECTING STONE FIREPLACE & TRUE THROUGH-FLUE CHIMNEY
   * ======================================================================== */
  const chZ0 = 66;
  const chZ1 = 98;
  const chZMid = 82;
  fillRegion(g, 10, 0, chZ0 - 2, a + 6, GRADE - 1, chZ1 + 2, m.plinth);
  fillRegion(g, 10, GRADE, chZ0, a + 6, floor2 + 2, chZ1, m.quoin);
  fillRegion(g, 10, floor2 + 2, chZ0 - 1, a + 2, floor2 + 4, chZ1 + 1, m.trim);
  fillRegion(g, 12, floor2 + 5, chZ0 + 3, a + 4, plate + 4, chZ1 - 3, m.socle);
  fillRegion(g, 12, plate + 4, chZ0 + 2, a + 3, plate + 6, chZ1 - 2, m.trim);
  fillRegion(g, 14, plate + 7, chZ0 + 6, a + 2, 170, chZ1 - 6, m.quoin);
  fillRegion(g, 12, 169, chZ0 + 4, a + 4, 171, chZ1 - 4, m.trim);
  for (const [cx, cz] of [
    [14, chZ0 + 6],
    [14, chZ1 - 8],
    [a, chZ0 + 6],
    [a, chZ1 - 8],
  ]) {
    fillRegion(g, cx, 172, cz, cx + 2, 176, cz + 2, m.quoin);
  }
  fillRegion(g, 12, 177, chZ0 + 4, a + 4, 179, chZ1 - 4, m.trim);
  fillRegion(g, 13, 180, chZ0 + 5, a + 3, 180, chZ1 - 5, m.snow);

  for (const by of [38, 54, 90, 136, 154]) {
    fillRegion(g, 9, by, chZ0 + 4, 15, by + 2, chZ1 - 4, m.trim);
  }

  clearRegion(g, 16, GRADE + 1, chZMid - 8, a + 7, GRADE + 26, chZMid + 8);
  fillRegion(g, 15, GRADE + 1, chZMid - 9, 17, GRADE + 28, chZMid + 9, m.soot);
  fillRegion(g, a + 4, GRADE, chZMid - 11, a + 12, GRADE + 2, chZMid + 11, m.trim);
  fillRegion(g, 18, GRADE + 1, chZMid - 5, 24, GRADE + 3, chZMid + 5, m.ember, MAT_LAMP);
  fillRegion(g, 19, GRADE + 3, chZMid - 3, 23, GRADE + 5, chZMid + 3, m.flame, MAT_LAMP);
  if (!isFar) {
    for (const gz of [chZMid - 5, chZMid - 2, chZMid + 1, chZMid + 4]) {
      fillRegion(g, a + 2, GRADE + 1, gz, a + 4, GRADE + 7, gz, m.iron, MAT_METAL);
    }
    fillRegion(g, a + 4, GRADE + 27, chZMid - 12, a + 10, GRADE + 30, chZMid + 12, m.larch);
    fillRegion(g, a + 7, GRADE + 32, chZMid - 2, a + 10, GRADE + 36, chZMid + 2, m.ivory);
    stampDiagonalBraceX(g, chZMid - 2, GRADE + 35, chZMid - 10, GRADE + 42, a + 7, a + 9, 1, m.ivory);
    stampDiagonalBraceX(g, chZMid + 2, GRADE + 35, chZMid + 10, GRADE + 42, a + 7, a + 9, 1, m.ivory);
  }

  clearRegion(g, 17, GRADE + 22, chZMid - 4, 21, 176, chZMid + 4);

  /* ==========================================================================
   * 5. EAST COVERED HIDE-CURING & TROPHY RACK PORCH (x = b+1..b+18)
   * ======================================================================== */
  fillRegion(g, b + 1, 0, 56, b + 18, GRADE - 1, 108, m.plinth);
  for (const pz of [58, 82, 106]) {
    fillRegion(g, b + 14, GRADE, pz - 2, b + 17, 50, pz + 2, m.larch);
    fillRegion(g, b + 13, GRADE, pz - 3, b + 18, GRADE + 6, pz + 3, m.quoin);
  }
  for (let dx = 1; dx <= 20; dx += 1) {
    const ry = 58 - Math.round(dx * 0.45);
    fillRegion(g, b + dx, ry, 54, b + dx, ry + 2, 110, m.roof);
    if (dx % 6 === 0 || dx >= 18) {
      fillRegion(g, b + dx, ry + 3, 54, b + dx, ry + 3, 110, m.snow);
    }
  }
  if (!isFar) {
    fillRegion(g, b + 7, GRADE, 66, b + 9, GRADE + 22, 68, m.larchMid);
    fillRegion(g, b + 7, GRADE, 96, b + 9, GRADE + 22, 98, m.larchMid);
    fillRegion(g, b + 7, GRADE + 20, 66, b + 9, GRADE + 22, 98, m.larchMid);
    fillRegion(g, b + 8, GRADE + 6, 70, b + 8, GRADE + 19, 94, m.hide);
  }

  /* ==========================================================================
   * 6. FOUR-FACADE RECESSED TIMBER-FRAMED GLAZED WINDOWS (1F & 2F)
   * ======================================================================== */
  for (const wx of [51, 145]) {
    carveTimberWindowZ(g, { wx, wy: 34, zWall: d, dirZ: 1, halfW: 6, height: 18, m, panes, isFar });
    carveTimberWindowZ(g, { wx, wy: 76, zWall: d, dirZ: 1, halfW: 6, height: 18, m, panes, isFar, tint: 0xe6d7b8 });
  }
  carveTimberWindowZ(g, { wx: mid, wy: 76, zWall: d, dirZ: 1, halfW: 9, height: 20, m, panes, isFar, tint: 0xe8d9b8 });

  for (const wx of [51, 88, 108, 145]) {
    carveTimberWindowZ(g, { wx, wy: 34, zWall: c, dirZ: -1, halfW: 6, height: 18, m, panes, isFar });
    carveTimberWindowZ(g, { wx, wy: 76, zWall: c, dirZ: -1, halfW: 6, height: 18, m, panes, isFar, tint: 0xe6d7b8 });
  }

  for (const wz of [48, 114]) {
    carveTimberWindowX(g, { xWall: a, wy: 34, wz, dirX: -1, halfW: 6, height: 18, m, panes, isFar });
    carveTimberWindowX(g, { xWall: a, wy: 76, wz, dirX: -1, halfW: 6, height: 18, m, panes, isFar, tint: 0xe6d7b8 });
  }

  for (const wz of [48, 114]) {
    carveTimberWindowX(g, { xWall: b, wy: 34, wz, dirX: 1, halfW: 6, height: 18, m, panes, isFar });
  }
  for (const wz of [48, 82, 114]) {
    carveTimberWindowX(g, { xWall: b, wy: 76, wz, dirX: 1, halfW: 6, height: 18, m, panes, isFar, tint: 0xe6d7b8 });
  }

  /* ==========================================================================
   * 7. STEEP DOUBLE-GABLE SNOW-SLATE ROOF, A-FRAME TRUSSES, DORMERS & ANTLERS
   * ======================================================================== */
  const roofOverX = 8;
  const roofOverZ = 8;
  const halfSpanX = Math.floor((b - a) / 2); // 74
  const pitch = 0.72;

  for (let dx = -halfSpanX; dx <= halfSpanX; dx += 1) {
    const gx = mid + dx;
    const hRoof = Math.round((halfSpanX - Math.abs(dx)) * pitch);
    if (hRoof <= 0) continue;
    fillRegion(g, gx, plate + 1, c, gx, plate + hRoof, c + 4, m.wallDark);
    fillRegion(g, gx, plate + 1, d - 4, gx, plate + hRoof, d, m.wallDark);
    if (Math.abs(dx) <= 2) {
      fillRegion(g, gx, plate + 1, d + 1, gx, plate + hRoof, d + 2, m.larch);
      fillRegion(g, gx, plate + 1, c - 2, gx, plate + hRoof, c - 1, m.larch);
    }
    if (hRoof >= 24) {
      fillRegion(g, gx, plate + 22, d + 1, gx, plate + 25, d + 2, m.larch);
      fillRegion(g, gx, plate + 22, c - 2, gx, plate + 25, c - 1, m.larch);
    }
  }

  stampAntlerPedimentZ(g, mid, plate + 24, d, 1, m);
  stampAntlerPedimentZ(g, mid, plate + 24, c, -1, m);

  for (let dx = -(halfSpanX + roofOverX); dx <= halfSpanX + roofOverX; dx += 1) {
    const gx = mid + dx;
    const hRoof = Math.round((halfSpanX - Math.abs(dx)) * pitch);
    const ry = plate + hRoof;
    if (ry < plate - 8) continue;
    fillRegion(g, gx, ry, c - roofOverZ, gx, ry + 2, d + roofOverZ, Math.abs(dx) % 8 < 2 ? m.roofAlt : m.roof);
    if (Math.abs(dx) <= 6 || Math.abs(dx) >= halfSpanX - 4) {
      fillRegion(g, gx, ry + 3, c - roofOverZ, gx, ry + 3, d + roofOverZ, m.snow);
    }
    fillRegion(g, gx, ry - 2, d + roofOverZ - 2, gx, ry + 1, d + roofOverZ + 1, m.larch);
    fillRegion(g, gx, ry - 2, c - roofOverZ - 1, gx, ry + 1, c - roofOverZ + 2, m.larch);
  }

  const peakY = plate + Math.round(halfSpanX * pitch);
  fillRegion(g, mid - 3, peakY + 1, c - roofOverZ - 2, mid + 3, peakY + 5, d + roofOverZ + 2, m.larch);
  fillRegion(g, mid - 2, peakY + 6, c - roofOverZ, mid + 2, peakY + 6, d + roofOverZ, m.snow);
  for (const fz of [c - roofOverZ + 1, mid - 16, d + roofOverZ - 1]) {
    fillRegion(g, mid - 1, peakY + 6, fz - 1, mid + 1, peakY + 14, fz + 1, m.iron, MAT_METAL);
    fillRegion(g, mid - 3, peakY + 11, fz, mid + 3, peakY + 12, fz, m.brass, MAT_METAL);
  }

  stampSlopeDormer(g, a + 12, 48, plate + 12, -1, m, panes, isFar);
  stampSlopeDormer(g, a + 12, 114, plate + 12, -1, m, panes, isFar);
  stampSlopeDormer(g, b - 12, 48, plate + 12, 1, m, panes, isFar);
  stampSlopeDormer(g, b - 12, 114, plate + 12, 1, m, panes, isFar);

  fillRegion(g, 14, plate + 7, chZ0 + 6, a + 2, 170, chZ1 - 6, m.quoin);
  clearRegion(g, 17, GRADE + 22, chZMid - 4, 21, 176, chZMid + 4);

  /* ==========================================================================
   * 8. HUNTER WAR BANNERS (clothParts) ON FORGED IRON OUTRIGGER POLES
   * ======================================================================== */
  const addBanner = (gx, gy, gz, yaw, tint) => {
    clothRaw.push({
      gx,
      gy,
      gz,
      rot: [0, yaw, 0],
      size: [0.68, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.075,
    });
  };
  for (const bx of [mid - 32, mid + 32]) {
    fillRegion(g, bx - 5, 96, d + 1, bx + 5, 97, d + 6, m.iron, MAT_METAL);
    addBanner(bx, 82, d + 6, 0, 0x8f241c);
  }
  fillRegion(g, b + 1, 96, 82 - 5, b + 6, 97, 82 + 5, m.iron, MAT_METAL);
  addBanner(b + 6, 82, 82, Math.PI * 0.5, 0x2b485a);
  fillRegion(g, mid - 5, 96, c - 6, mid + 5, 97, c - 1, m.iron, MAT_METAL);
  addBanner(mid, 82, c - 6, Math.PI, 0x8f241c);

  /* ==========================================================================
   * 9. TWO-STORY WALKABLE INTERIOR: DOUBLE-HEIGHT HALL, CANTILEVERED GALLERY & 26-TREAD STAIRS
   * ======================================================================== */
  // 2F Cantilevered U-shaped timber mezzanine gallery & North/East skinning/bounty loft (top y = floor2 = 65)
  fillRegion(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, 62, m.floor2); // North loft deck
  fillRegion(g, 126, floor2 - 1, 62, b - 5, floor2, d - 5, m.floor2); // East cantilevered gallery
  fillRegion(g, a + 5, floor2 - 1, 62, 58, floor2, d - 5, m.floor2); // West hearthside gallery

  if (!isFar) {
    for (const tz of [46, 82, 114]) {
      fillRegion(g, a + 5, plate - 3, tz - 2, b - 5, plate, tz + 2, m.larch);
    }
    fillRegion(g, 58, floor2 + 1, 62, 126, floor2 + 12, 63, m.larchMid);
    clearRegion(g, 62, floor2 + 2, 62, 122, floor2 + 9, 63);
    for (let rx = 64; rx <= 122; rx += 8) {
      fillRegion(g, rx, floor2 + 1, 62, rx + 1, floor2 + 11, 63, m.larch);
    }
    fillRegion(g, 126, floor2 + 1, 62, 127, floor2 + 12, d - 12, m.larchMid);
    clearRegion(g, 126, floor2 + 2, 66, 127, floor2 + 9, d - 16);
    for (let rz = 68; rz <= d - 18; rz += 8) {
      fillRegion(g, 126, floor2 + 1, rz, 127, floor2 + 11, rz + 1, m.larch);
    }
    // 1F Grand Hunt Feast Table in center hall & North Bounty Board
    fillRegion(g, 76, GRADE, 74, 114, GRADE + 11, 90, m.larch);
    clearRegion(g, 80, GRADE, 77, 110, GRADE + 8, 87);
    fillRegion(g, 74, GRADE + 11, 72, 116, GRADE + 13, 92, m.plank);
    fillRegion(g, mid - 18, GRADE + 10, c + 5, mid + 18, GRADE + 34, c + 7, m.larch);
    fillRegion(g, mid - 15, GRADE + 13, c + 7, mid + 15, GRADE + 31, c + 8, m.ivory);
    // 2F North Loft Skinning Bench & Trophy Rack
    fillRegion(g, 72, floor2 + 1, c + 10, 120, floor2 + 12, c + 20, m.plank);
  }

  // Continuous Even-Aligned 26-Tread Timber Staircase on East side (`x = 148..165`, ascending North z=123 -> z=46)
  const stairX = 148;
  const stairX1 = stairX + STAIR_WIDTH - 1; // 165
  const stairStartZ = 123;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN + 1; // 46
  const stairs = {
    x: stairX,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    rise: STAIR_RISE,
    run: STAIR_RUN,
  };
  // Carve full stairwell opening in 2F East gallery slab BEFORE building treads
  clearRegion(g, stairX, floor2 - 2, stairEndZ, stairX1, plate - 3, stairStartZ + 3);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = FLOOR1_TOP + (i + 1) * STAIR_RISE; // 15, 17, ..., 65 (flush with floor2 = 65!)
    const tz1 = stairStartZ - i * STAIR_RUN;
    const tz0 = tz1 - STAIR_RUN + 1;
    fillRegion(g, stairX, GRADE, tz0, stairX1, ty - 1, tz1, m.larchMid);
    fillRegion(g, stairX, ty, tz0, stairX1, ty, tz1, m.plank);
    if (!isFar) {
      fillRegion(g, stairX + 1, ty, tz1, stairX1 - 1, ty, tz1, m.brass, MAT_METAL);
    }
    // Full vertical headroom above every tread in BOTH LOD0 and LOD1
    clearRegion(g, stairX, ty + 1, tz0, stairX1, plate - 3, tz1);
  }
  // Clear 1F south approach (`z = 124..135`) and 2F north landing (`z = 29..45`) thoroughly
  clearRegion(g, stairX, GRADE, stairStartZ + 1, stairX1, floor2 - 2, d - 5);
  clearRegion(g, stairX, floor2 + 1, c + 5, stairX1, plate - 3, stairEndZ - 1);

  // 2F Stairwell Guardrail strictly OUTSIDE tread width (`x = stairX - 2..stairX - 1`)
  const railStep = isFar ? 14 : 8;
  fillRegion(g, stairX - 2, floor2 + 1, stairEndZ, stairX - 1, floor2 + 2, stairStartZ + 3, m.larch);
  fillRegion(g, stairX - 2, floor2 + 11, stairEndZ, stairX - 1, floor2 + 12, stairStartZ + 3, m.larch);
  for (let bz = stairEndZ; bz <= stairStartZ + 3; bz += railStep) {
    fillRegion(g, stairX - 2, floor2 + 1, bz, stairX - 1, floor2 + 12, bz + 1, m.larchMid);
  }

  /* ==========================================================================
   * 10. MANDATORY WATERTIGHT EAVES & DOORWAY CLEARANCE
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.larch(x, y, zEdge));
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.larch(xEdge, y, z));
      }
    }
  }

  fillRegion(g, mid - DOOR_HALF, 0, d - 6, mid + DOOR_HALF, GRADE - 1, d + 4, m.cobble);
  clearRegion(g, mid - DOOR_HALF, GRADE, d - 6, mid + DOOR_HALF, doorTopY, d + 14);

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
    hz: +(((TREADS * STAIR_RUN * 0.5) * VS).toFixed(4)),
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
        id: 'apex_hunters_great_gathering_hall_1f',
        kind: 'frostgate_hunters_ground_hall',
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
        id: 'cantilevered_timber_gallery_and_bounty_loft_2f',
        kind: 'frostgate_hunters_upper_loft',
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
        tint: p.tint ?? 0xd6eaf2,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.075,
        phase: cp.phase ?? +(idx * 0.79).toFixed(2),
      }),
    ),
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: 96, z: 82, tag: 'hunters_feast_hall_table', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 34, z: 82, tag: 'west_stone_hearth_lounge', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 180, z: 82, tag: 'east_hide_curing_tannery', reservedOnly: true }),
      Object.freeze({ floor: 1, x: 96, z: 40, tag: 'upper_skinning_and_bounty_loft', reservedOnly: true }),
    ]),
  });

  const h = finish(resolvedId, g, { ...ctx, lodLevel, lodStep: isFar ? 2 : 1 }, {
    interiorMeta: builtInteriorMeta,
    facadePlan,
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
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,11.375,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.649,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.272,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.649,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.272,"z":0,"hx":2.4405,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.4605,"z":-1.6315,"hx":2.252,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.4605,"z":1.9135,"hx":2.252,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.272,"z":0,"hx":2.4405,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.4605,"z":0,"hx":2.252,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8077,0,-1.6315],[1.1093,0,-1.6315]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.4605,0,-0.4954],[2.4605,0,0.9466]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8077,4.2,0],[1.1093,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.272,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.4605,0,-1.6315]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.4605,0,1.9135]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.272,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.4605,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.649,"z":0,"hx":2.0635,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.0835,"z":-1.9135,"hx":2.629,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.0835,"z":1.6315,"hx":2.629,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.649,"z":0,"hx":2.0635,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.0835,"z":0,"hx":2.629,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4109,0,-1.9135],[0.5061,0,-1.9135]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.0835,0,-0.9466],[2.0835,0,0.4954]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4109,4.2,0],[0.5061,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.649,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.0835,0,-1.9135]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.0835,0,1.6315]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.649,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.0835,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2075,"y":0,"z":0.0609},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2075,"y":0,"z":-0.6891},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2075,"y":0,"z":0.0609},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2075,"y":0,"z":1.1634},"yaw":3.1416},"contactLocal":{"position":{"x":1.2075,"y":0,"z":0.4134},"yaw":3.1416},"exitLocal":{"position":{"x":1.2075,"y":0,"z":1.1634},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2075,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.2075,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.2075,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2075,0,-0.6891],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2075,0,0.4134]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2075,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
