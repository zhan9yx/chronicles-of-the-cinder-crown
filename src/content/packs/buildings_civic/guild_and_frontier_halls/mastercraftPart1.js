/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft & V3.2 W01 Polish (Carbon-05 / L005):
 * Full-pack 24/24 upgrade for `pack_c6_guild_and_frontier_halls` at 0.0625m (1/16m)
 * human-scale architectural precision, with V3.2 procedural shells, slope anchors,
 * through-wall glazing (`glassPanes`), wind banners/awnings (`clothParts`), and
 * calibrated 4-sail windmill rotor kinetics (`kineticParts`, clearance >= 0.35m) on the 8 W01 halls.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 1 / 16; // 0.0625m human-scale grain
const GRADE = 4; // 0.25m plinth for legacy V3 2-story house() entries
const W01_GRADE = 10; // 0.625m deep stone plinth for V3.2 W01 slope-grounded halls
const CIVIC_BASE = 12; // 0.75m stone footing for civic towers & craft yards

const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_LAMP = 'emissive_lamp';
const MAT_ROTOR = 'windmill_rotor';

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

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

function stampHearthStack(g, cx, cWall, topRoofY, floorY, m, wide = false, baseGrade = GRADE) {
  const hw = wide ? 14 : 10;
  const zb = cWall + 4;
  g.box(cx - hw, baseGrade, cWall + 1, cx + hw, floorY - 1, zb + 10, m.brick);
  g.clearBox(cx - hw + 4, baseGrade + 2, zb + 3, cx + hw - 4, baseGrade + 16, zb + 10);
  g.box(cx - hw + 5, baseGrade + 2, zb + 4, cx + hw - 5, baseGrade + 4, zb + 8, 0xff5a1f, MAT_LAMP);
  g.ellipsoid(cx, baseGrade + 9, zb + 6, 3, 3, 3, m.iron, MAT_METAL);
  g.box(cx - hw - 2, baseGrade + 18, zb + 2, cx + hw + 2, baseGrade + 20, zb + 12, m.timber);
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
 * Shared Two-Story Walkable Guild Hall & Workshop Core (`house()` compliant, untouched for W05/W13).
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
  const doorHalf = 15;
  const doorTopY = GRADE + 44;

  g.box(a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  g.box(mid - 26, 0, d, mid + 26, GRADE - 1, d + 16, m.flagstone);
  g.box(a + 5, GRADE - 1, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  const buildWall = (x0, z0, x1, z1) => {
    g.box(x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    g.box(x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  g.box(a - 1, GRADE + 16, c - 1, b + 1, GRADE + 17, c, m.quoin);
  g.box(a - 1, GRADE + 16, d, b + 1, GRADE + 17, d + 1, m.quoin);
  g.box(a - 1, floor - 2, c - 1, b + 1, floor + 1, c, m.timber);
  g.box(a - 1, floor - 2, d, b + 1, floor + 1, d + 1, m.timber);
  g.box(a - 1, floor - 2, c - 1, a, floor + 1, d + 1, m.timber);
  g.box(b, floor - 2, c - 1, b + 1, floor + 1, d + 1, m.timber);

  for (let y = GRADE; y <= plate - 3; y += 5) {
    const q = Math.floor((y - GRADE) / 5) % 2 === 0 ? 8 : 5;
    for (const [cx, sx] of [[a, 1], [b, -1]]) {
      for (const [cz, sz] of [[c, 1], [d, -1]]) {
        g.box(Math.min(cx, cx + sx * q), y, Math.min(cz, cz + sz * 4), Math.max(cx, cx + sx * q), Math.min(plate - 3, y + 3), Math.max(cz, cz + sz * 4), m.quoin);
        g.box(Math.min(cx, cx + sx * 4), y, Math.min(cz, cz + sz * q), Math.max(cx, cx + sx * 4), Math.min(plate - 3, y + 3), Math.max(cz, cz + sz * q), m.quoin);
      }
    }
  }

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

  for (let x = a + 8; x <= b - 8; x += 11) {
    const zEnd = Math.abs(x - mid) <= doorHalf + 3 ? d - 10 : d - 5;
    g.box(x, floor - 2, c + 5, x + 2, floor - 1, zEnd, m.timber);
  }
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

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

  if (opts.eastDoorZ) {
    g.clearBox(b - 5, GRADE, opts.eastDoorZ - 11, b + 2, GRADE + 35, opts.eastDoorZ + 11);
  }
  if (opts.westDoorZ) {
    g.clearBox(a - 2, GRADE, opts.westDoorZ - 11, a + 5, GRADE + 35, opts.westDoorZ + 11);
  }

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

  const partX = stairOnEast ? mid - 26 : mid + 26;
  if (!opts.skipPartition && partX > a + 34 && partX < b - 34) {
    g.box(partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    const archZ = Math.round((c + 5 + d - 34) * 0.5);
    g.clearBox(partX, GRADE, archZ - 11, partX + 2, GRADE + 36, archZ + 11);
    g.box(partX, GRADE + 37, archZ - 12, partX + 2, GRADE + 39, archZ + 12, m.timber);
  }

  if (opts.withHearth !== false) {
    stampHearthStack(g, hearthX, c, plate + Math.round(rise * 0.72), floor, m, Boolean(opts.wideHearth));
  }

  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    g.box(jx0, GRADE, d - 5, jx1, doorTopY + 3, d + 2, m.quoin);
    const px = mid + s * (doorHalf + 7);
    g.box(px - 1, GRADE, d + 11, px + 1, doorTopY + 5, d + 13, m.timber);
    strand(g, [[px, doorTopY - 8, d + 12], [px, doorTopY + 4, d + 2]], m.timber, 1);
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

function applyCivicWindows(g, cfg, wood, shutter = null) {
  for (const w of cfg?.civicWins || []) {
    const halfW = Math.floor((w.wCells - 1) * 0.5);
    if (w.axis === 'z') {
      cutThroughWindowZ(g, w.x, w.y, w.coord, wood, shutter, w.side, null, 0, halfW, w.hCells);
    } else {
      cutThroughWindowX(g, w.coord, w.y, w.z, wood, shutter, w.side, null, 0, halfW, w.hCells);
    }
  }
}

function computeV32CivicSurfaces(cfg, originOverride = null, spanOverride = null) {
  const grade = CIVIC_BASE;
  const span = spanOverride || cfg.span;
  const [minVX, minVZ] = originOverride || cfg.origin || [10, 10];
  const mX = (ix) => round4((ix - minVX - span[0] * 0.5) * VS);
  const mY = (iy) => round4((iy - grade) * VS);
  const mZ = (iz) => round4((iz - minVZ - span[2] * 0.5) * VS);

  const glassPanes = Object.freeze(
    (cfg.civicWins || []).map((w) => {
      const size = Object.freeze([round4(w.wCells * VS), round4(w.hCells * VS)]);
      if (w.axis === 'z') {
        const mulZ = w.coord - w.side * 2;
        return Object.freeze({
          position: Object.freeze([
            mX(w.x + 0.5),
            mY(w.y + w.hCells * 0.5),
            round4(mZ(mulZ + 0.5) - w.side * 0.045),
          ]),
          size,
          tint: w.tint ?? cfg.glassTint ?? 0x9ec7da,
        });
      }
      const mulX = w.coord - w.side * 2;
      return Object.freeze({
        position: Object.freeze([
          round4(mX(mulX + 0.5) - w.side * 0.045),
          mY(w.y + w.hCells * 0.5),
          mZ(w.z + 0.5),
        ]),
        rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
        size,
        tint: w.tint ?? cfg.glassTint ?? 0x9ec7da,
      });
    })
  );

  const clothParts = Object.freeze(
    (cfg.clothVox || []).map((cp, idx) => {
      const pin = cp.pin || cp.pinnedEdge || 'top';
      const item = {
        position: Object.freeze([mX(cp.vox[0]), mY(cp.vox[1]), mZ(cp.vox[2])]),
        size: Object.freeze([round4(cp.size[0]), round4(cp.size[1])]),
        tint: cp.tint,
        pin,
        pinnedEdge: pin,
        amplitude: cp.amplitude ?? 0.09,
        phase: cp.phase ?? round4(idx * 0.85),
      };
      if (cp.rotation) item.rotation = Object.freeze([...cp.rotation]);
      return Object.freeze(item);
    })
  );

  const wM = round4(span[0] * VS);
  const dM = round4(span[2] * VS);
  const anchorY = round4(0.12 - 0.06 * Math.max(wM, dM));
  const foundationMeta = Object.freeze({
    plinthDepthMeters: round4(grade * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: round4(-wM * 0.5), y: anchorY, z: round4(-dM * 0.5) }),
      Object.freeze({ x: round4(wM * 0.5), y: anchorY, z: round4(-dM * 0.5) }),
      Object.freeze({ x: round4(-wM * 0.5), y: anchorY, z: round4(dM * 0.5) }),
      Object.freeze({ x: round4(wM * 0.5), y: anchorY, z: round4(dM * 0.5) }),
    ]),
  });

  return {
    foundationMeta,
    glassPanes,
    clothParts,
  };
}

function finalizeCivicFacility(id, g, ctx, civicStructureMeta) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const civicSurfaces = cfg && (cfg.civicWins || cfg.clothVox)
    ? computeV32CivicSurfaces(cfg, ...(() => {
        const m = measureGridHorizontalSpan(g);
        return [m.origin, m.span];
      })())
    : {};
  const h = finish(id, g, ctx, { civicStructureMeta, ...civicSurfaces });
  const shiftY = +(CIVIC_BASE * VS).toFixed(4);
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= shiftY;
  }
  h.bounds.min.y = -shiftY;
  h.bounds.max.y = +(h.bounds.max.y - shiftY).toFixed(4);
  return h;
}

/* ============================================================================
 * V3.2 W01 Procedural Shell, Through-Wall Glazing, Cloth & Kinetics Helpers
 * ========================================================================== */

function cutThroughWindowZ(g, x, y, zWall, wood, shutter, side, winList, floorId, halfW = 7, hCells = 15) {
  const Z = (depth) => zWall + side * depth;
  const zIn = Math.min(Z(-5), Z(2));
  const zOut = Math.max(Z(-5), Z(2));
  g.clearBox(x - halfW, y, zIn, x + halfW, y + hCells - 1, zOut);
  g.box(x - halfW - 2, y - 2, Math.min(Z(-1), Z(2)), x + halfW + 2, y - 1, Math.max(Z(-1), Z(2)), wood);
  g.box(x - halfW - 2, y + hCells, Math.min(Z(-1), Z(1)), x + halfW + 2, y + hCells + 1, Math.max(Z(-1), Z(1)), wood);
  for (const s of [-1, 1]) {
    g.box(x + s * (halfW + 1), y, Math.min(Z(0), Z(1)), x + s * (halfW + 1), y + hCells - 1, Math.max(Z(0), Z(1)), wood);
    if (shutter) {
      g.box(x + s * (halfW + 2), y, Z(1), x + s * (halfW + 5), y + hCells - 1, Z(1), shutter);
    }
  }
  g.box(x, y, Z(-2), x, y + hCells - 1, Z(-2), wood);
  g.box(x - halfW, y + Math.floor(hCells * 0.5), Z(-2), x + halfW, y + Math.floor(hCells * 0.5), Z(-2), wood);
  if (winList) {
    winList.push({ axis: 'z', side, x, y, coord: zWall, wCells: halfW * 2 + 1, hCells, floorId });
  }
}

function cutThroughWindowX(g, xWall, y, z, wood, shutter, side, winList, floorId, halfW = 7, hCells = 15) {
  const X = (depth) => xWall + side * depth;
  const xIn = Math.min(X(-5), X(2));
  const xOut = Math.max(X(-5), X(2));
  g.clearBox(xIn, y, z - halfW, xOut, y + hCells - 1, z + halfW);
  g.box(Math.min(X(-1), X(2)), y - 2, z - halfW - 2, Math.max(X(-1), X(2)), y - 1, z + halfW + 2, wood);
  g.box(Math.min(X(-1), X(1)), y + hCells, z - halfW - 2, Math.max(X(-1), X(1)), y + hCells + 1, z + halfW + 2, wood);
  for (const s of [-1, 1]) {
    g.box(Math.min(X(0), X(1)), y, z + s * (halfW + 1), Math.max(X(0), X(1)), y + hCells - 1, z + s * (halfW + 1), wood);
    if (shutter) {
      g.box(X(1), y, z + s * (halfW + 2), X(1), y + hCells - 1, z + s * (halfW + 5), shutter);
    }
  }
  g.box(X(-2), y, z, X(-2), y + hCells - 1, z, wood);
  g.box(X(-2), y + Math.floor(hCells * 0.5), z - halfW, X(-2), y + Math.floor(hCells * 0.5), z + halfW, wood);
  if (winList) {
    winList.push({ axis: 'x', side, z, y, coord: xWall, wCells: halfW * 2 + 1, hCells, floorId });
  }
}

function buildWindowListV32(plan, opts = {}) {
  const { a, b, c, d, mid = Math.floor((a + b) * 0.5), treads = 16, stairOnEast = false } = plan;
  const grade = plan.grade ?? W01_GRADE;
  const floor = grade + treads * 3 - 1;
  const y1Win = grade + 14;
  const y2Win = floor + 10;
  const frontXs = opts.frontWinXs || [a + 28, b - 28];
  const upperFrontXs = opts.upperFrontWinXs || [a + 28, mid, b - 28];
  const backXs = opts.backWinXs || [a + 28, b - 28];
  const sideZs = opts.sideWinZs || [c + 26, d - 28];
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 34 : b - 34);
  const wins = [];

  for (const wx of frontXs) {
    if (Math.abs(wx - mid) >= 28) {
      wins.push({ axis: 'z', side: 1, x: wx, y: y1Win, coord: d, wCells: 15, hCells: 15, floorId: 0 });
    }
  }
  for (const wx of upperFrontXs) {
    wins.push({ axis: 'z', side: 1, x: wx, y: y2Win, coord: d, wCells: 15, hCells: 15, floorId: 1 });
  }
  for (const wx of backXs) {
    if (opts.withHearth === false || Math.abs(wx - hearthX) >= 22) {
      wins.push({ axis: 'z', side: -1, x: wx, y: y1Win, coord: c, wCells: 15, hCells: 15, floorId: 0 });
      wins.push({ axis: 'z', side: -1, x: wx, y: y2Win, coord: c, wCells: 15, hCells: 15, floorId: 1 });
    }
  }
  for (const wz of sideZs) {
    if (!opts.skipWestWindows) {
      if (stairOnEast) wins.push({ axis: 'x', side: -1, z: wz, y: y1Win, coord: a, wCells: 15, hCells: 15, floorId: 0 });
      wins.push({ axis: 'x', side: -1, z: wz, y: y2Win, coord: a, wCells: 15, hCells: 15, floorId: 1 });
    }
    if (!opts.skipEastWindows) {
      if (!stairOnEast) wins.push({ axis: 'x', side: 1, z: wz, y: y1Win, coord: b, wCells: 15, hCells: 15, floorId: 0 });
      wins.push({ axis: 'x', side: 1, z: wz, y: y2Win, coord: b, wCells: 15, hCells: 15, floorId: 1 });
    }
  }
  return wins;
}

function buildGuildHouseV32(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    grade = W01_GRADE,
    mid = Math.floor((a + b) * 0.5),
    treads = 16,
    plate = 101,
    rise = 26,
    hip = false,
    kick = 0,
    sag = 0,
    over = 4,
    stairOnEast = false,
  } = plan;

  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 18;
  const floor = grade + treads * stairRise - 1;
  const upperMeters = treads * stairRise * VS;
  const doorHalf = 15;
  const doorTopY = grade + 44;

  // 1. Deep continuous ashlar plinth (y = 0..grade-1) & compact entrance stoop
  g.box(a - 3, 0, c - 3, b + 3, grade - 1, d + 3, m.plinth);
  g.box(mid - 22, 0, d, mid + 22, grade - 1, d + 12, m.flagstone);
  g.box(a + 5, grade - 1, c + 5, b - 5, grade - 1, d - 5, m.floor1);

  // 2. 5-cell masonry & timber exterior walls
  const buildWall = (x0, z0, x1, z1) => {
    g.box(x0, grade, z0, x1, grade + 16, z1, m.wainscot);
    g.box(x0, grade + 17, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  // Belt courses, corner quoins & 20-cell timber wall framing (breaks flat patches <= 1.25m)
  g.box(a - 1, grade + 16, c - 1, b + 1, grade + 17, c, m.quoin);
  g.box(a - 1, grade + 16, d, b + 1, grade + 17, d + 1, m.quoin);
  g.box(a - 1, floor - 2, c - 1, b + 1, floor + 1, c, m.timber);
  g.box(a - 1, floor - 2, d, b + 1, floor + 1, d + 1, m.timber);
  g.box(a - 1, floor - 2, c - 1, a, floor + 1, d + 1, m.timber);
  g.box(b, floor - 2, c - 1, b + 1, floor + 1, d + 1, m.timber);

  for (const [cx, sx] of [[a, 1], [b, -1]]) {
    for (const [cz, sz] of [[c, 1], [d, -1]]) {
      g.box(Math.min(cx, cx + sx * 6), grade, Math.min(cz, cz + sz * 4), Math.max(cx, cx + sx * 6), plate - 3, Math.max(cz, cz + sz * 4), m.quoin);
      g.box(Math.min(cx, cx + sx * 4), grade, Math.min(cz, cz + sz * 6), Math.max(cx, cx + sx * 4), plate - 3, Math.max(cz, cz + sz * 6), m.quoin);
    }
  }

  for (let x = a + 20; x <= b - 20; x += 20) {
    if (Math.abs(x - mid) >= 20) g.box(x - 1, grade + 17, d - 1, x + 1, plate - 3, d + 1, m.timber);
    g.box(x - 1, grade + 17, c - 1, x + 1, plate - 3, c + 1, m.timber);
  }
  for (let z = c + 20; z <= d - 20; z += 20) {
    g.box(a - 1, grade + 17, z - 1, a + 1, plate - 3, z + 1, m.timber);
    g.box(b - 1, grade + 17, z - 1, b + 1, plate - 3, z + 1, m.timber);
  }

  // 3. 2F floor slab & ceiling beams
  for (let x = a + 10; x <= b - 10; x += 14) {
    const zEnd = Math.abs(x - mid) <= doorHalf + 3 ? d - 10 : d - 5;
    g.box(x, floor - 2, c + 5, x + 2, floor - 1, zEnd, m.timber);
  }
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // 4. Walkable timber staircase
  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = d - 16;
  const stairEndZ = sz - treads * stairRun;
  const stairs = { x: sx, z: sz, width: stairWidth, treads, rise: stairRise, run: stairRun };

  g.clearBox(sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  g.box(sx, grade, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? grade : Math.max(grade, ty - stairRise - 2);
    g.box(sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    g.box(sx, botY, tz - stairRun, sx + 1, ty + 1, tz, m.timber);
    g.box(sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 1, tz, m.timber);
  }
  strand(g, [[sx, grade + 13, sz], [sx, floor + 12, stairEndZ]], m.timber);
  strand(g, [[sx + stairWidth - 1, grade + 13, sz], [sx + stairWidth - 1, floor + 12, stairEndZ]], m.timber);
  const innerRailX = stairOnEast ? sx - 1 : sx + stairWidth;
  g.box(innerRailX, floor + 1, stairEndZ, innerRailX, floor + 12, sz + 2, m.timber);

  // 5. Real through-wall carved windows (ZERO emissive_glass blocks)
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 34 : b - 34);
  const plannedWins = buildWindowListV32({ ...plan, grade }, { ...opts, hearthX });
  const winList = [];
  for (const w of plannedWins) {
    if (w.axis === 'z') {
      cutThroughWindowZ(g, w.x, w.y, w.coord, m.timber, m.shutter, w.side, winList, w.floorId, 7, 15);
    } else {
      cutThroughWindowX(g, w.coord, w.y, w.z, m.timber, m.shutter, w.side, winList, w.floorId, 7, 15);
    }
  }

  if (opts.eastDoorZ) {
    g.clearBox(b - 5, grade, opts.eastDoorZ - 11, b + 2, grade + 35, opts.eastDoorZ + 11);
  }
  if (opts.westDoorZ) {
    g.clearBox(a - 2, grade, opts.westDoorZ - 11, a + 5, grade + 35, opts.westDoorZ + 11);
  }

  // 6. Eave rafters & locked roof
  for (let x = a; x <= b; x += 18) {
    g.box(x, plate - 3, c - over + 1, x + 2, plate, d + over - 1, m.timber);
  }
  lockRoof(g, { x0: a, x1: b, z0: c, z1: d, plate, rise, hip, kick, sag, cover: m.roof, wall: m.wall, over });
  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    g.box(a - over, plate + 1 + rise, cz - 1, b + over, plate + 3 + rise, cz + 1, m.timber);
  }

  // 7. Structural masonry hearth & chimney
  if (opts.withHearth !== false) {
    stampHearthStack(g, hearthX, c, plate + Math.round(rise * 0.72), floor, m, Boolean(opts.wideHearth), grade);
  }

  // 8. Grand entrance portal, porch canopy & brass lanterns
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    g.box(jx0, grade, d - 5, jx1, doorTopY + 3, d + 2, m.quoin);
    const px = mid + s * (doorHalf + 6);
    g.box(px - 1, grade, d + 9, px + 1, doorTopY + 4, d + 11, m.timber);
  }
  g.box(mid - doorHalf - 6, doorTopY + 1, d - 5, mid + doorHalf + 6, doorTopY + 4, d + 3, m.timber);
  for (let step = 0; step <= 10; step += 1) {
    const py = doorTopY + 6 - Math.floor(step / 3);
    g.box(mid - doorHalf - 8, py, d + 1 + step, mid + doorHalf + 8, py + 2, d + 1 + step, m.roofAlt);
  }
  stampLanternZ(g, mid - doorHalf - 6, grade + 26, d + 1, 1, m);
  stampLanternZ(g, mid + doorHalf + 6, grade + 26, d + 1, 1, m);

  return { grade, floor, upperMeters, mid, doorHalf, doorTopY, stairs, hearthX, winList };
}

function computeV32HouseSurfaces(cfg, originOverride = null, spanOverride = null) {
  const [a, b, c, d] = cfg.plan;
  const grade = cfg.grade ?? W01_GRADE;
  const treads = cfg.treads ?? 16;
  const plate = cfg.plate ?? 101;
  const mid = cfg.mid ?? Math.floor((a + b) * 0.5);
  const stairOnEast = Boolean(cfg.stairOnEast);
  const span = spanOverride || cfg.span;
  const [minVX, minVZ] = originOverride || cfg.origin;

  const mX = (ix) => round4((ix - minVX - span[0] * 0.5) * VS);
  const mY = (iy) => round4((iy - grade) * VS);
  const mZ = (iz) => round4((iz - minVZ - span[2] * 0.5) * VS);

  const floor = grade + treads * 3 - 1;
  const upperMeters = round4(treads * 3 * VS);
  const ceil0 = upperMeters;
  const ceil1 = round4((plate - floor) * VS);

  const stairWidth = 18;
  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = d - 16;
  const stairRect = Object.freeze({
    x: round4(mX(sx + stairWidth * 0.5)),
    z: round4(mZ(sz - treads * 2)),
    hx: round4(stairWidth * VS * 0.5 + 0.12),
    hz: round4(treads * 2 * VS),
  });

  const rx = round4(mX((a + b + 1) * 0.5));
  const rz = round4(mZ((c + d + 1) * 0.5));
  const rhx = round4((b - a - 9) * VS * 0.5);
  const rhz = round4((d - c - 9) * VS * 0.5);

  const wins = [...buildWindowListV32({ a, b, c, d, mid, grade, treads, stairOnEast }, cfg.winOpts || {}), ...(cfg.extraWins || [])];
  const glassPanes = [];
  const winRects0 = [];
  const winRects1 = [];

  for (const w of wins) {
    const size = Object.freeze([round4(w.wCells * VS), round4(w.hCells * VS)]);
    if (w.axis === 'z') {
      const mulZ = w.coord - w.side * 2;
      const gx = mX(w.x + 0.5);
      const gy = mY(w.y + w.hCells * 0.5);
      const gz = round4(mZ(mulZ + 0.5) - w.side * 0.045);
      glassPanes.push(Object.freeze({
        position: Object.freeze([gx, gy, gz]),
        size,
        tint: cfg.glassTint ?? 0x96c7da,
      }));
      const rect = Object.freeze({
        x: gx,
        z: round4(rz + w.side * Math.max(0.2, rhz - 0.42)),
        hx: round4(w.wCells * VS * 0.5),
        hz: 0.42,
      });
      if (w.floorId === 0) winRects0.push(rect);
      else if (w.floorId === 1) winRects1.push(rect);
    } else {
      const mulX = w.coord - w.side * 2;
      const gx = round4(mX(mulX + 0.5) - w.side * 0.045);
      const gy = mY(w.y + w.hCells * 0.5);
      const gz = mZ(w.z + 0.5);
      glassPanes.push(Object.freeze({
        position: Object.freeze([gx, gy, gz]),
        rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
        size,
        tint: cfg.glassTint ?? 0x96c7da,
      }));
      const rect = Object.freeze({
        x: round4(rx + w.side * Math.max(0.2, rhx - 0.42)),
        z: gz,
        hx: 0.42,
        hz: round4(w.wCells * VS * 0.5),
      });
      if (w.floorId === 0) winRects0.push(rect);
      else if (w.floorId === 1) winRects1.push(rect);
    }
  }

  const doors0 = [
    Object.freeze({
      x: mX(mid + 0.5),
      z: round4(rz + Math.max(0.2, rhz - 0.5)),
      hx: round4(15 * VS),
      hz: 0.5,
    }),
  ];
  if (cfg.winOpts?.eastDoorZ) {
    doors0.push(Object.freeze({
      x: round4(rx + Math.max(0.2, rhx - 0.5)),
      z: mZ(cfg.winOpts.eastDoorZ + 0.5),
      hx: 0.5,
      hz: round4(11 * VS),
    }));
  }
  if (cfg.winOpts?.westDoorZ) {
    doors0.push(Object.freeze({
      x: round4(rx - Math.max(0.2, rhx - 0.5)),
      z: mZ(cfg.winOpts.westDoorZ + 0.5),
      hx: 0.5,
      hz: round4(11 * VS),
    }));
  }

  const [kind0, kind1] = cfg.roomKinds || ['guild_hall', 'upper_loft'];
  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: ceil0,
        kind: kind0,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze(doors0),
        windows: Object.freeze(winRects0),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: upperMeters,
        ceiling: ceil1,
        kind: kind1,
        x: rx,
        z: rz,
        hx: rhx,
        hz: rhz,
        doors: Object.freeze([]),
        windows: Object.freeze(winRects1),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const clothParts = Object.freeze(
    (cfg.clothVox || []).map((cp) => {
      const item = {
        position: Object.freeze([mX(cp.vox[0]), mY(cp.vox[1]), mZ(cp.vox[2])]),
        size: Object.freeze([round4(cp.size[0]), round4(cp.size[1])]),
        tint: cp.tint,
        pin: cp.pin || 'top',
        amplitude: cp.amplitude ?? 0.09,
      };
      if (cp.rotation) item.rotation = Object.freeze([...cp.rotation]);
      return Object.freeze(item);
    })
  );

  let kineticParts = undefined;
  if (cfg.rotorHubVox) {
    const [hx, hy, hz] = cfg.rotorHubVox;
    kineticParts = Object.freeze([
      Object.freeze({
        node: 'windmill_rotor',
        mode: 'rotate',
        axis: Object.freeze([0, 0, 1]),
        pivot: Object.freeze([mX(hx), mY(hy), mZ(hz)]),
        speed: 0.65,
      }),
    ]);
  }

  const wM = round4(span[0] * VS);
  const dM = round4(span[2] * VS);
  const anchorY = round4(0.12 - 0.06 * Math.max(wM, dM));
  const foundationMeta = Object.freeze({
    plinthDepthMeters: round4(grade * VS),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: round4(-wM * 0.5), y: anchorY, z: round4(-dM * 0.5) }),
      Object.freeze({ x: round4(wM * 0.5), y: anchorY, z: round4(-dM * 0.5) }),
      Object.freeze({ x: round4(-wM * 0.5), y: anchorY, z: round4(dM * 0.5) }),
      Object.freeze({ x: round4(wM * 0.5), y: anchorY, z: round4(dM * 0.5) }),
    ]),
  });

  return {
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    ...(kineticParts ? { kineticParts } : {}),
  };
}

function measureGridHorizontalSpan(g) {
  let x0 = g.dimX;
  let x1 = -1;
  let y1 = -1;
  let z0 = g.dimZ;
  let z1 = -1;
  const s = g.dimX * g.dimZ;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / s);
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  }
  return { origin: [x0, z0], span: [x1 - x0 + 1, y1 + 1, z1 - z0 + 1] };
}

function finalizeGuildHouseV32(id, g, ctx, plan, core, m, rooms, furnitureZones) {
  const { a, b, c, d, plate } = plan;
  const { grade, floor, upperMeters, mid, doorHalf, doorTopY, stairs } = core;

  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, grade - 1, d + 4, m.flagstone);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }
  g.pruneFloatingVoxels({ policy: 'ground' });

  const cfg = PART1_C6_GUILD_SPECS[id];
  const measured = measureGridHorizontalSpan(g);
  const v32Surfaces = computeV32HouseSurfaces(cfg, measured.origin, measured.span);
  const reservedZones = furnitureZones.map((z) => Object.freeze({ ...z, reservedOnly: true }));

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: v32Surfaces.shellSpec,
    floors: [0, upperMeters],
    rooms,
    stairwell: stairs,
    furnitureZones: reservedZones,
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    groundOffsetY: 0,
    ...v32Surfaces,
  });

  const shiftY = grade * VS;
  for (const buf of h.object3D.buffers) {
    if (buf.materialKey === MAT_ROTOR) {
      buf.name = 'windmill_rotor';
    }
    for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= shiftY;
  }
  if (Array.isArray(h.object3D.children)) {
    for (const child of h.object3D.children) {
      if (child.materialKey === MAT_ROTOR) {
        child.name = 'windmill_rotor';
      }
    }
  }
  h.bounds.min.y = -shiftY;
  h.bounds.max.y = +(h.bounds.max.y - shiftY).toFixed(4);
  return h;
}


/* ============================================================================
 * V3.2 W05 4-Facade Relief, Deep -1.00m Plinth, Sealed Roof, Glazing, Cloth & Water
 * ========================================================================== */

const W05_GRADE = 16; // -1.00m deep stone foundation covering >0.12 slope across 16m spans
const W05_BURIED_CORE = 0x3b3834;

function qpW05(fn, q) {
  if (q <= 1 || typeof fn !== 'function') return fn;
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function makeW05Palette(cfg, q) {
  const raw = makePalette(cfg);
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k] = typeof v === 'function' ? qpW05(v, q) : v;
  }
  return out;
}

function fillColW05(g, x, y0, y1, z, color, mat = 1) {
  const fn = typeof color === 'function' ? color : null;
  for (let y = y0; y <= y1; y += 1) {
    g.set(x, y, z, fn ? fn(x, y, z) : color, mat);
  }
}

function stampUnderfootW05(g) {
  const { dimX: w, dimZ: d, cells } = g;
  for (let z = 0; z < d; z += 1) {
    for (let x = 0; x < w; x += 1) {
      if (!cells[z * w + x]) continue;
      const c = ((Math.floor(x / 12) + Math.floor(z / 12)) & 1) === 0 ? 0x4b4844 : 0x595550;
      g.set(x, 0, z, c, 1);
    }
  }
}

function lockSealedRoofW05(g, opts) {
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
    over = 5,
    recordSeams = true,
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
        fillColW05(g, x, Math.min(plate, low), Math.max(plate, low), z, wall);
        if (recordSeams) (g.roofSeams ??= []).push([x, z, plate, h]);
      } else if (inBox && low > plate + 1) {
        fillColW05(g, x, plate + 1, low - 1, z, W05_BURIED_CORE);
      }
      fillColW05(g, x, low, h + (!hip && Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover);
    }
  }
}

/**
 * Real through-wall window bay on +/-Z wall: punches completely through the 5-cell wall
 * (zero opaque backing, zero emissive_glass blocks), builds projecting 3D sill, lintel hood,
 * recessed jambs & voxel cross-mullions, and registers exact glassPane coordinates.
 */
function carveThroughWinZ(g, x, y, zWall, side, m, winList, floorId, halfW = 6, hCells = 15, lod = 0) {
  const Z = (depth) => zWall + side * depth;
  const zIn = Math.min(Z(-5), Z(3));
  const zOut = Math.max(Z(-5), Z(3));
  g.clearBox(x - halfW, y, zIn, x + halfW, y + hCells - 1, zOut);
  // Projecting 3D stone sill & corbelled lintel hood
  g.box(x - halfW - 2, y - 2, Math.min(Z(-1), Z(3)), x + halfW + 2, y - 1, Math.max(Z(-1), Z(3)), m.quoin);
  g.box(x - halfW - 2, y + hCells, Math.min(Z(-1), Z(3)), x + halfW + 2, y + hCells + 1, Math.max(Z(-1), Z(3)), m.quoin);
  g.box(x - halfW - 3, y + hCells + 2, Math.min(Z(0), Z(2)), x + halfW + 3, y + hCells + 2, Math.max(Z(0), Z(2)), m.timber);
  for (const s of [-1, 1]) {
    g.box(x + s * (halfW + 1), y, Math.min(Z(-1), Z(1)), x + s * (halfW + 1), y + hCells - 1, Math.max(Z(-1), Z(1)), m.timber);
    if (lod === 0 && m.shutter) {
      g.box(x + s * (halfW + 2), y, Z(1), x + s * (halfW + 4), y + hCells - 1, Z(1), m.shutter);
    }
  }
  if (lod === 0) {
    g.box(x, y, Z(-2), x, y + hCells - 1, Z(-2), m.timber);
    g.box(x - halfW, y + Math.floor(hCells * 0.5), Z(-2), x + halfW, y + Math.floor(hCells * 0.5), Z(-2), m.timber);
  }
  if (winList) {
    winList.push({ axis: 'z', side, x, y, coord: zWall, wCells: halfW * 2 + 1, hCells, floorId });
  }
}

function carveThroughWinX(g, xWall, y, z, side, m, winList, floorId, halfW = 6, hCells = 15, lod = 0) {
  const X = (depth) => xWall + side * depth;
  const xIn = Math.min(X(-5), X(3));
  const xOut = Math.max(X(-5), X(3));
  g.clearBox(xIn, y, z - halfW, xOut, y + hCells - 1, z + halfW);
  g.box(Math.min(X(-1), X(3)), y - 2, z - halfW - 2, Math.max(X(-1), X(3)), y - 1, z + halfW + 2, m.quoin);
  g.box(Math.min(X(-1), X(3)), y + hCells, z - halfW - 2, Math.max(X(-1), X(3)), y + hCells + 1, z + halfW + 2, m.quoin);
  g.box(Math.min(X(0), X(2)), y + hCells + 2, z - halfW - 3, Math.max(X(0), X(2)), y + hCells + 2, z + halfW + 3, m.timber);
  for (const s of [-1, 1]) {
    g.box(Math.min(X(-1), X(1)), y, z + s * (halfW + 1), Math.max(X(-1), X(1)), y + hCells - 1, z + s * (halfW + 1), m.timber);
    if (lod === 0 && m.shutter) {
      g.box(X(1), y, z + s * (halfW + 2), X(1), y + hCells - 1, z + s * (halfW + 4), m.shutter);
    }
  }
  if (lod === 0) {
    g.box(X(-2), y, z, X(-2), y + hCells - 1, z, m.timber);
    g.box(X(-2), y + Math.floor(hCells * 0.5), z - halfW, X(-2), y + Math.floor(hCells * 0.5), z + halfW, m.timber);
  }
  if (winList) {
    winList.push({ axis: 'x', side, z, y, coord: xWall, wCells: halfW * 2 + 1, hCells, floorId });
  }
}

/**
 * Shared W05 2-story structural chassis:
 * - Deep -1.00m solid-core stone plinth (W05_GRADE = 16)
 * - 4-facade stepped pilasters/buttresses spaced <= 1.25m (20 cells), stepped plinth bases,
 *   offset stone stringcourses, eave corbels/rafter tails, rear drainage downspout
 * - 2.0m+ clear-headroom walkable timber staircase + flat 2F ceiling
 * - Sealed 5-sided entrance wind-vestibule keeping coarse shell proxies compact
 */
function buildW05HallChassis(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    grade = W05_GRADE,
    mid = Math.floor((a + b) * 0.5),
    treads = 16,
    plate = 110,
    rise = 30,
    hip = false,
    kick = 0,
    sag = 0,
    over = 5,
    stairOnEast = false,
    lod = 0,
  } = plan;

  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 18;
  const floor = grade + treads * stairRise - 1;
  const upperMeters = round4(treads * stairRise * VS);
  const doorHalf = 14;
  const doorTopY = grade + 42;

  // 1. Deep -1.00m stepped ashlar plinth (y = 0..grade-1) with solid buried core
  g.box(a - 3, 0, c - 3, b + 3, 5, d + 3, m.plinth);
  g.box(a - 2, 6, c - 2, b + 2, 12, d + 2, m.plinth);
  g.box(a - 3, 13, c - 3, b + 3, grade - 1, d + 3, m.quoin);
  g.box(a + 4, 1, c + 4, b - 4, grade - 3, d - 4, W05_BURIED_CORE);
  g.box(a + 4, grade - 2, c + 4, b - 4, grade - 1, d - 4, m.cobble);
  for (let x = a + 18; x <= b - 18; x += 18) {
    g.box(x, grade - 1, c + 5, x + 1, grade - 1, d - 5, m.quoin);
  }
  g.box(mid - 20, 0, d, mid + 20, grade - 1, d + 10, m.flagstone);

  // 2. 5-cell masonry wainscot & upper structural walls (y = grade..plate)
  const buildWall = (x0, z0, x1, z1) => {
    g.box(x0, grade, z0, x1, grade + 15, z1, m.wainscot);
    g.box(x0, grade + 16, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  // 3. 2F floor slab (y = floor-2..floor) & flat 2F ceiling slab (y = plate-2..plate)
  g.box(a, floor - 2, c, b, floor, d, m.cobble);
  g.box(a, plate - 2, c, b, plate, d, m.plank);
  for (let z = c + 12; z <= d - 12; z += 18) {
    g.box(a + 5, floor - 4, z, b - 5, floor - 3, z + 2, m.timber);
    g.box(a + 5, plate - 4, z, b - 5, plate - 3, z + 2, m.timber);
    g.box(a + 5, floor, z, b - 5, floor, z + 1, m.timber);
  }

  // 4. Stepped 3D physical pilasters/buttresses on ALL 4 FACADES (every 20 cells = 1.25m <= 2.0m!)
  for (const [cx, sxDir] of [[a, -1], [b, 1]]) {
    for (const [cz, szDir] of [[c, -1], [d, 1]]) {
      g.box(cx - 2, 0, cz - 2, cx + 2, plate, cz + 2, m.quoin);
      for (let y = 4; y <= plate - 6; y += 12) {
        g.box(
          Math.min(cx - 1, cx + sxDir * 3),
          y,
          Math.min(cz - 1, cz + szDir * 3),
          Math.max(cx + 1, cx + sxDir * 3),
          y + 5,
          Math.max(cz + 1, cz + szDir * 3),
          m.quoin
        );
      }
    }
  }
  const pilMat = opts.pilasterMat || m.quoin;
  for (let x = a + 20; x <= b - 18; x += 20) {
    if (Math.abs(x - mid) >= 19) {
      g.box(x - 2, 0, d + 1, x + 2, grade + 6, d + 4, m.plinth);
      g.box(x - 2, grade + 7, d + 1, x + 2, floor + 2, d + 3, pilMat);
      g.box(x - 1, floor + 3, d + 1, x + 1, plate - 1, d + 2, m.timber);
      g.box(x - 2, plate - 6, d + 1, x + 2, plate - 2, d + 4, m.timber);
      g.box(x - 1, grade, d - 5, x + 1, plate - 3, d - 5, m.timber);
    }
    g.box(x - 2, 0, c - 4, x + 2, grade + 6, c - 1, m.plinth);
    g.box(x - 2, grade + 7, c - 3, x + 2, floor + 2, c - 1, pilMat);
    g.box(x - 1, floor + 3, c - 2, x + 1, plate - 1, c - 1, m.timber);
    g.box(x - 2, plate - 6, c - 4, x + 2, plate - 2, c - 1, m.timber);
    g.box(x - 1, grade, c + 5, x + 1, plate - 3, c + 5, m.timber);
  }
  for (let z = c + 20; z <= d - 18; z += 20) {
    g.box(a - 4, 0, z - 2, a - 1, grade + 6, z + 2, m.plinth);
    g.box(a - 3, grade + 7, z - 2, a - 1, floor + 2, z + 2, pilMat);
    g.box(a - 2, floor + 3, z - 1, a - 1, plate - 1, z + 1, m.timber);
    g.box(a - 4, plate - 6, z - 2, a - 1, plate - 2, z + 2, m.timber);
    g.box(a + 5, grade, z - 1, a + 5, plate - 3, z + 1, m.timber);

    g.box(b + 1, 0, z - 2, b + 4, grade + 6, z + 2, m.plinth);
    g.box(b + 1, grade + 7, z - 2, b + 3, floor + 2, z + 2, pilMat);
    g.box(b + 1, floor + 3, z - 1, b + 2, plate - 1, z + 1, m.timber);
    g.box(b + 1, plate - 6, z - 2, b + 4, plate - 2, z + 2, m.timber);
    g.box(b - 5, grade, z - 1, b - 5, plate - 3, z + 1, m.timber);
  }

  // 5. Offset stone belt stringcourses & projecting eave rafter tails on ALL 4 FACADES
  for (const [y0, y1, out, mat] of [
    [grade + 14, grade + 16, 2, m.quoin],
    [floor - 2, floor + 1, 3, m.timber],
    [plate - 4, plate - 2, 3, m.timber],
  ]) {
    g.box(a - out, y0, c - out, b + out, y1, c - 1, mat);
    g.box(a - out, y0, d + 1, b + out, y1, d + out, mat);
    g.box(a - out, y0, c, a - 1, y1, d, mat);
    g.box(b + 1, y0, c, b + out, y1, d, mat);
  }
  // Rear vertical metal rainwater downspout & stone splash drain block (-Z facade detail)
  const drainX = a + 10;
  g.box(drainX, grade, c - 2, drainX + 1, plate - 1, c - 1, m.iron, MAT_METAL);
  g.box(drainX - 2, 0, c - 5, drainX + 3, grade + 1, c - 1, m.plinth);

  // 6. Walkable 2.0m+ clear-headroom staircase
  const sx = stairOnEast ? b - 8 - stairWidth : a + 8;
  const sz = d - 18;
  const stairEndZ = sz - treads * stairRun;
  const stairs = { x: sx, z: sz, width: stairWidth, treads, rise: stairRise, run: stairRun };

  g.clearBox(sx - 1, floor - 4, stairEndZ, sx + stairWidth, floor + 1, sz + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? grade - 1 : Math.max(grade, ty - stairRise - 2);
    g.box(sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    if (lod === 0) {
      g.box(sx, ty + 1, tz - 2, sx + 1, ty + 12, tz - 1, m.timber);
      g.box(sx + stairWidth - 2, ty + 1, tz - 2, sx + stairWidth - 1, ty + 12, tz - 1, m.timber);
    }
  }
  const innerRailX = stairOnEast ? sx - 2 : sx + stairWidth + 1;
  g.box(innerRailX, floor + 12, stairEndZ, innerRailX + 1, floor + 13, sz + 1, m.timber);
  for (let z = stairEndZ; z <= sz + 1; z += 8) {
    g.box(innerRailX, floor + 1, z, innerRailX + 1, floor + 12, z + 1, m.timber);
  }

  // 7. Sealed 5-sided interior entrance vestibule behind z = d - 6
  g.box(mid - doorHalf - 4, grade, d - 14, mid - doorHalf - 1, doorTopY + 3, d - 4, m.timber);
  g.box(mid + doorHalf + 1, grade, d - 14, mid + doorHalf + 4, doorTopY + 3, d - 4, m.timber);
  g.box(mid - doorHalf - 4, grade, d - 14, mid + doorHalf + 4, doorTopY + 3, d - 10, m.plank);
  g.box(mid - doorHalf - 4, doorTopY + 1, d - 14, mid + doorHalf + 4, doorTopY + 4, d - 4, m.timber);
  if (lod === 0) {
    g.box(mid - 1, grade, d - 9, mid + 1, doorTopY - 2, d - 9, m.timber);
    g.box(mid - 3, grade + 16, d - 9, mid - 2, grade + 20, d - 9, m.brass, MAT_METAL);
    g.box(mid + 2, grade + 16, d - 9, mid + 3, grade + 20, d - 9, m.brass, MAT_METAL);
  }

  // 8. Watertight sealed-attic roof
  lockSealedRoofW05(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    over,
    cover: m.roof,
    wall: m.wall,
  });
  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    g.box(a - over, plate + 1 + rise, cz - 1, b + over, plate + 3 + rise, cz + 1, m.timber);
  }

  // 9. Recessed front portal jambs, corbelled hood & asymmetric lantern
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    g.box(jx0, 0, d + 1, jx1, doorTopY + 3, d + 4, m.quoin);
  }
  g.box(mid - doorHalf - 5, doorTopY + 1, d + 1, mid + doorHalf + 5, doorTopY + 4, d + 6, m.timber);
  for (let step = 0; step <= 7; step += 1) {
    const py = doorTopY + 6 - Math.floor(step / 2);
    g.box(mid - doorHalf - 7, py, d + 1 + step, mid + doorHalf + 7, py + 2, d + 1 + step, m.roofAlt);
  }
  stampLanternZ(g, mid - doorHalf - 6, grade + 26, d + 1, 1, m);

  return { grade, floor, upperMeters, mid, doorHalf, doorTopY, stairs };
}

function applyW05Windows(g, cfg, m, lod = 0) {
  const [a, b, c, d] = cfg.plan;
  const grade = cfg.grade ?? W05_GRADE;
  const treads = cfg.treads ?? 16;
  const mid = Math.floor((a + b) * 0.5);
  const stairOnEast = Boolean(cfg.stairOnEast);
  const wins = [
    ...buildWindowListV32({ a, b, c, d, mid, grade, treads, stairOnEast }, cfg.winOpts || {}),
    ...(cfg.extraWins || []),
  ];
  const out = [];
  for (const w of wins) {
    const hw = Math.floor(((w.wCells || 13) - 1) * 0.5);
    const hc = w.hCells || 15;
    if (w.axis === 'z') {
      carveThroughWinZ(g, w.x, w.y, w.coord, w.side, m, out, w.floorId, hw, hc, lod);
    } else {
      carveThroughWinX(g, w.coord, w.y, w.z, w.side, m, out, w.floorId, hw, hc, lod);
    }
  }
  return out;
}

function computeW05Surfaces(cfg, originOverride = null, spanOverride = null) {
  const base = computeV32HouseSurfaces(
    { ...cfg, grade: cfg.grade ?? W05_GRADE },
    originOverride,
    spanOverride
  );
  if (!cfg.waterVox?.length) return base;
  const span = spanOverride || cfg.span;
  const [minVX, minVZ] = originOverride || cfg.origin;
  const grade = cfg.grade ?? W05_GRADE;
  const mX = (ix) => round4((ix - minVX - span[0] * 0.5) * VS);
  const mY = (iy) => round4((iy - grade) * VS);
  const mZ = (iz) => round4((iz - minVZ - span[2] * 0.5) * VS);
  const waterFeatures = Object.freeze(
    cfg.waterVox.map((wf) => {
      const item = {
        kind: wf.kind || 'surface',
        position: Object.freeze([mX(wf.vox[0]), mY(wf.vox[1]), mZ(wf.vox[2])]),
        size: Object.freeze([round4(wf.size[0]), round4(wf.size[1])]),
        tint: wf.tint ?? 0x52c8d8,
      };
      if (wf.rotation) item.rotation = Object.freeze([...wf.rotation]);
      if (wf.amplitude != null) item.amplitude = wf.amplitude;
      return Object.freeze(item);
    })
  );
  return { ...base, waterFeatures };
}

function finalizeW05Hall(id, g, ctx, plan, core, m, rooms, furnitureZones) {
  const { a, b, c, d, plate } = plan;
  const { grade, floor, upperMeters, mid, doorHalf, doorTopY, stairs } = core;

  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, grade - 1, d + 4, m.flagstone);
  g.clearBox(mid - doorHalf, grade, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }
  stampUnderfootW05(g);
  g.pruneFloatingVoxels({ policy: 'ground' });

  const cfg = PART1_C6_GUILD_SPECS[id];
  const measured = measureGridHorizontalSpan(g);
  const v32Surfaces = computeW05Surfaces(cfg, measured.origin, measured.span);
  const reservedZones = furnitureZones.map((z) => Object.freeze({ ...z, reservedOnly: true }));

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: v32Surfaces.shellSpec,
    floors: [0, upperMeters],
    rooms,
    stairwell: stairs,
    furnitureZones: reservedZones,
    doorClearanceMeters: { width: 28 / 16, height: 42 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    groundOffsetY: 0,
    ...v32Surfaces,
  });

  const shiftY = grade * VS;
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

// 1. Guild Bounty Hall (悬赏大厅, complex, hall=true, V3.2 W01 P1+G+C)
function buildBountyBoardHall(id, ctx) {
  const g = grid(236, 166, 206, VS);
  const m = makePalette({ wall: 0xded6c6, roof: 0x4b5663, silkA: 0x9c362b, shutter: 0x3b5949 });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 18, b: 188, c: 20, d: 158, grade: W01_GRADE, treads: 17, plate: 106, rise: 34, hip: false, kick: 3, over: 5 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Asymmetric South-West Bounty-Notice Forecourt & L-Shaped Roofed Commission Gallery (x = 20..76, z = 159..194)
  g.box(20, 0, plan.d + 1, 118, W01_GRADE - 1, 174, m.cobble);
  g.box(20, 0, 175, 76, W01_GRADE - 1, 194, m.cobble);
  g.box(24, W01_GRADE, 184, 27, W01_GRADE + 34, 187, m.timber);
  g.box(68, W01_GRADE, 184, 71, W01_GRADE + 34, 187, m.timber);
  g.box(26, W01_GRADE + 9, 185, 69, W01_GRADE + 30, 186, m.plank);
  for (const px of [31, 41, 51, 60]) {
    g.box(px, W01_GRADE + 13, 187, px + 5, W01_GRADE + 25, 187, 0xf4ebd6);
    g.set(px + 2, W01_GRADE + 15, 187, 0xb8322b);
  }
  g.box(21, W01_GRADE + 33, 181, 74, W01_GRADE + 36, 190, m.roofAlt);
  g.box(72, W01_GRADE, 178, 75, W01_GRADE + 18, 181, m.quoin);
  g.box(72, W01_GRADE + 19, 178, 75, W01_GRADE + 22, 181, 0xff8c38, MAT_LAMP);

  // Asymmetric North-East Enclosed Clerk Registry & Charter Turret Wing (x = 189..222, z = 24..96)
  g.box(plan.b + 1, 0, 24, 222, W01_GRADE - 1, 96, m.plinth);
  g.box(plan.b + 1, W01_GRADE, 26, 220, W01_GRADE + 14, 94, m.wainscot);
  g.box(plan.b + 1, W01_GRADE + 15, 26, 220, 86, 94, m.wall);
  g.clearBox(plan.b + 1, W01_GRADE + 1, 32, 215, 82, 88);
  cutThroughWindowX(g, 220, W01_GRADE + 14, 60, m.timber, m.shutter, 1, null, 0, 7, 15);
  lockRoof(g, { x0: plan.b, x1: 220, z0: 26, z1: 94, plate: 86, rise: 24, hip: true, kick: 3, cover: m.roofAlt, wall: m.wall, over: 4 });

  for (const bx of [66, 140]) {
    g.box(bx, W01_GRADE + 44, plan.d + 1, bx + 1, W01_GRADE + 45, plan.d + 5, m.iron, MAT_METAL);
  }

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['bounty_dispatch_great_hall', 'clerk_registry_wing', 'guildmaster_strategy_loft'],
    [{ floor: 0, x: 146, z: 48, tag: 'bounty_clerk_counter' }, { floor: 1, x: 132, z: 78, tag: 'guildmaster_table' }]
  );
}

// 2. Relic Appraisal Counter Hall (鉴定柜台厅, building, hall=true, V3.2 W01 P1+G+C)
function buildAppraisalCounterHall(id, ctx) {
  const g = grid(210, 184, 182, VS);
  const m = makePalette({ wall: 0xd9d4c7, roof: 0x3f4a5c, silkA: 0x2f4d69, shutter: 0x374c5e });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 25, b: 194, c: 20, d: 157, grade: W01_GRADE, treads: 16, plate: 101, rise: 26, hip: false, kick: 2, over: 4 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Asymmetric West Iron-Bound Vault Strongroom Buttress Annex (x = 8..24, z = 30..90)
  g.box(8, 0, 30, plan.a - 1, W01_GRADE - 1, 90, m.plinth);
  g.box(10, W01_GRADE, 32, plan.a - 1, 64, 88, m.wainscot);
  for (let s = 0; s <= 15; s += 1) {
    g.box(9 + s, 65 + Math.floor(s * 0.6), 30, 11 + s, 67 + Math.floor(s * 0.6), 90, m.roofAlt);
  }

  // Elevated Brass-and-Timber Open-Frame Clerestory Skylight Lantern Cupola (y = 118..170, real openings + glassPanes)
  const lx0 = 86;
  const lx1 = 132;
  const lz0 = 68;
  const lz1 = 110;
  for (const cx of [lx0, lx1 - 3]) {
    for (const cz of [lz0, lz1 - 3]) {
      g.box(cx, 118, cz, cx + 3, 146, cz + 3, m.timber);
    }
  }
  g.box(lx0, 118, lz0, lx1, 122, lz1, m.timber);
  g.clearBox(lx0 + 4, 117, lz0 + 4, lx1 - 4, 146, lz1 - 4);
  g.box(Math.round((lx0 + lx1) * 0.5), 123, lz0 + 1, Math.round((lx0 + lx1) * 0.5), 144, lz0 + 2, m.brass, MAT_METAL);
  g.box(Math.round((lx0 + lx1) * 0.5), 123, lz1 - 2, Math.round((lx0 + lx1) * 0.5), 144, lz1 - 1, m.brass, MAT_METAL);
  g.box(lx0 + 1, 123, Math.round((lz0 + lz1) * 0.5), lx0 + 2, 144, Math.round((lz0 + lz1) * 0.5), m.brass, MAT_METAL);
  g.box(lx1 - 2, 123, Math.round((lz0 + lz1) * 0.5), lx1 - 1, 144, Math.round((lz0 + lz1) * 0.5), m.brass, MAT_METAL);
  lockRoof(g, { x0: lx0, x1: lx1, z0: lz0, z1: lz1, plate: 145, rise: 16, hip: false, cover: m.roof, wall: m.timber, over: 3 });
  lathe(g, 109, 89, [[163, 2.5], [168, 1.2], [170, 2]], m.brass, MAT_METAL);

  for (const bx of [76, 142]) {
    g.box(bx, W01_GRADE + 44, plan.d + 1, bx + 1, W01_GRADE + 45, plan.d + 5, m.brass, MAT_METAL);
  }

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['relic_appraisal_counter_hall', 'iron_vault_strongroom', 'skylight_archive_gallery'],
    [{ floor: 0, x: 146, z: 69, tag: 'brass_appraisal_scales' }, { floor: 1, x: 76, z: 88, tag: 'catalog_table' }]
  );
}

// 3. Blacksmith Forge Yard (铁匠锻院, building, plaza_pavilion_stall)
function buildBlacksmithForgeYard(id, ctx) {
  const g = grid(186, 138, 162, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0x85807a, roof: 0x474340, brick: 0x8f4626, cobble: 0x615e59 });

  g.box(10, 0, 10, 175, CIVIC_BASE, 151, m.plinth);
  g.box(14, CIVIC_BASE, 14, 171, CIVIC_BASE, 147, m.cobble);
  g.box(26, CIVIC_BASE, 26, 158, CIVIC_BASE, 136, m.flagstone);

  for (const px of [24, 66, 118, 160]) {
    for (const pz of [24, 112]) {
      g.box(px - 2, CIVIC_BASE + 1, pz - 2, px + 3, 58, pz + 3, m.quoin);
    }
    g.box(px - 1, 56, 22, px + 2, 58, 114, m.timber);
  }
  g.box(22, 56, 22, 162, 58, 25, m.timber);
  g.box(22, 56, 111, 162, 58, 114, m.timber);
  lockRoof(g, { x0: 22, x1: 162, z0: 22, z1: 114, plate: 59, rise: 28, hip: true, cover: m.roof, wall: m.timber, over: 6 });

  g.box(28, CIVIC_BASE + 1, 34, 58, 56, 74, m.brick);
  g.clearBox(52, CIVIC_BASE + 3, 46, 60, CIVIC_BASE + 18, 62);
  g.box(46, CIVIC_BASE + 3, 48, 56, CIVIC_BASE + 8, 60, 0xff5a1a, MAT_LAMP);
  g.box(32, 57, 40, 52, 128, 66, m.brick);
  g.box(30, 127, 38, 54, 130, 68, m.quoin);
  g.box(36, 130, 46, 48, 133, 60, 0xff7028, MAT_LAMP);
  g.ellipsoid(42, CIVIC_BASE + 14, 84, 8, 5, 6, m.plank);
  for (const az of [54, 84]) {
    g.box(124, CIVIC_BASE + 1, az - 4, 132, CIVIC_BASE + 9, az + 4, m.timber);
    g.box(121, CIVIC_BASE + 10, az - 2, 137, CIVIC_BASE + 14, az + 2, m.iron, MAT_METAL);
  }
  g.box(122, CIVIC_BASE + 1, 98, 144, CIVIC_BASE + 10, 110, m.quoin);
  g.box(125, CIVIC_BASE + 7, 101, 141, CIVIC_BASE + 10, 107, m.water, MAT_GLASS);

  // W13 Master Smith's Tool & Ledger Booth (east bay, real cut-through glazing) + Banner/Awning Brackets
  g.box(138, CIVIC_BASE + 1, 24, 162, CIVIC_BASE + 14, 54, m.wainscot);
  g.box(138, CIVIC_BASE + 15, 24, 162, 55, 54, m.wall);
  g.clearBox(142, CIVIC_BASE + 1, 28, 158, 52, 50);
  g.box(142, CIVIC_BASE + 1, 28, 158, CIVIC_BASE + 9, 34, m.oak);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.timber, m.shutter);
  g.box(44, 52, 115, 45, 53, 120, m.iron, MAT_METAL);
  for (const ax of [120, 156]) g.box(ax, 52, 115, ax + 1, 54, 125, m.timber);
  g.box(120, 52, 124, 157, 54, 125, m.timber);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Open-shed guild blacksmith forge yard with twin-bellows blast furnace, anvils, and quench trough',
    deck: { x0: 18, x1: 167, z0: 18, z1: 143, y: CIVIC_BASE },
    clearPassage: { x0: 74, x1: 112, y0: CIVIC_BASE + 1, y1: 54, z0: 28, z1: 138 },
    canopyY: 59,
    focalBox: { x0: 28, x1: 58, y0: CIVIC_BASE + 1, y1: 130, z0: 34, z1: 74 },
  });
}

// 4. Alchemist Retort Workshop (炼金工坊, building, hall=true, V3.2 W01 P1+G+C)
function buildAlchemistRetortWorkshop(id, ctx) {
  const g = grid(228, 176, 180, VS);
  const m = makePalette({ wall: 0xcfd4c3, roof: 0x3c5248, copper: 0x4b9478, silkA: 0x2b694e, shutter: 0x2f5746 });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 14, b: 183, c: 18, d: 155, grade: W01_GRADE, treads: 16, plate: 101, rise: 26, hip: false, kick: 2, over: 4 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // East Copper Alembic Condenser Plinth & Curved Retort Exhaust Flue Pipe rising to y = 164
  g.box(plan.b + 1, 0, 52, 215, W01_GRADE - 1, 116, m.plinth);
  lathe(g, 199, 72, [[W01_GRADE, 10], [W01_GRADE + 24, 10], [W01_GRADE + 32, 6], [W01_GRADE + 40, 3]], m.copper, MAT_METAL);
  strand(g, [[199, W01_GRADE + 40, 72], [199, 116, 72], [186, 144, 72], [174, 158, 72]], m.copper, 2, MAT_METAL);
  g.ellipsoid(174, 161, 72, 3, 3, 3, 0x6bf2a8, MAT_LAMP);
  g.box(189, W01_GRADE, 92, 211, W01_GRADE + 10, 112, m.quoin);
  g.box(192, W01_GRADE + 7, 95, 208, W01_GRADE + 10, 109, paint('glaze', 0x4be09b));

  for (const bx of [66, 132]) {
    g.box(bx, W01_GRADE + 44, plan.d + 1, bx + 1, W01_GRADE + 45, plan.d + 5, m.copper, MAT_METAL);
  }

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['alchemist_retort_distillery', 'copper_condenser_annex', 'reagent_codex_loft'],
    [{ floor: 0, x: 146, z: 52, tag: 'alembic_retort_bench' }, { floor: 1, x: 146, z: 34, tag: 'reagent_shelves' }]
  );
}

// 5. Mana Crystal Watchtower (魔晶高塔, complex, tower_belfry_scaffold)
function buildManaCrystalWatchtower(id, ctx) {
  const g = grid(148, 238, 152, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xdedfe8, quoin: 0x8b90a6, roof: 0x3f4761, brass: 0xd9b85f });

  g.box(10, 0, 10, 137, CIVIC_BASE + 2, 141, m.plinth);
  g.box(14, CIVIC_BASE + 2, 14, 133, CIVIC_BASE + 2, 137, m.flagstone);
  const y0 = CIVIC_BASE + 2;
  const y1 = 64;
  const y2 = 114;
  const crownTop = 160;

  for (const px of [34, 104]) {
    for (const pz of [36, 106]) {
      g.box(px, y0 + 1, pz, px + 9, crownTop, pz + 9, m.wall);
      g.box(px - 1, 58, pz - 1, px + 10, 61, pz + 10, m.quoin);
      g.box(px - 1, 108, pz - 1, px + 10, 111, pz + 10, m.quoin);
    }
    const outX = px < 70 ? 16 : 126;
    g.box(outX, y0 + 1, 66, outX + 5, 76, 84, m.quoin);
    strand(g, [[outX + 2, 74, 75], [px + 4, 108, 75]], m.quoin, 2);
  }

  g.box(34, y1 - 2, 36, 113, y1, 115, m.flagstone);
  // W13 Enclosed 2nd-Level Arcane Observatory Chamber with 4-Facade Cut-Through Glazing
  g.box(34, y1 + 1, 36, 113, y1 + 12, 115, m.quoin);
  g.box(34, y1 + 13, 36, 113, y2 - 3, 115, m.wall);
  g.clearBox(39, y1 + 1, 41, 108, y2 - 3, 110);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.quoin, null);

  g.box(32, y2 - 2, 34, 115, y2, 117, m.flagstone);
  g.box(32, y2 + 1, 34, 115, y2 + 13, 36, m.quoin);
  g.box(32, y2 + 1, 115, 115, y2 + 13, 117, m.quoin);
  g.box(32, y2 + 1, 34, 34, y2 + 13, 117, m.quoin);
  g.box(113, y2 + 1, 34, 115, y2 + 13, 117, m.quoin);

  g.box(32, crownTop - 3, 34, 115, crownTop + 2, 117, m.quoin);
  for (const [bx, bz] of [[38, 40], [109, 40], [38, 111], [109, 111]]) {
    strand(g, [[bx, crownTop + 2, bz], [74, 192, 75]], m.brass, 2, MAT_METAL);
  }
  for (let dy = -25; dy <= 25; dy += 1) {
    const r = Math.max(1, Math.round(14 * (1 - Math.abs(dy) / 26)));
    g.ellipsoid(74, 207 + dy, 75, r, 1, r, Math.abs(dy) < 10 ? 0x8cf4ff : 0x3ec6f0, Math.abs(dy) < 10 ? MAT_LAMP : MAT_GLASS);
  }
  // W13 Brass Banner Outriggers & East Observatory Wind-Pennant Pole
  for (const bx of [52, 96]) {
    g.box(bx, y2 + 9, 118, bx + 1, y2 + 10, 123, m.brass, MAT_METAL);
  }
  g.box(116, y2 + 1, 74, 117, y2 + 34, 76, m.brass, MAT_METAL);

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

// 6. Lord Council Chamber (领主议事堂, complex, V3.2 W05 P1+G+C, 4-Facade Relief)
function buildLordCouncilChamber(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(200, 194, 206, VS);
  const m = makeW05Palette({ wallKind: 'ashlar', wall: 0xe2dbd0, roof: 0x434f5e, silkA: 0x8c2d35, shutter: 0x612b33 }, lod ? 8 : 4);
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 22, b: 170, c: 26, d: 150, grade: W05_GRADE, treads: 17, plate: 114, rise: 30, hip: true, kick: 4, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // Rooftop octagonal brass-and-stone council dome cupola (y = 140..186)
  for (let dy = 0; dy <= 28; dy += 1) {
    const r = dy < 12 ? 12 : Math.max(2, Math.round(12 * (1 - (dy - 12) / 18)));
    g.box(96 - r, 142 + dy, 88 - r, 96 + r, 142 + dy, 88 + r, dy < 12 ? m.quoin : m.brass, dy < 12 ? 1 : MAT_METAL);
  }
  g.box(95, 171, 87, 97, 184, 89, m.brass, MAT_METAL);

  // FACADE 1 (FRONT +Z): Monumental 4-Column Stone Civic Portico + Asymmetric East Charter Stele Pavilion
  g.box(44, 0, plan.d + 1, 148, grade - 1, 184, m.flagstone);
  g.box(46, 1, plan.d + 3, 146, grade - 3, 182, W05_BURIED_CORE);
  for (const px of [48, 74, 118, 144]) {
    g.box(px - 3, grade, 176, px + 3, grade + 5, 182, m.plinth);
    g.box(px - 2, grade + 6, 177, px + 2, grade + 37, 181, m.wall);
    g.box(px - 3, grade + 38, 176, px + 3, grade + 41, 182, m.quoin);
  }
  g.box(44, grade + 42, plan.d + 1, 148, grade + 45, 183, m.quoin);
  lockSealedRoofW05(g, { x0: 46, x1: 146, z0: plan.d + 1, z1: 181, plate: grade + 45, rise: 12, hip: false, over: 3, cover: m.roof, wall: m.quoin, recordSeams: false });
  // Asymmetric East Heraldic Charter Stele Monolith (breaks front twins)
  g.box(152, 0, plan.d + 1, 168, grade + 26, 168, m.quoin);
  g.box(156, grade + 6, 168, 164, grade + 22, 169, m.brass, MAT_METAL);
  // Banner iron hanger rods for clothParts
  for (const bx of [61, 131]) {
    g.box(bx - 4, grade + 43, 182, bx + 5, grade + 44, 186, m.iron, MAT_METAL);
  }

  // FACADE 2 (REAR -Z): Projecting 2-Story Faceted Chancellor Apse Bay + Rear Chimney Stack
  for (let dz = 1; dz <= 12; dz += 1) {
    const hs = 22 - Math.floor(dz * 0.5);
    g.box(96 - hs, 0, plan.c - dz, 96 + hs, floor + 34, plan.c - dz, dz >= 10 ? m.quoin : m.wall);
    if (dz <= 9) g.box(96 - hs + 3, 2, plan.c - dz, 96 + hs - 3, floor + 30, plan.c - dz, W05_BURIED_CORE);
    g.box(96 - hs - 1, floor + 35 + Math.floor((12 - dz) / 2), plan.c - dz, 96 + hs + 1, floor + 37 + Math.floor((12 - dz) / 2), plan.c - dz, m.roof);
  }
  g.box(38, 0, plan.c - 9, 58, 158, plan.c - 1, m.brick);
  g.box(41, 2, plan.c - 7, 55, 152, plan.c - 3, W05_BURIED_CORE);
  g.box(36, 156, plan.c - 10, 60, 160, plan.c - 1, m.quoin);

  // FACADE 3 (WEST -X): Projecting Stone Treasury Strongbox Bay (x = 10..21, z = 56..102)
  g.box(10, 0, 56, plan.a - 1, floor + 10, 102, m.quoin);
  g.box(13, 2, 59, plan.a - 2, floor + 6, 99, W05_BURIED_CORE);
  for (let s = 0; s <= 12; s += 1) {
    g.box(9 + s, floor + 11 + Math.floor(s / 2), 54, 10 + s, floor + 13 + Math.floor(s / 2), 104, m.roof);
  }

  // FACADE 4 (EAST +X): Covered Magistrate Side Entry Porch (x = 171..185, z = 64..112)
  g.box(plan.b + 1, 0, 64, 185, grade - 1, 112, m.flagstone);
  for (const pz of [66, 108]) g.box(181, grade, pz, 185, grade + 34, pz + 3, m.quoin);
  g.box(plan.b + 1, grade, 80, plan.b + 2, grade + 32, 96, m.oak);
  for (let j = 0; j <= 15; j += 1) {
    g.box(plan.b + 1 + j, grade + 42 - Math.floor(j / 2), 62, plan.b + 1 + j, grade + 44 - Math.floor(j / 2), 114, m.roofAlt);
  }

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['domain_sandtable_council_hall', 'colonnade_civic_portico', 'chancellor_charter_suite'],
    [{ floor: 0, x: 120, z: 86, tag: 'domain_war_sandtable' }, { floor: 1, x: 118, z: 54, tag: 'chancellor_suite' }]
  );
}

// 7. Homestead Timber Granary (农庄谷仓, small_building < 90m2, V3.2 W05 P1+G+C, Anti-Boxiness Stilt Wing)
function buildHomesteadTimberGranary(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(178, 168, 152, VS);
  const m = makeW05Palette({ wallKind: 'timber', wall: 0x946743, roofKind: 'thatch', roof: 0xad7e37, silkA: 0xb05830, shutter: 0x5c3c24 }, lod ? 8 : 3);
  const cfg = PART1_C6_GUILD_SPECS[id];
  // Main hall inner: (146-14-9)*0.0625 = 7.6875m >= 7.5m, (124-18-9)*0.0625 = 6.0625m >= 6.0m; total footprint ~10.1m x 8.4m = 84.8 m2 (<90m2 small_building!)
  const plan = { a: 14, b: 146, c: 18, d: 124, grade: W05_GRADE, treads: 16, plate: 108, rise: 34, hip: false, sag: 2, over: 4, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (EAST +X): Stepped High-Stilt Elevated Grain-Bin Wing on Staddle-Stones (breaks plan & front boxiness!)
  g.box(plan.b + 1, 0, 22, 169, grade - 1, 76, m.cobble);
  for (const sx of [151, 165]) {
    for (const sz of [26, 48, 70]) {
      g.box(sx - 2, grade, sz - 2, sx + 2, grade + 14, sz + 2, m.quoin);
      g.box(sx - 3, grade + 15, sz - 3, sx + 3, grade + 17, sz + 3, m.plinth);
    }
  }
  // Elevated timber grain-crib chamber above open stilt undercroft (y = grade+18 .. floor+28)
  g.box(plan.b + 1, grade + 18, 24, 168, floor + 26, 74, m.plank);
  g.box(plan.b + 3, grade + 20, 26, 166, floor + 24, 72, W05_BURIED_CORE);
  for (let z = 28; z <= 70; z += 10) {
    g.box(168, grade + 20, z, 169, floor + 25, z + 2, m.timber);
  }
  lockSealedRoofW05(g, { x0: plan.b, x1: 168, z0: 24, z1: 74, plate: floor + 26, rise: 18, hip: false, over: 3, cover: m.roof, wall: m.plank, recordSeams: false });

  // FACADE 2 (FRONT +Z): Asymmetric West Sack-Loading Platform + 2F Cantilevered Hoist Balcony & Ridge Hoist Beam
  g.box(18, 0, plan.d + 1, 58, grade + 5, 138, m.plank);
  g.box(20, 1, plan.d + 2, 56, grade + 3, 136, m.plinth);
  // 2F cantilevered timber hoist gallery over West loading dock
  g.box(22, floor - 2, plan.d + 1, 58, floor, 136, m.timber);
  g.box(22, floor + 1, 135, 58, floor + 11, 136, m.plank);
  for (const px of [24, 55]) g.box(px, grade + 6, 134, px + 2, floor - 2, 136, m.timber);
  // Projecting gable ridge hoist timber & iron pulley chain
  g.box(core.mid - 2, plan.plate + 20, plan.d - 2, core.mid + 2, plan.plate + 24, 138, m.timber);
  g.box(core.mid, plan.plate + 4, 136, core.mid, plan.plate + 20, 136, m.iron, MAT_METAL);
  // Awning / banner pole for clothParts
  g.box(22, grade + 36, plan.d + 1, 58, grade + 37, plan.d + 3, m.timber);
  g.box(114, grade + 42, plan.d + 1, 115, grade + 43, plan.d + 5, m.iron, MAT_METAL);

  // FACADE 3 (REAR -Z): Projecting Grain-Winnowing Chute Bay + Rear Service Hatch & Canopy
  g.box(44, 0, plan.c - 9, 80, floor + 8, plan.c - 1, m.plank);
  g.box(47, 2, plan.c - 7, 77, floor + 4, plan.c - 2, W05_BURIED_CORE);
  for (let j = 0; j <= 9; j += 1) {
    g.box(42, floor + 14 - Math.floor(j / 2), plan.c - 1 - j, 82, floor + 16 - Math.floor(j / 2), plan.c - 1 - j, m.roof);
  }
  g.box(98, 0, plan.c - 5, 120, grade - 1, plan.c - 1, m.cobble);
  g.box(100, grade, plan.c - 1, 118, grade + 30, plan.c, m.oak);
  g.box(97, grade + 31, plan.c - 5, 121, grade + 34, plan.c - 1, m.roofAlt);

  // FACADE 4 (WEST -X): Projecting Timber Grain-Sampling Oriel Bay + Ventilated Slats
  g.box(plan.a - 7, grade + 8, 56, plan.a - 1, grade + 36, 90, m.plank);
  g.box(plan.a - 5, grade + 10, 58, plan.a - 2, grade + 33, 88, W05_BURIED_CORE);
  for (let j = 0; j <= 8; j += 1) {
    g.box(plan.a - 1 - j, grade + 40 - Math.floor(j / 2), 54, plan.a - 1 - j, grade + 42 - Math.floor(j / 2), 92, m.roof);
  }

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['raised_grain_bin_floor', 'stilt_granary_crib_wing', 'upper_wheat_loft'],
    [{ floor: 0, x: 96, z: 48, tag: 'timber_grain_bins' }, { floor: 1, x: 96, z: 48, tag: 'wheat_storage_loft' }]
  );
}

// 8. Stone Windmill Gristmill (风车磨坊, building, house, V3.2 W01 P1+K+G+C, Clearance >= 0.35m & projected === 0!)
function buildStoneWindmillGristmill(id, ctx) {
  const g = grid(254, 208, 150, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xc8c0b0, roof: 0x994a33, silkA: 0xa8462c, silkB: 0xf0dfc0 });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 15, b: 145, c: 20, d: 125, grade: W01_GRADE, treads: 16, plate: 104, rise: 28, hip: false, over: 5 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Low covered timber grain-chute corridor (top y = 84 << rotor bottom y = 110) + East Tapered Stone Windmill Tower
  g.box(plan.b + 1, 0, 52, 230, W01_GRADE - 1, 108, m.plinth);
  g.box(plan.b + 1, W01_GRADE, 64, 177, 76, 92, m.plank);
  for (let s = 0; s <= 14; s += 1) {
    g.box(plan.b + 1, 77 + Math.floor((7 - Math.abs(7 - s)) * 0.6), 63 + s, 178, 79 + Math.floor((7 - Math.abs(7 - s)) * 0.6), 63 + s, m.roofAlt);
  }

  const tcx = 202;
  const tcz = 78;
  for (let y = W01_GRADE; y <= 156; y += 1) {
    const r = 25 - Math.floor((y - W01_GRADE) / 38);
    const lim = Math.round(r * 1.46);
    for (let z = tcz - r; z <= tcz + r; z += 1) {
      for (let x = tcx - r; x <= tcx + r; x += 1) {
        const md = Math.abs(x - tcx) + Math.abs(z - tcz);
        if (md <= lim && (md >= lim - 3 || Math.abs(x - tcx) >= r - 2 || Math.abs(z - tcz) >= r - 2)) {
          g.set(x, y, z, m.wall(x, y, z));
        }
      }
    }
  }
  for (let s = 0; s <= 32; s += 1) {
    const r = Math.max(2, Math.round(22 * (1 - s / 33)));
    g.ellipsoid(tcx, 157 + s, tcz, r, 1, r, s % 4 === 0 ? m.timber : m.roof);
  }

  // Extended Oak Windshaft Neck (stationary, r <= 1.5 << 0.55*radius) + Separate Moving 4-Sail Rotor Buffer (MAT_ROTOR)
  const axY = 152;
  const sz = 114;
  g.box(tcx - 1, axY - 1, 96, tcx + 1, axY + 1, sz - 2, m.timber);

  g.box(tcx - 2, axY - 2, sz - 1, tcx + 2, axY + 2, sz + 2, m.timber, MAT_ROTOR);
  g.box(tcx - 1, axY - 42, sz, tcx + 1, axY + 42, sz + 1, m.timber, MAT_ROTOR);
  g.box(tcx - 42, axY - 1, sz, tcx + 42, axY + 1, sz + 1, m.timber, MAT_ROTOR);
  drape(g, 10, 32, (u, v) => [tcx + 2 + u, axY + 10 + v, sz + Math.round(u * 0.2)], m.silkB, MAT_ROTOR);
  drape(g, 10, 32, (u, v) => [tcx - 2 - u, axY - 10 - v, sz + Math.round(u * 0.2)], m.silkB, MAT_ROTOR);
  drape(g, 32, 10, (u, v) => [tcx + 10 + u, axY - 2 - v, sz + Math.round(v * 0.2)], m.silkA, MAT_ROTOR);
  drape(g, 32, 10, (u, v) => [tcx - 10 - u, axY + 2 + v, sz + Math.round(v * 0.2)], m.silkA, MAT_ROTOR);

  g.box(48, W01_GRADE + 44, plan.d + 1, 49, W01_GRADE + 45, plan.d + 5, m.iron, MAT_METAL);

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['gristmill_quern_floor', 'windmill_rotor_tower', 'miller_loft_quarters'],
    [{ floor: 0, x: 110, z: 64, tag: 'stone_millstone' }, { floor: 1, x: 106, z: 46, tag: 'miller_bed' }]
  );
}

// 9. Stabled Waystation Inn (马厩驿馆, medium_building, V3.2 W05 P1+G+C, 4-Facade Relief)
function buildStabledWaystationInn(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(246, 164, 166, VS);
  const m = makeW05Palette({ wall: 0xe6dcc8, roof: 0x7d4834, silkA: 0x9e3e2b, shutter: 0x3b5946 }, lod ? 8 : 3);
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 16, b: 162, c: 20, d: 140, grade: W05_GRADE, treads: 16, plate: 110, rise: 30, hip: true, kick: 3, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (EAST +X): Three-Stall Timber Horse Stable Wing & Fenced Paddock Yard (x = 163..236, z = 28..142)
  g.box(plan.b + 1, 0, 28, 236, grade - 1, 142, m.cobble);
  g.box(plan.b + 3, 1, 30, 234, grade - 3, 140, W05_BURIED_CORE);
  for (const sx of [165, 189, 213, 234]) {
    g.box(sx, grade, 32, sx + 2, grade + 40, 94, m.timber);
    g.box(sx, grade, 34, sx + 2, grade + 20, 92, m.plank);
  }
  g.box(164, grade, 30, 236, grade + 40, 34, m.plank);
  for (let z = 28; z <= 98; z += 1) {
    const sy = grade + 50 - Math.round(((z - 28) / 70) * 14);
    fillColW05(g, 164, sy, sy + 2, z, m.roofAlt);
    for (let x = 165; x <= 236; x += 1) {
      fillColW05(g, x, sy, sy + 2, z, m.roofAlt);
    }
  }
  g.box(170, grade, 36, 230, grade + 10, 44, m.oak);
  g.box(165, grade, 138, 235, grade + 14, 140, m.timber);
  g.box(233, grade, 96, 235, grade + 14, 140, m.timber);
  // Awning header bar on stable front for clothParts
  g.box(172, grade + 36, 97, 228, grade + 38, 99, m.timber);

  // FACADE 2 (FRONT +Z): Asymmetric West Stagecoach Waiting Veranda + East Waystation Banner Bracket
  g.box(20, 0, plan.d + 1, 66, grade - 1, 154, m.flagstone);
  for (const px of [22, 62]) g.box(px, grade, 150, px + 3, grade + 34, 153, m.timber);
  for (let j = 0; j <= 14; j += 1) {
    g.box(18, grade + 40 - Math.floor(j / 2), plan.d + 1 + j, 68, grade + 42 - Math.floor(j / 2), plan.d + 1 + j, m.roofAlt);
  }
  g.box(126, grade + 44, plan.d + 1, 127, grade + 45, plan.d + 6, m.iron, MAT_METAL);

  // FACADE 3 (REAR -Z): Wide Taproom Hearth Chimney Stack + Rear Fodder-Barn Double Door & Canopy
  g.box(46, 0, plan.c - 10, 76, 154, plan.c - 1, m.brick);
  g.box(49, 2, plan.c - 8, 73, 148, plan.c - 3, W05_BURIED_CORE);
  for (let y = 18; y <= 138; y += 24) g.box(44, y, plan.c - 11, 78, y + 3, plan.c - 1, m.quoin);
  g.box(106, 0, plan.c - 6, 134, grade - 1, plan.c - 1, m.cobble);
  g.box(108, grade, plan.c - 2, 132, grade + 32, plan.c, m.oak);
  g.box(105, grade + 33, plan.c - 6, 135, grade + 36, plan.c - 1, m.roofAlt);

  // FACADE 4 (WEST -X): Projecting 2F Traveler Oriel Window + 1F Coach-Luggage Alcove
  g.box(plan.a - 8, floor - 2, 54, plan.a - 1, floor + 32, 98, m.plank);
  g.box(plan.a - 6, floor + 1, 57, plan.a - 2, floor + 29, 95, W05_BURIED_CORE);
  for (let j = 0; j <= 9; j += 1) {
    g.box(plan.a - 1 - j, floor + 36 - Math.floor(j / 2), 52, plan.a - 1 - j, floor + 38 - Math.floor(j / 2), 100, m.roof);
  }
  g.box(plan.a - 6, 0, 58, plan.a - 1, grade + 24, 94, m.wainscot);

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['waystation_common_taproom', 'three_stall_horse_stable', 'traveler_upper_guestrooms'],
    [{ floor: 0, x: 60, z: 86, tag: 'waystation_dining_hall' }, { floor: 1, x: 112, z: 46, tag: 'inn_guest_beds' }]
  );
}

// 10. Hotspring Bathhouse Inn (温泉旅社, complex, V3.2 W05 P1+W+G+C, Real Recessed Stone Pool Basin + waterFeatures)
function buildHotspringBathhouseInn(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(236, 168, 208, VS);
  const m = makeW05Palette({ wall: 0xebe3d3, roof: 0x355952, silkA: 0x2f6e62, shutter: 0x2e544d }, lod ? 8 : 3);
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 18, b: 164, c: 18, d: 136, grade: W05_GRADE, treads: 17, plate: 112, rise: 30, hip: true, kick: 5, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (EAST & SOUTH-EAST +X/+Z): Open-Air Hot-Spring Courtyard with REAL Recessed Stone Pool Cavity (ZERO voxel water blocks!)
  g.box(plan.b + 1, 0, 24, 226, grade - 1, 196, m.cobble);
  g.box(44, 0, plan.d + 1, 226, grade - 1, 196, m.cobble);
  // Perimeter cedar privacy screen fence with vertical posts
  g.box(223, grade, 26, 225, grade + 26, 194, m.oak);
  g.box(136, grade, 193, 225, grade + 26, 195, m.oak);
  for (let z = 28; z <= 192; z += 16) g.box(222, grade, z, 226, grade + 30, z + 2, m.timber);
  for (let x = 138; x <= 222; x += 16) g.box(x, grade, 192, x + 2, grade + 30, 196, m.timber);

  // Raised stone hot-spring pool rim (x = 166..218, z = 104..186, rim top y = grade + 4)
  g.box(166, 0, 104, 218, grade + 4, 186, m.quoin);
  // Carve REAL concave stepped stone basin cavity down to y = 7 (-0.5625m below ground!)
  g.clearBox(171, 7, 109, 213, grade + 6, 181);
  g.box(170, 5, 108, 214, 6, 182, m.flagstone);
  // Underwater stepped stone bathing bench along basin perimeter (y = 7..11)
  g.box(171, 7, 109, 213, 11, 113, m.wainscot);
  g.box(171, 7, 177, 213, 11, 181, m.wainscot);
  g.box(171, 7, 114, 175, 11, 176, m.wainscot);
  g.box(209, 7, 114, 213, 11, 176, m.wainscot);

  // Upper stone spring-source warming basin & bamboo spout at North end of pool (x = 182..204, z = 84..104)
  g.box(182, 0, 84, 204, grade + 12, 104, m.wainscot);
  g.clearBox(186, grade + 4, 88, 200, grade + 13, 100);
  // Spillway notch connecting upper source basin to main pool cascade (z = 101..106)
  g.clearBox(190, grade + 9, 100, 196, grade + 13, 108);
  g.box(191, grade + 8, 99, 195, grade + 9, 108, m.oak);

  // North-East covered cypress changing pavilion (x = 172..216, z = 30..76)
  for (const [px, pz] of [[174, 32], [214, 32], [174, 72], [214, 72]]) {
    g.box(px, grade, pz, px + 3, grade + 34, pz + 3, m.timber);
  }
  g.box(172, grade + 33, 30, 217, grade + 35, 75, m.timber);
  lockSealedRoofW05(g, { x0: 173, x1: 216, z0: 31, z1: 74, plate: grade + 35, rise: 15, hip: true, kick: 4, over: 3, cover: m.roof, wall: m.timber, recordSeams: false });

  // FACADE 2 (FRONT +Z): Bathhouse Noren Curtain Beam & Asymmetric Stone Lantern
  g.box(core.mid - 20, grade + 38, plan.d + 7, core.mid + 20, grade + 40, plan.d + 9, m.timber);
  g.box(52, grade, 152, 58, grade + 18, 158, m.quoin);
  g.box(53, grade + 19, 153, 57, grade + 23, 157, 0xffd27a, MAT_LAMP);
  g.box(51, grade + 24, 151, 59, grade + 26, 159, m.roof);
  g.box(126, grade + 44, plan.d + 1, 127, grade + 45, plan.d + 6, m.iron, MAT_METAL);

  // FACADE 3 (REAR -Z): Geothermal Boiler Chimney + Hot-Water Stone Conduit & Linen Service Door
  g.box(118, 0, plan.c - 10, 144, 156, plan.c - 1, m.brick);
  g.box(121, 2, plan.c - 8, 141, 150, plan.c - 3, W05_BURIED_CORE);
  g.box(116, 154, plan.c - 11, 146, 158, plan.c - 1, m.quoin);
  g.box(145, 0, plan.c - 6, plan.b + 4, grade + 6, plan.c - 1, m.quoin);
  g.box(46, 0, plan.c - 5, 70, grade - 1, plan.c - 1, m.flagstone);
  g.box(48, grade, plan.c - 1, 68, grade + 31, plan.c, m.oak);
  g.box(45, grade + 32, plan.c - 6, 71, grade + 35, plan.c - 1, m.roof);

  // FACADE 4 (WEST -X): Projecting 2F Tatami Relaxation Veranda Bay (x = 8..17, z = 48..96)
  g.box(8, floor - 2, 48, plan.a - 1, floor + 32, 96, m.plank);
  g.box(10, floor + 1, 51, plan.a - 2, floor + 29, 93, W05_BURIED_CORE);
  for (const pz of [50, 92]) g.box(9, 0, pz, 12, floor - 2, pz + 3, m.timber);
  for (let j = 0; j <= 10; j += 1) {
    g.box(plan.a - 1 - j, floor + 36 - Math.floor(j / 2), 46, plan.a - 1 - j, floor + 38 - Math.floor(j / 2), 98, m.roof);
  }

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['bathhouse_locker_lobby', 'open_air_hotspring_rockery', 'tatami_relaxation_suite'],
    [{ floor: 0, x: 192, z: 145, tag: 'steaming_hotspring_pool' }, { floor: 1, x: 110, z: 44, tag: 'bathhouse_guest_suite' }]
  );
}

// 11. Frontier Camp Cabin (营地木屋, building, house, small_building, V3.2 W01 P1+G+C)
function buildFrontierCampCabin(id, ctx) {
  const g = grid(176, 156, 148, VS);
  const m = makePalette({ wallKind: 'timber', wall: 0x7d5436, roof: 0x45543f, silkA: 0x8f452c });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 28, b: 158, c: 18, d: 126, grade: W01_GRADE, treads: 16, plate: 104, rise: 32, hip: false, stairOnEast: true, over: 5 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Interlocking notched log-cabin corner saddle projections + West covered scout supply lean-to (x = 10..27, z = 34..106)
  for (let y = W01_GRADE + 4; y <= plan.plate - 4; y += 8) {
    for (const cx of [plan.a - 3, plan.b + 1]) {
      for (const cz of [plan.c - 3, plan.d + 1]) {
        g.box(cx, y, cz, cx + 2, y + 3, cz + 2, m.endgrain);
      }
    }
  }
  g.box(10, 0, 34, plan.a - 1, W01_GRADE - 1, 106, m.plinth);
  for (const pz of [38, 70, 102]) g.box(12, W01_GRADE, pz, 14, W01_GRADE + 28, pz + 2, m.timber);
  for (let s = 0; s <= 16; s += 1) {
    g.box(10 + s, W01_GRADE + 28 + Math.floor(s * 0.5), 32, 12 + s, W01_GRADE + 30 + Math.floor(s * 0.5), 108, m.roof);
  }
  g.box(16, W01_GRADE, 48, 25, W01_GRADE + 10, 92, m.plank);

  g.box(124, W01_GRADE + 42, plan.d + 1, 125, W01_GRADE + 43, plan.d + 5, m.iron, MAT_METAL);

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['frontier_patrol_hearth_room', 'log_supply_lean_to', 'ranger_bunk_loft'],
    [{ floor: 0, x: 60, z: 74, tag: 'patrol_briefing_table' }, { floor: 1, x: 54, z: 44, tag: 'ranger_bunks' }]
  );
}

// 12. Tannery Drying Shed (制革晒坊, building, plaza_pavilion_stall)
function buildTanneryDryingShed(id, ctx) {
  const g = grid(172, 118, 144, VS);
  const m = makePalette({ roofKind: 'thatch', roof: 0x6b4f37, silkA: 0xa66b38, silkB: 0xcfa572 });

  g.box(10, 0, 10, 161, CIVIC_BASE, 133, m.plinth);
  g.box(14, CIVIC_BASE, 14, 157, CIVIC_BASE, 129, m.cobble);

  for (const px of [22, 60, 110, 150]) {
    for (const pz of [22, 120]) {
      g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 56, pz + 3, m.timber);
    }
    g.box(px, 54, 20, px + 2, 56, 122, m.oak);
  }
  g.box(20, 54, 20, 152, 56, 23, m.oak);
  g.box(20, 54, 119, 152, 56, 122, m.oak);
  lockRoof(g, { x0: 20, x1: 152, z0: 20, z1: 122, plate: 57, rise: 42, hip: false, sag: 3, cover: m.roof, wall: m.timber, over: 6 });

  // W13 North-West Tanner's Brine & Ledger Booth (real cut-through glazing)
  g.box(22, CIVIC_BASE + 1, 22, 58, CIVIC_BASE + 13, 50, m.wainscot);
  g.box(22, CIVIC_BASE + 14, 22, 58, 53, 50, m.wall);
  g.clearBox(26, CIVIC_BASE + 1, 26, 54, 51, 46);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.timber, m.shutter);

  for (const vz of [58, 88]) {
    g.box(28, CIVIC_BASE + 1, vz, 58, CIVIC_BASE + 10, vz + 24, m.quoin);
    g.box(31, CIVIC_BASE + 7, vz + 3, 55, CIVIC_BASE + 10, vz + 21, paint('glaze', 0x6e4626), MAT_GLASS);
  }
  // W13 Timber Hide-Drying Racks (paired with continuous pinned clothParts hides) & South Awning Beam
  for (const fz of [36, 72, 106]) {
    g.box(112, CIVIC_BASE + 1, fz, 114, CIVIC_BASE + 36, fz + 2, m.timber);
    g.box(142, CIVIC_BASE + 1, fz, 144, CIVIC_BASE + 36, fz + 2, m.timber);
    g.box(112, CIVIC_BASE + 34, fz, 144, CIVIC_BASE + 36, fz + 2, m.timber);
  }
  for (const ax of [24, 60]) g.box(ax, 51, 123, ax + 1, 53, 130, m.timber);
  g.box(24, 51, 129, 61, 53, 130, m.timber);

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

  for (const px of [22, 66, 120, 174]) {
    for (const pz of [22, 114]) {
      g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 58, pz + 3, m.timber);
    }
    g.box(px, 56, 20, px + 2, 58, 116, m.oak);
  }
  g.box(20, 56, 20, 176, 58, 23, m.oak);
  g.box(20, 56, 113, 176, 58, 116, m.oak);
  lockRoof(g, { x0: 20, x1: 176, z0: 20, z1: 116, plate: 59, rise: 32, hip: false, cover: m.roof, wall: m.oak, over: 6 });

  g.box(32, CIVIC_BASE + 1, 34, 58, CIVIC_BASE + 10, 106, m.timber);
  g.ellipsoid(45, CIVIC_BASE + 16, 70, 7, 7, 30, m.oak);
  g.ellipsoid(45, CIVIC_BASE + 16, 100, 7, 7, 1, m.endgrain);
  g.ellipsoid(45, CIVIC_BASE + 19, 68, 1, 12, 12, m.iron, MAT_METAL);

  for (let row = 0; row < 4; row += 1) {
    g.box(126, CIVIC_BASE + 1 + row * 5, 36, 164, CIVIC_BASE + 4 + row * 5, 86, m.plank);
    g.box(126, CIVIC_BASE + 1 + row * 5, 87, 164, CIVIC_BASE + 4 + row * 5, 87, m.endgrain);
  }
  // W13 South-East Master Carpenter's Planing & Blueprint Cabin (real cut-through glazing)
  g.box(122, CIVIC_BASE + 1, 90, 174, CIVIC_BASE + 13, 114, m.wainscot);
  g.box(122, CIVIC_BASE + 14, 90, 174, 55, 114, m.wall);
  g.clearBox(126, CIVIC_BASE + 1, 94, 170, 52, 110);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.timber, m.shutter);

  g.box(166, CIVIC_BASE + 1, 122, 170, 121, 126, m.timber);
  strand(g, [[168, 96, 124], [142, 118, 124]], m.oak, 1);
  g.box(142, 86, 124, 142, 117, 124, m.iron, MAT_METAL);
  // W13 South-West Log-Feed Shade Awning Frame
  for (const ax of [24, 64]) g.box(ax, 52, 117, ax + 1, 54, 126, m.timber);
  g.box(24, 52, 125, 65, 54, 126, m.timber);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Guild carpenter sawmill shed with iron ripsaw carriage, cedar log bed, and lumber derrick',
    deck: { x0: 18, x1: 181, z0: 18, z1: 137, y: CIVIC_BASE },
    clearPassage: { x0: 74, x1: 114, y0: CIVIC_BASE + 1, y1: 54, z0: 26, z1: 134 },
    canopyY: 59,
    focalBox: { x0: 20, x1: 176, y0: CIVIC_BASE + 1, y1: 96, z0: 20, z1: 116 },
  });
}

// 14. Cellar Brewhouse Hall (酿酒窖房, building, hall=true, V3.2 W01 P1+G+C)
function buildCellarBrewhouseHall(id, ctx) {
  const g = grid(234, 186, 180, VS);
  const m = makePalette({ wall: 0xdfd4be, roof: 0x524338, copper: 0xb5653b, silkA: 0x994228 });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 14, b: 183, c: 18, d: 155, grade: W01_GRADE, treads: 16, plate: 101, rise: 28, hip: false, over: 4 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Malt-Kiln Pagoda Oast Louver Hood crowning roof ridge (y = 120..173) + East Copper Brewing Kettles
  g.box(84, 120, 72, 112, 142, 100, m.brick);
  lockRoof(g, { x0: 82, x1: 114, z0: 70, z1: 102, plate: 142, rise: 18, hip: false, cover: m.roof, wall: m.brick, over: 3 });
  lathe(g, 98, 86, [[163, 2.5], [171, 1], [173, 2]], m.copper, MAT_METAL);

  g.box(plan.b + 1, 0, 48, 221, W01_GRADE - 1, 124, m.plinth);
  for (const kz of [64, 106]) {
    lathe(g, 202, kz, [[W01_GRADE, 10], [W01_GRADE + 18, 11], [W01_GRADE + 28, 6], [W01_GRADE + 38, 3]], m.copper, MAT_METAL);
  }
  strand(g, [[202, W01_GRADE + 36, 64], [202, W01_GRADE + 42, 85], [202, W01_GRADE + 36, 106]], m.copper, 2, MAT_METAL);

  for (const bx of [64, 134]) {
    g.box(bx, W01_GRADE + 44, plan.d + 1, bx + 1, W01_GRADE + 45, plan.d + 5, m.copper, MAT_METAL);
  }

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['brewhouse_fermentation_hall', 'copper_mash_kettle_yard', 'malt_oast_loft'],
    [{ floor: 0, x: 146, z: 46, tag: 'fermentation_oak_tuns' }, { floor: 1, x: 142, z: 48, tag: 'brewmaster_loft' }]
  );
}

// 15. Herb Kiln Drying House (药草烘房, medium_building, V3.2 W05 P1+G+C, 4-Facade Relief)
function buildHerbKilnDryingHouse(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(202, 186, 158, VS);
  const m = makeW05Palette({ wall: 0xd6d1bf, roof: 0x455c47, brick: 0x8f4c3a, silkA: 0x48784a, shutter: 0x35543a }, lod ? 8 : 3);
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 44, b: 178, c: 20, d: 134, grade: W05_GRADE, treads: 16, plate: 110, rise: 30, hip: false, stairOnEast: true, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (WEST -X): Vaulted Red-Brick Herb-Roasting Kiln Wing & Tall Corbelled Brick Chimney (x = 12..43)
  g.box(12, 0, 36, plan.a - 1, grade - 1, 114, m.plinth);
  g.box(14, grade, 40, plan.a - 1, grade + 32, 110, m.brick);
  g.box(17, 2, 43, plan.a - 3, grade + 28, 107, W05_BURIED_CORE);
  for (const bz of [42, 74, 106]) g.box(10, 0, bz, 13, grade + 26, bz + 4, m.quoin);
  // Recessed iron-grated firebox mouth on West face
  g.clearBox(14, grade + 4, 68, 16, grade + 18, 82);
  g.box(16, grade + 5, 70, 16, grade + 12, 80, 0xff6b24, MAT_LAMP);
  for (let s = 0; s <= 15; s += 1) {
    g.box(13 + s * 2, grade + 33 + Math.floor(s * 0.45), 38, Math.min(plan.a - 1, 15 + s * 2), grade + 35 + Math.floor(s * 0.45), 112, m.roof);
  }
  g.box(20, grade + 33, 64, 38, 174, 86, m.brick);
  g.box(23, grade + 35, 67, 35, 168, 83, W05_BURIED_CORE);
  for (let y = 64; y <= 160; y += 24) g.box(18, y, 62, 40, y + 3, 88, m.quoin);
  g.box(18, 172, 62, 40, 176, 88, m.quoin);

  // FACADE 2 (EAST +X): 2F Cantilevered Louvered Herb-Drying Veranda + 1F Side Basket Door
  g.box(plan.b + 1, 0, 44, 193, grade - 1, 116, m.cobble);
  g.box(plan.b + 1, floor - 2, 44, 193, floor, 116, m.plank);
  for (const pz of [46, 80, 112]) g.box(189, grade, pz, 192, floor + 34, pz + 3, m.timber);
  for (let y = floor + 6; y <= floor + 28; y += 5) {
    g.box(192, y, 48, 193, y + 2, 112, m.shutter);
  }
  for (let j = 0; j <= 15; j += 1) {
    g.box(plan.b + 1 + j, floor + 38 - Math.floor(j / 2), 42, plan.b + 1 + j, floor + 40 - Math.floor(j / 2), 118, m.roof);
  }
  g.box(plan.b + 1, grade, 68, plan.b + 2, grade + 30, 88, m.oak);

  // FACADE 3 (FRONT +Z): Asymmetric West Herb-Bundle Drying Porch & Awning Frame + East Apothecary Banner
  g.box(48, 0, plan.d + 1, 90, grade - 1, 148, m.flagstone);
  for (const px of [50, 86]) g.box(px, grade, 144, px + 2, grade + 34, 146, m.timber);
  g.box(49, grade + 34, plan.d + 1, 89, grade + 36, 147, m.timber);
  g.box(144, grade + 44, plan.d + 1, 145, grade + 45, plan.d + 6, m.iron, MAT_METAL);

  // FACADE 4 (REAR -Z): Brick Warm-Air Duct Buttress + Rear Sorting Service Door & Hood
  g.box(56, 0, plan.c - 8, 84, floor + 12, plan.c - 1, m.brick);
  g.box(59, 2, plan.c - 6, 81, floor + 8, plan.c - 2, W05_BURIED_CORE);
  g.box(54, floor + 12, plan.c - 9, 86, floor + 15, plan.c - 1, m.quoin);
  g.box(122, 0, plan.c - 5, 146, grade - 1, plan.c - 1, m.cobble);
  g.box(124, grade, plan.c - 1, 144, grade + 31, plan.c, m.oak);
  g.box(121, grade + 32, plan.c - 6, 147, grade + 35, plan.c - 1, m.roof);

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['herb_kiln_roasting_room', 'apothecary_sorting_counter', 'ventilated_herb_drying_loft'],
    [{ floor: 0, x: 58, z: 77, tag: 'brick_herb_kiln' }, { floor: 1, x: 88, z: 58, tag: 'hanging_herb_racks' }]
  );
}

// 16. Ranger Timber Watchpost (猎人哨楼, building, tower_belfry_scaffold)
function buildRangerTimberWatchpost(id, ctx) {
  const g = grid(138, 190, 142, VS);
  const m = makePalette({ timber: 0x4a3220, oak: 0x785234, roof: 0x3b523e });

  g.box(8, 0, 8, 129, CIVIC_BASE + 2, 133, m.plinth);
  g.box(12, CIVIC_BASE + 2, 12, 125, CIVIC_BASE + 2, 129, m.cobble);
  const y0 = CIVIC_BASE + 2;
  const y1 = 58;
  const y2 = 104;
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
  // W13 Enclosed Mid-Level Ranger Lookout Cabin with 4-Facade Cut-Through Glazing
  g.box(32, y1 + 1, 34, 105, y2 - 3, 107, m.oak);
  g.clearBox(36, y1 + 1, 38, 101, y2 - 3, 103);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.timber, null);

  g.box(26, y2 - 2, 28, 111, y2, 113, m.plank);
  g.box(26, y2 + 1, 28, 111, y2 + 14, 30, m.oak);
  g.box(26, y2 + 1, 111, 111, y2 + 14, 113, m.oak);
  g.box(26, y2 + 1, 28, 28, y2 + 14, 113, m.oak);
  g.box(109, y2 + 1, 28, 111, y2 + 14, 113, m.oak);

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
  // W13 Frontier Guard Banner Brackets & North-East Signal Flagpole
  for (const bx of [50, 88]) g.box(bx, y2 + 5, 114, bx + 1, y2 + 6, 118, m.timber);
  g.box(106, y2 + 1, 32, 108, roofPlate + 34, 34, m.timber);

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

// 17. River Wharf Depot (河埠货栈, medium_building, V3.2 W05 P1+G+C, Real Canal Slipway + Wharf Crane)
function buildRiverWharfDepot(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(242, 174, 176, VS);
  const m = makeW05Palette({ wall: 0xe3dcd0, roof: 0x385763, silkA: 0x2c5c73, shutter: 0x2e4c59 }, lod ? 8 : 3);
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 18, b: 158, c: 22, d: 146, grade: W05_GRADE, treads: 16, plate: 110, rise: 30, hip: false, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (EAST +X): Stone Quay Bulkhead, Timber Cargo Wharf, Sunken Canal Slipway (ZERO fake MAT_GLASS blocks!) & Derrick Crane
  g.box(plan.b + 1, 0, 20, 232, grade + 3, 162, m.plinth);
  g.box(plan.b + 3, 1, 22, 200, grade, 160, W05_BURIED_CORE);
  g.box(plan.b + 1, grade + 1, 24, 202, grade + 3, 158, m.plank);
  // Real recessed stone canal slipway trough on x = 204..228, z = 24..158 (floor at y = 5, waterFeatures surface above!)
  g.clearBox(204, 6, 24, 228, grade + 5, 158);
  for (let z = 30; z <= 152; z += 18) {
    g.box(202, 4, z, 203, grade + 5, z + 3, m.timber); // timber quay fender piles
  }
  for (const bz of [34, 92, 148]) {
    g.box(198, grade + 4, bz, 201, grade + 10, bz + 3, m.iron, MAT_METAL);
  }
  // Towering oak-and-iron wharf cargo derrick crane (x = 184..216)
  g.box(184, grade + 4, 84, 189, 154, 89, m.timber);
  strand(g, [[186, 124, 86], [216, 162, 86]], m.oak, 2);
  strand(g, [[186, 150, 86], [216, 162, 86]], m.iron, 1, MAT_METAL);
  g.box(215, grade + 24, 86, 216, 161, 87, m.iron, MAT_METAL);
  g.box(211, grade + 16, 82, 220, grade + 24, 91, m.plank);

  // FACADE 2 (FRONT +Z): Asymmetric West Cargo-Weighing Dock & Awning Beam + East Harbor Pennant Bracket
  g.box(20, 0, plan.d + 1, 64, grade + 3, 160, m.flagstone);
  for (const px of [22, 60]) g.box(px, grade + 4, 156, px + 3, grade + 36, 159, m.timber);
  g.box(21, grade + 36, plan.d + 1, 63, grade + 38, 159, m.timber);
  g.box(124, grade + 44, plan.d + 1, 125, grade + 45, plan.d + 6, m.iron, MAT_METAL);

  // FACADE 3 (REAR -Z): Dray-Cart Loading Bay Portal with Cantilevered Hoist Hood + Customs Chimney
  g.box(40, 0, plan.c - 9, 64, 154, plan.c - 1, m.brick);
  g.box(43, 2, plan.c - 7, 61, 148, plan.c - 3, W05_BURIED_CORE);
  g.box(38, 152, plan.c - 10, 66, 156, plan.c - 1, m.quoin);
  g.box(96, 0, plan.c - 7, 132, grade - 1, plan.c - 1, m.cobble);
  g.box(100, grade, plan.c - 2, 128, grade + 34, plan.c, m.plank);
  for (let j = 0; j <= 8; j += 1) {
    g.box(94, grade + 40 - Math.floor(j / 2), plan.c - 1 - j, 134, grade + 42 - Math.floor(j / 2), plan.c - 1 - j, m.roof);
  }

  // FACADE 4 (WEST -X): Projecting 2-Story Bonded-Ledger Clerk Office Bay (x = 8..17, z = 58..106)
  g.box(8, 0, 58, plan.a - 1, floor + 32, 106, m.wainscot);
  g.box(10, 2, 61, plan.a - 2, floor + 29, 103, W05_BURIED_CORE);
  for (let j = 0; j <= 10; j += 1) {
    g.box(plan.a - 1 - j, floor + 36 - Math.floor(j / 2), 56, plan.a - 1 - j, floor + 38 - Math.floor(j / 2), 108, m.roof);
  }

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['bonded_cargo_warehouse', 'river_quay_crane_wharf', 'wharfmaster_ledger_loft'],
    [{ floor: 0, x: 192, z: 86, tag: 'wharf_derrick_crane' }, { floor: 1, x: 108, z: 48, tag: 'wharfmaster_loft' }]
  );
}

// 18. Stonemason Ashlar Yard (石匠料场, building, plaza_pavilion_stall)
function buildStonemasonAshlarYard(id, ctx) {
  const g = grid(178, 146, 172, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xc9c5bc, quoin: 0x949088, roof: 0x454d57 });

  g.box(10, 0, 10, 167, CIVIC_BASE, 161, m.plinth);
  g.box(14, CIVIC_BASE, 14, 163, CIVIC_BASE, 157, m.flagstone);

  for (const px of [22, 60, 114, 154]) {
    for (const pz of [22, 96]) g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 58, pz + 3, m.quoin);
    g.box(px, 56, 20, px + 2, 58, 98, m.timber);
  }
  g.box(20, 56, 20, 156, 58, 23, m.timber);
  g.box(20, 56, 95, 156, 58, 98, m.timber);
  lockRoof(g, { x0: 20, x1: 156, z0: 20, z1: 98, plate: 59, rise: 26, hip: true, cover: m.roof, wall: m.timber, over: 5 });

  for (const gx of [28, 146]) {
    strand(g, [[gx, CIVIC_BASE + 1, 112], [gx, 134, 128]], m.timber, 2);
    strand(g, [[gx, CIVIC_BASE + 1, 144], [gx, 134, 128]], m.timber, 2);
    g.box(gx - 2, 74, 116, gx + 2, 77, 140, m.oak);
  }
  g.box(24, 132, 125, 152, 138, 131, m.timber);
  g.box(48, 36, 128, 49, 132, 129, m.iron, MAT_METAL);
  g.box(38, CIVIC_BASE + 1, 120, 60, 38, 136, m.wall);
  lathe(g, 128, 56, [[CIVIC_BASE + 1, 8], [CIVIC_BASE + 22, 8]], m.wall);

  // W13 West Bay Master Mason's Drafting & Chisel Booth (real cut-through glazing) + Awning Frame
  g.box(22, CIVIC_BASE + 1, 22, 58, CIVIC_BASE + 13, 64, m.quoin);
  g.box(22, CIVIC_BASE + 14, 22, 58, 55, 64, m.wall);
  g.clearBox(26, CIVIC_BASE + 1, 26, 54, 52, 60);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.timber, m.shutter);
  for (const ax of [116, 152]) g.box(ax, 52, 99, ax + 1, 54, 107, m.timber);
  g.box(116, 52, 106, 153, 54, 107, m.timber);

  return finalizeCivicFacility(id, g, ctx, {
    archetype: 'plaza_pavilion_stall',
    purpose: 'Stonemason ashlar cutting yard with tiled carving shed and towering oak gantry crane',
    deck: { x0: 18, x1: 159, z0: 18, z1: 153, y: CIVIC_BASE },
    clearPassage: { x0: 68, x1: 108, y0: CIVIC_BASE + 1, y1: 54, z0: 24, z1: 148 },
    canopyY: 59,
    focalBox: { x0: 24, x1: 152, y0: CIVIC_BASE + 1, y1: 138, z0: 112, z1: 144 },
  });
}

// 19. Loom Indigo Dyeworks (织染工坊, medium_building, V3.2 W05 P1+G+C, Sunken Dye Vats & Cloth Drying Gantry)
function buildLoomIndigoDyeworks(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(226, 162, 158, VS);
  const m = makeW05Palette({ wall: 0xf0ebe0, roof: 0x324a63, silkA: 0x224885, silkB: 0x3b82b8, shutter: 0x2a4563 }, lod ? 8 : 3);
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 18, b: 158, c: 20, d: 136, grade: W05_GRADE, treads: 16, plate: 110, rise: 30, hip: false, kick: 5, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (EAST +X): Stone Indigo-Vat Patio & Tall Two-Tier Timber Drying Gantry (clothParts bolts, ZERO MAT_GLASS!)
  g.box(plan.b + 1, 0, 24, 218, grade - 1, 130, m.cobble);
  g.box(plan.b + 3, 1, 26, 216, grade - 3, 128, W05_BURIED_CORE);
  // Two sunken stone-rimmed indigo soaking vats (real recessed stone cavities + dark indigo glaze bottoms, non-glass!)
  for (const vz of [30, 56]) {
    g.box(168, grade, vz, 198, grade + 10, vz + 18, m.quoin);
    g.clearBox(172, grade + 3, vz + 3, 194, grade + 11, vz + 15);
    g.box(172, grade + 3, vz + 3, 194, grade + 5, vz + 15, paint('glaze', 0x1d3b75));
  }
  // Tall timber silk-drying gantry frame (x = 168..214, z = 82..124, top crossbars at y = grade + 56)
  for (const gx of [168, 212]) {
    for (const gz of [82, 122]) g.box(gx, grade, gz, gx + 3, grade + 58, gz + 3, m.timber);
  }
  g.box(167, grade + 55, 82, 216, grade + 58, 85, m.timber);
  g.box(167, grade + 55, 122, 216, grade + 58, 125, m.timber);
  for (const bz of [92, 104, 116]) {
    g.box(168, grade + 56, bz, 215, grade + 58, bz + 2, m.plank);
  }

  // FACADE 2 (FRONT +Z): Asymmetric West Dyed-Silk Display Veranda + Sloped Awning Frame
  g.box(22, 0, plan.d + 1, 64, grade - 1, 150, m.flagstone);
  for (const px of [24, 60]) g.box(px, grade, 146, px + 2, grade + 34, 148, m.timber);
  g.box(23, grade + 34, plan.d + 1, 63, grade + 36, 149, m.timber);
  g.box(122, grade + 44, plan.d + 1, 123, grade + 45, plan.d + 6, m.iron, MAT_METAL);

  // FACADE 3 (REAR -Z): Dye-Boiler Brick Chimney + Stone Rinse-Drainage Sluice + Yarn Service Door
  g.box(116, 0, plan.c - 10, 142, 152, plan.c - 1, m.brick);
  g.box(119, 2, plan.c - 8, 139, 146, plan.c - 3, W05_BURIED_CORE);
  g.box(114, 150, plan.c - 11, 144, 154, plan.c - 1, m.quoin);
  g.box(143, 0, plan.c - 5, plan.b + 4, grade + 4, plan.c - 1, m.quoin);
  g.box(46, 0, plan.c - 5, 72, grade - 1, plan.c - 1, m.cobble);
  g.box(48, grade, plan.c - 1, 70, grade + 31, plan.c, m.oak);
  g.box(45, grade + 32, plan.c - 6, 73, grade + 35, plan.c - 1, m.roof);

  // FACADE 4 (WEST -X): Projecting North-Light Weaving Sawtooth Bay (x = 8..17, z = 48..98)
  g.box(8, 0, 48, plan.a - 1, floor + 30, 98, m.wall);
  g.box(10, 2, 51, plan.a - 2, floor + 27, 95, W05_BURIED_CORE);
  g.box(7, 0, 47, plan.a - 1, grade, 99, m.plinth);
  for (let j = 0; j <= 10; j += 1) {
    g.box(plan.a - 1 - j, floor + 34 - Math.floor(j / 2), 46, plan.a - 1 - j, floor + 36 - Math.floor(j / 2), 100, m.roof);
  }

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['treadle_loom_weaving_floor', 'indigo_vat_drying_patio', 'dyed_bolt_loft'],
    [{ floor: 0, x: 108, z: 48, tag: 'jacquard_loom' }, { floor: 0, x: 191, z: 104, tag: 'indigo_drying_gantry' }]
  );
}

// 20. Beast Tamer Paddock (驯兽围院, complex, plaza_pavilion_stall)
function buildBeastTamerPaddock(id, ctx) {
  const g = grid(212, 126, 196, VS);
  const m = makePalette({ timber: 0x4c3320, oak: 0x7d5536, roofKind: 'thatch', roof: 0x9e7438, silkA: 0xa63c2c });

  g.box(10, 0, 10, 201, CIVIC_BASE, 185, m.plinth);
  g.box(14, CIVIC_BASE, 14, 197, CIVIC_BASE, 181, m.cobble);

  for (const px of [26, 80, 132, 184]) {
    for (const pz of [24, 104]) g.box(px - 1, CIVIC_BASE + 1, pz - 1, px + 3, 60, pz + 3, m.timber);
    g.box(px, 58, 22, px + 2, 60, 106, m.oak);
  }
  g.box(24, 58, 22, 188, 60, 25, m.oak);
  g.box(24, 58, 103, 188, 60, 106, m.oak);
  lockRoof(g, { x0: 24, x1: 188, z0: 22, z1: 106, plate: 61, rise: 36, hip: true, sag: 3, cover: m.roof, wall: m.oak, over: 6 });

  for (let x = 24; x <= 188; x += 16) {
    if (x >= 80 && x <= 132) continue;
    g.box(x, CIVIC_BASE + 1, 174, x + 3, CIVIC_BASE + 20, 177, m.timber);
  }
  g.box(24, CIVIC_BASE + 8, 175, 78, CIVIC_BASE + 17, 176, m.oak);
  g.box(134, CIVIC_BASE + 8, 175, 188, CIVIC_BASE + 17, 176, m.oak);
  g.box(24, CIVIC_BASE + 8, 106, 26, CIVIC_BASE + 18, 176, m.oak);
  g.box(186, CIVIC_BASE + 8, 106, 188, CIVIC_BASE + 18, 176, m.oak);

  // W13 East Bay Beast-Tamer's Tack & Feed Keeper's Cabin (real cut-through glazing)
  g.box(134, CIVIC_BASE + 1, 24, 184, CIVIC_BASE + 13, 72, m.wainscot);
  g.box(134, CIVIC_BASE + 14, 24, 184, 57, 72, m.wall);
  g.clearBox(138, CIVIC_BASE + 1, 28, 180, 54, 68);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.timber, m.shutter);

  g.box(164, CIVIC_BASE + 1, 134, 169, 117, 139, m.timber);
  g.box(140, 115, 135, 165, 117, 137, m.oak);
  g.box(156, 88, 128, 176, 91, 146, m.plank);
  // W13 West Barn Front Shade Awning Frame (signal mast banner upgraded to continuous pinned clothParts)
  for (const ax of [32, 76]) g.box(ax, 54, 107, ax + 1, 56, 115, m.timber);
  g.box(32, 54, 114, 77, 56, 115, m.timber);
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

// 21. Mercenary Drill Hall (佣兵演武堂, complex, hall=true, V3.2 W05 P1+G+C, Compact Budget <= 210k)
function buildMercenaryDrillHall(id, ctx = {}) {
  const lod = ctx.lodLevel >= 1 ? 1 : 0;
  const g = grid(248, 170, 180, VS);
  const m = makeW05Palette({ wallKind: 'ashlar', wall: 0xbab4a8, roof: 0x3b434f, silkA: 0x992c2c, shutter: 0x3b424d }, lod ? 8 : 4);
  const cfg = PART1_C6_GUILD_SPECS[id];
  // hall=true: (188-16-9)*0.0625 = 10.1875m >= 10.0m, (158-18-9)*0.0625 = 8.1875m >= 8.0m
  const plan = { a: 16, b: 188, c: 18, d: 158, grade: W05_GRADE, treads: 17, plate: 112, rise: 28, hip: true, kick: 2, over: 5, lod };
  const core = buildW05HallChassis(g, plan, m);
  const { grade, floor } = core;

  // FACADE 1 (EAST +X): Walled Sparring & Archery Drill Yard + Covered Weapon-Rack Lean-To (x = 189..240, z = 28..154)
  g.box(plan.b + 1, 0, 28, 240, grade - 1, 154, m.cobble);
  g.box(plan.b + 3, 1, 30, 238, grade - 3, 152, W05_BURIED_CORE);
  g.box(237, grade, 30, 239, grade + 16, 152, m.quoin);
  for (let z = 30; z <= 150; z += 16) g.box(236, grade, z, 240, grade + 22, z + 3, m.plinth);
  // Roofed armory rack shelter along North-East yard wall (z = 30..70)
  for (const px of [194, 234]) g.box(px, grade, 66, px + 3, grade + 34, 69, m.timber);
  for (let z = 28; z <= 72; z += 1) {
    const ry = grade + 42 - Math.floor((z - 28) / 5);
    for (let x = plan.b + 1; x <= 238; x += 1) fillColW05(g, x, ry, ry + 2, z, m.roofAlt);
  }
  if (lod === 0) {
    for (const dz of [94, 126]) {
      g.box(216, grade, dz, 218, grade + 24, dz + 2, m.timber);
      g.box(212, grade + 14, dz - 1, 222, grade + 21, dz + 3, m.plank);
    }
  }

  // FACADE 2 (FRONT +Z): Battered Granite Buttresses + Asymmetric West Crenellated Guard Turret + Company Standards
  for (const bx of [48, 76, 128, 162]) {
    for (let s = 0; s < 4; s += 1) {
      g.box(bx - 3, s * 22, plan.d + 1, bx + 3, 21 + s * 22, plan.d + 7 - s, m.quoin);
    }
  }
  // West corner square crenellated watch-turret (x = 10..34, z = 144..168, y = 0..148 -> breaks front & side symmetry!)
  g.box(10, 0, 144, 34, 144, 168, m.quoin);
  g.box(13, 2, 147, 31, 140, 165, W05_BURIED_CORE);
  for (let x = 10; x <= 31; x += 7) {
    g.box(x, 145, 144, x + 3, 150, 146, m.plinth);
    g.box(x, 145, 166, x + 3, 150, 168, m.plinth);
  }
  for (const bx of [64, 140]) {
    g.box(bx, grade + 46, plan.d + 1, bx + 1, grade + 47, plan.d + 6, m.iron, MAT_METAL);
  }

  // FACADE 3 (REAR -Z): Twin-Flue Armory Forge Chimney + Iron-Bound Wagon Supply Gate & Battered Buttresses
  g.box(46, 0, plan.c - 10, 76, 156, plan.c - 1, m.brick);
  g.box(49, 2, plan.c - 8, 73, 150, plan.c - 3, W05_BURIED_CORE);
  g.box(48, 156, plan.c - 9, 59, 164, plan.c - 2, m.quoin);
  g.box(63, 156, plan.c - 9, 74, 162, plan.c - 2, m.quoin);
  g.box(116, 0, plan.c - 6, 152, grade - 1, plan.c - 1, m.flagstone);
  g.box(120, grade, plan.c - 2, 148, grade + 36, plan.c, m.oak);
  g.box(115, grade + 37, plan.c - 6, 153, grade + 41, plan.c - 1, m.quoin);

  // FACADE 4 (WEST -X): Stepped Stone Armory Buttresses & Recessed Vent Bays
  for (const bz of [44, 88, 124]) {
    for (let s = 0; s < 4; s += 1) {
      g.box(plan.a - 7 + s, s * 22, bz - 3, plan.a - 1, 21 + s * 22, bz + 3, m.quoin);
    }
  }

  applyW05Windows(g, cfg, m, lod);

  return finalizeW05Hall(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['mercenary_indoor_drill_hall', 'archery_and_dummy_yard', 'commander_tactics_barracks'],
    [{ floor: 0, x: 148, z: 32, tag: 'armory_weapon_racks' }, { floor: 0, x: 217, z: 95, tag: 'sparring_pel_dummies' }]
  );
}

// 22. Caravan Customs Hall (行商税馆, building, hall=true, V3.2 W01 P1+G+C)
function buildCaravanCustomsHall(id, ctx) {
  const g = grid(246, 156, 210, VS);
  const m = makePalette({ wall: 0xe6decb, roof: 0x3b4d5e, silkA: 0x2b547e, brass: 0xd9a848 });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 16, b: 185, c: 16, d: 153, grade: W01_GRADE, treads: 16, plate: 101, rise: 26, hip: false, kick: 2, over: 4 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Step-back East Ground-Floor Covered Caravan Inspection Carriageway (x = 186..234, z = 36..116, y <= 58 -> front < 0.85)
  g.box(plan.b + 1, 0, 36, 234, W01_GRADE - 1, 116, m.plinth);
  for (const pz of [40, 76, 110]) {
    g.box(228, W01_GRADE, pz, 232, W01_GRADE + 36, pz + 4, m.quoin);
  }
  g.box(228, W01_GRADE + 37, 38, 232, W01_GRADE + 40, 114, m.timber);
  for (let s = 0; s <= 24; s += 1) {
    const rx = plan.b + 1 + s * 2;
    const ry = W01_GRADE + 48 - Math.floor(s * 0.42);
    g.box(rx, ry, 34, Math.min(234, rx + 2), ry + 2, 118, m.roofAlt);
  }

  // Projecting South-West Stone Weigh-House Wing & Iron Weighbridge (x = 16..74, z = 154..196 -> plan < 0.86)
  g.box(16, 0, plan.d + 1, 74, W01_GRADE - 1, 196, m.plinth);
  g.box(18, W01_GRADE, plan.d + 1, 48, W01_GRADE + 36, 188, m.wainscot);
  g.clearBox(23, W01_GRADE + 1, plan.d + 4, 43, W01_GRADE + 32, 183);
  cutThroughWindowX(g, 48, W01_GRADE + 12, 170, m.timber, null, 1, null, 0, 6, 13);
  for (let s = 0; s <= 17; s += 1) {
    g.box(16 + s * 2, W01_GRADE + 42 - Math.floor(s * 0.4), plan.d + 1, 19 + s * 2, W01_GRADE + 44 - Math.floor(s * 0.4), 192, m.roofAlt);
  }
  g.box(52, W01_GRADE - 1, 162, 72, W01_GRADE, 192, m.iron, MAT_METAL);

  for (const bx of [68, 138]) {
    g.box(bx, W01_GRADE + 44, plan.d + 1, bx + 1, W01_GRADE + 45, plan.d + 5, m.brass, MAT_METAL);
  }

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['customs_tariff_counter_hall', 'weighbridge_inspection_arcade', 'magistrate_ledger_archive'],
    [{ floor: 0, x: 142, z: 60, tag: 'customs_tariff_counter' }, { floor: 1, x: 72, z: 86, tag: 'tariff_ledger_archive' }]
  );
}

// 23. Belltower Sentry Post (钟楼岗亭, building, tower_belfry_scaffold)
function buildBelltowerSentryPost(id, ctx) {
  const g = grid(144, 218, 156, VS);
  const m = makePalette({ wallKind: 'ashlar', wall: 0xc2c6cf, quoin: 0x868d99, roof: 0x344254, brass: 0xd4a244 });

  g.box(10, 0, 10, 133, CIVIC_BASE + 2, 145, m.plinth);
  g.box(14, CIVIC_BASE + 2, 14, 129, CIVIC_BASE + 2, 141, m.flagstone);
  const y0 = CIVIC_BASE + 2;
  const y1 = 62;
  const y2 = 110;
  const belfryPlate = 152;

  for (const px of [32, 104]) {
    for (const pz of [36, 108]) {
      g.box(px, y0 + 1, pz, px + 8, belfryPlate, pz + 8, m.wall);
      g.box(px - 1, 58, pz - 1, px + 9, 61, pz + 9, m.quoin);
      g.box(px - 1, 106, pz - 1, px + 9, 109, pz + 9, m.quoin);
    }
  }
  g.box(32, y1 - 2, 36, 112, y1, 116, m.flagstone);
  // W13 Enclosed 2nd-Level Sentry Watchroom with 4-Facade Cut-Through Glazing
  g.box(32, y1 + 1, 36, 112, y1 + 12, 116, m.quoin);
  g.box(32, y1 + 13, 36, 112, y2 - 3, 116, m.wall);
  g.clearBox(37, y1 + 1, 41, 107, y2 - 3, 111);
  applyCivicWindows(g, PART1_C6_GUILD_SPECS[id], m.quoin, null);

  g.box(30, y2 - 2, 34, 114, y2, 118, m.flagstone);
  for (const bz of [34, 116]) {
    g.box(30, y2 + 1, bz, 114, y2 + 10, bz + 2, m.quoin);
    for (let cx = 32; cx <= 110; cx += 10) g.box(cx, y2 + 11, bz, cx + 5, y2 + 15, bz + 2, m.quoin);
  }

  g.box(32, belfryPlate - 3, 36, 112, belfryPlate, 116, m.timber);
  g.box(32, belfryPlate + 1, 74, 112, belfryPlate + 4, 78, m.timber);
  g.box(71, 150, 75, 73, belfryPlate + 3, 77, m.iron, MAT_METAL);
  lathe(g, 72, 76, [[141, 10], [146, 8], [151, 5]], m.brass, MAT_METAL);
  g.ellipsoid(72, 140, 76, 2, 2, 2, m.iron, MAT_METAL);

  lockRoof(g, { x0: 32, x1: 112, z0: 36, z1: 116, plate: belfryPlate, rise: 46, hip: true, kick: 6, cover: m.roof, wall: m.quoin, over: 6 });
  lathe(g, 72, 76, [[200, 3], [208, 1.2], [212, 2]], m.copper, MAT_METAL);
  // W13 Front Crenellated Sentry Banner Outriggers
  for (const bx of [50, 94]) g.box(bx, y2 + 9, 119, bx + 1, y2 + 10, 124, m.iron, MAT_METAL);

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

// 24. Adventurer Mess Hall (公会食堂, building, hall=true, V3.2 W01 P1+G+C)
function buildAdventurerMessHall(id, ctx) {
  const g = grid(240, 162, 200, VS);
  const m = makePalette({ wall: 0xebd9c0, roof: 0x7a4232, silkA: 0xb8432a, silkB: 0xf2dfc0 });
  const cfg = PART1_C6_GUILD_SPECS[id];
  const plan = { a: 54, b: 223, c: 20, d: 157, grade: W01_GRADE, treads: 16, plate: 101, rise: 26, hip: false, kick: 2, over: 4 };
  const core = buildGuildHouseV32(g, plan, m, cfg.winOpts);

  // Asymmetric West Covered Roast-Kitchen Hearth Porch & Tall Brick Smokehouse Chimney (x = 14..53, z = 78..185 -> front < 0.85, plan < 0.85)
  g.box(14, 0, 78, plan.a - 1, W01_GRADE - 1, 185, m.plinth);
  g.box(16, W01_GRADE, 80, plan.a - 1, W01_GRADE + 35, 181, m.brick);
  g.clearBox(21, W01_GRADE + 1, 86, plan.a - 1, W01_GRADE + 31, 176);
  cutThroughWindowZ(g, 35, W01_GRADE + 12, 181, m.timber, null, 1, null, 0, 6, 13);
  for (let s = 0; s <= 20; s += 1) {
    const rx = 14 + s * 2;
    const ry = W01_GRADE + 37 + Math.floor(s * 0.4);
    g.box(rx, ry, 78, Math.min(plan.a, rx + 2), ry + 2, 185, m.roofAlt);
  }
  g.box(18, W01_GRADE + 36, 164, 32, 142, 178, m.brick);
  g.box(16, 141, 162, 34, 143, 180, m.quoin);
  g.box(22, 144, 168, 28, 147, 174, 0xff6e2b, MAT_LAMP);

  // Recessed East Open Timber Entry Veranda (x = 174..222, z = 158..170)
  g.box(174, 0, plan.d + 1, 222, W01_GRADE - 1, 170, m.flagstone);
  for (const px of [176, 218]) {
    g.box(px, W01_GRADE, 167, px + 2, W01_GRADE + 34, 169, m.timber);
  }
  g.box(175, W01_GRADE + 34, plan.d + 1, 221, W01_GRADE + 36, 170, m.oak);

  return finalizeGuildHouseV32(
    id,
    g,
    ctx,
    plan,
    core,
    m,
    ['adventurer_roast_mess_hall', 'smokehouse_kitchen_galley', 'party_banquet_mezzanine'],
    [{ floor: 0, x: 118, z: 92, tag: 'banquet_trestle_tables' }, { floor: 0, x: 190, z: 46, tag: 'roast_serving_counter' }]
  );
}

/* ============================================================================
 * 24-Entry Measured Span Registry & Descriptor Upgrade Wrapper
 * ========================================================================== */

export const PART1_C6_GUILD_SPECS = Object.freeze({
  c6_guild_bounty_board_hall: {
    v32: true, mode: 'house', build: buildBountyBoardHall,
    plan: [18, 188, 20, 158], grade: W01_GRADE, treads: 17, plate: 106,
    span: [212, 150, 180], origin: [13, 15],
    roomKinds: ['guild_hall', 'strategy_loft'],
    winOpts: { wideHearth: true, eastDoorZ: 60, frontWinXs: [52, 154] },
    extraWins: [{ axis: 'x', side: 1, z: 60, y: W01_GRADE + 14, coord: 220, wCells: 15, hCells: 15, floorId: 0 }],
    clothVox: [
      { vox: [66.5, W01_GRADE + 30, 162.5], size: [0.85, 1.75], tint: 0x9c362b, pin: 'top', amplitude: 0.11 },
      { vox: [140.5, W01_GRADE + 30, 162.5], size: [0.85, 1.75], tint: 0xd4a44a, pin: 'top', amplitude: 0.11 },
    ],
  },
  c6_guild_appraisal_counter_hall: {
    v32: true, mode: 'house', build: buildAppraisalCounterHall,
    plan: [25, 194, 20, 157], grade: W01_GRADE, treads: 16, plate: 101,
    span: [191, 171, 154], origin: [8, 16],
    roomKinds: ['appraisal_hall', 'archive_loft'],
    winOpts: { skipWestWindows: true },
    extraWins: [
      { axis: 'z', side: 1, x: 109, y: 124, coord: 110, wCells: 34, hCells: 18, floorId: 2 },
      { axis: 'z', side: -1, x: 109, y: 124, coord: 68, wCells: 34, hCells: 18, floorId: 2 },
      { axis: 'x', side: 1, z: 89, y: 124, coord: 132, wCells: 30, hCells: 18, floorId: 2 },
      { axis: 'x', side: -1, z: 89, y: 124, coord: 86, wCells: 30, hCells: 18, floorId: 2 },
    ],
    clothVox: [
      { vox: [76.5, W01_GRADE + 30, 161.5], size: [0.8, 1.7], tint: 0x2f4d69, pin: 'top', amplitude: 0.1 },
      { vox: [142.5, W01_GRADE + 30, 161.5], size: [0.8, 1.7], tint: 0xcf9f46, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_blacksmith_forge_yard: {
    v32: true, mode: 'civic', build: buildBlacksmithForgeYard,
    span: [166, 134, 142], origin: [10, 10],
    glassTint: 0xa8c8d8,
    civicWins: [
      { axis: 'x', side: -1, z: 39, y: CIVIC_BASE + 15, coord: 138, wCells: 13, hCells: 15 },
      { axis: 'x', side: 1, z: 39, y: CIVIC_BASE + 15, coord: 162, wCells: 13, hCells: 15 },
      { axis: 'z', side: -1, x: 150, y: CIVIC_BASE + 15, coord: 24, wCells: 11, hCells: 15 },
    ],
    clothVox: [
      { vox: [44.5, 38.5, 119.5], size: [0.85, 1.65], tint: 0x8f3426, pin: 'top', amplitude: 0.11 },
      { vox: [138.5, 50.5, 121.0], size: [2.45, 0.92], rotation: [-0.36, 0, 0], tint: 0x5c4338, pin: 'top', amplitude: 0.07 },
    ],
  },
  c6_guild_alchemist_retort_workshop: {
    v32: true, mode: 'house', build: buildAlchemistRetortWorkshop,
    plan: [14, 183, 18, 155], grade: W01_GRADE, treads: 16, plate: 101,
    span: [206, 165, 154], origin: [10, 14],
    roomKinds: ['alchemy_workshop', 'reagent_loft'],
    winOpts: { skipEastWindows: true },
    clothVox: [
      { vox: [66.5, W01_GRADE + 30, 159.5], size: [0.82, 1.7], tint: 0x2b694e, pin: 'top', amplitude: 0.1 },
      { vox: [132.5, W01_GRADE + 30, 159.5], size: [0.82, 1.7], tint: 0x4b9478, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_mana_crystal_watchtower: {
    v32: true, mode: 'civic', build: buildManaCrystalWatchtower,
    span: [128, 234, 132], origin: [10, 10],
    glassTint: 0x9ad8f0,
    civicWins: [
      { axis: 'z', side: 1, x: 74, y: 78, coord: 115, wCells: 19, hCells: 20 },
      { axis: 'z', side: -1, x: 74, y: 78, coord: 36, wCells: 19, hCells: 20 },
      { axis: 'x', side: 1, z: 75, y: 78, coord: 113, wCells: 19, hCells: 20 },
      { axis: 'x', side: -1, z: 75, y: 78, coord: 34, wCells: 19, hCells: 20 },
    ],
    clothVox: [
      { vox: [52.5, 106.0, 122.5], size: [0.85, 2.15], tint: 0x2b5d8c, pin: 'top', amplitude: 0.12 },
      { vox: [96.5, 106.0, 122.5], size: [0.85, 2.15], tint: 0x4689b8, pin: 'top', amplitude: 0.12 },
      { vox: [127.5, 143.0, 75.5], size: [1.35, 0.55], tint: 0xd9b85f, pin: 'left', amplitude: 0.14 },
    ],
  },
  c6_guild_lord_council_chamber: {
    v32: true, w05: true, mode: 'house', build: buildLordCouncilChamber,
    plan: [22, 170, 26, 150], grade: W05_GRADE, treads: 17, plate: 114,
    span: [178, 185, 173], origin: [9, 14],
    roomKinds: ['lord_council_hall', 'chancellor_suite'],
    winOpts: { withHearth: false, frontWinXs: [52, 140], backWinXs: [142], skipWestWindows: true, eastDoorZ: 88 },
    glassTint: 0x9fd0e3,
    clothVox: [
      { vox: [61.5, W05_GRADE + 29, 186.5], size: [0.85, 1.85], tint: 0x8c2d35, pin: 'top', amplitude: 0.11 },
      { vox: [131.5, W05_GRADE + 29, 186.5], size: [0.85, 1.85], tint: 0xd4a448, pin: 'top', amplitude: 0.11 },
    ],
  },
  c6_guild_homestead_timber_granary: {
    v32: true, w05: true, mode: 'house', build: buildHomesteadTimberGranary,
    plan: [14, 146, 18, 124], grade: W05_GRADE, treads: 16, plate: 108,
    span: [167, 146, 131], origin: [5, 8],
    roomKinds: ['granary_bin_floor', 'wheat_hoist_loft'],
    winOpts: { withHearth: false, frontWinXs: [118], upperFrontWinXs: [40, 118], backWinXs: [30], skipEastWindows: true, sideWinZs: [38, 104] },
    glassTint: 0xb8d9c8,
    clothVox: [
      { vox: [40, W05_GRADE + 35, 131], size: [2.1, 0.85], rotation: [-0.36, 0, 0], tint: 0xb05830, pin: 'top', amplitude: 0.07 },
      { vox: [114.5, W05_GRADE + 28, 129.5], size: [0.75, 1.55], tint: 0xd9a648, pin: 'top', amplitude: 0.09 },
    ],
  },
  c6_guild_stone_windmill_gristmill: {
    v32: true, mode: 'house', build: buildStoneWindmillGristmill,
    plan: [15, 145, 20, 125], grade: W01_GRADE, treads: 16, plate: 104,
    span: [235, 195, 123], origin: [10, 15],
    roomKinds: ['gristmill_hall', 'miller_loft'],
    winOpts: { skipEastWindows: true, eastDoorZ: 78, frontWinXs: [42, 116] },
    rotorHubVox: [202.5, 152.5, 114.5],
    clothVox: [
      { vox: [48.5, W01_GRADE + 30, 129.5], size: [0.8, 1.65], tint: 0xa8462c, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_stabled_waystation_inn: {
    v32: true, w05: true, mode: 'house', build: buildStabledWaystationInn,
    plan: [16, 162, 20, 140], grade: W05_GRADE, treads: 16, plate: 110,
    span: [231, 155, 147], origin: [6, 9],
    roomKinds: ['waystation_taproom', 'traveler_guest_loft'],
    winOpts: { withHearth: false, eastDoorZ: 112, skipEastWindows: true, skipWestWindows: true, frontWinXs: [132], backWinXs: [34] },
    extraWins: [
      { axis: 'x', side: -1, z: 36, y: W05_GRADE + 14, coord: 16, wCells: 13, hCells: 15, floorId: 0 },
      { axis: 'x', side: -1, z: 118, y: W05_GRADE + 14, coord: 16, wCells: 13, hCells: 15, floorId: 0 },
    ],
    glassTint: 0xa8d1db,
    clothVox: [
      { vox: [200, W05_GRADE + 35, 103], size: [3.2, 0.95], rotation: [-0.34, 0, 0], tint: 0x9e3e2b, pin: 'top', amplitude: 0.08 },
      { vox: [126.5, W05_GRADE + 30, 146.5], size: [0.82, 1.7], tint: 0xd9a84e, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_hotspring_bathhouse_inn: {
    v32: true, w05: true, mode: 'house', build: buildHotspringBathhouseInn,
    plan: [18, 164, 18, 136], grade: W05_GRADE, treads: 17, plate: 112,
    span: [220, 159, 190], origin: [7, 7],
    roomKinds: ['bathhouse_lobby', 'tatami_guest_suite'],
    winOpts: { withHearth: false, eastDoorZ: 84, skipEastWindows: true, skipWestWindows: true, frontWinXs: [46, 136], backWinXs: [90] },
    extraWins: [
      { axis: 'x', side: -1, z: 34, y: W05_GRADE + 14, coord: 18, wCells: 13, hCells: 15, floorId: 0 },
      { axis: 'x', side: -1, z: 116, y: W05_GRADE + 14, coord: 18, wCells: 13, hCells: 15, floorId: 0 },
    ],
    glassTint: 0x98d8d6,
    clothVox: [
      { vox: [91, W05_GRADE + 31, 145.5], size: [2.1, 0.72], tint: 0x2f6e62, pin: 'top', amplitude: 0.05 },
      { vox: [126.5, W05_GRADE + 30, 142.5], size: [0.82, 1.7], tint: 0x3b8072, pin: 'top', amplitude: 0.1 },
    ],
    waterVox: [
      { kind: 'surface', vox: [192.5, W05_GRADE + 2.2, 145.5], size: [2.45, 4.35], tint: 0x52c8d8 },
      { kind: 'surface', vox: [193.5, W05_GRADE + 9.8, 94.5], size: [0.82, 0.72], tint: 0x66dae6 },
      { kind: 'cascade', vox: [193.5, W05_GRADE + 6.0, 108.5], size: [0.32, 0.42], tint: 0x7fe6f2 },
    ],
  },
  c6_guild_frontier_camp_cabin: {
    v32: true, mode: 'house', build: buildFrontierCampCabin,
    plan: [28, 158, 18, 126], grade: W01_GRADE, treads: 16, plate: 104, stairOnEast: true,
    span: [154, 147, 126], origin: [10, 13],
    roomKinds: ['cabin_hall', 'bunk_loft'],
    winOpts: { stairOnEast: true, skipWestWindows: true },
    clothVox: [
      { vox: [124.5, W01_GRADE + 28, 130.5], size: [0.75, 1.5], tint: 0x8f452c, pin: 'top', amplitude: 0.09 },
    ],
  },
  c6_guild_tannery_drying_shed: {
    v32: true, mode: 'civic', build: buildTanneryDryingShed,
    span: [152, 103, 124], origin: [10, 10],
    glassTint: 0xb5c9c2,
    civicWins: [
      { axis: 'x', side: -1, z: 36, y: CIVIC_BASE + 14, coord: 22, wCells: 13, hCells: 14 },
      { axis: 'x', side: 1, z: 36, y: CIVIC_BASE + 14, coord: 58, wCells: 13, hCells: 14 },
      { axis: 'z', side: -1, x: 40, y: CIVIC_BASE + 14, coord: 22, wCells: 13, hCells: 14 },
    ],
    clothVox: [
      { vox: [128.0, CIVIC_BASE + 22.0, 37.5], size: [1.72, 1.5], tint: 0xa66b38, pin: 'top', amplitude: 0.1 },
      { vox: [128.0, CIVIC_BASE + 22.0, 73.5], size: [1.72, 1.5], tint: 0xcfa572, pin: 'top', amplitude: 0.1 },
      { vox: [128.0, CIVIC_BASE + 22.0, 107.5], size: [1.72, 1.5], tint: 0x8c562c, pin: 'top', amplitude: 0.1 },
      { vox: [42.5, 49.5, 126.5], size: [2.35, 0.88], rotation: [-0.34, 0, 0], tint: 0x7d4c2a, pin: 'top', amplitude: 0.07 },
    ],
  },
  c6_guild_carpenter_sawmill_yard: {
    v32: true, mode: 'civic', build: buildCarpenterSawmillYard,
    span: [180, 122, 136], origin: [10, 10],
    glassTint: 0xa8d2c6,
    civicWins: [
      { axis: 'z', side: 1, x: 148, y: CIVIC_BASE + 15, coord: 114, wCells: 15, hCells: 14 },
      { axis: 'x', side: 1, z: 102, y: CIVIC_BASE + 15, coord: 174, wCells: 11, hCells: 14 },
      { axis: 'x', side: -1, z: 102, y: CIVIC_BASE + 15, coord: 122, wCells: 11, hCells: 14 },
    ],
    clothVox: [
      { vox: [44.5, 50.5, 122.0], size: [2.55, 0.9], rotation: [-0.34, 0, 0], tint: 0x4e6b48, pin: 'top', amplitude: 0.07 },
      { vox: [179.0, 114.0, 124.5], size: [1.2, 0.5], tint: 0xc9923a, pin: 'left', amplitude: 0.13 },
    ],
  },
  c6_guild_cellar_brewhouse_hall: {
    v32: true, mode: 'house', build: buildCellarBrewhouseHall,
    plan: [14, 183, 18, 155], grade: W01_GRADE, treads: 16, plate: 101,
    span: [212, 174, 154], origin: [10, 14],
    roomKinds: ['brewhouse_hall', 'malt_loft'],
    winOpts: { wideHearth: true, skipEastWindows: true },
    clothVox: [
      { vox: [64.5, W01_GRADE + 30, 159.5], size: [0.85, 1.7], tint: 0x994228, pin: 'top', amplitude: 0.1 },
      { vox: [134.5, W01_GRADE + 30, 159.5], size: [0.85, 1.7], tint: 0xd9a248, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_herb_kiln_drying_house: {
    v32: true, w05: true, mode: 'house', build: buildHerbKilnDryingHouse,
    plan: [44, 178, 20, 134], grade: W05_GRADE, treads: 16, plate: 110, stairOnEast: true,
    span: [185, 177, 138], origin: [10, 11],
    roomKinds: ['herb_kiln_roasting_hall', 'drying_herb_loft'],
    winOpts: { stairOnEast: true, withHearth: false, skipWestWindows: true, skipEastWindows: true, frontWinXs: [152], backWinXs: [98] },
    extraWins: [
      { axis: 'x', side: 1, z: 32, y: W05_GRADE + 14, coord: 178, wCells: 11, hCells: 15, floorId: 0 },
    ],
    glassTint: 0xa9d9be,
    clothVox: [
      { vox: [69, W05_GRADE + 35, 141.5], size: [2.3, 0.85], rotation: [-0.32, 0, 0], tint: 0x48784a, pin: 'top', amplitude: 0.07 },
      { vox: [144.5, W05_GRADE + 30, 140.5], size: [0.8, 1.65], tint: 0xc99c42, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_ranger_timber_watchpost: {
    v32: true, mode: 'civic', build: buildRangerTimberWatchpost,
    span: [122, 182, 126], origin: [8, 8],
    glassTint: 0xa4c8b8,
    civicWins: [
      { axis: 'z', side: 1, x: 68, y: 72, coord: 107, wCells: 15, hCells: 16 },
      { axis: 'z', side: -1, x: 68, y: 72, coord: 34, wCells: 15, hCells: 16 },
      { axis: 'x', side: 1, z: 70, y: 72, coord: 105, wCells: 15, hCells: 16 },
      { axis: 'x', side: -1, z: 50, y: 72, coord: 32, wCells: 13, hCells: 16 },
    ],
    clothVox: [
      { vox: [50.5, 97.0, 117.5], size: [0.75, 1.5], tint: 0x7d4428, pin: 'top', amplitude: 0.11 },
      { vox: [88.5, 97.0, 117.5], size: [0.75, 1.5], tint: 0x3b6e44, pin: 'top', amplitude: 0.11 },
      { vox: [118.5, 171.0, 33.5], size: [1.35, 0.55], tint: 0x3b6e44, pin: 'left', amplitude: 0.14 },
    ],
  },
  c6_guild_river_wharf_depot: {
    v32: true, w05: true, mode: 'house', build: buildRiverWharfDepot,
    plan: [18, 158, 22, 146], grade: W05_GRADE, treads: 16, plate: 110,
    span: [226, 165, 151], origin: [7, 12],
    roomKinds: ['bonded_wharf_warehouse', 'wharfmaster_ledger_loft'],
    winOpts: { withHearth: false, eastDoorZ: 86, skipEastWindows: true, skipWestWindows: true, frontWinXs: [130], backWinXs: [78] },
    extraWins: [
      { axis: 'x', side: -1, z: 38, y: W05_GRADE + 14, coord: 18, wCells: 13, hCells: 15, floorId: 0 },
      { axis: 'x', side: -1, z: 126, y: W05_GRADE + 14, coord: 18, wCells: 13, hCells: 15, floorId: 0 },
    ],
    glassTint: 0x95c9db,
    clothVox: [
      { vox: [42, W05_GRADE + 36, 153.5], size: [2.4, 0.85], rotation: [-0.32, 0, 0], tint: 0x2c5c73, pin: 'top', amplitude: 0.07 },
      { vox: [124.5, W05_GRADE + 30, 152.5], size: [0.82, 1.7], tint: 0xd9a548, pin: 'top', amplitude: 0.1 },
    ],
    waterVox: [
      { kind: 'surface', vox: [216.5, W05_GRADE - 1.5, 91.5], size: [1.45, 8.2], tint: 0x3c8fa8 },
    ],
  },
  c6_guild_stonemason_ashlar_yard: {
    v32: true, mode: 'civic', build: buildStonemasonAshlarYard,
    span: [158, 139, 152], origin: [10, 10],
    glassTint: 0xb0c8d8,
    civicWins: [
      { axis: 'x', side: -1, z: 43, y: CIVIC_BASE + 15, coord: 22, wCells: 15, hCells: 15 },
      { axis: 'x', side: 1, z: 43, y: CIVIC_BASE + 15, coord: 58, wCells: 15, hCells: 15 },
      { axis: 'z', side: -1, x: 40, y: CIVIC_BASE + 15, coord: 22, wCells: 13, hCells: 15 },
    ],
    clothVox: [
      { vox: [134.5, 50.5, 103.5], size: [2.35, 0.88], rotation: [-0.34, 0, 0], tint: 0x455a6e, pin: 'top', amplitude: 0.07 },
      { vox: [118.0, 117.5, 131.5], size: [0.9, 1.8], tint: 0xc99c46, pin: 'top', amplitude: 0.12 },
    ],
  },
  c6_guild_loom_indigo_dyeworks: {
    v32: true, w05: true, mode: 'house', build: buildLoomIndigoDyeworks,
    plan: [18, 158, 20, 136], grade: W05_GRADE, treads: 16, plate: 110,
    span: [212, 155, 142], origin: [7, 9],
    roomKinds: ['treadle_loom_hall', 'dyed_silk_loft'],
    winOpts: { withHearth: false, eastDoorZ: 74, skipEastWindows: true, skipWestWindows: true, frontWinXs: [130], backWinXs: [92] },
    extraWins: [
      { axis: 'x', side: -1, z: 34, y: W05_GRADE + 14, coord: 18, wCells: 11, hCells: 15, floorId: 0 },
      { axis: 'x', side: -1, z: 116, y: W05_GRADE + 14, coord: 18, wCells: 11, hCells: 15, floorId: 0 },
    ],
    glassTint: 0x9cc7e0,
    clothVox: [
      { vox: [191.5, W05_GRADE + 38, 93], size: [2.1, 2.1], tint: 0x224885, pin: 'top', amplitude: 0.12 },
      { vox: [191.5, W05_GRADE + 38, 105], size: [2.1, 2.1], tint: 0x3b82b8, pin: 'top', amplitude: 0.12 },
      { vox: [191.5, W05_GRADE + 38, 117], size: [2.1, 2.1], tint: 0x26589c, pin: 'top', amplitude: 0.12 },
      { vox: [43, W05_GRADE + 35, 143], size: [2.3, 0.82], rotation: [-0.32, 0, 0], tint: 0x224885, pin: 'top', amplitude: 0.07 },
    ],
  },
  c6_guild_beast_tamer_paddock: {
    v32: true, mode: 'civic', build: buildBeastTamerPaddock,
    span: [192, 118, 176], origin: [10, 10],
    glassTint: 0xbad0b8,
    civicWins: [
      { axis: 'x', side: 1, z: 48, y: CIVIC_BASE + 15, coord: 184, wCells: 15, hCells: 15 },
      { axis: 'z', side: -1, x: 159, y: CIVIC_BASE + 15, coord: 24, wCells: 15, hCells: 15 },
      { axis: 'z', side: 1, x: 159, y: CIVIC_BASE + 15, coord: 72, wCells: 15, hCells: 15 },
    ],
    clothVox: [
      { vox: [152.0, 100.0, 136.5], size: [1.35, 1.85], tint: 0xa63c2c, pin: 'top', amplitude: 0.13 },
      { vox: [54.5, 52.5, 111.5], size: [2.75, 0.92], rotation: [-0.35, 0, 0], tint: 0xb05d30, pin: 'top', amplitude: 0.08 },
    ],
  },
  c6_guild_mercenary_drill_hall: {
    v32: true, w05: true, mode: 'house', build: buildMercenaryDrillHall,
    plan: [16, 188, 18, 158], grade: W05_GRADE, treads: 17, plate: 112,
    span: [232, 165, 161], origin: [9, 8],
    roomKinds: ['mercenary_drill_hall', 'commander_tactics_loft'],
    winOpts: { withHearth: false, eastDoorZ: 84, skipEastWindows: true, frontWinXs: [62, 146], backWinXs: [92, 164], sideWinZs: [66, 106] },
    glassTint: 0xb8cbd6,
    clothVox: [
      { vox: [64.5, W05_GRADE + 32, 164.5], size: [0.85, 1.8], tint: 0x992c2c, pin: 'top', amplitude: 0.11 },
      { vox: [140.5, W05_GRADE + 32, 164.5], size: [0.85, 1.8], tint: 0x3b434f, pin: 'top', amplitude: 0.11 },
    ],
  },
  c6_guild_caravan_customs_hall: {
    v32: true, mode: 'house', build: buildCaravanCustomsHall,
    plan: [16, 185, 16, 153], grade: W01_GRADE, treads: 16, plate: 101,
    span: [223, 140, 185], origin: [12, 12],
    roomKinds: ['customs_hall', 'ledger_loft'],
    winOpts: { frontWinXs: [154], skipEastWindows: true },
    extraWins: [{ axis: 'x', side: 1, z: 170, y: W01_GRADE + 12, coord: 48, wCells: 13, hCells: 13, floorId: 0 }],
    clothVox: [
      { vox: [68.5, W01_GRADE + 30, 157.5], size: [0.85, 1.7], tint: 0x2b547e, pin: 'top', amplitude: 0.1 },
      { vox: [138.5, W01_GRADE + 30, 157.5], size: [0.85, 1.7], tint: 0xd9a848, pin: 'top', amplitude: 0.1 },
    ],
  },
  c6_guild_belltower_sentry_post: {
    v32: true, mode: 'civic', build: buildBelltowerSentryPost,
    span: [124, 213, 136], origin: [10, 10],
    glassTint: 0x9ec4d8,
    civicWins: [
      { axis: 'z', side: 1, x: 72, y: 76, coord: 116, wCells: 17, hCells: 18 },
      { axis: 'z', side: -1, x: 72, y: 76, coord: 36, wCells: 17, hCells: 18 },
      { axis: 'x', side: 1, z: 76, y: 76, coord: 112, wCells: 17, hCells: 18 },
      { axis: 'x', side: -1, z: 76, y: 76, coord: 32, wCells: 17, hCells: 18 },
    ],
    clothVox: [
      { vox: [50.5, 103.0, 123.5], size: [0.85, 2.0], tint: 0x2c486b, pin: 'top', amplitude: 0.12 },
      { vox: [94.5, 103.0, 123.5], size: [0.85, 2.0], tint: 0xd4a244, pin: 'top', amplitude: 0.12 },
      { vox: [82.0, 206.0, 76.5], size: [1.15, 0.45], tint: 0xa63228, pin: 'left', amplitude: 0.14 },
    ],
  },
  c6_guild_adventurer_mess_hall: {
    v32: true, mode: 'house', build: buildAdventurerMessHall,
    plan: [54, 223, 20, 157], grade: W01_GRADE, treads: 16, plate: 101,
    span: [214, 148, 170], origin: [14, 16],
    roomKinds: ['tavern_mess_hall', 'banquet_loft'],
    winOpts: { wideHearth: true, westDoorZ: 112, frontWinXs: [90, 192] },
    extraWins: [{ axis: 'z', side: 1, x: 35, y: W01_GRADE + 12, coord: 181, wCells: 13, hCells: 13, floorId: 0 }],
    clothVox: [
      { vox: [197.5, W01_GRADE + 35, 164.5], size: [2.7, 0.9], rotation: [-0.35, 0, 0], tint: 0xb8432a, pin: 'top', amplitude: 0.08 },
      { vox: [100.5, W01_GRADE + 30, 161.5], size: [0.85, 1.7], tint: 0xf2dfc0, pin: 'top', amplitude: 0.1 },
    ],
  },
});

export function upgradeGuildFrontierEntry(entry) {
  const cfg = PART1_C6_GUILD_SPECS[entry.id];
  if (!cfg) return entry;

  if (cfg.mode === 'civic') {
    const shiftY = +(CIVIC_BASE * VS).toFixed(4);
    const civicSurfaces = cfg.civicWins || cfg.clothVox ? computeV32CivicSurfaces(cfg) : null;
    const upgraded = upgrade(entry, cfg.build, VS, cfg.span, {
      allowSubmergedBelowZero: true,
      ...(civicSurfaces || {}),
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
  const grade = cfg.v32 ? (cfg.grade ?? W01_GRADE) : GRADE;
  const shiftY = +(grade * VS).toFixed(5);
  const mid = Math.floor((a + b) * 0.5);
  const [xMin, zMin] = cfg.origin;
  const { span } = cfg;
  const upperTopY = +(cfg.treads * 3 * VS).toFixed(4);
  const doorW = cfg.w05 ? 28 / 16 : 30 / 16;
  const doorH = cfg.w05 ? 42 / 16 : 45 / 16;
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
  const dh = cfg.w05 ? 14 : 15;
  addWall(a, d - 4, mid - dh, d + 1);
  addWall(mid + dh + 1, d - 4, b + 1, d + 1);
  addWall(mid - dh, d - 4, mid + dh + 1, d + 1, doorH, 6.2);
  const frozenColliders = Object.freeze(colliders);
  const floors = Object.freeze([
    Object.freeze({ ...floor0, bottomY: -shiftY, topY: 0 }),
    Object.freeze({ ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(upperTopY - 0.1875).toFixed(4), topY: upperTopY }),
  ]);

  const v32Surfaces = cfg.w05
    ? computeW05Surfaces(cfg)
    : cfg.v32
      ? computeV32HouseSurfaces(cfg)
      : null;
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
    ...(v32Surfaces ? { interiorMode: 'procedural', shellSpec: v32Surfaces.shellSpec } : {}),
  });

  const upgraded = upgrade(entry, cfg.build, VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    ...(v32Surfaces || {}),
  });
  const shiftedBounds = Object.freeze({
    min: Object.freeze({ x: upgraded.bounds.min.x, y: -shiftY, z: upgraded.bounds.min.z }),
    max: Object.freeze({ x: upgraded.bounds.max.x, y: +(upgraded.bounds.max.y - shiftY).toFixed(5), z: upgraded.bounds.max.z }),
  });
  return Object.freeze({ ...upgraded, bounds: shiftedBounds });
}
