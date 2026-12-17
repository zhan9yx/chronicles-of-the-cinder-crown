/**
 * @file src/content/packs/pets/b6_p2_carrier_homing_pigeon.js
 * S5_PHASE2 | Wave P2F16 | Seat neon04
 *
 * Asset: `c5_pet_carrier_homing_pigeon`
 * Pack: `pack_c2_pets_companions`
 * Name: 信鸽 / Homing Carrier Pigeon
 *
 * V3.2 Avian Companion Craft & Rig Highlights:
 * - Rock-dove homing carrier pigeon lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   slate-blue and dove-grey plumage, iridescent metallic emerald-green and violet neck sheen,
 *   pale grey rump, broad fan tail with dark terminal band (`tail_0`), prominent white waxy cere
 *   over a dark articulated beak (`oralSculpt`, `oral: mouth.meta`) with independent `jaw`,
 *   and warm amber-orange eyes.
 * - Mandatory 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   displaying twin crisp dark rock-dove wing bars and charcoal primary pinions.
 * - Bipedal 3-toed coral-pink feet (`leg_L/R_upper -> lower -> foot_L/R`) grounded flush at y = 0
 *   on both LOD0 and LOD1, with a tiny leather-strapped brass scroll message tube bound to `leg_R_lower`,
 *   paired with `JointConstraints` (`jointLimits`) and bipedal `motionFit` (`preset: 'humanoid'`).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

export const ASSET_ID = 'c5_pet_carrier_homing_pigeon';
export const PACK_ID = 'pack_c2_pets_companions';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Homing Carrier Pigeon palette (never 0)
const PAL = Object.freeze({
  // Slate-blue & dove-grey plumage
  slateLight: 0x94a3b8,
  slateMid: 0x6c7c92,
  slateDeep: 0x4b586b,
  rumpPale: 0xcbd5e1,
  underCore: 0x566273,
  // Iridescent green-violet neck sheen
  neckEmerald: 0x168566,
  neckTeal: 0x197a82,
  neckViolet: 0x6d3ab0,
  neckMagenta: 0x8f3a8c,
  // Twin dark wing bars, primaries & tail band
  wingBarDark: 0x1e2530,
  flightDark: 0x2d3542,
  tailBand: 0x1a1f28,
  // White waxy cere, dark pigeon beak & amber-orange eyes
  cereWhite: 0xf2ede4,
  beakDark: 0x2f343d,
  beakTip: 0x1c1f24,
  eyeOrange: 0xf27d24,
  eyePupil: 0x151418,
  eyeGlint: 0xf4f8fc,
  // Tiny leather-strapped brass message scroll tube
  leatherBrown: 0x7c3b1e,
  leatherDark: 0x522512,
  brassGold: 0xe6b432,
  brassBright: 0xf7d25c,
  parchment: 0xf4ebd0,
  waxRed: 0xb82b2b,
  // 3-toed coral-pink pigeon feet
  footPink: 0xd96b73,
  footBright: 0xeb8890,
  footShadow: 0xb34f58,
  clawDark: 0x3b3133,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0xb55d62,
  tongue: 0xd97a7e,
});

function shadeIridescentNeck(x, y, z) {
  const n = hash3(x, y, z);
  const band = (y + Math.abs(x)) % 4;
  if (band === 0) return n > 0.45 ? PAL.neckEmerald : PAL.neckTeal;
  if (band === 1) return n > 0.45 ? PAL.neckViolet : PAL.neckMagenta;
  if (band === 2) return PAL.neckTeal;
  return PAL.slateDeep;
}

function shadePigeonBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Crisp pale dove-grey rump patch ahead of tail
  if (z <= -12 && v > 0.1) return PAL.rumpPale;
  // Upper breast catches iridescent green-violet sheen
  if (z >= 7 && y >= 20 && v < 0.35) return shadeIridescentNeck(x, y, z);
  if (v < -0.4) return PAL.slateLight;
  if (v > 0.45) return n > 0.45 ? PAL.slateMid : PAL.slateDeep;
  return ((x + z) & 2) === 0 ? PAL.slateLight : PAL.slateMid;
}

function shadePigeonHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Prominent white waxy pigeon cere atop beak base (z = 23..25)
  if (z >= 23 && z <= 25 && y >= 32 && ax <= 2) return PAL.cereWhite;
  // Tapered dark horn-slate beak (z >= 24)
  if (z >= 24) return z >= 29 ? PAL.beakTip : PAL.beakDark;
  // Subtle lower throat iridescence
  if (y <= 27 && z <= 21) return shadeIridescentNeck(x, y, z);
  return n > 0.45 ? PAL.slateMid : PAL.slateDeep;
}

export const PIGEON_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.8,
  sway: 0.06,
  lateral: 0.048,
  counter: 0.045,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.72,
  breath: 0.012,
  curiosity: 0.48,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
});

export const PIGEON_AVAILABLE_ACTIONS = Object.freeze([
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

export const PIGEON_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.7, 0.7], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.48], ry: [-0.62, 0.62], rz: [-0.25, 0.25] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
});

// Continuous plump homing pigeon axial profile [z, centreY, rx, ry] from fan tail (-27) to beak tip (+32)
const PIGEON_SECTIONS = axialProfile([
  [-27, 17.5, 4.2, 2.0],
  [-17, 16.5, 6.8, 5.8],
  [-6, 17.0, 10.2, 8.8],
  [6, 19.5, 10.6, 9.4],
  [12, 25.5, 7.2, 7.2],
  [17, 31.0, 7.4, 7.4],
  [23, 31.2, 6.0, 5.8],
  [28, 30.8, 4.4, 4.4],
  [32, 30.4, 2.8, 2.6],
]);

// Bipedal avian motionFit (`preset: 'humanoid'`, L/R 3-toed pink feet at y = 0 + beak anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const PIGEON_MOTION_FIT = Object.freeze({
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
      at: Object.freeze([0, 0.0, 0.13]),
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
  const jawHinge = [0, 30, 14];
  const mouth = oralSculpt(PIGEON_SECTIONS, {
    hinge: jawHinge,
    lip: () => 31,
    tip: 31,
    baleen: false,
    skin: shadePigeonHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: PIGEON_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? PIGEON_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? PIGEON_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? PIGEON_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isWalk = clip === 'walk' || clip === 'run';

      // Crisp 4-segment homing pigeon wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly ? Math.sin(t * 11.5) : isGlide ? 0.08 * Math.sin(t * 2.2) : 0.04 * Math.sin(t * 2.6);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.6 * beat : isGlide ? 0.14 : -0.12 + 0.04 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.48 * Math.sin(t * 11.5 - 0.44) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.42 * Math.sin(t * 11.5 - 0.88) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.36 * Math.sin(t * 11.5 - 1.32) : 0);
        }
      }

      // Signature pigeon head-bob when walking and subtle coo pulse on special
      if (isWalk && n.name === 'neck_0') {
        n.rotation.x += 0.14 * Math.sin(t * 9.0);
      }
      if (clip === 'special' && n.name === 'jaw') {
        n.rotation.x = 0.18 * Math.max(0, Math.sin(t * 8.0));
      }
    },
  });

  const part = sculptor(rigHandle);

  // 1. AXIAL PIGEON BODY: pelvis -> torso -> iridescent neck_0 + banded fan tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -17, to: -3, pivot: -10, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 12, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 12, to: 16, pivot: 12, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -27, to: -17, pivot: -17, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(PIGEON_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = PIGEON_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-13), evenLo(6), zLo],
      [13, 38, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = PIGEON_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-27, Math.min(32, pivot + dir * 3));
          const [pCy] = PIGEON_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(PIGEON_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) return shadeIridescentNeck(x, y, z);
          if (isTail) {
            // Broad slate-blue pigeon tail with crisp black terminal band & pale outer edges
            if (z <= -24) return PAL.tailBand;
            if (Math.abs(x) >= 4) return PAL.rumpPale;
            return PAL.slateMid;
          }
          return shadePigeonBody(x, y, z, v);
        });
      }
    );
  }

  // 2. HEAD: Slate-blue head, white waxy cere, dark upper beak (`oralSculpt.upper`), amber-orange eyes
  const headPlug = loftSocketPlug(PIGEON_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 31, 15],
    [evenLo(-11), evenLo(22), evenLo(Math.min(8, headPlug.from))],
    [11, 40, 34],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.slateDeep);
      // Solid cranial throat housing behind jaw hinge (zero throat tear)
      fillEllipsoid(point, 0, 31, 13, 9.2, 7.8, 6.8, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      loft(PIGEON_SECTIONS, 15, 32, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 31) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadePigeonHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Warm amber-orange homing pigeon eyes with dark pupil & crisp glint
      for (const s of [-1, 1]) {
        point(s * 6, 33, 20, PAL.eyeOrange);
        point(s * 6, 34, 20, PAL.eyePupil);
        point(s * 6, 34, 21, PAL.eyeGlint);
      }
    }
  );

  // 3. JAW: Independent hinged lower beak (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(22), evenLo(10)],
    [9, 34, 33],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(PIGEON_SECTIONS, jawHinge[2], 31, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. MANDATORY 4-SEGMENT ARTICULATED WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Slate-grey coverts with twin crisp dark rock-dove wing bars & dark charcoal primaries.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 9;
    const x1 = s * 17;
    const x2 = s * 25;
    const x3 = s * 33;
    const x4 = s * 40;

    // Segment 1: wing shoulder
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 21, 3],
      [evenLo(Math.min(x0, x1) - 3), evenLo(16), evenLo(-6)],
      [Math.max(x0, x1) + 3, 25, 9],
      ({ point, rod }) => {
        rod(
          [
            [x0, 21, 3, 2.7],
            [x1, 21, 1, 2.4],
          ],
          PAL.slateMid
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -3; z <= 5; z++) {
            point(x, 20, z, PAL.slateLight);
            point(x, 21, z, z === -2 ? PAL.wingBarDark : PAL.slateMid);
          }
        }
      }
    );

    // Segment 2: wing inner (displays the iconic twin dark rock-dove wing bars!)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 21, 1],
      [evenLo(Math.min(x1, x2) - 3), evenLo(16), evenLo(-10)],
      [Math.max(x1, x2) + 3, 25, 7],
      ({ point, rod }) => {
        rod(
          [
            [x1, 21, 1, 2.2],
            [x2, 21, 0, 2.0],
          ],
          PAL.slateMid
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -7; z <= 4; z++) {
            let col = PAL.slateLight;
            if (z === -1 || z === -4) col = PAL.wingBarDark;
            else if (z <= -6) col = PAL.flightDark;
            else if (z >= 1) col = PAL.slateMid;
            point(x, 20, z, PAL.slateMid);
            point(x, 21, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (outer wing bar extension & dark secondary feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 21, 0],
      [evenLo(Math.min(x2, x3) - 3), evenLo(16), evenLo(-11)],
      [Math.max(x2, x3) + 3, 25, 5],
      ({ point, rod }) => {
        rod(
          [
            [x2, 21, 0, 1.9],
            [x3, 21, -2, 1.6],
          ],
          PAL.flightDark
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const zMin = Math.round(-8 + t * 2);
          for (let z = zMin; z <= 2; z++) {
            const col = z === -2 ? PAL.wingBarDark : z <= -4 ? PAL.flightDark : PAL.slateMid;
            point(x, 20, z, PAL.slateDeep);
            point(x, 21, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering dark charcoal primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 21, -2],
      [evenLo(Math.min(x3, x4) - 2), evenLo(17), evenLo(-9)],
      [Math.max(x3, x4) + 2, 24, 3],
      ({ point, rod }) => {
        rod(
          [
            [x3, 21, -2, 1.4],
            [x4, 21, -4, 0.95],
          ],
          PAL.flightDark
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-6 + t * 3);
          for (let z = zMin; z <= 0; z++) {
            point(x, 20, z, PAL.flightDark);
            point(x, 21, z, z === 0 ? PAL.wingBarDark : PAL.flightDark);
          }
        }
      }
    );
  }

  // 5. BIPEDAL CORAL-PINK 3-TOED FEET & TINY BRASS/LEATHER SCROLL TUBE STRAPPED TO RIGHT LEG
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;
    const hasScrollTube = side === 'R';

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 12, -2],
      [evenLo(lx - 3), evenLo(7), evenLo(-6)],
      [lx + 3, 15, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 13, -2, 2.2],
            [lx, 8, -3, 1.5],
          ],
          (x, y) => (y >= 10 ? PAL.slateLight : PAL.footPink)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -3],
      [evenLo(lx - 4), evenLo(3), evenLo(-7)],
      [lx + (hasScrollTube ? 6 : 3), 10, 3],
      ({ point, rod }) => {
        rod(
          [
            [lx, 8, -3, 1.4],
            [lx, 4, -1, 1.35],
          ],
          PAL.footPink
        );

        // Signature tiny brass & leather carrier scroll tube strapped to right tarsus
        if (hasScrollTube) {
          // Dark saddle-leather cuff encircling the right lower leg
          for (let dx = -1; dx <= 2; dx++) {
            for (let dz = -3; dz <= 0; dz++) {
              point(lx + dx, 6, dz, PAL.leatherBrown);
              point(lx + dx, 7, dz, PAL.leatherDark);
            }
          }
          // Mini vertical brass scroll cylinder mounted on outer right side (x = lx + 2..4)
          for (let y = 5; y <= 9; y++) {
            for (let dx = 2; dx <= 4; dx++) {
              for (let dz = -2; dz <= 0; dz++) {
                let col = PAL.brassGold;
                if (y === 9) col = dx === 3 && dz === -1 ? PAL.waxRed : PAL.parchment;
                else if (y === 5 || y === 8) col = PAL.brassBright;
                else if (y === 6 || y === 7) col = dx === 2 ? PAL.leatherBrown : PAL.brassGold;
                point(lx + dx, y, dz, col);
              }
            }
          }
        }
      }
    );

    // 3-toed coral-pink pigeon foot (3 forward toes + rear hallux) flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -1, 1.35],
            [lx, 1, -1, 1.35],
          ],
          PAL.footShadow
        );
        // Center forward toe & rear hallux
        for (let z = -4; z <= 4; z++) {
          const c = z === -4 || z === 4 ? PAL.clawDark : PAL.footPink;
          point(lx, 0, z, c);
          point(lx, 1, z, z === -4 || z === 4 ? PAL.clawDark : PAL.footBright);
        }
        // Left & right splayed forward toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const tz = -1 + i;
            const c = i === 3 ? PAL.clawDark : PAL.footPink;
            point(tx, 0, tz, c);
            point(tx, 1, tz, i === 3 ? PAL.clawDark : PAL.footBright);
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
    name: '信鸽',
    nameEn: 'Homing Carrier Pigeon',
    lore: '城镇邮驿与商队广泛饲养的蓝灰信鸽，颈羽带金属翠紫微光，双翅具清晰黑斑，右脚系着轻巧皮带与迷你黄铜卷轴信筒，认路归巢从不迷失。',
    icon: `icon_${ASSET_ID}`,
    polityId: 'kingdom_greyharbor_south',
    tags: ['pet', 'companion', 'pigeon', 'carrier', 'avian', 'messenger'],
    sizeTier: 'tiny_critter',
    bodySizeM: 0.44,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: PIGEON_MOTION_PROFILE,
        availableActions: PIGEON_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '信鸽',
  nameEn: 'Homing Carrier Pigeon',
  category: 'pets',
  subCategory: 'avian_messenger_companion',
  baseClass: 'TameablePetArchetypeBase',
  polityId: 'kingdom_greyharbor_south',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['pet', 'companion', 'pigeon', 'carrier', 'avian', 'messenger']),
  motionProfile: PIGEON_MOTION_PROFILE,
  availableActions: PIGEON_AVAILABLE_ACTIONS,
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
