#!/usr/bin/env node
/**
 * @file scripts/engineering/check-wardrobe-motion.mjs
 * M3-03 deterministic 10-pose dynamic garment / cloth clip-verification gate.
 *
 * Loads `godot/data/wardrobe_runtime_v1.json` + `godot/data/wardrobe_index_v1.json`,
 * resolves every item honestly gated as `cloth_motion_unverified`, rebuilds the
 * authored 1 cm wearable descriptor (read-only, via the live catalog), reproduces the
 * admitted M3-01 per-race bone-local fit, converts the cloth voxels into a wearable
 * XPBD lattice (cylindrical body-hugging bins, collar / clasp pins on the
 * neck/chest/shoulder bones) and sweeps it through the frozen 10-pose library
 * (`godot/scripts/wardrobe_motion/wardrobe_motion_poses_v1.json`) against analytical
 * posed body colliders (elliptic torso cylinders, limb capsules, trapezius capsules
 * and protected organ exclusion capsules such as tails / horns).
 *
 * The solver is a 1:1 f64 mirror of `rust/seed_core/src/cloth.rs`
 * (`WearableClothPanel`, `evaluate_10_pose_clearance`). Verdicts are never
 * rubber-stamped: penetration is measured after the stretch constraints have been
 * projected (an inextensible garment that cannot avoid a limb shows a real clip),
 * calibrated only by the rest-pose cage baseline of the very same (sample, collider)
 * pair so static cage inflation cannot hide or invent dynamic clips.
 *
 * CLI:
 *   node scripts/engineering/check-wardrobe-motion.mjs --summary
 *   node scripts/engineering/check-wardrobe-motion.mjs --json
 *   node scripts/engineering/check-wardrobe-motion.mjs --strict
 *   options: --write-verdicts (refresh committed Godot verdict snapshot),
 *            --write-parity-fixture (refresh the Rust/JS parity fixture),
 *            --report <path> (default artifacts/delivery/m3-wardrobe-motion/cloth_motion_report.v1.json),
 *            --no-report, --only <id,id>, --workers <n>
 */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const POSE_LIBRARY_PATH = resolve(REPO_ROOT, 'godot/scripts/wardrobe_motion/wardrobe_motion_poses_v1.json');
export const VERDICTS_PATH = resolve(REPO_ROOT, 'godot/scripts/wardrobe_motion/cloth_motion_verdicts_v1.json');
export const DEFAULT_REPORT_PATH = resolve(REPO_ROOT, 'artifacts/delivery/m3-wardrobe-motion/cloth_motion_report.v1.json');
const RUNTIME_PATH = resolve(REPO_ROOT, 'godot/data/wardrobe_runtime_v1.json');
const INDEX_PATH = resolve(REPO_ROOT, 'godot/data/wardrobe_index_v1.json');
const RACE_PROFILES_PATH = resolve(REPO_ROOT, 'data/characters/race_appearance_profiles.json');
export const PARITY_FIXTURE_PATH = resolve(REPO_ROOT, 'godot/scripts/wardrobe_motion/cloth_motion_parity_fixture_v1.json');
/** Real (item, race) pairs frozen into the Rust parity fixture: one full pass, one honest clip failure. */
export const PARITY_CASES = Object.freeze([
  ['c11_mhg_glowsilk_spiderweb_mantilla', 'c2_rc_race_steppe_nomad_human'],
  ['c5_wrd_cloak_clasped_wool_shoulder_capelet', 'c2_rc_race_steppe_nomad_human'],
]);

export const MOTION_POSE_LIBRARY = Object.freeze(JSON.parse(readFileSync(POSE_LIBRARY_PATH, 'utf8')));
export const POSE_IDS = Object.freeze(MOTION_POSE_LIBRARY.poses.map(p => p.id));
export const SOLVER = MOTION_POSE_LIBRARY.solver;
export const THRESHOLDS = MOTION_POSE_LIBRARY.thresholds;
export const ADMITTED_STATIC_STATUSES = Object.freeze(['native_fit', 'adapted_fit', 'verified_layered_fit']);
const CELL_M = 0.01;
const GRAVITY_Y = -9.81;
const TORSO_BONES = ['pelvis', 'spine', 'chest', 'neck', 'head'];
const LIMB_BONES = ['shoulder', 'upperArm', 'forearm', 'hand', 'thigh', 'shin', 'foot'];
const PHYSICAL_ORGAN_KINDS = new Set(['tail', 'wings', 'horns', 'long_ears', 'snout', 'tusks', 'fungal_cap', 'crest', 'braided_beard']);
const BONE_ORDER = Object.keys(MOTION_POSE_LIBRARY.boneParents);

// ---------------------------------------------------------------------------
// Small deterministic math helpers (row-major 3x3 matrices as plain arrays)
// ---------------------------------------------------------------------------

const DEG = Math.PI / 180;

function matMul(a, b) {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

/** R = Ry * Rx * Rz (degrees), matching `wearable_euler_matrix` in cloth.rs. */
export function eulerMatrix(rxDeg, ryDeg, rzDeg) {
  const [sx, cx] = [Math.sin(rxDeg * DEG), Math.cos(rxDeg * DEG)];
  const [sy, cy] = [Math.sin(ryDeg * DEG), Math.cos(ryDeg * DEG)];
  const [sz, cz] = [Math.sin(rzDeg * DEG), Math.cos(rzDeg * DEG)];
  const rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  return matMul(ry, matMul(rx, rz));
}

function matVec(m, v) {
  return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
}

function matTVec(m, v) {
  return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
}

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/** Euclidean length via explicit sqrt (bit-identical with the Rust mirror; avoids Math.hypot scaling). */
function len3(dx, dy, dz) {
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function smoothstep01(t) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function segDist(p, a, b) {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const abz = b[2] - a[2];
  const l2 = abx * abx + aby * aby + abz * abz;
  let t = 0;
  if (l2 > 1e-12) t = Math.min(1, Math.max(0, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / l2));
  const dx = p[0] - (a[0] + abx * t);
  const dy = p[1] - (a[1] + aby * t);
  const dz = p[2] - (a[2] + abz * t);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// ---------------------------------------------------------------------------
// Body rig: species cage -> posable analytical colliders
// ---------------------------------------------------------------------------

function segField(seg, camel, snake) {
  return seg[camel] ?? seg[snake];
}

/**
 * Builds the posable wearable body rig from an M3-01 species cage (`measureSpeciesBodyCage`
 * output, camelCase) or a Rust-style snake_case cage. Mirrors `WearableBodyRig::from_body_cage`.
 */
export function buildWearableBodyRig(cage) {
  const bones = {};
  const src = cage.bones;
  for (const name of Object.keys(src)) {
    const s = src[name];
    const bmin = segField(s, 'boundsMinM', 'bounds_min_m');
    const bmax = segField(s, 'boundsMaxM', 'bounds_max_m');
    bones[name] = {
      origin: [...segField(s, 'originM', 'origin_m')],
      end: [...segField(s, 'endM', 'end_m')],
      center: [...segField(s, 'centerM', 'center_m')],
      rx: segField(s, 'radiusXM', 'radius_x_m'),
      rzF: segField(s, 'radiusZFrontM', 'radius_z_front_m'),
      rzB: segField(s, 'radiusZBackM', 'radius_z_back_m'),
      yMin: bmin[1],
      yMax: bmax[1],
    };
  }
  for (const req of ['pelvis', 'spine', 'chest', 'neck', 'head', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'thigh.L', 'thigh.R']) {
    if (!bones[req]) throw new Error(`wearable body rig missing bone ${req}`);
  }
  const colliders = [];
  const shoulderY = Math.min(bones['shoulder.L'].origin[1], bones['shoulder.R'].origin[1]);
  for (const name of TORSO_BONES) {
    const b = bones[name];
    const yMax = name === 'chest' ? Math.min(b.yMax, shoulderY) : b.yMax;
    // The cranium is an ellipsoid (a flat-bottomed cylinder would invent a phantom occiput shelf).
    const kind = name === 'head' ? 'ellipsoid' : 'elliptic';
    colliders.push({ kind, bone: name, label: name, center: [b.center[0], b.center[2]], rx: b.rx, rzF: b.rzF, rzB: b.rzB, yMin: b.yMin, yMax });
  }
  const neck = bones.neck;
  for (const side of ['L', 'R']) {
    const sh = bones[`shoulder.${side}`];
    const sign = side === 'L' ? -1 : 1;
    const shR = 0.5 * (sh.rx + 0.5 * (sh.rzF + sh.rzB));
    colliders.push({
      kind: 'capsule',
      bone: 'chest',
      label: `trapezius.${side}`,
      a: [sign * neck.rx * 0.8, neck.yMin + 0.01, neck.center[2]],
      b: [sh.origin[0], sh.origin[1] + 0.02, sh.origin[2]],
      r: 0.6 * shR,
    });
    for (const limb of LIMB_BONES) {
      const name = `${limb}.${side}`;
      const b = bones[name];
      if (!b) continue;
      colliders.push({ kind: 'capsule', bone: name, label: name, a: [...b.origin], b: [...b.end], r: 0.5 * (b.rx + 0.5 * (b.rzF + b.rzB)) });
    }
  }
  const organs = [];
  for (const o of cage.protectedOrgans ?? cage.protected_organs ?? []) {
    if (!PHYSICAL_ORGAN_KINDS.has(o.kind)) continue;
    const p0 = o.p0M ?? o.p0_m;
    const p1 = o.p1M ?? o.p1_m;
    const radius = o.radiusM ?? o.radius_m;
    if (!p0 || !p1 || !Number.isFinite(radius)) continue;
    const bone = o.kind === 'tail' ? 'tail' : o.kind === 'wings' ? 'wings' : (o.bone ?? 'head');
    organs.push({ kind: o.kind, bone, origin: [...p0] });
    colliders.push({ kind: 'capsule', bone, label: `organ:${o.kind}`, a: [...p0], b: [...p1], r: radius });
  }
  // Bind-pose lowest foot point (ground reference).
  let bindSole = Infinity;
  for (const c of colliders) {
    if (c.kind === 'capsule' && c.bone.startsWith('foot.')) bindSole = Math.min(bindSole, c.a[1] - c.r, c.b[1] - c.r);
  }
  if (!Number.isFinite(bindSole)) bindSole = 0;
  const tailOrigin = organs.find(o => o.bone === 'tail')?.origin ?? bones.pelvis.origin;
  const wingOrigin = organs.find(o => o.bone === 'wings')?.origin ?? bones.chest.origin;
  return { bones, colliders, organs, bindSole, tailOrigin, wingOrigin, chestCenterZ: bones.chest.center[2] };
}

function boneOrigin(rig, name) {
  if (name === 'tail') return rig.tailOrigin;
  if (name === 'wings') return rig.wingOrigin;
  return rig.bones[name]?.origin ?? null;
}

/**
 * Forward kinematics for a pose blended by `s` in [0,1] with world root offset.
 * Returns per-bone { R, T, O } with world(x) = T + R (x - O).
 */
export function poseBodyRig(rig, pose, s, rootOffset) {
  const out = {};
  for (const name of BONE_ORDER) {
    const O = boneOrigin(rig, name);
    if (!O) continue;
    const parent = MOTION_POSE_LIBRARY.boneParents[name];
    const rot = pose.rotationsDeg[name];
    const L = rot ? eulerMatrix(rot[0] * s, rot[1] * s, rot[2] * s) : IDENTITY;
    if (!parent) {
      out[name] = { R: L, T: [O[0] + rootOffset[0], O[1] + rootOffset[1], O[2] + rootOffset[2]], O };
      continue;
    }
    const p = out[parent];
    const d = matVec(p.R, [O[0] - p.O[0], O[1] - p.O[1], O[2] - p.O[2]]);
    out[name] = { R: rot ? matMul(p.R, L) : p.R, T: [p.T[0] + d[0], p.T[1] + d[1], p.T[2] + d[2]], O };
  }
  return out;
}

function xform(bt, p) {
  const d = matVec(bt.R, [p[0] - bt.O[0], p[1] - bt.O[1], p[2] - bt.O[2]]);
  return [bt.T[0] + d[0], bt.T[1] + d[1], bt.T[2] + d[2]];
}

/** Integral of the smoothstep blend over [0, t] (root velocity ramps with the pose blend). */
export function blendIntegral(blendS, t) {
  if (blendS <= 0) return t;
  if (t >= blendS) return 0.5 * blendS + (t - blendS);
  const u = Math.max(0, t / blendS);
  return blendS * (u * u * u - 0.5 * u * u * u * u);
}

/** Root offset at time t for a pose (ground alignment, ramped root velocity, airborne ballistic arc). */
export function rootOffsetAt(rig, pose, s, t) {
  const v = pose.rootVelocityMps;
  const travel = blendIntegral(pose.blendS, t);
  const off = [v[0] * travel, v[1] * travel, v[2] * travel];
  if (pose.grounded) {
    const posed = poseBodyRig(rig, pose, s, [0, 0, 0]);
    let low = Infinity;
    for (const c of rig.colliders) {
      if (c.kind !== 'capsule' || !c.bone.startsWith('foot.')) continue;
      const bt = posed[c.bone];
      low = Math.min(low, xform(bt, c.a)[1] - c.r, xform(bt, c.b)[1] - c.r);
    }
    if (Number.isFinite(low)) off[1] += rig.bindSole - low;
  } else if (pose.airborneApexM > 0) {
    const v0 = Math.sqrt(2 * -GRAVITY_Y * pose.airborneApexM);
    const tc = Math.min(t, v0 / -GRAVITY_Y);
    off[1] += v0 * tc + 0.5 * GRAVITY_Y * tc * tc;
  }
  return off;
}

/** Instantiates world-space colliders for a posed rig (allocates once, update in place). */
function makeWorldColliders(rig) {
  return rig.colliders.map(c => ({
    src: c,
    kind: c.kind,
    label: c.label,
    bone: c.bone,
    a: [0, 0, 0],
    b: [0, 0, 0],
    r: c.r ?? 0,
    R: IDENTITY,
    T: [0, 0, 0],
    O: [0, 0, 0],
    bc: [0, 0, 0],
    br: 0,
  }));
}

function updateWorldColliders(world, posed) {
  for (const w of world) {
    const c = w.src;
    const bt = posed[c.bone];
    if (c.kind === 'capsule') {
      w.a = xform(bt, c.a);
      w.b = xform(bt, c.b);
      w.bc = [(w.a[0] + w.b[0]) * 0.5, (w.a[1] + w.b[1]) * 0.5, (w.a[2] + w.b[2]) * 0.5];
      const hx = w.b[0] - w.a[0];
      const hy = w.b[1] - w.a[1];
      const hz = w.b[2] - w.a[2];
      w.br = 0.5 * Math.sqrt(hx * hx + hy * hy + hz * hz) + c.r;
    } else {
      w.R = bt.R;
      w.T = bt.T;
      w.O = bt.O;
      const cy = 0.5 * (c.yMin + c.yMax);
      w.bc = xform(bt, [c.center[0], cy, c.center[1]]);
      const rr = Math.max(c.rx, c.rzF, c.rzB);
      const hh = 0.5 * (c.yMax - c.yMin);
      w.br = Math.sqrt(rr * rr + hh * hh);
    }
  }
}

/**
 * Signed distance (meters, negative inside) from p to a world collider; when `offset`
 * is finite and sd < offset, writes the projected point into `outP` and returns sd.
 */
/** Cap-rim fillet radius of a torso elliptic cylinder (mirrors `torso_fillet_m` in cloth.rs). */
export function torsoFillet(c) {
  return Math.min(SOLVER.torsoFilletRatio * Math.min(c.rx, c.rzF, c.rzB), 0.45 * (c.yMax - c.yMin));
}

function colliderSd(w, p, offset, outP) {
  if (w.kind === 'capsule') {
    const a = w.a;
    const b = w.b;
    const abx = b[0] - a[0];
    const aby = b[1] - a[1];
    const abz = b[2] - a[2];
    const l2 = abx * abx + aby * aby + abz * abz;
    let t = 0;
    if (l2 > 1e-12) t = Math.min(1, Math.max(0, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / l2));
    const cx = a[0] + abx * t;
    const cy = a[1] + aby * t;
    const cz = a[2] + abz * t;
    let dx = p[0] - cx;
    let dy = p[1] - cy;
    let dz = p[2] - cz;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const sd = d - w.r;
    if (outP && sd < offset) {
      if (d > 1e-9) {
        dx /= d;
        dy /= d;
        dz /= d;
      } else {
        dx = 0;
        dy = 0;
        dz = -1;
      }
      const m = w.r + offset;
      outP[0] = cx + dx * m;
      outP[1] = cy + dy * m;
      outP[2] = cz + dz * m;
    }
    return sd;
  }
  const c = w.src;
  const R = w.R;
  const rel = [p[0] - w.T[0], p[1] - w.T[1], p[2] - w.T[2]];
  const lx = R[0] * rel[0] + R[3] * rel[1] + R[6] * rel[2] + w.O[0];
  const ly = R[1] * rel[0] + R[4] * rel[1] + R[7] * rel[2] + w.O[1];
  const lz = R[2] * rel[0] + R[5] * rel[1] + R[8] * rel[2] + w.O[2];
  if (w.kind === 'ellipsoid') {
    const cy = 0.5 * (c.yMin + c.yMax);
    const ry = Math.max(0.5 * (c.yMax - c.yMin), 1e-4);
    const ex = lx - c.center[0];
    const ey = ly - cy;
    const ez = lz - c.center[1];
    const erz = ez >= 0 ? c.rzF : c.rzB;
    const kx = ex / c.rx;
    const ky = ey / ry;
    const kz = ez / erz;
    const k = Math.sqrt(kx * kx + ky * ky + kz * kz);
    const len = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (k < 1e-9 || len < 1e-9) {
      const sd0 = -Math.min(c.rx, ry, erz);
      if (outP && sd0 < offset) {
        const wp = matVec(R, [c.center[0] - w.O[0], cy - w.O[1], c.center[1] - erz - offset - w.O[2]]);
        outP[0] = w.T[0] + wp[0];
        outP[1] = w.T[1] + wp[1];
        outP[2] = w.T[2] + wp[2];
      }
      return sd0;
    }
    const sd = len * (1 - 1 / k);
    if (outP && sd < offset) {
      const m = len / k + offset;
      const nx = c.center[0] + (ex / len) * m;
      const ny = cy + (ey / len) * m;
      const nz = c.center[1] + (ez / len) * m;
      const wp = matVec(R, [nx - w.O[0], ny - w.O[1], nz - w.O[2]]);
      outP[0] = w.T[0] + wp[0];
      outP[1] = w.T[1] + wp[1];
      outP[2] = w.T[2] + wp[2];
    }
    return sd;
  }
  const dx = lx - c.center[0];
  const dz = lz - c.center[1];
  const rz = dz >= 0 ? c.rzF : c.rzB;
  const r = Math.sqrt(dx * dx + dz * dz);
  let ux = 0;
  let uz = -1;
  if (r > 1e-9) {
    ux = dx / r;
    uz = dz / r;
  }
  const ex = ux / c.rx;
  const ez = uz / rz;
  const br = 1 / Math.sqrt(ex * ex + ez * ez);
  const radial = r - br;
  // Rounded-edge elliptic cylinder: torso segments have filleted cap rims (no phantom
  // 90-degree corners); points inside the band always exit radially.
  const ySign = ly > 0.5 * (c.yMin + c.yMax) ? 1 : -1;
  const dyS = ySign > 0 ? ly - c.yMax : c.yMin - ly;
  const f = torsoFillet(c);
  const qx = radial + f;
  const qy = dyS + f;
  let sd;
  let zone;
  if (qx > 0 && qy > 0) {
    sd = Math.sqrt(qx * qx + qy * qy) - f;
    zone = 1;
  } else if (dyS > 0) {
    sd = dyS;
    zone = 2;
  } else {
    sd = radial;
    zone = 0;
  }
  if (outP && sd < offset) {
    let nx = lx;
    let ny = ly;
    let nz = lz;
    if (zone === 0) {
      const m = br + offset;
      nx = c.center[0] + ux * m;
      nz = c.center[1] + uz * m;
    } else if (zone === 2) {
      ny = ySign > 0 ? c.yMax + offset : c.yMin - offset;
    } else {
      const len = Math.max(sd + f, 1e-9);
      const k = offset - sd;
      nx = lx + ux * (qx / len) * k;
      nz = lz + uz * (qx / len) * k;
      ny = ly + ySign * (qy / len) * k;
    }
    const d = [nx - w.O[0], ny - w.O[1], nz - w.O[2]];
    const wp = matVec(R, d);
    outP[0] = w.T[0] + wp[0];
    outP[1] = w.T[1] + wp[1];
    outP[2] = w.T[2] + wp[2];
  }
  return sd;
}

// ---------------------------------------------------------------------------
// Wearable cloth panel: authored voxels -> cylindrical XPBD lattice
// ---------------------------------------------------------------------------

/**
 * Converts authored / fitted 1 cm wearable cells into a wearable cloth panel.
 * Mirrors `WearableClothPanel::from_samples` in cloth.rs.
 *
 * @param {Array<{x:number,y:number,z:number,dy?:number,cloth?:boolean}>} cells
 * @param {object} rig wearable body rig (bind space)
 * @param {{pinnedEdge?: string, id?: string}} options
 */
export function buildWearableClothPanel(cells, rig, options = {}) {
  const bins = SOLVER.thetaBins;
  const rowM = SOLVER.rowSpacingM;
  const zc = rig.chestCenterZ;
  const clothPts = [];
  const rigidPts = [];
  for (const c of cells) {
    const p = [(c.x + 0.5) * CELL_M, (c.y + (c.dy ?? 0) + 0.5) * CELL_M, (c.z + 0.5) * CELL_M];
    if (c.cloth) clothPts.push(p);
    else rigidPts.push({ p, bone: c.bone ?? '' });
  }
  return buildWearableClothPanelFromSamples(clothPts, rigidPts, rig, { ...options, bins, rowM, zc });
}

/**
 * @param {number[][]} clothPts cloth voxel centers (bind space, meters)
 * @param {Array<{p:number[], bone?:string}>} rigidPts non-cloth hardware voxels with their authored part bone
 */
export function buildWearableClothPanelFromSamples(clothPts, rigidPts, rig, options = {}) {
  const bins = options.bins ?? SOLVER.thetaBins;
  const rowM = options.rowM ?? SOLVER.rowSpacingM;
  const zc = options.zc ?? rig.chestCenterZ;
  const binMap = new Map();
  for (const p of clothPts) {
    const dzb = p[2] - zc;
    const theta = Math.atan2(p[0], -dzb);
    let t = Math.floor(((theta + Math.PI) / (2 * Math.PI)) * bins);
    if (t >= bins) t = bins - 1;
    if (t < 0) t = 0;
    const row = Math.floor(p[1] / rowM);
    const key = row * bins + t;
    const r = Math.sqrt(p[0] * p[0] + dzb * dzb);
    const cur = binMap.get(key);
    if (!cur || r < cur.r || (r === cur.r && (p[1] < cur.p[1] || (p[1] === cur.p[1] && p[0] < cur.p[0])))) {
      binMap.set(key, { row, t, r, p, count: (cur?.count ?? 0) + 1 });
    } else {
      cur.count += 1;
    }
  }
  const keys = [...binMap.keys()].sort((a, b) => a - b);
  const index = new Map();
  const rest = [];
  const rowsOf = [];
  const colsOf = [];
  for (const key of keys) {
    const b = binMap.get(key);
    const dzb = b.p[2] - zc;
    const r = Math.max(b.r, 1e-6);
    const inner = Math.max(0, r - 0.5 * CELL_M) / r;
    index.set(key, rest.length);
    rest.push([b.p[0] * inner, b.p[1], zc + dzb * inner]);
    rowsOf.push(b.row);
    colsOf.push(b.t);
  }
  const n = rest.length;
  const lookup = (row, t) => index.get(row * bins + (((t % bins) + bins) % bins));
  const rigidSamples = downsampleRigid(rigidPts, SOLVER.rigidSampleSpacingM, rig);
  const stretch = [];
  const shear = [];
  const bend = [];
  const triangles = [];
  const dist = (i, j) => len3(rest[j][0] - rest[i][0], rest[j][1] - rest[i][1], rest[j][2] - rest[i][2]);
  for (let i = 0; i < n; i++) {
    const row = rowsOf[i];
    const t = colsOf[i];
    const right = bins > 2 ? lookup(row, t + 1) : undefined;
    const up = lookup(row + 1, t);
    const upRight = lookup(row + 1, t + 1);
    if (right !== undefined && right !== i) stretch.push([i, right, dist(i, right)]);
    if (up !== undefined) stretch.push([i, up, dist(i, up)]);
    if (upRight !== undefined && upRight !== i) shear.push([i, upRight, dist(i, upRight)]);
    const upLeft = lookup(row + 1, t - 1);
    if (upLeft !== undefined && upLeft !== i) shear.push([i, upLeft, dist(i, upLeft)]);
    const right2 = lookup(row, t + 2);
    if (bins > 4 && right2 !== undefined && right2 !== i) bend.push([i, right2, dist(i, right2)]);
    const up2 = lookup(row + 2, t);
    if (up2 !== undefined) bend.push([i, up2, dist(i, up2)]);
    if (right !== undefined && up !== undefined && upRight !== undefined) {
      triangles.push([i, right, upRight], [i, upRight, up]);
    }
  }
  // Pins: collar band column tops + cloth sewn to rigid hardware.
  const pinned = new Uint8Array(n);
  let topY = -Infinity;
  const colTop = new Map();
  for (let i = 0; i < n; i++) {
    const cur = colTop.get(colsOf[i]);
    if (cur === undefined || rowsOf[i] > rowsOf[cur]) colTop.set(colsOf[i], i);
  }
  for (const i of colTop.values()) topY = Math.max(topY, rest[i][1]);
  const pinnedEdge = options.pinnedEdge ?? 'top';
  if (pinnedEdge === 'top') {
    for (const i of colTop.values()) if (rest[i][1] >= topY - 0.08) pinned[i] = 1;
  }
  if (rigidSamples.length && n) {
    const r2 = SOLVER.clothPinRigidRadiusM + 0.5 * SOLVER.rigidSampleSpacingM;
    for (let i = 0; i < n; i++) {
      if (pinned[i]) continue;
      for (const { p: q } of rigidSamples) {
        if (len3(q[0] - rest[i][0], q[1] - rest[i][1], q[2] - rest[i][2]) <= r2) {
          pinned[i] = 1;
          break;
        }
      }
    }
  }
  // Islands without any pin get their column tops pinned (sewn to the garment body).
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of [...stretch, ...shear]) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const island = new Int32Array(n).fill(-1);
  let islands = 0;
  let autoPinnedIslands = 0;
  for (let s0 = 0; s0 < n; s0++) {
    if (island[s0] >= 0) continue;
    const members = [];
    const stack = [s0];
    island[s0] = islands;
    while (stack.length) {
      const k = stack.pop();
      members.push(k);
      for (const j of adj[k]) {
        if (island[j] < 0) {
          island[j] = islands;
          stack.push(j);
        }
      }
    }
    if (!members.some(k => pinned[k])) {
      autoPinnedIslands++;
      const maxRow = Math.max(...members.map(k => rowsOf[k]));
      for (const k of members) if (rowsOf[k] === maxRow) pinned[k] = 1;
    }
    islands++;
  }
  const pinBones = MOTION_POSE_LIBRARY.pinBones;
  const pinBone = new Array(n).fill('');
  for (let i = 0; i < n; i++) {
    if (!pinned[i]) continue;
    pinBone[i] = nearestBone(rig, rest[i], pinBones);
  }
  // Worn rest state: free particles are projected out of the rest-pose body (the static
  // M3-01 fit already admitted the garment; motion is judged from the worn drape).
  settleWornRest(rest, pinned, rig);
  for (const e of [...stretch, ...shear, ...bend]) e[2] = dist(e[0], e[1]);
  // Pinned-pinned edges are skinned seams (they deform with the body like skin), not cloth DOFs.
  const freeEdge = e => !(pinned[e[0]] && pinned[e[1]]);
  const stretchFree = stretch.filter(freeEdge);
  const shearFree = shear.filter(freeEdge);
  const bendFree = bend.filter(freeEdge);
  // Long-range attachment tethers: each free particle stays within maxStrain x its rest
  // distance from the nearest pin (industry-standard inextensible cape tethers).
  const tetherPin = new Int32Array(n).fill(-1);
  const tetherLen = new Float64Array(n);
  const pinList = [];
  for (let i = 0; i < n; i++) if (pinned[i]) pinList.push(i);
  for (let i = 0; i < n; i++) {
    if (pinned[i]) continue;
    let best = -1;
    let bestD = Infinity;
    for (const j of pinList) {
      const d = dist(i, j);
      if (d < bestD - 1e-12) {
        bestD = d;
        best = j;
      }
    }
    tetherPin[i] = best;
    tetherLen[i] = bestD;
  }
  const rigid = rigidSamples;
  return {
    id: options.id ?? 'wearable_cloth_panel',
    rest,
    pinned,
    pinBone,
    stretch: stretchFree,
    shear: shearFree,
    bend: bendFree,
    triangles,
    tetherPin: Array.from(tetherPin),
    tetherLen: Array.from(tetherLen),
    rigid,
    stats: {
      particles: n,
      pins: pinned.reduce((a, b) => a + b, 0),
      stretchConstraints: stretchFree.length,
      shearConstraints: shearFree.length,
      bendConstraints: bendFree.length,
      triangles: triangles.length,
      rigidSamples: rigid.length,
      islands,
      autoPinnedIslands,
      clothVoxels: clothPts.length,
      rigidVoxels: rigidPts.length,
    },
  };
}

function nearestBone(rig, p, candidates) {
  let best = candidates[0];
  let bestD = Infinity;
  for (const name of candidates) {
    const b = rig.bones[name];
    if (!b) continue;
    const d = segDist(p, b.origin, b.end);
    if (d < bestD - 1e-12) {
      bestD = d;
      best = name;
    }
  }
  return best;
}

/**
 * Downsamples rigid hardware voxels per (authored bone, cell). Hardware rides its authored
 * part bone exactly like the runtime `BoneAttachment3D` binding; unknown bones fall back to
 * the nearest collar pin bone.
 */
function downsampleRigid(pts, spacing, rig) {
  const cells = new Map();
  for (const { p, bone } of pts) {
    const k = `${bone ?? ''}|${Math.floor(p[0] / spacing)},${Math.floor(p[1] / spacing)},${Math.floor(p[2] / spacing)}`;
    const cur = cells.get(k);
    if (cur) {
      cur[0] += p[0];
      cur[1] += p[1];
      cur[2] += p[2];
      cur[3] += 1;
    } else cells.set(k, [p[0], p[1], p[2], 1]);
  }
  const keys = [...cells.keys()].sort();
  return keys.map(k => {
    const c = cells.get(k);
    const p = [c[0] / c[3], c[1] / c[3], c[2] / c[3]];
    const authored = k.slice(0, k.indexOf('|'));
    const posable = Object.hasOwn(MOTION_POSE_LIBRARY.boneParents, authored) && boneOrigin(rig, authored);
    const bone = posable ? authored : nearestBone(rig, p, MOTION_POSE_LIBRARY.pinBones);
    return { p, bone };
  });
}

/** Projects free rest particles out of the bind-pose colliders (collision offset, 3 passes). */
function settleWornRest(rest, pinned, rig) {
  const world = makeWorldColliders(rig);
  const idle = MOTION_POSE_LIBRARY.poses[0];
  updateWorldColliders(world, poseBodyRig(rig, idle, 0, rootOffsetAt(rig, idle, 0, 0)));
  const outP = [0, 0, 0];
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < rest.length; i++) {
      if (pinned[i]) continue;
      const pt = rest[i];
      for (const w of world) {
        if (colliderSd(w, pt, SOLVER.collisionOffsetM, outP) < SOLVER.collisionOffsetM) {
          pt[0] = outP[0];
          pt[1] = outP[1];
          pt[2] = outP[2];
        }
      }
      if (pt[1] < SOLVER.clothThicknessM) pt[1] = SOLVER.clothThicknessM;
    }
  }
}

// ---------------------------------------------------------------------------
// 10-pose kinematic sweep evaluator
// ---------------------------------------------------------------------------

function round3(x) {
  return Math.round(x * 1000) / 1000;
}

/**
 * Evaluates one pose sweep. Returns structured per-pose metrics
 * (`max_penetration_mm`, `self_fold_ratio`, `pin_stretch_ratio`, `passed`, `failure_reason`).
 */
export function evaluatePoseSweep(panel, rig, pose, baseline) {
  const n = panel.rest.length;
  const dt = SOLVER.frameDtS;
  const subs = SOLVER.substeps;
  const h = dt / subs;
  const thick = SOLVER.clothThicknessM;
  const offset = SOLVER.collisionOffsetM;
  const world = makeWorldColliders(rig);
  const nc = world.length;
  const wind = pose.windMps ?? SOLVER.ambientWindMps;
  const drag = SOLVER.dragPerS;
  const damp = Math.max(0, 1 - SOLVER.dampingPerS * h);
  const vmax = SOLVER.maxParticleSpeedMps;
  const totalS = pose.blendS + pose.holdS;
  const frames = Math.max(1, Math.round(totalS / dt));
  const maxStrain = SOLVER.maxStrainRatio;
  const x = new Float64Array(n * 3);
  const xp = new Float64Array(n * 3);
  const v = new Float64Array(n * 3);
  const restPosed = poseBodyRig(rig, pose, 0, rootOffsetAt(rig, pose, 0, 0));
  for (let i = 0; i < n; i++) {
    const q = panel.pinned[i] ? xform(restPosed[panel.pinBone[i]], panel.rest[i]) : panel.rest[i];
    x[i * 3] = q[0];
    x[i * 3 + 1] = q[1];
    x[i * 3 + 2] = q[2];
  }
  const groups = [
    [panel.stretch, SOLVER.stretchCompliance],
    [panel.shear, SOLVER.shearCompliance],
    [panel.bend, SOLVER.bendCompliance],
  ];
  const outP = [0, 0, 0];
  const pt = [0, 0, 0];
  let bench = null;
  const peak = { calibrated: 0, raw: 0, label: '', t: 0, rigid: 0, rigidLabel: '' };
  let peakPinStretch = 1;
  let peakPinStretchLabel = '';
  let peakStretch = 1;
  let envPen = 0;
  let nonFinite = false;
  let posed = restPosed;

  const nearestContact = p => {
    let best = '';
    let bestSd = Infinity;
    for (const w of world) {
      const sd = colliderSd(w, p, NaN, null);
      if (sd < bestSd) {
        bestSd = sd;
        best = w.label;
      }
    }
    return best;
  };

  const collide = () => {
    for (let i = 0; i < n; i++) {
      if (panel.pinned[i]) continue;
      const k = i * 3;
      pt[0] = x[k];
      pt[1] = x[k + 1];
      pt[2] = x[k + 2];
      for (let ci = 0; ci < nc; ci++) {
        const w = world[ci];
        const ddx = pt[0] - w.bc[0];
        const ddy = pt[1] - w.bc[1];
        const ddz = pt[2] - w.bc[2];
        const reach = w.br + offset + 0.01;
        if (ddx * ddx + ddy * ddy + ddz * ddz > reach * reach) continue;
        const sd = colliderSd(w, pt, offset, outP);
        if (sd < offset) {
          pt[0] = outP[0];
          pt[1] = outP[1];
          pt[2] = outP[2];
        }
      }
      if (pt[1] < thick) pt[1] = thick;
      if (bench) projectBench(bench, pt, thick);
      x[k] = pt[0];
      x[k + 1] = pt[1];
      x[k + 2] = pt[2];
    }
  };

  const measure = (tNow, final) => {
    // Cloth samples: particles + structural edge midpoints (calibrated by the rest baseline).
    let calibrated = 0;
    let raw = 0;
    let label = '';
    let kind = '';
    const sampleCount = n + panel.stretch.length;
    for (let si = 0; si < sampleCount; si++) {
      if (si < n) {
        pt[0] = x[si * 3];
        pt[1] = x[si * 3 + 1];
        pt[2] = x[si * 3 + 2];
      } else {
        const [a, b] = panel.stretch[si - n];
        pt[0] = 0.5 * (x[a * 3] + x[b * 3]);
        pt[1] = 0.5 * (x[a * 3 + 1] + x[b * 3 + 1]);
        pt[2] = 0.5 * (x[a * 3 + 2] + x[b * 3 + 2]);
      }
      for (let ci = 0; ci < nc; ci++) {
        const w = world[ci];
        const ddx = pt[0] - w.bc[0];
        const ddy = pt[1] - w.bc[1];
        const ddz = pt[2] - w.bc[2];
        const reach = w.br + 0.01;
        if (ddx * ddx + ddy * ddy + ddz * ddz > reach * reach) continue;
        const sd = colliderSd(w, pt, NaN, null);
        if (sd >= 0) continue;
        const depth = -sd;
        const cal = depth - baseline.cloth[si * nc + ci];
        if (depth > raw) raw = depth;
        if (cal > calibrated) {
          calibrated = cal;
          label = w.label;
          kind = si >= n ? 'edge' : panel.pinned[si] ? 'pin' : 'particle';
        }
      }
    }
    if (calibrated > peak.calibrated) {
      peak.calibrated = calibrated;
      peak.label = label;
      peak.kind = kind;
      peak.t = tNow;
    }
    if (raw > peak.raw) peak.raw = raw;
    // Rigid hardware samples ride their pin bone.
    for (let ri = 0; ri < panel.rigid.length; ri++) {
      const q = xform(posed[panel.rigid[ri].bone], panel.rigid[ri].p);
      for (let ci = 0; ci < nc; ci++) {
        const w = world[ci];
        const ddx = q[0] - w.bc[0];
        const ddy = q[1] - w.bc[1];
        const ddz = q[2] - w.bc[2];
        const reach = w.br + 0.01;
        if (ddx * ddx + ddy * ddy + ddz * ddz > reach * reach) continue;
        const sd = colliderSd(w, q, NaN, null);
        if (sd >= 0) continue;
        const cal = -sd - baseline.rigid[ri * nc + ci];
        if (cal > peak.rigid) {
          peak.rigid = cal;
          peak.rigidLabel = w.label;
        }
      }
    }
    // Pin stretch: tether demand (distance to the anchoring pin over its rest distance).
    for (let i = 0; i < n; i++) {
      const j = panel.tetherPin[i];
      if (j < 0) continue;
      // Sub-lattice tethers are dominated by the collision offset; floor at two rows.
      const L = Math.max(panel.tetherLen[i], 2 * SOLVER.rowSpacingM);
      const ratio = len3(x[i * 3] - x[j * 3], x[i * 3 + 1] - x[j * 3 + 1], x[i * 3 + 2] - x[j * 3 + 2]) / L;
      if (ratio > peakPinStretch) {
        peakPinStretch = ratio;
        peakPinStretchLabel = nearestContact([x[i * 3], x[i * 3 + 1], x[i * 3 + 2]]);
      }
    }
    for (const [a, b, r0] of panel.stretch) {
      const ratio = len3(x[b * 3] - x[a * 3], x[b * 3 + 1] - x[a * 3 + 1], x[b * 3 + 2] - x[a * 3 + 2]) / r0;
      if (ratio > peakStretch) peakStretch = ratio;
    }
    if (final && bench) {
      for (let i = 0; i < n; i++) {
        const y = x[i * 3 + 1];
        if (x[i * 3] > bench.min[0] && x[i * 3] < bench.max[0] && x[i * 3 + 2] > bench.min[2] && x[i * 3 + 2] < bench.max[2] && y < bench.max[1]) {
          envPen = Math.max(envPen, bench.max[1] - y);
        }
      }
    }
  };

  for (let f = 1; f <= frames && !nonFinite; f++) {
    for (let sstep = 1; sstep <= subs; sstep++) {
      const t = ((f - 1) * subs + sstep) * h;
      const s = pose.blendS > 0 ? smoothstep01(t / pose.blendS) : 1;
      posed = poseBodyRig(rig, pose, s, rootOffsetAt(rig, pose, s, t));
      updateWorldColliders(world, posed);
      if (pose.bench && !bench && s >= 1) bench = benchBox(world, posed);
      // 1. Integrate free particles (gravity + aerodynamic drag toward the wind).
      for (let i = 0; i < n; i++) {
        const k = i * 3;
        xp[k] = x[k];
        xp[k + 1] = x[k + 1];
        xp[k + 2] = x[k + 2];
        if (panel.pinned[i]) continue;
        let vx = v[k] + drag * (wind[0] - v[k]) * h;
        let vy = v[k + 1] + (GRAVITY_Y + drag * (wind[1] - v[k + 1])) * h;
        let vz = v[k + 2] + drag * (wind[2] - v[k + 2]) * h;
        vx *= damp;
        vy *= damp;
        vz *= damp;
        const sp = Math.sqrt(vx * vx + vy * vy + vz * vz);
        if (sp > vmax) {
          vx *= vmax / sp;
          vy *= vmax / sp;
          vz *= vmax / sp;
        }
        x[k] += vx * h;
        x[k + 1] += vy * h;
        x[k + 2] += vz * h;
      }
      // 2. Kinematic pins follow their bones exactly (zero pin drift).
      for (let i = 0; i < n; i++) {
        if (!panel.pinned[i]) continue;
        const q = xform(posed[panel.pinBone[i]], panel.rest[i]);
        x[i * 3] = q[0];
        x[i * 3 + 1] = q[1];
        x[i * 3 + 2] = q[2];
      }
      // 3. Gauss-Seidel iterations: XPBD distance constraints, tethers, then body collisions.
      for (let it = 0; it < SOLVER.constraintIterations; it++) {
        for (const [edges, compliance] of groups) {
          const alpha = compliance / (h * h);
          for (const [a, b, r0] of edges) {
            const wa = panel.pinned[a] ? 0 : 1;
            const wb = panel.pinned[b] ? 0 : 1;
            const ws = wa + wb;
            if (ws === 0) continue;
            const ka = a * 3;
            const kb = b * 3;
            const dx = x[kb] - x[ka];
            const dy = x[kb + 1] - x[ka + 1];
            const dz = x[kb + 2] - x[ka + 2];
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (d < 1e-9) continue;
            const corr = (d - r0) / (ws + alpha) / d;
            if (wa) {
              x[ka] += dx * corr;
              x[ka + 1] += dy * corr;
              x[ka + 2] += dz * corr;
            }
            if (wb) {
              x[kb] -= dx * corr;
              x[kb + 1] -= dy * corr;
              x[kb + 2] -= dz * corr;
            }
          }
        }
        for (let i = 0; i < n; i++) {
          const j = panel.tetherPin[i];
          if (j < 0) continue;
          const k = i * 3;
          const kj = j * 3;
          const dx = x[k] - x[kj];
          const dy = x[k + 1] - x[kj + 1];
          const dz = x[k + 2] - x[kj + 2];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          const lim = panel.tetherLen[i] * maxStrain;
          if (d <= lim || d < 1e-9) continue;
          const sc = lim / d;
          x[k] = x[kj] + dx * sc;
          x[k + 1] = x[kj + 1] + dy * sc;
          x[k + 2] = x[kj + 2] + dz * sc;
        }
        collide();
      }
      // 4. Velocity update from the projected positions.
      for (let i = 0; i < n; i++) {
        const k = i * 3;
        if (panel.pinned[i]) {
          v[k] = 0;
          v[k + 1] = 0;
          v[k + 2] = 0;
          continue;
        }
        v[k] = (x[k] - xp[k]) / h;
        v[k + 1] = (x[k + 1] - xp[k + 1]) / h;
        v[k + 2] = (x[k + 2] - xp[k + 2]) / h;
      }
    }
    if (f % 2 === 0 || f === frames) {
      for (let k = 0; k < n * 3; k++) {
        if (!Number.isFinite(x[k])) {
          nonFinite = true;
          break;
        }
      }
      if (!nonFinite) measure(f * dt, f === frames);
    }
  }

  let folded = 0;
  for (const [a, b, r0] of panel.bend) {
    const d = len3(x[b * 3] - x[a * 3], x[b * 3 + 1] - x[a * 3 + 1], x[b * 3 + 2] - x[a * 3 + 2]);
    if (d < r0 * THRESHOLDS.selfFoldCompressionRatio) folded++;
  }
  const selfFold = panel.bend.length ? folded / panel.bend.length : 0;
  const clothPenMm = round3(peak.calibrated * 1000);
  const rigidPenMm = round3(peak.rigid * 1000);
  let failure = null;
  if (nonFinite) failure = 'non_finite_state';
  else if (clothPenMm > THRESHOLDS.maxPenetrationMm) failure = `body_penetration:${peak.label}`;
  else if (rigidPenMm > THRESHOLDS.maxPenetrationMm) failure = `rigid_part_clip:${peak.rigidLabel}`;
  else if (peakPinStretch > THRESHOLDS.maxPinStretchRatio) failure = `pin_overstretch:${peakPinStretchLabel}`;
  else if (selfFold > THRESHOLDS.maxSelfFoldRatio) failure = 'self_fold_collapse';
  return {
    pose: pose.id,
    max_penetration_mm: Math.max(clothPenMm, rigidPenMm),
    cloth_penetration_mm: clothPenMm,
    rigid_penetration_mm: rigidPenMm,
    raw_penetration_mm: round3(peak.raw * 1000),
    penetration_bone: peak.calibrated >= peak.rigid ? peak.label : peak.rigidLabel,
    penetration_sample: peak.calibrated >= peak.rigid ? (peak.kind ?? '') : 'rigid',
    peak_time_s: round3(peak.t),
    self_fold_ratio: round3(selfFold),
    pin_stretch_ratio: round3(peakPinStretch),
    max_stretch_ratio: round3(peakStretch),
    env_penetration_mm: round3(envPen * 1000),
    passed: failure === null,
    failure_reason: failure,
  };
}

function benchBox(world, posed) {
  let seatTop = Infinity;
  let zMin = Infinity;
  let zMax = -Infinity;
  for (const w of world) {
    if (w.bone === 'pelvis' && w.kind === 'elliptic') {
      const c = w.src;
      const bottom = xform(posed.pelvis, [c.center[0], c.yMin, c.center[1]]);
      seatTop = Math.min(seatTop, bottom[1] - c.rzB * 0.25);
      zMin = Math.min(zMin, bottom[2] - c.rzB - 0.05);
    }
    if (w.kind === 'capsule' && w.bone.startsWith('thigh.')) {
      seatTop = Math.min(seatTop, Math.min(w.a[1], w.b[1]) - w.r);
      zMax = Math.max(zMax, w.a[2], w.b[2]);
    }
  }
  const top = seatTop - 2 * SOLVER.clothThicknessM;
  return { min: [-0.6, 0, zMin], max: [0.6, top, zMax] };
}

function projectBench(bench, p, thick) {
  if (p[0] <= bench.min[0] || p[0] >= bench.max[0] || p[2] <= bench.min[2] || p[2] >= bench.max[2]) return;
  if (p[1] >= bench.max[1] + thick) return;
  const up = bench.max[1] + thick - p[1];
  const back = p[2] - (bench.min[2] - thick);
  if (up <= back) p[1] = bench.max[1] + thick;
  else p[2] = bench.min[2] - thick;
}

/** Rest-pose baseline penetration per (sample, collider), shared by all poses for one race. */
export function computeRestBaseline(panel, rig) {
  const world = makeWorldColliders(rig);
  const idle = MOTION_POSE_LIBRARY.poses[0];
  const posed = poseBodyRig(rig, idle, 0, rootOffsetAt(rig, idle, 0, 0));
  updateWorldColliders(world, posed);
  const n = panel.rest.length;
  const nc = world.length;
  const cloth = new Float64Array((n + panel.stretch.length) * nc);
  const pos = i => (panel.pinned[i] ? xform(posed[panel.pinBone[i]], panel.rest[i]) : panel.rest[i]);
  let restMax = 0;
  for (let si = 0; si < n + panel.stretch.length; si++) {
    let p;
    if (si < n) p = pos(si);
    else {
      const [a, b] = panel.stretch[si - n];
      const pa = pos(a);
      const pb = pos(b);
      p = [0.5 * (pa[0] + pb[0]), 0.5 * (pa[1] + pb[1]), 0.5 * (pa[2] + pb[2])];
    }
    for (let ci = 0; ci < nc; ci++) {
      const sd = colliderSd(world[ci], p, NaN, null);
      if (sd < 0) {
        cloth[si * nc + ci] = -sd;
        restMax = Math.max(restMax, -sd);
      }
    }
  }
  const rigid = new Float64Array(panel.rigid.length * nc);
  for (let ri = 0; ri < panel.rigid.length; ri++) {
    const q = xform(posed[panel.rigid[ri].bone], panel.rigid[ri].p);
    for (let ci = 0; ci < nc; ci++) {
      const sd = colliderSd(world[ci], q, NaN, null);
      if (sd < 0) rigid[ri * nc + ci] = -sd;
    }
  }
  return { cloth, rigid, restCageIntersectionMm: round3(restMax * 1000) };
}

/** Evaluates all 10 poses; mirrors `evaluate_10_pose_clearance` in cloth.rs. */
export function evaluate10PoseClearance(panel, rig) {
  const baseline = computeRestBaseline(panel, rig);
  const poses = MOTION_POSE_LIBRARY.poses.map(pose => evaluatePoseSweep(panel, rig, pose, baseline));
  const failed = poses.filter(p => !p.passed);
  return {
    passed: failed.length === 0,
    poses,
    failedPoses: failed.map(p => p.pose),
    worstPose: poses.reduce((a, b) => (b.max_penetration_mm > a.max_penetration_mm ? b : a)).pose,
    maxPenetrationMm: Math.max(...poses.map(p => p.max_penetration_mm)),
    restCageIntersectionMm: baseline.restCageIntersectionMm,
  };
}

// ---------------------------------------------------------------------------
// Repository data plumbing (read-only)
// ---------------------------------------------------------------------------

export function loadClothMotionQueue() {
  const runtime = JSON.parse(readFileSync(RUNTIME_PATH, 'utf8'));
  const ids = Object.keys(runtime.items).filter(id => runtime.items[id].reason === 'cloth_motion_unverified').sort();
  return { runtime, ids };
}

function hash(value) {
  return createHash('sha256').update(value).digest('hex');
}

async function buildRaceContext(raceId, profiles, bindFit, bodyCageLib) {
  const profile = profiles.races[raceId];
  const mod = await import(pathToFileURL(resolve(REPO_ROOT, profile.standaloneModulePath)).href);
  let grid = null;
  const isSteppe = raceId === bodyCageLib.DEFAULT_REFERENCE_RACE_ID;
  // M3-01/M3-02/M3-03 operate strictly on 10 mm modular_v2 base bodies
  // (default buildVisual switched to multi-pitch V7 Option-3 underlayer in e4f06a96,
  // while indexAnatomyGrid silently accepts multi-pitch grids since dc05ceda).
  const handle = mod.ASSET_ENTRY.buildVisual({
    ...(isSteppe ? { legacy10mm: true } : { styleVariant: 'modular_v2_base_body' }),
    outfitId: 'base_body',
    lod: 0,
    appearanceRecipe: { raceId, buildId: profile.defaultBuildId, heightScale: 1, hairstyleId: isSteppe ? null : '' },
    inspectGrid(captured, part) {
      if (part === 'root') grid = captured;
    },
  });
  try {
    if (!grid) throw new Error(`standalone ${raceId} produced no anatomy grid`);
    if (!Number.isFinite(grid.voxelSizeMeters) || Math.abs(grid.voxelSizeMeters - CELL_M) > 1e-9) {
      throw new Error(`standalone ${raceId} expected 10 mm modular_v2 anatomy grid, got ${grid.voxelSizeMeters}`);
    }
    const recipe = handle.contracts?.bodyProfile ?? handle.appearanceRecipe?.bodyProfile;
    const anatomy = bindFit.indexAnatomyGrid(grid, [Math.floor(grid.dimX / 2), 0, Math.floor(grid.dimZ / 2)]);
    const cage = bodyCageLib.buildExportBodyCage(recipe);
    const record = {
      id: raceId,
      anatomicalTraits: profile.anatomicalTraits,
      requiredAccommodations: profile.requiredAccommodations,
    };
    const speciesCage = bindFit.measureSpeciesBodyCage(record, cage, anatomy);
    return { raceId, anatomy, speciesCage, rig: buildWearableBodyRig(speciesCage) };
  } finally {
    handle?.dispose?.();
  }
}

function transformsMatch(recorded, recomputed) {
  if (!recorded) return true;
  for (const [bone, r] of Object.entries(recorded)) {
    const c = recomputed?.[bone];
    if (!c) return false;
    for (const k of ['longitudinalScale', 'radialScaleX', 'radialScaleZFront', 'radialScaleZBack', 'radialPushXM', 'radialPushZFrontM', 'radialPushZBackM']) {
      if (Math.abs((r[k] ?? 0) - (c[k] ?? 0)) > 2e-4) return false;
    }
  }
  return true;
}

/** Prepares (item, race) evaluation jobs with honest provenance. */
export async function prepareJobs({ only = null, onProgress = () => {} } = {}) {
  const { runtime, ids: allIds } = loadClothMotionQueue();
  const ids = only ? allIds.filter(id => only.includes(id)) : allIds;
  const index = JSON.parse(readFileSync(INDEX_PATH, 'utf8'));
  const profiles = JSON.parse(readFileSync(RACE_PROFILES_PATH, 'utf8'));
  const wearableById = new Map(index.wearables.map(w => [w.id, w]));
  const catalogLib = await import(pathToFileURL(resolve(REPO_ROOT, 'scripts/export/lib/wardrobe-catalog.mjs')).href);
  const bindFit = await import(pathToFileURL(resolve(REPO_ROOT, 'scripts/export/wardrobe/bind-fit.mjs')).href);
  const bodyCageLib = await import(pathToFileURL(resolve(REPO_ROOT, 'scripts/export/lib/body-cage.mjs')).href);
  const live = await catalogLib.discoverWearableCatalog({ entryIds: ids });
  const liveById = new Map(live.map(item => [item.id, item]));
  onProgress(`discovered ${live.length}/${ids.length} cloth descriptors`);

  const raceIds = new Set();
  for (const id of ids) {
    for (const row of wearableById.get(id)?.compatibility ?? []) {
      if (ADMITTED_STATIC_STATUSES.includes(row.fourLayer?.status ?? row.status)) raceIds.add(row.raceId);
    }
  }
  const races = new Map();
  for (const raceId of profiles.raceOrder) {
    if (!raceIds.has(raceId)) continue;
    races.set(raceId, await buildRaceContext(raceId, profiles, bindFit, bodyCageLib));
  }
  onProgress(`built ${races.size} race anatomy cages`);

  const items = [];
  const jobs = [];
  const integrity = [];
  for (const id of ids) {
    const record = wearableById.get(id);
    const src = liveById.get(id);
    const meta = runtime.items[id];
    const item = {
      id,
      name_zh: meta.name_zh,
      host_slot: meta.host_slot,
      mount_slot: meta.mount_slot,
      layer: meta.layer,
      races: {},
      staticRejected: {},
    };
    items.push(item);
    if (!record || !src) {
      integrity.push(`${id}: missing wardrobe index record or live descriptor`);
      continue;
    }
    const descriptor = catalogLib.detectBuilderContract(src).invoke(id, { entryId: id, mode: 'wearable', lod: 0, lodLevel: 0 });
    try {
      if (hash(JSON.stringify(descriptor)) !== record.build.descriptorSha256) integrity.push(`${id}: stale descriptor sha256`);
      if (!descriptor.clothPanel && !descriptor.wearableParts.some(p => p.voxels.some(c => c.cloth))) {
        integrity.push(`${id}: descriptor carries no cloth panel or cloth voxels`);
      }
      item.cloth_panel = descriptor.clothPanel ?? null;
      const rawCells = descriptor.wearableParts.flatMap(p => p.voxels.map(c => ({ ...c, bone: p.bone })));
      for (const row of record.compatibility) {
        const status = row.fourLayer?.status ?? row.status;
        if (!ADMITTED_STATIC_STATUSES.includes(status)) {
          item.staticRejected[row.raceId] = row.fourLayer?.reason ?? row.reason ?? status;
          continue;
        }
        const race = races.get(row.raceId);
        let cells = rawCells;
        let fitReproduced = true;
        if (status !== 'native_fit') {
          const fit = bindFit.fitGarmentBoneLocal(descriptor, race.speciesCage, race.anatomy);
          if (!fit.ok) {
            integrity.push(`${id}/${row.raceId}: recorded ${status} fit no longer reproduces`);
            continue;
          }
          cells = fit.fittedCells;
          fitReproduced = transformsMatch(row.fourLayer?.boneTransforms, fit.boneTransforms);
          if (!fitReproduced) integrity.push(`${id}/${row.raceId}: recomputed bone transforms drift from wardrobe index`);
        }
        const panel = buildWearableClothPanel(cells, race.rig, { pinnedEdge: descriptor.clothPanel?.pinnedEdge ?? 'top', id });
        jobs.push({ itemId: id, raceId: row.raceId, staticStatus: status, fitReproduced, panel, rig: race.rig, cells, speciesCage: race.speciesCage, pinTopEdge: (descriptor.clothPanel?.pinnedEdge ?? 'top') === 'top' });
      }
    } finally {
      descriptor?.dispose?.();
    }
  }
  return { runtime, ids, items, jobs, integrity, raceIds: [...races.keys()] };
}

function serializePanel(panel) {
  return { ...panel, pinned: Array.from(panel.pinned) };
}

/** Rust-style snake_case cage (only the fields the wearable rig consumes). */
export function exportWearableCage(speciesCage) {
  const bones = {};
  for (const name of Object.keys(speciesCage.bones).sort()) {
    const b = speciesCage.bones[name];
    bones[name] = {
      origin_m: segField(b, 'originM', 'origin_m'),
      end_m: segField(b, 'endM', 'end_m'),
      center_m: segField(b, 'centerM', 'center_m'),
      radius_x_m: segField(b, 'radiusXM', 'radius_x_m'),
      radius_z_front_m: segField(b, 'radiusZFrontM', 'radius_z_front_m'),
      radius_z_back_m: segField(b, 'radiusZBackM', 'radius_z_back_m'),
      bounds_min_m: segField(b, 'boundsMinM', 'bounds_min_m'),
      bounds_max_m: segField(b, 'boundsMaxM', 'bounds_max_m'),
    };
  }
  const organs = [];
  for (const o of speciesCage.protectedOrgans ?? speciesCage.protected_organs ?? []) {
    const p0 = o.p0M ?? o.p0_m;
    const p1 = o.p1M ?? o.p1_m;
    const radius = o.radiusM ?? o.radius_m;
    if (!p0 || !p1 || !Number.isFinite(radius)) continue;
    organs.push({ kind: o.kind, bone: o.bone ?? null, p0_m: p0, p1_m: p1, radius_m: radius });
  }
  return { bones, protected_organs: organs };
}

/** Builds the cross-language parity fixture from real (item, race) gate jobs. */
export async function buildParityFixture({ onProgress = () => {} } = {}) {
  const prep = await prepareJobs({ only: [...new Set(PARITY_CASES.map(c => c[0]))], onProgress });
  const cases = [];
  for (const [itemId, raceId] of PARITY_CASES) {
    const job = prep.jobs.find(j => j.itemId === itemId && j.raceId === raceId);
    if (!job) throw new Error(`parity case ${itemId}/${raceId} not admitted`);
    const cage = exportWearableCage(job.speciesCage);
    // Re-derive the rig from the exported cage so both languages start from identical bytes.
    const rig = buildWearableBodyRig(cage);
    const boneNames = [...new Set(job.cells.map(c => c.bone ?? ''))].sort();
    const cells = job.cells.map(c => [c.x, c.y + (c.dy ?? 0), c.z, c.cloth ? 1 : 0, boneNames.indexOf(c.bone ?? '')]);
    const panel = buildWearableClothPanel(cells.map(([x, y, z, cl, b]) => ({ x, y, z, cloth: cl === 1, bone: boneNames[b] })), rig, { pinnedEdge: job.pinTopEdge ? 'top' : 'none', id: itemId });
    const report = evaluate10PoseClearance(panel, rig);
    cases.push({ item_id: itemId, race_id: raceId, static_status: job.staticStatus, pin_top_edge: job.pinTopEdge, cage, bone_names: boneNames, cells, expected: { panel_stats: panel.stats, report } });
  }
  return { schema: 'cloth_motion_parity_fixture_v1', work_package: 'M3-03', pose_library_sha256: hash(readFileSync(POSE_LIBRARY_PATH)), cases };
}

function compactFixtureJson(fixture) {
  // One cell per line keeps the fixture diffable without pretty-printing 3k tiny arrays.
  return JSON.stringify(fixture, null, 1).replace(/\[\n\s+(-?[\d.e-]+),\n\s+(-?[\d.e-]+),\n\s+(-?[\d.e-]+),\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, '[$1,$2,$3,$4,$5]') + '\n';
}

function runJob(job) {
  const panel = { ...job.panel, pinned: Uint8Array.from(job.panel.pinned) };
  const result = evaluate10PoseClearance(panel, job.rig);
  return { itemId: job.itemId, raceId: job.raceId, result };
}

async function runJobsParallel(jobs, workers) {
  if (workers <= 1 || jobs.length < 4) return jobs.map(runJob);
  const results = new Array(jobs.length);
  const queue = jobs.map((job, i) => ({ i, job: { ...job, panel: serializePanel(job.panel) } }));
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, () => new Promise((resolveWorker, reject) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { role: 'wardrobe-motion-worker' } });
    const next = () => {
      if (cursor >= queue.length) {
        worker.postMessage({ done: true });
        return;
      }
      const task = queue[cursor++];
      worker.postMessage({ i: task.i, job: task.job });
    };
    worker.on('message', msg => {
      results[msg.i] = msg.out;
      next();
    });
    worker.on('error', reject);
    worker.on('exit', code => (code === 0 ? resolveWorker() : reject(new Error(`worker exit ${code}`))));
    next();
  })));
  return results;
}

/** Aggregates per-race results into honest per-item verdicts. */
export function aggregateVerdicts(items, jobResults, jobs) {
  const byItem = new Map(items.map(it => [it.id, it]));
  jobResults.forEach((res, k) => {
    const job = jobs[k];
    const it = byItem.get(res.itemId);
    it.races[res.raceId] = {
      static_status: job.staticStatus,
      fit_reproduced: job.fitReproduced,
      panel: job.panel.stats,
      passed: res.result.passed,
      failed_poses: res.result.failedPoses,
      worst_pose: res.result.worstPose,
      max_penetration_mm: res.result.maxPenetrationMm,
      rest_cage_intersection_mm: res.result.restCageIntersectionMm,
      poses: res.result.poses,
    };
  });
  for (const it of items) {
    const raceIds = Object.keys(it.races).sort();
    const passed = raceIds.filter(r => it.races[r].passed);
    const failed = raceIds.filter(r => !it.races[r].passed);
    it.motion_verified_races = passed;
    it.motion_clip_fail_races = failed;
    it.verdict = raceIds.length === 0
      ? 'motion_unevaluated'
      : failed.length === 0
        ? 'motion_verified_pass'
        : passed.length === 0 ? 'motion_clip_fail' : 'motion_partial_pass';
    const diag = {};
    for (const r of failed) {
      diag[r] = it.races[r].poses.filter(p => !p.passed).map(p => ({
        pose: p.pose,
        failure_reason: p.failure_reason,
        max_penetration_mm: p.max_penetration_mm,
        pin_stretch_ratio: p.pin_stretch_ratio,
        self_fold_ratio: p.self_fold_ratio,
      }));
    }
    it.failure_diagnostics = diag;
  }
  return items;
}

export function summarize(items) {
  const counts = { motion_verified_pass: 0, motion_partial_pass: 0, motion_clip_fail: 0, motion_unevaluated: 0 };
  let pairs = 0;
  let pairsPassed = 0;
  const poseFailures = Object.fromEntries(POSE_IDS.map(p => [p, 0]));
  const reasons = {};
  for (const it of items) {
    counts[it.verdict] = (counts[it.verdict] ?? 0) + 1;
    for (const r of Object.values(it.races)) {
      pairs++;
      if (r.passed) pairsPassed++;
      for (const p of r.poses) {
        if (p.passed) continue;
        poseFailures[p.pose]++;
        const key = p.failure_reason.split(':')[0];
        reasons[key] = (reasons[key] ?? 0) + 1;
      }
    }
  }
  return {
    clothMotionUnverifiedItems: items.length,
    verdicts: counts,
    itemsWithAnyMotionVerifiedRace: counts.motion_verified_pass + counts.motion_partial_pass,
    racePairsEvaluated: pairs,
    racePairsPassed: pairsPassed,
    racePairsFailed: pairs - pairsPassed,
    poseFailureCounts: poseFailures,
    failureReasonCounts: reasons,
  };
}

/** Compact Godot-consumable verdict snapshot (committed, freshness-checked by --strict). */
export function buildVerdictSnapshot(items) {
  const out = {};
  for (const it of [...items].sort((a, b) => a.id.localeCompare(b.id))) {
    const fails = {};
    for (const [raceId, diag] of Object.entries(it.failure_diagnostics ?? {}).sort()) {
      fails[raceId] = diag.map(d => `${d.pose}|${d.failure_reason}|${d.max_penetration_mm}`);
    }
    out[it.id] = { verdict: it.verdict, verified_races: it.motion_verified_races, fail: fails };
  }
  return {
    schema: 'cloth_motion_verdicts_v1',
    work_package: 'M3-03',
    pose_library_sha256: hash(readFileSync(POSE_LIBRARY_PATH)),
    poses: [...POSE_IDS],
    thresholds: THRESHOLDS,
    items: out,
  };
}

export async function runWardrobeMotionGate({ only = null, workers = null, onProgress = () => {} } = {}) {
  const t0 = Date.now();
  const prep = await prepareJobs({ only, onProgress });
  const nWorkers = workers ?? Math.max(1, Math.min(8, availableParallelism() - 1));
  onProgress(`evaluating ${prep.jobs.length} item x race pairs x ${POSE_IDS.length} poses on ${nWorkers} workers`);
  const results = await runJobsParallel(prep.jobs, nWorkers);
  const items = aggregateVerdicts(prep.items, results, prep.jobs);
  const summary = summarize(items);
  return {
    schema: 'cloth_motion_report_v1',
    workPackage: 'M3-03',
    generatedBy: 'scripts/engineering/check-wardrobe-motion.mjs',
    sources: {
      runtime: 'godot/data/wardrobe_runtime_v1.json',
      index: 'godot/data/wardrobe_index_v1.json',
      runtimeSha256: hash(readFileSync(RUNTIME_PATH)),
      poseLibrary: 'godot/scripts/wardrobe_motion/wardrobe_motion_poses_v1.json',
      poseLibrarySha256: hash(readFileSync(POSE_LIBRARY_PATH)),
      solverMirror: 'rust/seed_core/src/cloth.rs::evaluate_10_pose_clearance',
    },
    poses: [...POSE_IDS],
    solver: SOLVER,
    thresholds: THRESHOLDS,
    evaluatedRaces: prep.raceIds,
    integrityIssues: prep.integrity,
    summary,
    items,
    elapsedMs: Date.now() - t0,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      json: { type: 'boolean' },
      strict: { type: 'boolean' },
      summary: { type: 'boolean' },
      'write-verdicts': { type: 'boolean' },
      'write-parity-fixture': { type: 'boolean' },
      report: { type: 'string' },
      'no-report': { type: 'boolean' },
      only: { type: 'string' },
      workers: { type: 'string' },
    },
  });
  const only = values.only ? values.only.split(',').map(s => s.trim()).filter(Boolean) : null;
  const quiet = values.json;
  if (values['write-parity-fixture']) {
    const fixture = await buildParityFixture({ onProgress: msg => console.error(`[wardrobe-motion] ${msg}`) });
    writeFileSync(PARITY_FIXTURE_PATH, compactFixtureJson(fixture));
    console.log(`wrote ${PARITY_FIXTURE_PATH} (${fixture.cases.length} cases)`);
    return;
  }
  const report = await runWardrobeMotionGate({
    only,
    workers: values.workers ? Number(values.workers) : null,
    onProgress: msg => {
      if (!quiet) console.error(`[wardrobe-motion] ${msg}`);
    },
  });
  const errors = [...report.integrityIssues];
  if (!only && report.summary.clothMotionUnverifiedItems !== report.items.length) errors.push('item census mismatch');
  const snapshot = buildVerdictSnapshot(report.items);
  if (!only) {
    if (values['write-verdicts']) {
      writeFileSync(VERDICTS_PATH, JSON.stringify(snapshot, null, 2) + '\n');
    } else if (values.strict) {
      if (!existsSync(VERDICTS_PATH)) errors.push('missing committed verdict snapshot');
      else {
        const committed = readFileSync(VERDICTS_PATH, 'utf8');
        if (committed !== JSON.stringify(snapshot, null, 2) + '\n') errors.push('committed cloth_motion_verdicts_v1.json is stale (rerun with --write-verdicts)');
      }
    }
  }
  report.strictErrors = errors;
  if (!values['no-report'] && !only) {
    const target = values.report ? resolve(values.report) : DEFAULT_REPORT_PATH;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, JSON.stringify(report, null, 2) + '\n');
    if (!quiet) console.error(`[wardrobe-motion] report -> ${target}`);
  }
  if (values.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } else {
    const s = report.summary;
    const lines = [
      `M3-03 wardrobe motion gate: ${s.clothMotionUnverifiedItems} cloth_motion_unverified items, ${s.racePairsEvaluated} race pairs x ${POSE_IDS.length} poses`,
      `  motion_verified_pass: ${s.verdicts.motion_verified_pass}`,
      `  motion_partial_pass:  ${s.verdicts.motion_partial_pass}`,
      `  motion_clip_fail:     ${s.verdicts.motion_clip_fail}`,
      `  race pairs passed ${s.racePairsPassed}/${s.racePairsEvaluated}`,
      `  pose failures: ${Object.entries(s.poseFailureCounts).map(([k, n]) => `${k}=${n}`).join(' ')}`,
      `  failure reasons: ${Object.entries(s.failureReasonCounts).map(([k, n]) => `${k}=${n}`).join(' ') || 'none'}`,
      `  integrity issues: ${errors.length}`,
      `  elapsed ${report.elapsedMs} ms`,
    ];
    if (!values.summary) {
      for (const it of report.items) {
        lines.push(`  ${it.verdict.padEnd(22)} ${it.id} pass=[${it.motion_verified_races.length}] fail=[${it.motion_clip_fail_races.length}]`);
      }
    }
    console.log(lines.join('\n'));
    for (const e of errors) console.error(`  ERROR ${e}`);
  }
  if (values.strict && errors.length) process.exitCode = 1;
}

if (!isMainThread && workerData?.role === 'wardrobe-motion-worker') {
  parentPort.on('message', msg => {
    if (msg.done) {
      parentPort.close();
      return;
    }
    parentPort.postMessage({ i: msg.i, out: runJob(msg.job) });
  });
} else if (isMainThread && process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
