/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_nightglow_gold_owl.js
 * S5_PHASE2 Wave P2F52 Seat neon04:
 * `c9_pet_nightglow_gold_owl` (packId: `pack_c9_rare_color_morph_companions`)
 * 夜光金林鸮 / Nightglow Golden Wood-Owl (Rare Starlight Avian Companion).
 *
 * Creature V3.2 upgrades:
 * - Compact starlit golden wood-owl lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a barred golden-indigo tail fan (`tail_0 -> tail_1`) through a
 *   plump cream-breasted torso (`pelvis -> torso`), owl neck (`neck_0`), and rounded tufted
 *   owl head (`head`).
 * - Heart-shaped cream facial disc rimmed in midnight indigo, swept upright golden-cobalt
 *   plumicorn ear tufts, luminous sapphire-gold eyes, and hooked owl beak via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`, `mouth.dentition`)
 *   with sealed cranial throat housing.
 * - Mandatory 4-segment folded avian wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`) with
 *   golden plumage, cobalt-blue barring, and starlight-emissive feather tips.
 * - Feathered owl legs and gripping talons (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wearing an engraved silver
 *   message-cylinder leg ring on the right tarsus, wired to `JointConstraints` (`jointLimits`)
 *   and `motionFit` (`preset: 'humanoid'`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'c9_pet_nightglow_gold_owl';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
const VOXEL_SIZE_M = 0.012; // 1.2cm per voxel (~0.72m tall, ~1.35m wingspan starlit wood-owl companion)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Golden Wood-Owl Plumage, Cobalt Barring, Starlight Tips & Silver Ring
 * ========================================================================== */

const PAL = Object.freeze({
  indigoDeep: 0x1e1b4b,
  cobaltDark: 0x312e81,
  cobaltSpot: 0x60a5fa,
  starCyan: 0x38bdf8,
  goldDeep: 0xd97706,
  goldBase: 0xf59e0b,
  goldLight: 0xfde68a,
  starGlow: 0xfef08a,
  bellyCream: 0xfef9c3,
  faceDiscCream: 0xfffbeb,
  underCore: 0x261a0e,
  beakDark: 0x1e293b,
  talonSlate: 0x334155,
  eyeSapphire: 0x0284c7,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  silverBand: 0xe2e8f0,
  silverEngrave: 0x94a3b8,
  scrollStrap: 0x78350f,
  parchmentScroll: 0xfef3c7,
  throat: 0x3f1d28,
  palate: 0x7d3b4d,
  gum: 0x9e4c60,
  tongue: 0xc2687e,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Avian Contact Fit & Action Contracts
 * ========================================================================== */

export const OWL_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.72,
  sway: 0.045,
  lateral: 0.028,
  counter: 0.048,
  tailLag: 0.36,
  crestLag: 0.22,
  breathHz: 0.56,
  breath: 0.012,
  curiosity: 0.48,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
});

export const OWL_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const OWL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.36], ry: [-0.65, 0.65], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.85, 0.85], rz: [-0.3, 0.3] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.3], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-1.1, 0.92] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-0.92, 1.1] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.88, 0.88] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.88, 0.88] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.3, 0.3], ry: [-0.38, 0.38], rz: [-0.8, 0.8] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.3, 0.3], ry: [-0.38, 0.38], rz: [-0.8, 0.8] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.7, 0.7] }),
});

// Upright plump golden wood-owl axial profile [z, centreY, rx, ry] from barred tail (-28) to beak (+28)
const OWL_SECTIONS = axialProfile([
  [-28, 17.5, 3.0, 1.8],
  [-20, 19.5, 5.2, 3.2],
  [-12, 23.0, 8.6, 7.6],
  [-4, 28.0, 11.4, 10.6],
  [4, 34.5, 11.0, 10.4],
  [9, 41.5, 9.4, 9.2],
  [12, 46.5, 9.8, 9.4],
  [18, 47.0, 9.2, 9.0],
  [23, 46.2, 6.8, 6.6],
  [28, 45.2, 4.0, 4.2],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const OWL_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.012]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.01, 0.22]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Golden Plumage, Cobalt-Blue Barring & Starlight Tip Shading
 * ========================================================================== */

function shadeOwlBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft cream-gold barred owl breast & belly with subtle cobalt flecks
  if (v < -0.18) {
    if (((y + 40) % 4 === 0) && ((Math.abs(x) + z) & 2) === 0) return PAL.goldDeep;
    if (n > 0.88) return PAL.cobaltSpot;
    return n > 0.45 ? PAL.bellyCream : PAL.goldLight;
  }
  // Golden-amber dorsal mantle barred with midnight indigo & starlight-cyan speckles
  if (v > 0.26) {
    if ((z + 40) % 5 === 0) return PAL.indigoDeep;
    if ((z + 40) % 5 === 1 && n > 0.65) return PAL.starCyan;
    if (n > 0.85) return PAL.starGlow;
    return n > 0.48 ? PAL.goldBase : PAL.goldDeep;
  }
  // Flank barred golden plumage
  if (((y + z) & 3) === 0) return PAL.cobaltDark;
  return n > 0.5 ? PAL.goldBase : PAL.goldLight;
}

function shadeOwlHead(x, y, z) {
  const n = hash3(x, y, z);
  // Short dark owl beak ahead of z >= 23
  if (z >= 23) return PAL.beakDark;
  // Golden-cobalt barred crown
  if (y >= 51) {
    if ((z & 3) === 0) return PAL.indigoDeep;
    return n > 0.55 ? PAL.goldBase : PAL.goldDeep;
  }
  return n > 0.5 ? PAL.goldBase : PAL.goldLight;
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
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 44, 11];
  const mouth = oralSculpt(OWL_SECTIONS, {
    hinge: jawHinge,
    lip: () => 45,
    tip: 28,
    baleen: false,
    skin: shadeOwlHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: OWL_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? OWL_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? OWL_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? OWL_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff';
      const isGlide = clip === 'fly_glide';
      const isAlert = clip === 'attack' || clip === 'roar' || clip === 'special';

      // Signature curious owl head-tilt & watchful swivel
      if (n.name === 'head' && !isFly) {
        n.rotation.z += 0.14 * Math.sin(t * 1.4);
      }

      // 4-segment folded owl wings
      if (n.name.startsWith('wing_')) {
        const isL = n.name.startsWith('wing_L_');
        const side = isL ? 1 : -1;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = isFly
            ? side * (0.12 + 0.54 * Math.sin(t * 7.6))
            : isGlide
              ? side * 0.08
              : isAlert
                ? side * (0.28 + 0.22 * Math.sin(t * 5.2))
                : side * (-0.44 + 0.04 * Math.sin(t * 1.8));
          n.rotation.y = isFly ? side * -0.1 : isGlide ? 0 : side * 0.28;
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = isFly
            ? side * (0.34 * Math.sin(t * 7.6 - 0.45))
            : isGlide
              ? side * -0.05
              : side * (0.3 + 0.04 * Math.sin(t * 1.8));
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = isFly
            ? side * (0.28 * Math.sin(t * 7.6 - 0.85))
            : isGlide
              ? side * -0.06
              : side * -0.36;
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = isFly
            ? side * (0.24 * Math.sin(t * 7.6 - 1.2))
            : isGlide
              ? side * 0.1
              : side * -0.2;
        }
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Plump Owl Pelvis, Torso, Neck & Barred Starlight Tail Fan
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -12, to: -2, pivot: -7, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 8, pivot: -2, bend: 0.24 },
    { name: 'neck_0', parent: 'torso', from: 8, to: 12, pivot: 8, bend: 0.34 },
    { name: 'tail_0', parent: 'pelvis', from: -20, to: -11, pivot: -12, bend: 0.34 },
    { name: 'tail_1', parent: 'tail_0', from: -28, to: -19, pivot: -20, bend: 0.32 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(OWL_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = OWL_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_1' ? 8 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = OWL_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = OWL_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_1' ? 9 : 4);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 5;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(OWL_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeOwlBody(x, y, z, v, u, depth)
        );

        // Barred golden-indigo tail fan with starlight-emissive feather tips on tail_1
        if (name === 'tail_1') {
          for (let i = 0; i <= 12; i++) {
            const t = i / 12;
            const z = Math.round(-21 - t * 12);
            const halfW = Math.round(4 + t * 7);
            const y = Math.round(19.0 - t * 3.0);
            for (let x = -halfW; x <= halfW; x++) {
              const isTip = i >= 10;
              const isBar = (i % 3 === 0) && !isTip;
              const col = isTip
                ? ((Math.abs(x) & 1) === 0 ? PAL.starGlow : PAL.starCyan)
                : isBar
                  ? PAL.indigoDeep
                  : PAL.goldBase;
              point(x, y, z, col);
              point(x, y - 1, z, PAL.goldDeep);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Heart-Shaped Facial Disc, Upright Ear Tufts, Luminous Eyes & Owl Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(OWL_SECTIONS, 12, -1, 0.34, 4);
  part(
    'head',
    'neck_0',
    [0, 47, 12],
    [evenLo(-13), evenLo(36), evenLo(4)],
    [13, 64, 31],
    ({ loft, point, rod }) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid cranial throat housing behind jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 44.5, 10.0, 9.6, 9.2, 7.6, (x, y, z) =>
        z <= jawHinge[2] + 1 ? PAL.throat : null
      );

      loft(OWL_SECTIONS, 12, 28, (x, y, z, v, u, depth) =>
        mouth.upper(x, y, z, v, u, depth)
      );

      // Heart-shaped cream facial disc rimmed in midnight indigo + luminous sapphire-gold eyes
      for (const s of [-1, 1]) {
        // Left & right lobes of the heart-shaped owl facial disc
        fillEllipsoid(point, s * 4.4, 49.5, 22.8, 4.4, 4.4, 1.8, (x, y) => {
          const r = Math.hypot((x - s * 4.4) / 4.4, (y - 49.5) / 4.4);
          if (r > 0.8) return PAL.indigoDeep;
          if (r > 0.65) return PAL.goldBase;
          return PAL.faceDiscCream;
        });

        // Large round luminous sapphire-gold owl eyes facing forward on the facial disc
        fillEllipsoid(point, s * 4.2, 49.5, 24.0, 2.2, 2.2, 1.4, (x, y) => {
          const r = Math.hypot(x - s * 4.2, y - 49.5);
          if (r < 1.0) return PAL.eyePupil;
          return r < 1.7 ? PAL.eyeSapphire : PAL.starGlow;
        });
        point(s * 5, 50, 25, PAL.eyeGlint);
        point(s * 4, 51, 25, PAL.eyeGlint);

        // Swept upright golden-cobalt plumicorns (owl ear tufts) with starlight tips
        rod(
          [
            [s * 5.2, 54.0, 17.5, 2.0],
            [s * 7.8, 58.0, 15.0, 1.4],
            [s * 9.6, 61.5, 12.5, 0.9],
          ],
          (x, y) => (y >= 60 ? PAL.starGlow : y >= 57 ? PAL.cobaltSpot : PAL.goldBase)
        );
      }

      // Hooked dark owl beak tip centered between the facial discs
      point(0, 45, 29, PAL.beakDark);
      point(0, 46, 29, PAL.beakDark);
      point(0, 44, 29, PAL.beakDark);

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Lower Owl Beak
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(36), evenLo(8)],
    [10, 50, 30],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(OWL_SECTIONS, jawHinge[2], 28, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT FOLDED STARLIGHT OWL WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 9;
    const x1 = s * 21;
    const x2 = s * 34;
    const x3 = s * 46;
    const x4 = s * 56;

    // Segment 1: wing shoulder (golden-indigo barred scapular coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 35, 3],
      [evenLo(Math.min(x0, x1) - 4), evenLo(30), evenLo(-9)],
      [Math.max(x0, x1) + 4, 40, 10],
      ({ point, rod }) => {
        rod(
          [
            [x0, 35, 3, 3.2],
            [x1, 36, 2, 2.7],
          ],
          (x, y) => (y >= 36 ? PAL.goldBase : PAL.indigoDeep)
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -6; z <= 6; z++) {
            const col = z <= -4 ? PAL.indigoDeep : z >= 3 ? PAL.goldDeep : PAL.goldBase;
            point(x, 34, z, PAL.goldLight);
            point(x, 35, z, col);
          }
        }
      }
    );

    // Segment 2: wing inner (golden secondary feathers with cobalt-blue barring)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 36, 2],
      [evenLo(Math.min(x1, x2) - 4), evenLo(31), evenLo(-14)],
      [Math.max(x1, x2) + 4, 40, 9],
      ({ point, rod }) => {
        rod(
          [
            [x1, 36, 2, 2.6],
            [x2, 37, 1, 2.2],
          ],
          PAL.goldBase
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -11; z <= 5; z++) {
            let col = PAL.goldBase;
            if (z <= -9) col = PAL.starGlow;
            else if (z <= -6) col = PAL.cobaltSpot;
            else if (z % 3 === 0) col = PAL.indigoDeep;
            point(x, 35, z, PAL.goldLight);
            point(x, 36, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (barred golden-cobalt primary remiges with starlight fringe)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 37, 1],
      [evenLo(Math.min(x2, x3) - 4), evenLo(32), evenLo(-15)],
      [Math.max(x2, x3) + 4, 40, 7],
      ({ point, rod }) => {
        rod(
          [
            [x2, 37, 1, 2.1],
            [x3, 37, -1, 1.7],
          ],
          PAL.goldDeep
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const notch = Math.abs(x) % 3 === 0 ? -1 : 0;
          const zMin = Math.round(-12 + t * 3) + notch;
          for (let z = zMin; z <= 3; z++) {
            const col =
              z <= zMin + 2
                ? PAL.starGlow
                : z <= -4
                  ? PAL.cobaltSpot
                  : (z & 2) === 0
                    ? PAL.indigoDeep
                    : PAL.goldBase;
            point(x, 36, z, PAL.goldLight);
            point(x, 37, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (starlight-emissive golden-cyan owl primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 37, -1],
      [evenLo(Math.min(x3, x4) - 3), evenLo(33), evenLo(-11)],
      [Math.max(x3, x4) + 3, 40, 4],
      ({ point, rod }) => {
        rod(
          [
            [x3, 37, -1, 1.6],
            [x4, 38, -4, 0.9],
          ],
          PAL.starGlow
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-8 + t * 4);
          const zMax = Math.round(1 - t * 4);
          for (let z = zMin; z <= zMax; z++) {
            const col = z <= zMin + 2 || t > 0.65 ? PAL.starCyan : PAL.starGlow;
            point(x, 36, z, PAL.goldBase);
            point(x, 37, z, col);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FEATHERED OWL LEGS, ENGRAVED SILVER MESSAGE-CYLINDER RING & TALONS
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 6;
    const zHip = -4;
    const zKnee = -5;
    const zFoot = -3;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 21, zHip],
      [evenLo(lx - 5), evenLo(11), evenLo(zKnee - 5)],
      [lx + 5, 25, zHip + 5],
      ({ rod }) => {
        rod(
          [
            [lx, 22, zHip, 4.0],
            [lx, 16, zKnee, 3.1],
            [lx, 12, zKnee, 2.5],
          ],
          (x, y) => (y >= 16 ? PAL.bellyCream : PAL.goldLight)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 12, zKnee],
      [evenLo(lx - 5), evenLo(3), evenLo(zKnee - 5)],
      [lx + 5, 15, zFoot + 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 12, zKnee, 2.4],
            [lx, 8, Math.round((zKnee + zFoot) * 0.5), 2.0],
            [lx, 5, zFoot, 1.9],
          ],
          PAL.goldLight
        );

        // Engraved silver message-cylinder leg ring on the right owl tarsus
        if (side === 'R') {
          for (let y = 6; y <= 9; y++) {
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                if (Math.hypot(dx, dz) <= 2.4 && Math.hypot(dx, dz) >= 1.3) {
                  const isEngrave = y === 7 || y === 8;
                  point(lx + dx, y, zFoot + dz, isEngrave ? PAL.silverEngrave : PAL.silverBand);
                }
              }
            }
          }
          // Tiny engraved silver message cylinder & leather strap tucked on outer right tarsus
          for (let y = 6; y <= 10; y++) {
            for (let dx = 2; dx <= 4; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                const col =
                  y === 10
                    ? PAL.parchmentScroll
                    : y === 8
                      ? PAL.scrollStrap
                      : PAL.silverBand;
                point(lx + dx, y, zFoot + dz, col);
              }
            }
          }
        }
      }
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 5, zFoot],
      [evenLo(lx - 5), 0, evenLo(zFoot - 5)],
      [lx + 5, 7, zFoot + 8],
      ({ point, rod }) => {
        rod(
          [
            [lx, 5, zFoot, 2.0],
            [lx, 2, zFoot + 1, 2.1],
          ],
          PAL.goldLight
        );
        // Three forward owl toes + rear hallux grounded flush at y = 0..1
        const toes = [
          { dx: -3, dz: 5 },
          { dx: 0, dz: 6 },
          { dx: 3, dz: 5 },
          { dx: 0, dz: -4 },
        ];
        for (const toe of toes) {
          const steps = 5;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const px = Math.round(lx + toe.dx * t);
            const pz = Math.round(zFoot + toe.dz * t);
            const col = t > 0.68 ? PAL.talonSlate : PAL.goldLight;
            point(px, 0, pz, col);
            point(px, 1, pz, col);
          }
        }
        // Solid central pad at y = 0..1 for LOD1 stability
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            point(lx + dx, 0, zFoot + dz, PAL.talonSlate);
            point(lx + dx, 1, zFoot + dz, PAL.goldLight);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Module Exports
 * ========================================================================== */

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  companionRole: 'companion',
  name: '夜光金林鸮',
  nameEn: 'Nightglow Golden Wood-Owl',
  lore: '星夜古橡林罕见的金羽蓝斑小型林鸮，羽尖在夜色里泛起淡淡星辉，脚戴纹银信筒脚环，夜巡捕鼠百发百中。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  bodySizeM: 0.46,
  voxelSizeMeters: VOXEL_SIZE_M,
  habitatMedium: 'air',
  dietType: 'carnivore',
  gaitStyle: 'perch_glide_hop',
  specialtyType: 'rodent_and_fish_catch',
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'nightglow_gold_owl', 'small_fauna']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  motionProfile: OWL_MOTION_PROFILE,
  motionFit: OWL_MOTION_FIT,
  availableActions: OWL_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return buildVisual(ctx);
  },
  build(ctx = {}) {
    return buildVisual(ctx);
  },
});

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
