/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_whitecrest_sun_cockatoo.js
 * S5_PHASE2 | Wave P2F19 | Seat neon04
 *
 * Asset: `c8_rnch_whitecrest_sun_cockatoo`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 白冠葵花鹦 / White-Crested Sun Parrot
 *
 * V3.2 Avian Companion Craft & Rig Highlights:
 * - Sulphur-crested sun cockatoo lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   snowy pure-white plumage with sunlit yellow cheek blush and warm yellow underwing/undertail wash,
 *   dramatic articulated sweeping sulphur-yellow crown crest (`crest_0`), broad square-tipped tail
 *   (`tail_0`), and heavy hooked charcoal parrot beak articulated via `oralSculpt` (`oral: mouth.meta`)
 *   with independent hinged `jaw`.
 * - Mandatory 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   with snowy white upper coverts and luminous sunlit-yellow undersides.
 * - Bipedal gripping zygodactyl parrot feet (2 toes forward, 2 toes backward on `foot_L/R`) resting
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`) and
 *   bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` beak anchor).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

export const ASSET_ID = 'c8_rnch_whitecrest_sun_cockatoo';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Whitecrest Sun Cockatoo palette (never 0)
const PAL = Object.freeze({
  // Snowy white plumage
  whiteBright: 0xfcfaf5,
  whitePure: 0xf2efe8,
  whiteCream: 0xe6e1d5,
  underCore: 0xc8c4b8,
  // Sunlit sulphur-yellow crest, cheek blush & underwing accents
  sunYellow: 0xf7d231,
  sunGold: 0xebb61c,
  sunLemon: 0xfff078,
  cheekYellow: 0xf5de6e,
  // Heavy hooked dark parrot beak & pale periophthalmic eye ring
  beakDark: 0x26252b,
  beakSlate: 0x3f3e47,
  beakTip: 0x17161a,
  eyeRing: 0xd9e8f5,
  eyeDark: 0x141214,
  eyeGlint: 0xf4f8fc,
  // Gripping zygodactyl slate-grey feet & claws
  footGrey: 0x5c5b63,
  footLight: 0x7a7882,
  clawDark: 0x222126,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0xb55d62,
  tongue: 0xd97a7e,
});

function shadeCockatooBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm sunlit-yellow undertail/lower vent wash
  if (z <= -10 && v < -0.2) return PAL.cheekYellow;
  if (v < -0.45) return PAL.whiteCream;
  return n > 0.35 ? PAL.whiteBright : PAL.whitePure;
}

function shadeCockatooHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Heavy hooked dark charcoal parrot beak (z >= 25)
  if (z >= 25) {
    if (z >= 30) return PAL.beakTip;
    return y >= 36 ? PAL.beakSlate : PAL.beakDark;
  }
  // Soft sunlit-yellow ear-covert cheek blush on both sides
  if (ax >= 5 && y >= 33 && y <= 37 && z >= 16 && z <= 21) {
    return PAL.cheekYellow;
  }
  return n > 0.3 ? PAL.whiteBright : PAL.whitePure;
}

export const COCKATOO_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.55,
  sway: 0.068,
  lateral: 0.052,
  counter: 0.05,
  tailLag: 0.38,
  crestLag: 0.32,
  breathHz: 0.68,
  breath: 0.012,
  curiosity: 0.56,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
});

export const COCKATOO_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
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

export const COCKATOO_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.72, 0.72], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.5], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  crest_0: jointLimits('crest_0', false, { rx: [-0.55, 0.45], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
});

// Continuous upright cockatoo axial profile [z, centreY, rx, ry] from square tail (-27) to hooked beak (+32)
const COCKATOO_SECTIONS = axialProfile([
  [-27, 13.5, 4.8, 2.0],
  [-16, 16.5, 6.8, 5.8],
  [-5, 19.0, 9.8, 8.8],
  [6, 22.5, 10.2, 9.4],
  [12, 29.0, 7.6, 7.6],
  [17, 35.0, 7.8, 7.8],
  [23, 35.2, 6.4, 6.4],
  [28, 34.8, 4.8, 5.0],
  [32, 34.2, 3.0, 3.4],
]);

// Bipedal avian motionFit (`preset: 'humanoid'`, L/R zygodactyl foot contacts at y = 0 + beak anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const COCKATOO_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.14]),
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

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 34, 14];
  const mouth = oralSculpt(COCKATOO_SECTIONS, {
    hinge: jawHinge,
    lip: () => 35,
    tip: 31,
    baleen: false,
    skin: shadeCockatooHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: COCKATOO_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? COCKATOO_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? COCKATOO_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? COCKATOO_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isExcited = clip === 'special' || clip === 'attack' || clip === 'attack_bite';

      // 4-segment wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly ? Math.sin(t * 10.5) : isGlide ? 0.08 * Math.sin(t * 2.0) : 0.04 * Math.sin(t * 2.5);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.6 * beat : isGlide ? 0.14 : -0.12 + 0.04 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.48 * Math.sin(t * 10.5 - 0.44) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.42 * Math.sin(t * 10.5 - 0.88) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.36 * Math.sin(t * 10.5 - 1.32) : 0);
        }
      }

      // Dramatic sulphur-yellow crest flare & rhythmic parrot head-bob dance on special
      if (n.name === 'crest_0') {
        n.rotation.x = isExcited
          ? -0.32 + 0.14 * Math.sin(t * 8.0)
          : -0.06 + 0.08 * Math.sin(t * 2.2);
      }
      if (clip === 'special' && n.name === 'head') {
        n.rotation.x += 0.22 * Math.sin(t * 7.5);
        n.rotation.z += 0.14 * Math.cos(t * 3.75);
      }
      if (clip === 'special' && n.name === 'jaw') {
        n.rotation.x = 0.22 * Math.max(0, Math.sin(t * 7.5));
      }
    },
  });

  const part = sculptor(rigHandle);

  // 1. AXIAL SNOWY COCKATOO BODY: pelvis -> torso -> neck_0 + broad square-tipped tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -3, pivot: -9, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 12, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 12, to: 16, pivot: 12, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -27, to: -16, pivot: -16, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(COCKATOO_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = COCKATOO_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-13), evenLo(8), zLo],
      [13, 42, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = COCKATOO_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-27, Math.min(32, pivot + dir * 3));
          const [pCy] = COCKATOO_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(COCKATOO_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Broad square-tipped cockatoo tail: white above, sunlit yellow wash underneath
            return v < -0.15 ? PAL.cheekYellow : PAL.whiteBright;
          }
          return shadeCockatooBody(x, y, z, v);
        });
      }
    );
  }

  // 2. HEAD: Snowy white cockatoo head, sunlit cheek blush, heavy hooked dark upper parrot beak (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(COCKATOO_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 35, 15],
    [evenLo(-11), evenLo(26), evenLo(Math.min(8, headPlug.from))],
    [11, 45, 35],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.whiteCream);
      // Solid cranial throat housing behind jaw hinge (zero throat tear)
      fillEllipsoid(point, 0, 35, 13, 9.2, 8.0, 6.8, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      loft(COCKATOO_SECTIONS, 15, 32, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 31) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeCockatooHead(x, y, z);
      });

      // Heavy curved downward parrot beak hook at tip (z = 32..33, y = 32..35)
      for (let x = -1; x <= 1; x++) {
        point(x, 34, 32, PAL.beakDark);
        point(x, 33, 32, PAL.beakDark);
        point(x, 32, 33, PAL.beakTip);
        point(x, 33, 33, PAL.beakTip);
      }

      mouth.dentition({ point }, true);

      // Glossy dark cockatoo eyes framed by pale powder-blue bare eye ring
      for (const s of [-1, 1]) {
        point(s * 6, 37, 20, PAL.eyeRing);
        point(s * 6, 38, 19, PAL.eyeRing);
        point(s * 6, 38, 21, PAL.eyeRing);
        point(s * 6, 38, 20, PAL.eyeDark);
        point(s * 6, 39, 20, PAL.eyeDark);
        point(s * 6, 39, 21, PAL.eyeGlint);
      }
    }
  );

  // 3. JAW: Independent hinged heavy dark lower parrot beak (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(26), evenLo(10)],
    [9, 38, 33],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(COCKATOO_SECTIONS, jawHinge[2], 31, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. DRAMATIC SWEEPING SULPHUR-YELLOW CROWN CREST (`crest_0` on `head`)
  part(
    'crest_0',
    'head',
    [0, 42, 20],
    [evenLo(-4), evenLo(40), evenLo(7)],
    [4, 56, 26],
    ({ rod }) => {
      const crestCol = (x, y) => (y >= 51 ? PAL.sunLemon : y >= 46 ? PAL.sunYellow : PAL.sunGold);
      // Tall central sweeping sulphur-yellow plume arching up, back & curling forward at tip
      rod(
        [
          [0, 41.5, 21.0, 1.8],
          [0, 47.0, 17.5, 1.5],
          [0, 52.0, 13.0, 1.2],
          [0, 54.0, 10.5, 0.9],
        ],
        crestCol
      );
      // Secondary flanking crest plumes fanning out gracefully
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 1.2, 41.5, 19.5, 1.3],
            [s * 2.0, 46.0, 15.0, 1.1],
            [s * 2.2, 49.5, 10.5, 0.85],
          ],
          crestCol
        );
      }
      // White anterior crest coverts overlapping the sulphur base
      rod(
        [
          [0, 42.0, 22.5, 1.4],
          [0, 46.5, 20.5, 1.0],
        ],
        PAL.whiteBright
      );
    }
  );

  // 5. MANDATORY 4-SEGMENT ARTICULATED WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Snowy pure-white upper coverts with warm sunlit sulphur-yellow underwing lining.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 9;
    const x1 = s * 17;
    const x2 = s * 26;
    const x3 = s * 35;
    const x4 = s * 42;

    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 24, 3],
      [evenLo(Math.min(x0, x1) - 3), evenLo(19), evenLo(-6)],
      [Math.max(x0, x1) + 3, 28, 9],
      ({ point, rod }) => {
        rod(
          [
            [x0, 24, 3, 2.7],
            [x1, 24, 1, 2.4],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -3; z <= 5; z++) {
            point(x, 23, z, PAL.sunYellow);
            point(x, 24, z, PAL.whiteBright);
          }
        }
      }
    );

    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 24, 1],
      [evenLo(Math.min(x1, x2) - 3), evenLo(19), evenLo(-10)],
      [Math.max(x1, x2) + 3, 28, 7],
      ({ point, rod }) => {
        rod(
          [
            [x1, 24, 1, 2.3],
            [x2, 24, 0, 2.0],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -7; z <= 4; z++) {
            point(x, 23, z, z <= -2 ? PAL.sunYellow : PAL.cheekYellow);
            point(x, 24, z, ((x + z) & 2) === 0 ? PAL.whiteBright : PAL.whitePure);
          }
        }
      }
    );

    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 24, 0],
      [evenLo(Math.min(x2, x3) - 3), evenLo(19), evenLo(-11)],
      [Math.max(x2, x3) + 3, 28, 5],
      ({ point, rod }) => {
        rod(
          [
            [x2, 24, 0, 1.9],
            [x3, 24, -2, 1.6],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const zMin = Math.round(-8 + t * 2);
          for (let z = zMin; z <= 2; z++) {
            point(x, 23, z, z <= -3 ? PAL.sunLemon : PAL.sunYellow);
            point(x, 24, z, PAL.whiteBright);
          }
        }
      }
    );

    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 24, -2],
      [evenLo(Math.min(x3, x4) - 2), evenLo(20), evenLo(-9)],
      [Math.max(x3, x4) + 2, 27, 3],
      ({ point, rod }) => {
        rod(
          [
            [x3, 24, -2, 1.4],
            [x4, 24, -4, 0.95],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-6 + t * 3);
          for (let z = zMin; z <= 0; z++) {
            point(x, 23, z, PAL.cheekYellow);
            point(x, 24, z, PAL.whiteBright);
          }
        }
      }
    );
  }

  // 6. BIPEDAL GRIPPING ZYGODACTYL FEET (2 toes forward + 2 toes backward, grounded flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 13, -2],
      [evenLo(lx - 4), evenLo(7), evenLo(-6)],
      [lx + 4, 16, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 14, -2, 2.5],
            [lx, 8, -3, 1.7],
          ],
          (x, y) => (y >= 10 ? PAL.whitePure : PAL.footGrey)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -3],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 10, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 8, -3, 1.6],
            [lx, 4, -1, 1.5],
          ],
          PAL.footGrey
        );
      }
    );

    // Gripping zygodactyl parrot foot (2 splayed forward toes + 2 splayed rear toes) at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -1, 1.5],
            [lx, 1, -1, 1.5],
          ],
          PAL.footGrey
        );
        // Central foot pad
        for (let dx = -1; dx <= 1; dx++) {
          point(lx + dx, 0, -1, PAL.footGrey);
          point(lx + dx, 1, -1, PAL.footLight);
        }
        // Two forward toes & two rear toes (true zygodactyl X-grip)
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const col = i === 3 ? PAL.clawDark : PAL.footGrey;
            const hiCol = i === 3 ? PAL.clawDark : PAL.footLight;
            // Forward toe pair
            point(tx, 0, -1 + i, col);
            point(tx, 1, -1 + i, hiCol);
            // Backward toe pair
            point(tx, 0, -1 - i, col);
            point(tx, 1, -1 - i, hiCol);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '白冠葵花鹦',
    nameEn: 'White-Crested Sun Parrot',
    lore: '头顶鹅黄羽冠随心情开合，爱嗑炒葵花籽，能模仿牧人呼哨声招呼羊群回棚，高兴时还会点头踏拍。',
    icon: `icon_${ASSET_ID}`,
    tags: ['pet', 'ranch', 'companion', 'cockatoo', 'parrot', 'avian'],
    sizeTier: 'tiny_critter',
    bodySizeM: 0.34,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'aerial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: COCKATOO_MOTION_PROFILE,
        availableActions: COCKATOO_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '白冠葵花鹦',
  nameEn: 'White-Crested Sun Parrot',
  category: 'pet',
  subCategory: 'ranch_avian_companion',
  baseClass: 'TameablePetArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['pet', 'ranch', 'companion', 'cockatoo', 'parrot', 'avian']),
  motionProfile: COCKATOO_MOTION_PROFILE,
  availableActions: COCKATOO_AVAILABLE_ACTIONS,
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
