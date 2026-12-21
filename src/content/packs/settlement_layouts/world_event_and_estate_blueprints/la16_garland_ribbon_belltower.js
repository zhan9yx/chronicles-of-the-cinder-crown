/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la16_garland_ribbon_belltower.js
 * LA16 Batch A Seat 4 Dedicated Mastercraft Architecture Module:
 * `c9_blp_garland_ribbon_belltower` (Garland and Ribbon Festival Belltower / 花环彩带节庆钟楼)
 *
 * Signature Civic Festival Belltower & Tectonic Systems:
 *  1. Deep Grounded Stepped White-Limestone Plinth & Corner Welcome Braziers: 16-cell (-1.00m)
 *     solid limestone foundation skirt with four-way ceremonial entry steps and four bronze corner
 *     welcome fire-braziers (`emissive_lamp`).
 *  2. Ground-Floor Four-Way Passable Festival Archway Arcade: four massive stepped corner piers
 *     framing open 2.125m x 3.00m vaulted stone arches on all four facades with deep 3D voussoir
 *     rings, gilded keystones, and sculpted spring-blossom ivy festoons.
 *  3. Middle Garland-Carved Bellringer Chamber: cantilevered limestone cornice with continuous
 *     ivy-and-blossom carved frieze, twelve recessed arched stained-glass windows (`glassPanes`),
 *     and four long royal-blue and gold jubilee banners (`clothParts`).
 *  4. Top Four-Way Open Timber-and-Stone Belfry & Swinging Cast-Bronze Bell (`kineticParts`):
 *     walkable belfry deck surrounded by garland-draped limestone balustrades and triple arched
 *     colonnades on all four faces, framing a colossal suspended bronze festival bell mounted on
 *     carved oak headstock beams.
 *  5. Steep Glazed Royal-Blue Pyramidal Spire & Flowing Corner Streamers: crisp stepped glazed-
 *     tile pyramid with gilded hip ribs, bronze spire finial, four fluttering corner ribbons
 *     (`clothParts`), and passable interior stone staircases linking 1F -> 2F -> 3F belfry.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_garland_ribbon_belltower';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid white-limestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 164;
const DIM_Y = 248;
const DIM_Z = 164;

const MID = 82;

// Main belltower footprint bounds
const PLAN_A = 32;
const PLAN_B = 132;
const PLAN_C = 32;
const PLAN_D = 132;

const FLOOR2_Y = 78; // +3.875m bellringer chamber floor
const FLOOR3_Y = 134; // +7.375m open belfry deck
const EAVE_Y = 186; // +10.625m spire eave cornice
const SPIRE_TOP_Y = 242; // +14.125m finial peak

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID,
  grade: GRADE,
  plate: EAVE_Y,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '花环彩带节庆钟楼',
  nameEn: 'Garland and Ribbon Festival Belltower',
  polityId: 'kingdom_morningstar',
  buildingRole: 'festival_belltower',
  throughPassage: true,
  stories: 3,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  floor3Y: FLOOR3_Y,
  plate: EAVE_Y,
  spireTopY: SPIRE_TOP_Y,
  minY: ORIGIN_Y,
  doorW: 34 / 16,
  doorH: 48 / 16,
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
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.91));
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
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 24) + Math.floor(z / 24) + course) & 1];
  };
}

function makeMaterials() {
  return {
    plinthStone: stoneBand(0x8c8578, 0x7a7367),
    limestoneMain: stoneBand(0xd6cfc0, 0xc7bfb0),
    limestoneTrim: () => 0xe8e2d5,
    stoneFloor: stoneBand(0xb3ab9c, 0xa29a8c),
    roofBlue: roofBand(0x344c68, 0x283c54),
    timberOak: timberBand(0x5c3e26),
    timberWarm: timberBand(0x785234),
    bronzeBell: paint('metal', 0xc99c42),
    bronzeDark: paint('metal', 0x99732c),
    goldTrim: paint('metal', 0xdfb24c),
    ironDark: () => 0x32363e,
    ivyGreen: () => 0x44783c,
    ivyDark: () => 0x34612e,
    blossomPink: paint('silk', 0xe0788c),
    blossomGold: paint('silk', 0xf2c956),
    brazierGlow: () => 0xffb648,
    brazierCore: () => 0xffdc7a,
    ribbonBlue: 0x2d4e78,
    ribbonGold: 0xdfb24c,
    ribbonRose: 0xb83846,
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
 * 1. Stepped White-Limestone Plinth, Approach Steps & Corner Welcome Braziers
 * ========================================================================== */

function buildSteppedPlinthAndBraziers(g, m) {
  // Deep solid stepped limestone foundation (y = 0..GRADE, minY = -1.00m)
  fillBox(g, 18, 0, 18, 146, 10, 146, m.plinthStone);
  fillBox(g, 22, 11, 22, 142, 14, 142, m.plinthStone);
  fillBox(g, 26, 15, 26, 138, GRADE, 138, m.stoneFloor);

  // Ceremonial four-way stepped stone approaches aligned to the 4 ground arches
  for (const [x0, z0, x1, z1] of [
    [MID - 22, 138, MID + 22, 146],
    [MID - 22, 18, MID + 22, 26],
    [18, MID - 22, 26, MID + 22],
    [138, MID - 22, 146, MID + 22],
  ]) {
    fillBox(g, x0, 11, z0, x1, 13, z1, m.limestoneTrim);
  }

  // Four Corner Festival Welcome Fire-Braziers on carved limestone pedestals
  for (const [bx, bz] of [[24, 24], [140, 24], [24, 140], [140, 140]]) {
    fillBox(g, bx - 5, 11, bz - 5, bx + 5, GRADE + 10, bz + 5, m.limestoneMain);
    fillBox(g, bx - 6, GRADE + 11, bz - 6, bx + 6, GRADE + 13, bz + 6, m.limestoneTrim);
    fillBox(g, bx - 4, GRADE + 14, bz - 4, bx + 4, GRADE + 20, bz + 4, m.bronzeDark, MAT_METAL);
    fillBox(g, bx - 5, GRADE + 18, bz - 5, bx + 5, GRADE + 20, bz + 5, m.goldTrim, MAT_METAL);
    fillBox(g, bx - 3, GRADE + 21, bz - 3, bx + 3, GRADE + 25, bz + 3, m.brazierGlow, MAT_LAMP);
    fillBox(g, bx - 1, GRADE + 26, bz - 1, bx + 1, GRADE + 27, bz + 1, m.brazierCore, MAT_LAMP);
  }
}

/* ============================================================================
 * 2. 1F Four-Way Passable Festival Archway Arcade & 2F Garland Chamber
 * ========================================================================== */

function stampGarlandFestoonZ(g, m, u0, u1, baseY, zFace, dir) {
  const span = u1 - u0;
  for (let u = u0; u <= u1; u += 1) {
    const t = (u - u0) / Math.max(1, span);
    const sag = Math.round(Math.sin(t * Math.PI) * 6);
    const gy = baseY - sag;
    const isBlossom = (u - u0) % 7 === 0;
    const col = isBlossom ? (u % 14 === 0 ? m.blossomPink : m.blossomGold) : m.ivyGreen;
    fillBox(g, u, gy - 1, zFace + dir * 1, u, gy + 1, zFace + dir * 2, col);
  }
}

function stampGarlandFestoonX(g, m, u0, u1, baseY, xFace, dir) {
  const span = u1 - u0;
  for (let u = u0; u <= u1; u += 1) {
    const t = (u - u0) / Math.max(1, span);
    const sag = Math.round(Math.sin(t * Math.PI) * 6);
    const gy = baseY - sag;
    const isBlossom = (u - u0) % 7 === 0;
    const col = isBlossom ? (u % 14 === 0 ? m.blossomPink : m.blossomGold) : m.ivyGreen;
    fillBox(g, xFace + dir * 1, gy - 1, u, xFace + dir * 2, gy + 1, u, col);
  }
}

function buildLowerAndMiddleTiers(g, m, glassRaw, clothRaw) {
  const wallT = 6;

  // --- TIER 1: 1F Four-Way Passable Archway Arcade (x/z = 32..132, y = GRADE..FLOOR2_Y) ---
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + wallT - 1, m.limestoneMain);
  fillBox(g, PLAN_A, GRADE, PLAN_D - wallT + 1, PLAN_B, FLOOR2_Y, PLAN_D, m.limestoneMain);
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_A + wallT - 1, FLOOR2_Y, PLAN_D, m.limestoneMain);
  fillBox(g, PLAN_B - wallT + 1, GRADE, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, m.limestoneMain);

  // Carve four-way passable festival arches (clear width 34 = 2.125m, crown height 48 = 3.00m)
  const archHalf = 17;
  const springY = GRADE + 31;
  // Front & Rear Z-arches
  for (const [z0, z1] of [[PLAN_C - 2, PLAN_C + wallT + 2], [PLAN_D - wallT - 2, PLAN_D + 2]]) {
    clearBox(g, MID - archHalf, GRADE + 1, z0, MID + archHalf, springY, z1);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const dxMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, MID - dxMax, springY + dy, z0, MID + dxMax, springY + dy, z1);
    }
  }
  // Left & Right X-arches
  for (const [x0, x1] of [[PLAN_A - 2, PLAN_A + wallT + 2], [PLAN_B - wallT - 2, PLAN_B + 2]]) {
    clearBox(g, x0, GRADE + 1, MID - archHalf, x1, springY, MID + archHalf);
    for (let dy = 1; dy <= archHalf; dy += 1) {
      const dzMax = Math.floor(Math.sqrt(Math.max(0, archHalf * archHalf - dy * dy)));
      clearBox(g, x0, springY + dy, MID - dzMax, x1, springY + dy, MID + dzMax);
    }
  }

  // Stepped corner piers, moulded arch rings & ivy-blossom festoons on all 4 1F facades
  const faces1F = [
    { name: 'front', axis: 'z', coord: PLAN_D, dir: 1 },
    { name: 'rear', axis: 'z', coord: PLAN_C, dir: -1 },
    { name: 'left', axis: 'x', coord: PLAN_A, dir: -1 },
    { name: 'right', axis: 'x', coord: PLAN_B, dir: 1 },
  ];
  for (const f of faces1F) {
    const stamp = wallFrame(g, f.name, f.coord);
    for (const pu of [PLAN_A + 6, PLAN_B - 6]) {
      steppedPier(stamp, {
        center: pu,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 4,
        stone: 0xd6cfc0,
        trim: 0xe8e2d5,
      });
    }
    archRing(stamp, {
      center: MID,
      spring: springY,
      radius: archHalf + 1,
      thickness: 4,
      depth: 3,
      stone: 0xe8e2d5,
      joint: 0x8c8578,
      key: 0xdfb24c,
    });
    if (f.axis === 'z') {
      stampGarlandFestoonZ(g, m, PLAN_A + 14, PLAN_B - 14, FLOOR2_Y - 6, f.coord, f.dir);
    } else {
      stampGarlandFestoonX(g, m, PLAN_C + 14, PLAN_D - 14, FLOOR2_Y - 6, f.coord, f.dir);
    }
  }

  // Full walkable 2F limestone floor slab + projecting cantilevered cornice & garland frieze
  fillBox(g, PLAN_A + 2, FLOOR2_Y, PLAN_C + 2, PLAN_B - 2, FLOOR2_Y + 3, PLAN_D - 2, m.stoneFloor);
  fillBox(g, PLAN_A - 4, FLOOR2_Y - 2, PLAN_C - 4, PLAN_B + 4, FLOOR2_Y + 2, PLAN_C + 2, m.limestoneTrim);
  fillBox(g, PLAN_A - 4, FLOOR2_Y - 2, PLAN_D - 2, PLAN_B + 4, FLOOR2_Y + 2, PLAN_D + 4, m.limestoneTrim);
  fillBox(g, PLAN_A - 4, FLOOR2_Y - 2, PLAN_C - 4, PLAN_A + 2, FLOOR2_Y + 2, PLAN_D + 4, m.limestoneTrim);
  fillBox(g, PLAN_B - 2, FLOOR2_Y - 2, PLAN_C - 4, PLAN_B + 4, FLOOR2_Y + 2, PLAN_D + 4, m.limestoneTrim);

  // --- TIER 2: 2F Bellringer & Garland Chamber (inset 4 cells -> x/z = 36..128, y = FLOOR2_Y..FLOOR3_Y) ---
  const t2A = PLAN_A + 4;
  const t2B = PLAN_B - 4;
  const t2C = PLAN_C + 4;
  const t2D = PLAN_D - 4;

  fillBox(g, t2A, FLOOR2_Y + 3, t2C, t2B, FLOOR3_Y, t2C + 5, m.limestoneMain);
  fillBox(g, t2A, FLOOR2_Y + 3, t2D - 5, t2B, FLOOR3_Y, t2D, m.limestoneMain);
  fillBox(g, t2A, FLOOR2_Y + 3, t2C, t2A + 5, FLOOR3_Y, t2D, m.limestoneMain);
  fillBox(g, t2B - 5, FLOOR2_Y + 3, t2C, t2B, FLOOR3_Y, t2D, m.limestoneMain);

  const faces2F = [
    { name: 'front', axis: 'z', coord: t2D, dir: 1, rotY: 0, tint: m.ribbonBlue },
    { name: 'rear', axis: 'z', coord: t2C, dir: -1, rotY: Math.PI, tint: m.ribbonBlue },
    { name: 'left', axis: 'x', coord: t2A, dir: -1, rotY: -Math.PI / 2, tint: m.ribbonGold },
    { name: 'right', axis: 'x', coord: t2B, dir: 1, rotY: Math.PI / 2, tint: m.ribbonGold },
  ];

  for (const f of faces2F) {
    const stamp = wallFrame(g, f.name, f.coord);
    // Corner pilasters on 2F
    for (const pu of [t2A + 4, t2B - 4]) {
      steppedPier(stamp, {
        center: pu,
        base: FLOOR2_Y + 3,
        spring: FLOOR3_Y - 3,
        half: 3,
        stone: 0xd6cfc0,
        trim: 0xe8e2d5,
      });
    }

    // Three Recessed Arched Stained-Glass Windows per 2F facade (1 grand center + 2 flanking lancets)
    const winSpecs = [
      { u: MID - 22, hw: 5, y0: FLOOR2_Y + 14, y1: FLOOR3_Y - 14, tint: 0xd8eef8 },
      { u: MID, hw: 8, y0: FLOOR2_Y + 12, y1: FLOOR3_Y - 10, tint: 0xffe4a8 },
      { u: MID + 22, hw: 5, y0: FLOOR2_Y + 14, y1: FLOOR3_Y - 14, tint: 0xd8eef8 },
    ];
    for (const ws of winSpecs) {
      const winSpring = ws.y1 - ws.hw;
      if (f.axis === 'z') {
        const zIn = f.dir > 0 ? f.coord - 6 : f.coord;
        const zOut = f.dir > 0 ? f.coord : f.coord + 6;
        clearBox(g, ws.u - ws.hw, ws.y0, zIn, ws.u + ws.hw, winSpring, zOut);
        for (let dy = 1; dy <= ws.hw; dy += 1) {
          const dxMax = Math.floor(Math.sqrt(Math.max(0, ws.hw * ws.hw - dy * dy)));
          clearBox(g, ws.u - dxMax, winSpring + dy, zIn, ws.u + dxMax, winSpring + dy, zOut);
        }
        fillBox(g, ws.u - ws.hw - 2, ws.y0 - 2, f.coord + f.dir, ws.u + ws.hw + 2, ws.y0 - 1, f.coord + f.dir * 3, m.limestoneTrim);
        archRing(stamp, {
          center: ws.u,
          spring: winSpring,
          radius: ws.hw + 1,
          thickness: 2,
          depth: 2,
          stone: 0xe8e2d5,
          joint: 0x8c8578,
          key: 0xdfb24c,
        });
        const fz = f.coord - f.dir * 2;
        fillBox(g, ws.u, ws.y0, fz, ws.u, ws.y1 - 1, fz, m.goldTrim, MAT_METAL);
        glassRaw.push({
          gx: ws.u,
          gy: (ws.y0 + ws.y1) * 0.5,
          gz: fz,
          rot: [0, f.rotY, 0],
          size: [+((ws.hw * 2) * VS).toFixed(4), +((ws.y1 - ws.y0) * VS).toFixed(4)],
          tint: ws.tint,
        });
      } else {
        const xIn = f.dir > 0 ? f.coord - 6 : f.coord;
        const xOut = f.dir > 0 ? f.coord : f.coord + 6;
        clearBox(g, xIn, ws.y0, ws.u - ws.hw, xOut, winSpring, ws.u + ws.hw);
        for (let dy = 1; dy <= ws.hw; dy += 1) {
          const dzMax = Math.floor(Math.sqrt(Math.max(0, ws.hw * ws.hw - dy * dy)));
          clearBox(g, xIn, winSpring + dy, ws.u - dzMax, xOut, winSpring + dy, ws.u + dzMax);
        }
        fillBox(g, f.coord + f.dir, ws.y0 - 2, ws.u - ws.hw - 2, f.coord + f.dir * 3, ws.y0 - 1, ws.u + ws.hw + 2, m.limestoneTrim);
        archRing(stamp, {
          center: ws.u,
          spring: winSpring,
          radius: ws.hw + 1,
          thickness: 2,
          depth: 2,
          stone: 0xe8e2d5,
          joint: 0x8c8578,
          key: 0xdfb24c,
        });
        const fx = f.coord - f.dir * 2;
        fillBox(g, fx, ws.y0, ws.u, fx, ws.y1 - 1, ws.u, m.goldTrim, MAT_METAL);
        glassRaw.push({
          gx: fx,
          gy: (ws.y0 + ws.y1) * 0.5,
          gz: ws.u,
          rot: [0, f.rotY, 0],
          size: [+((ws.hw * 2) * VS).toFixed(4), +((ws.y1 - ws.y0) * VS).toFixed(4)],
          tint: ws.tint,
        });
      }
    }

    // Sculpted floral garland festoon below 3F belfry cornice
    if (f.axis === 'z') {
      stampGarlandFestoonZ(g, m, t2A + 12, t2B - 12, FLOOR3_Y - 5, f.coord, f.dir);
    } else {
      stampGarlandFestoonX(g, m, t2C + 12, t2D - 12, FLOOR3_Y - 5, f.coord, f.dir);
    }

    // Long Royal Jubilee Festival Silk Banner (`clothParts`) hanging from 2F cornice
    if (f.axis === 'z') {
      const bz = f.coord + f.dir * 7;
      fillBox(g, MID - 6, FLOOR3_Y - 4, bz, MID + 6, FLOOR3_Y - 2, bz, m.goldTrim, MAT_METAL);
      clothRaw.push({
        gx: MID,
        gy: FLOOR3_Y - 22,
        gz: bz,
        rot: [0, f.rotY, 0],
        size: [+(11 * VS).toFixed(4), +(34 * VS).toFixed(4)],
        tint: f.tint,
        pin: 'top',
        amplitude: 0.06,
      });
    } else {
      const bx = f.coord + f.dir * 7;
      fillBox(g, bx, FLOOR3_Y - 4, MID - 6, bx, FLOOR3_Y - 2, MID + 6, m.goldTrim, MAT_METAL);
      clothRaw.push({
        gx: bx,
        gy: FLOOR3_Y - 22,
        gz: MID,
        rot: [0, f.rotY, 0],
        size: [+(11 * VS).toFixed(4), +(34 * VS).toFixed(4)],
        tint: f.tint,
        pin: 'top',
        amplitude: 0.06,
      });
    }
  }
}

/* ============================================================================
 * 3. 3F Four-Way Open Colonnade Belfry, Swinging Bronze Bell & Blue-Tile Spire
 * ========================================================================== */

function buildOpenBelfryBellAndSpire(g, m, clothRaw, kineticRaw) {
  const bA = PLAN_A + 6; // 38
  const bB = PLAN_B - 6; // 126
  const bC = PLAN_C + 6; // 38
  const bD = PLAN_D - 6; // 126

  // Cantilevered 3F belfry deck slab & corbelled limestone molding
  fillBox(g, bA - 5, FLOOR3_Y - 2, bC - 5, bB + 5, FLOOR3_Y + 2, bD + 5, m.limestoneTrim);
  fillBox(g, bA - 2, FLOOR3_Y + 2, bC - 2, bB + 2, FLOOR3_Y + 3, bD + 2, m.stoneFloor);

  // Carved stone balustrades around the open belfry deck wrapped with ivy garlands
  fillBox(g, bA, FLOOR3_Y + 4, bC, bB, FLOOR3_Y + 13, bC + 3, m.limestoneMain);
  fillBox(g, bA, FLOOR3_Y + 4, bD - 3, bB, FLOOR3_Y + 13, bD, m.limestoneMain);
  fillBox(g, bA, FLOOR3_Y + 4, bC, bA + 3, FLOOR3_Y + 13, bD, m.limestoneMain);
  fillBox(g, bB - 3, FLOOR3_Y + 4, bC, bB, FLOOR3_Y + 13, bD, m.limestoneMain);
  // Top coping rail & floral wreath accents
  fillBox(g, bA - 1, FLOOR3_Y + 14, bC - 1, bB + 1, FLOOR3_Y + 15, bC + 4, m.limestoneTrim);
  fillBox(g, bA - 1, FLOOR3_Y + 14, bD - 4, bB + 1, FLOOR3_Y + 15, bD + 1, m.limestoneTrim);
  fillBox(g, bA - 1, FLOOR3_Y + 14, bC - 1, bA + 4, FLOOR3_Y + 15, bD + 1, m.limestoneTrim);
  fillBox(g, bB - 4, FLOOR3_Y + 14, bC - 1, bB + 1, FLOOR3_Y + 15, bD + 1, m.limestoneTrim);
  for (let u = bA + 12; u <= bB - 12; u += 12) {
    fillBox(g, u - 2, FLOOR3_Y + 8, bD + 1, u + 2, FLOOR3_Y + 11, bD + 2, m.ivyGreen);
    fillBox(g, u, FLOOR3_Y + 9, bD + 2, u, FLOOR3_Y + 10, bD + 2, m.blossomPink);
    fillBox(g, u - 2, FLOOR3_Y + 8, bC - 2, u + 2, FLOOR3_Y + 11, bC - 1, m.ivyGreen);
    fillBox(g, bA - 2, FLOOR3_Y + 8, u - 2, bA - 1, FLOOR3_Y + 11, u + 2, m.ivyGreen);
    fillBox(g, bB + 1, FLOOR3_Y + 8, u - 2, bB + 2, FLOOR3_Y + 11, u + 2, m.ivyGreen);
  }

  // Four Corner Stone-and-Timber Belfry Piers & Slender Intermediate Columns (Open 4-Way Arcade)
  for (const [cx, cz] of [[bA, bC], [bB - 9, bC], [bA, bD - 9], [bB - 9, bD - 9]]) {
    fillBox(g, cx, FLOOR3_Y + 4, cz, cx + 9, EAVE_Y, cz + 9, m.limestoneMain);
    fillBox(g, cx - 1, FLOOR3_Y + 4, cz - 1, cx + 10, FLOOR3_Y + 8, cz + 10, m.limestoneTrim);
    fillBox(g, cx - 1, EAVE_Y - 5, cz - 1, cx + 10, EAVE_Y, cz + 10, m.limestoneTrim);
    // Timber inlay verticals on corner piers
    fillBox(g, cx + 3, FLOOR3_Y + 10, cz - 1, cx + 6, EAVE_Y - 6, cz + 10, m.timberOak);
    fillBox(g, cx - 1, FLOOR3_Y + 10, cz + 3, cx + 10, EAVE_Y - 6, cz + 6, m.timberOak);
  }
  // Slender paired columns dividing each open belfry face into triple arches
  for (const u of [MID - 16, MID + 16]) {
    fillBox(g, u - 2, FLOOR3_Y + 15, bD - 4, u + 2, EAVE_Y - 8, bD, m.limestoneTrim);
    fillBox(g, u - 2, FLOOR3_Y + 15, bC, u + 2, EAVE_Y - 8, bC + 4, m.limestoneTrim);
    fillBox(g, bA, FLOOR3_Y + 15, u - 2, bA + 4, EAVE_Y - 8, u + 2, m.limestoneTrim);
    fillBox(g, bB - 4, FLOOR3_Y + 15, u - 2, bB, EAVE_Y - 8, u + 2, m.limestoneTrim);
  }
  // Upper timber-and-stone belfry lintel architrave
  fillBox(g, bA - 3, EAVE_Y - 7, bC - 3, bB + 3, EAVE_Y, bC + 5, m.timberOak);
  fillBox(g, bA - 3, EAVE_Y - 7, bD - 5, bB + 3, EAVE_Y, bD + 3, m.timberOak);
  fillBox(g, bA - 3, EAVE_Y - 7, bC - 3, bA + 5, EAVE_Y, bD + 3, m.timberOak);
  fillBox(g, bB - 5, EAVE_Y - 7, bC - 3, bB + 3, EAVE_Y, bD + 3, m.timberOak);

  // Heavy Carved Oak Bell-Frame Headstock & Colossal Swinging Cast-Bronze Festival Bell (`kineticParts`)
  fillBox(g, bA + 6, EAVE_Y - 9, MID - 3, bB - 6, EAVE_Y - 4, MID + 3, m.timberOak);
  fillBox(g, MID - 3, EAVE_Y - 9, bC + 6, MID + 3, EAVE_Y - 4, bD - 6, m.timberOak);
  fillBox(g, MID - 8, EAVE_Y - 12, MID - 5, MID + 8, EAVE_Y - 6, MID + 5, m.timberWarm);

  // Sculpted flared cast-bronze bell profile (y = 152..176)
  const bellTiers = [
    { y0: 171, y1: 175, r: 5, col: m.bronzeDark },
    { y0: 165, y1: 170, r: 8, col: m.bronzeBell },
    { y0: 159, y1: 164, r: 10, col: m.bronzeBell },
    { y0: 154, y1: 158, r: 13, col: m.goldTrim },
  ];
  for (const bt of bellTiers) {
    fillBox(g, MID - bt.r, bt.y0, MID - bt.r, MID + bt.r, bt.y1, MID + bt.r, bt.col, MAT_METAL);
  }
  // Hollow bell sound-bowl underside & forged-iron clapper ball
  clearBox(g, MID - 9, 154, MID - 9, MID + 9, 163, MID + 9);
  fillBox(g, MID - 1, 152, MID - 1, MID + 1, 168, MID + 1, m.ironDark, MAT_METAL);
  fillBox(g, MID - 2, 150, MID - 2, MID + 2, 153, MID + 2, m.ironDark, MAT_METAL);

  kineticRaw.push({
    id: 'festival_swinging_bell',
    gx: MID,
    gy: 175,
    gz: MID,
    axis: 'x',
    kind: 'bell',
    speed: 0.9,
    radius: 22 * VS,
  });

  // Four Fluttering Corner Festival Streamer Ribbons (`clothParts`) hanging from Belfry Eave Brackets
  const streamerCorners = [
    { gx: bA - 5, gz: bD + 5, rotY: -Math.PI / 4, tint: m.ribbonRose },
    { gx: bB + 5, gz: bD + 5, rotY: Math.PI / 4, tint: m.ribbonGold },
    { gx: bA - 5, gz: bC - 5, rotY: (-3 * Math.PI) / 4, tint: m.ribbonGold },
    { gx: bB + 5, gz: bC - 5, rotY: (3 * Math.PI) / 4, tint: m.ribbonRose },
  ];
  for (const sc of streamerCorners) {
    clothRaw.push({
      gx: sc.gx,
      gy: EAVE_Y - 14,
      gz: sc.gz,
      rot: [0, sc.rotY, 0],
      size: [+(7 * VS).toFixed(4), +(28 * VS).toFixed(4)],
      tint: sc.tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }

  // Steep Glazed Royal-Blue Pyramidal Spire Roof (4-cell crisp stepped courses + gilded hip ribs)
  fillBox(g, bA - 8, EAVE_Y + 1, bC - 8, bB + 8, EAVE_Y + 4, bD + 8, m.roofBlue);
  fillBox(g, bA - 9, EAVE_Y + 1, bC - 9, bB + 9, EAVE_Y + 2, bD + 9, m.goldTrim, MAT_METAL);
  const spireCourses = [
    { dy0: 5, dy1: 8, hw: 46 },
    { dy0: 9, dy1: 12, hw: 41 },
    { dy0: 13, dy1: 16, hw: 36 },
    { dy0: 17, dy1: 20, hw: 31 },
    { dy0: 21, dy1: 24, hw: 26 },
    { dy0: 25, dy1: 28, hw: 21 },
    { dy0: 29, dy1: 32, hw: 16 },
    { dy0: 33, dy1: 36, hw: 11 },
    { dy0: 37, dy1: 40, hw: 6 },
    { dy0: 41, dy1: 44, hw: 3 },
  ];
  for (const sc of spireCourses) {
    const y0 = EAVE_Y + sc.dy0;
    const y1 = EAVE_Y + sc.dy1;
    fillBox(g, MID - sc.hw, y0, MID - sc.hw, MID + sc.hw, y1, MID + sc.hw, m.roofBlue);
    // Gilded corner hip ribs
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const rx = MID + sx * sc.hw;
      const rz = MID + sz * sc.hw;
      fillBox(g, rx - 1, y0, rz - 1, rx + 1, y1, rz + 1, m.goldTrim, MAT_METAL);
    }
  }
  // Crowning gilded jubilee orb & spire finial
  fillBox(g, MID - 3, EAVE_Y + 45, MID - 3, MID + 3, EAVE_Y + 49, MID + 3, m.goldTrim, MAT_METAL);
  fillBox(g, MID - 1, EAVE_Y + 50, MID - 1, MID + 1, SPIRE_TOP_Y, MID + 1, m.goldTrim, MAT_METAL);
  fillBox(g, MID - 5, SPIRE_TOP_Y - 5, MID, MID + 5, SPIRE_TOP_Y - 4, MID, m.goldTrim, MAT_METAL);
}

/* ============================================================================
 * 4. Passable Interior Stone Staircases (1F -> 2F -> 3F Open Belfry)
 * ========================================================================== */

function buildInteriorStaircases(g, m) {
  // Flight 1 (1F -> 2F) tucked cleanly along North-East interior pier (x = 108..122, z = 40..66)
  clearBox(g, 107, FLOOR2_Y - 1, 38, 123, FLOOR2_Y + 4, 68);
  const steps1 = 14;
  for (let s = 0; s < steps1; s += 1) {
    const sy = GRADE + 2 + Math.round(((s + 1) / steps1) * (FLOOR2_Y + 2 - GRADE));
    const sz = 40 + s * 2;
    fillBox(g, 108, Math.max(GRADE + 2, sy - 4), sz, 122, sy, sz + 2, m.limestoneTrim);
  }

  // Flight 2 (2F -> 3F Open Belfry) tucked along South-West interior wall (x = 44..58, z = 94..120)
  clearBox(g, 43, FLOOR3_Y - 1, 92, 59, FLOOR3_Y + 4, 122);
  const steps2 = 14;
  for (let s = 0; s < steps2; s += 1) {
    const sy = FLOOR2_Y + 4 + Math.round(((s + 1) / steps2) * (FLOOR3_Y - FLOOR2_Y));
    const sz = 118 - s * 2;
    fillBox(g, 44, Math.max(FLOOR2_Y + 4, sy - 4), sz, 58, sy, sz + 2, m.limestoneTrim);
  }
}

/* ============================================================================
 * 5. Structured Interior Metadata (Passable 3-Story Festival Belltower)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 3,
  storyHeightsMeters: Object.freeze([3.875, 3.5, 3.25]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  throughPassage: true,
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: +(6 * VS).toFixed(4),
    portalClearWidthMeters: +(34 * VS).toFixed(4),
    portalClearHeightMeters: +(48 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'festival_arcade_crossing_1f',
      nameZh: '一层四向节庆拱门广场',
      nameEn: 'Ground-Floor Four-Way Festival Arcade Crossing',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 6),
        maxX: toLocalX(PLAN_B - 6),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 6),
        maxZ: toLocalZ(PLAN_D - 6),
      }),
    }),
    Object.freeze({
      id: 'bellringer_garland_chamber_2f',
      nameZh: '二层花环司钟与彩玻室',
      nameEn: 'Second-Floor Bellringer Garland Chamber',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 10),
        maxX: toLocalX(PLAN_B - 10),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(FLOOR3_Y),
        minZ: toLocalZ(PLAN_C + 10),
        maxZ: toLocalZ(PLAN_D - 10),
      }),
    }),
    Object.freeze({
      id: 'open_colonnade_belfry_3f',
      nameZh: '三层四向敞开柱廊悬钟阁',
      nameEn: 'Third-Floor Open Colonnade Belfry',
      floor: 3,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 10),
        maxX: toLocalX(PLAN_B - 10),
        minY: toLocalY(FLOOR3_Y + 4),
        maxY: toLocalY(EAVE_Y - 4),
        minZ: toLocalZ(PLAN_C + 10),
        maxZ: toLocalZ(PLAN_D - 10),
      }),
    }),
  ]),
});

/* ============================================================================
 * 6. Primary Module Builder (`build`)
 * ========================================================================== */

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildSteppedPlinthAndBraziers(g, m);
  buildLowerAndMiddleTiers(g, m, glassRaw, clothRaw);
  buildOpenBelfryBellAndSpire(g, m, clothRaw, kineticRaw);
  buildInteriorStaircases(g, m);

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
        tint: p.tint ?? 0xd8eef8,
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
        amplitude: cp.amplitude ?? 0.06,
        phase: +(idx * 0.75).toFixed(2),
      })
    )
  );

  const kineticMetadata = Object.freeze(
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
  h.kineticMetadata = kineticMetadata;
  h.kineticParts = kineticParts;
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;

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

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'festival_bellrope_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.125, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'arcade_jubilee_podium',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bellrope_chime_port',
      kind: 'station',
      domain: 'festival_chime',
      socket: 'festival_bellrope_station',
      at: Object.freeze([0, 4.125, 0]),
    }),
  ]),
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.125,14.25,8.125],"options":["plan_primary","plan_alt"]},{"id":"stair_1f_to_2f","kind":"stair","at":[1.5,0,0],"yaw":0,"sizeM":[1.1,4.125,3.2],"options":["stone_stair_lower"]},{"id":"stair_2f_to_3f","kind":"stair","at":[-1.5,4.125,0],"yaw":0,"sizeM":[1.1,3.5,3.2],"options":["stone_stair_upper"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"festival_arcade_crossing_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":2.75,"hz":2.75,"floorY":0,"ceiling":3.875},{"roomId":"bellringer_garland_chamber_2f","floorId":1,"kind":"chamber","x":0,"z":0,"hx":2.5,"hz":2.5,"floorY":4.125,"ceiling":3.25},{"roomId":"open_colonnade_belfry_3f","floorId":2,"kind":"belfry","x":0,"z":0,"hx":2.5,"hz":2.5,"floorY":7.625,"ceiling":2.75}],"connectors":[{"id":"stair_1f_to_2f","kind":"stair","from":"festival_arcade_crossing_1f","to":"bellringer_garland_chamber_2f"},{"id":"stair_2f_to_3f","kind":"stair","from":"bellringer_garland_chamber_2f","to":"open_colonnade_belfry_3f"}],"targets":[{"id":"arcade_crossing_focus","kind":"room","at":[0,0,0]},{"id":"bellringer_chamber_focus","kind":"room","at":[0,4.125,0]},{"id":"belfry_bell_focus","kind":"room","at":[0,7.625,0]}],"parts":[{"id":"finish_trim","roomId":"festival_arcade_crossing_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"festival_arcade_crossing_1f","floorId":0,"kind":"hall","x":0,"z":0,"hx":2.625,"hz":2.75,"floorY":0,"ceiling":3.875},{"roomId":"bellringer_garland_chamber_2f","floorId":1,"kind":"chamber","x":0,"z":0,"hx":2.5,"hz":2.5,"floorY":4.125,"ceiling":3.25},{"roomId":"open_colonnade_belfry_3f","floorId":2,"kind":"belfry","x":0,"z":0,"hx":2.5,"hz":2.5,"floorY":7.625,"ceiling":2.75}],"connectors":[{"id":"stair_1f_to_2f","kind":"stair","from":"festival_arcade_crossing_1f","to":"bellringer_garland_chamber_2f"},{"id":"stair_2f_to_3f","kind":"stair","from":"bellringer_garland_chamber_2f","to":"open_colonnade_belfry_3f"}],"targets":[{"id":"arcade_crossing_focus","kind":"room","at":[0.25,0,0]},{"id":"bellringer_chamber_focus","kind":"room","at":[0,4.125,0]},{"id":"belfry_bell_focus","kind":"room","at":[0,7.625,0]}],"parts":[{"id":"finish_trim","roomId":"festival_arcade_crossing_1f"}]},{"id":"stone_stair_lower","kind":"stair","widthM":0.95,"points":[[0,0,-1],[0,4.125,1]]},{"id":"stone_stair_upper","kind":"stair","widthM":0.95,"points":[[0,0,-1],[0,3.5,1]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
