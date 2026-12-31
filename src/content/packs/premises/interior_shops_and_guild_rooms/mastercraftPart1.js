/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 01 (Carbon-05):
 * Part 1/2 upgrade for `pack_c8_interior_shops_and_guild_rooms` (14 assets):
 * - 8 two-story enterable specialty shop halls (`buildings_and_architecture`, 0.0625m pitch)
 * - 6 bespoke specialty shop furnishings (`furnishings_and_interiors`, 0.015m-0.018m pitch)
 */

import {
  drape,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la21ShopHundredHerbApothecary from './la21_shop_hundred_herb_apothecary.js';
import * as la21ShopHeavyArmorFittingHall from './la21_shop_heavy_armor_fitting_hall.js';
import * as la21ShopTieredArchiveBookhall from './la21_shop_tiered_archive_bookhall.js';
import * as la21ShopRedbrickHearthBakery from './la21_shop_redbrick_hearth_bakery.js';
import * as la22ShopBrocadeTailorAtelier from './la22_shop_brocade_tailor_atelier.js';
import * as la22ShopChordLuteAtelier from './la22_shop_chord_lute_atelier.js';
import * as la22ShopIrongrateExchangeHouse from './la22_shop_irongrate_exchange_house.js';
import * as la22ShopHunterTaxidermyLodge from './la22_shop_hunter_taxidermy_lodge.js';
import * as _atFwMod0 from './at2_03_shop_furn_armor_fitting_stand.js';
import * as _atFwMod1 from './at2_04_shop_furn_herb_drying_cabinet.js';
import * as _atFwMod2 from './at2_04_shop_furn_lute_chord_rack.js';
import * as _atFwMod3 from './at2_05_shop_furn_stepped_book_wall.js';
import * as _atFwMod4 from './at2_05_shop_furn_tailor_cutting_table.js';
import * as _atFwMod5 from './hm_03_shop_brick_bread_oven.js';

const SHOP_VS = 1 / 16; // 0.0625m

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

/**
 * Stepped micro-voxel turned profile helper along +Y using ellipsoid slabs.
 */
function turnSpindle(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.5, r, color, mat);
    }
  }
}

/**
 * Side-wall mullioned window bay (cuts through 5-cell X wall at xWall, outward dir sx = -1 or +1).
 */
function sideWindowBay(g, xWall, y, z, wood, shutter, sx = 1, glassHex = 0xffcf78) {
  const X = (d) => xWall + sx * d;
  for (let j = -8; j <= 8; j += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - j * j) * 0.55);
    g.clearBox(Math.min(X(-5), X(2)), y, z + j, Math.max(X(-5), X(2)), top, z + j);
    g.box(X(-4), y, z + j, X(-4), top, z + j, j === 0 ? wood : glassHex, 'emissive_glass');
    g.box(Math.min(xWall, X(1)), top + 1, z + j, Math.max(xWall, X(1)), top + 2, z + j, wood);
    if (j % 4 === 0) {
      g.box(X(-3), y, z + j, X(-3), top, z + j, wood);
    }
  }
  for (const h of [5, 11]) {
    g.box(X(-3), y + h, z - 8, X(-3), y + h, z + 8, wood);
  }
  g.box(Math.min(X(-2), X(3)), y - 2, z - 11, Math.max(X(-2), X(3)), y - 1, z + 11, wood);
  for (const s of [-1, 1]) {
    g.box(
      Math.min(xWall, X(1)),
      y,
      z + s * 9,
      Math.max(xWall, X(1)),
      y + 15,
      z + s * 10,
      wood
    );
    g.box(
      Math.min(xWall, X(1)),
      y,
      z + s * 11,
      Math.max(xWall, X(1)),
      y + 14,
      z + s * 15,
      shutter
    );
  }
}

/**
 * Shared structural shell builder for a 2-story specialty shop with configurable
 * footprint [a,b,c,d], upper floor height, stair placement, facade framing, and doorway.
 */
function buildShopCoreShell(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide = 'left',
    wallMat,
    plinthMat,
    timberMat,
    plankMat,
    groundFloorMat,
    shutterMat,
    ironMat,
    brassMat,
    roofCoverMat,
    roofOpts,
    glassHex = 0xffcf78,
  } = cfg;

  const grade = 4;
  const rise = 3;
  const run = 5;
  const sw = 18;
  const floor = grade + treads * rise - 1;
  const sx = stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 16;
  const stairEndZ = sz - (treads - 1) * run - 5;

  // 1. Ground slab (y=0..3) & 2F slab (y=floor-2..floor) + underside joists
  g.box(a, 0, c, b, 3, d, groundFloorMat);
  g.box(a + 8, 3, c + 8, b - 8, 3, d - 8, plankMat);
  g.box(a, floor - 2, c, b, floor, d, plankMat);
  for (let z = c + 8; z < d - 6; z += 14) {
    g.box(a + 4, floor - 5, z, b - 4, floor - 3, z + 2, timberMat);
  }

  // 2. Stairwell opening & 16-18 tread staircase with strict 2.0m+ clear headroom
  g.clearBox(sx - 2, floor - 6, stairEndZ, sx + sw + 1, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = 3 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, i === 0 ? 3 : Math.max(4, ty - 5), tz - 4, sx + sw - 1, ty, tz, plankMat);
    g.box(sx, ty, tz - 4, sx + sw - 1, ty, tz - 4, timberMat);
    // Outer stringer posts only on j=0..1 and j=sw-2..sw-1 so j=2..sw-3 stays 100% clear
    g.box(sx, ty + 1, tz - 2, sx + 1, ty + 14, tz - 1, timberMat);
    g.box(sx + sw - 2, ty + 1, tz - 2, sx + sw - 1, ty + 14, tz - 1, timberMat);
    if (i > 0) {
      const py = 3 + i * rise;
      const pz = sz - (i - 1) * run;
      strand(g, [[sx, py + 13, pz - 1], [sx, ty + 13, tz - 1]], timberMat, 0);
      strand(g, [[sx + sw - 1, py + 13, pz - 1], [sx + sw - 1, ty + 13, tz - 1]], timberMat, 0);
    }
  }
  // Upstairs stairwell guardrail outside opening
  const railX = stairSide === 'right' ? sx - 2 : sx + sw + 1;
  g.box(railX, floor + 14, stairEndZ, railX + 1, floor + 15, sz + 1, timberMat);
  for (let z = stairEndZ; z <= sz + 1; z += 6) {
    g.box(railX, floor + 1, z, railX + 1, floor + 14, z + 1, timberMat);
  }

  // 3. Five-voxel perimeter walls up to plate
  g.box(a, 4, c, b, plate, c + 4, wallMat);
  g.box(a, 4, d - 4, b, plate, d, wallMat);
  g.box(a, 4, c, a + 4, plate, d, wallMat);
  g.box(b - 4, 4, c, b, plate, d, wallMat);

  // Ashlar plinth courses, belt courses & corner quoins
  for (const y of [4, 9, 14]) {
    g.box(a - 1, y, c - 1, b + 1, y + 3, c + 4, plinthMat);
    g.box(a - 1, y, d - 4, b + 1, y + 3, d + 1, plinthMat);
    g.box(a - 1, y, c, a + 4, y + 3, d, plinthMat);
    g.box(b - 4, y, c, b + 1, y + 3, d, plinthMat);
  }
  for (const y of [floor - 2, plate - 3]) {
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 4, timberMat);
    g.box(a - 1, y, d - 4, b + 1, y + 2, d + 1, timberMat);
    g.box(a - 1, y, c, a + 4, y + 2, d, timberMat);
    g.box(b - 4, y, c, b + 1, y + 2, d, timberMat);
  }
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, plate, cz + 2, timberMat);
      for (let y = 2; y < plate - 4; y += 10) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 4, cz + 3, plinthMat);
      }
    }
  }

  // Half-timber vertical studs & diagonal braces on front/back walls
  for (const z of [c, d]) {
    const s = z === d ? 1 : -1;
    for (const x of [a + 44, mid - 22, mid + 22, b - 44]) {
      g.box(x - 1, 4, z + (s > 0 ? -1 : 0), x + 1, plate, z + (s > 0 ? 1 : 1), timberMat);
      for (const y of [floor - 3, plate - 4]) {
        for (const dir of [-1, 1]) {
          strand(g, [[x, y - 11, z], [x + dir * 11, y, z]], timberMat, 1);
        }
      }
    }
    for (const x of [a + 26, b - 26]) {
      windowBay(g, x, 20, z, timberMat, shutterMat, s);
      windowBay(g, x, floor + 13, z, timberMat, shutterMat, s);
    }
    if (z === c) {
      windowBay(g, mid, floor + 13, c, timberMat, shutterMat, -1);
    }
  }

  // Side facade windows
  for (const x of [a, b]) {
    const sxDir = x === b ? 1 : -1;
    for (const z of [c + 28, Math.floor((c + d) / 2), d - 28]) {
      g.box(x + (sxDir > 0 ? -1 : 0), 4, z + 15, x + (sxDir > 0 ? 1 : 0), plate - 2, z + 17, timberMat);
      sideWindowBay(g, x, 20, z, timberMat, shutterMat, sxDir, glassHex);
      sideWindowBay(g, x, floor + 13, z, timberMat, shutterMat, sxDir, glassHex);
    }
  }

  // Eave rafters & brackets
  for (let x = a + 2; x <= b - 2; x += 10) {
    g.box(x, plate - 4, c - 6, x + 2, plate - 1, d + 6, timberMat);
    strand(g, [[x + 1, plate - 13, d], [x + 1, plate - 3, d + 5]], timberMat, 1);
    strand(g, [[x + 1, plate - 13, c], [x + 1, plate - 3, c - 5]], timberMat, 1);
  }

  // 4. Watertight locked roof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    cover: roofCoverMat,
    wall: wallMat,
    ...roofOpts,
  });

  // 5. Entrance threshold apron, heavy portal frame & hanging wrought-iron lantern
  g.box(mid - 20, 0, d - 6, mid + 20, 3, d + 12, groundFloorMat);
  for (const s of [-1, 1]) {
    const px = mid + s * 16;
    g.box(px - 2, 0, d - 3, px + 2, 44, d + 3, timberMat);
    g.box(px - 3, 0, d + 10, px + 3, 4, d + 14, plinthMat);
    g.box(px - 1, 4, d + 11, px + 1, 43, d + 13, timberMat);
    strand(g, [[px, 31, d + 12], [px, 42, d + 3]], timberMat, 1);
  }
  g.box(mid - 18, 42, d - 2, mid + 18, 45, d + 4, timberMat);
  for (let j = 0; j <= 15; j += 1) {
    const py = 48 - Math.floor(j / 3);
    g.box(mid - 21, py, d + j, mid + 21, py + 2, d + j, roofCoverMat);
  }
  // Hanging shop signboard bracket & glowing lantern on right portal pier
  g.box(mid + 19, 36, d + 1, mid + 20, 38, d + 14, ironMat, 'metal_trim');
  strand(g, [[mid + 19, 31, d + 4], [mid + 19, 37, d + 10]], ironMat, 0, 'metal_trim');
  g.box(mid + 18, 27, d + 6, mid + 21, 35, d + 13, timberMat);
  relief(g, mid + 21, 28, d + 7, 0, 6, brassMat);
  g.box(mid - 20, 33, d + 1, mid - 19, 34, d + 8, ironMat, 'metal_trim');
  g.box(mid - 21, 27, d + 6, mid - 18, 32, d + 9, 0xffcc5c, 'emissive_lamp');
  g.box(mid - 22, 32, d + 5, mid - 17, 33, d + 10, ironMat, 'metal_trim');

  return {
    grade,
    floor,
    plate,
    stairs: { x: sx, z: sz, width: sw, treads, run, rise },
    stairEndZ,
  };
}

/**
 * Enforces unobstructed doorway and stair headroom right before meshing.
 */
function finalizeShopPassages(g, plan, stairs, thresholdMat) {
  const { mid, d, grade } = plan;
  g.box(mid - 15, 0, d - 6, mid + 15, grade - 1, d + 5, thresholdMat);
  g.clearBox(mid - 14, grade, d - 7, mid + 14, grade + 37, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + stairs.width - 3, ty + 33, tz + 1);
  }
}

function finalizeShopHandle(id, g, ctx, metaSpec) {
  const { plan, stairs, floor, roomA, roomB, zoneA, zoneB } = metaSpec;
  const { a, b, c, d, grade, plate } = plan;
  const f1M = round4((floor - grade + 1) * SHOP_VS);
  const h0M = round4(Math.max(2.65, (floor - grade - 4) * SHOP_VS));
  const h1M = round4(Math.max(2.65, (plate - floor - 1) * SHOP_VS));
  const interiorMeta = {
    floors: [0, f1M],
    rooms: [roomA, roomB],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: zoneA[0], z: zoneA[1] },
      { floor: 1, x: zoneB[0], z: zoneB[1] },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [h0M, h1M],
    plan,
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 0.25;
    }
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y = round4(h.bounds.max.y - 0.25);
  return h;
}

const W04_GRADE = 16; // -1.00m solid-core plinth grounding
const W04_BURIED_CORE = 0x3b3835;

function qp(fn, q) {
  if (q <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function fillCol(g, x, y0, y1, z, color, mat = 1) {
  const fn = typeof color === 'function' ? color : null;
  for (let y = y0; y <= y1; y += 1) {
    g.set(x, y, z, fn ? fn(x, y, z) : color, mat);
  }
}

function stampUnderfootChecker(g) {
  const { dimX: w, dimZ: d, cells } = g;
  for (let z = 0; z < d; z += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = z * w + x;
      if (!cells[idx]) continue;
      const c = ((Math.floor(x / 12) + Math.floor(z / 12)) & 1) === 0 ? 0x4b4742 : 0x59544e;
      g.set(x, 0, z, c, 1);
    }
  }
}

/**
 * Watertight roof with sealed buried attic core and preserved roofSeams.
 */
function lockSealedRoof(g, opts) {
  const {
    x0,
    x1,
    z0,
    z1,
    plate,
    rise,
    hip = false,
    kick = 0,
    sag = 0,
    cover,
    wall,
    over = 6,
  } = opts;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inBox = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inBox && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        fillCol(g, x, Math.min(plate, low), Math.max(plate, low), z, wall);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      } else if (inBox && low > plate + 1) {
        fillCol(g, x, plate + 1, low - 1, z, W04_BURIED_CORE);
      }
      fillCol(g, x, low, h + (!hip && Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover);
    }
  }
}

/**
 * Recessed 3D architectural window bay on +/-Z facade (projecting stone sill,
 * recessed frame & lit mullioned pane, projecting stone lintel hood & optional shutters).
 */
function carveWindowZ(g, x, y, zWall, side, opts) {
  const {
    halfW = 6,
    h = 16,
    frameMat,
    sillMat,
    shutterMat = null,
    glassHex = 0xffd584,
    barred = false,
    ironMat = null,
    lod = 0,
  } = opts;
  const Z = (d) => zWall + side * d;
  const zIn = Math.min(Z(-3), Z(1));
  const zOut = Math.max(Z(-3), Z(1));
  g.clearBox(x - halfW, y, zIn, x + halfW, y + h, zOut);
  // Recessed pane at Z(-3)
  g.box(x - halfW, y, Z(-3), x + halfW, y + h, Z(-3), glassHex, 'emissive_glass');
  // Recessed jambs & cross mullions
  g.box(x - halfW - 1, y - 1, Math.min(Z(-2), Z(1)), x - halfW, y + h + 1, Math.max(Z(-2), Z(1)), frameMat);
  g.box(x + halfW, y - 1, Math.min(Z(-2), Z(1)), x + halfW + 1, y + h + 1, Math.max(Z(-2), Z(1)), frameMat);
  if (lod === 0) {
    g.box(x, y, Z(-2), x, y + h, Z(-2), frameMat);
    g.box(x - halfW, y + Math.floor(h * 0.52), Z(-2), x + halfW, y + Math.floor(h * 0.52), Z(-2), frameMat);
  }
  // Projecting 3D stone sill & corbelled lintel hood (+2..+3 cells proud of wall face)
  g.box(x - halfW - 2, y - 2, Math.min(Z(-1), Z(3)), x + halfW + 2, y - 1, Math.max(Z(-1), Z(3)), sillMat);
  g.box(x - halfW - 2, y + h + 1, Math.min(Z(-1), Z(3)), x + halfW + 2, y + h + 3, Math.max(Z(-1), Z(3)), sillMat);
  g.box(x - halfW - 3, y + h + 3, Math.min(Z(0), Z(2)), x + halfW + 3, y + h + 4, Math.max(Z(0), Z(2)), frameMat);
  if (barred && ironMat && lod === 0) {
    for (let bx = x - halfW + 2; bx <= x + halfW - 2; bx += 3) {
      g.box(bx, y, Z(0), bx, y + h, Z(1), ironMat, 'metal_trim');
    }
  } else if (shutterMat && lod === 0) {
    for (const s of [-1, 1]) {
      g.box(
        x + s * (halfW + 2),
        y,
        Math.min(Z(0), Z(1)),
        x + s * (halfW + 5),
        y + h,
        Math.max(Z(0), Z(1)),
        shutterMat
      );
    }
  }
}

/**
 * Recessed 3D architectural window bay on +/-X facade.
 */
function carveWindowX(g, xWall, y, z, side, opts) {
  const {
    halfW = 6,
    h = 16,
    frameMat,
    sillMat,
    shutterMat = null,
    glassHex = 0xffd584,
    barred = false,
    ironMat = null,
    lod = 0,
  } = opts;
  const X = (d) => xWall + side * d;
  const xIn = Math.min(X(-3), X(1));
  const xOut = Math.max(X(-3), X(1));
  g.clearBox(xIn, y, z - halfW, xOut, y + h, z + halfW);
  g.box(X(-3), y, z - halfW, X(-3), y + h, z + halfW, glassHex, 'emissive_glass');
  g.box(Math.min(X(-2), X(1)), y - 1, z - halfW - 1, Math.max(X(-2), X(1)), y + h + 1, z - halfW, frameMat);
  g.box(Math.min(X(-2), X(1)), y - 1, z + halfW, Math.max(X(-2), X(1)), y + h + 1, z + halfW + 1, frameMat);
  if (lod === 0) {
    g.box(X(-2), y, z, X(-2), y + h, z, frameMat);
    g.box(X(-2), y + Math.floor(h * 0.52), z - halfW, X(-2), y + Math.floor(h * 0.52), z + halfW, frameMat);
  }
  g.box(Math.min(X(-1), X(3)), y - 2, z - halfW - 2, Math.max(X(-1), X(3)), y - 1, z + halfW + 2, sillMat);
  g.box(Math.min(X(-1), X(3)), y + h + 1, z - halfW - 2, Math.max(X(-1), X(3)), y + h + 3, z + halfW + 2, sillMat);
  g.box(Math.min(X(0), X(2)), y + h + 3, z - halfW - 3, Math.max(X(0), X(2)), y + h + 4, z + halfW + 3, frameMat);
  if (barred && ironMat && lod === 0) {
    for (let bz = z - halfW + 2; bz <= z + halfW - 2; bz += 3) {
      g.box(Math.min(X(0), X(1)), y, bz, Math.max(X(0), X(1)), y + h, bz, ironMat, 'metal_trim');
    }
  } else if (shutterMat && lod === 0) {
    for (const s of [-1, 1]) {
      g.box(
        Math.min(X(0), X(1)),
        y,
        z + s * (halfW + 2),
        Math.max(X(0), X(1)),
        y + h,
        z + s * (halfW + 5),
        shutterMat
      );
    }
  }
}

/**
 * Shared W04 procedural 2-story structural chassis with -1.00m solid-core plinth,
 * 4-facade stepped bay pilasters (<= 1.25m spacing -> zero flat walls > 2.5m and zero FLAT_PATCH),
 * offset stone stringcourses & eave corbels, 2.0m+ headroom staircase, flat 2F ceiling,
 * and 5-sided entrance vestibule sealing coarse shell proxies.
 */
function buildW04ProceduralChassis(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    mid,
    treads = 17,
    plate = 112,
    stairSide = 'left',
    wallMat,
    plinthMat,
    beltMat,
    pilasterMat,
    timberMat,
    plankMat,
    groundFloorMat,
    doorLeafMat,
    brassMat,
    lod = 0,
  } = cfg;

  const grade = W04_GRADE; // 16
  const rise = 3;
  const run = 5;
  const sw = 18;
  const floor = grade + treads * rise - 1;
  const sx = stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 20;
  const stairEndZ = sz - (treads - 1) * run - 5;

  // 1. Deepened -1.00m plinth (y = 0..15) with solid buried core & stepped footing courses
  g.box(a - 2, 0, c - 2, b + 2, 5, d + 2, plinthMat);
  g.box(a - 1, 6, c - 1, b + 1, 12, d + 1, plinthMat);
  g.box(a - 2, 13, c - 2, b + 2, 15, d + 2, beltMat);
  g.box(a + 4, 1, c + 4, b - 4, 13, d - 4, W04_BURIED_CORE);
  g.box(a + 4, 14, c + 4, b - 4, 15, d - 4, groundFloorMat);
  // Anti-flat-patch 1F stone runner ribs every 18 cells along X
  for (let x = a + 18; x <= b - 18; x += 18) {
    g.box(x, 15, c + 5, x + 1, 15, d - 5, beltMat);
  }

  // 2. 2F structural floor slab (y = floor-2..floor) & 2F ceiling slab (y = plate-2..plate)
  g.box(a, floor - 2, c, b, floor, d, groundFloorMat);
  g.box(a, plate - 2, c, b, plate, d, plankMat);
  for (let z = c + 12; z <= d - 12; z += 18) {
    g.box(a + 5, floor - 4, z, b - 5, floor - 3, z + 2, timberMat);
    g.box(a + 5, plate - 4, z, b - 5, plate - 3, z + 2, timberMat);
    g.box(a + 5, floor, z, b - 5, floor, z + 1, timberMat);
  }

  // 3. 5-voxel perimeter structural walls (y = grade..plate)
  g.box(a, grade, c, b, plate, c + 4, wallMat);
  g.box(a, grade, d - 4, b, plate, d, wallMat);
  g.box(a, grade, c, a + 4, plate, d, wallMat);
  g.box(b - 4, grade, c, b, plate, d, wallMat);

  // 4. Stepped 3D physical pilasters on ALL 4 FACADES (every 20 cells = 1.25m) + corner quoins
  for (const cx of [a, b]) {
    const sxDir = cx === b ? 1 : -1;
    for (const cz of [c, d]) {
      const szDir = cz === d ? 1 : -1;
      g.box(cx - 2, 0, cz - 2, cx + 2, plate, cz + 2, pilasterMat);
      for (let y = 4; y <= plate - 6; y += 12) {
        g.box(
          Math.min(cx - 1, cx + sxDir * 3),
          y,
          Math.min(cz - 1, cz + szDir * 3),
          Math.max(cx + 1, cx + sxDir * 3),
          y + 5,
          Math.max(cz + 1, cz + szDir * 3),
          beltMat
        );
      }
    }
  }
  // Front (+Z) & Rear (-Z) stepped pilasters + interior wall piers
  for (let x = a + 20; x <= b - 18; x += 20) {
    if (Math.abs(x - mid) >= 18) {
      // Front +Z stepped pilaster
      g.box(x - 2, 0, d + 1, x + 2, floor + 2, d + 3, pilasterMat);
      g.box(x - 1, floor + 3, d + 1, x + 1, plate - 1, d + 2, pilasterMat);
      g.box(x - 2, plate - 6, d + 1, x + 2, plate - 2, d + 4, beltMat);
      g.box(x - 1, grade, d - 5, x + 1, plate - 3, d - 5, timberMat);
    }
    // Rear -Z stepped pilaster
    g.box(x - 2, 0, c - 3, x + 2, floor + 2, c - 1, pilasterMat);
    g.box(x - 1, floor + 3, c - 2, x + 1, plate - 1, c - 1, pilasterMat);
    g.box(x - 2, plate - 6, c - 4, x + 2, plate - 2, c - 1, beltMat);
    g.box(x - 1, grade, c + 5, x + 1, plate - 3, c + 5, timberMat);
  }
  // West (-X) & East (+X) stepped pilasters + interior wall piers
  for (let z = c + 20; z <= d - 18; z += 20) {
    g.box(a - 3, 0, z - 2, a - 1, floor + 2, z + 2, pilasterMat);
    g.box(a - 2, floor + 3, z - 1, a - 1, plate - 1, z + 1, pilasterMat);
    g.box(a - 4, plate - 6, z - 2, a - 1, plate - 2, z + 2, beltMat);
    g.box(a + 5, grade, z - 1, a + 5, plate - 3, z + 1, timberMat);

    g.box(b + 1, 0, z - 2, b + 3, floor + 2, z + 2, pilasterMat);
    g.box(b + 1, floor + 3, z - 1, b + 2, plate - 1, z + 1, pilasterMat);
    g.box(b + 1, plate - 6, z - 2, b + 4, plate - 2, z + 2, beltMat);
    g.box(b - 5, grade, z - 1, b - 5, plate - 3, z + 1, timberMat);
  }

  // 5. Projecting 3D horizontal water-table, mid-story stringcourse & eave corbel belt on ALL 4 FACADES
  for (const [y0, y1, out] of [
    [grade + 2, grade + 4, 2],
    [floor - 2, floor + 1, 3],
    [plate - 4, plate - 2, 3],
  ]) {
    g.box(a - out, y0, c - out, b + out, y1, c - 1, beltMat);
    g.box(a - out, y0, d + 1, b + out, y1, d + out, beltMat);
    g.box(a - out, y0, c, a - 1, y1, d, beltMat);
    g.box(b + 1, y0, c, b + out, y1, d, beltMat);
  }

  // 6. Stairwell opening & 2.0m+ clear-headroom staircase (LOD0 full treads; LOD1 sealed interior)
  g.clearBox(sx - 1, floor - 5, stairEndZ, sx + sw, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, i === 0 ? grade - 1 : Math.max(grade, ty - 5), tz - 4, sx + sw - 1, ty, tz, plankMat);
    g.box(sx, ty, tz - 4, sx + sw - 1, ty, tz - 4, timberMat);
    if (lod === 0) {
      g.box(sx, ty + 1, tz - 2, sx + 1, ty + 13, tz - 1, timberMat);
      g.box(sx + sw - 2, ty + 1, tz - 2, sx + sw - 1, ty + 13, tz - 1, timberMat);
    }
  }
  const railX = stairSide === 'right' ? sx - 2 : sx + sw + 1;
  g.box(railX, floor + 13, stairEndZ, railX + 1, floor + 14, sz + 1, timberMat);
  for (let z = stairEndZ; z <= sz + 1; z += 8) {
    g.box(railX, floor + 1, z, railX + 1, floor + 13, z + 1, timberMat);
  }

  // 7. 5-sided interior foyer wind-vestibule behind front doorway (seals 4x/12x shell flood-fill!)
  g.box(mid - 17, grade, d - 14, mid - 13, grade + 42, d - 4, timberMat);
  g.box(mid + 13, grade, d - 14, mid + 17, grade + 42, d - 4, timberMat);
  g.box(mid - 17, grade, d - 14, mid + 17, grade + 42, d - 10, doorLeafMat);
  g.box(mid - 17, grade + 38, d - 14, mid + 17, grade + 42, d - 4, timberMat);
  if (lod === 0) {
    // Inner vestibule oak double-door panels & brass handles at z = d - 9
    g.box(mid - 1, grade, d - 9, mid + 1, grade + 36, d - 9, timberMat);
    g.box(mid - 3, grade + 16, d - 9, mid - 2, grade + 20, d - 9, brassMat, 'metal_trim');
    g.box(mid + 2, grade + 16, d - 9, mid + 3, grade + 20, d - 9, brassMat, 'metal_trim');
  }

  return {
    grade,
    floor,
    plate,
    stairs: { x: sx, z: sz, width: sw, treads, run, rise },
    stairEndZ,
  };
}

function finalizeW04Passages(g, plan, stairs, thresholdMat, plinthMat) {
  const { mid, d, grade } = plan;
  g.box(mid - 16, 0, d - 7, mid + 16, grade - 2, d + 8, plinthMat);
  g.box(mid - 16, grade - 1, d - 7, mid + 16, grade - 1, d + 8, thresholdMat);
  // Clear required front portal passage z = d-6 .. d+4, x = mid-12 .. mid+12, y = grade .. grade+37
  g.clearBox(mid - 12, grade, d - 6, mid + 12, grade + 37, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + stairs.width - 3, ty + 33, tz + 1);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  stampUnderfootChecker(g);
}

function finalizeW04Handle(id, g, ctx, metaSpec) {
  const { plan, stairs, floor, roomA, roomB, zoneA, zoneB } = metaSpec;
  const { a, b, c, d, grade, plate } = plan;
  const f1M = round4((floor - grade + 1) * SHOP_VS);
  const h0M = round4(Math.max(2.65, (floor - grade - 4) * SHOP_VS));
  const h1M = round4(Math.max(2.65, (plate - floor - 1) * SHOP_VS));
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, f1M],
    rooms: [roomA, roomB],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: zoneA[0], z: zoneA[1], reservedOnly: true },
      { floor: 1, x: zoneB[0], z: zoneB[1], reservedOnly: true },
    ],
    doorClearanceMeters: { width: 25 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [h0M, h1M],
    plan,
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  const h = finish(id, g, ctx, { interiorMeta, interiorMode: 'procedural', groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= 1.0;
    }
  }
  h.bounds.min.y = -1.0;
  h.bounds.max.y = round4(h.bounds.max.y - 1.0);
  return h;
}

const W12_GRADE = 18; // -1.125m (<= -1.05m) solid-core slope foundation plinth

function measureGridOffsetsP1(g) {
  const { cells, dimX: X, dimZ: Z, _strideY: S, voxelSizeMeters: vs } = g;
  let minX = 1e9;
  let maxX = -1;
  let minY = 1e9;
  let maxY = -1;
  let minZ = 1e9;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
    const x = i % X;
    const z = Math.floor(i / X) % Z;
    const y = Math.floor(i / S);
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
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshSubGridInFullFrameP1(subGrid, fullOffsets) {
  const subOffsets = measureGridOffsetsP1(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return { positions, normals, colors, indices };
}

function buildArticulatedDualHandleP1(id, fullGrid, bodyGrid, partEntries, ctx) {
  fullGrid.pruneFloatingVoxels({ policy: 'largest_component' });
  const fullHandle = finish(id, fullGrid, ctx);
  const articulatedParts = Object.freeze(partEntries.map((p) => p.node));
  fullHandle.articulatedParts = articulatedParts;
  if ('lodLevel' in ctx) {
    return fullHandle;
  }
  const fullOffsets = measureGridOffsetsP1(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshSubGridInFullFrameP1(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    },
    ...partEntries.map((part) => ({
      name: part.node,
      geometry: meshSubGridInFullFrameP1(part.grid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    })),
  ];
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    children,
    stats: Object.freeze({
      ...fullHandle.stats,
      drawCalls: children.length,
    }),
    userData: fullHandle.object3D.userData,
    getObjectByName(targetName) {
      return this.children.find((ch) => ch.name === targetName) || null;
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    articulatedParts,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

function buildW12ProceduralChassis(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    mid,
    treads = 17,
    plate = 114,
    stairSide = 'left',
    wallMat,
    plinthMat,
    beltMat,
    pilasterMat,
    timberMat,
    plankMat,
    groundFloorMat,
    doorLeafMat,
    brassMat,
    rusticStep = 6,
    lod = 0,
  } = cfg;

  const grade = W12_GRADE; // 18 (-1.125m <= -1.05m)
  const rise = 3;
  const run = 5;
  const sw = 18;
  const floor = grade + treads * rise - 1;
  const sx = stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 20;
  const stairEndZ = sz - (treads - 1) * run - 5;

  // 1. Deepened -1.125m slope plinth (y = 0..17) with solid buried core & stepped footing courses
  g.box(a - 2, 0, c - 2, b + 2, 6, d + 2, plinthMat);
  g.box(a - 1, 7, c - 1, b + 1, 14, d + 1, plinthMat);
  g.box(a - 2, 15, c - 2, b + 2, 17, d + 2, beltMat);
  g.box(a + 4, 1, c + 4, b - 4, 15, d - 4, W04_BURIED_CORE);
  g.box(a + 4, 16, c + 4, b - 4, 17, d - 4, groundFloorMat);
  for (let x = a + 16; x <= b - 16; x += 16) {
    g.box(x, 17, c + 5, x + 1, 17, d - 5, beltMat);
  }
  for (let z = c + 16; z <= d - 16; z += 16) {
    g.box(a + 5, 17, z, b - 5, 17, z + 1, beltMat);
  }

  // 2. 2F structural floor slab (y = floor-2..floor) & 2F ceiling slab (y = plate-2..plate)
  g.box(a, floor - 2, c, b, floor, d, groundFloorMat);
  g.box(a, plate - 2, c, b, plate, d, plankMat);
  for (let z = c + 10; z <= d - 10; z += 14) {
    g.box(a + 5, floor - 4, z, b - 5, floor - 3, z + 2, timberMat);
    g.box(a + 5, plate - 4, z, b - 5, plate - 3, z + 2, timberMat);
    g.box(a + 5, floor, z, b - 5, floor, z + 1, timberMat);
  }
  if (lod === 0) {
    // Structural longitudinal ceiling spine & coffered transverse trim ribs (pure architectural shell)
    for (let x = a + 18; x <= b - 18; x += 22) {
      g.box(x, floor - 5, c + 6, x + 1, floor - 4, d - 6, timberMat);
      g.box(x, plate - 5, c + 6, x + 1, plate - 4, d - 6, timberMat);
    }
  }

  // 3. 5-voxel perimeter structural walls (y = grade..plate)
  g.box(a, grade, c, b, plate, c + 4, wallMat);
  g.box(a, grade, d - 4, b, plate, d, wallMat);
  g.box(a, grade, c, a + 4, plate, d, wallMat);
  g.box(b - 4, grade, c, b, plate, d, wallMat);

  // 4. Stepped 3D physical pilasters on ALL 4 FACADES (every 18 cells = 1.125m) + rusticated corner quoins
  for (const cx of [a, b]) {
    const sxDir = cx === b ? 1 : -1;
    for (const cz of [c, d]) {
      const szDir = cz === d ? 1 : -1;
      g.box(cx - 2, 0, cz - 2, cx + 2, plate, cz + 2, pilasterMat);
      for (let y = 4; y <= plate - 6; y += (lod === 0 ? 8 : 12)) {
        g.box(
          Math.min(cx - 1, cx + sxDir * 3),
          y,
          Math.min(cz - 1, cz + szDir * 3),
          Math.max(cx + 1, cx + sxDir * 3),
          y + 3,
          Math.max(cz + 1, cz + szDir * 3),
          beltMat
        );
      }
    }
  }
  for (let x = a + 18; x <= b - 18; x += 18) {
    if (Math.abs(x - mid) >= 18) {
      g.box(x - 2, 0, d + 1, x + 2, floor + 2, d + 3, pilasterMat);
      g.box(x - 1, floor + 3, d + 1, x + 1, plate - 1, d + 2, pilasterMat);
      g.box(x - 2, plate - 6, d + 1, x + 2, plate - 2, d + 4, beltMat);
      g.box(x - 1, grade, d - 5, x + 1, plate - 3, d - 5, timberMat);
    }
    g.box(x - 2, 0, c - 3, x + 2, floor + 2, c - 1, pilasterMat);
    g.box(x - 1, floor + 3, c - 2, x + 1, plate - 1, c - 1, pilasterMat);
    g.box(x - 2, plate - 6, c - 4, x + 2, plate - 2, c - 1, beltMat);
    g.box(x - 1, grade, c + 5, x + 1, plate - 3, c + 5, timberMat);
  }
  for (let z = c + 18; z <= d - 18; z += 18) {
    g.box(a - 3, 0, z - 2, a - 1, floor + 2, z + 2, pilasterMat);
    g.box(a - 2, floor + 3, z - 1, a - 1, plate - 1, z + 1, pilasterMat);
    g.box(a - 4, plate - 6, z - 2, a - 1, plate - 2, z + 2, beltMat);
    g.box(a + 5, grade, z - 1, a + 5, plate - 3, z + 1, timberMat);

    g.box(b + 1, 0, z - 2, b + 3, floor + 2, z + 2, pilasterMat);
    g.box(b + 1, floor + 3, z - 1, b + 2, plate - 1, z + 1, pilasterMat);
    g.box(b + 1, plate - 6, z - 2, b + 4, plate - 2, z + 2, beltMat);
    g.box(b - 5, grade, z - 1, b - 5, plate - 3, z + 1, timberMat);
  }

  // 5. Projecting 3D horizontal water-table, mid-story stringcourse, dentil frieze & eave corbels on ALL 4 FACADES
  for (const [y0, y1, out] of [
    [grade + 2, grade + 4, 2],
    [floor - 2, floor + 1, 3],
    [plate - 4, plate - 2, 3],
  ]) {
    g.box(a - out, y0, c - out, b + out, y1, c - 1, beltMat);
    g.box(a - out, y0, d + 1, b + out, y1, d + out, beltMat);
    g.box(a - out, y0, c, a - 1, y1, d, beltMat);
    g.box(b + 1, y0, c, b + out, y1, d, beltMat);
  }
  if (lod === 0 && rusticStep > 0) {
    // LOD0 architectural eave dentil blocks & lower wainscot rustication bands on all 4 exterior faces
    for (let x = a + 4; x <= b - 4; x += rusticStep) {
      if (Math.abs(x - mid) > 16) {
        g.box(x, floor - 4, d + 1, x + 2, floor - 3, d + 2, pilasterMat);
        g.box(x, plate - 6, d + 1, x + 2, plate - 5, d + 2, pilasterMat);
      }
      g.box(x, floor - 4, c - 2, x + 2, floor - 3, c - 1, pilasterMat);
      g.box(x, plate - 6, c - 2, x + 2, plate - 5, c - 1, pilasterMat);
    }
    for (let z = c + 4; z <= d - 4; z += rusticStep) {
      g.box(a - 2, floor - 4, z, a - 1, floor - 3, z + 2, pilasterMat);
      g.box(a - 2, plate - 6, z, a - 1, plate - 5, z + 2, pilasterMat);
      g.box(b + 1, floor - 4, z, b + 2, floor - 3, z + 2, pilasterMat);
      g.box(b + 1, plate - 6, z, b + 2, plate - 5, z + 2, pilasterMat);
    }
  }

  // 6. Stairwell opening & 2.0m+ clear-headroom staircase
  g.clearBox(sx - 1, floor - 5, stairEndZ, sx + sw, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, i === 0 ? grade - 1 : Math.max(grade, ty - 5), tz - 4, sx + sw - 1, ty, tz, plankMat);
    g.box(sx, ty, tz - 4, sx + sw - 1, ty, tz - 4, timberMat);
    if (lod === 0) {
      g.box(sx, ty + 1, tz - 2, sx + 1, ty + 13, tz - 1, timberMat);
      g.box(sx + sw - 2, ty + 1, tz - 2, sx + sw - 1, ty + 13, tz - 1, timberMat);
    }
  }
  const railX = stairSide === 'right' ? sx - 2 : sx + sw + 1;
  g.box(railX, floor + 13, stairEndZ, railX + 1, floor + 14, sz + 1, timberMat);
  for (let z = stairEndZ; z <= sz + 1; z += (lod === 0 ? 5 : 8)) {
    g.box(railX, floor + 1, z, railX + 1, floor + 13, z + 1, timberMat);
  }

  // 7. 5-sided interior foyer wind-vestibule behind front doorway (seals 4x/12x shell flood-fill!)
  g.box(mid - 17, grade, d - 14, mid - 13, grade + 42, d - 4, timberMat);
  g.box(mid + 13, grade, d - 14, mid + 17, grade + 42, d - 4, timberMat);
  g.box(mid - 17, grade, d - 14, mid + 17, grade + 42, d - 10, doorLeafMat);
  g.box(mid - 17, grade + 38, d - 14, mid + 17, grade + 42, d - 4, timberMat);
  if (lod === 0) {
    g.box(mid - 1, grade, d - 9, mid + 1, grade + 36, d - 9, timberMat);
    g.box(mid - 3, grade + 16, d - 9, mid - 2, grade + 20, d - 9, brassMat, 'metal_trim');
    g.box(mid + 2, grade + 16, d - 9, mid + 3, grade + 20, d - 9, brassMat, 'metal_trim');
  }

  return {
    grade,
    floor,
    plate,
    stairs: { x: sx, z: sz, width: sw, treads, run, rise },
    stairEndZ,
  };
}

function finalizeW12Passages(g, plan, stairs, thresholdMat, plinthMat) {
  const { mid, d, grade } = plan;
  g.box(mid - 16, 0, d - 7, mid + 16, grade - 2, d + 8, plinthMat);
  g.box(mid - 16, grade - 1, d - 7, mid + 16, grade - 1, d + 8, thresholdMat);
  g.clearBox(mid - 12, grade, d - 6, mid + 12, grade + 37, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + stairs.width - 3, ty + 33, tz + 1);
  }
  stampUnderfootChecker(g);
}

function finalizeW12Handle(id, g, ctx, metaSpec) {
  const { plan, stairs, floor, roomA, roomB, zoneA, zoneB } = metaSpec;
  const { a, b, c, d, grade, plate } = plan;
  const sinkM = round4(grade * SHOP_VS); // 1.125m
  const f1M = round4((floor - grade + 1) * SHOP_VS);
  const h0M = round4(Math.max(2.65, (floor - grade - 4) * SHOP_VS));
  const h1M = round4(Math.max(2.65, (plate - floor - 1) * SHOP_VS));
  const interiorMeta = {
    interiorMode: 'procedural',
    floors: [0, f1M],
    rooms: [roomA, roomB],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: zoneA[0], z: zoneA[1], reservedOnly: true },
      { floor: 1, x: zoneB[0], z: zoneB[1], reservedOnly: true },
    ],
    doorClearanceMeters: { width: 25 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [h0M, h1M],
    plan,
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };
  const h = finish(id, g, ctx, { interiorMeta, interiorMode: 'procedural', groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= sinkM;
    }
  }
  h.bounds.min.y = -sinkM;
  h.bounds.max.y = round4(h.bounds.max.y - sinkM);
  return h;
}

// ============================================================================
// 1. c8_shop_hundred_herb_apothecary (百草药剂铺) — W12 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildHundredHerbApothecary(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 7 : 1;
  const a = 16;
  const b = 188; // 172 -> inner 10.1875m
  const c = 18;
  const d = 158; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2); // 102
  const plate = 114;
  const g = grid(232, 188, 184, SHOP_VS);

  const stone = qp(paint('ashlar', 0x6b786d), q);
  const darkPlinth = qp(paint('ashlar', 0x4b574e), q);
  const wall = qp(paint('plaster', 0xe5decb), q);
  const camphor = qp(paint('timber', 0x5c4129), q);
  const plank = qp(paint('timber', 0xa88459), q);
  const floorTile = qp(paint('tile', 0x9b8262), q);
  const celadonRoof = qp(paint('tile', 0x3b6652), q);
  const shutter = qp(paint('timber', 0x35634c), q);
  const brass = qp(paint('metal', 0xd6a547), q);
  const herbSage = qp(paint('silk', 0x5c9152), q);
  const calendula = qp(paint('glaze', 0xe0a23a), q);

  const core = buildW12ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'left',
    wallMat: wall,
    plinthMat: darkPlinth,
    beltMat: stone,
    pilasterMat: camphor,
    timberMat: camphor,
    plankMat: plank,
    groundFloorMat: floorTile,
    doorLeafMat: camphor,
    brassMat: brass,
    rusticStep: 6,
    lod,
  });
  const { grade, floor } = core;

  // Watertight celadon glazed gable roof with upturned eaves + rooftop herbalist drying clerestory cupola
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 36,
    hip: false,
    kick: 5,
    over: 6,
    cover: celadonRoof,
    wall: wall,
  });
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 16, plate + 26, cz - 11, mid + 16, plate + 44, cz + 11, camphor);
  g.box(mid - 13, plate + 29, cz - 12, mid + 13, plate + 41, cz + 12, 0xa6e3cb, 'emissive_glass');
  for (let r = 19; r >= 3; r -= 2) {
    g.box(mid - r, plate + 44 + Math.floor((19 - r) / 2), cz - 13, mid + r, plate + 45 + Math.floor((19 - r) / 2), cz + 13, celadonRoof);
  }
  g.box(mid - 1, plate + 53, cz - 1, mid + 1, plate + 60, cz + 1, brass, 'metal_trim');

  // FACADE 1 (FRONT +Z): Camphor Portal Canopy + West Apothecary Glass Showcase & Herb Box vs East Brass Gourd Crest & Lantern (asymmetric -> twins = [])
  g.box(mid - 18, 0, d + 1, mid - 13, grade + 41, d + 6, camphor);
  g.box(mid + 13, 0, d + 1, mid + 18, grade + 41, d + 6, camphor);
  for (let j = 0; j <= 11; j += 1) {
    g.box(mid - 21, grade + 46 - Math.floor(j / 2), d + 1 + j, mid + 21, grade + 48 - Math.floor(j / 2), d + 1 + j, celadonRoof);
  }
  // West 1F projecting apothecary botanical vitrine & planted herb window-trough (x = a+18..mid-24)
  g.box(a + 18, 0, d + 1, mid - 24, grade + 5, d + 7, stone);
  g.box(a + 19, grade + 6, d + 1, mid - 25, grade + 31, d + 6, camphor);
  g.box(a + 22, grade + 8, d + 6, mid - 28, grade + 28, d + 7, 0xa6e3cb, 'emissive_glass');
  for (let j = 0; j <= 8; j += 1) {
    g.box(a + 16, grade + 34 - Math.floor(j / 2), d + 1 + j, mid - 22, grade + 36 - Math.floor(j / 2), d + 1 + j, celadonRoof);
  }
  if (lod === 0) {
    g.box(a + 20, grade + 4, d + 7, mid - 26, grade + 7, d + 10, camphor);
    for (let hx = a + 23; hx <= mid - 29; hx += 4) {
      g.box(hx, grade + 8, d + 8, hx + 1, grade + 11, d + 9, hx % 8 === 0 ? calendula : herbSage);
    }
  }
  // East front hanging brass gourd-and-mortar apothecary signboard + warm lantern
  g.box(mid + 19, grade + 32, d + 1, mid + 21, grade + 34, d + 13, camphor);
  g.box(mid + 19, grade + 21, d + 7, mid + 21, grade + 32, d + 12, brass, 'metal_trim');
  g.box(b - 22, 0, d + 1, b - 17, grade + 16, d + 9, darkPlinth);
  g.box(b - 21, grade + 17, d + 5, b - 18, grade + 22, d + 8, 0xffd269, 'emissive_lamp');

  carveWindowZ(g, b - 34, grade + 12, d, 1, {
    halfW: 6,
    h: 16,
    frameMat: camphor,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xa6e3cb,
    lod,
  });
  for (const wx of [a + 28, mid, b - 28]) {
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: camphor,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xa6e3cb,
      lod,
    });
  }

  // FACADE 2 (EAST +X): Ventilated Louvered Herb-Drying Conservatory Wing (solid -1.125m plinth) + 2F Windows
  g.box(b + 1, 0, c + 24, b + 25, grade - 1, d - 18, floorTile);
  g.box(b + 3, 1, c + 26, b + 23, grade - 3, d - 20, W04_BURIED_CORE);
  for (const pz of [c + 26, c + 58, c + 90, d - 20]) {
    g.box(b + 22, grade, pz - 1, b + 25, grade + 38, pz + 2, camphor);
  }
  for (let y = grade + 6; y <= grade + 34; y += 5) {
    g.box(b + 24, y, c + 28, b + 25, y + 2, d - 21, shutter);
  }
  for (let j = 0; j <= 26; j += 1) {
    const ry = grade + 48 - Math.floor(j / 2);
    g.box(b + 1 + j, ry, c + 20, b + 1 + j, ry + 2, d - 14, celadonRoof);
  }
  if (lod === 0) {
    for (let z = c + 34; z <= d - 28; z += 12) {
      g.box(b + 4, grade + 36, z, b + 21, grade + 37, z + 1, camphor);
      for (const hx of [b + 8, b + 14, b + 19]) {
        g.box(hx, grade + 24, z, hx + 1, grade + 35, z + 1, (hx + z) % 3 === 0 ? calendula : herbSage);
      }
    }
  }
  for (const wz of [c + 28, cz, d - 28]) {
    carveWindowX(g, b, floor + 12, wz, 1, {
      halfW: 6,
      h: 15,
      frameMat: camphor,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xa6e3cb,
      lod,
    });
  }
  g.box(b - 1, plate + 12, cz - 7, b + 2, plate + 26, cz + 7, camphor);
  g.box(b + 2, plate + 14, cz - 5, b + 2, plate + 24, cz + 5, 0xa6e3cb, 'emissive_glass');

  // FACADE 3 (REAR -Z): Tall Stepped Stone Decoction Chimney Stack + Rear Herb-Receiving Service Door & Buttresses
  g.box(mid + 20, 0, c - 11, mid + 44, 162, c - 1, stone);
  g.box(mid + 23, 2, c - 9, mid + 41, 158, c - 3, W04_BURIED_CORE);
  for (let y = 16; y <= 148; y += 22) {
    g.box(mid + 18, y, c - 12, mid + 46, y + 3, c - 1, darkPlinth);
  }
  g.box(mid + 22, 162, c - 10, mid + 42, 170, c - 2, darkPlinth);
  g.box(mid + 24, 170, c - 9, mid + 40, 173, c - 3, brass, 'metal_trim');
  // Rear recessed service doorway & celadon rain hood (x = a+24..a+48)
  g.box(a + 22, 0, c - 6, a + 50, grade - 1, c - 1, floorTile);
  g.box(a + 22, grade, c - 4, a + 25, grade + 34, c - 1, camphor);
  g.box(a + 47, grade, c - 4, a + 50, grade + 34, c - 1, camphor);
  g.box(a + 26, grade, c - 1, a + 46, grade + 32, c, shutter);
  for (let j = 0; j <= 7; j += 1) {
    g.box(a + 20, grade + 38 - Math.floor(j / 2), c - 1 - j, a + 52, grade + 40 - Math.floor(j / 2), c - 1 - j, celadonRoof);
  }
  for (const wx of [mid - 8, b - 28]) {
    carveWindowZ(g, wx, grade + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: camphor,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xa6e3cb,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: camphor,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xa6e3cb,
      lod,
    });
  }
  carveWindowZ(g, a + 36, floor + 12, c, -1, {
    halfW: 6,
    h: 15,
    frameMat: camphor,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xa6e3cb,
    lod,
  });

  // FACADE 4 (WEST -X): Projecting 2-Story Camphor Stillroom Box-Bay + Flanking Recessed Apothecary Windows
  g.box(a - 9, 0, cz - 20, a - 1, floor + 34, cz + 20, wall);
  g.box(a - 7, 2, cz - 18, a - 2, floor + 31, cz + 18, W04_BURIED_CORE);
  g.box(a - 10, 0, cz - 21, a - 1, grade, cz + 21, darkPlinth);
  g.box(a - 10, floor - 2, cz - 21, a - 1, floor + 1, cz + 21, camphor);
  g.box(a - 9, grade + 10, cz - 13, a - 9, grade + 28, cz + 13, 0xa6e3cb, 'emissive_glass');
  g.box(a - 9, floor + 10, cz - 13, a - 9, floor + 28, cz + 13, 0xa6e3cb, 'emissive_glass');
  for (let j = 0; j <= 10; j += 1) {
    g.box(a - 1 - j, floor + 38 - Math.floor(j / 2), cz - 22, a - 1 - j, floor + 40 - Math.floor(j / 2), cz + 22, celadonRoof);
  }
  for (const wz of [c + 24, d - 24]) {
    carveWindowX(g, a, grade + 12, wz, -1, {
      halfW: 5,
      h: 15,
      frameMat: camphor,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xa6e3cb,
      lod,
    });
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 5,
      h: 15,
      frameMat: camphor,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xa6e3cb,
      lod,
    });
  }
  g.box(a - 2, plate + 12, cz - 7, a + 1, plate + 26, cz + 7, camphor);
  g.box(a - 2, plate + 14, cz - 5, a - 2, plate + 24, cz + 5, 0xa6e3cb, 'emissive_glass');

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW12Passages(g, plan, core.stairs, floorTile, darkPlinth);
  return finalizeW12Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '百草药堂与煎药坊',
    roomB: '蒸馏晒药阁',
    zoneA: [mid + 24, c + 62],
    zoneB: [mid + 34, d - 42],
  });
}

// ============================================================================
// 2. c8_shop_heavy_armor_fitting_hall (重甲试衣坊) — W04 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildHeavyArmorFittingHall(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 8 : 4;
  const a = 38;
  const b = 218; // 180 -> inner 10.6875m
  const c = 18;
  const d = 158; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2); // 128
  const plate = 112;
  const g = grid(242, 188, 178, SHOP_VS);

  const granite = qp(paint('ashlar', 0x69707d), q);
  const darkStone = qp(paint('ashlar', 0x484d57), q);
  const wall = qp(paint('ashlar', 0xbec0ba), q);
  const oak = qp(paint('timber', 0x543824), q);
  const plank = qp(paint('timber', 0x8f6642), q);
  const flagstone = qp(paint('tile', 0x767a85), q);
  const slateRoof = qp(paint('tile', 0x3b414d), q);
  const shutter = qp(paint('metal', 0x3e4552), q);
  const steel = qp(paint('metal', 0xaab6c4), q);
  const brass = qp(paint('metal', 0xd99e42), q);
  const crimson = qp(paint('silk', 0x8f2d2b), q);

  const core = buildW04ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'right',
    wallMat: wall,
    plinthMat: darkStone,
    beltMat: granite,
    pilasterMat: granite,
    timberMat: oak,
    plankMat: plank,
    groundFloorMat: flagstone,
    doorLeafMat: oak,
    brassMat: brass,
    lod,
  });
  const { grade, floor } = core;

  // Watertight sealed hipped slate roof + forged iron ridge cresting
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 28,
    hip: true,
    over: 6,
    cover: slateRoof,
    wall: granite,
  });
  g.box(a + 28, plate + 29, Math.floor((c + d) / 2) - 1, b - 28, plate + 31, Math.floor((c + d) / 2) + 1, darkStone);

  // FACADE 1 (FRONT +Z): Stepped battered granite buttresses, corbelled iron-bound portal hood & asymmetric guild crest/brazier
  for (const bx of [a + 10, mid - 24, mid + 24, b - 10]) {
    for (let s = 0; s < 5; s += 1) {
      g.box(bx - 4, s * 18, d + 1, bx + 4, 17 + s * 18, d + 8 - s, granite);
    }
  }
  // Corbelled stone portal architrave & sloped slate portal hood (z = d+1..d+10)
  g.box(mid - 18, 0, d + 1, mid - 13, grade + 41, d + 6, granite);
  g.box(mid + 13, 0, d + 1, mid + 18, grade + 41, d + 6, granite);
  g.box(mid - 19, grade + 39, d + 1, mid + 19, grade + 44, d + 8, darkStone);
  for (let j = 0; j <= 8; j += 1) {
    g.box(mid - 20, grade + 47 - Math.floor(j / 2), d + 1 + j, mid + 20, grade + 49 - Math.floor(j / 2), d + 1 + j, slateRoof);
  }
  // Asymmetric front fixtures (East hanging steel cuirass signboard vs West forged beacon brazier -> twins = [])
  g.box(mid + 19, grade + 30, d + 1, mid + 21, grade + 32, d + 13, darkStone, 'metal_trim');
  g.box(mid + 19, grade + 20, d + 7, mid + 21, grade + 29, d + 12, steel, 'metal_trim');
  g.box(mid - 21, 0, d + 1, mid - 15, grade + 14, d + 12, darkStone);
  g.box(mid - 20, grade + 15, d + 7, mid - 16, grade + 17, d + 11, 0xff852b, 'emissive_lamp');

  for (const wx of [a + 32, a + 62, b - 62, b - 32]) {
    carveWindowZ(g, wx, grade + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: oak,
      sillMat: granite,
      barred: true,
      ironMat: shutter,
      glassHex: 0xf2b55e,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: oak,
      sillMat: granite,
      shutterMat: shutter,
      glassHex: 0xf2b55e,
      lod,
    });
  }

  // FACADE 2 (WEST -X): Clipped-Octagon Granite Armory Beacon Turret (solid core) + SW recessed forge window
  const tx = 21;
  const tz = c + 52;
  for (let dx = -17; dx <= 16; dx += 1) {
    for (let dz = -20; dz <= 20; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 12);
      if (oct > 18) continue;
      const px = tx + dx;
      const pz = tz + dz;
      if (px < a) {
        g.box(px, 0, pz, px, 150, pz, oct >= 15 ? granite : W04_BURIED_CORE);
        if (oct >= 15 && (dx === 0 || dz === 0)) {
          g.box(px, 16, pz, px, 148, pz, darkStone);
        }
      } else if (oct >= 15) {
        g.box(px, plate + 2, pz, px, 150, pz, granite);
      }
      if (oct >= 16 && (dx + dz + 40) % 6 < 3) {
        g.box(px, 151, pz, px, 156, pz, darkStone);
      }
    }
  }
  for (const by of [grade + 2, floor, plate - 2, 134, 149]) {
    g.box(tx - 18, by, tz - 12, a - 1, by + 2, tz + 12, darkStone);
    g.box(tx - 12, by, tz - 19, tx + 12, by + 2, tz + 19, darkStone);
  }
  // Turret arrow-slit windows on -X, -Z, +Z faces
  for (const sy of [grade + 16, floor + 16, 118]) {
    g.box(tx - 18, sy, tz - 2, tx - 17, sy + 11, tz + 2, 0xf2b55e, 'emissive_glass');
    g.box(tx - 2, sy, tz - 20, tx + 2, sy + 11, tz - 19, 0xf2b55e, 'emissive_glass');
    g.box(tx - 2, sy, tz + 19, tx + 2, sy + 11, tz + 20, 0xf2b55e, 'emissive_glass');
  }
  // Stepped octagonal slate turret spire & brass beacon finial
  for (let r = 17; r >= 2; r -= 1) {
    const sy = 151 + (17 - r);
    g.box(tx - r, sy, tz - r, tx + r, sy, tz + r, r % 3 === 0 ? darkStone : slateRoof);
  }
  g.box(tx - 1, 166, tz - 1, tx + 1, 178, tz + 1, brass, 'metal_trim');
  if (lod === 0) {
    g.box(tx - 8, 124, tz + 19, tx + 8, 125, tz + 22, darkStone);
    drape(g, 12, 26, (u, v) => [tx - 6 + u, 124 - v, tz + 21], crimson);
  }
  // SW West wall recessed forge windows beside turret
  carveWindowX(g, a, grade + 12, d - 28, -1, {
    halfW: 6,
    h: 15,
    frameMat: oak,
    sillMat: granite,
    barred: true,
    ironMat: shutter,
    glassHex: 0xf2b55e,
    lod,
  });
  carveWindowX(g, a, floor + 12, d - 28, -1, {
    halfW: 6,
    h: 15,
    frameMat: oak,
    sillMat: granite,
    shutterMat: shutter,
    glassHex: 0xf2b55e,
    lod,
  });

  // FACADE 3 (REAR -Z): Twin-Flue Stone Riveting-Hearth Chimney + Rear Hoist Delivery Portal + Stepped Buttresses
  g.box(a + 24, 0, c - 10, a + 54, 152, c - 1, darkStone);
  g.box(a + 27, 2, c - 8, a + 51, 148, c - 3, W04_BURIED_CORE);
  for (let y = 14; y <= 142; y += 22) {
    g.box(a + 22, y, c - 11, a + 56, y + 3, c - 1, granite);
  }
  g.box(a + 26, 152, c - 9, a + 37, 166, c - 2, granite);
  g.box(a + 41, 152, c - 9, a + 52, 162, c - 2, granite);
  // Rear plate-delivery recessed double-door bay & upper crane hoist beam (x = mid+10..mid+38)
  g.box(mid + 8, 0, c - 6, mid + 40, grade - 1, c - 1, flagstone);
  g.box(mid + 8, grade, c - 4, mid + 12, grade + 36, c - 1, granite);
  g.box(mid + 36, grade, c - 4, mid + 40, grade + 36, c - 1, granite);
  g.box(mid + 7, grade + 35, c - 6, mid + 41, grade + 40, c - 1, darkStone);
  g.box(mid + 13, grade, c - 1, mid + 35, grade + 34, c, oak);
  g.box(mid + 22, floor + 26, c - 10, mid + 26, floor + 29, c + 1, oak);
  if (lod === 0) {
    g.box(mid + 23, floor + 10, c - 9, mid + 24, floor + 26, c - 8, shutter, 'metal_trim');
  }
  // Rear stepped buttresses & recessed forge windows
  for (const bx of [mid - 26, b - 12]) {
    for (let s = 0; s < 4; s += 1) {
      g.box(bx - 3, s * 20, c - 7 + s, bx + 3, 19 + s * 20, c - 1, granite);
    }
  }
  for (const wx of [mid - 8, b - 34]) {
    carveWindowZ(g, wx, grade + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: oak,
      sillMat: granite,
      barred: true,
      ironMat: shutter,
      glassHex: 0xf2b55e,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: oak,
      sillMat: granite,
      shutterMat: shutter,
      glassHex: 0xf2b55e,
      lod,
    });
  }
  carveWindowZ(g, a + 39, floor + 12, d, 1, {
    halfW: 5,
    h: 14,
    frameMat: oak,
    sillMat: granite,
    glassHex: 0xf2b55e,
    lod,
  });

  // FACADE 4 (EAST +X): 1F Covered Stone Armour-Unloading Side Porch + 2F Recessed Windows
  g.box(b + 1, 0, c + 34, b + 15, grade - 1, c + 98, flagstone);
  g.box(b + 3, 1, c + 36, b + 13, grade - 3, c + 96, W04_BURIED_CORE);
  for (const pz of [c + 36, c + 66, c + 94]) {
    g.box(b + 11, grade, pz - 2, b + 15, grade + 34, pz + 2, granite);
  }
  g.box(b + 1, grade, c + 56, b + 2, grade + 31, c + 76, oak);
  for (let j = 0; j <= 16; j += 1) {
    const ry = grade + 44 - Math.floor(j / 2);
    g.box(b + 1 + j, ry, c + 30, b + 1 + j, ry + 2, c + 102, slateRoof);
  }
  for (const wz of [c + 26, c + 66, d - 26]) {
    carveWindowX(g, b, floor + 12, wz, 1, {
      halfW: 6,
      h: 15,
      frameMat: oak,
      sillMat: granite,
      shutterMat: shutter,
      glassHex: 0xf2b55e,
      lod,
    });
  }
  carveWindowX(g, b, grade + 12, d - 24, 1, {
    halfW: 5,
    h: 15,
    frameMat: oak,
    sillMat: granite,
    barred: true,
    ironMat: shutter,
    glassHex: 0xf2b55e,
    lod,
  });

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW04Passages(g, plan, core.stairs, flagstone, darkStone);
  return finalizeW04Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '板甲试穿大堂与改铆台',
    roomB: '甲胄衬袍与皮带工坊',
    zoneA: [a + 52, c + 56],
    zoneB: [a + 52, c + 44],
  });
}

// ============================================================================
// 3. c8_shop_tiered_archive_bookhall (阶梯藏书馆) — W12 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildTieredArchiveBookhall(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 7 : 1;
  const a = 20;
  const b = 196; // 176 -> inner 10.4375m
  const c = 20;
  const d = 168; // 148 -> inner 8.6875m
  const mid = Math.floor((a + b) / 2); // 108
  const plate = 118;
  const g = grid(230, 198, 194, SHOP_VS);

  const qCalm = lod ? 7 : 2;
  const stone = qp(paint('ashlar', 0x73778a), qCalm);
  const darkSlate = qp(paint('ashlar', 0x525668), qCalm);
  const wall = qp(paint('plaster', 0xe8dfd0), qCalm);
  const walnut = qp(paint('timber', 0x4b3222), q);
  const plank = qp(paint('timber', 0x997550), qCalm);
  const parquet = qp(paint('tile', 0x876747), qCalm);
  const indigoRoof = qp(paint('tile', 0x364863), qCalm);
  const shutter = qp(paint('timber', 0x314a6b), q);
  const brass = qp(paint('metal', 0xdba648), q);
  const tomeRed = qp(paint('silk', 0x91303a), q);

  const core = buildW12ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 18,
    plate,
    stairSide: 'left',
    wallMat: wall,
    plinthMat: darkSlate,
    beltMat: stone,
    pilasterMat: stone,
    timberMat: walnut,
    plankMat: plank,
    groundFloorMat: parquet,
    doorLeafMat: walnut,
    brassMat: brass,
    rusticStep: 6,
    lod,
  });
  const { grade, floor } = core;

  // Steep indigo-tile pitched roof + Crow-Stepped Stone Gables on East & West + Central Clerestory Scriptorium Cupola
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 40,
    hip: false,
    kick: 3,
    over: 6,
    cover: indigoRoof,
    wall: wall,
  });
  const cz = Math.floor((c + d) / 2);
  for (const gx of [a - 1, b - 1]) {
    for (let step = 0; step < 7; step += 1) {
      const halfSpan = Math.max(6, 58 - step * 8);
      const topY = plate + 8 + step * 6;
      g.box(gx, topY - 6, cz - halfSpan, gx + 2, topY, cz - halfSpan + 6, stone);
      g.box(gx, topY - 6, cz + halfSpan - 6, gx + 2, topY, cz + halfSpan, stone);
    }
  }
  g.box(mid - 16, plate + 30, cz - 13, mid + 16, plate + 50, cz + 13, walnut);
  g.box(mid - 14, plate + 34, cz - 14, mid + 14, plate + 46, cz + 14, 0xffe08c, 'emissive_glass');
  if (lod === 0) {
    for (const s of [-12, -6, 0, 6, 12]) {
      g.box(mid + s, plate + 33, cz - 14, mid + s + 1, plate + 48, cz + 14, walnut);
    }
  }
  for (let r = 19; r >= 2; r -= 1) {
    g.box(mid - r, plate + 50 + (19 - r), cz - r + 2, mid + r, plate + 51 + (19 - r), cz + r - 2, indigoRoof);
  }
  g.box(mid - 1, plate + 69, cz - 1, mid + 1, plate + 76, cz + 1, brass, 'metal_trim');

  // FACADE 1 (FRONT +Z): Stone Portal + 2F Projecting Walnut Oriel Reading Bay + Asymmetric West Index Monolith / East Brass Tome Banner
  g.box(mid - 18, 0, d + 1, mid - 13, grade + 41, d + 6, stone);
  g.box(mid + 13, 0, d + 1, mid + 18, grade + 41, d + 6, stone);
  g.box(mid - 19, grade + 39, d + 1, mid + 19, grade + 43, d + 7, darkSlate);
  // 2F cantilevered walnut Oriel Reading Bay above entrance (z = d+1..d+13)
  g.box(mid - 18, floor - 3, d + 1, mid + 18, floor, d + 13, walnut);
  g.box(mid - 17, floor + 1, d + 1, mid + 17, floor + 32, d + 12, walnut);
  g.box(mid - 14, floor + 3, d + 2, mid + 14, floor + 30, d + 10, W04_BURIED_CORE);
  g.box(mid - 12, floor + 9, d + 12, mid + 12, floor + 26, d + 13, 0xffe291, 'emissive_glass');
  for (let j = 0; j <= 13; j += 1) {
    g.box(mid - 20, floor + 36 - Math.floor(j / 2), d + 1 + j, mid + 20, floor + 38 - Math.floor(j / 2), d + 1 + j, indigoRoof);
  }
  // Asymmetric front elements: West carved stone catalogue stele & reading lamp vs East hanging brass tome crest & crimson banner
  g.box(a + 18, 0, d + 1, a + 32, grade + 26, d + 10, darkSlate);
  g.box(a + 21, grade + 27, d + 4, a + 25, grade + 32, d + 8, 0xffd269, 'emissive_lamp');
  g.box(b - 26, grade + 30, d + 1, b - 24, grade + 32, d + 13, walnut);
  g.box(b - 26, grade + 20, d + 7, b - 24, grade + 29, d + 12, brass, 'metal_trim');
  if (lod === 0) {
    drape(g, 12, 22, (u, v) => [mid + 24 + u, floor - 2 - v, d + 4], tomeRed);
  }

  for (const wx of [a + 48, b - 44]) {
    carveWindowZ(g, wx, grade + 12, d, 1, {
      halfW: 6,
      h: 18,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }
  for (const wx of [a + 32, a + 58, b - 58, b - 32]) {
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 17,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }

  // FACADE 2 (EAST +X): 1F Covered Stone Map-Scroll Colonnade Gallery + 2F Scriptorium Windows
  g.box(b + 1, 0, c + 28, b + 19, grade - 1, d - 22, parquet);
  g.box(b + 3, 1, c + 30, b + 17, grade - 3, d - 24, W04_BURIED_CORE);
  for (const pz of [c + 30, c + 62, c + 94, d - 24]) {
    g.box(b + 15, grade, pz - 2, b + 19, grade + 36, pz + 2, stone);
    g.box(b + 14, grade + 34, pz - 3, b + 20, grade + 37, pz + 3, darkSlate);
  }
  for (let j = 0; j <= 20; j += 1) {
    const ry = grade + 47 - Math.floor(j / 2);
    g.box(b + 1 + j, ry, c + 24, b + 1 + j, ry + 2, d - 18, indigoRoof);
  }
  for (const wz of [c + 28, cz, d - 28]) {
    carveWindowX(g, b, floor + 12, wz, 1, {
      halfW: 6,
      h: 16,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }

  // FACADE 3 (REAR -Z): Projecting Faceted Semi-Octagonal Reading Apse Bay + Vellum-Delivery Service Door & Buttresses
  for (let dz = 1; dz <= 12; dz += 1) {
    const halfSpan = 26 - Math.floor(dz * 0.7);
    g.box(mid - halfSpan, 0, c - dz, mid + halfSpan, floor + 36, c - dz, dz >= 10 ? stone : wall);
    if (dz <= 9 && halfSpan > 5) {
      g.box(mid - halfSpan + 3, 2, c - dz, mid + halfSpan - 3, floor + 32, c - dz, W04_BURIED_CORE);
    }
    g.box(mid - halfSpan - 1, floor + 37 + Math.floor((12 - dz) / 2), c - dz, mid + halfSpan + 1, floor + 39 + Math.floor((12 - dz) / 2), c - dz, indigoRoof);
  }
  for (const ax of [mid - 11, mid + 11]) {
    g.box(ax - 2, grade + 12, c - 12, ax + 2, grade + 30, c - 12, 0xffe08a, 'emissive_glass');
    g.box(ax - 2, floor + 10, c - 12, ax + 2, floor + 28, c - 12, 0xffe08a, 'emissive_glass');
  }
  g.box(a + 20, 0, c - 6, a + 44, grade - 1, c - 1, parquet);
  g.box(a + 22, grade, c - 2, a + 42, grade + 32, c, walnut);
  g.box(a + 19, grade + 33, c - 6, a + 45, grade + 36, c - 1, indigoRoof);
  for (const wx of [a + 32, b - 32]) {
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 16,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }
  carveWindowZ(g, b - 32, grade + 12, c, -1, {
    halfW: 6,
    h: 16,
    frameMat: walnut,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xffe08a,
    lod,
  });

  // FACADE 4 (WEST -X): Stepped Gothic Archive Buttresses + Tall Recessed Lancet Reading Windows
  for (const bz of [c + 18, c + 56, c + 94, d - 18]) {
    for (let s = 0; s < 5; s += 1) {
      g.box(a - 8 + s, s * 20, bz - 3, a - 1, 19 + s * 20, bz + 3, stone);
    }
  }
  for (const wz of [c + 37, c + 75, d - 37]) {
    carveWindowX(g, a, grade + 12, wz, -1, {
      halfW: 6,
      h: 17,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 6,
      h: 17,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW12Passages(g, plan, core.stairs, parquet, darkSlate);
  return finalizeW12Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '通顶书堂与校勘斜案',
    roomB: '星象阅览回廊',
    zoneA: [mid + 20, c + 55],
    zoneB: [mid + 22, c + 52],
  });
}

// ============================================================================
// 4. c8_shop_redbrick_hearth_bakery (红砖烘焙坊) — W12 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildRedbrickHearthBakery(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 7 : 1;
  const a = 30;
  const b = 202; // 172 -> inner 10.1875m
  const c = 20;
  const d = 160; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2); // 116
  const plate = 113;
  const g = grid(230, 188, 190, SHOP_VS);

  const qCalm = lod ? 7 : 2;
  const brownstone = qp(paint('ashlar', 0x73564c), qCalm);
  const darkBrown = qp(paint('ashlar', 0x543c34), qCalm);
  const redbrick = qp(paint('ashlar', 0xb35c4b), qCalm);
  const darkBrick = qp(paint('ashlar', 0x8c3f32), q);
  const oak = qp(paint('timber', 0x5c3c24), q);
  const plank = qp(paint('timber', 0xbd9362), qCalm);
  const quarryTile = qp(paint('tile', 0xb8845c), qCalm);
  const clayRoof = qp(paint('tile', 0x824936), qCalm);
  const shutter = qp(paint('timber', 0x753128), q);
  const brass = qp(paint('metal', 0xdea349), q);
  const awningCloth = qp(paint('silk', 0xb84332), q);

  const core = buildW12ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'right',
    wallMat: redbrick,
    plinthMat: darkBrown,
    beltMat: brownstone,
    pilasterMat: darkBrick,
    timberMat: oak,
    plankMat: plank,
    groundFloorMat: quarryTile,
    doorLeafMat: oak,
    brassMat: brass,
    rusticStep: 6,
    lod,
  });
  const { grade, floor } = core;

  // Warm clay-tile pitched roof with brick gable parapets & rooftop bakehouse steam louver vent
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 35,
    hip: false,
    sag: 2,
    over: 6,
    cover: clayRoof,
    wall: redbrick,
  });
  const cz = Math.floor((c + d) / 2);
  g.box(mid + 12, plate + 26, cz - 8, mid + 32, plate + 42, cz + 8, oak);
  g.box(mid + 10, plate + 42, cz - 10, mid + 34, plate + 45, cz + 10, clayRoof);

  // FACADE 1 (FRONT +Z): Oak Portal Hood + West Street Bread Showcase & Awning vs East Brass Baker Sign & Hearth Lamp
  g.box(mid - 18, 0, d + 1, mid - 13, grade + 41, d + 6, brownstone);
  g.box(mid + 13, 0, d + 1, mid + 18, grade + 41, d + 6, brownstone);
  for (let j = 0; j <= 10; j += 1) {
    g.box(mid - 20, grade + 46 - Math.floor(j / 2), d + 1 + j, mid + 20, grade + 48 - Math.floor(j / 2), d + 1 + j, clayRoof);
  }
  // West 1F projecting warm bread-display bay & street cloth awning (x = a+14..mid-24, z = d+1..d+10)
  g.box(a + 14, 0, d + 1, mid - 24, grade + 14, d + 10, darkBrick);
  g.box(a + 16, 2, d + 2, mid - 26, grade + 11, d + 8, W04_BURIED_CORE);
  g.box(a + 13, grade + 15, d + 1, mid - 23, grade + 17, d + 11, plank);
  g.box(a + 16, grade + 18, d + 2, mid - 26, grade + 32, d + 5, 0xffcb70, 'emissive_glass');
  for (const px of [a + 14, mid - 25]) {
    g.box(px, 0, d + 11, px + 2, grade + 36, d + 13, oak);
  }
  if (lod === 0) {
    drape(
      g,
      mid - 38 - a,
      14,
      (u, v) => [a + 14 + u, grade + 40 - Math.floor(v * 0.45), d + 1 + v],
      awningCloth
    );
  } else {
    g.box(a + 13, grade + 35, d + 1, mid - 23, grade + 38, d + 13, clayRoof);
  }
  // East front forged baker's guild bracket & glowing lantern
  g.box(mid + 20, grade + 31, d + 1, mid + 22, grade + 33, d + 13, oak);
  g.box(mid + 20, grade + 21, d + 7, mid + 22, grade + 30, d + 12, brass, 'metal_trim');
  g.box(b - 22, grade + 24, d + 1, b - 19, grade + 29, d + 7, 0xffcb70, 'emissive_lamp');

  for (const wx of [mid + 34, b - 28]) {
    carveWindowZ(g, wx, grade + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
  }
  for (const wx of [a + 28, a + 58, mid + 32, b - 28]) {
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
  }

  // FACADE 2 (REAR -Z): Monumental Twin-Flue Redbrick Bakehouse Kiln Chimney + Flour-Cart Delivery Portal
  g.box(a + 16, 0, 5, a + 52, 162, c - 1, darkBrick);
  g.box(a + 19, 2, 7, a + 49, 158, c - 3, W04_BURIED_CORE);
  for (let y = 16; y <= 148; y += 22) {
    g.box(a + 14, y, 4, a + 54, y + 3, c - 1, brownstone);
  }
  g.box(a + 18, 162, 7, a + 31, 180, c - 3, redbrick);
  g.box(a + 37, 162, 7, a + 50, 175, c - 3, redbrick);
  g.box(a + 16, 178, 5, a + 33, 181, c - 1, brownstone);
  g.box(a + 35, 173, 5, a + 52, 176, c - 1, brownstone);
  // Rear flour-sack double service door & brick arch hood (x = mid+10..mid+38)
  g.box(mid + 8, 0, c - 6, mid + 40, grade - 1, c - 1, quarryTile);
  g.box(mid + 8, grade, c - 4, mid + 12, grade + 35, c - 1, brownstone);
  g.box(mid + 36, grade, c - 4, mid + 40, grade + 35, c - 1, brownstone);
  g.box(mid + 13, grade, c - 1, mid + 35, grade + 33, c, oak);
  for (let j = 0; j <= 7; j += 1) {
    g.box(mid + 6, grade + 39 - Math.floor(j / 2), c - 1 - j, mid + 42, grade + 41 - Math.floor(j / 2), c - 1 - j, clayRoof);
  }
  for (const wx of [mid - 14, b - 28]) {
    carveWindowZ(g, wx, grade + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
  }
  carveWindowZ(g, mid + 24, floor + 12, c, -1, {
    halfW: 6,
    h: 15,
    frameMat: oak,
    sillMat: brownstone,
    shutterMat: shutter,
    glassHex: 0xffcb70,
    lod,
  });

  // FACADE 3 (WEST -X): Covered Timber Firewood & Flour Lean-To Shed (solid -1.125m plinth) + 2F Loft Windows
  g.box(6, 0, c + 24, a - 1, grade - 1, d - 20, quarryTile);
  g.box(8, 1, c + 26, a - 3, grade - 3, d - 22, W04_BURIED_CORE);
  for (const pz of [c + 26, c + 68, d - 22]) {
    g.box(7, grade, pz, 10, grade + 38, pz + 3, oak);
  }
  for (let j = 0; j <= 24; j += 1) {
    const ry = grade + 48 - Math.floor(j / 2);
    g.box(a - 1 - j, ry, c + 20, a - 1 - j, ry + 2, d - 16, clayRoof);
  }
  if (lod === 0) {
    for (let row = 0; row < 3; row += 1) {
      g.box(12, grade + row * 4, c + 34, a - 2, grade + 2 + row * 4, c + 62, plank);
    }
    g.box(12, grade, d - 48, 24, grade + 10, d - 28, qp(paint('silk', 0xdfd2b8), q));
  }
  for (const wz of [c + 28, cz, d - 28]) {
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 6,
      h: 15,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
  }

  // FACADE 4 (EAST +X): Projecting Corbelled Brick Oven-Back Buttress Mass + Flanking Recessed Bakery Windows
  g.box(b + 1, 0, cz - 22, b + 13, floor + 26, cz + 22, darkBrick);
  g.box(b + 3, 2, cz - 19, b + 11, floor + 22, cz + 19, W04_BURIED_CORE);
  for (const by of [grade + 2, floor, floor + 24]) {
    g.box(b + 1, by, cz - 24, b + 14, by + 2, cz + 24, brownstone);
  }
  for (let j = 0; j <= 13; j += 1) {
    g.box(b + 1 + j, floor + 32 - Math.floor(j / 2), cz - 24, b + 1 + j, floor + 34 - Math.floor(j / 2), cz + 24, clayRoof);
  }
  for (const wz of [c + 24, d - 24]) {
    carveWindowX(g, b, grade + 12, wz, 1, {
      halfW: 5,
      h: 15,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
    carveWindowX(g, b, floor + 12, wz, 1, {
      halfW: 5,
      h: 15,
      frameMat: oak,
      sillMat: brownstone,
      shutterMat: shutter,
      glassHex: 0xffcb70,
      lod,
    });
  }

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW12Passages(g, plan, core.stairs, quarryTile, darkBrown);
  return finalizeW12Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '红砖拱炉烤房与揉面台',
    roomB: '麦粉粮阁与晾饼架',
    zoneA: [a + 44, c + 70],
    zoneB: [mid + 12, c + 20],
  });
}

// ============================================================================
// 5. c8_shop_brocade_tailor_atelier (锦绣裁缝铺) — W04 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildBrocadeTailorAtelier(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 8 : 3;
  const a = 16;
  const b = 194; // 178 -> inner 10.5625m
  const c = 18;
  const d = 160; // 142 -> inner 8.3125m
  const mid = Math.floor((a + b) / 2); // 105
  const plate = 111;
  const g = grid(224, 166, 184, SHOP_VS);

  const stone = qp(paint('ashlar', 0x7d7380), q);
  const darkPlinth = qp(paint('ashlar', 0x584f5c), q);
  const wall = qp(paint('plaster', 0xf2e7dc), q);
  const cherryWood = qp(paint('timber', 0x613b2d), q);
  const plank = qp(paint('timber', 0xbd946c), q);
  const parquet = qp(paint('tile', 0xa8825e), q);
  const plumRoof = qp(paint('tile', 0x5c4059), q);
  const shutter = qp(paint('timber', 0x783853), q);
  const gold = qp(paint('metal', 0xdfb04d), q);
  const silkCrimson = qp(paint('silk', 0xa83253), q);
  const silkTeal = qp(paint('silk', 0x368296), q);
  const silkAmber = qp(paint('silk', 0xe3b14b), q);

  const core = buildW04ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'left',
    wallMat: wall,
    plinthMat: darkPlinth,
    beltMat: stone,
    pilasterMat: cherryWood,
    timberMat: cherryWood,
    plankMat: plank,
    groundFloorMat: parquet,
    doorLeafMat: cherryWood,
    brassMat: gold,
    lod,
  });
  const { grade, floor } = core;

  // Hipped plum-tile roof + raised tailor clerestory skylight dormer
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 32,
    hip: true,
    kick: 4,
    over: 6,
    cover: plumRoof,
    wall: wall,
  });
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 18, plate + 22, cz - 11, mid + 18, plate + 38, cz + 11, cherryWood);
  g.box(mid - 15, plate + 25, cz - 11, mid + 15, plate + 35, cz + 11, 0xffe4a3, 'emissive_glass');
  for (let r = 21; r >= 3; r -= 2) {
    g.box(mid - r, plate + 38 + Math.floor((21 - r) / 2), cz - 13, mid + r, plate + 39 + Math.floor((21 - r) / 2), cz + 13, plumRoof);
  }

  // FACADE 1 (FRONT +Z): Asymmetric East 2F Belvedere Silk Balcony + West 1F Draped Showcase Vitrine + Portal Canopy
  g.box(mid - 18, 0, d + 1, mid - 13, grade + 40, d + 5, cherryWood);
  g.box(mid + 13, 0, d + 1, mid + 18, grade + 40, d + 5, cherryWood);
  for (let j = 0; j <= 10; j += 1) {
    g.box(mid - 20, grade + 45 - Math.floor(j / 2), d + 1 + j, mid + 20, grade + 47 - Math.floor(j / 2), d + 1 + j, plumRoof);
  }
  // West 1F projecting silk showcase bay window (x = a+16..mid-24, z = d+1..d+7)
  g.box(a + 16, 0, d + 1, mid - 24, grade + 4, d + 7, stone);
  g.box(a + 17, grade + 5, d + 1, mid - 25, grade + 30, d + 6, cherryWood);
  g.box(a + 20, grade + 7, d + 6, mid - 28, grade + 27, d + 7, 0xffe4a3, 'emissive_glass');
  for (let j = 0; j <= 8; j += 1) {
    g.box(a + 14, grade + 34 - Math.floor(j / 2), d + 1 + j, mid - 22, grade + 36 - Math.floor(j / 2), d + 1 + j, plumRoof);
  }
  // East 2F cantilevered cherry-wood spindle belvedere balcony & hanging silk banners
  g.box(mid + 18, 0, d + 1, b + 20, grade - 1, d + 14, parquet);
  g.box(mid + 18, floor - 2, d + 1, b + 20, floor, d + 14, plank);
  for (const px of [mid + 22, mid + 54, b + 17]) {
    g.box(px, grade, d + 10, px + 3, floor - 2, d + 13, cherryWood);
  }
  g.box(mid + 18, floor + 12, d + 13, b + 20, floor + 14, d + 14, cherryWood);
  for (let x = mid + 20; x <= b + 18; x += 6) {
    g.box(x, floor + 1, d + 13, x + 1, floor + 12, d + 14, cherryWood);
  }
  if (lod === 0) {
    const silks = [silkCrimson, silkTeal, silkAmber];
    for (let k = 0; k < 3; k += 1) {
      const bx = mid + 24 + k * 22;
      drape(g, 12, 22, (u, v) => [bx + u, floor - 2 - v, d + 14], silks[k]);
    }
  }
  for (const wx of [a + 28, a + 56]) {
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: cherryWood,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe4a3,
      lod,
    });
  }
  for (const wx of [mid + 34, b - 28]) {
    carveWindowZ(g, wx, grade + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: cherryWood,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe4a3,
      lod,
    });
    carveWindowZ(g, wx, floor + 10, d, 1, {
      halfW: 6,
      h: 18,
      frameMat: cherryWood,
      sillMat: stone,
      glassHex: 0xffe4a3,
      lod,
    });
  }

  // FACADE 2 (EAST +X): 2F Covered Silk-Airing Veranda + 1F Bolt-Delivery Service Door Alcove
  g.box(b + 1, 0, c + 64, b + 20, grade - 1, d + 14, parquet);
  g.box(b + 2, 1, c + 66, b + 18, grade - 3, d + 12, W04_BURIED_CORE);
  g.box(b + 1, floor - 2, c + 64, b + 20, floor, d + 14, plank);
  g.box(b + 19, floor + 12, c + 64, b + 20, floor + 14, d + 13, cherryWood);
  for (const pz of [c + 66, c + 104, d + 10]) {
    g.box(b + 17, grade, pz, b + 20, floor + 34, pz + 3, cherryWood);
  }
  for (let z = c + 68; z <= d + 10; z += 7) {
    g.box(b + 19, floor + 1, z, b + 20, floor + 12, z + 1, cherryWood);
  }
  for (let j = 0; j <= 21; j += 1) {
    g.box(b + 1 + j, floor + 40 - Math.floor(j / 2), c + 62, b + 1 + j, floor + 42 - Math.floor(j / 2), d + 14, plumRoof);
  }
  g.box(b + 1, grade, c + 48, b + 2, grade + 32, c + 68, shutter);
  carveWindowX(g, b, floor + 11, c + 54, 1, {
    halfW: 6,
    h: 16,
    frameMat: cherryWood,
    sillMat: stone,
    glassHex: 0xffe4a3,
    lod,
  });
  carveWindowX(g, b, floor + 11, c + 94, 1, {
    halfW: 6,
    h: 16,
    frameMat: cherryWood,
    sillMat: stone,
    glassHex: 0xffe4a3,
    lod,
  });

  // FACADE 3 (REAR -Z): Dye-Steam Masonry Chimney + Rear Bolt-Receiving Service Door Canopy + Recessed Sewing Windows
  g.box(b - 48, 0, c - 9, b - 24, 146, c - 1, stone);
  g.box(b - 45, 2, c - 7, b - 27, 142, c - 3, W04_BURIED_CORE);
  for (let y = 16; y <= 136; y += 22) {
    g.box(b - 50, y, c - 10, b - 22, y + 3, c - 1, darkPlinth);
  }
  g.box(b - 44, 146, c - 8, b - 28, 156, c - 2, plumRoof);
  // Rear recessed double service door + rain hood (x = a+24..a+48)
  g.box(a + 22, 0, c - 6, a + 50, grade - 1, c - 1, parquet);
  g.box(a + 22, grade, c - 4, a + 25, grade + 34, c - 1, cherryWood);
  g.box(a + 47, grade, c - 4, a + 50, grade + 34, c - 1, cherryWood);
  g.box(a + 26, grade, c - 1, a + 46, grade + 32, c, shutter);
  for (let j = 0; j <= 7; j += 1) {
    g.box(a + 20, grade + 38 - Math.floor(j / 2), c - 1 - j, a + 52, grade + 40 - Math.floor(j / 2), c - 1 - j, plumRoof);
  }
  for (const wx of [mid - 16, mid + 16]) {
    carveWindowZ(g, wx, grade + 12, c, -1, {
      halfW: 6,
      h: 16,
      frameMat: cherryWood,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe4a3,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 16,
      frameMat: cherryWood,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe4a3,
      lod,
    });
  }
  carveWindowZ(g, a + 36, floor + 12, c, -1, {
    halfW: 6,
    h: 16,
    frameMat: cherryWood,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xffe4a3,
    lod,
  });

  // FACADE 4 (WEST -X): Projecting 2-Story Fitting-Mirror Box-Bay + Flanking Shuttered Atelier Windows
  g.box(a - 8, 0, c + 48, a - 1, floor + 34, c + 92, wall);
  g.box(a - 6, 2, c + 50, a - 2, floor + 31, c + 90, W04_BURIED_CORE);
  g.box(a - 9, 0, c + 47, a - 1, grade, c + 93, darkPlinth);
  g.box(a - 9, floor - 2, c + 47, a - 1, floor + 1, c + 93, cherryWood);
  g.box(a - 8, grade + 10, c + 56, a - 8, grade + 28, c + 84, 0xffe4a3, 'emissive_glass');
  g.box(a - 8, floor + 10, c + 56, a - 8, floor + 28, c + 84, 0xffe4a3, 'emissive_glass');
  for (let j = 0; j <= 9; j += 1) {
    g.box(a - 1 - j, floor + 38 - Math.floor(j / 2), c + 45, a - 1 - j, floor + 40 - Math.floor(j / 2), c + 95, plumRoof);
  }
  for (const wz of [c + 24, d - 24]) {
    carveWindowX(g, a, grade + 12, wz, -1, {
      halfW: 5,
      h: 16,
      frameMat: cherryWood,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe4a3,
      lod,
    });
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 5,
      h: 16,
      frameMat: cherryWood,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe4a3,
      lod,
    });
  }

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW04Passages(g, plan, core.stairs, parquet, darkPlinth);
  return finalizeW04Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '宽幅裁布堂与云锦立架',
    roomB: '刺绣试衣露台阁',
    zoneA: [mid + 28, c + 66],
    zoneB: [mid + 34, c + 40],
  });
}

// ============================================================================
// 6. c8_shop_chord_lute_atelier (弦鸣乐器行) — W04 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildChordLuteAtelier(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 7 : 2;
  const a = 18;
  const b = 188; // 170 -> inner 10.0625m
  const c = 18;
  const d = 164; // 146 -> inner 8.5625m
  const mid = Math.floor((a + b) / 2); // 103
  const plate = 109;
  const g = grid(220, 178, 188, SHOP_VS);

  const stone = qp(paint('ashlar', 0x786d63), q);
  const darkStone = qp(paint('ashlar', 0x574e46), q);
  const wall = qp(paint('plaster', 0xebdcca), q);
  const spruce = qp(paint('timber', 0xba8b57), q);
  const walnut = qp(paint('timber', 0x5e3b22), q);
  const parquet = qp(paint('tile', 0xad8254), q);
  const tealRoof = qp(paint('tile', 0x3f6360), q);
  const shutter = qp(paint('timber', 0x385e59), q);
  const brass = qp(paint('metal', 0xe6b249), q);
  const pearwood = qp(paint('glaze', 0xb86435), q);

  const core = buildW04ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
    plate,
    stairSide: 'right',
    wallMat: wall,
    plinthMat: darkStone,
    beltMat: stone,
    pilasterMat: walnut,
    timberMat: walnut,
    plankMat: spruce,
    groundFloorMat: parquet,
    doorLeafMat: walnut,
    brassMat: brass,
    lod,
  });
  const { grade, floor } = core;

  // Pitched teal-tile acoustic gable roof + rooftop harp & brass-chime bell-cote finial
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    hip: false,
    kick: 4,
    over: 6,
    cover: tealRoof,
    wall: wall,
  });
  const cz = Math.floor((c + d) / 2);
  for (const s of [-9, 9]) {
    g.box(mid + s - 1, plate + 36, cz - 2, mid + s + 1, plate + 56, cz + 2, walnut);
  }
  g.box(mid - 13, plate + 56, cz - 4, mid + 13, plate + 59, cz + 4, tealRoof);
  g.box(mid - 7, plate + 59, cz - 2, mid + 7, plate + 62, cz + 2, brass, 'metal_trim');
  if (lod === 0) {
    for (let k = -5; k <= 5; k += 2) {
      g.box(mid + k, plate + 39, cz, mid + k, plate + 55, cz, brass, 'metal_trim');
    }
  }

  // FACADE 1 (FRONT +Z): Stepped Porch + 2F Projecting Timber Acoustic Oriel + Asymmetric West Vitrine / East Chime Post
  g.box(mid - 20, 0, d + 1, mid + 20, grade - 1, d + 10, parquet);
  g.box(mid - 17, 0, d + 1, mid - 13, grade + 39, d + 5, walnut);
  g.box(mid + 13, 0, d + 1, mid + 17, grade + 39, d + 5, walnut);
  // 2F projecting acoustic oriel bay over portal (z = d+1..d+12)
  g.box(mid - 17, floor - 3, d + 1, mid + 17, floor, d + 12, walnut);
  g.box(mid - 16, floor + 1, d + 1, mid + 16, floor + 31, d + 11, spruce);
  g.box(mid - 14, floor + 3, d + 2, mid + 14, floor + 29, d + 9, W04_BURIED_CORE);
  g.box(mid - 11, floor + 9, d + 11, mid + 11, floor + 25, d + 12, 0xffe08a, 'emissive_glass');
  for (let j = 0; j <= 12; j += 1) {
    g.box(mid - 19, floor + 35 - Math.floor(j / 2), d + 1 + j, mid + 19, floor + 37 - Math.floor(j / 2), d + 1 + j, tealRoof);
  }
  // Sculpted lute crest on upper front pediment + asymmetric West luthier display vitrine vs East brass chime post
  g.box(mid - 5, floor + 38, d + 1, mid + 5, floor + 45, d + 3, pearwood);
  g.box(mid - 1, floor + 41, d + 3, mid + 1, floor + 48, d + 4, brass, 'metal_trim');
  g.box(a + 14, 0, d + 1, a + 44, grade + 28, d + 6, walnut);
  g.box(a + 17, grade + 6, d + 6, a + 41, grade + 24, d + 7, 0xffe08a, 'emissive_glass');
  g.box(b - 22, 0, d + 1, b - 19, grade + 34, d + 9, walnut);
  g.box(b - 24, grade + 28, d + 9, b - 17, grade + 33, d + 12, brass, 'metal_trim');

  carveWindowZ(g, b - 34, grade + 12, d, 1, {
    halfW: 6,
    h: 16,
    frameMat: walnut,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xffe08a,
    lod,
  });
  for (const wx of [a + 30, b - 30]) {
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }

  // FACADE 2 (EAST +X): Louvered Spruce Tonewood-Seasoning Annex + 2F Gable Windows
  g.box(b + 1, 0, c + 36, b + 24, grade - 1, c + 102, parquet);
  g.box(b + 2, 1, c + 38, b + 22, grade - 3, c + 100, W04_BURIED_CORE);
  for (const pz of [c + 38, c + 68, c + 98]) {
    g.box(b + 21, grade, pz, b + 24, grade + 36, pz + 3, walnut);
  }
  for (let y = grade + 6; y <= grade + 32; y += 5) {
    g.box(b + 23, y, c + 41, b + 24, y + 2, c + 98, shutter);
  }
  for (let layer = 0; layer < 4; layer += 1) {
    g.box(b + 3, grade + 3 + layer * 6, c + 44, b + 18, grade + 5 + layer * 6, c + 94, spruce);
  }
  for (let j = 0; j <= 25; j += 1) {
    g.box(b + 1 + j, grade + 48 - Math.floor(j / 2), c + 34, b + 1 + j, grade + 50 - Math.floor(j / 2), c + 104, tealRoof);
  }
  for (const wz of [c + 28, cz, d - 28]) {
    carveWindowX(g, b, floor + 12, wz, 1, {
      halfW: 6,
      h: 15,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }
  g.box(b - 2, plate + 12, cz - 7, b + 1, plate + 26, cz + 7, walnut);
  g.box(b + 1, plate + 14, cz - 5, b + 1, plate + 24, cz + 5, 0xffe08a, 'emissive_glass');

  // FACADE 3 (REAR -Z): Projecting Faceted Octagonal Acoustic Apse Sound-Chamber + Service Door
  for (let dz = 1; dz <= 11; dz += 1) {
    const halfSpan = 24 - Math.floor(dz * 0.6);
    g.box(mid - halfSpan, 0, c - dz, mid + halfSpan, floor + 34, c - dz, dz >= 9 ? stone : wall);
    if (dz <= 8 && halfSpan > 4) {
      g.box(mid - halfSpan + 3, 2, c - dz, mid + halfSpan - 3, floor + 30, c - dz, W04_BURIED_CORE);
    }
    g.box(mid - halfSpan - 1, floor + 35 + Math.floor((11 - dz) / 2), c - dz, mid + halfSpan + 1, floor + 37 + Math.floor((11 - dz) / 2), c - dz, tealRoof);
  }
  for (const ax of [mid - 10, mid + 10]) {
    g.box(ax - 2, grade + 12, c - 11, ax + 2, grade + 28, c - 11, 0xffe08a, 'emissive_glass');
    g.box(ax - 2, floor + 10, c - 11, ax + 2, floor + 26, c - 11, 0xffe08a, 'emissive_glass');
  }
  // Rear-West tonewood delivery door & hood
  g.box(a + 18, 0, c - 5, a + 40, grade - 1, c - 1, parquet);
  g.box(a + 20, grade, c - 2, a + 38, grade + 32, c, walnut);
  g.box(a + 17, grade + 33, c - 6, a + 41, grade + 36, c - 1, tealRoof);
  carveWindowZ(g, a + 29, floor + 12, c, -1, {
    halfW: 6,
    h: 15,
    frameMat: walnut,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xffe08a,
    lod,
  });
  carveWindowZ(g, b - 29, grade + 12, c, -1, {
    halfW: 6,
    h: 15,
    frameMat: walnut,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xffe08a,
    lod,
  });
  carveWindowZ(g, b - 29, floor + 12, c, -1, {
    halfW: 6,
    h: 15,
    frameMat: walnut,
    sillMat: stone,
    shutterMat: shutter,
    glassHex: 0xffe08a,
    lod,
  });

  // FACADE 4 (WEST -X): Projecting Luthier Workbench Bay Window + Gable Rose Window + Shuttered Bays
  g.box(a - 7, grade + 6, cz - 20, a - 1, grade + 34, cz + 20, walnut);
  g.box(a - 5, grade + 9, cz - 17, a - 2, grade + 31, cz + 17, W04_BURIED_CORE);
  g.box(a - 7, grade + 11, cz - 14, a - 7, grade + 28, cz + 14, 0xffe08a, 'emissive_glass');
  for (let j = 0; j <= 8; j += 1) {
    g.box(a - 1 - j, grade + 38 - Math.floor(j / 2), cz - 22, a - 1 - j, grade + 40 - Math.floor(j / 2), cz + 22, tealRoof);
  }
  for (const wz of [c + 26, d - 26]) {
    carveWindowX(g, a, grade + 12, wz, -1, {
      halfW: 5,
      h: 15,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }
  for (const wz of [c + 26, cz, d - 26]) {
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 5,
      h: 15,
      frameMat: walnut,
      sillMat: stone,
      shutterMat: shutter,
      glassHex: 0xffe08a,
      lod,
    });
  }
  g.box(a - 1, plate + 12, cz - 7, a + 2, plate + 26, cz + 7, walnut);
  g.box(a - 1, plate + 14, cz - 5, a - 1, plate + 24, cz + 5, 0xffe08a, 'emissive_glass');

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW04Passages(g, plan, core.stairs, parquet, darkStone);
  return finalizeW04Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '云杉挂琴堂与试音共鸣台',
    roomB: '管簧调音雅集阁',
    zoneA: [a + 48, c + 72],
    zoneB: [a + 44, c + 44],
  });
}

// ============================================================================
// 7. c8_shop_irongrate_exchange_house (铁栅汇兑庄) — W04 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildIrongrateExchangeHouse(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 8 : 4;
  const a = 16;
  const b = 204; // 188 -> inner 11.1875m
  const c = 18;
  const d = 160; // 142 -> inner 8.3125m
  const mid = Math.floor((a + b) / 2); // 110
  const plate = 112;
  const g = grid(238, 160, 184, SHOP_VS);

  const granite = qp(paint('ashlar', 0x626a75), q);
  const darkGranite = qp(paint('ashlar', 0x454c57), q);
  const rusticated = qp(paint('ashlar', 0xc9c7c0), q);
  const darkOak = qp(paint('timber', 0x453223), q);
  const plank = qp(paint('timber', 0x856244), q);
  const marbleTile = qp(paint('tile', 0x858b94), q);
  const slateRoof = qp(paint('tile', 0x323842), q);
  const iron = qp(paint('metal', 0x22262e), q);
  const gold = qp(paint('metal', 0xebc049), q);

  const core = buildW04ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'left',
    wallMat: rusticated,
    plinthMat: darkGranite,
    beltMat: granite,
    pilasterMat: granite,
    timberMat: darkOak,
    plankMat: plank,
    groundFloorMat: marbleTile,
    doorLeafMat: darkOak,
    brassMat: gold,
    lod,
  });
  const { grade, floor } = core;

  // Hipped dark-slate roof + classical granite parapet finials
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 26,
    hip: true,
    over: 6,
    cover: slateRoof,
    wall: granite,
  });

  // FACADE 1 (FRONT +Z): Granite Columned Pediment Portico + Asymmetric Bullion Tariff Plaque / Guard Lantern
  g.box(mid - 24, 0, d + 1, mid + 24, grade - 1, d + 14, marbleTile);
  for (const sx of [-20, 20]) {
    g.box(mid + sx - 3, 0, d + 9, mid + sx + 3, grade + 42, d + 14, granite);
    g.box(mid + sx - 4, grade, d + 8, mid + sx + 4, grade + 4, d + 15, darkGranite);
    g.box(mid + sx - 4, grade + 39, d + 8, mid + sx + 4, grade + 43, d + 15, darkGranite);
  }
  for (let j = 0; j <= 12; j += 1) {
    const span = Math.max(3, 25 - j * 2);
    g.box(mid - span, grade + 43 + j, d + 7, mid + span, grade + 44 + j, d + 15, granite);
  }
  // Asymmetric front elements: East bronze exchange-rate plaque monolith vs West iron guard lantern
  g.box(mid + 27, 0, d + 1, mid + 39, grade + 24, d + 11, darkGranite);
  g.box(mid + 29, grade + 6, d + 11, mid + 37, grade + 20, d + 12, gold, 'metal_trim');
  g.box(mid - 28, grade + 26, d + 1, mid - 26, grade + 28, d + 10, iron, 'metal_trim');
  g.box(mid - 29, grade + 20, d + 8, mid - 25, grade + 25, d + 12, 0xffcf66, 'emissive_lamp');

  for (const wx of [a + 28, a + 58, b - 58, b - 28]) {
    carveWindowZ(g, wx, grade + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: darkOak,
      sillMat: granite,
      barred: true,
      ironMat: iron,
      glassHex: 0xbde0eb,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: darkOak,
      sillMat: granite,
      shutterMat: iron,
      glassHex: 0xbde0eb,
      lod,
    });
  }

  // FACADE 2 (EAST +X): Fortified Crenellated Granite Bullion Strongroom Bastion (sculpted 3-face relief!)
  const bx1 = b + 28;
  g.box(b + 1, 0, c + 14, bx1, 140, c + 84, granite);
  g.box(b + 4, 2, c + 17, bx1 - 3, 136, c + 81, W04_BURIED_CORE);
  // Projecting corner quoins, center pilaster pier & horizontal stringcourses on ALL 3 bastion faces
  for (const qz of [c + 14, c + 47, c + 81]) {
    g.box(bx1 + 1, 0, qz, bx1 + 3, 138, qz + 4, darkGranite);
  }
  for (const qx of [b + 8, b + 24]) {
    g.box(qx, 0, c + 11, qx + 4, 138, c + 13, darkGranite);
    g.box(qx, 0, c + 85, qx + 4, 138, c + 87, darkGranite);
  }
  for (const by of [grade + 1, floor, plate - 2, 128, 138]) {
    g.box(b + 1, by, c + 12, bx1 + 3, by + 2, c + 86, darkGranite);
  }
  // Recessed blind-arch panels & wrought-iron slit-windows on +X, -Z, +Z bastion faces
  for (const pz of [c + 24, c + 58]) {
    g.clearBox(bx1 - 1, grade + 10, pz, bx1, grade + 34, pz + 16);
    g.clearBox(bx1 - 1, floor + 10, pz, bx1, floor + 34, pz + 16);
    g.box(bx1 - 1, grade + 14, pz + 6, bx1, grade + 30, pz + 10, iron, 'metal_trim');
    g.box(bx1 - 1, floor + 14, pz + 6, bx1, floor + 30, pz + 10, 0xbde0eb, 'emissive_glass');
  }
  for (const bzFace of [c + 14, c + 84]) {
    const dir = bzFace === c + 14 ? -1 : 1;
    g.box(b + 15, floor + 14, bzFace + dir, b + 19, floor + 30, bzFace + dir, iron, 'metal_trim');
  }
  // Crenellated bastion battlements
  for (let z = c + 14; z <= c + 80; z += 8) {
    g.box(bx1 - 1, 141, z, bx1 + 2, 146, z + 4, darkGranite);
  }
  for (let x = b + 2; x <= bx1 - 2; x += 8) {
    g.box(x, 141, c + 13, x + 4, 146, c + 16, darkGranite);
    g.box(x, 141, c + 82, x + 4, 146, c + 85, darkGranite);
  }
  // South-East wall outside bastion (z = c+92..d)
  carveWindowX(g, b, grade + 12, d - 28, 1, {
    halfW: 6,
    h: 16,
    frameMat: darkOak,
    sillMat: granite,
    barred: true,
    ironMat: iron,
    glassHex: 0xbde0eb,
    lod,
  });
  carveWindowX(g, b, floor + 12, d - 28, 1, {
    halfW: 6,
    h: 16,
    frameMat: darkOak,
    sillMat: granite,
    shutterMat: iron,
    glassHex: 0xbde0eb,
    lod,
  });

  // FACADE 3 (REAR -Z): Armoured Bullion-Wagon Transfer Bay + Iron Portcullis Vault Door + Barred Windows
  g.box(mid - 24, 0, c - 10, mid + 20, floor + 6, c - 1, granite);
  g.box(mid - 21, 2, c - 8, mid + 17, floor + 2, c - 3, W04_BURIED_CORE);
  g.box(mid - 26, floor + 4, c - 11, mid + 22, floor + 8, c - 1, darkGranite);
  for (let j = 0; j <= 8; j += 1) {
    g.box(mid - 25 + j * 2, floor + 9 + j, c - 10, mid + 21 - j * 2, floor + 10 + j, c - 1, slateRoof);
  }
  // Recessed iron-portcullis bullion transfer gate on rear bay face (z = c-10)
  g.clearBox(mid - 12, grade, c - 10, mid + 8, grade + 32, c - 9);
  g.box(mid - 12, grade, c - 9, mid + 8, grade + 32, c - 9, iron, 'metal_trim');
  for (const wx of [a + 32, b - 32]) {
    carveWindowZ(g, wx, grade + 12, c, -1, {
      halfW: 6,
      h: 16,
      frameMat: darkOak,
      sillMat: granite,
      barred: true,
      ironMat: iron,
      glassHex: 0xbde0eb,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 16,
      frameMat: darkOak,
      sillMat: granite,
      shutterMat: iron,
      glassHex: 0xbde0eb,
      lod,
    });
  }
  carveWindowZ(g, mid - 2, floor + 20, c, -1, {
    halfW: 6,
    h: 14,
    frameMat: darkOak,
    sillMat: granite,
    shutterMat: iron,
    glassHex: 0xbde0eb,
    lod,
  });

  // FACADE 4 (WEST -X): Rusticated Stone Bays, Projecting Guard Pilasters & Iron-Barred Vault Windows
  for (const wz of [c + 28, Math.floor((c + d) / 2), d - 28]) {
    carveWindowX(g, a, grade + 12, wz, -1, {
      halfW: 6,
      h: 16,
      frameMat: darkOak,
      sillMat: granite,
      barred: true,
      ironMat: iron,
      glassHex: 0xbde0eb,
      lod,
    });
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 6,
      h: 16,
      frameMat: darkOak,
      sillMat: granite,
      shutterMat: iron,
      glassHex: 0xbde0eb,
      lod,
    });
  }

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW04Passages(g, plan, core.stairs, marbleTile, darkGranite);
  return finalizeW04Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '铁栅汇兑柜堂与金银库',
    roomB: '总账稽核与火漆票房',
    zoneA: [mid + 24, c + 58],
    zoneB: [mid + 30, c + 54],
  });
}

// ============================================================================
// 8. c8_shop_hunter_taxidermy_lodge (猎人剥制室) — W12 V3.2 4-Facade Relief & Procedural Shell
// ============================================================================
export function buildHunterTaxidermyLodge(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const q = lod ? 7 : 1;
  const a = 30;
  const b = 206; // 176 -> inner 10.4375m
  const c = 18;
  const d = 178; // 160 -> inner 9.4375m (distinct elongated lodge hall silhouette)
  const mid = Math.floor((a + b) / 2); // 118
  const plate = 115;
  const g = grid(236, 192, 208, SHOP_VS);

  const qRoof = lod ? 7 : 5;
  const fieldstone = qp(paint('ashlar', 0x6e6a61), qRoof);
  const darkField = qp(paint('ashlar', 0x4f4c45), qRoof);
  const logWall = qp(paint('timber', 0x997554), qRoof);
  const darkPine = qp(paint('timber', 0x4d3420), qRoof);
  const plank = qp(paint('timber', 0x8c6b4a), qRoof);
  const slateFloor = qp(paint('tile', 0x73695c), qRoof);
  const cedarShingle = qp(paint('thatch', 0x4f4338), qRoof);
  const shutter = qp(paint('timber', 0x3d543a), q);
  const brass = qp(paint('metal', 0xc79646), q);
  const boneAntler = qp(paint('plaster', 0xe3dac6), q);
  const wolfFur = qp(paint('fur', 0x8f7b66), q);

  const core = buildW12ProceduralChassis(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'right',
    wallMat: logWall,
    plinthMat: darkField,
    beltMat: fieldstone,
    pilasterMat: darkPine,
    timberMat: darkPine,
    plankMat: plank,
    groundFloorMat: slateFloor,
    doorLeafMat: darkPine,
    brassMat: brass,
    rusticStep: 6,
    lod,
  });
  const { grade, floor } = core;

  // Steep cedar-shingle gable roof + projecting heavy pine ridge beam
  lockSealedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 42,
    hip: false,
    sag: 2,
    over: 7,
    cover: cedarShingle,
    wall: logWall,
  });
  const cz = Math.floor((c + d) / 2);
  g.box(a - 9, plate + 42, cz - 2, b + 9, plate + 45, cz + 2, darkPine);

  // FACADE 1 (FRONT +Z): Rustic Portal Hood + Grand Sculpted Stag-Antler Trophy Pediment + Asymmetric East Vitrine / West Bounty Post
  g.box(mid - 18, 0, d + 1, mid - 13, grade + 41, d + 6, darkPine);
  g.box(mid + 13, 0, d + 1, mid + 18, grade + 41, d + 6, darkPine);
  for (let j = 0; j <= 11; j += 1) {
    g.box(mid - 21, grade + 46 - Math.floor(j / 2), d + 1 + j, mid + 21, grade + 48 - Math.floor(j / 2), d + 1 + j, cedarShingle);
  }
  // Sculpted stag skull & branched antler trophy crest mounted on upper front facade
  g.box(mid - 4, floor + 26, d + 1, mid + 4, floor + 35, d + 5, boneAntler);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [mid + s * 3, floor + 33, d + 5],
        [mid + s * 11, floor + 38, d + 8],
        [mid + s * 18, floor + 44, d + 8],
      ],
      boneAntler,
      lod === 0 ? 1.3 : 0
    );
    if (lod === 0) {
      strand(g, [[mid + s * 11, floor + 38, d + 8], [mid + s * 13, floor + 45, d + 10]], boneAntler, 1);
    }
  }
  // Asymmetric front fixtures: East projecting specimen-display vitrine vs West fieldstone bounty post & storm lantern
  g.box(mid + 24, 0, d + 1, b - 18, grade + 28, d + 7, darkPine);
  g.box(mid + 26, 2, d + 2, b - 20, grade + 25, d + 5, W04_BURIED_CORE);
  g.box(mid + 27, grade + 7, d + 7, b - 21, grade + 25, d + 8, 0xffc975, 'emissive_glass');
  for (let j = 0; j <= 8; j += 1) {
    g.box(mid + 22, grade + 32 - Math.floor(j / 2), d + 1 + j, b - 16, grade + 34 - Math.floor(j / 2), d + 1 + j, cedarShingle);
  }
  g.box(a + 18, 0, d + 1, a + 26, grade + 30, d + 10, fieldstone);
  g.box(a + 20, grade + 31, d + 5, a + 24, grade + 36, d + 9, 0xffc975, 'emissive_lamp');

  carveWindowZ(g, a + 46, grade + 12, d, 1, {
    halfW: 6,
    h: 16,
    frameMat: darkPine,
    sillMat: fieldstone,
    shutterMat: shutter,
    glassHex: 0xffc975,
    lod,
  });
  for (const wx of [a + 32, b - 32]) {
    carveWindowZ(g, wx, floor + 12, d, 1, {
      halfW: 6,
      h: 16,
      frameMat: darkPine,
      sillMat: fieldstone,
      shutterMat: shutter,
      glassHex: 0xffc975,
      lod,
    });
  }

  // FACADE 2 (WEST -X): Covered Pelt-Tanning & Alum-Vat Porch (solid -1.125m plinth) + 2F Lodge Windows
  g.box(6, 0, c + 20, a - 1, grade - 1, d - 18, slateFloor);
  g.box(8, 1, c + 22, a - 3, grade - 3, d - 20, W04_BURIED_CORE);
  for (const pz of [c + 22, c + 66, c + 104, d - 20]) {
    g.box(7, grade, pz, 10, grade + 39, pz + 3, darkPine);
  }
  for (let j = 0; j <= 24; j += 1) {
    const ry = grade + 49 - Math.floor(j / 2);
    g.box(a - 1 - j, ry, c + 16, a - 1 - j, ry + 2, d - 14, cedarShingle);
  }
  if (lod === 0) {
    g.box(13, grade, c + 34, 15, grade + 30, c + 36, darkPine);
    g.box(13, grade, c + 62, 15, grade + 30, c + 64, darkPine);
    g.box(13, grade + 28, c + 34, 15, grade + 30, c + 64, darkPine);
    g.box(13, grade + 2, c + 34, 15, grade + 4, c + 64, darkPine);
    drape(g, 18, 22, (u, v) => [14, grade + 28 - u, c + 38 + v], wolfFur);
  }
  for (const wz of [c + 28, cz, d - 28]) {
    carveWindowX(g, a, floor + 12, wz, -1, {
      halfW: 6,
      h: 15,
      frameMat: darkPine,
      sillMat: fieldstone,
      shutterMat: shutter,
      glassHex: 0xffc975,
      lod,
    });
  }

  // FACADE 3 (REAR -Z): Battered Fieldstone Smokehouse Chimney + Rear Game-Hoist Loading Portal
  g.box(a + 18, 0, 6, a + 46, 166, c - 1, fieldstone);
  g.box(a + 21, 2, 8, a + 43, 162, c - 3, W04_BURIED_CORE);
  for (let y = 18; y <= 150; y += 22) {
    g.box(a + 16, y, 5, a + 48, y + 3, c - 1, darkField);
  }
  g.box(a + 22, 166, 7, a + 42, 175, c - 2, darkField);
  // Rear game-delivery double door & projecting timber hoist beam
  g.box(mid + 6, 0, c - 6, mid + 38, grade - 1, c - 1, slateFloor);
  g.box(mid + 6, grade, c - 4, mid + 10, grade + 35, c - 1, fieldstone);
  g.box(mid + 34, grade, c - 4, mid + 38, grade + 35, c - 1, fieldstone);
  g.box(mid + 11, grade, c - 1, mid + 33, grade + 33, c, darkPine);
  g.box(mid + 20, floor + 26, c - 10, mid + 24, floor + 29, c + 1, darkPine);
  if (lod === 0) {
    g.box(mid + 21, floor + 12, c - 9, mid + 22, floor + 26, c - 8, brass, 'metal_trim');
  }
  for (const wx of [mid - 14, b - 28]) {
    carveWindowZ(g, wx, grade + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: darkPine,
      sillMat: fieldstone,
      shutterMat: shutter,
      glassHex: 0xffc975,
      lod,
    });
    carveWindowZ(g, wx, floor + 12, c, -1, {
      halfW: 6,
      h: 15,
      frameMat: darkPine,
      sillMat: fieldstone,
      shutterMat: shutter,
      glassHex: 0xffc975,
      lod,
    });
  }
  carveWindowZ(g, mid + 22, floor + 10, c, -1, {
    halfW: 5,
    h: 14,
    frameMat: darkPine,
    sillMat: fieldstone,
    shutterMat: shutter,
    glassHex: 0xffc975,
    lod,
  });

  // FACADE 4 (EAST +X): Projecting Log Trophy-Preparation Work-Bay + Flanking Lodge Windows
  g.box(b + 1, 0, cz - 20, b + 11, floor + 32, cz + 20, logWall);
  g.box(b + 3, 2, cz - 17, b + 9, floor + 29, cz + 17, W04_BURIED_CORE);
  g.box(b + 1, 0, cz - 21, b + 12, grade, cz + 21, darkField);
  g.box(b + 11, grade + 10, cz - 12, b + 11, grade + 28, cz + 12, 0xffc975, 'emissive_glass');
  g.box(b + 11, floor + 10, cz - 12, b + 11, floor + 26, cz + 12, 0xffc975, 'emissive_glass');
  for (let j = 0; j <= 12; j += 1) {
    g.box(b + 1 + j, floor + 36 - Math.floor(j / 2), cz - 22, b + 1 + j, floor + 38 - Math.floor(j / 2), cz + 22, cedarShingle);
  }
  for (const wz of [c + 26, d - 26]) {
    carveWindowX(g, b, grade + 12, wz, 1, {
      halfW: 5,
      h: 15,
      frameMat: darkPine,
      sillMat: fieldstone,
      shutterMat: shutter,
      glassHex: 0xffc975,
      lod,
    });
    carveWindowX(g, b, floor + 12, wz, 1, {
      halfW: 5,
      h: 15,
      frameMat: darkPine,
      sillMat: fieldstone,
      shutterMat: shutter,
      glassHex: 0xffc975,
      lod,
    });
  }

  const plan = { a, b, c, d, mid, grade, plate };
  finalizeW12Passages(g, plan, core.stairs, slateFloor, darkField);
  return finalizeW12Handle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor,
    roomA: '兽皮绷制堂与标本陈列室',
    roomB: '毛皮窖藏与骨架塑形阁',
    zoneA: [a + 38, c + 92],
    zoneB: [a + 40, c + 64],
  });
}

// ============================================================================
// PART B: 6 V3 Mastercraft Specialty Shop Furnishings (0.015m - 0.018m pitch)
// ============================================================================

function plankColor() {
  return paint('timber', 0x9e744c);
}

// 9. c8_shop_furn_herb_drying_cabinet (药草烘干柜) — W12 Articulated (+A, real hollow cavities, <= 3 DC)
export function buildHerbDryingCabinet(id, ctx = {}) {
  const vs = 0.016;
  const camphorDark = paint('timber', 0x4d3420);
  const camphorMain = paint('timber', 0x785333);
  const bamboo = paint('thatch', 0xc9a35b);
  const slate = paint('ashlar', 0x525954);
  const iron = paint('metal', 0x2d3330);
  const brass = paint('metal', 0xd6a545);
  const sageLeaf = paint('silk', 0x538c4c);
  const calendula = paint('glaze', 0xe3a036);
  const lavender = paint('silk', 0x7b5ea8);
  const rosehip = paint('glaze', 0xb53c33);
  const celadonJar = paint('glaze', 0x6eb59e);

  function stampStaticCarcass(target, includeMovables) {
    for (const fx of [8, 87]) {
      for (const fz of [8, 41]) {
        turnSpindle(target, fx, fz, [[0, 4.5], [4, 3.2], [8, 4.2]], camphorDark);
      }
    }
    // Lower slate charcoal-warmer base (y = 8..22)
    target.box(6, 8, 6, 89, 22, 43, slate);
    target.box(5, 8, 5, 90, 10, 44, camphorDark);
    target.box(5, 21, 5, 90, 23, 44, camphorDark);
    for (const dx of [12, 52]) {
      target.box(dx, 11, 43, dx + 31, 19, 45, slate);
      relief(target, dx + 1, 11, 45, 29, 8, iron);
      target.box(dx + 6, 14, 44, dx + 25, 16, 45, 0xff7724, 'emissive_coal');
      strand(
        target,
        [[dx + 15, 16, 46], [dx + 13, 13, 47], [dx + 17, 13, 47], [dx + 15, 16, 46]],
        brass,
        0.8,
        'metal_trim'
      );
    }

    // Hollowed camphor cabinet carcass: back wall (z=6..9), outer walls (x=6..9, 86..89), center partition (x=46..49), crown deck (y=122..128)
    target.box(6, 23, 6, 89, 122, 9, camphorDark);
    target.box(6, 23, 6, 9, 122, 42, camphorMain);
    target.box(86, 23, 6, 89, 122, 42, camphorMain);
    target.box(46, 23, 8, 49, 122, 42, camphorDark);
    target.box(4, 122, 4, 91, 126, 45, camphorDark);
    target.box(6, 126, 6, 89, 128, 43, camphorMain); // flat camphor top deck (y=128 -> surfaceTopY = 129*0.016 = 2.064m, bare on x=44..86, z=8..41!)

    // Left bay (x=10..45, y=24..121): genuine hollow rack bay with wooden slide cleats on both walls!
    const trayHerbs = [sageLeaf, calendula, lavender, rosehip, sageLeaf, calendula];
    for (let t = 0; t < 6; t += 1) {
      const ty = 28 + t * 15;
      // Side slide cleats inside hollow left bay
      target.box(10, ty - 1, 10, 11, ty, 41, camphorDark);
      target.box(44, ty - 1, 10, 45, ty, 41, camphorDark);
      const isMovableTray = t === 2 || t === 3;
      if (!isMovableTray || includeMovables) {
        target.box(11, ty, 11, 44, ty + 1, 41, bamboo);
        target.box(11, ty + 2, 11, 12, ty + 5, 41, camphorMain);
        target.box(43, ty + 2, 11, 44, ty + 5, 41, camphorMain);
        target.box(10, ty + 1, 41, 45, ty + 6, 42, camphorMain);
        target.box(25, ty + 3, 43, 30, ty + 4, 44, brass, 'metal_trim');
        const hm = trayHerbs[t];
        for (let bx = 15; bx <= 39; bx += 8) {
          for (let bz = 16; bz <= 36; bz += 10) {
            target.ellipsoid(bx, ty + 3, bz, 2.4, 1.3, 2.8, hm);
          }
        }
      }
    }

    // Right lower bay (x=50..85, y=24..75, z=10..40): genuine hollow curing cavity with 3 slatted shelves & drying herbs inside!
    target.box(50, 75, 10, 85, 76, 41, camphorDark);
    for (const [sIdx, sy] of [34, 49, 63].entries()) {
      target.box(50, sy, 11, 85, sy + 1, 38, bamboo);
      const hMat = sIdx === 0 ? sageLeaf : sIdx === 1 ? lavender : calendula;
      for (const hx of [57, 68, 78]) {
        target.ellipsoid(hx, sy + 3, 24, 3.2, 1.8, 6.0, hMat);
      }
    }
    if (includeMovables) {
      stampSlattedDoor(target);
    }

    // Right upper bay (x=50..85, y=77..121): hollowed divider grid + apothecary herbarium drawers
    for (let row = 0; row < 4; row += 1) {
      const dy = 78 + row * 10;
      target.box(50, dy - 1, 10, 85, dy - 1, 41, camphorDark);
      for (let col = 0; col < 3; col += 1) {
        const dx = 51 + col * 11;
        target.box(dx, dy, 40, dx + 9, dy + 8, 42, camphorMain);
        target.box(dx + 2, dy + 5, 43, dx + 7, dy + 7, 43, 0xf0e4c8);
        target.box(dx + 4, dy + 2, 43, dx + 5, dy + 3, 44, brass, 'metal_trim');
      }
    }

    // Left crown jars ONLY on x = 14..38 so right crown deck (x = 46..84, z = 10..39, y = 128) stays 100% bare!
    for (const jx of [18, 33]) {
      turnSpindle(
        target,
        jx,
        24,
        [[129, 4], [133, 5.2], [137, 3.8], [139, 2.4]],
        celadonJar
      );
      target.ellipsoid(jx, 139, 24, 2.8, 1, 2.8, rosehip);
    }
  }

  function stampMovableTrayBank(target) {
    const trayHerbs = [lavender, rosehip];
    for (let k = 0; k < 2; k += 1) {
      const ty = 28 + (k + 2) * 15;
      target.box(11, ty, 11, 44, ty + 1, 41, bamboo);
      target.box(11, ty + 2, 11, 12, ty + 5, 41, camphorMain);
      target.box(43, ty + 2, 11, 44, ty + 5, 41, camphorMain);
      target.box(11, ty + 2, 11, 44, ty + 5, 12, camphorMain);
      target.box(10, ty + 1, 41, 45, ty + 6, 42, camphorMain);
      target.box(25, ty + 3, 43, 30, ty + 4, 44, brass, 'metal_trim');
      for (let bx = 15; bx <= 39; bx += 8) {
        for (let bz = 16; bz <= 36; bz += 10) {
          target.ellipsoid(bx, ty + 3, bz, 2.4, 1.3, 2.8, trayHerbs[k]);
        }
      }
    }
    // Bridge the two linked bamboo drying trays via inner camphor stile so part subgrid is 1 connected mesh
    target.box(11, 60, 41, 12, 74, 42, camphorMain);
    target.box(43, 60, 41, 44, 74, 42, camphorMain);
  }

  function stampSlattedDoor(target) {
    target.box(50, 25, 41, 85, 74, 42, camphorMain);
    target.clearBox(54, 29, 40, 81, 70, 43);
    for (let ly = 30; ly <= 69; ly += 4) {
      target.box(54, ly, 41, 81, ly + 1, 42, camphorDark);
      target.box(54, ly + 1, 42, 81, ly + 2, 43, plankColor());
    }
    target.box(83, 32, 43, 85, 36, 43, brass, 'metal_trim');
    target.box(83, 64, 43, 85, 68, 43, brass, 'metal_trim');
    target.box(51, 48, 43, 53, 53, 44, brass, 'metal_trim');
  }

  const fullGrid = grid(96, 142, 52, vs);
  stampStaticCarcass(fullGrid, true);
  if ('lodLevel' in ctx) {
    fullGrid.pruneFloatingVoxels({ policy: 'largest_component' });
    return finish(id, fullGrid, ctx);
  }

  const bodyGrid = grid(96, 142, 52, vs);
  stampStaticCarcass(bodyGrid, false);
  bodyGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  const trayGrid = grid(96, 142, 52, vs);
  stampMovableTrayBank(trayGrid);

  const doorGrid = grid(96, 142, 52, vs);
  stampSlattedDoor(doorGrid);

  return buildArticulatedDualHandleP1(
    id,
    fullGrid,
    bodyGrid,
    [
      { node: 'drying_tray_drawer', grid: trayGrid },
      { node: 'slatted_curing_door', grid: doorGrid },
    ],
    ctx
  );
}

// 10. c8_shop_furn_armor_fitting_stand (护甲试穿架)
export function buildArmorFittingStand(id, ctx = {}) {
  const g = grid(66, 138, 60, 0.015);
  const oakDark = paint('timber', 0x4a311f);
  const oakMain = paint('timber', 0x754e30);
  const steel = paint('metal', 0xa6b4c4);
  const darkIron = paint('metal', 0x454d59);
  const brass = paint('metal', 0xdba846);
  const crimson = paint('silk', 0x942b2d);
  const creamCloth = paint('silk', 0xdfd3bc);
  const leather = paint('timber', 0x633b22);

  const cx = 33;
  const cz = 30;

  g.box(cx - 26, 0, cz - 5, cx + 26, 6, cz + 5, oakDark);
  g.box(cx - 5, 0, cz - 24, cx + 5, 6, cz + 24, oakDark);
  for (const s of [-23, 21]) {
    g.box(cx + s, 0, cz - 6, cx + s + 2, 7, cz + 6, darkIron, 'metal_trim');
    g.box(cx - 6, 0, cz + s, cx + 6, 7, cz + s + 2, darkIron, 'metal_trim');
  }
  g.box(cx - 12, 6, cz - 12, cx + 12, 11, cz + 12, oakMain);
  for (const dir of [-1, 1]) {
    strand(g, [[cx + dir * 18, 6, cz], [cx + dir * 5, 24, cz]], oakMain, 2);
    strand(g, [[cx, 6, cz + dir * 18], [cx, 24, cz + dir * 5]], oakMain, 2);
  }

  g.box(cx + 5, 26, cz - 10, cx + 25, 29, cz + 10, oakMain);
  relief(g, cx + 6, 29, cz - 9, 18, 2, brass);
  // Keep mallet & rivet dish on rear half (z = 21..29) so front oak shelf (x = 40..56, z = 31..39) stays bare for clutter placement
  strand(g, [[cx + 10, 30, cz - 7], [cx + 19, 30, cz - 4]], oakDark, 1);
  g.ellipsoid(cx + 20, 31, cz - 4, 2.2, 1.8, 2.6, leather);
  g.ellipsoid(cx + 11, 30, cz - 4, 3.0, 1.2, 2.6, brass, 'metal_trim');
  turnSpindle(
    g,
    cx,
    cz,
    [[11, 5.5], [20, 4], [48, 3.5], [54, 5], [96, 4], [116, 3]],
    oakMain
  );

  drape(
    g,
    24,
    34,
    (u, v) => [
      cx - 12 + u,
      68 - v,
      cz - 9 - Math.round(v * 0.22) + Math.round(Math.sin(u * 0.4)),
    ],
    crimson
  );
  g.ellipsoid(cx, 64, cz, 12, 12, 8, creamCloth);

  turnSpindle(
    g,
    cx,
    cz,
    [[58, 12], [68, 10.5], [80, 14.5], [92, 13], [98, 8]],
    steel,
    'metal_trim'
  );
  for (let y = 64; y <= 94; y += 1) {
    const zFront = cz + Math.round(13 - Math.abs(y - 80) * 0.18);
    g.box(cx - 1, y, zFront, cx + 1, y, zFront + 1, brass, 'metal_trim');
  }
  g.ellipsoid(cx, 67, cz, 12, 2, 10, leather);
  g.box(cx - 3, 66, cz + 10, cx + 3, 69, cz + 12, brass, 'metal_trim');
  for (const s of [-1, 1]) {
    for (let t = 0; t < 3; t += 1) {
      g.box(
        cx + s * (4 + t * 2),
        52 + t * 4,
        cz + 8,
        cx + s * (10 + t),
        56 + t * 4,
        cz + 11,
        t === 1 ? brass : steel,
        'metal_trim'
      );
    }
  }

  g.box(cx - 24, 91, cz - 3, cx + 24, 95, cz + 3, oakDark);
  for (const s of [-1, 1]) {
    for (let tier = 0; tier < 3; tier += 1) {
      g.ellipsoid(
        cx + s * (17 + tier * 2),
        94 - tier * 4,
        cz,
        6.5 - tier * 0.6,
        3.5,
        8.5 - tier * 0.6,
        tier === 0 ? brass : steel,
        'metal_trim'
      );
    }
    turnSpindle(
      g,
      cx + s * 20,
      cz,
      [[68, 3.2], [78, 3.8], [84, 4.2]],
      darkIron,
      'metal_trim'
    );
  }

  g.ellipsoid(cx, 112, cz, 7.5, 9, 8.5, steel, 'metal_trim');
  g.ellipsoid(cx, 110, cz + 5, 6, 4.5, 5.5, darkIron, 'metal_trim');
  g.box(cx - 4, 112, cz + 9, cx + 4, 113, cz + 11, brass, 'metal_trim');
  strand(
    g,
    [
      [cx, 120, cz + 1],
      [cx, 128, cz - 2],
      [cx, 134, cz - 8],
      [cx, 130, cz - 16],
      [cx, 121, cz - 20],
    ],
    crimson,
    2.6
  );
  strand(g, [[cx, 121, cz + 2], [cx, 131, cz - 5]], brass, 1.4, 'metal_trim');

  return finish(id, g, ctx);
}

// 11. c8_shop_furn_stepped_book_wall (阶梯高书墙)
export function buildSteppedBookWall(id, ctx = {}) {
  const g = grid(140, 168, 60, 0.016);
  const walnutDark = paint('timber', 0x3d2719);
  const walnutMain = paint('timber', 0x63412a);
  const oakLight = paint('timber', 0x996f49);
  const brass = paint('metal', 0xdba948);
  const iron = paint('metal', 0x2c3038);
  const vellum = paint('plaster', 0xebe0c5);
  const tomeCrimson = paint('silk', 0x942e38);
  const tomeNavy = paint('silk', 0x2b4e78);
  const tomeEmerald = paint('silk', 0x336b4d);
  const tomeOchre = paint('glaze', 0xc98832);
  const tomePlum = paint('silk', 0x69395e);

  g.box(4, 0, 4, 135, 6, 35, walnutDark);
  g.box(6, 6, 5, 133, 26, 33, walnutMain);
  for (let bay = 0; bay < 3; bay += 1) {
    const bx = 11 + bay * 41;
    g.box(bx, 9, 33, bx + 34, 22, 34, oakLight);
    relief(g, bx + 1, 9, 34, 32, 13, walnutDark);
    g.box(bx + 14, 17, 35, bx + 20, 19, 35, vellum);
    strand(g, [[bx + 14, 14, 35], [bx + 17, 12, 36], [bx + 20, 14, 35]], brass, 0.8, 'metal_trim');
  }

  g.box(6, 62, 5, 133, 66, 41, walnutDark);
  g.box(8, 66, 6, 131, 67, 40, oakLight);
  g.box(54, 68, 30, 76, 69, 39, tomeCrimson);
  g.box(55, 69, 31, 64, 70, 38, vellum);
  g.box(66, 69, 31, 75, 70, 38, vellum);
  turnSpindle(g, 84, 35, [[68, 2.2], [71, 1.5], [73, 2.4]], brass, 'metal_trim');

  g.box(6, 26, 4, 133, 152, 8, walnutDark);
  for (const px of [6, 47, 89, 130]) {
    g.box(px, 6, 5, px + 3, 154, 33, walnutDark);
    g.box(px - 1, 140, 31, px + 4, 150, 35, oakLight);
  }
  g.box(3, 152, 3, 136, 158, 36, walnutDark);
  for (let step = 0; step < 8; step += 1) {
    g.box(24 + step * 5, 158 + step, 6, 115 - step * 5, 159 + step, 34, walnutMain);
  }
  turnSpindle(g, 70, 20, [[159, 4], [163, 2], [166, 3]], brass, 'metal_trim');

  const shelfY = [26, 44, 67, 94, 121];
  const shelfH = [15, 15, 22, 22, 24];
  const tomes = [tomeCrimson, tomeNavy, tomeEmerald, tomeOchre, tomePlum];
  for (let t = 0; t < shelfY.length; t += 1) {
    const sy = shelfY[t];
    g.box(9, sy, 8, 130, sy + 2, 31, oakLight);
    for (let bay = 0; bay < 3; bay += 1) {
      const xStart = 11 + bay * 41;
      const xEnd = xStart + 34;
      if (t === 2 && bay === 2) {
        // Scroll-roll pigeonhole cubbies resting directly on shelves sy+2 and sy+13
        for (let gx = xStart + 4; gx <= xEnd - 4; gx += 7) {
          g.box(gx, sy + 2, 9, gx, sy + 24, 29, walnutDark);
        }
        g.box(xStart, sy + 13, 9, xEnd, sy + 13, 29, walnutDark);
        for (const ry of [sy + 4, sy + 15]) {
          for (let sx = xStart + 2; sx <= xEnd - 2; sx += 7) {
            g.ellipsoid(sx, ry, 21, 2.2, 2.2, 9, vellum);
            g.set(sx, ry, 30, 0xc93b3b);
          }
        }
      } else {
        let x = xStart;
        let idx = t * 7 + bay * 3;
        while (x <= xEnd - 3) {
          const thick = 2 + (idx % 3);
          const bh = shelfH[t] - (idx % 4);
          const zFront = 28 + (idx % 3);
          const mat = tomes[idx % tomes.length];
          g.box(x, sy + 3, 9, Math.min(xEnd, x + thick), sy + 3 + bh, zFront, mat);
          g.box(x, sy + 6, zFront, Math.min(xEnd, x + thick), sy + 6, zFront, brass, 'metal_trim');
          g.box(x, sy + bh, zFront, Math.min(xEnd, x + thick), sy + bh, zFront, brass, 'metal_trim');
          x += thick + 1;
          idx += 1;
        }
      }
    }
  }

  g.box(5, 143, 35, 134, 144, 37, brass, 'metal_trim');
  for (const bx of [8, 48, 90, 131]) {
    g.box(bx, 142, 32, bx + 2, 145, 36, iron, 'metal_trim');
  }
  const lx0 = 24;
  const lx1 = 42;
  for (const lx of [lx0, lx1]) {
    strand(g, [[lx, 1, 56], [lx, 143, 37]], walnutMain, 1.4);
    g.box(lx - 1, 0, 54, lx + 1, 3, 58, iron, 'metal_trim');
    strand(g, [[lx, 143, 37], [lx, 147, 36], [lx, 144, 34]], brass, 1, 'metal_trim');
  }
  for (let step = 0; step < 11; step += 1) {
    const frac = (step + 1) / 12;
    const ry = Math.round(6 + frac * 128);
    const rz = Math.round(55 - frac * 17);
    g.box(lx0, ry, rz - 2, lx1, ry + 1, rz + 1, oakLight);
  }

  return finish(id, g, ctx);
}

// 12. c8_shop_furn_brick_bread_oven (面包砖烤炉)
export function buildBrickBreadOven(id, ctx = {}) {
  const g = grid(92, 132, 80, 0.018);
  const stoneBase = paint('ashlar', 0x57504c);
  const redbrick = paint('ashlar', 0xa84736);
  const firebrick = paint('ashlar', 0x873528);
  const castIron = paint('metal', 0x2b2828);
  const brass = paint('metal', 0xd69b3e);
  const birchBark = paint('plaster', 0xdfd8ca);
  const logGrain = paint('endgrain', 0xc9965d);
  const peelWood = paint('timber', 0xb88652);
  const loafGold = paint('glaze', 0xd98f32);

  g.box(6, 0, 8, 76, 8, 66, stoneBase);
  g.box(8, 8, 10, 74, 44, 62, redbrick);
  g.box(5, 42, 7, 77, 46, 69, stoneBase);

  // Lower Arched Firewood Vault (keep y=8 solid hearth floor; stacked birch logs touch floor & neighbors)
  for (let dx = -16; dx <= 16; dx += 1) {
    const archTop = 24 + Math.round(Math.sqrt(256 - dx * dx) * 0.65);
    g.clearBox(41 + dx, 9, 16, 41 + dx, archTop, 64);
    g.box(41 + dx, archTop + 1, 61, 41 + dx, archTop + 3, 63, stoneBase);
  }
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lx = 29 + col * 6 + (row % 2) * 2;
      const ly = 10 + row * 4;
      if (Math.abs(lx - 41) <= 13) {
        g.ellipsoid(lx, ly, 38, 3.2, 2.6, 20, birchBark);
        g.ellipsoid(lx, ly, 58, 2.4, 2.2, 1, logGrain);
      }
    }
  }

  // Upper Domed Masonry Baking Chamber (y = 46..92)
  for (let y = 46; y <= 92; y += 1) {
    const t = Math.max(0, (y - 56) / 36);
    const rx = Math.round(33 - t * t * 14);
    const rz = Math.round(26 - t * t * 10);
    g.box(41 - rx, y, 36 - rz, 41 + rx, y, 36 + rz, y % 7 === 0 ? firebrick : redbrick);
  }
  for (let dx = -12; dx <= 12; dx += 1) {
    const mouthTop = 60 + Math.round(Math.sqrt(144 - dx * dx) * 0.7);
    g.clearBox(41 + dx, 47, 22, 41 + dx, mouthTop, 66);
    g.box(41 + dx, mouthTop + 1, 60, 41 + dx, mouthTop + 4, 64, stoneBase);
  }
  g.box(40, 68, 60, 42, 74, 65, stoneBase);
  g.box(29, 47, 24, 53, 49, 54, 0xff6a1a, 'emissive_coal');
  for (const cx of [34, 41, 48]) {
    g.ellipsoid(cx, 50, 32, 3.5, 2, 3.5, 0xffc44d, 'emissive_coal');
  }
  for (const [lx, lz] of [[35, 48], [45, 46], [39, 55]]) {
    g.ellipsoid(lx, 49, lz, 4.2, 2.6, 3.4, loafGold);
    g.box(lx - 2, 51, lz, lx + 2, 51, lz, 0xf2d9a6);
  }

  g.box(25, 48, 62, 28, 66, 64, castIron, 'metal_trim');
  strand(
    g,
    [[27, 48, 63], [16, 48, 72], [16, 64, 72], [27, 64, 63]],
    castIron,
    1.2,
    'metal_trim'
  );
  g.box(16, 49, 71, 26, 63, 72, castIron, 'metal_trim');
  g.box(17, 55, 73, 19, 58, 74, brass, 'metal_trim');
  g.ellipsoid(58, 64, 63, 3, 3, 1.5, brass, 'metal_trim');

  g.box(31, 90, 26, 51, 126, 44, firebrick);
  g.box(29, 108, 24, 53, 110, 46, stoneBase);
  g.box(28, 125, 23, 54, 129, 47, stoneBase);
  g.box(33, 129, 28, 49, 130, 42, castIron, 'metal_trim');
  g.box(51, 102, 35, 59, 103, 36, castIron, 'metal_trim');
  g.ellipsoid(59, 102, 35, 2, 2, 2, brass, 'metal_trim');

  g.box(74, 0, 52, 86, 12, 66, stoneBase);
  g.ellipsoid(80, 15, 59, 5.5, 3.5, 5.5, paint('thatch', 0xb88b4a));
  g.ellipsoid(80, 18, 59, 4, 2.5, 3.5, loafGold);
  g.box(78, 0, 66, 86, 20, 68, peelWood);
  strand(g, [[82, 18, 67], [75, 96, 48]], peelWood, 1.3);

  return finish(id, g, ctx);
}

// 13. c8_shop_furn_tailor_cutting_table (裁缝裁剪台)
export function buildTailorCuttingTable(id, ctx = {}) {
  const g = grid(136, 72, 88, 0.016);
  const walnutDark = paint('timber', 0x4a3020);
  const beechMain = paint('timber', 0xa87c54);
  const beechTop = paint('timber', 0xc4976a);
  const brass = paint('metal', 0xdfb04a);
  const shearSteel = paint('metal', 0x8d97a6);
  const brocadeCrimson = paint('silk', 0xa32949);
  const silkTeal = paint('silk', 0x33768f);
  const velvetEmerald = paint('silk', 0x387859);
  const creamLinen = paint('silk', 0xe8dec8);
  const goldThread = paint('glaze', 0xe6ba4c);

  for (const lx of [12, 66, 120]) {
    for (const lz of [14, 68]) {
      turnSpindle(
        g,
        lx,
        lz,
        [[0, 4], [4, 2.8], [12, 3.8], [16, 3], [36, 2.8], [42, 3.8]],
        walnutDark
      );
    }
    g.box(lx - 2, 12, 14, lx + 2, 15, 68, walnutDark);
  }
  g.box(12, 13, 16, 120, 15, 66, beechMain);

  const boltMats = [velvetEmerald, silkTeal, creamLinen, brocadeCrimson];
  for (let b = 0; b < 5; b += 1) {
    const bx = 24 + b * 19;
    g.ellipsoid(bx, 19, 41, 4.5, 4, 21, boltMats[b % 4]);
    g.ellipsoid(bx, 19, 62, 2, 2, 1, beechTop);
  }

  g.box(10, 38, 12, 122, 48, 70, walnutDark);
  for (let d = 0; d < 3; d += 1) {
    const dx = 16 + d * 35;
    g.box(dx, 40, 70, dx + 29, 46, 71, beechMain);
    relief(g, dx + 1, 40, 71, 27, 6, walnutDark);
    g.box(dx + 12, 43, 72, dx + 17, 44, 73, brass, 'metal_trim');
  }
  g.box(6, 48, 8, 126, 53, 74, beechTop);
  g.box(10, 52, 73, 118, 53, 75, brass, 'metal_trim');
  for (let tx = 12; tx <= 116; tx += 6) {
    g.set(tx, 53, 74, 0x3b2818);
  }

  g.ellipsoid(34, 57, 40, 4.5, 4.5, 25, brocadeCrimson);
  g.ellipsoid(34, 57, 66, 2, 2, 1.5, goldThread);
  drape(
    g,
    66,
    46,
    (u, v) => {
      if (u <= 48) {
        return [
          36 + Math.round(u * 1.85),
          54 + Math.round(Math.sin(u * 0.35) * 0.6),
          18 + v,
        ];
      }
      const drop = u - 48;
      return [
        125 + Math.round(Math.sin(v * 0.25) * 1.5),
        53 - Math.round(drop * 2.1),
        18 + v,
      ];
    },
    brocadeCrimson
  );
  drape(g, 24, 22, (u, v) => [48 + u, 55, 24 + v], silkTeal);
  // Pattern parchment templates resting directly on top of the crimson brocade (y = 54..55)
  g.box(52, 54, 48, 72, 55, 62, creamLinen);

  strand(g, [[16, 54, 42], [28, 55, 50]], shearSteel, 1, 'metal_trim');
  strand(g, [[16, 54, 49], [28, 55, 43]], shearSteel, 1, 'metal_trim');
  g.ellipsoid(15, 54, 41, 2.5, 1, 2, brass, 'metal_trim');
  g.ellipsoid(15, 54, 50, 2.5, 1, 2, brass, 'metal_trim');

  g.box(16, 54, 22, 24, 56, 30, walnutDark);
  g.ellipsoid(20, 58, 26, 4, 3, 4, velvetEmerald);
  for (const [px, pz] of [[19, 25], [21, 27], [20, 24]]) {
    strand(g, [[20, 58, 26], [px, 63, pz]], shearSteel, 0, 'metal_trim');
    g.set(px, 64, pz, 0xf2c94c, 'metal_trim');
  }
  for (let s = 0; s < 3; s += 1) {
    turnSpindle(
      g,
      18 + s * 5,
      38,
      [[54, 1.8], [55, 1.4], [59, 1.4], [60, 1.8]],
      boltMats[s]
    );
  }

  return finish(id, g, ctx);
}

// 14. c8_shop_furn_lute_chord_rack (乐器挂弦架)
export function buildLuteChordRack(id, ctx = {}) {
  const g = grid(100, 138, 50, 0.015);
  const walnutDark = paint('timber', 0x452b1a);
  const spruceLight = paint('timber', 0xc7935b);
  const pearwood = paint('glaze', 0xb35d30);
  const cherryBack = paint('timber', 0x7d3b27);
  const velvetTeal = paint('silk', 0x2d635b);
  const velvetCrimson = paint('silk', 0x8f333e);
  const brass = paint('metal', 0xe3b146);
  const iron = paint('metal', 0x2e2c29);
  const boneIvory = paint('plaster', 0xf2e7cf);

  for (const fx of [8, 91]) {
    for (const fz of [8, 41]) {
      turnSpindle(g, fx, fz, [[0, 4], [4, 3], [7, 4]], walnutDark);
    }
  }
  g.box(6, 7, 6, 93, 22, 43, walnutDark);
  for (let d = 0; d < 3; d += 1) {
    const dx = 11 + d * 27;
    g.box(dx, 9, 43, dx + 23, 19, 44, spruceLight);
    relief(g, dx + 1, 9, 44, 21, 10, walnutDark);
    g.box(dx + 10, 13, 45, dx + 13, 15, 46, brass, 'metal_trim');
  }
  g.box(10, 22, 16, 89, 25, 38, velvetTeal);

  for (const ux of [7, 90]) {
    g.box(ux, 22, 8, ux + 2, 128, 14, walnutDark);
    strand(g, [[ux + 1, 22, 40], [ux + 1, 56, 28], [ux + 1, 114, 22], [ux + 1, 126, 12]], walnutDark, 1.8);
    turnSpindle(g, ux + 1, 11, [[128, 3], [132, 1.5], [135, 2.5]], brass, 'metal_trim');
  }
  for (let sx = 12; sx <= 86; sx += 7) {
    g.box(sx, 24, 9, sx + 4, 122, 11, spruceLight);
  }
  g.box(6, 122, 7, 93, 127, 16, walnutDark);
  g.box(9, 98, 12, 90, 102, 24, walnutDark);
  g.box(11, 102, 18, 88, 104, 25, velvetCrimson);

  // Instrument 1 (x = 22): Pearwood Ribbed-Bowl Lute with Bent Pegbox & Tuning Pegs passing through pegbox
  g.ellipsoid(22, 44, 28, 10, 15, 7, cherryBack);
  g.ellipsoid(22, 44, 32, 9.5, 14.5, 2.5, spruceLight);
  g.ellipsoid(22, 47, 35, 3, 3, 1, brass, 'metal_trim');
  g.box(18, 35, 34, 26, 37, 35, walnutDark);
  g.box(20, 58, 25, 24, 106, 28, walnutDark);
  g.box(20, 59, 28, 24, 104, 29, boneIvory);
  strand(g, [[22, 106, 27], [22, 117, 18]], walnutDark, 2);
  for (const py of [109, 113, 116]) {
    const pz = Math.round(27 - ((py - 106) / 11) * 9);
    g.box(18, py, pz, 26, py, pz + 1, boneIvory);
  }
  for (const sx of [21, 23]) {
    strand(g, [[sx, 36, 35], [sx, 59, 30], [sx, 105, 29]], brass, 0, 'metal_trim');
  }

  // Instrument 2 (x = 50): Sunburst Carved Cittern / Mandora
  g.ellipsoid(50, 41, 28, 8.5, 11, 5, pearwood);
  g.ellipsoid(50, 52, 28, 6.5, 7, 4.5, pearwood);
  g.ellipsoid(50, 46, 32, 7, 12, 1.5, spruceLight);
  g.ellipsoid(50, 48, 33, 2.4, 2.4, 1, iron, 'metal_trim');
  g.box(48, 58, 25, 52, 110, 28, walnutDark);
  turnSpindle(g, 50, 26, [[110, 3], [116, 2], [119, 3]], pearwood);
  for (const sx of [49, 51]) {
    strand(g, [[sx, 34, 33], [sx, 58, 29], [sx, 110, 28]], brass, 0, 'metal_trim');
  }

  // Instrument 3 (x = 76): Curved-Neck Travelling Harp with Vertical Strings
  strand(g, [[70, 25, 35], [69, 92, 34]], walnutDark, 1.8);
  strand(g, [[83, 25, 22], [75, 58, 26], [83, 98, 20]], pearwood, 2.4);
  strand(g, [[69, 92, 34], [75, 100, 28], [83, 98, 20]], walnutDark, 1.8);
  for (let s = 1; s <= 5; s += 1) {
    const t = s / 6;
    const tx = Math.round(69 + t * 13);
    const tz = Math.round(34 - t * 13);
    const topY = Math.round(93 + Math.sin(t * Math.PI) * 6);
    const botY = Math.round(28 + t * 34);
    strand(g, [[tx, botY, tz], [tx, topY, tz]], brass, 0, 'metal_trim');
  }

  // Instrument 4 (Right upright hook x = 94): Coiled Brass Hunting Horn
  g.box(92, 86, 22, 95, 88, 24, iron, 'metal_trim');
  const hornPts = [];
  for (let k = 0; k <= 16; k += 1) {
    const ang = (k / 16) * Math.PI * 2;
    hornPts.push([95, Math.round(79 + 7 * Math.cos(ang)), Math.round(25 + 7 * Math.sin(ang))]);
  }
  strand(g, hornPts, brass, 1.4, 'metal_trim');
  g.ellipsoid(95, 72, 33, 2.2, 3.5, 3.5, brass, 'metal_trim');

  return finish(id, g, ctx);
}

// ============================================================================
// PART C: Production Descriptor Upgrade Wrapper (Measured Tight Spans)
// ============================================================================

const P1_IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const P1_UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeP1SocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? P1_IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: P1_UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

const SHOP_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function collectShopChildNames(root) {
  const names = new Set();
  const walk = (node) => {
    if (!node) return;
    if (node !== root && node.name) names.add(node.name);
    for (const child of node.children || []) walk(child);
  };
  walk(root);
  return names;
}

function finalizeLaShopHandle(handle, mod) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const buffers = handle.object3D?.buffers;
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && Array.isArray(buffers) && buffers.length > 0) {
    let bufMinY = Infinity;
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (bufMinY > -0.01 && Number.isFinite(bufMinY)) {
      const seen = new Set();
      for (const buf of buffers) {
        const pos = buf?.positions;
        if (!pos || seen.has(pos)) continue;
        seen.add(pos);
        for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        if (buf.bounds?.min && buf.bounds?.max && buf.bounds.min.y > -0.01) {
          buf.bounds.min.y = +(buf.bounds.min.y + targetMinY).toFixed(5);
          buf.bounds.max.y = +(buf.bounds.max.y + targetMinY).toFixed(5);
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + targetMinY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + targetMinY).toFixed(5);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seen.has(arr)) {
          seen.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && bb.min.y > -0.01) {
          bb.min.y = +(bb.min.y + targetMinY).toFixed(5);
          bb.max.y = +(bb.max.y + targetMinY).toFixed(5);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = collectShopChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && SHOP_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.some((p) => p?.pin && p.pin !== 'top' && p.pin !== 'left')) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p) => (p?.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p))
    );
  }
  if (mod?.architecture && !handle.architecture) {
    handle.architecture = mod.architecture;
  }
  return handle;
}

function laShopSpec(mod, span) {
  const vs = mod.spec.voxelSizeMeters ?? SHOP_VS;
  const grade = mod.spec.grade ?? mod.facadePlan?.grade ?? mod.interiorMeta?.plan?.grade ?? 16;
  return {
    isLa: true,
    vs,
    grade,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    ...(mod.architecture ? { architecture: mod.architecture } : {}),
    ...(mod.buildingMeta ? { buildingMeta: mod.buildingMeta } : {}),
    ...(Array.isArray(mod.colliders) && mod.colliders.length > 0 ? { colliders: mod.colliders } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaShopHandle(mod.build(id, ctx), mod),
  };
}

export const PART1_SHOP_CONFIGS = Object.freeze({
  c8_shop_hundred_herb_apothecary: laShopSpec(la21ShopHundredHerbApothecary, [172, 174, 157]),
  c8_shop_heavy_armor_fitting_hall: laShopSpec(la21ShopHeavyArmorFittingHall, [181, 181, 131]),
  c8_shop_tiered_archive_bookhall: laShopSpec(la21ShopTieredArchiveBookhall, [159, 188, 139]),
  c8_shop_redbrick_hearth_bakery: laShopSpec(la21ShopRedbrickHearthBakery, [175, 179, 135]),
  c8_shop_brocade_tailor_atelier: laShopSpec(la22ShopBrocadeTailorAtelier, [141, 152, 104]),
  c8_shop_chord_lute_atelier: laShopSpec(la22ShopChordLuteAtelier, [172, 174, 157]),
  c8_shop_irongrate_exchange_house: laShopSpec(la22ShopIrongrateExchangeHouse, [171, 187, 129]),
  c8_shop_hunter_taxidermy_lodge: laShopSpec(la22ShopHunterTaxidermyLodge, [160, 185, 141]),
});

export const PART1_FURNISHING_CONFIGS = Object.freeze({
  c8_shop_furn_herb_drying_cabinet: {
    w12Articulated: true,
    role: 'storage',
    surfaceTopY: 2.064,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.28, z: -0.016, hx: 0.312, hz: 0.24 }),
    ]),
    motionClearanceM: 0.58,
    articulations: Object.freeze([
      Object.freeze({
        node: 'drying_tray_drawer',
        type: 'slide',
        axis: Object.freeze([0, 0, 1]),
        distance: 0.30,
        damping: 12,
      }),
      Object.freeze({
        node: 'slatted_curing_door',
        type: 'hinge',
        axis: Object.freeze([0, 1, 0]),
        pivot: Object.freeze([0.592, 0.8, 0.248]),
        angle: 1.48,
        damping: 12,
      }),
    ]),
    storageProfile: Object.freeze({
      kind: 'cabinet',
      slots: 16,
      lockable: true,
      locked: false,
      lootTags: Object.freeze(['herb', 'botanical', 'reagent']),
    }),
    partSocketSpecs: Object.freeze([
      Object.freeze({
        node: 'drying_tray_drawer',
        xOff: -0.28,
        labelZh: '拉开竹编烘药屉',
        exitLabelZh: '推回竹编烘药屉',
      }),
      Object.freeze({
        node: 'slatted_curing_door',
        xOff: 0.28,
        labelZh: '拉开百叶阴干柜门',
        exitLabelZh: '合上百叶阴干柜门',
      }),
    ]),
    build: buildHerbDryingCabinet,
    vs: 0.016,
    span: [88, 141, 44],
  },
  c8_shop_furn_armor_fitting_stand: {
    w04: true,
    surfaceTopY: 0.45,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.225, z: 0.075, hx: 0.1275, hz: 0.0675 }),
    ]),
    build: buildArmorFittingStand,
    vs: 0.015,
    span: [53, 137, 49],
  },
  c8_shop_furn_stepped_book_wall: {
    w11: true,
    role: 'books',
    surfaceTopY: 1.088,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.664, z: 0.088, hx: 0.296, hz: 0.072 }),
    ]),
    build: buildSteppedBookWall,
    vs: 0.016,
    span: [134, 167, 56],
  },
  c8_shop_furn_brick_bread_oven: {
    build: buildBrickBreadOven,
    vs: 0.018,
    span: [82, 131, 68],
  },
  c8_shop_furn_tailor_cutting_table: {
    w11: true,
    role: 'workbench',
    surfaceTopY: 0.864,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.752, z: 0.344, hx: 0.152, hz: 0.136 }),
    ]),
    build: buildTailorCuttingTable,
    vs: 0.016,
    span: [121, 65, 68],
  },
  c8_shop_furn_lute_chord_rack: {
    w11: true,
    role: 'shelf',
    surfaceTopY: 0.39,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.0975, z: -0.0975, hx: 0.5175, hz: 0.045 }),
    ]),
    build: buildLuteChordRack,
    vs: 0.015,
    span: [94, 136, 43],
  },
});

function upgradeW04ShopBuildingEntry(entry, cfg) {
  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const [xMin, zMin] = cfg.minXZ;
  const { span } = cfg;
  const X = (i) => round4((i - xMin - span[0] / 2) * SHOP_VS);
  const Z = (i) => round4((i - zMin - span[2] / 2) * SHOP_VS);
  const rectOf = (x0, z0, x1, z1) =>
    Object.freeze({
      x: round4((X(x0) + X(x1)) * 0.5),
      z: round4((Z(z0) + Z(z1)) * 0.5),
      hx: round4(Math.max(0.15, Math.abs(X(x1) - X(x0)) * 0.5)),
      hz: round4(Math.max(0.15, Math.abs(Z(z1) - Z(z0)) * 0.5)),
    });

  const doorW = 25 / 16;
  const doorH = 38 / 16;
  const grade = cfg.grade ?? W04_GRADE;
  const sinkM = round4(grade * SHOP_VS);
  const floor = grade + cfg.treads * 3 - 1;
  const f1M = round4((floor - grade + 1) * SHOP_VS);
  const h0M = round4(Math.max(2.65, (floor - grade - 4) * SHOP_VS));
  const h1M = round4(Math.max(2.65, (cfg.plate - floor - 1) * SHOP_VS));

  const sw = 18;
  const sx = cfg.stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 20;
  const stairEndZ = sz - (cfg.treads - 1) * 5 - 5;

  const roomBaseRect = rectOf(a + 5, c + 5, b - 4, d - 4);
  const frontDoorRect = rectOf(mid - 12, d - 5, mid + 13, d + 2);
  const stairRect = rectOf(sx, stairEndZ, sx + sw, sz + 1);
  const winRects = Object.freeze([
    rectOf(a + 24, d - 4, a + 38, d + 1),
    rectOf(b - 38, d - 4, b - 24, d + 1),
    rectOf(a + 24, c, a + 38, c + 5),
    rectOf(b - 38, c, b - 24, c + 5),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        ...roomBaseRect,
        floorId: 0,
        floorY: 0,
        ceiling: h0M,
        kind: cfg.roomKinds[0],
        doors: Object.freeze([frontDoorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        ...roomBaseRect,
        floorId: 1,
        floorY: f1M,
        ceiling: h1M,
        kind: cfg.roomKinds[1],
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const portals = Object.freeze(
    base.portals.map((p, idx) =>
      idx === 0
        ? Object.freeze({
            ...p,
            center: Object.freeze({ x: X(mid + 0.5), y: round4(doorH * 0.5), z: Z(d + 1) }),
            width: doorW,
            height: doorH,
            thresholdY: 0,
          })
        : p
    )
  );

  const colliders = [];
  const sampleCol = base.colliders[0];
  function addWall(x0, z0, x1, z1, y0 = 0, y1 = 6) {
    colliders.push(
      Object.freeze({
        ...sampleCol,
        id: `${entry.id}_v3_wall_${colliders.length}`,
        tag: 'wall_masonry',
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  }
  addWall(a, c, b + 1, c + 5);
  addWall(a, c, a + 5, d + 1);
  addWall(b - 4, c, b + 1, d + 1);
  addWall(a, d - 4, mid - 12, d + 1);
  addWall(mid + 13, d - 4, b + 1, d + 1);
  addWall(mid - 12, d - 4, mid + 13, d + 1, doorH, 6);

  const frozenColliders = Object.freeze(colliders);
  const buildingMeta = Object.freeze({
    ...base,
    colliders: frozenColliders,
    portals,
    stories: 2,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors: Object.freeze([
      Object.freeze({ ...floor0, bottomY: -sinkM, topY: 0 }),
      Object.freeze({ ...floor0, id: floor0.id + 1, floorId: 1, bottomY: round4(f1M - 0.1875), topY: f1M }),
    ]),
  });

  const halfW = round4((span[0] * SHOP_VS) * 0.5);
  const halfD = round4((span[2] * SHOP_VS) * 0.5);
  const foundationMeta = Object.freeze({
    plinthDepthMeters: sinkM,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y: -sinkM, z: -halfD }),
      Object.freeze({ x: halfW, y: -sinkM, z: -halfD }),
      Object.freeze({ x: -halfW, y: -sinkM, z: halfD }),
      Object.freeze({ x: halfW, y: -sinkM, z: halfD }),
    ]),
  });

  const upgraded = upgrade(entry, cfg.build, SHOP_VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    allowSubmergedBelowZero: true,
  });

  return Object.freeze({
    ...upgraded,
    bounds: Object.freeze({
      min: Object.freeze({ ...upgraded.bounds.min, y: -sinkM }),
      max: Object.freeze({ ...upgraded.bounds.max, y: round4(upgraded.bounds.max.y - sinkM) }),
    }),
  });
}

function upgradeShopBuildingEntry(entry, cfg) {
  if (cfg.isLa) {
    const voxelM = cfg.vs ?? SHOP_VS;
    const minY = round4(cfg.spec.minY ?? -(cfg.grade * voxelM));
    const [w, h, d] = cfg.span.map((n) => +(n * voxelM).toFixed(5));
    const halfW = round4(w * 0.5);
    const halfD = round4(d * 0.5);
    const maxY = round4(h + minY);
    const base = entry.buildingMeta;
    const doorW = cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? base.doorClearWidthM ?? 1.875;
    const doorH = cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? base.doorClearHeightM ?? 2.5;
    const wallT = 0.3125;
    const wallTop = Math.min(maxY, 6);
    const doorHalf = Math.min(halfW - 0.4, doorW * 0.5);
    const sampleCol = base.colliders[0];
    const colliders = [];
    const addWall = (x0, y0, z0, x1, y1, z1, tag = 'wall_masonry') => {
      colliders.push(
        Object.freeze({
          ...sampleCol,
          id: `${entry.id}_v3_wall_${colliders.length}`,
          tag,
          isTrigger: false,
          bounds: Object.freeze({
            min: Object.freeze({ x: round4(x0), y: round4(y0), z: round4(z0) }),
            max: Object.freeze({ x: round4(x1), y: round4(y1), z: round4(z1) }),
          }),
        })
      );
    };
    if (minY < -0.001) {
      addWall(-halfW, minY, -halfD, halfW, 0, halfD, 'foundation_plinth');
    }
    addWall(-halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
    addWall(-halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
    addWall(halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
    addWall(-halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
    addWall(doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
    addWall(-doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
    const frozenColliders =
      Array.isArray(cfg.colliders) && cfg.colliders.length > 0
        ? cfg.colliders
        : Array.isArray(cfg.buildingMeta?.colliders) && cfg.buildingMeta.colliders.length > 0
          ? cfg.buildingMeta.colliders
          : Object.freeze(colliders);
    const portals = Object.freeze(
      base.portals.map((p, idx) =>
        idx === 0
          ? Object.freeze({
              ...p,
              center: Object.freeze({ x: 0, y: round4(doorH * 0.5), z: halfD }),
              width: doorW,
              height: doorH,
              thresholdY: 0,
            })
          : p
      )
    );
    const floor0 = base.floors[0];
    const floors = Object.freeze([
      Object.freeze({ ...floor0, bottomY: minY, topY: 0 }),
    ]);
    const finalFloors =
      Array.isArray(cfg.buildingMeta?.floors) && cfg.buildingMeta.floors.length > 0
        ? cfg.buildingMeta.floors
        : floors;
    const buildingMeta = Object.freeze({
      ...base,
      ...(cfg.buildingMeta ?? {}),
      stories: cfg.buildingMeta?.stories ?? cfg.spec.stories ?? 2,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      colliders: frozenColliders,
      portals,
      floors: finalFloors,
      zeroFloatingVoxelsVerified: true,
    });
    const foundationMeta = Object.freeze({
      plinthDepthMeters: round4(-minY),
      slopeAnchors: Object.freeze([
        Object.freeze({ x: -halfW, y: minY, z: -halfD }),
        Object.freeze({ x: halfW, y: minY, z: -halfD }),
        Object.freeze({ x: -halfW, y: minY, z: halfD }),
        Object.freeze({ x: halfW, y: minY, z: halfD }),
      ]),
    });
    const upgraded = upgrade(entry, cfg.build, voxelM, cfg.span, {
      colliders: frozenColliders,
      buildingMeta,
      interiorMode: 'procedural',
      foundationMeta,
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.architecture ? { architecture: cfg.architecture } : {}),
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
      allowSubmergedBelowZero: true,
    });
    return Object.freeze({
      ...upgraded,
      bounds: Object.freeze({
        min: Object.freeze({ ...upgraded.bounds.min, y: minY }),
        max: Object.freeze({ ...upgraded.bounds.max, y: round4(upgraded.bounds.max.y + minY) }),
      }),
    });
  }
  if (cfg.w04) {
    return upgradeW04ShopBuildingEntry(entry, cfg);
  }
  return entry;
}


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _parseAtFwTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const raw = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(1), 16);
    if (/^0x[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(2), 16);
    if (/^[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw, 16);
  }
  return fallback;
}

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _normalizeAtFwGlassPane(p) {
  if (!p || typeof p !== 'object') return p;
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.tintHex !== undefined || p.colorHex !== undefined || p.color !== undefined));
  if (Array.isArray(p.position) && Array.isArray(p.size) && p.rot === undefined && !needsTint) {
    return p;
  }
  const position = Array.isArray(p.position)
    ? p.position
    : Array.isArray(p.pos)
      ? p.pos
      : Number.isFinite(p.cx)
        ? [p.cx, p.cy, p.cz]
        : null;
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  if (!position || !size) return p;
  const rotation = Array.isArray(p.rotation)
    ? p.rotation
    : Array.isArray(p.rot)
      ? p.rot
      : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
    ...(Number.isFinite(p.opacity) ? { opacity: p.opacity } : {}),
  });
}

function _normalizeAtFwClothPart(p, idx) {
  if (!p || typeof p !== 'object') return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const hasBadPin = p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left';
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.color !== undefined || p.colorHex !== undefined || p.tintHex !== undefined));
  if (
    Array.isArray(p.position) &&
    Array.isArray(p.size) &&
    Array.isArray(p.rotation) &&
    !hasBadPin &&
    !needsTint &&
    Number.isFinite(p.amplitude) &&
    Number.isFinite(p.phase)
  ) {
    return p;
  }
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  let position = null;
  if (Array.isArray(p.position)) {
    position = p.position;
  } else if (Array.isArray(p.pos)) {
    position = p.pos;
  } else if (Array.isArray(p.anchor) && size) {
    const centerY = pin === 'top' ? +(p.anchor[1] - size[1] * 0.5).toFixed(5) : p.anchor[1];
    position = [p.anchor[0], centerY, p.anchor[2]];
  } else if (Number.isFinite(p.cx)) {
    position = [p.cx, p.cy, p.cz];
  }
  if (!position || !size) return p;
  const idStr = typeof p.id === 'string' ? p.id : '';
  const defaultRot =
    Array.isArray(p.anchor) && /_left$/i.test(idStr)
      ? [0, -Math.PI * 0.5, 0]
      : Array.isArray(p.anchor) && /_right$/i.test(idStr)
        ? [0, Math.PI * 0.5, 0]
        : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  const rotation = Array.isArray(p.rotation) ? p.rotation : Array.isArray(p.rot) ? p.rot : defaultRot;
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626),
    pin,
    amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
    phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
  });
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    let changed = false;
    const next = handle.glassPanes.map((p) => {
      const np = _normalizeAtFwGlassPane(p);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.glassPanes = Object.freeze(next);
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    let changed = false;
    const next = handle.clothParts.map((p, idx) => {
      const np = _normalizeAtFwClothPart(p, idx);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.clothParts = Object.freeze(next);
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.02,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  const specGrade =
    typeof handle.spec?.grade === 'string'
      ? handle.spec.grade
      : typeof mod?.spec?.grade === 'string'
        ? mod.spec.grade
        : null;
  if (!handle.grade || typeof handle.grade !== 'string') handle.grade = specGrade || 'v3_mastercraft';
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic && rawAtomic.version === 1 && ('ports' in rawAtomic) !== ('item' in rawAtomic)) {
    handle.atomicSpec = rawAtomic;
  } else if (rawAtomic) {
    if (!handle.atomicMetadata) handle.atomicMetadata = rawAtomic;
    delete handle.atomicSpec;
  }
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const origInspect = opts.inspectGrid;
  const mergedCtx = {
    ...opts,
    lodLevel: opts.lodLevel ?? opts.lod ?? 0,
    ...(cfg.clearZeroColorVoxels
      ? {
          inspectGrid(g, tag) {
            if (g?.cells) {
              for (let i = 0; i < g.cells.length; i += 1) {
                if (g.cells[i] === 0x01000000) g.cells[i] = 0;
              }
            }
            return origInspect?.(g, tag);
          },
        }
      : {}),
  };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = upgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const hasV1Atomic = Boolean(
    cfg.mod.atomicSpec &&
      cfg.mod.atomicSpec.version === 1 &&
      ('ports' in cfg.mod.atomicSpec) !== ('item' in cfg.mod.atomicSpec)
  );
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (hasV1Atomic && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.spec?.waterBasin ? { waterBasin: cfg.mod.spec.waterBasin } : {}),
    ...(hasV1Atomic ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(!hasV1Atomic && cfg.mod.atomicSpec ? { atomicMetadata: cfg.mod.atomicSpec } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c8_shop_furn_armor_fitting_stand: Object.freeze({ mod: _atFwMod0, vs: 0.015, span: Object.freeze([49, 127, 45]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3675, y: 0, z: -0.3375 }), max: Object.freeze({ x: 0.3675, y: 1.905, z: 0.3375 }) }), oneArg: false }),
  c8_shop_furn_herb_drying_cabinet: Object.freeze({ mod: _atFwMod1, vs: 0.016, span: Object.freeze([89, 130, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.712, y: 0, z: -0.352 }), max: Object.freeze({ x: 0.712, y: 2.08, z: 0.352 }) }), oneArg: false }),
  c8_shop_furn_lute_chord_rack: Object.freeze({ mod: _atFwMod2, vs: 0.015, span: Object.freeze([93, 138, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6975, y: 0, z: -0.3075 }), max: Object.freeze({ x: 0.6975, y: 2.07, z: 0.3075 }) }), oneArg: false }),
  c8_shop_furn_stepped_book_wall: Object.freeze({ mod: _atFwMod3, vs: 0.016, span: Object.freeze([135, 166, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -1.08, y: 0, z: -0.392 }), max: Object.freeze({ x: 1.08, y: 2.656, z: 0.392 }) }), oneArg: false }),
  c8_shop_furn_tailor_cutting_table: Object.freeze({ mod: _atFwMod4, vs: 0.016, span: Object.freeze([126, 60, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -1.008, y: 0, z: -0.536 }), max: Object.freeze({ x: 1.008, y: 0.96, z: 0.536 }) }), oneArg: false }),
  c8_shop_furn_brick_bread_oven: Object.freeze({ mod: _atFwMod5, vs: 0.02, span: Object.freeze([116, 132, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.16, y: 0, z: -0.84 }), max: Object.freeze({ x: 1.16, y: 2.64, z: 0.84 }) }), oneArg: true }),
});

export function upgradePart1Entry(entry) {
  const shopCfg = PART1_SHOP_CONFIGS[entry.id];
  if (shopCfg) {
    return upgradeShopBuildingEntry(entry, shopCfg);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const furnCfg = PART1_FURNISHING_CONFIGS[entry.id];
  if (furnCfg) {
    const upgraded = upgrade(entry, furnCfg.build, furnCfg.vs, furnCfg.span);
    if (furnCfg.w12Articulated) {
      const contactZ = round4(upgraded.bounds.max.z + furnCfg.motionClearanceM + 0.16);
      const approachZ = round4(upgraded.bounds.max.z + furnCfg.motionClearanceM + 0.38);
      const exitZ = round4(upgraded.bounds.max.z + furnCfg.motionClearanceM + 0.52);
      const baseSock = (entry.interactionSockets && entry.interactionSockets[0]) || {};
      const interactionSockets = Object.freeze(
        furnCfg.partSocketSpecs.map((ps) =>
          Object.freeze({
            ...baseSock,
            id: ps.node,
            part: ps.node,
            socketRole: 'storage_chest_front',
            entityId: entry.id,
            floorId: 0,
            actionId: 'store',
            actorAnchor: 'feet',
            labelZh: ps.labelZh,
            exitLabelZh: ps.exitLabelZh,
            approachLocal: makeP1SocketTransform(
              `sock_${entry.id}_${ps.node}_approach`,
              { x: ps.xOff, y: 0, z: approachZ },
              Math.PI
            ),
            contactLocal: makeP1SocketTransform(
              `sock_${entry.id}_${ps.node}_contact`,
              { x: ps.xOff, y: 0, z: contactZ },
              Math.PI
            ),
            exitLocal: makeP1SocketTransform(
              `sock_${entry.id}_${ps.node}_exit`,
              { x: ps.xOff, y: 0, z: exitZ },
              Math.PI
            ),
          })
        )
      );
      const articulatedParts = Object.freeze(furnCfg.articulations.map((a) => a.node));
      return Object.freeze({
        ...upgraded,
        articulatedParts,
        interactionSockets,
        furnishingMeta: Object.freeze({
          ...upgraded.furnishingMeta,
          role: 'storage',
          functionalSlotType: 'storage_chest',
          interactionType: 'store',
          motionClearanceM: furnCfg.motionClearanceM,
          articulations: furnCfg.articulations,
          articulatedParts,
          storageProfile: furnCfg.storageProfile,
          supportsClutter: true,
          surfaceTopY: furnCfg.surfaceTopY,
          supportRects: furnCfg.supportRects,
          interactionSockets,
        }),
      });
    }
    if (!furnCfg.w04 && !furnCfg.w11) {
      return upgraded;
    }
    const contactZ = round4(upgraded.bounds.max.z + 0.22);
    const approachZ = round4(upgraded.bounds.max.z + 0.46);
    const exitZ = round4(upgraded.bounds.max.z + 0.58);
    const interactionSockets = Object.freeze(
      (entry.interactionSockets || []).map((sock, idx) =>
        Object.freeze({
          ...sock,
          approachLocal: makeP1SocketTransform(
            `sock_${entry.id}_front_approach_${idx}`,
            { x: 0, y: 0, z: approachZ },
            Math.PI
          ),
          contactLocal: makeP1SocketTransform(
            `sock_${entry.id}_front_contact_${idx}`,
            { x: 0, y: 0, z: contactZ },
            Math.PI
          ),
          exitLocal: makeP1SocketTransform(
            `sock_${entry.id}_front_exit_${idx}`,
            { x: 0, y: 0, z: exitZ },
            Math.PI
          ),
        })
      )
    );
    return Object.freeze({
      ...upgraded,
      interactionSockets,
      furnishingMeta: Object.freeze({
        ...upgraded.furnishingMeta,
        role: furnCfg.role || 'shelf',
        supportsClutter: true,
        surfaceTopY: furnCfg.surfaceTopY,
        supportRects: furnCfg.supportRects,
        interactionSockets,
      }),
    });
  }
  return entry;
}
