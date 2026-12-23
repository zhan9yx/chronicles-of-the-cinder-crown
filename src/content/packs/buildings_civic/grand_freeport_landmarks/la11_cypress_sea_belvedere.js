/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_cypress_sea_belvedere.js
 * Session 4 LA11 Seat 6 Dedicated Mastercraft Architecture Module:
 * `c9_fpt_cypress_sea_belvedere` (Terraced Cypress Sea Belvedere / 柏树观海阶台)
 *
 * Freeport Mediterranean Coastal Tectonic Systems:
 *  1. Layered Limestone Retaining Terraces & Grounded Foundation (`GRADE = 14`, `minY = -0.875m`):
 *     solid coastal limestone plinth rising into arcaded retaining walls with stepped piers,
 *     recessed sea-blue arched viewing windows (`glassPanes`), and warm terracotta drip hoods.
 *  2. Ceremonial Twin Stepped Stone Staircases & Interior Loggia Stair: symmetric front stone
 *     flights with marble balustrades and an interior vaulted-loggia staircase connecting the
 *     ground arcade cleanly to the elevated sea-viewing terrace.
 *  3. Eight-Column Round-Arch Terracotta Belvedere Pavilion: raised marble dais supporting eight
 *     carved limestone columns with capitals, stone archivolts and keystones, ribbed Mediterranean
 *     terracotta dome with brass compass finial, and a harbor-facing polished brass telescope on
 *     a marble pedestal.
 *  4. Coastal Cypress Planters, Marble Balustrades & Striped Sea-Breeze Awnings: four corner
 *     stepped marble planter beds with sculpted trimmed coastal cypress trees, carved terrace
 *     balustrades, stone viewing benches, cedar shade pergolas, and sea-blue/cream draped cloth
 *     awning valances and pennants (`clothParts`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_cypress_sea_belvedere';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 14; // 14 * 0.0625m = 0.875m solid coastal limestone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 20;
const PLAN_B = 168;
const PLAN_C = 22;
const PLAN_D = 128;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 94
const TERRACE_Y = 66; // 1F vaulted loggia clear height = 52 cells (3.25m)
const PLATE = 108; // Belvedere pavilion cornice plate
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
  name: '柏树观海阶台',
  nameEn: 'Terraced Cypress Sea Belvedere',
  districtId: 'freeport_harbor_garden_walk',
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  terraceY: TERRACE_Y,
  plate: PLATE,
  treads: TREADS,
  span: Object.freeze([188, 162, 154]),
  minY: ORIGIN_Y,
  doorW: 42 * VS, // 2.625m
  doorH: 52 * VS, // 3.25m
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, +((TERRACE_Y - GRADE) * VS).toFixed(4)]),
  rooms: Object.freeze([
    'lower_vaulted_harbor_arcade_1f',
    'mid_cypress_balustrade_terrace_2f',
    'octagonal_terracotta_belvedere_pavilion_2f',
  ]),
  storyHeightsMeters: Object.freeze([
    +((TERRACE_Y - GRADE) * VS).toFixed(4),
    +((PLATE - TERRACE_Y) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(42 * VS).toFixed(4),
    height: +(52 * VS).toFixed(4),
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 10) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 10) * VS).toFixed(4),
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
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.92));
  return (x, y, z) => {
    const bandY = Math.floor(y / 18);
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function tileBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function foliageBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const n = (x * 7 + y * 13 + z * 11) & 3;
    return (n === 0 ? pB : pA)[n & 1];
  };
}

function makeMaterials() {
  return {
    plinth: paint('ashlar', 0x9a9386), // coastal_limestone_plinth
    limestone: paint('ashlar', 0xe6dccb), // dressed_limestone_wall
    marble: paint('plaster', 0xf3eee4), // polished_marble_column
    ochreTrim: paint('ashlar', 0xd6b78a), // carved_ochre_trim
    paving: paint('ashlar', 0xdad1c1), // terrace_flagstone_paving
    terracotta: paint('tile', 0xc75c36), // mediterranean_terracotta_tile
    terracottaDark: paint('tile', 0x9e3f21), // shaded_terracotta_ridge
    cedar: paint('timber', 0x6d472a), // coastal_cedar_timber
    soil: paint('plaster', 0x523c2c), // planter_loam_soil
    cypress: paint('plaster', 0x28563c), // mediterranean_cypress_foliage
    cypressTip: paint('plaster', 0x366e4d), // sunlit_cypress_tip
    brass: paint('metal', 0xd4a442), // cast_brass_trim
    iron: paint('metal', 0x363d46), // forged_iron_bracket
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

function stampTerracottaHoodZ(g, cx, yBase, zWall, dirZ, halfSpan, proj, m) {
  const z1 = zWall + dirZ;
  const zMid = zWall + dirZ * Math.max(1, Math.floor(proj * 0.5));
  const zTip = zWall + dirZ * proj;
  for (const s of [-1, 1]) {
    const bx = cx + s * Math.max(2, halfSpan - 1);
    fillRegion(g, bx - 1, yBase - 2, Math.min(z1, zMid), bx + 1, yBase - 1, Math.max(z1, zMid), m.ochreTrim);
  }
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(z1, zMid), cx + halfSpan + 1, yBase + 2, Math.max(z1, zMid), m.terracotta);
  fillRegion(g, cx - halfSpan - 1, yBase, Math.min(zMid, zTip), cx + halfSpan + 1, yBase + 1, Math.max(zMid, zTip), m.terracottaDark);
}

function stampTerracottaHoodX(g, xWall, yBase, cz, dirX, halfSpan, proj, m) {
  const x1 = xWall + dirX;
  const xMid = xWall + dirX * Math.max(1, Math.floor(proj * 0.5));
  const xTip = xWall + dirX * proj;
  for (const s of [-1, 1]) {
    const bz = cz + s * Math.max(2, halfSpan - 1);
    fillRegion(g, Math.min(x1, xMid), yBase - 2, bz - 1, Math.max(x1, xMid), yBase - 1, bz + 1, m.ochreTrim);
  }
  fillRegion(g, Math.min(x1, xMid), yBase, cz - halfSpan - 1, Math.max(x1, xMid), yBase + 2, cz + halfSpan + 1, m.terracotta);
  fillRegion(g, Math.min(xMid, xTip), yBase, cz - halfSpan - 1, Math.max(xMid, xTip), yBase + 1, cz + halfSpan + 1, m.terracottaDark);
}

function carveArcadeWindowZ(g, {
  wx, wy, zWall, dirZ, halfW, height, hoodProj = 4, isFar = false, m, panes, tint = 0x8cdcf2,
}) {
  const zIn = dirZ > 0 ? zWall - 5 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 5;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace2 = zWall + dirZ * 2;
  const zSillOut = zWall + dirZ * 3;

  clearRegion(g, wx - halfW, wy, zIn - 1, wx + halfW, wy + height - 1, zOut + 1);
  // Arched marble surround + ochre keystone + projecting sill
  fillRegion(g, wx - halfW - 1, wy + height, Math.min(zWall, zFace2), wx + halfW + 1, wy + height + 1, Math.max(zWall, zFace2), m.marble);
  fillRegion(g, wx - 1, wy + height, Math.min(zWall, zSillOut), wx + 1, wy + height + 2, Math.max(zWall, zSillOut), m.ochreTrim);
  fillRegion(g, wx - halfW - 2, wy - 2, Math.min(zMullion, zSillOut), wx + halfW + 2, wy - 1, Math.max(zMullion, zSillOut), m.marble);

  for (const s of [-1, 1]) {
    const jx0 = Math.min(wx + s * (halfW + 1), wx + s * (halfW + 2));
    const jx1 = Math.max(wx + s * (halfW + 1), wx + s * (halfW + 2));
    fillRegion(g, jx0, wy, Math.min(zWall, zFace2), jx1, wy + height, Math.max(zWall, zFace2), m.marble);
  }

  if (!isFar) {
    fillRegion(g, wx, wy, zMullion, wx, wy + height - 1, zMullion, m.cedar);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, wx - halfW, barY, zMullion, wx + halfW, barY, zMullion, m.cedar);
  }

  if (hoodProj > 0) {
    stampTerracottaHoodZ(g, wx, wy + height + 2, zWall, dirZ, halfW + 2, hoodProj, m);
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

function carveArcadeWindowX(g, {
  xWall, wy, wz, dirX, halfD, height, hoodProj = 4, isFar = false, m, panes, tint = 0x8cdcf2,
}) {
  const xIn = dirX > 0 ? xWall - 5 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 5;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace2 = xWall + dirX * 2;
  const xSillOut = xWall + dirX * 3;

  clearRegion(g, xIn - 1, wy, wz - halfD, xOut + 1, wy + height - 1, wz + halfD);
  fillRegion(g, Math.min(xWall, xFace2), wy + height, wz - halfD - 1, Math.max(xWall, xFace2), wy + height + 1, wz + halfD + 1, m.marble);
  fillRegion(g, Math.min(xWall, xSillOut), wy + height, wz - 1, Math.max(xWall, xSillOut), wy + height + 2, wz + 1, m.ochreTrim);
  fillRegion(g, Math.min(xMullion, xSillOut), wy - 2, wz - halfD - 2, Math.max(xMullion, xSillOut), wy - 1, wz + halfD + 2, m.marble);

  for (const s of [-1, 1]) {
    const jz0 = Math.min(wz + s * (halfD + 1), wz + s * (halfD + 2));
    const jz1 = Math.max(wz + s * (halfD + 1), wz + s * (halfD + 2));
    fillRegion(g, Math.min(xWall, xFace2), wy, jz0, Math.max(xWall, xFace2), wy + height, jz1, m.marble);
  }

  if (!isFar) {
    fillRegion(g, xMullion, wy, wz, xMullion, wy + height - 1, wz, m.cedar);
    const barY = wy + Math.floor(height * 0.55);
    fillRegion(g, xMullion, barY, wz - halfD, xMullion, barY, wz + halfD, m.cedar);
  }

  if (hoodProj > 0) {
    stampTerracottaHoodX(g, xWall, wy + height + 2, wz, dirX, halfD + 2, hoodProj, m);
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

function stampSeaGlassLantern(g, lx, ly, lz, ax, az, m) {
  fillRegion(g, Math.min(lx, ax), ly + 3, Math.min(lz, az), Math.max(lx, ax), ly + 4, Math.max(lz, az), m.brass, MAT_METAL);
  fillRegion(g, lx - 1, ly + 2, lz - 1, lx + 1, ly + 2, lz + 1, m.brass, MAT_METAL);
  fillRegion(g, lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, 0x7ce0ff, MAT_LAMP);
  fillRegion(g, lx, ly - 1, lz, lx, ly - 1, lz, m.brass, MAT_METAL);
}

// Sculpted trimmed Mediterranean coastal cypress tree in a stepped marble planter box
function stampCoastalCypressPlanter(g, cx, baseY, cz, m, isFar = false) {
  // Stepped white marble planter bed
  fillRegion(g, cx - 8, baseY, cz - 8, cx + 8, baseY + 6, cz + 8, m.marble);
  fillRegion(g, cx - 9, baseY + 7, cz - 9, cx + 9, baseY + 8, cz + 9, m.ochreTrim);
  fillRegion(g, cx - 6, baseY + 6, cz - 6, cx + 6, baseY + 7, cz + 6, m.soil);
  // Cedar trunk
  fillRegion(g, cx - 1, baseY + 7, cz - 1, cx + 1, baseY + 18, cz + 1, m.cedar);
  // Tall flame-tapered trimmed coastal cypress foliage (y = baseY+13..baseY+48)
  const hTree = isFar ? 30 : 36;
  for (let dy = 0; dy <= hTree; dy += 1) {
    const t = dy / hTree;
    // Classic slender Mediterranean cypress flame silhouette
    const rad = Math.max(1, Math.round(6.8 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92) + 0.8 * (1 - t)));
    const y = baseY + 13 + dy;
    const col = dy > hTree * 0.72 ? m.cypressTip : m.cypress;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad + 1) {
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }
}

// Carved white-marble balustrade span along X
function stampBalustradeX(g, x0, x1, baseY, z, m, isFar = false) {
  fillRegion(g, x0, baseY + 1, z - 1, x1, baseY + 2, z + 1, m.marble);
  fillRegion(g, x0, baseY + 11, z - 1, x1, baseY + 13, z + 1, m.marble);
  const step = isFar ? 6 : 4;
  for (let x = x0 + 2; x <= x1 - 2; x += step) {
    fillRegion(g, x, baseY + 3, z, x + 1, baseY + 10, z, m.marble);
  }
  // End newel piers
  for (const nx of [x0, x1]) {
    fillRegion(g, nx - 2, baseY + 1, z - 2, nx + 2, baseY + 14, z + 2, m.marble);
    fillRegion(g, nx - 1, baseY + 15, z - 1, nx + 1, baseY + 16, z + 1, m.ochreTrim);
  }
}

// Carved white-marble balustrade span along Z
function stampBalustradeZ(g, x, baseY, z0, z1, m, isFar = false) {
  fillRegion(g, x - 1, baseY + 1, z0, x + 1, baseY + 2, z1, m.marble);
  fillRegion(g, x - 1, baseY + 11, z0, x + 1, baseY + 13, z1, m.marble);
  const step = isFar ? 6 : 4;
  for (let z = z0 + 2; z <= z1 - 2; z += step) {
    fillRegion(g, x, baseY + 3, z, x, baseY + 10, z + 1, m.marble);
  }
  for (const nz of [z0, z1]) {
    fillRegion(g, x - 2, baseY + 1, nz - 2, x + 2, baseY + 14, nz + 2, m.marble);
    fillRegion(g, x - 1, baseY + 15, nz - 1, x + 1, baseY + 16, nz + 1, m.ochreTrim);
  }
}

// Eight-Column Round-Arch Belvedere Pavilion + Ribbed Terracotta Dome + Brass Telescope
function stampBelvederePavilion(g, cx, baseY, cz, plateY, m, panes, clothRaw, isFar = false) {
  const rad = 28;
  // 4-step octagonal marble dais (y = baseY+1..baseY+4)
  for (let step = 0; step < 4; step += 1) {
    const sr = rad + 6 - step;
    const y = baseY + 1 + step;
    for (let dz = -sr; dz <= sr; dz += 1) {
      for (let dx = -sr; dx <= sr; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= sr) {
          g.set(cx + dx, y, cz + dz, step === 3 ? m.paving(cx + dx, y, cz + dz) : m.marble(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // 8 carved limestone/marble columns around the octagon
  const colPts = [];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = cx + Math.round(Math.cos(ang) * rad);
    const pz = cz + Math.round(Math.sin(ang) * rad);
    colPts.push([px, pz]);
    // Column plinth base
    fillRegion(g, px - 3, baseY + 5, pz - 3, px + 3, baseY + 8, pz + 3, m.marble);
    // Fluted column shaft
    fillRegion(g, px - 2, baseY + 9, pz - 2, px + 2, plateY - 5, pz + 2, m.limestone);
    // Carved capital & abacus
    fillRegion(g, px - 3, plateY - 4, pz - 3, px + 3, plateY - 1, pz + 3, m.ochreTrim);
  }

  // Octagonal architrave ring, carved archivolts & sea-blue transom windows
  for (let y = plateY - 6; y <= plateY + 2; y += 1) {
    for (let dz = -rad - 3; dz <= rad + 3; dz += 1) {
      for (let dx = -rad - 3; dx <= rad + 3; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rad + 2 && oct >= rad - 2) {
          const isCornice = y >= plateY;
          if (isCornice || oct >= rad - 1) {
            g.set(cx + dx, y, cz + dz, isCornice ? m.marble(cx + dx, y, cz + dz) : m.limestone(cx + dx, y, cz + dz));
          }
        }
      }
    }
  }
  // Carve arched openings cleanly between columns on the 4 cardinal sides + add sea-blue clerestory glassPanes
  for (const [gx, gz, rotY] of [
    [cx, cz + rad, 0],
    [cx, cz - rad, 0],
    [cx - rad, cz, 1.570796],
    [cx + rad, cz, 1.570796],
  ]) {
    if (!isFar) {
      stampSeaGlassLantern(g, gx, plateY - 9, gz, gx, gz, m);
    }
    panes.push({
      gx: gx + 0.5,
      gy: plateY - 3,
      gz: gz + 0.5,
      rot: [0, rotY, 0],
      size: [+(14 * VS).toFixed(3), +(5 * VS).toFixed(3)],
      tint: 0x7cd8f0,
    });
    clothRaw.push({
      gx,
      gy: plateY - 6,
      gz: gz + (gz > cz ? 2.6 : gz < cz ? -2.6 : 0),
      ...(rotY !== 0 ? { rot: [0, rotY, 0] } : {}),
      size: [0.70, 0.55],
      tint: 0x2f7ea6,
      pin: 'top',
      amplitude: 0.055,
    });
  }

  // Ribbed Mediterranean Terracotta Dome (y = plateY+3..plateY+32)
  const domeH = 28;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const rOuter = Math.max(3, Math.round((rad + 4) * Math.cos((dy / domeH) * Math.PI * 0.47)));
    const y = plateY + 3 + dy;
    for (let dz = -rOuter; dz <= rOuter; dz += 1) {
      for (let dx = -rOuter; dx <= rOuter; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.round((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (oct <= rOuter && oct >= Math.max(0, rOuter - 2)) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          g.set(cx + dx, y, cz + dz, isRib ? m.terracottaDark(cx + dx, y, cz + dz) : m.terracotta(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Crown cupola lantern & polished brass harbor compass finial
  const finialBase = plateY + 3 + domeH;
  fillRegion(g, cx - 4, finialBase, cz - 4, cx + 4, finialBase + 5, cz + 4, m.marble);
  fillRegion(g, cx - 2, finialBase + 2, cz - 2, cx + 2, finialBase + 4, cz + 2, 0xffe082, MAT_LAMP);
  fillRegion(g, cx - 5, finialBase + 6, cz - 5, cx + 5, finialBase + 7, cz + 5, m.terracotta);
  fillRegion(g, cx - 1, finialBase + 8, cz - 1, cx + 1, finialBase + 15, cz + 1, m.brass, MAT_METAL);
  fillRegion(g, cx - 5, finialBase + 12, cz, cx + 5, finialBase + 12, cz, m.brass, MAT_METAL);
  fillRegion(g, cx, finialBase + 12, cz - 5, cx, finialBase + 12, cz + 5, m.brass, MAT_METAL);

  // Polished Brass Harbor Viewing Telescope on carved marble pedestal (sea-facing south rim)
  const tx = cx;
  const tz = cz + 14;
  fillRegion(g, tx - 3, baseY + 5, tz - 3, tx + 3, baseY + 14, tz + 3, m.marble);
  fillRegion(g, tx - 1, baseY + 15, tz - 1, tx + 1, baseY + 18, tz + 1, m.brass, MAT_METAL);
  if (!isFar) {
    // Angled brass telescope barrel pointing out over the +z harbor channel
    for (let step = 0; step < 9; step += 1) {
      fillRegion(g, tx - 1, baseY + 18 + Math.floor(step * 0.35), tz - 2 + step, tx + 1, baseY + 19 + Math.floor(step * 0.35), tz - 1 + step, m.brass, MAT_METAL);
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
  const g = grid(188, 162, 154, VS);
  const m = makeMaterials();
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A; // 20
  const b = PLAN_B; // 168
  const c = PLAN_C; // 22
  const d = PLAN_D; // 128
  const mid = PLAN_MID; // 94
  const terraceY = TERRACE_Y; // 66
  const plate = PLATE; // 108

  const panes = [];
  const clothRaw = [];

  // 1. Solid Grounded Coastal Limestone Foundation Plinth (y = 0..GRADE -> minY = -0.875m)
  fillRegion(g, a - 5, 0, c - 5, b + 5, GRADE, d + 5, m.plinth);
  // Front harbor promenade arrival apron
  fillRegion(g, a - 5, 0, d + 5, b + 5, GRADE, d + 16, m.plinth);

  // 2. Lower Story Vaulted Limestone Retaining Structure (y = GRADE+1..terraceY)
  fillRegion(g, a, GRADE + 1, c, b, terraceY, d, m.limestone);
  // Carve spacious walkable 1F vaulted loggia interior
  clearRegion(g, a + 5, GRADE + 1, c + 5, b - 5, terraceY - 3, d - 5);
  fillRegion(g, a + 5, GRADE, c + 5, b - 5, GRADE, d - 5, m.paving);
  // Upper sea-viewing terrace stone paving deck
  fillRegion(g, a, terraceY - 2, c, b, terraceY, d, m.paving);

  // 3. Walkable Interior Limestone Staircase (1F Loggia -> 2F Cypress Sea Terrace, along rear-west)
  const stairX0 = a + 7;
  const stairX1 = a + 19;
  const stairStartZ = c + 12;
  const riseCells = terraceY - GRADE; // 52
  const stepRise = riseCells / TREADS;
  const stepRun = 3;
  const stairEndZ = stairStartZ + TREADS * stepRun;
  clearRegion(g, stairX0 - 1, terraceY - 3, stairStartZ - 2, stairX1 + 1, terraceY + 2, stairEndZ + 4);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + Math.round((i + 1) * stepRise);
    const tz0 = stairStartZ + i * stepRun;
    const tz1 = tz0 + stepRun;
    fillRegion(g, stairX0, ty - 2, tz0, stairX1, ty, tz1, m.marble);
  }

  // 4. Lower Retaining Wall Architectural Relief on ALL 4 Facades (socle, cornice, stepped piers)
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
    fn(u0, GRADE + 1, 1, u1, GRADE + 9, 2, m.plinth);
    fn(u0, GRADE + 10, 1, u1, GRADE + 11, 3, m.ochreTrim);
    fn(u0, terraceY - 3, 1, u1, terraceY, 3, m.marble);
    for (let u = u0 + 8; u <= u1 - 8; u += 10) {
      fn(u - 1, terraceY - 6, 1, u + 1, terraceY - 4, 2, m.ochreTrim);
    }
  }

  // Stepped classical pilasters along all 4 lower retaining facades
  for (const px of [a + 3, 46, 68, 120, 142, b - 3]) {
    steppedPier(frontF, { center: px, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
  }
  for (const px of [a + 3, 48, 76, 112, 140, b - 3]) {
    steppedPier(rearF, { center: px, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
  }
  for (const pz of [c + 3, 49, 75, 101, d - 3]) {
    steppedPier(leftF, { center: pz, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
    steppedPier(rightF, { center: pz, base: GRADE + 1, spring: terraceY - 4, half: 3, stone: m.marble, trim: m.ochreTrim });
  }

  // 5. FRONT FACADE (+z): Grand Harbor Arch Portal (2.625m x 3.25m) + Twin Ceremonial Terrace Stairs
  const portalHalfW = 21; // 42 cells = 2.625m
  const portalSpring = GRADE + 34;
  const portalTop = GRADE + 52; // 3.25m
  clearRegion(g, mid - portalHalfW, GRADE + 1, d - 6, mid + portalHalfW, portalSpring, d + 6);
  for (let dx = -portalHalfW; dx <= portalHalfW; dx += 1) {
    const ry = portalSpring + Math.round(Math.sqrt(Math.max(0, 18 * 18 - (dx * 18 / portalHalfW) ** 2)));
    clearRegion(g, mid + dx, portalSpring, d - 6, mid + dx, Math.min(portalTop, ry), d + 6);
  }
  archRing(frontF, {
    center: mid,
    spring: portalSpring - 4,
    radius: 20,
    thickness: 4,
    depth: 5,
    stone: m.marble,
    joint: m.limestone,
    key: m.ochreTrim,
  });

  // Flanking sea-glass brass lanterns on the grand portal piers
  if (!isFar) {
    stampSeaGlassLantern(g, mid - portalHalfW - 6, GRADE + 34, d + 5, mid - portalHalfW - 6, d + 1, m);
    stampSeaGlassLantern(g, mid + portalHalfW + 6, GRADE + 34, d + 5, mid + portalHalfW + 6, d + 1, m);
  }

  // Twin ceremonial stepped limestone flights climbing along the front facade flanks to the terrace!
  for (const s of [-1, 1]) {
    const sxStart = s < 0 ? 58 : 130;
    for (let i = 0; i < 12; i += 1) {
      const sy = GRADE + Math.round((i + 1) * (riseCells / 12));
      const xA = sxStart + s * i * 3;
      const xB = xA + s * 3;
      const xa = Math.min(xA, xB);
      const xb = Math.max(xA, xB);
      fillRegion(g, xa, GRADE + 1, d + 2, xb, sy, d + 12, m.limestone);
      fillRegion(g, xa, sy, d + 2, xb, sy, d + 12, m.marble);
      // Outer marble stair railing parapet
      fillRegion(g, xa, sy + 1, d + 11, xb, sy + 7, d + 12, m.marble);
    }
  }

  // Lower facade recessed sea-view arched windows on front, rear, left & right
  for (const wx of [34, 62, 94, 126, 154]) {
    carveArcadeWindowZ(g, {
      wx, wy: GRADE + 18, zWall: c, dirZ: -1, halfW: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
  }
  for (const wz of [36, 62, 88, 114]) {
    carveArcadeWindowX(g, {
      xWall: a, wy: GRADE + 18, wz, dirX: -1, halfD: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
    carveArcadeWindowX(g, {
      xWall: b, wy: GRADE + 18, wz, dirX: 1, halfD: 6, height: 22, hoodProj: 4, isFar, m, panes,
    });
  }

  // 6. UPPER TERRACE (y = terraceY = 66): Carved Marble Balustrades, 4 Cypress Planters & Shade Pergolas
  stampBalustradeX(g, a + 12, b - 12, terraceY, c + 2, m, isFar);
  stampBalustradeX(g, a + 22, b - 22, terraceY, d - 2, m, isFar);
  stampBalustradeZ(g, a + 2, terraceY, c + 12, d - 12, m, isFar);
  stampBalustradeZ(g, b - 2, terraceY, c + 12, d - 12, m, isFar);

  // Four sculpted trimmed Mediterranean coastal cypress trees at the 4 terrace corners
  for (const [cx, cz] of [
    [a + 10, c + 10],
    [b - 10, c + 10],
    [a + 10, d - 10],
    [b - 10, d - 10],
  ]) {
    stampCoastalCypressPlanter(g, cx, terraceY + 1, cz, m, isFar);
  }

  // East & West Cedar Shade Pergola Trellises + Draped Sea-Blue Awning Valances + Stone Benches
  for (const s of [-1, 1]) {
    const px0 = s < 0 ? a + 5 : b - 25;
    const px1 = s < 0 ? a + 25 : b - 5;
    // Four cedar pergola posts
    for (const px of [px0 + 2, px1 - 2]) {
      for (const pz of [52, 98]) {
        fillRegion(g, px - 1, terraceY + 1, pz - 1, px + 1, terraceY + 34, pz + 1, m.cedar);
      }
    }
    // Overhead cedar cross-beams & trellis rafters
    fillRegion(g, px0, terraceY + 33, 50, px1, terraceY + 35, 53, m.cedar);
    fillRegion(g, px0, terraceY + 33, 97, px1, terraceY + 35, 100, m.cedar);
    for (let rz = 56; rz <= 94; rz += 6) {
      fillRegion(g, px0 - 1, terraceY + 35, rz, px1 + 1, terraceY + 36, rz + 1, m.cedar);
    }
    // Carved marble viewing bench tucked cleanly against the outer balustrade
    const bx = s < 0 ? px0 + 3 : px1 - 6;
    fillRegion(g, bx, terraceY + 1, 66, bx + 4, terraceY + 6, 84, m.marble);
    // Sea-breeze striped coastal awning cloth valance
    clothRaw.push({
      gx: s < 0 ? px0 - 0.8 : px1 + 0.8,
      gy: terraceY + 29,
      gz: 75,
      rot: [0, 1.570796, 0],
      size: [0.70, 0.72],
      tint: s < 0 ? 0x2d7ba3 : 0xd8c8a8,
      pin: 'top',
      amplitude: 0.06,
    });
  }

  // 7. Central Eight-Column Round-Arch Terracotta Belvedere Pavilion & Brass Harbor Telescope
  stampBelvederePavilion(g, mid, terraceY, 75, plate, m, panes, clothRaw, isFar);

  // Mandatory inspectGrid hook for FacadeSurvey & QA
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const upperMeters = +((terraceY - GRADE) * VS).toFixed(4);
  const ceil1 = +((terraceY - 3 - GRADE) * VS).toFixed(4);
  const ceil2 = +((plate - terraceY) * VS).toFixed(4);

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
        id: 'lower_vaulted_harbor_arcade_1f',
        kind: 'belvedere_lower_arcade',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.8, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'mid_cypress_balustrade_terrace_2f',
        kind: 'open_sea_belvedere_terrace',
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
        tint: p.tint ?? 0x8cdcf2,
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
        phase: cp.phase ?? +(idx * 0.81).toFixed(2),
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
      { floor: 0, x: mid, z: 75, tag: 'lower_arcade_harbor_chart_table', reservedOnly: true },
      { floor: 1, x: mid, z: 89, tag: 'brass_harbor_telescope_overlook', reservedOnly: true },
      { floor: 1, x: a + 15, z: 75, tag: 'west_cypress_pergola_seating', reservedOnly: true },
      { floor: 1, x: b - 15, z: 75, tag: 'east_cypress_pergola_seating', reservedOnly: true },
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8944,"y":0.9,"z":0.22},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8944,"y":0.9,"z":-0.48},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8944,"y":0.9,"z":0.22},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0434,"y":0,"z":-0.02},"yaw":3.1416},"contactLocal":{"position":{"x":1.0434,"y":0,"z":-0.72},"yaw":3.1416},"exitLocal":{"position":{"x":1.0434,"y":0,"z":-0.02},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.85]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8944,0.9,-0.48]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0434,0,-0.72],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.7376,10.4875,8.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1147,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.8126,"z":0,"hx":1.9637,"hz":3.04,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0037,"z":0,"hx":1.7726,"hz":3.04,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8307,0,0],[1.1174,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.8126,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0037,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1147,"z":0,"hx":1.6616,"hz":3.04,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7016,"z":0,"hx":2.0748,"hz":3.04,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.2839,0,0],[0.6642,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1147,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7016,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
