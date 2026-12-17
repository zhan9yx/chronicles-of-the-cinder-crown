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
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` bill anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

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
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0xb55d62,
  tongue: 0xd97a7e,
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
  // Broad orange-red goose bill (z >= 28)
  if (z >= 28) {
    if (z >= 38 && Math.abs(x) <= 2) return PAL.billNail;
    if (y >= 55) return PAL.billBright;
    return y <= 52 ? PAL.billShadow : PAL.billOrange;
  }
  return n > 0.3 ? PAL.whiteBright : PAL.whitePure;
}

export const GOOSE_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.95,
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
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.5, 0.5], rz: [-1.1, 0.9] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.5, 0.5], rz: [-0.9, 1.1] }),
});

// Continuous proud white goose axial profile [z, centreY, rx, ry] from upturned tail (-30) to orange bill (+39)
const GOOSE_SECTIONS = axialProfile([
  [-30, 26.0, 3.0, 2.8],
  [-21, 21.5, 8.2, 7.2],
  [-8, 20.0, 12.6, 10.4],
  [6, 22.0, 12.2, 10.2],
  [12, 28.0, 6.4, 6.6],
  [15, 36.5, 5.0, 5.4],
  [18, 45.5, 4.8, 5.2],
  [22, 53.5, 6.6, 6.8],
  [28, 53.6, 6.0, 5.6],
  [34, 53.2, 4.8, 4.4],
  [39, 52.8, 3.2, 2.8],
]);

// Bipedal avian motionFit (MotionFit supports bipedal L/R leg contacts via 'humanoid' + bill anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const GOOSE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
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

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 52, 21];
  const mouth = oralSculpt(GOOSE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 53,
    tip: 38,
    baleen: false,
    skin: shadeGooseHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: GOOSE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? GOOSE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? GOOSE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? GOOSE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isHiss = clip === 'attack' || clip === 'attack_bite' || clip === 'special';

      // Broad 4-segment wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const flap = isFly ? Math.sin(t * 7.2) : isGlide ? 0.1 * Math.sin(t * 2.0) : 0.04 * Math.sin(t * 2.2);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.56 * flap : isGlide ? 0.15 : isHiss ? 0.25 : -0.1 + 0.04 * flap);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.45 * Math.sin(t * 7.2 - 0.45) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.38 * Math.sin(t * 7.2 - 0.9) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.32 * Math.sin(t * 7.2 - 1.35) : 0);
        }
      }

      // Proud S-neck lunge & hiss during attack/special
      if (isHiss) {
        const lunge = Math.max(0, Math.sin(t * 6.5));
        if (n.name === 'neck_0' || n.name === 'neck_1') {
          n.rotation.x += 0.18 * lunge;
        } else if (n.name === 'neck_2') {
          n.rotation.x -= 0.14 * lunge;
        } else if (n.name === 'jaw') {
          n.rotation.x = 0.28 * lunge;
        }
      }
    },
  });

  const part = sculptor(rigHandle);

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

  // 2. HEAD: Snow-white goose head, prominent orange-red forehead knob, broad upper bill (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(GOOSE_SECTIONS, 21, -1, 0.36, 2);
  part(
    'head',
    'neck_2',
    [0, 53, 21],
    [evenLo(-11), evenLo(44), evenLo(Math.min(13, headPlug.from))],
    [11, 64, 41],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.whiteWarm);
      // Solid cranial throat housing behind jaw hinge (zero throat tear)
      fillEllipsoid(point, 0, 53, 20, 9.2, 7.8, 6.8, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      loft(GOOSE_SECTIONS, 21, 39, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 38) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeGooseHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Iconic orange-red basal forehead knob (额瘤) perched above bill base
      fillEllipsoid(point, 0, 58.6, 28.4, 2.8, 2.5, 2.6, (x, y) =>
        y >= 60 ? PAL.knobHighlight : PAL.knobOrange
      );

      // Alert sky-blue eyes with dark pupil & crisp glint
      for (const s of [-1, 1]) {
        point(s * 6, 56, 25, PAL.eyeBlue);
        point(s * 6, 57, 25, PAL.eyePupil);
        point(s * 6, 57, 26, PAL.eyeGlint);
      }
    }
  );

  // 3. JAW: Independent hinged lower orange-red bill (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(44), evenLo(16)],
    [9, 57, 40],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(GOOSE_SECTIONS, jawHinge[2], 38, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. STRICT 4-SEGMENT AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Layered snow-white wing coverts with soft pearl-grey underwing shading.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 11;
    const x1 = s * 20;
    const x2 = s * 30;
    const x3 = s * 40;
    const x4 = s * 49;

    // Segment 1: wing shoulder
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 24, 3],
      [evenLo(Math.min(x0, x1) - 3), evenLo(18), evenLo(-7)],
      [Math.max(x0, x1) + 3, 29, 10],
      ({ point, rod }) => {
        rod(
          [
            [x0, 24, 3, 3.2],
            [x1, 24, 1, 2.8],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -4; z <= 6; z++) {
            point(x, 23, z, PAL.pearlGrey);
            point(x, 24, z, z <= -2 ? PAL.whiteWarm : PAL.whiteBright);
          }
        }
      }
    );

    // Segment 2: wing inner (layered broad white secondary coverts)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 24, 1],
      [evenLo(Math.min(x1, x2) - 3), evenLo(18), evenLo(-11)],
      [Math.max(x1, x2) + 3, 28, 8],
      ({ point, rod }) => {
        rod(
          [
            [x1, 24, 1, 2.6],
            [x2, 24, 0, 2.3],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -8; z <= 4; z++) {
            const topCol = z === -8 ? PAL.pearlGrey : ((x + z) & 2) === 0 ? PAL.whiteBright : PAL.whitePure;
            point(x, 23, z, z <= -4 ? PAL.wingShadow : PAL.pearlGrey);
            point(x, 24, z, topCol);
          }
        }
      }
    );

    // Segment 3: wing wrist (graceful secondary & primary flight feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 24, 0],
      [evenLo(Math.min(x2, x3) - 3), evenLo(18), evenLo(-12)],
      [Math.max(x2, x3) + 3, 28, 6],
      ({ point, rod }) => {
        rod(
          [
            [x2, 24, 0, 2.1],
            [x3, 24, -2, 1.8],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const zMin = Math.round(-9 + t * 2);
          for (let z = zMin; z <= 3; z++) {
            const col = z === zMin ? PAL.pearlGrey : PAL.whiteBright;
            point(x, 23, z, PAL.wingShadow);
            point(x, 24, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering white primary pinions with pale pearl tips)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 24, -2],
      [evenLo(Math.min(x3, x4) - 2), evenLo(19), evenLo(-10)],
      [Math.max(x3, x4) + 2, 27, 4],
      ({ point, rod }) => {
        rod(
          [
            [x3, 24, -2, 1.6],
            [x4, 24, -4, 1.0],
          ],
          PAL.whitePure
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-7 + t * 3);
          for (let z = zMin; z <= 1; z++) {
            point(x, 23, z, PAL.pearlGrey);
            point(x, 24, z, t > 0.72 ? PAL.pearlGrey : PAL.whiteBright);
          }
        }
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

  return rigHandle.complete();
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
        motionProfile: GOOSE_MOTION_PROFILE,
        availableActions: GOOSE_AVAILABLE_ACTIONS,
      });
    },
  });
}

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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
