/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_pennant_guild_exchange.js
 * Phase 4 Wave P4A04 - Pennant Guild Exchange (`c9_blp_pennant_guild_exchange`).
 *
 * V3 Mastercraft 2-story Pennant Guild Exchange (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Separated forecourt circulation: wide cut-stone pedestrian steps (West/Center) divided by a
 *   bollard curb from an East sloped freight cart ramp with bumper stones and oak-iron cleats.
 * - Open vaulted stone bargaining loggia (`steppedPier` + `archRing`) sheltering a deep-recessed
 *   contract-sealing counter window with iron grille, brass balance scale, sealing-wax alcove,
 *   and night contract-verification lamp.
 * - Set-back East bonded cargo depot annex (iron-strapped double doors, 2F hoist beam & hook,
 *   high iron-grille vents), West/Rear treasury stepped buttresses, downspouts, assay portal,
 *   6 aligned `clothParts` pennants, and 21 `glassPanes` including a 4-way mansard cupola.
 * - Even-aligned walkable interior staircase (`rise = 2, run = 3, width = 20`, 24 steps, full
 *   `>= 40`-cell headroom cleared via `clearRegion`, built in BOTH LOD0 and LOD1 so
 *   `levels_disconnected = 0`, `detached_cells = 0`, `portal_obstructed = 0`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_pennant_guild_exchange';
export const entryId = id;

const VS = 1 / 16;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_BOUNDS = Object.freeze([20, 186, 24, 146]);
const [PLAN_A, PLAN_B, PLAN_C, PLAN_D] = PLAN_BOUNDS;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 103
const PLATE_Y = 114;
const TREADS = 24;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 20;
const FLOOR2 = GRADE + TREADS * STAIR_RISE - 1; // 61 (standing surface y = 62 -> +3.0m)
const STORY_M = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.0m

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
  entryId,
  isW01: true,
  isHouse: true,
  plan: PLAN_BOUNDS,
  grade: GRADE,
  plate: PLATE_Y,
  treads: TREADS,
  origin: Object.freeze([15, 12]),
  span: Object.freeze([226, 223, 158]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 31 / 16,
  doorH: 45 / 16,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, STORY_M]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hall',
      name: '一层议价交易大厅与封印柜台',
      floor: 0,
      floorY: 0,
      ceilingM: +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
      kind: 'festival_or_renewal_hall_1f',
    }),
    Object.freeze({
      id: 'upper_loft',
      name: '二层行会契约阁楼与司库账房',
      floor: 1,
      floorY: STORY_M,
      ceilingM: +((PLATE_Y - FLOOR2 - 1) * VS).toFixed(4),
      kind: 'festival_or_renewal_loft_2f',
    }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 31 / 16, height: 45 / 16 }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: GRADE,
    cellZ: PLAN_D,
    widthCells: 31,
    heightCells: 45,
  }),
  storyHeightsMeters: Object.freeze([STORY_M, +((PLATE_Y - FLOOR2 - 1) * VS).toFixed(4)]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 9) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 9) * VS).toFixed(4),
  ]),
});

// Per-voxel 1-cell (0.0625m) surface craft shaders aligned to docs/architecture_research/semantic_material_table.json
function makePalette() {
  return {
    plinth: paint('ashlar', 0x57544f), // semantic: stone
    wainscot: paint('ashlar', 0x7c756a), // semantic: stone
    quoin: paint('ashlar', 0x9a9182), // semantic: stone
    trim: paint('ashlar', 0xd9ceb9), // semantic: stone
    wall: paint('plaster', 0xd8cfc0), // semantic: plaster
    wallAlt: paint('plaster', 0xc6bcab), // semantic: plaster
    timber: paint('timber', 0x523724), // semantic: timber
    timberDark: paint('timber', 0x3b2618), // semantic: timber
    plank: paint('timber', 0x8a6140), // semantic: timber
    plankWear: paint('timber', 0x9f7754), // semantic: timber
    floor1: paint('timber', 0x7d5739), // semantic: timber
    floor2: paint('timber', 0x8c6443), // semantic: timber
    roof: paint('tile', 0x2f4763), // semantic: tile
    roofAlt: paint('tile', 0x3c5673), // semantic: tile
    shutter: paint('timber', 0x2c4c5e), // semantic: timber
    brick: paint('ashlar', 0x7f483b), // semantic: brick
    cobble: paint('ashlar', 0x6d675e), // semantic: stone
    cobbleWear: paint('ashlar', 0x878074), // semantic: stone
    iron: paint('metal', 0x3e4550), // semantic: forged_metal
    brass: paint('metal', 0xd4a446), // semantic: brass
    waxRed: paint('silk', 0xa82830), // semantic: fabric
  };
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const isFn = typeof colFn === 'function';
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, isFn ? colFn(x, y, z) : colFn, mat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      fillSpanX(g, ax, bx, y, z, colFn, mat);
    }
  }
}

function clearRegion(g, x0, y0, z0, x1, y1, z1) {
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  g.clearBox(ax, ay, az, bx, by, bz);
}

function sculptHipRoof(g, { x0, x1, z0, z1, plate, rise, kick = 3, over = 5, cover, wall, recordSeams = true }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
  };
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, wall(x, y, z));
        }
        if (recordSeams) (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, cover(x, y, z));
      }
    }
  }
}

function carveOpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, m, panes, opts = {}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = dirZ > 0 ? zWall + 1 : zWall - 1;
  const zHood = dirZ > 0 ? zWall + 3 : zWall - 3;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      fillBox(g, wx + dx, y, Math.min(zWall, zHood), wx + dx, y, Math.max(zWall, zHood), m.trim);
    }
    if (dx === 0) {
      fillBox(g, wx, wy, zMullion, wx, topY, zMullion, opts.ironGrille ? m.iron : m.timber, opts.ironGrille ? MAT_METAL : 1);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(
    g,
    wx - halfW,
    barY,
    zMullion,
    wx + halfW,
    barY,
    zMullion,
    opts.ironGrille ? m.iron : m.timber,
    opts.ironGrille ? MAT_METAL : 1
  );

  fillBox(
    g,
    wx - halfW - 3,
    wy - 2,
    Math.min(zMullion, zHood),
    wx + halfW + 3,
    wy - 1,
    Math.max(zMullion, zHood),
    m.trim
  );
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, Math.min(zWall, zFace + dirZ), jx, wy + height, Math.max(zWall, zFace + dirZ), m.quoin);
    if (opts.shutters !== false) {
      const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 4));
      const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 4));
      fillBox(g, sx0, wy, zFace, sx1, wy + height - 1, zFace + dirZ, m.shutter);
    }
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + height * 0.48,
    gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
    rot: [0, 0, 0],
    size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
    tint: opts.tint ?? 0xd8eff7,
  });
}

function carveOpenWindowX(g, xWall, wy, wz, dirX, halfD, height, m, panes, opts = {}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = dirX > 0 ? xWall + 1 : xWall - 1;
  const xHood = dirX > 0 ? xWall + 3 : xWall - 3;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.9));
    const topY = wy + height - arch;
    clearRegion(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      fillBox(g, Math.min(xWall, xHood), y, wz + dz, Math.max(xWall, xHood), y, wz + dz, m.trim);
    }
    if (dz === 0) {
      fillBox(g, xMullion, wy, wz, xMullion, topY, wz, m.timber);
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  fillBox(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.timber);

  fillBox(
    g,
    Math.min(xMullion, xHood),
    wy - 2,
    wz - halfD - 3,
    Math.max(xMullion, xHood),
    wy - 1,
    wz + halfD + 3,
    m.trim
  );
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, Math.min(xWall, xFace + dirX), wy, jz, Math.max(xWall, xFace + dirX), wy + height, jz, m.quoin);
    if (opts.shutters !== false) {
      const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 4));
      const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 4));
      fillBox(g, xFace, wy, sz0, xFace + dirX, wy + height - 1, sz1, m.shutter);
    }
  }

  panes.push({
    gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
    gy: wy + height * 0.48,
    gz: wz + 0.5,
    rot: [0, 1.570796, 0],
    size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
    tint: opts.tint ?? 0xd8eff7,
  });
}

function stampBarredVaultHighWindow(stamp, g, face, plane, { center, y0, halfU = 5, height = 16, shuttered = false }, m, isDistant = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  if (side) {
    clearRegion(g, plane - sign * 2, y0, center - halfU, plane + sign * 2, y0 + height, center + halfU);
  } else {
    clearRegion(g, center - halfU, y0, plane - sign * 2, center + halfU, y0 + height, plane + sign * 2);
  }
  stamp(center - halfU, y0, -4, center + halfU, y0 + height, -3, shuttered ? m.shutter : m.timberDark);

  if (!isDistant) {
    for (let u = center - halfU + 2; u <= center + halfU - 2; u += 3) {
      stamp(u, y0 + 1, -1, u, y0 + height - 1, -1, m.iron, MAT_METAL);
    }
    const midY = y0 + Math.floor(height * 0.5);
    stamp(center - halfU, midY, -2, center + halfU, midY, -1, m.iron, MAT_METAL);
  }

  stamp(center - halfU - 2, y0, -1, center - halfU - 1, y0 + height, 2, m.quoin);
  stamp(center + halfU + 1, y0, -1, center + halfU + 2, y0 + height, 2, m.quoin);
  stamp(center - halfU - 3, y0 - 2, -1, center + halfU + 3, y0 - 1, 3, m.trim);
  stamp(center - halfU - 3, y0 + height + 1, 0, center + halfU + 3, y0 + height + 2, 4, m.trim);
  stamp(center - 1, y0 + height + 1, 1, center + 1, y0 + height + 3, 4, m.quoin);
}

function stampRainDownspout(stamp, u, grade, plate, m) {
  stamp(u - 2, plate - 9, 1, u + 2, plate - 5, 4, m.iron, MAT_METAL);
  stamp(u - 1, grade + 3, 1, u + 1, plate - 10, 2, m.iron, MAT_METAL);
  for (let cy = grade + 14; cy <= plate - 16; cy += 18) {
    stamp(u - 2, cy, 0, u + 2, cy + 1, 3, m.brass, MAT_METAL);
  }
  stamp(u - 3, grade, 1, u + 3, grade + 3, 4, m.quoin);
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 3;
  fillBox(g, x, y + 4, Math.min(zWall + side, zArm), x, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_METAL);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd27a, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function computeOccupiedBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || entryId);
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const isDistant = lod >= 1;

  const g = grid(248, 232, 184, VS);
  const m = makePalette();

  const [a, b, c, d] = PLAN_BOUNDS; // [20, 186, 24, 146]
  const mid = PLAN_MID; // 103
  const plate = PLATE_Y; // 114
  const treads = TREADS; // 24
  const stairRise = STAIR_RISE; // 2
  const stairRun = STAIR_RUN; // 3
  const stairWidth = STAIR_WIDTH; // 20
  const floor = FLOOR2; // 61
  const storyM = STORY_M; // 3.0m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58
  const rise = 34;
  const over = 5;
  const panes = [];

  // ==========================================================================
  // 1. Stepped Grounded Foundation Plinth & Separated Pedestrian / Cart Zones
  // ==========================================================================
  fillBox(g, a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  clearRegion(g, a + 10, 4, c + 10, b - 10, GRADE - 4, d - 10);

  // West & Center Pedestrian Forecourt Terrace & Broad Cut-Stone Steps
  fillBox(g, 22, 0, d + 1, 124, GRADE - 1, d + 17, m.cobbleWear);
  clearRegion(g, 30, 4, d + 5, 116, GRADE - 4, d + 13);
  fillBox(g, 34, 0, d + 18, 122, GRADE - 3, d + 19, m.trim);
  fillBox(g, 36, 0, d + 20, 120, GRADE - 6, d + 21, m.quoin);
  fillBox(g, 38, 0, d + 22, 118, GRADE - 9, d + 23, m.plinth);

  // Pedestrian / Freight Dividing Stone Curb & Iron-Ring Wheel-Guard Bollard
  fillBox(g, 125, 0, d + 1, 129, GRADE + 7, d + 19, m.quoin);
  fillBox(g, 124, GRADE + 7, d + 1, 130, GRADE + 8, d + 18, m.trim);
  fillBox(g, 124, GRADE, d + 18, 130, GRADE + 14, d + 22, m.quoin);
  fillBox(g, 125, GRADE + 15, d + 19, 129, GRADE + 16, d + 21, m.iron, MAT_METAL);

  // East Set-Back Bonded Cargo Depot Plinth
  const dx1 = 236;
  const dz0 = 52;
  const dz1 = 122;
  fillBox(g, b + 1, 0, dz0 - 3, dx1 + 3, GRADE - 1, dz1 + 3, m.plinth);
  clearRegion(g, b + 8, 4, dz0 + 6, dx1 - 8, GRADE - 4, dz1 - 6);

  // Sloped Freight Handcart & Wagon Ramp
  fillBox(g, b + 1, 0, dz1 + 1, 193, GRADE - 1, d + 4, m.cobble);
  for (let rz = d + 17; rz >= dz1 + 1; rz -= 1) {
    const t = Math.max(0, Math.min(1, (d + 17 - rz) / Math.max(1, d + 17 - (dz1 + 1))));
    const topY = Math.round(6 + t * (GRADE + 2 - 6));
    const rx0 = 193;
    const rx1 = 221;
    fillBox(g, rx0, 0, rz, rx1, topY, rz, m.cobble);
    fillBox(g, rx0 - 2, 0, rz, rx0 - 1, topY + 4, rz, m.quoin);
    fillBox(g, rx1 + 1, 0, rz, rx1 + 2, topY + 4, rz, m.quoin);
    if ((d + 17 - rz) % 5 === 0 && rz <= d + 15) {
      const isIronCleat = (d + 17 - rz) % 10 === 0;
      fillBox(g, rx0 + 1, topY + 1, rz, rx1 - 1, topY + 1, rz, isIronCleat ? m.iron : m.timberDark, isIronCleat ? MAT_METAL : 1);
    }
  }
  fillBox(g, 190, 0, d + 15, 194, GRADE + 6, d + 18, m.trim);
  fillBox(g, 220, 0, d + 15, 224, GRADE + 6, d + 18, m.trim);
  fillBox(g, 220, 0, dz1 + 1, 224, GRADE + 10, dz1 + 5, m.trim);

  // Rear Back-Alley Assay Verification Stoop Plinth
  fillBox(g, 106, 0, c - 10, 131, GRADE + 1, c - 1, m.quoin);
  fillBox(g, 109, 0, c - 12, 128, GRADE - 3, c - 11, m.plinth);

  // 1F walkable interior oak floor slab
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // ==========================================================================
  // 2. Main Exchange 5-Cell Cut-Stone Shell, 2F Floor Slab & Walkable Staircase
  // ==========================================================================
  const buildWall = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 15, z1, m.wainscot);
    fillBox(g, x0, GRADE + 16, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillBox(g, qx - 2, GRADE, qz - 2, qx + 6, plate - 3, qz + 6, m.quoin);
  }

  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // Walkable 24-tread even-aligned straight staircase along West interior (x = 28..47, z = 128 -> 56)
  // Built in BOTH LOD0 and LOD1 (`rise = 2, run = 3, width = 20`)!
  const sx = a + 8; // 28..47
  const sz = 128;
  const stairEndZ = sz - treads * stairRun; // 128 - 72 = 56
  const stairs = { x: sx, z: sz, width: stairWidth, treads, rise: stairRise, run: stairRun };

  // Clear full stairwell opening through 2F floor and overhead clearance
  clearRegion(g, sx, GRADE, stairEndZ + 1, sx + stairWidth - 1, plate - 4, sz + 6);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise; // 15, 17, ..., 61 (= floor)
    const z1 = sz - i * stairRun;               // 128, 125, ..., 59
    const z0 = z1 - stairRun + 1;               // 126, 123, ..., 57
    fillBox(g, sx, GRADE, z0, sx + stairWidth - 1, ty, z1, m.plank);
    fillBox(g, sx, ty, z1, sx + stairWidth - 1, ty, z1, m.brass, MAT_METAL);
  }
  // 2F stairwell timber guardrails strictly OUTSIDE the 20-cell tread width & clear of top exit (z <= 56)
  fillBox(g, sx + stairWidth, floor + 1, stairEndZ + 1, sx + stairWidth, floor + 13, sz + 2, m.timber);
  fillBox(g, sx, floor + 1, sz + 1, sx + stairWidth, floor + 13, sz + 2, m.timber);

  const partX = mid + 28; // 131
  if (!isDistant) {
    fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wallAlt);
    clearRegion(g, partX, GRADE, 68, partX + 2, GRADE + 36, 96);
    fillBox(g, partX, GRADE + 37, 67, partX + 2, GRADE + 39, 97, m.timber);
  }

  // ==========================================================================
  // 3. Four-Face Architectural Relief Frames
  // ==========================================================================
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  const leftFace = wallFrame(g, 'left', a);
  const rightFace = wallFrame(g, 'right', b);

  const stampCornices = (stamp, u0, u1) => {
    stamp(u0, GRADE, 0, u1, GRADE + 4, 2, m.wainscot);
    stamp(u0, GRADE + 15, 0, u1, GRADE + 16, 2, m.trim);
    stamp(u0, floor - 2, 0, u1, floor - 1, 2, m.quoin);
    stamp(u0, floor, 0, u1, floor + 1, 3, m.trim);
    stamp(u0, plate - 6, 0, u1, plate - 5, 2, m.quoin);
    stamp(u0, plate - 4, 0, u1, plate - 3, 3, m.trim);
  };
  stampCornices(frontFace, a + 2, b - 2);
  stampCornices(rearFace, a + 2, b - 2);
  stampCornices(leftFace, c + 2, d - 2);
  stampCornices(rightFace, c + 2, d - 2);

  for (const px of [83, 123, 153, 181]) {
    steppedPier(frontFace, { center: px, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const px of [25, 53, 83, 123, 153, 181]) {
    steppedPier(frontFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  for (const px of [25, 52, 79, 105, 132, 158, 181]) {
    steppedPier(rearFace, { center: px, base: GRADE, spring: floor - 3, half: 3, stone: m.quoin, trim: m.trim });
    steppedPier(rearFace, { center: px, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  for (const pz of [29, 57, 85, 113, 141]) {
    steppedPier(leftFace, { center: pz, base: GRADE, spring: floor - 3, half: 3, stone: m.quoin, trim: m.trim });
    steppedPier(leftFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }

  for (const pz of [29, 48, 126, 141]) {
    steppedPier(rightFace, { center: pz, base: GRADE, spring: floor - 3, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(rightFace, { center: pz, base: floor + 2, spring: plate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const pz of [66, 87, 108]) {
    rightFace(pz - 3, 96, 0, pz + 3, plate - 4, 3, m.quoin);
  }

  // ==========================================================================
  // 4. Hipped Slate Roof & 4-Way Glazed Mansard Clerestory Cupola + Spire Socket
  // ==========================================================================
  sculptHipRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    kick: 3,
    over,
    cover: m.roof,
    wall: m.wall,
    recordSeams: true,
  });

  const cupCz = 85;
  const cupX0 = mid - 34; // 69
  const cupX1 = mid + 34; // 137
  const cupZ0 = cupCz - 21; // 64
  const cupZ1 = cupCz + 21; // 106
  fillBox(g, cupX0, 140, cupZ0, cupX1, 175, cupZ1, m.quoin);
  clearRegion(g, cupX0 + 5, 144, cupZ0 + 5, cupX1 - 5, 173, cupZ1 - 5);
  for (const cxP of [cupX0, cupX1 - 4]) {
    for (const czP of [cupZ0, cupZ1 - 4]) {
      fillBox(g, cxP - 1, 142, czP - 1, cxP + 5, 175, czP + 5, m.trim);
    }
  }
  clearRegion(g, mid - 18, 150, cupZ0 - 2, mid + 18, 166, cupZ0 + 6);
  clearRegion(g, mid - 18, 150, cupZ1 - 6, mid + 18, 166, cupZ1 + 2);
  for (const mx of [mid - 9, mid, mid + 9]) {
    fillBox(g, mx, 150, cupZ0 + 2, mx, 166, cupZ0 + 3, m.timber);
    fillBox(g, mx, 150, cupZ1 - 3, mx, 166, cupZ1 - 2, m.timber);
  }
  fillBox(g, mid - 18, 158, cupZ0 + 2, mid + 18, 158, cupZ0 + 3, m.timber);
  fillBox(g, mid - 18, 158, cupZ1 - 3, mid + 18, 158, cupZ1 - 2, m.timber);

  clearRegion(g, cupX0 - 2, 150, cupCz - 10, cupX0 + 6, 166, cupCz + 10);
  clearRegion(g, cupX1 - 6, 150, cupCz - 10, cupX1 + 2, 166, cupCz + 10);
  for (const mz of [cupCz - 5, cupCz + 5]) {
    fillBox(g, cupX0 + 2, 150, mz, cupX0 + 3, 166, mz, m.timber);
    fillBox(g, cupX1 - 3, 150, mz, cupX1 - 2, 166, mz, m.timber);
  }
  fillBox(g, cupX0 + 2, 158, cupCz - 10, cupX0 + 3, 158, cupCz + 10, m.timber);
  fillBox(g, cupX1 - 3, 158, cupCz - 10, cupX1 - 2, 158, cupCz + 10, m.timber);

  panes.push(
    { gx: mid + 0.5, gy: 158, gz: cupZ1 - 2.2, rot: [0, 0, 0], size: [2.25, 1.0], tint: 0xdcf0f8 },
    { gx: mid + 0.5, gy: 158, gz: cupZ0 + 2.8, rot: [0, 0, 0], size: [2.25, 1.0], tint: 0xdcf0f8 },
    { gx: cupX0 + 2.8, gy: 158, gz: cupCz + 0.5, rot: [0, 1.570796, 0], size: [1.25, 1.0], tint: 0xdcf0f8 },
    { gx: cupX1 - 2.2, gy: 158, gz: cupCz + 0.5, rot: [0, 1.570796, 0], size: [1.25, 1.0], tint: 0xdcf0f8 }
  );

  for (let i = 0; i <= 17; i += 1) {
    fillBox(g, cupX0 - 3 + i * 2, 176 + i, cupZ0 - 3 + i, cupX1 + 3 - i * 2, 178 + i, cupZ1 + 3 - i, m.roof);
  }
  fillBox(g, mid - 5, 192, cupCz - 5, mid + 5, 195, cupCz + 5, m.trim);
  fillBox(g, mid - 3, 195, cupCz - 3, mid + 3, 198, cupCz + 3, m.iron, MAT_METAL);
  for (const [dxS, dzS] of [
    [-4, 0],
    [4, 0],
    [0, -4],
    [0, 4],
  ]) {
    strand(g, [[mid + dxS, 194, cupCz + dzS], [mid, 202, cupCz]], m.iron, 0, MAT_METAL);
  }
  fillBox(g, mid - 1, 198, cupCz - 1, mid + 1, 222, cupCz + 1, m.brass, MAT_METAL);

  // ==========================================================================
  // 5. FRONT: Main Portal, Vaulted Bargaining Loggia & Contract-Sealing Counter
  // ==========================================================================
  archRing(frontFace, {
    center: mid,
    spring: GRADE + 28,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: m.quoin,
    joint: m.wainscot,
    key: m.trim,
  });
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 7);
  frontFace(mid - 20, doorTopY + 3, 0, mid + 20, doorTopY + 5, 6, m.trim);
  frontFace(mid - 16, doorTopY + 1, 2, mid + 16, doorTopY + 2, 5, m.brass, MAT_METAL);
  stampWallLanternZ(g, mid + doorHalf + 5, GRADE + 27, d + 2, 1, m);

  // West Wing 1F Open Cut-Stone Bargaining Loggia
  const loggiaPlane = d + 15; // 161
  const loggiaFace = wallFrame(g, 'front', loggiaPlane);
  fillBox(g, 23, GRADE, loggiaPlane - 3, 83, floor - 2, loggiaPlane, m.wall);
  fillBox(g, 23, GRADE, d + 1, 26, floor - 2, loggiaPlane, m.quoin);
  clearRegion(g, 22, GRADE, d + 4, 27, GRADE + 30, d + 11);
  for (const lxPier of [25, 53, 81]) {
    steppedPier(loggiaFace, { center: lxPier, base: GRADE, spring: GRADE + 28, half: 2, stone: m.quoin, trim: m.trim });
    fillBox(g, lxPier - 2, GRADE + 28, d + 1, lxPier + 2, floor - 2, loggiaPlane, m.quoin);
  }
  for (const archCx of [39, 67]) {
    clearRegion(g, archCx - 10, GRADE, loggiaPlane - 4, archCx + 10, GRADE + 28, loggiaPlane + 4);
    for (let dx = -10; dx <= 10; dx += 1) {
      const archH = Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
      clearRegion(g, archCx + dx, GRADE + 28, loggiaPlane - 4, archCx + dx, GRADE + 28 + archH - 1, loggiaPlane + 4);
    }
    archRing(loggiaFace, {
      center: archCx,
      spring: GRADE + 28,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: m.quoin,
      joint: m.wainscot,
      key: m.trim,
    });
  }
  clearRegion(g, 27, GRADE, d + 1, 79, GRADE + 37, loggiaPlane - 4);
  fillBox(g, 22, floor - 2, d + 1, 83, floor, loggiaPlane + 2, m.trim);
  fillBox(g, 22, floor + 1, d + 1, 83, floor + 2, loggiaPlane + 1, m.roofAlt);
  fillBox(g, 23, floor + 3, loggiaPlane - 1, 82, floor + 10, loggiaPlane + 1, m.quoin);
  for (let bx = 29; bx <= 75; bx += 8) {
    clearRegion(g, bx, floor + 5, loggiaPlane - 2, bx + 4, floor + 8, loggiaPlane + 2);
  }
  fillBox(g, 22, floor + 10, loggiaPlane - 2, 83, floor + 11, loggiaPlane + 2, m.trim);

  // Deep-Recessed Contract-Sealing Counter Window
  for (const [cxCounter, hasScale] of [
    [39, true],
    [67, false],
  ]) {
    clearRegion(g, cxCounter - 7, GRADE + 13, d - 3, cxCounter + 7, GRADE + 34, d + 2);
    frontFace(cxCounter - 7, GRADE + 13, -4, cxCounter + 7, GRADE + 34, -4, m.timberDark);
    frontFace(cxCounter - 9, GRADE + 10, -3, cxCounter + 9, GRADE + 12, 4, m.trim);
    frontFace(cxCounter - 8, GRADE, 0, cxCounter + 8, GRADE + 9, 2, m.wainscot);
    for (let gxBar = cxCounter - 5; gxBar <= cxCounter + 5; gxBar += 2) {
      frontFace(gxBar, GRADE + 20, 0, gxBar, GRADE + 33, 0, m.iron, MAT_METAL);
    }
    frontFace(cxCounter - 7, GRADE + 20, 0, cxCounter + 7, GRADE + 20, 1, m.iron, MAT_METAL);
    frontFace(cxCounter - 7, GRADE + 27, 0, cxCounter + 7, GRADE + 27, 1, m.iron, MAT_METAL);
    frontFace(cxCounter - 8, GRADE + 34, -1, cxCounter + 8, GRADE + 36, 2, m.quoin);

    if (hasScale) {
      frontFace(cxCounter, GRADE + 13, 2, cxCounter, GRADE + 18, 2, m.brass, MAT_METAL);
      frontFace(cxCounter - 3, GRADE + 17, 2, cxCounter + 3, GRADE + 17, 2, m.brass, MAT_METAL);
      frontFace(cxCounter - 3, GRADE + 14, 2, cxCounter - 2, GRADE + 15, 3, m.brass, MAT_METAL);
      frontFace(cxCounter + 2, GRADE + 14, 2, cxCounter + 3, GRADE + 15, 3, m.brass, MAT_METAL);
    } else {
      frontFace(cxCounter - 3, GRADE + 13, 2, cxCounter - 1, GRADE + 15, 3, m.waxRed);
      frontFace(cxCounter + 1, GRADE + 13, 2, cxCounter + 3, GRADE + 16, 3, m.brass, MAT_METAL);
    }
  }
  stampWallLanternZ(g, 53, GRADE + 24, d + 1, 1, m);

  // Front Real Glazed Windows
  const y1Win = GRADE + 17; // 31
  const y2Win = floor + 10; // 71
  carveOpenWindowZ(g, 138, y1Win, d, 1, 6, 16, m, panes, { ironGrille: true });
  carveOpenWindowZ(g, 167, y1Win, d, 1, 6, 16, m, panes, { ironGrille: true });
  for (const wx2 of [39, 68, 138, 167]) {
    carveOpenWindowZ(g, wx2, y2Win, d, 1, 7, 17, m, panes);
  }
  carveOpenWindowZ(g, mid, y2Win, d, 1, 8, 19, m, panes);

  // 4 Projecting Eave Flagstaffs with Carved Stone Corbel & Forged-Iron Braced Sockets
  const flagXs = [39, 71, 137, 169];
  for (const fx of flagXs) {
    frontFace(fx - 2, 97, 1, fx + 2, 100, 3, m.quoin);
    frontFace(fx - 3, 101, 1, fx + 3, 105, 5, m.trim);
    frontFace(fx - 2, 106, 1, fx + 2, 109, 6, m.iron, MAT_METAL);
    strand(g, [[fx, 113, d + 1], [fx, 108, d + 12]], m.iron, 0, MAT_METAL);
    fillBox(g, fx - 1, 106, d + 1, fx + 1, 108, d + 20, m.timber);
    fillBox(g, fx - 1, 106, d + 3, fx + 1, 108, d + 3, m.brass, MAT_METAL);
    fillBox(g, fx - 1, 106, d + 18, fx + 1, 108, d + 18, m.brass, MAT_METAL);
    fillBox(g, fx - 1, 106, d + 21, fx + 1, 108, d + 22, m.brass, MAT_METAL);
  }

  // ==========================================================================
  // 6. EAST SIDE: Set-Back Bonded Cargo Depot Annex
  // ==========================================================================
  const depotPlate = 96;
  fillBox(g, b + 1, GRADE, dz0, dx1, GRADE + 14, dz1, m.wainscot);
  fillBox(g, b + 1, GRADE + 15, dz0, dx1, depotPlate, dz1, m.wallAlt);
  clearRegion(g, b - 5, GRADE, 78, b + 10, GRADE + 34, 94);
  fillBox(g, b + 1, GRADE - 2, 76, b + 12, GRADE - 1, 96, m.floor1);
  for (let z = dz0 - 3; z <= dz1 + 3; z += 1) {
    for (let x = b + 1; x <= dx1 + 4; x += 1) {
      const u = Math.max(0, (x - (b + 1)) / Math.max(1, dx1 - (b + 1)));
      const v = Math.abs(z - (dz0 + dz1) * 0.5) / Math.max(1, (dz1 - dz0) * 0.5);
      const h = depotPlate + 2 + Math.round(13 * Math.max(0, 1 - Math.max(u * 0.85, v)));
      for (let y = depotPlate + 1; y <= h; y += 1) {
        g.set(x, y, z, m.roofAlt(x, y, z));
      }
    }
  }

  // South Depot Cargo Entrance
  const depotFront = wallFrame(g, 'front', dz1);
  clearRegion(g, 199, GRADE + 3, dz1 - 2, 217, GRADE + 38, dz1 + 2);
  depotFront(199, GRADE + 3, -3, 217, GRADE + 38, -3, m.plank);
  depotFront(208, GRADE + 3, -2, 208, GRADE + 38, -2, m.timberDark);
  for (const hy of [GRADE + 10, GRADE + 22, GRADE + 33]) {
    depotFront(199, hy, -2, 217, hy + 1, -2, m.iron, MAT_METAL);
  }
  depotFront(196, GRADE + 2, -1, 198, GRADE + 40, 2, m.quoin);
  depotFront(218, GRADE + 2, -1, 220, GRADE + 40, 2, m.quoin);
  depotFront(195, GRADE + 39, 0, 221, GRADE + 42, 4, m.trim);
  stampWallLanternZ(g, 224, GRADE + 26, dz1 + 1, 1, m);

  // 2F Cantilevered Cargo Hoist Beam & Forged-Iron Hook
  fillBox(g, 207, 88, dz1 - 8, 209, 91, dz1 + 12, m.timber);
  strand(g, [[208, 79, dz1 + 1], [208, 88, dz1 + 9]], m.timberDark, 1);
  fillBox(g, 207, 84, dz1 + 10, 209, 87, dz1 + 12, m.iron, MAT_METAL);
  fillBox(g, 208, 62, dz1 + 11, 208, 84, dz1 + 11, m.iron, MAT_METAL);
  fillBox(g, 207, 60, dz1 + 11, 209, 62, dz1 + 12, m.brass, MAT_METAL);

  // Carved Stone Corbel & Iron-Braced Customs Flagstaff Socket on Depot SW Corner
  depotFront(192, 78, 1, 195, 83, 4, m.trim);
  depotFront(192, 84, 1, 195, 86, 6, m.iron, MAT_METAL);
  fillBox(g, 193, 84, dz1 + 5, 207, 85, dz1 + 6, m.timber);
  strand(g, [[193, 90, dz1 + 1], [199, 85, dz1 + 5]], m.iron, 0, MAT_METAL);

  // East Exterior Wall of Bonded Cargo Depot
  const depotEast = wallFrame(g, 'right', dx1);
  depotEast(dz0 + 1, GRADE + 14, 0, dz1 - 1, GRADE + 15, 2, m.trim);
  depotEast(dz0 + 1, 56, 0, dz1 - 1, 58, 3, m.trim);
  depotEast(dz0 + 1, depotPlate - 4, 0, dz1 - 1, depotPlate - 2, 3, m.trim);
  for (const pz of [56, 76, 97, 117]) {
    steppedPier(depotEast, { center: pz, base: GRADE, spring: 55, half: 2, stone: m.quoin, trim: m.trim });
    steppedPier(depotEast, { center: pz, base: 59, spring: depotPlate - 5, half: 2, stone: m.quoin, trim: m.trim });
  }
  for (const vz of [66, 87, 107]) {
    stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: vz, y0: 66, halfU: 4, height: 16 }, m, isDistant);
  }
  clearRegion(g, dx1 - 2, GRADE + 2, 81, dx1 + 2, GRADE + 34, 93);
  depotEast(81, GRADE + 2, -3, 93, GRADE + 34, -3, m.plank);
  depotEast(81, GRADE + 12, -2, 93, GRADE + 13, -2, m.iron, MAT_METAL);
  depotEast(81, GRADE + 25, -2, 93, GRADE + 26, -2, m.iron, MAT_METAL);
  depotEast(79, GRADE + 35, 0, 95, GRADE + 37, 4, m.trim);
  stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: 66, y0: GRADE + 18, halfU: 4, height: 16, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(depotEast, g, 'right', dx1, { center: 107, y0: GRADE + 18, halfU: 4, height: 16, shuttered: true }, m, isDistant);

  // Exposed North-East & South-East Main Hall East Windows
  carveOpenWindowX(g, b, y1Win, 38, 1, 5, 16, m, panes);
  carveOpenWindowX(g, b, y2Win, 38, 1, 5, 16, m, panes);
  carveOpenWindowX(g, b, y2Win, 134, 1, 5, 16, m, panes);
  stampBarredVaultHighWindow(rightFace, g, 'right', b, { center: 134, y0: GRADE + 19, halfU: 4, height: 15, shuttered: true }, m, isDistant);

  // ==========================================================================
  // 7. WEST (LEFT) & REAR FACADES: Treasury Vault, High Windows & Assay Door
  // ==========================================================================
  stampRainDownspout(leftFace, 51, GRADE, plate, m);
  for (const wz1 of [43, 71, 99, 127]) {
    stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: wz1, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);
    leftFace(wz1 - 6, GRADE + 4, 1, wz1 + 6, GRADE + 11, 2, m.quoin);
  }
  carveOpenWindowX(g, a, floor + 12, 43, -1, 5, 16, m, panes);
  carveOpenWindowX(g, a, floor + 12, 99, -1, 5, 16, m, panes);
  stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: 71, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(leftFace, g, 'left', a, { center: 127, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);

  stampRainDownspout(rearFace, 73, GRADE, plate, m);
  stampRainDownspout(rearFace, 152, GRADE, plate, m);

  rearFace(59, GRADE, 0, 70, GRADE + 28, 4, m.brick);
  rearFace(58, GRADE + 29, 0, 71, GRADE + 30, 4, m.trim);
  rearFace(60, GRADE + 31, 0, 69, plate, 3, m.brick);
  fillBox(g, 60, plate, c - 3, 69, plate + 42, c + 6, m.brick);
  fillBox(g, 58, plate + 41, c - 5, 71, plate + 43, c + 8, m.trim);
  fillBox(g, 62, plate + 44, c - 1, 67, plate + 48, c + 4, m.roofAlt);

  clearRegion(g, 112, GRADE + 2, c - 2, 125, GRADE + 36, c + 2);
  rearFace(112, GRADE + 2, -3, 125, GRADE + 36, -3, m.plank);
  rearFace(112, GRADE + 12, -2, 125, GRADE + 13, -2, m.iron, MAT_METAL);
  rearFace(112, GRADE + 28, -2, 125, GRADE + 29, -2, m.iron, MAT_METAL);
  for (const wxBar of [116, 119, 122]) {
    rearFace(wxBar, GRADE + 20, -2, wxBar, GRADE + 27, -2, m.iron, MAT_METAL);
  }
  rearFace(109, GRADE + 1, -1, 111, GRADE + 38, 3, m.quoin);
  rearFace(126, GRADE + 1, -1, 128, GRADE + 38, 3, m.quoin);
  rearFace(108, GRADE + 37, 0, 129, GRADE + 40, 4, m.trim);
  fillBox(g, 108, GRADE + 2, c - 8, 129, GRADE + 2, c - 1, m.cobbleWear);
  stampWallLanternZ(g, 129, GRADE + 25, c - 2, -1, m);

  carveOpenWindowZ(g, 92, GRADE + 20, c, -1, 5, 16, m, panes, { ironGrille: true });
  carveOpenWindowZ(g, 145, GRADE + 20, c, -1, 5, 16, m, panes, { ironGrille: true });
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 38, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 170, y0: GRADE + 22, halfU: 5, height: 16 }, m, isDistant);

  carveOpenWindowZ(g, 38, floor + 12, c, -1, 6, 16, m, panes);
  carveOpenWindowZ(g, 118, floor + 12, c, -1, 6, 16, m, panes);
  carveOpenWindowZ(g, 170, floor + 12, c, -1, 6, 16, m, panes);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 92, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);
  stampBarredVaultHighWindow(rearFace, g, 'rear', c, { center: 145, y0: floor + 12, halfU: 5, height: 17, shuttered: true }, m, isDistant);

  // ==========================================================================
  // 8. Finalize Main Portal & Stairwell Headroom Clearances (LOD0 & LOD1!)
  // ==========================================================================
  fillBox(g, mid - doorHalf - 1, 0, d - 6, mid + doorHalf + 1, GRADE - 1, d + 7, m.cobbleWear);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 7);

  clearRegion(g, sx, GRADE, sz + 1, sx + stairWidth - 1, floor - 2, d - 5);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    clearRegion(g, sx, ty + 1, z0, sx + stairWidth - 1, plate - 4, z1);
  }
  clearRegion(g, sx, floor + 1, c + 5, sx + stairWidth - 1, plate - 4, stairEndZ);

  // ==========================================================================
  // 9. Prune, Measure Local Anchors, Build ShellSpec / Channels & Shift Y
  // ==========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const occ = computeOccupiedBounds(g);

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const ceil1 = +(((floor - 2 - GRADE) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));
  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +(((sx + stairWidth * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + sz) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairWidth * 0.5 * VS).toFixed(4)),
    hz: +(((treads * stairRun * 0.5) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15.5 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(138.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(167.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(92.5), z: lz(c + 2), hx: +(5 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall',
        kind: 'festival_or_renewal_hall_1f',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_loft',
        kind: 'festival_or_renewal_loft_2f',
        floorId: 1,
        floorY: storyM,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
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
        tint: p.tint ?? 0xd8eff7,
      })
    )
  );

  const bannerTints = [0xc22d3a, 0x2d548a, 0x2e754c, 0xd99b2e];
  const rawClothParts = [
    ...flagXs.map((fx, i) => ({
      gx: fx + 0.5,
      gy: 94.0,
      gz: d + 10.5,
      rot: [0, 1.570796, 0],
      size: [0.95, 1.5],
      tint: bannerTints[i],
      pin: 'top',
      amplitude: 0.11,
      phase: +(i * 0.78).toFixed(2),
    })),
    {
      gx: mid + 12.3,
      gy: 215.0,
      gz: cupCz + 0.5,
      rot: [0, 0, 0],
      size: [1.35, 0.4],
      tint: 0xc22d3a,
      pin: 'left',
      amplitude: 0.14,
      phase: 2.4,
    },
    {
      gx: 200.0,
      gy: 74.8,
      gz: dz1 + 5.5,
      rot: [0, 0, 0],
      size: [0.75, 1.15],
      tint: 0x2d548a,
      pin: 'top',
      amplitude: 0.09,
      phase: 3.1,
    },
  ];

  const clothParts = Object.freeze(
    rawClothParts.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.1,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid + 16, z: c + 44, reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid + 16, z: c + 44, reservedOnly: true }),
    ]),
  });

  const h = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    facadePlan,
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
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + ORIGIN_Y).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + ORIGIN_Y).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.groundOffsetY = 0;
  return h;
}

export default Object.freeze({
  id,
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.25,14,9.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.384,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.902,0,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.902,3.7333,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.384,0,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.384,3.7333,0],"yaw":0,"sizeM":[0.99,3.9333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.902,"z":0,"hx":3.123,"hz":3.8375,"floorY":0,"ceiling":3.5533},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":3.143,"z":-1.7752,"hx":2.882,"hz":2.0623,"floorY":0,"ceiling":3.5533},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":3.143,"z":2.0823,"hx":2.882,"hz":1.7553,"floorY":0,"ceiling":3.5533},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.902,"z":0,"hx":3.123,"hz":3.8375,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":3.143,"z":0,"hx":2.882,"hz":3.8375,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.902,"z":0,"hx":3.123,"hz":3.8375,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":3.143,"z":0,"hx":2.882,"hz":3.8375,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0282,0,-1.7752],[1.4138,0,-1.7752]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[3.143,0,-0.5378],[3.143,0,1.0291]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0282,3.7333,0],[1.4138,3.7333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.0282,7.4666,0],[1.4138,7.4666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.902,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[3.143,0,-1.7752]},{"id":"target_f0_goods_vault","kind":"room","at":[3.143,0,2.0823]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.902,3.7333,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[3.143,3.7333,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.902,7.4666,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[3.143,7.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.7333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.384,"z":0,"hx":2.641,"hz":3.8375,"floorY":0,"ceiling":3.5533},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.661,"z":-2.0822,"hx":3.364,"hz":1.7553,"floorY":0,"ceiling":3.5533},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.661,"z":1.7752,"hx":3.364,"hz":2.0623,"floorY":0,"ceiling":3.5533},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.384,"z":0,"hx":2.641,"hz":3.8375,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.661,"z":0,"hx":3.364,"hz":3.8375,"floorY":3.7333,"ceiling":3.5533},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-3.384,"z":0,"hx":2.641,"hz":3.8375,"floorY":7.4666,"ceiling":3.5533},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.661,"z":0,"hx":3.364,"hz":3.8375,"floorY":7.4666,"ceiling":3.5533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.7994,0,-2.0822],[0.6426,0,-2.0822]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.661,0,-1.029],[2.661,0,0.5378]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.7994,3.7333,0],[0.6426,3.7333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.7994,7.4666,0],[0.6426,7.4666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.384,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.661,0,-2.0822]},{"id":"target_f0_goods_vault","kind":"room","at":[2.661,0,1.7752]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.384,3.7333,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.661,3.7333,0]},{"id":"target_f2_upper_store","kind":"room","at":[-3.384,7.4666,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.661,7.4666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.6875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.4831,"y":0,"z":0.0094},"yaw":3.1416},"contactLocal":{"position":{"x":-1.4831,"y":0,"z":-0.7406},"yaw":3.1416},"exitLocal":{"position":{"x":-1.4831,"y":0,"z":0.0094},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.4831,"y":0,"z":1.1944},"yaw":3.1416},"contactLocal":{"position":{"x":1.4831,"y":0,"z":0.4444},"yaw":3.1416},"exitLocal":{"position":{"x":1.4831,"y":0,"z":1.1944},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.0594,"y":0.85,"z":-0.0406},"yaw":3.1416},"contactLocal":{"position":{"x":1.0594,"y":0.85,"z":-0.7406},"yaw":3.1416},"exitLocal":{"position":{"x":1.0594,"y":0.85,"z":-0.0406},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.7875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.4831,0,-0.7406],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.4831,0,0.4444]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[1.0594,0.85,-0.7406]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
