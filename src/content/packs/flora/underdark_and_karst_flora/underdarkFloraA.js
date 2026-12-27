/**
 * @file src/content/packs/flora/underdark_and_karst_flora/underdarkFloraA.js
 * Shared pure-data subterranean voxel sculpting helpers plus the first three
 * bioluminescent flora clusters for `pack_underdark_and_karst_flora`:
 *   1. `flr_udk_giant_lantern_morel_grove` (~3.4m x 3.2m x 4.2m, VS = 0.05)
 *   2. `flr_udk_hanging_spore_bell_tree` (~4.2m x 3.8m x 4.8m, VS = 0.05)
 *   3. `flr_udk_crystal_moss_fern_cluster` (~2.8m x 2.6m x 2.0m, VS = 0.03125)
 *
 * Zero Three.js imports, zero fluid placeholders, zero non-canonical materials,
 * grounded cleanly at y = 0 with rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hash2(x, z, seed = 17) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function pick(arr, t) {
  return arr[clamp(Math.floor(t * arr.length), 0, arr.length - 1)];
}

export function evalCatmullRom(pts, t) {
  const n = pts.length - 1;
  const s = clamp(t * n, 0, n - 0.0001);
  const i = Math.floor(s);
  const f = s - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f;
  const f3 = f2 * f;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3),
    0.5 * (2 * p1[2] + (-p0[2] + p2[2]) * f + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * f2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * f3),
  ];
}

// Strict 6-connected Manhattan bridge between two integer/float points
export function bridgeLine(g, p0, p1, sampleFn) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  if (g.inBounds(x, y, z)) {
    const s0 = sampleFn(x, y, z, 0);
    g.set(x, y, z, s0.color, s0.mat);
  }
  const totalDist = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tz - z);
  let step = 0;
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    step += 1;
    if (g.inBounds(x, y, z)) {
      const s = sampleFn(x, y, z, totalDist > 0 ? step / totalDist : 1);
      g.set(x, y, z, s.color, s.mat);
    }
  }
}

export function stampSphere(g, cx, cy, cz, r, sampleFn) {
  const ir = Math.ceil(r + 0.35);
  const r2 = (r + 0.22) * (r + 0.22);
  for (let dy = -ir; dy <= ir; dy += 1) {
    const vy = Math.round(cy + dy);
    if (vy < 0 || vy >= g.dimY) continue;
    for (let dz = -ir; dz <= ir; dz += 1) {
      const vz = Math.round(cz + dz);
      if (vz < 0 || vz >= g.dimZ) continue;
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dy * dy + dz * dz > r2) continue;
        const vx = Math.round(cx + dx);
        if (vx < 0 || vx >= g.dimX) continue;
        const s = sampleFn(vx, vy, vz, dx, dy, dz);
        if (s) g.set(vx, vy, vz, s.color, s.mat);
      }
    }
  }
}

export function drawTube(g, pts, r0, r1, sampleFn, opts = {}) {
  const steps = opts.steps ?? 36;
  const taperPow = opts.taperPow ?? 0.9;
  const fluteAmp = opts.fluteAmp ?? 0;
  const fluteFreq = opts.fluteFreq ?? 6;
  const fluteTwist = opts.fluteTwist ?? 0.16;
  const samples = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * Math.pow(t, taperPow);
    samples.push([p[0], p[1], p[2], r, t]);
  }

  for (let i = 0; i < samples.length; i += 1) {
    const [cx, cy, cz, r, t] = samples[i];
    if (r <= 0.62) {
      const ix = Math.round(cx);
      const iy = Math.max(0, Math.round(cy));
      const iz = Math.round(cz);
      if (g.inBounds(ix, iy, iz)) {
        const s = sampleFn(ix, iy, iz, 0, 0.5, 0, r, t, cx, cz);
        if (s) g.set(ix, iy, iz, s.color, s.mat);
      }
    } else {
      const ir = Math.ceil(r + fluteAmp + 0.45);
      for (let dy = -ir; dy <= ir; dy += 1) {
        const vy = Math.round(cy + dy);
        if (vy < 0 || vy >= g.dimY) continue;
        for (let dz = -ir; dz <= ir; dz += 1) {
          const vz = Math.round(cz + dz);
          if (vz < 0 || vz >= g.dimZ) continue;
          for (let dx = -ir; dx <= ir; dx += 1) {
            const vx = Math.round(cx + dx);
            if (vx < 0 || vx >= g.dimX) continue;
            const ang = Math.atan2(dz, dx);
            const flute = fluteAmp > 0 ? Math.cos(ang * fluteFreq + cy * fluteTwist) * fluteAmp * (1 - t * 0.35) : 0;
            const lim = r + flute + 0.22;
            if (dx * dx + dy * dy + dz * dz <= lim * lim) {
              const s = sampleFn(vx, vy, vz, dx, dy, dz, r, t, cx, cz);
              if (s) g.set(vx, vy, vz, s.color, s.mat);
            }
          }
        }
      }
    }
    if (i > 0) {
      bridgeLine(g, samples[i - 1], samples[i], (bx, by, bz) =>
        sampleFn(bx, by, bz, 0, 0, 0, r, t, cx, cz) || { color: 0x3b3545, mat: 'timber' }
      );
    }
  }
  return samples;
}

export function findSurfaceY(g, x, z, maxY = g.dimY - 1, fallback = 1) {
  const ix = clamp(Math.round(x), 0, g.dimX - 1);
  const iz = clamp(Math.round(z), 0, g.dimZ - 1);
  for (let y = Math.min(maxY, g.dimY - 1); y >= 0; y -= 1) {
    if (g.isSolid(ix, y, iz)) return y;
  }
  return fallback;
}

export function finalizeFloraGrid(id, g, opts, subGroup) {
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(id, g, opts, {
    category: 'flora',
    subGroup,
    dryShell: true,
    rawPruned,
    droppedVoxels: rawPruned,
    fluidContainers: [],
    fluidSources: [],
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

// ============================================================================
// ASSET 1: flr_udk_giant_lantern_morel_grove (~3.4m x 3.2m x 4.2m, VS = 0.05)
// ============================================================================

export const MOREL_GROVE_ID = 'flr_udk_giant_lantern_morel_grove';
const MOREL_VS = 0.05; // 20 voxels = 1.0 m
const MOREL_DX = 78;
const MOREL_DY = 94;
const MOREL_DZ = 74;
const MOREL_CX = 39;
const MOREL_CZ = 37;
const MOREL_MATS = ['stone', 'soil', 'sand', 'foliage', 'timber', 'endgrain', 'emissive_rune'];

const UDK_BASALT = [0x1c212b, 0x262c38, 0x333b4a, 0x424c5e, 0x525e73];
const UDK_SOIL = [0x1e1d26, 0x292634, 0x353142, 0x413c50];
const UDK_GRIT = [0x595f6b, 0x6f7684, 0x868d9b];
const UDK_MOSS = [0x194037, 0x24594a, 0x31745f, 0x419075, 0x56ab8c];

const MOREL_STIPE_AMBER = [0x8b6e56, 0xa8876b, 0xc3a283, 0xd8bc9d];
const MOREL_STIPE_CYAN = [0x6e7884, 0x87929e, 0xa2adb8, 0xbcc6cf];
const MOREL_RIDGE_AMBER = [0x4c2d1e, 0x6b3e26, 0x8e5530, 0xb3713c, 0xd19152];
const MOREL_RIDGE_CYAN = [0x2a3647, 0x3a4d63, 0x4e6880, 0x68869e];
const MOREL_GLOW_AMBER = [0xce5c14, 0xf08820, 0xffb83c, 0xffe48a];
const MOREL_GLOW_CYAN = [0x108ea4, 0x1fc4d4, 0x52e8ee, 0xadfdf8];

function buildMorelBasaltMound(g) {
  for (let z = 4; z < MOREL_DZ - 4; z += 1) {
    for (let x = 5; x < MOREL_DX - 5; x += 1) {
      const nx = (x - MOREL_CX) / 32.0;
      const nz = (z - MOREL_CZ) / 31.8;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.5) * 0.13 + Math.cos(ang * 5 - 0.7) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const dome = Math.pow(edge, 0.72) * 7.2;
      const terr = Math.sin(x * 0.18 - z * 0.15) * 1.15 + Math.cos(x * 0.12 + z * 0.21) * 0.85;
      const h = Math.max(1, Math.round(dome + terr * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const mossWave = Math.sin(x * 0.15 + z * 0.13) * 0.5 + Math.cos(z * 0.18 - x * 0.10) * 0.35;
          const n = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 107);
          if (mossWave > -0.02 && edge > 0.08) {
            g.set(x, y, z, pick(UDK_MOSS, 0.22 + edge * 0.44 + mossWave * 0.25 + n * 0.1), 'foliage');
          } else if (mossWave < -0.44) {
            g.set(x, y, z, pick(UDK_GRIT, 0.2 + n * 0.55), 'sand');
          } else if (n > 0.42) {
            g.set(x, y, z, pick(UDK_BASALT, 0.28 + edge * 0.36 + n * 0.22), 'stone');
          } else {
            g.set(x, y, z, pick(UDK_SOIL, 0.25 + n * 0.6), 'soil');
          }
        } else {
          g.set(x, y, z, pick(UDK_BASALT, clamp((y / 8) * 0.58 + hash3(Math.floor(x / 2), y, Math.floor(z / 2), 43) * 0.28, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Stepped hexagonal wet basalt shoulder shelves around the mound perimeter
  const ledges = [
    [MOREL_CX - 13, 3.5, MOREL_CZ + 10, 6.2, 4.4, 5.6],
    [MOREL_CX + 14, 3.0, MOREL_CZ + 7, 5.8, 3.8, 5.2],
    [MOREL_CX - 3, 4.5, MOREL_CZ - 13, 7.2, 5.2, 5.8],
    [MOREL_CX + 11, 3.2, MOREL_CZ - 12, 5.4, 4.0, 4.8],
    [MOREL_CX - 17, 2.2, MOREL_CZ - 4, 4.6, 3.0, 4.4],
  ];
  for (let i = 0; i < ledges.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = ledges[i];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      const vy = Math.max(0, Math.round(ry + dy));
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const ax = Math.abs(dx / sx);
          const az = Math.abs(dz / sz);
          const hex = Math.max(ax * 0.866 + az * 0.5, az);
          if (hex > 0.98 || Math.abs(dy / sy) > 0.96) continue;
          const vx = Math.round(rx + dx);
          const vz = Math.round(rz + dz);
          if (!g.inBounds(vx, vy, vz)) continue;
          const isTop = dy >= Math.floor(sy * 0.68);
          if (isTop && hash2(Math.floor(vx / 2), Math.floor(vz / 2), 211 + i) > 0.36) {
            g.set(vx, vy, vz, pick(UDK_MOSS, 0.35 + hash3(vx, vy, vz, 223) * 0.6), 'foliage');
          } else {
            const tier = clamp(((dy + sy) / (sy * 2)) * 0.72 + (hex > 0.78 ? 0.22 : 0), 0, 0.99);
            g.set(vx, vy, vz, pick(UDK_BASALT, tier), 'stone');
          }
        }
      }
    }
  }
}

function makeVoronoiCells(count, capH, seed) {
  const cells = [];
  for (let i = 0; i < count; i += 1) {
    // Golden-angle spiral cell centers around normalized cap coordinates (theta, v)
    const v = 0.08 + (i + 0.5) / count * 0.84;
    const theta = (i * 2.399963 + seed * 1.13) % (Math.PI * 2);
    cells.push([theta, v]);
  }
  return cells;
}

function addGiantMorel(g, cfg) {
  const {
    bx, bz, topX, topY, topZ,
    stipeBaseR, stipeMidR, stipeTopR,
    capR, capH, capTiltX, capTiltZ,
    isCyan, seed,
  } = cfg;
  const by = Math.max(1, findSurfaceY(g, bx, bz, 16, 2) - 1);
  const stipePal = isCyan ? MOREL_STIPE_CYAN : MOREL_STIPE_AMBER;
  const ridgePal = isCyan ? MOREL_RIDGE_CYAN : MOREL_RIDGE_AMBER;
  const glowPal = isCyan ? MOREL_GLOW_CYAN : MOREL_GLOW_AMBER;

  // Sculpted curving bulbous stipe with vertical fleshy flutes
  const midX = bx + (topX - bx) * 0.42 + (isCyan ? -2.2 : 1.8);
  const midZ = bz + (topZ - bz) * 0.42 + (isCyan ? 1.5 : -1.2);
  const capBaseY = topY - capH * 0.92;
  const stipePts = [
    [bx, by, bz],
    [midX, by + (capBaseY - by) * 0.34, midZ],
    [topX - capTiltX * 1.8, by + (capBaseY - by) * 0.72, topZ - capTiltZ * 1.8],
    [topX, capBaseY + 2.5, topZ],
  ];

  drawTube(
    g,
    stipePts,
    stipeBaseR,
    stipeTopR,
    (vx, vy, vz, dx, dy, dz, r, t, cx, cz) => {
      const ang = Math.atan2(vz - cz, vx - cx);
      const rib = Math.sin(ang * 7 + t * 5 + seed) * 0.5 + 0.5;
      const shade = clamp(0.18 + t * 0.38 + rib * 0.34 + (hash3(vx, vy, vz, seed) - 0.5) * 0.14, 0, 0.99);
      const isCollar = t > 0.88;
      return {
        color: pick(stipePal, isCollar ? Math.max(0.15, shade - 0.25) : shade),
        mat: t < 0.16 && rib < 0.32 ? 'timber' : 'endgrain',
      };
    },
    { steps: 32, taperPow: 0.75, fluteAmp: Math.max(0.45, stipeMidR * 0.18), fluteFreq: 7, fluteTwist: 0.08 }
  );

  // Flared root-mycelium buttresses & glowing filament veins clutching the basalt mound
  const buttressCount = 5;
  for (let i = 0; i < buttressCount; i += 1) {
    const a = (i / buttressCount) * Math.PI * 2 + seed * 0.43;
    const reach = stipeBaseR + 4.5 + hash2(i, seed, 71) * 3.5;
    const rx = bx + Math.cos(a) * reach;
    const rz = bz + Math.sin(a) * reach;
    const ry = Math.max(0, findSurfaceY(g, rx, rz, 14, 1));
    const midRx = bx + Math.cos(a + 0.12) * (reach * 0.55);
    const midRz = bz + Math.sin(a + 0.12) * (reach * 0.55);
    const midRy = Math.max(ry + 1, Math.round(by + 2.5));
    drawTube(
      g,
      [[bx + Math.cos(a) * 1.5, by + 4.8, bz + Math.sin(a) * 1.5], [midRx, midRy, midRz], [rx, Math.max(0, ry - 0.5), rz]],
      1.6,
      0.85,
      (vx, vy, vz, dx, dy, dz, r, t) => {
        const isVein = t > 0.28 && t < 0.85 && dy >= 0 && Math.abs(Math.sin(t * 14 + i)) > 0.55;
        if (isVein && hash3(vx, vy, vz, seed + 17) > 0.35) {
          return { color: glowPal[t > 0.55 ? 1 : 2], mat: 'emissive_rune' };
        }
        return { color: pick(stipePal, 0.15 + (1 - t) * 0.35), mat: 'endgrain' };
      },
      { steps: 14 }
    );
  }

  // Sculpted Voronoi honeycomb conical-ovoid giant morel cap with deeply recessed glowing pits
  const cellCount = Math.max(12, Math.round(capR * capH * 0.12));
  const cells = makeVoronoiCells(cellCount, capH, seed);
  const stepsY = Math.ceil(capH) + 1;

  for (let dy = 0; dy <= stepsY; dy += 1) {
    const v = clamp(dy / capH, 0, 1);
    // Authentic Morchella profile: wide rounded shoulder tapering smoothly to slightly blunt ovoid apex
    const profile = v < 0.14
      ? 0.72 + (v / 0.14) * 0.28
      : Math.pow(Math.max(0, 1 - Math.pow((v - 0.14) / 0.86, 1.58)), 0.56);
    const outerR = capR * profile;
    if (outerR < 0.8) continue;

    const ccx = topX + (v - 0.15) * capTiltX * 3.0;
    const ccz = topZ + (v - 0.15) * capTiltZ * 3.0;
    const vy = Math.round(capBaseY + dy);
    if (vy < 0 || vy >= g.dimY) continue;

    const maxR = Math.ceil(outerR + 2.2);
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      for (let dx = -maxR; dx <= maxR; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR + 1.8) continue;

        const theta = (Math.atan2(dz, dx) + Math.PI * 2) % (Math.PI * 2);
        // Compute F1 and F2 distances to Voronoi pit centers in normalized cylindrical metric
        let f1 = 999;
        let f2 = 999;
        for (let ci = 0; ci < cells.length; ci += 1) {
          let dt = Math.abs(theta - cells[ci][0]);
          if (dt > Math.PI) dt = Math.PI * 2 - dt;
          const dv = (v - cells[ci][1]) * 1.45;
          const arcT = dt * Math.max(0.45, profile) * 1.25;
          const d = Math.hypot(arcT, dv);
          if (d < f1) {
            f2 = f1;
            f1 = d;
          } else if (d < f2) {
            f2 = d;
          }
        }
        const edgeGap = f2 - f1;
        // Raised honeycomb ridge walls where f2 - f1 is small; recessed glowing pits where f1 is small
        const isRidge = edgeGap < 0.135 || v < 0.08 || v > 0.93;
        const pitDepth = isRidge ? 0 : clamp((0.18 - edgeGap * 0.4) * 10.5, 0.85, 2.2);
        const targetR = isRidge ? outerR + 0.52 - edgeGap * 1.15 : Math.max(1.2, outerR - pitDepth);

        if (dist > targetR) continue;
        // Keep interior shell solidly backed for 6-connected outer ridge tips (rawPruned === 0)
        if (dist < outerR - 5.2 && v > 0.06 && v < 0.92) continue;

        const vx = Math.round(ccx + dx);
        const vz = Math.round(ccz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;

        if (!isRidge && dist >= targetR - 2.1) {
          // Deeply recessed bioluminescent honeycomb pit core (2 voxels thick for LOD1 survival!)
          const coreHot = clamp(1 - f1 / 0.28, 0, 1);
          const glowIdx = coreHot > 0.56 ? 3 : coreHot > 0.30 ? 2 : 1;
          g.set(vx, vy, vz, glowPal[glowIdx], 'emissive_rune');
        } else if (isRidge && dist >= targetR - 2.35) {
          // Sculpted raised honeycomb wall ridge with solid inward backing (zero diagonal orphans)
          const rim = clamp((dist - (targetR - 2.35)) / 2.35, 0, 1);
          const ridgeTone = clamp(0.18 + rim * 0.56 + v * 0.24 + (hash3(vx, vy, vz, seed) - 0.5) * 0.12, 0, 0.99);
          const ridgeCol = pick(ridgePal, ridgeTone);
          const ridgeMat = rim > 0.55 ? 'timber' : 'endgrain';
          g.set(vx, vy, vz, ridgeCol, ridgeMat);
          // Cardinal step inward eliminates diagonal-only crest voxels on tilted caps
          if (dist > outerR - 0.4) {
            const ix = vx - (Math.abs(dx) >= Math.abs(dz) ? Math.sign(dx) : 0);
            const iz = vz - (Math.abs(dz) > Math.abs(dx) ? Math.sign(dz) : 0);
            if (g.inBounds(ix, vy, iz) && !g.isSolid(ix, vy, iz)) {
              g.set(ix, vy, iz, ridgeCol, ridgeMat);
            }
          }
        } else {
          // Solid inner backing behind glowing pit cell
          g.set(vx, vy, vz, glowPal[0], 'emissive_rune');
        }
      }
    }
  }
}

function addMiniMorelBud(g, ox, oz, h, r, isCyan, seed) {
  const by = Math.max(1, findSurfaceY(g, ox, oz, 12, 1));
  const glow = isCyan ? MOREL_GLOW_CYAN : MOREL_GLOW_AMBER;
  const ridge = isCyan ? MOREL_RIDGE_CYAN : MOREL_RIDGE_AMBER;
  const stipe = isCyan ? MOREL_STIPE_CYAN : MOREL_STIPE_AMBER;
  bridgeLine(g, [ox, Math.max(0, by - 1), oz], [ox, by + h, oz], () => ({ color: stipe[1], mat: 'endgrain' }));
  bridgeLine(g, [ox + 1, Math.max(0, by - 1), oz], [ox + 1, by + h - 1, oz], () => ({ color: stipe[0], mat: 'endgrain' }));

  const capBase = by + Math.round(h * 0.52);
  for (let dy = 0; dy <= Math.ceil(r * 1.9); dy += 1) {
    const f = dy / (r * 1.9);
    const cr = Math.max(0.7, r * Math.sin(clamp(f, 0.1, 0.98) * Math.PI * 0.85));
    const ir = Math.ceil(cr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dz * dz > cr * cr + 0.15) continue;
        const vx = Math.round(ox + dx);
        const vy = Math.round(capBase + dy);
        const vz = Math.round(oz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        const isPit = (dx + dy + dz + seed) % 2 === 0 && f > 0.18 && f < 0.84;
        g.set(vx, vy, vz, isPit ? glow[2] : ridge[2], isPit ? 'emissive_rune' : 'timber');
      }
    }
  }
}

export function buildGiantLanternMorelGrove(opts = {}) {
  const g = new VoxelCraftGrid(MOREL_DX, MOREL_DY, MOREL_DZ, {
    voxelSizeMeters: MOREL_VS,
    materialKeys: MOREL_MATS,
  });

  buildMorelBasaltMound(g);

  // 1. Hero tall central-back lantern morel (warm amber honeycomb pits, ~4.2m height!)
  addGiantMorel(g, {
    bx: MOREL_CX + 1, bz: MOREL_CZ - 6,
    topX: MOREL_CX - 3, topY: 81, topZ: MOREL_CZ - 2,
    stipeBaseR: 5.4, stipeMidR: 4.1, stipeTopR: 3.4,
    capR: 12.4, capH: 35, capTiltX: -0.35, capTiltZ: 0.25,
    isCyan: false, seed: 17,
  });

  // 2. Secondary left-front morel (cool bioluminescent cyan honeycomb pits!)
  addGiantMorel(g, {
    bx: MOREL_CX - 13, bz: MOREL_CZ + 8,
    topX: MOREL_CX - 17, topY: 59, topZ: MOREL_CZ + 13,
    stipeBaseR: 4.2, stipeMidR: 3.2, stipeTopR: 2.7,
    capR: 9.4, capH: 25, capTiltX: -0.45, capTiltZ: 0.35,
    isCyan: true, seed: 43,
  });

  // 3. Tertiary right-front morel (warm honey-amber honeycomb pits!)
  addGiantMorel(g, {
    bx: MOREL_CX + 14, bz: MOREL_CZ + 6,
    topX: MOREL_CX + 18, topY: 46, topZ: MOREL_CZ + 11,
    stipeBaseR: 3.5, stipeMidR: 2.7, stipeTopR: 2.2,
    capR: 7.8, capH: 19, capTiltX: 0.45, capTiltZ: 0.32,
    isCyan: false, seed: 79,
  });

  // 4. Mini lantern morel buds tucked into damp moss pockets for rich foreground depth
  addMiniMorelBud(g, MOREL_CX + 5, MOREL_CZ + 17, 7, 2.3, true, 13);
  addMiniMorelBud(g, MOREL_CX - 4, MOREL_CZ + 19, 5, 1.9, false, 29);
  addMiniMorelBud(g, MOREL_CX + 21, MOREL_CZ - 8, 8, 2.5, true, 53);
  addMiniMorelBud(g, MOREL_CX - 18, MOREL_CZ - 11, 6, 2.1, false, 67);

  return finalizeFloraGrid(MOREL_GROVE_ID, g, opts, 'underdark_mycelium_cavern');
}

// ============================================================================
// ASSET 2: flr_udk_hanging_spore_bell_tree (~4.2m x 3.8m x 4.8m, VS = 0.05)
// ============================================================================

export const SPORE_BELL_TREE_ID = 'flr_udk_hanging_spore_bell_tree';
const BELL_VS = 0.05; // 20 voxels = 1.0 m
const BELL_DX = 94;
const BELL_DY = 104;
const BELL_DZ = 88;
const BELL_CX = 47;
const BELL_CZ = 44;
const BELL_MATS = ['stone', 'soil', 'foliage', 'timber', 'endgrain', 'silk', 'emissive_rune'];

const BELL_BASALT = [0x1c1d28, 0x262838, 0x34374b, 0x454962];
const BELL_SOIL = [0x211b2a, 0x2d2438, 0x3a2e47];
const BELL_MOSS = [0x1a463d, 0x255e50, 0x347b66, 0x48987d, 0x5fb395];

const PLUM_BARK = [0x241933, 0x322248, 0x442f61, 0x583c7c, 0x6f4d98, 0x8661b0];
const GILL_LILAC = [0x58426e, 0x73588e, 0x9172ad, 0xb191cc];
const BELL_PETAL = [0x6e4398, 0x8a58b8, 0xa874d8, 0xc394ea];
const BELL_GLOW = [0xa44ce8, 0xc472ff, 0xdf9eff, 0xf6dbff];

function buildBellTreeBase(g) {
  for (let z = 6; z < BELL_DZ - 6; z += 1) {
    for (let x = 6; x < BELL_DX - 6; x += 1) {
      const nx = (x - BELL_CX) / 28;
      const nz = (z - BELL_CZ) / 25;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.3) * 0.13 + Math.cos(ang * 6 - 0.5) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const h = Math.max(1, Math.round(edge * 6.5 + Math.sin(x * 0.22 + z * 0.18) * 0.9 * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const moss = Math.sin(x * 0.18 - z * 0.16) * 0.5 + 0.5;
          if (moss > 0.32 && edge > 0.1) {
            g.set(x, y, z, pick(BELL_MOSS, 0.25 + edge * 0.45 + moss * 0.25), 'foliage');
          } else if (hash3(x, y, z, 311) > 0.46) {
            g.set(x, y, z, pick(BELL_SOIL, hash3(x, y, z, 313)), 'soil');
          } else {
            g.set(x, y, z, pick(BELL_BASALT, 0.3 + edge * 0.5), 'stone');
          }
        } else {
          g.set(x, y, z, pick(BELL_BASALT, clamp((y / 7) * 0.7 + hash3(x, y, z, 307) * 0.25, 0, 0.99)), 'stone');
        }
      }
    }
  }
}

function addHangingBellPod(g, ax, ay, az, dropLen, bellR, seed) {
  // Continuous 2-voxel-thick pendant stalk descending straight down from canopy underside rib
  const swayX = Math.sin(seed * 1.7) * 2.2;
  const swayZ = Math.cos(seed * 1.3) * 2.2;
  const pts = [
    [ax, ay + 2, az],
    [ax + swayX * 0.4, ay - dropLen * 0.45, az + swayZ * 0.4],
    [ax + swayX, ay - dropLen, az + swayZ],
  ];
  drawTube(
    g,
    pts,
    1.1,
    0.9,
    (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: t > 0.7 ? BELL_PETAL[0] : PLUM_BARK[3],
      mat: t > 0.7 ? 'silk' : 'timber',
    }),
    { steps: 14 }
  );

  // Flared scalloped tulip/lantern bell calyx with glowing lilac spore pearl inside
  const bx = Math.round(pts[2][0]);
  const by = Math.round(pts[2][1]);
  const bz = Math.round(pts[2][2]);
  const bellH = Math.max(5, Math.round(bellR * 2.1));

  for (let dy = 0; dy <= bellH; dy += 1) {
    const f = dy / bellH; // 0 = top stem collar, 1 = flared scalloped lower mouth
    const outerR = bellR * (0.42 + Math.pow(f, 0.72) * 0.72);
    const innerR = f > 0.35 ? Math.max(0.8, outerR - 1.55) : -1;
    const vy = by - dy;
    if (vy < 2) continue;
    const ir = Math.ceil(outerR + 0.8);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const lobe = f > 0.75 ? Math.cos(ang * 4 + seed) * 0.45 : 0;
        if (dist > outerR + lobe) continue;
        const vx = bx + dx;
        const vz = bz + dz;
        if (!g.inBounds(vx, vy, vz)) continue;

        if (dist < innerR && f > 0.45 && f < 0.96) {
          // Glowing lilac spore pearl core visible from 3/4 and below!
          if (dist < Math.max(1.25, bellR * 0.56)) {
            g.set(vx, vy, vz, BELL_GLOW[f > 0.72 ? 3 : 2], 'emissive_rune');
          }
          continue;
        }
        const petalTone = clamp(0.18 + f * 0.62 + (Math.cos(ang * 4 + seed) * 0.14), 0, 0.99);
        g.set(vx, vy, vz, f > 0.86 ? BELL_GLOW[1] : pick(BELL_PETAL, petalTone), f > 0.86 ? 'emissive_rune' : 'silk');
      }
    }
  }
  // Ensure luminous stamen tip drops 2 voxels below calyx mouth & stays 6-connected to top inside calyx
  for (let dy = Math.round(bellH * 0.35); dy <= bellH + 1; dy += 1) {
    const vy = by - dy;
    if (vy >= 2 && g.inBounds(bx, vy, bz)) {
      g.set(bx, vy, bz, dy >= bellH ? BELL_GLOW[3] : BELL_GLOW[2], 'emissive_rune');
    }
  }
}

export function buildHangingSporeBellTree(opts = {}) {
  const g = new VoxelCraftGrid(BELL_DX, BELL_DY, BELL_DZ, {
    voxelSizeMeters: BELL_VS,
    materialKeys: BELL_MATS,
  });

  buildBellTreeBase(g);

  // 1. Splayed twisted plum-indigo buttress roots clasping down to y = 0
  const rootCount = 6;
  for (let i = 0; i < rootCount; i += 1) {
    const a = (i / rootCount) * Math.PI * 2 + 0.25;
    const reach = 20 + (i % 2) * 5;
    drawTube(
      g,
      [
        [BELL_CX + Math.cos(a) * 3, 19, BELL_CZ + Math.sin(a) * 3],
        [BELL_CX + Math.cos(a + 0.16) * 10, 12, BELL_CZ + Math.sin(a + 0.16) * 10],
        [BELL_CX + Math.cos(a - 0.1) * (reach * 0.72), 5, BELL_CZ + Math.sin(a - 0.1) * (reach * 0.72)],
        [BELL_CX + Math.cos(a) * reach, 0, BELL_CZ + Math.sin(a) * reach],
      ],
      3.4,
      1.2,
      (vx, vy, vz, dx, dy, dz, r, t) => {
        if (dy > r * 0.36 && t > 0.2 && t < 0.85 && hash3(vx, vy, vz, 419 + i) > 0.38) {
          return { color: pick(BELL_MOSS, 0.35 + (1 - t) * 0.45), mat: 'foliage' };
        }
        return { color: pick(PLUM_BARK, 0.18 + (dy / Math.max(1, r)) * 0.32 + hash3(vx, vy, vz, 431) * 0.2), mat: 'timber' };
      },
      { steps: 24, fluteAmp: 0.45, fluteFreq: 5 }
    );
  }

  // 2. Dramatic arching twisted plum-indigo fungal bole rising to canopy vault (~4.8m tall!)
  const bolePts = [
    [BELL_CX - 2, 0, BELL_CZ - 1],
    [BELL_CX - 8, 22, BELL_CZ - 4],
    [BELL_CX - 2, 46, BELL_CZ + 3],
    [BELL_CX + 4, 68, BELL_CZ],
    [BELL_CX + 1, 82, BELL_CZ - 1],
  ];
  drawTube(
    g,
    bolePts,
    6.4,
    3.6,
    (vx, vy, vz, dx, dy, dz, r, t, cx, cz) => {
      const ang = Math.atan2(vz - cz, vx - cx);
      const twist = Math.sin(ang * 6 + vy * 0.22) * 0.5 + 0.5;
      // Velvety emerald-teal moss collar wrapping lower trunk waist (y = 8..22)
      if (vy >= 8 && vy <= 23) {
        const collarWave = Math.sin(ang * 5 + 0.7) * 2.4 + Math.cos(ang * 3) * 1.5;
        if (vy >= 10 + collarWave * 0.6 && vy <= 18 + collarWave) {
          return { color: pick(BELL_MOSS, 0.25 + twist * 0.55 + (vy - 10) / 16 * 0.2), mat: 'foliage' };
        }
      }
      return { color: pick(PLUM_BARK, 0.16 + twist * 0.56 + t * 0.2), mat: 'timber' };
    },
    { steps: 48, taperPow: 0.82, fluteAmp: 1.05, fluteFreq: 6, fluteTwist: 0.2 }
  );

  // Plush flared velvety moss collar skirt hugging lower bole waist
  for (let y = 11; y <= 17; y += 1) {
    const f = (y - 11) / 6;
    const collarR = 7.4 - f * 1.4;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ruffle = Math.sin(ang * 7 + y * 0.4) * 0.9;
        const d = Math.hypot(dx, dz);
        if (d >= 4.2 && d <= collarR + ruffle) {
          const vx = Math.round(BELL_CX - 5 + dx);
          const vz = Math.round(BELL_CZ - 2 + dz);
          if (g.inBounds(vx, y, vz)) {
            g.set(vx, y, vz, pick(BELL_MOSS, 0.25 + f * 0.5 + Math.sin(ang * 5) * 0.15), 'foliage');
          }
        }
      }
    }
  }

  // 3. Broad spreading scalloped umbrella canopy & radial arching ribs (~4.2m x 3.8m)
  const capX = BELL_CX + 1;
  const capBaseY = 67;
  const capZ = BELL_CZ;
  const capRX = 40;
  const capRZ = 37;
  const capH = 26;

  // Solid underside hub dome joining bole cleanly into canopy vault
  stampSphere(g, capX, capBaseY + 9, capZ, 7.2, (vx, vy, vz, dx, dy) => ({
    color: pick(GILL_LILAC, clamp(0.35 + (dy + 7) / 14 * 0.5, 0, 0.99)),
    mat: 'endgrain',
  }));

  for (let z = capZ - capRZ - 3; z <= capZ + capRZ + 3; z += 1) {
    for (let x = capX - capRX - 3; x <= capX + capRX + 3; x += 1) {
      const nx = (x - capX) / capRX;
      const nz = (z - capZ) / capRZ;
      const ang = Math.atan2(nz, nx);
      const scallop = 1.0 + Math.cos(ang * 9 + 0.4) * 0.08 + Math.sin(ang * 5 - 0.8) * 0.05;
      const rNorm = Math.hypot(nx, nz) / scallop;
      if (rNorm > 1.0) continue;

      const archDrop = Math.pow(rNorm, 1.48) * capH;
      const ribWave = Math.pow(Math.abs(Math.cos(ang * 4.5 + 0.2)), 1.6);
      const topY = Math.round(capBaseY + capH - archDrop + ribWave * 2.2 * (1 - rNorm * 0.3));
      const thick = rNorm < 0.28 ? 6 : rNorm < 0.72 ? 4 : 3;

      for (let d = 0; d < thick; d += 1) {
        const vy = topY - d;
        if (!g.inBounds(x, vy, z)) continue;
        if (d === 0) {
          // Crown cap skin: intentional luminous radial rib veins & concentric spore medallions
          const ribVein = ribWave > 0.90 && rNorm > 0.14 && rNorm < 0.92;
          const nodeRing = (Math.abs(rNorm - 0.44) < 0.045 || Math.abs(rNorm - 0.74) < 0.045) && ribWave > 0.55;
          const valleyPearl = Math.abs(Math.cos(ang * 4.5 + 0.2)) < 0.16 && Math.abs(rNorm - 0.62) < 0.055;
          if (ribVein || nodeRing || valleyPearl) {
            g.set(x, vy, z, BELL_GLOW[valleyPearl ? 3 : nodeRing ? 2 : 1], 'emissive_rune');
          } else {
            const pTone = clamp(0.16 + (1 - rNorm) * 0.50 + ribWave * 0.28, 0, 0.99);
            g.set(x, vy, z, pick(PLUM_BARK, pTone), 'timber');
          }
        } else if (d === thick - 1) {
          // Underside radial pleated lavender-lilac gills!
          const gillStripe = Math.sin(ang * 27) > 0 ? 0.25 : 0.68;
          g.set(x, vy, z, pick(GILL_LILAC, gillStripe + (1 - rNorm) * 0.22), 'endgrain');
        } else {
          g.set(x, vy, z, PLUM_BARK[2], 'timber');
        }
      }
      // Subtle glowing lilac rim beading along canopy scallop edge
      if (rNorm > 0.92 && Math.cos(ang * 9 + 0.4) > 0.28 && g.inBounds(x, topY - 1, z)) {
        g.set(x, topY - 1, z, BELL_GLOW[1], 'emissive_rune');
      }
    }
  }

  // 4. Nine sturdy radial arching canopy ribs bridging bole core to outer scallop rim + drooping bell-pods
  const bellSpecs = [
    { a: 0.15, rf: 0.84, drop: 20, r: 3.4 },
    { a: 0.86, rf: 0.72, drop: 24, r: 3.8 },
    { a: 1.56, rf: 0.82, drop: 17, r: 3.2 },
    { a: 2.24, rf: 0.78, drop: 23, r: 3.6 },
    { a: 2.94, rf: 0.86, drop: 18, r: 3.3 },
    { a: 3.66, rf: 0.74, drop: 22, r: 3.5 },
    { a: 4.38, rf: 0.84, drop: 19, r: 3.4 },
    { a: 5.08, rf: 0.70, drop: 25, r: 3.7 },
    { a: 5.76, rf: 0.82, drop: 16, r: 3.1 },
    // Inner ring higher glowing bells for layered cathedral depth
    { a: 0.50, rf: 0.48, drop: 14, r: 2.8 },
    { a: 2.60, rf: 0.46, drop: 15, r: 2.9 },
    { a: 4.72, rf: 0.48, drop: 13, r: 2.7 },
  ];

  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.15;
    const endX = capX + Math.cos(a) * (capRX * 0.90);
    const endZ = capZ + Math.sin(a) * (capRZ * 0.90);
    drawTube(
      g,
      [
        [capX + Math.cos(a) * 3, 68, capZ + Math.sin(a) * 3],
        [capX + Math.cos(a) * (capRX * 0.48), 80, capZ + Math.sin(a) * (capRZ * 0.48)],
        [endX, capBaseY + 2, endZ],
      ],
      2.2,
      1.3,
      (vx, vy, vz, dx, dy, dz, r, t) => ({
        color: pick(PLUM_BARK, 0.25 + (1 - t) * 0.4),
        mat: 'timber',
      }),
      { steps: 20 }
    );
  }

  for (let i = 0; i < bellSpecs.length; i += 1) {
    const b = bellSpecs[i];
    const ax = capX + Math.cos(b.a) * (capRX * b.rf);
    const az = capZ + Math.sin(b.a) * (capRZ * b.rf);
    const ay = capBaseY + capH - Math.pow(b.rf, 1.48) * capH - 1.5;
    addHangingBellPod(g, ax, ay, az, b.drop, b.r, 17 + i * 29);
  }

  // Secondary trunk-sprouting mini glowing bell shoot for charming asymmetrical scale
  drawTube(
    g,
    [[BELL_CX - 6, 36, BELL_CZ - 2], [BELL_CX - 15, 42, BELL_CZ + 5], [BELL_CX - 20, 41, BELL_CZ + 9]],
    2.1,
    1.1,
    () => ({ color: PLUM_BARK[3], mat: 'timber' }),
    { steps: 14 }
  );
  addHangingBellPod(g, BELL_CX - 20, 41, BELL_CZ + 9, 12, 2.7, 307);

  // Small velvet moss-ringed glowing basal spore buds at foot
  for (const [bx, bz, bh, br] of [[BELL_CX + 13, BELL_CZ + 12, 8, 2.2], [BELL_CX - 12, BELL_CZ + 13, 6, 1.8]]) {
    const by = Math.max(1, findSurfaceY(g, bx, bz, 12, 1));
    bridgeLine(g, [bx, by - 1, bz], [bx, by + bh, bz], () => ({ color: PLUM_BARK[4], mat: 'timber' }));
    bridgeLine(g, [bx + 1, by - 1, bz], [bx + 1, by + bh - 1, bz], () => ({ color: PLUM_BARK[3], mat: 'timber' }));
    stampSphere(g, bx, by + bh, bz, br, (vx, vy, vz, dx, dy) => ({
      color: dy <= 0 ? BELL_GLOW[2] : BELL_PETAL[2],
      mat: dy <= 0 ? 'emissive_rune' : 'silk',
    }));
  }

  return finalizeFloraGrid(SPORE_BELL_TREE_ID, g, opts, 'underdark_mycelium_cavern');
}

// ============================================================================
// ASSET 3: flr_udk_crystal_moss_fern_cluster (~2.8m x 2.6m x 2.0m, VS = 0.03125)
// ============================================================================

export const CRYSTAL_FERN_ID = 'flr_udk_crystal_moss_fern_cluster';
const FERN_VS = 0.03125; // 32 voxels = 1.0 m
const FERN_DX = 104;
const FERN_DY = 80;
const FERN_DZ = 98;
const FERN_CX = 52;
const FERN_CZ = 49;
const FERN_MATS = ['stone', 'soil', 'sand', 'foliage', 'timber', 'glass', 'emissive_rune'];

const CF_BASALT = [0x1c222d, 0x262f3d, 0x344052, 0x46546a, 0x586880];
const CF_SOIL = [0x1e222b, 0x282d38, 0x333a47];
const CF_SAND = [0x414d59, 0x4f5d6b, 0x5e6e7d];
const CF_MOSS = [0x17453e, 0x216155, 0x2e806e, 0x40a089, 0x58bf9f];
const CF_FERN_BODY = [0x17524f, 0x21706b, 0x2f9188, 0x42b2a4];
const CF_CRYSTAL_GLASS = [0x4de0d8, 0x7af0ea, 0xa8f8f4];
const CF_SPORE_GLOW = [0x28d6b8, 0x62f2dc, 0xb0fff0];
const CF_STEM = [0x1e383b, 0x2a4d50, 0x376468];

function buildCrackedBasaltOutcrop(g) {
  // Coherent subterranean moss, slate gravel drift & mineral-silt bed (zero salt-and-pepper confetti!)
  for (let z = 6; z < FERN_DZ - 6; z += 1) {
    for (let x = 6; x < FERN_DX - 6; x += 1) {
      const nx = (x - FERN_CX) / 41;
      const nz = (z - FERN_CZ) / 38;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.6) * 0.12 + Math.cos(ang * 5 - 0.3) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const h = Math.max(1, Math.round(edge * 5.0 + Math.sin(x * 0.20 - z * 0.16) * 1.0 * edge));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const mossWave = Math.sin(x * 0.14 + z * 0.16) * 0.5 + Math.cos(x * 0.09 - z * 0.13) * 0.35;
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 601);
          if (mossWave > -0.05 && edge > 0.08) {
            g.set(x, y, z, pick(CF_MOSS, 0.24 + edge * 0.44 + mossWave * 0.24), 'foliage');
          } else if (mossWave < -0.35 || patch > 0.62) {
            g.set(x, y, z, pick(CF_SAND, clamp(0.2 + patch * 0.6, 0, 0.99)), 'sand');
          } else {
            g.set(x, y, z, pick(CF_SOIL, clamp(0.25 + patch * 0.55, 0, 0.99)), 'soil');
          }
        } else {
          g.set(x, y, z, pick(CF_SOIL, hash2(Math.floor(x / 2), Math.floor(z / 2), 607)), 'soil');
        }
      }
    }
  }

  // Cracked angular hexagonal basalt columns separated by a luminous mineral fissure
  const cols = [
    { bx: FERN_CX - 6, bz: FERN_CZ - 5, r: 11.2, h: 25, tx: -0.14, tz: -0.12, seed: 11 },
    { bx: FERN_CX + 10, bz: FERN_CZ + 4, r: 9.2, h: 19, tx: 0.18, tz: 0.14, seed: 29 },
    { bx: FERN_CX - 15, bz: FERN_CZ + 10, r: 7.8, h: 15, tx: -0.22, tz: 0.18, seed: 47 },
    { bx: FERN_CX + 13, bz: FERN_CZ - 11, r: 8.2, h: 17, tx: 0.16, tz: -0.20, seed: 67 },
    { bx: FERN_CX - 1, bz: FERN_CZ + 15, r: 6.5, h: 11, tx: 0.04, tz: 0.22, seed: 83 },
  ];
  for (const col of cols) {
    for (let y = 0; y <= col.h; y += 1) {
      const cx = col.bx + y * col.tx;
      const cz = col.bz + y * col.tz;
      const ir = Math.ceil(col.r + 1.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const hex = Math.max(ax * 0.866 + az * 0.5, az);
          const jag = Math.sin(Math.atan2(dz, dx) * 3 + col.seed) * 0.5;
          if (hex > col.r + jag) continue;
          const vx = Math.round(cx + dx);
          const vz = Math.round(cz + dz);
          if (!g.inBounds(vx, y, vz)) continue;
          const isTop = y >= col.h - 1;
          if (isTop && hash2(Math.floor(vx / 2), Math.floor(vz / 2), col.seed) > 0.30) {
            g.set(vx, y, vz, pick(CF_MOSS, 0.36 + hash3(vx, y, vz, 619) * 0.52), 'foliage');
          } else {
            const bi = clamp(0.18 + (y / col.h) * 0.52 + (hex > col.r + jag - 1.3 ? 0.22 : 0), 0, 0.99);
            g.set(vx, y, vz, pick(CF_BASALT, bi), 'stone');
          }
        }
      }
    }
  }

  // Faceted translucent-teal crystal shards rising out of the cracked basalt mineral cleft
  const shards = [
    [[FERN_CX + 1, 4, FERN_CZ - 1], [FERN_CX + 3, 24, FERN_CZ - 3], [FERN_CX + 5, 42, FERN_CZ - 5], 2.7],
    [[FERN_CX - 1, 4, FERN_CZ + 3], [FERN_CX - 4, 19, FERN_CZ + 6], [FERN_CX - 7, 32, FERN_CZ + 9], 2.2],
    [[FERN_CX + 16, 3, FERN_CZ - 2], [FERN_CX + 20, 14, FERN_CZ - 3], [FERN_CX + 22, 23, FERN_CZ - 4], 1.9],
    [[FERN_CX - 18, 3, FERN_CZ + 1], [FERN_CX - 22, 13, FERN_CZ + 2], [FERN_CX - 25, 21, FERN_CZ + 2], 1.8],
  ];
  for (let i = 0; i < shards.length; i += 1) {
    const [p0, p1, p2, r0] = shards[i];
    drawTube(
      g,
      [p0, p1, p2],
      r0,
      0.7,
      (vx, vy, vz, dx, dy, dz, r, t) => {
        // Inner luminous core tucked strictly inside translucent crystal prism
        if (Math.hypot(dx, dz) < Math.max(0.65, r * 0.42) && t < 0.72) {
          return { color: CF_SPORE_GLOW[1], mat: 'emissive_rune' };
        }
        return { color: pick(CF_CRYSTAL_GLASS, clamp(0.15 + t * 0.75, 0, 0.99)), mat: 'glass' };
      },
      { steps: 22, taperPow: 1.05 }
    );
  }
}

function addCrystalFernCrown(g, fx, fy, fz, frondCount, maxLen, seed) {
  // Root anchor collar embedded solidly into host rock/moss
  for (let oy = -2; oy <= 2; oy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 2 && g.inBounds(fx + dx, fy + oy, fz + dz)) {
          g.set(fx + dx, fy + oy, fz + dz, CF_STEM[0], 'timber');
        }
      }
    }
  }

  for (let i = 0; i < frondCount; i += 1) {
    const ang = (i / frondCount) * Math.PI * 2 + seed * 0.47 + (hash2(i, seed, 701) - 0.5) * 0.24;
    const len = maxLen * (0.80 + hash2(i, seed, 709) * 0.26);
    const rise = len * (0.94 + hash2(i, seed, 719) * 0.22);
    const p0 = [fx, fy, fz];
    const p1 = [fx + Math.cos(ang) * len * 0.28, fy + rise * 0.78, fz + Math.sin(ang) * len * 0.28];
    const p2 = [fx + Math.cos(ang) * len * 0.72, fy + rise * 0.96, fz + Math.sin(ang) * len * 0.72];
    const p3 = [fx + Math.cos(ang) * len * 1.08, Math.max(4, fy + rise * 0.28), fz + Math.sin(ang) * len * 1.08];

    const steps = Math.max(26, Math.round(len * 1.3));
    const samples = [];
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const pt = evalCatmullRom([p0, p1, p2, p3], t);
      samples.push([pt[0], pt[1], pt[2], t]);
    }
    const px = -Math.sin(ang);
    const pz = Math.cos(ang);

    for (let s = 0; s < samples.length; s += 1) {
      const cur = samples[s];
      if (s > 0) {
        bridgeLine(g, samples[s - 1], cur, () => ({
          color: cur[3] < 0.35 ? CF_STEM[1] : cur[3] < 0.8 ? CF_FERN_BODY[2] : CF_CRYSTAL_GLASS[2],
          mat: cur[3] > 0.82 ? 'glass' : cur[3] < 0.25 ? 'timber' : 'foliage',
        }));
        // Double-thick mid-rachis stem so LOD1 preserves sweeping arches
        if (cur[3] < 0.7 && g.inBounds(Math.round(cur[0]), Math.round(cur[1] - 1), Math.round(cur[2]))) {
          bridgeLine(g, [cur[0], cur[1], cur[2]], [cur[0], cur[1] - 1, cur[2]], () => ({ color: CF_STEM[0], mat: 'timber' }));
        }
      }

      // Paired crystal-edged fern pinnae blades
      if (s >= 4 && cur[3] > 0.14 && s < samples.length - 1 && s % 2 === 0) {
        const t = cur[3];
        const env = Math.sin(Math.pow(clamp((t - 0.14) / 0.86, 0, 1), 0.76) * Math.PI);
        const bladeW = clamp(env * 5.2, 1.3, 5.4);
        const tiltY = t < 0.5 ? 0.45 : -0.18;
        for (const side of [-1, 1]) {
          const tip = [
            cur[0] + px * side * bladeW + Math.cos(ang) * 1.15,
            cur[1] + tiltY - bladeW * 0.12,
            cur[2] + pz * side * bladeW + Math.sin(ang) * 1.15,
          ];
          bridgeLine(g, cur, tip, (bx, by, bz, f) => {
            if (f > 0.62) {
              // Faceted translucent-teal crystal margin edge!
              return { color: pick(CF_CRYSTAL_GLASS, clamp(f - 0.2, 0, 0.99)), mat: 'glass' };
            }
            return { color: pick(CF_FERN_BODY, clamp(t * 0.55 + f * 0.42, 0, 0.99)), mat: 'foliage' };
          });
          // Thicken mid-blade body (6-connected back to cur) for lush readable fronds at LOD0 & LOD1
          if (bladeW > 2.4) {
            const mx = cur[0] + px * side * (bladeW * 0.45);
            const my = cur[1];
            const mz = cur[2] + pz * side * (bladeW * 0.45);
            bridgeLine(g, cur, [mx, my, mz], () => ({ color: CF_FERN_BODY[2], mat: 'foliage' }));
          }
        }
      }
    }
    // Glowing diamond crystal apex tip
    const end = samples[samples.length - 1];
    stampSphere(g, end[0], end[1], end[2], 1.1, () => ({ color: CF_CRYSTAL_GLASS[2], mat: 'glass' }));
  }

  // Two coiled young fiddlehead croziers at crown heart
  for (let c = 0; c < 2; c += 1) {
    const a = seed * 0.9 + c * 2.5;
    const h = 12 + c * 3;
    const pts = [];
    for (let k = 0; k <= 8; k += 1) {
      const f = k / 8;
      pts.push([fx + Math.cos(a) * f * 3.0, fy + f * h, fz + Math.sin(a) * f * 3.0]);
    }
    for (let k = 1; k < pts.length; k += 1) {
      bridgeLine(g, pts[k - 1], pts[k], () => ({ color: CF_FERN_BODY[3], mat: 'foliage' }));
    }
    const top = pts[pts.length - 1];
    const spiral = [
      top,
      [top[0], top[1] + 1.5, top[2]],
      [top[0] + Math.cos(a) * 2.0, top[1] + 2.5, top[2] + Math.sin(a) * 2.0],
      [top[0] + Math.cos(a) * 2.8, top[1] + 0.5, top[2] + Math.sin(a) * 2.8],
      [top[0] + Math.cos(a) * 1.1, top[1] - 0.8, top[2] + Math.sin(a) * 1.1],
    ];
    for (let k = 1; k < spiral.length; k += 1) {
      bridgeLine(g, spiral[k - 1], spiral[k], () => ({ color: CF_CRYSTAL_GLASS[1], mat: 'glass' }));
    }
  }
}

function addTinySporeCap(g, ox, oz, stemH, capR, seed) {
  const by = Math.max(1, findSurfaceY(g, ox, oz, 26, 2));
  const lx = Math.sin(seed) * 1.6;
  const lz = Math.cos(seed) * 1.6;
  const top = [ox + lx, by + stemH, oz + lz];
  bridgeLine(g, [ox, Math.max(0, by - 1), oz], top, () => ({ color: CF_SAND[2], mat: 'sand' }));
  bridgeLine(g, [ox + 1, Math.max(0, by - 1), oz], [top[0] + 0.6, top[1] - 1, top[2]], () => ({ color: CF_SAND[1], mat: 'sand' }));

  const cx = Math.round(top[0]);
  const cy = Math.round(top[1]);
  const cz = Math.round(top[2]);
  const capH = Math.max(2.2, capR * 0.78);
  const ir = Math.ceil(capR + 0.5);
  for (let dy = -1; dy <= Math.ceil(capH); dy += 1) {
    const ny = dy / capH;
    const dr = dy < 0 ? capR * 0.86 : capR * Math.sqrt(Math.max(0, 1 - ny * ny * 0.9));
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > dr) continue;
        const vx = cx + dx;
        const vy = cy + dy;
        const vz = cz + dz;
        if (!g.inBounds(vx, vy, vz)) continue;
        if (dy <= 0) {
          g.set(vx, vy, vz, CF_SPORE_GLOW[dy < 0 ? 2 : 1], 'emissive_rune');
        } else {
          g.set(vx, vy, vz, pick(CF_CRYSTAL_GLASS, clamp(ny * 0.75 + 0.1, 0, 0.99)), 'glass');
        }
      }
    }
  }
}

export function buildCrystalMossFernCluster(opts = {}) {
  const g = new VoxelCraftGrid(FERN_DX, FERN_DY, FERN_DZ, {
    voxelSizeMeters: FERN_VS,
    materialKeys: FERN_MATS,
  });

  buildCrackedBasaltOutcrop(g);

  // Hero arching crystal-edged fern crowns planted into basalt moss ledges (~2.8m x 2.6m x 2.0m!)
  addCrystalFernCrown(g, FERN_CX - 5, Math.max(12, findSurfaceY(g, FERN_CX - 5, FERN_CZ - 4, 28, 19)), FERN_CZ - 4, 9, 36.5, 19);
  addCrystalFernCrown(g, FERN_CX + 11, Math.max(10, findSurfaceY(g, FERN_CX + 11, FERN_CZ + 4, 24, 15)), FERN_CZ + 4, 7, 29.0, 41);
  addCrystalFernCrown(g, FERN_CX - 15, Math.max(8, findSurfaceY(g, FERN_CX - 15, FERN_CZ + 9, 20, 11)), FERN_CZ + 9, 6, 24.0, 67);

  // Tiny glowing spore caps tucked around damp basalt pockets & foreground moss
  addTinySporeCap(g, FERN_CX + 2, FERN_CZ + 21, 9.5, 3.4, 1.1);
  addTinySporeCap(g, FERN_CX + 9, FERN_CZ + 24, 6.5, 2.6, 2.4);
  addTinySporeCap(g, FERN_CX - 23, FERN_CZ + 13, 8.0, 2.9, 3.7);
  addTinySporeCap(g, FERN_CX + 21, FERN_CZ - 11, 8.5, 3.0, 5.1);
  addTinySporeCap(g, FERN_CX - 4, FERN_CZ - 23, 7.2, 2.7, 0.4);
  addTinySporeCap(g, FERN_CX + 19, FERN_CZ + 15, 6.0, 2.4, 4.3);

  return finalizeFloraGrid(CRYSTAL_FERN_ID, g, opts, 'underdark_mycelium_cavern');
}
