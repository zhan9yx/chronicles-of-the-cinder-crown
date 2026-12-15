/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 12 (Carbon-08, Part 2 / 2 -> Full-Pack 32/32 Closeout):
 *   - Group A: 2 Folk Wayfarer Micro-Voxel Shrines (`small_props_culinary_relics`, `vs = 0.0074m`, `max <= 1.15m`)
 *       1. `c10_run_forester_antler_shrine`   (鹿角守林龛)
 *       2. `c10_run_crossroad_windward_stele` (路口镇风碑)
 *   - Group B: 14 Ancient Civilization Ruins, Colossi & Aqueducts (`flora_and_landforms`, `vs = 0.034m - 0.042m`)
 *       3..16: Doric colonnade, astral relief wall, sacred altar, sunken triumphal arch, fallen broadsword obelisk,
 *              root-heaved checker court, sun-compass mosaic court, amphitheater tiers, headless shield colossus,
 *              winged lion guardian, collapsed adit minecart track, giant sundial monolith arc, two-tier aqueduct pier,
 *              and coastal spiral-stair beacon stump.
 *
 * Unites seamlessly with untouched `mastercraftPart1.js` (first 16 entries) for 32/32 100% V3 completion.
 * Strict hygiene: zero smooth geometry words, zero middle-dots, zero Unicode emoji, zero external IP terms.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_SOLID = 1;
const MAT_METAL = 2;

/* ============================================================================
 * 6-Neighbor Single-Component Connectivity Enforcer (`0 DISCONNECTED`)
 * ========================================================================== */

function pruneToMainComponent(g) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
}

function finalizeRuinAsset(id, g, ctx) {
  pruneToMainComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Shared Masonry, Weathering, Carving & Botanical Ruin Helpers
 * ========================================================================== */

function dualSurface(kindA, hexA, kindB, hexB, step = 4) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function weatheredAshlar(mainHex, mossHex = 0x4b7834, darkHex = null) {
  const stoneMain = paint('ashlar', mainHex);
  const stoneDark = paint('ashlar', darkHex ?? shadeColorHex(mainHex, 0.78));
  const moss = paint('thatch', mossHex);
  return (x, y, z) => {
    const h = Math.sin(x * 0.23 + z * 0.27 + y * 0.19);
    if (y < 14 && h > 0.48) return moss(x, y, z);
    if (h < -0.35) return stoneDark(x, y, z);
    return stoneMain(x, y, z);
  };
}

function sweepBeam(g, pts, r0, r1, color, mat = MAT_SOLID) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.45));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.8, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function stampIvyCreeper(g, points, leafDarkHex = 0x1e5428, leafBrightHex = 0x5aa344, flowerHex = 0) {
  const vineStem = paint('timber', 0x4a3625);
  const leafDark = paint('thatch', leafDarkHex);
  const leafBright = paint('thatch', leafBrightHex);
  strand(g, points, vineStem, 1.0);
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay, az] = points[i - 1];
    const [bx, by, bz] = points[i];
    const steps = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay, bz - az) / 3.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      const pz = az + (bz - az) * t;
      g.ellipsoid(px, py, pz, 2.5, 2.0, 2.5, (s + i) % 2 === 0 ? leafDark : leafBright);
      if (flowerHex && (s + i) % 4 === 0) {
        g.ellipsoid(px, py + 1.5, pz, 1.3, 1.3, 1.3, flowerHex);
      }
    }
  }
}

function stampWildRuinTerrain(g, cx, cz, rx, rz, hBase = 8, cfg = {}) {
  const earth = dualSurface('ashlar', cfg.soilHex ?? 0x3b2f26, 'plaster', 0x2c221b, 4);
  const turf = dualSurface('thatch', cfg.mossHex ?? 0x457030, 'thatch', cfg.grassHex ?? 0x65993e, 3);
  const stone = paint('ashlar', cfg.stoneHex ?? 0x737572);

  g.ellipsoid(cx, 0, cz, rx + 2, 2.2, rz + 2, earth);
  g.ellipsoid(cx, Math.max(2, hBase * 0.45), cz, rx, hBase * 0.65, rz, (x, y, z) =>
    y > hBase * 0.55 ? turf(x, y, z) : earth(x, y, z)
  );
  // Natural scattered mossy boundary boulders & wildflower tufts
  for (let i = 0; i < 6; i += 1) {
    const a = i * 1.05 + 0.3;
    const bx = cx + Math.cos(a) * (rx * 0.82);
    const bz = cz + Math.sin(a) * (rz * 0.82);
    g.ellipsoid(bx, 3.5, bz, 5.5, 3.6, 5.0, i % 2 === 0 ? stone : turf);
    if (i % 2 === 1) {
      g.ellipsoid(bx + 2, 6, bz - 1, 1.8, 1.6, 1.8, cfg.flowerHex ?? 0xfacc15);
    }
  }
}

function stampFlutedDoricColumn(g, cx, cz, y0, yTop, baseR, brokenSlope = 0, stoneFn, withCapital = false) {
  // Moulded square plinth & beveled stepped base pad
  g.box(cx - baseR - 2, y0, cz - baseR - 2, cx + baseR + 2, y0 + 2, cz + baseR + 2, stoneFn);
  for (let y = y0 + 3; y <= yTop; y += 1) {
    const entasis = 1 - ((y - y0) / 80) * 0.16;
    const r = Math.max(3.5, baseR * entasis);
    const rCeil = Math.ceil(r + 1.5);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (brokenSlope !== 0 && y > yTop - 7 + dx * brokenSlope * 0.6 + dz * 0.3) continue;
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = 1 - 0.08 * Math.max(0, Math.cos(ang * 12));
        if (d <= r * flute) {
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), stoneFn(Math.round(cx + dx), y, Math.round(cz + dz)));
        }
      }
    }
  }
  if (withCapital) {
    lathe(g, cx, cz, [[yTop - 3, baseR * 0.88], [yTop, baseR * 1.22]], stoneFn);
    g.box(cx - Math.round(baseR * 1.28), yTop, cz - Math.round(baseR * 1.28), cx + Math.round(baseR * 1.28), yTop + 3, cz + Math.round(baseR * 1.28), stoneFn);
  }
}

/* ============================================================================
 * GROUP A: 2 FOLK WAYFARER MICRO-VOXEL SHRINES (`rule.index === 1`, <= 0.008m)
 * ========================================================================== */

// 1. c10_run_forester_antler_shrine (鹿角守林龛, vs = 0.0074m, max <= 1.15m)
function buildForesterAntlerShrine(id, ctx) {
  const vs = 0.0074;
  const g = grid(106, 138, 90, vs);
  const cx = 53;
  const cz = 45;
  const oakBark = dualSurface('timber', 0x4a3321, 'timber', 0x362315, 4);
  const cedarTimber = dualSurface('timber', 0x7c4d2b, 'timber', 0x5e381e, 4);
  const heartwood = paint('endgrain', 0xb88b58);
  const moss = dualSurface('thatch', 0x3b6e28, 'thatch', 0x65a30d, 3);
  const flagstone = dualSurface('ashlar', 0x646866, 'ashlar', 0x474a49, 4);
  const antlerIvory = dualSurface('plaster', 0xf2ead9, 'plaster', 0xd6c7ad, 3);
  const bronze = paint('metal', 0x7c8c6e);
  const fluoriteGlow = dualSurface('glaze', 0x10b981, 'glaze', 0x6ee7b7, 2);

  // Mossy woodland flagstone apron & buttressed hollow-oak stump pedestal (y = 0..32)
  g.ellipsoid(cx, 2, cz, 41, 4.5, 34, flagstone);
  g.ellipsoid(cx, 5, cz, 37, 4.0, 30, (x, y, z) => ((x + z) % 3 === 0 ? moss(x, y, z) : flagstone(x, y, z)));
  for (let r = 0; r < 8; r += 1) {
    const a = (r / 8) * Math.PI * 2 + 0.25;
    sweepBeam(
      g,
      [
        [cx + Math.cos(a) * 35, 4, cz + Math.sin(a) * 29],
        [cx + Math.cos(a) * 22, 12, cz + Math.sin(a) * 19],
        [cx + Math.cos(a) * 15, 26, cz + Math.sin(a) * 14],
      ],
      4.5,
      6.2,
      oakBark
    );
  }
  lathe(g, cx, cz - 2, [[5, 23], [18, 20], [30, 19]], oakBark);
  g.ellipsoid(cx, 30, cz - 2, 17, 2.5, 17, heartwood);

  // Hewn cedar shrine chamber & overhanging offering table (y = 28..84)
  g.box(cx - 21, 29, cz - 18, cx + 21, 33, cz + 20, cedarTimber);
  g.box(cx - 18, 33, cz - 17, cx + 18, 80, cz + 11, oakBark);
  // Carve deep arched shrine grotto niche opening toward +Z
  g.clearBox(cx - 13, 34, cz - 10, cx + 13, 72, cz + 13);
  g.box(cx - 13, 34, cz - 11, cx + 13, 72, cz - 10, heartwood);
  // Carved ranger forest-tree ward relief inside the niche backplate
  relief(g, cx - 8, 42, cz - 10, 16, 22, 0x4d7c0f);

  // Inside niche: glowing green fluorite ranger lantern (`闪烁幽绿萤石灯`)
  lathe(g, cx, cz - 1, [[34, 5.5], [38, 4.2], [51, 5.0], [56, 2.5]], bronze, MAT_METAL);
  g.ellipsoid(cx, 45, cz - 1, 4.4, 5.8, 4.4, fluoriteGlow);

  // Front offering ledge: cedar tribute dish with scaly conifer strobiles & dried amber mushrooms (`松果干菌`)
  g.ellipsoid(cx - 9, 35, cz + 13, 7.5, 2.2, 5.5, heartwood);
  g.ellipsoid(cx - 11, 38, cz + 13, 2.8, 3.6, 2.8, oakBark);
  g.ellipsoid(cx - 6, 38, cz + 14, 2.6, 3.2, 2.6, oakBark);
  // Dried woodland bolete mushroom tribute on right of shelf
  sweepBeam(g, [[cx + 10, 34, cz + 13], [cx + 10, 40, cz + 13]], 1.8, 1.5, antlerIvory);
  g.ellipsoid(cx + 10, 41, cz + 13, 4.8, 2.4, 4.5, paint('glaze', 0xb45309));

  // Steep mossy split-cedar shingle gable roof (y = 74..104)
  for (let dy = 0; dy <= 26; dy += 1) {
    const hw = Math.max(2, 25 - Math.round(dy * 0.88));
    const y = 76 + dy;
    g.box(cx - hw, y, cz - 21, cx + hw, y + 2, cz + 17, (x, yy, z) =>
      (x + z) % 7 === 0 && dy > 6 ? moss(x, yy, z) : cedarTimber(x, yy, z)
    );
  }

  // Crowned atop the ridge beam: grand sweeping 4-tined shed white stag antlers (`洁白脱落雄鹿枝角屋脊`, y = 100..133)!
  g.ellipsoid(cx, 102, cz - 2, 5.5, 3.8, 6.5, oakBark);
  for (const s of [-1, 1]) {
    sweepBeam(
      g,
      [
        [cx + s * 3, 102, cz],
        [cx + s * 17, 108, cz + 4],
        [cx + s * 31, 119, cz + 2],
        [cx + s * 38, 131, cz - 3],
      ],
      3.0,
      1.3,
      antlerIvory
    );
    // Brow tine, bez tine & royal fork tines
    sweepBeam(g, [[cx + s * 13, 106, cz + 3], [cx + s * 15, 116, cz + 13]], 2.0, 1.0, antlerIvory);
    sweepBeam(g, [[cx + s * 24, 114, cz + 3], [cx + s * 26, 127, cz + 9]], 1.9, 1.0, antlerIvory);
    sweepBeam(g, [[cx + s * 32, 121, cz + 1], [cx + s * 28, 132, cz - 7]], 1.7, 1.0, antlerIvory);
  }

  return finalizeRuinAsset(id, g, ctx);
}

// 2. c10_run_crossroad_windward_stele (路口镇风碑, vs = 0.0074m, max <= 1.15m)
function buildCrossroadWindwardStele(id, ctx) {
  const vs = 0.0074;
  const g = grid(102, 140, 86, vs);
  const cx = 48;
  const cz = 43;
  const bluestone = weatheredAshlar(0x64707a, 0x457330, 0x444d54);
  const carvedSlate = paint('ashlar', 0x475569);
  const mossCap = dualSurface('thatch', 0x3f6e2a, 'thatch', 0x6ea338, 3);
  const crimsonSash = dualSurface('silk', 0xb91c1c, 'silk', 0xdc2626, 3);
  const verdigrisBronze = dualSurface('metal', 0x3b7a6c, 'metal', 0x8ca87c, 3);
  const warmBrass = paint('metal', 0xd99f2e);
  const lanternFlame = dualSurface('glaze', 0xf59e0b, 'glaze', 0xfef08a, 2);

  // Two-stepped crossroad cobblestone & dressed bluestone pedestal (y = 0..20)
  g.ellipsoid(cx + 2, 2, cz, 40, 4.2, 33, carvedSlate);
  g.box(cx - 28, 4, cz - 22, cx + 32, 12, cz + 22, bluestone);
  g.box(cx - 22, 12, cz - 16, cx + 22, 20, cz + 16, carvedSlate);
  g.ellipsoid(cx - 24, 13, cz + 16, 7, 3.2, 6, mossCap);

  // Thick upright bluestone windward stele shaft (x = cx-16..cx+16, z = cz-8..cz+8, y = 20..108)
  g.box(cx - 16, 20, cz - 8, cx + 16, 108, cz + 8, bluestone);
  // Tied crimson silk warding sash + trailing knot tails on left flank (`驱邪红绸`)
  g.box(cx - 17, 50, cz - 9, cx + 17, 56, cz + 9, crimsonSash);
  sweepBeam(g, [[cx - 17, 52, cz + 2], [cx - 22, 40, cz + 5], [cx - 20, 29, cz + 7]], 2.2, 1.4, crimsonSash);

  // Sculpted 4-direction Compass Wind-Rose Bas-Relief on front face (`四方风玫瑰罗盘浮雕`, cy = 78, z = cz + 8..10)
  relief(g, cx - 12, 63, cz + 8, 24, 29, 0x94a3b8);
  for (let a = 0; a < 8; a += 1) {
    const ang = (a * Math.PI) / 4;
    const len = a % 2 === 0 ? 10 : 7;
    strand(
      g,
      [[cx, 78, cz + 9], [cx + Math.round(Math.cos(ang) * len), 78 + Math.round(Math.sin(ang) * len), cz + 9]],
      a % 2 === 0 ? warmBrass : verdigrisBronze,
      1.1,
      MAT_METAL
    );
  }
  g.ellipsoid(cx, 78, cz + 10, 3.2, 3.2, 1.6, warmBrass, MAT_METAL);
  // Lower directional distance inscription grooves (y = 28..45)
  for (const gx of [cx - 8, cx - 2, cx + 4, cx + 9]) {
    g.box(gx, 28, cz + 8, gx + 1, 45, cz + 8, carvedSlate);
  }

  // Overhanging mossy stone gable cap crowning the stele (y = 107..132)
  for (let dy = 0; dy <= 22; dy += 1) {
    const hw = Math.max(3, 22 - Math.round(dy * 0.85));
    const y = 108 + dy;
    g.box(cx - hw, y, cz - 12, cx + hw, y + 2, cz + 12, dy > 10 ? mossCap : bluestone);
  }

  // Side wrought-iron eave arm suspending a verdigris bronze wind-bell (`青苔铜风铎`, x = cx + 16..cx + 31)
  g.box(cx + 16, 102, cz - 2, cx + 31, 105, cz + 2, carvedSlate);
  g.box(cx + 27, 95, cz - 1, cx + 29, 103, cz + 1, warmBrass, MAT_METAL);
  lathe(g, cx + 28, cz, [[81, 6.8], [86, 5.4], [93, 4.2], [96, 2.2]], verdigrisBronze, MAT_METAL);
  g.box(cx + 27, 68, cz - 2, cx + 29, 83, cz + 2, paint('timber', 0x78350f)); // wind-vane wooden clapper tag

  // Seated wayfarer guide lantern & tribute fruit on front-right pedestal step (`碑座指路风灯与供果`)
  g.box(cx + 15, 12, cz + 14, cx + 27, 21, cz + 24, carvedSlate);
  lathe(g, cx + 21, cz + 19, [[21, 5.5], [24, 4.5], [36, 5.0], [41, 2.2]], warmBrass, MAT_METAL);
  g.ellipsoid(cx + 21, 30, cz + 19, 4.2, 5.2, 4.2, lanternFlame);
  g.ellipsoid(cx - 10, 22, cz + 13, 3.2, 3.0, 3.2, paint('glaze', 0xdc2626));
  g.ellipsoid(cx - 4, 22, cz + 14, 3.0, 2.8, 3.0, paint('glaze', 0xf59e0b));

  return finalizeRuinAsset(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 14 ANCIENT CIVILIZATION RUINS & COLOSSI (`rule.index === 4`)
 * ========================================================================== */

// 3. c10_run_broken_pillar_colonnade (断壁石柱阵)
function buildBrokenPillarColonnade(id, ctx) {
  const vs = 0.04;
  const g = grid(116, 98, 104, vs);
  const cx = 58;
  const cz = 52;
  const marble = weatheredAshlar(0xd6d1c4, 0x4b7834, 0x9c9689);
  const stylobate = weatheredAshlar(0x8c887e, 0x3f6e2c, 0x5c5952);
  const sandstoneFrieze = paint('ashlar', 0xc9b38c);

  stampWildRuinTerrain(g, cx, cz, 49, 43, 8, { flowerHex: 0xfacc15 });

  // Two-stepped cracked Doric stylobate platform (x = 18..98, z = 20..84, y = 4..14)
  g.box(18, 4, 20, 98, 9, 84, stylobate);
  g.box(22, 9, 24, 94, 14, 80, marble);
  // Mossy root fracture splitting the SE stylobate corner
  g.clearBox(74, 10, 66, 82, 15, 81);
  g.ellipsoid(78, 10, 72, 7, 3.5, 6, paint('thatch', 0x4d7c0f));

  // Six fluted Doric columns: 2 full-height North columns carrying entablature + 4 broken at staggered heights!
  stampFlutedDoricColumn(g, 32, 34, 14, 76, 7.2, 0, marble, true);
  stampFlutedDoricColumn(g, 58, 34, 14, 76, 7.2, 0, marble, true);
  stampFlutedDoricColumn(g, 84, 34, 14, 52, 7.2, 0.8, marble, false);
  stampFlutedDoricColumn(g, 32, 68, 14, 62, 7.2, -0.7, marble, false);
  stampFlutedDoricColumn(g, 58, 68, 14, 38, 7.2, 0.9, marble, false);
  stampFlutedDoricColumn(g, 84, 68, 14, 47, 7.2, -0.8, marble, false);

  // Carved Doric architrave, triglyph frieze & fractured cornice spanning the two intact North capitals (y = 79..91)
  g.box(22, 79, 27, 69, 84, 41, marble);
  g.box(21, 84, 26, 67, 89, 42, sandstoneFrieze);
  for (let tx = 25; tx <= 63; tx += 8) {
    g.box(tx, 84, 42, tx + 3, 89, 43, stylobate); // Doric triglyph blocks
  }
  g.box(20, 89, 25, 64, 91, 43, marble);

  // Cascading climbing ivy draping from the broken entablature down the central pillar + fallen fluted drum on court!
  stampIvyCreeper(g, [[50, 91, 43], [56, 74, 41], [62, 50, 40], [60, 22, 39], [60, 14, 41]], 0x1b4d24, 0x52993e, 0xfacc15);
  sweepBeam(g, [[66, 18, 49], [83, 17, 57]], 6.2, 6.0, marble);

  return finalizeRuinAsset(id, g, ctx);
}

// 4. c10_run_weathered_relief_wall (风化浮雕墙)
function buildWeatheredReliefWall(id, ctx) {
  const vs = 0.036;
  const g = grid(116, 88, 82, vs);
  const cx = 58;
  const cz = 41;
  const greyWall = weatheredAshlar(0x7c807d, 0x457030, 0x525553);
  const paleLimestone = weatheredAshlar(0xbdb9ad, 0x568538, 0x8a867c);
  const muralSandstone = paint('plaster', 0xd4be94);
  const tarnishedBrass = paint('metal', 0xc99636);
  const astralCyan = paint('glaze', 0x38bdf8);

  stampWildRuinTerrain(g, cx, cz, 50, 33, 9, { flowerHex: 0xa855f7 });

  // Monumental fractured ashlar mural wall with buttress pilasters & stepped broken skyline (x = 14..102, z = 34..46)
  g.box(14, 7, 32, 102, 15, 48, greyWall);
  for (let x = 16; x <= 100; x += 1) {
    const u = (x - 55) / 45;
    const topH = Math.round(79 - u * u * 26 - (x > 74 ? (x - 74) * 0.7 : 0));
    g.box(x, 15, 35, x, Math.max(28, topH), 45, yCol(x, greyWall, paleLimestone));
  }
  function yCol(xVal, fnA, fnB) {
    return (x, y, z) => (y > 26 && y < 64 && xVal > 24 && xVal < 90 ? fnB(x, y, z) : fnA(x, y, z));
  }
  // Flanking fluted pilasters
  g.box(18, 15, 33, 25, 64, 47, greyWall);
  g.box(88, 15, 33, 95, 48, 47, greyWall);
  // Seismic diagonal crack splitting upper right mural
  for (let cy = 40; cy <= 75; cy += 1) {
    const cxCrack = 68 + Math.round((cy - 40) * 0.25);
    g.clearBox(cxCrack, cy, 34, cxCrack + 2, cy, 46);
  }

  // Recessed Astral Knight Procession Bas-Relief Panel on South face (`古代星辰骑士出征浅浮雕`, z = 45..48, y = 24..62)
  g.box(28, 24, 45, 85, 60, 46, muralSandstone);
  // Sculpted mounted knight silhouette, steed, raised lance & banner in high relief (z = 47..48)
  sweepBeam(g, [[37, 30, 47], [48, 34, 47], [55, 33, 47]], 3.6, 3.2, paleLimestone); // charger body
  sweepBeam(g, [[54, 34, 47], [60, 43, 47], [63, 41, 47]], 2.6, 2.0, paleLimestone); // arched steed neck & head
  for (const lx of [39, 44, 52, 56]) g.box(lx, 25, 47, lx + 1, 31, 47, paleLimestone); // steed legs
  g.box(45, 36, 47, 50, 47, 48, tarnishedBrass, MAT_METAL); // armored knight torso
  g.ellipsoid(47.5, 50, 48, 2.5, 2.5, 1.8, tarnishedBrass, MAT_METAL); // knight helm
  strand(g, [[43, 42, 48], [67, 56, 48]], tarnishedBrass, 1.1, MAT_METAL); // diagonal lance
  // Radiant 8-rayed Astral Star Emblem above the marching knight (cx = 74, cy = 48)
  g.ellipsoid(74, 48, 47, 6.5, 6.5, 1.8, tarnishedBrass, MAT_METAL);
  g.ellipsoid(74, 48, 48, 2.6, 2.6, 1.8, astralCyan);

  // Climbing ivy cascade & fallen carved relief rubble blocks at wall foot
  stampIvyCreeper(g, [[22, 65, 47], [26, 48, 47], [24, 28, 48], [22, 14, 49]], 0x1c4f24, 0x589e40, 0xfef08a);
  g.box(62, 8, 50, 75, 15, 58, paleLimestone);

  return finalizeRuinAsset(id, g, ctx);
}

// 5. c10_run_mossy_sacred_altar (青苔古祭台)
function buildMossySacredAltar(id, ctx) {
  const vs = 0.034;
  const g = grid(106, 74, 106, vs);
  const cx = 53;
  const cz = 53;
  const altarStone = weatheredAshlar(0x888d86, 0x3f702d, 0x5a5e58);
  const sacredMarble = weatheredAshlar(0xcfd4cc, 0x5b913b, 0x969c95);
  const mossRich = dualSurface('thatch', 0x366627, 'thatch', 0x67a339, 3);
  const springWater = dualSurface('glaze', 0x0284c7, 'glaze', 0x7dd3fc, 2);
  const bronzeBrazier = paint('metal', 0x527a68);

  stampWildRuinTerrain(g, cx, cz, 45, 45, 7, { flowerHex: 0x818cf8 });

  // Three-stepped octagonal mossy ceremonial podium (y = 5..23) + 4 cardinal stair flights
  lathe(g, cx, cz, [[5, 38], [11, 37], [12, 31], [17, 30], [18, 24], [23, 23]], (x, y, z) =>
    (x * 3 + z * 5) % 11 === 0 && y > 10 ? mossRich(x, y, z) : altarStone(x, y, z)
  );
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let st = 0; st < 4; st += 1) {
      const dist = 24 + st * 4;
      const topY = 22 - st * 4;
      const wx = dx === 0 ? 7 : 2;
      const wz = dz === 0 ? 7 : 2;
      g.box(cx + dx * dist - wx, 5, cz + dz * dist - wz, cx + dx * dist + wx, topY, cz + dz * dist + wz, sacredMarble);
    }
  }

  // Four corner stone-and-bronze braziers (`四角残火盆`, two intact, two weathered/chipped)
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bx = Math.round(cx + Math.cos(a) * 21);
    const bz = Math.round(cz + Math.sin(a) * 21);
    const colH = i % 2 === 0 ? 41 : 34;
    g.box(bx - 3, 18, bz - 3, bx + 3, colH, bz + 3, altarStone);
    lathe(g, bx, bz, [[colH, 3.5], [colH + 5, 6.2]], bronzeBrazier, MAT_METAL);
    g.ellipsoid(bx, colH + 4, bz, 4.0, 1.8, 4.0, i === 0 ? 0xf59e0b : mossRich);
  }

  // Central carved sacrificial mensa table with runic libation runnels (`导流槽`) & clear rainwater font
  g.box(cx - 11, 23, cz - 9, cx + 11, 36, cz + 9, sacredMarble);
  g.clearBox(cx - 7, 34, cz - 5, cx + 7, 37, cz + 5);
  g.box(cx - 7, 33, cz - 5, cx + 7, 34, cz + 5, springWater);
  // Runnel drainage channels carved along front & side lips
  g.box(cx - 1, 34, cz + 5, cx + 1, 35, cz + 9, springWater);

  // Broken twin-horned sun-arch stela rising behind the mensa (`y = 23..66`)
  g.box(cx - 9, 23, cz - 14, cx + 9, 53, cz - 10, sacredMarble);
  sweepBeam(g, [[cx - 8, 52, cz - 12], [cx - 12, 65, cz - 12]], 3.2, 1.6, sacredMarble);
  sweepBeam(g, [[cx + 8, 52, cz - 12], [cx + 11, 59, cz - 12]], 3.2, 1.8, sacredMarble);
  stampIvyCreeper(g, [[cx - 10, 62, cz - 12], [cx - 6, 42, cz - 10], [cx - 11, 24, cz - 9]], 0x1e5428, 0x65a30d, 0x818cf8);

  return finalizeRuinAsset(id, g, ctx);
}

// 6. c10_run_half_sunken_stone_gate (半沉古石门)
function buildHalfSunkenStoneGate(id, ctx) {
  const vs = 0.04;
  const g = grid(116, 98, 88, vs);
  const cx = 58;
  const cz = 44;
  const mireEarth = dualSurface('ashlar', 0x302b24, 'thatch', 0x3b5929, 3);
  const fenWater = dualSurface('glaze', 0x0369a1, 'glaze', 0x38bdf8, 4);
  const archStone = weatheredAshlar(0x949186, 0x457330, 0x636159);
  const voussoirPale = paint('ashlar', 0xcfcab8);
  const runeBronze = paint('metal', 0x7c8c62);

  // Marshland mud-and-sedge bank + reflective fen water pool around the sunken threshold (y = 0..10)
  g.ellipsoid(cx, 0, cz, 50, 2.0, 36, mireEarth);
  g.ellipsoid(cx, 4, cz, 47, 4.5, 33, mireEarth);
  g.ellipsoid(cx, 6, cz + 2, 32, 2.2, 20, fenWater);

  // Tilted Monumental Keystone Triumphal Arch Gate (`半截倾斜沉入泥沼的巨型楔石凯旋圆拱门`, ~9 deg tilt!)
  const tilt = 0.16; // left (-X) sunken deeper into fen, right (+X) towering higher
  for (let u = -34; u <= 34; u += 1) {
    for (let v = 0; v <= 78; v += 1) {
      // Arch opening cutout (`|u| <= 16` up to spring `v = 40`, then semicircular intrados radius 16)
      const inOpening =
        (Math.abs(u) <= 16 && v <= 40) ||
        (v > 40 && Math.hypot(u, v - 40) <= 16.0);
      if (inOpening) continue;

      // Fracture top-left corner of attic cornice for authentic ancient ruin silhouette
      if (u < -18 && v > 66 + (u + 18) * 0.8) continue;

      const wx = Math.round(cx + u - (v - 30) * tilt);
      const wy = Math.round(4 + v + (u + 34) * tilt);
      if (wy < 5 || wy >= g.dimY - 2 || wx < 4 || wx >= g.dimX - 4) continue;

      const radArch = Math.hypot(u, v - 40);
      const isVoussoir = v >= 38 && radArch > 16.0 && radArch <= 23.5;
      const isKeystone = Math.abs(u) <= 3 && v >= 55 && v <= 66;
      const isFrieze = v >= 67 && v <= 71 && Math.abs(u) <= 28;
      const zHalf = isKeystone || v >= 74 ? 9 : isVoussoir ? 8 : 7;

      const col = isKeystone
        ? voussoirPale
        : isFrieze
        ? runeBronze
        : isVoussoir && Math.floor((Math.atan2(v - 40, u) + 3.2) * 5) % 2 === 0
        ? voussoirPale
        : archStone;
      g.box(wx, wy, cz - zHalf, wx, wy + 1, cz + zHalf, col);
    }
  }

  // Marsh cattail reeds in the water & trailing ivy draping off the high right cornice
  for (const [rx, rz, rh] of [[-24, 15, 24], [-19, 18, 21], [27, -14, 23]]) {
    sweepBeam(g, [[cx + rx, 6, cz + rz], [cx + rx + 1, 6 + rh, cz + rz]], 1.2, 0.9, paint('thatch', 0x4d7c0f));
    g.ellipsoid(cx + rx + 1, 6 + rh - 4, cz + rz, 1.6, 3.2, 1.6, paint('timber', 0x5c3a21));
  }
  stampIvyCreeper(g, [[cx + 18, 88, cz + 8], [cx + 22, 66, cz + 8], [cx + 25, 40, cz + 8], [cx + 27, 16, cz + 8]]);

  return finalizeRuinAsset(id, g, ctx);
}

// 7. c10_run_fallen_sword_obelisk (倒塌剑尖碑)
function buildFallenSwordObelisk(id, ctx) {
  const vs = 0.036;
  const g = grid(124, 74, 88, vs);
  const cx = 62;
  const cz = 44;
  const granite = weatheredAshlar(0x8a8d8a, 0x5a8736, 0x595c59);
  const lichenGold = paint('thatch', 0xb5c942);
  const bronzeInlay = paint('metal', 0x4f7d69);

  stampWildRuinTerrain(g, cx, cz, 54, 35, 9, { flowerHex: 0xf59e0b });

  // Left: Tilted fractured granite obelisk pedestal & standing broken lower sword-hilt shaft (x = 18..42, y = 7..66!)
  g.box(16, 6, 28, 44, 16, 60, granite);
  g.box(20, 16, 32, 40, 24, 56, granite);
  for (let y = 24; y <= 65; y += 1) {
    const lean = Math.round((y - 24) * 0.12);
    const hw = Math.max(5, 9 - Math.floor((y - 24) / 14));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (y > 55 + dx * 0.7 - dz * 0.4) continue;
        const isGroove = Math.abs(dx) <= 1 && Math.abs(dz) >= hw - 1;
        g.set(30 + lean + dx, y, 44 + dz, isGroove ? bronzeInlay(30 + dx, y, 44 + dz) : granite(30 + dx, y, 44 + dz), isGroove ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  // Sculpted stone sword-crossguard quillons projecting from the standing shaft at y = 40..45!
  g.box(29, 40, 23, 36, 45, 65, granite);
  g.ellipsoid(32, 58, 44, 6.0, 2.5, 6.0, lichenGold);

  // Right: Toppled upper broadsword-shaped granite obelisk shaft & pyramidal tip resting across rocky mound (x = 44..112, y = 8..34)
  g.ellipsoid(74, 11, 44, 24, 7.5, 16, paint('ashlar', 0x5c554c));
  for (let s = 0; s <= 64; s += 1) {
    const t = s / 64;
    const ox = Math.round(46 + t * 64);
    const oy = Math.round(24 - t * 11);
    const oz = Math.round(44 + t * 4);
    const taper = t > 0.76 ? Math.max(1.5, (1 - t) / 0.24 * 7.5) : 7.8 - t * 0.8;
    const thick = Math.max(1.5, taper * 0.65);
    g.box(ox - 1, oy - Math.round(thick), oz - Math.round(taper), ox + 1, oy + Math.round(thick), oz + Math.round(taper), (x, y, z) =>
      y >= oy + Math.round(thick) - 1 && Math.abs(z - oz) <= 1
        ? bronzeInlay(x, y, z)
        : (s % 11 === 0 && y > oy)
        ? lichenGold(x, y, z)
        : granite(x, y, z)
    );
  }

  return finalizeRuinAsset(id, g, ctx);
}

// 8. c10_run_broken_checker_pavement (残缺棋盘坪 — Y >= 64 cells with marble balustrade & corner pillar!)
function buildBrokenCheckerPavement(id, ctx) {
  const vs = 0.035;
  const g = grid(108, 72, 106, vs);
  const cx = 54;
  const cz = 53;
  const ivoryMarble = paint('tile', 0xe8e2d5);
  const basaltTile = paint('tile', 0x2b2d30);
  const stoneSub = weatheredAshlar(0x78756e, 0x4b7a34, 0x52504b);
  const rootWood = dualSurface('timber', 0x4f3824, 'timber', 0x382617, 3);
  const grassSprout = paint('thatch', 0x569938);

  stampWildRuinTerrain(g, cx, cz, 47, 46, 7, { flowerHex: 0xef4444 });

  // Cracked & root-heaved 8x8 marble checkerboard courtyard pavement (x = 18..90, z = 18..90, y = 5..14)
  g.box(18, 5, 18, 90, 9, 90, stoneSub);
  for (let tx = 0; tx < 8; tx += 1) {
    for (let tz = 0; tz < 8; tz += 1) {
      // Leave eroded gaps at SE & SW edges where wildflowers & turf burst through
      if ((tx === 7 && tz >= 5) || (tx === 6 && tz === 7) || (tx === 0 && tz === 7)) continue;
      const x0 = 20 + tx * 8.5;
      const z0 = 20 + tz * 8.5;
      const heave = Math.abs(tx - tz) <= 1 ? 2 : 0;
      const tileFn = (tx + tz) % 2 === 0 ? ivoryMarble : basaltTile;
      g.box(Math.round(x0), 9, Math.round(z0), Math.round(x0 + 7.5), 11 + heave, Math.round(z0 + 7.5), tileFn);
    }
  }
  // Gnarled tree root buckling diagonally across the checkerboard seams + crimson wildflowers
  sweepBeam(g, [[16, 7, 22], [38, 13, 42], [62, 12, 64], [86, 8, 84]], 3.2, 1.8, rootWood);
  for (const [fx, fz] of [[42, 46], [58, 61], [76, 74]]) {
    g.ellipsoid(fx, 13, fz, 3.5, 2.5, 3.5, grassSprout);
    g.ellipsoid(fx, 15, fz, 1.6, 1.6, 1.6, 0xef4444);
  }

  // NW Corner Ruined Marble Balustrade, Broken Fluted Corner Pillar (y = 11..65!) & Carved Game-Throne Seat
  stampFlutedDoricColumn(g, 24, 24, 11, 65, 6.2, 0.7, stoneSub, false);
  g.box(24, 11, 22, 62, 15, 27, ivoryMarble);
  g.box(22, 11, 24, 27, 15, 58, ivoryMarble);
  for (const bx of [34, 43, 52, 60]) {
    lathe(g, bx, 24.5, [[15, 2.4], [21, 3.2], [27, 2.2]], ivoryMarble);
  }
  g.box(24, 27, 22, 63, 30, 27, stoneSub);
  stampIvyCreeper(g, [[24, 61, 28], [28, 42, 28], [38, 28, 28], [46, 14, 29]], 0x1e5428, 0x65a30d, 0xef4444);

  // Toppled giant carved marble Knight/Rook monolith piece resting on the checkerboard!
  lathe(g, 66, 42, [[11, 5.5], [16, 4.5], [26, 3.8], [30, 5.0]], ivoryMarble);

  return finalizeRuinAsset(id, g, ctx);
}

// 9. c10_run_cracked_mosaic_court (碎彩镶石庭 — Y >= 66 cells with fountain basin & exedra broken columns!)
function buildCrackedMosaicCourt(id, ctx) {
  const vs = 0.035;
  const g = grid(108, 74, 108, vs);
  const cx = 54;
  const cz = 54;
  const sandstone = weatheredAshlar(0xc4ab82, 0x4d7c32, 0x8f7958);
  const lapisTile = paint('tile', 0x0284c7);
  const goldTile = paint('tile', 0xeab308);
  const terraTile = paint('tile', 0xb91c1c);
  const creamTile = paint('tile', 0xf5ebd6);
  const waterPool = dualSurface('glaze', 0x0284c7, 'glaze', 0x7dd3fc, 2);

  stampWildRuinTerrain(g, cx, cz, 47, 47, 7, { flowerHex: 0x38bdf8 });

  // Polychrome Sun-Compass Tesserae Mosaic Floor (`拼嵌太阳罗盘彩石马赛克中庭`, r = 37, y = 5..11)
  lathe(
    g,
    cx,
    cz,
    [[5, 39], [11, 38]],
    (x, y, z) => {
      if (y < 10) return sandstone(x, y, z);
      // Seismicmossy fissure cracking diagonally through mosaic
      if (Math.abs((x - cx) * 0.7 + (z - cz) - 4) <= 2.2) return paint('thatch', 0x4d7c0f)(x, y, z);
      const r = Math.hypot(x - cx, z - cz);
      const ang = Math.atan2(z - cz, x - cx);
      if (r > 33) return terraTile(x, y, z);
      if (r > 29) return lapisTile(x, y, z);
      const inRay = Math.abs(Math.sin(ang * 4)) > 0.76;
      if (r > 13 && inRay) return goldTile(x, y, z);
      if (r > 13 && Math.abs(Math.sin(ang * 4 + Math.PI / 4)) > 0.84) return terraTile(x, y, z);
      return creamTile(x, y, z);
    }
  );

  // Center Fractured Marble Fountain Basin Pedestal (`残破喷泉底座`, y = 11..35) holding rainwater
  lathe(g, cx, cz, [[11, 10.5], [16, 6.2], [24, 5.8], [28, 13.5], [33, 14.5]], sandstone);
  g.clearBox(cx - 10, 29, cz - 10, cx + 10, 35, cz + 10);
  g.ellipsoid(cx, 29, cz, 10.0, 1.8, 10.0, waterPool);
  // Broken side notch in fountain bowl spilling mossy trickle
  g.clearBox(cx + 8, 28, cz - 3, cx + 16, 35, cz + 3);

  // Rear Curved Exedra Bench Wall & Two Broken Sandstone Columns rising to y = 67!
  for (let a = 0; a <= 28; a += 1) {
    const ang = Math.PI + 0.35 + (a / 28) * (Math.PI - 0.7);
    const ex = Math.round(cx + Math.cos(ang) * 35);
    const ez = Math.round(cz + Math.sin(ang) * 35);
    g.box(ex - 2, 11, ez - 2, ex + 2, 23, ez + 2, sandstone);
  }
  stampFlutedDoricColumn(g, cx - 26, cz - 24, 11, 67, 6.0, 0.6, sandstone, false);
  stampFlutedDoricColumn(g, cx + 26, cz - 24, 11, 52, 6.0, -0.7, sandstone, false);
  stampIvyCreeper(g, [[cx - 26, 64, cz - 20], [cx - 22, 42, cz - 22], [cx - 18, 20, cz - 28]]);

  return finalizeRuinAsset(id, g, ctx);
}

// 10. c10_run_ancient_theater_tiers (古剧场石阶)
function buildAncientTheaterTiers(id, ctx) {
  const vs = 0.042;
  const g = grid(124, 76, 112, vs);
  const cx = 62;
  const oz = 78; // Orchestra focal center near front (+Z)
  const bluestone = weatheredAshlar(0x7c838a, 0x4b7a34, 0x51575c);
  const paleMarble = weatheredAshlar(0xd6d1c4, 0x5b8f3c, 0x9c978b);
  const mossGrass = dualSurface('thatch', 0x3d6e2a, 'thatch', 0x67a33d, 3);

  stampWildRuinTerrain(g, cx, 56, 54, 48, 8, { flowerHex: 0xfacc15 });

  // Semicircular paved acoustic orchestra floor (`r <= 22`, y = 5..9) + central thymele stone altar
  for (let z = 12; z <= 96; z += 1) {
    for (let x = 10; x <= 114; x += 1) {
      const dx = x - cx;
      const dz = z - oz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (dz <= 8 && r <= 23) {
        g.box(x, 5, z, x, 9, z, Math.floor(r / 4) % 2 === 0 ? paleMarble : bluestone);
      } else if (dz <= 4 && r > 23 && r <= 56 && ang <= -0.12 && ang >= -Math.PI + 0.12) {
        // 6 Concentric Fan-Stepped Cavea Seating Tiers (`扇面弧形层叠青石看台`, y = 10..48)
        const tier = Math.floor((r - 23) / 5.5);
        // Erode outer right flank slightly for weathered hillside look
        if (dx > 28 && tier >= 4 && dx + tier * 3 > 48) continue;
        const stepTop = 12 + tier * 6;
        const isAisle = Math.abs(ang + Math.PI * 0.5) < 0.07 || Math.abs(ang + Math.PI * 0.25) < 0.06 || Math.abs(ang + Math.PI * 0.75) < 0.06;
        const col = isAisle ? paleMarble : tier % 2 === 0 && (x + z) % 9 === 0 ? mossGrass : bluestone;
        g.box(x, 6, z, x, isAisle ? stepTop - 2 : stepTop, z, col);
      }
    }
  }
  // Rear upper colonnade buttress wall fragments crowning the top tier (`y = 48..69`, ensuring tall Y >= 68!)
  for (let a = 0; a <= 18; a += 1) {
    const ang = -Math.PI + 0.35 + (a / 18) * (Math.PI - 0.7);
    const wx = Math.round(cx + Math.cos(ang) * 53);
    const wz = Math.round(oz + Math.sin(ang) * 53);
    const wallTop = a > 13 ? 54 : 64 + (a % 3) * 2;
    g.box(wx - 2, 42, wz - 2, wx + 2, wallTop, wz + 2, bluestone);
  }
  stampFlutedDoricColumn(g, cx - 18, oz - 51, 46, 70, 4.5, 0.5, paleMarble, false);

  // Central orchestra altar block + toppled white-marble proscenium column drum across front stage!
  g.box(cx - 4, 9, oz - 6, cx + 4, 15, oz + 2, paleMarble);
  sweepBeam(g, [[cx + 10, 13, oz + 8], [cx + 30, 12, oz + 5]], 4.6, 4.4, paleMarble);

  return finalizeRuinAsset(id, g, ctx);
}

// 11. c10_run_headless_shield_colossus (无首持盾像)
function buildHeadlessShieldColossus(id, ctx) {
  const vs = 0.04;
  const g = grid(98, 118, 98, vs);
  const cx = 49;
  const cz = 49;
  const graniteArmor = weatheredAshlar(0x7c807e, 0x457330, 0x4f5250);
  const paleStone = weatheredAshlar(0xaba89e, 0x5c8f3a, 0x78756d);
  const mossCloak = dualSurface('thatch', 0x366326, 'thatch', 0x65a30d, 3);
  const goldLichen = paint('thatch', 0xd9a826);

  stampWildRuinTerrain(g, cx, cz, 41, 41, 8, { flowerHex: 0xfacc15 });

  // Stepped cracked granite guardian pedestal (y = 5..18)
  g.box(cx - 28, 5, cz - 28, cx + 28, 12, cz + 28, graniteArmor);
  g.box(cx - 23, 12, cz - 23, cx + 23, 18, cz + 23, paleStone);

  // Kneeling & braced armored stone legs, sabatons, greaves & layered fauld tassets (y = 18..58)
  // Left leg kneeling forward-left, right leg braced back-right
  sweepBeam(g, [[cx - 11, 18, cz + 6], [cx - 11, 38, cz + 4], [cx - 8, 52, cz - 2]], 7.5, 8.2, graniteArmor);
  sweepBeam(g, [[cx + 11, 18, cz - 14], [cx + 11, 24, cz + 2], [cx + 9, 52, cz - 2]], 7.5, 8.2, graniteArmor);
  g.ellipsoid(cx, 54, cz - 3, 15, 9, 12, graniteArmor);
  // Sculpted stone tasset skirt plates
  for (const s of [-1, 1]) {
    g.box(cx + s * 13 - 4, 38, cz - 11, cx + s * 13 + 4, 54, cz + 7, paleStone);
  }

  // Broad armored cuirass torso, flowing mossy stone mantle & massive pauldrons (y = 56..102)
  sweepBeam(g, [[cx, 56, cz - 3], [cx, 86, cz - 1]], 17.5, 19.5, graniteArmor);
  // Flowing stone cape behind back (-Z)
  g.box(cx - 15, 22, cz - 19, cx + 15, 90, cz - 13, (x, y, z) => (y > 70 ? mossCloak(x, y, z) : paleStone(x, y, z)));
  for (const s of [-1, 1]) {
    // Layered mossy pauldrons
    g.ellipsoid(cx + s * 21, 88, cz, 9.5, 9.0, 10.5, (x, y, z) => (y > 90 ? mossCloak(x, y, z) : paleStone(x, y, z)));
    // Stone gauntleted arms reaching forward & inward to grip the pommel & rim of the tower shield!
    sweepBeam(
      g,
      [
        [cx + s * 20, 84, cz + 2],
        [cx + s * 17, 68, cz + 14],
        [cx + s * 6, 76, cz + 21],
      ],
      6.0,
      5.0,
      graniteArmor
    );
  }
  // Jagged shattered headless neck socket (`无首断颈槽`, y = 96..105, NO head!)
  for (let y = 95; y <= 105; y += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if (Math.hypot(dx, dz) <= 6.5 && y <= 101 + dx * 0.45 - dz * 0.35) {
          g.set(cx + dx, y, cz - 1 + dz, graniteArmor(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Towering Grounded Kite/Tower Shield (`双手按立重盾`, z = cz + 18..25, y = 18..86) with golden-lichen cross relief!
  for (let y = 18; y <= 78; y += 1) {
    const t = (y - 18) / 60;
    const hw = t < 0.35 ? Math.round(6 + (t / 0.35) * 11) : 17;
    for (let dx = -hw; dx <= hw; dx += 1) {
      // Diagonal fracture notch on upper-left shield corner
      if (dx < -10 && y > 70 + (dx + 10) * 1.1) continue;
      const archZ = cz + 20 + Math.round((1 - (dx * dx) / Math.max(1, 18 * 18)) * 3);
      const isRim = Math.abs(dx) >= hw - 2 || y >= 76;
      const isCross = (Math.abs(dx) <= 2 && y >= 30 && y <= 68) || (Math.abs(y - 54) <= 2 && Math.abs(dx) <= 11);
      const col = isCross ? goldLichen : isRim ? paleStone : graniteArmor;
      g.box(cx + dx, y, archZ - 2, cx + dx, y, archZ + 1, col);
    }
  }
  // Heavy greatsword pommel & hilt rising behind the shield grip up to y = 94
  g.box(cx - 2, 76, cz + 19, cx + 2, 92, cz + 22, paleStone);
  g.box(cx - 8, 82, cz + 19, cx + 8, 85, cz + 22, goldLichen);

  return finalizeRuinAsset(id, g, ctx);
}

// 12. c10_run_winged_lion_guardian (双翼狮身像)
function buildWingedLionGuardian(id, ctx) {
  const vs = 0.038;
  const g = grid(102, 102, 116, vs);
  const cx = 51;
  const cz = 56;
  const sandstone = weatheredAshlar(0xc4a678, 0x4d7a32, 0x8c724d);
  const warmCarved = paint('plaster', 0xd9bf94);
  const moss = dualSurface('thatch', 0x3b6b28, 'thatch', 0x65a30d, 3);
  const briarRose = paint('glaze', 0xf43f5e);

  stampWildRuinTerrain(g, cx, cz, 43, 50, 7, { flowerHex: 0xf43f5e });

  // Sacred-way stepped sandstone plinth festooned with wild briar-rose vines (`底座簇拥野蔷薇与藤蔓`, y = 5..18)
  g.box(cx - 26, 5, cz - 42, cx + 26, 12, cz + 44, sandstone);
  g.box(cx - 22, 12, cz - 38, cx + 22, 18, cz + 40, warmCarved);
  stampIvyCreeper(g, [[cx - 23, 8, cz + 36], [cx - 23, 17, cz + 18], [cx - 22, 19, cz - 8]], 0x204f24, 0x5c9e42, 0xf43f5e);
  g.ellipsoid(cx + 22, 14, cz + 30, 5.5, 4.0, 6.5, moss);
  g.ellipsoid(cx + 23, 17, cz + 31, 2.0, 1.8, 2.0, briarRose);

  // Crouching sandstone lion torso, muscular haunches, extended clawed forepaws & curled tail (y = 18..56)
  g.ellipsoid(cx, 32, cz - 14, 15, 13, 18, sandstone); // hind haunches
  sweepBeam(g, [[cx, 33, cz - 12], [cx, 38, cz + 12]], 14.5, 15.5, sandstone); // ribcage & chest
  for (const s of [-1, 1]) {
    // Crouched hind thighs & extended front legs/paws
    g.ellipsoid(cx + s * 14, 25, cz - 18, 6.5, 8.5, 11.5, sandstone);
    sweepBeam(g, [[cx + s * 11, 32, cz + 14], [cx + s * 11, 21, cz + 26], [cx + s * 11, 20, cz + 37]], 5.5, 4.8, warmCarved);
  }
  // Curled tufted stone tail wrapping up the rear haunch
  sweepBeam(g, [[cx, 24, cz - 31], [cx + 8, 30, cz - 36], [cx + 12, 42, cz - 28]], 3.4, 2.6, warmCarved);

  // Layered carved stone lion mane ruff & weathered regal guardian head (y = 44..76, z = cz + 14..31)
  g.ellipsoid(cx, 54, cz + 14, 16.5, 17.0, 13.5, (x, y, z) =>
    (y + z) % 5 === 0 ? sandstone(x, y, z) : warmCarved(x, y, z)
  );
  g.ellipsoid(cx, 57, cz + 23, 10.5, 10.0, 10.0, sandstone);
  g.box(cx - 6, 51, cz + 27, cx + 6, 58, cz + 34, warmCarved); // weathered lion muzzle

  // Grand Sweeping Carved Stone-Feather Wings (`展开残缺石羽双翼`, x = cx +/- 40, y = 38..94!)
  for (const s of [-1, 1]) {
    const maxStep = s < 0 ? 18 : 22; // Left wing chipped shorter for authentic ancient weathering!
    for (let k = 0; k <= maxStep; k += 1) {
      const t = k / 22;
      const wx = Math.round(cx + s * (12 + t * 29));
      const wy = Math.round(44 + t * 47);
      const wzLead = Math.round(cz + 6 - t * 14);
      const featherDrop = Math.round(18 + t * 14);
      // Leading stone wing-spar ridge + tiered carved stone feather pinions trailing backward (-Z)
      g.box(wx - 1, wy - 3, wzLead - 2, wx + 1, wy + 2, wzLead + 2, warmCarved);
      g.box(
        wx - 1,
        wy - featherDrop,
        wzLead - Math.round(16 + t * 14),
        wx + 1,
        wy,
        wzLead,
        (x, y, z) => ((y + z) % 6 === 0 ? moss(x, y, z) : k % 3 === 0 ? warmCarved(x, y, z) : sandstone(x, y, z))
      );
    }
  }

  return finalizeRuinAsset(id, g, ctx);
}

// 13. c10_run_abandoned_minecart_track (废弃矿车轨 — Y >= 68 cells with collapsed timbered mine adit!)
function buildAbandonedMinecartTrack(id, ctx) {
  const vs = 0.035;
  const g = grid(106, 78, 112, vs);
  const cx = 53;
  const rockCliff = weatheredAshlar(0x64686b, 0x45702e, 0x3f4346);
  const caveRubble = paint('ashlar', 0x2e3133);
  const rottenTimber = dualSurface('timber', 0x543a24, 'timber', 0x3b2717, 4);
  const rustedIron = dualSurface('metal', 0x7c3f23, 'metal', 0x4a352d, 3);
  const silverCyanOre = dualSurface('glaze', 0x38bdf8, 'glaze', 0xa5f3fc, 2);

  stampWildRuinTerrain(g, cx, 58, 46, 48, 8, { stoneHex: 0x585c5e, flowerHex: 0xfacc15 });

  // Rear Craggy Hillside Rock Outcrop & Sealed Collapsed Mine-Adit Portal (`塌方古矿拱口`, z = 10..42, y = 6..71!)
  g.ellipsoid(cx, 32, 24, 38, 34, 16, rockCliff);
  g.ellipsoid(cx - 16, 46, 22, 20, 24, 13, rockCliff);
  g.ellipsoid(cx + 15, 42, 23, 21, 22, 13, rockCliff);
  // Carve mine tunnel mouth & pack throat with collapsed cave-in boulders
  g.clearBox(cx - 13, 10, 24, cx + 13, 44, 42);
  for (const [rx, ry, rz, rr] of [[-7, 16, 30, 8], [7, 17, 29, 8.5], [0, 26, 28, 8], [-3, 14, 35, 6]]) {
    g.ellipsoid(cx + rx, ry, rz, rr, rr * 0.85, rr * 0.8, caveRubble);
  }
  // Heavy mortised oak mine-portal posts, diagonal knee-braces & collar beam (`y = 9..50`) + hanging rusted lantern
  g.box(cx - 16, 8, 35, cx - 12, 48, 39, rottenTimber);
  g.box(cx + 12, 8, 35, cx + 16, 46, 39, rottenTimber);
  sweepBeam(g, [[cx - 19, 47, 37], [cx + 19, 45, 37]], 3.2, 3.0, rottenTimber);
  g.box(cx - 1, 37, 38, cx + 1, 46, 40, rustedIron, MAT_METAL);
  g.ellipsoid(cx, 35, 39, 2.8, 3.4, 2.8, paint('glaze', 0xf59e0b));

  // Winding Decayed Timber Sleepers & Warped Rusted-Iron Rails emerging from the adit (`z = 36..100`)
  for (let z = 38; z <= 98; z += 6) {
    const curveX = cx + Math.round(Math.sin((z - 38) * 0.05) * 8);
    g.box(curveX - 13, 8, z - 1, curveX + 13, 10, z + 1, rottenTimber);
  }
  const leftRail = [];
  const rightRail = [];
  for (let z = 36; z <= 100; z += 8) {
    const curveX = cx + Math.round(Math.sin((z - 38) * 0.05) * 8);
    leftRail.push([curveX - 8, 11, z]);
    rightRail.push([curveX + 8, 11, z]);
  }
  strand(g, leftRail, rustedIron, 1.2, MAT_METAL);
  strand(g, rightRail, rustedIron, 1.2, MAT_METAL);

  // Half-Tipped Riveted Rusted-Iron Ore Minecart (`侧翻铁皮矿车`, z = 62..82, y = 10..33) + Spilled Glowing Vein-Silver Ore!
  for (let z = 63; z <= 81; z += 1) {
    for (let u = -9; u <= 9; u += 1) {
      for (let v = 0; v <= 14; v += 1) {
        const isShell = Math.abs(u) >= 8 || z <= 64 || z >= 80 || v <= 2;
        if (!isShell) continue;
        // Tilt cart ~28 deg to the right (+X)
        const wx = Math.round(cx + 8 + u * 0.88 + v * 0.47);
        const wy = Math.round(14 - u * 0.47 + v * 0.88);
        g.set(wx, Math.max(9, wy), z, rustedIron(wx, wy, z), MAT_METAL);
      }
    }
  }
  // Rusted flanged cart wheels & spilled radiant cyan-silver ore boulders
  for (const wz of [66, 78]) {
    g.ellipsoid(cx + 2, 13, wz, 1.8, 4.0, 4.0, rustedIron, MAT_METAL);
    g.ellipsoid(cx + 15, 10, wz, 1.8, 4.0, 4.0, rustedIron, MAT_METAL);
  }
  for (const [ox, oy, oz, orad] of [
    [13, 18, 72, 4.8],
    [21, 11, 70, 4.2],
    [25, 10, 76, 3.6],
    [18, 10, 64, 3.4],
  ]) {
    g.ellipsoid(cx + ox, oy, oz, orad, orad * 0.8, orad, (x, y, z) =>
      (x + y + z) % 3 === 0 ? silverCyanOre(x, y, z) : rockCliff(x, y, z)
    );
  }

  return finalizeRuinAsset(id, g, ctx);
}

// 14. c10_run_giant_sundial_monolith_arc (碎石巨日晷)
function buildGiantSundialMonolithArc(id, ctx) {
  const vs = 0.038;
  const g = grid(114, 94, 114, vs);
  const cx = 57;
  const cz = 57;
  const dialStone = weatheredAshlar(0x8e8b80, 0x4b7a34, 0x5e5c54);
  const monolithStone = weatheredAshlar(0xa8a496, 0x5c8f3a, 0x6e6b61);
  const verdigrisBronze = dualSurface('metal', 0x3b7a68, 'metal', 0x73966d, 3);
  const tarnishedGold = paint('metal', 0xc99838);

  stampWildRuinTerrain(g, cx, cz, 49, 49, 7, { flowerHex: 0xfacc15 });

  // Radial-scored stone sundial court disc (r = 40, y = 5..10) + central stepped hub plinth (y = 10..20)
  lathe(g, cx, cz, [[5, 42], [10, 40]], (x, y, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    if (y >= 9 && Math.abs(Math.sin(ang * 6)) > 0.96) return tarnishedGold(x, y, z);
    return dialStone(x, y, z);
  });
  lathe(g, cx, cz, [[10, 16], [15, 14], [20, 11]], monolithStone);

  // Arc of 9 Weathered Rune-Notched Hour Monoliths around northern 230-degree perimeter (`十二刻度残缺巨石弧轨`)
  for (let i = 0; i < 9; i += 1) {
    const ang = -Math.PI * 1.12 + (i / 8) * Math.PI * 1.24;
    const mx = Math.round(cx + Math.cos(ang) * 36);
    const mz = Math.round(cz + Math.sin(ang) * 36);
    const mh = i === 2 ? 22 : i === 6 ? 27 : 36 + (i % 3) * 5;
    sweepBeam(
      g,
      [
        [mx, 9, mz],
        [mx + (i === 6 ? 3 : 0), 9 + mh, mz],
      ],
      4.2,
      3.0,
      monolithStone
    );
    g.box(mx - 1, 16, mz - 1, mx + 1, Math.min(9 + mh - 3, 30), mz + 1, tarnishedGold, MAT_METAL);
  }

  // Towering Inclined Verdigris-Bronze Triangular Gnomon Fin (`倾斜青铜晷针直指苍穹`, y = 18..88!)
  for (let y = 18; y <= 87; y += 1) {
    const t = (y - 18) / 69;
    const zLead = Math.round(cz + 12 - t * 36);
    const zBack = Math.round(cz - 8 - t * 16);
    // Pierced celestial sighting oculus near mid-fin (`y = 44..52`)
    for (let z = Math.min(zBack, zLead); z <= Math.max(zBack, zLead); z += 1) {
      if (Math.hypot(z - (cz - 6), y - 48) <= 4.2) continue;
      const isEdge = z <= Math.min(zBack, zLead) + 1 || z >= Math.max(zBack, zLead) - 1;
      g.box(cx - 2, y, z, cx + 2, y, z, isEdge ? tarnishedGold : verdigrisBronze, MAT_METAL);
    }
  }
  // Stone buttress cheeks clamping base of bronze gnomon
  g.box(cx - 6, 18, cz - 10, cx + 6, 29, cz + 12, dialStone);

  return finalizeRuinAsset(id, g, ctx);
}

// 15. c10_run_ancient_aqueduct_pier (古引水断墩)
function buildAncientAqueductPier(id, ctx) {
  const vs = 0.042;
  const g = grid(118, 118, 84, vs);
  const cx = 59;
  const cz = 42;
  const ashlarPier = weatheredAshlar(0x8c8980, 0x45732e, 0x5c5a53);
  const terracottaBrick = dualSurface('tile', 0xa84832, 'ashlar', 0x853523, 3);
  const mossSeep = dualSurface('thatch', 0x2f6327, 'thatch', 0x5c9c38, 3);
  const aqueductWater = dualSurface('glaze', 0x0284c7, 'glaze', 0x7dd3fc, 2);

  stampWildRuinTerrain(g, cx, cz, 52, 33, 8, { flowerHex: 0x38bdf8 });
  // Seepage water puddle at base of middle pier
  g.ellipsoid(cx + 4, 7, cz + 12, 16, 2.0, 10, aqueductWater);

  // Two-Tier Romanesque Ashlar & Terracotta Aqueduct Arcade (`双层高耸条石红砖圆拱引水桥断墩`, x = 12..106, y = 7..110!)
  // Tier 1 (y = 7..60): 3 heavy stepped ashlar piers (x = 20, 59, 96) + 2 grand round arches (centers x = 39.5, 77.5)
  for (let x = 13; x <= 104; x += 1) {
    // Fractured right cantilevered break
    const maxT1 = x > 98 ? Math.max(22, 60 - (x - 98) * 6) : 60;
    for (let y = 7; y <= maxT1; y += 1) {
      const d1 = Math.hypot(x - 39.5, Math.max(0, y - 36));
      const d2 = Math.hypot(x - 77.5, Math.max(0, y - 36));
      const open1 = (Math.abs(x - 39.5) <= 11.5 && y <= 36) || (y > 36 && d1 <= 11.5);
      const open2 = (Math.abs(x - 77.5) <= 11.5 && y <= 36) || (y > 36 && d2 <= 11.5);
      if (open1 || open2) continue;

      const isVoussoir = (y >= 34 && d1 > 11.5 && d1 <= 16.0) || (y >= 34 && d2 > 11.5 && d2 <= 16.0);
      const isBelt = y >= 57 && y <= 60;
      const zHalf = isBelt ? 11 : y < 16 ? 11 : 9;
      const col = isVoussoir ? terracottaBrick : (Math.abs(x - 59) <= 4 && y < 58 && (x + y) % 3 === 0) ? mossSeep : ashlarPier;
      g.box(x, y, cz - zHalf, x, y, cz + zHalf, col);
    }
  }

  // Tier 2 (y = 61..98): Upper 4-bay arcade (broken off cleanly on both ends x = 18..94)
  const archCenters2 = [31, 50, 69, 88];
  for (let x = 19; x <= 93; x += 1) {
    if (x > 87) continue; // Fractured right bay
    for (let y = 61; y <= 98; y += 1) {
      let inBay = false;
      let inBrickArch = false;
      for (const ac of archCenters2) {
        const d = Math.hypot(x - ac, Math.max(0, y - 82));
        if ((Math.abs(x - ac) <= 5.5 && y <= 82) || (y > 82 && d <= 5.5)) inBay = true;
        if (y >= 80 && d > 5.5 && d <= 8.5) inBrickArch = true;
      }
      if (inBay) continue;
      g.box(x, y, cz - 7, x, y, cz + 7, inBrickArch ? terracottaBrick : ashlarPier);
    }
  }

  // Top Open Stone Water-Channel Trough (`顶层残存引水石槽`, x = 20..86, y = 98..109) + dripping water streak!
  g.box(20, 98, cz - 8, 86, 109, cz + 8, ashlarPier);
  g.clearBox(20, 102, cz - 4, 87, 110, cz + 4);
  g.box(21, 102, cz - 4, 85, 104, cz + 4, aqueductWater);
  // Seeping water trickle cascading down the mossy central pier face (`z = cz + 8..10`)
  g.box(58, 8, cz + 8, 60, 103, cz + 9, (x, y, z) => (y % 4 === 0 ? mossSeep(x, y, z) : aqueductWater(x, y, z)));

  return finalizeRuinAsset(id, g, ctx);
}

// 16. c10_run_coastal_beacon_stump (海崖古烽墩)
function buildCoastalBeaconStump(id, ctx) {
  const vs = 0.04;
  const g = grid(100, 94, 100, vs);
  const cx = 50;
  const cz = 50;
  const seaCliff = weatheredAshlar(0x474f57, 0x3b6e38, 0x2d3338);
  const saltLimestone = weatheredAshlar(0xc9c6ba, 0x5c8a46, 0x8f8c82);
  const barnacleCrust = paint('plaster', 0xe2e8f0);
  const charredIron = dualSurface('metal', 0x27272a, 'metal', 0x523428, 2);
  const emberCoal = dualSurface('glaze', 0xea580c, 'glaze', 0xfacc15, 2);

  // Salt-battered coastal basalt cliff promontory & barnacle-encrusted footing (y = 0..16)
  stampWildRuinTerrain(g, cx, cz, 42, 42, 10, { soilHex: 0x374151, mossHex: 0x3f6e3a, stoneHex: 0x475569, flowerHex: 0xfda4af });
  lathe(g, cx, cz, [[4, 34], [11, 31], [16, 28]], (x, y, z) =>
    y < 13 && (x * 3 + z * 7) % 8 === 0 ? barnacleCrust(x, y, z) : seaCliff(x, y, z)
  );

  // Salt-Worn Battered White-Limestone Watchtower Stump (`y = 15..78`) breached on +Z/+X to expose Spiral Inner Stairs!
  for (let y = 15; y <= 76; y += 1) {
    const t = (y - 15) / 61;
    const rOut = 25.5 - t * 4.0;
    const rIn = rOut - 5.5;
    for (let dz = -27; dz <= 27; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut || d < rIn) continue;
        const ang = Math.atan2(dz, dx); // -PI..PI
        // Collapsed seaward breach opening along SE quadrant (`ang in [0.15, 1.85]` above `y = 24`)
        if (y > 24 && ang > 0.15 - t * 0.2 && ang < 1.85 + t * 0.2) continue;
        // Jagged crenellated ruin rim at top
        if (y > 68 + Math.sin(ang * 5) * 5) continue;
        const col = y < 23 && (dx + dz) % 6 === 0 ? barnacleCrust : saltLimestone;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
      }
    }
  }

  // Central stone newel column + Winding Spiral Stone Staircase (`仅存螺旋内阶`) climbing y = 16..64 & upper deck!
  lathe(g, cx, cz, [[15, 5.5], [66, 4.8]], saltLimestone);
  for (let step = 0; step < 36; step += 1) {
    const sy = 16 + Math.round(step * 1.35);
    const a0 = step * 0.22 - 0.6;
    for (let r = 5; r <= 17; r += 1) {
      const sx = Math.round(cx + Math.cos(a0) * r);
      const sz = Math.round(cz + Math.sin(a0) * r);
      g.box(sx - 1, Math.max(15, sy - 2), sz - 1, sx + 1, sy, sz + 1, seaCliff);
    }
  }
  // Partial surviving stone watch-deck platform on NW half (`y = 63..66`)
  for (let dz = -20; dz <= 6; dz += 1) {
    for (let dx = -20; dx <= 12; dx += 1) {
      if (Math.hypot(dx, dz) <= 18.5) {
        g.box(cx + dx, 63, cz + dz, cx + dx, 66, cz + dz, saltLimestone);
      }
    }
  }

  // Charred Iron & Blackened-Bronze Beacon Fire-Basket Grate (`顶留焦黑铁火栅`, cx - 4, cz - 5, y = 66..86!)
  const bx = cx - 4;
  const bz = cz - 5;
  lathe(g, bx, bz, [[66, 6.5], [71, 4.2], [75, 8.5]], charredIron, MAT_METAL);
  // Open wrought-iron fire-basket ribs & glowing ember bed
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    sweepBeam(
      g,
      [
        [bx + Math.cos(a) * 7, 74, bz + Math.sin(a) * 7],
        [bx + Math.cos(a) * 9.5, 85, bz + Math.sin(a) * 9.5],
      ],
      1.3,
      1.1,
      charredIron,
      MAT_METAL
    );
  }
  g.ellipsoid(bx, 77, bz, 6.8, 3.2, 6.8, emberCoal);

  return finalizeRuinAsset(id, g, ctx);
}

/* ============================================================================
 * PART 2 DESCRIPTOR REGISTRY & `upgradePart2Entry(entry)` ADAPTER (16 / 16)
 * ========================================================================== */

export const PART2_MASTERCRAFT_TABLE = Object.freeze({
  // Group A: 2 `small_props_culinary_relics` Folk Wayshrines (<= 0.008m, max <= 1.15m)
  c10_run_forester_antler_shrine: {
    build: buildForesterAntlerShrine,
    vs: 0.0074,
    span: [83, 134, 69],
  },
  c10_run_crossroad_windward_stele: {
    build: buildCrossroadWindwardStele,
    vs: 0.0074,
    span: [81, 133, 67],
  },

  // Group B: 14 `flora_and_landforms` Ancient Ruins, Colossi & Works (<= 0.050m)
  c10_run_broken_pillar_colonnade: {
    build: buildBrokenPillarColonnade,
    vs: 0.04,
    span: [103, 94, 91],
  },
  c10_run_weathered_relief_wall: {
    build: buildWeatheredReliefWall,
    vs: 0.036,
    span: [105, 80, 71],
  },
  c10_run_mossy_sacred_altar: {
    build: buildMossySacredAltar,
    vs: 0.034,
    span: [95, 67, 95],
  },
  c10_run_half_sunken_stone_gate: {
    build: buildHalfSunkenStoneGate,
    vs: 0.04,
    span: [101, 95, 73],
  },
  c10_run_fallen_sword_obelisk: {
    build: buildFallenSwordObelisk,
    vs: 0.036,
    span: [113, 63, 75],
  },
  c10_run_broken_checker_pavement: {
    build: buildBrokenCheckerPavement,
    vs: 0.035,
    span: [99, 64, 97],
  },
  c10_run_cracked_mosaic_court: {
    build: buildCrackedMosaicCourt,
    vs: 0.035,
    span: [99, 67, 99],
  },
  c10_run_ancient_theater_tiers: {
    build: buildAncientTheaterTiers,
    vs: 0.042,
    span: [113, 69, 101],
  },
  c10_run_headless_shield_colossus: {
    build: buildHeadlessShieldColossus,
    vs: 0.04,
    span: [87, 106, 87],
  },
  c10_run_winged_lion_guardian: {
    build: buildWingedLionGuardian,
    vs: 0.038,
    span: [91, 94, 105],
  },
  c10_run_abandoned_minecart_track: {
    build: buildAbandonedMinecartTrack,
    vs: 0.035,
    span: [97, 71, 101],
  },
  c10_run_giant_sundial_monolith_arc: {
    build: buildGiantSundialMonolithArc,
    vs: 0.038,
    span: [103, 88, 103],
  },
  c10_run_ancient_aqueduct_pier: {
    build: buildAncientAqueductPier,
    vs: 0.042,
    span: [109, 110, 71],
  },
  c10_run_coastal_beacon_stump: {
    build: buildCoastalBeaconStump,
    vs: 0.04,
    span: [89, 87, 89],
  },
});

export function upgradePart2Entry(entry) {
  const cfg = PART2_MASTERCRAFT_TABLE[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
