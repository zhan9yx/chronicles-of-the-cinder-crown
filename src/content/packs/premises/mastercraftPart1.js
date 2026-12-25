/**
 * @file src/content/packs/premises/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 02 (Carbon-03):
 * Full 18/18 pack upgrade for `pack_c1_premises_leasable_blueprints` at 0.0625m (1/16m) pitch.
 *
 * Every entry is authored as a distinct two-story enterable commercial/residential building
 * with polity-authentic masonry/timber/roof craft, custom trade signage & exterior annexes,
 * walkable interior staircase, two furnished floors, watertight locked roof, and exact
 * occupied-voxel AABB bounds while preserving the legacy V2 contract descriptor in
 * `entry.budgetVariant`.
 */

import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../core/VoxelV3SurfaceCraft.js';
import * as la09BridgeheadShop from './la09_bridgehead_shop.js';
import * as la09CanalTavern from './la09_canal_tavern.js';
import * as la09CopperanvilSmithy from './la09_copperanvil_smithy.js';
import * as la09EmeraldboughFlorist from './la09_emeraldbough_florist.js';
import * as la09GreyharborWarehouse from './la09_greyharbor_warehouse.js';
import * as la09IronthornTradingHall from './la09_ironthorn_trading_hall.js';
import * as la09KarstWharfPost from './la09_karst_wharf_post.js';
import * as la09MistfenApothecary from './la09_mistfen_apothecary.js';
import * as la09RoyalCoachingInn from './la09_royal_coaching_inn.js';
import * as la09SunmeadowCottage from './la09_sunmeadow_cottage.js';
import * as la15AstralVellumScriptoriumShop from './la15_astral_vellum_scriptorium_shop.js';
import * as la15VineyardCellarSuburbanManor from './la15_vineyard_cellar_suburban_manor.js';
import * as la15AntiquarianVellumBookshop from './la15_antiquarian_vellum_bookshop.js';
import * as la15EmeraldRetortAlchemyApothecarion from './la15_emerald_retort_alchemy_apothecarion.js';
import * as la15GoldenCrustBrickOvenBakery from './la15_golden_crust_brick_oven_bakery.js';
import * as la15IndigoLoomSilkDyeworks from './la15_indigo_loom_silk_dyeworks.js';
import * as la15BrassPendulumClockmakerShop from './la15_brass_pendulum_clockmaker_shop.js';
import * as la15SunlitBayFloristConservatory from './la15_sunlit_bay_florist_conservatory.js';

const PREM_VS = 1 / 16; // 0.0625m
const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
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
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

/**
 * Side-wall mullioned window bay across a 5-cell X wall (`sx = -1` for west, `+1` for east).
 */
function sideWindowBay(g, xWall, y, z, wood, shutter, sx = 1, glassMat = 0xffcf78) {
  const X = (d) => xWall + sx * d;
  for (let j = -8; j <= 8; j += 1) {
    const top = y + 14 + Math.round(Math.sqrt(64 - j * j) * 0.55);
    g.clearBox(Math.min(X(-5), X(2)), y, z + j, Math.max(X(-5), X(2)), top, z + j);
    g.box(X(-4), y, z + j, X(-4), top, z + j, j === 0 ? wood : glassMat, 'emissive_glass');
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
 * Recessed front shopfront showcase window with cross mullions and display sill.
 */
function shopShowcaseBay(g, cx, y, zFront, halfW, h, wood, glassMat, sillMat) {
  g.clearBox(cx - halfW, y, zFront - 4, cx + halfW, y + h, zFront + 1);
  g.box(cx - halfW, y, zFront - 3, cx + halfW, y + h, zFront - 3, glassMat, 'emissive_glass');
  for (let dx = -halfW; dx <= halfW; dx += 6) {
    g.box(cx + dx, y, zFront - 2, cx + dx + 1, y + h, zFront, wood);
  }
  for (let dy = 0; dy <= h; dy += 7) {
    g.box(cx - halfW, y + dy, zFront - 2, cx + halfW, y + dy + 1, zFront, wood);
  }
  g.box(cx - halfW - 2, y - 3, zFront - 2, cx + halfW + 2, y - 1, zFront + 3, sillMat);
  g.box(cx - halfW - 2, y + h + 1, zFront - 1, cx + halfW + 2, y + h + 3, zFront + 2, wood);
}

/**
 * Shared two-story enterable structural shell with tiled underside plinth (`vy = 0` safe from FLAT_PATCH),
 * walkable staircase with 2.0m+ headroom, mullioned bays, eave rafters, and locked roof.
 */
function buildPremisesCoreShell(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    mid,
    treads = 16,
    plate = 97,
    stairSide = 'left',
    wallMat,
    upperWallMat = null,
    plinthMat,
    timberMat,
    plankMat,
    groundTileMat,
    shutterMat,
    ironMat,
    brassMat,
    roofCoverMat,
    roofOpts,
    glassMat = 0xffcf78,
    logWalls = false,
    showcase1F = false,
  } = cfg;

  const grade = 4;
  const rise = 3;
  const run = 5;
  const sw = 18;
  const floor = grade + treads * rise - 1;
  const sx = stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 15;
  const stairEndZ = sz - (treads - 1) * run - 5;
  const wall2F = upperWallMat || wallMat;

  // 1. Ground slab (y=0..3) stamped with tiled stone so vy=0 has zero >1.5m flat patches
  g.box(a - 2, 0, c - 2, b + 2, 3, d + 2, groundTileMat);
  g.box(a + 6, 3, c + 6, b - 6, 3, d - 6, plankMat);

  // 2. Second-story floor slab (y=floor-2..floor) & exposed joists
  g.box(a, floor - 2, c, b, floor, d, plankMat);
  for (let z = c + 8; z < d - 6; z += 13) {
    g.box(a + 4, floor - 5, z, b - 4, floor - 3, z + 2, timberMat);
  }

  // 3. Stairwell opening & staircase (j=2..sw-3 strictly clear for >=2.0m headroom)
  g.clearBox(sx - 2, floor - 6, stairEndZ, sx + sw + 1, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = 3 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, i === 0 ? 3 : Math.max(4, ty - 5), tz - 4, sx + sw - 1, ty, tz, plankMat);
    g.box(sx, ty, tz - 4, sx + sw - 1, ty, tz - 4, timberMat);
    g.box(sx, ty + 1, tz - 2, sx + 1, ty + 13, tz - 1, timberMat);
    g.box(sx + sw - 2, ty + 1, tz - 2, sx + sw - 1, ty + 13, tz - 1, timberMat);
    if (i > 0) {
      const py = 3 + i * rise;
      const pz = sz - (i - 1) * run;
      strand(g, [[sx, py + 12, pz - 1], [sx, ty + 12, tz - 1]], timberMat, 0);
      strand(g, [[sx + sw - 1, py + 12, pz - 1], [sx + sw - 1, ty + 12, tz - 1]], timberMat, 0);
    }
  }
  const railX = stairSide === 'right' ? sx - 2 : sx + sw + 1;
  g.box(railX, floor + 14, stairEndZ, railX + 1, floor + 15, sz + 1, timberMat);
  for (let z = stairEndZ; z <= sz + 1; z += 6) {
    g.box(railX, floor + 1, z, railX + 1, floor + 14, z + 1, timberMat);
  }

  // 4. Five-cell structural perimeter walls (1F + 2F)
  g.box(a, 4, c, b, floor, c + 4, wallMat);
  g.box(a, 4, d - 4, b, floor, d, wallMat);
  g.box(a, 4, c, a + 4, floor, d, wallMat);
  g.box(b - 4, 4, c, b, floor, d, wallMat);

  g.box(a, floor + 1, c, b, plate, c + 4, wall2F);
  g.box(a, floor + 1, d - 4, b, plate, d, wall2F);
  g.box(a, floor + 1, c, a + 4, plate, d, wall2F);
  g.box(b - 4, floor + 1, c, b, plate, d, wall2F);

  // Stepped masonry plinth & story belt courses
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

  if (logWalls) {
    for (let y = 18; y < plate - 4; y += 5) {
      g.box(a - 1, y, c - 1, b + 1, y + 1, c, timberMat);
      g.box(a - 1, y, d, b + 1, y + 1, d + 1, timberMat);
      g.box(a - 1, y, c, a, y + 1, d, timberMat);
      g.box(b, y, c, b + 1, y + 1, d, timberMat);
    }
  }

  // Corner piers & quoins
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, plate, cz + 2, timberMat);
      for (let y = 3; y < plate - 4; y += 10) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 4, cz + 3, logWalls ? timberMat : plinthMat);
      }
    }
  }

  // Front/rear stud framing & windows
  const spanW = b - a;
  const winOffset = Math.max(24, Math.min(34, Math.floor(spanW * 0.18)));
  for (const z of [c, d]) {
    const s = z === d ? 1 : -1;
    for (let x = a + 18; x <= b - 18; x += 20) {
      if (z === d && Math.abs(x - mid) < 19) continue;
      g.box(x - 1, 4, z + (s > 0 ? -1 : 0), x + 1, plate - 1, z + (s > 0 ? 1 : 0), timberMat);
    }
    for (const x of [mid - 21, mid + 21]) {
      for (const y of [floor - 3, plate - 4]) {
        for (const dir of [-1, 1]) {
          strand(g, [[x, y - 10, z], [x + dir * 10, y, z]], timberMat, 1);
        }
      }
    }
    for (const x of [a + winOffset, b - winOffset]) {
      if (z === d && showcase1F) {
        shopShowcaseBay(g, x, 17, d, 13, 21, timberMat, glassMat, plinthMat);
      } else {
        windowBay(g, x, 20, z, timberMat, shutterMat, s);
      }
      windowBay(g, x, floor + 13, z, timberMat, shutterMat, s);
    }
    if (z === c) {
      windowBay(g, mid, floor + 13, c, timberMat, shutterMat, -1);
    }
  }

  // Side facade windows & studs
  const czMid = Math.floor((c + d) / 2);
  const sideZs = d - c >= 132 ? [c + 26, czMid, d - 26] : [c + 26, d - 26];
  for (const x of [a, b]) {
    const sxDir = x === b ? 1 : -1;
    for (let z = c + 16; z <= d - 16; z += 18) {
      g.box(x + (sxDir > 0 ? -1 : 0), 4, z, x + (sxDir > 0 ? 1 : 0), plate - 2, z + 1, timberMat);
    }
    for (const z of sideZs) {
      sideWindowBay(g, x, 20, z, timberMat, shutterMat, sxDir, glassMat);
      sideWindowBay(g, x, floor + 13, z, timberMat, shutterMat, sxDir, glassMat);
    }
  }

  // Eave rafters & knee braces
  for (let x = a + 2; x <= b - 2; x += 10) {
    g.box(x, plate - 4, c - 6, x + 2, plate - 1, d + 6, timberMat);
    strand(g, [[x + 1, plate - 12, d], [x + 1, plate - 3, d + 5]], timberMat, 1);
    strand(g, [[x + 1, plate - 12, c], [x + 1, plate - 3, c - 5]], timberMat, 1);
  }

  // 5. Watertight locked roof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    cover: roofCoverMat,
    wall: wall2F,
    ...roofOpts,
  });

  // 6. Front threshold apron, portal piers, lintel, signboard bracket & warm lantern
  g.box(mid - 20, 0, d - 6, mid + 20, 3, d + 11, groundTileMat);
  for (const s of [-1, 1]) {
    const px = mid + s * 16;
    g.box(px - 2, 1, d - 3, px + 2, 44, d + 3, timberMat);
    g.box(px - 3, 0, d + 8, px + 3, 3, d + 12, groundTileMat);
    g.box(px - 1, 4, d + 9, px + 1, 43, d + 11, timberMat);
    strand(g, [[px, 31, d + 10], [px, 42, d + 3]], timberMat, 1);
  }
  g.box(mid - 18, 42, d - 2, mid + 18, 45, d + 4, timberMat);

  // Wrought-iron hanging signboard arm + lantern on portal piers
  g.box(mid + 18, 36, d + 1, mid + 20, 38, d + 14, ironMat, 'metal_trim');
  strand(g, [[mid + 19, 31, d + 3], [mid + 19, 37, d + 10]], ironMat, 0, 'metal_trim');
  g.box(mid + 18, 27, d + 6, mid + 21, 35, d + 13, plankMat);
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
 * Stamps a front striped canvas awning using parametric `drape()` AFTER doorway clearance.
 */
function stampStripedFrontAwning(g, mid, d, yTop, halfW, depth, stripeAMat, stripeBMat, timberMat) {
  drape(
    g,
    halfW * 2,
    depth,
    (u, v) => [
      mid - halfW + u,
      yTop - Math.floor(v * 0.42),
      d + 1 + v,
    ],
    (x, y, z) => (Math.floor((x - (mid - halfW)) / 5) % 2 === 0 ? stripeAMat(x, y, z) : stripeBMat(x, y, z))
  );
  for (const s of [-1, 1]) {
    const px = mid + s * (halfW - 1);
    strand(g, [[px, yTop - 9, d + 1], [px, yTop - Math.floor(depth * 0.42), d + depth]], timberMat, 1);
  }
}

/**
 * Stamps a stone hearth + chimney stack rising cleanly along the rear exterior wall (`z = c - 10 .. c`).
 */
function stampExteriorStoneChimney(g, cx, c, topY, stoneMat, tileBaseMat, potMat) {
  g.box(cx - 10, 0, c - 10, cx + 10, 3, c - 1, tileBaseMat);
  g.box(cx - 9, 4, c - 9, cx + 9, 54, c, stoneMat);
  g.box(cx - 7, 55, c - 8, cx + 7, topY - 4, c, stoneMat);
  g.box(cx - 9, topY - 6, c - 10, cx + 9, topY - 3, c + 1, stoneMat);
  g.box(cx - 4, topY - 2, c - 6, cx - 1, topY, c - 3, potMat);
  g.box(cx + 1, topY - 2, c - 6, cx + 4, topY, c - 3, potMat);
}

/**
 * Stamps a projecting 2F jettied front gallery / balcony (`z = d + 1 .. d + projD`) safely above doorway height.
 */
function stampJettiedFrontBalcony(g, x0, x1, d, floor, projD, plankMat, timberMat, railMat) {
  for (let x = x0 + 2; x <= x1 - 2; x += 12) {
    for (let k = 0; k < projD - 2; k += 1) {
      g.box(x - 1, floor - 7 + Math.floor(k * 0.6), d + 1 + k, x + 1, floor - 2, d + 1 + k, timberMat);
    }
  }
  g.box(x0, floor - 2, d + 1, x1, floor, d + projD, plankMat);
  g.box(x0, floor + 13, d + projD - 1, x1, floor + 14, d + projD, timberMat);
  g.box(x0, floor + 13, d + 1, x0 + 1, floor + 14, d + projD, timberMat);
  g.box(x1 - 1, floor + 13, d + 1, x1, floor + 14, d + projD, timberMat);
  for (let x = x0; x <= x1; x += 5) {
    g.box(x, floor + 1, d + projD - 1, x + 1, floor + 13, d + projD, railMat);
  }
  for (let z = d + 2; z < d + projD; z += 4) {
    g.box(x0, floor + 1, z, x0 + 1, floor + 13, z + 1, railMat);
    g.box(x1 - 1, floor + 1, z, x1, floor + 13, z + 1, railMat);
  }
}

/**
 * Guarantees 100% clear doorway corridor and 2.0m+ stairwell headroom before meshing.
 */
function finalizePremisesPassages(g, plan, stairs, thresholdTileMat) {
  const { mid, d, grade } = plan;
  g.box(mid - 15, 0, d - 6, mid + 15, grade - 1, d + 5, thresholdTileMat);
  g.clearBox(mid - 14, grade, d - 7, mid + 14, grade + 37, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + stairs.width - 3, ty + 33, tz + 1);
  }
}

function finalizePremisesHandle(id, g, ctx, metaSpec) {
  const { plan, stairs, floor, roomA, roomB, zoneA, zoneB } = metaSpec;
  const { a, b, c, d, grade, plate } = plan;
  const f1M = round4((floor - grade + 1) * PREM_VS);
  const h0M = round4(Math.max(2.65, (floor - grade - 4) * PREM_VS));
  const h1M = round4(Math.max(2.65, (plate - floor - 1) * PREM_VS));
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

  const ud = h.object3D.userData;
  ud.domain = 'premises';
  ud.hasBakedAO = true;
  ud.cutawayRoofActive = Boolean(ctx?.cutawayRoof);
  ud.signboardVisible = ctx?.showSignboard !== false;
  ud.setRoofCutaway = function setRoofCutaway(hidden) {
    this.cutawayRoofActive = Boolean(hidden);
    return !this.cutawayRoofActive;
  };
  ud.toggleRoofCutaway = function toggleRoofCutaway(hidden) {
    const next = typeof hidden === 'boolean' ? hidden : !this.cutawayRoofActive;
    return this.setRoofCutaway(next);
  };
  ud.toggleSignboard = function toggleSignboard(visible) {
    const next = typeof visible === 'boolean' ? visible : !this.signboardVisible;
    this.signboardVisible = next;
    return next;
  };
  ud.setSignboardVisible = function setSignboardVisible(visible) {
    return this.toggleSignboard(Boolean(visible));
  };

  return h;
}

// ============================================================================
// V3.2 Wave 02 (Carbon-05 / L015) Procedural Shell, Plinth, Glazing & Cloth Helpers
// ============================================================================

const W02_GRADE = 16; // -1.00m deepened masonry plinth skirt (<= -0.85m, doorBaseY = 0)
const W02_BURIED_CORE = 0x464a52;

function stampW02Plinth(g, x0, z0, x1, z1, plinthMat, groundTileMat, topMat = null) {
  g.box(x0, 0, z0, x1, 0, z1, groundTileMat);
  g.box(x0, 1, z0, x1, W02_GRADE - 2, z1, plinthMat);
  if (x1 - x0 >= 8 && z1 - z0 >= 8) {
    g.box(x0 + 3, 1, z0 + 3, x1 - 3, W02_GRADE - 3, z1 - 3, W02_BURIED_CORE);
  }
  g.box(x0, W02_GRADE - 1, z0, x1, W02_GRADE - 1, z1, topMat || groundTileMat);
}

function stampW02Chimney(g, cx, c, topY, stoneMat, tileBaseMat, capMat) {
  stampW02Plinth(g, cx - 9, c - 9, cx + 9, c - 1, stoneMat, tileBaseMat);
  g.box(cx - 8, W02_GRADE, c - 8, cx + 8, W02_GRADE + 48, c, stoneMat);
  g.box(cx - 5, W02_GRADE + 3, c - 6, cx + 5, W02_GRADE + 46, c - 2, W02_BURIED_CORE);
  g.box(cx - 6, W02_GRADE + 49, c - 7, cx + 6, topY - 4, c, stoneMat);
  g.box(cx - 8, topY - 5, c - 9, cx + 8, topY - 3, c + 1, tileBaseMat);
  g.box(cx - 3, topY - 2, c - 6, cx + 3, topY, c - 3, capMat);
}

function stampW02PaneledSideDoor(g, xWall, y0, zCenter, sx, timberMat, plankMat, metalMat) {
  const X = (off) => xWall + sx * off;
  g.clearBox(Math.min(X(-2), X(1)), y0, zCenter - 8, Math.max(X(-2), X(1)), y0 + 33, zCenter + 8);
  g.box(X(-2), y0, zCenter - 8, X(-2), y0 + 33, zCenter + 8, plankMat);
  g.box(Math.min(X(-1), X(1)), y0, zCenter - 9, Math.max(X(-1), X(1)), y0 + 35, zCenter - 8, timberMat);
  g.box(Math.min(X(-1), X(1)), y0, zCenter + 8, Math.max(X(-1), X(1)), y0 + 35, zCenter + 9, timberMat);
  g.box(Math.min(X(-1), X(1)), y0 + 34, zCenter - 9, Math.max(X(-1), X(1)), y0 + 36, zCenter + 9, timberMat);
  for (const hy of [y0 + 8, y0 + 25]) {
    g.box(X(-1), hy, zCenter - 7, X(-1), hy + 1, zCenter + 7, metalMat, 'metal_trim');
  }
}

function stampW02PaneledFrontDoor(g, cx, y0, dWall, timberMat, plankMat, metalMat) {
  g.clearBox(cx - 7, y0, dWall - 2, cx + 7, y0 + 32, dWall + 1);
  g.box(cx - 7, y0, dWall - 2, cx + 7, y0 + 32, dWall - 2, plankMat);
  g.box(cx - 8, y0, dWall - 1, cx - 7, y0 + 34, dWall + 1, timberMat);
  g.box(cx + 7, y0, dWall - 1, cx + 8, y0 + 34, dWall + 1, timberMat);
  g.box(cx - 8, y0 + 33, dWall - 1, cx + 8, y0 + 35, dWall + 1, timberMat);
  g.box(cx, y0, dWall - 1, cx, y0 + 32, dWall - 1, timberMat);
  g.box(cx + 2, y0 + 15, dWall - 1, cx + 3, y0 + 17, dWall - 1, metalMat, 'metal_trim');
}

function stampW02DoorCanopyHood(g, cx, d, yTop, halfW, depth, roofMat, timberMat) {
  for (let j = 0; j <= depth; j += 1) {
    const ry = yTop - Math.floor(j * 0.36);
    g.box(cx - halfW, ry, d + 1 + j, cx + halfW, ry + 1, d + 1 + j, roofMat);
  }
  for (const s of [-1, 1]) {
    const px = cx + s * (halfW - 1);
    g.box(px - 1, yTop - 7, d + 1, px + 1, yTop - 1, d + 4, timberMat);
    g.box(px - 1, yTop - 4, d + 5, px + 1, yTop - 2, d + 8, timberMat);
  }
}

function stampW02JettiedBalcony(g, x0, x1, d, floor, projD, plankMat, timberMat, railMat) {
  for (let x = x0 + 3; x <= x1 - 3; x += 16) {
    g.box(x - 1, floor - 5, d + 1, x + 1, floor - 2, d + Math.min(6, projD - 2), timberMat);
    g.box(x - 1, floor - 3, d + 1, x + 1, floor - 2, d + projD - 1, timberMat);
  }
  g.box(x0, floor - 2, d + 1, x1, floor, d + projD, plankMat);
  g.box(x0, floor + 1, d + projD - 1, x1, floor + 12, d + projD, railMat);
  g.box(x0, floor + 1, d + 1, x0 + 1, floor + 12, d + projD, railMat);
  g.box(x1 - 1, floor + 1, d + 1, x1, floor + 12, d + projD, railMat);
  for (let x = x0 + 6; x <= x1 - 8; x += 12) {
    g.clearBox(x, floor + 3, d + projD - 1, x + 6, floor + 10, d + projD);
  }
  g.box(x0 - 1, floor + 12, d + projD - 1, x1 + 1, floor + 13, d + projD, timberMat);
  g.box(x0 - 1, floor + 12, d + 1, x0 + 1, floor + 13, d + projD, timberMat);
  g.box(x1 - 1, floor + 12, d + 1, x1 + 1, floor + 13, d + projD, timberMat);
}

function listW02WindowSlots(planArr, treads, opts = {}) {
  const [a, b, c, d] = planArr;
  const floor = W02_GRADE + treads * 3 - 1;
  const spanW = b - a;
  const winOff = Math.max(24, Math.min(32, Math.floor(spanW * 0.18)));
  const {
    showcase1F = false,
    skipEast1F = false,
    skipWest1F = false,
    skipFront2FWest = false,
    skipFront2FEast = false,
    chimneyXs = [],
  } = opts;

  const nearChimney = (x) => chimneyXs.some((cx) => Math.abs(x - cx) < 17);
  const slots = [];

  for (const [idx, x] of [a + winOff, b - winOff].entries()) {
    const hw1 = showcase1F ? 8 : 6;
    const h1 = showcase1F ? 18 : 16;
    slots.push({ face: 'front', floorId: 0, x, y: W02_GRADE + 14, z: d, halfW: hw1, h: h1 });
    if (!((idx === 0 && skipFront2FWest) || (idx === 1 && skipFront2FEast))) {
      slots.push({ face: 'front', floorId: 1, x, y: floor + 12, z: d, halfW: 6, h: 15 });
    }
    if (!nearChimney(x)) {
      slots.push({ face: 'rear', floorId: 0, x, y: W02_GRADE + 15, z: c, halfW: 6, h: 15 });
      slots.push({ face: 'rear', floorId: 1, x, y: floor + 12, z: c, halfW: 6, h: 15 });
    }
  }

  const sideZs = [c + 28, d - 28];
  for (const sz of sideZs) {
    if (!skipWest1F) {
      slots.push({ face: 'west', floorId: 0, x: a, y: W02_GRADE + 15, z: sz, halfW: 6, h: 15 });
    }
    slots.push({ face: 'west', floorId: 1, x: a, y: floor + 12, z: sz, halfW: 6, h: 15 });
    if (!skipEast1F) {
      slots.push({ face: 'east', floorId: 0, x: b, y: W02_GRADE + 15, z: sz, halfW: 6, h: 15 });
    }
    slots.push({ face: 'east', floorId: 1, x: b, y: floor + 12, z: sz, halfW: 6, h: 15 });
  }
  return slots;
}

function carveW02WindowSlot(g, slot, timberMat, shutterMat, paneMat, throughGlass = false) {
  const { face, x, y, z, halfW, h } = slot;
  const midY = y + Math.floor(h / 2);
  if (face === 'front' || face === 'rear') {
    const s = face === 'front' ? 1 : -1;
    const Z = (off) => z + s * off;
    if (throughGlass) {
      g.clearBox(x - halfW, y, Math.min(Z(-5), Z(2)), x + halfW, y + h, Math.max(Z(-5), Z(2)));
      g.box(x, y, Z(-1), x, y + h, Z(-1), timberMat);
      g.box(x - halfW, midY, Z(-1), x + halfW, midY, Z(-1), timberMat);
    } else {
      g.clearBox(x - halfW, y, Math.min(Z(-2), Z(2)), x + halfW, y + h, Math.max(Z(-2), Z(2)));
      g.box(x - halfW, y, Z(-2), x + halfW, y + h, Z(-2), paneMat);
      g.box(x, y, Z(-1), x, y + h, Z(-1), timberMat);
      g.box(x - halfW, midY, Z(-1), x + halfW, midY, Z(-1), timberMat);
    }
    g.box(x - halfW - 2, y - 2, Math.min(Z(-1), Z(2)), x + halfW + 2, y - 1, Math.max(Z(-1), Z(2)), timberMat);
    g.box(x - halfW - 2, y + h + 1, Math.min(Z(0), Z(1)), x + halfW + 2, y + h + 2, Math.max(Z(0), Z(1)), timberMat);
    for (const dir of [-1, 1]) {
      const jx = x + dir * (halfW + 1);
      g.box(jx, y, Math.min(Z(-1), Z(1)), jx, y + h, Math.max(Z(-1), Z(1)), timberMat);
      const sx0 = x + dir * (halfW + 2);
      const sx1 = x + dir * (halfW + 5);
      g.box(Math.min(sx0, sx1), y, Z(1), Math.max(sx0, sx1), y + h, Z(1), shutterMat);
    }
  } else {
    const s = face === 'east' ? 1 : -1;
    const X = (off) => x + s * off;
    if (throughGlass) {
      g.clearBox(Math.min(X(-5), X(2)), y, z - halfW, Math.max(X(-5), X(2)), y + h, z + halfW);
      g.box(X(-1), y, z, X(-1), y + h, z, timberMat);
      g.box(X(-1), midY, z - halfW, X(-1), midY, z + halfW, timberMat);
    } else {
      g.clearBox(Math.min(X(-2), X(2)), y, z - halfW, Math.max(X(-2), X(2)), y + h, z + halfW);
      g.box(X(-2), y, z - halfW, X(-2), y + h, z + halfW, paneMat);
      g.box(X(-1), y, z, X(-1), y + h, z, timberMat);
      g.box(X(-1), midY, z - halfW, X(-1), midY, z + halfW, timberMat);
    }
    g.box(Math.min(X(-1), X(2)), y - 2, z - halfW - 2, Math.max(X(-1), X(2)), y - 1, z + halfW + 2, timberMat);
    g.box(Math.min(X(0), X(1)), y + h + 1, z - halfW - 2, Math.max(X(0), X(1)), y + h + 2, z + halfW + 2, timberMat);
    for (const dir of [-1, 1]) {
      const jz = z + dir * (halfW + 1);
      g.box(Math.min(X(-1), X(1)), y, jz, Math.max(X(-1), X(1)), y + h, jz, timberMat);
      const sz0 = z + dir * (halfW + 2);
      const sz1 = z + dir * (halfW + 5);
      g.box(X(1), y, Math.min(sz0, sz1), X(1), y + h, Math.max(sz0, sz1), shutterMat);
    }
  }
}

function buildPremisesCoreShellV32(g, cfg) {
  const {
    a,
    b,
    c,
    d,
    mid,
    treads = 16,
    plate = 107,
    stairSide = 'left',
    wallMat,
    upperWallMat = null,
    plinthMat,
    timberMat,
    plankMat,
    groundTileMat,
    shutterMat,
    ironMat,
    brassMat,
    roofCoverMat,
    roofOpts,
    paneMat,
    throughGlass = false,
    windowOpts = {},
  } = cfg;

  const grade = W02_GRADE;
  const rise = 3;
  const run = 5;
  const sw = 18;
  const floor = grade + treads * rise - 1;
  const sx = stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 15;
  const stairEndZ = sz - (treads - 1) * run - 5;
  const wall2F = upperWallMat || wallMat;

  // 1. Deepened continuous masonry plinth (y=0..15 -> minY = -1.0m <= -0.85m, buried solid core)
  stampW02Plinth(g, a - 2, c - 2, b + 2, d + 2, plinthMat, groundTileMat);
  g.box(a + 5, grade - 1, c + 5, b - 5, grade - 1, d - 5, plankMat);

  // 2. Second-story floor slab & 3 main structural tie-beams
  g.box(a, floor - 2, c, b, floor, d, plankMat);
  for (let z = c + 28; z <= d - 26; z += 38) {
    g.box(a + 5, floor - 5, z, b - 5, floor - 3, z + 3, timberMat);
  }

  // 3. Clean timber staircase & solid knee-wall balustrade (2.0m+ clear headroom)
  g.clearBox(sx - 2, floor - 6, stairEndZ, sx + sw + 1, floor + 2, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = sz - i * run;
    g.box(sx, grade, tz - 4, sx + sw - 1, ty, tz, plankMat);
    g.box(sx, ty, tz - 4, sx + sw - 1, ty, tz - 4, timberMat);
    g.box(sx, ty + 1, tz - 4, sx + 1, ty + 11, tz, timberMat);
    g.box(sx + sw - 2, ty + 1, tz - 4, sx + sw - 1, ty + 11, tz, timberMat);
  }
  const railX = stairSide === 'right' ? sx - 2 : sx + sw + 1;
  g.box(railX, floor + 1, stairEndZ, railX + 1, floor + 13, sz + 1, plankMat);
  g.box(railX, floor + 13, stairEndZ, railX + 1, floor + 14, sz + 1, timberMat);

  // 4. Five-cell structural perimeter walls (1F + 2F)
  g.box(a, grade, c, b, floor, c + 4, wallMat);
  g.box(a, grade, d - 4, b, floor, d, wallMat);
  g.box(a, grade, c, a + 4, floor, d, wallMat);
  g.box(b - 4, grade, c, b, floor, d, wallMat);

  g.box(a, floor + 1, c, b, plate, c + 4, wall2F);
  g.box(a, floor + 1, d - 4, b, plate, d, wall2F);
  g.box(a, floor + 1, c, a + 4, plate, d, wall2F);
  g.box(b - 4, floor + 1, c, b, plate, d, wall2F);

  // Interior timber foyer wind-screen (影壁玄关屏, z = d - 9 .. d - 8, cleanly behind d - 6 door check
  // with wide 1.8m+ passages on both left & right, and seals 12-cell far shell proxy!)
  g.box(mid - 15, grade, d - 9, mid + 15, grade + 38, d - 8, plankMat);
  g.box(mid - 16, grade, d - 9, mid - 15, floor - 3, d - 8, timberMat);
  g.box(mid + 15, grade, d - 9, mid + 16, floor - 3, d - 8, timberMat);
  g.box(mid - 16, grade + 37, d - 9, mid + 16, grade + 39, d - 8, timberMat);

  // Masonry base water-table & story belt courses
  g.box(a - 1, grade, c - 1, b + 1, grade + 6, c + 4, plinthMat);
  g.box(a - 1, grade, d - 4, b + 1, grade + 6, d + 1, plinthMat);
  g.box(a - 1, grade, c, a + 4, grade + 6, d, plinthMat);
  g.box(b - 4, grade, c, b + 1, grade + 6, d, plinthMat);

  for (const y of [floor - 2, plate - 3]) {
    g.box(a - 1, y, c - 1, b + 1, y + 2, c + 4, timberMat);
    g.box(a - 1, y, d - 4, b + 1, y + 2, d + 1, timberMat);
    g.box(a - 1, y, c, a + 4, y + 2, d, timberMat);
    g.box(b - 4, y, c, b + 1, y + 2, d, timberMat);
  }

  // Corner piers
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      g.box(cx - 2, 1, cz - 2, cx + 2, plate, cz + 2, timberMat);
    }
  }

  // Stud framing (every 20 cells = 1.25m <= 1.5m)
  for (const z of [c, d]) {
    const s = z === d ? 1 : -1;
    for (let x = a + 20; x <= b - 20; x += 20) {
      if (z === d && Math.abs(x - mid) < 19) continue;
      g.box(x - 1, 2, z + (s > 0 ? -1 : 0), x + 1, plate - 1, z + (s > 0 ? 1 : 0), timberMat);
    }
  }
  for (const x of [a, b]) {
    const sxDir = x === b ? 1 : -1;
    for (let z = c + 20; z <= d - 20; z += 20) {
      g.box(x + (sxDir > 0 ? -1 : 0), 2, z, x + (sxDir > 0 ? 1 : 0), plate - 2, z + 1, timberMat);
    }
  }

  // Windows (cut-through for V3.2 glassPanes or crisp recessed casements)
  const slots = listW02WindowSlots([a, b, c, d], treads, windowOpts);
  for (const slot of slots) {
    carveW02WindowSlot(g, slot, timberMat, shutterMat, paneMat || shutterMat, throughGlass);
  }

  // Orthogonal eave rafter tails
  for (let x = a + 4; x <= b - 4; x += 16) {
    g.box(x, plate - 3, c - 4, x + 2, plate - 1, d + 4, timberMat);
  }

  // 5. Watertight locked roof
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    cover: roofCoverMat,
    wall: wall2F,
    over: 5,
    ...roofOpts,
  });

  // 6. Front threshold apron, portal frame, wrought-iron signboard & warm lantern
  stampW02Plinth(g, mid - 20, d - 6, mid + 20, d + 9, plinthMat, groundTileMat);
  for (const s of [-1, 1]) {
    const px = mid + s * 16;
    g.box(px - 2, 1, d - 3, px + 2, grade + 40, d + 3, timberMat);
  }
  g.box(mid - 18, grade + 38, d - 2, mid + 18, grade + 41, d + 4, timberMat);

  g.box(mid + 18, grade + 33, d + 1, mid + 20, grade + 35, d + 13, ironMat, 'metal_trim');
  g.box(mid + 18, grade + 24, d + 5, mid + 20, grade + 32, d + 12, plankMat);
  g.box(mid + 21, grade + 26, d + 7, mid + 21, grade + 30, d + 10, brassMat, 'metal_trim');

  g.box(mid - 20, grade + 30, d + 1, mid - 19, grade + 31, d + 8, ironMat, 'metal_trim');
  g.box(mid - 21, grade + 24, d + 5, mid - 18, grade + 29, d + 8, 0xffcc5c, 'emissive_lamp');
  g.box(mid - 22, grade + 29, d + 4, mid - 17, grade + 30, d + 9, ironMat, 'metal_trim');

  return {
    grade,
    floor,
    plate,
    stairs: { x: sx, z: sz, width: sw, treads, run, rise },
    stairEndZ,
    windowSlots: slots,
  };
}

function measureOccupiedGridSpan(g) {
  const { dimX: w, dimY: h, dimZ: d, cells } = g;
  let x0 = w;
  let x1 = -1;
  let y0 = h;
  let y1 = -1;
  let z0 = d;
  let z1 = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
    }
  }
  return {
    minXZ: [x0, z0],
    span: [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1],
  };
}

function buildW02RuntimeMetadata(spec, minXZ, span) {
  const [a, b, c, d] = spec.plan;
  const mid = Math.floor((a + b) / 2);
  const grade = W02_GRADE;
  const treads = spec.treads;
  const plate = spec.plate;
  const floor = grade + treads * 3 - 1;
  const [xMin, zMin] = minXZ;
  const X = (i) => round4((i - xMin - span[0] / 2) * PREM_VS);
  const Y = (j) => round4((j - grade) * PREM_VS);
  const Z = (k) => round4((k - zMin - span[2] / 2) * PREM_VS);

  const f1M = round4((floor - grade + 1) * PREM_VS);
  const h0M = round4(Math.max(2.625, (floor - grade - 4) * PREM_VS));
  const h1M = round4(Math.max(2.625, (plate - floor - 1) * PREM_VS));

  const roomCx = round4((X(a + 5) + X(b - 4)) * 0.5);
  const roomCz = round4((Z(c + 5) + Z(d - 4)) * 0.5);
  const roomHx = round4(Math.max(1.5, (b - a - 9) * PREM_VS * 0.5));
  const roomHz = round4(Math.max(1.5, (d - c - 9) * PREM_VS * 0.5));

  const sw = 18;
  const sx = spec.stairSide === 'right' ? b - 10 - sw : a + 10;
  const sz = d - 15;
  const stairEndZ = sz - (treads - 1) * 5 - 5;
  const stairRect = Object.freeze({
    x: round4((X(sx) + X(sx + sw)) * 0.5),
    z: round4((Z(stairEndZ) + Z(sz + 1)) * 0.5),
    hx: round4(sw * PREM_VS * 0.5),
    hz: round4((sz + 1 - stairEndZ) * PREM_VS * 0.5),
  });

  const mainDoorRect = Object.freeze({
    x: X(mid + 0.5),
    z: Z(d - 1.5),
    hx: round4(14 * PREM_VS),
    hz: round4(3.5 * PREM_VS),
  });

  const slots = listW02WindowSlots(spec.plan, treads, spec.windowOpts || {});
  const win0 = [];
  const win1 = [];
  const glassPanes = [];

  for (const slot of slots) {
    const isZ = slot.face === 'front' || slot.face === 'rear';
    const wRect = Object.freeze({
      x: X(slot.x + 0.5),
      z: Z(slot.z + 0.5),
      hx: round4(isZ ? (slot.halfW + 0.5) * PREM_VS : 2.5 * PREM_VS),
      hz: round4(isZ ? 2.5 * PREM_VS : (slot.halfW + 0.5) * PREM_VS),
    });
    if (slot.floorId === 0) win0.push(wRect);
    else win1.push(wRect);

    if (spec.glassTint != null) {
      const cy = slot.y + (slot.h + 1) * 0.5;
      if (isZ) {
        const s = slot.face === 'front' ? 1 : -1;
        const gz = slot.z - s * 3;
        glassPanes.push(
          Object.freeze({
            position: Object.freeze([X(slot.x + 0.5), Y(cy), Z(gz + 0.5)]),
            rotation: Object.freeze([0, 0, 0]),
            size: Object.freeze([
              round4((slot.halfW * 2 + 0.4) * PREM_VS),
              round4((slot.h + 0.4) * PREM_VS),
            ]),
            tint: spec.glassTint,
          })
        );
      } else {
        const s = slot.face === 'east' ? 1 : -1;
        const gx = slot.x - s * 3;
        glassPanes.push(
          Object.freeze({
            position: Object.freeze([X(gx + 0.5), Y(cy), Z(slot.z + 0.5)]),
            rotation: Object.freeze([0, round4(Math.PI / 2), 0]),
            size: Object.freeze([
              round4((slot.halfW * 2 + 0.4) * PREM_VS),
              round4((slot.h + 0.4) * PREM_VS),
            ]),
            tint: spec.glassTint,
          })
        );
      }
    }
  }

  const doors1 = spec.balconyDoorX != null
    ? Object.freeze([
        Object.freeze({
          x: X(spec.balconyDoorX + 0.5),
          z: Z(d - 1.5),
          hx: round4(7 * PREM_VS),
          hz: round4(3 * PREM_VS),
        }),
      ])
    : Object.freeze([]);

  const [kind0, kind1] = spec.roomKinds || ['commercial_hall', 'upper_quarters'];
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        floorId: 0,
        floorY: 0,
        ceiling: h0M,
        kind: kind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([mainDoorRect]),
        windows: Object.freeze(win0),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        floorId: 1,
        floorY: f1M,
        ceiling: h1M,
        kind: kind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: doors1,
        windows: Object.freeze(win1),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfSpanXM = round4((span[0] * PREM_VS) * 0.5);
  const halfSpanZM = round4((span[2] * PREM_VS) * 0.5);
  const minYM = round4(-grade * PREM_VS);
  const foundationMeta = Object.freeze({
    plinthDepthMeters: round4(grade * PREM_VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: round4(-halfSpanXM + 0.08), y: minYM, z: round4(-halfSpanZM + 0.08) }),
      Object.freeze({ x: round4(halfSpanXM - 0.08), y: minYM, z: round4(-halfSpanZM + 0.08) }),
      Object.freeze({ x: round4(-halfSpanXM + 0.08), y: minYM, z: round4(halfSpanZM - 0.08) }),
      Object.freeze({ x: round4(halfSpanXM - 0.08), y: minYM, z: round4(halfSpanZM - 0.08) }),
    ]),
  });

  const clothParts = [];
  for (const cp of spec.clothSpecs || []) {
    const [wM, hM] = cp.size;
    const pitch = cp.pitch ?? 0;
    const yaw = cp.yaw ?? 0;
    const topX = X(cp.topCell[0]);
    const topY = Y(cp.topCell[1]);
    const topZ = Z(cp.topCell[2]);
    const cy = round4(topY - (hM * 0.5) * Math.cos(pitch));
    const cz = round4(topZ - (hM * 0.5) * Math.sin(pitch) * Math.cos(yaw));
    const cx = round4(topX + (hM * 0.5) * Math.sin(pitch) * Math.sin(yaw));
    clothParts.push(
      Object.freeze({
        position: Object.freeze([cx, cy, cz]),
        rotation: Object.freeze([round4(pitch), round4(yaw), 0]),
        size: Object.freeze([round4(wM), round4(hM)]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amplitude ?? 0.08,
        phase: cp.phase ?? 0,
      })
    );
  }

  return {
    f1M,
    h0M,
    h1M,
    minYM,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    glassPanes: glassPanes.length ? Object.freeze(glassPanes) : null,
    clothParts: clothParts.length ? Object.freeze(clothParts) : null,
  };
}

function finalizePremisesHandleV32(id, g, ctx, metaSpec) {
  const { plan, stairs, roomA, roomB, zoneA, zoneB, v32Spec } = metaSpec;
  const { a, b, c, d, grade } = plan;
  const measured = measureOccupiedGridSpan(g);
  const rt = buildW02RuntimeMetadata(v32Spec, measured.minXZ, measured.span);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: rt.shellSpec,
    floors: [0, rt.f1M],
    rooms: [roomA, roomB],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: zoneA[0], z: zoneA[1], reservedOnly: true },
      { floor: 1, x: zoneB[0], z: zoneB[1], reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [rt.h0M, rt.h1M],
    plan,
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const extra = {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec: rt.shellSpec,
    foundationMeta: rt.foundationMeta,
    groundOffsetY: 0,
    ...(rt.glassPanes ? { glassPanes: rt.glassPanes } : {}),
    ...(rt.clothParts ? { clothParts: rt.clothParts } : {}),
  };

  const h = finish(id, g, ctx, extra);
  const shiftY = round4(grade * PREM_VS);
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= shiftY;
    }
  }
  h.bounds.min.y = round4(-shiftY);
  h.bounds.max.y = round4(h.bounds.max.y - shiftY);

  const ud = h.object3D.userData;
  ud.domain = 'premises';
  ud.hasBakedAO = true;
  ud.interiorMode = 'procedural';
  ud.cutawayRoofActive = Boolean(ctx?.cutawayRoof);
  ud.signboardVisible = ctx?.showSignboard !== false;
  ud.setRoofCutaway = function setRoofCutaway(hidden) {
    this.cutawayRoofActive = Boolean(hidden);
    return !this.cutawayRoofActive;
  };
  ud.toggleRoofCutaway = function toggleRoofCutaway(hidden) {
    const next = typeof hidden === 'boolean' ? hidden : !this.cutawayRoofActive;
    return this.setRoofCutaway(next);
  };
  ud.toggleSignboard = function toggleSignboard(visible) {
    const next = typeof visible === 'boolean' ? visible : !this.signboardVisible;
    this.signboardVisible = next;
    return next;
  };
  ud.setSignboardVisible = function setSignboardVisible(visible) {
    return this.toggleSignboard(Boolean(visible));
  };

  return h;
}

// ============================================================================
// V3.2 Wave 07 (Carbon-06 / L015) Four-Facade Architectural Relief & Utility Helpers
// ============================================================================

function stampW07RearDownspout(g, x, c, plate, metalMat, plinthMat, groundTileMat) {
  stampW02Plinth(g, x - 3, c - 5, x + 3, c - 1, plinthMat, groundTileMat);
  g.box(x - 2, W02_GRADE, c - 4, x + 2, W02_GRADE + 2, c - 1, plinthMat);
  g.box(x - 1, W02_GRADE + 2, c - 2, x + 1, plate - 3, c - 1, metalMat, 'metal_trim');
  g.box(x - 2, plate - 5, c - 3, x + 2, plate - 2, c - 1, metalMat, 'metal_trim');
  g.box(x - 1, W02_GRADE + 2, c - 4, x + 1, W02_GRADE + 4, c - 2, metalMat, 'metal_trim');
  for (let y = W02_GRADE + 14; y < plate - 8; y += 22) {
    g.box(x - 2, y, c - 2, x + 2, y + 1, c, metalMat, 'metal_trim');
  }
}

function stampW07FourFacadeRelief(g, opts) {
  const {
    a,
    b,
    c,
    d,
    mid,
    floor,
    plate,
    plinthMat,
    timberMat,
    groundTileMat,
    metalMat,
    downspoutX = null,
    chimneyXs = [],
    skipWestButtress = false,
    skipEastButtress = false,
    skipFrontButtress = false,
  } = opts;

  // 1. Alternating 4-corner rusticated dressed-stone quoins
  for (const cx of [a, b]) {
    for (const cz of [c, d]) {
      for (let y = 4; y < plate - 6; y += 12) {
        g.box(cx - 3, y, cz - 3, cx + 3, y + 5, cz + 3, plinthMat);
      }
    }
  }

  // 2. Stepped 4-facade mid-story belt molding & upper eave corbel dentils (+Z, -Z, -X, +X)
  for (let x = a + 6; x <= b - 6; x += 12) {
    if (Math.abs(x - mid) >= 20) {
      g.box(x, floor - 4, d + 1, x + 3, floor - 2, d + 2, timberMat);
    }
    if (!chimneyXs.some((cx) => Math.abs(x - cx) < 12)) {
      g.box(x, floor - 4, c - 2, x + 3, floor - 2, c - 1, timberMat);
    }
    g.box(x, plate - 5, d + 1, x + 2, plate - 3, d + 2, timberMat);
    if (!chimneyXs.some((cx) => Math.abs(x - cx) < 12)) {
      g.box(x, plate - 5, c - 2, x + 2, plate - 3, c - 1, timberMat);
    }
  }
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a - 2, floor - 4, z, a - 1, floor - 2, z + 3, timberMat);
    g.box(b + 1, floor - 4, z, b + 2, floor - 2, z + 3, timberMat);
    // East & West gable/eave purlin corbels
    g.box(a - 4, plate - 3, z, a - 1, plate - 1, z + 2, timberMat);
    g.box(b + 1, plate - 3, z, b + 4, plate - 1, z + 2, timberMat);
  }

  // 3. Rear (-Z) battered masonry pilaster buttresses & service cellar bulkhead
  for (const bx of [a + 14, mid, b - 14]) {
    if (chimneyXs.some((cx) => Math.abs(bx - cx) < 16)) continue;
    if (downspoutX != null && Math.abs(bx - downspoutX) < 10) continue;
    stampW02Plinth(g, bx - 3, c - 4, bx + 3, c - 1, plinthMat, groundTileMat);
    g.box(bx - 2, W02_GRADE, c - 3, bx + 2, floor - 3, c - 1, plinthMat);
    g.box(bx - 1, floor - 2, c - 2, bx + 1, plate - 4, c - 1, timberMat);
  }

  // 4. Front (+Z) flanking portal stone buttress spurs
  if (!skipFrontButtress) {
    for (const s of [-1, 1]) {
      const fx = mid + s * 22;
      stampW02Plinth(g, fx - 2, d + 1, fx + 2, d + 4, plinthMat, groundTileMat);
      g.box(fx - 2, W02_GRADE, d + 1, fx + 2, W02_GRADE + 18, d + 3, plinthMat);
    }
  }

  // 5. West (-X) & East (+X) battered stone pilasters between window bays
  const czMid = Math.floor((c + d) / 2);
  if (!skipWestButtress) {
    for (const bz of [c + 12, czMid, d - 12]) {
      stampW02Plinth(g, a - 4, bz - 2, a - 1, bz + 2, plinthMat, groundTileMat);
      g.box(a - 3, W02_GRADE, bz - 2, a - 1, floor - 3, bz + 2, plinthMat);
    }
  }
  if (!skipEastButtress) {
    for (const bz of [c + 12, czMid, d - 12]) {
      stampW02Plinth(g, b + 1, bz - 2, b + 4, bz + 2, plinthMat, groundTileMat);
      g.box(b + 1, W02_GRADE, bz - 2, b + 3, floor - 3, bz + 2, plinthMat);
    }
  }

  // 6. Rear (-Z) rainwater collector hopper & downspout
  if (downspoutX != null) {
    stampW07RearDownspout(g, downspoutX, c, plate, metalMat, plinthMat, groundTileMat);
  }
}

// ============================================================================
// 1. c1_prem_bridgehead_stone_general_shop (桥头青石临街百货铺) — W02 [P1] hall=true
// ============================================================================
export function buildBridgeheadStoneGeneralShop(id, ctx = {}) {
  const a = 12;
  const b = 182; // 170 -> inner 10.0625m
  const c = 16;
  const d = 154; // 138 -> inner 8.0625m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 106;
  const g = grid(224, 172, 178, PREM_VS);

  const bluestone = paint('ashlar', 0x5d6470);
  const creamPlaster = paint('plaster', 0xe2dac8);
  const oak = paint('timber', 0x5c3e28);
  const plank = paint('timber', 0xa67c52);
  const flagstone = paint('tile', 0x7b756b);
  const slateRoof = paint('tile', 0x455061);
  const shutter = paint('timber', 0x365445);
  const iron = paint('metal', 0x2d3038);
  const brass = paint('metal', 0xd9a84a);
  const terracotta = paint('tile', 0x963b30);
  const glaze = paint('glaze', 0xd9b36c);

  const windowOpts = { showcase1F: true, skipEast1F: true, chimneyXs: [mid + 26] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: creamPlaster,
    plinthMat: bluestone,
    timberMat: oak,
    plankMat: plank,
    groundTileMat: flagstone,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: slateRoof,
    roofOpts: { rise: 32, hip: false, kick: 2, sag: 0, over: 5 },
    paneMat: glaze,
    throughGlass: false,
    windowOpts,
  });

  // Asymmetric East L-wing covered merchant loading porch with recessed paneled oak door
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 64, 1, oak, plank, iron);
  stampW02Plinth(g, b + 1, c + 40, b + 24, d - 22, bluestone, flagstone);
  for (const z of [c + 42, d - 25]) {
    g.box(b + 20, W02_GRADE, z, b + 23, W02_GRADE + 40, z + 3, oak);
  }
  g.box(b + 19, W02_GRADE + 38, c + 40, b + 23, W02_GRADE + 41, d - 22, oak);
  for (let j = 0; j <= 25; j += 1) {
    const ry = W02_GRADE + 50 - Math.floor(j * 0.4);
    g.box(b + 1 + j, ry, c + 38, b + 1 + j, ry + 1, d - 20, slateRoof);
  }

  // Asymmetric West street display plinth & timber counter ledge
  stampW02Plinth(g, a + 8, d + 1, a + 38, d + 8, bluestone, flagstone);
  g.box(a + 10, W02_GRADE, d + 2, a + 36, W02_GRADE + 7, d + 7, oak);

  g.box(mid + 21, W02_GRADE + 25, d + 6, mid + 21, W02_GRADE + 31, d + 11, brass, 'metal_trim');
  stampW02Chimney(g, mid + 26, c, 163, bluestone, flagstone, terracotta);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, flagstone);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 44, 22, 11, slateRoof, oak);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '百货柜堂与杂粮货架间',
    roomB: '掌柜账房与干货阁楼',
    zoneA: [mid + 34, c + 52],
    zoneB: [mid + 32, c + 52],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 2. c1_prem_canal_hearth_two_story_tavern (运河暖炉双层风情酒馆) — W02 [P1+G+C] hall=true
// ============================================================================
export function buildCanalHearthTwoStoryTavern(id, ctx = {}) {
  const a = 22;
  const b = 194; // 172 -> inner 10.1875m
  const c = 17;
  const d = 155; // 138 -> inner 8.0625m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 108;
  const g = grid(218, 178, 188, PREM_VS);

  const canalStone = paint('ashlar', 0x58606b);
  const warmStucco = paint('plaster', 0xdfd3be);
  const darkOak = paint('timber', 0x4b311f);
  const alePlank = paint('timber', 0x9c6e44);
  const cobble = paint('tile', 0x6e685f);
  const russetTile = paint('tile', 0x783c2e);
  const shutter = paint('timber', 0x6e2b25);
  const iron = paint('metal', 0x2a2d33);
  const brass = paint('metal', 0xe0aa43);

  const windowOpts = {
    skipWest1F: true,
    skipFront2FEast: true,
    chimneyXs: [a + 32, b - 34],
  };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: canalStone,
    upperWallMat: warmStucco,
    plinthMat: canalStone,
    timberMat: darkOak,
    plankMat: alePlank,
    groundTileMat: cobble,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: russetTile,
    roofOpts: { rise: 34, hip: false, kick: 2, sag: 0, over: 5 },
    throughGlass: true, // G: Real cut-through openings for runtime glassPanes!
    windowOpts,
  });

  // Asymmetric 2F Jettied riverside drinking gallery on East Front + paneled balcony door
  const balDoorX = mid + 28;
  stampW02PaneledFrontDoor(g, balDoorX, core.floor + 1, d, darkOak, alePlank, brass);
  stampW02JettiedBalcony(g, mid + 2, b - 6, d, core.floor, 13, alePlank, darkOak, alePlank);

  // C1 Support: Structural timber awning batten & wrought-iron stay arms over West 1F taproom bay
  g.box(a + 14, W02_GRADE + 38, d + 1, mid - 18, W02_GRADE + 39, d + 2, darkOak);
  for (const ax of [a + 15, mid - 19]) {
    g.box(ax, W02_GRADE + 33, d + 1, ax + 1, W02_GRADE + 38, d + 8, iron, 'metal_trim');
  }
  // C2 Support: Projecting iron tavern-pennant crossbar on 2F East gallery corner
  g.box(b - 19, core.floor + 33, d + 13, b - 7, core.floor + 34, d + 14, iron, 'metal_trim');
  g.box(b - 8, core.floor + 13, d + 12, b - 7, core.floor + 34, d + 13, darkOak);

  // Asymmetric West covered cellar ale-cask porch (x = 4 .. a-1)
  stampW02Plinth(g, 4, c + 34, a - 1, d - 28, canalStone, cobble);
  for (const z of [c + 36, d - 31]) {
    g.box(5, W02_GRADE, z, 8, W02_GRADE + 38, z + 3, darkOak);
  }
  g.box(5, W02_GRADE + 36, c + 34, 8, W02_GRADE + 39, d - 28, darkOak);
  for (let j = 0; j <= 18; j += 1) {
    const ry = W02_GRADE + 46 - Math.floor(j * 0.45);
    g.box(a - 1 - j, ry, c + 32, a - 1 - j, ry + 1, d - 26, russetTile);
  }

  stampW02Chimney(g, a + 32, c, 170, canalStone, cobble, russetTile);
  stampW02Chimney(g, b - 34, c, 159, canalStone, cobble, russetTile);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, cobble);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 19, 9, russetTile, darkOak);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '暖炉吧台酒堂与食客雅座',
    roomB: '二层运河观景客舍',
    zoneA: [mid + 38, c + 58],
    zoneB: [mid + 30, c + 32],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 3. c1_prem_copperanvil_blast_smithy_workshop (铜砧高炉铁匠锻造工坊) — W02 [P1] hall=true
// ============================================================================
export function buildCopperanvilBlastSmithyWorkshop(id, ctx = {}) {
  const a = 12;
  const b = 182; // 170 -> inner 10.0625m
  const c = 17;
  const d = 155; // 138 -> inner 8.0625m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 106;
  const g = grid(238, 184, 180, PREM_VS);

  const basalt = paint('ashlar', 0x3b3f47);
  const sootBrick = paint('ashlar', 0x5c4740);
  const charredOak = paint('timber', 0x38281d);
  const heavyPlank = paint('timber', 0x78563a);
  const slagTile = paint('tile', 0x474a52);
  const ironRoof = paint('tile', 0x323842);
  const bronze = paint('metal', 0xb87a3d);
  const darkIron = paint('metal', 0x25282e);
  const forgeGlaze = paint('glaze', 0xd67c2c);

  const windowOpts = { skipEast1F: true };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: sootBrick,
    plinthMat: basalt,
    timberMat: charredOak,
    plankMat: heavyPlank,
    groundTileMat: slagTile,
    shutterMat: darkIron,
    ironMat: darkIron,
    brassMat: bronze,
    roofCoverMat: ironRoof,
    roofOpts: { rise: 30, hip: false, kick: 0, sag: 0, over: 5 },
    paneMat: forgeGlaze,
    throughGlass: false,
    windowOpts,
  });

  // Massive East Blast-Furnace Smelter Stack & Wide Quench Yard (x = b+1 .. b+42, rising to y = 175)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 88, 1, charredOak, heavyPlank, darkIron);
  stampW02Plinth(g, b + 1, c + 18, b + 42, d - 22, basalt, slagTile);

  g.box(b + 1, W02_GRADE, c + 20, b + 32, W02_GRADE + 62, c + 70, basalt);
  g.box(b + 4, W02_GRADE + 2, c + 24, b + 28, W02_GRADE + 60, c + 66, W02_BURIED_CORE);
  g.box(b + 1, W02_GRADE + 63, c + 20, b + 32, W02_GRADE + 64, c + 70, slagTile);

  g.box(b + 6, W02_GRADE + 65, c + 26, b + 27, W02_GRADE + 114, c + 64, basalt);
  g.box(b + 9, W02_GRADE + 66, c + 30, b + 24, W02_GRADE + 112, c + 60, W02_BURIED_CORE);
  g.box(b + 6, W02_GRADE + 115, c + 26, b + 27, W02_GRADE + 116, c + 64, slagTile);

  g.box(b + 10, W02_GRADE + 117, c + 32, b + 23, 172, c + 58, sootBrick);
  g.box(b + 8, 173, c + 30, b + 25, 175, c + 60, bronze, 'metal_trim');
  g.box(b + 12, 175, c + 35, b + 21, 175, c + 55, 0xff6a14, 'emissive_coal');

  for (const y of [W02_GRADE + 24, W02_GRADE + 50, W02_GRADE + 92, 148]) {
    g.box(b + 5, y, c + 25, b + 28, y + 2, c + 65, darkIron, 'metal_trim');
  }
  g.box(b + 11, W02_GRADE + 6, c + 69, b + 23, W02_GRADE + 18, c + 71, 0xff731c, 'emissive_coal');

  for (const z of [c + 78, d - 25]) {
    g.box(b + 37, W02_GRADE, z, b + 40, W02_GRADE + 38, z + 3, charredOak);
  }
  for (let j = 0; j <= 41; j += 1) {
    const ry = W02_GRADE + 48 - Math.floor(j * 0.25);
    g.box(b + 1 + j, ry, c + 74, b + 1 + j, ry + 1, d - 20, ironRoof);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, slagTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 21, 10, ironRoof, charredOak);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '高炉锻铁堂与淬火铁砧间',
    roomB: '铸甲图样室与锭材库',
    zoneA: [mid + 34, c + 92],
    zoneB: [mid + 32, c + 54],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 4. c1_prem_mistfen_skylight_apothecary_lab (雾沼采光百草炼金药房) — W07 [P1] hall=false
// ============================================================================
export function buildMistfenSkylightApothecaryLab(id, ctx = {}) {
  const a = 28;
  const b = 166; // 138 -> inner 8.0625m (>= 7.5m)
  const c = 16;
  const d = 142; // 126 -> inner 7.3125m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 106;
  const g = grid(196, 174, 170, PREM_VS);

  const mossSlate = paint('ashlar', 0x4b5c52);
  const fenPlaster = paint('plaster', 0xcfd6c5);
  const bogCypress = paint('timber', 0x3f4d3b);
  const plank = paint('timber', 0x8d8263);
  const fenTile = paint('tile', 0x627060);
  const fenShingle = paint('thatch', 0x3b5748);
  const shutter = paint('timber', 0x2d5947);
  const iron = paint('metal', 0x26332e);
  const copper = paint('metal', 0xba7d49);
  const mossSilk = paint('silk', 0x3d7a54);
  const fenGlass = paint('glaze', 0x7be0b3);
  const violetBloom = paint('glaze', 0x9b63cf);

  const windowOpts = { skipWest1F: true, chimneyXs: [a + 26] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'right',
    wallMat: fenPlaster,
    plinthMat: mossSlate,
    timberMat: bogCypress,
    plankMat: plank,
    groundTileMat: fenTile,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: copper,
    roofCoverMat: fenShingle,
    roofOpts: { rise: 34, hip: true, kick: 4, sag: 0, over: 5 },
    paneMat: fenGlass,
    throughGlass: false,
    windowOpts,
  });

  // Raised Glazed Clerestory Skylight Monitor crowning the hipped roof (solid core -> lean shell!)
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 24, 130, cz - 16, mid + 24, 152, cz + 16, bogCypress);
  g.box(mid - 21, 131, cz - 13, mid + 21, 150, cz + 13, W02_BURIED_CORE);
  for (let x = mid - 20; x <= mid + 16; x += 9) {
    g.box(x, 135, cz - 16, x + 5, 148, cz - 15, fenGlass);
    g.box(x, 135, cz + 15, x + 5, 148, cz + 16, fenGlass);
  }
  for (let z = cz - 11; z <= cz + 6; z += 9) {
    g.box(mid - 24, 135, z, mid - 23, 148, z + 5, fenGlass);
    g.box(mid + 23, 135, z, mid + 24, 148, z + 5, fenGlass);
  }
  for (let z = cz - 18; z <= cz + 18; z += 1) {
    const ry = 153 + Math.round(9 * (1 - Math.abs(z - cz) / 19));
    g.box(mid - 27, 152, z, mid + 27, ry, z, fenShingle);
  }

  // Asymmetric West stilted bog-herb drying porch & recessed side door (x = 4 .. a-1, z = c+28 .. d-24 -> plan < 0.88!)
  stampW02PaneledSideDoor(g, a, W02_GRADE, c + 60, -1, bogCypress, plank, copper);
  stampW02Plinth(g, 4, c + 28, a - 1, d - 24, mossSlate, fenTile);
  for (const z of [c + 30, c + 62, d - 27]) {
    g.box(5, W02_GRADE, z, 8, W02_GRADE + 38, z + 3, bogCypress);
  }
  g.box(5, W02_GRADE + 36, c + 28, 8, W02_GRADE + 39, d - 24, bogCypress);
  for (let j = 0; j <= 24; j += 1) {
    const ry = W02_GRADE + 48 - Math.floor(j * 0.42);
    g.box(a - 1 - j, ry, c + 26, a - 1 - j, ry + 1, d - 22, fenShingle);
  }
  for (let k = 0; k < 3; k += 1) {
    const hz = c + 40 + k * 18;
    g.box(8, W02_GRADE + 33, hz, a - 1, W02_GRADE + 34, hz + 1, bogCypress);
    g.box(14, W02_GRADE + 25, hz - 1, 18, W02_GRADE + 32, hz + 2, k % 2 ? violetBloom : mossSilk);
  }

  // Asymmetric East Front herb-mortar apothecary display plinth
  stampW02Plinth(g, mid + 24, d + 1, b - 8, d + 9, mossSlate, fenTile);
  g.box(mid + 26, W02_GRADE, d + 2, b - 10, W02_GRADE + 8, d + 8, bogCypress);

  stampW02Chimney(g, a + 26, c, 160, mossSlate, fenTile, copper);
  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: mossSlate,
    timberMat: bogCypress,
    groundTileMat: fenTile,
    metalMat: copper,
    downspoutX: b - 22,
    chimneyXs: [a + 26],
    skipWestButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, fenTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, fenShingle, bogCypress);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '曲颈蒸馏药室与百草柜',
    roomB: '采光天窗晒药阁',
    zoneA: [a + 26, c + 50],
    zoneB: [a + 24, c + 44],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 5. c1_prem_sunmeadow_walled_courtyard_cottage (晴野青砖合院静居小筑) — W07 [P1] hall=false
// ============================================================================
export function buildSunmeadowWalledCourtyardCottage(id, ctx = {}) {
  const a = 14;
  const b = 150; // 136 -> inner 7.9375m (>= 7.5m)
  const c = 15;
  const d = 131; // 116 -> inner 6.6875m (120..131 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(176, 162, 178, PREM_VS);

  const blueBrick = paint('ashlar', 0x626b75);
  const warmLime = paint('plaster', 0xebe3d3);
  const chestnut = paint('timber', 0x63432b);
  const floorWood = paint('timber', 0xab8257);
  const courtyardTile = paint('tile', 0x8a8275);
  const terracotta = paint('tile', 0x8c4c3a);
  const shutter = paint('timber', 0x4b6e53);
  const iron = paint('metal', 0x333840);
  const brass = paint('metal', 0xd6a64b);
  const blossom = paint('glaze', 0xe87a64);
  const foliage = paint('silk', 0x487a42);
  const warmPane = paint('glaze', 0xe3c384);

  const windowOpts = { chimneyXs: [b - 24] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: warmLime,
    plinthMat: blueBrick,
    timberMat: chestnut,
    plankMat: floorWood,
    groundTileMat: courtyardTile,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: terracotta,
    roofOpts: { rise: 34, hip: true, kick: 4, sag: 0, over: 5 },
    paneMat: warmPane,
    throughGlass: false,
    windowOpts,
  });

  // Stepped Asymmetric Front Blue-Brick Walled Garden Courtyard (West setback a+8..mid-19, East court mid+19..b+8 -> plan <= 0.88!)
  stampW02Plinth(g, a + 8, d + 1, b + 8, d + 34, blueBrick, courtyardTile);
  // West low garden wall (z = d+1 .. d+34 at x = a+8..a+11) + East extended garden wall (x = b+5..b+8)
  g.box(a + 8, W02_GRADE, d + 1, a + 11, W02_GRADE + 18, d + 34, blueBrick);
  g.box(a + 7, W02_GRADE + 19, d + 1, a + 12, W02_GRADE + 21, d + 35, terracotta);
  g.box(b + 5, W02_GRADE, d + 1, b + 8, W02_GRADE + 18, d + 34, blueBrick);
  g.box(b + 4, W02_GRADE + 19, d + 1, b + 9, W02_GRADE + 21, d + 35, terracotta);
  // Split front courtyard screen walls outside mid +/- 18 (doorway axis 100% unobstructed!)
  g.box(a + 8, W02_GRADE, d + 31, mid - 19, W02_GRADE + 18, d + 34, blueBrick);
  g.box(a + 7, W02_GRADE + 19, d + 30, mid - 18, W02_GRADE + 21, d + 35, terracotta);
  g.box(mid + 19, W02_GRADE, d + 31, b + 8, W02_GRADE + 18, d + 34, blueBrick);
  g.box(mid + 18, W02_GRADE + 19, d + 30, b + 9, W02_GRADE + 21, d + 35, terracotta);
  // Overhead tiled garden gatehouse portal at z = d+31..d+34
  for (const s of [-19, 19]) {
    g.box(mid + s - 1, W02_GRADE, d + 31, mid + s + 1, W02_GRADE + 42, d + 34, chestnut);
  }
  g.box(mid - 22, W02_GRADE + 41, d + 29, mid + 22, W02_GRADE + 45, d + 36, terracotta);

  // Courtyard stone wellhead & raised flowerbed
  g.box(b - 22, W02_GRADE, d + 13, b - 10, W02_GRADE + 10, d + 25, blueBrick);
  g.box(a + 14, W02_GRADE, d + 12, a + 32, W02_GRADE + 6, d + 26, chestnut);
  g.box(a + 16, W02_GRADE + 6, d + 14, a + 30, W02_GRADE + 9, d + 24, foliage);
  g.box(a + 19, W02_GRADE + 9, d + 17, a + 27, W02_GRADE + 11, d + 21, blossom);

  stampW02Chimney(g, b - 24, c, 154, blueBrick, courtyardTile, terracotta);
  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: blueBrick,
    timberMat: chestnut,
    groundTileMat: courtyardTile,
    metalMat: iron,
    downspoutX: a + 22,
    chimneyXs: [b - 24],
    skipFrontButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, courtyardTile);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '晴野合院起居茶堂',
    roomB: '静居卧房与织布书阁',
    zoneA: [mid + 26, c + 49],
    zoneB: [mid + 26, c + 32],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 6. c1_prem_greyharbor_teak_fish_warehouse (灰港柚木海产盐藏大货仓) — W02 [P1] hall=false
// ============================================================================
export function buildGreyharborTeakFishWarehouse(id, ctx = {}) {
  const a = 14;
  const b = 166; // 152 -> inner 8.9375m
  const c = 16;
  const d = 142; // 126 -> inner 7.3125m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(214, 162, 174, PREM_VS);

  const quayGranite = paint('ashlar', 0x4a525c);
  const oiledTeak = paint('timber', 0x6e4b30);
  const tarredBeam = paint('timber', 0x36271c);
  const saltPlank = paint('timber', 0x997553);
  const quayFlag = paint('tile', 0x636b73);
  const harborSlate = paint('tile', 0x3b4d5e);
  const seaShutter = paint('timber', 0x2f5466);
  const iron = paint('metal', 0x272c33);
  const brass = paint('metal', 0xd19c3e);
  const saltCrystal = paint('plaster', 0xebeef2);
  const seaGlass = paint('glaze', 0x7db3c4);

  const windowOpts = { skipEast1F: true };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: oiledTeak,
    plinthMat: quayGranite,
    timberMat: tarredBeam,
    plankMat: saltPlank,
    groundTileMat: quayFlag,
    shutterMat: seaShutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: harborSlate,
    roofOpts: { rise: 34, hip: false, kick: 0, sag: 0, over: 5 },
    paneMat: seaGlass,
    throughGlass: false,
    windowOpts,
  });

  // 2F Harbor Cargo Lucarne Hood & Projecting Timber Hoist Jib-Beam over East Front Quay
  const hoistX = mid + 34;
  g.box(hoistX - 10, plate + 1, d - 16, hoistX + 10, plate + 18, d + 2, oiledTeak);
  for (let z = d - 18; z <= d + 5; z += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const ry = plate + 24 - Math.floor(Math.abs(dx) * 0.5);
      g.box(hoistX + dx, ry - 1, z, hoistX + dx, ry, z, harborSlate);
    }
  }
  g.box(hoistX - 2, plate + 13, d - 6, hoistX + 2, plate + 16, d + 16, tarredBeam);
  stampW02Plinth(g, hoistX - 9, d + 1, hoistX + 9, d + 17, quayGranite, quayFlag);
  g.box(hoistX, W02_GRADE + 18, d + 13, hoistX, plate + 12, d + 13, iron, 'metal_trim');
  g.box(hoistX - 5, W02_GRADE + 4, d + 8, hoistX + 5, W02_GRADE + 17, d + 17, saltPlank);
  g.box(hoistX - 5, W02_GRADE, d + 10, hoistX + 5, W02_GRADE + 4, d + 15, tarredBeam);

  // Asymmetric Recessed East salt-curing annex (x = b+1 .. b+30, z = c+32 .. d-26 -> plan < 0.85!)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 58, 1, tarredBeam, saltPlank, iron);
  stampW02Plinth(g, b + 1, c + 32, b + 30, d - 26, quayGranite, quayFlag);
  for (const z of [c + 34, d - 29]) {
    g.box(b + 26, W02_GRADE, z, b + 29, W02_GRADE + 40, z + 3, tarredBeam);
  }
  g.box(b + 25, W02_GRADE + 38, c + 32, b + 29, W02_GRADE + 41, d - 26, tarredBeam);
  for (let j = 0; j <= 31; j += 1) {
    const ry = W02_GRADE + 50 - Math.floor(j * 0.36);
    g.box(b + 1 + j, ry, c + 30, b + 1 + j, ry + 1, d - 24, harborSlate);
  }
  g.box(b + 7, W02_GRADE, c + 42, b + 23, W02_GRADE + 10, c + 66, quayGranite);
  g.box(b + 9, W02_GRADE + 9, c + 44, b + 21, W02_GRADE + 12, c + 64, saltCrystal);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, quayFlag);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, harborSlate, tarredBeam);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '柚木盐藏鱼仓与过磅台',
    roomB: '二层吊装缆网货阁',
    zoneA: [mid + 30, c + 84],
    zoneB: [mid + 28, c + 32],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 7. c1_prem_royal_road_coaching_inn_yard (王家大道马厩四合驿栈) — W02 [P0+G] hall=true
// ============================================================================
export function buildRoyalRoadCoachingInnYard(id, ctx = {}) {
  const a = 12;
  const b = 188; // 176 -> inner 10.4375m
  const c = 15;
  const d = 155; // 140 -> inner 8.1875m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 17;
  const plate = 111;
  const g = grid(238, 174, 184, PREM_VS);

  const sandstone = paint('ashlar', 0x87755f);
  const ochrePlaster = paint('plaster', 0xe3cfad);
  const postOak = paint('timber', 0x543823);
  const innPlank = paint('timber', 0xa6794e);
  const yardCobble = paint('tile', 0x786e60);
  const innRoof = paint('tile', 0x6e4335);
  const shutter = paint('timber', 0x3a5743);
  const iron = paint('metal', 0x2b2e33);
  const brass = paint('metal', 0xdea945);
  const hayGold = paint('thatch', 0xd4aa50);

  const windowOpts = { skipEast1F: true, chimneyXs: [mid + 30] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: ochrePlaster,
    plinthMat: sandstone,
    timberMat: postOak,
    plankMat: innPlank,
    groundTileMat: yardCobble,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: innRoof,
    roofOpts: { rise: 32, hip: false, kick: 2, sag: 0, over: 5 },
    throughGlass: true, // G: Real cut-through openings for runtime glassPanes!
    windowOpts,
  });

  // East Covered Coaching-Horse Stable Wing & Hay Arcade (x = b+1 .. b+36, closed oak stable door)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 66, 1, postOak, innPlank, iron);
  stampW02Plinth(g, b + 1, c + 28, b + 36, d - 20, sandstone, yardCobble);
  for (const z of [c + 30, c + 76, d - 23]) {
    g.box(b + 32, W02_GRADE, z, b + 35, W02_GRADE + 42, z + 3, postOak);
    g.box(b + 1, W02_GRADE, z, b + 31, W02_GRADE + 16, z + 2, innPlank);
  }
  g.box(b + 31, W02_GRADE + 40, c + 28, b + 35, W02_GRADE + 43, d - 20, postOak);
  for (let j = 0; j <= 37; j += 1) {
    const ry = W02_GRADE + 54 - Math.floor(j * 0.36);
    g.box(b + 1 + j, ry, c + 26, b + 1 + j, ry + 1, d - 18, innRoof);
  }
  g.box(b + 10, W02_GRADE, c + 86, b + 26, W02_GRADE + 11, c + 106, hayGold);

  stampW02Chimney(g, mid + 30, c, 166, sandstone, yardCobble, innRoof);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, yardCobble);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 44, 24, 11, innRoof, postOak);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '驿栈大堂与行商餐席',
    roomB: '二层行旅通铺客舍',
    zoneA: [mid + 38, c + 96],
    zoneB: [mid + 30, c + 36],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 8. c1_prem_karst_wharf_subterranean_post (暗河石阶矿灯商贸栈房) — W07 [P1] hall=false
// ============================================================================
export function buildKarstWharfSubterraneanPost(id, ctx = {}) {
  const a = 14;
  const b = 166; // 152 -> inner 8.9375m
  const c = 15;
  const d = 131; // 116 -> inner 6.6875m (120..131 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(218, 164, 158, PREM_VS);

  const karstRock = paint('ashlar', 0x454b54);
  const dampAshlar = paint('ashlar', 0x5c646e);
  const ironwood = paint('timber', 0x3b312a);
  const wharfPlank = paint('timber', 0x7d654d);
  const karstFlag = paint('tile', 0x505861);
  const cavernSlate = paint('tile', 0x36404a);
  const bronze = paint('metal', 0xc49245);
  const darkIron = paint('metal', 0x262a30);
  const amberPane = paint('glaze', 0xd9a248);

  const windowOpts = { skipEast1F: true, chimneyXs: [a + 28] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: dampAshlar,
    plinthMat: karstRock,
    timberMat: ironwood,
    plankMat: wharfPlank,
    groundTileMat: karstFlag,
    shutterMat: darkIron,
    ironMat: darkIron,
    brassMat: bronze,
    roofCoverMat: cavernSlate,
    roofOpts: { rise: 28, hip: true, kick: 0, sag: 0, over: 5 },
    paneMat: amberPane,
    throughGlass: false,
    windowOpts,
  });

  // Rooftop Subterranean Brass Miner-Beacon Lantern Cupola (y = 130 .. 154)
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 10, 130, cz - 10, mid + 10, 140, cz + 10, bronze, 'metal_trim');
  g.box(mid - 7, 136, cz - 10, mid + 7, 144, cz + 10, 0xffbf47, 'emissive_lamp');
  g.box(mid - 12, 145, cz - 12, mid + 12, 148, cz + 12, cavernSlate);
  g.box(mid - 3, 149, cz - 3, mid + 3, 154, cz + 3, bronze, 'metal_trim');

  // East Recessed Stepped Karst Subterranean Wharf Pier & Miner-Lamp Davit (x = b+1 .. b+38, z = c+24 .. d-18 -> plan < 0.86!)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 56, 1, ironwood, wharfPlank, darkIron);
  stampW02Plinth(g, b + 1, c + 24, b + 38, d - 18, karstRock, karstFlag);
  g.box(b + 1, W02_GRADE, c + 26, b + 26, W02_GRADE + 4, d - 20, wharfPlank);
  for (const z of [c + 28, d - 22]) {
    g.box(b + 31, W02_GRADE, z - 2, b + 36, W02_GRADE + 10, z + 2, darkIron, 'metal_trim');
  }
  g.box(b + 20, W02_GRADE + 4, d - 28, b + 23, W02_GRADE + 44, d - 25, ironwood);
  g.box(b + 20, W02_GRADE + 42, d - 28, b + 33, W02_GRADE + 44, d - 25, ironwood);
  g.box(b + 29, W02_GRADE + 32, d - 29, b + 33, W02_GRADE + 39, d - 24, 0xffbf47, 'emissive_lamp');
  g.box(b + 31, W02_GRADE + 39, d - 27, b + 31, W02_GRADE + 42, d - 26, darkIron, 'metal_trim');

  // Rear subterranean air-vent flue chimney + 4-facade karst buttresses & downspout
  stampW02Chimney(g, a + 28, c, 148, karstRock, karstFlag, bronze);
  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: karstRock,
    timberMat: ironwood,
    groundTileMat: karstFlag,
    metalMat: darkIron,
    downspoutX: b - 24,
    chimneyXs: [a + 28],
    skipEastButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, karstFlag);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, cavernSlate, ironwood);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '暗河矿灯货栈与验矿柜',
    roomB: '二层地脉海图室',
    zoneA: [mid + 32, c + 59],
    zoneB: [mid + 30, c + 47],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 9. c1_prem_emeraldbough_silk_florist_pavilion (翠环曲木花艺锦衣雅轩) — W02 [P1+C] hall=false
// ============================================================================
export function buildEmeraldboughSilkFloristPavilion(id, ctx = {}) {
  const a = 26;
  const b = 172; // 146 -> inner 8.5625m
  const c = 16;
  const d = 142; // 126 -> inner 7.3125m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(196, 178, 168, PREM_VS);

  const mossAshlar = paint('ashlar', 0x677564);
  const ivoryLime = paint('plaster', 0xf0eadb);
  const bentwood = paint('timber', 0x735334);
  const honeyPlank = paint('timber', 0xba9363);
  const jadeTile = paint('tile', 0x879982);
  const celadonRoof = paint('tile', 0x2f755e);
  const shutter = paint('timber', 0x367358);
  const bronze = paint('metal', 0xdba84b);
  const jadeFoliage = paint('silk', 0x3b8f6e);
  const roseBloom = paint('glaze', 0xd65678);
  const aquaGlass = paint('glaze', 0x8ccfc4);

  const windowOpts = { showcase1F: true, skipWest1F: true };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'right',
    wallMat: ivoryLime,
    plinthMat: mossAshlar,
    timberMat: bentwood,
    plankMat: honeyPlank,
    groundTileMat: jadeTile,
    shutterMat: shutter,
    ironMat: bronze,
    brassMat: bronze,
    roofCoverMat: celadonRoof,
    roofOpts: { rise: 34, hip: true, kick: 5, sag: 0, over: 5 },
    paneMat: aquaGlass,
    throughGlass: false,
    windowOpts,
  });

  const cz = Math.floor((c + d) / 2);
  g.box(mid - 5, 141, cz - 5, mid + 5, 149, cz + 5, celadonRoof);
  g.box(mid - 3, 150, cz - 3, mid + 3, 159, cz + 3, bronze, 'metal_trim');
  g.box(mid - 1, 160, cz - 1, mid + 1, 168, cz + 1, bronze, 'metal_trim');

  stampW02Plinth(g, 6, c + 24, a - 1, d - 18, mossAshlar, jadeTile);
  for (const z of [c + 26, c + 64, d - 21]) {
    g.box(7, W02_GRADE, z, 10, W02_GRADE + 38, z + 3, bentwood);
    g.box(10, W02_GRADE + 36, z, a - 1, W02_GRADE + 38, z + 2, bentwood);
  }
  for (let x = 8; x < a; x += 6) {
    g.box(x, W02_GRADE + 38, c + 24, x + 2, W02_GRADE + 40, d - 18, bentwood);
  }
  g.box(11, W02_GRADE + 40, c + 36, 21, W02_GRADE + 42, d - 30, jadeFoliage);
  g.box(13, W02_GRADE + 42, c + 44, 19, W02_GRADE + 43, d - 38, roseBloom);

  // C1..C3 Supports
  g.box(mid - 22, W02_GRADE + 43, d + 1, mid + 22, W02_GRADE + 44, d + 3, bentwood);
  for (const s of [-1, 1]) {
    const px = mid + s * 22;
    g.box(px - 1, W02_GRADE + 37, d + 1, px + 1, W02_GRADE + 43, d + 10, bronze, 'metal_trim');
  }
  g.box(9, W02_GRADE + 36, d - 18, 22, W02_GRADE + 37, d - 17, bronze, 'metal_trim');
  g.box(b - 20, core.floor + 28, d + 1, b - 18, core.floor + 29, d + 9, bronze, 'metal_trim');
  g.box(b - 25, core.floor + 28, d + 8, b - 13, core.floor + 29, d + 9, bronze, 'metal_trim');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, jadeTile);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '曲木花艺岛台与锦缎厅',
    roomB: '二层裁衣试装雅阁',
    zoneA: [a + 32, c + 56],
    zoneB: [a + 32, c + 34],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 10. c1_prem_ironthorn_fur_armory_trading_hall (铁荆厚松木皮毛军械商行) — W02 [P1] hall=true
// ============================================================================
export function buildIronthornFurArmoryTradingHall(id, ctx = {}) {
  const a = 30;
  const b = 202; // 172 -> inner 10.1875m
  const c = 16;
  const d = 154; // 138 -> inner 8.0625m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 106;
  const g = grid(224, 160, 182, PREM_VS);

  const frostGranite = paint('ashlar', 0x43474d);
  const pineLog = paint('timber', 0x8a694c);
  const darkLarch = paint('timber', 0x3d2c1f);
  const pinePlank = paint('timber', 0x7a5c42);
  const slateFlag = paint('tile', 0x52565e);
  const ironSlate = paint('tile', 0x363c45);
  const iron = paint('metal', 0x26292e);
  const steel = paint('metal', 0xa6b0bd);
  const amberGlaze = paint('glaze', 0xd6a65c);

  const windowOpts = { skipWest1F: true, chimneyXs: [a + 34] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'right',
    wallMat: pineLog,
    plinthMat: frostGranite,
    timberMat: darkLarch,
    plankMat: pinePlank,
    groundTileMat: slateFlag,
    shutterMat: darkLarch,
    ironMat: iron,
    brassMat: steel,
    roofCoverMat: ironSlate,
    roofOpts: { rise: 30, hip: false, kick: 0, sag: 0, over: 5 },
    paneMat: amberGlaze,
    throughGlass: false,
    windowOpts,
  });

  // Northern Ridge Crest & Iron Shield Gable Emblem (compact Y = 148, well separated from bridgehead Y = 164!)
  const cz = Math.floor((c + d) / 2);
  g.box(a - 5, 138, cz - 2, b + 5, 140, cz + 2, darkLarch);
  for (let x = a + 4; x <= b - 4; x += 24) {
    g.box(x, 141, cz - 1, x + 2, 146, cz + 1, iron, 'metal_trim');
  }
  g.box(mid - 6, W02_GRADE + 52, d + 1, mid + 6, W02_GRADE + 64, d + 3, steel, 'metal_trim');
  g.box(mid - 2, W02_GRADE + 50, d + 3, mid + 2, W02_GRADE + 66, d + 4, iron, 'metal_trim');

  // Deeply Recessed Asymmetric West Frontier Pelt Loggia (x = 2 .. a-1, z = c+40 .. d-34 -> plan < 0.85!)
  stampW02Plinth(g, 2, c + 40, a - 1, d - 34, frostGranite, slateFlag);
  for (const z of [c + 42, d - 37]) {
    g.box(3, W02_GRADE, z, 7, W02_GRADE + 40, z + 4, darkLarch);
  }
  g.box(3, W02_GRADE + 38, c + 40, 7, W02_GRADE + 41, d - 34, darkLarch);
  for (let j = 0; j <= 28; j += 1) {
    const ry = W02_GRADE + 50 - Math.floor(j * 0.38);
    g.box(a - 1 - j, ry, c + 38, a - 1 - j, ry + 1, d - 32, ironSlate);
  }

  // Asymmetric Projecting East Front Armory Porch Deck (x = mid + 24 .. b - 6, z = d + 1 .. d + 15)
  stampW02Plinth(g, mid + 24, d + 1, b - 6, d + 15, frostGranite, slateFlag);
  for (const px of [mid + 26, b - 10]) {
    g.box(px, W02_GRADE, d + 11, px + 3, W02_GRADE + 36, d + 14, darkLarch);
  }
  for (let j = 0; j <= 15; j += 1) {
    const ry = W02_GRADE + 43 - Math.floor(j * 0.4);
    g.box(mid + 23, ry, d + 1 + j, b - 5, ry + 1, d + 1 + j, ironSlate);
  }

  stampW02Chimney(g, a + 34, c, 147, frostGranite, slateFlag, iron);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, slateFlag);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, ironSlate, darkLarch);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '军械枪盾架与毛皮交易堂',
    roomB: '二层军需皮草库房',
    zoneA: [a + 38, c + 68],
    zoneB: [a + 36, c + 58],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 11. c1_prem_astral_vellum_scriptorium_shop (星陨羊皮古籍装帧书斋) — W02 [P0] hall=true
// ============================================================================
export function buildAstralVellumScriptoriumShop(id, ctx = {}) {
  const a = 14;
  const b = 184; // 170 -> inner 10.0625m
  const c = 16;
  const d = 154; // 138 -> inner 8.0625m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(232, 198, 180, PREM_VS);

  const silverStone = paint('ashlar', 0xcfd1dc);
  const indigoSlate = paint('ashlar', 0x4c526b);
  const darkWalnut = paint('timber', 0x453d4f);
  const vellumPlank = paint('timber', 0x9e927d);
  const cloisterTile = paint('tile', 0x8a8b99);
  const astralRoof = paint('tile', 0x3e4663);
  const indigoShutter = paint('timber', 0x364269);
  const gold = paint('metal', 0xe0be5e);
  const iron = paint('metal', 0x2c2f3d);
  const astralGlass = paint('glaze', 0x88b8e0);

  const windowOpts = { showcase1F: true, skipEast1F: true };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: silverStone,
    plinthMat: indigoSlate,
    timberMat: darkWalnut,
    plankMat: vellumPlank,
    groundTileMat: cloisterTile,
    shutterMat: indigoShutter,
    ironMat: iron,
    brassMat: gold,
    roofCoverMat: astralRoof,
    roofOpts: { rise: 32, hip: false, kick: 2, sag: 0, over: 5 },
    paneMat: astralGlass,
    throughGlass: false,
    windowOpts,
  });

  // Soaring East Octagonal Scholar's Astrolabe Spire (rising to y = 193 -> Y = 194, >10% taller than copperanvil!)
  const tx = b + 16;
  const tz = c + 66;
  for (let i = -18; i <= 18; i += 1) {
    for (let j = -18; j <= 18; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 11);
      if (r > 18 || tx + i <= b) continue;
      g.box(tx + i, 0, tz + j, tx + i, 0, tz + j, cloisterTile);
      g.box(tx + i, 1, tz + j, tx + i, W02_GRADE - 1, tz + j, r >= 15 ? indigoSlate : W02_BURIED_CORE);
      g.box(
        tx + i,
        W02_GRADE,
        tz + j,
        tx + i,
        134,
        tz + j,
        r >= 15 ? (r === 18 && (i % 6 === 0 || j % 6 === 0) ? indigoSlate : silverStone) : W02_BURIED_CORE
      );
    }
  }
  for (let i = -21; i <= 21; i += 1) {
    for (let j = -21; j <= 21; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 13);
      if (r > 21) continue;
      const top = 135 + Math.round(44 * (1 - r / 21));
      g.box(tx + i, 133, tz + j, tx + i, top, tz + j, r >= 17 || top - 133 <= 4 ? astralRoof : W02_BURIED_CORE);
      g.box(tx + i, Math.max(133, top - 2), tz + j, tx + i, top, tz + j, astralRoof);
    }
  }
  g.box(tx - 2, 179, tz - 2, tx + 2, 185, tz + 2, gold, 'metal_trim');
  g.box(tx - 1, 186, tz - 1, tx + 1, 193, tz + 1, gold, 'metal_trim');

  // Asymmetric West Front Cloister Folio Showcase Porch (x = a + 8 .. a + 44, z = d + 1 .. d + 14)
  stampW02Plinth(g, a + 8, d + 1, a + 44, d + 14, indigoSlate, cloisterTile);
  g.box(a + 10, W02_GRADE, d + 3, a + 42, W02_GRADE + 8, d + 12, darkWalnut);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, cloisterTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 44, 21, 10, astralRoof, darkWalnut);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '羊皮古籍装帧工坊与展柜',
    roomB: '星陨抄经阁与星盘塔室',
    zoneA: [mid + 34, c + 56],
    zoneB: [mid + 28, c + 44],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 12. c1_prem_vineyard_cellar_suburban_manor (城郊葡萄庄园带酒窖主宅) — W02 [P0] hall=false
// ============================================================================
export function buildVineyardCellarSuburbanManor(id, ctx = {}) {
  const a = 28;
  const b = 176; // 148 -> inner 8.6875m
  const c = 16;
  const d = 143; // 127 -> inner 7.375m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 108;
  const g = grid(216, 170, 178, PREM_VS);

  const manorStone = paint('ashlar', 0x737882);
  const warmCream = paint('plaster', 0xe8dfd0);
  const walnut = paint('timber', 0x5c3f29);
  const oakCask = paint('timber', 0x997049);
  const estateTile = paint('tile', 0x9e8c73);
  const manorRoof = paint('tile', 0x704c43);
  const plumShutter = paint('timber', 0x5e344a);
  const brass = paint('metal', 0xd6a64b);
  const iron = paint('metal', 0x2e3138);
  const vineLeaf = paint('silk', 0x467d3b);
  const plumGlaze = paint('glaze', 0xb88ea8);

  const windowOpts = {
    skipWest1F: true,
    skipEast1F: true,
    chimneyXs: [b - 28],
  };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: warmCream,
    plinthMat: manorStone,
    timberMat: walnut,
    plankMat: oakCask,
    groundTileMat: estateTile,
    shutterMat: plumShutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: manorRoof,
    roofOpts: { rise: 32, hip: true, kick: 3, sag: 0, over: 5 },
    paneMat: plumGlaze,
    throughGlass: false,
    windowOpts,
  });

  // 2F Carved Manor Tasting Balcony over Center Entrance (paneled walnut balcony door)
  stampW02PaneledFrontDoor(g, mid, core.floor + 1, d, walnut, oakCask, brass);
  stampW02JettiedBalcony(g, mid - 22, mid + 22, d, core.floor, 12, oakCask, walnut, oakCask);

  // West Open Grapevine Pergola (x = 6 .. a-1)
  stampW02Plinth(g, 6, c + 26, a - 1, d - 20, manorStone, estateTile);
  for (const z of [c + 28, d - 23]) {
    g.box(7, W02_GRADE, z, 10, W02_GRADE + 38, z + 3, walnut);
    g.box(10, W02_GRADE + 36, z, a - 1, W02_GRADE + 38, z + 2, walnut);
  }
  for (let x = 8; x < a; x += 6) {
    g.box(x, W02_GRADE + 38, c + 26, x + 2, W02_GRADE + 40, d - 20, walnut);
  }
  g.box(10, W02_GRADE + 40, c + 34, a - 3, W02_GRADE + 42, d - 28, vineLeaf);

  // East Masonry Wine-Cellar Annex (x = b+1 .. b+26, solid buried cellar core + paneled cellar door)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 56, 1, walnut, oakCask, iron);
  stampW02Plinth(g, b + 1, c + 26, b + 26, d - 20, manorStone, estateTile);
  g.box(b + 1, W02_GRADE, c + 26, b + 26, W02_GRADE + 40, d - 20, manorStone);
  g.box(b + 4, W02_GRADE + 1, c + 30, b + 22, W02_GRADE + 38, d - 24, W02_BURIED_CORE);
  for (let j = 0; j <= 27; j += 1) {
    const ry = W02_GRADE + 50 - Math.floor(j * 0.36);
    g.box(b + 1 + j, ry, c + 24, b + 1 + j, ry + 1, d - 18, manorRoof);
  }

  stampW02Chimney(g, b - 28, c, 162, manorStone, estateTile, manorRoof);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, estateTile);
  stampW02DoorCanopyHood(g, mid + 36, d, W02_GRADE + 42, 14, 9, manorRoof, walnut);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '酒庄品酒厅与橡木桶窖廊',
    roomB: '二层庄园主起居沙龙',
    zoneA: [mid + 30, c + 54],
    zoneB: [mid + 28, c + 36],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 13. c5_prem_antiquarian_vellum_bookshop (墨香挑台古籍羊皮卷书店) — W07 [P1] hall=true
// ============================================================================
export function buildAntiquarianVellumBookshop(id, ctx = {}) {
  const a = 18;
  const b = 192; // 174 -> inner 10.3125m (>= 10.0m hall=true!)
  const c = 15;
  const d = 154; // 139 -> inner 8.125m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 108;
  const g = grid(218, 182, 184, PREM_VS);

  const scholarStone = paint('ashlar', 0x575b69);
  const parchmentWall = paint('plaster', 0xe3dac7);
  const bogOak = paint('timber', 0x4a3423);
  const bookOak = paint('timber', 0x8f6c48);
  const stoneTile = paint('tile', 0x7d7365);
  const navyRoof = paint('tile', 0x3a4661);
  const navyShutter = paint('timber', 0x2c4666);
  const gold = paint('metal', 0xe6be5c);
  const iron = paint('metal', 0x282b36);
  const vellumSilk = paint('silk', 0xebe3cf);
  const warmGlass = paint('glaze', 0xd9b56c);

  const windowOpts = {
    showcase1F: true,
    skipFront2FWest: true,
    skipWest1F: true,
    chimneyXs: [a + 32],
  };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'right',
    wallMat: parchmentWall,
    plinthMat: scholarStone,
    timberMat: bogOak,
    plankMat: bookOak,
    groundTileMat: stoneTile,
    shutterMat: navyShutter,
    ironMat: iron,
    brassMat: gold,
    roofCoverMat: navyRoof,
    roofOpts: { rise: 38, hip: false, kick: 3, sag: 1, over: 5 },
    paneMat: warmGlass,
    throughGlass: false,
    windowOpts,
  });

  // Jettied 2F Scholar Reading Balcony on West Front + paneled balcony door
  const balDoorX = a + 34;
  stampW02PaneledFrontDoor(g, balDoorX, core.floor + 1, d, bogOak, bookOak, gold);
  stampW02JettiedBalcony(g, a + 6, mid - 12, d, core.floor, 13, bookOak, bogOak, bookOak);

  // Asymmetric West Recessed Bookbinder Press Alcove (x = 4 .. a-1, z = c+38 .. d-34 -> plan <= 0.88!)
  stampW02PaneledSideDoor(g, a, W02_GRADE, c + 68, -1, bogOak, bookOak, iron);
  stampW02Plinth(g, 4, c + 38, a - 1, d - 34, scholarStone, stoneTile);
  g.box(4, W02_GRADE, c + 38, a - 1, W02_GRADE + 38, d - 34, scholarStone);
  g.box(7, W02_GRADE + 1, c + 41, a - 2, W02_GRADE + 36, d - 37, W02_BURIED_CORE);
  for (let j = 0; j <= 15; j += 1) {
    const ry = W02_GRADE + 46 - Math.floor(j * 0.45);
    g.box(a - 1 - j, ry, c + 36, a - 1 - j, ry + 1, d - 32, navyRoof);
  }

  // East Front Street Bargain Folio Display Stall & Canopy Hood
  stampW02Plinth(g, b - 46, d + 1, b - 10, d + 11, scholarStone, stoneTile);
  g.box(b - 44, W02_GRADE, d + 2, b - 12, W02_GRADE + 10, d + 9, bogOak);
  g.box(b - 42, W02_GRADE + 10, d + 3, b - 14, W02_GRADE + 12, d + 8, vellumSilk);
  stampW02DoorCanopyHood(g, b - 28, d, W02_GRADE + 38, 18, 10, navyRoof, bogOak);

  stampW02Chimney(g, a + 32, c, 174, scholarStone, stoneTile, navyRoof);
  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: scholarStone,
    timberMat: bogOak,
    groundTileMat: stoneTile,
    metalMat: iron,
    downspoutX: b - 26,
    chimneyXs: [a + 32],
    skipWestButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, stoneTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, navyRoof, bogOak);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '挑台古籍书墙与鉴书柜',
    roomB: '二层善本阅览室',
    zoneA: [a + 34, c + 61],
    zoneB: [a + 32, c + 45],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 14. c5_prem_emerald_retort_alchemy_apothecarion (翠瓶橱窗炼金百草魔药铺) — W07 [P1] hall=false
// ============================================================================
export function buildEmeraldRetortAlchemyApothecarion(id, ctx = {}) {
  const a = 14;
  const b = 162; // 148 -> inner 8.6875m
  const c = 16;
  const d = 143; // 127 -> inner 7.375m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(206, 180, 170, PREM_VS);

  const greenStone = paint('ashlar', 0x42544b);
  const sageWall = paint('plaster', 0xd1d6c3);
  const herbWood = paint('timber', 0x384736);
  const counterWood = paint('timber', 0x807556);
  const mossFlag = paint('tile', 0x626e5e);
  const emeraldSlate = paint('tile', 0x355246);
  const shutter = paint('timber', 0x295443);
  const copper = paint('metal', 0xc48347);
  const darkIron = paint('metal', 0x232e2a);
  const emeraldGlass = paint('glaze', 0x4fb888);

  const windowOpts = { showcase1F: true, skipEast1F: true, chimneyXs: [mid + 24] };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: sageWall,
    plinthMat: greenStone,
    timberMat: herbWood,
    plankMat: counterWood,
    groundTileMat: mossFlag,
    shutterMat: shutter,
    ironMat: darkIron,
    brassMat: copper,
    roofCoverMat: emeraldSlate,
    roofOpts: { rise: 36, hip: false, kick: 3, sag: 0, over: 5 },
    paneMat: emeraldGlass,
    throughGlass: false,
    windowOpts,
  });

  // East L-Wing Glazed Retort Distillation Side-Chamber (x = b+1 .. b+30, z = c+28 .. d-22 -> plan < 0.87!)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 60, 1, herbWood, counterWood, copper);
  stampW02Plinth(g, b + 1, c + 28, b + 30, d - 22, greenStone, mossFlag);
  g.box(b + 1, W02_GRADE, c + 28, b + 30, W02_GRADE + 10, d - 22, greenStone);
  g.box(b + 4, W02_GRADE + 1, c + 31, b + 26, W02_GRADE + 9, d - 25, W02_BURIED_CORE);
  g.box(b + 1, W02_GRADE + 11, c + 28, b + 29, W02_GRADE + 39, d - 22, emeraldGlass);
  g.box(b + 4, W02_GRADE + 12, c + 31, b + 26, W02_GRADE + 38, d - 25, W02_BURIED_CORE);
  for (const z of [c + 28, c + 58, d - 24]) {
    g.box(b + 28, W02_GRADE + 10, z, b + 30, W02_GRADE + 41, z + 2, herbWood);
  }
  for (let j = 0; j <= 30; j += 1) {
    const ry = W02_GRADE + 52 - Math.floor(j * 0.36);
    g.box(b + 1 + j, ry, c + 26, b + 1 + j, ry + 1, d - 20, j % 6 === 0 ? herbWood : emeraldSlate);
  }
  // Exterior copper condenser pipe & retort dome crowning the distillation annex
  g.box(b + 12, W02_GRADE + 48, c + 52, b + 18, W02_GRADE + 56, c + 58, copper, 'metal_trim');
  g.box(b + 1, W02_GRADE + 53, c + 54, b + 12, W02_GRADE + 55, c + 56, copper, 'metal_trim');

  // Tall Copper-Capped Alchemical Furnace Chimney (y -> 174) + 4-facade stone buttresses & downspout
  stampW02Chimney(g, mid + 24, c, 174, greenStone, mossFlag, copper);
  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: greenStone,
    timberMat: herbWood,
    groundTileMat: mossFlag,
    metalMat: copper,
    downspoutX: a + 22,
    chimneyXs: [mid + 24],
    skipEastButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, mossFlag);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 44, 21, 10, emeraldSlate, herbWood);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '翠瓶魔药柜堂与曲颈蒸馏厢',
    roomB: '二层秘药配方实验室',
    zoneA: [mid + 30, c + 58],
    zoneB: [mid + 28, c + 46],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 15. c5_prem_golden_crust_brick_oven_bakery (麦穗条纹棚柴火麦香烘焙坊) — W07 [P1] hall=false (draws <= 4!)
// ============================================================================
export function buildGoldenCrustBrickOvenBakery(id, ctx = {}) {
  const a = 34;
  const b = 176; // 142 -> inner 8.3125m
  const c = 16;
  const d = 142; // 126 -> inner 7.3125m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 106;
  const g = grid(196, 186, 170, PREM_VS);

  const kilnBrick = paint('ashlar', 0x8c4738);
  const wheatWall = paint('plaster', 0xebddc5);
  const warmOak = paint('timber', 0x6b4328);
  const doughTable = paint('timber', 0xc9a375);
  const brickTile = paint('tile', 0x876354);
  const clayRoof = paint('tile', 0x824435);
  const crimsonShutter = paint('timber', 0x8a3829);
  const brass = paint('metal', 0xf0ba4e);
  const iron = paint('metal', 0x332926);
  const goldenCrust = paint('thatch', 0xdba042);
  const warmPane = paint('glaze', 0xe0b265);

  const windowOpts = { showcase1F: true, skipWest1F: true };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'right',
    wallMat: wheatWall,
    plinthMat: kilnBrick,
    timberMat: warmOak,
    plankMat: doughTable,
    groundTileMat: brickTile,
    shutterMat: crimsonShutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: clayRoof,
    roofOpts: { rise: 34, hip: false, kick: 2, sag: 1, over: 5 },
    paneMat: warmPane, // Channel 1 opaque glaze -> total draw calls = 4 (1 + metal_trim + emissive_lamp + emissive_coal <= 4!)
    throughGlass: false,
    windowOpts,
  });

  // West L-Wing Vaulted Red-Brick Bread Kiln & Soaring Baker's Chimney Stack (x = 4 .. a-1, y -> 181)
  stampW02PaneledSideDoor(g, a, W02_GRADE, c + 88, -1, warmOak, doughTable, iron);
  stampW02Plinth(g, 4, c + 20, a - 1, d - 24, kilnBrick, brickTile);
  g.box(6, W02_GRADE, c + 22, a - 1, W02_GRADE + 48, c + 78, kilnBrick);
  g.box(9, W02_GRADE + 2, c + 26, a - 3, W02_GRADE + 46, c + 74, W02_BURIED_CORE);
  g.box(12, W02_GRADE + 6, c + 77, 22, W02_GRADE + 16, c + 79, 0xff7b24, 'emissive_coal');
  for (let j = 0; j <= 29; j += 1) {
    const ry = W02_GRADE + 58 - Math.floor(j * 0.34);
    g.box(a - 1 - j, ry, c + 20, a - 1 - j, ry + 1, c + 80, clayRoof);
  }
  g.box(11, W02_GRADE + 56, c + 36, 25, 177, c + 58, kilnBrick);
  g.box(14, W02_GRADE + 58, c + 40, 22, 174, c + 54, W02_BURIED_CORE);
  g.box(9, 175, c + 34, 27, 180, c + 60, warmOak);

  // Asymmetric West Front Bread-Display Counter & Timber Canopy
  stampW02Plinth(g, a + 8, d + 1, a + 40, d + 10, kilnBrick, brickTile);
  g.box(a + 10, W02_GRADE, d + 2, a + 38, W02_GRADE + 9, d + 8, warmOak);
  g.box(a + 12, W02_GRADE + 9, d + 3, a + 36, W02_GRADE + 11, d + 7, goldenCrust);

  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: kilnBrick,
    timberMat: warmOak,
    groundTileMat: brickTile,
    metalMat: iron,
    downspoutX: b - 24,
    skipWestButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, brickTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 44, 22, 11, clayRoof, warmOak);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '红砖柴窑揉面间与面包柜',
    roomB: '二层麦粉粮仓与烘师寝阁',
    zoneA: [a + 32, c + 72],
    zoneB: [a + 28, c + 64],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 16. c5_prem_indigo_loom_silk_dyeworks (彩绸晾架锦绣织染绸缎庄) — W07 [P1] hall=false
// ============================================================================
export function buildIndigoLoomSilkDyeworks(id, ctx = {}) {
  const a = 26;
  const b = 184; // 158 -> inner 9.3125m
  const c = 16;
  const d = 143; // 127 -> inner 7.375m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 17;
  const plate = 110;
  const g = grid(232, 162, 174, PREM_VS);

  const dyeStone = paint('ashlar', 0x575b66);
  const creamWall = paint('plaster', 0xe8e2d5);
  const loomWalnut = paint('timber', 0x543c2f);
  const smoothPlank = paint('timber', 0xb39778);
  const yardFlag = paint('tile', 0x857a6b);
  const indigoTile = paint('tile', 0x3e4a66);
  const indigoShutter = paint('timber', 0x324870);
  const brass = paint('metal', 0xe3b956);
  const iron = paint('metal', 0x2c2f3a);
  const indigoSilk = paint('silk', 0x2f4578);
  const crimsonSilk = paint('silk', 0xc73c63);
  const indigoPane = paint('glaze', 0x9ab3d6);

  const windowOpts = {
    showcase1F: true,
    skipWest1F: true,
    skipEast1F: true,
    chimneyXs: [a + 30],
  };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: creamWall,
    plinthMat: dyeStone,
    timberMat: loomWalnut,
    plankMat: smoothPlank,
    groundTileMat: yardFlag,
    shutterMat: indigoShutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: indigoTile,
    roofOpts: { rise: 32, hip: true, kick: 4, sag: 0, over: 5 },
    paneMat: indigoPane,
    throughGlass: false,
    windowOpts,
  });

  // 2F Carved Silk-Airing Front Balcony over Center Entrance
  stampW02PaneledFrontDoor(g, mid, core.floor + 1, d, loomWalnut, smoothPlank, brass);
  stampW02JettiedBalcony(g, mid - 24, mid + 24, d, core.floor, 12, smoothPlank, loomWalnut, smoothPlank);

  // West Dye-Cauldron Stone Shed (x = 6 .. a-1, z = c+34 .. d-30)
  stampW02Plinth(g, 6, c + 34, a - 1, d - 30, dyeStone, yardFlag);
  for (const [czVat, silkMat] of [[c + 46, indigoSilk], [d - 42, crimsonSilk]]) {
    g.box(10, W02_GRADE, czVat - 6, 22, W02_GRADE + 10, czVat + 6, dyeStone);
    g.box(12, W02_GRADE + 10, czVat - 4, 20, W02_GRADE + 11, czVat + 4, silkMat);
  }
  for (let j = 0; j <= 19; j += 1) {
    const ry = W02_GRADE + 44 - Math.floor(j * 0.42);
    g.box(a - 1 - j, ry, c + 32, a - 1 - j, ry + 1, d - 28, indigoTile);
  }

  // East Timber Silk-Drying Frame Yard (x = b+1 .. b+34, z = c+24 .. d-22 -> plan < 0.87!) with wind-reactive clothSpecs!
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 56, 1, loomWalnut, smoothPlank, iron);
  stampW02Plinth(g, b + 1, c + 24, b + 34, d - 22, dyeStone, yardFlag);
  for (const rx of [b + 12, b + 28]) {
    g.box(rx, W02_GRADE, c + 28, rx + 2, W02_GRADE + 42, c + 30, loomWalnut);
    g.box(rx, W02_GRADE, d - 28, rx + 2, W02_GRADE + 42, d - 26, loomWalnut);
    g.box(rx, W02_GRADE + 40, c + 28, rx + 2, W02_GRADE + 42, d - 26, loomWalnut);
  }

  stampW02Chimney(g, a + 30, c, 154, dyeStone, yardFlag, indigoTile);
  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: dyeStone,
    timberMat: loomWalnut,
    groundTileMat: yardFlag,
    metalMat: brass,
    downspoutX: b - 26,
    chimneyXs: [a + 30],
    skipWestButtress: true,
    skipEastButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, yardFlag);
  stampW02DoorCanopyHood(g, b - 32, d, W02_GRADE + 41, 16, 9, indigoTile, loomWalnut);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '提花木织机堂与裁绸台',
    roomB: '二层刺绣画样与锦缎库',
    zoneA: [mid + 34, c + 70],
    zoneB: [mid + 34, c + 36],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 17. c5_prem_brass_pendulum_clockmaker_shop (齿轮悬招精密发条钟表铺) — W07 [P1] hall=true
// ============================================================================
export function buildBrassPendulumClockmakerShop(id, ctx = {}) {
  const a = 18;
  const b = 190; // 172 -> inner 10.1875m (>= 10.0m hall=true!)
  const c = 16;
  const d = 155; // 139 -> inner 8.125m (144..155 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 108;
  const g = grid(218, 208, 184, PREM_VS);

  const ironstone = paint('ashlar', 0x484c54);
  const horologyPlaster = paint('plaster', 0xd6cab6);
  const clockWalnut = paint('timber', 0x4d3624);
  const caseMahogany = paint('timber', 0x7d5133);
  const workshopTile = paint('tile', 0x736757);
  const slateRoof = paint('tile', 0x3b434f);
  const shutter = paint('timber', 0x3b4957);
  const brass = paint('metal', 0xebba4b);
  const darkIron = paint('metal', 0x252830);
  const dialIvory = paint('plaster', 0xf5eedc);
  const crystalGlass = paint('glaze', 0x8fbec9);

  const windowOpts = {
    showcase1F: true,
    skipFront2FEast: true,
    skipWest1F: true,
  };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: horologyPlaster,
    plinthMat: ironstone,
    timberMat: clockWalnut,
    plankMat: caseMahogany,
    groundTileMat: workshopTile,
    shutterMat: shutter,
    ironMat: darkIron,
    brassMat: brass,
    roofCoverMat: slateRoof,
    roofOpts: { rise: 34, hip: false, kick: 2, sag: 0, over: 5 },
    paneMat: crystalGlass,
    throughGlass: false,
    windowOpts,
  });

  // 2F Brass-Railed Horology Balcony on East Front
  const balDoorX = mid + 28;
  stampW02PaneledFrontDoor(g, balDoorX, core.floor + 1, d, clockWalnut, caseMahogany, brass);
  stampW02JettiedBalcony(g, mid + 6, b - 8, d, core.floor, 12, caseMahogany, clockWalnut, caseMahogany);

  // Asymmetric West Recessed Horology Delivery Porch (x = 4 .. a-1, z = c+40 .. d-36 -> plan < 0.88!)
  stampW02PaneledSideDoor(g, a, W02_GRADE, c + 68, -1, clockWalnut, caseMahogany, darkIron);
  stampW02Plinth(g, 4, c + 40, a - 1, d - 36, ironstone, workshopTile);
  for (const z of [c + 42, d - 39]) {
    g.box(5, W02_GRADE, z, 8, W02_GRADE + 38, z + 3, clockWalnut);
  }
  for (let j = 0; j <= 15; j += 1) {
    const ry = W02_GRADE + 46 - Math.floor(j * 0.45);
    g.box(a - 1 - j, ry, c + 38, a - 1 - j, ry + 1, d - 34, slateRoof);
  }

  // Soaring Mechanical Chime & Dual-Dial Brass Clock Turret above Roof (solid buried core -> lean shell!)
  const tx0 = mid - 18;
  const tx1 = mid + 18;
  const tz0 = d - 42;
  const tz1 = d - 10;
  const czTur = Math.floor((tz0 + tz1) / 2);
  g.box(tx0, plate + 1, tz0, tx1, 166, tz1, ironstone);
  g.box(tx0 + 3, plate + 3, tz0 + 3, tx1 - 3, 164, tz1 - 3, W02_BURIED_CORE);
  for (const cx of [tx0, tx1 - 2]) {
    for (const cz of [tz0, tz1 - 2]) {
      g.box(cx, plate + 2, cz, cx + 2, 182, cz + 2, clockWalnut);
    }
  }
  g.box(tx0 - 1, 166, tz0 - 1, tx1 + 1, 168, tz1 + 1, slateRoof);
  g.box(tx0, 180, czTur - 2, tx1, 182, czTur + 2, clockWalnut);
  g.box(mid - 4, 170, czTur - 4, mid + 4, 179, czTur + 4, brass, 'metal_trim');
  for (let h = 0; h <= 16; h += 1) {
    const pad = Math.max(0, 21 - Math.floor(h * 1.3));
    g.box(mid - pad, 183 + h, czTur - pad, mid + pad, 183 + h, czTur + pad, slateRoof);
  }
  g.box(mid - 1, 198, czTur - 1, mid + 1, 203, czTur + 1, brass, 'metal_trim');

  // Front (+Z) & Rear (-Z) Brass Clock Dials & Iron Hands
  for (const [zDial, dir] of [[tz1 + 1, 1], [tz0 - 1, -1]]) {
    g.box(mid - 10, 140, zDial, mid + 10, 160, zDial, brass, 'metal_trim');
    g.box(mid - 8, 142, zDial + dir, mid + 8, 158, zDial + dir, dialIvory);
    g.box(mid, 150, zDial + dir * 2, mid, 157, zDial + dir * 2, darkIron, 'metal_trim');
    g.box(mid, 150, zDial + dir * 2, mid + 5, 150, zDial + dir * 2, darkIron, 'metal_trim');
  }

  // Rear counterweight masonry shaft buttress + 4-facade pilasters & downspout
  stampW02Plinth(g, mid - 8, c - 7, mid + 8, c - 1, ironstone, workshopTile);
  g.box(mid - 7, W02_GRADE, c - 6, mid + 7, plate - 2, c - 1, ironstone);
  g.box(mid - 4, W02_GRADE + 2, c - 5, mid + 4, plate - 4, c - 2, W02_BURIED_CORE);

  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: ironstone,
    timberMat: clockWalnut,
    groundTileMat: workshopTile,
    metalMat: darkIron,
    downspoutX: b - 24,
    chimneyXs: [mid],
    skipWestButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, workshopTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, slateRoof, clockWalnut);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '落地摆钟展厅与擒纵机构柜',
    roomB: '二层齿轮车床与钟塔机芯阁',
    zoneA: [mid + 34, c + 62],
    zoneB: [mid + 32, c + 48],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// 18. c5_prem_sunlit_bay_florist_conservatory (玻璃花窗四季鲜花绿植店) — W07 [P1] hall=false
// ============================================================================
export function buildSunlitBayFloristConservatory(id, ctx = {}) {
  const a = 14;
  const b = 156; // 142 -> inner 8.3125m
  const c = 16;
  const d = 142; // 126 -> inner 7.3125m (132..143 shares 12-cell slice!)
  const mid = Math.floor((a + b) / 2);
  const treads = 16;
  const plate = 107;
  const g = grid(202, 164, 170, PREM_VS);

  const gardenStone = paint('ashlar', 0x626b5e);
  const creamStucco = paint('plaster', 0xebe7d8);
  const oliveTimber = paint('timber', 0x5c5039);
  const cedarBench = paint('timber', 0xa88a5e);
  const patioTile = paint('tile', 0x8f9680);
  const meadowRoof = paint('tile', 0x456e53);
  const greenShutter = paint('timber', 0x437554);
  const brass = paint('metal', 0xe6b547);
  const iron = paint('metal', 0x303d34);
  const foliage = paint('silk', 0x438a43);
  const rosePink = paint('glaze', 0xf0627d);
  const sunflowerGold = paint('glaze', 0xf7be3b);
  const conservatoryGlass = paint('glaze', 0x8ec9c6);

  const windowOpts = { showcase1F: true, skipEast1F: true };
  const core = buildPremisesCoreShellV32(g, {
    a,
    b,
    c,
    d,
    mid,
    treads,
    plate,
    stairSide: 'left',
    wallMat: creamStucco,
    plinthMat: gardenStone,
    timberMat: oliveTimber,
    plankMat: cedarBench,
    groundTileMat: patioTile,
    shutterMat: greenShutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: meadowRoof,
    roofOpts: { rise: 32, hip: true, kick: 4, sag: 0, over: 5 },
    paneMat: conservatoryGlass,
    throughGlass: false,
    windowOpts,
  });

  // Rooftop Sunlit Clerestory Botanical Lantern (solid core -> lean shell!)
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 18, 128, cz - 13, mid + 18, 146, cz + 13, oliveTimber);
  g.box(mid - 15, 129, cz - 10, mid + 15, 144, cz + 10, W02_BURIED_CORE);
  for (let x = mid - 14; x <= mid + 10; x += 8) {
    g.box(x, 132, cz - 13, x + 5, 143, cz - 12, conservatoryGlass);
    g.box(x, 132, cz + 12, x + 5, 143, cz + 13, conservatoryGlass);
  }
  for (let z = cz - 14; z <= cz + 14; z += 1) {
    const ry = 147 + Math.round(7 * (1 - Math.abs(z - cz) / 15));
    g.box(mid - 20, 146, z, mid + 20, ry, z, meadowRoof);
  }

  // East L-Wing Sunlit Glasshouse Conservatory (x = b+1 .. b+32, z = c+24 .. d-20 -> plan < 0.87!)
  stampW02PaneledSideDoor(g, b, W02_GRADE, c + 58, 1, oliveTimber, cedarBench, brass);
  stampW02Plinth(g, b + 1, c + 24, b + 32, d - 20, gardenStone, patioTile);
  g.box(b + 1, W02_GRADE, c + 24, b + 32, W02_GRADE + 9, d - 20, gardenStone);
  g.box(b + 4, W02_GRADE + 1, c + 27, b + 29, W02_GRADE + 8, d - 23, W02_BURIED_CORE);
  g.box(b + 1, W02_GRADE + 10, c + 24, b + 31, W02_GRADE + 38, d - 20, conservatoryGlass);
  g.box(b + 4, W02_GRADE + 11, c + 27, b + 28, W02_GRADE + 37, d - 23, W02_BURIED_CORE);
  for (let z = c + 24; z <= d - 20; z += 10) {
    g.box(b + 30, W02_GRADE + 9, z, b + 32, W02_GRADE + 40, z + 2, oliveTimber);
  }
  for (let j = 0; j <= 32; j += 1) {
    const ry = W02_GRADE + 50 - Math.floor(j * 0.34);
    g.box(b + 1 + j, ry, c + 22, b + 1 + j, ry + 1, d - 18, j % 6 === 0 ? oliveTimber : meadowRoof);
  }

  // Stepped Front East Flower-Stand Terrace
  stampW02Plinth(g, b - 42, d + 1, b - 6, d + 12, gardenStone, patioTile);
  g.box(b - 40, W02_GRADE, d + 2, b - 8, W02_GRADE + 8, d + 10, cedarBench);
  g.box(b - 38, W02_GRADE + 8, d + 3, b - 10, W02_GRADE + 11, d + 9, foliage);
  g.box(b - 36, W02_GRADE + 11, d + 4, b - 24, W02_GRADE + 12, d + 8, rosePink);
  g.box(b - 22, W02_GRADE + 11, d + 4, b - 12, W02_GRADE + 12, d + 8, sunflowerGold);

  stampW07FourFacadeRelief(g, {
    a,
    b,
    c,
    d,
    mid,
    floor: core.floor,
    plate,
    plinthMat: gardenStone,
    timberMat: oliveTimber,
    groundTileMat: patioTile,
    metalMat: brass,
    downspoutX: a + 24,
    skipEastButtress: true,
  });

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, patioTile);
  stampW02DoorCanopyHood(g, mid, d, W02_GRADE + 43, 20, 10, meadowRoof, oliveTimber);

  return finalizePremisesHandleV32(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '阳光玻璃花房与花束包扎台',
    roomB: '二层兰花育苗与花种阁',
    zoneA: [mid + 28, c + 54],
    zoneB: [mid + 26, c + 42],
    v32Spec: PREMISES_V3_CONFIGS[id],
  });
}

// ============================================================================
// Production Descriptor Upgrade Table (Exact Measured LOD0 Occupied Spans)
// ============================================================================

const PREM_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function finalizePremisesLaHandle(handle, mod) {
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
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += targetMinY;
        }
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
          for (let i = 1; i < arr.length; i += 3) {
            arr[i] += targetMinY;
          }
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
    const childNames = new Set((handle.object3D?.children || []).map((c) => c?.name).filter(Boolean));
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && PREM_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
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
  return handle;
}

function la09PremisesSpec(mod, span) {
  return {
    isLa: true,
    minY: 0,
    vs: mod.spec.voxelSizeMeters ?? PREM_VS,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    build: (_id, ctx = {}) => finalizePremisesLaHandle(mod.build(ctx), mod),
  };
}

function la15PremisesSpec(mod, span) {
  const vs = mod.spec.voxelSizeMeters ?? PREM_VS;
  return {
    isLa: true,
    minY: +(mod.spec.minY ?? -(mod.spec.grade * vs)).toFixed(5),
    vs,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizePremisesLaHandle(mod.build(id, ctx), mod),
  };
}

export const PREMISES_V3_CONFIGS = Object.freeze({
  c1_prem_bridgehead_stone_general_shop: la09PremisesSpec(la09BridgeheadShop, [212, 166, 153]),
  c1_prem_canal_hearth_two_story_tavern: la09PremisesSpec(la09CanalTavern, [212, 174, 172]),
  c1_prem_copperanvil_blast_smithy_workshop: la09PremisesSpec(la09CopperanvilSmithy, [222, 164, 176]),
  c1_prem_mistfen_skylight_apothecary_lab: la09PremisesSpec(la09MistfenApothecary, [167, 155, 140]),
  c1_prem_sunmeadow_walled_courtyard_cottage: la09PremisesSpec(la09SunmeadowCottage, [151, 141, 165]),
  c1_prem_greyharbor_teak_fish_warehouse: la09PremisesSpec(la09GreyharborWarehouse, [206, 163, 144]),
  c1_prem_royal_road_coaching_inn_yard: la09PremisesSpec(la09RoyalCoachingInn, [243, 179, 169]),
  c1_prem_karst_wharf_subterranean_post: la09PremisesSpec(la09KarstWharfPost, [201, 137, 140]),
  c1_prem_emeraldbough_silk_florist_pavilion: la09PremisesSpec(la09EmeraldboughFlorist, [187, 166, 147]),
  c1_prem_ironthorn_fur_armory_trading_hall: la09PremisesSpec(la09IronthornTradingHall, [215, 169, 150]),
  c1_prem_astral_vellum_scriptorium_shop: la15PremisesSpec(la15AstralVellumScriptoriumShop, [165, 185, 142]),
  c1_prem_vineyard_cellar_suburban_manor: la15PremisesSpec(la15VineyardCellarSuburbanManor, [197, 169, 160]),
  c5_prem_antiquarian_vellum_bookshop: la15PremisesSpec(la15AntiquarianVellumBookshop, [127, 171, 134]),
  c5_prem_emerald_retort_alchemy_apothecarion: la15PremisesSpec(la15EmeraldRetortAlchemyApothecarion, [163, 187, 147]),
  c5_prem_golden_crust_brick_oven_bakery: la15PremisesSpec(la15GoldenCrustBrickOvenBakery, [175, 185, 125]),
  c5_prem_indigo_loom_silk_dyeworks: la15PremisesSpec(la15IndigoLoomSilkDyeworks, [179, 158, 142]),
  c5_prem_brass_pendulum_clockmaker_shop: la15PremisesSpec(la15BrassPendulumClockmakerShop, [171, 179, 145]),
  c5_prem_sunlit_bay_florist_conservatory: la15PremisesSpec(la15SunlitBayFloristConservatory, [171, 174, 153]),
});

export function upgradePremisesEntry(entry) {
  const cfg = PREMISES_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  if (cfg.isLa) {
    const voxelM = cfg.vs ?? PREM_VS;
    const minY = cfg.minY ?? 0;
    const upgraded = upgrade(entry, cfg.build, voxelM, cfg.span, {
      allowSubmergedBelowZero: true,
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    });
    const halfW = upgraded.bounds.max.x;
    const halfD = upgraded.bounds.max.z;
    const maxY = +(upgraded.bounds.max.y + minY).toFixed(5);
    const bounds = Object.freeze({
      min: Object.freeze({ x: upgraded.bounds.min.x, y: minY, z: upgraded.bounds.min.z }),
      max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
    });
    const base = entry.buildingMeta;
    const doorW = cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? base.doorClearWidthM;
    const doorH = cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? base.doorClearHeightM;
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
    const colliders = Object.freeze(
      (upgraded.colliders || []).map((c) => {
        if (!c.bounds) return c;
        if (c.tag === 'foundation_plinth') {
          return Object.freeze({
            ...c,
            bounds: Object.freeze({
              min: Object.freeze({ x: bounds.min.x, y: minY, z: bounds.min.z }),
              max: Object.freeze({ x: bounds.max.x, y: 0, z: bounds.max.z }),
            }),
          });
        }
        const cMinY = Math.max(minY, Math.min(maxY - 0.05, +(c.bounds.min.y).toFixed(5)));
        const cMaxY = Math.max(cMinY + 0.05, Math.min(maxY, +(c.bounds.max.y).toFixed(5)));
        return Object.freeze({
          ...c,
          bounds: Object.freeze({
            min: Object.freeze({ x: c.bounds.min.x, y: cMinY, z: c.bounds.min.z }),
            max: Object.freeze({ x: c.bounds.max.x, y: cMaxY, z: c.bounds.max.z }),
          }),
        });
      })
    );
    const floor0 = base.floors[0];
    const floors = Object.freeze([
      Object.freeze({
        ...floor0,
        bottomY: round4(minY),
        topY: 0,
        minX: round4(-halfW + 0.5),
        maxX: round4(halfW - 0.5),
        minZ: round4(-halfD + 0.5),
        maxZ: round4(halfD - 0.5),
      }),
    ]);
    const buildingMeta = Object.freeze({
      ...base,
      stories: cfg.spec.stories ?? base.stories,
      voxelSizeMeters: voxelM,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      colliders,
      portals,
      floors,
      zeroFloatingVoxelsVerified: true,
    });
    const plaqueX = round4(Math.min(halfW - 0.5, 1.25));
    const interactionSockets = Object.freeze(
      (entry.interactionSockets || []).map((sock) => {
        if (sock.socketRole === 'premises_lease_plaque') {
          return Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform('premises_lease_plaque_approach', { x: plaqueX, y: 0, z: round4(halfD + 0.85) }, Math.PI),
            contactLocal: makeSocketTransform('premises_lease_plaque', { x: plaqueX, y: 1.35, z: round4(halfD + 0.15) }, 0),
            exitLocal: makeSocketTransform('premises_lease_plaque_exit', { x: plaqueX, y: 0, z: round4(halfD + 1.05) }, 0),
          });
        }
        if (sock.socketRole === 'premises_primary_workstation') {
          return Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform('premises_primary_workstation_approach', { x: 0, y: 0, z: 0.75 }, Math.PI),
            contactLocal: makeSocketTransform('premises_primary_workstation', { x: 0, y: 0.25, z: 0 }, 0),
            exitLocal: makeSocketTransform('premises_primary_workstation_exit', { x: 0.65, y: 0, z: 0.75 }, 0),
          });
        }
        if (sock.socketRole === 'premises_main_entrance') {
          return Object.freeze({
            ...sock,
            approachLocal: makeSocketTransform('premises_main_entrance_approach', { x: 0, y: 0, z: round4(halfD + 1.1) }, Math.PI),
            contactLocal: makeSocketTransform('premises_main_entrance', { x: 0, y: 0, z: halfD }, Math.PI),
            exitLocal: makeSocketTransform('premises_main_entrance_exit', { x: 0, y: 0, z: round4(halfD - 0.9) }, Math.PI),
          });
        }
        return sock;
      })
    );
    const submergedExtra =
      minY < 0
        ? {
            interiorMode: 'procedural',
            foundationMeta: Object.freeze({
              plinthDepthM: round4(-minY),
              slopeAnchors: Object.freeze([
                Object.freeze({ x: -round4(halfW), y: minY, z: -round4(halfD) }),
                Object.freeze({ x: round4(halfW), y: minY, z: -round4(halfD) }),
                Object.freeze({ x: -round4(halfW), y: minY, z: round4(halfD) }),
                Object.freeze({ x: round4(halfW), y: minY, z: round4(halfD) }),
              ]),
            }),
          }
        : {};
    return Object.freeze({
      ...upgraded,
      bounds,
      colliders,
      buildingMeta,
      interactionSockets,
      ...submergedExtra,
    });
  }

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const [xMin, zMin] = cfg.minXZ;
  const { span } = cfg;
  const X = (i) => round4((i - xMin - span[0] / 2) * PREM_VS);
  const Z = (i) => round4((i - zMin - span[2] / 2) * PREM_VS);

  const submergeM = cfg.w02 ? round4(W02_GRADE * PREM_VS) : 0.25;
  const doorW = 27 / 16; // 1.6875m (>= 1.6m)
  const doorH = 38 / 16; // 2.375m (>= 2.25m)
  const floorTop1M = round4(cfg.treads * 3 * PREM_VS);
  const wallTopM = round4(6.25);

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
  function addWall(x0, z0, x1, z1, y0 = 0, y1 = wallTopM) {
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
  addWall(a, d - 4, mid - 14, d + 1);
  addWall(mid + 15, d - 4, b + 1, d + 1);
  addWall(mid - 14, d - 4, mid + 15, d + 1, doorH, wallTopM);

  const frozenColliders = Object.freeze(colliders);
  const buildingMeta = Object.freeze({
    ...base,
    colliders: frozenColliders,
    portals,
    stories: 2,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    floors: Object.freeze([
      Object.freeze({ ...floor0, bottomY: round4(-submergeM), topY: 0 }),
      Object.freeze({
        ...floor0,
        id: floor0.id + 1,
        floorId: 1,
        bottomY: round4(floorTop1M - 0.1875),
        topY: floorTop1M,
      }),
    ]),
  });

  const doorX = X(mid + 0.5);
  const frontZ = Z(d + 1);
  const plaqueX = X(mid + 20);
  const wsX = X(cfg.zoneA[0]);
  const wsZ = Z(cfg.zoneA[1]);

  const interactionSockets = Object.freeze(
    entry.interactionSockets.map((sock) => {
      if (sock.socketRole === 'premises_lease_plaque') {
        return Object.freeze({
          ...sock,
          approachLocal: makeSocketTransform(
            'premises_lease_plaque_approach',
            { x: plaqueX, y: 0, z: round4(frontZ + 0.85) },
            Math.PI
          ),
          contactLocal: makeSocketTransform(
            'premises_lease_plaque',
            { x: plaqueX, y: 1.35, z: round4(frontZ + 0.15) },
            0
          ),
          exitLocal: makeSocketTransform(
            'premises_lease_plaque_exit',
            { x: plaqueX, y: 0, z: round4(frontZ + 1.05) },
            0
          ),
        });
      }
      if (sock.socketRole === 'premises_primary_workstation') {
        return Object.freeze({
          ...sock,
          approachLocal: makeSocketTransform(
            'premises_primary_workstation_approach',
            { x: wsX, y: 0, z: round4(wsZ + 0.75) },
            Math.PI
          ),
          contactLocal: makeSocketTransform(
            'premises_primary_workstation',
            { x: wsX, y: 0.25, z: wsZ },
            0
          ),
          exitLocal: makeSocketTransform(
            'premises_primary_workstation_exit',
            { x: round4(wsX + 0.65), y: 0, z: round4(wsZ + 0.75) },
            0
          ),
        });
      }
      if (sock.socketRole === 'premises_main_entrance') {
        return Object.freeze({
          ...sock,
          approachLocal: makeSocketTransform(
            'premises_main_entrance_approach',
            { x: doorX, y: 0, z: round4(frontZ + 1.1) },
            Math.PI
          ),
          contactLocal: makeSocketTransform(
            'premises_main_entrance',
            { x: doorX, y: 0, z: frontZ },
            Math.PI
          ),
          exitLocal: makeSocketTransform(
            'premises_main_entrance_exit',
            { x: doorX, y: 0, z: round4(frontZ - 0.9) },
            Math.PI
          ),
        });
      }
      return sock;
    })
  );

  const w02Rt = cfg.w02 ? buildW02RuntimeMetadata(cfg, cfg.minXZ, span) : null;

  const upgraded = upgrade(entry, cfg.build, PREM_VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    interactionSockets,
    allowSubmergedBelowZero: true,
    ...(w02Rt
      ? {
          interiorMode: 'procedural',
          shellSpec: w02Rt.shellSpec,
          foundationMeta: w02Rt.foundationMeta,
          ...(w02Rt.glassPanes ? { glassPanes: w02Rt.glassPanes } : {}),
          ...(w02Rt.clothParts ? { clothParts: w02Rt.clothParts } : {}),
        }
      : {}),
  });

  return Object.freeze({
    ...upgraded,
    bounds: Object.freeze({
      min: Object.freeze({ ...upgraded.bounds.min, y: round4(-submergeM) }),
      max: Object.freeze({ ...upgraded.bounds.max, y: round4(upgraded.bounds.max.y - submergeM) }),
    }),
  });
}
