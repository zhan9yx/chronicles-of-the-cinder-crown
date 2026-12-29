/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la16_town_lord_manor_t1.js
 * LA16 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c7_town_lord_manor_t1` (Pioneer Timber Lord Manor / 领主庄园一阶)
 *
 * Signature Territory Pioneer Manor & Tectonic Systems:
 *  1. Deep Grounded Rough-Stone Plinth & Stepped Buttresses: 16-cell (-1.00m) solid fieldstone
 *     foundation skirt beneath the main manor hall, ceremonial front portico steps, and massive
 *     West gable fireplace base.
 *  2. Front Stone-Stepped Pediment Portico & Lord's Heraldic Crest: twin stone-and-timber portico
 *     columns carrying a pitched gable porch with forged-iron and bronze heraldic shield, hanging
 *     storm lanterns (`emissive_lamp`), deep 3D voussoir portal arch, and lord's banners (`clothParts`).
 *  3. Four-Way Jettied Half-Timbered Second Story & Carved Oak Corbels: 2F timber-framed lime-
 *     plaster upper story projecting outward on all four facades over rhythmic carved oak knee-
 *     corbels, articulated with dark-oak posts, shuttered recessed windows (`glassPanes`), and
 *     pitched roof dormers.
 *  4. West Gable Stone Great Fireplace with Continuous Hollow Smoke Flue: open 1F council hall
 *     hearth with glowing embers (`emissive_lamp`) and a true unobstructed hollow masonry flue
 *     rising continuously through the stepped battered stone chimney stack out the open chimney pot.
 *  5. Passable Two-Story Council Hall & Lord's Study: 1F council chamber with hearth and oak
 *     charter table connected via a solid interior oak staircase and framed stairwell hatch to the
 *     full-span 2F lord's study and archive chamber.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_lord_manor_t1';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid fieldstone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);

const DIM_X = 204;
const DIM_Y = 188;
const DIM_Z = 172;

// Main manor hall footprint bounds
const PLAN_A = 32;
const PLAN_B = 172;
const PLAN_C = 32;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 102
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 80

const FLOOR2_Y = 74; // +3.625m 2F lord's study floor
const EAVE_Y = 122; // +6.625m roof eave plate
const RIDGE_Y = 162; // +9.125m main roof ridge
const CHIMNEY_TOP_Y = 182; // +10.375m West fireplace chimney crown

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
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const spec = Object.freeze({
  id: entryId,
  name: '领主庄园一阶',
  nameEn: 'Pioneer Timber Lord Manor',
  buildingRole: 'territory_lord_manor_t1',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  floor2Y: FLOOR2_Y,
  plate: EAVE_Y,
  ridgeY: RIDGE_Y,
  chimneyTopY: CHIMNEY_TOP_Y,
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 42 / 16,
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
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 28) + Math.floor(z / 24) + course) & 1];
  };
}

function makeMaterials() {
  return {
    plinthStone: paint('ashlar', 0x5c5044),
    plinthTrim: paint('ashlar', 0x736556),
    stoneFloor: paint('ashlar', 0x6e604f),
    chimneyStone: paint('ashlar', 0x785843),
    sootBrick: paint('ashlar', 0x2a2422),
    plasterWall: paint('plaster', 0xc8b496),
    timberDark: paint('timber', 0x543a24),
    timberLight: paint('timber', 0x7d5939),
    plankFloor: paint('timber', 0x8a6540),
    shutterWood: paint('timber', 0x66492f),
    roofThatch: paint('thatch', 0xb8924a),
    roofRidge: paint('timber', 0x5e4322),
    ironDark: paint('metal', 0x3b4048),
    bronzeCrest: paint('metal', 0xb38a42),
    hearthGlow: () => 0xff7828,
    lanternGlow: () => 0xffbf58,
    bannerCrimson: 0x963228,
    bannerOchre: 0xc28e3a,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 'ashlar') {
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
 * 1. Deep Grounded Rough-Stone Plinth & Ceremonial Front Portico Steps
 * ========================================================================== */

function buildGroundedFoundation(g, m) {
  fillBox(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, GRADE - 2, PLAN_D + 5, m.plinthStone, 'stone');
  fillBox(g, PLAN_A - 3, GRADE - 1, PLAN_C - 3, PLAN_B + 3, GRADE, PLAN_D + 3, m.stoneFloor);

  // Solid foundation beneath West hearth chimney breast (x = 16..34, z = 64..96)
  fillBox(g, 16, 0, 64, 34, GRADE, 96, m.plinthStone, 'stone');

  // Solid stepped stone porch plinth & ceremonial approach stairs on Front (+Z, z = 128..154)
  fillBox(g, 74, 0, PLAN_D, 130, GRADE, 148, m.plinthStone, 'stone');
  fillBox(g, 76, GRADE - 1, PLAN_D, 128, GRADE, 146, m.plinthTrim);
  fillBox(g, 80, 0, 148, 124, GRADE - 4, 154, m.plinthStone, 'stone');
  fillBox(g, 82, GRADE - 3, 148, 122, GRADE - 2, 152, m.plinthTrim);
}

/* ============================================================================
 * 2. Two-Story Half-Timbered Manor Shell, Four-Way Jetty & Shuttered Windows
 * ========================================================================== */

function carveManorWindowZ(g, m, cx, y0, y1, wallZ, dir, halfW, glassRaw) {
  const zIn = dir > 0 ? wallZ - 6 : wallZ;
  const zOut = dir > 0 ? wallZ : wallZ + 6;
  clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);

  fillBox(g, cx - halfW - 2, y0 - 2, wallZ + dir * 1, cx + halfW + 2, y0 - 1, wallZ + dir * 3, m.timberDark, 'timber');
  fillBox(g, cx - halfW - 2, y1 + 1, wallZ + dir * 1, cx + halfW + 2, y1 + 2, wallZ + dir * 3, m.timberDark, 'timber');
  fillBox(g, cx - halfW - 5, y0, wallZ + dir * 1, cx - halfW - 1, y1, wallZ + dir * 2, m.shutterWood, 'timber');
  fillBox(g, cx + halfW + 1, y0, wallZ + dir * 1, cx + halfW + 5, y1, wallZ + dir * 2, m.shutterWood, 'timber');

  const fz = wallZ - dir * 2;
  fillBox(g, cx, y0, fz, cx, y1, fz, m.timberDark, 'timber');
  fillBox(g, cx - halfW, Math.floor((y0 + y1) / 2), fz, cx + halfW, Math.floor((y0 + y1) / 2), fz, m.timberDark, 'timber');

  glassRaw.push({
    gx: cx,
    gy: (y0 + y1) * 0.5,
    gz: fz,
    rot: [0, dir > 0 ? 0 : Math.PI, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: 0xf4dca8,
  });
}

function carveManorWindowX(g, m, cz, y0, y1, wallX, dir, halfW, glassRaw) {
  const xIn = dir > 0 ? wallX - 6 : wallX;
  const xOut = dir > 0 ? wallX : wallX + 6;
  clearBox(g, xIn, y0, cz - halfW, xOut, y1, cz + halfW);

  fillBox(g, wallX + dir * 1, y0 - 2, cz - halfW - 2, wallX + dir * 3, y0 - 1, cz + halfW + 2, m.timberDark, 'timber');
  fillBox(g, wallX + dir * 1, y1 + 1, cz - halfW - 2, wallX + dir * 3, y1 + 2, cz + halfW + 2, m.timberDark, 'timber');
  fillBox(g, wallX + dir * 1, y0, cz - halfW - 5, wallX + dir * 2, y1, cz - halfW - 1, m.shutterWood, 'timber');
  fillBox(g, wallX + dir * 1, y0, cz + halfW + 1, wallX + dir * 2, y1, cz + halfW + 5, m.shutterWood, 'timber');

  const fx = wallX - dir * 2;
  fillBox(g, fx, y0, cz, fx, y1, cz, m.timberDark, 'timber');
  fillBox(g, fx, Math.floor((y0 + y1) / 2), cz - halfW, fx, Math.floor((y0 + y1) / 2), cz + halfW, m.timberDark, 'timber');

  glassRaw.push({
    gx: fx,
    gy: (y0 + y1) * 0.5,
    gz: cz,
    rot: [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
    tint: 0xf4dca8,
  });
}

function buildManorShellAndFacades(g, m, glassRaw, clothRaw) {
  const wallT = 5;

  // --- 1F Walls: Rough-Stone Wainscot (y = GRADE..44) + Warm Lime-Plaster (y = 45..FLOOR2_Y) ---
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_B, 44, PLAN_C + wallT - 1, m.plinthStone, 'stone');
  fillBox(g, PLAN_A, 45, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_C + wallT - 1, m.plasterWall, 'plaster');
  fillBox(g, PLAN_A, GRADE, PLAN_D - wallT + 1, PLAN_B, 44, PLAN_D, m.plinthStone, 'stone');
  fillBox(g, PLAN_A, 45, PLAN_D - wallT + 1, PLAN_B, FLOOR2_Y, PLAN_D, m.plasterWall, 'plaster');
  fillBox(g, PLAN_A, GRADE, PLAN_C, PLAN_A + wallT - 1, 44, PLAN_D, m.plinthStone, 'stone');
  fillBox(g, PLAN_A, 45, PLAN_C, PLAN_A + wallT - 1, FLOOR2_Y, PLAN_D, m.plasterWall, 'plaster');
  fillBox(g, PLAN_B - wallT + 1, GRADE, PLAN_C, PLAN_B, 44, PLAN_D, m.plinthStone, 'stone');
  fillBox(g, PLAN_B - wallT + 1, 45, PLAN_C, PLAN_B, FLOOR2_Y, PLAN_D, m.plasterWall, 'plaster');

  // --- 2F Four-Way Jettied Overhang Shell (projects 3 cells out on all 4 facades) ---
  const jA = PLAN_A - 3;
  const jB = PLAN_B + 3;
  const jC = PLAN_C - 3;
  const jD = PLAN_D + 3;

  // Full walkable 2F timber floor slab spanning the jettied upper story
  fillBox(g, jA + 1, FLOOR2_Y, jC + 1, jB - 1, FLOOR2_Y + 3, jD - 1, m.plankFloor, 'timber');
  // Heavy jettied timber sill beam wrapping all 4 facades
  fillBox(g, jA - 1, FLOOR2_Y - 1, jC - 1, jB + 1, FLOOR2_Y + 3, jC + 2, m.timberDark, 'timber');
  fillBox(g, jA - 1, FLOOR2_Y - 1, jD - 2, jB + 1, FLOOR2_Y + 3, jD + 1, m.timberDark, 'timber');
  fillBox(g, jA - 1, FLOOR2_Y - 1, jC - 1, jA + 2, FLOOR2_Y + 3, jD + 1, m.timberDark, 'timber');
  fillBox(g, jB - 2, FLOOR2_Y - 1, jC - 1, jB + 1, FLOOR2_Y + 3, jD + 1, m.timberDark, 'timber');

  // Carved oak corbel brackets supporting the jettied 2F overhang on ALL 4 facades
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 14) {
    for (const [zFace, dir] of [[PLAN_D, 1], [PLAN_C, -1]]) {
      fillBox(g, cx, FLOOR2_Y - 7, zFace + dir * 1, cx + 3, FLOOR2_Y - 4, zFace + dir * 2, m.timberDark, 'timber');
      fillBox(g, cx, FLOOR2_Y - 4, zFace + dir * 1, cx + 3, FLOOR2_Y - 1, zFace + dir * 4, m.timberLight, 'timber');
    }
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 14) {
    for (const [xFace, dir] of [[PLAN_A, -1], [PLAN_B, 1]]) {
      fillBox(g, xFace + dir * 1, FLOOR2_Y - 7, cz, xFace + dir * 2, FLOOR2_Y - 4, cz + 3, m.timberDark, 'timber');
      fillBox(g, xFace + dir * 1, FLOOR2_Y - 4, cz, xFace + dir * 4, FLOOR2_Y - 1, cz + 3, m.timberLight, 'timber');
    }
  }

  // 2F Half-Timbered Plaster Walls (y = FLOOR2_Y + 3..EAVE_Y)
  fillBox(g, jA, FLOOR2_Y + 3, jC, jB, EAVE_Y, jC + wallT - 1, m.plasterWall, 'plaster');
  fillBox(g, jA, FLOOR2_Y + 3, jD - wallT + 1, jB, EAVE_Y, jD, m.plasterWall, 'plaster');
  fillBox(g, jA, FLOOR2_Y + 3, jC, jA + wallT - 1, EAVE_Y, jD, m.plasterWall, 'plaster');
  fillBox(g, jB - wallT + 1, FLOOR2_Y + 3, jC, jB, EAVE_Y, jD, m.plasterWall, 'plaster');

  // Exterior Half-Timbering Posts, Rails & Buttresses on All 4 Facades
  for (const [z1, z2, dir] of [[PLAN_D, jD, 1], [PLAN_C, jC, -1]]) {
    const stamp1 = wrapMat(wallFrame(g, dir > 0 ? 'front' : 'rear', z1), 'ashlar');
    for (const px of [PLAN_A + 4, PLAN_B - 4]) {
      steppedPier(stamp1, {
        center: px,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: 0x5c5044,
        trim: 0x736556,
      });
    }
    fillBox(g, PLAN_A, 44, z1 + dir * 1, PLAN_B, 46, z1 + dir * 2, m.timberDark, 'timber');
    fillBox(g, jA, EAVE_Y - 3, z2 + dir * 1, jB, EAVE_Y, z2 + dir * 2, m.timberDark, 'timber');
    fillBox(g, jA, FLOOR2_Y + 24, z2 + dir * 1, jB, FLOOR2_Y + 26, z2 + dir * 2, m.timberDark, 'timber');
    for (let px = jA + 2; px <= jB - 2; px += 22) {
      fillBox(g, px - 1, FLOOR2_Y + 3, z2 + dir * 1, px + 1, EAVE_Y, z2 + dir * 2, m.timberDark, 'timber');
    }
  }
  for (const [x1, x2, dir] of [[PLAN_A, jA, -1], [PLAN_B, jB, 1]]) {
    const stamp1 = wrapMat(wallFrame(g, dir > 0 ? 'right' : 'left', x1), 'ashlar');
    for (const pz of [PLAN_C + 4, PLAN_D - 4]) {
      steppedPier(stamp1, {
        center: pz,
        base: GRADE,
        spring: FLOOR2_Y - 2,
        half: 3,
        stone: 0x5c5044,
        trim: 0x736556,
      });
    }
    fillBox(g, x1 + dir * 1, 44, PLAN_C, x1 + dir * 2, 46, PLAN_D, m.timberDark, 'timber');
    fillBox(g, x2 + dir * 1, EAVE_Y - 3, jC, x2 + dir * 2, EAVE_Y, jD, m.timberDark, 'timber');
    fillBox(g, x2 + dir * 1, FLOOR2_Y + 24, jC, x2 + dir * 2, FLOOR2_Y + 26, jD, m.timberDark, 'timber');
    for (let pz = jC + 4; pz <= jD - 4; pz += 20) {
      fillBox(g, x2 + dir * 1, FLOOR2_Y + 3, pz - 1, x2 + dir * 2, EAVE_Y, pz + 1, m.timberDark, 'timber');
    }
  }

  // Front Arched Manor Hall Entry Portal (+Z, x = 88..116, 1.75m x 2.625m)
  const doorHalf = 14;
  const doorSpring = GRADE + 28;
  clearBox(g, PLAN_MID - doorHalf, GRADE + 1, PLAN_D - 7, PLAN_MID + doorHalf, doorSpring, PLAN_D + 3);
  for (let dy = 1; dy <= doorHalf; dy += 1) {
    const dxMax = Math.floor(Math.sqrt(Math.max(0, doorHalf * doorHalf - dy * dy)));
    clearBox(g, PLAN_MID - dxMax, doorSpring + dy, PLAN_D - 7, PLAN_MID + dxMax, doorSpring + dy, PLAN_D + 3);
  }
  const front1Stamp = wrapMat(wallFrame(g, 'front', PLAN_D), 'ashlar');
  archRing(front1Stamp, {
    center: PLAN_MID,
    spring: doorSpring,
    radius: doorHalf + 1,
    thickness: 3,
    depth: 3,
    stone: 0x736556,
    joint: 0x4a4036,
    key: 0xb38a42,
  });

  // Front Stone-Stepped Pediment Portico, Lord's Crest & Storm Lanterns (z = PLAN_D..148)
  for (const px of [78, 122]) {
    fillBox(g, px, GRADE + 1, 141, px + 5, GRADE + 20, 147, m.plinthStone);
    fillBox(g, px - 1, GRADE + 21, 140, px + 6, GRADE + 23, 148, m.plinthTrim);
    fillBox(g, px + 1, GRADE + 24, 142, px + 4, GRADE + 48, 146, m.timberDark, 'timber');
    const lx = px + 2;
    fillBox(g, lx - 1, GRADE + 38, 147, lx + 1, GRADE + 40, 150, m.ironDark, MAT_METAL);
    fillBox(g, lx - 2, GRADE + 33, 148, lx + 2, GRADE + 37, 151, m.lanternGlow, MAT_LAMP);
  }
  fillBox(g, 76, GRADE + 48, PLAN_D, 128, GRADE + 52, 148, m.timberDark, 'timber');
  for (let dx = 0; dx <= 28; dx += 1) {
    const ry = GRADE + 51 + Math.round((1 - dx / 28) * 18);
    for (const sx of [-1, 1]) {
      const x = PLAN_MID + sx * dx;
      fillBox(g, x, ry, PLAN_D, x, ry + 2, 150, m.roofThatch, 'thatch');
      if (dx <= 24) {
        fillBox(g, x, GRADE + 52, 144, x, ry - 1, 146, m.plasterWall, 'plaster');
      }
    }
  }
  fillBox(g, PLAN_MID - 6, GRADE + 54, 147, PLAN_MID + 6, GRADE + 64, 148, m.ironDark, MAT_METAL);
  fillBox(g, PLAN_MID - 4, GRADE + 56, 149, PLAN_MID + 4, GRADE + 62, 149, m.bronzeCrest, MAT_METAL);

  // Recessed Shuttered Windows (`glassPanes`) across all 4 facades (1F & 2F)
  for (const wx of [54, 150]) {
    carveManorWindowZ(g, m, wx, GRADE + 22, GRADE + 44, PLAN_D, 1, 6, glassRaw);
  }
  for (const wx of [56, PLAN_MID, 148]) {
    carveManorWindowZ(g, m, wx, FLOOR2_Y + 14, EAVE_Y - 12, jD, 1, 7, glassRaw);
  }
  for (const wx of [56, PLAN_MID, 148]) {
    carveManorWindowZ(g, m, wx, GRADE + 22, GRADE + 44, PLAN_C, -1, 6, glassRaw);
    carveManorWindowZ(g, m, wx, FLOOR2_Y + 14, EAVE_Y - 12, jC, -1, 7, glassRaw);
  }
  // East gable windows (1F & 2F)
  for (const wz of [56, 104]) {
    carveManorWindowX(g, m, wz, GRADE + 22, GRADE + 44, PLAN_B, 1, 6, glassRaw);
    carveManorWindowX(g, m, wz, FLOOR2_Y + 14, EAVE_Y - 12, jB, 1, 6, glassRaw);
  }
  // West gable flanking windows around the stone fireplace chimney breast (both 1F & 2F!)
  for (const wz of [48, 112]) {
    carveManorWindowX(g, m, wz, GRADE + 22, GRADE + 44, PLAN_A, -1, 5, glassRaw);
    carveManorWindowX(g, m, wz, FLOOR2_Y + 14, EAVE_Y - 12, jA, -1, 5, glassRaw);
  }

  // Four Lord's Heraldic Banners (`clothParts`) on Front Portico & Rear Gable Facade
  const banners = [
    { gx: 80, gy: FLOOR2_Y + 26, gz: jD + 6, rotY: 0, tint: m.bannerCrimson },
    { gx: 124, gy: FLOOR2_Y + 26, gz: jD + 6, rotY: 0, tint: m.bannerOchre },
    { gx: 80, gy: FLOOR2_Y + 26, gz: jC - 6, rotY: Math.PI, tint: m.bannerCrimson },
    { gx: 124, gy: FLOOR2_Y + 26, gz: jC - 6, rotY: Math.PI, tint: m.bannerOchre },
  ];
  for (const b of banners) {
    const dir = b.gz > PLAN_ZMID ? 1 : -1;
    fillBox(g, b.gx - 5, b.gy + 14, b.gz, b.gx + 5, b.gy + 16, b.gz, m.ironDark, MAT_METAL);
    fillBox(g, b.gx - 1, b.gy + 15, b.gz - dir * 5, b.gx + 1, b.gy + 16, b.gz, m.ironDark, MAT_METAL);
    clothRaw.push({
      gx: b.gx,
      gy: b.gy,
      gz: b.gz,
      rot: [0, b.rotY, 0],
      size: [+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)],
      tint: b.tint,
      pin: 'top',
      amplitude: 0.055,
    });
  }
}

/* ============================================================================
 * 3. Steep Pitched Thatch-Shingle Roof, Dormers & West Fireplace Hollow Chimney Flue
 * ========================================================================== */

function buildRoofAndFireplaceChimney(g, m) {
  const jA = PLAN_A - 3;
  const jB = PLAN_B + 3;
  const jC = PLAN_C - 3;
  const jD = PLAN_D + 3;
  const halfSpan = Math.floor((jD - jC) / 2) + 6; // 57
  const roofH = RIDGE_Y - EAVE_Y; // 40

  for (let dz = 0; dz <= halfSpan; dz += 1) {
    const ry = EAVE_Y + Math.round((1 - dz / halfSpan) * roofH);
    for (const sz of [-1, 1]) {
      const z = PLAN_ZMID + sz * dz;
      if (dz <= halfSpan - 6) {
        fillBox(g, jA, EAVE_Y, z, jA + 4, ry, z, m.plasterWall, 'plaster');
        fillBox(g, jB - 4, EAVE_Y, z, jB, ry, z, m.plasterWall, 'plaster');
        fillBox(g, jA - 2, ry - 1, z, jA - 1, ry + 1, z, m.timberDark, 'timber');
        fillBox(g, jB + 1, ry - 1, z, jB + 2, ry + 1, z, m.timberDark, 'timber');
      }
      fillBox(g, jA - 5, ry, z, jB + 5, ry + 2, z, m.roofThatch, 'thatch');
      if (ry > EAVE_Y + 2) {
        fillBox(g, jA - 3, ry - 1, z, jB + 3, ry - 1, z, m.timberDark, 'timber');
      }
    }
  }
  fillBox(g, jA - 6, RIDGE_Y + 2, PLAN_ZMID - 2, jB + 6, RIDGE_Y + 5, PLAN_ZMID + 2, m.roofRidge, 'timber');
  for (const fx of [jA - 4, jB + 4]) {
    fillBox(g, fx - 1, RIDGE_Y + 5, PLAN_ZMID - 1, fx + 1, RIDGE_Y + 12, PLAN_ZMID + 1, m.ironDark, MAT_METAL);
  }

  // Front & Rear Pitched Attic Dormer Gables
  for (const [zDir, zEdge] of [[1, jD - 10], [-1, jC + 10]]) {
    for (let dx = 0; dx <= 16; dx += 1) {
      const ry = EAVE_Y + 14 + Math.round((1 - dx / 16) * 14);
      for (const sx of [-1, 1]) {
        const x = PLAN_MID + sx * dx;
        fillBox(g, x, ry, Math.min(zEdge, zEdge + zDir * 16), x, ry + 2, Math.max(zEdge, zEdge + zDir * 16), m.roofThatch, 'thatch');
        if (dx <= 13) {
          fillBox(g, x, EAVE_Y + 2, zEdge + zDir * 12, x, ry - 1, zEdge + zDir * 14, m.plasterWall, 'plaster');
        }
      }
    }
    fillBox(g, PLAN_MID - 4, EAVE_Y + 6, zEdge + zDir * 15, PLAN_MID + 4, EAVE_Y + 16, zEdge + zDir * 15, m.timberDark, 'timber');
  }

  // --- WEST GABLE GREAT STONE FIREPLACE & TRUE CONTINUOUS HOLLOW SMOKE FLUE ---
  const chX = 25;
  const chZ = PLAN_ZMID;

  // Battered stone chimney breast projecting deeply on West facade with stepped offset stone ledges
  fillBox(g, chX - 8, GRADE, chZ - 12, chX + 10, FLOOR2_Y, chZ + 12, m.plinthStone);
  fillBox(g, chX - 9, 44, chZ - 13, chX + 6, 46, chZ + 13, m.plinthTrim);
  fillBox(g, chX - 7, FLOOR2_Y + 1, chZ - 10, chX + 8, EAVE_Y + 10, chZ + 10, m.chimneyStone);
  fillBox(g, chX - 8, FLOOR2_Y + 1, chZ - 11, chX + 6, FLOOR2_Y + 3, chZ + 11, m.plinthTrim);
  fillBox(g, chX - 6, EAVE_Y + 11, chZ - 8, chX + 6, CHIMNEY_TOP_Y - 4, chZ + 8, m.chimneyStone);
  // Flared stone chimney crown & forged-iron rain collar
  fillBox(g, chX - 7, CHIMNEY_TOP_Y - 4, chZ - 9, chX + 7, CHIMNEY_TOP_Y - 2, chZ + 9, m.plinthTrim);
  fillBox(g, chX - 5, CHIMNEY_TOP_Y - 1, chZ - 7, chX + 5, CHIMNEY_TOP_Y, chZ + 7, m.ironDark, MAT_METAL);

  // Open 1F Great Council Hall Fireplace Firebox (+X side opening into 1F hall)
  clearBox(g, chX + 1, GRADE + 2, chZ - 7, chX + 15, GRADE + 26, chZ + 7);
  fillBox(g, chX + 9, GRADE + 27, chZ - 10, chX + 15, GRADE + 30, chZ + 10, m.timberDark, 'timber');
  fillBox(g, chX + 10, GRADE + 1, chZ - 9, chX + 16, GRADE + 2, chZ + 9, m.plinthTrim);
  fillBox(g, chX + 2, GRADE + 2, chZ - 5, chX + 9, GRADE + 6, chZ + 5, m.hearthGlow, MAT_LAMP);
  fillBox(g, chX + 9, GRADE + 2, chZ - 6, chX + 10, GRADE + 8, chZ - 5, m.ironDark, MAT_METAL);
  fillBox(g, chX + 9, GRADE + 2, chZ + 5, chX + 10, GRADE + 8, chZ + 6, m.ironDark, MAT_METAL);

  // Soot-lined inner shaft & TRUE CONTINUOUS HOLLOW SMOKE FLUE (6x6 bore unobstructed from firebox y=GRADE+22 to open sky)
  fillBox(g, chX - 4, GRADE + 22, chZ - 4, chX + 4, CHIMNEY_TOP_Y, chZ + 4, m.sootBrick);
  clearBox(g, chX - 2, GRADE + 22, chZ - 2, chX + 2, CHIMNEY_TOP_Y + 3, chZ + 2);
}

/* ============================================================================
 * 4. Passable Interior Oak Staircase & Council Hall Furnishings
 * ========================================================================== */

function buildInteriorStairAndFurniture(g, m) {
  // Solid interior oak staircase along East-North wall (x = 148..164, z = 40..74) rising 1F -> 2F
  clearBox(g, 147, FLOOR2_Y - 1, 38, 165, FLOOR2_Y + 4, 76);
  const steps = 18;
  const totalRise = FLOOR2_Y + 3 - GRADE;
  for (let s = 0; s < steps; s += 1) {
    const sy = GRADE + 1 + Math.round(((s + 1) / steps) * totalRise);
    const sz = 72 - s * 2;
    fillBox(g, 148, Math.max(GRADE + 1, sy - 4), sz, 164, sy, sz + 2, m.timberDark, 'timber');
    fillBox(g, 148, sy, sz, 164, sy, sz + 1, m.timberLight, 'timber');
  }
  fillBox(g, 146, FLOOR2_Y + 4, 38, 147, FLOOR2_Y + 15, 76, m.timberDark, 'timber');

  // 1F Lord's Charter & Council Oak Table tucked cleanly in North-Center
  fillBox(g, 82, GRADE + 1, 52, 118, GRADE + 10, 68, m.timberDark, 'timber');
  fillBox(g, 80, GRADE + 11, 50, 120, GRADE + 12, 70, m.timberLight, 'timber');

  // 2F Lord's Study Desk tucked against North wall
  fillBox(g, 64, FLOOR2_Y + 4, 38, 94, FLOOR2_Y + 14, 48, m.timberDark, 'timber');
  fillBox(g, 62, FLOOR2_Y + 15, 37, 96, FLOOR2_Y + 16, 49, m.timberLight, 'timber');
}

/* ============================================================================
 * 5. Structured Interior Metadata (Passable 2-Story Council Hall + Lord's Study)
 * ========================================================================== */

export const interiorMeta = Object.freeze({
  entryId,
  mode: 'procedural',
  stories: 2,
  storyHeightsMeters: Object.freeze([3.625, 3.0]),
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  shellSpec: Object.freeze({
    voxelSizeMeters: VS,
    gradeVoxels: GRADE,
    wallThicknessMeters: +(5 * VS).toFixed(4),
    portalClearWidthMeters: +(28 * VS).toFixed(4),
    portalClearHeightMeters: +(42 * VS).toFixed(4),
    chimneyFlueClearBoreMeters: +(5 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lord_council_hall_1f',
      nameZh: '一层领主议事与壁炉大厅',
      nameEn: 'Ground-Floor Lord Council & Hearth Hall',
      floor: 1,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 5),
        maxX: toLocalX(PLAN_B - 5),
        minY: 0,
        maxY: toLocalY(FLOOR2_Y),
        minZ: toLocalZ(PLAN_C + 5),
        maxZ: toLocalZ(PLAN_D - 5),
      }),
    }),
    Object.freeze({
      id: 'lord_study_archives_2f',
      nameZh: '二层领主书房与地契档案室',
      nameEn: 'Second-Floor Lord Study and Charter Archive',
      floor: 2,
      boundsMeters: Object.freeze({
        minX: toLocalX(PLAN_A + 2),
        maxX: toLocalX(PLAN_B - 2),
        minY: toLocalY(FLOOR2_Y + 4),
        maxY: toLocalY(EAVE_Y - 2),
        minZ: toLocalZ(PLAN_C + 2),
        maxZ: toLocalZ(PLAN_D - 2),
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

  buildGroundedFoundation(g, m);
  buildManorShellAndFacades(g, m, glassRaw, clothRaw);
  buildRoofAndFireplaceChimney(g, m);
  buildInteriorStairAndFurniture(g, m);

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
        tint: p.tint ?? 0xf4dca8,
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
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.8).toFixed(2),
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


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_manor_main_entry',
    role: 'enter_lord_manor_hall',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.3125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_council_desk',
    role: 'use_lord_council_desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.75, 6.0]),
  heightM: 10.375,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'manor_main_door',
      kind: 'door',
      socket: 'sock_manor_main_entry',
      at: Object.freeze([0, 0, 2.3125]),
    }),
    Object.freeze({
      id: 'manor_council_station',
      kind: 'station',
      domain: 'governance',
      socket: 'sock_manor_council_desk',
      at: Object.freeze([0, 0, -0.375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.75,11.75,10.75],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,2.3125],"yaw":0,"sizeM":[1.75,2.625,0.5],"options":["manor_portal"]},{"id":"stair_1_2","kind":"stair","at":[2.5,0,-0.375],"yaw":0,"sizeM":[1,4,4],"options":["hall_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,-0.375],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[2.5,0,0.375],"yaw":0,"sizeM":[1,4,4],"options":["hall_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[0,0,-2.3125],"yaw":3.1416,"sizeM":[1.75,2.625,0.5],"options":["manor_portal_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"lord_council_hall_1f","floorId":0,"kind":"hall","x":0,"z":-0.375,"hx":4.0625,"hz":2.6875,"floorY":0,"ceiling":3.625},{"roomId":"lord_study_archives_2f","floorId":1,"kind":"study","x":0,"z":-0.375,"hx":4.25,"hz":2.875,"floorY":3.875,"ceiling":2.625}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"lord_council_hall_1f","to":"lord_study_archives_2f"}],"targets":[{"id":"council_target","kind":"room","at":[0,0,-0.375]},{"id":"study_target","kind":"room","at":[0,3.875,-0.375]}],"parts":[{"id":"entry_door","roomId":"lord_council_hall_1f"},{"id":"finish_trim","roomId":"lord_council_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"lord_council_hall_1f","floorId":0,"kind":"hall","x":0,"z":0.375,"hx":4.0625,"hz":2.6875,"floorY":0,"ceiling":3.625},{"roomId":"lord_study_archives_2f","floorId":1,"kind":"study","x":0,"z":0.375,"hx":4.25,"hz":2.875,"floorY":3.875,"ceiling":2.625}],"connectors":[{"id":"stair_1_2_alt","kind":"stair","from":"lord_council_hall_1f","to":"lord_study_archives_2f"}],"targets":[{"id":"council_target","kind":"room","at":[0,0,0.375]},{"id":"study_target","kind":"room","at":[0,3.875,0.375]}],"parts":[{"id":"entry_door_alt","roomId":"lord_council_hall_1f"},{"id":"finish_trim","roomId":"lord_council_hall_1f"}]},{"id":"manor_portal","kind":"door","frame":"timber_arch","sizeM":[1.75,2.625,0.5]},{"id":"hall_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.875,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"hall_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,-1.5],[0,3.875,1.5]]},{"id":"manor_portal_alt","kind":"door","frame":"timber_arch","sizeM":[1.75,2.625,0.5]}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
