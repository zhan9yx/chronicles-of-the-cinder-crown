#!/usr/bin/env node
/**
 * @file scripts/export/build-fp-hands-v2.mjs
 * Production 0.004m (4mm) Micro-Voxel First-Person Hands & Modular Glove Exporter.
 *
 * Zero Three.js dependencies. Generates anatomically sculpted 0.004m bilateral
 * first-person hands across ALL gameplay poses with strictly separated modular
 * equipment layers so SeedWardrobe1pSync can toggle gloves instantaneously with
 * zero rebuild, zero clipping, and zero floating voxels:
 *
 *   - BareHands_*        : Sculpted warm anatomical living skin (skin_living ID 32)
 *   - BareWristStrap_*   : Minimalist leather wrist band + brass buckle (glove == "none")
 *   - SleeveCuff_*       : Embroidered royal-navy sleeve (tintable by torso garment)
 *   - LinenCuff_*        : Folded ivory linen inner cuff (tintable by torso/cloak garment)
 *   - SleeveTrim_*       : Woven gold chevron trim band (tintable gold/copper/iron)
 *   - GloveHalfFinger_*  : Conformal +1v dark smoked-espresso half-finger leather overlay
 *   - GloveFullLeather_* : Conformal +1v dark smoked-espresso full-finger leather overlay
 *
 * Usage:
 *   node scripts/export/build-fp-hands-v2.mjs [--out godot/assets/catalog] [--poses all|weapon_grip,...] [--report path.json]
 *   node scripts/export/build-fp-hands-v2.mjs --check [--catalog-dir godot/assets/catalog] [--json]
 *   node scripts/export/build-fp-hands-v2.mjs --dry-run [--poses all|...] [--json]
 *   node scripts/export/build-fp-hands-v2.mjs --matrix [--report path.json]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lerpColorHex } from '../../src/core/VoxelCraftKernel.js';
import { paint } from '../../src/core/VoxelV3SurfaceCraft.js';
import { inspectGlb, writeGlb } from './lib/glb-writer.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const VOXEL_SIZE = 0.004; // 4mm approved micro-voxel precision
export const NEAR_CLIP_MAX_Z_M = -0.104; // Guaranteed > 0.054m clearance from 0.05m near plane

const DEG = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/* ==========================================================================
 * 1. PURE VECTOR & GODOT-YXZ BASIS MATH (ZERO THREE.JS)
 * ========================================================================== */

const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vCross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vLen = (a) => Math.hypot(a[0], a[1], a[2]);
const vNorm = (a) => {
  const l = vLen(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const vLerp = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const r4 = (v) => Math.round(v * 10000) / 10000;

function mToV(p) {
  return [p[0] / VOXEL_SIZE, p[1] / VOXEL_SIZE, p[2] / VOXEL_SIZE];
}

function vToM(p) {
  return [p[0] * VOXEL_SIZE, p[1] * VOXEL_SIZE, p[2] * VOXEL_SIZE];
}

function emptyAabb() {
  return { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] };
}

function expandAabb(aabb, p, pad = 2) {
  for (let i = 0; i < 3; i += 1) {
    if (p[i] - pad < aabb.lo[i]) aabb.lo[i] = Math.floor(p[i] - pad);
    if (p[i] + pad > aabb.hi[i]) aabb.hi[i] = Math.ceil(p[i] + pad);
  }
}

function computeCapsuleDist(px, py, pz, a, b, rA, rB) {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const abz = b[2] - a[2];
  const abLenSq = abx * abx + aby * aby + abz * abz || 1;
  const t = clamp(((px - a[0]) * abx + (py - a[1]) * aby + (pz - a[2]) * abz) / abLenSq, 0, 1);
  const cx = a[0] + abx * t;
  const cy = a[1] + aby * t;
  const cz = a[2] + abz * t;
  const dist = Math.hypot(px - cx, py - cy, pz - cz);
  const rad = rA + (rB - rA) * t;
  return { dist, rad, t, cx, cy, cz };
}

function basisFromEulerYXZDeg(rxDeg, ryDeg, rzDeg) {
  const rx = rxDeg * DEG;
  const ry = ryDeg * DEG;
  const rz = rzDeg * DEG;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  // M = Ry * Rx * Rz (Godot default Node3D Euler order)
  const bx = [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz];
  const by = [-cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz];
  const bz = [sy * cx, -sx, cy * cx];
  return { bx, by, bz };
}

function basisToEulerYXZDeg(bx, by, bz) {
  // Columns: bx = M[:,0], by = M[:,1], bz = M[:,2]
  const sinX = clamp(-bz[1], -1, 1);
  const rx = Math.asin(sinX);
  const cosX = Math.cos(rx);
  let ry = 0;
  let rz = 0;
  if (Math.abs(cosX) > 1e-5) {
    ry = Math.atan2(bz[0], bz[2]);
    rz = Math.atan2(bx[1], by[1]);
  } else {
    ry = Math.atan2(-bx[2], bx[0]);
    rz = 0;
  }
  return [r4(rx * RAD_TO_DEG), r4(ry * RAD_TO_DEG), r4(rz * RAD_TO_DEG)];
}

function basisToColMajor16(bx, by, bz, pos) {
  return [
    bx[0], bx[1], bx[2], 0,
    by[0], by[1], by[2], 0,
    bz[0], bz[1], bz[2], 0,
    pos[0], pos[1], pos[2], 1,
  ];
}

function applyBasis(bx, by, bz, v) {
  return [
    bx[0] * v[0] + by[0] * v[1] + bz[0] * v[2],
    bx[1] * v[0] + by[1] * v[1] + bz[1] * v[2],
    bx[2] * v[0] + by[2] * v[1] + bz[2] * v[2],
  ];
}

function applyBasisInv(bx, by, bz, v) {
  return [vDot(bx, v), vDot(by, v), vDot(bz, v)];
}

function computeMountLocalPosition(bx, by, bz, scale, localGripPt) {
  const scaled = vScale(localGripPt, scale);
  const rot = applyBasis(bx, by, bz, scaled);
  return [r4(-rot[0]), r4(-rot[1]), r4(-rot[2])];
}

/* ==========================================================================
 * 2. HIGH-CONTRAST APPROVED REV-8 SCULPTURAL MATERIAL PALETTES
 * ========================================================================== */

function paintSmooth(preset, baseHex, blendBase = 0.94) {
  const grain = paint(preset, baseHex);
  return (x, y, z) => lerpColorHex(grain(x, y, z), baseHex, blendBase);
}

// Sculptural warm peach-tan living skin with rose-coral knuckle/pad blush & warm crease depth
const skinLit = paintSmooth('plaster', 0xe9b994, 0.95);
const skinBase = paintSmooth('plaster', 0xdca47d, 0.95);
const skinWarm = paintSmooth('plaster', 0xcb8f69, 0.95);
const skinKnuckle = paintSmooth('plaster', 0xd58168, 0.94);
const skinTendon = paintSmooth('plaster', 0xeec4a3, 0.95);
const skinPalm = paintSmooth('plaster', 0xb87c5a, 0.95);
const skinCrease = paintSmooth('plaster', 0x9c6244, 0.94);
const skinNail = paintSmooth('plaster', 0xecd0bc, 0.96);
const skinNailTip = paintSmooth('plaster', 0xf4e1d3, 0.96);

// Tailored royal-navy adventurer sleeve + woven gold heraldic chevron + ivory linen cuff
const sleeveLight = paintSmooth('silk', 0x355782, 0.87);
const sleeveMain = paintSmooth('silk', 0x264166, 0.87);
const sleeveFold = paintSmooth('silk', 0x1a2d4a, 0.89);
const sleevePiping = paintSmooth('silk', 0x121f34, 0.91);
const goldBright = paintSmooth('metal', 0xf2cc66, 0.82);
const goldMain = paintSmooth('metal', 0xd9aa3e, 0.82);
const linenBright = paintSmooth('silk', 0xf2eadb, 0.91);
const linenMain = paintSmooth('silk', 0xe5dac6, 0.91);
const linenFold = paintSmooth('silk', 0xcabca4, 0.91);

// High-Contrast Smoked-Espresso / Slate-Umber Oiled Leather Gloves
const gloveRidge = paintSmooth('timber', 0x5c504b, 0.92);
const gloveHighlight = paintSmooth('timber', 0x41393b, 0.92);
const gloveMain = paintSmooth('timber', 0x2d282b, 0.93);
const gloveDeep = paintSmooth('timber', 0x1e1b1e, 0.94);
const gloveSuede = paintSmooth('timber', 0x181518, 0.94);
const gloveWelt = paintSmooth('timber', 0x6c5a4d, 0.92);
const stitchOchre = paintSmooth('silk', 0xa87c42, 0.93);
const brassBright = paintSmooth('metal', 0xf6d878, 0.80);

const SEMANTIC_META = {
  skin_living: { id: 32, key: 'skin_living' },
  fabric: { id: 12, key: 'fabric' },
  silk: { id: 13, key: 'silk' },
  leather: { id: 14, key: 'fur', matchedVia: 'alias' },
  brass: { id: 10, key: 'brass' },
  forged_metal: { id: 9, key: 'forged_metal' },
};

/* ==========================================================================
 * 3. VOXEL GRID WITH SIDE / BONE / LAYER TAGGING & 6-CONNECTED PRUNING
 * ========================================================================== */

function createVoxelGrid() {
  const map = new Map();
  const keyOf = (x, y, z) => `${x},${y},${z}`;
  return {
    map,
    set(x, y, z, col, matKey, layer, side, bone, tag = 'body') {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      // Enforce strict camera near-plane clearance (> 0.054m from 0.05m near clip)
      if (iz * VOXEL_SIZE > NEAR_CLIP_MAX_Z_M) return;
      const rgb = (typeof col === 'function' ? col(ix, iy, iz) : col) & 0xffffff;
      map.set(keyOf(ix, iy, iz), { x: ix, y: iy, z: iz, rgb, matKey, layer, side, bone, tag });
    },
    get(x, y, z) {
      return map.get(keyOf(Math.round(x), Math.round(y), Math.round(z)));
    },
    has(x, y, z) {
      return map.has(keyOf(Math.round(x), Math.round(y), Math.round(z)));
    },
    forBox(lo, hi, fn) {
      const x0 = Math.floor(lo[0]);
      const y0 = Math.floor(lo[1]);
      const z0 = Math.floor(lo[2]);
      const x1 = Math.ceil(hi[0]);
      const y1 = Math.ceil(hi[1]);
      const z1 = Math.ceil(hi[2]);
      for (let y = y0; y <= y1; y += 1) {
        for (let z = z0; z <= z1; z += 1) {
          for (let x = x0; x <= x1; x += 1) {
            fn(x, y, z);
          }
        }
      }
    },
    pruneFloatingPerSide(minSize = 60) {
      const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      let removed = 0;
      const keptSizes = [];
      for (const side of ['R', 'L']) {
        const visited = new Set();
        const comps = [];
        for (const [k, v] of map) {
          if (v.side !== side || visited.has(k)) continue;
          const comp = [];
          const q = [v];
          visited.add(k);
          for (let i = 0; i < q.length; i += 1) {
            const cur = q[i];
            comp.push(cur);
            for (const [dx, dy, dz] of dirs) {
              const nk = keyOf(cur.x + dx, cur.y + dy, cur.z + dz);
              if (!visited.has(nk)) {
                const nv = map.get(nk);
                if (nv && nv.side === side) {
                  visited.add(nk);
                  q.push(nv);
                }
              }
            }
          }
          comps.push(comp);
        }
        comps.sort((a, b) => b.length - a.length);
        for (let i = 0; i < comps.length; i += 1) {
          if (i >= 1 || comps[i].length < minSize) {
            for (const v of comps[i]) {
              map.delete(keyOf(v.x, v.y, v.z));
              removed += 1;
            }
          } else {
            keptSizes.push(comps[i].length);
          }
        }
      }
      return { removed, componentSizes: keptSizes };
    },
    pruneFloatingShellPerSide(baseGrid, minSize = 40) {
      const dirs26 = [];
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            dirs26.push([dx, dy, dz]);
          }
        }
      }
      const dirs6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      let removed = 0;
      const keptSizes = [];
      // First remove any voxel not 6-adjacent to baseGrid (guarantees baseGrid U shellGrid is strictly 6-connected!)
      for (const [k, v] of Array.from(map.entries())) {
        let touchesBase = false;
        for (const [dx, dy, dz] of dirs6) {
          if (baseGrid.map.has(keyOf(v.x + dx, v.y + dy, v.z + dz))) {
            touchesBase = true;
            break;
          }
        }
        if (!touchesBase) {
          map.delete(k);
          removed += 1;
        }
      }
      // Keep main 26-connected shell component per side (thin +1v shells connect across edges/corners!)
      for (const side of ['R', 'L']) {
        const visited = new Set();
        const comps = [];
        for (const [k, v] of map) {
          if (v.side !== side || visited.has(k)) continue;
          const comp = [];
          const q = [v];
          visited.add(k);
          for (let i = 0; i < q.length; i += 1) {
            const cur = q[i];
            comp.push(cur);
            for (const [dx, dy, dz] of dirs26) {
              const nk = keyOf(cur.x + dx, cur.y + dy, cur.z + dz);
              if (!visited.has(nk)) {
                const nv = map.get(nk);
                if (nv && nv.side === side) {
                  visited.add(nk);
                  q.push(nv);
                }
              }
            }
          }
          comps.push(comp);
        }
        comps.sort((a, b) => b.length - a.length);
        for (let i = 0; i < comps.length; i += 1) {
          if (i >= 1 || comps[i].length < minSize) {
            for (const v of comps[i]) {
              map.delete(keyOf(v.x, v.y, v.z));
              removed += 1;
            }
          } else {
            keptSizes.push(comps[i].length);
          }
        }
      }
      return { removed, componentSizes: keptSizes };
    },
  };
}

/* ==========================================================================
 * 4. GENERALIZED ANATOMICAL ARM, PALM, FINGER & THUMB KINEMATICS
 * ========================================================================== */

function makeCylindricalArm({
  side,
  elbowM,
  gripCenterM,
  G_axis,
  g0Hint,
  gripRadiusV,
  dorsalHintArm,
  wristParams = { theta: -6, h: -6.8, rAdd: 8.6 },
  handOriginParams = { theta: -4, h: -2.2, rAdd: 3.8 },
  dHandTheta = 48,
  tHandTheta = 138,
  sleevePullback = 9.6,
  linenPullback = 5.0,
  strapPullback = 2.0,
  hiltClipBounds = [-24, 22],
  extraExclusionFn = null,
}) {
  const sgn = side === 'R' ? 1 : -1;
  const gripCenterV = mToV(gripCenterM);
  const axis = vNorm(G_axis);
  const G_0 = vNorm(vSub(g0Hint, vScale(axis, vDot(g0Hint, axis))));
  // Keep G_90 mirrored cleanly for left-hand cylindrical wrap (e.g. bow riser!)
  const G_90 = vNorm(vScale(vCross(axis, G_0), sgn));

  const cylPt = (thetaDeg, h, r) => {
    const th = thetaDeg * DEG;
    const radDir = vAdd(vScale(G_0, Math.cos(th)), vScale(G_90, Math.sin(th)));
    return vAdd(gripCenterV, vAdd(vScale(axis, h), vScale(radDir, r)));
  };
  const cylDir = (thetaDeg) => {
    const th = thetaDeg * DEG;
    return vNorm(vAdd(vScale(G_0, Math.cos(th)), vScale(G_90, Math.sin(th))));
  };

  const D_hand = cylDir(dHandTheta);
  const T_hand = cylDir(tHandTheta);
  const W_hand = vNorm(vScale(vCross(D_hand, T_hand), sgn));
  const handOrigin = cylPt(handOriginParams.theta, handOriginParams.h, gripRadiusV + handOriginParams.rAdd);

  const wrist = cylPt(wristParams.theta, wristParams.h, gripRadiusV + wristParams.rAdd);
  const elbow = mToV(elbowM);
  const armDelta = vSub(wrist, elbow);
  const armLen = vLen(armDelta);
  const T_arm = vNorm(armDelta);
  const D_arm = vNorm(vSub(dorsalHintArm, vScale(T_arm, vDot(dorsalHintArm, T_arm))));
  const W_arm = vNorm(vScale(vCross(D_arm, T_arm), sgn));

  return {
    mode: 'cylindrical',
    side,
    sgn,
    elbow,
    wrist,
    armLen,
    T_arm,
    D_arm,
    W_arm,
    handOrigin,
    T_hand,
    D_hand,
    W_hand,
    gripCenter: gripCenterV,
    gripRadiusV,
    G_axis: axis,
    G_0,
    G_90,
    cylPt,
    cylDir,
    sleevePullback,
    linenPullback,
    strapPullback,
    hiltClipBounds,
    extraExclusionFn,
  };
}

function makeOpenArm({
  side,
  elbowM,
  wristM,
  dorsalHintArm,
  handFwdHint,
  handFwdWeight = 0.46,
  dorsalHintHand,
  sleevePullback = 6.8,
  linenPullback = 2.4,
  strapPullback = 0.2,
  extraExclusionFn = null,
}) {
  const sgn = side === 'R' ? 1 : -1;
  const elbow = mToV(elbowM);
  const wrist = mToV(wristM);
  const armDelta = vSub(wrist, elbow);
  const armLen = vLen(armDelta);
  const T_arm = vNorm(armDelta);
  const D_arm = vNorm(vSub(dorsalHintArm, vScale(T_arm, vDot(dorsalHintArm, T_arm))));
  const W_arm = vNorm(vScale(vCross(D_arm, T_arm), sgn));

  const handOrigin = vAdd(wrist, vScale(T_arm, 3.6));
  const T_hand = vNorm(vAdd(vScale(T_arm, 1.0 - handFwdWeight * 0.26), vScale(vNorm(handFwdHint), handFwdWeight)));
  const D_hand = vNorm(vSub(dorsalHintHand, vScale(T_hand, vDot(dorsalHintHand, T_hand))));
  const W_hand = vNorm(vScale(vCross(D_hand, T_hand), sgn));

  return {
    mode: 'open',
    side,
    sgn,
    elbow,
    wrist,
    armLen,
    T_arm,
    D_arm,
    W_arm,
    handOrigin,
    T_hand,
    D_hand,
    W_hand,
    sleevePullback,
    linenPullback,
    strapPullback,
    extraExclusionFn,
  };
}

function buildCylindricalFingers(arm, customWrap = null) {
  const { gripRadiusV, cylPt, cylDir } = arm;
  const w = customWrap || {
    thShift: 0,
    curlScale: 1.0,
    hSpread: 1.0,
  };
  const baseSpecs = [
    {
      name: 'index', idx: 0,
      hRoot: 7.4, hMcp: 8.1, hPip: 7.9, hDip: 7.6, hTip: 7.4,
      thRoot: 76, thMcp: 108, thPip: 170, thDip: 226, thTip: 274,
      rMcp: 1.94, rPip: 1.78, rDip: 1.60, rTip: 1.42,
    },
    {
      name: 'middle', idx: 1,
      hRoot: 2.3, hMcp: 2.8, hPip: 2.6, hDip: 2.4, hTip: 2.2,
      thRoot: 78, thMcp: 112, thPip: 178, thDip: 238, thTip: 288,
      rMcp: 2.00, rPip: 1.84, rDip: 1.66, rTip: 1.48,
    },
    {
      name: 'ring', idx: 2,
      hRoot: -2.8, hMcp: -2.5, hPip: -2.7, hDip: -2.9, hTip: -3.0,
      thRoot: 74, thMcp: 106, thPip: 170, thDip: 228, thTip: 274,
      rMcp: 1.88, rPip: 1.72, rDip: 1.56, rTip: 1.38,
    },
    {
      name: 'pinky', idx: 3,
      hRoot: -7.6, hMcp: -7.5, hPip: -7.7, hDip: -7.9, hTip: -8.0,
      thRoot: 68, thMcp: 98, thPip: 156, thDip: 208, thTip: 250,
      rMcp: 1.68, rPip: 1.54, rDip: 1.40, rTip: 1.24,
    },
  ];

  return baseSpecs.map((f) => {
    const hs = w.hSpread ?? 1.0;
    const cs = w.curlScale ?? 1.0;
    const sh = w.thShift ?? 0;
    const thRoot = f.thRoot + sh;
    const thMcp = f.thMcp + sh;
    const thPip = thMcp + (f.thPip - f.thMcp) * cs;
    const thDip = thMcp + (f.thDip - f.thMcp) * cs;
    const thTip = thMcp + (f.thTip - f.thMcp) * cs;

    const pRoot = cylPt(thRoot, f.hRoot * hs, gripRadiusV + f.rMcp + 0.5);
    const pMcp = cylPt(thMcp, f.hMcp * hs, gripRadiusV + f.rMcp + 0.45);
    const pPip = cylPt(thPip, f.hPip * hs, gripRadiusV + f.rPip - 0.10);
    const pDip = cylPt(thDip, f.hDip * hs, gripRadiusV + f.rDip - 0.20);
    const pTip = cylPt(thTip, f.hTip * hs, gripRadiusV + f.rTip - 0.20);

    const d1 = cylDir((thMcp + thPip) * 0.5);
    const d2 = cylDir((thPip + thDip) * 0.5);
    const d3 = cylDir((thDip + thTip) * 0.5);

    return {
      ...f,
      pRoot, pMcp, pPip, pDip, pTip,
      dorsal1: d1, dorsal2: d2, dorsal3: d3,
      segments: [
        { a: pRoot, b: pMcp, rA: f.rMcp * 1.05, rB: f.rMcp * 1.02, dorsal: cylDir(thMcp - 18), kind: 'root' },
        { a: pMcp, b: pPip, rA: f.rMcp, rB: f.rPip, dorsal: d1, kind: 'proximal' },
        { a: pPip, b: pDip, rA: f.rPip, rB: f.rDip, dorsal: d2, kind: 'middle' },
        { a: pDip, b: pTip, rA: f.rDip, rB: f.rTip, dorsal: d3, kind: 'distal' },
      ],
    };
  });
}

function buildCylindricalThumb(arm, customThumb = null) {
  const { gripRadiusV, cylPt, cylDir, G_axis } = arm;
  const c = customThumb || {
    t0: [-16, 0.4, 3.25],
    t1: [-48, 5.2, 2.42],
    t2: [-88, 8.7, 2.18],
    t3: [-144, 6.4, 3.28],
    nailAxisW: 0.65,
    nailTh: -118,
  };
  const p0 = cylPt(c.t0[0], c.t0[1], gripRadiusV + c.t0[2]);
  const p1 = cylPt(c.t1[0], c.t1[1], gripRadiusV + c.t1[2]);
  const p2 = cylPt(c.t2[0], c.t2[1], gripRadiusV + c.t2[2]);
  const p3 = cylPt(c.t3[0], c.t3[1], gripRadiusV + c.t3[2]);

  const segments = [
    { a: p0, b: p1, rA: 2.38, rB: 2.02, kind: 'metacarpal' },
    { a: p1, b: p2, rA: 1.98, rB: 1.76, kind: 'proximal' },
    { a: p2, b: p3, rA: 1.74, rB: 1.48, kind: 'distal' },
  ];
  const nailDir = vNorm(vAdd(vScale(G_axis, c.nailAxisW), vScale(cylDir(c.nailTh), 1.0 - c.nailAxisW * 0.35)));
  return { p0, p1, p2, p3, segments, nailDir };
}

function buildOpenFingers(arm, angleProfile = null, splayMult = 1.0) {
  const { handOrigin, T_hand, D_hand, W_hand } = arm;
  const toWorld = (s, lat, d) =>
    vAdd(handOrigin, vAdd(vScale(T_hand, s), vAdd(vScale(W_hand, lat), vScale(D_hand, d))));

  const angs = angleProfile || [
    [20, 32, 22],
    [26, 38, 25],
    [32, 44, 28],
    [38, 50, 30],
  ];

  const specs = [
    {
      name: 'index', idx: 0,
      w0: 7.4, s0: 18.8, d0: 0.35, splay: 0.038 * splayMult,
      rMcp: 1.94, rPip: 1.78, rDip: 1.60, rTip: 1.42,
      l1: 8.6, l2: 5.4, l3: 4.2,
      angles: angs[0],
    },
    {
      name: 'middle', idx: 1,
      w0: 2.4, s0: 19.6, d0: 0.72, splay: 0.010 * splayMult,
      rMcp: 2.00, rPip: 1.84, rDip: 1.66, rTip: 1.48,
      l1: 9.4, l2: 5.8, l3: 4.5,
      angles: angs[1],
    },
    {
      name: 'ring', idx: 2,
      w0: -2.6, s0: 18.7, d0: 0.30, splay: -0.018 * splayMult,
      rMcp: 1.88, rPip: 1.72, rDip: 1.56, rTip: 1.38,
      l1: 8.7, l2: 5.4, l3: 4.2,
      angles: angs[2],
    },
    {
      name: 'pinky', idx: 3,
      w0: -7.5, s0: 17.2, d0: -0.32, splay: -0.044 * splayMult,
      rMcp: 1.68, rPip: 1.54, rDip: 1.40, rTip: 1.24,
      l1: 7.0, l2: 4.3, l3: 3.5,
      angles: angs[3],
    },
  ];

  return specs.map((f) => {
    const a1 = f.angles[0] * DEG;
    const a2 = (f.angles[0] + f.angles[1]) * DEG;
    const a3 = (f.angles[0] + f.angles[1] + f.angles[2]) * DEG;

    const stepDir = (ang) => {
      const fwd = Math.cos(ang);
      const pal = -Math.sin(ang);
      return vNorm(vAdd(vAdd(vScale(T_hand, fwd), vScale(D_hand, pal)), vScale(W_hand, f.splay * Math.max(0.25, fwd))));
    };
    const dorsalDir = (ang) =>
      vNorm(vAdd(vScale(D_hand, Math.cos(ang)), vScale(T_hand, Math.sin(ang))));

    const pRoot = toWorld(f.s0 - 2.4, f.w0, f.d0 - 0.15);
    const pMcp = toWorld(f.s0, f.w0, f.d0);
    const pPip = vAdd(pMcp, vScale(stepDir(a1), f.l1));
    const pDip = vAdd(pPip, vScale(stepDir(a2), f.l2));
    const pTip = vAdd(pDip, vScale(stepDir(a3), f.l3));

    return {
      ...f,
      pRoot, pMcp, pPip, pDip, pTip,
      dorsal1: dorsalDir(a1), dorsal2: dorsalDir(a2), dorsal3: dorsalDir(a3),
      segments: [
        { a: pRoot, b: pMcp, rA: f.rMcp * 1.04, rB: f.rMcp * 1.02, dorsal: D_hand, kind: 'root' },
        { a: pMcp, b: pPip, rA: f.rMcp, rB: f.rPip, dorsal: dorsalDir(a1), kind: 'proximal' },
        { a: pPip, b: pDip, rA: f.rPip, rB: f.rDip, dorsal: dorsalDir(a2), kind: 'middle' },
        { a: pDip, b: pTip, rA: f.rDip, rB: f.rTip, dorsal: dorsalDir(a3), kind: 'distal' },
      ],
    };
  });
}

function buildOpenThumb(arm, customPts = null) {
  const { handOrigin, T_hand, D_hand, W_hand } = arm;
  const toWorld = (s, lat, d) =>
    vAdd(handOrigin, vAdd(vScale(T_hand, s), vAdd(vScale(W_hand, lat), vScale(D_hand, d))));

  const pts = customPts || [
    [4.5, 5.8, -0.6],
    [11.4, 10.6, -0.8],
    [17.8, 12.2, -1.6],
    [23.0, 11.2, -2.8],
  ];
  const p0 = toWorld(...pts[0]);
  const p1 = toWorld(...pts[1]);
  const p2 = toWorld(...pts[2]);
  const p3 = toWorld(...pts[3]);

  const segments = [
    { a: p0, b: p1, rA: 2.46, rB: 2.08, kind: 'metacarpal' },
    { a: p1, b: p2, rA: 2.04, rB: 1.80, kind: 'proximal' },
    { a: p2, b: p3, rA: 1.76, rB: 1.48, kind: 'distal' },
  ];
  const nailDir = vNorm(vAdd(vScale(D_hand, 0.56), vScale(W_hand, 0.83)));
  return { p0, p1, p2, p3, segments, nailDir };
}

/* ==========================================================================
 * 5. ALL 8 FIRST-PERSON POSE KINEMATIC DEFINITIONS
 * ========================================================================== */

function computeBucketWater2DRect(bucketBaseM, bucketBasis, bucketScale, waterTopY = 0.1655, waterRadius = 0.077) {
  const { bx, by, bz } = bucketBasis;
  const toCam = (locPt) => vAdd(bucketBaseM, applyBasis(bx, by, bz, vScale(locPt, bucketScale)));
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < 32; i += 1) {
    const a = (Math.PI * 2 * i) / 32;
    for (const yOff of [0.0, 0.0035]) {
      const cp = toCam([Math.cos(a) * waterRadius, waterTopY - 0.0035 + yOff, Math.sin(a) * waterRadius]);
      if (cp[0] < minX) minX = cp[0];
      if (cp[0] > maxX) maxX = cp[0];
      if (cp[1] < minY) minY = cp[1];
      if (cp[1] > maxY) maxY = cp[1];
      if (cp[2] < minZ) minZ = cp[2];
      if (cp[2] > maxZ) maxZ = cp[2];
    }
  }
  // Exact conservative 3D-AABB -> 2D perspective rect used by Godot visual polish & V06 tests
  return {
    wMinPx: minX / -minZ,
    wMaxPx: maxX / -maxZ,
    wMinPy: minY / -maxZ,
    wMaxPy: maxY / -minZ,
  };
}

function makeBucketExclusionFn(bucketBaseM, bucketBasis, bucketScale) {
  const { bx, by, bz } = bucketBasis;
  const waterTopY = 0.1655;
  const waterRadius = 0.077;
  const rect2D = computeBucketWater2DRect(bucketBaseM, bucketBasis, bucketScale, waterTopY, waterRadius);
  return (vx, vy, vz) => {
    const pm = [vx * VOXEL_SIZE, vy * VOXEL_SIZE, vz * VOXEL_SIZE];
    const rel = vSub(pm, bucketBaseM);
    const loc = vScale(applyBasisInv(bx, by, bz, rel), 1 / bucketScale);
    const rXZ = Math.hypot(loc[0], loc[2]);
    // Strictly exclude inner water cavity cylinder + safety shell (r < 0.090m, y <= 0.192m)
    if (rXZ < 0.090 && loc[1] >= -0.02 && loc[1] <= 0.192) return true;
    // Exclude outer stave wood core so hands rest cleanly on exterior oak surface
    if (rXZ < 0.099 && loc[1] >= 0.01 && loc[1] <= 0.184) return true;
    // Enforce >= 0.044m clearance from full water meniscus AND strictly zero 2D projection overlap!
    if (loc[0] > 0.0) {
      const clampR = Math.min(rXZ, waterRadius);
      const wx = loc[0] * (clampR / Math.max(rXZ, 1e-6));
      const wz = loc[2] * (clampR / Math.max(rXZ, 1e-6));
      const distWaterM = Math.hypot(loc[0] - wx, loc[1] - waterTopY, loc[2] - wz) * bucketScale;
      if (distWaterM < 0.041) return true;
      // Vertex-exact 2D check across all 8 corners of this 0.004m voxel (+0.001 safety margin)
      const hV = VOXEL_SIZE * 0.55;
      for (const sx of [-hV, hV]) {
        for (const sy of [-hV, hV]) {
          for (const sz of [-hV, hV]) {
            const cpx = (pm[0] + sx) / -(pm[2] + sz);
            const cpy = (pm[1] + sy) / -(pm[2] + sz);
            if (cpx >= rect2D.wMinPx - 0.001 && cpx <= rect2D.wMaxPx + 0.001 &&
                cpy >= rect2D.wMinPy - 0.001 && cpy <= rect2D.wMaxPy + 0.001) {
              return true;
            }
          }
        }
      }
    }
    return false;
  };
}

export function buildPoseSpec(poseKey) {
  switch (poseKey) {
    /* ----------------------------------------------------------------------
     * 1. WEAPON_GRIP (Approved Rev-8 Diagonal Hero Sword Guard)
     * -------------------------------------------------------------------- */
    case 'weapon_grip': {
      const gripCenterM = [0.236, -0.146, -0.415];
      const S_up = vNorm([-0.315, 0.840, -0.442]);
      const flatHint = vNorm([-0.52, 0.16, 0.84]);
      const S_flat = vNorm(vSub(flatHint, vScale(S_up, vDot(flatHint, S_up))));
      const S_edge = vNorm(vCross(S_up, S_flat));

      const armR = makeCylindricalArm({
        side: 'R',
        elbowM: [0.468, -0.370, -0.142],
        gripCenterM,
        G_axis: S_up,
        g0Hint: vNorm([0.60, -0.05, 0.80]),
        gripRadiusV: 4.35,
        dorsalHintArm: vNorm([0.74, 0.56, 0.37]),
      });
      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.418, -0.370, -0.155],
        wristM: [-0.275, -0.228, -0.352],
        dorsalHintArm: vNorm([-0.36, 0.78, 0.51]),
        handFwdHint: [0.30, 0.40, -0.865],
        handFwdWeight: 0.46,
        dorsalHintHand: vNorm([-0.34, 0.76, 0.55]),
      });
      const rotDeg = basisToEulerYXZDeg(S_edge, S_up, S_flat);
      const localPos = computeMountLocalPosition(S_edge, S_up, S_flat, 0.58, [0.0, 0.244, 0.0]);
      return {
        poseKey,
        assetId: 'fp_first_person_arms_hands',
        armR,
        armL,
        fingersR: buildCylindricalFingers(armR),
        thumbR: buildCylindricalThumb(armR),
        fingersL: buildOpenFingers(armL),
        thumbL: buildOpenThumb(armL),
        weapon: {
          assetId: 'c9_wpn_dawn_giltridge_longsword',
          slotKey: 'sword',
          gripSocket: 'weapon_grip_R',
          gripSide: 'R',
          anchorPos: gripCenterM,
          localPosition: localPos,
          localRotationDeg: rotDeg,
          localScale: [0.58, 0.58, 0.58],
          gripLocalPt: [0.0, 0.244, 0.0],
          basis: { bx: S_edge, by: S_up, bz: S_flat },
          mat4: basisToColMajor16(S_edge, S_up, S_flat, gripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 2. BUCKET_CARRY (Two-Handed Braced Bail & Outer-Rim Carry, ZERO Water Clip!)
     * -------------------------------------------------------------------- */
    case 'bucket_carry': {
      // Bucket sits in lower-right foreground tilted slightly toward camera so azure water shines!
      const bucketScale = 0.92;
      const bucketRotDeg = [6.0, -16.0, -3.0];
      const bucketBasis = basisFromEulerYXZDeg(...bucketRotDeg);
      const bucketBaseM = [0.036, -0.354, -0.466];
      const toCam = (locPt) => vAdd(bucketBaseM, applyBasis(bucketBasis.bx, bucketBasis.by, bucketBasis.bz, vScale(locPt, bucketScale)));

      // Anchor right grip snugly on the OUTER-RIGHT black iron bail ear & upper rim lug:
      // Strictly OUTSIDE cavity (r >= 0.100m), strictly ABOVE water (y >= 0.210m),
      // strictly RIGHT of conservative 2D water meniscus projection box, >= 4.1cm clear of water disk!
      const bailRightGripLoc = [0.104, 0.214, 0.000];
      const gripCenterM = toCam(bailRightGripLoc);
      // Tangent axis of right bail ear rises upward-outward cleanly
      const bailAxisLoc = vNorm([-0.06, 0.99, -0.14]);
      const bailAxisCam = vNorm(applyBasis(bucketBasis.bx, bucketBasis.by, bucketBasis.bz, bailAxisLoc));

      const bucketExcl = makeBucketExclusionFn(bucketBaseM, bucketBasis, bucketScale);

      const armR = makeCylindricalArm({
        side: 'R',
        elbowM: [0.442, -0.368, -0.155],
        gripCenterM,
        G_axis: bailAxisCam,
        g0Hint: vNorm([0.88, 0.12, 0.46]),
        gripRadiusV: 2.35,
        dorsalHintArm: vNorm([0.78, 0.54, 0.32]),
        wristParams: { theta: -10, h: -5.6, rAdd: 8.2 },
        handOriginParams: { theta: -6, h: -1.6, rAdd: 3.4 },
        dHandTheta: 36,
        tHandTheta: 126,
        sleevePullback: 9.0,
        linenPullback: 4.6,
        strapPullback: 1.8,
        hiltClipBounds: [-10, 12],
        extraExclusionFn: bucketExcl,
      });

      // Left hand braces the OUTER-LEFT wooden stave wall cleanly (r_xz > 0.105m, zero fingers in water!)
      const leftRimBraceM = toCam([-0.114, 0.128, 0.028]);
      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.392, -0.382, -0.165],
        wristM: [leftRimBraceM[0] - 0.088, leftRimBraceM[1] - 0.040, leftRimBraceM[2] + 0.064],
        dorsalHintArm: vNorm([-0.68, 0.62, 0.40]),
        handFwdHint: vNorm([0.62, 0.20, -0.76]),
        handFwdWeight: 0.52,
        dorsalHintHand: vNorm([-0.74, 0.56, 0.38]),
        sleevePullback: 6.8,
        linenPullback: 2.5,
        strapPullback: 0.2,
        extraExclusionFn: bucketExcl,
      });

      const localPos = computeMountLocalPosition(bucketBasis.bx, bucketBasis.by, bucketBasis.bz, bucketScale, bailRightGripLoc);

      return {
        poseKey,
        assetId: 'fp_hands_v2_pose_bucket_carry',
        armR,
        armL,
        // Compact outward-wrapping fingers on the right bail lug (never extending left over water!)
        fingersR: buildCylindricalFingers(armR, { thShift: -24, curlScale: 0.78, hSpread: 0.88 }),
        thumbR: buildCylindricalThumb(armR, {
          t0: [-16, 0.6, 3.0],
          t1: [-42, 4.6, 2.3],
          t2: [-74, 7.2, 2.1],
          t3: [-106, 5.4, 2.8],
          nailAxisW: 0.60,
          nailTh: -90,
        }),
        fingersL: buildOpenFingers(armL, [
          [18, 24, 18],
          [22, 28, 20],
          [26, 32, 22],
          [30, 36, 24],
        ], 0.85),
        thumbL: buildOpenThumb(armL, [
          [4.5, 5.6, -0.4],
          [11.0, 10.2, -0.2],
          [17.2, 11.4, -0.6],
          [22.4, 10.4, -1.2],
        ]),
        bucketAuditSpec: {
          bucketBaseM,
          bucketBasis,
          bucketScale,
          waterTopY: 0.1655,
          waterRadius: 0.077,
          rightBailLoc: [0.095, 0.225, 0.0],
          rightRimLoc: [0.115, 0.185, 0.0],
        },
        weapon: {
          assetId: 'pi_item_wooden_bucket',
          slotKey: 'bucket',
          gripSocket: 'bucket_handle_R',
          gripSide: 'R',
          anchorPos: gripCenterM,
          localPosition: localPos,
          localRotationDeg: bucketRotDeg,
          localScale: [bucketScale, bucketScale, bucketScale],
          gripLocalPt: bailRightGripLoc,
          basis: bucketBasis,
          mat4: basisToColMajor16(bucketBasis.bx, bucketBasis.by, bucketBasis.bz, gripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 3. STAFF_CHANNEL (Heroic Right Arcane Staff Grip + Raised Open Spell-Weaving Left Hand)
     * -------------------------------------------------------------------- */
    case 'staff_channel': {
      const gripCenterM = [0.252, -0.158, -0.428];
      const S_up = vNorm([-0.145, 0.946, -0.290]);
      const flatHint = vNorm([-0.34, 0.14, 0.93]);
      const S_flat = vNorm(vSub(flatHint, vScale(S_up, vDot(flatHint, S_up))));
      const S_edge = vNorm(vCross(S_up, S_flat));

      const armR = makeCylindricalArm({
        side: 'R',
        elbowM: [0.472, -0.376, -0.148],
        gripCenterM,
        G_axis: S_up,
        g0Hint: vNorm([0.66, -0.06, 0.75]),
        gripRadiusV: 5.05,
        dorsalHintArm: vNorm([0.76, 0.54, 0.36]),
      });

      // Dramatic raised left spell-weaving hand (palm cupped upward-inward, fingers gracefully splayed!)
      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.415, -0.358, -0.152],
        wristM: [-0.242, -0.194, -0.388],
        dorsalHintArm: vNorm([-0.55, 0.60, 0.58]),
        handFwdHint: [0.42, 0.44, -0.794],
        handFwdWeight: 0.50,
        // Slightly rotated palm-upward-inward 3/4 arcane channeling poise
        dorsalHintHand: vNorm([-0.68, 0.42, 0.60]),
        sleevePullback: 7.2,
        linenPullback: 2.6,
        strapPullback: 0.3,
      });

      const rotDeg = basisToEulerYXZDeg(S_edge, S_up, S_flat);
      const localPos = computeMountLocalPosition(S_edge, S_up, S_flat, 0.52, [0.0, 0.68, 0.0]);
      return {
        poseKey,
        assetId: 'fp_hands_v2_pose_staff_channel',
        armR,
        armL,
        fingersR: buildCylindricalFingers(armR, { thShift: 0, curlScale: 0.96, hSpread: 1.04 }),
        thumbR: buildCylindricalThumb(armR),
        // Graceful arcane spell-weaving finger arch (splayed open, curling gently toward spell orb!)
        fingersL: buildOpenFingers(armL, [
          [12, 22, 16],
          [16, 26, 20],
          [22, 32, 24],
          [28, 38, 28],
        ], 1.45),
        thumbL: buildOpenThumb(armL, [
          [4.5, 6.2, -0.8],
          [11.4, 11.4, -1.6],
          [18.0, 13.4, -2.6],
          [23.2, 12.6, -4.0],
        ]),
        weapon: {
          assetId: 'c9_wpn_tidalshell_nautilus_staff',
          slotKey: 'water_staff',
          gripSocket: 'staff_grip_R',
          gripSide: 'R',
          anchorPos: gripCenterM,
          localPosition: localPos,
          localRotationDeg: rotDeg,
          localScale: [0.52, 0.52, 0.52],
          gripLocalPt: [0.0, 0.68, 0.0],
          basis: { bx: S_edge, by: S_up, bz: S_flat },
          mat4: basisToColMajor16(S_edge, S_up, S_flat, gripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 4. PICKAXE_GRIP (Sturdy Slanted Worker Grip Over Right Side + Low Left Support)
     * -------------------------------------------------------------------- */
    case 'pickaxe_grip': {
      const gripCenterM = [0.244, -0.156, -0.412];
      // Slanted worker carry: haft sweeps upward-forward-slightly-inward so curved mithril pick point
      // projects forward-left in upper-right quadrant with strong 3D worker silhouette!
      const S_up = vNorm([-0.240, 0.878, -0.414]);
      // Pick head spans local +X / -X; point local +X forward-left toward target!
      const headHint = vNorm([-0.36, -0.22, -0.906]);
      const S_edge = vNorm(vSub(headHint, vScale(S_up, vDot(headHint, S_up))));
      const S_flat = vNorm(vCross(S_edge, S_up));

      const armR = makeCylindricalArm({
        side: 'R',
        elbowM: [0.470, -0.372, -0.145],
        gripCenterM,
        G_axis: S_up,
        g0Hint: vNorm([0.62, -0.06, 0.78]),
        gripRadiusV: 4.05,
        dorsalHintArm: vNorm([0.74, 0.56, 0.37]),
      });

      // Left support hand poised lower-left ready to brace lower haft during mining strike
      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.420, -0.382, -0.158],
        wristM: [-0.252, -0.246, -0.362],
        dorsalHintArm: vNorm([-0.42, 0.72, 0.55]),
        handFwdHint: [0.46, 0.34, -0.820],
        handFwdWeight: 0.48,
        dorsalHintHand: vNorm([-0.46, 0.68, 0.56]),
      });

      const rotDeg = basisToEulerYXZDeg(S_edge, S_up, S_flat);
      const localPos = computeMountLocalPosition(S_edge, S_up, S_flat, 0.64, [0.0, 0.28, 0.0]);
      return {
        poseKey,
        assetId: 'fp_hands_v2_pose_pickaxe_grip',
        armR,
        armL,
        fingersR: buildCylindricalFingers(armR, { thShift: 2, curlScale: 1.02, hSpread: 0.98 }),
        thumbR: buildCylindricalThumb(armR),
        fingersL: buildOpenFingers(armL, [
          [28, 40, 26],
          [32, 44, 28],
          [36, 48, 30],
          [42, 52, 32],
        ], 0.95),
        thumbL: buildOpenThumb(armL),
        weapon: {
          assetId: 'c2_wep_tool_mithril_tip_mining_pickaxe',
          slotKey: 'pickaxe',
          gripSocket: 'pickaxe_grip_R',
          gripSide: 'R',
          anchorPos: gripCenterM,
          localPosition: localPos,
          localRotationDeg: rotDeg,
          localScale: [0.64, 0.64, 0.64],
          gripLocalPt: [0.0, 0.28, 0.0],
          basis: { bx: S_edge, by: S_up, bz: S_flat },
          mat4: basisToColMajor16(S_edge, S_up, S_flat, gripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 5. LANTERN_HOLD (Lifted Handle Carry Keeping Warm Light Clear of Crosshair)
     * -------------------------------------------------------------------- */
    case 'lantern_hold': {
      // Lifted right-hand top-ring hold so entire glowing brass lantern hangs cleanly in right foreground!
      const gripCenterM = [0.244, -0.022, -0.456];
      const lanternScale = 0.88;
      const lanternRotDeg = [4.0, -32.0, 2.0];
      const lanternBasis = basisFromEulerYXZDeg(...lanternRotDeg);
      const localPos = computeMountLocalPosition(lanternBasis.bx, lanternBasis.by, lanternBasis.bz, lanternScale, [0.0, 0.244, 0.0]);
      const lanternBaseM = vAdd(gripCenterM, localPos);

      // Anatomically natural right-hand ring grip:
      // +G_axis points pinky -> index/thumb (inward-left-up-back, matching W_arm seamlessly!)
      // so the back of the hand faces up-right-back and curled fingers cradle the iron loop from below!
      const ringAxisCam = vNorm([-0.74, 0.22, 0.64]);

      // Exclude lantern hood & glass body (y <= 0.224m) so curled fingers never clip into lantern roof!
      const lanternExcl = (vx, vy, vz) => {
        const pm = [vx * VOXEL_SIZE, vy * VOXEL_SIZE, vz * VOXEL_SIZE];
        const rel = vSub(pm, lanternBaseM);
        const loc = vScale(applyBasisInv(lanternBasis.bx, lanternBasis.by, lanternBasis.bz, rel), 1 / lanternScale);
        if (loc[1] >= 0.0 && loc[1] <= 0.222 && Math.abs(loc[0]) <= 0.068 && Math.abs(loc[2]) <= 0.068) {
          return true;
        }
        return false;
      };

      const armR = makeCylindricalArm({
        side: 'R',
        elbowM: [0.464, -0.365, -0.155],
        gripCenterM,
        G_axis: ringAxisCam,
        g0Hint: vNorm([0.52, 0.78, 0.34]),
        gripRadiusV: 2.85,
        dorsalHintArm: vNorm([0.52, 0.78, 0.34]),
        wristParams: { theta: -10, h: -6.2, rAdd: 8.6 },
        handOriginParams: { theta: -5, h: -2.0, rAdd: 3.6 },
        dHandTheta: 36,
        tHandTheta: 126,
        sleevePullback: 9.0,
        linenPullback: 4.6,
        strapPullback: 1.8,
        hiltClipBounds: [-14, 14],
        extraExclusionFn: lanternExcl,
      });

      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.422, -0.382, -0.158],
        wristM: [-0.282, -0.244, -0.348],
        dorsalHintArm: vNorm([-0.36, 0.78, 0.51]),
        handFwdHint: [0.28, 0.36, -0.890],
        handFwdWeight: 0.44,
        dorsalHintHand: vNorm([-0.34, 0.76, 0.55]),
      });

      return {
        poseKey,
        assetId: 'fp_hands_v2_pose_lantern_hold',
        armR,
        armL,
        fingersR: buildCylindricalFingers(armR, { thShift: 0, curlScale: 0.96, hSpread: 0.94 }),
        thumbR: buildCylindricalThumb(armR, {
          t0: [-18, 0.8, 3.0],
          t1: [-48, 4.8, 2.3],
          t2: [-86, 7.8, 2.1],
          t3: [-138, 5.8, 2.9],
          nailAxisW: 0.60,
          nailTh: -110,
        }),
        fingersL: buildOpenFingers(armL),
        thumbL: buildOpenThumb(armL),
        weapon: {
          assetId: 'pi_item_lantern_small',
          slotKey: 'lantern',
          gripSocket: 'lantern_handle_R',
          gripSide: 'R',
          anchorPos: gripCenterM,
          localPosition: localPos,
          localRotationDeg: lanternRotDeg,
          localScale: [lanternScale, lanternScale, lanternScale],
          gripLocalPt: [0.0, 0.244, 0.0],
          basis: lanternBasis,
          mat4: basisToColMajor16(lanternBasis.bx, lanternBasis.by, lanternBasis.bz, gripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 6. BOW_DRAW (Left Hand Holding Bow Riser Forward-Left + Right Hand on String/Nock!)
     * -------------------------------------------------------------------- */
    case 'bow_draw': {
      // Bow riser held forward-left with classic ~17 deg archer cant clearing center crosshair,
      // angled slightly forward-left so the taut white string leads naturally inward-right toward right draw hand!
      const bowGripCenterM = [-0.205, -0.104, -0.486];
      const B_up = vNorm([0.275, 0.952, -0.135]);
      // Bow local +X is the forward belly/riser; orient it forward-left so string (-X) aims toward right hand!
      const fwdHint = vNorm([-0.34, 0.06, -0.938]);
      const B_fwd = vNorm(vSub(fwdHint, vScale(B_up, vDot(fwdHint, B_up))));
      const B_side = vNorm(vCross(B_fwd, B_up));

      // LEFT hand grips the curved heartwood bow riser solidly!
      const armL = makeCylindricalArm({
        side: 'L',
        elbowM: [-0.430, -0.340, -0.175],
        gripCenterM: bowGripCenterM,
        G_axis: B_up,
        g0Hint: vNorm([-0.68, -0.05, 0.73]),
        gripRadiusV: 4.10,
        dorsalHintArm: vNorm([-0.74, 0.56, 0.37]),
        wristParams: { theta: -8, h: -6.2, rAdd: 8.4 },
        handOriginParams: { theta: -4, h: -2.0, rAdd: 3.6 },
        sleevePullback: 9.0,
        linenPullback: 4.6,
        strapPullback: 1.8,
        hiltClipBounds: [-20, 20],
      });

      // RIGHT hand poised cleanly close behind the bowstring nock (classic Mediterranean 3-finger draw hook!)
      const armR = makeOpenArm({
        side: 'R',
        elbowM: [0.388, -0.338, -0.148],
        wristM: [0.108, -0.146, -0.348],
        dorsalHintArm: vNorm([0.82, 0.42, 0.38]),
        handFwdHint: [-0.82, 0.14, -0.554],
        handFwdWeight: 0.56,
        // Dorsal faces outward-right so hooked index/middle/ring drawing fingers read crisply!
        dorsalHintHand: vNorm([0.84, 0.38, 0.39]),
        sleevePullback: 7.4,
        linenPullback: 2.8,
        strapPullback: 0.4,
      });

      const bowScale = 0.60;
      const bowGripLocalPt = [0.068, 0.760, 0.0];
      const rotDeg = basisToEulerYXZDeg(B_fwd, B_up, B_side);
      const localPos = computeMountLocalPosition(B_fwd, B_up, B_side, bowScale, bowGripLocalPt);

      return {
        poseKey,
        assetId: 'fp_hands_v2_pose_bow_draw',
        armR,
        armL,
        // Mediterranean draw hook: index/middle/ring curled firmly on string, pinky tucked
        fingersR: buildOpenFingers(armR, [
          [32, 58, 42],
          [34, 62, 44],
          [36, 62, 42],
          [56, 66, 44],
        ], 0.72),
        thumbR: buildOpenThumb(armR, [
          [4.2, 5.2, -1.0],
          [10.2, 8.6, -2.4],
          [15.8, 8.8, -4.4],
          [20.2, 7.0, -6.2],
        ]),
        fingersL: buildCylindricalFingers(armL, { thShift: 0, curlScale: 0.96, hSpread: 0.98 }),
        thumbL: buildCylindricalThumb(armL),
        weapon: {
          assetId: 'c2_wep_emeraldbough_heartwood_longbow',
          slotKey: 'bow',
          gripSocket: 'bow_riser_L',
          gripSide: 'L',
          anchorPos: bowGripCenterM,
          localPosition: localPos,
          localRotationDeg: rotDeg,
          localScale: [bowScale, bowScale, bowScale],
          gripLocalPt: bowGripLocalPt,
          basis: { bx: B_fwd, by: B_up, bz: B_side },
          mat4: basisToColMajor16(B_fwd, B_up, B_side, bowGripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 7. ITEM_HOLD (Consumable / Ration / Map Natural Cradled Inspect Pose)
     * -------------------------------------------------------------------- */
    case 'item_hold': {
      const gripCenterM = [0.195, -0.172, -0.432];
      const itemRotDeg = [18.0, -22.0, 8.0];
      const itemBasis = basisFromEulerYXZDeg(...itemRotDeg);

      // Right hand cupped palm-upward-inward cradling the consumable from underneath!
      const armR = makeOpenArm({
        side: 'R',
        elbowM: [0.435, -0.376, -0.152],
        wristM: [0.225, -0.228, -0.362],
        dorsalHintArm: vNorm([0.58, -0.34, 0.74]),
        handFwdHint: [-0.26, 0.36, -0.896],
        handFwdWeight: 0.46,
        // Supinated palm-upward cradle (dorsal points down-outward-back)
        dorsalHintHand: vNorm([0.52, -0.62, 0.58]),
        sleevePullback: 7.4,
        linenPullback: 2.8,
        strapPullback: 0.4,
      });

      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.415, -0.376, -0.156],
        wristM: [-0.246, -0.224, -0.368],
        dorsalHintArm: vNorm([-0.42, 0.72, 0.55]),
        handFwdHint: [0.36, 0.38, -0.852],
        handFwdWeight: 0.46,
        dorsalHintHand: vNorm([-0.42, 0.68, 0.60]),
      });

      const localPos = computeMountLocalPosition(itemBasis.bx, itemBasis.by, itemBasis.bz, 0.58, [0.0, 0.015, 0.0]);
      return {
        poseKey,
        assetId: 'fp_hands_v2_pose_item_hold',
        armR,
        armL,
        fingersR: buildOpenFingers(armR, [
          [22, 30, 18],
          [24, 34, 20],
          [28, 38, 22],
          [32, 42, 24],
        ], 1.15),
        thumbR: buildOpenThumb(armR, [
          [4.5, 6.0, -0.8],
          [11.2, 10.8, -1.4],
          [17.6, 12.2, -2.4],
          [22.8, 11.4, -3.6],
        ]),
        fingersL: buildOpenFingers(armL),
        thumbL: buildOpenThumb(armL),
        weapon: {
          assetId: 'c6_feast_wheat_ear_round_boule',
          slotKey: 'ration',
          gripSocket: 'item_cradle_R',
          gripSide: 'R',
          anchorPos: gripCenterM,
          localPosition: localPos,
          localRotationDeg: itemRotDeg,
          localScale: [0.58, 0.58, 0.58],
          gripLocalPt: [0.0, 0.015, 0.0],
          basis: itemBasis,
          mat4: basisToColMajor16(itemBasis.bx, itemBasis.by, itemBasis.bz, gripCenterM),
        },
      };
    }

    /* ----------------------------------------------------------------------
     * 8. OPEN_IDLE (Unarmed / Empty Relaxed Asymmetric Adventurer Idle)
     * -------------------------------------------------------------------- */
    case 'open_idle':
    default: {
      const armR = makeOpenArm({
        side: 'R',
        elbowM: [0.448, -0.368, -0.150],
        wristM: [0.258, -0.214, -0.362],
        dorsalHintArm: vNorm([0.38, 0.78, 0.49]),
        handFwdHint: [-0.32, 0.42, -0.849],
        handFwdWeight: 0.46,
        dorsalHintHand: vNorm([0.36, 0.76, 0.54]),
      });

      const armL = makeOpenArm({
        side: 'L',
        elbowM: [-0.422, -0.374, -0.156],
        wristM: [-0.274, -0.236, -0.354],
        dorsalHintArm: vNorm([-0.36, 0.78, 0.51]),
        handFwdHint: [0.28, 0.38, -0.881],
        handFwdWeight: 0.44,
        dorsalHintHand: vNorm([-0.34, 0.76, 0.55]),
      });

      return {
        poseKey: 'open_idle',
        assetId: 'fp_hands_v2_pose_open_idle',
        armR,
        armL,
        fingersR: buildOpenFingers(armR, [
          [22, 34, 24],
          [28, 40, 26],
          [34, 46, 28],
          [40, 52, 30],
        ], 1.0),
        thumbR: buildOpenThumb(armR),
        fingersL: buildOpenFingers(armL),
        thumbL: buildOpenThumb(armL),
        weapon: null,
      };
    }
  }
}

export const ALL_POSE_KEYS = [
  'weapon_grip',
  'bucket_carry',
  'staff_channel',
  'pickaxe_grip',
  'lantern_hold',
  'bow_draw',
  'item_hold',
  'open_idle',
];

export const ALL_GLOVE_TIERS = [
  'none',
  'half_finger',
  'full_leather',
];

export const EXPECTED_BONE_NAMES = [
  'root',
  'forearm_R', 'wrist_R', 'hand_R', 'thumb_R', 'fingers_R',
  'forearm_L', 'wrist_L', 'hand_L', 'thumb_L', 'fingers_L',
];

export const FP_HANDS_V2_SYNC_CHANNELS = Object.freeze({
  skin_living: {
    channelIndex: 1,
    semanticMaterialIds: [32],
    layerPrefixes: ['BareHands_'],
    shaderUniforms: ['skin_override_enabled', 'skin_living_tint'],
    tpTarget: 'avatar_head_hands_skin_living',
    neverTagWardrobeChannel: true,
  },
  sleeve_cuff: {
    channelIndex: 2,
    semanticMaterialIds: [12, 13, 10],
    layerPrefixes: ['SleeveCuff_', 'LinenCuff_', 'SleeveTrim_'],
    shaderUniforms: ['wardrobe_sleeve_tint', 'wardrobe_trim_tint'],
    tpTarget: 'torso_outer_garment',
    supportsRegionalDyePalette: true,
  },
  bracer_lr: {
    channelIndex: 3,
    semanticMaterialIds: [14, 10, 9],
    layerPrefixes: [
      'BareWristStrap_',
      'BareWristBuckle_',
      'GloveHalfFinger_Cuff_',
      'GloveFullLeather_Cuff_',
    ],
    asymmetricSides: ['L', 'R'],
    shaderUniforms: ['wardrobe_vambrace_tint', 'wardrobe_trim_tint'],
    tpTarget: 'forearm_l_and_forearm_r_bracers',
    supportsAsymmetricSteppeFalconer: true,
  },
  glove_tier: {
    channelIndex: 4,
    tiers: ALL_GLOVE_TIERS,
    layerPrefixes: ['BareWristStrap_', 'GloveHalfFinger_', 'GloveFullLeather_'],
    mutuallyExclusive: true,
    supportsCustomDyePalette: true,
    tpTarget: 'hand_l_and_hand_r_gloves',
  },
  equipment_instance: {
    channelIndex: 5,
    poses: ALL_POSE_KEYS,
    tpSockets: ['grip.R', 'grip.L'],
    motionV2CombatSetCount: 14,
    tpTarget: 'WeaponSocket_grip_R_and_WeaponSocket_grip_L',
  },
  wetness_film: {
    channelIndex: 6,
    range: [0.0, 1.0],
    shaderUniforms: ['wetness_factor', 'instance_wetness'],
    standardMaterialProperties: ['albedo_color', 'roughness', 'clearcoat', 'clearcoat_roughness'],
    tpTarget: 'body_garments_and_held_weapons',
  },
});

export function getGloveLayerVisibility(gloveTier) {
  if (!ALL_GLOVE_TIERS.includes(gloveTier)) {
    throw new Error(`Unsupported glove tier: ${gloveTier}`);
  }
  const alwaysVisible = ['BareHands_', 'SleeveCuff_', 'LinenCuff_', 'SleeveTrim_'];
  if (gloveTier === 'none') {
    return {
      visiblePrefixes: [...alwaysVisible, 'BareWristStrap_', 'BareWristBuckle_'],
      hiddenPrefixes: ['GloveHalfFinger_', 'GloveFullLeather_'],
    };
  }
  if (gloveTier === 'half_finger') {
    return {
      visiblePrefixes: [...alwaysVisible, 'GloveHalfFinger_'],
      hiddenPrefixes: ['BareWristStrap_', 'BareWristBuckle_', 'GloveFullLeather_'],
    };
  }
  return {
    visiblePrefixes: [...alwaysVisible, 'GloveFullLeather_'],
    hiddenPrefixes: ['BareWristStrap_', 'BareWristBuckle_', 'GloveHalfFinger_'],
  };
}

export function buildFpHandsMatrix24() {
  const poses = [];
  const combos = [];
  const channelKeys = Object.keys(FP_HANDS_V2_SYNC_CHANNELS);

  for (const poseKey of ALL_POSE_KEYS) {
    const spec = buildPoseSpec(poseKey);
    const gripAnchor = spec.weapon
      ? {
          assetId: spec.weapon.assetId,
          slotKey: spec.weapon.slotKey,
          gripSocket: spec.weapon.gripSocket,
          gripSide: spec.weapon.gripSide,
          anchorPos: spec.weapon.anchorPos.map(r4),
          localPosition: spec.weapon.localPosition,
          localRotationDeg: spec.weapon.localRotationDeg,
          localScale: spec.weapon.localScale,
        }
      : {
          assetId: null,
          slotKey: 'empty',
          gripSocket: 'none',
          gripSide: 'both',
          anchorPos: [0, 0, 0],
          localPosition: [0, 0, 0],
          localRotationDeg: [0, 0, 0],
          localScale: [1, 1, 1],
        };

    poses.push({
      poseKey,
      assetId: spec.assetId,
      voxelSizeMeters: VOXEL_SIZE,
      nearClipMaxZM: NEAR_CLIP_MAX_Z_M,
      boneCount: EXPECTED_BONE_NAMES.length,
      gripAnchor,
    });

    for (const gloveTier of ALL_GLOVE_TIERS) {
      const layerVis = getGloveLayerVisibility(gloveTier);
      combos.push({
        comboId: `${poseKey}__${gloveTier}`,
        poseKey,
        assetId: spec.assetId,
        gloveTier,
        voxelSizeMeters: VOXEL_SIZE,
        visibleLayerPrefixes: layerVis.visiblePrefixes,
        hiddenLayerPrefixes: layerVis.hiddenPrefixes,
        gripAnchor,
        syncChannels: channelKeys,
        supportsSkinLivingOverride: true,
        supportsAsymmetricBracerLR: true,
        supportsGloveDyePalette: true,
        supportsWetnessFilm: true,
      });
    }
  }

  return {
    schema: 'seed_fp_hands_v2_matrix_24',
    version: 2,
    voxelSizeMeters: VOXEL_SIZE,
    nearClipMaxZM: NEAR_CLIP_MAX_Z_M,
    poseCount: poses.length,
    gloveTierCount: ALL_GLOVE_TIERS.length,
    comboCount: combos.length,
    poses,
    gloveTiers: [...ALL_GLOVE_TIERS],
    syncChannels: FP_HANDS_V2_SYNC_CHANNELS,
    combos,
  };
}

/* ==========================================================================
 * 6. BASE ANATOMICAL SCULPTING (SEPARATED INTO MODULAR LAYERS & BONES)
 * ========================================================================== */

function isExcludedVoxel(arm, x, y, z, padR = 0.14) {
  if (arm.extraExclusionFn && arm.extraExclusionFn(x, y, z)) return true;
  if (arm.mode !== 'cylindrical') return false;
  const rel = [x - arm.gripCenter[0], y - arm.gripCenter[1], z - arm.gripCenter[2]];
  const h = vDot(rel, arm.G_axis);
  const [hLo, hHi] = arm.hiltClipBounds || [-24, 22];
  if (h < hLo || h > hHi) return false;
  const perp = vSub(rel, vScale(arm.G_axis, h));
  return vLen(perp) < arm.gripRadiusV - padR;
}

function sculptArmSleeveAndForearm(arm, baseGrid, strapGrid) {
  const { elbow, armLen, T_arm, D_arm, W_arm, side } = arm;

  const coreRadii = (s) => {
    const t = clamp(s / armLen, 0, 1);
    const brachio = Math.sin(clamp(t * 1.45, 0, 1) * Math.PI);
    const rd = 8.45 - 2.65 * Math.pow(t, 0.88) + brachio * 0.72;
    const rw = 9.55 - 1.95 * Math.pow(t, 0.85) + brachio * 0.82;
    return [rd, rw];
  };

  const sSleeveEnd = armLen - arm.sleevePullback;
  const sLinenEnd = armLen - arm.linenPullback;
  const sStrapMid = armLen - arm.strapPullback;

  const box = emptyAabb();
  for (const frac of [-0.06, 0.25, 0.5, 0.75, 1.05]) {
    expandAabb(box, vAdd(elbow, vScale(T_arm, armLen * frac)), 16);
  }

  baseGrid.forBox(box.lo, box.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.14)) return;
    const dx = x - elbow[0];
    const dy = y - elbow[1];
    const dz = z - elbow[2];
    const s = dx * T_arm[0] + dy * T_arm[1] + dz * T_arm[2];
    if (s < -6.0 || s > armLen + 3.4) return;

    const d = dx * D_arm[0] + dy * D_arm[1] + dz * D_arm[2];
    const lat = dx * W_arm[0] + dy * W_arm[1] + dz * W_arm[2];
    const theta = Math.atan2(lat, d);
    const [coreRd, coreRw] = coreRadii(s);
    const ellipCore = Math.hypot(d / coreRd, lat / coreRw);

    const sx = Math.round(s * 1.2);
    const sy = Math.round(theta * 18);
    const sz = Math.round(d + lat);

    // A. Tailored Royal-Blue Sleeve + Woven Gold Heraldic Chevron Band
    if (s <= sSleeveEnd) {
      const pleat = 0.50 * Math.cos(5 * theta + 0.08 * s) + 0.22 * Math.cos(3 * theta - 0.10 * s);
      const flare = s > sSleeveEnd - 10 ? (s - (sSleeveEnd - 10)) * 0.055 : 0;
      const isGoldBand = s >= sSleeveEnd - 6.6 && s <= sSleeveEnd - 1.8;
      const isPiping = (s >= sSleeveEnd - 7.8 && s < sSleeveEnd - 6.6) || (s > sSleeveEnd - 1.8);
      const relief = isGoldBand ? 0.30 : isPiping ? 0.16 : 0;

      const sRd = coreRd + 2.05 + flare + pleat + relief;
      const sRw = coreRw + 2.20 + flare + pleat + relief;
      const ellipS = Math.hypot(d / sRd, lat / sRw);

      if (s <= 2.0 && ellipS <= 1.0) {
        const b = ellipCore < 0.72 ? sleevePiping : pleat < -0.15 ? sleeveFold : sleeveMain;
        baseGrid.set(x, y, z, b(sx, sy, sz), 'fabric', 'SleeveCuff', side, 'forearm', 'sleeve');
        return;
      }

      if (ellipS <= 1.0 && ellipCore >= 0.78) {
        if (isGoldBand) {
          const u = ((Math.round(theta * 20) % 6) + 6) % 6;
          const v = Math.round((s - (sSleeveEnd - 6.6)) * 1.0);
          const isEdgeLine = v === 0 || v === 4;
          const isChevron = Math.abs(u - 3) === Math.abs(v - 2);
          const isCenterGem = u === 3 && v === 2;
          if (isEdgeLine || isCenterGem) {
            baseGrid.set(x, y, z, goldBright(sx, sy, sz), 'brass', 'SleeveTrim', side, 'forearm', 'sleeve_trim');
          } else if (isChevron) {
            baseGrid.set(x, y, z, goldMain(sx, sy, sz), 'brass', 'SleeveTrim', side, 'forearm', 'sleeve_trim');
          } else {
            baseGrid.set(x, y, z, sleeveFold(sx, sy, sz), 'silk', 'SleeveCuff', side, 'forearm', 'sleeve');
          }
          return;
        }
        if (isPiping) {
          baseGrid.set(x, y, z, sleevePiping(sx, sy, sz), 'fabric', 'SleeveCuff', side, 'forearm', 'sleeve');
          return;
        }
        const b = pleat < -0.22 ? sleeveFold : pleat > 0.28 ? sleeveLight : sleeveMain;
        baseGrid.set(x, y, z, b(sx, sy, sz), 'fabric', 'SleeveCuff', side, 'forearm', 'sleeve');
        return;
      }
    }

    // B. Crisp Fitted Folded Ivory-Linen Under-Cuff
    if (s >= sSleeveEnd - 2.0 && s <= sLinenEnd) {
      const gather = 0.22 * Math.cos(8 * theta + 0.08 * s);
      const rimRoll = s > sLinenEnd - 1.2 ? 0.22 : 0;
      const lRd = coreRd + 1.28 + gather + rimRoll;
      const lRw = coreRw + 1.40 + gather + rimRoll;
      const ellipL = Math.hypot(d / lRd, lat / lRw);
      if (ellipL <= 1.0 && ellipCore >= 0.80) {
        const b = gather < -0.05 || s > sLinenEnd - 0.7 ? linenFold : rimRoll > 0 ? linenBright : linenMain;
        baseGrid.set(x, y, z, b(sx, sy, sz), 'silk', 'LinenCuff', side, 'forearm', 'linen_cuff');
        return;
      }
    }

    // C. Sleek Smoked-Espresso Minimalist Wrist Band + Brass Buckle (Strictly in Separate BareWristStrap Layer!)
    if (Math.abs(s - sStrapMid) <= 1.65) {
      const isBevelEdge = Math.abs(s - sStrapMid) >= 1.15;
      const targetTheta = side === 'R' ? 0.58 : 0.35;
      const dBuckleS = Math.abs(s - sStrapMid);
      const dBuckleU = Math.abs((theta - targetTheta) * (coreRw + 1.0));
      const isBuckle = dBuckleS <= 1.35 && dBuckleU <= 1.55;
      const add = isBuckle ? 1.75 : isBevelEdge ? 1.25 : 1.15;
      const ellipSt = Math.hypot(d / (coreRd + add), lat / (coreRw + add));
      if (ellipSt <= 1.0 && ellipCore > 1.0) {
        if (isBuckle && ellipSt >= 0.80) {
          const isBar = dBuckleS < 0.48 || dBuckleU > 0.82 || dBuckleS > 0.85;
          strapGrid.set(
            x, y, z,
            (isBar ? brassBright : gloveDeep)(sx, sy, sz),
            isBar ? 'brass' : 'leather',
            isBar ? 'BareWristBuckle' : 'BareWristStrap',
            side,
            'forearm',
            'wrist_strap'
          );
        } else {
          strapGrid.set(
            x, y, z,
            (isBevelEdge ? gloveDeep : gloveMain)(sx, sy, sz),
            'leather',
            'BareWristStrap',
            side,
            'forearm',
            'wrist_strap'
          );
        }
      }
    }

    // D. Solid anatomical bare forearm core (ALWAYS present in BareHands layer!)
    if (s > 1.5 && s <= armLen + 3.0 && ellipCore <= 1.0 && !isExcludedVoxel(arm, x, y, z, 0.14)) {
      const b = d < -2.2 ? skinPalm : d > 2.6 ? skinLit : skinBase;
      baseGrid.set(x, y, z, b(x, y, z), 'skin_living', 'BareHands', side, 'forearm', 'forearm_skin');
    }
  });
}

function sculptWristBridge(arm, grid) {
  const { wrist, T_arm, D_arm, W_arm, handOrigin, T_hand, D_hand, W_hand, side, mode, gripRadiusV } = arm;
  const wStart = vAdd(wrist, vScale(T_arm, -4.5));
  const wEnd = mode === 'cylindrical'
    ? arm.cylPt(16, -0.5, gripRadiusV + 2.8)
    : vAdd(handOrigin, vScale(T_hand, 4.4));
  const span = vSub(wEnd, wStart);
  const spanLen = vLen(span);
  const T_w = vNorm(span);
  // Strict Gram-Schmidt orthonormalization guarantees zero shear on arbitrary hand poses!
  const rawD = vAdd(D_arm, D_hand);
  const dBase = vLen(rawD) > 0.15 ? rawD : D_arm;
  const dProj = vSub(dBase, vScale(T_w, vDot(dBase, T_w)));
  const D_w = vLen(dProj) > 1e-4 ? vNorm(dProj) : vNorm(vSub(D_arm, vScale(T_w, vDot(D_arm, T_w))));
  const W_w = vNorm(vScale(vCross(D_w, T_w), arm.sgn));

  const box = emptyAabb();
  expandAabb(box, wStart, 12);
  expandAabb(box, wEnd, 12);

  grid.forBox(box.lo, box.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.14)) return;
    const dx = x - wStart[0];
    const dy = y - wStart[1];
    const dz = z - wStart[2];
    const s = dx * T_w[0] + dy * T_w[1] + dz * T_w[2];
    if (s < -1.5 || s > spanLen + 2.0) return;

    const t = clamp(s / spanLen, 0, 1);
    const d = dx * D_w[0] + dy * D_w[1] + dz * D_w[2];
    const lat = dx * W_w[0] + dy * W_w[1] + dz * W_w[2];

    const rd = 5.75 - 0.65 * t;
    const rw = 7.65 + 1.45 * t;

    const ulnarD = Math.hypot((s - spanLen * 0.36) * 0.45, (lat + 5.9) * 0.52, (d - 2.3) * 0.55);
    const ulnarBump = ulnarD < 2.1 ? 0.60 * (1 - ulnarD / 2.1) : 0;

    const rNorm = Math.hypot(d / (rd + ulnarBump), lat / (rw + ulnarBump * 0.6));
    const endCap = s < 0 ? Math.abs(s) / 2.0 : s > spanLen ? (s - spanLen) / 2.6 : 0;
    if (rNorm * rNorm + endCap * endCap <= 1.0) {
      const existing = grid.get(x, y, z);
      if (existing && (existing.tag === 'sleeve' || existing.tag === 'sleeve_trim' || existing.tag === 'linen_cuff')) return;
      const isCrease = Math.abs(s - spanLen * 0.55) < 0.85 && d < -3.2;
      const isBoneHighlight = ulnarBump > 0.32 && d > 1.8;
      const b = isCrease ? skinCrease : isBoneHighlight ? skinTendon : d < -2.2 ? skinPalm : d > 2.4 ? skinLit : skinBase;
      const bone = t < 0.42 ? 'forearm' : 'hand';
      grid.set(x, y, z, b(x, y, z), 'skin_living', 'BareHands', side, bone, 'wrist_skin');
    }
  });
}

function sculptCylindricalPalm(arm, grid, fingers) {
  const { gripCenter, gripRadiusV, G_axis, G_0, G_90, side } = arm;

  const box = emptyAabb();
  for (const th of [-30, 15, 60, 110]) {
    for (const h of [-10, 0, 10]) {
      expandAabb(box, arm.cylPt(th, h, gripRadiusV + 5.0), 6);
    }
  }

  const knuckles = fingers.map((f) => ({ pt: f.pMcp, r: f.rMcp * 1.22 }));

  grid.forBox(box.lo, box.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.14)) return;
    const rel = [x - gripCenter[0], y - gripCenter[1], z - gripCenter[2]];
    const h = vDot(rel, G_axis);
    const perp = vSub(rel, vScale(G_axis, h));
    const r = vLen(perp);
    if (r < gripRadiusV - 0.14 || r > gripRadiusV + 10.5) return;

    const c0 = vDot(perp, G_0);
    const c90 = vDot(perp, G_90);
    const thetaDeg = Math.atan2(c90, c0) / DEG;

    let inKnuckle = false;
    let onKnuckleCrest = false;
    for (const k of knuckles) {
      const kd = Math.hypot(x - k.pt[0], y - k.pt[1], z - k.pt[2]) / k.r;
      if (kd <= 1.0) {
        inKnuckle = true;
        if (kd >= 0.48 && r > gripRadiusV + 2.0) onKnuckleCrest = true;
      }
    }

    let inPalm = false;
    let isTendon = false;
    let isTendonValley = false;
    let isThenar = false;

    if (thetaDeg >= -28 && thetaDeg <= 112) {
      const tArc = clamp((thetaDeg + 20) / 126, 0, 1);

      const hTop = 5.8 + 4.3 * Math.pow(tArc, 0.72);
      const hBot = -8.8 - 0.9 * Math.pow(tArc, 0.85);
      const hMid = (hTop + hBot) * 0.5;
      const hHalf = (hTop - hBot) * 0.5;
      const uH = (h - hMid) / (hHalf || 1);

      if (Math.abs(uH) <= 1.04) {
        const thetaMax = 109 - 0.14 * (h - 2.0) * (h - 2.0);
        const thetaMin = -24 + 0.08 * Math.max(0, -h) * Math.max(0, -h);

        if (thetaDeg >= thetaMin - 4 && thetaDeg <= thetaMax + 4) {
          const edgeRound = Math.pow(clamp(Math.abs(uH), 0, 1), 2.4);
          const archProf = Math.sqrt(Math.max(0, 1 - edgeRound));

          const tendonVal = Math.max(
            Math.exp(-Math.pow((h - 7.9) * 0.76, 2)),
            Math.exp(-Math.pow((h - 2.7) * 0.76, 2)),
            Math.exp(-Math.pow((h + 2.6) * 0.76, 2)),
            Math.exp(-Math.pow((h + 7.6) * 0.76, 2))
          );
          const tendonBump = tArc > 0.20 && tArc < 0.94 ? 0.42 * tendonVal : 0;

          const thenar = 1.55 * Math.exp(
            -Math.pow((thetaDeg + 6) / 24, 2) - Math.pow((h - 2.2) / 4.2, 2)
          );
          const hypothenar = 1.05 * Math.exp(
            -Math.pow((thetaDeg - 12) / 28, 2) - Math.pow((h + 5.5) / 3.4, 2)
          );

          const baseThick = (5.25 - 0.75 * tArc + tendonBump + thenar * 0.52 + hypothenar * 0.45) * archProf;
          const endPad = thetaDeg < thetaMin
            ? (thetaMin - thetaDeg) / 7.5
            : thetaDeg > thetaMax
              ? (thetaDeg - thetaMax) / 6.5
              : 0;
          const rInner = gripRadiusV - 0.10 + endPad * 1.1;
          const rOuter = gripRadiusV + Math.max(1.2, baseThick - endPad * 1.4);

          if (r >= rInner && r <= rOuter) {
            inPalm = true;
            if (r > rOuter - 0.90 && tendonBump > 0.24) isTendon = true;
            else if (r > rOuter - 0.90 && tArc > 0.35 && tArc < 0.88 && tendonVal < 0.18) isTendonValley = true;
            if (thenar > 0.80 && thetaDeg < 12) isThenar = true;
          }
        }
      }
    }

    const webPt = arm.cylPt(-20, 5.8, gripRadiusV + 2.65);
    const inWeb = Math.hypot(x - webPt[0], y - webPt[1], z - webPt[2]) <= 3.05;

    if (!inPalm && !inKnuckle && !inWeb) return;

    const existing = grid.get(x, y, z);
    if (existing && (existing.tag === 'sleeve' || existing.tag === 'sleeve_trim' || existing.tag === 'linen_cuff')) return;

    let b = skinBase;
    if (onKnuckleCrest) b = skinKnuckle;
    else if (isTendon) b = skinTendon;
    else if (isTendonValley) b = skinWarm;
    else if (r > gripRadiusV + 4.1) b = skinLit;
    else if (isThenar) b = skinWarm;
    else if (r < gripRadiusV + 1.3) b = skinPalm;

    grid.set(x, y, z, b(x, y, z), 'skin_living', 'BareHands', side, 'hand', inKnuckle ? 'knuckle_skin' : 'palm_skin');
  });
}

function sculptOpenPalm(arm, grid, fingers) {
  const { handOrigin, T_hand, D_hand, W_hand, side } = arm;
  const box = emptyAabb();
  for (const s of [-3, 10, 23]) {
    expandAabb(box, vAdd(handOrigin, vScale(T_hand, s)), 15);
  }
  const knuckles = fingers.map((f) => ({ pt: f.pMcp, r: f.rMcp * 1.24 }));

  grid.forBox(box.lo, box.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.14)) return;
    const dx = x - handOrigin[0];
    const dy = y - handOrigin[1];
    const dz = z - handOrigin[2];
    const s = dx * T_hand[0] + dy * T_hand[1] + dz * T_hand[2];
    const lat = dx * W_hand[0] + dy * W_hand[1] + dz * W_hand[2];
    const d = dx * D_hand[0] + dy * D_hand[1] + dz * D_hand[2];

    let inKnuckle = false;
    let onKnuckleCrest = false;
    for (const k of knuckles) {
      const kd = Math.hypot(x - k.pt[0], y - k.pt[1], z - k.pt[2]) / k.r;
      if (kd <= 1.0) {
        inKnuckle = true;
        if (kd >= 0.48 && vDot(vSub([x, y, z], k.pt), D_hand) > 0.30) onKnuckleCrest = true;
      }
    }

    let inPalm = false;
    let isHollow = false;
    let isTendon = false;
    let isTendonValley = false;
    if (s >= -2.5 && s <= 20.6) {
      const t = clamp(s / 19.6, 0, 1);
      const distalLimit = 19.8 - 0.036 * (lat - 1.5) * (lat - 1.5);
      if (s <= distalLimit + 1.0) {
        const halfW = 8.1 + 2.55 * Math.pow(t, 0.72);
        const uW = lat / halfW;
        if (Math.abs(uW) <= 1.06) {
          const arch = 0.95 * Math.max(0, 1 - uW * uW);
          const dShifted = d - arch;

          const tendonVal = Math.max(
            Math.exp(-Math.pow((lat - 7.4) * 0.78, 2)),
            Math.exp(-Math.pow((lat - 2.4) * 0.78, 2)),
            Math.exp(-Math.pow((lat + 2.6) * 0.78, 2)),
            Math.exp(-Math.pow((lat + 7.4) * 0.78, 2))
          );
          const tendonBump = t > 0.16 && t < 0.94 ? 0.44 * tendonVal : 0;
          const dorsalCap = 3.85 - 0.55 * t + tendonBump;

          const cupDepth = 1.20 * Math.sin(t * Math.PI) * Math.max(0, 1 - uW * uW * 1.25);
          const thenarPad = 2.45 * Math.exp(-Math.pow((s - 7.4) / 5.8, 2) - Math.pow((lat - 6.0) / 4.2, 2));
          const hypothenarPad = 1.48 * Math.exp(-Math.pow((s - 7.0) / 5.4, 2) - Math.pow((lat + 6.6) / 3.8, 2));
          const distalPad = 0.78 * Math.exp(-Math.pow((s - 18.2) / 2.6, 2));
          const palmarCap = 3.50 - cupDepth + thenarPad + hypothenarPad + distalPad;

          const edgeRound = Math.pow(clamp(Math.abs(uW), 0, 1), 2.5);
          const dTop = dorsalCap * Math.sqrt(Math.max(0, 1 - edgeRound));
          const dBot = -palmarCap * Math.sqrt(Math.max(0, 1 - edgeRound));

          const sEndPad = s < 0 ? Math.abs(s) / 2.6 : s > distalLimit ? (s - distalLimit) / 1.9 : 0;
          if (dShifted <= dTop - sEndPad * 1.25 && dShifted >= dBot + sEndPad * 1.25) {
            inPalm = true;
            if (dShifted < dBot + 1.4 && cupDepth > 0.5 && thenarPad < 0.8 && hypothenarPad < 0.5) isHollow = true;
            if (dShifted > dTop - 0.85 && tendonBump > 0.24) isTendon = true;
            else if (dShifted > dTop - 0.85 && t > 0.3 && t < 0.85 && tendonVal < 0.18) isTendonValley = true;
          }
        }
      }
    }

    const webD = Math.hypot((s - 12.2) / 5.2, (lat - 8.8) / 3.2, (d + 1.0) / 2.5);
    const inWeb = webD <= 1.0;

    if (!inPalm && !inKnuckle && !inWeb) return;

    const existing = grid.get(x, y, z);
    if (existing && (existing.tag === 'sleeve' || existing.tag === 'sleeve_trim' || existing.tag === 'linen_cuff')) return;

    let b = skinBase;
    if (onKnuckleCrest) b = skinKnuckle;
    else if (isHollow) b = skinPalm;
    else if (isTendon) b = skinTendon;
    else if (isTendonValley) b = skinWarm;
    else if (d > 2.4) b = skinLit;
    else if (d < -2.6) b = skinPalm;
    else if (d < -0.8) b = skinWarm;

    grid.set(x, y, z, b(x, y, z), 'skin_living', 'BareHands', side, 'hand', inKnuckle ? 'knuckle_skin' : 'palm_skin');
  });
}

function sculptThumb(arm, thumb, grid) {
  const { side, handOrigin, D_hand } = arm;
  const { p0, p1, p2, p3, segments, nailDir } = thumb;

  const box = emptyAabb();
  for (const pt of [p0, p1, p2, p3]) expandAabb(box, pt, 5);

  grid.forBox(box.lo, box.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.20)) return;

    let hit = false;
    let bestSeg = null;
    let bestT = 0;
    let bestNorm = Infinity;
    let bestR = 1;

    for (const seg of segments) {
      const { dist, rad, t } = computeCapsuleDist(x, y, z, seg.a, seg.b, seg.rA, seg.rB);
      if (dist <= rad) {
        const nd = dist / rad;
        if (nd < bestNorm) {
          bestNorm = nd;
          hit = true;
          bestSeg = seg;
          bestT = t;
          bestR = rad;
        }
      }
    }

    const ipD = Math.hypot(x - p2[0], y - p2[1], z - p2[2]);
    const nearIp = ipD <= 1.92;
    if (nearIp) hit = true;
    if (!hit) return;

    const segC = bestSeg ? vLerp(bestSeg.a, bestSeg.b, bestT) : p2;
    const off = vSub([x, y, z], segC);
    const nailAlign = vDot(off, nailDir);

    if (bestSeg?.kind === 'distal' && bestT >= 0.44 && bestT <= 0.92 && nailAlign >= bestR * 0.46) {
      const nb = bestT > 0.78 ? skinNailTip : skinNail;
      grid.set(x, y, z, nb(x, y, z), 'skin_living', 'BareHands', side, 'thumb', 'thumb_nail');
      return;
    }

    const dRel = vDot(vSub([x, y, z], handOrigin), D_hand);
    let b = skinBase;
    if (nearIp && nailAlign > 0.22) b = skinKnuckle;
    else if (bestSeg?.kind === 'distal' && bestT > 0.70 && nailAlign < -0.15) b = skinKnuckle;
    else if (nailAlign > 0.50 || dRel > 1.5) b = skinLit;
    else if (nailAlign < -0.45) b = skinPalm;
    else b = skinWarm;

    const bone = bestSeg?.kind === 'metacarpal' ? 'hand' : 'thumb';
    grid.set(x, y, z, b(x, y, z), 'skin_living', 'BareHands', side, bone, 'thumb_skin');
  });
}

function sculptFingers(arm, fingers, grid) {
  const { side } = arm;
  const box = emptyAabb();
  for (const f of fingers) {
    for (const pt of [f.pRoot, f.pMcp, f.pPip, f.pDip, f.pTip]) {
      expandAabb(box, pt, 4);
    }
  }

  grid.forBox(box.lo, box.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.22)) return;

    let chosenF = null;
    let chosenSeg = null;
    let chosenT = 0;
    let bestNorm = Infinity;
    let secondBestNorm = Infinity;
    let bestR = 1;

    for (const f of fingers) {
      let fMinNorm = Infinity;
      let fSeg = null;
      let fT = 0;
      let fR = 1;
      for (const seg of f.segments) {
        const { dist, rad, t } = computeCapsuleDist(x, y, z, seg.a, seg.b, seg.rA, seg.rB);
        const nd = dist / rad;
        if (nd < fMinNorm) {
          fMinNorm = nd;
          fSeg = seg;
          fT = t;
          fR = rad;
        }
      }
      const pipD = Math.hypot(x - f.pPip[0], y - f.pPip[1], z - f.pPip[2]) / (f.rPip + 0.16);
      if (pipD < fMinNorm) {
        fMinNorm = pipD;
        fSeg = { kind: 'pip_knuckle', a: f.pPip, b: f.pPip, dorsal: f.dorsal1 };
        fT = 0.5;
        fR = f.rPip + 0.16;
      }
      const dipD = Math.hypot(x - f.pDip[0], y - f.pDip[1], z - f.pDip[2]) / (f.rDip + 0.12);
      if (dipD < fMinNorm) {
        fMinNorm = dipD;
        fSeg = { kind: 'dip_knuckle', a: f.pDip, b: f.pDip, dorsal: f.dorsal2 };
        fT = 0.5;
        fR = f.rDip + 0.12;
      }

      if (fMinNorm < bestNorm) {
        secondBestNorm = bestNorm;
        bestNorm = fMinNorm;
        chosenF = f;
        chosenSeg = fSeg;
        chosenT = fT;
        bestR = fR;
      } else if (fMinNorm < secondBestNorm) {
        secondBestNorm = fMinNorm;
      }
    }

    if (bestNorm > 1.0 || !chosenF || !chosenSeg) return;
    if (chosenSeg.kind !== 'root' && secondBestNorm - bestNorm < 0.12 && bestNorm > 0.80) return;

    const segC = vLerp(chosenSeg.a, chosenSeg.b, chosenT);
    const off = vSub([x, y, z], segC);
    const dorsalDot = vDot(off, chosenSeg.dorsal);

    if (chosenSeg.kind === 'distal' && chosenT >= 0.44 && chosenT <= 0.92 && dorsalDot >= bestR * 0.46) {
      const nb = chosenT > 0.78 ? skinNailTip : skinNail;
      grid.set(x, y, z, nb(x, y, z), 'skin_living', 'BareHands', side, 'fingers', `finger_${chosenF.idx}_nail`);
      return;
    }

    let b = skinBase;
    if ((chosenSeg.kind === 'pip_knuckle' || chosenSeg.kind === 'dip_knuckle') && dorsalDot > 0.15) {
      b = skinKnuckle;
    } else if ((chosenSeg.kind === 'pip_knuckle' || chosenSeg.kind === 'dip_knuckle') && dorsalDot < -0.25) {
      b = skinCrease;
    } else if (chosenSeg.kind === 'distal' && chosenT > 0.68 && dorsalDot < -0.10) {
      b = skinKnuckle;
    } else if (dorsalDot > 0.48) {
      b = skinLit;
    } else if (dorsalDot < -0.45) {
      b = skinPalm;
    } else if (dorsalDot < 0) {
      b = skinWarm;
    }

    const bone = chosenSeg.kind === 'root' ? 'hand' : 'fingers';
    grid.set(x, y, z, b(x, y, z), 'skin_living', 'BareHands', side, bone, `finger_${chosenF.idx}`);
  });
}

/* ==========================================================================
 * 7. CONFORMAL +1v MODULAR GLOVE OVERLAY BUILDER (STRICTLY SEPARATE SHELL!)
 *    NEVER overwrites BareHands voxels!
 *    - Generates conformal +1v outward voxel shell (zero Z-fighting!)
 *    - Plus micro-offset (+0.35mm) dark fourchette seam faces inside narrow
 *      inter-finger valleys so BareHands skin never peeks between gloved fingers!
 * ========================================================================== */

function buildConformalGloveLayer(baseGrid, arm, fingers, thumb, gloveMode) {
  const layerName = gloveMode === 'full_leather' ? 'GloveFullLeather' : 'GloveHalfFinger';
  const isFull = gloveMode === 'full_leather';
  const { elbow, armLen, T_arm, D_arm, W_arm, handOrigin, T_hand, D_hand, W_hand, side, mode, gripCenter, gripRadiusV, G_axis, G_0, G_90 } = arm;
  const sCuffStart = armLen - (arm.linenPullback + 0.8);

  const shellGrid = createVoxelGrid();
  const fourchetteSkinVoxels = []; // Skin voxels in narrow finger valleys covered by 0.35mm suede offset

  const baseSkinMap = new Map();
  const baseBox = emptyAabb();
  for (const [k, v] of baseGrid.map) {
    if (v.matKey !== 'skin_living' || v.side !== side) continue;
    baseSkinMap.set(k, v);
    expandAabb(baseBox, [v.x, v.y, v.z], 2);
  }

  const evalFingerInfo = (x, y, z) => {
    let bestD = Infinity;
    let secondD = Infinity;
    let bestF = null;
    let bestSeg = null;
    let bestT = 0;
    for (const f of fingers) {
      let fBest = Infinity;
      let fSeg = null;
      let fT = 0;
      for (const seg of f.segments) {
        const { dist, rad, t } = computeCapsuleDist(x, y, z, seg.a, seg.b, seg.rA, seg.rB);
        const sd = dist - rad;
        if (sd < fBest) {
          fBest = sd;
          fSeg = seg;
          fT = t;
        }
      }
      if (fBest < bestD) {
        secondD = bestD;
        bestD = fBest;
        bestF = f;
        bestSeg = fSeg;
        bestT = fT;
      } else if (fBest < secondD) {
        secondD = fBest;
      }
    }
    return { bestD, secondD, bestF, bestSeg, bestT };
  };

  const evalThumbInfo = (x, y, z) => {
    let bestD = Infinity;
    let bestSeg = null;
    let bestT = 0;
    for (const seg of thumb.segments) {
      const { dist, rad, t } = computeCapsuleDist(x, y, z, seg.a, seg.b, seg.rA, seg.rB);
      const sd = dist - rad;
      if (sd < bestD) {
        bestD = sd;
        bestSeg = seg;
        bestT = t;
      }
    }
    return { bestD, bestSeg, bestT };
  };

  const dirs6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

  baseGrid.forBox(baseBox.lo, baseBox.hi, (x, y, z) => {
    if (isExcludedVoxel(arm, x, y, z, 0.12)) return;

    const k = `${x},${y},${z}`;
    const existing = baseGrid.map.get(k);
    if (existing && (existing.tag === 'sleeve' || existing.tag === 'sleeve_trim' || existing.tag === 'linen_cuff')) {
      return;
    }

    const isOnSkin = baseSkinMap.has(k);
    let adjSkinVoxel = null;
    if (!isOnSkin) {
      for (const [dx, dy, dz] of dirs6) {
        const nv = baseSkinMap.get(`${x + dx},${y + dy},${z + dz}`);
        if (nv) {
          adjSkinVoxel = nv;
          break;
        }
      }
      if (!adjSkinVoxel) return;
    } else {
      adjSkinVoxel = baseSkinMap.get(k);
    }

    const relArm = [x - elbow[0], y - elbow[1], z - elbow[2]];
    const sArm = vDot(relArm, T_arm);
    const dArm = vDot(relArm, D_arm);
    const latArm = vDot(relArm, W_arm);
    const thArm = Math.atan2(latArm, dArm);

    if (sArm < sCuffStart) return;

    const relH = [x - handOrigin[0], y - handOrigin[1], z - handOrigin[2]];
    const sH = vDot(relH, T_hand);
    const latH = vDot(relH, W_hand);
    const dH = vDot(relH, D_hand);

    let rThetaDeg = 0;
    let rH = 0;
    let rRad = 0;
    if (mode === 'cylindrical') {
      const rRel = [x - gripCenter[0], y - gripCenter[1], z - gripCenter[2]];
      rH = vDot(rRel, G_axis);
      const rPerp = vSub(rRel, vScale(G_axis, rH));
      rRad = vLen(rPerp);
      rThetaDeg = Math.atan2(vDot(rPerp, G_90), vDot(rPerp, G_0)) / DEG;
    }

    const fInfo = evalFingerInfo(x, y, z);
    const tInfo = evalThumbInfo(x, y, z);

    const onFingerRegion = fInfo.bestD <= 1.95 && fInfo.bestSeg && fInfo.bestSeg.kind !== 'root';
    const onThumbRegion = tInfo.bestD <= 1.95 && tInfo.bestSeg && tInfo.bestSeg.kind !== 'metacarpal';

    let inGloveZone = false;
    let isHemRim = false;
    let isKnuckleBolster = false;
    let isFingerRidge = false;
    let isOchreStitch = false;
    let isPalmarSuede = false;
    let isFourchetteSeam = false;
    let isBrassHardware = false;
    let isCuffWelt = false;
    let targetBone = adjSkinVoxel.bone || 'hand';

    if (onFingerRegion) {
      targetBone = 'fingers';
      const gapMargin = fInfo.secondD - fInfo.bestD;
      if (isFull) {
        if (isOnSkin) {
          // Track narrow inter-finger valley & tight knuckle-tip skin voxels for +0.35mm dark suede cover
          if (gapMargin < 1.38 || fInfo.bestD > -0.35) {
            fourchetteSkinVoxels.push({ x, y, z, bone: 'fingers', rgb: gloveSuede(x, y, z) });
          }
          return;
        }
        if (gapMargin < 0.88 && fInfo.bestD > 0.25) return;
        if (fInfo.bestD <= 1.25) {
          inGloveZone = true;
          if (gapMargin < 1.28) isFourchetteSeam = true;
          const segC = vLerp(fInfo.bestSeg.a, fInfo.bestSeg.b, fInfo.bestT);
          const off = vSub([x, y, z], segC);
          const dorsalDot = vDot(off, fInfo.bestSeg.dorsal);
          const segDir = vNorm(vSub(fInfo.bestSeg.b, fInfo.bestSeg.a));
          const latVec = vNorm(vCross(fInfo.bestSeg.dorsal, segDir));
          const latDist = Math.abs(vDot(off, latVec));

          if ((fInfo.bestSeg.kind === 'proximal' && fInfo.bestT > 0.65 && dorsalDot > 0.45) ||
              (fInfo.bestSeg.kind === 'middle' && fInfo.bestT > 0.62 && dorsalDot > 0.45)) {
            isFingerRidge = true;
          }
          if ((fInfo.bestSeg.kind === 'proximal' || fInfo.bestSeg.kind === 'middle') &&
              dorsalDot > 0.88 && latDist <= 0.42 && !isFingerRidge &&
              ((Math.round(fInfo.bestT * 7) & 1) === 0)) {
            isOchreStitch = true;
          }
          if (dorsalDot < -0.50) isPalmarSuede = true;
        }
      } else {
        if (fInfo.bestSeg.kind === 'proximal' && fInfo.bestT <= 0.48) {
          if (isOnSkin) {
            if (gapMargin < 1.38) {
              fourchetteSkinVoxels.push({ x, y, z, bone: 'fingers', rgb: gloveSuede(x, y, z) });
            }
            return;
          }
          if (gapMargin < 0.88 && fInfo.bestD > 0.25) return;
          if (fInfo.bestD <= 1.15) {
            inGloveZone = true;
            if (fInfo.bestT >= 0.34) isHemRim = true;
            if (gapMargin < 1.28) isFourchetteSeam = true;
          }
        }
      }
    } else if (onThumbRegion) {
      targetBone = 'thumb';
      if (isOnSkin) return;
      if (isFull) {
        if (tInfo.bestD <= 1.25) {
          inGloveZone = true;
          const segC = vLerp(tInfo.bestSeg.a, tInfo.bestSeg.b, tInfo.bestT);
          const off = vSub([x, y, z], segC);
          const nailDot = vDot(off, thumb.nailDir);
          if (tInfo.bestSeg.kind === 'proximal' && tInfo.bestT > 0.65 && nailDot > 0.48) {
            isFingerRidge = true;
          } else if (tInfo.bestSeg.kind === 'proximal' && nailDot > 0.92 && ((Math.round(tInfo.bestT * 6) & 1) === 0)) {
            isOchreStitch = true;
          }
          if (nailDot < -0.45) isPalmarSuede = true;
        }
      } else if (tInfo.bestSeg.kind === 'proximal' && tInfo.bestT <= 0.42) {
        if (tInfo.bestD <= 1.10) {
          inGloveZone = true;
          if (tInfo.bestT >= 0.28) isHemRim = true;
        }
      }
    } else {
      if (isOnSkin) return;
      inGloveZone = true;
      targetBone = sArm <= armLen + 1.4 ? 'forearm' : 'hand';

      if (mode === 'cylindrical' && rThetaDeg >= 72 && rThetaDeg <= 114 && rH >= -9.2 && rH <= 9.8 && rRad > gripRadiusV + 2.4) {
        isKnuckleBolster = true;
      } else if (mode === 'open' && dH > 1.6 && sH >= 14.5 && sH <= 20.0 && Math.abs(latH) <= 9.4) {
        isKnuckleBolster = true;
      }

      if (!isKnuckleBolster) {
        if (mode === 'cylindrical' && rThetaDeg >= 4 && rThetaDeg <= 72 && rRad > gripRadiusV + 2.9) {
          const onSeamLine = Math.abs(rH - 4.8) < 0.42 || Math.abs(rH) < 0.42 || Math.abs(rH + 4.8) < 0.42;
          if (onSeamLine && ((Math.round(rThetaDeg * 0.16) & 1) === 0)) {
            isOchreStitch = true;
          }
        } else if (mode === 'open' && dH > 1.8 && sH >= 2.8 && sH <= 14.2) {
          const onSeamLine = Math.abs(latH - 4.4) < 0.42 || Math.abs(latH) < 0.42 || Math.abs(latH + 4.4) < 0.42;
          if (onSeamLine && ((Math.round(sH * 0.65) & 1) === 0)) {
            isOchreStitch = true;
          }
        }
      }

      if (sArm >= sCuffStart && sArm <= armLen + 2.2) {
        const weltPos = armLen - (arm.linenPullback - 1.2);
        const snapPos = armLen - (arm.strapPullback - 0.4);
        if (Math.abs(sArm - weltPos) <= 0.78) isCuffWelt = true;
        const snapTargetTheta = side === 'R' ? 0.56 : 0.12;
        const snapD = Math.hypot(sArm - snapPos, (thArm - snapTargetTheta) * 7.2);
        if (snapD <= 1.72) {
          isBrassHardware = true;
          inGloveZone = true;
        }
      }

      if ((mode === 'cylindrical' && rThetaDeg < -18 && rThetaDeg > -55) || (mode === 'open' && dH < -2.4)) {
        isPalmarSuede = true;
      }
    }

    if (!inGloveZone) return;

    const sx = Math.round(sH * 1.1);
    const sy = Math.round(latH * 1.1);
    const sz = Math.round(dH * 1.1);

    let col;
    let matKey = 'leather';
    if (isBrassHardware) {
      col = brassBright(sx, sy, sz);
      matKey = 'brass';
    } else if (isOchreStitch) {
      col = stitchOchre(sx, sy, sz);
      matKey = 'silk';
    } else if (isHemRim) {
      col = gloveWelt(sx, sy, sz);
    } else if (isFourchetteSeam) {
      col = gloveSuede(sx, sy, sz);
    } else if (isCuffWelt) {
      col = gloveWelt(sx, sy, sz);
    } else if (isKnuckleBolster) {
      const isBorder = mode === 'cylindrical'
        ? (rThetaDeg < 77 || rThetaDeg > 109)
        : (sH < 16.8 || sH > 21.0);
      col = (isBorder ? gloveDeep : gloveRidge)(sx, sy, sz);
    } else if (isFingerRidge) {
      col = gloveRidge(sx, sy, sz);
    } else if (isPalmarSuede) {
      col = gloveSuede(sx, sy, sz);
    } else {
      const litT = mode === 'cylindrical'
        ? clamp((rThetaDeg + 15) / 88, 0, 1)
        : clamp((dH + 2.0) / 5.5, 0, 1);
      col = lerpColorHex(gloveMain(sx, sy, sz), gloveHighlight(sx, sy, sz), litT * 0.85);
    }

    shellGrid.set(x, y, z, col, matKey, layerName, side, targetBone, 'glove');
  });

  return { shellGrid, fourchetteSkinVoxels };
}

/* ==========================================================================
 * 8. LOSSLESS GREEDY 26-NEIGHBOR BAKED-AO VOXEL MESHER
 * ========================================================================== */

const FACE_DEFS = [
  { axis: 0, dir: 1, uAxis: 2, vAxis: 1, n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], u: [0, 0, 1], v: [0, 1, 0] },
  { axis: 0, dir: -1, uAxis: 2, vAxis: 1, n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], u: [0, 0, 1], v: [0, 1, 0] },
  { axis: 1, dir: 1, uAxis: 0, vAxis: 2, n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], u: [1, 0, 0], v: [0, 0, 1] },
  { axis: 1, dir: -1, uAxis: 0, vAxis: 2, n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], u: [1, 0, 0], v: [0, 0, 1] },
  { axis: 2, dir: 1, uAxis: 0, vAxis: 1, n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], u: [1, 0, 0], v: [0, 1, 0] },
  { axis: 2, dir: -1, uAxis: 0, vAxis: 1, n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], u: [1, 0, 0], v: [0, 1, 0] },
];

const AO_TABLE_DEFAULT = [0.64, 0.80, 0.92, 1.00];
const AO_TABLE_SKIN = [0.76, 0.87, 0.95, 1.00];

function srgbByteToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Meshes a subset of voxels relative to `pivotM` with exact 26-neighbor AO
 * evaluated against `occluderMaps` and lossless greedy merging for uniform-AO quads.
 */
function meshVoxelSubset(voxels, occluderMaps, pivotM, extraFourchetteVoxels = null) {
  if ((!voxels || voxels.length === 0) && (!extraFourchetteVoxels || extraFourchetteVoxels.length === 0)) {
    return [];
  }
  const hasOcc = (x, y, z) => {
    const k = `${x},${y},${z}`;
    for (let i = 0; i < occluderMaps.length; i += 1) {
      if (occluderMaps[i].has(k)) return true;
    }
    return false;
  };

  const buckets = new Map();
  const getBucket = (matKey) => {
    let b = buckets.get(matKey);
    if (!b) {
      b = { positions: [], normals: [], colors: [], indices: [] };
      buckets.set(matKey, b);
    }
    return b;
  };

  const px0 = pivotM[0], py0 = pivotM[1], pz0 = pivotM[2];

  // Group uniform-AO faces for exact lossless greedy merging; emit non-uniform AO faces immediately
  const greedyPlanes = new Map();

  for (const v of voxels) {
    const { x, y, z, rgb, matKey } = v;
    const b = getBucket(matKey);
    const aoTbl = matKey === 'skin_living' ? AO_TABLE_SKIN : AO_TABLE_DEFAULT;
    const lr = srgbByteToLinear((rgb >> 16) & 0xff);
    const lg = srgbByteToLinear((rgb >> 8) & 0xff);
    const lb = srgbByteToLinear(rgb & 0xff);

    for (let fi = 0; fi < 6; fi += 1) {
      const f = FACE_DEFS[fi];
      const nx = f.n[0], ny = f.n[1], nz = f.n[2];
      const fx = x + nx, fy = y + ny, fz = z + nz;
      if (hasOcc(fx, fy, fz)) continue;

      const aos = [0, 0, 0, 0];
      for (let ci = 0; ci < 4; ci += 1) {
        const [cx, cy, cz] = f.c[ci];
        const su = (cx * f.u[0] + cy * f.u[1] + cz * f.u[2]) > 0 ? 1 : -1;
        const sv = (cx * f.v[0] + cy * f.v[1] + cz * f.v[2]) > 0 ? 1 : -1;
        const s1 = hasOcc(fx + su * f.u[0], fy + su * f.u[1], fz + su * f.u[2]) ? 1 : 0;
        const s2 = hasOcc(fx + sv * f.v[0], fy + sv * f.v[1], fz + sv * f.v[2]) ? 1 : 0;
        let aoIdx;
        if (s1 && s2) aoIdx = 0;
        else {
          const cr = hasOcc(fx + su * f.u[0] + sv * f.v[0], fy + su * f.u[1] + sv * f.v[1], fz + su * f.u[2] + sv * f.v[2]) ? 1 : 0;
          aoIdx = 3 - (s1 + s2 + cr);
        }
        aos[ci] = aoTbl[aoIdx];
      }

      if (aos[0] === aos[1] && aos[1] === aos[2] && aos[2] === aos[3]) {
        const coords = [x, y, z];
        const planeCoord = coords[f.axis];
        const uCoord = coords[f.uAxis];
        const vCoord = coords[f.vAxis];
        const planeKey = `${fi}|${planeCoord}|${matKey}`;
        let pl = greedyPlanes.get(planeKey);
        if (!pl) {
          pl = { fi, planeCoord, matKey, cells: new Map() };
          greedyPlanes.set(planeKey, pl);
        }
        pl.cells.set(`${uCoord},${vCoord}`, { u: uCoord, v: vCoord, key: `${rgb}|${aos[0]}`, rgb, ao: aos[0] });
      } else {
        const baseIdx = b.positions.length / 3;
        for (let ci = 0; ci < 4; ci += 1) {
          const [cx, cy, cz] = f.c[ci];
          b.positions.push(
            (x + cx - 0.5) * VOXEL_SIZE - px0,
            (y + cy - 0.5) * VOXEL_SIZE - py0,
            (z + cz - 0.5) * VOXEL_SIZE - pz0
          );
          b.normals.push(nx, ny, nz);
          const ao = aos[ci];
          b.colors.push(lr * ao, lg * ao, lb * ao);
        }
        if (aos[0] + aos[2] > aos[1] + aos[3]) {
          b.indices.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
        } else {
          b.indices.push(baseIdx + 1, baseIdx + 2, baseIdx + 3, baseIdx + 1, baseIdx + 3, baseIdx);
        }
      }
    }
  }

  // Exact lossless greedy rectangle merge on uniform-AO planes
  for (const pl of greedyPlanes.values()) {
    const f = FACE_DEFS[pl.fi];
    const b = getBucket(pl.matKey);
    const nx = f.n[0], ny = f.n[1], nz = f.n[2];
    const used = new Set();

    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (const cell of pl.cells.values()) {
      if (cell.u < minU) minU = cell.u;
      if (cell.u > maxU) maxU = cell.u;
      if (cell.v < minV) minV = cell.v;
      if (cell.v > maxV) maxV = cell.v;
    }

    for (let vv = minV; vv <= maxV; vv += 1) {
      for (let uu = minU; uu <= maxU; uu += 1) {
        const ck = `${uu},${vv}`;
        if (used.has(ck)) continue;
        const c0 = pl.cells.get(ck);
        if (!c0) continue;

        let w = 1;
        while (uu + w <= maxU) {
          const nk = `${uu + w},${vv}`;
          const nc = pl.cells.get(nk);
          if (!nc || used.has(nk) || nc.key !== c0.key) break;
          w += 1;
        }

        let h = 1;
        outer: while (vv + h <= maxV) {
          for (let dx = 0; dx < w; dx += 1) {
            const nk = `${uu + dx},${vv + h}`;
            const nc = pl.cells.get(nk);
            if (!nc || used.has(nk) || nc.key !== c0.key) break outer;
          }
          h += 1;
        }

        for (let dy = 0; dy < h; dy += 1) {
          for (let dx = 0; dx < w; dx += 1) {
            used.add(`${uu + dx},${vv + dy}`);
          }
        }

        const lr = srgbByteToLinear((c0.rgb >> 16) & 0xff) * c0.ao;
        const lg = srgbByteToLinear((c0.rgb >> 8) & 0xff) * c0.ao;
        const lb = srgbByteToLinear(c0.rgb & 0xff) * c0.ao;

        const baseIdx = b.positions.length / 3;
        for (let ci = 0; ci < 4; ci += 1) {
          const corner = f.c[ci];
          const p = [0, 0, 0];
          p[f.axis] = pl.planeCoord + corner[f.axis];
          p[f.uAxis] = uu + (corner[f.uAxis] ? w : 0);
          p[f.vAxis] = vv + (corner[f.vAxis] ? h : 0);
          b.positions.push(
            (p[0] - 0.5) * VOXEL_SIZE - px0,
            (p[1] - 0.5) * VOXEL_SIZE - py0,
            (p[2] - 0.5) * VOXEL_SIZE - pz0
          );
          b.normals.push(nx, ny, nz);
          b.colors.push(lr, lg, lb);
        }
        b.indices.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
      }
    }
  }

  // Optional +0.35mm offset dark suede fourchette faces inside narrow inter-finger valleys
  if (extraFourchetteVoxels && extraFourchetteVoxels.length > 0) {
    const b = getBucket('leather');
    const eps = 0.00035;
    for (const fv of extraFourchetteVoxels) {
      const { x, y, z, rgb } = fv;
      const lr = srgbByteToLinear((rgb >> 16) & 0xff) * 0.72;
      const lg = srgbByteToLinear((rgb >> 8) & 0xff) * 0.72;
      const lb = srgbByteToLinear(rgb & 0xff) * 0.72;
      for (const f of FACE_DEFS) {
        const nx = f.n[0], ny = f.n[1], nz = f.n[2];
        if (hasOcc(x + nx, y + ny, z + nz)) continue;
        const baseIdx = b.positions.length / 3;
        for (let ci = 0; ci < 4; ci += 1) {
          const [cx, cy, cz] = f.c[ci];
          b.positions.push(
            (x + cx - 0.5) * VOXEL_SIZE + nx * eps - px0,
            (y + cy - 0.5) * VOXEL_SIZE + ny * eps - py0,
            (z + cz - 0.5) * VOXEL_SIZE + nz * eps - pz0
          );
          b.normals.push(nx, ny, nz);
          b.colors.push(lr, lg, lb);
        }
        b.indices.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
      }
    }
  }

  const buffers = [];
  for (const [matKey, b] of buckets.entries()) {
    if (b.indices.length === 0) continue;
    buffers.push({
      materialKey: matKey,
      positions: new Float32Array(b.positions),
      normals: new Float32Array(b.normals),
      colors: new Float32Array(b.colors),
      indices: new Uint32Array(b.indices),
    });
  }
  return buffers;
}

/* ==========================================================================
 * 9. DIAGNOSTIC AUDITS (GRIP CLEARANCE + BUCKET WATER CLEARANCE)
 * ========================================================================== */

function auditGripContact(grid, arm) {
  if (arm.mode !== 'cylindrical') {
    return { minClearanceMm: null, deepClipVoxels: 0, snugContactVoxels: 0 };
  }
  const { gripCenter, gripRadiusV, G_axis, side } = arm;
  let minDistV = Infinity;
  let deepClipCount = 0;
  let snugContactCount = 0;

  for (const v of grid.map.values()) {
    if (v.side !== side) continue;
    const rel = [v.x - gripCenter[0], v.y - gripCenter[1], v.z - gripCenter[2]];
    const h = vDot(rel, G_axis);
    if (h < -14 || h > 13) continue;
    const perp = vSub(rel, vScale(G_axis, h));
    const r = vLen(perp);
    const clearance = r - gripRadiusV;
    if (clearance < minDistV) minDistV = clearance;
    if (clearance < -0.5) deepClipCount += 1;
    if (clearance >= -0.4 && clearance <= 1.2) snugContactCount += 1;
  }

  return {
    minClearanceMm: Number.isFinite(minDistV) ? Math.round(minDistV * VOXEL_SIZE * 1000 * 100) / 100 : null,
    deepClipVoxels: deepClipCount,
    snugContactVoxels: snugContactCount,
  };
}

function auditBucketWaterClearance(grids, spec) {
  if (!spec.bucketAuditSpec) return null;
  const { bucketBaseM, bucketBasis, bucketScale, waterTopY, waterRadius, rightBailLoc, rightRimLoc } = spec.bucketAuditSpec;
  const { bx, by, bz } = bucketBasis;
  const toCam = (locPt) => vAdd(bucketBaseM, applyBasis(bx, by, bz, vScale(locPt, bucketScale)));

  const rightBailCam = toCam(rightBailLoc);
  const rightRimCam = toCam(rightRimLoc);

  // Exact conservative 3D-AABB -> 2D camera projection rect matching Godot visual polish & V06 tests
  const { wMinPx, wMaxPx, wMinPy, wMaxPy } = computeBucketWater2DRect(bucketBaseM, bucketBasis, bucketScale, waterTopY, waterRadius);

  let inWaterCylR = 0;
  let inWaterCylL = 0;
  let overWater2DR = 0;
  let minWaterDistR = Infinity;
  let minBailDistR = Infinity;
  let minRimDistR = Infinity;

  for (const g of grids) {
    for (const v of g.map.values()) {
      if (v.bone !== 'hand' && v.bone !== 'fingers' && v.bone !== 'thumb') continue;
      const cv = vToM([v.x, v.y, v.z]);
      const loc = vScale(applyBasisInv(bx, by, bz, vSub(cv, bucketBaseM)), 1 / bucketScale);
      const rXZ = Math.hypot(loc[0], loc[2]);
      if (rXZ < 0.080 && loc[1] <= waterTopY + 0.015) {
        if (v.side === 'R') inWaterCylR += 1;
        else inWaterCylL += 1;
      }
      if (v.side === 'R') {
        const px = cv[0] / -cv[2];
        const py = cv[1] / -cv[2];
        if (px >= wMinPx && px <= wMaxPx && py >= wMinPy && py <= wMaxPy) {
          overWater2DR += 1;
        }
        const clampR = Math.min(rXZ, waterRadius);
        const wPtLoc = [loc[0] * (clampR / Math.max(rXZ, 1e-6)), waterTopY, loc[2] * (clampR / Math.max(rXZ, 1e-6))];
        const wPtCam = toCam(wPtLoc);
        minWaterDistR = Math.min(minWaterDistR, vLen(vSub(cv, wPtCam)));
        minBailDistR = Math.min(minBailDistR, vLen(vSub(cv, rightBailCam)));
        minRimDistR = Math.min(minRimDistR, vLen(vSub(cv, rightRimCam)));
      }
    }
  }

  return {
    inWaterCylR,
    inWaterCylL,
    overWater2DR,
    minWaterDistM: r4(minWaterDistR),
    minBailDistM: r4(minBailDistR),
    minRimDistM: r4(minRimDistR),
  };
}

/* ==========================================================================
 * 10. POSE BUILDER & MODULAR GLB + META.JSON SERIALIZATION
 * ========================================================================== */

function computeBonePivots(arm, fingers, thumb) {
  const forearmM = vToM(arm.elbow);
  const wristM = vToM(arm.wrist);
  const handM = vToM(arm.handOrigin);
  const thumbM = vToM(thumb.p1);
  // Average MCP knuckle pivot for natural finger curl articulation
  let fx = 0, fy = 0, fz = 0;
  for (const f of fingers) {
    fx += f.pMcp[0];
    fy += f.pMcp[1];
    fz += f.pMcp[2];
  }
  const fingersM = vToM([fx / fingers.length, fy / fingers.length, fz / fingers.length]);
  return { forearmM, wristM, handM, thumbM, fingersM };
}

function countBuffersTris(buffers) {
  let verts = 0;
  let tris = 0;
  for (const b of buffers) {
    verts += Math.floor(b.positions.length / 3);
    tris += Math.floor(b.indices.length / 3);
  }
  return { verts, tris };
}

export function buildAndExportPose(poseKey, outDir) {
  const t0 = performance.now();
  const spec = buildPoseSpec(poseKey);
  const { armR, armL, fingersR, thumbR, fingersL, thumbL, assetId } = spec;

  const baseGrid = createVoxelGrid();
  const strapGrid = createVoxelGrid();

  // Right arm base
  sculptArmSleeveAndForearm(armR, baseGrid, strapGrid);
  sculptWristBridge(armR, baseGrid);
  if (armR.mode === 'cylindrical') sculptCylindricalPalm(armR, baseGrid, fingersR);
  else sculptOpenPalm(armR, baseGrid, fingersR);
  sculptFingers(armR, fingersR, baseGrid);
  sculptThumb(armR, thumbR, baseGrid);

  // Left arm base
  sculptArmSleeveAndForearm(armL, baseGrid, strapGrid);
  sculptWristBridge(armL, baseGrid);
  if (armL.mode === 'cylindrical') sculptCylindricalPalm(armL, baseGrid, fingersL);
  else sculptOpenPalm(armL, baseGrid, fingersL);
  sculptFingers(armL, fingersL, baseGrid);
  sculptThumb(armL, thumbL, baseGrid);

  const basePrune = baseGrid.pruneFloatingPerSide(80);
  const strapPrune = strapGrid.pruneFloatingShellPerSide(baseGrid, 24);

  // Conformal +1v modular glove layers (strictly disjoint from BareHands!)
  const halfR = buildConformalGloveLayer(baseGrid, armR, fingersR, thumbR, 'half_finger');
  const halfL = buildConformalGloveLayer(baseGrid, armL, fingersL, thumbL, 'half_finger');
  const fullR = buildConformalGloveLayer(baseGrid, armR, fingersR, thumbR, 'full_leather');
  const fullL = buildConformalGloveLayer(baseGrid, armL, fingersL, thumbL, 'full_leather');

  const halfGrid = createVoxelGrid();
  for (const [k, v] of halfR.shellGrid.map) halfGrid.map.set(k, v);
  for (const [k, v] of halfL.shellGrid.map) halfGrid.map.set(k, v);
  const halfPrune = halfGrid.pruneFloatingShellPerSide(baseGrid, 40);

  const fullGrid = createVoxelGrid();
  for (const [k, v] of fullR.shellGrid.map) fullGrid.map.set(k, v);
  for (const [k, v] of fullL.shellGrid.map) fullGrid.map.set(k, v);
  const fullPrune = fullGrid.pruneFloatingShellPerSide(baseGrid, 40);

  const halfFourchette = { R: halfR.fourchetteSkinVoxels, L: halfL.fourchetteSkinVoxels };
  const fullFourchette = { R: fullR.fourchetteSkinVoxels, L: fullL.fourchetteSkinVoxels };

  // Compute bounding box & semantic material voxel counts
  const boundsMin = [Infinity, Infinity, Infinity];
  const boundsMax = [-Infinity, -Infinity, -Infinity];
  const semCounts = new Map();
  const trackBounds = (g) => {
    for (const v of g.map.values()) {
      const mx = v.x * VOXEL_SIZE, my = v.y * VOXEL_SIZE, mz = v.z * VOXEL_SIZE;
      if (mx < boundsMin[0]) boundsMin[0] = mx;
      if (my < boundsMin[1]) boundsMin[1] = my;
      if (mz < boundsMin[2]) boundsMin[2] = mz;
      if (mx > boundsMax[0]) boundsMax[0] = mx;
      if (my > boundsMax[1]) boundsMax[1] = my;
      if (mz > boundsMax[2]) boundsMax[2] = mz;
      semCounts.set(v.matKey, (semCounts.get(v.matKey) || 0) + 1);
    }
  };
  trackBounds(baseGrid);
  trackBounds(strapGrid);
  trackBounds(halfGrid);
  trackBounds(fullGrid);

  // Partition voxels by (side, bone, layer)
  const filterVoxels = (g, side, bone, layer) => {
    const out = [];
    for (const v of g.map.values()) {
      if (v.side === side && v.bone === bone && v.layer === layer) out.push(v);
    }
    return out;
  };

  let totalVerts = 0;
  let totalTris = 0;
  const layerStats = { BareHands: 0, SleeveCuff: 0, BareWristStrap: 0, GloveHalfFinger: 0, GloveFullLeather: 0 };

  const buildArmNodeTree = (side, arm, fingers, thumb) => {
    const piv = computeBonePivots(arm, fingers, thumb);
    const makePartNode = (name, buffers, pivotM, layerKey, extraMeta = {}) => {
      if (!buffers || buffers.length === 0) return null;
      const st = countBuffersTris(buffers);
      totalVerts += st.verts;
      totalTris += st.tris;
      if (layerStats[layerKey] !== undefined) layerStats[layerKey] += st.tris;
      return {
        name,
        buffers,
        extras: { modularLayer: layerKey, side, ...extraMeta },
      };
    };

    const forearmChildren = [];
    const pushIf = (arr, n) => { if (n) arr.push(n); };

    // Sleeve & Cuff & Trim (always visible, tintable by SeedWardrobe1pSync!)
    pushIf(forearmChildren, makePartNode(
      `SleeveCuff_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'forearm', 'SleeveCuff'), [baseGrid.map], piv.forearmM),
      piv.forearmM,
      'SleeveCuff',
      { wardrobeChannel: 'sleeve' }
    ));
    pushIf(forearmChildren, makePartNode(
      `LinenCuff_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'forearm', 'LinenCuff'), [baseGrid.map], piv.forearmM),
      piv.forearmM,
      'SleeveCuff',
      { wardrobeChannel: 'sleeve_secondary' }
    ));
    pushIf(forearmChildren, makePartNode(
      `SleeveTrim_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'forearm', 'SleeveTrim'), [baseGrid.map], piv.forearmM),
      piv.forearmM,
      'SleeveCuff',
      { wardrobeChannel: 'trim' }
    ));

    // Bare Forearm Skin (always visible, living skin untouched!)
    pushIf(forearmChildren, makePartNode(
      `BareHands_Forearm_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'forearm', 'BareHands'), [baseGrid.map], piv.forearmM),
      piv.forearmM,
      'BareHands',
      { livingSkin: true }
    ));

    // Bare-mode Minimalist Wrist Strap & Brass Buckle (visible ONLY when glove == "none")
    pushIf(forearmChildren, makePartNode(
      `BareWristStrap_${side}`,
      meshVoxelSubset(filterVoxels(strapGrid, side, 'forearm', 'BareWristStrap'), [strapGrid.map, baseGrid.map], piv.forearmM),
      piv.forearmM,
      'BareWristStrap',
      { wardrobeChannel: 'vambrace', gloveMode: 'none' }
    ));
    pushIf(forearmChildren, makePartNode(
      `BareWristBuckle_${side}`,
      meshVoxelSubset(filterVoxels(strapGrid, side, 'forearm', 'BareWristBuckle'), [strapGrid.map, baseGrid.map], piv.forearmM),
      piv.forearmM,
      'BareWristStrap',
      { wardrobeChannel: 'trim', gloveMode: 'none' }
    ));

    // Modular Glove Forearm/Wrist Cuffs + Brass Snap
    pushIf(forearmChildren, makePartNode(
      `GloveHalfFinger_Cuff_${side}`,
      meshVoxelSubset(filterVoxels(halfGrid, side, 'forearm', 'GloveHalfFinger'), [halfGrid.map, baseGrid.map], piv.forearmM),
      piv.forearmM,
      'GloveHalfFinger',
      { gloveMode: 'half_finger' }
    ));
    pushIf(forearmChildren, makePartNode(
      `GloveFullLeather_Cuff_${side}`,
      meshVoxelSubset(filterVoxels(fullGrid, side, 'forearm', 'GloveFullLeather'), [fullGrid.map, baseGrid.map], piv.forearmM),
      piv.forearmM,
      'GloveFullLeather',
      { gloveMode: 'full_leather' }
    ));

    // Thumb children
    const thumbChildren = [];
    pushIf(thumbChildren, makePartNode(
      `BareHands_Thumb_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'thumb', 'BareHands'), [baseGrid.map], piv.thumbM),
      piv.thumbM,
      'BareHands',
      { livingSkin: true }
    ));
    pushIf(thumbChildren, makePartNode(
      `GloveHalfFinger_Thumb_${side}`,
      meshVoxelSubset(filterVoxels(halfGrid, side, 'thumb', 'GloveHalfFinger'), [halfGrid.map, baseGrid.map], piv.thumbM),
      piv.thumbM,
      'GloveHalfFinger',
      { gloveMode: 'half_finger' }
    ));
    pushIf(thumbChildren, makePartNode(
      `GloveFullLeather_Thumb_${side}`,
      meshVoxelSubset(filterVoxels(fullGrid, side, 'thumb', 'GloveFullLeather'), [fullGrid.map, baseGrid.map], piv.thumbM),
      piv.thumbM,
      'GloveFullLeather',
      { gloveMode: 'full_leather' }
    ));

    // Fingers children (with narrow-valley fourchette dark suede covers in glove layers!)
    const fingersChildren = [];
    pushIf(fingersChildren, makePartNode(
      `BareHands_Fingers_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'fingers', 'BareHands'), [baseGrid.map], piv.fingersM),
      piv.fingersM,
      'BareHands',
      { livingSkin: true }
    ));
    pushIf(fingersChildren, makePartNode(
      `GloveHalfFinger_Fingers_${side}`,
      meshVoxelSubset(
        filterVoxels(halfGrid, side, 'fingers', 'GloveHalfFinger'),
        [halfGrid.map, baseGrid.map],
        piv.fingersM,
        halfFourchette[side]
      ),
      piv.fingersM,
      'GloveHalfFinger',
      { gloveMode: 'half_finger' }
    ));
    pushIf(fingersChildren, makePartNode(
      `GloveFullLeather_Fingers_${side}`,
      meshVoxelSubset(
        filterVoxels(fullGrid, side, 'fingers', 'GloveFullLeather'),
        [fullGrid.map, baseGrid.map],
        piv.fingersM,
        fullFourchette[side]
      ),
      piv.fingersM,
      'GloveFullLeather',
      { gloveMode: 'full_leather' }
    ));

    // Hand (palm) children
    const handChildren = [];
    pushIf(handChildren, makePartNode(
      `BareHands_Palm_${side}`,
      meshVoxelSubset(filterVoxels(baseGrid, side, 'hand', 'BareHands'), [baseGrid.map], piv.handM),
      piv.handM,
      'BareHands',
      { livingSkin: true }
    ));
    pushIf(handChildren, makePartNode(
      `GloveHalfFinger_Palm_${side}`,
      meshVoxelSubset(filterVoxels(halfGrid, side, 'hand', 'GloveHalfFinger'), [halfGrid.map, baseGrid.map], piv.handM),
      piv.handM,
      'GloveHalfFinger',
      { gloveMode: 'half_finger' }
    ));
    pushIf(handChildren, makePartNode(
      `GloveFullLeather_Palm_${side}`,
      meshVoxelSubset(filterVoxels(fullGrid, side, 'hand', 'GloveFullLeather'), [fullGrid.map, baseGrid.map], piv.handM),
      piv.handM,
      'GloveFullLeather',
      { gloveMode: 'full_leather' }
    ));

    handChildren.push({
      name: `thumb_${side}`,
      translation: vSub(piv.thumbM, piv.handM).map(r4),
      children: thumbChildren,
    });
    handChildren.push({
      name: `fingers_${side}`,
      translation: vSub(piv.fingersM, piv.handM).map(r4),
      children: fingersChildren,
    });

    const wristNode = {
      name: `wrist_${side}`,
      translation: vSub(piv.wristM, piv.forearmM).map(r4),
      children: [
        {
          name: `hand_${side}`,
          translation: vSub(piv.handM, piv.wristM).map(r4),
          children: handChildren,
        },
      ],
    };
    forearmChildren.push(wristNode);

    return {
      node: {
        name: `forearm_${side}`,
        translation: piv.forearmM.map(r4),
        children: forearmChildren,
      },
      pivots: piv,
    };
  };

  const rightTree = buildArmNodeTree('R', armR, fingersR, thumbR);
  const leftTree = buildArmNodeTree('L', armL, fingersL, thumbL);

  const glbBytes = writeGlb({
    name: assetId,
    lods: [
      {
        name: 'LOD0',
        lodIndex: 0,
        nodes: [
          {
            name: 'root',
            children: [rightTree.node, leftTree.node],
          },
        ],
      },
    ],
    extras: {
      schema: 'seed_fp_hands_v2_modular',
      poseKey,
      voxelSizeMeters: VOXEL_SIZE,
      modularLayers: ['BareHands', 'BareWristStrap', 'SleeveCuff', 'GloveHalfFinger', 'GloveFullLeather'],
    },
  });

  const inspected = inspectGlb(glbBytes);
  if (!inspected.valid) {
    throw new Error(`GLB validation failed for ${assetId}: ${JSON.stringify(inspected.errors)}`);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const glbPath = path.join(outDir, `${assetId}.glb`);
  fs.writeFileSync(glbPath, glbBytes);

  const gripAuditR = auditGripContact(baseGrid, armR);
  const gripAuditL = auditGripContact(baseGrid, armL);
  const bucketAudit = auditBucketWaterClearance([baseGrid, halfGrid, fullGrid], spec);

  const bundleHash = crypto.createHash('sha256').update(glbBytes).digest('hex');

  const meta = {
    schemaVersion: 1,
    sidecarRevision: 3,
    entryId: assetId,
    packId: 'pack_hero_avatar_exemplars',
    nameZh: assetId,
    category: 'prop',
    styleVariant: 'modular_v2',
    meshMode: 'vertex_pbr',
    exportStrategy: 'modular_fp_hands_v2',
    voxelSizeMeters: VOXEL_SIZE,
    poseKey,
    exportedLod: 0,
    viewConfig: {
      eyeHeightMeters: 1.62,
      fovDeg: 72,
      nearClipMeters: 0.05,
      cameraMountOffset: { x: 0.0, y: 0.0, z: 0.0 },
      coordinateConvention: 'camera_space_right_handed_neg_z_forward',
    },
    modularLayers: {
      bareSkinPrefix: 'BareHands_',
      bareWristStrapPrefix: 'BareWristStrap_',
      bareWristBucklePrefix: 'BareWristBuckle_',
      sleevePrefix: 'SleeveCuff_',
      linenCuffPrefix: 'LinenCuff_',
      sleeveTrimPrefix: 'SleeveTrim_',
      gloveHalfFingerPrefix: 'GloveHalfFinger_',
      gloveFullLeatherPrefix: 'GloveFullLeather_',
      supportedGloveStyles: [...ALL_GLOVE_TIERS],
      defaultGloveStyle: 'none',
    },
    syncChannelsV2: {
      schema: 'seed_fp_wardrobe_sync_v2',
      channelCount: Object.keys(FP_HANDS_V2_SYNC_CHANNELS).length,
      channels: Object.keys(FP_HANDS_V2_SYNC_CHANNELS),
      skinSemanticId: 32,
      asymmetricBracerSides: ['L', 'R'],
      wetnessUniforms: ['wetness_factor', 'instance_wetness'],
    },
    bounds: {
      min: { x: r4(boundsMin[0]), y: r4(boundsMin[1]), z: r4(boundsMin[2]) },
      max: { x: r4(boundsMax[0]), y: r4(boundsMax[1]), z: r4(boundsMax[2]) },
      size: {
        x: r4(boundsMax[0] - boundsMin[0]),
        y: r4(boundsMax[1] - boundsMin[1]),
        z: r4(boundsMax[2] - boundsMin[2]),
      },
    },
    stats: {
      baseVoxels: baseGrid.map.size,
      bareStrapVoxels: strapGrid.map.size,
      gloveHalfVoxels: halfGrid.map.size,
      gloveFullVoxels: fullGrid.map.size,
      prunedFloatingBase: basePrune.removed,
      prunedFloatingHalf: halfPrune.removed,
      prunedFloatingFull: fullPrune.removed,
      vertices: totalVerts,
      triangles: totalTris,
      layerTriangles: layerStats,
      voxelSizeMeters: VOXEL_SIZE,
      glbBytes: glbBytes.byteLength,
    },
    semanticMaterials: Array.from(semCounts.entries()).map(([rawKey, voxelCount]) => {
      const m = SEMANTIC_META[rawKey] || { id: 29, key: 'matte_voxel' };
      return {
        rawMaterialKey: rawKey,
        semanticId: m.id,
        semanticKey: m.key,
        unknown: false,
        matchedVia: m.matchedVia || 'exact',
        voxelCount,
      };
    }),
    rig: {
      archetype: 'biped',
      rigSchema: 'voxel_v3_articulated',
      rootBone: 'root',
      boneCount: 11,
      boneNames: [
        'root',
        'forearm_R', 'wrist_R', 'hand_R', 'thumb_R', 'fingers_R',
        'forearm_L', 'wrist_L', 'hand_L', 'thumb_L', 'fingers_L',
      ],
    },
    audits: {
      gripR: gripAuditR,
      gripL: gripAuditL,
      bucketWater: bucketAudit,
      nearPlaneClearanceM: r4(-boundsMax[2] - 0.05),
    },
    weaponCalibration: spec.weapon ? {
      assetId: spec.weapon.assetId,
      slotKey: spec.weapon.slotKey,
      gripSocket: spec.weapon.gripSocket,
      gripSide: spec.weapon.gripSide,
      anchorPos: spec.weapon.anchorPos.map(r4),
      localPosition: spec.weapon.localPosition,
      localRotationDeg: spec.weapon.localRotationDeg,
      localScale: spec.weapon.localScale,
      gripLocalPt: spec.weapon.gripLocalPt,
      mat4: spec.weapon.mat4.map(r4),
    } : null,
    bundleHash,
  };

  const metaPath = path.join(outDir, `${assetId}.meta.json`);
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');

  const elapsedMs = Math.round(performance.now() - t0);
  return {
    poseKey,
    assetId,
    glbPath,
    metaPath,
    glbBytes: glbBytes.byteLength,
    elapsedMs,
    meta,
  };
}

function resolveCatalogDirForCheck(requestedDir) {
  const candidates = [];
  if (requestedDir) {
    candidates.push(path.resolve(requestedDir));
  }
  candidates.push(path.join(REPO_ROOT, 'godot', 'assets', 'catalog'));

  // In a git worktree where gitignored godot/assets/catalog is not populated, also probe the main repo root
  try {
    const gitPath = path.join(REPO_ROOT, '.git');
    if (fs.existsSync(gitPath) && fs.statSync(gitPath).isFile()) {
      const gitPtr = fs.readFileSync(gitPath, 'utf8').trim();
      const m = gitPtr.match(/^gitdir:\s*(.+)$/);
      if (m) {
        const worktreeGitDir = path.resolve(REPO_ROOT, m[1].trim());
        const commonDirFile = path.join(worktreeGitDir, 'commondir');
        if (fs.existsSync(commonDirFile)) {
          const commonGitDir = path.resolve(worktreeGitDir, fs.readFileSync(commonDirFile, 'utf8').trim());
          const mainRepoRoot = path.dirname(commonGitDir);
          candidates.push(path.join(mainRepoRoot, 'godot', 'assets', 'catalog'));
        }
      }
    }
  } catch {
    // Best-effort worktree fallback only
  }

  for (const dir of candidates) {
    const probe = path.join(dir, 'fp_first_person_arms_hands.glb');
    if (fs.existsSync(probe)) {
      return { dir, foundCatalog: true };
    }
  }
  return { dir: candidates[0], foundCatalog: false };
}

export function validateFpHandsV2Contract(options = {}) {
  const errors = [];
  const warnings = [];
  const summary = {
    ok: false,
    voxelSizeMeters: VOXEL_SIZE,
    zeroThreeImports: false,
    posesExpected: ALL_POSE_KEYS.length,
    gloveTiersExpected: ALL_GLOVE_TIERS.length,
    combosExpected: ALL_POSE_KEYS.length * ALL_GLOVE_TIERS.length,
    combosVerified: 0,
    syncChannelsVerified: 0,
    gripProfilesAligned: false,
    catalogDir: null,
    catalogGlbsVerified: 0,
    characterSchemasAligned: false,
    gdscriptContractAligned: false,
    errors,
    warnings,
  };

  // 1. Zero Three.js import check on this exporter module
  const selfSource = fs.readFileSync(__filename, 'utf8');
  const nonCommentLines = selfSource
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('*') && !line.trim().startsWith('//'))
    .join('\n');
  const hasThreeImport = /\bfrom\s+['"]three(?:\/[^'"]*)?['"]|\brequire\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)/.test(nonCommentLines);
  if (hasThreeImport) {
    errors.push('build-fp-hands-v2.mjs must have zero three imports');
  } else {
    summary.zeroThreeImports = true;
  }

  // 2. Build and exhaustively validate the 8 x 3 = 24 matrix + 6 sync channels
  const matrix = buildFpHandsMatrix24();
  const channelKeys = Object.keys(matrix.syncChannels);
  if (channelKeys.length !== 6) {
    errors.push(`Expected 6 sync channels, found ${channelKeys.length}`);
  } else {
    summary.syncChannelsVerified = channelKeys.length;
  }

  const seenComboIds = new Set();
  const seenPoseKeys = new Set();
  const seenAssetIds = new Set();
  let combosOk = 0;

  for (const combo of matrix.combos) {
    const comboErrors = [];
    if (seenComboIds.has(combo.comboId)) {
      comboErrors.push(`Duplicate comboId ${combo.comboId}`);
    }
    seenComboIds.add(combo.comboId);
    seenPoseKeys.add(combo.poseKey);
    seenAssetIds.add(combo.assetId);

    if (combo.voxelSizeMeters !== 0.004) {
      comboErrors.push(`Combo ${combo.comboId} voxelSizeMeters must be 0.004`);
    }
    const visSet = new Set(combo.visibleLayerPrefixes);
    const hidSet = new Set(combo.hiddenLayerPrefixes);
    for (const p of visSet) {
      if (hidSet.has(p)) {
        comboErrors.push(`Combo ${combo.comboId} layer prefix ${p} is both visible and hidden`);
      }
    }
    if (!visSet.has('BareHands_') || !visSet.has('SleeveCuff_') || !visSet.has('LinenCuff_') || !visSet.has('SleeveTrim_')) {
      comboErrors.push(`Combo ${combo.comboId} missing required always-visible base prefixes`);
    }
    if (combo.gloveTier === 'none' && (!visSet.has('BareWristStrap_') || !hidSet.has('GloveHalfFinger_') || !hidSet.has('GloveFullLeather_'))) {
      comboErrors.push(`Combo ${combo.comboId} none tier layer exclusion violated`);
    }
    if (combo.gloveTier === 'half_finger' && (!visSet.has('GloveHalfFinger_') || !hidSet.has('BareWristStrap_') || !hidSet.has('GloveFullLeather_'))) {
      comboErrors.push(`Combo ${combo.comboId} half_finger tier layer exclusion violated`);
    }
    if (combo.gloveTier === 'full_leather' && (!visSet.has('GloveFullLeather_') || !hidSet.has('BareWristStrap_') || !hidSet.has('GloveHalfFinger_'))) {
      comboErrors.push(`Combo ${combo.comboId} full_leather tier layer exclusion violated`);
    }
    if (combo.poseKey !== 'open_idle' && (!combo.gripAnchor || !combo.gripAnchor.assetId || !combo.gripAnchor.gripSocket)) {
      comboErrors.push(`Combo ${combo.comboId} missing weapon/item gripAnchor calibration`);
    }
    if (combo.syncChannels.length !== 6) {
      comboErrors.push(`Combo ${combo.comboId} expected 6 syncChannels, got ${combo.syncChannels.length}`);
    }

    if (comboErrors.length === 0) {
      combosOk += 1;
    } else {
      errors.push(...comboErrors);
    }
  }
  summary.combosVerified = combosOk;
  if (seenPoseKeys.size !== 8) {
    errors.push(`Expected 8 unique poses, got ${seenPoseKeys.size}`);
  }
  if (seenAssetIds.size !== 8) {
    errors.push(`Expected 8 unique pose assetIds, got ${seenAssetIds.size}`);
  }
  if (combosOk !== 24) {
    errors.push(`Expected 24/24 verified pose x glove combos, got ${combosOk}/24`);
  }

  // 3. Validate alignment with godot/data/fp_grip_profiles.json
  const gripProfilesPath = path.join(REPO_ROOT, 'godot', 'data', 'fp_grip_profiles.json');
  if (!fs.existsSync(gripProfilesPath)) {
    errors.push(`Missing grip profiles file: ${gripProfilesPath}`);
  } else {
    const gp = JSON.parse(fs.readFileSync(gripProfilesPath, 'utf8'));
    const rig = gp.hands_rig || {};
    const mods = rig.modular_layers || {};
    const poseAssets = rig.pose_assets || {};
    const handPoses = gp.hand_poses || {};
    const sockets = rig.sockets || {};
    const slots = gp.slots || {};
    const gpErrStart = errors.length;

    if (rig.voxel_size_m !== VOXEL_SIZE) {
      errors.push(`fp_grip_profiles.json hands_rig.voxel_size_m=${rig.voxel_size_m} != ${VOXEL_SIZE}`);
    }
    const tiers = Array.isArray(mods.supported_glove_styles) ? mods.supported_glove_styles : [];
    for (const tier of ALL_GLOVE_TIERS) {
      if (!tiers.includes(tier)) {
        errors.push(`fp_grip_profiles.json missing supported_glove_styles entry: ${tier}`);
      }
    }
    for (const pose of matrix.poses) {
      if (poseAssets[pose.poseKey] !== pose.assetId) {
        errors.push(`fp_grip_profiles.json pose_assets[${pose.poseKey}]=${poseAssets[pose.poseKey]} != ${pose.assetId}`);
      }
      if (!handPoses[pose.poseKey]) {
        errors.push(`fp_grip_profiles.json hand_poses missing pose: ${pose.poseKey}`);
      } else if (handPoses[pose.poseKey].pose_asset_id !== pose.assetId) {
        errors.push(`fp_grip_profiles.json hand_poses[${pose.poseKey}].pose_asset_id mismatch`);
      }
      if (pose.poseKey !== 'open_idle' && !sockets[pose.gripAnchor.gripSocket]) {
        errors.push(`fp_grip_profiles.json sockets missing ${pose.gripAnchor.gripSocket} for pose ${pose.poseKey}`);
      }
    }
    for (const [slotKey, slotCfg] of Object.entries(slots)) {
      if (!ALL_POSE_KEYS.includes(slotCfg.hand_pose)) {
        errors.push(`fp_grip_profiles.json slot ${slotKey} references unknown hand_pose ${slotCfg.hand_pose}`);
      }
      if (slotCfg.grip_socket && !sockets[slotCfg.grip_socket]) {
        errors.push(`fp_grip_profiles.json slot ${slotKey} references unknown grip_socket ${slotCfg.grip_socket}`);
      }
    }
    summary.gripProfilesAligned = errors.length === gpErrStart;
  }

  // 4. Validate alignment with Wave 0-3 character & motion v2 schemas
  const charErrStart = errors.length;
  const steppePath = path.join(REPO_ROOT, 'data', 'characters', 'steppe_outfits.json');
  const palettesPath = path.join(REPO_ROOT, 'data', 'characters', 'palette_sets.json');
  const combatSetsPath = path.join(REPO_ROOT, 'data', 'motion_library', 'v2', 'combat_sets.json');
  if (fs.existsSync(steppePath)) {
    const steppe = JSON.parse(fs.readFileSync(steppePath, 'utf8'));
    const presets = steppe.outfitPresets || {};
    const planA = presets.steppe_deel_a;
    const planB = presets.steppe_falconer_b;
    if (!planA || !planB) {
      errors.push('data/characters/steppe_outfits.json missing outfitPresets.steppe_deel_a or outfitPresets.steppe_falconer_b');
    } else {
      const piecesA = Array.isArray(planA.pieces) ? planA.pieces : [];
      const piecesB = Array.isArray(planB.pieces) ? planB.pieces : [];
      if (!piecesA.includes('steppe_deel_coat_a') || !piecesA.includes('steppe_deel_bracers_a')) {
        errors.push('steppe_outfits.json steppe_deel_a missing steppe_deel_coat_a or steppe_deel_bracers_a');
      }
      if (!piecesB.includes('steppe_falconer_brigandine_b') || !piecesB.includes('steppe_falconer_gauntlet_b')) {
        errors.push('steppe_outfits.json steppe_falconer_b missing steppe_falconer_brigandine_b or steppe_falconer_gauntlet_b');
      }
    }
  } else {
    errors.push(`Missing ${steppePath}`);
  }
  if (fs.existsSync(palettesPath)) {
    const palettes = JSON.parse(fs.readFileSync(palettesPath, 'utf8'));
    const skinArr = Array.isArray(palettes.skinPalettes) ? palettes.skinPalettes : [];
    if (skinArr.length < 12) {
      errors.push(`data/characters/palette_sets.json expected >= 12 skinPalettes, found ${skinArr.length}`);
    }
  } else {
    errors.push(`Missing ${palettesPath}`);
  }
  if (fs.existsSync(combatSetsPath)) {
    const cs = JSON.parse(fs.readFileSync(combatSetsPath, 'utf8'));
    const setCount = Array.isArray(cs.combatSets) ? cs.combatSets.length : 0;
    if (setCount !== 14) {
      errors.push(`data/motion_library/v2/combat_sets.json expected 14 combatSets, found ${setCount}`);
    }
  } else {
    errors.push(`Missing ${combatSetsPath}`);
  }
  summary.characterSchemasAligned = errors.length === charErrStart;

  // 5. Validate on-disk catalog GLBs & sidecar meta.json (all 8 poses)
  const cat = resolveCatalogDirForCheck(options.catalogDir);
  summary.catalogDir = cat.dir;
  if (cat.foundCatalog) {
    let glbsOk = 0;
    for (const pose of matrix.poses) {
      const glbPath = path.join(cat.dir, `${pose.assetId}.glb`);
      const metaPath = path.join(cat.dir, `${pose.assetId}.meta.json`);
      const poseErrStart = errors.length;
      if (!fs.existsSync(glbPath)) {
        errors.push(`Missing catalog GLB for pose ${pose.poseKey}: ${glbPath}`);
        continue;
      }
      if (!fs.existsSync(metaPath)) {
        errors.push(`Missing catalog sidecar meta.json for pose ${pose.poseKey}: ${metaPath}`);
        continue;
      }
      const glbBytes = fs.readFileSync(glbPath);
      const inspected = inspectGlb(glbBytes);
      if (!inspected.valid) {
        errors.push(`Invalid GLB ${pose.assetId}.glb: ${JSON.stringify(inspected.errors)}`);
      }
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      if (meta.voxelSizeMeters !== VOXEL_SIZE) {
        errors.push(`${pose.assetId}.meta.json voxelSizeMeters=${meta.voxelSizeMeters} != ${VOXEL_SIZE}`);
      }
      if (meta.poseKey !== pose.poseKey) {
        errors.push(`${pose.assetId}.meta.json poseKey=${meta.poseKey} != ${pose.poseKey}`);
      }
      const rigBones = meta.rig && Array.isArray(meta.rig.boneNames) ? meta.rig.boneNames : [];
      if (rigBones.length !== EXPECTED_BONE_NAMES.length) {
        errors.push(`${pose.assetId}.meta.json expected ${EXPECTED_BONE_NAMES.length} bones, got ${rigBones.length}`);
      }
      const modTiers = meta.modularLayers && Array.isArray(meta.modularLayers.supportedGloveStyles)
        ? meta.modularLayers.supportedGloveStyles
        : [];
      for (const tier of ALL_GLOVE_TIERS) {
        if (!modTiers.includes(tier)) {
          errors.push(`${pose.assetId}.meta.json missing glove tier ${tier}`);
        }
      }
      const nearClear = meta.audits ? Number(meta.audits.nearPlaneClearanceM) : -1;
      if (!(nearClear > 0.04)) {
        errors.push(`${pose.assetId}.meta.json nearPlaneClearanceM=${nearClear} must be > 0.04m`);
      }
      if (pose.poseKey === 'bucket_carry') {
        const bw = meta.audits && meta.audits.bucketWater;
        if (!bw || bw.inWaterCylR !== 0 || bw.overWater2DR !== 0) {
          errors.push(`${pose.assetId}.meta.json bucket_carry water clearance audit failed`);
        }
      }
      if (errors.length === poseErrStart) {
        glbsOk += 1;
      }
    }
    summary.catalogGlbsVerified = glbsOk;
  } else if (options.requireCatalog) {
    errors.push(`Catalog directory does not contain baked FP hand GLBs: ${cat.dir}`);
  } else {
    warnings.push(`Catalog directory not populated locally (${cat.dir}); schema and 24-combo contract verified without disk GLB inspection`);
  }

  // 6. Cross-check GDScript runtime sync contracts (seed_wardrobe_1p_sync.gd & player_controller.gd)
  const gdErrStart = errors.length;
  const syncGdPath = path.join(REPO_ROOT, 'godot', 'scripts', 'seed_wardrobe_1p_sync.gd');
  const pcGdPath = path.join(REPO_ROOT, 'godot', 'scripts', 'player_controller.gd');
  if (!fs.existsSync(syncGdPath) || !fs.existsSync(pcGdPath)) {
    errors.push('Missing godot/scripts/seed_wardrobe_1p_sync.gd or player_controller.gd');
  } else {
    const syncGd = fs.readFileSync(syncGdPath, 'utf8');
    const pcGd = fs.readFileSync(pcGdPath, 'utf8');
    const requiredSyncTokens = [
      'semantic_mat_id != 32',
      'skin_living_tint',
      'wetness_factor',
      'steppe_deel_coat_a',
      'steppe_falconer_gauntlet_b',
      'apply_appearance_recipe_v2',
      'apply_character_loadout_v2',
      'equip_weapon_instance',
      'set_wetness_01',
    ];
    for (const tok of requiredSyncTokens) {
      if (!syncGd.includes(tok)) {
        errors.push(`seed_wardrobe_1p_sync.gd missing required v2 sync token: ${tok}`);
      }
    }
    for (const poseKey of ALL_POSE_KEYS) {
      if (!syncGd.includes(`"${poseKey}"`) || !pcGd.includes(`"${poseKey}"`)) {
        errors.push(`GDScript contract missing pose key: ${poseKey}`);
      }
    }
    for (const tier of ALL_GLOVE_TIERS) {
      if (!syncGd.includes(`"${tier}"`) || !pcGd.includes(`"${tier}"`)) {
        errors.push(`GDScript contract missing glove tier: ${tier}`);
      }
    }
    if (!pcGd.includes('MOTION_V2_COMBAT_SETS') || !pcGd.includes('motion_v2_combat_hint')) {
      errors.push('player_controller.gd missing Motion v2 combat hint contract');
    }
  }
  summary.gdscriptContractAligned = errors.length === gdErrStart;

  summary.ok = errors.length === 0;
  return { summary, matrix };
}

function main() {
  const args = process.argv.slice(2);
  let outDir = path.join(REPO_ROOT, 'godot', 'assets', 'catalog');
  let catalogDir = null;
  let poseFilter = ALL_POSE_KEYS;
  let reportPath = null;
  let checkMode = false;
  let dryRunMode = false;
  let matrixMode = false;
  let jsonOutput = false;
  let requireCatalog = false;

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--out' && args[i + 1]) {
      outDir = path.resolve(args[++i]);
    } else if (args[i] === '--catalog-dir' && args[i + 1]) {
      catalogDir = path.resolve(args[++i]);
    } else if (args[i] === '--poses' && args[i + 1]) {
      const val = args[++i];
      poseFilter = val === 'all' ? ALL_POSE_KEYS : val.split(',').map((s) => s.trim()).filter(Boolean);
    } else if (args[i] === '--report' && args[i + 1]) {
      reportPath = path.resolve(args[++i]);
    } else if (args[i] === '--check') {
      checkMode = true;
    } else if (args[i] === '--dry-run') {
      dryRunMode = true;
    } else if (args[i] === '--matrix') {
      matrixMode = true;
    } else if (args[i] === '--json') {
      jsonOutput = true;
    } else if (args[i] === '--require-catalog') {
      requireCatalog = true;
    }
  }

  if (matrixMode) {
    const matrix = buildFpHandsMatrix24();
    const payload = JSON.stringify(matrix, null, 2) + '\n';
    if (reportPath) {
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, payload);
      console.log(`[FP-HANDS-V2] Matrix written: ${matrix.comboCount} combos (${matrix.poseCount} poses x ${matrix.gloveTierCount} glove tiers) -> ${reportPath}`);
    } else {
      process.stdout.write(payload);
    }
    return;
  }

  if (checkMode) {
    const { summary, matrix } = validateFpHandsV2Contract({
      catalogDir: catalogDir || outDir,
      requireCatalog,
    });
    if (reportPath) {
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, JSON.stringify({ summary, matrix }, null, 2) + '\n');
    }
    if (jsonOutput) {
      process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
    } else {
      const statusTag = summary.ok ? 'PASS' : 'FAIL';
      console.log(
        `[FP-HANDS-V2][CHECK] ${statusTag} combos=${summary.combosVerified}/${summary.combosExpected} ` +
        `channels=${summary.syncChannelsVerified}/6 catalogGlbs=${summary.catalogGlbsVerified}/${summary.posesExpected} ` +
        `voxelSize=${summary.voxelSizeMeters}m zeroThree=${summary.zeroThreeImports} ` +
        `gripProfiles=${summary.gripProfilesAligned} charSchemas=${summary.characterSchemasAligned} ` +
        `gdContract=${summary.gdscriptContractAligned} errors=${summary.errors.length}`
      );
      for (const warn of summary.warnings) {
        console.log(`[FP-HANDS-V2][WARN] ${warn}`);
      }
      for (const err of summary.errors) {
        console.error(`[FP-HANDS-V2][ERROR] ${err}`);
      }
    }
    process.exitCode = summary.ok ? 0 : 1;
    return;
  }

  if (dryRunMode) {
    const matrix = buildFpHandsMatrix24();
    const selectedPoses = matrix.poses.filter((p) => poseFilter.includes(p.poseKey));
    const selectedCombos = matrix.combos.filter((c) => poseFilter.includes(c.poseKey));
    const plan = {
      dryRun: true,
      outDir,
      voxelSizeMeters: VOXEL_SIZE,
      poseCount: selectedPoses.length,
      gloveTierCount: ALL_GLOVE_TIERS.length,
      comboCount: selectedCombos.length,
      syncChannels: Object.keys(FP_HANDS_V2_SYNC_CHANNELS),
      outputs: selectedPoses.map((p) => ({
        poseKey: p.poseKey,
        assetId: p.assetId,
        glbPath: path.join(outDir, `${p.assetId}.glb`),
        metaPath: path.join(outDir, `${p.assetId}.meta.json`),
        gripSocket: p.gripAnchor.gripSocket,
      })),
    };
    if (reportPath) {
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, JSON.stringify(plan, null, 2) + '\n');
    }
    if (jsonOutput) {
      process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
    } else {
      console.log(
        `[FP-HANDS-V2][DRY-RUN] poses=${plan.poseCount} gloveTiers=${plan.gloveTierCount} ` +
        `combos=${plan.comboCount} channels=${plan.syncChannels.length} outDir=${outDir}`
      );
      for (const item of plan.outputs) {
        console.log(`  - ${item.poseKey.padEnd(14)} -> ${item.assetId.padEnd(32)} socket=${item.gripSocket}`);
      }
    }
    return;
  }

  const results = [];
  let totalBytes = 0;
  for (const poseKey of poseFilter) {
    const res = buildAndExportPose(poseKey, outDir);
    totalBytes += res.glbBytes;
    const st = res.meta.stats;
    const au = res.meta.audits;
    const bInfo = au.bucketWater
      ? ` bucketWater[inR=${au.bucketWater.inWaterCylR} inL=${au.bucketWater.inWaterCylL} over2D=${au.bucketWater.overWater2DR} minW=${au.bucketWater.minWaterDistM}m bail=${au.bucketWater.minBailDistM}m rim=${au.bucketWater.minRimDistM}m]`
      : '';
    console.log(
      `[FP-HANDS-V2] ${poseKey.padEnd(14)} -> ${res.assetId.padEnd(32)} ` +
      `baseVox=${st.baseVoxels} halfVox=+${st.gloveHalfVoxels} fullVox=+${st.gloveFullVoxels} ` +
      `tris=${st.triangles} kb=${Math.round(res.glbBytes / 1024)} ` +
      `nearClear=${au.nearPlaneClearanceM}m deepClipR=${au.gripR.deepClipVoxels} deepClipL=${au.gripL.deepClipVoxels} ` +
      `pruned=${st.prunedFloatingBase}/${st.prunedFloatingHalf}/${st.prunedFloatingFull}${bInfo} (${res.elapsedMs}ms)`
    );
    results.push({
      poseKey: res.poseKey,
      assetId: res.assetId,
      glbBytes: res.glbBytes,
      stats: st,
      audits: au,
      weaponCalibration: res.meta.weaponCalibration,
      syncChannelsV2: res.meta.syncChannelsV2,
    });
  }

  console.log(`[FP-HANDS-V2] Done: ${results.length} poses baked to ${outDir} (total ${(totalBytes / 1048576).toFixed(2)} MB)`);
  if (reportPath) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify({ voxelSizeMeters: VOXEL_SIZE, poses: results }, null, 2) + '\n');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
