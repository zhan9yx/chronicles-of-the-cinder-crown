/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 01 (Carbon-07):
 * Part 1/2 (14 entries: 6 Noble Estates & Villas + 8 Cross-City Specialty Branch Shops)
 * upgraded to 1/16m (0.0625m) human-scale two-story walkable V3 Mastercraft architecture
 * with complete 1F/2F functional interiors, full-flight staircases, recessed mullioned
 * casement windows, locked roof-to-wall seams, and signature exterior craft landmarks.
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
import * as la01VineyardEstateManor from './la01_vineyard_estate_manor.js';
import * as la01WindmillGranaryEstate from './la01_windmill_granary_estate.js';
import * as la01FountainAtriumCourtyard from './la01_fountain_atrium_courtyard.js';
import * as la01SeaviewTavernBranch from './la01_seaview_tavern_branch.js';
import * as la01WaterwheelSmithyBranch from './la01_waterwheel_smithy_branch.js';
import * as la01GlasshouseTeaParlor from './la01_glasshouse_tea_parlor.js';
import * as la01AntiquarianTomeBranch from './la01_antiquarian_tome_branch.js';
import * as la08WhitebirchVilla from './la08_whitebirch_villa.js';
import * as la08HighlandManor from './la08_highland_manor.js';
import * as la08BaycliffVilla from './la08_baycliff_villa.js';
import * as la08HuntgearTannery from './la08_huntgear_tannery.js';
import * as la08CornerHorology from './la08_corner_horology.js';
import * as la08SilkDyehouse from './la08_silk_dyehouse.js';
import * as la08BrickovenBakery from './la08_brickoven_bakery.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { buildBlueprintDescriptorMetricsIndex } from './blueprintVoxelEngine.js';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 4; // 4 * 0.0625m = 0.25m grounded stone plinth below walkable y=0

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

function makeMaterials(cfg) {
  return {
    plinth: paintMasonry(cfg.plinth),
    wainscot: paintMasonry(cfg.wainscot),
    quoin: paintMasonry(cfg.quoin),
    wall: cfg.wallKind === 'ashlar' ? paintMasonry(cfg.wall) : paint(cfg.wallKind || 'plaster', cfg.wall),
    wallAlt: paintMasonry(cfg.wallAlt || shadeColorHex(cfg.wall, 0.86)),
    timber: paint('timber', cfg.timber),
    plank: paint('timber', cfg.plank),
    floor1: paint('timber', cfg.floor1),
    floor2: paint('timber', cfg.floor2 || shadeColorHex(cfg.floor1, 1.06)),
    roof: paint(cfg.roofKind || 'tile', cfg.roof),
    roofAlt: paint('tile', cfg.roofAlt || shadeColorHex(cfg.roof, 0.84)),
    shutter: paint('timber', cfg.shutter),
    brick: paintMasonry(cfg.brick),
    cobble: paintMasonry(cfg.cobble || shadeColorHex(cfg.plinth, 1.12)),
    iron: paint('metal', cfg.iron || 0x363c45),
    brass: paint('metal', cfg.brass || 0xc89b46),
    copper: paint('metal', cfg.copper || 0x9f5f42),
    silkA: paint('silk', cfg.silkA),
    silkB: paint('silk', cfg.silkB),
    glaze: paint('glaze', cfg.glaze || 0x5aa6b8),
    foliageA: cfg.foliageA || 0x3f7036,
    foliageB: cfg.foliageB || 0x5c8f47,
    bloomA: cfg.bloomA || 0xd95f76,
    bloomB: cfg.bloomB || 0xf0c14b,
    raw: cfg,
  };
}

// Recessed mullioned bay window along X-normal side walls (a or b, 5 cells thick).
function windowBayX(g, x, y, z, wood, shutter, side = 1, widthHalf = 8) {
  const X = (dx) => x + side * dx;
  for (let i = -widthHalf; i <= widthHalf; i += 1) {
    const r2 = Math.max(0, widthHalf * widthHalf - i * i);
    const top = y + 14 + Math.round(Math.sqrt(r2) * 0.55);
    g.clearBox(X(-5), y, z + i, X(2), top, z + i);
    g.box(X(-4), y, z + i, X(-4), top, z + i, i === 0 ? wood : 0xffcf78, MAT_GLASS);
    g.box(x, top + 1, z + i, X(1), top + 2, z + i, wood);
    if (i % 4 === 0) g.box(X(-3), y, z + i, X(-3), top, z + i, wood);
  }
  for (const j of [5, 11]) {
    g.box(X(-3), y + j, z - widthHalf, X(-3), y + j, z + widthHalf, wood);
  }
  g.box(X(-2), y - 2, z - widthHalf - 2, X(2), y - 1, z + widthHalf + 2, wood);
  for (const s of [-1, 1]) {
    g.box(x, y, z + s * (widthHalf + 1), X(1), y + 16, z + s * (widthHalf + 2), wood);
    g.box(x, y, z + s * (widthHalf + 3), X(1), y + 15, z + s * (widthHalf + 6), shutter);
  }
}

function stampFlowerboxZ(g, x, y, zOut, side, m, alt = false) {
  const z1 = zOut + side;
  const z2 = zOut + side * 3;
  const za = Math.min(z1, z2);
  const zb = Math.max(z1, z2);
  g.box(x - 10, y, za, x + 10, y + 2, zb, m.plank);
  g.box(x - 10, y + 1, zb === z2 ? z2 : za, x + 10, y + 1, zb === z2 ? z2 : za, m.iron, MAT_METAL);
  for (let dx = -8; dx <= 8; dx += 4) {
    g.ellipsoid(x + dx, y + 4, zOut + side * 2, 3, 2, 2, dx % 8 === 0 ? m.foliageA : m.foliageB);
    g.ellipsoid(x + dx, y + 5, zOut + side * 2, 1, 1, 1, (dx + (alt ? 4 : 0)) % 8 === 0 ? m.bloomA : m.bloomB);
  }
}

function stampWallLanternZ(g, x, y, zWall, side, m) {
  const zArm = zWall + side * 3;
  g.box(x, y + 4, Math.min(zWall + side, zArm), x, y + 5, Math.max(zWall + side, zArm), m.iron, MAT_METAL);
  strand(g, [[x, y + 7, zWall + side], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  g.box(x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  g.box(x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd27a, MAT_LAMP);
  g.box(x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function stampChandelier(g, cx, topY, cz, m, drop = 10) {
  g.box(cx, topY - drop, cz, cx, topY, cz, m.iron, MAT_METAL);
  g.ellipsoid(cx, topY - drop, cz, 5, 1, 5, m.brass, MAT_METAL);
  g.clearBox(cx - 3, topY - drop, cz - 3, cx + 3, topY - drop, cz + 3);
  g.box(cx, topY - drop, cz, cx, topY - drop + 1, cz, m.brass, MAT_METAL);
  for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
    g.box(cx + dx, topY - drop + 1, cz + dz, cx + dx, topY - drop + 3, cz + dz, 0xffe08c, MAT_LAMP);
  }
}

function stampTableAndChairs(g, cx, y, cz, lenX, widZ, m, rug = true) {
  if (rug) {
    g.box(cx - lenX - 5, y, cz - widZ - 5, cx + lenX + 5, y, cz + widZ + 5, m.silkA);
    g.box(cx - lenX - 3, y, cz - widZ - 3, cx + lenX + 3, y, cz + widZ + 3, m.silkB);
  }
  const x0 = cx - lenX;
  const x1 = cx + lenX;
  const z0 = cz - widZ;
  const z1 = cz + widZ;
  for (const lx of [x0 + 2, x1 - 2]) {
    for (const lz of [z0 + 1, z1 - 1]) {
      g.box(lx, y + 1, lz, lx + 1, y + 11, lz + 1, m.timber);
    }
  }
  g.box(x0, y + 11, z0, x1, y + 12, z1, m.plank);
  // Tableware & glowing table lamp
  g.box(cx - 4, y + 13, cz - 2, cx + 1, y + 13, cz + 2, 0xeadab8);
  lathe(g, cx + Math.min(lenX - 3, 5), cz, [[y + 13, 2], [y + 16, 1], [y + 18, 2]], 0xffcc66, MAT_LAMP);

  // Paired chairs with backrests
  for (const s of [-1, 1]) {
    const sz = cz + s * (widZ + 4);
    const backZ = cz + s * (widZ + 6);
    for (const ox of [-Math.max(3, Math.floor(lenX * 0.5)), Math.max(3, Math.floor(lenX * 0.5))]) {
      if (lenX < 8 && ox > 0) continue;
      const chairX = lenX < 8 ? cx : cx + ox;
      g.box(chairX - 3, y + 1, Math.min(sz - 1, backZ), chairX - 2, y + 7, Math.max(sz + 1, backZ), m.timber);
      g.box(chairX + 2, y + 1, Math.min(sz - 1, backZ), chairX + 3, y + 7, Math.max(sz + 1, backZ), m.timber);
      g.box(chairX - 3, y + 7, Math.min(sz - 2, backZ), chairX + 3, y + 8, Math.max(sz + 2, backZ), m.plank);
      g.box(chairX - 3, y + 9, backZ, chairX + 3, y + 15, backZ, m.timber);
    }
  }
}

function stampBedSuite(g, x0, y, z0, m, canopy = false) {
  const x1 = x0 + 22;
  const z1 = z0 + 30;
  g.box(x0 - 3, y, z0 - 3, x1 + 3, y, z1 + 3, m.silkB);
  // 4 corner bedposts + headboard + footboard
  for (const px of [x0, x1 - 1]) {
    for (const pz of [z0, z1 - 1]) {
      g.box(px, y + 1, pz, px + 1, y + (canopy ? 29 : 14), pz + 1, m.timber);
    }
  }
  g.box(x0, y + 4, z0, x1, y + 6, z1, m.timber);
  g.box(x0, y + 7, z0, x1, y + 17, z0 + 2, m.plank);
  g.box(x0, y + 7, z1 - 1, x1, y + 12, z1, m.plank);
  // Mattress, quilt & pillows
  g.box(x0 + 2, y + 7, z0 + 3, x1 - 2, y + 10, z1 - 2, 0xf0e7d5);
  g.box(x0 + 2, y + 10, z0 + 10, x1 - 2, y + 11, z1 - 2, m.silkA);
  g.box(x0 + 4, y + 11, z0 + 4, x0 + 10, y + 12, z0 + 8, 0xfaf5ea);
  g.box(x1 - 10, y + 11, z0 + 4, x1 - 4, y + 12, z0 + 8, 0xfaf5ea);
  if (canopy) {
    g.box(x0, y + 28, z0, x1, y + 30, z1, m.timber);
    g.box(x0 + 1, y + 27, z0 + 1, x1 - 1, y + 28, z1 - 1, m.silkA);
  }
  // Bedside nightstand & lamp
  g.box(x1 + 3, y + 1, z0 + 2, x1 + 10, y + 10, z0 + 9, m.plank);
  lathe(g, x1 + 6, z0 + 5, [[y + 11, 2], [y + 14, 1], [y + 16, 2]], 0xffcf70, MAT_LAMP);
}

function stampBookshelfUnit(g, x0, y, z0, lenX, alongZ, m, rows = 4) {
  const shelfColors = [0x8e332e, 0x2f5a6e, 0x4b6b3c, 0xb88635, 0x61405c, 0xc7b28a];
  if (!alongZ) {
    const x1 = x0 + lenX;
    const z1 = z0 + 5;
    g.box(x0, y + 1, z0, x1, y + rows * 7 + 3, z0 + 1, m.timber);
    g.box(x0, y + 1, z0, x0 + 1, y + rows * 7 + 3, z1, m.timber);
    g.box(x1 - 1, y + 1, z0, x1, y + rows * 7 + 3, z1, m.timber);
    for (let r = 0; r <= rows; r += 1) {
      const sy = y + 1 + r * 7;
      g.box(x0, sy, z0, x1, sy + 1, z1, m.plank);
      if (r < rows) {
        for (let bx = x0 + 2; bx <= x1 - 3; bx += 2) {
          const bh = 4 + ((bx + r) % 2);
          const col = shelfColors[(bx / 2 + r) % shelfColors.length];
          g.box(bx, sy + 2, z0 + 2, bx + 1, sy + 1 + bh, z1 - 1, col);
        }
      }
    }
  } else {
    const x1 = x0 + 5;
    const z1 = z0 + lenX;
    g.box(x0, y + 1, z0, x0 + 1, y + rows * 7 + 3, z1, m.timber);
    g.box(x0, y + 1, z0, x1, y + rows * 7 + 3, z0 + 1, m.timber);
    g.box(x0, y + 1, z1 - 1, x1, y + rows * 7 + 3, z1, m.timber);
    for (let r = 0; r <= rows; r += 1) {
      const sy = y + 1 + r * 7;
      g.box(x0, sy, z0, x1, sy + 1, z1, m.plank);
      if (r < rows) {
        for (let bz = z0 + 2; bz <= z1 - 3; bz += 2) {
          const bh = 4 + ((bz + r) % 2);
          const col = shelfColors[(bz / 2 + r) % shelfColors.length];
          g.box(x0 + 2, sy + 2, bz, x1 - 1, sy + 1 + bh, bz + 1, col);
        }
      }
    }
  }
}

function stampBarrelRack(g, x0, y, z0, countX, m) {
  g.box(x0, y + 1, z0, x0 + countX * 11, y + 3, z0 + 10, m.timber);
  for (let i = 0; i < countX; i += 1) {
    const cx = x0 + 5 + i * 11;
    g.ellipsoid(cx, y + 8, z0 + 5, 4, 5, 6, m.plank);
    g.box(cx - 4, y + 8, z0 + 2, cx + 4, y + 8, z0 + 3, m.iron, MAT_METAL);
    g.box(cx - 4, y + 8, z0 + 7, cx + 4, y + 8, z0 + 8, m.iron, MAT_METAL);
    g.set(cx, y + 7, z0 + 11, m.brass, MAT_METAL);
  }
}

function stampMasonryHearth(g, cx, cWall, topRoofY, floorY, m, wide = false) {
  const hw = wide ? 14 : 10;
  const zBack = cWall + 4;
  g.box(cx - hw - 3, GRADE, zBack, cx + hw + 3, GRADE, zBack + 16, m.cobble);
  g.box(cx - hw, GRADE, cWall + 1, cx + hw, floorY - 1, zBack + 11, m.brick);
  g.clearBox(cx - hw + 4, GRADE + 2, zBack + 3, cx + hw - 4, GRADE + 16, zBack + 11);
  // Glowing embers, charred logs & iron cauldron/spit
  g.box(cx - hw + 5, GRADE + 2, zBack + 4, cx + hw - 5, GRADE + 4, zBack + 9, 0xff5a1f, MAT_LAMP);
  g.box(cx - hw + 6, GRADE + 4, zBack + 5, cx + hw - 6, GRADE + 5, zBack + 8, 0xffb347, MAT_LAMP);
  g.box(cx - hw + 4, GRADE + 12, zBack + 6, cx + hw - 4, GRADE + 12, zBack + 7, m.iron, MAT_METAL);
  g.ellipsoid(cx, GRADE + 8, zBack + 6, 3, 3, 3, m.iron, MAT_METAL);
  // Carved timber mantelpiece on 1F
  g.box(cx - hw - 2, GRADE + 18, zBack + 2, cx + hw + 2, GRADE + 20, zBack + 13, m.timber);
  lathe(g, cx - hw + 2, zBack + 11, [[GRADE + 21, 2], [GRADE + 25, 1], [GRADE + 27, 2]], m.brass, MAT_METAL);
  lathe(g, cx + hw - 2, zBack + 11, [[GRADE + 21, 2], [GRADE + 25, 1], [GRADE + 27, 2]], m.brass, MAT_METAL);
  // Upper flue through 2F & roof chimney stack
  const flueW = wide ? 9 : 7;
  g.box(cx - flueW, floorY, cWall + 1, cx + flueW, topRoofY + 14, zBack + 7, m.brick);
  g.box(cx - flueW - 2, topRoofY + 13, cWall - 1, cx + flueW + 2, topRoofY + 15, zBack + 9, m.quoin);
  if (wide) {
    for (const ox of [-4, 4]) {
      g.box(cx + ox - 2, topRoofY + 16, cWall + 2, cx + ox + 2, topRoofY + 19, zBack + 6, m.roofAlt);
      g.box(cx + ox - 1, topRoofY + 18, cWall + 3, cx + ox + 1, topRoofY + 19, zBack + 5, 0xff6e2e, MAT_LAMP);
    }
  } else {
    g.box(cx - 2, topRoofY + 16, cWall + 2, cx + 2, topRoofY + 19, zBack + 6, m.roofAlt);
    g.box(cx - 1, topRoofY + 18, cWall + 3, cx + 1, topRoofY + 19, zBack + 5, 0xff6e2e, MAT_LAMP);
  }
}

function stampDormerZ(g, cx, plate, zEdge, side, m) {
  const zIn = zEdge - side * 12;
  const zOut = zEdge + side * 2;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  g.box(cx - 9, plate + 2, za, cx + 9, plate + 16, zb, m.wall);
  g.box(cx - 9, plate + 2, zOut, cx - 8, plate + 16, zOut, m.timber);
  g.box(cx + 8, plate + 2, zOut, cx + 9, plate + 16, zOut, m.timber);
  g.box(cx - 5, plate + 5, zOut, cx + 5, plate + 13, zOut, 0xffd07a, MAT_GLASS);
  g.box(cx, plate + 5, zOut, cx, plate + 13, zOut, m.timber);
  g.box(cx - 5, plate + 9, zOut, cx + 5, plate + 9, zOut, m.timber);
  for (let r = 0; r <= 7; r += 1) {
    g.box(cx - 11 + r, plate + 16 + r, za - 1, cx + 11 - r, plate + 17 + r, zb + 2, m.roof);
  }
}

/**
 * Builds the validated two-story walkable architectural shell, 1F/2F structural floors,
 * full-flight staircase, recessed casement windows, front porch & double-leaf doors,
 * interior room partitions, and roof lock seams.
 */
function buildTwoStoryCore(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    mid = Math.floor((a + b) / 2),
    treads = 16,
    plate = 98,
    rise = 34,
    hip = false,
    kick = 0,
    sag = 0,
    over = 7,
    stairOnEast = false,
  } = plan;

  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = opts.stairWidth || 18;
  const floor = GRADE + treads * stairRise - 1; // 51 (3.00m) for 16 treads, 57 (3.375m) for 18 treads
  const upperMeters = (treads * stairRise) * VS;
  const doorHalf = 15; // clear half-span 15 => 31 cells (1.9375m), declared 30/16 = 1.875m
  const doorTopY = GRADE + 44; // 45 clear cells = 2.8125m (y = 4..48, below 2F floor=51)

  // 1. Stepped stone foundation plinth & front porch apron (y = 0..3)
  g.box(a - 4, 0, c - 4, b + 4, GRADE - 1, d + 4, m.plinth);
  g.box(mid - 26, 0, d, mid + 26, GRADE - 1, d + 16, m.cobble);
  // 1F interior hardwood floor (y = 3)
  g.box(a + 5, GRADE - 1, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  // 2. 5-cell thick masonry & plaster/half-timber exterior walls (y = 4..plate)
  const buildWallShell = (x0, z0, x1, z1) => {
    g.box(x0, GRADE, z0, x1, GRADE + 16, z1, m.wainscot);
    g.box(x0, GRADE + 17, z0, x1, plate, z1, m.wall);
  };
  buildWallShell(a, c, b, c + 4);
  buildWallShell(a, d - 4, b, d);
  buildWallShell(a, c, a + 4, d);
  buildWallShell(b - 4, c, b, d);

  // Projecting ashlar water-table molding & 1F/2F carved belt-course beam
  g.box(a - 1, GRADE + 16, c - 1, b + 1, GRADE + 17, c, m.quoin);
  g.box(a - 1, GRADE + 16, d, b + 1, GRADE + 17, d + 1, m.quoin);
  g.box(a - 1, GRADE + 16, c - 1, a, GRADE + 17, d + 1, m.quoin);
  g.box(b, GRADE + 16, c - 1, b + 1, GRADE + 17, d + 1, m.quoin);

  g.box(a - 1, floor - 2, c - 1, b + 1, floor + 1, c, m.timber);
  g.box(a - 1, floor - 2, d, b + 1, floor + 1, d + 1, m.timber);
  g.box(a - 1, floor - 2, c - 1, a, floor + 1, d + 1, m.timber);
  g.box(b, floor - 2, c - 1, b + 1, floor + 1, d + 1, m.timber);

  // Alternating corner quoins on all 4 exterior corners
  for (let y = GRADE; y <= plate - 3; y += 5) {
    const longQ = Math.floor((y - GRADE) / 5) % 2 === 0 ? 8 : 5;
    for (const [cx, sx] of [[a, 1], [b, -1]]) {
      for (const [cz, sz] of [[c, 1], [d, -1]]) {
        g.box(
          Math.min(cx, cx + sx * longQ),
          y,
          Math.min(cz - sz, cz + sz * 4),
          Math.max(cx, cx + sx * longQ),
          Math.min(plate - 3, y + 3),
          Math.max(cz - sz, cz + sz * 4),
          m.quoin
        );
        g.box(
          Math.min(cx - sx, cx + sx * 4),
          y,
          Math.min(cz, cz + sz * longQ),
          Math.max(cx - sx, cx + sx * 4),
          Math.min(plate - 3, y + 3),
          Math.max(cz, cz + sz * longQ),
          m.quoin
        );
      }
    }
  }

  // Half-timber / pilaster bay posts along front, back & side walls
  const bayStep = opts.bayStep || 20;
  for (let x = a + bayStep; x <= b - bayStep; x += bayStep) {
    if (Math.abs(x - mid) >= 20) {
      g.box(x - 1, GRADE + 17, d - 1, x + 1, plate - 3, d + 1, m.timber);
    }
    g.box(x - 1, GRADE + 17, c - 1, x + 1, plate - 3, c + 1, m.timber);
  }
  for (let z = c + bayStep; z <= d - bayStep; z += bayStep) {
    if (!opts.skipWestPosts) g.box(a - 1, GRADE + 17, z - 1, a + 1, plate - 3, z + 1, m.timber);
    if (!opts.skipEastPosts) g.box(b - 1, GRADE + 17, z - 1, b + 1, plate - 3, z + 1, m.timber);
  }

  // Diagonal half-timber corner braces on 2F facade
  strand(g, [[a + 6, floor + 3, d], [a + 18, floor + 18, d]], m.timber, 1);
  strand(g, [[b - 6, floor + 3, d], [b - 18, floor + 18, d]], m.timber, 1);
  strand(g, [[a + 6, floor + 3, c], [a + 18, floor + 18, c]], m.timber, 1);
  strand(g, [[b - 6, floor + 3, c], [b - 18, floor + 18, c]], m.timber, 1);

  // 3. Exposed 1F ceiling joists & 2F plank slab
  for (let x = a + 8; x <= b - 8; x += 11) {
    if (Math.abs(x - mid) <= doorHalf + 3) {
      g.box(x, floor - 2, c + 5, x + 2, floor - 1, d - 10, m.timber);
    } else {
      g.box(x, floor - 2, c + 5, x + 2, floor - 1, d - 5, m.timber);
    }
  }
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // 4. Full-flight timber staircase with stringers, balusters & guaranteed 2.0m+ headroom
  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = opts.stairStartZ || d - 16;
  const stairEndZ = sz - treads * stairRun;
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  // Carve stairwell opening in 2F slab
  g.clearBox(sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);

  // Solid under-stair wainscot & storage closet grounding upper treads firmly to 1F floor
  const midStairZ = sz - Math.floor(treads * 0.5) * stairRun;
  g.box(sx, GRADE, stairEndZ, sx + 1, GRADE + Math.floor(treads * 0.65) * stairRise, midStairZ, m.timber);
  g.box(
    sx + stairWidth - 2,
    GRADE,
    stairEndZ,
    sx + stairWidth - 1,
    GRADE + Math.floor(treads * 0.65) * stairRise,
    midStairZ,
    m.timber
  );
  g.box(sx, GRADE, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);

  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
    g.box(sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    // Stringer trim & balusters strictly on outer rails (j = 0..1 and j = width-2..width-1)
    g.box(sx, botY, tz - stairRun, sx + 1, ty + 1, tz, m.timber);
    g.box(sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 1, tz, m.timber);
    if (i % 2 === 0) {
      g.box(sx, ty + 1, tz - 2, sx, ty + 12, tz - 1, m.timber);
      g.box(sx + stairWidth - 1, ty + 1, tz - 2, sx + stairWidth - 1, ty + 12, tz - 1, m.timber);
    }
  }
  // Sloped handrails & newel posts
  g.box(sx, GRADE, sz - 1, sx + 1, GRADE + 16, sz + 1, m.timber);
  g.box(sx + stairWidth - 2, GRADE, sz - 1, sx + stairWidth - 1, GRADE + 16, sz + 1, m.timber);
  strand(g, [[sx, GRADE + 14, sz], [sx, floor + 13, stairEndZ]], m.timber);
  strand(g, [[sx + stairWidth - 1, GRADE + 14, sz], [sx + stairWidth - 1, floor + 13, stairEndZ]], m.timber);

  // 2F stairwell safety railing along inner & front edges of opening
  const innerRailX = stairOnEast ? sx - 1 : sx + stairWidth;
  g.box(innerRailX, floor + 1, stairEndZ, innerRailX, floor + 13, sz + 2, m.timber);
  g.box(
    Math.min(sx, innerRailX),
    floor + 1,
    sz + 2,
    Math.max(sx + stairWidth - 1, innerRailX),
    floor + 13,
    sz + 2,
    m.timber
  );

  // 5. Recessed casement windows on front, back, west & east walls (strictly below plate - 4)
  const frontWinXs = opts.frontWinXs || [a + 28, b - 28];
  const upperFrontWinXs = opts.upperFrontWinXs || [a + 28, mid, b - 28];
  const backWinXs = opts.backWinXs || [a + 28, b - 28];
  const sideWinZs = opts.sideWinZs || [c + 34, d - 34];

  const y1Win = GRADE + 14;
  const y2Win = floor + 10; // top ~ floor + 29 <= 86 < plate - 4

  for (const wx of frontWinXs) {
    if (Math.abs(wx - mid) < 28) continue;
    windowBay(g, wx, y1Win, d, m.timber, m.shutter, 1);
    stampFlowerboxZ(g, wx, y1Win - 4, d, 1, m, false);
  }
  for (const wx of upperFrontWinXs) {
    windowBay(g, wx, y2Win, d, m.timber, m.shutter, 1);
    if (wx !== mid || !opts.skipMidUpperFlowerbox) {
      stampFlowerboxZ(g, wx, y2Win - 4, d, 1, m, true);
    }
  }
  for (const wx of backWinXs) {
    if (opts.hearthX && Math.abs(wx - opts.hearthX) < 22) continue;
    windowBay(g, wx, y1Win, c, m.timber, m.shutter, -1);
    windowBay(g, wx, y2Win, c, m.timber, m.shutter, -1);
  }
  for (const wz of sideWinZs) {
    if (!opts.skipWestWindows) {
      if (stairOnEast) windowBayX(g, a, y1Win, wz, m.timber, m.shutter, -1);
      windowBayX(g, a, y2Win, wz, m.timber, m.shutter, -1);
    }
    if (!opts.skipEastWindows) {
      if (!stairOnEast) windowBayX(g, b, y1Win, wz, m.timber, m.shutter, 1);
      windowBayX(g, b, y2Win, wz, m.timber, m.shutter, 1);
    }
  }

  // 6. Eave rafters & roof lock seams over [a..b] x [c..d]
  for (let x = a; x <= b; x += 12) {
    g.box(x, plate - 3, c - 6, x + 2, plate, d + 6, m.timber);
    strand(g, [[x + 1, plate - 11, d], [x + 1, plate - 2, d + 5]], m.timber, 1);
    strand(g, [[x + 1, plate - 11, c], [x + 1, plate - 2, c - 5]], m.timber, 1);
  }

  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: m.roof,
    wall: m.wall,
    over,
  });

  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    const ridgeTop = plate + 2 + rise;
    g.box(a - over, ridgeTop - 1, cz - 1, b + over, ridgeTop + 2, cz + 1, m.timber);
  }
  if (opts.dormers !== false) {
    for (const dx of opts.dormerXs || [a + 34, b - 34]) {
      if (dx > a + 18 && dx < b - 18) stampDormerZ(g, dx, plate, d, 1, m);
    }
  }

  // 7. Interior partition wall with arched walk-through doorway on 1F & 2F
  const partX = stairOnEast ? mid - 24 : mid + 24;
  if (!opts.skipPartition && partX > a + 34 && partX < b - 34) {
    // 1F partition from c+5 to d-34 with arched doorway
    g.box(partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    g.box(partX, GRADE, c + 5, partX + 2, GRADE + 6, d - 34, m.timber);
    const archZ = Math.round((c + 5 + d - 34) * 0.5);
    g.clearBox(partX, GRADE, archZ - 11, partX + 2, GRADE + 36, archZ + 11);
    g.box(partX, GRADE + 37, archZ - 12, partX + 2, GRADE + 39, archZ + 12, m.timber);

    // 2F half-wall / partition framing upper chambers
    g.box(partX, floor + 1, c + 5, partX + 2, plate - 6, c + 52, m.wall);
    g.clearBox(partX, floor + 1, c + 22, partX + 2, floor + 35, c + 40);
    g.box(partX, floor + 36, c + 21, partX + 2, floor + 38, c + 41, m.timber);
  }

  // 8. Masonry hearth & chimney (unless overridden)
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 34 : b - 34);
  if (opts.withHearth !== false) {
    stampMasonryHearth(g, hearthX, c, plate + Math.round(rise * 0.7), floor, m, Boolean(opts.wideHearth));
  }

  // 9. Grand entrance portal, porch hood, open double-leaf oak doors, lanterns & guild signboard
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    g.box(jx0, GRADE, d - 5, jx1, doorTopY + 3, d + 2, m.quoin);
    // Porch posts outside door clearance
    const px = mid + s * (doorHalf + 7);
    g.box(px - 1, GRADE, d + 11, px + 1, doorTopY + 5, d + 13, m.timber);
    strand(g, [[px, doorTopY - 8, d + 12], [px, doorTopY + 4, d + 2]], m.timber, 1);
  }
  // Lintel & sloped tiled porch canopy (y >= doorTopY + 2)
  g.box(mid - doorHalf - 6, doorTopY + 1, d - 5, mid + doorHalf + 6, doorTopY + 4, d + 3, m.timber);
  for (let step = 0; step <= 13; step += 1) {
    const py = doorTopY + 7 - Math.floor(step / 3);
    g.box(mid - doorHalf - 9, py, d + 1 + step, mid + doorHalf + 9, py + 2, d + 1 + step, m.roofAlt);
  }

  // Inward-swung open double-leaf paneled oak doors (x = mid +/- 16, outside clear zone)
  for (const s of [-1, 1]) {
    const dx = mid + s * (doorHalf + 1);
    g.box(dx, GRADE, d - 18, dx + s, doorTopY - 2, d - 5, m.plank);
    relief(g, Math.min(dx, dx + s), GRADE + 3, d - 16, 1, 14, m.timber);
    relief(g, Math.min(dx, dx + s), GRADE + 21, d - 16, 1, 16, m.timber);
    g.box(dx, GRADE + 19, d - 15, dx + s, GRADE + 20, d - 14, m.brass, MAT_METAL);
  }

  // Entrance lanterns & hanging wrought-iron signboard
  stampWallLanternZ(g, mid - doorHalf - 7, GRADE + 26, d + 1, 1, m);
  stampWallLanternZ(g, mid + doorHalf + 7, GRADE + 26, d + 1, 1, m);

  const signX = mid + doorHalf + 11;
  g.box(signX, GRADE + 38, d + 1, signX + 1, GRADE + 39, d + 14, m.iron, MAT_METAL);
  strand(g, [[signX, GRADE + 44, d + 1], [signX, GRADE + 39, d + 12]], m.iron, 0, MAT_METAL);
  g.box(signX, GRADE + 27, d + 4, signX + 1, GRADE + 36, d + 13, m.plank);
  g.ellipsoid(signX + 1, GRADE + 32, d + 8, 1, 3, 3, m.brass, MAT_METAL);

  // Interior ceiling chandeliers
  stampChandelier(g, mid, floor - 2, Math.round((c + d) * 0.5), m, 9);
  stampChandelier(g, stairOnEast ? a + 36 : b - 36, plate - 1, Math.round((c + d) * 0.5), m, 10);

  return {
    floor,
    upperMeters,
    mid,
    doorHalf,
    doorTopY,
    stairs,
    stairEndZ,
    partX,
    hearthX,
  };
}

function finalizeMastercraftHouse(id, g, ctx, plan, core, metaSpec) {
  const { a, b, c, d, plate } = plan;
  const { floor, upperMeters, mid, doorHalf, doorTopY, stairs } = core;

  // Enforce strict door threshold & doorway clearance + stairwell headroom before meshing
  g.box(mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE - 1, d + 4, metaSpec.thresholdPaint);
  g.clearBox(mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  const interiorMeta = {
    floors: [0, upperMeters],
    rooms: metaSpec.rooms,
    stairwell: stairs,
    furnitureZones: metaSpec.furnitureZones,
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= GRADE * VS;
    }
  }
  h.bounds.min.y = -(GRADE * VS);
  h.bounds.max.y = +(h.bounds.max.y - GRADE * VS).toFixed(4);
  return h;
}

/* ============================================================================
 * 14 Bespoke V3 Mastercraft Architectural Builders
 * ========================================================================== */

// 1. Vineyard Estate Manor (complex): Chateau + East Grapevine Pergola + Winepress + Barrel Hall
function buildVineyardEstateManor(id, ctx) {
  const g = grid(250, 176, 184, VS);
  const m = makeMaterials({
    plinth: 0x57524c,
    wainscot: 0x7a7267,
    quoin: 0x8f8678,
    wall: 0xe4dac6,
    timber: 0x4c3423,
    plank: 0x88603c,
    floor1: 0x734e31,
    roof: 0x3d4b5c,
    shutter: 0x2f5848,
    brick: 0x844738,
    silkA: 0x8b2e39,
    silkB: 0xd8c39a,
  });
  const plan = { a: 16, b: 172, c: 22, d: 150, treads: 18, plate: 104, rise: 38, hip: true, kick: 5 };
  const core = buildTwoStoryCore(g, plan, m, {
    wideHearth: true,
    dormerXs: [54, 134],
  });

  // Side doorway from 1F wine cellar to east grapevine pergola terrace
  g.clearBox(plan.b - 5, GRADE, 86, plan.b + 2, GRADE + 35, 106);
  g.box(plan.b - 4, GRADE + 36, 84, plan.b + 1, GRADE + 38, 108, m.quoin);

  // East stone vineyard terrace, oak pergola arbor, trellised vines, grape clusters & screw winepress
  g.box(plan.b + 1, 0, 34, 240, GRADE - 1, 148, m.cobble);
  g.box(plan.b + 1, GRADE, 34, 240, GRADE + 5, 36, m.wainscot);
  g.box(238, GRADE, 34, 240, GRADE + 5, 148, m.wainscot);
  for (const px of [184, 210, 234]) {
    for (const pz of [42, 76, 110, 140]) {
      g.box(px, GRADE, pz, px + 3, GRADE + 36, pz + 3, m.timber);
      strand(g, [[px + 1, GRADE + 27, pz + 1], [px + 1, GRADE + 35, Math.min(144, pz + 8)]], m.timber, 1);
    }
    g.box(px, GRADE + 36, 38, px + 3, GRADE + 38, 144, m.timber);
  }
  for (let gz = 40; gz <= 144; gz += 9) {
    g.box(plan.b, GRADE + 39, gz, 238, GRADE + 40, gz + 1, m.plank);
  }
  // Lush vine canopy & hanging ruby grape clusters
  for (let vx = 186; vx <= 232; vx += 14) {
    for (let vz = 48; vz <= 136; vz += 18) {
      g.ellipsoid(vx, GRADE + 42, vz, 9, 3, 10, (vx + vz) % 4 === 0 ? m.foliageA : m.foliageB);
      g.ellipsoid(vx + 2, GRADE + 37, vz, 2, 3, 2, 0x6e2046);
    }
  }
  // Outdoor banded oak screw winepress on stone basin
  g.box(198, GRADE, 60, 220, GRADE + 4, 82, m.quoin);
  lathe(g, 209, 71, [[GRADE + 5, 8], [GRADE + 17, 8]], m.plank);
  lathe(g, 209, 71, [[GRADE + 8, 8.4], [GRADE + 9, 8.4]], m.iron, MAT_METAL);
  lathe(g, 209, 71, [[GRADE + 14, 8.4], [GRADE + 15, 8.4]], m.iron, MAT_METAL);
  g.box(208, GRADE + 18, 70, 210, GRADE + 30, 72, m.iron, MAT_METAL);
  g.box(201, GRADE + 27, 70, 217, GRADE + 28, 72, m.timber);

  // 1F Interior: Vintner aging barrel racks, tasting counter & manor dining table
  stampBarrelRack(g, core.partX + 6, GRADE, 32, 3, m);
  g.box(core.partX + 8, GRADE + 1, 70, plan.b - 10, GRADE + 14, 78, m.plank);
  g.box(core.partX + 7, GRADE + 15, 69, plan.b - 9, GRADE + 16, 79, m.timber);
  for (let bx = core.partX + 12; bx <= plan.b - 14; bx += 6) {
    lathe(g, bx, 74, [[GRADE + 17, 1.5], [GRADE + 21, 1.5], [GRADE + 23, 0.8]], 0x355e3b);
  }
  stampTableAndChairs(g, plan.a + 54, GRADE, 74, 14, 8, m, true);

  // 2F Interior: Estate lord canopy bedchamber & vintner ledger study
  stampBedSuite(g, core.partX + 8, core.floor, 32, m, true);
  stampBookshelfUnit(g, plan.a + 36, core.floor, plan.c + 6, 36, false, m, 4);
  stampTableAndChairs(g, plan.a + 56, core.floor, 92, 12, 7, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['vintner_barrel_cellar_hall', 'manor_hearth_dining_room', 'patrician_vineyard_suite'],
    furnitureZones: [
      { floor: 0, x: core.partX + 20, z: 48, tag: 'wine_barrel_cellar' },
      { floor: 0, x: plan.a + 54, z: 74, tag: 'manor_dining_hall' },
      { floor: 1, x: core.partX + 19, z: 47, tag: 'lord_canopy_bedchamber' },
    ],
  });
}

// 2. Whitebirch Spring Villa (building): Pale Birch Timber + West 3-Tier Hot Spring + 2F Veranda
function buildWhitebirchSpringVilla(id, ctx) {
  const g = grid(214, 162, 180, VS);
  const m = makeMaterials({
    plinth: 0x5c6468,
    wainscot: 0x768085,
    quoin: 0x8e989c,
    wall: 0xebe6db,
    timber: 0xa89b86,
    plank: 0xc8b493,
    floor1: 0xa68963,
    roof: 0x355c4d,
    shutter: 0x3f6e5c,
    brick: 0x757d82,
    silkA: 0x3c7563,
    silkB: 0xe6dec8,
  });
  const plan = {
    a: 48,
    b: 196,
    c: 22,
    d: 142,
    treads: 16,
    plate: 98,
    rise: 36,
    hip: false,
    kick: 6,
    stairOnEast: true,
  };
  const core = buildTwoStoryCore(g, plan, m, {
    skipMidUpperFlowerbox: true,
    dormerXs: [84, 160],
  });

  // 2F Cantilevered white-birch front floral veranda & upper French doorway
  g.clearBox(core.mid - 10, core.floor + 1, plan.d - 5, core.mid + 10, core.floor + 36, plan.d + 2);
  g.box(plan.a + 14, core.floor - 1, plan.d + 1, core.mid - 20, core.floor + 1, plan.d + 16, m.plank);
  g.box(core.mid + 20, core.floor - 1, plan.d + 1, plan.b - 14, core.floor + 1, plan.d + 16, m.plank);
  g.box(core.mid - 20, core.floor - 1, plan.d + 14, core.mid + 20, core.floor + 1, plan.d + 18, m.plank);
  for (const vx of [plan.a + 16, core.mid - 22, core.mid + 22, plan.b - 16]) {
    g.box(vx - 1, GRADE, plan.d + 14, vx + 1, core.floor, plan.d + 16, m.timber);
    strand(g, [[vx, core.floor - 12, plan.d + 15], [vx, core.floor - 2, plan.d + 3]], m.timber, 1);
  }
  for (let bx = plan.a + 15; bx <= plan.b - 15; bx += 5) {
    const zRail = Math.abs(bx - core.mid) <= 20 ? plan.d + 18 : plan.d + 16;
    g.box(bx, core.floor + 2, zRail, bx + 1, core.floor + 14, zRail, m.timber);
  }
  g.box(plan.a + 14, core.floor + 14, plan.d + 16, core.mid - 20, core.floor + 15, plan.d + 17, m.timber);
  g.box(core.mid + 20, core.floor + 14, plan.d + 16, plan.b - 14, core.floor + 15, plan.d + 17, m.timber);
  g.box(core.mid - 20, core.floor + 14, plan.d + 18, core.mid + 20, core.floor + 15, plan.d + 19, m.timber);

  // West 3-tier stepped river-stone mountain hot-spring cascade & bamboo spout
  g.box(10, 0, 28, plan.a - 1, GRADE - 1, 136, m.plinth);
  const pools = [
    { z0: 30, z1: 62, h: 16 },
    { z0: 63, z1: 98, h: 11 },
    { z0: 99, z1: 134, h: 7 },
  ];
  for (const p of pools) {
    g.box(12, GRADE, p.z0, plan.a - 1, GRADE + p.h, p.z1, m.wainscot);
    g.box(16, GRADE + 2, p.z0 + 4, plan.a - 5, GRADE + p.h - 1, p.z1 - 4, paint('glaze', 0x58c4d8), MAT_GLASS);
    g.box(22, GRADE + p.h - 1, p.z1 - 3, 34, GRADE + p.h, p.z1, 0x8be4f0, MAT_GLASS);
  }
  // Bamboo spring spout feeding upper pool
  g.box(26, GRADE + 16, 28, 29, GRADE + 26, 31, 0x6b8e4e);
  g.box(27, GRADE + 23, 31, 28, GRADE + 24, 38, 0x6b8e4e);
  g.box(27, GRADE + 16, 37, 28, GRADE + 22, 38, 0x8be4f0, MAT_GLASS);

  // 1F Interior: Birch tea lounge, low tea table with cushions & apothecary herb cabinet
  stampTableAndChairs(g, plan.a + 42, GRADE, 86, 12, 7, m, true);
  stampBookshelfUnit(g, core.partX + 6, GRADE, plan.c + 6, 30, false, m, 4);
  g.box(core.partX + 10, GRADE + 1, 74, core.partX + 34, GRADE + 12, 84, m.plank);
  lathe(g, core.partX + 20, 79, [[GRADE + 13, 3], [GRADE + 18, 4], [GRADE + 21, 1.5]], m.copper, MAT_METAL);

  // 2F Interior: Birch master bedroom & woodland writing desk
  stampBedSuite(g, plan.a + 12, core.floor, 34, m, false);
  stampTableAndChairs(g, core.partX + 26, core.floor, 74, 10, 6, m, true);
  stampBookshelfUnit(g, plan.a + 12, core.floor, 96, 26, true, m, 3);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['birch_spring_tea_salon', 'herbal_infusion_parlor', 'veranda_canopy_bedroom'],
    furnitureZones: [
      { floor: 0, x: plan.a + 42, z: 86, tag: 'birch_tea_lounge' },
      { floor: 0, x: core.partX + 22, z: 79, tag: 'spring_kettle_counter' },
      { floor: 1, x: plan.a + 23, z: 49, tag: 'birch_master_bed' },
    ],
  });
}

// 3. Highland Hearth Manor (building): Granite Manor + Twin-Flue Chimney Buttress + Woodshed Lean-To
function buildHighlandHearthManor(id, ctx) {
  const g = grid(224, 184, 180, VS);
  const m = makeMaterials({
    plinth: 0x454950,
    wainscot: 0x5c626b,
    quoin: 0x767d88,
    wallKind: 'ashlar',
    wall: 0x9aa0a8,
    timber: 0x3f2b1d,
    plank: 0x785336,
    floor1: 0x63432b,
    roof: 0x353e4a,
    shutter: 0x5c3c28,
    brick: 0x7d3f32,
    silkA: 0x96452c,
    silkB: 0xc9a063,
  });
  const plan = { a: 36, b: 188, c: 22, d: 150, treads: 18, plate: 106, rise: 44, hip: false, sag: 4 };
  const core = buildTwoStoryCore(g, plan, m, {
    withHearth: false,
    skipEastWindows: true,
    dormerXs: [74, 150],
  });

  // Massive East Twin-Flue Highland Granite & Kiln-Brick Chimney Buttress piercing 1F & 2F
  const cz = 84;
  g.box(plan.b + 1, 0, cz - 24, 214, GRADE - 1, cz + 24, m.plinth);
  g.box(plan.b - 6, GRADE, cz - 20, 212, GRADE + 48, cz + 20, m.quoin);
  g.box(plan.b - 4, GRADE + 49, cz - 16, 208, plan.plate + 36, cz + 16, m.brick);
  g.box(plan.b - 5, plan.plate + 36, cz - 18, 210, plan.plate + 39, cz + 18, m.quoin);
  for (const dz of [-8, 8]) {
    g.box(plan.b + 2, plan.plate + 40, cz + dz - 4, 204, plan.plate + 48, cz + dz + 4, m.brick);
    g.box(plan.b + 4, plan.plate + 47, cz + dz - 2, 202, plan.plate + 49, cz + dz + 2, 0xff6e28, MAT_LAMP);
  }
  // Interior roaring twin-arch spit-roast hearth on east wall of 1F
  g.clearBox(plan.b - 10, GRADE + 2, cz - 13, plan.b + 2, GRADE + 22, cz + 13);
  g.box(plan.b - 2, GRADE + 2, cz - 11, plan.b + 3, GRADE + 5, cz + 11, 0xff551a, MAT_LAMP);
  g.box(plan.b - 6, GRADE + 12, cz - 12, plan.b - 5, GRADE + 12, cz + 12, m.iron, MAT_METAL);
  g.ellipsoid(plan.b - 5, GRADE + 12, cz, 3, 4, 7, 0x9e542c);
  g.box(plan.b - 11, GRADE + 23, cz - 16, plan.b - 4, GRADE + 26, cz + 16, m.timber);

  // West Snow-Shielded Split-Log Firewood Lean-To Shed
  g.box(10, 0, 40, plan.a - 1, GRADE - 1, 132, m.plinth);
  for (const pz of [44, 86, 128]) {
    g.box(12, GRADE, pz, 15, GRADE + 30, pz + 3, m.timber);
  }
  for (let s = 0; s <= 24; s += 1) {
    g.box(10 + s, GRADE + 30 + Math.floor(s * 0.6), 38, 12 + s, GRADE + 32 + Math.floor(s * 0.6), 134, m.roof);
  }
  const endgrain = paint('endgrain', 0xc4874b);
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const lx = 16 + col * 5;
      const ly = GRADE + row * 4;
      g.box(lx, ly, 48, lx + 3, ly + 3, 122, m.plank);
      g.box(lx, ly, 123, lx + 3, ly + 3, 123, endgrain);
    }
  }

  // 1F Interior: Highland feast trestle table, benches & warden shield display
  stampTableAndChairs(g, core.partX + 26, GRADE, 84, 13, 16, m, true);
  stampBarrelRack(g, plan.a + 32, GRADE, 32, 2, m);
  g.ellipsoid(core.partX + 26, GRADE + 32, plan.c + 6, 8, 8, 1, m.iron, MAT_METAL);
  g.ellipsoid(core.partX + 26, GRADE + 32, plan.c + 7, 3, 3, 1, m.brass, MAT_METAL);

  // 2F Interior: Warden fur/wool bedchamber, war-map table & chest
  stampBedSuite(g, core.partX + 10, core.floor, 32, m, true);
  stampTableAndChairs(g, plan.a + 48, core.floor, 88, 14, 8, m, true);
  g.box(core.partX + 12, core.floor + 1, 108, core.partX + 34, core.floor + 11, 120, m.plank);
  g.box(core.partX + 12, core.floor + 7, 108, core.partX + 34, core.floor + 8, 120, m.iron, MAT_METAL);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['highland_spit_hearth_hall', 'cordwood_cellar_pantry', 'warden_wool_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 26, z: 84, tag: 'feast_trestle_table' },
      { floor: 0, x: plan.b - 6, z: cz, tag: 'twin_flue_spit_hearth' },
      { floor: 1, x: core.partX + 21, z: 47, tag: 'warden_bedchamber' },
    ],
  });
}

// 4. Baycliff Belvedere Villa (building): Coastal Stucco + Azure Tile + Cliffside Belvedere Pavilion
function buildBaycliffBelvedereVilla(id, ctx) {
  const g = grid(240, 166, 178, VS);
  const m = makeMaterials({
    plinth: 0x6b685f,
    wainscot: 0x8c8577,
    quoin: 0xa69d8b,
    wall: 0xf0e7d3,
    timber: 0x593d28,
    plank: 0x997049,
    floor1: 0x855f3d,
    roof: 0x246282,
    roofAlt: 0x1b4b63,
    shutter: 0x2a758f,
    brick: 0xb0583c,
    silkA: 0x23688a,
    silkB: 0xe8c56b,
  });
  const plan = { a: 16, b: 164, c: 22, d: 146, treads: 16, plate: 100, rise: 30, hip: true, kick: 4 };
  const core = buildTwoStoryCore(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [52, 128],
  });

  // Passage from 1F parlor out to the East Limestone Cliffside Belvedere Sea-Viewing Pavilion
  g.clearBox(plan.b - 5, GRADE, 74, plan.b + 2, GRADE + 35, 96);

  // Arched limestone coastal cliff plinth & octagonal/colonnaded belvedere pavilion
  g.box(plan.b + 1, 0, 34, 228, GRADE + 8, 134, m.wainscot);
  g.clearBox(plan.b + 12, 0, 46, 228, GRADE + 4, 72);
  g.clearBox(plan.b + 12, 0, 96, 228, GRADE + 4, 122);
  g.box(plan.b + 1, GRADE + 8, 36, 226, GRADE + 9, 132, m.cobble);
  // Terracotta balustrade around sea-viewing terrace
  g.box(plan.b + 1, GRADE + 10, 36, 226, GRADE + 20, 38, m.brick);
  g.box(plan.b + 1, GRADE + 10, 130, 226, GRADE + 20, 132, m.brick);
  g.box(224, GRADE + 10, 36, 226, GRADE + 20, 132, m.brick);
  for (let z = 44; z <= 124; z += 8) {
    g.clearBox(224, GRADE + 12, z, 226, GRADE + 17, z + 4);
  }
  // 6 timber-and-limestone belvedere columns supporting conical azure cupola
  for (const [px, pz] of [[172, 42], [220, 42], [220, 84], [172, 126], [220, 126]]) {
    g.box(px - 2, GRADE + 10, pz - 2, px + 2, GRADE + 54, pz + 2, m.quoin);
  }
  lockRoof(g, {
    x0: plan.b + 2,
    x1: 224,
    z0: 40,
    z1: 128,
    plate: GRADE + 55,
    rise: 26,
    hip: true,
    kick: 5,
    cover: m.roof,
    wall: m.quoin,
    over: 5,
  });
  // Brass harbor telescope on tripod inside belvedere
  g.box(208, GRADE + 10, 83, 210, GRADE + 24, 85, m.timber);
  strand(g, [[204, GRADE + 24, 84], [216, GRADE + 27, 84]], m.brass, 1, MAT_METAL);

  // 1F Interior: Admiral maritime chart room (navigation table, brass globe, curio cabinet)
  stampTableAndChairs(g, core.partX + 24, GRADE, 84, 14, 9, m, true);
  lathe(g, core.partX + 18, 52, [[GRADE + 1, 4], [GRADE + 8, 2], [GRADE + 14, 6], [GRADE + 20, 1]], m.glaze);
  stampBookshelfUnit(g, plan.a + 32, GRADE, plan.c + 6, 32, false, m, 4);

  // 2F Interior: Sea-breeze patrician bedchamber & coastal loggia lounge
  stampBedSuite(g, core.partX + 10, core.floor, 32, m, true);
  stampTableAndChairs(g, plan.a + 44, core.floor, 88, 11, 7, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['maritime_chart_parlor', 'cliffside_belvedere_pavilion', 'admiral_seaview_suite'],
    furnitureZones: [
      { floor: 0, x: core.partX + 24, z: 84, tag: 'maritime_chart_table' },
      { floor: 0, x: 208, z: 84, tag: 'belvedere_spyglass' },
      { floor: 1, x: core.partX + 21, z: 47, tag: 'seaview_bedchamber' },
    ],
  });
}

// 5. Windmill Granary Estate (complex): Two-Story Granary Hall + Tall Stone Windmill Tower & 4 Sails
function buildWindmillGranaryEstate(id, ctx) {
  const g = grid(246, 216, 176, VS);
  const m = makeMaterials({
    plinth: 0x5c574f,
    wainscot: 0x7c7468,
    quoin: 0x948b7c,
    wall: 0xe6dcc6,
    timber: 0x4f3622,
    plank: 0x946b42,
    floor1: 0x7d5836,
    roof: 0xa64e34,
    roofAlt: 0x853c26,
    shutter: 0x3b5d4f,
    brick: 0x8a4836,
    silkA: 0xb85233,
    silkB: 0xf0d699,
  });
  const plan = { a: 14, b: 154, c: 26, d: 144, treads: 16, plate: 96, rise: 34, hip: false };
  const core = buildTwoStoryCore(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [48, 120],
  });

  // Granary gable sack-hoist boom & pulley above 2F front window
  g.box(core.mid - 1, plan.plate + 10, plan.d - 2, core.mid + 1, plan.plate + 13, plan.d + 14, m.timber);
  g.box(core.mid, plan.plate - 8, plan.d + 12, core.mid, plan.plate + 10, plan.d + 12, m.iron, MAT_METAL);

  // Covered grain-chute skybridge connecting 2F granary to East Stone Windmill Tower
  g.box(plan.b + 1, 0, 36, 234, GRADE - 1, 134, m.cobble);
  g.box(plan.b + 1, core.floor - 1, 68, 172, core.floor + 28, 92, m.plank);
  g.box(plan.b + 1, core.floor + 29, 66, 172, core.floor + 32, 94, m.roofAlt);
  for (const pz of [70, 88]) {
    g.box(160, GRADE, pz, 163, core.floor - 2, pz + 3, m.timber);
  }

  // Tall Chamfered Masonry Windmill Tower (x = 172..230, z = 50..108, rising to conical cap y=188)
  const tx0 = 172;
  const tx1 = 230;
  const tz0 = 50;
  const tz1 = 108;
  const tcx = 201;
  const tcz = 79;
  for (let y = GRADE; y <= 144; y += 1) {
    const inset = Math.floor((y - GRADE) / 36);
    const r = 28 - inset;
    for (let z = tz0 + inset; z <= tz1 - inset; z += 1) {
      for (let x = tx0 + inset; x <= tx1 - inset; x += 1) {
        const dx = Math.abs(x - tcx);
        const dz = Math.abs(z - tcz);
        if (dx + dz <= Math.round(r * 1.52)) {
          const outer = dx >= r - 3 || dz >= r - 3 || dx + dz >= Math.round(r * 1.52) - 3;
          if (outer || y === core.floor || y === 104) {
            g.set(x, y, z, (y < GRADE + 22 ? m.wainscot : m.wallAlt)(x, y, z));
          }
        }
      }
    }
  }
  // Conical timber-and-slate windmill cap (y = 145..182)
  for (let s = 0; s <= 36; s += 1) {
    const r = Math.max(2, Math.round(27 * (1 - s / 37)));
    g.ellipsoid(tcx, 145 + s, tcz, r, 1, r, s % 4 === 0 ? m.timber : m.roof);
  }

  // Horizontal oak rotor shaft projecting +Z from tower cap + 4 angled canvas lattice sails
  const axY = 140;
  const sailZ = 114;
  g.box(tcx - 2, axY - 2, 102, tcx + 2, axY + 2, sailZ + 2, m.timber);
  g.box(tcx - 1, axY - 1, sailZ + 3, tcx + 1, axY + 1, sailZ + 4, m.iron, MAT_METAL);
  // Vertical & horizontal oak sail spars (radius 58 voxels = 3.625m, axY-58=82..axY+58=198, tcx-58=143..255->cap 42=2.625m so tcx+42=243!)
  const sr = 42;
  g.box(tcx - 1, axY - sr, sailZ, tcx + 1, axY + sr, sailZ + 1, m.timber);
  g.box(tcx - sr, axY - 1, sailZ, tcx + sr, axY + 1, sailZ + 1, m.timber);
  // 4 lattice canvas sail blades via drape()
  drape(g, 11, 30, (u, v) => [tcx + 2 + u, axY + 8 + v, sailZ + Math.round(u * 0.25)], m.silkB);
  drape(g, 11, 30, (u, v) => [tcx - 2 - u, axY - 8 - v, sailZ + Math.round(u * 0.25)], m.silkB);
  drape(g, 30, 11, (u, v) => [tcx + 8 + u, axY - 2 - v, sailZ + Math.round(v * 0.25)], m.silkA);
  drape(g, 30, 11, (u, v) => [tcx - 8 - u, axY + 2 + v, sailZ + Math.round(v * 0.25)], m.silkA);

  // 1F Interior: Circular stone millstone & hopper, stacked grain sacks & weigh beam
  lathe(g, core.partX + 22, 64, [[GRADE + 1, 11], [GRADE + 7, 11]], m.wainscot);
  lathe(g, core.partX + 22, 64, [[GRADE + 8, 10], [GRADE + 13, 10]], m.quoin);
  g.box(core.partX + 20, GRADE + 14, 62, core.partX + 24, core.floor - 2, 66, m.timber);
  for (let i = 0; i < 4; i += 1) {
    g.ellipsoid(core.partX + 12 + (i % 2) * 10, GRADE + 5 + Math.floor(i / 2) * 6, 106, 5, 4, 6, 0xd8c398);
  }
  stampTableAndChairs(g, plan.a + 44, GRADE, 86, 11, 7, m, true);

  // 2F Interior: Timber grain storage bins & miller accounting desk
  for (const bz of [34, 58]) {
    g.box(core.partX + 8, core.floor + 1, bz, plan.b - 10, core.floor + 14, bz + 18, m.plank);
    g.box(core.partX + 10, core.floor + 12, bz + 2, plan.b - 12, core.floor + 15, bz + 16, 0xe8c766);
  }
  stampBedSuite(g, plan.a + 32, core.floor, 34, m, false);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['millstone_grinding_hall', 'windmill_gear_tower', 'granary_ledger_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 22, z: 64, tag: 'stone_quern_mill' },
      { floor: 0, x: core.partX + 16, z: 106, tag: 'flour_sack_pallets' },
      { floor: 1, x: core.partX + 20, z: 44, tag: 'grain_storage_bins' },
    ],
  });
}

// 6. Fountain Atrium Courtyard (complex): Patrician Hall + Cloistered Forecourt + 3-Tier Marble Fountain
function buildFountainAtriumCourtyard(id, ctx) {
  const g = grid(218, 168, 238, VS);
  const m = makeMaterials({
    plinth: 0x56595e,
    wainscot: 0x737880,
    quoin: 0x8f959e,
    wall: 0xebe4d5,
    timber: 0x4b3524,
    plank: 0x8c6440,
    floor1: 0x785436,
    roof: 0x435366,
    roofAlt: 0x33404f,
    shutter: 0x2f5f63,
    brick: 0x804b3e,
    silkA: 0x2f5f7a,
    silkB: 0xe6cf95,
  });
  const plan = { a: 20, b: 196, c: 14, d: 126, treads: 18, plate: 102, rise: 32, hip: true, kick: 4 };
  const core = buildTwoStoryCore(g, plan, m, {
    frontWinXs: [52, 164],
    upperFrontWinXs: [52, 108, 164],
    dormerXs: [60, 156],
  });

  // Paved Cloister Courtyard Atrium (z = 127..224), flanking West/East colonnades & South Arch Gatehouse
  g.box(20, 0, plan.d + 1, 196, GRADE - 1, 224, m.cobble);
  // Mosaic stone border inlaid in courtyard floor
  g.box(46, GRADE - 1, 140, 170, GRADE - 1, 210, m.quoin);
  g.box(52, GRADE - 1, 146, 164, GRADE - 1, 204, m.cobble);

  // West & East Cloister Arcade Galleries (x = 20..42 and x = 174..196, z = 127..216)
  for (const [wx0, wx1, archX] of [[20, 42, 40], [174, 196, 176]]) {
    const outerX = wx0 === 20 ? 20 : 193;
    g.box(outerX, GRADE, 127, outerX + 3, GRADE + 42, 216, m.wall);
    g.box(outerX, GRADE, 127, outerX + 3, GRADE + 14, 216, m.wainscot);
    for (let pz = 134; pz <= 214; pz += 20) {
      g.box(archX - 1, GRADE, pz - 1, archX + 1, GRADE + 38, pz + 1, m.quoin);
    }
    g.box(wx0, GRADE + 38, 127, wx1, GRADE + 42, 216, m.quoin);
    lockRoof(g, {
      x0: wx0,
      x1: wx1,
      z0: 127,
      z1: 216,
      plate: GRADE + 42,
      rise: 14,
      hip: true,
      cover: m.roof,
      wall: m.wall,
      over: 3,
    });
  }

  // South Courtyard Gatehouse Screen Wall with Grand Open Archway (z = 216..224, clear x = 90..126)
  g.box(20, GRADE, 216, 196, GRADE + 44, 224, m.wall);
  g.box(20, GRADE, 216, 196, GRADE + 14, 224, m.wainscot);
  g.clearBox(90, GRADE, 214, 126, GRADE + 38, 226);
  g.box(86, GRADE, 215, 89, GRADE + 42, 225, m.quoin);
  g.box(127, GRADE, 215, 130, GRADE + 42, 225, m.quoin);
  lockRoof(g, {
    x0: 20,
    x1: 196,
    z0: 216,
    z1: 224,
    plate: GRADE + 44,
    rise: 12,
    hip: true,
    cover: m.roofAlt,
    wall: m.quoin,
    over: 3,
  });

  // Central 3-Tier Octagonal Marble & Veinsilver Fountain at (108, 176) — 46 cells south of main door!
  const fx = 108;
  const fz = 176;
  lathe(g, fx, fz, [[GRADE, 18], [GRADE + 6, 18]], m.quoin);
  lathe(g, fx, fz, [[GRADE + 2, 15], [GRADE + 6, 15]], paint('glaze', 0x5cc4d8), MAT_GLASS);
  lathe(g, fx, fz, [[GRADE + 6, 5], [GRADE + 16, 4], [GRADE + 18, 10], [GRADE + 20, 10]], m.quoin);
  lathe(g, fx, fz, [[GRADE + 19, 8], [GRADE + 20, 8]], 0x76dcf0, MAT_GLASS);
  lathe(g, fx, fz, [[GRADE + 20, 2.5], [GRADE + 30, 1.5], [GRADE + 33, 3]], m.brass, MAT_METAL);
  g.ellipsoid(fx, GRADE + 35, fz, 2, 3, 2, 0xa8f4ff, MAT_LAMP);

  // Sculpted cypress planters at 4 corners of atrium
  for (const [cx, cz] of [[56, 148], [160, 148], [56, 202], [160, 202]]) {
    g.box(cx - 4, GRADE, cz - 4, cx + 4, GRADE + 5, cz + 4, m.quoin);
    lathe(g, cx, cz, [[GRADE + 6, 4], [GRADE + 18, 3], [GRADE + 28, 1]], m.foliageA);
  }

  // 1F & 2F Patrician Banquet Hall & Gallery Suites
  stampTableAndChairs(g, core.partX + 30, GRADE, 72, 18, 8, m, true);
  stampBookshelfUnit(g, plan.a + 34, GRADE, plan.c + 6, 38, false, m, 4);
  stampBedSuite(g, core.partX + 16, core.floor, 28, m, true);
  stampTableAndChairs(g, plan.a + 52, core.floor, 74, 14, 7, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['patrician_banquet_hall', 'cloister_fountain_atrium', 'gallery_courtyard_suite'],
    furnitureZones: [
      { floor: 0, x: fx, z: fz, tag: 'three_tier_atrium_fountain' },
      { floor: 0, x: core.partX + 30, z: 72, tag: 'patrician_banquet_table' },
      { floor: 1, x: core.partX + 27, z: 43, tag: 'noble_bedchamber' },
    ],
  });
}

// 7. Seaview Tavern Branch (building, hall=true => inner clear >= 10.0m x 8.0m!):
// [a=12, b=192] => (180-9)/16 = 10.6875m >= 10.0m; [c=16, d=164] => (148-9)/16 = 8.6875m >= 8.0m!
function buildSeaviewTavernBranch(id, ctx) {
  const g = grid(252, 172, 192, VS);
  const m = makeMaterials({
    plinth: 0x52585e,
    wainscot: 0x6e767d,
    quoin: 0x89929a,
    wall: 0xe8dfc9,
    timber: 0x4a3220,
    plank: 0x8f663e,
    floor1: 0x755233,
    roof: 0x2a5c78,
    roofAlt: 0x1e4459,
    shutter: 0x2c6b7a,
    brick: 0x874836,
    silkA: 0xb53c2e,
    silkB: 0xf2e3c2,
  });
  const plan = { a: 12, b: 192, c: 16, d: 164, treads: 18, plate: 102, rise: 34, hip: true, kick: 3 };
  const core = buildTwoStoryCore(g, plan, m, {
    wideHearth: true,
    skipPartition: true, // Grand open 1F harbor taproom!
    frontWinXs: [44, 160],
    upperFrontWinXs: [44, 102, 160],
    dormerXs: [54, 150],
  });

  // Side doorway onto East Pier-Supported Seaside Beer-Deck
  g.clearBox(plan.b - 5, GRADE, 90, plan.b + 2, GRADE + 35, 112);

  // East Seaside Timber Terrace Deck on stone quay piers + striped canvas canopy
  g.box(plan.b + 1, 0, 32, 246, GRADE - 1, 160, m.plinth);
  g.box(plan.b + 1, GRADE, 32, 246, GRADE + 2, 160, m.plank);
  // Deck railings & posts
  g.box(plan.b + 1, GRADE + 3, 32, 246, GRADE + 14, 33, m.timber);
  g.box(plan.b + 1, GRADE + 3, 159, 246, GRADE + 14, 160, m.timber);
  g.box(245, GRADE + 3, 32, 246, GRADE + 14, 160, m.timber);
  for (const pz of [34, 74, 116, 158]) {
    g.box(243, GRADE + 3, pz, 245, GRADE + 44, pz + 2, m.timber);
  }
  // Striped sun-canopy over seaside deck
  drape(
    g,
    50,
    120,
    (u, v) => [plan.b + 2 + u, GRADE + 48 - Math.round(u * 0.14) - Math.round(Math.sin((v / 12) * Math.PI) * 1.2), 36 + v],
    (x, y, z) => (Math.floor(z / 8) % 2 === 0 ? m.silkA(x, y, z) : m.silkB(x, y, z))
  );
  // Outdoor barrel tables on deck
  for (const bz of [56, 128]) {
    lathe(g, 218, bz, [[GRADE + 3, 6], [GRADE + 14, 7], [GRADE + 16, 9]], m.plank);
    lathe(g, 218, bz, [[GRADE + 17, 1.5], [GRADE + 20, 1.5]], m.brass, MAT_METAL);
  }

  // 1F Grand Harbor Taproom: Long L-shaped oak bar counter, triple ale-cask rack & 2 dining tables
  g.box(122, GRADE + 1, 34, 130, GRADE + 15, 96, m.plank);
  g.box(122, GRADE + 1, 90, 178, GRADE + 15, 98, m.plank);
  g.box(120, GRADE + 16, 33, 132, GRADE + 17, 98, m.timber);
  g.box(120, GRADE + 16, 89, 180, GRADE + 17, 100, m.timber);
  for (let bz = 42; bz <= 84; bz += 14) {
    g.box(113, GRADE + 1, bz - 2, 117, GRADE + 10, bz + 2, m.timber);
    g.ellipsoid(115, GRADE + 11, bz, 3, 1, 3, m.silkA);
  }
  stampBarrelRack(g, 142, GRADE, 30, 3, m);
  stampTableAndChairs(g, 66, GRADE, 64, 14, 8, m, true);
  stampTableAndChairs(g, 66, GRADE, 116, 14, 8, m, true);

  // 2F Sailor Bunkrooms (partitioned into two guest rooms + lounge)
  g.box(106, core.floor + 1, plan.c + 5, 108, plan.plate - 6, 104, m.wall);
  g.clearBox(106, core.floor + 1, 66, 108, core.floor + 35, 84);
  stampBedSuite(g, 120, core.floor, 28, m, false);
  stampBedSuite(g, 154, core.floor, 28, m, false);
  stampTableAndChairs(g, 64, core.floor, 96, 13, 8, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['seaview_harbor_taproom', 'pier_ale_terrace', 'mariner_upper_bunkrooms'],
    furnitureZones: [
      { floor: 0, x: 148, z: 68, tag: 'tavern_oak_bar_counter' },
      { floor: 0, x: 66, z: 90, tag: 'taproom_dining_tables' },
      { floor: 1, x: 136, z: 43, tag: 'sailor_guest_bunks' },
    ],
  });
}

// 8. Waterwheel Smithy Branch (building): West Stone Aqueduct + Spoked Waterwheel + Blazing Forge
function buildWaterwheelSmithyBranch(id, ctx) {
  const g = grid(224, 166, 178, VS);
  const m = makeMaterials({
    plinth: 0x4c4845,
    wainscot: 0x69615a,
    quoin: 0x82786e,
    wall: 0xcbbca7,
    timber: 0x452f20,
    plank: 0x855c3b,
    floor1: 0x615850,
    roof: 0x3b424a,
    roofAlt: 0x7d4c38,
    shutter: 0x593b28,
    brick: 0x8a422e,
    silkA: 0xa84325,
    silkB: 0xd6b074,
  });
  const plan = {
    a: 58,
    b: 204,
    c: 22,
    d: 146,
    treads: 16,
    plate: 100,
    rise: 42,
    hip: false,
    stairOnEast: true,
  };
  const core = buildTwoStoryCore(g, plan, m, {
    skipWestWindows: true,
    wideHearth: true,
    hearthX: 98,
    dormerXs: [96, 166],
  });

  // West Elevated Cut-Stone Millrace Flume & Large Spoked Timber Paddle Waterwheel
  g.box(10, 0, 24, plan.a - 1, GRADE - 1, 134, m.plinth);
  g.box(12, GRADE, 24, 30, GRADE + 42, 128, m.wainscot);
  g.box(15, GRADE + 38, 26, 27, GRADE + 42, 126, paint('glaze', 0x52b8d4), MAT_GLASS);
  // Cascading water tailrace basin
  g.box(30, GRADE, 48, plan.a - 1, GRADE + 5, 114, m.quoin);
  g.box(33, GRADE + 2, 52, plan.a - 4, GRADE + 5, 110, paint('glaze', 0x5cc7e0), MAT_GLASS);

  // Spoked timber waterwheel centered at (x = 41..46, y = GRADE + 28, z = 82, radius = 24)
  const wy = GRADE + 28;
  const wz = 82;
  const wr = 24;
  // Heavy forged-iron drive axle piercing west smithy wall into forge bellows
  g.box(28, wy - 2, wz - 2, plan.a + 14, wy + 2, wz + 2, m.iron, MAT_METAL);
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= wr - 3 && dist <= wr) {
        g.box(38, wy + dy, wz + dz, 47, wy + dy, wz + dz, m.timber);
      }
      if (dist >= wr - 1 && dist <= wr + 2 && Math.round( (Math.atan2(dy, dz) + Math.PI) * 8 / Math.PI ) % 2 === 0) {
        g.box(36, wy + dy, wz + dz, 49, wy + dy, wz + dz, m.plank);
      }
    }
  }
  for (let aDeg = 0; aDeg < 180; aDeg += 45) {
    const rad = (aDeg * Math.PI) / 180;
    const sy = Math.round(Math.sin(rad) * (wr - 2));
    const sz = Math.round(Math.cos(rad) * (wr - 2));
    strand(g, [[42, wy - sy, wz - sz], [42, wy + sy, wz + sz]], m.timber, 1);
  }

  // 1F Interior: Double horn anvil on oak stump, stone water quench trough, bellows & weapon rack
  g.box(86, GRADE + 1, 66, 94, GRADE + 9, 74, m.timber);
  g.box(83, GRADE + 10, 68, 99, GRADE + 14, 72, m.iron, MAT_METAL);
  g.box(80, GRADE + 12, 69, 83, GRADE + 14, 71, m.iron, MAT_METAL);
  // Quench trough
  g.box(70, GRADE + 1, 92, 86, GRADE + 9, 102, m.quoin);
  g.box(72, GRADE + 6, 94, 84, GRADE + 9, 100, 0x54bcd6, MAT_GLASS);
  // Bellows driven by axle
  g.ellipsoid(74, GRADE + 18, 78, 7, 4, 5, m.plank);
  // Forged blade & polearm display counter
  g.box(core.partX + 8, GRADE + 1, 56, core.partX + 34, GRADE + 13, 66, m.plank);
  for (let bx = core.partX + 11; bx <= core.partX + 31; bx += 5) {
    g.box(bx, GRADE + 14, 60, bx + 1, GRADE + 28, 61, m.iron, MAT_METAL);
  }

  // 2F Interior: Master armorer living quarters & drafting table
  stampBedSuite(g, plan.a + 12, core.floor, 34, m, false);
  stampTableAndChairs(g, core.partX + 26, core.floor, 78, 12, 7, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['waterwheel_forge_floor', 'armorer_display_counter', 'master_smith_quarters'],
    furnitureZones: [
      { floor: 0, x: 90, z: 70, tag: 'horn_anvil_and_quench_trough' },
      { floor: 0, x: core.partX + 21, z: 61, tag: 'forged_arms_counter' },
      { floor: 1, x: plan.a + 23, z: 49, tag: 'smith_bedchamber' },
    ],
  });
}

// 9. Glasshouse Tea Parlor (building): Glazed Pavilion + East Vaulted Iron-Ribbed Crystal Conservatory
function buildGlasshouseTeaParlor(id, ctx) {
  const g = grid(244, 162, 174, VS);
  const m = makeMaterials({
    plinth: 0x59625d,
    wainscot: 0x8f5645,
    quoin: 0x85918a,
    wall: 0xf0eadc,
    timber: 0x4f3b2b,
    plank: 0x9e7750,
    floor1: 0x8c6946,
    roof: 0x3b7870,
    roofAlt: 0x2c5c55,
    shutter: 0x3b7870,
    brick: 0x995342,
    silkA: 0xd66882,
    silkB: 0xd9ead8,
  });
  const plan = { a: 16, b: 158, c: 22, d: 138, treads: 16, plate: 96, rise: 32, hip: true, kick: 6 };
  const core = buildTwoStoryCore(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [52, 122],
  });

  // Interior archway connecting 1F tea parlor into East Crystal Glasshouse Conservatory
  g.clearBox(plan.b - 5, GRADE, 68, plan.b + 2, GRADE + 35, 92);

  // East Brick Knee-Wall & Wrought-Iron Ribbed Crystal Glasshouse Conservatory (x = 159..232, z = 30..132)
  const gx0 = plan.b + 1;
  const gx1 = 232;
  const gz0 = 30;
  const gz1 = 132;
  const gcz = 81;
  g.box(gx0, 0, gz0, gx1, GRADE - 1, gz1, m.plinth);
  g.box(gx0, GRADE - 1, gz0 + 3, gx1 - 3, GRADE - 1, gz1 - 3, m.cobble);
  // Red-brick knee walls
  g.box(gx0, GRADE, gz0, gx1, GRADE + 14, gz0 + 3, m.brick);
  g.box(gx0, GRADE, gz1 - 3, gx1, GRADE + 14, gz1, m.brick);
  g.box(gx1 - 3, GRADE, gz0, gx1, GRADE + 14, gz1, m.brick);

  // Checkered glazed conservatory glass walls & barrel-vaulted iron-ribbed roof
  for (let z = gz0 + 2; z <= gz1 - 2; z += 1) {
    const u = Math.abs(z - gcz) / (gz1 - 2 - gcz);
    const roofY = GRADE + 38 + Math.round(20 * Math.max(0, 1 - u * u));
    const isZFrame = z % 12 === 0 || z <= gz0 + 3 || z >= gz1 - 3;
    for (let x = gx0; x <= gx1 - 2; x += 1) {
      const isXFrame = (x - gx0) % 12 === 0 || x >= gx1 - 3;
      const frame = isZFrame || isXFrame;
      g.set(x, roofY, z, frame ? m.iron(x, roofY, z) : 0xa8e8e2, frame ? MAT_METAL : MAT_GLASS);
      if (x >= gx1 - 2 && roofY > GRADE + 15) {
        for (let wy = GRADE + 15; wy < roofY; wy += 1) {
          const wf = wy % 10 === 0 || isZFrame;
          g.set(x, wy, z, wf ? m.iron(x, wy, z) : 0xa8e8e2, wf ? MAT_METAL : MAT_GLASS);
        }
      }
    }
    if (z === gz0 + 2 || z === gz1 - 2) {
      for (let x = gx0; x <= gx1 - 3; x += 1) {
        for (let wy = GRADE + 15; wy < roofY; wy += 1) {
          const wf = wy % 10 === 0 || (x - gx0) % 12 === 0;
          g.set(x, wy, z, wf ? m.iron(x, wy, z) : 0xa8e8e2, wf ? MAT_METAL : MAT_GLASS);
        }
      }
    }
  }
  // Blooming camellia flowerbeds inside glasshouse
  for (const bz of [44, 114]) {
    g.box(gx0 + 8, GRADE, bz - 6, gx1 - 10, GRADE + 7, bz + 6, m.brick);
    for (let fx = gx0 + 14; fx <= gx1 - 16; fx += 12) {
      g.ellipsoid(fx, GRADE + 12, bz, 6, 5, 5, m.foliageA);
      g.ellipsoid(fx - 2, GRADE + 15, bz + 1, 2, 2, 2, m.silkA);
      g.ellipsoid(fx + 2, GRADE + 14, bz - 1, 2, 2, 2, m.bloomB);
    }
  }

  // 1F Interior: Botanical tea-brewing bar with brass samovar & porcelain jars + tasting table
  g.box(core.partX + 8, GRADE + 1, 34, plan.b - 12, GRADE + 14, 44, m.plank);
  g.box(core.partX + 7, GRADE + 15, 33, plan.b - 11, GRADE + 16, 45, m.timber);
  lathe(g, core.partX + 16, 39, [[GRADE + 17, 3], [GRADE + 23, 4], [GRADE + 27, 1.5]], m.brass, MAT_METAL);
  for (let jx = core.partX + 26; jx <= plan.b - 16; jx += 7) {
    lathe(g, jx, 39, [[GRADE + 17, 2], [GRADE + 21, 2.2]], m.glaze);
  }
  stampTableAndChairs(g, core.partX + 24, GRADE, 86, 11, 7, m, true);

  // 2F Interior: Quiet tea-tasting loft & bonsai display shelves
  stampTableAndChairs(g, core.partX + 24, core.floor, 58, 12, 7, m, true);
  stampBookshelfUnit(g, plan.a + 34, core.floor, plan.c + 6, 34, false, m, 3);
  stampBedSuite(g, plan.a + 34, core.floor, 70, m, false);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['botanical_tea_counter', 'crystal_camellia_conservatory', 'upper_tasting_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 22, z: 39, tag: 'samovar_tea_bar' },
      { floor: 0, x: 196, z: 81, tag: 'camellia_glasshouse_beds' },
      { floor: 1, x: core.partX + 24, z: 58, tag: 'tasting_loft_table' },
    ],
  });
}

// 10. Huntgear Tannery Branch (building): Steep Ranger Lodge + East Hide-Stretching Yard & Bark Vats
function buildHuntgearTanneryBranch(id, ctx) {
  const g = grid(224, 174, 172, VS);
  const m = makeMaterials({
    plinth: 0x4b4843,
    wainscot: 0x665e54,
    quoin: 0x7f7568,
    wall: 0xc9b99e,
    timber: 0x473121,
    plank: 0x875f3b,
    floor1: 0x6e4c30,
    roofKind: 'thatch',
    roof: 0x5e4633,
    roofAlt: 0x4a3627,
    shutter: 0x3b543b,
    brick: 0x784535,
    silkA: 0xa66b38,
    silkB: 0xd4b687,
  });
  const plan = { a: 16, b: 156, c: 22, d: 138, treads: 16, plate: 98, rise: 42, hip: false, sag: 3 };
  const core = buildTwoStoryCore(g, plan, m, {
    dormerXs: [52, 120],
  });

  // East Covered Tannery Yard: Timber gantry, 2 taut hide-stretching frames & oak-bark soaking vats
  g.box(plan.b + 1, 0, 28, 212, GRADE - 1, 132, m.cobble);
  for (const pz of [32, 80, 128]) {
    g.box(206, GRADE, pz, 209, GRADE + 38, pz + 3, m.timber);
  }
  for (let s = 0; s <= 52; s += 1) {
    g.box(plan.b + 1 + s, GRADE + 48 - Math.floor(s * 0.2), 30, plan.b + 1 + s, GRADE + 49 - Math.floor(s * 0.2), 131, m.roofAlt);
  }
  // Oak-bark tanning stone vats
  for (const vz of [42, 66]) {
    g.box(166, GRADE, vz, 188, GRADE + 9, vz + 16, m.quoin);
    g.box(169, GRADE + 6, vz + 3, 185, GRADE + 9, vz + 13, 0x6e4728);
  }
  // Vertical timber pelt-stretching frames with taut cured hides via drape()
  for (const fz of [92, 114]) {
    g.box(168, GRADE, fz, 170, GRADE + 32, fz + 2, m.timber);
    g.box(196, GRADE, fz, 198, GRADE + 32, fz + 2, m.timber);
    g.box(168, GRADE + 30, fz, 198, GRADE + 32, fz + 2, m.timber);
    drape(
      g,
      26,
      24,
      (u, v) => [170 + u, GRADE + 6 + v, fz + 1 + Math.round(Math.sin((u / 26) * Math.PI) * 1.2)],
      m.silkA
    );
  }

  // 1F Interior: Bowyer & outfitter racks, saddle trestle & leatherworker cutting bench
  stampBookshelfUnit(g, core.partX + 8, GRADE, plan.c + 6, 30, false, m, 4);
  g.box(core.partX + 10, GRADE + 1, 70, plan.b - 12, GRADE + 13, 82, m.plank);
  // Saddle stand
  g.box(plan.a + 38, GRADE + 1, 52, plan.a + 52, GRADE + 12, 60, m.timber);
  g.box(plan.a + 40, GRADE + 12, 50, plan.a + 50, GRADE + 16, 62, m.silkA);
  stampTableAndChairs(g, plan.a + 46, GRADE, 94, 10, 6, m, true);

  // 2F Interior: Ventilated cured-leather roll racks & ranger quarters
  stampBedSuite(g, core.partX + 8, core.floor, 32, m, false);
  stampBookshelfUnit(g, plan.a + 34, core.floor, plan.c + 6, 32, false, m, 3);
  stampTableAndChairs(g, plan.a + 46, core.floor, 84, 11, 7, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['huntgear_outfitter_shop', 'oak_bark_tanning_yard', 'cured_leather_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 20, z: 76, tag: 'leather_cutting_bench' },
      { floor: 0, x: 182, z: 102, tag: 'pelt_stretching_frames' },
      { floor: 1, x: core.partX + 19, z: 47, tag: 'ranger_loft_bed' },
    ],
  });
}

// 11. Corner Horology Branch (building): Mansard Shop + Tall Front-East Brass Clock Tower & Belfry
function buildCornerHorologyBranch(id, ctx) {
  const g = grid(220, 214, 182, VS);
  const m = makeMaterials({
    plinth: 0x4e535c,
    wainscot: 0x6b727d,
    quoin: 0x868f9c,
    wall: 0xe6dfd0,
    timber: 0x453122,
    plank: 0x8c643e,
    floor1: 0x735133,
    roof: 0x374557,
    roofAlt: 0x293442,
    shutter: 0x2c4f63,
    brick: 0x7d4638,
    silkA: 0x2c4f6b,
    silkB: 0xd9b35f,
  });
  const plan = { a: 18, b: 162, c: 22, d: 142, treads: 16, plate: 100, rise: 32, hip: true, kick: 3 };
  const core = buildTwoStoryCore(g, plan, m, {
    dormerXs: [54, 126],
  });

  // Front-East Street-Corner Clock Tower (x = 163..206, z = 96..144, rising to copper spire y = 204)
  const tx0 = plan.b + 1;
  const tx1 = 206;
  const tz0 = 96;
  const tz1 = 144;
  const tcx = 184;
  const tcz = 120;
  g.box(tx0, 0, 28, tx1 + 4, GRADE - 1, tz1 + 4, m.cobble);
  g.box(tx0, GRADE, tz0, tx1, GRADE + 20, tz1, m.wainscot);
  g.box(tx0, GRADE + 21, tz0, tx1, 148, tz1, m.wall);
  // Corner quoins on clock tower
  for (let y = GRADE; y <= 144; y += 6) {
    for (const cx of [tx0, tx1 - 3]) {
      for (const cz of [tz0, tz1 - 3]) {
        g.box(cx, y, cz, cx + 3, y + 3, cz + 3, m.quoin);
      }
    }
  }
  // 4-Face Illuminated Brass Clock Dials (centered at y = 126, radius 11)
  const dialY = 126;
  for (let du = -11; du <= 11; du += 1) {
    for (let dv = -11; dv <= 11; dv += 1) {
      const d = Math.hypot(du, dv);
      if (d <= 11) {
        const rim = d >= 9.2;
        const col = rim ? m.brass : 0xfff0c2;
        const mat = rim ? MAT_METAL : MAT_LAMP;
        g.set(tcx + du, dialY + dv, tz1 + 1, typeof col === 'function' ? col(tcx + du, dialY + dv, tz1 + 1) : col, mat);
        g.set(tcx + du, dialY + dv, tz0 - 1, typeof col === 'function' ? col(tcx + du, dialY + dv, tz0 - 1) : col, mat);
        g.set(tx1 + 1, dialY + dv, tcz + du, typeof col === 'function' ? col(tx1 + 1, dialY + dv, tcz + du) : col, mat);
      }
    }
  }
  // Clock hands (10:10) on front & east dials
  strand(g, [[tcx, dialY, tz1 + 2], [tcx - 5, dialY + 5, tz1 + 2]], m.iron, 0, MAT_METAL);
  strand(g, [[tcx, dialY, tz1 + 2], [tcx + 7, dialY + 6, tz1 + 2]], m.iron, 0, MAT_METAL);
  strand(g, [[tx1 + 2, dialY, tcz], [tx1 + 2, dialY + 5, tcz - 5]], m.iron, 0, MAT_METAL);
  strand(g, [[tx1 + 2, dialY, tcz], [tx1 + 2, dialY + 6, tcz + 7]], m.iron, 0, MAT_METAL);

  // Open brass-bell belfry cupola (y = 149..172) & copper spire (y = 173..202)
  g.box(tx0 - 2, 149, tz0 - 2, tx1 + 2, 152, tz1 + 2, m.quoin);
  for (const cx of [tx0 + 3, tx1 - 5]) {
    for (const cz of [tz0 + 3, tz1 - 5]) {
      g.box(cx, 153, cz, cx + 2, 170, cz + 2, m.quoin);
    }
  }
  lathe(g, tcx, tcz, [[156, 6], [162, 4], [167, 2]], m.brass, MAT_METAL);
  for (let s = 0; s <= 30; s += 1) {
    const r = Math.max(1, Math.round(22 * (1 - s / 31)));
    g.box(tcx - r, 171 + s, tcz - r, tcx + r, 171 + s, tcz + r, s > 24 ? m.brass : m.roof);
  }

  // 1F Interior: Grandfather clock cabinets, glass-top chronometer counter & gear workbench
  for (const gx of [core.partX + 10, core.partX + 26]) {
    g.box(gx, GRADE + 1, plan.c + 6, gx + 8, GRADE + 34, plan.c + 13, m.timber);
    g.box(gx + 2, GRADE + 24, plan.c + 13, gx + 6, GRADE + 30, plan.c + 14, 0xffe49c, MAT_LAMP);
    g.box(gx + 3, GRADE + 8, plan.c + 12, gx + 5, GRADE + 18, plan.c + 13, m.brass, MAT_METAL);
  }
  g.box(core.partX + 8, GRADE + 1, 72, plan.b - 12, GRADE + 14, 82, m.plank);
  g.box(core.partX + 9, GRADE + 15, 73, plan.b - 13, GRADE + 16, 81, 0xbfe8f2, MAT_GLASS);
  stampTableAndChairs(g, plan.a + 44, GRADE, 86, 11, 7, m, true);

  // 2F Interior: Horologist escapement calibration bench & celestial study
  stampTableAndChairs(g, core.partX + 24, core.floor, 56, 13, 7, m, true);
  stampBedSuite(g, plan.a + 34, core.floor, 32, m, false);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['chronometer_showroom', 'street_corner_clock_belfry', 'escapement_calibration_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 20, z: 77, tag: 'chronometer_display_counter' },
      { floor: 0, x: core.partX + 18, z: plan.c + 10, tag: 'grandfather_clocks' },
      { floor: 1, x: core.partX + 24, z: 56, tag: 'horologist_workbench' },
    ],
  });
}

// 12. Silk Dyehouse Branch (building): Upturned Tile Roof + East Dyeing Patio, Vats & Flowing Silk Drapes
function buildSilkDyehouseBranch(id, ctx) {
  const g = grid(238, 164, 172, VS);
  const m = makeMaterials({
    plinth: 0x575350,
    wainscot: 0x736c66,
    quoin: 0x8c847c,
    wall: 0xf2ece1,
    timber: 0x4d3224,
    plank: 0x966b46,
    floor1: 0x7d5839,
    roof: 0x9e3038,
    roofAlt: 0x3b4d5e,
    shutter: 0x30586e,
    brick: 0x8c4638,
    silkA: 0xc22f42,
    silkB: 0x2b5c8f,
  });
  const plan = { a: 16, b: 164, c: 20, d: 144, treads: 16, plate: 100, rise: 38, hip: false, kick: 7 };
  const core = buildTwoStoryCore(g, plan, m, {
    dormerXs: [52, 128],
  });

  // East Dyeworks Patio: Madder-crimson & indigo stone dye vats + High timber silk-drying gantry
  g.box(plan.b + 1, 0, 26, 228, GRADE - 1, 134, m.cobble);
  const vats = [
    { z: 34, dye: 0xb8283c },
    { z: 60, dye: 0x244d8a },
  ];
  for (const v of vats) {
    g.box(174, GRADE, v.z, 200, GRADE + 10, v.z + 18, m.quoin);
    g.box(177, GRADE + 7, v.z + 3, 197, GRADE + 10, v.z + 15, paint('glaze', v.dye), MAT_GLASS);
    // Wooden stirring paddle leaning in vat
    strand(g, [[187, GRADE + 8, v.z + 9], [198, GRADE + 24, v.z + 14]], m.plank, 1);
  }

  // High silk-drying timber gantry (z = 88..130, y = GRADE..GRADE+56) with 4 flowing silk bolts
  for (const gx of [172, 220]) {
    for (const gz of [88, 128]) {
      g.box(gx, GRADE, gz, gx + 3, GRADE + 56, gz + 3, m.timber);
    }
  }
  g.box(170, GRADE + 54, 88, 223, GRADE + 56, 91, m.timber);
  g.box(170, GRADE + 54, 128, 223, GRADE + 56, 131, m.timber);
  g.box(171, GRADE + 54, 88, 174, GRADE + 56, 131, m.timber);
  g.box(219, GRADE + 54, 88, 222, GRADE + 56, 131, m.timber);
  const silkPaints = [m.silkA, m.silkB, paint('silk', 0xe0b243), paint('silk', 0x3b8a6e)];
  for (let i = 0; i < 4; i += 1) {
    const beamZ = 95 + i * 10;
    g.box(171, GRADE + 55, beamZ, 222, GRADE + 56, beamZ + 1, m.plank);
    drape(
      g,
      34,
      38,
      (u, v) => [
        178 + u,
        GRADE + 54 - v,
        beamZ + Math.round(Math.sin((v / 12) * Math.PI) * 2.2),
      ],
      silkPaints[i]
    );
  }

  // 1F Interior: Wooden treadle jacquard loom, silk-bolt shelves & cutting table
  // Loom frame
  const lx0 = core.partX + 10;
  const lz0 = 40;
  for (const lx of [lx0, lx0 + 22]) {
    for (const lz of [lz0, lz0 + 20]) {
      g.box(lx, GRADE + 1, lz, lx + 2, GRADE + 28, lz + 2, m.timber);
    }
  }
  g.box(lx0, GRADE + 26, lz0, lx0 + 24, GRADE + 28, lz0 + 22, m.timber);
  g.box(lx0 + 2, GRADE + 13, lz0 + 2, lx0 + 22, GRADE + 14, lz0 + 20, m.silkA);
  stampBookshelfUnit(g, plan.a + 34, GRADE, plan.c + 6, 34, false, m, 4);
  stampTableAndChairs(g, plan.a + 48, GRADE, 88, 12, 7, m, true);

  // 2F Interior: Tailor fitting salon, silk folding screen & quarters
  drape(g, 24, 24, (u, v) => [core.partX + 12 + u, core.floor + 1 + v, 84 + Math.round(Math.sin(u * 0.5) * 2)], m.silkB);
  stampBedSuite(g, core.partX + 10, core.floor, 32, m, false);
  stampTableAndChairs(g, plan.a + 46, core.floor, 78, 11, 7, m, true);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['jacquard_loom_showroom', 'madder_indigo_dyeyard', 'tailor_silk_salon'],
    furnitureZones: [
      { floor: 0, x: lx0 + 12, z: lz0 + 11, tag: 'treadle_silk_loom' },
      { floor: 0, x: 196, z: 108, tag: 'hanging_silk_drying_gantry' },
      { floor: 1, x: core.partX + 21, z: 47, tag: 'tailor_fitting_loft' },
    ],
  });
}

// 13. Brickoven Bakery Branch (building): Warm Brick & Half-Timber + West Domed Brick Kiln & Tall Chimney
function buildBrickovenBakeryBranch(id, ctx) {
  const g = grid(202, 186, 174, VS);
  const m = makeMaterials({
    plinth: 0x574c45,
    wainscot: 0x8f4e3c,
    quoin: 0x9c8b7a,
    wall: 0xf0e3cc,
    timber: 0x523623,
    plank: 0x9e7147,
    floor1: 0x855e3b,
    roof: 0xa85238,
    roofAlt: 0x873e28,
    shutter: 0x7d432d,
    brick: 0x9c4835,
    silkA: 0xc45133,
    silkB: 0xf5e5c4,
  });
  const plan = {
    a: 42,
    b: 180,
    c: 22,
    d: 138,
    treads: 16,
    plate: 96,
    rise: 36,
    hip: false,
    stairOnEast: true,
  };
  const core = buildTwoStoryCore(g, plan, m, {
    withHearth: false,
    skipWestWindows: true,
    dormerXs: [76, 146],
  });

  // West Domed Red-Brick Bread Kiln & Tall Corbelled Square Bakery Chimney (x = 10..41, z = 48..112)
  g.box(10, 0, 44, plan.a - 1, GRADE - 1, 116, m.plinth);
  g.box(12, GRADE, 48, plan.a + 4, GRADE + 28, 112, m.brick);
  g.ellipsoid(27, GRADE + 28, 80, 15, 11, 28, m.brick);
  // Tall square brick chimney rising from kiln to y = 172
  g.box(18, GRADE + 28, 70, 36, 168, 90, m.brick);
  g.box(16, 166, 68, 38, 170, 92, m.quoin);
  g.box(22, 171, 74, 32, 175, 86, m.roofAlt);
  g.box(24, 174, 76, 30, 176, 84, 0xff7b2e, MAT_LAMP);

  // Glowing arched brick oven mouth opening inside 1F west bakehouse wall + long wooden baker's peel
  g.clearBox(plan.a - 4, GRADE + 10, 72, plan.a + 5, GRADE + 24, 88);
  g.box(plan.a - 6, GRADE + 10, 73, plan.a - 2, GRADE + 14, 87, 0xff6e24, MAT_LAMP);
  g.ellipsoid(plan.a, GRADE + 13, 78, 2, 2, 3, 0xdba04b);
  g.ellipsoid(plan.a, GRADE + 13, 83, 2, 2, 3, 0xdba04b);
  strand(g, [[plan.a + 2, GRADE + 13, 80], [plan.a + 28, GRADE + 18, 94]], m.plank, 1);

  // Front street-side striped pastry awning & golden loaf display counter outside west front window
  g.box(plan.a + 10, GRADE, plan.d + 1, core.mid - 20, GRADE + 13, plan.d + 10, m.plank);
  for (let lx = plan.a + 14; lx <= core.mid - 24; lx += 7) {
    g.ellipsoid(lx, GRADE + 15, plan.d + 5, 3, 2, 2, 0xe0a246);
  }
  drape(
    g,
    34,
    14,
    (u, v) => [plan.a + 8 + u, GRADE + 38 - Math.round(v * 0.45), plan.d + 1 + v],
    (x, y, z) => (Math.floor(x / 5) % 2 === 0 ? m.silkA(x, y, z) : m.silkB(x, y, z))
  );

  // 1F Interior: Flour kneading trough, pastry display counter & tiered bread racks
  g.box(plan.a + 18, GRADE + 1, 42, plan.a + 44, GRADE + 13, 54, m.plank);
  g.box(plan.a + 20, GRADE + 13, 44, plan.a + 42, GRADE + 14, 52, 0xf5eedc);
  stampBookshelfUnit(g, core.partX + 8, GRADE, plan.c + 6, 30, false, m, 4);
  stampTableAndChairs(g, plan.a + 38, GRADE, 102, 10, 6, m, true);

  // 2F Interior: Dry flour-sack storeroom & baker's loft bedroom
  for (let i = 0; i < 4; i += 1) {
    g.ellipsoid(core.partX + 14 + (i % 2) * 10, core.floor + 5, 42 + Math.floor(i / 2) * 12, 5, 4, 6, 0xeadcc0);
  }
  stampBedSuite(g, plan.a + 12, core.floor, 34, m, false);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['brickoven_kneading_floor', 'pastry_shopfront', 'flour_loft_quarters'],
    furnitureZones: [
      { floor: 0, x: plan.a + 2, z: 80, tag: 'domed_brick_bread_oven' },
      { floor: 0, x: plan.a + 31, z: 48, tag: 'dough_kneading_trough' },
      { floor: 1, x: plan.a + 23, z: 49, tag: 'baker_bedchamber' },
    ],
  });
}

// 14. Antiquarian Tome Branch (building): Gothic Walnut & Slate Bookery + East Stained-Glass Scriptorium Oriel
function buildAntiquarianTomeBranch(id, ctx) {
  const g = grid(224, 180, 178, VS);
  const m = makeMaterials({
    plinth: 0x4a4950,
    wainscot: 0x625f69,
    quoin: 0x7c7885,
    wall: 0xe3dac8,
    timber: 0x3d281a,
    plank: 0x7a5335,
    floor1: 0x634229,
    roof: 0x323b4a,
    roofAlt: 0x252c38,
    shutter: 0x2c4754,
    brick: 0x734238,
    silkA: 0x6e2b3e,
    silkB: 0xd9be82,
  });
  const plan = { a: 18, b: 166, c: 22, d: 144, treads: 18, plate: 104, rise: 40, hip: false, kick: 4 };
  const core = buildTwoStoryCore(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [54, 130],
  });

  // East Octagonal Stained-Glass Scriptorium Reading Alcove Turret (x = 167..208, z = 54..112)
  g.clearBox(plan.b - 5, GRADE, 70, plan.b + 2, GRADE + 36, 96);
  g.clearBox(plan.b - 5, core.floor + 1, 70, plan.b + 2, core.floor + 36, 96);

  const ox0 = plan.b + 1;
  const ox1 = 206;
  const oz0 = 54;
  const oz1 = 112;
  const ocx = 186;
  const ocz = 83;
  g.box(ox0, 0, oz0 - 4, ox1 + 4, GRADE - 1, oz1 + 4, m.plinth);
  for (let y = GRADE; y <= 102; y += 1) {
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx + dz <= 29) {
          const outer = x >= ox1 - 3 || z <= oz0 + 3 || z >= oz1 - 3 || dx + dz >= 26;
          if (y === GRADE - 1 || y === core.floor) {
            g.set(x, y, z, m.floor2(x, y, z));
          } else if (outer) {
            const inWinBand = (y >= GRADE + 16 && y <= GRADE + 36) || (y >= core.floor + 12 && y <= core.floor + 30);
            const stained = inWinBand && (z + x) % 7 !== 0 && y % 9 !== 0;
            if (stained) {
              const paneCol = (x + z + y) % 3 === 0 ? 0xffc864 : (x + z) % 2 === 0 ? 0x6ec8e8 : 0xe07a9a;
              g.set(x, y, z, paneCol, MAT_GLASS);
            } else {
              g.set(x, y, z, (y < GRADE + 15 ? m.wainscot : m.quoin)(x, y, z));
            }
          }
        }
      }
    }
  }
  // Steep octagonal slate spire over scriptorium turret (y = 103..146)
  for (let s = 0; s <= 42; s += 1) {
    const r = Math.max(1, Math.round(24 * (1 - s / 43)));
    g.ellipsoid(ocx, 103 + s, ocz, r, 1, r, s > 36 ? m.brass : m.roof);
  }

  // 1F Interior: Floor-to-ceiling walnut bookshelves, rolling oak ladder, folio lectern & reading table
  stampBookshelfUnit(g, core.partX + 6, GRADE, plan.c + 6, 40, false, m, 5);
  stampBookshelfUnit(g, plan.b - 11, GRADE, 28, 36, true, m, 5);
  // Rolling library ladder leaning against back bookshelf
  strand(g, [[core.partX + 18, GRADE + 1, plan.c + 18], [core.partX + 18, GRADE + 38, plan.c + 11]], m.plank);
  strand(g, [[core.partX + 24, GRADE + 1, plan.c + 18], [core.partX + 24, GRADE + 38, plan.c + 11]], m.plank);
  for (let step = 0; step < 6; step += 1) {
    const ly = GRADE + 6 + step * 6;
    const lz = plan.c + 17 - step;
    g.box(core.partX + 18, ly, lz, core.partX + 24, ly, lz, m.timber);
  }
  // Slanted illuminated folio lectern inside east stained-glass alcove
  g.box(184, GRADE + 1, 81, 188, GRADE + 14, 85, m.timber);
  g.box(182, GRADE + 15, 79, 190, GRADE + 16, 87, m.plank);
  g.box(183, GRADE + 17, 80, 189, GRADE + 17, 86, 0xf5ebd2);
  stampTableAndChairs(g, core.partX + 24, GRADE, 96, 12, 7, m, true);

  // 2F Interior: Archival bookbinding screw-press, scroll shelves & scholar bedchamber
  stampBookshelfUnit(g, core.partX + 8, core.floor, plan.c + 6, 36, false, m, 4);
  stampTableAndChairs(g, 184, core.floor, 83, 8, 6, m, false);
  stampBedSuite(g, plan.a + 36, core.floor, 34, m, false);

  return finalizeMastercraftHouse(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['antiquarian_walnut_bookery', 'stained_glass_scriptorium_oriel', 'archival_bindery_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 22, z: plan.c + 10, tag: 'walnut_folio_shelves_and_ladder' },
      { floor: 0, x: 186, z: 83, tag: 'oriel_folio_lectern' },
      { floor: 1, x: 184, z: 83, tag: 'scriptorium_reading_desk' },
    ],
  });
}

/* ============================================================================
 * V3.2 Wave W01 (Carbon-09 / L009) Architectural Upgrades for 7 Part-1 Blueprints
 * - Deepened 0.875m (14-cell) stone plinth + 4-corner slopeAnchors (0 slope_foundation_gap)
 * - Procedural 2-floor shellSpec + interiorMode: 'procedural' (0 baked_interior_coupling)
 * - Shell-friendly micro-tone architectural bands (LOD0 <= 245k, LOD1 <= 112k, shell <= [46k, 5.6k])
 * - Real through-wall open windows + glassPanes (G), waterFeatures (W), clothParts (C), kineticParts (K)
 * ========================================================================== */

const GRADE_W01 = 14; // 14 * 0.0625m = 0.875m grounded stone foundation plinth -> minY = -0.875m
const ORIGIN_Y_W01 = -(GRADE_W01 * VS);

function makeW01MicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function w01StoneBand(baseHex, altHex = null) {
  const pA = makeW01MicroVariants(baseHex);
  const pB = makeW01MicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 16);
    const blk = Math.floor((x + (bandY & 1) * 10) / 20) + Math.floor(z / 20);
    const pal = bandY % 5 === 0 ? pB : pA;
    return pal[(bandY + blk) & 3];
  };
}

function w01TimberBand(baseHex) {
  const pal = makeW01MicroVariants(baseHex);
  return (x, y, z) => pal[(Math.floor(y / 14) + Math.floor(x / 18) + Math.floor(z / 18)) & 3];
}

function w01RoofBand(baseHex, altHex = null) {
  const pA = makeW01MicroVariants(baseHex);
  const pB = makeW01MicroVariants(altHex ?? shadeColorHex(baseHex, 0.88));
  return (x, y, z) => {
    const course = Math.floor(y / 12);
    const pal = course % 5 === 0 ? pB : pA;
    return pal[(Math.floor(x / 18) + Math.floor(z / 16) + course) & 3];
  };
}

function makeW01Materials(cfg) {
  return {
    plinth: w01StoneBand(cfg.plinth, shadeColorHex(cfg.plinth, 0.88)),
    wainscot: w01StoneBand(cfg.wainscot, shadeColorHex(cfg.wainscot, 0.9)),
    quoin: w01StoneBand(cfg.quoin, shadeColorHex(cfg.quoin, 1.06)),
    wall: w01StoneBand(cfg.wall, shadeColorHex(cfg.wall, 0.93)),
    wallAlt: w01StoneBand(cfg.wallAlt || shadeColorHex(cfg.wall, 0.88)),
    timber: w01TimberBand(cfg.timber),
    plank: w01TimberBand(cfg.plank),
    floor1: w01TimberBand(cfg.floor1),
    floor2: w01TimberBand(cfg.floor2 || shadeColorHex(cfg.floor1, 1.06)),
    roof: w01RoofBand(cfg.roof, cfg.roofAlt || shadeColorHex(cfg.roof, 0.86)),
    roofAlt: w01RoofBand(cfg.roofAlt || shadeColorHex(cfg.roof, 0.86)),
    shutter: w01TimberBand(cfg.shutter),
    brick: w01StoneBand(cfg.brick, shadeColorHex(cfg.brick, 0.88)),
    cobble: w01StoneBand(cfg.cobble || shadeColorHex(cfg.plinth, 1.14)),
    iron: w01TimberBand(cfg.iron || 0x363c45),
    brass: w01TimberBand(cfg.brass || 0xc89b46),
    copper: w01TimberBand(cfg.copper || 0x9f5f42),
    silkA: w01TimberBand(cfg.silkA),
    silkB: w01TimberBand(cfg.silkB),
    foliageA: w01TimberBand(cfg.foliageA || 0x3f7036),
    foliageB: w01TimberBand(cfg.foliageB || 0x5c8f47),
    bloomA: cfg.bloomA || 0xd95f76,
    bloomB: cfg.bloomB || 0xf0c14b,
  };
}

function fillW01SpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, mat);
  }
}

function fillW01Box(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  for (let y = Math.max(0, y0); y <= Math.min(g.dimY - 1, y1); y += 1) {
    for (let z = Math.max(0, z0); z <= Math.min(g.dimZ - 1, z1); z += 1) {
      fillW01SpanX(g, x0, x1, y, z, colFn, mat);
    }
  }
}

function clearW01Box(g, x0, y0, z0, x1, y1, z1) {
  for (let y = Math.max(0, y0); y <= Math.min(g.dimY - 1, y1); y += 1) {
    for (let z = Math.max(0, z0); z <= Math.min(g.dimZ - 1, z1); z += 1) {
      for (let x = Math.max(0, x0); x <= Math.min(g.dimX - 1, x1); x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function sculptW01Roof(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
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
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate, low); y += 1) {
          g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall);
        }
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover);
      }
    }
  }
}

function carveW01OpenWindowZ(g, wx, wy, zWall, dirZ, halfW, height, woodFn, shutterFn, sillFn, panesList = null, tint = 0xd6eef6) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = dirZ > 0 ? zWall + 1 : zWall - 1;
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(4, halfW * 1.8));
    const topY = wy + height - arch;
    clearW01Box(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      g.set(wx + dx, y, zFace, woodFn(wx + dx, y, zFace));
      g.set(wx + dx, y, zWall, woodFn(wx + dx, y, zWall));
    }
    if (dx === 0) {
      for (let y = wy; y <= topY; y += 1) {
        g.set(wx, y, zMullion, woodFn(wx, y, zMullion));
      }
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    g.set(wx + dx, barY, zMullion, woodFn(wx + dx, barY, zMullion));
  }
  fillW01Box(
    g,
    wx - halfW - 2,
    wy - 2,
    Math.min(zMullion, zFace),
    wx + halfW + 2,
    wy - 1,
    Math.max(zMullion, zFace),
    sillFn
  );
  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillW01Box(g, jx, wy, Math.min(zWall, zFace), jx, wy + height, Math.max(zWall, zFace), woodFn);
    const sx0 = Math.min(wx + s * (halfW + 2), wx + s * (halfW + 5));
    const sx1 = Math.max(wx + s * (halfW + 2), wx + s * (halfW + 5));
    fillW01Box(g, sx0, wy, zFace, sx1, wy + height - 1, zFace, shutterFn);
  }
  if (panesList) {
    panesList.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.35 : 1.35),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveW01OpenWindowX(g, xWall, wy, wz, dirX, halfD, height, woodFn, shutterFn, sillFn, panesList = null, tint = 0xd6eef6) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = dirX > 0 ? xWall + 1 : xWall - 1;
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(4, halfD * 1.8));
    const topY = wy + height - arch;
    clearW01Box(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      g.set(xFace, y, wz + dz, woodFn(xFace, y, wz + dz));
      g.set(xWall, y, wz + dz, woodFn(xWall, y, wz + dz));
    }
    if (dz === 0) {
      for (let y = wy; y <= topY; y += 1) {
        g.set(xMullion, y, wz, woodFn(xMullion, y, wz));
      }
    }
  }
  const barY = wy + Math.floor(height * 0.52);
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    g.set(xMullion, barY, wz + dz, woodFn(xMullion, barY, wz + dz));
  }
  fillW01Box(
    g,
    Math.min(xMullion, xFace),
    wy - 2,
    wz - halfD - 2,
    Math.max(xMullion, xFace),
    wy - 1,
    wz + halfD + 2,
    sillFn
  );
  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillW01Box(g, Math.min(xWall, xFace), wy, jz, Math.max(xWall, xFace), wy + height, jz, woodFn);
    const sz0 = Math.min(wz + s * (halfD + 2), wz + s * (halfD + 5));
    const sz1 = Math.max(wz + s * (halfD + 2), wz + s * (halfD + 5));
    fillW01Box(g, xFace, wy, sz0, xFace, wy + height - 1, sz1, shutterFn);
  }
  if (panesList) {
    panesList.push({
      gx: xMullion + (dirX > 0 ? -0.35 : 1.35),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function stampW01DormerOpenZ(g, cx, plate, zEdge, side, m, panesList = null, tint = 0xd6eef6) {
  const zIn = zEdge - side * 17;
  const zOut = zEdge - side * 6;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillW01Box(g, cx - 8, plate + 6, za, cx + 8, plate + 19, zb, m.wall);
  clearW01Box(g, cx - 5, plate + 9, za - 1, cx + 5, plate + 17, zb + 1);
  fillW01Box(g, cx, plate + 9, zOut, cx, plate + 17, zOut, m.timber);
  fillW01Box(g, cx - 5, plate + 13, zOut, cx + 5, plate + 13, zOut, m.timber);
  for (let r = 0; r <= 6; r += 1) {
    fillW01Box(g, cx - 10 + r, plate + 19 + r, za - 1, cx + 10 - r, plate + 20 + r, zb + 1, m.roof);
  }
  if (panesList) {
    panesList.push({
      gx: cx + 0.5,
      gy: plate + 13.5,
      gz: zOut + (side > 0 ? -0.3 : 1.3),
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(8 * VS).toFixed(3)],
      tint,
    });
  }
}

function stampW01StructuralHearth(g, cx, cWall, topRoofY, floorY, m, wide = false) {
  const hw = wide ? 13 : 9;
  const zBack = cWall + 4;
  fillW01Box(g, cx - hw - 2, GRADE_W01, zBack, cx + hw + 2, GRADE_W01, zBack + 13, m.cobble);
  fillW01Box(g, cx - hw, GRADE_W01, cWall + 1, cx + hw, floorY - 1, zBack + 9, m.brick);
  clearW01Box(g, cx - hw + 4, GRADE_W01 + 2, zBack + 3, cx + hw - 4, GRADE_W01 + 15, zBack + 9);
  fillW01Box(g, cx - hw + 5, GRADE_W01 + 2, zBack + 4, cx + hw - 5, GRADE_W01 + 4, zBack + 7, 0xff6424, MAT_LAMP);
  fillW01Box(g, cx - hw - 2, GRADE_W01 + 16, zBack + 2, cx + hw + 2, GRADE_W01 + 18, zBack + 11, m.timber);
  const flueW = wide ? 8 : 6;
  fillW01Box(g, cx - flueW, floorY, cWall + 1, cx + flueW, topRoofY + 13, zBack + 7, m.brick);
  fillW01Box(g, cx - flueW - 2, topRoofY + 12, cWall - 1, cx + flueW + 2, topRoofY + 14, zBack + 9, m.quoin);
  fillW01Box(g, cx - 2, topRoofY + 15, cWall + 2, cx + 2, topRoofY + 18, zBack + 6, m.roofAlt);
}

function buildW01TwoStoryShell(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    mid = Math.floor((a + b) / 2),
    treads = 17,
    plate = 108,
    rise = 32,
    hip = false,
    kick = 0,
    sag = 0,
    over = 5,
    stairOnEast = false,
  } = plan;

  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = opts.stairWidth || 18;
  const floor = GRADE_W01 + treads * stairRise - 1;
  const upperMeters = +((treads * stairRise) * VS).toFixed(4);
  const doorHalf = 15;
  const doorTopY = GRADE_W01 + 44;
  const panes = opts.collectGlass ? [] : null;
  const glassTint = opts.glassTint ?? 0xd8eff6;

  // 1. Deepened 14-cell (-0.875m) stone foundation plinth & hollow inner vault (low shell verts!)
  fillW01Box(g, a - 3, 0, c - 3, b + 3, GRADE_W01 - 1, d + 3, m.plinth);
  if (b - a > 40 && d - c > 40) {
    clearW01Box(g, a + 10, 4, c + 10, b - 10, GRADE_W01 - 4, d - 10);
  }
  fillW01Box(g, mid - 24, 0, d, mid + 24, GRADE_W01 - 1, d + 14, m.cobble);
  fillW01Box(g, a + 5, GRADE_W01 - 2, c + 5, b - 5, GRADE_W01 - 1, d - 5, m.floor1);

  // 2. 5-cell thick exterior masonry & half-timber walls
  const wallSection = (x0, z0, x1, z1) => {
    fillW01Box(g, x0, GRADE_W01, z0, x1, GRADE_W01 + 16, z1, m.wainscot);
    fillW01Box(g, x0, GRADE_W01 + 17, z0, x1, plate, z1, m.wall);
  };
  wallSection(a, c, b, c + 4);
  wallSection(a, d - 4, b, d);
  wallSection(a, c, a + 4, d);
  wallSection(b - 4, c, b, d);

  fillW01Box(g, a - 1, floor - 2, c - 1, b + 1, floor + 1, c, m.timber);
  fillW01Box(g, a - 1, floor - 2, d, b + 1, floor + 1, d + 1, m.timber);
  fillW01Box(g, a - 1, floor - 2, c - 1, a, floor + 1, d + 1, m.timber);
  fillW01Box(g, b, floor - 2, c - 1, b + 1, floor + 1, d + 1, m.timber);

  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    fillW01Box(g, qx - 1, GRADE_W01, qz - 1, qx + 5, plate - 2, qz + 5, m.quoin);
  }

  const bayStep = opts.bayStep || 26;
  for (let x = a + bayStep; x <= b - bayStep; x += bayStep) {
    if (Math.abs(x - mid) >= 22) {
      fillW01Box(g, x - 1, GRADE_W01 + 17, d, x + 1, plate - 3, d + 1, m.timber);
    }
    fillW01Box(g, x - 1, GRADE_W01 + 17, c - 1, x + 1, plate - 3, c, m.timber);
  }

  // 3. 2F structural plank floor slab
  fillW01Box(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // 4. Full-flight walkable staircase with 2.0m+ headroom
  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = opts.stairStartZ || d - 16;
  const stairEndZ = sz - treads * stairRun;
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  clearW01Box(g, sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  fillW01Box(g, sx, GRADE_W01, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);

  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE_W01 - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? GRADE_W01 : Math.max(GRADE_W01, ty - stairRise - 2);
    fillW01Box(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    fillW01Box(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
    fillW01Box(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
  }
  const innerRailX = stairOnEast ? sx - 1 : sx + stairWidth;
  fillW01Box(g, innerRailX, floor + 1, stairEndZ, innerRailX, floor + 13, sz + 2, m.timber);

  // 5. Real through-wall open windows (ZERO MAT_GLASS voxels!)
  const frontWinXs = opts.frontWinXs || [a + 30, b - 30];
  const upperFrontWinXs = opts.upperFrontWinXs || [a + 30, mid, b - 30];
  const backWinXs = opts.backWinXs || [a + 30, b - 30];
  const sideWinZs = opts.sideWinZs || [c + 34, d - 34];

  const y1Win = GRADE_W01 + 14;
  const y2Win = floor + 10;
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 34 : b - 34);

  for (const wx of frontWinXs) {
    if (Math.abs(wx - mid) < 28) continue;
    carveW01OpenWindowZ(g, wx, y1Win, d, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
  }
  for (const wx of upperFrontWinXs) {
    carveW01OpenWindowZ(g, wx, y2Win, d, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
  }
  for (const wx of backWinXs) {
    if (opts.withHearth !== false && Math.abs(wx - hearthX) < 22) continue;
    carveW01OpenWindowZ(g, wx, y1Win, c, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
    carveW01OpenWindowZ(g, wx, y2Win, c, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
  }
  for (const wz of sideWinZs) {
    if (!opts.skipWestWindows) {
      if (stairOnEast) carveW01OpenWindowX(g, a, y1Win, wz, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
      carveW01OpenWindowX(g, a, y2Win, wz, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
    if (!opts.skipEastWindows) {
      if (!stairOnEast) carveW01OpenWindowX(g, b, y1Win, wz, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
      carveW01OpenWindowX(g, b, y2Win, wz, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
  }

  // 6. Watertight roof via sculptW01Roof (g.set based -> low boxes & clean shell proxies)
  sculptW01Roof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: m.roof,
    wall: m.wall,
    over,
  });
  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    const ridgeTop = plate + 2 + rise;
    fillW01Box(g, a - over, ridgeTop - 1, cz - 1, b + over, ridgeTop + 1, cz + 1, m.timber);
  }
  if (opts.dormers !== false) {
    for (const dx of opts.dormerXs || [a + 36, b - 36]) {
      if (dx > a + 18 && dx < b - 18) stampW01DormerOpenZ(g, dx, plate, d, 1, m, panes, glassTint);
    }
  }

  // 7. Structural interior partition wall with open walk-through arch (no movable furniture!)
  const partX = stairOnEast ? mid - 24 : mid + 24;
  if (!opts.skipPartition && partX > a + 34 && partX < b - 34) {
    fillW01Box(g, partX, GRADE_W01, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    const archZ = Math.round((c + 5 + d - 34) * 0.5);
    clearW01Box(g, partX, GRADE_W01, archZ - 11, partX + 2, GRADE_W01 + 36, archZ + 11);
    fillW01Box(g, partX, GRADE_W01 + 37, archZ - 12, partX + 2, GRADE_W01 + 39, archZ + 12, m.timber);
  }

  // 8. Structural masonry hearth & chimney
  if (opts.withHearth !== false) {
    stampW01StructuralHearth(g, hearthX, c, plate + Math.round(rise * 0.7), floor, m, Boolean(opts.wideHearth));
  }

  // 9. Entrance portal & asymmetric lantern + guild signboard (zero twins!)
  clearW01Box(g, mid - doorHalf, GRADE_W01, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    fillW01Box(g, jx0, GRADE_W01, d - 5, jx1, doorTopY + 3, d + 2, m.quoin);
    const px = mid + s * (doorHalf + 7);
    fillW01Box(g, px - 1, GRADE_W01, d + 10, px + 1, doorTopY + 4, d + 12, m.timber);
  }
  fillW01Box(g, mid - doorHalf - 7, doorTopY + 1, d - 4, mid + doorHalf + 7, doorTopY + 4, d + 13, m.roofAlt);
  stampWallLanternZ(g, mid - doorHalf - 8, GRADE_W01 + 25, d + 1, 1, m);
  const signX = mid + doorHalf + 10;
  fillW01Box(g, signX, GRADE_W01 + 36, d + 1, signX + 1, GRADE_W01 + 38, d + 13, m.iron, MAT_METAL);
  fillW01Box(g, signX, GRADE_W01 + 26, d + 4, signX + 1, GRADE_W01 + 35, d + 12, m.plank);

  return {
    floor,
    upperMeters,
    mid,
    doorHalf,
    doorTopY,
    stairs,
    stairEndZ,
    partX,
    hearthX,
    panes,
  };
}

function computeOccupiedBoundsGrid(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildW01ShellSpecAndFoundation(plan, treads, plate, occ, stairOnEast = false, stairWidth = 18) {
  const { a, b, c, d } = plan;
  const mid = Math.floor((a + b) / 2);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const upperY = +((treads * 3) * VS).toFixed(4);
  const floor = GRADE_W01 + treads * 3 - 1;
  const ceil1 = +(((floor - 2 - GRADE_W01) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = d - 16;
  const sEndZ = sz - treads * 4;
  const stairRect = Object.freeze({
    x: +(((sx + stairWidth * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((sEndZ + sz) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairWidth * 0.5 * VS).toFixed(4)),
    hz: +(((treads * 2) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({ x: lx(a + 30.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(b - 29.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 30.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_hall_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorRect]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperY,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE_W01 * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y_W01, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y_W01, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y_W01, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y_W01, z: halfDM }),
    ]),
  });

  return { shellSpec, foundationMeta, lx, lz, ly: (gy) => +(((gy - GRADE_W01) * VS).toFixed(4)) };
}

function finalizeW01House(id, g, ctx, plan, core, metaSpec) {
  const { a, b, c, d, plate, stairOnEast = false } = plan;
  const { floor, upperMeters, mid, doorHalf, doorTopY, stairs, panes } = core;

  fillW01Box(g, mid - doorHalf, 0, d - 6, mid + doorHalf, GRADE_W01 - 1, d + 4, metaSpec.thresholdPaint);
  clearW01Box(g, mid - doorHalf, GRADE_W01, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = GRADE_W01 - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearW01Box(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly } = buildW01ShellSpecAndFoundation(
    plan,
    stairs.treads,
    plate,
    occ,
    stairOnEast,
    stairs.width
  );

  const allRawPanes = [...(panes || []), ...(metaSpec.extraGridPanes || [])];
  const glassPanes =
    allRawPanes.length > 0
      ? Object.freeze(
          allRawPanes.map((p) =>
            Object.freeze({
              position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
              rotation: Object.freeze([...p.rot]),
              size: Object.freeze([...p.size]),
              tint: p.tint ?? 0xd8eff6,
            })
          )
        )
      : undefined;

  const clothParts =
    metaSpec.gridClothParts && metaSpec.gridClothParts.length > 0
      ? Object.freeze(
          metaSpec.gridClothParts.map((cp, idx) =>
            Object.freeze({
              position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
              ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
              size: Object.freeze([...cp.size]),
              tint: cp.tint,
              pin: cp.pin ?? 'top',
              amplitude: cp.amplitude ?? 0.1,
              phase: cp.phase ?? +(idx * 0.73).toFixed(2),
            })
          )
        )
      : undefined;

  const waterFeatures =
    metaSpec.gridWaterFeatures && metaSpec.gridWaterFeatures.length > 0
      ? Object.freeze(
          metaSpec.gridWaterFeatures.map((wf, idx) =>
            Object.freeze({
              kind: wf.kind,
              position: Object.freeze([lx(wf.gx), ly(wf.gy), lz(wf.gz)]),
              ...(wf.rot ? { rotation: Object.freeze([...wf.rot]) } : {}),
              size: Object.freeze([...wf.size]),
              ...(wf.tint ? { tint: wf.tint } : {}),
              amplitude: wf.amplitude ?? 0.03,
              phase: wf.phase ?? +(idx * 0.61).toFixed(2),
            })
          )
        )
      : undefined;

  const kineticParts =
    metaSpec.gridKineticParts && metaSpec.gridKineticParts.length > 0
      ? Object.freeze(
          metaSpec.gridKineticParts.map((kp) =>
            Object.freeze({
              node: kp.node,
              mode: kp.mode ?? 'rotate',
              axis: Object.freeze([...kp.axis]),
              pivot: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
              speed: kp.speed ?? 0.68,
              ...(kp.phase !== undefined ? { phase: kp.phase } : {}),
            })
          )
        )
      : undefined;

  const reservedZones = (metaSpec.furnitureZones || []).map((z) => ({
    ...z,
    reservedOnly: true,
  }));

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperMeters],
    rooms: metaSpec.rooms,
    stairwell: stairs,
    furnitureZones: reservedZones,
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade: GRADE_W01, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const extra = {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    ...(glassPanes ? { glassPanes } : {}),
    ...(clothParts ? { clothParts } : {}),
    ...(waterFeatures ? { waterFeatures } : {}),
    ...(kineticParts ? { kineticParts } : {}),
  };

  const h = finish(id, g, ctx, extra);
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y_W01;
    }
    if (metaSpec.namedSubmeshes && metaSpec.namedSubmeshes[buf.materialKey]) {
      const subName = metaSpec.namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  h.bounds.min.y = ORIGIN_Y_W01;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y_W01).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// W01 #1: c9_blp_vineyard_estate_manor (P0 -> 0 P0/P1/P2)
function buildVineyardEstateManorW01(id, ctx) {
  const g = grid(248, 192, 184, VS);
  const m = makeW01Materials({
    plinth: 0x57524c,
    wainscot: 0x7a7267,
    quoin: 0x8f8678,
    wall: 0xe4dac6,
    timber: 0x4c3423,
    plank: 0x88603c,
    floor1: 0x734e31,
    roof: 0x3d4b5c,
    shutter: 0x2f5848,
    brick: 0x844738,
    silkA: 0x8b2e39,
    silkB: 0xd8c39a,
  });
  const plan = { a: 16, b: 168, c: 22, d: 148, treads: 18, plate: 114, rise: 34, hip: true, kick: 4, over: 5 };
  const core = buildW01TwoStoryShell(g, plan, m, {
    wideHearth: true,
    dormerXs: [54, 130],
    collectGlass: false,
  });

  // Side cellar portal to East Grapevine Pergola Terrace
  clearW01Box(g, plan.b - 5, GRADE_W01, 84, plan.b + 2, GRADE_W01 + 35, 104);
  fillW01Box(g, plan.b - 4, GRADE_W01 + 36, 82, plan.b + 1, GRADE_W01 + 38, 106, m.quoin);

  // Stepped East Vineyard Pergola Terrace & Outdoor Stone-Mounted Screw Winepress (plan < 0.86)
  fillW01Box(g, plan.b + 1, 0, 42, 236, GRADE_W01 - 1, 144, m.cobble);
  clearW01Box(g, plan.b + 10, 4, 52, 226, GRADE_W01 - 4, 134);
  fillW01Box(g, plan.b + 1, GRADE_W01, 42, 236, GRADE_W01 + 5, 44, m.wainscot);
  fillW01Box(g, 234, GRADE_W01, 42, 236, GRADE_W01 + 5, 144, m.wainscot);
  for (const px of [182, 206, 230]) {
    for (const pz of [48, 80, 112, 138]) {
      fillW01Box(g, px, GRADE_W01, pz, px + 3, GRADE_W01 + 36, pz + 3, m.timber);
    }
    fillW01Box(g, px, GRADE_W01 + 36, 46, px + 3, GRADE_W01 + 38, 140, m.timber);
  }
  for (let gz = 48; gz <= 138; gz += 12) {
    fillW01Box(g, plan.b + 1, GRADE_W01 + 39, gz, 234, GRADE_W01 + 40, gz + 2, m.plank);
  }
  for (let vx = 186; vx <= 228; vx += 18) {
    for (let vz = 56; vz <= 130; vz += 22) {
      fillW01Box(g, vx - 6, GRADE_W01 + 41, vz - 6, vx + 6, GRADE_W01 + 43, vz + 6, (vx + vz) & 1 ? m.foliageA : m.foliageB);
      fillW01Box(g, vx - 1, GRADE_W01 + 37, vz - 1, vx + 1, GRADE_W01 + 40, vz + 1, 0x6e2046);
    }
  }
  // Fixed outdoor stone-curb oak screw winepress
  fillW01Box(g, 196, GRADE_W01, 62, 216, GRADE_W01 + 4, 82, m.quoin);
  fillW01Box(g, 199, GRADE_W01 + 5, 65, 213, GRADE_W01 + 16, 79, m.plank);
  fillW01Box(g, 198, GRADE_W01 + 9, 64, 214, GRADE_W01 + 10, 80, m.iron, MAT_METAL);
  fillW01Box(g, 205, GRADE_W01 + 17, 71, 207, GRADE_W01 + 29, 73, m.iron, MAT_METAL);
  fillW01Box(g, 199, GRADE_W01 + 26, 71, 213, GRADE_W01 + 27, 73, m.timber);

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['vintner_barrel_cellar_hall', 'manor_hearth_dining_room', 'patrician_vineyard_suite'],
    furnitureZones: [
      { floor: 0, x: core.partX + 20, z: 48, tag: 'wine_barrel_cellar' },
      { floor: 0, x: plan.a + 54, z: 74, tag: 'manor_dining_hall' },
      { floor: 1, x: core.partX + 19, z: 47, tag: 'lord_canopy_bedchamber' },
    ],
  });
}

// W01 #2: c9_blp_windmill_granary_estate (P1 + K + G -> clearanceM >= 0.65m, projected = 0!)
function buildWindmillGranaryEstateW01(id, ctx) {
  const g = grid(250, 224, 176, VS);
  const MAT_ROTOR = 'granary_rotor';
  const m = makeW01Materials({
    plinth: 0x5c574f,
    wainscot: 0x7c7468,
    quoin: 0x948b7c,
    wall: 0xe6dcc6,
    timber: 0x4f3622,
    plank: 0x946b42,
    floor1: 0x7d5836,
    roof: 0xa64e34,
    roofAlt: 0x853c26,
    shutter: 0x3b5d4f,
    brick: 0x8a4836,
    silkA: 0xb85233,
    silkB: 0xf0d699,
  });
  // Main hall ends at b=144 (over=5 -> roof ends at x=149), keeping > 12 cells clear of rotor left tip x=162!
  const plan = { a: 12, b: 144, c: 26, d: 142, treads: 17, plate: 108, rise: 32, hip: false, over: 5 };
  const core = buildW01TwoStoryShell(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [44, 112],
    collectGlass: true,
    glassTint: 0xd9eef5,
  });

  // Granary gable sack-hoist boom
  fillW01Box(g, core.mid - 1, plan.plate + 10, plan.d - 2, core.mid + 1, plan.plate + 13, plan.d + 12, m.timber);
  fillW01Box(g, core.mid, plan.plate - 6, plan.d + 10, core.mid, plan.plate + 10, plan.d + 10, m.iron, MAT_METAL);

  // Covered grain-chute skybridge (y = floor-1 .. floor+26 = 63..90, strictly below rotor sweep y >= 106!)
  fillW01Box(g, plan.b + 1, 0, 44, 228, GRADE_W01 - 1, 102, m.cobble);
  clearW01Box(g, plan.b + 8, 4, 52, 220, GRADE_W01 - 4, 94);
  fillW01Box(g, plan.b + 1, core.floor - 1, 64, 178, core.floor + 24, 84, m.plank);
  fillW01Box(g, plan.b + 1, core.floor + 25, 62, 178, core.floor + 27, 86, m.roofAlt);
  for (const pz of [66, 80]) {
    fillW01Box(g, 158, GRADE_W01, pz, 161, core.floor - 2, pz + 3, m.timber);
  }

  // Tall Chamfered Masonry Windmill Tower (tcx=202, tcz=72, half-width <= 25 so |u - tcx| <= 25 < 0.7 * 40 = 28 -> projected = 0!)
  const tcx = 202;
  const tcz = 72;
  const rTower = 25; // tx = 177..227, tz = 47..97 (front tower wall at z = 97!)
  for (let y = GRADE_W01; y <= 154; y += 1) {
    const inset = Math.floor((y - GRADE_W01) / 48);
    const r = rTower - inset;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az <= Math.round(r * 1.48)) {
          const outer = ax >= r - 3 || az >= r - 3 || ax + az >= Math.round(r * 1.48) - 3;
          if (outer || y === core.floor || y === 112) {
            const colFn = y < GRADE_W01 + 20 ? m.wainscot : m.wallAlt;
            g.set(tcx + dx, y, tcz + dz, colFn(tcx + dx, y, tcz + dz));
          }
        }
      }
    }
  }
  // Stepped octagonal windmill cap (y = 155..186, max radius 25 so z <= 97)
  for (let s = 0; s <= 31; s += 1) {
    const r = Math.max(2, Math.round(25 * (1 - s / 32)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const colFn = s % 6 === 0 ? m.timber : m.roof;
          g.set(tcx + dx, 155 + s, tcz + dz, colFn(tcx + dx, 155 + s, tcz + dz));
        }
      }
    }
  }

  // Forward-extended oak rotor shaft (z = 95..109, slim 3x3 neck so r < 0.55*40) + isolated named 'granary_rotor' submesh at sailZ = 110!
  // Depth clearance from tower front wall (z=97) to sailZ (z=110) = 13 cells = 0.8125m >> 0.35m, projected = 0!
  const axY = 152;
  const sailZ = 110;
  fillW01Box(g, tcx - 1, axY - 1, 95, tcx + 1, axY + 1, sailZ - 1, m.timber);
  // Rotor hub, 4 sail spars (radius 40), and 4 lattice canvas sail blades in dedicated MAT_ROTOR submesh
  const sr = 40;
  fillW01Box(g, tcx - 2, axY - 2, sailZ, tcx + 2, axY + 2, sailZ + 3, m.iron, MAT_ROTOR);
  fillW01Box(g, tcx - 1, axY - sr, sailZ, tcx + 1, axY + sr, sailZ + 1, m.timber, MAT_ROTOR);
  fillW01Box(g, tcx - sr, axY - 1, sailZ, tcx + sr, axY + 1, sailZ + 1, m.timber, MAT_ROTOR);
  drape(g, 10, 28, (u, v) => [tcx + 2 + u, axY + 8 + v, sailZ + Math.round(u * 0.2)], m.silkB, MAT_ROTOR);
  drape(g, 10, 28, (u, v) => [tcx - 2 - u, axY - 8 - v, sailZ + Math.round(u * 0.2)], m.silkB, MAT_ROTOR);
  drape(g, 28, 10, (u, v) => [tcx + 8 + u, axY - 2 - v, sailZ + Math.round(v * 0.2)], m.silkA, MAT_ROTOR);
  drape(g, 28, 10, (u, v) => [tcx - 8 - u, axY + 2 + v, sailZ + Math.round(v * 0.2)], m.silkA, MAT_ROTOR);

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['millstone_grinding_hall', 'windmill_gear_tower', 'granary_ledger_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 18, z: 64, tag: 'stone_quern_mill' },
      { floor: 0, x: core.partX + 14, z: 106, tag: 'flour_sack_pallets' },
      { floor: 1, x: core.partX + 18, z: 44, tag: 'grain_storage_bins' },
    ],
    namedSubmeshes: { [MAT_ROTOR]: 'granary_rotor' },
    gridKineticParts: [
      { node: 'granary_rotor', mode: 'rotate', axis: [0, 0, 1], gx: tcx + 0.5, gy: axY + 0.5, gz: sailZ + 1, speed: 0.62 },
    ],
  });
}

// W01 #3: c9_blp_fountain_atrium_courtyard (P0 + W + G, Screenshot #12!)
function buildFountainAtriumCourtyardW01(id, ctx) {
  const g = grid(218, 184, 236, VS);
  const m = makeW01Materials({
    plinth: 0x56595e,
    wainscot: 0x737880,
    quoin: 0x8f959e,
    wall: 0xebe4d5,
    timber: 0x4b3524,
    plank: 0x8c6440,
    floor1: 0x785436,
    roof: 0x435366,
    roofAlt: 0x33404f,
    shutter: 0x2f5f63,
    brick: 0x804b3e,
    silkA: 0x2f5f7a,
    silkB: 0xe6cf95,
  });
  const plan = { a: 20, b: 196, c: 14, d: 126, treads: 18, plate: 112, rise: 30, hip: true, kick: 3, over: 5 };
  const core = buildW01TwoStoryShell(g, plan, m, {
    frontWinXs: [52, 164],
    upperFrontWinXs: [52, 108, 164],
    dormerXs: [60, 156],
    collectGlass: true,
    glassTint: 0xd8f0f8,
  });

  // Cloistered Forecourt Plinth (stepped inward on South corners so plan < 0.88 & hollow interior vault!)
  fillW01Box(g, 24, 0, plan.d + 1, 192, GRADE_W01 - 1, 218, m.cobble);
  clearW01Box(g, 34, 4, plan.d + 8, 182, GRADE_W01 - 4, 210);
  fillW01Box(g, 82, 0, 219, 134, GRADE_W01 - 1, 228, m.cobble);

  // Inlaid stone courtyard border
  fillW01Box(g, 48, GRADE_W01 - 1, 140, 168, GRADE_W01 - 1, 206, m.quoin);
  fillW01Box(g, 54, GRADE_W01 - 1, 146, 162, GRADE_W01 - 1, 200, m.cobble);

  // Flanking West & East Open Cloister Colonnades (asymmetric East water-clock sundial pilaster vs West cypress urn -> 0 twins!)
  for (const [wx0, wx1, archX] of [[24, 42, 40], [174, 192, 176]]) {
    const outerX = wx0 === 24 ? 24 : 189;
    fillW01Box(g, outerX, GRADE_W01, 127, outerX + 3, GRADE_W01 + 36, 212, m.wall);
    fillW01Box(g, outerX, GRADE_W01, 127, outerX + 3, GRADE_W01 + 12, 212, m.wainscot);
    for (let pz = 136; pz <= 208; pz += 24) {
      fillW01Box(g, archX - 1, GRADE_W01, pz - 1, archX + 1, GRADE_W01 + 34, pz + 1, m.quoin);
    }
    sculptW01Roof(g, {
      x0: wx0,
      x1: wx1,
      z0: 127,
      z1: 212,
      plate: GRADE_W01 + 36,
      rise: 10,
      hip: true,
      cover: m.roof,
      wall: m.quoin,
      over: 2,
    });
  }

  // Lowered Open-Balustrade South Forecourt Screen & Wide Gate Arch (GRADE_W01..GRADE_W01+18 balustrade so 3-tier fountain is completely unobstructed!)
  fillW01Box(g, 24, GRADE_W01, 213, 82, GRADE_W01 + 16, 218, m.wainscot);
  fillW01Box(g, 134, GRADE_W01, 213, 192, GRADE_W01 + 16, 218, m.wainscot);
  for (let bx = 32; bx <= 74; bx += 10) {
    clearW01Box(g, bx, GRADE_W01 + 5, 213, bx + 5, GRADE_W01 + 12, 218);
  }
  for (let bx = 142; bx <= 184; bx += 10) {
    clearW01Box(g, bx, GRADE_W01 + 5, 213, bx + 5, GRADE_W01 + 12, 218);
  }
  // Asymmetric gate piers: West stone lantern pier vs East taller bronze bell pier
  fillW01Box(g, 80, GRADE_W01, 212, 85, GRADE_W01 + 26, 219, m.quoin);
  fillW01Box(g, 81, GRADE_W01 + 26, 214, 84, GRADE_W01 + 30, 217, 0xffd27a, MAT_LAMP);
  fillW01Box(g, 131, GRADE_W01, 212, 136, GRADE_W01 + 32, 219, m.quoin);
  fillW01Box(g, 132, GRADE_W01 + 32, 214, 135, GRADE_W01 + 36, 217, m.brass, MAT_METAL);

  // Central 3-Tier Carved Stone & Brass Fountain Basin at (fx = 108, fz = 172) — ZERO MAT_GLASS / MAT_LAMP fake water!
  const fx = 108;
  const fz = 172;
  // Lower octagonal stone basin (outer r=18, dry carved floor y=GRADE_W01+1, rim top y=GRADE_W01+7 -> 0.4375m)
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (oct > 18) continue;
      g.set(fx + dx, GRADE_W01, fz + dz, m.quoin(fx + dx, GRADE_W01, fz + dz));
      g.set(fx + dx, GRADE_W01 + 1, fz + dz, m.wainscot(fx + dx, GRADE_W01 + 1, fz + dz));
      if (oct >= 15) {
        for (let y = GRADE_W01 + 2; y <= GRADE_W01 + 7; y += 1) {
          g.set(fx + dx, y, fz + dz, m.quoin(fx + dx, y, fz + dz));
        }
      }
    }
  }
  // Central pedestal & middle carved stone bowl (outer r=10, inner hollow r<8, rim top y=GRADE_W01+18 -> 1.125m)
  lathe(g, fx, fz, [[GRADE_W01 + 1, 5], [GRADE_W01 + 14, 3.8], [GRADE_W01 + 16, 10]], m.quoin);
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 8 && r <= 10.2) {
        g.set(fx + dx, GRADE_W01 + 17, fz + dz, m.quoin(fx + dx, GRADE_W01 + 17, fz + dz));
        g.set(fx + dx, GRADE_W01 + 18, fz + dz, m.quoin(fx + dx, GRADE_W01 + 18, fz + dz));
      }
    }
  }
  // Upper chased-brass finial column & nozzle crown (y = GRADE_W01+16..GRADE_W01+28 -> 1.75m)
  lathe(g, fx, fz, [[GRADE_W01 + 16, 2.8], [GRADE_W01 + 25, 1.6], [GRADE_W01 + 28, 2.6]], m.brass, MAT_METAL);

  // Real V3.2 waterFeatures (W): lower & middle basin surfaces, central vertical jet, and 4 cardinal tier cascades (non-intersecting!)
  const gridWaterFeatures = [
    { kind: 'surface', gx: fx + 0.5, gy: GRADE_W01 + 5.8, gz: fz + 0.5, size: [1.65, 1.65], tint: 0x45abc2, amplitude: 0.025 },
    { kind: 'surface', gx: fx + 0.5, gy: GRADE_W01 + 17.2, gz: fz + 0.5, size: [0.88, 0.88], tint: 0x5bc0d6, amplitude: 0.02 },
    { kind: 'jet', gx: fx + 0.5, gy: GRADE_W01 + 34.5, gz: fz + 0.5, size: [0.12, 0.78], tint: 0x8ce5f7, amplitude: 0.05 },
    { kind: 'cascade', gx: fx + 0.5, gy: GRADE_W01 + 11.5, gz: fz + 11.2, rot: [0, 0, 0], size: [0.36, 0.62], tint: 0x6fd4ea, amplitude: 0.03 },
    { kind: 'cascade', gx: fx + 0.5, gy: GRADE_W01 + 11.5, gz: fz - 10.2, rot: [0, 3.141593, 0], size: [0.36, 0.62], tint: 0x6fd4ea, amplitude: 0.03 },
    { kind: 'cascade', gx: fx + 11.2, gy: GRADE_W01 + 11.5, gz: fz + 0.5, rot: [0, 1.570796, 0], size: [0.36, 0.62], tint: 0x6fd4ea, amplitude: 0.03 },
    { kind: 'cascade', gx: fx - 10.2, gy: GRADE_W01 + 11.5, gz: fz + 0.5, rot: [0, -1.570796, 0], size: [0.36, 0.62], tint: 0x6fd4ea, amplitude: 0.03 },
  ];

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['patrician_banquet_hall', 'cloister_fountain_atrium', 'gallery_courtyard_suite'],
    furnitureZones: [
      { floor: 0, x: fx, z: fz, tag: 'three_tier_atrium_fountain' },
      { floor: 0, x: core.partX + 30, z: 72, tag: 'patrician_banquet_table' },
      { floor: 1, x: core.partX + 27, z: 43, tag: 'noble_bedchamber' },
    ],
    gridWaterFeatures,
  });
}

// W01 #4: c9_blp_seaview_tavern_branch (P0 + G + C, hall=true >= 10.0m x 8.0m!)
function buildSeaviewTavernBranchW01(id, ctx) {
  const g = grid(250, 188, 190, VS);
  const m = makeW01Materials({
    plinth: 0x52585e,
    wainscot: 0x6e767d,
    quoin: 0x89929a,
    wall: 0xe8dfc9,
    timber: 0x4a3220,
    plank: 0x8f663e,
    floor1: 0x755233,
    roof: 0x2a5c78,
    roofAlt: 0x1e4459,
    shutter: 0x2c6b7a,
    brick: 0x874836,
    silkA: 0xb53c2e,
    silkB: 0xf2e3c2,
  });
  // (180-9)*0.0625 = 10.6875m >= 10.0m, (148-9)*0.0625 = 8.6875m >= 8.0m
  const plan = { a: 12, b: 192, c: 16, d: 164, treads: 18, plate: 112, rise: 32, hip: true, kick: 3, over: 5 };
  const core = buildW01TwoStoryShell(g, plan, m, {
    wideHearth: true,
    skipPartition: true,
    frontWinXs: [44, 160],
    upperFrontWinXs: [44, 102, 160],
    dormerXs: [54, 150],
    collectGlass: true,
    glassTint: 0xd4edf7,
  });

  // Side doorway onto East Pier-Supported Seaside Terrace Deck
  clearW01Box(g, plan.b - 5, GRADE_W01, 90, plan.b + 2, GRADE_W01 + 35, 112);

  // East Seaside Timber Terrace Deck on stone quay piers (stepped Z=38..154 so plan < 0.87)
  fillW01Box(g, plan.b + 1, 0, 38, 242, GRADE_W01 - 1, 154, m.plinth);
  clearW01Box(g, plan.b + 8, 4, 46, 234, GRADE_W01 - 4, 146);
  fillW01Box(g, plan.b + 1, GRADE_W01, 38, 242, GRADE_W01 + 2, 154, m.plank);
  fillW01Box(g, plan.b + 1, GRADE_W01 + 3, 38, 242, GRADE_W01 + 13, 39, m.timber);
  fillW01Box(g, plan.b + 1, GRADE_W01 + 3, 153, 242, GRADE_W01 + 13, 154, m.timber);
  fillW01Box(g, 241, GRADE_W01 + 3, 38, 242, GRADE_W01 + 13, 154, m.timber);
  for (const pz of [40, 78, 114, 152]) {
    fillW01Box(g, 239, GRADE_W01 + 3, pz, 241, GRADE_W01 + 42, pz + 2, m.timber);
    fillW01Box(g, plan.b + 1, GRADE_W01 + 42, pz, 241, GRADE_W01 + 44, pz + 2, m.timber);
  }
  // Harbour pennant mast at SE pier corner
  fillW01Box(g, 239, GRADE_W01 + 43, 152, 241, GRADE_W01 + 76, 154, m.timber);

  // Wind-driven tavern awnings & maritime pennants via clothParts (C)
  const gridClothParts = [
    // East seaside terrace sun-canopy banners between pergola beams
    { gx: 217, gy: GRADE_W01 + 44, gz: 59, rot: [-1.42, 0, 1.570796], size: [2.1, 2.8], tint: 0xb53c2e, pin: 'top', amplitude: 0.08 },
    { gx: 217, gy: GRADE_W01 + 44, gz: 96, rot: [-1.42, 0, 1.570796], size: [2.1, 2.8], tint: 0x2a5c78, pin: 'top', amplitude: 0.08 },
    { gx: 217, gy: GRADE_W01 + 44, gz: 133, rot: [-1.42, 0, 1.570796], size: [2.1, 2.8], tint: 0xb53c2e, pin: 'top', amplitude: 0.08 },
    // Front harbor window valance awning & SE pier nautical pennant
    { gx: 44.5, gy: GRADE_W01 + 34, gz: plan.d + 4, rot: [-0.45, 0, 0], size: [1.35, 0.55], tint: 0xb53c2e, pin: 'top', amplitude: 0.05 },
    { gx: 240.5, gy: GRADE_W01 + 72, gz: 153, rot: [0, 0, 0], size: [1.15, 0.32], tint: 0xd8a848, pin: 'left', amplitude: 0.12 },
  ];

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['seaview_harbor_taproom', 'pier_ale_terrace', 'mariner_upper_bunkrooms'],
    furnitureZones: [
      { floor: 0, x: 148, z: 68, tag: 'tavern_oak_bar_counter' },
      { floor: 0, x: 66, z: 90, tag: 'taproom_dining_tables' },
      { floor: 1, x: 136, z: 43, tag: 'sailor_guest_bunks' },
    ],
    gridClothParts,
  });
}

// W01 #5: c9_blp_waterwheel_smithy_branch (P1 + K -> named 'smithy_waterwheel' submesh + kineticParts)
function buildWaterwheelSmithyBranchW01(id, ctx) {
  const g = grid(224, 184, 178, VS);
  const MAT_WHEEL = 'smithy_waterwheel';
  const m = makeW01Materials({
    plinth: 0x4c4845,
    wainscot: 0x69615a,
    quoin: 0x82786e,
    wall: 0xcbbca7,
    timber: 0x452f20,
    plank: 0x855c3b,
    floor1: 0x615850,
    roof: 0x3b424a,
    roofAlt: 0x7d4c38,
    shutter: 0x593b28,
    brick: 0x8a422e,
    silkA: 0xa84325,
    silkB: 0xd6b074,
  });
  const plan = {
    a: 58,
    b: 202,
    c: 22,
    d: 146,
    treads: 17,
    plate: 110,
    rise: 38,
    hip: false,
    over: 5,
    stairOnEast: true,
  };
  const core = buildW01TwoStoryShell(g, plan, m, {
    skipWestWindows: true,
    wideHearth: true,
    hearthX: 98,
    dormerXs: [96, 166],
    collectGlass: false,
  });

  // West Cut-Stone Millrace Aqueduct & Tailrace Basin (stepped Z=28..130, dry carved stone trough!)
  fillW01Box(g, 12, 0, 28, plan.a - 1, GRADE_W01 - 1, 130, m.plinth);
  clearW01Box(g, 18, 4, 36, plan.a - 8, GRADE_W01 - 4, 122);
  fillW01Box(g, 12, GRADE_W01, 28, 30, GRADE_W01 + 40, 124, m.wainscot);
  clearW01Box(g, 15, GRADE_W01 + 36, 30, 27, GRADE_W01 + 41, 122);
  fillW01Box(g, 30, GRADE_W01, 48, plan.a - 1, GRADE_W01 + 5, 114, m.quoin);
  clearW01Box(g, 33, GRADE_W01 + 2, 52, plan.a - 4, GRADE_W01 + 6, 110);

  // Stationary forged-iron axle mount piercing West smithy wall (x = 48..62)
  const wy = GRADE_W01 + 28;
  const wz = 82;
  const wr = 23;
  fillW01Box(g, 48, wy - 2, wz - 2, plan.a + 6, wy + 2, wz + 2, m.iron, MAT_METAL);
  fillW01Box(g, 31, GRADE_W01, wz - 3, 35, wy + 3, wz + 3, m.quoin);

  // Isolated Spoked Timber Paddle Waterwheel in dedicated MAT_WHEEL submesh ('smithy_waterwheel')
  fillW01Box(g, 36, wy - 2, wz - 2, 47, wy + 2, wz + 2, m.iron, MAT_WHEEL);
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dz = -wr; dz <= wr; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= wr - 3 && dist <= wr) {
        fillW01SpanX(g, 38, 46, wy + dy, wz + dz, m.timber, MAT_WHEEL);
      }
      if (
        dist >= wr - 1 &&
        dist <= wr + 2 &&
        Math.round(((Math.atan2(dy, dz) + Math.PI) * 8) / Math.PI) % 2 === 0
      ) {
        fillW01SpanX(g, 36, 47, wy + dy, wz + dz, m.plank, MAT_WHEEL);
      }
    }
  }
  for (let aDeg = 0; aDeg < 180; aDeg += 45) {
    const rad = (aDeg * Math.PI) / 180;
    const sy = Math.round(Math.sin(rad) * (wr - 2));
    const sz = Math.round(Math.cos(rad) * (wr - 2));
    strand(g, [[42, wy - sy, wz - sz], [42, wy + sy, wz + sz]], m.timber, 1, MAT_WHEEL);
  }

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['waterwheel_forge_floor', 'armorer_display_counter', 'master_smith_quarters'],
    furnitureZones: [
      { floor: 0, x: 90, z: 70, tag: 'horn_anvil_and_quench_trough' },
      { floor: 0, x: core.partX + 21, z: 61, tag: 'forged_arms_counter' },
      { floor: 1, x: plan.a + 23, z: 49, tag: 'smith_bedchamber' },
    ],
    namedSubmeshes: { [MAT_WHEEL]: 'smithy_waterwheel' },
    gridKineticParts: [
      { node: 'smithy_waterwheel', mode: 'rotate', axis: [1, 0, 0], gx: 42, gy: wy + 0.5, gz: wz + 0.5, speed: 0.78 },
    ],
  });
}

// W01 #6: c9_blp_glasshouse_tea_parlor (P1 + G -> open wrought-iron conservatory + glassPanes, ZERO emissive_glass!)
function buildGlasshouseTeaParlorW01(id, ctx) {
  const g = grid(242, 178, 174, VS);
  const m = makeW01Materials({
    plinth: 0x59625d,
    wainscot: 0x8f5645,
    quoin: 0x85918a,
    wall: 0xf0eadc,
    timber: 0x4f3b2b,
    plank: 0x9e7750,
    floor1: 0x8c6946,
    roof: 0x3b7870,
    roofAlt: 0x2c5c55,
    shutter: 0x3b7870,
    brick: 0x995342,
    silkA: 0xd66882,
    silkB: 0xd9ead8,
  });
  const plan = { a: 16, b: 158, c: 22, d: 138, treads: 17, plate: 108, rise: 30, hip: true, kick: 4, over: 5 };
  const core = buildW01TwoStoryShell(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [52, 122],
    collectGlass: true,
    glassTint: 0xcff2ea,
  });

  // Open interior archway connecting 1F tea parlor into East Crystal Conservatory
  clearW01Box(g, plan.b - 5, GRADE_W01, 68, plan.b + 2, GRADE_W01 + 35, 92);

  // East Red-Brick Knee-Wall & Open Wrought-Iron Ribbed Conservatory (x = 159..228, z = 34..128 — ZERO MAT_GLASS voxels!)
  const gx0 = plan.b + 1;
  const gx1 = 228;
  const gz0 = 34;
  const gz1 = 128;
  const gcz = 81;
  fillW01Box(g, gx0, 0, gz0, gx1, GRADE_W01 - 1, gz1, m.plinth);
  clearW01Box(g, gx0 + 6, 4, gz0 + 8, gx1 - 8, GRADE_W01 - 4, gz1 - 8);
  fillW01Box(g, gx0, GRADE_W01 - 1, gz0 + 3, gx1 - 3, GRADE_W01 - 1, gz1 - 3, m.cobble);
  // Brick knee-walls up to GRADE_W01 + 14
  fillW01Box(g, gx0, GRADE_W01, gz0, gx1, GRADE_W01 + 14, gz0 + 3, m.brick);
  fillW01Box(g, gx0, GRADE_W01, gz1 - 3, gx1, GRADE_W01 + 14, gz1, m.brick);
  fillW01Box(g, gx1 - 3, GRADE_W01, gz0, gx1, GRADE_W01 + 14, gz1, m.brick);

  // Open wrought-iron mullion mullions & pitched gable conservatory ribs (y = GRADE_W01 + 15 .. GRADE_W01 + 54)
  const eaveY = GRADE_W01 + 38;
  const ridgeY = GRADE_W01 + 54;
  for (let x = gx0; x <= gx1 - 1; x += 17) {
    fillW01Box(g, x, GRADE_W01 + 15, gz0 + 1, x + 1, eaveY, gz0 + 2, m.iron, MAT_METAL);
    fillW01Box(g, x, GRADE_W01 + 15, gz1 - 2, x + 1, eaveY, gz1 - 1, m.iron, MAT_METAL);
    strand(g, [[x, eaveY, gz0 + 1], [x, ridgeY, gcz], [x, eaveY, gz1 - 1]], m.iron, 0, MAT_METAL);
  }
  for (const zP of [gz0 + 1, gz1 - 1]) {
    fillW01Box(g, gx0, eaveY - 1, zP, gx1 - 1, eaveY, zP + (zP < gcz ? 1 : -1), m.iron, MAT_METAL);
    fillW01Box(g, gx0, GRADE_W01 + 26, zP, gx1 - 1, GRADE_W01 + 26, zP, m.iron, MAT_METAL);
  }
  fillW01Box(g, gx0, ridgeY - 1, gcz - 1, gx1 - 1, ridgeY, gcz + 1, m.iron, MAT_METAL);
  for (let z = gz0 + 2; z <= gz1 - 2; z += 15) {
    fillW01Box(g, gx1 - 2, GRADE_W01 + 15, z, gx1 - 1, eaveY, z + 1, m.iron, MAT_METAL);
  }
  fillW01Box(g, gx1 - 2, GRADE_W01 + 26, gz0 + 2, gx1 - 1, GRADE_W01 + 26, gz1 - 2, m.iron, MAT_METAL);

  // Real see-through conservatory glassPanes (G) across North, South, East vertical walls & dual pitched glass roof slopes!
  const spanW = +(((gx1 - 3 - gx0) * VS).toFixed(3));
  const spanD = +(((gz1 - 4 - (gz0 + 4)) * VS).toFixed(3));
  const wallH = +(((eaveY - (GRADE_W01 + 15)) * VS).toFixed(3));
  const slopeLen = +(Math.hypot(gcz - (gz0 + 1), ridgeY - eaveY) * VS).toFixed(3);
  const slopeTilt = +Math.atan2(gcz - (gz0 + 1), ridgeY - eaveY).toFixed(4); // tilt from vertical XY plane onto pitched roof

  const extraGridPanes = [
    // North & South vertical conservatory glass walls
    { gx: (gx0 + gx1 - 2) * 0.5, gy: GRADE_W01 + 26.5, gz: gz0 + 2.4, rot: [0, 0, 0], size: [spanW, wallH], tint: 0xc4f0e6 },
    { gx: (gx0 + gx1 - 2) * 0.5, gy: GRADE_W01 + 26.5, gz: gz1 - 1.4, rot: [0, 0, 0], size: [spanW, wallH], tint: 0xc4f0e6 },
    // East vertical conservatory glass wall
    { gx: gx1 - 1.4, gy: GRADE_W01 + 26.5, gz: gcz + 0.5, rot: [0, 1.570796, 0], size: [spanD, wallH], tint: 0xc4f0e6 },
    // North & South pitched glass skylight slopes
    { gx: (gx0 + gx1 - 2) * 0.5, gy: (eaveY + ridgeY) * 0.5 - 0.3, gz: (gz0 + 1 + gcz) * 0.5, rot: [slopeTilt, 0, 0], size: [spanW, slopeLen], tint: 0xd4f6ee },
    { gx: (gx0 + gx1 - 2) * 0.5, gy: (eaveY + ridgeY) * 0.5 - 0.3, gz: (gz1 - 1 + gcz) * 0.5, rot: [-slopeTilt, 0, 0], size: [spanW, slopeLen], tint: 0xd4f6ee },
  ];

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['botanical_tea_counter', 'crystal_camellia_conservatory', 'upper_tasting_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 22, z: 39, tag: 'samovar_tea_bar' },
      { floor: 0, x: 194, z: 81, tag: 'camellia_glasshouse_beds' },
      { floor: 1, x: core.partX + 24, z: 58, tag: 'tasting_loft_table' },
    ],
    extraGridPanes,
  });
}

// W01 #7: c9_blp_antiquarian_tome_branch (P1 -> procedural shell, open mullioned scriptorium turret, 0 defects!)
function buildAntiquarianTomeBranchW01(id, ctx) {
  const g = grid(224, 192, 178, VS);
  const m = makeW01Materials({
    plinth: 0x4a4950,
    wainscot: 0x625f69,
    quoin: 0x7c7885,
    wall: 0xe3dac8,
    timber: 0x3d281a,
    plank: 0x7a5335,
    floor1: 0x634229,
    roof: 0x323b4a,
    roofAlt: 0x252c38,
    shutter: 0x2c4754,
    brick: 0x734238,
    silkA: 0x6e2b3e,
    silkB: 0xd9be82,
  });
  const plan = { a: 18, b: 166, c: 22, d: 144, treads: 18, plate: 114, rise: 36, hip: false, kick: 3, over: 5 };
  const core = buildW01TwoStoryShell(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [54, 130],
    collectGlass: false,
  });

  // East Octagonal Scriptorium Reading Alcove Turret (x = 167..206, z = 54..112)
  clearW01Box(g, plan.b - 5, GRADE_W01, 70, plan.b + 2, GRADE_W01 + 36, 96);
  clearW01Box(g, plan.b - 5, core.floor + 1, 70, plan.b + 2, core.floor + 36, 96);

  const ox0 = plan.b + 1;
  const ox1 = 206;
  const oz0 = 54;
  const oz1 = 112;
  const ocx = 186;
  const ocz = 83;
  fillW01Box(g, ox0, 0, oz0 - 3, ox1 + 3, GRADE_W01 - 1, oz1 + 3, m.plinth);
  for (let y = GRADE_W01; y <= 112; y += 1) {
    for (let z = oz0; z <= oz1; z += 1) {
      for (let x = ox0; x <= ox1; x += 1) {
        const dx = Math.max(0, x - ocx);
        const dz = Math.abs(z - ocz);
        if (dx + dz <= 29) {
          const outer = x >= ox1 - 3 || z <= oz0 + 3 || z >= oz1 - 3 || dx + dz >= 26;
          if (y === GRADE_W01 - 1 || y === core.floor) {
            g.set(x, y, z, m.floor2(x, y, z));
          } else if (outer) {
            const inWin =
              ((y >= GRADE_W01 + 16 && y <= GRADE_W01 + 34) ||
                (y >= core.floor + 12 && y <= core.floor + 28)) &&
              x >= ox1 - 3 &&
              Math.abs(z - ocz) <= 8;
            if (inWin) {
              if (z === ocz || y === GRADE_W01 + 25 || y === core.floor + 20) {
                g.set(x, y, z, m.timber(x, y, z));
              }
            } else {
              const colFn = y < GRADE_W01 + 15 ? m.wainscot : m.quoin;
              g.set(x, y, z, colFn(x, y, z));
            }
          }
        }
      }
    }
  }
  for (let s = 0; s <= 40; s += 1) {
    const r = Math.max(1, Math.round(23 * (1 - s / 41)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const colFn = s > 34 ? m.brass : m.roof;
          g.set(ocx + dx, 113 + s, ocz + dz, colFn(ocx + dx, 113 + s, ocz + dz), s > 34 ? MAT_METAL : 1);
        }
      }
    }
  }

  return finalizeW01House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['antiquarian_walnut_bookery', 'stained_glass_scriptorium_oriel', 'archival_bindery_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 22, z: plan.c + 10, tag: 'walnut_folio_shelves_and_ladder' },
      { floor: 0, x: 186, z: 83, tag: 'oriel_folio_lectern' },
      { floor: 1, x: 184, z: 83, tag: 'scriptorium_reading_desk' },
    ],
  });
}


/* ============================================================================
 * Wave 11 (Carbon-08) 4-Facade Relief, Multi-Room Procedural Shell & -1.0625m Slope Foundation
 * ========================================================================== */

const GRADE_W11 = 17; // 17 * 0.0625m = 1.0625m deep stepped slope foundation -> minY = -1.0625m <= -1.0m
const ORIGIN_Y_W11 = -(GRADE_W11 * VS);
const MAT_TANNERY_DRUM = 'tannery_gear_drum';
const MAT_HOROLOGY_HANDS = 'horology_clock_hands';

function stampW11ServiceDoorZ(g, cx, grade, zWall, dirZ, m) {
  // Deeply recessed 2-cell exterior logistics service portal with stone jambs, threshold step & hood
  const zOut = zWall + dirZ;
  const zRecess0 = dirZ < 0 ? zWall : zWall - 1;
  const zRecess1 = dirZ < 0 ? zWall + 1 : zWall;
  const zDoor = dirZ < 0 ? zWall + 2 : zWall - 2;
  fillW01Box(g, cx - 10, 0, Math.min(zWall, zOut + dirZ * 4), cx + 10, grade - 1, Math.max(zWall, zOut + dirZ * 4), m.cobble);
  clearW01Box(g, cx - 6, grade, zRecess0, cx + 6, grade + 30, zRecess1);
  fillW01Box(g, cx - 6, grade, zDoor, cx + 6, grade + 30, zDoor, m.plank);
  fillW01Box(g, cx, grade + 2, zDoor, cx, grade + 29, zDoor, m.timber);
  for (const hy of [grade + 8, grade + 22]) {
    fillW01Box(g, cx - 5, hy, zRecess1, cx + 5, hy + 1, zRecess1, m.iron, MAT_METAL);
  }
  fillW01Box(g, cx - 8, grade, Math.min(zWall, zOut), cx - 7, grade + 32, Math.max(zWall, zOut), m.quoin);
  fillW01Box(g, cx + 7, grade, Math.min(zWall, zOut), cx + 8, grade + 32, Math.max(zWall, zOut), m.quoin);
  fillW01Box(g, cx - 9, grade + 31, Math.min(zWall, zOut + dirZ), cx + 9, grade + 34, Math.max(zWall, zOut + dirZ), m.quoin);
}

function stampW11ServiceDoorX(g, xWall, grade, cz, dirX, m) {
  const xOut = xWall + dirX;
  const xRecess0 = dirX < 0 ? xWall : xWall - 1;
  const xRecess1 = dirX < 0 ? xWall + 1 : xWall;
  const xDoor = dirX < 0 ? xWall + 2 : xWall - 2;
  fillW01Box(g, Math.min(xWall, xOut + dirX * 4), 0, cz - 10, Math.max(xWall, xOut + dirX * 4), grade - 1, cz + 10, m.cobble);
  clearW01Box(g, xRecess0, grade, cz - 6, xRecess1, grade + 30, cz + 6);
  fillW01Box(g, xDoor, grade, cz - 6, xDoor, grade + 30, cz + 6, m.plank);
  fillW01Box(g, xDoor, grade + 2, cz, xDoor, grade + 29, cz, m.timber);
  fillW01Box(g, Math.min(xWall, xOut), grade, cz - 8, Math.max(xWall, xOut), grade + 32, cz - 7, m.quoin);
  fillW01Box(g, Math.min(xWall, xOut), grade, cz + 7, Math.max(xWall, xOut), grade + 32, cz + 8, m.quoin);
  fillW01Box(g, Math.min(xWall, xOut + dirX), grade + 31, cz - 9, Math.max(xWall, xOut + dirX), grade + 34, cz + 9, m.quoin);
}

function buildW11TwoStoryShell(g, plan, m, opts = {}) {
  const {
    a,
    b,
    c,
    d,
    mid = Math.floor((a + b) / 2),
    treads = 17,
    plate = 116,
    rise = 32,
    hip = false,
    kick = 0,
    sag = 0,
    over = 5,
    stairOnEast = false,
  } = plan;

  const grade = GRADE_W11;
  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = opts.stairWidth || 18;
  const floor = grade + treads * stairRise - 1; // 67 for 17 treads, 70 for 18 treads
  const upperMeters = +((treads * stairRise) * VS).toFixed(4);
  const doorHalf = 15;
  const doorTopY = grade + 44;
  const panes = opts.collectGlass ? [] : null;
  const glassTint = opts.glassTint ?? 0xd8eff6;

  // 1. Two-tier stepped battered slope stone plinth (-1.0625m..0m) with hollowed vault for ultra-low shell cost
  fillW01Box(g, a - 4, 0, c - 4, b + 4, 9, d + 4, m.plinth);
  fillW01Box(g, a - 2, 10, c - 2, b + 2, grade - 1, d + 2, m.wainscot);
  if (b - a > 40 && d - c > 40) {
    clearW01Box(g, a + 10, 4, c + 10, b - 10, grade - 4, d - 10);
  }
  fillW01Box(g, mid - 24, 0, d, mid + 24, grade - 1, d + 14, m.cobble);
  fillW01Box(g, a + 5, grade - 2, c + 5, b - 5, grade - 1, d - 5, m.floor1);

  // 2. 5-cell thick exterior walls with lower stone wainscot & upper plaster/ashlar
  const wallSection = (x0, z0, x1, z1) => {
    fillW01Box(g, x0, grade, z0, x1, grade + 15, z1, m.wainscot);
    fillW01Box(g, x0, grade + 16, z0, x1, plate, z1, m.wall);
  };
  wallSection(a, c, b, c + 4);
  wallSection(a, d - 4, b, d);
  wallSection(a, c, a + 4, d);
  wallSection(b - 4, c, b, d);

  // Projecting stone water-table ledge, 2F stringcourse waist-band & upper cornice on ALL 4 FACADES (+Z, -Z, +X, -X)
  for (const [y0, y1, matFn] of [
    [grade + 14, grade + 15, m.quoin],
    [floor - 2, floor + 1, m.timber],
    [plate - 3, plate - 1, m.timber],
  ]) {
    fillW01Box(g, a - 1, y0, c - 1, b + 1, y1, c, matFn);
    fillW01Box(g, a - 1, y0, d, b + 1, y1, d + 1, matFn);
    fillW01Box(g, a - 1, y0, c - 1, a, y1, d + 1, matFn);
    fillW01Box(g, b, y0, c - 1, b + 1, y1, d + 1, matFn);
  }

  // Stepped corner quoins & battered corner buttresses on all 4 corners
  for (const [qx, qz, sx, sz] of [
    [a, c, -1, -1],
    [b - 4, c, 1, -1],
    [a, d - 4, -1, 1],
    [b - 4, d - 4, 1, 1],
  ]) {
    fillW01Box(g, qx - 1, grade, qz - 1, qx + 5, plate - 2, qz + 5, m.quoin);
    fillW01Box(
      g,
      sx < 0 ? a - 2 : b + 1,
      0,
      sz < 0 ? c - 2 : d + 1,
      sx < 0 ? a : b + 2,
      grade + 22,
      sz < 0 ? c : d + 2,
      m.quoin
    );
  }

  // Projecting vertical pilasters & stone buttress bases every 22 cells (1.375m << 2.5m) across ALL 4 FACADES!
  const bayStep = opts.bayStep || 22;
  for (let x = a + bayStep; x <= b - bayStep; x += bayStep) {
    if (Math.abs(x - mid) >= 21) {
      fillW01Box(g, x - 1, grade, d + 1, x + 1, grade + 16, d + 2, m.quoin);
      fillW01Box(g, x - 1, grade + 16, d, x + 1, plate - 2, d + 1, m.timber);
    }
    fillW01Box(g, x - 1, grade, c - 2, x + 1, grade + 16, c - 1, m.quoin);
    fillW01Box(g, x - 1, grade + 16, c - 1, x + 1, plate - 2, c, m.timber);
  }
  for (let z = c + bayStep; z <= d - bayStep; z += bayStep) {
    if (!opts.skipWestRelief) {
      fillW01Box(g, a - 2, grade, z - 1, a - 1, grade + 16, z + 1, m.quoin);
      fillW01Box(g, a - 1, grade + 16, z - 1, a, plate - 2, z + 1, m.timber);
    }
    if (!opts.skipEastRelief) {
      fillW01Box(g, b + 1, grade, z - 1, b + 2, grade + 16, z + 1, m.quoin);
      fillW01Box(g, b, grade + 16, z - 1, b + 1, plate - 2, z + 1, m.timber);
    }
  }

  // Projecting eave rafter tails (出檐椽头) along +Z, -Z eaves and -X, +X gable verges
  for (let x = a + 10; x <= b - 10; x += 14) {
    fillW01Box(g, x, plate - 2, d + 1, x + 1, plate, d + 4, m.timber);
    fillW01Box(g, x, plate - 2, c - 4, x + 1, plate, c - 1, m.timber);
  }
  for (let z = c + 12; z <= d - 12; z += 16) {
    if (!opts.skipWestRelief) fillW01Box(g, a - 3, plate - 2, z, a - 1, plate, z + 1, m.timber);
    if (!opts.skipEastRelief) fillW01Box(g, b + 1, plate - 2, z, b + 3, plate, z + 1, m.timber);
  }

  // 3. 2F structural plank floor slab
  fillW01Box(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  // 4. Full-flight walkable staircase with >= 2.0m clear headroom
  const sx = stairOnEast ? b - 6 - stairWidth : a + 7;
  const sz = opts.stairStartZ || d - 16;
  const stairEndZ = sz - treads * stairRun;
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  clearW01Box(g, sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
  fillW01Box(g, sx, grade, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);

  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairRise;
    const tz = sz - i * stairRun;
    const botY = i === 0 ? grade : Math.max(grade, ty - stairRise - 2);
    fillW01Box(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
    fillW01Box(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
    fillW01Box(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
  }
  const innerRailX = stairOnEast ? sx - 1 : sx + stairWidth;
  fillW01Box(g, innerRailX, floor + 1, stairEndZ, innerRailX, floor + 13, sz + 2, m.timber);

  // 5. Deeply recessed through-wall open windows with projecting sills & lintel hoods across all 4 facades
  const frontWinXs = opts.frontWinXs || [a + 30, b - 30];
  const upperFrontWinXs = opts.upperFrontWinXs || [a + 30, mid, b - 30];
  const backWinXs = opts.backWinXs || [a + 30, b - 30];
  const sideWinZs = opts.sideWinZs || [c + 34, d - 34];

  const y1Win = grade + 14;
  const y2Win = floor + 10;
  const hearthX = opts.hearthX ?? (stairOnEast ? a + 34 : b - 34);
  const serviceDoorX = opts.serviceDoorX ?? (stairOnEast ? b - 36 : a + 38);

  for (const wx of frontWinXs) {
    if (Math.abs(wx - mid) < 28) continue;
    carveW01OpenWindowZ(g, wx, y1Win, d, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
  }
  for (const wx of upperFrontWinXs) {
    carveW01OpenWindowZ(g, wx, y2Win, d, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
  }
  for (const wx of backWinXs) {
    if (opts.withHearth !== false && Math.abs(wx - hearthX) < 22) continue;
    if (opts.rearServiceDoor !== false && Math.abs(wx - serviceDoorX) < 18) {
      carveW01OpenWindowZ(g, wx, y2Win, c, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
      continue;
    }
    carveW01OpenWindowZ(g, wx, y1Win, c, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
    carveW01OpenWindowZ(g, wx, y2Win, c, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
  }
  for (const wz of sideWinZs) {
    if (!opts.skipWestWindows) {
      if (stairOnEast) carveW01OpenWindowX(g, a, y1Win, wz, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
      carveW01OpenWindowX(g, a, y2Win, wz, -1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
    if (!opts.skipEastWindows) {
      if (!stairOnEast) carveW01OpenWindowX(g, b, y1Win, wz, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
      carveW01OpenWindowX(g, b, y2Win, wz, 1, 7, 16, m.timber, m.shutter, m.quoin, panes, glassTint);
    }
  }

  // Rear (-Z) recessed logistics service door
  if (opts.rearServiceDoor !== false) {
    stampW11ServiceDoorZ(g, serviceDoorX, grade, c, -1, m);
  }

  // 6. Watertight roof via sculptW01Roof
  sculptW01Roof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip,
    kick,
    sag,
    cover: m.roof,
    wall: m.wall,
    over,
  });
  if (!hip) {
    const cz = Math.round((c + d) * 0.5);
    const ridgeTop = plate + 2 + rise;
    fillW01Box(g, a - over, ridgeTop - 1, cz - 1, b + over, ridgeTop + 1, cz + 1, m.timber);
  }
  if (opts.dormers !== false) {
    for (const dx of opts.dormerXs || [a + 36, b - 36]) {
      if (dx > a + 18 && dx < b - 18) stampW01DormerOpenZ(g, dx, plate, d, 1, m, panes, glassTint);
    }
  }

  // 7. Structural interior room-dividing partition wall with open walk-through arch (ZERO movable furniture!)
  const partX = stairOnEast ? mid - 22 : mid + 22;
  const archZ = Math.round((c + 5 + d - 34) * 0.5);
  if (!opts.skipPartition && partX > a + 34 && partX < b - 34) {
    fillW01Box(g, partX, grade, c + 5, partX + 2, floor - 2, d - 34, m.wall);
    clearW01Box(g, partX, grade, archZ - 11, partX + 2, grade + 36, archZ + 11);
    fillW01Box(g, partX, grade + 37, archZ - 12, partX + 2, grade + 39, archZ + 12, m.timber);
  }

  // 8. Structural rear masonry hearth & exterior chimney stack (on -Z facade)
  if (opts.withHearth !== false) {
    const hw = opts.wideHearth ? 13 : 10;
    const zBack = c + 4;
    fillW01Box(g, hearthX - hw, 0, c - 4, hearthX + hw, grade - 1, c + 2, m.plinth);
    fillW01Box(g, hearthX - hw, grade, c - 3, hearthX + hw, floor - 1, zBack + 8, m.brick);
    clearW01Box(g, hearthX - hw + 4, grade + 2, zBack + 1, hearthX + hw - 4, grade + 16, zBack + 8);
    fillW01Box(g, hearthX - hw + 5, grade + 2, zBack + 2, hearthX + hw - 5, grade + 4, zBack + 6, 0xff5a1f, MAT_LAMP);
    fillW01Box(g, hearthX - hw - 1, grade + 17, zBack, hearthX + hw + 1, grade + 19, zBack + 9, m.timber);
    const topRoofY = plate + Math.round(rise * 0.72);
    fillW01Box(g, hearthX - 7, floor, c - 3, hearthX + 7, topRoofY + 14, zBack + 5, m.brick);
    fillW01Box(g, hearthX - 9, topRoofY + 13, c - 4, hearthX + 9, topRoofY + 15, zBack + 6, m.quoin);
  }

  // 9. Entrance portal & asymmetric porch hood, iron lantern + guild bracket signboard (zero twins!)
  clearW01Box(g, mid - doorHalf, grade, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    fillW01Box(g, jx0, grade, d - 5, jx1, doorTopY + 3, d + 2, m.quoin);
    const px = mid + s * (doorHalf + 7);
    fillW01Box(g, px - 1, grade, d + 10, px + 1, doorTopY + 4, d + 12, m.timber);
  }
  fillW01Box(g, mid - doorHalf - 7, doorTopY + 1, d - 4, mid + doorHalf + 7, doorTopY + 4, d + 13, m.roofAlt);
  stampWallLanternZ(g, mid - doorHalf - 8, grade + 25, d + 1, 1, m);
  const signX = mid + doorHalf + 10;
  fillW01Box(g, signX, grade + 36, d + 1, signX + 1, grade + 38, d + 13, m.iron, MAT_METAL);
  fillW01Box(g, signX, grade + 26, d + 4, signX + 1, grade + 35, d + 12, m.plank);

  return {
    grade,
    floor,
    upperMeters,
    mid,
    doorHalf,
    doorTopY,
    stairs,
    stairEndZ,
    partX,
    archZ,
    hearthX,
    panes,
  };
}

function buildW11ShellSpecAndFoundation(plan, core, occ, roomKinds = []) {
  const { a, b, c, d, plate, stairOnEast = false } = plan;
  const { grade, floor, upperMeters, mid, stairs, partX, archZ } = core;
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - grade) * VS).toFixed(4));
  const ceil1 = +(((floor - 2 - grade) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));

  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const fullX0 = lx(a + 5);
  const fullX1 = lx(b - 4);
  const splitX = lx(partX + 1);

  // Split 1F into two genuine archway-connected rooms (main stair hall + side craft chamber)
  const mainX0 = stairOnEast ? splitX : fullX0;
  const mainX1 = stairOnEast ? fullX1 : splitX;
  const annexX0 = stairOnEast ? fullX0 : splitX;
  const annexX1 = stairOnEast ? splitX : fullX1;

  const sEndZ = stairs.z - stairs.treads * stairs.run;
  const stairRect = Object.freeze({
    x: +(((stairs.x + stairs.width * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((sEndZ + stairs.z) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairs.width * 0.5 * VS).toFixed(4)),
    hz: +(((stairs.treads * 2) * VS).toFixed(4)),
  });

  const doorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const archDoorRect = Object.freeze({
    x: splitX,
    z: lz(archZ),
    hx: +(2 * VS).toFixed(4),
    hz: +(11 * VS).toFixed(4),
  });

  const winWest = Object.freeze({ x: lx(a + 30.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) });
  const winEast = Object.freeze({ x: lx(b - 29.5), z: lz(d - 1), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) });
  const winRear = Object.freeze({ x: lx(a + 30.5), z: lz(c + 2), hx: +(7 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_main_hall_1f',
        kind: roomKinds[0] || 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: +((mainX0 + mainX1) * 0.5).toFixed(4),
        z: roomZ,
        hx: +Math.max(1.2, (mainX1 - mainX0) * 0.5).toFixed(4),
        hz: roomHz,
        doors: Object.freeze([doorRect, archDoorRect]),
        windows: Object.freeze([stairOnEast ? winEast : winWest, winRear]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'ground_craft_parlor_1f',
        kind: roomKinds[1] || 'blueprint_craft_chamber',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: +((annexX0 + annexX1) * 0.5).toFixed(4),
        z: roomZ,
        hx: +Math.max(1.2, (annexX1 - annexX0) * 0.5).toFixed(4),
        hz: roomHz,
        doors: Object.freeze([archDoorRect]),
        windows: Object.freeze([stairOnEast ? winWest : winEast]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'upper_gallery_loft_2f',
        kind: roomKinds[2] || 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.65, ceil2),
        x: +((fullX0 + fullX1) * 0.5).toFixed(4),
        z: roomZ,
        hx: +Math.max(1.5, (fullX1 - fullX0) * 0.5).toFixed(4),
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([winWest, winEast, winRear]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(grade * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y_W11, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y_W11, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y_W11, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y_W11, z: halfDM }),
    ]),
  });

  return { shellSpec, foundationMeta, lx, lz, ly };
}

function finalizeW11House(id, g, ctx, plan, core, metaSpec) {
  const { a, b, c, d, plate } = plan;
  const { grade, floor, upperMeters, mid, doorHalf, doorTopY, stairs, panes } = core;

  fillW01Box(g, mid - doorHalf, 0, d - 6, mid + doorHalf, grade - 1, d + 4, metaSpec.thresholdPaint);
  clearW01Box(g, mid - doorHalf, grade, d - 6, mid + doorHalf, doorTopY, d + 4);

  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz = stairs.z - i * stairs.run;
    clearW01Box(g, stairs.x + 2, ty + 1, tz - stairs.run, stairs.x + stairs.width - 3, ty + 33, tz);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBoundsGrid(g);
  const { shellSpec, foundationMeta, lx, lz, ly } = buildW11ShellSpecAndFoundation(
    plan,
    core,
    occ,
    metaSpec.rooms || []
  );

  const allRawPanes = [...(panes || []), ...(metaSpec.extraGridPanes || [])];
  const glassPanes =
    allRawPanes.length > 0
      ? Object.freeze(
          allRawPanes.map((p) =>
            Object.freeze({
              position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
              rotation: Object.freeze([...p.rot]),
              size: Object.freeze([...p.size]),
              tint: p.tint ?? 0xd8eff6,
            })
          )
        )
      : undefined;

  const kineticParts =
    metaSpec.gridKineticParts && metaSpec.gridKineticParts.length > 0
      ? Object.freeze(
          metaSpec.gridKineticParts.map((kp) =>
            Object.freeze({
              node: kp.node,
              mode: kp.mode ?? 'rotate',
              axis: Object.freeze([...kp.axis]),
              pivot: Object.freeze([lx(kp.gx), ly(kp.gy), lz(kp.gz)]),
              speed: kp.speed ?? 0.65,
              ...(kp.amplitude !== undefined ? { amplitude: kp.amplitude } : {}),
              ...(kp.periodHours !== undefined ? { periodHours: kp.periodHours } : {}),
              ...(kp.phase !== undefined ? { phase: kp.phase } : {}),
            })
          )
        )
      : undefined;

  const reservedZones = (metaSpec.furnitureZones || []).map((z) => ({
    ...z,
    reservedOnly: true,
  }));

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, upperMeters],
    rooms: metaSpec.rooms,
    stairwell: stairs,
    furnitureZones: reservedZones,
    doorClearanceMeters: { width: 30 / 16, height: 45 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperMeters, +((plate - floor) * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  const extra = {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    ...(glassPanes ? { glassPanes } : {}),
    ...(kineticParts ? { kineticParts } : {}),
  };

  const h = finish(id, g, ctx, extra);
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y_W11;
    }
    if (metaSpec.namedSubmeshes && metaSpec.namedSubmeshes[buf.materialKey]) {
      const subName = metaSpec.namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
    }
  }
  h.bounds.min.y = ORIGIN_Y_W11;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y_W11).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// W11 #1: c9_blp_highland_hearth_manor — Highland Granite Manor + East Twin-Flue Chimney Buttress + West Snow-Shielded Woodshed Portico
function buildHighlandHearthManorW11(id, ctx) {
  const g = grid(224, 196, 180, VS);
  const m = makeW01Materials({
    plinth: 0x454950,
    wainscot: 0x5c626b,
    quoin: 0x767d88,
    wall: 0xa2a8b0,
    timber: 0x3f2b1d,
    plank: 0x785336,
    floor1: 0x63432b,
    roof: 0x353e4a,
    roofAlt: 0x28303b,
    shutter: 0x5c3c28,
    brick: 0x7d3f32,
    silkA: 0x96452c,
    silkB: 0xc9a063,
  });
  const plan = { a: 36, b: 184, c: 22, d: 148, treads: 18, plate: 120, rise: 36, hip: false, sag: 3, over: 5 };
  const core = buildW11TwoStoryShell(g, plan, m, {
    withHearth: false,
    skipEastWindows: true,
    dormerXs: [72, 148],
  });
  const { grade } = core;

  // Massive East Twin-Flue Highland Granite & Kiln-Brick Chimney Buttress (+X facade 3D landmark)
  const cz = 85;
  fillW01Box(g, plan.b + 1, 0, cz - 22, 208, grade - 1, cz + 22, m.plinth);
  clearW01Box(g, plan.b + 5, 4, cz - 16, 204, grade - 4, cz + 16);
  fillW01Box(g, plan.b - 4, grade, cz - 19, 206, grade + 48, cz + 19, m.quoin);
  fillW01Box(g, plan.b - 3, grade + 49, cz - 15, 202, plan.plate + 34, cz + 15, m.brick);
  fillW01Box(g, plan.b - 4, plan.plate + 34, cz - 17, 204, plan.plate + 37, cz + 17, m.quoin);
  for (const dz of [-8, 8]) {
    fillW01Box(g, plan.b + 1, plan.plate + 38, cz + dz - 4, 200, plan.plate + 45, cz + dz + 4, m.brick);
    fillW01Box(g, plan.b + 3, plan.plate + 45, cz + dz - 2, 198, plan.plate + 46, cz + dz + 2, 0xff6e28, MAT_LAMP);
  }
  // Structural arched masonry hearth alcove flush in 1F east wall (zero movable props!)
  clearW01Box(g, plan.b - 6, grade + 2, cz - 12, plan.b + 1, grade + 20, cz + 12);
  fillW01Box(g, plan.b - 1, grade + 2, cz - 10, plan.b + 2, grade + 4, cz + 10, 0xff551a, MAT_LAMP);
  fillW01Box(g, plan.b - 7, grade + 21, cz - 14, plan.b - 3, grade + 24, cz + 14, m.timber);

  // West Snow-Shielded Timber Woodshed Portico (-X facade stepped structural veranda, z = 44..124 -> plan < 0.87)
  fillW01Box(g, 14, 0, 44, plan.a - 1, grade - 1, 124, m.plinth);
  clearW01Box(g, 18, 4, 50, plan.a - 5, grade - 4, 118);
  for (const pz of [46, 84, 120]) {
    fillW01Box(g, 16, grade, pz, 19, grade + 30, pz + 3, m.timber);
  }
  fillW01Box(g, 16, grade + 28, 45, 19, grade + 31, 123, m.timber);
  for (let s = 0; s <= 21; s += 1) {
    const ry = grade + 31 + Math.floor(s * 0.58);
    fillW01Box(g, 14 + s, ry, 42, 15 + s, ry + 2, 126, m.roofAlt);
  }

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['highland_spit_hearth_hall', 'granite_chimney_parlor', 'warden_wool_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 24, z: 85, tag: 'feast_trestle_table' },
      { floor: 0, x: plan.b - 8, z: cz, tag: 'twin_flue_spit_hearth' },
      { floor: 1, x: core.partX + 20, z: 54, tag: 'warden_bedchamber' },
    ],
  });
}

// W11 #2: c9_blp_baycliff_belvedere_villa — Coastal Stucco Villa + East Arched-Pier Cliffside Belvedere Sea-Viewing Pavilion
function buildBaycliffBelvedereVillaW11(id, ctx) {
  const g = grid(236, 180, 176, VS);
  const m = makeW01Materials({
    plinth: 0x6b685f,
    wainscot: 0x8c8577,
    quoin: 0xa69d8b,
    wall: 0xf0e7d3,
    timber: 0x593d28,
    plank: 0x997049,
    floor1: 0x855f3d,
    roof: 0x246282,
    roofAlt: 0x1b4b63,
    shutter: 0x2a758f,
    brick: 0xb0583c,
    silkA: 0x23688a,
    silkB: 0xe8c56b,
  });
  const plan = { a: 16, b: 162, c: 22, d: 144, treads: 17, plate: 114, rise: 30, hip: true, kick: 4, over: 5 };
  const core = buildW11TwoStoryShell(g, plan, m, {
    skipEastWindows: true,
    dormerXs: [52, 126],
  });
  const { grade } = core;

  // Walk-through 1F coastal loggia archway out to East Cliffside Belvedere Pavilion
  clearW01Box(g, plan.b - 5, grade, 72, plan.b + 2, grade + 35, 94);

  // Arched limestone cliff foundation piers descending to y = 0 (-1.0625m) & colonnaded sea-viewing belvedere (x = 163..224, z = 38..128)
  fillW01Box(g, plan.b + 1, 0, 38, 224, grade + 6, 128, m.wainscot);
  clearW01Box(g, plan.b + 10, 0, 48, 224, grade + 2, 74);
  clearW01Box(g, plan.b + 10, 0, 92, 224, grade + 2, 118);
  fillW01Box(g, plan.b + 1, grade + 6, 40, 222, grade + 7, 126, m.cobble);
  // Stepped entry steps from 1F floor up to belvedere terrace (+7 cells = +0.4375m)
  for (let s = 0; s < 3; s += 1) {
    fillW01Box(g, plan.b + 1 + s * 3, grade + s * 2, 73, plan.b + 3 + s * 3, grade + 1 + s * 2, 93, m.quoin);
  }
  // Open-embrasure terracotta sea-cliff balustrade
  fillW01Box(g, plan.b + 1, grade + 8, 40, 222, grade + 18, 42, m.brick);
  fillW01Box(g, plan.b + 1, grade + 8, 124, 222, grade + 18, 126, m.brick);
  fillW01Box(g, 220, grade + 8, 40, 222, grade + 18, 126, m.brick);
  for (let z = 48; z <= 116; z += 12) {
    clearW01Box(g, 220, grade + 10, z, 222, grade + 15, z + 6);
  }
  // 5 dressed-limestone belvedere columns supporting hipped azure tile cupola
  for (const [px, pz] of [[172, 44], [216, 44], [216, 83], [172, 122], [216, 122]]) {
    fillW01Box(g, px - 2, grade + 8, pz - 2, px + 2, grade + 50, pz + 2, m.quoin);
  }
  sculptW01Roof(g, {
    x0: plan.b + 2,
    x1: 220,
    z0: 42,
    z1: 124,
    plate: grade + 51,
    rise: 24,
    hip: true,
    kick: 4,
    cover: m.roof,
    wall: m.quoin,
    over: 4,
  });

  // West (-X) garden loggia side-portal hood for asymmetric 4-facade relief
  stampW11ServiceDoorX(g, plan.a, grade, 83, -1, m);

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['maritime_chart_parlor', 'cliffside_belvedere_loggia', 'admiral_seaview_suite'],
    furnitureZones: [
      { floor: 0, x: core.partX + 22, z: 83, tag: 'maritime_chart_table' },
      { floor: 0, x: 204, z: 83, tag: 'belvedere_spyglass' },
      { floor: 1, x: core.partX + 20, z: 54, tag: 'seaview_bedchamber' },
    ],
  });
}

// W11 #3: c9_blp_huntgear_tannery_branch — Ranger Outfitter Lodge + East Covered Tanning Yard & Animated Gear-Driven Tanning Drum
function buildHuntgearTanneryBranchW11(id, ctx) {
  const g = grid(220, 186, 170, VS);
  const m = makeW01Materials({
    plinth: 0x4b4843,
    wainscot: 0x665e54,
    quoin: 0x7f7568,
    wall: 0xc9b99e,
    timber: 0x473121,
    plank: 0x875f3b,
    floor1: 0x6e4c30,
    roof: 0x5e4633,
    roofAlt: 0x4a3627,
    shutter: 0x3b543b,
    brick: 0x784535,
    silkA: 0xa66b38,
    silkB: 0xd4b687,
  });
  const plan = { a: 16, b: 156, c: 22, d: 138, treads: 17, plate: 112, rise: 38, hip: false, sag: 2, over: 5 };
  const core = buildW11TwoStoryShell(g, plan, m, {
    dormerXs: [52, 120],
  });
  const { grade } = core;

  // East Covered Tanning Yard (x = 157..206, z = 32..128 — stepped narrower than main lodge so plan < 0.88)
  fillW01Box(g, plan.b + 1, 0, 32, 206, grade - 1, 128, m.plinth);
  clearW01Box(g, plan.b + 6, 4, 38, 201, grade - 4, 122);
  fillW01Box(g, plan.b + 1, grade - 1, 34, 204, grade - 1, 126, m.cobble);
  for (const pz of [36, 80, 122]) {
    fillW01Box(g, 200, grade, pz, 203, grade + 38, pz + 3, m.timber);
  }
  fillW01Box(g, 200, grade + 36, 35, 203, grade + 39, 125, m.timber);
  for (let s = 0; s <= 47; s += 1) {
    const ry = grade + 48 - Math.floor(s * 0.22);
    fillW01Box(g, plan.b + 1 + s, ry, 33, plan.b + 1 + s, ry + 1, 127, m.roofAlt);
  }

  // Twin masonry oak-bark soaking vats in north half of tanning yard
  for (const vz of [40, 62]) {
    fillW01Box(g, 165, grade, vz, 191, grade + 9, vz + 15, m.quoin);
    fillW01Box(g, 168, grade + 6, vz + 3, 188, grade + 8, vz + 12, m.plank);
  }

  // Stationary iron A-frame axle standards & drive shaft in south half of tanning yard (cx = 180, cz = 104, cy = grade + 20)
  const dcx = 180;
  const dcy = grade + 20;
  const dcz = 104;
  fillW01Box(g, dcx - 2, grade, dcz - 15, dcx + 2, dcy + 2, dcz - 12, m.iron, MAT_METAL);
  fillW01Box(g, dcx - 2, grade, dcz + 12, dcx + 2, dcy + 2, dcz + 15, m.iron, MAT_METAL);
  fillW01Box(g, dcx - 1, dcy - 1, dcz - 12, dcx + 1, dcy + 1, dcz + 12, m.iron, MAT_METAL);

  // Named animated oak-stave & iron spur-gear rotary tanning drum ('tanning_gear_drum') touching drive axle!
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dy = -11; dy <= 11; dy += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (dz <= -8 && r <= 11.5) {
          // Toothed iron drive gear ring on north end of drum
          const angleIdx = Math.round(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 12) % 2;
          if (r <= 9.5 || angleIdx === 0) {
            g.set(dcx + dx, dcy + dy, dcz + dz, m.iron(dcx + dx, dcy + dy, dcz + dz), MAT_TANNERY_DRUM);
          }
        } else if (r >= 7.2 && r <= 10.2) {
          const bandCol = Math.abs(dz) === 5 ? m.iron : m.plank;
          g.set(dcx + dx, dcy + dy, dcz + dz, bandCol(dcx + dx, dcy + dy, dcz + dz), MAT_TANNERY_DRUM);
        } else if (Math.abs(dz) === 9 && r <= 7.5) {
          g.set(dcx + dx, dcy + dy, dcz + dz, m.timber(dcx + dx, dcy + dy, dcz + dz), MAT_TANNERY_DRUM);
        }
      }
    }
  }

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['huntgear_outfitter_shop', 'oak_bark_tanning_parlor', 'cured_leather_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 20, z: 76, tag: 'leather_cutting_bench' },
      { floor: 0, x: 180, z: 54, tag: 'oak_bark_tanning_vats' },
      { floor: 1, x: core.partX + 19, z: 50, tag: 'ranger_loft_bed' },
    ],
    namedSubmeshes: { [MAT_TANNERY_DRUM]: 'tanning_gear_drum' },
    gridKineticParts: [
      { node: 'tanning_gear_drum', mode: 'rotate', axis: [0, 0, 1], gx: dcx + 0.5, gy: dcy + 0.5, gz: dcz + 0.5, speed: 0.58 },
    ],
  });
}

// W11 #4: c9_blp_corner_horology_branch — Mansard Chronometer Shop + Street-Corner Brass Clock Tower with Animated Clock Hands
function buildCornerHorologyBranchW11(id, ctx) {
  const g = grid(218, 224, 178, VS);
  const m = makeW01Materials({
    plinth: 0x4e535c,
    wainscot: 0x6b727d,
    quoin: 0x868f9c,
    wall: 0xe6dfd0,
    timber: 0x453122,
    plank: 0x8c643e,
    floor1: 0x735133,
    roof: 0x374557,
    roofAlt: 0x293442,
    shutter: 0x2c4f63,
    brick: 0x7d4638,
    silkA: 0x2c4f6b,
    silkB: 0xd9b35f,
  });
  const plan = { a: 18, b: 160, c: 22, d: 140, treads: 17, plate: 114, rise: 32, hip: true, kick: 3, over: 5 };
  const core = buildW11TwoStoryShell(g, plan, m, {
    dormerXs: [54, 124],
  });
  const { grade } = core;

  // Front-East Street-Corner Clock Tower (x = 161..202, z = 88..142, rising to copper spire y = 214)
  const tx0 = plan.b + 1;
  const tx1 = 202;
  const tz0 = 88;
  const tz1 = 142;
  const tcx = 181;
  const tcz = 115;
  fillW01Box(g, tx0, 0, 30, tx1 + 3, grade - 1, tz1 + 3, m.plinth);
  clearW01Box(g, tx0 + 5, 4, 36, tx1 - 3, grade - 4, tz1 - 4);
  fillW01Box(g, tx0, grade - 1, 32, tx1 + 1, grade - 1, tz1 + 1, m.cobble);
  fillW01Box(g, tx0, grade, tz0, tx1, grade + 20, tz1, m.wainscot);
  fillW01Box(g, tx0, grade + 21, tz0, tx1, 158, tz1, m.wall);
  clearW01Box(g, tx0 + 5, grade + 4, tz0 + 5, tx1 - 5, 154, tz1 - 5);

  // Projecting corner quoins & mid-shaft stone stringcourses on all 4 faces of clock tower
  for (const [cx, cz] of [[tx0 - 1, tz0 - 1], [tx1 - 2, tz0 - 1], [tx0 - 1, tz1 - 2], [tx1 - 2, tz1 - 2]]) {
    fillW01Box(g, cx, grade, cz, cx + 3, 158, cz + 3, m.quoin);
  }
  for (const sy of [grade + 48, grade + 92]) {
    fillW01Box(g, tx0 - 1, sy, tz0 - 1, tx1 + 1, sy + 2, tz1 + 1, m.quoin);
  }

  // 3D Recessed Illuminated Brass Clock Dials on South (+Z), North (-Z) & East (+X) tower faces (y = 136)
  const dialY = 136;
  for (let du = -10; du <= 10; du += 1) {
    for (let dv = -10; dv <= 10; dv += 1) {
      const dist = Math.hypot(du, dv);
      if (dist <= 10.2) {
        const rim = dist >= 8.4;
        const colFn = rim ? m.brass : () => 0xfff0c2;
        const matKey = rim ? MAT_METAL : MAT_LAMP;
        g.set(tcx + du, dialY + dv, tz1 + 1, colFn(tcx + du, dialY + dv, tz1 + 1), matKey);
        g.set(tcx + du, dialY + dv, tz0 - 1, colFn(tcx + du, dialY + dv, tz0 - 1), matKey);
        g.set(tx1 + 1, dialY + dv, tcz + du, colFn(tx1 + 1, dialY + dv, tcz + du), matKey);
      }
    }
  }
  // Stationary central brass dial spindle & animated front clock hands ('horology_clock_hands')
  fillW01Box(g, tcx - 1, dialY - 1, tz1, tcx + 1, dialY + 1, tz1 + 2, m.brass, MAT_METAL);
  fillW01Box(g, tcx, dialY, tz1 + 3, tcx, dialY + 7, tz1 + 3, m.iron, MAT_HOROLOGY_HANDS);
  fillW01Box(g, tcx, dialY, tz1 + 3, tcx + 5, dialY, tz1 + 3, m.brass, MAT_HOROLOGY_HANDS);
  // East & North static architectural hands
  strand(g, [[tx1 + 2, dialY, tcz], [tx1 + 2, dialY + 6, tcz + 4]], m.iron, 0, MAT_METAL);
  strand(g, [[tcx, dialY, tz0 - 2], [tcx - 4, dialY + 6, tz0 - 2]], m.iron, 0, MAT_METAL);

  // Open 4-pillar belfry cupola (y = 159..182) & stepped copper spire (y = 183..214)
  fillW01Box(g, tx0 - 2, 159, tz0 - 2, tx1 + 2, 162, tz1 + 2, m.quoin);
  for (const cx of [tx0 + 3, tx1 - 5]) {
    for (const cz of [tz0 + 3, tz1 - 5]) {
      fillW01Box(g, cx, 163, cz, cx + 2, 180, cz + 2, m.quoin);
    }
  }
  lathe(g, tcx, tcz, [[166, 5.5], [172, 3.8], [177, 2.0]], m.brass, MAT_METAL);
  for (let s = 0; s <= 30; s += 1) {
    const r = Math.max(1, Math.round(21 * (1 - s / 31)));
    fillW01Box(g, tcx - r, 181 + s, tcz - r, tcx + r, 181 + s, tcz + r, s > 24 ? m.brass : m.roof, s > 24 ? MAT_METAL : 1);
  }

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['chronometer_showroom', 'horology_gear_atelier', 'escapement_calibration_loft'],
    furnitureZones: [
      { floor: 0, x: core.partX + 18, z: 76, tag: 'chronometer_display_counter' },
      { floor: 0, x: core.partX + 16, z: plan.c + 14, tag: 'grandfather_clocks' },
      { floor: 1, x: core.partX + 22, z: 58, tag: 'horologist_workbench' },
    ],
    namedSubmeshes: { [MAT_HOROLOGY_HANDS]: 'horology_clock_hands' },
    gridKineticParts: [
      { node: 'horology_clock_hands', mode: 'clock', periodHours: 12, axis: [0, 0, 1], gx: tcx + 0.5, gy: dialY + 0.5, gz: tz1 + 3.0, speed: 1 },
    ],
  });
}

// W11 #5: c9_blp_brickoven_bakery_branch — Half-Timber Bakehouse + West Domed Brick Kiln, Tall Chimney & Shingle Pastry Hood
function buildBrickovenBakeryBranchW11(id, ctx) {
  const g = grid(202, 198, 174, VS);
  const m = makeW01Materials({
    plinth: 0x574c45,
    wainscot: 0x8f4e3c,
    quoin: 0x9c8b7a,
    wall: 0xf0e3cc,
    timber: 0x523623,
    plank: 0x9e7147,
    floor1: 0x855e3b,
    roof: 0xa85238,
    roofAlt: 0x873e28,
    shutter: 0x7d432d,
    brick: 0x9c4835,
    silkA: 0xc45133,
    silkB: 0xf5e5c4,
  });
  const plan = {
    a: 42,
    b: 180,
    c: 22,
    d: 138,
    treads: 17,
    plate: 112,
    rise: 34,
    hip: false,
    over: 5,
    stairOnEast: true,
  };
  const core = buildW11TwoStoryShell(g, plan, m, {
    withHearth: false,
    skipWestWindows: true,
    dormerXs: [76, 146],
  });
  const { grade } = core;

  // West Domed Red-Brick Bread Kiln & Tall Corbelled Square Bakery Chimney (-X facade 3D landmark, x = 10..41, z = 46..114)
  fillW01Box(g, 10, 0, 44, plan.a - 1, grade - 1, 116, m.plinth);
  clearW01Box(g, 15, 4, 50, plan.a - 5, grade - 4, 110);
  fillW01Box(g, 12, grade, 48, plan.a + 3, grade + 28, 112, m.brick);
  for (let dy = 0; dy <= 10; dy += 1) {
    const shrink = Math.round(dy * 0.9);
    fillW01Box(g, 13 + shrink, grade + 29 + dy, 50 + shrink, plan.a - shrink, grade + 29 + dy, 110 - shrink, m.brick);
  }
  // Tall corbelled square brick bakery chimney rising to y = 188
  fillW01Box(g, 18, grade + 36, 70, 36, 180, 90, m.brick);
  clearW01Box(g, 22, grade + 42, 74, 32, 178, 86);
  fillW01Box(g, 16, 178, 68, 38, 182, 92, m.quoin);
  fillW01Box(g, 21, 183, 73, 33, 186, 87, m.roofAlt);
  fillW01Box(g, 24, 186, 76, 30, 187, 84, 0xff7b2e, MAT_LAMP);

  // Structural arched brick oven firebox opening flush inside 1F west wall (ZERO loose loaves/peel!)
  clearW01Box(g, plan.a - 3, grade + 10, 73, plan.a + 4, grade + 22, 87);
  fillW01Box(g, plan.a - 5, grade + 10, 74, plan.a - 2, grade + 13, 86, 0xff6e24, MAT_LAMP);
  fillW01Box(g, plan.a + 3, grade + 23, 71, plan.a + 5, grade + 25, 89, m.quoin);

  // Front West asymmetric structural timber pastry window sill & pitched shingle awning hood (+Z relief)
  fillW01Box(g, plan.a + 8, grade + 10, plan.d + 1, core.mid - 22, grade + 13, plan.d + 7, m.plank);
  for (let s = 0; s <= 10; s += 1) {
    const ay = grade + 36 - Math.floor(s * 0.5);
    fillW01Box(g, plan.a + 6, ay, plan.d + 1 + s, core.mid - 20, ay + 1, plan.d + 1 + s, s % 3 === 0 ? m.roofAlt : m.roof);
  }

  // Rear (-Z) overhanging flour-sack hoist gable beam above service doorway
  fillW01Box(g, core.mid + 12, plan.plate - 8, plan.c - 10, core.mid + 15, plan.plate - 5, plan.c + 2, m.timber);

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['pastry_shopfront_hall', 'brickoven_kneading_chamber', 'flour_loft_quarters'],
    furnitureZones: [
      { floor: 0, x: plan.a + 14, z: 80, tag: 'domed_brick_bread_oven' },
      { floor: 0, x: plan.a + 28, z: 50, tag: 'dough_kneading_trough' },
      { floor: 1, x: plan.a + 26, z: 54, tag: 'baker_bedchamber' },
    ],
  });
}

function makeLa01CourtyardWaterLayout(lodLevel = 0) {
  const fx = 0;
  const fz = 3.875;
  const octagon = (cx, cz, a, b) =>
    Object.freeze([
      Object.freeze([cx + a, cz + b]),
      Object.freeze([cx + b, cz + a]),
      Object.freeze([cx - b, cz + a]),
      Object.freeze([cx - a, cz + b]),
      Object.freeze([cx - a, cz - b]),
      Object.freeze([cx - b, cz - a]),
      Object.freeze([cx + b, cz - a]),
      Object.freeze([cx + a, cz - b]),
    ]);
  const coarse = lodLevel > 0;
  const upperBottomY = coarse ? 1.125 : 1.0625;
  const upperLevelY = coarse ? 1.165 : 1.125;
  const upperRimY = 1.25;
  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'lower_basin',
        outlineXZ: octagon(fx, fz, 0.83, 0.344),
        bottomY: 0.125,
        levelY: 0.4,
        rimY: 0.5625,
        waveM: 0.024,
      }),
      Object.freeze({
        id: 'upper_basin',
        outlineXZ: octagon(fx, fz, 0.48, 0.2),
        bottomY: upperBottomY,
        levelY: upperLevelY,
        rimY: upperRimY,
        waveM: 0.018,
      }),
      Object.freeze({
        id: 'rear_intake',
        outlineXZ: Object.freeze([
          Object.freeze([2.21875, -7.40625]),
          Object.freeze([2.90625, -7.40625]),
          Object.freeze([2.90625, -6.28125]),
          Object.freeze([2.21875, -6.28125]),
        ]),
        bottomY: 0.5625,
        levelY: 0.7625,
        rimY: 0.9375,
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'center_jet',
        kind: 'jet',
        source: Object.freeze([fx, 1.875, fz]),
        receiver: 'upper_basin',
        landingXZ: Object.freeze([fx + 0.24, fz]),
        apexY: 2.58,
        widthM: 0.1,
      }),
      Object.freeze({
        id: 'cascade_south',
        kind: 'cascade',
        source: Object.freeze([fx, upperRimY, fz + 0.65625]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([fx, fz + 0.74]),
        widthM: 0.28,
        spanXZ: Object.freeze([1, 0]),
      }),
      Object.freeze({
        id: 'cascade_north',
        kind: 'cascade',
        source: Object.freeze([fx, upperRimY, fz - 0.65625]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([fx, fz - 0.74]),
        widthM: 0.28,
        spanXZ: Object.freeze([-1, 0]),
      }),
      Object.freeze({
        id: 'cascade_east',
        kind: 'cascade',
        source: Object.freeze([fx + 0.65625, upperRimY, fz]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([fx + 0.74, fz]),
        widthM: 0.28,
        spanXZ: Object.freeze([0, -1]),
      }),
      Object.freeze({
        id: 'cascade_west',
        kind: 'cascade',
        source: Object.freeze([fx - 0.65625, upperRimY, fz]),
        receiver: 'lower_basin',
        landingXZ: Object.freeze([fx - 0.74, fz]),
        widthM: 0.28,
        spanXZ: Object.freeze([0, 1]),
      }),
    ]),
  });
}

function buildLa01FountainAtriumCourtyard(id = la01FountainAtriumCourtyard.spec.id, ctx = {}) {
  const handle = la01FountainAtriumCourtyard.build(id, ctx);
  handle.waterLayout = makeLa01CourtyardWaterLayout(ctx?.lodLevel ?? 0);
  return handle;
}

const PART1_DESCRIPTOR_METRICS_BY_ID = buildBlueprintDescriptorMetricsIndex(DESCRIPTOR_METRICS);
function getW01Part1CachedMeta(id) {
  const row = PART1_DESCRIPTOR_METRICS_BY_ID.get(id);
  if (!row) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in pack_c9_world_event_and_estate_blueprints`);
  }
  if (!row.mastercraftMeta) {
    throw new Error(`Missing descriptorMetrics.json mastercraftMeta for "${id}" in pack_c9_world_event_and_estate_blueprints`);
  }
  return row.mastercraftMeta;
}

/* ============================================================================
 * Wave 12 (Carbon-08) Part 1 Builders (-1.0625m Slope Plinth, 4-Facade Relief & Procedural Shells)
 * ========================================================================== */

// W12 #1: c9_blp_whitebirch_spring_villa (Pale Birch Timber + West 3-Tier Hot Spring + 2F Veranda)
function buildWhitebirchSpringVillaW11(id, ctx) {
  const g = grid(214, 178, 178, VS);
  const m = makeW01Materials({
    plinth: 0x5c6468,
    wainscot: 0x768085,
    quoin: 0x8e989c,
    wall: 0xebe6db,
    timber: 0xa89b86,
    plank: 0xc8b493,
    floor1: 0xa68963,
    roof: 0x355c4d,
    shutter: 0x3f6e5c,
    brick: 0x757d82,
    silkA: 0x3c7563,
    silkB: 0xe6dec8,
  });
  const plan = { a: 48, b: 196, c: 22, d: 142, treads: 17, plate: 114, rise: 36, hip: false, kick: 5 };
  const core = buildW11TwoStoryShell(g, plan, m, {
    skipWestWindows: true,
    skipFrontWindows: false,
    skipEastService: true,
  });
  const gr = GRADE_W11;

  // Grounded front veranda stone terrace plinth (welds all 4 veranda posts into main plinth)
  g.box(plan.a + 12, 0, plan.d, plan.b - 12, gr - 1, plan.d + 16, m.plinth);
  g.clearBox(plan.a + 20, 4, plan.d + 4, plan.b - 20, gr - 4, plan.d + 12);

  // 2F Cantilevered white-birch front floral veranda & pier-grounded timber columns
  g.box(plan.a + 14, core.floor - 1, plan.d + 1, core.mid - 20, core.floor + 1, plan.d + 14, m.plank);
  g.box(core.mid + 20, core.floor - 1, plan.d + 1, plan.b - 14, core.floor + 1, plan.d + 14, m.plank);
  g.box(core.mid - 20, core.floor - 1, plan.d + 12, core.mid + 20, core.floor + 1, plan.d + 16, m.plank);
  for (const vx of [plan.a + 16, core.mid - 22, core.mid + 22, plan.b - 16]) {
    g.box(vx - 1, gr, plan.d + 12, vx + 1, core.floor, plan.d + 14, m.timber);
  }
  for (let bx = plan.a + 15; bx <= plan.b - 15; bx += 6) {
    const zRail = Math.abs(bx - core.mid) <= 20 ? plan.d + 16 : plan.d + 14;
    g.box(bx, core.floor + 2, zRail, bx + 1, core.floor + 13, zRail, m.timber);
  }
  g.box(plan.a + 14, core.floor + 13, plan.d + 14, core.mid - 20, core.floor + 14, plan.d + 15, m.timber);
  g.box(core.mid + 20, core.floor + 13, plan.d + 14, plan.b - 14, core.floor + 14, plan.d + 15, m.timber);
  g.box(core.mid - 20, core.floor + 13, plan.d + 16, core.mid + 20, core.floor + 14, plan.d + 17, m.timber);

  // West 3-tier stepped river-stone mountain hot-spring cascade & bamboo spout (-1.0625m deep plinth, hollowed core)
  g.box(12, 0, 28, plan.a, gr - 1, 134, m.plinth);
  g.clearBox(18, 4, 34, plan.a - 6, gr - 4, 128);
  const pools = [
    { z0: 30, z1: 62, h: 16 },
    { z0: 63, z1: 98, h: 11 },
    { z0: 99, z1: 132, h: 7 },
  ];
  for (const p of pools) {
    g.box(14, gr, p.z0, plan.a - 1, gr + p.h, p.z1, m.wainscot);
    g.box(18, gr + 2, p.z0 + 4, plan.a - 5, gr + p.h - 1, p.z1 - 4, paint('glaze', 0x58c4d8), MAT_GLASS);
    g.box(24, gr + p.h - 1, p.z1 - 3, 36, gr + p.h, p.z1, 0x8be4f0, MAT_GLASS);
  }
  // Bamboo spring spout feeding upper hot-spring pool
  g.box(26, gr + 16, 28, 29, gr + 26, 31, 0x6b8e4e);
  g.box(27, gr + 23, 31, 28, gr + 24, 38, 0x6b8e4e);
  g.box(27, gr + 16, 37, 28, gr + 22, 38, 0x8be4f0, MAT_GLASS);

  // East (+X) service terrace portal & welded timber awning for 4-facade architectural rhythm
  stampW11ServiceDoorX(g, plan.b, gr, 82, 1, m);
  g.box(plan.b - 1, gr + 32, 70, plan.b + 9, gr + 34, 94, m.timber);

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['birch_spring_tea_salon_1f', 'herbal_infusion_parlor_1f', 'veranda_canopy_bedroom_2f'],
    furnitureZones: [
      { floor: 0, x: plan.a + 38, z: 86, tag: 'birch_tea_lounge' },
      { floor: 0, x: core.partX + 20, z: 78, tag: 'spring_kettle_counter' },
      { floor: 1, x: plan.a + 28, z: 54, tag: 'birch_master_bed' },
    ],
  });
}

// W12 #2: c9_blp_silk_dyehouse_branch (Upturned Tile Roof + East Dyeing Patio, Stone Vats & Silk Drying Gantry)
function buildSilkDyehouseBranchW11(id, ctx) {
  const g = grid(236, 178, 172, VS);
  const m = makeW01Materials({
    plinth: 0x575350,
    wainscot: 0x736c66,
    quoin: 0x8c847c,
    wall: 0xf2ece1,
    timber: 0x4d3224,
    plank: 0x966b46,
    floor1: 0x7d5839,
    roof: 0x9e3038,
    roofAlt: 0x3b4d5e,
    shutter: 0x30586e,
    brick: 0x8c4638,
    silkA: 0xc22f42,
    silkB: 0x2b5c8f,
  });
  const plan = { a: 16, b: 164, c: 20, d: 144, treads: 17, plate: 114, rise: 38, hip: false, kick: 6 };
  const core = buildW11TwoStoryShell(g, plan, m, {
    skipEastWindows: true,
    skipEastService: true,
  });
  const gr = GRADE_W11;

  // East Dyeworks Patio (-1.0625m deep stepped plinth welded to main plinth, hollowed vault)
  g.box(plan.b - 1, 0, 26, 224, gr - 1, 134, m.cobble);
  g.clearBox(plan.b + 7, 4, 32, 218, gr - 4, 128);
  const vats = [
    { z: 34, dye: 0xb8283c },
    { z: 60, dye: 0x244d8a },
  ];
  for (const v of vats) {
    g.box(174, gr, v.z, 200, gr + 10, v.z + 18, m.quoin);
    g.box(177, gr + 7, v.z + 3, 197, gr + 10, v.z + 15, paint('glaze', v.dye), MAT_GLASS);
    g.box(187, gr + 10, v.z + 8, 189, gr + 22, v.z + 10, m.plank);
  }

  // Tall timber silk-drying gantry (z = 88..128, y = gr..gr+54) with 4 clean hanging silk panels (low vertex cost)
  for (const gx of [172, 218]) {
    for (const gz of [88, 126]) {
      g.box(gx, gr, gz, gx + 3, gr + 54, gz + 3, m.timber);
    }
  }
  g.box(170, gr + 52, 88, 221, gr + 54, 91, m.timber);
  g.box(170, gr + 52, 126, 221, gr + 54, 129, m.timber);
  g.box(171, gr + 52, 88, 174, gr + 54, 129, m.timber);
  g.box(217, gr + 52, 88, 220, gr + 54, 129, m.timber);
  const silkPaints = [m.silkA, m.silkB, paint('silk', 0xe0b243), paint('silk', 0x3b8a6e)];
  for (let i = 0; i < 4; i += 1) {
    const beamZ = 95 + i * 9;
    g.box(171, gr + 53, beamZ, 220, gr + 54, beamZ + 1, m.plank);
    g.box(179, gr + 16, beamZ, 211, gr + 52, beamZ + 1, silkPaints[i]);
    g.box(181, gr + 14, beamZ + 1, 209, gr + 24, beamZ + 2, silkPaints[i]);
  }

  // West (-X) timber delivery porch & welded awning for 4-facade relief
  stampW11ServiceDoorX(g, plan.a, gr, 80, -1, m);
  g.box(plan.a - 8, gr + 32, 68, plan.a + 1, gr + 34, 92, m.timber);

  return finalizeW11House(id, g, ctx, plan, core, {
    thresholdPaint: m.cobble,
    rooms: ['jacquard_loom_showroom_1f', 'madder_indigo_dyeroom_1f', 'tailor_silk_salon_2f'],
    furnitureZones: [
      { floor: 0, x: core.partX + 18, z: 54, tag: 'treadle_silk_loom' },
      { floor: 0, x: plan.a + 44, z: 86, tag: 'silk_bolt_counter' },
      { floor: 1, x: core.partX + 20, z: 48, tag: 'tailor_fitting_loft' },
    ],
  });
}

/* ============================================================================
 * Measured Tight Span & Origin Registry + Upgrade Entry Mapper
 * ========================================================================== */

function la08Part1Spec(mod, span) {
  return {
    isLa08: true,
    minY: 0,
    span,
    spec: mod.spec,
    facadePlan: mod.facadePlan,
    interiorMeta: mod.interiorMeta,
    build: (_id, ctx = {}) => mod.build(ctx),
  };
}

const _PBR_OPAQUE_SOLID = new Set(['ashlar', 'stone', 'plaster', 'timber', 'tile', 'silk', 'soil', 'thatch']);
const _PBR_METAL = new Set(['forged_metal', 'iron', 'brass', 'metal', 'steel', 'bronze', 'copper', 'gold', 'silver']);
const _PBR_MATTE_ORGANIC = new Set(['foliage', 'fabric', 'cloth', 'leaf', 'fur']);

function classifyStaticPbrBucket(rawKey, foldOrganic = false) {
  const key = String(rawKey || '').trim().toLowerCase();
  if (_PBR_OPAQUE_SOLID.has(key)) return { bucket: 'opaque_solid', canonicalKey: 'ashlar' };
  if (_PBR_METAL.has(key)) return { bucket: 'metal', canonicalKey: 'forged_metal' };
  if (_PBR_MATTE_ORGANIC.has(key)) {
    return foldOrganic ? { bucket: 'opaque_solid', canonicalKey: 'ashlar' } : { bucket: 'matte_organic', canonicalKey: key };
  }
  if (key === 'emissive_lamp') return { bucket: 'emissive_lamp', canonicalKey: 'emissive_lamp' };
  return null;
}

function consolidateNodeBuffers(node, kineticNames, foldOrganic = false) {
  const origBufs = node?.buffers;
  if (!Array.isArray(origBufs) || origBufs.length <= 1) return false;
  const groups = new Map();
  const ordered = [];
  const mergedPosArrays = new Set();
  for (const buf of origBufs) {
    const cls = !buf?.name && !kineticNames.has(buf?.name) ? classifyStaticPbrBucket(buf?.materialKey, foldOrganic) : null;
    if (!cls || !buf?.positions || !buf?.normals || !buf?.colors || !buf?.indices) {
      ordered.push({ single: buf });
      continue;
    }
    let grp = groups.get(cls.bucket);
    if (!grp) {
      grp = { key: cls.canonicalKey, bufs: [] };
      groups.set(cls.bucket, grp);
      ordered.push(grp);
    }
    grp.bufs.push(buf);
  }
  const nextBufs = [];
  const newMirrorChildren = [];
  for (const item of ordered) {
    if (item.single) {
      nextBufs.push(item.single);
      continue;
    }
    if (item.bufs.length === 1) {
      nextBufs.push(item.bufs[0]);
      continue;
    }
    let totalPos = 0;
    let totalIdx = 0;
    let totalQuads = 0;
    let bMin = null;
    let bMax = null;
    for (const b of item.bufs) {
      totalPos += b.positions.length;
      totalIdx += b.indices.length;
      totalQuads += b.quadCount ?? Math.floor(b.indices.length / 6);
      mergedPosArrays.add(b.positions);
      if (b.bounds?.min && b.bounds?.max) {
        bMin = bMin
          ? { x: Math.min(bMin.x, b.bounds.min.x), y: Math.min(bMin.y, b.bounds.min.y), z: Math.min(bMin.z, b.bounds.min.z) }
          : { ...b.bounds.min };
        bMax = bMax
          ? { x: Math.max(bMax.x, b.bounds.max.x), y: Math.max(bMax.y, b.bounds.max.y), z: Math.max(bMax.z, b.bounds.max.z) }
          : { ...b.bounds.max };
      }
    }
    const vCount = totalPos / 3;
    const positions = new Float32Array(totalPos);
    const normals = new Float32Array(totalPos);
    const colors = new Float32Array(totalPos);
    const indices = vCount > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
    let pOff = 0;
    let iOff = 0;
    let vOff = 0;
    for (const b of item.bufs) {
      positions.set(b.positions, pOff);
      normals.set(b.normals, pOff);
      colors.set(b.colors, pOff);
      for (let i = 0; i < b.indices.length; i += 1) {
        indices[iOff + i] = b.indices[i] + vOff;
      }
      pOff += b.positions.length;
      iOff += b.indices.length;
      vOff += b.positions.length / 3;
    }
    nextBufs.push({
      materialKey: item.key,
      positions,
      normals,
      colors,
      indices,
      vertexCount: vCount,
      quadCount: totalQuads,
      triangleCount: totalIdx / 3,
      ...(bMin && bMax ? { bounds: { min: bMin, max: bMax } } : {}),
    });
    newMirrorChildren.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${item.key}`,
      materialKey: item.key,
      sharedMaterialKey: item.key,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: vCount },
          normal: { array: normals, itemSize: 3, count: vCount },
          color: { array: colors, itemSize: 3, count: vCount },
        },
        index: { array: indices, count: indices.length },
        vertexCount: vCount,
        quadCount: totalQuads,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }
  if (nextBufs.length === origBufs.length) return false;
  const keptChildren = Array.isArray(node.children)
    ? node.children.filter((c) => {
        const posArr = c?.geometry?.attributes?.position?.array;
        return !(posArr && mergedPosArrays.has(posArr) && !kineticNames.has(c?.name));
      })
    : [];
  node.buffers = nextBufs;
  node.children = [...newMirrorChildren, ...keptChildren];
  return true;
}

function countTreeBuffers(node, seen = new Set()) {
  if (!node || typeof node !== 'object' || seen.has(node)) return 0;
  seen.add(node);
  let total = Array.isArray(node.buffers) ? node.buffers.length : 0;
  if (Array.isArray(node.children)) {
    for (const c of node.children) {
      if (Array.isArray(c?.buffers) && c.buffers.length) total += countTreeBuffers(c, seen);
    }
  }
  return total;
}

function consolidateStaticPbrBuffers(handle) {
  const obj = handle?.object3D;
  if (!obj || countTreeBuffers(obj) <= 6) return handle;
  const kineticNames = new Set(
    (Array.isArray(handle.kineticParts) ? handle.kineticParts : [])
      .map((p) => p?.node)
      .filter((n) => typeof n === 'string' && n.length > 0)
  );
  const runPass = (foldOrganic) => {
    let changed = consolidateNodeBuffers(obj, kineticNames, foldOrganic);
    if (Array.isArray(obj.children)) {
      for (const c of obj.children) {
        if (Array.isArray(c?.buffers) && c.buffers.length) {
          if (consolidateNodeBuffers(c, kineticNames, foldOrganic)) changed = true;
        }
      }
    }
    return changed;
  };
  let changed = runPass(false);
  if (countTreeBuffers(obj) > 6 && runPass(true)) changed = true;
  if (changed) {
    const totalCalls = countTreeBuffers(obj);
    if (handle.stats && typeof handle.stats === 'object') {
      handle.stats = Object.freeze({ ...handle.stats, drawCalls: totalCalls });
    }
    if (obj.stats && typeof obj.stats === 'object' && !Object.isFrozen(obj.stats)) {
      obj.stats.drawCalls = totalCalls;
    }
  }
  return handle;
}

function wrapPart1Build(buildFn) {
  return (id, ctx) => consolidateStaticPbrBuffers(buildFn(id, ctx));
}

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  c9_blp_vineyard_estate_manor: {
    ...la01VineyardEstateManor.spec,
    stairRise: 2,
    roomKit: la01VineyardEstateManor.roomKit,
    build: wrapPart1Build(la01VineyardEstateManor.build),
  },
  c9_blp_whitebirch_spring_villa: la08Part1Spec(la08WhitebirchVilla, [192, 147, 147]),
  c9_blp_highland_hearth_manor: la08Part1Spec(la08HighlandManor, [204, 155, 153]),
  c9_blp_baycliff_belvedere_villa: la08Part1Spec(la08BaycliffVilla, [220, 149, 148]),
  c9_blp_windmill_granary_estate: {
    ...la01WindmillGranaryEstate.spec,
    roomKit: la01WindmillGranaryEstate.roomKit,
    build: wrapPart1Build(la01WindmillGranaryEstate.build),
  },
  c9_blp_fountain_atrium_courtyard: {
    ...la01FountainAtriumCourtyard.spec,
    roomKit: la01FountainAtriumCourtyard.roomKit,
    build: wrapPart1Build(buildLa01FountainAtriumCourtyard),
  },
  c9_blp_seaview_tavern_branch: {
    ...la01SeaviewTavernBranch.spec,
    roomKit: la01SeaviewTavernBranch.roomKit,
    build: wrapPart1Build(la01SeaviewTavernBranch.build),
  },
  c9_blp_waterwheel_smithy_branch: {
    ...la01WaterwheelSmithyBranch.spec,
    stairRise: 2,
    roomKit: la01WaterwheelSmithyBranch.roomKit,
    build: wrapPart1Build(la01WaterwheelSmithyBranch.build),
  },
  c9_blp_glasshouse_tea_parlor: {
    ...la01GlasshouseTeaParlor.spec,
    roomKit: la01GlasshouseTeaParlor.roomKit,
    build: wrapPart1Build(la01GlasshouseTeaParlor.build),
  },
  c9_blp_huntgear_tannery_branch: la08Part1Spec(la08HuntgearTannery, [202, 152, 143]),
  c9_blp_corner_horology_branch: la08Part1Spec(la08CornerHorology, [203, 202, 146]),
  c9_blp_silk_dyehouse_branch: la08Part1Spec(la08SilkDyehouse, [212, 147, 144]),
  c9_blp_brickoven_bakery_branch: la08Part1Spec(la08BrickovenBakery, [178, 176, 140]),
  c9_blp_antiquarian_tome_branch: {
    ...la01AntiquarianTomeBranch.spec,
    stairRise: 2,
    roomKit: la01AntiquarianTomeBranch.roomKit,
    build: wrapPart1Build(la01AntiquarianTomeBranch.build),
  },
});

for (const [id, cfg] of Object.entries(PART1_MASTERCRAFT_SPECS)) {
  if (!cfg.isLa08 && (cfg.isW01 || cfg.isW11)) {
    getW01Part1CachedMeta(id);
  }
}

export function upgradePart1BlueprintEntry(entry) {
  const cfg = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;

  if (cfg.isLa08) {
    const upgraded = upgrade(entry, cfg.build, VS, cfg.span, {
      allowSubmergedBelowZero: true,
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
    });
    const base = entry.buildingMeta;
    const halfW = upgraded.bounds.max.x;
    const halfD = upgraded.bounds.max.z;
    const doorW = cfg.spec.doorClearWidthM ?? base.doorClearWidthM;
    const doorH = cfg.spec.doorClearHeightM ?? base.doorClearHeightM;
    const portals = Object.freeze(
      base.portals.map((p) =>
        Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: +(doorH * 0.5).toFixed(4), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        })
      )
    );
    const floor0 = base.floors[0];
    const floors = Object.freeze([
      Object.freeze({
        ...floor0,
        bottomY: 0,
        topY: 0,
        y: 0,
        minX: +(-halfW + 0.5).toFixed(4),
        maxX: +(halfW - 0.5).toFixed(4),
        minZ: +(-halfD + 0.5).toFixed(4),
        maxZ: +(halfD - 0.5).toFixed(4),
      }),
    ]);
    const buildingMeta = Object.freeze({
      ...base,
      stories: cfg.spec.stories ?? base.stories,
      voxelSizeMeters: VS,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      foundationSkirtMeters: 0,
      colliders: upgraded.colliders,
      portals,
      floors,
    });
    return Object.freeze({ ...upgraded, buildingMeta });
  }

  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const [a, b, c, d] = cfg.plan;
  const mid = Math.floor((a + b) / 2);
  const [xMin, zMin] = cfg.origin;
  const { span } = cfg;
  const minY = cfg.minY ?? (cfg.isW11 ? ORIGIN_Y_W11 : cfg.isW01 ? ORIGIN_Y_W01 : -0.25);
  const upperTopY = +((cfg.treads * (cfg.stairRise ?? 3)) * VS).toFixed(4);

  const X = (i) => +(((i - xMin - span[0] / 2) * VS).toFixed(5));
  const Z = (i) => +(((i - zMin - span[2] / 2) * VS).toFixed(5));

  const doorW = cfg.doorW ?? (30 / 16);
  const doorH = cfg.doorH ?? (45 / 16);

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: X(mid + 0.5), y: +(doorH * 0.5).toFixed(4), z: Z(d + 1) }),
        width: doorW,
        height: doorH,
        thresholdY: 0,
      })
    )
  );

  const colliders = [];
  const addWall = (x0, z0, x1, z1, y0 = 0, y1 = 6.2) => {
    colliders.push(
      Object.freeze({
        ...base.colliders[0],
        id: `${entry.id}_v3_wall_${colliders.length}`,
        tag: y0 < 0 ? 'foundation_plinth' : 'wall_masonry',
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: X(x0), y: y0, z: Z(z0) }),
          max: Object.freeze({ x: X(x1), y: y1, z: Z(z1) }),
        }),
      })
    );
  };

  addWall(a - 3, c - 3, b + 4, d + 4, minY, 0);
  addWall(a, c, b + 1, c + 5);
  addWall(a, c, a + 5, d + 1);
  addWall(b - 4, c, b + 1, d + 1);
  addWall(a, d - 4, mid - 15, d + 1);
  addWall(mid + 16, d - 4, b + 1, d + 1);
  addWall(mid - 15, d - 4, mid + 16, d + 1, doorH, 6.2);

  const frozenColliders = Object.freeze(colliders);
  const floors = Object.freeze([
    Object.freeze({
      ...floor0,
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: X(a + 5),
      maxX: X(b - 4),
      minZ: Z(c + 5),
      maxZ: Z(d - 4),
    }),
    Object.freeze({
      ...floor0,
      id: floor0.id + 1,
      floorId: 1,
      bottomY: +(upperTopY - 0.1875).toFixed(4),
      topY: upperTopY,
      y: upperTopY,
      minX: X(a + 5),
      maxX: X(b - 4),
      minZ: Z(c + 5),
      maxZ: Z(d - 4),
    }),
  ]);

  const buildingMeta = Object.freeze({
    ...base,
    stories: 2,
    voxelSizeMeters: VS,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    foundationSkirtMeters: minY,
    colliders: frozenColliders,
    portals,
    floors,
  });

  const w01Extra = (cfg.isW01 || cfg.isW11) ? getW01Part1CachedMeta(entry.id) : {};

  const upgraded = upgrade(entry, cfg.build, VS, span, {
    colliders: frozenColliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
    ...(cfg.roomKit ? { roomKit: cfg.roomKit } : {}),
    ...w01Extra,
  });

  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: minY,
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(upgraded.bounds.max.y + minY).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });

  return Object.freeze({
    ...upgraded,
    bounds: shiftedBounds,
  });
}
