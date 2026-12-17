/**
 * @file src/content/packs/fauna/b6_p2_tree_sparrow.js
 * S5_PHASE2 | Wave P2F10 | Seat neon04
 *
 * Asset: `c2_fauna_tree_sparrow`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 树麻雀 / Tree Sparrow
 *
 * V3.2 Woodland Songbird Craft & Rig Highlights:
 * - Agile Eurasian Tree Sparrow lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   deep chestnut-brown crown and nape, snow-white cheeks with signature jet-black ear spots
 *   and black throat bib, warm tawny streaked mantle, soft buff-cream belly, notched forked tail
 *   (`tail_0`), and stout conical seed-eating bill (`oralSculpt`, `oral: mouth.meta`) with `jaw`.
 * - Strict 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   with warm chestnut coverts, crisp pale wing-bars, and dark sepia primary pinions.
 * - Slender perching legs and 4-toe gripping claws (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`)
 *   resting flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`)
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` beak anchor).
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

export const ASSET_ID = 'c2_fauna_tree_sparrow';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Eurasian Tree Sparrow palette (never 0)
const PAL = Object.freeze({
  // Deep chestnut-brown crown & nape
  crownDark: 0x5c2618,
  crownMid: 0x7a3420,
  crownWarm: 0x94452b,
  // Snow-white cheeks & collar sides
  cheekWhite: 0xf4f1e8,
  cheekCream: 0xe6e0d2,
  // Signature jet-black ear patch, lores & throat bib
  spotBlack: 0x18181c,
  bibCharcoal: 0x26262c,
  // Warm tawny-brown streaked mantle & back
  backWarm: 0x9e6e44,
  backBuff: 0xb8895a,
  backStreak: 0x3b271a,
  rumpTawny: 0x8d633e,
  // Soft buff-grey breast & pale cream belly
  breastBuff: 0xd4cbbd,
  bellyCream: 0xe8e2d5,
  flankWarm: 0xc2b39c,
  underCore: 0x6e5c4d,
  // Wings: chestnut coverts, pale wing-bars, dark sepia flight feathers
  wingCovert: 0x804328,
  wingBar: 0xf2ede0,
  flightDark: 0x362b24,
  flightEdge: 0x7d5d3f,
  // Notched sepia-brown tail feathers
  tailDark: 0x3d3026,
  tailMid: 0x5c4738,
  tailEdge: 0x856a52,
  // Conical seed-eating bill
  beakDark: 0x2a282c,
  beakMid: 0x454147,
  beakBase: 0x635b52,
  // Glossy dark eyes & glint
  eyeDark: 0x151314,
  eyeGlint: 0xe8eef5,
  // Slender pinkish-tan perching legs & claws
  legTan: 0xb58668,
  legShadow: 0x8f664d,
  clawDark: 0x3b302a,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0xb55d62,
  tongue: 0xd97a7e,
});

function shadeSparrowHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);

  // Conical dark horn-slate seed-eating bill (z >= 23)
  if (z >= 23) {
    if (z >= 27) return PAL.beakDark;
    if (y >= 27) return PAL.beakDark;
    return z <= 24 ? PAL.beakBase : PAL.beakMid;
  }

  // Deep chestnut-brown crown & nape (upper cap y >= 30, or rear crown y >= 28 && z <= 14)
  if (y >= 30 || (y >= 28 && z <= 14)) {
    if (n > 0.65) return PAL.crownWarm;
    return n > 0.3 ? PAL.crownMid : PAL.crownDark;
  }

  // Signature black throat bib on front-under chin (z >= 14, y <= 24, |x| <= 4)
  if (z >= 14 && y <= 24 && ax <= 4) {
    return n > 0.72 ? PAL.bibCharcoal : PAL.spotBlack;
  }

  // Black lore line between eye and beak base
  if (z >= 20 && z <= 22 && y >= 27 && y <= 29 && ax >= 3) {
    return PAL.spotBlack;
  }

  // Signature jet-black ear spot centered on snow-white cheek
  if (ax >= 5 && y >= 25 && y <= 28 && z >= 15 && z <= 18) {
    return PAL.spotBlack;
  }

  // Snow-white cheeks & neck sides
  if (y >= 23 && y <= 29) {
    return n > 0.25 ? PAL.cheekWhite : PAL.cheekCream;
  }

  return PAL.cheekCream;
}

function shadeSparrowBody(x, y, z, v = 0) {
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);

  // Upper throat bib extending onto upper chest
  if (z >= 8 && y >= 20 && ax <= 3 && v < 0.2) {
    return PAL.spotBlack;
  }

  // White collar sides on upper neck/shoulder
  if (z >= 9 && y >= 21 && ax >= 4 && v < 0.35) {
    return PAL.cheekWhite;
  }

  // Warm tawny-brown mantle with dark longitudinal streaks across back
  if (v > 0.22) {
    if (z <= -10) {
      return n > 0.45 ? PAL.rumpTawny : PAL.backWarm;
    }
    // Crisp longitudinal dark streaks along dorsal plumage
    if (z >= -8 && z <= 7 && (ax === 2 || ax === 5 || (ax === 0 && (z & 3) !== 0))) {
      return PAL.backStreak;
    }
    return n > 0.5 ? PAL.backBuff : PAL.backWarm;
  }

  // Soft warm flanks & pale cream belly
  if (v < -0.35) return PAL.bellyCream;
  if (ax >= 6) return n > 0.45 ? PAL.flankWarm : PAL.breastBuff;
  return n > 0.35 ? PAL.breastBuff : PAL.bellyCream;
}

export const SPARROW_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 3.1,
  sway: 0.06,
  lateral: 0.045,
  counter: 0.04,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.85,
  breath: 0.014,
  curiosity: 0.55,
  windup: 0.22,
  strike: 0.1,
  recovery: 0.26,
});

export const SPARROW_AVAILABLE_ACTIONS = Object.freeze([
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

export const SPARROW_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.5, 0.6], ry: [-0.75, 0.75], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.5], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.95, 1.15] }),
});

// Continuous plump songbird axial profile [z, centreY, rx, ry] from notched tail (-24) to conical bill (+29)
const SPARROW_SECTIONS = axialProfile([
  [-24, 18.0, 3.2, 2.0],
  [-15, 15.5, 6.2, 5.4],
  [-6, 15.0, 9.4, 8.4],
  [4, 17.0, 9.8, 9.0],
  [11, 23.0, 7.4, 7.2],
  [16, 27.5, 7.6, 7.4],
  [22, 27.2, 6.2, 6.2],
  [27, 26.8, 4.8, 4.8],
  [31, 26.4, 3.0, 2.8],
]);

// Bipedal avian motionFit (MotionFit supports bipedal L/R leg contacts via 'humanoid' + beak anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SPARROW_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.11]),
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
  const jawHinge = [0, 26, 13];
  const mouth = oralSculpt(SPARROW_SECTIONS, {
    hinge: jawHinge,
    lip: () => 27,
    tip: 30,
    baleen: false,
    skin: shadeSparrowHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SPARROW_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SPARROW_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SPARROW_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SPARROW_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isHop = clip === 'hop' || clip === 'walk' || clip === 'run';
      const isChirp = clip === 'chirp' || clip === 'special';

      // Agile 4-segment wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly ? Math.sin(t * 14.0) : isGlide ? 0.08 * Math.sin(t * 2.5) : 0.04 * Math.sin(t * 3.5);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.62 * beat : isGlide ? 0.14 : -0.14 + 0.05 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.5 * Math.sin(t * 14.0 - 0.42) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.44 * Math.sin(t * 14.0 - 0.84) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.38 * Math.sin(t * 14.0 - 1.26) : 0);
        }
      }

      // Light sparrow hop bounce & tail flick
      if (isHop && n.name === 'pelvis') {
        const bounce = Math.abs(Math.sin(t * 7.5));
        n.position.y += bounce * 0.025;
        n.rotation.x += 0.08 * Math.sin(t * 7.5);
      }
      if (n.name === 'tail_0') {
        n.rotation.x = isChirp
          ? 0.16 * Math.sin(t * 10.0)
          : isHop
            ? 0.12 * Math.sin(t * 7.5)
            : 0.05 * Math.sin(t * 2.4);
      }

      // Expressive songbird chirp beak & head tilt
      if (isChirp && n.name === 'jaw') {
        n.rotation.x = 0.26 * Math.max(0, Math.sin(t * 14.0));
      }
      if (isChirp && n.name === 'head') {
        n.rotation.z = 0.14 * Math.sin(t * 4.5);
        n.rotation.x = -0.12 * Math.max(0, Math.sin(t * 14.0));
      }
    },
  });

  const part = sculptor(rigHandle);

  // 1. AXIAL SONGBIRD BODY: pelvis -> torso -> neck_0 + notched forked tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -15, to: -3, pivot: -9, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 11, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 11, to: 15, pivot: 11, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -24, to: -15, pivot: -15, bend: 0.45 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SPARROW_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = SPARROW_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-12), evenLo(5), zLo],
      [12, 34, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = SPARROW_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-24, Math.min(31, pivot + dir * 3));
          const [pCy] = SPARROW_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        if (isTail) {
          // Tapered sepia tail base with subtle notched forked tip (微凹剪尾羽)
          loft(SPARROW_SECTIONS, -20, -15, (x, y, z) => {
            if (Math.abs(x) >= 3) return PAL.tailEdge;
            return y >= 17 ? PAL.tailDark : PAL.tailMid;
          });
          // Twin slightly splayed outer rectrices creating the notched silhouette
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 1.4, 17.5, -18, 1.5],
                [s * 2.6, 18.6, -24, 1.1],
              ],
              (x) => (Math.abs(x) >= 3 ? PAL.tailEdge : PAL.tailDark)
            );
          }
          // Shorter center tail feathers leaving a shallow notch at z = -23..-24
          for (let z = -22; z <= -18; z++) {
            for (let x = -1; x <= 1; x++) {
              point(x, 17, z, PAL.tailMid);
              point(x, 18, z, PAL.tailDark);
            }
          }
          return;
        }

        loft(SPARROW_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) {
            if (y >= 26) return shadeSparrowHead(x, y, z);
            return shadeSparrowBody(x, y, z, v);
          }
          return shadeSparrowBody(x, y, z, v);
        });
      }
    );
  }

  // 2. HEAD: Chestnut crown, white cheeks, jet-black ear spot, black bib + conical upper beak (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(SPARROW_SECTIONS, 14, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 26, 14],
    [evenLo(-11), evenLo(19), evenLo(Math.min(9, headPlug.from))],
    [11, 36, 33],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.crownDark);
      // Solid cranial throat housing behind jaw hinge (zero throat tear)
      fillEllipsoid(point, 0, 27, 12, 9.4, 8.0, 6.8, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      loft(SPARROW_SECTIONS, 14, 31, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 30) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeSparrowHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Bright glossy black songbird eyes with crisp catchlight
      for (const s of [-1, 1]) {
        point(s * 6, 29, 19, PAL.eyeDark);
        point(s * 6, 30, 19, PAL.eyeDark);
        point(s * 6, 30, 20, PAL.eyeGlint);
      }
    }
  );

  // 3. JAW: Independent hinged lower conical seed-eating bill (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(19), evenLo(11)],
    [9, 30, 32],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(SPARROW_SECTIONS, jawHinge[2], 30, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. STRICT 4-SEGMENT AVIAN WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Warm chestnut coverts, crisp white/cream double wing-bars, dark sepia primaries.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 8;
    const x1 = s * 15;
    const x2 = s * 23;
    const x3 = s * 30;
    const x4 = s * 36;

    // Segment 1: wing shoulder (warm chestnut lesser coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 19, 3],
      [evenLo(Math.min(x0, x1) - 3), evenLo(14), evenLo(-5)],
      [Math.max(x0, x1) + 3, 23, 8],
      ({ point, rod }) => {
        rod(
          [
            [x0, 19, 3, 2.5],
            [x1, 19, 1, 2.2],
          ],
          PAL.wingCovert
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -2; z <= 5; z++) {
            const col = z === -2 ? PAL.wingBar : z <= 0 ? PAL.wingCovert : PAL.backWarm;
            point(x, 18, z, PAL.flightEdge);
            point(x, 19, z, col);
          }
        }
      }
    );

    // Segment 2: wing inner (displays crisp pale double wing-bars & warm streaked median coverts)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 19, 1],
      [evenLo(Math.min(x1, x2) - 3), evenLo(14), evenLo(-9)],
      [Math.max(x1, x2) + 3, 23, 6],
      ({ point, rod }) => {
        rod(
          [
            [x1, 19, 1, 2.0],
            [x2, 19, 0, 1.8],
          ],
          PAL.wingCovert
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -6; z <= 3; z++) {
            let col = PAL.flightDark;
            if (z === 1 || z === -2) col = PAL.wingBar;
            else if (z >= 2) col = PAL.wingCovert;
            else if (z >= -1) col = (x & 1) === 0 ? PAL.backStreak : PAL.flightEdge;
            point(x, 18, z, col);
            point(x, 19, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (outer pale wing-bar tip & secondary flight feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 19, 0],
      [evenLo(Math.min(x2, x3) - 3), evenLo(14), evenLo(-10)],
      [Math.max(x2, x3) + 3, 23, 5],
      ({ point, rod }) => {
        rod(
          [
            [x2, 19, 0, 1.7],
            [x3, 19, -2, 1.4],
          ],
          PAL.flightDark
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const zMin = Math.round(-7 + t * 2);
          for (let z = zMin; z <= 2; z++) {
            const col = z === 1 ? PAL.wingBar : z <= -3 ? PAL.flightDark : PAL.flightEdge;
            point(x, 18, z, col);
            point(x, 19, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (tapering dark sepia primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 19, -2],
      [evenLo(Math.min(x3, x4) - 2), evenLo(15), evenLo(-8)],
      [Math.max(x3, x4) + 2, 22, 3],
      ({ point, rod }) => {
        rod(
          [
            [x3, 19, -2, 1.3],
            [x4, 19, -4, 0.9],
          ],
          PAL.flightDark
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-5 + t * 2);
          for (let z = zMin; z <= 0; z++) {
            point(x, 18, z, PAL.flightDark);
            point(x, 19, z, z === 0 ? PAL.flightEdge : PAL.flightDark);
          }
        }
      }
    );
  }

  // 5. SLENDER PERCHING LEGS & CLAWS: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 10, -2],
      [evenLo(lx - 3), evenLo(5), evenLo(-6)],
      [lx + 3, 13, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 11, -2, 2.0],
            [lx, 7, -3, 1.3],
          ],
          (x, y) => (y >= 9 ? PAL.flankWarm : PAL.legTan)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 7, -3],
      [evenLo(lx - 3), evenLo(2), evenLo(-6)],
      [lx + 3, 9, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 7, -3, 1.2],
            [lx, 3, -1, 1.15],
          ],
          PAL.legTan
        );
      }
    );

    // 4-toe anisodactyl perching foot (3 forward toes + 1 rear hallux) flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 3, -1],
      [evenLo(lx - 4), 0, evenLo(-5)],
      [lx + 4, 5, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 3, -1, 1.15],
            [lx, 1, -1, 1.15],
          ],
          PAL.legShadow
        );
        // Center foot pad + rear hallux toe
        for (let z = -4; z <= 3; z++) {
          const c = z === -4 || z === 3 ? PAL.clawDark : PAL.legTan;
          point(lx, 0, z, c);
          point(lx, 1, z, c);
        }
        // Left & right splayed forward perching toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const tz = -1 + i;
            const c = i === 3 ? PAL.clawDark : PAL.legTan;
            point(tx, 0, tz, c);
            point(tx, 1, tz, c);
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
    name: '树麻雀',
    nameEn: 'Tree Sparrow',
    lore: '活跃于林缘灌丛与村落檐下的小巧鸣禽，深栗棕色头顶、雪白脸颊配标志性黑耳斑与黑喉兜，善用短圆锥喙啄食谷粒并轻盈跳跃振翅。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'sparrow', 'songbird', 'avian', 'woodland'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: SPARROW_MOTION_PROFILE,
        availableActions: SPARROW_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '树麻雀',
  nameEn: 'Tree Sparrow',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'sparrow', 'songbird', 'avian', 'woodland']),
  motionProfile: SPARROW_MOTION_PROFILE,
  availableActions: SPARROW_AVAILABLE_ACTIONS,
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
