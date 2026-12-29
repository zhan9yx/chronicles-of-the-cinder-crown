/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_thicket_grey_hare.js
 * Session 5 Phase 3 - Wave P3F08 - Seat neon02
 *
 * Asset: `c10_amb_thicket_grey_hare`
 * Pack: `pack_c10_ambient_wildlife_and_critters`
 * Name: 灌丛灰野兔 / Thicket Grey Meadow Hare
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted lean wild meadow-hare silhouette (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with speckled agouti-grey dorsal fur, cream belly, powerful arched
 *   hindquarters (`pelvis`), compact alert neck (`neck_0`), sculpted Roman-nosed skull (`head`),
 *   tall upright black-tipped ears (`ear_L/R`), and fluffy upturned white cotton tail (`tail_0`).
 * - Articulated lagomorph jaw with prominent white upper & lower incisors and pink nose via
 *   `oralSculpt` (`oral: mouth.meta`).
 * - Slender forelegs and powerful folded muscular hind legs with long flat-resting hind feet
 *   (`leg_{FL,FR,BL,BR}_{upper,lower,paw}`) grounded strictly flush at `y = 0` on both LOD0
 *   and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`),
 *   with generous neck/head pitch so `graze` brings the snout low to nibble clover.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_thicket_grey_hare';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  strideHz: 1.70,
  sway: 0.04,
  lateral: 0.024,
  counter: 0.048,
  tailLag: 0.36,
  crestLag: 0.28,
  breathHz: 0.58,
  breath: 0.01,
  curiosity: 0.44,
  idle: 'forage',
  windup: 0.26,
  strike: 0.12,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

// Grounded in PAL_GREY_HARE (never 0)
const PAL = Object.freeze({
  agoutiDark: 0x5e5852,
  agoutiMid: 0x6e665e,
  agoutiWarm: 0x7d766e,
  agoutiTaupe: 0x8a8279,
  agoutiLight: 0x968e85,
  cream: 0xede8e1,
  cottonWhite: 0xfaf7f2,
  earPink: 0xd9b8b0,
  earTipBlack: 0x1c1816,
  eyeDark: 0x1c1816,
  eyeGlint: 0xfaf7f2,
  pawPad: 0x4f4943,
  throat: 0x3b2428,
  palate: 0x804752,
  gum: 0xa86470,
  tongue: 0xd18490,
  incisorWhite: 0xfaf7f2,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeAgoutiCoat(x, y, z, v = 0) {
  const n = hash3(x, y, z);
  // Soft cream underbelly & chest bib
  if (v < -0.34) return n > 0.35 ? PAL.cottonWhite : PAL.cream;
  // Ticked agouti-grey wild hare dorsal coat
  if (v > 0.45) {
    if (n > 0.72) return PAL.agoutiTaupe;
    if (n > 0.35) return PAL.agoutiMid;
    return PAL.agoutiDark;
  }
  if (n > 0.74) return PAL.agoutiLight;
  if (n > 0.42) return PAL.agoutiTaupe;
  if (n > 0.16) return PAL.agoutiWarm;
  return PAL.agoutiMid;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.28, 0.32], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.32, 0.36], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.95], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.72], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.48], ry: [-0.05, 0.05], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.48, 0.38], ry: [-0.36, 0.44], rz: [-0.26, 0.48] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.48, 0.38], ry: [-0.44, 0.36], rz: [-0.48, 0.26] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.28, 0.28] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.68], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.92, 0.35], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.68], ry: [-0.18, 0.18], rz: [-0.2, 0.2] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.92, 0.35], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.78, 0.78], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.42, 0.98], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.6, 0.6], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.78, 0.78], ry: [-0.2, 0.2], rz: [-0.22, 0.22] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.42, 0.98], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.6, 0.6], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Plantigrade motionFit: 4 grounded 3-bone chains matching the hare's long flat-resting hind feet
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.0 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Continuous arched wild hare axial profile [z, centreY, rx, ry] from rump (-21) to nose tip (+29)
const HARE_PROFILE = axialProfile([
  [-21, 17.5, 3.6, 4.0],
  [-15, 19.6, 8.2, 8.2],
  [-7, 20.4, 7.6, 7.8],
  [2, 19.4, 6.4, 6.8],
  [10, 20.6, 5.8, 6.2],
  [16, 23.6, 5.2, 5.4],
  [21, 25.0, 5.6, 5.4],
  [26, 23.6, 3.6, 3.6],
  [29, 23.0, 2.0, 2.2],
]);

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y, z);
        if (c != null) point(x, y, z, c);
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(HARE_PROFILE, {
    hinge: [0, 21, 18],
    lip: () => 22.0,
    tip: 29,
    baleen: false,
    skin: (x, y, z) => (z >= 25 ? PAL.cream : shadeAgoutiCoat(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: mouth.meta,
    lodStep: 2,
  });

  const _harePal = [
    0x5e5852, 'fur', 0x6e665e, 'fur', 0x7d766e, 'fur', 0x8a8279, 'fur', 0x968e85, 'fur',
    0xede8e1, 'fur', 0xfaf7f2, 'fur', 0x1c1816, 'fur',
    0xd9b8b0, 'skin_living', 0x4f4943, 'skin_living',
    0x3b2428, 'skin_living', 0x804752, 'skin_living', 0xa86470, 'skin_living', 0xd18490, 'skin_living',
  ];
  _i6w13WrapRigMaterials(rigHandle, 'fur', (bn, p) => {
    if (/claw|nail|tooth|teeth/i.test(bn)) return 'plaster';
    if (/nose/i.test(bn)) return 'skin_living';
    const rgb = ((p.r & 255) << 16) | ((p.g & 255) << 8) | (p.b & 255);
    const m = _i6w13SemPick(rgb, _harePal, 'fur');
    if (m === 'skin_living' && !/ear|head|jaw|snout|foot|paw/i.test(bn)) return 'fur';
    return m;
  });

  const { part, eyeBox } = createEyeSculptor(rigHandle);

  const plugTorso = loftSocketPlug(HARE_PROFILE, -3, -1, 0.28, 2);
  const plugNeck = loftSocketPlug(HARE_PROFILE, 11, -1, 0.34, 2);
  const plugHead = loftSocketPlug(HARE_PROFILE, 17, -1, 0.36, 2);

  // 1. PELVIS: Powerful deep arched hare hindquarters
  part('pelvis', 'root', [0, 17, -11], [-10, 10, -23], [10, 30, -1], ({ loft }) => {
    loft(HARE_PROFILE, -21, -3, (x, y, z, v) => shadeAgoutiCoat(x, y, z, v));
  });

  // 2. TORSO: Lean athletic agouti-grey hare barrel & cream chest
  part('torso', 'pelvis', [0, 18, -3], [-9, 11, -7], [9, 29, 14], ({ loft }) => {
    plugTorso.draw(loft, (x, y, z) => shadeAgoutiCoat(x, y, z, 0));
    loft(HARE_PROFILE, -3, 11, (x, y, z, v) => shadeAgoutiCoat(x, y, z, v));
  });

  // 3. NECK_0: Alert compact hare neck with cream throat
  part('neck_0', 'torso', [0, 21, 11], [-7, 15, 7], [7, 30, 20], ({ loft }) => {
    plugNeck.draw(loft, (x, y, z) => shadeAgoutiCoat(x, y, z, 0));
    loft(HARE_PROFILE, 11, 17, (x, y, z, v) => shadeAgoutiCoat(x, y, z, v));
  });

  // 4. HEAD: Sculpted Roman-nosed hare skull, pink nose, twin upper incisors, alert eyes & whiskers
  const isOralInner = (c) => c === PAL.throat || c === PAL.palate || c === PAL.gum || c === PAL.tongue || c === mouth.meta.throat;
  part('head', 'neck_0', [0, 25, 17], [-9, 19, 13], [9, 32, 31], ({ point, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeAgoutiCoat(x, y, z, 0));
    loft(HARE_PROFILE, 17, 29, (x, y, z, v, u, depth) => {
      if (z >= 24 && z <= 27 && Math.abs(x) <= 2) {
        if (Math.abs(x) <= 1 && z >= 25 && z <= 26) {
          if (y < 25) return null;
          if (y === 25) return PAL.palate;
        } else if (Math.abs(x) === 2 && z >= 25 && z <= 26) {
          if (y < 22) return null;
          if (y === 22) return PAL.cream;
        }
      }
      if (z >= 21) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (isOralInner(oral) && Math.abs(u) <= 0.45 && z > 25 && z < 27) return oral;
      }
      // Soft pink twitching cleft nose tip
      if (z >= 28 && Math.abs(x) <= 1 && v >= -0.05 && v <= 0.45) return PAL.earPink;
      if (z >= 26 && v < 0.15) return PAL.cream;
      return shadeAgoutiCoat(x, y, z, v);
    });
    // Internal throat bulkhead strictly inside the skull behind the oral cavity
    for (let z = 22; z <= 23; z++) {
      for (let y = 19; y <= 23; y++) {
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
    }
    // Outer cheek & lower throat fur wrap around the internal bulkhead so zero dark throat bleeds outside
    for (let z = 21; z <= 24; z++) {
      for (let x = -3; x <= 3; x++) {
        if (Math.abs(x) === 3) {
          for (let y = 19; y <= 23; y++) point(x, y, z, PAL.cream);
        }
      }
    }

    // Prominent twin white lagomorph upper incisors at front cleft lip
    point(-1, 21, 28, PAL.incisorWhite);
    point(1, 21, 28, PAL.incisorWhite);
    point(-1, 20, 28, PAL.incisorWhite);
    point(1, 20, 28, PAL.incisorWhite);

    // Option B recessed side-set glossy dark hare eyes strictly inside skull contour (zero protruding goggles)
    for (const s of [-1, 1]) {
      for (let z = 21; z <= 24; z++) {
        const [cy, rx, ry] = HARE_PROFILE(z);
        for (let y = 24; y <= 27; y++) {
          for (let ax = 3; ax <= 5; ax++) {
            const x = s * ax;
            const ell = (x / rx) ** 2 + ((y - cy) / ry) ** 2;
            if (ell > 1.0) continue;
            const isCore = ax >= 4 && ax <= 5 && y >= 25 && y <= 26 && z >= 22 && z <= 23;
            if (isCore) {
              eyeBox(x, y, z, x, y, z, (y === 26 && z === 23 && ax === 4) ? PAL.eyeGlint : PAL.eyeDark, 'eye_cornea');
            } else {
              eyeBox(x, y, z, x, y, z, shadeAgoutiCoat(x, y, z, 0.2), 'eyelid_skin');
            }
          }
        }
      }
      point(s * 5, 23, 25, PAL.cream);
      point(s * 6, 23, 26, PAL.cream);
    }
  });

  // 5. JAW: Articulated lower lagomorph jaw with lower incisors via oralSculpt (outer lip clean cream)
  part('jaw', 'head', [0, 21, 18], [-5, 17, 17], [5, 23, 29], ({ point, loft }) => {
    loft(HARE_PROFILE, 18, 28, (x, y, z, v, u, depth) => {
      if (y < 22 && (Math.abs(u) >= 0.65 || z >= 28)) return PAL.cream;
      if (z >= 25 && z <= 26 && Math.abs(x) <= 2 && y < 22) {
        if (Math.abs(x) <= 1) {
          if (y > 19) return null;
          if (y === 19) return PAL.tongue;
          return PAL.cream;
        }
        return PAL.cream;
      }
      const oral = mouth.lower(x, y, z, v, u, depth);
      if (oral === null) return null;
      if (isOralInner(oral)) return PAL.cream;
      return oral;
    });
    for (let z = 25; z <= 26; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 19, z, PAL.tongue);
        point(x, 18, z, PAL.cream);
      }
      for (const s of [-2, 2]) {
        point(s, 21, z, PAL.cream);
        point(s, 20, z, PAL.cream);
        point(s, 19, z, PAL.cream);
      }
    }
    // Solid cream chin shell below throat bulkhead & front lower lip so zero oral bleed escapes
    for (let z = 21; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 18, z, PAL.cream);
      }
    }
    for (let x = -1; x <= 1; x++) {
      point(x, 19, 27, PAL.cream);
    }
    point(-1, 20, 27, PAL.incisorWhite);
    point(1, 20, 27, PAL.incisorWhite);
  });

  // 6 & 7. EAR_L / EAR_R: Tall iconic upright black-tipped wild hare ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -9 : 1;
    const hiX = s < 0 ? -1 : 9;
    part(`ear_${side}`, 'head', [s * 3.5, 29, 18], [loX, 27, 13], [hiX, 46, 22], ({ point }) => {
      for (let dy = 0; dy <= 15; dy++) {
        const t = dy / 15;
        const w = Math.max(1, Math.round(2.0 * Math.sin((0.15 + t * 0.85) * Math.PI)));
        const cx = Math.round(s * (3.5 + dy * 0.16));
        const cz = Math.round(18 - dy * 0.2);
        const isBlackTip = dy >= 12;
        for (let ox = -w; ox <= w; ox++) {
          point(cx + ox, 29 + dy, cz - 1, isBlackTip ? PAL.earTipBlack : PAL.agoutiDark);
          point(
            cx + ox,
            29 + dy,
            cz,
            isBlackTip ? PAL.earTipBlack : Math.abs(ox) < w && dy <= 11 ? PAL.earPink : PAL.agoutiLight
          );
        }
      }
    });
  }

  // 8. TAIL_0: Fluffy upturned white cotton tail with dark dorsal base
  part('tail_0', 'pelvis', [0, 18, -20], [-4, 15, -27], [4, 24, -18], ({ point }) => {
    __w17cSweep(point, 
      [
        [0, 18, -20, 2.4],
        [0, 19.5, -23, 2.8],
        [0, 21, -24.5, 2.2],
      ],
      (x, y, z) => (y >= 21 && z >= -22 ? PAL.agoutiDark : PAL.cottonWhite)
    );
  });

  // 9..14. SLENDER FORE-LEGS (FL, FR: upper -> lower -> paw) thickened to >= 2x2 voxels at LOD1, flush at y = 0..2
  for (const [id, sx] of [['FL', -5], ['FR', 5]]) {
    part(`leg_${id}_upper`, 'torso', [sx, 16, 9], [sx - 4, 7, 5], [sx + 4, 19, 13], ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 16, 9, 2.3],
          [sx, 12, 8.5, 2.15],
          [sx, 9, 8, 2.05],
        ],
        PAL.agoutiWarm
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 9, 8], [sx - 3, 2, 5], [sx + 3, 11, 12], ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 9, 8, 2.05],
          [sx, 6, 8.5, 1.95],
          [sx, 3, 9, 1.95],
        ],
        PAL.agoutiLight
      );
    });

    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, 9], [sx - 3, 0, 7], [sx + 3, 5, 13], ({ point, rod }) => {
      __w17cSweep(point, 
        [
          [sx, 3, 9, 1.9],
          [sx, 1.8, 10.5, 1.75],
        ],
        PAL.cream
      );
      fillBox(point, sx - 2, 0, 8, sx + 2, 2, 12, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === 8 || z === 12)) return null;
        return y === 0 ? PAL.pawPad : PAL.cream;
      });
    });
  }

  // 15..20. POWERFUL FOLDED HIND LEGS (BL, BR: muscular thigh -> angled shin -> long grounded hind foot)
  for (const [id, sx] of [['BL', -6], ['BR', 6]]) {
    part(`leg_${id}_upper`, 'pelvis', [sx, 17, -12], [sx - 4, 7, -21], [sx + 4, 22, -8], ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 17, -12, 3.6],
          [sx, 13, -15, 3.0],
          [sx, 9, -18, 2.3],
        ],
        (x, y, z) => (y >= 14 ? PAL.agoutiWarm : PAL.agoutiLight)
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [sx, 9, -18], [sx - 3, 1, -21], [sx + 3, 11, -11], ({ point }) => {
      __w17cSweep(point, 
        [
          [sx, 9, -18, 2.1],
          [sx, 5.5, -16, 1.8],
          [sx, 3, -13, 1.7],
        ],
        PAL.agoutiLight
      );
    });

    part(`leg_${id}_paw`, `leg_${id}_lower`, [sx, 3, -13], [sx - 3, 0, -18], [sx + 3, 5, -6], ({ point, rod }) => {
      // Long flat-resting lagomorph hind foot for explosive bounding
      __w17cSweep(point, 
        [
          [sx, 3, -15, 1.6],
          [sx, 2, -11, 1.7],
          [sx, 1.5, -8, 1.5],
        ],
        PAL.cream
      );
      fillBox(point, sx - 2, 0, -16, sx + 2, 2, -7, (x, y, z) => {
        if (Math.abs(x - sx) === 2 && (z === -16 || z === -7)) return null;
        return y === 0 ? PAL.pawPad : PAL.cream;
      });
    });
  }

  const handle = rigHandle.complete();
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0425, 0.0, 0.0425]),
      max: Object.freeze([-0.034, 0.017, 0.0595]),
    }),
    center: Object.freeze([-0.0382, 0.0085, 0.051]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0085,
    pupilShape: 'Round',
    irisHex: '#3a2818',
    eyelidHex: '#7d776a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0425, 0.0, 0.0425]),
      max: Object.freeze([0.051, 0.017, 0.0595]),
    }),
    center: Object.freeze([0.0468, 0.0085, 0.051]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0085,
    pupilShape: 'Round',
    irisHex: '#3a2818',
    eyelidHex: '#7d776a',
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'rodent_lagomorph',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  speciesRigTarget: 'lagomorph_hare',
  speciesClade: 'rodent_lagomorph',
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
      lashHex: '#1c1816',
      eyelidHex: '#7d776a',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7d776a' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7d776a' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#ede8e1',
      backingHex: '#3b2428',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#3a2818',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '灌丛灰野兔',
  nameEn: 'Thicket Grey Meadow Hare',
  lore: '藏身荆棘灌丛与高草坡的敏锐长耳兔，白昼伏在浅草窝中静听风声，黄昏钻出草丛啃食三叶草嫩茎。',
  category: 'fauna',
  domain: 'fauna',
  rigCategory: 'small_mammal',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'forest_meadow', 'grey_hare']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
