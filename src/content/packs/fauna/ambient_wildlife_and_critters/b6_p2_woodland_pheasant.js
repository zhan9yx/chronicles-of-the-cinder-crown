/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_woodland_pheasant.js
 * S5_PHASE2 Wave P2F23 Seat neon04:
 * `c10_amb_woodland_pheasant` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 林地花斑雉 / Woodland Mottled Pheasant (Ring-Necked Woodland Pheasant).
 *
 * Creature V3.2 upgrades:
 * - Unified axial body loft (`axialProfile` + `sculptor` + `loftSocketPlug`) from multi-segment
 *   long barred tail (`tail_0 -> tail_1 -> tail_2`) through copper-gold scaled breast/belly,
 *   crisp snow-white neck ring (`neck_0`), and iridescent emerald-blue head (`head`).
 * - Vivid crimson eye-ring facial wattles, twin crown ear-tufts, and articulated foraging beak
 *   via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with mottled
 *   copper-gold and dark-barred covert plumage.
 * - Slender running galliform legs with rear tarsal spur and 3-toed feet (`foot_L`, `foot_R`)
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   (`jointLimits`) and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle`).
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

export const ASSET_ID = 'c10_amb_woodland_pheasant';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE_M = 0.0105; // 10.5mm per voxel (~0.44m tall, ~0.92m long with barred tail)

const evenLo = (v) => Math.floor(v / 2) * 2;

/* ============================================================================
 * 1. Ring-Necked Pheasant Palette (Emerald Head, Scarlet Wattle, Copper Gold)
 * ========================================================================== */

const PAL = Object.freeze({
  headEmerald: paint('feather', 0x185c44),
  headTeal: paint('feather', 0x1a4d62),
  headIndigo: paint('feather', 0x263560),
  wattleRed: paint('silk', 0xdc2626),
  wattleDeep: paint('silk', 0xa61c22),
  collarWhite: paint('feather', 0xf6f3eb),
  breastCopper: paint('feather', 0xa84a22),
  breastRusset: paint('feather', 0x873419),
  goldOchre: paint('scale', 0xc98b34),
  goldBright: paint('scale', 0xdfa749),
  scaleDark: paint('feather', 0x2c2019),
  wingBuff: paint('feather', 0xd5b47c),
  wingUmber: paint('feather', 0x6b472b),
  tailTan: paint('feather', 0xc49a56),
  tailBar: paint('feather', 0x2b2018),
  underCore: paint('feather', 0x7d4626),
  beakHorn: paint('ashlar', 0xdcc588),
  beakTip: paint('ashlar', 0xb39a62),
  eyeAmber: 0xe6a82e,
  eyeDark: 0x111214,
  eyeGlint: 0xfbf8ef,
  throat: 0x522128,
  gum: 0x994e58,
  palate: 0xae5f6a,
  tongue: 0xc9737e,
  legGrey: paint('scale', 0x6f685e),
  legLight: paint('scale', 0x8a8277),
  clawDark: paint('ashlar', 0x24201c),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Bipedal Contact Fit & Action Contracts
 * ========================================================================== */

export const PHEASANT_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'forage',
  strideHz: 2.62,
  sway: 0.052,
  lateral: 0.013,
  counter: 0.048,
  wingLag: 0.46,
  wingAsymmetry: 0.07,
  glideRatio: 0.28,
  tailLag: 0.66,
  crestLag: 0.22,
  curiosity: 0.34,
  breathHz: 0.78,
  breath: 0.008,
  windup: 0.24,
  strike: 0.13,
  recovery: 0.3,
});

export const PHEASANT_AVAILABLE_ACTIONS = Object.freeze([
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

export const PHEASANT_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.7, 0.7], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.55], ry: [-0.68, 0.68], rz: [-0.28, 0.28] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.35], ry: [-0.28, 0.28], rz: [-0.15, 0.15] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.35], ry: [-0.28, 0.28], rz: [-0.15, 0.15] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.35], ry: [-0.28, 0.28], rz: [-0.15, 0.15] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
});

// Graceful long-tailed pheasant axial profile [z, centreY, rx, ry] from long barred tail (-50) to horn beak (+33)
const PHEASANT_SECTIONS = axialProfile([
  [-50, 18.8, 0.85, 0.7],
  [-41, 18.2, 1.45, 0.9],
  [-32, 17.8, 2.15, 1.15],
  [-23, 17.6, 3.1, 1.6],
  [-15, 18.0, 4.6, 3.4],
  [-9, 18.8, 6.6, 5.6],
  [-2, 20.2, 7.8, 7.0],
  [5, 22.0, 7.6, 6.8],
  [10, 25.4, 5.4, 5.2],
  [13, 29.8, 4.2, 4.1],
  [15, 34.0, 4.9, 4.8],
  [19, 35.8, 5.2, 5.0],
  [22, 35.4, 4.4, 4.3],
  [25, 35.2, 3.2, 3.4],
  [29, 35.0, 2.2, 2.5],
  [32, 35.0, 1.4, 1.7],
  [33, 35.0, 0.95, 1.05],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const PHEASANT_MOTION_FIT = Object.freeze({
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
      at: Object.freeze([0, 0.0, 0.15]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Ring-Necked Pheasant Plumage Shaders
 * ========================================================================== */

function shadePheasantBody(x, y, z, v) {
  // Crisp snow-white ring-necked pheasant collar around lower neck
  if (z >= 10 && z <= 13 && y >= 27 && y <= 29) {
    return PAL.collarWhite;
  }
  // Iridescent emerald-teal upper neck above the white ring
  if (z >= 12 && y >= 30) {
    return (Math.abs(x + y) % 3 === 0) ? PAL.headTeal : PAL.headEmerald;
  }
  // Scaled copper-gold breast & belly with dark scalloped feather rims
  const scaleRim = (Math.abs(x * 2 + y * 3 + z * 2) % 6 === 0);
  if (v < 0.05) {
    if (scaleRim) return PAL.scaleDark;
    return (Math.abs(x + z) % 3 === 0) ? PAL.breastRusset : PAL.breastCopper;
  }
  // Golden-ochre & copper-mottled upper back and saddle
  if (scaleRim) return PAL.scaleDark;
  if (v >= 0.45) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.goldBright : PAL.goldOchre;
  }
  return (Math.abs(y + z) % 3 === 0) ? PAL.goldOchre : PAL.breastCopper;
}

function shadePheasantHead(x, y, z) {
  // Pale ivory-horn galliform beak
  if (z >= 23) {
    return z >= 30 ? PAL.beakTip : PAL.beakHorn;
  }
  const ax = Math.abs(x);
  // Vivid scarlet-crimson facial wattle patches around eyes and cheeks
  if (ax >= 3 && y >= 34 && y <= 38 && z >= 17 && z <= 22) {
    return (y === 34 || z === 22) ? PAL.wattleDeep : PAL.wattleRed;
  }
  // Iridescent metallic emerald-green & blue-violet head sheen
  if (z <= 16) {
    return (Math.abs(x + y) % 3 === 0) ? PAL.headIndigo : PAL.headTeal;
  }
  return (Math.abs(x + y + z) % 4 === 0) ? PAL.headTeal : PAL.headEmerald;
}

function shadePheasantTail(x, y, z) {
  // Crisp dark horizontal barring across warm golden-tan long tail feathers
  const bar = Math.abs(Math.round(z)) % 4 === 0;
  if (bar) return PAL.tailBar;
  return Math.abs(x) <= 1 ? PAL.goldOchre : PAL.tailTan;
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
  min: Object.freeze({ x: -0.34, y: 0.0, z: -0.54 }),
  max: Object.freeze({ x: 0.34, y: 0.46, z: 0.38 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'pheasant_body',
    center: Object.freeze({ x: 0, y: 0.22, z: -0.02 }),
    radius: 0.12,
    height: 0.42,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 52000,
  maxTriangles: 30000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#185c44', '#dc2626', '#f6f3eb', '#c98b34']),
  silhouette: 'avian_longtail_pheasant',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'forest_and_meadow',
  polityId: 'kingdom_morningstar',
  sizeTier: 'small_fauna',
  bodySizeM: 0.65,
  rigCategory: 'avian',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  familyId: 'fam_c10_ground_galliform',
  biomeTags: Object.freeze(['shrub_foothill', 'sunlit_meadow']),
  climateTags: Object.freeze(['temperate', 'dry']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 34, 15];
  const mouth = oralSculpt(PHEASANT_SECTIONS, {
    hinge: jawHinge,
    lip: () => 35,
    tip: 32,
    baleen: false,
    skin: shadePheasantHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: PHEASANT_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? PHEASANT_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? PHEASANT_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? PHEASANT_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isStrut = clip === 'special' || clip === 'walk' || clip === 'run';

      // Rapid bursting galliform wingbeats on takeoff/fly
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly
          ? Math.sin(t * 11.0)
          : isGlide
            ? 0.06 * Math.sin(t * 1.8)
            : 0.03 * Math.sin(t * 2.2);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.62 * beat : isGlide ? 0.14 : -0.14 + 0.04 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.48 * Math.sin(t * 11.0 - 0.46) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.42 * Math.sin(t * 11.0 - 0.92) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.34 * Math.sin(t * 11.0 - 1.38) : 0);
        }
      }

      // Proud flowing 3-segment barred pheasant tail wave
      if (n.name === 'tail_0') {
        n.rotation.x = isStrut ? 0.12 + 0.05 * Math.sin(t * 4.5) : 0.04 * Math.sin(t * 2.2);
      } else if (n.name === 'tail_1') {
        n.rotation.x = 0.06 * Math.sin(t * 4.5 - 0.6);
        n.rotation.y = 0.05 * Math.cos(t * 3.0);
      } else if (n.name === 'tail_2') {
        n.rotation.x = 0.08 * Math.sin(t * 4.5 - 1.2);
        n.rotation.y = 0.07 * Math.cos(t * 3.0 - 0.6);
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_2 <- tail_1 <- tail_0 <- pelvis -> torso -> neck_0
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -9, from: -15, to: -2, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -15, from: -27, to: -15, plugDir: 1, isTail: true },
    { name: 'tail_1', parent: 'tail_0', pivot: -27, from: -39, to: -27, plugDir: 1, isTail: true },
    { name: 'tail_2', parent: 'tail_1', pivot: -39, from: -50, to: -39, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -2, from: -2, to: 10, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 10, from: 10, to: 15, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(PHEASANT_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 2);
    const zHi = Math.max(to, plug ? plug.to : to) + 2;
    const [py] = PHEASANT_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-12), evenLo(10), zLo],
      [12, 40, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, isTail ? PAL.tailTan : PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = PHEASANT_SECTIONS(pivot);
          const hubR = Math.max(1.2, Math.min(w, h) - 0.6);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-50, Math.min(33, pivot + dir * 3));
          const [pCy] = PHEASANT_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            isTail ? PAL.tailTan : PAL.underCore
          );
        }

        loft(PHEASANT_SECTIONS, from, to, (x, y, z, v) =>
          isTail ? shadePheasantTail(x, y, z) : shadePheasantBody(x, y, z, v)
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Iridescent emerald-blue head, scarlet wattles, ear-tufts & beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(PHEASANT_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 34, 15],
    [evenLo(-10), evenLo(26), evenLo(Math.min(9, headPlug.from))],
    [10, 44, 36],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.headEmerald);
      // Solid cranial throat housing behind jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 35, 14, 8.6, 7.6, 6.4, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(PHEASANT_SECTIONS, 15, 33, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 32) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadePheasantHead(x, y, z);
      });

      // Slight downward-curved ivory-horn galliform beak tip
      point(0, 35, 33, PAL.beakHorn);
      point(0, 34, 33, PAL.beakTip);
      point(0, 34, 34, PAL.beakTip);

      // Twin subtle emerald-indigo crown ear-tufts swept back from nape
      for (const s of [-1, 1]) {
        point(s * 3, 40, 15, PAL.headEmerald);
        point(s * 3, 41, 14, PAL.headTeal);
        point(s * 3, 41, 13, PAL.headIndigo);
      }

      mouth.dentition({ point }, true);

      // Amber-ringed alert pheasant eyes set inside scarlet facial wattle
      for (const s of [-1, 1]) {
        point(s * 5, 37, 20, PAL.eyeDark);
        point(s * 5, 38, 20, PAL.eyeGlint);
        point(s * 5, 37, 21, PAL.eyeAmber);
        point(s * 5, 36, 20, PAL.wattleRed);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Hinged lower horn beak (`oralSculpt.lower` + condyle)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-8), evenLo(26), evenLo(10)],
    [8, 38, 34],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(PHEASANT_SECTIONS, jawHinge[2], 32, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT FOLDED WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  //    Mottled copper-gold, buff-cream, and dark-barred woodland covert wings
  // --------------------------------------------------------------------------
  const shadePheasantWing = (x, y, z, segIdx) => {
    const ax = Math.abs(x);
    const bar = (Math.floor(ax / 2) + Math.floor((z + 12) / 3)) % 2 === 0;
    if (segIdx === 0) {
      return bar ? PAL.goldOchre : PAL.breastCopper;
    }
    if (segIdx === 3) {
      return bar ? PAL.wingBuff : PAL.wingUmber;
    }
    if (z <= -6) return PAL.wingUmber;
    return bar ? PAL.wingBuff : (Math.abs(x + z) % 3 === 0 ? PAL.scaleDark : PAL.goldOchre);
  };

  const WING_SEGS = [
    { name: 'shoulder', x0: 7, x1: 13, y0: 22.5, y1: 23.0, z0: 3.0, z1: 2.0, chord: 10.0, thick: 2.3 },
    { name: 'inner', x0: 13, x1: 19, y0: 23.0, y1: 22.8, z0: 2.0, z1: 1.0, chord: 9.2, thick: 2.0 },
    { name: 'wrist', x0: 19, x1: 25, y0: 22.8, y1: 22.0, z0: 1.0, z1: -0.5, chord: 7.8, thick: 1.65 },
    { name: 'tip', x0: 25, x1: 31, y0: 22.0, y1: 20.8, z0: -0.5, z1: -2.0, chord: 5.8, thick: 1.25 },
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
        rod(
          [
            [s * (seg.x0 - 1.4), seg.y0, seg.z0 + 1.0, seg.thick],
            [s * ((seg.x0 + seg.x1) * 0.5), (seg.y0 + seg.y1) * 0.5, (seg.z0 + seg.z1) * 0.5 + 0.8, seg.thick * 0.92],
            [s * (seg.x1 + (idx < 3 ? 1.2 : 0.0)), seg.y1, seg.z1 + 0.4, seg.thick * 0.78],
          ],
          (x, y, z) => shadePheasantWing(x, y, z, idx)
        );

        const steps = 6;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const fx = s * (seg.x0 + (seg.x1 - seg.x0) * u);
          const fy = seg.y0 + (seg.y1 - seg.y0) * u;
          const fz = seg.z0 + (seg.z1 - seg.z0) * u;
          const localChord = seg.chord * (1.0 - (idx === 3 ? u * 0.58 : u * 0.14));
          const vaneThick = Math.max(0.85, seg.thick * 0.62);

          rod(
            [
              [fx, fy, fz + 0.5, vaneThick],
              [fx, fy - 0.3, fz - localChord * 0.5, vaneThick * 0.85],
              [fx, fy - 0.6, fz - localChord, Math.max(0.7, vaneThick * 0.65)],
            ],
            (x, y, z) => shadePheasantWing(x, y, z, idx)
          );
        }
      });

      parentName = partName;
    }
  }

  // --------------------------------------------------------------------------
  // 5. SLENDER RUNNING LEGS, TARSAL SPUR & 3-TOED FEET (Flush at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 16, -2],
      [evenLo(lx - 4), evenLo(8), evenLo(-7)],
      [lx + 4, 19, 3],
      ({ rod }) => {
        rod(
          [
            [lx, 16.5, -2.0, 2.5],
            [lx, 9.0, -3.5, 1.4],
          ],
          (x, y) => (y >= 12 ? PAL.breastRusset : PAL.legGrey)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 9, -3],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 11, 2],
      ({ point, rod }) => {
        rod(
          [
            [lx, 9.0, -3.5, 1.35],
            [lx, 4.0, -1.0, 1.2],
          ],
          PAL.legGrey
        );
        // Characteristic male pheasant rear tarsal spur
        point(lx, 6, -3, PAL.legLight);
        point(lx, 6, -4, PAL.clawDark);
      }
    );

    // Slender running 3-toed galliform foot + rear hallux strictly flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4.0, -1.0, 1.2],
            [lx, 1.0, -1.0, 1.2],
          ],
          PAL.legGrey
        );
        // Central ankle pad
        point(lx, 0, -1, PAL.legGrey);
        point(lx, 1, -1, PAL.legLight);
        // Rear hallux toe
        point(lx, 0, -2, PAL.legGrey);
        point(lx, 0, -3, PAL.clawDark);
        // Middle forward running toe
        for (let i = 1; i <= 4; i++) {
          point(lx, 0, -1 + i, i === 4 ? PAL.clawDark : PAL.legGrey);
          if (i <= 3) point(lx, 1, -1 + i, PAL.legLight);
        }
        // Splayed inner & outer forward toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            point(tx, 0, -1 + i, i === 3 ? PAL.clawDark : PAL.legGrey);
            if (i <= 2) point(tx, 1, -1 + i, PAL.legLight);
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
    name: '林地花斑雉',
    nameEn: 'Woodland Mottled Pheasant',
    lore: '偏爱灌木缓坡与麦田林缘的长尾走禽，羽衣交织铜褐与翠绿斑纹，清晨踏着露水啄食草籽与野莓。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'c10_ambient_wildlife',
      'forest_meadow',
      'pheasant',
      'avian',
      'galliform',
    ],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: PHEASANT_MOTION_PROFILE,
        availableActions: PHEASANT_AVAILABLE_ACTIONS,
        motionFit: PHEASANT_MOTION_FIT,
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
  name: '林地花斑雉',
  nameEn: 'Woodland Mottled Pheasant',
  lore: '偏爱灌木缓坡与麦田林缘的长尾走禽，羽衣交织铜褐与翠绿斑纹，清晨踏着露水啄食草籽与野莓。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'pheasant',
    'avian',
    'galliform',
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
  motionProfile: PHEASANT_MOTION_PROFILE,
  motionFit: PHEASANT_MOTION_FIT,
  availableActions: PHEASANT_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
