/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la12_beast_tamer_paddock.js
 * LA12 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c6_guild_beast_tamer_paddock` (Beast Tamer Paddock / 驯兽围院)
 *
 * Signature Frontier Guild Beast-Tamer Compound & Tectonic Systems:
 *  1. Deep Grounded Fieldstone Foundation & Packed-Earth Training Yard: 16-cell (-1.00m) solid
 *     stone foundation beneath the entire paddock perimeter, twin gate piers, and two-story beast
 *     barn, topped with warm packed-earth training arena paving and dressed stone thresholds.
 *  2. Front Stone-Pier Heavy Timber Gatehouse: monumental twin stone piers supporting a pitched
 *     shingle timber gate roof, forged-iron beast-crest hanging guild signboard with brass horns,
 *     storm lanterns (`emissive_lamp`), and twin fluttering guild banners (`clothParts`).
 *  3. Two-Story Half-Timbered Heavy Beast Barn & Hayloft: ground-floor beast stalls with timber
 *     partitions and golden straw bedding, interior solid timber staircase rising to the full-span
 *     2F hayloft, steep pitched cedar-shingle gable roof, projecting front hay-hoist beam with
 *     rotating iron-and-brass pulley wheel (`kineticParts`), and shuttered windows (`glassPanes`).
 *  4. Three-Sided Iron-Banded Corral Enclosure, Trainer Observation Deck & Dry Stone Trough:
 *     rough-stone dwarf walls with iron-banded heavy cedar rails, West-flank raised wooden trainer
 *     observation deck with access stairs and canvas sun-canopy (`clothParts`), and East-flank
 *     clean recessed dry-laid stone drinking trough (zero baked water voxels; exact basin bounds
 *     exported in `waterTroughMeta` for procedural water hookup) plus saddlery shade awning.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, thatch, iron, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_beast_tamer_paddock';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fieldstone foundation skirt -> minY = -1.00m
const ORIGIN_Y = 0;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 224;
const DIM_Y = 180;
const DIM_Z = 212;

// Compound perimeter bounds
const PLAN_A = 22;
const PLAN_B = 202;
const PLAN_C = 24;
const PLAN_D = 188;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 112

// Rear 2-story beast barn & hayloft bounds
const BARN_Z0 = 24;
const BARN_Z1 = 96;
const BARN_ZMID = Math.floor((BARN_Z0 + BARN_Z1) / 2); // 60
const FLOOR2_Y = 74; // +3.625m hayloft floor
const EAVE_Y = 118; // +6.375m barn eave plate
const RIDGE_Y = 156; // +8.75m barn shingle ridge

// East flank dry-laid stone drinking trough (ZERO baked water voxels)
const TROUGH = Object.freeze({ x0: 174, x1: 188, z0: 126, z1: 154, floorY: 20, rimY: 30 });

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: EAVE_Y,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterTroughMeta = Object.freeze({
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'east_paddock_stone_trough',
      minX: toLocalX(TROUGH.x0),
      maxX: toLocalX(TROUGH.x1 + 1),
      minZ: toLocalZ(TROUGH.z0),
      maxZ: toLocalZ(TROUGH.z1 + 1),
      floorY: toLocalY(TROUGH.floorY),
      rimY: toLocalY(TROUGH.rimY),
      suggestedWaterSurfaceY: toLocalY(TROUGH.rimY - 2),
    }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '驯兽围院',
  nameEn: 'Beast Tamer Paddock',
  polityId: 'neutral_steppe_nomad_khanate',
  buildingRole: 'guild_beast_tamer_paddock',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: EAVE_Y,
  ridgeY: RIDGE_Y,
  minY: ORIGIN_Y,
  doorW: 34 / 16,
  doorH: 52 / 16,
  waterTroughMeta,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040404,
    base | 0x060605,
    base | 0x020303,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.89));
  return (x, y, z) => {
    const bandY = Math.floor(y / 24);
    const blk = Math.floor((x + (bandY & 1) * 14) / 28) + Math.floor(z / 28);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 24) + Math.floor(x / 28) + Math.floor(z / 28)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.86));
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 28) + Math.floor(z / 28) + course) & 1];
  };
}

function makeMaterials() {
  return {
    stoneBase: paint('ashlar', 0x59534a),
    stoneQuoin: paint('ashlar', 0x857b6d),
    stoneLight: paint('ashlar', 0x8f8577),
    stuccoWall: paint('plaster', 0xcfb898),
    timberDark: paint('timber', 0x4c331f),
    timberFrame: paint('timber', 0x5c3f27),
    timberWarm: paint('timber', 0x7c5636),
    plankFloor: paint('timber', 0x8a6944),
    yardEarth: paint('ashlar', 0xa8875e),
    roofShingle: paint('tile', 0x634b37),
    roofRidge: paint('tile', 0x947558),
    shutterGreen: paint('timber', 0x4d6644),
    strawGold: paint('thatch', 0xd9b862),
    ironDark: paint('metal', 0x332f2a),
    ironLight: paint('metal', 0x524c45),
    brassAccent: paint('metal', 0xc49a48),
    lanternGlow: () => 0xffc24f,
    awningGreen: 0x527344,
    awningCream: 0xe8d9be,
    bannerAmber: 0xb86f2c,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const ix1 = Math.min(g.dimX - 1, Math.floor(Math.max(x0, x1)));
  const iy0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const iy1 = Math.min(g.dimY - 1, Math.floor(Math.max(y0, y1)));
  const iz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const iz1 = Math.min(g.dimZ - 1, Math.floor(Math.max(z0, z1)));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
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

/* ============================================================================
 * 1. Grounded Fieldstone Plinth, Packed-Earth Arena & Stone Thresholds
 * ========================================================================== */

function buildCompoundFoundation(g, m) {
  // Deep solid fieldstone plinth beneath entire compound (y = 0..GRADE)
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, GRADE - 2, PLAN_D + 6, m.stoneBase);
  // Warm packed-earth training arena floor inside paddock courtyard
  fillBox(g, PLAN_A + 2, GRADE - 1, BARN_Z1, PLAN_B - 2, GRADE, PLAN_D - 2, m.yardEarth);
  // Dressed stone floor inside the heavy beast barn
  fillBox(g, PLAN_A, GRADE - 1, BARN_Z0, PLAN_B, GRADE, BARN_Z1, m.stoneQuoin);
  // Stone-flagged entry walkway from front timber gatehouse into barn aisle
  fillBox(g, PLAN_MID - 16, GRADE, BARN_Z1, PLAN_MID + 16, GRADE, PLAN_D + 6, m.stoneQuoin);
}

/* ============================================================================
 * 2. Rear Two-Story Half-Timbered Beast Barn, Hayloft & Hoist Pulley (`kineticParts`)
 * ========================================================================== */

function carveShutteredWindowZ(g, m, cx, y0, y1, wallZ, dir, halfW, glassRaw) {
  const zIn = dir > 0 ? wallZ - 6 : wallZ;
  const zOut = dir > 0 ? wallZ : wallZ + 6;
  clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);

  // Timber sill, header & forest-green flanking wooden shutters projecting outward
  fillBox(g, cx - halfW - 2, y0 - 2, wallZ + dir * 1, cx + halfW + 2, y0 - 1, wallZ + dir * 3, m.timberFrame);
  fillBox(g, cx - halfW - 2, y1 + 1, wallZ + dir * 1, cx + halfW + 2, y1 + 2, wallZ + dir * 3, m.timberFrame);
  fillBox(g, cx - halfW - 6, y0, wallZ + dir * 1, cx - halfW - 1, y1, wallZ + dir * 2, m.shutterGreen);
  fillBox(g, cx + halfW + 1, y0, wallZ + dir * 1, cx + halfW + 6, y1, wallZ + dir * 2, m.shutterGreen);

  // Recessed timber mullion cross
  const fz = wallZ - dir * 2;
  fillBox(g, cx, y0, fz, cx, y1, fz, m.timberDark);
  fillBox(g, cx - halfW, Math.floor((y0 + y1) / 2), fz, cx + halfW, Math.floor((y0 + y1) / 2), fz, m.timberDark);

  glassRaw.push({
    gx: cx,
    gy: (y0 + y1) * 0.5,
    gz: fz,
    rot: [0, dir > 0 ? 0 : Math.PI, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: 0xf0d6a0,
  });
}

function carveShutteredWindowX(g, m, cz, y0, y1, wallX, dir, halfW, glassRaw) {
  const xIn = dir > 0 ? wallX - 6 : wallX;
  const xOut = dir > 0 ? wallX : wallX + 6;
  clearBox(g, xIn, y0, cz - halfW, xOut, y1, cz + halfW);

  fillBox(g, wallX + dir * 1, y0 - 2, cz - halfW - 2, wallX + dir * 3, y0 - 1, cz + halfW + 2, m.timberFrame);
  fillBox(g, wallX + dir * 1, y1 + 1, cz - halfW - 2, wallX + dir * 3, y1 + 2, cz + halfW + 2, m.timberFrame);
  fillBox(g, wallX + dir * 1, y0, cz - halfW - 6, wallX + dir * 2, y1, cz - halfW - 1, m.shutterGreen);
  fillBox(g, wallX + dir * 1, y0, cz + halfW + 1, wallX + dir * 2, y1, cz + halfW + 6, m.shutterGreen);

  const fx = wallX - dir * 2;
  fillBox(g, fx, y0, cz, fx, y1, cz, m.timberDark);
  fillBox(g, fx, Math.floor((y0 + y1) / 2), cz - halfW, fx, Math.floor((y0 + y1) / 2), cz + halfW, m.timberDark);

  glassRaw.push({
    gx: fx,
    gy: (y0 + y1) * 0.5,
    gz: cz,
    rot: [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: 0xf0d6a0,
  });
}

function buildBeastBarnAndHayloft(g, m, glassRaw, kineticRaw) {
  const wallT = 5;

  // Lower stone wainscot (y = GRADE..42) + Upper warm stucco half-timbered walls (y = 43..EAVE_Y)
  const barnWallCol = (x, y, z) => (y <= 42 ? m.stoneBase(x, y, z) : m.stuccoWall(x, y, z));
  fillBox(g, PLAN_A, GRADE, BARN_Z0, PLAN_B, EAVE_Y, BARN_Z0 + wallT - 1, barnWallCol);
  fillBox(g, PLAN_A, GRADE, BARN_Z1 - wallT + 1, PLAN_B, EAVE_Y, BARN_Z1, barnWallCol);
  fillBox(g, PLAN_A, GRADE, BARN_Z0, PLAN_A + wallT - 1, EAVE_Y, BARN_Z1, barnWallCol);
  fillBox(g, PLAN_B - wallT + 1, GRADE, BARN_Z0, PLAN_B, EAVE_Y, BARN_Z1, barnWallCol);

  // Full-span 2F timber hayloft floor slab (y = FLOOR2_Y..FLOOR2_Y + 3)
  fillBox(g, PLAN_A + 2, FLOOR2_Y, BARN_Z0 + 2, PLAN_B - 2, FLOOR2_Y + 3, BARN_Z1 - 2, m.plankFloor);

  // Heavy half-timbering exterior posts, sill beams & horizontal stringcourses on all 4 barn walls
  for (const [zFace, dir] of [[BARN_Z1, 1], [BARN_Z0, -1]]) {
    // Horizontal timber girth beams
    for (const by of [42, FLOOR2_Y - 1, EAVE_Y - 3]) {
      fillBox(g, PLAN_A - 1, by, zFace + dir * 1, PLAN_B + 1, by + 3, zFace + dir * 2, m.timberFrame);
    }
    // Vertical timber structural posts every ~28 cells
    for (let px = PLAN_A + 2; px <= PLAN_B - 2; px += 28) {
      fillBox(g, px - 1, 42, zFace + dir * 1, px + 2, EAVE_Y, zFace + dir * 2, m.timberFrame);
    }
    // Stepped stone corner & bay buttress piers on lower stone wainscot
    const stamp = wallFrame(g, dir > 0 ? 'front' : 'rear', zFace);
    for (const px of [PLAN_A + 5, 84, 140, PLAN_B - 5]) {
      steppedPier(stamp, {
        center: px,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: 0x59534a,
        trim: 0x857b6d,
      });
    }
  }
  for (const [xFace, dir] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    for (const by of [42, FLOOR2_Y - 1, EAVE_Y - 3]) {
      fillBox(g, xFace + dir * 1, by, BARN_Z0 - 1, xFace + dir * 2, by + 3, BARN_Z1 + 1, m.timberFrame);
    }
    for (const pz of [BARN_Z0 + 4, BARN_ZMID, BARN_Z1 - 4]) {
      fillBox(g, xFace + dir * 1, 42, pz - 2, xFace + dir * 2, EAVE_Y, pz + 2, m.timberFrame);
    }
    const stamp = wallFrame(g, dir > 0 ? 'right' : 'left', xFace);
    for (const pz of [BARN_Z0 + 6, BARN_Z1 - 6]) {
      steppedPier(stamp, {
        center: pz,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: 0x59534a,
        trim: 0x857b6d,
      });
    }
  }

  // Wide Central 1F Barn Archway Opening onto Paddock Courtyard (+Z, x = 94..130, y = GRADE+1..62)
  clearBox(g, 94, GRADE + 1, BARN_Z1 - 7, 130, 50, BARN_Z1 + 4);
  for (let dy = 1; dy <= 16; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dy * dy)));
    clearBox(g, PLAN_MID - dxMax, 50 + dy, BARN_Z1 - 7, PLAN_MID + dxMax, 50 + dy, BARN_Z1 + 4);
  }
  const barnFrontStamp = wallFrame(g, 'front', BARN_Z1);
  archRing(barnFrontStamp, {
    center: PLAN_MID,
    spring: 50,
    radius: 18,
    thickness: 4,
    depth: 3,
    stone: 0x857b6d,
    joint: 0x454039,
    key: 0xc49a48,
  });

  // 2F Front Hayloft Double Loading Doorway (x = 100..124, y = FLOOR2_Y+4..EAVE_Y-6) + Open Timber Shutters
  clearBox(g, 100, FLOOR2_Y + 4, BARN_Z1 - 6, 124, EAVE_Y - 6, BARN_Z1 + 3);
  fillBox(g, 98, FLOOR2_Y + 3, BARN_Z1 + 1, 126, FLOOR2_Y + 5, BARN_Z1 + 4, m.timberDark);
  // Open hinged double barn loft doors folded back with iron strap hinges
  for (const [dx0, dx1] of [[88, 98], [126, 136]]) {
    fillBox(g, dx0, FLOOR2_Y + 5, BARN_Z1 + 1, dx1, EAVE_Y - 7, BARN_Z1 + 2, m.timberWarm);
    fillBox(g, dx0, FLOOR2_Y + 12, BARN_Z1 + 3, dx1, FLOOR2_Y + 13, BARN_Z1 + 3, m.ironDark, MAT_METAL);
    fillBox(g, dx0, EAVE_Y - 14, BARN_Z1 + 3, dx1, EAVE_Y - 13, BARN_Z1 + 3, m.ironDark, MAT_METAL);
  }

  // Shuttered Glass Windows (`glassPanes`) on all 4 barn facades
  for (const wx of [54, 170]) {
    carveShutteredWindowZ(g, m, wx, GRADE + 28, GRADE + 48, BARN_Z1, 1, 7, glassRaw);
    carveShutteredWindowZ(g, m, wx, FLOOR2_Y + 12, EAVE_Y - 10, BARN_Z1, 1, 7, glassRaw);
  }
  for (const wx of [54, PLAN_MID, 170]) {
    carveShutteredWindowZ(g, m, wx, GRADE + 28, GRADE + 48, BARN_Z0, -1, 7, glassRaw);
    carveShutteredWindowZ(g, m, wx, FLOOR2_Y + 12, EAVE_Y - 10, BARN_Z0, -1, 7, glassRaw);
  }
  for (const [xFace, dir] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    carveShutteredWindowX(g, m, BARN_ZMID, GRADE + 28, GRADE + 48, xFace, dir, 7, glassRaw);
    carveShutteredWindowX(g, m, BARN_ZMID, FLOOR2_Y + 12, EAVE_Y - 10, xFace, dir, 7, glassRaw);
  }

  // Steep Pitched Cedar-Shingle Gable Roof (ridge along X at z = BARN_ZMID, overhang 5 cells)
  const halfSpan = Math.floor((BARN_Z1 - BARN_Z0) / 2) + 5; // 41
  const roofH = RIDGE_Y - EAVE_Y; // 38
  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = EAVE_Y + Math.round((1 - dz / halfSpan) * roofH);
    for (const sz of [-1, 1]) {
      const z = BARN_ZMID + sz * dz;
      // Fill West & East half-timbered gable triangles beneath roof
      if (dz <= halfSpan - 5) {
        fillBox(g, PLAN_A, EAVE_Y, z, PLAN_A + wallT - 1, ry, z, m.stuccoWall);
        fillBox(g, PLAN_B - wallT + 1, EAVE_Y, z, PLAN_B, ry, z, m.stuccoWall);
      }
      // Cedar shingle roof slopes
      fillBox(g, PLAN_A - 5, ry, z, PLAN_B + 5, ry + 2, z, m.roofShingle);
      if (ry > EAVE_Y + 2) {
        fillBox(g, PLAN_A - 3, ry - 1, z, PLAN_B + 3, ry - 1, z, m.timberDark);
      }
    }
  }
  // Warm timber ridge beam & gable bargeboards
  fillBox(g, PLAN_A - 6, RIDGE_Y + 2, BARN_ZMID - 2, PLAN_B + 6, RIDGE_Y + 5, BARN_ZMID + 2, m.roofRidge);

  // Projecting Front Hay-Hoist Gable Hood & Rotating Pulley Wheel (`kineticParts`)
  fillBox(g, PLAN_MID - 14, EAVE_Y + 2, BARN_Z1, PLAN_MID + 14, EAVE_Y + 14, BARN_Z1 + 14, m.roofShingle);
  clearBox(g, PLAN_MID - 11, EAVE_Y, BARN_Z1 + 1, PLAN_MID + 11, EAVE_Y + 10, BARN_Z1 + 14);
  // Heavy cantilever hoist timber beam projecting out to z = BARN_Z1 + 16
  fillBox(g, PLAN_MID - 2, EAVE_Y + 4, BARN_Z1 - 4, PLAN_MID + 2, EAVE_Y + 8, BARN_Z1 + 16, m.timberDark);
  // Suspended iron pulley yoke & rotating brass sheave wheel
  const pulZ = BARN_Z1 + 13;
  const pulY = EAVE_Y - 1;
  fillBox(g, PLAN_MID - 2, pulY, pulZ - 2, PLAN_MID + 2, EAVE_Y + 4, pulZ + 2, m.ironDark, MAT_METAL);
  fillBox(g, PLAN_MID - 1, pulY - 4, pulZ - 4, PLAN_MID + 1, pulY + 4, pulZ + 4, m.brassAccent, MAT_METAL);
  // Hanging hoist iron hook chain
  fillBox(g, PLAN_MID, pulY - 18, pulZ, PLAN_MID, pulY - 4, pulZ, m.ironLight, MAT_METAL);
  kineticRaw.push({
    id: 'hayloft_hoist_pulley',
    gx: PLAN_MID,
    gy: pulY,
    gz: pulZ,
    axis: 'x',
    kind: 'pulley',
    speed: 0.65,
    radius: 4 * VS,
  });

  // 1F Interior Beast Stalls, Straw Bedding & Solid Timber Staircase to 2F Hayloft
  // West stall partitions (x = 30..84) + golden straw mounds
  fillBox(g, 56, GRADE + 1, BARN_Z0 + 6, 59, GRADE + 22, BARN_Z0 + 44, m.timberFrame);
  fillBox(g, 82, GRADE + 1, BARN_Z0 + 6, 85, GRADE + 22, BARN_Z0 + 44, m.timberFrame);
  fillBox(g, 32, GRADE + 1, BARN_Z0 + 8, 52, GRADE + 5, BARN_Z0 + 30, m.strawGold);
  fillBox(g, 62, GRADE + 1, BARN_Z0 + 8, 78, GRADE + 5, BARN_Z0 + 30, m.strawGold);

  // East stall partition (x = 140..164)
  fillBox(g, 140, GRADE + 1, BARN_Z0 + 6, 143, GRADE + 22, BARN_Z0 + 44, m.timberFrame);
  fillBox(g, 146, GRADE + 1, BARN_Z0 + 8, 164, GRADE + 5, BARN_Z0 + 30, m.strawGold);

  // Solid interior timber staircase rising along East-North interior wall (x = 178..194, z = 32..68)
  clearBox(g, 177, FLOOR2_Y - 1, 30, 195, FLOOR2_Y + 4, 70);
  const stairSteps = 18;
  const totalRise = FLOOR2_Y + 3 - GRADE;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + 1 + Math.round(((s + 1) / stairSteps) * totalRise);
    const sz = 66 - s * 2;
    fillBox(g, 178, Math.max(GRADE + 1, sy - 4), sz, 194, sy, sz + 2, m.timberFrame);
    fillBox(g, 178, sy, sz, 194, sy, sz + 1, m.timberWarm);
  }
  // 2F Hayloft safety guardrail beside stairwell hatch & stacked hay bales on West loft side
  fillBox(g, 176, FLOOR2_Y + 4, 30, 177, FLOOR2_Y + 14, 70, m.timberDark);
  fillBox(g, 30, FLOOR2_Y + 4, BARN_Z0 + 10, 62, FLOOR2_Y + 18, BARN_Z0 + 36, m.strawGold);
}

/* ============================================================================
 * 3. Front Heavy Timber Gatehouse, Iron-Banded Corral, Trainer Deck & Dry Stone Trough
 * ========================================================================== */

function buildCorralGatehouseAndDeck(g, m, clothRaw) {
  // 1. Three-Sided Fieldstone Dwarf Wall + Iron-Banded Heavy Cedar Corral Fencing (z = BARN_Z1..PLAN_D)
  // West wall (x = PLAN_A..PLAN_A + 5), East wall (x = PLAN_B - 5..PLAN_B), Front wall (z = PLAN_D - 5..PLAN_D)
  fillBox(g, PLAN_A, GRADE, BARN_Z1, PLAN_A + 5, GRADE + 16, PLAN_D, m.stoneBase);
  fillBox(g, PLAN_A - 1, GRADE + 17, BARN_Z1, PLAN_A + 6, GRADE + 18, PLAN_D, m.stoneQuoin);
  fillBox(g, PLAN_B - 5, GRADE, BARN_Z1, PLAN_B, GRADE + 16, PLAN_D, m.stoneBase);
  fillBox(g, PLAN_B - 6, GRADE + 17, BARN_Z1, PLAN_B + 1, GRADE + 18, PLAN_D, m.stoneQuoin);
  // Front dwarf wall split around the central gatehouse
  fillBox(g, PLAN_A, GRADE, PLAN_D - 5, 80, GRADE + 16, PLAN_D, m.stoneBase);
  fillBox(g, PLAN_A, GRADE + 17, PLAN_D - 6, 80, GRADE + 18, PLAN_D + 1, m.stoneQuoin);
  fillBox(g, 144, GRADE, PLAN_D - 5, PLAN_B, GRADE + 16, PLAN_D, m.stoneBase);
  fillBox(g, 144, GRADE + 17, PLAN_D - 6, PLAN_B, GRADE + 18, PLAN_D + 1, m.stoneQuoin);

  // Heavy iron-banded timber corral posts & double rails along West, East & Front
  for (let pz = BARN_Z1 + 14; pz <= PLAN_D - 4; pz += 18) {
    for (const px of [PLAN_A + 2, PLAN_B - 3]) {
      fillBox(g, px - 1, GRADE + 18, pz - 1, px + 2, GRADE + 42, pz + 2, m.timberFrame);
      fillBox(g, px - 2, GRADE + 38, pz - 2, px + 3, GRADE + 40, pz + 3, m.ironDark, MAT_METAL);
    }
  }
  // Continuous double horizontal cedar rails on West & East
  for (const ry of [GRADE + 25, GRADE + 35]) {
    fillBox(g, PLAN_A + 1, ry, BARN_Z1, PLAN_A + 4, ry + 2, PLAN_D - 2, m.timberWarm);
    fillBox(g, PLAN_B - 4, ry, BARN_Z1, PLAN_B - 1, ry + 2, PLAN_D - 2, m.timberWarm);
  }
  // Front fence posts & rails flanking gatehouse
  for (const px of [34, 54, 72, 152, 170, 190]) {
    fillBox(g, px - 1, GRADE + 18, PLAN_D - 4, px + 2, GRADE + 42, PLAN_D - 1, m.timberFrame);
    fillBox(g, px - 2, GRADE + 38, PLAN_D - 5, px + 3, GRADE + 40, PLAN_D, m.ironDark, MAT_METAL);
  }
  for (const ry of [GRADE + 25, GRADE + 35]) {
    fillBox(g, PLAN_A + 2, ry, PLAN_D - 4, 80, ry + 2, PLAN_D - 1, m.timberWarm);
    fillBox(g, 144, ry, PLAN_D - 4, PLAN_B - 2, ry + 2, PLAN_D - 1, m.timberWarm);
  }

  // 2. Front Monumental Stone-Pier & Heavy Timber Guild Beast-Tamer Gatehouse (x = 80..144, z = 176..192)
  for (const [gx0, gx1] of [[80, 94], [130, 144]]) {
    fillBox(g, gx0, GRADE, 178, gx1, GRADE + 48, 192, m.stoneBase);
    fillBox(g, gx0 - 1, GRADE + 49, 177, gx1 + 1, GRADE + 52, 193, m.stoneQuoin);
    // Heavy vertical cedar gatehouse posts rising to gatehouse eaves
    fillBox(g, gx0 + 3, GRADE + 53, 181, gx1 - 3, GRADE + 72, 189, m.timberFrame);
    // Wrought-iron gate lanterns hanging on Front (+Z) face of twin piers
    const lx = gx0 < PLAN_MID ? gx0 + 7 : gx1 - 7;
    fillBox(g, lx - 1, GRADE + 36, 193, lx + 1, GRADE + 38, 197, m.ironDark, MAT_METAL);
    fillBox(g, lx - 2, GRADE + 30, 194, lx + 2, GRADE + 35, 198, m.lanternGlow, MAT_LAMP);
    fillBox(g, lx - 2, GRADE + 35, 194, lx + 2, GRADE + 36, 198, m.ironDark, MAT_METAL);
  }
  // Heavy timber lintel beam spanning gate archway (clear width 35 = 2.1875m, clear height 52 = 3.25m)
  fillBox(g, 78, GRADE + 52, 180, 146, GRADE + 58, 190, m.timberDark);
  // Forged-iron beast-crest guild signboard with brass horn silhouette suspended under lintel
  fillBox(g, PLAN_MID - 12, GRADE + 58, 191, PLAN_MID + 12, GRADE + 68, 192, m.ironDark, MAT_METAL);
  fillBox(g, PLAN_MID - 8, GRADE + 60, 193, PLAN_MID + 8, GRADE + 66, 193, m.brassAccent, MAT_METAL);
  // Pitched cedar-shingle gatehouse roof (y = GRADE + 70..GRADE + 90)
  for (let dz = 0; dz <= 14; dz += 1) {
    const ry = GRADE + 70 + Math.round((1 - dz / 14) * 18);
    for (const sz of [-1, 1]) {
      fillBox(g, 74, ry, 185 + sz * dz, 150, ry + 2, 185 + sz * dz, m.roofShingle);
    }
  }
  fillBox(g, 72, GRADE + 89, 184, 152, GRADE + 91, 186, m.roofRidge);

  // Two Fluttering Guild Beast-Tamer Banners (`clothParts`) hanging on Front Gatehouse Piers
  for (const [bx, tint] of [[87, m.awningGreen], [137, m.bannerAmber]]) {
    fillBox(g, bx - 5, GRADE + 50, 193, bx + 5, GRADE + 52, 195, m.ironDark, MAT_METAL);
    clothRaw.push({
      gx: bx,
      gy: GRADE + 39,
      gz: 195,
      rot: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)],
      tint,
      pin: 'top',
      amplitude: 0.04,
    });
  }

  // 3. West Flank Raised Beast-Tamer Observation Timber Deck + Access Stair + Canvas Canopy (`clothParts`)
  const deckY = GRADE + 36; // +2.25m elevated trainer deck
  // Heavy cedar support pilings & cross-braces
  for (const px of [28, 52]) {
    for (const pz of [112, 134, 156]) {
      fillBox(g, px, GRADE + 1, pz, px + 3, deckY + 26, pz + 3, m.timberFrame);
    }
  }
  // Walkable elevated timber observation deck plank floor
  fillBox(g, 28, deckY, 110, 56, deckY + 2, 158, m.plankFloor);
  // Timber guardrails overlooking the central training yard
  fillBox(g, 54, deckY + 3, 110, 56, deckY + 14, 112, m.timberDark);
  fillBox(g, 54, deckY + 3, 156, 56, deckY + 14, 158, m.timberDark);
  fillBox(g, 54, deckY + 13, 110, 56, deckY + 15, 158, m.timberWarm);
  fillBox(g, 54, deckY + 8, 110, 56, deckY + 9, 158, m.timberWarm);
  // Walkable wooden staircase ascending from paddock yard (z = 176 -> 158) onto trainer deck
  const deckSteps = 12;
  for (let s = 0; s < deckSteps; s += 1) {
    const sy = GRADE + 1 + Math.round(((s + 1) / deckSteps) * (deckY - GRADE));
    const sz = 176 - s * 1.5;
    fillBox(g, 34, Math.max(GRADE + 1, sy - 3), Math.round(sz), 48, sy, Math.round(sz) + 2, m.timberWarm);
  }
  // Sloped timber canopy rafters + canvas sun-canopy (`clothParts`) over trainer observation deck
  fillBox(g, 28, deckY + 26, 110, 56, deckY + 28, 112, m.timberDark);
  fillBox(g, 28, deckY + 26, 156, 56, deckY + 28, 158, m.timberDark);
  clothRaw.push({
    gx: 42,
    gy: deckY + 27,
    gz: 134,
    rot: [-Math.PI / 2, 0.08, 0],
    size: [+(28 * VS).toFixed(4), +(48 * VS).toFixed(4)],
    tint: m.awningGreen,
    pin: 'none',
    amplitude: 0.035,
  });

  // 4. East Flank Clean Recessed Dry-Laid Stone Drinking Trough (ZERO BAKED WATER VOXELS!)
  fillBox(g, TROUGH.x0 - 4, GRADE, TROUGH.z0 - 4, TROUGH.x1 + 4, TROUGH.rimY, TROUGH.z1 + 4, m.stoneBase);
  fillBox(g, TROUGH.x0 - 4, TROUGH.rimY, TROUGH.z0 - 4, TROUGH.x1 + 4, TROUGH.rimY + 1, TROUGH.z1 + 4, m.stoneQuoin);
  // Carve clean dry recessed basin down to TROUGH.floorY (no water voxels!)
  clearBox(g, TROUGH.x0, TROUGH.floorY + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimY + 3, TROUGH.z1);
  fillBox(g, TROUGH.x0, TROUGH.floorY - 1, TROUGH.z0, TROUGH.x1, TROUGH.floorY, TROUGH.z1, m.stoneLight);

  // East Flank Saddlery Lean-To Shade Awning (`clothParts`)
  for (const pz of [158, 178]) {
    fillBox(g, 172, GRADE + 1, pz, 174, GRADE + 34, pz + 2, m.timberFrame);
  }
  fillBox(g, 172, GRADE + 34, 158, 196, GRADE + 36, 160, m.timberDark);
  fillBox(g, 172, GRADE + 34, 178, 196, GRADE + 36, 180, m.timberDark);
  clothRaw.push({
    gx: 184,
    gy: GRADE + 36,
    gz: 169,
    rot: [-Math.PI / 2, -0.08, 0],
    size: [+(24 * VS).toFixed(4), +(22 * VS).toFixed(4)],
    tint: m.awningCream,
    pin: 'none',
    amplitude: 0.04,
  });

  // Low Timber Training Jump-Hurdle positioned neatly on the West-center of the arena (clear of main walkway)
  fillBox(g, 66, GRADE + 1, 134, 68, GRADE + 12, 136, m.timberFrame);
  fillBox(g, 88, GRADE + 1, 134, 90, GRADE + 12, 136, m.timberFrame);
  fillBox(g, 66, GRADE + 9, 134, 90, GRADE + 11, 136, m.timberWarm);
}

/* ============================================================================
 * 4. Structured Interior Metadata (Passable Courtyard + 2-Story Beast Barn + Deck)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 2.75]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  waterTroughMeta,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: +(5 * VS).toFixed(4),
    gateClearWidthMeters: +(35 * VS).toFixed(4),
    gateClearHeightMeters: +(52 * VS).toFixed(4),
    barnPortalClearWidthMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'paddock_training_courtyard',
      nameZh: '中央驯兽沙地练场',
      nameEn: 'Central Beast Training Courtyard',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(56),
        maxX: toLocalX(170),
        minY: 0,
        maxY: toLocalY(86),
        minZ: toLocalZ(BARN_Z1),
        maxZ: toLocalZ(PLAN_D - 5),
      }),
    }),
    Object.freeze({
      id: 'beast_barn_ground_stalls',
      nameZh: '一层重木兽栏与鞍具通道',
      nameEn: 'Ground-Floor Heavy Beast Stalls & Tack Aisle',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(BARN_Z0 + 5),
        maxZ: toLocalZ(BARN_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'trainer_observation_deck',
      nameZh: '西侧驯兽师瞭望木台',
      nameEn: 'West Trainer Elevated Observation Deck',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(28),
        maxX: toLocalX(56),
        minY: toLocalY(GRADE + 38),
        maxY: toLocalY(GRADE + 64),
        minZ: toLocalZ(110),
        maxZ: toLocalZ(158),
      }),
    }),
    Object.freeze({
      id: 'hayloft_hoist_chamber',
      nameZh: '二层草料吊装阁楼',
      nameEn: 'Second-Floor Hayloft & Hoist Chamber',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(EAVE_Y - 2),
        minZ: toLocalZ(BARN_Z0 + 5),
        maxZ: toLocalZ(BARN_Z1 - 5),
      }),
    }),
  ]),
});

/* ============================================================================
 * 5. Primary Module Builder (`build`)
 * ========================================================================== */

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildCompoundFoundation(g, m);
  buildBeastBarnAndHayloft(g, m, glassRaw, kineticRaw);
  buildCorralGatehouseAndDeck(g, m, clothRaw);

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
        tint: p.tint ?? 0xf0d6a0,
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
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.85).toFixed(2),
      })
    )
  );

  const kineticParts = Object.freeze(
    kineticRaw.map((kp) =>
      Object.freeze({
        id: kp.id,
        position: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
        axis: kp.axis,
        kind: kp.kind,
        speed: kp.speed,
        radius: +kp.radius.toFixed(4),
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
    kineticParts,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2666,"y":0,"z":-0.0984},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2666,"y":0,"z":-0.8484},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2666,"y":0,"z":-0.0984},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2666,"y":0,"z":1.2591},"yaw":3.1416},"contactLocal":{"position":{"x":1.2666,"y":0,"z":0.5091},"yaw":3.1416},"exitLocal":{"position":{"x":1.2666,"y":0,"z":1.2591},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2666,"y":0,"z":-0.3181},"yaw":3.1416},"contactLocal":{"position":{"x":1.2666,"y":0,"z":-1.0181},"yaw":3.1416},"exitLocal":{"position":{"x":1.2666,"y":0,"z":-0.3181},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.5063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2666,0,-0.8484],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2666,0,0.5091]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2666,0,-1.0181],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.8626,10.925,12.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.567,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.2002,"z":0,"hx":2.3836,"hz":4.2988,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":2.4236,"z":0,"hx":2.1602,"hz":4.2988,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.0084,0,0],[1.3435,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.2002,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[2.4236,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.567,"z":0,"hx":2.0168,"hz":4.2988,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":2.0569,"z":0,"hx":2.5269,"hz":4.2988,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.5586,0,0],[0.7935,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.567,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[2.0569,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
