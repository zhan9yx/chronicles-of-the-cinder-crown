/**
 * @file src/content/packs/weather_curtains/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 11 (Carbon-03):
 * Full-pack 16/16 V3 Mastercraft volumetric weather curtains and grounded
 * environmental weather-vignette wonders for `pack_c1_weather_curtains_volumetric`.
 *
 * Architectural guarantees:
 *  - Only imports `src/core/VoxelV3SurfaceCraft.js` and `src/core/VoxelCraftKernel.js`.
 *  - Every entry combines a representative grounded terrain/flora/reef/altar plinth
 *    at y = 0 with continuous 6-neighbor-interlocked multi-layered volumetric airflow
 *    ribbons, slanted rain veils, forked lightning shafts, blizzard vortex walls,
 *    aurora silk draperies, rising spore plumes, and parhelion ice-crystal halos.
 *  - Finalized with `pruneDisconnected(g)` so 6-neighbor connectivity
 *    is strictly 1 component (`0 DISCONNECTED`).
 *  - Zero WotC proprietary terms, zero middle-dot characters, zero Unicode Emoji,
 *    and zero forbidden smooth geometry tokens.
 */

import {
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const WEATHER_CURTAINS_V3_CONFIGS = Object.freeze({
  c1_weather_spring_sakura_breeze: Object.freeze({ vs: 0.036, span: [105, 177, 103] }),
  c1_weather_summer_sunlit_pollen: Object.freeze({ vs: 0.036, span: [104, 179, 103] }),
  c1_weather_autumn_maple_gust: Object.freeze({ vs: 0.036, span: [107, 177, 110] }),
  c1_weather_monsoon_slanted_rain: Object.freeze({ vs: 0.038, span: [106, 187, 103] }),
  c1_weather_thunder_tempest_deluge: Object.freeze({ vs: 0.038, span: [115, 195, 107] }),
  c1_weather_coastal_tradewind_spray: Object.freeze({ vs: 0.038, span: [107, 172, 107] }),
  c1_weather_winter_gentle_snowfall: Object.freeze({ vs: 0.036, span: [103, 183, 103] }),
  c1_weather_frostspine_polar_blizzard: Object.freeze({ vs: 0.038, span: [107, 186, 107] }),
  c1_weather_volcanic_cinder_ashfall: Object.freeze({ vs: 0.038, span: [105, 189, 103] }),
  c1_weather_badland_dust_squall: Object.freeze({ vs: 0.038, span: [111, 187, 107] }),
  c1_weather_astral_mana_aurora_spore: Object.freeze({ vs: 0.038, span: [105, 192, 105] }),
  c1_weather_blighted_crimson_miasma: Object.freeze({ vs: 0.038, span: [103, 176, 103] }),
  c1_weather_subterranean_biolum_spore_drift: Object.freeze({ vs: 0.036, span: [103, 185, 103] }),
  c1_weather_mistfen_herbal_morning_fog: Object.freeze({ vs: 0.036, span: [107, 165, 107] }),
  c1_weather_steppe_golden_dandelion_gale: Object.freeze({ vs: 0.036, span: [107, 182, 107] }),
  c1_weather_glacier_diamond_dust_halo: Object.freeze({ vs: 0.038, span: [107, 188, 107] }),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 7) {
  let h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pruneDisconnected(g) {
  const { cells, dimX: X, dimZ: Z } = g;
  const S = X * Z;
  const labels = new Uint16Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let compId = 0;
  let bestComp = 0;
  let bestCount = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || labels[i]) continue;
    compId += 1;
    const tag = compId < 65535 ? compId : 65535;
    let head = 0;
    let end = 0;
    labels[i] = tag;
    queue[end++] = i;
    while (head < end) {
      const j = queue[head++];
      const u = j % X;
      const v = Math.floor(j / X) % Z;
      if (u > 0 && cells[j - 1] && !labels[j - 1]) { labels[j - 1] = tag; queue[end++] = j - 1; }
      if (u < X - 1 && cells[j + 1] && !labels[j + 1]) { labels[j + 1] = tag; queue[end++] = j + 1; }
      if (v > 0 && cells[j - X] && !labels[j - X]) { labels[j - X] = tag; queue[end++] = j - X; }
      if (v < Z - 1 && cells[j + X] && !labels[j + X]) { labels[j + X] = tag; queue[end++] = j + X; }
      if (j >= S && cells[j - S] && !labels[j - S]) { labels[j - S] = tag; queue[end++] = j - S; }
      if (j + S < cells.length && cells[j + S] && !labels[j + S]) { labels[j + S] = tag; queue[end++] = j + S; }
    }
    if (end > bestCount) {
      bestCount = end;
      bestComp = tag;
    }
  }
  if (compId > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && labels[i] !== bestComp) cells[i] = 0;
    }
  }
}

function evalColor(mat, x, y, z) {
  return typeof mat === 'function' ? mat(x, y, z) : mat;
}

/**
 * Paint a grounded undulating octagonal terrain plinth sitting cleanly at y = 0.
 */
function sculptTerrainPlinth(g, {
  cx,
  cz,
  rx = 48,
  rz = 48,
  baseH = 7,
  amp = 5,
  seed = 11,
  subsoilMat,
  topMat,
  accentMat = null,
  accentRate = 0.16,
  rimMat = null,
}) {
  for (let z = Math.max(2, cz - rz); z <= Math.min(g.dimZ - 3, cz + rz); z += 1) {
    for (let x = Math.max(2, cx - rx); x <= Math.min(g.dimX - 3, cx + rx); x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const radial = nx * nx + nz * nz + 0.18 * Math.abs(nx * nz);
      if (radial > 1.0) continue;
      const edgeFade = clamp((1.0 - radial) * 2.6, 0.25, 1.0);
      const undul =
        Math.sin(x * 0.09 + seed) * 0.45 +
        Math.cos(z * 0.085 - seed * 0.7) * 0.42 +
        Math.sin((x + z) * 0.065 + seed * 1.3) * 0.32;
      const topY = Math.max(2, Math.round((baseH + undul * amp) * edgeFade));
      const isRim = radial > 0.84;
      for (let y = 0; y <= topY; y += 1) {
        let col;
        if (isRim && rimMat && y >= topY - 2) {
          col = evalColor(rimMat, x, y, z);
        } else if (y >= topY - 1) {
          const h = hash3(Math.floor(x / 3), y, Math.floor(z / 3), seed);
          col = accentMat && h < accentRate
            ? evalColor(accentMat, x, y, z)
            : evalColor(topMat, x & ~1, y, z & ~1);
        } else {
          col = evalColor(subsoilMat, x & ~1, y, z & ~1);
        }
        g.set(x, y, z, col, 1);
      }
    }
  }
}

/**
 * Sculpt a stepped crag / boulder / ice serac mound rooted on the plinth.
 */
function sculptCragSpire(g, {
  x0,
  y0,
  z0,
  x1,
  y1,
  z1,
  rBase = 8,
  rTip = 1.6,
  mat,
  capMat = null,
  matKey = 1,
  seed = 19,
}) {
  const steps = Math.max(12, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.25));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wobble = Math.sin(t * Math.PI * 3 + seed) * 1.1;
    const cx = x0 + (x1 - x0) * t + wobble * 0.4;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t - wobble * 0.35;
    const r = Math.max(1.1, rBase + (rTip - rBase) * Math.pow(t, 0.85));
    const useMat = capMat && t > 0.68 ? capMat : mat;
    g.ellipsoid(cx, cy, cz, r, Math.max(1.2, r * 0.85), r * 0.92, useMat, matKey);
  }
}

/**
 * Supercovered lacy volumetric ribbon sheet:
 * Sweeps a 3D parametric surface `pointFn(uNorm, vNorm)` where u in [0..uSteps], v in [0..vSteps],
 * carving organic wind-streaked fenestrations in the interior while keeping outer border frames
 * and periodic structural cross-ribs 100% solid and 6-connected.
 */
function sculptVolumetricCurtainSheet(g, {
  uSteps = 44,
  vSteps = 64,
  pointFn,
  colorFn,
  matKey = 1,
  laceMode = 'streaks',
  seed = 23,
}) {
  const us = Math.max(14, Math.round(uSteps * 0.40));
  const vs = Math.max(20, Math.round(vSteps * 0.42));
  const gridPts = Array.from({ length: vs + 1 }, () => new Array(us + 1));
  for (let iv = 0; iv <= vs; iv += 1) {
    const v = iv / vs;
    for (let iu = 0; iu <= us; iu += 1) {
      const u = iu / us;
      gridPts[iv][iu] = pointFn(u, v).map(Math.round);
    }
  }

  const shouldFill = (iu, iv) => {
    // Keep perimeter frame and woven ribs solid so the curtain sheet stays 100% connected
    if (iu === 0 || iu === us || iv === 0 || iv === vs) return true;
    if (iu % 5 === 0 || iv % 7 === 0) return true;
    if (laceMode === 'solid') return true;
    if (laceMode === 'rain_slats') {
      return (iu % 2 === 0) || (iv % 7 === 0);
    }
    if (laceMode === 'gauze') {
      const wave = Math.sin(iu * 0.65 + iv * 0.38 + seed);
      return wave > 0.05;
    }
    // 'streaks' default: wind-drawn volumetric ribbons with airy openings
    const band = Math.sin(iu * 0.82 - iv * 0.44 + seed) + 0.45 * Math.cos(iv * 0.56 + seed * 0.5);
    return band > 0.08;
  };

  for (let iv = 0; iv <= vs; iv += 1) {
    const v = iv / vs;
    for (let iu = 0; iu <= us; iu += 1) {
      if (!shouldFill(iu, iv)) continue;
      const u = iu / us;
      const p = gridPts[iv][iu];
      const qx = p[0] & ~1;
      const qy = p[1] & ~1;
      const qz = p[2] & ~1;
      const col = colorFn(u, v, qx, qy, qz);
      if (iu > 0 && shouldFill(iu - 1, iv)) {
        strand(g, [gridPts[iv][iu - 1], p], col, 0, matKey);
      } else {
        g.set(p[0], p[1], p[2], col, matKey);
      }
      if (iv > 0 && shouldFill(iu, iv - 1)) {
        strand(g, [gridPts[iv - 1][iu], p], col, 0, matKey);
      }
    }
  }
}

/**
 * Supercovered 3D airflow stream ribbon with optional attached micro-motifs
 * (blossom petals, maple leaves, snow rosettes, cinder sparks, dandelion pappus, spores).
 */
function sculptAirflowStream(g, {
  steps = 88,
  pointFn,
  radiusFn,
  colorFn,
  matKey = 1,
  motifEvery = 0,
  motifFn = null,
}) {
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const pt = pointFn(t).map(Math.round);
    const r = radiusFn ? radiusFn(t) : 1.15;
    const col = colorFn(t, pt[0] & ~1, pt[1] & ~1, pt[2] & ~1);
    if (prev) {
      strand(g, [prev, pt], col, r >= 1.0 ? r : 0, matKey);
    } else {
      g.ellipsoid(pt[0], pt[1], pt[2], r, r, r, col, matKey);
    }
    if (motifFn && motifEvery > 0 && i > 3 && i < steps - 2 && i % motifEvery === 0) {
      motifFn(g, pt[0], pt[1], pt[2], t, i);
    }
    prev = pt;
  }
}

/**
 * Billowing multi-lobe cloud / mist canopy header at upper curtain crest.
 */
function sculptCloudCanopy(g, {
  cx,
  cy,
  cz,
  rx = 42,
  ry = 11,
  rz = 40,
  lobes = 9,
  baseHex,
  brightHex,
  deepHex,
  seed = 31,
  matKey = 1,
}) {
  for (let i = 0; i < lobes; i += 1) {
    const ang = (i / lobes) * Math.PI * 2 + seed * 0.37;
    const dist = i === 0 ? 0 : 0.42 + (i % 3) * 0.16;
    const lx = cx + Math.cos(ang) * rx * dist;
    const ly = cy + ((i % 2 === 0 ? 1 : -1) * ry * 0.22);
    const lz = cz + Math.sin(ang) * rz * dist;
    const srx = rx * (i === 0 ? 0.56 : 0.36 + (i % 3) * 0.08);
    const sry = ry * (i === 0 ? 0.85 : 0.68 + (i % 2) * 0.16);
    const srz = rz * (i === 0 ? 0.56 : 0.36 + ((i + 1) % 3) * 0.08);
    g.ellipsoid(
      lx,
      ly,
      lz,
      srx,
      sry,
      srz,
      (x, y, z) => {
        const hNorm = clamp((y - (cy - ry)) / Math.max(1, ry * 2), 0, 1);
        const band = 0.5 + 0.5 * Math.sin(x * 0.18 + z * 0.15 + y * 0.22);
        const mid = hNorm > 0.55
          ? lerpColorHex(baseHex, brightHex, (hNorm - 0.55) / 0.45)
          : lerpColorHex(deepHex, baseHex, hNorm / 0.55);
        return shadeColorHex(mid, 0.92 + band * 0.16);
      },
      matKey
    );
  }
}

// Motif helpers (all strictly 6-connected to center cell [x, y, z])
function stampPetalCluster(g, x, y, z, colA, colB, idx) {
  const dir = idx % 4;
  const dx = dir < 2 ? 1 : -1;
  const dz = dir % 2 === 0 ? 1 : -1;
  g.set(x, y, z, colA, 1);
  g.set(x + dx, y, z, colB, 1);
  g.set(x, y + 1, z, colB, 1);
  g.set(x, y, z + dz, colA, 1);
  g.set(x + dx, y + 1, z, colB, 1);
  g.set(x - dx, y - 1, z, colA, 1);
}

function stampMapleLeaf(g, x, y, z, colMain, colTip, idx) {
  const s = idx % 2 === 0 ? 1 : -1;
  g.box(x - 1, y - 1, z, x + 1, y + 1, z, colMain, 1);
  g.set(x + 2 * s, y + 1, z, colTip, 1);
  g.set(x - 2 * s, y + 1, z, colTip, 1);
  g.set(x, y + 2, z, colTip, 1);
  g.set(x, y, z + s, colMain, 1);
}

function stampSnowRosette(g, x, y, z, colCore, colArm) {
  g.set(x, y, z, colCore, 1);
  for (const d of [-2, -1, 1, 2]) {
    g.set(x + d, y, z, Math.abs(d) === 2 ? colArm : colCore, 1);
    g.set(x, y + d, z, Math.abs(d) === 2 ? colArm : colCore, 1);
    g.set(x, y, z + d, Math.abs(d) === 2 ? colArm : colCore, 1);
  }
}

function stampPappusTuft(g, x, y, z, stalkCol, fluffCol) {
  g.box(x, y - 2, z, x, y, z, stalkCol, 1);
  g.box(x - 1, y + 1, z - 1, x + 1, y + 2, z + 1, fluffCol, 1);
  g.set(x - 2, y + 2, z, fluffCol, 1);
  g.set(x + 2, y + 2, z, fluffCol, 1);
  g.set(x, y + 2, z - 2, fluffCol, 1);
  g.set(x, y + 2, z + 2, fluffCol, 1);
}

// 1. 春樱落瓣柔风幕 (spring_sakura_breeze)
function buildSpringSakuraBreeze(id, ctx) {
  const g = grid(116, 186, 116, 0.036);
  const cx = 58;
  const cz = 58;
  const soilMat = paint('ashlar', 0x5c5349);
  const grassMat = paint('thatch', 0x628e4c);
  const petalLitterMat = paint('silk', 0xf3aecb);
  const stonePathMat = paint('ashlar', 0x8b929c);
  const barkMat = paint('timber', 0x4f352c);
  const sakuraDeep = paint('silk', 0xe58bb2);
  const sakuraMid = paint('silk', 0xf6b6d0);
  const sakuraLight = paint('silk', 0xfee7f1);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 7,
    amp: 4,
    seed: 11,
    subsoilMat: soilMat,
    topMat: grassMat,
    accentMat: petalLitterMat,
    accentRate: 0.34,
    rimMat: stonePathMat,
  });

  // Curved bluestone garden path & mossy stepping stones
  for (let s = -42; s <= 42; s += 1) {
    const px = Math.round(cx + s * 0.85);
    const pz = Math.round(cz + Math.sin(s * 0.075) * 18);
    g.box(px - 4, 6, pz - 4, px + 4, 9, pz + 4, stonePathMat, 1);
  }

  // Gnarled ancient sakura trunk + sweeping upper blossom canopy (y = 6..176)
  g.sculptTaperedSpine(
    [
      { x: cx - 26, y: 5, z: cz - 22, r: 8.5 },
      { x: cx - 22, y: 34, z: cz - 16, r: 6.4 },
      { x: cx - 14, y: 68, z: cz - 8, r: 4.8 },
      { x: cx - 4, y: 106, z: cz + 2, r: 3.6 },
      { x: cx + 10, y: 142, z: cz + 10, r: 2.5 },
    ],
    { colorFn: (x, y, z) => barkMat(x, y, z), stepsPerSeg: 18 }
  );
  // Secondary arching cherry boughs
  for (const bough of [
    [
      { x: cx - 16, y: 58, z: cz - 10, r: 3.6 },
      { x: cx - 32, y: 94, z: cz + 8, r: 2.6 },
      { x: cx - 24, y: 132, z: cz + 24, r: 1.8 },
    ],
    [
      { x: cx - 6, y: 96, z: cz, r: 3.2 },
      { x: cx + 22, y: 126, z: cz - 18, r: 2.4 },
      { x: cx + 36, y: 154, z: cz - 6, r: 1.7 },
    ],
    [
      { x: cx + 4, y: 128, z: cz + 6, r: 2.6 },
      { x: cx - 10, y: 158, z: cz - 14, r: 2.0 },
      { x: cx + 8, y: 173, z: cz + 14, r: 1.6 },
    ],
  ]) {
    g.sculptTaperedSpine(bough, { colorFn: (x, y, z) => barkMat(x, y, z), stepsPerSeg: 16 });
  }

  // Airy multi-tier cherry blossom crowns
  for (const [bx, by, bz, rx, ry, rz, sd] of [
    [cx - 22, 134, cz + 22, 18, 12, 17, 13],
    [cx + 12, 148, cz + 10, 22, 14, 20, 29],
    [cx + 32, 156, cz - 8, 17, 11, 16, 43],
    [cx - 4, 166, cz - 8, 20, 12, 19, 57],
  ]) {
    g.sculptLayeredCanopy(bx, by, bz, rx, ry, rz, {
      seed: sd,
      matKey: 1,
      baseColor: 0xf4a8c7,
      highlightColor: 0xfff0f6,
      shadowColor: 0xd4749b,
      accentColor: 0xffffff,
      clusters: 8,
    });
  }

  // Sweeping S-curved sakura petal breeze curtain sheets descending from crown to garden knoll
  for (let k = 0; k < 3; k += 1) {
    const zOff = (k - 1) * 20;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 36,
      vSteps: 58,
      laceMode: 'streaks',
      seed: 17 + k * 13,
      pointFn: (u, v) => {
        const y = 8 + v * 158;
        const swirl = Math.sin(v * Math.PI * 2.2 + k * 1.1) * 16;
        const x = cx - 28 + u * 66 + (1 - v) * 14 + swirl * 0.45;
        const z = cz + zOff + Math.cos(u * Math.PI * 1.6 + v * 3.2) * 13;
        return [clamp(x, 4, 111), clamp(y, 6, 178), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) => {
        if ((Math.floor(u * 19) + Math.floor(v * 23)) % 5 === 0) return sakuraLight(x, y, z);
        return v > 0.55 ? sakuraMid(x, y, z) : sakuraDeep(x, y, z);
      },
    });
  }

  // Spiraling petal breeze ribbons carrying 3D sakura petal clusters
  for (let s = 0; s < 6; s += 1) {
    const phase = (s / 6) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 96,
      motifEvery: 5,
      motifFn: (gg, x, y, z, _t, idx) => stampPetalCluster(gg, x, y, z, 0xf59ec2, 0xfff2f7, idx + s),
      pointFn: (t) => {
        const y = 7 + t * 164;
        const rad = 16 + (1 - t) * 24;
        const ang = phase + t * Math.PI * 2.4;
        const x = cx + Math.cos(ang) * rad + (1 - t) * 8;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 5, 110), clamp(y, 6, 179), clamp(z, 5, 110)];
      },
      radiusFn: (t) => 1.05 + 0.35 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.5 ? sakuraLight(x, y, z) : sakuraMid(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 2. 盛夏晴野金粉暖风幕 (summer_sunlit_pollen)
function buildSummerSunlitPollen(id, ctx) {
  const g = grid(116, 188, 116, 0.036);
  const cx = 58;
  const cz = 58;
  const earthMat = paint('ashlar', 0x5d4b38);
  const meadowMat = paint('thatch', 0x5c9640);
  const cloverMat = paint('thatch', 0x86bd52);
  const mossRockMat = paint('ashlar', 0x6f7c6e);
  const flowerGold = paint('silk', 0xedc244);
  const boughBark = paint('timber', 0x573c28);
  const sunBeamBright = paint('silk', 0xfff3b8);
  const sunBeamWarm = paint('silk', 0xf2c957);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 8,
    amp: 4,
    seed: 21,
    subsoilMat: earthMat,
    topMat: meadowMat,
    accentMat: flowerGold,
    accentRate: 0.28,
    rimMat: cloverMat,
  });

  // Mossy sunlit boulders & summer wildflower clumps
  sculptCragSpire(g, {
    x0: cx - 22,
    y0: 5,
    z0: cz - 14,
    x1: cx - 16,
    y1: 26,
    z1: cz - 10,
    rBase: 11,
    rTip: 4,
    mat: mossRockMat,
    capMat: cloverMat,
    seed: 25,
  });
  sculptCragSpire(g, {
    x0: cx + 22,
    y0: 5,
    z0: cz + 18,
    x1: cx + 18,
    y1: 22,
    z1: cz + 14,
    rBase: 9,
    rTip: 3.5,
    mat: mossRockMat,
    capMat: flowerGold,
    seed: 33,
  });

  // Overarching sunlit summer forest canopy arch framing the upper Tyndall aperture
  for (const s of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + s * 38, y: 6, z: cz - s * 24, r: 6.2 },
        { x: cx + s * 34, y: 58, z: cz - s * 18, r: 4.5 },
        { x: cx + s * 24, y: 118, z: cz - s * 8, r: 3.3 },
        { x: cx + s * 10, y: 164, z: cz, r: 2.4 },
      ],
      { colorFn: (x, y, z) => boughBark(x, y, z), stepsPerSeg: 18 }
    );
    g.sculptLayeredCanopy(cx + s * 16, 168, cz - s * 6, 26, 13, 24, {
      seed: 40 + s * 7,
      matKey: 1,
      baseColor: 0x4f8d3a,
      highlightColor: 0xa4d95e,
      shadowColor: 0x2f5c26,
      accentColor: 0xf7db6a,
      clusters: 8,
    });
  }

  // Diagonal Tyndall sunlit pollen shafts slanting from upper canopy openings to ground pools
  for (let b = 0; b < 4; b += 1) {
    const offX = -21 + b * 14;
    const offZ = -18 + (b % 2) * 24;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 26,
      vSteps: 62,
      laceMode: 'gauze',
      seed: 51 + b * 9,
      matKey: 'emissive_glow',
      pointFn: (u, v) => {
        const y = 7 + v * 164;
        const slant = (1 - v) * 22;
        const spread = (u - 0.5) * (14 + (1 - v) * 10);
        const x = cx + offX + slant + spread * 0.75;
        const z = cz + offZ + slant * 0.45 + Math.sin(u * Math.PI + b) * 7 + spread * 0.55;
        return [clamp(x, 4, 111), clamp(y, 6, 180), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) =>
        (u > 0.25 && u < 0.75 && v > 0.35 ? sunBeamBright(x, y, z) : sunBeamWarm(x, y, z)),
    });
  }

  // Drifting golden summer pollen wind-ribbons weaving horizontally & diagonally across the sunbeams
  for (let r = 0; r < 6; r += 1) {
    const baseY = 22 + r * 24;
    sculptAirflowStream(g, {
      steps: 90,
      matKey: r % 2 === 0 ? 'emissive_glow' : 1,
      motifEvery: 6,
      motifFn: (gg, x, y, z, _t, idx) => stampPetalCluster(gg, x, y, z, 0xf2c84b, 0xfff7c2, idx),
      pointFn: (t) => {
        const x = 12 + t * 92;
        const y = baseY + Math.sin(t * Math.PI * 2.5 + r) * 14 - t * 12;
        const z = cz + Math.cos(t * Math.PI * 2.0 + r * 1.2) * 34;
        return [clamp(x, 5, 110), clamp(y, 6, 178), clamp(z, 5, 110)];
      },
      radiusFn: (t) => 1.1 + 0.4 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t % 0.25 < 0.12 ? sunBeamBright(x, y, z) : flowerGold(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 3. 深秋丹枫劲风卷叶幕 (autumn_maple_gust)
function buildAutumnMapleGust(id, ctx) {
  const g = grid(118, 186, 118, 0.036);
  const cx = 59;
  const cz = 59;
  const slateMat = paint('ashlar', 0x606670);
  const soilMat = paint('timber', 0x5c3e2a);
  const crimsonMat = paint('silk', 0xc93824);
  const burntOrangeMat = paint('silk', 0xe26e22);
  const amberGoldMat = paint('silk', 0xebb134);
  const mapleBarkMat = paint('timber', 0x463025);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 52,
    rz: 52,
    baseH: 8,
    amp: 5,
    seed: 31,
    subsoilMat: slateMat,
    topMat: burntOrangeMat,
    accentMat: crimsonMat,
    accentRate: 0.42,
    rimMat: slateMat,
  });

  // Stepped mountain slate ledges & wind-bent maple tree on windward flank
  for (let step = 0; step < 5; step += 1) {
    const sx = cx - 32 + step * 10;
    g.box(sx - 8, 6 + step * 2, cz - 18, sx + 8, 10 + step * 2, cz + 16, slateMat, 1);
  }
  g.sculptTaperedSpine(
    [
      { x: cx - 34, y: 6, z: cz - 14, r: 7.5 },
      { x: cx - 28, y: 42, z: cz - 10, r: 5.4 },
      { x: cx - 14, y: 84, z: cz - 4, r: 4.0 },
      { x: cx + 8, y: 126, z: cz + 4, r: 2.8 },
      { x: cx + 28, y: 156, z: cz + 10, r: 1.9 },
    ],
    { colorFn: (x, y, z) => mapleBarkMat(x, y, z), stepsPerSeg: 18 }
  );
  for (const [bx, by, bz, rx, ry, rz, baseC, hiC] of [
    [cx - 8, 128, cz - 6, 19, 12, 18, 0xc93624, 0xf28d2c],
    [cx + 18, 148, cz + 8, 22, 13, 20, 0xde5c22, 0xf7c242],
    [cx + 32, 162, cz + 12, 18, 11, 16, 0xb8291e, 0xe87b26],
  ]) {
    g.sculptLayeredCanopy(bx, by, bz, rx, ry, rz, {
      seed: 39,
      matKey: 1,
      baseColor: baseC,
      highlightColor: hiC,
      shadowColor: 0x731a16,
      accentColor: 0xfad25a,
      clusters: 7,
    });
  }

  // Sweeping autumn gust vortex sheets whipping diagonally toward +X/+Z
  for (let k = 0; k < 3; k += 1) {
    sculptVolumetricCurtainSheet(g, {
      uSteps: 40,
      vSteps: 58,
      laceMode: 'streaks',
      seed: 61 + k * 11,
      pointFn: (u, v) => {
        const y = 8 + v * 162;
        const ang = v * Math.PI * 2.1 + k * 1.4 + u * 1.3;
        const rad = 14 + u * 28 + Math.sin(v * Math.PI) * 8;
        const gustShift = Math.pow(v, 1.15) * 26;
        const x = cx - 18 + gustShift + Math.cos(ang) * rad * 0.85;
        const z = cz + (k - 1) * 14 + Math.sin(ang) * rad * 0.85;
        return [clamp(x, 4, 113), clamp(y, 6, 179), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) => {
        const band = (Math.floor(u * 14) + Math.floor(v * 18)) % 3;
        if (band === 0) return crimsonMat(x, y, z);
        if (band === 1) return burntOrangeMat(x, y, z);
        return amberGoldMat(x, y, z);
      },
    });
  }

  // Five high-velocity maple-leaf gale streams carrying 3D palmate leaves
  for (let s = 0; s < 5; s += 1) {
    const phase = (s / 5) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 88,
      motifEvery: 6,
      motifFn: (gg, x, y, z, _t, idx) =>
        stampMapleLeaf(gg, x, y, z, idx % 2 === 0 ? 0xd13824 : 0xe37424, 0xf5be3b, idx + s),
      pointFn: (t) => {
        const y = 7 + t * 168;
        const ang = phase + t * Math.PI * 2.8;
        const rad = 14 + Math.sin(t * Math.PI * 1.2) * 24;
        const x = cx - 14 + t * 32 + Math.cos(ang) * rad;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 5, 112), clamp(y, 6, 180), clamp(z, 5, 112)];
      },
      radiusFn: (t) => 1.05 + 0.4 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.62 ? amberGoldMat(x, y, z) : crimsonMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 4. 季风斜织连绵雨幕 (monsoon_slanted_rain)
function buildMonsoonSlantedRain(id, ctx) {
  const g = grid(116, 194, 116, 0.038);
  const cx = 58;
  const cz = 58;
  const wetSlateMat = paint('ashlar', 0x3b4856);
  const puddleMat = paint('glaze', 0x4d7394);
  const splashMat = paint('glaze', 0xc9e6fa);
  const rainSilverMat = paint('silk', 0x99c2e0);
  const rainMistMat = paint('silk', 0xd6ecfc);
  const lanternStone = paint('ashlar', 0x566372);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 7,
    amp: 2,
    seed: 41,
    subsoilMat: wetSlateMat,
    topMat: puddleMat,
    accentMat: splashMat,
    accentRate: 0.25,
    rimMat: wetSlateMat,
  });

  // Flooded courtyard milestone pillar & stepped splash crowns on the puddles
  g.box(cx - 8, 5, cz - 8, cx + 8, 22, cz + 8, lanternStone, 1);
  g.box(cx - 11, 22, cz - 11, cx + 11, 26, cz + 11, wetSlateMat, 1);
  for (const [px, pz, rad] of [
    [cx - 22, cz - 16, 11],
    [cx + 20, cz - 18, 10],
    [cx - 18, cz + 20, 12],
    [cx + 22, cz + 18, 11],
    [cx, cz + 26, 9],
  ]) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (Math.abs(d - rad * 0.82) < 1.1 || Math.abs(d - rad * 0.45) < 0.95) {
          g.box(px + dx, 6, pz + dz, px + dx, 9, pz + dz, splashMat, 1);
        }
      }
    }
  }

  // Brooding monsoon cloud deck at y = 166..188
  sculptCloudCanopy(g, {
    cx: cx - 4,
    cy: 175,
    cz,
    rx: 46,
    ry: 11,
    rz: 44,
    lobes: 10,
    baseHex: 0x485d75,
    brightHex: 0x7693b0,
    deepHex: 0x2c394a,
    seed: 44,
  });

  // Four slanted parallel monsoon rain-curtain sheets connecting cloud belly directly to puddles
  for (let layer = 0; layer < 4; layer += 1) {
    const zBase = cz - 30 + layer * 20;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 42,
      vSteps: 64,
      laceMode: 'rain_slats',
      seed: 71 + layer * 7,
      pointFn: (u, v) => {
        const y = 7 + v * 164;
        const slantX = (1 - v) * 26;
        const slantZ = (1 - v) * 10;
        const x = cx - 44 + u * 68 + slantX;
        const z = zBase + slantZ + Math.sin(u * Math.PI * 2 + layer) * 5;
        return [clamp(x, 4, 111), clamp(y, 6, 178), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 24) + Math.floor(v * 16)) % 3 === 0 ? rainMistMat(x, y, z) : rainSilverMat(x, y, z)),
    });
  }

  // Cross-weaving diagonal wind-driven rain & mist sheets so layers interlock in 3D
  for (let c = 0; c < 2; c += 1) {
    const xBase = cx - 18 + c * 32;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 36,
      vSteps: 60,
      laceMode: 'rain_slats',
      seed: 93 + c * 11,
      pointFn: (u, v) => {
        const y = 7 + v * 164;
        const x = xBase + (1 - v) * 20 + Math.sin(u * Math.PI * 2) * 6;
        const z = cz - 38 + u * 72 + (1 - v) * 8;
        return [clamp(x, 4, 111), clamp(y, 6, 178), clamp(z, 4, 111)];
      },
      colorFn: (_u, v, x, y, z) => (v < 0.16 ? splashMat(x, y, z) : rainSilverMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 5. 雷暴冰雹狂澜雨幕 (thunder_tempest_deluge)
function buildThunderTempestDeluge(id, ctx) {
  const g = grid(118, 200, 118, 0.038);
  const cx = 59;
  const cz = 59;
  const basaltMat = paint('ashlar', 0x282e3b);
  const surgeWaterMat = paint('glaze', 0x385270);
  const stormFoamMat = paint('glaze', 0xcfe6fc);
  const delugeSheetMat = paint('silk', 0x6f92b5);
  const hailWhiteMat = paint('glaze', 0xe8f4ff);
  const boltCore = 0xfaf5ff;
  const boltViolet = paint('silk', 0xb68cff);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 8,
    amp: 5,
    seed: 51,
    subsoilMat: basaltMat,
    topMat: surgeWaterMat,
    accentMat: stormFoamMat,
    accentRate: 0.3,
    rimMat: basaltMat,
  });

  // Storm-shattered basalt crags + glowing lightning impact corona at center
  for (const [x0, z0, x1, y1, z1] of [
    [cx - 28, cz - 20, cx - 20, 30, cz - 14],
    [cx + 26, cz - 22, cx + 18, 28, cz - 16],
    [cx - 24, cz + 24, cx - 16, 26, cz + 18],
    [cx + 24, cz + 22, cx + 18, 32, cz + 14],
  ]) {
    sculptCragSpire(g, { x0, y0: 5, z0, x1, y1, z1, rBase: 9, rTip: 2.5, mat: basaltMat, capMat: stormFoamMat });
  }
  g.ellipsoid(cx + 4, 9, cz + 2, 12, 4, 12, boltViolet, 'emissive_glow');
  g.ellipsoid(cx + 4, 11, cz + 2, 7, 3, 7, boltCore, 'emissive_glow');

  // Towering dark cumulonimbus thunderhead anvil at y = 170..195
  sculptCloudCanopy(g, {
    cx,
    cy: 181,
    cz,
    rx: 48,
    ry: 13,
    rz: 46,
    lobes: 11,
    baseHex: 0x2c3447,
    brightHex: 0x52607d,
    deepHex: 0x181d29,
    seed: 55,
  });

  // Main jagged forked lightning trunk & 3 subsidiary branches (emissive_glow)
  const mainBolt = [
    { x: cx - 6, y: 178, z: cz - 4, r: 3.4 },
    { x: cx + 8, y: 146, z: cz + 6, r: 3.1 },
    { x: cx - 10, y: 114, z: cz - 2, r: 2.8 },
    { x: cx + 12, y: 80, z: cz + 8, r: 2.6 },
    { x: cx - 4, y: 46, z: cz - 4, r: 2.5 },
    { x: cx + 4, y: 9, z: cz + 2, r: 3.2 },
  ];
  g.sculptTaperedSpine(mainBolt, {
    matKey: 'emissive_glow',
    stepsPerSeg: 20,
    colorFn: (x, y, z, _t, dx, dz) => (dx * dx + dz * dz < 0.35 ? boltCore : boltViolet(x, y, z)),
  });
  for (const fork of [
    [
      { x: cx + 8, y: 146, z: cz + 6, r: 2.3 },
      { x: cx + 28, y: 112, z: cz + 18, r: 1.8 },
      { x: cx + 20, y: 28, z: cz + 15, r: 1.5 },
    ],
    [
      { x: cx - 10, y: 114, z: cz - 2, r: 2.2 },
      { x: cx - 30, y: 74, z: cz - 16, r: 1.7 },
      { x: cx - 21, y: 27, z: cz - 14, r: 1.5 },
    ],
    [
      { x: cx + 12, y: 80, z: cz + 8, r: 2.0 },
      { x: cx + 26, y: 50, z: cz - 14, r: 1.6 },
      { x: cx + 19, y: 25, z: cz - 16, r: 1.4 },
    ],
  ]) {
    g.sculptTaperedSpine(fork, {
      matKey: 'emissive_glow',
      stepsPerSeg: 18,
      colorFn: (x, y, z) => boltViolet(x, y, z),
    });
  }

  // Torrential deluge rain sheets & hailstone streamers flanking the lightning column
  for (let k = 0; k < 4; k += 1) {
    const zBase = cz - 33 + k * 22;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 40,
      vSteps: 64,
      laceMode: 'rain_slats',
      seed: 83 + k * 13,
      pointFn: (u, v) => {
        const y = 8 + v * 168;
        const slant = (1 - v) * 28;
        const x = cx - 44 + u * 66 + slant;
        const z = zBase + Math.sin(u * Math.PI * 2 + v * 3) * 7 + (1 - v) * 10;
        return [clamp(x, 4, 113), clamp(y, 6, 182), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 21) + Math.floor(v * 19)) % 4 === 0 ? hailWhiteMat(x, y, z) : delugeSheetMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 6. 南洋信风浪沫盐雾幕 (coastal_tradewind_spray)
function buildCoastalTradewindSpray(id, ctx) {
  const g = grid(118, 182, 118, 0.038);
  const cx = 59;
  const cz = 59;
  const reefRockMat = paint('ashlar', 0x3b454a);
  const deepSeaMat = paint('glaze', 0x19697a);
  const turquoiseMat = paint('glaze', 0x35a7b5);
  const seafoamMat = paint('glaze', 0xdbf6fa);
  const saltSprayMat = paint('silk', 0xb7e8f2);
  const pearlMistMat = paint('silk', 0xf0fcff);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 8,
    amp: 4,
    seed: 61,
    subsoilMat: reefRockMat,
    topMat: deepSeaMat,
    accentMat: seafoamMat,
    accentRate: 0.32,
    rimMat: turquoiseMat,
  });

  // Windward coastal reef ridge & breaking curling wave wall (x = 16..46, y = 6..62)
  for (let z = cz - 38; z <= cz + 38; z += 2) {
    const zNorm = (z - cz) / 38;
    const fade = Math.max(0.3, 1 - zNorm * zNorm * 0.65);
    const waveH = Math.round(48 * fade + Math.sin(z * 0.14) * 5);
    sculptCragSpire(g, {
      x0: cx - 34,
      y0: 6,
      z0: z,
      x1: cx - 22,
      y1: Math.round(24 * fade),
      z1: z,
      rBase: 5.5,
      rTip: 2.5,
      mat: reefRockMat,
    });
    // Curling turquoise wave body & whitecap lip
    g.sculptTaperedSpine(
      [
        { x: cx - 38, y: 7, z, r: 5.0 },
        { x: cx - 28, y: Math.round(waveH * 0.55), z, r: 4.0 },
        { x: cx - 16, y: waveH, z, r: 3.0 },
        { x: cx - 6, y: Math.max(14, waveH - 8), z, r: 2.2 },
      ],
      {
        stepsPerSeg: 8,
        colorFn: (x, y, zz) => (y > waveH * 0.72 ? seafoamMat(x, y, zz) : turquoiseMat(x, y, zz)),
      }
    );
  }

  // Four sweeping tradewind salt-spray curtain veils lofted from the wave crest across the sky
  for (let vIdx = 0; vIdx < 4; vIdx += 1) {
    const zOff = -27 + vIdx * 18;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 44,
      vSteps: 54,
      laceMode: 'streaks',
      seed: 101 + vIdx * 13,
      pointFn: (u, v) => {
        const x = cx - 28 + u * 78;
        const arch = Math.sin(u * Math.PI * 0.88) * 32 + u * 54;
        const y = 10 + v * 92 + arch * (0.45 + 0.55 * v);
        const z = cz + zOff + Math.sin(u * Math.PI * 2.2 + v * 2.5 + vIdx) * 11;
        return [clamp(x, 4, 113), clamp(y, 6, 174), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) => {
        if (v > 0.68 || (Math.floor(u * 18) + Math.floor(v * 15)) % 4 === 0) return pearlMistMat(x, y, z);
        return u < 0.28 ? turquoiseMat(x, y, z) : saltSprayMat(x, y, z);
      },
    });
  }

  // Tradewind foam-droplet airflow streams descending onto leeward reef pools
  for (let s = 0; s < 6; s += 1) {
    const zSeed = cz - 32 + s * 13;
    sculptAirflowStream(g, {
      steps: 92,
      motifEvery: 6,
      motifFn: (gg, x, y, z) => stampPetalCluster(gg, x, y, z, 0xbbeaf4, 0xffffff, s),
      pointFn: (t) => {
        const x = cx - 26 + t * 74;
        const y = 26 + Math.sin(t * Math.PI) * 118 + (1 - Math.abs(t - 0.62)) * 22 - (t > 0.82 ? (t - 0.82) * 180 : 0);
        const z = zSeed + Math.sin(t * Math.PI * 2.4 + s) * 12;
        return [clamp(x, 5, 112), clamp(y, 7, 173), clamp(z, 5, 112)];
      },
      radiusFn: (t) => 1.15 + 0.35 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.45 ? pearlMistMat(x, y, z) : seafoamMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 7. 初冬六角晶雪轻舞幕 (winter_gentle_snowfall)
function buildWinterGentleSnowfall(id, ctx) {
  const g = grid(116, 188, 116, 0.036);
  const cx = 58;
  const cz = 58;
  const rockMat = paint('ashlar', 0x626b78);
  const snowDriftMat = paint('plaster', 0xe6eff7);
  const snowPureMat = paint('silk', 0xf8fcff);
  const iceTintMat = paint('glaze', 0xc7def0);
  const pineBarkMat = paint('timber', 0x453227);
  const pineNeedleMat = paint('thatch', 0x2c523d);
  const warmLantern = 0xffcf75;

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 9,
    amp: 4,
    seed: 71,
    subsoilMat: rockMat,
    topMat: snowDriftMat,
    accentMat: snowPureMat,
    accentRate: 0.45,
    rimMat: iceTintMat,
  });

  // Carved stone garden lantern with warm hearth glow & thick snow hood (x = cx - 18, z = cz + 12)
  const lx = cx - 18;
  const lz = cz + 12;
  g.box(lx - 7, 7, lz - 7, lx + 7, 12, lz + 7, rockMat, 1);
  g.box(lx - 3, 12, lz - 3, lx + 3, 28, lz + 3, rockMat, 1);
  g.box(lx - 6, 28, lz - 6, lx + 6, 31, lz + 6, rockMat, 1);
  g.box(lx - 4, 31, lz - 4, lx + 4, 39, lz + 4, warmLantern, 'emissive_glow');
  for (const sx of [-5, 5]) {
    for (const sz of [-5, 5]) {
      g.box(lx + sx, 31, lz + sz, lx + sx, 39, lz + sz, rockMat, 1);
    }
  }
  g.box(lx - 8, 40, lz - 8, lx + 8, 43, lz + 8, rockMat, 1);
  g.box(lx - 7, 43, lz - 7, lx + 7, 46, lz + 7, snowPureMat, 1);
  g.box(lx - 3, 46, lz - 3, lx + 3, 49, lz + 3, snowPureMat, 1);

  // Snow-mantled winter pine tree on right flank
  g.sculptTaperedSpine(
    [
      { x: cx + 22, y: 6, z: cz - 16, r: 6.5 },
      { x: cx + 20, y: 46, z: cz - 14, r: 4.6 },
      { x: cx + 16, y: 92, z: cz - 10, r: 3.2 },
      { x: cx + 12, y: 134, z: cz - 6, r: 2.0 },
    ],
    { colorFn: (x, y, z) => pineBarkMat(x, y, z), stepsPerSeg: 16 }
  );
  for (const [py, pr] of [
    [56, 22],
    [86, 18],
    [114, 14],
    [136, 10],
  ]) {
    g.sculptLayeredCanopy(cx + 16, py, cz - 10, pr, 8, pr, {
      seed: py,
      matKey: 1,
      baseColor: 0x2f5741,
      highlightColor: 0xf4faff,
      shadowColor: 0x1e382a,
      accentColor: 0xffffff,
      clusters: 7,
    });
  }

  // Soft wintry snow-cloud canopy at y = 166..182
  sculptCloudCanopy(g, {
    cx,
    cy: 173,
    cz,
    rx: 44,
    ry: 9,
    rz: 44,
    lobes: 9,
    baseHex: 0xc9d9e8,
    brightHex: 0xf2f8ff,
    deepHex: 0x9cb3c9,
    seed: 77,
  });

  // Gentle vertical-fluttering pearl-white snowfall gauze curtains
  for (let k = 0; k < 4; k += 1) {
    const zPos = cz - 30 + k * 20;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 36,
      vSteps: 58,
      laceMode: 'gauze',
      seed: 115 + k * 9,
      pointFn: (u, v) => {
        const y = 8 + v * 162;
        const x = cx - 38 + u * 76 + Math.sin(v * Math.PI * 3 + k) * 7;
        const z = zPos + Math.cos(u * Math.PI * 2 + v * 2.4) * 8;
        return [clamp(x, 4, 111), clamp(y, 6, 178), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 17) + Math.floor(v * 21)) % 3 === 0 ? iceTintMat(x, y, z) : snowPureMat(x, y, z)),
    });
  }

  // Drifting snow-crystal streams studded with 3D six-armed snow rosettes
  for (let s = 0; s < 6; s += 1) {
    const ang0 = (s / 6) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 90,
      motifEvery: 6,
      motifFn: (gg, x, y, z) => stampSnowRosette(gg, x, y, z, 0xffffff, 0xcbe3f7),
      pointFn: (t) => {
        const y = 8 + t * 165;
        const ang = ang0 + Math.sin(t * Math.PI * 2) * 0.8;
        const rad = 16 + (s % 2) * 14;
        const x = cx + Math.cos(ang) * rad;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 5, 110), clamp(y, 7, 179), clamp(z, 5, 110)];
      },
      radiusFn: () => 1.0,
      colorFn: (_t, x, y, z) => snowPureMat(x, y, z),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 8. 霜脊极寒白毛暴雪幕 (frostspine_polar_blizzard)
function buildFrostspinePolarBlizzard(id, ctx) {
  const g = grid(118, 192, 118, 0.038);
  const cx = 59;
  const cz = 59;
  const frostRockMat = paint('ashlar', 0x425368);
  const glacierBlueMat = paint('glaze', 0x6ea6cf);
  const rimeIceMat = paint('glaze', 0xbde0f7);
  const blizzardWhiteMat = paint('silk', 0xf0f8ff);
  const stormSlateMat = paint('silk', 0x8fb5d1);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 9,
    amp: 5,
    seed: 81,
    subsoilMat: frostRockMat,
    topMat: rimeIceMat,
    accentMat: blizzardWhiteMat,
    accentRate: 0.48,
    rimMat: glacierBlueMat,
  });

  // Leaning wind-scoured polar ice spires & frozen crags anchoring the whiteout gale
  for (const [x0, z0, x1, y1, z1, rB] of [
    [cx - 30, cz - 18, cx - 14, 72, cz - 10, 10],
    [cx - 12, cz + 22, cx + 4, 88, cz + 26, 11],
    [cx + 18, cz - 24, cx + 32, 64, cz - 16, 9],
    [cx + 6, cz + 2, cx + 22, 104, cz + 8, 10],
  ]) {
    sculptCragSpire(g, {
      x0,
      y0: 6,
      z0,
      x1,
      y1,
      z1,
      rBase: rB,
      rTip: 2.2,
      mat: glacierBlueMat,
      capMat: blizzardWhiteMat,
      seed: y1,
    });
  }

  // Four ferocious near-horizontal howling polar blizzard vortex walls
  for (let w = 0; w < 4; w += 1) {
    const zOff = -28 + w * 19;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 44,
      vSteps: 58,
      laceMode: 'streaks',
      thickness: 2,
      seed: 131 + w * 11,
      pointFn: (u, v) => {
        const y = 8 + v * 172;
        const galeSweep = Math.sin(v * Math.PI * 1.4 + u * 2.2) * 14;
        const x = cx - 44 + u * 86 + (v - 0.3) * 12;
        const z = cz + zOff + galeSweep * 0.75;
        return [clamp(x, 4, 113), clamp(y, 6, 184), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) => {
        const band = (Math.floor(u * 20) + Math.floor(v * 14)) % 4;
        if (band === 0) return glacierBlueMat(x, y, z);
        if (band === 1) return stormSlateMat(x, y, z);
        return blizzardWhiteMat(x, y, z);
      },
    });
  }

  // Helical polar vortex bands whipping around the central frost spires up to y = 185
  for (let s = 0; s < 6; s += 1) {
    const phase = (s / 6) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 98,
      motifEvery: 7,
      motifFn: (gg, x, y, z) => stampSnowRosette(gg, x, y, z, 0xf7fcff, 0x99c9eb),
      pointFn: (t) => {
        const y = 8 + t * 176;
        const ang = phase + t * Math.PI * 3.2;
        const rad = 20 + Math.sin(t * Math.PI * 1.5) * 22;
        const x = cx + Math.cos(ang) * rad + (t - 0.5) * 18;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 5, 112), clamp(y, 7, 185), clamp(z, 5, 112)];
      },
      radiusFn: (t) => 1.3 + 0.45 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t % 0.3 < 0.15 ? blizzardWhiteMat(x, y, z) : rimeIceMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 9. 烬冠火山余烬落灰幕 (volcanic_cinder_ashfall)
function buildVolcanicCinderAshfall(id, ctx) {
  const g = grid(116, 194, 116, 0.038);
  const cx = 58;
  const cz = 58;
  const scorchedBasalt = paint('ashlar', 0x262225);
  const ashDuneMat = paint('plaster', 0x524b4e);
  const sootCurtainMat = paint('silk', 0x3d373a);
  const warmAshMat = paint('silk', 0x6e6264);
  const magmaOrange = 0xff5e1f;
  const emberGold = paint('silk', 0xffb338);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 8,
    amp: 5,
    seed: 91,
    subsoilMat: scorchedBasalt,
    topMat: ashDuneMat,
    accentMat: warmAshMat,
    accentRate: 0.3,
    rimMat: scorchedBasalt,
  });

  // Glowing magma fissures across the basalt floor + two smoking volcanic vents
  for (let s = -38; s <= 38; s += 1) {
    const fx = Math.round(cx + s * 0.85);
    const fz = Math.round(cz + Math.sin(s * 0.09) * 16);
    g.box(fx - 1, 5, fz - 1, fx + 1, 9, fz + 1, s % 3 === 0 ? 0xffc84a : magmaOrange, 'emissive_glow');
  }
  for (const [vx, vz, vh] of [
    [cx - 20, cz - 14, 34],
    [cx + 22, cz + 16, 28],
  ]) {
    sculptCragSpire(g, {
      x0: vx,
      y0: 5,
      z0: vz,
      x1: vx,
      y1: vh,
      z1: vz,
      rBase: 13,
      rTip: 5,
      mat: scorchedBasalt,
      capMat: ashDuneMat,
    });
    g.ellipsoid(vx, vh + 1, vz, 3.8, 2.5, 3.8, magmaOrange, 'emissive_glow');
  }

  // Pyroclastic volcanic ash cloud canopy at y = 168..188
  sculptCloudCanopy(g, {
    cx,
    cy: 177,
    cz,
    rx: 46,
    ry: 11,
    rz: 44,
    lobes: 10,
    baseHex: 0x453e41,
    brightHex: 0x736668,
    deepHex: 0x241f22,
    seed: 95,
  });

  // Descending ashfall veil curtains with warm ember-lit soot bands
  for (let k = 0; k < 4; k += 1) {
    const zBase = cz - 30 + k * 20;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 40,
      vSteps: 62,
      laceMode: 'streaks',
      seed: 145 + k * 13,
      pointFn: (u, v) => {
        const y = 8 + v * 166;
        const drift = (1 - v) * 16 + Math.sin(v * Math.PI * 2 + k) * 9;
        const x = cx - 42 + u * 72 + drift;
        const z = zBase + Math.cos(u * Math.PI * 1.8 + v * 2.6) * 8;
        return [clamp(x, 4, 111), clamp(y, 6, 180), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 19) + Math.floor(v * 23)) % 5 === 0 ? warmAshMat(x, y, z) : sootCurtainMat(x, y, z)),
    });
  }

  // Glowing incandescent cinder & ember streams spiraling through the ash curtains
  for (let e = 0; e < 6; e += 1) {
    const phase = (e / 6) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 94,
      matKey: 'emissive_glow',
      motifEvery: 7,
      motifFn: (gg, x, y, z, _t, idx) =>
        stampPetalCluster(gg, x, y, z, magmaOrange, idx % 2 === 0 ? 0xffd25a : 0xff7b29, idx),
      pointFn: (t) => {
        const y = 8 + t * 170;
        const ang = phase + t * Math.PI * 2.5;
        const rad = 15 + Math.sin(t * Math.PI * 1.3) * 22;
        const x = cx + Math.cos(ang) * rad;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 5, 110), clamp(y, 7, 181), clamp(z, 5, 110)];
      },
      radiusFn: (t) => 1.0 + 0.35 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t % 0.2 < 0.1 ? magmaOrange : emberGold(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 10. 荒原赭石黄沙飑风幕 (badland_dust_squall)
function buildBadlandDustSquall(id, ctx) {
  const g = grid(118, 192, 118, 0.038);
  const cx = 59;
  const cz = 59;
  const redRockMat = paint('ashlar', 0x87452a);
  const ochreSandMat = paint('plaster', 0xc98a4b);
  const paleGritMat = paint('silk', 0xebd096);
  const squallAmberMat = paint('silk', 0xb87339);
  const desertScrubMat = paint('thatch', 0x6e6a38);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 8,
    amp: 5,
    seed: 101,
    subsoilMat: redRockMat,
    topMat: ochreSandMat,
    accentMat: paleGritMat,
    accentRate: 0.34,
    rimMat: desertScrubMat,
  });

  // Wind-carved badland sandstone strata hoodoos
  for (const [hx, hz, hh, rB] of [
    [cx - 28, cz - 18, 52, 10],
    [cx + 26, cz + 20, 44, 9],
    [cx - 18, cz + 24, 34, 8],
  ]) {
    sculptCragSpire(g, {
      x0: hx,
      y0: 5,
      z0: hz,
      x1: hx + 4,
      y1: hh,
      z1: hz,
      rBase: rB,
      rTip: 4.2,
      mat: redRockMat,
      capMat: ochreSandMat,
    });
  }

  // Towering sand-squall haboob vortex funnel & rolling dust wall (y = 7..186)
  for (let w = 0; w < 4; w += 1) {
    const phaseOff = (w / 4) * Math.PI * 2;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 38,
      vSteps: 62,
      laceMode: 'streaks',
      thickness: 2,
      seed: 157 + w * 13,
      pointFn: (u, v) => {
        const y = 7 + v * 173;
        const funnelR = 14 + Math.pow(v, 0.78) * 32 + (u - 0.5) * 14;
        const ang = phaseOff + v * Math.PI * 2.6 + u * 1.15;
        const leanX = v * 14;
        const x = cx - 8 + leanX + Math.cos(ang) * funnelR;
        const z = cz + Math.sin(ang) * funnelR;
        return [clamp(x, 4, 113), clamp(y, 6, 185), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) => {
        const k = (Math.floor(u * 15) + Math.floor(v * 20)) % 3;
        if (k === 0) return paleGritMat(x, y, z);
        if (k === 1) return ochreSandMat(x, y, z);
        return squallAmberMat(x, y, z);
      },
    });
  }

  // Rolling upper sandstorm billow crest
  sculptCloudCanopy(g, {
    cx: cx + 4,
    cy: 176,
    cz,
    rx: 46,
    ry: 10,
    rz: 45,
    lobes: 9,
    baseHex: 0xc58547,
    brightHex: 0xedd298,
    deepHex: 0x8a4d29,
    seed: 108,
  });

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 11. 星陨魔素极光升腾孢子幕 (astral_mana_aurora_spore — rising vy > 0)
function buildAstralManaAuroraSpore(id, ctx) {
  const g = grid(118, 200, 118, 0.038);
  const cx = 59;
  const cz = 59;
  const astralStoneMat = paint('ashlar', 0x363a52);
  const leySlateMat = paint('ashlar', 0x52587a);
  const auroraTeal = paint('silk', 0x39f0c6);
  const auroraAqua = paint('silk', 0x56c8ff);
  const auroraViolet = paint('silk', 0x9b6eff);
  const auroraMagenta = paint('silk', 0xe29eff);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 52,
    rz: 52,
    baseH: 8,
    amp: 3,
    seed: 111,
    subsoilMat: astralStoneMat,
    topMat: leySlateMat,
    accentMat: auroraTeal,
    accentRate: 0.22,
    rimMat: astralStoneMat,
  });

  // Stepped star-stone leyline altar & glowing astral crystal spires at base
  g.box(cx - 20, 6, cz - 20, cx + 20, 11, cz + 20, astralStoneMat, 1);
  g.box(cx - 13, 11, cz - 13, cx + 13, 15, cz + 13, leySlateMat, 1);
  for (const [sx, sz, tx, ty, tz, cMat] of [
    [cx, cz, cx, 48, cz, auroraTeal],
    [cx - 12, cz - 10, cx - 18, 36, cz - 15, auroraViolet],
    [cx + 12, cz - 10, cx + 18, 38, cz - 14, auroraAqua],
    [cx - 10, cz + 12, cx - 16, 34, cz + 18, auroraAqua],
    [cx + 10, cz + 12, cx + 17, 40, cz + 17, auroraMagenta],
  ]) {
    sculptCragSpire(g, {
      x0: sx,
      y0: 12,
      z0: sz,
      x1: tx,
      y1: ty,
      z1: tz,
      rBase: 4.8,
      rTip: 1.4,
      mat: cMat,
      matKey: 'emissive_glow',
    });
  }

  // Pleated celestial aurora-borealis silk curtains undulating from crystal spires up to y = 193
  for (let fold = 0; fold < 4; fold += 1) {
    const zBase = cz - 27 + fold * 18;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 44,
      vSteps: 66,
      laceMode: 'gauze',
      matKey: 'emissive_glow',
      seed: 167 + fold * 17,
      pointFn: (u, v) => {
        const y = 12 + v * 178;
        const pleat = Math.sin(u * Math.PI * 3.4 + v * 1.8 + fold) * (10 + v * 10);
        const x = cx - 42 + u * 84 + Math.sin(v * Math.PI * 1.5) * 8;
        const z = zBase + pleat;
        return [clamp(x, 4, 113), clamp(y, 10, 193), clamp(z, 4, 113)];
      },
      colorFn: (_u, v, x, y, z) => {
        if (v < 0.32) return auroraTeal(x, y, z);
        if (v < 0.58) return auroraAqua(x, y, z);
        if (v < 0.82) return auroraViolet(x, y, z);
        return auroraMagenta(x, y, z);
      },
    });
  }

  // Rising astral mana-spore helical streams ascending from the leyline altar into the aurora folds
  for (let s = 0; s < 6; s += 1) {
    const phase = (s / 6) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 96,
      matKey: 'emissive_glow',
      motifEvery: 6,
      motifFn: (gg, x, y, z, t) =>
        stampSnowRosette(gg, x, y, z, 0xe8ffff, t > 0.5 ? 0xb488ff : 0x46f5d0),
      pointFn: (t) => {
        const y = 10 + t * 180;
        const ang = phase + t * Math.PI * 2.2;
        const rad = 10 + t * 28;
        const x = cx + Math.cos(ang) * rad;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 5, 112), clamp(y, 9, 192), clamp(z, 5, 112)];
      },
      radiusFn: (t) => 1.05 + 0.35 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.5 ? auroraMagenta(x, y, z) : auroraTeal(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 12. 腐化裂隙绯红瘴雾幕 (blighted_crimson_miasma)
function buildBlightedCrimsonMiasma(id, ctx) {
  const g = grid(116, 186, 116, 0.038);
  const cx = 58;
  const cz = 58;
  const mireStoneMat = paint('ashlar', 0x2b222a);
  const blightCrustMat = paint('timber', 0x452b38);
  const darkCrimsonMat = paint('silk', 0x6b1b3a);
  const miasmaRoseMat = paint('silk', 0xa62c58);
  const toxicGlowMat = paint('silk', 0xeb4c7e);
  const deadwoodMat = paint('timber', 0x3b2c2a);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 8,
    amp: 4,
    seed: 121,
    subsoilMat: mireStoneMat,
    topMat: blightCrustMat,
    accentMat: darkCrimsonMat,
    accentRate: 0.38,
    rimMat: mireStoneMat,
  });

  // Glowing crimson rift fissures & twisted deadwood mire claws
  for (let s = -36; s <= 36; s += 1) {
    const rx = Math.round(cx + s * 0.8);
    const rz = Math.round(cz + Math.cos(s * 0.1) * 15);
    g.box(rx - 1, 5, rz - 1, rx + 1, 9, rz + 1, 0xf0487a, 'emissive_glow');
  }
  for (const [dx, dz, tx, tz] of [
    [cx - 26, cz - 18, cx - 16, cz - 8],
    [cx + 24, cz - 16, cx + 14, cz - 6],
    [cx - 20, cz + 22, cx - 10, cz + 12],
    [cx + 22, cz + 20, cx + 12, cz + 10],
  ]) {
    g.sculptTaperedSpine(
      [
        { x: dx, y: 6, z: dz, r: 5.5 },
        { x: (dx + tx) * 0.5, y: 26, z: (dz + tz) * 0.5, r: 3.6 },
        { x: tx, y: 46, z: tz, r: 1.8 },
      ],
      { colorFn: (x, y, z) => deadwoodMat(x, y, z), stepsPerSeg: 14 }
    );
  }

  // Coiling layered crimson-violet miasma shrouds rising & hanging across y = 10..178
  for (let k = 0; k < 4; k += 1) {
    const zBase = cz - 28 + k * 19;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 40,
      vSteps: 58,
      laceMode: 'gauze',
      thickness: 2,
      seed: 181 + k * 11,
      pointFn: (u, v) => {
        const y = 8 + v * 164;
        const curl = Math.sin(v * Math.PI * 2.4 + u * 2.0 + k) * 14;
        const x = cx - 40 + u * 80 + Math.cos(v * Math.PI * 1.6) * 8;
        const z = zBase + curl;
        return [clamp(x, 4, 111), clamp(y, 6, 178), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) => {
        const band = (Math.floor(u * 16) + Math.floor(v * 18)) % 4;
        if (band === 0) return toxicGlowMat(x, y, z);
        if (band === 1) return miasmaRoseMat(x, y, z);
        return darkCrimsonMat(x, y, z);
      },
    });
  }

  // Glowing crimson spore tendrils snaking through the miasma
  for (let s = 0; s < 5; s += 1) {
    const phase = (s / 5) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 88,
      matKey: 'emissive_glow',
      pointFn: (t) => {
        const y = 8 + t * 166;
        const ang = phase + t * Math.PI * 2.6;
        const rad = 14 + Math.sin(t * Math.PI * 1.4) * 24;
        return [
          clamp(cx + Math.cos(ang) * rad, 5, 110),
          clamp(y, 7, 177),
          clamp(cz + Math.sin(ang) * rad, 5, 110),
        ];
      },
      radiusFn: (t) => 1.15 + 0.3 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.55 ? miasmaRoseMat(x, y, z) : toxicGlowMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 13. 地下巨蕈荧光孢子浮游幕 (subterranean_biolum_spore_drift — rising vy > 0)
function buildSubterraneanBiolumSporeDrift(id, ctx) {
  const g = grid(116, 192, 116, 0.036);
  const cx = 58;
  const cz = 58;
  const cavernRockMat = paint('ashlar', 0x2c3442);
  const wetMossMat = paint('thatch', 0x275754);
  const stalkMat = paint('timber', 0x3b6380);
  const capAzureMat = paint('glaze', 0x26749e);
  const sporeCyanMat = paint('silk', 0x3ef0d8);
  const sporeSkyMat = paint('silk', 0x6ac8ff);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 51,
    rz: 51,
    baseH: 8,
    amp: 4,
    seed: 131,
    subsoilMat: cavernRockMat,
    topMat: wetMossMat,
    accentMat: sporeCyanMat,
    accentRate: 0.24,
    rimMat: cavernRockMat,
  });

  // Cluster of three terraced giant bioluminescent mushrooms rooted on cavern shelf
  for (const [mx, mz, mh, capR] of [
    [cx - 12, cz - 6, 56, 20],
    [cx + 18, cz + 12, 42, 15],
    [cx - 18, cz + 20, 32, 12],
  ]) {
    g.sculptTaperedSpine(
      [
        { x: mx, y: 6, z: mz, r: capR * 0.34 },
        { x: mx + 2, y: Math.round(mh * 0.55), z: mz - 1, r: capR * 0.24 },
        { x: mx, y: mh, z: mz, r: capR * 0.28 },
      ],
      { colorFn: (x, y, z) => stalkMat(x, y, z), stepsPerSeg: 14 }
    );
    // Glowing underside gills + domed azure cap
    g.ellipsoid(mx, mh - 1, mz, capR * 0.88, 3.2, capR * 0.88, sporeCyanMat, 'emissive_glow');
    g.ellipsoid(mx, mh + 3, mz, capR, 6.5, capR, (x, y, z) =>
      (hash3(Math.floor(x / 3), y, Math.floor(z / 3), mh) < 0.22 ? 0xb8fff4 : capAzureMat(x, y, z)), 1);
  }

  // Ascending bioluminescent spore-cloud ribbons & gossamer mycelial veils rising to y = 184
  for (let k = 0; k < 3; k += 1) {
    sculptVolumetricCurtainSheet(g, {
      uSteps: 38,
      vSteps: 62,
      laceMode: 'gauze',
      matKey: 'emissive_glow',
      seed: 197 + k * 13,
      pointFn: (u, v) => {
        const y = 14 + v * 168;
        const ang = v * Math.PI * 2.0 + u * 2.2 + k * 2.1;
        const rad = 12 + u * 28 + v * 8;
        const x = cx + Math.cos(ang) * rad;
        const z = cz + Math.sin(ang) * rad;
        return [clamp(x, 4, 111), clamp(y, 10, 184), clamp(z, 4, 111)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 15) + Math.floor(v * 22)) % 2 === 0 ? sporeCyanMat(x, y, z) : sporeSkyMat(x, y, z)),
    });
  }

  // Seven rising spore plumes with glowing star-dots
  for (let s = 0; s < 7; s += 1) {
    const phase = (s / 7) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 94,
      matKey: 'emissive_glow',
      motifEvery: 5,
      motifFn: (gg, x, y, z, _t, idx) =>
        stampPetalCluster(gg, x, y, z, 0x42f5dc, idx % 2 === 0 ? 0xc8fff8 : 0x62beff, idx),
      pointFn: (t) => {
        const y = 10 + t * 173;
        const ang = phase + t * Math.PI * 2.4;
        const rad = 12 + Math.sin(t * Math.PI * 1.1) * 26;
        return [
          clamp(cx + Math.cos(ang) * rad, 5, 110),
          clamp(y, 8, 184),
          clamp(cz + Math.sin(ang) * rad, 5, 110),
        ];
      },
      radiusFn: (t) => 1.0 + 0.35 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.5 ? sporeSkyMat(x, y, z) : sporeCyanMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 14. 雾沼晨露药香浓雾幕 (mistfen_herbal_morning_fog)
function buildMistfenHerbalMorningFog(id, ctx) {
  const g = grid(118, 174, 118, 0.036);
  const cx = 59;
  const cz = 59;
  const peatMat = paint('timber', 0x3f382e);
  const marshWaterMat = paint('glaze', 0x356962);
  const mossHummockMat = paint('thatch', 0x528254);
  const herbJadeMat = paint('silk', 0x9ce3c6);
  const fogCeladonMat = paint('silk', 0xc7e3d9);
  const fogMilkMat = paint('silk', 0xebf7f2);
  const reedStalkMat = paint('thatch', 0x5d7a3e);
  const cattailHeadMat = paint('timber', 0x6b452b);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 7,
    amp: 3,
    seed: 141,
    subsoilMat: peatMat,
    topMat: marshWaterMat,
    accentMat: herbJadeMat,
    accentRate: 0.25,
    rimMat: mossHummockMat,
  });

  // Tall wetland reed & cattail clumps rising into the stratified advection fog banks
  for (let r = 0; r < 18; r += 1) {
    const ang = (r / 18) * Math.PI * 2;
    const dist = 12 + (r % 3) * 13;
    const rx = Math.round(cx + Math.cos(ang) * dist);
    const rz = Math.round(cz + Math.sin(ang) * dist);
    const rh = 38 + (r % 4) * 12;
    g.sculptTaperedSpine(
      [
        { x: rx, y: 6, z: rz, r: 1.8 },
        { x: rx + (r % 2 === 0 ? 3 : -2), y: rh, z: rz + 2, r: 1.1 },
      ],
      { colorFn: (x, y, z) => (y > rh - 8 ? cattailHeadMat(x, y, z) : reedStalkMat(x, y, z)), stepsPerSeg: 12 }
    );
  }

  // Five stratified horizontal-undulating morning advection-fog gauze bands + rising dew columns
  for (let band = 0; band < 5; band += 1) {
    const yCenter = 22 + band * 31;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 42,
      vSteps: 42,
      laceMode: 'gauze',
      thickness: 2,
      seed: 211 + band * 13,
      pointFn: (u, v) => {
        const x = cx - 44 + u * 88;
        const z = cz - 44 + v * 88;
        const billow =
          Math.sin(u * Math.PI * 2.4 + band) * 9 +
          Math.cos(v * Math.PI * 2.2 - band * 0.8) * 9;
        const y = yCenter + billow;
        return [clamp(x, 4, 113), clamp(y, 7, 165), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) => {
        if ((Math.floor(u * 14) + Math.floor(v * 14)) % 5 === 0) return herbJadeMat(x, y, z);
        return band % 2 === 0 ? fogMilkMat(x, y, z) : fogCeladonMat(x, y, z);
      },
    });
  }

  // Vertical rising herbal-dew mist ribbons interlocking all 5 horizontal advection layers with the marsh floor
  for (let p = 0; p < 6; p += 1) {
    const phase = (p / 6) * Math.PI * 2;
    sculptAirflowStream(g, {
      steps: 86,
      pointFn: (t) => {
        const y = 7 + t * 156;
        const ang = phase + t * Math.PI * 1.6;
        const rad = 14 + Math.sin(t * Math.PI) * 24;
        return [
          clamp(cx + Math.cos(ang) * rad, 5, 112),
          clamp(y, 6, 165),
          clamp(cz + Math.sin(ang) * rad, 5, 112),
        ];
      },
      radiusFn: () => 1.8,
      colorFn: (t, x, y, z) => (t > 0.5 ? fogMilkMat(x, y, z) : fogCeladonMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 15. 金帐草原蒲公英绒絮长风幕 (steppe_golden_dandelion_gale)
function buildSteppeGoldenDandelionGale(id, ctx) {
  const g = grid(118, 186, 118, 0.036);
  const cx = 59;
  const cz = 59;
  const loamMat = paint('timber', 0x5c4a32);
  const steppeGrassMat = paint('thatch', 0x739c3e);
  const sunGrassMat = paint('thatch', 0xa8be4b);
  const dandelionBloomMat = paint('silk', 0xf0c43e);
  const pappusIvoryMat = paint('silk', 0xfaf6e8);
  const tailwindGoldMat = paint('silk', 0xebd79c);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 8,
    amp: 5,
    seed: 151,
    subsoilMat: loamMat,
    topMat: steppeGrassMat,
    accentMat: dandelionBloomMat,
    accentRate: 0.3,
    rimMat: sunGrassMat,
  });

  // Wind-bent tall steppe grass & giant dandelion seed-stalk clusters on windward knoll
  for (let k = 0; k < 16; k += 1) {
    const sx = cx - 38 + (k % 4) * 14;
    const sz = cz - 30 + Math.floor(k / 4) * 20;
    const sh = 24 + (k % 3) * 8;
    g.sculptTaperedSpine(
      [
        { x: sx, y: 6, z: sz, r: 1.6 },
        { x: sx + 10, y: sh, z: sz + 4, r: 1.1 },
      ],
      { colorFn: (x, y, z) => sunGrassMat(x, y, z), stepsPerSeg: 10 }
    );
    g.ellipsoid(sx + 10, sh + 2, sz + 4, 3.2, 3.2, 3.2, pappusIvoryMat, 1);
  }

  // Sweeping steppe tailwind curtain ribbons arching high from windward pasture across the sky
  for (let w = 0; w < 3; w += 1) {
    const zBase = cz - 24 + w * 24;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 44,
      vSteps: 56,
      laceMode: 'streaks',
      seed: 227 + w * 13,
      pointFn: (u, v) => {
        const x = cx - 44 + u * 88;
        const lift = Math.sin(u * Math.PI * 0.92) * 34 + u * 26;
        const y = 8 + v * 116 + lift * (0.4 + 0.6 * v);
        const z = zBase + Math.sin(u * Math.PI * 2.2 + v * 2.4 + w) * 13;
        return [clamp(x, 4, 113), clamp(y, 6, 178), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 18) + Math.floor(v * 16)) % 3 === 0 ? pappusIvoryMat(x, y, z) : tailwindGoldMat(x, y, z)),
    });
  }

  // Seven long-fetch gale streams studded with 3D ivory-and-gold dandelion pappus tufts
  for (let s = 0; s < 7; s += 1) {
    const zStart = cz - 36 + s * 12;
    sculptAirflowStream(g, {
      steps: 96,
      motifEvery: 5,
      motifFn: (gg, x, y, z) => stampPappusTuft(gg, x, y, z, 0xd9be6c, 0xfcf9ef),
      pointFn: (t) => {
        const x = cx - 44 + t * 88;
        const y = 10 + Math.sin(t * Math.PI * 0.95) * (96 + s * 9) + t * 44;
        const z = zStart + Math.sin(t * Math.PI * 2.5 + s) * 14;
        return [clamp(x, 5, 112), clamp(y, 7, 179), clamp(z, 5, 112)];
      },
      radiusFn: (t) => 1.05 + 0.35 * Math.sin(t * Math.PI),
      colorFn: (t, x, y, z) => (t > 0.45 ? pappusIvoryMat(x, y, z) : tailwindGoldMat(x, y, z)),
    });
  }

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

// 16. 冰川钻石尘日晕微晶幕 (glacier_diamond_dust_halo)
function buildGlacierDiamondDustHalo(id, ctx) {
  const g = grid(118, 196, 118, 0.038);
  const cx = 59;
  const cz = 59;
  const deepIceMat = paint('glaze', 0x2f5e8a);
  const ceruleanIceMat = paint('glaze', 0x62a8db);
  const frostSnowMat = paint('plaster', 0xe2f2fc);
  const diamondCrystalMat = paint('silk', 0xd6effc);
  const haloGoldMat = paint('silk', 0xffe596);
  const haloPeachMat = paint('silk', 0xffc178);
  const haloCyanMat = paint('silk', 0x9ef0ff);

  sculptTerrainPlinth(g, {
    cx,
    cz,
    rx: 53,
    rz: 53,
    baseH: 8,
    amp: 5,
    seed: 161,
    subsoilMat: deepIceMat,
    topMat: frostSnowMat,
    accentMat: ceruleanIceMat,
    accentRate: 0.36,
    rimMat: deepIceMat,
  });

  // Faceted sapphire-blue glacier serac ridges rising into the diamond-dust curtain
  for (const [x0, z0, x1, y1, z1, rB] of [
    [cx - 32, cz - 14, cx - 24, 68, cz - 8, 11],
    [cx + 32, cz - 12, cx + 24, 72, cz - 6, 11],
    [cx - 16, cz + 22, cx - 10, 48, cz + 16, 9],
    [cx + 16, cz + 20, cx + 10, 52, cz + 14, 9],
  ]) {
    sculptCragSpire(g, {
      x0,
      y0: 5,
      z0,
      x1,
      y1,
      z1,
      rBase: rB,
      rTip: 2.0,
      mat: ceruleanIceMat,
      capMat: frostSnowMat,
    });
  }

  // Shimmering vertical diamond-dust micro-crystal curtains
  for (let k = 0; k < 3; k += 1) {
    const zPos = cz - 22 + k * 22;
    sculptVolumetricCurtainSheet(g, {
      uSteps: 40,
      vSteps: 62,
      laceMode: 'gauze',
      seed: 241 + k * 11,
      pointFn: (u, v) => {
        const y = 8 + v * 174;
        const x = cx - 42 + u * 84 + Math.sin(v * Math.PI * 2 + k) * 5;
        const z = zPos + Math.cos(u * Math.PI * 2 + v * 2) * 7;
        return [clamp(x, 4, 113), clamp(y, 6, 187), clamp(z, 4, 113)];
      },
      colorFn: (u, v, x, y, z) =>
        ((Math.floor(u * 19) + Math.floor(v * 21)) % 3 === 0 ? frostSnowMat(x, y, z) : diamondCrystalMat(x, y, z)),
    });
  }

  // Magnificent 3D Parhelion Sun-Halo & dual Sundog luminous arcs suspended inside the crystal veil (yCenter = 122)
  const hy = 122;
  for (const [rad, matFn] of [
    [38, haloCyanMat],
    [35, haloGoldMat],
    [32, haloPeachMat],
  ]) {
    sculptAirflowStream(g, {
      steps: 108,
      matKey: 'emissive_glow',
      pointFn: (t) => {
        const ang = -Math.PI * 0.2 + t * Math.PI * 1.4;
        const x = cx + Math.cos(ang) * rad;
        const y = hy + Math.sin(ang) * rad;
        const z = cz + Math.sin(ang * 2) * 5;
        return [clamp(x, 5, 112), clamp(y, 18, 188), clamp(z, 5, 112)];
      },
      radiusFn: () => 1.35,
      colorFn: (_t, x, y, z) => matFn(x, y, z),
    });
  }
  // Horizontal parhelic sun-pillar & sundog flare nodes locking the halo into the diamond-dust curtains
  strand(g, [[cx - 44, hy, cz], [cx + 44, hy, cz]], 0xfff3c4, 1.3, 'emissive_glow');
  strand(g, [[cx, 18, cz], [cx, 186, cz]], 0xfff3c4, 1.2, 'emissive_glow');
  g.ellipsoid(cx - 35, hy, cz, 4.2, 5.5, 4.2, 0xfff6d6, 'emissive_glow');
  g.ellipsoid(cx + 35, hy, cz, 4.2, 5.5, 4.2, 0xfff6d6, 'emissive_glow');
  g.ellipsoid(cx, hy, cz, 5.2, 5.2, 4.2, 0xffffff, 'emissive_glow');

  pruneDisconnected(g);
  return finish(id, g, ctx);
}

const WEATHER_V3_BUILDERS = Object.freeze({
  c1_weather_spring_sakura_breeze: buildSpringSakuraBreeze,
  c1_weather_summer_sunlit_pollen: buildSummerSunlitPollen,
  c1_weather_autumn_maple_gust: buildAutumnMapleGust,
  c1_weather_monsoon_slanted_rain: buildMonsoonSlantedRain,
  c1_weather_thunder_tempest_deluge: buildThunderTempestDeluge,
  c1_weather_coastal_tradewind_spray: buildCoastalTradewindSpray,
  c1_weather_winter_gentle_snowfall: buildWinterGentleSnowfall,
  c1_weather_frostspine_polar_blizzard: buildFrostspinePolarBlizzard,
  c1_weather_volcanic_cinder_ashfall: buildVolcanicCinderAshfall,
  c1_weather_badland_dust_squall: buildBadlandDustSquall,
  c1_weather_astral_mana_aurora_spore: buildAstralManaAuroraSpore,
  c1_weather_blighted_crimson_miasma: buildBlightedCrimsonMiasma,
  c1_weather_subterranean_biolum_spore_drift: buildSubterraneanBiolumSporeDrift,
  c1_weather_mistfen_herbal_morning_fog: buildMistfenHerbalMorningFog,
  c1_weather_steppe_golden_dandelion_gale: buildSteppeGoldenDandelionGale,
  c1_weather_glacier_diamond_dust_halo: buildGlacierDiamondDustHalo,
});

export function upgradeWeatherCurtainEntry(entry) {
  const builder = WEATHER_V3_BUILDERS[entry.id];
  const cfg = WEATHER_CURTAINS_V3_CONFIGS[entry.id];
  if (!builder || !cfg) return entry;
  return upgrade(entry, builder, cfg.vs, cfg.span);
}
