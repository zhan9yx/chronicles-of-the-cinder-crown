/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la10_heated_stone_stables.js
 * Session 4 LA10 Batch A Seat 3 Dedicated Mastercraft Architecture Module:
 * `c9_cap_fg_heated_stone_stables` (Heated-Wall Frostmane Stables Yard / 暖壁驯马院)
 *
 * Frostgate Northern Capital Tectonic Systems:
 *  1. Grounded Northern Granite Plinth (`GRADE = 14`, `minY = -0.875m`): solid frost-heave stone
 *     foundation with projecting drip-ledge, ventilation arches, and stepped corner buttresses.
 *  2. Warm-Wall Geothermal Hearth & Real Unobstructed Through-Flue: thick masonry chimney breast
 *     on the north (`rear`) facade with an interior 1F hearth firebox and a continuous hollow
 *     vertical flue shaft rising straight through the 2F hayloft and exiting cleanly out the
 *     stone-crowned ridge chimney cap.
 *  3. Frostmane Double-Leaf Stable Arch Portal & Hayloft Hoist: wide arched main entrance
 *     (`2.75m x 3.50m`) with `archRing` voussoirs, stepped stone flank piers, swung iron-strapped
 *     double stable doors, forged-iron eave lanterns, 2F hayloft loading hatch, and cantilevered
 *     larch pulley beam with iron chain.
 *  4. Steep Double-Pitched Frostgate Slate Roof & Dormers: frost-dusted slate roof with deep
 *     overhanging eaves on 3-tier larch knee-braces, stepped stone gable copings, and glazed
 *     hayloft dormers with real `glassPanes`.
 *  5. Walkable Two-Story Interior & Flank Tack/Trough Yards: unobstructed 1F frostmane aisle and
 *     warm-wall side chamber, timber staircase rising to the 2F hayloft, west tack-drying rack
 *     with Frostgate stable banners (`clothParts`), and east heated stone watering trough.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_fg_heated_stone_stables';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid granite plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 20;
const PLAN_B = 164;
const PLAN_C = 22;
const PLAN_D = 122;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 92
const FLOOR2 = 62; // 1F clear height = 48 cells (3.00m)
const PLATE = 104; // 2F clear height = 42 cells (2.625m)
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
  name: '暖壁驯马院',
  nameEn: 'Heated-Wall Frostmane Stables Yard',
  capitalKey: 'frostgate',
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2: FLOOR2,
  plate: PLATE,
  treads: TREADS,
  span: Object.freeze([188, 160, 148]),
  minY: ORIGIN_Y,
  doorW: 44 * VS, // 2.75m
  doorH: 56 * VS, // 3.50m
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, +((FLOOR2 - GRADE) * VS).toFixed(4)]),
  rooms: Object.freeze([
    'frostmane_central_stable_aisle_1f',
    'geothermal_warm_wall_hearth_bay_1f',
    'saddlery_and_tack_alcove_1f',
    'timber_hayloft_and_hoist_deck_2f',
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
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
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

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 18) + Math.floor(x / 20) + Math.floor(z / 20)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 20) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x3a404b), // granite_plinth
    socle: paint('ashlar', 0x525a68), // dressed_socle
    wall: paint('ashlar', 0x747e8c), // northern_granite_wall
    quoin: paint('ashlar', 0x9ca4b0), // carved_quoin
    trim: paint('ashlar', 0xb6bcc4), // stone_coping_trim
    frostRidge: paint('plaster', 0xcfdbe6), // snow_frost_cap
    timber: paint('timber', 0x3b2618), // charred_larch_beam
    larch: paint('timber', 0x563924), // structural_larch
    plank: paint('timber', 0x785235), // sawn_timber_plank
    floor1: paint('ashlar', 0x5c626d), // stable_flagstone
    floor2: paint('timber', 0x6e4b30), // hayloft_plank_floor
    roof: paint('tile', 0x283444), // slate_roof_tile
    roofAlt: paint('tile', 0x1f2937), // dark_slate_tile
    shutter: paint('timber', 0x27404e), // painted_timber_shutter
    hearthBrick: paint('ashlar', 0x7c3d2d), // hearth_fire_brick
    soot: paint('ashlar', 0x241e1d), // chimney_soot_stone
    hay: paint('thatch', 0xc5a24a), // dry_hay_thatch
    iron: paint('metal', 0x2f353d), // forged_iron
    brass: paint('metal', 0xc49542), // cast_brass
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

function stampSteppedButtressZ(g, cx, zWall, dirZ, yTop, m) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;
  // Grounded stone footing to y = 0
  fillRegion(g, cx - 4, 0, Math.min(z1, z4), cx + 4, GRADE + 10, Math.max(z1, z4), m.plinth);
  fillRegion(g, cx - 4, GRADE + 11, Math.min(z1, z4), cx + 4, GRADE + 12, Math.max(z1, z4), m.trim);
  // Lower tapered shaft
  fillRegion(g, cx - 3, GRADE + 13, Math.min(z1, z3), cx + 3, FLOOR2 - 2, Math.max(z1, z3), m.quoin);
  fillRegion(g, cx - 4, FLOOR2 - 1, Math.min(z1, z4), cx + 4, FLOOR2 + 1, Math.max(z1, z4), m.trim);
  // Upper pilaster shaft
  fillRegion(g, cx - 3, FLOOR2 + 2, Math.min(z1, z2), cx + 3, yTop - 3, Math.max(z1, z2), m.quoin);
  fillRegion(g, cx - 4, yTop - 2, Math.min(z1, z3), cx + 4, yTop, Math.max(z1, z3), m.trim);
}

function stampSteppedButtressX(g, xWall, cz, dirX, yTop, m) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;
  fillRegion(g, Math.min(x1, x4), 0, cz - 4, Math.max(x1, x4), GRADE + 10, cz + 4, m.plinth);
  fillRegion(g, Math.min(x1, x4), GRADE + 11, cz - 4, Math.max(x1, x4), GRADE + 12, cz + 4, m.trim);
  fillRegion(g, Math.min(x1, x3), GRADE + 13, cz - 3, Math.max(x1, x3), FLOOR2 - 2, cz + 3, m.quoin);
  fillRegion(g, Math.min(x1, x4), FLOOR2 - 1, cz - 4, Math.max(x1, x4), FLOOR2 + 1, cz + 4, m.trim);
  fillRegion(g, Math.min(x1, x2), FLOOR2 + 2, cz - 3, Math.max(x1, x2), yTop - 3, cz + 3, m.quoin);
  fillRegion(g, Math.min(x1, x3), yTop - 2, cz - 4, Math.max(x1, x3), yTop, cz + 4, m.trim);
}

function stampSlateDripHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), m.timber);
  }
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), m.roof);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.roofAlt);
}

function stampSlateDripHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, m.timber);
  }
  fillRegion(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, m.roof);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.roofAlt);
}

function carveStableWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, withShutters = false, withGrille = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xdbeaf4,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace1 = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);
  // Arched stone lintel + keystone
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.quoin);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.trim);

  // Projecting stone sill
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zSillOut), wx + halfW + 2, wy - 1, Math.max(zMullion, zSillOut), m.trim);

  // Stone jambs & optional shutters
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

  // Timber mullions or forged iron stable bars (skipped on LOD1)
  if (!isFar) {
    const barMat = withGrille ? MAT_METAL : 1;
    const barCol = withGrille ? m.iron : m.larch;
    fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, barCol, barMat);
    if (halfW >= 5) {
      const off = Math.round(halfW * 0.5);
      fillRegion(g, wx - off, wy, zMullion, wx - off, wy + height - 1, zMullion, barCol, barMat);
      fillRegion(g, wx + off, wy, zMullion, wx + off, wy + height - 1, zMullion, barCol, barMat);
    }
    const midY = wy + Math.floor(height * 0.5);
    fillRegion(g, wx - halfW, midY, zMullion, wx + halfW, midY, zMullion, barCol, barMat);
  }

  if (hoodProj > 0) {
    stampSlateDripHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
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

function carveStableWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, withShutters = false, withGrille = false,
  hoodProj = 4, isFar = false, m, panes, tint = 0xdbeaf4,
}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace1 = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 1, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.quoin);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.trim);

  fillRegion(g, Math.min(xMullion, xSillOut), wy - 2, wz - halfD - 2, Math.max(xMullion, xSillOut), wy - 1, wz + halfD + 2, m.trim);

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

  if (!isFar) {
    const barMat = withGrille ? MAT_METAL : 1;
    const barCol = withGrille ? m.iron : m.larch;
    fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, barCol, barMat);
    if (halfD >= 5) {
      const off = Math.round(halfD * 0.5);
      fillRegion(g, xMullion, wy, wz - off, xMullion, wy + height - 1, wz - off, barCol, barMat);
      fillRegion(g, xMullion, wy, wz + off, xMullion, wy + height - 1, wz + off, barCol, barMat);
    }
    const midY = wy + Math.floor(height * 0.5);
    fillRegion(g, xMullion, midY, wz - halfD, xMullion, midY, wz + halfD, barCol, barMat);
  }

  if (hoodProj > 0) {
    stampSlateDripHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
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
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.iron, MAT_METAL);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, 0xffc966, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.iron, MAT_METAL);
}

function stampEaveCorbel(stamp, uCenter, plateY, maxProj, m) {
  stamp(uCenter - 1, plateY - 11, 1, uCenter + 1, plateY - 8, 2, m.timber);
  stamp(uCenter - 1, plateY - 7, 1, uCenter + 1, plateY - 4, Math.min(maxProj, 4), m.larch);
  stamp(uCenter - 1, plateY - 3, 1, uCenter + 1, plateY - 1, maxProj, m.larch);
}

function stampDoublePitchSlateRoof(g, { x0, x1, z0, z1, plate, rise, kick = 4, over = 7, m }) {
  const cz = (z0 + z1) * 0.5;
  function roofY(z) {
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    // Double-pitched Frostgate snow-shedding profile: steeper upper slope + flared lower skirt
    const linear = Math.max(0, 1 - v);
    const upper = linear > 0.45 ? 0.45 * 0.72 + (linear - 0.45) * 1.23 : linear * 0.72;
    return plate + 2 + Math.round(rise * upper + kick * Math.pow(v, 4));
  }

  // Solid masonry + timber-framed gable tympanums at west (x0) and east (x1) ends
  for (let z = z0; z <= z1; z += 1) {
    const h = roofY(z);
    fillRegion(g, x0, plate, z, x0 + 4, h - 1, z, m.wall);
    fillRegion(g, x1 - 4, plate, z, x1, h - 1, z, m.wall);
  }

  // Roof deck with deep snow overhang
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const h = roofY(z);
    const low = Math.min(h - 2, roofY(z - 1), roofY(z + 1));
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      for (let y = low; y <= h; y += 1) {
        const isEdge = x <= x0 - over + 2 || x >= x1 + over - 2 || z <= z0 - over + 1 || z >= z1 + over - 1;
        g.set(x, y, z, isEdge ? m.roofAlt(x, y, z) : m.roof(x, y, z));
      }
    }
  }

  // Frost-dusted stone ridge cap & iron eave snow-guards
  const ridgeTop = roofY(cz);
  fillRegion(g, x0 - over, ridgeTop, Math.round(cz) - 1, x1 + over, ridgeTop + 2, Math.round(cz) + 1, m.frostRidge);
  for (const zGutter of [z0 - over, z1 + over]) {
    const gy = roofY(zGutter);
    fillRegion(g, x0 - over, gy - 1, zGutter, x1 + over, gy + 1, zGutter, m.iron, MAT_METAL);
  }

  // Stepped stone gable copings at x0 and x1
  for (let z = z0 - 2; z <= z1 + 2; z += 1) {
    const h = roofY(z) + 1;
    fillRegion(g, x0 - 2, h, z, x0 + 1, h + 1, z, m.quoin);
    fillRegion(g, x1 - 1, h, z, x1 + 2, h + 1, z, m.quoin);
  }
}

function stampHayloftDormer(g, cx, plate, zWall, dirZ, m, panes, isFar = false) {
  const zBack = dirZ > 0 ? zWall - 16 : zWall + 5;
  const zFront = dirZ > 0 ? zWall - 4 : zWall + 16;
  const zFace = dirZ > 0 ? zFront : zBack;
  const zOut = zFace + dirZ * 2;

  fillRegion(g, cx - 8, plate + 5, zBack, cx + 8, plate + 21, zFront, m.wall);
  clearRegion(g, cx - 5, plate + 8, zBack - 1, cx + 5, plate + 18, zFront + 1);

  if (!isFar) {
    fillRegion(g, cx, plate + 8, zFace, cx, plate + 18, zFace, m.larch);
    fillRegion(g, cx - 5, plate + 13, zFace, cx + 5, plate + 13, zFace, m.larch);
  }
  // Pitched dormer slate hood
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = plate + 21 + Math.max(0, 7 - Math.abs(dx));
    fillRegion(g, cx + dx, ry - 1, Math.min(zBack, zOut), cx + dx, ry, Math.max(zBack, zOut), m.roof);
  }
  fillRegion(g, cx - 6, plate + 7, Math.min(zFace, zOut), cx + 6, plate + 7, Math.max(zFace, zOut), m.trim);

  if (panes) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 13,
      gz: zFace + 0.5,
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(10 * VS).toFixed(3)],
      tint: 0xdbeaf4,
    });
  }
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
  const g = grid(188, 160, 148, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 20
  const b = PLAN_B; // 164
  const c = PLAN_C; // 22
  const d = PLAN_D; // 122
  const mid = PLAN_MID; // 92
  const floor2 = FLOOR2; // 62
  const plate = PLATE; // 104

  const panes = [];
  const clothRaw = [];

  // 1. Solid grounded northern granite plinth (y = 0..GRADE -> minY = -0.875m)
  fillRegion(g, a - 4, 0, c - 4, b + 4, GRADE, d + 4, m.plinth);
  // Front cobble threshold apron & rear hearth footing
  fillRegion(g, mid - 30, 0, d + 4, mid + 30, GRADE, d + 14, m.plinth);
  fillRegion(g, mid - 14, 0, c - 10, mid + 14, GRADE, c - 4, m.plinth);
  // East heated watering trough stone terrace footing
  fillRegion(g, b + 4, 0, 56, b + 14, GRADE, 88, m.plinth);

  // 2. Main thick stone masonry shell (5-cell thick insulated Frostgate stable walls)
  fillRegion(g, a, GRADE + 1, c, b, plate, d, m.wall);
  // Carve walkable 1F interior (y = GRADE+1..floor2-3) & 2F hayloft (y = floor2+1..plate-1)
  clearRegion(g, a + 5, GRADE + 1, c + 5, b - 5, floor2 - 3, d - 5);
  clearRegion(g, a + 5, floor2 + 1, c + 5, b - 5, plate - 1, d - 5);

  // Interior paving & 2F timber hayloft floor slab (y = floor2-2..floor2)
  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE, d - 5, m.floor1);
  fillRegion(g, a + 5, floor2 - 2, c + 5, b - 5, floor2, d - 5, m.floor2);

  // Heavy exposed larch cross-beams supporting the 2F hayloft
  if (!isFar) {
    for (const bx of [44, 68, 116, 140]) {
      fillRegion(g, bx - 1, floor2 - 5, c + 5, bx + 1, floor2 - 3, d - 5, m.timber);
      // Low perimeter stall timber dividers (leaving wide open central aisle x=68..116)
      fillRegion(g, bx - 1, GRADE + 1, c + 5, bx + 1, GRADE + 18, c + 12, m.larch);
    }
  }

  // 3. Walkable 1F -> 2F Timber Staircase along west-rear wall (x = 27..41)
  const stairX0 = a + 7;
  const stairX1 = a + 20;
  const stairStartZ = c + 18;
  const riseCells = floor2 - GRADE; // 48
  const stepRise = riseCells / TREADS; // 3 cells per tread
  const stepRun = 3;
  // Cut open stairwell opening in 2F floor slab so player walks cleanly up into hayloft
  clearRegion(g, stairX0 - 1, floor2 - 3, stairStartZ - 2, stairX1 + 2, floor2 + 2, stairStartZ + TREADS * stepRun + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + Math.round((i + 1) * stepRise);
    const tz0 = stairStartZ + i * stepRun;
    const tz1 = tz0 + stepRun;
    fillRegion(g, stairX0, ty - 2, tz0, stairX1, ty, tz1, m.plank);
    if (!isFar) {
      // Inner timber handrail post every 4 treads
      if (i % 4 === 0) {
        fillRegion(g, stairX1, ty + 1, tz0, stairX1, ty + 12, tz0 + 1, m.timber);
      }
      fillRegion(g, stairX1, ty + 11, tz0, stairX1, ty + 12, tz1, m.larch);
    }
  }
  const stairEndZ = stairStartZ + TREADS * stepRun;

  // 4. Continuous perimeter stone socle ledge, belt stringcourses & timber wall framing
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
    // Grounded ashlar socle band + protruding drip-ledge (+2..+3 depth)
    fn(u0, GRADE + 1, 1, u1, GRADE + 8, 2, m.socle);
    fn(u0, GRADE + 9, 1, u1, GRADE + 10, 3, m.trim);
    // Mid-story stone belt course (+2..+3 depth)
    fn(u0, floor2 - 2, 1, u1, floor2, 3, m.trim);
    fn(u0, floor2 + 1, 1, u1, floor2 + 2, 2, m.quoin);
    // Upper larch wall-plate frieze + eave corbel brackets
    fn(u0, plate - 4, 1, u1, plate - 2, 2, m.timber);
    for (let u = u0 + 8; u <= u1 - 8; u += 14) {
      stampEaveCorbel(fn, u, plate, 5, m);
    }
    // Lower/upper vertical larch bracing accents between bays to prevent blank masonry spans
    for (let u = u0 + 12; u <= u1 - 12; u += 24) {
      fn(u - 1, floor2 + 3, 1, u + 1, plate - 5, 2, m.larch);
    }
  }

  // 5. Stepped corner & bay stone buttresses on ALL 4 facades
  for (const bx of [a + 2, 62, 122, b - 2]) {
    stampSteppedButtressZ(g, bx, d, 1, plate, m);
  }
  for (const bx of [a + 2, 52, 76, 108, 132, b - 2]) {
    stampSteppedButtressZ(g, bx, c, -1, plate, m);
  }
  for (const bz of [c + 2, 47, 72, 97, d - 2]) {
    stampSteppedButtressX(g, a, bz, -1, plate, m);
    stampSteppedButtressX(g, b, bz, 1, plate, m);
  }

  // 6. FRONT FACADE (+z): Frostmane Double-Leaf Stable Arch Portal (2.75m x 3.50m)
  const portalHalfW = 22; // 44 cells = 2.75m clear width
  const portalSpring = GRADE + 38;
  const portalTop = GRADE + 56; // 56 cells = 3.50m clear height
  // Clear full arched portal through front wall
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 6, mid + portalHalfW, portalSpring, d + 6);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx += 1) {
    const arcY = portalSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / portalHalfW) ** 2)));
    clearRegion(g, mid + dx, portalSpring, d - 6, mid + dx, Math.min(portalTop, arcY), d + 6);
  }
  // Stepped stone flank piers + radial archRing voussoirs
  steppedPier(frontF, {
    center: mid - portalHalfW - 3,
    base: GRADE + 1,
    spring: portalSpring,
    half: 3,
    stone: m.quoin,
    trim: m.trim,
  });
  steppedPier(frontF, {
    center: mid + portalHalfW + 3,
    base: GRADE + 1,
    spring: portalSpring,
    half: 3,
    stone: m.quoin,
    trim: m.trim,
  });
  archRing(frontF, {
    center: mid,
    spring: portalSpring - 4,
    radius: 21,
    thickness: 4,
    depth: 5,
    stone: m.quoin,
    joint: m.socle,
    key: m.trim,
  });
  // Swung-open twin iron-strapped Frostmane stable door leaves resting outside the reveals
  for (const s of [-1, 1]) {
    const dx0 = s < 0 ? mid - portalHalfW - 1 : mid + portalHalfW;
    const dx1 = s < 0 ? mid - portalHalfW : mid + portalHalfW + 1;
    fillRegion(g, dx0, GRADE + 2, d + 2, dx1, portalSpring - 3, d + 13, m.larch);
    if (!isFar) {
      for (const hy of [GRADE + 10, GRADE + 22, GRADE + 32]) {
        fillRegion(g, dx0, hy, d + 2, dx1, hy + 1, d + 13, m.iron, MAT_METAL);
      }
    }
    // Flanking forged-iron eave lanterns
    stampIronLantern(g, mid + s * (portalHalfW + 8), GRADE + 36, d + 5, mid + s * (portalHalfW + 8), d + 1, m);
    // Hanging Frostgate frost-blue & crimson stable banners
    clothRaw.push({
      gx: mid + s * (portalHalfW + 12),
      gy: GRADE + 48,
      gz: d + 4.2,
      size: [0.55, 1.35],
      tint: s < 0 ? 0x2a5678 : 0x8f2d2d,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // Front 2F Hayloft Loading Hatch + Cantilevered Larch Pulley Hoist Beam
  carveStableWindowZ(g, {
    wx: mid, wy: floor2 + 10, zWall: d, dirZ: 1, halfW: 11, height: 22,
    withShutters: true, hoodProj: 5, isFar, m, panes, tint: 0xdbeaf4,
  });
  // Cantilevered heavy larch hoist beam projecting +14 cells out from upper gable
  fillRegion(g, mid - 2, plate - 6, d - 4, mid + 2, plate - 2, d + 14, m.timber);
  fillRegion(g, mid - 1, plate - 12, d + 1, mid + 1, plate - 7, d + 6, m.larch);
  if (!isFar) {
    // Iron pulley wheel & hanging hoist hook chain
    fillRegion(g, mid - 1, plate - 10, d + 11, mid + 1, plate - 7, d + 13, m.iron, MAT_METAL);
    fillRegion(g, mid, plate - 24, d + 12, mid, plate - 11, d + 12, m.iron, MAT_METAL);
    fillRegion(g, mid - 1, plate - 26, d + 12, mid + 1, plate - 25, d + 12, m.iron, MAT_METAL);
  }

  // Front flanking bays (1F & 2F recessed mullioned windows)
  for (const wx of [41, 143]) {
    carveStableWindowZ(g, {
      wx, wy: GRADE + 16, zWall: d, dirZ: 1, halfW: 7, height: 20,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowZ(g, {
      wx, wy: floor2 + 12, zWall: d, dirZ: 1, halfW: 6, height: 18,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
    // Forged-iron horse tie-rings mounted into lower socle
    if (!isFar) {
      fillRegion(g, wx - 1, GRADE + 11, d + 3, wx + 1, GRADE + 13, d + 4, m.iron, MAT_METAL);
    }
  }

  // 7. LEFT (-x) & RIGHT (+x) FLANK FACADES
  for (const wz of [35, 60, 85, 109]) {
    // Left flank: 1F stable casements + 2F hayloft shuttered windows
    carveStableWindowX(g, {
      xWall: a, wy: GRADE + 18, wz, dirX: -1, halfD: 6, height: 18,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowX(g, {
      xWall: a, wy: floor2 + 12, wz, dirX: -1, halfD: 6, height: 17,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
    // Right flank: 1F & 2F windows
    carveStableWindowX(g, {
      xWall: b, wy: GRADE + 18, wz, dirX: 1, halfD: 6, height: 18,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowX(g, {
      xWall: b, wy: floor2 + 12, wz, dirX: 1, halfD: 6, height: 17,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
  }

  // Left flank tack/saddle drying rack + hanging Frostgate saddlery pennant
  fillRegion(g, a - 8, GRADE + 1, 66, a - 2, GRADE + 16, 68, m.timber);
  fillRegion(g, a - 8, GRADE + 1, 78, a - 2, GRADE + 16, 80, m.timber);
  fillRegion(g, a - 7, GRADE + 13, 66, a - 5, GRADE + 15, 80, m.larch);
  clothRaw.push({
    gx: a - 5.2,
    gy: floor2 + 18,
    gz: 72,
    rot: [0, 1.570796, 0],
    size: [0.55, 1.25],
    tint: 0x325e80,
    pin: 'top',
    amplitude: 0.05,
  });

  // Right flank heated stone watering trough fed by warm-wall thermal conduit
  fillRegion(g, b + 2, GRADE + 1, 62, b + 12, GRADE + 10, 82, m.quoin);
  clearRegion(g, b + 4, GRADE + 5, 64, b + 10, GRADE + 10, 80);
  // Dry stone watering trough basin (no static blue water voxels; runtime water plane handles liquid).
  fillRegion(g, b + 1, GRADE + 9, 69, b + 5, GRADE + 11, 75, m.iron, MAT_METAL);
  clothRaw.push({
    gx: b + 5.2,
    gy: floor2 + 18,
    gz: 72,
    rot: [0, 1.570796, 0],
    size: [0.55, 1.25],
    tint: 0x8f2d2d,
    pin: 'top',
    amplitude: 0.05,
  });

  // 8. REAR FACADE (-z): Geothermal Warm-Wall Hearth & Real Unobstructed Through-Flue
  for (const wx of [37, 64, 120, 147]) {
    carveStableWindowZ(g, {
      wx, wy: GRADE + 20, zWall: c, dirZ: -1, halfW: 6, height: 17,
      withGrille: true, hoodProj: 4, isFar, m, panes,
    });
    carveStableWindowZ(g, {
      wx, wy: floor2 + 12, zWall: c, dirZ: -1, halfW: 6, height: 17,
      withShutters: true, hoodProj: 4, isFar, m, panes,
    });
  }

  // Horizontal warm-wall radiant masonry ducts linking rear bays to central chimney breast
  fillRegion(g, 30, GRADE + 12, c - 3, 154, GRADE + 15, c - 1, m.hearthBrick);
  fillRegion(g, 30, floor2 + 3, c - 3, 154, floor2 + 6, c - 1, m.hearthBrick);

  // 9. Steep Double-Pitched Frostgate Slate Roof & 4 Glazed Hayloft Dormers
  stampDoublePitchSlateRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 42,
    kick: 4,
    over: 7,
    m,
  });

  // Front & rear pitched dormers with real glassPanes
  for (const dx of [50, 134]) {
    stampHayloftDormer(g, dx, plate, d, 1, m, panes, isFar);
    stampHayloftDormer(g, dx, plate, c, -1, m, panes, isFar);
  }

  // Gable attic vent windows on west & east tympanums
  carveStableWindowX(g, {
    xWall: a, wy: plate + 10, wz: 72, dirX: -1, halfD: 5, height: 14,
    withGrille: true, hoodProj: 3, isFar, m, panes,
  });
  carveStableWindowX(g, {
    xWall: b, wy: plate + 10, wz: 72, dirX: 1, halfD: 5, height: 14,
    withGrille: true, hoodProj: 3, isFar, m, panes,
  });

  // 10. THROUGH-FLUE WARM-WALL CHIMNEY (stamped AFTER roof so flue stays 100% open!)
  // Projecting rear masonry breast from foundation (y = 0) up to roof ridge crown (y = 155)
  const chX0 = mid - 12; // 80
  const chX1 = mid + 12; // 104
  const chZ0 = c - 9; // 13
  const chZ1 = c + 8; // 30
  // Lower hearth mass (y = 0..floor2)
  fillRegion(g, chX0, 0, chZ0, chX1, floor2 + 4, chZ1, m.hearthBrick);
  fillRegion(g, chX0 - 1, GRADE + 10, chZ0 - 1, chX1 + 1, GRADE + 12, chZ0, m.trim);
  fillRegion(g, chX0 - 1, floor2 - 1, chZ0 - 1, chX1 + 1, floor2 + 1, chZ0, m.trim);
  // Tapered upper warm-wall chimney shaft (y = floor2+5..152) rising cleanly above roof ridge
  fillRegion(g, mid - 9, floor2 + 5, chZ0 + 2, mid + 9, 152, chZ1 - 2, m.quoin);
  // Stone chimney crown cornice + 4 corner rain-cap piers + forged-iron chimney cap
  fillRegion(g, mid - 11, 149, chZ0, mid + 11, 152, chZ1, m.trim);
  for (const sx of [mid - 9, mid + 7]) {
    for (const sz of [chZ0 + 2, chZ1 - 4]) {
      fillRegion(g, sx, 153, sz, sx + 2, 156, sz + 2, m.quoin);
    }
  }
  fillRegion(g, mid - 10, 157, chZ0 + 1, mid + 10, 158, chZ1 - 1, m.iron, MAT_METAL);

  // Carve 1F Interior Hearth Firebox (open to 1F interior on +z face) + Ember Grate
  clearRegion(g, mid - 7, GRADE + 3, chZ0 + 5, mid + 7, GRADE + 20, chZ1 + 1);
  // Soot-lined fireback & glowing ember bed
  fillRegion(g, mid - 7, GRADE + 3, chZ0 + 4, mid + 7, GRADE + 20, chZ0 + 5, m.soot);
  fillRegion(g, mid - 6, GRADE + 2, chZ0 + 6, mid + 6, GRADE + 3, chZ1 - 2, 0xff8c2b, MAT_LAMP);
  if (!isFar) {
    for (let gx = mid - 5; gx <= mid + 5; gx += 2) {
      fillRegion(g, gx, GRADE + 4, chZ1 - 1, gx, GRADE + 6, chZ1, m.iron, MAT_METAL);
    }
  }

  // CARVE REAL UNOBSTRUCTED VERTICAL THROUGH-FLUE (from 1F firebox straight out y = 156!)
  clearRegion(g, mid - 3, GRADE + 18, chZ0 + 6, mid + 3, 156, chZ1 - 6);
  // Line visible flue collar throat with dark soot stone
  fillRegion(g, mid - 4, 152, chZ0 + 5, mid + 4, 152, chZ0 + 5, m.soot);
  fillRegion(g, mid - 4, 152, chZ1 - 5, mid + 4, 152, chZ1 - 5, m.soot);

  // 11. Subtle 2F Hayloft Golden Straw Stacks tucked strictly against corners (never blocking walkways)
  if (!isFar) {
    fillRegion(g, b - 18, floor2 + 1, c + 6, b - 6, floor2 + 10, c + 16, m.hay);
    fillRegion(g, b - 16, floor2 + 11, c + 7, b - 7, floor2 + 16, c + 14, m.hay);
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

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 5);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 5);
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
        id: 'frostmane_central_stable_aisle_1f',
        kind: 'heated_stable_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'timber_hayloft_and_hoist_deck_2f',
        kind: 'hayloft_upper_deck',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.6, ceil2),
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
        tint: p.tint ?? 0xdbeaf4,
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
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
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
      { floor: 0, x: a + 24, z: d - 22, tag: 'west_frostmane_stall_bay', reservedOnly: true },
      { floor: 0, x: b - 24, z: d - 22, tag: 'east_frostmane_stall_bay', reservedOnly: true },
      { floor: 0, x: mid, z: c + 16, tag: 'warm_wall_hearth_grooming_zone', reservedOnly: true },
      { floor: 1, x: mid, z: d - 18, tag: 'hayloft_hoist_receiving_zone', reservedOnly: true },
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0959,"y":0,"z":0.1641},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0959,"y":0,"z":-0.5859},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0959,"y":0,"z":0.1641},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0959,"y":0,"z":-0.0031},"yaw":3.1416},"contactLocal":{"position":{"x":1.0959,"y":0,"z":-0.7031},"yaw":3.1416},"exitLocal":{"position":{"x":1.0959,"y":0,"z":-0.0031},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0959,0,-0.5859],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0959,0,-0.7031],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.2376,10.7375,8.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2211,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9038,"z":0,"hx":2.0625,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1025,"z":0,"hx":1.8638,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8725,0,0],[1.1706,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9038,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1025,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2211,"z":0,"hx":1.7452,"hz":2.9688,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7851,"z":0,"hx":2.1812,"hz":2.9688,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3485,0,0],[0.6945,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2211,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7851,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
