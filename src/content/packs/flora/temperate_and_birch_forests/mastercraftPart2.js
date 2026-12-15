/**
 * @file src/content/packs/flora/temperate_and_birch_forests/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 12 Carbon-02
 * Part 2/2 (entries 19..36) for `pack_c10_temperate_and_birch_forests` -> Full-Pack 36/36 Closeout:
 *   - 5 Forest-Edge & Understory Flowering/Fruiting Shrubs (`vs = 0.020m - 0.025m`)
 *   - 1 Monumental Ivy-Wrapped Ancient Whitebirch Snag (`c10_bir_ivy_wrapped_tree_stump`,
 *       ID contains `tree` -> sculpted at `vs = 0.028m`, `y >= 2.85m`, `min(w, d) >= 0.76 * y`, `0 POLE_TREE`)
 *   - 12 Woodland Ferns, Wildflower Meadow Slopes, Creekbank Reeds, Mossy Fallen Birch Log,
 *       Bracket-Fungi Rotting Stump, Seedpod Litter Slope & Lichen-Moss Granite Outcrop (`Y >= 50` cells)
 *
 * Unites seamlessly with untouched `mastercraftPart1.js` (first 18 entries) for 36/36 100% V3 completion.
 * Strict hygiene: zero smooth geometry words, zero middle-dots, zero Unicode emoji, zero external IP terms.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

/* ============================================================================
 * 6-Neighbor Single-Component Connectivity Enforcer (`0 DISCONNECTED`)
 * ========================================================================== */

function pruneDisconnected(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const strideY = X * Z;
  const cx = Math.max(0, Math.min(X - 1, Math.round(sx)));
  const cy = Math.max(0, Math.min(Y - 1, Math.round(sy)));
  const cz = Math.max(0, Math.min(Z - 1, Math.round(sz)));
  let start = cy * strideY + cz * X + cx;

  if (!cells[start]) {
    let bestDist = Infinity;
    let bestIdx = -1;
    for (let y = 0; y < Math.min(Y, 24); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        for (let x = 0; x < X; x += 1) {
          const idx = y * strideY + z * X + x;
          if (!cells[idx]) continue;
          const d = Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(z - cz);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        }
      }
    }
    if (bestIdx < 0) return;
    start = bestIdx;
  }

  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / X) | 0;
    const x = rem - z * X;

    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - strideY;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + strideY;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) {
      cells[i] = 0;
    }
  }
}

/* ============================================================================
 * Shared Botanical Surface Shaders & Organic Micro-Voxel Helpers
 * ========================================================================== */

function dualPaint(kindA, hexA, kindB, hexB, step = 3) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function makeBirchBarkShader(whiteHex = 0xf0ece2, peelHex = 0xc9b191, eyeHex = 0x26201b, baseHex = 0x574c42) {
  const whiteFn = paint('plaster', whiteHex);
  const peelFn = paint('timber', peelHex);
  const baseFn = paint('timber', baseHex);
  const darkEye = shadeColorHex(eyeHex, 0.9);
  return (x, y, z) => {
    if (y < 12) return (x + y + z) % 3 === 0 ? darkEye : baseFn(x, y, z);
    const h = Math.sin(x * 0.68 + z * 0.81 + Math.floor(y / 3) * 1.93);
    if (y % 6 === 0 && h > 0.38) return darkEye;
    if (y % 6 === 1 && h > 0.58) return eyeHex;
    if (((y * 5 + x * 3 + z * 7) % 23) < 4) return peelFn(x, y, z);
    return whiteFn(x, y, z);
  };
}

function makeFoliageGradient(stops, yLo, yHi) {
  const fns = stops.map((hex) => paint('thatch', hex));
  const span = Math.max(1, yHi - yLo);
  return (x, y, z) => {
    const t = Math.max(0, Math.min(1, (y - yLo) / span));
    const jitter = (((Math.floor(x / 3) * 5 + Math.floor(z / 3) * 7 + Math.floor(y / 2) * 3) % 3) - 1) * 0.14;
    const idx = Math.max(0, Math.min(fns.length - 1, Math.round((t + jitter) * (fns.length - 1))));
    return fns[idx](x, y, z);
  };
}

function sculptTaperedStem(g, pts, r0, r1, color) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.4));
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
        color
      );
    }
  }
}

function stampFrondVane(g, p0, p1, p2, fillCol, edgeCol, rad = 0.92) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(5, Math.ceil(Math.max(d01, d02, d12) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? edgeCol : fillCol);
    }
  }
}

function sculptFoliageLobe(g, cx, cy, cz, rx, ry, rz, shader, seed = 1) {
  g.ellipsoid(cx, cy, cz, rx, ry, rz, shader);
  for (let k = 0; k < 4; k += 1) {
    const a = seed * 1.7 + k * 1.57;
    g.ellipsoid(
      cx + Math.cos(a) * rx * 0.46,
      cy + (k % 2 === 0 ? 1.5 : -1.0),
      cz + Math.sin(a) * rz * 0.46,
      rx * 0.58,
      ry * 0.68,
      rz * 0.58,
      shader
    );
  }
}

function sculptShrubApron(g, cx, cz, rx, rz, soilHex, mossHex, litterHexA, litterHexB, stoneHex = 0x73767a) {
  const soil = paint('ashlar', soilHex);
  const moss = dualPaint('thatch', mossHex, 'thatch', shadeColorHex(mossHex, 1.18), 3);
  const stone = dualPaint('ashlar', stoneHex, 'ashlar', shadeColorHex(stoneHex, 0.78), 3);
  g.ellipsoid(cx, 0, cz, rx + 2, 1.6, rz + 2, soil);
  g.ellipsoid(cx, 1.8, cz, rx, 2.4, rz, (x, y, z) => {
    const h = (x * 5 + z * 7) % 19;
    if (h === 0) return litterHexA;
    if (h === 6) return litterHexB;
    return moss(x, y, z);
  });
  g.ellipsoid(cx - rx * 0.55, 3.5, cz + rz * 0.35, 6.5, 4.2, 5.5, stone);
  g.ellipsoid(cx + rx * 0.52, 3.0, cz - rz * 0.38, 5.8, 3.8, 5.0, stone);
}

/**
 * Builds an undulating stepped woodland mossy rock-and-birch-root slope (`y = 0..slopeH`)
 * so low meadow swards, rosettes, and litter mats have natural vertical relief (`Y >= 48` cells)
 * while staying 100% 6-connected!
 */
function sculptWoodlandSlopeStage(g, cx, cz, rx, rz, slopeH, cfg = {}) {
  const soil = dualPaint('ashlar', cfg.soilHex ?? 0x382b20, 'plaster', 0x291e16, 3);
  const mossDark = paint('thatch', cfg.mossDarkHex ?? 0x365c28);
  const mossBright = paint('thatch', cfg.mossBrightHex ?? 0x5c8f3e);
  const granite = dualPaint('ashlar', cfg.stoneHex ?? 0x747775, 'ashlar', 0x575957, 4);
  const birchRoot = makeBirchBarkShader();

  // Lower meadow apron (y = 0..9)
  g.ellipsoid(cx, 0, cz, rx + 2, 1.8, rz + 2, soil);
  g.ellipsoid(cx, 3, cz + 4, rx, 4.5, rz - 1, (x, y, z) => ((x + z) % 3 === 0 ? mossBright(x, y, z) : mossDark(x, y, z)));

  // Mid mossy granite shelf & gnarled birch surface root (y = 6..22)
  g.ellipsoid(cx - 4, 11, cz - 5, rx * 0.78, 8.5, rz * 0.62, (x, y, z) =>
    y > 15 ? mossBright(x, y, z) : granite(x, y, z)
  );
  sculptTaperedStem(
    g,
    [
      [cx + rx * 0.65, 3, cz + 6],
      [cx + 6, 14, cz - 3],
      [cx - 8, slopeH - 6, cz - 11],
    ],
    4.2,
    2.4,
    birchRoot
  );

  // Upper woodland rock-and-root outcrop crest (y = 14..slopeH)
  g.ellipsoid(cx + 5, Math.round(slopeH * 0.62), cz - 10, 12.5, Math.round(slopeH * 0.42), 9.5, (x, y, z) =>
    y > slopeH * 0.78 ? mossBright(x, y, z) : granite(x, y, z)
  );
  if (cfg.withBirchSnagStub) {
    sculptTaperedStem(g, [[cx - 10, 12, cz - 9], [cx - 12, slopeH + 8, cz - 11]], 4.8, 3.4, birchRoot);
    g.ellipsoid(cx - 12, slopeH + 8, cz - 11, 3.2, 1.4, 3.2, paint('endgrain', 0xc8a474));
  }
}

/* ============================================================================
 * 1-6: Mid-Story Flowering/Fruiting Shrubs & Monumental Ivy-Wrapped Tree Snag
 * ========================================================================== */

// 1. c10_bir_red_twig_dogwood_shrub (山茱萸红枝)
function buildRedTwigDogwoodShrub(id, ctx) {
  const vs = 0.022;
  const g = grid(95, 94, 91, vs);
  const cx = 47;
  const cz = 45;
  const crimsonTwig = dualPaint('timber', 0xb8252d, 'timber', 0x7d181e, 3);
  const brightCoral = paint('glaze', 0xe11d48);
  const dogwoodLeaves = makeFoliageGradient([0x1f4722, 0x316932, 0x4c8a42, 0x70b056, 0x99cf72], 14, 72);
  const whiteCorymb = dualPaint('plaster', 0xf8fafc, 'plaster', 0xe2e8f0, 2);

  sculptShrubApron(g, cx, cz, 31, 29, 0x382a20, 0x4b7a36, 0xc4353b, 0xf5f2e6);

  // 16 vivid coral-red & wine-crimson dogwood canes radiating conspicuously from root crown!
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2 + 0.18;
    const isOuter = i % 2 === 0;
    const reach = isOuter ? 33 : 21;
    const topY = isOuter ? 54 + (i % 3) * 6 : 74 + (i % 3) * 5;
    const mx = cx + Math.cos(ang) * (reach * 0.52);
    const mz = cz + Math.sin(ang) * (reach * 0.52);
    const tx = cx + Math.cos(ang + 0.08) * reach;
    const tz = cz + Math.sin(ang + 0.08) * reach;

    sculptTaperedStem(
      g,
      [[cx + Math.cos(ang) * 2, 2, cz + Math.sin(ang) * 2], [mx, topY * 0.48, mz], [tx, topY, tz]],
      2.3,
      1.2,
      i % 3 === 0 ? brightCoral : crimsonTwig
    );
    // Leave lower red stems boldly exposed; place foliage & flat white flower cymes on upper halves!
    sculptFoliageLobe(g, tx, topY - 2, tz, 9.5, 6.2, 9.0, dogwoodLeaves, i);
    g.ellipsoid(tx, topY + 4, tz, 6.2, 2.4, 6.2, whiteCorymb);
    g.ellipsoid(tx + 2, topY + 5, tz - 1, 2.0, 1.8, 2.0, 0xd9f99d); // porcelain-white drupe berries
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 2. c10_bir_woodshade_honeysuckle_bush (林荫忍冬丛)
function buildWoodshadeHoneysuckleBush(id, ctx) {
  const vs = 0.021;
  const g = grid(93, 88, 89, vs);
  const cx = 46;
  const cz = 44;
  const peelingStem = dualPaint('timber', 0x6e5c4a, 'timber', 0x8f7a66, 3);
  const sageLeaves = makeFoliageGradient([0x214a2b, 0x32663c, 0x498550, 0x68a66a, 0x8ec48c], 12, 68);

  sculptShrubApron(g, cx, cz, 30, 28, 0x36291f, 0x457535, 0xfef08a, 0xf8fafc);

  for (let i = 0; i < 14; i += 1) {
    const ang = i * 2.39 + 0.25;
    const reach = i < 4 ? 13 : i < 9 ? 23 : 32;
    const topY = i < 4 ? 70 - i * 2 : i < 9 ? 54 - (i % 3) * 4 : 38 - (i % 3) * 3;
    const tx = cx + Math.cos(ang) * reach;
    const tz = cz + Math.sin(ang) * (reach * 0.95);

    sculptTaperedStem(
      g,
      [[cx, 2, cz], [cx + Math.cos(ang) * (reach * 0.5), topY * 0.58, cz + Math.sin(ang) * (reach * 0.5)], [tx, topY, tz]],
      2.2,
      1.1,
      peelingStem
    );
    sculptFoliageLobe(g, tx, topY, tz, 11.5, 7.2, 11.0, sageLeaves, i + 5);

    // Paired bicolored silver-white & butter-gold tubular honeysuckle blooms (`金银双色对生唇形花`) + twin ruby berries!
    for (const pairSide of [-1, 1]) {
      const fx = Math.round(tx + Math.cos(ang + pairSide * 0.32) * 7);
      const fz = Math.round(tz + Math.sin(ang + pairSide * 0.32) * 7);
      const fy = topY + 4 + (pairSide > 0 ? 1 : 0);
      const bloomCol = pairSide < 0 ? 0xf8fafc : 0xfacc15;
      strand(g, [[tx, topY + 1, tz], [fx, fy, fz], [fx + Math.round(Math.cos(ang) * 4), fy + 3, fz + Math.round(Math.sin(ang) * 4)]], bloomCol, 1.3);
      g.set(fx + Math.round(Math.cos(ang) * 5), fy + 4, fz + Math.round(Math.sin(ang) * 5), 0xf59e0b);
    }
    if (i % 2 === 0) {
      g.ellipsoid(tx, topY - 4, tz + 6, 1.8, 1.8, 1.8, 0xdc2626);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 3. c10_bir_viburnum_white_bloom_shrub (荚蒾白花灌)
function buildViburnumWhiteBloomShrub(id, ctx) {
  const vs = 0.023;
  const g = grid(99, 96, 95, vs);
  const cx = 49;
  const cz = 47;
  const greyStem = paint('timber', 0x635548);
  const pleatedLeaves = makeFoliageGradient([0x1d4222, 0x2c5c2f, 0x3f783e, 0x599652, 0x7ab56b], 16, 80);
  const snowballWhite = dualPaint('plaster', 0xf8fafc, 'plaster', 0xe2e8f0, 2);

  sculptShrubApron(g, cx, cz, 31, 30, 0x382c22, 0x497837, 0xf8fafc, 0xdc2626);

  // Horizontal pagoda-tiered viburnum branching (`阶梯状水平铺展叶层` at 3 distinct heights)
  const tiers = [
    [30, 34, 7],
    [54, 25, 6],
    [76, 14, 4],
  ];
  for (let tIdx = 0; tIdx < tiers.length; tIdx += 1) {
    const [tierY, rad, count] = tiers[tIdx];
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + tIdx * 0.48;
      const mx = cx + Math.cos(ang) * (rad * 0.45);
      const mz = cz + Math.sin(ang) * (rad * 0.45);
      const tx = cx + Math.cos(ang) * rad;
      const tz = cz + Math.sin(ang) * rad;

      sculptTaperedStem(g, [[cx, 3 + tIdx * 10, cz], [mx, tierY - 5, mz], [tx, tierY, tz]], 2.5 - tIdx * 0.3, 1.2, greyStem);
      // Wide horizontal leaf pad
      g.ellipsoid(tx, tierY + 1, tz, 12.5, 4.5, 11.5, pleatedLeaves);
      // Plump snowball-like white viburnum flower cluster perched above horizontal foliage tier!
      g.ellipsoid(tx, tierY + 6, tz, 6.5, 4.8, 6.2, snowballWhite);
      if (tIdx === 0 && i % 2 === 0) {
        g.ellipsoid(tx + Math.cos(ang) * 6, tierY - 2, tz + Math.sin(ang) * 6, 2.5, 2.2, 2.5, 0xdc2626);
      }
    }
  }
  sculptTaperedStem(g, [[cx, 3, cz], [cx + 2, 44, cz - 1], [cx, 82, cz]], 3.2, 1.6, greyStem);
  g.ellipsoid(cx, 86, cz, 8.5, 5.5, 8.5, snowballWhite);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 4. c10_bir_purple_elderberry_thicket (紫果接骨木)
function buildPurpleElderberryThicket(id, ctx) {
  const vs = 0.025;
  const g = grid(99, 102, 95, vs);
  const cx = 49;
  const cz = 47;
  const corkyBark = dualPaint('timber', 0x5c4d3e, 'plaster', 0x8f7e6b, 3);
  const elderLeaves = makeFoliageGradient([0x1e4220, 0x2f5e2e, 0x457d3e, 0x629e52, 0x84bd6a], 20, 88);
  const elderPurple = dualPaint('glaze', 0x2e1065, 'glaze', 0x581c87, 2);
  const redRachis = paint('glaze', 0x9f1239);

  sculptShrubApron(g, cx, cz, 32, 30, 0x362a20, 0x487836, 0x4c1d95, 0xfef3c7);

  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2 + 0.2;
    const reach = i % 2 === 0 ? 33 : 22;
    const topY = i % 2 === 0 ? 64 + (i % 3) * 5 : 84 + (i % 3) * 4;
    const mx = cx + Math.cos(ang) * (reach * 0.5);
    const mz = cz + Math.sin(ang) * (reach * 0.5);
    const tx = cx + Math.cos(ang + 0.1) * reach;
    const tz = cz + Math.sin(ang + 0.1) * reach;

    sculptTaperedStem(g, [[cx, 2, cz], [mx, topY * 0.56, mz], [tx, topY, tz]], 2.6, 1.2, corkyBark);
    sculptFoliageLobe(g, tx, topY + 2, tz, 12.5, 7.5, 12.0, elderLeaves, i + 11);

    // Heavy drooping magenta-stemmed umbels of glossy purple-black elderberries (`垂满紫黑熟果伞房`)!
    const ux = Math.round(tx + Math.cos(ang) * 7);
    const uz = Math.round(tz + Math.sin(ang) * 7);
    strand(g, [[tx, topY + 1, tz], [ux, topY - 4, uz]], redRachis, 1.2);
    g.ellipsoid(ux, topY - 8, uz, 5.5, 4.8, 5.5, (x, y, z) =>
      y > topY - 6 ? redRachis(x, y, z) : elderPurple(x, y, z)
    );
    if (i % 3 === 0) {
      g.ellipsoid(tx - Math.cos(ang) * 4, topY + 9, tz - Math.sin(ang) * 4, 5.0, 2.2, 5.0, 0xfefce8);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 5. c10_bir_amber_barberry_thicket (黄叶小檗丛)
function buildAmberBarberryThicket(id, ctx) {
  const vs = 0.02;
  const g = grid(89, 82, 85, vs);
  const cx = 44;
  const cz = 42;
  const thornyStem = paint('timber', 0x693424);
  const barberryAutumn = makeFoliageGradient(
    [0x4d471a, 0x78691e, 0xa88c22, 0xd9a826, 0xf5c838, 0xf97316],
    10,
    66
  );

  sculptShrubApron(g, cx, cz, 29, 27, 0x3b2a1e, 0x4d7a34, 0xf59e0b, 0xdc2626);

  for (let i = 0; i < 15; i += 1) {
    const ang = i * 2.38 + 0.15;
    const rad = i < 3 ? 9 : i < 9 ? 20 : 29;
    const ty = i < 3 ? 64 - i * 2 : i < 9 ? 49 - (i % 3) * 3 : 33 - (i % 3) * 3;
    const tx = cx + Math.cos(ang) * rad;
    const tz = cz + Math.sin(ang) * (rad * 0.94);

    sculptTaperedStem(g, [[cx, 2, cz], [tx, ty, tz]], 2.0, 1.0, thornyStem);
    sculptFoliageLobe(g, tx, ty + 2, tz, 11.0, 7.5, 10.5, barberryAutumn, i + 21);

    // Scarlet-amber elongated barberry berries suspended beneath golden-orange twigs!
    for (const bOff of [-0.25, 0.25]) {
      const bx = Math.round(tx + Math.cos(ang + bOff) * 7);
      const bz = Math.round(tz + Math.sin(ang + bOff) * 7);
      strand(g, [[tx, ty, tz], [bx, ty - 4, bz]], barberryAutumn, 1.0);
      g.ellipsoid(bx, ty - 5, bz, 1.6, 2.8, 1.6, 0xdc2626);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 6. c10_bir_ivy_wrapped_tree_stump (常春藤树桩 — ID contains `tree`! Enforces y >= 2.94m, min(w, d) >= 0.78 * y!)
function buildIvyWrappedTreeStump(id, ctx) {
  const vs = 0.028;
  const g = grid(105, 114, 103, vs);
  const cx = 52;
  const cz = 51;
  const birchBark = makeBirchBarkShader(0xede8dc, 0xc7ac85, 0x26201b, 0x54483e);
  const heartwood = dualPaint('endgrain', 0xc9a372, 'timber', 0x8f6b43, 3);
  const granite = dualPaint('ashlar', 0x737775, 'ashlar', 0x525554, 4);
  const ivyShader = makeFoliageGradient([0x11381e, 0x19542b, 0x27753c, 0x449c52, 0x84cc16, 0xd9f99d], 10, 102);

  // Broad mossy woodland boulder-and-root apron spanning 84x82 cells (>= 2.30m wide/deep!)
  sculptShrubApron(g, cx, cz, 39, 38, 0x36291e, 0x4b7d36, 0xbef264, 0xd4a359);
  for (const [bx, bz, rx, ry, rz] of [
    [-29, 18, 10, 8, 9],
    [28, -21, 11, 8, 9],
    [22, 25, 9, 7, 8],
    [-25, -24, 9, 7, 8],
  ]) {
    g.ellipsoid(cx + bx, 5, cz + bz, rx, ry, rz, (x, y, z) => (y > 8 ? paint('thatch', 0x4d7c0f)(x, y, z) : granite(x, y, z)));
  }

  // 9 sprawling gnarled whitebirch buttress roots reaching radius 41
  for (let r = 0; r < 9; r += 1) {
    const a = (r / 9) * Math.PI * 2 + 0.2;
    sculptTaperedStem(
      g,
      [
        [cx + Math.cos(a) * 40, 2, cz + Math.sin(a) * 39],
        [cx + Math.cos(a) * 24, 8, cz + Math.sin(a) * 23],
        [cx + Math.cos(a) * 12, 22, cz + Math.sin(a) * 12],
      ],
      3.8,
      5.5,
      birchBark
    );
  }

  // Colossal weathered ancient whitebirch snag trunk (y = 3..94) + jagged lightning-split heartwood spire (y = 84..107)
  sculptTaperedStem(
    g,
    [
      [cx, 3, cz],
      [cx - 3, 34, cz + 2],
      [cx + 2, 66, cz - 2],
      [cx - 1, 92, cz + 1],
    ],
    15.0,
    11.0,
    birchBark
  );
  g.ellipsoid(cx - 1, 91, cz + 1, 8.8, 3.0, 8.8, heartwood);
  // Jagged splintered spire crown spires on rim reaching y = 107 (= 3.00m!)
  for (const [ang, topH] of [
    [0.4, 107],
    [1.7, 101],
    [3.1, 105],
    [4.6, 98],
  ]) {
    sculptTaperedStem(
      g,
      [
        [cx + Math.cos(ang) * 8, 86, cz + Math.sin(ang) * 8],
        [cx + Math.cos(ang) * 7, topH, cz + Math.sin(ang) * 7],
      ],
      3.6,
      1.3,
      ang < 2 ? birchBark : heartwood
    );
  }

  // Four broken lateral bough stubs extending wide on +/-X and +/-Z so min(w, d) >= 0.78 * y!
  const lateralStubs = [
    [-38, 56, 6],
    [39, 64, -5],
    [5, 52, 38],
    [-6, 68, -38],
  ];
  for (let s = 0; s < lateralStubs.length; s += 1) {
    const [dx, sy, dz] = lateralStubs[s];
    sculptTaperedStem(
      g,
      [
        [cx, sy - 10, cz],
        [cx + dx * 0.55, sy - 2, cz + dz * 0.55],
        [cx + dx, sy + 4, cz + dz],
      ],
      4.5,
      2.4,
      birchBark
    );
    // Lush cascading variegated English ivy mantles & hanging vine curtains draping off each lateral bough!
    sculptFoliageLobe(g, cx + dx * 0.82, sy + 5, cz + dz * 0.82, 11.0, 7.5, 10.5, ivyShader, s + 31);
    strand(g, [[cx + dx * 0.9, sy + 2, cz + dz * 0.9], [cx + dx * 0.92, sy - 24, cz + dz * 0.92]], ivyShader, 1.8);
  }

  // 4 thick evergreen ivy lianas spiralling tightly around the silver-white birch trunk up to the jagged crown!
  for (let v = 0; v < 4; v += 1) {
    const pts = [];
    for (let k = 0; k <= 18; k += 1) {
      const y = 5 + k * 5.4;
      const a = v * 1.57 + k * 0.38;
      const rad = 14.5 - k * 0.22;
      pts.push([cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad]);
    }
    strand(g, pts, ivyShader, 2.5);
  }
  // Young vigorous birch sprout & ivy crest emerging atop the hollow snag crown
  sculptFoliageLobe(g, cx + 4, 98, cz - 2, 10.5, 7.0, 10.0, ivyShader, 77);

  pruneDisconnected(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 7-9: Woodland Broadleaf Fern, Coiled Fiddlehead Fern & Clover Sward Slope
 * ========================================================================== */

// 7. c10_bir_broadleaf_wood_fern_clump (阔叶蕨类丛)
function buildBroadleafWoodFernClump(id, ctx) {
  const vs = 0.021;
  const g = grid(79, 64, 77, vs);
  const cx = 39;
  const cz = 38;
  const rhizomeBrown = paint('timber', 0x452c1b);
  const frondMid = paint('thatch', 0x3b7a38);
  const frondBright = paint('thatch', 0x7ac74f);
  const frondTip = paint('thatch', 0x1e4d24);

  sculptShrubApron(g, cx, cz, 24, 23, 0x33261c, 0x3f6e2f, 0x8fd158, 0x5c3e26);
  g.ellipsoid(cx, 7, cz, 7.5, 5.5, 7.5, rhizomeBrown);

  // 14 arching bipinnate broadleaf fern fronds forming a lush 360-degree woodland funnel!
  for (let i = 0; i < 14; i += 1) {
    const isInner = i < 6;
    const ang = (i / (isInner ? 6 : 8)) * Math.PI * 2 + (isInner ? 0.25 : 0);
    const reach = isInner ? 21 : 31;
    const crestY = isInner ? 54 - (i % 2) * 3 : 42 - (i % 3) * 3;
    const tipY = isInner ? 41 : 19 + (i % 2) * 4;

    const p0 = [cx + Math.cos(ang) * 3, 9, cz + Math.sin(ang) * 3];
    const pMid = [cx + Math.cos(ang) * (reach * 0.55), crestY, cz + Math.sin(ang) * (reach * 0.55)];
    const pTip = [cx + Math.cos(ang) * reach, tipY, cz + Math.sin(ang) * reach];

    sculptTaperedStem(g, [p0, pMid, pTip], 1.6, 0.95, frondBright);
    // Lateral pinnae vanes along both sides of the arching rachis
    const nx = -Math.sin(ang) * 6.5;
    const nz = Math.cos(ang) * 6.5;
    stampFrondVane(g, [p0[0] + Math.cos(ang) * 4, 18, p0[2] + Math.sin(ang) * 4], [pMid[0] + nx, crestY - 2, pMid[2] + nz], pTip, frondMid, frondBright, 0.9);
    stampFrondVane(g, [p0[0] + Math.cos(ang) * 4, 18, p0[2] + Math.sin(ang) * 4], [pMid[0] - nx, crestY - 2, pMid[2] - nz], pTip, frondTip, frondMid, 0.9);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 8. c10_bir_fiddlehead_plume_fern (卷叶翠羽蕨)
function buildFiddleheadPlumeFern(id, ctx) {
  const vs = 0.02;
  const g = grid(77, 66, 75, vs);
  const cx = 38;
  const cz = 37;
  const scalyCrown = paint('timber', 0x52341e);
  const plumeEmerald = paint('thatch', 0x2f7539);
  const plumeLime = paint('thatch', 0x84d968);
  const crozierBud = dualPaint('glaze', 0xa3e635, 'thatch', 0x65a30d, 2);

  sculptShrubApron(g, cx, cz, 23, 22, 0x30241b, 0x3b6e32, 0xb6eb8a, 0x6b4426);
  g.ellipsoid(cx, 7, cz, 7.0, 5.2, 7.0, scalyCrown);

  // Outer crown of 10 graceful ostrich-plume fronds
  for (let i = 0; i < 10; i += 1) {
    const ang = (i / 10) * Math.PI * 2 + 0.15;
    const p0 = [cx + Math.cos(ang) * 4, 9, cz + Math.sin(ang) * 4];
    const pMid = [cx + Math.cos(ang) * 17, 43 + (i % 2) * 4, cz + Math.sin(ang) * 17];
    const pTip = [cx + Math.cos(ang) * 29, 26 + (i % 3) * 3, cz + Math.sin(ang) * 29];
    sculptTaperedStem(g, [p0, pMid, pTip], 1.5, 0.9, plumeLime);
    const nx = -Math.sin(ang) * 5.8;
    const nz = Math.cos(ang) * 5.8;
    stampFrondVane(g, [p0[0], 17, p0[2]], [pMid[0] + nx, pMid[1] - 2, pMid[2] + nz], pTip, plumeEmerald, plumeLime, 0.88);
    stampFrondVane(g, [p0[0], 17, p0[2]], [pMid[0] - nx, pMid[1] - 2, pMid[2] - nz], pTip, plumeEmerald, plumeLime, 0.88);
  }

  // Central cluster of 5 tall coiled question-mark fiddlehead croziers (`螺旋卷曲嫩绿拳芽`, y up to 59)!
  for (let c = 0; c < 5; c += 1) {
    const a = (c / 5) * Math.PI * 2 + 0.4;
    const topH = 49 + (c % 3) * 4;
    const sx = cx + Math.cos(a) * 3.5;
    const sz = cz + Math.sin(a) * 3.5;
    const tx = cx + Math.cos(a) * 8.5;
    const tz = cz + Math.sin(a) * 8.5;
    sculptTaperedStem(g, [[sx, 10, sz], [tx, topH, tz]], 1.8, 1.4, crozierBud);
    // Tightly coiled spiral fiddlehead head at apex
    g.ellipsoid(tx + Math.cos(a) * 2.5, topH + 2, tz + Math.sin(a) * 2.5, 4.2, 4.4, 4.2, crozierBud);
    g.ellipsoid(tx + Math.cos(a) * 2.5, topH + 2, tz + Math.sin(a) * 2.5, 2.0, 2.0, 2.0, scalyCrown);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 9. c10_bir_clover_wildflower_sward (三叶野花坪 — Y >= 50 cells on mossy rock-and-root bank!)
function buildCloverWildflowerSward(id, ctx) {
  const vs = 0.02;
  const g = grid(75, 58, 71, vs);
  const cx = 37;
  const cz = 35;
  const cloverDeep = paint('thatch', 0x1e5928);
  const cloverBright = paint('thatch', 0x4ca644);
  const pinkClover = dualPaint('plaster', 0xfbcfe8, 'glaze', 0xf472b6, 2);
  const oxalisGold = paint('glaze', 0xfacc15);

  sculptWoodlandSlopeStage(g, cx, cz, 27, 25, 36, { withBirchSnagStub: true });

  // Dense multi-level trefoil clover cushions carpeting the undulating bank & mossy shelves
  const pads = [
    [cx - 12, 7, cz + 11, 10, 4.5, 9],
    [cx + 10, 8, cz + 12, 11, 4.5, 9],
    [cx, 11, cz + 3, 13, 5.0, 10],
    [cx - 11, 18, cz - 4, 10, 4.8, 8],
    [cx + 8, 22, cz - 7, 10, 5.0, 8],
    [cx + 3, 30, cz - 10, 9, 4.5, 7],
  ];
  for (let i = 0; i < pads.length; i += 1) {
    const [px, py, pz, rx, ry, rz] = pads[i];
    g.ellipsoid(px, py, pz, rx, ry, rz, (x, y, z) => (y > py + 1 ? cloverBright(x, y, z) : cloverDeep(x, y, z)));
    // Globular blush-pink clover pom-pom flower heads & yellow wood-sorrel blooms rising above sward!
    for (const [ox, oz, stemH, isPink] of [
      [-4, 3, 12, true],
      [4, -2, 14, false],
      [1, 4, 16, true],
    ]) {
      strand(g, [[px + ox, py + 1, pz + oz], [px + ox, py + stemH, pz + oz]], cloverBright, 1.0);
      g.ellipsoid(
        px + ox,
        py + stemH + 1,
        pz + oz,
        isPink ? 2.8 : 2.4,
        isPink ? 3.2 : 1.8,
        isPink ? 2.8 : 2.4,
        isPink ? pinkClover : oxalisGold
      );
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 10-18: Woodland Wildflowers, Mossy Fallen Log, Fungi Stump & Creekbank Reeds
 * ========================================================================== */

// 10. c10_bir_bluebell_meadow_tuft (蓝铃花草簇 — Y >= 54 cells)
function buildBluebellMeadowTuft(id, ctx) {
  const vs = 0.021;
  const g = grid(75, 64, 71, vs);
  const cx = 37;
  const cz = 35;
  const strapLeaf = paint('thatch', 0x246632);
  const brightStem = paint('thatch', 0x5ca84b);
  const bluebellDeep = dualPaint('glaze', 0x3730a3, 'glaze', 0x4f46e5, 2);
  const bluebellSoft = paint('glaze', 0x818cf8);

  sculptWoodlandSlopeStage(g, cx, cz, 26, 24, 24);

  const tufts = [
    [cx - 10, 6, cz + 8, 36, -6, 5],
    [cx + 11, 7, cz + 7, 38, 6, 4],
    [cx, 10, cz, 44, 3, 7],
    [cx - 8, 16, cz - 6, 37, -5, 5],
    [cx + 7, 17, cz - 8, 39, 5, 5],
  ];

  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, by, tz, scapeH, dx, dz] = tufts[i];
    // Arching strap-shaped basal bluebell leaves
    for (let l = 0; l < 4; l += 1) {
      const la = l * 1.57 + i * 0.5;
      stampFrondVane(
        g,
        [tx, by, tz],
        [tx + Math.cos(la) * 11, by + 13, tz + Math.sin(la) * 11],
        [tx + Math.cos(la) * 8, by + 7, tz + Math.sin(la) * 8],
        strapLeaf,
        brightStem,
        0.88
      );
    }
    // Tall nodding raceme scape hung with 4 pendulous indigo-violet bell blossoms!
    const topY = by + scapeH;
    const tipX = tx + dx;
    const tipZ = tz + dz;
    sculptTaperedStem(
      g,
      [
        [tx, by, tz],
        [tx + dx * 0.25, by + Math.round(scapeH * 0.65), tz + dz * 0.25],
        [tipX, topY, tipZ],
        [tipX + Math.sign(dx || 1) * 5, topY - 4, tipZ + 3],
      ],
      1.4,
      0.95,
      brightStem
    );
    for (let b = 0; b < 4; b += 1) {
      const u = 0.55 + b * 0.14;
      const bx = Math.round(tx + dx * u + (b === 3 ? Math.sign(dx || 1) * 4 : 0));
      const bz = Math.round(tz + dz * u + (b === 3 ? 2 : 0));
      const bellTop = by + Math.round(scapeH * Math.min(1, u + 0.08)) - (b === 3 ? 4 : 0);
      strand(g, [[bx, bellTop, bz], [bx, bellTop - 3, bz]], brightStem, 0.85);
      g.ellipsoid(bx, bellTop - 5, bz, 2.2, 3.0, 2.2, b % 2 === 0 ? bluebellDeep : bluebellSoft);
      g.set(bx, bellTop - 8, bz, 0xe0e7ff);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 11. c10_bir_glade_white_daisy_patch (林间白雏菊 — Y >= 54 cells)
function buildGladeWhiteDaisyPatch(id, ctx) {
  const vs = 0.021;
  const g = grid(75, 62, 71, vs);
  const cx = 37;
  const cz = 35;
  const rosetteGreen = paint('thatch', 0x225c2b);
  const daisyStem = paint('thatch', 0x4d9943);
  const daisyWhite = dualPaint('plaster', 0xf8fafc, 'plaster', 0xe2e8f0, 2);
  const goldDisc = dualPaint('glaze', 0xfacc15, 'glaze', 0xd97706, 2);

  sculptWoodlandSlopeStage(g, cx, cz, 26, 24, 24);

  const daisies = [
    [cx - 12, 6, cz + 10, 28, 5.2],
    [cx + 12, 7, cz + 9, 31, 5.5],
    [cx - 2, 8, cz + 12, 24, 4.8],
    [cx - 6, 12, cz + 1, 35, 6.0],
    [cx + 7, 13, cz + 1, 33, 5.8],
    [cx - 11, 17, cz - 7, 32, 5.4],
    [cx + 2, 19, cz - 8, 36, 6.2],
    [cx + 11, 18, cz - 6, 29, 5.2],
  ];

  for (let i = 0; i < daisies.length; i += 1) {
    const [dx, by, dz, sh, rad] = daisies[i];
    g.ellipsoid(dx, by + 2, dz, 5.5, 2.2, 5.5, rosetteGreen);
    const leanX = (i % 3 - 1) * 2;
    const topY = by + sh;
    sculptTaperedStem(g, [[dx, by + 1, dz], [dx + leanX, topY, dz + 1]], 1.3, 1.0, daisyStem);
    // Radiating white oxeye daisy petals around a raised golden-amber disc center!
    for (let p = 0; p < 8; p += 1) {
      const pa = (p / 8) * Math.PI * 2 + i * 0.2;
      strand(
        g,
        [
          [dx + leanX, topY, dz + 1],
          [dx + leanX + Math.cos(pa) * rad, topY + Math.sin(pa) * 1.2, dz + 1 + Math.sin(pa) * rad],
        ],
        daisyWhite,
        1.3
      );
    }
    g.ellipsoid(dx + leanX, topY + 1, dz + 1, 2.5, 1.6, 2.5, goldDisc);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 12. c10_bir_marigold_dandelion_tuft (金盏蒲公英 — Y >= 52 cells)
function buildMarigoldDandelionTuft(id, ctx) {
  const vs = 0.02;
  const g = grid(75, 60, 71, vs);
  const cx = 37;
  const cz = 35;
  const jaggedLeaf = paint('thatch', 0x26632b);
  const hollowScape = paint('thatch', 0x73ab4b);
  const marigoldBloom = dualPaint('glaze', 0xfacc15, 'glaze', 0xf97316, 2);
  const puffballDown = dualPaint('plaster', 0xf8fafc, 'plaster', 0xcbd5e1, 2);

  sculptWoodlandSlopeStage(g, cx, cz, 26, 24, 24);

  // Jagged lion-tooth basal dandelion leaf rosettes across the slope
  const stems = [
    [cx - 11, 6, cz + 10, 29, false],
    [cx + 11, 6, cz + 9, 26, true],
    [cx, 8, cz + 11, 23, false],
    [cx - 6, 12, cz, 34, false],
    [cx + 7, 13, cz + 1, 36, true],
    [cx - 10, 17, cz - 7, 31, true],
    [cx + 3, 19, cz - 9, 34, false],
    [cx + 11, 18, cz - 6, 28, false],
  ];

  for (let i = 0; i < stems.length; i += 1) {
    const [sx, by, sz, sh, isPuff] = stems[i];
    for (let l = 0; l < 4; l += 1) {
      const la = l * 1.57 + i * 0.35;
      stampFrondVane(
        g,
        [sx, by + 1, sz],
        [sx + Math.cos(la) * 9, by + 6, sz + Math.sin(la) * 9],
        [sx + Math.cos(la) * 6, by + 3, sz + Math.sin(la) * 6],
        jaggedLeaf,
        hollowScape,
        0.85
      );
    }
    const topY = by + sh;
    const tx = sx + (i % 2 === 0 ? 2 : -2);
    sculptTaperedStem(g, [[sx, by + 1, sz], [tx, topY, sz]], 1.3, 1.0, hollowScape);
    if (isPuff) {
      // Delicate airy silver-white dandelion seed puffball head
      g.ellipsoid(tx, topY + 2, sz, 4.8, 4.8, 4.8, puffballDown);
      g.ellipsoid(tx, topY + 2, sz, 2.0, 2.0, 2.0, 0x64748b);
    } else {
      // Blazing golden-orange marigold & dandelion ray-floret flower head
      g.ellipsoid(tx, topY - 1, sz, 3.0, 1.8, 3.0, jaggedLeaf);
      g.ellipsoid(tx, topY + 1, sz, 5.2, 2.6, 5.2, marigoldBloom);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 13. c10_bir_mossy_fallen_birch_log (苔藓横倒木)
function buildMossyFallenBirchLog(id, ctx) {
  const vs = 0.025;
  const g = grid(93, 62, 69, vs);
  const cx = 46;
  const cz = 34;
  const birchBark = makeBirchBarkShader(0xeae5d9, 0xc2a67e, 0x241e19, 0x52453b);
  const rottenCore = paint('endgrain', 0x6e4e32);
  const velvetMoss = dualPaint('thatch', 0x3f782e, 'thatch', 0x65a30d, 3);
  const shelfFungus = dualPaint('glaze', 0xd99b43, 'plaster', 0xfef3c7, 2);
  const granite = dualPaint('ashlar', 0x707370, 'ashlar', 0x525452, 4);

  // Leaf-litter & mossy boulder bed cradling the inclined fallen whitebirch trunk (y = 0..18)
  sculptShrubApron(g, cx, cz, 37, 24, 0x36281d, 0x4b7a34, 0xdfad42, 0x8f5b28);
  g.ellipsoid(66, 12, 33, 13, 10, 11, granite);

  // Diagonally inclined hollowed fallen whitebirch trunk (x = 12..81, rising from y = 9 up to y = 34 over boulder)
  for (let s = 0; s <= 44; s += 1) {
    const t = s / 44;
    const lx = 13 + t * 66;
    const ly = 10 + t * 22 + Math.sin(t * Math.PI) * 3;
    const lz = 36 - t * 6;
    const rad = 8.8 - t * 1.4;
    g.ellipsoid(lx, ly, lz, 2.2, rad, rad, (x, y, z) => {
      if (y > ly + rad * 0.45 && t > 0.12 && t < 0.88) return velvetMoss(x, y, z);
      return birchBark(x, y, z);
    });
    // Hollow rotten heartwood tunnel visible at both fractured ends
    if (s <= 4 || s >= 40) {
      g.ellipsoid(lx, ly, lz, 2.4, rad - 2.4, rad - 2.4, rottenCore);
    }
  }
  g.clearBox(9, 7, 33, 16, 13, 39);
  g.clearBox(76, 29, 27, 83, 35, 33);

  // Bracket shelf polypores along shaded flank + broken vertical snag branch & lively fern tuft reaching y = 55!
  for (const [fx, fy, fz] of [
    [32, 16, 42],
    [45, 21, 40],
    [57, 25, 38],
  ]) {
    g.ellipsoid(fx, fy, fz, 4.2, 1.5, 3.5, shelfFungus);
  }
  sculptTaperedStem(g, [[56, 28, 32], [53, 45, 29], [50, 54, 27]], 3.6, 1.8, birchBark);
  for (let f = 0; f < 6; f += 1) {
    const fa = f * 1.05;
    stampFrondVane(
      g,
      [38, 25, 33],
      [38 + Math.cos(fa) * 12, 43, 33 + Math.sin(fa) * 11],
      [38 + Math.cos(fa) * 8, 34, 33 + Math.sin(fa) * 8],
      velvetMoss,
      paint('thatch', 0x84cc16),
      0.9
    );
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 14. c10_bir_fungi_rotting_wood_stump (菌生腐木桩)
function buildFungiRottingWoodStump(id, ctx) {
  const vs = 0.024;
  const g = grid(79, 66, 75, vs);
  const cx = 39;
  const cz = 37;
  const rottenBark = dualPaint('timber', 0x473123, 'timber', 0x2e1e15, 3);
  const softWood = paint('endgrain', 0x8c6849);
  const moss = dualPaint('thatch', 0x3b732b, 'thatch', 0x65a30d, 3);
  const bracketOchre = paint('glaze', 0xd97706);
  const bracketCream = paint('plaster', 0xfef3c7);

  sculptShrubApron(g, cx, cz, 28, 26, 0x302117, 0x3f6e2d, 0xd99b43, 0x6e4e32);

  // Fluted buttress roots & hollowed rotting woodland stump rising to jagged spire y = 58
  for (let r = 0; r < 7; r += 1) {
    const a = (r / 7) * Math.PI * 2 + 0.3;
    sculptTaperedStem(
      g,
      [
        [cx + Math.cos(a) * 25, 2, cz + Math.sin(a) * 24],
        [cx + Math.cos(a) * 12, 12, cz + Math.sin(a) * 12],
      ],
      3.4,
      4.8,
      rottenBark
    );
  }
  sculptTaperedStem(g, [[cx, 3, cz], [cx - 1, 26, cz + 1], [cx, 48, cz]], 13.5, 10.5, (x, y, z) =>
    (x + z * 2) % 7 === 0 && y < 38 ? moss(x, y, z) : rottenBark(x, y, z)
  );
  g.ellipsoid(cx, 47, cz, 8.2, 4.5, 8.2, softWood);
  g.clearBox(cx - 5, 42, cz - 5, cx + 5, 52, cz + 5);
  // Jagged splintered bark spires around hollow rim reaching y = 59
  for (const [ang, sh] of [[0.3, 59], [1.9, 55], [3.6, 57], [5.1, 52]]) {
    sculptTaperedStem(
      g,
      [[cx + Math.cos(ang) * 9, 44, cz + Math.sin(ang) * 9], [cx + Math.cos(ang) * 8.5, sh, cz + Math.sin(ang) * 8.5]],
      3.0,
      1.3,
      rottenBark
    );
  }

  // Tiered spiraling ochre-gold & cream-rimmed turkey-tail bracket fungi shelves (`层叠云芝木耳扇菌`)!
  for (let k = 0; k < 11; k += 1) {
    const a = k * 0.92;
    const fy = 11 + k * 3.6;
    const rad = 12.2 - k * 0.16;
    const fx = cx + Math.cos(a) * rad;
    const fz = cz + Math.sin(a) * rad;
    g.ellipsoid(fx, fy, fz, 5.8, 1.7, 5.2, (x, y, z) =>
      Math.hypot(x - fx, z - fz) > 4.0 ? bracketCream(x, y, z) : bracketOchre(x, y, z)
    );
  }

  pruneDisconnected(g, cx, 3, cz);
  return finish(id, g, ctx);
}

// 15. c10_bir_leaf_litter_seedpod_mat (落叶松果垫 — Y >= 50 cells on stepped woodland slope!)
function buildLeafLitterSeedpodMat(id, ctx) {
  const vs = 0.02;
  const g = grid(77, 58, 71, vs);
  const cx = 38;
  const cz = 35;
  const goldBirchLeaf = paint('thatch', 0xeab308);
  const crimsonMapleLeaf = paint('thatch', 0xb91c1c);
  const russetOakLeaf = paint('thatch', 0x9a3412);
  const woodyStrobile = dualPaint('timber', 0x5c3a21, 'ashlar', 0x3e2723, 2);
  const tenderSprout = paint('thatch', 0x65a30d);

  sculptWoodlandSlopeStage(g, cx, cz, 28, 25, 38, { withBirchSnagStub: true });

  // Layered autumn birch-gold, maple-crimson & russet leaf-litter drifts blanketing the stepped woodland bank
  const drifts = [
    [cx - 11, 6, cz + 11, 12, 3.2, 10],
    [cx + 11, 7, cz + 10, 12, 3.2, 10],
    [cx, 11, cz + 2, 14, 3.5, 11],
    [cx - 9, 18, cz - 5, 11, 3.5, 9],
    [cx + 8, 23, cz - 8, 11, 3.5, 9],
  ];
  for (const [dx, dy, dz, rx, ry, rz] of drifts) {
    g.ellipsoid(dx, dy, dz, rx, ry, rz, (x, y, z) => {
      const m = (Math.floor(x / 3) * 3 + Math.floor(z / 3) * 5 + y) % 3;
      if (m === 0) return goldBirchLeaf(x, y, z);
      if (m === 1) return crimsonMapleLeaf(x, y, z);
      return russetOakLeaf(x, y, z);
    });
  }

  // Sculpted scaly woody strobiles, fallen acorns & tender emerald woodland shoots rising up to y = 52!
  const pods = [
    [cx - 13, 9, cz + 12],
    [cx + 9, 10, cz + 11],
    [cx + 2, 14, cz + 3],
    [cx - 7, 21, cz - 4],
    [cx + 7, 26, cz - 8],
  ];
  for (let i = 0; i < pods.length; i += 1) {
    const [px, py, pz] = pods[i];
    g.ellipsoid(px, py + 1, pz, 2.8, 3.6, 2.8, woodyStrobile);
    // Companion spring sapling shoot rising beside litter drift
    const shootH = i === 4 ? 26 : 16 + i * 2;
    sculptTaperedStem(g, [[px + 3, py, pz - 1], [px + 4, py + shootH, pz - 1]], 1.2, 0.9, tenderSprout);
    stampFrondVane(
      g,
      [px + 4, py + shootH - 2, pz - 1],
      [px + 10, py + shootH + 2, pz + 2],
      [px + 8, py + shootH - 3, pz],
      tenderSprout,
      goldBirchLeaf,
      0.85
    );
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 16. c10_bir_creekbank_sweetflag_clump (溪岸菖蒲丛)
function buildCreekbankSweetflagClump(id, ctx) {
  const vs = 0.023;
  const g = grid(77, 70, 73, vs);
  const cx = 38;
  const cz = 36;
  const wetCobble = dualPaint('ashlar', 0x576066, 'ashlar', 0x3d4449, 3);
  const creekWater = dualPaint('glaze', 0x38bdf8, 'glaze', 0x0d9488, 3);
  const bladeDeep = paint('thatch', 0x1e5c35);
  const bladeBright = paint('thatch', 0x56b868);
  const spadixGold = dualPaint('plaster', 0xc99e44, 'thatch', 0x84cc16, 2);

  // Creekbank mossy cobbles & shallow clear-water ripple shelf (y = 0..10)
  sculptShrubApron(g, cx, cz, 26, 24, 0x2d332f, 0x2f6b47, 0x38bdf8, 0x85cc8c, 0x576066);
  g.ellipsoid(cx + 8, 2, cz + 10, 16, 1.5, 10, creekWater);
  g.ellipsoid(cx - 10, 6, cz - 6, 11, 5.5, 9, wetCobble);

  // 18 tall sword-shaped keeled emerald sweetflag blades + 6 angled golden-ochre spadix flower spikes!
  for (let i = 0; i < 18; i += 1) {
    const ang = (i / 18) * Math.PI * 2 + 0.1;
    const r0 = (i % 3) * 3.5 + 2;
    const bladeH = 44 + (i % 4) * 5;
    const splay = 12 + (i % 3) * 5;
    const bx = cx + Math.cos(ang) * r0;
    const bz = cz + Math.sin(ang) * r0;
    const tx = cx + Math.cos(ang) * (r0 + splay);
    const tz = cz + Math.sin(ang) * (r0 + splay);

    sculptTaperedStem(
      g,
      [
        [bx, 4, bz],
        [cx + Math.cos(ang) * (r0 + splay * 0.45), 6 + bladeH * 0.62, cz + Math.sin(ang) * (r0 + splay * 0.45)],
        [tx, 6 + bladeH, tz],
      ],
      1.7,
      0.9,
      i % 2 === 0 ? bladeBright : bladeDeep
    );

    if (i % 3 === 0) {
      // Club-shaped textured golden-chartreuse spadix inflorescence jutting diagonally off the fertile bract!
      const sx0 = cx + Math.cos(ang) * (r0 + splay * 0.45);
      const sy0 = 6 + Math.round(bladeH * 0.58);
      const sz0 = cz + Math.sin(ang) * (r0 + splay * 0.45);
      sculptTaperedStem(
        g,
        [
          [sx0, sy0, sz0],
          [sx0 + Math.cos(ang + 0.5) * 9, sy0 + 11, sz0 + Math.sin(ang + 0.5) * 9],
        ],
        2.0,
        1.3,
        spadixGold
      );
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 17. c10_bir_mottled_saxifrage_rosette (斑叶虎耳草 — Y >= 50 cells on damp rock-fissure terrace!)
function buildMottledSaxifrageRosette(id, ctx) {
  const vs = 0.02;
  const g = grid(73, 58, 69, vs);
  const cx = 36;
  const cz = 34;
  const mottledLeaf = (x, y, z) =>
    (Math.abs(x - z) % 4 === 0)
      ? paint('plaster', 0xcbe3d2)(x, y, z)
      : paint('thatch', 0x2c6142)(x, y, z);
  const burgundyBack = paint('glaze', 0x70243c);
  const redPanicleStem = paint('glaze', 0x9f1239);
  const starryBloom = dualPaint('plaster', 0xfdf2f8, 'glaze', 0xf9a8d4, 2);

  // Craggy stepped damp-granite fissure outcrop (`岩石裂隙阶台`, y = 0..32)
  sculptWoodlandSlopeStage(g, cx, cz, 25, 23, 32, { stoneHex: 0x64696b });

  const rosettes = [
    [cx - 11, 7, cz + 10, 22],
    [cx + 10, 8, cz + 9, 24],
    [cx, 12, cz + 2, 26],
    [cx - 9, 19, cz - 5, 25],
    [cx + 7, 24, cz - 8, 27],
    [cx - 2, 27, cz - 10, 25],
  ];

  for (let i = 0; i < rosettes.length; i += 1) {
    const [rx, ry, rz, panicleH] = rosettes[i];
    // Fleshy silver-veined rosette leaves with burgundy undersides
    g.ellipsoid(rx, ry, rz, 7.2, 1.8, 7.2, burgundyBack);
    g.ellipsoid(rx, ry + 1.5, rz, 6.8, 2.2, 6.8, mottledLeaf);

    // Tall slender wine-red panicle stem branching into airy starry blush-white blossoms!
    const topY = ry + panicleH;
    strand(g, [[rx, ry + 2, rz], [rx, topY, rz]], redPanicleStem, 1.0);
    for (let b = 0; b < 4; b += 1) {
      const ba = b * 1.57 + i * 0.4;
      const by = topY - 6 + (b % 2) * 4;
      const fx = Math.round(rx + Math.cos(ba) * 5);
      const fz = Math.round(rz + Math.sin(ba) * 5);
      strand(g, [[rx, by - 2, rz], [fx, by, fz]], redPanicleStem, 0.85);
      g.ellipsoid(fx, by + 1, fz, 2.2, 1.8, 2.2, starryBloom);
    }
    g.ellipsoid(rx, topY + 1, rz, 2.4, 2.0, 2.4, starryBloom);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 18. c10_bir_forest_floor_moss_boulder (林底青苔石)
function buildForestFloorMossBoulder(id, ctx) {
  const vs = 0.026;
  const g = grid(83, 62, 75, vs);
  const cx = 41;
  const cz = 37;
  const graniteLight = paint('ashlar', 0x8e918b);
  const graniteDark = paint('ashlar', 0x595c57);
  const velvetMoss = dualPaint('thatch', 0x3b6e28, 'thatch', 0x65a30d, 3);
  const sageLichen = paint('plaster', 0xb5cf9e);

  sculptShrubApron(g, cx, cz, 32, 28, 0x33271d, 0x457330, 0xdfba54, 0x8c5a2b, 0x6e706b);

  // Angular faceted glaciated granite boulder group blanketed in thick velvet green moss & pale lichen!
  const boulders = [
    [cx - 3, 22, cz - 2, 22, 22, 18],
    [cx + 16, 14, cz + 7, 14, 13, 12],
    [cx - 17, 12, cz + 8, 12, 11, 11],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, (x, y, z) => {
      if (y > by + ry * 0.36) {
        return (Math.floor(x / 4) + Math.floor(z / 4)) % 5 === 0 ? sageLichen(x, y, z) : velvetMoss(x, y, z);
      }
      return x + z > bx + bz ? graniteLight(x, y, z) : graniteDark(x, y, z);
    });
  }
  // Steep granite ridge peak + crevice fern fronds reaching y = 55!
  g.ellipsoid(cx - 4, 41, cz - 3, 11, 9, 9, (x, y, z) => (y > 43 ? velvetMoss(x, y, z) : graniteLight(x, y, z)));
  for (let f = 0; f < 5; f += 1) {
    const fa = f * 1.25 + 0.3;
    stampFrondVane(
      g,
      [cx + 6, 34, cz - 2],
      [cx + 6 + Math.cos(fa) * 11, 54, cz - 2 + Math.sin(fa) * 10],
      [cx + 6 + Math.cos(fa) * 7, 44, cz - 2 + Math.sin(fa) * 7],
      velvetMoss,
      sageLichen,
      0.92
    );
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Part 2/2 Registry (18 Species) & Descriptor Upgrader -> Full-Pack 36/36
 * ========================================================================== */

export const BIRCH_FOREST_PART2_CONFIGS = Object.freeze({
  c10_bir_red_twig_dogwood_shrub: { vs: 0.022, span: [83, 91, 82], build: buildRedTwigDogwoodShrub },
  c10_bir_woodshade_honeysuckle_bush: { vs: 0.021, span: [88, 80, 79], build: buildWoodshadeHoneysuckleBush },
  c10_bir_viburnum_white_bloom_shrub: { vs: 0.023, span: [90, 92, 89], build: buildViburnumWhiteBloomShrub },
  c10_bir_purple_elderberry_thicket: { vs: 0.025, span: [89, 102, 89], build: buildPurpleElderberryThicket },
  c10_bir_amber_barberry_thicket: { vs: 0.02, span: [76, 74, 71], build: buildAmberBarberryThicket },
  c10_bir_ivy_wrapped_tree_stump: { vs: 0.028, span: [86, 109, 84], build: buildIvyWrappedTreeStump },
  c10_bir_broadleaf_wood_fern_clump: { vs: 0.021, span: [63, 56, 63], build: buildBroadleafWoodFernClump },
  c10_bir_fiddlehead_plume_fern: { vs: 0.02, span: [59, 64, 59], build: buildFiddleheadPlumeFern },
  c10_bir_clover_wildflower_sward: { vs: 0.02, span: [59, 51, 56], build: buildCloverWildflowerSward },
  c10_bir_bluebell_meadow_tuft: { vs: 0.021, span: [57, 58, 54], build: buildBluebellMeadowTuft },
  c10_bir_glade_white_daisy_patch: { vs: 0.021, span: [57, 58, 54], build: buildGladeWhiteDaisyPatch },
  c10_bir_marigold_dandelion_tuft: { vs: 0.02, span: [57, 57, 54], build: buildMarigoldDandelionTuft },
  c10_bir_mossy_fallen_birch_log: { vs: 0.025, span: [79, 56, 53], build: buildMossyFallenBirchLog },
  c10_bir_fungi_rotting_wood_stump: { vs: 0.024, span: [61, 61, 57], build: buildFungiRottingWoodStump },
  c10_bir_leaf_litter_seedpod_mat: { vs: 0.02, span: [61, 55, 56], build: buildLeafLitterSeedpodMat },
  c10_bir_creekbank_sweetflag_clump: { vs: 0.023, span: [61, 66, 61], build: buildCreekbankSweetflagClump },
  c10_bir_mottled_saxifrage_rosette: { vs: 0.02, span: [55, 56, 52], build: buildMottledSaxifrageRosette },
  c10_bir_forest_floor_moss_boulder: { vs: 0.026, span: [69, 55, 61], build: buildForestFloorMossBoulder },
});

export function buildBirchForestPart2V3(id, ctx = {}) {
  const cfg = BIRCH_FOREST_PART2_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Temperate & Birch Forest Part 2 V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeBirchForestPart2Entry(entry) {
  const cfg = BIRCH_FOREST_PART2_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
