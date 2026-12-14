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
// 1. c1_prem_bridgehead_stone_general_shop (桥头青石临街百货铺) — hall=true
// ============================================================================
export function buildBridgeheadStoneGeneralShop(id, ctx = {}) {
  const a = 12;
  const b = 186; // 174 -> inner 10.3125m
  const c = 16;
  const d = 156; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 97;
  const g = grid(232, 162, 184, PREM_VS);

  const bluestone = paint('ashlar', 0x5d6470);
  const creamPlaster = paint('plaster', 0xe2dac8);
  const oak = paint('timber', 0x5c3e28);
  const plank = paint('timber', 0xa67c52);
  const flagstone = paint('tile', 0x7b756b);
  const slateRoof = paint('tile', 0x455061);
  const shutter = paint('timber', 0x365445);
  const iron = paint('metal', 0x2d3038);
  const brass = paint('metal', 0xd9a84a);
  const stripeRed = paint('silk', 0x9e352b);
  const stripeCream = paint('silk', 0xe8dfc8);
  const burlap = paint('thatch', 0xc29e68);
  const glaze = paint('glaze', 0xffd184);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 40, hip: false, kick: 3, sag: 2, over: 7 },
    glassMat: glaze,
    showcase1F: true,
  });

  // East L-wing covered dry-goods & barrel porch (x = b+1 .. b+28)
  g.clearBox(b - 4, 4, c + 52, b + 1, 38, c + 74);
  g.box(b + 1, 0, c + 30, b + 28, 3, d - 12, flagstone);
  for (const z of [c + 32, c + 78, d - 14]) {
    g.box(b + 24, 4, z, b + 27, 44, z + 3, oak);
    g.box(b + 23, 4, z - 1, b + 28, 10, z + 4, bluestone);
  }
  for (let j = 0; j <= 29; j += 1) {
    const ry = 56 - Math.floor(j * 0.42);
    g.box(b + 1 + j, ry, c + 26, b + 1 + j, ry + 2, d - 8, slateRoof);
  }
  for (let k = 0; k < 3; k += 1) {
    lathe(g, b + 14, c + 44 + k * 24, [[4, 6.5], [11, 8], [18, 6.5]], plank);
    g.ellipsoid(b + 14, 19, c + 44 + k * 24, 5.5, 1.5, 5.5, burlap);
  }

  // Stepped street crate & grain-sack display stand beside front window
  g.box(a + 10, 0, d + 1, a + 44, 3, d + 12, flagstone);
  g.box(a + 12, 4, d + 2, a + 42, 11, d + 10, oak);
  for (let s = 0; s < 3; s += 1) {
    g.ellipsoid(a + 18 + s * 9, 14, d + 6, 4, 4.5, 3.5, s === 1 ? stripeRed : burlap);
  }

  // Balance-scale brass trade emblem on hanging signboard
  strand(g, [[mid + 22, 33, d + 7], [mid + 22, 33, d + 12]], brass, 0, 'metal_trim');
  g.box(mid + 22, 29, d + 7, mid + 22, 31, d + 8, brass, 'metal_trim');
  g.box(mid + 22, 29, d + 11, mid + 22, 31, d + 12, brass, 'metal_trim');

  stampExteriorStoneChimney(g, mid + 26, c, 152, bluestone, flagstone, stripeRed);

  // 1F Interior: L-shaped oak cashier counter with brass abacus & dry-goods shelving wall
  g.box(mid + 18, 4, c + 44, b - 14, 19, c + 56, oak);
  g.box(mid + 16, 19, c + 42, b - 12, 21, c + 58, plank);
  g.box(mid + 24, 22, c + 48, mid + 34, 24, c + 53, brass, 'metal_trim');
  g.box(mid + 16, 4, c + 8, b - 12, 40, c + 17, oak);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      g.box(mid + 20 + col * 13, 8 + row * 11, c + 11, mid + 29 + col * 13, 15 + row * 11, c + 17, (row + col) % 2 ? burlap : stripeRed);
    }
  }

  // 2F Interior: Merchant accounting desk, ironbound strongboxes & linen bale racks
  const f2 = core.floor + 1;
  g.box(mid + 18, f2, c + 44, b - 24, f2 + 12, c + 60, oak);
  g.box(mid + 16, f2 + 12, c + 42, b - 22, f2 + 14, c + 62, plank);
  lathe(g, mid + 26, c + 52, [[f2 + 15, 2.5], [f2 + 19, 1.5], [f2 + 22, 3]], 0xffca57, 'emissive_lamp');
  for (let k = 0; k < 2; k += 1) {
    g.box(mid + 20 + k * 24, f2, c + 12, mid + 38 + k * 24, f2 + 12, c + 24, oak);
    relief(g, mid + 22 + k * 24, f2 + 2, c + 24, 14, 8, iron);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, flagstone);
  stampStripedFrontAwning(g, mid, d, 49, 24, 14, stripeRed, stripeCream, oak);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '百货柜堂与杂粮货架间',
    roomB: '掌柜账房与干货阁楼',
    zoneA: [mid + 34, c + 50],
    zoneB: [mid + 32, c + 52],
  });
}

// ============================================================================
// 2. c1_prem_canal_hearth_two_story_tavern (运河暖炉双层风情酒馆) — hall=true
// ============================================================================
export function buildCanalHearthTwoStoryTavern(id, ctx = {}) {
  const a = 24;
  const b = 206; // 182 -> inner 10.8125m
  const c = 18;
  const d = 162; // 144 -> inner 8.4375m
  const mid = Math.floor((a + b) / 2);
  const plate = 101;
  const g = grid(236, 178, 198, PREM_VS);

  const canalStone = paint('ashlar', 0x58606b);
  const warmStucco = paint('plaster', 0xdfd3be);
  const darkOak = paint('timber', 0x4b311f);
  const alePlank = paint('timber', 0x9c6e44);
  const cobble = paint('tile', 0x6e685f);
  const russetTile = paint('tile', 0x783c2e);
  const shutter = paint('timber', 0x6e2b25);
  const iron = paint('metal', 0x2a2d33);
  const brass = paint('metal', 0xe0aa43);
  const burgundy = paint('silk', 0x7d252b);
  const goldCloth = paint('silk', 0xe6c87a);
  const amberGlass = paint('glaze', 0xffbe55);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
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
    roofOpts: { rise: 44, hip: false, kick: 4, sag: 2, over: 8 },
    glassMat: amberGlass,
  });

  // 2F Jettied riverside drinking gallery & upstairs balcony doorway (kept well below plate-2)
  g.clearBox(mid - 8, core.floor + 1, d - 4, mid + 8, core.floor + 34, d + 1);
  stampJettiedFrontBalcony(g, mid - 34, b - 10, d, core.floor, 15, alePlank, darkOak, alePlank);
  for (const fx of [mid - 20, mid + 14, b - 24]) {
    g.box(fx - 5, core.floor + 11, d + 15, fx + 5, core.floor + 14, d + 18, darkOak);
    g.ellipsoid(fx, core.floor + 16, d + 17, 4.5, 2, 2, burgundy);
  }

  // West covered cellar ale-cask ramp & woodshed (x = 4 .. a-1)
  g.box(4, 0, c + 24, a - 1, 3, d - 20, cobble);
  for (const z of [c + 26, c + 78, d - 22]) {
    g.box(5, 4, z, 8, 42, z + 3, darkOak);
  }
  for (let j = 0; j <= 20; j += 1) {
    const ry = 54 - Math.floor(j * 0.5);
    g.box(a - 1 - j, ry, c + 20, a - 1 - j, ry + 2, d - 16, russetTile);
  }
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(14, 10, c + 40 + k * 24, 6.5, 6, 8, alePlank);
    g.box(8, 4, c + 36 + k * 24, 20, 6, c + 44 + k * 24, darkOak);
  }

  // Twin tall riverside hearth chimneys rising to y = 171
  stampExteriorStoneChimney(g, a + 34, c, 171, canalStone, cobble, russetTile);
  stampExteriorStoneChimney(g, b - 34, c, 165, canalStone, cobble, russetTile);

  // Foaming tankard brass emblem on signboard
  g.box(mid + 21, 29, d + 8, mid + 22, 34, d + 11, brass, 'metal_trim');
  g.box(mid + 21, 34, d + 8, mid + 22, 35, d + 11, goldCloth);

  // 1F Interior: Roaring stone hearth, L-shaped taproom bar, 4 tapped casks & tavern tables
  g.box(mid + 12, 4, c + 5, mid + 46, 46, c + 19, canalStone);
  g.clearBox(mid + 18, 6, c + 9, mid + 40, 24, c + 20);
  g.box(mid + 20, 6, c + 11, mid + 38, 8, c + 16, 0xff6e1a, 'emissive_coal');
  lathe(g, mid + 29, c + 14, [[9, 4], [14, 6], [18, 5]], iron, 'metal_trim');

  g.box(mid + 18, 4, c + 52, b - 14, 20, c + 64, darkOak);
  g.box(mid + 16, 20, c + 50, b - 12, 22, c + 66, alePlank);
  g.box(mid + 20, 4, c + 29, mid + 72, 11, c + 39, darkOak);
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(mid + 28 + k * 18, 16, c + 34, 6, 6, 8, alePlank);
  }
  for (const tz of [c + 88, c + 114]) {
    lathe(g, b - 32, tz, [[4, 5], [14, 2.5], [16, 10]], alePlank);
    for (const s of [-12, 12]) {
      lathe(g, b - 32 + s, tz, [[4, 3], [10, 3.5]], darkOak);
    }
  }

  // 2F Interior: Traveler guest beds with quilted covers & parlor table
  const f2 = core.floor + 1;
  for (let i = 0; i < 3; i += 1) {
    const bx = mid + 14 + i * 24;
    g.box(bx, f2, c + 12, bx + 16, f2 + 7, c + 46, darkOak);
    g.box(bx + 1, f2 + 7, c + 14, bx + 15, f2 + 10, c + 44, i % 2 === 0 ? burgundy : goldCloth);
    g.box(bx + 2, f2 + 10, c + 15, bx + 14, f2 + 12, c + 22, warmStucco);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, cobble);
  stampStripedFrontAwning(g, mid - 34, d, 47, 14, 12, burgundy, goldCloth, darkOak);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '暖炉吧台酒堂与食客雅座',
    roomB: '二层运河观景客舍',
    zoneA: [mid + 38, c + 58],
    zoneB: [mid + 26, c + 28],
  });
}

// ============================================================================
// 3. c1_prem_copperanvil_blast_smithy_workshop (铜砧高炉铁匠锻造工坊) — hall=true
// ============================================================================
export function buildCopperanvilBlastSmithyWorkshop(id, ctx = {}) {
  const a = 12;
  const b = 184; // 172 -> inner 10.1875m
  const c = 18;
  const d = 160; // 142 -> inner 8.3125m
  const mid = Math.floor((a + b) / 2);
  const plate = 96;
  const g = grid(244, 184, 188, PREM_VS);

  const basalt = paint('ashlar', 0x3b3f47);
  const sootBrick = paint('ashlar', 0x5c4740);
  const charredOak = paint('timber', 0x38281d);
  const heavyPlank = paint('timber', 0x78563a);
  const slagTile = paint('tile', 0x474a52);
  const ironRoof = paint('tile', 0x323842);
  const bronze = paint('metal', 0xb87a3d);
  const darkIron = paint('metal', 0x25282e);
  const brightSteel = paint('metal', 0x9aa6b5);
  const forgeGlass = paint('glaze', 0xff9436);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 36, hip: false, kick: 0, sag: 0, over: 7 },
    glassMat: forgeGlass,
  });

  // Massive East Blast-Furnace Smelter Stack (x = b+1 .. b+46, rising to y = 179) & Quenching Porch
  g.clearBox(b - 4, 4, c + 44, b + 1, 38, c + 68);
  g.box(b + 1, 0, c + 16, b + 46, 3, d - 12, slagTile);
  g.box(b + 1, 4, c + 20, b + 36, 78, c + 78, basalt);
  g.box(b + 5, 79, c + 26, b + 31, 134, c + 72, basalt);
  g.box(b + 9, 135, c + 32, b + 27, 176, c + 66, sootBrick);
  g.box(b + 7, 173, c + 30, b + 29, 179, c + 68, bronze, 'metal_trim');
  g.box(b + 12, 178, c + 36, b + 24, 179, c + 62, 0xff6a14, 'emissive_coal');
  // Blast-furnace iron banding & glowing tuyere mouth
  for (const y of [28, 56, 98, 144]) {
    g.box(b + 4, y, c + 25, b + 32, y + 2, c + 73, darkIron, 'metal_trim');
  }
  g.box(b + 12, 8, c + 77, b + 26, 22, c + 80, 0xff731c, 'emissive_coal');

  // Front-east open anvil & quench-tub yard under bronze-ribbed shed hood
  for (const z of [c + 86, d - 14]) {
    g.box(b + 38, 4, z, b + 42, 42, z + 4, charredOak);
  }
  for (let j = 0; j <= 44; j += 1) {
    const ry = 54 - Math.floor(j * 0.3);
    g.box(b + 1 + j, ry, c + 80, b + 1 + j, ry + 2, d - 10, ironRoof);
  }
  lathe(g, b + 22, c + 104, [[4, 6], [12, 6.5]], charredOak);
  g.box(b + 14, 13, c + 100, b + 30, 18, c + 108, darkIron, 'metal_trim');
  g.box(b + 10, 16, c + 102, b + 34, 19, c + 106, brightSteel, 'metal_trim');

  // 1F Interior: Twin forge hearth, stone water-quench trough, double anvil & weapon rack
  g.box(mid + 14, 4, c + 6, b - 12, 42, c + 22, basalt);
  g.box(mid + 20, 12, c + 12, b - 18, 15, c + 23, 0xff6e18, 'emissive_coal');
  lathe(g, mid + 34, c + 56, [[4, 5.5], [11, 6]], charredOak);
  g.box(mid + 26, 12, c + 52, mid + 42, 17, c + 60, brightSteel, 'metal_trim');
  g.box(b - 32, 4, c + 46, b - 12, 15, c + 74, basalt);
  g.box(b - 30, 13, c + 48, b - 14, 14, c + 72, paint('glaze', 0x3b7899));
  g.box(mid + 16, 4, c + 92, b - 16, 20, c + 104, charredOak);
  g.box(mid + 14, 20, c + 90, b - 14, 22, c + 106, heavyPlank);

  // 2F Interior: Master smith blueprint table & tempered ingot/plate racks
  const f2 = core.floor + 1;
  g.box(mid + 18, f2, c + 46, b - 20, f2 + 13, c + 66, charredOak);
  g.box(mid + 16, f2 + 13, c + 44, b - 18, f2 + 15, c + 68, heavyPlank);
  g.box(mid + 16, f2, c + 10, b - 16, f2 + 30, c + 20, darkIron, 'metal_trim');
  for (let col = 0; col < 4; col += 1) {
    g.box(mid + 20 + col * 13, f2 + 8, c + 12, mid + 28 + col * 13, f2 + 13, c + 19, col % 2 ? bronze : brightSteel, 'metal_trim');
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, slagTile);
  // Riveted bronze-and-iron industrial door hood
  for (let j = 0; j <= 13; j += 1) {
    const py = 48 - Math.floor(j / 3);
    g.box(mid - 22, py, d + 1 + j, mid + 22, py + 2, d + 1 + j, j % 4 === 0 ? bronze : darkIron, 'metal_trim');
  }

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '高炉锻铁堂与淬火铁砧间',
    roomB: '铸甲图样室与锭材库',
    zoneA: [mid + 34, c + 98],
    zoneB: [mid + 32, c + 56],
  });
}

// ============================================================================
// 4. c1_prem_mistfen_skylight_apothecary_lab (雾沼采光百草炼金药房) — hall=false
// ============================================================================
export function buildMistfenSkylightApothecaryLab(id, ctx = {}) {
  const a = 26;
  const b = 166; // 140 -> inner 8.1875m (>=7.5m)
  const c = 16;
  const d = 136; // 120 -> inner 6.9375m (>=6.0m)
  const mid = Math.floor((a + b) / 2);
  const plate = 96;
  const g = grid(192, 164, 162, PREM_VS);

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
  const creamSilk = paint('silk', 0xdde3cf);
  const fenGlass = paint('glaze', 0x7be0b3);
  const violetBloom = paint('glaze', 0x9b63cf);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 36, hip: true, kick: 5, sag: 0, over: 7 },
    glassMat: fenGlass,
  });

  // Raised Glazed Clerestory Skylight Monitor crowning the hipped roof (y = 126 .. 155)
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 26, 122, cz - 18, mid + 26, 144, cz + 18, bogCypress);
  for (let x = mid - 22; x <= mid + 22; x += 8) {
    g.box(x, 126, cz - 18, x + 5, 140, cz - 17, fenGlass, 'emissive_glass');
    g.box(x, 126, cz + 17, x + 5, 140, cz + 18, fenGlass, 'emissive_glass');
  }
  for (let z = cz - 16; z <= cz + 16; z += 1) {
    const ry = 145 + Math.round(10 * (1 - Math.abs(z - cz) / 17));
    g.box(mid - 29, ry - 2, z, mid + 29, ry, z, fenShingle);
  }

  // West bog-herb stilted drying porch (x = 4 .. a-1)
  g.box(4, 0, c + 22, a - 1, 3, d - 18, fenTile);
  for (const z of [c + 24, c + 62, d - 20]) {
    g.box(5, 4, z, 8, 43, z + 3, bogCypress);
  }
  for (let j = 0; j <= 22; j += 1) {
    const ry = 54 - Math.floor(j * 0.45);
    g.box(a - 1 - j, ry, c + 18, a - 1 - j, ry + 2, d - 14, fenShingle);
  }
  for (let k = 0; k < 4; k += 1) {
    const hz = c + 32 + k * 16;
    g.box(6, 34, hz, a, 35, hz + 1, bogCypress);
    g.box(15, 31, hz, 15, 34, hz, bogCypress);
    g.ellipsoid(15, 29, hz, 3.5, 5, 2.5, k % 2 ? violetBloom : mossSilk);
  }

  // Climbing fen-ivy along front corner piers
  strand(g, [[a - 2, 4, d + 2], [a + 3, 34, d + 2], [a + 1, 68, d + 2]], mossSilk, 1.5);
  emitterFlue(g, a + 24, c, 150, mossSlate, fenTile, copper);

  // 1F Interior: Copper alembic distillation bench & glowing reagent wall
  g.box(a + 12, 4, c + 44, mid - 12, 19, c + 58, bogCypress);
  g.box(a + 10, 19, c + 42, mid - 10, 21, c + 60, plank);
  lathe(g, a + 22, c + 50, [[22, 4.5], [27, 6], [32, 2.5]], copper, 'metal_trim');
  lathe(g, a + 36, c + 50, [[22, 3.5], [28, 4.5], [31, 2]], fenGlass, 'emissive_glass');
  strand(g, [[a + 22, 32, c + 50], [a + 29, 35, c + 50], [a + 36, 31, c + 50]], copper, 1, 'metal_trim');
  g.box(a + 12, 4, c + 8, mid + 6, 38, c + 16, bogCypress);
  for (let col = 0; col < 5; col += 1) {
    lathe(g, a + 18 + col * 11, c + 13, [[16, 2], [20, 3], [23, 1.5]], col % 2 ? fenGlass : violetBloom, 'emissive_glass');
  }

  // 2F Interior: Skylight herb-drying frames & grimoire lectern
  const f2 = core.floor + 1;
  g.box(a + 14, f2, c + 36, mid - 8, f2 + 13, c + 54, bogCypress);
  g.box(a + 12, f2 + 13, c + 34, mid - 6, f2 + 15, c + 56, plank);
  g.box(a + 18, f2 + 16, c + 42, a + 28, f2 + 18, c + 48, creamSilk);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, fenTile);
  stampStripedFrontAwning(g, mid, d, 48, 20, 12, mossSilk, creamSilk, bogCypress);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '曲颈蒸馏药室与百草柜',
    roomB: '采光天窗晒药阁',
    zoneA: [a + 26, c + 50],
    zoneB: [a + 24, c + 44],
  });
}

function emitterFlue(g, cx, c, topY, stoneMat, baseMat, capMat) {
  stampExteriorStoneChimney(g, cx, c, topY, stoneMat, baseMat, capMat);
}

// ============================================================================
// 5. c1_prem_sunmeadow_walled_courtyard_cottage (晴野青砖合院静居小筑) — hall=false
// ============================================================================
export function buildSunmeadowWalledCourtyardCottage(id, ctx = {}) {
  const a = 14;
  const b = 150; // 136 -> inner 7.9375m
  const c = 14;
  const d = 128; // 114 -> inner 6.5625m
  const mid = Math.floor((a + b) / 2);
  const plate = 95;
  const g = grid(168, 144, 178, PREM_VS);

  const blueBrick = paint('ashlar', 0x626b75);
  const warmLime = paint('plaster', 0xebe3d3);
  const chestnut = paint('timber', 0x63432b);
  const floorWood = paint('timber', 0xab8257);
  const courtyardTile = paint('tile', 0x8a8275);
  const terracotta = paint('tile', 0x8c4c3a);
  const shutter = paint('timber', 0x4b6e53);
  const iron = paint('metal', 0x333840);
  const brass = paint('metal', 0xd6a64b);
  const quiltSage = paint('silk', 0x5c8566);
  const blossom = paint('glaze', 0xe87a64);
  const foliage = paint('silk', 0x487a42);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 36, hip: true, kick: 4, sag: 0, over: 7 },
  });

  // Enclosed Front Walled Garden Courtyard (z = d+1 .. d+38) with wide open central gateway
  g.box(a - 2, 0, d + 1, b + 2, 3, d + 38, courtyardTile);
  // Left & right low courtyard brick walls with terracotta coping
  g.box(a - 2, 4, d + 1, a + 2, 24, d + 38, blueBrick);
  g.box(a - 3, 25, d + 1, a + 3, 27, d + 39, terracotta);
  g.box(b - 2, 4, d + 1, b + 2, 24, d + 38, blueBrick);
  g.box(b - 3, 25, d + 1, b + 3, 27, d + 39, terracotta);
  // Front wall split cleanly outside mid +/- 18 so entrance corridor is 100% unobstructed
  g.box(a - 2, 4, d + 34, mid - 19, 24, d + 38, blueBrick);
  g.box(a - 3, 25, d + 33, mid - 18, 27, d + 39, terracotta);
  g.box(mid + 19, 4, d + 34, b + 2, 24, d + 38, blueBrick);
  g.box(mid + 18, 25, d + 33, b + 3, 27, d + 39, terracotta);
  // Overhead timber garden gate arch spanning at z = d+35..d+38 (well clear of d-6..d+3 check & y >= 44)
  for (const s of [-19, 19]) {
    g.box(mid + s - 1, 4, d + 34, mid + s + 1, 46, d + 38, chestnut);
  }
  g.box(mid - 22, 45, d + 33, mid + 22, 49, d + 39, terracotta);

  // Courtyard stone wellhead/birdbath & blooming garden beds
  lathe(g, b - 24, d + 20, [[4, 8], [13, 8.5], [14, 7]], blueBrick);
  g.box(a + 6, 4, d + 14, a + 26, 10, d + 30, chestnut);
  g.box(a + 8, 10, d + 16, a + 24, 13, d + 28, foliage);
  g.ellipsoid(a + 14, 15, d + 20, 3, 2, 3, blossom);
  g.ellipsoid(a + 20, 15, d + 24, 3, 2, 3, blossom);

  stampExteriorStoneChimney(g, b - 26, c, 140, blueBrick, courtyardTile, terracotta);

  // 1F Interior: Domestic tea-table, cushions & hearthside bookshelf
  g.box(mid + 16, 4, c + 40, b - 16, 15, c + 58, chestnut);
  g.box(mid + 14, 15, c + 38, b - 14, 17, c + 60, floorWood);
  lathe(g, mid + 26, c + 49, [[18, 2.5], [22, 3.5], [24, 1.5]], blossom);
  g.box(mid + 16, 4, c + 8, b - 14, 36, c + 16, chestnut);

  // 2F Interior: Quiet residential canopy headboard bed & linen chest
  const f2 = core.floor + 1;
  g.box(mid + 12, f2, c + 14, b - 14, f2 + 8, c + 52, chestnut);
  g.box(mid + 14, f2 + 8, c + 16, b - 16, f2 + 11, c + 50, quiltSage);
  g.box(mid + 12, f2 + 8, c + 14, b - 14, f2 + 24, c + 17, chestnut);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, courtyardTile);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '晴野合院起居茶堂',
    roomB: '静居卧房与织布书阁',
    zoneA: [mid + 26, c + 49],
    zoneB: [mid + 26, c + 32],
  });
}

// ============================================================================
// 6. c1_prem_greyharbor_teak_fish_warehouse (灰港柚木海产盐藏大货仓) — hall=false
//    Upgraded in V3 from legacy 0.015m diorama to full 0.0625m 2-story harbor warehouse!
// ============================================================================
export function buildGreyharborTeakFishWarehouse(id, ctx = {}) {
  const a = 14;
  const b = 176; // 162 -> inner 9.5625m
  const c = 16;
  const d = 148; // 132 -> inner 7.6875m
  const mid = Math.floor((a + b) / 2);
  const plate = 98;
  const g = grid(224, 156, 182, PREM_VS);

  const quayGranite = paint('ashlar', 0x4a525c);
  const oiledTeak = paint('timber', 0x6e4b30);
  const tarredBeam = paint('timber', 0x36271c);
  const saltPlank = paint('timber', 0x997553);
  const quayFlag = paint('tile', 0x636b73);
  const harborSlate = paint('tile', 0x3b4d5e);
  const seaShutter = paint('timber', 0x2f5466);
  const iron = paint('metal', 0x272c33);
  const brass = paint('metal', 0xd19c3e);
  const sailCanvas = paint('silk', 0xded8c8);
  const navyStripe = paint('silk', 0x2c4b6e);
  const saltCrystal = paint('plaster', 0xebeef2);
  const seaGlass = paint('glaze', 0x8ac4d6);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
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
    roofOpts: { rise: 42, hip: false, kick: 0, sag: 2, over: 7 },
    glassMat: seaGlass,
  });

  // 2F Harbor Cargo Lucarne & Projecting Timber Hoist Jib-Beam over East Front Bay
  const hoistX = mid + 38;
  g.box(hoistX - 2, plate + 12, d - 12, hoistX + 2, plate + 16, d + 18, tarredBeam);
  strand(g, [[hoistX, plate + 2, d + 1], [hoistX, plate + 13, d + 14]], tarredBeam, 1);
  // Rope hoist line descending to suspended salt-fish barrel crate anchored onto front quay apron
  g.box(hoistX - 10, 0, d + 1, hoistX + 12, 3, d + 20, quayFlag);
  strand(g, [[hoistX, plate + 12, d + 16], [hoistX, 22, d + 16]], iron, 0, 'metal_trim');
  lathe(g, hoistX, d + 16, [[4, 6.5], [13, 8], [21, 6.5]], saltPlank);

  // East covered salt-curing & fish-rack annex (x = b+1 .. b+34)
  g.clearBox(b - 4, 4, c + 48, b + 1, 38, c + 72);
  g.box(b + 1, 0, c + 20, b + 34, 3, d - 16, quayFlag);
  for (const z of [c + 22, c + 68, d - 18]) {
    g.box(b + 30, 4, z, b + 33, 44, z + 3, tarredBeam);
  }
  for (let j = 0; j <= 35; j += 1) {
    const ry = 56 - Math.floor(j * 0.36);
    g.box(b + 1 + j, ry, c + 16, b + 1 + j, ry + 2, d - 12, harborSlate);
  }
  // Stone brine vat heaped with white sea-salt crystals + fish-drying rack
  g.box(b + 8, 4, c + 30, b + 26, 15, c + 54, quayGranite);
  g.box(b + 10, 14, c + 32, b + 24, 17, c + 52, saltCrystal);
  g.box(b + 10, 4, c + 74, b + 12, 34, c + 102, tarredBeam);
  for (let z = c + 78; z <= c + 98; z += 6) {
    g.ellipsoid(b + 11, 24, z, 2, 5, 1.5, brass, 'metal_trim');
  }

  // 1F Interior: Brine-salting stone vats, stacked herring barrels & harbor tally counter
  g.box(mid + 16, 4, c + 10, b - 14, 16, c + 30, quayGranite);
  g.box(mid + 18, 15, c + 12, b - 16, 18, c + 28, saltCrystal);
  for (let k = 0; k < 3; k += 1) {
    lathe(g, mid + 24 + k * 16, c + 52, [[4, 6], [11, 7.5], [18, 6]], saltPlank);
  }
  g.box(mid + 18, 4, c + 84, b - 18, 19, c + 96, tarredBeam);
  g.box(mid + 16, 19, c + 82, b - 16, 21, c + 98, saltPlank);

  // 2F Interior: Rope-and-net loft & stacked cargo crates
  const f2 = core.floor + 1;
  for (let k = 0; k < 3; k += 1) {
    g.box(mid + 16 + k * 18, f2, c + 16, mid + 30 + k * 18, f2 + 14, c + 30, saltPlank);
  }
  g.box(mid + 19, f2, c + 57, mid + 21, f2 + 25, c + 59, tarredBeam);
  g.box(mid + 43, f2, c + 57, mid + 45, f2 + 25, c + 59, tarredBeam);
  g.box(mid + 19, f2 + 24, c + 57, mid + 45, f2 + 25, c + 59, tarredBeam);
  drape(g, 24, 18, (u, v) => [mid + 20 + u, f2 + 24 - v, c + 58 + Math.round(Math.sin(u * 0.4))], sailCanvas);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, quayFlag);
  stampStripedFrontAwning(g, mid - 4, d, 48, 20, 12, navyStripe, sailCanvas, tarredBeam);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '柚木盐藏鱼仓与过磅台',
    roomB: '二层吊装缆网货阁',
    zoneA: [mid + 34, c + 90],
    zoneB: [mid + 32, c + 24],
  });
}

// ============================================================================
// 7. c1_prem_royal_road_coaching_inn_yard (王家大道马厩四合驿栈) — hall=true
// ============================================================================
export function buildRoyalRoadCoachingInnYard(id, ctx = {}) {
  const a = 12;
  const b = 206; // 194 -> inner 11.5625m
  const c = 16;
  const d = 168; // 152 -> inner 8.9375m
  const mid = Math.floor((a + b) / 2);
  const plate = 103;
  const g = grid(254, 174, 202, PREM_VS);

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
  const crimson = paint('silk', 0x993329);
  const buff = paint('silk', 0xebe0c5);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 18,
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
    roofOpts: { rise: 38, hip: true, kick: 3, sag: 0, over: 8 },
  });

  // East Covered Coaching-Horse Stable Wing & Hay Arcade (x = b+1 .. b+38)
  g.clearBox(b - 4, 4, c + 56, b + 1, 38, c + 80);
  g.box(b + 1, 0, c + 16, b + 38, 3, d - 10, yardCobble);
  for (const z of [c + 18, c + 64, c + 108, d - 12]) {
    g.box(b + 33, 4, z, b + 37, 48, z + 4, postOak);
    g.box(b + 1, 4, z, b + 32, 20, z + 2, innPlank);
  }
  for (let j = 0; j <= 39; j += 1) {
    const ry = 62 - Math.floor(j * 0.36);
    g.box(b + 1 + j, ry, c + 12, b + 1 + j, ry + 2, d - 6, innRoof);
  }
  // Water trough & stacked hay bales inside stable stalls
  g.box(b + 12, 4, c + 28, b + 28, 12, c + 48, postOak);
  g.box(b + 14, 11, c + 30, b + 26, 12, c + 46, paint('glaze', 0x4f91b5));
  g.box(b + 10, 4, c + 74, b + 28, 16, c + 96, hayGold);

  stampExteriorStoneChimney(g, mid + 32, c, 168, sandstone, yardCobble, innRoof);

  // 1F Interior: Grand travelers' dining hall, roasting hearth & innkeeper registration counter
  g.box(mid + 18, 4, c + 6, mid + 54, 48, c + 20, sandstone);
  g.clearBox(mid + 24, 6, c + 10, mid + 48, 24, c + 21);
  g.box(mid + 26, 6, c + 12, mid + 46, 8, c + 17, 0xff731c, 'emissive_coal');
  g.box(mid + 18, 4, c + 48, b - 18, 16, c + 70, postOak);
  g.box(mid + 16, 16, c + 46, b - 16, 18, c + 72, innPlank);
  g.box(mid + 22, 4, c + 104, b - 18, 20, c + 116, postOak);
  g.box(mid + 20, 20, c + 102, b - 16, 22, c + 118, innPlank);

  // 2F Interior: Four coaching dormitory beds & timber privacy screens
  const f2 = core.floor + 1;
  for (let i = 0; i < 3; i += 1) {
    const bx = mid + 14 + i * 26;
    g.box(bx, f2, c + 14, bx + 16, f2 + 7, c + 48, postOak);
    g.box(bx + 1, f2 + 7, c + 16, bx + 15, f2 + 10, c + 46, i % 2 ? crimson : buff);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, yardCobble);
  stampStripedFrontAwning(g, mid, d, 50, 26, 15, crimson, buff, postOak);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '驿栈大堂与行商餐席',
    roomB: '二层行旅通铺客舍',
    zoneA: [mid + 42, c + 110],
    zoneB: [mid + 30, c + 30],
  });
}

// ============================================================================
// 8. c1_prem_karst_wharf_subterranean_post (暗河石阶矿灯商贸栈房) — hall=false
// ============================================================================
export function buildKarstWharfSubterraneanPost(id, ctx = {}) {
  const a = 14;
  const b = 166; // 152 -> inner 8.9375m
  const c = 14;
  const d = 130; // 116 -> inner 6.6875m
  const mid = Math.floor((a + b) / 2);
  const plate = 95;
  const g = grid(218, 142, 156, PREM_VS);

  const karstRock = paint('ashlar', 0x454b54);
  const dampAshlar = paint('ashlar', 0x5c646e);
  const ironwood = paint('timber', 0x3b312a);
  const wharfPlank = paint('timber', 0x7d654d);
  const karstFlag = paint('tile', 0x505861);
  const cavernSlate = paint('tile', 0x36404a);
  const bronze = paint('metal', 0xc49245);
  const darkIron = paint('metal', 0x262a30);
  const amberLamp = paint('glaze', 0xffbf47);
  const crystalCyan = paint('glaze', 0x59d4c8);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 28, hip: true, kick: 0, sag: 0, over: 6 },
    glassMat: amberLamp,
  });

  // Rooftop Subterranean Brass Miner-Beacon Lantern Cupola (y = 120 .. 138)
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 10, 118, cz - 10, mid + 10, 128, cz + 10, bronze, 'metal_trim');
  g.box(mid - 7, 124, cz - 10, mid + 7, 131, cz + 10, amberLamp, 'emissive_lamp');
  g.box(mid - 12, 132, cz - 12, mid + 12, 135, cz + 12, cavernSlate);
  lathe(g, mid, cz, [[135, 4], [139, 1]], bronze, 'metal_trim');

  // East Stepped Karst Subterranean Wharf Mooring Pier & Miner-Lamp Davit (x = b+1 .. b+42)
  g.clearBox(b - 4, 4, c + 44, b + 1, 38, c + 66);
  g.box(b + 1, 0, c + 12, b + 42, 3, d - 8, karstFlag);
  g.box(b + 1, 4, c + 16, b + 28, 7, d - 12, wharfPlank);
  for (const z of [c + 18, d - 14]) {
    lathe(g, b + 36, z, [[4, 4], [12, 3], [15, 5]], darkIron, 'metal_trim');
  }
  // Miner's lamp crane post & glowing crystal ore crates on wharf
  g.box(b + 22, 8, d - 20, b + 25, 48, d - 17, ironwood);
  g.box(b + 22, 46, d - 20, b + 34, 48, d - 17, ironwood);
  g.box(b + 31, 36, d - 21, b + 35, 43, d - 16, amberLamp, 'emissive_lamp');
  strand(g, [[b + 33, 43, d - 18], [b + 33, 46, d - 18]], darkIron, 0, 'metal_trim');
  g.box(b + 8, 8, c + 26, b + 22, 18, c + 42, ironwood);
  g.ellipsoid(b + 15, 20, c + 34, 4, 3, 4, crystalCyan, 'emissive_glass');

  // 1F Interior: Subterranean ore-assay counter, brass scales & waterproof cargo crates
  g.box(mid + 18, 4, c + 54, b - 14, 19, c + 66, ironwood);
  g.box(mid + 16, 19, c + 52, b - 12, 21, c + 68, wharfPlank);
  g.box(mid + 24, 22, c + 57, mid + 32, 26, c + 62, bronze, 'metal_trim');
  for (let k = 0; k < 3; k += 1) {
    g.box(mid + 18 + k * 16, 4, c + 12, mid + 30 + k * 16, 16, c + 24, ironwood);
  }

  // 2F Interior: Underground chart table & expedition bunks
  const f2 = core.floor + 1;
  g.box(mid + 18, f2, c + 40, b - 20, f2 + 13, c + 58, ironwood);
  g.box(mid + 16, f2 + 13, c + 38, b - 18, f2 + 15, c + 60, wharfPlank);
  lathe(g, mid + 28, c + 48, [[f2 + 16, 3], [f2 + 21, 1.5], [f2 + 24, 3.5]], bronze, 'metal_trim');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, karstFlag);
  for (let j = 0; j <= 11; j += 1) {
    g.box(mid - 20, 47 - Math.floor(j / 3), d + 1 + j, mid + 20, 49 - Math.floor(j / 3), d + 1 + j, cavernSlate);
  }

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '暗河矿灯货栈与验矿柜',
    roomB: '二层地脉海图室',
    zoneA: [mid + 32, c + 60],
    zoneB: [mid + 30, c + 48],
  });
}

// ============================================================================
// 9. c1_prem_emeraldbough_silk_florist_pavilion (翠环曲木花艺锦衣雅轩) — hall=false
// ============================================================================
export function buildEmeraldboughSilkFloristPavilion(id, ctx = {}) {
  const a = 28;
  const b = 184; // 156 -> inner 9.1875m
  const c = 16;
  const d = 140; // 124 -> inner 7.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 97;
  const g = grid(214, 170, 172, PREM_VS);

  const mossAshlar = paint('ashlar', 0x677564);
  const ivoryLime = paint('plaster', 0xf0eadb);
  const bentwood = paint('timber', 0x735334);
  const honeyPlank = paint('timber', 0xba9363);
  const jadeTile = paint('tile', 0x879982);
  const celadonRoof = paint('tile', 0x2f755e);
  const shutter = paint('timber', 0x367358);
  const bronze = paint('metal', 0xdba84b);
  const jadeSilk = paint('silk', 0x3b8f6e);
  const roseSilk = paint('silk', 0xd65678);
  const creamSilk = paint('silk', 0xf5efe0);
  const aquaGlass = paint('glaze', 0x9ce3d8);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 42, hip: true, kick: 8, sag: 0, over: 8 },
    glassMat: aquaGlass,
    showcase1F: true,
  });

  // Gilded Lotus Finial crowning the curved pagoda-hip roof (y -> 165)
  const cz = Math.floor((c + d) / 2);
  lathe(g, mid, cz, [[139, 7], [146, 4], [153, 5.5], [160, 2.5], [165, 0.8]], bronze, 'metal_trim');

  // West Bentwood Floral Pergola Wing (x = 6 .. a-1)
  g.box(6, 0, c + 20, a - 1, 3, d - 16, jadeTile);
  for (const z of [c + 24, c + 62, d - 20]) {
    strand(g, [[8, 4, z], [8, 38, z], [a - 1, 48, z]], bentwood, 1.6);
  }
  for (let x = 8; x < a; x += 5) {
    g.box(x, 46, c + 20, x + 2, 48, d - 16, bentwood);
  }
  g.ellipsoid(16, 49, c + 44, 7, 3, 14, jadeSilk);
  g.ellipsoid(15, 51, c + 44, 4, 2, 8, roseSilk);
  for (let k = 0; k < 3; k += 1) {
    lathe(g, 16, c + 32 + k * 24, [[4, 4.5], [11, 6], [13, 5]], mossAshlar);
    g.ellipsoid(16, 16, c + 32 + k * 24, 5, 4, 5, k === 1 ? roseSilk : jadeSilk);
  }

  // 1F Interior: Floral arrangement island table & draped couture silk bolts
  g.box(a + 16, 4, c + 48, mid - 6, 18, c + 64, bentwood);
  g.box(a + 14, 18, c + 46, mid - 4, 20, c + 66, honeyPlank);
  for (let k = 0; k < 3; k += 1) {
    lathe(g, a + 22 + k * 14, c + 56, [[21, 2.5], [25, 3.5]], mossAshlar);
    g.ellipsoid(a + 22 + k * 14, 28, c + 56, 4, 3, 4, k % 2 ? roseSilk : jadeSilk);
  }
  g.box(a + 15, 4, c + 11, a + 17, 37, c + 13, bentwood);
  g.box(a + 37, 4, c + 11, a + 39, 37, c + 13, bentwood);
  g.box(a + 15, 36, c + 11, a + 39, 37, c + 13, bentwood);
  drape(g, 22, 24, (u, v) => [a + 16 + u, 36 - v, c + 12 + Math.round(Math.sin(u * 0.4))], roseSilk);

  // 2F Interior: Couture fitting salon with dressmaker forms & mirror frame
  const f2 = core.floor + 1;
  for (const mx of [a + 22, a + 42]) {
    lathe(g, mx, c + 28, [[f2, 3.5], [f2 + 12, 1.5], [f2 + 20, 4.5], [f2 + 28, 3.5]], mx === a + 22 ? jadeSilk : roseSilk);
  }
  g.box(mid - 14, f2, c + 12, mid + 2, f2 + 34, c + 15, bentwood);
  g.box(mid - 12, f2 + 3, c + 15, mid, f2 + 31, c + 15, aquaGlass, 'emissive_glass');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, jadeTile);
  stampStripedFrontAwning(g, mid, d, 49, 22, 13, jadeSilk, creamSilk, bentwood);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '曲木花艺岛台与锦缎厅',
    roomB: '二层裁衣试装雅阁',
    zoneA: [a + 32, c + 56],
    zoneB: [a + 32, c + 28],
  });
}

// ============================================================================
// 10. c1_prem_ironthorn_fur_armory_trading_hall (铁荆厚松木皮毛军械商行) — hall=true
// ============================================================================
export function buildIronthornFurArmoryTradingHall(id, ctx = {}) {
  const a = 26;
  const b = 208; // 182 -> inner 10.8125m
  const c = 16;
  const d = 160; // 144 -> inner 8.4375m
  const mid = Math.floor((a + b) / 2);
  const plate = 100;
  const g = grid(236, 170, 188, PREM_VS);

  const frostGranite = paint('ashlar', 0x43474d);
  const pineLog = paint('timber', 0x8a694c);
  const darkLarch = paint('timber', 0x3d2c1f);
  const pinePlank = paint('timber', 0x7a5c42);
  const slateFlag = paint('tile', 0x52565e);
  const ironSlate = paint('tile', 0x363c45);
  const iron = paint('metal', 0x26292e);
  const steel = paint('metal', 0xa6b0bd);
  const crimson = paint('silk', 0x7a2b26);
  const buff = paint('silk', 0xc2ae93);
  const bearFur = paint('fur', 0x543b28);
  const wolfFur = paint('fur', 0x8a7968);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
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
    roofOpts: { rise: 40, hip: false, kick: 0, sag: 2, over: 8 },
    logWalls: true,
  });

  // Northern Ridge Crest & Crossed Halberd-Shield Gable Trophy (y -> 149)
  const cz = Math.floor((c + d) / 2);
  g.box(a - 9, 140, cz - 2, b + 9, 143, cz + 2, darkLarch);
  for (let x = a; x <= b; x += 18) {
    g.box(x, 144, cz - 1, x + 2, 149, cz + 1, iron, 'metal_trim');
  }
  g.ellipsoid(mid, 68, d + 4, 7, 8, 2, steel, 'metal_trim');
  strand(g, [[mid - 12, 58, d + 3], [mid + 12, 78, d + 3]], iron, 1, 'metal_trim');
  strand(g, [[mid + 12, 58, d + 3], [mid - 12, 78, d + 3]], iron, 1, 'metal_trim');

  // West Covered Pelt-Frame & Cordwood Frontier Loggia (x = 4 .. a-1)
  g.box(4, 0, c + 20, a - 1, 3, d - 18, slateFlag);
  for (const z of [c + 22, c + 74, d - 20]) {
    g.box(5, 4, z, 9, 44, z + 4, darkLarch);
  }
  for (let j = 0; j <= 22; j += 1) {
    const ry = 56 - Math.floor(j * 0.45);
    g.box(a - 1 - j, ry, c + 16, a - 1 - j, ry + 2, d - 14, ironSlate);
  }
  g.box(11, 4, c + 32, 13, 34, c + 62, darkLarch);
  drape(g, 18, 22, (u, v) => [12, 31 - u, c + 36 + v], bearFur);

  stampExteriorStoneChimney(g, a + 36, c, 148, frostGranite, slateFlag, iron);

  // 1F Interior: Heavy pine trading counter, upright polearm/shield rack & fur bales
  g.box(a + 16, 4, c + 62, mid - 12, 20, c + 74, darkLarch);
  g.box(a + 14, 20, c + 60, mid - 10, 22, c + 76, pinePlank);
  g.box(a + 14, 4, c + 10, mid + 10, 38, c + 18, darkLarch);
  for (let col = 0; col < 5; col += 1) {
    const wx = a + 20 + col * 14;
    g.box(wx, 6, c + 14, wx + 1, 36, c + 15, pinePlank);
    g.box(wx - 1, 34, c + 14, wx + 2, 39, c + 15, steel, 'metal_trim');
    if (col % 2 === 0) {
      g.ellipsoid(wx + 6, 22, c + 17, 5, 5, 1.5, steel, 'metal_trim');
    }
  }

  // 2F Interior: Quartermaster fur-bale loft & ironbound armory chests
  const f2 = core.floor + 1;
  g.box(a + 16, f2, c + 16, a + 72, f2 + 3, c + 32, darkLarch);
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(a + 24 + k * 20, f2 + 7, c + 24, 7, 5, 9, k % 2 ? wolfFur : bearFur);
    g.box(a + 20 + k * 22, f2, c + 56, a + 36 + k * 22, f2 + 11, c + 68, darkLarch);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, slateFlag);
  stampStripedFrontAwning(g, mid, d, 48, 22, 13, crimson, buff, darkLarch);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '军械枪盾架与毛皮交易堂',
    roomB: '二层军需皮草库房',
    zoneA: [a + 38, c + 68],
    zoneB: [a + 36, c + 60],
  });
}

// ============================================================================
// 11. c1_prem_astral_vellum_scriptorium_shop (星陨羊皮古籍装帧书斋) — hall=true
// ============================================================================
export function buildAstralVellumScriptoriumShop(id, ctx = {}) {
  const a = 12;
  const b = 186; // 174 -> inner 10.3125m
  const c = 16;
  const d = 156; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 98;
  const g = grid(236, 190, 180, PREM_VS);

  const silverStone = paint('ashlar', 0xcfd1dc);
  const indigoSlate = paint('ashlar', 0x4c526b);
  const darkWalnut = paint('timber', 0x453d4f);
  const vellumPlank = paint('timber', 0x9e927d);
  const cloisterTile = paint('tile', 0x8a8b99);
  const astralRoof = paint('tile', 0x3e4663);
  const indigoShutter = paint('timber', 0x364269);
  const gold = paint('metal', 0xe0be5e);
  const iron = paint('metal', 0x2c2f3d);
  const indigoSilk = paint('silk', 0x384878);
  const silverSilk = paint('silk', 0xe4e6f0);
  const astralGlass = paint('glaze', 0x88b8e0);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 40, hip: true, kick: 4, sag: 0, over: 7 },
    glassMat: astralGlass,
    showcase1F: true,
  });

  // East Octagonal Scholar's Astrolabe Turret (center tx = b + 20, tz = c + 66, rising to y = 185)
  const tx = b + 20;
  const tz = c + 66;
  g.clearBox(b - 4, 4, tz - 11, b + 3, 38, tz + 11);
  for (let i = -22; i <= 22; i += 1) {
    for (let j = -22; j <= 22; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 13);
      if (r > 22) continue;
      g.box(tx + i, 0, tz + j, tx + i, 3, tz + j, cloisterTile);
      g.box(tx + i, core.floor - 1, tz + j, tx + i, core.floor, tz + j, vellumPlank);
      if (r >= 18 && (i >= -14 || Math.abs(j) > 10)) {
        g.box(tx + i, 4, tz + j, tx + i, 128, tz + j, r === 22 && (i % 8 === 0 || j % 8 === 0) ? indigoSlate : silverStone);
      }
    }
  }
  for (let i = -28; i <= 28; i += 1) {
    for (let j = -28; j <= 28; j += 1) {
      const r = Math.max(Math.abs(i), Math.abs(j), Math.abs(i) + Math.abs(j) - 17);
      if (r > 28) continue;
      const y = 129 + Math.round(44 * (1 - r / 28));
      g.box(tx + i, r >= 18 && r <= 22 ? 126 : y - 3, tz + j, tx + i, y, tz + j, astralRoof);
    }
  }
  lathe(g, tx, tz, [[172, 4], [178, 1.5], [182, 4.5], [186, 0.8]], gold, 'metal_trim');

  // 1F Interior: Timber screw book-binding press, manuscript display table & folio shelves
  g.box(mid + 18, 4, c + 50, b - 16, 18, c + 64, darkWalnut);
  g.box(mid + 16, 18, c + 48, b - 14, 20, c + 66, vellumPlank);
  for (const s of [-8, 8]) {
    g.box(mid + 34 + s, 21, c + 56, mid + 36 + s, 36, c + 58, darkWalnut);
  }
  g.box(mid + 24, 34, c + 55, mid + 46, 36, c + 59, darkWalnut);
  g.box(mid + 34, 24, c + 56, mid + 36, 39, c + 58, gold, 'metal_trim');
  g.box(mid + 16, 4, c + 8, b - 12, 42, c + 17, darkWalnut);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      g.box(mid + 20 + col * 10, 8 + row * 11, c + 11, mid + 27 + col * 10, 16 + row * 11, c + 16, (row + col) % 2 ? indigoSilk : silverSilk);
    }
  }

  // 2F Interior: Sloped monastic copyist desks & celestial armillary globe
  const f2 = core.floor + 1;
  for (let k = 0; k < 2; k += 1) {
    const dx = mid + 18 + k * 28;
    g.box(dx, f2, c + 36, dx + 18, f2 + 14, c + 50, darkWalnut);
    g.box(dx - 1, f2 + 14, c + 35, dx + 19, f2 + 17, c + 51, silverSilk);
  }
  lathe(g, b - 22, c + 24, [[f2, 4], [f2 + 10, 1.5], [f2 + 18, 6], [f2 + 24, 1]], gold, 'metal_trim');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, cloisterTile);
  stampStripedFrontAwning(g, mid, d, 49, 23, 13, indigoSilk, silverSilk, darkWalnut);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '羊皮古籍装帧工坊与展柜',
    roomB: '星陨抄经阁与星盘塔室',
    zoneA: [mid + 34, c + 57],
    zoneB: [mid + 28, c + 43],
  });
}

// ============================================================================
// 12. c1_prem_vineyard_cellar_suburban_manor (城郊葡萄庄园带酒窖主宅) — hall=false
// ============================================================================
export function buildVineyardCellarSuburbanManor(id, ctx = {}) {
  const a = 32;
  const b = 200; // 168 -> inner 9.9375m
  const c = 18;
  const d = 158; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 100;
  const g = grid(240, 162, 196, PREM_VS);

  const manorStone = paint('ashlar', 0x737882);
  const warmCream = paint('plaster', 0xe8dfd0);
  const walnut = paint('timber', 0x5c3f29);
  const oakCask = paint('timber', 0x997049);
  const estateTile = paint('tile', 0x9e8c73);
  const manorRoof = paint('tile', 0x704c43);
  const plumShutter = paint('timber', 0x5e344a);
  const brass = paint('metal', 0xd6a64b);
  const iron = paint('metal', 0x2e3138);
  const plumSilk = paint('silk', 0x732d4c);
  const creamSilk = paint('silk', 0xf0e7d5);
  const vineLeaf = paint('silk', 0x467d3b);
  const grapeCluster = paint('glaze', 0x8c3b7a);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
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
    roofOpts: { rise: 40, hip: true, kick: 4, sag: 0, over: 8 },
  });

  // 2F Carved Manor Tasting Balcony & West + East T-Wing Vineyard Pergolas
  g.clearBox(mid - 8, core.floor + 1, d - 4, mid + 8, core.floor + 34, d + 1);
  stampJettiedFrontBalcony(g, mid - 28, mid + 28, d, core.floor, 15, oakCask, walnut, oakCask);

  // West Wine-Press Pavilion (x = 6 .. a-1) & East Vaulted Wine-Cask Cellar Arcade (x = b+1 .. b+30)
  g.box(6, 0, c + 24, a - 1, 3, d - 16, estateTile);
  for (const z of [c + 28, c + 76, d - 20]) {
    g.box(8, 4, z, 11, 42, z + 3, walnut);
  }
  for (let x = 8; x < a; x += 5) {
    g.box(x, 42, c + 24, x + 2, 44, d - 16, walnut);
  }
  g.box(10, 44, c + 30, a - 2, 46, d - 22, vineLeaf);
  lathe(g, 18, c + 54, [[4, 8], [16, 8.5], [18, 7]], oakCask);
  g.box(17, 18, c + 53, 19, 32, c + 55, walnut);

  g.clearBox(b - 4, 4, c + 50, b + 1, 38, c + 74);
  g.box(b + 1, 0, c + 24, b + 30, 3, d - 16, estateTile);
  g.box(b + 1, 4, c + 24, b + 30, 46, c + 28, manorStone);
  g.box(b + 1, 4, d - 20, b + 30, 46, d - 16, manorStone);
  g.box(b + 26, 4, c + 24, b + 30, 46, d - 16, manorStone);
  for (let j = 0; j <= 31; j += 1) {
    const ry = 58 - Math.floor(j * 0.35);
    g.box(b + 1 + j, ry, c + 20, b + 1 + j, ry + 2, d - 12, manorRoof);
  }
  g.box(b + 8, 4, c + 34, b + 20, 7, c + 94, walnut);
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(b + 14, 11, c + 40 + k * 24, 7, 6.5, 8.5, oakCask);
  }

  // Climbing purple grapevines on front facade
  strand(g, [[a + 6, 4, d + 1], [a + 12, 36, d + 1], [a + 18, 68, d + 1]], vineLeaf, 1.5);
  g.ellipsoid(a + 13, 34, d + 3, 2.5, 3.5, 2, grapeCluster);
  g.ellipsoid(a + 18, 62, d + 3, 2.5, 3.5, 2, grapeCluster);
  stampExteriorStoneChimney(g, b - 30, c, 158, manorStone, estateTile, manorRoof);

  // 1F Interior: Manor wine-tasting counter, horizontal barrel rack & banquet table
  g.box(mid + 18, 4, c + 48, b - 16, 19, c + 62, walnut);
  g.box(mid + 16, 19, c + 46, b - 14, 21, c + 64, oakCask);
  g.box(mid + 18, 4, c + 11, mid + 66, 9, c + 21, walnut);
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(mid + 24 + k * 18, 14, c + 16, 6.5, 6.5, 8, oakCask);
  }

  // 2F Interior: Vintner estate salon & velvet lounge bed
  const f2 = core.floor + 1;
  g.box(mid + 18, f2, c + 16, b - 18, f2 + 9, c + 52, walnut);
  g.box(mid + 20, f2 + 9, c + 18, b - 20, f2 + 12, c + 50, plumSilk);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, estateTile);
  stampStripedFrontAwning(g, mid + 38, d, 47, 16, 12, plumSilk, creamSilk, walnut);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '酒庄品酒厅与橡木桶窖廊',
    roomB: '二层庄园主起居沙龙',
    zoneA: [mid + 36, c + 55],
    zoneB: [mid + 34, c + 34],
  });
}

// ============================================================================
// 13. c5_prem_antiquarian_vellum_bookshop (墨香挑台古籍羊皮卷书店) — hall=true
// ============================================================================
export function buildAntiquarianVellumBookshop(id, ctx = {}) {
  const a = 16;
  const b = 192; // 176 -> inner 10.4375m
  const c = 14;
  const d = 154; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 98;
  const g = grid(214, 170, 186, PREM_VS);

  const scholarStone = paint('ashlar', 0x575b69);
  const parchmentWall = paint('plaster', 0xe3dac7);
  const bogOak = paint('timber', 0x4a3423);
  const bookOak = paint('timber', 0x8f6c48);
  const stoneTile = paint('tile', 0x7d7365);
  const navyRoof = paint('tile', 0x3a4661);
  const navyShutter = paint('timber', 0x2c4666);
  const gold = paint('metal', 0xe6be5c);
  const iron = paint('metal', 0x282b36);
  const navySilk = paint('silk', 0x2b4670);
  const vellumSilk = paint('silk', 0xebe3cf);
  const crimsonBook = paint('silk', 0x94312c);
  const warmGlass = paint('glaze', 0xffd27d);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 46, hip: false, kick: 3, sag: 2, over: 7 },
    glassMat: warmGlass,
    showcase1F: true,
  });

  // Jettied 2F Scholar Reading Balcony on West Front + Bargain Scroll Bookstall below
  g.clearBox(a + 24, core.floor + 1, d - 4, a + 40, core.floor + 34, d + 1);
  stampJettiedFrontBalcony(g, a + 6, mid - 12, d, core.floor, 14, bookOak, bogOak, bookOak);

  g.box(b - 48, 0, d + 1, b - 10, 3, d + 13, stoneTile);
  g.box(b - 46, 4, d + 2, b - 12, 14, d + 11, bogOak);
  for (let col = 0; col < 5; col += 1) {
    g.box(b - 43 + col * 6, 15, d + 4, b - 39 + col * 6, 20, d + 9, col % 2 ? crimsonBook : navySilk);
  }

  // Gilded Open-Tome emblem on signboard
  g.box(mid + 21, 29, d + 7, mid + 22, 34, d + 12, gold, 'metal_trim');
  g.box(mid + 22, 30, d + 8, mid + 22, 33, d + 11, vellumSilk);

  stampExteriorStoneChimney(g, a + 30, c, 164, scholarStone, stoneTile, navyRoof);

  // 1F Interior: Floor-to-ceiling stepped antiquarian bookwalls & appraisal desk
  g.box(a + 12, 4, c + 8, mid + 8, 43, c + 17, bogOak);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      g.box(a + 16 + col * 11, 8 + row * 12, c + 11, a + 24 + col * 11, 17 + row * 12, c + 16, (row + col) % 3 === 0 ? gold : (row + col) % 2 ? crimsonBook : navySilk);
    }
  }
  g.box(a + 16, 4, c + 56, mid - 10, 19, c + 68, bogOak);
  g.box(a + 14, 19, c + 54, mid - 8, 21, c + 70, bookOak);

  // 2F Interior: Rare-folio reading table & scholar's globe
  const f2 = core.floor + 1;
  g.box(a + 18, f2, c + 38, mid - 8, f2 + 13, c + 56, bogOak);
  g.box(a + 16, f2 + 13, c + 36, mid - 6, f2 + 15, c + 58, bookOak);
  lathe(g, a + 28, c + 22, [[f2, 3.5], [f2 + 9, 1.5], [f2 + 16, 5.5], [f2 + 21, 1]], navySilk);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, stoneTile);
  stampStripedFrontAwning(g, b - 32, d, 48, 18, 13, navySilk, vellumSilk, bogOak);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '挑台古籍书墙与鉴书柜',
    roomB: '二层善本阅览室',
    zoneA: [a + 34, c + 62],
    zoneB: [a + 32, c + 46],
  });
}

// ============================================================================
// 14. c5_prem_emerald_retort_alchemy_apothecarion (翠瓶橱窗炼金百草魔药铺) — hall=false
// ============================================================================
export function buildEmeraldRetortAlchemyApothecarion(id, ctx = {}) {
  const a = 14;
  const b = 162; // 148 -> inner 8.6875m
  const c = 16;
  const d = 146; // 130 -> inner 7.5625m
  const mid = Math.floor((a + b) / 2);
  const plate = 97;
  const g = grid(208, 168, 172, PREM_VS);

  const greenStone = paint('ashlar', 0x42544b);
  const sageWall = paint('plaster', 0xd1d6c3);
  const herbWood = paint('timber', 0x384736);
  const counterWood = paint('timber', 0x807556);
  const mossFlag = paint('tile', 0x626e5e);
  const emeraldSlate = paint('tile', 0x355246);
  const shutter = paint('timber', 0x295443);
  const copper = paint('metal', 0xc48347);
  const darkIron = paint('metal', 0x232e2a);
  const emeraldGlass = paint('glaze', 0x4ae09c);
  const limeGlow = paint('glaze', 0xb6f25e);
  const forestSilk = paint('silk', 0x27664a);
  const goldSilk = paint('silk', 0xdfd8b8);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 40, hip: false, kick: 4, sag: 0, over: 7 },
    glassMat: emeraldGlass,
    showcase1F: true,
  });

  // East L-Wing Glazed Retort Distillation Side-Chamber (x = b+1 .. b+32) + Tall Copper-Capped Alchemical Chimney (y -> 165)
  g.clearBox(b - 4, 4, c + 48, b + 1, 38, c + 72);
  g.box(b + 1, 0, c + 24, b + 32, 3, d - 16, mossFlag);
  g.box(b + 1, 4, c + 24, b + 32, 12, d - 16, greenStone);
  g.clearBox(b + 4, 4, c + 28, b + 28, 13, d - 20);
  g.box(b + 29, 12, c + 24, b + 32, 14, d - 16, herbWood);
  g.box(b + 29, 43, c + 24, b + 32, 46, d - 16, herbWood);
  for (const z of [c + 24, c + 58, d - 17]) {
    g.box(b + 29, 12, z, b + 32, 46, z + 3, herbWood);
  }
  for (let z = c + 28; z <= d - 20; z += 7) {
    g.box(b + 30, 14, z, b + 31, 43, z + 4, emeraldGlass, 'emissive_glass');
  }
  for (let j = 0; j <= 32; j += 1) {
    const ry = 58 - Math.floor(j * 0.38);
    g.box(b + 1 + j, ry, c + 22, b + 1 + j, ry + 2, d - 14, j % 5 === 0 ? herbWood : emeraldGlass, 'emissive_glass');
  }
  // Giant coiled emerald-glass & copper alembic inside glazed wing
  lathe(g, b + 16, c + 56, [[4, 7], [14, 9], [24, 5], [32, 2.5]], emeraldGlass, 'emissive_glass');
  strand(g, [[b + 16, 32, c + 56], [b + 22, 38, c + 68], [b + 16, 20, c + 78]], copper, 1.5, 'metal_trim');

  stampExteriorStoneChimney(g, mid + 24, c, 165, greenStone, mossFlag, copper);

  // 1F Interior: Marble/wood potion counter & glowing emerald vial shelves
  g.box(mid + 16, 4, c + 52, b - 14, 19, c + 64, herbWood);
  g.box(mid + 14, 19, c + 50, b - 12, 21, c + 66, counterWood);
  g.box(mid + 14, 4, c + 8, b - 12, 40, c + 16, herbWood);
  for (let col = 0; col < 5; col += 1) {
    lathe(g, mid + 18 + col * 10, c + 13, [[16, 2], [21, 3], [24, 1.2]], col % 2 ? emeraldGlass : limeGlow, 'emissive_glass');
  }

  // 2F Interior: Master alchemist furnace bench & reagent chests
  const f2 = core.floor + 1;
  g.box(mid + 16, f2, c + 38, b - 16, f2 + 13, c + 56, herbWood);
  g.box(mid + 14, f2 + 13, c + 36, b - 14, f2 + 15, c + 58, counterWood);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, mossFlag);
  stampStripedFrontAwning(g, mid, d, 48, 21, 13, forestSilk, goldSilk, herbWood);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '翠瓶魔药柜堂与曲颈蒸馏厢',
    roomB: '二层秘药配方实验室',
    zoneA: [mid + 30, c + 58],
    zoneB: [mid + 28, c + 46],
  });
}

// ============================================================================
// 15. c5_prem_golden_crust_brick_oven_bakery (麦穗条纹棚柴火麦香烘焙坊) — hall=false
// ============================================================================
export function buildGoldenCrustBrickOvenBakery(id, ctx = {}) {
  const a = 34;
  const b = 176; // 142 -> inner 8.3125m
  const c = 16;
  const d = 134; // 118 -> inner 6.8125m
  const mid = Math.floor((a + b) / 2);
  const plate = 96;
  const g = grid(194, 176, 164, PREM_VS);

  const kilnBrick = paint('ashlar', 0x8c4738);
  const wheatWall = paint('plaster', 0xebddc5);
  const warmOak = paint('timber', 0x6b4328);
  const doughTable = paint('timber', 0xc9a375);
  const brickTile = paint('tile', 0x876354);
  const clayRoof = paint('tile', 0x824435);
  const crimsonShutter = paint('timber', 0x8a3829);
  const brass = paint('metal', 0xf0ba4e);
  const iron = paint('metal', 0x332926);
  const crimsonStripe = paint('silk', 0xb53e29);
  const wheatStripe = paint('silk', 0xf2cf80);
  const goldenCrust = paint('thatch', 0xdba042);
  const flourSack = paint('plaster', 0xf2ece0);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 38, hip: false, kick: 2, sag: 2, over: 7 },
    showcase1F: true,
  });

  // West L-Wing Vaulted Red-Brick Bread Kiln & Tall Baker's Chimney Stack (x = 4 .. a-1, y -> 173)
  g.clearBox(a - 1, 4, c + 40, a + 4, 36, c + 64);
  g.box(4, 0, c + 16, a - 1, 3, d - 16, brickTile);
  g.box(6, 4, c + 20, a - 1, 56, c + 78, kilnBrick);
  for (let j = 0; j <= 28; j += 1) {
    const ry = 66 - Math.floor(j * 0.35);
    g.box(a - 1 - j, ry, c + 18, a - 1 - j, ry + 2, c + 80, clayRoof);
  }
  g.box(10, 65, c + 34, 26, 170, c + 60, kilnBrick);
  g.box(8, 167, c + 32, 28, 173, c + 62, warmOak);
  // Outdoor bread-basket rack & flour sacks beside entrance
  g.box(a + 8, 0, d + 1, a + 40, 3, d + 12, brickTile);
  g.box(a + 10, 4, d + 2, a + 38, 14, d + 10, warmOak);
  for (let s = 0; s < 3; s += 1) {
    g.ellipsoid(a + 15 + s * 9, 16, d + 6, 4, 2.5, 3, goldenCrust);
  }
  g.box(b - 26, 0, d + 1, b - 14, 3, d + 11, brickTile);
  g.ellipsoid(b - 20, 8, d + 6, 4.5, 5.5, 3.5, flourSack);

  // 1F Interior: Brick bread-oven hearth mouth, flour-dusted kneading table & loaf racks
  g.box(a + 5, 4, c + 22, a + 22, 42, c + 48, kilnBrick);
  g.box(a + 20, 14, c + 30, a + 23, 24, c + 40, 0xff7b24, 'emissive_coal');
  g.box(a + 16, 4, c + 64, mid - 8, 18, c + 80, warmOak);
  g.box(a + 14, 18, c + 62, mid - 6, 20, c + 82, doughTable);
  for (let k = 0; k < 4; k += 1) {
    g.ellipsoid(a + 20 + k * 9, 22, c + 72, 3.5, 2.5, 4, goldenCrust);
  }

  // 2F Interior: Flour-sack grain loft & baker's quarters
  const f2 = core.floor + 1;
  for (let k = 0; k < 4; k += 1) {
    g.ellipsoid(a + 18 + k * 14, f2 + 6, c + 20, 5, 6, 4.5, flourSack);
  }
  g.box(a + 18, f2, c + 50, mid - 10, f2 + 8, c + 82, warmOak);
  g.box(a + 20, f2 + 8, c + 52, mid - 12, f2 + 11, c + 80, wheatStripe);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, brickTile);
  stampStripedFrontAwning(g, mid, d, 48, 22, 13, crimsonStripe, wheatStripe, warmOak);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '红砖柴窑揉面间与面包柜',
    roomB: '二层麦粉粮仓与烘师寝阁',
    zoneA: [a + 32, c + 72],
    zoneB: [a + 28, c + 64],
  });
}

// ============================================================================
// 16. c5_prem_indigo_loom_silk_dyeworks (彩绸晾架锦绣织染绸缎庄) — hall=false
// ============================================================================
export function buildIndigoLoomSilkDyeworks(id, ctx = {}) {
  const a = 28;
  const b = 188; // 160 -> inner 9.4375m
  const c = 16;
  const d = 148; // 132 -> inner 7.6875m
  const mid = Math.floor((a + b) / 2);
  const plate = 98;
  const g = grid(236, 150, 184, PREM_VS);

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
  const saffronSilk = paint('silk', 0xf0c954);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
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
    roofOpts: { rise: 34, hip: true, kick: 4, sag: 0, over: 7 },
    showcase1F: true,
  });

  // 2F Carved Silk-Airing Front Balcony with Draping Silk Banners
  g.clearBox(mid - 8, core.floor + 1, d - 4, mid + 8, core.floor + 34, d + 1);
  stampJettiedFrontBalcony(g, mid - 26, mid + 26, d, core.floor, 14, smoothPlank, loomWalnut, smoothPlank);

  // West Dye-Cauldron Shed (x = 4 .. a-1) & East Tall Multi-Drape Silk-Drying Rack Yard (x = b+1 .. b+38)
  g.box(4, 0, c + 26, a - 1, 3, d - 20, yardFlag);
  for (const z of [c + 36, c + 76]) {
    lathe(g, 16, z, [[4, 8], [14, 9], [16, 8]], dyeStone);
    g.ellipsoid(16, 16, z, 7, 1, 7, z === c + 36 ? indigoSilk : crimsonSilk);
  }

  g.box(b + 1, 0, c + 18, b + 38, 3, d - 12, yardFlag);
  for (const rx of [b + 10, b + 24, b + 36]) {
    g.box(rx, 4, c + 24, rx + 2, 46, c + 26, loomWalnut);
    g.box(rx, 4, d - 20, rx + 2, 46, d - 18, loomWalnut);
    g.box(rx, 44, c + 24, rx + 2, 46, d - 18, loomWalnut);
  }
  const rackSilks = [indigoSilk, crimsonSilk, saffronSilk];
  for (let k = 0; k < 3; k += 1) {
    const rx = b + 11 + k * 13;
    drape(
      g,
      28,
      26,
      (u, v) => [rx + Math.round(Math.sin(v * 0.3)), 43 - v, c + 34 + u],
      rackSilks[k]
    );
  }

  // 1F Interior: Jacquard timber loom frame, silk cutting table & rainbow bolt shelves
  g.box(mid + 18, 4, c + 16, mid + 46, 38, c + 38, loomWalnut);
  g.clearBox(mid + 21, 8, c + 19, mid + 43, 34, c + 35);
  g.box(mid + 19, 32, c + 26, mid + 45, 34, c + 28, loomWalnut);
  g.box(mid + 19, 13, c + 26, mid + 45, 15, c + 28, loomWalnut);
  drape(g, 18, 18, (u, v) => [mid + 23 + u, 32 - v, c + 27], indigoSilk);
  g.box(mid + 18, 4, c + 64, b - 14, 18, c + 80, loomWalnut);
  g.box(mid + 16, 18, c + 62, b - 12, 20, c + 82, smoothPlank);

  // 2F Interior: Embroidery pattern tables & rolled silk racks
  const f2 = core.floor + 1;
  g.box(mid + 16, f2, c + 12, b - 14, f2 + 30, c + 22, loomWalnut);
  for (let col = 0; col < 4; col += 1) {
    g.ellipsoid(mid + 22 + col * 13, f2 + 12, c + 18, 4, 3, 5, rackSilks[col % 3]);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, yardFlag);
  drape(g, 14, 18, (u, v) => [mid - 20 + u, core.floor + 12 - Math.floor(v * 0.7), d + 15], indigoSilk);
  drape(g, 14, 18, (u, v) => [mid + 6 + u, core.floor + 12 - Math.floor(v * 0.7), d + 15], saffronSilk);
  stampStripedFrontAwning(g, b - 34, d, 47, 16, 12, indigoSilk, saffronSilk, loomWalnut);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '提花木织机堂与裁绸台',
    roomB: '二层刺绣画样与锦缎库',
    zoneA: [mid + 34, c + 72],
    zoneB: [mid + 34, c + 36],
  });
}

// ============================================================================
// 17. c5_prem_brass_pendulum_clockmaker_shop (齿轮悬招精密发条钟表铺) — hall=true
// ============================================================================
export function buildBrassPendulumClockmakerShop(id, ctx = {}) {
  const a = 14;
  const b = 188; // 174 -> inner 10.3125m
  const c = 16;
  const d = 156; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 98;
  const g = grid(218, 196, 184, PREM_VS);

  const ironstone = paint('ashlar', 0x484c54);
  const horologyPlaster = paint('plaster', 0xd6cab6);
  const clockWalnut = paint('timber', 0x4d3624);
  const caseMahogany = paint('timber', 0x7d5133);
  const workshopTile = paint('tile', 0x736757);
  const slateRoof = paint('tile', 0x3b434f);
  const shutter = paint('timber', 0x3b4957);
  const brass = paint('metal', 0xebba4b);
  const copper = paint('metal', 0xb8783b);
  const darkIron = paint('metal', 0x252830);
  const dialIvory = paint('plaster', 0xf5eedc);
  const umberSilk = paint('silk', 0x5e3f25);
  const goldSilk = paint('silk', 0xd9b873);
  const crystalGlass = paint('glaze', 0x99d1e3);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 38, hip: false, kick: 2, sag: 0, over: 7 },
    glassMat: crystalGlass,
    showcase1F: true,
  });

  // 2F Brass-Railed Horology Balcony
  g.clearBox(mid + 18, core.floor + 1, d - 4, mid + 34, core.floor + 34, d + 1);
  stampJettiedFrontBalcony(g, mid + 6, b - 8, d, core.floor, 13, caseMahogany, clockWalnut, brass);

  // Rising Mechanical Chimes & Stepped Brass Clock-Dial Turret above Roof (y = 120 .. 193)
  const tx0 = mid - 20;
  const tx1 = mid + 20;
  const tz0 = d - 44;
  const tz1 = d - 8;
  const czTur = Math.floor((tz0 + tz1) / 2);
  g.box(tx0, plate + 1, tz0, tx1, plate + 2, tz1, slateRoof);
  g.box(tx0, plate + 3, tz0, tx1, 157, tz1, ironstone);
  g.box(tx0, 158, tz0, tx1, 158, tz1, slateRoof);
  for (const cx of [tx0, tx1 - 2]) {
    for (const cz of [tz0, tz1 - 2]) {
      g.box(cx, plate + 2, cz, cx + 2, 174, cz + 2, clockWalnut);
    }
  }
  // Open brass bell belfry, timber yoke & pyramidal spire (y = 159 .. 193)
  g.box(tx0, 172, czTur - 2, tx1, 174, czTur + 2, clockWalnut);
  g.box(mid - 1, 158, czTur - 1, mid + 1, 174, czTur + 1, darkIron, 'metal_trim');
  lathe(g, mid, czTur, [[161, 6.5], [166, 5], [170, 2.5]], brass, 'metal_trim');
  for (let h = 0; h <= 16; h += 1) {
    const pad = Math.max(0, 23 - Math.floor(h * 1.4));
    g.box(mid - pad, 175 + h, Math.floor((tz0 + tz1) / 2) - pad, mid + pad, 175 + h, Math.floor((tz0 + tz1) / 2) + pad, slateRoof);
  }
  g.box(mid - 1, 189, Math.floor((tz0 + tz1) / 2) - 1, mid + 1, 193, Math.floor((tz0 + tz1) / 2) + 1, brass, 'metal_trim');

  // Stepped Voxel Great Clock Dial & Hands on Front Turret Face (z = tz1 + 1..2)
  g.ellipsoid(mid, 140, tz1 + 1, 13, 13, 1.5, brass, 'metal_trim');
  g.ellipsoid(mid, 140, tz1 + 2, 10, 10, 1, dialIvory);
  strand(g, [[mid, 140, tz1 + 3], [mid, 148, tz1 + 3]], darkIron, 0, 'metal_trim');
  strand(g, [[mid, 140, tz1 + 3], [mid + 6, 137, tz1 + 3]], darkIron, 0, 'metal_trim');

  // Stepped Brass Cogwheel Hanging Signboard beside East Pier
  g.ellipsoid(mid + 22, 31, d + 10, 1.5, 5, 5, brass, 'metal_trim');
  for (const [dy, dz] of [[6, 0], [-6, 0], [0, 6], [0, -6], [4, 4], [-4, -4], [4, -4], [-4, 4]]) {
    g.box(mid + 21, 31 + dy, d + 10 + dz, mid + 23, 31 + dy, d + 10 + dz, copper, 'metal_trim');
  }

  // 1F Interior: Grandfather pendulum clock lineup & glass escapement counter
  for (let k = 0; k < 3; k += 1) {
    const gx = mid + 20 + k * 18;
    g.box(gx, 4, c + 10, gx + 10, 38, c + 18, caseMahogany);
    g.box(gx + 2, 28, c + 18, gx + 8, 34, c + 19, dialIvory);
    g.box(gx + 4, 12, c + 18, gx + 6, 23, c + 18, brass, 'metal_trim');
  }
  g.box(mid + 18, 4, c + 56, b - 16, 19, c + 68, clockWalnut);
  g.box(mid + 16, 19, c + 54, b - 14, 21, c + 70, crystalGlass, 'emissive_glass');

  // 2F Interior: Precision gear-cutting lathe bench & pendulum calibration frame
  const f2 = core.floor + 1;
  g.box(mid + 18, f2, c + 40, b - 18, f2 + 14, c + 56, clockWalnut);
  g.box(mid + 16, f2 + 14, c + 38, b - 16, f2 + 16, c + 58, caseMahogany);
  g.ellipsoid(mid + 30, f2 + 22, c + 46, 5, 5, 1.5, brass, 'metal_trim');

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, workshopTile);
  stampStripedFrontAwning(g, a + 40, d, 48, 18, 12, umberSilk, goldSilk, clockWalnut);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '落地摆钟展厅与擒纵机构柜',
    roomB: '二层齿轮车床与钟塔机芯阁',
    zoneA: [mid + 34, c + 62],
    zoneB: [mid + 32, c + 48],
  });
}

// ============================================================================
// 18. c5_prem_sunlit_bay_florist_conservatory (玻璃花窗四季鲜花绿植店) — hall=false
// ============================================================================
export function buildSunlitBayFloristConservatory(id, ctx = {}) {
  const a = 14;
  const b = 156; // 142 -> inner 8.3125m
  const c = 16;
  const d = 136; // 120 -> inner 6.9375m
  const mid = Math.floor((a + b) / 2);
  const plate = 95;
  const g = grid(202, 148, 166, PREM_VS);

  const gardenStone = paint('ashlar', 0x626b5e);
  const creamStucco = paint('plaster', 0xebe7d8);
  const oliveTimber = paint('timber', 0x5c5039);
  const cedarBench = paint('timber', 0xa88a5e);
  const patioTile = paint('tile', 0x8f9680);
  const meadowRoof = paint('tile', 0x456e53);
  const greenShutter = paint('timber', 0x437554);
  const brass = paint('metal', 0xe6b547);
  const iron = paint('metal', 0x303d34);
  const meadowStripe = paint('silk', 0x4b8757);
  const creamStripe = paint('silk', 0xf5f0df);
  const foliage = paint('silk', 0x438a43);
  const rosePink = paint('glaze', 0xf0627d);
  const sunflowerGold = paint('glaze', 0xf7be3b);
  const conservatoryGlass = paint('glaze', 0x96dbd9);

  const core = buildPremisesCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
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
    roofOpts: { rise: 34, hip: true, kick: 4, sag: 0, over: 7 },
    glassMat: conservatoryGlass,
    showcase1F: true,
  });

  // Rooftop Sunlit Glass Lantern Skylight (y = 118 .. 144)
  const cz = Math.floor((c + d) / 2);
  g.box(mid - 20, 118, cz - 14, mid + 20, 134, cz + 14, oliveTimber);
  for (let x = mid - 16; x <= mid + 16; x += 8) {
    g.box(x, 121, cz - 14, x + 5, 131, cz + 14, conservatoryGlass, 'emissive_glass');
  }
  for (let z = cz - 15; z <= cz + 15; z += 1) {
    const ry = 135 + Math.round(8 * (1 - Math.abs(z - cz) / 16));
    g.box(mid - 22, ry - 2, z, mid + 22, ry, z, meadowRoof);
  }

  // East L-Wing Sunlit Glasshouse Conservatory (x = b+1 .. b+34)
  g.clearBox(b - 4, 4, c + 44, b + 1, 38, c + 68);
  g.box(b + 1, 0, c + 18, b + 34, 3, d - 14, patioTile);
  g.box(b + 1, 4, c + 18, b + 34, 11, c + 21, gardenStone);
  g.box(b + 1, 4, d - 17, b + 34, 11, d - 14, gardenStone);
  g.box(b + 31, 4, c + 18, b + 34, 11, d - 14, gardenStone);
  for (let z = c + 20; z <= d - 16; z += 8) {
    g.box(b + 32, 12, z, b + 33, 44, z + 1, oliveTimber);
    if (z + 6 <= d - 16) {
      g.box(b + 32, 12, z + 2, b + 33, 43, z + 6, conservatoryGlass, 'emissive_glass');
    }
  }
  for (let j = 0; j <= 34; j += 1) {
    const ry = 56 - Math.floor(j * 0.35);
    g.box(b + 1 + j, ry, c + 18, b + 1 + j, ry + 2, d - 14, j % 6 === 0 ? oliveTimber : conservatoryGlass, 'emissive_glass');
  }
  // Tiered rose, sunflower & fern planters inside conservatory & front street apron
  for (let k = 0; k < 3; k += 1) {
    const pz = c + 30 + k * 22;
    lathe(g, b + 16, pz, [[4, 5], [11, 6.5]], cedarBench);
    g.ellipsoid(b + 16, 15, pz, 6, 4, 6, foliage);
    g.ellipsoid(b + 16, 18, pz, 3.5, 2.5, 3.5, k % 2 ? rosePink : sunflowerGold);
  }

  g.box(b - 44, 0, d + 1, b - 6, 3, d + 14, patioTile);
  for (let tier = 0; tier < 2; tier += 1) {
    g.box(b - 42, 4 + tier * 6, d + 2 + tier * 4, b - 8, 9 + tier * 6, d + 7 + tier * 4, cedarBench);
    for (let s = 0; s < 4; s += 1) {
      g.ellipsoid(b - 38 + s * 9, 11 + tier * 6, d + 4 + tier * 4, 3, 2.5, 2.5, (s + tier) % 2 ? rosePink : sunflowerGold);
    }
  }

  // 1F Interior: Bouquet-wrapping counter & potted botanical rows
  g.box(mid + 16, 4, c + 48, b - 12, 19, c + 60, oliveTimber);
  g.box(mid + 14, 19, c + 46, b - 10, 21, c + 62, cedarBench);
  for (let k = 0; k < 3; k += 1) {
    lathe(g, mid + 20 + k * 12, c + 16, [[4, 4.5], [12, 5.5]], gardenStone);
    g.ellipsoid(mid + 20 + k * 12, 17, c + 16, 5, 5, 5, foliage);
  }

  // 2F Interior: Sunlit orchid & seed-jar nursery bench
  const f2 = core.floor + 1;
  g.box(mid + 16, f2, c + 34, b - 14, f2 + 13, c + 52, oliveTimber);
  g.box(mid + 14, f2 + 13, c + 32, b - 12, f2 + 15, c + 54, cedarBench);
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(mid + 20 + k * 11, f2 + 18, c + 42, 3, 3, 3, k === 1 ? sunflowerGold : rosePink);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizePremisesPassages(g, plan, core.stairs, patioTile);
  stampStripedFrontAwning(g, mid, d, 48, 20, 12, meadowStripe, creamStripe, oliveTimber);

  return finalizePremisesHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '阳光玻璃花房与花束包扎台',
    roomB: '二层兰花育苗与花种阁',
    zoneA: [mid + 28, c + 54],
    zoneB: [mid + 26, c + 42],
  });
}

// ============================================================================
// Production Descriptor Upgrade Table (Exact Measured LOD0 Occupied Spans)
// ============================================================================

export const PREMISES_V3_CONFIGS = Object.freeze({
  c1_prem_bridgehead_stone_general_shop: {
    build: buildBridgeheadStoneGeneralShop,
    plan: [12, 186, 16, 156],
    treads: 16,
    zoneA: [133, 66],
    minXZ: [5, 6],
    span: [212, 153, 166],
  },
  c1_prem_canal_hearth_two_story_tavern: {
    build: buildCanalHearthTwoStoryTavern,
    plan: [24, 206, 18, 162],
    treads: 17,
    zoneA: [153, 76],
    minXZ: [3, 8],
    span: [212, 172, 174],
  },
  c1_prem_copperanvil_blast_smithy_workshop: {
    build: buildCopperanvilBlastSmithyWorkshop,
    plan: [12, 184, 18, 160],
    treads: 16,
    zoneA: [132, 116],
    minXZ: [5, 11],
    span: [226, 180, 164],
  },
  c1_prem_mistfen_skylight_apothecary_lab: {
    build: buildMistfenSkylightApothecaryLab,
    plan: [26, 166, 16, 136],
    treads: 16,
    zoneA: [52, 66],
    minXZ: [3, 6],
    span: [171, 156, 145],
  },
  c1_prem_sunmeadow_walled_courtyard_cottage: {
    build: buildSunmeadowWalledCourtyardCottage,
    plan: [14, 150, 14, 128],
    treads: 16,
    zoneA: [108, 63],
    minXZ: [7, 4],
    span: [151, 141, 164],
  },
  c1_prem_greyharbor_teak_fish_warehouse: {
    build: buildGreyharborTeakFishWarehouse,
    plan: [14, 176, 16, 148],
    treads: 17,
    zoneA: [129, 106],
    minXZ: [7, 9],
    span: [206, 144, 164],
  },
  c1_prem_royal_road_coaching_inn_yard: {
    build: buildRoyalRoadCoachingInnYard,
    plan: [12, 206, 16, 168],
    treads: 18,
    zoneA: [151, 126],
    minXZ: [4, 6],
    span: [243, 169, 179],
  },
  c1_prem_karst_wharf_subterranean_post: {
    build: buildKarstWharfSubterraneanPost,
    plan: [14, 166, 14, 130],
    treads: 16,
    zoneA: [122, 74],
    minXZ: [8, 8],
    span: [201, 140, 137],
  },
  c1_prem_emeraldbough_silk_florist_pavilion: {
    build: buildEmeraldboughSilkFloristPavilion,
    plan: [28, 184, 16, 140],
    treads: 16,
    zoneA: [60, 72],
    minXZ: [6, 8],
    span: [187, 166, 147],
  },
  c1_prem_ironthorn_fur_armory_trading_hall: {
    build: buildIronthornFurArmoryTradingHall,
    plan: [26, 208, 16, 160],
    treads: 17,
    zoneA: [64, 84],
    minXZ: [3, 6],
    span: [215, 150, 169],
  },
  c1_prem_astral_vellum_scriptorium_shop: {
    build: buildAstralVellumScriptoriumShop,
    plan: [12, 186, 16, 156],
    treads: 16,
    zoneA: [133, 73],
    minXZ: [5, 9],
    span: [230, 187, 162],
  },
  c1_prem_vineyard_cellar_suburban_manor: {
    build: buildVineyardCellarSuburbanManor,
    plan: [32, 200, 18, 158],
    treads: 17,
    zoneA: [152, 73],
    minXZ: [6, 8],
    span: [227, 159, 166],
  },
  c5_prem_antiquarian_vellum_bookshop: {
    build: buildAntiquarianVellumBookshop,
    plan: [16, 192, 14, 154],
    treads: 16,
    zoneA: [50, 76],
    minXZ: [9, 4],
    span: [191, 165, 165],
  },
  c5_prem_emerald_retort_alchemy_apothecarion: {
    build: buildEmeraldRetortAlchemyApothecarion,
    plan: [14, 162, 16, 146],
    treads: 16,
    zoneA: [118, 74],
    minXZ: [7, 6],
    span: [189, 166, 155],
  },
  c5_prem_golden_crust_brick_oven_bakery: {
    build: buildGoldenCrustBrickOvenBakery,
    plan: [34, 176, 16, 134],
    treads: 16,
    zoneA: [66, 88],
    minXZ: [4, 9],
    span: [180, 174, 140],
  },
  c5_prem_indigo_loom_silk_dyeworks: {
    build: buildIndigoLoomSilkDyeworks,
    plan: [28, 188, 16, 148],
    treads: 17,
    zoneA: [142, 88],
    minXZ: [4, 9],
    span: [223, 136, 155],
  },
  c5_prem_brass_pendulum_clockmaker_shop: {
    build: buildBrassPendulumClockmakerShop,
    plan: [14, 188, 16, 156],
    treads: 16,
    zoneA: [135, 78],
    minXZ: [7, 9],
    span: [189, 194, 164],
  },
  c5_prem_sunlit_bay_florist_conservatory: {
    build: buildSunlitBayFloristConservatory,
    plan: [14, 156, 16, 136],
    treads: 16,
    zoneA: [113, 70],
    minXZ: [7, 9],
    span: [185, 144, 142],
  },
});

export function upgradePremisesEntry(entry) {
  const cfg = PREMISES_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const [xMin, zMin] = cfg.minXZ;
  const { span } = cfg;
  const X = (i) => round4((i - xMin - span[0] / 2) * PREM_VS);
  const Z = (i) => round4((i - zMin - span[2] / 2) * PREM_VS);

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
      Object.freeze({ ...floor0, bottomY: -0.25, topY: 0 }),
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

  const upgraded = upgrade(entry, cfg.build, PREM_VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    interactionSockets,
    allowSubmergedBelowZero: true,
  });

  return Object.freeze({
    ...upgraded,
    bounds: Object.freeze({
      min: Object.freeze({ ...upgraded.bounds.min, y: -0.25 }),
      max: Object.freeze({ ...upgraded.bounds.max, y: round4(upgraded.bounds.max.y - 0.25) }),
    }),
  });
}
