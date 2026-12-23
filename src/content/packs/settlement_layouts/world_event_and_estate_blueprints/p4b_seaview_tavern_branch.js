/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_seaview_tavern_branch.js
 * Phase 4 Wave P4A05 - c9_blp_seaview_tavern_branch (观海酒馆分号, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft coastal seaview tavern at 1/16m lattice (`groundOffsetY === 0`):
 * - Grounded coastal slate foundation plinth (y = 0..12), stepped battered granite corner
 *   buttresses, South forecourt approach stairs, North/West cut-stone perimeter drainage
 *   channels, and West ale-cask delivery platform with sloped oak-and-iron barrel skid ramp.
 * - Ground floor harbor taproom (oak bar counter, North brick hearth fireplace with twin-pot
 *   chimney stack, ship-timber columns & summer beams) opening onto the Tier 1 East breakwater
 *   stone-pier timber deck with gale-braced pergola posts, overhead sail shades, and tall SE
 *   harbor signal & wind-pennant mast.
 * - Continuous, even-aligned straight solid oak staircase (`rise=2, run=4`, 16 voxels wide,
 *   26.6 deg slope, 24 steps) in the West-Central bay (`x = 38..53`, ascending North from
 *   `z = 138` to `z = 43`) connecting 1F (`FLOOR1_Y = 12`) to 2F (`FLOOR2_Y = 60`) with
 *   unobstructed landings and >= 44 voxels of clear headroom at both LOD0 and LOD1.
 * - Upper mariner belvedere loft with ship-timber jetty belt, clipped-hip maritime slate-blue
 *   roof, weathered copper ridge crest, dual South harbor lookout dormers, Tier 2 cantilevered
 *   East ocean-view belvedere terrace on granite corbels, through-wall recessed windows
 *   (`glassPanes`), harbor lanterns (`emissive_lamp`), and wind-coordinated cloth sails &
 *   banners (`clothParts`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_blp_seaview_tavern_branch';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 252;
const DIM_Y = 184;
const DIM_Z = 192;

const PLAN_A = 12;
const PLAN_B = 192;
const PLAN_C = 16;
const PLAN_D = 164;
const PLAN_MID = 102;

const GRADE = 12; // 0.75m grounded coastal slate plinth (minY === 0)
const FLOOR1_Y = 12; // 0.75m 1F taproom & pier deck floor
const FLOOR2_Y = 60; // 3.75m 2F mariner loft floor (48 voxels = 24 even steps of rise=2)
const PLATE = 112; // 7.00m roof eave plate
const ROOF_RISE = 34;
const ROOF_OVER = 6;

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE - FLOOR2_Y) * VS),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_harbor_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VS),
      clearHeightMeters: r3(40 * VS),
      boundsVoxels: Object.freeze({
        x0: 87,
        x1: 117,
        y0: FLOOR1_Y + 1,
        y1: FLOOR1_Y + 40,
        z0: PLAN_D - 5,
        z1: PLAN_D + 2,
      }),
    }),
    Object.freeze({
      id: 'east_terrace_arch',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_B - 5,
        x1: PLAN_B + 2,
        y0: FLOOR1_Y + 1,
        y1: FLOOR1_Y + 34,
        z0: 87,
        z1: 105,
      }),
    }),
    Object.freeze({
      id: 'east_belvedere_arch',
      face: 'right',
      floor: 2,
      clearWidthMeters: r3(14 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_B - 5,
        x1: PLAN_B + 2,
        y0: FLOOR2_Y + 1,
        y1: FLOOR2_Y + 34,
        z0: 88,
        z1: 102,
      }),
    }),
    Object.freeze({
      id: 'west_cargo_door',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A - 2,
        x1: PLAN_A + 5,
        y0: FLOOR1_Y + 1,
        y1: FLOOR1_Y + 32,
        z0: 46,
        z1: 64,
      }),
    }),
    Object.freeze({
      id: 'north_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(18 * VS),
      clearHeightMeters: r3(32 * VS),
      boundsVoxels: Object.freeze({
        x0: 55,
        x1: 73,
        y0: FLOOR1_Y + 1,
        y1: FLOOR1_Y + 32,
        z0: PLAN_C - 2,
        z1: PLAN_C + 5,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'seaview_harbor_taproom',
      name: 'Seaview Harbor Taproom',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        y0: FLOOR1_Y + 1,
        y1: FLOOR2_Y - 3,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
    Object.freeze({
      id: 'pier_ale_terrace',
      name: 'Breakwater Pier Ale Terrace',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_B + 1,
        x1: 242,
        y0: FLOOR1_Y + 1,
        y1: FLOOR2_Y - 3,
        z0: 38,
        z1: 152,
      }),
    }),
    Object.freeze({
      id: 'mariner_upper_belvedere_loft',
      name: 'Mariner Upper Belvedere Loft',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE * VS),
      boundsVoxels: Object.freeze({
        x0: PLAN_A + 5,
        x1: PLAN_B - 5,
        y0: FLOOR2_Y + 1,
        y1: PLATE - 2,
        z0: PLAN_C + 5,
        z1: PLAN_D - 5,
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'taproom_oak_staircase',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 16,
      boundsVoxels: Object.freeze({
        x0: 38,
        x1: 53,
        y0: FLOOR1_Y,
        y1: FLOOR2_Y,
        z0: 43,
        z1: 138,
      }),
    }),
  ]),
});

export const spec = Object.freeze({
  id,
  name: '观海酒馆分号',
  category: 'building_tavern',
  footprintMeters: Object.freeze([r3((PLAN_B - PLAN_A) * VS), r3((PLAN_D - PLAN_C) * VS)]),
  stories: 2,
  walkable: true,
  doorW: r3(30 * VS),
  doorH: r3(40 * VS),
  tags: Object.freeze(['tavern', 'coastal', 'harbor', 'walkable', 'blueprint']),
});

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
function createPalette() {
  return Object.freeze({
    slateDark: paint('ashlar', 0x4b535b), // stone_slate_dark
    wetStone: paint('ashlar', 0x303840), // stone_coastal_wet
    wainscot: paint('ashlar', 0x68727b), // stone_ashlar_wainscot
    granite: paint('ashlar', 0x8a939c), // stone_granite_trim
    corbel: paint('ashlar', 0x9aa2a8), // stone_granite_corbel
    cobble: paint('ashlar', 0x616970), // stone_cobble
    plaster: paint('plaster', 0xe6dcc6), // plaster_lime_warm
    plasterShade: paint('plaster', 0xd7cbb2), // plaster_lime_shaded
    shipTimber: paint('timber', 0x3d291b), // wood_ship_timber
    timberMid: paint('timber', 0x4a3220), // wood_oak_structural
    cargoWood: paint('timber', 0x5c3d26), // wood_cargo_plank
    oakPlank: paint('timber', 0x8c633c), // wood_oak_plank
    deckPlank: paint('timber', 0x7e5936), // wood_deck_weathered
    oakLight: paint('timber', 0xa4794d), // wood_oak_tread
    roofSlate: paint('tile', 0x2b5b76), // roof_slate_maritime
    roofDeep: paint('tile', 0x1f4358), // roof_slate_deep
    roofTrim: paint('tile', 0x3a6f8c), // roof_slate_trim
    shutterTeal: paint('timber', 0x2b6978), // wood_shutter_painted
    brickRed: paint('ashlar', 0x864736), // masonry_brick_red
    brickDark: paint('ashlar', 0x6b3628), // masonry_brick_dark
    ironForged: paint('metal', 0x333a42), // metal_iron_forged
    copperPatina: paint('metal', 0x49736b), // metal_copper_patina
    brassWarm: paint('metal', 0xc79a46), // metal_brass_warm
    lampAmber: 0xffd27a, // emissive_lamp
    hearthGlow: 0xff7d32, // emissive_lamp
    crimsonTrim: paint('silk', 0xa8382c), // fabric_banner_crimson
    caskOak: paint('timber', 0x704a2b), // wood_cask_oak
    rawSlate: 0x4b535b,
    rawWainscot: 0x68727b,
    rawGranite: 0x8a939c,
    rawCorbel: 0x9aa2a8,
  });
}

function fillBox(g, x0, y0, z0, x1, y1, z1, col, mat) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.min(x0, x1) | 0));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.max(x0, x1) | 0));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.min(y0, y1) | 0));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.max(y0, y1) | 0));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.min(z0, z1) | 0));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.max(z0, z1) | 0));
  const isFn = typeof col === 'function';
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        const cVal = isFn ? col(x, y, z) : col;
        if (mat) g.set(x, y, z, cVal, mat);
        else g.set(x, y, z, cVal);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.min(x0, x1) | 0));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.max(x0, x1) | 0));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.min(y0, y1) | 0));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.max(y0, y1) | 0));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.min(z0, z1) | 0));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.max(z0, z1) | 0));
  for (let x = xa; x <= xb; x += 1) {
    for (let y = ya; y <= yb; y += 1) {
      for (let z = za; z <= zb; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function drawStrut(g, x0, y0, z0, x1, y1, z1, col, rad = 1, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    fillBox(g, x - rad, y - rad, z - rad, x + rad, y + rad, z + rad, col, mat);
  }
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let minY = Y;
  let minZ = Z;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function stampHarborLantern(g, wx, wy, wz, dirX, dirZ, PAL) {
  // Anchor bracket solidly into host wall (d = 0..4)
  for (let d = 0; d <= 4; d += 1) {
    fillBox(
      g,
      wx + dirX * d,
      wy + 3,
      wz + dirZ * d,
      wx + dirX * d,
      wy + 4,
      wz + dirZ * d,
      PAL.ironForged,
      MAT_METAL,
    );
  }
  // Wall mounting plate
  fillBox(
    g,
    wx - (dirZ ? 1 : 0),
    wy + 1,
    wz - (dirX ? 1 : 0),
    wx + (dirZ ? 1 : 0),
    wy + 5,
    wz + (dirX ? 1 : 0),
    PAL.ironForged,
    MAT_METAL,
  );
  // Diagonal brace from wall to bracket
  fillBox(
    g,
    wx + dirX,
    wy + 2,
    wz + dirZ,
    wx + dirX * 2,
    wy + 2,
    wz + dirZ * 2,
    PAL.ironForged,
    MAT_METAL,
  );
  const lx = wx + dirX * 4;
  const lz = wz + dirZ * 4;
  // Lantern cap, cage, glowing core, bottom finial
  fillBox(g, lx - 1, wy + 2, lz - 1, lx + 1, wy + 3, lz + 1, PAL.copperPatina, MAT_METAL);
  fillBox(g, lx, wy - 1, lz, lx, wy + 1, lz, PAL.lampAmber, MAT_LAMP);
  fillBox(g, lx - 1, wy - 2, lz - 1, lx + 1, wy - 2, lz + 1, PAL.ironForged, MAT_METAL);
}

function carveWindowZ(g, cx, y0, wallZ, outDir, halfW, h, PAL, rawPanes, opts = {}) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ + 4;
  const y1 = y0 + h - 1;
  // Clear through-wall opening
  clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);
  // Granite sill & timber lintel
  fillBox(g, cx - halfW - 2, y0 - 2, wallZ - 1, cx + halfW + 2, y0 - 1, wallZ + outDir * 2, PAL.granite);
  fillBox(g, cx - halfW - 2, y1 + 1, wallZ - 1, cx + halfW + 2, y1 + 2, wallZ + outDir * 2, PAL.shipTimber);
  // Side jambs
  fillBox(g, cx - halfW - 1, y0, zIn, cx - halfW - 1, y1, zOut, PAL.timberMid);
  fillBox(g, cx + halfW + 1, y0, zIn, cx + halfW + 1, y1, zOut, PAL.timberMid);
  // Central mullion & transom
  const midZ = Math.round((zIn + zOut) * 0.5);
  fillBox(g, cx, y0, midZ, cx, y1, midZ, PAL.timberMid);
  fillBox(g, cx - halfW, Math.round((y0 + y1) * 0.5), midZ, cx + halfW, Math.round((y0 + y1) * 0.5), midZ, PAL.timberMid);

  if (opts.shutters !== false) {
    const shZ = wallZ + outDir;
    fillBox(g, cx - halfW - 5, y0, shZ, cx - halfW - 2, y1, shZ, PAL.shutterTeal);
    fillBox(g, cx + halfW + 2, y0, shZ, cx + halfW + 5, y1, shZ, PAL.shutterTeal);
    // Iron hinge straps
    fillBox(g, cx - halfW - 5, y0 + 2, shZ, cx - halfW - 2, y0 + 2, shZ, PAL.ironForged, MAT_METAL);
    fillBox(g, cx + halfW + 2, y0 + 2, shZ, cx + halfW + 5, y0 + 2, shZ, PAL.ironForged, MAT_METAL);
  }

  rawPanes.push({
    gx: cx + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: midZ + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4((halfW * 2 + 1) * VS), r4(h * VS)],
    tint: 0xd4edf7,
  });
}

function carveWindowX(g, wallX, y0, cz, outDir, halfW, h, PAL, rawPanes, opts = {}) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX + 4;
  const y1 = y0 + h - 1;
  clearBox(g, xIn, y0, cz - halfW, xOut, y1, cz + halfW);
  fillBox(g, wallX - 1, y0 - 2, cz - halfW - 2, wallX + outDir * 2, y0 - 1, cz + halfW + 2, PAL.granite);
  fillBox(g, wallX - 1, y1 + 1, cz - halfW - 2, wallX + outDir * 2, y1 + 2, cz + halfW + 2, PAL.shipTimber);
  fillBox(g, xIn, y0, cz - halfW - 1, xOut, y1, cz - halfW - 1, PAL.timberMid);
  fillBox(g, xIn, y0, cz + halfW + 1, xOut, y1, cz + halfW + 1, PAL.timberMid);
  const midX = Math.round((xIn + xOut) * 0.5);
  fillBox(g, midX, y0, cz, midX, y1, cz, PAL.timberMid);
  fillBox(g, midX, Math.round((y0 + y1) * 0.5), cz - halfW, midX, Math.round((y0 + y1) * 0.5), cz + halfW, PAL.timberMid);

  if (opts.shutters !== false) {
    const shX = wallX + outDir;
    fillBox(g, shX, y0, cz - halfW - 5, shX, y1, cz - halfW - 2, PAL.shutterTeal);
    fillBox(g, shX, y0, cz + halfW + 2, shX, y1, cz + halfW + 5, PAL.shutterTeal);
  }

  rawPanes.push({
    gx: midX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: cz + 0.5,
    rot: outDir > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    size: [r4((halfW * 2 + 1) * VS), r4(h * VS)],
    tint: 0xd4edf7,
  });
}

function carveArchPortalZ(g, cx, y0, wallZ, halfW, h, PAL) {
  const z0 = wallZ - 5;
  const z1 = wallZ + 2;
  const springY = y0 + h - halfW * 0.45;
  for (let x = cx - halfW; x <= cx + halfW; x += 1) {
    const dx = (x - cx) / Math.max(halfW, 1);
    const archTop = Math.round(springY + Math.sqrt(Math.max(0, 1 - dx * dx)) * (halfW * 0.45));
    clearBox(g, x, y0, z0, x, archTop, z1);
    // Stone voussoir ring on exterior
    fillBox(g, x, archTop + 1, wallZ - 1, x, archTop + 3, wallZ + 1, PAL.granite);
  }
  // Stone jamb piers
  fillBox(g, cx - halfW - 3, y0, wallZ - 2, cx - halfW - 1, springY, wallZ + 1, PAL.granite);
  fillBox(g, cx + halfW + 1, y0, wallZ - 2, cx + halfW + 3, springY, wallZ + 1, PAL.granite);
  // Keystone
  fillBox(g, cx - 2, y0 + h + 1, wallZ - 1, cx + 2, y0 + h + 4, wallZ + 2, PAL.corbel);
}

function carveArchPortalX(g, wallX, y0, cz, halfW, h, PAL) {
  const x0 = wallX - 5;
  const x1 = wallX + 2;
  const springY = y0 + h - halfW * 0.45;
  for (let z = cz - halfW; z <= cz + halfW; z += 1) {
    const dz = (z - cz) / Math.max(halfW, 1);
    const archTop = Math.round(springY + Math.sqrt(Math.max(0, 1 - dz * dz)) * (halfW * 0.45));
    clearBox(g, x0, y0, z, x1, archTop, z);
    fillBox(g, wallX - 1, archTop + 1, z, wallX + 1, archTop + 3, z, PAL.granite);
  }
  fillBox(g, wallX - 2, y0, cz - halfW - 2, wallX + 1, springY, cz - halfW - 1, PAL.granite);
  fillBox(g, wallX - 2, y0, cz + halfW + 1, wallX + 1, springY, cz + halfW + 2, PAL.granite);
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL = createPalette();
  const rawPanes = [];

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;

  /* ==========================================================================
   * 1. Grounded Coastal Slate Plinth, Drainage Channels & Forecourt Approach
   * ======================================================================== */
  // Solid grounded stone plinth (y = 0..GRADE)
  fillBox(g, a - 1, 0, c - 1, b + 1, GRADE, d + 1, PAL.slateDark);
  // Water-table drip course around plinth top
  fillBox(g, a - 2, GRADE - 2, c - 2, b + 2, GRADE - 1, d + 2, PAL.granite);
  // Interior 1F oak plank floor
  fillBox(g, a + 4, FLOOR1_Y - 1, c + 4, b - 4, FLOOR1_Y, d - 4, PAL.oakPlank);

  // North & West cut-stone perimeter drainage channels (grounded to y = 0)
  fillBox(g, a - 7, 0, c - 7, b + 2, 3, c - 1, PAL.wetStone);
  clearBox(g, a - 5, 2, c - 5, b, 4, c - 2);
  fillBox(g, a - 7, 0, c - 7, a - 1, 3, d + 2, PAL.wetStone);
  clearBox(g, a - 5, 2, c - 5, a - 2, 4, d);
  // NE outfall sluice grate
  fillBox(g, b - 2, 1, c - 6, b + 2, 4, c - 1, PAL.ironForged, MAT_METAL);

  // South forecourt cobbled apron & 6 even-aligned stone approach steps (rise=2, run=4)
  fillBox(g, a + 6, 0, d + 1, b - 6, 1, d + 24, PAL.cobble);
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2; // 2, 4, 6, 8, 10, 12
    const sz1 = d + 24 - s * 4;
    const sz0 = d + 1;
    fillBox(g, mid - 18, 0, sz0, mid + 18, syTop, sz1, PAL.granite);
  }
  // Cheek walls flanking South stairs
  fillBox(g, mid - 21, 0, d + 1, mid - 19, GRADE + 4, d + 22, PAL.slateDark);
  fillBox(g, mid + 19, 0, d + 1, mid + 21, GRADE + 4, d + 22, PAL.slateDark);
  fillBox(g, mid - 22, GRADE + 5, d + 20, mid - 18, GRADE + 6, d + 23, PAL.corbel);
  fillBox(g, mid + 18, GRADE + 5, d + 20, mid + 22, GRADE + 6, d + 23, PAL.corbel);

  /* ==========================================================================
   * 2. Main 2-Story Structural Envelope, Corner Buttresses & Timber Framing
   * ======================================================================== */
  const wallT = 5;
  const wainscotTop = FLOOR1_Y + 20;

  // Lower coastal stone wainscot (y = FLOOR1_Y+1 .. wainscotTop)
  fillBox(g, a, FLOOR1_Y + 1, c, b, wainscotTop, c + wallT - 1, PAL.wainscot);
  fillBox(g, a, FLOOR1_Y + 1, d - wallT + 1, b, wainscotTop, d, PAL.wainscot);
  fillBox(g, a, FLOOR1_Y + 1, c, a + wallT - 1, wainscotTop, d, PAL.wainscot);
  fillBox(g, b - wallT + 1, FLOOR1_Y + 1, c, b, wainscotTop, d, PAL.wainscot);

  // Limewashed cream plaster upper walls (y = wainscotTop+1 .. PLATE)
  fillBox(g, a, wainscotTop + 1, c, b, PLATE, c + wallT - 1, PAL.plaster);
  fillBox(g, a, wainscotTop + 1, d - wallT + 1, b, PLATE, d, PAL.plaster);
  fillBox(g, a, wainscotTop + 1, c, a + wallT - 1, PLATE, d, PAL.plaster);
  fillBox(g, b - wallT + 1, wainscotTop + 1, c, b, PLATE, d, PAL.plaster);

  // Granite stone stringcourse at wainscot top & 2F ship-timber jetty belt
  fillBox(g, a - 1, wainscotTop, c - 1, b + 1, wainscotTop + 1, d + 1, PAL.granite);
  clearBox(g, a + wallT, wainscotTop, c + wallT, b - wallT, wainscotTop + 1, d - wallT);

  fillBox(g, a - 2, FLOOR2_Y - 2, c - 2, b + 2, FLOOR2_Y + 1, d + 2, PAL.shipTimber);
  clearBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y + 1, d - wallT);

  // Eave heavy-timber cornice band
  fillBox(g, a - 2, PLATE - 2, c - 2, b + 2, PLATE, d + 2, PAL.shipTimber);
  clearBox(g, a + wallT, PLATE - 2, c + wallT, b - wallT, PLATE, d - wallT);

  // 4 Battered coastal granite corner buttresses (grounded y = 0 .. PLATE - 2)
  const corners = [
    [a - 2, c - 2, a + 6, c + 6],
    [b - 6, c - 2, b + 2, c + 6],
    [a - 2, d - 6, a + 6, d + 2],
    [b - 6, d - 6, b + 2, d + 2],
  ];
  for (const [bx0, bz0, bx1, bz1] of corners) {
    fillBox(g, bx0, 0, bz0, bx1, wainscotTop + 4, bz1, PAL.slateDark);
    fillBox(g, bx0 + 1, wainscotTop + 5, bz0 + 1, bx1 - 1, FLOOR2_Y + 2, bz1 - 1, PAL.granite);
    fillBox(g, bx0 + 2, FLOOR2_Y + 3, bz0 + 2, bx1 - 2, PLATE - 2, bz1 - 2, PAL.corbel);
  }

  // South stepped piers with iron tie anchors & eave raking struts
  for (const px of [48, 80, 124, 156]) {
    fillBox(g, px - 2, 0, d - 1, px + 2, wainscotTop + 2, d + 2, PAL.granite);
    fillBox(g, px - 1, wainscotTop + 3, d, px + 1, PLATE, d + 1, PAL.shipTimber);
    // Iron S-anchor tie plate at 2F belt
    fillBox(g, px - 1, FLOOR2_Y - 1, d + 2, px + 1, FLOOR2_Y + 1, d + 2, PAL.ironForged, MAT_METAL);
    // Eave raking strut
    drawStrut(g, px, PLATE - 10, d + 1, px, PLATE, d + 6, PAL.timberMid, 1);
  }

  // Half-timber vertical posts & diagonal knee braces on 2F exterior
  for (const px of [32, 64, 140, 172]) {
    fillBox(g, px - 1, FLOOR2_Y + 1, d, px + 1, PLATE - 2, d + 1, PAL.timberMid);
    fillBox(g, px - 1, FLOOR2_Y + 1, c - 1, px + 1, PLATE - 2, c, PAL.timberMid);
  }
  for (const pz of [44, 74, 114, 140]) {
    fillBox(g, a - 1, FLOOR2_Y + 1, pz - 1, a, PLATE - 2, pz + 1, PAL.timberMid);
    fillBox(g, b, FLOOR2_Y + 1, pz - 1, b + 1, PLATE - 2, pz + 1, PAL.timberMid);
  }

  /* ==========================================================================
   * 3. 2F Floor Slab, Interior Columns, Beams & Walkable Straight Staircase
   * ======================================================================== */
  // 2F solid oak floor slab (y = FLOOR2_Y-2 .. FLOOR2_Y)
  fillBox(g, a + wallT, FLOOR2_Y - 2, c + wallT, b - wallT, FLOOR2_Y, d - wallT, PAL.oakPlank);

  // 4 Interior ship-timber structural columns (clear of staircase x=38..53 and all doors)
  for (const cx of [78, 132]) {
    for (const cz of [58, 122]) {
      fillBox(g, cx - 2, FLOOR1_Y, cz - 2, cx + 2, FLOOR1_Y + 4, cz + 2, PAL.granite);
      fillBox(g, cx - 1, FLOOR1_Y + 5, cz - 1, cx + 1, PLATE - 1, cz + 1, PAL.shipTimber);
    }
  }
  // Exposed summer beams under 2F floor (East & North-South, skipping stairwell x=38..53)
  fillBox(g, 56, FLOOR2_Y - 4, 57, b - wallT, FLOOR2_Y - 2, 59, PAL.shipTimber);
  fillBox(g, 56, FLOOR2_Y - 4, 121, b - wallT, FLOOR2_Y - 2, 123, PAL.shipTimber);
  fillBox(g, 77, FLOOR2_Y - 4, c + wallT, 79, FLOOR2_Y - 2, d - wallT, PAL.shipTimber);
  fillBox(g, 131, FLOOR2_Y - 4, c + wallT, 133, FLOOR2_Y - 2, d - wallT, PAL.shipTimber);

  // --- STAIRWELL & EVEN-ALIGNED STRAIGHT OAK STAIRCASE (LOD0 & LOD1 CONNECTED) ---
  // Staircase occupies x = 38..53 (width 16 voxels), z = 138 -> 43 (24 steps, rise=2, run=4)
  // Bottom landing: x = 34..72, z = 139..158 (unobstructed)
  // Top landing on 2F: x = 22..72, z = 22..42 (unobstructed)
  clearBox(g, 38, FLOOR2_Y - 2, 43, 53, PLATE - 2, 138);

  const STAIR_X0 = 38;
  const STAIR_X1 = 53;
  const STAIR_STEPS = 24; // 24 * 2 = 48 voxels (FLOOR1_Y=12 -> FLOOR2_Y=60)
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14, 16, ..., 60
    const sz1 = 138 - s * 4;
    const sz0 = sz1 - 3;
    // Solid oak carriage grounded to FLOOR1_Y (zero floating voxels, crisp steps)
    fillBox(g, STAIR_X0, FLOOR1_Y, sz0, STAIR_X1, syTop - 1, sz1, PAL.timberMid);
    // Warm oak tread cap
    fillBox(g, STAIR_X0, syTop, sz0, STAIR_X1, syTop, sz1, PAL.oakLight);
  }
  // Guarantee generous headroom >= 44 voxels above every tread
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2;
    const sz1 = 138 - s * 4;
    const sz0 = sz1 - 3;
    clearBox(g, STAIR_X0, syTop + 1, sz0, STAIR_X1, Math.min(PLATE - 2, syTop + 46), sz1);
  }
  // 2F protective timber balustrades strictly OUTSIDE the clear x = 38..53 stair corridor
  // West balustrade (x = 36..37, z = 43..139) & East balustrade (x = 54..55, z = 43..139)
  fillBox(g, 36, FLOOR2_Y + 12, 43, 37, FLOOR2_Y + 14, 140, PAL.shipTimber);
  fillBox(g, 54, FLOOR2_Y + 12, 43, 55, FLOOR2_Y + 14, 140, PAL.shipTimber);
  fillBox(g, 36, FLOOR2_Y + 12, 139, 55, FLOOR2_Y + 14, 140, PAL.shipTimber);
  for (let bz = 43; bz <= 139; bz += 12) {
    fillBox(g, 36, FLOOR2_Y + 1, bz, 37, FLOOR2_Y + 12, bz + 1, PAL.timberMid);
    fillBox(g, 54, FLOOR2_Y + 1, bz, 55, FLOOR2_Y + 12, bz + 1, PAL.timberMid);
  }
  for (let bx = 38; bx <= 52; bx += 6) {
    fillBox(g, bx, FLOOR2_Y + 1, 139, bx + 1, FLOOR2_Y + 12, 140, PAL.timberMid);
  }

  /* ==========================================================================
   * 4. Clipped-Hip Maritime Slate Roof, Copper Ridge Crest & 2 South Dormers
   * ======================================================================== */
  for (let ry = 0; ry <= ROOF_RISE; ry += 1) {
    const y = PLATE + ry;
    const inset = Math.floor((ry * 54) / ROOF_RISE);
    const x0 = a - ROOF_OVER + inset;
    const x1 = b + ROOF_OVER - inset;
    const z0 = c - ROOF_OVER + inset;
    const z1 = d + ROOF_OVER - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const roofCol = (ry & 3) < 2 ? PAL.roofSlate : PAL.roofDeep;
    fillBox(g, x0, y, z0, x1, y, z1, roofCol);
    // Hollow attic interior to keep vertex count lean
    if (ry < ROOF_RISE - 3 && x1 - x0 > 12 && z1 - z0 > 12) {
      clearBox(g, x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
    }
  }
  // Weathered copper ridge beam & finials
  const ridgeY = PLATE + ROOF_RISE + 1;
  fillBox(g, a + 46, ridgeY, c + 46, b - 46, ridgeY + 2, d - 46, PAL.copperPatina, MAT_METAL);
  fillBox(g, a + 48, ridgeY + 3, mid - 12, a + 52, ridgeY + 10, mid - 8, PAL.brassWarm, MAT_METAL);
  fillBox(g, b - 52, ridgeY + 3, mid - 12, b - 48, ridgeY + 10, mid - 8, PAL.brassWarm, MAT_METAL);

  // Two South Harbor Lookout Dormers (x = 54 and x = 150)
  for (const dx of [54, 150]) {
    const dw = 10;
    const dzFront = d - 8;
    const dzBack = d - 28;
    const dy0 = PLATE + 4;
    const dy1 = PLATE + 20;
    fillBox(g, dx - dw, dy0, dzBack, dx + dw, dy1, dzFront, PAL.plaster);
    clearBox(g, dx - dw + 3, dy0 + 1, dzBack, dx + dw - 3, dy1 - 2, dzFront - 2);
    // Pitched dormer slate roof
    for (let r = 0; r <= 10; r += 1) {
      fillBox(g, dx - dw - 2 + r, dy1 + r, dzBack - 4, dx + dw + 2 - r, dy1 + r, dzFront + 3, PAL.roofDeep);
    }
    fillBox(g, dx - 1, dy1 + 11, dzBack - 4, dx + 1, dy1 + 12, dzFront + 4, PAL.copperPatina, MAT_METAL);
    carveWindowZ(g, dx, dy0 + 3, dzFront, 1, 5, 11, PAL, rawPanes, { shutters: false });
  }

  /* ==========================================================================
   * 5. Front (South) Harbor Portal, Canopy, Windows, Awning Bar & Signpost
   * ======================================================================== */
  carveArchPortalZ(g, mid, FLOOR1_Y + 1, d, 15, 40, PAL);
  // ArchitecturalRelief: stepped coastal granite piers & radial portal arch rings
  const frontFace = wallFrame(g, 'front', d);
  const rearFace = wallFrame(g, 'rear', c);
  const rightFace = wallFrame(g, 'right', b);
  for (const px of [48, 80, 124, 156]) {
    steppedPier(frontFace, {
      center: px,
      base: FLOOR1_Y,
      spring: FLOOR2_Y - 4,
      half: 3,
      stone: PAL.wainscot,
      trim: PAL.granite,
    });
  }
  archRing(frontFace, {
    center: mid,
    spring: FLOOR1_Y + 26,
    radius: 15,
    thickness: 4,
    depth: 3,
    stone: PAL.granite,
    joint: PAL.rawSlate,
    key: PAL.corbel,
  });
  archRing(rearFace, {
    center: 64,
    spring: FLOOR1_Y + 23,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PAL.granite,
    joint: PAL.rawSlate,
    key: PAL.corbel,
  });
  archRing(rightFace, {
    center: 96,
    spring: FLOOR1_Y + 25,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PAL.granite,
    joint: PAL.rawSlate,
    key: PAL.corbel,
  });
  // Cantilevered slate entrance canopy & raking timber struts
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, mid - 22, FLOOR1_Y + 44 + r, d + 1, mid + 22, FLOOR1_Y + 44 + r, d + 13 - r * 2, PAL.roofSlate);
  }
  drawStrut(g, mid - 19, FLOOR1_Y + 32, d + 1, mid - 19, FLOOR1_Y + 44, d + 11, PAL.shipTimber, 1);
  drawStrut(g, mid + 19, FLOOR1_Y + 32, d + 1, mid + 19, FLOOR1_Y + 44, d + 11, PAL.shipTimber, 1);
  // Flanking harbor lanterns on South portal
  stampHarborLantern(g, mid - 19, FLOOR1_Y + 24, d + 1, 0, 1, PAL);
  stampHarborLantern(g, mid + 19, FLOOR1_Y + 24, d + 1, 0, 1, PAL);

  // South 1F & 2F mullioned windows (clear of portal & piers)
  carveWindowZ(g, 30, FLOOR1_Y + 14, d, 1, 7, 16, PAL, rawPanes);
  carveWindowZ(g, 64, FLOOR1_Y + 14, d, 1, 6, 16, PAL, rawPanes);
  carveWindowZ(g, 140, FLOOR1_Y + 14, d, 1, 6, 16, PAL, rawPanes);
  carveWindowZ(g, 174, FLOOR1_Y + 14, d, 1, 7, 16, PAL, rawPanes);

  carveWindowZ(g, 30, FLOOR2_Y + 14, d, 1, 7, 17, PAL, rawPanes);
  carveWindowZ(g, 64, FLOOR2_Y + 14, d, 1, 6, 17, PAL, rawPanes);
  carveWindowZ(g, mid, FLOOR2_Y + 14, d, 1, 9, 18, PAL, rawPanes);
  carveWindowZ(g, 140, FLOOR2_Y + 14, d, 1, 6, 17, PAL, rawPanes);
  carveWindowZ(g, 174, FLOOR2_Y + 14, d, 1, 7, 17, PAL, rawPanes);

  // West-bay South awning iron bar & brackets (x = 22..74, z = d+1..d+8)
  fillBox(g, 22, FLOOR1_Y + 36, d + 1, 23, FLOOR1_Y + 37, d + 8, PAL.ironForged, MAT_METAL);
  fillBox(g, 73, FLOOR1_Y + 36, d + 1, 74, FLOOR1_Y + 37, d + 8, PAL.ironForged, MAT_METAL);
  fillBox(g, 22, FLOOR1_Y + 36, d + 8, 74, FLOOR1_Y + 37, d + 8, PAL.ironForged, MAT_METAL);

  // Forecourt stone bench (x = 144..172, z = d+12..d+18)
  fillBox(g, 146, 1, d + 13, 149, 7, d + 17, PAL.slateDark);
  fillBox(g, 167, 1, d + 13, 170, 7, d + 17, PAL.slateDark);
  fillBox(g, 144, 8, d + 12, 172, 9, d + 18, PAL.granite);

  // Tall Harbor Tavern Signpost (x = 130, z = d+16) with hanging wooden tavern sign
  fillBox(g, 129, 0, d + 15, 131, FLOOR1_Y + 42, d + 17, PAL.shipTimber);
  fillBox(g, 128, 0, d + 14, 132, 6, d + 18, PAL.slateDark);
  fillBox(g, 130, FLOOR1_Y + 38, d + 16, 146, FLOOR1_Y + 40, d + 16, PAL.ironForged, MAT_METAL);
  fillBox(g, 134, FLOOR1_Y + 35, d + 16, 134, FLOOR1_Y + 38, d + 16, PAL.ironForged, MAT_METAL);
  fillBox(g, 144, FLOOR1_Y + 35, d + 16, 144, FLOOR1_Y + 38, d + 16, PAL.ironForged, MAT_METAL);
  fillBox(g, 133, FLOOR1_Y + 25, d + 15, 145, FLOOR1_Y + 35, d + 17, PAL.cargoWood);
  fillBox(g, 135, FLOOR1_Y + 27, d + 15, 143, FLOOR1_Y + 33, d + 17, PAL.brassWarm, MAT_METAL);

  // SE Banner Outrigger Arm (x = 183, y = FLOOR2_Y + 27, z = d..d+10)
  fillBox(g, 182, FLOOR2_Y + 26, d, 184, FLOOR2_Y + 28, d + 10, PAL.ironForged, MAT_METAL);
  drawStrut(g, 183, FLOOR2_Y + 20, d + 1, 183, FLOOR2_Y + 26, d + 8, PAL.ironForged, 0, MAT_METAL);

  /* ==========================================================================
   * 6. Rear (North) Service Door, Brick Chimney Stack, Hearth & Rain Barrel
   * ======================================================================== */
  carveArchPortalZ(g, 64, FLOOR1_Y + 1, c, 9, 32, PAL);
  // Rear 2F hoist cathead above service door
  fillBox(g, 63, PLATE - 6, c - 10, 65, PLATE - 4, c + 2, PAL.shipTimber);
  drawStrut(g, 64, PLATE - 14, c - 1, 64, PLATE - 6, c - 8, PAL.timberMid, 1);

  // Massive stepped brick hearth & twin-pot chimney stack (x = 142..166, z = c-6..c+10)
  fillBox(g, 142, 0, c - 6, 166, wainscotTop + 8, c + 10, PAL.brickRed);
  fillBox(g, 145, wainscotTop + 9, c - 5, 163, FLOOR2_Y + 18, c + 6, PAL.brickRed);
  fillBox(g, 148, FLOOR2_Y + 19, c - 4, 160, PLATE + 38, c + 4, PAL.brickDark);
  // Stone drip caps on chimney steps & crown
  fillBox(g, 141, wainscotTop + 8, c - 7, 167, wainscotTop + 9, c + 10, PAL.granite);
  fillBox(g, 144, FLOOR2_Y + 18, c - 6, 164, FLOOR2_Y + 19, c + 6, PAL.granite);
  fillBox(g, 147, PLATE + 38, c - 5, 161, PLATE + 40, c + 5, PAL.granite);
  // Twin terracotta chimney pots
  fillBox(g, 149, PLATE + 41, c - 2, 153, PLATE + 48, c + 2, PAL.brickRed);
  clearBox(g, 150, PLATE + 41, c - 1, 152, PLATE + 48, c + 1);
  fillBox(g, 155, PLATE + 41, c - 2, 159, PLATE + 48, c + 2, PAL.brickRed);
  clearBox(g, 156, PLATE + 41, c - 1, 158, PLATE + 48, c + 1);

  // Interior 1F Taproom Hearth Firebox (facing South into taproom)
  clearBox(g, 147, FLOOR1_Y + 1, c + 3, 161, FLOOR1_Y + 20, c + 10);
  fillBox(g, 145, FLOOR1_Y + 21, c + 2, 163, FLOOR1_Y + 23, c + 12, PAL.shipTimber);
  fillBox(g, 149, FLOOR1_Y + 1, c + 4, 159, FLOOR1_Y + 4, c + 8, PAL.hearthGlow, MAT_LAMP);

  // Coopered oak rainwater barrel (dry closed container shell, zero fake water) & copper downspout (x = 123, z = c-6)
  fillBox(g, 123, 12, c - 2, 124, PLATE - 2, c - 1, PAL.copperPatina, MAT_METAL);
  fillBox(g, 120, 2, c - 9, 127, 14, c - 2, PAL.caskOak);
  fillBox(g, 120, 5, c - 9, 127, 5, c - 2, PAL.ironForged, MAT_METAL);
  fillBox(g, 120, 11, c - 9, 127, 11, c - 2, PAL.ironForged, MAT_METAL);
  clearBox(g, 121, 5, c - 8, 126, 14, c - 3);

  // Rear 1F & 2F windows
  carveWindowZ(g, 102, FLOOR1_Y + 14, c, -1, 7, 16, PAL, rawPanes);
  carveWindowZ(g, 34, FLOOR2_Y + 14, c, -1, 7, 16, PAL, rawPanes);
  carveWindowZ(g, 102, FLOOR2_Y + 14, c, -1, 8, 16, PAL, rawPanes);

  /* ==========================================================================
   * 7. West (Left) Ale-Cask Delivery Platform, Barrel Skid Ramp & Cargo Door
   * ======================================================================== */
  // Elevated ale-cask delivery platform (x = 3..a-1, z = 42..68)
  fillBox(g, 3, 0, 42, a - 1, FLOOR1_Y, 68, PAL.slateDark);
  fillBox(g, 3, FLOOR1_Y, 42, a - 1, FLOOR1_Y, 68, PAL.deckPlank);
  // Sloped oak-and-iron barrel skid ramp (z = 69..85, y = FLOOR1_Y -> 1)
  for (let rz = 0; rz <= 16; rz += 1) {
    const ry = Math.max(1, Math.round(FLOOR1_Y - (rz * (FLOOR1_Y - 1)) / 16));
    fillBox(g, 4, 0, 69 + rz, a - 1, ry, 69 + rz, PAL.slateDark);
    fillBox(g, 4, ry, 69 + rz, a - 1, ry, 69 + rz, PAL.deckPlank);
  }
  // West double-leaf cargo portal (z = 46..64) & cantilevered slate cask-hoist hood
  carveArchPortalX(g, a, FLOOR1_Y + 1, 55, 9, 32, PAL);
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, a - 10 + r * 2, FLOOR1_Y + 35 + r, 43, a - 1, FLOOR1_Y + 35 + r, 67, PAL.roofDeep);
  }
  drawStrut(g, a - 1, FLOOR1_Y + 26, 45, a - 8, FLOOR1_Y + 35, 45, PAL.shipTimber, 1);
  drawStrut(g, a - 1, FLOOR1_Y + 26, 65, a - 8, FLOOR1_Y + 35, 65, PAL.shipTimber, 1);

  // West 1F & 2F windows
  carveWindowX(g, a, FLOOR1_Y + 14, 108, -1, 7, 16, PAL, rawPanes);
  carveWindowX(g, a, FLOOR1_Y + 14, 140, -1, 6, 16, PAL, rawPanes);
  carveWindowX(g, a, FLOOR2_Y + 14, 55, -1, 7, 16, PAL, rawPanes);
  carveWindowX(g, a, FLOOR2_Y + 14, 108, -1, 7, 16, PAL, rawPanes);
  carveWindowX(g, a, FLOOR2_Y + 14, 140, -1, 6, 16, PAL, rawPanes);

  /* ==========================================================================
   * 8. East Seaward Facade: Tier 1 Breakwater Pier Deck, Pergola, Mast &
   *    Tier 2 Cantilevered 2F Ocean-View Belvedere Terrace
   * ======================================================================== */
  // Tier 1: Breakwater stone piers (grounded to y = 0) & timber ale deck (x = b+1..242, z = 38..152)
  for (const px of [204, 222, 238]) {
    for (const pz of [42, 78, 114, 148]) {
      fillBox(g, px - 3, 0, pz - 3, px + 3, FLOOR1_Y - 2, pz + 3, PAL.wetStone);
    }
  }
  // Breakwater stone seawall skirting along outer edges
  fillBox(g, b + 1, 0, 38, 242, 4, 152, PAL.wetStone);
  // Heavy deck joist frame & weathered deck planks at FLOOR1_Y
  fillBox(g, b + 1, FLOOR1_Y - 2, 38, 242, FLOOR1_Y - 1, 152, PAL.shipTimber);
  fillBox(g, b + 1, FLOOR1_Y, 38, 242, FLOOR1_Y, 152, PAL.deckPlank);

  // Pier sea-balustrade around North, East, and South edges (y = FLOOR1_Y+1..FLOOR1_Y+15)
  fillBox(g, b + 1, FLOOR1_Y + 14, 38, 242, FLOOR1_Y + 15, 40, PAL.shipTimber);
  fillBox(g, b + 1, FLOOR1_Y + 14, 150, 242, FLOOR1_Y + 15, 152, PAL.shipTimber);
  fillBox(g, 240, FLOOR1_Y + 14, 38, 242, FLOOR1_Y + 15, 152, PAL.shipTimber);
  for (let bz = 42; bz <= 148; bz += 10) {
    fillBox(g, 240, FLOOR1_Y + 1, bz, 242, FLOOR1_Y + 14, bz + 1, PAL.timberMid);
  }
  for (let bx = b + 6; bx <= 238; bx += 10) {
    fillBox(g, bx, FLOOR1_Y + 1, 38, bx + 1, FLOOR1_Y + 14, 40, PAL.timberMid);
    fillBox(g, bx, FLOOR1_Y + 1, 150, bx + 1, FLOOR1_Y + 14, 152, PAL.timberMid);
  }

  // 4 Stout Ship-Timber Pergola Posts along East edge (x = 240) with overhead beams & gale struts
  const pergOuterY = FLOOR1_Y + 42;
  const pergInnerY = FLOOR1_Y + 47;
  for (const pz of [40, 76, 114, 150]) {
    fillBox(g, 239, FLOOR1_Y, pz - 1, 241, pergOuterY + 2, pz + 1, PAL.shipTimber);
    // Overhead rafter sloping gently down from main wall to outer post
    drawStrut(g, b, pergInnerY, pz, 240, pergOuterY, pz, PAL.timberMid, 1);
    // Gale knee-brace
    drawStrut(g, 239, pergOuterY - 12, pz, 228, pergOuterY + 1, pz, PAL.timberMid, 1);
  }
  // Longitudinal pergola beam
  fillBox(g, 239, pergOuterY, 39, 241, pergOuterY + 2, 151, PAL.shipTimber);

  // Arched 1F Terrace Portal (z = 87..105) + flanking lanterns & windows
  carveArchPortalX(g, b, FLOOR1_Y + 1, 96, 9, 34, PAL);
  stampHarborLantern(g, b + 1, FLOOR1_Y + 24, 83, 1, 0, PAL);
  stampHarborLantern(g, b + 1, FLOOR1_Y + 24, 109, 1, 0, PAL);
  carveWindowX(g, b, FLOOR1_Y + 14, 62, 1, 7, 16, PAL, rawPanes);
  carveWindowX(g, b, FLOOR1_Y + 14, 130, 1, 7, 16, PAL, rawPanes);

  // Tier 2: 2F Cantilevered Ocean-View Belvedere Terrace (x = b+1..216, z = 48..142)
  fillBox(g, b + 1, FLOOR2_Y - 2, 48, 216, FLOOR2_Y - 1, 142, PAL.shipTimber);
  fillBox(g, b + 1, FLOOR2_Y, 48, 216, FLOOR2_Y, 142, PAL.deckPlank);
  // Granite corbels & raking timber struts supporting cantilevered terrace
  for (const bz of [52, 76, 114, 138]) {
    fillBox(g, b + 1, FLOOR2_Y - 8, bz - 2, b + 6, FLOOR2_Y - 2, bz + 2, PAL.corbel);
    drawStrut(g, b + 1, FLOOR2_Y - 16, bz, 214, FLOOR2_Y - 2, bz, PAL.shipTimber, 1);
  }
  // Belvedere wave-guard parapet railing
  fillBox(g, b + 1, FLOOR2_Y + 13, 48, 216, FLOOR2_Y + 15, 50, PAL.shipTimber);
  fillBox(g, b + 1, FLOOR2_Y + 13, 140, 216, FLOOR2_Y + 15, 142, PAL.shipTimber);
  fillBox(g, 214, FLOOR2_Y + 13, 48, 216, FLOOR2_Y + 15, 142, PAL.shipTimber);
  for (let bz = 52; bz <= 138; bz += 10) {
    fillBox(g, 214, FLOOR2_Y + 1, bz, 216, FLOOR2_Y + 13, bz + 1, PAL.timberMid);
  }
  // 2F Arched Belvedere Portal (z = 88..102) & 2F sea-view picture windows
  carveArchPortalX(g, b, FLOOR2_Y + 1, 95, 7, 34, PAL);
  stampHarborLantern(g, b + 1, FLOOR2_Y + 24, 83, 1, 0, PAL);
  carveWindowX(g, b, FLOOR2_Y + 14, 64, 1, 7, 16, PAL, rawPanes, { shutters: false });
  carveWindowX(g, b, FLOOR2_Y + 14, 126, 1, 7, 16, PAL, rawPanes, { shutters: false });

  // Tall SE Harbor Signal & Wind-Pennant Mast (x = 240, z = 150)
  fillBox(g, 239, pergOuterY + 2, 149, 241, FLOOR1_Y + 88, 151, PAL.shipTimber);
  fillBox(g, 239, FLOOR1_Y + 88, 149, 241, FLOOR1_Y + 91, 151, PAL.brassWarm, MAT_METAL);
  fillBox(g, 239, FLOOR1_Y + 76, 144, 241, FLOOR1_Y + 77, 156, PAL.shipTimber);
  drawStrut(g, 240, FLOOR1_Y + 74, 149, 240, pergOuterY + 2, 136, PAL.ironForged, 0, MAT_METAL);
  drawStrut(g, 240, FLOOR1_Y + 74, 150, 224, pergOuterY + 2, 150, PAL.ironForged, 0, MAT_METAL);

  /* ==========================================================================
   * 9. Interior 1F Taproom Bar Counter & Ale Casks (Outside All Circulation)
   * ======================================================================== */
  // L-shaped oak bar counter in NE taproom bay (x = 144..178, z = 36..50)
  fillBox(g, 144, FLOOR1_Y + 1, 46, 178, FLOOR1_Y + 14, 50, PAL.cargoWood);
  fillBox(g, 143, FLOOR1_Y + 15, 45, 179, FLOOR1_Y + 16, 51, PAL.oakLight);
  fillBox(g, 144, FLOOR1_Y + 1, 36, 148, FLOOR1_Y + 14, 46, PAL.cargoWood);
  fillBox(g, 143, FLOOR1_Y + 15, 35, 149, FLOOR1_Y + 16, 46, PAL.oakLight);
  // Row of ale casks behind bar counter
  for (const cx of [156, 165, 174]) {
    fillBox(g, cx - 3, FLOOR1_Y + 1, 24, cx + 3, FLOOR1_Y + 11, 30, PAL.caskOak);
    fillBox(g, cx - 3, FLOOR1_Y + 4, 24, cx + 3, FLOOR1_Y + 4, 30, PAL.ironForged, MAT_METAL);
    fillBox(g, cx - 3, FLOOR1_Y + 8, 24, cx + 3, FLOOR1_Y + 8, 30, PAL.ironForged, MAT_METAL);
  }

  /* ==========================================================================
   * 10. Final Clearance Enforcement, Ground Pruning & Exact Bounds Alignment
   * ======================================================================== */
  // Re-assert clear portals and stair corridor
  clearBox(g, mid - 15, FLOOR1_Y + 1, d - 5, mid + 15, FLOOR1_Y + 36, d + 2);
  clearBox(g, b - 5, FLOOR1_Y + 1, 87, b + 2, FLOOR1_Y + 30, 105);
  clearBox(g, b - 5, FLOOR2_Y + 1, 88, b + 2, FLOOR2_Y + 30, 102);
  clearBox(g, a - 2, FLOOR1_Y + 1, 46, a + 5, FLOOR1_Y + 28, 64);
  clearBox(g, 55, FLOOR1_Y + 1, c - 2, 73, FLOOR1_Y + 28, c + 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );

  const sailRot = [1.5708, -0.1107, 1.5708];
  const sailCenterX = (b + 3 + 240) * 0.5;
  const sailCenterY = (pergInnerY + 1 + pergOuterY + 1) * 0.5;

  const rawCloths = [
    { gx: sailCenterX, gy: sailCenterY, gz: 58.5, rot: sailRot, size: [2.15, 2.83], tint: 0xb53c2e, pin: 'top', amp: 0.07 },
    { gx: sailCenterX, gy: sailCenterY, gz: 95.0, rot: sailRot, size: [2.10, 2.83], tint: 0x2a5c78, pin: 'top', amp: 0.07 },
    { gx: sailCenterX, gy: sailCenterY, gz: 131.5, rot: sailRot, size: [2.15, 2.83], tint: 0xb53c2e, pin: 'top', amp: 0.07 },
    { gx: 48.0, gy: FLOOR1_Y + 36.2, gz: d + 5.8, rot: [-0.82, 0, 0], size: [3.30, 0.52], tint: 0xb53c2e, pin: 'top', amp: 0.05 },
    { gx: 183.0, gy: FLOOR2_Y + 13.0, gz: d + 7.5, rot: [0, 1.5708, -0.09], size: [0.52, 1.76], tint: 0x2a5c78, pin: 'top', amp: 0.08 },
    { gx: 229.0, gy: FLOOR1_Y + 83.5, gz: 150.0, rot: [0, 3.1416, 0], size: [1.24, 0.34], tint: 0xd8a848, pin: 'left', amp: 0.11 },
  ];

  const clothParts = Object.freeze(
    rawCloths.map((cp, idx) =>
      Object.freeze({
        position: toLocal(cp.gx, cp.gy, cp.gz),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amp,
        phase: Number((idx * 0.73).toFixed(2)),
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.125,10.125,11.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.629,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.112,0,0],"yaw":0,"sizeM":[0.99,4.25,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.629,0,0],"yaw":0,"sizeM":[0.99,4.25,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.05,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.112,"z":0,"hx":3.3505,"hz":4.65,"floorY":0,"ceiling":3.87},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":3.3705,"z":-2.149,"hx":3.092,"hz":2.501,"floorY":0,"ceiling":3.87},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":3.3705,"z":2.521,"hx":3.092,"hz":2.129,"floorY":0,"ceiling":3.87},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.112,"z":0,"hx":3.3505,"hz":4.65,"floorY":4.05,"ceiling":3.87},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":3.3705,"z":0,"hx":3.092,"hz":4.65,"floorY":4.05,"ceiling":3.87}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.1017,0,-2.149],[1.5153,0,-2.149]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[3.3705,0,-0.6484],[3.3705,0,1.2436]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.1017,4.05,0],[1.5153,4.05,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.112,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[3.3705,0,-2.149]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[3.3705,0,2.521]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.112,4.05,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[3.3705,4.05,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.05,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.629,"z":0,"hx":2.8335,"hz":4.65,"floorY":0,"ceiling":3.87},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.8535,"z":-2.521,"hx":3.609,"hz":2.129,"floorY":0,"ceiling":3.87},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.8535,"z":2.149,"hx":3.609,"hz":2.501,"floorY":0,"ceiling":3.87},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.629,"z":0,"hx":2.8335,"hz":4.65,"floorY":4.05,"ceiling":3.87},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.8535,"z":0,"hx":3.609,"hz":4.65,"floorY":4.05,"ceiling":3.87}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.9289,0,-2.521],[0.6881,0,-2.521]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.8535,0,-1.2436],[2.8535,0,0.6484]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.9289,4.05,0],[0.6881,4.05,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.629,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.8535,0,-2.521]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.8535,0,2.149]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.629,4.05,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.8535,4.05,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5816,"y":0,"z":-0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5816,"y":0,"z":-0.8578},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5816,"y":0,"z":-0.1078},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5816,"y":0,"z":1.2647},"yaw":3.1416},"contactLocal":{"position":{"x":1.5816,"y":0,"z":0.5147},"yaw":3.1416},"exitLocal":{"position":{"x":1.5816,"y":0,"z":1.2647},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.5816,"y":0,"z":-0.3294},"yaw":3.1416},"contactLocal":{"position":{"x":1.5816,"y":0,"z":-1.0294},"yaw":3.1416},"exitLocal":{"position":{"x":1.5816,"y":0,"z":-0.3294},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.5688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.5816,0,-0.8578],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.5816,0,0.5147]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.5816,0,-1.0294],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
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
