/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_shadow_strigibear.js
 * S5_PHASE2 Wave P2F31 Seat neon04:
 * `c6_mhe_shadow_strigibear` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 影翼枭熊 / Shadowwing Strigibear.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier nocturnal owlbear predator lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a short tufted bear-owl tail (`tail_0`) through heavy plantigrade
 *   hindquarters (`pelvis`), broad barrel-chested feathered shoulders (`torso`), thick owl-ruff
 *   neck (`neck_0`), and round facial-disc owl head (`head`).
 * - Sweeping horned-owl crown ear-tuft plumes (`tuft_L`, `tuft_R`), luminous nocturnal amber eyes
 *   framed by silver-grey facial discs, and a heavy hooked dark-gold raptor beak articulated via
 *   `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`) with a sealed
 *   cranial throat wall.
 * - Articulated shadow-plumage shoulder wing-mantles (`mantle_L`, `mantle_R`) draped over the
 *   forearms with silver-grey barring that flare wide during threat roars and claw-maul attacks.
 * - Four powerful plantigrade bear limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   with broad flat soles and sweeping dark-gold slashing claws strictly flush at `y = 0` on both
 *   LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'plantigrade'`, FL/FR/BL/BR contacts + `muzzle` anchor).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bear_ursid",
  archetype: "heavy_biped",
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
      lashHex: "#221b18",
      eyelidHex: "#3e3024",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#eba834",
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
        -0.1875,
        0.05,
        0.225
      ],
      "max": [
        -0.1125,
        0.125,
        0.25
      ]
    },
    "center": [
      -0.15,
      0.0875,
      0.2375
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f59e0b",
    "eyelidHex": "#1c202c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1125,
        0.05,
        0.225
      ],
      "max": [
        0.1875,
        0.125,
        0.25
      ]
    },
    "center": [
      0.15,
      0.0875,
      0.2375
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f59e0b",
    "eyelidHex": "#1c202c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c6_mhe_shadow_strigibear';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

const VOXEL_SIZE_M = 0.025; // 2.5cm per voxel (~1.5m shoulder/crown, ~1.4m wide, ~2.0m long)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Shadowwing Strigibear Palette (Ink-Indigo Plumage, Silver Barring, Dark-Gold Beak)
 * ========================================================================== */

const PAL = Object.freeze({
  plumageInk: paint('feather', 0x252836),
  plumageIndigo: paint('feather', 0x2e3552),
  plumageSlate: paint('feather', 0x464f69),
  plumageSilver: paint('feather', 0xa8b2c4),
  plumageAsh: paint('feather', 0x798499),
  furDark: paint('fur', 0x29262e),
  furUmber: paint('fur', 0x3b3540),
  furBelly: paint('fur', 0x676b78),
  underCore: paint('fur', 0x24232c),
  beakGold: paint('ashlar', 0xc9922e),
  beakDark: paint('ashlar', 0x7d5616),
  beakTip: paint('ashlar', 0x231d18),
  clawGold: paint('ashlar', 0xb88428),
  clawDark: paint('ashlar', 0x6e4d18),
  pawPad: paint('ashlar', 0x1e1c22),
  eyeAmber: paint('glaze', 0xf59e0b),
  eyeCore: 0x120e0a,
  eyeGlint: 0xfef08a,
  throat: 0x351d29,
  palate: 0x7d3a44,
  gum: 0x2e2420,
  tongue: 0xc2656e,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Plantigrade Contact Fit & Action Contracts
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.96, 0.62, 0.04]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.175, 0.05, 0.225], max: [-0.1, 0.125, 0.25] }, center: [-0.1375, 0.0875, 0.2375], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#f59e0b', eyelidHex: '#1c202c', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.125, 0.05, 0.225], max: [0.2, 0.125, 0.25] }, center: [0.1625, 0.0875, 0.2375], facing: [0, 0, 1], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#f59e0b', eyelidHex: '#1c202c', nocturnal: true },
]);

export const STRIGIBEAR_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  wingBind: 'folded',
  intelligenceTier: 'Medium',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.46,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.052,
  tailLag: 0.45,
  crestLag: 0.24,
  curiosity: 0.34,
  breathHz: 0.46,
  breath: 0.014,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
});

export const STRIGIBEAR_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'prowl',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const STRIGIBEAR_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.24, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.52], ry: [-0.62, 0.62], rz: [-0.26, 0.26] }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.72, 0.72], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.64], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.42], ry: [-0.35, 0.35], rz: [-0.18, 0.18] }),
  mantle_L: jointLimits('mantle_L', false, { rx: [-0.35, 0.35], ry: [-0.48, 0.32], rz: [-0.78, 0.38] }),
  mantle_R: jointLimits('mantle_R', false, { rx: [-0.35, 0.35], ry: [-0.32, 0.48], rz: [-0.38, 0.78] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.68, 0.68], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

// Heavy hunched plantigrade owlbear axial profile [z, centreY, rx, ry] from tail (-32) to hooked beak (+42)
const STRIGIBEAR_SECTIONS = axialProfile([
  [-32, 31.0, 2.2, 2.2],
  [-26, 32.0, 4.6, 4.4],
  [-20, 33.0, 10.6, 9.6],
  [-12, 34.0, 12.2, 10.8],
  [-4, 35.2, 12.6, 11.4],
  [5, 38.0, 14.2, 12.8],
  [13, 40.5, 14.4, 12.6],
  [19, 43.2, 11.6, 10.6],
  [24, 46.2, 10.6, 10.2],
  [30, 46.8, 9.8, 9.6],
  [36, 46.2, 6.8, 6.6],
  [42, 45.4, 3.8, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const STRIGIBEAR_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.025]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.025]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.025]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.025]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE_M, 14 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Nocturnal Owlbear Plumage & Bear Fur Shading Helpers
 * ========================================================================== */

function shadeOwlbearBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.6) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Forequarters, shoulders & chest: barred owl plumage transitioning into dense bear fur
  if (z >= 0) {
    if (v < -0.25) {
      // Barred silver-ash & ink owl breast feathers
      return ((y + z) & 2) === 0 ? PAL.plumageSilver : PAL.plumageAsh;
    }
    if (v > 0.35) {
      // Layered ink-indigo dorsal shoulder cape with subtle silver flecking
      if (n > 0.8) return PAL.plumageSilver;
      return ((x + z) & 2) === 0 ? PAL.plumageIndigo : PAL.plumageInk;
    }
    return n > 0.55 ? PAL.plumageSlate : PAL.plumageIndigo;
  }
  // Hindquarters: thick nocturnal charcoal-umber bear fur
  if (v < -0.4) return PAL.furBelly;
  if (v > 0.5 && n > 0.72) return PAL.plumageSlate;
  return n > 0.48 ? PAL.furUmber : PAL.furDark;
}

function shadeOwlHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Heavy hooked dark-gold raptor beak (z >= 35)
  if (z >= 35) {
    if (z >= 41 && y <= 46 && ax <= 2) return PAL.beakTip;
    if (y >= 47) return PAL.beakDark;
    return PAL.beakGold;
  }
  // Distinct silver-grey owl facial disc rings around the eyes (z = 29..34)
  if (z >= 29 && z <= 34 && ax >= 2 && ax <= 8 && y >= 45 && y <= 53) {
    const distFromEye = Math.hypot(ax - 5.5, y - 49.0);
    if (distFromEye <= 3.6) return distFromEye > 2.6 ? PAL.plumageInk : PAL.plumageSilver;
  }
  // Ink-indigo owl crown & thick barred ruff
  if (y >= 52) return n > 0.45 ? PAL.plumageIndigo : PAL.plumageInk;
  if (y <= 43) return ((x + z) & 2) === 0 ? PAL.plumageAsh : PAL.plumageSilver;
  return n > 0.5 ? PAL.plumageSlate : PAL.plumageInk;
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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 44, 24];
  const mouth = oralSculpt(STRIGIBEAR_SECTIONS, {
    hinge: jawHinge,
    lip: () => 45,
    tip: 42,
    baleen: false,
    skin: shadeOwlHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: STRIGIBEAR_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? STRIGIBEAR_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? STRIGIBEAR_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? STRIGIBEAR_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isRoar = clip === 'roar' || clip === 'special';
      const isMaul = clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r' || clip === 'attack_bite';

      // Dramatic flaring of shadow wing-mantles during roar / claw maul
      if (n.name === 'mantle_L' || n.name === 'mantle_R') {
        const s = n.name === 'mantle_L' ? -1 : 1;
        const flare = isRoar
          ? 0.62 + 0.12 * Math.sin(t * 7.5)
          : isMaul
            ? 0.42 + 0.16 * Math.sin(t * 8.4)
            : 0.06 * Math.sin(t * 2.2 + s);
        n.rotation.z = s * (-flare);
        n.rotation.y = s * (isRoar || isMaul ? 0.28 : 0.04);
      }

      // Expressive owl ear-tuft twitch & swivel
      if (n.name === 'tuft_L' || n.name === 'tuft_R') {
        const s = n.name === 'tuft_L' ? -1 : 1;
        n.rotation.z = s * (isRoar ? -0.18 : 0.06 * Math.sin(t * 2.6 + s));
      }

      // Owl-like sharp head swivel & screech tilt
      if (n.name === 'head' && isRoar) {
        n.rotation.x += -0.26;
      }
    },
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Plantigrade Pelvis, Tufted Tail, Feathered-Shoulder Torso & Owl-Ruff Neck
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -24, to: -4, pivot: -14, bend: 0.24 },
    { name: 'tail_0', parent: 'pelvis', from: -32, to: -24, pivot: -24, bend: 0.36 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 17, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 17, to: 24, pivot: 17, bend: 0.36 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isTorso = name === 'torso';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(STRIGIBEAR_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = STRIGIBEAR_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = STRIGIBEAR_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = STRIGIBEAR_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 5;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 5);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 7;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(STRIGIBEAR_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeOwlbearBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cy, rx0, ry0] = STRIGIBEAR_SECTIONS(to);
          for (let i = 1; i <= 3; i++) {
            const z = to + i;
            const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
            const rx = rx0 * scale;
            const ry = ry0 * scale;
            for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
              for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
                const d = Math.hypot(x / rx, (y - cy) / ry);
                if (d <= 1.0) {
                  point(x, y, z, shadeOwlbearBody(x, y, z, (y - cy) / ry, x / rx, 0));
                }
              }
            }
          }
        }

        // Hunched layered shoulder plumage hump on torso
        if (isTorso) {
          for (const s of [-1, 1]) {
            _w16aLoftTube(point, 
              [
                [s * 7, 50, 12, 4.2],
                [s * 10, 52, 6, 3.6],
                [s * 8, 49, 0, 2.8],
              ],
              (x, y, z) => ((Math.round(z) & 2) === 0 ? PAL.plumageIndigo : PAL.plumageSlate)
            , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
          }
        }

        // Lush flared owl-feather ruff encircling the neck
        if (isNeck) {
          for (const s of [-1, 1]) {
            _w16aLoftTube(point, 
              [
                [s * 8.5, 45.0, 21.0, 3.2],
                [s * 11.2, 44.0, 17.5, 2.4],
              ],
              (x, y) => (y >= 45 ? PAL.plumageIndigo : PAL.plumageSilver)
            , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Nocturnal Owl Facial Disc, Glowing Amber Eyes & Hooked Raptor Beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(STRIGIBEAR_SECTIONS, 24, -1, 0.34, 2);
  sculptMatBone(
    rigHandle,
    'head',
    'neck_0',
    [0, 46, 24],
    [evenLo(-13), evenLo(35), evenLo(Math.min(18, headPlug.from))],
    [13, 59, 46],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.plumageInk);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 44.0, 23.0, 10.6, 9.6, 7.8, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(STRIGIBEAR_SECTIONS, 24, 42, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 42) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeOwlHead(x, y, z);
      });

      // Sharp downward-hooked dark-gold raptor beak tip overhang
      for (let x = -2; x <= 2; x++) {
        point(x, 45, 43, PAL.beakGold);
        point(x, 44, 43, PAL.beakTip);
        point(x, 43, 44, PAL.beakTip);
        point(x, 44, 44, PAL.beakTip);
      }

      mouth.dentition({ point }, true);

      // Symmetrical micro-recessed luminous amber owl eyes with sliding eyelid shutter
      for (const s of [-1, 1]) {
        for (let bx = 5; bx <= 7; bx++) {
          for (let by = 48; by <= 50; by++) {
            clear(s * bx, by, 35);
            clear(s * bx, by, 36);
            point(s * bx, by, 32, PAL.eyeCore);
          }
        }
        for (let dz = 33; dz <= 34; dz++) {
          for (let dy = 0; dy <= 2; dy++) {
            point(s * 5, 48 + dy, dz, PAL.eyeAmber, 'eye_cornea');
            point(s * 6, 48 + dy, dz, PAL.eyeCore, 'eye_cornea');
            point(s * 7, 48 + dy, dz, PAL.eyeAmber, 'eye_cornea');
          }
        }
        point(s * 6, 50, 34, PAL.eyeGlint, 'eye_cornea');
        // Hard-edge sliding upper eyelid shutter + dark brow ridge
        for (let bx = 5; bx <= 7; bx++) {
          point(s * bx, 51, 33, PAL.plumageInk, 'eyelid_skin');
          point(s * bx, 51, 34, PAL.plumageInk, 'eyelid_skin');
        }
        for (let bx = 4; bx <= 8; bx++) {
          point(s * bx, 52, 33, PAL.plumageInk);
          point(s * bx, 52, 34, PAL.plumageIndigo);
          point(s * bx, 52, 35, PAL.plumageInk);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Lower Hooked Raptor Beak (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-11), evenLo(35), evenLo(18)],
    [11, 50, 44],
    ({ point, loft }) => {
      loft(STRIGIBEAR_SECTIONS, jawHinge[2], 42, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. SWEEPING HORNED-OWL EAR-TUFT CROWN PLUMES (`tuft_L`, `tuft_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const tx = s * 6;
    part(
      `tuft_${side}`,
      'head',
      [tx, 54, 29],
      [evenLo(Math.min(tx, s * 14) - 3), evenLo(52), evenLo(17)],
      [Math.max(tx, s * 14) + 3, 66, 32],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [tx, 54.0, 29.0, 2.2],
            [s * 9.5, 58.5, 25.0, 1.7],
            [s * 12.5, 62.5, 20.5, 1.0],
          ],
          (x, y, z) => (y >= 60 ? PAL.plumageSilver : ((Math.round(z) & 2) === 0 ? PAL.plumageIndigo : PAL.plumageInk))
        , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. ARTICULATED SHADOW-PLUMAGE WING-MANTLES (`mantle_L`, `mantle_R` on `torso`)
  //    Draped over the massive bear shoulders and upper forelimbs
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const mx0 = s * 13;
    const mx1 = s * 26;
    part(
      `mantle_${side}`,
      'torso',
      [mx0, 46, 11],
      [evenLo(Math.min(mx0, mx1) - 4), evenLo(26), evenLo(-11)],
      [Math.max(mx0, mx1) + 4, 53, 17],
      ({ point }) => {
        // Thick muscular mantle crest curving outward and sweeping down/back
        _w16aLoftTube(point, 
          [
            [mx0, 46.5, 11.0, 3.6],
            [s * 19.5, 45.0, 7.0, 3.0],
            [s * 23.5, 39.0, 0.0, 2.3],
            [mx1, 32.0, -7.0, 1.5],
          ],
          (x, y) => (y >= 42 ? PAL.plumageInk : PAL.plumageIndigo)
        , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
        // Layered barred nocturnal flight-plume fringe hanging down from mantle ridge
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const fx = Math.round(mx0 + (mx1 - mx0) * t);
          const fyTop = Math.round(46 - t * 14);
          const fzTop = Math.round(11 - t * 17);
          const plumeLen = Math.round(9 - t * 3);
          for (let k = 0; k <= plumeLen; k++) {
            const col = k >= plumeLen - 1 ? PAL.plumageSilver : (k & 2) === 0 ? PAL.plumageIndigo : PAL.plumageSlate;
            point(fx, fyTop - k, fzTop - Math.floor(k * 0.4), col);
            point(fx - s, fyTop - k, fzTop - Math.floor(k * 0.4), PAL.plumageInk);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. FOUR MASSIVE PLANTIGRADE BEAR LIMBS WITH DARK-GOLD SLASHING CLAWS
  //    leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR} strictly flush at y = 0
  // --------------------------------------------------------------------------
  const legSpecs = [
    { id: 'FL', parent: 'torso', sx: -12, hipY: 36, z: 11, kneeZ: 10, pawZ: 13 },
    { id: 'FR', parent: 'torso', sx: 12, hipY: 36, z: 11, kneeZ: 10, pawZ: 13 },
    { id: 'BL', parent: 'pelvis', sx: -11, hipY: 31, z: -15, kneeZ: -17, pawZ: -14 },
    { id: 'BR', parent: 'pelvis', sx: 11, hipY: 31, z: -15, kneeZ: -17, pawZ: -14 },
  ];

  for (const { id, parent, sx, hipY, z, kneeZ, pawZ } of legSpecs) {
    const isFront = id.startsWith('F');
    const kneeY = isFront ? 18 : 16;

    // Massive upper bear limb (feathered forearm upper on FL/FR, dense fur thigh on BL/BR)
    part(
      `leg_${id}_upper`,
      parent,
      [sx, hipY, z],
      [evenLo(sx - 7), evenLo(kneeY - 3), evenLo(Math.min(z, kneeZ) - 7)],
      [sx + 7, hipY + 7, Math.max(z, kneeZ) + 7],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [sx, hipY + 2, z, isFront ? 5.0 : 4.8],
            [sx, Math.round((hipY + kneeY) * 0.5), Math.round((z + kneeZ) * 0.5), 4.2],
            [sx, kneeY, kneeZ, 3.6],
          ],
          (x, y, zz) => {
            if (isFront && y >= 24) return ((Math.round(zz) & 2) === 0 ? PAL.plumageIndigo : PAL.plumageSlate);
            return hash3(x, y, zz) > 0.5 ? PAL.furUmber : PAL.furDark;
          }
        , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
      }
    );

    // Thick lower bear forearm/shin
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, kneeY, kneeZ],
      [evenLo(sx - 6), evenLo(4), evenLo(Math.min(kneeZ, pawZ) - 6)],
      [sx + 6, kneeY + 4, Math.max(kneeZ, pawZ) + 6],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [sx, kneeY + 1, kneeZ, 3.5],
            [sx, Math.round((kneeY + 5) * 0.5), Math.round((kneeZ + pawZ) * 0.5), 3.1],
            [sx, 5, pawZ, 3.0],
          ],
          (x, y) => (y <= 8 ? PAL.furDark : PAL.furUmber)
        , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
      }
    );

    // Broad plantigrade bear paw with long curved dark-gold slashing claws resting flush at y = 0..1
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [sx, 5, pawZ],
      [evenLo(sx - 7), 0, evenLo(pawZ - 6)],
      [sx + 7, 7, pawZ + 9],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [sx, 5, pawZ, 3.1],
            [sx, 2, pawZ + 1, 3.4],
          ],
          PAL.furDark
        , { rxMul: 1.10, ryMul: 1.12, relief: (u, v, t) => Math.cos(t * 10.0 + v * 2.5) * 0.28 });
        // Flat plantigrade bear sole resting strictly flush at y = 0..2
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -3; dz <= 3; dz++) {
            point(sx + dx, 0, pawZ + dz, PAL.pawPad);
            point(sx + dx, 1, pawZ + dz, PAL.furDark);
            point(sx + dx, 2, pawZ + dz, PAL.furUmber);
          }
        }
        // Four wicked dark-gold bear claws projecting forward at y = 0..1
        for (const txOff of [-3, -1, 1, 3]) {
          for (let dz = 4; dz <= (isFront ? 8 : 6); dz++) {
            const isTip = dz >= (isFront ? 6 : 5);
            const col = isTip ? PAL.clawGold : PAL.clawDark;
            point(sx + txOff, 0, pawZ + dz, col);
            point(sx + txOff, 1, pawZ + dz, col);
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '影翼枭熊',
  nameEn: 'Shadowwing Strigibear',
  lore: '昼伏老树洞夜出巡猎，树干三道深爪痕是领地标记，强光闪耀眼盘可令其扑击失衡坠地。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'ancient_canopy_timberland',
  breakableParts: Object.freeze(['hooked_raptor_beak', 'foreleg_wing_mantles']),
  weaknessDamageType: 'fire_radiant_flash',
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'nocturnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'ecology',
    'strigibear',
    'shadow_strigibear',
    'nocturnal_predator',
    'creature_v3_2',
  ]),
  motionProfile: STRIGIBEAR_MOTION_PROFILE,
  motionFit: STRIGIBEAR_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
