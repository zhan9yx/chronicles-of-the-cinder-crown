/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_quicksand_goldmantis.js
 * S5_PHASE2 Wave P2F47 Seat neon01:
 * `c8_end_quicksand_goldmantis` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 流沙金镰虫 / Quicksand Gold-Scythe Mantis (S-Tier Elder Deviant Desert Arachnid).
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier desert ambush mantis lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) from a burnished-gold segmented abdomen (`tail_0`) flanked by thin
 *   amber-gold elytra wing-cases through the armored mesothorax (`pelvis`), tall fluted golden
 *   prothorax (`torso`), and triangular predator head (`head`) with long sweeping antennae.
 * - Glowing faceted sky-cyan compound eyes (`0x38bdf8` / `0x7dd3fc`) and chitinous predatory
 *   mandibles articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`) with sealed cranial throat housing.
 * - Twin 2-segment articulated serrated golden raptorial scythes (`scythe_{L,R}_upper` ->
 *   `scythe_{L,R}_blade`) lined with sun-gold sawtooth cutting blades built to whip up sandstorms.
 * - Four multi-jointed armored desert walking legs (`leg_mid_{L,R}_{upper,lower}`,
 *   `leg_rear_{L,R}_{upper,lower}`) with splayed sand-grip tarsal claws resting strictly flush at
 *   `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'plantigrade'`).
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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ffbe44",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.264,
        0,
        0.066
      ],
      "max": [
        -0.11,
        0.132,
        0.22
      ]
    },
    "center": [
      -0.187,
      0.066,
      0.143
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Compound",
    "irisHex": "#38bdf8",
    "eyelidHex": "#b45309",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.132,
        0,
        0.066
      ],
      "max": [
        0.286,
        0.132,
        0.22
      ]
    },
    "center": [
      0.209,
      0.066,
      0.143
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Compound",
    "irisHex": "#38bdf8",
    "eyelidHex": "#b45309",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c8_end_quicksand_goldmantis';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Burnished Gold / Amber-Bronze Carapace, Sun-Gold Scythes & Cyan Compound Eyes
 * ========================================================================== */

const PAL = Object.freeze({
  underCore: 0x3b1705,
  bronzeDark: 0x451a03,
  bronzeMid: 0x78350f,
  amberDeep: 0x92400e,
  amberMid: 0xb45309,
  goldRich: 0xd97706,
  goldBright: 0xf59e0b,
  goldSun: 0xfacc15,
  goldEdge: 0xfef9c3,
  sandVentral: 0xc28b42,
  sandPale: 0xe3b870,
  eyeDeep: 0x0369a1,
  eyeCyan: 0x38bdf8,
  eyeGlint: 0xe0f2fe,
  eyeCore: 0x0c4a6e,
  mandibleDark: 0x5c2408,
  throat: 0x3a1814,
  palate: 0x7a3428,
  gum: 0x2e2420,
  tongue: 0xc46b4c,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Contact Fit & Action Contracts
 * ========================================================================== */

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.44,
  moodTint: Object.freeze([0.22, 0.74, 0.97]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.264, 0, 0.066], max: [-0.11, 0.132, 0.22] }, center: [-0.187, 0.066, 0.143], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'Compound', irisHex: '#38bdf8', eyelidHex: '#b45309', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.132, 0, 0.066], max: [0.286, 0.132, 0.22] }, center: [0.209, 0.066, 0.143], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'Compound', irisHex: '#38bdf8', eyelidHex: '#b45309', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.052,
  lateral: 0.036,
  counter: 0.055,
  tailLag: 0.34,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.012,
  curiosity: 0.38,
  windup: 0.22,
  strike: 0.1,
  recovery: 0.28,
  availableActions: AVAILABLE_ACTIONS,
});

export const GOLDMANTIS_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.3, 0.3], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.42], ry: [-0.66, 0.66], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.3], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  scythe_L_upper: jointLimits('scythe_L_upper', false, { rx: [-0.85, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  scythe_R_upper: jointLimits('scythe_R_upper', false, { rx: [-0.85, 0.55], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  scythe_L_blade: jointLimits('scythe_L_blade', false, { rx: [-0.95, 0.65], ry: [-0.35, 0.35], rz: [-0.32, 0.32] }),
  scythe_R_blade: jointLimits('scythe_R_blade', false, { rx: [-0.95, 0.65], ry: [-0.35, 0.35], rz: [-0.32, 0.32] }),
  leg_mid_L_upper: jointLimits('leg_mid_L_upper', false, { rx: [-0.42, 0.42], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  leg_mid_R_upper: jointLimits('leg_mid_R_upper', false, { rx: [-0.42, 0.42], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  leg_mid_L_lower: jointLimits('leg_mid_L_lower', false, { rx: [-0.52, 0], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_mid_R_lower: jointLimits('leg_mid_R_lower', false, { rx: [-0.52, 0], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_rear_L_upper: jointLimits('leg_rear_L_upper', false, { rx: [-0.42, 0.42], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  leg_rear_R_upper: jointLimits('leg_rear_R_upper', false, { rx: [-0.42, 0.42], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  leg_rear_L_lower: jointLimits('leg_rear_L_lower', false, { rx: [-0.52, 0], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
  leg_rear_R_lower: jointLimits('leg_rear_R_lower', false, { rx: [-0.52, 0], ry: [-0.24, 0.24], rz: [-0.48, 0.48] }),
});

// Strictly ascending Z axial profile [z, centreY, rx, ry] from golden abdomen (-36) to mandible tip (+36)
const GOLDMANTIS_SECTIONS = axialProfile([
  [-36, 26.5, 3.2, 2.4],
  [-26, 25.0, 8.8, 5.2],
  [-15, 26.2, 9.6, 6.2],
  [-6, 28.0, 7.4, 6.2],
  [2, 34.0, 6.2, 6.0],
  [10, 44.5, 5.6, 5.6],
  [16, 53.5, 5.8, 5.6],
  [19, 57.5, 8.6, 7.8],
  [25, 58.0, 8.2, 7.4],
  [31, 57.2, 6.0, 6.0],
  [36, 56.2, 3.8, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_mid_L_upper', 'leg_mid_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE, -22 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_mid_R_upper', 'leg_mid_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE, -22 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_rear_L_upper', 'leg_rear_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE, -22 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_rear_R_upper', 'leg_rear_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE, -22 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.38]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Burnished-Gold & Dune-Striated Carapace Shading
 * ========================================================================== */

function shadeGoldCarapace(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Bright burnished-gold dorsal crest ridge
  if (v > 0.72 && ax <= 2) return n > 0.4 ? PAL.goldSun : PAL.goldBright;
  // Overlapping desert tergite bands along abdomen and thorax
  if (z <= -6 && v > 0.1) {
    const band = ((z + 48) % 6 + 6) % 6;
    if (band === 0) return PAL.bronzeDark;
    if (band === 1) return PAL.goldSun;
    return n > 0.45 ? PAL.goldBright : PAL.goldRich;
  }
  // Sand-ochre ventral armor plating
  if (v < -0.35) return n > 0.5 ? PAL.sandPale : PAL.sandVentral;
  // Fluted prothorax metallic chevron banding
  if (z > -6 && ((Math.round(y) + z) & 3) === 0) return PAL.goldSun;
  return n > 0.5 ? PAL.goldBright : PAL.goldRich;
}

function shadeGoldHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  if (z >= 31) {
    return ax <= 2 ? PAL.goldEdge : PAL.mandibleDark;
  }
  if (y >= 62 && ax <= 3 && z >= 21 && z <= 29) {
    return PAL.goldSun;
  }
  if (y >= 61) return n > 0.45 ? PAL.goldBright : PAL.goldRich;
  return n > 0.5 ? PAL.amberMid : PAL.goldRich;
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

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 56, 19];
  const mouth = oralSculpt(GOLDMANTIS_SECTIONS, {
    hinge: jawHinge,
    lip: () => 58,
    tip: 36,
    baleen: false,
    skin: shadeGoldHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 24, tip: 30 },
    limits: GOLDMANTIS_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isSpin = clip === 'attack_charge' || clip === 'special';
      const isStrike =
        clip === 'attack' ||
        clip === 'attack_claw_l' ||
        clip === 'attack_claw_r' ||
        clip === 'roar';
      const isSleep = clip === 'sleep';

      // Twin 2-segment golden serrated scythes: praying guard, dual cross-slash, sandstorm whirl
      if (n.name === 'scythe_L_upper' || n.name === 'scythe_R_upper') {
        const isL = n.name === 'scythe_L_upper';
        const s = isL ? -1 : 1;
        const phase = isL ? 0 : 0.85;
        if (isSleep) {
          n.rotation.x = 0.28;
          n.rotation.y = s * -0.18;
        } else if (isSpin) {
          n.rotation.x = -0.35 + 0.35 * Math.sin(t * 9.5 + phase);
          n.rotation.y = s * (0.4 + 0.25 * Math.cos(t * 9.5));
          n.rotation.z = s * 0.25;
        } else if (isStrike) {
          const active =
            (clip === 'attack_claw_l' && isL) ||
            (clip === 'attack_claw_r' && !isL) ||
            clip === 'attack' ||
            clip === 'roar';
          const amp = active ? 0.62 : 0.18;
          n.rotation.x = -0.22 - amp * Math.sin(t * 8.2 + phase);
          n.rotation.y = s * (0.28 * Math.sin(t * 8.2 + phase));
        } else {
          n.rotation.x = -0.14 + 0.06 * Math.sin(t * 2.5 + phase);
          n.rotation.y = s * (0.06 + 0.04 * Math.cos(t * 2.1));
        }
      }

      if (n.name === 'scythe_L_blade' || n.name === 'scythe_R_blade') {
        const isL = n.name === 'scythe_L_blade';
        const phase = isL ? 0.3 : 1.15;
        if (isSleep) {
          n.rotation.x = 0.42;
        } else if (isSpin) {
          n.rotation.x = -0.45 + 0.45 * Math.sin(t * 9.5 + phase);
        } else if (isStrike) {
          n.rotation.x = -0.25 - 0.55 * Math.sin(t * 8.2 + phase);
        } else {
          n.rotation.x = 0.08 + 0.07 * Math.sin(t * 2.5 + phase);
        }
      }

      // Golden armored abdomen counterbalance sway
      if (n.name === 'tail_0') {
        n.rotation.x += (isStrike || isSpin ? 0.14 : 0.05) * Math.sin(t * 3.0);
        n.rotation.y += (isSpin ? 0.18 : 0.04) * Math.cos(t * 2.6);
      }
    },
  });

  _i6w12WrapRigMaterials(rigHandle, 'scale', (() => {
  const _palEntries = [
      [0x3b1705, 'scale'], [0x451a03, 'scale'], [0x78350f, 'scale'], [0x92400e, 'scale'],
      [0xb45309, 'scale'], [0xd97706, 'scale'], [0xf59e0b, 'scale'], [0xfacc15, 'scale'],
      [0xfef9c3, 'scale'], [0xc28b42, 'scale'], [0xe3b870, 'scale'], [0x5c2408, 'scale'],
      [0x3a1814, 'skin_living'], [0x7a3428, 'skin_living'], [0x2e2420, 'skin_living'], [0xc46b4c, 'skin_living'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName) && (rgb === 0x3a1814 || rgb === 0x7a3428 || rgb === 0x2e2420 || rgb === 0xc46b4c)) {
        return 'skin_living';
      }
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Mesothorax (`pelvis`), Upright Golden Prothorax (`torso`),
  //    Segmented Burnished-Gold Abdomen + Amber Elytra Wing-Cases (`tail_0`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -15, to: -2, pivot: -8, bend: 0.22 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 19, pivot: -2, bend: 0.28 },
    { name: 'tail_0', parent: 'pelvis', from: -36, to: -15, pivot: -15, bend: 0.34 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isTorso = name === 'torso';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(GOLDMANTIS_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 4 : 2);
    const [pivotCy] = GOLDMANTIS_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = GOLDMANTIS_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = GOLDMANTIS_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 10 : 5);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + (isTail ? 9 : 6);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft, rod }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(GOLDMANTIS_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeGoldCarapace(x, y, z, v, u, depth)
        );

        // Upright golden dorsal ridge spines along prothorax
        if (isTorso) {
          for (let z = 0; z <= 16; z += 3) {
            const [cy, , ry] = GOLDMANTIS_SECTIONS(z);
            const topY = Math.round(cy + ry);
            point(0, topY + 1, z, PAL.goldSun);
            point(0, topY + 2, z, PAL.goldEdge);
            point(-1, topY + 1, z, PAL.goldBright);
            point(1, topY + 1, z, PAL.goldBright);
          }
        }

        // Golden-amber folded elytra wing-cases & twin desert cerci on abdomen
        if (isTail) {
          for (let z = from + 1; z <= to; z++) {
            const t = (-15 - z) / 20;
            const [cy, rx, ry] = GOLDMANTIS_SECTIONS(z);
            const wingSpan = Math.round(rx + 2 + Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 5.5);
            const wy = Math.round(cy + ry * 0.55 + Math.sin(t * Math.PI) * 2.5);
            for (const s of [-1, 1]) {
              for (let step = Math.max(2, Math.floor(rx) - 1); step <= wingSpan; step++) {
                const x = s * step;
                const isEdge = step >= wingSpan - 1 || z <= from + 2;
                const col = isEdge
                  ? PAL.goldEdge
                  : ((step + z) & 3) === 0
                    ? PAL.goldSun
                    : PAL.goldBright;
                point(x, wy, z, col);
                point(x, wy - 1, z, PAL.amberMid);
              }
            }
          }
          // Twin golden abdominal cerci
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 2, 27, -34, 1.3],
                [s * 5, 30, -39, 0.9],
              ],
              (x, y, z) => (z <= -37 ? PAL.goldEdge : PAL.goldSun)
            );
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Triangular Golden Head, Glowing Cyan Compound Eyes & Long Antennae
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(GOLDMANTIS_SECTIONS, 19, -1, 0.34, 2);
  sculptMatBone(
    rigHandle,
    'head',
    'torso',
    [0, 57, 19],
    [evenLo(-17), evenLo(48), evenLo(Math.min(13, headPlug.from))],
    [17, 79, 43],
    ({ point, clear, loft, rod }) => {
      headPlug.draw(loft, PAL.bronzeMid);
      // Sealed cranial throat housing behind jaw hinge (exterior gold chitin)
      fillEllipsoid(point, 0, 56.5, 17.5, 9.2, 8.6, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.amberDeep : null
      );

      loft(GOLDMANTIS_SECTIONS, 19, 36, (x, y, z, v, u, depth) => {
        if (z >= 26 && z <= 27 && Math.abs(x) <= 2) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 59 : 57;
          if (y < yRoof) return null;
          if (y === yRoof && ax === 0) return PAL.palate;
          return shadeGoldHead(x, y, z);
        }
        if (z >= jawHinge[2] && z <= 36) {
          const col = mouth.upper(x, y, z, v, u, depth);
          if (col == null) return null;
          if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
            return shadeGoldHead(x, y, z);
          }
          return col;
        }
        return shadeGoldHead(x, y, z);
      });
      // Interior-only sealed throat bulkhead at z = 19 inside wide mantis cranium
      for (let x = -2; x <= 2; x++) {
        for (let y = 54; y <= 58; y++) point(x, y, 19, mouth.meta.throat);
      }
      for (let z = 26; z <= 27; z++) {
        point(0, 60, z, shadeGoldHead(0, 60, z));
      }
      point(0, 59, 28, shadeGoldHead(0, 59, 28));
      for (let z = 26; z <= 30; z++) clear(0, 56, z);

      // Crown crest on mantis forehead
      for (let z = 20; z <= 28; z++) {
        point(0, 65, z, PAL.goldSun);
        point(0, 66, z, z % 2 === 0 ? PAL.goldEdge : PAL.goldSun);
        point(-1, 65, z, PAL.goldBright);
        point(1, 65, z, PAL.goldBright);
      }

      // Option B faceted sky-cyan compound eyes + golden brow shutter
      for (const s of [-1, 1]) {
        for (let z = 21; z <= 29; z++) {
          for (let y = 56; y <= 65; y++) {
            for (let x = 6; x <= 14; x++) {
              const dx = (s * x - s * 9.8) / 3.8;
              const dy = (y - 60.2) / 4.0;
              const dz = (z - 25.0) / 3.6;
              if (dx * dx + dy * dy + dz * dz <= 1) clear(s * x, y, z);
            }
          }
        }
        for (let z = 21; z <= 29; z++) {
          for (let y = 56; y <= 64; y++) {
            for (let x = 6; x <= 14; x++) {
              const dx = (s * x - s * 9.8) / 3.8;
              const dy = (y - 60.2) / 4.0;
              const dz = (z - 25.0) / 3.6;
              if (dx * dx + dy * dy + dz * dz <= 1) {
                if (y >= 63) {
                  point(s * x, y, z, 0xb45309, 'eyelid_skin');
                } else if (x <= 12) {
                  let col = ((x + y + z) & 1) === 0 ? PAL.eyeCyan : PAL.eyeDeep;
                  if (z >= 27 && x >= 11 && y >= 61) col = PAL.eyeGlint;
                  else if (z >= 26 && x >= 10 && y === 60) col = PAL.eyeCore;
                  point(s * x, y, z, col, 'eye_cornea');
                }
              }
            }
          }
        }
        // Armored golden brow hood overhanging recessed compound eye
        for (let bz = 22; bz <= 27; bz++) {
          for (let bx = 8; bx <= 13; bx++) {
            point(s * bx, 64, bz, 0xb45309, 'eyelid_skin');
            if (bx >= 11) point(s * bx, 63, bz, 0xb45309, 'eyelid_skin');
          }
          point(s * 9, 65, bz, PAL.goldEdge);
          point(s * 12, 65, bz, PAL.goldEdge);
        }
        // Long sweeping segmented golden antennae
        rod(
          [
            [s * 3.0, 63.0, 26.5, 1.4],
            [s * 7.5, 69.5, 32.0, 1.05],
            [s * 12.0, 74.5, 37.5, 0.9],
            [s * 15.5, 77.5, 41.5, 0.75],
          ],
          (x, y, z) => (z >= 36 ? PAL.goldEdge : ((Math.round(y) & 1) === 0 ? PAL.goldSun : PAL.amberMid))
        );
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Lower Mandibles (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(48), evenLo(13)],
    [9, 61, 38],
    ({ point, loft, rod }) => {
      loft(GOLDMANTIS_SECTIONS, jawHinge[2], 36, (x, y, z, v, u, depth) => {
        if (z >= 26 && z <= 27 && Math.abs(x) <= 2) {
          const ax = Math.abs(x);
          const yTop = ax <= 1 ? 53 : 55;
          if (y > yTop) return null;
          if (y === yTop && ax === 0) return PAL.tongue;
          return shadeGoldHead(x, y, z);
        }
        const col = mouth.lower(x, y, z, v, u, depth);
        if (col == null) return null;
        if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
          return shadeGoldHead(x, y, z);
        }
        return col;
      });
      for (let z = 26; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) point(x, 52, z, PAL.amberDeep);
      }
      point(0, 53, 28, PAL.amberDeep);
      // Reinforce armored golden chin plate (below trough floor) so LOD1 remains solid
      rod(
        [
          [0, 51.5, 22, 1.8],
          [0, 52.0, 32, 1.4],
        ],
        PAL.amberDeep
      );
      mouth.dentition({ point }, false);
      // Re-stamp recessed interior tongue trough after chin reinforcement rod
      point(0, 53, 26, PAL.tongue);
      point(0, 53, 27, PAL.tongue);
    }
  );

  // --------------------------------------------------------------------------
  // 4. GIANT 2-SEGMENT ARTICULATED SERRATED GOLDEN SCYTHES:
  //    `scythe_{L,R}_upper` (on `torso`) -> `scythe_{L,R}_blade` (on `scythe_{L,R}_upper`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const sx0 = s * 6;
    const sxElbow = s * 15;
    const sxWrist = s * 14;
    const sxTip = s * 12;

    part(
      `scythe_${side}_upper`,
      'torso',
      [sx0, 46, 12],
      [evenLo(Math.min(sx0, sxElbow) - 5), evenLo(28), evenLo(8)],
      [Math.max(sx0, sxElbow) + 5, 51, 31],
      ({ point, rod }) => {
        // Armored raptorial coxa & spiked golden femur
        rod(
          [
            [sx0, 46, 12, 3.2],
            [Math.round((sx0 + sxElbow) * 0.5), 39, 19, 3.0],
            [sxElbow, 33, 26, 2.8],
          ],
          (x, y, z) => (y >= 42 ? PAL.goldBright : ((z & 2) === 0 ? PAL.goldSun : PAL.amberMid))
        );
        // Outer golden-bronze femoral shield ridge & spines
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          const fx = Math.round(sx0 + (sxElbow - sx0) * t + s * 2);
          const fy = Math.round(46 - 13 * t);
          const fz = Math.round(12 + 14 * t);
          point(fx, fy + 2, fz, PAL.goldSun);
          point(fx + s, fy + 1, fz, (i & 1) === 0 ? PAL.goldEdge : PAL.goldBright);
          if (i >= 4 && (i & 1) === 0) {
            point(fx, fy - 3, fz, PAL.goldEdge);
          }
        }
      }
    );

    part(
      `scythe_${side}_blade`,
      `scythe_${side}_upper`,
      [sxElbow, 33, 26],
      [evenLo(Math.min(sxElbow, sxTip) - 6), evenLo(10), evenLo(22)],
      [Math.max(sxElbow, sxTip) + 6, 42, 54],
      ({ point, rod }) => {
        // Curved sweeping golden-scythe spine rising then hooking downward & forward
        rod(
          [
            [sxElbow, 33, 26, 2.6],
            [sxWrist, 37, 36, 2.4],
            [sxWrist, 29, 46, 2.1],
            [sxTip, 18, 50, 1.6],
            [sxTip - s * 2, 12, 44, 1.1],
          ],
          (x, y, z) => (z >= 44 ? PAL.goldSun : PAL.goldBright)
        );

        // Broad curved golden scythe blade web + blazing sawtooth inner cutting edge
        for (let i = 0; i <= 22; i++) {
          const t = i / 22;
          let bx, by, bz;
          if (t < 0.45) {
            const u = t / 0.45;
            bx = Math.round(sxElbow + (sxWrist - sxElbow) * u);
            by = Math.round(33 + 4 * u);
            bz = Math.round(26 + 10 * u);
          } else {
            const u = (t - 0.45) / 0.55;
            bx = Math.round(sxWrist + (sxTip - sxWrist) * u - (u > 0.7 ? s * 2 * ((u - 0.7) / 0.3) : 0));
            by = Math.round(37 - 25 * u);
            bz = Math.round(36 + 14 * Math.sin(u * Math.PI * 0.72));
          }
          // Blade thickness & radiant gold-amber bevel
          for (let d = 1; d <= 4; d++) {
            const wy = by - d;
            const wz = bz - Math.round(d * 0.45);
            const col =
              d === 4
                ? PAL.goldEdge
                : d === 3
                  ? PAL.goldSun
                  : PAL.goldBright;
            point(bx, wy, wz, col);
            point(bx - s, wy, wz, d >= 3 ? PAL.goldSun : PAL.amberMid);
          }
          // Pronounced jagged sawteeth along inner cutting edge
          if (i >= 4 && i <= 20 && (i & 1) === 0) {
            point(bx, by - 5, bz - 2, PAL.goldEdge);
            point(bx, by - 6, bz - 2, PAL.goldEdge);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FOUR MULTI-JOINTED ARMORED DESERT WALKING LEGS
  //    (`leg_mid_{L,R}_{upper,lower}`, `leg_rear_{L,R}_{upper,lower}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legPairs = [
    { key: 'mid', zHip: -4, zKnee: 1, zFoot: 6, xKnee: 19, xFoot: 27 },
    { key: 'rear', zHip: -12, zKnee: -18, zFoot: -25, xKnee: 20, xFoot: 29 },
  ];

  for (const { key, zHip, zKnee, zFoot, xKnee, xFoot } of legPairs) {
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const x0 = s * 7;
      const xK = s * xKnee;
      const xF = s * xFoot;

      part(
        `leg_${key}_${side}_upper`,
        'pelvis',
        [x0, 26, zHip],
        [
          evenLo(Math.min(x0, xK) - 4),
          evenLo(16),
          evenLo(Math.min(zHip, zKnee) - 4),
        ],
        [
          Math.max(x0, xK) + 4,
          35,
          Math.max(zHip, zKnee) + 4,
        ],
        ({ point, rod }) => {
          rod(
            [
              [x0, 26, zHip, 2.9],
              [Math.round((x0 + xK) / 2), 30, Math.round((zHip + zKnee) / 2), 2.5],
              [xK, 22, zKnee, 2.4],
            ],
            (x, y) => (y >= 27 ? PAL.goldBright : PAL.amberMid)
          );
          // Armored golden knee crest guard
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= 3) {
                point(xK + dx, 24, zKnee + dz, Math.abs(dx) >= 2 ? PAL.goldSun : PAL.goldBright);
                point(xK + dx, 25, zKnee + dz, PAL.goldEdge);
              }
            }
          }
        }
      );

      part(
        `leg_${key}_${side}_lower`,
        `leg_${key}_${side}_upper`,
        [xK, 22, zKnee],
        [
          evenLo(Math.min(xK, xF) - 5),
          0,
          evenLo(Math.min(zKnee, zFoot) - 5),
        ],
        [
          Math.max(xK, xF) + 5,
          26,
          Math.max(zKnee, zFoot) + 5,
        ],
        ({ point, rod }) => {
          rod(
            [
              [xK, 22, zKnee, 2.3],
              [Math.round((xK + xF) / 2), 11, Math.round((zKnee + zFoot) / 2), 1.9],
              [xF, 2, zFoot, 1.8],
            ],
            (x, y) => ((Math.round(y) & 2) === 0 ? PAL.goldRich : PAL.bronzeMid)
          );
          // Splayed desert sand-grip tarsal foot pad flush at y = 0 and y = 1 (LOD0 & LOD1)
          for (let dx = -3; dx <= 3; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= 4) {
                const isTip = Math.abs(dx) + Math.abs(dz) >= 3;
                const col = isTip ? PAL.bronzeDark : PAL.amberDeep;
                point(xF + dx, 0, zFoot + dz, col);
                point(xF + dx, 1, zFoot + dz, isTip ? PAL.goldSun : PAL.goldRich);
              }
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

const QUICKSAND_GOLDMANTIS_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '流沙金镰虫',
  nameEn: 'Quicksand Gold-Scythe Mantis',
  category: 'creature',
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  habitatBiome: 'sunken_gold_erg',
  threatRank: 'S',
  weaknessDamageType: 'ice_sonic_slashing',
  dietCategory: 'carnivore',
  trophicTier: 5,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '流沙金镰虫',
  nameEn: 'Quicksand Gold-Scythe Mantis',
  lore: '潜伏大漠流沙漩涡底部的金壳巨虫，挥舞灿金锯齿双镰掀起沙暴，音爆震出沙面翻仰时重斩前肢可断锯齿刃。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  endgameSpeciesSlug: 'quicksand_goldmantis',
  variantClassification: 'elder_deviant',
  habitatBiome: 'sunken_gold_erg',
  threatTier: 'S',
  weaknessDamageType: 'ice_sonic_slashing',
  dietCategory: 'carnivore',
  trophicTier: 5,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'subspecies',
    'endgame',
    'quicksand_goldmantis',
    'gold_mantis',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    threatRank: 'S',
    habitatBiome: 'sunken_gold_erg',
    breakableParts: Object.freeze(['gold_serrated_scythes', 'elytra_wingcases']),
    weaknessDamageType: 'ice_sonic_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'quicksand_goldmantis',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: QUICKSAND_GOLDMANTIS_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}


function _i6w12BuildExactMap(palEntries) {
  const m = new Map();
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    if (!m.has(hex)) m.set(hex, key);
  }
  return m;
}

function _i6w12MatchPaletteKey(rgb, exactMap, palEntries, fallback) {
  const hit = exactMap.get(rgb);
  if (hit) return hit;
  const r = (rgb >>> 16) & 255;
  const g = (rgb >>> 8) & 255;
  const b = rgb & 255;
  let bestKey = fallback;
  let bestDist = Infinity;
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    const dr = r - ((hex >>> 16) & 255);
    const dg = g - ((hex >>> 8) & 255);
    const db = b - (hex & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function _i6w12WrapRigMaterials(rigObj, primaryMat, classifyBoneCell) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return _origBone(name, parent, origin, dims, anchor, sculpt);
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculpt(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const bName = String(name || '');
      for (let i = 0; i < cells.length; i += 1) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const existingMat = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (existingMat === 'eye_cornea' || existingMat === 'eyelid_skin') continue;
        const rgb = val & 0xffffff;
        const matKey = classifyBoneCell(bName, rgb, primaryMat);
        if (matKey && matKey !== existingMat) {
          cells[i] = (g._resolveMatId(matKey) << 24) | rgb;
        }
      }
    });
  };
  return rigObj;
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
