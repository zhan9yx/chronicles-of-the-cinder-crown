/**
 * @file src/content/packs/flora/underdark_and_karst_flora/underdarkFloraB.js
 * Remaining two museum-grade subterranean flora clusters for `pack_underdark_and_karst_flora`:
 *   4. `flr_karst_salt_coral_fan_bush` (~2.8m x 2.6m x 2.4m, VS = 0.03125)
 *   5. `flr_udk_luminous_shelf_arch_trunk` (~4.6m x 2.4m x 2.6m, VS = 0.05)
 *
 * Zero Three.js imports, zero fluid placeholders, zero non-canonical materials,
 * grounded cleanly at y = 0 with rawPruned === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  bridgeLine,
  clamp,
  drawTube,
  evalCatmullRom,
  finalizeFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  pick,
  stampSphere,
} from './underdarkFloraA.js';

// ============================================================================
// ASSET 4: flr_karst_salt_coral_fan_bush (~2.8m x 2.6m x 2.4m, VS = 0.03125)
// ============================================================================

export const SALT_CORAL_ID = 'flr_karst_salt_coral_fan_bush';
const CORAL_VS = 0.03125; // 32 voxels = 1.0 m
const CORAL_DX = 98;
const CORAL_DY = 84;
const CORAL_DZ = 92;
const CORAL_CX = 49;
const CORAL_CZ = 46;
const CORAL_MATS = ['ashlar', 'glaze', 'stone', 'plaster', 'sand', 'soil', 'emissive_rune'];

const KARST_STONE = [0x444c57, 0x565f6b, 0x6a737f, 0x7e8792];
const KARST_SOIL = [0x47433e, 0x58534c, 0x696259];
const TRAVERTINE = [0x9f917b, 0xb5a68e, 0xcabca4, 0xdccfba];
const SALT_SAND = [0xc9c5ba, 0xd9d5ca, 0xe8e4da];
const PEARL_PLASTER = [0xd4cfc5, 0xe2ddd4, 0xeee9e0];
// Pearlescent aqua mineral shimmer glaze (capped <= 0xf0 per channel for clean highlights)
const AQUA_GLAZE = [0x60bdb8, 0x82d6d1, 0xa8e6e2, 0xcbeae7, 0xe4e9e6];
const KARST_GLOW = [0x38c8c0, 0x74ece4, 0xbcf7f2];

function buildTravertineBase(g) {
  // Dry stepped rimstone karst mineral mound with coherent concentric mineral strata (ZERO static water!)
  for (let z = 6; z < CORAL_DZ - 6; z += 1) {
    for (let x = 6; x < CORAL_DX - 6; x += 1) {
      const nx = (x - CORAL_CX) / 39;
      const nz = (z - CORAL_CZ) / 36;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.4) * 0.12 + Math.cos(ang * 7 - 0.6) * 0.06;
      const d2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (d2 > 0.96) continue;
      const edge = clamp(1.0 - d2 / 0.96, 0, 1);
      // Smooth terraced rimstone steps mimicking calcified mineral pools (dry solid rock)
      const stepPhase = edge * 13.5 + Math.sin(x * 0.13 + z * 0.11) * 0.7;
      const terrace = Math.floor(stepPhase / 2.7) * 2.7;
      const h = Math.max(1, Math.round(terrace + edge * 2.4));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const rimCrest = (stepPhase % 2.7) > 1.85;
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 809);
          if (rimCrest) {
            g.set(x, y, z, pick(AQUA_GLAZE, 0.36 + edge * 0.38 + patch * 0.18), 'glaze');
          } else if (edge < 0.14) {
            g.set(x, y, z, pick(KARST_SOIL, 0.3 + patch * 0.4), 'soil');
          } else if (patch > 0.52) {
            g.set(x, y, z, pick(SALT_SAND, 0.25 + edge * 0.45 + patch * 0.2), 'sand');
          } else {
            g.set(x, y, z, pick(TRAVERTINE, clamp(0.28 + edge * 0.56 + patch * 0.14, 0, 0.99)), 'ashlar');
          }
        } else if (y <= 2 && edge < 0.30) {
          g.set(x, y, z, pick(KARST_STONE, clamp(y * 0.32 + hash2(Math.floor(x / 2), Math.floor(z / 2), 811) * 0.28, 0, 0.99)), 'stone');
        } else {
          const band = (y % 3 === 0 ? 0.34 : 0.68) + hash2(Math.floor(x / 2), Math.floor(z / 2), 821) * 0.16;
          g.set(x, y, z, pick(TRAVERTINE, clamp(band, 0, 0.99)), 'ashlar');
        }
      }
    }
  }

  // Central fluted karst stalagmite root spire anchoring coral branches & shelf-fans
  for (let y = 0; y <= 32; y += 1) {
    const f = y / 32;
    const baseR = 11.8 * (1 - f * 0.54) + Math.sin(f * Math.PI * 3) * 0.9;
    const ir = Math.ceil(baseR + 2.2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flute = Math.cos(ang * 9 + f * 1.4) * 1.5;
        const d = Math.hypot(dx, dz);
        if (d > baseR + flute) continue;
        const vx = CORAL_CX + dx;
        const vz = CORAL_CZ + dz;
        if (!g.inBounds(vx, y, vz)) continue;
        const isCrest = d > baseR + flute - 1.4;
        if (isCrest && f > 0.28 && Math.cos(ang * 9 + f * 1.4) > 0.45) {
          g.set(vx, y, vz, pick(AQUA_GLAZE, clamp(0.25 + f * 0.65, 0, 0.99)), 'glaze');
        } else if (y % 5 === 0 && isCrest) {
          g.set(vx, y, vz, pick(PEARL_PLASTER, f), 'plaster');
        } else {
          g.set(vx, y, vz, pick(TRAVERTINE, clamp(0.24 + f * 0.60 + (hash2(Math.floor(vx / 2), Math.floor(vz / 2), 829) - 0.5) * 0.12, 0, 0.99)), 'ashlar');
        }
      }
    }
  }
}

function addFlutedTravertineFan(g, baseY, angCenter, spanAng, reach, lift, seed) {
  const stepsR = Math.max(24, Math.round(reach * 2.4));
  const stepsA = Math.max(30, Math.round(spanAng * reach * 2.6));
  const prevRing = [];

  for (let ri = 0; ri <= stepsR; ri += 1) {
    const f = ri / stepsR;
    const rad = 3.5 + f * reach;
    const cupY = Math.pow(f, 1.12) * lift;
    const curRing = [];
    for (let ai = 0; ai <= stepsA; ai += 1) {
      const af = ai / stepsA - 0.5;
      const a = angCenter + af * spanAng;
      const scallop = 1.0 + Math.cos(af * Math.PI * 6 + seed) * 0.10;
      const cr = rad * scallop;
      const vx = Math.round(CORAL_CX + Math.cos(a) * cr);
      const vz = Math.round(CORAL_CZ + Math.sin(a) * cr);
      const fluteWave = Math.cos(af * Math.PI * 10 + seed) * 0.9 * f;
      const vy = Math.round(baseY + cupY + fluteWave);
      curRing.push([vx, vy, vz]);
      if (!g.inBounds(vx, vy, vz)) continue;

      const sampleFn = (px, py, pz, isRim, isUnder) => {
        if (isRim) {
          return { color: pick(AQUA_GLAZE, clamp(0.18 + Math.abs(Math.cos(af * 8)) * 0.62, 0, 0.99)), mat: 'glaze' };
        }
        if (isUnder) {
          const glowPocket = f > 0.42 && f < 0.62 && Math.abs(Math.cos(af * Math.PI * 10 + seed)) < 0.18;
          if (glowPocket) return { color: KARST_GLOW[1], mat: 'emissive_rune' };
          return { color: pick(TRAVERTINE, clamp(0.15 + f * 0.42, 0, 0.99)), mat: 'ashlar' };
        }
        const isRing = ri % 5 === 0;
        return isRing
          ? { color: pick(PEARL_PLASTER, f), mat: 'plaster' }
          : { color: pick(TRAVERTINE, clamp(0.36 + f * 0.54, 0, 0.99)), mat: 'ashlar' };
      };

      const isRim = f > 0.85;
      if (ri > 0 && prevRing[ai]) {
        // Strict 6-connected radial bridge prevents ANY detached glaze rim voxels (rawPruned === 0)
        bridgeLine(g, prevRing[ai], [vx, vy, vz], (px, py, pz) => sampleFn(px, py, pz, isRim, false));
        bridgeLine(g, [prevRing[ai][0], prevRing[ai][1] - 1, prevRing[ai][2]], [vx, vy - 1, vz], (px, py, pz) => sampleFn(px, py, pz, isRim, true));
      } else {
        const sTop = sampleFn(vx, vy, vz, isRim, false);
        g.set(vx, vy, vz, sTop.color, sTop.mat);
        if (g.inBounds(vx, vy - 1, vz)) {
          const sBot = sampleFn(vx, vy - 1, vz, isRim, true);
          g.set(vx, vy - 1, vz, sBot.color, sBot.mat);
        }
      }
      if (f < 0.42 && g.inBounds(vx, vy - 2, vz)) {
        g.set(vx, vy - 2, vz, pick(TRAVERTINE, 0.2), 'ashlar');
      }
    }
    for (let ai = 0; ai < curRing.length; ai += 1) prevRing[ai] = curRing[ai];
  }

  // Solid fluted collar connecting fan root straight into stalagmite spire
  bridgeLine(
    g,
    [CORAL_CX, Math.max(1, baseY - 1), CORAL_CZ],
    [CORAL_CX + Math.cos(angCenter) * 7, baseY + 1, CORAL_CZ + Math.sin(angCenter) * 7],
    () => ({ color: TRAVERTINE[2], mat: 'ashlar' })
  );
}

function addCoralBranch(g, startPt, dirAng, elev, len, r0, depth, seed) {
  const horiz = len * Math.cos(elev);
  const rise = len * Math.sin(elev);
  const curl = Math.sin(seed * 1.37) * 0.32;
  const p1 = [
    startPt[0] + Math.cos(dirAng + curl) * horiz * 0.42,
    startPt[1] + rise * 0.58,
    startPt[2] + Math.sin(dirAng + curl) * horiz * 0.42,
  ];
  const p2 = [
    startPt[0] + Math.cos(dirAng) * horiz,
    Math.min(CORAL_DY - 4, startPt[1] + rise),
    startPt[2] + Math.sin(dirAng) * horiz,
  ];

  drawTube(
    g,
    [startPt, p1, p2],
    r0,
    Math.max(0.85, r0 * 0.58),
    (vx, vy, vz, dx, dy, dz, r, t) => {
      if (depth >= 2 && t > 0.45) {
        return { color: pick(AQUA_GLAZE, clamp(0.08 + t * 0.55, 0, 0.99)), mat: 'glaze' };
      }
      if (depth === 1 && t > 0.55) {
        return { color: pick(AQUA_GLAZE, 0.45 + t * 0.4), mat: 'glaze' };
      }
      if (t > 0.32 || depth >= 1) {
        return { color: pick(PEARL_PLASTER, clamp(0.2 + t * 0.65, 0, 0.99)), mat: 'plaster' };
      }
      return { color: pick(TRAVERTINE, clamp(0.45 + t * 0.4, 0, 0.99)), mat: 'ashlar' };
    },
    { steps: Math.max(12, Math.round(len * 0.9)), taperPow: 0.95 }
  );

  if (depth >= 2) {
    // Faceted pearlescent aqua coral nub tip with delicate glow bead on outermost tips
    stampSphere(g, p2[0], p2[1], p2[2], Math.max(1.2, r0 * 0.72), (vx, vy, vz, dx, dy) => ({
      color: dy > 0.2 && hash2(Math.round(p2[0]), Math.round(p2[2]), seed) > 0.45 ? KARST_GLOW[1] : AQUA_GLAZE[1],
      mat: dy > 0.2 && hash2(Math.round(p2[0]), Math.round(p2[2]), seed) > 0.45 ? 'emissive_rune' : 'glaze',
    }));
    return;
  }

  // Dichotomous branching coral fork!
  const spread = depth === 0 ? 0.58 : 0.48;
  const forkA = dirAng - spread + (hash2(depth, seed, 907) - 0.5) * 0.16;
  const forkB = dirAng + spread + (hash2(depth, seed, 919) - 0.5) * 0.16;
  addCoralBranch(g, p2, forkA, elev + 0.18, len * 0.72, Math.max(1.15, r0 * 0.68), depth + 1, seed + 17);
  addCoralBranch(g, p2, forkB, elev + 0.08, len * 0.68, Math.max(1.1, r0 * 0.65), depth + 1, seed + 37);
  if (depth === 0) {
    // Graceful upright central antler leader for lush 3D crown volume (~2.4m peak)
    addCoralBranch(g, p1, dirAng + curl * 0.6, elev + 0.36, len * 0.78, Math.max(1.25, r0 * 0.68), depth + 1, seed + 61);
  }
}

export function buildKarstSaltCoralFanBush(opts = {}) {
  const g = new VoxelCraftGrid(CORAL_DX, CORAL_DY, CORAL_DZ, {
    voxelSizeMeters: CORAL_VS,
    materialKeys: CORAL_MATS,
  });

  buildTravertineBase(g);

  // Fluted travertine shelf-fans radiating in staggered calcareous tiers around the base
  addFlutedTravertineFan(g, 9, 0.25, 1.42, 24, 6.8, 1.1);
  addFlutedTravertineFan(g, 11, 2.05, 1.50, 26, 7.6, 2.7);
  addFlutedTravertineFan(g, 10, 4.10, 1.42, 23, 6.6, 4.3);
  // Upper delicate saucer-fan tier
  addFlutedTravertineFan(g, 19, 1.15, 1.32, 18, 5.6, 5.9);
  addFlutedTravertineFan(g, 20, 3.25, 1.32, 17, 5.2, 7.3);
  addFlutedTravertineFan(g, 18, 5.30, 1.36, 19, 5.8, 8.9);

  // Seven graceful pearlescent branching cave-coral antler boughs arching outward to ~2.8m x 2.6m x 2.4m
  const mainBoughs = [
    { a: 0.12, elev: 0.62, len: 24, r: 2.8, h: 20 },
    { a: 1.05, elev: 0.72, len: 23, r: 2.7, h: 22 },
    { a: 2.02, elev: 0.58, len: 24, r: 2.8, h: 19 },
    { a: 3.00, elev: 0.66, len: 25, r: 2.9, h: 21 },
    { a: 3.98, elev: 0.64, len: 23, r: 2.7, h: 20 },
    { a: 4.96, elev: 0.74, len: 22, r: 2.6, h: 23 },
    { a: 5.78, elev: 1.04, len: 24, r: 2.8, h: 27 },
  ];
  for (let i = 0; i < mainBoughs.length; i += 1) {
    const b = mainBoughs[i];
    const startPt = [
      CORAL_CX + Math.cos(b.a) * 3.5,
      b.h,
      CORAL_CZ + Math.sin(b.a) * 3.5,
    ];
    addCoralBranch(g, startPt, b.a, b.elev, b.len, b.r, 0, 11 + i * 23);
  }

  // Subtle glowing mineral salt-bud clusters perched cleanly on lower travertine terrace pockets
  const saltBuds = [
    [CORAL_CX + 18, CORAL_CZ + 14],
    [CORAL_CX - 19, CORAL_CZ + 12],
    [CORAL_CX - 14, CORAL_CZ - 18],
    [CORAL_CX + 16, CORAL_CZ - 16],
  ];
  for (let i = 0; i < saltBuds.length; i += 1) {
    const [bx, bz] = saltBuds[i];
    const by = Math.max(1, findSurfaceY(g, bx, bz, 18, 2));
    addCoralBranch(g, [bx, by, bz], i * 1.55 + 0.4, 1.05, 11, 1.55, 1, 211 + i * 19);
  }

  return finalizeFloraGrid(SALT_CORAL_ID, g, opts, 'deepwell_salt_karst_darkriver');
}

// ============================================================================
// ASSET 5: flr_udk_luminous_shelf_arch_trunk (~4.6m x 2.4m x 2.6m, VS = 0.05)
// ============================================================================

export const SHELF_ARCH_ID = 'flr_udk_luminous_shelf_arch_trunk';
const ARCH_VS = 0.05; // 20 voxels = 1.0 m
const ARCH_DX = 98;
const ARCH_DY = 62;
const ARCH_DZ = 66;
const ARCH_CX = 49;
const ARCH_CZ = 33;
const ARCH_MATS = ['timber', 'endgrain', 'stone', 'soil', 'foliage', 'sand', 'emissive_rune'];

const PET_BASALT = [0x1c212c, 0x262c3b, 0x333b4d, 0x434d63];
const PET_SOIL = [0x1d1c24, 0x282630, 0x34313e];
const PET_BARK = [0x241d28, 0x322838, 0x43354a, 0x56465e, 0x6b5873];
const PET_ENDGRAIN = [0x50453c, 0x695a4f, 0x847264, 0x9e8b7a];
const PET_MOSS = [0x184239, 0x225c4e, 0x307865, 0x42967f, 0x57b398];
const MYC_SHEATH = [0x88a29e, 0xa2bdb8, 0xbcd6d1];
const SHELF_CAP = [0x16383b, 0x1e4d50, 0x286769, 0x368382];
const SHELF_GLOW = [0x10a88e, 0x24d4b2, 0x5cf0d0, 0xa2fbe6];

function archCenterAtT(t) {
  // Dramatic sweeping arched bridge trunk across X (~4.6m span) with graceful S-curve in Z
  const pts = [
    [14, 7.5, ARCH_CZ - 5.5],
    [28, 22.8, ARCH_CZ + 1.5],
    [49, 31.2, ARCH_CZ + 4.8],
    [70, 22.4, ARCH_CZ - 1.5],
    [84, 8.2, ARCH_CZ - 4.0],
  ];
  return evalCatmullRom(pts, t);
}

function archRadiusAtT(t) {
  const flareL = t < 0.16 ? Math.pow((0.16 - t) / 0.16, 1.6) * 3.8 : 0;
  const flareR = t > 0.84 ? Math.pow((t - 0.84) / 0.16, 1.5) * 1.9 : 0;
  return 8.0 - Math.sin(t * Math.PI) * 0.9 + flareL + flareR;
}

function buildArchAbutmentMounds(g) {
  // Twin wet-basalt subterranean mounds framing a wide-open natural archway tunnel (NO flat connecting plank!)
  const mounds = [
    { mx: 18, mz: ARCH_CZ - 3.5, rx: 14.5, rz: 22.5, h: 10.5 },
    { mx: 80, mz: ARCH_CZ - 2.5, rx: 13.5, rz: 21.5, h: 9.8 },
  ];
  for (let m = 0; m < mounds.length; m += 1) {
    const md = mounds[m];
    for (let z = 3; z < ARCH_DZ - 3; z += 1) {
      for (let x = 2; x < ARCH_DX - 2; x += 1) {
        const nx = (x - md.mx) / md.rx;
        const nz = (z - md.mz) / md.rz;
        const ang = Math.atan2(nz, nx);
        const lobe = 1.0 + Math.sin(ang * 3 + m * 1.4) * 0.14 + Math.cos(ang * 5) * 0.07;
        const d2 = (nx * nx + nz * nz) / (lobe * lobe);
        if (d2 > 0.96) continue;
        const edge = clamp(1.0 - d2 / 0.96, 0, 1);
        const h = Math.max(1, Math.round(Math.pow(edge, 0.78) * md.h + Math.sin(x * 0.22 + z * 0.18) * 0.95 * edge));
        for (let y = 0; y <= h; y += 1) {
          if (y === h) {
            const mossWave = Math.sin(x * 0.16 + z * 0.19) * 0.5 + 0.5;
            if (mossWave > 0.42 && edge > 0.12) {
              g.set(x, y, z, pick(PET_MOSS, 0.25 + edge * 0.45 + mossWave * 0.22), 'foliage');
            } else if (hash2(Math.floor(x / 2), Math.floor(z / 2), 1009 + m) > 0.46) {
              g.set(x, y, z, pick(PET_BASALT, 0.35 + edge * 0.45), 'stone');
            } else {
              g.set(x, y, z, pick(PET_SOIL, hash2(Math.floor(x / 2), Math.floor(z / 2), 1013)), 'soil');
            }
          } else {
            g.set(x, y, z, pick(PET_BASALT, clamp((y / md.h) * 0.65 + hash2(Math.floor(x / 2), Math.floor(z / 2), 1019) * 0.22, 0, 0.99)), 'stone');
          }
        }
      }
    }
  }
}

function buildPetrifiedArchTrunk(g) {
  const steps = 96;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const c = archCenterAtT(t);
    const baseR = archRadiusAtT(t);
    const ir = Math.ceil(baseR + 2.2);
    const isEndFace = t < 0.03 || t > 0.96;

    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const theta = Math.atan2(dy, dz);
        const rad = Math.hypot(dy, dz);
        const furrow = Math.sin(theta * 9.0 + t * 12.0) * 0.78 + Math.cos(theta * 6.0 - t * 7.0) * 0.48;
        const outerR = baseR + furrow;
        if (rad > outerR) continue;
        // Jagged mineralized fracture tip at +X end
        const jag = t > 0.92 ? Math.sin(theta * 4 + 0.5) * 0.04 : 0;
        if (t > 0.965 + jag) continue;

        const vx = Math.round(c[0]);
        const vy = Math.round(c[1] + dy);
        const vz = Math.round(c[2] + dz);
        if (!g.inBounds(vx, vy, vz) || vy < 0) continue;

        if (isEndFace && rad < outerR - 0.9) {
          // Concentric mineralized heartwood rings with subtle glowing vein crack!
          const ring = Math.floor(rad * 1.1) % PET_ENDGRAIN.length;
          const isCrack = Math.abs(dy + Math.sin(dz * 0.6) * 0.8) < 0.75 && rad < outerR - 2.2;
          g.set(vx, vy, vz, isCrack ? SHELF_GLOW[2] : PET_ENDGRAIN[ring], isCrack ? 'emissive_rune' : 'endgrain');
        } else if (rad > outerR - 1.6) {
          // Show rich dark plum-charcoal bark ridges poking boldly through sculpted dorsal moss pads!
          const mossNoise = Math.sin(vx * 0.21 + vz * 0.17) * 0.45 + Math.cos(vx * 0.13 - vz * 0.24) * 0.35;
          const isRidge = furrow > 0.22;
          const mossTop = !isRidge && dy > baseR * 0.52 - mossNoise * 2.0 && t > 0.12 && t < 0.88;
          if (mossTop && dy > 2.0) {
            g.set(vx, vy, vz, pick(PET_MOSS, clamp(0.28 + (dy / baseR) * 0.48 + mossNoise * 0.2, 0, 0.99)), 'foliage');
          } else {
            const bScore = clamp(0.28 + furrow * 0.42 + (dy / baseR) * 0.24 + (hash3(vx, vy, vz, 1103) - 0.5) * 0.12, 0, 0.99);
            g.set(vx, vy, vz, pick(PET_BARK, bScore), 'timber');
          }
        } else {
          g.set(vx, vy, vz, pick(PET_ENDGRAIN, (Math.floor(rad) % 4) / 4), 'endgrain');
        }
      }
    }
  }

  // Broad splayed petrified root buttresses clawing out along Z into both wet basalt mounds (~2.4m wide!)
  const rootSets = [
    { t: 0.05, dir: -1, reach: 9.5, angles: [-1.1, -0.45, 0.45, 1.1] },
    { t: 0.95, dir: 1, reach: 8.5, angles: [-1.05, -0.35, 0.45, 1.05] },
  ];
  for (const rs of rootSets) {
    const start = archCenterAtT(rs.t);
    for (let i = 0; i < rs.angles.length; i += 1) {
      const a = rs.angles[i];
      const dx = rs.dir * (rs.reach * Math.cos(a * 0.72));
      const dz = Math.sin(a) * 19.5;
      drawTube(
        g,
        [
          [start[0], start[1] + 1, start[2]],
          [start[0] + dx * 0.52, 6.5, start[2] + dz * 0.55],
          [start[0] + dx, 0, start[2] + dz],
        ],
        2.7,
        1.15,
        (vx, vy, vz, lx, ly, lz, r, t) => {
          if (ly > r * 0.45 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), 1129 + i) > 0.48) {
            return { color: pick(PET_MOSS, 0.35 + (1 - t) * 0.42), mat: 'foliage' };
          }
          return { color: pick(PET_BARK, 0.22 + (1 - t) * 0.38), mat: 'timber' };
        },
        { steps: 20 }
      );
    }
  }
}

function addGlowShelfBracket(g, t, dyOff, outSignZ, width, reach, seed) {
  const c = archCenterAtT(t);
  const r = archRadiusAtT(t);
  const ax = c[0];
  const ay = Math.round(c[1] + dyOff);
  const az = c[2] + outSignZ * (Math.sqrt(Math.max(4, r * r - dyOff * dyOff)) - 1.4);
  const wMax = Math.max(4, Math.round(width));
  const rMax = Math.max(4, Math.round(reach));

  // Solid collar deeply seated into trunk flank for guaranteed 6-connectivity
  for (let ox = -Math.floor(wMax * 0.58); ox <= Math.floor(wMax * 0.58); ox += 1) {
    for (let oz = -3; oz <= 1; oz += 1) {
      const vx = Math.round(ax + ox);
      const vz = Math.round(az + oz * outSignZ);
      if (g.inBounds(vx, ay, vz) && g.inBounds(vx, ay - 1, vz)) {
        g.set(vx, ay, vz, SHELF_CAP[0], 'endgrain');
        g.set(vx, ay - 1, vz, SHELF_GLOW[0], 'emissive_rune');
      }
    }
  }

  for (let dz = 0; dz <= rMax; dz += 1) {
    const fz = dz / rMax;
    for (let dx = -wMax; dx <= wMax; dx += 1) {
      const fx = dx / wMax;
      const ang = Math.atan2(fx, Math.max(0.06, fz));
      const ruffle = 1.0 + Math.sin(ang * 5.0 + seed) * 0.13 + Math.cos(ang * 9.0 - seed * 0.6) * 0.06;
      const radial = Math.hypot(fx * 0.96, fz);
      if (radial > ruffle) continue;

      const waveY = Math.round(Math.sin(ang * 6.0 + seed) * 0.5 * fz);
      // Bold terraced upper dark jade cap lip overhanging glowing underside gill cushion
      const thick = radial > 0.80 ? 2 : 3;
      const vx = Math.round(ax + dx);
      const vz = Math.round(az + dz * outSignZ);
      for (let d = 0; d < thick; d += 1) {
        const vy = ay + waveY - d;
        if (!g.inBounds(vx, vy, vz)) continue;
        if (d === 0 && radial < 0.86 * ruffle) {
          // Concentric dark jade-slate upper bracket crust clearly visible from Front 3/4!
          const ring = Math.floor(radial * 5) % 2 === 0 ? clamp(radial * 0.82, 0, 0.99) : clamp(radial * 0.45, 0, 0.99);
          g.set(vx, vy, vz, pick(SHELF_CAP, ring), 'endgrain');
        } else if (d === thick - 1 || radial > 0.86 * ruffle) {
          const gTone = radial > 0.90 * ruffle ? 3 : radial > 0.45 ? 2 : 1;
          g.set(vx, vy, vz, SHELF_GLOW[gTone], 'emissive_rune');
        } else {
          g.set(vx, vy, vz, SHELF_CAP[1], 'endgrain');
        }
      }
    }
  }
}

function addMyceliumTendril(g, pts, r0, r1, seed) {
  drawTube(
    g,
    pts,
    r0,
    r1,
    (vx, vy, vz, dx, dy, dz, r, t) => {
      const pulse = Math.sin(t * 16.0 + seed) * 0.5 + 0.5;
      if (pulse > 0.38 || dy < 0) {
        return { color: SHELF_GLOW[pulse > 0.78 ? 3 : 1], mat: 'emissive_rune' };
      }
      return { color: pick(MYC_SHEATH, clamp(t * 0.8, 0, 0.99)), mat: 'sand' };
    },
    { steps: 24 }
  );
}

function addArchSporeTuft(g, t, dxOff, h, r, seed) {
  const c = archCenterAtT(t);
  const topR = archRadiusAtT(t);
  const bx = Math.round(c[0] + dxOff);
  const by = Math.round(c[1] + topR - 2.0);
  const bz = Math.round(c[2] + Math.sin(seed) * 1.4);
  bridgeLine(g, [bx, by - 2, bz], [bx, by + h, bz], () => ({ color: MYC_SHEATH[1], mat: 'sand' }));
  bridgeLine(g, [bx + 1, by - 2, bz], [bx + 1, by + h - 1, bz], () => ({ color: MYC_SHEATH[0], mat: 'sand' }));
  stampSphere(g, bx, by + h, bz, r, (vx, vy, vz, dx, dy) => ({
    color: dy <= 0 ? SHELF_GLOW[dy < 0 ? 3 : 2] : pick(SHELF_CAP, clamp((dy + r) / (r * 2), 0, 0.99)),
    mat: dy <= 0 ? 'emissive_rune' : 'endgrain',
  }));
}

export function buildLuminousShelfArchTrunk(opts = {}) {
  const g = new VoxelCraftGrid(ARCH_DX, ARCH_DY, ARCH_DZ, {
    voxelSizeMeters: ARCH_VS,
    materialKeys: ARCH_MATS,
  });

  buildArchAbutmentMounds(g);
  buildPetrifiedArchTrunk(g);

  // Staggered terraced glowing cyan-emerald shelf-mushroom brackets flanking BOTH +Z & -Z sides!
  const brackets = [
    // +Z front face staggered vertical tiers (clear dark bark separating glowing rims!)
    [0.22, -2.5, 1, 7.6, 8.8, 11],
    [0.34, 3.0, 1, 6.4, 7.4, 23],
    [0.44, -2.2, 1, 8.8, 9.8, 37],
    [0.54, 3.4, 1, 6.8, 7.8, 53],
    [0.64, -1.8, 1, 8.2, 9.2, 67],
    [0.76, 1.8, 1, 6.2, 7.0, 79],
    // -Z rear face staggered tiers for rich 360 silhouette
    [0.25, 1.8, -1, 7.6, 8.8, 113],
    [0.37, -2.6, -1, 8.2, 9.4, 127],
    [0.48, 3.2, -1, 7.2, 8.0, 139],
    [0.59, -2.4, -1, 8.6, 9.6, 151],
    [0.71, 2.2, -1, 6.8, 7.6, 163],
    [0.80, -1.4, -1, 6.4, 7.0, 179],
  ];
  for (const [t, dyOff, side, w, reach, seed] of brackets) {
    addGlowShelfBracket(g, t, dyOff, side, w, reach, seed);
  }

  // Tangled luminous mycelium roots clinging along arch belly & grounding near both abutments
  // (framing a dramatic clear open archway underneath!)
  addMyceliumTendril(g, [[22, 18, ARCH_CZ + 4], [27, 11, ARCH_CZ + 7], [30, 5, ARCH_CZ + 6], [28, 0, ARCH_CZ + 4]], 1.4, 0.9, 1.2);
  addMyceliumTendril(g, [[24, 17, ARCH_CZ - 6], [29, 10, ARCH_CZ - 7], [31, 4, ARCH_CZ - 5], [29, 0, ARCH_CZ - 3]], 1.3, 0.85, 2.7);
  addMyceliumTendril(g, [[75, 17, ARCH_CZ + 4], [70, 10, ARCH_CZ + 6], [68, 4, ARCH_CZ + 5], [70, 0, ARCH_CZ + 3]], 1.35, 0.85, 4.1);
  addMyceliumTendril(g, [[74, 16, ARCH_CZ - 5], [69, 9, ARCH_CZ - 6], [67, 3, ARCH_CZ - 4], [69, 0, ARCH_CZ - 2]], 1.25, 0.85, 5.5);
  // Longitudinal luminous mycelium web weaving cleanly across the arch underside & flanks
  addMyceliumTendril(g, [[26, 20, ARCH_CZ + 6], [40, 26, ARCH_CZ + 9], [56, 25, ARCH_CZ + 8], [72, 19, ARCH_CZ + 5]], 1.0, 0.95, 6.8);
  addMyceliumTendril(g, [[28, 21, ARCH_CZ - 6], [44, 27, ARCH_CZ - 4], [58, 26, ARCH_CZ - 5], [72, 18, ARCH_CZ - 5]], 1.0, 0.95, 8.2);
  // Creeping glowing ground roots radiating onto both basalt mounds
  addMyceliumTendril(g, [[16, 10, ARCH_CZ + 2], [11, 5, ARCH_CZ + 12], [8, 1, ARCH_CZ + 17]], 1.15, 0.85, 9.4);
  addMyceliumTendril(g, [[82, 9, ARCH_CZ - 2], [87, 4, ARCH_CZ + 10], [89, 1, ARCH_CZ + 16]], 1.15, 0.85, 10.7);

  // Nestled luminous spore-cap crown tufts along mossy arch crest peaking around ~2.6m
  addArchSporeTuft(g, 0.44, -2, 8.5, 3.8, 1.3);
  addArchSporeTuft(g, 0.50, 3, 10.5, 4.4, 2.8);
  addArchSporeTuft(g, 0.57, -1, 6.5, 3.2, 4.4);
  addArchSporeTuft(g, 0.33, 1, 5.5, 2.8, 5.9);

  return finalizeFloraGrid(SHELF_ARCH_ID, g, opts, 'underdark_mycelium_cavern');
}
