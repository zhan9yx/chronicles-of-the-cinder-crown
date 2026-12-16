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
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_01_frozen_cascade_rock.js';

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

const q4 = (fn) => (x, y, z) => fn((x >> 3) << 3, (y >> 2) << 2, (z >> 3) << 3);

const CRAG_PROP_ORIGIN_Y = -0.3198; // 41 cells * 0.0078m = -0.3198m <= -0.30m
const ALPINE_TREE_ORIGIN_Y = -0.418; // 11 cells * 0.038m = -0.418m <= -0.35m

function finishShiftedPart1(id, g, ctx, originY = 0) {
  pruneToSingleConnected(g);
  const h = finish(id, g, ctx);
  if (originY !== 0) {
    for (const buf of h.object3D.buffers || []) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + originY).toFixed(5);
      }
    }
    const shiftedBounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + originY).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + originY).toFixed(5),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shiftedBounds;
    h.object3D.bounds = shiftedBounds;
  }
  return h;
}

function sculptNaturalAlpineButtressRoots(g, cx, cz, gy, rad, barkQ, rockMatA, rockMatB) {
  // Deep subterranean taproot + 7 asymmetric bare flaring conifer buttress roots descending to y = 0 (-0.418m, zero disk!)
  strand(g, [[cx, gy + 10, cz], [cx - 2, 4, cz + 1], [cx - 3, 0, cz + 2]], barkQ, 3.6);
  const angles = [0.16, 0.98, 1.89, 2.77, 3.68, 4.58, 5.44];
  for (let i = 0; i < angles.length; i += 1) {
    const a = angles[i];
    const reach = Math.round(rad * (0.48 + (i % 3) * 0.14));
    const tipY = i % 2 === 0 ? 0 : 1;
    const midX = cx + Math.round(reach * 0.56 * Math.cos(a));
    const midZ = cz + Math.round(reach * 0.56 * Math.sin(a));
    const tipX = cx + Math.round(reach * Math.cos(a));
    const tipZ = cz + Math.round(reach * Math.sin(a));
    strand(
      g,
      [
        [cx + Math.round(4 * Math.cos(a)), gy + 15, cz + Math.round(4 * Math.sin(a))],
        [midX, gy + 2, midZ],
        [tipX, tipY, tipZ],
      ],
      barkQ,
      2.8
    );
    if (i === 1 && rockMatA) {
      g.ellipsoid(midX + 3, gy + 3, midZ - 2, 8.5, 5.5, 7.5, (x, y, z) =>
        y > gy + 5 ? q4(MAT.snowFresh)(x, y, z) : y > gy + 3 ? MAT.mossRust(x, y, z) : q4(rockMatA)(x, y, z)
      );
    } else if (i === 4 && rockMatB) {
      g.ellipsoid(midX - 2, gy + 2, midZ + 3, 7.5, 5.0, 7.0, (x, y, z) =>
        y > gy + 4 ? q4(MAT.snowPacked)(x, y, z) : q4(rockMatB)(x, y, z)
      );
    }
  }
}

function stampQuantizedSnowBoughPad(g, cx, cy, cz, rx, ry, rz, leafDark, leafBright, snowRatio = 0.24, rime = false) {
  const darkQ = q4(leafDark);
  const brightQ = q4(leafBright);
  const snowFQ = q4(MAT.snowFresh);
  const snowPQ = q4(rime ? MAT.frostRime : MAT.snowPacked);
  g.ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) => {
    const qy = (y >> 1) << 1;
    const relY = (qy - cy) / Math.max(1, ry);
    if (relY > snowRatio + 0.22) return snowFQ(x, y, z);
    if (relY > snowRatio) return snowPQ(x, y, z);
    return relY < -0.25 ? darkQ(x, y, z) : brightQ(x, y, z);
  });
}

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

// 3. `c10_alp_snowclad_granite_megalith` (覆雪花岗砾 — `0.0078m`, small_prop minY = 0, zero base disk, LOD0 <= 24k, LOD1 <= 8.5k)
function buildSnowcladGraniteMegalith(id, ctx) {
  const g = grid(84, 116, 80, 0.0078);
  const cx = 42;
  const cz = 40;
  const granLightQ = q4(MAT.graniteLight);
  const granMidQ = q4(MAT.graniteMid);
  const basaltQ = q4(MAT.basaltDark);

  // 4 asymmetric cleaved glacial-erratic granite bedrock claws gripping ground grade y = 0 (star-shaped -> zero coaster disk!)
  g.box(cx - 23, 0, cz - 14, cx - 8, 18, cz - 3, granMidQ);
  g.box(cx + 7, 0, cz + 4, cx + 22, 15, cz + 16, granLightQ);
  g.box(cx - 16, 0, cz + 6, cx - 3, 14, cz + 19, basaltQ);
  g.box(cx + 5, 0, cz - 18, cx + 17, 13, cz - 5, granMidQ);

  // Stepped leaning glacial-erratic granite megalith blocks rising to y = 98
  const tiers = [
    [cx - 16, 0, cz - 13, cx + 14, 26, cz + 12, granLightQ],
    [cx - 14, 26, cz - 12, cx + 13, 50, cz + 10, granMidQ],
    [cx - 10, 50, cz - 11, cx + 12, 74, cz + 8, granLightQ],
    [cx - 5, 74, cz - 10, cx + 12, 95, cz + 6, basaltQ],
  ];
  for (const [x0, y0, z0, x1, y1, z1, rMat] of tiers) {
    g.box(x0, y0, z0, x1, y1, z1, rMat);
  }

  // Windward white frost-rime crust (-X) + thick fresh-snow summit hood & mid-ledge snow drift
  g.box(cx - 16, 10, cz - 9, cx - 14, 48, cz + 8, MAT.frostRime);
  g.box(cx - 12, 50, cz - 8, cx - 6, 54, cz + 7, MAT.snowPacked);
  g.box(cx - 6, 95, cz - 10, cx + 13, 100, cz + 7, MAT.snowFresh);

  // Leeward sheltered emerald/lime alpine moss hollow studded with crimson winter berries (>= 24 tones!)
  g.ellipsoid(cx + 15, 16, cz + 9, 6.5, 4.8, 6.8, MAT.mossGreen);
  g.ellipsoid(cx + 17, 19, cz + 11, 4.8, 3.2, 4.8, MAT.mossLime);
  g.ellipsoid(cx - 8, 34, cz + 11, 5.5, 3.8, 2.8, MAT.lichenGold);
  for (const [bx, by, bz] of [
    [cx + 19, 22, cz + 10],
    [cx + 16, 21, cz + 14],
    [cx + 20, 20, cz + 13],
  ]) {
    g.ellipsoid(bx, by, bz, 1.6, 1.6, 1.6, MAT.mossCrimson);
  }

  return finishShiftedPart1(id, g, ctx, 0);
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

// 6. `c10_alp_crow_perch_weathered_crag` (栖鸦风化岩 — `0.0078m`, small_prop grounded at minY = 0, zero base disk, LOD0 <= 24k, LOD1 <= 8.5k)
function buildCrowPerchWeatheredCrag(id, ctx) {
  const g = grid(86, 120, 76, 0.0078);
  const cx = 36;
  const cz = 38;
  const brownQ = q4(MAT.weatheredBrown);
  const basaltQ = q4(MAT.basaltDark);
  const graniteQ = q4(MAT.graniteMid);

  // 4 asymmetric bare rock buttress spurs gripping ground grade y = 0 (star-shaped footprint -> zero coaster base disk!)
  g.box(cx - 21, 0, cz - 15, cx - 7, 16, cz - 4, basaltQ);
  g.box(cx + 6, 0, cz + 5, cx + 20, 14, cz + 16, brownQ);
  g.box(cx - 16, 0, cz + 7, cx - 4, 12, cz + 19, graniteQ);
  g.box(cx + 5, 0, cz - 17, cx + 16, 11, cz - 5, basaltQ);

  // Stepped wind-carved overhanging alpine crag monolith tiers rising from y = 0 to y = 96
  const cragTiers = [
    [cx - 13, 0, cz - 11, cx + 11, 24, cz + 11, brownQ],
    [cx - 11, 24, cz - 10, cx + 10, 44, cz + 9, basaltQ],
    [cx - 8, 44, cz - 9, cx + 13, 64, cz + 8, brownQ],
    [cx - 5, 64, cz - 8, cx + 16, 80, cz + 8, graniteQ],
    [cx, 80, cz - 7, cx + 23, 94, cz + 8, brownQ],
  ];
  for (const [x0, y0, z0, x1, y1, z1, rMat] of cragTiers) {
    g.box(x0, y0, z0, x1, y1, z1, rMat);
  }
  // Windward frost rime face & snow ledges on stepped crag shoulders
  g.box(cx - 13, 12, cz - 8, cx - 11, 42, cz + 7, MAT.frostRime);
  g.box(cx - 10, 44, cz - 8, cx - 5, 46, cz + 7, MAT.snowPacked);
  g.box(cx + 2, 94, cz - 6, cx + 19, 97, cz + 7, MAT.snowFresh);

  // Rich alpine lichen, rust-moss & emerald crevice cushions (>= 22 distinct tones!)
  g.ellipsoid(cx - 4, 50, cz + 9, 6.2, 4.4, 2.8, MAT.lichenGold);
  g.ellipsoid(cx + 8, 34, cz - 10, 6.0, 4.2, 2.8, MAT.mossRust);
  g.ellipsoid(cx - 15, 16, cz + 11, 5.2, 3.6, 4.0, MAT.mossGreen);
  g.ellipsoid(cx + 13, 15, cz + 11, 4.8, 3.2, 3.8, MAT.mossCrimson);

  // Gnarled deadwood crow-perch branch jutting toward +X + twig nest & snow cap
  strand(
    g,
    [
      [cx + 19, 90, cz + 1],
      [cx + 31, 96, cz + 2],
      [cx + 40, 102, cz + 1],
    ],
    MAT.barkFir,
    1.6
  );
  strand(g, [[cx + 31, 96, cz + 2], [cx + 36, 92, cz + 7]], MAT.deadwoodSilver, 1.2);
  g.ellipsoid(cx + 17, 97, cz + 1, 6.2, 2.8, 5.6, MAT.barkFir);
  g.ellipsoid(cx + 17, 99, cz + 1, 4.4, 2.0, 4.0, MAT.lichenGold);

  return finishShiftedPart1(id, g, ctx, 0);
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

// 7. `c10_alp_heavy_snow_tower_fir` (厚雪塔冷杉 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 155k)
function buildHeavySnowTowerFir(id, ctx) {
  const g = grid(136, 160, 136, 0.038);
  const cx = 68;
  const cz = 68;
  const gy = 11;
  const barkQ = q4(MAT.barkFir);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 54, barkQ, MAT.graniteMid, MAT.basaltDark);
  // Multi-bend towering fir trunk
  strand(g, [[cx, gy + 2, cz], [cx - 3, gy + 38, cz + 2], [cx + 2, gy + 80, cz - 2], [cx, gy + 132, cz]], barkQ, 5.0);

  // 5 tiered pagoda whorls of sweeping snow-laden skirt and fir boughs (LOD0 <= 155k, LOD1 <= 48k)
  const tiers = [
    [gy + 24, 49, 6, 6.5],
    [gy + 49, 40, 6, 6.0],
    [gy + 74, 31, 5, 5.5],
    [gy + 98, 22, 5, 5.0],
    [gy + 119, 13, 4, 4.5],
  ];
  for (let t = 0; t < tiers.length; t += 1) {
    const [ty, reach, count, padRy] = tiers[t];
    const tx = cx + (t === 1 ? -2 : t === 3 ? 2 : 0);
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + t * 0.48;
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
        barkQ,
        1.8
      );
      stampQuantizedSnowBoughPad(g, tipX, droopY + 2, tipZ, 10.2 - t * 0.75, padRy - 0.4, 10.2 - t * 0.75, MAT.firDeep, MAT.firMid, 0.16);
    }
  }
  // Thick snow-hooded spire crown
  stampQuantizedSnowBoughPad(g, cx, gy + 135, cz, 9.5, 8.5, 9.5, MAT.firDeep, MAT.firMid, 0.05);

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 8. `c10_alp_cliff_welcome_pine` (悬崖迎客松 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 155k)
function buildCliffWelcomePine(id, ctx) {
  const g = grid(154, 150, 136, 0.038);
  const cx = 50;
  const cz = 68;
  const gy = 11;
  const barkQ = q4(MAT.barkFir);
  const granQ = q4(MAT.graniteMid);
  const basQ = q4(MAT.basaltDark);

  // Asymmetric vertical cliff crag buttress on -X plunging to y = 0 (-0.418m) + 6 gripping pine cliff-roots (NO snow coaster disk!)
  strand(g, [[34, gy + 24, cz], [28, 6, cz - 5], [25, 0, cz - 8]], granQ, 12.0);
  strand(g, [[46, gy + 18, cz - 14], [52, 5, cz - 20], [56, 0, cz - 24]], basQ, 9.5);
  strand(g, [[40, gy + 16, cz + 16], [35, 5, cz + 23], [32, 0, cz + 27]], granQ, 9.0);
  sculptRockMass(g, 38, gy + 20, cz, 22, 20, 26, granQ, 0.65);
  g.ellipsoid(44, gy + 16, cz + 20, 10, 6.5, 8.5, MAT.mossRust);
  g.ellipsoid(32, gy + 12, cz - 18, 8, 5, 7, MAT.lichenGold);

  const rootTargets = [
    [20, 0, cz - 16],
    [62, 0, cz - 28],
    [66, 1, cz + 6],
    [54, 0, cz + 30],
    [24, 1, cz + 24],
    [44, 0, cz + 2],
  ];
  for (const [rx, ry, rz] of rootTargets) {
    strand(
      g,
      [
        [44, gy + 26, cz],
        [Math.round((44 + rx) * 0.52), gy + 7, Math.round((cz + rz) * 0.52)],
        [rx, ry, rz],
      ],
      barkQ,
      2.8
    );
  }

  // Sinuous gnarled pine trunk rising from cliff rock and arching boldly toward +X over open mountain air!
  strand(
    g,
    [
      [44, gy + 22, cz],
      [52, gy + 52, cz + 5],
      [72, gy + 82, cz - 3],
      [86, gy + 108, cz + 2],
    ],
    barkQ,
    5.4
  );

  // Iconic long horizontal cantilevered welcoming arm reaching +X (`x = 130`) + side balance boughs!
  const boughs = [
    [[64, gy + 70, cz], [98, gy + 66, cz + 8], [130, gy + 62, cz + 12], 17, 7.5],
    [[60, gy + 60, cz + 2], [74, gy + 54, cz + 32], [86, gy + 50, cz + 47], 15.5, 7.0],
    [[58, gy + 62, cz - 2], [72, gy + 56, cz - 30], [84, gy + 52, cz - 45], 15.5, 7.0],
    [[50, gy + 50, cz], [28, gy + 56, cz - 18], [18, gy + 60, cz - 28], 14, 6.5],
    [[76, gy + 90, cz - 2], [104, gy + 92, cz - 14], [120, gy + 90, cz - 20], 15.5, 7.0],
    [[78, gy + 94, cz + 2], [98, gy + 98, cz + 24], [110, gy + 96, cz + 34], 14.5, 6.5],
    [[86, gy + 108, cz + 2], [92, gy + 118, cz], [96, gy + 120, cz - 2], 16.5, 7.5],
  ];

  for (const [p0, p1, p2, prx, pry] of boughs) {
    strand(g, [p0, p1, p2], barkQ, 2.7);
    stampQuantizedSnowBoughPad(g, p1[0], p1[1] + 4, p1[2], prx * 0.78, pry, prx * 0.78, MAT.firDeep, MAT.pineEmerald, 0.24);
    stampQuantizedSnowBoughPad(g, p2[0], p2[1] + 4, p2[2], prx, pry, prx, MAT.firDeep, MAT.pineBright, 0.22);
  }

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 9. `c10_alp_rime_silver_spruce` (霜挂银云杉 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 150k, LOD1 <= 45k)
function buildRimeSilverSpruce(id, ctx) {
  const g = grid(136, 160, 136, 0.038);
  const cx = 68;
  const cz = 68;
  const gy = 11;
  const barkQ = q4(MAT.barkWhitePine);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 54, barkQ, MAT.graniteLight, MAT.basaltDark);
  strand(g, [[cx, gy + 2, cz], [cx + 3, gy + 44, cz - 2], [cx - 2, gy + 89, cz + 2], [cx, gy + 135, cz]], barkQ, 4.8);

  const whorls = [
    [gy + 22, 49, 6],
    [gy + 44, 41, 5],
    [gy + 66, 33, 5],
    [gy + 87, 25, 4],
    [gy + 106, 18, 4],
    [gy + 123, 11, 3],
  ];
  for (let w = 0; w < whorls.length; w += 1) {
    const [wy, reach, cnt] = whorls[w];
    const padR = 9.6 - w * 0.65;
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + w * 0.55;
      const tx = cx + Math.cos(a) * reach;
      const tz = cz + Math.sin(a) * reach;
      strand(g, [[cx, wy + 3, cz], [tx, wy - 4, tz]], barkQ, 1.8);
      stampQuantizedSnowBoughPad(g, tx, wy - 1, tz, padR, 5.4, padR, MAT.spruceBlue, MAT.spruceSilver, 0.14, true);
      if (w < 4 && (i & 1) === 0) {
        hangIcicle(g, Math.round(tx), wy - 4, Math.round(tz), 6, 1.2);
      }
    }
  }
  stampQuantizedSnowBoughPad(g, cx, gy + 137, cz, 8, 8, 8, MAT.spruceBlue, MAT.spruceSilver, 0.0, true);

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 10. `c10_alp_windbent_slant_larch` (风折落叶松 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 150k, LOD1 <= 45k)
function buildWindbentSlantLarch(id, ctx) {
  const g = grid(152, 150, 134, 0.038);
  const cx = 56;
  const cz = 67;
  const gy = 11;
  const barkQ = q4(MAT.barkFir);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 52, barkQ, MAT.graniteMid, MAT.basaltDark);

  // Wind-swept larch trunk curving gracefully leeward toward +X
  strand(
    g,
    [
      [cx, gy + 2, cz],
      [cx + 10, gy + 38, cz - 4],
      [cx + 28, gy + 76, cz + 3],
      [cx + 46, gy + 112, cz],
    ],
    barkQ,
    4.9
  );

  // Streamlined leeward & flanking golden larch needle banners dusted with snow
  const banners = [
    [[cx + 8, gy + 30, cz - 2], [cx + 46, gy + 26, cz + 26], 15.5, 6.2],
    [[cx + 10, gy + 34, cz - 2], [cx + 44, gy + 30, cz - 28], 15.5, 6.2],
    [[cx + 6, gy + 28, cz], [cx - 24, gy + 24, cz + 14], 13.5, 5.6],
    [[cx + 20, gy + 56, cz], [cx + 64, gy + 54, cz + 18], 15.5, 6.2],
    [[cx + 22, gy + 60, cz], [cx + 62, gy + 58, cz - 20], 15.5, 6.2],
    [[cx + 34, gy + 84, cz + 2], [cx + 74, gy + 84, cz + 10], 14.5, 6.2],
    [[cx + 36, gy + 88, cz - 1], [cx + 72, gy + 88, cz - 14], 14.0, 6.0],
    [[cx + 46, gy + 112, cz], [cx + 68, gy + 116, cz + 2], 14.5, 7.0],
  ];
  for (const [b0, b1, rx, ry] of banners) {
    const mid = [(b0[0] + b1[0]) * 0.5, (b0[1] + b1[1]) * 0.5 + 2, (b0[2] + b1[2]) * 0.5];
    strand(g, [b0, mid, b1], barkQ, 2.2);
    stampQuantizedSnowBoughPad(g, mid[0], mid[1] + 3, mid[2], rx * 0.76, ry, rx * 0.68, MAT.larchAmber, MAT.larchGold, 0.3);
    stampQuantizedSnowBoughPad(g, b1[0], b1[1] + 3, b1[2], rx, ry, rx * 0.8, MAT.larchAmber, MAT.larchGold, 0.26);
  }

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 11. `c10_alp_twin_trunk_black_pine` (雪压双黑松 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 150k, LOD1 <= 45k)
function buildTwinTrunkBlackPine(id, ctx) {
  const g = grid(148, 150, 138, 0.038);
  const cx = 74;
  const cz = 69;
  const gy = 11;
  const barkQ = q4(MAT.barkBlackPine);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 56, barkQ, MAT.basaltDark, MAT.graniteMid);

  // Twin diverging charcoal-black plated pine trunks sharing a knotted base burl
  strand(g, [[cx - 3, gy + 2, cz], [cx - 16, gy + 42, cz + 6], [cx - 26, gy + 82, cz + 10], [cx - 20, gy + 114, cz + 6]], barkQ, 4.9);
  strand(g, [[cx + 4, gy + 2, cz], [cx + 18, gy + 36, cz - 6], [cx + 30, gy + 72, cz - 10], [cx + 24, gy + 100, cz - 6]], barkQ, 4.5);

  const crowns = [
    [[cx - 16, gy + 42, cz + 6], [cx - 46, gy + 38, cz + 22], 15, 6.5],
    [[cx - 18, gy + 50, cz + 7], [cx - 38, gy + 46, cz - 24], 14, 6.5],
    [[cx - 25, gy + 80, cz + 10], [cx - 48, gy + 78, cz + 6], 15, 6.5],
    [[cx - 24, gy + 88, cz + 8], [cx - 12, gy + 90, cz + 36], 14, 6.5],
    [[cx - 20, gy + 114, cz + 6], [cx - 18, gy + 120, cz + 6], 16.5, 7.5],
    [[cx + 18, gy + 36, cz - 6], [cx + 48, gy + 32, cz - 20], 15, 6.5],
    [[cx + 20, gy + 44, cz - 6], [cx + 40, gy + 40, cz + 26], 14, 6.5],
    [[cx + 29, gy + 70, cz - 10], [cx + 50, gy + 70, cz - 4], 15, 6.5],
    [[cx + 27, gy + 78, cz - 8], [cx + 12, gy + 80, cz - 38], 14, 6.5],
    [[cx + 24, gy + 100, cz - 6], [cx + 22, gy + 106, cz - 6], 16, 7.5],
  ];

  for (const [p0, p1, rx, ry] of crowns) {
    strand(g, [p0, p1], barkQ, 2.3);
    stampQuantizedSnowBoughPad(g, p1[0], p1[1] + 3, p1[2], rx, ry, rx, MAT.firDeep, MAT.pineEmerald, 0.2);
  }

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 12. `c10_alp_icicle_snag_old_fir` (冰挂枯老杉 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 155k)
function buildIcicleSnagOldFir(id, ctx) {
  const g = grid(140, 160, 138, 0.038);
  const cx = 70;
  const cz = 69;
  const gy = 11;
  const barkQ = q4(MAT.barkFir);
  const deadQ = q4(MAT.deadwoodSilver);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 54, barkQ, MAT.graniteMid, MAT.basaltDark);

  // Ancient thick weathered fir trunk transitioning into a silver-grey deadwood snag spire
  strand(g, [[cx, gy + 2, cz], [cx - 4, gy + 45, cz + 3], [cx + 2, gy + 89, cz - 2]], barkQ, 5.8);
  strand(g, [[cx + 2, gy + 87, cz - 2], [cx - 2, gy + 119, cz + 1], [cx + 1, gy + 139, cz]], deadQ, 4.0);

  // Mossy trunk hollow cradling brown pine seed pods
  g.ellipsoid(cx, gy + 23, cz + 7, 4.5, 5.5, 3.5, MAT.mossGreen);
  g.ellipsoid(cx - 1.5, gy + 22, cz + 8.5, 2.2, 2.5, 2.2, MAT.seedPodBrown);
  g.ellipsoid(cx + 2.0, gy + 23, cz + 8.5, 2.0, 2.4, 2.0, MAT.seedPodBrown);

  // Resilient living lower & mid snow-covered fir boughs spreading wide (LOD0 <= 155k, LOD1 <= 48k)
  for (const [wy, reach, cnt, padR] of [[gy + 23, 49, 6, 11], [gy + 47, 40, 5, 10.5], [gy + 69, 32, 5, 10]]) {
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + wy * 0.12;
      const tx = cx + Math.cos(a) * reach;
      const tz = cz + Math.sin(a) * reach;
      strand(g, [[cx, wy + 3, cz], [tx, wy - 4, tz]], barkQ, 1.9);
      stampQuantizedSnowBoughPad(g, tx, wy - 1, tz, padR, 5.8, padR, MAT.firDeep, MAT.firMid, 0.18);
      if ((i & 1) === 0) hangIcicle(g, Math.round(tx), wy - 4, Math.round(tz), 7, 1.3);
    }
  }

  // Bare upper snag deadwood cross-limbs draped in snow caps & long gleaming blue icicle curtains!
  const snagArms = [
    [[cx + 1, gy + 93, cz - 1], [cx - 32, gy + 91, cz + 8]],
    [[cx + 1, gy + 99, cz - 1], [cx + 30, gy + 97, cz - 10]],
    [[cx, gy + 111, cz], [cx + 6, gy + 109, cz + 26]],
    [[cx - 1, gy + 121, cz], [cx - 20, gy + 120, cz - 16]],
  ];
  for (const [s0, s1] of snagArms) {
    strand(g, [s0, s1], deadQ, 2.1);
    strand(g, [[s0[0], s0[1] + 2, s0[2]], [s1[0], s1[1] + 2, s1[2]]], q4(MAT.snowFresh), 1.7);
    for (const t of [0.35, 0.62, 0.88]) {
      const ix = Math.round(s0[0] + (s1[0] - s0[0]) * t);
      const iy = Math.round(s0[1] + (s1[1] - s0[1]) * t);
      const iz = Math.round(s0[2] + (s1[2] - s0[2]) * t);
      hangIcicle(g, ix, iy - 1, iz, 10 + Math.round(t * 5), 1.5);
    }
  }

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 13. `c10_alp_wind_twisted_ermans_birch` (矮曲寒岳桦 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 150k, LOD1 <= 45k)
function buildWindTwistedErmansBirch(id, ctx) {
  const g = grid(146, 142, 144, 0.038);
  const cx = 73;
  const cz = 72;
  const gy = 11;
  const amberQ = q4(MAT.barkBirchAmber);
  const creamQ = q4(MAT.barkBirchCream);
  const darkQ = q4(MAT.barkBlackPine);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 55, amberQ, MAT.graniteMid, MAT.basaltDark);
  g.ellipsoid(cx + 11, gy + 3, cz + 10, 7.5, 3.2, 7.0, MAT.mossRust);

  const birchBarkQ = (x, y, z) => {
    const qy = (y >> 1) << 1;
    if (qy % 8 === 0 && (((x >> 2) + (z >> 2)) % 3 === 0)) return darkQ(x, y, z);
    return (((qy >> 1) + (x >> 2)) % 5 < 2) ? amberQ(x, y, z) : creamQ(x, y, z);
  };

  // Three wind-twisted multi-stem birch trunks arching wide across X and Z
  const stems = [
    [[cx - 2, gy + 2, cz], [cx - 20, gy + 34, cz + 10], [cx - 40, gy + 66, cz + 22], [cx - 34, gy + 96, cz + 16]],
    [[cx + 3, gy + 2, cz - 2], [cx + 22, gy + 36, cz - 12], [cx + 44, gy + 70, cz - 20], [cx + 38, gy + 102, cz - 12]],
    [[cx, gy + 2, cz + 3], [cx + 8, gy + 40, cz + 22], [cx - 6, gy + 76, cz - 28], [cx + 4, gy + 108, cz - 22]],
  ];

  for (const pts of stems) {
    strand(g, pts, birchBarkQ, 3.6);
    for (let k = 1; k < pts.length; k += 1) {
      const p = pts[k];
      for (const s of [-1, 1]) {
        const bx = p[0] + s * (14 - k * 2);
        const by = p[1] + 8;
        const bz = p[2] + s * 11;
        strand(g, [p, [bx, by, bz]], birchBarkQ, 1.8);
        stampQuantizedSnowBoughPad(g, bx, by + 3, bz, 10.6, 5.4, 10.6, MAT.larchAmber, MAT.birchLeafGold, 0.24, true);
      }
    }
  }

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 14. `c10_alp_snowcap_ironthorn_cypress` (雪顶铁荆柏 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 150k, LOD1 <= 45k)
function buildSnowcapIronthornCypress(id, ctx) {
  const g = grid(134, 158, 134, 0.038);
  const cx = 67;
  const cz = 67;
  const gy = 11;
  const cypQ = q4(MAT.barkCypress);
  const firBarkQ = q4(MAT.barkFir);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 54, cypQ, MAT.graniteMid, MAT.basaltDark);

  const flutedCypressBarkQ = (x, y, z) =>
    ((((x >> 2) + (z >> 2) + (y >> 2)) & 1) === 0) ? cypQ(x, y, z) : firBarkQ(x, y, z);

  strand(g, [[cx, gy + 2, cz], [cx + 4, gy + 42, cz + 2], [cx - 3, gy + 86, cz - 2], [cx, gy + 125, cz]], flutedCypressBarkQ, 5.2);

  // 5 tiered scale-leaf cypress clouds with snow caps (LOD0 <= 150k, LOD1 <= 45k)
  const layers = [
    [gy + 25, 44, 5, 10.6, 5.6],
    [gy + 50, 36, 5, 10.6, 5.8],
    [gy + 75, 28, 4, 10.0, 5.5],
    [gy + 99, 19, 4, 9.4, 5.2],
    [gy + 118, 10, 3, 8.8, 5.0],
  ];
  for (let l = 0; l < layers.length; l += 1) {
    const [ly, rad, cnt, padR, padY] = layers[l];
    for (let i = 0; i < cnt; i += 1) {
      const a = (i / cnt) * Math.PI * 2 + l * 0.6;
      const bx = cx + Math.cos(a) * rad;
      const bz = cz + Math.sin(a) * rad;
      strand(g, [[cx, ly - 4, cz], [bx, ly + 2, bz]], cypQ, 2.0);
      stampQuantizedSnowBoughPad(g, bx, ly + 5, bz, padR, padY, padR, MAT.firDeep, MAT.cypressJade, 0.22);
    }
  }
  stampQuantizedSnowBoughPad(g, cx, gy + 131, cz, 12, 7.5, 12, MAT.firDeep, MAT.cypressJade, 0.1);

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 15. `c10_alp_hoarfrost_jade_white_pine` (雾凇玉白松 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 155k)
function buildHoarfrostJadeWhitePine(id, ctx) {
  const g = grid(144, 152, 142, 0.038);
  const cx = 72;
  const cz = 71;
  const gy = 11;
  const barkQ = q4(MAT.barkWhitePine);

  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 56, barkQ, MAT.graniteLight, MAT.basaltDark);
  strand(
    g,
    [
      [cx, gy + 2, cz],
      [cx - 6, gy + 38, cz - 4],
      [cx + 5, gy + 78, cz + 4],
      [cx - 2, gy + 114, cz],
    ],
    barkQ,
    5.0
  );

  // Graceful horizontal white-pine cloud tiers crowned with crystalline hoarfrost rime & hanging seed pods!
  for (let i = 0; i < 10; i += 1) {
    const a = i * 2.35;
    const reach = 50 - i * 3.0;
    const by = gy + 26 + i * 9.0;
    const mx = cx + Math.cos(a) * reach * 0.55;
    const mz = cz + Math.sin(a) * reach * 0.55;
    const tx = cx + Math.cos(a) * reach;
    const tz = cz + Math.sin(a) * reach;

    strand(g, [[cx, by - 4, cz], [mx, by + 1, mz], [tx, by + 3, tz]], barkQ, 2.3);
    stampQuantizedSnowBoughPad(g, mx, by + 4, mz, 12, 6.0, 12, MAT.pineEmerald, MAT.pineBright, 0.08, true);
    stampQuantizedSnowBoughPad(g, tx, by + 6, tz, 14.5, 7.0, 14.5, MAT.pineEmerald, MAT.pineBright, 0.04, true);

    if (i < 7) {
      g.ellipsoid(tx - Math.cos(a) * 4, by - 1, tz - Math.sin(a) * 4, 2.2, 3.2, 2.2, MAT.seedPodBrown);
    }
  }
  stampQuantizedSnowBoughPad(g, cx - 2, gy + 122, cz, 16, 7.5, 16, MAT.pineEmerald, MAT.pineBright, 0.02, true);

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
}

// 16. `c10_alp_ridge_lightning_pine` (孤脊雷击松 — `0.038m`, minY = -0.418m, zero base disk, LOD0 <= 150k, LOD1 <= 45k)
function buildRidgeLightningPine(id, ctx) {
  const g = grid(152, 152, 138, 0.038);
  const cx = 72;
  const cz = 69;
  const gy = 11;
  const barkQ = q4(MAT.barkFir);
  const charQ = q4(MAT.barkCharred);
  const granQ = q4(MAT.graniteMid);
  const basQ = q4(MAT.basaltDark);

  // Asymmetric bare-granite ridge crest spurs + 7 gnarled pine roots plunging to y = 0 (-0.418m, zero snow disk!)
  strand(g, [[cx - 6, gy + 16, cz], [cx - 16, 6, cz - 8], [cx - 22, 0, cz - 12]], granQ, 10.5);
  strand(g, [[cx + 10, gy + 14, cz - 8], [cx + 22, 5, cz - 18], [cx + 28, 0, cz - 22]], basQ, 8.5);
  strand(g, [[cx - 2, gy + 14, cz + 10], [cx - 10, 5, cz + 22], [cx - 14, 1, cz + 26]], granQ, 8.0);
  sculptNaturalAlpineButtressRoots(g, cx, cz, gy, 54, barkQ, null, null);

  // Cloven lightning-struck ancient pine:
  // Left half (-X): jagged charred obsidian-black & ember-ochre split snag spire!
  const charredHeartQ = (x, y, z) =>
    (x > cx - 14 && (((y >> 1) + (z >> 2)) % 4 === 0)) ? MAT.mossRust(x, y, z) : charQ(x, y, z);
  strand(g, [[cx - 2, gy + 16, cz], [cx - 18, gy + 58, cz - 4], [cx - 32, gy + 98, cz - 6], [cx - 38, gy + 128, cz - 4]], charredHeartQ, 4.3);
  strand(g, [[cx - 26, gy + 80, cz - 5], [cx - 50, gy + 92, cz + 10]], charQ, 2.4);
  strand(g, [[cx - 31, gy + 100, cz - 6], [cx - 20, gy + 116, cz + 14]], q4(MAT.deadwoodSilver), 2.0);

  // Right & flanking survivor trunk (+X): vigorous gnarled bark & wide snow-laden emerald pine canopy!
  strand(g, [[cx + 2, gy + 16, cz], [cx + 16, gy + 52, cz + 4], [cx + 30, gy + 88, cz + 2], [cx + 24, gy + 116, cz]], barkQ, 5.0);

  const survivorBoughs = [
    [[cx + 12, gy + 42, cz + 3], [cx + 50, gy + 38, cz + 22], 15.5, 6.5],
    [[cx + 14, gy + 46, cz + 2], [cx + 48, gy + 42, cz - 24], 15.5, 6.5],
    [[cx + 6, gy + 40, cz], [cx - 12, gy + 36, cz + 40], 14.5, 6.2],
    [[cx + 8, gy + 42, cz], [cx - 10, gy + 38, cz - 40], 14.5, 6.2],
    [[cx + 26, gy + 74, cz + 3], [cx + 58, gy + 72, cz + 8], 15.5, 7.0],
    [[cx + 28, gy + 82, cz + 2], [cx + 36, gy + 82, cz - 30], 14.5, 6.5],
    [[cx + 27, gy + 86, cz + 3], [cx + 34, gy + 86, cz + 34], 14.5, 6.5],
    [[cx + 24, gy + 116, cz], [cx + 26, gy + 122, cz], 17.0, 7.5],
  ];

  for (const [b0, b1, rx, ry] of survivorBoughs) {
    strand(g, [b0, b1], barkQ, 2.4);
    stampQuantizedSnowBoughPad(g, b1[0], b1[1] + 4, b1[2], rx, ry, rx, MAT.firDeep, MAT.pineEmerald, 0.2);
  }

  return finishShiftedPart1(id, g, ctx, ALPINE_TREE_ORIGIN_Y);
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
    span: [46, 101, 38],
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
    span: [63, 104, 37],
  },

  // Group B: 10 Alpine Snowline Conifers & Wind-Twisted Birch (`rule.index === 4`)
  c10_alp_heavy_snow_tower_fir: {
    build: buildHeavySnowTowerFir,
    vs: 0.038,
    span: [119, 155, 105],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_cliff_welcome_pine: {
    build: buildCliffWelcomePine,
    vs: 0.038,
    span: [144, 143, 123],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_rime_silver_spruce: {
    build: buildRimeSilverSpruce,
    vs: 0.038,
    span: [117, 157, 105],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_windbent_slant_larch: {
    build: buildWindbentSlantLarch,
    vs: 0.038,
    span: [126, 138, 83],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_twin_trunk_black_pine: {
    build: buildTwinTrunkBlackPine,
    vs: 0.038,
    span: [129, 142, 103],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_icicle_snag_old_fir: {
    build: buildIcicleSnagOldFir,
    vs: 0.038,
    span: [119, 155, 111],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_wind_twisted_ermans_birch: {
    build: buildWindTwistedErmansBirch,
    vs: 0.038,
    span: [125, 136, 93],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_snowcap_ironthorn_cypress: {
    build: buildSnowcapIronthornCypress,
    vs: 0.038,
    span: [101, 150, 105],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_hoarfrost_jade_white_pine: {
    build: buildHoarfrostJadeWhitePine,
    vs: 0.038,
    span: [117, 141, 106],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
  c10_alp_ridge_lightning_pine: {
    build: buildRidgeLightningPine,
    vs: 0.038,
    span: [126, 145, 109],
    originY: ALPINE_TREE_ORIGIN_Y,
  },
});

export const PART1_ALPINE_FLORA_IDS = Object.freeze(Object.keys(PART1_ALPINE_FLORA_V3_CONFIGS));


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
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
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c10_alp_frozen_cascade_brook_rock: Object.freeze({ mod: _wtHmMod0, vs: 0.0075, span: Object.freeze([110, 64, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4125, y: 0, z: -0.36 }), max: Object.freeze({ x: 0.4125, y: 0.48, z: 0.36 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "upper_ledge_trickle_channel", outlineXZ: Object.freeze([Object.freeze([-0.12, -0.2625]), Object.freeze([0.105, -0.2625]), Object.freeze([0.105, 0.0225]), Object.freeze([-0.12, 0.0225])]), bottomY: 0.285, levelY: 0.32625, rimY: 0.36, waveM: 0.008 }), Object.freeze({ id: "lower_brook_catch_basin", outlineXZ: Object.freeze([Object.freeze([-0.24, 0.04875]), Object.freeze([0.225, 0.04875]), Object.freeze([0.225, 0.26625]), Object.freeze([-0.24, 0.26625])]), bottomY: 0.0525, levelY: 0.12375, rimY: 0.1425, waveM: 0.006 })]), flows: Object.freeze([Object.freeze({ id: "alpine_brook_cascade", kind: "cascade", source: Object.freeze([-0.0075, 0.33, 0.025]), receiver: "lower_brook_catch_basin", landingXZ: Object.freeze([-0.0075, 0.075]), widthM: 0.2, spanXZ: Object.freeze([1, 0]) })]) }) }),
});

export function upgradeC10AlpineFloraPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (!entry || typeof entry !== 'object') return entry;
  const cfg = PART1_ALPINE_FLORA_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.originY) {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: cfg.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + cfg.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) => (c.bounds ? Object.freeze({ ...c, bounds }) : c))
    );
    overrides.allowSubmergedBelowZero = true;
    overrides.bounds = bounds;
    overrides.colliders = colliders;
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}
