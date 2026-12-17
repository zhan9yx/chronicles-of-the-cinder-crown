/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 12 (Carbon-06):
 * Part 2 / 2 V3 completion for `pack_c10_underdark_fungi_and_crystals` (remaining 16 entries:
 * 6 karst travertine pools & subterranean mineral crystal formations + 10 underground river
 * ferry crossings, waylamps, markers, chasm arches, cliff catwalks, and mirror pools -> 32/32 V3).
 *
 * Strict hygiene: pure ASCII comments, zero smooth-primitive tokens, zero third-party IP terms.
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_01_karst_echo_lotus_basin.js';
import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };
import { buildUnderdarkDescriptorMetricsIndex } from './underdarkVoxelMesher.js';

const MAT_GLOW = 'emissive_lamp';

const P = Object.freeze({
  // Cavern bedrock, shale, basalt, limestone & metallic ores
  basaltAbyss: paint('ashlar', 0x1a1e28),
  basaltWet: paint('ashlar', 0x2b3240),
  slateDamp: paint('ashlar', 0x3f4a5c),
  bluestoneCarved: paint('ashlar', 0x4b5c70),
  shaleSilver: paint('ashlar', 0x5d697b),
  limestoneDark: paint('ashlar', 0x6a655b),
  limestoneWarm: paint('ashlar', 0x8e8575),
  flintBrown: paint('ashlar', 0x54453a),
  graniteGrey: paint('ashlar', 0x777b84),
  magnetitePitch: paint('metal', 0x181c26),
  magnetiteIndigo: paint('metal', 0x29324a),
  galenaSilver: paint('metal', 0x7c8799),
  wroughtIronDark: paint('metal', 0x262a36),
  castIronHeavy: paint('metal', 0x414652),
  agedBronze: paint('metal', 0xa87a38),
  brassPlate: paint('metal', 0xd1a24b),

  // Karst calcite, travertine, gypsum & petrified timber
  calciteCream: paint('plaster', 0xc9bfa8),
  calciteIvory: paint('plaster', 0xe7dfca),
  calcitePearl: paint('glaze', 0xf5f1e6),
  travertineGold: paint('plaster', 0xc89e5c),
  travertineHoney: paint('glaze', 0xe0ab55),
  gypsumWhite: paint('plaster', 0xeaf2f8),
  gypsumFrost: paint('glaze', 0xd6e8f5),
  petrifiedBark: paint('timber', 0x483427),
  hardwoodPlank: paint('timber', 0x6e503b),
  dugoutHull: paint('timber', 0x593d2b),
  hempHawser: paint('thatch', 0xb59867),
  mossDeepTeal: paint('thatch', 0x184b54),
  mossEmerald: paint('thatch', 0x246b4c),
  mossSapphire: paint('fur', 0x245da6),
  stalkIvory: paint('timber', 0xd9d2c4),

  // Emissive crystals, amber resin, cold founts, rune inlays & subterranean waters
  glowCyanDeep: paint('glaze', 0x1d889e),
  glowCyanBright: paint('glaze', 0x42dce8),
  glowAquaMint: paint('glaze', 0x7ef5d8),
  glowIceWhite: paint('glaze', 0xebfaff),
  glowAzureVein: paint('glaze', 0x3b7ef0),
  glowViolet: paint('glaze', 0xb05cff),
  glowAmethystDeep: paint('glaze', 0x5c288c),
  glowAmethystLight: paint('glaze', 0xa66ee0),
  glowAmberCore: paint('glaze', 0xb85c16),
  glowAmberHoney: paint('glaze', 0xeb9828),
  glowGoldVein: paint('glaze', 0xffd654),
  glowCrimsonLamp: paint('glaze', 0xd93848),
  glowEmeraldFern: paint('glaze', 0x3ad676),
  poolTurquoise: paint('glaze', 0x2ba8b5),
  poolJade: paint('glaze', 0x46cfb8),
  darkRiverAbyss: paint('tile', 0x122332),
  darkRiverMirror: paint('glaze', 0x19354a),
  darkRiverEddy: paint('glaze', 0x285875),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function setV(g, x, y, z, mat, chan = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const qx = ix & ~1;
  const qz = iz & ~1;
  g.set(ix, iy, iz, typeof mat === 'function' ? mat(qx, iy, qz) : mat, chan);
}

/**
 * Guarantees a single 6-connected voxel component rooted at `(seedX, seedY, seedZ)`.
 */
function ensureSingleComponent(g, seedX, seedY, seedZ) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  let seed =
    clamp(Math.round(seedY), 0, Y - 1) * S +
    clamp(Math.round(seedZ), 0, Z - 1) * X +
    clamp(Math.round(seedX), 0, X - 1);

  if (!cells[seed]) {
    seed = -1;
    let best = Infinity;
    const cx = X * 0.5;
    const cz = Z * 0.5;
    for (let y = 0; y < Math.min(Y, 40); y += 1) {
      for (let z = 0; z < Z; z += 1) {
        const row = y * S + z * X;
        for (let x = 0; x < X; x += 1) {
          if (cells[row + x]) {
            const sc = y * 40 + Math.abs(x - cx) + Math.abs(z - cz);
            if (sc < best) {
              best = sc;
              seed = row + x;
            }
          }
        }
      }
      if (seed >= 0) break;
    }
  }
  if (seed < 0) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[seed] = 1;
  q[tail++] = seed;

  while (head < tail) {
    const cur = q[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) { vis[cur - 1] = 1; q[tail++] = cur - 1; }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) { vis[cur + 1] = 1; q[tail++] = cur + 1; }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) { vis[cur - X] = 1; q[tail++] = cur - X; }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) { vis[cur + X] = 1; q[tail++] = cur + X; }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) { vis[cur - S] = 1; q[tail++] = cur - S; }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) { vis[cur + S] = 1; q[tail++] = cur + S; }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) cells[i] = 0;
  }
}

/**
 * Sculpts a grounded undulating cavern bedrock plinth sitting cleanly at y = 0.
 */
function stampCavernPlinth(g, cx, cz, rx, rz, baseH, topMat, subMat = P.basaltAbyss, mossMat = null, seed = 13) {
  for (let z = Math.max(2, cz - rz); z <= Math.min(g.dimZ - 3, cz + rz); z += 1) {
    for (let x = Math.max(2, cx - rx); x <= Math.min(g.dimX - 3, cx + rx); x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const rad = nx * nx + nz * nz + 0.16 * Math.sin(x * 0.14 + seed) * Math.cos(z * 0.14 - seed);
      if (rad > 1.0) continue;
      const fade = clamp((1.0 - rad) * 2.5, 0.28, 1.0);
      const wave = Math.sin(x * 0.11 + seed) * 1.8 + Math.cos(z * 0.1 - seed * 0.6) * 1.6;
      const h = Math.max(2, Math.round((baseH + wave) * fade));
      for (let y = 0; y <= h; y += 1) {
        const isTop = y >= h - 1;
        const useMoss = isTop && mossMat && ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11 + seed) % 7 === 0);
        setV(g, x, y, z, useMoss ? mossMat : isTop ? topMat : subMat, 1);
      }
    }
  }
}

/**
 * Stamps a tilted 6-sided hexagonal prism crystal or spire with stepped cleavage and pyramidal tip.
 */
function stampHexPrism(g, {
  x0,
  y0,
  z0,
  dx = 0,
  dy = 40,
  dz = 0,
  steps = 44,
  rBase = 6,
  rootMat,
  midMat,
  crownMat,
  tipMat,
  bevelStep = true,
  glowFrom = 0.25,
  allMatte = false,
}) {
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    let taper = 1 - t * 0.1;
    if (bevelStep && t > 0.54 && t <= 0.78) {
      taper = 0.82;
    } else if (t > 0.78) {
      taper = Math.max(0.12, ((1 - t) / 0.22) * 0.86);
    }
    const r = Math.max(0.9, rBase * taper);
    const ir = Math.ceil(r) + 1;
    const mat = t < 0.24 ? rootMat : t < 0.62 ? midMat : t < 0.86 ? crownMat : tipMat;
    const chan = !allMatte && t >= glowFrom ? MAT_GLOW : 1;
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        // Hexagonal distance norm: max(|ox|, 0.5*|ox| + 0.866*|oz|)
        const ax = Math.abs(ox);
        const az = Math.abs(oz);
        const hexDist = Math.max(ax, ax * 0.5 + az * 0.866);
        if (hexDist <= r) {
          setV(g, cx + ox, cy, cz + oz, mat, chan);
        }
      }
    }
  }
}

/**
 * Sculpts a rough cavern cliff / grotto wall backdrop rising from y = 0 to `height`.
 */
function stampCavernCliffWall(g, {
  x0,
  x1,
  zBack,
  thickness = 12,
  height = 72,
  rockDark = P.limestoneDark,
  rockMid = P.limestoneWarm,
  veinMat = P.calciteCream,
  glowSeamMat = null,
  archOverhang = 0,
  seed = 17,
}) {
  for (let y = 0; y <= height; y += 1) {
    const yNorm = y / Math.max(1, height);
    const over = yNorm > 0.55 ? Math.round(((yNorm - 0.55) / 0.45) * archOverhang) : 0;
    for (let x = x0; x <= x1; x += 1) {
      const xNorm = (x - (x0 + x1) * 0.5) / Math.max(1, (x1 - x0) * 0.5);
      const crest = height - Math.round(xNorm * xNorm * 12 + Math.sin(x * 0.16 + seed) * 3.5);
      if (y > crest) continue;
      const reliefDepth =
        thickness +
        over +
        Math.round(Math.sin(x * 0.15 + y * 0.11 + seed) * 2.4 + Math.cos(y * 0.18 - seed) * 1.8);
      const zFront = zBack + Math.max(4, reliefDepth);
      for (let z = zBack; z <= zFront; z += 1) {
        const strata = Math.floor((y + Math.sin(x * 0.12) * 3) / 7) % 4;
        const isFront = z >= zFront - 1;
        if (
          isFront &&
          glowSeamMat &&
          Math.abs(Math.sin(x * 0.13 + y * 0.09 + seed)) > 0.94 &&
          y > 10 &&
          y < crest - 6
        ) {
          setV(g, x, y, z, glowSeamMat, MAT_GLOW);
        } else {
          const mat = strata === 0 ? veinMat : strata === 2 ? rockMid : rockDark;
          setV(g, x, y, z, mat, 1);
        }
      }
    }
  }
}

/**
 * Stamps a hanging tapered karst stalactite drip icicle from `(cx, topY, cz)` downward.
 */
function stampStalactite(g, cx, topY, cz, len, rTop, bodyMat = P.calciteIvory, tipGlowMat = P.glowAquaMint) {
  g.sculptTaperedSpine(
    [
      { x: cx, y: topY, z: cz, r: rTop },
      { x: cx, y: topY - Math.round(len * 0.55), z: cz, r: Math.max(1.1, rTop * 0.58) },
      { x: cx, y: topY - len, z: cz, r: 0.9 },
    ],
    { stepsPerSeg: 10, colorFn: (x, y, z) => bodyMat(x & ~1, y, z & ~1) }
  );
  if (tipGlowMat) {
    setV(g, cx, topY - len - 1, cz, tipGlowMat, MAT_GLOW);
    setV(g, cx, topY - len, cz, tipGlowMat, MAT_GLOW);
  }
}

/**
 * Stamps an octagonal rimstone travertine basin filled with glowing mineral water.
 */
function stampTravertinePoolBasin(g, {
  cx,
  cz,
  yBottom,
  yRim,
  rx,
  rz,
  wallMat = P.travertineGold,
  lipMat = P.calciteIvory,
  waterMat = P.poolTurquoise,
  waterCoreMat = P.glowAquaMint,
}) {
  const bx = Math.ceil(rx) + 2;
  const bz = Math.ceil(rz) + 2;
  for (let dz = -bz; dz <= bz; dz += 1) {
    for (let dx = -bx; dx <= bx; dx += 1) {
      const scallop = 1 + 0.05 * Math.sin(Math.atan2(dz, dx) * 10);
      const norm = Math.hypot(dx / (rx * scallop), dz / (rz * scallop));
      if (norm > 1.0) continue;
      const isRimWall = norm >= 0.78;
      for (let y = yBottom; y <= yRim; y += 1) {
        if (isRimWall) {
          setV(g, cx + dx, y, cz + dz, y >= yRim - 1 ? lipMat : wallMat, 1);
        } else if (y <= yRim - 1) {
          const isSurface = y === yRim - 1;
          const wMat = isSurface && norm < 0.38 ? waterCoreMat : waterMat;
          setV(g, cx + dx, y, cz + dz, wMat, isSurface ? MAT_GLOW : 1);
        }
      }
    }
  }
}

/* ============================================================================
 * 17..32 BESPOKE PART 2 V3 MASTERCRAFT BUILDERS
 * ========================================================================== */

// 17. c10_udk_cryst_gypsum_blossom_wall (Frost-White Gypsum Rosette Wall)
function buildGypsumBlossomWall(id, ctx) {
  const g = grid(88, 86, 62, 0.028);
  const cx = 44;
  const cz = 28;

  stampCavernPlinth(g, cx, cz + 4, 38, 24, 9, P.slateDamp, P.basaltAbyss, P.mossDeepTeal, 19);
  stampCavernCliffWall(g, {
    x0: 8,
    x1: 80,
    zBack: 8,
    thickness: 14,
    height: 78,
    rockDark: P.basaltWet,
    rockMid: P.limestoneDark,
    veinMat: P.galenaSilver,
    glowSeamMat: P.glowCyanDeep,
    archOverhang: 6,
    seed: 23,
  });

  // Three curling ram-horn gypsum blossom rosettes blooming out of the dark cliff face
  const blossoms = [
    { bx: cx, by: 42, bz: 22, petals: 10, reach: 19 },
    { bx: cx - 20, by: 28, bz: 21, petals: 8, reach: 14 },
    { bx: cx + 21, by: 52, bz: 22, petals: 8, reach: 15 },
  ];
  for (const b of blossoms) {
    g.ellipsoid(b.bx, b.by, b.bz, 6.5, 6.5, 4.5, P.gypsumWhite, 1);
    g.ellipsoid(b.bx, b.by, b.bz + 3, 4.0, 4.0, 3.2, P.glowIceWhite, MAT_GLOW);
    for (let p = 0; p < b.petals; p += 1) {
      const ang = (p / b.petals) * Math.PI * 2 + 0.25;
      const midX = b.bx + Math.cos(ang) * (b.reach * 0.58);
      const midY = b.by + Math.sin(ang) * (b.reach * 0.58);
      const midZ = b.bz + b.reach * 0.55;
      // Curling petal tip hooks slightly inward like authentic cave gypsum flowers
      const curlAng = ang + (p % 2 === 0 ? 0.42 : -0.42);
      const tipX = b.bx + Math.cos(curlAng) * (b.reach * 0.92);
      const tipY = b.by + Math.sin(curlAng) * (b.reach * 0.92);
      const tipZ = b.bz + b.reach;
      g.sculptTaperedSpine(
        [
          { x: b.bx, y: b.by, z: b.bz, rx: 2.8, ry: 2.8, rz: 2.2 },
          { x: midX, y: midY, z: midZ, rx: 2.2, ry: 2.0, rz: 1.8 },
          { x: tipX, y: tipY, z: tipZ, rx: 1.1, ry: 1.1, rz: 1.1 },
        ],
        {
          stepsPerSeg: 12,
          matKey: p % 2 === 0 ? MAT_GLOW : 1,
          colorFn: (x, y, z, t) =>
            (t > 0.55 ? P.glowIceWhite(x & ~1, y, z & ~1) : P.gypsumFrost(x & ~1, y, z & ~1)),
        }
      );
    }
  }

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

// 18. c10_udk_karst_travertine_terrace_pool (Subterranean Travertine Terrace Pools -- Y >= 52)
function buildTravertineTerracePool(id, ctx) {
  const g = grid(96, 84, 90, 0.030);
  const cx = 48;
  const cz = 46;

  stampCavernPlinth(g, cx, cz + 4, 43, 39, 7, P.limestoneDark, P.basaltAbyss, P.mossEmerald, 29);

  // Five cascading crescent-arranged travertine rimstone terrace pools ascending toward the back grotto
  const terraces = [
    { x: cx + 12, z: cz + 18, y0: 5, y1: 14, rx: 22, rz: 16, wall: P.calciteCream, water: P.poolTurquoise },
    { x: cx - 14, z: cz + 14, y0: 8, y1: 19, rx: 19, rz: 15, wall: P.travertineGold, water: P.poolJade },
    { x: cx + 8, z: cz + 2, y0: 14, y1: 26, rx: 20, rz: 15, wall: P.travertineHoney, water: P.glowCyanBright },
    { x: cx - 8, z: cz - 6, y0: 21, y1: 34, rx: 18, rz: 14, wall: P.calciteIvory, water: P.poolTurquoise },
    { x: cx + 2, z: cz - 16, y0: 29, y1: 43, rx: 15, rz: 12, wall: P.travertineGold, water: P.glowAquaMint },
  ];
  for (const t of terraces) {
    stampTravertinePoolBasin(g, {
      cx: t.x,
      cz: t.z,
      yBottom: t.y0,
      yRim: t.y1,
      rx: t.rx,
      rz: t.rz,
      wallMat: t.wall,
      lipMat: P.calcitePearl,
      waterMat: t.water,
      waterCoreMat: P.glowIceWhite,
    });
  }

  // Tall fluted golden-ivory flowstone source cliff & twin stalagmite columns at springhead (y up to 76 >> 52)
  stampCavernCliffWall(g, {
    x0: 18,
    x1: 78,
    zBack: 10,
    thickness: 12,
    height: 75,
    rockDark: P.limestoneWarm,
    rockMid: P.travertineGold,
    veinMat: P.calciteIvory,
    glowSeamMat: P.glowAquaMint,
    archOverhang: 8,
    seed: 31,
  });
  for (const [sx, sz, sh, rB] of [
    [cx + 2, 24, 74, 6.5],
    [cx - 14, 22, 64, 5.2],
    [cx + 18, 23, 60, 4.8],
  ]) {
    g.sculptTaperedSpine(
      [
        { x: sx, y: 28, z: sz, r: rB },
        { x: sx, y: Math.round((28 + sh) * 0.52), z: sz + 1, r: rB * 0.65 },
        { x: sx, y: sh, z: sz + 1, r: 1.8 },
      ],
      { stepsPerSeg: 14, colorFn: (x, y, z) => P.calciteIvory(x & ~1, y, z & ~1) }
    );
  }
  // Spillover mineral-water ribbons cascading down the travertine lips
  strand(g, [[cx + 2, 43, cz - 5], [cx + 6, 26, cz + 2], [cx + 12, 14, cz + 16]], P.glowIceWhite, 1.3, MAT_GLOW);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * W08 Natural Subterranean Bedrock Root & Submerged Bounds Helpers (Part 2)
 * ========================================================================== */

function shiftSubmergedHandle2(h, yShift) {
  if (!h || !yShift) return h;
  if (h.object3D && Array.isArray(h.object3D.buffers)) {
    for (const buf of h.object3D.buffers) {
      const pos = buf && buf.positions;
      if (pos && typeof pos.length === 'number') {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += yShift;
        }
      }
    }
  }
  if (h.bounds && h.bounds.min && h.bounds.max) {
    h.bounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + yShift).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + yShift).toFixed(5),
        z: h.bounds.max.z,
      },
    };
  }
  return h;
}

function sculptNaturalRootClaws2(g, {
  cx,
  cz,
  sink,
  coreR = 11,
  coreTop = 9,
  rockDark = P.basaltAbyss,
  rockMid = P.magnetitePitch,
  veinMat = null,
  claws = [],
}) {
  for (let y = 0; y <= sink + coreTop; y += 1) {
    const t = y / Math.max(1, sink + coreTop);
    const r = coreR * (0.42 + 0.58 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5));
    g.ellipsoid(cx, y, cz, r, 1.15, r * 0.92, y < sink - 2 ? rockDark : rockMid, 1);
  }

  for (let i = 0; i < claws.length; i += 1) {
    const [ang, reach, r0, riseTop, tipY = 0] = claws[i];
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const xMid = cx + ca * reach * 0.54 + Math.sin(i * 2.1) * 2.2;
    const zMid = cz + sa * reach * 0.54 - Math.cos(i * 1.7) * 2.2;
    const xTip = cx + ca * reach;
    const zTip = cz + sa * reach;

    strand(
      g,
      [
        [cx + ca * (coreR * 0.45), sink + riseTop, cz + sa * (coreR * 0.45)],
        [xMid, Math.round((sink + tipY) * 0.52) + 2, zMid],
        [xTip, tipY + 1, zTip],
      ],
      i % 2 === 0 ? rockMid : rockDark,
      r0,
      1
    );
    g.ellipsoid(xTip, tipY + 1, zTip, Math.max(2.2, r0 * 0.72), 1.8, Math.max(2.2, r0 * 0.72), rockDark, 1);
    if (tipY === 0) {
      g.box(
        Math.round(xTip) - 1,
        0,
        Math.round(zTip) - 1,
        Math.round(xTip) + 1,
        2,
        Math.round(zTip) + 1,
        rockDark,
        1
      );
    }
    if (veinMat) {
      strand(
        g,
        [
          [cx + ca * (coreR * 0.55), sink + riseTop + 1, cz + sa * (coreR * 0.55)],
          [xMid, Math.round((sink + tipY) * 0.58) + 3, zMid],
          [cx + ca * (reach * 0.84), tipY + 3, cz + sa * (reach * 0.84)],
        ],
        veinMat,
        Math.max(1.0, r0 * 0.36),
        MAT_GLOW
      );
    }
  }
}

// 19. c10_udk_cryst_magnetite_dark_spire (Lustrous Magnetite Basalt Spire)
// Zero coaster disk + asymmetric jagged magnetite bedrock roots reaching minY <= -0.32m
function buildMagnetiteDarkSpire(id, ctx) {
  const vs = 0.030;
  const sink = 12; // -12 * 0.030 = -0.360m <= -0.32m
  const g = grid(84, 112, 84, vs);
  const cx = 42;
  const cz = 42;

  // Asymmetric 4-claw jagged hexagonal magnetite & dark-basalt bedrock roots reaching y = 0 (no coaster disk!)
  sculptNaturalRootClaws2(g, {
    cx,
    cz,
    sink,
    coreR: 11.5,
    coreTop: 10,
    rockDark: P.basaltAbyss,
    rockMid: P.magnetitePitch,
    veinMat: P.glowAzureVein,
    claws: [
      [0.26, 28, 4.6, 9, 0],
      [1.78, 25, 4.2, 8, 1],
      [3.34, 30, 4.8, 10, 0],
      [4.90, 24, 4.3, 8, 0],
    ],
  });

  // Irregular fractured magnetite-galena crags gripping the spire cluster base
  g.ellipsoid(cx - 8, sink + 7, cz + 6, 12, 5.5, 10, P.magnetitePitch, 1);
  g.ellipsoid(cx + 9, sink + 6, cz - 7, 11, 5.0, 9.5, P.basaltWet, 1);

  // Seven stepped metallic pitch-black & cold-indigo magnetite spires with silver cleavage facets
  const spires = [
    [cx, sink + 8, cz, 1, 81, 0, 80, 10.5, false],
    [cx - 13, sink + 7, cz - 4, -5, 58, -3, 58, 7.4, true],
    [cx + 13, sink + 7, cz + 3, 6, 62, 2, 62, 7.6, false],
    [cx - 4, sink + 7, cz + 13, -2, 48, 6, 48, 6.6, true],
    [cx + 5, sink + 7, cz - 13, 3, 52, -6, 52, 6.8, false],
    [cx - 17, sink + 5, cz + 10, -7, 35, 5, 37, 5.4, false],
    [cx + 16, sink + 5, cz - 11, 7, 37, -5, 39, 5.6, true],
  ];
  for (const [x0, y0, z0, dx, dy, dz, steps, rBase, silverTop] of spires) {
    stampHexPrism(g, {
      x0,
      y0,
      z0,
      dx,
      dy,
      dz,
      steps,
      rBase,
      rootMat: P.magnetitePitch,
      midMat: P.magnetiteIndigo,
      crownMat: silverTop ? P.galenaSilver : P.magnetiteIndigo,
      tipMat: P.galenaSilver,
      bevelStep: true,
      allMatte: true,
    });
  }

  // Glowing azure-violet magnetic leyline veins climbing from the submerged roots up the central spire
  for (let v = 0; v < 4; v += 1) {
    const ang0 = (v / 4) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 15; k += 1) {
      const t = k / 15;
      const y = 4 + t * (sink + 77);
      const rad = (1 - t * 0.70) * 10.2;
      const ang = ang0 + t * 2.2;
      pts.push([cx + Math.cos(ang) * rad, y, cz + Math.sin(ang) * rad]);
    }
    strand(g, pts, v % 2 === 0 ? P.glowAzureVein : P.glowCyanBright, 1.0, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, sink + 3, cz);
  return shiftSubmergedHandle2(finish(id, g, ctx), -sink * vs);
}

// 20. c10_udk_cryst_moonwhite_radial_spray (Moon-White Radial Quartz Spray)
function buildMoonwhiteRadialSpray(id, ctx) {
  const g = grid(88, 86, 88, 0.028);
  const cx = 44;
  const cz = 44;

  stampCavernPlinth(g, cx, cz, 36, 36, 9, P.flintBrown, P.basaltAbyss, P.mossSapphire, 43);
  g.ellipsoid(cx, 13, cz, 16, 7, 16, P.limestoneDark, 1);

  // Radial starburst fan of 17 slender moon-white & ice-azure aragonite/quartz needle prisms
  const rays = [
    [0, 66, 0, 6.2],
    [-16, 56, -6, 4.6],
    [16, 58, 5, 4.7],
    [-6, 54, 17, 4.5],
    [7, 55, -17, 4.5],
    [-24, 42, 12, 3.9],
    [25, 44, -11, 4.0],
    [-14, 43, -23, 3.8],
    [15, 41, 23, 3.8],
    [-29, 26, -4, 3.3],
    [29, 28, 4, 3.3],
    [-3, 27, 29, 3.3],
    [4, 26, -29, 3.3],
    [-22, 22, -21, 3.0],
    [22, 23, 21, 3.0],
    [-21, 24, 22, 3.0],
    [21, 22, -22, 3.0],
  ];
  for (let i = 0; i < rays.length; i += 1) {
    const [dx, dy, dz, rB] = rays[i];
    const coolTint = i % 3 === 0;
    stampHexPrism(g, {
      x0: cx + Math.sign(dx) * 3,
      y0: 12,
      z0: cz + Math.sign(dz) * 3,
      dx,
      dy,
      dz,
      steps: Math.max(30, Math.round(Math.hypot(dx, dy, dz))),
      rBase: rB,
      rootMat: P.calciteIvory,
      midMat: coolTint ? P.gypsumFrost : P.gypsumWhite,
      crownMat: coolTint ? P.glowCyanBright : P.glowIceWhite,
      tipMat: P.glowIceWhite,
      bevelStep: false,
      glowFrom: 0.22,
    });
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 21. c10_udk_cryst_amber_resin_outcrop (Fossil-Amber Seam Shale Outcrop)
// Deep shale & petrified-heartwood bedrock taproots reaching minY <= -0.30m (zero coaster disk!)
function buildAmberResinOutcrop(id, ctx) {
  const vs = 0.028;
  const sink = 12; // -12 * 0.028 = -0.336m <= -0.30m
  const g = grid(84, 92, 80, vs);
  const cx = 42;
  const cz = 40;

  // Deep tilted shale & petrified-heartwood taproots plunging to y = 0 (non-disk asymmetric claws!)
  sculptNaturalRootClaws2(g, {
    cx: cx - 3,
    cz: cz - 1,
    sink,
    coreR: 11.5,
    coreTop: 10,
    rockDark: P.basaltAbyss,
    rockMid: P.petrifiedBark,
    veinMat: P.glowAmberHoney,
    claws: [
      [0.20, 27, 4.6, 9, 0],
      [1.82, 23, 4.1, 7, 0],
      [3.16, 28, 4.9, 10, 0],
      [4.74, 24, 4.2, 8, 1],
    ],
  });

  // Asymmetric tilted shale & mossy limestone root ledges flanking the amber fracture seam
  g.ellipsoid(cx - 16, sink + 6, cz - 8, 12, 6, 10, P.limestoneDark, 1);
  g.ellipsoid(cx + 14, sink + 5, cz + 6, 11, 5.5, 9, P.mossEmerald, 1);

  // Tilted petrified ancient heartwood & compressed shale strata sandwiching glowing amber resin seams
  g.sculptTaperedSpine(
    [
      { x: cx - 18, y: sink + 5, z: cz - 10, rx: 14, ry: 9, rz: 13 },
      { x: cx - 6, y: sink + 33, z: cz - 6, rx: 16, ry: 11, rz: 14 },
      { x: cx + 10, y: sink + 57, z: cz - 4, rx: 12, ry: 8, rz: 11 },
    ],
    {
      stepsPerSeg: 14,
      colorFn: (x, y, z) => (y % 9 < 4 ? P.petrifiedBark(x & ~1, y, z & ~1) : P.shaleSilver(x & ~1, y, z & ~1)),
    }
  );
  // Upper capping shale hood
  g.sculptTaperedSpine(
    [
      { x: cx - 8, y: sink + 47, z: cz - 4, rx: 15, ry: 6, rz: 13 },
      { x: cx + 10, y: sink + 65, z: cz - 2, rx: 11, ry: 5, rz: 10 },
    ],
    { stepsPerSeg: 12, colorFn: (x, y, z) => P.limestoneWarm(x & ~1, y, z & ~1) }
  );

  // Three massive translucent golden-orange fossil-amber resin lobes bulging from the split strata
  for (const [ax, ay, az, rx, ry, rz] of [
    [cx + 3, sink + 30, cz + 6, 15, 17, 13],
    [cx - 12, sink + 21, cz + 8, 10, 11, 9],
    [cx + 16, sink + 23, cz + 5, 9.5, 12, 9],
  ]) {
    g.ellipsoid(
      ax,
      ay,
      az,
      rx,
      ry,
      rz,
      (x, y, z, dx, dy) => {
        const core = dx * dx + dy * dy;
        const m = core < 0.28 ? P.glowGoldVein : core < 0.65 ? P.glowAmberHoney : P.glowAmberCore;
        return m(x & ~1, y, z & ~1);
      },
      MAT_GLOW
    );
  }

  // Preserved prehistoric emerald fern frond visible across the polished front fracture window
  strand(g, [[cx + 2, sink + 18, cz + 18], [cx + 3, sink + 40, cz + 17]], P.glowEmeraldFern, 1.0, MAT_GLOW);
  for (let f = 0; f < 5; f += 1) {
    const fy = sink + 21 + f * 4;
    const span = 6 - Math.floor(f * 0.7);
    strand(
      g,
      [[cx + 3 - span, fy + 2, cz + 18], [cx + 3, fy, cz + 18], [cx + 3 + span, fy + 2, cz + 18]],
      P.glowEmeraldFern,
      0,
      MAT_GLOW
    );
  }

  ensureSingleComponent(g, cx, sink + 3, cz);
  return shiftSubmergedHandle2(finish(id, g, ctx), -sink * vs);
}

// 22. c10_udk_karst_echo_lotus_basin (Echo-Drip Calcite Lotus Basin -- Y >= 52)
function buildEchoLotusBasin(id, ctx) {
  const g = grid(88, 82, 88, 0.028);
  const cx = 44;
  const cz = 44;

  stampCavernPlinth(g, cx, cz, 38, 38, 8, P.limestoneDark, P.basaltAbyss, P.mossDeepTeal, 53);

  // Scalloped 12-petal calcite lotus basin cradling emerald-cyan echo spring water
  stampTravertinePoolBasin(g, {
    cx,
    cz,
    yBottom: 6,
    yRim: 21,
    rx: 29,
    rz: 29,
    wallMat: P.calciteCream,
    lipMat: P.calciteIvory,
    waterMat: P.poolJade,
    waterCoreMat: P.glowAquaMint,
  });
  for (let p = 0; p < 12; p += 1) {
    const ang = (p / 12) * Math.PI * 2;
    const bx = cx + Math.cos(ang) * 26;
    const bz = cz + Math.sin(ang) * 26;
    const tx = cx + Math.cos(ang) * 31;
    const tz = cz + Math.sin(ang) * 31;
    g.sculptTaperedSpine(
      [
        { x: bx, y: 15, z: bz, r: 4.4 },
        { x: tx, y: 27 + (p % 2) * 2, z: tz, r: 1.8 },
      ],
      { stepsPerSeg: 8, colorFn: (x, y, z) => (y > 23 ? P.calcitePearl(x & ~1, y, z & ~1) : P.travertineGold(x & ~1, y, z & ~1)) }
    );
  }

  // Three tiered lotus-pad travertine discs rooted inside the basin + central acoustic drip spire
  for (const [lx, lz, ly, lr] of [
    [cx - 9, cz + 6, 22, 8.5],
    [cx + 10, cz + 5, 23, 7.5],
    [cx, cz - 4, 25, 9.5],
  ]) {
    g.box(lx - 2, 10, lz - 2, lx + 2, ly, lz + 2, P.travertineGold, 1);
    g.ellipsoid(lx, ly, lz, lr, 1.8, lr, P.calciteIvory, 1);
    g.ellipsoid(lx, ly + 1, lz, lr * 0.65, 1.1, lr * 0.65, P.glowAquaMint, MAT_GLOW);
  }

  // Overarching karst rock rib on rear rim suspending dripping stalactites above the lotus pool (y up to 74 >> 52)
  g.sculptTaperedSpine(
    [
      { x: cx - 22, y: 6, z: cz - 24, r: 8.5 },
      { x: cx - 14, y: 44, z: cz - 20, r: 6.4 },
      { x: cx - 2, y: 71, z: cz - 8, r: 5.2 },
      { x: cx + 4, y: 72, z: cz - 2, r: 4.5 },
    ],
    { stepsPerSeg: 16, colorFn: (x, y, z) => P.limestoneWarm(x & ~1, y, z & ~1) }
  );
  stampStalactite(g, cx + 2, 70, cz - 3, 26, 3.6, P.calciteIvory, P.glowIceWhite);
  stampStalactite(g, cx - 8, 62, cz - 12, 18, 2.8, P.calciteCream, P.glowCyanBright);

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 23. c10_udk_ruin_bluestone_ferry_steps (Dark-River Bluestone Ferry Steps)
function buildBluestoneFerrySteps(id, ctx) {
  const g = grid(92, 82, 92, 0.032);
  const cx = 46;

  // Subterranean dark river bed (z = 48..86) + stonework foundation (z = 8..86)
  g.box(10, 0, 8, 82, 4, 84, P.basaltAbyss, 1);
  g.box(12, 4, 50, 80, 9, 82, P.darkRiverAbyss, 1);
  g.box(14, 9, 52, 78, 10, 80, P.darkRiverEddy, MAT_GLOW);
  // Glowing aqua wave ripples at landing waterline
  g.box(16, 10, 50, 76, 11, 53, P.mossEmerald, 1);
  g.box(20, 10, 54, 72, 10, 56, P.glowCyanDeep, MAT_GLOW);

  // Eight carved bluestone wharf steps ascending from waterline (z = 50, y = 11) to upper quay (z = 10, y = 39)
  for (let s = 0; s < 8; s += 1) {
    const stepTop = 12 + s * 4;
    const zFront = 50 - s * 5;
    const stoneMat = s % 2 === 0 ? P.bluestoneCarved : P.slateDamp;
    g.box(16, 4, 8, 76, stepTop, zFront, stoneMat, 1);
    // Anti-slip aged bronze nosing strip inset along each bluestone tread
    g.box(20, stepTop, zFront - 1, 72, stepTop, zFront, P.agedBronze, 1);
  }

  // Stepped carved bluestone side cheek-walls & heavy bronze mooring shackle post + tall ferry beacon pillar (y up to 74)
  for (const sx of [13, 76]) {
    for (let s = 0; s < 8; s += 1) {
      g.box(sx, 4, 8, sx + 3, 18 + s * 4, 52 - s * 5, P.limestoneDark, 1);
    }
  }
  // Tall upper wharf lantern pillar on left quay
  g.box(13, 40, 10, 23, 64, 20, P.bluestoneCarved, 1);
  g.box(11, 62, 8, 25, 65, 22, P.limestoneWarm, 1);
  g.box(15, 65, 12, 21, 74, 18, P.glowCyanBright, MAT_GLOW);
  g.box(13, 74, 10, 23, 76, 20, P.bluestoneCarved, 1);

  // Right-side heavy stone mooring bollard with bronze mooring loop & hawser
  g.box(69, 40, 12, 77, 55, 20, P.limestoneWarm, 1);
  g.box(68, 50, 11, 78, 53, 21, P.agedBronze, 1);
  strand(g, [[73, 48, 21], [74, 26, 38], [72, 11, 56]], P.hempHawser, 1.3, 1);

  ensureSingleComponent(g, cx, 2, 30);
  return finish(id, g, ctx);
}

// 24. c10_udk_ruin_dugout_mooring_post (Iron-Banded Fungal-Timber Mooring Post)
function buildDugoutMooringPost(id, ctx) {
  const g = grid(90, 82, 84, 0.030);
  const cx = 45;
  const cz = 42;

  // Riverbank reef terrace on -X/-Z side + dark subterranean river channel on +X/+Z side
  stampCavernPlinth(g, cx - 10, cz - 8, 30, 28, 12, P.slateDamp, P.basaltAbyss, P.mossEmerald, 59);
  g.box(14, 0, 14, 80, 4, 74, P.basaltAbyss, 1);
  g.box(34, 4, 26, 78, 8, 72, P.darkRiverAbyss, 1);
  g.box(36, 8, 28, 76, 9, 70, P.darkRiverEddy, MAT_GLOW);

  // Massive iron-strapped petrified fungal-hardwood mooring post (y = 8..74) with glowing aqua water-wave runes
  const px = 28;
  const pz = 28;
  g.sculptTaperedSpine(
    [
      { x: px, y: 6, z: pz, r: 7.2 },
      { x: px, y: 38, z: pz, r: 6.0 },
      { x: px + 1, y: 70, z: pz, r: 5.2 },
    ],
    { stepsPerSeg: 18, colorFn: (x, y, z) => P.petrifiedBark(x & ~1, y, z & ~1) }
  );
  // Wrought-iron reinforcing straps & glowing water-glyph bands + amber beacon crown
  for (const hy of [22, 48, 64]) {
    g.ellipsoid(px, hy, pz, 6.8, 2.0, 6.8, P.castIronHeavy, 1);
  }
  for (let k = 0; k <= 24; k += 1) {
    const t = k / 24;
    const wy = 26 + t * 20;
    const ang = t * Math.PI * 3;
    setV(g, px + Math.cos(ang) * 6.0, wy, pz + Math.sin(ang) * 6.0, P.glowCyanBright, MAT_GLOW);
    setV(g, px + Math.cos(ang) * 5.2, wy, pz + Math.sin(ang) * 5.2, P.glowAquaMint, MAT_GLOW);
  }
  g.ellipsoid(px + 1, 73, pz, 4.2, 3.8, 4.2, P.glowAmberHoney, MAT_GLOW);

  // Moored narrow hollowed wooden dugout skiff floating at the reef steps (centered around x = 58, z = 50)
  for (let u = -20; u <= 20; u += 1) {
    const t = Math.abs(u) / 20;
    const halfBeam = Math.max(1.5, Math.round((1 - t * t * 0.82) * 7.5));
    const sheerRise = Math.round(t * t * 6);
    const bx = 56 + Math.round(u * 0.72);
    const bz = 50 + Math.round(u * 0.65);
    for (let w = -halfBeam; w <= halfBeam; w += 1) {
      const rx = bx - Math.round(w * 0.65);
      const rz = bz + Math.round(w * 0.72);
      const isGunwale = Math.abs(w) >= halfBeam - 1 || Math.abs(u) >= 17;
      g.box(rx, 6, rz, rx, 9 + sheerRise, rz, P.dugoutHull, 1);
      if (isGunwale) {
        g.box(rx, 9 + sheerRise, rz, rx, 14 + sheerRise, rz, P.hardwoodPlank, 1);
      } else if (u % 6 === 0) {
        g.box(rx, 9, rz, rx, 11, rz, P.petrifiedBark, 1);
      }
    }
  }
  // Glowing prow lantern crystal & continuous taut hemp mooring hawser from post collar to skiff prow
  g.ellipsoid(42, 19, 37, 2.2, 2.5, 2.2, P.glowAquaMint, MAT_GLOW);
  strand(g, [[px + 4, 48, pz + 3], [36, 31, 33], [42, 18, 37]], P.hempHawser, 1.4, 1);

  ensureSingleComponent(g, px, 3, pz);
  return finish(id, g, ctx);
}

// 25. c10_udk_ruin_drow_wrought_waylamp (Wrought-Iron Spiderweb Crystal Waylamp -- 100% 6-connected!)
function buildDrowWroughtWaylamp(id, ctx) {
  const g = grid(78, 108, 72, 0.026);
  const cx = 32;
  const cz = 36;

  stampCavernPlinth(g, cx + 6, cz, 29, 27, 9, P.slateDamp, P.basaltAbyss, P.mossSapphire, 67);

  // Stepped dark-iron gothic plinth + four curved arachnid-leg iron buttresses
  g.ellipsoid(cx, 10, cz, 11, 3.5, 11, P.wroughtIronDark, 1);
  g.ellipsoid(cx, 14, cz, 7.5, 3.0, 7.5, P.castIronHeavy, 1);
  for (let b = 0; b < 4; b += 1) {
    const ang = (b / 4) * Math.PI * 2 + Math.PI * 0.25;
    strand(
      g,
      [
        [cx + Math.cos(ang) * 12, 8, cz + Math.sin(ang) * 12],
        [cx + Math.cos(ang) * 8, 18, cz + Math.sin(ang) * 8],
        [cx + Math.cos(ang) * 3, 25, cz + Math.sin(ang) * 3],
      ],
      P.wroughtIronDark,
      1.3,
      1
    );
  }

  // Slender fluted wrought-iron lamp standard rising to y = 88
  g.sculptTaperedSpine(
    [
      { x: cx, y: 12, z: cz, r: 4.0 },
      { x: cx, y: 46, z: cz, r: 2.8 },
      { x: cx, y: 84, z: cz, r: 2.3 },
    ],
    { stepsPerSeg: 22, colorFn: (x, y, z) => (y % 14 < 2 ? P.galenaSilver(x & ~1, y, z & ~1) : P.wroughtIronDark(x & ~1, y, z & ~1)) }
  );
  // Decorative silver-iron collar nodes & spire finial
  g.ellipsoid(cx, 48, cz, 4.4, 2.2, 4.4, P.galenaSilver, 1);
  g.sculptTaperedSpine(
    [{ x: cx, y: 84, z: cz, r: 2.4 }, { x: cx, y: 97, z: cz, r: 1.0 }],
    { stepsPerSeg: 10, colorFn: (x, y, z) => P.galenaSilver(x & ~1, y, z & ~1) }
  );

  // Graceful S-curved wrought-iron swan-neck cantilever arm + spiderweb filigree spandrel ribs
  const armTipX = cx + 23;
  const armTipY = 86;
  strand(
    g,
    [
      [cx, 78, cz],
      [cx + 7, 92, cz],
      [cx + 16, 96, cz],
      [armTipX, armTipY, cz],
    ],
    P.wroughtIronDark,
    1.5,
    1
  );
  // Spiderweb filigree brace ribs connecting mast to overhanging scroll arm
  strand(g, [[cx, 64, cz], [cx + 9, 74, cz], [cx + 16, 94, cz]], P.galenaSilver, 1.0, 1);
  strand(g, [[cx + 4, 69, cz], [cx + 8, 89, cz]], P.galenaSilver, 0, 1);
  strand(g, [[cx + 9, 74, cz], [cx + 13, 94, cz]], P.galenaSilver, 0, 1);
  strand(g, [[cx + 2, 83, cz], [cx + 12, 81, cz]], P.galenaSilver, 0, 1);

  // Solid suspension hanger rod -> hexagonal wrought-iron cage -> glowing violet-cyan crystal lantern -> lower finial
  strand(g, [[armTipX, armTipY, cz], [armTipX, 76, cz]], P.agedBronze, 1.3, 1);
  // Upper lantern hood
  g.ellipsoid(armTipX, 75, cz, 6.5, 2.8, 6.5, P.wroughtIronDark, 1);
  // Glowing amethyst-and-cyan crystal core
  g.ellipsoid(
    armTipX,
    66,
    cz,
    4.8,
    7.5,
    4.8,
    (x, y, z) => (y > 66 ? P.glowViolet(x & ~1, y, z & ~1) : P.glowCyanBright(x & ~1, y, z & ~1)),
    MAT_GLOW
  );
  // Six vertical wrought-iron cage ribs framing the crystal core + lower iron cup & finial spike
  for (let r = 0; r < 6; r += 1) {
    const ang = (r / 6) * Math.PI * 2;
    const rx = armTipX + Math.cos(ang) * 5.6;
    const rz = cz + Math.sin(ang) * 5.6;
    strand(g, [[armTipX + Math.cos(ang) * 5.2, 74, cz + Math.sin(ang) * 5.2], [rx, 66, rz], [armTipX + Math.cos(ang) * 4.4, 58, cz + Math.sin(ang) * 4.4]], P.wroughtIronDark, 0, 1);
  }
  g.ellipsoid(armTipX, 58, cz, 5.2, 2.4, 5.2, P.wroughtIronDark, 1);
  strand(g, [[armTipX, 57, cz], [armTipX, 50, cz]], P.agedBronze, 1.1, 1);

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 26. c10_udk_ruin_duergar_riveted_marker (Riveted Dark-Iron & Brass Mine Marker)
function buildDuergarRivetedMarker(id, ctx) {
  const g = grid(76, 86, 72, 0.028);
  const cx = 38;
  const cz = 36;

  stampCavernPlinth(g, cx, cz, 31, 29, 9, P.graniteGrey, P.basaltAbyss, P.galenaSilver, 71);

  // Heavy stepped granite & cast-iron octagonal mine-shaft boundary monument (y = 8..74)
  g.box(cx - 18, 7, cz - 15, cx + 18, 14, cz + 15, P.limestoneWarm, 1);
  g.box(cx - 15, 14, cz - 12, cx + 15, 18, cz + 12, P.wroughtIronDark, 1);
  g.box(cx - 13, 18, cz - 10, cx + 13, 64, cz + 10, P.castIronHeavy, 1);

  // Raised dark-iron corner angle flanges & protruding rivet studs
  for (const sx of [-13, 11]) {
    for (const sz of [-10, 8]) {
      g.box(cx + sx, 18, cz + sz, cx + sx + 2, 64, cz + sz + 2, P.wroughtIronDark, 1);
    }
  }
  for (let ry = 22; ry <= 60; ry += 7) {
    for (const rx of [cx - 12, cx + 12]) {
      g.box(rx, ry, cz + 10, rx + 1, ry + 1, cz + 11, P.galenaSilver, 1);
      g.box(rx, ry, cz - 11, rx + 1, ry + 1, cz - 10, P.galenaSilver, 1);
    }
  }

  // Octagonal embossed brass shaft-number nameplate + recessed crimson warning crystal visor on front & back
  for (const dirZ of [-1, 1]) {
    const fz = cz + dirZ * 11;
    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) <= 13) {
          const isRim = Math.abs(dx) + Math.abs(dy) >= 11;
          setV(g, cx + dx, 33 + dy, fz, isRim ? P.agedBronze : P.brassPlate, 1);
        }
      }
    }
    // Chiseled mine-stratum numeral bars on the brass plaque
    g.box(cx - 5, 31, fz + dirZ, cx - 3, 37, fz + dirZ, P.wroughtIronDark, 1);
    g.box(cx - 1, 31, fz + dirZ, cx + 1, 37, fz + dirZ, P.wroughtIronDark, 1);
    g.box(cx + 3, 31, fz + dirZ, cx + 5, 37, fz + dirZ, P.wroughtIronDark, 1);
    // Glowing crimson warning rune visor above the brass plaque
    g.box(cx - 7, 49, fz, cx + 7, 56, fz + dirZ, P.wroughtIronDark, 1);
    g.box(cx - 5, 51, fz + dirZ, cx + 5, 54, fz + dirZ, P.glowCrimsonLamp, MAT_GLOW);
  }

  // Heavy beveled iron cornice + caged amber-gold mine beacon dome at top (y = 64..78)
  g.box(cx - 16, 64, cz - 13, cx + 16, 68, cz + 13, P.wroughtIronDark, 1);
  g.box(cx - 11, 68, cz - 9, cx + 11, 71, cz + 9, P.castIronHeavy, 1);
  g.ellipsoid(cx, 74, cz, 5.5, 5.0, 5.5, P.glowAmberHoney, MAT_GLOW);
  strand(g, [[cx - 6, 70, cz], [cx, 79, cz], [cx + 6, 70, cz]], P.wroughtIronDark, 1.0, 1);
  strand(g, [[cx, 70, cz - 6], [cx, 79, cz], [cx, 70, cz + 6]], P.wroughtIronDark, 1.0, 1);

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 27. c10_udk_ruin_natural_chasm_arch (Chasm-Spanning Natural Karst Archway)
function buildNaturalChasmArch(id, ctx) {
  const g = grid(114, 78, 74, 0.034);
  const cx = 57;
  const cz = 37;

  // Grounded twin cliff abutments + deep rushing bioluminescent chasm river connecting the base at y = 0..8
  g.box(6, 0, 12, 108, 4, 62, P.basaltAbyss, 1);
  g.box(26, 4, 15, 88, 7, 59, P.darkRiverAbyss, 1);
  g.box(30, 7, 19, 84, 8, 55, P.darkRiverEddy, MAT_GLOW);

  // Craggy left & right karst cliff piers (x = 6..32 and x = 82..108, rising to y = 52)
  for (const side of [-1, 1]) {
    const px = cx + side * 38;
    g.sculptTaperedSpine(
      [
        { x: px, y: 4, z: cz, rx: 16, ry: 8, rz: 23 },
        { x: px - side * 5, y: 26, z: cz, rx: 15, ry: 10, rz: 21 },
        { x: px - side * 10, y: 46, z: cz, rx: 13, ry: 8, rz: 19 },
      ],
      { stepsPerSeg: 14, colorFn: (x, y, z) => (y % 8 < 3 ? P.limestoneDark(x & ~1, y, z & ~1) : P.basaltWet(x & ~1, y, z & ~1)) }
    );
  }

  // Sweeping natural stone arch vault spanning x = 14..100 with open river chasm void beneath (y = 8..40 clear at center!)
  for (let x = 12; x <= 102; x += 1) {
    const u = (x - cx) / 45;
    const deckTop = Math.round(60 - u * u * 12);
    const intrados = Math.round(43 - u * u * 31);
    const yLo = Math.max(4, intrados);
    for (let z = 17; z <= 57; z += 1) {
      const zEdge = Math.min(z - 17, 57 - z);
      const rough = Math.round(Math.sin(x * 0.17 + z * 0.21) * 1.5);
      for (let y = yLo + rough; y <= deckTop; y += 1) {
        const isStepPath = y >= deckTop - 1 && z >= 23 && z <= 51;
        const isCrystalVein = zEdge <= 1 && Math.abs(y - (yLo + 4)) <= 1 && (x + y) % 5 < 3;
        if (isCrystalVein) {
          setV(g, x, y, z, x % 2 === 0 ? P.glowCyanBright : P.glowAmethystLight, MAT_GLOW);
        } else if (isStepPath) {
          setV(g, x, y, z, (Math.floor(x / 5) % 2 === 0 ? P.bluestoneCarved : P.mossDeepTeal), 1);
        } else {
          setV(g, x, y, z, y > deckTop - 5 ? P.limestoneWarm : P.limestoneDark, 1);
        }
      }
      // Low dry-stone parapets along front & back bridge margins
      if ((z >= 18 && z <= 21) || (z >= 53 && z <= 56)) {
        if (Math.abs(x - cx) < 38 && x % 7 !== 3) {
          g.box(x, deckTop + 1, z, x, deckTop + 5, z, P.calciteCream, 1);
        }
      }
    }
  }

  // Hanging karst stalactites under the arch ribs & twin glowing trail cairns at crown
  for (const sx of [cx - 14, cx, cx + 15]) {
    stampStalactite(g, sx, 42 - Math.round(((sx - cx) / 45) ** 2 * 30), 20, 9, 2.2, P.calciteIvory, P.glowAquaMint);
  }
  g.box(cx - 2, 61, 18, cx + 2, 68, 22, P.glowCyanBright, MAT_GLOW);
  g.box(cx + 4, 60, 52, cx + 8, 67, 56, P.glowAmethystLight, MAT_GLOW);

  ensureSingleComponent(g, 18, 3, cz);
  return finish(id, g, ctx);
}

// 28. c10_udk_ruin_eddy_cobble_shoal (Swirling Eddy Cobble Shoal -- Y >= 52)
function buildEddyCobbleShoal(id, ctx) {
  const g = grid(94, 80, 88, 0.030);
  const cx = 47;
  const cz = 44;

  // Submerged basalt riverbed + crescent cobble shoal bar + swirling bioluminescent eddy pool
  stampCavernPlinth(g, cx, cz, 42, 39, 6, P.darkRiverAbyss, P.basaltAbyss, null, 73);
  for (let z = 12; z <= 76; z += 1) {
    for (let x = 12; x <= 82; x += 1) {
      const nx = (x - cx) / 40;
      const nz = (z - cz) / 37;
      if (nx * nx + nz * nz > 0.92) continue;
      // Inner bend (-X, -Z) is raised rounded cobble shoal; outer bend (+X, +Z) is swirling eddy water
      const bend = (x - (cx - 6)) * 0.65 + (z - (cz - 6)) * 0.65;
      if (bend < 4) {
        const cobbleH = 8 + Math.round(clamp((4 - bend) * 0.28, 0, 8) + Math.sin(x * 0.45) * Math.cos(z * 0.45) * 1.4);
        for (let y = 5; y <= cobbleH; y += 1) {
          const isPebble = ((Math.floor(x / 3) * 11 + Math.floor(z / 3) * 17) % 5 === 0);
          setV(g, x, y, z, isPebble ? P.shaleSilver : P.slateDamp, 1);
        }
      } else {
        const eddyDist = Math.hypot(x - (cx + 14), z - (cz + 12));
        const eddyAng = Math.atan2(z - (cz + 12), x - (cx + 14));
        const spiral = Math.sin(eddyDist * 0.55 - eddyAng * 2.0);
        const wMat = spiral > 0.55 ? P.glowAquaMint : spiral > 0.0 ? P.darkRiverEddy : P.darkRiverMirror;
        setV(g, x, 7, z, wMat, spiral > 0.0 ? MAT_GLOW : 1);
      }
    }
  }

  // Glowing pumice reef islets & washed crystal gravel on the cobble bar
  g.ellipsoid(cx + 14, 9, cz + 12, 5.5, 2.8, 5.0, P.gypsumFrost, MAT_GLOW);
  g.ellipsoid(cx + 4, 10, cz + 22, 4.2, 2.4, 4.0, P.glowCyanBright, MAT_GLOW);
  g.ellipsoid(cx - 8, 14, cz + 4, 3.2, 2.2, 3.2, P.glowAmethystLight, MAT_GLOW);

  // Steep cavern cliff wall & stalactite overhang rising behind the inner cobble bank (y up to 73 >> 52)
  stampCavernCliffWall(g, {
    x0: 14,
    x1: 64,
    zBack: 10,
    thickness: 12,
    height: 73,
    rockDark: P.basaltWet,
    rockMid: P.limestoneDark,
    veinMat: P.shaleSilver,
    glowSeamMat: P.glowCyanBright,
    archOverhang: 9,
    seed: 79,
  });
  stampStalactite(g, 30, 68, 25, 20, 3.2, P.calciteCream, P.glowAquaMint);
  stampStalactite(g, 46, 65, 24, 17, 2.8, P.calciteIvory, P.glowCyanBright);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

// 29. c10_udk_ruin_vent_cold_fount (Deep-Cavern Draft Cold Fount -- Y >= 52)
function buildVentColdFount(id, ctx) {
  const g = grid(84, 80, 84, 0.028);
  const cx = 42;
  const cz = 42;

  stampCavernPlinth(g, cx, cz, 36, 36, 9, P.slateDamp, P.basaltAbyss, P.mossEmerald, 83);

  // Two-tier crystalline rubble & travertine fount basin (y = 8..25)
  stampTravertinePoolBasin(g, {
    cx,
    cz,
    yBottom: 7,
    yRim: 18,
    rx: 27,
    rz: 27,
    wallMat: P.limestoneDark,
    lipMat: P.calciteCream,
    waterMat: P.poolTurquoise,
    waterCoreMat: P.glowCyanBright,
  });
  stampTravertinePoolBasin(g, {
    cx,
    cz,
    yBottom: 14,
    yRim: 25,
    rx: 17,
    rz: 17,
    wallMat: P.travertineGold,
    lipMat: P.calciteIvory,
    waterMat: P.glowCyanBright,
    waterCoreMat: P.glowIceWhite,
  });

  // Artesian ice-cyan luminescent cold-spring geyser column surging to y = 72 (>> 52) + arching splash plumes
  g.sculptTaperedSpine(
    [
      { x: cx, y: 18, z: cz, r: 7.2 },
      { x: cx, y: 44, z: cz, r: 4.8 },
      { x: cx, y: 66, z: cz, r: 3.4 },
      { x: cx, y: 72, z: cz, r: 2.0 },
    ],
    {
      stepsPerSeg: 16,
      matKey: MAT_GLOW,
      colorFn: (x, y, z, t) =>
        (t > 0.55 ? P.glowIceWhite(x & ~1, y, z & ~1) : P.glowCyanBright(x & ~1, y, z & ~1)),
    }
  );
  // Six arching frothy water-bell spray streams cascading from the upper fount jet back into the stone basin
  for (let a = 0; a < 6; a += 1) {
    const ang = (a / 6) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 14; s += 1) {
      const t = s / 14;
      const rad = 3 + t * 19;
      const y = 62 + Math.sin(t * Math.PI * 0.65) * 8 - t * t * 52;
      pts.push([cx + Math.cos(ang) * rad, y, cz + Math.sin(ang) * rad]);
    }
    strand(g, pts, a % 2 === 0 ? P.glowAquaMint : P.glowIceWhite, 1.15, MAT_GLOW);
  }

  // Oxygen-loving glowing mini-mushrooms clustered around the outer stone rim
  for (const [mx, mz, mh, capMat] of [
    [cx - 24, cz + 6, 26, P.glowAquaMint],
    [cx + 23, cz - 8, 25, P.glowGoldVein],
    [cx + 6, cz + 24, 27, P.glowCyanBright],
    [cx - 8, cz - 24, 24, P.glowAquaMint],
  ]) {
    strand(g, [[mx, 16, mz], [mx, mh, mz]], P.stalkIvory, 1.2, 1);
    g.ellipsoid(mx, mh + 1, mz, 4.2, 2.2, 4.2, capMat, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 30. c10_udk_ruin_glowstone_waystele (Glowstone-Inlaid Basalt Milestone)
function buildGlowstoneWaystele(id, ctx) {
  const g = grid(76, 94, 72, 0.028);
  const cx = 38;
  const cz = 36;

  stampCavernPlinth(g, cx, cz, 31, 29, 9, P.slateDamp, P.basaltAbyss, P.mossSapphire, 89);

  // Stepped carved basalt sanctuary pedestal (y = 7..19)
  g.box(cx - 19, 7, cz - 16, cx + 19, 13, cz + 16, P.limestoneDark, 1);
  g.box(cx - 15, 13, cz - 13, cx + 15, 18, cz + 13, P.bluestoneCarved, 1);
  g.box(cx - 13, 18, cz - 11, cx + 13, 20, cz + 11, P.agedBronze, 1);

  // Tall tapering chamfered black-basalt wayfinding obelisk stele (y = 20..87)
  for (let y = 20; y <= 78; y += 1) {
    const t = (y - 20) / 58;
    const hw = Math.round(11 - t * 2.5);
    const hd = Math.round(8 - t * 1.8);
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 2) continue;
        setV(g, cx + dx, y, cz + dz, P.magnetitePitch, 1);
      }
    }
  }
  // Pyramidal obelisk apex (y = 79..87)
  for (let dy = 0; dy <= 8; dy += 1) {
    const r = Math.max(1, 8 - dy);
    g.box(cx - r, 79 + dy, cz - Math.max(1, r - 2), cx + r, 79 + dy, cz + Math.max(1, r - 2), dy > 5 ? P.glowIceWhite : P.galenaSilver, dy > 5 ? MAT_GLOW : 1);
  }

  // Embedded diamond-shaped celestial-cyan & moon-white night-luminescent gemstone core + rune channels
  for (const dirZ of [-1, 1]) {
    const fz = cz + dirZ * 8;
    for (let dy = -10; dy <= 10; dy += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const manhattan = Math.abs(dx) * 1.3 + Math.abs(dy);
        if (manhattan <= 10.5) {
          const mat = manhattan < 4.5 ? P.glowIceWhite : manhattan < 8.0 ? P.glowCyanBright : P.agedBronze;
          setV(g, cx + dx, 54 + dy, fz, mat, manhattan < 8.0 ? MAT_GLOW : 1);
        }
      }
    }
    // Chiseled glowing distance-rune channels below the diamond gem
    g.box(cx - 1, 24, fz, cx + 1, 42, fz, P.glowAquaMint, MAT_GLOW);
    for (const ry of [28, 34, 40]) {
      g.box(cx - 5, ry, fz, cx + 5, ry + 1, fz, P.glowCyanBright, MAT_GLOW);
    }
  }

  // Trailside small bioluminescent mushrooms at plinth corners
  for (const [mx, mz] of [[cx - 17, cz + 14], [cx + 17, cz - 14]]) {
    strand(g, [[mx, 12, mz], [mx, 21, mz]], P.stalkIvory, 1.1, 1);
    g.ellipsoid(mx, 22, mz, 3.6, 2.0, 3.6, P.glowAquaMint, MAT_GLOW);
  }

  ensureSingleComponent(g, cx, 4, cz);
  return finish(id, g, ctx);
}

// 31. c10_udk_ruin_cliff_plank_catwalk (Cliff-Socketed Hardwood Catwalk -- 100% 6-connected!)
// Deep basalt cliff wall foot, lower diagonal brace struts & forged-iron cliff anchor bolts reaching minY <= -0.35m
function buildCliffPlankCatwalk(id, ctx) {
  const vs = 0.032;
  const sink = 12; // -12 * 0.032 = -0.384m <= -0.35m
  const g = grid(98, 102, 78, vs);
  const cx = 49;

  // Sheer craggy cavern rock cliff wall extending down into the submerged cliff bedrock (y = 0..95)
  stampCavernCliffWall(g, {
    x0: 8,
    x1: 90,
    zBack: 8,
    thickness: 16,
    height: sink + 83,
    rockDark: P.limestoneDark,
    rockMid: P.limestoneWarm,
    veinMat: P.shaleSilver,
    glowSeamMat: P.glowAzureVein,
    archOverhang: 7,
    seed: 97,
  });

  // Irregular craggy basalt cliff-foot bedrock spurs plunging to y = 0 + natural winding dark-river eddy pockets (zero flat slab!)
  const spurSpecs = [
    [18, 42, 9.5],
    [38, 56, 11.0],
    [58, 46, 10.0],
    [78, 58, 10.5],
  ];
  for (const [sx, zTip, rBase] of spurSpecs) {
    strand(
      g,
      [
        [sx, sink + 6, 16],
        [sx + (sx % 4 === 0 ? 2 : -2), Math.round(sink * 0.55), Math.round((16 + zTip) * 0.54)],
        [sx, 1, zTip],
      ],
      P.basaltWet,
      rBase * 0.46,
      1
    );
    g.ellipsoid(sx, 2, zTip, rBase * 0.55, 2.4, rBase * 0.55, P.basaltAbyss, 1);
    g.box(sx - 2, 0, 12, sx + 2, 3, Math.min(34, zTip), P.basaltAbyss, 1);
  }
  // Undulating dark-river eddy channel washing between the irregular cliff-toe spurs around ground level (y = sink - 3 .. sink + 2)
  strand(
    g,
    [
      [15, sink - 1, 31],
      [30, sink, 38],
      [49, sink, 34],
      [68, sink, 40],
      [83, sink - 1, 33],
    ],
    P.darkRiverAbyss,
    6.2,
    1
  );
  strand(
    g,
    [
      [20, sink + 1, 32],
      [38, sink + 1, 37],
      [58, sink + 1, 35],
      [77, sink + 1, 38],
    ],
    P.darkRiverEddy,
    3.2,
    MAT_GLOW
  );

  // Four heavy socketed cross-beams + upper & submerged lower diagonal brace struts + forged-iron cliff rock-anchor bolts
  const beamXs = [18, 38, 58, 78];
  for (const bx of beamXs) {
    // Main horizontal cantilever bearer socketed deep into cliff (z = 16..54, y = sink + 41 .. sink + 44)
    g.box(bx - 1, sink + 41, 16, bx + 2, sink + 44, 54, P.petrifiedBark, 1);

    // Full-depth forged-iron cliff anchor plate descending into submerged bedrock (y = 2 .. sink + 46, z = 19..23)
    g.box(bx - 2, 2, 19, bx + 3, sink + 46, 23, P.castIronHeavy, 1);
    // Forged-iron rock-anchor bolts & anchor rods driven deep into the cliff wall (including submerged y = 3, 10)
    for (const ay of [3, 10, sink + 10, sink + 24, sink + 38]) {
      g.box(bx - 1, ay - 1, 12, bx + 2, ay + 1, 25, P.wroughtIronDark, 1);
      setV(g, bx, ay, 26, P.galenaSilver, 1);
    }

    // Upper diagonal wrought-iron knee-brace strut from cliff (z = 22, y = sink + 24) to outer beam (z = 51, y = sink + 42)
    strand(g, [[bx, sink + 24, 22], [bx, sink + 33, 37], [bx, sink + 42, 51]], P.wroughtIronDark, 1.5, 1);
    // Deep lower diagonal timber-and-iron brace strut rising from submerged cliff anchor (y = 3, z = 22) to mid & outer bearer!
    strand(g, [[bx, 3, 22], [bx, sink + 18, 32], [bx, sink + 33, 37]], P.petrifiedBark, 1.6, 1);
    strand(g, [[bx, 5, 23], [bx, sink + 41, 47]], P.castIronHeavy, 1.2, 1);

    // Vertical iron tension tie in the middle of the triangular bracket
    strand(g, [[bx, sink + 33, 37], [bx, sink + 42, 37]], P.castIronHeavy, 1.1, 1);
    // Outer guardrail stanchion post rising from bearer end (z = 52..54, y = sink + 44 .. sink + 60)
    g.box(bx - 1, sink + 44, 52, bx + 1, sink + 60, 54, P.wroughtIronDark, 1);
  }

  // Thick cross-laid hardwood catwalk planks (x = 12..86, z = 23..51, y = sink + 45 .. sink + 46)
  for (let x = 12; x <= 86; x += 1) {
    const isGap = x % 6 === 0;
    const plankMat = Math.floor(x / 6) % 2 === 0 ? P.hardwoodPlank : P.dugoutHull;
    g.box(x, isGap ? sink + 44 : sink + 45, 23, x, sink + 46, 51, isGap ? P.petrifiedBark : plankMat, 1);
  }

  // Thick timber top handrail + mid-height sagged iron guard chain + glowing corner safety lanterns
  g.box(14, sink + 58, 52, 82, sink + 60, 54, P.hardwoodPlank, 1);
  for (let i = 0; i < beamXs.length - 1; i += 1) {
    const xA = beamXs[i];
    const xB = beamXs[i + 1];
    const xM = Math.round((xA + xB) * 0.5);
    strand(g, [[xA, sink + 53, 53], [xM, sink + 49, 53], [xB, sink + 53, 53]], P.galenaSilver, 1.0, 1);
  }
  g.ellipsoid(18, sink + 63, 53, 2.5, 3.0, 2.5, P.glowAmberHoney, MAT_GLOW);
  g.ellipsoid(78, sink + 63, 53, 2.5, 3.0, 2.5, P.glowCyanBright, MAT_GLOW);

  ensureSingleComponent(g, cx, sink + 3, 18);
  return shiftSubmergedHandle2(finish(id, g, ctx), -sink * vs);
}

// 32. c10_udk_ruin_mirror_still_pool (Windless Obsidian-Mirror Cavern Pool -- Y >= 52)
function buildMirrorStillPool(id, ctx) {
  const g = grid(94, 82, 92, 0.030);
  const cx = 47;
  const cz = 46;

  stampCavernPlinth(g, cx, cz, 42, 41, 7, P.slateDamp, P.basaltAbyss, P.mossDeepTeal, 103);

  // Obsidian-black & deep-sapphire mirror pool basin occupying front & center (y = 4..11)
  stampTravertinePoolBasin(g, {
    cx,
    cz: cz + 6,
    yBottom: 4,
    yRim: 12,
    rx: 34,
    rz: 30,
    wallMat: P.basaltWet,
    lipMat: P.slateDamp,
    waterMat: P.darkRiverMirror,
    waterCoreMat: P.darkRiverEddy,
  });

  // Semi-arched stalactite rock alcove & weeping flowstone grotto wall embracing the mirror pool (y up to 76 >> 52)
  for (let y = 6; y <= 75; y += 1) {
    const yNorm = (y - 6) / 69;
    const archSpan = Math.PI * (0.92 - yNorm * 0.24);
    const steps = 46;
    for (let i = 0; i <= steps; i += 1) {
      const ang = Math.PI + (0.5 - i / steps) * archSpan + Math.PI * 0.5;
      // Semi-arch wrapping rear (-Z) and both flanks (-X, +X)
      const radX = 35 - (yNorm > 0.5 ? (yNorm - 0.5) * 26 : 0);
      const radZ = 31 - (yNorm > 0.5 ? (yNorm - 0.5) * 22 : 0);
      const wx = cx + Math.cos(ang - Math.PI) * radX;
      const wz = cz + 2 - Math.abs(Math.sin(ang - Math.PI)) * radZ;
      const r = 4.6 - yNorm * 1.4;
      const mat = (Math.floor(y / 6) + i) % 4 === 0 ? P.calciteCream : P.limestoneDark;
      g.ellipsoid(wx, y, wz, r, 1.4, r, mat, 1);
    }
  }

  // Hanging calcite stalactites & mirrored glowing amethyst cluster + cyan nightcap mushrooms on pool shore
  for (const [sx, sy, sz, len] of [
    [cx, 72, cz - 14, 24],
    [cx - 14, 68, cz - 12, 20],
    [cx + 15, 67, cz - 11, 19],
    [cx - 24, 58, cz - 4, 15],
    [cx + 24, 58, cz - 4, 15],
  ]) {
    stampStalactite(g, sx, sy, sz, len, 3.0, P.calciteIvory, P.glowAquaMint);
  }

  // Shoreline amethyst crystal cluster on +X bank + mirror reflection patch on still water
  for (const [dx, dy, dz, rB] of [
    [3, 26, -2, 4.2],
    [-4, 20, 3, 3.4],
    [5, 18, 4, 3.2],
  ]) {
    stampHexPrism(g, {
      x0: cx + 24,
      y0: 11,
      z0: cz + 10,
      dx,
      dy,
      dz,
      steps: 24,
      rBase: rB,
      rootMat: P.glowAmethystDeep,
      midMat: P.glowAmethystLight,
      crownMat: P.glowViolet,
      tipMat: P.glowIceWhite,
      glowFrom: 0.15,
    });
  }
  // Glowing cyan nightcap mushroom pair on -X bank + crisp reflection glints in the obsidian water
  strand(g, [[cx - 24, 11, cz + 14], [cx - 23, 24, cz + 14]], P.stalkIvory, 1.4, 1);
  g.ellipsoid(cx - 23, 25, cz + 14, 6.0, 2.8, 6.0, P.glowCyanBright, MAT_GLOW);
  g.ellipsoid(cx + 17, 11, cz + 10, 4.5, 0.8, 4.5, P.glowAmethystLight, MAT_GLOW);
  g.ellipsoid(cx - 17, 11, cz + 14, 4.8, 0.8, 4.8, P.glowCyanBright, MAT_GLOW);
  g.ellipsoid(cx, 11, cz + 2, 3.5, 0.8, 5.5, P.glowIceWhite, MAT_GLOW);

  ensureSingleComponent(g, cx, 3, cz);
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 2 SUBTERRANEAN V3 REGISTRY & UPGRADER (Remaining 16 -> Full Pack 32/32)
 * ========================================================================== */

export const PART2_SUBTERRANEAN_V3_SPECS = Object.freeze({
  c10_udk_cryst_gypsum_blossom_wall: {
    vs: 0.028,
    build: buildGypsumBlossomWall,
    span: [76, 79, 49],
  },
  c10_udk_karst_travertine_terrace_pool: {
    vs: 0.030,
    build: buildTravertineTerracePool,
    span: [83, 76, 78],
  },
  c10_udk_cryst_magnetite_dark_spire: {
    vs: 0.030,
    build: buildMagnetiteDarkSpire,
    span: [70, 92, 70],
  },
  c10_udk_cryst_moonwhite_radial_spray: {
    vs: 0.028,
    build: buildMoonwhiteRadialSpray,
    span: [72, 79, 72],
  },
  c10_udk_cryst_amber_resin_outcrop: {
    vs: 0.028,
    build: buildAmberResinOutcrop,
    span: [72, 72, 68],
  },
  c10_udk_karst_echo_lotus_basin: {
    vs: 0.028,
    build: buildEchoLotusBasin,
    span: [75, 77, 77],
  },
  c10_udk_ruin_bluestone_ferry_steps: {
    vs: 0.032,
    build: buildBluestoneFerrySteps,
    span: [73, 77, 77],
  },
  c10_udk_ruin_dugout_mooring_post: {
    vs: 0.030,
    build: buildDugoutMooringPost,
    span: [75, 77, 69],
  },
  c10_udk_ruin_drow_wrought_waylamp: {
    vs: 0.026,
    build: buildDrowWroughtWaylamp,
    span: [58, 99, 54],
  },
  c10_udk_ruin_duergar_riveted_marker: {
    vs: 0.028,
    build: buildDuergarRivetedMarker,
    span: [60, 81, 57],
  },
  c10_udk_ruin_natural_chasm_arch: {
    vs: 0.034,
    build: buildNaturalChasmArch,
    span: [109, 69, 51],
  },
  c10_udk_ruin_eddy_cobble_shoal: {
    vs: 0.030,
    build: buildEddyCobbleShoal,
    span: [84, 74, 79],
  },
  c10_udk_ruin_vent_cold_fount: {
    vs: 0.028,
    build: buildVentColdFount,
    span: [73, 75, 72],
  },
  c10_udk_ruin_glowstone_waystele: {
    vs: 0.028,
    build: buildGlowstoneWaystele,
    span: [62, 88, 59],
  },
  c10_udk_ruin_cliff_plank_catwalk: {
    vs: 0.032,
    build: buildCliffPlankCatwalk,
    span: [83, 84, 61],
  },
  c10_udk_ruin_mirror_still_pool: {
    vs: 0.030,
    build: buildMirrorStillPool,
    span: [84, 77, 83],
  },
});

const W08_PART2_SUBMERGED_IDS = new Set([
  'c10_udk_cryst_magnetite_dark_spire',
  'c10_udk_cryst_amber_resin_outcrop',
  'c10_udk_ruin_cliff_plank_catwalk',
]);

const PART2_DESCRIPTOR_METRICS_BY_ID = buildUnderdarkDescriptorMetricsIndex(DESCRIPTOR_METRICS);

function getSubmergedMetaPart2(id, cfg) {
  const row = PART2_DESCRIPTOR_METRICS_BY_ID.get(id);
  if (!row) {
    throw new Error(`Missing descriptorMetrics.json row for "${id}" in pack_c10_underdark_fungi_and_crystals`);
  }
  if (!row.submergedMeta) {
    throw new Error(`Missing descriptorMetrics.json submergedMeta for "${id}" in pack_c10_underdark_fungi_and_crystals`);
  }
  const { bounds, span } = row.submergedMeta;
  const expectedSpan = [
    Math.max(1, Math.round((bounds.max.x - bounds.min.x) / cfg.vs)),
    Math.max(1, Math.round((bounds.max.y - bounds.min.y) / cfg.vs)),
    Math.max(1, Math.round((bounds.max.z - bounds.min.z) / cfg.vs)),
  ];
  if (span[0] !== expectedSpan[0] || span[1] !== expectedSpan[1] || span[2] !== expectedSpan[2]) {
    throw new Error(
      `descriptorMetrics.json submergedMeta span mismatch for "${id}": stored=[${span.join(',')}], expected=[${expectedSpan.join(',')}]`
    );
  }
  return row.submergedMeta;
}

for (const id of W08_PART2_SUBMERGED_IDS) {
  getSubmergedMetaPart2(id, PART2_SUBTERRANEAN_V3_SPECS[id]);
}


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
  c10_udk_karst_echo_lotus_basin: Object.freeze({ mod: _wtHmMod0, vs: 0.035, span: Object.freeze([112, 111, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -1.96, y: 0, z: -1.9425 }), max: Object.freeze({ x: 1.96, y: 3.885, z: 1.9425 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "karst_calcite_lotus_pool", outlineXZ: Object.freeze([Object.freeze([-0.37445, -0.8225]), Object.freeze([0.23445, -0.8225]), Object.freeze([0.665, -0.39195]), Object.freeze([0.665, 0.21695]), Object.freeze([0.23445, 0.6475]), Object.freeze([-0.37445, 0.6475]), Object.freeze([-0.805, 0.21695]), Object.freeze([-0.805, -0.39195])]), bottomY: 0.49, levelY: 0.9625, rimY: 1.05, waveM: 0.012 })]), flows: Object.freeze([Object.freeze({ id: "stalactite_drip_pour", kind: "pour", source: Object.freeze([-0.07, 2.38, -0.0875]), receiver: "karst_calcite_lotus_pool", landingXZ: Object.freeze([-0.07, -0.0875]), widthM: 0.06 })]) }) }),
});

export function upgradeSubterraneanPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (!entry) return entry;
  const cfg = PART2_SUBTERRANEAN_V3_SPECS[entry.id];
  if (!cfg) return entry;
  if (!W08_PART2_SUBMERGED_IDS.has(entry.id)) {
    return upgrade(entry, cfg.build, cfg.vs, cfg.span);
  }
  const { bounds, span } = getSubmergedMetaPart2(entry.id, cfg);
  const scalePoint = (p) =>
    Object.fromEntries(
      ['x', 'y', 'z'].map((k) => [
        k,
        +(
          bounds.min[k] +
          ((p[k] - entry.bounds.min[k]) * (bounds.max[k] - bounds.min[k])) /
            Math.max(1e-6, entry.bounds.max[k] - entry.bounds.min[k])
        ).toFixed(5),
      ])
    );
  const colliders = entry.colliders?.map((c) =>
    c.bounds ? { ...c, bounds: { min: scalePoint(c.bounds.min), max: scalePoint(c.bounds.max) } } : c
  );
  return upgrade(entry, cfg.build, cfg.vs, span, {
    allowSubmergedBelowZero: true,
    bounds,
    ...(colliders ? { colliders } : {}),
  });
}
