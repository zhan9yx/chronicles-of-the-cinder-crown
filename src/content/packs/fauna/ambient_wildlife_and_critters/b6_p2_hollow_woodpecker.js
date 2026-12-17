/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_hollow_woodpecker.js
 * S5_PHASE2 Wave P2F20 Seat neon04:
 * `c10_amb_hollow_woodpecker` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 树洞啄木鸟 / Tree-Hollow Spotted Woodpecker.
 *
 * Creature V3.2 upgrades:
 * - Unified axial body loft (`axialProfile` + `sculptor` + `loftSocketPlug`) from stiff pointed
 *   prop tail (`tail_0`) through upright pied body, shock-absorbing neck (`neck_0`), and
 *   crisp black-and-white striped head (`head`).
 * - Vivid crimson crown crest (`crest_0`) and strong straight chisel-like drumming beak
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with crisp
 *   pied black-and-white barred flight feathers.
 * - Gripping zygodactyl toes (2 forward, 2 backward on `foot_L`, `foot_R`) strictly flush at
 *   `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`) and bipedal
 *   `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` drumming anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'c10_amb_hollow_woodpecker';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE_M = 0.0068; // 6.8mm per voxel (~0.30m tall woodland woodpecker)

const evenLo = (v) => Math.floor(v / 2) * 2;

/* ============================================================================
 * 1. Pied Woodpecker Palette (Jet Black, Snow White, Crimson Crest, Slate Bill)
 * ========================================================================== */

const PAL = Object.freeze({
  blackJet: paint('feather', 0x1f222a),
  blackSlate: paint('feather', 0x2e333e),
  blackSheen: paint('feather', 0x3d4452),
  whiteSnow: paint('feather', 0xf4f2eb),
  whiteWarm: paint('feather', 0xe5e1d4),
  whiteShade: paint('feather', 0xc9c5b7),
  underCore: paint('feather', 0xd6d2c5),
  crimsonBright: paint('feather', 0xdc2626),
  crimsonDeep: paint('feather', 0xa61c22),
  crimsonTip: paint('feather', 0xef4444),
  beakDark: paint('ashlar', 0x2b313c),
  beakMid: paint('ashlar', 0x454f5e),
  beakTip: paint('ashlar', 0x181c24),
  eyeDark: 0x101216,
  eyeGlint: 0xfbf9f2,
  eyeRing: 0xd9d5c8,
  throat: 0x4a1f26,
  gum: 0x8f4a55,
  palate: 0xa45c67,
  tongue: 0xc66e7b,
  footSlate: paint('scale', 0x4d535e),
  footLight: paint('scale', 0x676f7d),
  clawDark: paint('ashlar', 0x1d2026),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Bipedal Contact Fit & Action Contracts
 * ========================================================================== */

export const WOODPECKER_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 3.45,
  sway: 0.036,
  lateral: 0.008,
  counter: 0.035,
  wingLag: 0.44,
  wingAsymmetry: 0.06,
  glideRatio: 0.24,
  tailLag: 0.42,
  crestLag: 0.16,
  breathHz: 1.05,
  breath: 0.015,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
});

export const WOODPECKER_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const WOODPECKER_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.68, 0.68], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.52, 0.62], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  crest_0: jointLimits('crest_0', false, { rx: [-0.42, 0.38], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
});

// Continuous upright woodpecker axial profile [z, centreY, rx, ry] from stiff pointed prop tail (-26) to straight chisel beak (+32)
const WOODPECKER_SECTIONS = axialProfile([
  [-26, 7.2, 1.1, 0.85],
  [-21, 9.6, 2.2, 1.25],
  [-16, 12.2, 3.2, 1.85],
  [-11, 14.8, 4.8, 4.2],
  [-6, 17.6, 6.4, 5.8],
  [0, 20.8, 7.0, 6.6],
  [6, 24.4, 6.4, 6.0],
  [10, 28.4, 4.8, 4.6],
  [14, 33.4, 5.2, 5.0],
  [18, 35.6, 5.5, 5.2],
  [21, 35.5, 4.6, 4.4],
  [24, 35.2, 3.2, 3.4],
  [28, 35.0, 2.2, 2.5],
  [31, 35.0, 1.4, 1.6],
  [32, 35.0, 1.0, 1.1],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const WOODPECKER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.012]),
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

/* ============================================================================
 * 3. Pied Plumage & Facial Pattern Shaders
 * ========================================================================== */

function shadeWoodpeckerBody(x, y, z, v) {
  const ax = Math.abs(x);
  // Crimson undertail coverts at lower rump
  if (z <= -8 && v < -0.25) return PAL.crimsonBright;
  // Crisp white breast & belly
  if (v < -0.05) {
    return (Math.abs(x + y) % 5 === 0) ? PAL.whiteWarm : PAL.whiteSnow;
  }
  // White scapular shoulder patches on upper back
  if (ax >= 3 && ax <= 6 && z >= -4 && z <= 4 && v >= 0.25) {
    return PAL.whiteSnow;
  }
  // Jet-black back & nape mantle with subtle feather sheen
  if (v >= 0.18) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.blackSlate : PAL.blackJet;
  }
  // Crisp pied transition along flank
  return ax >= 5 && z >= -2 && z <= 7 ? PAL.whiteShade : PAL.blackJet;
}

function shadeWoodpeckerHead(x, y, z) {
  // Straight dark slate chisel bill from z >= 22
  if (z >= 22) {
    if (z >= 29) return PAL.beakTip;
    if (y >= 36 || Math.abs(x) <= 1) return PAL.beakMid;
    return PAL.beakDark;
  }
  const ax = Math.abs(x);
  // Vivid crimson crown & nape cap
  if (y >= 39 && z <= 19 && ax <= 4) {
    return z <= 15 ? PAL.crimsonBright : PAL.crimsonDeep;
  }
  // Jet-black forehead & lores
  if (y >= 38 && z > 19) return PAL.blackJet;
  // Crisp white cheek patch framed by black eye-stripe and black malar stripe
  if (ax >= 3 && y >= 33 && y <= 38 && z >= 13 && z <= 21) {
    if (y === 37 && z >= 15 && z <= 21) return PAL.blackJet; // eye stripe
    if (y === 33 && z >= 15 && z <= 21) return PAL.blackJet; // malar moustache stripe
    return PAL.whiteSnow;
  }
  // Crisp white chin & throat
  if (y <= 33 && z >= 14) return PAL.whiteSnow;
  // Jet-black hindneck & crown sides
  if (z <= 16) return PAL.blackJet;
  return PAL.whiteWarm;
}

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

/* ============================================================================
 * 4. Metadata, Bounds, Colliders, Budget & Icon Recipe
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.22, y: 0.0, z: -0.19 }),
  max: Object.freeze({ x: 0.22, y: 0.34, z: 0.25 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'woodpecker_body',
    center: Object.freeze({ x: 0, y: 0.16, z: 0.02 }),
    radius: 0.08,
    height: 0.28,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 48000,
  maxTriangles: 28000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#1f222a', '#f4f2eb', '#dc2626', '#2b313c']),
  silhouette: 'avian_woodpecker_perched',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'forest_and_meadow',
  polityId: 'concord_emerald_bough',
  sizeTier: 'tiny_critter',
  bodySizeM: 0.26,
  rigCategory: 'avian',
  habitatMedium: 'arboreal_avian',
  dietType: 'insectivore',
  familyId: 'fam_c10_canopy_picid',
  biomeTags: Object.freeze(['temperate_forest', 'old_growth_woodland']),
  climateTags: Object.freeze(['temperate', 'cool']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 34, 14];
  const mouth = oralSculpt(WOODPECKER_SECTIONS, {
    hinge: jawHinge,
    lip: () => 35,
    tip: 31,
    baleen: false,
    skin: shadeWoodpeckerHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: WOODPECKER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? WOODPECKER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? WOODPECKER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? WOODPECKER_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isDrum = clip === 'attack' || clip === 'attack_bite' || clip === 'special';

      // 4-segment wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly
          ? Math.sin(t * 11.5)
          : isGlide
            ? 0.08 * Math.sin(t * 2.0)
            : 0.03 * Math.sin(t * 2.5);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.62 * beat : isGlide ? 0.14 : -0.14 + 0.04 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.5 * Math.sin(t * 11.5 - 0.44) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.44 * Math.sin(t * 11.5 - 0.88) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.36 * Math.sin(t * 11.5 - 1.32) : 0);
        }
      }

      // Vivid crimson crest bristle & rapid woodpecker drumming cadence
      if (n.name === 'crest_0') {
        n.rotation.x = isDrum
          ? -0.26 + 0.12 * Math.sin(t * 14.0)
          : -0.05 + 0.06 * Math.sin(t * 2.4);
      }
      if (n.name === 'head' && isDrum) {
        n.rotation.x += 0.22 * Math.sin(t * 18.0);
      }
      if (n.name === 'neck_0' && isDrum) {
        n.rotation.x += 0.16 * Math.sin(t * 18.0 - 0.3);
      }
      if (n.name === 'tail_0') {
        // Stiff tail prop braces downward during perch/drumming and levels out in flight
        n.rotation.x = isFly || isGlide ? 0.18 : -0.08 + 0.03 * Math.sin(t * 2.2);
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_0 <- pelvis -> torso -> neck_0
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -6, from: -11, to: -2, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -11, from: -26, to: -11, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -2, from: -2, to: 8, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 8, from: 8, to: 15, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(WOODPECKER_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 2);
    const zHi = Math.max(to, plug ? plug.to : to) + 2;
    const [py] = WOODPECKER_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-11), evenLo(4), zLo],
      [11, 40, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = WOODPECKER_SECTIONS(pivot);
          const hubR = Math.max(1.8, Math.min(w, h) - 0.7);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-26, Math.min(32, pivot + dir * 3));
          const [pCy] = WOODPECKER_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(WOODPECKER_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Stiff pointed black prop tail with white-barred outer rectrices
            const ax = Math.abs(x);
            if (ax >= 2 && Math.abs(Math.round(z)) % 3 === 0) return PAL.whiteSnow;
            return ax <= 1 ? PAL.blackJet : PAL.blackSlate;
          }
          return shadeWoodpeckerBody(x, y, z, v);
        });
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD & STRAIGHT CHISEL DRUMMING BEAK (`oralSculpt.upper`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(WOODPECKER_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 35, 15],
    [evenLo(-10), evenLo(26), evenLo(Math.min(8, headPlug.from))],
    [10, 44, 36],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.whiteWarm);
      // Solid cranial throat housing behind jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 35, 13, 8.6, 7.6, 6.4, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(WOODPECKER_SECTIONS, 15, 32, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 31) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeWoodpeckerHead(x, y, z);
      });

      // Straight sharp chisel drumming beak tip (z = 32..34, y = 35)
      point(0, 35, 32, PAL.beakDark);
      point(0, 36, 32, PAL.beakMid);
      point(0, 35, 33, PAL.beakTip);
      point(0, 35, 34, PAL.beakTip);

      mouth.dentition({ point }, true);

      // Alert dark eyes with subtle pale eye-ring & bright specular glint
      for (const s of [-1, 1]) {
        point(s * 5, 37, 19, PAL.eyeDark);
        point(s * 5, 38, 19, PAL.eyeGlint);
        point(s * 5, 37, 20, PAL.eyeDark);
        point(s * 5, 36, 19, PAL.eyeRing);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Independent hinged straight lower chisel mandible (`oralSculpt.lower`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-8), evenLo(26), evenLo(10)],
    [8, 38, 34],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(WOODPECKER_SECTIONS, jawHinge[2], 31, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. CREST: Vivid crimson woodland woodpecker crown crest (`crest_0`)
  // --------------------------------------------------------------------------
  part(
    'crest_0',
    'head',
    [0, 40, 16],
    [evenLo(-6), evenLo(38), evenLo(4)],
    [6, 48, 22],
    ({ rod }) => {
      const plumes = [
        { ox: 0, lift: 5.0, back: 10.0, r0: 1.5, r1: 0.7 },
        { ox: -1.6, lift: 3.8, back: 8.5, r0: 1.2, r1: 0.6 },
        { ox: 1.6, lift: 3.8, back: 8.5, r0: 1.2, r1: 0.6 },
      ];
      for (const pl of plumes) {
        rod(
          [
            [pl.ox, 40.0, 16.5, pl.r0],
            [pl.ox * 0.85, 40.0 + pl.lift * 0.65, 16.5 - pl.back * 0.5, pl.r0 * 0.85],
            [pl.ox * 0.55, 40.0 + pl.lift, 16.5 - pl.back, pl.r1],
          ],
          (x, y, z) => {
            if (z <= 9) return PAL.crimsonTip;
            if (y >= 42) return PAL.crimsonBright;
            return PAL.crimsonDeep;
          }
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 5. MANDATORY 4-SEGMENT FOLDED WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  //    Crisp pied black-and-white barred woodland woodpecker wings
  // --------------------------------------------------------------------------
  const shadeWingBar = (x, y, z, segIdx) => {
    const ax = Math.abs(x);
    const barBand = (Math.floor(ax / 2) + Math.floor((z + 12) / 3)) % 2 === 0;
    if (segIdx === 0) {
      // Bold white scapular/covert bar near shoulder
      return z >= -1 && z <= 3 && ax >= 7 && ax <= 11 ? PAL.whiteSnow : PAL.blackJet;
    }
    if (segIdx === 3) {
      // Crisp black primary tips with white outer spotting
      return barBand && z <= 1 && ax <= 27 ? PAL.whiteSnow : PAL.blackJet;
    }
    return barBand && z <= 2 ? PAL.whiteSnow : y >= 22 ? PAL.blackJet : PAL.blackSlate;
  };

  const WING_SEGS = [
    { name: 'shoulder', x0: 6, x1: 12, y0: 22.5, y1: 23.0, z0: 2.0, z1: 1.5, chord: 8.5, thick: 2.2 },
    { name: 'inner', x0: 12, x1: 18, y0: 23.0, y1: 22.5, z0: 1.5, z1: 0.5, chord: 8.0, thick: 1.9 },
    { name: 'wrist', x0: 18, x1: 24, y0: 22.5, y1: 21.8, z0: 0.5, z1: -0.5, chord: 7.0, thick: 1.6 },
    { name: 'tip', x0: 24, x1: 30, y0: 21.8, y1: 20.8, z0: -0.5, z1: -2.0, chord: 5.5, thick: 1.25 },
  ];

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    let parentName = 'torso';

    for (let idx = 0; idx < WING_SEGS.length; idx++) {
      const seg = WING_SEGS[idx];
      const partName = `wing_${side}_${seg.name}`;
      const px = s * seg.x0;
      const py = Math.round(seg.y0);
      const pz = Math.round(seg.z0);

      const minX = evenLo(Math.min(s * seg.x0, s * seg.x1) - 3);
      const maxX = Math.max(s * seg.x0, s * seg.x1) + 3;
      const minY = evenLo(Math.min(seg.y0, seg.y1) - 4);
      const maxY = Math.ceil(Math.max(seg.y0, seg.y1) + 4);
      const minZ = evenLo(Math.min(seg.z0, seg.z1) - seg.chord - 2);
      const maxZ = Math.ceil(Math.max(seg.z0, seg.z1) + 4);

      part(partName, parentName, [px, py, pz], [minX, minY, minZ], [maxX, maxY, maxZ], ({ rod }) => {
        // Leading-edge wing spar & joint socket overlap
        rod(
          [
            [s * (seg.x0 - 1.2), seg.y0, seg.z0 + 1.0, seg.thick],
            [s * ((seg.x0 + seg.x1) * 0.5), (seg.y0 + seg.y1) * 0.5, (seg.z0 + seg.z1) * 0.5 + 0.8, seg.thick * 0.92],
            [s * (seg.x1 + (idx < 3 ? 1.0 : 0.0)), seg.y1, seg.z1 + 0.4, seg.thick * 0.78],
          ],
          (x, y, z) => shadeWingBar(x, y, z, idx)
        );

        // Layered pied barred secondary/primary flight feather vane sweeping rearward
        const steps = 6;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const fx = s * (seg.x0 + (seg.x1 - seg.x0) * u);
          const fy = seg.y0 + (seg.y1 - seg.y0) * u;
          const fz = seg.z0 + (seg.z1 - seg.z0) * u;
          const localChord = seg.chord * (1.0 - (idx === 3 ? u * 0.55 : u * 0.12));
          const vaneThick = Math.max(0.85, seg.thick * 0.65);

          rod(
            [
              [fx, fy, fz + 0.5, vaneThick],
              [fx, fy - 0.3, fz - localChord * 0.5, vaneThick * 0.85],
              [fx, fy - 0.7, fz - localChord, Math.max(0.7, vaneThick * 0.65)],
            ],
            (x, y, z) => shadeWingBar(x, y, z, idx)
          );
        }
      });

      parentName = partName;
    }
  }

  // --------------------------------------------------------------------------
  // 6. BIPEDAL CLIMBING LEGS & GRIPPING ZYGODACTYL TOES (2 fwd, 2 rear at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 14, -2],
      [evenLo(lx - 4), evenLo(7), evenLo(-7)],
      [lx + 4, 17, 3],
      ({ rod }) => {
        rod(
          [
            [lx, 14.5, -2.0, 2.3],
            [lx, 8.0, -3.0, 1.5],
          ],
          (x, y) => (y >= 10 ? PAL.whiteWarm : PAL.footSlate)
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
            [lx, 8.0, -3.0, 1.45],
            [lx, 4.0, -1.0, 1.35],
          ],
          PAL.footSlate
        );
      }
    );

    // Gripping zygodactyl woodpecker foot (2 splayed forward toes + 2 splayed rear toes) at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4.0, -1.0, 1.35],
            [lx, 1.0, -1.0, 1.35],
          ],
          PAL.footSlate
        );
        // Central foot pad grounded flush at y = 0..1
        for (let dx = -1; dx <= 1; dx++) {
          point(lx + dx, 0, -1, PAL.footSlate);
          point(lx + dx, 1, -1, PAL.footLight);
        }
        // True zygodactyl X-grip: 2 forward toes + 2 rear climbing toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const col = i === 3 ? PAL.clawDark : PAL.footSlate;
            const hiCol = i === 3 ? PAL.clawDark : PAL.footLight;
            point(tx, 0, -1 + i, col);
            point(tx, 1, -1 + i, hiCol);
            point(tx, 0, -1 - i, col);
            point(tx, 1, -1 - i, hiCol);
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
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

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '树洞啄木鸟',
    nameEn: 'Tree-Hollow Spotted Woodpecker',
    lore: '尾羽撑住粗糙树皮攀附老树干的森林益鸟，顶冠鲜红醒目，白昼笃笃叩击枯木凿出天牛幼虫为食。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'c10_ambient_wildlife',
      'forest_meadow',
      'woodpecker',
      'avian',
      'arboreal',
    ],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: WOODPECKER_MOTION_PROFILE,
        availableActions: WOODPECKER_AVAILABLE_ACTIONS,
        motionFit: WOODPECKER_MOTION_FIT,
        ...opts,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '树洞啄木鸟',
  nameEn: 'Tree-Hollow Spotted Woodpecker',
  lore: '尾羽撑住粗糙树皮攀附老树干的森林益鸟，顶冠鲜红醒目，白昼笃笃叩击枯木凿出天牛幼虫为食。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'woodpecker',
    'avian',
    'arboreal',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  motionProfile: WOODPECKER_MOTION_PROFILE,
  motionFit: WOODPECKER_MOTION_FIT,
  availableActions: WOODPECKER_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
