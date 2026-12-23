/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la11_living_bough_gatehouse.js
 * Session 4 LA11 Batch A Seat 3 Dedicated Mastercraft Architecture Module:
 * `c9_cap_wb_living_bough_gatehouse` (Living-Bough Pilgrim Arch Gatehouse / 翠枝迎客门)
 *
 * Whitebirch City welcome gatehouse featuring a grounded mossy-limestone plinth, twin pale
 * limestone and whitebirch pointed-arch watchtowers crowned with steep emerald-shingle spires,
 * a towering central through-passage living-bough archway wreathed in sculpted vines and a
 * blossom garland pediment, openwork birch fretwork glazed windows, emerald-and-gold welcome
 * banners, carved vine eave corbels, and a walkable two-story interior (through-passage arch
 * with flanking West and East guard halls on 1F, over-gate viewing bridge gallery and upper
 * watchtower chambers connected by a real 18-tread birch staircase on 2F).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_living_bough_gatehouse';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 180;
const PLAN_C = 24;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 102
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 76
const TOWER_W_END = 72;
const TOWER_E_START = 132;
const TREADS = 18;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 67
const PLATE = 112;
const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.375m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.8125m
const ARCH_HALF = 20; // 40 voxels = 2.5m clear through-passage width
const ARCH_H = 48; // 48 voxels = 3.0m clear through-passage height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '翠枝迎客门',
  nameEn: 'Living-Bough Pilgrim Arch Gatehouse',
  capitalKey: 'whitebirch',
  throughPassage: true,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([176, 184, 128]),
  minY: ORIGIN_Y,
  doorW: (ARCH_HALF * 2) * VS,
  doorH: ARCH_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'living_bough_through_passage_archway_1f',
    'west_watchtower_wayfinder_guard_hall_1f',
    'east_watchtower_pilgrim_tea_guard_hall_1f',
    'overgate_welcome_bridge_gallery_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (ARCH_HALF * 2) * VS,
    height: ARCH_H * VS,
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

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 18) + Math.floor(x / 20) + Math.floor(z / 20)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.85));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x556056), // mossy_limestone_plinth
    socle: paint('ashlar', 0x6c776b), // mossy_socle
    paleStone: paint('ashlar', 0xe3ded0), // pale_limestone
    trim: paint('ashlar', 0xf1ede2), // carved_limestone_trim
    birchBark: paint('plaster', 0xd9d2c3), // whitebirch_bark
    birchWood: paint('timber', 0x8a6b46), // structural_birch_timber
    timberDark: paint('timber', 0x583f27), // dark_oak_beam
    floor1: paint('ashlar', 0xc7c2b4), // limestone_flagstone
    floor2: paint('timber', 0x9a7952), // birch_plank_floor
    roof: paint('tile', 0x2a694f), // emerald_shingle_roof
    roofAlt: paint('tile', 0x1f523d), // deep_emerald_shingle
    vine: paint('thatch', 0x3a8248), // living_bough_foliage
    vineBright: paint('thatch', 0x56a35e), // bright_vine_foliage
    blossom: paint('plaster', 0xf4dda0), // garland_blossom
    bronze: paint('metal', 0xc99f44), // cast_bronze
    lamp: paint('glaze', 0xffd972), // warm_lantern_glow
    cobble: paint('ashlar', 0xb8b4a8), // gateway_cobblestone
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

function stampBoughCurveZ(g, x0, y0, x1, y1, z0, z1, thick, colFn) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    fillRegion(g, cx - thick, cy - thick, z0, cx + thick, cy + thick, z1, colFn);
  }
}

function stampBoughCurveX(g, z0, y0, z1, y1, x0, x1, thick, colFn) {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cz = Math.round(z0 + (z1 - z0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    fillRegion(g, x0, cy - thick, cz - thick, x1, cy + thick, cz + thick, colFn);
  }
}

// Recessed openwork birch-fretwork glazed window along Z-normal walls
function carveSylvanWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, m, panes, isFar, tint = 0xdcf0e6 }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zGlass = dirZ > 0 ? zWall - 2 : zWall + 2;
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);

  // Carved alabaster & birch jamb piers (+2 proud)
  for (const s of [-1, 1]) {
    fillRegion(
      g,
      wx + s * halfW,
      wy - 1,
      Math.min(zIn, z2),
      wx + s * (halfW + 2),
      wy + height + 1,
      Math.max(zOut, z2),
      m.birchWood
    );
    // Pointed sylvan arch corner brackets inside top of window
    fillRegion(
      g,
      wx + s * (halfW - 2),
      wy + height - 3,
      Math.min(zIn, z2),
      wx + s * (halfW - 1),
      wy + height - 1,
      Math.max(zOut, z2),
      m.trim
    );
  }
  // Projecting stone sill (+3 proud) & vine-draped emerald shingle hood (+4 proud)
  fillRegion(g, wx - halfW - 3, wy - 3, Math.min(z1, z3), wx + halfW + 3, wy - 1, Math.max(z1, z3), m.trim);
  fillRegion(g, wx - halfW - 3, wy + height, Math.min(z1, z3), wx + halfW + 3, wy + height + 2, Math.max(z1, z3), m.birchWood);
  fillRegion(g, wx - halfW - 4, wy + height + 2, Math.min(z1, z4), wx + halfW + 4, wy + height + 3, Math.max(z1, z4), m.roof);
  // Small vine accent cluster on hood corner
  fillRegion(g, wx - halfW - 3, wy + height + 1, z3, wx - halfW - 1, wy + height + 3, z4, m.vineBright);

  // Openwork birch fretwork lattice mullions
  if (!isFar) {
    fillRegion(g, wx, wy, zGlass, wx, wy + height - 1, zGlass, m.birchWood);
    fillRegion(g, wx - halfW + 1, wy + Math.floor(height * 0.55), zGlass, wx + halfW - 1, wy + Math.floor(height * 0.55), zGlass, m.birchWood);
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

// Recessed openwork birch-fretwork glazed window along X-normal walls
function carveSylvanWindowX(g, { xWall, wy, wz, dirX, halfW, height, m, panes, isFar, tint = 0xdcf0e6 }) {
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
      m.birchWood
    );
    fillRegion(
      g,
      Math.min(xIn, x2),
      wy + height - 3,
      wz + s * (halfW - 2),
      Math.max(xOut, x2),
      wy + height - 1,
      wz + s * (halfW - 1),
      m.trim
    );
  }
  fillRegion(g, Math.min(x1, x3), wy - 3, wz - halfW - 3, Math.max(x1, x3), wy - 1, wz + halfW + 3, m.trim);
  fillRegion(g, Math.min(x1, x3), wy + height, wz - halfW - 3, Math.max(x1, x3), wy + height + 2, wz + halfW + 3, m.birchWood);
  fillRegion(g, Math.min(x1, x4), wy + height + 2, wz - halfW - 4, Math.max(x1, x4), wy + height + 3, wz + halfW + 4, m.roof);
  fillRegion(g, x3, wy + height + 1, wz - halfW - 3, x4, wy + height + 3, wz - halfW - 1, m.vineBright);

  if (!isFar) {
    fillRegion(g, xGlass, wy, wz, xGlass, wy + height - 1, wz, m.birchWood);
    fillRegion(g, xGlass, wy + Math.floor(height * 0.55), wz - halfW + 1, xGlass, wy + Math.floor(height * 0.55), wz + halfW - 1, m.birchWood);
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

// Sculpted Living-Bough Vine-Garland & Blossom Crest Pediment on Front & Rear bridge gables
function stampVineGarlandPedimentZ(g, cx, yBase, zFace, dirZ, m) {
  const z1 = zFace + dirZ;
  const z2 = zFace + dirZ * 2;
  const z3 = zFace + dirZ * 3;
  // Gabled emerald-and-birch pediment backing
  for (let dx = -24; dx <= 24; dx += 1) {
    const h = Math.max(0, Math.round((24 - Math.abs(dx)) * 0.72));
    fillRegion(g, cx + dx, yBase, Math.min(zFace, z1), cx + dx, yBase + h, Math.max(zFace, z1), m.paleStone);
    if (h >= 1) {
      fillRegion(g, cx + dx, yBase + h, Math.min(z1, z3), cx + dx, yBase + h + 2, Math.max(z1, z3), m.roof);
    }
  }
  // Intertwined living whitebirch bough arch & emerald blossom garland relief (+2..+3 proud)
  for (const s of [-1, 1]) {
    stampBoughCurveZ(g, cx + s * 18, yBase + 1, cx + s * 2, yBase + 14, Math.min(z2, z3), Math.max(z2, z3), 1, m.birchWood);
    fillRegion(g, cx + s * 12, yBase + 5, z2, cx + s * 15, yBase + 8, z3, m.vineBright);
    fillRegion(g, cx + s * 7, yBase + 9, z2, cx + s * 10, yBase + 12, z3, m.vine);
    fillRegion(g, cx + s * 9, yBase + 7, z3, cx + s * 11, yBase + 9, z3 + dirZ, m.blossom);
  }
  // Central gilded sylvan sun-blossom emblem
  fillRegion(g, cx - 4, yBase + 4, z2, cx + 4, yBase + 11, z3, m.vine);
  fillRegion(g, cx - 2, yBase + 6, z3, cx + 2, yBase + 9, z3 + dirZ, m.bronze, MAT_METAL);
}

// Steep emerald-shingle pyramid watchtower spire with gilded finial
function stampWatchtowerSpire(g, x0, x1, z0, z1, yBase, m) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const halfX = Math.floor((x1 - x0) * 0.5) + 5;
  const halfZ = Math.floor((z1 - z0) * 0.5) + 5;
  const maxR = Math.max(halfX, halfZ);
  const spireH = 54;

  for (let dy = 0; dy <= spireH; dy += 1) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round(halfX * (1 - t * 0.94)));
    const rz = Math.max(1, Math.round(halfZ * (1 - t * 0.94)));
    const ry = yBase + dy;
    const col = dy % 9 < 2 ? m.roofAlt : m.roof;
    // Hollow interior roof shell (3 voxels thick) to keep vertex budget lean!
    fillRegion(g, cx - rx, ry, cz - rz, cx + rx, ry, cz - rz + 2, col);
    fillRegion(g, cx - rx, ry, cz + rz - 2, cx + rx, ry, cz + rz, col);
    fillRegion(g, cx - rx, ry, cz - rz, cx - rx + 2, ry, cz + rz, col);
    fillRegion(g, cx + rx - 2, ry, cz - rz, cx + rx, ry, cz + rz, col);
    // Birch corner hip ribs on spire edges
    if (dy % 2 === 0 && rx > 2 && rz > 2) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          fillRegion(g, cx + sx * rx, ry, cz + sz * rz, cx + sx * rx, ry, cz + sz * rz, m.birchWood);
        }
      }
    }
  }
  // Gilded sylvan bronze spire finial
  const tipY = yBase + spireH + 1;
  fillRegion(g, cx - 2, tipY, cz - 2, cx + 2, tipY + 2, cz + 2, m.bronze, MAT_METAL);
  fillRegion(g, cx - 1, tipY + 3, cz - 1, cx + 1, tipY + 12, cz + 1, m.bronze, MAT_METAL);
  fillRegion(g, cx - 3, tipY + 7, cz, cx + 3, tipY + 8, cz, m.bronze, MAT_METAL);
  fillRegion(g, cx, tipY + 7, cz - 3, cx, tipY + 8, cz + 3, m.bronze, MAT_METAL);
  void maxR;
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
  const g = grid(204, 188, 152, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 24
  const b = PLAN_B; // 180
  const c = PLAN_C; // 24
  const d = PLAN_D; // 128
  const mid = PLAN_MID; // 102
  const zMid = Z_MID; // 76
  const plate = PLATE; // 112
  const floor2 = FLOOR2_Y; // 67
  const archTopY = GRADE + ARCH_H; // 62

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED MOSSY-LIMESTONE PLINTH & THROUGH-PASSAGE FLAGSTONE ROADBED
   * ======================================================================== */
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  // Pale flagstone ceremonial roadway running straight through the archway (-z to +z)
  fillRegion(g, mid - ARCH_HALF - 4, GRADE - 2, c - 6, mid + ARCH_HALF + 4, GRADE - 1, d + 6, m.cobble);
  // Interior 1F flagstone floors inside West & East watchtower guard halls
  fillRegion(g, a + 5, GRADE - 2, c + 5, TOWER_W_END - 4, GRADE - 1, d - 5, m.floor1);
  fillRegion(g, TOWER_E_START + 4, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // Perimeter structural masonry walls (5 voxels thick)
  const buildTowerWall = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 13, z1, m.socle);
    fillRegion(g, x0, GRADE + 14, z0, x1, plate, z1, m.paleStone);
  };
  // Full perimeter shell (central archway will be carved cleanly through!)
  buildTowerWall(a, c, b, c + 4);
  buildTowerWall(a, d - 4, b, d);
  buildTowerWall(a, c, a + 4, d);
  buildTowerWall(b - 4, c, b, d);

  // Internal dividing walls separating the central through-passage from West & East 1F guard halls
  fillRegion(g, TOWER_W_END - 3, GRADE, c + 4, TOWER_W_END, floor2 - 1, d - 4, m.paleStone);
  fillRegion(g, TOWER_E_START, GRADE, c + 4, TOWER_E_START + 3, floor2 - 1, d - 4, m.paleStone);
  // Arched guard-hall side doorways opening directly into the central passage!
  clearRegion(g, TOWER_W_END - 4, GRADE, zMid - 10, TOWER_W_END + 1, GRADE + 34, zMid + 10);
  clearRegion(g, TOWER_E_START - 1, GRADE, zMid - 10, TOWER_E_START + 4, GRADE + 34, zMid + 10);

  const wallF = wallFrame(g, 'front', d);
  const wallR = wallFrame(g, 'rear', c);
  const wallL = wallFrame(g, 'left', a);
  const wallE = wallFrame(g, 'right', b);

  // Continuous projecting mossy-limestone water-table drip-ledge (y = 26..28, +3 proud)
  for (const frame of [wallF, wallR]) {
    frame(a, 26, 1, mid - ARCH_HALF - 7, 28, 3, m.trim);
    frame(mid + ARCH_HALF + 7, 26, 1, b, 28, 3, m.trim);
  }
  wallL(c, 26, 1, d, 28, 3, m.trim);
  wallE(c, 26, 1, d, 28, 3, m.trim);

  /* ==========================================================================
   * 2. TWIN WATCHTOWER STEPPED PILASTERS, BIRCH HALF-TIMBERING & VINE CORBELS
   * ======================================================================== */
  const zPiers = [a + 3, 48, TOWER_W_END + 2, TOWER_E_START - 2, 156, b - 3];
  const sidePiers = [c + 3, 48, zMid, 104, d - 3];

  for (const frame of [wallF, wallR]) {
    for (const u of zPiers) {
      steppedPier(frame, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.trim, trim: m.birchBark });
      steppedPier(frame, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.birchWood, trim: m.trim });
    }
    // 2F projecting birch-and-limestone gallery belt-course (y = 65..69) & vine-carved eave corbels (y = 104..112)
    frame(a - 2, floor2 - 2, 1, b + 2, floor2 + 2, 3, m.birchWood);
    frame(a - 2, floor2 + 1, 3, b + 2, floor2 + 2, 4, m.trim);
    frame(a - 2, plate - 6, 1, b + 2, plate, 3, m.birchWood);
    frame(a - 3, plate - 2, 2, b + 3, plate, 4, m.trim);
    for (let u = a + 8; u <= b - 8; u += 10) {
      frame(u - 1, plate - 9, 1, u + 1, plate - 6, 3, m.birchWood);
      if (u % 20 === 12) {
        frame(u - 2, plate - 8, 3, u + 2, plate - 6, 4, m.vineBright);
      }
    }
  }

  for (const frame of [wallL, wallE]) {
    for (const u of sidePiers) {
      steppedPier(frame, { center: u, base: GRADE, spring: floor2 - 1, half: 3, stone: m.trim, trim: m.birchBark });
      steppedPier(frame, { center: u, base: floor2, spring: plate - 3, half: 2, stone: m.birchWood, trim: m.trim });
    }
    frame(c - 2, floor2 - 2, 1, d + 2, floor2 + 2, 3, m.birchWood);
    frame(c - 2, floor2 + 1, 3, d + 2, floor2 + 2, 4, m.trim);
    frame(c - 2, plate - 6, 1, d + 2, plate, 3, m.birchWood);
    frame(c - 3, plate - 2, 2, d + 3, plate, 4, m.trim);
    for (let u = c + 8; u <= d - 8; u += 10) {
      frame(u - 1, plate - 9, 1, u + 1, plate - 6, 3, m.birchWood);
      if (u % 20 === 12) {
        frame(u - 2, plate - 8, 3, u + 2, plate - 6, 4, m.vineBright);
      }
    }
  }

  // Sculpted diagonal birch brace-arches & climbing ivy vines across side and tower bays
  for (const [xWall, dirX] of [[a, -1], [b, 1]]) {
    const x1 = xWall + dirX;
    const x2 = xWall + dirX * 2;
    for (const [z0, z1] of [[28, 46], [50, 74], [78, 102], [106, 124]]) {
      fillRegion(g, Math.min(x1, x2), 54, z0, Math.max(x1, x2), 56, z1, m.birchWood);
      fillRegion(g, Math.min(x1, x2), 97, z0, Math.max(x1, x2), 99, z1, m.birchWood);
    }
    // Climbing ivy vines up side watchtower pilasters
    stampBoughCurveX(g, 48, 28, 52, 64, Math.min(x1, x2), Math.max(x1, x2), 1, m.vine);
    stampBoughCurveX(g, 104, 28, 100, 64, Math.min(x1, x2), Math.max(x1, x2), 1, m.vineBright);
    fillRegion(g, x2, 42, 49, x2 + dirX, 45, 51, m.blossom);
    fillRegion(g, x2, 48, 101, x2 + dirX, 51, 103, m.blossom);
  }

  /* ==========================================================================
   * 3. CENTRAL THROUGH-PASSAGE LIVING-BOUGH ARCHWAY & INTERTWINED BOUGH RIBS
   * ======================================================================== */
  for (const [frame, zWall, dirZ] of [[wallF, d, 1], [wallR, c, -1]]) {
    // True stone-and-birch pointed/semicircular welcome arch ring
    archRing(frame, {
      center: mid,
      spring: archTopY - 18,
      radius: ARCH_HALF - 1,
      thickness: 5,
      depth: 5,
      stone: m.trim,
      joint: m.birchWood,
      key: m.bronze,
    });
    // Intertwined living whitebirch boughs framing the archway shoulders
    const z1 = zWall + dirZ;
    const z3 = zWall + dirZ * 3;
    for (const s of [-1, 1]) {
      stampBoughCurveZ(g, mid + s * (ARCH_HALF + 5), GRADE + 4, mid + s * (ARCH_HALF + 2), archTopY - 6, Math.min(z1, z3), Math.max(z1, z3), 1, m.birchWood);
      stampBoughCurveZ(g, mid + s * (ARCH_HALF + 2), archTopY - 6, mid + s * 6, archTopY + 5, Math.min(z1, z3), Math.max(z1, z3), 1, m.vine);
      // Hanging welcome bronze-and-amber portal lanterns
      const lx = mid + s * (ARCH_HALF + 4);
      fillRegion(g, lx - 1, archTopY - 18, Math.min(z1, zWall + dirZ * 5), lx + 1, archTopY - 17, Math.max(z1, zWall + dirZ * 5), m.bronze, MAT_METAL);
      fillRegion(g, lx - 1, archTopY - 23, zWall + dirZ * 4, lx + 1, archTopY - 19, zWall + dirZ * 5, m.lamp, MAT_LAMP);
    }
  }
  // Completely unobstructed central through-passage archway from Front (+z) to Rear (-z)!
  clearRegion(g, mid - ARCH_HALF, GRADE, c - 6, mid + ARCH_HALF, archTopY - 2, d + 6);
  // Warm hanging vault lanterns along the ceiling of the central archway passage
  if (!isFar) {
    for (const lz of [48, zMid, 104]) {
      fillRegion(g, mid - 1, floor2 - 5, lz - 1, mid + 1, floor2 - 2, lz + 1, m.lamp, MAT_LAMP);
    }
  }

  /* ==========================================================================
   * 4. FOUR-FACADE OPENWORK FRETWORK GLAZED WINDOWS (1F & 2F + BRIDGE LOGGIA)
   * ======================================================================== */
  // Front (+z) & Rear (-z) twin watchtower windows (1F & 2F)
  for (const [zWall, dirZ] of [[d, 1], [c, -1]]) {
    for (const wx of [37, 59, 145, 167]) {
      carveSylvanWindowZ(g, { wx, wy: 34, zWall, dirZ, halfW: 5, height: 18, m, panes, isFar });
      carveSylvanWindowZ(g, { wx, wy: 76, zWall, dirZ, halfW: 5, height: 19, m, panes, isFar, tint: 0xf2e4c2 });
    }
    // 2F Over-Gate Welcome Bridge Loggia triple viewing windows (above the archway!)
    for (const wx of [84, mid, 120]) {
      carveSylvanWindowZ(g, { wx, wy: 76, zWall, dirZ, halfW: 6, height: 21, m, panes, isFar, tint: 0xf4e6c4 });
    }
  }

  // Left (-x) & Right (+x) watchtower side windows (3 bays across each flank, 1F & 2F)
  for (const [xWall, dirX] of [[a, -1], [b, 1]]) {
    for (const wz of [37, 62, 90, 115]) {
      carveSylvanWindowX(g, { xWall, wy: 34, wz, dirX, halfW: 5, height: 18, m, panes, isFar });
      carveSylvanWindowX(g, { xWall, wy: 76, wz, dirX, halfW: 5, height: 19, m, panes, isFar, tint: 0xf2e4c2 });
    }
  }

  /* ==========================================================================
   * 5. TWIN EMERALD-SHINGLE WATCHTOWER SPIRES, BRIDGE ROOF & FLORAL PEDIMENT
   * ======================================================================== */
  // West & East soaring emerald-shingle pyramid watchtower spires
  stampWatchtowerSpire(g, a, TOWER_W_END, c, d, plate + 1, m);
  stampWatchtowerSpire(g, TOWER_E_START, b, c, d, plate + 1, m);

  // Central Over-Gate Welcome Bridge Pitched Emerald-Shingle Roof (x = 70..134)
  const bridgeHalfZ = Math.floor((d - c) / 2); // 52
  const bridgePitch = 0.56;
  for (let dz = -(bridgeHalfZ + 5); dz <= bridgeHalfZ + 5; dz += 1) {
    const gz = zMid + dz;
    const h = Math.round((bridgeHalfZ - Math.abs(dz)) * bridgePitch);
    const ry = plate + h;
    if (ry < plate - 4) continue;
    fillRegion(g, TOWER_W_END - 2, ry, gz, TOWER_E_START + 2, ry + 2, gz, Math.abs(dz) % 6 < 2 ? m.roofAlt : m.roof);
  }
  // Gilded ridge crest beam & living-bough canopy arch rib over bridge roof
  const bridgePeakY = plate + Math.round(bridgeHalfZ * bridgePitch);
  fillRegion(g, TOWER_W_END - 2, bridgePeakY + 1, zMid - 2, TOWER_E_START + 2, bridgePeakY + 4, zMid + 2, m.birchWood);
  fillRegion(g, mid - 2, bridgePeakY + 5, zMid - 2, mid + 2, bridgePeakY + 12, zMid + 2, m.bronze, MAT_METAL);

  // Sculpted Vine-Garland & Blossom Crest Pediments crowning Front & Rear bridge gallery
  stampVineGarlandPedimentZ(g, mid, plate + 2, d, 1, m);
  stampVineGarlandPedimentZ(g, mid, plate + 2, c, -1, m);

  /* ==========================================================================
   * 6. EMERALD-AND-GOLD WHITEBIRCH WELCOME BANNERS (clothParts)
   * ======================================================================== */
  const addBanner = (gx, gy, gz, rotY, tint) => {
    clothRaw.push({
      gx,
      gy,
      gz,
      rot: [0, rotY, 0],
      size: [0.66, 1.88],
      tint,
      pin: 'top',
      amplitude: 0.072,
    });
  };
  for (const bx of [48, 156]) {
    fillRegion(g, bx - 5, 100, d + 1, bx + 5, 101, d + 6, m.bronze, MAT_METAL);
    addBanner(bx, 85, d + 6, 0, 0x1f6b4a);
    fillRegion(g, bx - 5, 100, c - 6, bx + 5, 101, c - 1, m.bronze, MAT_METAL);
    addBanner(bx, 85, c - 6, Math.PI, 0xd4a63a);
  }

  /* ==========================================================================
   * 7. WALKABLE TWO-STORY INTERIOR: GUARD HALLS, OVER-GATE BRIDGE & STAIRCASE
   * ======================================================================== */
  // Continuous 2F birch-timber deck spanning West Watchtower + Central Over-Gate Bridge + East Watchtower!
  fillRegion(g, a + 5, floor2 - 1, c + 5, b - 5, floor2, d - 5, m.floor2);

  // Real Walkable 18-Tread Birch Staircase inside East Watchtower (rising z = 114 -> z = 42)
  const stairX = 152;
  const stairStartZ = 114;
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 42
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
    fillRegion(g, stairX, GRADE, tz - STAIR_RUN + 1, stairX + STAIR_WIDTH - 1, ty, tz, m.birchWood);
    if (!isFar) {
      fillRegion(g, stairX, ty + 1, tz - STAIR_RUN + 1, stairX + 1, ty + 10, tz, m.timberDark);
    }
  }

  // Interior guard-hall benches & 2F welcome gallery reading table (clear of all circulation paths!)
  if (!isFar) {
    fillRegion(g, a + 10, GRADE, c + 12, a + 24, GRADE + 10, c + 24, m.birchWood);
    fillRegion(g, mid - 12, floor2 + 1, zMid - 6, mid + 12, floor2 + 11, zMid + 6, m.birchWood);
  }

  /* ==========================================================================
   * 8. MANDATORY WATERTIGHT EAVES, ARCHWAY CLEARANCE & STAIR HEADROOM
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.paleStone(x, y, zEdge));
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.paleStone(xEdge, y, z));
      }
    }
  }

  // Re-enforce central through-passage roadway & full archway clearance
  fillRegion(g, mid - ARCH_HALF, 0, c - 6, mid + ARCH_HALF, GRADE - 1, d + 6, m.cobble);
  clearRegion(g, mid - ARCH_HALF, GRADE, c - 6, mid + ARCH_HALF, archTopY - 2, d + 6);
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

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(ARCH_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const doorRear = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(c + 1),
    hx: +(ARCH_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'living_bough_through_passage_archway_1f',
        kind: 'whitebirch_gatehouse_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront, doorRear]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'overgate_welcome_bridge_gallery_2f',
        kind: 'whitebirch_gatehouse_upper_bridge',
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
        tint: p.tint ?? 0xdcf0e6,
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
        amplitude: cp.amplitude ?? 0.072,
        phase: cp.phase ?? +(idx * 0.77).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: 44, z: 46, tag: 'west_wayfinder_desk', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 146, z: 76, tag: 'east_pilgrim_tea_counter', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: zMid, tag: 'overgate_welcome_gallery_table', reservedOnly: true }),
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.4063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0959,"y":0,"z":0.2016},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0959,"y":0,"z":-0.5484},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0959,"y":0,"z":0.2016},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0959,"y":0,"z":0.0419},"yaw":3.1416},"contactLocal":{"position":{"x":1.0959,"y":0,"z":-0.6581},"yaw":3.1416},"exitLocal":{"position":{"x":1.0959,"y":0,"z":0.0419},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.5063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0959,0,-0.5484],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0959,0,-0.6581],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.2376,12.1125,8.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2211,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9038,"z":0,"hx":2.0625,"hz":2.7788,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1025,"z":0,"hx":1.8638,"hz":2.7788,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8725,0,0],[1.1706,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9038,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1025,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2211,"z":0,"hx":1.7452,"hz":2.7788,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7851,"z":0,"hx":2.1812,"hz":2.7788,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3485,0,0],[0.6945,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2211,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7851,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
