/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_market_depot_t2.js
 * LA18 Seat 8 Dedicated Mastercraft Architecture Module:
 * `c7_town_market_depot_t2` (Caravan Freight Unloading Yard / 领地城镇商会货栈二阶)
 *
 * Signature Tier-2 Prosperous Guild Freight Depot and Counting-House Architecture:
 *  1. Grounded Cut-Bluestone Plinth & Elevated Freight Unloading Dock: 16-cell (-1.00m) solid
 *     bluestone foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), wagon-height stone unloading platform along the Front facade, timber
 *     hand-cart ramp, stone entry steps, and stacked cargo crates, burlap sacks, and ale casks.
 *  2. Wide-Span Arched Freight Portal & Cantilevered Gable Hoist Beam: passable 2.50m vaulted
 *     cargo archway with 3D bluestone voussoirs, open iron-strapped oak warehouse doors, and an
 *     upper front-facing gable hoist dormer carrying a 6-connected cantilevered oak beam with a
 *     forged-iron and bronze pulley wheel (`kineticParts`) lifting a bound freight crate.
 *  3. East Counting-House Wing, Trade Counter Porch & Hollow-Flue Stove Chimney: exterior guild
 *     weigh-in counter under a timber porch roof, West covered merchant stall arcade, and a brick
 *     counting-house hearth chimney with a true continuous unobstructed hollow smoke flue rising
 *     from the 1F ledger room hearth straight out the open chimney crown at +9.875m.
 *  4. Four-Facade True 3D Relief & Passable Two-Story Warehouse Interior: four-way jettied 2F
 *     half-timber dry-goods loft on carved oak corbels, rear freight porch and roof dormers,
 *     deeply recessed shuttered depot windows (`glassPanes`), striped merchant guild banners and
 *     stall awnings (`clothParts`), and a solid interior oak staircase connecting the 1F freight
 *     unloading hall and counting house to the 2F dry-goods storage loft.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_market_depot_t2';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid bluestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 224;
const DIM_Y = 180;
const DIM_Z = 180;

const PLAN_A = 34;
const PLAN_B = 182;
const PLAN_C = 32;
const PLAN_D = 136;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 84

const PLATFORM_Y = 22; // +0.375m raised bluestone freight unloading dock & 1F depot floor
const FLOOR2_Y = 74; // +3.625m 2F dry-goods loft deck
const PLATE_Y = 118; // +6.375m eave plate
const RIDGE_Y = 154; // +8.625m main gable roof ridge
const CHIMNEY_TOP_Y = 174; // +9.875m counting-house brick chimney crown

// East-rear counting-house warming hearth & chimney with continuous hollow flue
const CHIM = Object.freeze({
  cx: 186,
  cz: 46,
  flueHalf: 2, // 5x5 unobstructed hollow smoke bore
});

// Tier-2 Prosperous Masonry & Half-Timber palette (aligned with townVoxelEngine.js Tier 2)
const PAL = Object.freeze({
  plinthA: 0x5d646e,
  plinthB: 0x4b5159,
  plinthTrim: 0x7a828f,
  cobbleA: 0x6e7175,
  cobbleB: 0x5b5e63,
  wallPrimary: 0xdcd4c4,
  wallSecondary: 0xb8b0a0,
  wallQuoin: 0x767d87,
  timberDark: 0x4a3423,
  timberLight: 0x6e4f37,
  crateWood: paint('timber', 0x8a6646),
  sackCloth: paint('silk', 0xc2b092),
  roofMain: 0x8c4734,
  roofAlt: 0x733828,
  roofWeather: 0x495866,
  roofRidge: paint('tile', 0x454e59),
  chimneyBrick: 0x824a3a,
  chimneyBrickAlt: 0x6b3a2d,
  shutterHex: paint('timber', 0x3b596e),
  awningA: 0x3f647a,
  awningB: 0xe3dccb,
  metalIron: 0x3d434d,
  metalBronze: paint('metal', 0xb88f46),
  windowGlow: 0xffca73,
  hearthGlow: 0xff621f,
});

function toGridLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toGridLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toGridLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 726,
  name: '行商卸货坪',
  nameEn: 'Caravan Freight Unloading Yard',
  buildingRole: 'territory_market_depot_t2',
  upgradeLineId: 'market_district',
  tier: 2,
  stories: 2,
  doorClearWidthM: 2.5,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toGridLocalX(CHIM.cx),
    centerZ: toGridLocalZ(CHIM.cz),
    intakeY: toGridLocalY(26),
    exhaustY: toGridLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: +((CHIM.flueHalf * 2 + 1) * VS).toFixed(4),
  }),
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.75]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 4),
    maxX: toGridLocalX(PLAN_B - 4),
    minZ: toGridLocalZ(PLAN_C + 4),
    maxZ: toGridLocalZ(PLAN_D - 4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'freight_unloading_hall_1f',
      name: '一层装卸货仓大厅',
      floor: 1,
      floorY: toGridLocalY(PLATFORM_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_MID + 28),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'wide_through_freight_aisle',
        'stacked_crate_and_cask_racks',
        'interior_oak_staircase',
      ]),
    }),
    Object.freeze({
      id: 'merchant_counting_house_1f',
      name: '一层商会账房',
      floor: 1,
      floorY: toGridLocalY(PLATFORM_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_MID + 28),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'merchant_ledger_desk_and_scale',
        'iron_bound_treasury_chest',
        'warming_hearth_hollow_flue',
      ]),
    }),
    Object.freeze({
      id: 'dry_goods_storage_loft_2f',
      name: '二层干货货阁',
      floor: 2,
      floorY: toGridLocalY(FLOOR2_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'front_hoist_loading_bay',
        'cloth_bale_and_sack_stacks',
        'stairwell_balustrade',
      ]),
    }),
  ]),
});

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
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

function ashlarTone(x, y, z, base, alt, trim) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 29 + block * 13) & 7;
  if (h === 0) return trim;
  if (h < 4) return base;
  return alt;
}

function brickTone(x, y, z) {
  const course = Math.floor(y / 3);
  const block = Math.floor((x + z + (course % 2) * 3) / 6);
  const h = (course * 17 + block * 11) & 3;
  return h === 0 ? PAL.chimneyBrickAlt : PAL.chimneyBrick;
}

function roofTileTone(x, y, z) {
  if (y % 4 === 0) return PAL.roofAlt;
  if ((x + z) % 7 === 0) return PAL.roofWeather;
  return PAL.roofMain;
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

function buildFoundationAndLoadingDock(g) {
  // 1. Deep grounded cut-bluestone foundation skirt (y = 0 .. GRADE) across main depot, side wings, and front apron
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = PLAN_C - 12; z <= PLAN_D + 28; z += 1) {
      for (let x = PLAN_A - 16; x <= PLAN_B + 22; x += 1) {
        const isCobble = y === GRADE && (z > PLAN_D + 16 || z < PLAN_C - 3 || x < PLAN_A - 12 || x > PLAN_B + 18);
        const col = isCobble
          ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col, isCobble ? 'stone' : 'ashlar');
      }
    }
  }

  // 2. Elevated bluestone unloading dock & 1F depot floor slab (y = GRADE + 1 .. PLATFORM_Y)
  for (let y = GRADE + 1; y <= PLATFORM_Y; y += 1) {
    for (let z = PLAN_C - 4; z <= PLAN_D + 16; z += 1) {
      for (let x = PLAN_A - 4; x <= PLAN_B + 18; x += 1) {
        const isTop = y === PLATFORM_Y;
        const col = isTop
          ? ((Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0 ? PAL.plinthTrim : PAL.cobbleA)
          : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Heavy oak dock bumper rail along the front edge of the loading platform
  box(g, PLAN_A - 4, PLAN_B + 4, PLATFORM_Y - 2, PLATFORM_Y, PLAN_D + 16, PLAN_D + 17, PAL.timberDark, 'timber');

  // Front-West sloped timber hand-cart ramp rising from GRADE to PLATFORM_Y (x = 46..72, z = PLAN_D + 17 .. PLAN_D + 27)
  for (let step = 0; step < 10; step += 1) {
    const ry = PLATFORM_Y - Math.floor((step / 10) * (PLATFORM_Y - GRADE));
    box(g, 46, 72, GRADE + 1, ry, PLAN_D + 17 + step, PLAN_D + 17 + step, step % 2 === 0 ? PAL.timberLight : PAL.timberDark, 'timber');
  }
  // Ramp side guard curbs
  box(g, 45, 46, GRADE + 1, PLATFORM_Y + 1, PLAN_D + 17, PLAN_D + 26, PAL.timberDark, 'timber');
  box(g, 72, 73, GRADE + 1, PLATFORM_Y + 1, PLAN_D + 17, PLAN_D + 26, PAL.timberDark, 'timber');

  // Front-East broad cut-stone loading steps (x = 144..170, z = PLAN_D + 17 .. PLAN_D + 24)
  for (let s = 0; s < 3; s += 1) {
    const sy = PLATFORM_Y - s * 2;
    box(g, 144, 170, GRADE + 1, sy, PLAN_D + 17 + s * 3, PLAN_D + 19 + s * 3, s === 0 ? PAL.plinthTrim : PAL.plinthA, 'ashlar');
  }

  // Front dock cargo props: wooden crates, burlap grain sacks, banded ale casks & timber hand-cart
  box(g, PLAN_A + 4, PLAN_A + 14, PLATFORM_Y + 1, PLATFORM_Y + 10, PLAN_D + 4, PLAN_D + 13, PAL.crateWood, 'timber');
  box(g, PLAN_A + 16, PLAN_A + 25, PLATFORM_Y + 1, PLATFORM_Y + 8, PLAN_D + 5, PLAN_D + 12, PAL.sackCloth, 'fabric');
  box(g, PLAN_A + 6, PLAN_A + 13, PLATFORM_Y + 11, PLATFORM_Y + 17, PLAN_D + 5, PLAN_D + 11, PAL.crateWood, 'timber');
  // Hand-cart parked by the East dock steps
  box(g, PLAN_B - 24, PLAN_B - 10, PLATFORM_Y + 3, PLATFORM_Y + 7, PLAN_D + 5, PLAN_D + 13, PAL.timberLight, 'timber');
  box(g, PLAN_B - 20, PLAN_B - 14, PLATFORM_Y + 1, PLATFORM_Y + 5, PLAN_D + 4, PLAN_D + 5, PAL.metalIron, MAT_METAL);
  box(g, PLAN_B - 20, PLAN_B - 14, PLATFORM_Y + 1, PLATFORM_Y + 5, PLAN_D + 13, PLAN_D + 14, PAL.metalIron, MAT_METAL);
  box(g, PLAN_B - 10, PLAN_B - 2, PLATFORM_Y + 5, PLATFORM_Y + 6, PLAN_D + 6, PLAN_D + 7, PAL.timberDark, 'timber');
  box(g, PLAN_B - 10, PLAN_B - 2, PLATFORM_Y + 5, PLATFORM_Y + 6, PLAN_D + 11, PLAN_D + 12, PAL.timberDark, 'timber');

  // Dressed bluestone plinth belt & chamfered coping around main depot walls
  box(g, PLAN_A - 3, PLAN_B + 3, PLATFORM_Y, PLATFORM_Y + 12, PLAN_C - 3, PLAN_C + 2, PAL.plinthA, 'ashlar');
  box(g, PLAN_A - 3, PLAN_B + 3, PLATFORM_Y, PLATFORM_Y + 12, PLAN_D - 2, PLAN_D + 3, PAL.plinthA, 'ashlar');
  box(g, PLAN_A - 3, PLAN_A + 2, PLATFORM_Y, PLATFORM_Y + 12, PLAN_C - 3, PLAN_D + 3, PAL.plinthA, 'ashlar');
  box(g, PLAN_B - 2, PLAN_B + 3, PLATFORM_Y, PLATFORM_Y + 12, PLAN_C - 3, PLAN_D + 3, PAL.plinthA, 'ashlar');
  box(g, PLAN_A - 4, PLAN_B + 4, PLATFORM_Y + 12, PLATFORM_Y + 14, PLAN_C - 4, PLAN_C + 1, PAL.plinthTrim, 'ashlar');
  box(g, PLAN_A - 4, PLAN_B + 4, PLATFORM_Y + 12, PLATFORM_Y + 14, PLAN_D - 1, PLAN_D + 4, PAL.plinthTrim, 'ashlar');
  box(g, PLAN_A - 4, PLAN_A + 1, PLATFORM_Y + 12, PLATFORM_Y + 14, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim, 'ashlar');
  box(g, PLAN_B - 1, PLAN_B + 4, PLATFORM_Y + 12, PLATFORM_Y + 14, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim, 'ashlar');
}

function buildDepotShellAndSideWings(g, clothRaw) {
  // 1F Stone & Lime Plaster Warehouse Walls (y = PLATFORM_Y + 14 .. FLOOR2_Y)
  for (let y = PLATFORM_Y + 14; y <= FLOOR2_Y; y += 1) {
    const isTimberBelt = y === PLATFORM_Y + 15 || y === FLOOR2_Y - 1;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const isQuoin = x <= PLAN_A + 4 || x >= PLAN_B - 4;
      const base = isQuoin ? PAL.wallQuoin : isTimberBelt ? PAL.timberDark : PAL.wallPrimary;
      const m1 = isQuoin ? 'ashlar' : isTimberBelt ? 'timber' : 'plaster';
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, PLAN_C + t, t === 0 ? base : PAL.wallSecondary, t === 0 ? m1 : 'plaster');
        g.set(x, y, PLAN_D - t, t === 0 ? base : PAL.wallSecondary, t === 0 ? m1 : 'plaster');
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const isQuoin = z <= PLAN_C + 4 || z >= PLAN_D - 4;
      const base = isQuoin ? PAL.wallQuoin : isTimberBelt ? PAL.timberDark : PAL.wallPrimary;
      const m2 = isQuoin ? 'ashlar' : isTimberBelt ? 'timber' : 'plaster';
      for (let t = 0; t < 5; t += 1) {
        g.set(PLAN_A + t, y, z, t === 0 ? base : PAL.wallSecondary, t === 0 ? m2 : 'plaster');
        g.set(PLAN_B - t, y, z, t === 0 ? base : PAL.wallSecondary, t === 0 ? m2 : 'plaster');
      }
    }
  }

  // 2F 4-Way Jettied Overhang Timber Deck & Carved Oak Corbels
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark, 'timber');
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? PAL.timberDark : PAL.timberLight, 'timber');
    }
  }

  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, x - 1, x + 1, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, zBase, zBase + side * proj, PAL.timberDark, 'timber');
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, xBase, xBase + side * proj, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, z - 1, z + 1, PAL.timberDark, 'timber');
      }
    }
  }

  // 2F Half-Timbered Dry-Goods Loft Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 22 || y === FLOOR2_Y + 23 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 18) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isBrace = y > FLOOR2_Y + 23 && y < PLATE_Y - 2 && Math.abs(((x - jA) % 18) - Math.floor((y - FLOOR2_Y - 23) * 0.7)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      const m3 = (isRail || isPost || isBrace) ? 'timber' : 'plaster';
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary, t === 0 ? m3 : 'plaster');
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary, t === 0 ? m3 : 'plaster');
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isBrace = y > FLOOR2_Y + 23 && y < PLATE_Y - 2 && Math.abs(((z - jC) % 16) - Math.floor((y - FLOOR2_Y - 23) * 0.7)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      const m4 = (isRail || isPost || isBrace) ? 'timber' : 'plaster';
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary, t === 0 ? m4 : 'plaster');
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary, t === 0 ? m4 : 'plaster');
      }
    }
  }

  // Clear interior air volumes for 1F freight hall/counting house & 2F loft
  clearBox(g, PLAN_A + 5, PLAN_B - 5, PLATFORM_Y + 1, FLOOR2_Y - 4, PLAN_C + 5, PLAN_D - 5);
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Heavy 1F interior oak ceiling joists
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    box(g, PLAN_A + 5, PLAN_B - 5, FLOOR2_Y - 5, FLOOR2_Y - 3, z - 1, z + 1, PAL.timberDark, 'timber');
  }

  // East (+X) Merchant Reception & Weigh-In Trade Counter Porch (x = PLAN_B .. PLAN_B + 18, z = 62 .. 128)
  const ex1 = PLAN_B + 16;
  for (const pz of [66, 96, 126]) {
    box(g, ex1 - 2, ex1 + 1, PLATFORM_Y + 1, FLOOR2_Y - 12, pz - 2, pz + 2, PAL.timberDark, 'timber');
    box(g, ex1 - 3, ex1 + 2, PLATFORM_Y + 1, PLATFORM_Y + 6, pz - 3, pz + 3, PAL.plinthTrim, 'ashlar');
  }
  // Sloped terracotta-and-slate porch roof over East trade counter
  for (let step = 0; step <= 19; step += 1) {
    const ry = FLOOR2_Y - 2 - Math.floor(step * 0.58);
    box(g, PLAN_B + step, PLAN_B + step, ry, ry + 1, 62, 130, roofTileTone(PLAN_B + step, ry, 96), 'tile');
  }
  // Exterior oak merchant counter & brass weigh-in scale
  box(g, PLAN_B + 6, PLAN_B + 13, PLATFORM_Y + 1, PLATFORM_Y + 13, 74, 118, PAL.timberDark, 'timber');
  box(g, PLAN_B + 5, PLAN_B + 14, PLATFORM_Y + 13, PLATFORM_Y + 15, 72, 120, PAL.timberLight, 'timber');
  // Hanging brass merchant balance scale
  box(g, PLAN_B + 9, PLAN_B + 10, PLATFORM_Y + 15, PLATFORM_Y + 23, 94, 96, PAL.metalBronze, MAT_METAL);
  box(g, PLAN_B + 9, PLAN_B + 10, PLATFORM_Y + 21, PLATFORM_Y + 22, 88, 102, PAL.metalBronze, MAT_METAL);

  // West (-X) Covered Merchant Trade-Stall Arcade (x = PLAN_A - 14 .. PLAN_A, z = 54 .. 116)
  const wx0 = PLAN_A - 12;
  for (const pz of [56, 86, 114]) {
    box(g, wx0 - 1, wx0 + 2, GRADE + 1, FLOOR2_Y - 12, pz - 2, pz + 2, PAL.timberDark, 'timber');
    box(g, wx0 - 2, wx0 + 3, GRADE + 1, GRADE + 6, pz - 3, pz + 3, PAL.plinthTrim, 'ashlar');
  }
  for (let step = 0; step <= 16; step += 1) {
    const ry = FLOOR2_Y - 2 - Math.floor(step * 0.62);
    box(g, PLAN_A - step, PLAN_A - step, ry, ry + 1, 52, 118, roofTileTone(PLAN_A - step, ry, 84), 'tile');
  }
  // West trade stall counters loaded with crates & cloth bolts
  box(g, PLAN_A - 9, PLAN_A - 2, GRADE + 1, GRADE + 13, 62, 108, PAL.timberDark, 'timber');
  box(g, PLAN_A - 10, PLAN_A - 1, GRADE + 13, GRADE + 14, 60, 110, PAL.timberLight, 'timber');
  box(g, PLAN_A - 8, PLAN_A - 3, GRADE + 15, GRADE + 20, 66, 78, PAL.sackCloth, 'fabric');
  box(g, PLAN_A - 8, PLAN_A - 3, GRADE + 15, GRADE + 21, 90, 102, PAL.crateWood, 'timber');

  // Striped stall weather awnings (`clothParts`) hanging from East & West porch eaves
  clothRaw.push({ gx: ex1 + 2, gy: FLOOR2_Y - 16, gz: 96, rot: [0, Math.PI * 0.5, 0], size: [3.2, 0.75], tint: PAL.awningA });
  clothRaw.push({ gx: wx0 - 2, gy: FLOOR2_Y - 16, gz: 84, rot: [0, -Math.PI * 0.5, 0], size: [0.70, 0.75], tint: PAL.awningB });
}

function buildCountingHouseChimneyWithHollowFlue(g) {
  // Battered stone & red-brick counting-house chimney at East-Rear (CHIM.cx = 186, CHIM.cz = 46)
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  for (let y = 0; y <= 62; y += 1) {
    const half = y < 28 ? 9 : y < 48 ? 8 : 7;
    const isStepCap = y === 28 || y === 48 || y === 62;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        g.set(x, y, z, isStepCap ? PAL.plinthTrim : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim), 'ashlar');
      }
    }
  }
  for (let y = 63; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < 126 ? 6 : y < 168 ? 5 : 6; // corbel crown
    const isBand = y === 92 || y === 126 || y === 152;
    const isCrown = y >= CHIMNEY_TOP_Y - 3;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const onOuter = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        if (isBand && onOuter) {
          g.set(x, y, z, PAL.metalIron, MAT_METAL);
        } else if (isCrown && onOuter) {
          g.set(x, y, z, y === CHIMNEY_TOP_Y ? PAL.plinthTrim : PAL.chimneyBrickAlt, y === CHIMNEY_TOP_Y ? 'ashlar' : 'tile');
        } else {
          g.set(x, y, z, brickTone(x, y, z), 'tile');
        }
      }
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE from 1F counting-house hearth (y = 26) out open crown (y = CHIMNEY_TOP_Y)
  clearBox(g, cx - CHIM.flueHalf, cx + CHIM.flueHalf, 26, CHIMNEY_TOP_Y + 2, cz - CHIM.flueHalf, cz + CHIM.flueHalf);

  // Interior hearth firebox opening into 1F counting house (West side of chimney stack)
  clearBox(g, PLAN_B - 8, cx + 1, PLATFORM_Y + 2, PLATFORM_Y + 18, cz - 5, cz + 5);
  box(g, cx - 3, cx + 2, PLATFORM_Y + 2, PLATFORM_Y + 5, cz - 3, cz + 3, PAL.hearthGlow, MAT_LAMP);
  box(g, PLAN_B - 9, PLAN_B - 4, PLATFORM_Y + 19, PLATFORM_Y + 21, cz - 7, cz + 7, PAL.timberDark, 'timber');
}

function buildRoofAndFrontGableHoist(g, glassRaw, kineticRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const eaveA = jA - 7;
  const eaveB = jB + 7;
  const eaveC = jC - 7;
  const eaveD = jD + 7;

  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    for (let x = eaveA; x <= eaveB; x += 1) {
      if (x >= CHIM.cx - 7 && x <= CHIM.cx + 7 && z >= CHIM.cz - 7 && z <= CHIM.cz + 7) continue;
      for (let t = 0; t < 3; t += 1) {
        const y = roofY - t;
        g.set(x, y, z, t === 0 ? roofTileTone(x, y, z) : PAL.timberDark, t === 0 ? 'tile' : 'timber');
      }
    }
    if (z >= jC && z <= jD) {
      for (let y = PLATE_Y + 1; y < roofY - 1; y += 1) {
        const isPost = Math.abs((z - PLAN_ZMID) % 14) <= 1;
        const isCollar = y === PLATE_Y + 14 || y === PLATE_Y + 15;
        const col = isPost || isCollar ? PAL.timberDark : PAL.wallPrimary;
        const m5 = (isPost || isCollar) ? 'timber' : 'plaster';
        for (let t = 0; t < 3; t += 1) {
          g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary, t === 0 ? m5 : 'plaster');
          g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary, t === 0 ? m5 : 'plaster');
        }
      }
    }
  }
  box(g, eaveA - 1, eaveB + 1, RIDGE_Y, RIDGE_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge, 'tile');
  for (const fx of [eaveA, eaveB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y + 3, RIDGE_Y + 9, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalIron, MAT_METAL);
  }

  // Front (+Z) Projecting Gable Hoist Dormer (x = PLAN_MID - 20 .. PLAN_MID + 20, z = jD - 2 .. jD + 8, y = PLATE_Y - 2 .. RIDGE_Y - 2)
  const hPeakY = RIDGE_Y - 2;
  for (let dx = -20; dx <= 20; dx += 1) {
    const gy = hPeakY - Math.round(Math.abs(dx) * 0.72);
    for (let y = PLATE_Y - 2; y < gy; y += 1) {
      const isTimber = Math.abs(dx) >= 18 || Math.abs(dx) % 10 <= 1 || y === PLATE_Y - 1;
      const col = isTimber ? PAL.timberDark : PAL.wallPrimary;
      box(g, PLAN_MID + dx, PLAN_MID + dx, y, y, jD - 14, jD + 2, col, isTimber ? 'timber' : 'plaster');
    }
    // Overhanging gable roof hood sheltering the cantilevered hoist beam
    for (let z = jD - 16; z <= jD + 22; z += 1) {
      g.set(PLAN_MID + dx, gy, z, roofTileTone(PLAN_MID + dx, gy, z), 'tile');
      g.set(PLAN_MID + dx, gy - 1, z, PAL.timberDark, 'timber');
    }
  }
  box(g, PLAN_MID - 1, PLAN_MID + 1, hPeakY, hPeakY + 2, jD - 16, jD + 23, PAL.roofRidge, 'tile');

  // 2F Loft Freight Loading Archway directly below the hoist dormer
  clearBox(g, PLAN_MID - 12, PLAN_MID + 12, FLOOR2_Y + 1, FLOOR2_Y + 32, jD - 6, jD + 4);
  box(g, PLAN_MID - 14, PLAN_MID - 12, FLOOR2_Y + 1, FLOOR2_Y + 33, jD - 1, jD + 2, PAL.timberDark, 'timber');
  box(g, PLAN_MID + 12, PLAN_MID + 14, FLOOR2_Y + 1, FLOOR2_Y + 33, jD - 1, jD + 2, PAL.timberDark, 'timber');
  // Open loft double shutters swung outward
  box(g, PLAN_MID - 22, PLAN_MID - 14, FLOOR2_Y + 2, FLOOR2_Y + 31, jD + 1, jD + 3, PAL.shutterHex, 'timber');
  box(g, PLAN_MID + 14, PLAN_MID + 22, FLOOR2_Y + 2, FLOOR2_Y + 31, jD + 1, jD + 3, PAL.shutterHex, 'timber');

  // 100% 6-Connected Cantilevered Oak Hoist Beam + Brass/Iron Pulley Wheel (`kineticParts`) + Suspended Cargo Crate
  const beamY = hPeakY - 10;
  box(g, PLAN_MID - 3, PLAN_MID + 3, beamY, beamY + 4, jD - 6, jD + 24, PAL.timberDark, 'timber');
  box(g, PLAN_MID - 4, PLAN_MID + 4, beamY - 1, beamY, jD + 2, jD + 24, PAL.metalIron, MAT_METAL);
  // Diagonal knee brace supporting hoist beam from below
  for (let k = 0; k < 12; k += 1) {
    box(g, PLAN_MID - 2, PLAN_MID + 2, beamY - 12 + k, beamY - 10 + k, jD + 2 + k, jD + 4 + k, PAL.timberDark, 'timber');
  }
  // Pulley wheel mounted at beam tip (`z = jD + 20`)
  const pulZ = jD + 20;
  box(g, PLAN_MID - 2, PLAN_MID + 2, beamY - 7, beamY - 1, pulZ - 3, pulZ + 3, PAL.metalBronze, MAT_METAL);
  box(g, PLAN_MID - 4, PLAN_MID + 4, beamY - 5, beamY - 3, pulZ - 1, pulZ + 1, PAL.metalIron, MAT_METAL);
  kineticRaw.push({
    id: 'depot_gable_hoist_pulley',
    gx: PLAN_MID,
    gy: beamY - 4,
    gz: pulZ,
    axis: 'x',
    kind: 'pulley_wheel',
    speed: 1.0,
    radius: 3.5 * VS,
  });
  // Thick hoist rope descending to a suspended banded freight crate (100% 6-connected)
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 4, beamY - 7, pulZ - 1, pulZ + 1, PAL.sackCloth, 'fabric');
  box(g, PLAN_MID - 7, PLAN_MID + 7, FLOOR2_Y - 8, FLOOR2_Y + 4, pulZ - 6, pulZ + 6, PAL.crateWood, 'timber');
  box(g, PLAN_MID - 8, PLAN_MID + 8, FLOOR2_Y - 3, FLOOR2_Y - 2, pulZ - 7, pulZ + 7, PAL.metalIron, MAT_METAL);

  // Twin Rear (-Z) Pitched Roof Dormer Windows
  for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
    const yBase = PLATE_Y + 4;
    const yTop = PLATE_Y + 20;
    const faceZ = jC + 2;
    const innerZ = jC + 18;
    box(g, dx - 9, dx + 9, yBase, yTop, faceZ, innerZ, PAL.wallPrimary, 'plaster');
    box(g, dx - 9, dx - 8, yBase, yTop, faceZ - 1, faceZ, PAL.timberDark, 'timber');
    box(g, dx + 8, dx + 9, yBase, yTop, faceZ - 1, faceZ, PAL.timberDark, 'timber');
    clearBox(g, dx - 5, dx + 5, yBase + 3, yTop - 3, faceZ - 2, faceZ + 2);
    box(g, dx, dx, yBase + 3, yTop - 3, faceZ, faceZ + 1, PAL.timberDark, 'timber');
    for (let rx = -11; rx <= 11; rx += 1) {
      const dy = yTop + 8 - Math.round(Math.abs(rx) * 0.65);
      box(g, dx + rx, dx + rx, dy, dy + 1, faceZ - 3, innerZ, PAL.roofMain, 'tile');
    }
    glassRaw.push({
      gx: dx,
      gy: (yBase + yTop) * 0.5,
      gz: faceZ + 0.5,
      rot: [0, Math.PI, 0],
      size: [+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  }
}

function carveRecessedWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 1);
    box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 2, PAL.plinthTrim, 'ashlar');
    box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 2, PAL.plinthTrim, 'ashlar');
    box(g, center - wHalf - 1, center - wHalf, sillY, topY, plane - dir * 1, plane + dir * 1, PAL.timberDark, 'timber');
    box(g, center + wHalf, center + wHalf + 1, sillY, topY, plane - dir * 1, plane + dir * 1, PAL.timberDark, 'timber');
    box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timberDark, 'timber');
    box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), plane - dir * 2, plane - dir * 1, PAL.timberDark, 'timber');
    box(g, center - wHalf - 5, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex, 'timber');
    box(g, center + wHalf + 2, center + wHalf + 5, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex, 'timber');
    glassRaw.push({
      gx: center,
      gy: sillY + h * 0.5,
      gz: plane - dir * 1.5,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    clearBox(g, plane - dir * 5, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
    box(g, plane - dir * 1, plane + dir * 2, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim, 'ashlar');
    box(g, plane - dir * 1, plane + dir * 2, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim, 'ashlar');
    box(g, plane - dir * 1, plane + dir * 1, sillY, topY, center - wHalf - 1, center - wHalf, PAL.timberDark, 'timber');
    box(g, plane - dir * 1, plane + dir * 1, sillY, topY, center + wHalf, center + wHalf + 1, PAL.timberDark, 'timber');
    box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberDark, 'timber');
    box(g, plane - dir * 2, plane - dir * 1, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), center - wHalf, center + wHalf, PAL.timberDark, 'timber');
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 5, center - wHalf - 2, PAL.shutterHex, 'timber');
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 5, PAL.shutterHex, 'timber');
    glassRaw.push({
      gx: plane - dir * 1.5,
      gy: sillY + h * 0.5,
      gz: center,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  }
}

function buildPortalsAndFourFacadeRelief(g, glassRaw, clothRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // 1. Front (+Z) Wide Double-Arched Freight Portal (2.50m clear width = 40 voxels)
  clearBox(g, PLAN_MID - 20, PLAN_MID + 20, PLATFORM_Y + 1, PLATFORM_Y + 34, PLAN_D - 6, PLAN_D + 5);
  for (let dx = -20; dx <= 20; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, 20 * 20 - dx * dx)) * 0.45);
    clearBox(g, PLAN_MID + dx, PLAN_MID + dx, PLATFORM_Y + 34, PLATFORM_Y + 34 + ah, PLAN_D - 6, PLAN_D + 5);
  }
  const _frontStampRaw = wallFrame(g, 'front', PLAN_D);
  const frontStamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _frontStampRaw(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(frontStamp, { center: PLAN_MID - 23, base: PLATFORM_Y, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 23, base: PLATFORM_Y, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: PLATFORM_Y + 33,
    radius: 20,
    thickness: 4,
    depth: 5,
    stone: PAL.plinthTrim,
    joint: PAL.plinthB,
    key: PAL.metalBronze,
  });
  // Heavy open oak warehouse doors swung outward with iron strap hinges
  box(g, PLAN_MID - 20, PLAN_MID - 18, PLATFORM_Y + 2, PLATFORM_Y + 33, PLAN_D + 1, PLAN_D + 12, PAL.timberDark, 'timber');
  box(g, PLAN_MID + 18, PLAN_MID + 20, PLATFORM_Y + 2, PLATFORM_Y + 33, PLAN_D + 1, PLAN_D + 12, PAL.timberDark, 'timber');
  for (const hy of [PLATFORM_Y + 8, PLATFORM_Y + 20, PLATFORM_Y + 30]) {
    box(g, PLAN_MID - 21, PLAN_MID - 17, hy, hy + 1, PLAN_D + 1, PLAN_D + 11, PAL.metalIron, MAT_METAL);
    box(g, PLAN_MID + 17, PLAN_MID + 21, hy, hy + 1, PLAN_D + 1, PLAN_D + 11, PAL.metalIron, MAT_METAL);
  }

  // Warm brass lanterns flanking front freight portal
  for (const lx of [PLAN_MID - 26, PLAN_MID + 26]) {
    box(g, lx - 1, lx + 1, PLATFORM_Y + 28, PLATFORM_Y + 30, PLAN_D + 2, PLAN_D + 6, PAL.metalIron, MAT_METAL);
    box(g, lx - 1, lx + 1, PLATFORM_Y + 23, PLATFORM_Y + 27, PLAN_D + 4, PLAN_D + 6, PAL.windowGlow, MAT_LAMP);
  }

  // 2. Rear (-Z) Secondary Freight Outfeed Portal + Timber Canopy + 2F Inspection Balcony
  clearBox(g, PLAN_MID - 14, PLAN_MID + 14, PLATFORM_Y + 1, PLATFORM_Y + 30, PLAN_C - 5, PLAN_C + 6);
  const _rearStampRaw = wallFrame(g, 'rear', PLAN_C);
  const rearStamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rearStampRaw(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(rearStamp, { center: PLAN_MID - 17, base: PLATFORM_Y, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(rearStamp, { center: PLAN_MID + 17, base: PLATFORM_Y, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(rearStamp, {
    center: PLAN_MID,
    spring: PLATFORM_Y + 26,
    radius: 14,
    thickness: 4,
    depth: 4,
    stone: PAL.plinthTrim,
    joint: PAL.plinthB,
    key: PAL.metalBronze,
  });
  for (const px of [PLAN_MID - 18, PLAN_MID + 18]) {
    box(g, px - 2, px + 2, GRADE + 1, FLOOR2_Y - 12, PLAN_C - 13, PLAN_C - 10, PAL.timberDark, 'timber');
  }
  for (let step = 0; step <= 14; step += 1) {
    const py = FLOOR2_Y - 3 - Math.floor(step * 0.55);
    box(g, PLAN_MID - 22, PLAN_MID + 22, py, py + 1, PLAN_C - step, PLAN_C - step, roofTileTone(PLAN_MID, py, PLAN_C - step), 'tile');
  }
  // Rear 2F projecting timber balcony
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y - 1, FLOOR2_Y + 1, jC - 8, jC - 1, PAL.timberDark, 'timber');
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    box(g, bx, bx + 1, FLOOR2_Y + 2, FLOOR2_Y + 11, jC - 8, jC - 7, PAL.timberLight, 'timber');
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y + 11, FLOOR2_Y + 13, jC - 8, jC - 6, PAL.timberDark, 'timber');

  // 3. Stepped Corner Piers on All 4 Facades
  const _leftStampRaw = wallFrame(g, 'left', PLAN_A);
  const leftStamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _leftStampRaw(u0, v0, d0, u1, v1, d1, color, key);
  const _rightStampRaw = wallFrame(g, 'right', PLAN_B);
  const rightStamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => _rightStampRaw(u0, v0, d0, u1, v1, d1, color, key);
  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: PLATFORM_Y, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: PLATFORM_Y, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: PLATFORM_Y, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // 4. Recessed Shuttered Multi-Pane Depot Windows (`glassPanes`) on All 4 Facades
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveRecessedWindow(g, 'front', PLAN_D, wx, PLATFORM_Y + 18, 7, 20, glassRaw);
    carveRecessedWindow(g, 'front', jD, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
    carveRecessedWindow(g, 'rear', PLAN_C, wx, PLATFORM_Y + 18, 7, 20, glassRaw);
    carveRecessedWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
  }
  carveRecessedWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, glassRaw);
  for (const wz of [56, 90, 118]) {
    carveRecessedWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }
  for (const wz of [82, 116]) {
    carveRecessedWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }

  // Projecting 2F oak half-timber pilasters & horizontal stringcourses on all 4 sides
  for (const px of [PLAN_A + 4, PLAN_A + 46, PLAN_B - 46, PLAN_B - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberDark, 'timber');
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.timberDark, 'timber');
  }
  for (const pz of [34, 68, 100, 134]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark, 'timber');
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark, 'timber');
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberLight, 'timber');
    box(g, jA, jB, sy, sy + 1, jD + 1, jD + 2, PAL.timberLight, 'timber');
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberLight, 'timber');
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberLight, 'timber');
  }

  // Projecting West & East gable louver dormers for strong side relief
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    box(g, gx0, gx1, PLATE_Y + 2, PLATE_Y + 16, PLAN_ZMID - 10, PLAN_ZMID + 10, PAL.timberDark, 'timber');
    clearBox(g, side < 0 ? gx0 : gx0 + 1, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 5, PLATE_Y + 13, PLAN_ZMID - 7, PLAN_ZMID + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 12; ly += 3) {
      box(g, gx0 + 1, gx1 - 1, ly, ly, PLAN_ZMID - 7, PLAN_ZMID + 7, PAL.timberLight, 'timber');
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 23 - Math.round(Math.abs(dz) * 0.58);
      box(g, gx0 - (side < 0 ? 1 : 0), gx1 + (side > 0 ? 1 : 0), hy, hy + 1, PLAN_ZMID + dz, PLAN_ZMID + dz, PAL.roofMain, 'tile');
    }
  }

  // Merchant guild banners (`clothParts`) on Front & Rear facades
  const banners = [
    { gx: PLAN_MID - 32, gy: FLOOR2_Y + 22, gz: jD + 4, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.awningA },
    { gx: PLAN_MID + 32, gy: FLOOR2_Y + 22, gz: jD + 4, rot: [0, 0, 0], size: [0.70, 1.85], tint: PAL.awningB },
    { gx: PLAN_MID - 28, gy: FLOOR2_Y + 22, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.70, 1.85], tint: PAL.awningA },
    { gx: PLAN_MID + 28, gy: FLOOR2_Y + 22, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.70, 1.85], tint: PAL.awningB },
  ];
  for (const b of banners) {
    const zSign = b.gz > PLAN_ZMID ? 1 : -1;
    box(g, Math.round(b.gx) - 7, Math.round(b.gx) + 7, FLOOR2_Y + 36, FLOOR2_Y + 37, Math.round(b.gz), Math.round(b.gz), PAL.metalBronze, MAT_METAL);
    box(g, Math.round(b.gx), Math.round(b.gx), FLOOR2_Y + 36, FLOOR2_Y + 37, Math.round(b.gz) - zSign * 4, Math.round(b.gz), PAL.metalIron, MAT_METAL);
    clothRaw.push(b);
  }
}

function buildInteriorDepotCountingHouseAndStairs(g) {
  // 1. 1F Freight Hall Cargo Racks along West interior wall (x = PLAN_A + 8 .. PLAN_A + 22, z = 88 .. 124)
  box(g, PLAN_A + 8, PLAN_A + 20, PLATFORM_Y + 1, PLATFORM_Y + 10, 92, 104, PAL.crateWood, 'timber');
  box(g, PLAN_A + 8, PLAN_A + 20, PLATFORM_Y + 1, PLATFORM_Y + 9, 108, 120, PAL.sackCloth, 'fabric');
  box(g, PLAN_A + 10, PLAN_A + 18, PLATFORM_Y + 11, PLATFORM_Y + 18, 94, 102, PAL.crateWood, 'timber');

  // 2. 1F East Merchant Counting House partition rail (open doorway at z = 72..96) & ledger desk
  box(g, PLAN_MID + 28, PLAN_MID + 30, PLATFORM_Y + 1, PLATFORM_Y + 14, PLAN_C + 6, 70, PAL.timberDark, 'timber');
  box(g, PLAN_MID + 28, PLAN_MID + 30, PLATFORM_Y + 1, PLATFORM_Y + 14, 98, PLAN_D - 6, PAL.timberDark, 'timber');
  // Ledger desk, oil lamp & iron-bound treasury chest inside counting house
  box(g, PLAN_B - 28, PLAN_B - 10, PLATFORM_Y + 1, PLATFORM_Y + 11, 76, 92, PAL.timberDark, 'timber');
  box(g, PLAN_B - 29, PLAN_B - 9, PLATFORM_Y + 11, PLATFORM_Y + 12, 75, 93, PAL.timberLight, 'timber');
  box(g, PLAN_B - 20, PLAN_B - 17, PLATFORM_Y + 13, PLATFORM_Y + 16, 82, 85, PAL.windowGlow, MAT_LAMP);
  box(g, PLAN_B - 22, PLAN_B - 10, PLATFORM_Y + 1, PLATFORM_Y + 9, 108, 120, PAL.timberDark, 'timber');
  box(g, PLAN_B - 22, PLAN_B - 10, PLATFORM_Y + 4, PLATFORM_Y + 5, 108, 120, PAL.metalIron, MAT_METAL);

  // 3. Solid 6-connected interior oak staircase along North-West wall (x = 46 .. 68, z = 40 .. 84)
  clearBox(g, 44, 70, FLOOR2_Y - 4, FLOOR2_Y + 2, 40, 84);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = PLATFORM_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.5);
    box(g, 46, 66, PLATFORM_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.timberLight : PAL.timberDark, 'timber');
  }
  // 2F stairwell protective balustrade
  for (let bz = 40; bz <= 84; bz += 4) {
    box(g, 69, 70, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.timberDark, 'timber');
  }
  box(g, 68, 70, FLOOR2_Y + 11, FLOOR2_Y + 12, 40, 84, PAL.timberLight, 'timber');

  // 4. 2F Dry-Goods Loft cloth bales, spice crates & central inspection lantern
  for (const rz of [54, 76, 104]) {
    box(g, PLAN_B - 30, PLAN_B - 10, FLOOR2_Y + 1, FLOOR2_Y + 10, rz - 6, rz + 6, rz === 76 ? PAL.sackCloth : PAL.crateWood, rz === 76 ? 'fabric' : 'timber');
  }
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 18, FLOOR2_Y + 22, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.windowGlow, MAT_LAMP);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];
  const kineticRaw = [];

  buildFoundationAndLoadingDock(g);
  buildDepotShellAndSideWings(g, clothRaw);
  buildCountingHouseChimneyWithHollowFlue(g);
  buildRoofAndFrontGableHoist(g, glassRaw, kineticRaw);
  buildPortalsAndFourFacadeRelief(g, glassRaw, clothRaw);
  buildInteriorDepotCountingHouseAndStairs(g);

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
        tint: p.tint ?? 0xffd98a,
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
        phase: +(idx * 0.85).toFixed(2),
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
    kineticMetadata,
  });

  // Shift vertex Y buffers directly by ORIGIN_Y (-GRADE * VS) for zero-drift ground alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);

  return h;
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_depot_freight_entry',
    role: 'enter_freight_unloading_hall',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.375, z: 2.625 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'sock_depot_ledger_desk',
    role: 'settle_caravan_freight_ledger',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.8, y: 0.375, z: 0.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.8, y: 0.375, z: -0.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.8, y: 0.375, z: 0.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([12.5, 9.5]),
  heightM: 10.875,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'depot_freight_door',
      kind: 'door',
      socket: 'sock_depot_freight_entry',
      at: Object.freeze([-1.5, 0.375, 2.625]),
    }),
    Object.freeze({
      id: 'depot_ledger_station',
      kind: 'station',
      domain: 'trade',
      socket: 'sock_depot_ledger_desk',
      at: Object.freeze([2.8, 0.375, -0.375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,10.875,9.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.5,0.375,2.625],"yaw":0,"sizeM":[2.5,2.5,0.5],"options":["freight_gate"]},{"id":"stair_1_2","kind":"stair","at":[-1.5,0.375,-0.375],"yaw":0,"sizeM":[1,3.5,4],"options":["loft_stair"]},{"id":"finish_trim","kind":"wall","at":[-1.5625,0.375,-0.375],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[1.5,0.375,-0.375],"yaw":0,"sizeM":[1,3.5,4],"options":["loft_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[1.5,0.375,2.625],"yaw":0,"sizeM":[2.5,2.5,0.5],"options":["freight_gate_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[1.5625,0.375,-0.375],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"freight_unloading_hall_1f","floorId":0,"kind":"hall","x":-1.5625,"z":-0.375,"hx":3.0625,"hz":3,"floorY":0.375,"ceiling":3.125},{"roomId":"merchant_counting_house_1f","floorId":0,"kind":"office","x":2.8125,"z":-0.375,"hx":1.3125,"hz":3,"floorY":0.375,"ceiling":3.125},{"roomId":"dry_goods_storage_loft_2f","floorId":1,"kind":"loft","x":-0.25,"z":-0.375,"hx":4.375,"hz":3,"floorY":3.625,"ceiling":2.625}],"connectors":[{"id":"hall_to_counting","kind":"door","from":"freight_unloading_hall_1f","to":"merchant_counting_house_1f","points":[[1,0.375,0],[2,0.375,0]]},{"id":"stair_1_2","kind":"stair","from":"freight_unloading_hall_1f","to":"dry_goods_storage_loft_2f"}],"targets":[{"id":"hall_target","kind":"room","at":[-1.5625,0.375,-0.375]},{"id":"counting_target","kind":"room","at":[2.8125,0.375,-0.375]},{"id":"loft_target","kind":"room","at":[-0.25,3.625,-0.375]}],"parts":[{"id":"entry_door","roomId":"freight_unloading_hall_1f"},{"id":"finish_trim","roomId":"freight_unloading_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"freight_unloading_hall_1f","floorId":0,"kind":"hall","x":1.5625,"z":-0.375,"hx":3.0625,"hz":3,"floorY":0.375,"ceiling":3.125},{"roomId":"merchant_counting_house_1f","floorId":0,"kind":"office","x":-2.8125,"z":-0.375,"hx":1.3125,"hz":3,"floorY":0.375,"ceiling":3.125},{"roomId":"dry_goods_storage_loft_2f","floorId":1,"kind":"loft","x":0.25,"z":-0.375,"hx":4.375,"hz":3,"floorY":3.625,"ceiling":2.625}],"connectors":[{"id":"hall_to_counting_alt","kind":"door","from":"freight_unloading_hall_1f","to":"merchant_counting_house_1f","points":[[-1,0.375,0],[-2,0.375,0]]},{"id":"stair_1_2_alt","kind":"stair","from":"freight_unloading_hall_1f","to":"dry_goods_storage_loft_2f"}],"targets":[{"id":"hall_target","kind":"room","at":[1.5625,0.375,-0.375]},{"id":"counting_target","kind":"room","at":[-2.8125,0.375,-0.375]},{"id":"loft_target","kind":"room","at":[0.25,3.625,-0.375]}],"parts":[{"id":"entry_door_alt","roomId":"freight_unloading_hall_1f"},{"id":"finish_trim_alt","roomId":"freight_unloading_hall_1f"}]},{"id":"freight_gate","kind":"door","frame":"timber_arch","sizeM":[2.5,2.5,0.5]},{"id":"loft_stair","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"loft_stair_alt","kind":"stair","widthM":0.6,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"freight_gate_alt","kind":"door","frame":"timber_arch","sizeM":[2.5,2.5,0.5]}]};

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
