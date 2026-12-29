/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/la33_gh_bld_maritime_prize_auction_rotunda.js
 * LA33 Seat 9 Dedicated Mastercraft Architecture Module:
 * `c4_gh_bld_maritime_prize_auction_rotunda` (Maritime Prize Auction Rotunda / 海事战利品拍卖穹顶圆厅)
 *
 * Signature Greyharbor Shipyard Admiralty Octagonal Coral-Stone, Sea-Blue Glazed Dome & Gilded Brass Architecture:
 *  1. Grounded Octagonal Seawall Caisson & Dry Forecourt Maritime Fountain Basin (STRICTLY ZERO
 *     BAKED WATER VOXELS): 20-cell (-1.25m) deep harbor-reef seawall foundation skirt with direct
 *     vertex Y-buffer shifting on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.25m`,
 *     `groundOffsetY = 0`), South ceremonial marble stair apron, and a West-forecourt dry-carved
 *     coral-stone maritime fountain / ship-model mirror basin (exact `floorY`, `rimY`, `waterLevelY`,
 *     `bounds`, `inlet`, and `outlet` registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Octagonal Coral-Stone Colonnade Rotunda & Sea-Blue Copper-Ribbed Glazed Grand Dome: two-story
 *     chamfered octagonal coral-ashlar hall with stepped piers (`steppedPier`), South pedimented
 *     portico bearing a gilded brass Anchor-and-Scales Admiralty Emblem (2.25m clear entry), West
 *     and East arched loggias, crowned by a sweeping sea-blue copper-ribbed skylight dome, octagonal
 *     amber lantern cupola, and gilded compass-rose weathervane spire (+11.375m).
 *  3. Amphitheater Bidder Seating, Central Prize Rostrum & True Vertical VIP Lounge Flue: walkable
 *     1F marble rotunda with elevated mahogany-and-brass central auction podium encircled by 3-tier
 *     stepped semicircular mahogany bidder galleries, solid 6-connected staircase to 2F VIP gallery,
 *     and a North rear Admiralty VIP Lounge fireplace with a continuous 4x4 unobstructed vertical
 *     hollow chimney flue straight to the coral-and-brass chimney crown (+8.50m), registered in
 *     `interiorMeta.facilities.hearths`.
 *  4. Channels & Structural Hygiene: 24 arched window and dome skylight panes (`glassPanes`), 8
 *     admiralty-navy and crimson auction banners (`clothParts`, strictly `pin: 'top'`), strictly 5
 *     named exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`, `build`), zero Unicode emoji,
 *     zero spaced middle-dot, zero baked water voxels, empty `kineticParts` (weathervane, auction
 *     bell & chandelier metadata in `handle.kineticMetadata`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, glaze, timber, forged_metal (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_gh_bld_maritime_prize_auction_rotunda';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 20; // 20 * 0.0625m = 1.25m harbor seawall octagonal caisson -> minY = -1.25m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 208;
const DIM_Z = 208;

// Main octagonal coral-stone rotunda envelope
const A = 36;
const B = 180;
const C = 32;
const D = 152;
const MID_X = 108;
const MID_Z = 92;
const CHAMFER = 30;

const FLOOR1_Y = 24; // +0.25m marble auction floor
const FLOOR2_Y = 74; // +3.375m 2F VIP bidder gallery
const PLATE_Y = 120; // +6.25m octagonal cornice & dome springline
const DOME_TOP_Y = 166; // +9.125m sea-blue grand dome crown
const CUPOLA_TOP_Y = 188; // +10.50m skylight lantern cupola top

// North rear VIP auctioneer lounge hearth & continuous vertical chimney flue (4x4 clear shaft)
const HEARTH_CX = MID_X;
const HEARTH_CZ = 22;
const FLUE_TOP_Y = 156; // +8.50m coral-stone & brass chimney crown

// West forecourt dry-carved maritime fountain / ship-model mirror basin (STRICTLY ZERO BAKED WATER VOXELS)
const FOUNTAIN_BASIN = Object.freeze({
  x0: 46,
  x1: 72,
  z0: 158,
  z1: 180,
  floorY: 20, // 0.00m dry carved stone bottom
  rimY: 29, // +0.5625m coral-ashlar basin curb
});

// Greyharbor Shipyard Admiralty palette: coral ashlar, harbor seawall, sea-blue glazed dome, mahogany, gilded brass
const PAL = Object.freeze({
  seawallDeep: 0x3b4447,
  seawallMid: 0x566266,
  coralBright: 0xeae3d4,
  coralMid: 0xdad1be,
  coralPilaster: 0xbab09d,
  marbleLight: 0xd8cfc0,
  marbleDark: 0xb5ab9a,
  seaBlueDome: 0x1b5c73,
  verdigrisTile: 0x247870,
  copperRib: 0xb86d2e,
  mahoganyDark: 0x452016,
  mahoganyWarm: 0x693424,
  brassAged: 0xc99c3e,
  brassBright: 0xebbd4e,
  navyBanner: 0x1a3359,
  crimsonBanner: 0x8f2824,
  skyGlass: 0x46b8e0,
  amberGlow: 0xffcd66,
  hearthEmber: 0xff7524,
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

const waterBasinDescriptor = Object.freeze({
  id: 'admiralty_forecourt_maritime_fountain_basin',
  bakedWaterVoxels: false,
  bounds: Object.freeze({
    minX: toLocalX(FOUNTAIN_BASIN.x0 + 2),
    maxX: toLocalX(FOUNTAIN_BASIN.x1 - 2),
    minZ: toLocalZ(FOUNTAIN_BASIN.z0 + 2),
    maxZ: toLocalZ(FOUNTAIN_BASIN.z1 - 2),
  }),
  minX: toLocalX(FOUNTAIN_BASIN.x0 + 2),
  maxX: toLocalX(FOUNTAIN_BASIN.x1 - 2),
  minZ: toLocalZ(FOUNTAIN_BASIN.z0 + 2),
  maxZ: toLocalZ(FOUNTAIN_BASIN.z1 - 2),
  floorY: toLocalY(FOUNTAIN_BASIN.floorY),
  rimY: toLocalY(FOUNTAIN_BASIN.rimY),
  waterLevelY: toLocalY(FOUNTAIN_BASIN.rimY - 2),
  suggestedWaterSurfaceY: toLocalY(FOUNTAIN_BASIN.rimY - 2),
  inlet: Object.freeze({
    x: toLocalX(Math.floor((FOUNTAIN_BASIN.x0 + FOUNTAIN_BASIN.x1) / 2)),
    y: toLocalY(FOUNTAIN_BASIN.rimY + 4),
    z: toLocalZ(Math.floor((FOUNTAIN_BASIN.z0 + FOUNTAIN_BASIN.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(FOUNTAIN_BASIN.x1 - 3),
    y: toLocalY(FOUNTAIN_BASIN.floorY + 1),
    z: toLocalZ(Math.floor((FOUNTAIN_BASIN.z0 + FOUNTAIN_BASIN.z1) / 2)),
  }),
});

const hearthFlueDescriptor = Object.freeze({
  id: 'admiralty_vip_lounge_hearth',
  room: 'north_vip_treasury_lounge_1f',
  hearthPos: Object.freeze([toLocalX(HEARTH_CX), toLocalY(FLOOR1_Y + 4), toLocalZ(HEARTH_CZ)]),
  flueAxis: 'vertical',
  flueClearWidthM: +(4 * VS).toFixed(4),
  flueStartY: toLocalY(FLOOR1_Y + 10),
  flueExitY: toLocalY(FLUE_TOP_Y),
  unobstructed: true,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
  style: 'greyharbor_admiralty_octagonal_auction_rotunda',
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 4042,
  name: '海事战利品拍卖穹顶圆厅',
  nameEn: 'Coral-Ashlar Stepped-Octagonal Maritime Prize Auction Rotunda',
  culture: 'greyharbor_shipyard_admiralty',
  category: 'building',
  archetype: 'maritime_prize_auction_hall',
  massingTopology: 'octagonal_rotunda',
  stories: 2,
  doorClearWidthM: +(36 * VS).toFixed(4),
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: CUPOLA_TOP_Y + 14,
  groundOffsetY: 0,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  hearthFlue: hearthFlueDescriptor,
  palette: PAL,
});

export const interiorMeta = Object.freeze({
  mode: 'procedural',
  stories: 2,
  entry: Object.freeze({
    side: 'front',
    centerX: toLocalX(MID_X),
    thresholdZ: toLocalZ(D),
    clearWidthM: +(36 * VS).toFixed(4),
    clearHeightM: +(44 * VS).toFixed(4),
  }),
  floors: Object.freeze([
    Object.freeze({
      level: 1,
      name: 'Grand Maritime Prize Auction Floor & Stepped Bidder Tiers',
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
    }),
    Object.freeze({
      level: 2,
      name: 'Upper Octagonal Admiralty VIP Bidder Gallery',
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      fromLevel: 1,
      toLevel: 2,
      connected6: true,
      minX: toLocalX(56),
      maxX: toLocalX(104),
      minZ: toLocalZ(40),
      maxZ: toLocalZ(54),
    }),
  ]),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: Object.freeze([hearthFlueDescriptor]),
    auctionStations: Object.freeze([
      Object.freeze({
        id: 'central_mahogany_prize_rostrum',
        level: 1,
        position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1_Y + 4), toLocalZ(MID_Z + 8)]),
      }),
      Object.freeze({
        id: 'stepped_semicircular_bidder_tiers',
        level: 1,
        position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1_Y + 6), toLocalZ(MID_Z - 24)]),
      }),
    ]),
  }),
});

/* ============================================================================
 * Clean Course-Banded Material Painters & Octagon Geometry Helpers
 * ========================================================================== */

const PAINT_SEAWALL = paint('ashlar', PAL.seawallMid);
const PAINT_CORAL = paint('ashlar', PAL.coralMid);
const PAINT_DOME = paint('glaze', PAL.seaBlueDome);

function seawallCourse(x, y, z = 0) {
  return PAINT_SEAWALL(x, y, z);
}

function coralCourse(x, y, z = 0) {
  return PAINT_CORAL(x, y, z);
}

function domeCourse(x, y, z = 0) {
  return PAINT_DOME(x, y, z);
}

function inOctagon(x, z, x0, x1, z0, z1, cham) {
  if (x < x0 || x > x1 || z < z0 || z > z1) return false;
  const cs = Math.min(x - x0, x1 - x) + Math.min(z - z0, z1 - z);
  return cs >= cham;
}

/* ============================================================================
 * Stage 1: Octagonal Seawall Plinth, Forecourt Stairs & Dry Fountain Basin
 * ========================================================================== */

function buildPlinthForecourtAndFountain(g) {
  // 1. Submerged octagonal harbor seawall caisson (y = 0..23)
  for (let z = C - 4; z <= D + 4; z += 1) {
    for (let x = A - 4; x <= B + 4; x += 1) {
      if (!inOctagon(x, z, A - 4, B + 4, C - 4, D + 4, CHAMFER)) continue;
      for (let y = 0; y <= FLOOR1_Y - 1; y += 1) {
        g.set(x, y, z, y >= GRADE - 1 ? PAL.coralPilaster : seawallCourse(x, y));
      }
      g.set(x, FLOOR1_Y, z, PAL.marbleLight);
    }
  }

  // South ceremonial portico forecourt & grand entry steps (z = D+1..194)
  g.box(A + 6, 0, D + 1, B - 6, FLOOR1_Y - 1, 184, seawallCourse);
  g.box(A + 6, FLOOR1_Y - 1, D + 1, B - 6, FLOOR1_Y, 184, PAL.marbleLight);
  g.box(MID_X - 28, 0, 185, MID_X + 28, FLOOR1_Y - 3, 196, seawallCourse);
  for (let s = 0; s < 4; s += 1) {
    g.box(MID_X - 26, FLOOR1_Y - 1 - s, 185 + s * 3, MID_X + 26, FLOOR1_Y - 1 - s, 187 + s * 3, PAL.marbleLight);
  }
  // North treasury lounge plinth & West/East loggia foundations
  g.box(MID_X - 26, 0, 12, MID_X + 26, FLOOR1_Y - 1, C - 1, seawallCourse);
  g.box(MID_X - 24, FLOOR1_Y, 14, MID_X + 24, FLOOR1_Y, C + 2, PAL.marbleLight);
  g.box(16, 0, 66, A - 1, FLOOR1_Y - 1, 118, seawallCourse);
  g.box(18, FLOOR1_Y, 68, A + 2, FLOOR1_Y, 116, PAL.marbleLight);
  g.box(B + 1, 0, 66, 200, FLOOR1_Y - 1, 118, seawallCourse);
  g.box(B - 2, FLOOR1_Y, 68, 198, FLOOR1_Y, 116, PAL.marbleLight);

  // Flush inlaid compass-rose floor medallion beneath central auction rostrum (y = FLOOR1_Y)
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const dist = Math.round(Math.hypot(dx, dz));
      if (dist === 21 || dist === 14) {
        g.set(MID_X + dx, FLOOR1_Y, MID_Z + 8 + dz, PAL.brassAged, MAT_METAL);
      } else if (dist < 21 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
        g.set(MID_X + dx, FLOOR1_Y, MID_Z + 8 + dz, PAL.marbleDark);
      }
    }
  }

  // 2. West Forecourt Dry-Carved Maritime Fountain / Ship-Model Mirror Basin (STRICTLY ZERO BAKED WATER VOXELS)
  g.box(FOUNTAIN_BASIN.x0, FOUNTAIN_BASIN.floorY - 2, FOUNTAIN_BASIN.z0, FOUNTAIN_BASIN.x1, FOUNTAIN_BASIN.rimY, FOUNTAIN_BASIN.z1, PAL.coralMid);
  g.clearBox(FOUNTAIN_BASIN.x0 + 2, FOUNTAIN_BASIN.floorY + 1, FOUNTAIN_BASIN.z0 + 2, FOUNTAIN_BASIN.x1 - 2, FOUNTAIN_BASIN.rimY + 4, FOUNTAIN_BASIN.z1 - 2);
  g.box(FOUNTAIN_BASIN.x0 + 2, FOUNTAIN_BASIN.floorY, FOUNTAIN_BASIN.z0 + 2, FOUNTAIN_BASIN.x1 - 2, FOUNTAIN_BASIN.floorY, FOUNTAIN_BASIN.z1 - 2, PAL.seawallDeep);
  // Central dry bronze trident/anchor fountain pedestal (inlet) & corner floor drain grate (outlet)
  const fCx = Math.floor((FOUNTAIN_BASIN.x0 + FOUNTAIN_BASIN.x1) / 2);
  const fCz = Math.floor((FOUNTAIN_BASIN.z0 + FOUNTAIN_BASIN.z1) / 2);
  g.box(fCx - 2, FOUNTAIN_BASIN.floorY + 1, fCz - 2, fCx + 2, FOUNTAIN_BASIN.rimY + 5, fCz + 2, PAL.brassAged, MAT_METAL);
  g.box(FOUNTAIN_BASIN.x1 - 4, FOUNTAIN_BASIN.floorY, fCz - 1, FOUNTAIN_BASIN.x1 - 3, FOUNTAIN_BASIN.floorY, fCz + 1, PAL.seawallMid);
}

/* ============================================================================
 * Stage 2: Octagonal Rotunda Walls, Portico, Loggias, Treasury Hearth & Windows
 * ========================================================================== */

function carveRotundaArchWindowZ(g, cx, y0, y1, zWall, zOutSign, glassRaw, tintHex) {
  const hw = 4;
  g.clearBox(cx - hw, y0, zWall - 4, cx + hw, y1 - 2, zWall + 4);
  for (let dy = 0; dy <= 4; dy += 1) {
    const span = Math.max(1, hw - dy);
    g.clearBox(cx - span, y1 - 2 + dy, zWall - 4, cx + span, y1 - 2 + dy, zWall + 4);
  }
  const zOut = zWall + zOutSign * 2;
  g.box(cx - hw - 2, y0 - 2, Math.min(zWall, zOut), cx + hw + 2, y0 - 1, Math.max(zWall, zOut), PAL.coralPilaster);
  g.box(cx - hw - 2, y1 + 3, Math.min(zWall, zOut), cx + hw + 2, y1 + 4, Math.max(zWall, zOut), PAL.brassAged, MAT_METAL);
  g.box(cx, y0, zWall, cx, y1 + 1, zWall, PAL.brassAged, MAT_METAL);
  glassRaw.push({
    gx: cx + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: zWall + 0.5,
    rot: [0, 0, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 2) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function carveRotundaArchWindowX(g, cz, y0, y1, xWall, xOutSign, glassRaw, tintHex) {
  const hw = 4;
  g.clearBox(xWall - 4, y0, cz - hw, xWall + 4, y1 - 2, cz + hw);
  for (let dy = 0; dy <= 4; dy += 1) {
    const span = Math.max(1, hw - dy);
    g.clearBox(xWall - 4, y1 - 2 + dy, cz - span, xWall + 4, y1 - 2 + dy, cz + span);
  }
  const xOut = xWall + xOutSign * 2;
  g.box(Math.min(xWall, xOut), y0 - 2, cz - hw - 2, Math.max(xWall, xOut), y0 - 1, cz + hw + 2, PAL.coralPilaster);
  g.box(Math.min(xWall, xOut), y1 + 3, cz - hw - 2, Math.max(xWall, xOut), y1 + 4, cz + hw + 2, PAL.brassAged, MAT_METAL);
  g.box(xWall, y0, cz, xWall, y1 + 1, cz, PAL.brassAged, MAT_METAL);
  glassRaw.push({
    gx: xWall + 0.5,
    gy: (y0 + y1) * 0.5,
    gz: cz + 0.5,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(hw * 2 * VS).toFixed(4), +((y1 - y0 + 2) * VS).toFixed(4)],
    tint: tintHex,
  });
}

function buildOctagonalRotundaAndWings(g, glassRaw, clothRaw) {
  // 1. Hollow Two-Story Octagonal Coral-Stone Rotunda Shell (5 voxels thick)
  for (let y = FLOOR1_Y + 1; y <= PLATE_Y; y += 1) {
    for (let z = C; z <= D; z += 1) {
      for (let x = A; x <= B; x += 1) {
        if (!inOctagon(x, z, A, B, C, D, CHAMFER)) continue;
        const inner = inOctagon(x, z, A + 5, B - 5, C + 5, D - 5, CHAMFER - 2);
        if (!inner) {
          g.set(x, y, z, coralCourse(x, y));
        }
      }
    }
  }
  // Projecting horizontal story belt course & grand cornice ring around octagon
  for (const bandY of [FLOOR2_Y - 2, PLATE_Y - 3]) {
    for (let z = C - 2; z <= D + 2; z += 1) {
      for (let x = A - 2; x <= B + 2; x += 1) {
        if (!inOctagon(x, z, A - 2, B + 2, C - 2, D + 2, CHAMFER)) continue;
        if (!inOctagon(x, z, A + 3, B - 3, C + 3, D - 3, CHAMFER - 2)) {
          g.box(x, bandY, z, x, bandY + 2, z, bandY === PLATE_Y - 3 ? PAL.coralPilaster : PAL.brassAged, bandY === PLATE_Y - 3 ? undefined : MAT_METAL);
        }
      }
    }
  }

  // Stepped classical piers along the cardinal flat faces via wallFrame + steppedPier
  const frontW = wallFrame(g, 'front', D);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);
  for (const px of [A + CHAMFER + 4, B - CHAMFER - 4]) {
    steppedPier(frontW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.coralPilaster, trim: PAL.seawallMid });
    steppedPier(rearW, { center: px, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.coralPilaster, trim: PAL.seawallMid });
  }
  for (const pz of [C + CHAMFER + 2, D - CHAMFER - 2]) {
    steppedPier(leftW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.coralPilaster, trim: PAL.seawallMid });
    steppedPier(rightW, { center: pz, base: FLOOR1_Y + 1, spring: PLATE_Y - 3, half: 2, stone: PAL.coralPilaster, trim: PAL.seawallMid });
  }

  // 2. SOUTH CEREMONIAL PORTICO & GILDED ANCHOR-AND-SCALES ADMIRALTY EMBLEM (z = D..180)
  // Clear 36-cell (2.25m) wide x 44-cell tall arched main entrance
  g.clearBox(MID_X - 18, FLOOR1_Y + 1, D - 6, MID_X + 18, FLOOR1_Y + 38, D + 6);
  for (let dy = 0; dy <= 7; dy += 1) {
    const span = Math.max(4, 18 - dy * 2);
    g.clearBox(MID_X - span, FLOOR1_Y + 38 + dy, D - 6, MID_X + span, FLOOR1_Y + 38 + dy, D + 6);
  }
  // Four monumental classical coral-stone portico columns with brass capitals
  for (const cx of [MID_X - 24, MID_X - 10, MID_X + 10, MID_X + 24]) {
    g.box(cx - 2, FLOOR1_Y + 1, 174, cx + 2, FLOOR2_Y + 8, 178, PAL.coralBright);
    g.box(cx - 3, FLOOR1_Y + 1, 173, cx + 3, FLOOR1_Y + 4, 179, PAL.coralPilaster);
    g.box(cx - 3, FLOOR2_Y + 6, 173, cx + 3, FLOOR2_Y + 9, 179, PAL.brassAged, MAT_METAL);
  }
  // Portico entablature & triangular pediment roof
  g.box(MID_X - 28, FLOOR2_Y + 10, D, MID_X + 28, FLOOR2_Y + 14, 180, PAL.coralPilaster);
  for (let step = 0; step <= 14; step += 1) {
    const py = FLOOR2_Y + 14 + step;
    const hw = 28 - step * 2;
    if (hw >= 0) {
      g.box(MID_X - hw - 1, py, D, MID_X + hw + 1, py + 1, 181, step === 14 ? PAL.brassBright : domeCourse);
      if (hw > 3 && step < 12) {
        g.box(MID_X - hw + 2, py, 177, MID_X + hw - 2, py, 179, PAL.coralMid);
      }
    }
  }
  // Gilded Brass Anchor-and-Scales Admiralty Emblem centered on pediment tympanum
  g.box(MID_X - 1, FLOOR2_Y + 16, 180, MID_X + 1, FLOOR2_Y + 25, 181, PAL.brassBright, MAT_METAL);
  g.box(MID_X - 7, FLOOR2_Y + 22, 180, MID_X + 7, FLOOR2_Y + 23, 181, PAL.brassBright, MAT_METAL);
  g.box(MID_X - 8, FLOOR2_Y + 17, 180, MID_X - 5, FLOOR2_Y + 19, 181, PAL.brassAged, MAT_METAL);
  g.box(MID_X + 5, FLOOR2_Y + 17, 180, MID_X + 8, FLOOR2_Y + 19, 181, PAL.brassAged, MAT_METAL);
  // Twin glowing Admiralty portico lanterns
  for (const lx of [MID_X - 24, MID_X + 24]) {
    g.box(lx - 1, FLOOR1_Y + 34, 179, lx + 1, FLOOR1_Y + 40, 181, PAL.amberGlow, MAT_LAMP);
  }

  // 3. NORTH REAR ADMIRALTY TREASURY & VIP LOUNGE WING + TRUE VERTICAL FLUE (z = 14..C)
  g.box(MID_X - 24, FLOOR1_Y + 1, 14, MID_X + 24, FLOOR2_Y + 12, C + 2, coralCourse);
  g.clearBox(MID_X - 19, FLOOR1_Y + 1, 19, MID_X + 19, FLOOR2_Y + 8, C + 8);
  for (let z = 12; z <= C; z += 1) {
    const ry = FLOOR2_Y + 12 + Math.round(((z - 12) / Math.max(1, C - 12)) * 12);
    g.box(MID_X - 26, ry, z, MID_X + 26, ry + 2, z, domeCourse);
  }
  // VIP Lounge Fireplace & TRUE Unobstructed 4x4 Vertical Chimney Flue (y = FLOOR1_Y+1..FLUE_TOP_Y)
  g.box(HEARTH_CX - 6, FLOOR1_Y + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y, HEARTH_CZ + 6, coralCourse);
  g.clearBox(HEARTH_CX - 3, FLOOR1_Y + 2, HEARTH_CZ - 2, HEARTH_CX + 3, FLOOR1_Y + 14, HEARTH_CZ + 7);
  g.box(HEARTH_CX - 2, FLOOR1_Y + 2, HEARTH_CZ - 1, HEARTH_CX + 2, FLOOR1_Y + 4, HEARTH_CZ + 1, PAL.hearthEmber, MAT_LAMP);
  g.box(HEARTH_CX - 7, FLUE_TOP_Y - 2, HEARTH_CZ - 7, HEARTH_CX + 7, FLUE_TOP_Y, HEARTH_CZ + 7, PAL.coralPilaster);
  g.box(HEARTH_CX - 6, FLUE_TOP_Y + 1, HEARTH_CZ - 6, HEARTH_CX + 6, FLUE_TOP_Y + 2, HEARTH_CZ + 6, PAL.brassAged, MAT_METAL);
  g.clearBox(HEARTH_CX - 2, FLOOR1_Y + 10, HEARTH_CZ - 2, HEARTH_CX + 1, FLUE_TOP_Y + 4, HEARTH_CZ + 1);

  // 4. WEST (-X) & EAST (+X) ARCHED SIDE LOGGIA PORTICOS (z = 68..116)
  for (const [x0, x1, colX, sign] of [[18, A, 20, -1], [B, 198, 196, 1]]) {
    for (const pz of [70, 85, 99, 114]) {
      g.box(colX - 2, FLOOR1_Y + 1, pz - 2, colX + 2, FLOOR2_Y + 4, pz + 2, PAL.coralBright);
      g.box(colX - 2, FLOOR2_Y + 2, pz - 2, colX + 2, FLOOR2_Y + 5, pz + 2, PAL.brassAged, MAT_METAL);
    }
    g.box(colX - 2, FLOOR2_Y + 5, 68, colX + 2, FLOOR2_Y + 9, 116, PAL.coralPilaster);
    for (let dx = 0; dx <= 18; dx += 1) {
      const rx = sign < 0 ? 16 + dx : 200 - dx;
      const ry = FLOOR2_Y + 9 + Math.round((dx / 18) * 12);
      g.box(rx, ry, 66, rx, ry + 2, 118, domeCourse);
    }
  }

  // 5. Recessed Arched Rotunda Windows across all 4 cardinal faces (1F & 2F)
  for (const wx of [MID_X - 24, MID_X + 24]) {
    carveRotundaArchWindowZ(g, wx, FLOOR2_Y + 12, PLATE_Y - 10, D - 1, 1, glassRaw, PAL.amberGlow);
    carveRotundaArchWindowZ(g, wx, FLOOR2_Y + 12, PLATE_Y - 10, C + 1, -1, glassRaw, PAL.skyGlass);
  }
  carveRotundaArchWindowZ(g, MID_X, FLOOR2_Y + 12, PLATE_Y - 10, D - 1, 1, glassRaw, PAL.amberGlow);
  carveRotundaArchWindowZ(g, MID_X - 14, FLOOR1_Y + 14, FLOOR1_Y + 34, 15, -1, glassRaw, PAL.amberGlow);
  carveRotundaArchWindowZ(g, MID_X + 14, FLOOR1_Y + 14, FLOOR1_Y + 34, 15, -1, glassRaw, PAL.amberGlow);
  for (const wz of [MID_Z - 14, MID_Z + 14]) {
    carveRotundaArchWindowX(g, wz, FLOOR1_Y + 14, FLOOR1_Y + 36, A + 1, -1, glassRaw, PAL.amberGlow);
    carveRotundaArchWindowX(g, wz, FLOOR2_Y + 12, PLATE_Y - 10, A + 1, -1, glassRaw, PAL.skyGlass);
    carveRotundaArchWindowX(g, wz, FLOOR1_Y + 14, FLOOR1_Y + 36, B - 1, 1, glassRaw, PAL.amberGlow);
    carveRotundaArchWindowX(g, wz, FLOOR2_Y + 12, PLATE_Y - 10, B - 1, 1, glassRaw, PAL.skyGlass);
  }

  // 6. 8 Admiralty-Navy & Crimson Maritime Auction Banners (STRICTLY `pin: 'top'`)
  const bannerSpecs = [
    { gx: MID_X - 28, gy: FLOOR2_Y + 10, gz: 182, rot: [0, 0, 0], tint: PAL.navyBanner },
    { gx: MID_X + 28, gy: FLOOR2_Y + 10, gz: 182, rot: [0, 0, 0], tint: PAL.navyBanner },
    { gx: MID_X - 30, gy: PLATE_Y - 6, gz: D + 3, rot: [0, 0, 0], tint: PAL.crimsonBanner },
    { gx: MID_X + 30, gy: PLATE_Y - 6, gz: D + 3, rot: [0, 0, 0], tint: PAL.crimsonBanner },
    { gx: MID_X - 28, gy: PLATE_Y - 6, gz: C - 3, rot: [0, Math.PI, 0], tint: PAL.navyBanner },
    { gx: MID_X + 28, gy: PLATE_Y - 6, gz: C - 3, rot: [0, Math.PI, 0], tint: PAL.navyBanner },
    { gx: 16, gy: FLOOR2_Y + 6, gz: MID_Z, rot: [0, -Math.PI * 0.5, 0], tint: PAL.crimsonBanner },
    { gx: 200, gy: FLOOR2_Y + 6, gz: MID_Z, rot: [0, Math.PI * 0.5, 0], tint: PAL.crimsonBanner },
  ];
  for (const bs of bannerSpecs) {
    clothRaw.push({
      gx: bs.gx,
      gy: bs.gy,
      gz: bs.gz,
      rot: bs.rot,
      size: [0.68, 1.8],
      tint: bs.tint,
      pin: 'top',
      amplitude: 0.045,
    });
  }
}

/* ============================================================================
 * Stage 3: Sea-Blue Copper-Ribbed Glazed Dome, Cupola & Amphitheater Interior
 * ========================================================================== */

function buildGrandDomeCupolaAndAuctionHall(g, glassRaw) {
  // 1. Sea-Blue Copper-Ribbed Glazed Grand Dome (y = PLATE_Y..DOME_TOP_Y)
  const domeH = DOME_TOP_Y - PLATE_Y;
  const rxMax = Math.floor((B - A) * 0.5) + 1;
  const rzMax = Math.floor((D - C) * 0.5) + 1;

  for (let dy = 0; dy <= domeH; dy += 1) {
    const y = PLATE_Y + dy;
    const t = (Math.floor(dy / 2) * 2) / domeH;
    const scale = Math.max(0.18, Math.cos(t * Math.PI * 0.46));
    const curRx = Math.round(rxMax * scale);
    const curRz = Math.round(rzMax * scale);
    const curCham = Math.round(CHAMFER * scale);
    const x0 = MID_X - curRx;
    const x1 = MID_X + curRx;
    const z0 = MID_Z - curRz;
    const z1 = MID_Z + curRz;

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (!inOctagon(x, z, x0, x1, z0, z1, curCham)) continue;
        if (inOctagon(x, z, x0 + 3, x1 - 3, z0 + 3, z1 - 3, Math.max(0, curCham - 2))) continue;
        const dx = x - MID_X;
        const dz = z - MID_Z;
        // Raised gilded-brass / copper ribs along cardinal & diagonal dome meridians
        const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        // Inset skylight clerestory apertures near mid-dome
        const isSkylight = dy >= 12 && dy <= 28 && !isRib && (Math.abs(dx) <= 5 || Math.abs(dz) <= 5);
        if (isSkylight) continue;
        if (isRib || dy === 0 || dy === Math.floor(domeH * 0.5)) {
          g.set(x, y, z, dy === 0 ? PAL.brassAged : PAL.copperRib, MAT_METAL);
        } else {
          g.set(x, y, z, domeCourse(x, y));
        }
      }
    }
  }
  // 8 Curved Sea-Blue Skylight Glass Panes inset into the grand dome
  const skyY = PLATE_Y + 20;
  glassRaw.push({ gx: MID_X, gy: skyY, gz: MID_Z + 44, rot: [-0.45, 0, 0], size: [1.1, 1.2], tint: PAL.skyGlass });
  glassRaw.push({ gx: MID_X, gy: skyY, gz: MID_Z - 44, rot: [0.45, 0, 0], size: [1.1, 1.2], tint: PAL.skyGlass });
  glassRaw.push({ gx: MID_X + 54, gy: skyY, gz: MID_Z, rot: [0, Math.PI * 0.5, 0.45], size: [1.1, 1.2], tint: PAL.skyGlass });
  glassRaw.push({ gx: MID_X - 54, gy: skyY, gz: MID_Z, rot: [0, Math.PI * 0.5, -0.45], size: [1.1, 1.2], tint: PAL.skyGlass });

  // 2. Octagonal Brass-Framed Skylight Lantern Cupola & Gilded Compass Weathervane (y = DOME_TOP_Y..202)
  const cupR = 13;
  for (let y = DOME_TOP_Y; y <= CUPOLA_TOP_Y; y += 1) {
    for (let dz = -cupR; dz <= cupR; dz += 1) {
      for (let dx = -cupR; dx <= cupR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.floor(cupR * 1.42)) continue;
        const inner = Math.abs(dx) <= cupR - 3 && Math.abs(dz) <= cupR - 3 && Math.abs(dx) + Math.abs(dz) <= Math.floor((cupR - 3) * 1.42);
        if (inner) continue;
        // Open lantern windows between cupola piers
        if (y >= DOME_TOP_Y + 4 && y <= CUPOLA_TOP_Y - 4 && (Math.abs(dx) <= 4 || Math.abs(dz) <= 4)) continue;
        g.set(MID_X + dx, y, MID_Z + dz, y <= DOME_TOP_Y + 3 || y >= CUPOLA_TOP_Y - 3 ? PAL.brassAged : PAL.coralBright, y <= DOME_TOP_Y + 3 ? MAT_METAL : undefined);
      }
    }
  }
  // Glowing amber cupola lantern core
  g.box(MID_X - 4, DOME_TOP_Y + 5, MID_Z - 4, MID_X + 4, CUPOLA_TOP_Y - 5, MID_Z + 4, PAL.amberGlow, MAT_LAMP);
  // Stepped sea-blue cupola cap & gilded compass-rose weathervane spire
  for (let s = 0; s <= 10; s += 1) {
    const r = Math.max(1, 12 - s);
    g.box(MID_X - r, CUPOLA_TOP_Y + s, MID_Z - r, MID_X + r, CUPOLA_TOP_Y + s, MID_Z + r, s > 7 ? PAL.brassBright : PAL.seaBlueDome);
  }
  g.box(MID_X, CUPOLA_TOP_Y + 10, MID_Z, MID_X, CUPOLA_TOP_Y + 14, MID_Z, PAL.brassBright, MAT_METAL);
  g.box(MID_X - 6, CUPOLA_TOP_Y + 12, MID_Z, MID_X + 6, CUPOLA_TOP_Y + 12, MID_Z, PAL.brassBright, MAT_METAL);
  g.box(MID_X, CUPOLA_TOP_Y + 12, MID_Z - 6, MID_X, CUPOLA_TOP_Y + 12, MID_Z + 6, PAL.brassBright, MAT_METAL);

  // 3. 1F Central Mahogany & Brass Auction Rostrum + 3-Tier Stepped Amphitheater Bidder Seating
  const rosZ = MID_Z + 8;
  g.box(MID_X - 12, FLOOR1_Y + 1, rosZ - 10, MID_X + 12, FLOOR1_Y + 4, rosZ + 10, PAL.mahoganyDark);
  g.box(MID_X - 9, FLOOR1_Y + 5, rosZ - 7, MID_X + 9, FLOOR1_Y + 6, rosZ + 7, PAL.mahoganyWarm);
  // Gilded brass auctioneer lectern & bronze bell frame
  g.box(MID_X - 4, FLOOR1_Y + 7, rosZ - 2, MID_X + 4, FLOOR1_Y + 15, rosZ + 2, PAL.mahoganyDark);
  g.box(MID_X - 5, FLOOR1_Y + 16, rosZ - 3, MID_X + 5, FLOOR1_Y + 17, rosZ + 3, PAL.brassBright, MAT_METAL);

  // 3-Tier Stepped Semicircular Mahogany Bidder Galleries encircling North, West & East
  for (let tier = 0; tier < 3; tier += 1) {
    const rIn = 26 + tier * 10;
    const rOut = rIn + 8;
    const tierY = FLOOR1_Y + 2 + tier * 4;
    for (let dz = -rOut; dz <= 10; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const dist = Math.max(Math.abs(dx), Math.abs(dz), Math.floor((Math.abs(dx) + Math.abs(dz)) * 0.72));
        if (dist >= rIn && dist <= rOut && inOctagon(MID_X + dx, rosZ + dz, A + 8, B - 8, C + 18, D - 10, CHAMFER)) {
          g.box(MID_X + dx, FLOOR1_Y + 1, rosZ + dz, MID_X + dx, tierY, rosZ + dz, tier % 2 === 0 ? PAL.mahoganyDark : PAL.mahoganyWarm);
        }
      }
    }
  }

  // 4. 2F Octagonal VIP Bidder Gallery Floor, Brass Balustrade & Solid 6-Connected Staircase
  for (let z = C + 5; z <= D - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      if (!inOctagon(x, z, A + 5, B - 5, C + 5, D - 5, CHAMFER - 2)) continue;
      if (inOctagon(x, z, A + 26, B - 26, C + 24, D - 24, CHAMFER - 10)) continue;
      g.box(x, FLOOR2_Y - 2, z, x, FLOOR2_Y, z, PAL.mahoganyWarm);
      // Inner brass balcony balustrade ring
      if (!inOctagon(x, z, A + 24, B - 24, C + 22, D - 22, CHAMFER - 10)) {
        g.box(x, FLOOR2_Y + 1, z, x, FLOOR2_Y + 6, z, PAL.brassAged, MAT_METAL);
      }
    }
  }
  // Solid 6-Connected Coral-and-Mahogany Staircase (1F FLOOR1_Y -> 2F FLOOR2_Y) along North-West inner wall
  const steps = 16;
  for (let s = 0; s < steps; s += 1) {
    const sx0 = 56 + s * 3;
    const sx1 = sx0 + 3;
    const sy = FLOOR1_Y + 1 + s * 3;
    g.box(sx0, FLOOR1_Y + 1, C + 8, sx1, sy, C + 18, PAL.coralMid);
    g.box(sx0, sy, C + 8, sx1, sy, C + 18, PAL.mahoganyWarm);
    g.clearBox(sx0, sy + 1, C + 7, sx1, FLOOR2_Y + 16, C + 19);
  }
}

/* ============================================================================
 * Occupancy Measurement & Final Module Build
 * ========================================================================== */

function measureOccupied(g) {
  let minX = g.W;
  let maxX = -1;
  let minZ = g.D;
  let maxZ = -1;
  for (let y = 0; y < g.H; y += 1) {
    for (let z = 0; z < g.D; z += 1) {
      for (let x = 0; x < g.W; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL_MAT = new Map([
    [PAL.seawallDeep, 'ashlar'],
    [PAL.seawallMid, 'ashlar'],
    [PAL.coralBright, 'ashlar'],
    [PAL.coralMid, 'ashlar'],
    [PAL.coralPilaster, 'ashlar'],
    [PAL.marbleLight, 'ashlar'],
    [PAL.marbleDark, 'ashlar'],
    [PAL.seaBlueDome, 'glaze'],
    [PAL.verdigrisTile, 'glaze'],
    [PAL.copperRib, 'brass'],
    [PAL.mahoganyDark, 'timber'],
    [PAL.mahoganyWarm, 'timber'],
    [PAL.brassAged, 'brass'],
    [PAL.brassBright, 'brass'],
    [PAL.navyBanner, 'silk'],
    [PAL.crimsonBanner, 'silk'],
    [PAL.skyGlass, 'glass'],
    [PAL.amberGlow, MAT_LAMP],
    [PAL.hearthEmber, MAT_LAMP],
    [PAINT_SEAWALL, 'ashlar'],
    [PAINT_CORAL, 'ashlar'],
    [PAINT_DOME, 'glaze'],
    [seawallCourse, 'ashlar'],
    [coralCourse, 'ashlar'],
    [domeCourse, 'glaze'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'ashlar');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'ashlar');
  const glassRaw = [];
  const clothRaw = [];

  buildPlinthForecourtAndFountain(g);
  buildOctagonalRotundaAndWings(g, glassRaw, clothRaw);
  buildGrandDomeCupolaAndAuctionHall(g, glassRaw);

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
        tint: p.tint ?? PAL.skyGlass,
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
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.045,
        phase: +(idx * 0.68).toFixed(2),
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
    kineticParts: [],
  });

  // Directly shift vertex Y buffers & per-buffer bounds by ORIGIN_Y (-GRADE * VS) for zero-drift LOD0 & LOD1 alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds && buf.bounds.min && buf.bounds.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'cupola_gilded_compass_weathervane',
      kind: 'weathervane_rotation',
      position: Object.freeze([lx(MID_X), ly(CUPOLA_TOP_Y + 12), lz(MID_Z)]),
      speedRadPerSec: 0.2,
    }),
    Object.freeze({
      id: 'rostrum_admiralty_auction_bell',
      kind: 'auction_bell_swing',
      position: Object.freeze([lx(MID_X), ly(FLOOR1_Y + 18), lz(MID_Z + 8)]),
      amplitudeRad: 0.1,
    }),
  ]);
  h.paletteAccentHex = shadeColorHex(PAL.seaBlueDome, 0.96);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.5313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.6313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.5313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2141,"y":0,"z":-0.1172},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2141,"y":0,"z":-0.8672},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2141,"y":0,"z":-0.1172},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.2141,"y":0,"z":1.2703},"yaw":3.1416},"contactLocal":{"position":{"x":1.2141,"y":0,"z":0.5203},"yaw":3.1416},"exitLocal":{"position":{"x":1.2141,"y":0,"z":1.2703},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8672,"y":0.85,"z":-0.1672},"yaw":3.1416},"contactLocal":{"position":{"x":0.8672,"y":0.85,"z":-0.8672},"yaw":3.1416},"exitLocal":{"position":{"x":0.8672,"y":0.85,"z":-0.1672},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.4313},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.5813},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.4313},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.6313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2141,0,-0.8672],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.2141,0,0.5203]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8672,0.85,-0.8672]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.5813]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3626,13.4875,12.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4605,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.109,0,0],"yaw":0,"sizeM":[0.93,3.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4605,0,0],"yaw":0,"sizeM":[0.93,3.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.2,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.109,"z":0,"hx":2.2848,"hz":4.3938,"floorY":0,"ceiling":3.05},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.3248,"z":0,"hx":2.069,"hz":4.3938,"floorY":0,"ceiling":3.05},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.109,"z":0,"hx":2.2848,"hz":4.3938,"floorY":3.2,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.3248,"z":0,"hx":2.069,"hz":4.3938,"floorY":3.2,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.9666,0,0],[1.2903,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.9666,3.2,0],[1.2903,3.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.109,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.3248,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.109,3.2,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.3248,3.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.2,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.4605,"z":0,"hx":1.9333,"hz":4.3938,"floorY":0,"ceiling":3.05},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.9732,"z":0,"hx":2.4206,"hz":4.3938,"floorY":0,"ceiling":3.05},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.4605,"z":0,"hx":1.9333,"hz":4.3938,"floorY":3.2,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.9732,"z":0,"hx":2.4206,"hz":4.3938,"floorY":3.2,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.4939,0,0],[0.7629,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.4939,3.2,0],[0.7629,3.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.4605,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.9732,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.4605,3.2,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.9732,3.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c4_gh_bld_maritime_prize_auction_rotunda_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_gh_bld_maritime_prize_auction_rotunda_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
