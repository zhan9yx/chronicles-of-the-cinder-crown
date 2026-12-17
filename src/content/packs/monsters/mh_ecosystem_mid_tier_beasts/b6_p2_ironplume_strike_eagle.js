/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_ironplume_strike_eagle.js
 * S5_PHASE2 Wave P2F35 Seat neon04:
 * `c11_mhb_mon_ironplume_strike_eagle` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 铁羽扑击雕 / Iron-Plume Canyon Strike Eagle.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier armored canyon war-eagle lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a fanned 2-segment steel-blade tail (`tail_0 -> tail_1`) through
 *   metallic gunmetal-and-bronze torso, proud 2-segment neck (`neck_0 -> neck_1`), and fierce
 *   crested raptor skull (`head`).
 * - Swept metallic-silver and bronze brow-crown plumes (`crest_L`, `crest_R`), blazing fiery-amber
 *   raptor eyes, and a heavy hooked golden eagle beak articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed cranial throat wall.
 * - Mandatory 4-segment articulated iron-blade wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
 *   featuring gunmetal scapular armor, bronze trim bands, and gleaming cold-steel dagger primary
 *   flight feathers.
 * - Heavy iron-scaled raptor legs (`leg_{L,R}_upper -> lower -> talon_{L,R}`) with splayed
 *   steel-black talons strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` anchor).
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

export const ASSET_ID = 'c11_mhb_mon_ironplume_strike_eagle';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~1.6m tall standing war-eagle, ~3.4m iron wingspan)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Iron-Plume Canyon Strike Eagle Palette (Gunmetal, Dark Silver, Bronze, Gold Beak)
 * ========================================================================== */

const PAL = Object.freeze({
  ironDeep: paint('ashlar', 0x2c333f),
  ironMid: paint('ashlar', 0x4b5563),
  ironSilver: paint('glaze', 0x9ca3af),
  bladeSteel: paint('glaze', 0xd1d5db),
  bladeEdge: paint('glaze', 0xf3f4f6),
  bronzeTrim: paint('glaze', 0xb4783a),
  bronzeDark: paint('ashlar', 0x784b20),
  underCore: paint('ashlar', 0x252a34),
  beakGold: paint('glaze', 0xf59e0b),
  beakBright: paint('glaze', 0xfcd34d),
  beakTip: paint('ashlar', 0x1f1d20),
  eyeAmber: paint('glaze', 0xf97316),
  eyePupil: 0x111014,
  eyeGlint: 0xfef9c3,
  legScale: paint('ashlar', 0x525c6b),
  talonGold: paint('glaze', 0xd99b26),
  clawSteel: paint('ashlar', 0x1e222b),
  throat: 0x351d29,
  palate: 0x7d3a44,
  gum: 0x9e4b54,
  tongue: 0xc2656e,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Avian Contact Fit & Action Contracts
 * ========================================================================== */

export const IRONPLUME_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.052,
  lateral: 0.036,
  counter: 0.058,
  tailLag: 0.44,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.012,
  curiosity: 0.32,
  windup: 0.28,
  strike: 0.13,
  recovery: 0.34,
});

export const IRONPLUME_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const IRONPLUME_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.44], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.42], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.58, 0.58], rz: [-0.22, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.34], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.82, 0.82] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.82, 0.82] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.72, 0.72] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.28, 0.28], ry: [-0.34, 0.34], rz: [-0.72, 0.72] }),
});

// Proud upright canyon strike-eagle axial profile [z, centreY, rx, ry] from blade tail (-36) to hooked beak (+35)
const EAGLE_SECTIONS = axialProfile([
  [-36, 22.0, 2.8, 2.0],
  [-26, 24.5, 5.4, 3.6],
  [-16, 28.0, 7.6, 6.2],
  [-8, 31.5, 10.6, 9.6],
  [0, 36.5, 11.8, 11.2],
  [8, 43.0, 11.0, 10.4],
  [13, 49.0, 8.2, 8.0],
  [17, 56.5, 8.6, 8.6],
  [23, 57.5, 8.2, 8.2],
  [29, 57.0, 6.4, 6.4],
  [35, 56.2, 3.8, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const IRONPLUME_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.42]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Metallic Iron-Plume & Bronze-Trim Shading
 * ========================================================================== */

function shadeEagleBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Armored bronze-laced metallic silver breast & gorget
  if (v < -0.25 && z >= -4 && z <= 13) {
    if ((z & 3) === 0) return PAL.bronzeTrim;
    return n > 0.45 ? PAL.ironSilver : PAL.ironMid;
  }
  // Layered steel-grey dorsal mantle with bronze feather trim
  if (v > 0.42) {
    if (((x + z) & 3) === 0 && n > 0.55) return PAL.bronzeTrim;
    return n > 0.45 ? PAL.ironMid : PAL.ironDeep;
  }
  return n > 0.48 ? PAL.ironMid : PAL.ironDeep;
}

function shadeEagleHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Fierce golden hooked raptor beak (z >= 27)
  if (z >= 27) {
    if (z >= 34 && y <= 57 && ax <= 2) return PAL.beakTip;
    if (y >= 58) return PAL.beakBright;
    return PAL.beakGold;
  }
  // Gleaming dark-silver crowned eagle head with bronze nape band
  if (z <= 21 && y >= 60) return PAL.bronzeTrim;
  if (y >= 61) return n > 0.45 ? PAL.bladeSteel : PAL.ironSilver;
  return n > 0.48 ? PAL.ironSilver : PAL.ironMid;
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
  const jawHinge = [0, 56, 17];
  const mouth = oralSculpt(EAGLE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 57,
    tip: 35,
    baleen: false,
    skin: shadeEagleHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: IRONPLUME_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? IRONPLUME_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? IRONPLUME_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? IRONPLUME_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust' ||
        clip === 'special';
      const isGlide = clip === 'fly_glide';
      const isStrike = clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r' || clip === 'roar';

      // Razor 4-segment iron-blade wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly
          ? Math.sin(t * 6.8)
          : isGlide
            ? 0.08 * Math.sin(t * 1.8)
            : isStrike
              ? 0.4 * Math.sin(t * 8.4)
              : 0.04 * Math.sin(t * 2.0);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.58 * beat : isGlide ? 0.16 : -0.18 + 0.06 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.46 * Math.sin(t * 6.8 - 0.45) : -0.05);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.4 * Math.sin(t * 6.8 - 0.9) : -0.08);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.34 * Math.sin(t * 6.8 - 1.35) : -0.06);
        }
      }

      // Fierce brow crest flutter & fanned blade-tail pitch counterbalance
      if (n.name === 'crest_L' || n.name === 'crest_R') {
        const s = n.name === 'crest_L' ? -1 : 1;
        n.rotation.z = s * (isStrike ? -0.16 : 0.05 * Math.sin(t * 2.6 + s));
      }
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        n.rotation.x += (isFly ? 0.12 : 0.06) * Math.sin(t * 3.4 - idx * 0.5);
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Broad Armored Torso, 2-Segment Neck & Fanned Iron-Blade Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -4, pivot: -10, bend: 0.24 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 10, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 10, to: 14, pivot: 10, bend: 0.44 },
    { name: 'neck_1', parent: 'neck_0', from: 14, to: 18, pivot: 14, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -26, to: -16, pivot: -16, bend: 0.52 },
    { name: 'tail_1', parent: 'tail_0', from: -36, to: -26, pivot: -26, bend: 0.56 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(EAGLE_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 4 : 2);
    const [pivotCy] = EAGLE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = EAGLE_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = EAGLE_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 12 : 5);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 5;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(EAGLE_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeEagleBody(x, y, z, v, u, depth)
        );

        // Broad fanned iron-blade tail feathers on tail_0 & tail_1 (with 3-voxel overlap at tail_1 seam)
        if (isTail) {
          const fanEnd = name === 'tail_1' ? to + 3 : to;
          for (let z = from; z <= fanEnd; z++) {
            const t = (-16 - z) / 20; // 0 at root -> 1 at tip (-36)
            const [cy] = EAGLE_SECTIONS(z);
            const fanHalf = Math.round(4 + t * 10);
            const ty = Math.round(cy);
            for (let x = -fanHalf; x <= fanHalf; x++) {
              const isBladeTip = z <= -33 || Math.abs(x) >= fanHalf - 1;
              const isBronzeBand = z >= -32 && z <= -30;
              const col = isBladeTip
                ? PAL.bladeEdge
                : isBronzeBand
                  ? PAL.bronzeTrim
                  : (Math.abs(x) & 2) === 0
                    ? PAL.ironSilver
                    : PAL.ironDeep;
              point(x, ty, z, col);
              point(x, ty + 1, z, isBladeTip ? PAL.bladeSteel : PAL.ironMid);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Armored Strike-Eagle Skull, Blazing Amber Eyes & Hooked Golden Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(EAGLE_SECTIONS, 18, -1, 0.36, 2);
  part(
    'head',
    'neck_1',
    [0, 57, 18],
    [evenLo(-11), evenLo(47), evenLo(Math.min(12, headPlug.from))],
    [11, 68, 39],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.ironDeep);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 55.5, 16.0, 9.2, 8.8, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(EAGLE_SECTIONS, 18, 35, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 35) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeEagleHead(x, y, z);
      });

      // Sharp downward-hooked golden eagle beak overhang
      for (let x = -2; x <= 2; x++) {
        point(x, 56, 36, PAL.beakGold);
        point(x, 55, 36, PAL.beakTip);
        point(x, 54, 37, PAL.beakTip);
        point(x, 55, 37, PAL.beakTip);
      }

      mouth.dentition({ point }, true);

      // Blazing fiery-amber raptor eyes under fierce steel brow ridge
      for (const s of [-1, 1]) {
        point(s * 6, 59, 25, PAL.eyeAmber);
        point(s * 6, 59, 26, PAL.eyePupil);
        point(s * 6, 60, 26, PAL.eyeGlint);
        point(s * 7, 59, 25, PAL.eyeAmber);
        for (let bz = 24; bz <= 27; bz++) {
          point(s * 6, 61, bz, PAL.ironDeep);
          point(s * 7, 61, bz, PAL.bronzeTrim);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Hinged Lower Golden Eagle Beak (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(47), evenLo(12)],
    [9, 61, 37],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(EAGLE_SECTIONS, jawHinge[2], 35, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. FIERCE SWEPT IRON-AND-BRONZE EAGLE CROWN PLUMES (`crest_L`, `crest_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const cx = s * 5;
    part(
      `crest_${side}`,
      'head',
      [cx, 63, 21],
      [evenLo(Math.min(cx, s * 12) - 2), evenLo(61), evenLo(9)],
      [Math.max(cx, s * 12) + 2, 74, 24],
      ({ rod }) => {
        rod(
          [
            [cx, 63.0, 21.0, 1.9],
            [s * 8.2, 67.5, 16.0, 1.5],
            [s * 10.8, 71.0, 11.0, 0.9],
          ],
          (x, y, z) => (z <= 13 ? PAL.bladeEdge : y >= 67 ? PAL.bronzeTrim : PAL.ironSilver)
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. MANDATORY 4-SEGMENT ARTICULATED IRON-BLADE WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 10;
    const x1 = s * 25;
    const x2 = s * 41;
    const x3 = s * 57;
    const x4 = s * 72;

    // Segment 1: wing shoulder (heavy gunmetal & bronze-rimmed scapular coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 44, 5],
      [evenLo(Math.min(x0, x1) - 4), evenLo(38), evenLo(-8)],
      [Math.max(x0, x1) + 4, 50, 13],
      ({ point, rod }) => {
        rod(
          [
            [x0, 44, 5, 3.8],
            [x1, 45, 3, 3.3],
          ],
          (x, y) => (y >= 46 ? PAL.bronzeTrim : PAL.ironDeep)
        );
        for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
          for (let z = -5; z <= 8; z++) {
            const col = z <= -3 ? PAL.bronzeTrim : z >= 4 ? PAL.ironDeep : PAL.ironMid;
            point(x, 43, z, PAL.ironDeep);
            point(x, 44, z, col);
            point(x, 45, z, z >= 5 ? PAL.bronzeDark : col);
          }
        }
      }
    );

    // Segment 2: wing inner (layered dark-silver metallic secondary coverts & bronze bar)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 45, 3],
      [evenLo(Math.min(x1, x2) - 4), evenLo(39), evenLo(-16)],
      [Math.max(x1, x2) + 4, 50, 11],
      ({ point, rod }) => {
        rod(
          [
            [x1, 45, 3, 3.2],
            [x2, 46, 2, 2.7],
          ],
          PAL.ironMid
        );
        for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
          for (let z = -13; z <= 6; z++) {
            let col = PAL.ironMid;
            if (z <= -11) col = PAL.bladeEdge;
            else if (z <= -7) col = PAL.bladeSteel;
            else if (z <= -4) col = PAL.bronzeTrim;
            else if (z >= 2) col = PAL.ironDeep;
            point(x, 44, z, PAL.ironSilver);
            point(x, 45, z, col);
          }
        }
      }
    );

    // Segment 3: wing wrist (razor cold-iron blade primary feathers with serrated trailing edge)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 46, 2],
      [evenLo(Math.min(x2, x3) - 4), evenLo(40), evenLo(-18)],
      [Math.max(x2, x3) + 4, 50, 9],
      ({ point, rod }) => {
        rod(
          [
            [x2, 46, 2, 2.5],
            [x3, 46, -1, 2.0],
          ],
          PAL.ironDeep
        );
        for (let x = Math.min(x2, x3); x <= Math.max(x2, x3); x++) {
          const t = Math.abs(x - x2) / Math.max(1, Math.abs(x3 - x2));
          const serration = (Math.abs(x) % 3 === 0) ? -2 : 0;
          const zMin = Math.round(-14 + t * 3) + serration;
          for (let z = zMin; z <= 4; z++) {
            const col =
              z <= zMin + 2
                ? PAL.bladeEdge
                : z <= -4
                  ? PAL.bladeSteel
                  : z <= -1
                    ? PAL.bronzeTrim
                    : PAL.ironMid;
            point(x, 45, z, PAL.ironSilver);
            point(x, 46, z, col);
          }
        }
      }
    );

    // Segment 4: wing tip (gleaming cold-steel dagger primary pinions)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 46, -1],
      [evenLo(Math.min(x3, x4) - 3), evenLo(41), evenLo(-14)],
      [Math.max(x3, x4) + 3, 49, 5],
      ({ point, rod }) => {
        rod(
          [
            [x3, 46, -1, 1.9],
            [x4, 46, -5, 1.0],
          ],
          PAL.bladeSteel
        );
        for (let x = Math.min(x3, x4); x <= Math.max(x3, x4); x++) {
          const t = Math.abs(x - x3) / Math.max(1, Math.abs(x4 - x3));
          const zMin = Math.round(-11 + t * 5);
          for (let z = zMin; z <= 1; z++) {
            const col = z <= zMin + 2 || t > 0.65 ? PAL.bladeEdge : PAL.bladeSteel;
            point(x, 45, z, PAL.ironSilver);
            point(x, 46, z, col);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. HEAVY IRON-SCALED RAPTOR LEGS WITH STEEL TALONS (`leg_{L,R}_upper -> lower -> talon_{L,R}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const sx = s * 7;
    const zHip = -5;
    const zKnee = -7;
    const zFoot = -3;

    // Feathered metallic-plume raptor thigh
    part(
      `leg_${side}_upper`,
      'pelvis',
      [sx, 27, zHip],
      [evenLo(sx - 5), evenLo(15), evenLo(zKnee - 5)],
      [sx + 5, 32, zHip + 5],
      ({ rod }) => {
        rod(
          [
            [sx, 28, zHip, 4.0],
            [sx, 22, zHip - 1, 3.4],
            [sx, 17, zKnee, 2.7],
          ],
          (x, y) => (y >= 20 ? PAL.ironDeep : PAL.bronzeDark)
        );
      }
    );

    // Armored iron-scaled raptor tarsus
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [sx, 17, zKnee],
      [evenLo(sx - 4), evenLo(4), evenLo(zKnee - 4)],
      [sx + 4, 20, zFoot + 4],
      ({ rod }) => {
        rod(
          [
            [sx, 17, zKnee, 2.6],
            [sx, 11, zFoot - 2, 2.3],
            [sx, 5, zFoot, 2.2],
          ],
          (x, y) => ((Math.round(y) & 2) === 0 ? PAL.legScale : PAL.ironDeep)
        );
      }
    );

    // Splayed bronze-gold & steel-clawed gripping raptor talons resting flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [sx, 5, zFoot],
      [evenLo(sx - 6), 0, evenLo(zFoot - 6)],
      [sx + 6, 7, zFoot + 10],
      ({ point, rod }) => {
        rod(
          [
            [sx, 5, zFoot, 2.2],
            [sx, 1.5, zFoot, 2.4],
          ],
          PAL.talonGold
        );
        // Center forward toe & strong rear hallux talon
        for (let dz = -5; dz <= 8; dz++) {
          const isClaw = dz <= -3 || dz >= 6;
          const col = isClaw ? PAL.clawSteel : PAL.talonGold;
          point(sx, 0, zFoot + dz, col);
          point(sx, 1, zFoot + dz, col);
        }
        // Left & right splayed gripping raptor toes with hooked steel claws
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 7; i++) {
            const tx = sx + ts * (i >= 4 ? 4 : i >= 2 ? 2 : 1);
            const tz = zFoot + i;
            const col = i >= 5 ? PAL.clawSteel : PAL.talonGold;
            point(tx, 0, tz, col);
            point(tx, 1, tz, col);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '铁羽扑击雕',
  nameEn: 'Iron-Plume Canyon Strike Eagle',
  lore: '筑巢于大峡谷孤峰顶端的钢灰猛禽，翅尖初级飞羽坚硬如铁刃，俯冲掠击前会发出尖锐长啸，架盾格挡可震落铁羽。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'large',
  ecosystemBiome: 'steppe_canyon',
  polityId: 'neutral_steppe_nomad_khanate',
  magicStoneTier: 'C',
  weaknessTag: 'lightning',
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'steppe_canyon',
    'ironplume_eagle',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export function createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;
