/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_antiquarian_tome_branch.js
 * Phase 4 Wave P4A02 - Antiquarian Tome Branch (`c9_blp_antiquarian_tome_branch`).
 *
 * V3 Mastercraft 2-story Antiquarian Tome Branch (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 *  1. Shaded North Clerestory High Windows & North Bindery Skylight Monitor (`glassPanes`).
 *  2. Deep Anti-Rain Overhanging Eaves, Stepped Knee-Braces & Patinated-Copper Drip Hoods/Downspouts.
 *  3. Raised Dry-Plinth Foundation (`gy = 0..13`) & Moisture-Barrier Socle with Forged-Iron Vent Arches.
 *  4. Dedicated SW Book-Crate Loading Portal, Dry Unloading Dock, Deep Slate Canopy & 2F Pulley Hoist.
 *  5. Luminous 2-Story Octagonal Glazed Scriptorium Reading Turret vs. Fortified Archival Vault & Hearth.
 *  6. Continuous Even-Aligned Walkable Interior Staircase (`rise = 2, run = 3, width = 18`, 24 steps,
 *     full `>= 40`-cell headroom cleared via `clearRegion`, built in BOTH LOD0 and LOD1 so
 *     `levels_disconnected = 0`, `detached_cells = 0`, `portal_obstructed = 0`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_antiquarian_tome_branch';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 146;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const TREADS = 24;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 18;
const FLOOR2 = GRADE + TREADS * STAIR_RISE - 1; // 61 (standing surface y = 62 -> +3.0m)
const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.0m
const PLATE = 114;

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
  id: entryId,
  entryId,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([8, 16]),
  span: Object.freeze([202, 164, 148]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorW: 30 / 16,
  doorH: 45 / 16,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'antiquarian_scriptorium_and_vault_1f',
      name: '一层古籍善本库房与阅览厅',
      floor: 0,
      floorY: 0,
      ceilingM: +((FLOOR2 - 2 - GRADE) * VS).toFixed(4),
      kind: 'blueprint_ground_hall',
    }),
    Object.freeze({
      id: 'archival_bindery_and_reading_loft_2f',
      name: '二层高窗装帧阁楼与八角阅览台',
      floor: 1,
      floorY: UPPER_METERS,
      ceilingM: +((PLATE - FLOOR2 - 1) * VS).toFixed(4),
      kind: 'blueprint_upper_loft',
    }),
  ]),
  doorClearanceMeters: Object.freeze({ width: 30 / 16, height: 45 / 16 }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: PLAN_MID,
    cellY: GRADE,
    cellZ: PLAN_D,
    widthCells: 30,
    heightCells: 45,
  }),
  storyHeightsMeters: Object.freeze([UPPER_METERS, +((PLATE - FLOOR2) * VS).toFixed(4)]),
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 9) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 9) * VS).toFixed(4),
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
    const bandY = Math.floor(y / 20);
    const blk = Math.floor((x + (bandY & 1) * 11) / 22) + Math.floor(z / 22);
    const pal = bandY % 5 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 20) + Math.floor(x / 22) + Math.floor(z / 22)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 18);
    const pal = course % 4 === 0 ? pB : pA;
    return pal[(Math.floor(x / 22) + Math.floor(z / 20) + course) & 1];
  };
}

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
// 1-voxel (0.0625m) paint() sampling in LOD0; banded fallback in LOD1
function makeMaterials(isFar = false) {
  if (isFar) {
    return {
      plinth: stoneBand(0x45464f, 0x383942),
      socle: stoneBand(0x5b5963, 0x4d4b54),
      quoin: stoneBand(0x7c7784, 0x8b8694),
      trim: stoneBand(0xafa79b, 0x9c9488),
      vaultWall: stoneBand(0xcfc6b6, 0xbeb4a3),
      wall: stoneBand(0xe4dbc9, 0xd5cbb8),
      timber: timberBand(0x3c2719),
      walnut: timberBand(0x4f3320),
      plank: timberBand(0x7a5335),
      floor1: timberBand(0x614028),
      floor2: timberBand(0x6e4a2f),
      roof: roofBand(0x2f3948, 0x242c38),
      roofAlt: roofBand(0x242c38, 0x1c232d),
      shutter: timberBand(0x2b4854),
      brick: stoneBand(0x764339, 0x61362d),
      cobble: stoneBand(0x68656e, 0x58555e),
      iron: timberBand(0x343a42),
      brass: timberBand(0xc99c46),
      copper: timberBand(0x4c786a),
      copperDark: timberBand(0x395c51),
      parchment: stoneBand(0xeaddc0, 0xd9cba9),
    };
  }
  return {
    plinth: paint('ashlar', 0x3f4049), // stone_dry_plinth_dark
    socle: paint('ashlar', 0x54525c), // stone_moisture_socle
    quoin: paint('ashlar', 0x837e8c), // stone_granite_quoin
    trim: paint('ashlar', 0xa69e92), // stone_limestone_trim
    vaultWall: paint('ashlar', 0xc6bdad), // stone_archive_vault
    wall: paint('plaster', 0xddd4c1), // plaster_scriptorium_cream
    timber: paint('timber', 0x3c2719), // timber_oak_dark
    walnut: paint('timber', 0x4f3320), // timber_walnut_library
    plank: paint('timber', 0x7a5335), // timber_oak_plank
    floor1: paint('timber', 0x614028), // timber_floor_1f
    floor2: paint('timber', 0x6e4a2f), // timber_floor_2f
    roof: paint('tile', 0x2a3340), // roof_slate_library
    roofAlt: paint('tile', 0x202833), // roof_slate_ridge
    shutter: paint('timber', 0x2b4854), // timber_shutter_teal
    brick: paint('ashlar', 0x6c3d33), // brick_hearth_chimney
    cobble: paint('ashlar', 0x605d66), // stone_loading_dock
    iron: paint('metal', 0x343a42), // metal_forged_iron
    brass: paint('metal', 0xc99c46), // metal_library_brass
    copper: paint('metal', 0x4c786a), // metal_copper_verdigris
    copperDark: paint('metal', 0x395c51), // metal_copper_patina_dark
    parchment: paint('plaster', 0xe2d4b5), // paper_archival_parchment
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
  g.clearBox(xa, ya, za, xb, yb, zb);
}

// Dry-plinth ventilation arch niche along Z-normal walls (`front` dirZ=+1 or `rear` dirZ=-1)
function stampDryVentArchZ(g, cx, zWall, dirZ, m, isFar = false) {
  const zDeep0 = dirZ > 0 ? zWall - 2 : zWall;
  const zDeep1 = dirZ > 0 ? zWall : zWall + 2;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zGrille = zWall - dirZ;

  fillRegion(g, cx - 7, 9, Math.min(zOut1, zOut2), cx + 7, 21, Math.max(zOut1, zOut2), m.quoin);
  clearRegion(g, cx - 5, 10, Math.min(zDeep0, zOut2), cx + 5, 18, Math.max(zDeep1, zOut2));
  if (!isFar) {
    for (const bx of [cx - 2, cx + 2]) {
      fillRegion(g, bx, 10, zGrille, bx, 18, zGrille, m.iron, MAT_METAL);
    }
    fillRegion(g, cx - 5, 14, zGrille, cx + 5, 14, zGrille, m.iron, MAT_METAL);
  }
  fillRegion(g, cx - 2, 19, Math.min(zOut1, zOut2), cx + 2, 21, Math.max(zOut1, zOut2), m.trim);
  fillRegion(g, cx - 7, 8, Math.min(zOut1, zOut2), cx + 7, 9, Math.max(zOut1, zOut2), m.trim);
}

// Dry-plinth ventilation arch niche along X-normal walls (`right` dirX=+1 or `left` dirX=-1)
function stampDryVentArchX(g, xWall, cz, dirX, m, isFar = false) {
  const xDeep0 = dirX > 0 ? xWall - 2 : xWall;
  const xDeep1 = dirX > 0 ? xWall : xWall + 2;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xGrille = xWall - dirX;

  fillRegion(g, Math.min(xOut1, xOut2), 9, cz - 7, Math.max(xOut1, xOut2), 21, cz + 7, m.quoin);
  clearRegion(g, Math.min(xDeep0, xOut2), 10, cz - 5, Math.max(xDeep1, xOut2), 18, cz + 5);
  if (!isFar) {
    for (const bz of [cz - 2, cz + 2]) {
      fillRegion(g, xGrille, 10, bz, xGrille, 18, bz, m.iron, MAT_METAL);
    }
    fillRegion(g, xGrille, 14, cz - 5, xGrille, 14, cz + 5, m.iron, MAT_METAL);
  }
  fillRegion(g, Math.min(xOut1, xOut2), 19, cz - 2, Math.max(xOut1, xOut2), 21, cz + 2, m.trim);
  fillRegion(g, Math.min(xOut1, xOut2), 8, cz - 7, Math.max(xOut1, xOut2), 9, cz + 7, m.trim);
}

// Sloped patinated-copper anti-rain drip hood with timber corbel brackets along Z-normal walls
function stampCopperDripHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const zB1 = zWall + dirZ;
  const zB2 = zWall + dirZ * Math.min(3, proj);
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(zB1, zB2), bx + 1, yBase - 1, Math.max(zB1, zB2), m.walnut);
  }
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zB1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(zB1, zMid), m.copper, MAT_METAL);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.copperDark, MAT_METAL);
}

// Sloped patinated-copper anti-rain drip hood with timber corbel brackets along X-normal walls
function stampCopperDripHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const xB1 = xWall + dirX;
  const xB2 = xWall + dirX * Math.min(3, proj);
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(xB1, xB2), yBase - 2, bz - 1, Math.max(xB1, xB2), yBase - 1, bz + 1, m.walnut);
  }
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  fillRegion(g, Math.min(xB1, xMid), yBase, cz - halfSpan - 1, Math.max(xB1, xMid), yBase + 2, cz + halfSpan + 1, m.copper, MAT_METAL);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.copperDark, MAT_METAL);
}

// Through-wall open window along Z-normal walls + real glassPane + copper drip hood
function carveScholarWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, arched = true, withShutters = false, twoMullions = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xd6eef6,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 2);
  if (arched && halfW >= 5) {
    for (const s of [-1, 1]) {
      fillRegion(g, wx + s * (halfW - 1), wy + height - 2, Math.min(zIn, zOut), wx + s * halfW, wy + height - 1, Math.max(zIn, zOut), m.quoin);
    }
  }
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.quoin);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zFace2), wx + 1, wy + height + 2, Math.max(zWall, zFace2), m.trim);

  if (!isFar) {
    if (twoMullions) {
      const off = Math.max(2, Math.round(halfW * 0.42));
      fillRegion(g, wx - off, wy, zMullion, wx - off, wy + height - 1, zMullion, m.walnut);
      fillRegion(g, wx + off, wy, zMullion, wx + off, wy + height - 1, zMullion, m.walnut);
    } else {
      fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, m.walnut);
    }
    const barY = wy + Math.floor(height * 0.54);
    fillRegion(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.walnut);
  }

  const zSillOut = zWall + dirZ * 3;
  fillRegion(
    g,
    wx - halfW - 2,
    wy - 2,
    Math.min(zMullion, zSillOut),
    wx + halfW + 2,
    wy - 1,
    Math.max(zMullion, zSillOut),
    m.trim
  );

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.quoin);
    if (withShutters) {
      const sx0 = Math.min(wx + s * (halfW + 3), wx + s * (halfW + 6));
      const sx1 = Math.max(wx + s * (halfW + 3), wx + s * (halfW + 6));
      fillRegion(g, sx0, wy, Math.min(zFace1, zFace2), sx1, wy + height - 1, Math.max(zFace1, zFace2), m.shutter);
    }
  }

  if (hoodProj > 0) {
    stampCopperDripHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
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

// Through-wall open window along X-normal walls + real glassPane + copper drip hood
function carveScholarWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, arched = true, withShutters = false, twoMullions = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xd6eef6,
}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 2, wy + height - 1, wz + halfD);
  if (arched && halfD >= 5) {
    for (const s of [-1, 1]) {
      fillRegion(g, Math.min(xIn, xOut), wy + height - 2, wz + s * (halfD - 1), Math.max(xIn, xOut), wy + height - 1, wz + s * halfD, m.quoin);
    }
  }
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.quoin);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - 1, Math.max(xWall, xFace2), wy + height + 2, wz + 1, m.trim);

  if (!isFar) {
    if (twoMullions) {
      const off = Math.max(2, Math.round(halfD * 0.42));
      fillRegion(g, xMullion, wy, wz - off, xMullion, wy + height - 1, wz - off, m.walnut);
      fillRegion(g, xMullion, wy, wz + off, xMullion, wy + height - 1, wz + off, m.walnut);
    } else {
      fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, m.walnut);
    }
    const barY = wy + Math.floor(height * 0.54);
    fillRegion(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.walnut);
  }

  const xSillOut = xWall + dirX * 3;
  fillRegion(
    g,
    Math.min(xMullion, xSillOut),
    wy - 2,
    wz - halfD - 2,
    Math.max(xMullion, xSillOut),
    wy - 1,
    wz + halfD + 2,
    m.trim
  );

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.quoin);
    if (withShutters) {
      const sz0 = Math.min(wz + s * (halfD + 3), wz + s * (halfD + 6));
      const sz1 = Math.max(wz + s * (halfD + 3), wz + s * (halfD + 6));
      fillRegion(g, Math.min(xFace1, xFace2), wy, sz0, Math.max(xFace1, xFace2), wy + height - 1, sz1, m.shutter);
    }
  }

  if (hoodProj > 0) {
    stampCopperDripHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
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

// Copper rainwater hopper head, vertical downspout, iron wall clamps & stone runoff shoe
function stampCopperDownspoutZ(g, x, zWall, dirZ, topY, m, isFar = false) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  fillRegion(g, x - 2, topY - 4, Math.min(z1, z4), x + 2, topY, Math.max(z1, z4), m.copper, MAT_METAL);
  fillRegion(g, x - 1, GRADE + 3, Math.min(z2, z3), x, topY - 5, Math.max(z2, z3), m.copper, MAT_METAL);
  if (!isFar) {
    for (const y of [GRADE + 26, GRADE + 62]) {
      fillRegion(g, x - 2, y, Math.min(z1, z3), x + 1, y + 1, Math.max(z1, z3), m.iron, MAT_METAL);
    }
  }
  fillRegion(g, x - 1, GRADE + 1, Math.min(z2, z4), x, GRADE + 3, Math.max(z2, z4), m.copperDark, MAT_METAL);
  fillRegion(g, x - 3, 0, Math.min(z1, z4 + dirZ * 2), x + 2, GRADE, Math.max(z1, z4 + dirZ * 2), m.trim);
}

function stampCopperDownspoutX(g, xWall, z, dirX, topY, m, isFar = false) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  fillRegion(g, Math.min(x1, x4), topY - 4, z - 2, Math.max(x1, x4), topY, z + 2, m.copper, MAT_METAL);
  fillRegion(g, Math.min(x2, x3), GRADE + 3, z - 1, Math.max(x2, x3), topY - 5, z, m.copper, MAT_METAL);
  if (!isFar) {
    for (const y of [GRADE + 26, GRADE + 62]) {
      fillRegion(g, Math.min(x1, x3), y, z - 2, Math.max(x1, x3), y + 1, z + 1, m.iron, MAT_METAL);
    }
  }
  fillRegion(g, Math.min(x2, x4), GRADE + 1, z - 1, Math.max(x2, x4), GRADE + 3, z, m.copperDark, MAT_METAL);
  fillRegion(g, Math.min(x1, x4 + dirX * 2), 0, z - 3, Math.max(x1, x4 + dirX * 2), GRADE, z + 2, m.trim);
}

// Clean 3-tier structural timber eave knee-brace under deep anti-rain roof overhang
function stampEaveCorbelBrace(stamp, uCenter, plateY, maxProj, m) {
  stamp(uCenter - 1, plateY - 13, 1, uCenter + 1, plateY - 9, 2, m.timber);
  stamp(uCenter - 1, plateY - 8, 1, uCenter + 1, plateY - 5, Math.min(maxProj, 4), m.walnut);
  stamp(uCenter - 1, plateY - 4, 1, uCenter + 1, plateY - 1, maxProj, m.walnut);
}

function stampBrassLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), m.iron, MAT_METAL);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.brass, MAT_METAL);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, 0xffd27a, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.iron, MAT_METAL);
}

// Pitched gable roof with deep anti-rain overhang, copper eave gutters & stepped stone gable copings
function sculptAntiRainGableRoof(g, { x0, x1, z0, z1, plate, rise, kick = 3, over = 8, m }) {
  const cz = (z0 + z1) * 0.5;
  function roofY(z) {
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - v) + kick * Math.pow(v, 4));
  }

  for (let z = z0; z <= z1; z += 1) {
    const h = roofY(z);
    fillRegion(g, x0, plate, z, x0 + 4, h - 1, z, m.vaultWall);
    fillRegion(g, x1 - 4, plate, z, x1, h - 1, z, m.wall);
  }

  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const onWallPerimeter =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (onWallPerimeter) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, x < x0 + 50 ? m.vaultWall(x, y, z) : m.wall(x, y, z));
        }
        (g.roofSeams ??= []).push([x, z, plate, Math.max(plate + 1, h)]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, m.roof(x, y, z));
      }
      if ((x === x0 || x === x1) && z >= z0 - over + 1 && z <= z1 + over - 1) {
        g.set(x, h + 1, z, m.trim(x, h + 1, z));
        g.set(x, h + 2, z, m.copper(x, h + 2, z), MAT_METAL);
      }
    }
  }

  const ridgeTop = roofY(cz);
  fillRegion(g, x0 - over, ridgeTop, Math.round(cz) - 1, x1 + over, ridgeTop + 2, Math.round(cz) + 1, m.copper, MAT_METAL);
  for (const zGutter of [z0 - over, z1 + over]) {
    const gy = roofY(zGutter);
    fillRegion(g, x0 - over, gy - 1, zGutter, x1 + over, gy + 1, zGutter, m.copper, MAT_METAL);
  }
}

function stampFrontDormer(g, cx, plate, dWall, m, panes, isFar = false) {
  const za = dWall - 17;
  const zb = dWall - 5;
  fillRegion(g, cx - 8, plate + 6, za, cx + 8, plate + 20, zb, m.wall);
  clearRegion(g, cx - 5, plate + 9, za, cx + 5, plate + 18, zb + 1);
  if (!isFar) {
    fillRegion(g, cx, plate + 9, zb, cx, plate + 18, zb, m.walnut);
    fillRegion(g, cx - 5, plate + 13, zb, cx + 5, plate + 13, zb, m.walnut);
  }
  for (let r = 0; r <= 7; r += 1) {
    fillRegion(g, cx - 10 + r, plate + 20 + r, za - 2, cx + 10 - r, plate + 21 + r, zb + 3, r === 7 ? m.copper : m.roof, r === 7 ? MAT_METAL : 1);
  }
  fillRegion(g, cx - 7, plate + 8, zb + 1, cx + 7, plate + 8, zb + 2, m.trim);
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 14.0,
      gz: zb + 0.3,
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(9 * VS).toFixed(3)],
      tint: 0xd9eff7,
    });
  }
}

// North-facing bindery skylight monitor on rear roof slope (diffuse north light, zero direct sun)
function stampNorthClerestoryMonitor(g, x0, x1, plate, cWall, m, panes, isFar = false) {
  const za = cWall + 8;
  const zb = cWall + 21;
  const cx = Math.round((x0 + x1) * 0.5);
  fillRegion(g, x0, plate + 7, za, x1, plate + 20, zb, m.vaultWall);
  clearRegion(g, x0 + 3, plate + 10, za - 1, x1 - 3, plate + 17, zb - 1);
  if (!isFar) {
    for (let mx = x0 + 7; mx <= x1 - 7; mx += 6) {
      fillRegion(g, mx, plate + 10, za, mx, plate + 17, za, m.walnut);
    }
    fillRegion(g, x0 + 3, plate + 13, za, x1 - 3, plate + 13, za, m.walnut);
  }
  fillRegion(g, x0 - 2, plate + 19, za - 4, x1 + 2, plate + 22, zb + 2, m.roofAlt);
  fillRegion(g, x0 - 2, plate + 20, za - 4, x1 + 2, plate + 21, za - 3, m.copper, MAT_METAL);
  fillRegion(g, x0 + 1, plate + 9, za - 2, x1 - 1, plate + 9, za, m.trim);
  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 14.0,
      gz: za + 0.5,
      rot: [0, 0, 0],
      size: [+(((x1 - x0 - 5) * VS)).toFixed(3), +(7.5 * VS).toFixed(3)],
      tint: 0xd4ecf5,
    });
  }
}

function computeOccupiedBoundsGrid(g) {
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
  const isFar = lod >= 1;

  const g = grid(220, 184, 180, VS);
  const m = makeMaterials(isFar);

  const a = PLAN_A; // 24
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 146
  const mid = PLAN_MID; // 98
  const plate = PLATE; // 114
  const treads = TREADS; // 24
  const stairRise = STAIR_RISE; // 2 (even-aligned for LOD0 & LOD1!)
  const stairRun = STAIR_RUN; // 3 (satisfies capsule reach=5 & maxStep=4!)
  const stairWidth = STAIR_WIDTH; // 18
  const floor = FLOOR2; // 61 (standing surface y = 62 -> +3.0m)
  const upperMeters = UPPER_METERS; // 3.0m
  const doorHalf = 15;
  const doorTopY = GRADE + 44; // 58

  const panes = [];
  const clothRaw = [];

  /* ==========================================================================
   * 1. GROUNDED DRY-PLINTH FOUNDATION & MOISTURE-BARRIER SOCLE
   * ======================================================================== */
  fillRegion(g, a - 3, 0, c - 3, b + 3, GRADE - 1, d + 3, m.plinth);
  fillRegion(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  const buildWallShell = (x0, z0, x1, z1, isVaultZone = false) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 10, z1, m.socle);
    fillRegion(g, x0, GRADE + 11, z0, x1, plate, z1, isVaultZone ? m.vaultWall : m.wall);
  };
  buildWallShell(a, c, 90, c + 4, true);
  buildWallShell(91, c, b, c + 4, false);
  buildWallShell(a, d - 4, 76, d, true);
  buildWallShell(77, d - 4, b, d, false);
  buildWallShell(a, c, a + 4, d, true);
  buildWallShell(b - 4, c, b, d, false);

  const wallF = wallFrame(g, 'front', d);
  const wallR = wallFrame(g, 'rear', c);
  const wallL = wallFrame(g, 'left', a);
  const wallE = wallFrame(g, 'right', b);

  // Continuous projecting stone moisture drip-ledge / water-table at y = 22..24 (+3 outdoors)
  wallR(a, 22, 1, b, 24, 3, m.trim);
  wallL(c, 22, 1, 86, 24, 3, m.trim);
  wallL(130, 22, 1, d, 24, 3, m.trim);
  wallF(a, 22, 1, mid - doorHalf - 7, 24, 3, m.trim);
  wallF(mid + doorHalf + 7, 22, 1, b, 24, 3, m.trim);
  wallE(c, 22, 1, 53, 24, 3, m.trim);
  wallE(115, 22, 1, d, 24, 3, m.trim);

  // 2F structural floor slab & exterior projecting belt-course (y = 59..63)
  fillRegion(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);
  wallR(a, floor - 2, 1, b, floor + 1, 3, m.trim);
  wallL(c, floor - 2, 1, 86, floor + 1, 3, m.trim);
  wallL(129, floor - 2, 1, d, floor + 1, 3, m.trim);
  wallE(c, floor - 2, 1, 53, floor + 1, 3, m.timber);
  wallE(115, floor - 2, 1, d, floor + 1, 3, m.timber);
  wallF(a, floor - 1, 1, b, floor + 2, 3, m.walnut);
  for (let x = a + 10; x <= b - 10; x += 22) {
    wallF(x - 1, floor - 5, 1, x + 1, floor - 2, 2, m.timber);
  }

  // Recessed dry-plinth ventilation arch niches with forged-iron anti-rodent grilles
  for (const vx of [41, 70, 126, 155]) {
    stampDryVentArchZ(g, vx, c, -1, m, isFar);
  }
  for (const vz of [41, 71]) {
    stampDryVentArchX(g, a, vz, -1, m, isFar);
  }
  for (const vx of [39, 64, 133, 158]) {
    stampDryVentArchZ(g, vx, d, 1, m, isFar);
  }
  for (const vz of [38, 131]) {
    stampDryVentArchX(g, b, vz, 1, m, isFar);
  }

  /* ==========================================================================
   * 2. WALKABLE 2-STORY INTERIOR: EVEN-ALIGNED STAIRCASE (LOD0 & LOD1!)
   * ======================================================================== */
  const sx = 118;
  const sz = 126;
  const stairEndZ = sz - treads * stairRun; // 126 - 72 = 54
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  // Carve stairwell opening & full vertical headroom through 2F floor (ALWAYS built in LOD0 & LOD1!)
  clearRegion(g, sx, GRADE, stairEndZ + 1, sx + stairWidth - 1, plate - 4, sz + 6);
  // Build 24 solid even-aligned treads (`rise = 2, run = 3, width = 18`) grounded to GRADE
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise; // 15, 17, ..., 61 (= floor)
    const z1 = sz - i * stairRun;               // 126, 123, ..., 57
    const z0 = z1 - stairRun + 1;               // 124, 121, ..., 55
    fillRegion(g, sx, GRADE, z0, sx + stairWidth - 1, ty, z1, m.plank);
    // Brass nosing accent strip along front edge of each tread
    fillRegion(g, sx, ty, z1, sx + stairWidth - 1, ty, z1, m.brass, MAT_METAL);
  }
  // 2F stairwell walnut safety guardrails strictly OUTSIDE the 18-cell tread width & clear of top exit (z <= 54)
  fillRegion(g, sx - 1, floor + 1, stairEndZ + 1, sx - 1, floor + 13, sz + 1, m.walnut);
  fillRegion(g, sx + stairWidth, floor + 1, stairEndZ + 1, sx + stairWidth, floor + 13, sz + 1, m.walnut);
  fillRegion(g, sx - 1, floor + 1, sz + 1, sx + stairWidth, floor + 13, sz + 2, m.walnut);

  // Interior archival vault partition wall with wide open arched passage
  const partX = 72;
  fillRegion(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.vaultWall);
  clearRegion(g, partX, GRADE, 58, partX + 2, GRADE + 38, 84);
  fillRegion(g, partX - 1, GRADE + 39, 56, partX + 3, GRADE + 42, 86, m.walnut);

  /* ==========================================================================
   * 3. NORTH / REAR ELEVATION (`rear` z = c): SHADED CLERESTORY & STEPPED VAULT
   * ======================================================================== */
  const rearPiers = [27, 56, 84, 112, 141, 169];
  for (const px of rearPiers) {
    fillRegion(g, px - 4, 0, c - 6, px + 4, GRADE - 1, c - 1, m.plinth);
    steppedPier(wallR, { center: px, base: GRADE, spring: 50, half: 3, stone: m.quoin, trim: m.trim });
    wallR(px - 3, 51, 1, px + 3, 54, 4, m.trim);
    wallR(px - 2, 55, 1, px + 2, 101, 3, m.quoin);
    stampEaveCorbelBrace(wallR, px, plate, 7, m);
  }

  // Central-North Archival Warm-Air Drying Hearth & Brick Chimney Stack (x = 90..106, centered at 98)
  const hx = 98;
  fillRegion(g, hx - 9, 0, c - 6, hx + 9, GRADE - 1, c + 12, m.plinth);
  fillRegion(g, hx - 9, GRADE, c + 1, hx + 9, floor - 1, c + 10, m.brick);
  clearRegion(g, hx - 5, GRADE + 2, c + 4, hx + 5, GRADE + 14, c + 10);
  fillRegion(g, hx - 4, GRADE + 2, c + 5, hx + 4, GRADE + 4, c + 8, 0xff6e28, MAT_LAMP);
  fillRegion(g, hx - 10, GRADE + 15, c + 3, hx + 10, GRADE + 17, c + 11, m.trim);
  fillRegion(g, hx - 6, floor, c + 1, hx + 6, plate + 42, c + 7, m.brick);
  wallR(hx - 8, GRADE, 1, hx + 8, 30, 5, m.quoin);
  wallR(hx - 7, 31, 1, hx + 7, 68, 4, m.brick);
  wallR(hx - 6, 69, 1, hx + 6, plate + 42, 4, m.brick);
  for (const cy of [30, 48, 68, 88, 106]) {
    wallR(hx - 8, cy, 1, hx + 8, cy + 2, 5, m.trim);
  }
  clearRegion(g, hx - 3, 35, c - 4, hx + 3, 45, c - 3);
  clearRegion(g, hx - 3, 74, c - 4, hx + 3, 85, c - 3);
  wallR(hx - 4, 95, 5, hx + 4, 96, 5, m.iron, MAT_METAL);
  fillRegion(g, hx - 8, plate + 41, c - 6, hx + 8, plate + 43, c + 8, m.trim);
  fillRegion(g, hx - 9, plate + 46, c - 7, hx + 9, plate + 48, c + 9, m.copper, MAT_METAL);
  for (const sxOff of [-6, 6]) {
    for (const szOff of [c - 5, c + 7]) {
      fillRegion(g, hx + sxOff, plate + 44, szOff, hx + sxOff + 1, plate + 45, szOff + 1, m.iron, MAT_METAL);
    }
  }

  // 4 Shaded North Clerestory Bays (x = 41, 70, 126, 155)
  for (const bx of [41, 70, 126, 155]) {
    clearRegion(g, bx - 7, 28, c, bx + 7, 42, c + 1);
    if (!isFar) fillRegion(g, bx - 2, 35, c + 1, bx + 2, 35, c + 1, m.iron, MAT_METAL);

    carveScholarWindowZ(g, {
      wx: bx,
      wy: 46,
      zWall: c,
      dirZ: -1,
      halfW: 6,
      height: 10,
      arched: false,
      twoMullions: true,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd4edf7,
    });

    clearRegion(g, bx - 7, 74, c, bx + 7, 84, c + 1);

    carveScholarWindowZ(g, {
      wx: bx,
      wy: 90,
      zWall: c,
      dirZ: -1,
      halfW: 7,
      height: 12,
      arched: false,
      twoMullions: true,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd4edf7,
    });
  }

  stampCopperDownspoutZ(g, 51, c, -1, plate - 4, m, isFar);
  stampCopperDownspoutZ(g, 146, c, -1, plate - 4, m, isFar);

  /* ==========================================================================
   * 4. WEST / LEFT ELEVATION (`left` x = a): VAULT & BOOK-CRATE LOADING PORTAL
   * ======================================================================== */
  for (const pz of [27, 56, 85, 129, 143]) {
    fillRegion(g, a - 6, 0, pz - 4, a - 1, GRADE - 1, pz + 4, m.plinth);
    steppedPier(wallL, { center: pz, base: GRADE, spring: 50, half: 3, stone: m.quoin, trim: m.trim });
    wallL(pz - 3, 51, 1, pz + 3, 54, 4, m.trim);
    wallL(pz - 2, 55, 1, pz + 2, 101, 3, m.quoin);
    stampEaveCorbelBrace(wallL, pz, plate, 7, m);
  }

  for (const vz of [41, 71]) {
    clearRegion(g, a, 28, vz - 7, a + 1, 42, vz + 7);
    if (!isFar) fillRegion(g, a + 1, 35, vz - 2, a + 1, 35, vz + 2, m.iron, MAT_METAL);

    carveScholarWindowX(g, {
      xWall: a,
      wy: 46,
      wz: vz,
      dirX: -1,
      halfD: 5,
      height: 10,
      arched: false,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd0eaf4,
    });

    clearRegion(g, a, 74, vz - 6, a + 1, 84, vz + 6);

    carveScholarWindowX(g, {
      xWall: a,
      wy: 90,
      wz: vz,
      dirX: -1,
      halfD: 6,
      height: 12,
      arched: false,
      twoMullions: true,
      hoodProj: 5,
      isFar,
      m,
      panes,
      tint: 0xd0eaf4,
    });
  }
  stampCopperDownspoutX(g, a, 80, -1, plate - 4, m, isFar);

  // South-West Elevated Book-Crate Loading Portal, Dry Unloading Dock, Deep Rain Canopy & 2F Hoist
  fillRegion(g, 10, 0, 88, a - 1, 16, 127, m.plinth);
  fillRegion(g, 10, 17, 88, a - 1, 18, 127, m.plank);
  fillRegion(g, 10, 15, 88, 11, 18, 127, m.trim);
  for (const bz of [91, 108, 124]) {
    fillRegion(g, 9, 12, bz - 1, 10, 20, bz + 1, m.walnut);
  }
  for (const vz of [98, 117]) {
    clearRegion(g, 10, 6, vz - 4, 14, 14, vz + 4);
    if (!isFar) fillRegion(g, 13, 10, vz - 4, 13, 10, vz + 4, m.iron, MAT_METAL);
  }
  for (let s = 0; s < 4; s += 1) {
    const zStep0 = 128 + s * 3;
    fillRegion(g, 12, 0, zStep0, a - 1, GRADE + 3 - s, zStep0 + 2, m.cobble);
  }

  // Double Copper-Bound Iron-Strapped Walnut Book-Crate Loading Doors
  fillRegion(g, a - 3, 19, 94, a, 58, 97, m.quoin);
  fillRegion(g, a - 3, 19, 119, a, 58, 122, m.quoin);
  archRing(wallL, { center: 108, spring: 49, radius: 10, thickness: 4, depth: 4, stone: m.quoin, joint: 0x5c5863, key: m.trim });
  clearRegion(g, a - 1, 19, 98, a + 1, 53, 118);
  fillRegion(g, a + 2, 19, 98, a + 4, 54, 118, m.walnut);
  fillRegion(g, a + 1, 19, 98, a + 1, 23, 118, m.copperDark, MAT_METAL);
  fillRegion(g, a + 1, 19, 108, a + 1, 53, 108, m.timber);
  if (!isFar) {
    for (const hy of [27, 38, 48]) {
      fillRegion(g, a + 1, hy, 98, a + 1, hy + 1, 105, m.iron, MAT_METAL);
      fillRegion(g, a + 1, hy, 111, a + 1, hy + 1, 118, m.iron, MAT_METAL);
    }
  }
  stampBrassLantern(g, a - 4, 44, 92, a - 1, 92, m);

  // Deep Braced Anti-Rain Slate & Copper Loading Canopy
  for (const bz of [91, 125]) {
    fillRegion(g, 14, 52, bz - 1, a - 1, 55, bz + 1, m.walnut);
    fillRegion(g, 10, 56, bz - 1, 17, 61, bz + 1, m.walnut);
  }
  fillRegion(g, 9, 62, 88, 11, 64, 128, m.copper, MAT_METAL);
  fillRegion(g, 12, 64, 88, 17, 67, 128, m.roof);
  fillRegion(g, 18, 67, 88, a - 1, 70, 128, m.roof);

  // 2F Book-Crate Hoist Hatch & Cantilevered Oak Pulley Beam
  fillRegion(g, a - 3, 74, 99, a + 2, 75, 117, m.walnut);
  clearRegion(g, a, 76, 102, a + 1, 96, 114);
  fillRegion(g, a + 2, 76, 102, a + 4, 96, 114, m.plank);
  fillRegion(g, a + 1, 76, 108, a + 1, 96, 108, m.walnut);
  fillRegion(g, a - 2, 76, 97, a - 1, 96, 101, m.shutter);
  fillRegion(g, a - 2, 76, 115, a - 1, 96, 119, m.shutter);
  fillRegion(g, a - 2, 97, 100, a, 99, 116, m.trim);
  fillRegion(g, 8, 102, 107, a + 4, 105, 109, m.walnut);
  fillRegion(g, 9, 106, 108, a, 106, 108, m.iron, MAT_METAL);
  fillRegion(g, 10, 98, 107, 13, 101, 109, m.iron, MAT_METAL);
  fillRegion(g, 11, 79, 108, 11, 98, 108, m.iron, MAT_METAL);
  fillRegion(g, 10, 78, 108, 12, 79, 108, m.brass, MAT_METAL);

  // SW Service Bay (z = 136)
  wallL(133, 30, 1, 139, 44, 2, m.trim);
  clearRegion(g, a, 33, 135, a, 41, 137);
  carveScholarWindowX(g, {
    xWall: a,
    wy: 77,
    wz: 136,
    dirX: -1,
    halfD: 4,
    height: 14,
    arched: true,
    hoodProj: 4,
    isFar,
    m,
    panes,
    tint: 0xd9eff7,
  });

  /* ==========================================================================
   * 5. EAST / RIGHT ELEVATION (`right` x = b): OCTAGONAL SCRIPTORIUM ORIEL
   * ======================================================================== */
  for (const pz of [27, 52, 116, 143]) {
    fillRegion(g, b + 1, 0, pz - 4, b + 5, GRADE - 1, pz + 4, m.plinth);
    steppedPier(wallE, { center: pz, base: GRADE, spring: 50, half: 3, stone: m.quoin, trim: m.trim });
    wallE(pz - 2, 51, 1, pz + 2, 101, 3, m.quoin);
    stampEaveCorbelBrace(wallE, pz, plate, 7, m);
  }

  for (const wz of [39, 130]) {
    carveScholarWindowX(g, {
      xWall: b,
      wy: 29,
      wz,
      dirX: 1,
      halfD: 5,
      height: 21,
      arched: true,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf2f9,
    });
    carveScholarWindowX(g, {
      xWall: b,
      wy: 75,
      wz,
      dirX: 1,
      halfD: 5,
      height: 20,
      arched: true,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf2f9,
    });
  }
  stampCopperDownspoutX(g, b, 31, 1, plate - 4, m, isFar);

  // Walk-through interior archways into Octagonal Scriptorium Turret
  clearRegion(g, b - 5, GRADE, 70, b + 1, GRADE + 38, 98);
  clearRegion(g, b - 5, floor + 1, 70, b + 1, 102, 98);

  const ox0 = b + 1; // 173
  const ox1 = 206;
  const oz0 = 54;
  const oz1 = 114;
  const ocx = 188;
  const ocz = 84;

  // Grounded octagonal plinth & projecting water-table corbel molding (y = 0..24)
  for (let y = 0; y <= 24; y += 1) {
    const pad = y < GRADE ? 2 : (y >= 22 ? 2 : 0);
    for (let z = oz0 - 2; z <= oz1 + 2; z += 1) {
      for (let x = ox0; x <= ox1 + 2; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx <= 18 + pad && dz <= 30 + pad && dx + dz <= 35 + pad) {
          const colFn = y < GRADE ? m.plinth : (y >= 22 ? m.trim : m.socle);
          g.set(x, y, z, colFn(x, y, z));
        }
      }
    }
  }
  stampDryVentArchX(g, 206, 76, 1, m, isFar);
  stampDryVentArchX(g, 206, 92, 1, m, isFar);

  // 1F & 2F Octagonal Scriptorium floors and slender walnut-and-ashlar glazed walls (y = 25..112)
  for (let y = GRADE - 1; y <= 112; y += 1) {
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx <= 18 && dz <= 30 && dx + dz <= 35) {
          const isOuter = dx >= 15 || dz >= 27 || dx + dz >= 32;
          if (y === GRADE - 1 || y === floor - 1 || y === floor) {
            g.set(x, y, z, m.floor2(x, y, z));
          } else if (y >= 25 && isOuter) {
            const isFrieze = y >= floor - 3 && y <= floor + 3;
            const colFn = isFrieze ? m.walnut : (y >= 108 ? m.walnut : m.quoin);
            g.set(x, y, z, colFn(x, y, z));
          }
        }
      }
    }
  }
  for (const [yLo, yHi, pad, colFn] of [
    [floor - 2, floor + 1, 2, m.trim],
    [109, 112, 2, m.walnut],
  ]) {
    for (let y = yLo; y <= yHi; y += 1) {
      for (let z = oz0 - pad; z <= oz1 + pad; z += 1) {
        for (let x = ox0; x <= ox1 + pad; x += 1) {
          const dx = Math.max(0, x - ocx);
          const dz = Math.abs(z - ocz);
          const dSum = dx + dz;
          if (dx <= 18 + pad && dz <= 30 + pad && dSum <= 35 + pad && (dx > 18 || dz > 30 || dSum > 35)) {
            g.set(x, y, z, colFn(x, y, z));
          }
        }
      }
    }
  }

  // Tall Triple-Lancet Glazed Reading Windows on Turret East Front Facet
  for (const [wy, wh] of [[28, 28], [74, 27]]) {
    clearRegion(g, 201, wy, 74, 208, wy + wh - 1, 94);
    if (!isFar) {
      for (const mz of [80, 88]) {
        fillRegion(g, 204, wy, mz, 205, wy + wh - 1, mz, m.walnut);
      }
      for (const ty of [wy + Math.floor(wh * 0.36), wy + Math.floor(wh * 0.72)]) {
        fillRegion(g, 204, ty, 74, 205, ty, 94, m.walnut);
      }
    }
    fillRegion(g, 204, wy - 2, 72, 208, wy - 1, 96, m.trim);
    stampCopperDripHoodX(g, 206, wy + wh, 84, 1, 11, 3, m);
    panes.push({
      gx: 204.6,
      gy: wy + wh * 0.5,
      gz: 84.5,
      rot: [0, 1.570796, 0],
      size: [+(20.5 * VS).toFixed(3), +((wh - 0.5) * VS).toFixed(3)],
      tint: 0xe0f5fc,
    });
  }

  // Turret North Return (z = 54) & South Return (z = 114) Glazed Lancet Windows
  for (const [zRet, dirZ] of [[oz0, -1], [oz1, 1]]) {
    for (const [wy, wh] of [[30, 23], [76, 22]]) {
      carveScholarWindowZ(g, {
        wx: 183,
        wy,
        zWall: zRet,
        dirZ,
        halfW: 4,
        height: wh,
        arched: true,
        hoodProj: 3,
        isFar,
        m,
        panes,
        tint: 0xdcf3fb,
      });
    }
  }

  // Steep Octagonal Slate Spire with Copper Drip Eave & Brass Astrolabe-Quill Finial
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const rx = Math.max(1, Math.round(21 * (1 - t)));
    const rz = Math.max(1, Math.round(32 * (1 - t)));
    const rSum = Math.max(2, Math.round(38 * (1 - t)));
    const y = 113 + s;
    const isCopperBand = s <= 1 || (s >= 33 && s <= 35);
    const isBrassTip = s > 35;
    const mat = isCopperBand || isBrassTip ? MAT_METAL : 1;
    const colFn = isBrassTip ? m.brass : (isCopperBand ? m.copper : m.roof);
    for (let z = ocz - rz; z <= ocz + rz; z += 1) {
      for (let x = ox0 - 2; x <= ocx + rx; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx <= rx && dz <= rz && dx + dz <= rSum) {
          g.set(x, y, z, colFn(x, y, z), mat);
        }
      }
    }
  }
  fillRegion(g, ocx, 153, ocz, ocx, 163, ocz, m.brass, MAT_METAL);
  fillRegion(g, ocx - 2, 157, ocz, ocx + 2, 159, ocz, m.brass, MAT_METAL);
  fillRegion(g, ocx, 158, ocz - 3, ocx, 160, ocz + 2, m.copper, MAT_METAL);

  /* ==========================================================================
   * 6. SOUTH / FRONT STREET ELEVATION (`front` z = d): ASYMMETRIC SCHOLAR PORCH
   * ======================================================================== */
  for (const px of [27, 52, 78, 118, 146, 169]) {
    fillRegion(g, px - 4, 0, d + 1, px + 4, GRADE - 1, d + 6, m.plinth);
    steppedPier(wallF, { center: px, base: GRADE, spring: 52, half: 3, stone: m.quoin, trim: m.trim });
    wallF(px - 2, 53, 1, px + 2, 101, 2, m.walnut);
    stampEaveCorbelBrace(wallF, px, plate, 7, m);
  }

  fillRegion(g, 75, 0, d - 6, 121, GRADE - 1, d + 13, m.cobble);
  fillRegion(g, 77, 0, d + 14, 119, GRADE - 3, d + 15, m.trim);
  fillRegion(g, 79, 0, d + 16, 117, GRADE - 6, d + 17, m.trim);

  for (const px of [78, 118]) {
    fillRegion(g, px - 2, GRADE, d + 10, px + 2, GRADE + 6, d + 13, m.quoin);
    fillRegion(g, px - 1, GRADE + 7, d + 10, px + 1, doorTopY + 3, d + 12, m.walnut);
    fillRegion(g, px - 1, doorTopY - 4, d + 4, px + 1, doorTopY, d + 9, m.walnut);
  }
  fillRegion(g, 73, doorTopY + 1, d + 1, 123, doorTopY + 3, d + 16, m.roofAlt);
  fillRegion(g, 79, doorTopY + 4, d + 1, 117, doorTopY + 6, d + 15, m.roof);
  fillRegion(g, 87, doorTopY + 7, d + 1, 109, doorTopY + 9, d + 14, m.roof);
  fillRegion(g, 95, doorTopY + 10, d + 1, 101, doorTopY + 11, d + 14, m.copper, MAT_METAL);
  fillRegion(g, 73, doorTopY + 2, d + 15, 123, doorTopY + 3, d + 16, m.copper, MAT_METAL);

  // Asymmetric West Front Wing: 1F high-silled cataloguing window + night-return book-drop & bench
  carveScholarWindowZ(g, {
    wx: 39,
    wy: 34,
    zWall: d,
    dirZ: 1,
    halfW: 6,
    height: 19,
    arched: true,
    withShutters: true,
    hoodProj: 4,
    isFar,
    m,
    panes,
    tint: 0xd9eff7,
  });
  clearRegion(g, 60, 29, d - 1, 68, 46, d);
  wallF(58, 28, 1, 70, 47, 2, m.quoin);
  clearRegion(g, 60, 29, d + 1, 68, 46, d + 2);
  fillRegion(g, 61, 32, d - 1, 67, 34, d - 1, m.brass, MAT_METAL);
  fillRegion(g, 61, 37, d - 1, 67, 44, d - 1, m.parchment);
  wallF(58, 26, 1, 70, 27, 4, m.trim);
  stampCopperDripHoodZ(g, 64, 48, d, 1, 7, 5, m);
  stampBrassLantern(g, 64, 45, d + 3, 64, d, m);
  fillRegion(g, 58, GRADE, d + 3, 60, GRADE + 5, d + 7, m.quoin);
  fillRegion(g, 68, GRADE, d + 3, 70, GRADE + 5, d + 7, m.quoin);
  fillRegion(g, 57, GRADE + 6, d + 2, 71, GRADE + 7, d + 8, m.plank);

  // Asymmetric East Front Wing: Twin tall 1F arched reading-room windows + guild signboard & banner
  for (const wx of [133, 158]) {
    carveScholarWindowZ(g, {
      wx,
      wy: 28,
      zWall: d,
      dirZ: 1,
      halfW: 6,
      height: 24,
      arched: true,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf3fb,
    });
  }
  fillRegion(g, 122, 51, d + 1, 123, 53, d + 15, m.iron, MAT_METAL);
  fillRegion(g, 122, 47, d + 1, 123, 50, d + 4, m.iron, MAT_METAL);
  fillRegion(g, 122, 40, d + 4, 123, 49, d + 12, m.walnut);
  fillRegion(g, 122, 42, d + 6, 123, 47, d + 10, m.brass, MAT_METAL);
  clothRaw.push({
    gx: 122.5,
    gy: 35.0,
    gz: d + 14.2,
    rot: [0, 1.570796, 0],
    size: [0.48, 1.45],
    tint: 0x6e2b3e,
    pin: 'top',
    amplitude: 0.06,
  });
  stampBrassLantern(g, 77, 42, d + 14, 78, d + 12, m);

  // 2F Front Elevation: Cantilevered Rare-Folio Study Oriel above Porch + 4 flanking 2F windows
  for (const bx of [90, 106]) {
    wallF(bx - 1, 69, 1, bx + 1, 74, 4, m.walnut);
  }
  wallF(88, 74, 1, 108, 101, 4, m.walnut);
  clearRegion(g, 91, 77, d - 5, 105, 98, d + 5);
  if (!isFar) {
    fillRegion(g, 95, 77, d + 3, 95, 98, d + 4, m.walnut);
    fillRegion(g, 101, 77, d + 3, 101, 98, d + 4, m.walnut);
    fillRegion(g, 91, 88, d + 3, 105, 88, d + 4, m.walnut);
  }
  wallF(87, 75, 1, 109, 76, 5, m.trim);
  stampCopperDripHoodZ(g, mid, 101, d + 3, 1, 10, 3, m);
  panes.push({
    gx: mid + 0.5,
    gy: 87.5,
    gz: d + 3.5,
    rot: [0, 0, 0],
    size: [+(14.5 * VS).toFixed(3), +(21 * VS).toFixed(3)],
    tint: 0xe0f5fc,
  });

  for (const wx of [39, 64, 133, 158]) {
    carveScholarWindowZ(g, {
      wx,
      wy: 76,
      zWall: d,
      dirZ: 1,
      halfW: 6,
      height: 21,
      arched: true,
      withShutters: wx < mid,
      hoodProj: 4,
      isFar,
      m,
      panes,
      tint: 0xdcf3fb,
    });
  }

  stampCopperDownspoutZ(g, 31, d, 1, plate - 4, m, isFar);
  stampCopperDownspoutZ(g, 165, d, 1, plate - 4, m, isFar);

  /* ==========================================================================
   * 7. DEEP ANTI-RAIN ROOF, NORTH CLERESTORY MONITOR, DORMERS & EAVE LOCK
   * ======================================================================== */
  sculptAntiRainGableRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 36,
    kick: 3,
    over: 8,
    m,
  });

  stampFrontDormer(g, 56, plate, d, m, panes, isFar);
  stampFrontDormer(g, 140, plate, d, m, panes, isFar);
  stampNorthClerestoryMonitor(g, 122, 148, plate, c, m, panes, isFar);

  /* ==========================================================================
   * 8. MANDATORY CLEARANCE & WATERTIGHT EAVE ENFORCEMENT BEFORE FINALIZE
   * ======================================================================== */
  for (let x = a; x <= b; x += 1) {
    for (const zEdge of [c, d]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(x, y, zEdge)) g.set(x, y, zEdge, m.walnut(x, y, zEdge));
      }
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (const xEdge of [a, b]) {
      for (let y = plate - 2; y <= plate + 1; y += 1) {
        if (!g.get(xEdge, y, z)) g.set(xEdge, y, z, m.walnut(xEdge, y, z));
      }
    }
  }

  // Re-clear front scholar portal cleanly
  fillRegion(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.cobble);
  clearRegion(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 18);

  // Re-verify full >= 40-cell headroom above every stair tread, 1F approach, and 2F exit (BOTH LOD0 & LOD1!)
  clearRegion(g, sx, GRADE, sz + 1, sx + stairWidth - 1, floor - 2, sz + 12);
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const z1 = sz - i * stairRun;
    const z0 = z1 - stairRun + 1;
    clearRegion(g, sx, ty + 1, z0, sx + stairWidth - 1, plate - 4, z1);
  }
  clearRegion(g, sx, floor + 1, stairEndZ - 12, sx + stairWidth - 1, plate - 4, stairEndZ);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const occ = computeOccupiedBoundsGrid(g);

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
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects1F = Object.freeze([
    Object.freeze({ x: lx(39.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(133.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(158.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(41.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(126.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const winRects2F = Object.freeze([
    Object.freeze({ x: lx(mid + 0.5), z: lz(d + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(39.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(158.5), z: lz(d - 1), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(41.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(155.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'antiquarian_scriptorium_and_vault_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects1F,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'archival_bindery_and_reading_loft_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects2F,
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
        tint: p.tint ?? 0xd8eff6,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? +(idx * 0.73).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: a + 22, z: c + 16, tag: 'shaded_north_vellum_folio_stacks', reservedOnly: true }),
      Object.freeze({ floor: 0, x: 190, z: 84, tag: 'octagonal_oriel_folio_lectern', reservedOnly: true }),
      Object.freeze({ floor: 1, x: a + 24, z: c + 18, tag: 'clerestory_archival_bindery_bench', reservedOnly: true }),
      Object.freeze({ floor: 1, x: 188, z: 84, tag: 'upper_scriptorium_reading_desk', reservedOnly: true }),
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
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.625,10.25,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.929,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.512,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.929,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.512,"z":0,"hx":2.7005,"hz":3.525,"floorY":0,"ceiling":3.92},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.7205,"z":0,"hx":2.492,"hz":3.525,"floorY":0,"ceiling":3.92},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.512,"z":0,"hx":2.7005,"hz":3.525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.7205,"z":0,"hx":2.492,"hz":3.525,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-0.8917,0,0],[1.2253,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-0.8917,4.1,0],[1.2253,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.512,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.7205,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.512,4.1,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.7205,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.929,"z":0,"hx":2.2835,"hz":3.525,"floorY":0,"ceiling":3.92},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.3035,"z":0,"hx":2.909,"hz":3.525,"floorY":0,"ceiling":3.92},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.929,"z":0,"hx":2.2835,"hz":3.525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.3035,"z":0,"hx":2.909,"hz":3.525,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-1.5589,0,0],[0.5581,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-1.5589,4.1,0],[0.5581,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.929,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.3035,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.929,4.1,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.3035,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.375},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1362,"y":0.9,"z":0.145},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1362,"y":0.9,"z":-0.555},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1362,"y":0.9,"z":0.145},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3256,"y":0,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":1.3256,"y":0,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":1.3256,"y":0,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.475]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1362,0.9,-0.555]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3256,0,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
