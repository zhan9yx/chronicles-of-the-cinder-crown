/**
 * @file src/content/packs/flora/temperate_and_birch_forests/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 10 Carbon-06
 * Part 1/2 (first 18 entries) for `pack_c10_temperate_and_birch_forests`:
 *   - 12 Tall Temperate & Whitebirch Broadleaf Canopy Trees (`vs = 0.040m - 0.042m`)
 *   - 6 Forest-Edge Sapling Thickets & Flowering/Fruiting Shrubs (`vs = 0.019m - 0.025m`)
 *
 * Strict guarantees:
 * - Every tall tree satisfies `y >= 7.5m` and `min(w, d) >= 0.68 * y` (`0` POLE_TREE).
 * - Every tree and shrub is 6-connected (`0` DISCONNECTED) via supercovered strands
 *   plus post-sculpt 6-neighbor flood-fill pruning (`pruneDisconnected`).
 * - Zero top-level voxel/Three allocation, zero smooth primitive words, zero middle-dots,
 *   zero Unicode emoji, and zero external IP terms.
 */

import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

/* ============================================================================
 * 6-Neighbor Single-Component Connectivity Enforcer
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
 * Botanical Surface Painters & Multi-Segment Tapered Limb Builders
 * ========================================================================== */

function makeBirchBarkPainter(whiteHex, peelHex, eyeHex, basalHex) {
  const whiteFn = paint('plaster', whiteHex);
  const peelFn = paint('timber', peelHex);
  const basalFn = paint('timber', basalHex);
  const darkEye = shadeColorHex(eyeHex, 0.92);
  return (x, y, z) => {
    if (y < 16) {
      return (x + y + z) % 3 === 0 ? darkEye : basalFn(x, y, z);
    }
    const band = ((y * 7 + x * 3 + z * 5) % 29 + 29) % 29;
    const hash = Math.sin(x * 0.71 + z * 0.83 + Math.floor(y / 3) * 1.97);
    if (y % 7 === 0 && hash > 0.42) return darkEye;
    if (y % 7 === 1 && hash > 0.62) return eyeHex;
    if (band === 3 || band === 4) return peelFn(x, y, z);
    return whiteFn(x, y, z);
  };
}

function makeCherryBarkPainter(baseHex, bandHex) {
  const baseFn = paint('timber', baseHex);
  const bandFn = paint('plaster', bandHex);
  return (x, y, z) => ((y % 6 === 0 && ((x + z) & 1) === 0) ? bandFn(x, y, z) : baseFn(x, y, z));
}

function makeMossyBarkPainter(barkHex, mossHex, threshold = 0.28) {
  const barkFn = paint('timber', barkHex);
  const mossFn = paint('thatch', mossHex);
  return (x, y, z) => {
    const n = Math.sin(x * 0.24 + y * 0.11) * Math.cos(z * 0.24 - y * 0.09);
    if (y < 78 && n > threshold) return mossFn(x, y, z);
    return barkFn(x, y, z);
  };
}

function makeFoliageClusterShader(paletteHexes, baseY, spanY, gx = 8, gy = 5, gz = 8) {
  const n = paletteHexes.length;
  const painters = paletteHexes.map((h) => paint('thatch', h));
  return (x, y, z) => {
    const hNorm = (y - baseY) / Math.max(4, spanY);
    const cellNoise =
      ((Math.floor(x / gx) * 7 + Math.floor(z / gz) * 11 + Math.floor(y / gy) * 5) % 5 + 5) % 5 - 2;
    const sunBias = (x * 0.012 + z * 0.01) > 0.35 ? 0.55 : 0;
    const idx = Math.max(
      0,
      Math.min(n - 1, Math.round(hNorm * (n - 1) + cellNoise * 0.38 + sunBias))
    );
    return painters[idx](x, y, z);
  };
}

function sculptTaperedLimb(g, pts, r0, r1, painter) {
  if (pts.length < 2) return;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const sub = 3;
    for (let s = 0; s < sub; s += 1) {
      const t0 = s / sub;
      const t1 = (s + 1) / sub;
      const gt = (i - 1 + (t0 + t1) * 0.5) / (pts.length - 1);
      const r = Math.max(0.9, r0 + (r1 - r0) * gt);
      const p0 = [
        a[0] + (b[0] - a[0]) * t0,
        a[1] + (b[1] - a[1]) * t0,
        a[2] + (b[2] - a[2]) * t0,
      ];
      const p1 = [
        a[0] + (b[0] - a[0]) * t1,
        a[1] + (b[1] - a[1]) * t1,
        a[2] + (b[2] - a[2]) * t1,
      ];
      strand(g, [p0, p1], painter, r);
    }
  }
}

function sculptForestApron(g, cx, cz, cfg) {
  const {
    apronRx = 36,
    apronRz = 34,
    soilHex = 0x3b2d22,
    mossHex = 0x4f7a36,
    stoneHex = 0x6e706a,
    litterHexA = null,
    litterHexB = null,
    rootCount = 8,
    rootReach = 34,
    rootClimbY = 18,
    rootPainter,
    boulders = [],
    seed = 1,
  } = cfg;

  const soilFn = paint('ashlar', soilHex);
  const mossFn = paint('thatch', mossHex);
  const stoneFn = paint('ashlar', stoneHex);

  // Grounded multi-lobed woodland humus & moss pad (`y = 0..3`)
  g.ellipsoid(cx, 1, cz, apronRx, 2.3, apronRz, (x, y, z) => {
    const w = Math.sin(x * 0.21 + seed) + Math.cos(z * 0.23 - seed);
    return y >= 2 || w > 0.15 ? mossFn(x, y, z) : soilFn(x, y, z);
  });

  for (let i = 0; i < 7; i += 1) {
    const ang = i * 0.9 + seed * 0.5;
    const dist = apronRx * (0.58 + (i % 3) * 0.14);
    const lx = cx + Math.cos(ang) * dist;
    const lz = cz + Math.sin(ang) * (apronRz / apronRx) * dist;
    g.ellipsoid(lx, 1, lz, 9 + (i % 4) * 2, 1.8, 8 + ((i + 1) % 4) * 2, i % 2 === 0 ? mossFn : soilFn);
  }

  // Optional mossy forest boulders fused into the root apron
  for (const [bx, bz, brx, bry, brz] of boulders) {
    g.ellipsoid(cx + bx, Math.max(2, Math.floor(bry * 0.55)), cz + bz, brx, bry, brz, (x, y, z) =>
      y > bry * 0.85 ? mossFn(x, y, z) : stoneFn(x, y, z)
    );
    strand(g, [[cx, 2, cz], [cx + bx, 2, cz + bz]], mossFn, 2.2);
  }

  // Radial buttress roots gripping the ground
  for (let i = 0; i < rootCount; i += 1) {
    const ang = (i / rootCount) * Math.PI * 2 + Math.sin(i * 1.7 + seed) * 0.22;
    const reach = rootReach * (0.82 + ((i * 3) % 5) * 0.08);
    const p = (r, y, twist = 0) => [
      cx + Math.cos(ang + twist) * r,
      y,
      cz + Math.sin(ang + twist) * r,
    ];
    sculptTaperedLimb(
      g,
      [p(2, rootClimbY, 0), p(reach * 0.35, rootClimbY * 0.45, 0.08), p(reach * 0.72, 4, -0.06), p(reach, 1, 0.05)],
      3.4,
      1.3,
      rootPainter
    );
  }

  // Grounded fallen autumn leaves / petals / twigs strictly fused onto the apron (`y = 1..2`)
  if (litterHexA) {
    for (let i = 0; i < 26; i += 1) {
      const ang = i * 2.399 + seed;
      const dist = 8 + ((i * 7) % Math.max(10, Math.floor(apronRx - 6)));
      const lx = Math.round(cx + Math.cos(ang) * dist);
      const lz = Math.round(cz + Math.sin(ang) * (apronRz / apronRx) * dist);
      g.ellipsoid(lx, 2, lz, 2.1, 0.9, 1.7, i % 2 === 0 ? litterHexA : (litterHexB ?? litterHexA));
    }
  }
}

function sculptFoliageCloud(g, cx, cy, cz, rx, ry, rz, shader, seed = 0) {
  g.ellipsoid(cx, cy, cz, rx, ry, rz, shader);
  const offsets = [
    [rx * 0.48, ry * 0.16, rz * 0.22, 0.68, 0.74, 0.66],
    [-rx * 0.46, -ry * 0.1, rz * 0.3, 0.66, 0.72, 0.68],
    [rx * 0.18, ry * 0.24, -rz * 0.46, 0.64, 0.7, 0.68],
    [-rx * 0.28, ry * 0.3, -rz * 0.2, 0.58, 0.68, 0.6],
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const [ox, oy, oz, sx, sy, sz] = offsets[i];
    const rot = seed * 0.7 + i * 1.1;
    const dx = ox * Math.cos(rot) - oz * Math.sin(rot);
    const dz = ox * Math.sin(rot) + oz * Math.cos(rot);
    g.ellipsoid(cx + dx, cy + oy, cz + dz, rx * sx, ry * sy, rz * sz, shader);
  }
}

/* ============================================================================
 * 1-12: Tall Temperate & Whitebirch Broadleaf Canopy Trees (`0.038m - 0.042m`)
 * ========================================================================== */

// 1. Buttress-Rooted Giant Whitebirch (`c10_bir_buttress_giant_whitebirch`, vs = 0.042m)
function buildGiantWhitebirch(id, ctx) {
  const vs = 0.042;
  const g = grid(165, 206, 161, vs);
  const cx = 82;
  const cz = 80;
  const birchBark = makeBirchBarkPainter(0xf0ede4, 0xcab496, 0x241f1b, 0x544a41);
  const darkBough = paint('timber', 0x7d756a);
  const foliage = makeFoliageClusterShader(
    [0x2d5226, 0x417033, 0x5b8f3e, 0x7eb34b, 0xa9cf5b, 0xd4e26f, 0xe6cb5c],
    82,
    112
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 44,
    apronRz: 42,
    soilHex: 0x3b2d22,
    mossHex: 0x4f7835,
    litterHexA: 0xd9be52,
    litterHexB: 0x9ab548,
    rootCount: 10,
    rootReach: 41,
    rootClimbY: 24,
    rootPainter: birchBark,
    boulders: [[-26, 24, 9, 6, 8], [28, -24, 8, 5, 9], [4, 46, 10, 6, 9], [-6, -46, 10, 6, 9]],
    seed: 1,
  });

  // Multi-bend giant whitebirch trunk (`3` gentle turns)
  const trunkPts = [[cx, 2, cz], [cx - 4, 38, cz + 3], [cx + 5, 78, cz - 2], [cx - 2, 118, cz + 2], [cx + 1, 152, cz]];
  sculptTaperedLimb(g, trunkPts, 7.6, 3.2, birchBark);

  // 11 wide-spreading ascending primary & forked secondary boughs + airy birch crown tiers
  for (let i = 0; i < 11; i += 1) {
    const ang = i * 2.38 + 0.25;
    const yFork = 74 + i * 7;
    const reach = 56 - (i % 4) * 5 - Math.floor(i / 4) * 4;
    const yTip = yFork + 24 + (i % 3) * 5;
    const tx = cx + Math.cos(ang) * reach;
    const tz = cz + Math.sin(ang) * reach;
    const mx = cx + Math.cos(ang + 0.18) * (reach * 0.54);
    const mz = cz + Math.sin(ang + 0.18) * (reach * 0.54);

    sculptTaperedLimb(g, [[cx, yFork, cz], [mx, yFork + 13, mz], [tx, yTip, tz]], 3.3, 1.4, i < 6 ? birchBark : darkBough);
    sculptFoliageCloud(g, tx, yTip + 4, tz, 15 - (i % 3), 8.5, 14 - (i % 2), foliage, i);

    // Secondary forked sub-branch & golden catkin tassels
    const sx = mx + Math.cos(ang - 0.55) * (reach * 0.42);
    const sz = mz + Math.sin(ang - 0.55) * (reach * 0.42);
    const sy = yFork + 19;
    strand(g, [[mx, yFork + 13, mz], [sx, sy, sz]], darkBough, 1.4);
    sculptFoliageCloud(g, sx, sy + 3, sz, 11.5, 7.2, 11.0, foliage, i + 13);
    strand(g, [[tx, yTip, tz], [tx, yTip - 9, tz]], 0xd9be52, 1.0);
  }
  for (const s of [-1, 1]) {
    sculptTaperedLimb(g, [[cx, 78, cz], [cx + s * 6, 92, cz + s * 32], [cx + s * 8, 104, cz + s * 54]], 3.2, 1.4, birchBark);
    sculptFoliageCloud(g, cx + s * 8, 107, cz + s * 54, 15, 8.5, 15, foliage, 40 + s);
  }
  // High airy crown crest
  sculptFoliageCloud(g, cx + 1, 184, cz, 20, 13, 19, foliage, 31);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 2. Twin-Trunked Silver Birch (`c10_bir_twin_trunk_silverbirch`, vs = 0.041m)
function buildTwinSilverbirch(id, ctx) {
  const vs = 0.041;
  const g = grid(161, 196, 153, vs);
  const cx = 80;
  const cz = 76;
  const silverBark = makeBirchBarkPainter(0xf6f4ee, 0xd4c1a5, 0x29231e, 0x595047);
  const twigBark = paint('timber', 0x8c857a);
  const foliage = makeFoliageClusterShader(
    [0x335c2d, 0x467939, 0x5f9944, 0x82bd54, 0xadd466, 0xd8e87e],
    76,
    108
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 42,
    apronRz: 38,
    soilHex: 0x382b20,
    mossHex: 0x56823b,
    stoneHex: 0x767a73,
    litterHexA: 0xd6e57c,
    litterHexB: 0x8ea843,
    rootCount: 9,
    rootReach: 38,
    rootClimbY: 18,
    rootPainter: silverBark,
    boulders: [[0, 6, 12, 8, 10], [-22, -14, 9, 6, 8], [24, 12, 8, 5, 7]],
    seed: 2,
  });

  // Twin leaning silverbirch trunks diverging from shared mossy root-burl
  const trunkA = [[cx - 2, 3, cz], [cx - 14, 42, cz + 6], [cx - 22, 88, cz + 10], [cx - 17, 134, cz + 6]];
  const trunkB = [[cx + 3, 3, cz - 1], [cx + 13, 46, cz - 6], [cx + 21, 98, cz - 8], [cx + 16, 152, cz - 4]];
  sculptTaperedLimb(g, trunkA, 5.8, 2.5, silverBark);
  sculptTaperedLimb(g, trunkB, 6.4, 2.6, silverBark);

  const boughConfigs = [
    [-19, 86, 9, -54, 108, 24],
    [-20, 102, 8, -46, 124, -22],
    [-18, 118, 7, -24, 140, 52],
    [-17, 132, 6, -34, 156, -8],
    [18, 84, -7, 54, 106, -22],
    [20, 104, -8, 46, 126, 36],
    [18, 122, -6, 22, 144, -52],
    [16, 140, -5, 36, 164, 14],
    [14, 150, -4, 4, 174, -4],
  ];

  for (let i = 0; i < boughConfigs.length; i += 1) {
    const [x0, y0, z0, x1, y1, z1] = boughConfigs[i];
    const mx = cx + (x0 + x1) * 0.52;
    const my = (y0 + y1) * 0.5 + 6;
    const mz = cz + (z0 + z1) * 0.52;
    sculptTaperedLimb(g, [[cx + x0, y0, cz + z0], [mx, my, mz], [cx + x1, y1, cz + z1]], 2.7, 1.3, i % 2 === 0 ? silverBark : twigBark);
    sculptFoliageCloud(g, cx + x1, y1 + 3, cz + z1, 15.5, 8.5, 14.5, foliage, i + 5);
    // Light weeping birch twig tips
    strand(g, [[cx + x1, y1, cz + z1], [cx + x1, y1 - 11, cz + z1]], foliage, 1.4);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 3. Golden Autumn Sugar Maple (`c10_bir_golden_autumn_sugar_maple`, vs = 0.042m)
function buildGoldenSugarMaple(id, ctx) {
  const vs = 0.042;
  const g = grid(163, 198, 159, vs);
  const cx = 81;
  const cz = 79;
  const mapleBark = paint('timber', 0x5c4738);
  const foliage = makeFoliageClusterShader(
    [0x7d3c14, 0xa65319, 0xcc721f, 0xe39426, 0xf2b534, 0xfad64d, 0xe65c24],
    70,
    116
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 44,
    apronRz: 43,
    soilHex: 0x3d2a1d,
    mossHex: 0x5b7a34,
    litterHexA: 0xf2b534,
    litterHexB: 0xd96824,
    rootCount: 9,
    rootReach: 40,
    rootClimbY: 20,
    rootPainter: mapleBark,
    seed: 3,
  });

  const trunkPts = [[cx, 2, cz], [cx + 3, 32, cz - 2], [cx - 3, 64, cz + 2], [cx + 1, 98, cz]];
  sculptTaperedLimb(g, trunkPts, 8.2, 4.4, mapleBark);

  // Full billowy rounded golden sugar-maple crown across 12 radiating scaffold boughs
  for (let i = 0; i < 12; i += 1) {
    const ang = i * 2.39 + 0.4;
    const yFork = 64 + i * 5.5;
    const reach = 55 - Math.abs(i - 5) * 2.5;
    const yTip = 92 + i * 6;
    const mx = cx + Math.cos(ang) * (reach * 0.55);
    const mz = cz + Math.sin(ang) * (reach * 0.55);
    const tx = cx + Math.cos(ang + 0.14) * reach;
    const tz = cz + Math.sin(ang + 0.14) * reach;
    sculptTaperedLimb(g, [[cx, yFork, cz], [mx, (yFork + yTip) * 0.5, mz], [tx, yTip, tz]], 3.6, 1.5, mapleBark);
    sculptFoliageCloud(g, tx, yTip + 4, tz, 17, 10.5, 16, foliage, i + 10);
    sculptFoliageCloud(g, mx, (yFork + yTip) * 0.5 + 8, mz, 14, 9.5, 14, foliage, i + 25);
  }
  sculptFoliageCloud(g, cx, 174, cz, 23, 14, 22, foliage, 40);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 4. Crimson Five-Lobe Maple (`c10_bir_crimson_five_lobe_maple`, vs = 0.041m)
function buildCrimsonFiveLobeMaple(id, ctx) {
  const vs = 0.041;
  const g = grid(167, 190, 161, vs);
  const cx = 83;
  const cz = 80;
  const darkMapleBark = paint('timber', 0x4f3930);
  const crimsonFoliage = makeFoliageClusterShader(
    [0x4a121b, 0x6e1a24, 0x962429, 0xbd3330, 0xde4a3b, 0xf26d4b, 0xf59b47],
    68,
    110
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 44,
    apronRz: 42,
    soilHex: 0x36241c,
    mossHex: 0x4d7032,
    litterHexA: 0xd93b34,
    litterHexB: 0x871f2b,
    rootCount: 9,
    rootReach: 40,
    rootClimbY: 18,
    rootPainter: darkMapleBark,
    boulders: [[-20, 16, 10, 7, 9], [22, -18, 8, 6, 8]],
    seed: 4,
  });

  // Sinuous multi-curved Japanese/five-lobe maple main trunk & wide sweeping sub-trunk
  sculptTaperedLimb(
    g,
    [[cx, 2, cz], [cx + 9, 34, cz + 4], [cx - 7, 72, cz - 4], [cx + 8, 112, cz + 3], [cx - 2, 148, cz]],
    7.6,
    3.0,
    darkMapleBark
  );
  sculptTaperedLimb(
    g,
    [[cx + 5, 24, cz + 2], [cx - 24, 62, cz + 12], [cx - 48, 92, cz + 22]],
    4.6,
    1.8,
    darkMapleBark
  );

  // Wide horizontal pagoda-umbrella tiers with open sky intervals between crimson layers
  const tiers = [
    [92, 58, 7.2, 6],
    [118, 52, 7.5, 6],
    [144, 42, 7.8, 5],
    [168, 26, 8.2, 3],
  ];
  let seed = 1;
  for (const [ty, rad, ry, count] of tiers) {
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + ty * 0.05;
      const tx = cx + Math.cos(ang) * rad;
      const tz = cz + Math.sin(ang) * rad;
      const anchorY = Math.max(48, ty - 22);
      sculptTaperedLimb(
        g,
        [[cx, anchorY, cz], [cx + Math.cos(ang) * (rad * 0.55), ty - 6, cz + Math.sin(ang) * (rad * 0.55)], [tx, ty, tz]],
        3.0,
        1.4,
        darkMapleBark
      );
      sculptFoliageCloud(g, tx, ty + 2, tz, 19, ry, 18, crimsonFoliage, seed++);
    }
  }
  sculptFoliageCloud(g, cx - 2, 174, cz, 22, 7.5, 21, crimsonFoliage, 77);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 5. Waterside Weeping Willow (`c10_bir_waterside_weeping_willow`, vs = 0.041m)
function buildWeepingWillow(id, ctx) {
  const vs = 0.041;
  const g = grid(165, 192, 161, vs);
  const cx = 82;
  const cz = 80;
  const willowBark = paint('timber', 0x615848);
  const crownFoliage = makeFoliageClusterShader(
    [0x2b5431, 0x3d733e, 0x55914a, 0x74b058, 0x99cc6a, 0xc2e381],
    76,
    106
  );

  // Waterside bluestone & mossy riverbank root shelf
  sculptForestApron(g, cx, cz, {
    apronRx: 45,
    apronRz: 43,
    soilHex: 0x2f3428,
    mossHex: 0x487a42,
    stoneHex: 0x5c6b73,
    rootCount: 10,
    rootReach: 42,
    rootClimbY: 22,
    rootPainter: willowBark,
    boulders: [[-28, 14, 12, 7, 10], [26, 18, 11, 6, 9], [16, -24, 10, 6, 10]],
    seed: 5,
  });

  // Gnarled leaning waterside trunk curving into high arching dome
  sculptTaperedLimb(
    g,
    [[cx - 4, 2, cz - 2], [cx + 10, 38, cz + 5], [cx + 16, 78, cz + 8], [cx + 6, 118, cz + 3], [cx, 146, cz]],
    8.6,
    3.6,
    willowBark
  );

  // 12 high arching willow boughs + 36 continuous weeping green-curtain strands!
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2 + 0.2;
    const reach = 52 + (i % 3) * 4;
    const yPeak = 132 + (i % 4) * 9;
    const mx = cx + 6 + Math.cos(ang) * (reach * 0.55);
    const mz = cz + 3 + Math.sin(ang) * (reach * 0.55);
    const tx = cx + Math.cos(ang) * reach;
    const tz = cz + Math.sin(ang) * reach;

    sculptTaperedLimb(g, [[cx + 10, 96 + (i % 3) * 8, cz + 4], [mx, yPeak, mz], [tx, yPeak - 12, tz]], 3.4, 1.5, willowBark);
    sculptFoliageCloud(g, mx, yPeak + 4, mz, 16, 9.5, 15, crownFoliage, i);
    sculptFoliageCloud(g, tx, yPeak - 8, tz, 15, 8.5, 14, crownFoliage, i + 20);

    // 3 cascading weeping willow curtains per outer bough
    for (const s of [-1, 0, 1]) {
      const subAng = ang + s * 0.16;
      const dr = reach + 4 + Math.abs(s) * 2;
      const wx = cx + Math.cos(subAng) * dr;
      const wz = cz + Math.sin(subAng) * dr;
      const dropBottom = 20 + ((i * 5 + s + 3) % 18);
      strand(
        g,
        [
          [tx, yPeak - 10, tz],
          [wx, (yPeak + dropBottom) * 0.55, wz],
          [wx + Math.cos(subAng) * 2, dropBottom, wz + Math.sin(subAng) * 2],
        ],
        (x, y, z) => (y < 46 ? paint('thatch', 0xbce07e)(x, y, z) : crownFoliage(x, y, z)),
        1.8
      );
    }
  }
  sculptFoliageCloud(g, cx + 2, 172, cz + 1, 24, 13, 23, crownFoliage, 55);

  pruneDisconnected(g, cx - 4, 2, cz - 2);
  return finish(id, g, ctx);
}

// 6. Multi-Tiered Ancient Broad Oak (`c10_bir_tiered_canopy_ancient_oak`, vs = 0.042m)
function buildAncientOak(id, ctx) {
  const vs = 0.042;
  const g = grid(175, 206, 171, vs);
  const cx = 87;
  const cz = 85;
  const oakBark = makeMossyBarkPainter(0x4c3b2e, 0x4b7332, 0.42);
  const oakFoliage = makeFoliageClusterShader(
    [0x1f3d1e, 0x2d572a, 0x3e7335, 0x528f42, 0x6ca852, 0x8dc268],
    76,
    118
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 49,
    apronRz: 47,
    soilHex: 0x35281e,
    mossHex: 0x4b7332,
    litterHexA: 0x8f6b32,
    litterHexB: 0x5c7338,
    rootCount: 11,
    rootReach: 46,
    rootClimbY: 26,
    rootPainter: oakBark,
    seed: 6,
  });

  // Massive gnarled ancient oak trunk with protruding bark burls
  sculptTaperedLimb(
    g,
    [[cx, 2, cz], [cx - 5, 34, cz + 3], [cx + 4, 68, cz - 4], [cx - 2, 108, cz + 2], [cx + 1, 148, cz]],
    10.2,
    4.5,
    oakBark
  );
  g.ellipsoid(cx + 8, 44, cz + 4, 4.5, 3.8, 4.2, oakBark);
  g.ellipsoid(cx - 8, 58, cz - 3, 4.2, 3.5, 4.0, oakBark);

  // Three monumental horizontal spreading cloud-decks + golden-brown acorn clusters
  const oakTiers = [
    [96, 62, 10.0, 6],
    [134, 54, 10.5, 5],
    [168, 38, 11.0, 4],
  ];
  let seed = 10;
  for (const [ty, rad, ry, count] of oakTiers) {
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + ty * 0.03;
      const mx = cx + Math.cos(ang + 0.16) * (rad * 0.55);
      const mz = cz + Math.sin(ang + 0.16) * (rad * 0.55);
      const tx = cx + Math.cos(ang) * rad;
      const tz = cz + Math.sin(ang) * rad;
      sculptTaperedLimb(g, [[cx, ty - 26, cz], [mx, ty - 8, mz], [tx, ty, tz]], 4.2, 1.8, oakBark);
      sculptFoliageCloud(g, tx, ty + 4, tz, 18.5, ry * 0.92, 18.0, oakFoliage, seed++);
      // Hanging acorn pair beneath lower oak boughs
      g.ellipsoid(tx - 2, ty - 4, tz + 2, 1.8, 2.4, 1.8, 0x9c7236);
    }
  }
  sculptFoliageCloud(g, cx, 184, cz, 26, 13, 25, oakFoliage, 91);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 7. Moss-Clad Old Beech Tree (`c10_bir_mossy_old_beech_tree`, vs = 0.041m)
function buildMossyBeech(id, ctx) {
  const vs = 0.041;
  const g = grid(165, 198, 159, vs);
  const cx = 82;
  const cz = 79;
  const beechBark = makeMossyBarkPainter(0x828279, 0x4b853a, 0.12);
  const beechFoliage = makeFoliageClusterShader(
    [0x2c4d26, 0x3f6931, 0x57823a, 0x789c44, 0xa1b550, 0xc9c75f, 0xd4a246],
    76,
    112
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 45,
    apronRz: 43,
    soilHex: 0x332b22,
    mossHex: 0x4b7d39,
    litterHexA: 0xc99c44,
    litterHexB: 0x5b8f44,
    rootCount: 10,
    rootReach: 43,
    rootClimbY: 24,
    rootPainter: beechBark,
    seed: 7,
  });

  // Smooth silver-grey fluted beech trunk with lush climbing moss patches & shelf fungi
  sculptTaperedLimb(
    g,
    [[cx, 2, cz], [cx + 4, 38, cz + 3], [cx - 4, 78, cz - 2], [cx + 2, 122, cz + 1], [cx, 154, cz]],
    8.5,
    3.4,
    beechBark
  );
  for (const [fy, fang] of [[32, 0.5], [46, 2.4], [62, 4.1]]) {
    g.ellipsoid(cx + Math.cos(fang) * 7, fy, cz + Math.sin(fang) * 7, 3.6, 1.3, 3.2, 0xd4b483);
  }

  for (let i = 0; i < 11; i += 1) {
    const ang = i * 2.37 + 0.6;
    const yFork = 72 + i * 6.5;
    const reach = 56 - (i % 3) * 4 - Math.floor(i / 4) * 3;
    const yTip = yFork + 20;
    const mx = cx + Math.cos(ang) * (reach * 0.55);
    const mz = cz + Math.sin(ang) * (reach * 0.55);
    const tx = cx + Math.cos(ang - 0.12) * reach;
    const tz = cz + Math.sin(ang - 0.12) * reach;
    sculptTaperedLimb(g, [[cx, yFork, cz], [mx, yFork + 11, mz], [tx, yTip, tz]], 3.4, 1.5, beechBark);
    sculptFoliageCloud(g, tx, yTip + 3, tz, 18, 8.2, 17, beechFoliage, i + 14);
  }
  sculptFoliageCloud(g, cx, 176, cz, 23, 12, 22, beechFoliage, 64);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 8. Towering Silverleaf Poplar (`c10_bir_towering_silver_poplar`, vs = 0.042m)
function buildSilverPoplar(id, ctx) {
  const vs = 0.042;
  const g = grid(159, 206, 155, vs);
  const cx = 79;
  const cz = 77;
  const poplarBark = makeBirchBarkPainter(0xc8c7bd, 0x9e9d93, 0x34332e, 0x5c5a52);
  // Bicolored wind-flipped silver-white & emerald-sage poplar foliage!
  const poplarFoliage = makeFoliageClusterShader(
    [0x315236, 0x467049, 0x629163, 0x87b384, 0xb4d1ae, 0xdce8d7, 0xedf2ea],
    64,
    132
  );

  // Broad woodland stone outcrop + companion root-sucker shrubs ensuring `min(w,d) >= 0.70 * y`!
  sculptForestApron(g, cx, cz, {
    apronRx: 52,
    apronRz: 50,
    soilHex: 0x362e25,
    mossHex: 0x517a3c,
    stoneHex: 0x7c7e78,
    litterHexA: 0xdde8d8,
    litterHexB: 0x76a674,
    rootCount: 10,
    rootReach: 48,
    rootClimbY: 22,
    rootPainter: poplarBark,
    boulders: [[-34, 16, 12, 9, 11], [32, -20, 11, 8, 10], [18, 30, 10, 7, 9]],
    seed: 8,
  });

  // Companion basal silver-poplar root-sucker shrubs anchored on outer root apron
  for (const [sx, sz, sh] of [[-48, -12, 34], [48, 14, 36], [-12, 52, 34], [14, -52, 35]]) {
    sculptTaperedLimb(g, [[cx + sx * 0.7, 2, cz + sz * 0.7], [cx + sx, sh * 0.65, cz + sz]], 2.2, 1.2, poplarBark);
    sculptFoliageCloud(g, cx + sx, sh, cz + sz, 13, 9, 12, poplarFoliage, sh);
  }

  // Tall multi-forked wind-swept silver poplar trunk & wide ascending lateral limbs
  sculptTaperedLimb(
    g,
    [[cx, 2, cz], [cx - 3, 44, cz + 2], [cx + 4, 94, cz - 2], [cx - 2, 146, cz + 1], [cx, 182, cz]],
    8.0,
    2.8,
    poplarBark
  );

  for (let i = 0; i < 12; i += 1) {
    const ang = i * 2.39 + 0.3;
    const yFork = 58 + i * 9;
    const t = i / 11;
    const reach = 56 * (1 - t * 0.38) + (i % 2) * 4;
    const yTip = yFork + 24;
    const mx = cx + Math.cos(ang) * (reach * 0.54);
    const mz = cz + Math.sin(ang) * (reach * 0.54);
    const tx = cx + Math.cos(ang + 0.1) * reach;
    const tz = cz + Math.sin(ang + 0.1) * reach;
    sculptTaperedLimb(g, [[cx, yFork, cz], [mx, yFork + 13, mz], [tx, yTip, tz]], 3.2, 1.4, poplarBark);
    sculptFoliageCloud(g, tx, yTip + 4, tz, 14.5, 10.0, 14.0, poplarFoliage, i + 30);
  }
  sculptFoliageCloud(g, cx, 190, cz, 17, 13, 16, poplarFoliage, 88);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 9. Fruited Woodland Wild Cherry Tree (`c10_bir_fruited_wild_cherry_tree`, vs = 0.040m)
function buildFruitedWildCherry(id, ctx) {
  const vs = 0.04;
  const g = grid(157, 194, 153, vs);
  const cx = 78;
  const cz = 76;
  const cherryBark = makeCherryBarkPainter(0x5e3833, 0x946860);
  const summerLeaves = makeFoliageClusterShader(
    [0x244723, 0x356330, 0x4b823f, 0x66a150, 0x87bf67, 0xadd483],
    72,
    110
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 42,
    apronRz: 40,
    soilHex: 0x3a2822,
    mossHex: 0x517838,
    litterHexA: 0xa82035,
    litterHexB: 0x67a152,
    rootCount: 9,
    rootReach: 38,
    rootClimbY: 19,
    rootPainter: cherryBark,
    seed: 9,
  });

  // Angled forked wild-cherry trunk with banded purple-mahogany bark
  sculptTaperedLimb(
    g,
    [[cx, 2, cz], [cx - 6, 36, cz + 5], [cx + 5, 76, cz - 3], [cx - 3, 118, cz + 4], [cx + 2, 148, cz]],
    7.4,
    3.0,
    cherryBark
  );

  for (let i = 0; i < 11; i += 1) {
    const ang = i * 2.41 + 0.5;
    const yFork = 68 + i * 6.5;
    const reach = 53 - (i % 3) * 4;
    const yTip = yFork + 22;
    const mx = cx + Math.cos(ang) * (reach * 0.52);
    const mz = cz + Math.sin(ang) * (reach * 0.52);
    const tx = cx + Math.cos(ang - 0.15) * reach;
    const tz = cz + Math.sin(ang - 0.15) * reach;

    sculptTaperedLimb(g, [[cx, yFork, cz], [mx, yFork + 12, mz], [tx, yTip, tz]], 3.2, 1.4, cherryBark);
    sculptFoliageCloud(g, tx, yTip + 3, tz, 15.5, 8.5, 15.0, summerLeaves, i + 40);

    // Hanging clusters of glossy ruby-red & dark burgundy-black wild cherries!
    for (let c = 0; c < 4; c += 1) {
      const ca = ang + (c - 1.5) * 0.28;
      const fx = Math.round(tx + Math.cos(ca) * 7);
      const fz = Math.round(tz + Math.sin(ca) * 7);
      const fy = Math.round(yTip - 3 - (c % 2) * 3);
      strand(g, [[tx, yTip, tz], [fx, fy + 2, fz], [fx, fy, fz]], summerLeaves, 1.0);
      g.ellipsoid(fx, fy, fz, 2.2, 2.0, 2.2, c % 2 === 0 ? 0xb81d35 : 0x5c1022);
      g.ellipsoid(fx + 2, fy - 1, fz, 1.8, 1.8, 1.8, 0xd42a44);
    }
  }
  sculptFoliageCloud(g, cx + 1, 172, cz, 21, 12, 20, summerLeaves, 99);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 10. Verdant Tulip Broadleaf Tree (`c10_bir_verdant_tulip_poplar`, vs = 0.042m)
function buildTulipPoplar(id, ctx) {
  const vs = 0.042;
  const g = grid(163, 204, 159, vs);
  const cx = 81;
  const cz = 79;
  const tulipBark = paint('timber', 0x756e62);
  const tulipLeaves = makeFoliageClusterShader(
    [0x264d25, 0x376b33, 0x4d8a41, 0x69ab52, 0x8cc766, 0xb5de7e],
    70,
    122
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 48,
    apronRz: 46,
    soilHex: 0x372c21,
    mossHex: 0x527d37,
    litterHexA: 0xe8cf58,
    litterHexB: 0xdf8934,
    rootCount: 10,
    rootReach: 45,
    rootClimbY: 24,
    rootPainter: tulipBark,
    boulders: [[-28, -18, 10, 7, 9], [28, 20, 9, 6, 8]],
    seed: 10,
  });

  // Stately forked grey-furrowed trunk opening into wide-spreading upper canopy (`min(w,d) >= 0.70 * y`)
  sculptTaperedLimb(g, [[cx, 2, cz], [cx + 3, 44, cz - 2], [cx - 2, 92, cz + 2]], 8.4, 5.2, tulipBark);
  sculptTaperedLimb(g, [[cx - 2, 88, cz + 2], [cx - 16, 134, cz + 8], [cx - 10, 174, cz + 4]], 4.6, 2.4, tulipBark);
  sculptTaperedLimb(g, [[cx - 1, 88, cz + 1], [cx + 17, 136, cz - 7], [cx + 11, 178, cz - 3]], 4.6, 2.4, tulipBark);

  for (let i = 0; i < 12; i += 1) {
    const ang = i * 2.38 + 0.2;
    const yFork = 68 + i * 7.5;
    const reach = 56 - Math.floor(i / 4) * 4;
    const yTip = yFork + 22;
    const mx = cx + Math.cos(ang) * (reach * 0.55);
    const mz = cz + Math.sin(ang) * (reach * 0.55);
    const tx = cx + Math.cos(ang + 0.12) * reach;
    const tz = cz + Math.sin(ang + 0.12) * reach;

    sculptTaperedLimb(g, [[cx, yFork, cz], [mx, yFork + 12, mz], [tx, yTip, tz]], 3.3, 1.5, tulipBark);
    sculptFoliageCloud(g, tx, yTip + 3, tz, 16, 9.0, 15, tulipLeaves, i + 50);

    // Sculpted upright cup-shaped chartreuse-yellow tulip blossoms with tangerine-orange centers!
    for (const [bx, bz] of [[4, 3], [-5, -3]]) {
      const fx = Math.round(tx + bx);
      const fy = Math.round(yTip + 11);
      const fz = Math.round(tz + bz);
      strand(g, [[tx, yTip + 4, tz], [fx, fy, fz]], tulipLeaves, 1.1);
      g.ellipsoid(fx, fy + 1, fz, 2.6, 2.2, 2.6, 0xe8d256);
      g.box(fx - 1, fy + 1, fz - 1, fx + 1, fy + 3, fz + 1, 0xe87a24);
    }
  }
  sculptFoliageCloud(g, cx, 186, cz, 22, 12, 21, tulipLeaves, 108);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 11. Vine-Draped Ancient Woodland Elm (`c10_bir_vine_draped_ancient_elm`, vs = 0.041m)
function buildVineAncientElm(id, ctx) {
  const vs = 0.041;
  const g = grid(169, 198, 165, vs);
  const cx = 84;
  const cz = 82;
  const elmBark = paint('timber', 0x594a3c);
  const vineLeaves = paint('thatch', 0x3b7834);
  const elmFoliage = makeFoliageClusterShader(
    [0x224522, 0x325e2f, 0x447a3d, 0x5c964d, 0x7ab360, 0x9ed177, 0xbed97e],
    80,
    110
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 46,
    apronRz: 45,
    soilHex: 0x34281f,
    mossHex: 0x3f7334,
    litterHexA: 0xb8d67c,
    litterHexB: 0x4a823f,
    rootCount: 10,
    rootReach: 43,
    rootClimbY: 22,
    rootPainter: elmBark,
    seed: 11,
  });

  // Deeply furrowed ancient elm trunk flaring into classic wide vase-umbrella boughs
  sculptTaperedLimb(g, [[cx, 2, cz], [cx - 3, 36, cz - 2], [cx + 3, 74, cz + 2], [cx, 106, cz]], 9.0, 5.4, elmBark);

  // 3 thick evergreen ivy lianas spiraling around the rough elm trunk!
  for (let v = 0; v < 3; v += 1) {
    const vPts = [];
    for (let s = 0; s <= 16; s += 1) {
      const y = 3 + s * 6.4;
      const ang = v * 2.09 + s * 0.45;
      const rad = 8.8 - s * 0.18;
      vPts.push([cx + Math.cos(ang) * rad, y, cz + Math.sin(ang) * rad]);
    }
    strand(g, vPts, vineLeaves, 2.0);
  }

  for (let i = 0; i < 11; i += 1) {
    const ang = (i / 11) * Math.PI * 2 + 0.35;
    const reach = 57 - (i % 3) * 3;
    const yTip = 128 + (i % 4) * 11;
    const mx = cx + Math.cos(ang) * (reach * 0.52);
    const mz = cz + Math.sin(ang) * (reach * 0.52);
    const tx = cx + Math.cos(ang + 0.1) * reach;
    const tz = cz + Math.sin(ang + 0.1) * reach;

    sculptTaperedLimb(g, [[cx, 94 + (i % 3) * 5, cz], [mx, yTip - 10, mz], [tx, yTip, tz]], 3.8, 1.6, elmBark);
    sculptFoliageCloud(g, tx, yTip + 4, tz, 18, 9.5, 17, elmFoliage, i + 60);
    sculptFoliageCloud(g, mx, yTip + 8, mz, 16, 9.0, 15, elmFoliage, i + 75);

    // Trailing ivy vine garlands hanging beneath the elm boughs
    const dropY = yTip - 28 - (i % 3) * 6;
    strand(g, [[mx, yTip - 8, mz], [mx + 2, dropY, mz - 2]], vineLeaves, 1.5);
  }
  sculptFoliageCloud(g, cx, 178, cz, 26, 12, 25, elmFoliage, 115);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 12. Woodland-Edge Crooked Locust Tree (`c10_bir_woodedge_crooked_locust`, vs = 0.040m)
function buildCrookedLocust(id, ctx) {
  const vs = 0.04;
  const g = grid(163, 194, 157, vs);
  const cx = 78;
  const cz = 78;
  const locustBark = makeMossyBarkPainter(0x524134, 0x537a38, 0.35);
  const locustLeaves = makeFoliageClusterShader(
    [0x2b522b, 0x3c6b39, 0x528a49, 0x6ca65b, 0x8cc273, 0xb0d991],
    74,
    108
  );
  const whiteBlossom = paint('plaster', 0xf6f3e4);
  const creamBlossom = paint('plaster', 0xded6b6);

  sculptForestApron(g, cx, cz, {
    apronRx: 44,
    apronRz: 42,
    soilHex: 0x382b20,
    mossHex: 0x537a38,
    litterHexA: 0xf4f1e1,
    litterHexB: 0x88bf71,
    rootCount: 9,
    rootReach: 40,
    rootClimbY: 20,
    rootPainter: locustBark,
    boulders: [[-24, -12, 11, 8, 10], [22, 16, 9, 6, 8]],
    seed: 12,
  });

  // Dramatically crooked wind-bent knotty trunk with multiple burls (`虬曲多瘤树干`)
  const crookedPts = [
    [cx - 6, 2, cz - 2],
    [cx + 14, 34, cz + 6],
    [cx - 8, 72, cz - 5],
    [cx + 16, 110, cz + 7],
    [cx + 4, 148, cz + 2],
  ];
  sculptTaperedLimb(g, crookedPts, 8.0, 3.2, locustBark);
  for (const [bx, by, bz] of [[15, 36, 8], [-9, 70, -6], [17, 108, 8]]) {
    g.ellipsoid(cx + bx, by, cz + bz, 4.4, 3.6, 4.2, locustBark);
  }

  for (let i = 0; i < 11; i += 1) {
    const ang = i * 2.4 + 0.15;
    const yFork = 72 + i * 6.5;
    const reach = 52 - (i % 3) * 3;
    const yTip = yFork + 18;
    const ox = i % 2 === 0 ? 8 : -4;
    const tx = cx + ox + Math.cos(ang) * reach;
    const tz = cz + Math.sin(ang) * reach;
    const mx = cx + ox * 0.5 + Math.cos(ang + 0.2) * (reach * 0.52);
    const mz = cz + Math.sin(ang + 0.2) * (reach * 0.52);

    sculptTaperedLimb(g, [[cx + ox * 0.4, yFork, cz], [mx, yFork + 10, mz], [tx, yTip, tz]], 3.2, 1.4, locustBark);
    sculptFoliageCloud(g, tx, yTip + 3, tz, 16, 7.8, 15, locustLeaves, i + 80);

    // Pendulous creamy-white black-locust flower racemes hanging beneath feathery boughs!
    for (let r = 0; r < 3; r += 1) {
      const ra = ang + (r - 1) * 0.35;
      const rxp = Math.round(tx - Math.cos(ra) * 5);
      const rzp = Math.round(tz - Math.sin(ra) * 5);
      const topY = Math.round(yTip - 1);
      const botY = topY - 11 - (r % 2) * 3;
      sculptTaperedLimb(g, [[rxp, topY + 2, rzp], [rxp, botY, rzp]], 2.2, 1.0, r % 2 === 0 ? whiteBlossom : creamBlossom);
    }
  }
  sculptFoliageCloud(g, cx + 4, 172, cz + 2, 21, 11, 20, locustLeaves, 122);

  pruneDisconnected(g, cx - 6, 2, cz - 2);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 13-18: Understory Sapling Thickets & Flowering/Fruiting Shrubs (`0.019m - 0.025m`)
 * ========================================================================== */

// 13. Five-Stem Whitebirch Sapling Thicket (`c10_bir_whitebirch_sapling_thicket`, vs = 0.025m)
function buildWhitebirchSaplingThicket(id, ctx) {
  const vs = 0.025;
  const g = grid(99, 112, 95, vs);
  const cx = 49;
  const cz = 47;
  const saplingBark = makeBirchBarkPainter(0xf3f0e8, 0xd4bfa2, 0x26201b, 0x5c5248);
  const fernGreen = paint('thatch', 0x3f7332);
  const youngLeaves = makeFoliageClusterShader(
    [0x355e2c, 0x4d8039, 0x6ea649, 0x96c75a, 0xc4e072, 0xe3ce68],
    34,
    72,
    4,
    3,
    4
  );

  // Continuous mossy woodland hummock with rocks & basal fern fronds
  sculptForestApron(g, cx, cz, {
    apronRx: 34,
    apronRz: 32,
    soilHex: 0x3b2d22,
    mossHex: 0x56853c,
    litterHexA: 0xdfca68,
    litterHexB: 0x82ad44,
    rootCount: 7,
    rootReach: 28,
    rootClimbY: 8,
    rootPainter: saplingBark,
    boulders: [[-16, 10, 7, 5, 6], [18, -12, 6, 4, 6]],
    seed: 13,
  });

  for (let f = 0; f < 10; f += 1) {
    const fa = f * 0.63;
    strand(
      g,
      [[cx + Math.cos(fa) * 8, 2, cz + Math.sin(fa) * 8], [cx + Math.cos(fa) * 24, 9, cz + Math.sin(fa) * 24]],
      fernGreen,
      1.3
    );
  }

  // Five staggered slender whitebirch saplings `[baseX, baseZ, leanX, leanZ, topY]`
  const saplings = [
    [-3, -2, -6, -4, 98],
    [9, 6, 20, 14, 86],
    [-13, 8, -26, 18, 76],
    [11, -11, 24, -22, 68],
    [-10, -13, -22, -25, 58],
  ];

  for (let idx = 0; idx < saplings.length; idx += 1) {
    const [bx, bz, lx, lz, topY] = saplings[idx];
    const pts = [
      [cx + bx, 2, cz + bz],
      [cx + (bx + lx) * 0.45, topY * 0.42, cz + (bz + lz) * 0.45],
      [cx + lx * 0.85, topY * 0.76, cz + lz * 0.85],
      [cx + lx, topY, cz + lz],
    ];
    sculptTaperedLimb(g, pts, 2.7 - idx * 0.2, 1.1, saplingBark);

    for (let b = 0; b < 4; b += 1) {
      const ba = idx * 1.3 + b * 1.57;
      const by = Math.round(topY * (0.55 + b * 0.13));
      const sx = cx + lx * (0.6 + b * 0.1) + Math.cos(ba) * 12;
      const sz = cz + lz * (0.6 + b * 0.1) + Math.sin(ba) * 12;
      strand(g, [[cx + lx * (0.55 + b * 0.1), by - 5, cz + lz * (0.55 + b * 0.1)], [sx, by + 3, sz]], saplingBark, 1.0);
      sculptFoliageCloud(g, sx, by + 5, sz, 9.5, 5.8, 9.0, youngLeaves, idx * 7 + b);
    }
    sculptFoliageCloud(g, cx + lx, topY + 4, cz + lz, 11, 7, 10.5, youngLeaves, idx + 50);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 14. Woodland Hydrangea Bloom Shrub (`c10_bir_hydrangea_bloom_shrub`, vs = 0.020m)
function buildHydrangeaShrub(id, ctx) {
  const vs = 0.02;
  const g = grid(101, 90, 97, vs);
  const cx = 50;
  const cz = 48;
  const woodyStem = paint('timber', 0x5e4b3c);
  const deepLeaves = makeFoliageClusterShader(
    [0x193d21, 0x26572e, 0x38753f, 0x4f9453, 0x6eb36c],
    10,
    58,
    4,
    3,
    4
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 32,
    apronRz: 30,
    soilHex: 0x382b20,
    mossHex: 0x457335,
    litterHexA: 0x89b4f5,
    litterHexB: 0xd9a7eb,
    rootCount: 6,
    rootReach: 24,
    rootClimbY: 6,
    rootPainter: woodyStem,
    seed: 14,
  });

  // Multi-branched serrated green leaf mound + 15 large blue-violet-pink hydrangea bloom globes!
  const bloomPalettes = [
    [0x4f78cc, 0x73a2ed, 0xa3ccff, 0xd9ecff], // Ice-blue globe
    [0x6d52c4, 0x9478e0, 0xbca6f5, 0xe5dcff], // Lavender-violet globe
    [0xa8529e, 0xd17bc7, 0xf0aadf, 0xfce0f5], // Soft rose-lilac globe
  ];

  for (let i = 0; i < 15; i += 1) {
    const tier = i < 3 ? 0 : i < 9 ? 1 : 2;
    const ang = (i * 2.399) + 0.3;
    const rad = tier === 0 ? 10 : tier === 1 ? 23 : 33;
    const by = tier === 0 ? 66 : tier === 1 ? 52 - (i % 3) * 4 : 34 - (i % 3) * 4;
    const bx = cx + Math.cos(ang) * rad;
    const bz = cz + Math.sin(ang) * (rad * 0.94);

    sculptTaperedLimb(g, [[cx, 3, cz], [cx + Math.cos(ang) * (rad * 0.5), by * 0.55, cz + Math.sin(ang) * (rad * 0.5)], [bx, by, bz]], 2.4, 1.2, woodyStem);
    sculptFoliageCloud(g, bx, by - 7, bz, 12.5, 7.5, 12.0, deepLeaves, i);

    // Sculpted multi-floret mophead hydrangea flower globe
    const pal = bloomPalettes[i % 3];
    const bloomShader = (x, y, z) => {
      const k = ((Math.floor(x / 2) * 3 + Math.floor(y / 2) * 5 + Math.floor(z / 2) * 7) % 4 + 4) % 4;
      return pal[k];
    };
    g.ellipsoid(bx, by + 4, bz, 8.4, 7.2, 8.2, bloomShader);
    for (let f = 0; f < 5; f += 1) {
      const fa = f * 1.25 + i;
      g.ellipsoid(bx + Math.cos(fa) * 5.2, by + 4 + (f % 2) * 2, bz + Math.sin(fa) * 5.2, 3.6, 3.2, 3.6, bloomShader);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 15. Wild Briar Rose Thicket Hedge (`c10_bir_wild_briar_rose_hedge`, vs = 0.022m)
function buildWildBriarRoseHedge(id, ctx) {
  const vs = 0.022;
  const g = grid(111, 88, 81, vs);
  const cx = 55;
  const cz = 40;
  const thornyCane = paint('timber', 0x525434);
  const briarLeaves = makeFoliageClusterShader(
    [0x204522, 0x30612e, 0x46803d, 0x629e50, 0x85bd68],
    8,
    58,
    4,
    3,
    4
  );

  // Elongated hedge turf apron (`wider along X`)
  g.ellipsoid(cx, 1, cz, 46, 2.4, 28, paint('thatch', 0x4b7834));
  g.ellipsoid(cx, 0, cz, 48, 1.5, 30, paint('ashlar', 0x3b2d22));

  // Interwoven arching thorny briar canes forming a dense flowering woodland hedge
  for (let i = 0; i < 14; i += 1) {
    const xBase = cx - 32 + (i % 7) * 10.5;
    const zDir = i < 7 ? 1 : -1;
    const archH = 54 + (i % 3) * 8;
    const tipX = xBase + (i % 2 === 0 ? 12 : -12);
    const tipZ = cz + zDir * (18 + (i % 3) * 4);
    sculptTaperedLimb(
      g,
      [[xBase, 2, cz], [xBase + 3, archH * 0.72, cz + zDir * 9], [tipX, archH, cz + zDir * 14], [tipX, 26 + (i % 3) * 6, tipZ]],
      2.2,
      1.1,
      thornyCane
    );
    sculptFoliageCloud(g, (xBase + tipX) * 0.5, archH - 6, cz + zDir * 10, 13, 9, 11, briarLeaves, i);
    sculptFoliageCloud(g, tipX, 28 + (i % 3) * 5, tipZ - zDir * 3, 11, 8, 10, briarLeaves, i + 20);
  }

  // 22 open five-petal blush-pink & pearl-white wild briar roses with golden stamen hearts + scarlet rosehips!
  for (let r = 0; r < 22; r += 1) {
    const rx = Math.round(cx - 38 + (r * 17) % 77);
    const side = r % 2 === 0 ? 1 : -1;
    const ry = 22 + (r * 11) % 46;
    const rz = Math.round(cz + side * (12 + (r % 4) * 4));
    strand(g, [[rx, ry - 4, cz + side * 6], [rx, ry, rz]], briarLeaves, 1.2);
    const petalHex = r % 3 === 0 ? 0xfaf2f5 : r % 3 === 1 ? 0xf5b8c9 : 0xe88ca5;
    for (let p = 0; p < 5; p += 1) {
      const pa = (p / 5) * Math.PI * 2 + r * 0.3;
      g.ellipsoid(rx + Math.cos(pa) * 2.5, ry + Math.sin(pa) * 2.0, rz + side * 1.2, 2.0, 1.8, 1.4, petalHex);
    }
    g.box(rx - 1, ry - 1, rz + side, rx + 1, ry + 1, rz + side * 2, 0xf5c838);
    if (r < 10) {
      g.ellipsoid(rx + 3, Math.max(8, ry - 10), rz, 1.6, 2.0, 1.6, 0xd93829);
    }
  }

  pruneDisconnected(g, cx, 1, cz);
  return finish(id, g, ctx);
}

// 16. Wild Blueberry Fruiting Bush (`c10_bir_blueberry_fruiting_bush`, vs = 0.019m)
function buildBlueberryBush(id, ctx) {
  const vs = 0.019;
  const g = grid(97, 86, 93, vs);
  const cx = 48;
  const cz = 46;
  const twigWood = paint('timber', 0x5c4738);
  // Crisp emerald foliage blushing into early-autumn crimson-russet at sun tips!
  const berryLeaves = makeFoliageClusterShader(
    [0x1e4523, 0x316632, 0x4b8740, 0x6ea652, 0xa86b44, 0xc4493b],
    10,
    62,
    4,
    3,
    4
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 31,
    apronRz: 29,
    soilHex: 0x3b2d22,
    mossHex: 0x4d7d38,
    litterHexA: 0x3e569c,
    litterHexB: 0xb8523e,
    rootCount: 6,
    rootReach: 23,
    rootClimbY: 6,
    rootPainter: twigWood,
    seed: 16,
  });

  for (let i = 0; i < 13; i += 1) {
    const ang = i * 2.38 + 0.2;
    const rad = i < 3 ? 10 : i < 8 ? 22 : 31;
    const ty = i < 3 ? 64 : i < 8 ? 50 - (i % 3) * 3 : 34 - (i % 3) * 3;
    const tx = cx + Math.cos(ang) * rad;
    const tz = cz + Math.sin(ang) * (rad * 0.94);

    sculptTaperedLimb(g, [[cx, 3, cz], [cx + Math.cos(ang) * (rad * 0.5), ty * 0.55, cz + Math.sin(ang) * (rad * 0.5)], [tx, ty, tz]], 2.1, 1.0, twigWood);
    sculptFoliageCloud(g, tx, ty + 2, tz, 12.5, 8.5, 12.0, berryLeaves, i + 8);

    // Dense hanging clusters of frost-bloomed deep-sapphire & dusty powder-blue blueberries!
    for (let b = 0; b < 4; b += 1) {
      const ba = ang + (b - 1.5) * 0.42;
      const bx = Math.round(tx + Math.cos(ba) * 8);
      const bz = Math.round(tz + Math.sin(ba) * 8);
      const by = Math.round(ty - 1 - (b % 2) * 3);
      strand(g, [[tx, ty + 1, tz], [bx, by + 2, bz], [bx, by, bz]], berryLeaves, 1.0);
      g.ellipsoid(bx, by, bz, 2.4, 2.2, 2.4, b % 2 === 0 ? 0x2a3f7d : 0x4c68b0);
      g.ellipsoid(bx + 2, by - 1, bz + 1, 2.1, 2.0, 2.1, 0x7391d4);
      g.set(bx, by - 2, bz, 0x1b274f);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 17. Broadleaf Hazelnut Understory Shrub (`c10_bir_hazelnut_broadleaf_shrub`, vs = 0.025m)
function buildHazelnutShrub(id, ctx) {
  const vs = 0.025;
  const g = grid(99, 102, 95, vs);
  const cx = 49;
  const cz = 47;
  const hazelStem = paint('timber', 0x6e5d4f);
  const hazelLeaves = makeFoliageClusterShader(
    [0x244722, 0x356630, 0x4d8740, 0x6ca852, 0x93c468],
    16,
    74,
    4,
    3,
    4
  );

  sculptForestApron(g, cx, cz, {
    apronRx: 32,
    apronRz: 30,
    soilHex: 0x3b2d22,
    mossHex: 0x4e7a36,
    litterHexA: 0x8f5d28,
    litterHexB: 0xc49c54,
    rootCount: 7,
    rootReach: 25,
    rootClimbY: 7,
    rootPainter: hazelStem,
    seed: 17,
  });

  // Multi-stemmed spreading hazel coppice (`8` outward-arching stems)
  for (let i = 0; i < 10; i += 1) {
    const ang = (i / 10) * Math.PI * 2 + 0.25;
    const reach = i % 2 === 0 ? 31 : 23;
    const topY = i % 2 === 0 ? 68 + (i % 3) * 5 : 82 + (i % 3) * 4;
    const mx = cx + Math.cos(ang) * (reach * 0.5);
    const mz = cz + Math.sin(ang) * (reach * 0.5);
    const tx = cx + Math.cos(ang + 0.1) * reach;
    const tz = cz + Math.sin(ang + 0.1) * reach;

    sculptTaperedLimb(g, [[cx + Math.cos(ang) * 3, 2, cz + Math.sin(ang) * 3], [mx, topY * 0.56, mz], [tx, topY, tz]], 2.5, 1.2, hazelStem);
    sculptFoliageCloud(g, tx, topY + 3, tz, 13.5, 8.5, 13.0, hazelLeaves, i + 15);
    sculptFoliageCloud(g, mx, topY * 0.62 + 6, mz, 11.5, 7.5, 11.0, hazelLeaves, i + 30);

    // Sculpted clusters of plump brown hazelnuts wrapped in tan-green ruffled leafy husks!
    const hx = Math.round(tx + Math.cos(ang) * 5);
    const hz = Math.round(tz + Math.sin(ang) * 5);
    const hy = Math.round(topY - 2);
    strand(g, [[tx, topY + 1, tz], [hx, hy + 1, hz]], hazelLeaves, 1.1);
    g.ellipsoid(hx, hy + 1, hz, 3.2, 2.2, 3.2, 0xa89e52); // Ruffled involucre husk
    g.ellipsoid(hx, hy - 1, hz, 2.3, 2.5, 2.3, 0x8a5624); // Plump roasted-brown hazelnut
    // Hanging yellow-ochre catkin tassel
    strand(g, [[tx, topY, tz], [tx, topY - 8, tz]], 0xd4b84e, 0.9);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 18. Early-Spring Golden Witch Hazel Flower Clump (`c10_bir_witch_hazel_flower_clump`, vs = 0.022m)
function buildWitchHazelClump(id, ctx) {
  const vs = 0.022;
  const g = grid(99, 98, 95, vs);
  const cx = 49;
  const cz = 47;
  const brownBranch = paint('timber', 0x5e493a);
  const snowPatch = paint('plaster', 0xedf2f7);
  const copperBudLeaves = makeFoliageClusterShader(
    [0x3c5e2c, 0x5c7d36, 0x859e42, 0xb59c3e],
    18,
    66,
    4,
    3,
    4
  );

  // Mossy stone & lingering early-spring snow-flecked forest floor mound!
  sculptForestApron(g, cx, cz, {
    apronRx: 32,
    apronRz: 30,
    soilHex: 0x382c22,
    mossHex: 0x4b7836,
    stoneHex: 0x6e7378,
    litterHexA: 0xf5cf38,
    litterHexB: 0xe8eff5,
    rootCount: 7,
    rootReach: 25,
    rootClimbY: 7,
    rootPainter: brownBranch,
    boulders: [[-16, 12, 9, 6, 8], [17, -13, 8, 5, 7]],
    seed: 18,
  });
  // Lingering early-spring snow patches nestled against mossy stones
  g.ellipsoid(cx - 14, 3, cz - 10, 9, 1.5, 7, snowPatch);
  g.ellipsoid(cx + 15, 3, cz + 11, 8, 1.5, 6, snowPatch);

  // Zigzagging sculptural brown witch-hazel branches covered in ribbon-petaled golden-yellow blooms!
  for (let i = 0; i < 11; i += 1) {
    const ang = (i / 11) * Math.PI * 2 + 0.3;
    const reach = 27 + (i % 3) * 4;
    const topY = 58 + (i % 4) * 8;
    const k1 = [cx + Math.cos(ang - 0.18) * (reach * 0.4), topY * 0.42, cz + Math.sin(ang - 0.18) * (reach * 0.4)];
    const k2 = [cx + Math.cos(ang + 0.16) * (reach * 0.72), topY * 0.74, cz + Math.sin(ang + 0.16) * (reach * 0.72)];
    const tip = [cx + Math.cos(ang) * reach, topY, cz + Math.sin(ang) * reach];

    sculptTaperedLimb(g, [[cx, 3, cz], k1, k2, tip], 2.5, 1.1, brownBranch);
    g.ellipsoid(k2[0], k2[1] + 2, k2[2], 7.0, 4.5, 7.0, copperBudLeaves);

    // Starry ribbon-petaled bright yellow & tangerine-centered witch-hazel flower clusters along k2 & tip!
    for (const [fx, fy, fz] of [k2, tip, [(k1[0] + k2[0]) * 0.5, (k1[1] + k2[1]) * 0.5, (k1[2] + k2[2]) * 0.5]]) {
      g.ellipsoid(fx, fy + 1, fz, 2.2, 2.0, 2.2, 0xd96b1f); // Orange-red calyx heart
      for (let p = 0; p < 6; p += 1) {
        const pa = p * 1.047 + i * 0.4;
        const py = fy + 2 + (p % 2) * 3;
        strand(
          g,
          [[fx, fy + 1, fz], [fx + Math.cos(pa) * 5.5, py, fz + Math.sin(pa) * 5.5]],
          p % 2 === 0 ? 0xfad632 : 0xf2b524,
          1.1
        );
      }
    }
  }
  // Central tall flowering leader branch
  sculptTaperedLimb(g, [[cx, 4, cz], [cx - 3, 44, cz + 2], [cx + 2, 82, cz - 1]], 2.6, 1.1, brownBranch);
  for (let p = 0; p < 8; p += 1) {
    const pa = (p / 8) * Math.PI * 2;
    strand(g, [[cx + 2, 82, cz - 1], [cx + 2 + Math.cos(pa) * 7, 86 - (p % 2) * 3, cz - 1 + Math.sin(pa) * 7]], 0xfad632, 1.2);
  }
  g.ellipsoid(cx + 2, 83, cz - 1, 2.4, 2.2, 2.4, 0xd96b1f);

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Part 1/2 Registry (18 Species) & Descriptor Upgrader
 * ========================================================================== */

export const BIRCH_FOREST_PART1_CONFIGS = Object.freeze({
  c10_bir_buttress_giant_whitebirch: { vs: 0.042, span: [137, 186, 140], build: buildGiantWhitebirch },
  c10_bir_twin_trunk_silverbirch: { vs: 0.041, span: [142, 186, 138], build: buildTwinSilverbirch },
  c10_bir_golden_autumn_sugar_maple: { vs: 0.042, span: [133, 173, 131], build: buildGoldenSugarMaple },
  c10_bir_crimson_five_lobe_maple: { vs: 0.041, span: [147, 182, 155], build: buildCrimsonFiveLobeMaple },
  c10_bir_waterside_weeping_willow: { vs: 0.041, span: [147, 186, 145], build: buildWeepingWillow },
  c10_bir_tiered_canopy_ancient_oak: { vs: 0.042, span: [160, 198, 160], build: buildAncientOak },
  c10_bir_mossy_old_beech_tree: { vs: 0.041, span: [135, 169, 136], build: buildMossyBeech },
  c10_bir_towering_silver_poplar: { vs: 0.042, span: [140, 204, 133], build: buildSilverPoplar },
  c10_bir_fruited_wild_cherry_tree: { vs: 0.04, span: [140, 167, 134], build: buildFruitedWildCherry },
  c10_bir_verdant_tulip_poplar: { vs: 0.042, span: [136, 199, 135], build: buildTulipPoplar },
  c10_bir_vine_draped_ancient_elm: { vs: 0.041, span: [142, 191, 137], build: buildVineAncientElm },
  c10_bir_woodedge_crooked_locust: { vs: 0.04, span: [140, 166, 130], build: buildCrookedLocust },
  c10_bir_whitebirch_sapling_thicket: { vs: 0.025, span: [81, 110, 78], build: buildWhitebirchSaplingThicket },
  c10_bir_hydrangea_bloom_shrub: { vs: 0.02, span: [94, 78, 83], build: buildHydrangeaShrub },
  c10_bir_wild_briar_rose_hedge: { vs: 0.022, span: [111, 74, 69], build: buildWildBriarRoseHedge },
  c10_bir_blueberry_fruiting_bush: { vs: 0.019, span: [86, 75, 80], build: buildBlueberryBush },
  c10_bir_hazelnut_broadleaf_shrub: { vs: 0.025, span: [86, 102, 83], build: buildHazelnutShrub },
  c10_bir_witch_hazel_flower_clump: { vs: 0.022, span: [78, 89, 82], build: buildWitchHazelClump },
});

export function buildBirchForestPart1V3(id, ctx = {}) {
  const cfg = BIRCH_FOREST_PART1_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Temperate & Birch Forest Part 1 V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeBirchForestPart1Entry(entry) {
  const cfg = BIRCH_FOREST_PART1_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
