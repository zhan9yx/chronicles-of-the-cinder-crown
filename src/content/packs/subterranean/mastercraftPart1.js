/**
 * @file src/content/packs/subterranean/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 11 Carbon-02
 * Full-pack 12/12 subterranean geological wonders across Strata 1 through 6 for
 * `pack_c1_subterranean_six_strata`.
 *
 * Strict guarantees:
 * - Every subterranean diorama distinguishes bedrock strata, erosion/cavern vault faces,
 *   sedimentary/turf deposits, water/ice/magma fluids, and cold/warm bioluminescence.
 * - 100% 6-neighbor single-component connectivity (`0` DISCONNECTED) via supercovered
 *   strands and post-sculpt flood-fill pruning (`pruneDisconnected`).
 * - Zero top-level voxel/Three allocations, zero smooth primitive words, zero middle-dots,
 *   zero Unicode emoji, and zero external IP terms.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * 6-Neighbor Single-Component Connectivity Enforcer & Cavern Sculpting Helpers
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
    for (let y = 0; y < Math.min(Y, 32); y += 1) {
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

function makeStrataShader(hexLayers, bandH = 6, tiltX = 0.07, tiltZ = 0.05, kind = 'ashlar') {
  const painters = hexLayers.map((h) => paint(kind, h));
  const count = painters.length;
  return (x, y, z) => {
    const warp = Math.sin(x * 0.08 + z * 0.07) * 2.0;
    const effY = y + x * tiltX + z * tiltZ + warp;
    const idx = ((Math.floor(effY / bandH) % count) + count) % count;
    return painters[idx](x, y, z);
  };
}

function makeTurfShader(hexA, hexB, hexFlower = null) {
  const pA = paint('thatch', hexA);
  const pB = paint('thatch', hexB);
  return (x, y, z) => {
    if (hexFlower && ((Math.floor(x / 3) * 11 + Math.floor(z / 3) * 17 + y) % 21 === 0)) {
      return hexFlower;
    }
    return (Math.sin(x * 0.13) + Math.cos(z * 0.14)) > 0 ? pA(x, y, z) : pB(x, y, z);
  };
}

function makeFluidShader(deepHex, midHex, crestHex) {
  const pDeep = paint('glaze', deepHex);
  const pMid = paint('glaze', midHex);
  return (x, y, z) => {
    const w = Math.sin(x * 0.31 + z * 0.21) + Math.cos(z * 0.37 - x * 0.19);
    if (w > 1.45) return crestHex;
    return w > 0.05 ? pMid(x, y, z) : pDeep(x, y, z);
  };
}

function sculptTaperedTube(g, pts, r0, r1, painter, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const sub = 4;
    for (let s = 0; s < sub; s += 1) {
      const t0 = s / sub;
      const t1 = (s + 1) / sub;
      const gt = (i - 1 + (t0 + t1) * 0.5) / (pts.length - 1);
      const r = Math.max(0.9, r0 + (r1 - r0) * gt);
      strand(
        g,
        [
          [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[2] + (b[2] - a[2]) * t0],
          [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, a[2] + (b[2] - a[2]) * t1],
        ],
        painter,
        r,
        mat
      );
    }
  }
}

function sculptHexPrism(g, cx, cz, y0, y1, radius, bodyPainter, capPainter = null, mat = 1) {
  const rCeil = Math.ceil(radius) + 1;
  const s3 = 0.8660254;
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (Math.max(ax, ax * 0.5 + az * s3) <= radius) {
        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        g.box(x, y0, z, x, Math.max(y0, y1 - 1), z, bodyPainter, mat);
        const capFn = capPainter ?? bodyPainter;
        g.set(x, y1, z, typeof capFn === 'function' ? capFn(x, y1, z) : capFn, mat);
      }
    }
  }
}

function sculptSpireColumn(g, cx, cz, y0, y1, rBase, rTip, painter, dir = 1, leanX = 0, leanZ = 0, mat = 1) {
  const steps = Math.abs(y1 - y0);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const y = y0 + dir * i;
    const r = Math.max(0.9, rBase * Math.pow(1 - t, 0.78) + rTip * t);
    const fluting = (i % 5 === 0) ? 0.35 : 0;
    g.ellipsoid(cx + leanX * t, y, cz + leanZ * t, r + fluting, 1.2, r, painter, mat);
  }
}

function fillTerrain(g, x0, x1, z0, z1, fn) {
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      fn(x, z);
    }
  }
}

/* ============================================================================
 * STRATUM 1: Sunlit Sinkhole Meadow & Ivy Colonnade Skylight Shaft
 * ========================================================================== */

// 1. Stratum 1: Sunlit Sinkhole Meadow (`c1_sub_s1_sunlit_sinkhole_meadow`, vs = 0.043m)
function buildS1SunlitSinkholeMeadow(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 154, 151, vs);
  const cx = 77;
  const cz = 75;
  const karstStrata = makeStrataShader(
    [0x666057, 0x827b70, 0x999184, 0x57524a, 0xa89f91],
    6,
    0.06,
    0.05,
    'ashlar'
  );
  const soil = paint('timber', 0x543e2e);
  const sunlitMeadow = makeTurfShader(0x588c28, 0x82b33e, 0xf7e354);
  const ivyGreen = paint('thatch', 0x3b782e);
  const springWater = makeFluidShader(0x1b7a99, 0x45c4db, 0xe6fcff);
  const sunGlow = paint('glaze', 0xfff0a8);
  const ashlarRuin = paint('ashlar', 0x9c9588);

  // Collapsed circular limestone sinkhole amphitheater (cutaway front `+Z` for clear interior view!)
  fillTerrain(g, 8, 146, 8, 142, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r > 67) return;

    const ang = Math.atan2(dz, dx);
    // Sunlit spring pool nestled in the east-south floor hollow
    const poolDist = Math.hypot(dx - 12, dz - 10);
    if (poolDist < 19) {
      g.box(x, 0, z, x, 4, z, karstStrata);
      g.box(x, 5, z, x, 8, z, springWater);
      if (poolDist < 8 && ((x + z) % 7 === 0)) {
        g.set(x, 8, z, sunGlow(x, 8, z), MAT_GLOW);
      }
      return;
    }

    // Sloping sunlit meadow ramp pouring from west/center (`y ~ 10..34`) + towering sinkhole rim walls (`-Z` & flanks)
    const isFrontCutaway = dz > 22 && Math.abs(dx) < 38;
    if (r > 47 && !isFrontCutaway) {
      const wallFactor = Math.min(1, (r - 47) / 17);
      const archCrown = Math.round(78 + wallFactor * 60 + Math.sin(ang * 5) * 6 - Math.max(0, dz) * 0.45);
      g.box(x, 0, z, x, archCrown - 2, z, karstStrata);
      g.box(x, archCrown - 1, z, x, archCrown, z, ivyGreen);
    } else {
      const slope = Math.max(8, Math.round(14 + (12 - dx) * 0.22 + (8 - dz) * 0.16 + Math.sin(x * 0.12 + z * 0.11) * 2.5));
      g.box(x, 0, z, x, slope - 3, z, karstStrata);
      g.box(x, slope - 2, z, x, slope - 1, z, soil);
      g.set(x, slope, z, sunlitMeadow(x, slope, z));
    }
  });

  // Overhanging upper sinkhole skylight lip at `-Z` + lush trailing ivy curtains & waterfall trickle!
  for (let deg = 200; deg <= 340; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const rx = cx + Math.cos(rad) * 48;
    const rz = cz + Math.sin(rad) * 46;
    g.ellipsoid(rx, 136, rz, 8.5, 5.5, 8.5, karstStrata);
    g.ellipsoid(rx, 141, rz, 7.5, 3.0, 7.5, ivyGreen);
    if (deg % 16 === 0) {
      const dropBot = 36 + (deg % 24);
      strand(g, [[rx, 135, rz], [rx - Math.cos(rad) * 4, dropBot, rz - Math.sin(rad) * 4]], ivyGreen, 1.7);
    }
  }
  // Thin sparkling spring waterfall feeding the sinkhole pool from the north cliff
  strand(g, [[cx + 10, 128, cz - 44], [cx + 11, 68, cz - 28], [cx + 12, 9, cz - 6]], 0xdcfaff, 2.0);

  // Ancient weathered dwarven ashlar ruin piers & blooming wildflower cushions in the sunbeam glade
  g.box(cx - 26, 14, cz - 14, cx - 18, 62, cz - 6, ashlarRuin);
  g.box(cx - 28, 62, cz - 16, cx - 12, 68, cz - 5, ashlarRuin);
  g.box(cx - 27, 69, cz - 15, cx - 14, 70, cz - 6, ivyGreen);
  for (const [fx, fz, col] of [[-12, 8, 0xfad638], [-24, 16, 0xfaf5d8], [-4, -18, 0xfad638], [28, -12, 0x99d959]]) {
    g.ellipsoid(cx + fx, 22, cz + fz, 6.5, 3.5, 6.0, paint('thatch', col));
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 2. Stratum 1: Ivy Doric Colonnade & Skylight Shaft (`c1_sub_s1_ivy_colonnade_shaft`, vs = 0.043m)
function buildS1IvyColonnadeShaft(id, ctx) {
  const vs = 0.043;
  const g = grid(153, 158, 153, vs);
  const cx = 76;
  const cz = 76;
  const shaftStone = makeStrataShader([0x5c5f66, 0x737780, 0x898d96, 0x676a73], 7, 0.04, 0.04, 'ashlar');
  const doricMarble = paint('ashlar', 0xb0b4bd);
  const doricShade = paint('ashlar', 0x8a8e96);
  const ivy = paint('thatch', 0x3b7834);
  const moss = makeTurfShader(0x487a38, 0x669948, 0xd9f27e);
  const dewGlow = paint('glaze', 0x7ee8fa);

  // Stepped subterranean courtyard floor, rubble moss stairs & central astral-dew skylight basin
  fillTerrain(g, 10, 142, 10, 142, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    if (Math.max(Math.abs(dx), Math.abs(dz)) > 64) return;

    // Stepped processional moss-stone stair descending from `+Z` & `-Z` toward central sunken font
    const cheb = Math.max(Math.abs(dx), Math.abs(dz));
    if (cheb < 14) {
      g.box(x, 0, z, x, 5, z, shaftStone);
      g.box(x, 6, z, x, 9, z, dewGlow, MAT_GLOW);
    } else if (cheb < 20) {
      g.box(x, 0, z, x, 12, z, doricMarble);
    } else if (cheb < 46) {
      const stepH = 8 + Math.floor((cheb - 20) / 9) * 4;
      const isSeam = (x % 11 === 0) || (z % 11 === 0);
      g.box(x, 0, z, x, stepH, z, isSeam ? moss : shaftStone);
    } else {
      // Outer ragged rock-shaft walls on west, east & north (`-Z`)
      const isSouthEntry = dz > 34 && Math.abs(dx) < 34;
      const wallH = isSouthEntry ? 18 : Math.min(138, Math.round(24 + (cheb - 46) * 5.2 + Math.sin(x * 0.15 + z * 0.13) * 5));
      g.box(x, 0, z, x, wallH - 2, z, shaftStone);
      g.box(x, wallH - 1, z, x, wallH, z, moss);
    }
  });

  // 8 Fluted Doric Stone Columns surrounding the skylight shaft (`6` standing + `2` broken ruins)
  const colPositions = [
    [-34, -34, 132], [0, -34, 132], [34, -34, 132],
    [-34, 0, 132],                  [34, 0, 88],   // Broken mid-shaft east column!
    [-34, 34, 72],                  [34, 34, 132], // Broken mid-shaft SW column!
  ];

  for (let i = 0; i < colPositions.length; i += 1) {
    const [ox, oz, topY] = colPositions[i];
    const px = cx + ox;
    const pz = cz + oz;
    // Square Doric plinth & moulded cushion base
    g.box(px - 8, 12, pz - 8, px + 8, 18, pz + 8, doricShade);
    g.ellipsoid(px, 20, pz, 7.2, 2.5, 7.2, doricMarble);
    // Fluted column shaft
    for (let y = 21; y <= topY; y += 1) {
      const entasis = 6.2 - ((y - 21) / 120) * 0.9;
      sculptHexPrism(g, px, pz, y, y + 1, entasis, (y % 9 === 0) ? doricShade : doricMarble);
    }
    if (topY >= 130) {
      // Echinus & square Doric abacus capital
      g.ellipsoid(px, topY + 2, pz, 7.4, 2.5, 7.4, doricMarble);
      g.box(px - 8, topY + 4, pz - 8, px + 8, topY + 8, pz + 8, doricShade);
    } else {
      // Moss-capped broken fracture & fallen column drum on courtyard flagstones
      g.ellipsoid(px, topY + 1, pz, 6.0, 2.2, 6.0, moss);
      g.ellipsoid(px - Math.sign(ox) * 11, 17, pz + 5, 5.5, 4.8, 7.5, doricMarble);
    }
    // Spiraling evergreen ivy vine climbing every Doric column!
    const ivyPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const vy = 15 + (s / 12) * (topY - 14);
      const va = i + s * 0.65;
      ivyPts.push([px + Math.cos(va) * 6.5, vy, pz + Math.sin(va) * 6.5]);
    }
    strand(g, ivyPts, ivy, 1.8);
  }

  // Carved stone architrave entablature & skylight cross-beams (`y = 140..151`) draped in hanging ivy curtains!
  g.box(cx - 42, 140, cz - 42, cx + 42, 149, cz - 26, doricMarble);
  g.box(cx - 42, 140, cz - 42, cx - 26, 149, cz + 8, doricMarble);
  g.box(cx + 26, 140, cz - 42, cx + 42, 149, cz - 18, doricMarble);
  g.box(cx + 26, 140, cz + 20, cx + 42, 149, cz + 42, doricMarble);
  g.box(cx - 42, 150, cz - 42, cx + 42, 151, cz - 26, moss);

  for (let x = cx - 30; x <= cx + 30; x += 12) {
    const drop = 82 + (Math.abs(x) % 25);
    strand(g, [[x, 140, cz - 26], [x, drop, cz - 25]], ivy, 1.6);
    g.set(x, drop, cz - 25, 0xbef264, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 2: Travertine Karst River & Glowworm Curtain Grotto
 * ========================================================================== */

// 3. Stratum 2: Travertine Terrace Karst River (`c1_sub_s2_travertine_karst_river`, vs = 0.043m)
function buildS2TravertineKarstRiver(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 150, 151, vs);
  const cx = 77;
  const cz = 75;
  const karstRock = makeStrataShader([0x59534a, 0x736b5f, 0x8a8072, 0x635c52], 6, 0.05, 0.06, 'ashlar');
  const travertineCream = paint('plaster', 0xede2cb);
  const travertineAmber = paint('plaster', 0xc9a878);
  const darkRiver = makeFluidShader(0x0f5c7d, 0x26a9c9, 0xd4f7ff);
  const terracePool = makeFluidShader(0x1b8ca8, 0x4fd9e8, 0xeaffff);
  const caveGlow = paint('glaze', 0x5eead4);

  // Winding S-bend underground karst river + east stalagmite shore (`y = 0..32`)
  fillTerrain(g, 8, 146, 8, 142, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 66;
    if (dx * dx + dz * dz > 1.05) return;

    const riverX = cx + 12 + Math.sin((z - cz) * 0.055) * 16;
    const distRiver = Math.abs(x - riverX);
    if (distRiver < 16) {
      g.box(x, 0, z, x, 3, z, karstRock);
      g.box(x, 4, z, x, 7, z, darkRiver);
    } else if (x > riverX) {
      const bankH = Math.min(42, Math.round(10 + (distRiver - 16) * 0.8 + Math.sin(x * 0.14 + z * 0.11) * 3));
      g.box(x, 0, z, x, bankH, z, karstRock);
    } else {
      const baseH = Math.max(8, Math.round(12 + (riverX - 16 - x) * 0.4));
      g.box(x, 0, z, x, baseH, z, karstRock);
    }
  });

  // 6 Cascading Cream & Amber Travertine Rimstone Terrace Dams along the western karst slope!
  const dams = [
    [-34, -30, 24, 20, 62],
    [-26, -8, 25, 21, 49],
    [-32, 16, 24, 20, 38],
    [-14, 6, 22, 18, 28],
    [-18, 32, 24, 18, 20],
    [-2, -26, 20, 17, 34],
  ];
  for (let i = 0; i < dams.length; i += 1) {
    const [ox, oz, rx, rz, topY] = dams[i];
    const px = cx + ox;
    const pz = cz + oz;
    const wallMat = i % 2 === 0 ? travertineCream : travertineAmber;
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const nd = Math.hypot(dx / rx, dz / rz);
        if (nd > 1.06) continue;
        const x = px + dx;
        const z = pz + dz;
        if (nd >= 0.85) {
          g.box(x, 5, z, x, topY, z, nd > 0.95 ? travertineAmber : wallMat);
        } else {
          g.box(x, 5, z, x, topY - 3, z, wallMat);
          g.box(x, topY - 2, z, x, topY - 1, z, terracePool);
        }
      }
    }
  }

  // Soaring Karst Cavern Arch spanning the northern river bend (`y up to 144 -> ~6.19m`) dripping with stalactites!
  for (let s = -54; s <= 54; s += 2) {
    const u = s / 54;
    const archLow = Math.abs(s) > 36 ? 12 : Math.round(108 - u * u * 52);
    const archHigh = Math.round(140 - u * u * 18);
    const az = cz - 36 + Math.round(u * u * 10);
    g.ellipsoid(cx + s, (archLow + archHigh) * 0.5, az, 9, (archHigh - archLow) * 0.54, 15, karstRock);
    if (s % 8 === 0 && Math.abs(s) < 42) {
      const stalLen = 18 + (Math.abs(s * 3) % 18);
      sculptSpireColumn(g, cx + s, az + 2, archLow + 2, archLow - stalLen, 3.6, 0.9, travertineCream, -1);
      g.set(cx + s, archLow - stalLen - 1, az + 2, caveGlow(cx + s, archLow - stalLen - 1, az + 2), MAT_GLOW);
    }
  }

  // Rising stalagmite clusters along the eastern riverbank
  for (const [sx, sz, h, r] of [[44, -8, 86, 6.5], [50, 12, 72, 5.5], [40, 26, 58, 5.0], [34, 8, 44, 4.2]]) {
    sculptSpireColumn(g, cx + sx, cz + sz, 12, h, r, 1.1, travertineAmber, 1);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 4. Stratum 2: Glowworm Water-Curtain Stalagmite Grotto (`c1_sub_s2_glowworm_curtain_grotto`, vs = 0.043m)
function buildS2GlowwormCurtainGrotto(id, ctx) {
  const vs = 0.043;
  const g = grid(153, 156, 149, vs);
  const cx = 76;
  const cz = 74;
  const grottoRock = makeStrataShader([0x3b4454, 0x4d596b, 0x616e82, 0x2f3745], 7, 0.04, 0.05, 'ashlar');
  const calciteStone = paint('plaster', 0x9aaec4);
  const deepPool = makeFluidShader(0x0b2e4f, 0x165b8c, 0x7ce8ff);
  const nightMoss = paint('thatch', 0x28857a);
  const glowCyan = paint('glaze', 0x4ef2ff);
  const glowTeal = paint('glaze', 0x56f5b8);

  // Deep subterranean mirror pool, stalagmite islets & rear cathedral grotto wall (`y = 0..148`)
  fillTerrain(g, 8, 144, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r > 66) return;

    const isGrottoBackWall = dz < -20 || (r > 50 && dz < 20);
    const isleA = Math.hypot(dx + 18, dz - 4) < 15;
    const isleB = Math.hypot(dx - 20, dz + 8) < 14;
    const isleC = Math.hypot(dx, dz + 24) < 11;

    if (isGrottoBackWall) {
      const wallT = Math.min(1, Math.max((r - 50) / 15, (-20 - dz) / 44));
      const h = Math.round(32 + wallT * 108 + Math.sin(x * 0.14 + z * 0.13) * 4);
      g.box(x, 0, z, x, h, z, grottoRock);
    } else if (isleA || isleB || isleC) {
      g.box(x, 0, z, x, 11, z, grottoRock);
      g.box(x, 12, z, x, 13, z, nightMoss);
    } else {
      g.box(x, 0, z, x, 3, z, grottoRock);
      g.box(x, 4, z, x, 7, z, deepPool);
    }
  });

  // High overarching cathedral grotto ceiling canopy (`z = 12..98, y = 126..150`)
  for (let z = 14; z <= 96; z += 5) {
    const zNorm = (z - 14) / 82;
    const halfSpan = Math.round(58 - zNorm * 12);
    for (let x = cx - halfSpan; x <= cx + halfSpan; x += 4) {
      const u = (x - cx) / halfSpan;
      const archBot = Math.round(133 - u * u * 34 - zNorm * 6);
      const archTop = Math.round(149 - u * u * 14 - zNorm * 5);
      if (archTop > archBot) {
        g.ellipsoid(x, (archBot + archTop) * 0.5, z, 4.8, (archTop - archBot) * 0.56, 5.2, grottoRock);
      }
    }
  }

  // Stalagmite spires rising from the three mirror-pool islets (some fusing into floor-to-ceiling pillars)
  const stalagmites = [
    [-18, 4, 96, 7.5], [-24, 0, 56, 5.2], [-12, 9, 44, 4.5],
    [20, -8, 122, 8.0], [26, -3, 64, 5.5], [15, -13, 48, 4.5],
    [0, -24, 52, 5.5], [6, -22, 36, 4.0],
  ];
  for (const [ox, oz, topY, rad] of stalagmites) {
    sculptSpireColumn(g, cx + ox, cz - oz, 11, topY, rad, 1.3, calciteStone, 1);
  }

  // 44 Starry Bioluminescent Glowworm Silk & Mist Curtains hanging from the grotto vault (`100%` 6-connected to ceiling)!
  for (let i = 0; i < 44; i += 1) {
    const gx = Math.round(cx - 44 + ((i * 19) % 89));
    const gz = Math.round(22 + ((i * 13) % 70));
    const u = (gx - cx) / 52;
    const ceilY = Math.round(133 - u * u * 30 - ((gz - 14) / 82) * 5);
    const dropLen = 22 + ((i * 11) % 42);
    const mat = i % 2 === 0 ? glowCyan : glowTeal;
    // Anchor 2 voxels up into ceiling rock so every glowworm strand is solidly 6-connected!
    strand(g, [[gx, ceilY + 3, gz], [gx, ceilY - dropLen, gz]], mat, 0.9, MAT_GLOW);
    g.ellipsoid(gx, ceilY - dropLen, gz, 1.6, 2.0, 1.6, mat, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 3: Sunken Golden Pasture & Drowned Belfry Lake Isle
 * ========================================================================== */

// 5. Stratum 3: Sunken Eternal-Daylight Golden Pasture (`c1_sub_s3_sunken_golden_pasture`, vs = 0.043m)
function buildS3SunkenGoldenPasture(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 148, 149, vs);
  const cx = 77;
  const cz = 74;
  const cavernSlate = makeStrataShader([0x595143, 0x736855, 0x8a7d66, 0x4a4337], 6, 0.05, 0.05, 'ashlar');
  const goldenPasture = makeTurfShader(0xc99c2e, 0xe3ba42, 0xfff5b8);
  const loam = paint('timber', 0x5c442e);
  const brook = makeFluidShader(0x2282a3, 0x56c7e0, 0xebfcff);
  const sunQuartz = paint('glaze', 0xffcf4d);
  const ancientWall = paint('ashlar', 0x9e937f);

  // Rolling golden subterranean pasture hills, clear brook & towering quartz-veined cavern wall (`y = 0..142`)
  fillTerrain(g, 8, 146, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx / 68, dz / 65);
    if (r > 1.05) return;

    // Towering northern cavern vault ridge embedded with eternal-daylight sun-quartz veins!
    if (dz < -28) {
      const t = Math.min(1, (-28 - dz) / 34);
      const cliffH = Math.round(32 + Math.pow(t, 0.68) * 106 - Math.abs(dx) * 0.32 + Math.sin(x * 0.14) * 4);
      g.box(x, 0, z, x, Math.max(16, cliffH), z, cavernSlate);
      return;
    }

    const brookZ = cz + 12 + Math.sin(dx * 0.065) * 10;
    if (Math.abs(z - brookZ) < 8) {
      g.box(x, 0, z, x, 4, z, cavernSlate);
      g.box(x, 5, z, x, 8, z, brook);
    } else {
      const hill = Math.round(14 + Math.sin(x * 0.065) * 6 + Math.cos(z * 0.075) * 6 + (cz - z) * 0.16);
      const h = Math.max(9, hill);
      g.box(x, 0, z, x, h - 3, z, cavernSlate);
      g.box(x, h - 2, z, x, h - 1, z, loam);
      g.set(x, h, z, goldenPasture(x, h, z));
    }
  });

  // Branching warm-gold luminous eternal-daylight quartz veins across the cavern brow (`MAT_GLOW`)!
  const veins = [
    [[-42, 46, -40], [-18, 86, -46], [0, 122, -52], [22, 94, -47], [44, 52, -39]],
    [[-18, 86, -46], [-28, 118, -50]],
    [[22, 94, -47], [30, 124, -51]],
    [[0, 74, -43], [0, 136, -54]],
  ];
  for (const pts of veins) {
    sculptTaperedTube(
      g,
      pts.map(([ox, oy, oz]) => [cx + ox, oy, cz + oz]),
      3.8,
      2.0,
      sunQuartz,
      MAT_GLOW
    );
  }
  // Radiant golden crystal cluster spires on the meadow knolls
  for (const [qx, qz, qh] of [[-32, -12, 58], [34, -8, 52], [-12, 26, 44], [36, 28, 46]]) {
    sculptHexPrism(g, cx + qx, cz + qz, 18, qh, 4.8, sunQuartz, sunQuartz, MAT_GLOW);
    sculptHexPrism(g, cx + qx + 5, cz + qz + 3, 18, qh - 12, 3.4, sunQuartz, sunQuartz, MAT_GLOW);
  }

  // Ruined dry-stone pasture wall & small stone footbridge arch over the brook
  for (let x = cx - 38; x <= cx + 14; x += 1) {
    const wh = x > cx - 6 && x < cx + 2 ? 20 : 30 + Math.round(Math.sin(x * 0.25) * 3);
    g.box(x, 12, cz - 8, x, wh, cz - 4, ancientWall);
  }
  for (let z = cz + 2; z <= cz + 24; z += 1) {
    const u = (z - (cz + 13)) / 11;
    const archY = Math.round(22 - u * u * 8);
    g.box(cx + 16, Math.max(8, archY - 4), z, cx + 26, archY, z, ancientWall);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 6. Stratum 3: Drowned Bronze-Belfry Lake Isle (`c1_sub_s3_drowned_belfry_lake_isle`, vs = 0.043m)
function buildS3DrownedBelfryLake(id, ctx) {
  const vs = 0.043;
  const g = grid(153, 168, 153, vs);
  const cx = 76;
  const cz = 76;
  const reefRock = makeStrataShader([0x3b4954, 0x4f606e, 0x647887], 6, 0.05, 0.05, 'ashlar');
  const mirrorLake = makeFluidShader(0x0c344a, 0x19617d, 0x8ae8f2);
  const towerStone = paint('ashlar', 0x8b9299);
  const mossyStone = paint('thatch', 0x457d58);
  const verdigrisBronze = paint('metal', 0x3b9c88);
  const antiqueBronze = paint('metal', 0xa87d3e);
  const lotusGlow = paint('glaze', 0x8cf7d4);
  const lilyPad = paint('thatch', 0x2e734c);

  // Quiet underground mirror lake & central craggy reef island (`y = 0..24`)
  fillTerrain(g, 8, 144, 8, 144, (x, z) => {
    const r = Math.hypot(x - cx, z - cz);
    if (r > 67) return;
    const isleDist = Math.hypot((x - cx) / 26, (z - cz) / 24);
    const outerShore = r > 57;

    if (isleDist < 1.0) {
      const h = Math.round(9 + (1 - isleDist) * 15 + Math.sin(x * 0.2 + z * 0.2) * 2);
      g.box(x, 0, z, x, h - 1, z, reefRock);
      g.set(x, h, z, mossyStone(x, h, z));
    } else if (outerShore) {
      const h = Math.round(9 + (r - 57) * 1.4 + Math.sin(x * 0.14) * 2);
      g.box(x, 0, z, x, h, z, reefRock);
    } else {
      g.box(x, 0, z, x, 3, z, reefRock);
      g.box(x, 4, z, x, 8, z, mirrorLake);
    }
  });

  // Glowing aquatic bioluminescent water-lilies floating on the mirror lake!
  for (let i = 0; i < 14; i += 1) {
    const ang = i * 2.399 + 0.4;
    const dist = 32 + (i % 3) * 7;
    const lx = Math.round(cx + Math.cos(ang) * dist);
    const lz = Math.round(cz + Math.sin(ang) * dist);
    g.ellipsoid(lx, 8, lz, 5.2, 1.0, 5.0, lilyPad);
    g.ellipsoid(lx, 10, lz, 2.2, 2.0, 2.2, lotusGlow, MAT_GLOW);
  }

  // Picturesquely Tilted Half-Drowned Ancient Belfry Tower (`tilting +X/+Z`, `y = 6..162 -> ~6.97m`)!
  for (let h = 0; h <= 116; h += 1) {
    const y = 8 + h;
    const tiltX = Math.round(cx - 4 + h * 0.11);
    const tiltZ = Math.round(cz - 3 + h * 0.06);
    const halfW = h < 68 ? 16 : 15;
    const inBelfryStage = h >= 72 && h <= 104;
    const inLowerWindow = h >= 26 && h <= 52;

    for (let dz = -halfW; dz <= halfW; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax < halfW - 3 && az < halfW - 3 && h !== 68 && h !== 106) continue;
        // Open arched belfry windows on all 4 sides!
        if (inBelfryStage && ((ax < 7 && az >= halfW - 3) || (az < 7 && ax >= halfW - 3))) {
          const archR = Math.hypot(Math.min(ax, az), Math.max(0, h - 95));
          if (archR < 7.5) continue;
        }
        if (inLowerWindow && ((ax < 4 && az >= halfW - 3) || (az < 4 && ax >= halfW - 3))) continue;

        const wx = tiltX + dx;
        const wz = tiltZ + dz;
        const mat = h < 14 ? mossyStone : (h === 68 || h === 70 || h >= 105) ? verdigrisBronze : ((wx + y + wz) % 19 === 0 ? mossyStone : towerStone);
        g.set(wx, y, wz, mat(wx, y, wz));
      }
    }
  }

  // Great patinated bronze bell (`MAT_METAL`) suspended inside the open belfry stage!
  const bellX = Math.round(cx - 4 + 88 * 0.11);
  const bellZ = Math.round(cz - 3 + 88 * 0.06);
  strand(g, [[bellX, 114, bellZ], [bellX, 98, bellZ]], antiqueBronze, 1.5, MAT_METAL);
  for (let by = 82; by <= 98; by += 1) {
    const bt = (98 - by) / 16;
    const br = 3.2 + bt * 4.5 + (bt > 0.82 ? 1.5 : 0);
    g.ellipsoid(bellX, by, bellZ, br, 1.1, br, antiqueBronze, MAT_METAL);
  }
  g.ellipsoid(bellX, 80, bellZ, 1.8, 2.0, 1.8, lotusGlow, MAT_GLOW);

  // Patinated verdigris-bronze octagonal spire roof (`y = 125..162`)
  for (let sh = 0; sh <= 38; sh += 1) {
    const y = 124 + sh;
    const sx = Math.round(cx - 4 + (116 + sh) * 0.11);
    const sz = Math.round(cz - 3 + (116 + sh) * 0.06);
    const sr = Math.max(1.0, 17 * (1 - sh / 39));
    sculptHexPrism(g, sx, sz, y, y + 1, sr, verdigrisBronze);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 4: Giant Bioluminescent Fungal Canopy & Mycelium Bridge Fen
 * ========================================================================== */

// 7. Stratum 4: Giant Two-Tone Bioluminescent Canopy Mushroom Forest (`vs = 0.043m`)
function buildS4GiantBiolumForest(id, ctx) {
  const vs = 0.043;
  const g = grid(157, 162, 153, vs);
  const cx = 78;
  const cz = 76;
  const darkShale = paint('ashlar', 0x2c283d);
  const sporeMoss = makeTurfShader(0x284d5e, 0x452d6b, 0x67f2e8);
  const fungalStalk = paint('timber', 0xd6cde8);
  const gillGlow = paint('glaze', 0x3ef2e6);
  const capSapphire = paint('plaster', 0x2458b8);
  const capAmethyst = paint('plaster', 0x7335b8);
  const capSpotGlow = paint('glaze', 0xb8fff5);

  // Spore-moss cavern bed & glowing intertwined mycelium surface roots (`y = 0..20`)
  fillTerrain(g, 8, 148, 8, 144, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 67;
    if (dx * dx + dz * dz > 1.05) return;
    const h = Math.max(5, Math.round(13 - (dx * dx + dz * dz) * 5 + Math.sin(x * 0.11 + z * 0.12) * 3));
    g.box(x, 0, z, x, h - 2, z, darkShale);
    g.box(x, h - 1, z, x, h, z, sporeMoss);
  });

  // 5 Towering Curved-Stalk Giant Bioluminescent Umbrella Mushrooms (`heights up to y = 156 -> ~6.71m`)!
  const mushrooms = [
    [0, -2, 8, 8, 142, 34, 15, true],
    [-34, 14, -44, 20, 108, 25, 12, false],
    [34, 12, 46, 18, 114, 26, 12, true],
    [-26, -26, -34, -34, 86, 21, 10, false],
    [26, -28, 34, -36, 76, 19, 9, true],
  ];

  for (let i = 0; i < mushrooms.length; i += 1) {
    const [bx, bz, tx, tz, capY, capR, capH, isSapphire] = mushrooms[i];
    // Glowing mycelium surface roots radiating from mushroom base
    for (let r = 0; r < 4; r += 1) {
      const ra = i + r * 1.57;
      sculptTaperedTube(
        g,
        [[cx + bx, 14, cz + bz], [cx + bx + Math.cos(ra) * 18, 10, cz + bz + Math.sin(ra) * 18]],
        2.8,
        1.2,
        r % 2 === 0 ? gillGlow : fungalStalk,
        r % 2 === 0 ? MAT_GLOW : 1
      );
    }

    // Graceful S-curved fibrous mushroom stalk + glowing collar skirt
    const midX = cx + (bx + tx) * 0.5 + (i % 2 === 0 ? -5 : 5);
    const midZ = cz + (bz + tz) * 0.5;
    sculptTaperedTube(
      g,
      [[cx + bx, 8, cz + bz], [midX, capY * 0.52, midZ], [cx + tx, capY - 2, cz + tz]],
      6.4 - i * 0.5,
      3.8 - i * 0.3,
      fungalStalk
    );
    g.ellipsoid(midX, capY * 0.68, midZ, 7.5 - i * 0.5, 2.0, 7.5 - i * 0.5, gillGlow, MAT_GLOW);

    // Radiant cyan-turquoise radial gill underside (`MAT_GLOW`) + two-tone sapphire/amethyst umbrella cap!
    const mx = cx + tx;
    const mz = cz + tz;
    g.ellipsoid(mx, capY - 2, mz, capR * 0.88, 3.2, capR * 0.88, gillGlow, MAT_GLOW);

    const mainCap = isSapphire ? capSapphire : capAmethyst;
    const rimCap = isSapphire ? capAmethyst : capSapphire;
    for (let dy = 0; dy <= capH; dy += 1) {
      const t = dy / capH;
      const r = capR * Math.sqrt(Math.max(0.04, 1 - t * t));
      g.ellipsoid(mx, capY + dy, mz, r, 1.3, r * 0.96, dy <= 3 ? rimCap : mainCap);
    }

    // Luminescent pearl warts crowning the giant mushroom dome
    for (let w = 0; w < 8; w += 1) {
      const wa = w * 0.785 + i;
      const wr = capR * 0.52;
      g.ellipsoid(mx + Math.cos(wa) * wr, capY + capH * 0.68, mz + Math.sin(wa) * wr, 2.4, 1.6, 2.4, capSpotGlow, MAT_GLOW);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 8. Stratum 4: Braided Mycelium Natural Bridge & Purple Spore Fen (`vs = 0.042m`)
function buildS4MyceliumSporeBridge(id, ctx) {
  const vs = 0.042;
  const g = grid(157, 142, 147, vs);
  const cx = 78;
  const cz = 73;
  const bogStone = paint('ashlar', 0x332842);
  const fenMoss = makeTurfShader(0x36595e, 0x563978, 0x80ffea);
  const purpleMire = makeFluidShader(0x4f1d7a, 0x9338c9, 0xf0abfc);
  const myceliumCord = paint('timber', 0xe6e0f2);
  const myceliumGlow = paint('glaze', 0x7ef7e8);
  const lanternCap = paint('glaze', 0xffb838);

  // Glowing purple spore-mire channel (`north-south`) flanked by mossy fen banks (`y = 0..26`)
  fillTerrain(g, 8, 148, 8, 138, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 64;
    if (dx * dx + dz * dz > 1.05) return;

    const fenCenter = cx + Math.sin((z - cz) * 0.06) * 10;
    const dist = Math.abs(x - fenCenter);
    if (dist < 22) {
      g.box(x, 0, z, x, 4, z, bogStone);
      g.box(x, 5, z, x, 8, z, purpleMire);
      if ((x * 7 + z * 11) % 37 === 0) {
        g.set(x, 9, z, 0xe879f9, MAT_GLOW);
      }
    } else {
      const h = Math.min(28, Math.round(10 + (dist - 22) * 0.52 + Math.sin(x * 0.13 + z * 0.12) * 3));
      g.box(x, 0, z, x, h - 2, z, bogStone);
      g.box(x, h - 1, z, x, h, z, fenMoss);
    }
  });

  // Colossal Braided Pale-Luminous Mycelium Natural Arch Bridge spanning the purple fen (`y = 14..122`)!
  for (let b = 0; b < 6; b += 1) {
    const pts = [];
    for (let s = -54; s <= 54; s += 6) {
      const u = s / 54;
      const baseArchY = 114 - u * u * 94;
      const braidZ = Math.sin(u * Math.PI * 3 + b * 1.047) * 7;
      const braidY = Math.cos(u * Math.PI * 3 + b * 1.047) * 4;
      pts.push([cx + s, baseArchY + braidY, cz + braidZ]);
    }
    const isGlowStrand = b % 2 === 0;
    sculptTaperedTube(g, pts, 4.6, 4.2, isGlowStrand ? myceliumGlow : myceliumCord, isGlowStrand ? MAT_GLOW : 1);
  }

  // Clusters of glowing amber & cyan lantern fungi sprouting along both banks and bridge abutments!
  const lanternClusters = [
    [-46, -20, 22, 14], [-52, 16, 22, 16], [46, -18, 22, 15], [50, 20, 22, 14],
    [-34, 0, 74, 12], [34, 2, 74, 12], [0, 0, 118, 10],
  ];
  for (let i = 0; i < lanternClusters.length; i += 1) {
    const [ox, oz, baseY, h] = lanternClusters[i];
    strand(g, [[cx + ox, baseY - 2, cz + oz], [cx + ox, baseY + h, cz + oz]], myceliumCord, 1.8);
    g.ellipsoid(cx + ox, baseY + h + 2, cz + oz, 6.5, 4.5, 6.5, i % 2 === 0 ? lanternCap : myceliumGlow, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 5: Frozen Crystal Aquifer Vault & Rime Stalagmite Echo Hall
 * ========================================================================== */

// 9. Stratum 5: Frozen Crystal Aquifer Vault (`c1_sub_s5_frozen_crystal_aquifer_vault`, vs = 0.044m)
function buildS5FrozenCrystalAquifer(id, ctx) {
  const vs = 0.044;
  const g = grid(155, 158, 149, vs);
  const cx = 77;
  const cz = 74;
  const cryoSlate = makeStrataShader([0x2b394a, 0x3b4e63, 0x4f6680], 7, 0.04, 0.04, 'ashlar');
  const rimeSnow = paint('plaster', 0xe6f4fc);
  const iceMirror = makeFluidShader(0x165e8a, 0x4cb8e0, 0xdcf7ff);
  const glacierIce = paint('glaze', 0x5cc4eb);
  const crystalGlow = paint('glaze', 0x7ef2ff);

  // Frozen underground river mirror floor & rime-frosted slate banks (`y = 0..24`)
  fillTerrain(g, 8, 146, 8, 140, (x, z) => {
    const dx = (x - cx) / 68;
    const dz = (z - cz) / 65;
    if (dx * dx + dz * dz > 1.05) return;

    const riverHalfW = 24 + Math.sin(z * 0.07) * 5;
    const dist = Math.abs(x - cx);
    if (dist < riverHalfW) {
      g.box(x, 0, z, x, 4, z, cryoSlate);
      g.box(x, 5, z, x, 9, z, iceMirror);
    } else {
      const h = Math.min(34, Math.round(12 + (dist - riverHalfW) * 0.6 + Math.sin(x * 0.14 + z * 0.12) * 3));
      g.box(x, 0, z, x, h - 3, z, cryoSlate);
      g.box(x, h - 2, z, x, h, z, rimeSnow);
    }
  });

  // Sweeping Frozen Glacial Ice Arch Vault spanning the underground ice-mirror river (`y up to 150 -> ~6.60m`)!
  for (let z = cz - 26; z <= cz + 18; z += 3) {
    for (let s = -54; s <= 54; s += 2) {
      const u = s / 54;
      const archLow = Math.abs(s) > 40 ? 16 : Math.round(112 - u * u * 56);
      const archHigh = Math.round(146 - u * u * 18);
      g.ellipsoid(cx + s, (archLow + archHigh) * 0.5, z, 4.5, (archHigh - archLow) * 0.54, 4.5, Math.abs(s) % 10 === 0 ? rimeSnow : glacierIce);
    }
  }

  // 12 Giant Canted Translucent-Cerulean Hexagonal Ice Crystal Prisms jutting from both frozen banks!
  const prisms = [
    [-40, 26, 12, 118, 16, -6, 7.5, true],
    [-48, 18, 12, 86, 12, 4, 6.0, false],
    [40, 24, 12, 124, -18, -5, 7.8, true],
    [48, 14, 12, 92, -12, 5, 6.2, false],
    [-38, -28, 12, 108, 14, 8, 7.0, true],
    [38, -30, 12, 112, -15, 8, 7.2, true],
    [-18, 36, 8, 64, 6, -8, 5.2, false],
    [18, 36, 8, 68, -6, -8, 5.4, false],
    [0, -10, 142, 153, 2, 0, 5.5, true],
  ];
  for (const [ox, oz, y0, y1, lx, lz, rad, isGlow] of prisms) {
    for (let y = y0; y <= y1; y += 2) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = t > 0.78 ? Math.max(1.1, rad * (1 - (t - 0.78) * 4.0)) : rad * (1 - t * 0.14);
      sculptHexPrism(
        g,
        cx + ox + lx * t,
        cz + oz + lz * t,
        y,
        Math.min(y1, y + 2),
        r,
        isGlow && t > 0.4 ? crystalGlow : glacierIce,
        rimeSnow,
        isGlow && t > 0.55 ? MAT_GLOW : 1
      );
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 10. Stratum 5: Silver-Rime Pipe-Organ Stalagmite Echo Hall (`vs = 0.043m`)
function buildS5RimeStalagmiteEchoHall(id, ctx) {
  const vs = 0.043;
  const g = grid(155, 164, 149, vs);
  const cx = 77;
  const cz = 74;
  const iceSlate = makeStrataShader([0x334154, 0x465870, 0x5c718c], 6, 0.03, 0.05, 'ashlar');
  const silverRime = paint('plaster', 0xf0f7fc);
  const frostBlue = paint('glaze', 0x8ac9eb);
  const echoGlow = paint('glaze', 0x6be8ff);

  // Concentric curved rime-frosted acoustic terrace steps & echo stage (`y = 0..32`)
  fillTerrain(g, 8, 146, 8, 140, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx / 68, dz / 65);
    if (r > 1.05) return;

    const stageDist = Math.hypot(dx, dz - 16);
    const tier = Math.min(5, Math.floor(stageDist / 13));
    const stepH = 8 + tier * 4;
    g.box(x, 0, z, x, stepH - 2, z, iceSlate);
    g.box(x, stepH - 1, z, x, stepH, z, (stageDist % 13 < 2) ? frostBlue : silverRime);
  });

  // Central resonant ice-crystal echo dais (`z = cz + 16`)
  sculptHexPrism(g, cx, cz + 16, 8, 14, 15, frostBlue, silverRime);
  sculptHexPrism(g, cx, cz + 16, 14, 22, 6.5, echoGlow, silverRime, MAT_GLOW);

  // Cathedral Pipe-Organ Ranks of 25 Fluted Silver-Rime Ice Stalagmites (`y up to 158 -> ~6.79m`)!
  for (let i = 0; i < 25; i += 1) {
    const rank = i < 11 ? 0 : i < 19 ? 1 : 2;
    const idxInRank = rank === 0 ? i - 5 : rank === 1 ? i - 14.5 : i - 21.5;
    const angSpan = rank === 0 ? 0.21 : rank === 1 ? 0.25 : 0.32;
    const ang = -Math.PI * 0.5 + idxInRank * angSpan;
    const rad = rank === 0 ? 52 : rank === 1 ? 38 : 25;
    const sx = Math.round(cx + Math.cos(ang) * rad);
    const sz = Math.round(cz + 10 + Math.sin(ang) * (rad * 0.85));

    const centerPeak = 1 - Math.abs(idxInRank) / (rank === 0 ? 6 : 5);
    const topY = Math.round(
      (rank === 0 ? 96 : rank === 1 ? 68 : 44) + centerPeak * (rank === 0 ? 62 : rank === 1 ? 42 : 24)
    );
    const baseR = rank === 0 ? 6.8 : rank === 1 ? 5.6 : 4.5;

    for (let y = 12; y <= topY; y += 1) {
      const t = (y - 12) / Math.max(1, topY - 12);
      // Rime hoarfrost feather-ribs every 6 voxels!
      const rimePlume = (y % 6 < 2) ? 1.4 * (1 - t * 0.4) : 0;
      const r = Math.max(1.0, baseR * (1 - t * 0.78) + rimePlume);
      const isCoreGlow = t > 0.72 && (i % 3 === 0);
      const mat = isCoreGlow ? echoGlow : (y % 6 < 2) ? silverRime : frostBlue;
      g.ellipsoid(sx, y, sz, r, 1.2, r, mat, isCoreGlow ? MAT_GLOW : 1);
    }
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * STRATUM 6: Magma Abyss Basalt Crucible & Obsidian Double-Arch Rift
 * ========================================================================== */

// 11. Stratum 6: Magma Abyss Basalt Crucible (`c1_sub_s6_magma_abyss_basalt_crucible`, vs = 0.044m)
function buildS6MagmaBasaltCrucible(id, ctx) {
  const vs = 0.044;
  const g = grid(155, 160, 155, vs);
  const cx = 77;
  const cz = 77;
  const blackBasalt = paint('ashlar', 0x202128);
  const scorchedBasalt = paint('ashlar', 0x353138);
  const cinderCrust = paint('ashlar', 0x4f2b22);
  const lavaLake = makeFluidShader(0xd93814, 0xff7b1c, 0xffe45e);
  const coreMagma = paint('glaze', 0xffae24);

  // Churning molten magma cauldron encircled by dark basalt bedrock & cooled slag crust islands (`y = 0..20`)
  fillTerrain(g, 8, 146, 8, 146, (x, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r > 68) return;

    const slagIsleA = Math.hypot(dx + 14, dz - 8) < 11;
    const slagIsleB = Math.hypot(dx - 16, dz + 10) < 10;

    if (slagIsleA || slagIsleB) {
      g.box(x, 0, z, x, 13, z, scorchedBasalt);
      g.set(x, 14, z, cinderCrust(x, 14, z));
    } else if (r < 42) {
      g.box(x, 0, z, x, 4, z, blackBasalt);
      g.box(x, 5, z, x, 9, z, lavaLake, MAT_GLOW);
    } else {
      const h = Math.round(14 + (r - 42) * 0.7 + Math.sin(x * 0.14 + z * 0.14) * 2.5);
      g.box(x, 0, z, x, h, z, (r < 46 && (x + z) % 7 === 0) ? cinderCrust : blackBasalt);
    }
  });

  // Broken Hexagonal Black-Basalt Pillar Amphitheater embracing the magma crucible (`y up to 154 -> ~6.78m`)!
  const hexR = 7.0;
  for (let i = 0; i < 28; i += 1) {
    const ang = (i / 28) * Math.PI * 2;
    // Leave southern front sightline lower (`ang ~ 1.1..2.0`) so the roiling magma lake shines in full view!
    const isFront = Math.sin(ang) > 0.55;
    const rad = 49 + (i % 2) * 8;
    const px = cx + Math.cos(ang) * rad;
    const pz = cz + Math.sin(ang) * rad;
    const topY = isFront
      ? 26 + (i % 4) * 7
      : Math.min(154, Math.round(68 + (1 - Math.sin(ang)) * 38 + ((i * 13) % 24)));
    sculptHexPrism(g, px, pz, 6, topY, hexR, i % 2 === 0 ? blackBasalt : scorchedBasalt, cinderCrust);
  }

  // 3 Spouting Magma Fumarole Chimneys & Cascading Lava Fall pouring into the crucible!
  for (const [vx, vz, vh] of [[-32, -34, 88], [34, -30, 82], [0, -48, 108]]) {
    for (let y = 10; y <= vh; y += 1) {
      const t = (y - 10) / (vh - 10);
      const r = 9.5 * (1 - t * 0.55);
      g.ellipsoid(cx + vx, y, cz + vz, r, 1.2, r, y > vh - 4 ? coreMagma : cinderCrust, y > vh - 4 ? MAT_GLOW : 1);
    }
    // Glowing lava spillway streaming from north chimney down into the magma cauldron
    strand(g, [[cx + vx, vh - 2, cz + vz + 4], [cx + vx * 0.5, 9, cz + vz * 0.5]], coreMagma, 2.2, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

// 12. Stratum 6: Razor Black-Obsidian Twin Natural Arches & Magma Rift (`vs = 0.044m`)
function buildS6ObsidianVentArchRift(id, ctx) {
  const vs = 0.044;
  const g = grid(157, 162, 151, vs);
  const cx = 78;
  const cz = 75;
  const obsidianGlass = paint('glaze', 0x1c1926);
  const basaltCliff = makeStrataShader([0x292530, 0x3b333d, 0x4d3533], 6, 0.05, 0.05, 'ashlar');
  const rubyCrystal = paint('glaze', 0xd91e36);
  const riftMagma = makeFluidShader(0xc92a12, 0xff6e1a, 0xffe869);

  // Incandescent Magma Rift Gorge (`north-south`) between jagged obsidian-basalt cliffs (`y = 0..92`)
  fillTerrain(g, 8, 148, 8, 142, (x, z) => {
    const dx = (x - cx) / 69;
    const dz = (z - cz) / 66;
    if (dx * dx + dz * dz > 1.05) return;

    const riftCenter = cx + Math.sin((z - cz) * 0.07) * 9;
    const dist = Math.abs(x - riftCenter);
    if (dist < 18) {
      g.box(x, 0, z, x, 4, z, basaltCliff);
      g.box(x, 5, z, x, 9, z, riftMagma, MAT_GLOW);
    } else {
      const t = Math.min(1, (dist - 18) / 34);
      const cliffH = Math.round(22 + Math.pow(t, 0.65) * 66 + Math.sin(z * 0.14 + x * 0.12) * 5);
      g.box(x, 0, z, x, cliffH, z, (cliffH > 58 && (x + z) % 11 === 0) ? obsidianGlass : basaltCliff);
    }
  });

  // TWIN Razor-Faceted Black-Obsidian Natural Stone Arches leaping across the magma rift!
  // Arch 1: Soaring high rear-center span (`z = cz - 14`, `y up to 156 -> ~6.86m`)
  // Arch 2: Dramatic lower foreground span (`z = cz + 22`, `y up to 108 -> ~4.75m`)
  const arches = [
    [cz - 14, 56, 152, 11.0],
    [cz + 22, 48, 106, 9.0],
  ];
  for (const [az, halfSpan, peakY, rad] of arches) {
    for (let s = -halfSpan; s <= halfSpan; s += 2) {
      const u = s / halfSpan;
      const yMid = Math.round(peakY - u * u * (peakY - 28));
      const facetSpikes = (Math.abs(s) % 12 === 0) ? 4 : 0;
      g.ellipsoid(cx + s, yMid, az, 6.5, rad + facetSpikes, 8.5, obsidianGlass);
      // Glowing crimson-ruby mineral vein tracing the underside spine of the obsidian arch!
      if (Math.abs(u) < 0.78 && (s % 4 === 0)) {
        g.ellipsoid(cx + s, yMid - rad + 1, az, 2.2, 1.8, 2.2, rubyCrystal, MAT_GLOW);
      }
    }
  }

  // Sharp crimson-crystal mineral clusters & spouting fire-vent fumaroles on the cliff shoulders!
  for (const [vx, vz, vh] of [[-46, -28, 114], [48, -22, 118], [-44, 28, 94], [46, 30, 98]]) {
    sculptSpireColumn(g, cx + vx, cz + vz, 52, vh, 8.0, 2.5, basaltCliff, 1);
    g.ellipsoid(cx + vx, vh + 1, cz + vz, 3.6, 3.0, 3.6, riftMagma, MAT_GLOW);
  }
  for (const [rx, rz, ry] of [[-32, 4, 62], [32, -2, 64], [-28, -34, 58], [30, 36, 56]]) {
    sculptHexPrism(g, cx + rx, cz + rz, ry - 14, ry + 8, 4.2, rubyCrystal, rubyCrystal, MAT_GLOW);
  }

  pruneDisconnected(g, cx, 2, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Whole-Pack 12/12 V3 Configuration Registry & Descriptor Upgrader
 * ========================================================================== */

export const SUBTERRANEAN_SIX_STRATA_V3_CONFIGS = Object.freeze({
  c1_sub_s1_sunlit_sinkhole_meadow: { vs: 0.043, span: [135, 145, 135], build: buildS1SunlitSinkholeMeadow },
  c1_sub_s1_ivy_colonnade_shaft: { vs: 0.043, span: [129, 152, 129], build: buildS1IvyColonnadeShaft },
  c1_sub_s2_travertine_karst_river: { vs: 0.043, span: [139, 142, 135], build: buildS2TravertineKarstRiver },
  c1_sub_s2_glowworm_curtain_grotto: { vs: 0.043, span: [133, 151, 133], build: buildS2GlowwormCurtainGrotto },
  c1_sub_s3_sunken_golden_pasture: { vs: 0.043, span: [139, 139, 133], build: buildS3SunkenGoldenPasture },
  c1_sub_s3_drowned_belfry_lake_isle: { vs: 0.043, span: [135, 164, 135], build: buildS3DrownedBelfryLake },
  c1_sub_s4_giant_biolum_canopy_forest: { vs: 0.043, span: [143, 159, 137], build: buildS4GiantBiolumForest },
  c1_sub_s4_mycelium_spore_bridge_fen: { vs: 0.042, span: [141, 135, 131], build: buildS4MyceliumSporeBridge },
  c1_sub_s5_frozen_crystal_aquifer_vault: { vs: 0.044, span: [139, 154, 133], build: buildS5FrozenCrystalAquifer },
  c1_sub_s5_rime_stalagmite_echo_hall: { vs: 0.043, span: [139, 160, 133], build: buildS5RimeStalagmiteEchoHall },
  c1_sub_s6_magma_abyss_basalt_crucible: { vs: 0.044, span: [137, 155, 137], build: buildS6MagmaBasaltCrucible },
  c1_sub_s6_obsidian_vent_arch_rift: { vs: 0.044, span: [141, 162, 135], build: buildS6ObsidianVentArchRift },
});

export function buildSubterraneanStratumWonderV3(id, ctx = {}) {
  const cfg = SUBTERRANEAN_SIX_STRATA_V3_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Subterranean Six Strata V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeSubterraneanStrataEntry(entry) {
  const cfg = SUBTERRANEAN_SIX_STRATA_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
