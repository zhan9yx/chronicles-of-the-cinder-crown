/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 10 (Carbon-07):
 * Part 1 / 2 V3 rework for `pack_c10_alpine_snow_and_highland_flora` (16 entries):
 *
 * Group A — 6 Highland Crag, Dwarven Cairn & Frozen Cascade Micro-Landscapes
 * (`category: 'prop'`, `rule.index === 1`, `vs <= 0.008m`, longest side `<= 1.20m`,
 * `tones >= 16`, `LOD0 <= 80,000v`, `<= 3 DC`, single 6-connected component):
 *   1. `c10_alp_red_moss_boulder_pile` (红苔高原岩 — `0.0075m`)
 *   2. `c10_alp_wind_eroded_shale_outcrop` (风蚀层页岩 — `0.0075m`)
 *   3. `c10_alp_snowclad_granite_megalith` (覆雪花岗砾 — `0.0075m`)
 *   4. `c10_alp_dwarven_boundary_cairn` (古矮人界石 — `0.0074m`)
 *   5. `c10_alp_frozen_cascade_brook_rock` (山涧冰跌石 — `0.0075m`)
 *   6. `c10_alp_crow_perch_weathered_crag` (栖鸦风化岩 — `0.0075m`)
 *
 * Group B — 10 Alpine Snowline Conifers & Wind-Twisted Erman's Birch
 * (`category: 'biome_wonder'`, `rule.index === 4`, `vs = 0.038m`, `y >= 3.2m`,
 * `min(w, d) >= 0.65 * y` anti-pole-tree canopy & root spread, `tones >= 12`,
 * `LOD0 in 150,000..330,000v <= 400,000v`, `<= 4 DC`, single 6-connected component):
 *   7. `c10_alp_heavy_snow_tower_fir` (厚雪塔冷杉 — `0.038m`)
 *   8. `c10_alp_cliff_welcome_pine` (悬崖迎客松 — `0.038m`)
 *   9. `c10_alp_rime_silver_spruce` (霜挂银云杉 — `0.038m`)
 *  10. `c10_alp_windbent_slant_larch` (风折落叶松 — `0.038m`)
 *  11. `c10_alp_twin_trunk_black_pine` (雪压双黑松 — `0.038m`)
 *  12. `c10_alp_icicle_snag_old_fir` (冰挂枯老杉 — `0.038m`)
 *  13. `c10_alp_wind_twisted_ermans_birch` (矮曲寒岳桦 — `0.038m`)
 *  14. `c10_alp_snowcap_ironthorn_cypress` (雪顶铁荆柏 — `0.038m`)
 *  15. `c10_alp_hoarfrost_jade_white_pine` (雾凇玉白松 — `0.038m`)
 *  16. `c10_alp_ridge_lightning_pine` (孤脊雷击松 — `0.038m`)
 *
 * Strict hygiene: zero forbidden IP tokens, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { finish, grid, paint, relief, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

/* ============================================================================
 * Shared Materials & 6-BFS Single-Component Sanitizer
 * ========================================================================== */

const MAT = Object.freeze({
  snowFresh: paint('plaster', 0xf6faff),
  snowPacked: paint('plaster', 0xdbe7f3),
  frostRime: paint('glaze', 0xc2d8ec),
  icePale: paint('glaze', 0x93d2f0),
  iceAzure: paint('glaze', 0x3b8ec2),
  iceDeep: paint('glaze', 0x1e5b8a),

  graniteLight: paint('ashlar', 0x7b8594),
  graniteMid: paint('ashlar', 0x586270),
  basaltDark: paint('ashlar', 0x353b45),
  shaleSlate: paint('tile', 0x4b5563),
  weatheredBrown: paint('ashlar', 0x695548),

  mossRust: paint('thatch', 0xa8442a),
  mossCrimson: paint('thatch', 0xc93b3b),
  lichenGold: paint('thatch', 0xd99b2e),
  mossGreen: paint('thatch', 0x4f8a3b),
  mossLime: paint('thatch', 0x7ab344),

  barkFir: paint('timber', 0x3d2b22),
  barkBlackPine: paint('timber', 0x262326),
  barkCharred: paint('scale', 0x171618),
  barkCypress: paint('timber', 0x63372a),
  barkWhitePine: paint('timber', 0x6a717a),
  barkBirchCream: paint('plaster', 0xeadfce),
  barkBirchAmber: paint('timber', 0xc98b5b),
  deadwoodSilver: paint('timber', 0x8b929a),

  firDeep: paint('thatch', 0x1b4332),
  firMid: paint('thatch', 0x2d6a4f),
  pineEmerald: paint('thatch', 0x2b7a4b),
  pineBright: paint('thatch', 0x489c63),
  spruceSilver: paint('thatch', 0x4c7c7d),
  spruceBlue: paint('thatch', 0x335c67),
  larchAmber: paint('thatch', 0xc88a2b),
  larchGold: paint('thatch', 0xebb438),
  birchLeafGold: paint('thatch', 0xd99b26),
  cypressJade: paint('scale', 0x215746),

  bronzePlaque: paint('metal', 0xb87a38),
  copperBand: paint('metal', 0x9c552b),
  ironFrame: paint('metal', 0x2d333b),
  seedPodBrown: paint('scale', 0x5c3822),
});

function pruneToSingleConnected(g) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const comp = new Int32Array(cells.length);
  const q = new Uint32Array(cells.length);
  let bestId = 0;
  let bestCount = 0;
  let cid = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || comp[i]) continue;
    cid += 1;
    let head = 0;
    let tail = 0;
    comp[i] = cid;
    q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const x = cur % X;
      const z = Math.floor(cur / X) % Z;
      const y = Math.floor(cur / S);
      if (x > 0 && cells[cur - 1] && !comp[cur - 1]) {
        comp[cur - 1] = cid;
        q[tail++] = cur - 1;
      }
      if (x + 1 < X && cells[cur + 1] && !comp[cur + 1]) {
        comp[cur + 1] = cid;
        q[tail++] = cur + 1;
      }
      if (z > 0 && cells[cur - X] && !comp[cur - X]) {
        comp[cur - X] = cid;
        q[tail++] = cur - X;
      }
      if (z + 1 < Z && cells[cur + X] && !comp[cur + X]) {
        comp[cur + X] = cid;
        q[tail++] = cur + X;
      }
      if (y > 0 && cells[cur - S] && !comp[cur - S]) {
        comp[cur - S] = cid;
        q[tail++] = cur - S;
      }
      if (y + 1 < Y && cells[cur + S] && !comp[cur + S]) {
        comp[cur + S] = cid;
        q[tail++] = cur + S;
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = cid;
    }
  }

  if (cid > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && comp[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function sweepPath(g, pts, color, mat = 1) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.65));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const r = Math.max(1, a[3] + (b[3] - a[3]) * t);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        r,
        a[4] !== undefined ? a[4] + ((b[4] ?? b[3]) - a[4]) * t : r,
        a[5] !== undefined ? a[5] + ((b[5] ?? b[3]) - a[5]) * t : r,
        color,
        mat
      );
    }
  }
}

function sculptGroundedSnowBase(g, cx, cz, rx, rz, h = 6) {
  g.ellipsoid(cx, 1, cz, rx, h, rz, (x, y, z) => {
    if (y > h * 0.55) return MAT.snowFresh(x, y, z);
    if (((x + z) % 9 === 0) && y <= 2) return MAT.graniteMid(x, y, z);
    return MAT.snowPacked(x, y, z);
  });
}

function sculptRockMass(g, cx, cy, cz, rx, ry, rz, rockFn, snowStartRatio = 0.62) {
  g.ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) => {
    const relY = (y - cy) / Math.max(1, ry);
    if (relY > snowStartRatio + 0.14) return MAT.snowFresh(x, y, z);
    if (relY > snowStartRatio) return MAT.snowPacked(x, y, z);
    return rockFn(x, y, z);
  });
}

function hangIcicle(g, x, yTop, z, len, rBase = 1.6) {
  for (let d = 0; d <= len; d += 1) {
    const r = Math.max(0.75, rBase * (1 - d / Math.max(1, len + 1)));
    const col = d < 2 ? MAT.frostRime : d % 3 === 0 ? MAT.icePale : MAT.iceAzure;
    g.ellipsoid(x, yTop - d, z, r, 0.9, r, col);
  }
}

/* ============================================================================
 * GROUP A: 6 HIGHLAND CRAG, CAIRN & FROZEN CASCADE MICRO-LANDSCAPES (`0.0074..0.0075m`)
 * ========================================================================== */

// 1. `c10_alp_red_moss_boulder_pile` (红苔高原岩 — `0.0078m`, longest side ~0.88m <= 1.20m)
function buildRedMossBoulderPile(id, ctx) {
  const g = grid(108, 76, 104, 0.0078);
  const cx = 54;
  const cz = 52;

  sculptGroundedSnowBase(g, cx, cz, 43, 41, 5);

  const graniteMix = (x, y, z) => {
    const band = Math.floor((y + x * 0.25 + z * 0.2) / 6) % 3;
    if (band === 0) return MAT.basaltDark(x, y, z);
    return band === 1 ? MAT.graniteMid(x, y, z) : MAT.graniteLight(x, y, z);
  };

  sculptRockMass(g, cx - 9, 26, cz - 5, 23, 29, 21, graniteMix, 0.58);
  sculptRockMass(g, cx + 14, 18, cz + 7, 20, 20, 19, graniteMix, 0.55);
  sculptRockMass(g, cx - 3, 14, cz + 18, 18, 14, 16, graniteMix, 0.6);
  sculptRockMass(g, cx + 12, 12, cz - 16, 16, 12, 14, MAT.basaltDark, 0.56);

  const mossPatches = [
    [cx - 8, 23, cz + 13, 11, 8, 5, MAT.mossRust],
    [cx - 21, 18, cz + 4, 7, 8, 10, MAT.mossCrimson],
    [cx + 14, 16, cz + 23, 10, 6, 5, MAT.mossRust],
    [cx + 25, 13, cz + 3, 6, 6, 9, MAT.lichenGold],
    [cx + 3, 10, cz + 30, 10, 5, 5, MAT.mossGreen],
    [cx - 12, 9, cz - 22, 9, 5, 5, MAT.mossLime],
  ];
  for (const [mx, my, mz, rx, ry, rz, mCol] of mossPatches) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, (x, y, z) =>
      y > my + ry * 0.55 ? MAT.snowFresh(x, y, z) : ((x + y) % 5 === 0 ? MAT.lichenGold(x, y, z) : mCol(x, y, z))
    );
  }

  for (const [ix, iy, iz, len] of [
    [cx - 17, 38, cz + 9, 9],
    [cx - 9, 40, cz + 12, 10],
    [cx - 2, 37, cz + 10, 7],
  ]) {
    hangIcicle(g, ix, iy, iz, len, 1.4);
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 2. `c10_alp_wind_eroded_shale_outcrop` (风蚀层页岩 — `0.0078m`, longest side ~0.90m <= 1.20m)
function buildWindErodedShaleOutcrop(id, ctx) {
  const g = grid(122, 96, 108, 0.0078);
  const cx = 61;
  const cz = 54;

  sculptGroundedSnowBase(g, cx, cz, 46, 39, 5);

  // Crisp cleaved horizontal sedimentary shale slabs undercut by wind erosion + snow shelves
  const slabs = [
    [cx - 38, 4, cz - 28, cx + 36, 15, cz + 28, MAT.shaleSlate],
    [cx - 30, 15, cz - 25, cx + 40, 26, cz + 24, MAT.graniteMid],
    [cx - 34, 26, cz - 22, cx + 30, 37, cz + 22, MAT.shaleSlate],
    [cx - 22, 37, cz - 19, cx + 36, 48, cz + 18, MAT.basaltDark],
    [cx - 25, 48, cz - 16, cx + 26, 59, cz + 16, MAT.shaleSlate],
    [cx - 14, 59, cz - 13, cx + 31, 70, cz + 13, MAT.graniteMid],
    [cx - 6, 70, cz - 10, cx + 26, 80, cz + 10, MAT.shaleSlate],
  ];

  for (let i = 0; i < slabs.length; i += 1) {
    const [x0, y0, z0, x1, y1, z1, mat] = slabs[i];
    g.box(x0, y0, z0, x1, y1, z1, (x, y, z) => (y === y0 + 5 ? MAT.basaltDark(x, y, z) : mat(x, y, z)));
    // Drifted snow shelves resting along exposed upper shale terraces
    g.box(x0 + 2, y1, z0 + 2, x1 - 2, y1 + 2, z1 - 2, i % 2 === 0 ? MAT.snowFresh : MAT.snowPacked);
    // Windward frost rime & leeward grey-green lichen patches
    g.box(x0, y0 + 2, z0 + 4, x0 + 3, y1 - 1, z1 - 4, MAT.frostRime);
    if (i < 5) {
      g.ellipsoid(x1 - 4, y0 + 4, z1 - 2, 7, 3.5, 5, i % 2 ? MAT.mossLime : MAT.lichenGold);
    }
  }
  g.ellipsoid(cx + 10, 83, cz, 14, 5, 9, MAT.snowFresh);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 3. `c10_alp_snowclad_granite_megalith` (覆雪花岗砾 — `0.0078m`, height ~0.95m <= 1.20m)
function buildSnowcladGraniteMegalith(id, ctx) {
  const g = grid(98, 118, 94, 0.0078);
  const cx = 49;
  const cz = 47;

  sculptGroundedSnowBase(g, cx, cz, 39, 36, 5);

  const erraticGranite = (x, y, z) => {
    if (x < cx - 7 && ((y + z) % 4 !== 0)) return MAT.frostRime(x, y, z);
    return ((Math.floor(x / 6) + Math.floor(y / 8) + Math.floor(z / 6)) % 3 === 0)
      ? MAT.basaltDark(x, y, z)
      : MAT.graniteLight(x, y, z);
  };

  sweepPath(
    g,
    [
      [cx - 3, 12, cz, 26, 14, 24],
      [cx, 38, cz - 2, 21, 19, 20],
      [cx + 4, 67, cz - 2, 16, 17, 15],
      [cx + 6, 92, cz - 3, 11, 12, 10],
    ],
    erraticGranite
  );

  g.ellipsoid(cx + 7, 101, cz - 2, 13, 6, 11, MAT.snowFresh);
  g.ellipsoid(cx - 11, 56, cz + 2, 10, 8, 13, MAT.snowFresh);

  g.ellipsoid(cx + 20, 11, cz + 9, 11, 8, 12, MAT.mossGreen);
  g.ellipsoid(cx + 22, 14, cz + 11, 8, 5, 8, MAT.mossLime);
  for (const [bx, by, bz] of [
    [cx + 24, 18, cz + 10],
    [cx + 21, 17, cz + 15],
    [cx + 26, 16, cz + 14],
  ]) {
    g.ellipsoid(bx, by, bz, 1.8, 1.8, 1.8, MAT.mossCrimson);
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 4. `c10_alp_dwarven_boundary_cairn` (古矮人界石 — `0.0074m`, height ~1.10m <= 1.20m)
function buildDwarvenBoundaryCairn(id, ctx) {
  const g = grid(128, 154, 128, 0.0074);
  const cx = 64;
  const cz = 64;

  sculptGroundedSnowBase(g, cx, cz, 55, 55, 7);

  // Tier 1-3 stepped dressed-basalt masonry cairn blocks with snow-dusted ledges
  g.box(cx - 38, 4, cz - 38, cx + 38, 28, cz + 38, MAT.basaltDark);
  g.box(cx - 40, 26, cz - 40, cx + 40, 30, cz + 40, MAT.graniteMid);
  g.box(cx - 38, 30, cz - 38, cx + 38, 33, cz + 38, MAT.snowPacked);

  g.box(cx - 28, 32, cz - 28, cx + 28, 72, cz + 28, MAT.graniteMid);
  // Riveted Copperanvil bronze structural collar bands around middle shaft
  g.box(cx - 30, 38, cz - 30, cx + 30, 43, cz + 30, MAT.copperBand);
  g.box(cx - 30, 65, cz - 30, cx + 30, 70, cz + 30, MAT.copperBand);

  // Recessed bronze boundary rune tablet & carved dwarven glyph bars on +Z face
  g.box(cx - 17, 45, cz + 27, cx + 17, 63, cz + 30, MAT.bronzePlaque);
  relief(g, cx - 18, 44, cz + 30, 36, 20, MAT.copperBand);
  for (const rxOff of [-9, 0, 9]) {
    g.box(cx + rxOff - 2, 49, cz + 30, cx + rxOff + 2, 59, cz + 31, MAT.larchGold);
  }
  g.box(cx - 11, 53, cz + 30, cx + 11, 55, cz + 31, MAT.larchGold);

  // Tier 3 upper shaft & ochre alpine lichen patches in mortar joints
  g.box(cx - 21, 71, cz - 21, cx + 21, 102, cz + 21, MAT.basaltDark);
  g.ellipsoid(cx - 29, 34, cz + 20, 8, 5, 10, MAT.lichenGold);
  g.ellipsoid(cx + 28, 34, cz - 18, 9, 5, 10, MAT.mossRust);
  g.box(cx - 24, 101, cz - 24, cx + 24, 106, cz + 24, MAT.graniteLight);

  // Iron-framed dwarven mountain guide-lantern housing + glowing warm amber mineral core (2 DC <= 3 DC)
  g.box(cx - 15, 106, cz - 15, cx + 15, 130, cz + 15, 0xffbe55, 'emissive_lamp');
  for (const sx of [-16, 14]) {
    for (const sz of [-16, 14]) {
      g.box(cx + sx, 106, cz + sz, cx + sx + 2, 131, cz + sz + 2, MAT.ironFrame);
    }
  }
  g.box(cx - 19, 130, cz - 19, cx + 19, 135, cz + 19, MAT.ironFrame);
  g.box(cx - 14, 135, cz - 14, cx + 14, 140, cz + 14, MAT.basaltDark);
  // Thick fresh snow hood crowning the lantern roof
  g.ellipsoid(cx, 142, cz, 17, 7, 17, MAT.snowFresh);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 5. `c10_alp_frozen_cascade_brook_rock` (山涧冰跌石 — `0.0078m`, longest side ~0.88m <= 1.20m)
function buildFrozenCascadeBrookRock(id, ctx) {
  const g = grid(104, 80, 106, 0.0078);
  const cx = 52;
  const cz = 53;

  sculptGroundedSnowBase(g, cx, cz, 41, 42, 4);

  // Stepped brook-slate bank blocks framing a multi-tier frozen glacial cascade
  g.box(cx - 34, 3, cz - 28, cx - 12, 46, cz + 6, MAT.basaltDark);
  g.box(cx + 12, 3, cz - 28, cx + 34, 42, cz + 6, MAT.graniteMid);
  g.box(cx - 16, 3, cz - 34, cx + 16, 52, cz - 14, MAT.shaleSlate);
  g.box(cx - 32, 3, cz + 6, cx - 14, 22, cz + 28, MAT.graniteMid);
  g.box(cx + 14, 3, cz + 6, cx + 32, 22, cz + 28, MAT.basaltDark);

  // Snow cushions resting atop stream-bank rock shoulders
  g.ellipsoid(cx - 23, 48, cz - 11, 13, 5, 16, MAT.snowFresh);
  g.ellipsoid(cx + 23, 44, cz - 11, 13, 5, 16, MAT.snowFresh);
  g.ellipsoid(cx, 55, cz - 24, 17, 5, 11, MAT.snowPacked);

  const iceShader = (x, y, z) =>
    ((x + y) % 6 === 0) ? MAT.snowFresh(x, y, z) : ((x + z) % 3 === 0 ? MAT.icePale(x, y, z) : MAT.iceAzure(x, y, z));

  // Stepped frozen blue-ice cascade falls + plunge basin
  g.box(cx - 11, 34, cz - 18, cx + 11, 51, cz - 4, iceShader);
  g.box(cx - 12, 18, cz - 6, cx + 12, 36, cz + 12, iceShader);
  g.box(cx - 14, 4, cz + 10, cx + 14, 20, cz + 28, iceShader);
  g.ellipsoid(cx, 5, cz + 28, 22, 3.5, 14, MAT.iceDeep);
  g.ellipsoid(cx, 8, cz + 22, 15, 3, 8, MAT.snowFresh);

  for (let ix = cx - 10; ix <= cx + 10; ix += 5) {
    hangIcicle(g, ix, 36, cz + 12, 11 + (Math.abs(ix) % 4), 1.3);
  }

  g.ellipsoid(cx - 19, 10, cz + 26, 9, 5, 8, MAT.mossGreen);
  g.ellipsoid(cx + 19, 10, cz + 26, 9, 5, 8, MAT.mossLime);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 6. `c10_alp_crow_perch_weathered_crag` (栖鸦风化岩 — `0.0078m`, height ~0.95m <= 1.20m)
function buildCrowPerchWeatheredCrag(id, ctx) {
  const g = grid(100, 116, 92, 0.0078);
  const cx = 48;
  const cz = 46;

  sculptGroundedSnowBase(g, cx, cz, 39, 36, 5);

  sweepPath(
    g,
    [
      [cx - 5, 12, cz, 24, 14, 22],
      [cx - 3, 39, cz - 1, 18, 18, 17],
      [cx + 3, 68, cz, 15, 16, 14],
      [cx + 14, 88, cz + 1, 17, 9, 13],
    ],
    (x, y, z) => (((y + x) % 9 < 3) ? MAT.basaltDark(x, y, z) : MAT.weatheredBrown(x, y, z))
  );

  g.ellipsoid(cx - 7, 44, cz + 14, 11, 8, 5, MAT.lichenGold);
  g.ellipsoid(cx + 10, 32, cz - 13, 10, 7, 5, MAT.mossRust);

  strand(
    g,
    [
      [cx + 12, 90, cz + 1],
      [cx + 27, 96, cz + 2],
      [cx + 37, 101, cz + 1],
    ],
    MAT.barkFir,
    2.0
  );
  strand(g, [[cx + 27, 96, cz + 2], [cx + 33, 92, cz + 8]], MAT.barkFir, 1.5);
  g.ellipsoid(cx + 15, 96, cz + 1, 10, 4.5, 9, MAT.barkFir);
  g.ellipsoid(cx + 15, 99, cz + 1, 7, 3, 6, MAT.lichenGold);
  g.ellipsoid(cx + 7, 99, cz - 2, 10, 5, 9, MAT.snowFresh);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 10 ALPINE SNOWLINE CONIFERS & WIND-TWISTED BIRCH (`vs = 0.038m`)
 * Every tree strictly enforces `y >= 3.2m` AND `min(w, d) >= 0.65 * y`!
 * ========================================================================== */

function sculptAlpineRootMound(g, cx, cz, rad, barkMat, rockAccent = true) {
  // Broad snow-and-moss forest floor mound + 9 radiating buttress roots
  g.ellipsoid(cx, 2, cz, rad * 0.92, 6, rad * 0.92, (x, y, z) =>
    y >= 4 ? MAT.snowFresh(x, y, z) : MAT.snowPacked(x, y, z)
  );
  for (let i = 0; i < 9; i += 1) {
    const a = i * 0.7 + 0.2;
    const p = (r, y) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    strand(g, [p(rad * 0.86, 2), p(rad * 0.52, 5), p(rad * 0.22, 11), [cx, 18, cz]], barkMat, 2.8);
  }
  if (rockAccent) {
    g.ellipsoid(cx - rad * 0.48, 6, cz + rad * 0.32, 13, 9, 11, (x, y, z) =>
      y > 10 ? MAT.snowFresh(x, y, z) : y > 7 ? MAT.mossRust(x, y, z) : MAT.graniteMid(x, y, z)
    );
    g.ellipsoid(cx + rad * 0.44, 5, cz - rad * 0.36, 12, 8, 12, (x, y, z) =>
      y > 9 ? MAT.snowFresh(x, y, z) : MAT.basaltDark(x, y, z)
    );
  }
}

function stampSnowBoughPad(g, cx, cy, cz, rx, ry, rz, leafDark, leafBright, snowRatio = 0.28, rime = false) {
  g.ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) => {
    const relY = (y - cy) / Math.max(1, ry);
    if (relY > snowRatio + 0.22) return MAT.snowFresh(x, y, z);
    if (relY > snowRatio) return rime ? MAT.frostRime(x, y, z) : MAT.snowPacked(x, y, z);
    return relY < -0.25 ? leafDark(x, y, z) : leafBright(x, y, z);
  });
}

// 7. `c10_alp_heavy_snow_tower_fir` (厚雪塔冷杉 — `0.038m`, ~4.8m x 5.5m x 4.8m)
function buildHeavySnowTowerFir(id, ctx) {
  const g = grid(136, 152, 136, 0.038);
  const cx = 68;
  const cz = 68;

  sculptAlpineRootMound(g, cx, cz, 58, MAT.barkFir, true);
  // Multi-bend towering fir trunk
  strand(g, [[cx, 8, cz], [cx - 3, 42, cz + 2], [cx + 2, 84, cz - 2], [cx, 136, cz]], MAT.barkFir, 5.2);

  // 6 tiered whorls of sweeping snow-laden skirt and pagoda fir boughs
  const tiers = [
    [22, 52, 8, 7],
    [45, 44, 7, 7],
    [68, 36, 7, 6],
    [90, 27, 6, 6],
    [110, 19, 5, 5],
    [126, 11, 5, 4],
  ];
  for (let t = 0; t < tiers.length; t += 1) {
    const [ty, reach, count, padRy] = tiers[t];
    const tx = cx + (t === 1 ? -2 : t === 3 ? 2 : 0);
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + t * 0.45;
      const tipX = tx + Math.cos(a) * reach;
      const tipZ = cz + Math.sin(a) * reach;
      const droopY = ty - Math.round(reach * 0.14);
      strand(
        g,
        [
          [tx, ty + 4, cz],
          [tx + Math.cos(a) * reach * 0.55, ty + 1, cz + Math.sin(a) * reach * 0.55],
          [tipX, droopY, tipZ],
        ],
        MAT.barkFir,
        2.2
      );
      stampSnowBoughPad(g, tipX, droopY + 2, tipZ, 12 - t, padRy, 12 - t, MAT.firDeep, MAT.firMid, 0.16);
      stampSnowBoughPad(
        g,
        tx + Math.cos(a) * reach * 0.52,
        ty + 3,
        cz + Math.sin(a) * reach * 0.52,
        11 - t,
        padRy,
        11 - t,
        MAT.firDeep,
        MAT.firMid,
        0.18
      );
    }
  }
  // Thick snow-hooded spire crown
  stampSnowBoughPad(g, cx, 138, cz, 9, 8, 9, MAT.firDeep, MAT.firMid, 0.05);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 8. `c10_alp_cliff_welcome_pine` (悬崖迎客松 — `0.038m`, ~5.5m x 5.0m x 4.8m)
function buildCliffWelcomePine(id, ctx) {
  const g = grid(154, 138, 136, 0.038);
  const cx = 56;
  const cz = 68;

  // Massive granite cliff ledge on -X anchored with gripping pine roots & snow apron
  sculptGroundedSnowBase(g, 74, cz, 64, 58, 5);
  sculptRockMass(g, 38, 22, cz, 30, 26, 38, MAT.graniteMid, 0.62);
  sculptRockMass(g, 58, 14, cz - 18, 24, 16, 26, MAT.basaltDark, 0.58);
  g.ellipsoid(46, 18, cz + 26, 15, 9, 12, MAT.mossRust);

  for (let i = 0; i < 7; i += 1) {
    const a = i * 0.9;
    strand(
      g,
      [
        [cx + Math.cos(a) * 34, 4, cz + Math.sin(a) * 38],
        [cx + Math.cos(a) * 16, 16, cz + Math.sin(a) * 18],
        [46, 32, cz],
      ],
      MAT.barkFir,
      3.0
    );
  }

  // Sinuous gnarled pine trunk rising from cliff rock and arching boldly toward +X
  strand(
    g,
    [
      [44, 26, cz],
      [52, 56, cz + 5],
      [72, 86, cz - 3],
      [86, 112, cz + 2],
    ],
    MAT.barkFir,
    5.8
  );

  // Iconic long horizontal cantilevered welcoming arm reaching +X (`x = 132`) + side balance boughs!
  const boughs = [
    [[64, 74, cz], [98, 70, cz + 8], [130, 66, cz + 12], 19, 8],
    [[60, 64, cz + 2], [74, 58, cz + 32], [86, 54, cz + 48], 17, 7],
    [[58, 66, cz - 2], [72, 60, cz - 30], [84, 56, cz - 46], 17, 7],
    [[50, 54, cz], [28, 60, cz - 18], [18, 64, cz - 28], 15, 7],
    [[76, 94, cz - 2], [104, 96, cz - 14], [120, 94, cz - 20], 17, 7],
    [[78, 98, cz + 2], [98, 102, cz + 24], [110, 100, cz + 34], 16, 7],
    [[86, 112, cz + 2], [92, 122, cz], [96, 124, cz - 2], 18, 8],
  ];

  for (const [p0, p1, p2, prx, pry] of boughs) {
    strand(g, [p0, p1, p2], MAT.barkFir, 3.0);
    stampSnowBoughPad(g, p1[0], p1[1] + 4, p1[2], prx * 0.82, pry, prx * 0.82, MAT.firDeep, MAT.pineEmerald, 0.24);
    stampSnowBoughPad(g, p2[0], p2[1] + 4, p2[2], prx, pry, prx, MAT.firDeep, MAT.pineBright, 0.22);
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 9. `c10_alp_rime_silver_spruce` (霜挂银云杉 — `0.038m`, ~4.8m x 5.6m x 4.8m)
function buildRimeSilverSpruce(id, ctx) {
  const g = grid(136, 152, 136, 0.038);
  const cx = 68;
  const cz = 68;

  sculptAlpineRootMound(g, cx, cz, 58, MAT.barkWhitePine, true);
  strand(g, [[cx, 8, cz], [cx + 3, 46, cz - 2], [cx - 2, 92, cz + 2], [cx, 138, cz]], MAT.barkWhitePine, 5.0);

  const whorls = [
    [20, 52, 9],
    [40, 45, 8],
    [60, 38, 8],
    [80, 31, 7],
    [99, 24, 6],
    [116, 17, 6],
    [130, 10, 5],
  ];
  for (let w = 0; w < whorls.length; w += 1) {
    const [wy, reach, cnt] = whorls[w];
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + w * 0.52;
      const tx = cx + Math.cos(a) * reach;
      const tz = cz + Math.sin(a) * reach;
      strand(g, [[cx, wy + 3, cz], [tx, wy - 4, tz]], MAT.barkWhitePine, 2.0);
      stampSnowBoughPad(g, tx, wy - 1, tz, 12 - Math.floor(w * 0.8), 6, 12 - Math.floor(w * 0.8), MAT.spruceBlue, MAT.spruceSilver, 0.14, true);
      if (w < 5 && (i & 1) === 0) {
        hangIcicle(g, Math.round(tx), wy - 4, Math.round(tz), 7, 1.4);
      }
    }
  }
  stampSnowBoughPad(g, cx, 140, cz, 8, 8, 8, MAT.spruceBlue, MAT.spruceSilver, 0.0, true);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 10. `c10_alp_windbent_slant_larch` (风折落叶松 — `0.038m`, ~5.4m x 5.1m x 4.7m)
function buildWindbentSlantLarch(id, ctx) {
  const g = grid(152, 140, 134, 0.038);
  const cx = 56;
  const cz = 67;

  sculptGroundedSnowBase(g, 76, cz, 65, 57, 5);
  sculptAlpineRootMound(g, cx, cz, 48, MAT.barkFir, true);

  // Wind-swept larch trunk curving gracefully leeward toward +X
  strand(
    g,
    [
      [cx, 8, cz],
      [cx + 10, 42, cz - 4],
      [cx + 28, 80, cz + 3],
      [cx + 46, 116, cz],
    ],
    MAT.barkFir,
    5.2
  );

  // Streamlined leeward & flanking golden larch needle banners dusted with snow
  const banners = [
    [[cx + 8, 34, cz - 2], [cx + 46, 30, cz + 26], 18, 7],
    [[cx + 10, 38, cz - 2], [cx + 44, 34, cz - 28], 18, 7],
    [[cx + 6, 32, cz], [cx - 24, 28, cz + 14], 15, 6],
    [[cx + 20, 60, cz], [cx + 64, 58, cz + 18], 18, 7],
    [[cx + 22, 64, cz], [cx + 62, 62, cz - 20], 18, 7],
    [[cx + 34, 88, cz + 2], [cx + 74, 88, cz + 10], 17, 7],
    [[cx + 36, 92, cz - 1], [cx + 72, 92, cz - 14], 16, 7],
    [[cx + 46, 116, cz], [cx + 68, 120, cz + 2], 16, 8],
  ];
  for (const [b0, b1, rx, ry] of banners) {
    const mid = [(b0[0] + b1[0]) * 0.5, (b0[1] + b1[1]) * 0.5 + 2, (b0[2] + b1[2]) * 0.5];
    strand(g, [b0, mid, b1], MAT.barkFir, 2.5);
    stampSnowBoughPad(g, mid[0], mid[1] + 3, mid[2], rx * 0.8, ry, rx * 0.72, MAT.larchAmber, MAT.larchGold, 0.3);
    stampSnowBoughPad(g, b1[0], b1[1] + 3, b1[2], rx, ry, rx * 0.82, MAT.larchAmber, MAT.larchGold, 0.26);
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 11. `c10_alp_twin_trunk_black_pine` (雪压双黑松 — `0.038m`, ~5.3m x 5.1m x 4.9m)
function buildTwinTrunkBlackPine(id, ctx) {
  const g = grid(148, 140, 138, 0.038);
  const cx = 74;
  const cz = 69;

  sculptAlpineRootMound(g, cx, cz, 60, MAT.barkBlackPine, true);

  // Twin diverging charcoal-black plated pine trunks sharing a knotted base burl
  strand(g, [[cx - 3, 8, cz], [cx - 16, 46, cz + 6], [cx - 26, 86, cz + 10], [cx - 20, 118, cz + 6]], MAT.barkBlackPine, 5.2);
  strand(g, [[cx + 4, 8, cz], [cx + 18, 40, cz - 6], [cx + 30, 76, cz - 10], [cx + 24, 104, cz - 6]], MAT.barkBlackPine, 4.8);

  const crowns = [
    // Trunk A boughs (-X / +Z)
    [[cx - 16, 46, cz + 6], [cx - 46, 42, cz + 22], 17, 7],
    [[cx - 18, 54, cz + 7], [cx - 38, 50, cz - 24], 16, 7],
    [[cx - 25, 84, cz + 10], [cx - 48, 82, cz + 6], 17, 7],
    [[cx - 24, 92, cz + 8], [cx - 12, 94, cz + 36], 16, 7],
    [[cx - 20, 118, cz + 6], [cx - 18, 124, cz + 6], 19, 8],
    // Trunk B boughs (+X / -Z)
    [[cx + 18, 40, cz - 6], [cx + 48, 36, cz - 20], 17, 7],
    [[cx + 20, 48, cz - 6], [cx + 40, 44, cz + 26], 16, 7],
    [[cx + 29, 74, cz - 10], [cx + 50, 74, cz - 4], 17, 7],
    [[cx + 27, 82, cz - 8], [cx + 12, 84, cz - 38], 16, 7],
    [[cx + 24, 104, cz - 6], [cx + 22, 110, cz - 6], 18, 8],
  ];

  for (const [p0, p1, rx, ry] of crowns) {
    strand(g, [p0, p1], MAT.barkBlackPine, 2.6);
    stampSnowBoughPad(g, p1[0], p1[1] + 3, p1[2], rx, ry, rx, MAT.firDeep, MAT.pineEmerald, 0.2);
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 12. `c10_alp_icicle_snag_old_fir` (冰挂枯老杉 — `0.038m`, ~5.0m x 5.5m x 4.9m)
function buildIcicleSnagOldFir(id, ctx) {
  const g = grid(140, 150, 138, 0.038);
  const cx = 70;
  const cz = 69;

  sculptAlpineRootMound(g, cx, cz, 58, MAT.barkFir, true);

  // Ancient thick weathered fir trunk transitioning into a silver-grey deadwood snag spire
  strand(g, [[cx, 8, cz], [cx - 4, 48, cz + 3], [cx + 2, 92, cz - 2]], MAT.barkFir, 6.2);
  strand(g, [[cx + 2, 90, cz - 2], [cx - 2, 122, cz + 1], [cx + 1, 142, cz]], MAT.deadwoodSilver, 4.2);

  // Mossy trunk hollow at y = 26 cradling brown pine seed pods
  g.ellipsoid(cx, 26, cz + 7, 4.5, 5.5, 3.5, MAT.mossGreen);
  g.ellipsoid(cx - 1.5, 25, cz + 8.5, 2.2, 2.5, 2.2, MAT.seedPodBrown);
  g.ellipsoid(cx + 2.0, 26, cz + 8.5, 2.0, 2.4, 2.0, MAT.seedPodBrown);

  // Resilient living lower & mid snow-covered fir boughs spreading wide (`min(w,d) >= 0.85*y`)
  for (const [wy, reach, cnt] of [[24, 50, 8], [48, 42, 7], [70, 33, 6]]) {
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + wy * 0.1;
      const tx = cx + Math.cos(a) * reach;
      const tz = cz + Math.sin(a) * reach;
      strand(g, [[cx, wy + 3, cz], [tx, wy - 4, tz]], MAT.barkFir, 2.3);
      stampSnowBoughPad(g, tx, wy - 1, tz, 13, 6.5, 13, MAT.firDeep, MAT.firMid, 0.18);
      if ((i & 1) === 0) hangIcicle(g, Math.round(tx), wy - 4, Math.round(tz), 8, 1.5);
    }
  }

  // Bare upper snag deadwood cross-limbs draped in snow caps & long gleaming blue icicle curtains!
  const snagArms = [
    [[cx + 1, 96, cz - 1], [cx - 32, 94, cz + 8]],
    [[cx + 1, 102, cz - 1], [cx + 30, 100, cz - 10]],
    [[cx, 114, cz], [cx + 6, 112, cz + 26]],
    [[cx - 1, 124, cz], [cx - 20, 123, cz - 16]],
  ];
  for (const [s0, s1] of snagArms) {
    strand(g, [s0, s1], MAT.deadwoodSilver, 2.2);
    strand(g, [[s0[0], s0[1] + 2, s0[2]], [s1[0], s1[1] + 2, s1[2]]], MAT.snowFresh, 1.8);
    for (const t of [0.35, 0.62, 0.88]) {
      const ix = Math.round(s0[0] + (s1[0] - s0[0]) * t);
      const iy = Math.round(s0[1] + (s1[1] - s0[1]) * t);
      const iz = Math.round(s0[2] + (s1[2] - s0[2]) * t);
      hangIcicle(g, ix, iy - 1, iz, 11 + Math.round(t * 5), 1.6);
    }
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 13. `c10_alp_wind_twisted_ermans_birch` (矮曲寒岳桦 — `0.038m`, ~5.2m x 4.6m x 5.1m)
function buildWindTwistedErmansBirch(id, ctx) {
  const g = grid(146, 130, 144, 0.038);
  const cx = 73;
  const cz = 72;

  // Rust-red moss & snow-boulder root mound characteristic of timberline Erman's birch
  sculptAlpineRootMound(g, cx, cz, 58, MAT.barkBirchAmber, true);
  g.ellipsoid(cx + 16, 7, cz + 18, 18, 6, 16, MAT.mossRust);

  const birchBark = (x, y, z) => {
    if (y % 7 === 0 && ((x + z) % 4 === 0)) return MAT.barkBlackPine(x, y, z); // dark birch lenticels
    return ((y + x) % 11 < 4) ? MAT.barkBirchAmber(x, y, z) : MAT.barkBirchCream(x, y, z);
  };

  // Three wind-twisted multi-stem birch trunks arching wide across X and Z
  const stems = [
    [[cx - 2, 8, cz], [cx - 20, 36, cz + 10], [cx - 40, 68, cz + 22], [cx - 34, 98, cz + 16]],
    [[cx + 3, 8, cz - 2], [cx + 22, 38, cz - 12], [cx + 44, 72, cz - 20], [cx + 38, 104, cz - 12]],
    [[cx, 8, cz + 3], [cx + 8, 42, cz + 22], [cx - 6, 78, cz - 28], [cx + 4, 110, cz - 22]],
  ];

  for (const pts of stems) {
    strand(g, pts, birchBark, 4.0);
    for (let k = 1; k < pts.length; k += 1) {
      const p = pts[k];
      for (const s of [-1, 1]) {
        const bx = p[0] + s * (14 - k * 2);
        const by = p[1] + 8;
        const bz = p[2] + s * 11;
        strand(g, [p, [bx, by, bz]], birchBark, 2.0);
        stampSnowBoughPad(g, bx, by + 3, bz, 15, 7, 15, MAT.larchAmber, MAT.birchLeafGold, 0.24, true);
      }
    }
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 14. `c10_alp_snowcap_ironthorn_cypress` (雪顶铁荆柏 — `0.038m`, ~4.7m x 5.4m x 4.7m)
function buildSnowcapIronthornCypress(id, ctx) {
  const g = grid(134, 148, 134, 0.038);
  const cx = 67;
  const cz = 67;

  sculptAlpineRootMound(g, cx, cz, 56, MAT.barkCypress, true);

  // Spirally fluted reddish-brown ancient cypress trunk
  const flutedCypressBark = (x, y, z) =>
    ((Math.round(Math.atan2(z - cz, x - cx) * 4 + y * 0.25) & 1) === 0)
      ? MAT.barkCypress(x, y, z)
      : MAT.barkFir(x, y, z);

  strand(g, [[cx, 8, cz], [cx + 4, 44, cz + 2], [cx - 3, 88, cz - 2], [cx, 128, cz]], flutedCypressBark, 5.8);

  // Broad lower cypress skirt bolsters + dense billowing scale-leaf clouds with snow caps
  const layers = [
    [26, 44, 7, 16, 8],
    [52, 37, 7, 15, 8],
    [78, 29, 6, 14, 8],
    [102, 20, 5, 13, 8],
    [122, 10, 4, 12, 8],
  ];
  for (let l = 0; l < layers.length; l += 1) {
    const [ly, rad, cnt, padR, padY] = layers[l];
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + l * 0.6;
      const bx = cx + Math.cos(a) * rad;
      const bz = cz + Math.sin(a) * rad;
      strand(g, [[cx, ly - 4, cz], [bx, ly + 2, bz]], MAT.barkCypress, 2.4);
      stampSnowBoughPad(g, bx, ly + 5, bz, padR, padY, padR, MAT.firDeep, MAT.cypressJade, 0.22);
    }
  }
  stampSnowBoughPad(g, cx, 134, cz, 14, 9, 14, MAT.firDeep, MAT.cypressJade, 0.1);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 15. `c10_alp_hoarfrost_jade_white_pine` (雾凇玉白松 — `0.038m`, ~5.2m x 5.2m x 5.1m)
function buildHoarfrostJadeWhitePine(id, ctx) {
  const g = grid(144, 142, 142, 0.038);
  const cx = 72;
  const cz = 71;

  sculptAlpineRootMound(g, cx, cz, 60, MAT.barkWhitePine, true);
  strand(
    g,
    [
      [cx, 8, cz],
      [cx - 6, 42, cz - 4],
      [cx + 5, 82, cz + 4],
      [cx - 2, 118, cz],
    ],
    MAT.barkWhitePine,
    5.4
  );

  // Graceful horizontal white-pine cloud tiers crowned with crystalline hoarfrost rime & hanging seed pods!
  for (let i = 0; i < 11; i += 1) {
    const a = i * 2.35;
    const reach = 50 - i * 2.8;
    const by = 30 + i * 8.5;
    const mx = cx + Math.cos(a) * reach * 0.55;
    const mz = cz + Math.sin(a) * reach * 0.55;
    const tx = cx + Math.cos(a) * reach;
    const tz = cz + Math.sin(a) * reach;

    strand(g, [[cx, by - 4, cz], [mx, by + 1, mz], [tx, by + 3, tz]], MAT.barkWhitePine, 2.5);
    stampSnowBoughPad(g, mx, by + 4, mz, 14, 6.5, 14, MAT.pineEmerald, MAT.pineBright, 0.08, true);
    stampSnowBoughPad(g, tx, by + 6, tz, 16, 7.5, 16, MAT.pineEmerald, MAT.pineBright, 0.04, true);

    // Warm brown five-needle pine seed pods nestled beneath lower boughs
    if (i < 7) {
      g.ellipsoid(tx - Math.cos(a) * 4, by - 1, tz - Math.sin(a) * 4, 2.2, 3.2, 2.2, MAT.seedPodBrown);
    }
  }
  stampSnowBoughPad(g, cx - 2, 126, cz, 18, 8, 18, MAT.pineEmerald, MAT.pineBright, 0.02, true);

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

// 16. `c10_alp_ridge_lightning_pine` (孤脊雷击松 — `0.038m`, ~5.5m x 5.2m x 4.9m)
function buildRidgeLightningPine(id, ctx) {
  const g = grid(152, 142, 138, 0.038);
  const cx = 72;
  const cz = 69;

  // Rugged bare-granite ridge crest pedestal & frost-split scree boulders
  sculptGroundedSnowBase(g, 76, cz, 66, 59, 5);
  sculptRockMass(g, cx - 8, 16, cz, 36, 18, 32, MAT.graniteMid, 0.65);
  sculptRockMass(g, cx + 24, 12, cz - 14, 24, 14, 24, MAT.basaltDark, 0.6);

  for (let i = 0; i < 8; i += 1) {
    const a = i * 0.78;
    strand(g, [[cx + Math.cos(a) * 52, 3, cz + Math.sin(a) * 48], [cx + Math.cos(a) * 20, 14, cz + Math.sin(a) * 18], [cx, 26, cz]], MAT.barkFir, 3.0);
  }

  // Cloven lightning-struck ancient pine:
  // Left half (-X): jagged charred obsidian-black & ember-ochre split snag spire!
  const charredHeart = (x, y, z) =>
    (x > cx - 14 && ((y + z) % 5 === 0)) ? MAT.mossRust(x, y, z) : MAT.barkCharred(x, y, z);
  strand(g, [[cx - 2, 22, cz], [cx - 18, 62, cz - 4], [cx - 32, 102, cz - 6], [cx - 38, 132, cz - 4]], charredHeart, 4.6);
  strand(g, [[cx - 26, 84, cz - 5], [cx - 50, 96, cz + 10]], MAT.barkCharred, 2.6);
  strand(g, [[cx - 31, 104, cz - 6], [cx - 20, 120, cz + 14]], MAT.deadwoodSilver, 2.2);

  // Right & flanking survivor trunk (+X): vigorous gnarled bark & wide snow-laden emerald pine canopy!
  strand(g, [[cx + 2, 22, cz], [cx + 16, 56, cz + 4], [cx + 30, 92, cz + 2], [cx + 24, 120, cz]], MAT.barkFir, 5.4);

  const survivorBoughs = [
    [[cx + 12, 46, cz + 3], [cx + 50, 42, cz + 22], 18, 7],
    [[cx + 14, 50, cz + 2], [cx + 48, 46, cz - 24], 18, 7],
    [[cx + 6, 44, cz], [cx - 12, 40, cz + 40], 17, 7],
    [[cx + 8, 46, cz], [cx - 10, 42, cz - 40], 17, 7],
    [[cx + 26, 78, cz + 3], [cx + 58, 76, cz + 8], 18, 8],
    [[cx + 28, 86, cz + 2], [cx + 36, 86, cz - 30], 17, 7],
    [[cx + 27, 90, cz + 3], [cx + 34, 90, cz + 34], 17, 7],
    [[cx + 24, 120, cz], [cx + 26, 126, cz], 20, 8],
  ];

  for (const [b0, b1, rx, ry] of survivorBoughs) {
    strand(g, [b0, b1], MAT.barkFir, 2.8);
    stampSnowBoughPad(g, b1[0], b1[1] + 4, b1[2], rx, ry, rx, MAT.firDeep, MAT.pineEmerald, 0.2);
  }

  pruneToSingleConnected(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 1 REGISTRY & NON-DESTRUCTIVE UPGRADE WRAPPER (16 Entries)
 * ========================================================================== */

export const PART1_ALPINE_FLORA_V3_CONFIGS = Object.freeze({
  // Group A: 6 Highland Crag, Cairn & Frozen Cascade Micro-Landscapes (`rule.index === 1`)
  c10_alp_red_moss_boulder_pile: {
    build: buildRedMossBoulderPile,
    vs: 0.0078,
    span: [87, 56, 83],
  },
  c10_alp_wind_eroded_shale_outcrop: {
    build: buildWindErodedShaleOutcrop,
    vs: 0.0078,
    span: [93, 89, 79],
  },
  c10_alp_snowclad_granite_megalith: {
    build: buildSnowcladGraniteMegalith,
    vs: 0.0078,
    span: [79, 108, 73],
  },
  c10_alp_dwarven_boundary_cairn: {
    build: buildDwarvenBoundaryCairn,
    vs: 0.0074,
    span: [111, 150, 111],
  },
  c10_alp_frozen_cascade_brook_rock: {
    build: buildFrozenCascadeBrookRock,
    vs: 0.0078,
    span: [83, 61, 85],
  },
  c10_alp_crow_perch_weathered_crag: {
    build: buildCrowPerchWeatheredCrag,
    vs: 0.0078,
    span: [79, 105, 73],
  },

  // Group B: 10 Alpine Snowline Conifers & Wind-Twisted Birch (`rule.index === 4`)
  c10_alp_heavy_snow_tower_fir: {
    build: buildHeavySnowTowerFir,
    vs: 0.038,
    span: [129, 147, 129],
  },
  c10_alp_cliff_welcome_pine: {
    build: buildCliffWelcomePine,
    vs: 0.038,
    span: [147, 137, 129],
  },
  c10_alp_rime_silver_spruce: {
    build: buildRimeSilverSpruce,
    vs: 0.038,
    span: [125, 149, 127],
  },
  c10_alp_windbent_slant_larch: {
    build: buildWindbentSlantLarch,
    vs: 0.038,
    span: [137, 132, 115],
  },
  c10_alp_twin_trunk_black_pine: {
    build: buildTwinTrunkBlackPine,
    vs: 0.038,
    span: [133, 136, 111],
  },
  c10_alp_icicle_snag_old_fir: {
    build: buildIcicleSnagOldFir,
    vs: 0.038,
    span: [125, 147, 125],
  },
  c10_alp_wind_twisted_ermans_birch: {
    build: buildWindTwistedErmansBirch,
    vs: 0.038,
    span: [135, 129, 108],
  },
  c10_alp_snowcap_ironthorn_cypress: {
    build: buildSnowcapIronthornCypress,
    vs: 0.038,
    span: [116, 144, 117],
  },
  c10_alp_hoarfrost_jade_white_pine: {
    build: buildHoarfrostJadeWhitePine,
    vs: 0.038,
    span: [122, 135, 116],
  },
  c10_alp_ridge_lightning_pine: {
    build: buildRidgeLightningPine,
    vs: 0.038,
    span: [139, 139, 119],
  },
});

export const PART1_ALPINE_FLORA_IDS = Object.freeze(Object.keys(PART1_ALPINE_FLORA_V3_CONFIGS));

export function upgradeC10AlpineFloraPart1Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const cfg = PART1_ALPINE_FLORA_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
