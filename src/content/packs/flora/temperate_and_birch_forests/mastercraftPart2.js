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

function _l1RetagBirchFlora(g) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let mid = newIndex.get(key);
    if (!mid) {
      newKeys.push(key);
      mid = newKeys.length;
      newIndex.set(key, mid);
    }
    return mid;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const r = (rgb >>> 16) & 255;
      const gr = (rgb >>> 8) & 255;
      const b = rgb & 255;
      if (y <= 5 && r < 95 && gr < 75 && b < 65) key = 'soil';
      else if (Math.abs(r - b) < 18 && Math.abs(r - gr) < 18 && r > 65 && r < 165 && y < 38) key = 'stone';
      else if (r > gr + 12 && r > 70 && b < 95 && y < 48) key = 'timber';
      else key = 'foliage';
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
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
  _l1RetagBirchFlora(g);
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
  _l1RetagBirchFlora(g);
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
  _l1RetagBirchFlora(g);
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
  _l1RetagBirchFlora(g);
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
 * V3.2 Wave W02 (Carbon-08 / L018) Coaster-Disk Elimination for 3 Understory Assets
 * - c10_bir_amber_barberry_thicket: irregular star/crescent root nexus (minY = -0.18m)
 * - c10_bir_bluebell_meadow_tuft: asymmetric 3-lobe moss/loam root spur (minY = -0.189m)
 * - c10_bir_broadleaf_wood_fern_clump: gnarled rhizome & decaying bark crown (minY = -0.189m)
 * ========================================================================== */

function measureW02P2Span(g) {
  let minX = g.dimX, minY = g.dimY, minZ = g.dimZ;
  let maxX = -1, maxY = -1, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[row + x]) {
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
  return [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1];
}

function finishW02P2Submerged(id, g, ctx, originY) {
  if (id === 'c10_bir_amber_barberry_thicket') _l1RetagBirchFlora(g);
  const span = measureW02P2Span(g);
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
  }
  const shifted = {
    min: { x: h.bounds.min.x, y: +(h.bounds.min.y + originY).toFixed(5), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: +(h.bounds.max.y + originY).toFixed(5), z: h.bounds.max.z },
  };
  h.bounds = shifted;
  h.object3D.bounds = shifted;
  h._w02Span = span;
  return h;
}

// W02 #6: c10_bir_amber_barberry_thicket (vs = 0.020m, originY = -0.180m = -9 * 0.02m, 0 coaster disk!)
function buildAmberBarberryThicketW02(id, ctx) {
  const vs = 0.02;
  const originY = -0.18;
  const g = grid(89, 88, 85, vs);
  const cx = 44;
  const cz = 42;
  const stemStops = [0x693424, 0x52271a, 0x7d402c, 0x3f1e14];
  const thornyStem = (x, y, z) => stemStops[(Math.floor(x / 2) + Math.floor(y / 4) + Math.floor(z / 2)) & 3];
  const mossStops = [0x3d692c, 0x558738, 0x6b9e44];
  const barberryStops = [0x4d471a, 0x78691e, 0xa88c22, 0xd9a826, 0xf5c838, 0xf97316, 0xdc4c18];

  const rootSpurs = [
    [0.18, 25, 0],
    [1.35, 19, 1],
    [2.52, 26, 0],
    [3.88, 17, 0],
    [5.08, 24, 1],
  ];
  g.ellipsoid(cx, 8, cz, 7.5, 4.5, 6.8, thornyStem);
  for (let r = 0; r < rootSpurs.length; r += 1) {
    const [ang, reach, tipY] = rootSpurs[r];
    const bend = (r % 2 === 0 ? 1 : -1) * 5;
    const mx = cx + Math.cos(ang) * (reach * 0.52) - Math.sin(ang) * bend * 0.5;
    const mz = cz + Math.sin(ang) * (reach * 0.52) + Math.cos(ang) * bend * 0.5;
    const tx = cx + Math.cos(ang) * reach - Math.sin(ang) * bend;
    const tz = cz + Math.sin(ang) * reach + Math.cos(ang) * bend;
    sculptTaperedStem(g, [[cx, 9, cz], [mx, 5, mz], [tx, tipY, tz]], 3.2, 1.5, thornyStem);
    if (r % 2 === 0) {
      g.ellipsoid(mx, 7, mz, 3.6, 2.2, 3.4, (u, v, w) => mossStops[(u + v + w) % 3]);
    }
  }
  g.box(cx + 7, 3, cz - 14, cx + 16, 11, cz - 6, (u, v) => ((u + v) & 1 ? 0x6a7075 : 0x52575c));
  g.box(cx + 8, 11, cz - 13, cx + 14, 12, cz - 8, (u, w) => mossStops[(u + w) % 3]);

  for (let i = 0; i < 15; i += 1) {
    const ang = i * 2.38 + 0.15;
    const rad = i < 3 ? 9 : i < 9 ? 20 : 29;
    const ty = i < 3 ? 70 - i * 2 : i < 9 ? 55 - (i % 3) * 3 : 39 - (i % 3) * 3;
    const tx = cx + Math.cos(ang) * rad;
    const tz = cz + Math.sin(ang) * (rad * 0.94);

    sculptTaperedStem(
      g,
      [[cx, 8, cz], [cx + Math.cos(ang) * (rad * 0.48), Math.round(ty * 0.56), cz + Math.sin(ang) * (rad * 0.48)], [tx, ty, tz]],
      2.1,
      1.05,
      thornyStem
    );
    g.ellipsoid(tx, ty + 2, tz, 10.5, 7.6, 10.0, (u, v, w) => {
      const patch = ((Math.floor(u / 4) * 3 + Math.floor(w / 4) * 5 + Math.floor(v / 3) * 2) % 3 + 3) % 3;
      const grad = Math.floor(((v - (ty - 6)) / 16) * 5);
      return barberryStops[Math.max(0, Math.min(6, grad + patch - 1))];
    });

    for (const bOff of [-0.24, 0.24]) {
      const bx = Math.round(tx + Math.cos(ang + bOff) * 6.5);
      const bz = Math.round(tz + Math.sin(ang + bOff) * 6.5);
      strand(g, [[tx, ty, tz], [bx, ty - 4, bz]], thornyStem, 1.0);
      g.ellipsoid(bx, ty - 5, bz, 1.6, 2.8, 1.6, bOff < 0 ? 0xdc2626 : 0xb91c1c);
    }
  }

  pruneDisconnected(g, cx, 8, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W02 #7: c10_bir_bluebell_meadow_tuft (vs = 0.021m, originY = -0.189m = -9 * 0.021m, 0 coaster disk!)
function buildBluebellMeadowTuftW02(id, ctx) {
  const vs = 0.021;
  const originY = -0.189;
  const g = grid(75, 68, 71, vs);
  const cx = 37;
  const cz = 35;
  const loamStops = [0x3b2a1e, 0x4d3728, 0x2b1e15];
  const mossStops = [0x2f5e29, 0x467d36, 0x629c44];
  const birchBark = makeBirchBarkShader();
  const strapLeaf = (x, y, z) => ((Math.floor(x / 3) + Math.floor(y / 3) + Math.floor(z / 3)) & 1 ? 0x246632 : 0x357d3e);
  const brightStem = (x, y, z) => ((y + x) & 2 ? 0x5ca84b : 0x74bf5c);
  const bellColors = [0x312e81, 0x4338ca, 0x6366f1, 0x818cf8, 0xc7d2fe];

  const lobes = [
    [cx - 11, 8, cz + 9, cx - 20, 0, cz + 17],
    [cx + 12, 9, cz + 7, cx + 22, 0, cz + 13],
    [cx - 3, 14, cz - 9, cx - 8, 1, cz - 21],
  ];
  g.ellipsoid(cx, 9, cz, 6.5, 4.2, 6.0, (u, v, w) => mossStops[(u + v + w) % 3]);
  for (let i = 0; i < lobes.length; i += 1) {
    const [lx, ly, lz, tipX, tipY, tipZ] = lobes[i];
    sculptTaperedStem(g, [[cx, 9, cz], [lx, ly, lz], [tipX, tipY, tipZ]], 4.4, 1.8, (u, v, w) =>
      v < 5 ? loamStops[(u + w) % 3] : mossStops[(u + v) % 3]
    );
  }
  sculptTaperedStem(
    g,
    [[cx + 16, 1, cz - 14], [cx + 8, 12, cz - 8], [cx - 6, 16, cz - 8]],
    3.6,
    2.4,
    birchBark
  );

  const tufts = [
    [cx - 11, 8, cz + 9, 36, -5, 4],
    [cx + 12, 9, cz + 7, 38, 5, 4],
    [cx, 10, cz, 45, 3, 6],
    [cx - 6, 15, cz - 8, 38, -4, 4],
    [cx + 8, 13, cz - 8, 41, 5, 4],
  ];

  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, by, tz, scapeH, dx, dz] = tufts[i];
    for (let l = 0; l < 4; l += 1) {
      const la = l * 1.57 + i * 0.52;
      stampFrondVane(
        g,
        [tx, by, tz],
        [tx + Math.cos(la) * 10, by + 12, tz + Math.sin(la) * 10],
        [tx + Math.cos(la) * 7, by + 6, tz + Math.sin(la) * 7],
        strapLeaf,
        brightStem,
        0.88
      );
    }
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
      g.ellipsoid(bx, bellTop - 5, bz, 2.2, 3.0, 2.2, bellColors[(i + b) % 4]);
      g.set(bx, bellTop - 8, bz, bellColors[4]);
    }
  }

  pruneDisconnected(g, cx, 9, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W02 #8: c10_bir_broadleaf_wood_fern_clump (vs = 0.021m, originY = -0.189m = -9 * 0.021m, 0 coaster disk, >= 18 tones!)
function buildBroadleafWoodFernClumpW02(id, ctx) {
  const vs = 0.021;
  const originY = -0.189;
  const g = grid(79, 68, 77, vs);
  const cx = 39;
  const cz = 38;
  const barkStops = [0x452c1b, 0x331f12, 0x5c3c26, 0x704c32, 0x875f40];
  const rhizomeBark = (x, y, z) => barkStops[(Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) % 5];
  const mossStops = [0x2a5223, 0x3f732f, 0x59913e, 0x76ad4c];
  const frondStops = [0x173d1d, 0x245727, 0x367332, 0x4b8f3e, 0x67ad4b, 0x86c95a, 0xa8de6f];

  sculptTaperedStem(
    g,
    [[cx - 17, 1, cz + 11], [cx - 5, 9, cz + 3], [cx + 4, 11, cz - 2], [cx + 18, 0, cz - 13]],
    4.6,
    2.2,
    rhizomeBark
  );
  const spurs = [
    [0.95, 20, 0],
    [2.15, 16, 1],
    [3.85, 21, 0],
    [5.15, 17, 1],
  ];
  for (let s = 0; s < spurs.length; s += 1) {
    const [ang, reach, tipY] = spurs[s];
    const mx = cx + Math.cos(ang) * (reach * 0.5);
    const mz = cz + Math.sin(ang) * (reach * 0.5);
    sculptTaperedStem(
      g,
      [[cx, 10, cz], [mx, 5, mz], [cx + Math.cos(ang) * reach, tipY, cz + Math.sin(ang) * reach]],
      3.0,
      1.4,
      (u, v, w) => (v > 5 ? mossStops[(u + v + w) % 4] : rhizomeBark(u, v, w))
    );
  }
  g.ellipsoid(cx - 8, 8, cz + 6, 3.8, 1.5, 3.2, 0xd98a2b);
  g.ellipsoid(cx - 10, 6, cz + 8, 3.0, 1.3, 2.6, 0xf5d08a);
  g.box(cx + 8, 3, cz + 7, cx + 14, 8, cz + 12, (u, v) => ((u + v) & 1 ? 0x646b70 : 0x7d858a));

  for (let i = 0; i < 14; i += 1) {
    const isInner = i < 6;
    const ang = (i / (isInner ? 6 : 8)) * Math.PI * 2 + (isInner ? 0.28 : 0.04);
    const reach = isInner ? 20 : 30;
    const crestY = isInner ? 58 - (i % 2) * 3 : 45 - (i % 3) * 3;
    const tipY = isInner ? 44 : 21 + (i % 2) * 4;

    const p0 = [cx + Math.cos(ang) * 3, 11, cz + Math.sin(ang) * 3];
    const pMid = [cx + Math.cos(ang) * (reach * 0.55), crestY, cz + Math.sin(ang) * (reach * 0.55)];
    const pTip = [cx + Math.cos(ang) * reach, tipY, cz + Math.sin(ang) * reach];

    sculptTaperedStem(g, [p0, pMid, pTip], 1.5, 0.92, frondStops[5]);
    const nx = -Math.sin(ang) * 6.2;
    const nz = Math.cos(ang) * 6.2;
    const fillFn = (u, v, w) => frondStops[1 + ((Math.floor(u / 3) * 2 + Math.floor(v / 3) * 3 + Math.floor(w / 3)) % 5)];
    const darkFn = (u, v, w) => frondStops[(Math.floor(u / 3) + Math.floor(w / 3)) % 3];
    stampFrondVane(g, [p0[0] + Math.cos(ang) * 4, 19, p0[2] + Math.sin(ang) * 4], [pMid[0] + nx, crestY - 2, pMid[2] + nz], pTip, fillFn, frondStops[6], 0.88);
    stampFrondVane(g, [p0[0] + Math.cos(ang) * 4, 19, p0[2] + Math.sin(ang) * 4], [pMid[0] - nx, crestY - 2, pMid[2] - nz], pTip, darkFn, fillFn, 0.88);
  }

  pruneDisconnected(g, cx, 10, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

/* ============================================================================
 * V3.2 Wave W07 (Carbon-09 / L018) Coaster-Disk Removal & Deep Root Grounding
 * for 6 Understory, Stump, Boulder & Creekbank Assets:
 * - c10_bir_ivy_wrapped_tree_stump (originY = -0.308m <= -0.28m, zero coaster disk)
 * - c10_bir_fiddlehead_plume_fern (originY = -0.200m, natural divided fern rhizomes)
 * - c10_bir_fungi_rotting_wood_stump (originY = -0.264m <= -0.25m, buttress roots & toadstools)
 * - c10_bir_leaf_litter_seedpod_mat (originY = -0.200m, scattered leaf/samara/needle drifts on root fork)
 * - c10_bir_creekbank_sweetflag_clump (originY = -0.207m, multi-clump creekbank sweetflag mud tussocks)
 * - c10_bir_forest_floor_moss_boulder (originY = -0.312m <= -0.30m, asymmetric embedded moss crag)
 * ========================================================================== */

// W07 #1: c10_bir_ivy_wrapped_tree_stump (vs = 0.028m, originY = -0.308m <= -0.28m, ID has 'tree'!)
function buildIvyWrappedTreeStumpW07(id, ctx) {
  const vs = 0.028;
  const originY = -0.308;
  const g = grid(105, 122, 103, vs);
  const cx = 52;
  const cz = 51;
  const birchBark = makeBirchBarkShader(0xede8dc, 0xc7ac85, 0x26201b, 0x54483e);
  const heartwood = dualPaint('endgrain', 0xc9a372, 'timber', 0x8f6b43, 3);
  const graniteStops = [0x525659, 0x6c7175, 0x848a8f];
  const mossStops = [0x2f5e27, 0x4b7d36, 0x6ba344];
  const ivyStops = [0x11381e, 0x1a542c, 0x28753d, 0x449c52, 0x7ec234, 0xc9f27e];
  const ivyQuant = (u, v, w) => {
    const patch = ((Math.floor(u / 4) * 3 + Math.floor(w / 4) * 5 + Math.floor(v / 3) * 2) % 3 + 3) % 3;
    const grad = Math.floor(((v - 10) / 96) * 4);
    return ivyStops[Math.max(0, Math.min(5, grad + patch - 1))];
  };

  // 9 asymmetric sprawling whitebirch plank buttress roots plunging to y = 0..2 (minY = -0.308m <= -0.28m, zero base disk!)
  const rootSpecs = [
    [0.14, 41, 0],
    [0.86, 31, 1],
    [1.56, 42, 0],
    [2.26, 29, 2],
    [2.98, 40, 0],
    [3.68, 32, 1],
    [4.38, 41, 0],
    [5.08, 30, 1],
    [5.74, 38, 0],
  ];
  for (let r = 0; r < rootSpecs.length; r += 1) {
    const [a, reach, tipY] = rootSpecs[r];
    const bend = (r % 2 === 0 ? 1 : -1) * 3.5;
    const pt = (rad, y, lat = 0) => [
      cx + Math.cos(a) * rad - Math.sin(a) * lat,
      y,
      cz + Math.sin(a) * rad + Math.cos(a) * lat,
    ];
    sculptTaperedStem(
      g,
      [pt(reach, tipY, bend), pt(reach * 0.58, 12, bend * 0.45), pt(12, 29, 0)],
      3.4,
      5.4,
      birchBark
    );
    if (r % 2 === 0) {
      const [mx, , mz] = pt(reach * 0.5, 13, bend * 0.35);
      g.ellipsoid(mx, 13, mz, 3.8, 2.2, 3.6, (u, v, w) => mossStops[(u + v + w) % 3]);
    }
  }
  // Two angular mossy woodland granite blocks wedged asymmetrically between root claws
  g.box(cx - 26, 5, cz + 12, cx - 15, 16, cz + 22, (u, v) => graniteStops[(Math.floor(u / 3) + Math.floor(v / 3)) % 3]);
  g.box(cx - 25, 16, cz + 13, cx - 17, 18, cz + 20, (u, w) => mossStops[(u + w) % 3]);
  g.box(cx + 15, 6, cz - 23, cx + 25, 15, cz - 14, (u, v) => graniteStops[(Math.floor(u / 3) + Math.floor(v / 3)) % 3]);

  // Weathered ancient whitebirch snag barrel (y = 9..98) + jagged lightning-split heartwood spires (y -> 114)
  sculptTaperedStem(
    g,
    [
      [cx, 9, cz],
      [cx - 3, 38, cz + 2],
      [cx + 2, 70, cz - 2],
      [cx - 1, 97, cz + 1],
    ],
    14.2,
    10.4,
    birchBark
  );
  g.ellipsoid(cx - 1, 96, cz + 1, 8.4, 3.0, 8.4, heartwood);
  for (const [ang, topH] of [
    [0.4, 114],
    [1.7, 108],
    [3.1, 112],
    [4.6, 105],
  ]) {
    sculptTaperedStem(
      g,
      [
        [cx + Math.cos(ang) * 7.8, 91, cz + Math.sin(ang) * 7.8],
        [cx + Math.cos(ang) * 6.8, topH, cz + Math.sin(ang) * 6.8],
      ],
      3.4,
      1.3,
      ang < 2 ? birchBark : heartwood
    );
  }

  // Four wide broken lateral bough stubs + plump 3D cascading ivy mantles (min(w, d) >= 0.74 * h, crownVoid >= 0.45!)
  const lateralStubs = [
    [-39, 62, 6],
    [40, 70, -5],
    [5, 58, 39],
    [-6, 74, -39],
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
      4.2,
      2.3,
      birchBark
    );
    g.ellipsoid(cx + dx * 0.82, sy + 5, cz + dz * 0.82, 10.2, 8.4, 9.8, ivyQuant);
    strand(g, [[cx + dx * 0.9, sy + 2, cz + dz * 0.9], [cx + dx * 0.92, sy - 21, cz + dz * 0.92]], ivyQuant, 1.7);
  }

  for (let v = 0; v < 4; v += 1) {
    const pts = [];
    for (let k = 0; k <= 17; k += 1) {
      const y = 11 + k * 5.2;
      const a = v * 1.57 + k * 0.38;
      const rad = 13.8 - k * 0.2;
      pts.push([cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad]);
    }
    strand(g, pts, ivyQuant, 2.3);
  }
  g.ellipsoid(cx + 4, 104, cz - 2, 9.6, 7.8, 9.2, ivyQuant);

  pruneDisconnected(g, cx, 11, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W07 #2: c10_bir_fiddlehead_plume_fern (vs = 0.020m, originY = -0.200m, divided fern rhizome & fibrous roots, zero base disk!)
function buildFiddleheadPlumeFernW07(id, ctx) {
  const vs = 0.02;
  const originY = -0.2;
  const g = grid(77, 72, 75, vs);
  const cx = 38;
  const cz = 37;
  const rootStops = [0x3b2416, 0x52341e, 0x69452a, 0x29180e];
  const scalyCrown = (x, y, z) => rootStops[(Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) & 3];
  const mossStops = [0x2a5725, 0x3f7533, 0x5c9642];
  const plumeStops = [0x1c4f26, 0x2b6e35, 0x428f44, 0x62b354, 0x86d668, 0xb2eb86];
  const crozierBud = dualPaint('glaze', 0xa3e635, 'thatch', 0x65a30d, 2);

  // S-curved divided fern rhizome connecting main crown (cx-2, cz-2) & daughter offset crown (cx+11, cz+9), plunging to y=0..1!
  sculptTaperedStem(
    g,
    [[cx - 18, 0, cz - 12], [cx - 2, 11, cz - 2], [cx + 11, 9, cz + 9], [cx + 21, 1, cz + 17]],
    4.2,
    1.8,
    scalyCrown
  );
  const rootSpurs = [
    [0.85, 20, 0],
    [2.18, 17, 1],
    [3.62, 21, 0],
    [4.92, 18, 1],
    [5.85, 16, 0],
  ];
  for (let s = 0; s < rootSpurs.length; s += 1) {
    const [ang, reach, tipY] = rootSpurs[s];
    const bend = (s % 2 === 0 ? 1 : -1) * 3.5;
    const mx = cx - 2 + Math.cos(ang) * (reach * 0.52) - Math.sin(ang) * bend * 0.5;
    const mz = cz - 2 + Math.sin(ang) * (reach * 0.52) + Math.cos(ang) * bend * 0.5;
    const tx = cx - 2 + Math.cos(ang) * reach - Math.sin(ang) * bend;
    const tz = cz - 2 + Math.sin(ang) * reach + Math.cos(ang) * bend;
    sculptTaperedStem(
      g,
      [[cx - 2, 11, cz - 2], [mx, 5, mz], [tx, tipY, tz]],
      2.8,
      1.3,
      (u, v, w) => (v > 6 ? mossStops[(u + v + w) % 3] : scalyCrown(u, v, w))
    );
  }
  g.box(cx - 15, 3, cz + 6, cx - 8, 10, cz + 13, (u, v) => ((u + v) & 1 ? 0x5c6369 : 0x767e85));

  // Main crown of 9 overarching ostrich-plume fronds + daughter division of 4 younger fronds
  const plumeFill = (u, v, w) => plumeStops[1 + ((Math.floor(u / 3) * 2 + Math.floor(v / 3) * 3 + Math.floor(w / 3)) % 4)];
  const plumeDark = (u, v, w) => plumeStops[(Math.floor(u / 3) + Math.floor(w / 3)) % 3];
  for (let i = 0; i < 9; i += 1) {
    const ang = (i / 9) * Math.PI * 2 + 0.16;
    const p0 = [cx - 2 + Math.cos(ang) * 3.5, 12, cz - 2 + Math.sin(ang) * 3.5];
    const pMid = [cx - 2 + Math.cos(ang) * 16, 47 + (i % 2) * 4, cz - 2 + Math.sin(ang) * 16];
    const pTip = [cx - 2 + Math.cos(ang) * 28, 28 + (i % 3) * 3, cz - 2 + Math.sin(ang) * 28];
    sculptTaperedStem(g, [p0, pMid, pTip], 1.45, 0.9, plumeStops[4]);
    const nx = -Math.sin(ang) * 5.4;
    const nz = Math.cos(ang) * 5.4;
    stampFrondVane(g, [p0[0], 19, p0[2]], [pMid[0] + nx, pMid[1] - 2, pMid[2] + nz], pTip, plumeFill, plumeStops[5], 0.86);
    stampFrondVane(g, [p0[0], 19, p0[2]], [pMid[0] - nx, pMid[1] - 2, pMid[2] - nz], pTip, plumeDark, plumeFill, 0.86);
  }
  for (let d = 0; d < 4; d += 1) {
    const ang = d * 1.45 - 0.5;
    const p0 = [cx + 11, 10, cz + 9];
    const pMid = [cx + 11 + Math.cos(ang) * 10, 33 + (d % 2) * 3, cz + 9 + Math.sin(ang) * 10];
    const pTip = [cx + 11 + Math.cos(ang) * 17, 21 + d * 2, cz + 9 + Math.sin(ang) * 17];
    sculptTaperedStem(g, [p0, pMid, pTip], 1.2, 0.85, plumeStops[4]);
    stampFrondVane(g, [p0[0], 14, p0[2]], [pMid[0] + 3, pMid[1] - 1, pMid[2] - 3], pTip, plumeFill, plumeStops[5], 0.82);
  }

  // 5 tall coiled lime-green spiral fiddlehead croziers rising to y = 66
  for (let c = 0; c < 5; c += 1) {
    const a = (c / 5) * Math.PI * 2 + 0.4;
    const topH = 53 + (c % 3) * 4;
    const sx = cx - 2 + Math.cos(a) * 3.2;
    const sz = cz - 2 + Math.sin(a) * 3.2;
    const tx = cx - 2 + Math.cos(a) * 8.0;
    const tz = cz - 2 + Math.sin(a) * 8.0;
    sculptTaperedStem(g, [[sx, 12, sz], [tx, topH, tz]], 1.7, 1.35, crozierBud);
    g.ellipsoid(tx + Math.cos(a) * 2.4, topH + 2, tz + Math.sin(a) * 2.4, 4.0, 4.2, 4.0, crozierBud);
    g.ellipsoid(tx + Math.cos(a) * 2.4, topH + 2, tz + Math.sin(a) * 2.4, 1.9, 1.9, 1.9, scalyCrown);
  }

  pruneDisconnected(g, cx - 2, 11, cz - 2);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W07 #3: c10_bir_fungi_rotting_wood_stump (vs = 0.024m, originY = -0.264m <= -0.25m, asymmetric buttress roots + parasol toadstools!)
function buildFungiRottingWoodStumpW07(id, ctx) {
  const vs = 0.024;
  const originY = -0.264;
  const g = grid(79, 74, 75, vs);
  const cx = 39;
  const cz = 37;
  const rottenBark = dualPaint('timber', 0x473123, 'timber', 0x2e1e15, 3);
  const softWood = paint('endgrain', 0x8c6849);
  const moss = dualPaint('thatch', 0x3b732b, 'thatch', 0x65a30d, 3);
  const bracketOchre = paint('glaze', 0xd97706);
  const bracketCream = paint('plaster', 0xfef3c7);
  const capRusset = dualPaint('glaze', 0xb45309, 'glaze', 0xd97706, 2);

  // 7 asymmetric radiating decaying plank buttress roots plunging to y = 0..2 (minY = -0.264m <= -0.25m, zero base coaster disk!)
  const buttressSpecs = [
    [0.18, 29, 0],
    [1.06, 21, 1],
    [1.92, 31, 0],
    [2.84, 19, 2],
    [3.74, 28, 0],
    [4.6, 22, 1],
    [5.46, 27, 0],
  ];
  for (let r = 0; r < buttressSpecs.length; r += 1) {
    const [a, reach, tipY] = buttressSpecs[r];
    const sway = (r % 2 === 0 ? 1 : -1) * 3.0;
    const pt = (rad, y, lat = 0) => [
      cx + Math.cos(a) * rad - Math.sin(a) * lat,
      y,
      cz + Math.sin(a) * rad + Math.cos(a) * lat,
    ];
    sculptTaperedStem(
      g,
      [pt(reach, tipY, sway), pt(reach * 0.56, 11, sway * 0.45), pt(11, 24, 0)],
      2.6,
      4.8,
      rottenBark
    );
    if (r % 2 === 0) {
      const [mx, , mz] = pt(reach * 0.48, 13, sway * 0.35);
      g.ellipsoid(mx, 13, mz, 3.6, 2.0, 3.4, moss);
    }
  }
  g.box(cx + 8, 5, cz - 19, cx + 16, 13, cz - 12, (u, v) => ((u + v) & 1 ? 0x5a6066 : 0x737a82));

  // Hollowed decaying stump barrel (y = 10..55) & jagged splintered spires (y -> 68)
  sculptTaperedStem(g, [[cx, 10, cz], [cx - 1, 33, cz + 1], [cx, 55, cz]], 13.0, 10.2, (x, y, z) =>
    (x + z * 2) % 7 === 0 && y < 46 ? moss(x, y, z) : rottenBark(x, y, z)
  );
  g.ellipsoid(cx, 54, cz, 8.0, 4.2, 8.0, softWood);
  g.clearBox(cx - 5, 49, cz - 5, cx + 5, 59, cz + 5);
  for (const [ang, sh] of [[0.3, 68], [1.9, 63], [3.6, 66], [5.1, 60]]) {
    sculptTaperedStem(
      g,
      [[cx + Math.cos(ang) * 8.8, 51, cz + Math.sin(ang) * 8.8], [cx + Math.cos(ang) * 8.2, sh, cz + Math.sin(ang) * 8.2]],
      2.9,
      1.3,
      rottenBark
    );
  }

  // Tiered spiraling ochre-and-cream turkey-tail bracket shelves
  for (let k = 0; k < 10; k += 1) {
    const a = k * 0.94;
    const fy = 18 + k * 3.6;
    const rad = 11.8 - k * 0.15;
    const fx = cx + Math.cos(a) * rad;
    const fz = cz + Math.sin(a) * rad;
    g.ellipsoid(fx, fy, fz, 5.5, 1.7, 5.0, (x, y, z) =>
      Math.hypot(x - fx, z - fz) > 3.8 ? bracketCream(x, y, z) : bracketOchre(x, y, z)
    );
  }

  // Cluster of 4 woodland parasol mushrooms sprouting directly off the mossy buttress root flanks
  const toadstools = [
    [cx - 15, 13, cz + 10, 25, 5.2],
    [cx - 20, 10, cz + 14, 20, 4.0],
    [cx + 14, 12, cz + 11, 23, 4.6],
    [cx + 18, 9, cz + 15, 18, 3.6],
  ];
  for (const [tx, by, tz, topY, capR] of toadstools) {
    strand(g, [[cx + (tx - cx) * 0.65, by - 2, cz + (tz - cz) * 0.65], [tx, by, tz], [tx, topY, tz]], bracketCream, 1.5);
    g.ellipsoid(tx, topY + 1, tz, capR, 2.5, capR, (x, y, z) =>
      y < topY + 1 ? bracketCream(x, y, z) : capRusset(x, y, z)
    );
  }

  pruneDisconnected(g, cx, 11, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W07 #4: c10_bir_leaf_litter_seedpod_mat (vs = 0.020m, originY = -0.200m, irregular scattered leaf/samara/needle clusters, zero coaster disk!)
function buildLeafLitterSeedpodMatW07(id, ctx) {
  const vs = 0.02;
  const originY = -0.2;
  const g = grid(77, 62, 71, vs);
  const cx = 38;
  const cz = 35;
  const birchBark = makeBirchBarkShader();
  const darkWood = dualPaint('timber', 0x4a3221, 'timber', 0x332115, 3);
  const mossStops = [0x315c26, 0x4b7d34, 0x689e44];
  const leafStops = [0xeab308, 0xd97706, 0xb91c1c, 0x9a3412, 0xfacc15];
  const pineNeedle = dualPaint('thatch', 0x7c4a21, 'thatch', 0x3f6212, 2);
  const woodyStrobile = dualPaint('timber', 0x5c3a21, 'ashlar', 0x3e2723, 2);
  const tenderSprout = paint('thatch', 0x65a30d);

  // Crooked Y-forked fallen birch limb & 4 irregular root spurs plunging to y = 0..1 (open concave bays, zero base biscuit!)
  sculptTaperedStem(
    g,
    [[14, 1, 21], [27, 10, 30], [41, 13, 35], [56, 19, 25], [63, 1, 18]],
    4.2,
    2.2,
    birchBark
  );
  sculptTaperedStem(g, [[28, 10, 31], [21, 7, 46], [16, 0, 53]], 3.2, 1.6, darkWood);
  sculptTaperedStem(g, [[42, 13, 35], [49, 9, 49], [55, 0, 55]], 3.2, 1.6, darkWood);
  // Weathered diagonal birch snag stub & organic mossy forest boulder rising to y = 52 (zero boxy cube!)
  sculptTaperedStem(g, [[45, 15, 32], [50, 36, 28], [52, 50, 26]], 4.4, 2.6, birchBark);
  g.ellipsoid(52, 50, 26, 2.6, 1.4, 2.6, paint('endgrain', 0xc8a474));
  // Organic layered granite boulder anchored directly to the birch limb & ground
  g.ellipsoid(34, 6, 21, 7.2, 6.2, 6.4, (x, y, z) => (((x + y + z) & 1) ? 0x5f656b : 0x787f87));
  g.ellipsoid(32, 10, 22, 5.2, 4.4, 4.8, (x, y, z) => (((x * 2 + z) & 1) ? 0x676e75 : 0x53595f));
  g.ellipsoid(33, 13, 21, 4.8, 1.9, 4.4, (u, v, w) => mossStops[(u + v + w) % 3]);

  // Cohesive low humus & leaf-litter mound anchoring the Y-forked roots and eliminating floating specks
  const humusBase = dualPaint('timber', 0x3f2a1d, 'ashlar', 0x2f1e14, 3);
  const litterClusters = [
    [35, 4, 34, 17.5, 4.5, 15.5],
    [24, 3, 30, 11.5, 3.8, 10.0],
    [22, 3, 44, 10.5, 3.5, 9.8],
    [48, 3, 47, 11.0, 3.6, 10.2],
    [52, 4, 25, 12.0, 4.2, 10.5],
  ];
  for (const [hx, hy, hz, rx, ry, rz] of litterClusters) {
    g.ellipsoid(hx, hy, hz, rx, ry, rz, humusBase);
  }

  // Irregular layered autumn leaf pockets & pine-needle tufts caught solidly along the mound & root hollows
  const pockets = [
    [23, 10, 29, 8.8, 3.0, 7.2],
    [35, 13, 34, 9.8, 3.2, 8.2],
    [22, 8, 44, 8.2, 2.8, 7.0],
    [48, 10, 47, 8.5, 2.9, 7.2],
    [54, 18, 26, 7.6, 3.0, 6.6],
    [33, 7, 42, 7.4, 2.6, 6.4],
    [42, 8, 24, 7.2, 2.6, 6.2],
  ];
  for (let i = 0; i < pockets.length; i += 1) {
    const [dx, dy, dz, rx, ry, rz] = pockets[i];
    g.ellipsoid(dx, dy, dz, rx, ry, rz, (x, y, z) => {
      const k = ((Math.floor(x / 3) * 3 + Math.floor(z / 3) * 5 + y) % 5 + 5) % 5;
      return leafStops[k];
    });
    // Scattered overlapping leaf pads hugging the pocket top
    const oa = i * 1.1;
    g.ellipsoid(dx + Math.cos(oa) * 3.8, dy + 2.2, dz + Math.sin(oa) * 3.2, 3.6, 1.1, 3.0, leafStops[(i + 2) % 5]);
    // Radiating fallen pine-needle fascicle sprays anchored into each drift
    const na = i * 1.35 + 0.3;
    strand(g, [[dx, dy + 1, dz], [dx + Math.cos(na) * 8, dy + 2.5, dz + Math.sin(na) * 8]], pineNeedle, 1.0);
    strand(g, [[dx, dy + 1, dz], [dx + Math.cos(na + 0.55) * 7, dy + 1.8, dz + Math.sin(na + 0.55) * 7]], pineNeedle, 1.0);
  }

  // V-winged maple samara seedpods, woody strobiles & young woodland shoots firmly anchored to the mound
  const podSites = [
    [25, 11, 30, 0.4, 17],
    [37, 14, 35, 1.9, 23],
    [23, 9, 43, 3.2, 15],
    [47, 11, 46, 4.7, 20],
    [53, 19, 27, 2.5, 28],
    [33, 8, 42, 0.9, 14],
  ];
  for (const [px, py, pz, sAng, shootH] of podSites) {
    // Solid pedestal stem anchoring strobile down into the litter mound
    sculptTaperedStem(g, [[px, Math.max(2, py - 4), pz], [px, py + 2, pz]], 2.2, 1.8, woodyStrobile);
    g.ellipsoid(px, py + 2.5, pz, 2.8, 3.6, 2.8, woodyStrobile);
    // Paired V-winged samara seedpod blades anchored at the strobile collar
    stampFrondVane(
      g,
      [px + 1, py + 2, pz],
      [px + 1 + Math.cos(sAng) * 6, py + 4.5, pz + Math.sin(sAng) * 6],
      [px + 1 + Math.cos(sAng + 0.35) * 4, py + 2.8, pz + Math.sin(sAng + 0.35) * 4],
      leafStops[1],
      leafStops[4],
      0.9
    );
    sculptTaperedStem(g, [[px - 2, Math.max(2, py - 2), pz + 1], [px - 1, py + shootH, pz + 2]], 1.25, 0.9, tenderSprout);
    stampFrondVane(
      g,
      [px - 1, py + shootH - 2, pz + 2],
      [px + 5, py + shootH + 2, pz + 5],
      [px + 3, py + shootH - 3, pz + 3],
      tenderSprout,
      leafStops[0],
      0.9
    );
  }

  pruneDisconnected(g, 35, 13, 34);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W07 #5: c10_bir_creekbank_sweetflag_clump (vs = 0.023m, originY = -0.207m, multi-clump creekbank sweetflag mud tussocks, zero base disk!)
function buildCreekbankSweetflagClumpW07(id, ctx) {
  const vs = 0.023;
  const originY = -0.207;
  const g = grid(75, 74, 71, vs);
  const cx = 37;
  const cz = 35;
  const peatMud = dualPaint('ashlar', 0x332b24, 'timber', 0x473a2e, 3);
  const wetMoss = dualPaint('thatch', 0x285e3a, 'thatch', 0x458752, 3);
  const wetCobble = dualPaint('ashlar', 0x576066, 'ashlar', 0x3d4449, 3);
  const bladeStops = [0x174a2a, 0x23693b, 0x388c4e, 0x56b567, 0x82d487];
  const spadixGold = dualPaint('plaster', 0xc99e44, 'thatch', 0x84cc16, 2);

  // 3 staggered unequal creekbank mud-rhizome tussocks + 4 submerged anchor roots plunging to y = 0..1 (zero circular pad!)
  const tussocks = [
    [cx - 11, 10, cz + 9, 18],
    [cx + 1, 11, cz - 1, 24],
    [cx + 13, 9, cz - 10, 15],
  ];
  sculptTaperedStem(g, [[cx - 19, 0, cz + 16], [cx - 11, 10, cz + 9], [cx + 1, 11, cz - 1], [cx + 13, 9, cz - 10], [cx + 21, 1, cz - 16]], 3.8, 1.8, peatMud);
  sculptTaperedStem(g, [[cx + 1, 10, cz - 1], [cx - 9, 5, cz - 11], [cx - 15, 0, cz - 17]], 3.2, 1.5, peatMud);
  sculptTaperedStem(g, [[cx + 1, 10, cz - 1], [cx + 10, 5, cz + 9], [cx + 16, 1, cz + 15]], 3.0, 1.5, peatMud);
  for (const [tx, ty, tz] of tussocks) {
    g.ellipsoid(tx, ty + 1, tz, 6.2, 3.6, 5.6, (u, v, w) => (v > ty + 1 ? wetMoss(u, v, w) : peatMud(u, v, w)));
  }
  g.box(cx - 15, 4, cz - 11, cx - 7, 12, cz - 4, wetCobble);
  g.box(cx + 7, 3, cz + 6, cx + 14, 10, cz + 13, wetCobble);

  // Multi-height sword-shaped sweetflag blades & diagonal golden-chartreuse spadix spikes across the 3 clumps
  for (let cIdx = 0; cIdx < tussocks.length; cIdx += 1) {
    const [bx0, by0, bz0, baseBonus] = tussocks[cIdx];
    const bladeCount = cIdx === 1 ? 8 : 6;
    for (let i = 0; i < bladeCount; i += 1) {
      const ang = (i / bladeCount) * Math.PI * 2 + cIdx * 0.65;
      const bladeH = 34 + baseBonus + (i % 3) * 4;
      const splay = 9 + (i % 3) * 4;
      const sx = bx0 + Math.cos(ang) * 2.2;
      const sz = bz0 + Math.sin(ang) * 2.2;
      const tx = sx + Math.cos(ang) * splay;
      const tz = sz + Math.sin(ang) * splay;
      const colFn = (u, v) => bladeStops[Math.max(0, Math.min(4, Math.floor(((v - by0) / bladeH) * 4) + (i & 1)))];

      sculptTaperedStem(
        g,
        [
          [sx, by0, sz],
          [sx + Math.cos(ang) * (splay * 0.45), by0 + bladeH * 0.6, sz + Math.sin(ang) * (splay * 0.45)],
          [tx, by0 + bladeH, tz],
        ],
        1.6,
        0.88,
        colFn
      );

      if (i % 3 === 0) {
        const mx = sx + Math.cos(ang) * (splay * 0.46);
        const my = by0 + Math.round(bladeH * 0.56);
        const mz = sz + Math.sin(ang) * (splay * 0.46);
        sculptTaperedStem(
          g,
          [[mx, my, mz], [mx + Math.cos(ang + 0.48) * 8.5, my + 10, mz + Math.sin(ang + 0.48) * 8.5]],
          1.9,
          1.25,
          spadixGold
        );
      }
    }
  }

  pruneDisconnected(g, cx + 1, 10, cz - 1);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W07 #6: c10_bir_forest_floor_moss_boulder (vs = 0.026m, originY = -0.312m <= -0.30m, asymmetric embedded moss crag, zero coaster disk!)
function buildForestFloorMossBoulderW07(id, ctx) {
  const vs = 0.026;
  const originY = -0.312;
  const g = grid(83, 70, 75, vs);
  const cx = 41;
  const cz = 37;
  const graniteLight = paint('ashlar', 0x8e918b);
  const graniteDark = paint('ashlar', 0x565955);
  const velvetMoss = dualPaint('thatch', 0x3b6e28, 'thatch', 0x65a30d, 3);
  const sageLichen = paint('plaster', 0xb5cf9e);
  const birchRoot = makeBirchBarkShader();

  // 3 asymmetric L/Y-angled embedded bedrock roots plunging to y = 0..1 (minY = -0.312m <= -0.30m, deep open bays, zero coaster disk!)
  g.box(cx - 23, 0, cz - 16, cx - 6, 20, cz - 2, graniteDark);
  g.box(cx - 10, 2, cz - 8, cx + 11, 32, cz + 9, (x, y, z) => (x + z > cx + cz ? graniteLight(x, y, z) : graniteDark(x, y, z)));
  g.box(cx + 7, 0, cz + 4, cx + 23, 18, cz + 19, graniteLight);
  g.box(cx - 7, 1, cz + 8, cx + 5, 16, cz + 22, graniteDark);

  // Stepped glaciated granite crag blocks & ridge crest rising to y = 52 with velvet moss & lichen mantle
  g.box(cx - 14, 14, cz - 11, cx + 6, 40, cz + 5, (x, y, z) =>
    y > 31 ? velvetMoss(x, y, z) : graniteLight(x, y, z)
  );
  g.ellipsoid(cx - 3, 42, cz - 2, 12.5, 11.5, 10.5, (x, y, z) => {
    if (y > 44) {
      return (Math.floor(x / 4) + Math.floor(z / 4)) % 4 === 0 ? sageLichen(x, y, z) : velvetMoss(x, y, z);
    }
    return x > cx - 3 ? graniteLight(x, y, z) : graniteDark(x, y, z);
  });
  g.ellipsoid(cx + 13, 21, cz + 10, 9.5, 8.2, 8.5, (x, y, z) => (y > 24 ? velvetMoss(x, y, z) : graniteLight(x, y, z)));

  // Gnarled creeping whitebirch surface root clasping the boulder cleft & plunging to y = 1
  sculptTaperedStem(
    g,
    [[cx - 25, 1, cz + 12], [cx - 12, 17, cz + 8], [cx - 1, 28, cz + 7], [cx + 12, 16, cz - 8], [cx + 20, 1, cz - 15]],
    3.4,
    1.7,
    birchRoot
  );

  // Crevice woodland fern fronds sprouting from the high mossy granite fissure up to y = 65
  for (let f = 0; f < 5; f += 1) {
    const fa = f * 1.24 + 0.3;
    stampFrondVane(
      g,
      [cx + 3, 43, cz - 1],
      [cx + 3 + Math.cos(fa) * 11, 63, cz - 1 + Math.sin(fa) * 10],
      [cx + 3 + Math.cos(fa) * 7, 52, cz - 1 + Math.sin(fa) * 7],
      velvetMoss,
      sageLichen,
      0.9
    );
  }

  pruneDisconnected(g, cx, 14, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

/* ============================================================================
 * V3.2 Wave W08 (Carbon-02 / L018) Coaster-Disk Removal & Deep Root Grounding
 * for Final 6 Shrubs & Woodland Herbs:
 * - c10_bir_red_twig_dogwood_shrub (originY = -0.242m <= -0.22m)
 * - c10_bir_woodshade_honeysuckle_bush (originY = -0.231m <= -0.22m)
 * - c10_bir_viburnum_white_bloom_shrub (originY = -0.230m <= -0.22m)
 * - c10_bir_purple_elderberry_thicket (originY = -0.250m <= -0.22m)
 * - c10_bir_marigold_dandelion_tuft (originY = -0.200m <= -0.20m)
 * - c10_bir_mottled_saxifrage_rosette (originY = -0.200m <= -0.20m)
 * ========================================================================== */

function sculptW08DividedShrubRoots(g, cx, cz, collarY, spurs, rootFn, mossStops, rockBox = null) {
  g.ellipsoid(cx, collarY - 1, cz, 7.2, 4.2, 6.6, rootFn);
  for (let r = 0; r < spurs.length; r += 1) {
    const [ang, reach, tipY] = spurs[r];
    const bend = (r % 2 === 0 ? 1 : -1) * 4.5;
    const mx = cx + Math.cos(ang) * (reach * 0.52) - Math.sin(ang) * bend * 0.5;
    const mz = cz + Math.sin(ang) * (reach * 0.52) + Math.cos(ang) * bend * 0.5;
    const tx = cx + Math.cos(ang) * reach - Math.sin(ang) * bend;
    const tz = cz + Math.sin(ang) * reach + Math.cos(ang) * bend;
    sculptTaperedStem(g, [[cx, collarY, cz], [mx, Math.max(4, collarY - 5), mz], [tx, tipY, tz]], 3.1, 1.45, rootFn);
    if (r % 2 === 0) {
      g.ellipsoid(mx, Math.max(5, collarY - 3), mz, 3.6, 2.0, 3.4, (u, v, w) => mossStops[(u + v + w) % mossStops.length]);
    }
  }
  if (rockBox) {
    const [x0, y0, z0, x1, y1, z1] = rockBox;
    g.box(x0, y0, z0, x1, y1, z1, (u, v) => ((u + v) & 1 ? 0x686e73 : 0x50555a));
    g.box(x0 + 1, y1, z0 + 1, x1 - 1, y1 + 1, z1 - 1, (u, w) => mossStops[(u + w) % mossStops.length]);
  }
}

function stampW08QuantizedLobe(g, lx, ly, lz, rx, ry, rz, stops, gx = 4, gy = 3, gz = 4) {
  const n = stops.length;
  g.ellipsoid(lx, ly, lz, rx, ry, rz, (u, v, w) => {
    const patch = ((Math.floor(u / gx) * 3 + Math.floor(w / gz) * 5 + Math.floor(v / gy) * 2) % 3 + 3) % 3;
    const grad = Math.floor(((v - (ly - ry)) / Math.max(2, ry * 2)) * (n - 2));
    return stops[Math.max(0, Math.min(n - 1, grad + patch - 1))];
  });
}

// W08 #1: c10_bir_red_twig_dogwood_shrub (vs = 0.022m, originY = -0.242m <= -0.22m, multi-cane red dogwood roots, zero base disk!)
function buildRedTwigDogwoodShrubW08(id, ctx) {
  const vs = 0.022;
  const originY = -0.242;
  const g = grid(95, 98, 91, vs);
  const cx = 47;
  const cz = 45;
  const rootStops = [0x592226, 0x73292f, 0x42181b, 0x8c2d35];
  const rootWood = (x, y, z) => rootStops[(Math.floor(x / 2) + Math.floor(y / 3) + Math.floor(z / 2)) & 3];
  const caneStops = [0x9e1c24, 0xc4252f, 0xe11d48, 0x7d171e];
  const crimsonCane = (x, y, z) => caneStops[(Math.floor(x / 2) + Math.floor(y / 4) + Math.floor(z / 2)) & 3];
  const mossStops = [0x36632a, 0x4d8237, 0x679e46];
  const leafStops = [0x1b421e, 0x2b5e2d, 0x417d3b, 0x5c9e4c, 0x7ec262, 0xa3db7d];
  const corymbStops = [0xe2e8f0, 0xf1f5f9, 0xffffff];

  sculptW08DividedShrubRoots(
    g,
    cx,
    cz,
    11,
    [
      [0.2, 26, 0],
      [1.24, 19, 1],
      [2.32, 27, 0],
      [3.46, 18, 1],
      [4.52, 25, 0],
      [5.48, 20, 1],
    ],
    rootWood,
    mossStops,
    null
  );
  // Organic mossy granite boulder nestled beside the root crown (replaces flat rectangular box)
  g.ellipsoid(cx - 13, 6, cz + 12, 5.8, 5.0, 5.2, (x, y, z) => (((x + y + z) & 1) ? 0x686e73 : 0x50555a));
  g.ellipsoid(cx - 13, 10, cz + 11, 4.4, 2.0, 4.0, (u, v, w) => mossStops[(u + v + w) % 3]);

  // 15 vivid coral-crimson dogwood canes with varied curved heights, forked twigs & layered asymmetric leaf/bloom sprays
  for (let i = 0; i < 15; i += 1) {
    const jitter = Math.sin(i * 2.7) * 0.14;
    const ang = (i / 15) * Math.PI * 2 + 0.18 + jitter;
    const isOuter = i % 2 === 0;
    const reach = (isOuter ? 30 : 19) + (i % 4) * 2.2;
    const topY = (isOuter ? 54 : 74) + ((i * 7) % 13) - 4;
    const mx = cx + Math.cos(ang - 0.1) * (reach * 0.5);
    const mz = cz + Math.sin(ang - 0.1) * (reach * 0.5);
    const tx = cx + Math.cos(ang + 0.12) * reach;
    const tz = cz + Math.sin(ang + 0.12) * reach;

    sculptTaperedStem(
      g,
      [[cx + Math.cos(ang) * 2, 10, cz + Math.sin(ang) * 2], [mx, Math.round(topY * 0.5), mz], [tx, topY, tz]],
      2.2,
      1.1,
      crimsonCane
    );

    // Secondary forked sub-twig fanning outward for irregular natural shrub silhouette
    const forkAng = ang + (i % 2 === 0 ? 0.42 : -0.38);
    const fx = mx + Math.cos(forkAng) * (9 + (i % 3) * 2);
    const fz = mz + Math.sin(forkAng) * (9 + (i % 3) * 2);
    const fy = Math.round(topY * 0.72) + (i % 5);
    sculptTaperedStem(g, [[mx, Math.round(topY * 0.5), mz], [fx, fy, fz]], 1.45, 0.9, crimsonCane);

    // Asymmetric layered leaf sprays (zero spherical lollipop balls!)
    const lobes = [
      [tx, topY - 2, tz, 6.8 + (i % 3) * 0.9, 3.6, 5.4 + ((i + 1) % 3) * 0.8],
      [tx + Math.cos(ang + 0.9) * 5.2, topY + 1.5, tz + Math.sin(ang + 0.9) * 4.8, 5.2, 2.8, 4.4],
      [tx + Math.cos(ang - 1.1) * 4.6, topY - 4.2, tz + Math.sin(ang - 1.1) * 4.6, 4.8, 2.6, 4.2],
      [fx, fy - 1, fz, 5.6, 2.9, 4.6],
    ];
    for (let li = 0; li < lobes.length; li += 1) {
      const [lx, ly, lz, rx, ry, rz] = lobes[li];
      stampW08QuantizedLobe(g, lx, ly, lz, rx, ry, rz, leafStops);
    }

    // Irregular flat-topped white dogwood corymb clusters nestled asymmetrically on outer tips & fork
    const bx = tx + Math.cos(ang + 0.35) * 3.0;
    const bz = tz + Math.sin(ang + 0.35) * 2.8;
    g.ellipsoid(bx, topY + 2.8, bz, 3.8, 1.5, 3.2, (u, v, w) => corymbStops[(u + v + w) % 3]);
    g.ellipsoid(bx - Math.cos(ang) * 3.6, topY + 1.2, bz - Math.sin(ang) * 3.2, 2.8, 1.3, 2.4, (u, v, w) => corymbStops[(u + v + w) % 3]);
    if (i % 2 === 0) {
      g.ellipsoid(fx + 1, fy + 2.4, fz - 1, 2.6, 1.2, 2.4, (u, v, w) => corymbStops[(u + v + w) % 3]);
    }
    g.ellipsoid(bx + 1.5, topY + 3.8, bz - 1, 1.3, 1.1, 1.3, 0xd9f99d);
  }

  pruneDisconnected(g, cx, 10, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W08 #2: c10_bir_woodshade_honeysuckle_bush (vs = 0.021m, originY = -0.231m <= -0.22m, divided honeysuckle roots, zero base disk!)
function buildWoodshadeHoneysuckleBushW08(id, ctx) {
  const vs = 0.021;
  const originY = -0.231;
  const g = grid(93, 92, 89, vs);
  const cx = 46;
  const cz = 44;
  const stemStops = [0x594a3b, 0x6e5c4a, 0x87725e, 0x45382c];
  const peelingStem = (x, y, z) => stemStops[(Math.floor(x / 2) + Math.floor(y / 3) + Math.floor(z / 2)) & 3];
  const mossStops = [0x336129, 0x497d36, 0x639945];
  const sageStops = [0x1e4527, 0x2e6138, 0x44804c, 0x62a165, 0x86c284, 0xadd9a7];

  sculptW08DividedShrubRoots(
    g,
    cx,
    cz,
    11,
    [
      [0.28, 25, 0],
      [1.46, 18, 1],
      [2.64, 26, 0],
      [3.88, 19, 0],
      [5.06, 24, 1],
    ],
    peelingStem,
    mossStops,
    [cx + 8, 4, cz - 15, cx + 16, 12, cz - 7]
  );

  for (let i = 0; i < 14; i += 1) {
    const ang = i * 2.39 + 0.25;
    const reach = i < 4 ? 12 : i < 9 ? 22 : 31;
    const topY = i < 4 ? 75 - i * 2 : i < 9 ? 59 - (i % 3) * 4 : 43 - (i % 3) * 3;
    const tx = cx + Math.cos(ang) * reach;
    const tz = cz + Math.sin(ang) * (reach * 0.95);

    sculptTaperedStem(
      g,
      [[cx, 10, cz], [cx + Math.cos(ang) * (reach * 0.5), Math.round(topY * 0.6), cz + Math.sin(ang) * (reach * 0.5)], [tx, topY, tz]],
      2.1,
      1.05,
      peelingStem
    );
    stampW08QuantizedLobe(g, tx, topY, tz, 10.6, 7.2, 10.2, sageStops);

    // Paired bicolored silver-white & butter-gold honeysuckle blooms + twin ruby berries
    for (const pairSide of [-1, 1]) {
      const fx = Math.round(tx + Math.cos(ang + pairSide * 0.32) * 6.5);
      const fz = Math.round(tz + Math.sin(ang + pairSide * 0.32) * 6.5);
      const fy = topY + 4 + (pairSide > 0 ? 1 : 0);
      const bloomCol = pairSide < 0 ? 0xf8fafc : 0xfacc15;
      strand(g, [[tx, topY + 1, tz], [fx, fy, fz], [fx + Math.round(Math.cos(ang) * 3.5), fy + 3, fz + Math.round(Math.sin(ang) * 3.5)]], bloomCol, 1.25);
      g.set(fx + Math.round(Math.cos(ang) * 4), fy + 4, fz + Math.round(Math.sin(ang) * 4), 0xf59e0b);
    }
    if (i % 2 === 0) {
      g.ellipsoid(tx, topY - 4, tz + 5, 1.8, 1.8, 1.8, 0xdc2626);
    }
  }

  pruneDisconnected(g, cx, 10, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W08 #3: c10_bir_viburnum_white_bloom_shrub (vs = 0.023m, originY = -0.230m <= -0.22m, divided viburnum root crown, zero base disk!)
function buildViburnumWhiteBloomShrubW08(id, ctx) {
  const vs = 0.023;
  const originY = -0.23;
  const g = grid(99, 100, 95, vs);
  const cx = 49;
  const cz = 47;
  const stemStops = [0x52463b, 0x66584a, 0x7a6a5a, 0x3f352c];
  const greyStem = (x, y, z) => stemStops[(Math.floor(x / 2) + Math.floor(y / 3) + Math.floor(z / 2)) & 3];
  const mossStops = [0x35632a, 0x4c8037, 0x679e46];
  const leafStops = [0x1a3d1f, 0x29592d, 0x3c753c, 0x55944f, 0x74b366, 0x99cf82];
  const snowStops = [0xdbe4ef, 0xf1f5f9, 0xffffff];

  sculptW08DividedShrubRoots(
    g,
    cx,
    cz,
    10,
    [
      [0.16, 27, 0],
      [1.22, 20, 1],
      [2.28, 28, 0],
      [3.38, 19, 1],
      [4.44, 26, 0],
      [5.46, 21, 1],
    ],
    greyStem,
    mossStops,
    [cx - 16, 4, cz - 15, cx - 8, 12, cz - 7]
  );

  // Staggered 3-tier viburnum branching with snowball-white flower heads & ruby berry clusters
  const tiers = [
    [36, 33, 7],
    [58, 24, 6],
    [79, 14, 4],
  ];
  for (let tIdx = 0; tIdx < tiers.length; tIdx += 1) {
    const [tierY, rad, count] = tiers[tIdx];
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + tIdx * 0.52;
      const yLocal = tierY + ((i % 3) - 1) * 2;
      const mx = cx + Math.cos(ang) * (rad * 0.46);
      const mz = cz + Math.sin(ang) * (rad * 0.46);
      const tx = cx + Math.cos(ang) * rad;
      const tz = cz + Math.sin(ang) * rad;

      sculptTaperedStem(g, [[cx, 10 + tIdx * 9, cz], [mx, yLocal - 5, mz], [tx, yLocal, tz]], 2.4 - tIdx * 0.25, 1.15, greyStem);
      stampW08QuantizedLobe(g, tx, yLocal + 1, tz, 11.2, 5.4, 10.6, leafStops);
      g.ellipsoid(tx, yLocal + 6, tz, 6.2, 4.6, 6.0, (u, v, w) => snowStops[(Math.floor(u / 3) + Math.floor(v / 2) + Math.floor(w / 3)) % 3]);
      if (tIdx <= 1 && i % 2 === 0) {
        g.ellipsoid(tx + Math.cos(ang) * 5.5, yLocal - 2, tz + Math.sin(ang) * 5.5, 2.3, 2.0, 2.3, 0xdc2626);
      }
    }
  }
  sculptTaperedStem(g, [[cx, 10, cz], [cx + 2, 48, cz - 1], [cx, 86, cz]], 3.0, 1.5, greyStem);
  g.ellipsoid(cx, 90, cz, 8.0, 5.4, 8.0, (u, v, w) => snowStops[(Math.floor(u / 3) + Math.floor(v / 2) + Math.floor(w / 3)) % 3]);

  pruneDisconnected(g, cx, 10, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W08 #4: c10_bir_purple_elderberry_thicket (vs = 0.025m, originY = -0.250m <= -0.22m, corky elderberry root claws, zero base disk!)
function buildPurpleElderberryThicketW08(id, ctx) {
  const vs = 0.025;
  const originY = -0.25;
  const g = grid(99, 106, 95, vs);
  const cx = 49;
  const cz = 47;
  const barkStops = [0x4f4235, 0x635343, 0x7d6b58, 0x91806c];
  const corkyBark = (x, y, z) => barkStops[(Math.floor(x / 2) + Math.floor(y / 3) + Math.floor(z / 2)) & 3];
  const mossStops = [0x336129, 0x4a7d36, 0x649c45];
  const elderStops = [0x1c3f1e, 0x2c5c2c, 0x427a3c, 0x5e9c50, 0x80bd68, 0xa4d984];
  const berryStops = [0x240b4d, 0x3b1278, 0x581c87, 0x9f1239];

  sculptW08DividedShrubRoots(
    g,
    cx,
    cz,
    10,
    [
      [0.24, 28, 0],
      [1.28, 20, 1],
      [2.36, 29, 0],
      [3.44, 19, 1],
      [4.5, 27, 0],
      [5.52, 21, 1],
    ],
    corkyBark,
    mossStops,
    [cx + 8, 4, cz + 8, cx + 17, 12, cz + 16]
  );

  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2 + 0.2;
    const reach = i % 2 === 0 ? 32 : 21;
    const topY = i % 2 === 0 ? 68 + (i % 3) * 5 : 88 + (i % 3) * 4;
    const mx = cx + Math.cos(ang) * (reach * 0.5);
    const mz = cz + Math.sin(ang) * (reach * 0.5);
    const tx = cx + Math.cos(ang + 0.1) * reach;
    const tz = cz + Math.sin(ang + 0.1) * reach;

    sculptTaperedStem(g, [[cx, 10, cz], [mx, Math.round(topY * 0.58), mz], [tx, topY, tz]], 2.5, 1.2, corkyBark);
    stampW08QuantizedLobe(g, tx, topY + 2, tz, 11.4, 7.4, 11.0, elderStops);

    // Drooping magenta-stemmed umbels of glossy purple-black elderberries + creamy elderflower cymes
    const ux = Math.round(tx + Math.cos(ang) * 6.5);
    const uz = Math.round(tz + Math.sin(ang) * 6.5);
    strand(g, [[tx, topY + 1, tz], [ux, topY - 4, uz]], berryStops[3], 1.15);
    g.ellipsoid(ux, topY - 8, uz, 5.2, 4.6, 5.2, (x, y, z) =>
      y > topY - 6 ? berryStops[3] : berryStops[(x + y + z) % 3]
    );
    if (i % 3 === 0) {
      g.ellipsoid(tx - Math.cos(ang) * 4, topY + 9, tz - Math.sin(ang) * 4, 4.8, 2.2, 4.8, 0xfefce8);
    }
  }

  pruneDisconnected(g, cx, 10, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W08 #5: c10_bir_marigold_dandelion_tuft (vs = 0.020m, originY = -0.200m, multi-clump dandelion & marigold taproots, zero base disk!)
function buildMarigoldDandelionTuftW08(id, ctx) {
  const vs = 0.02;
  const originY = -0.2;
  const g = grid(75, 68, 71, vs);
  const cx = 37;
  const cz = 35;
  const loamStops = [0x3b2a1e, 0x4f3828, 0x291c14];
  const mossStops = [0x2c5c27, 0x457d35, 0x629e44];
  const birchBark = makeBirchBarkShader();
  const jaggedLeaf = paint('thatch', 0x26632b);
  const hollowScape = paint('thatch', 0x73ab4b);
  const marigoldBloom = dualPaint('glaze', 0xfacc15, 'glaze', 0xf97316, 2);
  const puffballDown = dualPaint('plaster', 0xf8fafc, 'plaster', 0xcbd5e1, 2);

  // 3 staggered unequal dandelion-and-marigold root tussocks + 4 deep taproot spurs plunging to y = 0..1 (zero base coaster disk!)
  sculptTaperedStem(g, [[cx - 19, 0, cz + 15], [cx - 10, 10, cz + 8], [cx + 1, 12, cz - 1], [cx + 12, 10, cz - 9], [cx + 20, 1, cz - 16]], 3.8, 1.7, (u, v, w) =>
    v < 6 ? loamStops[(u + w) % 3] : mossStops[(u + v) % 3]
  );
  sculptTaperedStem(g, [[cx + 1, 11, cz - 1], [cx + 10, 6, cz + 9], [cx + 17, 0, cz + 16]], 3.2, 1.5, (u, v, w) =>
    v < 6 ? loamStops[(u + w) % 3] : mossStops[(u + v) % 3]
  );
  sculptTaperedStem(g, [[cx - 16, 1, cz - 13], [cx - 7, 13, cz - 8], [cx + 5, 16, cz - 8]], 3.4, 2.2, birchBark);
  g.box(cx - 15, 4, cz - 14, cx - 8, 12, cz - 7, (u, v) => ((u + v) & 1 ? 0x5e656b : 0x788087));

  const stems = [
    [cx - 11, 10, cz + 9, 28, false],
    [cx + 11, 10, cz - 9, 26, true],
    [cx + 9, 9, cz + 9, 24, false],
    [cx - 2, 12, cz, 36, false],
    [cx + 5, 13, cz - 2, 39, true],
    [cx - 7, 15, cz - 7, 32, true],
    [cx + 3, 17, cz - 8, 36, false],
  ];

  for (let i = 0; i < stems.length; i += 1) {
    const [sx, by, sz, sh, isPuff] = stems[i];
    for (let l = 0; l < 4; l += 1) {
      const la = l * 1.57 + i * 0.36;
      stampFrondVane(
        g,
        [sx, by + 1, sz],
        [sx + Math.cos(la) * 8.5, by + 6, sz + Math.sin(la) * 8.5],
        [sx + Math.cos(la) * 5.5, by + 3, sz + Math.sin(la) * 5.5],
        jaggedLeaf,
        hollowScape,
        0.84
      );
    }
    const topY = by + sh;
    const tx = sx + (i % 2 === 0 ? 2 : -2);
    sculptTaperedStem(g, [[sx, by + 1, sz], [tx, topY, sz]], 1.3, 1.0, hollowScape);
    if (isPuff) {
      g.ellipsoid(tx, topY + 2, sz, 4.6, 4.6, 4.6, puffballDown);
      g.ellipsoid(tx, topY + 2, sz, 2.0, 2.0, 2.0, 0x64748b);
    } else {
      g.ellipsoid(tx, topY - 1, sz, 2.9, 1.8, 2.9, jaggedLeaf);
      g.ellipsoid(tx, topY + 1, sz, 5.0, 2.5, 5.0, marigoldBloom);
    }
  }

  pruneDisconnected(g, cx, 12, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

// W08 #6: c10_bir_mottled_saxifrage_rosette (vs = 0.020m, originY = -0.200m, fractured rock-crevice saxifrage rosettes, zero base disk!)
function buildMottledSaxifrageRosetteW08(id, ctx) {
  const vs = 0.02;
  const originY = -0.2;
  const g = grid(73, 66, 69, vs);
  const cx = 36;
  const cz = 34;
  const graniteDark = paint('ashlar', 0x525759);
  const graniteLight = paint('ashlar', 0x7c8285);
  const mossStops = [0x2b5929, 0x427836, 0x5e9647];
  const mottledLeaf = (x, y, z) =>
    Math.abs(x - z) % 4 === 0 ? paint('plaster', 0xcbe3d2)(x, y, z) : paint('thatch', 0x2c6142)(x, y, z);
  const burgundyBack = paint('glaze', 0x70243c);
  const redPanicleStem = paint('glaze', 0x9f1239);
  const starryBloom = dualPaint('plaster', 0xfdf2f8, 'glaze', 0xf9a8d4, 2);

  // Organic tapered & chamfered damp granite scree boulders plunging to y = 0..1 (zero flat box walls!)
  const stoneMottle = (x, y, z) => {
    const h = Math.sin(x * 0.71 + y * 0.53 + z * 0.67) + Math.cos(x * 0.37 - y * 0.41 + z * 0.29);
    return h > 0.15 ? graniteLight(x, y, z) : graniteDark(x, y, z);
  };
  const boulders = [
    [cx - 13, cz + 10, 10.5, 9.5, 16],
    [cx - 1, cz + 1, 11.2, 9.8, 24],
    [cx + 11, cz - 10, 11.0, 10.2, 30],
    [cx - 7, cz - 9, 8.8, 8.4, 21],
    [cx + 8, cz + 11, 8.2, 7.6, 10],
  ];
  for (let bi = 0; bi < boulders.length; bi += 1) {
    const [bx, bz, rx0, rz0, topH] = boulders[bi];
    for (let y = 0; y <= topH; y += 1) {
      const t = y / topH;
      // Wide grounded base flaring into bevelled tapered summit
      const scale = t < 0.25 ? 1.15 - t * 0.4 : Math.max(0.62, 1.05 - Math.pow((t - 0.25) / 0.75, 1.45) * 0.42);
      const rx = rx0 * scale;
      const rz = rz0 * scale;
      const shiftX = (t - 0.3) * (bi % 2 === 0 ? 1.8 : -1.4);
      const shiftZ = (t - 0.3) * (bi % 3 === 0 ? -1.4 : 1.2);
      for (let x = Math.floor(bx + shiftX - rx - 1); x <= Math.ceil(bx + shiftX + rx + 1); x += 1) {
        for (let z = Math.floor(bz + shiftZ - rz - 1); z <= Math.ceil(bz + shiftZ + rz + 1); z += 1) {
          const dx = (x - (bx + shiftX)) / rx;
          const dz = (z - (bz + shiftZ)) / rz;
          const warp = Math.sin(x * 0.48 + z * 0.39 + y * 0.27) * 0.14;
          const d = Math.hypot(dx, dz);
          if (d > 1.0 + warp) continue;
          const isMossCap = y >= topH - 1 && bi === 2 && d < 0.88;
          g.set(x, y, z, isMossCap ? mossStops[(x + z) % 3] : stoneMottle(x, y, z));
        }
      }
    }
  }
  // Fibrous red-tinted creeping saxifrage stolons bridging the rock fissures & rooting to y = 1
  sculptTaperedStem(g, [[cx - 14, 15, cz + 11], [cx - 1, 23, cz + 1], [cx + 11, 29, cz - 9]], 1.8, 1.3, redPanicleStem);
  sculptTaperedStem(g, [[cx - 6, 13, cz + 5], [cx + 8, 9, cz + 12], [cx + 15, 1, cz + 16]], 2.0, 1.2, graniteDark);

  const rosettes = [
    [cx - 13, 16, cz + 10, 20],
    [cx + 8, 10, cz + 11, 22],
    [cx - 1, 24, cz + 1, 25],
    [cx - 7, 21, cz - 9, 23],
    [cx + 11, 30, cz - 10, 25],
  ];

  for (let i = 0; i < rosettes.length; i += 1) {
    const [rx, ry, rz, panicleH] = rosettes[i];
    // Layered radiating scalloped rosette leaves with burgundy undersides
    g.ellipsoid(rx, ry, rz, 5.4, 1.5, 5.4, burgundyBack);
    for (let lf = 0; lf < 7; lf += 1) {
      const la = (lf / 7) * Math.PI * 2 + i * 0.5;
      const lx = rx + Math.cos(la) * 4.4;
      const lz = rz + Math.sin(la) * 4.4;
      g.ellipsoid(lx, ry + 0.8, lz, 2.8, 1.1, 2.6, burgundyBack);
      g.ellipsoid(lx, ry + 1.8, lz, 2.6, 1.2, 2.4, mottledLeaf);
    }
    g.ellipsoid(rx, ry + 1.8, rz, 4.4, 1.6, 4.4, mottledLeaf);

    const topY = ry + panicleH;
    strand(g, [[rx, ry + 2, rz], [rx, topY, rz]], redPanicleStem, 1.0);
    for (let b = 0; b < 4; b += 1) {
      const ba = b * 1.57 + i * 0.4;
      const by = topY - 6 + (b % 2) * 4;
      const fx = Math.round(rx + Math.cos(ba) * 4.8);
      const fz = Math.round(rz + Math.sin(ba) * 4.8);
      strand(g, [[rx, by - 2, rz], [fx, by, fz]], redPanicleStem, 0.85);
      g.ellipsoid(fx, by + 1, fz, 2.1, 1.8, 2.1, starryBloom);
    }
    g.ellipsoid(rx, topY + 1, rz, 2.3, 1.9, 2.3, starryBloom);
  }

  pruneDisconnected(g, cx, 14, cz);
  return finishW02P2Submerged(id, g, ctx, originY);
}

/* ============================================================================
 * Part 2/2 Registry (18 Species) & Descriptor Upgrader -> Full-Pack 36/36
 * ========================================================================== */

export const BIRCH_FOREST_PART2_CONFIGS = Object.freeze({
  c10_bir_red_twig_dogwood_shrub: { vs: 0.022, originY: -0.242, span: [81, 97, 80], build: buildRedTwigDogwoodShrubW08 },
  c10_bir_woodshade_honeysuckle_bush: { vs: 0.021, originY: -0.231, span: [83, 85, 75], build: buildWoodshadeHoneysuckleBushW08 },
  c10_bir_viburnum_white_bloom_shrub: { vs: 0.023, originY: -0.23, span: [85, 96, 85], build: buildViburnumWhiteBloomShrubW08 },
  c10_bir_purple_elderberry_thicket: { vs: 0.025, originY: -0.25, span: [85, 106, 85], build: buildPurpleElderberryThicketW08 },
  c10_bir_amber_barberry_thicket: { vs: 0.02, originY: -0.18, span: [74,80,71], build: buildAmberBarberryThicketW02 },
  c10_bir_ivy_wrapped_tree_stump: { vs: 0.028, originY: -0.308, span: [87, 116, 89], build: buildIvyWrappedTreeStumpW07 },
  c10_bir_broadleaf_wood_fern_clump: { vs: 0.021, originY: -0.189, span: [61,60,61], build: buildBroadleafWoodFernClumpW02 },
  c10_bir_fiddlehead_plume_fern: { vs: 0.02, originY: -0.2, span: [57, 68, 56], build: buildFiddleheadPlumeFernW07 },
  c10_bir_clover_wildflower_sward: { vs: 0.02, span: [59, 51, 56], build: buildCloverWildflowerSward },
  c10_bir_bluebell_meadow_tuft: { vs: 0.021, originY: -0.189, span: [46,57,42], build: buildBluebellMeadowTuftW02 },
  c10_bir_glade_white_daisy_patch: { vs: 0.021, span: [57, 58, 54], build: buildGladeWhiteDaisyPatch },
  c10_bir_marigold_dandelion_tuft: { vs: 0.02, originY: -0.2, span: [44, 59, 36], build: buildMarigoldDandelionTuftW08 },
  c10_bir_mossy_fallen_birch_log: { vs: 0.025, span: [79, 56, 53], build: buildMossyFallenBirchLog },
  c10_bir_fungi_rotting_wood_stump: { vs: 0.024, originY: -0.264, span: [55, 70, 55], build: buildFungiRottingWoodStumpW07 },
  c10_bir_leaf_litter_seedpod_mat: { vs: 0.02, originY: -0.2, span: [56, 56, 41], build: buildLeafLitterSeedpodMatW07 },
  c10_bir_creekbank_sweetflag_clump: { vs: 0.023, originY: -0.207, span: [59, 74, 52], build: buildCreekbankSweetflagClumpW07 },
  c10_bir_mottled_saxifrage_rosette: { vs: 0.02, originY: -0.2, span: [42, 61, 36], build: buildMottledSaxifrageRosetteW08 },
  c10_bir_forest_floor_moss_boulder: { vs: 0.026, originY: -0.312, span: [52, 64, 39], build: buildForestFloorMossBoulderW07 },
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
  if (typeof cfg.originY === 'number') {
    const [w, h, d] = cfg.span.map((n) => +(n * cfg.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: +(-w / 2).toFixed(5), y: cfg.originY, z: +(-d / 2).toFixed(5) }),
      max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + cfg.originY).toFixed(5), z: +(d / 2).toFixed(5) }),
    });
    const colliders = Object.freeze(
      (entry.colliders || []).map((c) =>
        c.bounds
          ? Object.freeze({
              ...c,
              bounds: Object.freeze({
                min: Object.freeze({ x: +(bounds.min.x * 0.7).toFixed(3), y: 0, z: +(bounds.min.z * 0.7).toFixed(3) }),
                max: Object.freeze({ x: +(bounds.max.x * 0.7).toFixed(3), y: +(Math.max(0.2, bounds.max.y * 0.8)).toFixed(3), z: +(bounds.max.z * 0.7).toFixed(3) }),
              }),
            })
          : c
      )
    );
    return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
      allowSubmergedBelowZero: true,
      bounds,
      colliders,
    });
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
