/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_breakwater_angling_pier.js
 * LA11 Seat 5 Dedicated Mastercraft Architecture Module:
 * `c9_fpt_breakwater_angling_pier` (Deepwater Breakwater Angling Pier / 防波海钓石堤)
 *
 * Signature Freeport Maritime Breakwater & Pavilion Systems:
 *  1. Deep Grounded Granite Foundation & Riprap Armor Slope: 16-cell (-1.00m) solid coastal
 *     granite foundation skirt with tide-moss banding, rough-hewn staggered riprap armor boulders
 *     along the seaward flank, and a sloped spray-deflecting granite seawall parapet.
 *  2. Three Clean Arched Tidal Culvert Tunnels (Zero Water Voxels): semicircular dressed-granite
 *     archways (`archRing`) pierced cleanly through the breakwater pier between cutwater buttresses
 *     (`steppedPier`), keeping pure open masonry cavities with zero baked water voxels.
 *  3. Stepped Angling Stone Terraces, Timber Fender Pilings & Iron Bollards: sheltered harbor-side
 *     sunken angling platforms linked to the main promenade by wide stone stairs, weathered oak
 *     rubbing fenders bound with iron hoops, cast-iron mooring bollards, and a dry stone bait trough.
 *  4. Cantilevered Promenade Sun-Canopy & Coastal Cloth Banners: braced timber harbor pergola with
 *     projecting rafters carrying animated sailcloth sun-awnings and harbor wind-pennants (`clothParts`).
 *  5. Seaward Two-Story Stone-and-Timber Tide Pavilion & Bronze Navigation Beacon: passable 1F
 *     arched windbreak pavilion with unobstructed staircase to the 2F observation gallery, hipped
 *     coastal slate roof, carved balustrades, and a tall seaward bronze beacon column crowned by a
 *     glazed storm-glass lantern (`glassPanes` + `emissive_lamp` core).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero Mithril,
 * zero smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_breakwater_angling_pier';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid coastal granite foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 220;
const DIM_Y = 188;
const DIM_Z = 176;

const PLAN_A = 18;
const PLAN_B = 196;
const PLAN_C = 28;
const PLAN_D = 148;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 107
const PLAN_MID_Z = Math.floor((PLAN_C + PLAN_D) / 2); // 88

const DECK_Y = 48; // +2.00m main breakwater promenade deck above grade
const LOWER_DECK_Y = 34; // +1.125m sunken harbor-side angling stone terraces
const PAV_X0 = 136; // seaward two-story tide-watching pavilion X start
const PAV_X1 = 194; // seaward two-story tide-watching pavilion X end
const PAV_F2_Y = 94; // +4.875m pavilion 2F observation gallery deck
const PLATE_Y = 132; // +7.25m pavilion upper eave plate
const SURVEY_PLATE_Y = 112; // facade survey upper bound spanning pier, canopy & pavilion

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: SURVEY_PLATE_Y,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '防波海钓石堤',
  nameEn: 'Deepwater Breakwater Angling Pier',
  capitalKey: 'freeport',
  buildingRole: 'breakwater_angling_pier',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  deckY: DECK_Y,
  lowerDeckY: LOWER_DECK_Y,
  pavilionF2Y: PAV_F2_Y,
  plate: PLATE_Y,
  minY: ORIGIN_Y,
  doorW: 42 / 16,
  doorH: 44 / 16,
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
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 9) / 20) + Math.floor(z / 20);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 1];
  };
}

function timberBand(baseHex) {
  const pal = makeMicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 16) + Math.floor(x / 18) + Math.floor(z / 18)) & 1];
}

function roofBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.84));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 3 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 18) + course) & 1];
  };
}

function makeMaterials() {
  // 1-voxel paint() semantic materials: ashlar, thatch, timber, tile, forged_metal, brass, emissive_lamp
  return {
    graniteDeep: paint('ashlar', 0x4b5458),
    graniteMid: paint('ashlar', 0x5c666b),
    graniteLight: paint('ashlar', 0x768287),
    tideMoss: paint('thatch', 0x3b5e4c),
    limestone: paint('ashlar', 0xd9d4c7),
    limestoneWarm: paint('ashlar', 0xc7c0b0),
    quoinDark: paint('ashlar', 0x687278),
    corniceCream: paint('ashlar', 0xeae5da),
    oakDark: paint('timber', 0x453222),
    oakPlank: paint('timber', 0x6e5138),
    oakLight: paint('timber', 0x8c694b),
    slateBlue: paint('tile', 0x3b5463),
    slateDark: paint('tile', 0x20303b),
    ironDark: paint('metal', 0x2a2f36),
    bronze: paint('metal', 0x9a7838),
    verdigris: paint('tile', 0x4a7c70),
    beaconGlow: () => 0xffcc66,
  };
}

function fillRegion(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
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
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

// Cast-iron mushroom mooring bollard on dressed granite plinth
function stampMooringBollard(g, bx, yBase, bz, m, isFar) {
  fillRegion(g, bx - 3, yBase, bz - 3, bx + 3, yBase + 2, bz + 3, m.graniteLight);
  fillRegion(g, bx - 2, yBase + 3, bz - 2, bx + 2, yBase + 4, bz + 2, m.ironDark, MAT_METAL);
  fillRegion(g, bx - 1, yBase + 5, bz - 1, bx + 1, yBase + 10, bz + 1, m.ironDark, MAT_METAL);
  fillRegion(g, bx - 2, yBase + 10, bz - 2, bx + 2, yBase + 12, bz + 2, m.ironDark, MAT_METAL);
  if (!isFar) {
    fillRegion(g, bx - 1, yBase + 13, bz - 1, bx + 1, yBase + 13, bz + 1, m.bronze, MAT_METAL);
  }
}

// Carved stone balustrade run along X-axis
function stampBalustradeX(g, x0, x1, yBase, zPos, m, isFar) {
  fillRegion(g, x0, yBase, zPos - 1, x1, yBase + 2, zPos + 1, m.graniteLight);
  fillRegion(g, x0, yBase + 11, zPos - 2, x1, yBase + 13, zPos + 2, m.corniceCream);
  if (isFar) {
    for (let x = x0 + 3; x <= x1 - 3; x += 8) {
      fillRegion(g, x - 1, yBase + 3, zPos - 1, x + 1, yBase + 10, zPos + 1, m.limestoneWarm);
    }
  } else {
    for (let x = x0 + 2; x <= x1 - 2; x += 5) {
      fillRegion(g, x, yBase + 3, zPos - 1, x + 1, yBase + 10, zPos + 1, m.limestone);
      fillRegion(g, x - 1, yBase + 6, zPos - 1, x + 1, yBase + 7, zPos + 1, m.corniceCream);
    }
  }
}

// Carved stone balustrade run along Z-axis
function stampBalustradeZ(g, z0, z1, yBase, xPos, m, isFar) {
  fillRegion(g, xPos - 1, yBase, z0, xPos + 1, yBase + 2, z1, m.graniteLight);
  fillRegion(g, xPos - 2, yBase + 11, z0, xPos + 2, yBase + 13, z1, m.corniceCream);
  if (isFar) {
    for (let z = z0 + 3; z <= z1 - 3; z += 8) {
      fillRegion(g, xPos - 1, yBase + 3, z - 1, xPos + 1, yBase + 10, z + 1, m.limestoneWarm);
    }
  } else {
    for (let z = z0 + 2; z <= z1 - 2; z += 5) {
      fillRegion(g, xPos - 1, yBase + 3, z, xPos + 1, yBase + 10, z + 1, m.limestone);
      fillRegion(g, xPos - 1, yBase + 6, z - 1, xPos + 1, yBase + 7, z + 1, m.corniceCream);
    }
  }
}

// Timber harbor rubbing piling with forged-iron binding hoops
function stampTimberFenderPiling(g, px, pz, yTop, m, isFar) {
  fillRegion(g, px - 2, 0, pz - 2, px + 2, yTop, pz + 2, m.oakDark);
  fillRegion(g, px - 1, yTop + 1, pz - 1, px + 1, yTop + 3, pz + 1, m.oakLight);
  if (!isFar) {
    for (const hy of [GRADE + 4, GRADE + 18, yTop - 3]) {
      fillRegion(g, px - 2, hy, pz - 2, px + 2, hy + 1, pz + 2, m.ironDark, MAT_METAL);
    }
  }
}

// Harbor wind-pennant staff with animated triangular clothPart
function stampPennantStaff(g, sx, yBase, sz, height, m, clothRaw, phase, tint = 0x245d78, rotY = 0) {
  fillRegion(g, sx - 1, yBase, sz - 1, sx + 1, yBase + 3, sz + 1, m.bronze, MAT_METAL);
  fillRegion(g, sx, yBase + 4, sz, sx, yBase + height, sz, m.ironDark, MAT_METAL);
  fillRegion(g, sx - 1, yBase + height, sz - 1, sx + 1, yBase + height + 2, sz + 1, m.bronze, MAT_METAL);
  clothRaw.push({
    gx: sx + 5,
    gy: yBase + height - 5,
    gz: sz + 0.5,
    rot: [0, rotY, 0],
    size: [+(10 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint,
    pin: 'left',
    amplitude: 0.11,
    phase,
  });
}

function buildStaticInteriorMeta() {
  const deckMeters = +((DECK_Y - GRADE) * VS).toFixed(4);
  const f1Clear = +((PAV_F2_Y - DECK_Y) * VS).toFixed(4);
  const f2Clear = +((PLATE_Y - PAV_F2_Y) * VS).toFixed(4);
  const footW = +((PLAN_B - PLAN_A) * VS).toFixed(4);
  const footD = +((PLAN_D - PLAN_C) * VS).toFixed(4);
  return Object.freeze({
    interiorMode: 'procedural',
    floors: Object.freeze([0, +((LOWER_DECK_Y - GRADE) * VS).toFixed(4), deckMeters, +((PAV_F2_Y - GRADE) * VS).toFixed(4)]),
    rooms: Object.freeze([
      'freeport_breakwater_promenade_deck',
      'freeport_sunken_angling_terraces',
      'freeport_tide_pavilion_ground_1f',
      'freeport_tide_pavilion_gallery_2f',
    ]),
    storyHeightsMeters: Object.freeze([deckMeters, f1Clear, f2Clear]),
    doorClearanceMeters: Object.freeze({ width: 42 / 16, height: 44 / 16 }),
    doorBaseY: deckMeters,
    plan: facadePlan,
    footprintMeters: Object.freeze([footW, footD]),
  });
}

export const interiorMeta = buildStaticInteriorMeta();

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isFar = (ctx.lodLevel ?? 0) > 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const panes = [];
  const clothRaw = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const midZ = PLAN_MID_Z;

  // =========================================================================
  // 1. DEEP SOLID GRANITE FOUNDATION SKIRT & BREAKWATER MASS (y = 0..DECK_Y)
  // =========================================================================
  // Deep submerged coastal plinth down to y=0 (minY = -1.00m)
  fillRegion(g, a - 6, 0, c - 6, b + 12, 11, d + 6, m.graniteDeep);
  fillRegion(g, a - 4, 12, c - 4, b + 10, GRADE, d + 4, m.tideMoss);
  fillRegion(g, a - 3, GRADE, c - 3, b + 8, GRADE + 1, d + 3, m.graniteLight);

  // Main granite breakwater stone causeway body (y = GRADE..DECK_Y)
  fillRegion(g, a, GRADE + 1, c, b, DECK_Y - 1, d - 20, m.graniteMid);
  // Harbor-side lower shelf supporting the sunken angling stone terraces (z = d-20..d)
  fillRegion(g, a, GRADE + 1, d - 20, b, LOWER_DECK_Y - 1, d, m.graniteMid);
  // Paved limestone-and-granite upper promenade deck & sunken angling terrace slabs
  fillRegion(g, a, DECK_Y - 1, c + 4, b, DECK_Y, d - 20, m.limestoneWarm);
  fillRegion(g, a, LOWER_DECK_Y - 1, d - 20, b, LOWER_DECK_Y, d, m.graniteLight);
  // Seaward pavilion head full-width deck (x = PAV_X0-4 .. b)
  fillRegion(g, PAV_X0 - 4, GRADE + 1, d - 20, b, DECK_Y - 1, d, m.graniteMid);
  fillRegion(g, PAV_X0 - 4, DECK_Y - 1, c + 4, b, DECK_Y, d - 2, m.limestone);

  // =========================================================================
  // 2. ROUGH-HEWN GRANITE RIPRAP ARMOR BLOCKS & SLOPED WAVE-DEFLECTOR PARAPET (-Z)
  // =========================================================================
  // Staggered rough-hewn coastal riprap boulders along seaward -Z flank & +X pier toe
  const riprapBlocks = [
    [a + 2, 22, c - 11, c - 2, 18],
    [a + 18, 38, c - 13, c - 1, 24],
    [a + 36, 54, c - 10, c - 1, 16],
    [a + 52, 72, c - 14, c - 1, 28],
    [a + 70, 88, c - 11, c - 1, 20],
    [a + 86, 106, c - 13, c - 1, 26],
    [a + 104, 122, c - 10, c - 1, 18],
    [a + 120, 140, c - 14, c - 1, 28],
    [a + 138, 158, c - 11, c - 1, 22],
    [a + 156, 178, c - 13, c - 1, 26],
    [a + 174, 198, c - 10, c - 1, 20],
  ];
  for (const [rx0, rx1, rz0, rz1, rTop] of riprapBlocks) {
    fillRegion(g, rx0, 0, rz0, rx1, rTop, rz1, m.graniteDeep);
    fillRegion(g, rx0 + 2, rTop + 1, rz0 + 2, rx1 - 2, rTop + 6, rz1, m.graniteMid);
    fillRegion(g, rx0 + 4, rTop + 7, rz0 + 4, rx1 - 4, rTop + 10, rz1, m.graniteLight);
  }
  // Seaward pier-head armor boulders (+X tip)
  for (let rz = c + 4; rz <= d - 16; rz += 18) {
    const bump = (rz % 36 === 0) ? 10 : 6;
    fillRegion(g, b + 1, 0, rz, b + bump + 4, GRADE + 14 + (bump >> 1), rz + 14, m.graniteDeep);
    fillRegion(g, b + 1, GRADE + 15, rz + 2, b + bump, GRADE + 22, rz + 12, m.graniteMid);
  }

  // Sloped wave-deflector granite seawall parapet along seaward -Z side (x = a..PAV_X0)
  for (let s = 0; s < 6; s += 1) {
    const py = DECK_Y + s * 3;
    const pz0 = c - 1 + Math.floor(s * 0.5);
    const pz1 = c + 7 - Math.floor(s * 0.35);
    fillRegion(g, a, py, pz0, PAV_X0, py + 2, pz1, s < 4 ? m.graniteMid : m.graniteLight);
  }
  // Curved spray-deflector cornice coping lip + seaward stepped buttress ribs
  fillRegion(g, a - 1, DECK_Y + 18, c - 2, PAV_X0, DECK_Y + 20, c + 6, m.corniceCream);

  // =========================================================================
  // 3. THREE CLEAN ARCHED TIDAL CULVERT TUNNELS (ZERO WATER VOXELS!)
  // =========================================================================
  const rearStamp = wallFrame(g, 'rear', c);
  const frontStamp = wallFrame(g, 'front', d);
  const culvertXs = [50, 92, 134];
  const culvertR = 12;

  for (const cx of culvertXs) {
    // Carve completely clean, dry stone tunnel cavity from -Z to +Z through breakwater base
    clearRegion(g, cx - culvertR, GRADE + 1, c - 15, cx + culvertR, GRADE + 16, d + 6);
    for (let dx = -culvertR; dx <= culvertR; dx += 1) {
      const archH = Math.round(Math.sqrt(Math.max(0, culvertR * culvertR - dx * dx)));
      clearRegion(g, cx + dx, GRADE + 16, c - 15, cx + dx, GRADE + 16 + archH, d + 6);
    }
    // Dressed granite arch voussoirs on both seaward (-Z) and harbor (+Z) faces
    archRing(rearStamp, {
      center: cx,
      spring: GRADE + 16,
      radius: culvertR + 1,
      thickness: 3,
      depth: 4,
      stone: m.corniceCream,
      joint: m.graniteDeep,
    });
    // Harbor-side arch ring at z = d - 20 (under main deck) and z = d (under sunken deck)
    const innerHarborStamp = wallFrame(g, 'front', d - 20);
    archRing(innerHarborStamp, {
      center: cx,
      spring: GRADE + 16,
      radius: culvertR + 1,
      thickness: 3,
      depth: 3,
      stone: m.corniceCream,
      joint: m.graniteDeep,
    });
    if (cx < PAV_X0 - 4) {
      // Lower culvert mouth beneath sunken angling deck
      archRing(frontStamp, {
        center: cx,
        spring: GRADE + 8,
        radius: 8,
        thickness: 2,
        depth: 3,
        stone: m.graniteLight,
        joint: m.graniteDeep,
      });
    }
  }

  // Cutwater stepped granite buttresses between tidal arches (both -Z and +Z faces)
  for (const px of [a + 12, 71, 113, 154, 180]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: DECK_Y + 14, half: 4, stone: m.quoinDark, trim: m.corniceCream });
  }
  for (const px of [a + 12, 71, 113]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: LOWER_DECK_Y - 1, half: 3, stone: m.quoinDark, trim: m.graniteLight });
  }

  // =========================================================================
  // 4. LANDWARD APPROACH STAIRS (-X), SUNKEN ANGLING STAIRS & TIMBER FENDERS (+Z)
  // =========================================================================
  // Landward -X wide stepped stone ramp ascending from y=GRADE (0m) to y=DECK_Y (+2.00m)
  const approachTreads = 16;
  for (let t = 0; t < approachTreads; t += 1) {
    const sy = GRADE + (t + 1) * 2;
    const sx = a - 14 + t * 2;
    fillRegion(g, sx, 0, midZ - 24, sx + 1, sy, midZ + 18, t % 2 === 0 ? m.graniteMid : m.graniteLight);
    fillRegion(g, sx, sy, midZ - 24, sx + 1, sy, midZ + 18, m.limestone);
  }
  // Flanking approach cheek walls & carved stone gate-posts at pier entry
  fillRegion(g, a - 14, 0, midZ - 30, a + 16, DECK_Y + 14, midZ - 25, m.quoinDark);
  fillRegion(g, a - 14, 0, midZ + 19, a + 16, DECK_Y + 14, midZ + 24, m.quoinDark);
  fillRegion(g, a - 15, DECK_Y + 15, midZ - 31, a - 9, DECK_Y + 18, midZ - 24, m.corniceCream);
  fillRegion(g, a - 15, DECK_Y + 15, midZ + 18, a - 9, DECK_Y + 18, midZ + 25, m.corniceCream);

  // Left (-X) facade buttresses & arched recess niches for rich 3D relief
  const leftStamp = wallFrame(g, 'left', a);
  steppedPier(leftStamp, { center: c + 12, base: GRADE, spring: DECK_Y + 14, half: 4, stone: m.quoinDark, trim: m.corniceCream });
  steppedPier(leftStamp, { center: d - 10, base: GRADE, spring: LOWER_DECK_Y + 8, half: 3, stone: m.quoinDark, trim: m.corniceCream });

  // Two wide stone staircases descending from main promenade (DECK_Y=48) to sunken angling terraces (LOWER_DECK_Y=34)
  for (const stairStartX of [44, 102]) {
    for (let s = 0; s < 7; s += 1) {
      const sy = DECK_Y - 2 * (s + 1);
      const sx0 = stairStartX + s * 2;
      clearRegion(g, sx0, sy + 1, d - 20, sx0 + 1, DECK_Y + 4, d - 10);
      fillRegion(g, sx0, LOWER_DECK_Y, d - 20, sx0 + 1, sy, d - 10, m.limestoneWarm);
    }
  }
  // Stone balustrades along promenade edge overlooking sunken angling terraces (with stair openings)
  stampBalustradeX(g, a + 16, 42, DECK_Y + 1, d - 22, m, isFar);
  stampBalustradeX(g, 60, 100, DECK_Y + 1, d - 22, m, isFar);
  stampBalustradeX(g, 118, PAV_X0 - 5, DECK_Y + 1, d - 22, m, isFar);

  // Heavy weathered oak timber rubbing fenders & pilings along sheltered harbor edge (+Z)
  for (let fx = a + 6; fx <= b - 6; fx += 16) {
    const topY = fx >= PAV_X0 - 4 ? DECK_Y + 10 : LOWER_DECK_Y + 10;
    stampTimberFenderPiling(g, fx, d + 2, topY, m, isFar);
  }
  // Horizontal oak rubbing wales tying harbor pilings together
  fillRegion(g, a + 4, LOWER_DECK_Y - 6, d + 1, b - 4, LOWER_DECK_Y - 3, d + 3, m.oakPlank);
  fillRegion(g, a + 4, GRADE + 6, d + 1, b - 4, GRADE + 9, d + 3, m.oakDark);

  // Cast-iron mooring bollards spaced along promenade & angling stone ledges
  for (const bx of [36, 76, 118]) {
    stampMooringBollard(g, bx, LOWER_DECK_Y + 1, d - 4, m, isFar);
  }
  stampMooringBollard(g, 166, DECK_Y + 1, d - 4, m, isFar);

  // Dry carved granite live-fish trough beside pavilion entrance (ZERO water voxels!)
  fillRegion(g, PAV_X0 - 16, DECK_Y + 1, c + 12, PAV_X0 - 6, DECK_Y + 10, c + 28, m.graniteLight);
  clearRegion(g, PAV_X0 - 14, DECK_Y + 3, c + 14, PAV_X0 - 8, DECK_Y + 10, c + 26);
  fillRegion(g, PAV_X0 - 12, DECK_Y + 2, c + 19, PAV_X0 - 10, DECK_Y + 2, c + 21, m.bronze, MAT_METAL);

  // =========================================================================
  // 5. CANTILEVERED PROMENADE TIMBER SUN-CANOPY PERGOLA & SAILCLOTH AWNINGS
  // =========================================================================
  const pergolaPostsX = [46, 72, 98, 124];
  const pergTopY = DECK_Y + 40; // y = 88
  for (const px of pergolaPostsX) {
    // Seaward post anchored into seawall parapet
    fillRegion(g, px - 2, DECK_Y + 1, c + 6, px + 2, DECK_Y + 10, c + 10, m.quoinDark);
    fillRegion(g, px - 1, DECK_Y + 11, c + 7, px + 1, pergTopY, c + 9, m.oakDark);
    // Harborward post on stone plinth beside promenade edge
    fillRegion(g, px - 2, DECK_Y + 1, d - 28, px + 2, DECK_Y + 10, d - 24, m.quoinDark);
    fillRegion(g, px - 1, DECK_Y + 11, d - 27, px + 1, pergTopY, d - 25, m.oakDark);
    // Diagonal timber knee-braces
    for (let k = 0; k < 8; k += 1) {
      fillRegion(g, px - 1, pergTopY - 9 + k, c + 10 + k, px + 1, pergTopY - 7 + k, c + 11 + k, m.oakPlank);
      fillRegion(g, px - 1, pergTopY - 9 + k, d - 28 - k, px + 1, pergTopY - 7 + k, d - 27 - k, m.oakPlank);
    }
    // Cantilevered overhead timber crossbeam projecting seaward & harborward
    fillRegion(g, px - 1, pergTopY, c - 2, px + 1, pergTopY + 3, d - 12, m.oakDark);
    if (!isFar) {
      fillRegion(g, px - 2, pergTopY + 1, d - 13, px + 2, pergTopY + 2, d - 11, m.bronze, MAT_METAL);
    }
  }
  // Longitudinal timber purlins linking pergola bays
  fillRegion(g, 42, pergTopY + 3, c + 6, 128, pergTopY + 5, c + 9, m.oakPlank);
  fillRegion(g, 42, pergTopY + 3, midZ - 6, 128, pergTopY + 5, midZ - 3, m.oakPlank);
  fillRegion(g, 42, pergTopY + 3, d - 28, 128, pergTopY + 5, d - 25, m.oakPlank);
  if (!isFar) {
    for (let rx = 46; rx <= 124; rx += 6) {
      fillRegion(g, rx, pergTopY + 5, c + 2, rx + 1, pergTopY + 6, d - 16, m.oakLight);
    }
  }

  // Three animated coastal sailcloth sun-awnings suspended across pergola bays (`clothParts`)
  const awningCentersX = [59, 85, 111];
  const awningTints = [0xe8dcc4, 0x2c637a, 0xe8dcc4];
  for (let i = 0; i < awningCentersX.length; i += 1) {
    clothRaw.push({
      gx: awningCentersX[i],
      gy: pergTopY + 2,
      gz: midZ - 8,
      rot: [Math.PI / 2, 0, 0],
      size: [+(22 * VS).toFixed(4), +(64 * VS).toFixed(4)],
      tint: awningTints[i],
      pin: 'top',
      amplitude: 0.05,
      phase: +(i * 1.1).toFixed(2),
    });
  }

  // Harbor wind-pennant staffs along seawall & promenade entrance (`clothParts`)
  stampPennantStaff(g, a - 12, DECK_Y + 19, midZ - 27, 32, m, clothRaw, 0.3, 0xb8382c, 0);
  stampPennantStaff(g, a - 12, DECK_Y + 19, midZ + 21, 32, m, clothRaw, 1.5, 0x245d78, 0);
  stampPennantStaff(g, 72, pergTopY + 6, c + 7, 24, m, clothRaw, 2.4, 0x245d78, 0);
  stampPennantStaff(g, 124, pergTopY + 6, c + 7, 24, m, clothRaw, 3.2, 0xb8382c, 0);

  // =========================================================================
  // 6. SEAWARD TWO-STORY STONE-AND-TIMBER TIDE PAVILION (x = 136..194)
  // =========================================================================
  const pX0 = PAV_X0;
  const pX1 = PAV_X1;
  const pZ0 = c + 4;
  const pZ1 = d - 4;
  const pMidX = Math.floor((pX0 + pX1) / 2); // 165

  // 1F Stone Corner Bastion Piers with Quoins (y = DECK_Y..PAV_F2_Y)
  const pavCorners = [
    [pX0, pZ0],
    [pX1 - 7, pZ0],
    [pX0, pZ1 - 7],
    [pX1 - 7, pZ1 - 7],
  ];
  for (const [cx0, cz0] of pavCorners) {
    fillRegion(g, cx0, DECK_Y + 1, cz0, cx0 + 7, PAV_F2_Y, cz0 + 7, m.limestone);
    fillRegion(g, cx0 - 1, DECK_Y + 1, cz0 - 1, cx0 + 8, DECK_Y + 7, cz0 + 8, m.quoinDark);
    fillRegion(g, cx0 - 1, PAV_F2_Y - 4, cz0 - 1, cx0 + 8, PAV_F2_Y, cz0 + 8, m.corniceCream);
    for (let qy = DECK_Y + 10; qy < PAV_F2_Y - 6; qy += 10) {
      fillRegion(g, cx0 - 1, qy, cz0 - 1, cx0 + 8, qy + 4, cz0 + 8, m.quoinDark);
    }
  }

  // 1F Arched Stone Entablature & Open Passable Archways on all 4 sides of Pavilion
  fillRegion(g, pX0, PAV_F2_Y - 12, pZ0, pX1, PAV_F2_Y, pZ0 + 5, m.limestone);
  fillRegion(g, pX0, PAV_F2_Y - 12, pZ1 - 5, pX1, PAV_F2_Y, pZ1, m.limestone);
  fillRegion(g, pX0, PAV_F2_Y - 12, pZ0, pX0 + 5, PAV_F2_Y, pZ1, m.limestone);
  fillRegion(g, pX1 - 5, PAV_F2_Y - 12, pZ0, pX1, PAV_F2_Y, pZ1, m.limestone);

  // Carve wide clean semicircular arch openings on all 4 pavilion facades
  const pRearStamp = wallFrame(g, 'rear', pZ0);
  const pFrontStamp = wallFrame(g, 'front', pZ1);
  const pLeftStamp = wallFrame(g, 'left', pX0);
  const pRightStamp = wallFrame(g, 'right', pX1);

  const archRadX = 20;
  const archRadZ = 34;
  clearRegion(g, pMidX - archRadX, DECK_Y + 1, pZ0 - 2, pMidX + archRadX, PAV_F2_Y - 13, pZ1 + 2);
  clearRegion(g, pX0 - 2, DECK_Y + 1, midZ - archRadZ, pX1 + 2, PAV_F2_Y - 13, midZ + archRadZ);

  archRing(pRearStamp, { center: pMidX, spring: PAV_F2_Y - 22, radius: archRadX, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });
  archRing(pFrontStamp, { center: pMidX, spring: PAV_F2_Y - 22, radius: archRadX, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });
  archRing(pLeftStamp, { center: midZ, spring: PAV_F2_Y - 24, radius: 22, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });
  archRing(pRightStamp, { center: midZ, spring: PAV_F2_Y - 24, radius: 22, thickness: 3, depth: 3, stone: m.corniceCream, joint: m.quoinDark });

  // Carved stone balustrades enclosing seaward -Z & +X flanks of 1F pavilion (leaving -X & +Z passable!)
  stampBalustradeX(g, pX0 + 8, pX1 - 8, DECK_Y + 1, pZ0 + 2, m, isFar);
  stampBalustradeZ(g, pZ0 + 8, midZ - 14, DECK_Y + 1, pX1 - 2, m, isFar);
  stampBalustradeZ(g, midZ + 14, pZ1 - 8, DECK_Y + 1, pX1 - 2, m, isFar);

  // 2F Pavilion Floor Slab & Projecting Cornice Balcony
  fillRegion(g, pX0 - 3, PAV_F2_Y - 2, pZ0 - 3, pX1 + 3, PAV_F2_Y + 1, pZ1 + 3, m.oakDark);
  fillRegion(g, pX0 - 4, PAV_F2_Y, pZ0 - 4, pX1 + 4, PAV_F2_Y + 1, pZ1 + 4, m.corniceCream);
  fillRegion(g, pX0 + 2, PAV_F2_Y + 1, pZ0 + 2, pX1 - 2, PAV_F2_Y + 1, pZ1 - 2, m.oakPlank);

  // Unobstructed Interior Stone-and-Timber Staircase (1F Pavilion -> 2F Observation Gallery)
  const stX0 = pX0 + 10;
  const stX1 = pX0 + 22;
  const stZStart = pZ0 + 12;
  const stTreads = 22;
  clearRegion(g, stX0 - 1, PAV_F2_Y - 3, stZStart + 2, stX1 + 2, PAV_F2_Y + 3, stZStart + stTreads * 2 + 10);
  for (let i = 0; i < stTreads; i += 1) {
    const sy = DECK_Y + 1 + i * 2;
    const sz0 = stZStart + i * 2;
    fillRegion(g, stX0, DECK_Y + 1, sz0, stX1, sy, sz0 + 2, i % 2 === 0 ? m.graniteLight : m.limestoneWarm);
    fillRegion(g, stX0, sy + 1, sz0, stX1, sy + 1, sz0 + 2, m.oakPlank);
  }

  // 2F Timber-and-Limestone Observation Belvedere Arcade (y = PAV_F2_Y+2..PLATE_Y)
  const f2PostsX = [pX0 + 2, pMidX - 10, pMidX + 10, pX1 - 2];
  const f2PostsZ = [pZ0 + 2, midZ - 18, midZ + 18, pZ1 - 2];
  for (const fx of f2PostsX) {
    for (const fz of [pZ0 + 2, pZ1 - 2]) {
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PLATE_Y, fz + 2, m.oakDark);
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PAV_F2_Y + 12, fz + 2, m.limestone);
    }
  }
  for (const fz of f2PostsZ) {
    for (const fx of [pX0 + 2, pX1 - 2]) {
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PLATE_Y, fz + 2, m.oakDark);
      fillRegion(g, fx - 2, PAV_F2_Y + 2, fz - 2, fx + 2, PAV_F2_Y + 12, fz + 2, m.limestone);
    }
  }
  // 2F carved balustrades around entire observation gallery
  stampBalustradeX(g, pX0 + 4, pX1 - 4, PAV_F2_Y + 2, pZ0 + 2, m, isFar);
  stampBalustradeX(g, pX0 + 4, pX1 - 4, PAV_F2_Y + 2, pZ1 - 2, m, isFar);
  stampBalustradeZ(g, pZ0 + 4, pZ1 - 4, PAV_F2_Y + 2, pX0 + 2, m, isFar);
  stampBalustradeZ(g, pZ0 + 4, pZ1 - 4, PAV_F2_Y + 2, pX1 - 2, m, isFar);

  // Windward (-Z & +X) glazed storm-window panels in 2F pavilion (`glassPanes`)
  for (const wx of [pX0 + 12, pMidX, pX1 - 12]) {
    panes.push({
      gx: wx,
      gy: PAV_F2_Y + 24,
      gz: pZ0 + 2,
      rot: [0, 0, 0],
      size: [+(14 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      tint: 0xcbe6f2,
    });
  }
  for (const wz of [pZ0 + 20, midZ, pZ1 - 20]) {
    panes.push({
      gx: pX1 - 2,
      gy: PAV_F2_Y + 24,
      gz: wz,
      rot: [0, Math.PI / 2, 0],
      size: [+(22 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      tint: 0xcbe6f2,
    });
  }

  // 2F Timber Eave Ring Beam & Overhanging Corbels
  fillRegion(g, pX0 - 4, PLATE_Y - 3, pZ0 - 4, pX1 + 4, PLATE_Y + 1, pZ1 + 4, m.oakDark);
  if (!isFar) {
    for (let cx = pX0 - 2; cx <= pX1 + 2; cx += 8) {
      fillRegion(g, cx, PLATE_Y - 6, pZ0 - 4, cx + 1, PLATE_Y - 4, pZ0, m.oakPlank);
      fillRegion(g, cx, PLATE_Y - 6, pZ1, cx + 1, PLATE_Y - 4, pZ1 + 4, m.oakPlank);
    }
    for (let cz = pZ0 - 2; cz <= pZ1 + 2; cz += 8) {
      fillRegion(g, pX0 - 4, PLATE_Y - 6, cz, pX0, PLATE_Y - 4, cz + 1, m.oakPlank);
      fillRegion(g, pX1, PLATE_Y - 6, cz, pX1 + 4, PLATE_Y - 4, cz + 1, m.oakPlank);
    }
  }

  // Hipped Coastal Slate-Blue Tile Roof with Bronze Ridge Crest
  const roofMaxStep = 34;
  for (let s = 0; s <= roofMaxStep; s += 1) {
    const ry = PLATE_Y + 2 + s;
    const rx0 = pX0 - 6 + s;
    const rx1 = pX1 + 6 - s;
    const rz0 = pZ0 - 6 + s;
    const rz1 = pZ1 + 6 - s;
    if (rx0 >= rx1 || rz0 >= rz1) break;
    fillRegion(g, rx0, ry, rz0, rx1, ry + 1, rz1, s % 4 === 0 ? m.slateDark : m.slateBlue);
    if (s > 1 && rx1 - rx0 > 8 && rz1 - rz0 > 8) {
      clearRegion(g, rx0 + 4, ry, rz0 + 4, rx1 - 4, ry, rz1 - 4);
    }
  }
  const pavPeakY = PLATE_Y + 2 + roofMaxStep;
  // Bronze ridge spine & twin maritime finials on pavilion roof
  fillRegion(g, pMidX - 2, pavPeakY, midZ - 26, pMidX + 2, pavPeakY + 3, midZ + 26, m.bronze, MAT_METAL);
  fillRegion(g, pMidX - 1, pavPeakY + 4, midZ - 24, pMidX + 1, pavPeakY + 12, midZ - 22, m.verdigris);
  fillRegion(g, pMidX - 1, pavPeakY + 4, midZ + 22, pMidX + 1, pavPeakY + 12, midZ + 24, m.verdigris);

  // =========================================================================
  // 7. SEAWARD BRONZE NAVIGATION BEACON COLUMN & GLAZED LANTERN (+X TIP)
  // =========================================================================
  const bcX = b + 8; // x = 204
  const bcZ = midZ; // z = 88
  // Solid octagonal-stepped granite beacon bastion down to y=0
  fillRegion(g, bcX - 8, 0, bcZ - 10, bcX + 8, DECK_Y + 6, bcZ + 10, m.graniteDeep);
  fillRegion(g, bcX - 6, DECK_Y + 7, bcZ - 8, bcX + 6, DECK_Y + 18, bcZ + 8, m.quoinDark);
  fillRegion(g, bcX - 7, DECK_Y + 17, bcZ - 9, bcX + 7, DECK_Y + 19, bcZ + 9, m.corniceCream);

  // Tall Bronze Navigation Beacon Column (y = DECK_Y+20 .. 148)
  fillRegion(g, bcX - 4, DECK_Y + 20, bcZ - 4, bcX + 4, DECK_Y + 32, bcZ + 4, m.bronze, MAT_METAL);
  fillRegion(g, bcX - 3, DECK_Y + 33, bcZ - 3, bcX + 3, 146, bcZ + 3, m.bronze, MAT_METAL);
  for (let by = DECK_Y + 44; by <= 136; by += 18) {
    fillRegion(g, bcX - 4, by, bcZ - 4, bcX + 4, by + 2, bcZ + 4, m.verdigris);
  }
  // Cantilevered bronze lantern gallery deck & railing
  fillRegion(g, bcX - 7, 146, bcZ - 7, bcX + 7, 149, bcZ + 7, m.bronze, MAT_METAL);
  if (!isFar) {
    for (const [rx, rz] of [[bcX - 6, bcZ - 6], [bcX + 6, bcZ - 6], [bcX - 6, bcZ + 6], [bcX + 6, bcZ + 6]]) {
      fillRegion(g, rx, 150, rz, rx, 155, rz, m.ironDark, MAT_METAL);
    }
    fillRegion(g, bcX - 6, 155, bcZ - 6, bcX + 6, 155, bcZ - 6, m.bronze, MAT_METAL);
    fillRegion(g, bcX - 6, 155, bcZ + 6, bcX + 6, 155, bcZ + 6, m.bronze, MAT_METAL);
    fillRegion(g, bcX - 6, 155, bcZ - 6, bcX - 6, 155, bcZ + 6, m.bronze, MAT_METAL);
    fillRegion(g, bcX + 6, 155, bcZ - 6, bcX + 6, 155, bcZ + 6, m.bronze, MAT_METAL);
  }
  // Glazed Bronze Storm Lantern Chamber (y = 150..168) with warm emissive core & 4 `glassPanes`
  fillRegion(g, bcX - 2, 151, bcZ - 2, bcX + 2, 165, bcZ + 2, m.beaconGlow, MAT_LAMP);
  for (const [cx, cz] of [[bcX - 5, bcZ - 5], [bcX + 5, bcZ - 5], [bcX - 5, bcZ + 5], [bcX + 5, bcZ + 5]]) {
    fillRegion(g, cx, 150, cz, cx, 168, cz, m.bronze, MAT_METAL);
  }
  panes.push(
    { gx: bcX, gy: 159, gz: bcZ + 5.2, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0xffe6a8 },
    { gx: bcX, gy: 159, gz: bcZ - 5.2, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0xffe6a8 },
    { gx: bcX + 5.2, gy: 159, gz: bcZ, rot: [0, Math.PI / 2, 0], size: [+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0xffe6a8 },
    { gx: bcX - 5.2, gy: 159, gz: bcZ, rot: [0, Math.PI / 2, 0], size: [+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0xffe6a8 }
  );
  // Verdigris copper dome cap & weathervane spire on top of navigation beacon
  for (let s = 0; s < 6; s += 1) {
    const r = 6 - s;
    fillRegion(g, bcX - r, 168 + s * 2, bcZ - r, bcX + r, 169 + s * 2, bcZ + r, s % 2 === 0 ? m.verdigris : m.bronze, s % 2 === 0 ? 1 : MAT_METAL);
  }
  fillRegion(g, bcX, 180, bcZ, bcX, 186, bcZ, m.bronze, MAT_METAL);

  // =========================================================================
  // 8. GROUNDING PRUNE, INSPECT HOOK & METADATA PACKAGING
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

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
        tint: p.tint ?? 0xcbe6f2,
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
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? +(idx * 0.85).toFixed(2),
      })
    )
  );

  const deckMeters = +((DECK_Y - GRADE) * VS).toFixed(4);
  const lowerMeters = +((LOWER_DECK_Y - GRADE) * VS).toFixed(4);
  const pavF2Meters = +((PAV_F2_Y - GRADE) * VS).toFixed(4);
  const f1Clear = +((PAV_F2_Y - DECK_Y) * VS).toFixed(4);
  const f2Clear = +((PLATE_Y - PAV_F2_Y) * VS).toFixed(4);

  const pavStairRect = Object.freeze({
    x: lx((stX0 + stX1) * 0.5),
    z: lz(stZStart + stTreads),
    hx: +(((stX1 - stX0) * 0.5) * VS).toFixed(4),
    hz: +(stTreads * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'freeport_breakwater_promenade_deck',
        kind: 'breakwater_promenade',
        floorId: 0,
        floorY: deckMeters,
        ceiling: 2.6,
        x: lx((a + PAV_X0) * 0.5),
        z: lz((c + d - 20) * 0.5),
        hx: +(((PAV_X0 - a) * 0.5) * VS).toFixed(4),
        hz: +(((d - 20 - c) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'freeport_sunken_angling_terraces',
        kind: 'coastal_angling_terrace',
        floorId: 0,
        floorY: lowerMeters,
        ceiling: 3.0,
        x: lx((a + PAV_X0 - 4) * 0.5),
        z: lz(d - 10),
        hx: +(((PAV_X0 - 4 - a) * 0.5) * VS).toFixed(4),
        hz: +(10 * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'freeport_tide_pavilion_ground_1f',
        kind: 'tide_watching_pavilion_1f',
        floorId: 1,
        floorY: deckMeters,
        ceiling: f1Clear,
        x: lx((pX0 + pX1) * 0.5),
        z: lz(midZ),
        hx: +(((pX1 - pX0 - 8) * 0.5) * VS).toFixed(4),
        hz: +(((pZ1 - pZ0 - 8) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: lx(pX0), z: lz(midZ), hx: +(3 * VS).toFixed(4), hz: +(21 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([pavStairRect]),
      }),
      Object.freeze({
        id: 'freeport_tide_pavilion_gallery_2f',
        kind: 'tide_watching_gallery_2f',
        floorId: 2,
        floorY: pavF2Meters,
        ceiling: f2Clear,
        x: lx((pX0 + pX1) * 0.5),
        z: lz(midZ),
        hx: +(((pX1 - pX0 - 8) * 0.5) * VS).toFixed(4),
        hz: +(((pZ1 - pZ0 - 8) * 0.5) * VS).toFixed(4),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([pavStairRect]),
      }),
    ]),
  });

  const fullInteriorMeta = {
    ...interiorMeta,
    shellSpec,
    stairwell: { x0: stX0, x1: stX1, zStart: stZStart, treads: stTreads },
    furnitureZones: [
      { floor: 0, x: 78, z: d - 8, tag: 'angler_rod_rack_and_creel_bench', reservedOnly: true },
      { floor: 0, x: 112, z: c + 24, tag: 'harbor_tackle_vendor_crate', reservedOnly: true },
      { floor: 1, x: pMidX + 8, z: midZ, tag: 'sea_captain_rumor_table', reservedOnly: true },
      { floor: 2, x: pMidX + 6, z: midZ, tag: 'brass_spyglass_observation_stand', reservedOnly: true },
    ],
  };

  const h = finish(id, g, ctx, {
    interiorMeta: fullInteriorMeta,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1812,"y":0.9,"z":0.1712},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1812,"y":0.9,"z":-0.5288},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1812,"y":0.9,"z":0.1712},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3781,"y":0,"z":-0.0931},"yaw":3.1416},"contactLocal":{"position":{"x":1.3781,"y":0,"z":-0.7931},"yaw":3.1416},"exitLocal":{"position":{"x":1.3781,"y":0,"z":-0.0931},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2563]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1812,0.9,-0.5288]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3781,0,-0.7931],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.925,12.4875,9.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.793,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.394,"z":0,"hx":2.5935,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.6335,"z":0,"hx":2.354,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0972,0,0],[1.4565,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.394,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.6335,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.793,"z":0,"hx":2.1945,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.2345,"z":0,"hx":2.753,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.6957,0,0],[0.858,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.793,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.2345,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
