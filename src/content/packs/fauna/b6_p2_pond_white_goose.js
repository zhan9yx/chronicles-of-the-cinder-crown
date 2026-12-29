/**
 * @file src/content/packs/fauna/b6_p2_pond_white_goose.js
 * S5_PHASE2 | Wave P2F11 | Seat neon04
 *
 * Asset: `c5_fau_pond_white_goose`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 池塘白鹅 / Pond White Goose
 *
 * V3.2 Proud Waterfowl Craft & Rig Highlights:
 * - Tall, stately domestic white goose lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   graceful multi-segment S-curved long neck (`neck_0 -> neck_1 -> neck_2 -> head`), layered snow-white
 *   plump plumage with soft pearl-grey underwing and belly shading, upturned white tail (`tail_0`),
 *   bright orange-red broad bill with prominent basal forehead knob (`oralSculpt`, `oral: mouth.meta`),
 *   and independent hinged `jaw` for hissing and pecking.
 * - Strict 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   sculpted in layered white coverts with subtle pearl-grey underside shading.
 * - Sturdy bipedal orange-red webbed feet (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`) resting
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`)
 *   and bipedal `motionFit` (`preset: 'avian'`, L/R contacts + `muzzle` bill anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits, commitJoint } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c5_fau_pond_white_goose';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.012;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Pond White Goose palette (never 0)
const PAL = Object.freeze({
  // Layered snow-white plumage & soft pearl-grey shading
  whiteBright: 0xfaf8f2,
  whitePure: 0xf0ede4,
  whiteWarm: 0xe3dfd3,
  pearlGrey: 0xc9ccd1,
  wingShadow: 0xb0b5bd,
  underCore: 0x9aa0a8,
  // Bright orange-red broad goose bill & basal forehead knob
  billOrange: 0xeb641c,
  billBright: 0xf78232,
  billShadow: 0xc74a12,
  billNail: 0xf5d6a6,
  knobOrange: 0xf05a14,
  knobHighlight: 0xff8036,
  // Alert sky-blue goose eyes
  eyeBlue: 0x3b78b8,
  eyePupil: 0x16181c,
  eyeGlint: 0xf2f6fa,
  // Sturdy orange-red webbed legs & feet
  footOrange: 0xe65c1c,
  footBright: 0xf57c33,
  footWeb: 0xc94814,
  billInner: 0xa83b0e,
  // Oral cavity anatomy (strictly internal behind orange bill base)
  throat: 0x351d29,
  palate: 0xe39484,
  gum: 0xd47e72,
  tongue: 0xeb9e90,
});

function shadeGooseWhite(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft pearl-grey shading along underside belly & underwing recess
  if (v < -0.52) return n > 0.45 ? PAL.pearlGrey : PAL.wingShadow;
  if (v < -0.25) return n > 0.4 ? PAL.whiteWarm : PAL.pearlGrey;
  // Layered feather shimmer across back & flanks
  if (v > 0.45) return n > 0.35 ? PAL.whiteBright : PAL.whitePure;
  return ((x + z) & 2) === 0 ? PAL.whiteBright : (n > 0.45 ? PAL.whitePure : PAL.whiteWarm);
}

function shadeGooseHead(x, y, z) {
  const n = hash3(x, y, z);
  // Broad orange-red goose bill (z >= 28), clean uniform orange/amber tip
  if (z >= 28) {
    if (y >= 55) return PAL.billBright;
    return y <= 52 ? PAL.billShadow : PAL.billOrange;
  }
  return n > 0.3 ? PAL.whiteBright : PAL.whitePure;
}

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31, });

export const GOOSE_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.09,
  lateral: 0.072,
  counter: 0.055,
  tailLag: 0.38,
  crestLag: 0.25,
  breathHz: 0.52,
  breath: 0.014,
  curiosity: 0.4,
  windup: 0.3,
  strike: 0.14,
  recovery: 0.34,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
});

export const GOOSE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const GOOSE_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.38, 0.55], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.42, 0.58], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  neck_2: jointLimits('neck_2', false, { rx: [-0.45, 0.55], ry: [-0.6, 0.6], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.48], ry: [-0.58, 0.58], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.28] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-1.8, 1.8], ry: [-1.8, 1.8], rz: [-2.8, 2.8] }),
});

// Continuous proud white goose axial profile [z, centreY, rx, ry] from upturned tail (-30) to broad orange bill (+39)
const GOOSE_SECTIONS = axialProfile([
  [-30, 26.0, 3.0, 2.8],
  [-21, 21.5, 8.2, 7.2],
  [-8, 20.0, 12.6, 10.4],
  [6, 22.0, 12.2, 10.2],
  [12, 28.0, 6.4, 6.6],
  [15, 36.5, 5.0, 5.4],
  [18, 45.5, 4.8, 5.2],
  [22, 53.5, 6.2, 6.4],
  [26, 54.0, 5.8, 5.8],
  [29, 53.0, 4.0, 2.7],
  [34, 52.4, 3.6, 2.1],
  [39, 52.0, 2.6, 1.4],
]);

// Bipedal avian motionFit (MotionFit supports bipedal L/R leg contacts via 'humanoid' + bill anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const GOOSE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.025]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.025]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.2]),
      ...FIT_FRAME,
    }),
  ]),
});

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function zyzToEulerXYZ(a1, a2, a3) {
  const c1 = Math.cos(a1), s1 = Math.sin(a1);
  const c2 = Math.cos(a2), s2 = Math.sin(a2);
  const c3 = Math.cos(a3), s3 = Math.sin(a3);
  const m00 = c1 * c2 * c3 - s1 * s3;
  const m01 = -c1 * c2 * s3 - s1 * c3;
  const m02 = c1 * s2;
  const m12 = s1 * s2;
  const m22 = c2;
  const ry = Math.asin(Math.max(-1, Math.min(1, m02)));
  const rx = Math.atan2(-m12, m22);
  const rz = Math.atan2(-m01, m00);
  return { x: rx, y: ry, z: rz };
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyGooseMotion(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? params?.attackElapsed ?? t);
  const isWalk = clip === 'walk' || clip === 'run' || clip === 'backstep';
  const isRun = clip === 'run';
  const isAir =
    clip === 'fly' ||
    clip === 'fly_flap' ||
    clip === 'fly_glide' ||
    clip === 'takeoff' ||
    clip === 'land' ||
    clip === 'attack_wing_gust';
  const isHiss = clip === 'attack' || clip === 'attack_bite' || clip === 'special';
  const air =
    clip === 'takeoff'
      ? smoothstep(elapsed / 0.7)
      : clip === 'land'
        ? 1 - smoothstep(elapsed / 0.7)
        : clip === 'attack_wing_gust'
          ? Math.sin(Math.min(1, elapsed / 0.9) * Math.PI)
          : isAir
            ? 1
            : 0;
  const hz = isRun ? 2.25 : GOOSE_MOTION_PROFILE.strideHz;
  const phase = elapsed * Math.PI * 2 * hz;
  const waddle = isWalk ? (isRun ? 1.15 : 1.0) : 0;
  const hissWave = isHiss ? Math.sin(Math.min(1, (elapsed % 0.95) / 0.8) * Math.PI) : 0;
  const spreadAmt = Math.max(air, 0.42 * hissWave);
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  if (isWalk) {
    const step = Math.sin(phase);
    const liftL = Math.max(0, -step);
    const liftR = Math.max(0, step);
    const pelvis = byName.pelvis;
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.01 * Math.abs(step) * waddle;
      pelvis.position.x = pelvis.pivotLocal.x + 0.016 * step * waddle;
      pelvis.rotation.z = 0.095 * step * waddle;
      pelvis.rotation.y = -0.085 * step * waddle;
      commitJoint(pelvis);
    }
    set('leg_L_upper', 0.44 * step * waddle - 0.18 * liftL, 0, 0);
    set('leg_L_lower', 0.36 * liftL * waddle, 0, 0);
    set('foot_L', -0.26 * step * waddle - 0.12 * liftL, 0, 0);
    set('leg_R_upper', -0.44 * step * waddle - 0.18 * liftR, 0, 0);
    set('leg_R_lower', 0.36 * liftR * waddle, 0, 0);
    set('foot_R', 0.26 * step * waddle - 0.12 * liftR, 0, 0);
    set('neck_0', 0.1 * Math.cos(phase * 2) * waddle, null, -0.05 * step * waddle);
    set('neck_1', -0.08 * Math.cos(phase * 2) * waddle, null, null);
    set('neck_2', 0.06 * Math.cos(phase * 2) * waddle, null, null);
    set('tail_0', 0.06 * Math.abs(step), 0.14 * step * waddle, null);
  }
  if (isHiss) {
    set('neck_0', 0.28 * hissWave, null, null);
    set('neck_1', 0.24 * hissWave, null, null);
    set('neck_2', -0.18 * hissWave, null, null);
    set('jaw', 0.24 * hissWave, 0, 0);
  }
  const flap =
    clip === 'fly_glide'
      ? 0.07 * Math.sin(elapsed * 2.0)
      : air > 0.01
        ? 0.56 * Math.sin(elapsed * 8.4)
        : 0.03 * Math.sin(phase);
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const sh = byName[`wing_${tag}_shoulder`];
    if (sh) {
      if (spreadAmt <= 0.01) {
        sh.rotation.x = 0.02 * Math.sin(phase) * waddle;
        sh.rotation.y = 0;
        sh.rotation.z = s * (-0.02 + 0.03 * flap);
      } else {
        const e = zyzToEulerXYZ(s * (0.16 * air + flap * spreadAmt), -s * 1.42 * spreadAmt, s * 1.42 * air);
        sh.rotation.x = e.x;
        sh.rotation.y = e.y;
        sh.rotation.z = e.z;
      }
      commitJoint(sh);
    }
    set(`wing_${tag}_inner`, 0, 0, spreadAmt > 0.01 ? s * 0.24 * flap * air : 0);
    set(`wing_${tag}_wrist`, 0, 0, spreadAmt > 0.01 ? s * 0.18 * flap * air : 0);
    set(`wing_${tag}_tip`, 0, 0, spreadAmt > 0.01 ? s * 0.12 * flap * air : 0);
  }
  const jaw = byName.jaw;
  if (jaw && jaw.rotation.x > 0.28) {
    jaw.rotation.x = 0.28;
    commitJoint(jaw);
  }
}

function wrapGooseHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateGoose(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false && clip !== 'preen') applyGooseMotion(handle.joints, t, clip, params);
    return out;
  };
  handle.bindMotion = function bindGooseMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateGoose(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false && clip !== 'preen') applyGooseMotion(driver.handle?.joints, t, clip, params);
      return out;
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 52, 23];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 23, tip: 30, palate: PAL.palate, tongue: PAL.tongue, throat: PAL.throat, gum: PAL.gum },
    limits: GOOSE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? GOOSE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? GOOSE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? GOOSE_AVAILABLE_ACTIONS,
  });

  const _gooseDist = (rgb, hex) => {
    const dr = ((rgb >>> 16) & 255) - ((hex >>> 16) & 255);
    const dg = ((rgb >>> 8) & 255) - ((hex >>> 8) & 255);
    const db = (rgb & 255) - (hex & 255);
    return dr * dr + dg * dg + db * db;
  };
  const _gooseBillHex = [PAL.billOrange, PAL.billBright, PAL.billShadow, PAL.billNail, PAL.knobOrange, PAL.knobHighlight, PAL.billInner];
  const _gooseOralHex = [PAL.throat, PAL.palate, PAL.gum, PAL.tongue];
  _w13WrapBones(
    rigHandle,
    (n) => /leg|foot|toe|web|tarsus/i.test(n) ? 'scale' : /beak|bill|jaw/i.test(n) ? 'plaster' : 'feather',
    (n, r, g, b, p) => {
      if (/leg|foot|toe|web|tarsus/i.test(n)) return 'scale';
      const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
      if (/beak|bill|jaw/i.test(n)) {
        return _gooseOralHex.some((h) => _gooseDist(rgb, h) <= 100) ? 'skin_living' : 'plaster';
      }
      if (/head/i.test(n)) {
        if (_gooseBillHex.some((h) => _gooseDist(rgb, h) <= 225)) return 'plaster';
        if (_gooseOralHex.some((h) => _gooseDist(rgb, h) <= 100)) return 'skin_living';
      }
      return p === 'plaster' || p === 'scale' ? p : 'feather';
    },
  );

  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. AXIAL WATERFOWL BODY + GRACEFUL MULTI-SEGMENT S-NECK:
  // pelvis -> torso -> neck_0 -> neck_1 -> neck_2 -> head + upturned tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -21, to: -4, pivot: -12, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 12, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 12, to: 15, pivot: 12, bend: 0.38 },
    { name: 'neck_1', parent: 'neck_0', from: 15, to: 18, pivot: 15, bend: 0.4 },
    { name: 'neck_2', parent: 'neck_1', from: 18, to: 22, pivot: 18, bend: 0.4 },
    { name: 'tail_0', parent: 'pelvis', from: -30, to: -21, pivot: -21, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name.startsWith('neck_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(GOOSE_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = GOOSE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom] = GOOSE_SECTIONS(from);
    const [cyTo] = GOOSE_SECTIONS(to);
    const yLo = evenLo(Math.min(cyFrom, cyTo, pivotCy) - 14);
    const yHi = Math.ceil(Math.max(cyFrom, cyTo, pivotCy) + 14);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-15), Math.max(6, yLo), zLo],
      [15, Math.min(62, yHi), zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = GOOSE_SECTIONS(pivot);
          const hubR = Math.max(2.4, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-30, Math.min(39, pivot + dir * 3));
          const [pCy] = GOOSE_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            isNeck ? PAL.whiteWarm : PAL.underCore
          );
        }

        loft(GOOSE_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) {
            return v < -0.3 ? PAL.whiteWarm : PAL.whiteBright;
          }
          if (isTail) {
            return v < -0.2 ? PAL.pearlGrey : PAL.whiteBright;
          }
          return shadeGooseWhite(x, y, z, v);
        });
        if (name === 'pelvis') {
          const [cy, rx, ry] = GOOSE_SECTIONS(to);
          for (let k = 1; k <= 3; k++) {
            const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
            const z = to + k;
            loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, (x, y, z2, v) => shadeGooseWhite(x, y, z2, v));
          }
        }

        // Subtle crisp upturned tail fan tip
        if (isTail) {
          rod(
            [
              [0, 24, -26, 2.2],
              [0, 28, -30, 1.3],
            ],
            PAL.whiteBright
          );
        }
      }
    );
  }

  // 2. HEAD: Pure snow-white goose head, orange-red forehead knob, clean uniform orange upper bill
  const headPlug = loftSocketPlug(GOOSE_SECTIONS, 21, -1, 0.36, 2);
  partEye(
    'head',
    'neck_2',
    [0, 53, 21],
    [evenLo(-10), evenLo(44), evenLo(Math.min(15, headPlug.from))],
    [10, 64, 41],
    ({ point, loft }, setMat, clearMat) => {
      headPlug.draw(loft, PAL.whiteWarm);
      // 6-connected occipital collar overlapping neck_2 across LOD0/LOD1 and hiss/graze bends (semantic feather)
      fillEllipsoid((x, y, z, col) => setMat(x, y, z, col, 'feather'), 0, 51.8, 20.5, 4.4, 4.4, 3.6, PAL.whiteWarm);
      // Rounded pure snow-white cranium & nape (zero purple cap)
      fillEllipsoid(point, 0, 53.8, 22.8, 6.0, 6.2, 5.2, (x, y, z) =>
        hash3(x, y, z) > 0.35 ? PAL.whiteBright : PAL.whitePure
      );

      loft(GOOSE_SECTIONS, 21, 39, (x, y, z) => {
        if (z >= 28 && y < 52) return null;
        return shadeGooseHead(x, y, z);
      });

      // Iconic orange-red basal forehead knob perched above bill base
      fillEllipsoid(point, 0, 57.6, 28.0, 2.3, 2.1, 2.2, (x, y) =>
        y >= 59 ? PAL.knobHighlight : PAL.knobOrange
      );

      // Internal throat bulkhead strictly inside white cranium (z=22..23, zero exterior bleed)
      for (let z = 22; z <= 23; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 50; y <= 54; y++) {
            point(x, y, z, z === 23 ? PAL.throat : PAL.whiteWarm);
          }
        }
      }
      // Vaulted internal palate roof strictly inside white cranium behind bill base (z=25..27, x=-2..2)
      for (let z = 25; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const roofY = 52 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 48; y < roofY; y++) clearMat(x, y, z);
          point(x, roofY, z, PAL.palate);
        }
      }
      // Clear central lower slot at z=28..30 under upper bill so open-mouth ray (0, 52) is clear
      for (let z = 28; z <= 30; z++) {
        clearMat(0, 52, z);
      }

      // Symmetric alert sky-blue eyes with clean white cheeks (no protruding -X tab under lodStep=2)
      for (const s of [-1, 1]) {
        const ex = s * 4;
        for (let y = 55; y <= 58; y++) {
          for (let z = 24; z <= 27; z++) {
            const isCore = y >= 56 && y <= 57 && z >= 25 && z <= 26;
            if (isCore) {
              setMat(s * 4, y, z, 0x5cb8eb, 'eye_cornea');
              setMat(s * 5, y, z, 0x5cb8eb, 'eye_cornea');
            } else if (y === 58 || y === 55 || z === 24 || z === 27) {
              setMat(ex, y, z, PAL.whiteBright, 'eyelid_skin');
            }
          }
        }
      }
    }
  );

  // 3. JAW: Clean hinged lower orange-red bill + recessed internal tongue trough (zero exterior pink bleed)
  partEye(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-6), evenLo(48), evenLo(22)],
    [6, 54, 40],
    ({ point, loft, rod }, _setMat, clearMat) => {
      rod([[-1.2, 52, 23, 0.9], [1.2, 52, 23, 0.9]], PAL.whiteWarm);
      // Internal tongue trough strictly inside white skull behind bill base (z=25..27, x=-2..2)
      for (let z = 25; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const floorY = 52 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = floorY + 1; y <= 54; y++) clearMat(x, y, z);
          point(x, floorY, z, PAL.tongue);
          for (let y = 48; y < floorY; y++) point(x, y, z, PAL.whiteWarm);
        }
      }
      // Seal front throat/chin under bill base at z=28 so zero pink tongue is visible from +Z
      for (let x = -2; x <= 2; x++) {
        for (let y = 48; y <= 50; y++) point(x, y, 28, PAL.whiteWarm);
      }
      // Solid orange lower bill (z=28..38, zero pink voxels)
      loft(GOOSE_SECTIONS, 28, 38, (x, y, z) => {
        if (y >= 52) return null;
        return z >= 36 ? PAL.billShadow : PAL.billOrange;
      });
    }
  );

  // 4. SOLID 4-SEGMENT FOLDED AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Plush curved snow-white feather plates hugging the flanks with pearl-grey shading.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Segment 1: wing shoulder
    part(
      `wing_${side}_shoulder`,
      'torso',
      [s * 11, 23, 5],
      [evenLo(s < 0 ? -16 : 6), evenLo(14), evenLo(-3)],
      [s < 0 ? -6 : 16, 32, 12],
      ({ point }) => {
        for (let z = -1; z <= 9; z++) {
          const [cy, rx] = GOOSE_SECTIONS(z);
          const yLo = Math.round(cy - 4.0);
          const yHi = Math.round(cy + 6.5);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (cy + 1.2)) / 6.5;
            const xOut = s * Math.round(rx + 1.6 - dy * dy * 2.4);
            point(xOut, y, z, y >= yHi - 2 ? PAL.whiteBright : PAL.whitePure);
            point(xOut - s, y, z, PAL.whiteWarm);
            point(xOut - s * 2, y, z, PAL.pearlGrey);
          }
        }
      }
    );

    // Segment 2: wing inner (plush layered broad white secondary coverts)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [s * 12, 23, -1],
      [evenLo(s < 0 ? -17 : 7), evenLo(13), evenLo(-15)],
      [s < 0 ? -7 : 17, 32, 3],
      ({ point }) => {
        for (let z = -13; z <= 1; z++) {
          const [cy, rx] = GOOSE_SECTIONS(z);
          const yLo = Math.round(cy - 4.0);
          const yHi = Math.round(cy + 6.8);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (cy + 1.4)) / 6.8;
            const xOut = s * Math.round(rx + 1.8 - dy * dy * 2.4);
            const isBar = (y % 4 === 0 && z < -2) || y === yLo;
            const col = isBar ? PAL.pearlGrey : ((xOut + z) & 2) === 0 ? PAL.whiteBright : PAL.whitePure;
            point(xOut, y, z, col);
            point(xOut - s, y, z, PAL.whiteWarm);
            point(xOut - s * 2, y, z, PAL.wingShadow);
          }
        }
      }
    );

    // Segment 3: wing wrist (tapering white secondary & primary flight feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [s * 11, 22, -13],
      [evenLo(s < 0 ? -16 : 5), evenLo(14), evenLo(-24)],
      [s < 0 ? -5 : 16, 30, -9],
      ({ point }) => {
        for (let z = -22; z <= -11; z++) {
          const t = (-11 - z) / 11;
          const [cy, rx] = GOOSE_SECTIONS(z);
          const yLo = Math.round(cy - 3.0 + t * 2.6);
          const yHi = Math.round(cy + 5.6 - t * 1.6);
          for (let y = yLo; y <= yHi; y++) {
            const dy = Math.abs(y - (yLo + yHi) * 0.5) / Math.max(1, (yHi - yLo) * 0.5);
            const xOut = s * Math.round(rx + 1.4 - t * 0.8 - dy * dy * 1.6);
            point(xOut, y, z, y === yLo ? PAL.wingShadow : PAL.whiteBright);
            point(xOut - s, y, z, PAL.pearlGrey);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering white primary pinions resting neatly above tail)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [s * 8, 24, -22],
      [evenLo(s < 0 ? -12 : 1), evenLo(19), evenLo(-31)],
      [s < 0 ? -1 : 12, 29, -19],
      ({ rod }) => {
        rod(
          [
            [s * 8.0, 23.8, -21.0, 2.4],
            [s * 5.8, 25.0, -25.0, 1.8],
            [s * 3.2, 26.2, -28.8, 1.2],
          ],
          PAL.whitePure
        );
      }
    );
  }

  // 5. BIPEDAL ORANGE-RED WEBBED FEET: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 6;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 15, -3],
      [evenLo(lx - 4), evenLo(8), evenLo(-8)],
      [lx + 4, 18, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 16, -3, 2.8],
            [lx, 10, -4, 1.9],
          ],
          (x, y) => (y >= 13 ? PAL.whitePure : PAL.footOrange)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 10, -4],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 12, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 10, -4, 1.7],
            [lx, 5, -2, 1.6],
          ],
          PAL.footOrange
        );
      }
    );

    // Broad orange-red webbed goose foot resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 5, -2],
      [evenLo(lx - 5), 0, evenLo(-6)],
      [lx + 5, 7, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 5, -2, 1.6],
            [lx, 1, -1, 1.6],
          ],
          PAL.footOrange
        );
        // Fan-shaped 3-toed webbed orange goose paddle at y = 0..1
        for (let z = -3; z <= 6; z++) {
          const halfW = z <= -1 ? 1 : Math.min(4, Math.round(1 + (z + 1) * 0.55));
          for (let dx = -halfW; dx <= halfW; dx++) {
            const isToe = dx === 0 || Math.abs(dx) === halfW;
            point(lx + dx, 0, z, isToe ? PAL.footOrange : PAL.footWeb);
            point(lx + dx, 1, z, isToe ? PAL.footBright : PAL.footWeb);
          }
        }
      }
    );
  }

  return wrapGooseHandle(rigHandle.complete());
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '池塘白鹅',
    nameEn: 'Pond White Goose',
    lore: '昂首漫步于池塘浅滩与村野溪畔的洁白家鹅，修长优雅的 S 形长颈与醒目橘红额瘤颇具威仪，领地意识极强，受惊时会展翼伸颈发出响亮嘶鸣。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'goose', 'waterfowl', 'avian', 'pond'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.84,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        eyeProfile: EYE_PROFILE,
  motionProfile: GOOSE_MOTION_PROFILE,
  motionFit: GOOSE_MOTION_FIT,
        availableActions: GOOSE_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.06,
        0.036,
        0.048
      ],
      "max": [
        -0.048,
        0.06,
        0.072
      ]
    },
    "center": [
      -0.054,
      0.048,
      0.06
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#5cb8eb",
    "eyelidHex": "#e3dfd3",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.036,
        0.048
      ],
      "max": [
        0.06,
        0.06,
        0.072
      ]
    },
    "center": [
      0.054,
      0.048,
      0.06
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#5cb8eb",
    "eyelidHex": "#e3dfd3",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'poultry_waterfowl_songbird',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  speciesRigTarget: 'pond_white_goose',
  speciesClade: 'poultry_waterfowl_songbird',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#e3dfd3',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#e3dfd3' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#e3dfd3' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#264060',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '池塘白鹅',
  nameEn: 'Pond White Goose',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.174, y: 0, z: -0.426 }),
    max: Object.freeze({ x: 0.174, y: 0.732, z: 0.426 }),
  }),
  tags: Object.freeze(['fauna', 'wildlife', 'goose', 'waterfowl', 'avian', 'pond']),
  motionProfile: GOOSE_MOTION_PROFILE,
  availableActions: GOOSE_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_FIT = GOOSE_MOTION_FIT;

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
