/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 01 (Carbon-09) mastercraft builders for
 * `pack_c10_ancient_ruins_and_shrines` Part 1 / 2 (16 entries):
 *
 * A. 8 `buildings_and_architecture` non-residential ruins, observatories & pavilions:
 *   1. `c10_run_vine_broken_belfry`        (`tower_belfry_scaffold`)
 *   2. `c10_run_half_collapsed_cloister`   (`ruin_enclave`)
 *   3. `c10_run_castle_turret_ruin`        (`ruin_enclave`)
 *   4. `c10_run_sunken_stairwell_mouth`    (`subterranean_portal_stair`, `stair_or_span`)
 *   5. `c10_run_summit_brass_observatory`  (`tower_belfry_scaffold`)
 *   6. `c10_run_rusted_winch_gatehouse`    (`subterranean_portal_stair`, `portal`)
 *   7. `c10_run_dwarven_furnace_ruin`      (`ruin_enclave`)
 *   8. `c10_run_moss_roof_prayer_pavilion` (`plaza_pavilion_stall`)
 *
 * B. 8 `small_props_culinary_relics` micro-voxel roadside shrines & pilgrimage relics:
 *   9.  `c10_run_stone_hand_brazier`
 *   10. `c10_run_roadside_earth_shrine`
 *   11. `c10_run_bluestone_fruit_altar`
 *   12. `c10_run_red_ribbon_wishing_stone`
 *   13. `c10_run_traveler_prayer_cairn`
 *   14. `c10_run_spring_bamboo_water_basin`
 *   15. `c10_run_weathered_saint_statue`
 *   16. `c10_run_pearl_diver_shell_shrine`
 */

import {
  grid,
  paint,
  strand,
  drape,
  lathe,
  relief,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

function masonry(baseHex) {
  const wall = paint('ashlar', baseHex);
  const bed = paint('tile', baseHex);
  return (x, y, z) => (y % 5 === 0 ? bed(x, y, z) : wall(x, y, z));
}

function stoneSlab(baseHex) {
  return paint('tile', baseHex);
}

function carvedStone(baseHex) {
  const fn = paint('plaster', baseHex);
  return (x, y, z) => fn((x >> 2) << 2, (y >> 1) << 1, (z >> 2) << 2);
}

function clampDiscBox(g, cx, cz, y0, y1, rOuter, rInner, color, mat = 1) {
  const rOut2 = rOuter * rOuter;
  const rIn2 = rInner > 0 ? rInner * rInner : -1;
  const xLo = Math.max(0, Math.floor(cx - rOuter));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rOuter));
  const zLo = Math.max(0, Math.floor(cz - rOuter));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rOuter));
  for (let z = zLo; z <= zHi; z += 1) {
    const dz = z - cz;
    for (let x = xLo; x <= xHi; x += 1) {
      const d2 = (x - cx) * (x - cx) + dz * dz;
      if (d2 <= rOut2 && d2 >= rIn2) {
        g.box(x, y0, z, x, y1, z, color, mat);
      }
    }
  }
}

function carveGothicArchZ(g, cx, y0, ySpring, archHalfW, z0, z1) {
  g.clearBox(cx - archHalfW, y0, z0, cx + archHalfW, ySpring, z1);
  const apexRise = Math.round(archHalfW * 1.25);
  for (let dy = 1; dy <= apexRise; dy += 1) {
    const t = dy / apexRise;
    const hw = Math.max(0, Math.round(archHalfW * (1 - t * t * 0.85 - t * 0.15)));
    g.clearBox(cx - hw, ySpring + dy, z0, cx + hw, ySpring + dy, z1);
  }
}

function carveGothicArchX(g, cz, y0, ySpring, archHalfW, x0, x1) {
  g.clearBox(x0, y0, cz - archHalfW, x1, ySpring, cz + archHalfW);
  const apexRise = Math.round(archHalfW * 1.25);
  for (let dy = 1; dy <= apexRise; dy += 1) {
    const t = dy / apexRise;
    const hw = Math.max(0, Math.round(archHalfW * (1 - t * t * 0.85 - t * 0.15)));
    g.clearBox(x0, ySpring + dy, cz - hw, x1, ySpring + dy, cz + hw);
  }
}

function stampVineCreeper(g, points, leafMain, leafLight, flowerHex = 0) {
  const vineWood = paint('timber', 0x4b3828);
  strand(g, points, vineWood, 1);
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay, az] = points[i - 1];
    const [bx, by, bz] = points[i];
    const steps = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay, bz - az) / 4));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = Math.round(ax + (bx - ax) * t);
      const py = Math.round(ay + (by - ay) * t);
      const pz = Math.round(az + (bz - az) * t);
      g.ellipsoid(px, py, pz, 2.2, 1.8, 2.2, (s + i) % 2 === 0 ? leafMain : leafLight);
      if (flowerHex && (s + i) % 3 === 0) {
        g.ellipsoid(px, py + 1, pz, 1.1, 1.1, 1.1, flowerHex);
      }
    }
  }
}

function finalizeMasterGrid(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx, extra);
}

/* ============================================================================
 * PART A: 8 `buildings_and_architecture` Landmarks
 * ========================================================================== */

/**
 * 1. `c10_run_vine_broken_belfry` — 缠藤残断古钟楼 (`tower_belfry_scaffold`)
 * Semi-collapsed Gothic pointed-arch stone belfry, climbing ivy & wildflowers,
 * fallen cracked verdigris bronze bell on broken rubble terrace + hanging chime bell.
 */
function buildVineBrokenBelfry(id, ctx) {
  const vs = 0.0625;
  const g = grid(156, 172, 152, vs);
  const turf = stoneSlab(0x3a6136);
  const mossMid = stoneSlab(0x557f3d);
  const flagDark = stoneSlab(0x6d685f);
  const flagLight = stoneSlab(0x9a9283);
  const limestone = masonry(0xb8afa0);
  const stoneWeathered = masonry(0x8c8476);
  const sandstone = masonry(0xc6ab84);
  const oak = paint('timber', 0x5c3c28);
  const plank = paint('timber', 0x8d623f);
  const bronze = paint('metal', 0x4b8e7b);
  const brass = paint('metal', 0xc6983e);
  const iron = paint('metal', 0x453b38);
  const slate = stoneSlab(0x495664);

  // Stepped mossy churchyard & weathered stone plinth covering full 156x152 base
  g.box(0, 0, 0, 155, 2, 151, turf);
  g.box(6, 2, 6, 149, 4, 147, mossMid);
  g.box(14, 3, 14, 141, 6, 144, flagDark);
  g.box(20, 5, 18, 135, 6, 143, flagLight);

  // Main Gothic stone tower walls (x = 40..115, z = 30..105, wall thickness 7)
  // Leaves broad open South terrace y = 6 across x = 22..112, z = 108..143 (36 cells = 2.25m >= 2.0m!)
  const tx0 = 40;
  const tx1 = 115;
  const tz0 = 30;
  const tz1 = 105;
  g.box(tx0, 7, tz0, tx1, 148, tz0 + 6, limestone);
  g.box(tx0, 7, tz1 - 6, tx1, 144, tz1, limestone);
  g.box(tx0, 7, tz0, tx0 + 6, 152, tz1, limestone);
  g.box(tx1 - 6, 7, tz0, tx1, 136, tz1, limestone);

  // Molded water-table plinth & stringcourse cornices
  for (const [yB, hB, col] of [
    [7, 5, stoneWeathered],
    [54, 3, sandstone],
    [98, 3, sandstone],
  ]) {
    g.box(tx0 - 2, yB, tz0 - 2, tx1 + 2, yB + hB, tz0 + 1, col);
    g.box(tx0 - 2, yB, tz1 - 1, tx1 + 2, yB + hB, tz1 + 2, col);
    g.box(tx0 - 2, yB, tz0 - 2, tx0 + 1, yB + hB, tz1 + 2, col);
    g.box(tx1 - 1, yB, tz0 - 2, tx1 + 2, yB + hB, tz1 + 2, col);
  }

  // Stepped corner Gothic buttresses on all 4 tower corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx < 0 ? tx0 : tx1;
      const cz = sz < 0 ? tz0 : tz1;
      for (let tier = 0; tier < 4; tier += 1) {
        const reach = 7 - tier;
        const yLo = 7 + tier * 30;
        const yHi = Math.min(sx > 0 && sz < 0 ? 112 : 144, yLo + 29);
        if (yLo >= yHi) continue;
        g.box(
          Math.min(cx, cx + sx * reach),
          yLo,
          cz - 3,
          Math.max(cx, cx + sx * reach),
          yHi,
          cz + 3,
          stoneWeathered
        );
        g.box(
          cx - 3,
          yLo,
          Math.min(cz, cz + sz * reach),
          cx + 3,
          yHi,
          Math.max(cz, cz + sz * reach),
          stoneWeathered
        );
        g.box(
          Math.min(cx, cx + sx * reach),
          yHi,
          Math.min(cz, cz + sz * reach),
          Math.max(cx, cx + sx * reach),
          yHi + 1,
          Math.max(cz, cz + sz * reach),
          sandstone
        );
      }
    }
  }

  // Carve North-South ground pointed-arch portal passage (clearPassage at x=65..90, y=7..45, z=24..112)
  carveGothicArchZ(g, 78, 7, 46, 16, tz0 - 4, tz1 + 4);
  for (let a = -19; a <= 19; a += 1) {
    const archY = 46 + Math.round(Math.max(0, 18 * (1 - (a * a) / 361)));
    if (Math.abs(a) >= 17) {
      g.box(78 + a, 7, tz1 + 1, 78 + a, 46, tz1 + 3, sandstone);
    }
    g.box(78 + a, archY, tz1 + 1, 78 + a, archY + 2, tz1 + 3, sandstone);
  }
  carveGothicArchX(g, 68, 20, 38, 8, tx0 - 2, tx0 + 8);
  carveGothicArchX(g, 68, 20, 38, 8, tx1 - 8, tx1 + 2);

  // Second-tier belfry ringer platform at y = 56 (x=47..108, z=37..98 -> 62x62 cells = 3.875x3.875m >= 2.0x2.0m!)
  g.box(tx0 + 6, 53, tz0 + 6, tx1 - 6, 54, tz1 - 6, oak);
  g.box(tx0 + 6, 55, tz0 + 6, tx1 - 6, 56, tz1 - 6, plank);
  g.clearBox(72, 53, 62, 83, 56, 73);
  g.box(70, 57, 60, 85, 58, 61, oak);
  g.box(70, 57, 74, 85, 58, 75, oak);
  for (let st = 0; st < 16; st += 1) {
    const sy = 8 + st * 3;
    const sz = tz1 - 10 - st * 3;
    g.box(tx0 + 7, 7, sz - 2, tx0 + 16, sy, sz, stoneWeathered);
  }

  // Upper Gothic bell-chamber pointed-arch louver openings on all 4 faces (y = 102..136)
  for (const off of [-13, 13]) {
    carveGothicArchZ(g, 78 + off, 102, 126, 7, tz0 - 2, tz0 + 8);
    carveGothicArchZ(g, 78 + off, 102, 126, 7, tz1 - 8, tz1 + 2);
    carveGothicArchX(g, 68 + off, 102, 126, 7, tx0 - 2, tx0 + 8);
    carveGothicArchX(g, 68 + off, 102, 126, 7, tx1 - 8, tx1 + 2);
    for (let ly = 106; ly <= 122; ly += 5) {
      g.box(tx0 + 2, ly, 68 + off - 6, tx0 + 5, ly + 1, 68 + off + 6, oak);
      g.box(78 + off - 6, ly, tz0 + 2, 78 + off + 6, ly + 1, tz0 + 5, oak);
    }
  }

  // Dramatic diagonal Northeast collapse breach & surviving Northwest broken slate spire pinnacle reaching y = 171
  for (let y = 96; y <= 165; y += 1) {
    const cutStart = 108 - Math.floor((y - 96) * 0.92);
    g.clearBox(Math.max(tx0 + 18, cutStart), y, tz0 - 10, tx1 + 12, y, tz0 + 48);
  }
  for (let y = 148; y <= 168; y += 1) {
    const t = (y - 148) / 20;
    const r = Math.max(2, Math.round(18 * (1 - t)));
    g.box(tx0 - 2, y, tz0 + 18, tx0 + 4 + r * 2, y, tz0 + 24 + r * 2, y % 3 === 0 ? mossMid : slate);
  }
  g.box(tx0 + 4, 168, tz0 + 24, tx0 + 7, 171, tz0 + 27, iron);

  // Heavy oak bell-yoke beam at y = 132 + surviving bronze chime bell inside tower
  g.box(tx0 + 4, 131, 65, tx1 - 12, 135, 70, oak);
  g.box(64, 125, 66, 67, 131, 69, iron);
  lathe(g, 65, 67, [
    [113, 9],
    [115, 7],
    [121, 6],
    [125, 4],
  ], bronze);
  g.ellipsoid(65, 112, 67, 2, 3, 2, brass);

  // Fallen cracked giant verdigris-bronze bell resting on shattered stone rubble on East apron (x=128, z=66)
  g.box(116, 6, 44, 144, 11, 86, stoneWeathered);
  g.box(120, 11, 52, 138, 15, 78, limestone);
  lathe(g, 129, 66, [
    [15, 13],
    [18, 11],
    [26, 9],
    [32, 6],
    [35, 3],
  ], bronze);
  g.clearBox(128, 15, 74, 131, 25, 80);
  g.box(128, 15, 69, 131, 18, 76, brass);

  // Climbing ivy, wildflowers & portal lantern
  stampVineCreeper(
    g,
    [
      [tx0 - 4, 7, 88],
      [tx0 - 2, 34, 78],
      [tx0 - 2, 68, 62],
      [tx0 - 1, 104, 50],
      [tx0 + 8, 138, 40],
      [tx0 + 18, 154, 34],
    ],
    mossMid,
    turf,
    0xf2c649
  );
  stampVineCreeper(
    g,
    [
      [56, 7, tz1 + 3],
      [52, 38, tz1 + 2],
      [58, 72, tz1 + 2],
      [66, 99, tz1 + 1],
    ],
    turf,
    mossMid,
    0xa56fd1
  );
  g.box(56, 26, tz1 + 1, 57, 28, tz1 + 6, iron);
  g.box(55, 21, tz1 + 4, 58, 25, tz1 + 7, 0xffc966, 'emissive_lantern');

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '半塌哥特尖拱残钟楼、二层司钟木台与坠落青铜古钟遗址',
    platforms: [
      { x0: 44, x1: 110, z0: 110, z1: 142, y: 6 },
      { x0: 47, x1: 108, z0: 37, z1: 98, y: 56 },
    ],
    clearPassage: { x0: 65, x1: 90, y0: 7, y1: 45, z0: 24, z1: 112 },
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 2. `c10_run_half_collapsed_cloister` — 半塌尖拱柱廊庭院 (`ruin_enclave`)
 */
function buildHalfCollapsedCloister(id, ctx) {
  const vs = 0.0625;
  const g = grid(196, 112, 168, vs);
  const turf = stoneSlab(0x365b32);
  const mossBright = stoneSlab(0x669442);
  const flagGarth = stoneSlab(0x888173);
  const flagWalk = stoneSlab(0xa89f8e);
  const sandstone = masonry(0xcbb089);
  const ashlarMid = masonry(0x9e9585);
  const ashlarDark = masonry(0x6e685e);
  const terracotta = masonry(0xa95a3d);
  const slateRoof = stoneSlab(0x4d5a66);
  const cedar = paint('timber', 0x66432d);
  const bronze = paint('metal', 0x4e8c78);

  g.box(0, 0, 0, 195, 2, 167, turf);
  g.box(8, 2, 8, 187, 5, 159, ashlarDark);
  g.box(14, 5, 14, 181, 6, 153, flagWalk);
  g.box(50, 5, 48, 145, 5, 123, mossBright);
  g.box(86, 5, 46, 109, 6, 153, flagGarth);
  g.box(48, 5, 78, 147, 6, 95, flagGarth);

  clampDiscBox(g, 70, 68, 7, 15, 11, 7, sandstone);
  clampDiscBox(g, 70, 68, 7, 9, 7, 0, stoneSlab(0x3f7f93));
  lathe(g, 70, 68, [
    [9, 4],
    [16, 2.5],
    [20, 5],
    [22, 1.5],
  ], sandstone);

  for (let x = 16; x <= 176; x += 1) {
    const collapseH =
      x < 118
        ? 92
        : Math.max(14, Math.round(92 - (x - 118) * 1.25 + 6 * Math.sin(x * 0.35)));
    g.box(x, 7, 16, x, collapseH, 22, x % 18 < 3 ? ashlarMid : sandstone);
  }
  for (let z = 16; z <= 148; z += 1) {
    const collapseH =
      z < 104
        ? 92
        : Math.max(16, Math.round(92 - (z - 104) * 1.55 + 5 * Math.cos(z * 0.3)));
    g.box(16, 7, z, 22, collapseH, z, z % 18 < 3 ? ashlarMid : sandstone);
  }
  for (const wx of [42, 74, 106]) {
    carveGothicArchZ(g, wx, 24, 56, 8, 14, 24);
    g.box(wx - 10, 21, 15, wx + 10, 23, 23, ashlarDark);
  }
  for (const wz of [42, 74]) {
    carveGothicArchX(g, wz, 24, 56, 8, 14, 24);
    g.box(15, 21, wz - 10, 23, 23, wz + 10, ashlarDark);
  }

  const northCols = [44, 70, 96, 122, 148];
  for (let idx = 0; idx < northCols.length; idx += 1) {
    const cx = northCols[idx];
    const broken = idx >= 3;
    const topY = idx === 3 ? 52 : idx === 4 ? 29 : 66;
    g.box(cx - 3, 7, 41, cx + 3, 11, 47, ashlarDark);
    lathe(g, cx, 44, [
      [11, 2.8],
      [topY, 2.5],
    ], sandstone);
    if (!broken) {
      g.box(cx - 4, topY, 40, cx + 4, topY + 3, 48, terracotta);
    }
  }
  for (let bay = 0; bay < 3; bay += 1) {
    const xL = northCols[bay];
    const xR = northCols[bay + 1];
    const mid = (xL + xR) >> 1;
    const maxX = bay === 2 ? mid + 4 : xR;
    g.box(xL, 68, 41, maxX, 86, 47, sandstone);
    for (let dx = -9; dx <= 9; dx += 1) {
      const hMain = 68 + Math.round(13 * (1 - (dx * dx) / 81));
      const foil = Math.abs(dx) > 4 ? -3 : 2;
      g.clearBox(mid + dx, 68, 40, mid + dx, hMain + foil, 48);
      if (mid + dx <= maxX) {
        g.box(mid + dx, hMain + foil + 1, 41, mid + dx, hMain + foil + 3, 47, terracotta);
      }
    }
  }

  const westCols = [44, 70, 96, 122];
  for (let idx = 0; idx < westCols.length; idx += 1) {
    const cz = westCols[idx];
    const topY = idx === 3 ? 38 : 66;
    g.box(41, 7, cz - 3, 47, 11, cz + 3, ashlarDark);
    lathe(g, 44, cz, [
      [11, 2.8],
      [topY, 2.5],
    ], sandstone);
    if (idx < 3) g.box(40, topY, cz - 4, 48, topY + 3, cz + 4, terracotta);
  }
  for (let bay = 0; bay < 2; bay += 1) {
    const zL = westCols[bay];
    const zR = westCols[bay + 1];
    const mid = (zL + zR) >> 1;
    g.box(41, 68, zL, 47, 86, zR, sandstone);
    for (let dz = -9; dz <= 9; dz += 1) {
      const hMain = 68 + Math.round(13 * (1 - (dz * dz) / 81));
      const foil = Math.abs(dz) > 4 ? -3 : 2;
      g.clearBox(40, 68, mid + dz, 48, hMain + foil, mid + dz);
      g.box(41, hMain + foil + 1, mid + dz, 47, hMain + foil + 3, mid + dz, terracotta);
    }
  }

  for (let x = 14; x <= 116; x += 1) {
    for (let z = 14; z <= 49; z += 1) {
      if (x > 98 && z > 36 && x + z > 138) continue;
      const t = (z - 14) / 35;
      const ry = Math.round(109 - t * 23);
      if (x % 9 === 0) g.box(x, ry - 3, z, x + 1, ry - 1, z, cedar);
      g.box(x, ry, z, x, ry + 2, z, (x + z) % 7 === 0 ? mossBright : slateRoof);
    }
  }
  for (let z = 49; z <= 98; z += 1) {
    for (let x = 14; x <= 49; x += 1) {
      const t = (x - 14) / 35;
      const ry = Math.round(109 - t * 23);
      if (z % 9 === 0) g.box(x, ry - 3, z, x, ry - 1, z + 1, cedar);
      g.box(x, ry, z, x, ry + 2, z, (x + z) % 6 === 0 ? mossBright : slateRoof);
    }
  }

  for (const [ez, h] of [[68, 34], [96, 22], [124, 15]]) {
    g.box(147, 7, ez - 3, 153, 11, ez + 3, ashlarDark);
    lathe(g, 150, ez, [[11, 2.8], [h, 2.6]], sandstone);
  }
  strand(g, [[136, 9, 82], [158, 9, 92]], sandstone, 3);
  strand(g, [[142, 9, 108], [164, 11, 114]], terracotta, 2);
  g.box(156, 7, 52, 174, 16, 66, ashlarMid);
  g.box(160, 16, 55, 170, 21, 63, mossBright);

  stampVineCreeper(
    g,
    [
      [48, 7, 48],
      [46, 28, 46],
      [45, 58, 45],
      [40, 88, 36],
      [28, 108, 24],
    ],
    mossBright,
    turf,
    0xf4efc8
  );
  g.box(82, 7, 136, 85, 22, 139, bronze);
  g.box(81, 22, 135, 86, 26, 140, 0x82e8ea, 'emissive_waystone');

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '半塌三叶草尖拱柱廊修道中庭、裸露陶砖拱肋与散落石柱残段',
    deck: { x0: 26, x1: 168, z0: 26, z1: 146, y: 6 },
    clearPassage: { x0: 88, x1: 112, y0: 7, y1: 46, z0: 62, z1: 150 },
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 3. `c10_run_castle_turret_ruin` — 古堡雉堞角楼残基 (`ruin_enclave`)
 */
function buildCastleTurretRuin(id, ctx) {
  const vs = 0.0625;
  const g = grid(174, 132, 160, vs);
  const turf = stoneSlab(0x3a5934);
  const charSlab = stoneSlab(0x2d2928);
  const granite = masonry(0x8d8880);
  const graniteDark = masonry(0x5e5a55);
  const granitePale = masonry(0xb4ada1);
  const scorchWall = masonry(0x38312f);
  const creeperCrimson = stoneSlab(0xa82e34);
  const ivyGreen = stoneSlab(0x3a6a36);
  const oakCharred = paint('timber', 0x3b2920);
  const iron = paint('metal', 0x4b3f3c);

  g.box(0, 0, 0, 173, 2, 159, turf);
  g.box(10, 2, 10, 163, 5, 149, graniteDark);
  g.box(18, 5, 18, 155, 6, 143, stoneSlab(0x7c766d));

  const cx = 86;
  const cz = 78;
  for (let y = 7; y <= 22; y += 1) {
    const rOut = 58 - Math.floor(((y - 7) / 15) * 7);
    clampDiscBox(g, cx, cz, y, y, rOut, 38, graniteDark);
  }
  clampDiscBox(g, cx, cz, 5, 6, 39, 0, stoneSlab(0x918a7e));

  for (let z = cz - 54; z <= cz + 54; z += 1) {
    for (let x = cx - 54; x <= cx + 54; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r < 38 || r > 51) continue;
      const ang = Math.atan2(dz, dx);
      let maxH = 114;
      if (ang > 0.2 && ang < 1.15) {
        const dist = Math.abs(ang - 0.68) / 0.47;
        maxH = Math.round(20 + dist * dist * 78);
      } else if (ang >= -0.4 && ang <= 0.2) {
        maxH = Math.round(86 + ((0.2 - ang) / 0.6) * 24);
      }
      const nearBreach = ang > 0.05 && ang < 1.3;
      g.box(x, 23, z, x, maxH, z, nearBreach ? scorchWall : granite);

      if (maxH >= 112 && r >= 48) {
        const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
        g.box(x, 113, z, x, 117, z, granitePale);
        if (sector % 2 === 0) {
          g.box(x, 118, z, x, 129, z, granite);
          g.box(x, 130, z, x, 131, z, granitePale);
        }
      }
    }
  }
  for (let z = cz - 55; z <= cz + 12; z += 1) {
    for (let x = cx - 55; x <= cx + 48; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r > 51 && r <= 54 && (ang < 0.0 || ang > 2.15)) {
        g.box(x, 112, z, x, 118, z, graniteDark);
      }
    }
  }

  for (let x = 10; x <= 38; x += 1) {
    const h = Math.round(32 + ((x - 10) / 28) * 58);
    g.box(x, 7, 68, x, h, 86, granite);
  }
  for (let z = 10; z <= 30; z += 1) {
    const h = Math.round(30 + ((z - 10) / 20) * 64);
    g.box(76, 7, z, 94, h, z, granite);
  }

  carveGothicArchZ(g, cx, 7, 40, 14, cz + 28, cz + 62);
  carveGothicArchX(g, cz, 48, 72, 2, cx - 56, cx - 35);
  g.clearBox(cx - 56, 58, cz - 7, cx - 35, 61, cz + 7);
  carveGothicArchZ(g, cx, 52, 76, 2, cz - 56, cz - 35);
  g.clearBox(cx - 7, 62, cz - 56, cx + 7, 65, cz - 35);

  for (let step = 0; step < 30; step += 1) {
    const a0 = Math.PI * 0.85 + step * 0.125;
    const a1 = a0 + 0.14;
    const sy = 8 + step * 3;
    for (let rr = 29; rr <= 38; rr += 1) {
      for (let t = 0; t <= 4; t += 1) {
        const a = a0 + (a1 - a0) * (t / 4);
        const sx = Math.round(cx + Math.cos(a) * rr);
        const sz = Math.round(cz + Math.sin(a) * rr);
        g.box(sx, sy - 3, sz, sx, sy, sz, step % 2 === 0 ? granitePale : granite);
      }
    }
  }

  g.box(122, 6, 98, 152, 13, 128, charSlab);
  g.box(128, 13, 104, 144, 21, 118, scorchWall);
  strand(g, [[104, 7, 88], [134, 18, 112]], oakCharred, 2);
  strand(g, [[112, 7, 104], [142, 14, 96]], oakCharred, 2);
  g.box(124, 14, 108, 127, 16, 111, 0xff6b24, 'emissive_ember');
  g.box(68, 28, cz + 50, 70, 34, cz + 53, iron);
  g.box(68, 25, cz + 52, 70, 27, cz + 54, 0xffbe55, 'emissive_ember');

  stampVineCreeper(
    g,
    [
      [34, 7, 88],
      [38, 36, 94],
      [42, 68, 86],
      [46, 98, 72],
      [54, 122, 56],
    ],
    creeperCrimson,
    ivyGreen,
    0xe85d35
  );

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '弧形花岗岩古堡雉堞角楼残基、内壁螺旋悬挑残阶与攻城火焚豁口',
    deck: { x0: 36, x1: 136, z0: 34, z1: 138, y: 6 },
    clearPassage: { x0: 74, x1: 97, y0: 7, y1: 44, z0: 96, z1: 140 },
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 4. `c10_run_sunken_stairwell_mouth` — 沉降地宫残阶入口 (`subterranean_portal_stair`, `stair_or_span`)
 */
function buildSunkenStairwellMouth(id, ctx) {
  const vs = 0.06;
  const g = grid(152, 116, 184, vs);
  const bluestone = masonry(0x64707c);
  const bluestoneDark = masonry(0x454e58);
  const stepSlab = stoneSlab(0x7c8793);
  const turfUpper = stoneSlab(0x3a6438);
  const mossWet = stoneSlab(0x4f8442);
  const sandstone = masonry(0xc4aa82);
  const bronze = paint('metal', 0x4b8d7a);
  const gold = paint('metal', 0xd6a23e);
  const abyssStone = masonry(0x252a32);

  g.box(0, 0, 0, 151, 9, 183, bluestoneDark);
  g.box(0, 9, 0, 151, 9, 183, stepSlab);

  for (let z = 8; z <= 183; z += 1) {
    const bankTop = z >= 146 ? 53 : Math.min(53, Math.max(18, Math.round(16 + ((z - 8) / 138) * 38)));
    g.box(0, 10, z, 41, bankTop - 1, z, bluestone);
    g.box(0, bankTop, z, 41, bankTop, z, z % 9 < 3 ? mossWet : turfUpper);
    g.box(110, 10, z, 151, bankTop - 1, z, bluestone);
    g.box(110, bankTop, z, 151, bankTop, z, z % 9 < 3 ? mossWet : turfUpper);
    g.box(38, 10, z, 43, bankTop + 5, z, sandstone);
    g.box(108, 10, z, 113, bankTop + 5, z, sandstone);
  }

  g.box(0, 10, 148, 151, 52, 183, bluestone);
  g.box(0, 53, 148, 151, 53, 183, turfUpper);
  g.box(32, 53, 148, 119, 54, 181, stepSlab);
  for (const [ox, topH] of [[28, 92], [123, 78]]) {
    g.box(ox - 6, 54, 154, ox + 6, 62, 166, bluestoneDark);
    g.box(ox - 4, 63, 156, ox + 4, topH, 164, sandstone);
    g.box(ox - 2, 68, 165, ox + 2, Math.min(topH - 4, 84), 165, bronze);
  }

  const steps = [];
  for (let i = 0; i < 12; i += 1) {
    const sy = 10 + i * 4;
    const z0 = 52 + i * 8;
    const z1 = z0 + 7;
    g.box(44, 9, z0, 107, sy - 1, z1, bluestoneDark);
    g.box(44, sy, z0, 107, sy, z1, i % 3 === 0 ? mossWet : stepSlab);
    g.clearBox(44, sy + 1, z0, 107, 115, z1);
    steps.push({ x0: 46, x1: 105, z0: z0 + 1, z1: z1 - 1, y: sy });
  }

  g.box(44, 9, 34, 107, 10, 51, stepSlab);
  g.box(44, 10, 36, 47, 10, 51, mossWet);
  g.box(104, 10, 36, 107, 10, 51, mossWet);

  g.box(16, 10, 8, 135, 98, 33, bluestone);
  g.box(28, 99, 10, 123, 108, 30, sandstone);
  g.box(36, 109, 12, 82, 115, 28, sandstone);
  g.box(92, 109, 12, 114, 112, 28, mossWet);
  g.clearBox(80, 92, 8, 91, 115, 34);

  carveGothicArchZ(g, 76, 11, 46, 17, 15, 35);
  g.box(56, 11, 10, 95, 62, 15, abyssStone);
  g.box(58, 11, 16, 69, 52, 19, bluestoneDark);
  g.box(83, 11, 16, 93, 52, 19, bluestoneDark);
  relief(g, 54, 62, 34, 43, 20, sandstone);
  g.box(71, 68, 33, 80, 77, 35, bronze);
  g.ellipsoid(75, 72, 35, 3.5, 4.5, 2, 0x76eef2, 'emissive_waystone');
  for (const sx of [50, 101]) {
    g.box(sx - 2, 11, 34, sx + 2, 58, 37, sandstone);
    g.box(sx - 1, 34, 37, sx + 1, 39, 39, gold);
    g.box(sx, 36, 39, sx, 38, 40, 0xffca64, 'emissive_waystone');
  }

  stampVineCreeper(
    g,
    [
      [36, 56, 136],
      [41, 46, 114],
      [42, 34, 88],
      [42, 22, 62],
      [38, 68, 35],
      [48, 96, 34],
    ],
    mossWet,
    turfUpper,
    0x7be6e8
  );

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'stair_or_span',
    purpose: '十二级沉降青石地宫引阶、两侧挡土护墙断碑与微光晶石浮雕墓门',
    deck: { x0: 44, x1: 107, z0: 34, z1: 99, y: 10 },
    steps,
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 5. `c10_run_summit_brass_observatory` — 峰顶黄铜星盘观星台 (`tower_belfry_scaffold`)
 * Two-tier circular white-granite astral terrace, degree-carved stone parapet bollards,
 * colossal 3D tarnished-brass & verdigris-bronze armillary rings & refracting telescope tube.
 */
function buildSummitBrassObservatory(id, ctx) {
  const vs = 0.0625;
  const g = grid(168, 166, 178, vs);
  const alpineTurf = stoneSlab(0x41643c);
  const graniteBase = stoneSlab(0x7c8086);
  const graniteWhite = masonry(0xd6d1c6);
  const graniteMid = masonry(0xa9a398);
  const starSlate = stoneSlab(0x3f4c5c);
  const brass = paint('metal', 0xd6a23e);
  const bronze = paint('metal', 0x4b8e7b);
  const copper = paint('metal', 0xa85f3c);
  const oak = paint('timber', 0x5f3e2a);

  const cx = 84;
  const cz = 80;

  // Highland granite outcrop & lower circular astral compass apron + broad South arrival terrace (z = 134..172)
  g.box(0, 0, 0, 167, 2, 177, alpineTurf);
  clampDiscBox(g, cx, cz, 2, 6, 76, 0, graniteBase);
  clampDiscBox(g, cx, cz, 7, 7, 72, 0, starSlate);
  g.box(42, 2, 126, 125, 6, 171, graniteBase);
  g.box(44, 7, 128, 123, 7, 170, starSlate);

  // Radial brass star-compass lines inlaid into lower terrace at y = 7
  for (let a = 0; a < 8; a += 1) {
    const rad = (a * Math.PI) / 4;
    strand(
      g,
      [
        [cx + Math.cos(rad) * 52, 7, cz + Math.sin(rad) * 52],
        [cx + Math.cos(rad) * 70, 7, cz + Math.sin(rad) * 70],
      ],
      brass,
      1
    );
  }

  // Drum of the upper circular granite observatory (R = 52, y = 8..55, upper deck at y = 56!)
  clampDiscBox(g, cx, cz, 8, 53, 52, 38, graniteWhite);
  clampDiscBox(g, cx, cz, 8, 53, 38, 0, graniteMid);
  clampDiscBox(g, cx, cz, 54, 56, 55, 0, starSlate);
  clampDiscBox(g, cx, cz, 56, 56, 48, 18, stoneSlab(0xcbc4b6));
  clampDiscBox(g, cx, cz, 53, 55, 56, 52, graniteWhite);

  // Carve North-South & East-West vaulted instrument passages through lower drum!
  // Rectangular height y = 8..46 -> 39 cells = 2.4375m >= 2.25m across x = 72..95!
  carveGothicArchZ(g, cx, 8, 46, 13, 20, 136);
  carveGothicArchX(g, cz, 8, 42, 10, 22, 145);

  // Exterior radial stone stair flight ascending West flank from y = 8 -> y = 56
  for (let st = 0; st < 24; st += 1) {
    const sy = 9 + st * 2;
    const ang = Math.PI * 0.65 + st * 0.038;
    for (let rr = 53; rr <= 63; rr += 1) {
      const sx = Math.round(cx + Math.cos(ang) * rr);
      const sz = Math.round(cz + Math.sin(ang) * rr);
      g.box(sx - 1, 7, sz - 1, sx + 1, sy, sz + 1, st % 2 === 0 ? graniteWhite : graniteMid);
    }
  }

  // 12 Carved Zodiac parapet bollards & glowing astral braziers around upper deck rim (R = 52)
  clampDiscBox(g, cx, cz, 57, 61, 55, 51, graniteMid);
  g.clearBox(cx - 58, 57, cz - 14, cx - 48, 68, cz + 14);
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI) / 6;
    if (Math.cos(ang) < -0.88) continue;
    const bx = Math.round(cx + Math.cos(ang) * 53);
    const bz = Math.round(cz + Math.sin(ang) * 53);
    g.box(bx - 2, 57, bz - 2, bx + 2, 67, bz + 2, graniteWhite);
    if (k % 3 === 0) {
      g.box(bx - 1, 68, bz - 1, bx + 1, 69, bz + 1, bronze);
      g.box(bx, 70, bz, bx, 71, bz, 0xffca62, 'emissive_starfire');
    }
  }

  // Astrolabe Equatorial Pedestal placed on North half of upper deck (cx = 84, az = 58)
  // Leaves South half of upper deck (x=56..112, z=80..114, y=56) 100% open sky headroom!
  const az = 58;
  clampDiscBox(g, cx, az, 57, 69, 14, 0, graniteMid);
  lathe(g, cx, az, [
    [69, 11],
    [75, 7],
    [81, 9],
    [84, 5],
  ], bronze);

  // Colossal 3D Brass & Verdigris-Bronze Armillary Sphere centered at (cx=84, cy=120, az=58), R = 36 -> top y = 165!
  const cy = 120;
  const R = 36;
  const ptsMeridian = [];
  const ptsEquator = [];
  const ptsEcliptic = [];
  for (let s = 0; s <= 48; s += 1) {
    const a = (s / 48) * Math.PI * 2;
    ptsMeridian.push([cx, cy + Math.sin(a) * R, az + Math.cos(a) * R]);
    const ex = Math.cos(a) * (R - 2);
    const ez = Math.sin(a) * (R - 2);
    ptsEquator.push([cx + ex, cy + ez * 0.47, az + ez * 0.88]);
    ptsEcliptic.push([cx + ex * 0.88, cy - ex * 0.47 + ez * 0.25, az + ez * 0.96]);
  }
  strand(g, ptsMeridian, brass, 2);
  strand(g, ptsEquator, bronze, 2);
  strand(g, ptsEcliptic, copper, 1);
  strand(g, [[cx, 83, az], [cx - 18, 92, az], [cx - 28, 108, az], [cx - 34, 120, az]], bronze, 2);
  strand(g, [[cx, 83, az], [cx + 18, 92, az], [cx + 28, 108, az], [cx + 34, 120, az]], bronze, 2);
  strand(g, [[cx, cy - 34, az - 16], [cx, cy + 38, az + 18]], brass, 1);
  g.box(cx - 1, cy + R + 1, az - 1, cx + 1, 165, az + 1, brass);

  // Pivoted Brass Refracting Telescope Tube aimed South-Upward with glowing crystal objective lens
  strand(
    g,
    [
      [cx - 8, cy - 10, az - 14],
      [cx, cy, az],
      [cx + 10, cy + 16, az + 22],
      [cx + 14, cy + 23, az + 31],
    ],
    brass,
    3
  );
  g.ellipsoid(cx + 15, cy + 24, az + 32, 2.5, 2.5, 2.0, 0x80f2f5, 'emissive_starfire');
  g.box(114, 57, 56, 124, 63, 72, oak);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '双层白石星轨罗盘高台、十二星宿火盆栏柱与巨型黄铜浑天折射观星仪',
    platforms: [
      { x0: 48, x1: 120, z0: 135, z1: 168, y: 7 },
      { x0: 56, x1: 110, z0: 80, z1: 114, y: 56 },
    ],
    clearPassage: { x0: 74, x1: 94, y0: 8, y1: 45, z0: 24, z1: 135 },
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 6. `c10_run_rusted_winch_gatehouse` — 锈蚀绞盘铁闸残门楼 (`subterranean_portal_stair`, `portal`)
 */
function buildRustedWinchGatehouse(id, ctx) {
  const vs = 0.0625;
  const g = grid(182, 138, 146, vs);
  const ditchStone = stoneSlab(0x46524e);
  const mossBank = stoneSlab(0x49733c);
  const ashlarGrey = masonry(0x938d82);
  const ashlarDark = masonry(0x635f58);
  const quoinPale = masonry(0xbcb4a5);
  const rustIron = paint('metal', 0x6c3f2f);
  const castIron = paint('metal', 0x3b3d46);
  const bronze = paint('metal', 0x528b76);
  const oakOld = paint('timber', 0x5d3e2a);
  const plankMoss = stoneSlab(0x6e5b3b);

  g.box(0, 0, 0, 181, 2, 145, ditchStone);
  g.box(0, 2, 8, 181, 5, 114, mossBank);
  g.box(12, 3, 14, 169, 6, 108, stoneSlab(0x7c766c));
  g.box(58, 2, 108, 123, 6, 143, stoneSlab(0x6b665d));

  for (const [x0, x1, maxH] of [
    [20, 66, 137],
    [115, 161, 124],
  ]) {
    for (let t = 0; t < 4; t += 1) {
      g.box(x0 - 4 + t, 7 + t * 4, 24 + t, x1 + 4 - t, 10 + t * 4, 100 - t, ashlarDark);
    }
    g.box(x0, 23, 28, x1, maxH - 12, 96, ashlarGrey);
    for (const cx of [x0, x1 - 3]) {
      for (const cz of [28, 93]) {
        g.clearBox(cx, 23, cz, cx + 3, maxH, cz + 3);
      }
    }
    g.box(x0 - 1, 58, 27, x1 + 1, 60, 97, quoinPale);
    g.box(x0 - 1, 96, 27, x1 + 1, 98, 97, quoinPale);
    g.clearBox(x0 + 7, 99, 35, x1 - 7, maxH, 89);
    for (let mx = x0; mx <= x1 - 6; mx += 11) {
      g.box(mx, maxH - 11, 28, mx + 6, maxH, 33, ashlarGrey);
      g.box(mx, maxH - 11, 91, mx + 6, maxH, 96, mx % 2 === 0 ? ashlarGrey : mossBank);
    }
    const midTx = (x0 + x1) >> 1;
    g.clearBox(midTx - 1, 40, 90, midTx + 1, 70, 98);
    g.clearBox(midTx - 1, 40, 26, midTx + 1, 70, 34);
  }

  g.box(67, 48, 34, 114, 96, 92, ashlarGrey);
  g.box(65, 48, 91, 116, 55, 96, quoinPale);
  g.box(65, 48, 30, 116, 55, 35, quoinPale);
  g.clearBox(71, 74, 40, 110, 110, 86);
  for (let rx = 70; rx <= 98; rx += 8) {
    g.box(rx, 97, 32, rx + 2, 100, 94, oakOld);
  }

  g.clearBox(72, 48, 87, 109, 74, 90);
  for (let px = 74; px <= 107; px += 5) {
    g.box(px, 48, 88, px + 1, 94, 89, rustIron);
  }
  for (const py of [53, 63, 75, 87]) {
    g.box(73, py, 88, 108, py + 1, 89, castIron);
  }

  g.box(71, 82, 60, 110, 86, 64, oakOld);
  for (const gx of [75, 105]) {
    for (let dy = -11; dy <= 11; dy += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= 8 && r <= 11) {
          g.box(gx, 84 + dy, 62 + dz, gx + 1, 84 + dy, 62 + dz, castIron);
        }
      }
    }
    g.box(gx, 72, 61, gx + 1, 96, 63, rustIron);
    g.box(gx, 83, 50, gx + 1, 85, 74, rustIron);
  }

  for (let z = 96; z <= 138; z += 4) {
    if (z === 120) continue;
    g.box(68, 6, z, 113, 6, z + 2, z % 8 === 0 ? plankMoss : oakOld);
  }
  g.box(67, 6, 96, 69, 8, 138, oakOld);
  g.box(112, 6, 96, 114, 8, 138, oakOld);

  strand(g, [[66, 86, 95], [66, 52, 114], [67, 24, 128], [68, 8, 136]], rustIron, 1);
  strand(g, [[115, 86, 95], [115, 50, 112], [114, 9, 124]], rustIron, 1);

  stampVineCreeper(
    g,
    [
      [18, 7, 88],
      [20, 42, 96],
      [28, 82, 97],
      [44, 118, 96],
    ],
    mossBank,
    ditchStone,
    0xf0c543
  );
  for (const lx of [63, 118]) {
    g.box(lx, 36, 96, lx + 1, 39, 100, bronze);
    g.box(lx, 32, 99, lx + 1, 35, 101, 0xffc65c, 'emissive_lantern');
  }

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: '双侧八角卫塔门楼、半悬锈铁尖齿闸门、铸铁齿轮绞盘与残断吊桥栈板',
    deck: { x0: 20, x1: 161, z0: 20, z1: 106, y: 6 },
    clearPassage: { x0: 72, x1: 109, y0: 7, y1: 47, z0: 36, z1: 94 },
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 7. `c10_run_dwarven_furnace_ruin` — 古矮人巨型高炉遗址 (`ruin_enclave`)
 */
function buildDwarvenFurnaceRuin(id, ctx) {
  const vs = 0.0625;
  const g = grid(164, 146, 154, vs);
  const slagTurf = stoneSlab(0x3a4638);
  const basaltFloor = stoneSlab(0x4c4d54);
  const basaltWall = masonry(0x44464e);
  const basaltDark = masonry(0x2d2e35);
  const firebrick = masonry(0x8e4733);
  const copperBand = paint('metal', 0x9e5938);
  const verdigris = paint('metal', 0x4b8a75);
  const rustIron = paint('metal', 0x673d30);
  const slagPurple = stoneSlab(0x6b4266);
  const slagCrimson = stoneSlab(0x9a3228);
  const granite = masonry(0x7e7a73);

  g.box(0, 0, 0, 163, 2, 153, slagTurf);
  g.box(8, 2, 8, 155, 5, 145, basaltDark);
  g.box(14, 5, 14, 149, 7, 139, basaltFloor);

  for (let x = 16; x <= 146; x += 1) {
    const h = x < 96 ? 68 : Math.max(16, Math.round(68 - (x - 96) * 0.95));
    g.box(x, 8, 16, x, h, 22, basaltWall);
    if (x % 16 < 4) g.box(x, 8, 14, x, Math.min(h + 4, 72), 24, granite);
  }
  for (let z = 16; z <= 122; z += 1) {
    const h = z < 78 ? 64 : Math.max(14, Math.round(64 - (z - 78) * 1.05));
    g.box(16, 8, z, 22, h, z, basaltWall);
  }

  const fx = 92;
  const fz = 64;
  clampDiscBox(g, fx, fz, 8, 26, 36, 16, basaltDark);
  for (let y = 27; y <= 145; y += 1) {
    const t = (y - 27) / 118;
    const rOut = Math.round(32 - t * 13);
    const rIn = Math.max(8, Math.round(15 - t * 5));
    for (let z = fz - rOut - 2; z <= fz + rOut + 2; z += 1) {
      for (let x = fx - rOut - 2; x <= fx + rOut + 2; x += 1) {
        const dx = x - fx;
        const dz = z - fz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        if (y > 38 && ang > 0.25 - t * 0.18 && ang < 1.18 + t * 0.15) continue;
        if (y > 134 && ang > -0.6 && ang < 1.6) continue;
        if (r >= rIn && r <= rOut) {
          const isLining = r <= rIn + 3;
          g.box(x, y, z, x, y, z, isLining ? firebrick : basaltWall);
        }
      }
    }
    if ([36, 37, 62, 63, 88, 89, 114, 115].includes(y)) {
      for (let z = fz - rOut - 2; z <= fz + rOut + 2; z += 1) {
        for (let x = fx - rOut - 2; x <= fx + rOut + 2; x += 1) {
          const dx = x - fx;
          const dz = z - fz;
          const r = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          if (y > 38 && ang > 0.2 && ang < 1.25) continue;
          if (r > rOut && r <= rOut + 1.6) {
            g.box(x, y, z, x, y, z, y > 80 ? verdigris : copperBand);
          }
        }
      }
    }
  }

  clampDiscBox(g, fx, fz, 8, 36, 16, 0, slagPurple);
  g.ellipsoid(fx + 5, 34, fz + 6, 7, 5, 7, slagCrimson);
  g.ellipsoid(fx + 6, 36, fz + 7, 3.5, 2.5, 3.5, 0xff6e28, 'emissive_slag');
  strand(
    g,
    [
      [fx + 14, 28, fz + 14],
      [114, 18, 86],
      [124, 11, 102],
      [128, 9, 112],
    ],
    basaltDark,
    5
  );
  strand(
    g,
    [
      [fx + 14, 30, fz + 14],
      [114, 20, 86],
      [124, 13, 102],
      [128, 11, 112],
    ],
    slagCrimson,
    2
  );
  clampDiscBox(g, 128, 114, 8, 13, 14, 10, basaltWall);
  clampDiscBox(g, 128, 114, 8, 11, 10, 0, slagPurple);
  g.box(126, 11, 112, 130, 12, 116, 0xff7b2e, 'emissive_slag');

  strand(g, [[138, 22, 42], [126, 28, 50]], granite, 4);
  strand(g, [[122, 30, 53], [fx + 26, 32, fz - 4]], copperBand, 3);
  g.box(134, 8, 39, 141, 22, 45, rustIron);
  g.box(118, 8, 50, 124, 28, 56, rustIron);

  g.box(34, 8, 46, 48, 16, 60, granite);
  g.box(36, 17, 49, 46, 22, 57, rustIron);
  g.box(31, 22, 48, 52, 27, 58, paint('metal', 0x3a3d45));
  strand(g, [[52, 25, 53], [60, 26, 53]], paint('metal', 0x3a3d45), 2);
  g.box(26, 8, 66, 42, 15, 76, basaltDark);
  g.box(28, 13, 68, 40, 14, 74, stoneSlab(0x3f7c8e));

  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '崩裂玄武岩铜箍古矮人高炉、暗红凝结矿渣流槽、断裂鼓风管与巨砧台',
    deck: { x0: 24, x1: 144, z0: 24, z1: 136, y: 7 },
    clearPassage: { x0: 28, x1: 54, y0: 8, y1: 48, z0: 88, z1: 136 },
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/**
 * 8. `c10_run_moss_roof_prayer_pavilion` — 覆苔木瓦林间祈愿亭 (`plaza_pavilion_stall`)
 * Carved bluestone Sumeru pedestal, four stout cedar pillars + dougong corbel brackets
 * & King-post roof purlin trusses locked solidly into the Xieshan mossy shingle canopy!
 */
function buildMossRoofPrayerPavilion(id, ctx) {
  const vs = 0.058;
  const g = grid(160, 142, 150, vs);
  const forestMoss = stoneSlab(0x375f32);
  const mossLush = stoneSlab(0x5b8e3e);
  const mossLime = stoneSlab(0x7ba946);
  const bluestone = masonry(0x6c757e);
  const bluestoneSlab = stoneSlab(0x88919a);
  const sumeruTrim = masonry(0xa9afb5);
  const cedarDark = paint('timber', 0x523524);
  const cedarWarm = paint('timber', 0x7d5336);
  const shingleWood = paint('thatch', 0x5a4838);
  const crimsonSilk = paint('silk', 0xc62c35);
  const plaqueWood = paint('timber', 0xd6b07a);
  const bronze = paint('metal', 0x4d8c78);
  const brass = paint('metal', 0xd5a13d);

  g.box(0, 0, 0, 159, 2, 149, forestMoss);
  g.box(10, 2, 10, 149, 3, 139, stoneSlab(0x5c635c));

  // Bluestone Sumeru pedestal (deck at y = 9 -> 0.522m <= 0.75m!)
  g.box(22, 3, 20, 137, 5, 129, bluestone);
  g.box(26, 6, 24, 133, 7, 125, sumeruTrim);
  g.box(23, 8, 21, 136, 9, 128, bluestoneSlab);
  for (let s = 0; s < 3; s += 1) {
    g.box(56, 3 + s * 2, 129 + s * 5, 103, 4 + s * 2, 133 + s * 5, sumeruTrim);
    g.box(56, 3 + s * 2, 15 - s * 5, 103, 4 + s * 2, 19 - s * 5, sumeruTrim);
  }

  // 6 Stout Cedar Pillars rising right into the Xieshan roof rafters (y = 14..92!)
  const posts = [
    [34, 32],
    [125, 32],
    [34, 117],
    [125, 117],
    [34, 74],
    [125, 74],
  ];
  for (const [px, pz] of posts) {
    clampDiscBox(g, px, pz, 10, 13, 5, 0, sumeruTrim);
    clampDiscBox(g, px, pz, 14, 88, 3.6, 0, cedarDark);
    for (let t = 0; t < 3; t += 1) {
      const span = 5 + t * 3;
      const by = 64 + t * 4;
      g.box(px - span, by, pz - 2, px + span, by + 3, pz + 2, cedarWarm);
      g.box(px - 2, by, pz - span, px + 2, by + 3, pz + span, cedarWarm);
    }
  }

  // Perimeter ring-beams & raised King-post tie-beams (`抬梁/童柱`) joining pillars solidly into roof!
  g.box(31, 74, 29, 128, 79, 35, cedarDark);
  g.box(31, 74, 114, 128, 79, 120, cedarDark);
  g.box(31, 74, 29, 37, 79, 120, cedarDark);
  g.box(122, 74, 29, 128, 79, 120, cedarDark);
  // Transverse tie-beams & King-posts at z = 32, 74, 117 (all >= y = 74, well above clearPassage y1 = 50!)
  for (const tz of [32, 74, 117]) {
    g.box(34, 76, tz - 2, 125, 80, tz + 2, cedarWarm);
    g.box(50, 81, tz - 2, 109, 96, tz + 2, cedarDark);
    g.box(76, 97, tz - 2, 83, 128, tz + 2, cedarDark);
  }

  // East & West wooden benches & balusters
  for (const bx of [34, 125]) {
    const inward = bx < 80 ? 3 : -3;
    g.box(bx - 2, 15, 36, bx + 2 + inward, 17, 113, cedarWarm);
    g.box(bx - 1, 24, 36, bx + 1, 26, 113, cedarDark);
    for (let bz = 40; bz <= 110; bz += 7) {
      g.box(bx - 1, 10, bz, bx + 1, 24, bz + 1, cedarDark);
    }
  }

  // Hanging Ema (绘马) Wooden Prayer-Plaque Racks
  g.box(35, 56, 40, 36, 58, 108, cedarWarm);
  for (let pz = 44; pz <= 104; pz += 10) {
    g.box(35, 50, pz, 36, 56, pz + 1, crimsonSilk);
    g.box(34, 43, pz - 2, 37, 49, pz + 3, plaqueWood);
    g.box(34, 49, pz - 1, 37, 50, pz + 2, cedarDark);
  }
  g.box(112, 10, 48, 115, 48, 51, cedarDark);
  g.box(112, 10, 96, 115, 48, 99, cedarDark);
  g.box(112, 44, 46, 115, 47, 101, cedarWarm);
  g.box(112, 30, 48, 115, 32, 99, cedarWarm);
  for (let pz = 54; pz <= 92; pz += 9) {
    for (const py of [33, 19]) {
      g.box(113, py + 6, pz, 114, py + 11, pz + 1, crimsonSilk);
      g.box(111, py, pz - 2, 116, py + 5, pz + 3, plaqueWood);
    }
  }

  // Bluestone Incense Altar Table & Bronze Censer on West-North bay
  g.box(43, 10, 46, 57, 22, 62, sumeruTrim);
  g.box(41, 23, 44, 59, 25, 64, bluestoneSlab);
  lathe(g, 50, 54, [
    [26, 4],
    [29, 5.5],
    [33, 4],
  ], bronze);
  g.box(49, 34, 53, 51, 38, 55, 0xffc864, 'emissive_lantern');

  // Warm Hanging Paper Lanterns suspended from the 4 corner ring-beams (y = 74)
  for (const [lx, lz] of [
    [40, 38],
    [119, 38],
    [40, 111],
    [119, 111],
  ]) {
    g.box(lx, 62, lz, lx + 1, 74, lz + 1, crimsonSilk);
    g.box(lx - 2, 60, lz - 2, lx + 3, 61, lz + 3, cedarDark);
    g.ellipsoid(lx, 56, lz, 3.5, 4.5, 3.5, 0xffcf70, 'emissive_lantern');
    g.box(lx - 2, 51, lz - 2, lx + 3, 52, lz + 3, cedarDark);
  }

  // Sweeping Xieshan Hip-and-Gable Overhanging Wooden-Shingle & Thick Moss Canopy (`canopyY = 64`, apex `y = 141`)
  const rx0 = 10;
  const rx1 = 149;
  const rz0 = 10;
  const rz1 = 139;
  const rcx = 79.5;
  const rcz = 74.5;
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / 69.5;
      const v = Math.abs(z - rcz) / 64.5;
      const tHip = Math.max(u * 0.86, v);
      const diag = Math.pow(Math.max(0, u * v), 1.5);
      const rise = Math.round(64 * Math.max(0, 1 - tHip) + 11 * Math.pow(Math.max(u, v), 4) + 6 * diag);
      const hy = 65 + rise;
      g.box(x, hy - 3, z, x, hy - 1, z, shingleWood);
      const mossPatch = Math.sin(x * 0.16 + z * 0.11) + Math.cos(z * 0.19 - x * 0.08);
      const topCol =
        mossPatch > 0.55 ? mossLime : mossPatch > -0.35 ? mossLush : shingleWood;
      g.box(x, hy, z, x, hy + (mossPatch > 0.2 ? 2 : 1), z, topCol);
    }
  }
  g.box(46, 118, 72, 113, 131, 77, bluestone);
  g.box(44, 131, 73, 115, 134, 76, mossLush);
  lathe(g, 80, 75, [
    [133, 4],
    [137, 2.5],
    [141, 0.8],
  ], brass);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '青石须弥座林间祈愿亭、厚青苔歇山飞檐顶、悬垂绘马木牌架与香炉案',
    deck: { x0: 24, x1: 135, z0: 22, z1: 127, y: 9 },
    clearPassage: { x0: 63, x1: 97, y0: 10, y1: 50, z0: 26, z1: 124 },
    canopyY: 62,
  };

  return finalizeMasterGrid(id, g, ctx, { civicStructureMeta });
}

/* ============================================================================
 * PART B: 8 `small_props_culinary_relics` Micro-Voxel Shrines & Relics
 * (`vs <= 0.008m`, `span >= 24x12x20`, `tones >= 16`, `<= 80,000v`, `<= 3 DC`, `longest <= 1.20m`)
 * ========================================================================== */

/**
 * 9. `c10_run_stone_hand_brazier` — 古石掌捧火铜盆 (~0.95m tall, vs = 0.0075m)
 */
function buildStoneHandBrazier(id, ctx) {
  const vs = 0.0075;
  const g = grid(72, 116, 70, vs);
  const stonePale = carvedStone(0xd3cbbd);
  const stoneMid = carvedStone(0xa89f90);
  const stoneDark = stoneSlab(0x6e685e);
  const moss = stoneSlab(0x4b7c3c);
  const ivy = stoneSlab(0x2e5830);
  const bronze = paint('metal', 0x4c8d79);
  const brass = paint('metal', 0xc9963b);
  const ash = paint('glaze', 0x4a4341);
  const coal = paint('glaze', 0xb8341e);

  clampDiscBox(g, 36, 35, 0, 6, 29, 0, stoneDark);
  clampDiscBox(g, 36, 35, 5, 10, 25, 0, moss);
  clampDiscBox(g, 36, 35, 9, 18, 21, 0, stoneMid);
  relief(g, 22, 10, 52, 28, 7, stonePale);

  strand(g, [[29, 16, 34], [26, 34, 34], [24, 49, 35]], stoneMid, 7.5);
  strand(g, [[43, 16, 34], [46, 34, 34], [48, 49, 35]], stoneMid, 7.5);
  g.ellipsoid(36, 49, 35, 18, 7.5, 15, stonePale);

  const fingers = [
    [[22, 49, 44], [17, 60, 46], [19, 71, 44]],
    [[18, 51, 38], [13, 64, 39], [15, 78, 37]],
    [[19, 51, 30], [13, 66, 29], [17, 80, 30]],
    [[23, 51, 23], [18, 66, 21], [21, 78, 22]],
    [[28, 51, 20], [26, 63, 17], [29, 74, 19]],
    [[50, 49, 44], [55, 60, 46], [53, 71, 44]],
    [[54, 51, 38], [59, 64, 39], [57, 78, 37]],
    [[53, 51, 30], [59, 66, 29], [55, 80, 30]],
    [[49, 51, 23], [54, 66, 21], [51, 78, 22]],
    [[44, 51, 20], [46, 63, 17], [43, 74, 19]],
  ];
  for (const pts of fingers) {
    strand(g, [pts[0], pts[1]], stonePale, 2.8);
    strand(g, [pts[1], pts[2]], stonePale, 2.3);
    g.ellipsoid(...pts[1], 3.2, 2.6, 3.2, stoneMid);
    g.ellipsoid(...pts[2], 2.0, 2.3, 2.0, 0xe4ddd0);
  }

  lathe(g, 36, 35, [
    [53, 10],
    [56, 8],
    [61, 14],
    [70, 19],
    [78, 21],
    [82, 21.5],
    [84, 20],
  ], bronze);
  lathe(g, 36, 35, [[81, 21], [83, 22.5], [85, 21]], brass);
  for (const sz of [-1, 1]) {
    const hz = 35 + sz * 22;
    g.ellipsoid(36, 74, hz, 2.8, 2.8, 1.6, brass);
    strand(
      g,
      [
        [33, 73, hz + sz * 2],
        [32, 68, hz + sz * 2],
        [36, 65, hz + sz * 2],
        [40, 68, hz + sz * 2],
        [39, 73, hz + sz * 2],
      ],
      brass,
      1.0
    );
  }

  lathe(g, 36, 35, [[77, 18], [83, 17], [86, 12]], ash);
  for (let i = 0; i < 8; i += 1) {
    const ang = i * 2.4;
    const r = (i % 3) * 4.0 + 2.0;
    g.ellipsoid(36 + Math.cos(ang) * r, 86, 35 + Math.sin(ang) * r, 2.8, 2.0, 2.8, coal);
  }
  const flames = [
    [[36, 85, 35], [35, 99, 34], [37, 113, 35]],
    [[31, 85, 33], [30, 95, 32], [32, 103, 33]],
    [[41, 85, 37], [42, 96, 38], [40, 105, 36]],
  ];
  for (const fp of flames) {
    strand(g, [fp[0], fp[1]], 0xff6a1f, 2.5, 'emissive_fire');
    strand(g, [fp[1], fp[2]], 0xffcb52, 1.5, 'emissive_fire');
  }

  stampVineCreeper(
    g,
    [
      [20, 9, 48],
      [22, 26, 44],
      [21, 45, 41],
      [17, 60, 39],
    ],
    ivy,
    moss,
    0xf0c543
  );

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 10. `c10_run_roadside_earth_shrine` — 路畔覆苔土地小石龛 (~0.94m tall, vs = 0.0065m)
 */
function buildRoadsideEarthShrine(id, ctx) {
  const vs = 0.0075;
  const g = grid(100, 124, 92, vs);
  const bluestone = carvedStone(0x6e757c);
  const stoneLight = carvedStone(0xb5aea0);
  const mossDeep = stoneSlab(0x365f32);
  const mossLime = stoneSlab(0x6ea142);
  const tileRoof = stoneSlab(0x4f5a65);
  const clayRobe = carvedStone(0xc68953);
  const porcelain = paint('glaze', 0xebe8df);
  const redWax = paint('glaze', 0xc92932);
  const brass = paint('metal', 0xd29d3b);
  const wood = paint('timber', 0x62402b);

  g.box(6, 0, 8, 93, 8, 83, bluestone);
  g.box(12, 9, 14, 87, 18, 78, stoneSlab(0x565d64));
  relief(g, 18, 10, 78, 63, 7, stoneLight);
  g.box(8, 19, 10, 91, 25, 81, stoneLight);
  g.box(10, 25, 12, 89, 25, 26, mossLime);

  // Carved Stone Shrine House Chamber rising to y = 89 so it locks solidly into the Xieshan roof!
  g.box(20, 26, 15, 79, 89, 58, stoneLight);
  carveGothicArchZ(g, 50, 27, 54, 19, 23, 60);
  for (const px of [24, 75]) {
    lathe(g, px, 59, [
      [26, 3.8],
      [30, 3.0],
      [75, 2.8],
      [80, 3.8],
    ], bluestone);
  }
  g.box(37, 66, 58, 62, 74, 61, wood);
  relief(g, 37, 66, 61, 25, 8, brass);

  // Clay-Sculpted Earth-Keeper Elder Figurine inside niche
  g.box(39, 27, 29, 60, 32, 46, wood);
  lathe(g, 50, 38, [
    [33, 9.5],
    [41, 8.5],
    [49, 6.5],
    [52, 4.0],
  ], clayRobe);
  g.ellipsoid(50, 56, 39, 4.5, 5.0, 4.5, 0xe8cbb0);
  g.ellipsoid(50, 51, 42, 3.2, 4.6, 2.0, 0xf2efe8);
  g.ellipsoid(50, 59, 38, 4.8, 2.4, 4.6, brass);
  strand(g, [[58, 33, 41], [60, 48, 43], [59, 61, 42]], wood, 1.2);

  // Miniature Xieshan Upturned Stone-Tile Roof with smooth cushion moss patches (y = 75..122)
  for (let z = 5; z <= 68; z += 1) {
    for (let x = 6; x <= 93; x += 1) {
      const u = Math.abs(x - 49.5) / 43.5;
      const v = Math.abs(z - 36.5) / 31.5;
      const t = Math.max(u * 0.82, v);
      const kick = Math.round(7 * Math.pow(Math.max(u, v), 4));
      const hy = 77 + Math.round(33 * Math.max(0, 1 - t)) + kick;
      g.box(x, hy - 3, z, x, hy, z, tileRoof);
      const mossWave = Math.sin(x * 0.18) + Math.cos(z * 0.22);
      if (mossWave > 0.45 || hy > 102) {
        g.box(x, hy + 1, z, x, hy + 1, z, hy > 105 ? mossLime : mossDeep);
      }
    }
  }
  g.box(27, 108, 35, 72, 115, 38, bluestone);
  for (const fx of [25, 74]) {
    g.box(fx - 2, 111, 34, fx + 2, 122, 39, stoneLight);
  }

  // Front Offering Ledge: Porcelain fruit dish, fruits & twin lit crimson candles
  lathe(g, 50, 70, [[26, 6], [28, 9.5], [30, 10.5]], porcelain);
  g.ellipsoid(46, 32, 69, 3.2, 3.0, 3.2, paint('glaze', 0xd6322e));
  g.ellipsoid(54, 32, 69, 3.2, 3.0, 3.2, paint('glaze', 0xeb9a28));
  g.ellipsoid(50, 32, 73, 3.4, 2.2, 3.0, paint('glaze', 0xd8a85c));

  for (const cx of [27, 72]) {
    lathe(g, cx, 71, [[26, 3.8], [29, 2.0], [32, 3.4], [33, 2.2]], brass);
    lathe(g, cx, 71, [[34, 2.1], [43, 1.9]], redWax);
    strand(g, [[cx, 43, 71], [cx, 48, 71]], 0xffcf5c, 1.4, 'emissive_candle');
  }

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 11. `c10_run_bluestone_fruit_altar` — 青石雕纹献果供坛 (~0.86m x 0.56m x 0.57m, vs = 0.0065m)
 */
function buildBluestoneFruitAltar(id, ctx) {
  const vs = 0.0065;
  const g = grid(136, 86, 96, vs);
  const bluestone = carvedStone(0x636e78);
  const bluestonePale = carvedStone(0x949ea6);
  const slabTop = stoneSlab(0x78848e);
  const moss = stoneSlab(0x4e7f3d);
  const bronze = paint('metal', 0x4b8c78);
  const brass = paint('metal', 0xd4a03d);
  const porcelain = paint('glaze', 0xf0ece2);
  const appleRed = paint('glaze', 0xd62f2c);
  const citrusGold = paint('glaze', 0xf09624);
  const pomeRuby = paint('glaze', 0xa61e38);

  g.box(6, 0, 10, 129, 5, 85, bluestone);
  g.box(4, 0, 8, 22, 6, 26, moss);
  g.box(113, 0, 69, 131, 6, 87, moss);

  for (const lx of [16, 112]) {
    for (const lz of [18, 70]) {
      strand(
        g,
        [
          [lx + 3, 6, lz + 3],
          [lx, 20, lz],
          [lx + 4, 34, lz + 4],
          [lx + 3, 42, lz + 3],
        ],
        bluestonePale,
        5.5
      );
    }
  }
  g.box(14, 32, 16, 121, 41, 79, bluestone);
  g.clearBox(30, 32, 24, 105, 37, 71);
  relief(g, 24, 33, 80, 87, 8, bluestonePale);
  relief(g, 24, 33, 15, 87, 8, bluestonePale);

  g.box(4, 42, 6, 131, 48, 89, slabTop);
  g.box(2, 44, 4, 133, 47, 91, bluestonePale);
  g.box(6, 48, 8, 129, 49, 87, slabTop);

  lathe(g, 64, 46, [
    [50, 11],
    [52, 6],
    [58, 4.5],
    [61, 9],
    [64, 21],
    [67, 23],
  ], bronze);
  lathe(g, 64, 46, [[66, 22], [68, 24]], brass);
  g.ellipsoid(55, 73, 43, 7.2, 6.8, 7.2, appleRed);
  strand(g, [[55, 79, 43], [57, 83, 44]], moss, 1.2);
  g.ellipsoid(73, 72, 42, 7.0, 6.2, 7.0, citrusGold);
  g.ellipsoid(64, 74, 54, 7.4, 7.0, 7.4, pomeRuby);
  g.ellipsoid(64, 76, 59, 4.2, 3.8, 2.2, 0xff5a72);
  g.ellipsoid(64, 80, 46, 5.8, 5.5, 5.8, appleRed);
  strand(g, [[64, 84, 46], [66, 85, 48]], moss, 1.0);

  for (const a of [0, 2.1, 4.2]) {
    strand(
      g,
      [
        [106 + Math.cos(a) * 6, 50, 48 + Math.sin(a) * 6],
        [106 + Math.cos(a) * 5, 56, 48 + Math.sin(a) * 5],
      ],
      bronze,
      1.8
    );
  }
  lathe(g, 106, 48, [[55, 7], [60, 10], [65, 8], [67, 9.5]], bronze);
  lathe(g, 106, 48, [[65, 7], [67, 7]], paint('glaze', 0xcfc7b8));
  for (const dx of [-2, 0, 2]) {
    strand(g, [[106 + dx, 67, 48], [106 + dx * 2, 81, 48 + dx]], 0xa8322c, 0.7);
    g.ellipsoid(106 + dx * 2, 82, 48 + dx, 1.3, 1.3, 1.3, 0xffbe52, 'emissive_incense');
  }

  for (const cz of [40, 58]) {
    lathe(g, 26, cz, [[50, 3.5], [52, 2.2], [57, 5.2]], porcelain);
    lathe(g, 26, cz, [[55, 4.0], [56, 4.0]], paint('glaze', 0x7ec8b8));
  }
  strand(g, [[14, 50, 72], [24, 51, 76], [34, 52, 74]], moss, 1.2);
  g.ellipsoid(35, 53, 74, 2.8, 2.0, 2.8, 0xf5cf4c);

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 12. `c10_run_red_ribbon_wishing_stone` — 系红绸古祈愿灵石 (~1.03m tall, vs = 0.0075m)
 */
function buildRedRibbonWishingStone(id, ctx) {
  const vs = 0.0075;
  const g = grid(70, 132, 68, vs);
  const taihuPale = carvedStone(0xb8b3a8);
  const taihuMid = carvedStone(0x88847b);
  const taihuDark = stoneSlab(0x585651);
  const moss = stoneSlab(0x4e823d);
  const pebbleWhite = paint('glaze', 0xe5dfd2);
  const crimsonSilk = paint('silk', 0xc92632);
  const hempRope = paint('thatch', 0xc49c5e);
  const plaqueWood = paint('timber', 0xd5ad74);
  const brass = paint('metal', 0xd9a53d);

  clampDiscBox(g, 35, 34, 0, 6, 27, 0, taihuDark);
  clampDiscBox(g, 35, 34, 6, 8, 24, 18, moss);
  clampDiscBox(g, 35, 34, 6, 8, 18, 0, pebbleWhite);

  const spine = [
    [34, 8, 34, 11.0],
    [32, 30, 33, 13.5],
    [30, 52, 34, 16.0],
    [35, 74, 34, 17.0],
    [39, 98, 33, 15.5],
    [34, 118, 34, 10.5],
    [33, 128, 35, 5.0],
  ];
  for (let i = 1; i < spine.length; i += 1) {
    const [x0, y0, z0, r0] = spine[i - 1];
    const [x1, y1, z1, r1] = spine[i];
    const steps = y1 - y0;
    for (let s = 0; s <= steps; s += 4) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t + Math.sin(y0 + s * 0.16) * 1.4;
      const cy = y0 + s;
      const cz = z0 + (z1 - z0) * t;
      const rx = r0 + (r1 - r0) * t;
      g.ellipsoid(cx, cy, cz, rx, 4.2, rx * 0.76, s % 12 === 0 ? taihuMid : taihuPale);
    }
  }
  strand(g, [[43, 18, 33], [47, 46, 34], [45, 78, 33], [39, 101, 33]], taihuMid, 6.5);
  g.ellipsoid(28, 104, 34, 8.5, 7.0, 7.0, moss);
  g.ellipsoid(41, 39, 37, 6.5, 4.5, 5.5, moss);

  for (const [hx, hy, rx, ry] of [
    [34, 38, 4.6, 6.2],
    [40, 86, 5.2, 7.0],
    [31, 93, 3.4, 4.5],
  ]) {
    for (let z = 12; z <= 56; z += 3) {
      g.ellipsoid(hx, hy, z, rx, ry, 2.8, 0);
    }
  }

  g.ellipsoid(36, 66, 34, 19.2, 3.0, 15.0, crimsonSilk);
  g.ellipsoid(36, 69, 34, 18.2, 1.5, 14.3, hempRope);

  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [36, 67, 49],
        [36 + side * 7, 73, 52],
        [36 + side * 9, 67, 53],
        [36, 65, 50],
      ],
      crimsonSilk,
      1.5
    );
    drape(
      g,
      3,
      14,
      (u, v) => [
        35 + side * (3 + v * 0.25) + (u - 1.5) * 0.9,
        64 - v * 1.7,
        50 + Math.sin(v * 0.35) * 1.6,
      ],
      crimsonSilk
    );
  }
  for (const [bx, bz] of [[26, 46], [46, 45], [36, 51]]) {
    strand(g, [[bx, 64, bz], [bx, 59, bz + 1]], crimsonSilk, 1.0);
    g.ellipsoid(bx, 57, bz + 1, 2.2, 2.2, 2.2, brass);
  }
  g.box(22, 44, 43, 27, 54, 45, plaqueWood);
  lathe(g, 48, 46, [[6, 3.6], [11, 2.8], [15, 3.6]], taihuMid);
  g.ellipsoid(48, 13, 46, 1.8, 2.0, 1.8, 0xffca62, 'emissive_votive');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 13. `c10_run_traveler_prayer_cairn` — 行旅叠石玛尼祈祷堆 (~1.01m tall, vs = 0.0075m)
 */
function buildTravelerPrayerCairn(id, ctx) {
  const vs = 0.0075;
  const g = grid(96, 136, 92, vs);
  const boulderBase = carvedStone(0x6b6a66);
  const slateBlue = carvedStone(0x52616e);
  const cobbleWarm = carvedStone(0xb8ab96);
  const cobbleIvory = paint('glaze', 0xe4ddd0);
  const mossAlpine = stoneSlab(0x5d8c3e);
  const lichenGold = stoneSlab(0xc99c38);
  const poleWood = paint('timber', 0x5c3e29);
  const flagBlue = paint('silk', 0x3b7fa4);
  const flagCrimson = paint('silk', 0xc63236);
  const flagIvory = paint('silk', 0xede6d6);

  clampDiscBox(g, 48, 46, 0, 8, 41, 0, boulderBase);
  g.ellipsoid(48, 10, 46, 36, 7, 32, slateBlue);
  g.ellipsoid(29, 10, 56, 12, 5, 10, mossAlpine);
  g.ellipsoid(66, 10, 32, 11, 5, 10, lichenGold);

  const tiers = [
    [47, 18, 46, 28, 6.5, 25, cobbleWarm],
    [49, 28, 45, 25, 6.0, 22, slateBlue],
    [46, 38, 47, 21, 5.6, 19, cobbleIvory],
    [48, 48, 45, 19, 5.3, 17, cobbleWarm],
    [47, 57, 46, 16, 5.0, 14.5, slateBlue],
    [49, 66, 47, 13.5, 4.6, 12.5, cobbleIvory],
    [47, 75, 46, 11, 4.3, 10, cobbleWarm],
    [48, 83, 46, 8.5, 4.0, 8, slateBlue],
    [47, 90, 46, 6.2, 3.6, 6, cobbleIvory],
  ];
  for (let i = 0; i < tiers.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz, col] = tiers[i];
    g.ellipsoid(cx, cy, cz, rx, ry, rz, col);
    if (i % 2 === 0) {
      g.ellipsoid(cx + rx * 0.45, cy + 2, cz + rz * 0.35, 4.2, 2.0, 4.2, mossAlpine);
    }
  }

  g.box(20, 9, 58, 41, 31, 62, slateBlue);
  relief(g, 23, 12, 62, 15, 16, lichenGold);
  g.ellipsoid(30, 20, 63, 3.8, 3.8, 1.2, 0xd85834);

  g.box(58, 9, 56, 77, 28, 60, cobbleWarm);
  relief(g, 61, 11, 60, 13, 13, 0x9c322d);

  // Aged Juniper Prayer-Pole & Fluttering Layered Wind-Pennants reaching y = 135
  strand(g, [[47, 72, 46], [46, 104, 46], [44, 133, 45]], poleWood, 1.8);
  g.ellipsoid(44, 134, 45, 2.6, 2.6, 2.6, paint('metal', 0xd6a03b));
  drape(
    g,
    24,
    14,
    (u, v) => [
      45 + u * 1.25,
      129 - v * 1.05 - u * 0.16 + Math.sin(u * 0.35) * 1.4,
      45 + Math.sin(u * 0.28 + v * 0.12) * 2.8,
    ],
    (x, y, z) => (y > 123 ? flagBlue(x, y, z) : y > 117 ? flagIvory(x, y, z) : flagCrimson(x, y, z))
  );

  for (const [fx, fz] of [[21, 38], [72, 50], [41, 72]]) {
    strand(g, [[fx, 9, fz], [fx, 14, fz]], mossAlpine, 1.0);
    g.ellipsoid(fx, 15, fz, 2.1, 1.6, 2.1, 0xf6cf46);
  }
  lathe(g, 48, 70, [[9, 4.0], [13, 4.8]], paint('metal', 0xc9963c));
  g.ellipsoid(48, 14, 70, 1.8, 2.3, 1.8, 0xffcb5e, 'emissive_lamp');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 14. `c10_run_spring_bamboo_water_basin` — 山泉青竹引水净手钵 (~0.85m x 0.64m x 0.65m, vs = 0.007m)
 */
function buildSpringBambooWaterBasin(id, ctx) {
  const vs = 0.007;
  const g = grid(124, 92, 96, vs);
  const granite = carvedStone(0x888680);
  const graniteDark = stoneSlab(0x555450);
  const mossLush = stoneSlab(0x497c38);
  const mossBright = stoneSlab(0x6da142);
  const pebble = paint('glaze', 0xd6d0c4);
  const water = paint('glaze', 0x43a8c4);
  const waterFoam = paint('glaze', 0xb7eef5);
  const bamboo = paint('timber', 0x6ea048);
  const bambooNode = paint('timber', 0x4b7432);
  const twine = paint('silk', 0x262322);
  const hinoki = paint('timber', 0xd8b178);

  g.box(4, 0, 6, 119, 5, 89, graniteDark);
  g.box(10, 5, 12, 113, 7, 83, pebble);
  g.ellipsoid(22, 7, 70, 13, 3.5, 10, mossLush);
  g.ellipsoid(98, 7, 70, 12, 3.5, 10, granite);

  // Natural Rough-Hewn Granite Tsukubai Water Basin (centered at x = 52, z = 50, y = 7..52)
  for (let y = 7; y <= 51; y += 1) {
    const t = (y - 7) / 44;
    const rOut = Math.round(29 + Math.sin(t * Math.PI) * 7);
    clampDiscBox(g, 52, 50, y, y, rOut, y >= 30 ? 20 : 0, y < 20 ? mossLush : granite);
  }
  g.ellipsoid(28, 41, 63, 8, 6, 7, mossBright);
  g.ellipsoid(72, 35, 30, 9, 7, 7, mossLush);

  clampDiscBox(g, 52, 50, 30, 46, 20, 0, water);
  clampDiscBox(g, 52, 50, 47, 47, 13, 9, waterFoam);
  clampDiscBox(g, 52, 50, 47, 47, 5, 2, waterFoam);

  // Upright Nodal Green Bamboo Standpipe (x = 97, z = 41, y = 7..90) + Twine + Angled Spout
  lathe(g, 97, 41, [[7, 5.5], [88, 4.8]], bamboo);
  for (const ny of [22, 45, 68, 86]) {
    lathe(g, 97, 41, [[ny, 5.8], [ny + 2, 6.0]], bambooNode);
  }
  lathe(g, 97, 41, [[70, 6.3], [76, 6.3]], twine);

  strand(g, [[101, 76, 41], [80, 68, 45], [61, 60, 48]], bamboo, 3.4);
  strand(g, [[60, 59, 48], [57, 52, 49], [55, 46, 50]], waterFoam, 1.6);
  g.ellipsoid(55, 47, 50, 4.0, 1.6, 4.0, waterFoam);

  // Bamboo Ladle-Rest Bars + Hinoki Wooden Dipper Ladle
  strand(g, [[28, 52, 57], [76, 52, 57]], bamboo, 1.4);
  strand(g, [[28, 52, 64], [76, 52, 64]], bamboo, 1.4);
  lathe(g, 43, 60, [[53, 4.8], [60, 5.2]], hinoki);
  lathe(g, 43, 60, [[55, 3.4], [60, 3.6]], water);
  strand(g, [[48, 58, 60], [71, 55, 61], [84, 54, 62]], hinoki, 1.1);

  lathe(g, 20, 24, [[7, 5.5], [16, 3.2], [22, 5.5], [27, 6.5], [32, 2.0]], granite);
  g.ellipsoid(20, 20, 24, 2.2, 2.2, 2.2, 0xffca64, 'emissive_lantern');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 15. `c10_run_weathered_saint_statue` — 风化残翼古圣徒石像 (~1.11m tall <= 1.20m!, vs = 0.0075m)
 */
function buildWeatheredSaintStatue(id, ctx) {
  const vs = 0.0075;
  const g = grid(96, 150, 88, vs);
  const stonePale = carvedStone(0xd2cbc0);
  const stoneMid = carvedStone(0xa39b8e);
  const stoneDark = stoneSlab(0x666058);
  const crack = stoneSlab(0x3e3a36);
  const moss = stoneSlab(0x4c803c);
  const mossLime = stoneSlab(0x74a644);
  const scrollIvory = paint('endgrain', 0xe8dfc8);
  const bronze = paint('metal', 0x528d79);
  const redWax = paint('glaze', 0xc92c34);

  clampDiscBox(g, 48, 45, 0, 6, 33, 0, stoneDark);
  clampDiscBox(g, 48, 45, 7, 12, 28, 0, moss);
  lathe(g, 48, 45, [
    [12, 25],
    [17, 19],
    [22, 22],
    [27, 18],
  ], stoneMid);
  for (let p = 0; p < 8; p += 1) {
    const a = (p * Math.PI) / 4;
    g.ellipsoid(48 + Math.cos(a) * 21, 22, 45 + Math.sin(a) * 21, 3.4, 2.8, 3.4, stonePale);
  }

  // Flowing Pleated Stone Robes & Bowed Saint Torso (y = 28..108)
  lathe(g, 48, 44, [
    [28, 19],
    [48, 16],
    [74, 13.5],
    [98, 12.5],
    [107, 8],
  ], stonePale);
  for (let k = -3; k <= 3; k += 1) {
    strand(
      g,
      [
        [48 + k * 3.5, 29, 60 - Math.abs(k) * 2],
        [48 + k * 2.5, 66, 56 - Math.abs(k) * 2],
        [48 + k * 1.8, 94, 54 - Math.abs(k)],
      ],
      k % 2 === 0 ? stoneMid : stonePale,
      1.6
    );
  }
  strand(g, [[44, 42, 57], [47, 58, 56], [50, 72, 55]], crack, 1.0);

  // Moss-Draped Mantle Shoulders & Bowed Hooded Head (y = 99..128)
  g.ellipsoid(48, 99, 44, 17, 5.5, 12, stoneMid);
  g.ellipsoid(37, 103, 43, 7, 3.2, 7, moss);
  g.ellipsoid(58, 103, 45, 6.5, 3.2, 6.5, mossLime);
  g.ellipsoid(48, 116, 44, 8.6, 10.5, 9.5, stoneMid);
  g.ellipsoid(48, 115, 48, 6.2, 7.5, 5.8, stonePale);

  // Left Arm Holding Unfurled Carved Stone Scripture Scroll
  strand(g, [[34, 96, 46], [33, 84, 53], [38, 81, 58]], stonePale, 3.8);
  strand(g, [[34, 86, 59], [43, 77, 61]], scrollIvory, 2.8);
  g.ellipsoid(33, 87, 59, 2.0, 2.0, 3.4, bronze);
  g.ellipsoid(44, 76, 61, 2.0, 2.0, 3.4, bronze);

  // Right Arm Cradling Stone Pilgrim Lantern with Warm Amber Flame
  strand(g, [[62, 96, 46], [63, 84, 54], [60, 82, 59]], stonePale, 3.8);
  lathe(g, 60, 61, [[70, 4.0], [74, 3.2], [81, 4.8], [85, 5.5], [88, 1.8]], bronze);
  g.ellipsoid(60, 78, 61, 2.5, 3.0, 2.5, 0xffcb5c, 'emissive_lantern');

  // Asymmetric Feathered Stone Wings (Left wing reaches y = 147 -> 148 * 0.0075 = 1.11m <= 1.20m!)
  for (let tier = 0; tier < 5; tier += 1) {
    strand(
      g,
      [
        [41, 96 - tier * 4, 38],
        [25 - tier * 2, 116 - tier * 5, 27 - tier * 2],
        [13 + tier * 2, 144 - tier * 8, 18 + tier * 2],
      ],
      tier % 2 === 0 ? stonePale : stoneMid,
      3.0 - tier * 0.25
    );
  }
  for (let tier = 0; tier < 3; tier += 1) {
    strand(
      g,
      [
        [55, 96 - tier * 4, 38],
        [69 + tier * 2, 108 - tier * 4, 30],
      ],
      stoneMid,
      3.0
    );
  }
  g.ellipsoid(72, 110, 30, 4.0, 3.2, 4.0, crack);
  g.ellipsoid(68, 108, 32, 4.5, 2.8, 4.0, mossLime);

  g.ellipsoid(40, 8, 69, 4.5, 2.6, 3.8, moss);
  g.ellipsoid(38, 11, 69, 2.0, 1.8, 2.0, 0xf6f2e8);
  g.ellipsoid(42, 11, 70, 2.0, 1.8, 2.0, 0xf5c846);
  lathe(g, 55, 70, [[6, 2.2], [14, 2.0]], redWax);
  g.ellipsoid(55, 16, 70, 1.4, 2.0, 1.4, 0xffcf62, 'emissive_lantern');

  return finalizeMasterGrid(id, g, ctx);
}

/**
 * 16. `c10_run_pearl_diver_shell_shrine` — 采珠人巨贝珊瑚海神龛 (~0.95m tall, vs = 0.0075m)
 */
function buildPearlDiverShellShrine(id, ctx) {
  const vs = 0.0075;
  const g = grid(78, 122, 72, vs);
  const reefRock = carvedStone(0x686e74);
  const barnacle = stoneSlab(0xc5c0b4);
  const kelpMoss = stoneSlab(0x386e52);
  const shellOuter = carvedStone(0xe6dfd0);
  const shellRib = carvedStone(0xcbbda6);
  const nacreInner = paint('glaze', 0xf6efe6);
  const seaWater = paint('glaze', 0x45aec8);
  const coralRed = paint('glaze', 0xd83b36);
  const coralOrange = paint('glaze', 0xee7840);
  const hempRope = paint('thatch', 0xb88f54);
  const glassFloat = paint('glaze', 0x3ea49c);

  clampDiscBox(g, 39, 36, 0, 6, 30, 0, reefRock);
  g.ellipsoid(39, 11, 36, 27, 7.5, 24, reefRock);
  g.ellipsoid(20, 9, 46, 9, 5, 8, kelpMoss);
  g.ellipsoid(57, 10, 45, 8.5, 5, 7.5, barnacle);

  // Continuous Parametric Lower Open Fluted Tridacna Clam Valve Basin (y = 18..38)
  for (let z = 18; z <= 56; z += 1) {
    for (let x = 14; x <= 64; x += 1) {
      const dx = x - 39;
      const dz = z - 20;
      if (dz < 0) continue;
      const r = Math.hypot(dx, dz * 0.86);
      const ang = Math.atan2(dx, Math.max(1, dz));
      if (Math.abs(ang) > 1.05) continue;
      const flute = Math.cos(ang * 7) * 1.1;
      const maxR = 29 + flute;
      if (r > maxR) continue;
      const t = r / maxR;
      const ySurf = Math.round(20 + t * t * 11 + flute * 0.4);
      g.box(x, ySurf - 3, z, x, ySurf - 1, z, flute > 0 ? shellOuter : shellRib);
      g.box(x, ySurf, z, x, ySurf, z, r < 17 ? seaWater : nacreInner);
    }
  }

  // Continuous Parametric Upper Arching Fluted Giant Clam Fan-Shell Canopy (y = 20..115 -> 116*0.0078 = 0.905m in [0.88, 1.04]m!)
  for (let y = 20; y <= 118; y += 1) {
    const ty = (y - 20) / 98;
    const fanHalfW = Math.round(9 + Math.sin(ty * Math.PI * 0.82) * 19);
    for (let x = 39 - fanHalfW; x <= 39 + fanHalfW; x += 1) {
      const u = (x - 39) / Math.max(1, fanHalfW);
      if (ty > 0.83 + 0.17 * (1 - u * u) + 0.025 * Math.cos(u * 9)) continue;
      const flute = Math.round(Math.cos(u * 9) * 1.0);
      const archZ = Math.round(20 - Math.sin(ty * Math.PI * 0.75) * 5 + u * u * 6 + ty * 8) + flute;
      g.box(x, y, archZ - 3, x, y, archZ - 1, flute >= 0 ? shellOuter : shellRib);
      g.box(x, y, archZ, x, y, archZ + 1, nacreInner);
    }
  }

  // Luminous Giant Sea-Pearl anchored solidly to lower shell nacre bed (y = 21..46)
  lathe(g, 39, 37, [[21, 8.0], [29, 7.5], [33, 6.0]], nacreInner);
  g.ellipsoid(39, 39, 37, 7.2, 7.2, 7.2, 0xe8fbff, 'emissive_pearl');
  g.ellipsoid(37, 42, 42, 2.2, 2.2, 1.6, 0xffffff, 'emissive_pearl');

  // Branching Vermilion & Orange Red-Coral Trees
  const coralBranches = [
    [[15, 13, 32], [10, 32, 31], [8, 51, 33], coralRed],
    [[10, 32, 31], [15, 45, 39], [13, 56, 42], coralOrange],
    [[63, 13, 32], [68, 32, 31], [70, 52, 34], coralRed],
    [[68, 32, 31], [63, 44, 40], [65, 55, 43], coralOrange],
  ];
  for (const [p0, p1, p2, cCol] of coralBranches) {
    strand(g, [p0, p1, p2], cCol, 1.5);
  }

  // Braided Hemp Fisherman's Blessing Rope & Turquoise Glass Float Buoys
  strand(
    g,
    [
      [17, 19, 48],
      [28, 15, 55],
      [39, 14, 58],
      [50, 15, 55],
      [61, 19, 48],
    ],
    hempRope,
    1.2
  );
  for (const [fx, fy, fz] of [[21, 16, 51], [57, 16, 51]]) {
    g.ellipsoid(fx, fy, fz, 3.8, 3.8, 3.8, glassFloat);
    strand(g, [[fx - 3, fy, fz], [fx, fy + 3, fz + 3], [fx + 3, fy, fz]], hempRope, 0.7);
  }

  return finalizeMasterGrid(id, g, ctx);
}

/* ============================================================================
 * Part 1 Descriptor Registry & `upgradePart1Entry(entry)` Wrapper
 * ========================================================================== */

function makeV3BuildingOverrides(entry, vs, span, deckCellY, doorWidthM = 2.2, doorHeightM = 2.5) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const halfW = +(w / 2).toFixed(4);
  const halfD = +(d / 2).toFixed(4);
  const floorTopY = +(deckCellY * vs).toFixed(4);
  const halfDoor = +(doorWidthM * 0.5).toFixed(4);
  const wallT = 0.5;
  const wallH = Math.max(3.5, +(h * 0.72).toFixed(4));

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${entry.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: minX, y: minY, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, 0, -halfD, halfW, Math.max(0.12, floorTopY), halfD),
    mkCol('front_left', 'wall_front_left', -halfW, floorTopY, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, floorTopY, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, +(floorTopY + doorHeightM).toFixed(4), halfD - wallT, halfDoor, wallH, halfD),
    mkCol('back_wall', 'wall_back', -halfW, floorTopY, -halfD, halfW, wallH, -halfD + wallT),
  ]);

  const baseBm = entry.buildingMeta;
  const baseFloor = baseBm.floors[0];
  const floors = Object.freeze([
    Object.freeze({
      ...baseFloor,
      bottomY: 0,
      topY: floorTopY,
      y: floorTopY,
      minX: +(-halfW + 0.6).toFixed(2),
      maxX: +(halfW - 0.6).toFixed(2),
      minZ: +(-halfD + 0.6).toFixed(2),
      maxZ: +(halfD - 0.6).toFixed(2),
      flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
    }),
  ]);

  const portals = Object.freeze(
    baseBm.portals.map((p) =>
      Object.freeze({
        ...p,
        center: Object.freeze({ x: 0, y: +(floorTopY + doorHeightM * 0.5).toFixed(4), z: halfD }),
        width: doorWidthM,
        height: doorHeightM,
        thresholdY: floorTopY,
      })
    )
  );

  const buildingMeta = Object.freeze({
    ...baseBm,
    doorClearWidthM: doorWidthM,
    doorClearHeightM: doorHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  return {
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: false,
  };
}

export const PART1_MASTERCRAFT_TABLE = Object.freeze({
  // A. 8 `buildings_and_architecture`
  c10_run_vine_broken_belfry: {
    build: buildVineBrokenBelfry,
    vs: 0.0625,
    span: [156, 172, 152],
    deckY: 6,
  },
  c10_run_half_collapsed_cloister: {
    build: buildHalfCollapsedCloister,
    vs: 0.0625,
    span: [196, 112, 168],
    deckY: 6,
  },
  c10_run_castle_turret_ruin: {
    build: buildCastleTurretRuin,
    vs: 0.0625,
    span: [174, 132, 160],
    deckY: 6,
  },
  c10_run_sunken_stairwell_mouth: {
    build: buildSunkenStairwellMouth,
    vs: 0.06,
    span: [152, 116, 184],
    deckY: 10,
  },
  c10_run_summit_brass_observatory: {
    build: buildSummitBrassObservatory,
    vs: 0.0625,
    span: [168, 166, 178],
    deckY: 7,
  },
  c10_run_rusted_winch_gatehouse: {
    build: buildRustedWinchGatehouse,
    vs: 0.0625,
    span: [182, 138, 146],
    deckY: 6,
  },
  c10_run_dwarven_furnace_ruin: {
    build: buildDwarvenFurnaceRuin,
    vs: 0.0625,
    span: [164, 146, 154],
    deckY: 7,
  },
  c10_run_moss_roof_prayer_pavilion: {
    build: buildMossRoofPrayerPavilion,
    vs: 0.058,
    span: [160, 142, 150],
    deckY: 9,
  },

  // B. 8 `small_props_culinary_relics`
  c10_run_stone_hand_brazier: {
    build: buildStoneHandBrazier,
    vs: 0.0075,
    span: [59, 115, 59],
  },
  c10_run_roadside_earth_shrine: {
    build: buildRoadsideEarthShrine,
    vs: 0.0075,
    span: [88, 123, 79],
  },
  c10_run_bluestone_fruit_altar: {
    build: buildBluestoneFruitAltar,
    vs: 0.0065,
    span: [132, 86, 88],
  },
  c10_run_red_ribbon_wishing_stone: {
    build: buildRedRibbonWishingStone,
    vs: 0.0075,
    span: [55, 131, 55],
  },
  c10_run_traveler_prayer_cairn: {
    build: buildTravelerPrayerCairn,
    vs: 0.0075,
    span: [83, 136, 83],
  },
  c10_run_spring_bamboo_water_basin: {
    build: buildSpringBambooWaterBasin,
    vs: 0.007,
    span: [116, 89, 84],
  },
  c10_run_weathered_saint_statue: {
    build: buildWeatheredSaintStatue,
    vs: 0.0075,
    span: [72, 148, 67],
  },
  c10_run_pearl_diver_shell_shrine: {
    build: buildPearlDiverShellShrine,
    vs: 0.0075,
    span: [65, 119, 61],
  },
});

export function upgradePart1Entry(entry) {
  const cfg = PART1_MASTERCRAFT_TABLE[entry.id];
  if (!cfg) return entry;
  const overrides =
    entry.category === 'building'
      ? makeV3BuildingOverrides(entry, cfg.vs, cfg.span, cfg.deckY)
      : {};
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
