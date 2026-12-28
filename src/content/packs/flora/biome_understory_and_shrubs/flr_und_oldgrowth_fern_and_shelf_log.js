/**
 * @file src/content/packs/flora/biome_understory_and_shrubs/flr_und_oldgrowth_fern_and_shelf_log.js
 * Sub-biome understory ground cluster (`flr_und_oldgrowth_fern_and_shelf_log`):
 * Fallen moss-draped ancient nurse-log hollowed at one end (~3.2m x 1.8m x 1.4m),
 * bursting with gracefully arching emerald woodland sword-ferns, curled fiddleheads,
 * and layered amber shelf-fungi brackets (for `ancient_dense_pinewood`).
 * Zero Three.js imports, zero non-canonical materials, grounded cleanly at y = 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'flr_und_oldgrowth_fern_and_shelf_log';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.03125; // 32 voxels = 1.0 m
const DIM_X = 114;
const DIM_Y = 54;
const DIM_Z = 72;
const CX = 57;
const CZ = 36;

const CANONICAL_MATS = ['timber', 'endgrain', 'foliage', 'soil', 'sand', 'stone'];

// Deeply furrowed old-growth cedar/pine bark tones
const BARK_TONES = [0x2c1f16, 0x39281c, 0x473324, 0x563e2c, 0x664b35, 0x4c3c31];
const ROTTED_CAVITY = [0x1c140e, 0x261b13, 0x312318];
const ENDGRAIN_RINGS = [0x7c5b3e, 0x936e4c, 0xaa835c, 0x61462e];

// Amber & cinnamon layered shelf-fungi bracket palette
const SHELF_UPPER = [0x7a3418, 0x98461d, 0xb85f23, 0xd47d2a, 0xe49d3a];
const SHELF_RIM = [0xe8bd66, 0xdcb05c, 0xc99c4a];
const SHELF_PORE = [0xccb68c, 0xbaa379, 0xa89168];

// Woodland emerald sword-fern & cushion moss palette
const FERN_DEEP = [0x1b3c1c, 0x244d23, 0x2e5e2a];
const FERN_MID = [0x397031, 0x478238, 0x569540];
const FERN_LIT = [0x68a848, 0x7cb852, 0x90c65e, 0xa2d16b];
const MOSS_TONES = [0x2c4b22, 0x3a5f2a, 0x497433, 0x59893d, 0x6c9c48];

const SOIL_TONES = [0x322519, 0x403020, 0x4e3b27, 0x5c472f];
const DUFF_SAND = [0x8b6b46, 0x9c7b53, 0x795b3a, 0xad8a60];
const STONE_TONES = [0x585d56, 0x686e66, 0x787e75, 0x898f85];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 23) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCatmullRom(pts, t) {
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
  return [0, 1, 2].map((k) =>
    0.5 * (
      2 * p1[k] +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3
    )
  );
}

function bridgeLine(g, p0, p1, sampleFn) {
  let x = Math.round(p0[0]);
  let y = Math.round(p0[1]);
  let z = Math.round(p0[2]);
  const tx = Math.round(p1[0]);
  const ty = Math.round(p1[1]);
  const tz = Math.round(p1[2]);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(tx) || !Number.isFinite(ty) || !Number.isFinite(tz)) {
    return;
  }
  const s0 = sampleFn(x, y, z);
  if (g.inBounds(x, y, z)) g.set(x, y, z, s0.color, s0.mat);
  while (x !== tx || y !== ty || z !== tz) {
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const dz = Math.abs(tz - z);
    if (dx >= dy && dx >= dz) x += Math.sign(tx - x);
    else if (dy >= dz) y += Math.sign(ty - y);
    else z += Math.sign(tz - z);
    if (g.inBounds(x, y, z)) {
      const s = sampleFn(x, y, z);
      g.set(x, y, z, s.color, s.mat);
    }
  }
}

function logCenterAtT(t) {
  const pts = [
    [13, 10.5, CZ - 6],
    [34, 9.6, CZ - 2],
    [60, 10.2, CZ + 3],
    [84, 9.8, CZ + 1],
    [99, 9.2, CZ - 2],
  ];
  return evalCatmullRom(pts, t);
}

function logRadiusAtT(t) {
  // Subtle root flare at -X end, broad sturdy body, slight taper toward hollow +X end
  const flare = t < 0.16 ? Math.pow((0.16 - t) / 0.16, 1.8) * 3.8 : 0;
  return 9.2 - t * 1.4 + flare + Math.sin(t * Math.PI * 3.0) * 0.45;
}

function buildForestDuffBed(g) {
  // Elongated organic pine-duff & moss humus bed beneath the nurse log (solid y = 0..1 minimum)
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const nx = (x - CX) / 48;
      const nz = (z - (CZ + 1)) / 24;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.4) * 0.11 + Math.cos(ang * 5 - 0.8) * 0.08;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      const mound = Math.sin(x * 0.18 + z * 0.11) * 0.8 + Math.cos(z * 0.24 - x * 0.09) * 0.5;
      const h = Math.max(0, Math.round(edge * 3.8 + mound * edge * 0.9));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const flow = Math.sin(x * 0.14 + z * 0.11) * 0.4 + Math.cos(z * 0.18 - x * 0.09) * 0.35 + (hash3(x, y, z, 211) - 0.5) * 0.18;
          const fine = hash3(x, y, z, 211);
          if (flow > 0.08) {
            const mi = clamp(Math.floor((0.28 + edge * 0.42 + flow * 0.35) * MOSS_TONES.length), 0, MOSS_TONES.length - 1);
            g.set(x, y, z, MOSS_TONES[mi], 'foliage');
          } else if (flow > -0.26) {
            const si = clamp(Math.floor((0.3 + fine * 0.7) * DUFF_SAND.length), 0, DUFF_SAND.length - 1);
            g.set(x, y, z, DUFF_SAND[si], 'sand');
          } else {
            const di = clamp(Math.floor(fine * SOIL_TONES.length), 0, SOIL_TONES.length - 1);
            g.set(x, y, z, SOIL_TONES[di], 'soil');
          }
        } else {
          g.set(x, y, z, SOIL_TONES[Math.floor(hash3(x, y, z, 43) * SOIL_TONES.length)], 'soil');
        }
      }
    }
  }

  // Mossy limestone woodland cobbles tucked into duff flanks
  const cobbles = [
    [CX - 31, 2.2, CZ + 15, 5.2, 3.2, 4.4],
    [CX + 22, 2.0, CZ + 16, 4.6, 2.8, 3.8],
    [CX - 12, 2.0, CZ - 16, 4.4, 2.6, 3.6],
    [CX + 34, 2.1, CZ - 13, 3.8, 2.4, 3.2],
    [CX + 4, 2.0, CZ + 19, 3.2, 2.0, 2.8],
  ];
  for (let i = 0; i < cobbles.length; i += 1) {
    const [rx, ry, rz, sx, sy, sz] = cobbles[i];
    for (let dy = -Math.ceil(sy); dy <= Math.ceil(sy); dy += 1) {
      for (let dz = -Math.ceil(sz); dz <= Math.ceil(sz); dz += 1) {
        for (let dx = -Math.ceil(sx); dx <= Math.ceil(sx); dx += 1) {
          const d = (dx / sx) ** 2 + (dy / sy) ** 2 + (dz / sz) ** 2;
          const j = (hash3(rx + dx, ry + dy, rz + dz, 307 + i) - 0.5) * 0.24;
          if (d + j <= 1.0) {
            const x = Math.round(rx + dx);
            const y = Math.max(0, Math.round(ry + dy));
            const z = Math.round(rz + dz);
            if (!g.inBounds(x, y, z)) continue;
            if (dy > sy * 0.42 && hash3(x, y, z, 353) > 0.36) {
              g.set(x, y, z, MOSS_TONES[dy > sy * 0.65 ? 3 : 2], 'foliage');
            } else {
              const ti = clamp(Math.floor(((dy + sy) / (sy * 2)) * STONE_TONES.length), 0, STONE_TONES.length - 1);
              g.set(x, y, z, STONE_TONES[ti], 'stone');
            }
          }
        }
      }
    }
  }
}

function buildHollowNurseLog(g) {
  const steps = 112;
  const spine = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const c = logCenterAtT(t);
    const r = logRadiusAtT(t);
    spine.push([c[0], c[1], c[2], r, t]);
  }

  for (let i = 0; i <= steps; i += 1) {
    const [cx, cy, cz, baseR, t] = spine[i];
    const hollowDepth = t > 0.58 ? clamp((t - 0.58) / 0.42, 0, 1) : 0;
    const outerMax = Math.ceil(baseR + 2.5);
    const isCrossSection = t > 0.96 || t < 0.03;

    // Taper broken jagged rim on the hollow +X end
    for (let dy = -outerMax; dy <= outerMax; dy += 1) {
      for (let dz = -outerMax; dz <= outerMax; dz += 1) {
        const theta = Math.atan2(dy, dz);
        const rad = Math.hypot(dy, dz);
        const jaggedEnd = t > 0.88 ? Math.sin(theta * 3 + 0.7) * 0.05 + Math.cos(theta * 5) * 0.04 : 0;
        if (t > 0.95 + jaggedEnd) continue;

        // Deep twisted bark furrows
        const furrow = Math.sin(theta * 11.0 + t * 14.0) * 0.72 + Math.cos(theta * 7.0 - t * 8.0) * 0.45;
        const knots = Math.sin(theta * 3.0 + t * 9.0) > 0.92 && t > 0.25 && t < 0.7 ? 1.1 : 0;
        const outerR = baseR + furrow + knots;

        // Hollowed core cavity starting around t = 0.58 and opening wide at +X mouth
        const innerR = hollowDepth > 0
          ? (baseR - 2.35) * Math.pow(hollowDepth, 0.55) + Math.sin(theta * 5 + t * 7) * 0.42
          : -1;
        // Also carve slight underside entrance lip on +X mouth so hollowness reads crisply
        const isCavity = hollowDepth > 0.06 && rad < innerR && !(dy < -baseR * 0.62 && t < 0.86);

        if (rad > outerR) continue;
        const x = Math.round(cx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);
        if (!g.inBounds(x, y, z) || y < 0) continue;

        if (isCavity) {
          g.clear(x, y, z);
          continue;
        }

        const isNearHollowWall = hollowDepth > 0 && rad < innerR + 1.35;
        const isRingFace = isCrossSection || (t > 0.90 + jaggedEnd && rad < outerR - 0.8);

        if (isNearHollowWall && !isRingFace) {
          const ci = clamp(Math.floor(hash3(x, y, z, 421) * ROTTED_CAVITY.length), 0, ROTTED_CAVITY.length - 1);
          g.set(x, y, z, ROTTED_CAVITY[ci], 'endgrain');
        } else if (isRingFace && rad < outerR - 0.9) {
          const ring = Math.floor(rad * 1.15) % ENDGRAIN_RINGS.length;
          g.set(x, y, z, ENDGRAIN_RINGS[ring], 'endgrain');
        } else if (rad > outerR - 1.55 || y === 0) {
          // Outer bark shell: deep furrow valleys vs warmer ridge crests
          const mossChance = dy / baseR;
          const mossNoise = Math.sin(x * 0.22 + z * 0.19) * 0.45 + Math.cos(x * 0.13 - z * 0.29) * 0.35;
          const mossDrape = mossChance > 0.30 - mossNoise * 0.36 && t > 0.08 && t < 0.90;
          if (mossDrape && (dy > 0.5 || mossNoise > 0.18)) {
            const mNorm = clamp(0.32 + mossChance * 0.45 + (hash3(x, y, z, 509) - 0.5) * 0.28, 0, 0.99);
            g.set(x, y, z, MOSS_TONES[Math.floor(mNorm * MOSS_TONES.length)], 'foliage');
          } else {
            const bScore = clamp(0.45 + furrow * 0.32 + (dy / baseR) * 0.18 + (hash3(x, y, z, 521) - 0.5) * 0.16, 0, 0.99);
            g.set(x, y, z, BARK_TONES[Math.floor(bScore * BARK_TONES.length)], 'timber');
          }
        } else {
          // Inner solid heartwood
          const ring = Math.floor(rad * 0.9) % ENDGRAIN_RINGS.length;
          g.set(x, y, z, ENDGRAIN_RINGS[ring], 'endgrain');
        }
      }
    }

    // Thick cushion-moss lip spilling cleanly down flanks along the middle crest
    if (t > 0.12 && t < 0.86 && i % 2 === 0) {
      for (const side of [-1, 1]) {
        const spill = Math.sin(t * 17 + side * 2.1) * 0.5 + 0.5;
        if (spill > 0.42) {
          const dropLen = 2 + Math.round(spill * 5.2);
          for (let d = 0; d <= dropLen; d += 1) {
            const mx = Math.round(cx);
            const my = Math.round(cy + baseR * 0.72 - d * 0.85);
            const mz = Math.round(cz + side * (baseR * 0.68 + d * 0.42));
            if (g.inBounds(mx, my, mz)) {
              const mi = clamp(Math.floor((0.75 - d / Math.max(1, dropLen) * 0.5) * MOSS_TONES.length), 0, MOSS_TONES.length - 1);
              g.set(mx, my, mz, MOSS_TONES[mi], 'foliage');
              if (g.inBounds(mx, my, mz - side)) {
                g.set(mx, my, mz - side, MOSS_TONES[Math.max(0, mi - 1)], 'foliage');
              }
            }
          }
        }
      }
    }
  }

  // Splayed broken root buttresses flaring off the -X end deeply into the humus bed
  const rootDirs = [
    [-11, -1, -10, 2.9],
    [-12, -1, 0, 3.1],
    [-10, -1, 10, 2.8],
    [-6, -1, -12, 2.4],
  ];
  for (let ri = 0; ri < rootDirs.length; ri += 1) {
    const [dx, , dz, r0] = rootDirs[ri];
    const start = logCenterAtT(0.05);
    const pts = [
      [start[0] + 3, start[1] - 2.0, start[2]],
      [start[0] + dx * 0.42, 4.8, start[2] + dz * 0.45],
      [start[0] + dx * 0.80, 1.8, start[2] + dz * 0.80],
      [start[0] + dx, 0.2, start[2] + dz],
    ];
    for (let s = 0; s <= 24; s += 1) {
      const t = s / 24;
      const p = evalCatmullRom(pts, t);
      const r = r0 * (1 - t * 0.42);
      const ir = Math.ceil(r);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            if (ox * ox + oy * oy + oz * oz <= r * r + 0.25) {
              const vx = Math.round(p[0] + ox);
              const vy = Math.max(0, Math.round(p[1] + oy));
              const vz = Math.round(p[2] + oz);
              if (g.inBounds(vx, vy, vz)) {
                const isTop = oy > r * 0.35 && hash3(vx, vy, vz, 613 + ri) > 0.42;
                g.set(
                  vx,
                  vy,
                  vz,
                  isTop ? MOSS_TONES[2] : BARK_TONES[Math.floor(hash3(vx, vy, vz, 619) * BARK_TONES.length)],
                  isTop ? 'foliage' : 'timber'
                );
              }
            }
          }
        }
      }
    }
    // Small humus collar around each root tip so it embeds smoothly into forest floor
    const rx = Math.round(start[0] + dx);
    const rz = Math.round(start[2] + dz);
    for (let ox = -2; ox <= 2; ox += 1) {
      for (let oz = -2; oz <= 2; oz += 1) {
        if (ox * ox + oz * oz <= 5 && g.inBounds(rx + ox, 0, rz + oz)) {
          g.set(rx + ox, 0, rz + oz, SOIL_TONES[1], 'soil');
        }
      }
    }
  }

  // Hollow mouth reinforcement: ensure cavity opening at +X reads crisp and dark
  const endC = logCenterAtT(0.96);
  for (let x = Math.round(endC[0]) - 20; x <= Math.round(endC[0]) + 4; x += 1) {
    const t = clamp((x - 13) / 86, 0, 1);
    const c = logCenterAtT(t);
    const radLim = 4.6 + (t - 0.72) * 5.2;
    if (radLim < 1.5) continue;
    for (let dy = -Math.ceil(radLim); dy <= Math.ceil(radLim); dy += 1) {
      for (let dz = -Math.ceil(radLim); dz <= Math.ceil(radLim); dz += 1) {
        if (dy * dy + dz * dz <= radLim * radLim) {
          const gy = Math.round(c[1] + dy);
          const gz = Math.round(c[2] + dz);
          if (gy >= 3 && g.inBounds(x, gy, gz)) {
            if (x <= Math.round(endC[0]) - 18) {
              g.set(x, gy, gz, ROTTED_CAVITY[0], 'endgrain');
            } else {
              g.clear(x, gy, gz);
            }
          }
        }
      }
    }
  }

  // Broken side stub branch sticking up near t = 0.28 for silhouette asymmetry
  const stubOrigin = logCenterAtT(0.28);
  const stubPts = [
    [stubOrigin[0], stubOrigin[1] + 5, stubOrigin[2] - 3],
    [stubOrigin[0] - 2, stubOrigin[1] + 11, stubOrigin[2] - 7],
    [stubOrigin[0] - 3.5, stubOrigin[1] + 15.5, stubOrigin[2] - 10],
  ];
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const p = evalCatmullRom(stubPts, t);
    const r = 2.4 - t * 0.9;
    const ir = Math.ceil(r);
    for (let ox = -ir; ox <= ir; ox += 1) {
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= r * r + 0.2) {
            const isTip = t > 0.92;
            g.set(
              Math.round(p[0] + ox),
              Math.round(p[1] + oy),
              Math.round(p[2] + oz),
              isTip ? ENDGRAIN_RINGS[1] : BARK_TONES[Math.floor(hash3(s, ox, oz, 733) * 4)],
              isTip ? 'endgrain' : 'timber'
            );
          }
        }
      }
    }
  }
}

// Crisp semicircular layered shelf-fungus bracket fan (amber / cinnamon / cream pores)
function addShelfBracket(g, ax, ay, az, outSignZ, width, reach, seed) {
  const wMax = Math.max(3, Math.round(width));
  const rMax = Math.max(3, Math.round(reach));
  // Solid bark collar so bracket is firmly 6-connected to log side
  for (let ox = -Math.floor(wMax * 0.65); ox <= Math.floor(wMax * 0.65); ox += 1) {
    for (let oz = -2; oz <= 1; oz += 1) {
      const vx = Math.round(ax + ox);
      const vz = Math.round(az + oz * outSignZ);
      if (g.inBounds(vx, Math.round(ay), vz)) {
        g.set(vx, Math.round(ay), vz, SHELF_UPPER[0], 'timber');
      }
    }
  }

  for (let dz = 0; dz <= rMax; dz += 1) {
    const fz = dz / rMax;
    for (let dx = -wMax; dx <= wMax; dx += 1) {
      const fx = dx / wMax;
      const ang = Math.atan2(fx, Math.max(0.05, fz));
      const ruffle = 1.0 + Math.sin(ang * 5.0 + seed) * 0.12 + Math.cos(ang * 9.0 - seed * 0.7) * 0.06;
      const radial = Math.hypot(fx * 0.96, fz);
      if (radial > ruffle) continue;

      const waveY = Math.round(Math.sin(ang * 6.0 + seed) * 0.45 * fz);
      const thick = radial > 0.78 ? 1 : 2;
      const band = clamp(Math.floor(radial * SHELF_UPPER.length), 0, SHELF_UPPER.length - 1);
      const vx = Math.round(ax + dx);
      const vz = Math.round(az + dz * outSignZ);
      for (let t = 0; t < thick; t += 1) {
        const vy = Math.round(ay + waveY + (t === 0 ? 0 : -1));
        if (!g.inBounds(vx, vy, vz)) continue;
        if (t === 1) {
          g.set(vx, vy, vz, SHELF_PORE[Math.floor(radial * SHELF_PORE.length) % SHELF_PORE.length], 'sand');
        } else if (radial > 0.80 * ruffle) {
          g.set(vx, vy, vz, SHELF_RIM[Math.floor(hash3(vx, vy, vz, seed) * SHELF_RIM.length)], 'endgrain');
        } else {
          g.set(vx, vy, vz, SHELF_UPPER[band], 'endgrain');
        }
      }
    }
  }
}

function addShelfCluster(g, t, outSignZ, tiers, seed) {
  const c = logCenterAtT(t);
  const r = logRadiusAtT(t);
  for (let i = 0; i < tiers.length; i += 1) {
    const [dxOff, dyOff, w, reach] = tiers[i];
    const ax = c[0] + dxOff;
    const ay = c[1] + dyOff;
    const az = c[2] + outSignZ * (Math.sqrt(Math.max(4, r * r - dyOff * dyOff)) - 0.8);
    addShelfBracket(g, ax, ay, az, outSignZ, w, reach, seed + i * 19);
  }
}

// Arching woodland sword-fern with paired feathery serrated pinnae & curled fiddlehead croziers
function addSwordFernCrown(g, fx, fy, fz, frondCount, maxLen, seed) {
  // Root collar firmly bedded into host moss/soil
  for (let ox = -1; ox <= 1; ox += 1) {
    for (let oz = -1; oz <= 1; oz += 1) {
      for (let oy = -2; oy <= 1; oy += 1) {
        if (Math.abs(ox) + Math.abs(oz) <= 1 && g.inBounds(fx + ox, fy + oy, fz + oz)) {
          g.set(fx + ox, fy + oy, fz + oz, FERN_DEEP[0], 'foliage');
        }
      }
    }
  }

  for (let i = 0; i < frondCount; i += 1) {
    const ang = (i / frondCount) * Math.PI * 2 + seed * 0.61 + (hash2(i, seed, 83) - 0.5) * 0.28;
    const len = maxLen * (0.76 + hash2(i, seed, 97) * 0.34);
    const rise = len * (0.78 + hash2(i, seed, 109) * 0.20);
    const p0 = [fx, fy, fz];
    const p1 = [fx + Math.cos(ang) * len * 0.28, fy + rise * 0.68, fz + Math.sin(ang) * len * 0.28];
    const p2 = [fx + Math.cos(ang) * len * 0.72, fy + rise * 0.90, fz + Math.sin(ang) * len * 0.72];
    const p3 = [fx + Math.cos(ang) * len * 1.12, Math.max(2, fy + rise * 0.36), fz + Math.sin(ang) * len * 1.12];

    const steps = Math.max(22, Math.round(len * 1.5));
    const samples = [];
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const pt = evalCatmullRom([p0, p1, p2, p3], t);
      samples.push([pt[0], pt[1], pt[2], t]);
    }

    const px = -Math.sin(ang);
    const pz = Math.cos(ang);

    // Draw continuous 6-connected central rachis stem
    for (let s = 0; s < samples.length; s += 1) {
      const cur = samples[s];
      const stemCol = (x, y, z) => ({
        color: cur[3] < 0.3 ? FERN_DEEP[1] : cur[3] < 0.7 ? FERN_MID[1] : FERN_LIT[1],
        mat: 'foliage',
      });
      if (s > 0) {
        bridgeLine(g, samples[s - 1], cur, stemCol);
      } else {
        g.set(cur[0], cur[1], cur[2], FERN_DEEP[1], 'foliage');
      }

      // Paired tapering sword-fern pinnae blades (alternate cadence for crisp toothed silhouette)
      if (s >= 4 && cur[3] > 0.14 && s < samples.length - 1 && s % 2 === 0) {
        const t = cur[3];
        const env = Math.sin(Math.pow(clamp((t - 0.14) / 0.86, 0, 1), 0.78) * Math.PI);
        const bladeW = clamp(env * 4.2, 0.9, 4.3);
        const tiltY = t < 0.5 ? 0.35 : -0.15;
        for (const side of [-1, 1]) {
          // Slight forward sweep along the frond tangent like real Polystichum sword-ferns
          const tip = [
            cur[0] + px * side * bladeW + Math.cos(ang) * 0.95,
            cur[1] + tiltY - bladeW * 0.12,
            cur[2] + pz * side * bladeW + Math.sin(ang) * 0.95,
          ];
          const pinnaCol = (x, y, z) => {
            const dist = Math.hypot(x - cur[0], z - cur[2]) / Math.max(1, bladeW);
            const shade = t * 0.58 + dist * 0.42;
            const col = shade < 0.35
              ? FERN_DEEP[2]
              : shade < 0.68
                ? FERN_MID[clamp(Math.floor((shade - 0.35) / 0.33 * 3), 0, 2)]
                : FERN_LIT[clamp(Math.floor((shade - 0.68) / 0.32 * 4), 0, 3)];
            return { color: col, mat: 'foliage' };
          };
          bridgeLine(g, cur, tip, pinnaCol);
          // Thicken mid-frond pinna base for bold readable silhouette at LOD0 & LOD1
          if (bladeW > 2.2) {
            const midBase = [
              cur[0] + px * side * (bladeW * 0.48),
              cur[1],
              cur[2] + pz * side * (bladeW * 0.48),
            ];
            g.set(midBase[0], midBase[1], midBase[2], t > 0.55 ? FERN_MID[2] : FERN_MID[0], 'foliage');
          }
        }
      }
    }
  }

  // Two coiled young fiddlehead croziers unfurling at the crown heart
  for (let c = 0; c < 2; c += 1) {
    const a = seed * 1.1 + c * 2.4;
    const h = 7 + c * 2;
    const stalkPts = [];
    for (let k = 0; k <= 8; k += 1) {
      const f = k / 8;
      stalkPts.push([
        fx + Math.cos(a) * f * 2.2,
        fy + f * h,
        fz + Math.sin(a) * f * 2.2,
      ]);
    }
    for (let k = 1; k < stalkPts.length; k += 1) {
      bridgeLine(g, stalkPts[k - 1], stalkPts[k], () => ({ color: FERN_LIT[2], mat: 'foliage' }));
    }
    const top = stalkPts[stalkPts.length - 1];
    const spiral = [
      [top[0], top[1] + 1, top[2]],
      [top[0] + Math.cos(a) * 1.5, top[1] + 2, top[2] + Math.sin(a) * 1.5],
      [top[0] + Math.cos(a) * 2.2, top[1] + 0.5, top[2] + Math.sin(a) * 2.2],
      [top[0] + Math.cos(a) * 1.0, top[1] - 0.5, top[2] + Math.sin(a) * 1.0],
    ];
    for (let k = 1; k < spiral.length; k += 1) {
      bridgeLine(g, spiral[k - 1], spiral[k], () => ({ color: FERN_LIT[3], mat: 'foliage' }));
    }
  }
}

export function build(opts = {}) {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATS,
  });

  buildForestDuffBed(g);
  buildHollowNurseLog(g);

  // Layered amber shelf-fungi brackets flanking shaded +Z and -Z log sides (bold tiered fans)
  addShelfCluster(g, 0.32, 1, [
    [-2.5, -0.8, 7.6, 6.4],
    [3.8, 2.2, 6.0, 5.0],
    [-5.0, 3.6, 4.8, 4.0],
    [0.5, 4.8, 3.8, 3.2],
  ], 17);
  addShelfCluster(g, 0.62, 1, [
    [0, -1.2, 7.2, 6.0],
    [4.6, 1.8, 5.4, 4.6],
    [-3.8, 2.6, 4.6, 3.8],
  ], 41);
  addShelfCluster(g, 0.48, -1, [
    [0, -0.2, 7.0, 5.8],
    [-4.8, 2.6, 5.2, 4.4],
    [4.2, 2.8, 4.4, 3.8],
  ], 67);
  addShelfCluster(g, 0.80, -1, [
    [1.0, 0.6, 5.2, 4.4],
    [-2.8, 2.6, 4.2, 3.6],
  ], 89);

  // Soft cushion-moss mounds crowning log saddle so fern crowns emerge organically (no bare flat bar)
  for (const [tt, rx, ry, rz] of [[0.20, 6.5, 3.2, 5.2], [0.45, 8.2, 3.6, 6.0], [0.74, 6.0, 2.8, 4.8]]) {
    const mc = logCenterAtT(tt);
    g.ellipsoid(mc[0], mc[1] + logRadiusAtT(tt) - 0.6, mc[2], rx, ry, rz, (x, y, z) => MOSS_TONES[clamp(Math.floor((0.25 + hash3(x, y, z, 777) * 0.7) * MOSS_TONES.length), 0, MOSS_TONES.length - 1)], 'foliage');
  }

  // Hero arching sword-fern crowns embedded lower in mossy cushions with varied dynamic heights
  const cMid = logCenterAtT(0.45);
  addSwordFernCrown(g, Math.round(cMid[0]), Math.round(cMid[1] + 6.8), Math.round(cMid[2]), 10, 25.5, 13);

  const cWest = logCenterAtT(0.19);
  addSwordFernCrown(g, Math.round(cWest[0] + 1), Math.round(cWest[1] + 7.2), Math.round(cWest[2] + 2), 8, 20.5, 29);

  const cEast = logCenterAtT(0.75);
  addSwordFernCrown(g, Math.round(cEast[0] - 2), Math.round(cEast[1] + 6.0), Math.round(cEast[2] - 1), 7, 16.5, 47);

  // Ground-rooted understory sword-fern tufts nestling tightly beside the nurse log
  addSwordFernCrown(g, CX - 26, 2, CZ + 11, 7, 19.0, 61);
  addSwordFernCrown(g, CX + 14, 2, CZ + 13, 6, 17.5, 79);
  addSwordFernCrown(g, CX + 3, 2, CZ - 12, 6, 18.0, 97);

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'ancient_dense_pinewood',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Old-Growth Fern and Shelf Log',
  nameZh: '古林朽木菌蕨丛',
  category: 'flora',
  subGroup: 'ancient_dense_pinewood',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
