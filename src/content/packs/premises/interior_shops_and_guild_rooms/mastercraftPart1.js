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

// ============================================================================
// 1. c8_shop_hundred_herb_apothecary (百草药剂铺)
// ============================================================================
export function buildHundredHerbApothecary(id, ctx = {}) {
  const a = 12;
  const b = 184; // 172 -> inner 10.1875m
  const c = 16;
  const d = 156; // 140 -> inner 8.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 98;
  const g = grid(232, 166, 182, SHOP_VS);

  const stone = paint('ashlar', 0x6b786d);
  const wall = paint('plaster', 0xe5decb);
  const camphor = paint('timber', 0x5c4129);
  const plank = paint('timber', 0xa88459);
  const floorTile = paint('tile', 0x9b8262);
  const celadonRoof = paint('tile', 0x3b6652);
  const shutter = paint('timber', 0x35634c);
  const iron = paint('metal', 0x2d3531);
  const brass = paint('metal', 0xd6a547);
  const herbSage = paint('silk', 0x5c9152);
  const calendula = paint('glaze', 0xe0a23a);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
    plate,
    stairSide: 'left',
    wallMat: wall,
    plinthMat: stone,
    timberMat: camphor,
    plankMat: plank,
    groundFloorMat: floorTile,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: celadonRoof,
    roofOpts: { rise: 38, hip: false, kick: 6, sag: 0, over: 7 },
    glassHex: 0xa6e3cb,
  });

  // East Ventilated Herb-Drying Conservatory Wing (x = b+1 .. b+28)
  g.clearBox(b - 4, 4, c + 48, b + 1, 38, c + 72);
  g.box(b + 1, 0, c + 24, b + 28, 3, d - 18, floorTile);
  for (const x of [b + 6, b + 16, b + 27]) {
    for (const z of [c + 25, c + 56, c + 88, d - 19]) {
      g.box(x - 1, 4, z - 1, x + 1, 45, z + 1, camphor);
    }
  }
  for (let y = 10; y <= 40; y += 4) {
    g.box(b + 27, y, c + 26, b + 28, y + 1, d - 20, shutter);
  }
  for (let j = 0; j <= 29; j += 1) {
    const ry = 53 - Math.floor(j / 2);
    g.box(b + j, ry, c + 20, b + j, ry + 2, d - 14, celadonRoof);
  }
  for (let z = c + 34; z <= d - 28; z += 14) {
    g.box(b + 4, 42, z, b + 24, 43, z + 1, camphor);
    for (const x of [b + 9, b + 15, b + 21]) {
      strand(g, [[x, 42, z], [x, 31, z]], camphor, 0);
      g.ellipsoid(x, 29, z, 2.5, 5, 2.5, (x + z) % 4 === 0 ? calendula : herbSage);
    }
  }

  // Rear Decoction Chimney Stack (outside c..d at z = c-10 .. c-1)
  g.box(mid + 26, 0, c - 10, mid + 42, 152, c - 1, stone);
  g.box(mid + 24, 142, c - 12, mid + 44, 145, c + 1, stone);
  g.box(mid + 25, 150, c - 11, mid + 43, 153, c, brass, 'metal_trim');

  // Front herbalist flower-and-herb boxes under windows
  for (const wx of [a + 26, b - 26]) {
    g.box(wx - 11, 13, d + 1, wx + 11, 17, d + 6, camphor);
    for (let dx = -9; dx <= 9; dx += 3) {
      g.box(wx + dx, 18, d + 3, wx + dx, 21, d + 4, herbSage);
      g.ellipsoid(wx + dx, 22, d + 3, 1.6, 1.8, 1.6, dx % 2 === 0 ? 0xf2be49 : 0x76b88c);
    }
  }

  // 1F Interior: Hundred-Herb Camphor Drawer Wall + Dispensing Counter + Copper Alembic Stove
  g.box(b - 13, 4, c + 16, b - 6, 42, d - 26, camphor);
  for (let z = c + 20; z <= d - 30; z += 7) {
    for (let y = 7; y <= 37; y += 6) {
      g.box(b - 14, y, z, b - 13, y + 4, z + 5, plank);
      g.set(b - 15, y + 2, z + 2, 0xe8d9b5);
      g.set(b - 15, y + 1, z + 2, 0xdba848, 'metal_trim');
    }
  }
  g.box(mid + 12, 4, c + 56, b - 24, 18, c + 68, camphor);
  g.box(mid + 10, 18, c + 54, b - 22, 20, c + 70, plank);
  turnSpindle(g, mid + 24, c + 62, [[21, 3], [24, 4.5], [27, 3.5]], stone);
  strand(g, [[mid + 24, 25, c + 62], [mid + 27, 30, c + 64]], plank, 1);
  g.box(mid + 42, 21, c + 61, mid + 43, 30, c + 62, brass, 'metal_trim');
  g.box(mid + 36, 29, c + 61, mid + 49, 30, c + 62, brass, 'metal_trim');
  for (const s of [-6, 6]) {
    strand(g, [[mid + 42 + s, 29, c + 61], [mid + 42 + s, 25, c + 61]], brass, 0, 'metal_trim');
    g.ellipsoid(mid + 42 + s, 24, c + 61, 3, 1, 3, brass, 'metal_trim');
  }
  g.box(mid + 18, 4, c + 6, mid + 50, 22, c + 22, stone);
  g.box(mid + 24, 6, c + 12, mid + 44, 9, c + 22, 0xff7b24, 'emissive_coal');
  turnSpindle(g, mid + 34, c + 14, [[22, 7], [28, 9], [34, 5], [39, 2]], brass, 'metal_trim');
  strand(
    g,
    [[mid + 34, 39, c + 14], [mid + 44, 41, c + 14], [mid + 48, 30, c + 14], [mid + 48, 23, c + 14]],
    brass,
    1,
    'metal_trim'
  );

  // 2F Interior: Herbarium Drying Racks, Reagent Bottle Shelves & Apothecary Desk
  const f2 = core.floor + 1;
  g.box(mid + 8, f2, c + 8, b - 14, f2 + 34, c + 15, camphor);
  for (const sy of [f2 + 8, f2 + 17, f2 + 26]) {
    g.box(mid + 9, sy, c + 9, b - 15, sy + 1, c + 16, plank);
    for (let x = mid + 13; x <= b - 19; x += 6) {
      turnSpindle(
        g,
        x,
        c + 13,
        [[sy + 2, 1.6], [sy + 5, 2.1], [sy + 7, 1.0]],
        x % 12 === 0 ? 0x62c7a8 : 0xe8b84b,
        'emissive_glass'
      );
    }
  }
  g.box(mid + 16, f2, d - 48, mid + 56, f2 + 13, d - 34, camphor);
  g.box(mid + 14, f2 + 13, d - 50, mid + 58, f2 + 15, d - 32, plank);
  drape(
    g,
    36,
    12,
    (u, v) => [mid + 18 + u, f2 + 15 - Math.min(10, Math.max(0, v - 6)), d - 44 + v],
    herbSage
  );

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, floorTile);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '百草药堂与煎药坊',
    roomB: '蒸馏晒药阁',
    zoneA: [mid + 24, c + 62],
    zoneB: [mid + 34, d - 42],
  });
}

// ============================================================================
// 2. c8_shop_heavy_armor_fitting_hall (重甲试衣坊)
// ============================================================================
export function buildHeavyArmorFittingHall(id, ctx = {}) {
  const a = 38;
  const b = 224; // 186 -> inner 11.0625m
  const c = 16;
  const d = 154; // 138 -> inner 8.0625m
  const mid = Math.floor((a + b) / 2);
  const plate = 102;
  const g = grid(244, 174, 180, SHOP_VS);

  const granite = paint('ashlar', 0x69707d);
  const darkStone = paint('ashlar', 0x484d57);
  const wall = paint('plaster', 0xc8c3b8);
  const oak = paint('timber', 0x543824);
  const plank = paint('timber', 0x8f6642);
  const flagstone = paint('tile', 0x767a85);
  const slateRoof = paint('tile', 0x3b414d);
  const shutter = paint('metal', 0x3e4552);
  const steel = paint('metal', 0xaab6c4);
  const brass = paint('metal', 0xd99e42);
  const crimson = paint('silk', 0x8f2d2b);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'right',
    wallMat: wall,
    plinthMat: granite,
    timberMat: oak,
    plankMat: plank,
    groundFloorMat: flagstone,
    shutterMat: shutter,
    ironMat: darkStone,
    brassMat: brass,
    roofCoverMat: slateRoof,
    roofOpts: { rise: 30, hip: true, kick: 0, sag: 0, over: 6 },
    glassHex: 0xf2b55e,
  });

  // Heavy Stepped Stone Buttresses along front & rear facades
  for (const bx of [a + 8, mid - 26, mid + 26, b - 8]) {
    for (let s = 0; s < 6; s += 1) {
      g.box(bx - 4, s * 11, d + 1, bx + 4, 10 + s * 11, d + 9 - s, granite);
      g.box(bx - 4, s * 11, c - 9 + s, bx + 4, 10 + s * 11, c - 1, granite);
    }
  }

  // West Clipped-Octagon Armory Beacon Turret (x = 2..38, z = c+32..c+76, height -> 169)
  const tx = 21;
  const tz = c + 54;
  g.clearBox(a - 1, 4, tz - 11, a + 5, 38, tz + 11);
  g.clearBox(a - 1, core.floor + 1, tz - 11, a + 5, core.floor + 35, tz + 11);
  for (let dx = -19; dx <= 17; dx += 1) {
    for (let dz = -22; dz <= 22; dz += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dx) + Math.abs(dz) - 13);
      if (oct > 19) continue;
      g.box(tx + dx, 0, tz + dz, tx + dx, 3, tz + dz, flagstone);
      g.box(tx + dx, core.floor - 1, tz + dz, tx + dx, core.floor, tz + dz, plank);
      if (oct >= 16 && tx + dx < a) {
        g.box(tx + dx, 4, tz + dz, tx + dx, 146, tz + dz, granite);
      }
      if (oct >= 16) {
        g.box(tx + dx, 104, tz + dz, tx + dx, 148, tz + dz, granite);
        if ((dx + dz) % 6 < 3 && oct >= 17) {
          g.box(tx + dx, 149, tz + dz, tx + dx, 154, tz + dz, darkStone);
        }
      }
    }
  }
  for (let r = 18; r >= 1; r -= 1) {
    const y = 148 + (18 - r);
    g.ellipsoid(tx, y, tz, r, 0.8, r, slateRoof);
  }
  g.box(tx - 1, 148, tz - 1, tx + 1, 169, tz + 1, brass, 'metal_trim');
  g.box(tx - 11, 118, tz + 20, tx + 11, 119, tz + 23, darkStone);
  drape(
    g,
    18,
    38,
    (u, v) => [tx - 9 + u, 118 - v, tz + 22 + Math.round(Math.sin(v * 0.25))],
    crimson
  );

  // 1F Interior: Three Plate-Armor Fitting Pedestals, Riveting Anvil & Tall Bronze Fitting Mirror
  for (let k = 0; k < 3; k += 1) {
    const px = a + 24 + k * 28;
    const pz = c + 44;
    g.box(px - 8, 4, pz - 8, px + 8, 8, pz + 8, granite);
    g.box(px - 2, 9, pz - 2, px + 2, 26, pz + 2, oak);
    g.ellipsoid(px, 24, pz, 6, 7, 4, steel, 'metal_trim');
    g.ellipsoid(px - 7, 27, pz, 3, 3, 3.5, brass, 'metal_trim');
    g.ellipsoid(px + 7, 27, pz, 3, 3, 3.5, brass, 'metal_trim');
    g.ellipsoid(px, 34, pz, 3.5, 4, 3.5, steel, 'metal_trim');
    strand(g, [[px, 38, pz], [px - 2, 42, pz - 3], [px - 3, 39, pz - 7]], crimson, 1);
  }
  g.box(mid + 18, 4, c + 8, mid + 38, 40, c + 11, oak);
  g.box(mid + 20, 7, c + 11, mid + 36, 37, c + 12, 0xcbe3f0, 'emissive_glass');
  relief(g, mid + 19, 6, c + 11, 18, 32, brass);
  g.box(mid - 6, 4, c + 82, mid + 32, 18, c + 94, oak);
  g.box(mid - 8, 18, c + 80, mid + 34, 20, c + 96, plank);
  g.box(a + 24, 4, d - 36, a + 36, 11, d - 26, oak);
  g.box(a + 22, 12, d - 34, a + 40, 17, d - 28, darkStone, 'metal_trim');

  // 2F Interior: Surcoat Harness Racks & Leather-Strap Punching Workbench
  const f2 = core.floor + 1;
  g.box(a + 14, f2, c + 12, mid + 28, f2 + 13, c + 26, oak);
  g.box(a + 12, f2 + 13, c + 10, mid + 30, f2 + 15, c + 28, plank);
  for (let k = 0; k < 4; k += 1) {
    const sx = a + 22 + k * 22;
    turnSpindle(g, sx, d - 32, [[f2, 5], [f2 + 3, 2], [f2 + 18, 2], [f2 + 24, 5]], oak);
    g.ellipsoid(sx, f2 + 23, d - 32, 6, 6, 3.5, k % 2 === 0 ? crimson : steel);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, flagstone);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '板甲试穿大堂与改铆台',
    roomB: '甲胄衬袍与皮带工坊',
    zoneA: [a + 52, c + 44],
    zoneB: [a + 44, c + 20],
  });
}

// ============================================================================
// 3. c8_shop_tiered_archive_bookhall (阶梯藏书馆)
// ============================================================================
export function buildTieredArchiveBookhall(id, ctx = {}) {
  const a = 18;
  const b = 192; // 174 -> inner 10.3125m
  const c = 16;
  const d = 166; // 150 -> inner 8.8125m
  const mid = Math.floor((a + b) / 2);
  const plate = 106;
  const g = grid(214, 188, 198, SHOP_VS);

  const stone = paint('ashlar', 0x73778a);
  const wall = paint('plaster', 0xe8dfd0);
  const walnut = paint('timber', 0x4b3222);
  const plank = paint('timber', 0x997550);
  const parquet = paint('tile', 0x876747);
  const indigoRoof = paint('tile', 0x364863);
  const shutter = paint('timber', 0x314a6b);
  const iron = paint('metal', 0x2b2e38);
  const brass = paint('metal', 0xdba648);
  const tomeRed = paint('silk', 0x91303a);
  const tomeBlue = paint('silk', 0x2d4e78);
  const tomeGreen = paint('silk', 0x34694c);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 18,
    plate,
    stairSide: 'left',
    wallMat: wall,
    plinthMat: stone,
    timberMat: walnut,
    plankMat: plank,
    groundFloorMat: parquet,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: indigoRoof,
    roofOpts: { rise: 44, hip: false, kick: 3, sag: 0, over: 7 },
    glassHex: 0xffe08a,
  });

  // Crow-Stepped Stone Gables on East & West ends + Central Clerestory Lantern Cupola
  const cz = Math.floor((c + d) / 2);
  for (const gx of [a, b - 2]) {
    for (let step = 0; step < 7; step += 1) {
      const halfSpan = Math.max(6, 56 - step * 8);
      const topY = plate + 8 + step * 6;
      g.box(gx, topY - 6, cz - halfSpan, gx + 2, topY, cz - halfSpan + 6, stone);
      g.box(gx, topY - 6, cz + halfSpan - 6, gx + 2, topY, cz + halfSpan, stone);
    }
  }
  g.box(mid - 16, 142, cz - 14, mid + 16, 164, cz + 14, walnut);
  g.box(mid - 14, 146, cz - 15, mid + 14, 160, cz + 15, 0xffe08c, 'emissive_glass');
  for (const s of [-14, -7, 0, 7, 14]) {
    g.box(mid + s, 145, cz - 15, mid + s + 1, 162, cz + 15, walnut);
  }
  for (let r = 20; r >= 2; r -= 1) {
    g.box(mid - r, 164 + (20 - r), cz - r + 2, mid + r, 165 + (20 - r), cz + r - 2, indigoRoof);
  }
  turnSpindle(g, mid, cz, [[180, 3], [184, 1], [186, 0.6]], brass, 'metal_trim');

  // 2F Projecting Oriel Reading Bay over the front entrance
  const f2 = core.floor;
  g.clearBox(mid - 14, f2 + 2, d - 5, mid + 14, f2 + 34, d + 1);
  for (const s of [-14, 13]) {
    strand(g, [[mid + s, f2 - 14, d], [mid + s, f2 - 1, d + 14]], walnut, 2);
  }
  g.box(mid - 18, f2 - 2, d + 1, mid + 18, f2, d + 15, walnut);
  g.box(mid - 18, f2 + 1, d + 13, mid + 18, f2 + 34, d + 15, walnut);
  g.box(mid - 18, f2 + 1, d + 1, mid - 16, f2 + 34, d + 15, walnut);
  g.box(mid + 16, f2 + 1, d + 1, mid + 18, f2 + 34, d + 15, walnut);
  g.box(mid - 13, f2 + 10, d + 14, mid + 13, f2 + 28, d + 15, 0xffe291, 'emissive_glass');
  for (let j = 0; j <= 16; j += 1) {
    g.box(mid - 20, f2 + 35 + Math.floor((16 - j) / 2), d + j, mid + 20, f2 + 37 + Math.floor((16 - j) / 2), d + j, indigoRoof);
  }

  // 1F & 2F Interior: Floor-to-Ceiling Stepped Walnut Bookwalls + Rolling Brass Ladders + Scriptorium Desks
  const tomeMats = [tomeRed, tomeBlue, tomeGreen, paint('glaze', 0xc98a32)];
  for (const baseY of [4, f2 + 1]) {
    g.box(b - 13, baseY, c + 12, b - 6, baseY + 38, d - 20, walnut);
    g.box(mid - 12, baseY, c + 6, b - 14, baseY + 38, c + 13, walnut);
    for (let tier = 0; tier < 4; tier += 1) {
      const sy = baseY + 3 + tier * 9;
      g.box(b - 14, sy, c + 13, b - 6, sy + 1, d - 21, plank);
      for (let z = c + 15; z <= d - 25; z += 4) {
        const tm = tomeMats[((z + tier) >> 1) % 4];
        g.box(b - 13, sy + 2, z, b - 8, sy + 7 + (z % 2), z + 2, tm);
      }
      g.box(mid - 11, sy, c + 7, b - 14, sy + 1, c + 14, plank);
      for (let x = mid - 9; x <= b - 18; x += 4) {
        const tm = tomeMats[((x + tier) >> 1) % 4];
        g.box(x, sy + 2, c + 8, x + 2, sy + 7 + (x % 2), c + 13, tm);
      }
    }
  }
  g.box(b - 15, 39, c + 14, b - 14, 40, d - 22, brass, 'metal_trim');
  strand(g, [[b - 25, 4, c + 46], [b - 15, 39, c + 46]], walnut, 1);
  strand(g, [[b - 25, 4, c + 56], [b - 15, 39, c + 56]], walnut, 1);
  for (let step = 1; step <= 7; step += 1) {
    const lx = Math.round(b - 25 + (step * 10) / 8);
    const ly = 4 + step * 4;
    g.box(lx - 1, ly, c + 46, lx + 1, ly + 1, c + 56, plank);
  }
  for (const dz of [c + 48, c + 88]) {
    g.box(mid + 6, 4, dz, mid + 34, 16, dz + 14, walnut);
    g.box(mid + 4, 16, dz - 2, mid + 36, 18, dz + 16, plank);
    g.box(mid + 12, 19, dz + 3, mid + 24, 20, dz + 11, 0xf2e6c9);
    turnSpindle(g, mid + 30, dz + 5, [[19, 2], [23, 1], [26, 2.5]], 0xffcf5e, 'emissive_lamp');
  }
  turnSpindle(g, mid + 22, c + 52, [[f2 + 1, 5], [f2 + 7, 1.5], [f2 + 16, 7], [f2 + 23, 1.5]], brass, 'metal_trim');
  g.ellipsoid(mid + 22, f2 + 16, c + 52, 5.5, 5.5, 5.5, tomeBlue);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, parquet);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '通顶书堂与校勘斜案',
    roomB: '星象阅览回廊',
    zoneA: [mid + 20, c + 55],
    zoneB: [mid + 22, c + 52],
  });
}

// ============================================================================
// 4. c8_shop_redbrick_hearth_bakery (红砖烘焙坊)
// ============================================================================
export function buildRedbrickHearthBakery(id, ctx = {}) {
  const a = 32;
  const b = 202; // 170 -> inner 10.0625m
  const c = 20;
  const d = 158; // 138 -> inner 8.0625m
  const mid = Math.floor((a + b) / 2);
  const plate = 97;
  const g = grid(220, 174, 192, SHOP_VS);

  const brownstone = paint('ashlar', 0x73564c);
  const redbrick = paint('ashlar', 0xb35c4b);
  const darkBrick = paint('ashlar', 0x8c3f32);
  const oak = paint('timber', 0x5c3c24);
  const plank = paint('timber', 0xbd9362);
  const quarryTile = paint('tile', 0xb8845c);
  const clayRoof = paint('tile', 0x824936);
  const shutter = paint('timber', 0x753128);
  const iron = paint('metal', 0x302927);
  const brass = paint('metal', 0xdea349);
  const crustGold = paint('glaze', 0xd99238);
  const awningCloth = paint('silk', 0xb84332);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
    plate,
    stairSide: 'right',
    wallMat: redbrick,
    plinthMat: brownstone,
    timberMat: oak,
    plankMat: plank,
    groundFloorMat: quarryTile,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: clayRoof,
    roofOpts: { rise: 35, hip: false, kick: 0, sag: 2, over: 7 },
    glassHex: 0xffcb70,
  });

  // Massive Twin-Flue Redbrick Bakehouse Chimney on North-West Rear (z = 4..c-1, y -> 170)
  g.box(a + 14, 0, 4, a + 48, 152, c - 1, darkBrick);
  for (let y = 16; y <= 136; y += 24) {
    g.box(a + 12, y, 2, a + 50, y + 3, c, brownstone);
  }
  g.box(a + 16, 152, 6, a + 28, 169, c - 3, redbrick);
  g.box(a + 34, 152, 6, a + 46, 165, c - 3, redbrick);
  g.box(a + 14, 167, 4, a + 30, 170, c - 1, brownstone);
  g.box(a + 32, 163, 4, a + 48, 166, c - 1, brownstone);

  // West Flour-Sack & Birch-Firewood Lean-To Shed (x = 4..a-1, tiled stone apron avoids FLAT_PATCH)
  g.box(4, 0, c + 24, a - 1, 3, d - 20, quarryTile);
  for (const z of [c + 26, c + 68, d - 22]) {
    g.box(5, 4, z, 8, 42, z + 3, oak);
  }
  for (let j = 0; j <= 28; j += 1) {
    const ry = 54 - Math.floor(j / 2);
    g.box(a - 1 - j, ry, c + 20, a - 1 - j, ry + 2, d - 16, clayRoof);
  }
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      g.ellipsoid(12 + col * 4, 5 + row * 4, c + 44, 2.4, 2.5, 10, paint('endgrain', 0xcfa06b));
    }
  }
  for (const sz of [d - 44, d - 32]) {
    g.ellipsoid(16, 8, sz, 6, 6, 5, paint('silk', 0xdfd2b8));
  }

  // Front Street Striped Cloth Awning (`drape`) & Warm Bread Display Counter
  g.box(a + 10, 4, d + 1, mid - 22, 17, d + 11, oak);
  g.box(a + 9, 17, d, mid - 21, 19, d + 12, plank);
  for (let lx = a + 15; lx <= mid - 26; lx += 9) {
    g.ellipsoid(lx, 21, d + 6, 3.5, 2.2, 2.5, crustGold);
  }
  for (const px of [a + 10, mid - 23]) {
    g.box(px, 0, d + 16, px + 2, 38, d + 18, oak);
  }
  drape(
    g,
    mid - 32 - a,
    18,
    (u, v) => [a + 10 + u, 47 - Math.floor(v * 0.45), d + 1 + v],
    awningCloth
  );

  // 1F Interior: Monumental Arched Redbrick Double Bread Hearth + Flour Kneading Island
  g.box(a + 10, 4, c + 6, a + 62, 43, c + 28, darkBrick);
  for (let i = -12; i <= 12; i += 1) {
    const archY = 20 + Math.round(Math.sqrt(144 - i * i) * 0.65);
    g.clearBox(a + 36 + i, 12, c + 12, a + 36 + i, archY, c + 29);
    g.box(a + 36 + i, archY + 1, c + 27, a + 36 + i, archY + 3, c + 29, brownstone);
  }
  g.box(a + 25, 12, c + 14, a + 47, 14, c + 25, 0xff6e1a, 'emissive_coal');
  for (const lx of [a + 29, a + 36, a + 43]) {
    g.ellipsoid(lx, 15, c + 21, 3, 2, 2.5, crustGold);
  }
  strand(g, [[a + 66, 4, c + 32], [a + 60, 36, c + 26]], plank, 1);
  g.box(a + 64, 4, c + 30, a + 68, 12, c + 34, plank);

  g.box(a + 24, 4, c + 62, mid + 14, 18, c + 78, oak);
  g.box(a + 22, 18, c + 60, mid + 16, 20, c + 80, plank);
  g.ellipsoid(a + 36, 21, c + 70, 8, 1.2, 6, 0xf5ebd6);
  for (let k = 0; k < 4; k += 1) {
    g.ellipsoid(mid - 4 + k * 5, 22, c + 68, 2.4, 2, 3.5, crustGold);
  }

  // 2F Interior: Grain Sack Loft & Tiered Wicker Bread Cooling Racks
  const f2 = core.floor + 1;
  for (let k = 0; k < 4; k += 1) {
    g.ellipsoid(a + 20 + k * 14, f2 + 5, c + 18, 6, 5.5, 5, paint('silk', 0xdfd0b4));
  }
  g.box(mid - 10, f2, c + 14, mid + 34, f2 + 30, c + 24, oak);
  for (const sy of [f2 + 8, f2 + 17, f2 + 26]) {
    g.box(mid - 9, sy, c + 15, mid + 33, sy + 1, c + 23, plank);
    for (let x = mid - 5; x <= mid + 29; x += 8) {
      g.ellipsoid(x, sy + 3, c + 19, 3, 2, 2.5, crustGold);
    }
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, quarryTile);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '红砖拱炉烤房与揉面台',
    roomB: '麦粉粮阁与晾饼架',
    zoneA: [a + 44, c + 70],
    zoneB: [mid + 12, c + 20],
  });
}

// ============================================================================
// 5. c8_shop_brocade_tailor_atelier (锦绣裁缝铺)
// ============================================================================
export function buildBrocadeTailorAtelier(id, ctx = {}) {
  const a = 14;
  const b = 196; // 182 -> inner 10.8125m
  const c = 14;
  const d = 160; // 146 -> inner 8.5625m
  const mid = Math.floor((a + b) / 2);
  const plate = 100;
  const g = grid(234, 162, 198, SHOP_VS);

  const stone = paint('ashlar', 0x7d7380);
  const wall = paint('plaster', 0xf2e7dc);
  const cherryWood = paint('timber', 0x613b2d);
  const plank = paint('timber', 0xbd946c);
  const parquet = paint('tile', 0xa8825e);
  const plumRoof = paint('tile', 0x5c4059);
  const shutter = paint('timber', 0x783853);
  const iron = paint('metal', 0x332c33);
  const gold = paint('metal', 0xdfb04d);
  const silkCrimson = paint('silk', 0xa83253);
  const silkTeal = paint('silk', 0x368296);
  const silkAmber = paint('silk', 0xe3b14b);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'left',
    wallMat: wall,
    plinthMat: stone,
    timberMat: cherryWood,
    plankMat: plank,
    groundFloorMat: parquet,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: gold,
    roofCoverMat: plumRoof,
    roofOpts: { rise: 36, hip: true, kick: 7, sag: 0, over: 7 },
    glassHex: 0xffe4a3,
  });

  // 2F Wrap-Around Carved Balustrade Belvedere Balcony & Hanging Silk Banners (`drape`)
  const f2 = core.floor;
  g.clearBox(mid - 9, f2 + 1, d - 5, mid + 9, f2 + 35, d + 2);
  g.box(mid - 26, f2 - 2, d + 1, b + 16, f2, d + 18, plank);
  g.box(b + 1, f2 - 2, c + 34, b + 16, f2, d + 18, plank);
  for (const px of [mid - 24, mid + 24, b + 13]) {
    g.box(px, 0, d + 14, px + 3, f2 - 2, d + 17, cherryWood);
    strand(g, [[px + 1, f2 - 16, d + 15], [px + 1, f2 - 2, d + 2]], cherryWood, 1);
  }
  for (const pz of [c + 36, c + 86]) {
    g.box(b + 13, 0, pz, b + 16, f2 - 2, pz + 3, cherryWood);
  }
  g.box(mid - 26, f2 + 13, d + 17, b + 16, f2 + 14, d + 18, cherryWood);
  g.box(b + 15, f2 + 13, c + 34, b + 16, f2 + 14, d + 18, cherryWood);
  for (let x = mid - 26; x <= b + 15; x += 5) {
    turnSpindle(g, x, d + 17, [[f2 + 1, 1], [f2 + 7, 1.5], [f2 + 12, 1]], cherryWood);
  }
  for (let z = c + 35; z <= d + 16; z += 5) {
    turnSpindle(g, b + 15, z, [[f2 + 1, 1], [f2 + 7, 1.5], [f2 + 12, 1]], cherryWood);
  }
  const silks = [silkCrimson, silkTeal, silkAmber];
  for (let k = 0; k < 3; k += 1) {
    const bx = mid + 30 + k * 22;
    drape(
      g,
      14,
      26,
      (u, v) => [bx + u, f2 - 1 - v, d + 18 + Math.round(Math.sin(u * 0.45 + v * 0.15))],
      silks[k]
    );
  }
  for (const px of [b + 13]) {
    for (const pz of [c + 36, c + 86, d + 14]) {
      g.box(px, f2 + 14, pz, px + 2, f2 + 38, pz + 2, cherryWood);
    }
  }
  g.box(b + 1, f2 + 37, c + 34, b + 16, f2 + 39, d + 17, cherryWood);
  for (let z = c + 38; z <= d + 12; z += 10) {
    g.box(b + 1, f2 + 39, z, b + 17, f2 + 40, z + 2, plank);
  }

  // 1F Interior: Broad Beech Cutting Table with Cascading Brocade + Vertical Bolt Rack + Folding Screen
  g.box(mid + 12, 4, c + 56, b - 22, 18, c + 78, cherryWood);
  g.box(mid + 10, 18, c + 54, b - 20, 20, c + 80, plank);
  g.box(mid + 10, 20, c + 80, b - 20, 20, c + 80, gold, 'metal_trim');
  drape(
    g,
    24,
    22,
    (u, v) => [
      mid + 18 + u,
      v <= 14 ? 21 : 21 - (v - 14) * 1.5,
      c + 58 + Math.min(23, v * 1.5),
    ],
    silkCrimson
  );
  g.box(b - 13, 4, c + 14, b - 6, 40, c + 48, cherryWood);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      g.ellipsoid(
        b - 11,
        10 + row * 10,
        c + 20 + col * 10,
        3,
        3,
        4,
        silks[(row + col) % 3]
      );
    }
  }
  g.ellipsoid(mid - 4, 5, c + 24, 12, 1.5, 12, silkCrimson);
  for (let p = 0; p < 3; p += 1) {
    g.box(mid - 16 + p * 9, 4, c + 10 + (p % 2) * 3, mid - 8 + p * 9, 32, c + 12 + (p % 2) * 3, cherryWood);
    g.box(mid - 15 + p * 9, 7, c + 11 + (p % 2) * 3, mid - 9 + p * 9, 29, c + 11 + (p % 2) * 3, silkAmber);
  }

  // 2F Interior: Dressmaker Mannequins & Embroidery Salon
  for (let k = 0; k < 3; k += 1) {
    const mx = mid + 14 + k * 20;
    turnSpindle(
      g,
      mx,
      c + 28,
      [[f2 + 1, 4], [f2 + 9, 1.5], [f2 + 16, 6], [f2 + 22, 3.5], [f2 + 27, 4.5]],
      silks[k]
    );
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, parquet);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '宽幅裁布堂与云锦立架',
    roomB: '刺绣试衣露台阁',
    zoneA: [mid + 28, c + 66],
    zoneB: [mid + 34, c + 28],
  });
}

// ============================================================================
// 6. c8_shop_chord_lute_atelier (弦鸣乐器行)
// ============================================================================
export function buildChordLuteAtelier(id, ctx = {}) {
  const a = 16;
  const b = 186; // 170 -> inner 10.0625m
  const c = 14;
  const d = 166; // 152 -> inner 8.9375m
  const mid = Math.floor((a + b) / 2);
  const plate = 99;
  const g = grid(224, 170, 198, SHOP_VS);

  const stone = paint('ashlar', 0x786d63);
  const wall = paint('plaster', 0xebdcca);
  const spruce = paint('timber', 0xba8b57);
  const walnut = paint('timber', 0x5e3b22);
  const parquet = paint('tile', 0xad8254);
  const tealRoof = paint('tile', 0x3f6360);
  const shutter = paint('timber', 0x385e59);
  const iron = paint('metal', 0x2e2a27);
  const brass = paint('metal', 0xe6b249);
  const pearwood = paint('glaze', 0xb86435);
  const velvet = paint('silk', 0x2f6159);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
    plate,
    stairSide: 'right',
    wallMat: wall,
    plinthMat: stone,
    timberMat: walnut,
    plankMat: spruce,
    groundFloorMat: parquet,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: tealRoof,
    roofOpts: { rise: 42, hip: false, kick: 5, sag: 0, over: 7 },
    glassHex: 0xffe08a,
  });

  // Rooftop Acoustic Harp & Chime Bell-Cote Finial (y = 138..164)
  const cz = Math.floor((c + d) / 2);
  for (const s of [-10, 10]) {
    g.box(mid + s - 1, 138, cz - 2, mid + s + 1, 158, cz + 2, walnut);
  }
  g.box(mid - 14, 158, cz - 5, mid + 14, 161, cz + 5, tealRoof);
  g.box(mid - 8, 161, cz - 3, mid + 8, 164, cz + 3, brass, 'metal_trim');
  for (let k = -6; k <= 6; k += 3) {
    strand(g, [[mid + k, 141, cz], [mid + k, 157, cz]], brass, 0, 'metal_trim');
  }

  // Stepped Semicircular Acoustic Porch Apron & Giant Sculpted Lute Signboard on Front Gable
  for (let r = 26; r >= 18; r -= 2) {
    g.ellipsoid(mid, 2, d + 4, r, 2, Math.round(r * 0.55), parquet);
  }
  g.ellipsoid(mid, 78, d + 3, 7, 9, 2, pearwood);
  g.ellipsoid(mid, 78, d + 5, 2.5, 2.5, 1, brass, 'metal_trim');
  g.box(mid - 1, 86, d + 3, mid + 1, 96, d + 4, walnut);

  // East Luthiers Tonewood Seasoning Annex (x = b+1 .. b+23) with vertical sticker rack posts
  g.box(b + 1, 0, c + 36, b + 23, 3, d - 32, parquet);
  for (const z of [c + 38, c + 78, d - 34]) {
    g.box(b + 19, 4, z, b + 22, 42, z + 3, walnut);
  }
  for (let j = 0; j <= 24; j += 1) {
    const ry = 54 - Math.floor(j / 2);
    g.box(b + j, ry, c + 32, b + j, ry + 2, d - 28, tealRoof);
  }
  for (const rx of [b + 3, b + 15]) {
    for (const rz of [c + 44, c + 80, d - 42]) {
      g.box(rx, 4, rz, rx + 2, 32, rz + 2, walnut);
    }
  }
  for (let layer = 0; layer < 5; layer += 1) {
    g.box(b + 3, 5 + layer * 5, c + 44, b + 17, 7 + layer * 5, d - 40, spruce);
  }

  // 1F Interior: Spruce Instrument Wall + Raised Pine Resonance Stage + Luthier Bench
  g.box(a + 6, 4, c + 14, a + 8, 42, d - 20, spruce);
  for (let z = c + 24; z <= d - 28; z += 18) {
    g.ellipsoid(a + 10, 22, z, 2, 6, 4.5, pearwood);
    g.box(a + 10, 28, z - 1, a + 11, 37, z + 1, walnut);
    strand(g, [[a + 11, 20, z], [a + 11, 36, z]], brass, 0, 'metal_trim');
  }
  g.box(a + 28, 4, c + 54, mid + 10, 9, c + 92, velvet);
  g.box(a + 30, 9, c + 56, mid + 8, 10, c + 90, spruce);
  g.box(a + 44, 11, c + 68, a + 46, 34, c + 70, brass, 'metal_trim');
  strand(g, [[a + 45, 11, c + 70], [a + 56, 28, c + 70], [a + 45, 34, c + 70]], pearwood, 1);
  for (let hx = a + 47; hx <= a + 53; hx += 2) {
    strand(g, [[hx, 15, c + 70], [hx, 31, c + 70]], brass, 0, 'metal_trim');
  }
  g.box(a + 22, 4, c + 10, mid + 24, 18, c + 24, walnut);
  g.box(a + 20, 18, c + 8, mid + 26, 20, c + 26, spruce);
  g.ellipsoid(mid, 22, c + 17, 6, 1.8, 4, pearwood);

  // 2F Interior: Chamber Pipe-Organ / Harpsichord Console & Listening Benches
  const f2 = core.floor + 1;
  g.box(a + 16, f2, c + 10, a + 58, f2 + 24, c + 24, walnut);
  g.box(a + 20, f2 + 12, c + 24, a + 54, f2 + 14, c + 29, 0xf5eedc);
  for (let px = a + 18; px <= a + 56; px += 4) {
    const ph = 24 + Math.max(4, Math.round(12 - Math.abs(px - (a + 37)) * 0.4));
    g.box(px, f2 + 24, c + 12, px + 2, f2 + ph, c + 14, brass, 'metal_trim');
  }
  for (const bz of [c + 52, c + 72]) {
    g.box(a + 20, f2, bz, a + 56, f2 + 8, bz + 8, walnut);
    g.box(a + 20, f2 + 8, bz, a + 56, f2 + 10, bz + 8, velvet);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, parquet);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '云杉挂琴堂与试音共鸣台',
    roomB: '管簧调音雅集阁',
    zoneA: [a + 46, c + 72],
    zoneB: [a + 37, c + 24],
  });
}

// ============================================================================
// 7. c8_shop_irongrate_exchange_house (铁栅汇兑庄)
// ============================================================================
export function buildIrongrateExchangeHouse(id, ctx = {}) {
  const a = 12;
  const b = 210; // 198 -> inner 11.8125m
  const c = 14;
  const d = 158; // 144 -> inner 8.4375m
  const mid = Math.floor((a + b) / 2);
  const plate = 101;
  const g = grid(252, 160, 192, SHOP_VS);

  const granite = paint('ashlar', 0x626a75);
  const rusticated = paint('ashlar', 0xc9c7c0);
  const darkOak = paint('timber', 0x453223);
  const plank = paint('timber', 0x856244);
  const marbleTile = paint('tile', 0x858b94);
  const slateRoof = paint('tile', 0x323842);
  const iron = paint('metal', 0x22262e);
  const gold = paint('metal', 0xebc049);
  const silver = paint('metal', 0xbac4d0);
  const baizeGreen = paint('silk', 0x28574a);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 17,
    plate,
    stairSide: 'left',
    wallMat: rusticated,
    plinthMat: granite,
    timberMat: darkOak,
    plankMat: plank,
    groundFloorMat: marbleTile,
    shutterMat: iron,
    ironMat: iron,
    brassMat: gold,
    roofCoverMat: slateRoof,
    roofOpts: { rise: 28, hip: true, kick: 0, sag: 0, over: 6 },
    glassHex: 0xbde0eb,
  });

  // Exterior Wrought-Iron Security Grates over 1F Windows + Classical Stone Column Portico
  for (const wx of [a + 26, b - 26]) {
    for (let gx = wx - 8; gx <= wx + 8; gx += 4) {
      g.box(gx, 19, d + 1, gx, 37, d + 2, iron, 'metal_trim');
    }
    g.box(wx - 9, 25, d + 1, wx + 9, 25, d + 2, iron, 'metal_trim');
    g.box(wx - 9, 32, d + 1, wx + 9, 32, d + 2, iron, 'metal_trim');
  }
  for (const s of [-22, 22]) {
    turnSpindle(
      g,
      mid + s,
      d + 15,
      [[0, 5], [5, 4], [8, 3.2], [44, 3], [47, 4.5]],
      granite
    );
  }
  for (let j = 0; j <= 14; j += 1) {
    const span = Math.max(2, 28 - j * 2);
    g.box(mid - span, 48 + j, d + 11, mid + span, 49 + j, d + 18, granite);
  }

  // East Square Fortified Bullion Strongroom Bastion (x = b+1 .. b+32, y -> 134)
  g.clearBox(b - 4, 4, c + 30, b + 1, 38, c + 52);
  g.box(b + 1, 4, c + 14, b + 32, 128, c + 78, granite);
  g.clearBox(b + 5, 4, c + 19, b + 27, 44, c + 73);
  g.box(b + 1, 0, c + 14, b + 32, 3, c + 78, marbleTile);
  for (let x = b + 1; x <= b + 32; x += 6) {
    g.box(x, 129, c + 13, x + 3, 134, c + 16, granite);
    g.box(x, 129, c + 76, x + 3, 134, c + 79, granite);
  }
  for (let z = c + 14; z <= c + 76; z += 6) {
    g.box(b + 30, 129, z, b + 33, 134, z + 3, granite);
  }
  for (let k = 0; k < 3; k += 1) {
    g.box(b + 10, 4, c + 24 + k * 16, b + 23, 12, c + 34 + k * 16, iron, 'metal_trim');
    g.box(b + 12, 13, c + 26 + k * 16, b + 21, 16, c + 32 + k * 16, k % 2 === 0 ? gold : silver, 'metal_trim');
  }

  // 1F Interior: Wrought-Iron Grated Teller Counter across Hall + Rear Vault Grille
  g.box(mid - 10, 4, c + 52, b - 18, 20, c + 64, darkOak);
  g.box(mid - 12, 20, c + 50, b - 16, 22, c + 66, baizeGreen);
  g.box(mid - 10, 38, c + 64, b - 18, 41, c + 65, darkOak);
  for (let x = mid - 8; x <= b - 20; x += 5) {
    const isWicket = Math.abs(x - (mid + 20)) <= 6 || Math.abs(x - (b - 42)) <= 6;
    g.box(x, isWicket ? 31 : 23, c + 64, x + 1, 38, c + 65, iron, 'metal_trim');
  }
  for (const tx of [mid + 20, b - 42]) {
    g.box(tx - 4, 23, c + 55, tx + 4, 24, c + 60, gold, 'metal_trim');
    g.box(tx + 7, 23, c + 57, tx + 8, 31, c + 58, gold, 'metal_trim');
  }

  // 2F Interior: Syndic Audit Counting Table & Wax-Seal Ledger Safes (relief anchored at c+18!)
  const f2 = core.floor + 1;
  g.box(mid + 4, f2, c + 44, b - 24, f2 + 13, c + 64, darkOak);
  g.box(mid + 2, f2 + 13, c + 42, b - 22, f2 + 15, c + 66, baizeGreen);
  for (let x = mid + 12; x <= b - 32; x += 18) {
    g.box(x, f2 + 16, c + 48, x + 8, f2 + 17, c + 56, 0xf0e4c6);
    g.box(x + 10, f2 + 16, c + 50, x + 13, f2 + 19, c + 54, gold, 'metal_trim');
  }
  g.box(mid + 10, f2, c + 8, b - 20, f2 + 32, c + 18, iron, 'metal_trim');
  for (let x = mid + 14; x <= b - 26; x += 14) {
    relief(g, x, f2 + 5, c + 18, 10, 22, gold);
  }

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, marbleTile);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
    roomA: '铁栅汇兑柜堂与金银库',
    roomB: '总账稽核与火漆票房',
    zoneA: [mid + 24, c + 58],
    zoneB: [mid + 30, c + 54],
  });
}

// ============================================================================
// 8. c8_shop_hunter_taxidermy_lodge (猎人剥制室)
// ============================================================================
export function buildHunterTaxidermyLodge(id, ctx = {}) {
  const a = 32;
  const b = 210; // 178 -> inner 10.5625m
  const c = 14;
  const d = 170; // 156 -> inner 9.1875m
  const mid = Math.floor((a + b) / 2);
  const plate = 97;
  const g = grid(226, 168, 198, SHOP_VS);

  const fieldstone = paint('ashlar', 0x6e6a61);
  const logWall = paint('timber', 0x997554);
  const darkPine = paint('timber', 0x4d3420);
  const plank = paint('timber', 0x8c6b4a);
  const slateFloor = paint('tile', 0x73695c);
  const cedarShingle = paint('thatch', 0x4f4338);
  const shutter = paint('timber', 0x3d543a);
  const iron = paint('metal', 0x2b2926);
  const brass = paint('metal', 0xc79646);
  const boneAntler = paint('plaster', 0xe3dac6);
  const wolfFur = paint('fur', 0x8f7b66);
  const bearFur = paint('fur', 0x593f2b);

  const core = buildShopCoreShell(g, {
    a,
    b,
    c,
    d,
    mid,
    treads: 16,
    plate,
    stairSide: 'right',
    wallMat: logWall,
    plinthMat: fieldstone,
    timberMat: darkPine,
    plankMat: plank,
    groundFloorMat: slateFloor,
    shutterMat: shutter,
    ironMat: iron,
    brassMat: brass,
    roofCoverMat: cedarShingle,
    roofOpts: { rise: 44, hip: false, kick: 0, sag: 3, over: 8 },
    glassHex: 0xffc975,
  });

  // Projecting Ridge Beam & Grand Sculpted Stag-Antler Trophy Pediment over Front Gable
  const cz = Math.floor((c + d) / 2);
  g.box(a - 10, 141, cz - 2, b + 10, 144, cz + 2, darkPine);
  g.ellipsoid(mid, 56, d + 4, 4, 5, 3, boneAntler);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [mid + s * 2, 58, d + 5],
        [mid + s * 10, 63, d + 8],
        [mid + s * 18, 70, d + 9],
        [mid + s * 23, 78, d + 7],
      ],
      boneAntler,
      1.4
    );
    strand(g, [[mid + s * 10, 63, d + 8], [mid + s * 12, 71, d + 11]], boneAntler, 1);
    strand(g, [[mid + s * 16, 68, d + 9], [mid + s * 19, 76, d + 12]], boneAntler, 1);
  }

  // West Open-Sided Pelt-Tanning & Alum-Vat Porch (tiled slate floor avoids FLAT_PATCH)
  g.box(4, 0, c + 20, a - 1, 3, d - 18, slateFloor);
  for (const z of [c + 22, c + 76, d - 20]) {
    g.box(5, 4, z, 8, 43, z + 3, darkPine);
  }
  for (let j = 0; j <= 28; j += 1) {
    const ry = 55 - Math.floor(j / 2);
    g.box(a - 1 - j, ry, c + 16, a - 1 - j, ry + 2, d - 14, cedarShingle);
  }
  // Outdoor stretched pelt frame laced with rawhide cords + oak alum tub
  g.box(12, 4, c + 34, 14, 34, c + 36, darkPine);
  g.box(12, 4, c + 62, 14, 34, c + 64, darkPine);
  g.box(12, 32, c + 34, 14, 34, c + 64, darkPine);
  g.box(12, 6, c + 34, 14, 8, c + 64, darkPine);
  drape(g, 18, 22, (u, v) => [13, 30 - u, c + 38 + v], wolfFur);
  for (const [py, ty] of [[30, 32], [12, 7]]) {
    strand(g, [[13, py, c + 38], [13, ty, c + 36]], boneAntler, 0);
    strand(g, [[13, py, c + 60], [13, ty, c + 62]], boneAntler, 0);
  }
  turnSpindle(g, 16, d - 38, [[4, 8], [14, 9], [15, 8.5]], plank);

  // Rear Battered Fieldstone Hearth & Chimney
  g.box(a + 18, 0, 2, a + 46, 158, c - 1, fieldstone);
  g.box(a + 16, 154, 0, a + 48, 158, c + 1, fieldstone);

  // 1F Interior: Timber Pelt-Stretcher Frame, Glass Taxidermy Specimen Cases & Tanning Bench
  g.box(a + 14, 4, c + 44, a + 46, 36, c + 46, darkPine);
  drape(g, 24, 22, (u, v) => [a + 18 + u, 32 - v, c + 45], bearFur);
  for (let k = 0; k < 2; k += 1) {
    const cx = mid - 4 + k * 28;
    g.box(cx, 4, c + 8, cx + 20, 14, c + 22, darkPine);
    g.box(cx + 1, 15, c + 9, cx + 19, 36, c + 21, 0xd8ebe6, 'emissive_glass');
    g.box(cx, 36, c + 8, cx + 20, 38, c + 22, darkPine);
    g.ellipsoid(cx + 10, 18, c + 15, 5, 4.5, 3.5, k === 0 ? wolfFur : bearFur);
  }
  g.box(a + 18, 4, c + 86, mid + 10, 18, c + 100, darkPine);
  g.box(a + 16, 18, c + 84, mid + 12, 20, c + 102, plank);

  // 2F Interior: Fur-Roll Racks & Articulated Specimen Armature Table
  const f2 = core.floor + 1;
  g.box(a + 12, f2, c + 10, mid + 24, f2 + 28, c + 22, darkPine);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      g.ellipsoid(a + 20 + col * 18, f2 + 6 + row * 8, c + 16, 5, 3, 4, (row + col) % 2 ? wolfFur : bearFur);
    }
  }
  g.box(a + 24, f2, c + 56, mid + 14, f2 + 13, c + 72, darkPine);
  g.box(a + 22, f2 + 13, c + 54, mid + 16, f2 + 15, c + 74, plank);
  strand(g, [[a + 36, f2 + 15, c + 64], [a + 44, f2 + 24, c + 64], [a + 54, f2 + 22, c + 64]], boneAntler, 1.5);

  const plan = { a, b, c, d, mid, grade: core.grade, plate };
  finalizeShopPassages(g, plan, core.stairs, slateFloor);
  return finalizeShopHandle(id, g, ctx, {
    plan,
    stairs: core.stairs,
    floor: core.floor,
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

// 9. c8_shop_furn_herb_drying_cabinet (药草烘干柜)
export function buildHerbDryingCabinet(id, ctx = {}) {
  const g = grid(96, 140, 52, 0.016);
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

  for (const fx of [8, 87]) {
    for (const fz of [8, 41]) {
      turnSpindle(g, fx, fz, [[0, 4.5], [4, 3.2], [8, 4.2]], camphorDark);
    }
  }
  g.box(6, 8, 6, 89, 22, 43, slate);
  g.box(5, 8, 5, 90, 10, 44, camphorDark);
  g.box(5, 21, 5, 90, 23, 44, camphorDark);
  for (const dx of [12, 52]) {
    g.box(dx, 11, 43, dx + 31, 19, 45, slate);
    relief(g, dx + 1, 11, 45, 29, 8, iron);
    g.box(dx + 6, 14, 44, dx + 25, 16, 45, 0xff7724, 'emissive_coal');
    strand(
      g,
      [[dx + 15, 16, 46], [dx + 13, 13, 47], [dx + 17, 13, 47], [dx + 15, 16, 46]],
      brass,
      0.8,
      'metal_trim'
    );
  }

  g.box(6, 23, 6, 89, 122, 9, camphorDark);
  g.box(6, 23, 6, 9, 122, 42, camphorMain);
  g.box(86, 23, 6, 89, 122, 42, camphorMain);
  g.box(46, 23, 8, 49, 122, 42, camphorDark);
  g.box(4, 122, 4, 91, 127, 45, camphorDark);
  g.box(6, 127, 6, 89, 129, 43, camphorMain);

  const trayHerbs = [sageLeaf, calendula, lavender, rosehip, sageLeaf, calendula];
  for (let t = 0; t < 6; t += 1) {
    const ty = 28 + t * 15;
    const pullZ = 41 + (t === 2 ? 6 : t === 4 ? 4 : 1);
    g.box(10, ty, 10, 45, ty + 2, pullZ, bamboo);
    g.box(10, ty + 2, 10, 11, ty + 5, pullZ, camphorMain);
    g.box(44, ty + 2, 10, 45, ty + 5, pullZ, camphorMain);
    g.box(10, ty + 2, pullZ - 1, 45, ty + 6, pullZ, camphorMain);
    g.box(25, ty + 4, pullZ + 1, 30, ty + 5, pullZ + 2, brass, 'metal_trim');
    const hm = trayHerbs[t];
    for (let bx = 14; bx <= 41; bx += 6) {
      for (let bz = 15; bz <= pullZ - 4; bz += 7) {
        g.ellipsoid(bx, ty + 3, bz, 2.4, 1.4, 2.8, hm);
      }
    }
  }

  g.box(50, 25, 40, 85, 75, 42, camphorMain);
  g.clearBox(54, 29, 39, 81, 71, 43);
  for (let ly = 30; ly <= 70; ly += 4) {
    g.box(54, ly, 40, 81, ly + 1, 42, camphorDark);
    g.box(54, ly + 1, 41, 81, ly + 2, 43, plankColor());
  }
  g.box(83, 32, 42, 86, 36, 43, brass, 'metal_trim');
  g.box(83, 64, 42, 86, 68, 43, brass, 'metal_trim');
  g.box(51, 48, 42, 53, 53, 44, brass, 'metal_trim');

  g.box(50, 76, 10, 85, 121, 41, camphorDark);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const dx = 51 + col * 11;
      const dy = 78 + row * 10;
      g.box(dx, dy, 41, dx + 9, dy + 8, 42, camphorMain);
      g.box(dx + 2, dy + 5, 43, dx + 7, dy + 7, 43, 0xf0e4c8);
      g.box(dx + 4, dy + 2, 43, dx + 5, dy + 3, 44, brass, 'metal_trim');
    }
  }

  for (const jx of [18, 34]) {
    turnSpindle(
      g,
      jx,
      24,
      [[129, 4], [133, 5.5], [137, 4], [139, 2.5]],
      paint('glaze', 0x6eb59e)
    );
    g.ellipsoid(jx, 139, 24, 3, 1, 3, rosehip);
  }
  g.ellipsoid(66, 132, 24, 11, 3.5, 8, bamboo);
  g.ellipsoid(66, 135, 24, 9, 2.5, 6, sageLeaf);
  g.ellipsoid(70, 136, 24, 4, 2, 4, calendula);

  return finish(id, g, ctx);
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
  strand(g, [[cx + 12, 30, cz - 5], [cx + 21, 30, cz + 4]], oakDark, 1);
  g.ellipsoid(cx + 21, 31, cz + 4, 2.5, 2, 3.5, leather);
  g.ellipsoid(cx + 12, 30, cz + 4, 3.5, 1.2, 3.5, brass, 'metal_trim');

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

  strand(g, [[16, 54, 52], [28, 55, 62]], shearSteel, 1, 'metal_trim');
  strand(g, [[16, 54, 60], [28, 55, 54]], shearSteel, 1, 'metal_trim');
  g.ellipsoid(15, 54, 51, 2.5, 1, 2, brass, 'metal_trim');
  g.ellipsoid(15, 54, 61, 2.5, 1, 2, brass, 'metal_trim');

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

export const PART1_SHOP_CONFIGS = Object.freeze({
  c8_shop_hundred_herb_apothecary: {
    build: buildHundredHerbApothecary,
    plan: [12, 184, 16, 156],
    minXZ: [5, 4],
    span: [209, 154, 168],
  },
  c8_shop_heavy_armor_fitting_hall: {
    build: buildHeavyArmorFittingHall,
    plan: [38, 224, 16, 154],
    minXZ: [2, 7],
    span: [229, 170, 163],
  },
  c8_shop_tiered_archive_bookhall: {
    build: buildTieredArchiveBookhall,
    plan: [18, 192, 16, 166],
    minXZ: [11, 9],
    span: [189, 187, 174],
  },
  c8_shop_redbrick_hearth_bakery: {
    build: buildRedbrickHearthBakery,
    plan: [32, 202, 20, 158],
    minXZ: [3, 2],
    span: [207, 171, 176],
  },
  c8_shop_brocade_tailor_atelier: {
    build: buildBrocadeTailorAtelier,
    plan: [14, 196, 14, 160],
    minXZ: [7, 7],
    span: [207, 140, 173],
  },
  c8_shop_chord_lute_atelier: {
    build: buildChordLuteAtelier,
    plan: [16, 186, 14, 166],
    minXZ: [9, 7],
    span: [202, 165, 178],
  },
  c8_shop_irongrate_exchange_house: {
    build: buildIrongrateExchangeHouse,
    plan: [12, 210, 14, 158],
    minXZ: [6, 8],
    span: [239, 135, 171],
  },
  c8_shop_hunter_taxidermy_lodge: {
    build: buildHunterTaxidermyLodge,
    plan: [32, 210, 14, 170],
    minXZ: [3, 0],
    span: [218, 159, 186],
  },
});

export const PART1_FURNISHING_CONFIGS = Object.freeze({
  c8_shop_furn_herb_drying_cabinet: {
    build: buildHerbDryingCabinet,
    vs: 0.016,
    span: [88, 140, 46],
  },
  c8_shop_furn_armor_fitting_stand: {
    build: buildArmorFittingStand,
    vs: 0.015,
    span: [53, 137, 49],
  },
  c8_shop_furn_stepped_book_wall: {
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
    build: buildTailorCuttingTable,
    vs: 0.016,
    span: [121, 65, 68],
  },
  c8_shop_furn_lute_chord_rack: {
    build: buildLuteChordRack,
    vs: 0.015,
    span: [94, 136, 43],
  },
});

function upgradeShopBuildingEntry(entry, cfg) {
  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const [xMin, zMin] = cfg.minXZ;
  const { span } = cfg;
  const X = (i) => round4((i - xMin - span[0] / 2) * SHOP_VS);
  const Z = (i) => round4((i - zMin - span[2] / 2) * SHOP_VS);

  const doorW = 27 / 16;
  const doorH = 38 / 16;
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
  addWall(a, d - 4, mid - 14, d + 1);
  addWall(mid + 15, d - 4, b + 1, d + 1);
  addWall(mid - 14, d - 4, mid + 15, d + 1, doorH, 6);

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
      Object.freeze({ ...floor0, id: floor0.id + 1, floorId: 1, bottomY: 2.8125, topY: 3 }),
    ]),
  });

  const upgraded = upgrade(entry, cfg.build, SHOP_VS, span, {
    colliders: frozenColliders,
    buildingMeta,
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

export function upgradePart1Entry(entry) {
  const shopCfg = PART1_SHOP_CONFIGS[entry.id];
  if (shopCfg) {
    return upgradeShopBuildingEntry(entry, shopCfg);
  }
  const furnCfg = PART1_FURNISHING_CONFIGS[entry.id];
  if (furnCfg) {
    return upgrade(entry, furnCfg.build, furnCfg.vs, furnCfg.span);
  }
  return entry;
}
