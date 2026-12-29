/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_silvercrest_galehawk.js
 * S5_PHASE2 Wave P2F47 Seat neon04:
 * `c8_end_silvercrest_galehawk` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 银冠裂风鹰 / Silvercrest Gale-Rift Hawk (Endgame S-Tier Elder-Deviant Avian Raptor).
 *
 * Creature V3.2 upgrades:
 * - High-altitude stratosphere gale raptor lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a twin-forked swallowtail fan (`tail_0 -> tail_1`) through a
 *   streamlined snow-breasted torso (`pelvis -> torso`), poised avian neck (`neck_0 -> neck_1`),
 *   and crested raptor skull (`head`).
 * - Signature swept silver-white aero-blade crown crest with twin cyan wind-edge plumes,
 *   piercing gale-cyan raptor eyes, and hooked golden beak via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`, `mouth.dentition`).
 * - Mandatory 4-segment articulated folding wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`) with
 *   layered silver-slate coverts and glowing gale-cyan vacuum-blade primary pinions.
 * - Powerful feathered raptor legs and curved amber talons (`leg_{L,R}_upper -> leg_{L,R}_lower
 *   -> foot_{L,R}`) resting strictly flush at `y = 0` on both LOD0 and LOD1, wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'humanoid'`).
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
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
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
      eyelidHex: "#524438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#ffca42",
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
        -0.144,
        0.024,
        0.144
      ],
      "max": [
        -0.096,
        0.072,
        0.24
      ]
    },
    "center": [
      -0.12,
      0.048,
      0.192
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#38bdf8",
    "eyelidHex": "#334155",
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
        0.096,
        0.024,
        0.144
      ],
      "max": [
        0.144,
        0.072,
        0.24
      ]
    },
    "center": [
      0.12,
      0.048,
      0.192
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#38bdf8",
    "eyelidHex": "#334155",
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


export const ASSET_ID = 'c8_end_silvercrest_galehawk';
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~3.5m wingspan, ~1.8m tall S-tier stratosphere hawk)

const evenLo = (v) => Math.floor(v / 2) * 2;

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod }) => {
      const safeRod = (nodes, col) =>
        rod(
          nodes,
          typeof col === 'function' ? (x, y, z) => col(x + lo[0], y + lo[1], z + lo[2]) : col
        );
      draw({ point, loft, rod: safeRod });
    });
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Silver-White Aero Plumes, Stratosphere Slate, Gale-Cyan Edges & Gold Beak
 * ========================================================================== */

const PAL = Object.freeze({
  slateDeep: 0x334155,
  slateMid: 0x475569,
  silverMid: 0x94a3b8,
  silverLight: 0xcbd5e1,
  silverPale: 0xe2e8f0,
  snowWhite: 0xf8fafc,
  underCore: 0x1e293b,
  galeCyan: 0x38bdf8,
  galeBright: 0x7dd3fc,
  galeEdge: 0xe0f2fe,
  beakGold: 0xfacc15,
  beakTip: 0xb45309,
  beakHook: 0x292018,
  talonAmber: 0xd97706,
  talonDark: 0x92400e,
  eyeCyan: 0x38bdf8,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  throat: 0x261f24,
  palate: 0x3f2e1e,
  gum: 0x573b1a,
  tongue: 0x7c3f48,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Avian Contact Fit & Action Contracts
 * ========================================================================== */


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
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.40,
  moodTint: Object.freeze([0.22, 0.85, 0.98]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.144, 0.024, 0.144], max: [-0.12, 0.072, 0.24] }, center: [-0.132, 0.048, 0.192], facing: [-1, 0, 0], voxelSize: 0.024, pupilShape: 'Round', irisHex: '#38bdf8', eyelidHex: '#334155', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.144, 0.024, 0.144], max: [0.168, 0.072, 0.24] }, center: [0.156, 0.048, 0.192], facing: [1, 0, 0], voxelSize: 0.024, pupilShape: 'Round', irisHex: '#38bdf8', eyelidHex: '#334155', nocturnal: false },
]);

export const GALEHAWK_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.42,
  sway: 0.05,
  lateral: 0.034,
  counter: 0.056,
  tailLag: 0.42,
  crestLag: 0.22,
  breathHz: 0.52,
  breath: 0.012,
  curiosity: 0.34,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.32,
});

export const GALEHAWK_AVAILABLE_ACTIONS = Object.freeze([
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

export const GALEHAWK_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.44], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.34, 0.42], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.58, 0.58], rz: [-0.22, 0.22] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.26, 0.26], rz: [-0.16, 0.16] }),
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

// Poised high-altitude gale raptor axial profile [z, centreY, rx, ry] from swallowtail (-36) to hooked beak (+35)
const HAWK_SECTIONS = axialProfile([
  [-36, 22.0, 2.8, 2.0],
  [-26, 24.5, 5.4, 3.6],
  [-16, 28.0, 7.6, 6.2],
  [-8, 31.5, 10.6, 9.6],
  [0, 36.5, 11.8, 11.2],
  [8, 43.0, 11.0, 10.4],
  [13, 49.0, 8.2, 8.0],
  [17, 56.8, 7.6, 7.6],
  [23, 58.2, 7.0, 7.0],
  [27, 57.6, 4.8, 4.7],
  [30, 56.8, 2.6, 2.6],
  [35, 56.0, 1.3, 1.3],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const GALEHAWK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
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
 * 3. Procedural Silver-Slate Plumage, Snow-White Breast & Gale-Cyan Rim Shading
 * ========================================================================== */

function shadeHawkBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Bright snow-white & pale-silver chest and underbelly plumage
  if (v < -0.22) {
    if (((y + z) & 3) === 0) return PAL.silverPale;
    return n > 0.45 ? PAL.snowWhite : PAL.silverPale;
  }
  // Stratosphere dark-slate dorsal mantle with layered silver feather chevrons
  if (v > 0.28) {
    if ((z + 40) % 5 === 0 && Math.abs(u) < 0.48) return PAL.silverLight;
    if ((z + 40) % 5 === 1 && Math.abs(u) < 0.25) return PAL.galeCyan;
    return n > 0.52 ? PAL.slateMid : PAL.slateDeep;
  }
  // Flank silver-slate plumage transition
  if (n > 0.72) return PAL.silverLight;
  return n > 0.42 ? PAL.silverMid : PAL.slateMid;
}

function shadeHawkHead(x, y, z) {
  const n = hash3(x, y, z);
  // Golden hooked raptor beak ahead of z >= 26
  if (z >= 26) {
    return z >= 33 ? PAL.beakTip : PAL.beakGold;
  }
  // Silver-white noble crown & neck ruff
  if (y >= 59) return n > 0.45 ? PAL.snowWhite : PAL.silverPale;
  return n > 0.55 ? PAL.silverLight : PAL.silverMid;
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
  const jawHinge = [0, 55, 24];
  const mouth = oralSculpt(HAWK_SECTIONS, {
    hinge: jawHinge,
    lip: () => 56,
    tip: 35,
    baleen: false,
    skin: shadeHawkHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 26, tip: 31 },
    limits: GALEHAWK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? GALEHAWK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? GALEHAWK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? GALEHAWK_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';
      const isStrike = clip === 'attack' || clip === 'roar' || clip === 'special';


      if (clip === 'sleep') {
        if (n.name === 'pelvis') {
          n.position.y -= 0.088;
        } else if (n.name === 'wing_L_shoulder') {
          n.rotation.z += 0.62;
          n.rotation.y += 0.28;
        } else if (n.name === 'wing_R_shoulder') {
          n.rotation.z -= 0.62;
          n.rotation.y -= 0.28;
        } else if (n.name === 'wing_L_inner') {
          n.rotation.z += 0.35;
        } else if (n.name === 'wing_R_inner') {
          n.rotation.z -= 0.35;
        } else if (n.name === 'neck_0' || n.name === 'head') {
          n.rotation.x += 0.14;
        }
      }

      if (clip === 'walk' || clip === 'run') {
        if (n.name === 'neck_1' || n.name === 'head') {
          n.rotation.x += 0.08 * Math.sin(t * 8.8);
          n.rotation.y += 0.06 * Math.cos(t * 4.4);
        } else if (n.name.startsWith('tail_')) {
          const idx = Number(n.name.slice(5)) || 0;
          n.rotation.x += 0.12 * Math.sin(t * 8.8 - idx * 0.5);
        }
      }
    },
  });

  _i6w12WrapRigMaterials(rigHandle, 'feather', (() => {
  const _palEntries = [
      [0x334155, 'feather'], [0x475569, 'feather'], [0x94a3b8, 'feather'], [0xcbd5e1, 'feather'],
      [0xe2e8f0, 'feather'], [0xf8fafc, 'feather'], [0x1e293b, 'feather'],
      [0x38bdf8, 'feather'], [0x7dd3fc, 'feather'], [0xe0f2fe, 'feather'],
      [0xfacc15, 'plaster'], [0xb45309, 'plaster'], [0x292018, 'plaster'],
      [0xd97706, 'plaster'], [0x92400e, 'plaster'],
      [0x261f24, 'skin_living'], [0x3f2e1e, 'skin_living'], [0x573b1a, 'skin_living'], [0x7c3f48, 'skin_living'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (/head|jaw/.test(bName)) {
        if (rgb === 0x261f24 || rgb === 0x3f2e1e || rgb === 0x573b1a || rgb === 0x7c3f48) return 'skin_living';
        if (rgb === 0xfacc15 || rgb === 0xb45309 || rgb === 0x292018) return 'plaster';
      }
      if (/foot|claw|talon/.test(bName)) {
        if (rgb === 0xd97706 || rgb === 0x92400e || rgb === 0xfacc15 || rgb === 0xb45309 || rgb === 0x292018) return 'plaster';
        return 'scale';
      }
      if (/leg.*lower|tarsus/.test(bName)) {
        if (rgb === 0xd97706 || rgb === 0x92400e || rgb === 0xfacc15 || rgb === 0xb45309) return 'scale';
      }
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = wrapPart(sculptor(rigHandle));

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Streamlined Torso, Poised Neck & Twin-Forked Swallowtail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -4, pivot: -10, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 10, pivot: -4, bend: 0.24 },
    { name: 'neck_0', parent: 'torso', from: 10, to: 14, pivot: 10, bend: 0.34 },
    { name: 'neck_1', parent: 'neck_0', from: 14, to: 17, pivot: 14, bend: 0.34 },
    { name: 'tail_0', parent: 'pelvis', from: -26, to: -15, pivot: -16, bend: 0.38 },
    { name: 'tail_1', parent: 'tail_0', from: -36, to: -25, pivot: -26, bend: 0.32 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(HAWK_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = HAWK_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (isTail ? 10 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = HAWK_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = HAWK_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_1' ? 16 : 5);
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
        loft(HAWK_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeHawkBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cy, rx, ry] = HAWK_SECTIONS(to);
          for (let k = 1; k <= 3; k++) {
            const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
            const z = to + k;
            loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, (x, y, z2, v, u, depth) =>
              shadeHawkBody(x, y, z2, v, u, depth)
            );
          }
        }

        // Twin-forked swallowtail wind-cutter tail fan on tail_1
        if (name === 'tail_1') {
          for (const s of [-1, 1]) {
            for (let i = 0; i <= 18; i++) {
              const t = i / 18;
              const z = Math.round(-26 - t * 18);
              const xInner = Math.round(s * (1.2 + t * 4.5));
              const xOuter = Math.round(s * (3.5 + t * 13.5));
              const y = Math.round(24.0 - t * 3.5);
              const xLo = Math.min(xInner, xOuter);
              const xHi = Math.max(xInner, xOuter);
              for (let x = xLo; x <= xHi; x++) {
                const isEdge = x === xLo || x === xHi || i >= 16;
                const col = isEdge
                  ? PAL.galeCyan
                  : i >= 12
                    ? PAL.snowWhite
                    : ((Math.abs(x) + i) & 1) === 0
                      ? PAL.silverPale
                      : PAL.silverLight;
                point(x, y, z, col);
                point(x, y - 1, z, PAL.slateMid);
              }
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Silver-White Aero-Blade Crown Crest, Gale-Cyan Eyes & Hooked Gold Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(HAWK_SECTIONS, 17, -1, 0.34, 4);
  sculptMatBone(
    rigHandle,
    'head',
    'neck_1',
    [0, 57, 17],
    [evenLo(-12), evenLo(48), evenLo(6)],
    [12, 77, 41],
    ({ loft, point, clear, rod }) => {
      headPlug.draw(loft, PAL.underCore);
      // Sleek silver-white raptor cranium (carved underneath front to seat narrow lower beak)
      loft(HAWK_SECTIONS, 17, 28, (x, y, z) => {
        if (z >= 26 && y < 56 && Math.abs(x) <= 2) return null;
        return shadeHawkHead(x, y, z);
      });

      // Narrow, sharply arched & downward-hooked golden-to-obsidian falcon beak (no wide yellow snout)
      rod(
        [
          [0, 58.2, 26.5, 2.85],
          [0, 58.0, 30.2, 2.2],
          [0, 57.0, 33.8, 1.65],
          [0, 55.0, 36.8, 1.1],
          [0, 52.6, 38.0, 0.72],
          [0, 51.2, 37.2, 0.52],
        ],
        (x, y, z) => {
          if (z >= 35 || y <= 54) return PAL.beakHook;
          if (z >= 31.5) return PAL.beakTip;
          return PAL.beakGold;
        }
      );
      for (let z = 28; z <= 35; z++) {
        const t = (z - 28) / 7;
        point(0, Math.round(60.8 - t * 3.0), z, z >= 34 ? PAL.beakHook : PAL.beakGold);
      }
      // Compact interior-only throat bulkhead at z = 24 + vaulted interior palate at beak base z = 28
      const oralThroat = mouth.meta?.throat ?? PAL.throat;
      const oralPalate = mouth.meta?.palate ?? PAL.palate;
      for (let x = -2; x <= 2; x++) {
        for (let y = jawHinge[1] - 2; y <= jawHinge[1] + 2; y++) point(x, y, jawHinge[2], oralThroat);
        point(x, jawHinge[1] - 3, jawHinge[2], PAL.underCore);
      }
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const arch = ax === 0 ? 58 : ax === 1 ? 56 : 55;
        for (let y = 50; y < arch; y++) clear(x, y, 28);
        if (ax === 0) {
          point(0, arch, 28, oralPalate);
          point(0, arch + 1, 28, PAL.beakGold);
        } else {
          for (let y = arch; y <= 58; y++) point(x, y, 28, shadeHawkHead(x, y, 28));
        }
      }

      // Tall swept silver-white aero-blade central crown crest
      rod(
        [
          [0, 64.0, 23.0, 2.2],
          [0, 69.5, 16.5, 1.8],
          [0, 74.5, 9.5, 1.1],
        ],
        (x, y, z) => (y >= 72 || z <= 11 ? PAL.galeBright : PAL.snowWhite)
      );
      // Twin flanking swept gale-cyan wind-cutter brow plumes
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 4.2, 62.5, 22.0, 1.7],
            [s * 7.8, 66.8, 15.5, 1.3],
            [s * 10.2, 70.2, 10.0, 0.85],
          ],
          (x, y, z) => (z <= 13 ? PAL.galeEdge : y >= 66 ? PAL.galeCyan : PAL.silverPale)
        );
        // Exact lodStep:2-aligned mirror-symmetric gale-cyan hawk eyes under brow ridge
        // head lo[0] = -12 (even): L bin [-6, -5] <-> R bin [4, 5] mirror cleanly around x = 0
        const eyeXs = s < 0 ? [-6, -5] : [4, 5];
        const browXs = s < 0 ? [-6, -5] : [4, 5];
        for (let ey = 58; ey <= 61; ey++) {
          for (let ez = 22; ez <= 28; ez++) {
            clear(s * 7, ey, ez);
            for (const ex of eyeXs) {
              if (ez >= 24) clear(ex, ey, ez);
            }
          }
        }
        // Uniform bright cyan-blue eye_cornea (no competing dark pupil in same lodStep:2 bin)
        for (let ey = 58; ey <= 59; ey++) {
          for (let ez = 24; ez <= 27; ez++) {
            for (const ex of eyeXs) {
              point(ex, ey, ez, PAL.eyeCyan, 'eye_cornea');
            }
          }
        }
        for (let bz = 22; bz <= 27; bz++) {
          for (const bx of browXs) {
            point(bx, 60, bz, 0x334155, 'eyelid_skin');
            point(bx, 61, bz, 0x334155, 'eyelid_skin');
          }
        }
        for (let bz = 22; bz <= 27; bz++) {
          point(s * 5, 62, bz, PAL.slateDeep);
          point(s * 6, 62, bz, PAL.snowWhite);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Narrow Tucked Golden Lower Raptor Beak (zero teeth / pink condyle)
  // --------------------------------------------------------------------------
  sculptMatBone(
    rigHandle,
    'jaw',
    'head',
    jawHinge,
    [evenLo(-6), evenLo(50), evenLo(22)],
    [6, 58, 37],
    ({ point, clear, rod }) => {
      rod(
        [
          [0, 54.6, 24.4, 1.95],
          [0, 54.7, 29.8, 1.4],
          [0, 54.5, 34.4, 0.85],
        ],
        (x, y, z) => (z >= 32.5 ? PAL.beakHook : PAL.beakTip)
      );
      const oralTongue = mouth.meta?.tongue ?? PAL.tongue;
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = ax === 0 ? 53 : ax === 1 ? 54 : 56;
        for (let y = floorY + 1; y <= 57; y++) clear(x, y, 28);
        point(x, 52, 28, PAL.underCore);
        if (ax === 0) {
          point(0, floorY, 28, oralTongue);
        } else {
          for (let y = 53; y <= floorY; y++) point(x, y, 28, ax === 2 ? PAL.beakGold : PAL.beakTip);
        }
      }
      point(0, 53, 29, PAL.beakTip);
      point(0, 53, 30, PAL.beakTip);
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT ARTICULATED GALE-BLADE WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  //    Broad, cambered, 3-voxel-thick layered slate-silver & gale-cyan feathered wings.
  // --------------------------------------------------------------------------
  const drawGaleWing = (point, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, zTrailStart, zTrailEnd, serrate, thick) => {
    const xLo = Math.min(xStart, xEnd);
    const xHi = Math.max(xStart, xEnd);
    const spanX = Math.max(1, xHi - xLo);
    for (let x = xLo; x <= xHi; x++) {
      const t = Math.abs(x - xStart) / spanX;
      const yLead = yStart + (yEnd - yStart) * t;
      const zLead = Math.round(zLeadStart + (zLeadEnd - zLeadStart) * t);
      const isShaft = Math.abs(x) % 3 === 0;
      const notch = serrate && isShaft ? -2 : 0;
      const zTrail = Math.round(zTrailStart + (zTrailEnd - zTrailStart) * t) + notch;
      const chord = Math.max(2, zLead - zTrail);
      for (let z = zTrail; z <= zLead; z++) {
        const cf = (zLead - z) / chord;
        const arch = Math.sin(cf * Math.PI) * 1.9 - cf * 2.5;
        const covertStep = cf < 0.36 ? 1 : 0;
        const yTop = Math.round(yLead + arch) + covertStep + (isShaft && cf > 0.2 ? 1 : 0);
        let col = PAL.slateMid;
        if (cf < 0.22) col = PAL.slateDeep;
        else if (cf < 0.42) col = isShaft ? PAL.silverLight : PAL.slateMid;
        else if (cf < 0.56) col = isShaft ? PAL.galeBright : PAL.silverMid;
        else if (cf < 0.78) col = isShaft ? PAL.snowWhite : PAL.silverLight;
        else if (cf < 0.9) col = PAL.galeCyan;
        else col = PAL.galeEdge;
        const under = cf > 0.78 ? PAL.galeCyan : isShaft ? PAL.slateMid : PAL.slateDeep;
        const layers = cf < 0.4 || isShaft ? thick : Math.max(2, thick - 1);
        for (let dy = 0; dy < layers; dy++) {
          point(x, yTop - dy, z, dy === layers - 1 ? under : col);
        }
      }
    }
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 10;
    const x1 = s * 25;
    const x2 = s * 41;
    const x3 = s * 57;
    const x4 = s * 72;

    // Segment 1: wing shoulder (snow-white & slate-silver scapular coverts)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 44, 5],
      [evenLo(Math.min(x0, x1) - 4), evenLo(36), evenLo(-16)],
      [Math.max(x0, x1) + 4, 52, 13],
      ({ point, rod }) => {
        rod(
          [
            [x0 - s * 2, 44, 5, 4.0],
            [x1 + s * 1, 45, 3, 3.4],
          ],
          (x, y) => (y >= 46 ? PAL.snowWhite : PAL.slateDeep)
        );
        drawGaleWing(point, x0 - s * 2, x1 + s * 1, 44, 45, 8, 6, -11, -15, false, 3);
      }
    );

    // Segment 2: wing inner (layered slate-silver secondary coverts & cyan gale bar)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 45, 3],
      [evenLo(Math.min(x1, x2) - 4), evenLo(37), evenLo(-28)],
      [Math.max(x1, x2) + 4, 53, 11],
      ({ point, rod }) => {
        rod(
          [
            [x1 - s * 2, 45, 3, 3.3],
            [x2 + s * 1, 46, 2, 2.8],
          ],
          PAL.snowWhite
        );
        drawGaleWing(point, x1 - s * 2, x2 + s * 1, 45, 46, 6, 5, -15, -23, true, 3);
      }
    );

    // Segment 3: wing wrist (razor silver-slate & gale-cyan vacuum-blade primary feathers)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 46, 2],
      [evenLo(Math.min(x2, x3) - 4), evenLo(38), evenLo(-28)],
      [Math.max(x2, x3) + 4, 53, 9],
      ({ point, rod }) => {
        rod(
          [
            [x2 - s * 2, 46, 2, 2.6],
            [x3 + s * 1, 46, -1, 2.1],
          ],
          PAL.snowWhite
        );
        drawGaleWing(point, x2 - s * 2, x3 + s * 1, 46, 46, 5, 2, -23, -20, true, 3);
      }
    );

    // Segment 4: wing tip (sleek vacuum-cutter primary pinions with glowing cyan tips)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 46, -1],
      [evenLo(Math.min(x3, x4) - 4), evenLo(39), evenLo(-24)],
      [Math.max(x3, x4) + 4, 52, 5],
      ({ point, rod }) => {
        rod(
          [
            [x3 - s * 2, 46, -1, 2.0],
            [x4, 47, -5, 1.2],
          ],
          PAL.galeBright
        );
        drawGaleWing(point, x3 - s * 2, x4, 46, 47, 2, -3, -20, -10, true, 2);
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. RAPTOR LEGS & AMBER TALONS (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  //    Grounded strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 7;
    const zHip = -5;
    const zKnee = -7;
    const zFoot = -4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 26, zHip],
      [evenLo(lx - 5), evenLo(14), evenLo(zKnee - 5)],
      [lx + 5, 31, zHip + 5],
      ({ rod }) => {
        rod(
          [
            [lx, 27, zHip, 4.4],
            [lx, 19, zKnee, 3.3],
            [lx, 15, zKnee, 2.8],
          ],
          (x, y) => (y >= 20 ? PAL.snowWhite : PAL.silverLight)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 16, zKnee],
      [evenLo(lx - 4), evenLo(3), evenLo(zKnee - 4)],
      [lx + 4, 19, zFoot + 4],
      ({ rod }) => {
        rod(
          [
            [lx, 16, zKnee, 2.7],
            [lx, 10, Math.round((zKnee + zFoot) * 0.5), 2.1],
            [lx, 5, zFoot, 2.0],
          ],
          (x, y) => (y >= 11 ? PAL.slateMid : PAL.talonAmber)
        );
      }
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 5, zFoot],
      [evenLo(lx - 6), 0, evenLo(zFoot - 6)],
      [lx + 6, 7, zFoot + 9],
      ({ point, rod }) => {
        rod(
          [
            [lx, 5, zFoot, 2.1],
            [lx, 2, zFoot + 1, 2.2],
          ],
          PAL.talonAmber
        );
        // Three forward gripping raptor toes + one rear hallux flush at y = 0..1
        const toes = [
          { dx: -3, dz: 6 },
          { dx: 0, dz: 7 },
          { dx: 3, dz: 6 },
          { dx: 0, dz: -5 },
        ];
        for (const toe of toes) {
          const steps = 6;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const px = Math.round(lx + toe.dx * t);
            const pz = Math.round(zFoot + toe.dz * t);
            const col = t > 0.7 ? PAL.talonDark : PAL.talonAmber;
            point(px, 0, pz, col);
            point(px, 1, pz, col);
            if (t < 0.65) point(px, 2, pz, PAL.talonAmber);
          }
        }
        // Solid central pad at y = 0..1 for LOD1 stability
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            point(lx + dx, 0, zFoot + dz, PAL.talonDark);
            point(lx + dx, 1, zFoot + dz, PAL.talonAmber);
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  endgameSpeciesSlug: 'silvercrest_galehawk',
  variantClassification: 'elder_deviant',
  habitatBiome: 'stratosphere_ice_ridge',
  threatTier: 'S',
  name: '银冠裂风鹰',
  nameEn: 'Silvercrest Gale-Rift Hawk',
  lore: '筑巢极高雪峰风口的高阶猛禽，银白顶冠与主翼翎可劈出真空风刃，借闪光致盲坠地翻滚时可斩获破风翎。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'avian',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  weaknessDamageType: 'thunder_piercing',
  primaryStratumIndex: 0,
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'diurnal',
  tags: Object.freeze(['monster', 'subspecies', 'endgame', 'silvercrest_galehawk', 'gale_raptor']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  motionProfile: GALEHAWK_MOTION_PROFILE,
  motionFit: GALEHAWK_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: GALEHAWK_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance(ctx = {}) {
    return buildVisual(ctx);
  },
  build(ctx = {}) {
    return buildVisual(ctx);
  },
}));

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
