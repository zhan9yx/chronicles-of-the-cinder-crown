/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la24_catfolk_treetop_lookout_lodge.js
 * Session 4 LA24 Batch A - Catfolk Treetop Lookout Lodge (`c7_homeb_catfolk_treetop_lookout_lodge`).
 *
 * V3 Mastercraft 2-story Catfolk treetop ranger lookout timber lodge (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Grounded woodland boulder footings, four corner trunk buttress columns, perimeter mossy stone
 *   plinth, and front stair piers 100% solid down to gy = 0.
 * - Four-facade deep architectural relief: heavy 1F timber colonnade and semi-enclosed ranger gear
 *   room, 2F four-sided cantilevered wrap-around timber lookout gallery with angled knee-braces,
 *   front scout launch deck with overhead zipline crossbar and brass pulley, steep swept-eave
 *   bark-shingle hipped roof crowned by a glazed treetop cupola, 12 wind-signal banners (`clothParts`),
 *   24 through-wall observation windows (`glassPanes`), and warm guiding
 *   treetop lanterns (`emissive_lamp`).
 * - True 2-story walkable interior: 1F archery and patrol gear room connected via interior wooden
 *   staircase to the 2F panoramic lookout watchroom with central timber map table.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, plaster, tile, iron, brass (1-voxel paint())
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_catfolk_treetop_lookout_lodge';

const VS = 1 / 16; // 0.0625m human-scale lattice
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone/trunk foundation -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);
const FLOOR2 = 66; // 2F cantilevered lookout gallery deck (52 cells = 3.25m)
const PLATE = 118; // Main eave cornice plate (52 cells = 3.25m)

// Main 2-story lookout lodge wall envelope
const A = 32;
const B = 132;
const C = 32;
const D = 128;
const MID = Math.floor((A + B) / 2); // 82
const MID_Z = Math.floor((C + D) / 2); // 80

const GRID_W = 164;
const GRID_H = 186;
const GRID_D = 160;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.25m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 3.25m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(22 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 22,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 8) * VS).toFixed(5),
    +((D - C - 8) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ranger_archery_gear_room',
      name: '一层弓箭与巡林整备室',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'catfolk_ranger_gear',
    }),
    Object.freeze({
      id: 'panoramic_treetop_lookout_chamber',
      name: '二层四向林梢瞭望哨室',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'catfolk_lookout_watchroom',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  plan: Object.freeze([A, B, C, D]),
  facadePlan,
  interiorMeta,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function makeBandStone(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const by = Math.floor(y / 14);
    const blk = Math.floor((x + (by & 1) * 8) / 16) + Math.floor(z / 16);
    const pal = by % 4 === 0 ? pB : pA;
    return pal[(by + blk) & 3];
  };
}

function makeBandTimber(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 16) + Math.floor(x / 16) + Math.floor(z / 16)) & 3];
}

function makeBandShingle(baseHex, mossHex) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(mossHex);
  return (x, y, z) => {
    const course = Math.floor(y / 8);
    const patch = (Math.floor(x / 14) + Math.floor(z / 14) + course) % 5 === 0;
    const pal = patch ? pB : pA;
    return pal[(Math.floor(x / 12) + Math.floor(z / 12) + course) & 3];
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const resolvedMat = mat === 1 || mat == null ? g._palMat?.get(colFn) : mat;
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, resolvedMat);
      }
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

function stampTrunkColumn(g, cx, cz, y0, y1, rBase, rTop, pal) {
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / Math.max(1, y1 - y0);
    const flare = y < GRADE + 6 ? (GRADE + 6 - y) * 0.22 : 0;
    const r = rBase + (rTop - rBase) * t + flare;
    const rCeil = Math.ceil(r);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (dx * dx + dz * dz <= r * r + 0.35) {
          const x = cx + dx;
          const z = cz + dz;
          const isBoulder = y < GRADE - 1 && dx * dx + dz * dz > (r - 1.4) * (r - 1.4);
          const col = isBoulder
            ? pal.boulderFoot(x, y, z)
            : pal.barkLog(x, y, z);
          g.set(x, y, z, col, isBoulder ? 'ashlar' : 'timber');
        }
      }
    }
  }
}

function stampLantern(g, lx, ly, lz, ax, ay, az, pal) {
  // Connect horizontally & vertically to anchor point so zero floating voxels occur
  fillRegion(g, Math.min(lx, ax), ay, Math.min(lz, az), Math.max(lx, ax), ay + 1, Math.max(lz, az), pal.barkLog);
  fillRegion(g, lx, Math.min(ly + 3, ay), lz, lx, Math.max(ly + 3, ay), lz, pal.iron, MAT_METAL);
  fillRegion(g, lx - 1, ly + 3, lz - 1, lx + 1, ly + 3, lz + 1, pal.brass, MAT_METAL);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, pal.lamp, MAT_LAMP);
  fillRegion(g, lx - 1, ly - 1, lz - 1, lx + 1, ly - 1, lz + 1, pal.iron, MAT_METAL);
}

// Through-wall observation window along Z-normal walls (front dirZ=+1 / rear dirZ=-1)
function carveLookoutWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, pal, glassSpecs, isFar = false,
  hoodProj = 4, tint = 0xdaf2f5,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMull = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 2);

  // Heavy timber jambs & projecting sill
  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy - 1, Math.min(zWall, zOut2), jx1, wy + height + 1, Math.max(zWall, zOut2), pal.barkLog);
  }
  const zSill = zWall + dirZ * 3;
  fillRegion(g, wx - halfW - 3, wy - 2, Math.min(zMull, zSill), wx + halfW + 3, wy - 1, Math.max(zMull, zSill), pal.honeyCedar);
  fillRegion(g, wx - halfW - 2, wy + height, Math.min(zWall, zOut2), wx + halfW + 2, wy + height + 1, Math.max(zWall, zOut2), pal.barkLog);

  // Sloped bark-shingle rain visor hood
  if (hoodProj > 0) {
    const zH1 = zWall + dirZ;
    const zH2 = zWall + dirZ * hoodProj;
    fillRegion(g, wx - halfW - 3, wy + height + 2, Math.min(zH1, zH2), wx + halfW + 3, wy + height + 3, Math.max(zH1, zH2), pal.barkShingle);
  }

  // Timber lattice mullions (simplified at LOD1)
  if (!isFar) {
    const mOff = halfW >= 8 ? Math.round(halfW * 0.45) : 0;
    if (mOff > 0) {
      fillRegion(g, wx - mOff, wy, zMull, wx - mOff, wy + height - 1, zMull, pal.honeyCedar);
      fillRegion(g, wx + mOff, wy, zMull, wx + mOff, wy + height - 1, zMull, pal.honeyCedar);
    } else {
      fillRegion(g, wx, wy, zMull, wx, wy + height - 1, zMull, pal.honeyCedar);
    }
    const barY = wy + Math.floor(height * 0.56);
    fillRegion(g, wx - halfW, barY, zMull, wx + halfW, barY, zMull, pal.honeyCedar);
  }

  glassSpecs.push({
    cellX: wx + 0.5,
    cellY: wy + height * 0.5,
    cellZ: zMull + 0.5,
    wCells: halfW * 2 + 0.4,
    hCells: height - 0.4,
    rot: [0, 0, 0],
    tint,
  });
}

// Through-wall observation window along X-normal walls (right dirX=+1 / left dirX=-1)
function carveLookoutWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, pal, glassSpecs, isFar = false,
  hoodProj = 4, tint = 0xdaf2f5,
}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMull = dirX > 0 ? xWall - 2 : xWall + 2;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 2, wy + height - 1, wz + halfD);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xOut2), wy - 1, jz0, Math.max(xWall, xOut2), wy + height + 1, jz1, pal.barkLog);
  }
  const xSill = xWall + dirX * 3;
  fillRegion(g, Math.min(xMull, xSill), wy - 2, wz - halfD - 3, Math.max(xMull, xSill), wy - 1, wz + halfD + 3, pal.honeyCedar);
  fillRegion(g, Math.min(xWall, xOut2), wy + height, wz - halfD - 2, Math.max(xWall, xOut2), wy + height + 1, wz + halfD + 2, pal.barkLog);

  if (hoodProj > 0) {
    const xH1 = xWall + dirX;
    const xH2 = xWall + dirX * hoodProj;
    fillRegion(g, Math.min(xH1, xH2), wy + height + 2, wz - halfD - 3, Math.max(xH1, xH2), wy + height + 3, wz + halfD + 3, pal.barkShingle);
  }

  if (!isFar) {
    const mOff = halfD >= 8 ? Math.round(halfD * 0.45) : 0;
    if (mOff > 0) {
      fillRegion(g, xMull, wy, wz - mOff, xMull, wy + height - 1, wz - mOff, pal.honeyCedar);
      fillRegion(g, xMull, wy, wz + mOff, xMull, wy + height - 1, wz + mOff, pal.honeyCedar);
    } else {
      fillRegion(g, xMull, wy, wz, xMull, wy + height - 1, wz, pal.honeyCedar);
    }
    const barY = wy + Math.floor(height * 0.56);
    fillRegion(g, xMull, barY, wz - halfD, xMull, barY, wz + halfD, pal.honeyCedar);
  }

  glassSpecs.push({
    cellX: xMull + 0.5,
    cellY: wy + height * 0.5,
    cellZ: wz + 0.5,
    wCells: halfD * 2 + 0.4,
    hCells: height - 0.4,
    rot: [0, 1.570796, 0],
    tint,
  });
}

// Angled timber corbel knee-brace supporting the cantilevered 2F lookout gallery or roof eaves
function stampKneeBrace(stamp, uCenter, yTop, proj, drop, pal) {
  const steps = Math.max(3, Math.min(6, Math.floor(proj / 2)));
  for (let i = 0; i < steps; i += 1) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const y0 = yTop - Math.round(drop * (1 - t0));
    const y1 = yTop - Math.round(drop * (1 - t1)) + 1;
    const d1 = Math.max(2, Math.round(proj * t1));
    stamp(uCenter - 1, y0, 1, uCenter + 1, Math.min(yTop, y1), d1, pal.barkLog);
  }
}

function makeGridMapper(g) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  const spanX = maxX - minX + 1;
  const spanY = maxY - minY + 1;
  const spanZ = maxZ - minZ + 1;
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [spanX, spanY, spanZ],
    sizeW: spanX * VS,
    sizeH: spanY * VS,
    sizeD: spanZ * VS,
    minYM: ORIGIN_Y,
    toX: (gx) => +(((gx - cx) * VS).toFixed(4)),
    toY: (gy) => +(((gy - GRADE) * VS).toFixed(4)),
    toZ: (gz) => +(((gz - cz) * VS).toFixed(4)),
  };
}

function buildCatfolkLookoutLodge(g, pal, glassSpecs, isFar) {
  const wallF = wallFrame(g, 'front', D);
  const wallR = wallFrame(g, 'rear', C);
  const wallL = wallFrame(g, 'left', A);
  const wallE = wallFrame(g, 'right', B);

  /* ==========================================================================
   * 1. GROUNDED BOULDER FOOTINGS, MOSS PLINTH & CORNER TRUNK COLUMNS (gy = 0)
   * ======================================================================== */
  // Solid moss-stone foundation plinth down to gy = 0
  fillRegion(g, A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, pal.boulderFoot);
  // Natural stepped woodland boulders gripping the foundation perimeter (gy = 0..17)
  const boulders = [
    [A - 6, C - 6, 8, 17],
    [B + 6, C - 6, 8, 17],
    [A - 6, D + 6, 8, 16],
    [B + 6, D + 6, 8, 16],
    [MID, C - 6, 7, 15],
    [A - 6, MID_Z, 7, 15],
    [B + 6, MID_Z, 7, 15],
  ];
  for (const [bx, bz, rad, topY] of boulders) {
    for (let y = 0; y <= topY; y += 1) {
      const r = rad * (1 - 0.35 * (y / topY));
      const rc = Math.ceil(r);
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          if (dx * dx + dz * dz <= r * r) {
            const x = bx + dx;
            const z = bz + dz;
            const col = y >= topY - 2 ? pal.mossTop(x, y, z) : pal.mossStone(x, y, z);
            g.set(x, y, z, col);
          }
        }
      }
    }
  }

  // 1F timber floor slab
  fillRegion(g, A + 5, GRADE - 2, C + 5, B - 5, GRADE - 1, D - 5, pal.floorTimber);

  // 5-cell thick exterior walls: mossy wainscot base + warm cedar/plaster upper shell
  const buildWall = (x0, z0, x1, z1) => {
    fillRegion(g, x0, GRADE, z0, x1, GRADE + 13, z1, pal.mossStone);
    fillRegion(g, x0, GRADE + 14, z0, x1, FLOOR2 - 1, z1, pal.honeyCedar);
    fillRegion(g, x0, FLOOR2, z0, x1, PLATE, z1, pal.barkPlaster);
  };
  buildWall(A, C, B, C + 4);
  buildWall(A, D - 4, B, D);
  buildWall(A, C, A + 4, D);
  buildWall(B - 4, C, B, D);

  // 2F structural floor slab
  fillRegion(g, A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2 - 1, D - 5, pal.floorTimber);

  // Four massive gnarled treetop support trunk columns rising from gy = 0 to PLATE + 4
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D],
    [B, D],
  ]) {
    stampTrunkColumn(g, cx, cz, 0, PLATE + 3, 5.4, 4.0, pal);
  }

  /* ==========================================================================
   * 2. FOUR-FACADE 1F TIMBER COLONNADE, BRACES & SEMI-ENCLOSED RANGER ROOM
   * ======================================================================== */
  // Stepped timber-and-stone piers along all 4 facades dividing each wall into 3 clear bays
  const piersX = [A + 34, B - 34]; // 66, 98
  const piersZ = [C + 32, D - 32]; // 64, 96
  for (const px of piersX) {
    fillRegion(g, px - 4, 0, C - 5, px + 4, GRADE - 1, C - 1, pal.boulderFoot);
    fillRegion(g, px - 4, 0, D + 1, px + 4, GRADE - 1, D + 5, pal.boulderFoot);
    steppedPier(wallR, { center: px, base: GRADE, spring: 48, half: 3, stone: pal.mossStone, trim: pal.honeyCedar });
    wallR(px - 2, 49, 1, px + 2, PLATE - 1, 3, pal.barkLog);
    steppedPier(wallF, { center: px, base: GRADE, spring: 48, half: 3, stone: pal.mossStone, trim: pal.honeyCedar });
    wallF(px - 2, 49, 1, px + 2, PLATE - 1, 3, pal.barkLog);
  }
  for (const pz of piersZ) {
    fillRegion(g, A - 5, 0, pz - 4, A - 1, GRADE - 1, pz + 4, pal.boulderFoot);
    fillRegion(g, B + 1, 0, pz - 4, B + 5, GRADE - 1, pz + 4, pal.boulderFoot);
    steppedPier(wallL, { center: pz, base: GRADE, spring: 48, half: 3, stone: pal.mossStone, trim: pal.honeyCedar });
    wallL(pz - 2, 49, 1, pz + 2, PLATE - 1, 3, pal.barkLog);
    steppedPier(wallE, { center: pz, base: GRADE, spring: 48, half: 3, stone: pal.mossStone, trim: pal.honeyCedar });
    wallE(pz - 2, 49, 1, pz + 2, PLATE - 1, 3, pal.barkLog);
  }

  // Horizontal cedar dado rails & woven-rattan relief strips on 1F
  wallR(A + 4, GRADE + 13, 1, B - 4, GRADE + 15, 2, pal.barkLog);
  wallF(A + 4, GRADE + 13, 1, MID - 14, GRADE + 15, 2, pal.barkLog);
  wallF(MID + 14, GRADE + 13, 1, B - 4, GRADE + 15, 2, pal.barkLog);
  wallL(C + 4, GRADE + 13, 1, D - 4, GRADE + 15, 2, pal.barkLog);
  wallE(C + 4, GRADE + 13, 1, D - 4, GRADE + 15, 2, pal.barkLog);

  // Grounded front entry stone-and-timber stair landing (100% solid down to gy = 0)
  fillRegion(g, MID - 15, 0, D - 5, MID + 15, GRADE - 1, D + 14, pal.boulderFoot);
  fillRegion(g, MID - 14, 0, D + 15, MID + 14, GRADE - 4, D + 17, pal.mossStone);
  fillRegion(g, MID - 13, 0, D + 18, MID + 13, GRADE - 8, D + 20, pal.mossStone);
  fillRegion(g, MID - 13, GRADE - 1, D + 1, MID + 13, GRADE - 1, D + 13, pal.floorTimber);

  // Main front entrance portal (width = 22 cells = 1.375m, height = 38 cells = 2.375m)
  clearRegion(g, MID - 11, GRADE, D - 6, MID + 11, GRADE + 37, D + 16);
  archRing(wallF, {
    center: MID,
    spring: GRADE + 28,
    radius: 10,
    thickness: 4,
    depth: 4,
    stone: pal.barkLog,
    joint: 0x3b2416,
    key: pal.brass,
  });
  // Porch timber posts supporting front entry canopy and 2F scout launch deck
  for (const px of [MID - 14, MID + 14]) {
    fillRegion(g, px - 2, 0, D + 11, px + 2, GRADE + 4, D + 15, pal.mossStone);
    fillRegion(g, px - 1, GRADE + 5, D + 12, px + 1, FLOOR2 - 1, D + 14, pal.barkLog);
  }
  // Guiding entrance lanterns on porch posts
  stampLantern(g, MID - 14, GRADE + 32, D + 16, MID - 14, GRADE + 36, D + 14, pal);
  stampLantern(g, MID + 14, GRADE + 32, D + 16, MID + 14, GRADE + 36, D + 14, pal);

  // Exterior ranger gear racks under 2F gallery overhang (quiver racks & dried-berry drying frames)
  if (!isFar) {
    // West 1F quiver & bow drying rack
    fillRegion(g, A - 4, GRADE, C + 14, A - 3, GRADE + 24, C + 15, pal.barkLog);
    fillRegion(g, A - 4, GRADE, C + 28, A - 3, GRADE + 24, C + 29, pal.barkLog);
    fillRegion(g, A - 4, GRADE + 20, C + 14, A - 1, GRADE + 21, C + 29, pal.honeyCedar);
    fillRegion(g, A - 4, GRADE + 10, C + 16, A - 3, GRADE + 19, C + 18, pal.quiverLeather);
    fillRegion(g, A - 4, GRADE + 10, C + 24, A - 3, GRADE + 19, C + 26, pal.quiverLeather);
    // East 1F dried-berry & herb timber hanging frame
    fillRegion(g, B + 3, GRADE, D - 28, B + 4, GRADE + 24, D - 27, pal.barkLog);
    fillRegion(g, B + 3, GRADE, D - 14, B + 4, GRADE + 24, D - 13, pal.barkLog);
    fillRegion(g, B + 1, GRADE + 20, D - 28, B + 4, GRADE + 21, D - 13, pal.honeyCedar);
    for (const bz of [D - 25, D - 21, D - 17]) {
      fillRegion(g, B + 3, GRADE + 13, bz, B + 4, GRADE + 19, bz + 1, pal.berryCluster);
    }
  }

  /* ==========================================================================
   * 3. 2F FOUR-SIDED CANTILEVERED PANORAMIC LOOKOUT GALLERY & LAUNCH DECK
   * ======================================================================== */
  const galOut = 12; // 0.75m cantilevered wrap-around gallery on all 4 sides
  const gx0 = A - galOut;
  const gx1 = B + galOut;
  const gz0 = C - galOut;
  const gz1 = D + galOut;

  // Cantilevered wrap-around timber gallery deck (FLOOR2 - 2 .. FLOOR2 - 1)
  fillRegion(g, gx0, FLOOR2 - 2, gz0, gx1, FLOOR2 - 1, C - 1, pal.floorTimber);
  fillRegion(g, gx0, FLOOR2 - 2, D + 1, gx1, FLOOR2 - 1, gz1, pal.floorTimber);
  fillRegion(g, gx0, FLOOR2 - 2, C, A - 1, FLOOR2 - 1, D, pal.floorTimber);
  fillRegion(g, B + 1, FLOOR2 - 2, C, gx1, FLOOR2 - 1, D, pal.floorTimber);
  // Heavy outer edge fascia rim beams
  fillRegion(g, gx0 - 1, FLOOR2 - 3, gz0 - 1, gx1 + 1, FLOOR2 - 1, gz0, pal.barkLog);
  fillRegion(g, gx0 - 1, FLOOR2 - 3, gz1, gx1 + 1, FLOOR2 - 1, gz1 + 1, pal.barkLog);
  fillRegion(g, gx0 - 1, FLOOR2 - 3, gz0, gx0, FLOOR2 - 1, gz1, pal.barkLog);
  fillRegion(g, gx1, FLOOR2 - 3, gz0, gx1 + 1, FLOOR2 - 1, gz1, pal.barkLog);

  // Dense diagonal timber knee-braces under the 2F cantilevered gallery on all 4 facades
  for (const bx of [A + 14, A + 34, MID, B - 34, B - 14]) {
    stampKneeBrace(wallR, bx, FLOOR2 - 2, galOut, 16, pal);
    if (Math.abs(bx - MID) >= 16) {
      stampKneeBrace(wallF, bx, FLOOR2 - 2, galOut, 16, pal);
    }
  }
  for (const bz of [C + 14, C + 32, MID_Z, D - 32, D - 14]) {
    stampKneeBrace(wallL, bz, FLOOR2 - 2, galOut, 16, pal);
    stampKneeBrace(wallE, bz, FLOOR2 - 2, galOut, 16, pal);
  }

  // 2F Gallery Perimeter Timber Railing, Corner Watch Posts & Woven-Rattan Balustrade Panels
  const railTop = FLOOR2 + 15;
  const railMid = FLOOR2 + 7;
  // Continuous top & mid handrails along all 4 sides
  fillRegion(g, gx0, railTop - 1, gz0, gx1, railTop, gz0 + 1, pal.honeyCedar);
  fillRegion(g, gx0, railTop - 1, gz1 - 1, gx1, railTop, gz1, pal.honeyCedar);
  fillRegion(g, gx0, railTop - 1, gz0, gx0 + 1, railTop, gz1, pal.honeyCedar);
  fillRegion(g, gx1 - 1, railTop - 1, gz0, gx1, railTop, gz1, pal.honeyCedar);

  fillRegion(g, gx0, railMid, gz0, gx1, railMid + 1, gz0 + 1, pal.rattan);
  fillRegion(g, gx0, railMid, gz1 - 1, gx1, railMid + 1, gz1, pal.rattan);
  fillRegion(g, gx0, railMid, gz0, gx0 + 1, railMid + 1, gz1, pal.rattan);
  fillRegion(g, gx1 - 1, railMid, gz0, gx1, railMid + 1, gz1, pal.rattan);

  // Vertical gallery posts rising to the overhanging roof eaves + intermediate balusters
  for (let x = gx0; x <= gx1; x += 12) {
    const isMajor = x === gx0 || x === gx1 || Math.abs(x - A - 34) <= 4 || Math.abs(x - B + 34) <= 4;
    const hTop = isMajor ? PLATE - 1 : railTop + 1;
    fillRegion(g, x, FLOOR2, gz0, x + 1, hTop, gz0 + 1, pal.barkLog);
    fillRegion(g, x, FLOOR2, gz1 - 1, x + 1, hTop, gz1, pal.barkLog);
  }
  for (let z = gz0 + 12; z <= gz1 - 12; z += 12) {
    const isMajor = Math.abs(z - C - 32) <= 4 || Math.abs(z - D + 32) <= 4 || Math.abs(z - MID_Z) <= 4;
    const hTop = isMajor ? PLATE - 1 : railTop + 1;
    fillRegion(g, gx0, FLOOR2, z, gx0 + 1, hTop, z + 1, pal.barkLog);
    fillRegion(g, gx1 - 1, FLOOR2, z, gx1, hTop, z + 1, pal.barkLog);
  }

  // Four corner gallery guiding lanterns hanging from eave posts
  stampLantern(g, gx0 - 2, PLATE - 18, gz0 - 2, gx0, PLATE - 14, gz0, pal);
  stampLantern(g, gx1 + 2, PLATE - 18, gz0 - 2, gx1, PLATE - 14, gz0, pal);
  stampLantern(g, gx0 - 2, PLATE - 18, gz1 + 2, gx0, PLATE - 14, gz1, pal);
  stampLantern(g, gx1 + 2, PLATE - 18, gz1 + 2, gx1, PLATE - 14, gz1, pal);

  // Front Scout Launch Platform & Overhead Zipline Crossbar (z = gz1 + 1 .. gz1 + 14)
  clearRegion(g, MID - 8, FLOOR2, gz1 - 2, MID + 8, railTop + 2, gz1 + 1);
  fillRegion(g, MID - 12, FLOOR2 - 2, gz1 + 1, MID + 12, FLOOR2 - 1, gz1 + 13, pal.floorTimber);
  fillRegion(g, MID - 13, FLOOR2 - 3, gz1 + 1, MID - 12, FLOOR2 - 1, gz1 + 14, pal.barkLog);
  fillRegion(g, MID + 12, FLOOR2 - 3, gz1 + 1, MID + 13, FLOOR2 - 1, gz1 + 14, pal.barkLog);
  fillRegion(g, MID - 13, FLOOR2 - 3, gz1 + 13, MID + 13, FLOOR2 - 1, gz1 + 14, pal.barkLog);
  // Diagonal struts supporting launch deck from the porch posts below
  for (let s = 0; s < 10; s += 1) {
    fillRegion(g, MID - 13, FLOOR2 - 12 + s, gz1 + 1 + s, MID - 11, FLOOR2 - 10 + s, gz1 + 3 + s, pal.barkLog);
    fillRegion(g, MID + 11, FLOOR2 - 12 + s, gz1 + 1 + s, MID + 13, FLOOR2 - 10 + s, gz1 + 3 + s, pal.barkLog);
  }
  // Tall twin launch pylons & overhead zipline crossbar with brass pulley wheel
  fillRegion(g, MID - 12, FLOOR2, gz1 + 11, MID - 10, PLATE + 4, gz1 + 13, pal.barkLog);
  fillRegion(g, MID + 10, FLOOR2, gz1 + 11, MID + 12, PLATE + 4, gz1 + 13, pal.barkLog);
  fillRegion(g, MID - 15, PLATE + 2, gz1 + 11, MID + 15, PLATE + 5, gz1 + 13, pal.honeyCedar);
  fillRegion(g, MID - 2, PLATE - 2, gz1 + 11, MID + 2, PLATE + 2, gz1 + 13, pal.brass, MAT_METAL);
  fillRegion(g, MID, PLATE - 6, gz1 + 12, MID, PLATE - 2, gz1 + 12, pal.iron, MAT_METAL);

  // Brass spyglass tripod mounted on East lookout gallery rail (x = gx1 - 4, z = MID_Z)
  fillRegion(g, gx1 - 5, FLOOR2, MID_Z - 1, gx1 - 3, FLOOR2 + 16, MID_Z + 1, pal.barkLog);
  fillRegion(g, gx1 - 6, FLOOR2 + 16, MID_Z - 1, gx1 + 3, FLOOR2 + 18, MID_Z + 1, pal.brass, MAT_METAL);

  /* ==========================================================================
   * 4. THROUGH-WALL PANORAMIC OBSERVATION WINDOWS (24 REAL GLASS PANES)
   * ======================================================================== */
  const y1Win = GRADE + 18;
  const y2Win = FLOOR2 + 10;

  // Front (z = D): 1F flanking windows (2) + 2F 3 panoramic windows (3) = 5
  for (const wx of [A + 17, B - 17]) {
    carveLookoutWindowZ(g, { wx, wy: y1Win, zWall: D, dirZ: 1, halfW: 7, height: 18, pal, glassSpecs, isFar });
  }
  for (const wx of [A + 17, MID, B - 17]) {
    carveLookoutWindowZ(g, { wx, wy: y2Win, zWall: D, dirZ: 1, halfW: 9, height: 24, pal, glassSpecs, isFar, hoodProj: 3 });
  }

  // Rear (z = C): 1F 3 windows + 2F 3 panoramic windows = 6
  for (const wx of [A + 17, MID, B - 17]) {
    carveLookoutWindowZ(g, { wx, wy: y1Win, zWall: C, dirZ: -1, halfW: 7, height: 18, pal, glassSpecs, isFar });
    carveLookoutWindowZ(g, { wx, wy: y2Win, zWall: C, dirZ: -1, halfW: 9, height: 24, pal, glassSpecs, isFar, hoodProj: 3 });
  }

  // Left (x = A): 1F 2 windows (keeping stair flight clear at z = C+12..C+46) + 2F 3 panoramic windows = 5
  for (const wz of [MID_Z, D - 16]) {
    carveLookoutWindowX(g, { xWall: A, wy: y1Win, wz, dirX: -1, halfD: 7, height: 18, pal, glassSpecs, isFar });
  }
  for (const wz of [C + 16, MID_Z, D - 16]) {
    carveLookoutWindowX(g, { xWall: A, wy: y2Win, wz, dirX: -1, halfD: 9, height: 24, pal, glassSpecs, isFar, hoodProj: 3 });
  }

  // Right (x = B): 1F 3 windows + 2F 3 panoramic windows = 6
  for (const wz of [C + 16, MID_Z, D - 16]) {
    carveLookoutWindowX(g, { xWall: B, wy: y1Win, wz, dirX: 1, halfD: 7, height: 18, pal, glassSpecs, isFar });
    carveLookoutWindowX(g, { xWall: B, wy: y2Win, wz, dirX: 1, halfD: 9, height: 24, pal, glassSpecs, isFar, hoodProj: 3 });
  }

  /* ==========================================================================
   * 5. WALKABLE 2-STORY INTERIOR: STAIRCASE, ARCHERY RACK & 2F MAP TABLE
   * ======================================================================== */
  const stairX = A + 7; // 39..54 (width = 16 cells = 1.0m)
  const stairW = 16;
  const stairTreads = 17;
  const stairRise = 3;
  const stairRun = 4;
  const stairStartZ = D - 16; // 112 -> runs north to 44
  const stairEndZ = stairStartZ - stairTreads * stairRun; // 44

  if (!isFar) {
    // Clear stairwell opening in 2F floor slab
    clearRegion(g, stairX, FLOOR2 - 3, stairEndZ + 1, stairX + stairW - 1, FLOOR2 + 2, stairStartZ + 1);
    // Solid stair landing support post
    fillRegion(g, stairX, GRADE, stairEndZ - 1, stairX + stairW - 1, FLOOR2 - 1, stairEndZ + 1, pal.barkLog);
    for (let i = 0; i < stairTreads; i += 1) {
      const ty = GRADE - 1 + (i + 1) * stairRise;
      const tz = stairStartZ - i * stairRun;
      const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
      fillRegion(g, stairX, botY, tz - stairRun, stairX + stairW - 1, ty, tz, pal.floorTimber);
      fillRegion(g, stairX, botY, tz - stairRun, stairX + 1, ty + 3, tz, pal.barkLog);
      fillRegion(g, stairX + stairW - 2, botY, tz - stairRun, stairX + stairW - 1, ty + 3, tz, pal.barkLog);
    }
    // 2F stairwell safety handrail
    fillRegion(g, stairX + stairW, FLOOR2, stairEndZ, stairX + stairW + 1, FLOOR2 + 13, stairStartZ + 1, pal.honeyCedar);

    // 1F interior fixed timber archery rack & patrol bench along East wall
    fillRegion(g, B - 14, GRADE, C + 24, B - 7, GRADE + 7, D - 24, pal.honeyCedar);
    fillRegion(g, B - 9, GRADE + 8, C + 28, B - 7, GRADE + 26, C + 30, pal.barkLog);
    fillRegion(g, B - 9, GRADE + 8, D - 30, B - 7, GRADE + 26, D - 28, pal.barkLog);
    fillRegion(g, B - 9, GRADE + 22, C + 28, B - 7, GRADE + 24, D - 28, pal.barkLog);

    // 2F interior central lookout map table & scout stool
    fillRegion(g, MID - 8, FLOOR2, MID_Z - 7, MID - 6, FLOOR2 + 11, MID_Z - 5, pal.barkLog);
    fillRegion(g, MID + 6, FLOOR2, MID_Z - 7, MID + 8, FLOOR2 + 11, MID_Z - 5, pal.barkLog);
    fillRegion(g, MID - 8, FLOOR2, MID_Z + 5, MID - 6, FLOOR2 + 11, MID_Z + 7, pal.barkLog);
    fillRegion(g, MID + 6, FLOOR2, MID_Z + 5, MID + 8, FLOOR2 + 11, MID_Z + 7, pal.barkLog);
    fillRegion(g, MID - 10, FLOOR2 + 12, MID_Z - 9, MID + 10, FLOOR2 + 13, MID_Z + 9, pal.honeyCedar);
    fillRegion(g, MID - 7, FLOOR2 + 14, MID_Z - 6, MID + 7, FLOOR2 + 14, MID_Z + 6, pal.parchment);
  }

  /* ==========================================================================
   * 6. STEEP SWEPT-EAVE BARK-SHINGLE HIPPED ROOF & GLAZED TREETOP CUPOLA
   * ======================================================================== */
  const over = 15; // Wide anti-rain overhang covering the 2F cantilevered gallery
  const rise = 34;
  function roofHeight(x, z) {
    const u = Math.abs(x - MID) / Math.max(1, B - MID);
    const v = Math.abs(z - MID_Z) / Math.max(1, D - MID_Z);
    const t = Math.max(u, v);
    const cornerFlare = Math.pow(Math.min(u, v), 2.5) * 6;
    const kick = Math.pow(t, 4) * 5;
    return PLATE + 2 + Math.round(rise * Math.max(0, 1 - t * 0.92) + kick + cornerFlare);
  }

  for (let z = C - over; z <= D + over; z += 1) {
    for (let x = A - over; x <= B + over; x += 1) {
      const h = roofHeight(x, z);
      const low = Math.min(h - 2, roofHeight(x - 1, z), roofHeight(x, z - 1));
      const onWall =
        x >= A && x <= B && z >= C && z <= D &&
        Math.min(x - A, B - x, z - C, D - z) < 5;
      if (onWall) {
        for (let y = Math.min(PLATE - 2, low); y <= Math.max(PLATE + 1, low); y += 1) {
          g.set(x, y, z, pal.barkLog(x, y, z));
        }
        (g.roofSeams ??= []).push([x, z, PLATE, Math.max(PLATE + 1, h)]);
      }
      const isEdge = x === A - over || x === B + over || z === C - over || z === D + over;
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, isEdge ? pal.barkLog(x, y, z) : pal.barkShingle(x, y, z));
      }
    }
  }

  // Upper Glazed Treetop Lookout Cupola & Brass Weathervane Spire (y = 148..183)
  const cupHalf = 14;
  const cupY0 = PLATE + 28; // 146
  const cupY1 = PLATE + 46; // 164
  fillRegion(g, MID - cupHalf, cupY0, MID_Z - cupHalf, MID + cupHalf, cupY1, MID_Z + cupHalf, pal.barkLog);
  clearRegion(g, MID - cupHalf + 3, cupY0 + 3, MID_Z - cupHalf + 3, MID + cupHalf - 3, cupY1 - 2, MID_Z + cupHalf - 3);
  // 2 open glazed cupola lookout windows (front & rear) + side slats -> total 24 glassPanes
  clearRegion(g, MID - 8, cupY0 + 5, MID_Z - cupHalf - 1, MID + 8, cupY1 - 3, MID_Z + cupHalf + 1);
  clearRegion(g, MID - cupHalf - 1, cupY0 + 5, MID_Z - 8, MID + cupHalf + 1, cupY1 - 3, MID_Z + 8);
  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: cupY0 + 10.5,
    cellZ: MID_Z + cupHalf - 1.5,
    wCells: 15,
    hCells: 10,
    rot: [0, 0, 0],
    tint: 0xe2f6fa,
  });
  glassSpecs.push({
    cellX: MID + 0.5,
    cellY: cupY0 + 10.5,
    cellZ: MID_Z - cupHalf + 1.5,
    wCells: 15,
    hCells: 10,
    rot: [0, 0, 0],
    tint: 0xe2f6fa,
  });
  // Warm treetop beacon lantern inside cupola
  fillRegion(g, MID - 2, cupY0 + 7, MID_Z - 2, MID + 2, cupY0 + 11, MID_Z + 2, pal.lamp, MAT_LAMP);
  fillRegion(g, MID - 1, cupY0 + 12, MID_Z - 1, MID + 1, cupY1 - 1, MID_Z + 1, pal.iron, MAT_METAL);

  // Steep Cupola Pyramidal Roof & Brass Wind-Vane Finial
  for (let s = 0; s <= 14; s += 1) {
    const r = Math.max(1, Math.round((cupHalf + 5) * (1 - s / 15)));
    fillRegion(g, MID - r, cupY1 + s, MID_Z - r, MID + r, cupY1 + s, MID_Z + r, pal.barkShingle);
  }
  fillRegion(g, MID, cupY1 + 14, MID_Z, MID, cupY1 + 21, MID_Z, pal.brass, MAT_METAL);
  fillRegion(g, MID - 4, cupY1 + 18, MID_Z, MID + 4, cupY1 + 19, MID_Z, pal.brass, MAT_METAL);

  // Ensure main entrance threshold & portal remain 100% clear
  fillRegion(g, MID - 11, 0, D - 5, MID + 11, GRADE - 1, D + 10, pal.floorTimber);
  clearRegion(g, MID - 11, GRADE, D - 6, MID + 11, GRADE + 37, D + 12);

  g.pruneFloatingVoxels({ policy: 'ground' });
}

function buildShellSpec(mapper) {
  const rx0 = mapper.toX(A + 5);
  const rx1 = mapper.toX(B - 4);
  const rz0 = mapper.toZ(C + 5);
  const rz1 = mapper.toZ(D - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const doorRect = Object.freeze({
    x: mapper.toX(MID + 0.5),
    z: mapper.toZ(D - 1),
    hx: +(11 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const stairRect = Object.freeze({
    x: mapper.toX(A + 15),
    z: mapper.toZ(78),
    hx: +(8 * VS).toFixed(4),
    hz: +(34 * VS).toFixed(4),
  });
  const winRects = Object.freeze([
    Object.freeze({ x: mapper.toX(A + 17), z: mapper.toZ(D - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: mapper.toX(B - 17), z: mapper.toZ(D - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: mapper.toX(MID), z: mapper.toZ(C + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ranger_archery_gear_room',
        kind: 'catfolk_ranger_gear',
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        id: 'panoramic_treetop_lookout_chamber',
        kind: 'catfolk_lookout_watchroom',
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const pal = {
    boulderFoot: paint('ashlar', 0x474d42),
    mossStone: paint('ashlar', 0x5b6452),
    mossTop: makeBandStone(0x4f7444, 0x3f6136),
    barkLog: makeBandTimber(0x533522),
    honeyCedar: makeBandTimber(0x9b6e3d),
    rattan: makeBandTimber(0xc59d5f),
    barkPlaster: paint('plaster', 0xe1d4b8),
    floorTimber: makeBandTimber(0x76512f),
    barkShingle: makeBandShingle(0x5a422b, 0x42663c),
    quiverLeather: makeBandTimber(0x7e4228),
    berryCluster: makeBandTimber(0x9e323c),
    parchment: makeBandStone(0xebdfc2, 0xdccfa9),
    iron: makeBandTimber(0x363b42),
    brass: makeBandTimber(0xd2a242),
    lamp: () => 0xffda86,
  };
  const PAL_MAT = new Map([
    [pal.boulderFoot, 'ashlar'],
    [pal.mossStone, 'ashlar'],
    [pal.mossTop, 'foliage'],
    [pal.barkLog, 'timber'],
    [pal.honeyCedar, 'timber'],
    [pal.rattan, 'timber'],
    [pal.barkPlaster, 'plaster'],
    [pal.floorTimber, 'timber'],
    [pal.barkShingle, 'tile'],
    [pal.quiverLeather, 'fabric'],
    [pal.berryCluster, 'foliage'],
    [pal.parchment, 'fabric'],
    [pal.iron, MAT_METAL],
    [pal.brass, 'brass'],
    [pal.lamp, MAT_LAMP],
  ]);
  g._palMat = PAL_MAT;
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'timber');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'timber');

  const glassSpecs = [];
  buildCatfolkLookoutLodge(g, pal, glassSpecs, isFar);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: -hd }),
      Object.freeze({ x: -hw, y: ORIGIN_Y, z: hd }),
      Object.freeze({ x: hw, y: ORIGIN_Y, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        rotation: Object.freeze([...gs.rot]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        tint: gs.tint,
      })
    )
  );

  // 12 Wind-Signal Patrol Banners & Scout Canopy Streamers across all 4 facades + launch crossbar
  const clothRaw = [
    // Front launch crossbar & eave wind-signal flags (4)
    { gx: MID - 14, gy: PLATE - 6, gz: D + 24, size: [0.55, 1.75], tint: 0xc23f32, phase: 0.1 },
    { gx: MID + 14, gy: PLATE - 6, gz: D + 24, size: [0.55, 1.75], tint: 0xdba032, phase: 0.8 },
    { gx: A - 6, gy: PLATE - 10, gz: D + 14, size: [0.70, 1.55], tint: 0x2f704c, phase: 0.3 },
    { gx: B + 6, gy: PLATE - 10, gz: D + 14, size: [0.70, 1.55], tint: 0x2f7d84, phase: 1.2 },
    // West gallery wind-signal streamers (3)
    { gx: A - 14, gy: PLATE - 10, gz: C + 14, size: [0.70, 1.65], tint: 0xdba032, rot: [0, 1.570796, 0], phase: 0.4 },
    { gx: A - 14, gy: PLATE - 10, gz: MID_Z, size: [0.70, 1.65], tint: 0xc23f32, rot: [0, 1.570796, 0], phase: 1.3 },
    { gx: A - 14, gy: PLATE - 10, gz: D - 14, size: [0.70, 1.65], tint: 0x2f704c, rot: [0, 1.570796, 0], phase: 2.1 },
    // East gallery wind-signal streamers (3)
    { gx: B + 14, gy: PLATE - 10, gz: C + 14, size: [0.70, 1.65], tint: 0x2f7d84, rot: [0, 1.570796, 0], phase: 0.6 },
    { gx: B + 14, gy: PLATE - 10, gz: MID_Z, size: [0.70, 1.65], tint: 0xdba032, rot: [0, 1.570796, 0], phase: 1.5 },
    { gx: B + 14, gy: PLATE - 10, gz: D - 14, size: [0.70, 1.65], tint: 0xc23f32, rot: [0, 1.570796, 0], phase: 2.4 },
    // Rear gallery wind-signal banners (2)
    { gx: MID - 22, gy: PLATE - 10, gz: C - 14, size: [0.70, 1.65], tint: 0x2f704c, phase: 0.9 },
    { gx: MID + 22, gy: PLATE - 10, gz: C - 14, size: [0.70, 1.65], tint: 0xdba032, phase: 1.9 },
  ];

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(cp.gx), mapper.toY(cp.gy), mapper.toZ(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: 0.14,
        phase: cp.phase,
      })
    )
  );

  const shellSpec = buildShellSpec(mapper);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);

  // Strict foundation Y-offset directly on handle.object3D.buffers[i].positions[k + 1]
  const yShift = ORIGIN_Y;
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const buf = handle.object3D.buffers[i];
    const pos = buf.positions;
    for (let k = 0; k < pos.length; k += 3) {
      pos[k + 1] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  handle.groundOffsetY = 0;
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8597,"y":0,"z":0.1031},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8597,"y":0,"z":-0.6469},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8597,"y":0,"z":0.1031},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.8597,"y":0,"z":-0.0763},"yaw":3.1416},"contactLocal":{"position":{"x":0.8597,"y":0,"z":-0.7762},"yaw":3.1416},"exitLocal":{"position":{"x":0.8597,"y":0,"z":-0.0763},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8597,0,-0.6469],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.8597,0,-0.7762],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.9876,12.425,9.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7423,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4934,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7423,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.4934,"z":0,"hx":1.6179,"hz":3.2775,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.6579,"z":0,"hx":1.4534,"hz":3.2775,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.4934,"z":0,"hx":1.6179,"hz":3.2775,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.6579,"z":0,"hx":1.4534,"hz":3.2775,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.6845,0,0],[0.9312,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.6845,3.25,0],[0.9312,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.4934,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.6579,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.4934,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.6579,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.7423,"z":0,"hx":1.3689,"hz":3.2775,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.409,"z":0,"hx":1.7024,"hz":3.2775,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.7423,"z":0,"hx":1.3689,"hz":3.2775,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.409,"z":0,"hx":1.7024,"hz":3.2775,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.0578,0,0],[0.5578,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.0578,3.25,0],[0.5578,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.7423,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.409,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.7423,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.409,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
  }
  return handle;
}
export const buildVisual = build;
