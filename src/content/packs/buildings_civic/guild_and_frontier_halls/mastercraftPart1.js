/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 02 (Carbon-06):
 * Full-pack 24/24 upgrade for `pack_c6_guild_and_frontier_halls` at 0.0625m (1/16m)
 * human-scale architectural precision:
 * - 16 two-story walkable furnished guild halls, workshops, inns, mills & depots (`house()`)
 * - 3 multi-platform fortified arcane, ranger & sentry belfry watchtowers (`tower_belfry_scaffold`)
 * - 5 open-air guild forge, tannery, sawmill, stonemason gantry & beast-tamer yards (`plaza_pavilion_stall`)
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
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
} from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 4; // 0.25m plinth for 2-story house() entries
const CIVIC_BASE = 12; // 0.75m stone footing for civic towers & craft yards

const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_LAMP = 'emissive_lamp';

function paintMasonry(base) {
  const ashlar = paint('ashlar', base);
  const dark = shadeColorHex(base, 0.75);
  const mid = shadeColorHex(base, 0.84);
  return (x, y, z) => {
    if (y % 5 === 0) {
      const row = Math.floor(z / 9);
      const col = Math.floor((x + (row % 2) * 5) / 11);
      if (z % 9 === 0 || (x + (row % 2) * 5) % 11 === 0) return dark;
      return (row + col) % 2 === 0 ? mid : ashlar(x, y + 1, z);
    }
    return ashlar(x, y, z);
  };
}

function makePalette(cfg) {
  return {
    plinth: paintMasonry(cfg.plinth || 0x4f555e),
    wainscot: paintMasonry(cfg.wainscot || 0x6b727d),
    quoin: paintMasonry(cfg.quoin || 0x8a929e),
    wall: cfg.wallKind === 'ashlar'
      ? paintMasonry(cfg.wall || 0xdcd5c7)
      : cfg.wallKind === 'timber'
        ? paint('timber', cfg.wall || 0x82593a)
        : paint('plaster', cfg.wall || 0xe3dbc9),
    brick: paintMasonry(cfg.brick || 0x914535),
    cobble: paint('tile', cfg.cobble || 0x756f67),
    flagstone: paint('tile', cfg.flagstone || 0x677382),
    timber: paint('timber', cfg.timber || 0x4a3221),
    oak: paint('timber', cfg.oak || 0x734e32),
    plank: paint('timber', cfg.plank || 0x9c6f46),
    endgrain: paint('endgrain', cfg.endgrain || 0xc48b52),
    floor1: paint('timber', cfg.floor1 || 0x7a5538),
    floor2: paint('timber', cfg.floor2 || 0x8c6342),
    roof: paint(cfg.roofKind || 'tile', cfg.roof || 0x3d4b5c),
    roofAlt: paint('tile', cfg.roofAlt || shadeColorHex(cfg.roof || 0x3d4b5c, 0.84)),
    shutter: paint('timber', cfg.shutter || 0x34594a),
    iron: paint('metal', cfg.iron || 0x30353e),
    brass: paint('metal', cfg.brass || 0xcf9f46),
    copper: paint('metal', cfg.copper || 0x427d72),
    silkA: paint('silk', cfg.silkA || 0x9c322d),
    silkB: paint('silk', cfg.silkB || 0xe6d9be),
    water: paint('glaze', cfg.water || 0x45aec9),
    foliage: cfg.foliage || 0x45783e,
    bloom: cfg.bloom || 0xe6b44c,
  };
}

function windowBayX(g, x, y, z, wood, shutter, side = 1, halfW = 8) {
  const X = (dx) => x + side * dx;
  for (let i = -halfW; i <= halfW; i += 1) {
    const r2 = Math.max(0, halfW * halfW - i * i);
    const top = y + 14 + Math.round(Math.sqrt(r2) * 0.55);
    g.clearBox(X(-5), y, z + i, X(2), top, z + i);
    g.box(X(-4), y, z + i, X(-4), top, z + i, i === 0 ? wood : 0xffcf78, MAT_GLASS);
    g.box(x, top + 1, z + i, X(1), top + 2, z + i, wood);
    if (i % 4 === 0) g.box(X(-3), y, z + i, X(-3), top, z + i, wood);
  }
  for (const j of [5, 11]) g.box(X(-3), y + j, z - halfW, X(-3), y + j, z + halfW, wood);
  g.box(X(-2), y - 2, z - halfW - 2, X(2), y - 1, z + halfW + 2, wood);
  for (const s of [-1, 1]) {
    g.box(x, y, z + s * (halfW + 1), X(1), y + 16, z + s * (halfW + 2), wood);
    g.box(x, y, z + s * (halfW + 3), X(1), y + 15, z + s * (halfW + 6), shutter);
  }
}

function stampFlowerboxZ(g, x, y, zOut, side, m) {
  const za = Math.min(zOut + side, zOut + side * 3);
  const zb = Math.max(zOut + side, zOut + side * 3);
  g.box(x - 10, y, za, x + 10, y + 2, zb, m.plank);
  for (let dx = -8; dx <= 8; dx += 4) {
    g.ellipsoid(x + dx, y + 4, zOut + side * 2, 3, 2, 2, m.foliage);
    g.ellipsoid(x + dx, y + 5, zOut + side * 2, 1, 1, 1, m.bloom);
  }
}

function stampLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 3;
  g.box(x, y + 4, Math.min(zWall + side, zArm), x, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_METAL);
  g.box(x - 1, y, zArm - 1, x + 1, y + 3, zArm + 1, 0xffd278, MAT_LAMP);
  g.box(x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
}

function stampChandelier(g, cx, topY, cz, m, drop = 9) {
  g.box(cx, topY - drop, cz, cx, topY, cz, m.iron, MAT_METAL);
  g.ellipsoid(cx, topY - drop, cz, 5, 1, 5, m.brass, MAT_METAL);
  g.clearBox(cx - 3, topY - drop, cz - 3, cx + 3, topY - drop, cz + 3);
  g.box(cx, topY - drop, cz, cx, topY - drop + 1, cz, m.brass, MAT_METAL);
  for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
    g.box(cx + dx, topY - drop + 1, cz + dz, cx + dx, topY - drop + 3, cz + dz, 0xffe291, MAT_LAMP);
  }
}

function stampTableGroup(g, cx, y, cz, lenX, widZ, m, rug = true) {
  if (rug) {
    g.box(cx - lenX - 4, y, cz - widZ - 4, cx + lenX + 4, y, cz + widZ + 4, m.silkA);
    g.box(cx - lenX - 2, y, cz - widZ - 2, cx + lenX + 2, y, cz + widZ + 2, m.silkB);
  }
  for (const lx of [cx - lenX + 2, cx + lenX - 2]) {
    for (const lz of [cz - widZ + 1, cz + widZ - 1]) {
      g.box(lx, y + 1, lz, lx + 1, y + 11, lz + 1, m.timber);
    }
  }
  g.box(cx - lenX, y + 11, cz - widZ, cx + lenX, y + 12, cz + widZ, m.plank);
  lathe(g, cx + Math.min(lenX - 3, 5), cz, [[y + 13, 2], [y + 16, 1], [y + 18, 2]], 0xffcf6e, MAT_LAMP);
  for (const s of [-1, 1]) {
    const sz = cz + s * (widZ + 4);
    g.box(cx - lenX + 2, y + 1, sz - 1, cx + lenX - 2, y + 7, sz + 1, m.oak);
    g.box(cx - lenX + 1, y + 7, sz - 2, cx + lenX - 1, y + 8, sz + 2, m.plank);
  }
}

function stampBed(g, x0, y, z0, m) {
  const x1 = x0 + 20;
  const z1 = z0 + 28;
  g.box(x0 - 2, y, z0 - 2, x1 + 2, y, z1 + 2, m.silkB);
  g.box(x0, y + 1, z0, x1, y + 15, z0 + 2, m.timber);
  g.box(x0, y + 1, z1 - 1, x1, y + 11, z1, m.timber);
  g.box(x0, y + 4, z0, x1, y + 6, z1, m.oak);
  g.box(x0 + 2, y + 7, z0 + 3, x1 - 2, y + 10, z1 - 2, 0xf2e9d8);
  g.box(x0 + 2, y + 10, z0 + 10, x1 - 2, y + 11, z1 - 2, m.silkA);
}

function stampShelfRack(g, x0, y, z0, lenX, m, rows = 4) {
  const tones = [0x8f342e, 0x2e5c70, 0x4b6e3c, 0xc2923c, 0x6b4668, 0xd1be97];
  const x1 = x0 + lenX;
  g.box(x0, y + 1, z0, x1, y + rows * 7 + 2, z0 + 1, m.timber);
  for (let r = 0; r <= rows; r += 1) {
    const sy = y + 1 + r * 7;
    g.box(x0, sy, z0, x1, sy + 1, z0 + 5, m.plank);
    if (r < rows) {
      for (let bx = x0 + 2; bx <= x1 - 3; bx += 3) {
        g.box(bx, sy + 2, z0 + 2, bx + 1, sy + 6, z0 + 4, tones[(bx + r) % tones.length]);
      }
    }
  }
}

function stampCounterBar(g, x0, y, z0, x1, z1, m) {
  g.box(x0, y + 1, z0, x1, y + 14, z1, m.oak);
  g.box(x0 - 1, y + 15, z0 - 1, x1 + 1, y + 16, z1 + 1, m.plank);
}

function stampHearthStack(g, cx, cWall, topRoofY, floorY, m, wide = false) {
  const hw = wide ? 14 : 10;
  const zb = cWall + 4;
  g.box(cx - hw, GRADE, cWall + 1, cx + hw, floorY - 1, zb + 10, m.brick);
  g.clearBox(cx - hw + 4, GRADE + 2, zb + 3, cx + hw - 4, GRADE + 16, zb + 10);
  g.box(cx - hw + 5, GRADE + 2, zb + 4, cx + hw - 5, GRADE + 4, zb + 8, 0xff5a1f, MAT_LAMP);
  g.ellipsoid(cx, GRADE + 9, zb + 6, 3, 3, 3, m.iron, MAT_METAL);
  g.box(cx - hw - 2, GRADE + 18, zb + 2, cx + hw + 2, GRADE + 20, zb + 12, m.timber);
  const fw = wide ? 9 : 7;
  g.box(cx - fw, floorY, cWall + 1, cx + fw, topRoofY + 14, zb + 7, m.brick);
  g.box(cx - fw - 2, topRoofY + 13, cWall - 1, cx + fw + 2, topRoofY + 15, zb + 9, m.quoin);
  g.box(cx - 2, topRoofY + 16, cWall + 2, cx + 2, topRoofY + 19, zb + 6, 0xff6e2b, MAT_LAMP);
}

function stampDormer(g, cx, plate, dWall, m) {
  g.box(cx - 9, plate + 2, dWall - 12, cx + 9, plate + 16, dWall + 2, m.wall);
  g.box(cx - 5, plate + 5, dWall + 2, cx + 5, plate + 13, dWall + 2, 0xffd07a, MAT_GLASS);
  g.box(cx, plate + 5, dWall + 2, cx, plate + 13, dWall + 2, m.timber);
  for (let r = 0; r <= 7; r += 1) {
    g.box(cx - 11 + r, plate + 16 + r, dWall - 13, cx + 11 - r, plate + 17 + r, dWall + 4, m.roof);
  }
}

/**
 * Shared Two-Story Walkable Guild Hall & Workshop Core (`house()` compliant).
 */
function buildGuildHouseCore(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    mid = Math.floor((a + b) * 0.5),
    treads = 16,
    plate = 98,
    rise = 36,
    hip = false,
    kick = 0,
    sag = 0,
    over = 7,
    stairOnEast = false,
  } = plan;

  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 18;
  const floor = GRADE + treads * stairRise - 1;
  const upperMeters = treads * stairRise * VS;
  const doorHalf = 15; // 31 clear cells, declared 30/16 = 1.875m >= 1.6m
  const doorTopY = GRADE + 44; // 45 clear cells = 2.8125m >= 2.25m

  // 1. Stepped stone foundation plinth & porch threshold (y = 0..3)
  g.box(a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  g.box(mid - 26, 0, d, mid + 26, GRADE - 1, d + 16, m.flagstone);
  g.box(a + 5, GRADE - 1, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // 2. 5-cell thick masonry & half-timber/ashlar exterior walls (y = 4..plate)
  const buildWall = (x0, z0, x1, z1) => {
    g.box(x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    g.box(x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  // Water-table molding & inter-story belt beam
  g.box(a - 1, GRADE + 16, c - 1, b + 1, GRADE + 17, c, m.quoin);
  g.box(a - 1, GRADE + 16, d, b + 1, GRADE + 17, d + 1, m.quoin);
  g.box(a - 1, floor - 2, c - 1, b + 1, floor + 1, c, m.timber);
  g.box(a - 1, floor - 2, d, b + 1, floor + 1, d + 1, m.timber);
  g.box(a - 1, floor - 2, c - 1, a, floor + 1, d + 1, m.timber);
  g.box(b, floor - 2, c - 1, b + 1, floor + 1, d + 1, m.timber);

  // Corner quoins
  for (let y = GRADE; y <= plate - 3; y += 5) {
    const q = Math.floor((y - GRADE) / 5) % 2 === 0 ? 8 : 5;
    for (const [cx, sx] of [[a, 1], [b, -1]]) {
      for (const [cz, sz] of [[c, 1], [d, -1]]) {
        g.box(Math.min(cx, cx + sx * q), y, Math.min(cz, cz + sz * 4), Math.max(cx, cx + sx * q), Math.min(plate - 3, y + 3), Math.max(cz, cz + sz * 4), m.quoin);
        g.box(Math.min(cx, cx + sx * 4), y, Math.min(cz, cz + sz * q), Math.max(cx, cx + sx * 4), Math.min(plate - 3, y + 3), Math.max(cz, cz + sz * q), m.quoin);
      }
    }
  }

  // Structural bay posts & diagonal braces
  for (let x = a + 20; x <= b - 20; x += 20) {
    if (Math.abs(x - mid) >= 20) g.box(x - 1, GRADE + 17, d - 1, x + 1, plate - 3, d + 1, m.timber);
    g.box(x - 1, GRADE + 17, c - 1, x + 1, plate - 3, c + 1, m.timber);
  }
  for (let z = c + 20; z <= d - 20; z += 20) {
    g.box(a - 1, GRADE + 17, z - 1, a + 1, plate - 3, z + 1, m.timber);
    g.box(b - 1, GRADE + 17, z - 1, b + 1, plate - 3, z + 1, m.timber);
  }
  strand(g, [[a + 6, floor + 3, d], [a + 18, floor + 18, d]], m.timber, 1);
  strand(g, [[b - 6, floor + 3, d], [b - 18, floor + 18, d]], m.timber, 1);

  // 3. Ceiling joists & 2F floor slab
  for (let x = a + 8; x <= b - 8; x += 11) {
    const zEnd = Math.abs(x - mid) <= doorHalf + 3 ? d - 10 : d - 5;
    g.box(x, floor - 2, c + 5, x + 2, floor - 1, zEnd, m.timber);
  }
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // 4. Full-flight timber staircase
  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = d - 16;
  const stairEndZ = sz - treads * stairRun;
  const stairs = { x: sx, z: sz, width: stairWidth, treads, rise: stairRise, run: stairRun };

  g.clearBox(sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  const midStairZ = sz - Math.floor(treads * 0.5) * stairRun;
  g.box(sx, GRADE, stairEndZ, sx + 1, GRADE + Math.floor(treads * 0.65) * stairRise, midStairZ, m.timber);
  g.box(sx + stairWidth - 2, GRADE, stairEndZ, sx + stairWidth - 1, GRADE + Math.floor(treads * 0.65) * stairRise, midStairZ, m.timber);
  g.box(sx, GRADE, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);

  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    g.box(sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    g.box(sx, botY, tz - stairRun, sx + 1, ty + 1, tz, m.timber);
    g.box(sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 1, tz, m.timber);
    if (i % 2 === 0) {
      g.box(sx, ty + 1, tz - 2, sx, ty + 12, tz - 1, m.timber);
      g.box(sx + stairWidth - 1, ty + 1, tz - 2, sx + stairWidth - 1, ty + 12, tz - 1, m.timber);
    }
  }
  strand(g, [[sx, GRADE + 14, sz], [sx, floor + 13, stairEndZ]], m.timber);
  strand(g, [[sx + stairWidth - 1, GRADE + 14, sz], [sx + stairWidth - 1, floor + 13, stairEndZ]], m.timber);
  const innerRailX = stairOnEast ? sx - 1 : sx + stairWidth;
  g.box(innerRailX, floor + 1, stairEndZ, innerRailX, floor + 13, sz + 2, m.timber);
  g.box(Math.min(sx, innerRailX), floor + 1, sz + 2, Math.max(sx + stairWidth - 1, innerRailX), floor + 13, sz + 2, m.timber);

  // 5. Recessed casement windows on all 4 walls
  const y1Win = GRADE + 14;
  const y2Win = floor + 10;
  const frontXs = opts.frontWinXs || [a + 28, b - 28];
  const upperFrontXs = opts.upperFrontWinXs || [a + 28, mid, b - 28];
  const backXs = opts.backWinXs || [a + 28, b - 28];
  const sideZs = opts.sideWinZs || [c + 32, d - 32];
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 34 : b - 34);

  for (const wx of frontXs) {
    if (Math.abs(wx - mid) >= 28) {
      windowBay(g, wx, y1Win, d, m.timber, m.shutter, 1);
      stampFlowerboxZ(g, wx, y1Win - 4, d, 1, m);
    }
  }
  for (const wx of upperFrontXs) {
    windowBay(g, wx, y2Win, d, m.timber, m.shutter, 1);
  }
  for (const wx of backXs) {
    if (opts.withHearth === false || Math.abs(wx - hearthX) >= 22) {
      windowBay(g, wx, y1Win, c, m.timber, m.shutter, -1);
      windowBay(g, wx, y2Win, c, m.timber, m.shutter, -1);
    }
  }
  for (const wz of sideZs) {
    if (!opts.skipWestWindows) {
      if (stairOnEast) windowBayX(g, a, y1Win, wz, m.timber, m.shutter, -1);
      windowBayX(g, a, y2Win, wz, m.timber, m.shutter, -1);
    }
    if (!opts.skipEastWindows) {
      if (!stairOnEast) windowBayX(g, b, y1Win, wz, m.timber, m.shutter, 1);
      windowBayX(g, b, y2Win, wz, m.timber, m.shutter, 1);
    }
  }

  // Optional side-wall 1F doorway carved BEFORE lockRoof (strictly below floor - 6!)
  if (opts.eastDoorZ) {
    g.clearBox(b - 5, GRADE, opts.eastDoorZ - 11, b + 2, GRADE + 35, opts.eastDoorZ + 11);
  }
  if (opts.westDoorZ) {
    g.clearBox(a - 2, GRADE, opts.westDoorZ - 11, a + 5, GRADE + 35, opts.westDoorZ + 11);
  }

  // 6. Eave rafters & locked roof
  for (let x = a; x <= b; x += 12) {
    g.box(x, plate - 3, c - 6, x + 2, plate, d + 6, m.timber);
    strand(g, [[x + 1, plate - 10, d], [x + 1, plate - 2, d + 5]], m.timber, 1);
    strand(g, [[x + 1, plate - 10, c], [x + 1, plate - 2, c - 5]], m.timber, 1);
  }
  lockRoof(g, { x0: a, x1: b, z0: c, z1: d, plate, rise, hip, kick, sag, cover: m.roof, wall: m.wall, over });
  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    g.box(a - over, plate + 1 + rise, cz - 1, b + over, plate + 4 + rise, cz + 1, m.timber);
  }
  if (opts.dormers !== false) {
    for (const dx of [a + 34, b - 34]) {
      if (dx > a + 18 && dx < b - 18) stampDormer(g, dx, plate, d, m);
    }
  }

  // 7. Interior partition wall with walk-through archway
  const partX = stairOnEast ? mid - 26 : mid + 26;
  if (!opts.skipPartition && partX > a + 34 && partX < b - 34) {
    g.box(partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    const archZ = Math.round((c + 5 + d - 34) * 0.5);
    g.clearBox(partX, GRADE, archZ - 11, partX + 2, GRADE + 36, archZ + 11);
    g.box(partX, GRADE + 37, archZ - 12, partX + 2, GRADE + 39, archZ + 12, m.timber);
  }

  // 8. Masonry hearth & chimney
  if (opts.withHearth !== false) {
    stampHearthStack(g, hearthX, c, plate + Math.round(rise * 0.72), floor, m, Boolean(opts.wideHearth));
  }

  // 9. Grand entrance portal, porch canopy, inward-open double oak doors, lanterns & guild signboard
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    g.box(jx0, GRADE, d - 5, jx1, doorTopY + 3, d + 2, m.quoin);
    const px = mid + s * (doorHalf + 7);
    g.box(px - 1, GRADE, d + 11, px + 1, doorTopY + 5, d + 13, m.timber);
    strand(g, [[px, doorTopY - 8, d + 12], [px, doorTopY + 4, d + 2]], m.timber, 1);
    // Swung-open interior door leaves
    const dx = mid + s * (doorHalf + 1);
    g.box(dx, GRADE, d - 18, dx + s, doorTopY - 2, d - 5, m.plank);
    g.box(dx, GRADE + 19, d - 15, dx + s, GRADE + 20, d - 14, m.brass, MAT_METAL);
  }
  g.box(mid - doorHalf - 6, doorTopY + 1, d - 5, mid + doorHalf + 6, doorTopY + 4, d + 3, m.timber);
  for (let step = 0; step <= 13; step += 1) {
    const py = doorTopY + 7 - Math.floor(step / 3);
    g.box(mid - doorHalf - 9, py, d + 1 + step, mid + doorHalf + 9, py + 2, d + 1 + step, m.roofAlt);
  }
  stampLanternZ(g, mid - doorHalf - 7, GRADE + 26, d + 1, 1, m);
  stampLanternZ(g, mid + doorHalf + 7, GRADE + 26, d + 1, 1, m);
  const signX = mid + doorHalf + 11;
  g.box(signX, GRADE + 38, d + 1, signX + 1, GRADE + 39, d + 14, m.iron, MAT_METAL);
  g.box(signX, GRADE + 27, d + 4, signX + 1, GRADE + 36, d + 13, m.plank);
  g.ellipsoid(signX + 1, GRADE + 32, d + 8, 1, 3, 3, m.brass, MAT_METAL);

  stampChandelier(g, mid, floor - 2, Math.round((c + d) * 0.5), m, 9);
  stampChandelier(g, stairOnEast ? a + 36 : b - 36, plate - 1, Math.round((c + d) * 0.5), m, 10);

  return { floor, upperMeters, mid, doorHalf, doorTopY, stairs, partX, hearthX };
}

function finalizeGuildHouse(id, g, ctx, plan, core, m, rooms, furnitureZones) {
  const { a, b, c, d, plate } = plan;
  const { floor, upperMeters, mid, doorHalf, doorTopY, stairs } = core;

  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, m.flagstone);
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }
  g.pruneFloatingVoxels({ policy: 'ground' });

  const interiorMeta = {
    floors: [0, upperMeters],
    rooms,
    stairwell: stairs,
    furnitureZones,
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= GRADE * VS;
  }
  h.bounds.min.y = -(GRADE * VS);
  h.bounds.max.y = +(h.bounds.max.y - GRADE * VS).toFixed(4);
  return h;
}

function finalizeCivicFacility(id, g, ctx, civicStructureMeta) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, { civicStructureMeta });
  const shiftY = +(CIVIC_BASE * VS).toFixed(4);
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= shiftY;
  }
  h.bounds.min.y = -shiftY;
  h.bounds.max.y = +(h.bounds.max.y - shiftY).toFixed(4);
  return h;
}

/* ============================================================================
 * 1-24 Bespoke Guild, Governance & Frontier Workshop Builders
 * ========================================================================== */

// 1. Guild Bounty Hall (悬赏大厅, complex, hall=true)
function buildBountyBoardHall(id, ctx) {
  const g = grid(228, 168, 204, VS);
  const m = makePalette({ wall: 0xded6c6, roof: 0x4b5663, silkA: 0x9c362b, shutter: 0x3b5949 });
  const plan = { a: 18, b: 202, c: 20, d: 168, treads: 18, plate: 104, rise: 38, hip: false, kick: 4 };
  const core = buildGuildHouseCore(g, plan, m, { wideHearth: true, skipPartition: true });

  // Front paved guild forecourt & twin roofed freestanding pine bounty notice boards with parchment bills
  g.box(24, 0, plan.d + 1, 196, GRADE - 1, 194, m.cobble);
  for (const bx of [48, 172]) {
    g.box(bx - 14, GRADE, 182, bx - 12, GRADE + 34, 184, m.timber);
    g.box(bx + 12, GRADE, 182, bx + 14, GRADE + 34, 184, m.timber);
    g.box(bx - 13, GRADE + 10, 183, bx + 13, GRADE + 30, 184, m.plank);
    for (const px of [bx - 9, bx - 2, bx + 5]) {
      g.box(px, GRADE + 14, 185, px + 4, GRADE + 25, 185, 0xf4ebd6);
      g.set(px + 2, GRADE + 15, 185, 0xb8322b);
    }
    g.box(bx - 16, GRADE + 33, 180, bx + 16, GRADE + 36, 187, m.roofAlt);
  }
  // 1F Clerk registration counter, quest ledger desks & waiting benches; 2F Guildmaster strategy suite
  stampCounterBar(g, 118, GRADE, 38, 182, 48, m);
  stampShelfRack(g, 122, GRADE, 26, 54, m, 5);
  stampTableGroup(g, 68, GRADE, 78, 14, 8, m, true);
  stampTableGroup(g, 68, GRADE, 122, 14, 8, m, true);
  stampTableGroup(g, 136, core.floor, 78, 16, 9, m, true);
  stampBed(g, 52, core.floor, 32, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['bounty_dispatch_great_hall', 'clerk_registry_counter', 'guildmaster_strategy_loft'],
    [{ floor: 0, x: 150, z: 43, tag: 'bounty_clerk_counter' }, { floor: 1, x: 136, z: 78, tag: 'guildmaster_table' }]
  );
}

// 2. Relic Appraisal Counter Hall (鉴定柜台厅, building, hall=true)
function buildAppraisalCounterHall(id, ctx) {
  const g = grid(202, 184, 178, VS);
  const m = makePalette({ wall: 0xd9d4c7, roof: 0x3f4a5c, silkA: 0x2f4d69, shutter: 0x374c5e });
  const plan = { a: 16, b: 188, c: 20, d: 160, treads: 16, plate: 98, rise: 32, hip: true, kick: 4 };
  const core = buildGuildHouseCore(g, plan, m, {});

  // Elevated Brass-and-Crystal Clerestory Skylight Lantern Cupola crowning roof center (y = 124..174)
  g.box(78, 120, 68, 126, 152, 112, m.timber);
  g.box(82, 126, 67, 122, 146, 113, 0x8be2f5, MAT_GLASS);
  g.box(77, 126, 72, 127, 146, 108, 0x8be2f5, MAT_GLASS);
  lockRoof(g, { x0: 76, x1: 128, z0: 66, z1: 114, plate: 152, rise: 18, hip: true, kick: 4, cover: m.roof, wall: m.timber, over: 4 });
  lathe(g, 102, 90, [[170, 2.5], [175, 1.2], [177, 2]], m.brass, MAT_METAL);

  // 1F Brass balance-scale appraisal counter & iron relic strongbox vault; 2F Relic cataloguing archive
  stampCounterBar(g, core.partX + 8, GRADE, 64, plan.b - 12, 74, m);
  lathe(g, core.partX + 20, 69, [[GRADE + 17, 2.5], [GRADE + 24, 1], [GRADE + 25, 5]], m.brass, MAT_METAL);
  g.box(core.partX + 12, GRADE + 1, 28, plan.b - 14, GRADE + 28, 42, m.iron, MAT_METAL);
  stampTableGroup(g, 66, GRADE, 92, 12, 7, m, true);
  stampShelfRack(g, core.partX + 8, core.floor, 28, 38, m, 4);
  stampTableGroup(g, 72, core.floor, 88, 13, 8, m, true);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['relic_appraisal_counter_hall', 'iron_vault_strongroom', 'skylight_archive_gallery'],
    [{ floor: 0, x: core.partX + 22, z: 69, tag: 'brass_appraisal_scales' }, { floor: 1, x: 72, z: 88, tag: 'catalog_table' }]
  );
}

// 3. Blacksmith Forge Yard (铁匠锻院, building, plaza_pavilion_stall)
function buildBlacksmithForgeYard(id, ctx) {
  const g = grid(186, 138, 162, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0x85807a, roof: 0x474340, brick: 0x8f4626, cobble: 0x615e59 });

  g.box(10, 0, 10, 175, CIVIC_BASE, 151, m.plinth);
  g.box(14, CIVIC_BASE, 14, 171, CIVIC_BASE, 147, m.cobble);
  g.box(26, CIVIC_BASE, 26, 158, CIVIC_BASE, 136, m.flagstone);

  // Heavy Timber- &-Stone Open-Front Forge Shed Canopy over North-West 60% of yard (eave plate y = 58)
  for (const px of [24, 66, 118, 160]) {
    for (const pz of [24, 112]) {
      g.box(px - 2, CIVIC_BASE + 1, pz - 2, px + 3, 58, pz + 3, m.quoin);
    }
    g.box(px - 1, 56, 22, px + 2, 58, 114, m.timber);
  }
  g.box(22, 56, 22, 162, 58, 25, m.timber);
  g.box(22, 56, 111, 162, 58, 114, m.timber);
  lockRoof(g, { x0: 22, x1: 162, z0: 22, z1: 114, plate: 59, rise: 28, hip: true, cover: m.roof, wall: m.timber, over: 6 });

  // Twin-Bellows Tall Blast Furnace & Brick Stack on West flank (x = 28..58, z = 34..74, rising to y = 132!)
  g.box(28, CIVIC_BASE + 1, 34, 58, 56, 74, m.brick);
  g.clearBox(52, CIVIC_BASE + 3, 46, 60, CIVIC_BASE + 18, 62);
  g.box(46, CIVIC_BASE + 3, 48, 56, CIVIC_BASE + 8, 60, 0xff5a1a, MAT_LAMP);
  g.box(32, 57, 40, 52, 128, 66, m.brick);
  g.box(30, 127, 38, 54, 130, 68, m.quoin);
  g.box(36, 130, 46, 48, 133, 60, 0xff7028, MAT_LAMP);
  // Twin leather bellows, double horn anvils & quench trough (leaving center x = 74..114 100% clear!)
  g.ellipsoid(42, CIVIC_BASE + 14, 84, 8, 5, 6, m.plank);
  for (const az of [54, 84]) {
    g.box(124, CIVIC_BASE + 1, az - 4, 132, CIVIC_BASE + 9, az + 4, m.timber);
    g.box(121, CIVIC_BASE + 10, az - 2, 137, CIVIC_BASE + 14, az + 2, m.iron, MAT_METAL);
  }
  g.box(122, CIVIC_BASE + 1, 98, 144, CIVIC_BASE + 10, 110, m.quoin);
  g.box(125, CIVIC_BASE + 7, 101, 141, CIVIC_BASE + 10, 107, m.water, MAT_GLASS);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Open-shed guild blacksmith forge yard with twin-bellows blast furnace, anvils, and quench trough',
    deck: { x0: 18, x1: 167, z0: 18, z1: 143, y: CIVIC_BASE },
    clearPassage: { x0: 74, x1: 112, y0: CIVIC_BASE + 1, y1: 54, z0: 28, z1: 138 },
    canopyY: 59,
    focalBox: { x0: 28, x1: 58, y0: CIVIC_BASE + 1, y1: 130, z0: 34, z1: 74 },
  });
}

// 4. Alchemist Retort Workshop (炼金工坊, building, hall=true due to 'workshop' -> 'shop'!)
function buildAlchemistRetortWorkshop(id, ctx) {
  const g = grid(240, 174, 176, VS);
  const m = makePalette({ wall: 0xcfd4c3, roof: 0x3c5248, copper: 0x4b9478, silkA: 0x2b694e, shutter: 0x2f5746 });
  const plan = { a: 14, b: 186, c: 18, d: 158, treads: 16, plate: 98, rise: 34, hip: false, kick: 5 };
  const core = buildGuildHouseCore(g, plan, m, { eastDoorZ: 88, skipEastWindows: true });

  // East Copper Alembic Condenser Cistern & Curved Retort Exhaust Flue Pipe rising to y = 166
  g.box(plan.b + 1, 0, 42, 230, GRADE - 1, 138, m.cobble);
  lathe(g, 208, 72, [[GRADE, 14], [GRADE + 28, 14], [GRADE + 36, 9], [GRADE + 44, 4]], m.copper, MAT_METAL);
  strand(g, [[208, GRADE + 44, 72], [208, 118, 72], [192, 148, 72], [180, 162, 72]], m.copper, 2, MAT_METAL);
  g.ellipsoid(180, 165, 72, 3, 3, 3, 0x6bf2a8, MAT_LAMP);
  // Glowing green reagent cooling tank
  g.box(194, GRADE, 98, 224, GRADE + 12, 128, m.quoin);
  g.box(197, GRADE + 8, 101, 221, GRADE + 12, 125, paint('glaze', 0x4be09b), MAT_GLASS);

  // 1F Retort distillation benches & glowing alembic flasks; 2F Apothecary herb-jar library
  stampCounterBar(g, core.partX + 10, GRADE, 44, plan.b - 12, 56, m);
  for (let fx = core.partX + 16; fx <= plan.b - 16; fx += 10) {
    lathe(g, fx, 50, [[GRADE + 17, 3], [GRADE + 22, 1.2], [GRADE + 25, 2]], fx % 20 === 0 ? 0x57f2aa : 0xb266ff, MAT_LAMP);
  }
  stampTableGroup(g, 64, GRADE, 88, 13, 8, m, true);
  stampShelfRack(g, core.partX + 8, core.floor, 26, 44, m, 4);
  stampBed(g, 52, core.floor, 32, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['alchemist_retort_distillery', 'copper_condenser_annex', 'reagent_codex_loft'],
    [{ floor: 0, x: core.partX + 24, z: 50, tag: 'alembic_retort_bench' }, { floor: 1, x: core.partX + 24, z: 30, tag: 'reagent_shelves' }]
  );
}

// 5. Mana Crystal Watchtower (魔晶高塔, complex, tower_belfry_scaffold)
function buildManaCrystalWatchtower(id, ctx) {
  const g = grid(148, 238, 152, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xdedfe8, quoin: 0x8b90a6, roof: 0x3f4761, brass: 0xd9b85f });

  g.box(10, 0, 10, 137, CIVIC_BASE + 2, 141, m.plinth);
  g.box(14, CIVIC_BASE + 2, 14, 133, CIVIC_BASE + 2, 137, m.flagstone);
  const y0 = CIVIC_BASE + 2; // 14
  const y1 = 64; // +3.125m >= 2.2m
  const y2 = 114; // +3.125m >= 2.2m
  const ringTop = 160;

  // 4 corner stone piers + flying buttresses framing clear ground sanctuary avenue x = 52..95, z = 20..131
  for (const px of [34, 104]) {
    for (const pz of [36, 106]) {
      g.box(px, y0 + 1, pz, px + 9, ringTop, pz + 9, m.wall);
      g.box(px - 1, 58, pz - 1, px + 10, 61, pz + 10, m.quoin);
      g.box(px - 1, 108, pz - 1, px + 10, 111, pz + 10, m.quoin);
    }
    // Flying buttress arches springing from outer courtyard piers into main tower piers
    const outX = px < 70 ? 16 : 126;
    g.box(outX, y0 + 1, 66, outX + 5, 76, 84, m.quoin);
    strand(g, [[outX + 2, 74, 75], [px + 4, 108, 75]], m.quoin, 2);
  }

  // Platform 1 (y = 64) & Platform 2 (y = 114)
  g.box(34, y1 - 2, 36, 113, y1, 115, m.flagstone);
  g.box(34, y1 + 1, 36, 113, y1 + 12, 38, m.quoin);
  g.box(34, y1 + 1, 113, 113, y1 + 12, 115, m.quoin);

  g.box(32, y2 - 2, 34, 115, y2, 117, m.flagstone);
  g.box(32, y2 + 1, 34, 115, y2 + 13, 36, m.quoin);
  g.box(32, y2 + 1, 115, 115, y2 + 13, 117, m.quoin);
  g.box(32, y2 + 1, 34, 34, y2 + 13, 117, m.quoin);
  g.box(113, y2 + 1, 34, 115, y2 + 13, 117, m.quoin);

  // Crown Astrolabe Brass Cradle & Faceted Glowing Cyan Mana Crystal Prism (y = 160..232, 100% 6-connected!)
  g.box(32, ringTop - 3, 34, 115, ringTop + 2, 117, m.quoin);
  for (const [bx, bz] of [[38, 40], [109, 40], [38, 111], [109, 111]]) {
    strand(g, [[bx, ringTop + 2, bz], [74, 192, 75]], m.brass, 2, MAT_METAL);
  }
  // Multi-faceted diamond mana crystal core (y = 182..232) clasped by brass prongs
  for (let dy = -25; dy <= 25; dy += 1) {
    const r = Math.max(1, Math.round(14 * (1 - Math.abs(dy) / 26)));
    g.ellipsoid(74, 207 + dy, 75, r, 1, r, Math.abs(dy) < 10 ? 0x8cf4ff : 0x3ec6f0, Math.abs(dy) < 10 ? MAT_LAMP : MAT_GLASS);
  }

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'tower_belfry_scaffold',
    purpose: 'Three-tier flying-buttress arcane observatory spire crowned by a brass-cradled mana prism',
    platforms: [
      { x0: 46, x1: 101, z0: 48, z1: 103, y: y0 },
      { x0: 46, x1: 101, z0: 48, z1: 103, y: y1 },
      { x0: 46, x1: 101, z0: 48, z1: 103, y: y2 },
    ],
    clearPassage: { x0: 52, x1: 95, y0: y0 + 1, y1: y1 - 5, z0: 22, z1: 128 },
  });
}

// 6. Lord Council Chamber (领主议事堂, complex, house)
function buildLordCouncilChamber(id, ctx) {
  const g = grid(188, 184, 208, VS);
  const m = makePalette({ wall: 0xe6dfd1, roof: 0x475261, silkA: 0x8c2d35, shutter: 0x6e2f37 });
  const plan = { a: 18, b: 170, c: 22, d: 150, treads: 18, plate: 104, rise: 36, hip: true, kick: 5 };
  const core = buildGuildHouseCore(g, plan, m, { wideHearth: true });

  // Grand 4-Column Classical Limestone Front Portico & Pediment (z = 151..194, keeping center x = 76..112 open!)
  g.box(34, 0, plan.d + 1, 154, GRADE - 1, 194, m.flagstone);
  for (const px of [40, 66, 122, 148]) {
    g.box(px - 3, GRADE, 184, px + 3, GRADE + 6, 190, m.quoin);
    lathe(g, px, 187, [[GRADE + 7, 3], [GRADE + 52, 2.5], [GRADE + 55, 3.5]], m.wall);
  }
  g.box(36, GRADE + 56, 150, 152, GRADE + 60, 192, m.quoin);
  lockRoof(g, { x0: 38, x1: 150, z0: 150, z1: 190, plate: GRADE + 60, rise: 18, hip: false, cover: m.roof, wall: m.quoin, over: 4 });
  // Brass council belfry lantern finial on main roof apex (y = 140..176)
  lathe(g, 94, 86, [[138, 10], [154, 9], [168, 3], [176, 1]], m.brass, MAT_METAL);

  // 1F Domain war-map sand-table & council seats; 2F Chancellor chamber & charter archive
  stampTableGroup(g, core.partX + 24, GRADE, 86, 14, 16, m, true);
  stampShelfRack(g, 52, GRADE, 28, 36, m, 4);
  stampBed(g, core.partX + 12, core.floor, 34, m);
  stampTableGroup(g, 64, core.floor, 88, 13, 8, m, true);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['domain_sandtable_council_hall', 'colonnade_civic_portico', 'chancellor_charter_suite'],
    [{ floor: 0, x: core.partX + 24, z: 86, tag: 'domain_war_sandtable' }, { floor: 1, x: core.partX + 22, z: 48, tag: 'chancellor_suite' }]
  );
}

// 7. Homestead Timber Granary (农庄谷仓, building, house)
function buildHomesteadTimberGranary(id, ctx) {
  const g = grid(172, 162, 156, VS);
  const m = makePalette({ wallKind: 'timber', wall: 0x946743, roofKind: 'thatch', roof: 0xb38339, silkA: 0xb05830 });
  const plan = { a: 18, b: 154, c: 20, d: 132, treads: 16, plate: 96, rise: 46, hip: false, sag: 3 };
  const core = buildGuildHouseCore(g, plan, m, {});

  // Projecting gable grain-hoist timber beam, iron pulley & outdoor grain-sack loading dock
  g.box(core.mid - 2, plan.plate + 16, plan.d - 2, core.mid + 2, plan.plate + 20, plan.d + 16, m.timber);
  g.box(core.mid, plan.plate - 4, plan.d + 14, core.mid, plan.plate + 16, plan.d + 14, m.iron, MAT_METAL);
  g.box(22, 0, plan.d + 1, 58, GRADE + 6, plan.d + 14, m.plank);
  for (let i = 0; i < 4; i += 1) {
    g.ellipsoid(32 + (i % 2) * 12, GRADE + 10, plan.d + 6 + Math.floor(i / 2) * 5, 5, 4, 4, 0xdcc596);
  }
  // 1F & 2F Timber grain bins brimming with golden wheat + tally desk
  for (const [fy, z0] of [[GRADE, 34], [core.floor, 34]]) {
    g.box(core.partX + 8, fy + 1, z0, plan.b - 10, fy + 14, z0 + 22, m.plank);
    g.box(core.partX + 10, fy + 12, z0 + 2, plan.b - 12, fy + 15, z0 + 20, 0xebc85e);
  }
  stampTableGroup(g, 58, GRADE, 82, 10, 6, m, true);
  stampBed(g, 50, core.floor, 34, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['raised_grain_bin_floor', 'hoist_receiving_bay', 'upper_wheat_loft'],
    [{ floor: 0, x: core.partX + 20, z: 45, tag: 'timber_grain_bins' }, { floor: 1, x: core.partX + 20, z: 45, tag: 'wheat_storage_loft' }]
  );
}

// 8. Stone Windmill Gristmill (风车磨坊, building, house)
function buildStoneWindmillGristmill(id, ctx) {
  const g = grid(250, 206, 152, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xc8c0b0, roof: 0x994a33, silkA: 0xa8462c, silkB: 0xf0dfc0 });
  const plan = { a: 14, b: 152, c: 22, d: 134, treads: 16, plate: 96, rise: 32, hip: false };
  const core = buildGuildHouseCore(g, plan, m, { skipEastWindows: true, eastDoorZ: 78 });

  // East Tall Chamfered Stone Windmill Tower (x = 160..226, z = 44..110, conical cap to y = 188) + 4 Lattice Sails
  g.box(plan.b + 1, 0, 36, 240, GRADE - 1, 126, m.cobble);
  g.box(plan.b + 1, GRADE, 64, 164, core.floor + 26, 92, m.plank);
  const tcx = 193;
  const tcz = 77;
  for (let y = GRADE; y <= 148; y += 1) {
    const r = 30 - Math.floor((y - GRADE) / 36);
    for (let z = tcz - r; z <= tcz + r; z += 1) {
      for (let x = tcx - r; x <= tcx + r; x += 1) {
        const md = Math.abs(x - tcx) + Math.abs(z - tcz);
        if (md <= Math.round(r * 1.48) && (md >= Math.round(r * 1.48) - 4 || Math.abs(x - tcx) >= r - 3 || Math.abs(z - tcz) >= r - 3)) {
          g.set(x, y, z, m.wall(x, y, z));
        }
      }
    }
  }
  for (let s = 0; s <= 38; s += 1) {
    const r = Math.max(2, Math.round(28 * (1 - s / 39)));
    g.ellipsoid(tcx, 149 + s, tcz, r, 1, r, s % 4 === 0 ? m.timber : m.roof);
  }
  const axY = 144;
  const sz = 114;
  g.box(tcx - 2, axY - 2, 102, tcx + 2, axY + 2, sz + 2, m.timber);
  g.box(tcx - 1, axY - 46, sz, tcx + 1, axY + 46, sz + 1, m.timber);
  g.box(tcx - 44, axY - 1, sz, tcx + 44, axY + 1, sz + 1, m.timber);
  drape(g, 11, 32, (u, v) => [tcx + 2 + u, axY + 8 + v, sz + Math.round(u * 0.2)], m.silkB);
  drape(g, 11, 32, (u, v) => [tcx - 2 - u, axY - 8 - v, sz + Math.round(u * 0.2)], m.silkB);
  drape(g, 32, 11, (u, v) => [tcx + 8 + u, axY - 2 - v, sz + Math.round(v * 0.2)], m.silkA);
  drape(g, 32, 11, (u, v) => [tcx - 8 - u, axY + 2 + v, sz + Math.round(v * 0.2)], m.silkA);

  // 1F Circular quern millstone & hopper; 2F Miller quarters
  lathe(g, core.partX + 20, 64, [[GRADE + 1, 11], [GRADE + 12, 10]], m.quoin);
  stampTableGroup(g, 56, GRADE, 82, 10, 6, m, true);
  stampBed(g, core.partX + 10, core.floor, 32, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['gristmill_quern_floor', 'windmill_rotor_tower', 'miller_loft_quarters'],
    [{ floor: 0, x: core.partX + 20, z: 64, tag: 'stone_millstone' }, { floor: 1, x: core.partX + 20, z: 46, tag: 'miller_bed' }]
  );
}

// 9. Stabled Waystation Inn (马厩驿馆, building, house)
function buildStabledWaystationInn(id, ctx) {
  const g = grid(252, 156, 168, VS);
  const m = makePalette({ wall: 0xe6dcc8, roof: 0x7d4834, silkA: 0x9e3e2b, shutter: 0x3b5946 });
  const plan = { a: 14, b: 164, c: 20, d: 142, treads: 16, plate: 98, rise: 36, hip: true, kick: 3 };
  const core = buildGuildHouseCore(g, plan, m, { wideHearth: true, eastDoorZ: 84 });

  // East 3-Stall Covered Timber Horse Stable Wing & Hayrack Paddock (x = 165..244, z = 28..146)
  g.box(plan.b + 1, 0, 28, 244, GRADE - 1, 146, m.cobble);
  for (const sx of [166, 192, 218, 242]) {
    g.box(sx, GRADE, 32, sx + 2, GRADE + 42, 96, m.timber);
    g.box(sx, GRADE, 34, sx + 2, GRADE + 22, 94, m.plank);
  }
  g.box(165, GRADE, 32, 244, GRADE + 42, 35, m.plank);
  // Sloped stable roof & hay manger + front paddock fence & water trough
  for (let z = 30; z <= 102; z += 1) {
    const sy = GRADE + 52 - Math.round(((z - 30) / 72) * 14);
    g.box(165, sy, z, 245, sy + 2, z, m.roofAlt);
  }
  g.box(172, GRADE, 38, 238, GRADE + 10, 46, m.oak);
  g.box(174, GRADE + 9, 39, 236, GRADE + 12, 45, paint('thatch', 0xd9ad4e));
  g.box(166, GRADE, 142, 242, GRADE + 13, 144, m.timber);
  g.box(241, GRADE, 98, 243, GRADE + 13, 144, m.timber);

  // 1F Waystation tavern taproom; 2F Traveler guest rooms
  stampCounterBar(g, core.partX + 8, GRADE, 36, plan.b - 12, 46, m);
  stampTableGroup(g, 60, GRADE, 86, 13, 8, m, true);
  stampBed(g, core.partX + 10, core.floor, 32, m);
  stampBed(g, 52, core.floor, 32, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['waystation_common_taproom', 'three_stall_horse_stable', 'traveler_upper_guestrooms'],
    [{ floor: 0, x: 60, z: 86, tag: 'waystation_dining_hall' }, { floor: 1, x: core.partX + 20, z: 46, tag: 'inn_guest_beds' }]
  );
}

// 10. Hotspring Bathhouse Inn (温泉旅社, complex, house)
function buildHotspringBathhouseInn(id, ctx) {
  const g = grid(238, 160, 218, VS);
  const m = makePalette({ wall: 0xebe3d3, roof: 0x355952, silkA: 0x2f6e62, water: 0x5ad4e6 });
  const plan = { a: 16, b: 168, c: 16, d: 136, treads: 18, plate: 102, rise: 36, hip: true, kick: 7 };
  const core = buildGuildHouseCore(g, plan, m, { eastDoorZ: 84 });

  // East & South Bamboo-Screened Open-Air Steaming Rockery Hot-Spring Bath Courtyard (x = 169..228, z = 24..204)
  g.box(plan.b + 1, 0, 24, 228, GRADE - 1, 204, m.cobble);
  g.box(30, 0, plan.d + 1, 228, GRADE - 1, 204, m.cobble);
  // Bamboo privacy fence around East & South-East hot-spring garden (keeping main door x=77..107, z=130..150 clear!)
  g.box(225, GRADE, 26, 227, GRADE + 28, 202, paint('timber', 0x6b8c49));
  g.box(134, GRADE, 200, 227, GRADE + 28, 202, paint('timber', 0x6b8c49));
  // Natural boulder-rimmed glowing turquoise mineral hot-spring pool (x = 152..218, z = 96..190)
  g.box(150, GRADE, 94, 220, GRADE + 9, 192, m.quoin);
  g.box(156, GRADE + 3, 100, 214, GRADE + 9, 186, m.water, MAT_GLASS);
  g.ellipsoid(212, GRADE + 14, 104, 8, 9, 7, m.wainscot);
  // Covered wooden footbath pavilion & lantern in courtyard
  for (const [px, pz] of [[176, 36], [216, 36], [176, 76], [216, 76]]) {
    g.box(px, GRADE, pz, px + 2, GRADE + 34, pz + 2, m.timber);
  }
  lockRoof(g, { x0: 174, x1: 218, z0: 34, z1: 78, plate: GRADE + 35, rise: 16, hip: true, kick: 5, cover: m.roof, wall: m.timber, over: 4 });

  // 1F Bathhouse reception & wooden changing lockers; 2F Tatami suite
  stampShelfRack(g, core.partX + 8, GRADE, 24, 34, m, 4);
  stampTableGroup(g, 62, GRADE, 82, 12, 7, m, true);
  stampBed(g, core.partX + 10, core.floor, 30, m);
  stampTableGroup(g, 62, core.floor, 82, 12, 7, m, true);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['bathhouse_locker_lobby', 'open_air_hotspring_rockery', 'tatami_relaxation_suite'],
    [{ floor: 0, x: 185, z: 143, tag: 'steaming_hotspring_pool' }, { floor: 1, x: core.partX + 20, z: 44, tag: 'bathhouse_guest_suite' }]
  );
}

// 11. Frontier Camp Cabin (营地木屋, building, house)
function buildFrontierCampCabin(id, ctx) {
  const g = grid(176, 146, 150, VS);
  const m = makePalette({ wallKind: 'timber', wall: 0x7d5436, roof: 0x45543f, silkA: 0x8f452c });
  const plan = { a: 28, b: 160, c: 18, d: 128, treads: 16, plate: 96, rise: 34, hip: false, stairOnEast: true };
  const core = buildGuildHouseCore(g, plan, m, { dormers: false });

  // Interlocking notched log-cabin corner saddle projections + West covered scout supply lean-to
  for (let y = GRADE + 4; y <= plan.plate - 4; y += 6) {
    for (const cx of [plan.a - 3, plan.b + 1]) {
      for (const cz of [plan.c - 3, plan.d + 1]) {
        g.box(cx, y, cz, cx + 2, y + 3, cz + 2, m.endgrain);
      }
    }
  }
  g.box(8, 0, 32, plan.a - 1, GRADE - 1, 114, m.plinth);
  for (const pz of [36, 74, 110]) g.box(10, GRADE, pz, 12, GRADE + 30, pz + 2, m.timber);
  for (let s = 0; s <= 18; s += 1) {
    g.box(8 + s, GRADE + 30 + Math.floor(s * 0.5), 30, 10 + s, GRADE + 32 + Math.floor(s * 0.5), 116, m.roof);
  }
  g.box(14, GRADE, 44, 24, GRADE + 12, 98, m.plank);

  // 1F Frontier patrol table & gear rack; 2F Scout bunk loft
  stampTableGroup(g, 58, GRADE, 74, 11, 6, m, true);
  stampShelfRack(g, core.partX + 6, GRADE, 24, 26, m, 4);
  stampBed(g, 42, core.floor, 30, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['frontier_patrol_hearth_room', 'log_supply_lean_to', 'ranger_bunk_loft'],
    [{ floor: 0, x: 58, z: 74, tag: 'patrol_briefing_table' }, { floor: 1, x: 52, z: 44, tag: 'ranger_bunks' }]
  );
}

// 12. Tannery Drying Shed (制革晒坊, building, plaza_pavilion_stall)
function buildTanneryDryingShed(id, ctx) {
  const g = grid(172, 118, 144, VS);
  const m = makePalette({ roofKind: 'thatch', roof: 0x6b4f37, silkA: 0xa66b38, silkB: 0xcfa572 });

  g.box(10, 0, 10, 161, CIVIC_BASE, 133, m.plinth);
  g.box(14, CIVIC_BASE, 14, 157, CIVIC_BASE, 129, m.cobble);

  // Open-sided high-ventilated timber tannery pavilion (eave plate y = 56, louvered roof apex y = 108)
  for (const px of [22, 60, 110, 150]) {
    for (const pz of [22, 120]) {
      g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 56, pz + 3, m.timber);
    }
    g.box(px, 54, 20, px + 2, 56, 122, m.oak);
  }
  g.box(20, 54, 20, 152, 56, 23, m.oak);
  g.box(20, 54, 119, 152, 56, 122, m.oak);
  lockRoof(g, { x0: 20, x1: 152, z0: 20, z1: 122, plate: 57, rise: 42, hip: false, sag: 3, cover: m.roof, wall: m.timber, over: 6 });

  // West bay: 2 stone oak-bark tanning vats; East bay: 3 timber A-frame pelt-drying racks with taut hides (center x=68..104 clear!)
  for (const vz of [34, 78]) {
    g.box(28, CIVIC_BASE + 1, vz, 58, CIVIC_BASE + 10, vz + 26, m.quoin);
    g.box(31, CIVIC_BASE + 7, vz + 3, 55, CIVIC_BASE + 10, vz + 23, paint('glaze', 0x6e4626), MAT_GLASS);
  }
  for (const fz of [36, 72, 106]) {
    g.box(112, CIVIC_BASE + 1, fz, 114, CIVIC_BASE + 36, fz + 2, m.timber);
    g.box(142, CIVIC_BASE + 1, fz, 144, CIVIC_BASE + 36, fz + 2, m.timber);
    g.box(112, CIVIC_BASE + 34, fz, 144, CIVIC_BASE + 36, fz + 2, m.timber);
    drape(g, 28, 26, (u, v) => [114 + u, CIVIC_BASE + 8 + v, fz + 1 + Math.round(Math.sin((u / 28) * Math.PI) * 1.2)], fz === 72 ? m.silkB : m.silkA);
  }

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Open-sided ventilated tannery drying shed with oak-bark soaking vats and taut hide frames',
    deck: { x0: 18, x1: 153, z0: 18, z1: 125, y: CIVIC_BASE },
    clearPassage: { x0: 68, x1: 104, y0: CIVIC_BASE + 1, y1: 52, z0: 24, z1: 120 },
    canopyY: 57,
    focalBox: { x0: 20, x1: 152, y0: CIVIC_BASE + 1, y1: 102, z0: 20, z1: 122 },
  });
}

// 13. Carpenter Sawmill Yard (木工锯坊, building, plaza_pavilion_stall)
function buildCarpenterSawmillYard(id, ctx) {
  const g = grid(200, 128, 156, VS);
  const m = makePalette({ plank: 0xa6774b, oak: 0x785030, roof: 0x4a5240 });

  g.box(10, 0, 10, 189, CIVIC_BASE, 145, m.plinth);
  g.box(14, CIVIC_BASE, 14, 185, CIVIC_BASE, 141, m.cobble);

  // Heavy Timber-Truss Sawmill Shed over North & West bays (eave plate y = 58, roof + log derrick mast to y = 122!)
  for (const px of [22, 66, 120, 174]) {
    for (const pz of [22, 114]) {
      g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 58, pz + 3, m.timber);
    }
    g.box(px, 56, 20, px + 2, 58, 116, m.oak);
  }
  g.box(20, 56, 20, 176, 58, 23, m.oak);
  g.box(20, 56, 113, 176, 58, 116, m.oak);
  lockRoof(g, { x0: 20, x1: 176, z0: 20, z1: 116, plate: 59, rise: 32, hip: false, cover: m.roof, wall: m.oak, over: 6 });

  // West bay: Long timber carriage & circular iron ripsaw blade slicing a giant cedar log (x = 28..64, z = 34..106)
  g.box(32, CIVIC_BASE + 1, 34, 58, CIVIC_BASE + 10, 106, m.timber);
  g.ellipsoid(45, CIVIC_BASE + 16, 70, 7, 7, 30, m.oak);
  g.ellipsoid(45, CIVIC_BASE + 16, 100, 7, 7, 1, m.endgrain);
  g.ellipsoid(45, CIVIC_BASE + 19, 68, 1, 12, 12, m.iron, MAT_METAL);

  // East bay: Stacked sawn lumber piles with endgrain & tall timber log-hoist derrick mast rising to y = 122
  for (let row = 0; row < 4; row += 1) {
    g.box(126, CIVIC_BASE + 1 + row * 5, 36, 164, CIVIC_BASE + 4 + row * 5, 86, m.plank);
    g.box(126, CIVIC_BASE + 1 + row * 5, 87, 164, CIVIC_BASE + 4 + row * 5, 87, m.endgrain);
  }
  g.box(166, CIVIC_BASE + 1, 122, 170, 121, 126, m.timber);
  strand(g, [[168, 96, 124], [142, 118, 124]], m.oak, 1);
  g.box(142, 86, 124, 142, 117, 124, m.iron, MAT_METAL);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Guild carpenter sawmill shed with iron ripsaw carriage, cedar log bed, and lumber derrick',
    deck: { x0: 18, x1: 181, z0: 18, z1: 137, y: CIVIC_BASE },
    clearPassage: { x0: 74, x1: 114, y0: CIVIC_BASE + 1, y1: 54, z0: 26, z1: 134 },
    canopyY: 59,
    focalBox: { x0: 20, x1: 176, y0: CIVIC_BASE + 1, y1: 96, z0: 20, z1: 116 },
  });
}

// 14. Cellar Brewhouse Hall (酿酒窖房, building, hall=true)
function buildCellarBrewhouseHall(id, ctx) {
  const g = grid(244, 188, 178, VS);
  const m = makePalette({ wall: 0xdfd4be, roof: 0x524338, copper: 0xb5653b, silkA: 0x994228 });
  const plan = { a: 14, b: 188, c: 18, d: 160, treads: 18, plate: 102, rise: 36, hip: false };
  const core = buildGuildHouseCore(g, plan, m, { wideHearth: true, eastDoorZ: 88, skipEastWindows: true });

  // Malt-Kiln Pagoda Oast Louver Hood crowning roof ridge (y = 132..180) + East Copper Brewing Kettles
  g.box(84, 130, 74, 118, 152, 104, m.brick);
  lockRoof(g, { x0: 82, x1: 120, z0: 72, z1: 106, plate: 152, rise: 24, hip: true, kick: 6, cover: m.roof, wall: m.brick, over: 5 });
  g.box(plan.b + 1, 0, 34, 234, GRADE - 1, 146, m.cobble);
  for (const kz of [58, 114]) {
    lathe(g, 210, kz, [[GRADE, 14], [GRADE + 22, 15], [GRADE + 32, 8], [GRADE + 44, 3]], m.copper, MAT_METAL);
  }
  strand(g, [[210, GRADE + 42, 58], [210, GRADE + 48, 86], [210, GRADE + 42, 114]], m.copper, 2, MAT_METAL);

  // 1F Giant oak fermentation tuns & tap bar; 2F Malt sack loft & brewmaster quarters
  for (const tx of [core.partX + 18, core.partX + 46]) {
    lathe(g, tx, 44, [[GRADE + 1, 10], [GRADE + 26, 11], [GRADE + 28, 10]], m.plank);
  }
  stampTableGroup(g, 64, GRADE, 96, 14, 8, m, true);
  stampBed(g, core.partX + 12, core.floor, 34, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['brewhouse_fermentation_hall', 'copper_mash_kettle_yard', 'malt_oast_loft'],
    [{ floor: 0, x: core.partX + 30, z: 44, tag: 'fermentation_oak_tuns' }, { floor: 1, x: core.partX + 22, z: 48, tag: 'brewmaster_loft' }]
  );
}

// 15. Herb Kiln Drying House (药草烘房, building, house)
function buildHerbKilnDryingHouse(id, ctx) {
  const g = grid(190, 184, 152, VS);
  const m = makePalette({ wall: 0xd6d1bf, roof: 0x455c47, brick: 0x8f4c3a, silkA: 0x48784a });
  const plan = { a: 42, b: 178, c: 20, d: 132, treads: 16, plate: 96, rise: 36, hip: false, stairOnEast: true };
  const core = buildGuildHouseCore(g, plan, m, { withHearth: false, skipWestWindows: true });

  // West Domed Red-Brick Herb-Roasting Kiln & Tall Louvered Flue Chimney (x = 10..41, rising to y = 176!)
  g.box(10, 0, 38, plan.a - 1, GRADE - 1, 116, m.plinth);
  g.box(12, GRADE, 42, plan.a + 3, GRADE + 30, 112, m.brick);
  g.clearBox(plan.a - 3, GRADE + 8, 68, plan.a + 5, GRADE + 22, 86);
  g.box(plan.a - 6, GRADE + 8, 70, plan.a - 2, GRADE + 12, 84, 0xff6b24, MAT_LAMP);
  g.box(18, GRADE + 31, 66, 36, 172, 88, m.brick);
  g.box(16, 170, 64, 38, 174, 90, m.quoin);
  g.box(22, 174, 70, 32, 177, 84, 0xff7c30, MAT_LAMP);

  // 1F Apothecary sorting counter & herb racks; 2F Hanging dried-herb bundle beams
  stampShelfRack(g, 54, GRADE, 26, 36, m, 4);
  stampTableGroup(g, 66, GRADE, 82, 11, 7, m, true);
  for (let hx = 56; hx <= 104; hx += 12) {
    g.box(hx, plan.plate - 14, 40, hx + 2, plan.plate - 4, 42, m.foliage);
    g.box(hx, plan.plate - 14, 76, hx + 2, plan.plate - 4, 78, m.foliage);
  }
  stampBed(g, 52, core.floor, 32, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['herb_kiln_roasting_room', 'apothecary_sorting_counter', 'ventilated_herb_drying_loft'],
    [{ floor: 0, x: 44, z: 77, tag: 'brick_herb_kiln' }, { floor: 1, x: 76, z: 58, tag: 'hanging_herb_racks' }]
  );
}

// 16. Ranger Timber Watchpost (猎人哨楼, building, tower_belfry_scaffold)
function buildRangerTimberWatchpost(id, ctx) {
  const g = grid(138, 190, 142, VS);
  const m = makePalette({ timber: 0x4a3220, oak: 0x785234, roof: 0x3b523e });

  g.box(8, 0, 8, 129, CIVIC_BASE + 2, 133, m.plinth);
  g.box(12, CIVIC_BASE + 2, 12, 125, CIVIC_BASE + 2, 129, m.cobble);
  const y0 = CIVIC_BASE + 2; // 14
  const y1 = 58; // +2.75m >= 2.2m
  const y2 = 104; // +2.875m >= 2.2m
  const roofPlate = 142;

  for (const px of [30, 102]) {
    for (const pz of [32, 104]) {
      g.box(px - 2, y0 + 1, pz - 2, px + 7, y0 + 10, pz + 7, m.quoin);
      g.box(px, y0 + 11, pz, px + 5, roofPlate, pz + 5, m.timber);
    }
    strand(g, [[px + 2, y0 + 10, 37], [px + 2, y1 - 2, 104]], m.oak, 1);
    strand(g, [[px + 2, y1 - 2, 37], [px + 2, y0 + 10, 104]], m.oak, 1);
    strand(g, [[px + 2, y1 + 3, 37], [px + 2, y2 - 2, 104]], m.oak, 1);
    strand(g, [[px + 2, y2 - 2, 37], [px + 2, y1 + 3, 104]], m.oak, 1);
  }
  g.box(30, y1 - 2, 32, 107, y1, 109, m.plank);
  g.box(30, y1 + 1, 32, 107, y1 + 13, 34, m.oak);
  g.box(30, y1 + 1, 107, 107, y1 + 13, 109, m.oak);

  g.box(26, y2 - 2, 28, 111, y2, 113, m.plank);
  g.box(26, y2 + 1, 28, 111, y2 + 14, 30, m.oak);
  g.box(26, y2 + 1, 111, 111, y2 + 14, 113, m.oak);
  g.box(26, y2 + 1, 28, 28, y2 + 14, 113, m.oak);
  g.box(109, y2 + 1, 28, 111, y2 + 14, 113, m.oak);

  // Exterior climbing ladder on West & signal beacon brazier on outer corner
  for (const lz of [66, 75]) g.box(25, y0 + 1, lz, 29, y2 + 12, lz + 1, m.timber);
  for (let ry = y0 + 5; ry <= y2 + 2; ry += 5) g.box(25, ry, 67, 27, ry + 1, 74, m.plank);
  g.clearBox(26, y2 + 1, 67, 29, y2 + 14, 74);
  lathe(g, 106, 108, [[y2 + 1, 3.5], [y2 + 10, 4.5]], m.iron, MAT_METAL);
  g.ellipsoid(106, y2 + 12, 108, 3, 2, 3, 0xff6a24, MAT_LAMP);

  g.box(30, roofPlate - 2, 32, 107, roofPlate, 35, m.oak);
  g.box(30, roofPlate - 2, 106, 107, roofPlate, 109, m.oak);
  g.box(30, roofPlate - 2, 32, 33, roofPlate, 109, m.oak);
  g.box(104, roofPlate - 2, 32, 107, roofPlate, 109, m.oak);
  lockRoof(g, { x0: 30, x1: 107, z0: 32, z1: 109, plate: roofPlate, rise: 36, hip: true, kick: 5, cover: m.roof, wall: m.timber, over: 6 });

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'tower_belfry_scaffold',
    purpose: 'Three-level pine-log ranger frontier watchpost with patrol gallery and signal beacon',
    platforms: [
      { x0: 42, x1: 95, z0: 44, z1: 97, y: y0 },
      { x0: 42, x1: 95, z0: 44, z1: 97, y: y1 },
      { x0: 42, x1: 95, z0: 44, z1: 97, y: y2 },
    ],
    clearPassage: { x0: 46, x1: 91, y0: y0 + 1, y1: y1 - 4, z0: 18, z1: 122 },
  });
}

// 17. River Wharf Depot (河埠货栈, building, house)
function buildRiverWharfDepot(id, ctx) {
  const g = grid(246, 168, 182, VS);
  const m = makePalette({ wall: 0xe3dcd0, roof: 0x385763, silkA: 0x2c5c73 });
  const plan = { a: 14, b: 158, c: 22, d: 148, treads: 16, plate: 98, rise: 34, hip: false };
  const core = buildGuildHouseCore(g, plan, m, { eastDoorZ: 86 });

  // East Timber Wharf Quay Pier over Glowing River Canal + Tall Cantilevered Oak Cargo Crane (y to 160!)
  g.box(plan.b + 1, 0, 18, 238, GRADE - 1, 170, m.plinth);
  g.box(204, GRADE - 1, 20, 236, GRADE + 1, 168, m.water, MAT_GLASS);
  g.box(plan.b + 1, GRADE, 26, 206, GRADE + 4, 158, m.plank);
  for (const bz of [34, 92, 150]) {
    g.box(202, GRADE + 5, bz, 205, GRADE + 11, bz + 3, m.iron, MAT_METAL);
  }
  // A-frame wharf derrick crane & hoisted crate resting on pallet
  g.box(186, GRADE + 5, 84, 191, 146, 89, m.timber);
  strand(g, [[188, 118, 86], [218, 156, 86]], m.oak, 2);
  strand(g, [[188, 144, 86], [218, 156, 86]], m.iron, 1, MAT_METAL);
  g.box(217, GRADE + 14, 86, 218, 155, 87, m.iron, MAT_METAL);
  g.box(200, GRADE + 5, 80, 219, GRADE + 16, 93, m.plank);

  // 1F Bonded cargo crate racks & tally desk; 2F Wharfmaster quarters
  stampShelfRack(g, core.partX + 8, GRADE, 28, 34, m, 4);
  stampTableGroup(g, 58, GRADE, 88, 12, 7, m, true);
  stampBed(g, core.partX + 10, core.floor, 34, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['bonded_cargo_warehouse', 'river_quay_crane_wharf', 'wharfmaster_ledger_loft'],
    [{ floor: 0, x: 196, z: 86, tag: 'wharf_derrick_crane' }, { floor: 1, x: core.partX + 20, z: 48, tag: 'wharfmaster_loft' }]
  );
}

// 18. Stonemason Ashlar Yard (石匠料场, building, plaza_pavilion_stall)
function buildStonemasonAshlarYard(id, ctx) {
  const g = grid(178, 146, 172, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xc9c5bc, quoin: 0x949088, roof: 0x454d57 });

  g.box(10, 0, 10, 167, CIVIC_BASE, 161, m.plinth);
  g.box(14, CIVIC_BASE, 14, 163, CIVIC_BASE, 157, m.flagstone);

  // Tiled Mason Tool- &-Carving Shed over North Half (z = 22..96, eave plate y = 58, covering >42% of yard)
  for (const px of [22, 60, 114, 154]) {
    for (const pz of [22, 96]) g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 58, pz + 3, m.quoin);
    g.box(px, 56, 20, px + 2, 58, 98, m.timber);
  }
  g.box(20, 56, 20, 156, 58, 23, m.timber);
  g.box(20, 56, 95, 156, 58, 98, m.timber);
  lockRoof(g, { x0: 20, x1: 156, z0: 20, z1: 98, plate: 59, rise: 26, hip: true, cover: m.roof, wall: m.timber, over: 5 });

  // Towering Heavy Oak A-Frame Travelling Gantry Crane over South Yard (x = 26..150, z = 114..144, y to 138!)
  // Leaving wide center N-S roadway x = 68..108, y = 13..118 completely clear!
  for (const gx of [28, 146]) {
    strand(g, [[gx, CIVIC_BASE + 1, 112], [gx, 134, 128]], m.timber, 2);
    strand(g, [[gx, CIVIC_BASE + 1, 144], [gx, 134, 128]], m.timber, 2);
    g.box(gx - 2, 74, 116, gx + 2, 77, 140, m.oak);
  }
  g.box(24, 132, 125, 152, 138, 131, m.timber);
  // Hoisted dressed marble block suspended on West side (x = 40..58, grounded onto mason banker trestle!)
  g.box(48, 36, 128, 49, 132, 129, m.iron, MAT_METAL);
  g.box(38, CIVIC_BASE + 1, 120, 60, 38, 136, m.wall);
  // East bay: Stepped dressed ashlar blocks & column drum blanks
  lathe(g, 128, 56, [[CIVIC_BASE + 1, 8], [CIVIC_BASE + 22, 8]], m.wall);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Stonemason ashlar cutting yard with tiled carving shed and towering oak gantry crane',
    deck: { x0: 18, x1: 159, z0: 18, z1: 153, y: CIVIC_BASE },
    clearPassage: { x0: 68, x1: 108, y0: CIVIC_BASE + 1, y1: 54, z0: 24, z1: 148 },
    canopyY: 59,
    focalBox: { x0: 24, x1: 152, y0: CIVIC_BASE + 1, y1: 138, z0: 112, z1: 144 },
  });
}

// 19. Loom Indigo Dyeworks (织染工坊, building, house)
function buildLoomIndigoDyeworks(id, ctx) {
  const g = grid(230, 152, 154, VS);
  const m = makePalette({ wall: 0xf0ebe0, roof: 0x324a63, silkA: 0x224885, silkB: 0x3b82b8 });
  const plan = { a: 16, b: 160, c: 20, d: 134, treads: 16, plate: 96, rise: 34, hip: false, kick: 7 };
  const core = buildGuildHouseCore(g, plan, m, { eastDoorZ: 80 });

  // East Indigo Dye-Vat Patio & High Timber Cloth-Drying Frame (x = 161..220, z = 24..132)
  g.box(plan.b + 1, 0, 24, 220, GRADE - 1, 132, m.cobble);
  for (const vz of [32, 58]) {
    g.box(170, GRADE, vz, 198, GRADE + 10, vz + 18, m.quoin);
    g.box(173, GRADE + 7, vz + 3, 195, GRADE + 10, vz + 15, paint('glaze', 0x1e4080), MAT_GLASS);
  }
  for (const gx of [168, 214]) {
    for (const gz of [84, 124]) g.box(gx, GRADE, gz, gx + 3, GRADE + 56, gz + 3, m.timber);
  }
  g.box(167, GRADE + 54, 84, 218, GRADE + 56, 87, m.timber);
  g.box(167, GRADE + 54, 124, 218, GRADE + 56, 127, m.timber);
  g.box(168, GRADE + 54, 84, 171, GRADE + 56, 127, m.timber);
  g.box(214, GRADE + 54, 84, 217, GRADE + 56, 127, m.timber);
  for (let i = 0; i < 3; i += 1) {
    const bz = 94 + i * 11;
    g.box(169, GRADE + 55, bz, 216, GRADE + 56, bz + 1, m.plank);
    drape(g, 32, 38, (u, v) => [175 + u, GRADE + 54 - v, bz + Math.round(Math.sin((v / 12) * Math.PI) * 2)], i % 2 === 0 ? m.silkA : m.silkB);
  }

  // 1F Wooden treadle jacquard loom; 2F Bolt showroom & dyer quarters
  g.box(core.partX + 10, GRADE + 1, 38, core.partX + 32, GRADE + 26, 58, m.timber);
  g.box(core.partX + 12, GRADE + 13, 40, core.partX + 30, GRADE + 14, 56, m.silkA);
  stampTableGroup(g, 58, GRADE, 82, 11, 6, m, true);
  stampBed(g, core.partX + 8, core.floor, 30, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['treadle_loom_weaving_floor', 'indigo_vat_drying_patio', 'dyed_bolt_loft'],
    [{ floor: 0, x: core.partX + 21, z: 48, tag: 'jacquard_loom' }, { floor: 0, x: 192, z: 105, tag: 'indigo_drying_gantry' }]
  );
}

// 20. Beast Tamer Paddock (驯兽围院, complex, plaza_pavilion_stall)
function buildBeastTamerPaddock(id, ctx) {
  const g = grid(212, 126, 196, VS);
  const m = makePalette({ timber: 0x4c3320, oak: 0x7d5536, roofKind: 'thatch', roof: 0x9e7438, silkA: 0xa63c2c });

  g.box(10, 0, 10, 201, CIVIC_BASE, 185, m.plinth);
  g.box(14, CIVIC_BASE, 14, 197, CIVIC_BASE, 181, m.cobble);

  // North Covered Beast-Stall & Feed Barn Pavilion (x = 24..188, z = 22..106, eave plate y = 60, covering >45% of paddock)
  for (const px of [26, 80, 132, 184]) {
    for (const pz of [24, 104]) g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 60, pz + 3, m.timber);
    g.box(px, 58, 22, px + 2, 60, 106, m.oak);
  }
  g.box(24, 58, 22, 188, 60, 25, m.oak);
  g.box(24, 58, 103, 188, 60, 106, m.oak);
  lockRoof(g, { x0: 24, x1: 188, z0: 22, z1: 106, plate: 61, rise: 36, hip: true, sag: 3, cover: m.roof, wall: m.oak, over: 6 });

  // Heavy post-and-rail beast corral fencing enclosing South Arena (leaving wide South Gate x = 82..130 open!)
  for (let x = 24; x <= 188; x += 16) {
    if (x >= 80 && x <= 132) continue;
    g.box(x, CIVIC_BASE + 1, 174, x + 3, CIVIC_BASE + 20, 177, m.timber);
  }
  g.box(24, CIVIC_BASE + 8, 175, 78, CIVIC_BASE + 17, 176, m.oak);
  g.box(134, CIVIC_BASE + 8, 175, 188, CIVIC_BASE + 17, 176, m.oak);
  g.box(24, CIVIC_BASE + 8, 106, 26, CIVIC_BASE + 18, 176, m.oak);
  g.box(186, CIVIC_BASE + 8, 106, 188, CIVIC_BASE + 18, 176, m.oak);

  // Elevated Tamer Signal Perch & Fodder Hoist Mast on East flank rising to y = 118 + feeding troughs on West
  g.box(164, CIVIC_BASE + 1, 134, 169, 117, 139, m.timber);
  g.box(140, 115, 135, 165, 117, 137, m.oak);
  g.box(156, 88, 128, 176, 91, 146, m.plank);
  drape(g, 14, 22, (u, v) => [141 + u, 114 - v, 136 + Math.round(Math.sin((v / 8) * Math.PI) * 1.5)], m.silkA);
  g.box(34, CIVIC_BASE + 1, 42, 66, CIVIC_BASE + 11, 56, m.quoin);
  g.box(37, CIVIC_BASE + 8, 45, 63, CIVIC_BASE + 11, 53, m.water, MAT_GLASS);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Fenced beast-tamer training paddock with thatched mount barn, troughs, and tamer signal mast',
    deck: { x0: 18, x1: 193, z0: 18, z1: 177, y: CIVIC_BASE },
    clearPassage: { x0: 84, x1: 128, y0: CIVIC_BASE + 1, y1: 56, z0: 36, z1: 176 },
    canopyY: 61,
    focalBox: { x0: 24, x1: 188, y0: CIVIC_BASE + 1, y1: 100, z0: 22, z1: 106 },
  });
}

// 21. Mercenary Drill Hall (佣兵演武堂, complex, hall=true)
function buildMercenaryDrillHall(id, ctx) {
  const g = grid(254, 162, 190, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xbab4a8, roof: 0x3b434f, silkA: 0x992c2c });
  const plan = { a: 14, b: 194, c: 16, d: 162, treads: 18, plate: 102, rise: 36, hip: true, kick: 3 };
  const core = buildGuildHouseCore(g, plan, m, { wideHearth: true, skipPartition: true, eastDoorZ: 92 });

  // East Fenced Outdoor Sparring Yard with Straw Pel-Dummies & Bullseye Archery Targets (x = 195..248, z = 28..168)
  g.box(plan.b + 1, 0, 28, 248, GRADE - 1, 168, m.cobble);
  g.box(245, GRADE, 30, 247, GRADE + 16, 166, m.timber);
  for (const dz of [56, 98]) {
    g.box(220, GRADE, dz, 222, GRADE + 26, dz + 2, m.timber);
    g.ellipsoid(221, GRADE + 18, dz + 1, 4, 7, 4, paint('thatch', 0xd4aa50));
    g.box(215, GRADE + 18, dz + 1, 227, GRADE + 20, dz + 1, m.timber);
  }
  for (const tz of [134, 152]) {
    g.box(232, GRADE, tz, 234, GRADE + 18, tz + 2, m.timber);
    g.ellipsoid(231, GRADE + 16, tz + 1, 1, 7, 7, 0xf2ead8);
    g.ellipsoid(230, GRADE + 16, tz + 1, 1, 4, 4, 0xb82e2e);
  }

  // 1F Indoor weapon-rack sparring hall; 2F Commander tactics gallery & barracks bunks
  stampShelfRack(g, 126, GRADE, 24, 52, m, 4);
  stampTableGroup(g, 66, GRADE, 88, 14, 9, m, true);
  stampBed(g, 136, core.floor, 30, m);
  stampTableGroup(g, 68, core.floor, 88, 15, 8, m, true);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['mercenary_indoor_drill_hall', 'archery_and_dummy_yard', 'commander_tactics_barracks'],
    [{ floor: 0, x: 152, z: 28, tag: 'armory_weapon_racks' }, { floor: 0, x: 221, z: 77, tag: 'sparring_pel_dummies' }]
  );
}

// 22. Caravan Customs Hall (行商税馆, building, hall=true)
function buildCaravanCustomsHall(id, ctx) {
  const g = grid(206, 170, 224, VS);
  const m = makePalette({ wall: 0xe6decb, roof: 0x3b4d5e, silkA: 0x2b547e, brass: 0xd9a848 });
  const plan = { a: 16, b: 190, c: 16, d: 158, treads: 18, plate: 102, rise: 38, hip: false, kick: 5 };
  const core = buildGuildHouseCore(g, plan, m, {});

  // South Paved Wagon-Inspection Forecourt, Iron Weighbridge Plate & Striped Customs Drop-Barrier (z = 159..214)
  // Keeping central doorway threshold x = 88..118, z = 152..166 100% unobstructed!
  g.box(20, 0, plan.d + 1, 186, GRADE - 1, 214, m.flagstone);
  g.box(28, GRADE - 1, 174, 74, GRADE, 206, m.iron, MAT_METAL);
  // Counterweight customs boom barrier on East drive lane (x = 128..182, z = 188)
  g.box(128, GRADE, 186, 132, GRADE + 22, 190, m.timber);
  g.box(180, GRADE, 186, 183, GRADE + 18, 190, m.timber);
  for (let bx = 132; bx <= 180; bx += 6) {
    g.box(bx, GRADE + 15, 187, Math.min(180, bx + 5), GRADE + 17, 189, (bx / 6) % 2 === 0 ? m.silkA : m.silkB);
  }

  // 1F Customs tariff counter, brass cargo balance & bonded strongboxes; 2F Ledger archive & magistrate office
  stampCounterBar(g, core.partX + 8, GRADE, 56, plan.b - 12, 66, m);
  lathe(g, core.partX + 24, 61, [[GRADE + 17, 3], [GRADE + 24, 1], [GRADE + 26, 4]], m.brass, MAT_METAL);
  stampTableGroup(g, 64, GRADE, 92, 13, 8, m, true);
  stampShelfRack(g, core.partX + 8, core.floor, 24, 42, m, 4);
  stampTableGroup(g, 68, core.floor, 88, 14, 8, m, true);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['customs_tariff_counter_hall', 'weighbridge_inspection_apron', 'magistrate_ledger_archive'],
    [{ floor: 0, x: core.partX + 24, z: 61, tag: 'customs_tariff_counter' }, { floor: 1, x: 68, z: 88, tag: 'tariff_ledger_archive' }]
  );
}

// 23. Belltower Sentry Post (钟楼岗亭, building, tower_belfry_scaffold)
function buildBelltowerSentryPost(id, ctx) {
  const g = grid(144, 218, 156, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xc2c6cf, quoin: 0x868d99, roof: 0x344254, brass: 0xd4a244 });

  g.box(10, 0, 10, 133, CIVIC_BASE + 2, 145, m.plinth);
  g.box(14, CIVIC_BASE + 2, 14, 129, CIVIC_BASE + 2, 141, m.flagstone);
  const y0 = CIVIC_BASE + 2; // 14
  const y1 = 62; // +3.00m >= 2.2m
  const y2 = 110; // +3.00m >= 2.2m
  const belfryPlate = 152;

  for (const px of [32, 104]) {
    for (const pz of [36, 108]) {
      g.box(px, y0 + 1, pz, px + 8, belfryPlate, pz + 8, m.wall);
      g.box(px - 1, 58, pz - 1, px + 9, 61, pz + 9, m.quoin);
      g.box(px - 1, 106, pz - 1, px + 9, 109, pz + 9, m.quoin);
    }
  }
  // Crenellated stone guard galleries at y1 = 62 and y2 = 110
  g.box(32, y1 - 2, 36, 112, y1, 116, m.flagstone);
  g.box(32, y1 + 1, 36, 112, y1 + 13, 38, m.quoin);
  g.box(32, y1 + 1, 114, 112, y1 + 13, 116, m.quoin);

  g.box(30, y2 - 2, 34, 114, y2, 118, m.flagstone);
  for (const bz of [34, 116]) {
    g.box(30, y2 + 1, bz, 114, y2 + 10, bz + 2, m.quoin);
    for (let cx = 32; cx <= 110; cx += 10) g.box(cx, y2 + 11, bz, cx + 5, y2 + 15, bz + 2, m.quoin);
  }

  // Open timber-and-stone belfry arch frame (y = 152) + Giant Cast-Bronze Town Bell hung above y = 142 (> 32 cells above y2!)
  g.box(32, belfryPlate - 3, 36, 112, belfryPlate, 116, m.timber);
  g.box(32, belfryPlate + 1, 74, 112, belfryPlate + 4, 78, m.timber);
  g.box(71, 150, 75, 73, belfryPlate + 3, 77, m.iron, MAT_METAL);
  lathe(g, 72, 76, [[141, 10], [146, 8], [151, 5]], m.brass, MAT_METAL);
  g.ellipsoid(72, 140, 76, 2, 2, 2, m.iron, MAT_METAL);

  // Steep octagonal copper-and-slate belfry spire rising to y = 212
  lockRoof(g, { x0: 32, x1: 112, z0: 36, z1: 116, plate: belfryPlate, rise: 46, hip: true, kick: 6, cover: m.roof, wall: m.quoin, over: 6 });
  lathe(g, 72, 76, [[200, 3], [208, 1.2], [212, 2]], m.copper, MAT_METAL);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'tower_belfry_scaffold',
    purpose: 'Crenellated granite sentry belltower with three guard decks and suspended bronze town bell',
    platforms: [
      { x0: 44, x1: 100, z0: 48, z1: 104, y: y0 },
      { x0: 44, x1: 100, z0: 48, z1: 104, y: y1 },
      { x0: 44, x1: 100, z0: 48, z1: 104, y: y2 },
    ],
    clearPassage: { x0: 48, x1: 96, y0: y0 + 1, y1: y1 - 4, z0: 20, z1: 132 },
  });
}

// 24. Adventurer Mess Hall (公会食堂, building, hall=true)
function buildAdventurerMessHall(id, ctx) {
  const g = grid(226, 182, 212, VS);
  const m = makePalette({ wall: 0xebd9c0, roof: 0x7a4232, silkA: 0xb8432a, silkB: 0xf2dfc0 });
  const plan = { a: 14, b: 204, c: 18, d: 166, treads: 18, plate: 104, rise: 44, hip: false, kick: 4 };
  const core = buildGuildHouseCore(g, plan, m, { wideHearth: true, skipPartition: true });

  // Second Twin Roasting Chimney on East Back Wall + South Outdoor Beer-Garden Terrace (flanking clear central door!)
  stampHearthStack(g, 74, plan.c, plan.plate + 32, core.floor, m, true);
  g.box(18, 0, plan.d + 1, 78, GRADE - 1, 200, m.cobble);
  g.box(140, 0, plan.d + 1, 200, GRADE - 1, 200, m.cobble);
  stampTableGroup(g, 48, GRADE - 1, 184, 12, 6, m, false);
  stampTableGroup(g, 170, GRADE - 1, 184, 12, 6, m, false);
  drape(g, 44, 18, (u, v) => [24 + u, GRADE + 42 - Math.round(v * 0.4), plan.d + 1 + v], m.silkA);
  drape(g, 44, 18, (u, v) => [148 + u, GRADE + 42 - Math.round(v * 0.4), plan.d + 1 + v], m.silkB);

  // 1F Grand Mess Hall: 3 long banquet trestle tables, roast-meat serving bar & ale barrels; 2F Officers dining gallery
  stampCounterBar(g, 124, GRADE, 38, 188, 48, m);
  stampTableGroup(g, 66, GRADE, 68, 16, 8, m, true);
  stampTableGroup(g, 66, GRADE, 118, 16, 8, m, true);
  stampTableGroup(g, 150, GRADE, 108, 16, 8, m, true);
  stampTableGroup(g, 136, core.floor, 88, 18, 9, m, true);
  stampBed(g, 52, core.floor, 34, m);

  return finalizeGuildHouse(id, g, ctx, plan, core, m,
    ['adventurer_roast_mess_hall', 'twin_hearth_serving_galley', 'party_banquet_mezzanine'],
    [{ floor: 0, x: 66, z: 92, tag: 'banquet_trestle_tables' }, { floor: 0, x: 156, z: 43, tag: 'roast_serving_counter' }]
  );
}

/* ============================================================================
 * 24-Entry Measured Span Registry & Descriptor Upgrade Wrapper
 * ========================================================================== */

export const PART1_C6_GUILD_SPECS = Object.freeze({
  c6_guild_bounty_board_hall: {
    mode: 'house', build: buildBountyBoardHall, plan: [18, 202, 20, 168], treads: 18,
    span: [199, 151, 182], origin: [11, 13],
  },
  c6_guild_appraisal_counter_hall: {
    mode: 'house', build: buildAppraisalCounterHall, plan: [16, 188, 20, 160], treads: 16,
    span: [187, 178, 164], origin: [9, 13],
  },
  c6_guild_blacksmith_forge_yard: {
    mode: 'civic', build: buildBlacksmithForgeYard,
    span: [166, 134, 142],
  },
  c6_guild_alchemist_retort_workshop: {
    mode: 'house', build: buildAlchemistRetortWorkshop, plan: [14, 186, 18, 158], treads: 16,
    span: [224, 169, 164], origin: [7, 11],
  },
  c6_guild_mana_crystal_watchtower: {
    mode: 'civic', build: buildManaCrystalWatchtower,
    span: [128, 234, 132],
  },
  c6_guild_lord_council_chamber: {
    mode: 'house', build: buildLordCouncilChamber, plan: [18, 170, 22, 150], treads: 18,
    span: [167, 177, 180], origin: [11, 15],
  },
  c6_guild_homestead_timber_granary: {
    mode: 'house', build: buildHomesteadTimberGranary, plan: [18, 154, 20, 132], treads: 16,
    span: [151, 149, 136], origin: [11, 13],
  },
  c6_guild_stone_windmill_gristmill: {
    mode: 'house', build: buildStoneWindmillGristmill, plan: [14, 152, 22, 134], treads: 16,
    span: [234, 191, 136], origin: [7, 15],
  },
  c6_guild_stabled_waystation_inn: {
    mode: 'house', build: buildStabledWaystationInn, plan: [14, 164, 20, 142], treads: 16,
    span: [239, 144, 146], origin: [7, 13],
  },
  c6_guild_hotspring_bathhouse_inn: {
    mode: 'house', build: buildHotspringBathhouseInn, plan: [16, 168, 16, 136], treads: 18,
    span: [220, 148, 196], origin: [9, 9],
  },
  c6_guild_frontier_camp_cabin: {
    mode: 'house', build: buildFrontierCampCabin, plan: [28, 160, 18, 128], treads: 16,
    span: [160, 140, 134], origin: [8, 11],
  },
  c6_guild_tannery_drying_shed: {
    mode: 'civic', build: buildTanneryDryingShed,
    span: [152, 103, 124],
  },
  c6_guild_carpenter_sawmill_yard: {
    mode: 'civic', build: buildCarpenterSawmillYard,
    span: [180, 122, 136],
  },
  c6_guild_cellar_brewhouse_hall: {
    mode: 'house', build: buildCellarBrewhouseHall, plan: [14, 188, 18, 160], treads: 18,
    span: [228, 180, 166], origin: [7, 11],
  },
  c6_guild_herb_kiln_drying_house: {
    mode: 'house', build: buildHerbKilnDryingHouse, plan: [42, 178, 20, 132], treads: 16,
    span: [176, 178, 136], origin: [10, 13],
  },
  c6_guild_ranger_timber_watchpost: {
    mode: 'civic', build: buildRangerTimberWatchpost,
    span: [122, 182, 126],
  },
  c6_guild_river_wharf_depot: {
    mode: 'house', build: buildRiverWharfDepot, plan: [14, 158, 22, 148], treads: 16,
    span: [232, 159, 156], origin: [7, 15],
  },
  c6_guild_stonemason_ashlar_yard: {
    mode: 'civic', build: buildStonemasonAshlarYard,
    span: [158, 139, 152],
  },
  c6_guild_loom_indigo_dyeworks: {
    mode: 'house', build: buildLoomIndigoDyeworks, plan: [16, 160, 20, 134], treads: 16,
    span: [212, 140, 138], origin: [9, 13],
  },
  c6_guild_beast_tamer_paddock: {
    mode: 'civic', build: buildBeastTamerPaddock,
    span: [192, 118, 176],
  },
  c6_guild_mercenary_drill_hall: {
    mode: 'house', build: buildMercenaryDrillHall, plan: [14, 194, 16, 162], treads: 18,
    span: [242, 148, 170], origin: [7, 9],
  },
  c6_guild_caravan_customs_hall: {
    mode: 'house', build: buildCaravanCustomsHall, plan: [16, 190, 16, 158], treads: 18,
    span: [189, 149, 206], origin: [9, 9],
  },
  c6_guild_belltower_sentry_post: {
    mode: 'civic', build: buildBelltowerSentryPost,
    span: [124, 213, 136],
  },
  c6_guild_adventurer_mess_hall: {
    mode: 'house', build: buildAdventurerMessHall, plan: [14, 204, 18, 166], treads: 18,
    span: [205, 156, 190], origin: [7, 11],
  },
});

export function upgradeGuildFrontierEntry(entry) {
  const cfg = PART1_C6_GUILD_SPECS[entry.id];
  if (!cfg) return entry;

  if (cfg.mode === 'civic') {
    const shiftY = +(CIVIC_BASE * VS).toFixed(4);
    const upgraded = upgrade(entry, cfg.build, VS, cfg.span, {
      allowSubmergedBelowZero: true,
    });
    const shiftedBounds = Object.freeze({
      min: Object.freeze({ x: upgraded.bounds.min.x, y: -shiftY, z: upgraded.bounds.min.z }),
      max: Object.freeze({ x: upgraded.bounds.max.x, y: +(upgraded.bounds.max.y - shiftY).toFixed(5), z: upgraded.bounds.max.z }),
    });
    const buildingMeta = Object.freeze({
      ...entry.buildingMeta,
      voxelSizeMeters: VS,
      colliders: upgraded.colliders,
    });
    return Object.freeze({ ...upgraded, bounds: shiftedBounds, buildingMeta });
  }

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) * 0.5);
  const [xMin, zMin] = cfg.origin;
  const { span } = cfg;
  const upperTopY = +(cfg.treads * 3 * VS).toFixed(4);
  const doorW = 30 / 16;
  const doorH = 45 / 16;

  const X = (i) => +(((i - xMin - span[0] / 2) * VS).toFixed(5));
  const Z = (i) => +(((i - zMin - span[2] / 2) * VS).toFixed(5));

  const portals = Object.freeze(
    base.portals.map((pt, idx) =>
      idx === 0
        ? Object.freeze({
            ...pt,
            center: Object.freeze({ x: X(mid + 0.5), y: +(doorH * 0.5).toFixed(4), z: Z(d + 1) }),
            width: doorW,
            height: doorH,
            thresholdY: 0,
            doorState: 'open',
          })
        : pt
    )
  );

  const colliders = [];
  const addWall = (x0, z0, x1, z1, y0 = 0, y1 = 6.2) => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_wall_${colliders.length}`,
        tag: 'exterior_wall',
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  };
  addWall(a, c, b + 1, c + 5);
  addWall(a, c, a + 5, d + 1);
  addWall(b - 4, c, b + 1, d + 1);
  addWall(a, d - 4, mid - 15, d + 1);
  addWall(mid + 16, d - 4, b + 1, d + 1);
  addWall(mid - 15, d - 4, mid + 16, d + 1, doorH, 6.2);

  const frozenColliders = Object.freeze(colliders);
  const floors = Object.freeze([
    Object.freeze({ ...floor0, bottomY: -0.25, topY: 0 }),
    Object.freeze({ ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(upperTopY - 0.1875).toFixed(4), topY: upperTopY }),
  ]);

  const buildingMeta = Object.freeze({
    ...base,
    stories: 2,
    voxelSizeMeters: VS,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    colliders: frozenColliders,
    portals,
    floors,
    zeroFloatingVoxelsVerified: true,
  });

  const upgraded = upgrade(entry, cfg.build, VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
  });
  const shiftedBounds = Object.freeze({
    min: Object.freeze({ x: upgraded.bounds.min.x, y: -0.25, z: upgraded.bounds.min.z }),
    max: Object.freeze({ x: upgraded.bounds.max.x, y: +(upgraded.bounds.max.y - 0.25).toFixed(5), z: upgraded.bounds.max.z }),
  });
  return Object.freeze({ ...upgraded, bounds: shiftedBounds });
}
